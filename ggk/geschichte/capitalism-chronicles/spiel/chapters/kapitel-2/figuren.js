// Kapitel II – Figuren. Historische Personen sind nicht nach Fotos gestaltet: Alter, Statur und Kleidung der Zeit genügen; Erhard trägt dazu wenige Erkennungsmerkmale (Statur, rundes Gesicht, Zigarre).
export const FIG = {
  // Spielfigur Teil a): Lena, in der Kleidung der jeweiligen Zeit
  lena: { groesse: 1.68, breite: 0.9, rock: 0x3f525b, rockLang: false, hose: 0x33445a, hemd: 0xe6dcc6, halstuch: 0xb98a45, haar: 0x5b3a26, zopf: true, seed: 71 },
  lena1863: { groesse: 1.68, breite: 0.9, rock: 0x5a5048, kleid: 0x4d4a52, tuch: 0x8a6e52, haar: 0x5b3a26, seed: 72 },
  lena1910: { groesse: 1.68, breite: 0.9, rock: 0xd9d0bb, kleid: 0x3f4a5a, haar: 0x5b3a26, hut: 'strohhut', kleidKurz: 0.08, seed: 73 },
  lena1930: { groesse: 1.68, breite: 0.9, rock: 0x6b5a47, kleid: 0x6b5a47, haar: 0x5b3a26, hut: 'glocke', kleidKurz: 0.34, seed: 74 },
  // Spielfigur Teil b)
  miksch: { groesse: 1.76, breite: 0.98, rock: 0x5a5a58, hose: 0x4a4a48, weste: 0x4a4a48, hemd: 0xe6e0d0, halstuch: 0x3a2f2a, haar: 0x3a2c22, hut: 'filzhut', brille: true, seed: 75 },
  // Weg SBZ (Drei Wege 1948): Bruno Leuschner, Planer der Deutschen Wirtschaftskommission
  // Weg SBZ, erfunden: Frau Lehmann (Kartenstelle), Herr Voigt (Redakteur der Neuen Zeit), Verkäuferin im HO-Laden
  lehmann: { groesse: 1.62, breite: 0.94, rock: 0x6b6458, kleid: 0x5b5a50, tuch: 0x7a6a56, haar: 0x4a3a2c, kleidKurz: 0.3, seed: 94 },
  voigt: { groesse: 1.78, breite: 0.95, rock: 0x3f4650, rockLang: true, hose: 0x3a3a38, hemd: 0xe6e0d0, krawatte: 0x2b3440, haar: 0x6b5a47, hut: 'filzhut', brille: true, seed: 95 },
  polizist: { groesse: 1.8, breite: 0.98, rock: 0x2c3546, rockLang: true, hose: 0x2c3546, hut: 'kappe', hutFarbe: 0x232a38, haar: 0x4a3a2c, seed: 97 },
  polizist2: { groesse: 1.76, breite: 1.0, rock: 0x2c3546, rockLang: true, hose: 0x2c3546, hut: 'kappe', hutFarbe: 0x232a38, haar: 0x6b5a47, seed: 98 },
  polizist3: { groesse: 1.82, breite: 0.96, rock: 0x2c3546, rockLang: true, hose: 0x2c3546, hut: 'kappe', hutFarbe: 0x232a38, haar: 0x2e241c, seed: 99 },
  verkaeuferin: { groesse: 1.64, breite: 0.92, rock: 0x4a4e58, kleid: 0x4a4e58, schuerze: 0xe4ddcc, haar: 0x2e241c, kleidKurz: 0.28, seed: 96 },
  leuschner: { groesse: 1.74, breite: 0.96, rock: 0x4a4438, rockLang: false, hose: 0x3e3a34, hemd: 0xe4ddcc, krawatte: 0x5a2e2a, haar: 0x2e241c, seed: 93 },
  // Hörsaal
  imhof: { groesse: 1.7, breite: 0.92, rock: 0x2f3a4a, rockLang: false, hose: 0x2a2c30, hemd: 0xe9e4d8, halstuch: 0xe9e4d8, haar: 0xa9a39a, brille: true, seed: 76 },
  // Lancashire
  edward: { groesse: 1.76, breite: 1.08, rock: 0x2b2a2c, hose: 0x33312f, weste: 0x5b4231, haar: 0x4a3a2c, bart: 'voll', hut: 'zylinder', seed: 77 },
  arthur: { groesse: 1.78, breite: 1.04, rock: 0x8a8068, rockLang: false, hose: 0x6b6452, weste: 0xb08d48, haar: 0x5b4231, bart: 'backen', hut: 'melone', seed: 78 },
  arthurAlt: { groesse: 1.75, breite: 1.1, rock: 0x2f2e30, rockLang: false, hose: 0x2f2e30, weste: 0x3a3836, haar: 0xa9a39a, bart: 'backenGrau', hut: 'filzhut', seed: 79 },
  maryAlt: { groesse: 1.58, breite: 0.92, rock: 0x5a5c5e, kleid: 0x4a4e52, schuerze: 0xb9ad94, tuch: 0x8a7a68, haar: 0xa9a39a, holzschuhe: true, seed: 80 },
  annie: { groesse: 1.63, breite: 0.9, rock: 0xd9d0bb, kleid: 0x4f5a4a, schuerze: 0xd8cfb8, tuch: 0xa58e63, haar: 0x5b4231, holzschuhe: true, seed: 81 },
  jack: { groesse: 1.74, breite: 0.95, rock: 0x4b4743, rockLang: false, hose: 0x3a3836, weste: 0x55504a, haar: 0x3a2c22, hut: 'kappe', seed: 82 },
  // London 1933 (erfunden): Vertreter neuseeländischer und dänischer Molkereien, Kassierer der Bankzweigstelle
  harris: { groesse: 1.78, breite: 1.0, rock: 0x4a4e48, rockLang: true, hose: 0x3a3c38, weste: 0x5a5c54, haar: 0x8b6a4c, hut: 'filzhut', krawatte: 0x3a4a5a, seed: 91 },
  jensen: { groesse: 1.7, breite: 0.94, rock: 0x3f4a5a, kleid: 0x3f4a5a, haar: 0xc9a86a, hut: 'glocke', kleidKurz: 0.3, kragen: 0xe6dcc6, seed: 92 },
  kassierer: { groesse: 1.72, breite: 0.96, rock: 0x2b2a2c, rockLang: false, hose: 0x2b2a2c, weste: 0x3a3836, hemd: 0xe9e4d8, haar: 0x3a2c22, brille: true, krawatte: 0x2a2a30, seed: 93 },
  // Frankfurt 1948
  eucken: { groesse: 1.8, breite: 0.98, rock: 0x3a3836, hose: 0x33312f, weste: 0x4a4540, haar: 0xa9a39a, brille: true, seed: 83 },
  // Erhard um 1948/49: kräftig und rund, zurückgekämmtes dunkles Haar, dunkler Anzug mit Weste und Krawatte, Zigarre
  erhard: { groesse: 1.74, breite: 1.12, dicke: 1.38, rock: 0x3c3c46, rockLang: false, hose: 0x34343c, weste: 0x4a4a54, haar: 0x4a3a2c, gesicht: 'rund', haarSchnitt: 'zurueck', zigarre: true, krawatte: 0x5a2a2a, einstecktuch: 0xe8e4da, seed: 84 },
  armack: { groesse: 1.76, breite: 1.0, rock: 0x4b4743, rockLang: false, hose: 0x3a3836, weste: 0x55504a, haar: 0x5b4231, brille: true, seed: 85 },
  brenner: { groesse: 1.63, breite: 0.92, rock: 0x6b5a47, kleid: 0x54504a, haar: 0x6a4a2e, kleidKurz: 0.3, kragen: 0xe6dcc6, seed: 86 },
  kramer: { groesse: 1.66, breite: 0.92, rock: 0x4a4e58, kleid: 0x4a4e58, tuch: 0x8f3f2c, haar: 0x3a2c22, kleidKurz: 0.3, seed: 87 },
  weber: { groesse: 1.6, breite: 0.95, rock: 0x7a7468, kleid: 0x6b6a5c, schuerze: 0xa9a08c, tuch: 0x9a8e78, haar: 0x5b4231, kleidKurz: 0.28, seed: 88 },
  haendler: { groesse: 1.75, breite: 1.0, rock: 0x3a2f28, hose: 0x33312f, haar: 0x2a2420, hut: 'kappe', seed: 89 },
  schuster: { groesse: 1.7, breite: 1.0, rock: 0x8a8068, rockLang: false, hose: 0x4b4743, weste: 0x6b5a47, haar: 0x8b7a66, bart: 'backenGrau', seed: 90 },
};
