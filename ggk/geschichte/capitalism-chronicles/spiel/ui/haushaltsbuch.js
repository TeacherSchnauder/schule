// Haushaltsbuch der Arbeiterfamilie: eine Seite je Jahr mit denselben Zeilen.
// Alle Beträge intern in Pence (1 s = 12 d). Anzeige in Schilling und Pence, auf Farthing (¼ d) gerundet.
// Werte sind Zahlen oder Spannen [min, max]. Schlüsselzahl: „Kernkorb in % des Einkommens“.
// Seiten ohne Werte (1845) zeigen ihren Text „ohneWerte“ statt leerer Zeilen.
import { el, esc } from './oberflaeche.js';
import { rechenblatt } from './raetsel.js';

const zahl = (x, n = 1) => (Math.round(x * 10 ** n) / 10 ** n).toLocaleString('de-DE', { minimumFractionDigits: 0, maximumFractionDigits: n });
const BRUCH = { 0: '', 0.25: '¼', 0.5: '½', 0.75: '¾' };
const lo = (v) => (Array.isArray(v) ? v[0] : v);
const hi = (v) => (Array.isArray(v) ? v[1] : v);

// 477 → „39 s 9 d“, 253.5 → „21 s 1½ d“, 300.7 → „25 s 0¾ d“, 120 → „10 s“, 7.25 → „7¼ d“ (Betrag ohne Vorzeichen)
export function geld(d) {
  const q = Math.round(Math.abs(d) * 4) / 4;
  const s = Math.floor(q / 12 + 1e-9), r = Math.round((q - s * 12) * 4) / 4;
  const ganz = Math.floor(r), b = BRUCH[r - ganz] ?? '';
  const p = r === 0 ? '' : `${ganz === 0 && s > 0 ? '0' : ganz === 0 ? '' : ganz}${b} d`;
  if (s === 0) return p || '0 d';
  return p ? `${s} s ${p}` : `${s} s`;
}
export const geldSpanne = (v) => (Array.isArray(v) && v[0] !== v[1] ? `${geld(v[0])} – ${geld(v[1])}` : geld(lo(v)));

// Einkommen, Rest und Anteil einer Seite (Spannen bleiben Spannen)
export function rechne(w) {
  const summe = w.vater + w.mutter + w.kind + w.hilfe;
  const miete = w.mieteGezahlt === false ? 0 : w.miete;
  const rest = (korb) => [summe - hi(miete) - hi(korb), summe - lo(miete) - lo(korb)];
  const anteil = (korb) => [lo(korb) / summe * 100, hi(korb) / summe * 100];
  return {
    summe, rest: rest(w.korb), anteil: anteil(w.korb),
    restM: w.korbMitMargarine ? rest(w.korbMitMargarine) : null,
    anteilM: w.korbMitMargarine ? anteil(w.korbMitMargarine) : null,
  };
}
const prozent = ([a, b]) => (Math.abs(a - b) < 0.05 ? `${zahl(a)} %` : `${zahl(a)}–${zahl(b)} %`);
// Rest: Minus heißt „es fehlen …“
function restText([a, b]) {
  if (Math.abs(a - b) < 0.01) return a < 0 ? `es fehlen ${geld(a)}` : geld(a);
  if (a >= 0) return `${geld(a)} – ${geld(b)}`;
  if (b < 0) return `es fehlen ${geld(b)} bis ${geld(a)}`;
  return `es fehlen bis zu ${geld(a)}; im besten Fall bleiben ${geld(b)}`;
}

