// Kernkorb, Münzen und Marktstand (Kapitel II, Stationen A1 und A3).
// Alle Beträge intern in Pence (12 d = 1 s, 20 s = 1 £). Alle Zahlen stehen in inhalte.json → korb, mary, jack.
// Bausteine: Warenbilder (SVG), Korb mit Füllstand, Münzen, „Kurz erklärt“-Kästen, Balken „Wohin geht das Geld?“,
// Kernkorb-Bild mit heutigen Einheiten, Marktstand (einkaufen mit festem Budget), Lohntüten zählen.
import { el, esc } from './oberflaeche.js';
import { leseZahl, hinweisStufen, meldung } from './raetsel.js';
import { geld } from './haushaltsbuch.js';

// ---------- Warenbilder: einfache Zeichnungen, 48 × 48 ----------
const S = (inner) => `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">${inner}</svg>`;
const WARE = {
  brot: S('<ellipse cx="24" cy="30" rx="19" ry="10" fill="#b5793a"/><path d="M6 29c0-9 8-15 18-15s18 6 18 15" fill="#c98d48" stroke="#7a4e22" stroke-width="1.5"/><path d="M15 19l3 6M23 17l2 7M31 18l1 7" stroke="#7a4e22" stroke-width="1.6" stroke-linecap="round"/>'),
  mehl: S('<path d="M13 12h22l3 30H10z" fill="#f2ead8" stroke="#8a7a60" stroke-width="1.6"/><path d="M13 12c3-4 19-4 22 0" fill="none" stroke="#8a7a60" stroke-width="1.6"/><text x="24" y="33" font-size="9" text-anchor="middle" fill="#6b5b40" font-family="serif">MEHL</text>'),
  kartoffeln: S('<ellipse cx="16" cy="31" rx="10" ry="8" fill="#b08a55" stroke="#6e5230" stroke-width="1.4"/><ellipse cx="31" cy="33" rx="11" ry="7.5" fill="#c09a62" stroke="#6e5230" stroke-width="1.4"/><ellipse cx="25" cy="21" rx="9" ry="7" fill="#a98250" stroke="#6e5230" stroke-width="1.4"/><circle cx="13" cy="29" r="1" fill="#6e5230"/><circle cx="33" cy="32" r="1" fill="#6e5230"/><circle cx="26" cy="20" r="1" fill="#6e5230"/>'),
  fleisch: S('<path d="M8 26c0-9 9-14 19-13 9 1 14 7 13 14-1 8-10 12-19 11S8 33 8 26z" fill="#b3453a" stroke="#6d231c" stroke-width="1.5"/><path d="M14 25c3-5 11-7 17-4" fill="none" stroke="#f0d9c8" stroke-width="2.4" stroke-linecap="round"/><circle cx="30" cy="29" r="3" fill="#f3e6d6"/>'),
  speck: S('<rect x="7" y="14" width="34" height="7" rx="3" fill="#c7655a"/><rect x="7" y="21" width="34" height="4" rx="2" fill="#f1dccb"/><rect x="7" y="25" width="34" height="7" rx="3" fill="#b85449"/><rect x="7" y="32" width="34" height="3" rx="1.5" fill="#f1dccb"/>'),
  milch: S('<path d="M17 8h14v6l5 7v20a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3V21l5-7z" fill="#fbf8f0" stroke="#7d8a8e" stroke-width="1.6"/><path d="M12 27h24v14a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3z" fill="#e8eef0"/><rect x="16" y="6" width="16" height="4" rx="1" fill="#56646b"/>'),
  zucker: S('<path d="M24 5l13 37H11z" fill="#fdfbf6" stroke="#8b8577" stroke-width="1.6"/><path d="M13.5 35h21l2.5 7H11z" fill="#4c6a8c"/>'),
  butter: S('<path d="M8 22l10-7h22v15l-10 7H8z" fill="#f3d36b" stroke="#a5852b" stroke-width="1.5"/><path d="M8 22h22v15M30 22l10-7" fill="none" stroke="#a5852b" stroke-width="1.5"/>'),
  margarine: S('<path d="M10 20h28l-2 20H12z" fill="#f7efc7" stroke="#8d8255" stroke-width="1.6"/><rect x="8" y="15" width="32" height="6" rx="2" fill="#5a7d5a"/><text x="24" y="34" font-size="7" text-anchor="middle" fill="#5a5130" font-family="serif">MARG.</text>'),
  brief: S('<rect x="6" y="13" width="36" height="24" rx="2" fill="#f6efe0" stroke="#7a6a50" stroke-width="1.6"/><path d="M6 15l18 12 18-12" fill="none" stroke="#7a6a50" stroke-width="1.6"/><rect x="33" y="16" width="6" height="7" fill="#b3453a"/>'),
  naehmaschine: S('<rect x="6" y="36" width="36" height="5" rx="1" fill="#6b4a2b"/><path d="M10 36V22a6 6 0 0 1 6-6h18a4 4 0 0 1 4 4v6h-6v-3H18v13z" fill="#26211e"/><path d="M33 26v8" stroke="#26211e" stroke-width="2.4"/><circle cx="40" cy="22" r="4" fill="none" stroke="#a8843f" stroke-width="2"/><path d="M16 20h14" stroke="#d2b06a" stroke-width="1.4"/>'),
};
export const wareSvg = (id) => WARE[id] || WARE.brot;

