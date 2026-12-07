// Zwei Bausteine für Kapitel II, Weg SBZ (Station S1):
// 1) schlangeZuordnen: Menschen in einer Warteschlange ansprechen (Sprechblase), jede Person einzeln einer Gruppe zuordnen.
//    Prüfbar: Jede Person hat genau eine richtige Gruppe nach der Quelle. Falsche Wahl → Hinweis, beim zweiten Fehler eine Hilfe.
// 2) balkenHtml: einfaches waagrechtes Balkendiagramm mit Vergleichslinien (z. B. Rationen gegen Bedarf heute).
import { el, esc } from './oberflaeche.js';

const FIGUR = (farbe, hut) => `<svg viewBox="0 0 40 80" aria-hidden="true"><circle cx="20" cy="13" r="8" fill="#d9b99a"/>${hut ? `<rect x="10" y="3" width="20" height="5" rx="2" fill="${hut}"/>` : ''}<path d="M8 30 Q20 22 32 30 L34 62 L6 62 Z" fill="${farbe}"/><rect x="11" y="62" width="7" height="16" fill="#3a3632"/><rect x="22" y="62" width="7" height="16" fill="#3a3632"/></svg>`;

// def: { titel, einleitung, gruppen: [{ id, titel, text }], personen: [{ id, wer, sagt, ziel, hinweis, hilfe, passt, farbe, hut }], erfolg }
// Ergebnis: true (alle richtig zugeordnet) oder false (abgebrochen)
export function schlangeZuordnen(ui, def) {
  return new Promise((fertig) => {
    const f = ui.fenster({ titel: def.titel, klasse: 'breit schlange-fenster', beiSchliessen: (w) => fertig(w === true) });
    f.inhalt.append(el('p', 'auftrag', esc(def.einleitung)));
    const reihe = el('div', 'schlange-reihe');
    const blase = el('div', 'sprechblase');
    const gruppen = el('div', 'schlange-gruppen');
    const rueck = el('div', 'rueck');
    f.inhalt.append(reihe, blase, gruppen, rueck);
    const weiter = el('button', 'knopf', 'Weiter'); weiter.hidden = true;
    const naechste = el('button', 'knopf', 'Nächste Person'); naechste.hidden = true;
    f.fuss.append(naechste, weiter);
    // Die Rückmeldung bleibt stehen, bis ihr selbst zur nächsten Person geht
    naechste.addEventListener('click', () => { const offen = def.personen.find((x) => !geloest[x.id]); naechste.hidden = true; if (offen) waehle(offen); });
    weiter.addEventListener('click', () => f.schliessen(true));
    const geloest = {}, fehler = {};
    let aktiv = null;
    const knoepfe = def.personen.map((p, i) => {
      const k = el('button', 'person', `${FIGUR(p.farbe || '#5b5348', p.hut)}<span class="nr">${i + 1}</span><span class="marke"></span>`);
      k.setAttribute('aria-label', `Person ${i + 1}: ${p.wer}`);
      k.addEventListener('click', () => waehle(p));
      reihe.append(k);
      return k;
    });
    const zeigeBlase = (p) => {
      blase.innerHTML = `<small>${esc(p.wer)}</small><p>„${esc(p.sagt)}“</p>`;
    };
    const waehle = (p) => {
      aktiv = p; rueck.className = 'rueck'; rueck.textContent = ''; naechste.hidden = true;
      knoepfe.forEach((k, i) => k.classList.toggle('aktiv', def.personen[i] === p));
      zeigeBlase(p);
      gruppen.querySelectorAll('button').forEach((b) => { b.disabled = !!geloest[p.id]; });
    };
    for (const g of def.gruppen) {
      const b = el('button', 'gruppe', `<b>${esc(g.titel)}</b><span>${esc(g.text)}</span>`);
      b.addEventListener('click', () => {
        if (!aktiv || geloest[aktiv.id]) return;
        const p = aktiv;
        if (g.id === p.ziel) {
          geloest[p.id] = g.id;
          const i = def.personen.indexOf(p);
          knoepfe[i].classList.add('fertig'); knoepfe[i].querySelector('.marke').textContent = g.titel.replace('Gruppe ', '');
          rueck.className = 'rueck richtig'; rueck.textContent = p.passt;
          gruppen.querySelectorAll('button').forEach((x) => { x.disabled = true; });
          const offen = def.personen.find((x) => !geloest[x.id]);
          if (!offen) { rueck.textContent = `${p.passt} ${def.erfolg}`; weiter.hidden = false; if (!ui.touch) weiter.focus(); }
          else { naechste.hidden = false; if (!ui.touch) naechste.focus(); }
        } else {
          fehler[p.id] = (fehler[p.id] || 0) + 1;
          rueck.className = 'rueck falsch';
          rueck.textContent = fehler[p.id] >= 2 && p.hilfe ? `${p.hinweis} Hilfe: ${p.hilfe}` : p.hinweis;
        }
      });
      gruppen.append(b);
    }
    waehle(def.personen[0]);
  });
}

// def: { titel, einheit, max, balken: [{ text, wert, klasse }], linien: [{ text, wert }], fuss }
export function balkenHtml(def) {
  const max = def.max || Math.max(...def.balken.map((b) => b.wert), ...(def.linien || []).map((l) => l.wert)) * 1.08;
  const pz = (w) => `${(100 * w / max).toFixed(1)}%`;
  const fmt = (w) => w.toLocaleString('de-DE').replace(/\./g, '\u202f');   // 2 498 wie im Text
  // Beschriftung der Linien: links am Rand nach rechts, rechts am Rand nach links ausrichten
  const lage = (w) => (w / max > 0.7 ? 'rechts' : w / max < 0.3 ? 'links' : '');
  const linien = (def.linien || []).map((l, i) => `<div class="bl-linie" style="left:${pz(l.wert)}"><span class="bl-ltext l${i % 3} ${lage(l.wert)}">${esc(l.text)}: ${fmt(l.wert)}</span></div>`).join('');
  const balken = def.balken.map((b) => `<div class="bl-zeile"><div class="bl-name">${esc(b.text)}</div><div class="bl-spur"><div class="bl-balken ${b.klasse || ''}" style="width:${pz(b.wert)}"><span>${fmt(b.wert)} ${esc(def.einheit || '')}</span></div></div></div>`).join('');
  return `<figure class="balken-grafik">${def.titel ? `<figcaption>${esc(def.titel)}</figcaption>` : ''}<div class="bl-flaeche">${balken}<div class="bl-linien">${linien}</div></div>${def.fuss ? `<p class="klein">${esc(def.fuss)}</p>` : ''}</figure>`;
}
