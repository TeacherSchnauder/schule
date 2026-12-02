// Kapitel II, Teil a): Rechnen mit Mary (A1, 1860/1863) und Jack (A3, 1930).
// Mary: Lohntüten zählen (geprüft) → Wohin geht das Geld 1860 → 1863 leere Tüten → Marktstand mit 10 s → Auswertung.
// Jack: Wochenbudget mit Miete, Sorten (Substitution) → Denkpause → Wie viele Körbe passen in den Lohn? (Vorhersage ohne Wertung).
// Der Fortschritt liegt in st().mary und st().jack; abgebrochene Schritte beginnen beim nächsten Gespräch an derselben Stelle.
import { esc } from '../../../ui/oberflaeche.js';
import { geld } from '../../../ui/haushaltsbuch.js';
import { lohntueten, marktstand, infoFenster, geldBalkenHtml, kernkorbHtml, kurzHtml, korbHtml, kaufText, muenzenHtml, reihenfolgeFestlegen, wareSvg } from '../../../ui/korb.js';

const quelle = (t) => `<p class="quelle">${esc(t)}</p>`;
const prozent = (x) => `${Math.round(x * 100)} %`;
const korbPreis = (korb, preis) => korb.gueter.reduce((a, g) => a + g.n * g[preis], 0);

export async function maryRechnet(k) {
  const { ui, daten, st, spiel } = k;
  const m = daten.mary, korb = daten.korb, kurz = daten.kurz;
  const a = (st().mary ??= {});
  const einkommen = m.lohn.tueten.reduce((s, t) => s + t.d, 0);
  const korb1859 = korbPreis(korb, 'p1859');
  const miete = daten.haushaltsbuch.seiten.find((s) => s.jahr === 1860).werte.miete;

  if (!a.lohn) {
    const r = await lohntueten(ui, m.lohn, kurz);
    if (!r) return false;
    a.lohn = r; spiel.sichere();
  }
  if (!a.geld1860) {
    await infoFenster(ui, {
      titel: m.geld1860.titel, marke: 'modell', knopf: 'Drei Jahre später: 1863',
      html: `<p>${esc(m.geld1860.text)}</p>`
        + geldBalkenHtml('1860', einkommen, [
          { name: 'Miete', d: miete, art: 'miete' },
          { name: 'Kernkorb', d: korb1859, art: 'korb' },
          { name: 'Bleibt für alles andere', d: einkommen - miete - korb1859, art: 'rest' },
        ])
        + kernkorbHtml(korb, { preise: 'p1859' })
        + `<div class="kurz-reihe">${kurzHtml(kurz, ['kernkorb', 'anteil'])}</div>` + quelle(m.geld1860.quelle),
    });
    a.geld1860 = true; spiel.sichere();
  }
  if (!a.not) {
    const leer = m.lohn.tueten.map((t) => `<div class="tuete leer-tuete"><span class="tuete-kopf">Lohntüte</span><b>${esc(t.wer)}</b><small>${esc(t.beruf)}</small><span class="tuete-betrag">0</span><small>Spinnerei steht still</small></div>`).join('');
    const hilfe = `<div class="haushaltskasse"><small>Unterstützung</small><b>${geld(m.not.hilfe)}</b>${muenzenHtml(m.not.hilfe)}<small>vom Hilfskomitee</small></div>`;
    await infoFenster(ui, { titel: m.not.titel, marke: 'tatsache', html: `<p>${esc(m.not.text)}</p><div class="tueten">${leer}${hilfe}</div>` + quelle(m.not.quelle) });
    a.not = true; spiel.sichere();
    await k.sag('a1_markt');
  }
  if (!a.kauf) {
    const r = await marktstand(ui, { ...m.markt, marke: 'modell', gueter: korb.gueter, preis: 'p1859', ref: 'p1859', kurz, kurzIds: ['kernkorb'], quelle: korb.quelle1859 });
    if (!r) return false;
    a.kauf = r;
    const t = kaufText(korb.gueter, r.kauf);
    st().notizen.a1_einkauf = `Gekauft: ${t.gekauft} (${geld(r.ausgabe)}). Weggelassen: ${t.weggelassen}. Korb zu ${prozent(r.fuell)} gefüllt. Miete (4 s) angeschrieben.`;
    spiel.sichere();
  }
  if (!a.auswertung) {
    const r = a.kauf, t = kaufText(korb.gueter, r.kauf);
    const waren = korb.gueter.filter((g) => r.kauf[g.id]?.n > 0).map((g) => g.id);
    await infoFenster(ui, {
      titel: '1863: Was in Marys Korb liegt', marke: 'modell', knopf: 'Weiter',
      html: `<div class="markt-kopf auswertung"><div>`
        + geldBalkenHtml('1863', m.not.hilfe, [
          { name: 'Eingekauft', d: r.ausgabe, art: 'korb' },
          { name: 'Bleibt', d: m.not.hilfe - r.ausgabe, art: 'rest' },
          { name: 'Miete, angeschrieben', d: miete, art: 'offen' },
        ], { hinweis: 'Der gestreifte Teil liegt jenseits des Einkommens: Er wird zu Schulden.' })
        + `<p><b>Gekauft:</b> ${esc(t.gekauft)}.<br><b>Weggelassen:</b> ${esc(t.weggelassen)}.</p></div>${korbHtml(r.fuell, waren, { titel: 'Marys Korb' })}</div>`
        + `<p>${esc(m.markt.auswertung)}</p>`
        + `<div class="sogehts wirklich"><span class="sg-bild">${wareSvg('brot')}</span><div><b>So war es wirklich</b><p>${esc(m.markt.wirklich)}</p></div></div>`
        + quelle(m.markt.wirklichQuelle),
    });
    a.auswertung = true; spiel.sichere();
  }
  return true;
}

