// Kapitel II, Teil b) „Drei Wege 1948“ – Weg SBZ: Berlin 1948, Spielfigur Bruno Leuschner.
// Szene Berlin (Sowjetsektor, Schichten Juni und November) und Innenraum Deutsche Wirtschaftskommission (DWK).
// Inhalte nach claude/bauanleitung-drei-wege-1948.md, Abschnitt 3; Aufgabendaten in sbz.json.
// Prüfbar sind nur Rechnungen und Zuordnungen mit eindeutiger Ableitung aus der Quelle.
// Vorhersagen, Entscheidungen und Einschätzungen werden nie bewertet.
import { el, esc } from '../../../ui/oberflaeche.js';
import { einspruch } from '../../../ui/einspruch.js';
import { rechenblatt, zuordnung, auswahl } from '../../../ui/raetsel.js';
import { vorhersageFestlegen, vorhersageAbgleich } from '../../../ui/vorhersage.js';
import { schlangeZuordnen } from '../../../ui/schlange.js';
import { musik } from '../../../engine/musik.js';

// Gedankenspiel „Einkaufen in der HO“: Waren ankreuzen, Summe in Mark und als Anteil am Monatslohn;
// daneben dieselben Anteile an einem Monatslohn von heute (frei einstellbar). Ohne Wertung.
function hoKorb(ui, def) {
  return new Promise((fertig) => {
    const f = ui.fenster({ titel: def.titel, klasse: 'breit', beiSchliessen: (w) => fertig(w === true) });
    f.inhalt.append(el('p', 'auftrag', esc(def.einleitung)));
    const lohnZeile = el('label', 'korb-lohn', 'Monatslohn heute zum Vergleich: ');
    const lohn = el('input'); lohn.type = 'number'; lohn.min = 100; lohn.max = 10000; lohn.step = 50; lohn.value = def.lohnHeute;
    lohn.setAttribute('aria-label', 'Monatslohn heute in Euro'); lohnZeile.append(lohn, document.createTextNode(' €  (zum Beispiel eure Ausbildungsvergütung)'));
    f.inhalt.append(lohnZeile);
    const tab = el('table', 'korb-tabelle'), huelle = el('div', 'tabelle'); huelle.append(tab);
    tab.innerHTML = '<thead><tr><th></th><th>Ware (HO, November 1948)</th><th>Preis</th><th>Anteil am Monatslohn</th><th>heute bei eurem Lohn</th></tr></thead>';
    const body = el('tbody'); tab.append(body);
    const fmt = (x, s = 2) => x.toLocaleString('de-DE', { minimumFractionDigits: s, maximumFractionDigits: s });
    const zeilen = def.waren.map((w) => {
      const tr = el('tr'); const cb = el('input'); cb.type = 'checkbox'; cb.setAttribute('aria-label', w.text);
      const td0 = el('td'); td0.append(cb);
      tr.append(td0, el('td', '', `${esc(w.text)}${w.zusatz ? ` <small>(${esc(w.zusatz)})</small>` : ''}`), el('td', '', `${fmt(w.preis)} DM`), el('td', 'anteil'), el('td', 'heute'));
      body.append(tr); cb.addEventListener('change', rechne);
      return { w, cb, tr };
    });
    const summe = el('div', 'korb-summe');
    f.inhalt.append(huelle, summe, el('p', 'klein', esc(def.schluss)), el('p', 'quelle', 'Quelle: ' + esc(def.quelle)));
    function rechne() {
      const L = Math.max(0, +lohn.value || 0);
      let s = 0;
      for (const { w, cb, tr } of zeilen) {
        const a = w.preis / def.lohn;
        tr.querySelector('.anteil').textContent = `${fmt(a * 100, 1)} %`;
        tr.querySelector('.heute').textContent = `≈ ${fmt(a * L, 0)} €`;
        tr.classList.toggle('gewaehlt', cb.checked);
        if (cb.checked) s += w.preis;
      }
      const rest = def.lohn - s;
      summe.innerHTML = `Im Korb: <b>${fmt(s)} DM</b> = ${fmt(100 * s / def.lohn, 1)} % des Monatslohns (heute ≈ ${fmt(s / def.lohn * L, 0)} €). ` +
        (rest >= 0 ? `Vom Monatslohn bleiben ${fmt(rest)} DM.` : `<b>Das ist mehr als ein ganzer Monatslohn.</b>`);
    }
    lohn.addEventListener('input', rechne); rechne();
    const ok = el('button', 'knopf', 'Weiter'); f.fuss.append(ok);
    ok.addEventListener('click', () => f.schliessen(true));
  });
}

