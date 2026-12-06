// Kapitel II, Teil b) „Drei Wege 1948“ – Weg SBZ: Berlin 1948, Spielfigur Bruno Leuschner.
// Stufe 1 (Testversion): Platzhalter-Stationen im Hörsaal. Inhalte, Szene Berlin und Musik folgen in Stufe 2
// nach claude/bauanleitung-drei-wege-1948.md, Abschnitt 3.

export function stationenSBZ(k) {
  const { ui, daten, szenen } = k;
  const H = szenen.hoersaal.punkte;
  const JAHR = new Date().getFullYear();
  const platz = (id) => async () => {
    const p = daten.platzhalterSBZ[id];
    await ui.karte({ titel: p.titel, marke: 'vereinfachung', text: p.text, knopf: 'Weiter' });
  };
  const ORT = [H.leinwand, H.tafel, H.leinwand, H.tafel, H.leinwand];
  return ['s1', 's2', 's3', 's4', 's5'].map((id, i) => ({
    id,
    schritte: [
      {
        szene: 'hoersaal', pos: ORT[i], text: daten.platzhalterSBZ[id].knopf, tu: async () => {
          await platz(id)();
          if (id === 's5') {
            k.fund('f_teilb');
            await k.reise(1948, JAHR, 'Berlin · heute', 'hoersaal');
            await k.sag('e_start');
          }
        },
      },
    ],
  }));
}
