'use strict';
// Özgün 32 ölçülük stadyum marşı. Yerel dosyadan açıldığında da çalar.
const menuMusic=(()=>{
 const track=new Audio('js/volley.wav');
 track.loop=true;
 track.preload='auto';
 let fade;
 function sync(){
   const lobby=$('#menu').classList.contains('on')||$('#hub').classList.contains('on');
   const volume=(CFG.volume??50)/100;
   clearInterval(fade);
   if(!SFX.ac||SFX.mute||!volume||CFG.music===false||document.hidden||$('#reward[open]')){
     track.pause();
     return;
   }
   const target=volume*(lobby ? .58:.16);
   if(track.paused){
     track.volume=0;
     track.play().catch(()=>{});
   }
   fade=setInterval(()=>{
     const delta=target-track.volume;
     if(Math.abs(delta)<.006){track.volume=target;clearInterval(fade)}
     else track.volume+=delta*.2;
   },40);
 }
 $('#volume').addEventListener('input',()=>queueMicrotask(sync));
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