export async function jackRechnet(k) {
  const { ui, daten, st, spiel } = k;
  const j = daten.jack, korb = daten.korb, kurz = daten.kurz;
  const a = (st().jack ??= {});
  const b = j.budget;
  if (!a.kauf) {
    await k.sag('a3_rechnen');
    const r = await marktstand(ui, { ...b, marke: 'modell', gueter: korb.gueter, preis: 'p1930', ref: 'p1859', varianten: b.varianten, kurz, kurzIds: ['sd', 'kernkorb'], quelle: `${b.quelle} ${korb.quelle1930}` });
    if (!r) return false;
    a.kauf = r;
    const t = kaufText(korb.gueter, r.kauf, b.varianten);
    const rest = b.budget - b.miete.d - r.ausgabe;
    st().notizen.a3_budget = `Gekauft: ${t.gekauft} (${geld(r.ausgabe)}). Weggelassen: ${t.weggelassen}. Korb zu ${prozent(r.fuell)} gefüllt. Nach Miete und Einkauf bleiben ${geld(rest)}.`;
    spiel.sichere();
  }
  if (!a.auswertung) {
    const r = a.kauf, t = kaufText(korb.gueter, r.kauf, b.varianten);
    const waren = korb.gueter.filter((g) => r.kauf[g.id]?.n > 0).map((g) => (g.id === 'butter' && r.kauf.butter.v === 'margarine' ? 'margarine' : g.id));
    await infoFenster(ui, {
      titel: '1930: Was in Jacks Korb liegt', marke: 'modell',
      html: `<div class="markt-kopf auswertung"><div>`
        + geldBalkenHtml('1930', b.budget, [
          { name: 'Miete (Modell)', d: b.miete.d, art: 'miete' },
          { name: 'Eingekauft', d: r.ausgabe, art: 'korb' },
          { name: 'Bleibt', d: b.budget - b.miete.d - r.ausgabe, art: 'rest' },
        ])
        + `<p><b>Gekauft:</b> ${esc(t.gekauft)}.<br><b>Weggelassen:</b> ${esc(t.weggelassen)}.</p></div>${korbHtml(r.fuell, waren, { titel: 'Jacks Korb' })}</div>`
        + `<p>${esc(b.auswertung)}</p><div class="kurz-reihe">${kurzHtml(kurz, ['substitution'], { offen: true })}</div>` + quelle(b.quelle),
    });
    a.auswertung = true; spiel.sichere();
  }
  if (!st().notizen.a3_sparen) { if (!await k.denk('a3_sparen')) return false; }
  if (!a.reihe) {
    await k.sag('a3_koerbe');
    const w = await reihenfolgeFestlegen(ui, j.reihe);
    if (!w) return false;
    a.reihe = w; spiel.sichere();
  }
  if (!a.koerbe) {
    const R = j.reihe, max = R.max;
    const x = (v) => `${(v / max * 100).toFixed(2)}%`;
    const korbIcon = `<svg class="k-icon" viewBox="0 0 30 30" preserveAspectRatio="xMinYMid meet" aria-hidden="true"><path d="M8 13c0-8 14-8 14 0" fill="none" stroke="#7a5f2c" stroke-width="2"/><path d="M3 12h24l-3 14H6z" fill="#d9b779" stroke="#7a5f2c" stroke-width="1.6"/></svg>`;
    const zeilen = R.werte.map((v) => {
      const [lo, hi] = v.koerbe;
      const ganze = Math.floor(lo);
      let icons = '';
      for (let i = 0; i < ganze; i++) icons += `<span class="k-platz" style="left:${x(i)};width:${x(1)}">${korbIcon}</span>`;
      const rest = lo - ganze;
      if (rest > 0.05) icons += `<span class="k-platz" style="left:${x(ganze)};width:${x(rest)}"><span style="display:block;width:${(100 / rest).toFixed(1)}%">${korbIcon}</span></span>`;
      const spanne = hi - lo > 0.05 ? `<i class="k-spanne" style="left:${x(lo)};width:${x(hi - lo)}" title="Spanne bis ${String(hi).replace('.', ',')}"></i>` : '';
      return `<div class="koerbe-zeile"><span>${esc(v.name)} <small>${geld(v.einkommen)}</small></span><span class="koerbe-spur">${icons}${spanne}</span><span class="wert">${lo === hi ? String(lo).replace('.', ',') : `${String(lo).replace('.', ',')}–${String(hi).replace('.', ',')}`}</span></div>`;
    }).join('');
    const namen = Object.fromEntries(R.werte.map((v) => [v.id, v.name]));
    const echt = [...R.werte].sort((p, q) => q.koerbe[0] - p.koerbe[0]).map((v) => v.id);
    await infoFenster(ui, {
      titel: R.titel, marke: 'modell',
      html: `<div class="vergleich2"><div class="vh eigen"><small>Eure Reihenfolge</small><b>${a.reihe.map((id, i) => `${i + 1}. ${esc(namen[id])}`).join(' · ')}</b></div>`
        + `<div class="vh ergebnis"><small>Ergebnis der Rechnung</small><b>${echt.map((id, i) => `${i + 1}. ${esc(namen[id])}`).join(' · ')}</b></div></div>`
        + '<p class="klein">Vorhersagen werden hier nicht bewertet.</p>'
        + `<div class="koerbe">${zeilen}</div><p class="klein">${esc(R.erklaerung)}</p><p>${esc(R.befund)}</p>` + quelle(R.quelle),
    });
    st().notizen.a3_koerbe = `Eure Reihenfolge: ${a.reihe.map((id) => namen[id]).join(', ')}. Rechnung: ${R.werte.map((v) => `${v.name} ${v.koerbe[0] === v.koerbe[1] ? v.koerbe[0] : v.koerbe.join('–')}`).join(', ').replace(/\./g, ',')} Körbe.`;
    a.koerbe = true; spiel.sichere();
  }
  return true;
}