// ---------- Münzen ----------
const MUENZE = {
  pfund: { t: '£1', f: '#d9b24c', r: '#8a6a1c', g: 17 },
  schilling: { t: '1 s', f: '#d9dbd6', r: '#7b807d', g: 14 },
  penny: { t: '1 d', f: '#b9774a', r: '#6f4224', g: 19 },
};
const muenzeSvg = (art) => {
  const m = MUENZE[art];
  return `<svg class="muenze ${art}" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="${m.g}" fill="${m.f}" stroke="${m.r}" stroke-width="2"/><circle cx="20" cy="20" r="${m.g - 4}" fill="none" stroke="${m.r}" stroke-width="0.8" stroke-dasharray="1.5 1.5"/><text x="20" y="24.5" font-size="11" text-anchor="middle" fill="#2b2520" font-family="serif" font-weight="600">${m.t}</text></svg>`;
};
// Betrag als Münzen: £-Stücke, Schillinge, Pence (halbe Pence als ½)
export function muenzenHtml(d, { max = 12 } = {}) {
  let p = Math.floor(d / 240), s = Math.floor((d - p * 240) / 12), r = d - p * 240 - s * 12;
  const teile = [];
  const reihe = (art, n) => {
    if (!n) return;
    const zeige = Math.min(n, max);
    teile.push(`<span class="muenzreihe" title="${n} × ${MUENZE[art].t}">${Array(zeige).fill(muenzeSvg(art)).join('')}${n > zeige ? `<b>× ${n}</b>` : ''}</span>`);
  };
  reihe('pfund', p); reihe('schilling', s);
  const ganz = Math.floor(r); reihe('penny', ganz);
  if (r - ganz > 0) teile.push('<span class="muenzreihe halb">+ ½ d</span>');
  return `<span class="muenzen">${teile.join('') || '<i class="leer">leer</i>'}</span>`;
}

// ---------- Kurz erklärt ----------
// def.kurz = { id: { titel, text } } (Text darf <b> und <small> enthalten; er steht in inhalte.json, nicht in Eingaben)
export function kurzHtml(kurz, ids, { offen = false } = {}) {
  return ids.filter((id) => kurz[id]).map((id) => `<details class="kurz"${offen ? ' open' : ''}><summary><span>Kurz erklärt:</span> ${esc(kurz[id].titel)}</summary>`
    + `<div>${kurz[id].text}</div>${id === 'sd' ? `<div class="kurz-muenzen">${muenzeSvg('penny')}<span>12 ×</span> = ${muenzeSvg('schilling')}<span>20 ×</span> = ${muenzeSvg('pfund')}</div>` : ''}</details>`).join('');
}

