'use strict';
// Işık olayları simülasyon zamanıyla saklanır. Duraklatma ve geri sarma süreyi değiştirmez.
function flare(p,kind,life=.91){
  if(p.rar>=2)p.flare={kind,at:S.time,life};
}
function auraPower(p,t){
  const a=p.flare,age=a?t-a.at:-1;
  if(age<0||age>a.life)return 0;
  return (1-ease(win(age,a.life*.36,a.life)))*(.7+.3*ease(win(age,0,.1)));
}
function ballAura(b,t){
  if(b.owner)return 0;
  if(b.ozel==='verkac')return b.v2?.by.rar??b.intended?.rar??0;
  const p=b.last;
  if(!p||p.rar<2||!p.flare||t-p.flare.at>2.45)return 0;
  const shot=b.superBy===p&&b.shotBy===p.t;
  const tackle=p.flare.kind==='kapan'&&t-p.flare.at<.75;
  return (b.ozel||shot||tackle)?p.rar:0;
}
function createAuras({T,scene,paint,plane}){
 const mist=paint(128,128,c=>{
   const g=c.createRadialGradient(64,64,0,64,64,64);
   g.addColorStop(0,'white');g.addColorStop(.45,'#fffc');g.addColorStop(.68,'#fff7');g.addColorStop(1,'#fff0');
   c.fillStyle=g;c.fillRect(0,0,128,128);
 });
 const orbit=paint(256,256,c=>{
   for(const [radius,start,end,width] of [[79,0,6.29,8],[101,0,2.45,3],[101,3.14,5.6,3],[114,1,1.4,5],[114,4.14,4.54,5]]){
     c.beginPath();c.arc(128,128,radius,start,end);
     c.shadowBlur=10;c.strokeStyle=c.shadowColor='white';c.lineWidth=width;c.stroke();
   }
 });
 const options={transparent:true,depthWrite:false};
 const palette=RAR.map(r=>new T.Color(r.c));
 const pool=[];
 const comet=new T.Sprite(new T.SpriteMaterial({...options,map:mist}));
 scene.add(comet);
 function make(){
   const ground=(map,y)=>plane(scene,1,1,map,0,y,0,-PI/2,0,options);
   return {halo:ground(mist,.027),ring:ground(orbit,.036)};
 }
 return function updateAuras(state,show,ballTier){
   const t=state.time,ball=state.ball;
   let n=0;
   for(const team of state.T)for(const p of team.pl){
     if(show||p.rar<2)continue;
     const fx=pool[n]??=make();
     const {halo,ring}=fx,ink=palette[p.rar];
     n++;
     const burst=auraPower(p,t),phase=t*3+p.i*4.2;
     const special=p.flare?.kind,dribble=special==='dribble';
     const power=burst+.24*(p.superWind>0?1:0);
     // Her iki katman da çime paralel. Özel hareketlerde yalnızca çap ve yoğunluk değişir.
     halo.visible=ring.visible=true;
     halo.material.color.copy(ink);ring.material.color.copy(ink);
     halo.material.opacity=.37+power*.26;
     halo.position.set(p.x,.027,p.y);
     halo.scale.setScalar(1.74+power*.42);
     ring.material.opacity=.57+power*.29;
     ring.position.set(p.x,.036,p.y);
     ring.rotation.y=phase*.18+power*(dribble?2:1);
     ring.scale.setScalar(1.86+power*.48);
   }
   for(;n<pool.length;n++)pool[n].ring.visible=pool[n].halo.visible=false;
   comet.visible=ballTier>=2;
   if(comet.visible){
     comet.material.color.copy(palette[ballTier]);comet.material.opacity=.56;
     comet.scale.setScalar(1.25+.06*Math.sin(t*29));
     comet.position.set(ball.x,.26+ball.z,ball.y);
   }
 };
}
