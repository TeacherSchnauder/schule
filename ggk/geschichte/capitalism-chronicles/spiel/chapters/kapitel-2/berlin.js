// Kapitel II, Teil b) Weg SBZ – eine Straße im Sowjetsektor Berlins 1948 in zwei Zeitschichten (Juni, November)
// und das Büro der Deutschen Wirtschaftskommission (DWK). Nachempfunden, kein Stadtplan von 1948.
// Belegt sind nur die Dinge auf den Schildern: Kartenstelle, Plakat zum Geldumtausch (24.–28.6.1948),
// erster HO-Laden (15.11.1948), Losung zum Zweijahrplan (Leipzig, 4.7.1948). Personen sind erfunden.
import * as THREE from 'three';
import { Bauer, FARBEN, weltMaterial, passant, schild, zufall, Schnee } from '../../engine/bausteine.js';
import { baueFigur, animiereFigur } from '../../engine/figur.js';
import { baueRaum } from '../../engine/raum.js';
import { baueUmgebung, strassenboden, schlange } from './umgebung.js';
import { UMGEBUNG_B, schutt, ruine } from './welt-b.js';
import { FIG } from './figuren.js';

const PI = Math.PI;
const PUTZ = [0x8a8378, 0x7d766b, 0x948b7d, 0x736b61];

