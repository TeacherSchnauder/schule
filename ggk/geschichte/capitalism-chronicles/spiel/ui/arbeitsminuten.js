// G1 „Arbeitsminuten bauen“ (Kapitel II, Station A2): Wie lange musste die Mutter für ein Lebensmittel arbeiten?
// Schritt 1 Vorhersage (ohne Wertung) · 2 Brot selbst rechnen (geprüft, Toleranzen) · 3 vier Güter schätzen und aufdecken
// · 4 Hantel-Diagramm · 5 zwei zweistufige Analysefragen · 6 Infokarte (im Kapitel).
// Minuten = Preis in d : Stundenlohn × 60. Alle Werte stehen in inhalte.json → g1; hier wird nichts erfunden.
import { el, esc } from './oberflaeche.js';
import { leseZahl, hinweisStufen, meldung, auswahl2, zahlText } from './raetsel.js';
import { vorhersageFestlegen } from './vorhersage.js';
import { geld, geldSpanne } from './haushaltsbuch.js';
import { kurzHtml, wareSvg } from './korb.js';

// Pfund-Beträge für Gebrauchsgüter: 1920 → „£8“, 1008 → „£4 4 s“
const pfund = (d) => { const p = Math.floor(d / 240), r = d - p * 240; return `£${p}${r ? ' ' + geld(r) : ''}`; };
const pfundSpanne = (v) => (v[0] === v[1] ? pfund(v[0]) : `${pfund(v[0])} – ${pfund(v[1])}`);

const spanneText = (v) => (Array.isArray(v) ? (v[0] === v[1] ? String(v[0]) : `${v[0]}–${v[1]}`) : String(v));
const lohnzettel = (l) => `<div class="lohnzettel"><small>Lohnzettel · ${esc(l.jahr)}</small><b>${esc(l.wer)}</b><span>${esc(l.beruf)}</span>
  <span>Wochenlohn: <b>${geld(l.lohn)}</b> (${l.lohn} d)</span><span>Arbeitszeit: <b>${Math.floor(l.stunden)}${l.stunden % 1 ? '½' : ''} Stunden</b></span></div>`;
const preisschild = (g, def) => `<div class="preisschild"><small>${esc(g.name)}, ${esc(g.menge)}</small>
  <span>${g.jahrAlt || 1859} (${esc(g.ortAlt || def.ortAlt)}): <b>${geld(g.p1859)}</b></span><span>${g.jahrNeu || 'Okt. 1905'} (${esc(g.ortNeu || def.ortNeu)}): <b>${geldSpanne(g.p1905)}</b></span></div>`;
const preisschildGG = (gg) => `<div class="preisschild"><small>${esc(gg.name)}, ${esc(gg.menge)}</small>
  <span>${gg.jahrAlt}: <b>${pfundSpanne(gg.pAlt)}</b></span><span>${esc(gg.jahrNeu)}: <b>${pfundSpanne(gg.pNeu)}</b></span></div>`;

// Gebrauchsgut in Arbeitstagen: Mary und Annie jeweils als Spanne
function hantelTageHtml(gg, eigen = null) {
  const max = gg.achseMax, x = (m) => `${(m / max * 100).toFixed(2)}%`;
  const ticks = [];
  for (let m = 0; m <= max; m += 25) ticks.push(`<span style="left:${x(m)}">${m}</span>`);
  const [a1, b1] = gg.tage1860, [a2, b2] = gg.tage1906;
  return `<div class="hantel-zeile"><span class="name">${esc(gg.name)} <small>in Arbeitstagen</small></span>
      <span class="hantel-spur">
        <i class="verbindung" style="left:${x(b2)};width:calc(${x(a1)} - ${x(b2)})"></i>
        <i class="annie" style="left:calc(${x(a2)} - 5px);width:calc(${x(b2)} - ${x(a2)} + 10px)" title="Annie um 1906: ${a2}–${b2} Arbeitstage"></i>
        <i class="annie mary-spanne" style="left:calc(${x(a1)} - 5px);width:calc(${x(b1)} - ${x(a1)} + 10px)" title="Mary 1862: ${a1}–${b1} Arbeitstage"></i>
        ${eigen != null ? `<i class="eigen" style="left:${x(eigen)}" title="Eure Schätzung: ${Math.round(eigen)} Arbeitstage"></i>` : ''}
      </span>
      <span class="wert">${a1}–${b1} → <b>${a2}–${b2}</b> Tage${eigen != null ? ` <small>(ihr: ${Math.round(eigen)})</small>` : ''}</span></div>
    <div class="hantel-achse"><span class="name"></span><span class="hantel-ticks">${ticks.join('')}</span><span class="wert"></span></div>
    <p class="achse-titel">Arbeitstage der Mutter (1 Tag = Wochenstunden : 6)</p>`;
}

