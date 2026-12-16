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
 const motes=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(options),14*22);
 motes.frustumCulled=false;motes.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(motes);
 const temp=new T.Object3D();
 function sprite(){
   const body=new T.Sprite(new T.SpriteMaterial({...options,map:mist}));
   scene.add(body);
   return body;
 }
 const comet=sprite();
 function make(){
   const halo=sprite(),ring=plane(scene,1,1,orbit,0,.036,0,-PI/2,0,options);
   return {halo,ring};
 }
 return function updateAuras(state,show,ballTier){
   const t=state.time,ball=state.ball;
   let n=0,count=0;
   for(const team of state.T)for(const p of team.pl){
     if(show||p.rar<2)continue;
     const fx=pool[n]??=make();
     const {halo,ring}=fx,ink=palette[p.rar];
     n++;
     const burst=auraPower(p,t),phase=t*3+p.i*4.2;
     const special=p.flare?.kind,dribble=special==='dribble';
     const power=burst+.24*(p.superWind>0?1:0);
     const width=2.31+Math.sin(phase)*.1+power*1.04;
     halo.visible=ring.visible=true;
     halo.material.color.copy(ink);ring.material.color.copy(ink);
     halo.material.opacity=.56+.06*Math.sin(phase)+power*.29;
     // Aydınlık tabaka yüzü örtmesin. Derinlik testi önündeki modeli korur.
     halo.position.set(p.x,.99,p.y);
     halo.scale.set(width,2.95+power*1.1,1);
     ring.material.opacity=.96;
     ring.position.set(p.x,.038,p.y);
     ring.rotation.y=phase*.45+power*(dribble?2:1);
     ring.scale.setScalar(2.47+power*(dribble?1.5:1.15));
     const sparks=6+Math.round(power*13);
     for(let j=0;j<sparks;j++){
       const u=(j*.618+t*(.65+.08*(j%4))+p.i*.32)%1;
       const angle=j*2.4+phase*(dribble&&burst?.98:.44);
       const radius=.63+.18*Math.sin(PI*u)+power*(.25+.47*u);
       const drag=(special==='kapan'||dribble)?power*u*.16:0;
       temp.position.set(p.x+Math.cos(angle)*radius-(p.vx||0)*drag,.08+u*(1.22+power*1.37),p.y+Math.sin(angle)*radius-(p.vy||0)*drag);
       const r=(.044+.035*power)*Math.sin(u*PI);
       temp.rotation.set(0,angle,Math.sin(angle)*(.16+power*.48));
       temp.scale.set(r,r*(1.65+power*(dribble?2:4)),r);
       temp.updateMatrix();motes.setMatrixAt(count,temp.matrix);motes.setColorAt(count++,ink);
     }
   }
   for(;n<pool.length;n++)pool[n].ring.visible=pool[n].halo.visible=false;
   motes.count=count;motes.instanceMatrix.needsUpdate=true;
   if(count)motes.instanceColor.needsUpdate=true;
   comet.visible=ballTier>=2;
   if(comet.visible){
     comet.material.color.copy(palette[ballTier]);comet.material.opacity=.85;
     comet.scale.setScalar(1.8+.12*Math.sin(t*29));
     comet.position.set(ball.x,.26+ball.z,ball.y);
   }
 };
}
