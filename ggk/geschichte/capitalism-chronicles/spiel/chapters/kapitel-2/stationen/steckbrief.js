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

// Steckbrief als Quiz (Wunsch Matthias, 07.12.2026): Zu jeder Leitfrage richtige und falsche Aussagen.
// Ihr kreuzt alle richtigen an, das Spiel prüft und gibt Hinweise. Danach schreibt ihr einen eigenen Satz für den Partner.
// quiz: { wollte: { aussagen: [{ text, richtig, kurz, rueck }], satzanfaenge: [...] }, … }
// stand: Objekt im Spielstand, merkt sich erledigte Fragen (so geht beim Schließen nichts verloren).
// Ergebnis: { felder } (Text je Leitfrage: eigener Satz + belegte Aussagen) oder null.
const mische = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
// Stärker gemischt (Wunsch Matthias, 08.12.2026): nie drei richtige oder drei falsche Aussagen hintereinander,
// und bei jedem Öffnen eine andere Reihenfolge als beim letzten Mal.
const zuletzt = {};
// Pro Frage liegen vier richtige und vier falsche Aussagen bereit. Gezeigt werden sechs: zwei, drei oder vier davon stimmen.
const mischeQuiz = (schluessel, aussagen) => {
  const k = 2 + Math.floor(Math.random() * 3);
  const auswahl = [...mische(aussagen.filter((x) => x.richtig)).slice(0, k), ...mische(aussagen.filter((x) => !x.richtig)).slice(0, 6 - k)];
  let b = auswahl;
  for (let n = 0; n < 60; n++) {
    b = mische(auswahl);
    const block = b.some((x, i) => i >= 2 && x.richtig === b[i - 1].richtig && x.richtig === b[i - 2].richtig);
    const gleich = b.map((x) => aussagen.indexOf(x)).join() === zuletzt[schluessel];
    if (!block && !gleich) break;
  }
  zuletzt[schluessel] = b.map((x) => aussagen.indexOf(x)).join();
  return b;
};

