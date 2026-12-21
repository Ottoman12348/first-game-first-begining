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
      const disabled = sold || PRO.squad.length >= SQMAX;
      return `<div class="lineup"><i class="offerHead" style="background-position:${sp.portrait%4*100/3}% ${Math.floor(sp.portrait/4)*100/3}%"></i><span>${esc(sp.name)} · ${ovr(sp)} ${rarTag(sp.rar)}
   <small>${POS[sp.pos].ad} · ${tyName(sp)}</small></span>
   <button class="mini y" data-a="buy" data-i="${i}" ${disabled ? 'disabled' : ''}>${sold ? 'Alındı' : coinTx(cost)}</button></div>`;
    })
    .join('');
}
function buy(i) {
  const offer = offers()[i];
  if (!offer || PRO.signed?.includes(i) || PRO.squad.length >= SQMAX) return;
  const { sp, cost } = offer;
  let no = 13;
  while (PRO.squad.some((p) => p.no === no)) no++;
  if (!confirm(tr('{0} için {1} altın', sp.name, cost) + ' · Ücretsiz transfer edilsin mi?')) return;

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

const gearCategories={boots:'Krampon',band:'Saç bandı',wrist:'Bileklik'};
const gearStyles=[
 ['Alev','#ff491e','#ffd95e'],['Buz','#59dcff','#152b53'],
 ['Neon','#c1ff31','#1a273b'],['Orkide','#944dff','#ffabed'],
 ['Gece','#181b30','#efbe55'],['Mercan','#ff3974','#ffffff']
];
let gearTab='boots';
function gearItem(type,i){
 const group=Object.keys(gearCategories).indexOf(type);
 const stat=statKeys(false)[(i+2*group)%6], amount=5-group;
 return {stat,amount,price:40+group*10+i*5,label:'+'+amount+' '+STATDEF[stat]};
}
function matchStats(sp){
 if(!sp.gear)return sp.st;
 const stats={...sp.st};
 for(const type of Object.keys(gearCategories)){
   const i=sp.gear[type];
   if(!gearStyles[i])continue;
   const {stat,amount}=gearItem(type,i);
   stats[stat]=Math.min(100,stats[stat]+amount);
 }
 return stats;
}
function equip(sp,type,i){
 if(!Object.hasOwn(gearCategories,type)||!gearStyles[i])return;
 const old=sp.gear, owned=sp.owned, balance=PRO.coins;
 const key=type+i, active=old?.[type]===i;
 const cost=active||owned?.[key]?0:gearItem(type,i).price;
 if(balance<cost)return;
 PRO.coins-=cost;
 sp.owned={...owned,[key]:true};
 sp.gear={...old};
 if(old?.[type]!=null)sp.owned[type+old[type]]=true;
 if(active)delete sp.gear[type];else sp.gear[type]=i;
 if(!savePro()){sp.gear=old;sp.owned=owned;PRO.coins=balance}
}

function gearIcon(type,[name,c,a]){
 const shapes={
  boots:`<path d="M9 14 21 18 31 9Q38 23 57 27Q67 29 64 37H7Q4 28 9 14" fill="${c}"/><path d="M7 35H65L61 40H9M15 40v4m11-4v4m22-4v4m9-4v4" stroke="${a}" stroke-width="4"/><path d="m19 32 10-9m-1 9 9-8m1 8 7-6" stroke="${a}" stroke-width="3"/>`,
  band:`<ellipse cx="36" cy="22" rx="29" ry="10" fill="none" stroke="${c}" stroke-width="9"/><path d="M6 22Q36 44 66 22" fill="none" stroke="${a}" stroke-width="3"/>`,
  wrist:`<g transform="rotate(-20 36 24)"><rect x="19" y="7" width="34" height="34" rx="7" fill="${c}"/><path d="M19 15H53M19 32H53" stroke="${a}" stroke-width="4"/></g>`
 };
 return `<svg viewBox="0 0 72 48" aria-hidden="true">${shapes[type]}</svg>`;
}
function gearShop(sp){
 const equipped=sp.gear||{};
 return `<section class="box gearModel"><h3>${esc(sp.name)} · #${sp.no}</h3>
 ${porHTML('r'+HSEL,210,238,'f')}
 <p class="desc">Satın aldığın ürünü tekrar takmak ücretsiz. Her özellik en çok 100 olabilir.</p>
 ${Object.entries(gearCategories).map(([type,label])=>`<div><span>${label}</span><b>${gearStyles[equipped[type]]?gearStyles[equipped[type]][0]+' · '+gearItem(type,equipped[type]).label:'Standart'}</b></div>`).join('')}</section>
 <section class="box shop"><h3>EKİPMAN MAĞAZASI</h3><div class="gearTabs">
 ${Object.entries(gearCategories).map(([type,label])=>`<button class="mini" data-a="gearTab" data-type="${type}" aria-pressed="${gearTab===type}">${label}</button>`).join('')}</div>
 <div class="gearShelf">${gearStyles.map((style,i)=>{
   const active=equipped[gearTab]===i,owned=sp.owned?.[gearTab+i];
   const {price,label}=gearItem(gearTab,i);
   return `<button data-a="equip" ${!active&&!owned&&PRO.coins<price?"disabled":""} data-i="${i}" aria-pressed="${active}">${gearIcon(gearTab,style)}<b>${style[0]}</b><span>${label}</span><small>${active?'✓ Takılı · Çıkar':owned?'Kuşan':coinTx(price)+' altın'}</small></button>`
 }).join('')}</div></section>`;
}
