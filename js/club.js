'use strict';
// Aynı hafta içinde ekranı yeniden açmak adayları değiştirmez.
function offers() {
  const rng = rngOf(PRO.seed + PRO.season * 7919 + PRO.week * 101);
  const names = shufR(NAMES, rng);
  const positions = shufR(Object.keys(POS), rng);
  return [1, 2, rng() < 0.15 ? 4 : 3].map((rar, i) => {
    const [lo, hi] = RAR[rar].g;
    const sp = genPlayer(POS[positions[i]].i, lo + rng() * (hi - lo), rng, names[i], rar);
    const cost = [0, 210, 525, 1100, 2450][rar] + Math.max(0, ovr(sp) - lo) * 15;
    return { sp, cost };
  });
}
function marketHTML() {
  return offers()
    .map(({ sp, cost }, i) => {
      const sold = PRO.signed?.includes(i);
      const disabled = sold || PRO.coins < cost || PRO.squad.length >= SQMAX;
      return `<div class="lineup"><i class="offerHead" style="background-position:${sp.portrait%4*100/3}% ${Math.floor(sp.portrait/4)*100/3}%"></i><span>${esc(sp.name)} · ${ovr(sp)} ${rarTag(sp.rar)}
   <small>${POS[sp.pos].ad} · ${tyName(sp)}</small></span>
   <button class="mini y" data-a="buy" data-i="${i}" ${disabled ? 'disabled' : ''}>${sold ? 'Alındı' : coinTx(cost)}</button></div>`;
    })
    .join('');
}
function buy(i) {
  const offer = offers()[i];
  if (!offer || PRO.signed?.includes(i) || PRO.coins < offer.cost || PRO.squad.length >= SQMAX) return;
  const { sp, cost } = offer;
  let no = 13;
  while (PRO.squad.some((p) => p.no === no)) no++;
  if (!confirm(sp.name + ' için ' + cost + ' altın harcansın mı?')) return;
  PRO.coins -= cost;
  (PRO.signed ??= []).push(i);
  PRO.squad.push({ ...sp, no, lvl: 1, xp: 0, pts: 0 });
  HSEL = PRO.squad.length - 1;
  HNEW = null;
}
function mission() {
  return [
    ['10 başarılı pas yap', (a) => a.st.pasOk >= 10],
    ['En az 2 gol at', (a) => a.score >= 2],
    ['Gol yemeden bitir', (a, b) => b.score === 0],
    ['3 isabetli şut çek', (a) => a.st.isa >= 3],
    ['Maçı kazan', (a, b) => a.score > b.score],
  ][PRO.week % 5];
}
function recordAppearance(sp, m) {
  const c = (sp.record ??= { games: 0, g: 0, a: 0, pc: 0, tk: 0, sv: 0, sh: 0 });
  c.games++;
  for (const k of Object.keys(m)) c[k] += m[k];
}
function recordHTML(c) {
  return c
    ? `<p class="desc"><b>${c.games} maç</b> · ${c.g} gol · ${c.a} asist · ${c.sh} şut · ${c.pc} pas · ${c.tk} müdahale · ${c.sv} kurtarış</p>`
    : '';
}