// Hantel-Diagramm: je Gut Punkt 1860 (Mary), Bereich 1906 (Annie), Verbindungslinie, klein die Schätzung.
export function hantelHtml(def, schaetzungen = {}, brotEigen = null) {
  const max = def.achseMax;
  const x = (m) => `${(m / max * 100).toFixed(2)}%`;
  const ticks = [];
  for (let m = 0; m <= max; m += (max <= 250 ? 50 : 100)) ticks.push(`<span style="left:${x(m)}">${m}</span>`);
  const zeilen = def.gueter.map((g) => {
    const [a, b] = g.min1906;
    const eigen = g.id === 'brot' ? brotEigen : schaetzungen[g.id];
    return `<div class="hantel-zeile"><span class="name">${esc(g.name)} <small>${esc(g.menge)}</small></span>
      <span class="hantel-spur">
        <i class="verbindung" style="left:${x(b)};width:calc(${x(g.min1860)} - ${x(b)})"></i>
        <i class="annie" style="left:calc(${x(a)} - 5px);width:calc(${x(b)} - ${x(a)} + 10px)" title="Annie 1906: ${spanneText(g.min1906)} Minuten"></i>
        <i class="mary" style="left:${x(g.min1860)}" title="Mary 1860: ${g.min1860} Minuten"></i>
        ${eigen != null ? `<i class="eigen" style="left:${x(eigen)}" title="Eure Schätzung: ${Math.round(eigen)} Minuten"></i>` : ''}
      </span>
      <span class="wert">${g.min1860} → <b>${spanneText(g.min1906)}</b> Min.${eigen != null ? ` <small>(ihr: ${Math.round(eigen)})</small>` : ''}</span></div>`;
  }).join('');
  return `<div class="hantel">
    <div class="hantel-legende"><span><i class="mary"></i> Mary 1860</span><span><i class="annie"></i> Annie 1906 (Spanne)</span>${Object.keys(schaetzungen).length || brotEigen != null ? '<span><i class="eigen"></i> eure Werte</span>' : ''}</div>
    ${zeilen}
    <div class="hantel-achse"><span class="name"></span><span class="hantel-ticks">${ticks.join('')}</span><span class="wert"></span></div>
    <p class="achse-titel">${esc(def.achse)}</p>
    ${def.gebrauchsgut ? hantelTageHtml(def.gebrauchsgut, schaetzungen[def.gebrauchsgut.id] ?? null) : ''}
  </div>`;
}

