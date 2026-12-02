// Kapitel II – Lagerhaus an der Themse, London, Januar 1933. Nachempfunden: Butterkisten aus Neuseeland,
// Fässer aus Dänemark und der Schalter einer Bankzweigstelle. Ort, Bank und Personen sind erfunden.
import * as THREE from 'three';
import { FARBEN, schild } from '../../engine/bausteine.js';
import { baueRaum } from '../../engine/raum.js';
import { baueFigur, animiereFigur } from '../../engine/figur.js';
import { FIG } from './figuren.js';

export function baueLondon() {
  const BX = 6.2, BZ = 4.2, H = 3.8;
  const r = baueRaum({ bx: BX, bz: BZ, h: H, seed: 401, wand: FARBEN.ziegel, sockel: FARBEN.ziegelDunkel, sockelH: 1.2, boden: 0x6e5a44, decke: 0x3a2f26, fenster: [-3.2, 3.2], fensterB: 1.6, fensterU: 1.4, fensterO: 3.1, hemi: [0xdfe3e2, 0x4a4038, 1.45], nebel: [0x7f8a8c, 14, 44], hintergrund: 0x5b6466 });
  const { b, licht, hind, szene } = r;
  const tuer = r.tuer(0);

  // Ladetor zur Themse an der Nordwand (grau-grünes Licht wie an einem Wintertag am Fluss)
  b.quader(2.6, 2.9, 0.1, 0x3d4a45, { x: 0, y: 1.45, z: -BZ + 0.05 });
  licht.flaeche(2.3, 2.6, 0xb8c4c0, { x: 0, y: 1.35, z: -BZ + 0.11 });
  b.quader(0.12, 2.9, 0.16, FARBEN.eisen, { x: -1.3, y: 1.45, z: -BZ + 0.1 }); b.quader(0.12, 2.9, 0.16, FARBEN.eisen, { x: 1.3, y: 1.45, z: -BZ + 0.1 });
  b.quader(2.8, 0.14, 0.16, FARBEN.eisen, { x: 0, y: 2.95, z: -BZ + 0.1 });
  // Flaschenzug über dem Tor
  b.quader(0.1, 0.9, 0.1, FARBEN.eisen, { x: 0, y: 3.35, z: -BZ + 0.45 }); b.zylinder(0.012, 0.012, 1.6, 4, 0x8a7a5a, { x: 0.05, y: 2.0, z: -BZ + 0.5 });
  b.quader(0.3, 0.16, 0.2, FARBEN.eisen, { x: 0.05, y: 1.15, z: -BZ + 0.5 });

  // Westseite: Kisten mit neuseeländischer Butter (hellere Holzkisten, gestapelt)
  const NX = -4.3, NZ = -2.4;
  for (let reihe = 0; reihe < 3; reihe++) for (let i = 0; i < 4; i++) for (let e = 0; e < 4 - (reihe === 2 ? 1 : 0); e++) {
    b.quader(0.5, 0.36, 0.38, [0xc9a874, 0xbf9d68, 0xd1b383][(i + e + reihe) % 3], { x: NX - 0.8 + i * 0.52, y: 0.18 + e * 0.37, z: NZ + reihe * 0.4, streu: 0.05 });
  }
  hind.push({ minX: NX - 1.1, maxX: NX + 1.35, minZ: NZ - 0.25, maxZ: NZ + 1.0 });
  // ein paar lose Kisten am Gang
  for (const [x, z, ry] of [[-2.4, -0.6, 0.2], [-2.0, -0.2, -0.3]]) b.quader(0.5, 0.36, 0.38, 0xc9a874, { x, y: 0.18, z, ry });
  hind.push({ x: -2.2, z: -0.4, r: 0.55 });

  // Ostseite: Fässer mit dänischer Butter
  const DX = 4.3, DZ = -2.4;
  for (let reihe = 0; reihe < 2; reihe++) for (let i = 0; i < 4; i++) {
    const x = DX - 0.9 + i * 0.6, z = DZ + reihe * 0.62;
    b.zylinder(0.27, 0.27, 0.62, 10, 0xa98455, { x, y: 0.31, z });
    b.zylinder(0.285, 0.285, 0.05, 10, FARBEN.eisen, { x, y: 0.12, z }); b.zylinder(0.285, 0.285, 0.05, 10, FARBEN.eisen, { x, y: 0.5, z });
    if ((i + reihe) % 2 === 0) { b.zylinder(0.27, 0.27, 0.62, 10, 0xb18d5c, { x, y: 0.94, z }); b.zylinder(0.285, 0.285, 0.05, 10, FARBEN.eisen, { x, y: 1.13, z }); }
  }
  hind.push({ minX: DX - 1.25, maxX: DX + 1.25, minZ: DZ - 0.35, maxZ: DZ + 0.95 });

  // Schilder über den Stapeln
  const setzeSchild = (text, x, z, breite) => {
    const s = schild(text, { breite, hoehe: 0.32, grund: '#2b2622', farbe: '#e2c98f', rand: '#8a6a3a', schrift: 'Source Serif 4', groesse: 0.62 });
    s.position.set(x, 2.55, z); szene.add(s);
  };
  setzeSchild('NEW ZEALAND BUTTER', NX + 0.1, -BZ + 0.08, 2.4);
  setzeSchild('DANISH BUTTER', DX, -BZ + 0.08, 2.0);

  // Bankschalter an der Westwand, vorn: Theke mit Gitter, Tafel mit den Kursen
  const BKX = -BX + 0.55, BKZ = 1.6;
  b.quader(0.8, 1.05, 2.2, 0x5b3a26, { x: BKX, y: 0.525, z: BKZ });
  b.quader(0.9, 0.06, 2.3, 0x7a5a3c, { x: BKX, y: 1.08, z: BKZ });
  for (let i = 0; i < 9; i++) b.zylinder(0.012, 0.012, 0.8, 4, FARBEN.messing, { x: BKX + 0.2, y: 1.5, z: BKZ - 1.0 + i * 0.25 });
  b.quader(0.04, 0.05, 2.1, FARBEN.messing, { x: BKX + 0.2, y: 1.9, z: BKZ });
  hind.push({ minX: -BX, maxX: BKX + 0.5, minZ: BKZ - 1.2, maxZ: BKZ + 1.2 });
  // Kurstafel
  b.quader(0.06, 1.1, 1.6, 0x2b2622, { x: -BX + 0.05, y: 2.45, z: BKZ });
  const tafel = schild('EXCHANGE', { breite: 1.5, hoehe: 0.34, grund: '#2b2622', farbe: '#e2c98f', rand: null, schrift: 'Abril Fatface', groesse: 0.7 });
  tafel.position.set(-BX + 0.1, 2.82, BKZ); tafel.rotation.y = Math.PI / 2; szene.add(tafel);
  for (let i = 0; i < 3; i++) licht.quader(0.02, 0.06, 1.2, 0xe9e4d4, { x: -BX + 0.09, y: 2.5 - i * 0.22, z: BKZ });

  // Laternen
  for (const x of [-3, 0, 3]) { b.zylinder(0.01, 0.01, 0.5, 4, FARBEN.eisen, { x, y: H - 0.25, z: 0.5 }); licht.zylinder(0.13, 0.17, 0.22, 8, 0xf2d9a0, { x, y: H - 0.62, z: 0.5 }); }
  // Waage und Kontortisch des Lagerverwalters (Mitte)
  b.quader(1.4, 0.06, 0.7, 0x7a5a3c, { x: 1.2, y: 0.8, z: 0.6 });
  for (const [sx, sz] of [[-0.62, -0.28], [0.62, -0.28], [-0.62, 0.28], [0.62, 0.28]]) b.quader(0.06, 0.78, 0.06, FARBEN.braun, { x: 1.2 + sx, y: 0.39, z: 0.6 + sz });
  b.quader(0.5, 0.02, 0.36, 0xe9e4d4, { x: 1.0, y: 0.84, z: 0.6, ry: 0.15 });
  b.quader(0.36, 0.12, 0.3, FARBEN.eisen, { x: 1.6, y: 0.89, z: 0.6 }); b.zylinder(0.12, 0.12, 0.02, 10, FARBEN.messing, { x: 1.6, y: 1.0, z: 0.6 });
  hind.push({ minX: 0.45, maxX: 1.95, minZ: 0.2, maxZ: 1.0 });
  r.schliesse();

  const figuren = {};
  const stelle = (name, x, z, ry) => { const f = baueFigur(FIG[name]); f.gruppe.position.set(x, 0, z); f.gruppe.rotation.y = ry; f.gruppe.traverse((o) => { if (o.isMesh) o.castShadow = true; }); szene.add(f.gruppe); figuren[name] = f; hind.push({ x, z, r: 0.45 }); };
  stelle('harris', -2.9, -0.9, 0.5);
  stelle('jensen', 3.2, -0.9, -0.5);
  stelle('kassierer', -BX + 0.3, BKZ, Math.PI / 2);
  return {
    szene, get sonne() { return r.sonne; }, flaeche: r.flaeche, hindernisse: hind, grenzen: r.grenzen, figuren,
    punkte: {
      eintritt: { x: tuer.x, z: tuer.z }, tuer,
      harris: new THREE.Vector3(-2.9, 0, -0.9), jensen: new THREE.Vector3(3.2, 0, -0.9),
      schalter: new THREE.Vector3(BKX + 1.0, 0, BKZ), lager: new THREE.Vector3(0, 0, -2.4),
    },
    update(dt) { for (const n in figuren) animiereFigur(figuren[n], dt, 0); },
  };
}
