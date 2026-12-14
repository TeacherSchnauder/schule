// Indizien-Waage (Kapitel II, Epilog, Paket 3): belegte Indizien in zwei Waagschalen legen (wird geprüft),
// danach jedes Indiz mit 1–3 Steinen gewichten (eigenes Urteil, wird nicht bewertet). Kein eigener Satz.
// def: { titel, vorspann, thesenKopf, seiten: { reform, aufbau }: { titel, these, bild, wer }, anzahl, indizien: [{ id, seite, text, kurz?, quelle, rueck }],
//        gewichten, urteilKopf, schluss: { abelshauser, gutachterKopf, gutachter, frage, quelle } }
// Ergebnis: { gewichte, orte, neigung } oder null (geschlossen).
import { el, esc } from './oberflaeche.js';

const mische = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const SEITEN = ['reform', 'aufbau'];

// Auswahl: aus fünf plus fünf Indizien werden sechs gezogen, davon zwei bis vier je Seite (kein Abzählen möglich).
function auswahl(def) {
  const n = def.anzahl || 6;
  const r = def.indizien.filter((x) => x.seite === 'reform'), a = def.indizien.filter((x) => x.seite === 'aufbau');
  const min = Math.max(n - a.length, 2), max = Math.min(r.length, n - 2);
  const k = min + Math.floor(Math.random() * (max - min + 1));
  return mische([...mische(r).slice(0, k), ...mische(a).slice(0, n - k)]);
}

function waageSvg() {
  return `<svg class="wg-svg" viewBox="0 0 400 128" aria-hidden="true">
    <path d="M200 34 L182 118 L218 118 Z" class="wg-staender"/>
    <rect x="160" y="116" width="80" height="8" rx="2" class="wg-staender"/>
    <g class="wg-balken"><rect x="56" y="30" width="288" height="7" rx="3"/></g>
    <circle cx="200" cy="33" r="6" class="wg-achse"/>
    <g class="wg-schale l"><line x1="0" y1="0" x2="-26" y2="36"/><line x1="0" y1="0" x2="26" y2="36"/><path d="M-36 34 Q0 66 36 34 Z"/><text x="0" y="76"></text></g>
    <g class="wg-schale r"><line x1="0" y1="0" x2="-26" y2="36"/><line x1="0" y1="0" x2="26" y2="36"/><path d="M-36 34 Q0 66 36 34 Z"/><text x="0" y="76"></text></g>
  </svg>`;
}

// Kleine Fahrrad-Zeichnung zu den Thesen: „stand, Stoß am 20. Juni“ bzw. „rollte schon“.
function fahrradSvg(art) {
  const rad = '<circle cx="18" cy="30" r="9"/><circle cx="52" cy="30" r="9"/>';
  const rahmen = '<path d="M18 30 L30 30 L25 15 L45 15 L52 30 M30 30 L45 15 M25 15 L23 11 M45 15 L49 11"/>';
  const dazu = art === 'stoss'
    ? '<path d="M1 30 H8 M5 26 L9 30 L5 34" class="wg-pfeil"/><path d="M14 40 H56" class="wg-boden"/>'
    : '<path d="M1 20 H9 M0 26 H7 M2 32 H8" class="wg-fahrt"/>';
  return `<svg class="wg-rad" viewBox="0 0 64 44" aria-hidden="true"><g class="wg-linie">${rad}${rahmen}</g>${dazu}</svg>`;
}