export function haushaltsbuch(ui, def, { bis = 9999, knopf = 'Schließen', start = null, zusatz = '' } = {}) {
  return new Promise((fertig) => {
    const seiten = def.seiten.filter((s) => s.jahr <= bis);
    const f = ui.fenster({ titel: def.titel, klasse: 'breit', kopf: el('div', '', ui.markeHtml(def.marke)), beiSchliessen: () => fertig(true) });
    const leiste = el('div', 'reiter'), blatt = el('div', 'hbuch');
    f.inhalt.append(leiste, blatt);
    const zeile = (name, wert, marke, klasse = '') => `<tr class="${klasse}"><td>${name}</td><td>${wert}</td><td class="art">${marke ? ui.markeHtml(marke) : ''}</td></tr>`;
    const zeige = (s) => {
      [...leiste.children].forEach((b) => b.classList.toggle('an', b.dataset.j === String(s.jahr)));
      const kopf = `<h3 class="zw">${esc(s.reiter || String(s.jahr))}: ${esc(s.titel)}</h3>`
        + (s.erhebung ? `<p class="erhebung">${esc(s.erhebung)}</p>` : '') + `<p>${esc(s.text)}</p>`;
      const w = s.werte;
      if (!w) { blatt.innerHTML = kopf + `<p class="ohnewerte">${esc(s.ohneWerte || '')}</p>`; return; }
      const r = rechne(w);
      const rows = def.zeilen.map((z) => {
        const name = esc(s.namen?.[z.id] || z.name);
        if (z.art === 'summe') return zeile(name, `<b>${geld(r.summe)}</b>`, z.marke, 'summe');
        if (z.art === 'rest') {
          const n = w.mieteGezahlt === false ? 'Bleibt nach dem Kernkorb (Miete nicht gezahlt)' : name;
          return zeile(esc(n), `<b>${restText(r.rest)}</b>`, z.marke, 'rest');
        }
        if (z.art === 'stunden') return zeile(name, w.stunden ? `${Math.floor(w.stunden)}${w.stunden % 1 ? '½' : ''} Stunden` : '0', z.marke);
        const v = w[z.id];
        if (z.id === 'hilfe' && !v) return zeile(name, '–', null);
        if (['vater', 'mutter', 'kind'].includes(z.id) && !v) return zeile(name, '0', null);
        let txt = geldSpanne(v), marke = z.marke;
        if (z.id === 'hilfe' && w.hilfeSpanne) txt += ` <span class="klein">(belegt: ${geldSpanne(w.hilfeSpanne)})</span>`;
        if (z.id === 'miete' && w.mieteGezahlt === false) txt += ' <span class="klein">nicht gezahlt, angeschrieben (Schulden)</span>';
        if (z.id === 'miete' && w.mieteModell) marke = 'modell';
        if (z.id === 'korb' && w.korbModell) { txt += ' <span class="klein">(Preise von 1859)</span>'; marke = 'modell'; }
        else if (z.id === 'korb' && s.jahr > 1863) { txt += ` <span class="klein">(Preise ${s.jahr === 1910 ? '1905' : s.jahr}, Mengen von 1859)</span>`; marke = 'modell'; }
        let html = zeile(name, txt, marke);
        if (z.id === 'korb' && w.korbMitMargarine) {
          html += zeile('… mit Margarine statt Butter', `${geldSpanne(w.korbMitMargarine)} <span class="klein">(${prozent(r.anteilM)} des Einkommens; bleibt: ${restText(r.restM)})</span>`, 'modell', 'margarine')
            + (s.margarineHinweis ? `<tr class="margarine"><td colspan="3" class="klein">${esc(s.margarineHinweis)}</td></tr>` : '');
        }
        return html;
      }).join('');
      const schl = zeile(esc(def.schluessel), `<b>${prozent(r.anteil)}</b>`, 'modell', 'schluessel');
      const rv = s.real;
      const real = rv ? zeile(esc(def.real.name), `<b>${rv.spanne ? `${rv.spanne[0]}–${rv.spanne[1]}` : (rv.ca ? '≈ ' : '') + rv.wert}</b>${rv.vermerk ? ` <span class="klein">(${esc(rv.vermerk)})</span>` : ''}`, def.real.marke, 'real') : '';
      blatt.innerHTML = kopf + `<div class="tabelle"><table><tbody>${rows}${schl}${real}</tbody></table></div>`
        + `<p class="quelle">${esc(s.quelle || '')}</p>`
        + (rv ? `<p class="quelle">Kaufkraft: ${esc(def.real.quelle)}</p>` : '')
        + (def.korbInhalt ? `<p class="klein">${esc(def.korbInhalt)}</p>` : '') + `<p class="klein">${esc(def.familie || '')}</p>`;
    };
    for (const s of seiten) {
      const b = el('button', '', esc(s.reiter || String(s.jahr))); b.dataset.j = String(s.jahr);
      b.addEventListener('click', () => zeige(s));
      leiste.append(b);
    }
    zeige(seiten.find((s) => s.jahr === start) || seiten[seiten.length - 1]);
    // Balken: Kernkorb in % des Einkommens (nur Seiten mit Werten; Spannen als Bereich)
    const mit = seiten.filter((s) => s.werte);
    if (mit.length >= 2) {
      const max = Math.max(...mit.map((s) => rechne(s.werte).anteil[1])) * 1.05;
      f.inhalt.append(el('div', 'simbalken anteile', `<h3 class="zw">${esc(def.schluessel)}</h3>` + mit.map((s) => {
        const [a, b] = rechne(s.werte).anteil;
        return `<div class="zeile"><span class="name">${esc(s.reiter || String(s.jahr))}</span><span class="spur"><i class="nach" style="width:${a / max * 100}%"></i>${b - a > 0.05 ? `<i class="spanne" style="left:${a / max * 100}%;width:${(b - a) / max * 100}%"></i>` : ''}</span><span class="wert"><b>${prozent([a, b])}</b></span></div>`;
      }).join('') + `<p class="klein">Über 100 %: Das Geld reicht nicht einmal für den Kernkorb.</p>`));
    }
    if (zusatz) f.inhalt.insertAdjacentHTML('beforeend', zusatz);
    const b = el('button', 'knopf', esc(knopf));
    b.addEventListener('click', () => f.schliessen());
    f.fuss.append(b);
  });
}

