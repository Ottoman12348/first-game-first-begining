'use strict';
// Oyun (x,y,z) -> Three.js (x,yükseklik,derinlik). Fizik ve kayıtlar ortak kalır.
function makeWorld3D(canvas) {
 const T=THREE, V=T.Vector3;
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(39,1,.12,290);
 const primitives={
   ball:new T.SphereGeometry(1,20,14),
   soft:new T.SphereGeometry(1,10,8),
   detail:new T.SphereGeometry(1,8,6),
   box:new T.BoxGeometry(1,1,1),
   tube:new T.CylinderGeometry(1,1,1,10),
   cone:new T.ConeGeometry(1,1,9),
   curl:new T.IcosahedronGeometry(1,0),
   brim:new T.TorusGeometry(1,.08,6,24),
 };
 const matte=new T.MeshStandardMaterial({roughness:.76}), unlit=new T.MeshBasicMaterial();
 const colorCache=new Map();
 const color=c=>{if(!colorCache.has(c))colorCache.set(c,new T.Color(c));return colorCache.get(c)};
 function node(parent,x=0,y=0,z=0){
  const n=new T.Group();parent.add(n);n.position.set(x,y,z);return n;
 }
 function mesh(parent,geo,mat,x=0,y=0,z=0){
  const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m;
 }
 // Aynı geometriyi paylaşan eklemleri tek çizim çağrısında birleştir.
 function batch(parent,dynamic){
  const tree=new T.Group(),sets=new Map();
  function part(base,type,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,lit=true){
   const o=node(base,x,y,z);
   o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);
   const key=type+lit;
   if(!sets.has(key))sets.set(key,{items:[],geo:primitives[type],mat:lit?matte:unlit});
   sets.get(key).items.push([o,color(c)]);
   return o;
  }
  function sync(){
    tree.updateMatrixWorld(true);
    for(const group of sets.values()){
      if(!group.m){
       const m=group.m=new T.InstancedMesh(group.geo,group.mat,group.items.length);
       parent.add(m);m.frustumCulled=false;
       if(dynamic)m.instanceMatrix.setUsage(T.DynamicDrawUsage);
       group.items.forEach((item,i)=>m.setColorAt(i,item[1]));
      }
      group.items.forEach(([o],i)=>group.m.setMatrixAt(i,o.matrixWorld));
      group.m.instanceMatrix.needsUpdate=true;
    }
  }
  return {tree,part,sync};
 }
 function paint(w,h,fn){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  fn(c.getContext('2d'),w,h);
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;
  tx.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return tx;
 }
 function plane(parent,w,h,tx,x,y,z,rx=0,ry=0,options={}){
   const m=mesh(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx,...options}),x,y,z);
   m.rotation.set(rx,ry,0,'YXZ');return m;
 }
 const shared=new Set([...Object.values(primitives),matte,unlit]);
 function dispose(root){
   if(!root)return;
   root.removeFromParent();
   const resources=new Set();
   root.traverse(o=>{
     if(o.isInstancedMesh)o.dispose();
     if(o.geometry)resources.add(o.geometry);
     if(o.material){resources.add(o.material);if(o.material.map)resources.add(o.material.map)}
   });
   resources.forEach(item=>{if(!shared.has(item))item.dispose()});
 }
 const env={T,V,scene,node,mesh,batch,paint,plane,dispose,shared};
 const sky=new T.HemisphereLight(0xfffaff,0x91acb4,1.92);
 const sun=new T.DirectionalLight(0xffebcd,2.15);
 sun.position.set(-30,54,32);
 const rim=new T.DirectionalLight(0xd7eeff,1.7);rim.position.set(10,14,-32);
 scene.add(sky,sun,rim);
 const stadium=makeStadium3D(env),squad=makeSquad3D(env);
 let width=0,height=0,previous=null;
 const focus=new V(),pos=new V(),pin=new V();
 function project(x,y,z){
   pin.set(x,z,y).project(camera);
   return [(pin.x+1)*W/2,(1-pin.y)*H/2,pin.z];
 }
 function frame(dt){
   const scale=Math.min(DPR,1.5,Math.sqrt(2200000/(W*H)));
   const w=Math.round(scale*W),h=Math.round(scale*H);
   if(!w||!h)return;
   if(w!==width||h!==height){renderer.setSize(w,h,false);width=w;height=h}
   const reset=previous!==S;
   if(reset){
    previous=S;
    stadium.prepare();
    sun.color.set(S.th.night?0xe2edff:0xffecd2);
   }
   const b=S.ball,aspect=W/H;
   camera.aspect=aspect;
   camera.fov=39;
   const demo=S.mode==='demo',show=demo&&$('#menu').classList.contains('on');
   const hero=squad.update(show);
   stadium.update();
   const goal=S.phase==='goal'&&S.goalBy&&S.stT<2.65;
   if(show){
    // Menüde seçilen kulübün oyuncusunu saha kenarından göster.
    const dx=Math.min(.95,Math.max(0,(420/W)*1.7));
    const a=.31*Math.sin(S.time*.32);
    pos.set(hero.x+Math.sin(a)*4.6,1.5+.18*Math.sin(S.time*.56),hero.z+Math.cos(a)*4.6);
    focus.set(hero.x-dx,1.23,hero.z+dx*Math.sin(a));
   }else if(goal){
    const g=S.goalBy,angle=g.bodyAngle;
    const t=2.65-S.stT;
    pos.set(g.x+Math.cos(angle)*4.7,1.22+t*.44,g.y+Math.sin(angle)*4.7);
    focus.set(g.x,1.24,g.y);
    // Yakın planda kamera kale içinden bakmasın.
    if(pos.x<0||pos.x>FW)pos.set(g.x+g.t.dir*-1.8,1.9,g.y+4.7);
   }else{
    const zoom=[1.22,1,.77][CFG.zoom]||1;
    const intro=S.intro?1-eIO(CL((S.time-.25)/1.55,0,1)):0;
    const low=CFG.sideline===1;
    const scale=zoom*CL(1.58/aspect,1,1.65);
    const distance=LE((low?21:31)*scale,69,intro);
    const elevation=LE((low?6.8:14.2)*scale,38,intro);
    const x=CL(cam.x,3,FW-3),z=CL(cam.y+1.25,0,FH);
    const toward=CL((x-FW/2)/40,-1,1);
    // Son üçte kaleyi yandan ve hafif içeriden gör.
    pos.set(x-toward*distance*.26,elevation,z+distance);
    focus.set(x,1+CL(b.z*.36,0,3),z);
   }
   camera.position.copy(pos);
   camera.lookAt(focus);
   camera.updateProjectionMatrix();camera.updateMatrixWorld();
   renderer.render(scene,camera);
   if(demo)return;
   setScreen();
   weather(S.paused?0:dt);
   const v=ctx.createRadialGradient(W/2,H*.46,0,W/2,H*.46,Math.hypot(W,H)*.56);
   v.addColorStop(.48,'rgba(6,18,34,0)');v.addColorStop(1,'rgba(6,18,34,.29)');
   ctx.fillStyle=v;ctx.fillRect(0,0,W,H);
   if(S.intro&&S.time<.85){txt(S.th.ad,W/2,H*.82,'900 24px Nunito, sans-serif','#fff','center');return}
   if(S.ctrl&&!goal){
    const p=S.ctrl,[x,y,z]=project(p.x,p.y,2.68*p.bd.sc+(p.head>0?.5:0));
    if(z<1&&z>-1){
      ctx.save();ctx.font='900 14px Nunito, sans-serif';ctx.textAlign='center';
      ctx.lineWidth=3;ctx.strokeStyle='#091929';ctx.lineJoin='round';
      ctx.strokeText(p.name,x,y-9);ctx.fillStyle='white';ctx.fillText(p.name,x,y-9);
      ctx.fillStyle='#ffdc32';ctx.beginPath();ctx.moveTo(x-5,y-5);ctx.lineTo(x+5,y-5);ctx.lineTo(x,y+2);ctx.fill();
      if(p.charge>0||p.pch>0){
       const power=CL(p.charge>0?p.charge/1.15:(p.pch-.06)/.72,0,1);
       ctx.fillStyle='#071622';ctx.fillRect(x-29,y-35,58,9);
       ctx.fillStyle=power>.82?'#ff7955':'#fbe054';ctx.fillRect(x-27,y-33,54*power,5);
      }
      ctx.restore();
    }
   }
   drawBanners();hud();
 }
 return {frame,project,renderer,camera,scene};
}
