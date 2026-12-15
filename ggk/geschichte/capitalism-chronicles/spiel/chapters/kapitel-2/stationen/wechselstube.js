// Kapitel II, Beginn von Teil b): Wechselstube London, Januar 1933 („Butterkrieg“).
// Ablauf: Dr. Imhof → Reise nach London → Mr. Harris → Bankschalter Neuseeland (110 → 125, Rechenfrage 80)
// → Frau Jensen → Bankschalter Dänemark (22,50 gegen 18,16, Rechenfrage 80,7 %) → Ladetor: Vorhersage ohne Wertung,
// Wippe Butter/Margarine 1930–1934, zweistufige Auswahl, Denkpause als Brücke nach 1948 → zurück in den Hörsaal.
import { el, esc } from '../../../ui/oberflaeche.js';
import { leseZahl, hinweisStufen, meldung, auswahl2, zahlText } from '../../../ui/raetsel.js';
import { vorhersageFestlegen } from '../../../ui/vorhersage.js';
import { geld } from '../../../ui/haushaltsbuch.js';
import { wareSvg, kurzHtml } from '../../../ui/korb.js';

const zahl = (x, n = 2) => x.toLocaleString('de-DE', { minimumFractionDigits: n, maximumFractionDigits: n });
const SCHEIN = (text, art) => `<svg class="schein ${art}" viewBox="0 0 64 36" aria-hidden="true"><rect x="1" y="1" width="62" height="34" rx="3" fill="${art === 'dk' ? '#c9b3a0' : art === 'gb' ? '#e9e2cc' : '#b8c7b0'}" stroke="#4a4038" stroke-width="1.4"/><rect x="5" y="5" width="54" height="26" rx="2" fill="none" stroke="#4a4038" stroke-width="0.7" stroke-dasharray="2 1.5"/><text x="32" y="23" font-size="11" text-anchor="middle" font-family="serif" font-weight="700" fill="#2b2520">${text}</text></svg>`;

// Scheine als Stapel: je Schein ein Bild (höchstens max), Rest als Zahl
const stapel = (n, wert, text, art, max = 12) => {
  const k = Math.round(n / wert);
  const zeige = Math.min(k, max);
  return `<span class="scheinstapel">${Array(zeige).fill(SCHEIN(text, art)).join('')}${k > zeige ? `<b>× ${k}</b>` : ''}</span>`;
};

// Rechenfrage mit Toleranz, Hilfen nach dem ersten Prüfen, Lösung nach dem 4. Fehlversuch. Ergebnis: { selbst, fehl }.
function rechenfrage(ui, f, def, fuss, nachher) {
  const box = el('div', 'w-rechnen');
  box.append(el('p', 'auftrag', esc(def.frage)));
  const zeile = el('div', 'sd-felder');
  const feld = el('input'); feld.inputMode = 'decimal'; feld.autocomplete = 'off'; feld.setAttribute('aria-label', def.frage);
  zeile.append(feld, el('span', '', esc(def.einheit)));
  const rueck = el('div', 'rueck'); rueck.setAttribute('aria-live', 'polite');
  const hilfenEl = el('div', 'hilfen');
  box.append(zeile, rueck, hilfenEl);
  f.inhalt.append(box);
  const h = hinweisStufen(def.hilfen, hilfenEl);
  const pruefen = el('button', 'knopf', 'Prüfen');
  const links = el('div', 'links'); links.append(h.knopf);
  fuss.replaceChildren(links, pruefen);
  if (!ui.touch) feld.focus();
  box.scrollIntoView({ block: 'nearest' });
  let fehl = 0;
  pruefen.addEventListener('click', () => {
    const w = leseZahl(feld.value);
    if (Number.isFinite(w) && Math.abs(w - def.loesung) <= def.toleranz) {
      meldung(rueck, 'richtig', 'Richtig.', def.erfolg); h.aus(); feld.disabled = true; pruefen.hidden = true; nachher({ selbst: true, fehl }); return;
    }
    fehl++;
    if (fehl >= 4) {
      feld.value = zahlText(def.loesung); feld.disabled = true; h.aus(); pruefen.hidden = true;
      rueck.className = 'rueck falsch'; rueck.innerHTML = `<p class="loesung"><b>Lösung (nicht selbst gelöst):</b> ${esc(def.loesungText)}</p><p>${esc(def.erfolg)}</p>`;
      nachher({ selbst: false, fehl }); return;
    }
    meldung(rueck, 'falsch', 'Noch nicht.', Number.isFinite(w) ? 'Seht auf die Kurstafel und rechnet noch einmal.' : 'Tragt eine Zahl ein.');
    h.freigeben();
  });
}