// Schritt 2: Brot selbst rechnen. Ergebnis: { werte, selbst, fehl } oder null (abgebrochen).
function brotRechnen(ui, def, vorhersageText, kurz) {
  return new Promise((fertig) => {
    const r = def.rechnen, brot = def.gueter.find((g) => g.id === 'brot');
    const f = ui.fenster({ titel: r.titel, klasse: 'breit g1', kopf: el('div', '', ui.markeHtml('modell')), beiSchliessen: (w) => fertig(w && typeof w === 'object' ? w : null) });
    f.inhalt.append(el('p', 'auftrag', esc(r.auftrag)));
    if (kurz) f.inhalt.insertAdjacentHTML('beforeend', `<div class="kurz-reihe">${kurzHtml(kurz, ['stundenlohn'])}</div>`);
    if (def.sogehts) f.inhalt.append(el('div', 'sogehts', `<span class="sg-bild">${wareSvg('zucker')}</span><div><b>${esc(def.sogehts.titel)}</b><ol>${def.sogehts.schritte.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></div>`));
    const tisch = el('div', 'g1-tisch', def.lohnzettel.map(lohnzettel).join('') + preisschild(brot, def));
    f.inhalt.append(tisch);
    const felder = r.fragen.map((q) => {
      const zeile = el('label', 'g1-eingabe', `<span>${esc(q.frage)}</span>`);
      const inp = el('input'); inp.type = 'text'; inp.inputMode = 'decimal'; inp.autocomplete = 'off';
      const ein = el('span', 'einheit', esc(q.einheit));
      const mark = el('span', 'mark');
      zeile.append(inp, ein, mark);
      f.inhalt.append(zeile);
      return { q, inp, mark };
    });
    const rueck = el('div', 'rueck'); rueck.setAttribute('aria-live', 'polite');
    const hilfenEl = el('div', 'hilfen');
    f.inhalt.append(rueck, hilfenEl);
    f.inhalt.append(el('p', 'quelle', 'Quellen: ' + esc(def.quelleLoehne) + ' ' + esc(def.quellePreise)));
    const h = hinweisStufen(r.hilfen, hilfenEl);
    const links = el('div', 'links'); links.append(h.knopf);
    const pruefen = el('button', 'knopf', 'Prüfen');
    const weiter = el('button', 'knopf', 'Weiter'); weiter.hidden = true;
    f.fuss.append(links, pruefen, weiter);
    let fehl = 0, ergebnis = null;
    const ok = (q, x) => Number.isFinite(x) && x >= q.von && x <= q.bis;
    const abschluss = (selbst) => {
      pruefen.hidden = true; h.aus(); weiter.hidden = false;
      const werte = Object.fromEntries(felder.map(({ q, inp }) => [q.id, leseZahl(inp.value)]));
      for (const { q, inp, mark } of felder) {
        inp.disabled = true;
        if (!selbst) { inp.value = zahlText(q.loesung); }
        mark.textContent = '✓'; mark.className = 'mark richtig';
      }
      ergebnis = { werte: selbst ? werte : Object.fromEntries(felder.map(({ q }) => [q.id, q.loesung])), selbst, fehl };
      if (selbst) meldung(rueck, 'richtig', 'Richtig.', r.erfolg);
      else { rueck.className = 'rueck falsch'; rueck.innerHTML = `<p class="loesung"><b>Lösung (nicht selbst gelöst):</b> ${esc(r.loesung)}</p>`; }
      const paar = el('div', 'vergleich2');
      paar.append(el('div', 'vh eigen', `<small>Eure Vorhersage</small><b>${esc(vorhersageText || '–')}</b>`),
        el('div', 'vh ergebnis', `<small>Ergebnis der Rechnung</small><b>${esc(r.befund)}</b>`));
      f.inhalt.append(paar, el('p', 'klein', 'Vorhersagen werden hier nicht bewertet.'));
      paar.scrollIntoView({ block: 'nearest' });
      if (!ui.touch) weiter.focus();
    };
    pruefen.addEventListener('click', () => {
      let alle = true;
      for (const { q, inp, mark } of felder) {
        const richtig = ok(q, leseZahl(inp.value));
        mark.textContent = richtig ? '✓' : '✗'; mark.className = 'mark ' + (richtig ? 'richtig' : 'falsch');
        if (!richtig) alle = false;
      }
      if (alle) { abschluss(true); return; }
      fehl++;
      meldung(rueck, 'falsch', 'Noch nicht.', fehl >= 4 ? '' : r.falsch);
      if (fehl >= 4) { abschluss(false); return; }
      h.freigeben();
    });
    weiter.addEventListener('click', () => f.schliessen(ergebnis));
    if (!ui.touch) felder[0].inp.focus();
  });
}

