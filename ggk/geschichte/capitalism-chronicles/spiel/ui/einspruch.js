// Spielelemente rund um den Gutachter Werner Plumpe (Kapitel II)
// einspruch(): Der Gutachter erhebt Einspruch, die Schüler antworten mit einer von vier Antworten.
//   Es gibt keine richtige Lösung; jede Antwort bekommt eine Rückmeldung mit Beleg. Ergebnis: Text der Antwort.
// werSagt(): Zuordnungsspiel „Wer hat's gesagt?“ – kurze Aussagen Marx/Engels, Plumpe oder Eucken zuordnen.
//   Ergebnis: { richtig, von }.
import { el, esc } from './oberflaeche.js';

export function einspruch(ui, def) {
  return new Promise((fertig) => {
    let antwort = null;
    const kopf = el('div', 'einspruch-stempel', 'Einspruch!');
    const f = ui.fenster({ titel: def.titel, klasse: 'einspruch', schliessbar: false, kopf, beiSchliessen: () => fertig(antwort) });
    f.inhalt.append(
      el('p', 'klein vorspann', esc(def.vorspann)),
      el('blockquote', 'einwand', `<span class="wer">${esc(def.wer)}</span>${esc(def.frage)}`),
      el('p', 'quelle', esc(def.quelle)),
      el('p', 'auftrag', esc(def.auftrag)),
    );
    const reihe = el('div', 'optionen');
    const ok = el('button', 'knopf', 'Antworten'); ok.disabled = true;
    let wahl = null;
    for (const o of def.optionen) {
      const b = el('button', 'option', esc(o.text)); b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => {
        wahl = o;
        for (const x of reihe.children) { const an = x === b; x.classList.toggle('gewaehlt', an); x.setAttribute('aria-pressed', String(an)); }
        ok.disabled = false;
      });
      reihe.append(b);
    }
    f.inhalt.append(reihe);
    f.fuss.append(ok);
    ok.addEventListener('click', () => {
      if (!wahl) return;
      antwort = wahl.text;
      f.inhalt.innerHTML = '';
      f.inhalt.append(
        el('blockquote', 'einwand klein', `<span class="wer">${esc(def.wer)}</span>${esc(def.frage)}`),
        el('div', 'vh eigen antwort', `<small>Eure Antwort als ${esc(def.als || 'Miksch')}</small><b>${esc(wahl.text)}</b>`),
        el('div', 'rueckmeldung', wahl.rueck.split('\n').map((t) => `<p>${esc(t)}</p>`).join('')),
        el('p', 'klein', esc(def.abschluss)),
      );
      if (wahl.quelle) f.inhalt.append(el('p', 'quelle', 'Belege: ' + esc(wahl.quelle)));
      f.inhalt.scrollTop = 0;
      f.fuss.innerHTML = '';
      const weiter = el('button', 'knopf', 'Ins Protokoll');
      weiter.addEventListener('click', () => f.schliessen());
      f.fuss.append(weiter);
      if (!ui.touch) weiter.focus();
    });
  });
}

export function werSagt(ui, def) {
  return new Promise((fertig) => {
    let i = 0, richtig = 0;
    const f = ui.fenster({ titel: def.titel, klasse: 'wersagt', schliessbar: false, beiSchliessen: () => fertig({ richtig, von: def.aussagen.length }) });
    const name = (id) => def.personen.find((p) => p.id === id)?.name || id;
    const zeige = () => {
      const a = def.aussagen[i];
      f.inhalt.innerHTML = '';
      f.fuss.innerHTML = '';
      const punkte = el('div', 'schritte', def.aussagen.map((_, n) => `<i class="${n < i ? 'fertig' : n === i ? 'jetzt' : ''}"></i>`).join(''));
      f.inhalt.append(punkte);
      if (i === 0) f.inhalt.append(el('p', 'klein vorspann', esc(def.vorspann)));
      f.inhalt.append(el('blockquote', 'aussage', esc(a.text)), el('p', 'auftrag', 'Wer hat das gesagt?'));
      const reihe = el('div', 'personen');
      for (const p of def.personen) {
        const b = el('button', 'option person', `<b>${esc(p.name)}</b><small>${esc(p.info)}</small>`);
        b.addEventListener('click', () => {
          const treffer = p.id === a.wer;
          if (treffer) richtig++;
          for (const x of reihe.children) x.disabled = true;
          b.classList.add(treffer ? 'richtig' : 'falsch');
          if (!treffer) reihe.children[def.personen.findIndex((q) => q.id === a.wer)].classList.add('richtig');
          f.inhalt.append(el('div', 'rueckmeldung', `<p><b>${treffer ? 'Richtig.' : `Nicht ganz. Das war: ${esc(name(a.wer))}.`}</b></p>${a.rueck.split('\n').map((t) => `<p>${esc(t)}</p>`).join('')}`),
            el('p', 'quelle', 'Quelle: ' + esc(a.quelle)));
          if (a.kurz) { f.inhalt.insertAdjacentHTML('beforeend', ui.kurzBoxen(a.kurz)); f.inhalt.querySelectorAll('details.kurz').forEach((x) => { x.open = true; }); }
          const weiter = el('button', 'knopf', i < def.aussagen.length - 1 ? 'Nächste Aussage' : 'Auswertung');
          weiter.addEventListener('click', () => { i++; if (i < def.aussagen.length) zeige(); else fazit(); });
          f.fuss.append(weiter);
          if (!ui.touch) weiter.focus();
        });
        reihe.append(b);
      }
      f.inhalt.append(reihe);
      f.inhalt.scrollTop = 0;
    };
    const fazit = () => {
      const z = def.fazit;
      f.inhalt.innerHTML = '';
      f.fuss.innerHTML = '';
      f.inhalt.append(
        el('p', 'auftrag', `Ihr habt ${richtig} von ${def.aussagen.length} Aussagen richtig zugeordnet.`),
        el('h3', '', esc(z.titel)),
        el('p', '', esc(z.vorspann)),
        el('ol', 'bausteine', z.bausteine.map((b) => `<li><b>${esc(b.name)}:</b> ${esc(b.text)}</li>`).join('')),
        el('p', '', esc(z.schluss)),
        el('p', 'quelle', esc(z.quelle)),
        el('p', 'einordnung', esc(z.einordnung)),
      );
      f.inhalt.scrollTop = 0;
      const ok = el('button', 'knopf', 'Weiter');
      ok.addEventListener('click', () => f.schliessen());
      f.fuss.append(ok);
      if (!ui.touch) ok.focus();
    };
    zeige();
  });
}
