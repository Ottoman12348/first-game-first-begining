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
 // A single opaque head. The portrait fades into the cheeks and ends below the hairline.
 const geo=new T.SphereGeometry(1,48,32);
 const pos=geo.attributes.position,uv=geo.attributes.uv;
 const jaw=[3,7,14].includes(ref.hair)?1.055:.98;
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
   const cheek=Math.exp(-((y+.26)**2)*7);
   const nose=Math.exp(-x*x*53-(y+.135)**2*49);
   uv.setXY(i,.5+x*.536,z>0?.5+y*.555:-1);
   pos.setXYZ(i,x*.461*(1+cheek*(jaw-.96)),y*.478,
     z*.448+Math.max(0,z)*(.047*nose+.022*cheek));
 }
 geo.computeVertexNormals();
 const material=new T.MeshStandardMaterial({map,roughness:.86});
 const blink={value:0};
 material.onBeforeCompile=shader=>{
   shader.uniforms.baseSkin={value:new T.Color(ref.skin)};
   shader.uniforms.newSkin={value:new T.Color(skin)};
   shader.uniforms.blink=blink;
   shader.fragmentShader='uniform vec3 baseSkin,newSkin; uniform float blink;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
     vec2 uvFace=vMapUv;
     float eyeX=abs(uvFace.x-.5);
     float eyeMask=smoothstep(.045,.115,eyeX)*(1.-smoothstep(.305,.38,eyeX));
     float dy=uvFace.y-.5;
     float lid=max(0.,1.-abs(dy)/.112);
     uvFace.y+=blink*eyeMask*lid*.088*tanh(dy*64.);
     vec4 texel=texture2D(map,uvFace);
     vec3 c=texel.rgb;
     float skinMask=smoothstep(.025,.13,c.r-c.b)*smoothstep(.015,.075,c.r);
     skinMask*=1.-smoothstep(.32,.65,c.b/max(.01,c.r));
     skinMask*=smoothstep(-.02,.08,c.g-c.b);
     float lum=dot(c,vec3(.3,.6,.1))/max(.015,dot(baseSkin,vec3(.3,.6,.1)));
     vec3 tint=newSkin*pow(max(.001,lum),.84);
     c=mix(c,tint,skinMask*.84);
     float top=.65+.067*smoothstep(.035,.16,eyeX)-.05*eyeX;
     float mask=texel.a*(1.-smoothstep(top-.052,top,uvFace.y));
     diffuseColor.rgb=mix(newSkin,c,mask);
   `);
 };
 const m=new T.Mesh(geo,material);
 m.userData.blink=blink;
 m.matrixAutoUpdate=false;
 return m;
}

// Follow the skull from temples to nape. The band is a separate fitted strip above the hair.
function hairShell(T,hair,style,band){
 const group=new T.Group();
 group.matrixAutoUpdate=false;
 function layer(color,strip){
   const coords=[],indices=[],rows=strip?4:14,cols=48;
   for(let j=0;j<=rows;j++){
     for(let i=0;i<=cols;i++){
       const theta=i*2*Math.PI/cols,x=Math.sin(theta),z=Math.cos(theta);
       const edge=.088+.313*z+.147*Math.max(0,z)**2;
       const angle=strip?.395+.167*j/rows:edge+(Math.PI/2-edge)*j/rows;
       const thick=strip?(style===7?.013:.055):.024+.035*j/rows;
       const r=Math.cos(angle);
       coords.push(x*r*(.466+thick),Math.sin(angle)*(.48+thick),z*r*(.454+thick));
       if(i<cols&&j<rows){
         const a=j*(cols+1)+i,b=a+cols+1;
         indices.push(a,a+1,b,b,a+1,b+1);
       }
     }
   }
   const geometry=new T.BufferGeometry();
   geometry.setAttribute('position',new T.Float32BufferAttribute(coords,3));
   geometry.setIndex(indices);geometry.computeVertexNormals();
   group.add(new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.83,side:T.DoubleSide})));
 }
 if(style!==7)layer(hair,false);
 if(band)layer(band,true);
 return group;
}