export function baueBerlin() {
  const szene = new THREE.Scene();
  const umg = baueUmgebung(szene, new THREE.Vector3(-0.4, 0.6, 0.45));
  const mat = weltMaterial();
  const hindernisse = [];
  let aktiv = 'juni';
  const nur = (s) => () => aktiv !== s;
  const b = new Bauer(501), rnd = zufall(19);
  strassenboden(b, { von: 12, bis: -66, pflaster: 0x77706a, steig: 0x928a7e, rand: 0x605a52 });

  // Ruinen rechts und links, dazwischen die Häuser mit Kartenstelle, DWK, Redaktion und HO-Laden
  b.mit({ x: 8.65, z: -6, ry: -PI / 2 }, () => ruine(b, rnd, { breite: 22, etagen: 4, kaputt: 0.85, farbe: PUTZ[1] }));
  b.mit({ x: 8.65, z: -58, ry: -PI / 2 }, () => ruine(b, rnd, { breite: 14, etagen: 4, kaputt: 0.8, farbe: PUTZ[2] }));
  b.mit({ x: -8.65, z: -2, ry: PI / 2 }, () => ruine(b, rnd, { breite: 16, etagen: 5, kaputt: 0.8, farbe: PUTZ[3] }));
  b.mit({ x: -8.65, z: -58, ry: PI / 2 }, () => ruine(b, rnd, { breite: 14, etagen: 4, kaputt: 0.85, farbe: PUTZ[0] }));
  // Lücken zwischen den erhaltenen Häusern: ausgebrannte Ruinen
  b.mit({ x: -8.65, z: -26, ry: PI / 2 }, () => ruine(b, rnd, { breite: 9, etagen: 3, kaputt: 0.9, farbe: PUTZ[2] }));
  b.mit({ x: 8.65, z: -32, ry: -PI / 2 }, () => ruine(b, rnd, { breite: 5.4, etagen: 3, kaputt: 0.9, farbe: PUTZ[3] }));

  // Kartenstelle (links, Behelfsbau)
  const KZ = -16;
  b.quader(6, 3.0, 9, 0x7a6e5c, { x: -11.6, y: 1.5, z: KZ, streu: 0.08 });
  b.satteldach(6.6, 1.2, 9.6, 0x4a4540, { x: -11.6, y: 3.0, z: KZ, ry: PI / 2 });
  b.quader(0.1, 2.2, 1.2, 0x5b4231, { x: -8.62, y: 1.1, z: KZ });
  for (const k of [-2.6, 2.6]) b.quader(0.08, 1.0, 1.4, FARBEN.glas, { x: -8.62, y: 1.8, z: KZ + k });
  const sk = schild('KARTENSTELLE', { breite: 4.2, hoehe: 0.6, grund: '#e9dfc4', farbe: '#2b2520', rand: '#2b2520', groesse: 0.5, zeile2: 'Ausgabe der Lebensmittelkarten' });
  sk.position.set(-8.55, 2.65, KZ); sk.rotation.y = PI / 2; szene.add(sk);

  // Deutsche Wirtschaftskommission (links, erhaltenes Bürohaus)
  const DZ = -38;
  b.quader(6, 9.6, 14, PUTZ[0], { x: -11.6, y: 4.8, z: DZ, streu: 0.05 });
  for (let e = 0; e < 3; e++) for (let k = -2; k <= 2; k++) b.quader(0.08, 1.4, 1.1, FARBEN.glas, { x: -8.58, y: 2.2 + e * 2.8, z: DZ + k * 2.6 });
  b.quader(0.12, 2.6, 1.6, 0x4a3a2a, { x: -8.58, y: 1.3, z: DZ });
  b.quader(1.6, 0.3, 2.4, 0x7a746a, { x: -8.0, y: 0.15, z: DZ });
  const sd = schild('DEUTSCHE WIRTSCHAFTSKOMMISSION', { breite: 6.4, hoehe: 0.6, grund: '#e4ddcc', farbe: '#2b2520', rand: '#2b2520', groesse: 0.36, zeile2: 'für die sowjetische Besatzungszone' });
  sd.position.set(-8.5, 3.1, DZ); sd.rotation.y = PI / 2; szene.add(sd);
  hindernisse.push({ minX: -8.4, maxX: -7.2, minZ: DZ - 1.2, maxZ: DZ + 1.2 });

  // Redaktion der „Neuen Zeit“ (rechts) und erster HO-Laden (rechts, Frankfurter Allee 304 nachempfunden)
  const RZ = -24, HZ = -42;
  b.quader(6, 7, 10, PUTZ[2], { x: 11.6, y: 3.5, z: RZ, streu: 0.05 });
  b.quader(0.12, 2.4, 1.3, 0x4a3a2a, { x: 8.6, y: 1.2, z: RZ });
  const sr = schild('NEUE ZEIT', { breite: 3.4, hoehe: 0.55, grund: '#2b2622', farbe: '#e2c98f', rand: null, groesse: 0.6, zeile2: 'Redaktion' });
  sr.position.set(8.52, 2.75, RZ); sr.rotation.y = -PI / 2; szene.add(sr);
  b.quader(6, 7, 14, PUTZ[1], { x: 11.6, y: 3.5, z: HZ, streu: 0.05 });
  for (const k of [-4, 4]) b.quader(0.1, 2.2, 3.2, FARBEN.glas, { x: 8.6, y: 1.5, z: HZ + k });
  b.quader(0.12, 2.4, 1.4, 0x5b4231, { x: 8.6, y: 1.2, z: HZ });
  const sh = schild('HO · HANDELSORGANISATION', { breite: 6.2, hoehe: 0.6, grund: '#f1ece0', farbe: '#2b2520', rand: '#8f3f2c', groesse: 0.44, zeile2: 'Freier Laden · ohne Marken' });
  sh.position.set(8.52, 3.0, HZ); sh.rotation.y = -PI / 2; szene.add(sh);

  // Litfaßsäule
  const LX = 5.6, LZ = -30;
  b.zylinder(0.75, 0.75, 3.0, 14, 0xd9cfae, { x: LX, y: 1.5, z: LZ });
  b.zylinder(0.85, 0.75, 0.3, 14, 0x3a3836, { x: LX, y: 3.15, z: LZ });
  hindernisse.push({ x: LX, z: LZ, r: 1.0 });

  // Schutt, Ziegelstapel, Gleis
  const HAUFEN = [[-7.0, -26, 2.4, 1.6], [7.2, -10, 2.2, 1.5], [-7, -52, 2.6, 1.8], [-7.1, 4, 2.0, 1.3], [7.1, 2.5, 1.8, 1.2],
    [7.0, -55, 2.4, 1.7], [-6.9, -46.5, 1.4, 0.9], [6.9, -16, 1.3, 0.8], [-3.6, -60, 2.2, 1.4], [4.2, -62, 2.6, 1.9]];
  for (const [x, z, r, h] of HAUFEN) { schutt(b, rnd, { x, z, r, h, n: Math.round(r * 15) }); hindernisse.push({ x, z, r: r * 0.75 }); }
  // einzelne Steine und Ziegel auf der Fahrbahn (zu klein zum Stolpern, die Gleise sind freigeräumt)
  for (let k = 0; k < 70; k++) {
    const x = (rnd() - 0.5) * 12, z = 8 - rnd() * 66;
    if (Math.abs(x + 2.3) < 0.8) continue;
    if (rnd() < 0.5) b.brocken(0.06 + rnd() * 0.1, [PUTZ[k % 4], FARBEN.ziegel, 0x6a6258][k % 3], { x, y: 0.03, z, rx: rnd() * 3, ry: rnd() * 3, sy: 0.6 });
    else b.quader(0.24, 0.07, 0.12, rnd() < 0.6 ? FARBEN.ziegel : FARBEN.ziegelDunkel, { x, y: 0.035, z, ry: rnd() * 3 });
  }
  // Notbehausungen in den Trümmern (Erfunden, aber möglich): Bretterbuden mit Ofenrohr, Kellerwohnungen, Plane, Wäscheleine
  // Bretterbuden: hell genug, um vor den grauen Ruinen aufzufallen; Ofenrohr mit Rauch (siehe update)
  const rauchQuellen = [];
  const bude = (x, z, ry, w = 2.6, t = 2.0) => {
    b.mit({ x, z, ry }, () => {
      for (let i = 0; i < 9; i++) b.quader(w / 9 - 0.02, 2.0 + rnd() * 0.2, 0.06, [0xa07a4a, 0x8c6a40, 0xb08a58][i % 3], { x: -w / 2 + (i + 0.5) * w / 9, y: 1.0, z: t / 2 });
      b.quader(0.06, 1.9, t, 0x8c6a40, { x: -w / 2, y: 0.95, z: 0 }); b.quader(0.06, 2.1, t, 0xa07a4a, { x: w / 2, y: 1.05, z: 0 });
      b.quader(w + 0.4, 0.06, t + 0.5, 0x6a6e70, { x: 0, y: 2.2, z: 0, rx: 0.2 });
      for (let i = 0; i < 4; i++) b.quader(0.05, 0.04, t + 0.5, 0x55585a, { x: -w / 2 + (i + 0.5) * w / 4, y: 2.24, z: 0, rx: 0.2 });
      b.quader(0.7, 1.6, 0.05, 0x4a3424, { x: w * 0.22, y: 0.8, z: t / 2 + 0.04 });
      b.quader(0.5, 0.4, 0.05, 0xd9c48a, { x: -w * 0.25, y: 1.3, z: t / 2 + 0.04 });   // Fensterloch mit Licht dahinter
      b.quader(0.6, 0.06, 0.06, 0x6b5a47, { x: -w * 0.25, y: 1.3, z: t / 2 + 0.07 });
      b.zylinder(0.07, 0.07, 1.2, 8, 0x2e2a26, { x: -w * 0.3, y: 2.7, z: -t * 0.2 }); b.zylinder(0.12, 0.07, 0.1, 8, 0x2e2a26, { x: -w * 0.3, y: 3.33, z: -t * 0.2 });
      // Brennholz und Eimer vor der Tür
      for (let i = 0; i < 5; i++) b.zylinder(0.07, 0.07, 0.6, 6, 0x7a5a3a, { x: w * 0.5 + 0.2, y: 0.08 + (i % 2) * 0.13, z: t / 2 - 0.2 - i * 0.12, rz: PI / 2 });
      b.zylinder(0.16, 0.13, 0.3, 10, 0x6a6e70, { x: -w * 0.5 - 0.15, y: 0.15, z: t / 2 });
    });
    const c = Math.cos(ry), s = Math.sin(ry), lx = -w * 0.3, lz = -t * 0.2;
    rauchQuellen.push(new THREE.Vector3(x + lx * c + lz * s, 3.45, z - lx * s + lz * c));
  };
  bude(-7.2, -29.6, PI / 2); bude(7.3, -33.4, -PI / 2, 2.2, 1.7); bude(-7.1, 8.0, PI / 2); bude(7.3, -3.6, -PI / 2, 2.2, 1.8);
  hindernisse.push({ minX: -8.7, maxX: -6.0, minZ: -31.1, maxZ: -28.1 }, { minX: 6.2, maxX: 8.7, minZ: -34.8, maxZ: -32.0 }, { minX: -8.6, maxX: -6.0, minZ: 6.5, maxZ: 9.5 }, { minX: 6.2, maxX: 8.7, minZ: -5.0, maxZ: -2.2 });
  // Kreidebotschaften an den Ruinen (nachempfunden)
  for (const [txt, z2, x, ry] of [['Familie Krause wohnt im Keller', 'Post bitte hier', 8.36, -PI / 2], ['Alle leben!', 'Jetzt bei Tante Erna, Pankow', -8.36, PI / 2]]) {
    const k = schild(txt, { breite: 2.4, hoehe: 0.55, grund: '#6f685e', farbe: '#f2efe6', rand: null, groesse: 0.36, zeile2: z2 });
    k.position.set(x, 1.7, x > 0 ? -7.5 : -6.5); k.rotation.y = ry; szene.add(k);
  }
  // Kellerwohnungen: Fensterloch am Boden, Ofenrohr nach draußen und hoch
  for (const [x, z, s] of [[8.38, -2, -1], [8.38, -12.5, -1], [-8.38, -5, 1], [-8.38, -55, 1], [8.38, -60, -1]]) {
    b.quader(0.06, 0.45, 0.9, 0x1d1a17, { x, y: 0.28, z });
    b.quader(0.6, 0.08, 0.08, 0x2e2a26, { x: x + s * 0.3, y: 0.4, z });
    b.zylinder(0.06, 0.06, 1.5, 8, 0x2e2a26, { x: x + s * 0.6, y: 1.15, z });
    rauchQuellen.push(new THREE.Vector3(x + s * 0.6, 1.95, z));
  }
  // Plane als Unterstand an der Ruine rechts vorne
  b.zylinder(0.05, 0.05, 1.8, 6, 0x6a4e34, { x: 6.6, y: 0.9, z: -11.6 }); b.zylinder(0.05, 0.05, 1.8, 6, 0x6a4e34, { x: 6.6, y: 0.9, z: -13.6 });
  b.quader(1.9, 0.03, 2.3, 0x6b6a52, { x: 7.45, y: 1.95, z: -12.6, rz: -0.32 });
  hindernisse.push({ minX: 6.4, maxX: 8.6, minZ: -13.9, maxZ: -11.3 });
  // Wäscheleine zwischen zwei Pfosten
  b.zylinder(0.04, 0.04, 2.0, 6, 0x6a4e34, { x: -7.6, y: 1.0, z: 1.2 }); b.zylinder(0.04, 0.04, 2.0, 6, 0x6a4e34, { x: -7.6, y: 1.0, z: -1.6 });
  b.quader(0.015, 0.015, 2.8, 0xd9d0bb, { x: -7.6, y: 1.9, z: -0.2 });
  for (const [z, f] of [[0.6, 0xd9d0bb], [-0.1, 0x7a8aa0], [-0.8, 0xb9ad94]]) b.quader(0.02, 0.55, 0.5, f, { x: -7.6, y: 1.6, z });
  for (const x of [-2.6, -2.0]) b.quader(0.06, 0.06, 76, FARBEN.eisen, { x, y: 0.03, z: -27 });
  b.quader(60, 8, 6, PUTZ[3], { y: 4, z: -72 });
  // Abschluss der Straße: Ruinensilhouette mit gezackter Krone (auf der Mauer stehend, nicht schwebend)
  for (let k = 0; k < 14; k++) { const h = 1 + rnd() * 7; if (rnd() < 0.3) continue; b.quader(2.6, h, 6, PUTZ[k % 4], { x: -26 + k * 4, y: 8 + h / 2, z: -72 }); }
  // Brandmauern und Schornsteine hinter den Häuserzeilen: zeigen, dass dahinter alles zerstört ist
  for (let k = 0; k < 16; k++) {
    const s = k % 2 ? 1 : -1, z = 6 - k * 4.4 - rnd() * 2, h = 5 + rnd() * 9, w = 2 + rnd() * 4;
    b.quader(0.45, h, w, PUTZ[k % 4], { x: s * (14 + rnd() * 6), y: h / 2, z, streu: 0.08 });
    for (let j = 0; j < 3; j++) if (rnd() < 0.6) b.quader(0.5, 0.9, 0.7, 0x2e2a26, { x: s * (14 + rnd() * 6), y: 1.5 + j * 2.6, z: z + (rnd() - 0.5) * w * 0.6 });
    if (rnd() < 0.5) b.quader(0.7, 2.5 + rnd() * 3, 0.7, FARBEN.ziegelDunkel, { x: s * (15 + rnd() * 5), y: h + 1, z: z + 1 });
  }
  b.mit({ x: 0, z: 22, ry: PI }, () => ruine(b, rnd, { breite: 40, etagen: 4, kaputt: 0.5, farbe: PUTZ[1] }));
  szene.add(b.netz(mat));
  // Rauch aus den Ofenrohren: wenige halbdurchsichtige Kugeln, die aufsteigen und verblassen
  const rauch = [];
  const rauchMat = new THREE.MeshBasicMaterial({ color: 0xb8b4ac, transparent: true, opacity: 0.35, depthWrite: false });
  for (const q of rauchQuellen) for (let i = 0; i < 5; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), rauchMat.clone()); szene.add(m);
    rauch.push({ m, q, phase: i / 5 });
  }

  // ------------------------------------------------------------ Zeitschichten
  const schnee = new Schnee({ anzahl: 600, tempo: 0.6 }); schnee.netz.visible = false; szene.add(schnee.netz);
  const schichten = {}, figuren = {};
  const neueSchicht = (name, seed, baue) => {
    const g = new THREE.Group(); const sb = new Bauer(seed);
    sb.epoche = 1948; sb.jahreszeit = name === 'juni' ? 'warm' : 'kalt'; sb.boden = (x) => (Math.abs(x) > 6 ? 0.16 : 0); sb.leute = [];
    baue(sb, g); g.add(sb.netz(mat)); g.visible = false; szene.add(g); schichten[name] = g;
  };
  const plakat = (g, text, zeile2, ry, dy, o = {}) => {
    const s = schild(text, { breite: 1.3, hoehe: 0.95, grund: '#efe7d2', farbe: '#2b2520', rand: '#2b2520', groesse: 0.2, zeile2, ...o });
    s.position.set(LX + Math.sin(ry) * 0.78, 1.7 + dy, LZ + Math.cos(ry) * 0.78); s.rotation.y = ry; g.add(s);
  };
  const stelle = (name, x, z, ry, schicht) => {
    const f = baueFigur(FIG[name]); f.gruppe.position.set(x, Math.abs(x) > 6 ? 0.16 : 0, z); f.gruppe.rotation.y = ry;
    f.gruppe.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    schichten[schicht].add(f.gruppe); figuren[name + (schicht === 'november' ? 'N' : '')] = f;
    hindernisse.push({ x, z, r: 0.45, aus: nur(schicht) });
  };
  neueSchicht('juni', 511, (sb, g) => {
    hindernisse.push({ ...schlange(sb, { x: -7.2, z: KZ - 2, n: 7, dz: -0.8, seed: 31, frauen: 0.75, hut: 0.4, farben: [0x55504a, 0x5b5348, 0x4a4e58, 0x6b6a5c] }), aus: nur('juni') });
    const r = zufall(61);
    for (let i = 0; i < 6; i++) passant(sb, { x: -5 + r() * 10, z: -8 - r() * 40, ry: r() * 6, kleid: r() < 0.5, hut: r() < 0.5, rock: [0x55504a, 0x5b5348, 0x4a4e58][i % 3] });
    plakat(g, 'BEKANNTMACHUNG', 'Geldumtausch 24.–28. Juni 1948', -PI / 2, 0);
    plakat(g, 'GELDUMTAUSCH', 'Kopfquote 70 Mark', 0, 0);
  });
  neueSchicht('november', 521, (sb, g) => {
    // Andrang vor dem ersten freien Laden am 15.11.1948
    const r = zufall(62);
    for (let i = 0; i < 36; i++) passant(sb, { x: 6.0 + r() * 1.8, z: HZ - 5 + r() * 10, ry: -PI / 2 + (r() - 0.5), kleid: r() < 0.55, hut: r() < 0.6, rock: [0x4b4743, 0x55504a, 0x3f4650, 0x5b5348][i % 4] });
    hindernisse.push({ minX: 5.6, maxX: 8.2, minZ: HZ - 5.4, maxZ: HZ + 5.4, aus: nur('november') });
    for (let i = 0; i < 4; i++) passant(sb, { x: -4 + r() * 8, z: -10 - r() * 30, ry: r() * 6, kleid: r() < 0.5, hut: r() < 0.6, rock: 0x4a4e58 });
    // verstärktes Polizeiaufgebot (belegt: Berliner Zeitung, 16.11.1948); Wagen und Uniformen nachempfunden
    sb.mit({ x: 3.4, z: HZ + 1.5 }, () => {
      sb.quader(1.6, 0.75, 3.9, 0x3b4238, { y: 0.62 }); sb.quader(1.45, 0.62, 1.9, 0x343a32, { y: 1.3, z: 0.35 });
      for (const k of [-0.6, 0.6]) sb.quader(1.35, 0.4, 0.04, FARBEN.glas, { y: 1.33, z: 0.35 + k * 1.58 });
      for (const [x, z] of [[-0.8, 1.25], [0.8, 1.25], [-0.8, -1.25], [0.8, -1.25]]) sb.zylinder(0.33, 0.33, 0.22, 10, 0x1d1a17, { x, y: 0.33, z, rz: PI / 2 });
      sb.quader(1.2, 0.12, 0.2, 0xd9d0bb, { y: 0.55, z: -1.98 });
    });
    hindernisse.push({ minX: 2.5, maxX: 4.3, minZ: HZ - 0.6, maxZ: HZ + 3.6, aus: nur('november') });
    plakat(g, 'ZWEIJAHRPLAN 1949/50', 'Die volkseigenen Betriebe – das Rückgrat des Wirtschaftsplanes', -PI / 2, 0, { groesse: 0.16 });
    plakat(g, 'FREIE LÄDEN', 'Waren ohne Marken', 0, 0);
  });
  stelle('lehmann', -7.4, KZ + 1.6, PI / 2, 'juni');
  stelle('polizist', 5.5, HZ - 3.2, PI / 2 - 0.3, 'november'); stelle('polizist2', 5.4, HZ + 4.2, PI / 2 + 0.3, 'november'); stelle('polizist3', 2.2, HZ + 0.4, PI / 2, 'november');
  // Blaulicht auf dem Wagen: blinkt, solange die Schicht November zu sehen ist
  const blau = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.16, 10), new THREE.MeshBasicMaterial({ color: 0x3a6bff }));
  blau.position.set(3.4, 1.7, HZ + 1.4); schichten.november.add(blau);
  const blauLicht = new THREE.PointLight(0x3a6bff, 0, 7); blauLicht.position.set(3.4, 1.9, HZ + 1.4); schichten.november.add(blauLicht);
  stelle('voigt', 7.4, RZ + 1.6, -PI / 2, 'november');
  stelle('verkaeuferin', 5.7, HZ - 6.6, PI / 2 + 0.5, 'november');

  const setze = (name) => { aktiv = name; for (const s in schichten) schichten[s].visible = s === name; umg.setze(UMGEBUNG_B[name]); };
  setze('juni');

  return {
    szene, sonne: umg.sonne, folgeSonne: umg.folgeSonne, setze, hindernisse, figuren,
    get schicht() { return aktiv; },
    flaechen: [{ minX: -8.1, maxX: 8.1, minZ: -64, maxZ: 10 }],
    grenzen: { minX: -9, maxX: 9, minZ: -68, maxZ: 14 },
    punkte: {
      start: { x: 0, z: 6, ry: PI },
      lehmann: new THREE.Vector3(-7.4, 0, KZ + 1.6), kartenstelle: new THREE.Vector3(-7.4, 0, KZ),
      dwk: new THREE.Vector3(-7.0, 0, DZ), litfass: new THREE.Vector3(LX - 1.0, 0, LZ),
      voigt: new THREE.Vector3(7.4, 0, RZ + 1.6), ho: new THREE.Vector3(5.7, 0, HZ - 6.6),
    },
    leute: () => [],
    update(dt, t, sp) {
      const winter = aktiv === 'november';
      for (const r of rauch) {
        const u = (t * 0.22 + r.phase) % 1;
        r.m.position.set(r.q.x + Math.sin(t + r.phase * 6) * 0.15 + u * 0.5, r.q.y + u * 2.4, r.q.z);
        r.m.scale.setScalar(0.6 + u * 1.6); r.m.material.opacity = 0.4 * (1 - u) * (winter ? 1.2 : 0.8);
      }
      schnee.netz.visible = winter;
      if (winter) schnee.update(dt, t, sp?.kamera, sp?.qualitaet === 'niedrig' ? 0.4 : 1);
      for (const n in figuren) if (figuren[n].gruppe.parent.visible) animiereFigur(figuren[n], dt, 0);
      if (winter) { const an = Math.floor(t * 2.4) % 2 === 0; blau.material.color.setHex(an ? 0x5f8cff : 0x1c2a55); blauLicht.intensity = an ? 2.2 : 0; }
    },
  };
}

