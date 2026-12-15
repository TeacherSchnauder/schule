// Kapitel II – Das Gutachten: Gewachsen oder gebaut?
// Verbindet Szenen, Daten und Stationen mit dem Spielkern. Texte und Zahlen liegen in den JSON-Dateien dieses Ordners.
import { balkenHtml } from '../../ui/schlange.js';
import * as THREE from 'three';
import { Pfad } from '../../engine/pfad.js';
import { baueFigur } from '../../engine/figur.js';
import { leseStandVon } from '../../engine/speicher.js';
import { el, esc } from '../../ui/oberflaeche.js';
import { notiz, rechenblatt, zuordnung } from '../../ui/raetsel.js';
import { vorhersageFestlegen, vorhersageAbgleich, vorhersageText } from '../../ui/vorhersage.js';
import { verhoer, verhoerText } from '../../ui/verhoer.js';
import { zeitreise } from '../../ui/zeitreise.js';
import { zitatplatz, pruefeZitate } from '../../ui/zitatplatz.js';
import { arbeitsminuten, arbeitsminutenText, hantelHtml } from '../../ui/arbeitsminuten.js';
import { simulation, rundenSimulation, freigabe, historisch } from '../../ui/simulation.js';
import { baueHoersaal } from './hoersaal.js';
import { baueLondon } from './london.js';
import { baueStrasseA } from './welt-a.js';
import { baueWohnung } from './wohnung.js';
import { baueFrankfurt } from './welt-b.js';
import { baueBuero } from './buero.js';
import { baueBerlin, baueDWK } from './berlin.js';
import { FIG } from './figuren.js';
import { stationenA } from './stationen/teil-a.js';
import { stationenB } from './stationen/teil-b.js';
import { stationW } from './stationen/wechselstube.js';
import { stationenSBZ } from './stationen/teil-b-sbz.js';
import { wegWahl, steckbriefFenster, tauschFenster, steckbriefZeilen, FRAGEN, WEGE } from './stationen/steckbrief.js';
import { einfuegenFenster } from './stationen/einfuegen.js';
import { stationEpilog } from './stationen/epilog.js';

const PI = Math.PI;
export const REIHENFOLGE = ['a0', 'a1', 'a2', 'a3', 'w', 'h', 'b1', 'b2', 'b3', 'b4', 'b5', 'e'];

// Zusätzliche Felder im Spielstand von Kapitel II
export const standZusatz = () => ({
  a0: 0, a1: 0, a2: 0, a3: 0, w: 0, h: 0, b1: 0, b2: 0, b3: 0, b4: 0, b5: 0, s1: 0, s2: 0, s3: 0, s4: 0, s5: 0, e: 0,
  weg: null, steckbrief: null, partner: null, uhr: {},
  wo: 'hoersaal', innen: null,
  tippsKapitel1: null, tippsNeu: null, sim: {}, b5Aus: null,
  vorhersagen: {}, verhoere: {}, schalter: {}, tiefe2: {},
});

export async function ladeDaten() {
  const lade = async (name) => {
    const r = await fetch(new URL('./' + name, import.meta.url));
    if (!r.ok) throw new Error(`${name} konnte nicht geladen werden (${r.status}).`);
    return r.json();
  };
  const [inhalte, dialoge, simulationen, zitate, tiefe, sbz] = await Promise.all([lade('inhalte.json'), lade('dialoge.json'), lade('simulationen.json'), lade('zitate-plumpe.json'), lade('tiefe.json'), lade('sbz.json')]);
  return { ...inhalte, dialoge, simulationen, zitate: pruefeZitate(zitate), tiefe, sbz };
}