// Schritt 3: Zucker, Butter und Penny-Brief (Minuten) sowie die Nähmaschine (Arbeitstage) schätzen, dann aufdecken. Ergebnis: { id: Wert } oder null.
function schaetzen(ui, def, kurz) {
  return new Promise((fertig) => {
    const s = def.schaetzen;
    const f = ui.fenster({ titel: s.titel, klasse: 'breit g1', kopf: el('div', '', ui.markeHtml('modell')), beiSchliessen: (w) => fertig(w && typeof w === 'object' ? w : null) });
    f.inhalt.append(el('p', 'auftrag', esc(s.auftrag)), el('div', 'g1-tisch klein-tisch', def.lohnzettel.map(lohnzettel).join('')));
    const werte = {};
    const reihen = def.gueter.filter((g) => g.id !== 'brot').map((g) => {
      const box = el('div', 'g1-gut');
      box.append(el('div', 'g1-gut-kopf', preisschild(g, def)));
      const spur = el('div', 'g1-regler');
      const r = el('input'); r.type = 'range'; r.min = '0'; r.max = String(def.achseMax); r.step = '1'; r.value = String(g.min1860);
      r.setAttribute('aria-label', `Minuten für ${g.name} 1906`);
      const anzeige = el('span', 'g1-wert');
      const mary = el('span', 'g1-mary', `Mary 1860: <b>${g.min1860} Min.</b>`);
      const aufgedeckt = el('div', 'g1-auf'); aufgedeckt.hidden = true;
      const setze = () => { werte[g.id] = Number(r.value); anzeige.innerHTML = `Annie 1906, eure Schätzung: <b>${r.value} Min.</b>`; };
      r.addEventListener('input', setze); setze();
      spur.append(mary, r, anzeige);
      box.append(spur, aufgedeckt);
      f.inhalt.append(box);
      return { g, r, aufgedeckt };
    });
    const gg = def.gebrauchsgut;
    if (gg) {
      f.inhalt.append(el('h3', 'zw', 'Ein Gebrauchsgut: ' + esc(gg.name)), el('p', 'auftrag', esc(gg.auftrag)));
      if (kurz) f.inhalt.insertAdjacentHTML('beforeend', `<div class="kurz-reihe">${kurzHtml(kurz, ['arbeitstag'])}</div>`);
      const box = el('div', 'g1-gut gebrauchsgut');
      box.append(el('div', 'g1-gut-kopf', `<span class="g1-bild">${wareSvg(gg.id)}</span>` + preisschildGG(gg)));
      const spur = el('div', 'g1-regler');
      const r = el('input'); r.type = 'range'; r.min = '0'; r.max = String(gg.achseMax); r.step = '1'; r.value = String(gg.start);
      r.setAttribute('aria-label', `Arbeitstage für ${gg.name} um 1906`);
      const anzeige = el('span', 'g1-wert');
      const aufgedeckt = el('div', 'g1-auf'); aufgedeckt.hidden = true;
      const setze = () => { werte[gg.id] = Number(r.value); anzeige.innerHTML = `Annie um 1906, eure Schätzung: <b>${r.value} Arbeitstage</b>`; };
      r.addEventListener('input', setze); setze();
      spur.append(el('span', 'g1-mary', `Mary 1862: <b>${gg.tage1860[0]}–${gg.tage1860[1]} Tage</b>`), r, anzeige);
      box.append(spur, aufgedeckt);
      f.inhalt.append(box);
      reihen.push({ g: { id: gg.id, min1906: gg.tage1906, einheit: 'Tage' }, r, aufgedeckt });
      f.inhalt.append(el('p', 'quelle', esc(gg.quelle)));
    }
    f.inhalt.append(el('p', 'quelle', 'Quellen: ' + esc(def.quelleLoehne) + ' ' + esc(def.quellePreise)));
    const auf = el('button', 'knopf', 'Aufdecken');
    const weiter = el('button', 'knopf', 'Weiter'); weiter.hidden = true;
    f.fuss.append(el('div', 'links', `<span class="klein">${esc(s.hinweis)}</span>`), auf, weiter);
    auf.addEventListener('click', () => {
      for (const { g, r, aufgedeckt } of reihen) {
        r.disabled = true;
        aufgedeckt.hidden = false;
        const e = g.einheit || 'Min.';
        aufgedeckt.innerHTML = `<div class="vergleich2 klein"><div class="vh eigen"><small>Eure Schätzung</small><b>${werte[g.id]} ${e}</b></div>`
          + `<div class="vh ergebnis"><small>${g.einheit ? 'Modell (Annie um 1906)' : 'Belegt (Annie 1906)'}</small><b>${spanneText(g.min1906)} ${e}</b></div></div>`;
      }
      auf.hidden = true; weiter.hidden = false;
      f.inhalt.append(el('p', 'klein', esc(s.ohneWertung)));
      if (gg) f.inhalt.append(el('p', 'rueck hilfe', `<b>•</b> ${esc(gg.befund)}`));
      if (!ui.touch) weiter.focus();
    });
    weiter.addEventListener('click', () => f.schliessen({ ...werte }));
  });
}

