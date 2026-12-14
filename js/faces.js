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
// Eye midpoint, eye height, left and right temples and chin in 200-unit cells.
const faceTiles=[
 [130,115,56,179,188],[129,111,54,180,185],[126,108,58,179,191],[132,109,56,180,188],
 [132,114,54,182,189],[131,110,66,179,186],[131,112,67,178,186],[133,96,55,182,186],
 [130,116,55,182,189],[128,110,60,175,188],[134,117,67,183,191],[130,102,62,180,187],
 [134,112,58,181,193],[129,112,57,178,184],[131,106,53,181,191],[129,110,62,179,190]
].map(([cx,cy,left,right,chin],hair)=>({
 cx,cy,left,right,chin,hair,skin:headTones[hair],tone:hairTones[hair],
 image:headAtlas,unit:800,x:hair%4*200,y:Math.floor(hair/4)*200
}));
function playerFace(sp){
 if(!sp||sp.img)return null;
 return matchFaces[sp.faceId]||faceTiles[sp.portrait]||faceTiles[0];

}
function assignReference(sp,i){
 sp.faceId=i;
 sp.portrait=matchFaces[i].hair;
}
function dressQuickSquad(squad,xi,id){
 // Four featured outfield players and a keeper, independent of shirt numbers.
 const positions=[4,6,3,5,1,2];
 if(id%2===0)assignReference(squad[xi[0]],0);
 for(let i=0;i<4;i++)assignReference(squad[xi[positions[(i+id)%6]]],1+(i+id)%4);
}
const faceMaps=new Map();
function faceSurface(T,ref,shared,skin){
 let map=faceMaps.get(ref);
 if(!map){
   const canvas=document.createElement('canvas');
   canvas.width=canvas.height=320;
   const g=canvas.getContext('2d');
   map=new T.CanvasTexture(canvas);
   map.colorSpace=T.SRGBColorSpace;
   faceMaps.set(ref,map);
   shared.add(map);
   function draw(){
     const scale=ref.image.naturalWidth/(ref.unit||1024);
     const h=(ref.chin-ref.cy)*scale;
     const y=((ref.y||0)+ref.cy)*scale-h;
     // Rectify the near and far halves of the three-quarter portrait separately.
     for(const side of [-1,1]){
       const w=(side<0?ref.cx-ref.left:ref.right-ref.cx)*scale;
       const x=((ref.x||0)+ref.cx)*scale-(side<0?w:0);
       g.drawImage(ref.image,x,y,w,h*2,side<0?0:160,0,160,320);
     }
     g.globalCompositeOperation='destination-in';
     g.translate(160,160);g.scale(158,146);
     const fade=g.createRadialGradient(0,0,0,0,0,1);
     fade.addColorStop(0,'white');fade.addColorStop(.66,'white');fade.addColorStop(1,'transparent');
     g.fillStyle=fade;g.fillRect(-2,-2,4,4);
     map.needsUpdate=true;
   }
   if(ref.image.naturalWidth)draw();else ref.image.addEventListener('load',draw,{once:true});
 }
 const geo=new T.SphereGeometry(1,32,22,0,Math.PI);
 const pos=geo.attributes.position,uv=geo.attributes.uv;
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i);
   uv.setXY(i,.5+x*.556,.5+y*.57);
   pos.setXYZ(i,x*.469,y*.488,pos.getZ(i)*.45);
 }
 const m=new T.Mesh(geo,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
 // Recolour only warm skin pixels. Keep the original eyes, teeth, shading and expression.
 if(skin!==ref.skin){
   const base=new T.Color(ref.skin),target=new T.Color(skin);
   m.material.onBeforeCompile=shader=>{
     shader.uniforms.baseSkin={value:base};
     shader.uniforms.newSkin={value:target};
     shader.fragmentShader='uniform vec3 baseSkin, newSkin;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
       #include <map_fragment>
       vec3 c=diffuseColor.rgb;
       float amount=smoothstep(.025,.13,c.r-c.b)*smoothstep(.015,.075,c.r);
       amount*=1.-smoothstep(.32,.65,c.b/max(.01,c.r));
       amount*=smoothstep(-.02,.08,c.g-c.b);
       float light=dot(c,vec3(.3,.6,.1))/max(.015,dot(baseSkin,vec3(.3,.6,.1)));
       vec3 tint=newSkin*pow(max(.001,light),.78);
       diffuseColor.rgb=mix(c,tint,amount*.92);
     `);
   };
 }
 m.matrixAutoUpdate=false;
 return m;
}