// Bankschalter Neuseeland: zweimal tauschen (19. und 20. Januar), dann Rechenfrage
export function schalterNZ(ui, def) {
  return new Promise((fertig) => {
    const f = ui.fenster({ titel: def.titel, klasse: 'breit bank', kopf: el('div', '', ui.markeHtml(def.marke)), beiSchliessen: (w) => fertig(w && typeof w === 'object' ? w : null) });
    f.inhalt.append(el('p', '', esc(def.lage)), el('p', 'auftrag', esc(def.auftrag)));
    const tisch = el('div', 'bank-tisch');
    const kurstafel = el('div', 'kurstafel');
    const kasse = el('div', 'bank-kasse');
    const wechsel = el('div', 'bank-wechsel', `<small>Bezahlt in London</small>${stapel(def.betrag, 10, '£10', 'gb', 10)}<b>${def.betrag} englische Pfund</b>`);
    tisch.append(wechsel, kurstafel, kasse);
    f.inhalt.append(tisch);
    const vergleich = el('div', 'bank-vergleich'); vergleich.hidden = true;
    f.inhalt.append(vergleich);
    f.inhalt.append(el('p', 'quelle', esc(def.quelle)));
    let tag = 0;
    const ergebnis = [];
    const zeigeTafel = () => {
      const t = def.tage[tag];
      kurstafel.innerHTML = `<span class="kalender"><small>Kalender</small><b>${esc(t.datum)}</b></span><span class="kurs"><small>Kurs London → Neuseeland</small><b>£${t.kurs} NZ</b><small>für £100 Sterling</small></span>`;
    };
    zeigeTafel();
    kasse.innerHTML = '<small>Ausgezahlt</small><span class="leer">noch nichts</span>';
    const tauschen = el('button', 'knopf', 'Tauschen');
    const weiterTag = el('button', 'knopf still', 'Einen Tag weiter'); weiterTag.hidden = true;
    f.fuss.append(el('div', 'links'), weiterTag, tauschen);
    tauschen.addEventListener('click', () => {
      const t = def.tage[tag], aus = def.betrag * t.kurs / 100;
      ergebnis[tag] = aus;
      kasse.innerHTML = `<small>Ausgezahlt am ${esc(t.datum)}</small>${stapel(aus, 5, '£5 NZ', 'nz', 26)}<b>${aus} ${esc(def.waehrung)}</b>`;
      kasse.classList.remove('neu'); void kasse.offsetWidth; kasse.classList.add('neu');
      tauschen.hidden = true;
      if (tag < def.tage.length - 1) { weiterTag.hidden = false; if (!ui.touch) weiterTag.focus(); return; }
      // Vergleich beider Tage, dann Rechenfrage
      const [a, b] = ergebnis;
      vergleich.hidden = false;
      vergleich.innerHTML = `<p class="gb-titel">Dieselbe Ladung Butter, zwei Tage</p>`
        + def.tage.map((x, i) => `<div class="bv-zeile"><span>${esc(x.datum)}</span><span class="bv-spur"><i style="width:${(ergebnis[i] / 130 * 100).toFixed(1)}%"></i></span><b>${ergebnis[i]} ${esc(def.waehrung)}</b></div>`).join('')
        + `<p>Für dieselbe Butter bekommen die Bauern ${b - a} ${esc(def.waehrung)} mehr.</p>`;
      rechenfrage(ui, f, def, f.fuss, (r) => {
        const ok = el('button', 'knopf', 'Weiter');
        ok.addEventListener('click', () => f.schliessen({ ...r, tage: ergebnis }));
        f.fuss.append(ok); if (!ui.touch) ok.focus();
      });
    });
    weiterTag.addEventListener('click', () => { tag++; zeigeTafel(); kurstafel.classList.remove('neu'); void kurstafel.offsetWidth; kurstafel.classList.add('neu'); weiterTag.hidden = true; tauschen.hidden = false; if (!ui.touch) tauschen.focus(); });
  });
}