// Schritt 4: Hantel-Diagramm als Fenster
function diagramm(ui, def, schaetzungen, brotEigen, knopf) {
  return new Promise((fertig) => {
    const f = ui.fenster({ titel: def.diagramm.titel, klasse: 'breit g1', schliessbar: false, kopf: el('div', '', ui.markeHtml('modell')), beiSchliessen: () => fertig(true) });
    f.inhalt.append(el('p', '', esc(def.diagramm.text)));
    f.inhalt.insertAdjacentHTML('beforeend', hantelHtml(def, schaetzungen, brotEigen));
    f.inhalt.append(el('p', 'quelle', esc(def.diagramm.unterschrift)));
    const b = el('button', 'knopf', esc(knopf));
    b.addEventListener('click', () => f.schliessen());
    f.fuss.append(b);
  });
}

// Ganzer Ablauf. ablage: st().g1. aktiv: Lehrkraft-Schalter „Arbeitsminuten bauen“.
// Ergebnis: true (fertig) oder false (abgebrochen; Fortschritt bleibt in der Ablage).
export async function arbeitsminuten(ui, def, ablage, { aktiv = true, tagebuch = () => {}, kurz = null } = {}) {
  if (!aktiv) {
    await diagramm(ui, def, {}, null, 'Ins Tagebuch');
    tagebuch();
    return true;
  }
  ablage.nichtSelbst ??= [];
  if (!ablage.vorhersage) {
    const w = await vorhersageFestlegen(ui, def.vorhersage);
    if (!w) return false;
    ablage.vorhersage = w;
  }
  const vText = def.vorhersage.karten.find((k) => k.id === ablage.vorhersage)?.text;
  if (!ablage.eingaben) {
    const e = await brotRechnen(ui, def, vText, kurz);
    if (!e) return false;
    ablage.eingaben = e.werte; ablage.rechnenSelbst = e.selbst; ablage.rechnenFehl = e.fehl;
    if (!e.selbst && !ablage.nichtSelbst.includes('brot')) ablage.nichtSelbst.push('brot');
  }
  if (!ablage.schaetzungen) {
    const s = await schaetzen(ui, def, kurz);
    if (!s) return false;
    ablage.schaetzungen = s;
  }
  await diagramm(ui, def, ablage.schaetzungen, ablage.eingaben?.d ?? null, 'Ins Tagebuch');
  tagebuch();
  ablage.analyse ??= {};
  for (const a of def.analyse) {
    if (ablage.analyse[a.id]) continue;
    if (!await auswahl2(ui, a, ablage.analyse)) return false;
    if (ablage.analyse[a.id] && !ablage.analyse[a.id].selbst && !ablage.nichtSelbst.includes(a.id)) ablage.nichtSelbst.push(a.id);
  }
  return true;
}

// Text für „Notizen kopieren“
export function arbeitsminutenText(def, g) {
  if (!g) return [];
  const z = ['', 'ARBEITSMINUTEN DER MUTTER (G1)'];
  const v = def.vorhersage.karten.find((k) => k.id === g.vorhersage)?.text;
  if (v) z.push(`- Vorhersage (Brot): ${v}. Ergebnis: ${def.rechnen.befund}`);
  if (g.eingaben) z.push(`- Brot gerechnet: Mary ${zahlText(g.eingaben.b)} Min., Annie ${zahlText(g.eingaben.d)} Min.${g.rechnenSelbst === false ? ' (nicht selbst gelöst)' : ''}`);
  if (g.schaetzungen) for (const gut of def.gueter.filter((x) => x.id !== 'brot')) {
    z.push(`- ${gut.name} (${gut.menge}): geschätzt ${g.schaetzungen[gut.id]} Min., belegt ${spanneText(gut.min1906)} Min. (Mary 1860: ${gut.min1860} Min.)`);
  }
  const gg = def.gebrauchsgut;
  if (gg && g.schaetzungen?.[gg.id] != null) z.push(`- ${gg.name}: geschätzt ${g.schaetzungen[gg.id]} Arbeitstage, Modell ${spanneText(gg.tage1906)} Arbeitstage (Mary 1862: ${spanneText(gg.tage1860)})`);
  if (g.nichtSelbst?.length) z.push(`- Nicht selbst gelöst: ${g.nichtSelbst.map((id) => id === 'brot' ? 'Brot rechnen' : (def.analyse.find((a) => a.id === id)?.titel || id)).join(', ')}`);
  return z;
}
