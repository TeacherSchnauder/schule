// Kapitel II, Teil b) „The Architects of Prosperity“: Frankfurt am Main 1948. Spielfigur: Leonhard Miksch.
import { el, esc } from '../../../ui/oberflaeche.js';
import { einspruch } from '../../../ui/einspruch.js';

// Ordnungsbaukasten: Prinzipien auf den Entwurf legen. Ergebnis: true oder false (abgebrochen).
function baukasten(ui, def) {
  return new Promise((fertig) => {
    const f = ui.fenster({ titel: def.titel, klasse: 'breit', kopf: el('div', '', ui.markeHtml('theorie')), beiSchliessen: (w) => fertig(w === true) });
    f.inhalt.append(el('p', 'auftrag', esc(def.einleitung)));
    const rueck = el('div', 'rueck');
    const raster = el('div', 'baukasten'), stapel = el('div', 'stapel'), entwurf = el('div', 'entwurf', '<b>Entwurf der Wettbewerbsordnung</b>');
    raster.append(stapel, entwurf); f.inhalt.append(rueck, raster);
    const weiter = el('button', 'knopf', 'Entwurf prüfen');
    f.fuss.append(weiter);
    const n = def.karten.length;
    const karten = def.karten.map((c, i) => [c, (i * 7 + 3) % n]).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
    const gelegt = new Set();
    for (const c of karten) {
      const b = el('button', 'karte', `${esc(c.text)}${c.detail ? `<small>${esc(c.detail)}</small>` : ''}`);
      b.addEventListener('click', () => {
        if (gelegt.has(c.id)) { gelegt.delete(c.id); stapel.append(b); rueck.className = 'rueck'; rueck.textContent = ''; return; }
        if (!c.gehoert) { rueck.className = 'rueck falsch'; rueck.textContent = c.falsch; return; }
        gelegt.add(c.id); entwurf.append(b); rueck.className = 'rueck'; rueck.textContent = '';
      });
      stapel.append(b);
    }
    weiter.addEventListener('click', () => {
      const fehlt = def.karten.filter((c) => c.gehoert && !gelegt.has(c.id));
      if (fehlt.length) { rueck.className = 'rueck falsch'; rueck.textContent = def.hinweisFehlt + fehlt[0].fehlt; return; }
      if (weiter.dataset.ok) return f.schliessen(true);
      rueck.className = 'rueck richtig'; rueck.textContent = def.erfolg; weiter.dataset.ok = '1'; weiter.textContent = 'Weiter';
    });
  });
}

