'use strict';
const plans = ['Savunma', 'Dengeli', 'Hücum'];
const planOf = (v) => [-1,1].includes(v) ? v : 0;
function planChooser(value,career=false){
 return `<div class="planChooser" role="group" aria-label="Oyun planı">${plans.map((name,i)=>
  `<button class="mini" data-plan="${i-1}" ${career?'data-a="mentality"':''} aria-pressed="${planOf(value)===i-1}">${name}</button>`).join('')}</div>`;
}
function mentality(t) {
  if (t.human && !S.demo) return S.plan;
  if (S.mode==='quick' && !S.demo && S.awayPlan!=null) return S.awayPlan;
  const gap = t.score - other(t).score;
  if (S.clock > S.dur * 0.72 && gap) return -Math.sign(gap);
  return 0;
}
// Değişiklikler maç kadrosuna aittir. Kalıcı ilk yediye ve geçmiş maç verilerine dokunma.
function canSub(i,sp){
  const old=S.T[0].pl[i];
  return !S.solo && ['career','quick'].includes(S.mode) && old && !old.sub &&
    S.off.length+S.pendingSubs.length<3 && S.bench.includes(sp) && !unavailable(sp) &&
    eligiblePair(sp,old.src) && !S.pendingSubs.some(s=>s.i===i||s.sp===sp);
}
function enterSubs(){
  const team=S.T[0];
  for(const {i,sp} of S.pendingSubs.splice(0)){
    if(!canSub(i,sp))continue;
    const old=team.pl[i];
    const fresh=Object.assign(mkPlayer(team,i,sp),{
      x:old.x,y:old.y,ang:old.ang,bodyAngle:old.bodyAngle,fx:old.fx,fy:old.fy,fit:readiness(sp),sub:true
    });
    S.off.push(old);
    S.bench.splice(S.bench.indexOf(sp),1);
    team.pl[i]=fresh;
    if(S.ctrl===old)S.ctrl=fresh;
    if(S.rest?.p===old)S.rest.p=fresh;
    if(S.wall)S.wall.pl=S.wall.pl.map(p=>p===old?fresh:p);
    for(const key of ['owner','last','intended'])if(S.ball[key]===old)S.ball[key]=fresh;
    S.frames=[];
  }
}
const management=$('#management');
function matchComparison(a,b){
  const total=a.st.pos+b.st.pos, share=total?Math.round(100*a.st.pos/total):0;
  const accuracy=t=>t.st.pas?Math.round(100*t.st.pasOk/t.st.pas):0;
  const rows=[
    ['Topa sahip olma',share,total?100-share:0,'%'],
    ['Şut',a.st.sut,b.st.sut],['İsabetli şut',a.st.isa,b.st.isa],
    ['Başarılı pas',a.st.pasOk,b.st.pasOk],['Pas isabeti',accuracy(a),accuracy(b),'%'],
    ['Faul',a.st.fouls,b.st.fouls]
  ];
  return `<section class="matchTotals">
    <header><span>${crestHtml(a.kit)}${a.kit.k}</span>Maç istatistikleri<span>${b.kit.k}${crestHtml(b.kit)}</span></header>
    ${rows.map(([name,x,y,u=''])=>`<div class="duel"><b>${u}${x}</b>${name}<b>${u}${y}</b>
      <i style="--left:${100*x/(x+y||1)}%;--right:${100*y/(x+y||1)}%"></i></div>`).join('')}
  </section>`;
}
function pausePanel(slot=S.ctrl?.i??4, reserve=-1, benchOpen=false){
  const [a,b]=S.T, half=S.phase==='half', active=a.pl[slot];
  if(!active)return;
  const enabled=!S.solo&&['quick','career'].includes(S.mode);
  const change=S.pendingSubs.find(s=>s.i===slot);
  const target=change?.sp??S.bench[reserve];
  const ready=canSub(slot,target);
  const positions=lineupPositions[S.mode==='career'?PRO.shape:S.quickShapes?.[0]]||lineupPositions[0];
  const immediate=half||S.phase==='restart';
  $('#pause h2').textContent=(half?'Devre arası':'Mola')+' · '+a.kit.k+'  '+a.score+' – '+b.score+'  '+b.kit.k;
  $('#resume').textContent=half?'İkinci yarı':'Devam et';
  management.dataset.slot=slot;
  management.dataset.reserve=reserve;
  const scroll=management.querySelector('.matchBench')?.scrollTop||0;
  const field=a.pl.map((p,i)=>{
    const [x,y]=positions[i],fit=Math.round(p.fit),sp=p.src;
    const state=p.sub?'↑ ':S.pendingSubs.some(s=>s.i===i)?'↓ ':'';
    return `<button class="footballer" data-rarity="${p.rar}" data-slot="${i}" aria-pressed="${i===slot}" title="${esc(p.name)} · ${ROLE[p.f.r]}"
      style="left:${x}%;top:${y}%;--rim:${RAR[p.rar].c};--club:${a.kit.c1};--fit:${fit}%;--bar:${fit<60?'#ffa579':'#70ffcf'}">
      <span>${state}${sp.pos} <strong>${p.ovr}</strong></span>${porHTML('p'+i,68,68,'h')}
      <b>${esc(shortName(p.name))}</b><small><i></i>%${fit}</small></button>`;
  }).join('');
  const bench=S.bench.map((sp,j)=>{
    const queued=S.pendingSubs.some(s=>s.sp===sp);
    return `<button data-reserve="${j}" aria-pressed="${target===sp}" ${!canSub(slot,sp)?'disabled':''}>
      ${porHTML('b'+j,36,36,'h')}<span>${esc(sp.name)}<small>${sp.pos} · ${queued?'Girecek':unavailable(sp)?'Sakat':'%'+readiness(sp)}</small></span>
      <b>${ovr(sp)}</b></button>`;
  }).join('');
  const hint=change?tr('İlk duraklamada {0} girecek',esc(shortName(target.name))):
    S.off.length+S.pendingSubs.length>=3?'Değişiklik hakkı doldu':active.sub?'Oyuna yeni girdi':
    ready?esc(shortName(active.name))+' → '+esc(shortName(target.name)):'Sahadan bir oyuncu ve yedek seç';
  management.innerHTML=`   <div class="matchBoard"><div class="turf">${field}</div><aside>
   <section>${playerReport({...active.src,st:matchStats(active.src)},target)}
   <div class="liveNumbers">#${active.num} · ${ROLE[active.f.r]} · Kondisyon %${Math.round(active.fit)}<br>
   ${active.ms.g} gol · ${active.ms.a} asist · ${active.ms.pc} pas · ${active.ms.tk} müdahale</div></section>
   ${enabled?`<header class="boardSwitch"><button data-tab="stats" aria-pressed="${!benchOpen}">İstatistik</button>
   <button data-tab="bench" aria-pressed="${benchOpen}">Yedekler</button><small>Değişiklik ${S.off.length+S.pendingSubs.length}/3</small></header>
   <div class="subPanel" ${benchOpen?"":"hidden"}><div class="matchBench">${bench}</div>
   <small role="status">${hint}</small>
   <button class="mini" data-confirm ${ready||change?'':'disabled'}>${change?'Bekleyen değişikliği iptal et':immediate?'Oyuncuyu değiştir':'İlk duraklamada değiştir'}</button></div>`:''}
   ${enabled&&benchOpen?'':matchComparison(a,b)}
   </aside></div>`;
  for(const c of management.querySelectorAll('canvas')){
    const key=c.dataset.s,j=+key.slice(1);
    porDraw(c,key[0]==='b'?S.bench[j]:a.pl[j].src,a.kit);
  }
  const list=management.querySelector('.matchBench');
  if(list)list.scrollTop=scroll;
}
management.onclick=e=>{
  const button=e.target.closest('button');
  if(!S.paused||!button||button.disabled)return;
  const i=+management.dataset.slot;
  if(button.dataset.tab)return pausePanel(i,+management.dataset.reserve,button.dataset.tab==='bench');
  if(button.hasAttribute('data-slot'))return pausePanel(+button.dataset.slot,-1,true);
  if(button.hasAttribute('data-reserve'))return pausePanel(i,+button.dataset.reserve,true);
  if(!button.hasAttribute('data-confirm'))return;
  const pending=S.pendingSubs.findIndex(s=>s.i===i);
  const sp=S.bench[+management.dataset.reserve];
  if(pending>=0)S.pendingSubs.splice(pending,1);
  else if(canSub(i,sp)){
    S.pendingSubs.push({i,sp});
    if(S.phase==='half'||S.phase==='restart')enterSubs();
  }
  pausePanel(i,-1,true);
};

// Roller oyuncu bazında, oyun tarzı takım bazında kararları etkiler.
const identities = {
  EGL: { name: 'Dikey oyun', pass: 1.1, runs: .17, width: .91 },
  LYN: { name: 'Önde baskı', press: .23, runs: .12, depth: .02 },
  KIZ: { name: 'Dengeli' },
  MLM: { name: 'Kısa pas', pass: 1.4 },
  ALT: { name: 'Yüksek pres', press: 0.28 },
  AKZ: { name: 'Kontratak', runs: 0.18, depth: -0.025 },
  KOR: { name: 'Bire bir', pass: 0.76 },
  MOR: { name: 'Top kontrolü', pass: 1.25, depth: -0.02 },
  DMR: { name: 'Derin savunma', depth: -0.055 },
  POY: { name: 'Hızlı kanatlar', runs: 0.22, width: 1.14 },
};
function identity(kit) {
  return identities[kit.modelId || kit.k] || identities.KIZ;
}