// ---------- Korb mit Füllstand (0…1) und Waren ----------
export function korbHtml(fuell, waren = [], { titel = '' } = {}) {
  const f = Math.max(0, Math.min(1, fuell));
  const hoehe = 34 * f; // Innenraum des Korbs: y 52…86
  const stapel = waren.slice(0, 12).map((w, i) => `<g transform="translate(${18 + (i % 6) * 21},${84 - hoehe - 22 - Math.floor(i / 6) * 14}) scale(0.5)">${WARE[w] ? WARE[w].replace(/^<svg[^>]*>|<\/svg>$/g, '') : ''}</g>`).join('');
  return `<figure class="korb" aria-label="Korb zu ${Math.round(f * 100)} Prozent gefüllt">
    <svg viewBox="0 0 160 100">
      <defs><clipPath id="korbInnen"><path d="M14 50h132l-12 38H26z"/></clipPath></defs>
      <path d="M36 50c0-30 88-30 88 0" fill="none" stroke="#7a5f2c" stroke-width="5"/>
      ${f > 0 ? stapel : ''}
      <rect x="0" y="${86 - hoehe}" width="160" height="${hoehe + 2}" fill="#d9b779" clip-path="url(#korbInnen)" opacity="0.9"/>
      <path d="M10 48h140l-14 42H24z" fill="none" stroke="#7a5f2c" stroke-width="3"/>
      <path d="M18 60h124M21 70h118M24 80h112" stroke="#a8843f" stroke-width="1.6" opacity="0.8"/>
      <path d="M40 48l4 42M64 48l2 42M88 48v42M112 48l-2 42M134 48l-4 42" stroke="#a8843f" stroke-width="1.6" opacity="0.8"/>
    </svg>
    <figcaption>${titel ? esc(titel) + ': ' : ''}<b>${Math.round(f * 100)} %</b> des Kernkorbs</figcaption></figure>`;
}

// ---------- Kernkorb als Bild mit heutigen Einheiten ----------
export function kernkorbHtml(korb, { preise = null } = {}) {
  const karten = korb.gueter.map((g) => `<div class="kk-gut">${WARE[g.id] || ''}<b>${esc(g.name)}</b><span>${esc(g.heute)}</span>${preise ? `<small>${geld(g.n * g[preise])}</small>` : ''}</div>`).join('');
  return `<div class="kernkorb"><p class="kk-titel">${esc(korb.titel)}</p><div class="kk-raster">${karten}</div>`
    + `<p class="fussnote">${esc(korb.fussnote)}</p></div>`;
}

// ---------- Balken „Wohin geht das Geld?“ ----------
// teile: [{ name, d, art: 'miete'|'korb'|'rest'|'fehlt'|'offen' }], basis: Einkommen in d
export function geldBalkenHtml(titel, basis, teile, { hinweis = '' } = {}) {
  const summe = Math.max(basis, teile.reduce((a, t) => a + Math.max(0, t.d), 0));
  const segmente = teile.filter((t) => t.d > 0).map((t) => {
    const w = t.d / summe * 100;
    return `<span class="gb-teil ${t.art}" style="width:${w.toFixed(2)}%" title="${esc(t.name)}: ${geld(t.d)}">${w >= 14 ? `${Math.round(t.d / basis * 100)} %` : ''}</span>`;
  }).join('');
  const legende = teile.map((t) => `<li><i class="gb-farbe ${t.art}"></i>${esc(t.name)}: <b>${t.art === 'fehlt' ? 'es fehlen ' : ''}${geld(t.d)}</b>${basis > 0 && t.art !== 'fehlt' ? ` <small>(${Math.round(t.d / basis * 100)} %)</small>` : ''}</li>`).join('');
  return `<div class="geldbalken"><p class="gb-titel">${esc(titel)} <small>Einkommen: ${geld(basis)}</small></p>
    <div class="gb-spur">${segmente}${basis < summe ? `<span class="gb-grenze" style="left:${(basis / summe * 100).toFixed(2)}%" title="Einkommen"></span>` : ''}</div>
    <ul class="gb-legende">${legende}</ul>${hinweis ? `<p class="klein">${esc(hinweis)}</p>` : ''}</div>`;
}