export function baueKapitel(spiel, ui, daten) {
  spiel.ohneBegleiter = true;
  const hoersaal = baueHoersaal(), strasse = baueStrasseA(), wohnung = baueWohnung(), frankfurt = baueFrankfurt(), buero = baueBuero(), london = baueLondon(), berlin = baueBerlin(), dwk = baueDWK();
  const szenen = { hoersaal, strasse, wohnung, frankfurt, buero, london, berlin, dwk };
  // Musik je Raum und Zeit: Straße nach Jahr, Frankfurt nach Zeitschicht
  spiel.musikSchluessel = (name) => name === 'strasse' ? `strasse-${strasse.jahr}` : name === 'frankfurt' ? `frankfurt-${frankfurt.schicht}` : name === 'berlin' ? `berlin-${berlin.schicht}` : name;
  const st = () => spiel.stand;
  const b5Aktiv = () => (st().b5Aus === null ? daten.kapitel.b5Aktiv !== false : !st().b5Aus);
  // Tiefe-Update: Bausteine, die die Lehrkraft abschalten kann (Vorgabe in inhalte.json → kapitel.tiefe)
  const tiefeAktiv = (n) => { const s = st().schalter || {}; return n in s ? s[n] : daten.kapitel.tiefe?.[n] !== false; };
  const ablage = (n) => { st()[n] ??= {}; return st()[n]; };
  // Drei Wege 1948: Teil b) verzweigt nach der Weg-Wahl im Hörsaal (fehlt sie, gilt der Weg West)
  const WEG_IDS = { west: ['b1', 'b2', 'b3', 'b4', 'b5'], sbz: ['s1', 's2', 's3', 's4', 's5'] };
  const ALLE_IDS = ['a0', 'a1', 'a2', 'a3', 'w', 'h', ...WEG_IDS.west, ...WEG_IDS.sbz, 'e'];
  const reihenfolge = () => ['a0', 'a1', 'a2', 'a3', 'w', 'h', ...WEG_IDS[st().weg === 'sbz' ? 'sbz' : 'west'], 'e'];

  const welt = {
    pfade: { a: new Pfad([[0, 0], [0, -10]]) },   // Kapitel II hat keine Schienenstrecke; überall wird frei gegangen
    enden: {},
    szenen: {
      hoersaal: { szene: hoersaal.szene, get sonne() { return hoersaal.sonne; } },
      strasse: { szene: strasse.szene, sonne: strasse.sonne, folgeSonne: strasse.folgeSonne },
      wohnung: { szene: wohnung.szene, get sonne() { return wohnung.sonne; } },
      frankfurt: { szene: frankfurt.szene, sonne: frankfurt.sonne, folgeSonne: frankfurt.folgeSonne },
      buero: { szene: buero.szene, get sonne() { return buero.sonne; } },
      london: { szene: london.szene, get sonne() { return london.sonne; } },
      berlin: { szene: berlin.szene, sonne: berlin.sonne, folgeSonne: berlin.folgeSonne },
      dwk: { szene: dwk.szene, get sonne() { return dwk.sonne; } },
    },
    bereiche: {
      hoersaal: { flaechen: [hoersaal.flaeche], hindernisse: hoersaal.hindernisse, kamera: { abstand: 5.4, grenzen: hoersaal.grenzen } },
      strasse: { flaechen: [strasse.flaeche], hindernisse: strasse.hindernisse, dynamisch: strasse.leute, kamera: { abstand: 6.6, grenzen: strasse.grenzen } },
      wohnung: { flaechen: [wohnung.flaeche], hindernisse: wohnung.hindernisse, kamera: { abstand: 4.4, grenzen: wohnung.grenzen } },
      frankfurt: { flaechen: frankfurt.flaechen, hindernisse: frankfurt.hindernisse, dynamisch: frankfurt.leute, kamera: { abstand: 6.6, grenzen: frankfurt.grenzen } },
      buero: { flaechen: [buero.flaeche], hindernisse: buero.hindernisse, kamera: { abstand: 4.6, grenzen: buero.grenzen } },
      london: { flaechen: [london.flaeche], hindernisse: london.hindernisse, kamera: { abstand: 5.0, grenzen: london.grenzen } },
      berlin: { flaechen: berlin.flaechen, hindernisse: berlin.hindernisse, dynamisch: berlin.leute, kamera: { abstand: 6.6, grenzen: berlin.grenzen } },
      dwk: { flaechen: [dwk.flaeche], hindernisse: dwk.hindernisse, kamera: { abstand: 4.4, grenzen: dwk.grenzen } },
    },
    titelKamera: { pos: new THREE.Vector3(5.5, 4.6, 5.5), ziel: new THREE.Vector3(-1, 1.6, -5), fokus: new THREE.Vector3(0, 0, 0) },
    update(dt, t, sp) { szenen[sp.szeneName].update(dt, t, sp); },
  };

  // ------------------------------------------------------------ Orte: Szene, Zeitschicht, Spielfigur
  const ORTE = {
    hoersaal: { szene: 'hoersaal', figur: 'lena', pos: { ...hoersaal.punkte.eintritt, ry: PI } },
    s1863: { szene: 'strasse', figur: 'lena1863', jahr: 1863, pos: strasse.punkte.start },
    s1910: { szene: 'strasse', figur: 'lena1910', jahr: 1910, pos: strasse.punkte.start },
    s1930: { szene: 'strasse', figur: 'lena1930', jahr: 1930, pos: strasse.punkte.start },
    london: { szene: 'london', figur: 'lena1930', pos: { ...london.punkte.eintritt, ry: PI } },
    fMaerz: { szene: 'frankfurt', figur: 'miksch', schicht: 'maerz', pos: frankfurt.punkte.start },
    fJuni: { szene: 'frankfurt', figur: 'miksch', schicht: 'juni', pos: frankfurt.punkte.start },
    fNov: { szene: 'frankfurt', figur: 'miksch', schicht: 'november', pos: frankfurt.punkte.start },
    bJuni: { szene: 'berlin', figur: 'leuschner', bschicht: 'juni', pos: berlin.punkte.start },
    bNov: { szene: 'berlin', figur: 'leuschner', bschicht: 'november', pos: berlin.punkte.start },
  };
  let figurName = null;
  const setzeFigur = (name) => { if (figurName !== name) { spiel.wechsleFigur(FIG[name]); figurName = name; } };
  const geh = (key, innen = null) => {
    const o = ORTE[key] || ORTE.hoersaal;
    st().wo = ORTE[key] ? key : 'hoersaal'; st().innen = innen;
    if (o.jahr) { strasse.setze(o.jahr); wohnung.setze(o.jahr); }
    if (o.schicht) { frankfurt.setze(o.schicht); if (o.schicht === 'juni' && st().b3 < 1) frankfurt.setzeLaeden(0); }
    if (o.bschicht) berlin.setze(o.bschicht);
    if (o.szene === 'hoersaal') zeigeHoersaal();
    setzeFigur(o.figur);
    if (innen) {
      const r = szenen[innen];
      spiel.aktiviereSzene(innen); spiel.inBereich(innen, r.punkte.eintritt.x, r.punkte.eintritt.z, PI);
    } else { spiel.aktiviereSzene(o.szene); spiel.inBereich(o.szene, o.pos.x, o.pos.z, o.pos.ry ?? PI); }
    aktualisiere();
  };
  const hinein = async (raum) => { const r = szenen[raum]; await spiel.wechsleSzene(raum, raum, r.punkte.eintritt.x, r.punkte.eintritt.z, PI); st().innen = raum; spiel.sichere(); aktualisiere(); };
  const hinaus = async () => {
    const aussen = spiel.szeneName === 'wohnung' ? ['strasse', strasse.punkte.haustuer] : spiel.szeneName === 'dwk' ? ['berlin', berlin.punkte.dwk] : ['frankfurt', frankfurt.punkte.buero];
    const s = aussen[0] === 'strasse' ? -1 : 1;
    // Berlin: Blick die Straße hinunter, sonst stünde die Kamera im Gebäude der DWK
    if (aussen[0] === 'berlin') await spiel.wechsleSzene('berlin', 'berlin', aussen[1].x + 1.6, aussen[1].z, PI);
    else await spiel.wechsleSzene(aussen[0], aussen[0], aussen[1].x + s * 1.1, aussen[1].z, s * PI / 2);
    st().innen = null; spiel.sichere(); aktualisiere();
  };

  // Leinwand und Tafel im Hörsaal je nach Fortschritt
  const tippText = (t) => (daten.kapsel.tipps.find((x) => x[0] === t) || [0, '–'])[1];
  function zeigeHoersaal() {
    const z = st(), P = daten.kapsel.prognosen;
    if (z.a3 < stationen.a3.schritte.length) {
      hoersaal.zeigeLeinwand([['Kapitel I: Die Anklage', 'h'], ['I   Zwei Städte in einer', 't'], ['II  Mehrwert', 't'], ['III Akkumulation', 't'], ['IV  Verelendung, Ursache strittig', 't'], ['V   Drei Prognosen in der Zeitkapsel', 't']]);
      hoersaal.zeigeTafel([['Marx 1845: drei Prognosen', 'h'], ...P.map((p, i) => [`${i + 1}. ${p.titel}`, 't']), ...(z.a0 >= 3 ? [['Gewachsen oder gebaut?', 'h']] : [])]);
    } else if (z.w < stationen.w.schritte.length) {
      hoersaal.zeigeLeinwand([['London, Januar 1933', 'h'], ['Teil b) beginnt mit einem Umweg', 't'], ['Butter, Pfund und Kronen', 't'], ['', 't'], ['Danach: Frankfurt 1948', 't']]);
      hoersaal.zeigeTafel([['Wer macht die Regeln fürs Geld?', 'h'], ['Neuseeland: Pfund', 't'], ['Dänemark: Krone', 't'], ['Großbritannien: Pfund Sterling', 't']]);
    } else if (!z.weg && z.e === 0 && z.h < stationen.h.schritte.length) {
      hoersaal.zeigeLeinwand([['1948: Zwei Wege', 'h'], ['Frankfurt: Leonhard Miksch', 't'], ['Berlin: Bruno Leuschner', 't'], ['', 't'], ['Ihr teilt euch auf.', 't']]);
      hoersaal.zeigeTafel([['Wer setzt der Macht Grenzen?', 'h'], ['Plumpe:', 't'], ['  Die Politik muss den Rahmen sichern.', 't'], ['Aber welcher Rahmen?', 't']]);
    } else if (z.weg === 'sbz' && z.e === 0 && z.s5 < stationen.s5.schritte.length) {
      hoersaal.zeigeLeinwand([['Berlin, Sowjetsektor, 1948', 'h'], ['Teil b) Weg SBZ', 't'], ['Eure Rolle: Bruno Leuschner (1910–1965)', 't'], ['Planer der Deutschen', 't'], ['Wirtschaftskommission (DWK)', 't']]);
      hoersaal.zeigeTafel([['Wer setzt der Macht Grenzen?', 'h'], ['Wer wollte was?', 't'], ['Wer durfte entscheiden?', 't'], ['Was wurde daraus?', 't'], ['Welche Gegenstimme gab es?', 't']]);
    } else if (z.weg !== 'sbz' && z.e === 0 && z.b4 < stationen.b4.schritte.length) {   // Weg SBZ nach S5: nicht Frankfurt zeigen (Fehler 08.12.2026)
      hoersaal.zeigeLeinwand([['Frankfurt am Main, 1948', 'h'], ['Teil b) The Architects of Prosperity', 't'], ['Eure Rolle: Leonhard Miksch (1901–1950)', 't'], ['Volkswirt, Schüler Walter Euckens,', 't'], ['Mitarbeiter Ludwig Erhards', 't']]);
      hoersaal.zeigeTafel([['Wer setzt der Macht Grenzen?', 'h'], ['Plumpe:', 't'], ['  Die Politik muss den Rahmen sichern.', 't'], ['Freiburger Schule:', 't'], ['  So sieht dieser Rahmen aus.', 't']]);
    } else if (z.e === 2) {   // Paket 3: Indizien-Waage
      hoersaal.zeigeLeinwand([['Mythos Wirtschaftswunder?', 'h'], ['20. Juni 1948:', 't'], ['Startschuss', 't'], ['oder lief der Aufschwung schon?', 't'], ['Legt die Indizien auf die Waage.', 't']]);
      hoersaal.zeigeTafel([['Eure Tipps: 1845 → heute', 'h'], ...P.map((p, i) => [`${i + 1}. ${tippText(z.tippsKapitel1?.[p.id])} → ?`, 't'])]);
    } else {
      hoersaal.zeigeLeinwand([['Bilanz 1845–1957', 'h'], ['Befund · Gegenbefund · Kontroverse', 't'], ['', 't'], ['Im Tribunal entscheidet ihr.', 't']]);
      hoersaal.zeigeTafel([['Eure Tipps: 1845 → heute', 'h'], ...P.map((p, i) => [`${i + 1}. ${tippText(z.tippsKapitel1?.[p.id])} → ${z.tippsNeu ? tippText(z.tippsNeu[p.id]) : '?'}`, 't'])]);
    }
    hoersaal.oeffneKapsel(z.a0 >= 2);
  }

  // ------------------------------------------------------------ Werkzeuge für die Stationen
  const eintrag = (id) => daten.tagebuch.find((x) => x.id === id);
  let station2 = null;
  const k = {
    spiel, ui, daten, st, szenen, geh, hinein, FIG, b5Aktiv, zeigeHoersaal, tippText, leseStandVon, ablage,
    wegKurz: () => tiefeAktiv('wegKurz'),
    figur: () => figurName,
    sag: (id) => ui.dialog(daten.dialoge[id]),
    // Karte aus dem Tagebuch zeigen und freischalten
    zeige: async (id, zusatz = '') => {
      const e = eintrag(id), neu = !st().tagebuch.includes(id);
      await ui.karte({ titel: e.titel, marke: e.marke, text: (zusatz ? zusatz + '\n' : '') + e.text, sichten: e.sichten, grafik: e.grafik, tabelle: e.tabelle, kurz: e.kurz, foto: e.foto, quelle: e.quelle, klasse: e.grafik || e.tabelle || e.foto ? 'breit' : '', knopf: neu ? 'Ins Tagebuch' : 'Weiter' });
      ui.schalteFrei(id);
    },
    zitat: async (id) => {
      const r = await zitatplatz(ui, daten.zitate, id);
      if (r?.tipp) { st().plumpeTipps = { ...(st().plumpeTipps || {}), [id]: r.tipp }; spiel.sichere(); }
      return r;
    },
    merke(id, text) {
      const zeilen = (st().notizen.entscheidungen || '').split('\n').filter((x) => x && !x.startsWith(id + ':'));
      zeilen.push(`${id}: ${text}`); st().notizen.entscheidungen = zeilen.join('\n');
    },
    async sim(id, bei = null) {
      const def = daten.simulationen[id];
      const e = await simulation(ui, def, bei);
      if (!e) return null;
      st().sim[id] = e.wahl;
      const text = def.kombis ? e.wahl[0].split('+').map((w, i) => def.entscheidungen[i].optionen.find((o) => o.id === w).text).join(' und ') : e.wahl.map((w) => def.optionen.find((o) => o.id === w).text).join(' und ');
      k.merke(id, text);
      spiel.sichere();
      return e;
    },
    async runden(id, bei = null) {
      const def = daten.simulationen[id];
      const e = await rundenSimulation(ui, def, bei);
      if (!e) return null;
      st().sim[id] = e.runden.map((r) => r.wahl);
      k.merke(id, e.runden.map((r, i) => def.runden[i].optionen.find((o) => o.id === r.wahl).text).join(' → '));
      spiel.sichere();
      return e;
    },
    async freigabe(id, bei = null) {
      const def = daten.simulationen[id];
      const e = await freigabe(ui, def, bei);
      if (!e) return null;
      st().sim[id] = e.frei;
      const namen = def.gruppen.filter((g) => e.frei.includes(g.id)).map((g) => g.name);
      st().notizen.b2_entwurf = `Freigegeben: ${namen.join(', ') || 'nichts'}. Kontrolliert: ${def.gruppen.filter((g) => !e.frei.includes(g.id)).map((g) => g.name).join(', ') || 'nichts'}.`;
      spiel.sichere();
      return e;
    },
    historisch: (id) => historisch(ui, daten.simulationen[id]),
    // G1 „Arbeitsminuten bauen“ (Station A2); Schalter aus: nur das fertige Diagramm
    async minuten() {
      const ok = await arbeitsminuten(ui, daten.g1, ablage('g1'), { aktiv: tiefeAktiv('minuten'), tagebuch: () => ui.schalteFrei('d_minuten'), kurz: daten.kurz });
      spiel.sichere();
      return ok;
    },
    // Baustein A ohne Wertung: Vorhersage vor dem Gang zur Ladenzeile, Abgleich am Schuhladen
    async vorhersage() {
      const v = daten.tiefe.vorhersage_b3, a = ablage('vorhersagen');
      if (!tiefeAktiv('vorhersage') || a[v.id]?.wert) return true;
      const wert = await vorhersageFestlegen(ui, v);
      if (!wert) return false;
      a[v.id] = { wert }; spiel.sichere();
      return true;
    },
    async abgleich() {
      const v = daten.tiefe.vorhersage_b3, e = ablage('vorhersagen')[v.id];
      if (!e?.wert || e.notiz) return true;
      const n = await vorhersageAbgleich(ui, v, e.wert, { text: v.ergebnisText });
      e.notiz = n; spiel.sichere();
      return true;
    },
    // Baustein C: Verhör mit Herrn Roth
    async verhoerRoth() {
      const v = daten.tiefe.verhoer_b3, a = ablage('verhoere');
      if (!tiefeAktiv('verhoer') || a[v.id]?.erledigt) return true;
      await k.sag('b3_verhoer_start');
      const ok = await verhoer(ui, v, a);
      spiel.sichere();
      return ok;
    },
    // Umtausch nach den Paragrafen und Gewinner/Verlierer
    async umtausch() {
      const t = ablage('tiefe2');
      if (!t.umtausch) { if (!await rechenblatt(ui, daten.tiefe.umtausch_b3)) return false; t.umtausch = true; spiel.sichere(); }
      if (!t.gewinner) { if (!await zuordnung(ui, daten.tiefe.gewinner_b3)) return false; t.gewinner = true; spiel.sichere(); }
      return true;
    },
    async denk(id, zusatz = {}) {
      const t = await notiz(ui, { zuKurz: 'Schreibt mindestens einen Stichpunkt.', ...daten.denkpausen[id], ...zusatz }, st().notizen[id] || '');
      if (t === null) return false;
      st().notizen[id] = t; spiel.sichere();
      return true;
    },
    infos: (station) => daten.infopunkte.filter((i) => i.station === station && st().tagebuch.includes(i.eintrag)).length,
    // Die Orte mit Messingring sind freiwillig (keine Laufsperre mehr): Was die Gruppe nicht gelesen hat,
    // kommt beim Gespräch mit der Hauptfigur ins Tagebuch („Orte und Zeiten“), damit nichts fehlt.
    genug(station) {
      const fehlen = daten.infopunkte.filter((i) => i.station === station && !st().tagebuch.includes(i.eintrag)).map((i) => i.eintrag);
      if (fehlen.length) {
        ui.schalteFrei(...fehlen);
        ui.melde(daten.dialoge.zuWenig.text);
      }
      return true;
    },
    reise: (von, bis, ort, ziel, innen = null) => zeitreise(ui, { von, bis, ort }, async () => { geh(ziel, innen); spiel.sichere(); }),
    fund(id) { ui.schalteFrei(id); },
    wegWahl: () => wegWahl(ui, daten.dreiWege.wahl),
    // Steckbrief am Ende des Wegs und Austausch mit dem Partner (am Anfang des Epilogs)
    async steckbriefRunde() {
      const z = st(), weg = z.weg === 'sbz' ? 'sbz' : 'west';
      if (!z.steckbrief?.felder) {
        const v = daten.tiefe.vorhersage_b3, vh = z.vorhersagen?.[v.id];
        // Weg SBZ: beide Festlegungen ohne Wertung (KPD 1945, Entscheidung August 1948)
        const sbzV = () => ['vh_kpd', 'vh_smad'].map((n) => { const d = daten.sbz[n], a = z.vorhersagen?.[d.id]; return a?.wert ? `${d.titel.replace(/^S\d: /, '')} ${d.karten.find((x) => x.id === a.wert)?.text || ''}` : ''; }).filter(Boolean).join(' · ');
        const vorhersage = weg === 'west' ? (vh?.wert ? vorhersageText(v, vh) : '') : sbzV();
        const funde = daten.stationen.filter((d) => WEG_IDS[weg].includes(d.id) && z.funde.includes(d.nr)).map((d) => `Station ${d.roemisch} (${d.name}): ${d.fund}`);
        if (z.sbQuiz?.weg !== weg) z.sbQuiz = { weg };   // Zwischenstand des Quiz (erledigte Fragen bleiben erhalten)
        const e = await steckbriefFenster(ui, { weg, def: daten.dreiWege.steckbrief, quiz: daten.dreiWege.steckbrief.quiz[weg], stand: z.sbQuiz, funde, vorhersage });
        spiel.sichere();
        if (!e) return false;
        z.steckbrief = { weg, felder: e.felder, vorhersage, funde };
        z.weg = weg; spiel.sichere();
      }
      if (!z.partner) { await tauschFenster(ui, { st, def: daten.dreiWege.tausch, einzel: tiefeAktiv('einzel') }); spiel.sichere(); }
      return true;
    },
  };

  // ------------------------------------------------------------ Stationen und Ablauf
  const stationen = {};
  for (const s of [...stationenA(k), stationW(k), ...stationenB(k), ...stationenSBZ(k), stationEpilog(k)]) stationen[s.id] = s;
  const fertig = (id) => st()[id] >= stationen[id].schritte.length || (id === 'b5' && !b5Aktiv());
  const aktuell = () => { const id = reihenfolge().find((x) => !fertig(x)); return id ? stationen[id] : null; };
  const TUER = { strasse: () => strasse.punkte.haustuer, wohnung: () => wohnung.punkte.tuer, frankfurt: () => frankfurt.punkte.buero, buero: () => buero.punkte.tuer, berlin: () => berlin.punkte.dwk, dwk: () => dwk.punkte.tuer };
  function aktualisiere() {
    const s = aktuell();
    if (!s) { spiel.setzeZiel('Kapitel II ist abgeschlossen. Eure Notizen findet ihr im Tagebuch.'); return; }
    const i = st()[s.id], schritt = s.schritte[i];
    if (spiel.szeneName === 'hoersaal') zeigeHoersaal();   // Leinwand und Tafel folgen dem Fortschritt (Paket 3: Waage)
    const text = s.ziel?.(i) || daten.ziele[s.id][i];
    if (schritt.szene === spiel.szeneName) spiel.setzeZiel(text, schritt.pos, schritt.szene);
    else spiel.setzeZiel(text, TUER[spiel.szeneName]?.() || null, spiel.szeneName);
  }
  let laeuft = false;
  const registriereStationen = () => {
    for (const s of Object.values(stationen)) s.schritte.forEach((schritt, i) => {
      spiel.registriere({
        id: `${s.id}_${i}`, szene: schritt.szene, pos: schritt.pos, radius: schritt.radius || 2.6, hoehe: schritt.hoehe || 1.9, text: schritt.text,
        wenn: () => !laeuft && aktuell() === s && st()[s.id] === i,
        tu: async () => {
          if (laeuft) return; laeuft = true;
          try {
            const ok = await schritt.tu();
            if (ok === false) return;
            st()[s.id] = Math.max(st()[s.id], i + 1);   // Überspringen (Wechselstube) kann den Stand schon weitergesetzt haben
            if (fertig(s.id)) {
              const d = daten.stationen.find((x) => x.id === s.id);
              if (d && !st().funde.includes(d.nr)) { st().funde.push(d.nr); ui.setzeSiegel(); ui.melde(`Station ${esc(d.roemisch)} abgeschlossen: <b>${esc(d.fund)}</b>`); }
              await s.danach?.();
            }
            spiel.sichere();
          } finally { laeuft = false; aktualisiere(); }
        },
      });
    });
  };

  // Türen zwischen Straße und Innenräumen
  const tuer = (id, szene, pos, text, tu) => spiel.registriere({ id, szene, pos, radius: 1.7, hoehe: 1.6, text, wenn: () => !laeuft, tu });
  // Infopunkte der Straße: historisch belegt, landen im Tagebuch unter „Orte und Zeiten“
  const registriereInfos = () => {
    for (const ip of daten.infopunkte) {
      spiel.registriere({
        id: ip.id, szene: 'strasse', pos: strasse.punkte[ip.ort], radius: 2.4, hoehe: 1.7, text: ip.text,
        wenn: () => !laeuft && strasse.jahr === ip.schicht && !st().tagebuch.includes(ip.eintrag),
        tu: async () => {
          if (laeuft) return; laeuft = true;
          try { await k.zeige(ip.eintrag); ui.melde(`${ip.schicht}: <b>${k.infos(ip.station)} von 3</b> Orten untersucht`); } finally { laeuft = false; aktualisiere(); }
        },
      });
    }
  };

  const portraits = () => {
    const r = spiel.renderer;
    const sz = new THREE.Scene();
    sz.background = new THREE.Color(0x4b3e33);
    sz.add(new THREE.HemisphereLight(0xfff0d8, 0x4a3a2c, 1.7));
    const l = new THREE.DirectionalLight(0xffe2b8, 2.4); l.position.set(1.6, 2.2, 3); sz.add(l);
    const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 20);
    const alt = r.getPixelRatio(), gr = new THREE.Vector2(); r.getSize(gr);
    r.setPixelRatio(1); r.setSize(200, 200, false);
    const aus = {};
    for (const [name, def] of Object.entries(FIG)) {
      const f = baueFigur(def);
      f.gruppe.rotation.y = -0.32; sz.add(f.gruppe);
      const m = def.groesse / 1.76;
      cam.position.set(0.2 * m, 1.66 * m, 2.25 * m); cam.lookAt(0, 1.6 * m, 0);
      r.render(sz, cam);
      aus[name] = r.domElement.toDataURL('image/jpeg', 0.88);
      sz.remove(f.gruppe);
    }
    r.setPixelRatio(alt); r.setSize(gr.x, gr.y, false);
    return aus;
  };

  ui.stationFilter = (s) => reihenfolge().includes(s.id);
  // Zeitleiste statt Stadtplan
  ui.planFn = () => {
    const a = aktuell();
    const r = reihenfolge();
    return `<div class="zeitleiste">${daten.stationen.filter((s) => r.includes(s.id)).map((s) => `<div class="zl ${st().funde.includes(s.nr) ? 'fertig' : ''} ${a && a.id === s.id ? 'jetzt' : ''}"><b>${esc(s.zeit)}</b><span>${esc(s.roemisch)} ${esc(s.name)}</span></div>`).join('')}</div>`;
  };

  // Lehrkraft: Sprung zu einer Station; alles davor gilt als erledigt
  const START = { a0: ['hoersaal'], a1: ['s1863'], a2: ['s1910'], a3: ['s1930'], w: ['hoersaal'], h: ['hoersaal'], b1: ['fMaerz'], b2: ['fJuni', 'buero'], b3: ['fJuni', 'buero'], b4: ['fNov'], b5: ['fNov', 'buero'], s1: ['bJuni'], s2: ['bJuni', 'dwk'], s3: ['bJuni', 'dwk'], s4: ['bNov', 'dwk'], s5: ['bNov'], e: ['hoersaal'] };
  // ohneTipps: Schüler beginnen Teil b) auf einem neuen Gerät; dann keine Beispiel-Tipps eintragen
  const sprung = (id, { ohneTipps = false } = {}) => async () => {
    spiel.sperre(); await ui.blende(true);
    const z = st();
    if (WEG_IDS.sbz.includes(id)) z.weg = 'sbz';
    else if (WEG_IDS.west.includes(id)) z.weg = 'west';
    else if (id !== 'e') z.weg = null;   // Sprung vor die Weg-Wahl: neu wählen
    const r = reihenfolge(), n = r.indexOf(id);
    ALLE_IDS.forEach((x) => { z[x] = r.includes(x) && r.indexOf(x) < n ? stationen[x].schritte.length : 0; });
    z.funde = daten.stationen.filter((d) => r.includes(d.id) && r.indexOf(d.id) < n).map((d) => d.nr);
    if (id !== 'e') { z.steckbrief = null; z.partner = null; }
    if (!z.tippsKapitel1 && !ohneTipps) z.tippsKapitel1 = { p1: 'ja', p2: 'teils', p3: 'nein' };
    if (n > 0 && !z.belege.includes('beleg_buch')) z.belege.push('beleg_tipps', 'beleg_buch');
    buero.zeige(id === 'b4' || id === 'b5' ? [] : []);
    geh(...START[id]);
    ui.setzeSiegel(); spiel.sichere();
    await ui.blende(false); spiel.entsperre();
  };
  const NAMEN = { h: 'Zwischenhalt: Rollenwechsel und Weg-Wahl', w: 'Teil b) Start: Wechselstube London 1933' };
  const wegName = (id) => (WEG_IDS.west.includes(id) ? 'West · ' : WEG_IDS.sbz.includes(id) ? 'SBZ · ' : '');
  // Stationsuhr: misst lokal die aktive Zeit je Station (Pausen über 10 Minuten zählen nicht)
  let letzteAktion = Date.now(), ticks = 0;
  for (const ev of ['pointerdown', 'keydown']) window.addEventListener(ev, () => { letzteAktion = Date.now(); }, { passive: true });
  setInterval(() => {
    if (!tiefeAktiv('uhr') || spiel.zustand !== 'spiel' || document.hidden || Date.now() - letzteAktion > 600000) return;
    const s = aktuell(); if (!s) return;
    const u = (st().uhr ??= {}), e = (u[s.id] ??= { sek: 0, von: Date.now() });
    e.sek += 15; e.bis = Date.now();
    if (++ticks % 4 === 0) spiel.sichere();
  }, 15000);
  const uhrFenster = () => new Promise((fertig) => {
    const u = st().uhr || {}, zeilen = ALLE_IDS.filter((id) => u[id]?.sek).map((id) => {
      const d = daten.stationen.find((x) => x.id === id), name = NAMEN[id] || `${d.roemisch}: ${d.name}`;
      return [`${wegName(id)}${name}`, Math.round(u[id].sek / 60)];
    });
    const summe = zeilen.reduce((a, x) => a + x[1], 0);
    const f = ui.fenster({ titel: 'Stationsuhr (nur für die Lehrkraft)', klasse: 'breit', beiSchliessen: () => fertig() });
    f.inhalt.innerHTML = `<p class="klein">Aktive Spielzeit je Station auf diesem Gerät, in Minuten. Gezählt wird, solange das Spiel sichtbar ist und in den letzten 10 Minuten eine Eingabe kam. Die Zeit bis zum Erreichen einer Station zählt zu dieser Station.</p>` +
      (zeilen.length ? `<div class="tabelle"><table><thead><tr><th>Station</th><th>Minuten</th></tr></thead><tbody>${zeilen.map(([n, m]) => `<tr><td>${esc(n)}</td><td>${m}</td></tr>`).join('')}<tr><td><b>Summe</b></td><td><b>${summe}</b></td></tr></tbody></table></div>` : '<p>Noch keine Zeiten gemessen.</p>');
    const kop = el('button', 'knopf still', 'Zeiten kopieren');
    kop.addEventListener('click', () => ui.kopiere(['STATIONSUHR KAPITEL II', ...zeilen.map(([n, m]) => `${n}: ${m} min`), `Summe: ${summe} min`].join('\n'), kop));
    const ok = el('button', 'knopf', 'Schließen'); ok.addEventListener('click', () => f.schliessen());
    f.fuss.append(kop, ok);
  });

  // Wechselstube London 1933: Schülerinnen und Schüler dürfen sie überspringen (Kurzfassung im Tagebuch).
  // Alle anderen Stationen lassen sich nur über die passwortgeschützte Lehrkraft-Ansicht überspringen.
  async function ueberspringeW() {
    const WN = stationen.w.schritte.length;
    if (st().w >= WN) return;
    const u = daten.wechselstube.ueberspringen, inLondon = spiel.szeneName === 'london';
    await k.zeige('d_butterkrieg_kurz');
    st().wechsel = { ...(st().wechsel || {}), uebersprungen: true };
    if (!st().notizen.w_wechsel) st().notizen.w_wechsel = u.notiz;
    st().w = WN;
    const d = daten.stationen.find((x) => x.id === 'w');
    if (d && !st().funde.includes(d.nr)) { st().funde.push(d.nr); ui.setzeSiegel(); ui.melde(`Station ${esc(d.roemisch)} abgeschlossen: <b>${esc(d.fund)}</b>`); }
    if (inLondon) await k.reise(1933, new Date().getFullYear(), 'Frankfurt am Main · heute', 'hoersaal');
    spiel.sichere(); aktualisiere();
  }
  k.ueberspringeW = ueberspringeW;
  k.wahlWechselstube = () => new Promise((fertig) => {
    const u = daten.wechselstube.ueberspringen;
    const f = ui.fenster({ titel: u.wahlTitel, schliessbar: false, beiSchliessen: (w) => fertig(w === 'ueberspringen' ? 'ueberspringen' : 'besuchen') });
    f.inhalt.innerHTML = u.wahlText.split('\n').map((t) => `<p>${esc(t)}</p>`).join('');
    const bes = el('button', 'knopf', esc(u.besuchen)), ueb = el('button', 'knopf still', esc(u.ueberspringen));
    bes.addEventListener('click', () => f.schliessen('besuchen'));
    ueb.addEventListener('click', () => f.schliessen('ueberspringen'));
    f.fuss.append(ueb, bes);
    if (!ui.touch) bes.focus();
  });
  ui.stationSpringen = {
    name: daten.wechselstube.ueberspringen.knopf, hinweis: daten.wechselstube.ueberspringen.hinweis,
    wenn: () => !laeuft && aktuell()?.id === 'w',
    tu: async () => { if (laeuft) return; laeuft = true; try { await ueberspringeW(); } finally { laeuft = false; aktualisiere(); } },
  };

  ui.lehrkraft = {
    spruenge: [
      ...ALLE_IDS.map((id) => ({ name: wegName(id) + (NAMEN[id] || (() => { const d = daten.stationen.find((x) => x.id === id); return `${d.roemisch}: ${d.name}`; })()), tu: sprung(id) })),
      { name: 'Steckbrief des Partners einfügen', tu: async () => { spiel.sperre(); await tauschFenster(ui, { st, def: daten.dreiWege.tausch, nurEinfuegen: true }); spiel.entsperre(); spiel.sichere(); } },
      { name: 'Stationsuhr anzeigen', tu: async () => { spiel.sperre(); await uhrFenster(); spiel.entsperre(); } },
      { name: 'Notizen aus Teil a) einfügen', tu: async () => { spiel.sperre(); await einfuegenFenster(ui, daten, st, { titel: 'Notizen aus Teil a) einfügen' }); spiel.entsperre(); ui.setzeSiegel(); aktualisiere(); spiel.sichere(); } },
      // Nur für die Lehrkraft (z. B. schnelle Gruppen): Spielstand sichern, dann Kapitel III öffnen
      { name: 'Kapitel III öffnen', tu: () => { spiel.sichere(); window.location.href = new URL('kapitel-3.html', window.location.href).href; } },
    ],
    schalter: [
      ...[['wegKurz', 'Weg kurz (Drei Wege 1948: Zusatzkarten im Weg SBZ aus)'], ['einzel', 'Einzelspieler: ohne Partner-Steckbrief'], ['uhr', 'Stationsuhr misst']]
        .map(([n, name]) => ({ name, an: () => tiefeAktiv(n), tu: () => { st().schalter = { ...(st().schalter || {}), [n]: !tiefeAktiv(n) }; spiel.sichere(); } })),
      { name: 'Station B5 (Kartellfall) spielen', an: () => b5Aktiv(), tu: () => { st().b5Aus = b5Aktiv(); spiel.sichere(); aktualisiere(); } },
      ...[['minuten', 'Arbeitsminuten bauen (Station A2)'], ['vorhersage', 'Vorhersage Schaufenster (Station B3)'], ['verhoer', 'Verhör mit Herrn Roth (Station B3)']]
        .map(([n, name]) => ({ name, an: () => tiefeAktiv(n), tu: () => { st().schalter = { ...(st().schalter || {}), [n]: !tiefeAktiv(n) }; spiel.sichere(); } })),
    ],
  };
  // Grafiken in Tagebuchkarten (d_minuten): Hantel-Diagramm mit den eigenen Werten der Gruppe
  ui.grafikHtml = (name) => (typeof name === 'object' ? balkenHtml(name) : name === 'minuten' ? hantelHtml(daten.g1, st().g1?.schaetzungen || {}, st().g1?.eingaben?.d ?? null) : '');
  // Vorhersage und Verhör für „Notizen kopieren“
  ui.notizenZusatz = () => {
    const s = st(), z = [], v = daten.tiefe.vorhersage_b3, vh = daten.tiefe.verhoer_b3;
    if (s.vorhersagen?.[v.id]?.wert) z.push('', 'VORHERSAGE', '- ' + vorhersageText(v, s.vorhersagen[v.id]));
    z.push(...verhoerText(vh, s.verhoere?.[vh.id]));
    z.push(...arbeitsminutenText(daten.g1, s.g1));
    // Steckbriefe (Drei Wege 1948): eigener zuerst, die vier Antworten sind selbst geschrieben (rot und fett)
    if (s.steckbrief?.felder) { z.push(''); for (const zeile of steckbriefZeilen(s.steckbrief)) z.push(FRAGEN.some(([, f]) => zeile.startsWith(f + ':')) ? { text: zeile, eigen: true } : zeile); }
    if (s.partner?.felder) z.push('', ...steckbriefZeilen(s.partner));
    return z;
  };


  return {
    welt, stationen, k, aktuell,
    bereite() {
      ui.siegelEl.classList.add('viele');
      ui.portraits = portraits();
      ui.portraits.leuschnerE = ui.portraits.leuschner;   // gleiche Figur, Spieltext gekennzeichnet
      registriereStationen(); registriereInfos();
      tuer('t_haus', 'strasse', strasse.punkte.haustuer, 'In die Wohnung gehen', () => hinein('wohnung'));
      tuer('t_wohnung', 'wohnung', wohnung.punkte.tuer, 'Hinaus auf die Straße', hinaus);
      tuer('t_amt', 'frankfurt', frankfurt.punkte.buero, 'In die Verwaltung gehen', () => hinein('buero'));
      tuer('t_buero', 'buero', buero.punkte.tuer, 'Hinaus auf die Straße', hinaus);
      tuer('t_dwk', 'berlin', berlin.punkte.dwk, 'In die Wirtschaftskommission gehen', () => hinein('dwk'));
      tuer('t_dwk_aus', 'dwk', dwk.punkte.tuer, 'Hinaus auf die Straße', hinaus);
      spiel.aktiviereSzene('hoersaal');
      setzeFigur('lena');
      spiel.inBereich('hoersaal', hoersaal.punkte.eintritt.x, hoersaal.punkte.eintritt.z, PI);
      zeigeHoersaal();
    },
    async beginne(wahl) {
      // Teil b) direkt beginnen (zweite Doppelstunde, z. B. auf einem anderen Gerät): Start im Hörsaal beim Rollenwechsel
      if (wahl === 'teilB') {
        if (ALLE_IDS.slice(ALLE_IDS.indexOf('w')).some((x) => (st()[x] || 0) > 0)) return this.beginne('weiter');
        const teilAHier = (st().a3 || 0) >= stationen.a3.schritte.length;   // Teil a) auf diesem Gerät fertig gespielt?
        ui.blendeTitel();
        spiel.zustand = 'spiel';
        ui.canvas.classList.remove('sepia');
        await sprung('w', { ohneTipps: true })();
        spiel.kam.sprung = true;
        ui.zeigeHud(); aktualisiere(); spiel.sichere();
        // Anderes Gerät: Notizen aus Teil a) einfügen (Knopf), sonst ohne Notizen weiter
        if (!teilAHier) { spiel.sperre(); await einfuegenFenster(ui, daten, st); spiel.entsperre(); ui.setzeSiegel(); aktualisiere(); spiel.sichere(); }
        ui.melde(daten.dialoge.teilBStart.text);
        return;
      }
      if (wahl === 'weiter') {
        geh(st().wo, st().innen);
        await ui.blende(true);
        ui.blendeTitel();
        spiel.zustand = 'spiel'; spiel.kam.sprung = true;
        ui.canvas.classList.remove('sepia');
        await ui.blende(false);
        ui.zeigeHud();
        return;
      }
      geh('hoersaal');
      ui.blendeTitel();
      const weg = ui.ueberspringen(() => spiel.ueberspringeFahrt());
      await spiel.fahrt(5);
      weg();
      ui.zeigeHud();
      aktualisiere();
      await ui.steuerungsHinweis();
      spiel.sichere();
    },
  };
}
