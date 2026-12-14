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
  if (!confirm(sp.name + ' için ' + cost + ' altın · Ücretsiz transfer edilsin mi?')) return;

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

// Her satır bir kulüp. Portre sırası başkan, teknik direktör ve kondisyoner.
const clubPeople=[
 ['Orhan Kaya','Sarp Alkan','Mert Tunç','Altyapı yatırımları','Patlayıcı kuvvet'],
 ['Levent Ege','Fırat Aksu','Dario Sena','Genç yetenek taraması','Sprint tekniği'],
 ['Ken Aydın','Deniz Tan','Emir Su','Futbol okulları','Çeviklik'],
 ['İhsan Ak','Cem Ergin','Aras Kurt','Tesis geliştirme','Yüksek irtifa'],
 ['Raj Dev','Kerem Gür','Rüzgar Can','Akademi bursları','Dayanıklılık'],
 ['Kemal Şen','Bora Çelik','Can Sönmez','Spor teknolojisi','Maç sonrası toparlanma'],
 ['Ferit Demir','Leon Arda','Barış Han','Yerel ortaklıklar','Kas gücü'],
 ['Samir Nur','Okan Ekin','Tuna Dal','Uluslararası ağ','Denge ve esneklik']
];
let viewedClub=null;
function clubView(){
 const id=viewedClub??PRO.team,kit=KITS[id],people=clubPeople[id];
 const roles=['Başkan','Teknik direktör','Kondisyoner'];
 const skills=[people[3],identity(kit).name,people[4]];
 const row=Math.floor(id/2)*100/3;
 const table=PRO.tbl[id];
 return `<section class="box clubDirectory"><div class="directoryTitle">
 <h3>KULÜP REHBERİ</h3><select id="viewClub" aria-label="Kulüp seç">${KITS.map((k,i)=>`<option value="${i}" ${i===id?'selected':''}>${k.ad}${PRO.team===i?' • Senin kulübün':''}</option>`).join('')}</select></div>
 <div class="groundArt" role="img" aria-label="${THEMES[kit.th].ad}" style="background-position:${id%2*100}% ${row}%"><strong>${THEMES[kit.th].ad}</strong></div>
 <div class="figures"><span><b>${rankTbl().indexOf(id)+1}.</b>Sıra</span><span><b>${ptsOf(table)}</b>Puan</span><span><b>${table.g}</b>Galibiyet</span></div></section>
 <section class="box staff"><h3>YÖNETİM VE TEKNİK EKİP</h3>${roles.map((role,i)=>`<article>
 <i role="img" aria-label="${people[i]}" style="background-position:${(id%2*3+i)*20}% ${row}%"></i>
 <div><small>${role}</small><strong>${people[i]}</strong><span>${skills[i]}</span></div></article>`).join('')}</section>`;
}

const gearCategories={boots:'Krampon',band:'Saç bandı',wrist:'Bileklik'};
const gearStyles=[
 ['Alev','#ff491e','#ffd95e'],['Buz','#59dcff','#152b53'],
 ['Neon','#c1ff31','#1a273b'],['Orkide','#944dff','#ffabed'],
 ['Gece','#181b30','#efbe55'],['Mercan','#ff3974','#ffffff']
];
let gearTab='boots';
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
 <p class="desc">Ekipmanlar yalnızca görünümü değiştirir.</p>
 ${Object.entries(gearCategories).map(([type,label])=>`<div><span>${label}</span><b>${gearStyles[equipped[type]]?.[0]||'Standart'}</b></div>`).join('')}</section>
 <section class="box shop"><h3>EKİPMAN MAĞAZASI</h3><div class="gearTabs">
 ${Object.entries(gearCategories).map(([type,label])=>`<button class="mini" data-a="gearTab" data-type="${type}" aria-pressed="${gearTab===type}">${label}</button>`).join('')}</div>
 <div class="gearShelf">${gearStyles.map((style,i)=>{
   const active=equipped[gearTab]===i;
   return `<button data-a="equip" data-i="${i}" aria-pressed="${active}">${gearIcon(gearTab,style)}<b>${style[0]}</b><small>${active?'✓ Takılı · Çıkar':'Ücretsiz kuşan'}</small></button>`
 }).join('')}</div></section>`;
}