// ---------- Marktstand: mit festem Budget den Kernkorb füllen ----------
// cfg: { titel, marke, lage, auftrag, budget, miete?: { d, text }, gueter: korb.gueter, preis: 'p1859'|'p1930',
//        varianten?: { id: [{ id, name, preis }] }, ref: 'p1859', kurz, kurzIds, quelle, fertig, start? }
// Ergebnis: { kauf: { id: { n, v } }, ausgabe, fuell } oder null.
export function marktstand(ui, cfg) {
  return new Promise((fertig) => {
    const f = ui.fenster({ titel: cfg.titel, klasse: 'breit markt', kopf: el('div', '', ui.markeHtml(cfg.marke || 'modell')), beiSchliessen: (w) => fertig(w && typeof w === 'object' ? w : null) });
    if (cfg.lage) f.inhalt.append(el('p', '', esc(cfg.lage)));
    f.inhalt.append(el('p', 'auftrag', esc(cfg.auftrag)));
    if (cfg.kurzIds?.length) f.inhalt.insertAdjacentHTML('beforeend', `<div class="kurz-reihe">${kurzHtml(cfg.kurz, cfg.kurzIds)}</div>`);
    const kauf = {};
    for (const g of cfg.gueter) kauf[g.id] = { n: cfg.start?.[g.id]?.n ?? 0, v: cfg.start?.[g.id]?.v ?? cfg.varianten?.[g.id]?.[0]?.id ?? null };
    const preisVon = (g) => {
      const vs = cfg.varianten?.[g.id];
      if (vs) return vs.find((x) => x.id === kauf[g.id].v).preis;
      return g[cfg.preis];
    };
    const verfuegbar = cfg.budget - (cfg.miete?.d || 0);
    const ausgabe = () => cfg.gueter.reduce((a, g) => a + kauf[g.id].n * preisVon(g), 0);
    const refVoll = cfg.gueter.reduce((a, g) => a + g.n * g[cfg.ref], 0);
    const fuell = () => cfg.gueter.reduce((a, g) => a + Math.min(kauf[g.id].n, g.n) * g[cfg.ref], 0) / refVoll;

    const kopf = el('div', 'markt-kopf');
    const kasse = el('div', 'markt-kasse');
    const korbEl = el('div', 'markt-korb');
    kopf.append(kasse, korbEl);
    f.inhalt.append(kopf);
    const stand = el('div', 'markt-stand');
    f.inhalt.append(stand);
    const zeilen = cfg.gueter.map((g) => {
      const z = el('div', 'markt-gut');
      const bild = el('span', 'markt-bild', WARE[g.id] || '');
      const text = el('div', 'markt-text');
      const preisEl = el('span', 'markt-preis');
      text.append(el('b', '', esc(g.name)), el('span', 'klein', `Wochenmenge im Kernkorb: ${esc(g.heute)}`));
      const vs = cfg.varianten?.[g.id];
      let wahl = null;
      if (vs) {
        wahl = el('div', 'markt-varianten');
        for (const v of vs) {
          const b = el('button', 'option klein-option', `${esc(v.name)}<small>${geld(v.preis)} je ${esc(g.einheit)}</small>`);
          b.setAttribute('aria-pressed', String(kauf[g.id].v === v.id));
          b.addEventListener('click', () => {
            kauf[g.id].v = v.id;
            for (const x of wahl.children) { x.setAttribute('aria-pressed', String(x === b)); x.classList.toggle('gewaehlt', x === b); }
            // Teurere Sorte: so viele Stücke zurücklegen, bis das Geld wieder reicht
            let weg = 0;
            while (kauf[g.id].n > 0 && ausgabe() > verfuegbar + 1e-9) { kauf[g.id].n--; weg++; }
            auffrischen();
            if (weg) meldeKurz(`Mit der teureren Sorte reicht das Geld nicht: ${weg} ${weg === 1 ? 'Stück' : 'Stück'} ${g.name} zurückgelegt.`);
          });
          b.classList.toggle('gewaehlt', kauf[g.id].v === v.id);
          wahl.append(b);
        }
        text.append(wahl);
      }
      text.append(preisEl);
      const zaehler = el('div', 'markt-zaehler');
      const minus = el('button', 'knopf still rund', '−'); minus.setAttribute('aria-label', `${g.name}: eins weniger`);
      const anzahl = el('span', 'markt-anzahl');
      const plus = el('button', 'knopf rund', '+'); plus.setAttribute('aria-label', `${g.name}: eins mehr`);
      minus.addEventListener('click', () => { if (kauf[g.id].n > 0) { kauf[g.id].n--; auffrischen(); } });
      plus.addEventListener('click', () => {
        if (kauf[g.id].n >= g.n) { meldeKurz(`Mehr ${g.name} braucht die Familie in einer Woche nicht.`); return; }
        if (ausgabe() + preisVon(g) > verfuegbar + 1e-9) { meldeKurz(`Dafür reicht das Geld nicht mehr: Es fehlen ${geld(ausgabe() + preisVon(g) - verfuegbar)}.`); return; }
        kauf[g.id].n++; auffrischen();
      });
      zaehler.append(minus, anzahl, plus);
      z.append(bild, text, zaehler);
      stand.append(z);
      return { g, preisEl, anzahl, minus, plus, z };
    });
    const rueck = el('div', 'rueck'); rueck.setAttribute('aria-live', 'polite');
    f.inhalt.append(rueck);
    if (cfg.quelle) f.inhalt.append(el('p', 'quelle', esc(cfg.quelle)));
    let meldeTimer = 0;
    const meldeKurz = (t) => { rueck.className = 'rueck hilfe'; rueck.innerHTML = `<b>•</b> ${esc(t)}`; clearTimeout(meldeTimer); meldeTimer = setTimeout(() => { rueck.className = 'rueck'; rueck.innerHTML = ''; }, 4200); };

    function auffrischen() {
      const a = ausgabe(), bleibt = verfuegbar - a;
      const waren = cfg.gueter.filter((g) => kauf[g.id].n > 0).map((g) => (cfg.varianten?.[g.id] && kauf[g.id].v === 'margarine' ? 'margarine' : g.id));
      kasse.innerHTML = `<p class="markt-budget">${esc(cfg.budgetText || 'Geld für die Woche')}: <b>${geld(cfg.budget)}</b></p>`
        + (cfg.miete ? `<p>${esc(cfg.miete.text)}: <b>− ${geld(cfg.miete.d)}</b></p>` : '')
        + `<p>Im Korb: <b>− ${geld(a)}</b></p><p class="markt-bleibt">Bleibt: <b>${geld(bleibt)}</b></p>${muenzenHtml(Math.max(0, Math.floor(bleibt * 2) / 2), { max: 10 })}`;
      korbEl.innerHTML = korbHtml(fuell(), waren);
      for (const { g, preisEl, anzahl, minus, plus, z } of zeilen) {
        const p = preisVon(g), n = kauf[g.id].n;
        preisEl.innerHTML = `<b>${geld(p)}</b> je ${esc(g.einheit)}`;
        anzahl.innerHTML = `<b>${n}</b> von ${g.n}`;
        minus.disabled = n === 0;
        plus.classList.toggle('gesperrt', n >= g.n || a + p > verfuegbar + 1e-9);
        z.classList.toggle('voll', n >= g.n);
      }
    }
    auffrischen();
    const ok = el('button', 'knopf', esc(cfg.fertig || 'Fertig eingekauft'));
    f.fuss.append(el('div', 'links', `<span class="klein">${esc(cfg.fussText || 'Hier gibt es kein Richtig oder Falsch.')}</span>`), ok);
    ok.addEventListener('click', () => {
      const ergebnis = { kauf: JSON.parse(JSON.stringify(kauf)), ausgabe: ausgabe(), fuell: fuell() };
      f.schliessen(ergebnis);
    });
  });
}