export function indizienWaage(ui, def) {
  return new Promise((fertig) => {
    const f = ui.fenster({ titel: def.titel, klasse: 'waage breit', beiSchliessen: (w) => fertig(w || null) });
    const liste = auswahl(def);
    for (const x of liste) x._falsch = false;
    const ort = {};          // id → 'reform' | 'aufbau' (wohin die Schüler das Indiz gelegt haben)
    const gewicht = {};      // id → 1..3 (erst in Phase 2)
    let stapel = [...liste], phase = 'sortieren', versuche = 0, winkel = 0;

    const vorspann = el('p', 'klein wg-vorspann', esc(def.vorspann));
    const thesen = el('div', 'wg-thesen', `<div class="wg-thesenkopf">${ui.markeHtml('vereinfachung')} <small>${esc(def.thesenKopf || 'Die zwei Thesen in einfachen Worten')}</small></div><div class="wg-thesenbox">${SEITEN.map((sd) => { const d = def.seiten[sd]; return `<div class="wg-these-karte ${sd}">${fahrradSvg(sd === 'reform' ? 'stoss' : 'rollt')}<div><b>${esc(d.titel)}</b><p>${esc(d.these)}</p><p class="wg-bildtext"><i>${esc(d.bild)}</i></p></div></div>`; }).join('')}</div>`);
    const bild = el('div', 'wg-bild', waageSvg());
    const mitte = el('div', 'wg-mitte');
    const spalten = el('div', 'wg-spalten');
    const spalte = {};
    for (const s of SEITEN) {
      const d = def.seiten[s];
      spalte[s] = el('div', `wg-spalte ${s}`, `<h4>${esc(d.titel)} <small>(${esc(d.wer)})</small></h4><div class="wg-chips"></div>`);
      spalten.append(spalte[s]);
    }
    const rueck = el('div', 'rueck', '');
    f.inhalt.append(vorspann, thesen, bild, mitte, spalten, rueck);
    const pruef = el('button', 'knopf', 'Prüfen'); pruef.hidden = true;
    const weiter = el('button', 'knopf', 'Weiter'); weiter.hidden = true;
    f.fuss.append(pruef, weiter);

    // Waage zeichnen: Neigung nach Anzahl (Phase 1) bzw. nach Steinen (Phase 2), sanft animiert.
    const svg = bild.querySelector('svg'), balken = svg.querySelector('.wg-balken'), schale = { reform: svg.querySelector('.wg-schale.l'), aufbau: svg.querySelector('.wg-schale.r') };
    const summe = (s) => liste.filter((x) => ort[x.id] === s).reduce((n, x) => n + (phase === 'sortieren' ? 1 : (gewicht[x.id] || 1)), 0);
    const setze = (w) => {
      balken.setAttribute('transform', `rotate(${w} 200 33)`);
      const b = (w * Math.PI) / 180;
      schale.reform.setAttribute('transform', `translate(${200 - 142 * Math.cos(b)} ${33 - 142 * Math.sin(b)})`);
      schale.aufbau.setAttribute('transform', `translate(${200 + 142 * Math.cos(b)} ${33 + 142 * Math.sin(b)})`);
    };
    const neige = () => {
      const l = summe('reform'), r = summe('aufbau');
      schale.reform.querySelector('text').textContent = l || '';
      schale.aufbau.querySelector('text').textContent = r || '';
      const ziel = Math.max(-14, Math.min(14, (r - l) * (phase === 'sortieren' ? 3.5 : 1.6)));
      const start = winkel, t0 = performance.now();
      const schritt = (t) => { const p = Math.min(1, (t - t0) / 380); winkel = start + (ziel - start) * (1 - (1 - p) ** 3); setze(winkel); if (p < 1) requestAnimationFrame(schritt); };
      requestAnimationFrame(schritt);
    };

    const chipsZeichnen = () => {
      for (const s of SEITEN) {
        const box = spalte[s].querySelector('.wg-chips'); box.innerHTML = '';
        for (const x of liste.filter((y) => ort[y.id] === s)) {
          const c = el('div', 'wg-chip', `<span class="wg-text">${esc(x.text)}</span>`);
          c.dataset.id = x.id;
          if (phase === 'sortieren') {
            if (x._falsch) { c.classList.add('falsch'); c.append(el('small', 'wg-hinweis', esc(x.rueck) + ' <i>Antippen: in die andere Schale legen.</i>')); }
            c.title = 'Antippen: zurück auf den Stapel';
            c.addEventListener('click', () => {
              if (x._falsch) { ort[x.id] = s === 'reform' ? 'aufbau' : 'reform'; x._falsch = false; }
              else { delete ort[x.id]; stapel.push(x); }
              aktualisiere();
            });
          } else if (phase === 'gewichten') {
            const steine = el('span', 'wg-steine');
            for (const n of [1, 2, 3]) {
              const b = el('button', 'wg-stein' + ((gewicht[x.id] || 1) >= n ? ' an' : ''), '');
              b.setAttribute('aria-label', `${n} ${n === 1 ? 'Stein' : 'Steine'}`);
              b.addEventListener('click', () => { gewicht[x.id] = n; chipsZeichnen(); neige(); });
              steine.append(b);
            }
            c.prepend(steine);
          }
          box.append(c);
        }
      }
    };

    const legeAuf = (x, s) => { stapel = stapel.filter((y) => y !== x); ort[x.id] = s; vorspann.hidden = true; aktualisiere(); };
    const mitteZeichnen = () => {
      mitte.innerHTML = '';
      if (phase !== 'sortieren') { mitte.append(el('p', 'wg-auftrag', esc(def.gewichten))); return; }
      const x = stapel[0];
      if (!x) { mitte.append(el('p', 'wg-auftrag', 'Alle Indizien liegen auf der Waage. Prüft jetzt eure Zuordnung.')); return; }
      const links = el('button', 'knopf wg-wurf l', `← ${esc(def.seiten.reform.titel)}`);
      const rechts = el('button', 'knopf wg-wurf r', `${esc(def.seiten.aufbau.titel)} →`);
      links.addEventListener('click', () => legeAuf(x, 'reform'));
      rechts.addEventListener('click', () => legeAuf(x, 'aufbau'));
      const karte = el('div', 'wg-karte', `<small class="wg-zaehler">Indiz ${liste.length - stapel.length + 1} von ${liste.length}</small><p>${esc(x.text)}</p><small class="wg-quelle">${esc(x.quelle)}</small>${ui.kurzBoxen(x.kurz)}`);
      mitte.append(links, karte, rechts);
    };

    const aktualisiere = () => {
      mitteZeichnen(); chipsZeichnen(); neige();
      if (phase !== 'sortieren') return;
      pruef.hidden = stapel.length > 0 || liste.some((x) => x._falsch);
      if (!liste.some((x) => x._falsch)) { rueck.className = 'rueck'; rueck.textContent = ''; }
    };

    pruef.addEventListener('click', () => {
      versuche++;
      const falsch = liste.filter((x) => ort[x.id] !== x.seite);
      for (const x of falsch) x._falsch = true;
      vorspann.hidden = true;   // Platz für die Hinweise
      if (falsch.length) {
        rueck.className = 'rueck falsch';
        rueck.textContent = falsch.length === 1 ? 'Ein Indiz liegt in der falschen Schale (rot). Lest den Hinweis und legt es um.' : `${falsch.length} Indizien liegen in der falschen Schale (rot). Lest die Hinweise und legt sie um.`;
        pruef.hidden = true; chipsZeichnen(); return;
      }
      phase = 'gewichten';
      for (const x of liste) gewicht[x.id] = 1;
      rueck.className = 'rueck richtig';
      rueck.textContent = versuche === 1 ? 'Alles richtig zugeordnet. Beide Schalen tragen Belege.' : 'Jetzt stimmt die Zuordnung. Beide Schalen tragen Belege.';
      vorspann.hidden = true; pruef.hidden = true; weiter.hidden = false; weiter.textContent = 'Urteil ansehen';
      aktualisiere();
    });

    // Phase 3: Neigung und schwerste Indizien (ohne eigenen Satz), dann der Gutachter.
    weiter.addEventListener('click', () => {
      if (phase === 'gewichten') {
        phase = 'urteil';
        const l = summe('reform'), r = summe('aufbau');
        const neigung = l > r ? 'reform' : r > l ? 'aufbau' : 'gleich';
        mitte.innerHTML = ''; spalten.hidden = true; rueck.className = 'rueck'; rueck.textContent = '';
        mitte.append(el('div', 'wg-urteil', `<b>${esc(def.urteilKopf || 'Euer Urteil')}</b>`));
        const box = mitte.firstChild;
        box.append(el('p', 'wg-auftrag', neigung === 'gleich' ? 'Eure Waage steht im Gleichgewicht.' : `Eure Waage neigt sich zu: <b>${esc(def.seiten[neigung].titel)}</b> (${l} zu ${r} Steinen).`));
        const schwer = liste.filter((x) => gewicht[x.id] === 3);
        box.append(schwer.length ? el('div', '', `<small>Am schwersten wiegen für euch (3 Steine):</small><ul class="wg-schwer">${schwer.map((x) => `<li>${esc(x.text)}</li>`).join('')}</ul>`) : el('p', 'klein', 'Ihr habt kein Indiz mit 3 Steinen gewichtet.'));
        f._ergebnis = { gewichte: { ...gewicht }, orte: { ...ort }, neigung };
        weiter.textContent = 'Weiter';
        return;
      }
      if (phase === 'urteil') {
        phase = 'schluss';
        const z = def.schluss;
        mitte.innerHTML = ''; bild.hidden = true; thesen.hidden = true; rueck.className = 'rueck'; rueck.textContent = '';
        mitte.append(
          el('p', '', esc(z.abelshauser)),
          el('div', 'wg-gutachter', `<b>${esc(z.gutachterKopf)}</b> ${ui.markeHtml('kontroverse')}<p>${esc(z.gutachter)}</p><p><i>${esc(z.frage)}</i></p>`),
          el('p', 'quelle', 'Quellen: ' + esc(z.quelle)),
        );
        weiter.textContent = 'Fertig';
        return;
      }
      f.schliessen(f._ergebnis);
    });

    aktualisiere();
    setze(0);
  });
}