// Hayek in B2: „Würde Hayek zustimmen?“ (drei Aussagen, Ja/Nein, wird geprüft), danach der Gutachter Plumpe.
// Ergebnis: true oder false (abgebrochen).
function hayekAufgabe(ui, def) {
  return new Promise((fertig) => {
    const f = ui.fenster({ titel: def.titel, klasse: 'breit hayek', kopf: el('div', '', ui.markeHtml('position')), beiSchliessen: (w) => fertig(w === true) });
    f.inhalt.append(
      el('p', 'klein hy-erfunden', `${ui.markeHtml('erfunden')} <i>${esc(def.erfunden)}</i>`),
      el('p', 'auftrag', esc(def.einleitung)),
    );
    const antwort = {};   // id → true (Ja) | false (Nein)
    const liste = el('div', 'hy-liste');
    const rueck = el('div', 'rueck');
    const zeilen = {};
    for (const a of def.aussagen) {
      const z = el('div', 'hy-zeile', `<p class="hy-text">${esc(a.text)}</p><div class="hy-knoepfe"></div><p class="hy-hinweis" hidden></p>`);
      const k = z.querySelector('.hy-knoepfe');
      for (const [wert, name] of [[true, def.ja], [false, def.nein]]) {
        const b = el('button', 'option hy-wahl ' + (wert ? 'ja' : 'nein'), esc(name)); b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', () => {
          antwort[a.id] = wert;
          for (const x of k.children) { const an = x === b; x.classList.toggle('gewaehlt', an); x.setAttribute('aria-pressed', String(an)); }
          z.classList.remove('falsch', 'richtig'); z.querySelector('.hy-hinweis').hidden = true;
          rueck.className = 'rueck'; rueck.textContent = '';
          pruef.disabled = def.aussagen.some((x) => antwort[x.id] === undefined);
        });
        k.append(b);
      }
      zeilen[a.id] = z; liste.append(z);
    }
    f.inhalt.append(liste, rueck);
    const pruef = el('button', 'knopf', esc(def.pruefen)); pruef.disabled = true;
    const weiter = el('button', 'knopf', 'Weiter'); weiter.hidden = true;
    f.fuss.append(pruef, weiter);
    let phase = 'aufgabe';
    pruef.addEventListener('click', () => {
      const falsch = def.aussagen.filter((a) => antwort[a.id] !== a.antwort);
      for (const a of def.aussagen) {
        const z = zeilen[a.id], ok = antwort[a.id] === a.antwort, h = z.querySelector('.hy-hinweis');
        z.classList.toggle('falsch', !ok); z.classList.toggle('richtig', ok);
        h.hidden = ok; if (!ok) h.textContent = a.hinweis;
      }
      if (falsch.length) { rueck.className = 'rueck falsch'; rueck.textContent = def.fehler; return; }
      // alles richtig: Rückmeldungen zu jeder Aussage zeigen (nebeneinander, damit nichts scrollt)
      for (const x of f.inhalt.querySelectorAll('.hy-erfunden, .auftrag')) x.hidden = true;
      liste.classList.add('hy-fertig');
      for (const a of def.aussagen) {
        const z = zeilen[a.id];
        z.querySelector('.hy-knoepfe').replaceWith(el('p', 'hy-antwort', `✓ ${esc(a.antwort ? def.ja : def.nein)}`));
        z.append(el('div', 'rueckmeldung hy-rueck', `<p>${esc(a.rueck)}</p><p class="quelle">Quelle: ${esc(a.quelle)}</p>`));
      }
      rueck.className = 'rueck richtig'; rueck.textContent = def.erfolg;
      pruef.hidden = true; weiter.hidden = false; phase = 'ergebnis';
      f.inhalt.scrollTop = 0;
    });
    weiter.addEventListener('click', () => {
      if (phase === 'ergebnis') {
        phase = 'gutachter';
        const g = def.gutachter;
        f.inhalt.innerHTML = '';
        f.inhalt.append(
          el('div', 'hy-kopf', `<b>${esc(g.kopf)}</b> ${ui.markeHtml('kontroverse')}`),
          el('div', 'hy-kaesten', [g.links, g.rechts].map((x) => `<div class="hy-kasten"><b>${esc(x.titel)}</b><p>${esc(x.text)}</p><p class="quelle">${esc(x.quelle)}</p></div>`).join('')),
          el('div', 'hy-einordnung', `<b>${esc(g.einordnungKopf)}</b><p>${esc(g.einordnung)}</p>`),
        );
        return;
      }
      f.schliessen(true);
    });
  });
}