// Was im Korb liegt, als Text (für Notizen und Auswertung)
export function kaufText(gueter, kauf, varianten = {}) {
  const teile = gueter.filter((g) => kauf[g.id]?.n > 0).map((g) => {
    const v = varianten[g.id]?.find((x) => x.id === kauf[g.id].v);
    return `${kauf[g.id].n} von ${g.n} ${v?.ersetzt ? v.name : g.name}${v && !v.ersetzt ? ` (${v.name})` : ''}`;
  });
  const weg = gueter.filter((g) => !(kauf[g.id]?.n > 0)).map((g) => g.name);
  return { gekauft: teile.join(', ') || 'nichts', weggelassen: weg.join(', ') || 'nichts' };
}

// ---------- Lohntüten zählen: Einkommen in s und d eintragen (geprüft) ----------
// def: { titel, auftrag, tueten: [{ wer, beruf, d }], loesung: { s, d }, hilfen, falsch, erfolg, kurz, quelle }
// Ergebnis: { selbst, fehl } oder null
export function lohntueten(ui, def, kurz) {
  return new Promise((fertig) => {
    const f = ui.fenster({ titel: def.titel, klasse: 'breit lohn', kopf: el('div', '', ui.markeHtml('tatsache')), beiSchliessen: (w) => fertig(w && typeof w === 'object' ? w : null) });
    f.inhalt.append(el('p', 'auftrag', esc(def.auftrag)));
    f.inhalt.insertAdjacentHTML('beforeend', `<div class="kurz-reihe">${kurzHtml(kurz, ['sd'], { offen: true })}</div>`);
    const tisch = el('div', 'tueten');
    let offen = 0;
    const kasseEl = el('div', 'haushaltskasse', '<small>Haushaltskasse</small><span class="leer">noch leer</span>');
    const eingabe = el('div', 'lohn-eingabe'); eingabe.hidden = true;
    for (const t of def.tueten) {
      const b = el('button', 'tuete', `<span class="tuete-kopf">Lohntüte</span><b>${esc(t.wer)}</b><small>${esc(t.beruf)}</small><span class="tuete-zu">antippen zum Öffnen</span>`);
      b.addEventListener('click', () => {
        if (b.classList.contains('offen')) return;
        b.classList.add('offen');
        b.querySelector('.tuete-zu').outerHTML = `<span class="tuete-betrag">${geld(t.d)}</span>${muenzenHtml(t.d, { max: 8 })}`;
        offen++;
        const sp = kasseEl.querySelector('.leer'); if (sp) sp.remove();
        kasseEl.insertAdjacentHTML('beforeend', `<span class="kasse-posten">${esc(t.wer)}: ${geld(t.d)}</span>`);
        if (offen === def.tueten.length) { eingabe.hidden = false; if (!ui.touch) sFeld.focus(); eingabe.scrollIntoView({ block: 'nearest' }); }
      });
      tisch.append(b);
    }
    tisch.append(kasseEl);
    f.inhalt.append(tisch);
    eingabe.append(el('p', 'auftrag', esc(def.frage)));
    const zeile = el('div', 'sd-felder');
    const sFeld = el('input'); sFeld.inputMode = 'numeric'; sFeld.autocomplete = 'off'; sFeld.setAttribute('aria-label', 'Schilling');
    const dFeld = el('input'); dFeld.inputMode = 'numeric'; dFeld.autocomplete = 'off'; dFeld.setAttribute('aria-label', 'Pence');
    zeile.append(sFeld, el('span', '', 's'), dFeld, el('span', '', 'd'));
    eingabe.append(zeile);
    const rueck = el('div', 'rueck'); rueck.setAttribute('aria-live', 'polite');
    const hilfenEl = el('div', 'hilfen');
    eingabe.append(rueck, hilfenEl);
    f.inhalt.append(eingabe);
    if (def.quelle) f.inhalt.append(el('p', 'quelle', esc(def.quelle)));
    const h = hinweisStufen(def.hilfen, hilfenEl);
    const pruefen = el('button', 'knopf', 'Prüfen');
    const weiter = el('button', 'knopf', 'Weiter'); weiter.hidden = true;
    const links = el('div', 'links'); links.append(h.knopf);
    f.fuss.append(links, pruefen, weiter);
    let fehl = 0, ergebnis = null;
    const abschluss = (selbst) => {
      pruefen.hidden = true; h.aus(); weiter.hidden = false; sFeld.disabled = dFeld.disabled = true;
      if (selbst) meldung(rueck, 'richtig', 'Richtig.', def.erfolg);
      else { sFeld.value = def.loesung.s; dFeld.value = def.loesung.d; rueck.className = 'rueck falsch'; rueck.innerHTML = `<p class="loesung"><b>Lösung (nicht selbst gelöst):</b> ${esc(def.loesungText)}</p>`; }
      ergebnis = { selbst, fehl };
      if (!ui.touch) weiter.focus();
    };
    pruefen.addEventListener('click', () => {
      if (eingabe.hidden) { meldung(rueck, 'falsch', 'Erst öffnen.', 'Öffnet zuerst alle drei Lohntüten.'); eingabe.hidden = false; return; }
      const s = leseZahl(sFeld.value), d = leseZahl(dFeld.value);
      if (s === def.loesung.s && d === def.loesung.d) { abschluss(true); return; }
      fehl++;
      let text = def.falsch;
      if (Number.isFinite(s) && Number.isFinite(d) && s * 12 + d === def.loesung.s * 12 + def.loesung.d) text = def.umrechnen;
      if (fehl >= 4) { abschluss(false); return; }
      meldung(rueck, 'falsch', 'Noch nicht.', text);
      h.freigeben();
    });
    weiter.addEventListener('click', () => f.schliessen(ergebnis));
  });
}