// Bankschalter Dänemark: tauschen zum neuen Kurs, Vergleich mit der alten Parität, Rechenfrage
export function schalterDK(ui, def) {
  return new Promise((fertig) => {
    const f = ui.fenster({ titel: def.titel, klasse: 'breit bank', kopf: el('div', '', ui.markeHtml(def.marke)), beiSchliessen: (w) => fertig(w && typeof w === 'object' ? w : null) });
    f.inhalt.append(el('p', '', esc(def.lage)), el('p', 'auftrag', esc(def.auftrag)));
    const tisch = el('div', 'bank-tisch');
    const kurstafel = el('div', 'kurstafel', `<span class="kalender"><small>Kalender</small><b>${esc(def.datum)}</b></span><span class="kurs"><small>Kurs London → Kopenhagen</small><b>${zahl(def.kurs)} Kronen</b><small>für £1 · alte Parität ${zahl(def.paritaet)}</small></span>`);
    const kasse = el('div', 'bank-kasse', '<small>Ausgezahlt</small><span class="leer">noch nichts</span>');
    tisch.append(el('div', 'bank-wechsel', `<small>Bezahlt in London</small>${stapel(def.betrag, 10, '£10', 'gb', 10)}<b>${def.betrag} englische Pfund</b>`), kurstafel, kasse);
    f.inhalt.append(tisch);
    const vergleich = el('div', 'bank-vergleich'); vergleich.hidden = true;
    f.inhalt.append(vergleich, el('p', 'quelle', esc(def.quelle)));
    const tauschen = el('button', 'knopf', 'Tauschen');
    f.fuss.append(el('div', 'links'), tauschen);
    tauschen.addEventListener('click', () => {
      const neu = def.betrag * def.kurs, alt = def.betrag * def.paritaet;
      kasse.innerHTML = `<small>Ausgezahlt am ${esc(def.datum)}</small>${stapel(neu, 50, '50 Kr.', 'dk', 22)}<b>${zahl(neu, 0)} ${esc(def.waehrung)}</b>`;
      kasse.classList.add('neu');
      tauschen.hidden = true;
      vergleich.hidden = false;
      vergleich.innerHTML = '<p class="gb-titel">Dieselbe Ladung Butter: alte Parität und neuer Kurs</p>'
        + [['zur alten Parität', alt], [`am ${def.datum}`, neu]].map(([n, w]) => `<div class="bv-zeile"><span>${esc(n)}</span><span class="bv-spur dk"><i style="width:${(w / 2400 * 100).toFixed(1)}%"></i></span><b>${zahl(w, 0)} Kronen</b></div>`).join('');
      rechenfrage(ui, f, def, f.fuss, (r) => {
        const ok = el('button', 'knopf', 'Weiter');
        ok.addEventListener('click', () => f.schliessen(r));
        f.fuss.append(ok); if (!ui.touch) ok.focus();
      });
    });
  });
}

