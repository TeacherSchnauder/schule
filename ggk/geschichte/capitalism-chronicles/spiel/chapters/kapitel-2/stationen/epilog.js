// Kapitel II – Epilog im Hörsaal: Bilanz der drei Prognosen, „Wer hat's gesagt?“ mit Plumpes Fazit, Kritiker, neue Tipps, Notizen.
import { el, esc } from '../../../ui/oberflaeche.js';
import { werSagt } from '../../../ui/einspruch.js';
import { neueTipps } from './kapsel.js';

function bilanz(ui, liste) {
  return new Promise((fertig) => {
    const f = ui.fenster({ titel: 'Bilanz: drei Prognosen, 1845 bis 1957', klasse: 'breit', beiSchliessen: (w) => fertig(w === true) });
    let i = 0;
    const weiter = el('button', 'knopf', 'Nächste Prognose');
    f.fuss.append(weiter);
    const zeige = () => {
      const p = liste[i];
      f.inhalt.insertAdjacentHTML('beforeend', `<h3 class="zw">${esc(p.titel)}</h3><div class="bilanz">
        <div><b>Befund ${ui.markeHtml('tatsache')}</b>${esc(p.befund)}</div>
        <div><b>Gegenbefund ${ui.markeHtml('tatsache')}</b>${esc(p.gegenbefund)}</div>
        <div><b>Kontroverse ${ui.markeHtml('kontroverse')}</b>${esc(p.kontroverse)}</div></div>`);
      f.inhalt.lastElementChild.scrollIntoView({ block: 'nearest' });
      if (i === liste.length - 1) weiter.textContent = 'Weiter';
    };
    weiter.addEventListener('click', () => { if (i < liste.length - 1) { i++; zeige(); } else f.schliessen(true); });
    zeige();
  });
}

function schluss(k) {
  const { ui, daten, st } = k;
  return new Promise((fertig) => {
    const f = ui.fenster({ titel: 'Ende von Kapitel II', schliessbar: false, beiSchliessen: () => fertig() });
    f.inhalt.innerHTML = `<p>${st().weg === 'sbz' ? 'Ihr habt das Gutachten gehört: 85 Jahre Lancashire mit Werner Plumpe. Das Jahr 1948 habt ihr in Berlin mit der Deutschen Wirtschaftskommission erlebt, eure Partnerin oder euer Partner in Frankfurt mit der Freiburger Schule.' : st().partner ? 'Ihr habt das Gutachten gehört: 85 Jahre Lancashire mit Werner Plumpe und das Jahr 1948 in Frankfurt mit der Freiburger Schule. Eure Partnerin oder euer Partner war in Berlin.' : 'Ihr habt das Gutachten gehört: 85 Jahre Lancashire mit Werner Plumpe und das Jahr 1948 mit der Freiburger Schule.'}</p>
      <div class="tabelle"><table><thead><tr><th>Prognose</th><th>Tipp 1845</th><th>Tipp heute</th></tr></thead><tbody>
      ${daten.kapsel.prognosen.map((p) => `<tr><td>${esc(p.titel)}</td><td>${esc(k.tippText(st().tippsKapitel1?.[p.id]))}</td><td>${esc(k.tippText(st().tippsNeu?.[p.id]))}</td></tr>`).join('')}</tbody></table></div>
      <p><b>Sichert jetzt eure Ergebnisse:</b> Übertragt eure Tipps und die wichtigsten Notizen auf das Arbeitsblatt. Mit „Notizen kopieren“ könnt ihr sie zusätzlich digital sichern, zum Beispiel für ein anderes Gerät.</p>
      <p>Das Tribunal (Kapitel III) beginnt ihr in der nächsten Stunde gemeinsam.</p>`;
    const kopieren = el('button', 'knopf', 'Notizen kopieren');
    kopieren.addEventListener('click', () => ui.kopiere(ui.notizenText(), kopieren));
    const ok = el('button', 'knopf still', 'Schließen');
    ok.addEventListener('click', () => f.schliessen());
    const links = el('div', 'links'); links.append(ok);
    f.fuss.append(links, kopieren);
  });
}

export function stationEpilog(k) {
  const { ui, daten, st, szenen, spiel } = k;
  const H = szenen.hoersaal.punkte;
  return {
    id: 'e',
    schritte: [
      {
        szene: 'hoersaal', pos: H.tafel, text: 'Die Bilanz ansehen', tu: async () => {
          // Drei Wege 1948: zuerst Steckbrief sichern und mit dem Partner tauschen
          if (!await k.steckbriefRunde()) return false;
          if (!await bilanz(ui, daten.bilanz)) return false;
        },
      },
      {
        szene: 'hoersaal', pos: H.imhof, text: 'Mit Dr. Imhof sprechen', tu: async () => {
          await k.sag('e_plumpe');
          st().werSagt = await werSagt(ui, daten.wersagt); spiel.sichere();
          await k.zeige('d_hayek'); await k.zeige('d_abelshauser');
          await k.sag('e_kritik'); await k.zeige('d_kritiker');
        },
      },
      {
        szene: 'hoersaal', pos: H.pult, text: 'Neue Tipps abgeben', tu: async () => {
          const t = await neueTipps(k);
          if (!t) return false;
          st().tippsNeu = t;
          st().notizen.tipps_neu = daten.kapsel.prognosen.map((p) => `${p.titel} 1845: ${k.tippText(st().tippsKapitel1?.[p.id])} → heute: ${k.tippText(t[p.id])}`).join('\n');
          k.zeigeHoersaal();
          await k.sag('e_ende');
          await schluss(k);
        },
      },
    ],
  };
}
