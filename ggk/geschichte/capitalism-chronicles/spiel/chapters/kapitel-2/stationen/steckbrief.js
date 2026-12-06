// Kapitel II b) „Drei Wege 1948“: Weg-Wahl, Steckbrief am Ende des Wegs und Austausch mit dem Partner.
// Der Austausch läuft ohne Server: Steckbrief kopieren, auf dem anderen Gerät einfügen.
import { el, esc } from '../../../ui/oberflaeche.js';

export const WEGE = {
  west: { name: 'Weg West', ort: 'Frankfurt am Main 1948', figur: 'Leonhard Miksch', kopf: 'STECKBRIEF WEG WEST' },
  sbz: { name: 'Weg SBZ', ort: 'Berlin 1948', figur: 'Bruno Leuschner', kopf: 'STECKBRIEF WEG SBZ' },
};
export const FRAGEN = [
  ['wollte', 'Wer wollte was?'],
  ['durfte', 'Wer durfte entscheiden?'],
  ['wurde', 'Was wurde daraus?'],
  ['gegen', 'Welche Gegenstimme gab es?'],
];
const KOPF_ZEILE = 'THE CAPITALISM CHRONICLES – Kapitel II: Steckbrief';
const flach = (t) => String(t || '').replace(/\s*\n\s*/g, ' / ').trim();

// Weg-Wahl im Hörsaal. Ergebnis: 'west' oder 'sbz'.
export function wegWahl(ui, def) {
  return new Promise((fertig) => {
    let wahl = null;
    const f = ui.fenster({ titel: def.titel, klasse: 'breit', schliessbar: false, beiSchliessen: () => fertig(wahl) });
    f.inhalt.append(el('p', 'auftrag', esc(def.text)));
    const raster = el('div', 'wegwahl');
    for (const w of ['west', 'sbz']) {
      const d = def.wege[w];
      const b = el('button', 'wegknopf', `<b>${esc(d.titel)}</b><span>${esc(d.text)}</span>`);
      b.addEventListener('click', () => { wahl = w; f.schliessen(); });
      raster.append(b);
    }
    f.inhalt.append(raster, el('p', 'klein', esc(def.hinweis)));
  });
}

// Steckbrief ausfüllen. vorschlaege: { wollte: [..], durfte: [..] }. Ergebnis: { felder } oder null.
export function steckbriefFenster(ui, { weg, def, alt = {}, vorschlaege = {}, funde = [], vorhersage = '' }) {
  return new Promise((fertig) => {
    let erg = null;
    const W = WEGE[weg];
    const f = ui.fenster({ titel: `Euer Steckbrief: ${W.name} (${W.ort})`, klasse: 'breit', beiSchliessen: () => fertig(erg) });
    f.inhalt.append(el('p', 'auftrag', esc(def.auftrag)));
    const felder = {};
    for (const [id, frage] of FRAGEN) {
      const box = el('div', 'steckfeld');
      box.append(el('b', '', esc(frage)));
      const t = el('textarea'); t.value = alt[id] || ''; t.maxLength = 500; t.rows = 2;
      const v = vorschlaege[id] || [];
      if (v.length) {
        const zeile = el('div', 'vorschlaege');
        for (const s of v) {
          const k = el('button', 'knopf still klein', esc(s));
          k.addEventListener('click', () => { t.value = t.value.trim() ? `${t.value.trim()} · ${s}` : s; });
          zeile.append(k);
        }
        box.append(zeile);
      }
      box.append(t); felder[id] = t; f.inhalt.append(box);
    }
    if (vorhersage || funde.length) {
      f.inhalt.append(el('div', 'klein', `<b>Kommt automatisch dazu:</b> ${vorhersage ? 'eure Vorhersage, ' : ''}${funde.length} Fundstück${funde.length === 1 ? '' : 'e'} eures Wegs.`));
    }
    const rueck = el('div', 'rueck'); rueck.setAttribute('aria-live', 'polite');
    f.inhalt.append(rueck);
    const ok = el('button', 'knopf', 'Steckbrief sichern');
    f.fuss.append(ok);
    ok.addEventListener('click', () => {
      const leer = FRAGEN.find(([id]) => !felder[id].value.trim());
      if (leer) { rueck.className = 'rueck falsch'; rueck.textContent = `Schreibt mindestens einen Stichpunkt zu „${leer[1]}“.`; return; }
      erg = { felder: Object.fromEntries(FRAGEN.map(([id]) => [id, felder[id].value.trim()])) };
      f.schliessen();
    });
  });
}

// Steckbrief als Textblock (für „Notizen kopieren“ und zum Weitergeben).
export function steckbriefZeilen(sb) {
  if (!sb?.weg || !sb.felder) return [];
  const z = [WEGE[sb.weg].kopf];
  for (const [id, frage] of FRAGEN) z.push(`${frage}: ${flach(sb.felder[id])}`);
  if (sb.vorhersage) z.push(`Vorhersage: ${flach(sb.vorhersage)}`);
  for (const x of sb.funde || []) z.push(`Fundstück: ${flach(x)}`);
  return z;
}
export const steckbriefText = (sb) => [KOPF_ZEILE, '', ...steckbriefZeilen(sb)].join('\n');