// Wippe: Regler über die Jahre 1930–1934; Neigung nach dem Verbrauch je Kopf; dazu Preise und Importe
export function wippe(ui, def, vorhersageText, kurz = null) {
  return new Promise((fertig) => {
    const f = ui.fenster({ titel: def.titel, klasse: 'breit', kopf: el('div', '', ui.markeHtml(def.marke)), beiSchliessen: () => fertig(true) });
    if (vorhersageText) f.inhalt.append(el('div', 'vergleich2 klein', `<div class="vh eigen"><small>Eure Vorhersage</small><b>${esc(vorhersageText)}</b></div><div class="vh ergebnis"><small>Was die Zahlen zeigen</small><b>${esc(def.befund)}</b></div>`));
    f.inhalt.append(el('p', 'auftrag', esc(def.auftrag)));
    const buehne = el('div', 'wippe');
    const anzeige = el('div', 'wippe-werte');
    const regler = el('input'); regler.type = 'range'; regler.min = '0'; regler.max = String(def.jahre.length - 1); regler.step = '1'; regler.value = '0';
    regler.setAttribute('aria-label', 'Jahr');
    const jahrEl = el('div', 'wippe-jahre', def.jahre.map((j) => `<span>${j.jahr}</span>`).join(''));
    f.inhalt.append(buehne, el('div', 'wippe-regler'), anzeige);
    f.inhalt.querySelector('.wippe-regler').append(regler, jahrEl);
    const zeichne = () => {
      const j = def.jahre[Number(regler.value)];
      const winkel = Math.max(-14, Math.min(14, (j.butter - j.margarine) * 0.9));   // Grad; schwerere Seite sinkt
      const sb = 0.6 + j.butter / 40, sm = 0.6 + j.margarine / 40;
      buehne.innerHTML = `<svg viewBox="0 0 320 150" role="img" aria-label="Wippe ${j.jahr}: Butter ${zahl(j.butter, 1)} lb, Margarine ${zahl(j.margarine, 1)} lb je Kopf">
        <path d="M160 128 l-22 20 h44z" fill="#5b4231"/>
        <g transform="rotate(${-winkel.toFixed(2)} 160 126)">
          <rect x="30" y="121" width="260" height="8" rx="3" fill="#7a5a3c"/>
          <g transform="translate(${70 - 24 * sb} ${121 - 37 * sb}) scale(${sb})">${wareSvg('butter').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>
          <g transform="translate(${250 - 24 * sm} ${121 - 40 * sm}) scale(${sm})">${wareSvg('margarine').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>
        </g>
        <text x="160" y="22" text-anchor="middle" font-size="20" font-family="serif" font-weight="700" fill="#2b2520">${j.jahr}</text></svg>`;
      anzeige.innerHTML = `<table class="wippe-tabelle"><thead><tr><th></th><th>Butter</th><th>Margarine</th></tr></thead><tbody>
        <tr><th>Preis je lb</th><td>${geld(j.butterPreis)}</td><td>${geld(j.margPreis)}</td></tr>
        <tr><th>Verbrauch je Kopf und Jahr</th><td><b>${zahl(j.butter, 1)} lb</b></td><td><b>${zahl(j.margarine, 1)} lb</b></td></tr>
        <tr><th>Butter kostet das …</th><td colspan="2">${zahl(j.butterPreis / j.margPreis, 1)}-Fache der Margarine</td></tr></tbody></table>`;
    };
    regler.addEventListener('input', zeichne); zeichne();
    const im = def.importe;
    const max = Math.max(...im.werte.map((w) => w.gesamt));
    f.inhalt.append(el('div', 'importe', `<p class="gb-titel">${esc(im.titel)}</p>` + im.werte.map((w) => `<div class="bv-zeile"><span>${w.jahr}</span><span class="bv-spur imp"><i class="brit" style="width:${(w.britisch / max * 100).toFixed(1)}%"></i><i class="fremd" style="width:${(w.fremd / max * 100).toFixed(1)}%"></i></span><b>${zahl(w.gesamt)}</b></div>`).join('')
      + '<ul class="gb-legende"><li><i class="gb-farbe brit"></i>aus britischen Ländern (u. a. Neuseeland, Australien)</li><li><i class="gb-farbe fremd"></i>aus anderen Ländern (u. a. Dänemark)</li></ul>'));
    f.inhalt.append(el('p', 'rueck hilfe', `<b>•</b> ${esc(def.hinweis)}`));
    if (kurz && def.kurz) f.inhalt.insertAdjacentHTML('beforeend', `<div class="kurz-reihe">${kurzHtml(kurz, def.kurz, { offen: true })}</div>`);
    f.inhalt.append(el('p', 'quelle', esc(def.quelle)));
    const ok = el('button', 'knopf', 'Weiter');
    ok.addEventListener('click', () => f.schliessen());
    f.fuss.append(el('div', 'links', '<span class="klein">Schiebt den Regler bis 1934.</span>'), ok);
  });
}