// Regler „Eigenständigkeit“: Schätzung auf einer Stufenleiter (0–4) für drei Zeitpunkte, ohne Wertung.
// Jede Stufe ist beschrieben; nach dem Festlegen erscheinen die Folgen und eine Linie eurer Schätzungen.
// Ergebnis: { text, werte } (text z. B. „Herbst 1945: wenig · …“) oder null (abgebrochen).
function linieSvg(def, werte) {
  const B = 620, H = 190, L = 70, R = 20, O = 14, U = 58, n = def.zeitpunkte.length, m = def.stufen.length - 1;
  const x = (i) => L + (B - L - R) * (n === 1 ? 0.5 : i / (n - 1)), y = (v) => O + (H - O - U) * (1 - v / m);
  const gitter = def.stufen.map((s, v) => `<line x1="${L}" x2="${B - R}" y1="${y(v)}" y2="${y(v)}" class="rg-gitter"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end" class="rg-achse">${esc(s)}</text>`).join('');
  const pkt = def.zeitpunkte.map((z, i) => [x(i), y(werte[z.id])]);
  const linie = `<polyline points="${pkt.map((p) => p.join(',')).join(' ')}" class="rg-linie"/>` + pkt.map(([a, b2]) => `<circle cx="${a}" cy="${b2}" r="6" class="rg-punkt"/>`).join('');
  const anker = (i) => (i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle');
  const unten = def.zeitpunkte.map((z, i) => `<text x="${x(i)}" y="${H - U + 18}" text-anchor="${anker(i)}" class="rg-achse">${esc(z.datum.split(' · ')[0])}</text><text x="${x(i)}" y="${H - U + 33 + (i % 2) * 14}" text-anchor="${anker(i)}" class="rg-folge">${esc(z.folgeKurz || '')}</text>`).join('');
  return `<figure class="regler-grafik"><figcaption>Eure Einschätzung über die Zeit (unten: was geschah)</figcaption><svg viewBox="0 0 ${B} ${H}" role="img" aria-label="Linie eurer Einschätzungen">${gitter}${linie}${unten}</svg></figure>`;
}

function regler(ui, def, vorher = {}) {
  return new Promise((fertig) => {
    const f = ui.fenster({ titel: def.titel, klasse: 'breit regler-fenster', beiSchliessen: (w) => fertig(w?.text ? w : null) });
    f.inhalt.append(el('p', 'auftrag', esc(def.einleitung)), el('p', 'regler-erklaerung', `<b>Eigenständig?</b> ${esc(def.erklaerung)}<br><b>${esc(def.leitfrage)}</b>`));
    const werte = {};
    const zeilen = def.zeitpunkte.map((z) => {
      const box = el('div', 'regler-zeile');
      const leiter = el('div', 'regler-stufen'); leiter.setAttribute('role', 'radiogroup'); leiter.setAttribute('aria-label', `Eigenständigkeit: ${z.datum}`);
      const text = el('p', 'regler-stufentext klein');
      const befund = el('div', 'regler-befund'); befund.hidden = true;
      befund.innerHTML = `<small>Was danach geschah</small><p>${esc(z.befund)}</p>`;
      const setze = (v) => {
        werte[z.id] = v;
        leiter.querySelectorAll('button').forEach((b, i) => { b.classList.toggle('an', i === v); b.classList.toggle('unter', i < v); b.setAttribute('aria-checked', i === v); });
        text.textContent = v == null ? 'Wählt eine Stufe.' : `${def.stufen[v]}: ${def.stufenText[v]}`;
      };
      def.stufen.forEach((s, i) => {
        const b = el('button', 'stufe', esc(s)); b.setAttribute('role', 'radio');
        b.addEventListener('click', () => { if (!box.classList.contains('fest')) setze(i); });
        leiter.append(b);
      });
      box.append(el('h4', '', esc(z.datum)), el('p', 'klein', esc(z.lage)), leiter, text, befund);
      f.inhalt.append(box);
      setze(vorher[z.id] ?? null);
      return { z, box, befund };
    });
    const grafik = el('div'); const schluss = el('p', 'klein'); schluss.hidden = true; schluss.textContent = def.schluss;
    const quelle = el('p', 'quelle'); quelle.hidden = true; quelle.textContent = 'Quellen: ' + def.quelle;
    const rueck = el('div', 'rueck');
    f.inhalt.append(rueck, grafik, schluss, quelle);
    const ok = el('button', 'knopf', 'Festlegen und vergleichen');
    f.fuss.append(ok);
    let verglichen = false;
    ok.addEventListener('click', () => {
      if (def.zeitpunkte.some((z) => werte[z.id] == null)) { rueck.className = 'rueck falsch'; rueck.textContent = 'Wählt für jeden Zeitpunkt eine Stufe.'; return; }
      const text = def.zeitpunkte.map((z) => `${z.datum.split(' · ')[0]}: ${def.stufen[werte[z.id]]}`).join(' · ');
      if (verglichen) { f.schliessen({ text, werte }); return; }
      verglichen = true; rueck.className = 'rueck'; rueck.textContent = '';
      for (const { box, befund } of zeilen) { box.classList.add('fest'); befund.hidden = false; }
      grafik.innerHTML = linieSvg(def, werte);
      schluss.hidden = false; quelle.hidden = false;
      ok.textContent = 'Weiter';
      grafik.scrollIntoView?.({ block: 'nearest' });
    });
  });
}

export function stationenSBZ(k) {
  const { ui, daten, st, szenen, ablage } = k;
  const { berlin, dwk } = szenen;
  const B = berlin.punkte, D = dwk.punkte, S = daten.sbz;
  const JAHR = new Date().getFullYear();
  const notiz = (id, text) => { st().notizen[id] = text; k.spiel.sichere(); };

  // Vorhersage oder Entscheidung ohne Wertung: festlegen, dann sofort mit dem Befund vergleichen.
  // Ergebnis false = abgebrochen (Schritt wird wiederholt).
  const ohneWertung = async (def) => {
    const a = ablage('vorhersagen');
    if (a[def.id]?.notiz) return true;
    const wert = a[def.id]?.wert || await vorhersageFestlegen(ui, def);
    if (!wert) return false;
    a[def.id] = { wert }; k.spiel.sichere();
    const text = await vorhersageAbgleich(ui, def, wert, { text: def.ergebnisText }, st().notizen[def.id] || '');
    a[def.id].notiz = text; notiz(def.id, `${def.karten.find((x) => x.id === wert)?.text || ''} – ${text}`);
    return true;
  };
  // Radio: Meldung als Karte; bei eingeschalteter Musik spricht das Radio, die Hintergrundmusik pausiert.
  const radio = async (def) => {
    const spielt = musik.sprich(def.datei);
    await ui.karte({ titel: def.titel, marke: 'erfunden', text: `${def.text}\n${S.radioHinweis}`, knopf: 'Radio aus und weiter' });
    musik.schweige();
    await spielt;
  };
  const einmal = async (id, aufgabe) => {
    const t = ablage('sbzErledigt');
    if (t[id]) return true;
    if (!await aufgabe()) return false;
    t[id] = true; k.spiel.sichere();
    return true;
  };

  return [
    {
      id: 's1',
      schritte: [
        {
          szene: 'berlin', pos: B.lehmann, text: 'Mit Frau Lehmann sprechen', tu: async () => {
            await k.sag('s1_lehmann');
            if (!await einmal('schlange', () => schlangeZuordnen(ui, S.schlange))) return false;
            await k.zeige('d_kartengruppen');
            await k.sag('s1_lehmann2');
          },
        },
        {
          szene: 'berlin', pos: B.kartenstelle, text: 'Den Aushang der Kartenstelle lesen', tu: async () => {
            await k.zeige('d_karten1948');
            if (!await einmal('rationen2', () => rechenblatt(ui, S.rationen))) return false;
            if (!k.wegKurz()) await k.zeige('d_schieber');
            await k.sag('s1_leuschner');
          },
        },
        {
          szene: 'berlin', pos: B.dwk, text: 'In die Wirtschaftskommission gehen', tu: async () => {
            st().s1 = 3;
            await k.reise(1948, 1948, 'Deutsche Wirtschaftskommission · Juni 1948', 'bJuni', 'dwk');
            await k.sag('s2_start');
          },
        },
      ],
    },
    {
      id: 's2',
      schritte: [
        {
          szene: 'dwk', pos: D.regal, text: 'Die Akte „KPD 1945“ öffnen', tu: async () => {
            await k.sag('s2_akte1');
            if (!await ohneWertung(S.vh_kpd)) return false;
            await k.zeige('d_kpd1945');
          },
        },
        {
          szene: 'dwk', pos: D.regal, text: 'Die Akte „Bodenreform“ öffnen', tu: async () => {
            await k.zeige('d_bodenreform');
            await k.zeige('d_hermes');
            if (!await einmal('hermes', () => auswahl(ui, S.hermes))) return false;
            await k.sag('s2_akte2');
          },
        },
        {
          szene: 'dwk', pos: D.schreibtisch, text: 'Die Akte „Volksentscheid Sachsen“ öffnen', tu: async () => {
            await k.zeige('d_volksentscheid');
            if (!await einmal('sachsen3', () => rechenblatt(ui, S.sachsen))) return false;
            if (!await einmal('propaganda', () => zuordnung(ui, S.propaganda))) return false;
            await k.zeige('d_entlastung');
            if (!k.wegKurz()) await k.zeige('d_creuzberger');
            if (!await k.denk('s2_denkpause')) return false;
          },
        },
      ],
    },
    {
      id: 's3',
      schritte: [
        {
          szene: 'dwk', pos: D.kalender, text: 'Den Wandkalender ansehen', tu: async () => {
            await k.zeige('d_juni1948');
            await k.sag('s3_kupons');
            if (!await einmal('kopfquote3', () => rechenblatt(ui, S.kopfquote))) return false;
            await k.zeige('d_kuponmark');
          },
        },
        {
          szene: 'dwk', pos: D.radio, text: 'Die Nachrichten aus dem Westen hören', tu: async () => {
            await radio(S.radio_juni);
            await k.sag('s3_radio');
            if (!k.wegKurz() && !await ohneWertung(S.vh_schaufenster)) return false;
            st().s3 = 2;
            await k.reise(1948, 1948, 'Berlin · Sowjetsektor · August 1948', 'bJuni');
          },
        },
        {
          szene: 'berlin', pos: B.lehmann, text: 'Mit Frau Lehmann sprechen', tu: async () => {
            await k.sag('s3_lehmann');
            if (!await ohneWertung(S.vh_smad)) return false;
            await k.zeige('d_smadangebot');
            st().s3 = 3;
            await k.reise(1948, 1948, 'Deutsche Wirtschaftskommission · Herbst 1948', 'bNov', 'dwk');
            await k.sag('s4_start');
          },
        },
      ],
    },
    {
      id: 's4',
      schritte: [
        {
          szene: 'dwk', pos: D.schreibtisch, text: 'Den Zweijahrplan lesen', tu: async () => {
            await k.sag('s4_plan');
            await k.zeige('d_zweijahrplan');
          },
        },
        {
          szene: 'dwk', pos: D.radio, text: 'Die Radionachrichten hören', tu: async () => {
            await radio(S.radio_hennecke);
            await k.sag('s4_radio');
            if (!await einmal('hennecke2', () => rechenblatt(ui, S.hennecke))) return false;
            if (!await einmal('rollen', () => zuordnung(ui, S.hennecke_rollen))) return false;
            if (!await ohneWertung(S.vh_norm)) return false;
            await k.zeige('d_hennecke');
            st().s4 = 2;
            await k.reise(1948, 1948, 'Berlin · Sowjetsektor · 15. November 1948', 'bNov');
            await k.sag('s4_ankunft');
          },
        },
        {
          szene: 'berlin', pos: B.ho, text: 'Mit der Verkäuferin sprechen', tu: async () => {
            await k.sag('s4_ho');
            if (!await einmal('ho2', () => rechenblatt(ui, S.ho_preise))) return false;
            if (!await einmal('korb', () => hoKorb(ui, S.ho_korb))) return false;
            await k.zeige('d_ho');
            await k.sag('s4_ho2');
          },
        },
        {
          szene: 'berlin', pos: B.litfass, text: 'Die Plakate an der Litfaßsäule lesen', tu: async () => {
            await k.zeige('d_gegenstimmen');
            if (!k.wegKurz()) await k.zeige('d_diw');
            await k.zeige('d_karten1958');
            if (!await k.denk('s4_denkpause')) return false;
          },
        },
      ],
    },
    {
      id: 's5',
      schritte: [
        {
          szene: 'berlin', pos: B.voigt, text: 'Mit Herrn Voigt sprechen', tu: async () => {
            await k.sag('s5_voigt');
            const a = ablage('sbzErledigt');
            if (!a.regler) {
              const r = await regler(ui, S.cdu, ablage('regler'));
              if (!r) return false;
              Object.assign(ablage('regler'), r.werte);
              notiz('s5_regler', r.text); a.regler = true; k.spiel.sichere();
            }
            await k.zeige('d_cduost');
          },
        },
        {
          szene: 'berlin', pos: B.voigt, text: 'Herrn Voigt nach der SPD fragen', tu: async () => {
            await k.sag('s5_voigt2');
            if (!await einmal('urabstimmung', () => auswahl(ui, S.urabstimmung))) return false;
            await k.zeige(k.wegKurz() ? 'd_sed1946kurz' : 'd_sed1946');
            await k.sag('s5_voigt3');
          },
        },
        {
          szene: 'dwk', pos: D.schreibtisch, text: 'Den Bericht aus Bitterfeld lesen', tu: async () => {
            await k.zeige('d_bitterfeld');
            await k.sag('s5_gutachter');
            ui.schalteFrei('p_piketty');
            const antwort = await einspruch(ui, S.einspruch);
            k.merke('Einspruch Piketty', antwort);
            notiz('s5_einspruch', antwort);
            if (k.wegKurz()) ui.schalteFrei('d_gutachterkritik'); else await k.zeige('d_gutachterkritik');
            await k.sag('s5_ende');
          },
        },
      ],
      danach: async () => {
        k.fund('f_teilb');
        await k.reise(1948, JAHR, 'Frankfurt am Main · heute', 'hoersaal');
        await k.sag('e_start');
      },
    },
  ];
}
