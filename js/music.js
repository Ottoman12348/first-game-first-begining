'use strict';
// Dört ölçülük soru, dört ölçülük cevap. Sesleri AudioContext saatiyle kısa bloklarda sırala.
const menuMusic=(()=>{
 const chords=[[50,57,61,66],[45,52,59,64],[47,54,57,62],[43,50,57,59]];
 const hook=[
  [78,0,76,74,0,69,74,76],[0,73,76,0,81,0,76,0],
  [78,0,74,71,0,74,78,0],[79,78,0,74,0,71,0,0],
  [0,69,74,0,78,0,81,83],[81,0,76,73,0,69,73,76],
  [78,0,81,78,0,74,71,0],[74,0,76,0,74,0,0,0]
 ];
 let bus,timer,next,step;
 function note(t,f,d,v,type='sine',end=0){
   const c=SFX.ac,o=c.createOscillator(),g=c.createGain();
   o.type=type;o.frequency.setValueAtTime(f,t);
   if(end)o.frequency.exponentialRampToValueAtTime(end,t+d);
   g.gain.setValueAtTime(0,t);
   g.gain.linearRampToValueAtTime(v,t+.008);
   g.gain.exponentialRampToValueAtTime(.0001,t+d);
   o.connect(g);g.connect(bus);o.start(t);o.stop(t+d+.01);
 }
 const hz=n=>440*2**((n-69)/12);
 function schedule(){
   const now=SFX.ac.currentTime;
   if(next<now)next=now+.03;
   while(next<now+.25){
     const bar=step>>3,i=step%8,c=chords[bar%4],t=next+(i%2)*.014;
     const n=hook[bar][i];
     if(n){
       note(t,hz(n),.49,.075,'triangle');note(t,hz(n)*2,.18,.013);
       note(t+.39,hz(n),.32,.012);
     }
     if([1,4,7].includes(i))for(const m of c.slice(1))note(t,hz(m),.5,.044);
     if([0,3,5].includes(i))note(t,hz(c[0]-12+(i===3?7:0)),.54,.135);
     if(i===0||i===4)note(t,128,.19,.165,'sine',38);
     if(i===2||i===6){
       note(t,414,.09,.065,'triangle',247);note(t+.014,818,.065,.027);
     }
     next+=30/112;step=(step+1)%64;
   }
 }
 function sync(){
   const c=SFX.ac;
   if(!c)return;
   const t=c.currentTime;
   const inLobby=$('#menu').classList.contains('on')||$('#hub').classList.contains('on');
   if(!inLobby||$('#reward[open]')||SFX.mute||CFG.music===false||document.hidden){
     if(bus){
       const old=bus;bus=null;clearInterval(timer);
       old.gain.cancelScheduledValues(t);old.gain.setTargetAtTime(0,t,.055);
       setTimeout(()=>old.disconnect(),420);
     }
   }else if(!bus){
     bus=c.createGain();bus.gain.value=0;bus.connect(SFX.m);
     bus.gain.setTargetAtTime(.84,t,.16);
     next=t+.04;step=0;schedule();timer=setInterval(schedule,100);
   }
 }
 return {sync};
})();
$('#music').checked=CFG.music!==false;
$('#music').onchange=e=>{CFG.music=e.target.checked;save();menuMusic.sync()};
document.addEventListener('visibilitychange',menuMusic.sync);
const audioScreens=new MutationObserver(menuMusic.sync);
for(const id of ['#menu','#hub'])audioScreens.observe($(id),{attributeFilter:['class']});
audioScreens.observe($('#hubIn'),{childList:true,subtree:true,attributeFilter:['open']});
function unlockAudio(){
 SFX.init();
 if(SFX.ac?.state==='suspended')SFX.ac.resume().catch(()=>{});
 menuMusic.sync();
}
document.addEventListener('pointerdown',unlockAudio,true);
document.addEventListener('keydown',e=>{if(!e.repeat)unlockAudio()},true);
document.addEventListener('click',e=>{
 if(!e.target.closest('button:not(:disabled)')||SFX.mute||!SFX.ac)return;
 SFX.tone('sine',256,115,.28,.33);
 SFX.tone('triangle',511,356,.155,.071);
 SFX.tone('sine',905,690,.092,.042,.014);
},true);
