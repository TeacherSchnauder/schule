// Prüfwert für das Lehrkraft-Passwort. Das ist NICHT das Passwort, sondern nur ein Prüfwert (PBKDF2-SHA-256 mit Salz).
// Das Passwort selbst steht nirgends im Spiel, nur im Lehrerbegleitmaterial. Neu erzeugen mit dem Offline-Werkzeug
// „Lehrer-Passwort-Pruefwert.html“ (liegt nicht im Repository) und diese Datei ersetzen.
export const LEHRER = {
  salz: 'a260168461e771c85cb2622e454089d9',
  iterationen: 600000,
  pruefwert: 'f9d53fae0aa8844493241a707940fa8eed2f9aa24d8f6ceade783c2cf1fdbf17',
};
