'use strict';
// Source coordinates in each 1024px sheet: eye line, face edges, chin, hair and complexion.
const matchFaces=[
 [510,175,402,618,332,7,'#935535','#241c20'],
 [575,277,398,687,454,3,'#e59962','#30222a'],
 [547,265,363,675,445,1,'#b45e38','#291a1e'],
 [551,299,395,659,448,2,'#ec9f68','#8c4628'],
 [566,261,405,671,427,4,'#f0a873','#e69f51']
].map(([cx,cy,left,right,chin,hair,skin,tone],i)=>{
 const image=new Image();
 image.src=matchSources[i];
 return {cx,cy,left,right,chin,hair,skin,tone,image};
});
function matchFace(no,kit){
 const i=Math.max(0,KITS.findIndex(k=>k.k===kit.k));
 if(no===1)return i%2===0?matchFaces[0]:null;
 const index=[9,11,8,7,10,3,4,17].indexOf(no);
 return index<0?null:matchFaces[1+(index+i)%8];
}
function faceSurface(T,ref){
 const geo=new T.SphereGeometry(1,44,32,0,Math.PI);
 const pos=geo.attributes.position,uv=geo.attributes.uv;
 // Sample each half separately because the portraits are turned toward the camera.
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
 const ctx=canvas.getContext('2d');
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 function draw(){
 ctx.drawImage(ref.image,0,0,512,512);

 ctx.globalCompositeOperation='destination-in';
 ctx.save();ctx.translate((ref.left+ref.right)/4,ref.cy/2);ctx.scale((ref.right-ref.left)*.235,(ref.chin-ref.cy)*.49);
 const fade=ctx.createRadialGradient(0,0,0,0,0,1);
 fade.addColorStop(0,'white');fade.addColorStop(.71,'white');fade.addColorStop(1,'transparent');
 ctx.fillStyle=fade;ctx.fillRect(-6,-6,12,12);ctx.restore();map.needsUpdate=true;
 }
 if(ref.image.naturalWidth)draw();else ref.image.addEventListener('load',draw,{once:true});
 for(let i=0;i<pos.count;i++){
 const x=pos.getX(i),y=pos.getY(i);
 uv.setXY(i,(ref.cx+x*(x<0?ref.cx-ref.left:ref.right-ref.cx)*1.12)/1024,1-(ref.cy-y*(ref.chin-ref.cy)*1.19)/1024);
 pos.setXYZ(i,x*.467,y*.486,pos.getZ(i)*.448);
 }
 const m=new T.Mesh(geo,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
 m.matrixAutoUpdate=false;return m;
}