export function steckbriefFenster(ui, { weg, def, quiz, stand = {}, funde = [], vorhersage = '' }) {
  return new Promise((fertig) => {
    let erg = null;
    const W = WEGE[weg];
    const f = ui.fenster({ titel: `Euer Steckbrief: ${W.name} (${W.ort})`, klasse: 'breit steckbrief-quiz', beiSchliessen: () => fertig(erg) });
    const kopf = el('p', 'auftrag'); const fortschritt = el('div', 'sq-fortschritt');
    const frageEl = el('h4', 'sq-frage'); const liste = el('div', 'sq-liste'); const rueck = el('div', 'rueck'); rueck.setAttribute('aria-live', 'polite');
    const eigenBox = el('div', 'sq-eigen'); eigenBox.hidden = true;
    f.inhalt.append(kopf, fortschritt, frageEl, liste, rueck, eigenBox);
    const pruef = el('button', 'knopf', 'Prüfen'); const weiter = el('button', 'knopf', 'Weiter'); weiter.hidden = true;
    f.fuss.append(pruef, weiter);
    kopf.textContent = def.auftrag;
    let nr = FRAGEN.findIndex(([id]) => !stand[id]?.fertig); if (nr < 0) nr = FRAGEN.length;
    let aktuell = null;

    const zeigeFortschritt = () => {
      fortschritt.innerHTML = FRAGEN.map(([id, fr], i) => `<span class="${stand[id]?.fertig ? 'fertig' : i === nr ? 'jetzt' : ''}">${i + 1}. ${esc(fr)}</span>`).join('');
    };
    const zeigeFrage = () => {
      zeigeFortschritt();
      if (nr >= FRAGEN.length) return abschluss();
      const [id, fr] = FRAGEN[nr], q = quiz[id];
      stand[id] ||= { versuche: 0 };
      kopf.hidden = nr > 0;   // Auftrag nur bei der ersten Frage, damit alles ohne Scrollen passt
      frageEl.textContent = `${fr} Kreuzt alle Aussagen an, die für euren Weg stimmen. Es können zwei, drei oder vier sein.`;
      liste.innerHTML = ''; rueck.className = 'rueck'; rueck.textContent = ''; eigenBox.hidden = true; eigenBox.innerHTML = '';
      pruef.hidden = false; weiter.hidden = true;
      aktuell = mischeQuiz(`${weg}-${id}`, q.aussagen).map((a) => {
        const zeile = el('label', 'sq-aussage'); const cb = el('input'); cb.type = 'checkbox';
        const hin = el('span', 'sq-hinweis');
        zeile.append(cb, el('span', 'sq-text', esc(a.text)), hin); liste.append(zeile);
        return { a, cb, zeile, hin };
      });
    };
    const eigenerSatz = (id, q) => {
      eigenBox.hidden = false;
      eigenBox.append(el('b', '', 'Jetzt in euren Worten: Was soll eure Partnerin oder euer Partner zu dieser Frage wissen?'));
      const t = el('textarea'); t.rows = 2; t.maxLength = 400; t.value = stand[id].eigen || '';
      if (q.satzanfaenge?.length) {
        const leiste = el('div', 'satzanfaenge', '<small>Satzanfänge:</small>');
        for (const s of q.satzanfaenge) { const k = el('button', 'knopf klein still', esc(s)); k.addEventListener('click', () => { t.value = (t.value.trim() ? t.value.trimEnd() + ' ' : '') + s + ' '; t.focus(); }); leiste.append(k); }
        eigenBox.append(leiste);
      }
      eigenBox.append(t);
      pruef.hidden = true; weiter.hidden = false; weiter.textContent = nr === FRAGEN.length - 1 ? 'Steckbrief fertig' : 'Nächste Frage';
      weiter.onclick = () => {
        const eigen = t.value.trim(), ohneAnfang = (q.satzanfaenge || []).reduce((s, x) => s.split(x).join(''), eigen).trim();
        if (eigen.length < 25 || ohneAnfang.length < 15) { rueck.className = 'rueck falsch'; rueck.textContent = 'Schreibt einen ganzen eigenen Satz (mindestens 25 Zeichen).'; return; }
        stand[id].eigen = eigen; stand[id].fertig = true;
        stand[id].belege = aktuell.filter((x) => x.a.richtig).map((x) => x.a.kurz || x.a.text);
        nr++; zeigeFrage();
      };
      if (!ui.touch) t.focus();
    };
    pruef.addEventListener('click', () => {
      const [id] = FRAGEN[nr], q = quiz[id], st = stand[id];
      st.versuche++; kopf.hidden = true;   // Platz für die Hinweise
      let falsch = 0, fehlt = 0;
      for (const x of aktuell) {
        x.zeile.classList.remove('gut', 'schlecht', 'uebersehen'); x.hin.innerHTML = '';
        if (x.cb.checked && !x.a.richtig) { falsch++; x.zeile.classList.add('schlecht'); x.hin.innerHTML = esc(x.a.rueck) + (x.a.mehr ? `<small class="sq-mehr">Gut zu wissen: ${esc(x.a.mehr)}</small>` : ''); }
        else if (x.cb.checked && x.a.richtig) x.zeile.classList.add('gut');
        else if (!x.cb.checked && x.a.richtig) fehlt++;
      }
      if (!falsch && !fehlt) {
        rueck.className = 'rueck richtig'; rueck.textContent = st.versuche === 1 ? 'Alles richtig erkannt.' : 'Jetzt stimmt alles.';
        for (const x of aktuell) x.cb.disabled = true;
        return eigenerSatz(id, q);
      }
      // Beim dritten Versuch zeigt das Spiel, was übersehen wurde
      if (fehlt && st.versuche >= 3) for (const x of aktuell) if (!x.cb.checked && x.a.richtig) { x.zeile.classList.add('uebersehen'); x.hin.textContent = x.a.rueck || 'Diese Aussage stimmt auch.'; }
      rueck.className = 'rueck falsch';
      rueck.textContent = [falsch ? `${falsch} angekreuzte Aussage${falsch > 1 ? 'n stimmen' : ' stimmt'} nicht (rot markiert).` : '',
        fehlt ? (st.versuche >= 3 ? `Übersehen: ${fehlt} richtige Aussage${fehlt > 1 ? 'n' : ''} (gelb markiert).` : `Es fehl${fehlt > 1 ? 'en' : 't'} noch ${fehlt} richtige Aussage${fehlt > 1 ? 'n' : ''}. Lest im Tagebuch nach.`) : ''].filter(Boolean).join(' ');
    });
    function abschluss() {
      kopf.hidden = false; frageEl.textContent = 'Euer Steckbrief ist fertig.';
      liste.innerHTML = ''; eigenBox.hidden = true; rueck.className = 'rueck richtig';
      const felder = Object.fromEntries(FRAGEN.map(([id]) => [id, `${stand[id].eigen} (Belegt: ${stand[id].belege.join('; ')})`]));
      const pre = el('pre', 'steckbrief'); pre.textContent = FRAGEN.map(([id, fr]) => `${fr} ${felder[id]}`).join('\n');
      liste.append(pre);
      rueck.textContent = vorhersage || funde.length ? `Dazu kommen automatisch: ${vorhersage ? 'eure Vorhersage, ' : ''}${funde.length} Fundstück${funde.length === 1 ? '' : 'e'} eures Wegs.` : '';
      pruef.hidden = true; weiter.hidden = false; weiter.textContent = 'Steckbrief sichern';
      weiter.onclick = () => { erg = { felder }; f.schliessen(); };
    }
    zeigeFrage();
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