// Älteres Rechenblatt zur Arbeitszeit für den Warenkorb (seit G1 in Station A2 nicht mehr aufgerufen).
export function rechneKorb(ui, def, jahr) {
  const s = def.seiten.find((x) => x.jahr === jahr);
  if (!s || !s.werte || s.werte.lohn === undefined) return Promise.resolve(true);
  const w = s.werte, lohnStd = w.lohn / w.stunden;
  const r = (x) => Math.round(x * 10) / 10;
  return rechenblatt(ui, {
    titel: `Haushaltsbuch ${jahr}: Rechnet nach`,
    angaben: [`Wochenlohn der Familie: ${zahl(w.lohn)} ${def.einheitGeld}`, `Arbeitszeit in der Woche: ${zahl(w.stunden)} Stunden`, `Preis des Warenkorbs: ${zahl(w.korb)} ${def.einheitGeld}`],
    fragen: [
      { frage: `Wie viel verdient die Familie je Arbeitsstunde? (auf eine Nachkommastelle)`, einheit: def.einheitGeld, loesung: r(lohnStd), weg: `${zahl(w.lohn)} : ${zahl(w.stunden)} = ${zahl(r(lohnStd))}.`, sonst: 'Teilt den Wochenlohn durch die Wochenstunden.', hilfen: ['Stundenlohn = Wochenlohn : Wochenstunden.'] },
      { frage: `Wie viele Stunden muss die Familie für den Warenkorb arbeiten? (auf eine Nachkommastelle)`, einheit: 'Std.', loesung: r(w.korb / r(lohnStd)), weg: `${zahl(w.korb)} : ${zahl(r(lohnStd))} = ${zahl(r(w.korb / r(lohnStd)))} Stunden.`, sonst: 'Teilt den Preis des Warenkorbs durch den Stundenlohn.', hilfen: ['Arbeitszeit = Preis des Warenkorbs : Stundenlohn.'] },
    ],
  });
}
