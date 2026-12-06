// Kapitel II: Notizen aus Teil a) einfügen (Teil b) auf einem anderen Gerät).
// Liest den Text von „Notizen kopieren“ und übernimmt Funde, Belege, Tagebuchkarten, eure Notizen und die Tipps von 1845.
import { el, esc } from '../../../ui/oberflaeche.js';
import { importiereText } from '../../../ui/akte.js';

// Text auswerten und in den Spielstand übernehmen. Ergebnis: { notizen, karten, belege, funde, tipps } oder null.
export function uebernimmNotizen(text, daten, st) {
  const t = String(text || '');
  if (!/CAPITALISM CHRONICLES\s*[–-]\s*Kapitel\s+II\b/i.test(t)) return null;
  const s = st();
  const notizKopf = Object.fromEntries(Object.entries(daten.notizTitel || {}).map(([k, v]) => [v.toUpperCase(), k]));
  const feste = ['FUNDE', 'BELEGE', 'TIPPS 1845', 'TIPPS NEU', 'ENTSCHEIDUNGEN', 'VORHERSAGE', 'ARBEITSMINUTEN DER MUTTER (G1)', 'STECKBRIEF WEG WEST', 'STECKBRIEF WEG SBZ'];   // Steckbriefe liest nur der Austausch (steckbrief.js)
  const istKopf = (z) => notizKopf[z] || feste.includes(z) || z === stadtKopf || /^VERHÖR\b/.test(z);
  const stadtKopf = (daten.kapitel.reiterStadt || 'Stadt 1845').toUpperCase() + ', BEGRIFFE UND DOKUMENTE';
  const abschnitte = {};
  let aktuell = null;
  for (const roh of t.split(/\r?\n/)) {
    const z = roh.trim();
    if (istKopf(z)) { aktuell = notizKopf[z] ? 'notiz:' + notizKopf[z] : z; abschnitte[aktuell] = []; continue; }
    if (aktuell) abschnitte[aktuell].push(z);
  }
  const erg = { notizen: 0, karten: 0, belege: 0, funde: 0, tipps: false };
  // Notizen (auch mehrzeilig): Leerzeilen am Ende abschneiden
  for (const [key, zeilen] of Object.entries(abschnitte)) {
    if (!key.startsWith('notiz:')) continue;
    const k = key.slice(6), wert = zeilen.join('\n').replace(/\n+$/, '').trim();
    if (wert && !s.notizen[k]) { s.notizen[k] = wert; erg.notizen++; }
  }
  // Funde: „- Station A1 (…)“
  for (const z of abschnitte.FUNDE || []) {
    const m = z.match(/^- Station (\S+) \(/);
    const d = m && daten.stationen.find((x) => x.roemisch === m[1]);
    if (d && !s.funde.includes(d.nr)) { s.funde.push(d.nr); erg.funde++; }
  }
  // Belege: „- Titel: …“
  for (const z of abschnitte.BELEGE || []) {
    const b = daten.belege.find((x) => z.startsWith(`- ${x.titel}:`));
    if (b && !s.belege.includes(b.id)) { s.belege.push(b.id); erg.belege++; }
  }
  // Tagebuchkarten: „- Titel [Marke]: …“
  for (const z of abschnitte[stadtKopf] || []) {
    const e = daten.tagebuch.find((x) => z.startsWith(`- ${x.titel} [`));
    if (e && !s.tagebuch.includes(e.id)) { s.tagebuch.push(e.id); erg.karten++; }
  }
  // Tipps von 1845 (aus der Zeitkapsel)
  const imp = importiereText(t);
  if (imp?.tipps1 && !s.tippsKapitel1) { s.tippsKapitel1 = imp.tipps1; erg.tipps = true; }
  return erg;
}

// Fenster am Anfang von Teil b): einfügen oder ohne Notizen weiter. Ergebnis: Zusammenfassung oder null.
export function einfuegenFenster(ui, daten, st, { titel = 'Teil b) beginnen' } = {}) {
  return new Promise((fertig) => {
    let ergebnis = null;
    const f = ui.fenster({ titel, klasse: 'breit', beiSchliessen: () => fertig(ergebnis) });
    f.inhalt.innerHTML = `<p>Habt ihr Teil a) auf einem anderen Gerät gespielt? Dann holt eure Ergebnisse hierher: Öffnet dort das Tagebuch, tippt auf „Notizen kopieren“ und fügt den Text hier ein (zum Beispiel über eine Mail an euch selbst oder ein geteiltes Dokument).</p>
      <p class="klein">Übernommen werden eure Notizen, Funde, Belege, Tagebuchkarten und eure Tipps von 1845. Selbst geschriebene Notizen erscheinen im Tagebuch rot und fett.</p>`;
    const feld = el('textarea'); feld.placeholder = 'Text aus „Notizen kopieren“ hier einfügen …'; feld.classList.add('einfuegen'); feld.hidden = true;
    feld.style.minHeight = '12em';
    const rueck = el('div', 'rueck'); rueck.setAttribute('aria-live', 'polite');
    f.inhalt.append(feld, rueck);
    const einfuegen = el('button', 'knopf', 'Notizen aus Teil a) einfügen');
    const ohne = el('button', 'knopf still', 'Ohne Notizen weiter');
    f.fuss.append(el('div', 'links'), ohne, einfuegen);
    ohne.addEventListener('click', () => f.schliessen());
    einfuegen.addEventListener('click', () => {
      if (feld.hidden) {
        feld.hidden = false; einfuegen.textContent = 'Einlesen'; ohne.textContent = 'Abbrechen';
        if (!ui.touch) feld.focus();
        return;
      }
      if (!feld.value.trim()) { rueck.className = 'rueck falsch'; rueck.textContent = 'Fügt zuerst den kopierten Text ein.'; return; }
      const e = uebernimmNotizen(feld.value, daten, st);
      if (!e) { rueck.className = 'rueck falsch'; rueck.textContent = 'Das ist kein Text aus „Notizen kopieren“ von Kapitel II. Kopiert ihn auf dem anderen Gerät noch einmal.'; return; }
      ergebnis = e;
      const zahl = (n, eins, mehr) => `${n} ${n === 1 ? eins : mehr}`;
      const teile = [zahl(e.notizen, 'Notiz', 'Notizen'), zahl(e.karten, 'Tagebuchkarte', 'Tagebuchkarten')];
      if (e.belege) teile.push(zahl(e.belege, 'Beleg', 'Belege'));
      if (e.tipps) teile.push('eure Tipps von 1845');
      rueck.className = 'rueck richtig';
      rueck.innerHTML = `<b>Übernommen:</b> ${esc(teile.join(', '))}. Ihr findet sie im Tagebuch.`;
      feld.hidden = true; feld.value = '';
      einfuegen.remove(); ohne.textContent = 'Weiter'; ohne.className = 'knopf';
      if (!ui.touch) ohne.focus();
    });
  });
}