// Büro der DWK: Schreibtisch, Aktenregal (Rückblende 1945/46), Wandkalender Juni 1948, Radio (Wochenschau)
export function baueDWK() {
  const BX = 4.6, BZ = 3.8, H = 3.3;
  const r = baueRaum({ bx: BX, bz: BZ, h: H, seed: 531, wand: 0xb8ae98, sockel: 0x6b5a47, sockelH: 0.9, boden: 0x6a5642, decke: 0xd9d1c0, fenster: [-1.6, 1.6], fensterB: 1.2, fensterU: 1.0, fensterO: 2.6, hemi: [0xe6e0d0, 0x5a5046, 1.4], nebel: [0xcfc8b8, 10, 30], hintergrund: 0xb8b2a6 });
  const { b, licht, hind, szene } = r;
  const tuer = r.tuer(-3.0);
  // Schreibtisch mit Akten
  const SX = 0.6, SZ = -1.4;
  b.quader(1.8, 0.06, 0.9, 0x6a5038, { x: SX, y: 0.78, z: SZ });
  for (const [dx, dz] of [[-0.8, -0.38], [0.8, -0.38], [-0.8, 0.38], [0.8, 0.38]]) b.quader(0.06, 0.76, 0.06, FARBEN.braun, { x: SX + dx, y: 0.38, z: SZ + dz });
  for (let i = 0; i < 4; i++) b.quader(0.34, 0.05, 0.25, [0xd9cfae, 0xc9bfa0][i % 2], { x: SX - 0.5 + i * 0.05, y: 0.84 + i * 0.05, z: SZ });
  b.quader(0.5, 0.02, 0.36, 0xe9e4d4, { x: SX + 0.4, y: 0.82, z: SZ, ry: 0.2 });
  hind.push({ minX: SX - 1.0, maxX: SX + 1.0, minZ: SZ - 0.55, maxZ: SZ + 0.55 });
  // Aktenregal an der Westwand
  const AX = -BX + 0.3, AZ = -0.6;
  b.quader(0.5, 2.2, 2.6, 0x5b4231, { x: AX, y: 1.1, z: AZ });
  for (let e = 0; e < 4; e++) for (let i = 0; i < 9; i++) b.quader(0.32, 0.38, 0.09, [0x8a6a4a, 0x6b5a47, 0x9a8466][(i + e) % 3], { x: AX + 0.05, y: 0.35 + e * 0.52, z: AZ - 1.1 + i * 0.27 });
  hind.push({ minX: -BX, maxX: AX + 0.4, minZ: AZ - 1.4, maxZ: AZ + 1.4 });
  // Wandkalender Juni 1948 an der Nordwand
  const kal = schild('JUNI 1948', { breite: 0.9, hoehe: 0.9, grund: '#f1ece0', farbe: '#2b2520', rand: '#8f3f2c', groesse: 0.18, zeile2: '20. · 23. · 24.–28. · 30.' });
  kal.position.set(-1.8, 1.8, -BZ + 0.06); szene.add(kal);
  // Radio auf einem Schränkchen an der Ostwand
  const RX = BX - 0.4, RZ = -1.0;
  b.quader(0.5, 0.8, 0.8, 0x5b4231, { x: RX, y: 0.4, z: RZ });
  b.quader(0.36, 0.3, 0.5, 0x3a2a1e, { x: RX, y: 0.95, z: RZ }); b.quader(0.02, 0.18, 0.3, 0xd9c48a, { x: RX - 0.19, y: 0.96, z: RZ });
  hind.push({ minX: RX - 0.35, maxX: BX, minZ: RZ - 0.5, maxZ: RZ + 0.5 });
  const s = schild('Hauptverwaltung Wirtschaftsplanung', { breite: 2.6, hoehe: 0.24, grund: '#d9cfae', farbe: '#2b2520', rand: null, schrift: 'Source Serif 4', groesse: 0.66 });
  s.position.set(1.4, 2.6, -BZ + 0.06); szene.add(s);
  licht.zylinder(0.16, 0.2, 0.22, 8, 0xf2d9a0, { x: SX, y: H - 0.5, z: SZ });
  r.schliesse();
  return {
    szene, get sonne() { return r.sonne; }, flaeche: r.flaeche, hindernisse: hind, grenzen: r.grenzen, figuren: {},
    punkte: {
      eintritt: { x: tuer.x, z: tuer.z }, tuer,
      schreibtisch: new THREE.Vector3(SX, 0, SZ + 1.0), regal: new THREE.Vector3(AX + 1.0, 0, AZ),
      kalender: new THREE.Vector3(-1.8, 0, -BZ + 0.9), radio: new THREE.Vector3(RX - 0.8, 0, RZ),
    },
    update() {},
  };
}
