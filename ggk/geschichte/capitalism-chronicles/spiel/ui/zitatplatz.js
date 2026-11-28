// Zitatplatz: zeigt eine These Werner Plumpes als gekennzeichnete Paraphrase oder als belegtes Zitat mit Seite.
// Die Einträge stehen in chapters/kapitel-2/zitate-plumpe.json. Plumpes Wortlaut wird nie bearbeitet.
// status 'buch': Plumpes Gedanke in Schülersprache nach dem Buch, mit Seite. Begriffe in Anführungszeichen
// sind wörtlich (höchstens kurze Begriffe, § 51 UrhG). art 'meinung' = Plumpes eigene Sicht,
// art 'wiedergabe' = Plumpe gibt die Sicht anderer wieder. Den vollen Wortlaut gibt es nur im Lehrerheft.
import { el, esc } from './oberflaeche.js';

const saetze = (t) => (t.match(/[^.!?]+[.!?]+/g) || [t]).length;

// Prüft die Einträge beim Laden: Ein Zitat mit mehr als zwei Sätzen oder ohne Seite fällt auf die Paraphrase zurück.
export function pruefeZitate(liste) {
  for (const z of liste) {
    if (z.status === 'buch' && (!z.text?.length || !z.seite)) {
      console.warn(`Zitatplatz ${z.id}: Buchtext ohne Text oder Seite – die Karte wird nicht gezeigt.`);
      z.status = 'fehlt';
    }
    if (z.status === 'zitat' && (!z.zitat || !z.seite || saetze(z.zitat) > 2)) {
      console.warn(`Zitatplatz ${z.id}: Zitat ohne Seite oder länger als zwei Sätze – es wird die Paraphrase gezeigt.`);
      z.status = 'paraphrase';
    }
  }
  return liste;
}

const BUCH = 'Werner Plumpe: Das kalte Herz. Kapitalismus: die Geschichte einer andauernden Revolution. Rowohlt Berlin 2019';
// Absätze; Zeilen „1. …“ werden zur nummerierten Liste, **fett** wird hervorgehoben
function absaetze(liste) {
  const fett = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  let html = '', ol = false;
  for (const t of liste) {
    const n = /^\d+\.\s+/.test(t);
    if (n && !ol) { html += '<ol class="bausteine">'; ol = true; }
    if (!n && ol) { html += '</ol>'; ol = false; }
    html += n ? `<li>${fett(t.replace(/^\d+\.\s+/, ''))}</li>` : `<p>${fett(t)}</p>`;
  }
  return html + (ol ? '</ol>' : '');
}

// Erst tippen, dann lesen: Hat die Karte ein Feld „tipp“, legen sich die Schüler vorher fest,
// was Plumpe wohl sagt. Danach erscheint die Karte mit eurem Tipp neben Plumpes Sicht, ohne Bewertung.
// Ergebnis: true (gezeigt), false (fehlt); bei Tipps { tipp: id }.
export function zitatplatz(ui, liste, id, knopf = 'Weiter') {
  const z = liste.find((x) => x.id === id);
  if (!z || z.status === 'fehlt') return Promise.resolve(false);
  return new Promise((fertig) => {
    let tippWahl = null;
    const f = ui.fenster({ titel: z.titel || 'Werner Plumpe', schliessbar: false, kopf: el('div', '', ui.markeHtml('position')), beiSchliessen: () => fertig(tippWahl ? { tipp: tippWahl } : true) });
    const glossar = (z.glossar || []).length ? `<div class="glossar"><b>Worterklärungen</b>${z.glossar.map((g) => `<p><i>${esc(g.wort)}:</i> ${esc(g.text)}</p>`).join('')}</div>` : '';
    const karte = () => {
      f.inhalt.innerHTML = '';
      f.fuss.innerHTML = '';
      if (z.status === 'buch') {
        const woertlich = z.text.some((t) => /„/.test(t)) ? ' Begriffe in Anführungszeichen sind wörtlich übernommen.' : '';
        const art = z.art === 'wiedergabe' ? '' : 'Das ist die Sicht eines Historikers, keine unbestrittene Tatsache. ';
        const vergleich = tippWahl
          ? `<div class="vergleich2 tippvergleich"><div class="vh eigen"><small>Euer Tipp</small><b>${esc(z.tipp.optionen.find((o) => o.id === tippWahl).text)}</b></div>`
            + `<div class="vh ergebnis"><small>Plumpes Sicht</small><b>${esc(z.tipp.optionen.find((o) => o.id === z.tipp.plumpe).text)}</b></div></div>`
            + `<p class="klein">Tipps werden nicht bewertet. Lest, wie Plumpe es begründet:</p>`
          : '';
        f.inhalt.innerHTML = vergleich + `<div class="paraphrase buch">${absaetze(z.text)}</div>`
          + `<p class="quelle">${BUCH}, S. ${esc(String(z.seite).replace(/\.$/, ''))}. In eigenen Worten zusammengefasst.${woertlich}</p>${glossar}`
          + `<p class="einordnung">${art}${esc(z.einordnung || '')}</p>`
          + (z.denkfrage ? `<div class="denkfrage"><span class="denk-kopf">Zum Nachdenken</span><p>${esc(z.denkfrage)}</p></div>` : '');
      } else {
        f.inhalt.innerHTML = z.status === 'zitat'
          ? `<blockquote class="plumpe">„${esc(z.zitat)}“</blockquote><p class="quelle">${BUCH}, S. ${esc(z.seite)}.</p>${glossar}`
          : `<p class="paraphrase"><b>Plumpe argumentiert sinngemäß:</b> ${esc(z.paraphrase)}</p><p class="quelle">Zusammenfassung in eigenen Worten nach: ${esc(z.quelleParaphrase)}. Kein wörtliches Zitat.</p>${glossar}`;
        f.inhalt.insertAdjacentHTML('beforeend', `<p class="klein">Das ist die Position eines Historikers, keine unbestrittene Tatsache. ${esc(z.einordnung || '')}</p>`);
      }
      f.inhalt.scrollTop = 0;
      const b = el('button', 'knopf', esc(knopf));
      b.addEventListener('click', () => f.schliessen());
      f.fuss.append(b);
      if (!ui.touch) b.focus();
    };
    if (z.status !== 'buch' || !z.tipp) { karte(); return; }
    // Phase 1: Tipp abgeben
    f.inhalt.append(el('p', 'klein vorspann', 'Erst tippen, dann lesen'), el('p', 'auftrag', esc(z.tipp.frage)));
    const reihe = el('div', 'optionen karten3');
    const ok = el('button', 'knopf', 'Tipp abgeben'); ok.disabled = true;
    let wahl = null;
    for (const o of z.tipp.optionen) {
      const b = el('button', 'option', esc(o.text)); b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => {
        wahl = o.id;
        for (const x of reihe.children) { const an = x === b; x.classList.toggle('gewaehlt', an); x.setAttribute('aria-pressed', String(an)); }
        ok.disabled = false;
      });
      reihe.append(b);
    }
    f.inhalt.append(reihe);
    f.fuss.append(ok);
    ok.addEventListener('click', () => { if (!wahl) return; tippWahl = wahl; karte(); });
  });
}