// Alle Steckbrief-Blöcke aus einem Text lesen. Ergebnis: [{ weg, felder, vorhersage, funde, text }]
export function leseSteckbriefe(text) {
  const zeilen = String(text || '').split(/\r?\n/).map((z) => z.trim());
  const aus = [];
  zeilen.forEach((z, i) => {
    const weg = Object.keys(WEGE).find((w) => z.toUpperCase() === WEGE[w].kopf);
    if (!weg) return;
    const sb = { weg, felder: {}, vorhersage: '', funde: [], text: '' };
    const block = [z];
    for (let k = i + 1; k < zeilen.length && zeilen[k] !== ''; k++) {
      const x = zeilen[k]; block.push(x);
      const frage = FRAGEN.find(([, f]) => x.startsWith(f + ':'));
      if (frage) sb.felder[frage[0]] = x.slice(frage[1].length + 1).trim();
      else if (x.startsWith('Vorhersage:')) sb.vorhersage = x.slice(11).trim();
      else if (x.startsWith('Fundstück:')) sb.funde.push(x.slice(10).trim());
    }
    sb.text = block.join('\n');
    if (Object.keys(sb.felder).length) aus.push(sb);
  });
  return aus;
}

// Steckbrief des Partners einlesen. Ergebnis: { sb, gleicherWeg } oder { fehler }
export function partnerAusText(text, eigenerWeg) {
  const alle = leseSteckbriefe(text);
  if (!alle.length) return { fehler: 'kein' };
  const anderer = alle.find((x) => x.weg !== eigenerWeg);
  if (anderer) return { sb: anderer, gleicherWeg: false };
  return { sb: alle[0], gleicherWeg: !!eigenerWeg };
}

// Tauschfenster: eigenen Steckbrief kopieren, Steckbrief des Partners einfügen.
// Ergebnis: Partner-Steckbrief (neu oder schon vorhanden) oder null.
export function tauschFenster(ui, { st, def, einzel = false, nurEinfuegen = false }) {
  return new Promise((fertig) => {
    const s = st();
    const f = ui.fenster({ titel: nurEinfuegen ? 'Steckbrief des Partners einfügen' : 'Tauscht eure Steckbriefe', klasse: 'breit', beiSchliessen: () => fertig(s.partner || null) });
    const eigen = s.steckbrief?.felder ? s.steckbrief : null;
    if (!nurEinfuegen) {
      f.inhalt.append(el('p', 'auftrag', esc(einzel ? def.einzel : def.auftrag)));
      if (eigen) {
        const pre = el('pre', 'steckbrief'); pre.textContent = steckbriefZeilen(eigen).join('\n');
        f.inhalt.append(pre);
      }
    } else f.inhalt.append(el('p', 'auftrag', esc(def.nurEinfuegen)));
    const feld = el('textarea'); feld.classList.add('einfuegen'); feld.placeholder = 'Steckbrief eurer Partnerin oder eures Partners hier einfügen …'; feld.style.minHeight = '9em';
    const rueck = el('div', 'rueck'); rueck.setAttribute('aria-live', 'polite');
    const zeigePartner = () => {
      if (!s.partner) return;
      rueck.className = 'rueck richtig';
      rueck.innerHTML = `<b>Steckbrief übernommen:</b> ${esc(WEGE[s.partner.weg].name)} (${esc(WEGE[s.partner.weg].ort)}).${s.partner.gleicherWeg ? ' ' + esc(def.gleicherWeg) : ''}`;
    };
    if (!einzel) f.inhalt.append(feld);
    f.inhalt.append(rueck);
    zeigePartner();
    const links = el('div', 'links');
    if (eigen && !nurEinfuegen) {
      const kop = el('button', 'knopf still', 'Meinen Steckbrief kopieren');
      kop.addEventListener('click', () => ui.kopiere(steckbriefText(eigen), kop));
      links.append(kop);
    }
    const ein = el('button', 'knopf still', 'Steckbrief einlesen');
    const weiter = el('button', 'knopf', s.partner || einzel ? 'Weiter' : 'Ohne Partner weiter');
    ein.addEventListener('click', () => {
      if (!feld.value.trim()) { rueck.className = 'rueck falsch'; rueck.textContent = 'Fügt zuerst den Steckbrief ein, den euer Partner kopiert hat.'; return; }
      const e = partnerAusText(feld.value, s.weg);
      if (e.fehler) { rueck.className = 'rueck falsch'; rueck.textContent = def.keinSteckbrief; return; }
      s.partner = { ...e.sb, gleicherWeg: e.gleicherWeg };
      feld.value = ''; zeigePartner(); weiter.textContent = 'Weiter';
    });
    if (!einzel) f.fuss.append(links, ein, weiter); else f.fuss.append(links, weiter);
    weiter.addEventListener('click', () => {
      if (!s.partner && !einzel && !nurEinfuegen && !weiter.dataset.warn) {
        weiter.dataset.warn = '1'; rueck.className = 'rueck falsch'; rueck.textContent = def.ohnePartner; weiter.textContent = 'Trotzdem weiter';
        return;
      }
      f.schliessen();
    });
  });
}
