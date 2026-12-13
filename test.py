import shutil,sys,json,tempfile,pathlib,subprocess,re
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as d:
 p=pathlib.Path(d)/'test.html'
 h=re.sub('<link [^>]+>','',pathlib.Path('index.html').read_text(encoding='utf8'))
 shutil.copytree('js',p.parent/'js')
 shutil.copy('style.css',p.parent)
 p.write_text(h.replace('</body>',"""<script>
let out=[];try{
let G=__G;G.SFX.play=()=>{};G.SFX.init=()=>{};G.newPro(0);G.openHub();
let pr=G.pro();
pr.coins++;G.savePro();
if(JSON.parse(localStorage.superayak_kariyer_onceki).coins!==150)throw Error('backup');
out.push([pr.fx.length,new Set(pr.fx.flat().map(String)).size,pr.squad.length]);
window.confirm=()=>true;
pr.coins=3000;G.openHub();
document.querySelector('[data-a=buy]').click();
if(pr.squad.length!==13||pr.coins>=3000||!document.querySelector('[data-a=buy]').disabled)throw Error('market');
G.startCareer();__S().clock=__S().dur/2;__sim(1);
if(!__S().paused)throw Error('half');
document.querySelector('[data-plan="1"]').click();
const sub=document.querySelector('[data-sub]');
sub.selectedIndex=1;sub.dispatchEvent(new Event('change',{bubbles:true}));
document.querySelector('#resume').click();__sim(3);
if(__S().off.length!==1||__S().plan!==1||__S().half!==2)throw Error('sub');
G.openHub();
for(let i=0;i<14;i++){
G.startCareer();let s=__S();s.demo=true;s.T[0].human=false;s.dur=DURATION;G.render(0);
for(let j=0;j<20000&&s.phase!=='over';j++)__sim(1);
if(s.phase!=='over')throw Error(s.phase);
s.demo=false;__sim(160);if(!s.endShown)throw Error(s.stT);out.push(s.T.map(t=>[t.score,t.st.sut,t.st.isa,t.st.pas,t.st.pasOk]));G.openHub()}
if(pr.history.length!==1||pr.squad[pr.xi[0]].record.games!==14||pr.signed.length)throw Error('records');
out.push([pr.season,pr.week,pr.last,JSON.parse(localStorage.superayak_kariyer).played]);
document.querySelector('[data-a=back]').click();document.querySelector('#practice').click();
G.render(0);__S().clock=90;__sim(150);
if(!document.querySelector('#eRes').textContent.includes('hedef'))throw Error('practice');
document.querySelector('#quit2').click();
document.querySelector('#start').click();__sim(60);G.render(0);out.push(__S().mode);
for(const key of ['KeyA','KeyC','Space']){
 const s=__S();
 s.demo=true;s.T[0].human=false;
 for(let j=0;j<6000;j++){
  const owner=s.ball.owner;
  if(s.phase==='live'&&owner&&owner.t===s.T[0]&&!owner.gk&&owner.stun<=0&&owner.rec<=0&&owner.slide<=0){
   s.demo=false;s.T[0].human=true;s.ctrl=owner;
   const count=owner.ms.sh;
   window.dispatchEvent(new KeyboardEvent('keydown',{code:key}));__sim(1);
   window.dispatchEvent(new KeyboardEvent('keyup',{code:key}));__sim(1);
   if(key==='Space'?owner.nextCut>s.time:owner.ms.sh>count)break;
   s.demo=true;s.T[0].human=false;
  }
  __sim(1);
 }
 if(s.demo)throw Error(key);
}
}catch(e){out.push(e.stack)}document.body.innerText='RESULT'+JSON.stringify(out)+'DONE'</script></body>""".replace("DURATION","180" if "--season" in sys.argv else "4")),encoding='utf8')
 r=subprocess.run([r'C:\Program Files\Google\Chrome\Application\chrome.exe','--headless','--disable-gpu','--no-first-run','--user-data-dir='+d+'/profile','--dump-dom',p.as_uri()],capture_output=True,timeout=50)
 results=re.findall('RESULT(.*?)DONE',r.stdout.decode('utf8','replace'),re.S)
 assert results,r.stderr[-500:]
 data=json.loads(results[-1])
 print(data[0],data[-2:])
 assert data[0]==[14,56,12] and len(data)==17 and data[-1]=='quick' and data[-2][:2]==[2,0] and data[-2][-1]==14
