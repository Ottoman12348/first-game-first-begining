'use strict';
// Ana ekran. Kapak ve logo hazır olunca giriş animasyonu kendiliğinden biter.
function introScreen(){
  const boot=$('#boot');
  if(!boot)return;
  const images=[$('.coverArt'),$('#boot img')];
  const begin=performance.now();
  let loaded=0,done=false;
  const close=()=>{
    if(done)return;
    done=true;
    boot.style.setProperty('--progress',1);
    boot.querySelector('p').textContent='Saha hazır';
    setTimeout(()=>{
      boot.classList.add('ready');
      setTimeout(()=>boot.remove(),340);
    },quietMotion.matches?0:Math.max(260,1240-performance.now()+begin));
  };
  const ready=()=>{boot.style.setProperty('--progress',.26+.37*(++loaded))};
  Promise.allSettled(images.map(img=>img.decode().then(ready))).then(close);
  setTimeout(close,4500);
  document.addEventListener('pointerdown',()=>boot.remove(),{once:true});
  document.addEventListener('keydown',()=>boot.remove(),{once:true});
}
function syncMenuSound(){
  const mute=!!CFG.mute,button=$('#menuSound');
  button.setAttribute('aria-label',mute?'Sesi aç':'Sesi kapat');
  button.title=button.getAttribute('aria-label');
  button.querySelector('use').setAttribute('href',mute?'#i-silent':'#i-audio');
}
$('#menuSound').onclick=()=>$('#sound').click();
for(let n=0;n<19;n++){
  const banner=document.createElement('i');
  banner.style.cssText=`--x:${37+n*17%65}%;--y:${(n*19)%109}%;--span:${4+n%5}s;--delay:-${n*.88}s;--ink:${n%3?'#ffea48':'#27ddff'}`;
  $('.flyers').append(banner);
}
const lessons = [
  ['makas','KeyZ','Topun üzerinden bir bacak geçir, omuzunu düşür ve diğer yöne hızlan.','M23 87Q12 53 39 61T49 31L25 11'],
  ['rulet','KeyX','Vücudunla topu koru. Dönüşten çıkmak istediğin yöne bas.','M29 88Q42 72 45 52C55 14 11 18 18 47S65 36 72 11'],
  ['terskose','KeyR','Rakibi bir tarafa çekip topu ayağının içiyle diğer tarafa taşı.','M40 86 25 59 58 42 70 15'],
  ['gokkusagi','KeyC','Topu topuğunla rakibin üzerinden aşır. Düştüğü yere doğru koş.','M45 86C39 47 83 50 47 13'],
  ['verkac','KeyF','Yakındaki arkadaşına pas ver. Boşluğa koştuğunda pası geri al.','M27 87 65 56 30 18'],
  ['kesme','KeyT','Kanattan ceza sahasına keskin bir orta gönder. Yön tuşuyla alıcıyı seç.','M10 79Q18 15 58 18'],
  ['falso','KeyG','Ceza sahasının dışından vur. Top uzak köşeye doğru kıvrılır.','M69 82Q-3 47 39 11'],
  ['yaprak','KeyH','Uzaktan sert vur. Top yükseldikten sonra hızla aşağı düşer.','M18 82Q30 2 70 10'],
  ['super','KeyA','Vuruşa hazırlanırken yönünü seç. Oyuncu ayağını gerip tam güçle vurur.','M37 89 59 11'],
  ['kapan','KeyB','Top rakipteyken uzağa kay ve topu kes. Yön vermezsen yakınındaki topa kayarsın. 12 saniyede yenilenir.','M26 83Q32 56 53 44L76 29'],
  ['vole','KeyS','Top bel hizasına düşerken yere değmeden şut çek.','M68 77 39 10']
].map(([id,key,tip,path])=>({id,key,tip,path,name:(MOVES[id]||OZEL[id]).ad}));
const academy=$('#academy');
function lessonPanel(item){
  const {id,key,name,tip,path}=item;
  const done=CFG.mastered||{};
  $('#lessons').innerHTML=lessons.map(m=>
    `<button data-lesson="${m.id}" aria-pressed="${id===m.id}"><kbd>${keyLabel(m.key)}</kbd>${m.name}${done[m.id]?'<b aria-label="Tamamlandı">✓</b>':''}</button>`).join('');
  $('#lesson').innerHTML=`<svg class="route" viewBox="0 0 100 100" aria-hidden="true">
   <rect x="2" y="7" width="96" height="117" fill="none" stroke="#ffffff7d"/>
   <path d="M21 7V32H79V7M35 7V17H65V7M42 7V2H58V7M40 32Q50 44 60 32M2 95H98" fill="none" stroke="#fff9"/>
   <path id="path" d="${path}" fill="none" stroke="#ffdc44" stroke-dasharray="3 2" stroke-width="1.6"/>
   <circle cx="48" cy="49" r="4" fill="#f36653" stroke="white"/>
   <circle id="kicker" r="5" stroke="#a6faff" stroke-width="1.5" fill="#117ee4"/>
   <circle id="passBall" r="3" fill="#fff" stroke="#041c45"/>
  </svg>
  <div class="lessonText"><small>${id==='kapan'?'SAVUNMA':MOVES[id]?'ÇALIM':id==='verkac'||id==='kesme'?'PAS':'ŞUT'} · ${lessons.filter(m=>done[m.id]).length} / ${lessons.length} tamamlandı</small>
  <h3>${name}</h3><p>${tip}</p></div>
  <button id="trainSkill" class="mini y"><kbd>${keyLabel(key)}</kbd> Sahada dene <span>▶</span></button>`;
  const route=$('#path'),total=route.getTotalLength(),start=route.getPointAtLength(0);
  $('#kicker').setAttribute('cx',start.x);$('#kicker').setAttribute('cy',start.y);
  const dot=$('#passBall');
  function play(t){
    if(!dot.isConnected||!academy.open)return;
    const pos=route.getPointAtLength(total*(quietMotion.matches?.84:ease(win(t%2300,100,1900))));
    dot.setAttribute('cx',pos.x);dot.setAttribute('cy',pos.y);
    if(!quietMotion.matches)requestAnimationFrame(play);
  }
  play(0);
  $('#trainSkill').onclick=()=>startLesson(item);
}
function showAcademy(item=lessons[0]){
  academy.showModal();
  lessonPanel(item);
}
$('#lessons').onclick=e=>{
  const btn=e.target.closest('[data-lesson]');
  if(!btn)return;
  lessonPanel(lessons.find(m=>m.id===btn.dataset.lesson));
  $('#lessons [aria-pressed=true]').focus({preventScroll:true});
};
$('#learn').onclick=()=>showAcademy();
$('#closeLessons').onclick=()=>academy.close();
function startLesson(item){
  academy.close();
  for(const k in PR)delete PR[k];
  for(const k in K)delete K[k];
  startMatch();
  S.mode='practice'; S.intro=false; S.dur=90; S.D=DIFF[0];
  S.phase='live';S.rest=null;S.banners.length=0;
  const a=S.T[0],p=a.pl[6],b=S.ball;
  // İlk topu ve iki pas seçeneğini derse uygun konumda hazırla.
  p.rar=MOVES[item.id]?3:['kapan','kesme','verkac'].includes(item.id)?2:4;
  const cross=item.id==='kesme';
  p.x=FW-(cross?16:item.id==='yaprak'?28:22);
  p.y=FH/2+(cross?21:item.id==='falso'?10:0);
  a.pl[4].x=p.x+9; a.pl[4].y=FH/2-5;
  a.pl[5].x=p.x-4; a.pl[5].y=FH/2+10;
  Object.assign(b,{owner:p,last:p,x:p.x+.55,y:p.y,z:0,vx:0,vy:0,vz:0});
  if(item.id==='kapan'){
    const rival=S.T[1].pl[2];
    Object.assign(rival,{x:p.x+3.7,y:p.y,fx:-1,fy:0,ang:PI,bodyAngle:PI});
    Object.assign(b,{owner:rival,last:rival,x:rival.x-.65});
  }
  if(item.id==='vole')Object.assign(b,{owner:null,z:1.11,zTop:3.2,vz:-4});
  S.ctrl=p;S.swT=1;
  cam.x=p.x;cam.y=p.y;cam.ppm=cameraScale();
  S.lesson={item,waiting:true,hits:0};
  $('#drillPad').hidden=false;
  $('#tryMove').textContent=keyLabel(item.key)+'  ·  '+item.name;
}
function lessonHit(p,id){
  const l=S.lesson;
  if(!l||p.t!==S.T[0]||l.item.id!==id)return;
  l.hits++;
  (CFG.mastered??={})[id]=true;
  save();
  toast(l.item.name+'  ✓');
}
$('#tryMove').onclick=()=>{if(S.lesson&&!S.paused)PR[S.lesson.item.key]=true};
$('#resetMove').onclick=()=>startLesson(S.lesson.item);
$('#exitMove').onclick=()=>{const item=S.lesson.item;toMenu();showAcademy(item)};