export function stationW(k) {
  const { ui, daten, st, szenen, spiel } = k;
  const { hoersaal, london } = szenen;
  const L = london.punkte, W = daten.wechselstube;
  const JAHR = new Date().getFullYear();
  const a = () => (st().wechsel ??= {});
  return {
    id: 'w',
    schritte: [
      {
        szene: 'hoersaal', pos: hoersaal.punkte.imhof, text: 'Mit Dr. Imhof sprechen', tu: async () => {
          await k.sag('w_start');
          // Alle dürfen die Wechselstube überspringen (Kurzfassung); die übrigen Stationen nur die Lehrkraft mit Passwort
          if (await k.wahlWechselstube() === 'ueberspringen') { await k.ueberspringeW(); return; }
          await k.reise(JAHR, 1933, 'London · Januar 1933', 'london');
        },
      },
      { szene: 'london', pos: L.harris, text: 'Mit Mr. Harris sprechen', tu: async () => { await k.sag('w_harris'); } },
      {
        szene: 'london', pos: L.schalter, text: 'Am Bankschalter tauschen (Neuseeland)', tu: async () => {
          const r = await schalterNZ(ui, W.nz);
          if (!r) return false;
          a().nz = r; spiel.sichere();
        },
      },
      { szene: 'london', pos: L.jensen, text: 'Mit Frau Jensen sprechen', tu: async () => { await k.sag('w_jensen'); } },
      {
        szene: 'london', pos: L.schalter, text: 'Am Bankschalter tauschen (Dänemark)', tu: async () => {
          const r = await schalterDK(ui, W.dk);
          if (!r) return false;
          a().dk = r; spiel.sichere();
        },
      },
      {
        szene: 'london', pos: L.lager, text: 'Zum Ladetor an der Themse gehen', tu: async () => {
          if (!a().vorhersage) {
            await k.sag('w_lager');
            const w = await vorhersageFestlegen(ui, W.vorhersage);
            if (!w) return false;
            a().vorhersage = w; spiel.sichere();
          }
          const vText = W.vorhersage.karten.find((x) => x.id === a().vorhersage)?.text;
          if (!a().wippe) { await wippe(ui, W.wippe, vText, daten.kurz); a().wippe = true; spiel.sichere(); }
          if (!a().auswahl) {
            a().analyse ??= {};
            if (!await auswahl2(ui, W.auswahl, a().analyse)) return false;
            a().auswahl = true; spiel.sichere();
          }
          const nz = a().nz, dk = a().dk;
          st().notizen.w_wechsel = `Neuseeland: 100 £ Sterling = 110 NZ-Pfund (19.1.1933), 125 NZ-Pfund (20.1.1933); 100 NZ-Pfund = 80 £ Sterling${nz && !nz.selbst ? ' (nicht selbst gelöst)' : ''}. Dänemark: 22,50 Kronen je Pfund statt 18,16, also 80,7 % des alten Werts${dk && !dk.selbst ? ' (nicht selbst gelöst)' : ''}. Vorhersage zum Buttermarkt: ${(vText || '–').replace(/\.$/, '')}. Zahlen 1930–1934: Butter je Kopf 18,6 → 25,2 lb, Margarine 11,8 → 7,9 lb; Butterimporte 1930–1933 etwa +30 %.`;
          if (!st().notizen.w_bruecke) { if (!await k.denk('w_bruecke')) return false; }
          await k.zeige('d_butterkrieg');
          await k.sag('w_ende');
          await k.reise(1933, JAHR, 'Frankfurt am Main · heute', 'hoersaal');
        },
      },
    ],
  };
}
