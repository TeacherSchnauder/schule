// Lehrkraft-Sperre: Sprünge, Schalter und Zurücksetzen sind nur mit Passwort erreichbar.
// Im Spiel liegt kein Passwort, sondern nur ein Prüfwert (engine/lehrer-config.js). Die Prüfung läuft im Browser;
// sie hält neugierige Schülerinnen und Schüler und Fehlklicks ab, ist aber keine Sicherheit gegen Entwicklerwerkzeuge.
import { LEHRER } from '../engine/lehrer-config.js';

const KEY = 'cc-lehrkraft-offen';
const hexZuBytes = (h) => Uint8Array.from((h || '').match(/../g) || [], (x) => parseInt(x, 16));
const bytesZuHex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const warte = (ms) => new Promise((r) => setTimeout(r, ms));

export const eingerichtet = () => !!(LEHRER && LEHRER.pruefwert && LEHRER.salz);
export const entsperrt = () => { try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; } };
export const sperren = () => { try { sessionStorage.removeItem(KEY); } catch (e) { /* ignorieren */ } };
let offen = false;   // Rückfall, falls der Tab keinen Sitzungsspeicher erlaubt

async function ableiten(passwort) {
  const s = globalThis.crypto && crypto.subtle;
  if (!s) throw new Error('keinKrypto');
  const schluessel = await s.importKey('raw', new TextEncoder().encode(passwort), 'PBKDF2', false, ['deriveBits']);
  const bits = await s.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: hexZuBytes(LEHRER.salz), iterations: LEHRER.iterationen }, schluessel, 256);
  return bytesZuHex(bits);
}

// Ergebnis: 'ok' | 'falsch' | 'fehlt' (kein Prüfwert hinterlegt) | 'keinKrypto'
export async function pruefe(passwort) {
  if (!eingerichtet()) return 'fehlt';
  let h;
  try { h = await ableiten(passwort); } catch (e) { return 'keinKrypto'; }
  let diff = h.length ^ LEHRER.pruefwert.length;
  for (let i = 0; i < h.length; i++) diff |= h.charCodeAt(i) ^ (LEHRER.pruefwert.charCodeAt(i) || 0);
  if (diff !== 0) return 'falsch';
  offen = true;
  try { sessionStorage.setItem(KEY, '1'); } catch (e) { /* ignorieren */ }
  return 'ok';
}
export const istOffen = () => entsperrt() || offen;

// Eingabefeld mit Knopf. beiErfolg wird nach richtigem Passwort aufgerufen.
export function passwortForm(beiErfolg, { hinweis = 'Dieser Bereich ist für die Lehrkraft. Das Passwort steht im Lehrerbegleitmaterial.' } = {}) {
  const box = document.createElement('div');
  box.className = 'lk-sperre';
  box.innerHTML = `<p class="klein">${hinweis}</p>
    <div class="lk-zeile"><input type="password" autocomplete="off" aria-label="Lehrkraft-Passwort" placeholder="Passwort">
    <button class="knopf" type="button">Entsperren</button></div><div class="rueck" aria-live="polite"></div>`;
  const feld = box.querySelector('input'), knopf = box.querySelector('button'), rueck = box.querySelector('.rueck');
  let fehl = 0, laeuft = false;
  const los = async () => {
    if (laeuft || !feld.value) return;
    laeuft = true; knopf.disabled = true; rueck.className = 'rueck'; rueck.textContent = 'Prüfe …';
    const r = await pruefe(feld.value);
    if (r === 'ok') { feld.value = ''; beiErfolg(); return; }
    if (r === 'falsch') {
      fehl++; rueck.className = 'rueck falsch'; rueck.textContent = 'Das Passwort stimmt nicht.';
      await warte(Math.min(4000, 600 * fehl));   // kurze Pause, die mit jedem Fehlversuch länger wird
    } else if (r === 'fehlt') { rueck.className = 'rueck falsch'; rueck.textContent = 'Für dieses Spiel ist noch kein Lehrkraft-Passwort hinterlegt (Datei engine/lehrer-config.js).'; }
    else { rueck.className = 'rueck falsch'; rueck.textContent = 'Der Browser kann das Passwort hier nicht prüfen. Bitte die Seite über https öffnen (GitHub Pages).'; }
    laeuft = false; knopf.disabled = false; feld.select();
  };
  knopf.addEventListener('click', los);
  feld.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') los(); });
  feld.addEventListener('keyup', (e) => e.stopPropagation());
  return box;
}

// Vollbild-Sperre für die Beamer-Seite (läuft ohne Oberfläche des Spiels)
export function sperreSeite(wurzel) {
  return new Promise((fertig) => {
    if (istOffen()) return fertig();
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;inset:0;z-index:99;display:grid;place-items:center;background:#1c1714;color:#efe4cc;font-family:Georgia,serif;padding:1em';
    const k = document.createElement('div'); k.style.cssText = 'max-width:30em;width:100%';
    k.innerHTML = '<h2 style="font-family:inherit;margin:0 0 .5em">Beamer-Ansicht (Lehrkraft)</h2>';
    k.append(passwortForm(() => { d.remove(); fertig(); }));
    d.append(k); wurzel.append(d);
    d.querySelector('input').focus();
  });
}