// ---------- Fenster mit fertigem HTML und einem Knopf ----------
export function infoFenster(ui, { titel, marke = 'modell', html, knopf = 'Weiter', schliessbar = false }) {
  return new Promise((fertig) => {
    const f = ui.fenster({ titel, klasse: 'breit', schliessbar, kopf: el('div', '', ui.markeHtml(marke)), beiSchliessen: () => fertig(true) });
    f.inhalt.innerHTML = html;
    const b = el('button', 'knopf', esc(knopf));
    b.addEventListener('click', () => f.schliessen());
    f.fuss.append(b);
    if (!ui.touch) b.focus();
  });
}

// ---------- Reihenfolge festlegen (Vorhersage, ohne Wertung) ----------
// def: { titel, frage, karten: [{ id, text }] } · Ergebnis: [id, …] oder null
export function reihenfolgeFestlegen(ui, def) {
  return new Promise((fertig) => {
    const f = ui.fenster({ titel: def.titel, klasse: 'vorhersage breit', kopf: el('div', '', ui.markeHtml('modell')), beiSchliessen: (w) => fertig(Array.isArray(w) ? w : null) });
    f.inhalt.append(el('p', 'klein vorspann', 'Vorhersage: Legt euch fest, bevor ihr nachrechnet.'), el('p', 'auftrag', esc(def.frage)));
    const reihe = el('div', 'reihen-karten');
    const wahl = [];
    const ok = el('button', 'knopf', 'Festlegen'); ok.disabled = true;
    const zurueck = el('button', 'knopf still', 'Neu ordnen');
    const knoepfe = def.karten.map((k) => {
      const b = el('button', 'option reihen-karte', `<span class="platz"></span>${k.text}`);
      b.addEventListener('click', () => {
        if (wahl.includes(k.id)) return;
        wahl.push(k.id);
        b.classList.add('gewaehlt'); b.querySelector('.platz').textContent = `${wahl.length}.`;
        ok.disabled = wahl.length < def.karten.length;
      });
      reihe.append(b);
      return b;
    });
    zurueck.addEventListener('click', () => { wahl.length = 0; for (const b of knoepfe) { b.classList.remove('gewaehlt'); b.querySelector('.platz').textContent = ''; } ok.disabled = true; });
    f.inhalt.append(reihe);
    const links = el('div', 'links'); links.append(zurueck, el('span', 'klein', ' Tippt die Karten der Reihe nach an: 1 = die meisten Körbe.'));
    f.fuss.append(links, ok);
    ok.addEventListener('click', () => f.schliessen([...wahl]));
  });
}
