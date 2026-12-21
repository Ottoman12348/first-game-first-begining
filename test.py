import shutil,sys,json,tempfile,pathlib,subprocess,re
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as d:
 p=pathlib.Path(d)/'test.html'
 h=re.sub('<link [^>]+https:[^>]+>','',pathlib.Path('index.html').read_text(encoding='utf8'))
 shutil.copytree('js',p.parent/'js')
 shutil.copy('style.css',p.parent)
 p.write_text(h.replace('</body>',"""<script>
let out=[];try{
if(WANT3D&&!world3D)throw Error('WebGL unavailable');
if(!WANT3D&&world3D)throw Error('Expected Canvas fallback');
if(!$('#menu #learn')||$('#menu #clubs')||$('#fixture')||!$('.coverArt'))throw Error('lobby');
if(LANG!=='tr')throw Error('test language '+LANG);
setLang('en');if($('#practice').textContent.trim()!=='Training'||trText('HAFTA 3 / 18')!=='WEEK 3 / 18'||tr('{0} satılsın mı?','Leon Vega')!=='Sell Leon Vega?')throw Error('i18n en');
setLang('tr');if($('#practice').textContent.trim()!=='Antrenman'||$('#settingsTitle').textContent!=='Ayarlar')throw Error('i18n tr');
const wasMute=!!CFG.mute;
$('#menuSound').click();if(!!CFG.mute===wasMute)throw Error('sound');$('#menuSound').click();
SFX.play=SFX.init=()=>{};
$('#learn').click();
if(!academy.open||$('#lessons').children.length!==11)throw Error('school');
for(const item of lessons){
 for(let i=0;i<=40;i++){
   const {player,ball}=lessonFrame(item.id,i/40);
   if(![player.x,player.y,...ball].every(Number.isFinite)||ball[2]<-1e-6)throw Error('lesson path '+item.id);
 }
 $('#lessons [data-lesson="'+item.id+'"]').click();
 $('#trainSkill').click(); __sim(20);
 if(!S.lesson.waiting||S.clock>0)throw Error('skill wait '+item.id);
 $('#tryMove').click();__sim(60);
 if(!S.T[0].pl[6].flare)throw Error('missing aura '+item.id);
 if(!S.lesson.hits||!CFG.mastered?.[item.id])throw Error('skill '+item.id);
 $('#resetMove').click();if(!S.lesson.waiting||S.lesson.hits)throw Error('retry');
 $('#exitMove').click();
}
$('#closeLessons').click();
if(!$('#drillPad').hidden||S.mode!=='demo')throw Error('exit school');
document.querySelector('#preferences').click();
if(settingsDialog.querySelector('#setup')||settingsDialog.querySelectorAll('nav button').length!==4)throw Error('settings');
settingsDialog.querySelector('[data-page=displayPrefs]').click();
$('#graphics [data-i="1"]').click();
if(JSON.parse(localStorage.superayak).graphics!==1)throw Error('graphics setting');
$('#graphics [data-i="0"]').click();
settingsDialog.querySelector('[data-page=soundPrefs]').click();
$('#volume').value=35;$('#volume').dispatchEvent(new Event('input'));
if(JSON.parse(localStorage.superayak).volume!==35)throw Error('volume');
settingsDialog.querySelector('[data-page=controls]').click();
document.querySelector('[data-bind=KeyD]').click();
window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyF'}));
if(gameCode('KeyF')!=='KeyD'||gameCode('KeyD')==='KeyD'||JSON.parse(localStorage.superayak).bindings.KeyD!=='KeyF')throw Error('bind');
document.querySelector('#defaults').click();
document.querySelector('#closeSettings').click();
$('#start').click();document.querySelector('#clubs').click();
if([$('#teams .kit'),$('#ths .chip.sel'),$('#opps .kit')].some(el=>getComputedStyle(el).backgroundImage==='none'))throw Error('missing badges');
if(KITS.length!==10||new Set(KITS.map(t=>t.badge)).size!==10||THORDER.length!==2)throw Error('league');
if(document.title!=='Volley'||$('#diff'))throw Error('brand');
for(let i=0;i<KITS.length;i++){
 const fx=mkFixtures(rngOf(i),10,i);
 if(fx.some((w,k)=>w.find(pair=>pair.includes(i))[k%2]!==i)||new Set(fx.flat().map(String)).size!==90)throw Error('venues');
 board.querySelector('[data-team="'+i+'"]').click();
 if(new Set(draft.xi.map(j=>draft.squad[j].faceId).filter(n=>n!=null)).size<4)throw Error('faces');
 if(board.querySelector('.imports')||draft.squad.some(p=>p.rar!==rarOf(ovr(p))))throw Error('board tier');
 const stars=draft.squad.filter(p=>p.rar===5);
 if(stars.length!==1||stars[0].iconId!==i||ovr(stars[0])!==ICONS[i][2])throw Error('icon '+i);
 if(![2,3,4,5].every(v=>draft.squad.some(p=>p.rar===v)))throw Error('quick rarity');
 if(draft.id!==i||board.querySelectorAll('[data-player]').length!==12)throw Error('club '+i);
}
const reserve=draft.xi.includes(7)?0:7;
swapCards(draft.xi[0],reserve);
board.querySelector('[data-shape="1"]').click();board.querySelector('[data-plan="-1"]').click();
board.querySelector('[data-cmd="save"]').click();
$('#closeSantra').click();
if(quickRoster(9).xi[0]!==reserve||quickRoster(9).plan!==-1||quickRoster(9).shape!==1)throw Error('club save');
let G=__G;G.SFX.play=()=>{};G.SFX.init=()=>{};G.newPro(0);G.openHub();
function goPage(page){document.querySelector('.careerNav [data-page="'+page+'"]').click()}
if(document.querySelector('.pks')||document.querySelector('.lg'))throw Error('home');
// Topun serbest kaldığı an ve temas karesi her tipte aynı zaman çizelgesini izler.
newMatch('quick');
{
 const p=S.T[0].pl[3],q=S.T[1].pl[3],b=S.ball;
 const play=SFX.play,hits=[];
 SFX.play=k=>hits.push(k);
 S.phase='live';
 for(const owner of [null,q]){
   hits.length=0;p.dragT=0;
   Object.assign(b,{owner,last:q,x:p.x+.65,y:p.y,z:0,special:null});
   startSlide(p,1,0,false);
   for(let i=0;i<25;i++)slideHit(p);
   if(hits.join()!==(owner?'slide,tackle':'slide,pass'))throw Error('slide contact '+hits);
 }
 hits.length=0;
 Object.assign(p,{x:18,y:10,vx:4,vy:0});
 Object.assign(q,{x:18.8,y:10,vx:-2,vy:0});
 separate();q.x=p.x+.8;separate();
 if(hits.join()!=='tackle')throw Error('duel repeat '+hits);
 hits.length=0;
 goalScored(S.T[0]);netHit(FW,12);netHit(FW,5);
 if(hits.join()!=='goal')throw Error('double goal sound '+hits);
 SFX.play=play;
 newMatch('quick');
 kickoff(S.T[0]);togglePause();
 $('#management [data-slot="6"]').click();
 $('#management [data-reserve]:not(:disabled)').click();
 $('#management [data-confirm]').click();
 if(!S.ctrl.sub||S.rest.p!==S.ctrl||S.ball.owner!==S.ctrl)throw Error('quick restart sub');
 togglePause();newMatch('quick');
}
for(const key of ['KeyD','KeyW','KeyE','KeyS']){
 const p=S.T[0].pl[4];
 S.phase='live'; S.ctrl=p; S.ball.owner=p; p.fx=1;p.fy=0;
 p.kick=0;p.strike=null;
 const prop=key==='KeyS'?'charge':'pch';
 p[prop]=.52;p.pk=key;
 const before=kickMotion(p,p[prop]*1.3);
 human(p,1/60);
 const after=kickMotion(p,0);
 if(!p.strike||p[prop]||['back','amount','strength'].some(k=>Math.abs(before[k]-after[k])>1e-6))
   throw Error('windup '+key);
}
for(const id of ['pass','drive','falso','chip','kesme','yaprak','super']){
 const shot=['drive','falso','yaprak','super'].includes(id);
 const p={x:2,y:3,fx:1,fy:0,charge:0,pch:0};
 S.ball.owner=p; S.ball.x=3.2; S.ball.y=3;
 let hits=0; strike(p,0,.9,shot,()=>hits++,id);
 const t=p.contactDelay;
 tickStrike(p,t-.001);p.kick=.34-t;
 const at=kickMotion(p,0);
 if(hits||at.turn<.99||at.back>.01||at.follow>.01||t<CONTACT)throw Error('contact '+id);
 tickStrike(p,.002); tickStrike(p,.02);
 if(hits!==1)throw Error('release '+id);
}
for(const tier of [0,1,2,3,4,5]){
 const kicker={rar:tier},mate={rar:0};
 flare(kicker,'falso');
 if((auraPower(kicker,S.time)>0)!==(tier>=2)||auraPower(kicker,S.time+3)!==0)throw Error('flare '+tier);
 if(tier<2)continue;
 const ball={owner:null,last:kicker,ozel:'falso'};
 if(ballAura(ball,S.time)!==tier||ballAura({...ball,owner:mate},S.time)!==0||
    ballAura({ozel:'verkac',last:mate,intended:kicker},S.time)!==tier)throw Error('trail '+tier);
}
if(poseSample('kick',0,.325,.1,.04)!==0||poseSample('kick',0,.325,.9,.04)<.32)throw Error('timer');
for(let n=0;n<128;n++){
 const pose=stridePose(.31,n*PI/32,1,.9,.695,1,0,1);
 if(!Object.values(pose).every(Number.isFinite)||pose.shin<0||pose.shin>2.9)throw Error('stride');
}
S.ball.owner=null;
// Sekiz koşu yönü ve ani ters dönüş. Kare hızına göre gövde açısını ve takibi kontrol et.
for(const fps of [30,60,120]){
 G.startCareer();
 const state=__S(), runner=state.T[0].pl[4];
 state.phase='live';
 if(Math.abs(runner.acceleration-(.75+runner.src.st.hiz*.005))>1e-6)throw Error('accessory');
 state.ball.owner=runner;
 for(const angle of [0,45,90,135,180,-135,-90,-45,135]){
  const rad=angle*Math.PI/180;
  runner.dvx=Math.cos(rad)*7;
  runner.dvy=Math.sin(rad)*7;
  for(let frame=0;frame<fps;frame++){
   const prev=runner.bodyAngle;
   movePlayer(runner,1/fps);
   state.ball.x=runner.x;state.ball.y=runner.y;
   updCam(1/fps);
   if(!Number.isFinite(runner.bodyAngle+cam.x+cam.y)||Math.abs(runner.bodyAngle-prev)>11/fps)
    throw Error('motion '+fps);
  }
  if(Math.cos(runner.bodyAngle-rad)<.995)throw Error('direction '+angle);
  if(!WANT3D||angle===135)G.render(0);
 }
 G.openHub();
}
for(const th of THORDER){
 CFG.th=th;newMatch('quick');G.render(0);__sim(125);G.render(0);
 if(__S().th!==THEMES[th]||__S().intro)throw Error('arena');
}
if(WANT3D){
 let crowd=0;
 world3D.scene.traverse(m=>{if(m.name==='Taraftar')crowd+=m.count});
 const sphere=world3D.scene.getObjectByName('Maç topu');
 if(!sphere?.material.map||!sphere.quaternion.toArray().every(Number.isFinite))throw Error('ball material');
 if(crowd<600)throw Error('crowd '+crowd);
 if(!world3D.scene.getObjectByName('Kale ağı')||!world3D.renderer.shadowMap.enabled)throw Error('details');
 CFG.graphics=2;G.render(0);
 if(world3D.renderer.shadowMap.enabled)throw Error('performance');
 CFG.graphics=0;
 const s=__S(),zoom=CFG.zoom;
 for(const [x,y] of [[0,FH],[FW,FH],[0,0],[FW,0]]){
  CFG.sideline=Number(x>0);CFG.zoom=y===0?2:0;
  Object.assign(s.ball,{x,y,z:0,owner:null});
  G.render(0);
  const [px,py,pz]=world3D.project(x,y,.25);
  if(!(px>.05*W&&px<.95*W&&py>.1*H&&py<.74*H&&pz<1))throw Error(['framing',px/W,py/H,pz]);
 }
 CFG.sideline=0;CFG.zoom=zoom;
}
for(const fps of [30,60,120]){
 newMatch('quick');
 const s=__S(),b=s.ball;
 s.phase='live';s.time=1;
 Object.assign(b,{owner:null,x:FW-1,y:FH/2,z:1,vx:24,vy:0,vz:0,last:s.T[0].pl[6]});

 for(let i=0;i<fps/4;i++){s.time+=1/fps;ballUpdate(1/fps)}
 if(!s.netHits?.[1]||b.vx>=0||s.T[0].score!==1)throw Error('net '+fps);
 G.render(0);
}
CFG.th='stadyum';G.openHub();
let pr=G.pro();
if(pr.squad.some(p=>p.name.split(' ').length!==2))throw Error('names');
if(new Set(pr.squad.map(p=>p.portrait)).size!==12)throw Error('portrait');
const beforeStart=localStorage.superayak_kariyer;
PRO=null;G.openHub();document.querySelector('[data-a=new]').click();
if(!ED||document.querySelectorAll('.starterGrid button').length!==6)throw Error('creator');
document.querySelector('#edCancel').click();
if(PRO||ED||localStorage.superayak_kariyer!==beforeStart)throw Error('cancel');
document.querySelector('[data-a=new]').click();pr=PRO;
$('#edName').value='Ada';$('#edName').dispatchEvent(new Event('input'));
document.querySelector('[data-f=starter][data-v="3"]').click();
if($('#edName').value!=='Ada')throw Error('custom name');
$('#edTabs [data-panel=faces]').click();
document.querySelector('[data-f=faceId][data-v="0"]').click();
if(playerFace(ED.f)!==matchFaces[0])throw Error('keeper face');
if(WANT3D){
 if(document.querySelectorAll('[data-f=portrait]').length!==28)throw Error('variants');
 document.querySelector('[data-f=portrait][data-v="25"]').click();
 if(ED.f.look.style!==10)throw Error('topknot');
}
document.querySelector('[data-f=portrait][data-v="11"]').click();
document.querySelector('[data-f=skin][data-v="#e0a578"]').click();
$('#edTabs [data-panel=style]').click();
document.querySelector('[data-f=build][data-v="2"]').click();
$('#edViews [data-view="1.57"]').click();
if(ED.angle!==1.57)throw Error('studio angle');
if(playerFace(ED.f)!==faceTiles[11])throw Error('skin changed face');
document.querySelector('#edSave').click();
if(pr.hero!==3||pr.squad[HSEL].look.build!==2||JSON.parse(localStorage.superayak_kariyer).squad[HSEL].look.skin!=='#e0a578')throw Error('appearance');
goPage('players');if(document.querySelector('[data-a=face-ed],#heroSelect'))throw Error('old editor');
goPage('market');
if(document.querySelector('.pks,[data-a=buy]'))throw Error('solo market');
pr.coins=0;renderHub();
if(!document.querySelector('[data-a=equip]').disabled)throw Error('gear budget');
pr.coins=400;renderHub();
for(const type of ['boots','wrist','band']){
 document.querySelector('[data-type="'+type+'"]').click();
 document.querySelector('[data-a=equip][data-i="2"]').click();
 if(JSON.parse(localStorage.superayak_kariyer).squad[HSEL].gear[type]!==2)throw Error('equipment '+type);
}
document.querySelector('[data-a=equip][data-i="2"]').click();
if(pr.squad[HSEL].gear.band!=null||pr.coins!==220)throw Error('remove');
document.querySelector('[data-a=equip][data-i="2"]').click();
const equippedPlayer=pr.squad[HSEL];
if(pr.coins!==220||matchStats(equippedPlayer).pas!==equippedPlayer.st.pas+5)throw Error('gear bonus');
if(document.querySelector('[data-page=club]'))throw Error('club directory');
goPage('league');
if(!document.querySelector('[data-a=reset]'))throw Error('reset missing');
goPage('home');
document.querySelector('[data-a=play]').click();
const solo=__S(),me=solo.T[0].pl[3],friend=solo.T[0].pl[6];
if(solo.ctrl!==me||!solo.solo)throw Error('solo');
kickoff(solo.T[0]);switchCtrl();__sim(150);
if(solo.ctrl!==me||solo.phase!=='live')throw Error('solo kickoff');
solo.ball.owner=friend;friend.slide=friend.stun=me.slide=me.stun=0;
PR.KeyQ=true;human(me,1/60);delete PR.KeyQ;
if(solo.ball.intended!==me||solo.ctrl!==me)throw Error('request pass');
solo.ball.owner=me;doPass(me,'pass',friend);
if(solo.ctrl!==me)throw Error('pass lock');
pausePanel();if(document.querySelector('#management [data-plan],#management [data-confirm]'))throw Error('solo plan');
const single=localStorage.superayak_kariyer;
G.openHub();document.querySelector('[data-a=back]').click();
document.querySelector('#toTeam').click();
if(PRO)throw Error('team save');
document.querySelector('[data-a=new]').click();pr=PRO;
goPage('market');
if([54,55,69,70,84,85,94,95,100].map(rarOf).join()!=='1,2,2,3,3,4,4,5,5')throw Error('thresholds');
{
 const saved=PRO, odds=PACKS[2].odds;
 try{
  PRO={...saved,squad:[]}; PACKS[2].odds=[0,0,0,0,0,1];
  for(let i=0;i<10;i++)PRO.squad.push(rollPack(2));
  if(new Set(PRO.squad.map(p=>p.name)).size!==10||PRO.squad.some(p=>p.rar!==5)||rollPack(2).rar!==4)throw Error('icon pool');
  if(!validPro()||PRO.squad.some(p=>p.rar!==5))throw Error('icon save');
  const veteran=genPlayer(6,99,rngOf(15),'Test');
  for(const key in veteran.st)veteran.st[key]=99;
  veteran.rar=5;
  PRO.squad.push(veteran);
  if(!validPro()||veteran.rar!==4||ovr(veteran)!==94||veteran.st.sut!==99)throw Error('legacy limit');
 }finally{PRO=saved;PACKS[2].odds=odds}
}
const packList=document.querySelector('.pks');
if(packList.querySelectorAll('.foil img').length!==3||packList.textContent.includes('%')||packList.querySelector('.odds'))throw Error('packs');
for(let id=0;id<3;id++){
 PRO.coins=0;
 renderHub();
 const size=PRO.squad.length;
 document.querySelector('.pk [data-p="'+id+'"]').click();
 if(PRO.coins!==0||PRO.squad.length!==size+1)throw Error('pack '+id);
 const dialog=document.querySelector('#reward');
 if(WANT3D){
   const c=dialog.querySelector('canvas');
   if(c.getContext('2d').getImageData(0,0,1,1).data[3])throw Error('opaque portrait');
 }
 if(!dialog.open||+dialog.dataset.rarity!==PRO.squad[size].rar)throw Error('reward');
 document.querySelector('#skipReward').click();
 if(dialog.querySelector('.prize').hidden||dialog.querySelector('.prizeFace b').textContent!==PRO.squad[size].name||!dialog.querySelector('.attribute'))throw Error('reveal');
 document.querySelector('[data-a=keep]').click();
 if(PRO.coins!==0||PRO.squad.length!==size+1||document.querySelector('#reward'))throw Error('duplicate');
}
G.newPro(0);G.openHub();
while(PRO.squad.length<SQMAX)PRO.squad.push(rollPack(0));
goPage('market');
const fullRoster=JSON.stringify(PRO);
if(!$('.rosterWarning')?.textContent.includes('1 yedek oyuncuyu satmalısın')||!$('[data-a=buy]').disabled)throw Error('full warning');
const priorConfirm=window.confirm;
const locked=[...document.querySelectorAll('[data-a=pack]')];
if(locked.length!==3||locked.some(b=>!b.disabled))throw Error('pack lock');
window.confirm=()=>true;
for(const b of locked){ b.disabled=false;b.click() }
if($('#reward')||JSON.stringify(PRO)!==fullRoster)throw Error('full squad');
$('.rosterWarning button').click();
if(PRO.xi.includes(HSEL))throw Error('reserve');
$('[data-a=sell]').click();goPage('market');
if($('[data-a=pack]').disabled||$('.rosterWarning')||PRO.squad.length!==SQMAX-1||$('[data-a=buy]').disabled)throw Error('free slot');
window.confirm=priorConfirm;
$('[data-a=pack]').click();
if(!$('#reward[open]')||PRO.squad.length!==SQMAX)throw Error('pack after sale');
$('#skipReward').click();$('[data-a=keep]').click();
G.newPro(0);G.openHub();
if(!$('.fitCheck')?.textContent.includes('Enerji %100'))throw Error('ready lineup');
const tiredIndex=PRO.xi[3];
PRO.squad[tiredIndex].fitness=57;renderHub();
if(!$('.fitCheck').textContent.includes('%57'))throw Error('low fitness');
$('[data-a=checkFit]').click();
if(careerPage!=='players'||HSEL!==tiredIndex)throw Error('fitness link');
PRO.squad[tiredIndex].fitness=100;
pr=PRO;
goPage('players');if(document.querySelector('[data-a=face-ed]'))throw Error('team editor');
const cardSave=JSON.stringify(PRO);
$('.viewCard').click();
if(!$('#reward[open]')||$('#reward .prize').hidden||$('#reward').querySelectorAll('.attribute').length!==6)throw Error('view card');
$('#reward [data-a=keep]').click();
if($('#reward')||JSON.stringify(PRO)!==cardSave)throw Error('view mutated');
const modern=PRO;
PRO={...modern,week:4,fx:mkFixtures(rngOf(2),8),tbl:newTbl().slice(0,8)};
PRO.tbl[0].g=3;
if(!validPro()||PRO.week!==4||PRO.fx.length!==14||rankTbl().length!==8||ptsOf(PRO.tbl[0])!==9)throw Error('legacy points');
PRO.week=0;
if(!validPro()||PRO.fx.length!==18||PRO.tbl.length!==10)throw Error('new schedule');
PRO=modern;
const xiBefore=PRO.xi.slice(),p1=PRO.squad[xiBefore[1]];
if(document.querySelectorAll('.lineField .lineCard').length!==7||document.querySelectorAll('.benchCards .lineCard').length!==5)throw Error('pitch');
const pickCard=i=>document.querySelector('.lineCard[data-i="'+i+'"]').click();
pickCard(xiBefore[1]);document.querySelector('#hub [data-a=swap]').click();pickCard(xiBefore[6]);
if(PRO.xi[6]!==xiBefore[1]||!validPro()||PRO.xi[6]!==xiBefore[1])throw Error('switch');
recoverAfterMatch([{src:p1,fit:60}],()=>0);
if(p1.injury!==1||readiness(p1)>=100)throw Error('load');
goPage('home');document.querySelector('#hub [data-a=play]').click();
if(careerPage!=='players'||HSEL!==xiBefore[1])throw Error('injury block');
goPage('market');
for(const id of ['heal','restoreFit']){
 if($('#patient'))throw Error('market patient');goPage('players');
 const use=()=>document.querySelector('.supplyBag [data-a="'+id+'"]');
 if(!use().disabled)throw Error('empty bag');
 goPage('market');document.querySelector('.supply[data-kind="'+id+'"]').click();
 if(!$('#unbox[open]')||$('#unbox').querySelectorAll('.items svg').length!==3||PRO.coins!==(id==='heal'?75:30))throw Error('medical pack');
 $('#unbox button').click();
 goPage('players');if(stock(id)!==3||use().disabled)throw Error('supply');
 use().click();use().click();goPage('market');
 if(stock(id)!==2||JSON.parse(localStorage.superayak_kariyer_takim).supplies[id]!==2)throw Error('bag');
}
if(p1.injury||p1.fitness!==100)throw Error('med');
if(PRO.coins!==30||document.querySelector('.supply:not(:disabled)'))throw Error('medical budget');
p1.injury=2;p1.fitness=50;
recoverAfterMatch([],()=>1);
if(p1.injury!==1||p1.fitness!==74)throw Error('rest');
G.newPro(0);G.openHub();pr=PRO;
goPage('home');document.querySelector('[data-a=board]').click();
const beforeAuto=pr.xi.slice();
pr.squad[pr.xi[2]].injury=2;
board.querySelector('[data-cmd=auto]').click();
if(draft.xi.includes(beforeAuto[2])||new Set(draft.xi).size!==7||draft.squad[draft.xi[0]].pos!=='KL')throw Error('auto XI');
board.querySelector('[data-cmd=undo]').click();
if(draft.xi.join()!==beforeAuto.join())throw Error('undo');
pr.squad[pr.xi[2]].injury=0;
const oldKeeper=pr.xi[0],subKeeper=pr.squad.findIndex((p,j)=>p.pos==='KL'&&j!==oldKeeper);
for(const j of [oldKeeper,subKeeper])document.querySelector('[data-player="'+j+'"]').click();
document.querySelector('[data-shape="2"]').click();board.querySelector('[data-plan="1"]').click();
document.querySelector('[data-cmd=save]').click();
if(pr.xi[0]!==subKeeper||pr.shape!==2||JSON.parse(localStorage.superayak_kariyer_takim).shape!==2)throw Error('board');
pr.coins++;G.savePro();
if(JSON.parse(localStorage.superayak_kariyer_takim_onceki).coins!==150)throw Error('backup');
out.push([pr.fx.length,new Set(pr.fx.flat().map(String)).size,pr.squad.length]);
window.confirm=()=>true;
pr.coins=3000;G.openHub();goPage('market');
document.querySelector('[data-a=buy]').click();
if(pr.squad.length!==13||pr.coins!==3000||!document.querySelector('[data-a=buy]').disabled)throw Error('market');
goPage('league');if(document.querySelectorAll('.rounds li').length!==18)throw Error('fixtures');goPage('home');
if($('#careerDifficulty'))throw Error('difficulty menu');
document.querySelector('[data-a=jersey][data-i="1"]').click();
if(PRO.jersey!==1)throw Error('jersey');
G.startCareer();if(__S().T[0].pl[4].f.a!==shapes[2][4][0])throw Error('formation');if(__S().D!==DIFF[1]||__S().T[0].kit.c1===myKit().c1)throw Error('match kit or difficulty');
const teamState=__S(),teamPlayers=teamState.T[0].pl;
teamState.ctrl=teamPlayers[1];switchCtrl();
if(teamState.solo||teamState.ctrl===teamPlayers[1])throw Error('team switch');
__S().clock=__S().dur/2;__sim(1);
if(!__S().paused)throw Error('half');
if(document.querySelectorAll('.matchTotals .duel').length!==6||$('.pauseStats'))throw Error('match stats');
$('#management [data-tab=bench]').click();
if(!$('.matchBench')||$('.matchTotals'))throw Error('bench tab');
if($('#management [data-plan]'))throw Error('pause tactics');
const chooseSub=i=>{
 $('#management [data-slot="'+i+'"]').click();
 $('#management [data-reserve]:not(:disabled)').click();
 $('#management [data-confirm]').click();
};
if(management.querySelectorAll('[data-slot]').length!==7||management.querySelectorAll('[data-reserve]').length!==6)throw Error('board');
const startingSeven=pr.xi.join();
chooseSub(0);
if(!teamPlayers[0].sub||!teamPlayers[0].gk||pr.xi.join()!==startingSeven)throw Error('keeper replacement');
document.querySelector('#resume').click();__sim(3);
if(__S().off.length!==1||__S().plan!==1||__S().half!==2)throw Error('sub');
{
 const phase=S.phase;
 S.phase='live';togglePause();chooseSub(1);
 if(S.pendingSubs.length!==1||teamPlayers[1].sub)throw Error('queue');
 $('#management [data-confirm]').click();
 if(S.pendingSubs.length)throw Error('cancel');
 chooseSub(1);chooseSub(2);
 togglePause();S.phase=phase;
 kickoff(S.firstKick);
 if(S.off.length!==3||S.pendingSubs.length||canSub(4,S.bench[0])||new Set(teamPlayers.map(p=>p.src)).size!==7)throw Error('swap limit');
}
for(const type of ['free','penalty']){
 const s=__S(),p=s.T[0].pl[6],q=s.T[1].pl[2];
 s.phase='live';s.ball.owner=p;p.x=type==='free'?55:88;p.y=30;
 q.x=p.x-0.7;q.y=30;q.sdx=1;q.sdy=0;q.slideHit=false;q.slideFoul=false;
 s.ball.x=p.x+1.1;s.ball.y=30;
 slideHit(q);
 // Kayan ayak topa değmeden hücumcuya girdi: hücumcu önce düşer, düdük biraz sonra çalar.
 if(!s.foul||!(p.fall>0)||s.phase!=='live')throw Error('fall '+type);
 __sim(40);
 if(s.next?.type!==type)throw Error('foul '+type);
 __sim(110);
 if(s.phase!=='restart')throw Error('restart');
 const shots=p.ms.sh;
 window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyS'}));__sim(5);
 window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyS'}));__sim(1);
 if(p.ms.sh!==shots+1)throw Error('kick '+type);
}
G.openHub();
if(BALANCE){
 const savedShape=pr.shape;pr.shape=0;
 const totals=[[0,0,0],[0,0,0]];
 for(let i=0;i<24;i++){
  G.startCareer();
  const s=__S();
  s.demo=true;s.T[0].human=false;s.dur=180;
  const roster=G.teamXI(i%KITS.length);
  s.T=[0,1].map(id=>mkTeam(id,G.KITS[i%KITS.length],false,roster));
  s.firstKick=s.T[i%2];kickoff(s.firstKick);
  for(let j=0;j<20000&&s.phase!=='over';j++)__sim(1);
  if(s.phase!=='over')throw Error('balance');
  s.T.forEach((t,k)=>{
   totals[k][0]+=t.score;totals[k][1]+=t.st.sut;totals[k][2]+=t.st.pasOk;
  });
 }
 pr.shape=savedShape;
 out.push(totals);
}
for(let i=0;i<18;i++){
G.startCareer();let s=__S();s.demo=true;s.T[0].human=false;s.dur=DURATION;if(!WANT3D||i===0||i===17)G.render(0);
for(let j=0;j<20000&&s.phase!=='over';j++)__sim(1);
if(s.phase!=='over')throw Error(s.phase);
s.demo=false;__sim(160);if(!s.endShown)throw Error(s.stT);out.push(s.T.map(t=>[t.score,t.st.sut,t.st.isa,t.st.pas,t.st.pasOk]));G.openHub()}
if(pr.history.length!==1||pr.squad[pr.xi[0]].record.games!==18||pr.signed.length)throw Error('records');
out.push([pr.season,pr.week,pr.last,JSON.parse(localStorage.superayak_kariyer_takim).played]);
document.querySelector('[data-a=back]').click();document.querySelector('#practice').click();
G.render(0);__sim(180);goalScored(__S().T[0]);__sim(240);__S().clock=90;__sim(150);
document.querySelector('#highlights button').click();
if(document.querySelector('#highlights canvas').hidden)throw Error('replay');
if(WANT3D){
 const live=__S(),score=live.T.map(t=>t.score).join(),time=live.time,saved=localStorage.superayak_kariyer_takim;
 const seek=document.querySelector('#filmSeek');
 document.querySelector('#watch3d').click();
 const views=new Set();
 for(const part of [.9,.3,1]){
  seek.value=Number(seek.max)*part;
  seek.dispatchEvent(new Event('input'));
  renderFilm(.016);
  const pos=world3D.camera.position.toArray();
  if(!pos.every(Number.isFinite)||!world3D.renderer.info.render.calls||cinema.playing)throw Error('film draw');
  views.add(pos.join());
  document.querySelector('#filmAngle').click();
 }
 document.querySelector('#filmToggle').click();
 renderFilm(.02);
 if(!cinema.playing||views.size!==3||cinema.time<=cinema.start)throw Error(['film seek',cinema.playing,views.size,cinema.start,cinema.time,cinema.end]);
 window.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape'}));
 if(cinema||!document.querySelector('#end').classList.contains('on')||__S()!==live||live.time!==time||
   live.T.map(t=>t.score).join()!==score||saved!==localStorage.superayak_kariyer_takim)throw Error('film state');
}
if(!document.querySelector('#eRes').textContent.includes('hedef'))throw Error('practice');
document.querySelector('#quit2').click();
// Sezonu şampiyon bitiren takıma ödül paketi açılır; kullanıcı gibi pencereyi kapatıp maça geç.
document.querySelector('#reward [data-a=keep]')?.click();document.querySelector('#reward')?.close();
document.querySelector('#start').click();
if(!santra.open||settingsDialog.open)throw Error('Santra');
$('#teams [data-i="3"]').click();$('#opps [data-i="5"]').click();
$('#launch').click();
if(santra.open||__S().T[0].kit.k!==KITS[3].k||__S().T[1].kit.k!==KITS[5].k)throw Error('fixture');
__sim(60);G.render(0);out.push(__S().mode);
// Dribble: topu alan oyuncu kendi çalım yeteneğinin tuşuna basar. Çalım yeteneği yoksa Z çalım başlatmamalı.
for(const key of ['KeyS','Space','Dribble']){
 const s=__S();
 s.demo=true;s.T[0].human=false;
 for(let j=0;j<6000;j++){
  const owner=s.ball.owner;
  if(s.phase==='live'&&owner&&owner.t===s.T[0]&&!owner.gk&&owner.stun<=0&&owner.rec<=0&&owner.slide<=0){
   s.demo=false;s.T[0].human=true;s.ctrl=owner;
   const count=owner.ms.sh,mv=owner.ozel.find(id=>MOVES[id]),code=key==='Dribble'?(mv?ozelKey(mv):'KeyZ'):key;
   window.dispatchEvent(new KeyboardEvent('keydown',{code}));__sim(1);
   window.dispatchEvent(new KeyboardEvent('keyup',{code}));__sim(1);
   if(key==='Dribble'&&!mv&&owner.move)throw Error('dribble without skill');
   if(key==='Space'?owner.nextCut>s.time:key==='Dribble'?mv&&!!owner.move:owner.ms.sh>count)break;
   s.demo=true;s.T[0].human=false;
  }
  __sim(1);
 }
 if(s.demo&&!(key==='Dribble'&&!s.T[0].pl.some(q=>q.ozel.some(id=>MOVES[id]))))throw Error(key);
}
document.querySelector('#touch').classList.add('on');G.render(0);
const saved=JSON.parse(localStorage.superayak_kariyer_takim);
if(single!==localStorage.superayak_kariyer)throw Error('cross save');
PRO=saved;
if(!validPro()||PRO.played!==18||PRO.season!==2)throw Error('reload');
G.openHub();G.startCareer();G.render(0);
if(document.querySelector('#errBox'))throw Error(document.querySelector('#errTx').textContent);
}catch(e){out.push(e.stack)}document.body.innerText='RESULT'+JSON.stringify(out)+'DONE'</script></body>""".replace("WANT3D",str("--webgl" in sys.argv).lower()).replace("BALANCE",str("--balance" in sys.argv).lower()).replace("DURATION","180" if "--season" in sys.argv else "4")),encoding='utf8')
 r=subprocess.run([r'C:\Program Files\Google\Chrome\Application\chrome.exe','--headless','--use-angle=swiftshader' if '--webgl' in sys.argv else '--disable-webgl','--no-first-run','--lang=tr','--user-data-dir='+d+'/profile','--dump-dom',p.as_uri()],capture_output=True,timeout=480)
 results=re.findall('RESULT(.*?)DONE',r.stdout.decode('utf8','replace'),re.S)
 assert results,r.stderr[-500:]
 data=json.loads(results[-1])
 if '--balance' in sys.argv:print('Goals, shots, passes:', data.pop(1))
 print(data[0],data[-2:])
 if len(data)==21:
  print('Season goals/shots/accurate/passes/completed', [sum(t[k] for match in data[1:19] for t in match) for k in range(5)])
 assert data[0]==[18,90,12] and len(data)==21 and data[-1]=='quick' and data[-2][:2]==[2,0] and data[-2][-1]==18