export function stationenB(k) {
  const { ui, daten, st, szenen } = k;
  const { frankfurt, buero } = szenen;
  const F = frankfurt.punkte, B = buero.punkte;
  const JAHR = new Date().getFullYear();
  const abschlussB = async () => {
    k.fund('f_teilb');
    await k.reise(1948, JAHR, 'Frankfurt am Main · heute', 'hoersaal');
    await k.sag('e_start');
  };

  return [
    {
      id: 'b1',
      schritte: [
        { szene: 'frankfurt', pos: F.schlange, text: 'Mit Frau Weber sprechen', tu: async () => { await k.sag('b1_weber'); } },
        {
          szene: 'frankfurt', pos: F.markt, text: 'Mit dem Händler sprechen', tu: async () => {
            await k.sag('b1_haendler');
            if (!await k.runden('B1')) return false;
            await k.zeige('d_leeremaerkte');
            if (!await k.denk('b1_denkpause')) return false;
            await k.sag('b1_ende');
          },
        },
        {
          szene: 'frankfurt', pos: F.buero, text: 'In die Verwaltung gehen', tu: async () => {
            st().b1 = 3;
            buero.zeige(['eucken']);
            await k.reise(1948, 1948, 'Verwaltung für Wirtschaft · Juni 1948', 'fJuni', 'buero');
          },
        },
      ],
    },
    {
      id: 'b2',
      schritte: [
        { szene: 'buero', pos: B.brenner, text: 'Mit Frau Brenner sprechen', tu: async () => { buero.zeige(['eucken']); await k.sag('b2_brenner'); } },
        {
          szene: 'buero', pos: B.gast, text: 'Mit Professor Eucken sprechen', tu: async () => {
            await k.sag('b2_eucken'); ui.schalteFrei('p_eucken');
            if (!await baukasten(ui, daten.baukasten)) return false;
            ui.schalteFrei('b_prinzipien');
            await k.zeige('d_liste1948');
          },
        },
        {
          // Hayek als Gegenstimme (nur Weg West), erfundenes Gespräch mit Eucken
          szene: 'buero', pos: B.gast, text: 'Noch einmal mit Professor Eucken sprechen: Hayeks Buch', tu: async () => {
            await k.sag('b2_hayek');
            if (!await hayekAufgabe(ui, daten.hayek)) return false;
            await k.zeige('b_hayek1944');
            if (!await k.denk('b2_hayek')) return false;
          },
        },
        {
          szene: 'buero', pos: B.tisch, text: 'Am Entwurf arbeiten', tu: async () => {
            await k.sag('b2_tisch');
            if (!await k.freigabe('B2')) return false;
            ui.gibBeleg('beleg_entwurf');
            await k.zeige('b_smw');
            buero.zeige([]);
          },
        },
      ],
    },
    {
      id: 'b3',
      schritte: [
        {
          szene: 'buero', pos: B.radio, text: 'Das Radio einschalten', tu: async () => {
            buero.zeige([]);
            await k.sag('b3_radio');
            await k.zeige('d_tagx');
            await k.zeige('d_paragraf6');
            if (!await k.vorhersage()) return false;
            st().b3 = 1; frankfurt.setzeLaeden(2);
          },
        },
        {
          szene: 'frankfurt', pos: F.schuhladen, text: 'Mit dem Schuhhändler sprechen', tu: async () => {
            await k.sag('b3_schuster');
            if (!await k.abgleich()) return false;
            if (!await k.verhoerRoth()) return false;
            await k.zeige('d_schaufenster');
            await k.zeige('d_horten');
          },
        },
        {
          szene: 'frankfurt', pos: F.schuhladen, text: 'Herrn Roth beim Preisschild helfen', tu: async () => {
            await k.sag('b3_preis');
            const e = await k.runden('B3', (r) => frankfurt.setzeLaden('schuhe', r.rest > 12 ? 2 : r.rest > 0 ? 1 : 0));
            frankfurt.setzeLaden('schuhe', 2);
            if (!e) return false;
          },
        },
        {
          szene: 'frankfurt', pos: F.weber, text: 'Mit Frau Weber sprechen', tu: async () => {
            await k.sag('b3_weber');
            if (!await k.umtausch()) return false;
            await k.sag('b3_weber_schluss');
            await k.zeige('d_richtig');
            if (!await k.denk('b3_denkpause')) return false;
          },
        },
        {
          szene: 'frankfurt', pos: F.weber, text: 'Frau Weber nach dem Schwarzmarkt fragen', tu: async () => {
            await k.sag('b3_weber2');
            await k.zeige('d_schwarzmarkt');
            if (!await k.denk('b3_schwarzmarkt')) return false;
            st().b3 = 5;
            await k.reise(1948, 1948, 'Frankfurt am Main · November 1948', 'fNov');
            await k.sag('b4_ankunft');
          },
        },
      ],
    },
    {
      id: 'b4',
      schritte: [
        { szene: 'frankfurt', pos: F.kramer, text: 'Mit der Gewerkschafterin sprechen', tu: async () => { await k.sag('b4_kramer'); await k.zeige('d_ahlen'); ui.gibBeleg('beleg_ahlen'); buero.zeige(['erhard', 'armack']); } },
        { szene: 'frankfurt', pos: F.weberN, text: 'Mit Frau Weber sprechen', tu: async () => { await k.sag('b4_weber'); buero.zeige(['erhard', 'armack']); } },
        {
          szene: 'buero', pos: B.erhard, text: 'Mit Direktor Erhard sprechen', tu: async () => {
            buero.zeige(['erhard', 'armack']);
            await k.sag('b4_erhard');
            if (!await k.sim('B4')) return false;
            await k.historisch('B4'); ui.gibBeleg('beleg_streik');
            await k.sag('b4_armack');
            if (!await k.denk('b4_denkpause')) return false;
            buero.zeige([]);
          },
        },
      ],
      // Ist B5 abgeschaltet, erscheint der Ausblick als Tagebuchseite
      danach: async () => {
        if (k.b5Aktiv()) return;
        await k.zeige('d_kartell'); ui.gibBeleg('beleg_kartell'); await k.zeige('d_miksch1950');
        st().funde.includes(9) || st().funde.push(9);
        await abschlussB();
      },
    },
    {
      id: 'b5',
      schritte: [
        {
          szene: 'buero', pos: B.tisch, text: 'Den Antrag lesen', tu: async () => {
            buero.zeige([]);
            await k.sag('b5_start');
            ui.schalteFrei('b_ordnung');
            if (!await k.sim('B5')) return false;
            await k.historisch('B5');
            await k.zeige('d_kartell'); ui.gibBeleg('beleg_kartell');
            await k.zitat('P8');
            k.merke('Einspruch', await einspruch(ui, daten.einspruch_b5));
            if (!await k.denk('b5_denkpause')) return false;
            await k.sag('b5_ende');
            await k.zeige('d_miksch1950');
          },
        },
      ],
      danach: abschlussB,
    },
  ];
}
