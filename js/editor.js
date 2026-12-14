'use strict';
const FIMG = new Map();
function faceImg(src) {
  let im = FIMG.get(src);
  if (!im) {
    im = new Image();
    im.onload = () => {
      if ($('#hub').classList.contains('on')) drawPortraits();
      if (ED) edPreview();
    };
    im.src = src;
    FIMG.set(src, im);
  }
  return im.complete && im.naturalWidth ? im : null;
}
/* ---------- yüz ve forma editörü ---------- */
let ED = null;

// Görünüm fiziği ve oyuncu istatistiklerini değiştirmez.
const builds=[
 {name:'Çevik',w:.94,leg:1.04,hd:.95},
 {name:'Dengeli',w:1.06,leg:1,hd:1},
 {name:'Güçlü',w:1.21,leg:.97,hd:1.02},
 {name:'Uzun',w:1.02,leg:1.17,hd:.95}
];
function defaultBuild(p){
 return p.pos==='KL'?2:[1,0,0,2,1,3,1,2,2,0,3,1,2,3,2,0][p.portrait]??1;
}
function visualShape(p){
 const b=builds[p.look?.build]||builds[defaultBuild(p)],base=bodyOf(p);
 return {w:b.w*.8+base.w*.2,leg:b.leg*.8+base.leg*.2,hd:b.hd*.8+base.hd*.2};
}
function openEd(fresh=false){
 if(teamCareer||!PRO||PRO.hero!=null)return;
 ED={fresh,angle:-.24,close:false};
 $('#edTitle').textContent='Futbolcunu oluştur';
 $('#edSave').textContent='Kariyere başla';
 $('#edCancel').textContent=fresh?'Kulüp seçimine dön':'Ana menü';
 $('#hub').inert=true;
 show('#edit',true);
 pickStarter(heroSlot());
 $('#edit .edr').scrollTop=0;
 $('#edName').focus();
}
function pickStarter(slot){
 ED.slot=slot;
 ED.sp=PRO.squad[PRO.xi[slot]];
 ED.f={...ED.sp,look:{...ED.sp.look}};
 $('#edName').value=ED.sp.name;
 edRender();
}
function edClose(saved=false){
 if(!ED)return;
 const fresh=ED.fresh;
 ED=null;
 show('#edit',false);
 $('#hub').inert=false;
 if(saved){renderHub();return}
 if(fresh){PRO=null;renderHub();return}
 show('#hub',false);show('#menu',true);drawMenu();
}
function edRender(){
 const p=ED.f,id=p.portrait??0,l=p.look,ref=matchFaces[p.faceId];
 const choices=(field,list,current)=>`<div class="lookChoices">${list.map(([value,name])=>
   `<button class="mini" data-f="${field}" data-v="${value}" aria-pressed="${value===current}">${name}</button>`).join('')}</div>`;
 const colors=(field,palette,current)=>`<div class="palette">${palette.map(c=>
   `<button aria-label="${field} ${c}" data-f="${field}" data-v="${c}" style="background:${c}" aria-pressed="${c===current}"></button>`).join('')}</div>`;
 $('#edBody').innerHTML=`<h3>Mevki ve forma · ${esc(myKit().ad)}</h3>
 <div class="starterGrid">${PRO.xi.slice(1).map((j,i)=>`<button class="mini" data-f="starter" data-v="${i+1}" aria-pressed="${ED.slot===i+1}"><b>#${PRO.squad[j].no}</b> ${ROLE[FORM[i+1].r]}<small>${esc(PRO.squad[j].name)} · ${ovr(PRO.squad[j])}</small></button>`).join('')}</div>
 <h3>Öne çıkan yüzler</h3><div class="faceSet featuredFaces">${matchFaces.map((ref,i)=>
  `<button aria-label="Yıldız ${i+1}" data-f="faceId" data-v="${i}" class="pickFace ${p.faceId===i?'active':''}"></button>`).join('')}</div>
 <h3>Yüz profili</h3><div class="faceSet">${Array.from({length:16},(_,i)=>
  `<button aria-label="Profil ${i+1}" data-f="portrait" data-v="${i}" class="pickFace ${!p.img&&p.faceId==null&&id===i?'active':''}" style="background-position:${i%4*100/3}% ${Math.floor(i/4)*100/3}%"></button>`).join('')}</div>
 <h3>Vücut</h3>${choices('build',builds.map((b,i)=>[i,b.name]),l.build??defaultBuild(p))}
 <h3>Ten</h3>${colors('skin',[...new Set([ref?.skin||headTones[id],'#f5c59c','#e0a578','#bd754b','#8e502f','#603424','#402520'])].filter(Boolean),l.skin||ref?.skin||headTones[id])}
 <h3>Saç modeli</h3>${choices('style',[[0,'Dikenli'],[1,'Örgü'],[2,'Kıvırcık'],[8,'Kısa'],[10,'Topuz'],[7,'Saçsız']],l.style??id)}
 <h3>Saç rengi</h3>${colors('hair',[...new Set([ref?.tone||hairTones[id],'#211819','#613822','#ac5929','#ebb361','#c8c7c2'])].filter(Boolean),l.hair||ref?.tone||hairTones[id])}
`;
 for(const button of document.querySelectorAll('.faceSet button')){
   if(!world3D){
     if(button.dataset.f==='faceId')button.style.background='url('+matchSources[button.dataset.v]+') top center / 200%';
     continue;
   }
   const value=+button.dataset.v;
   const sample={...p,img:null,faceId:null,portrait:value,look:undefined};
   if(button.dataset.f==='faceId')assignReference(sample,value);
   paintHead(button,sample,myKit());
 }
 $('#edViews').hidden=!world3D;
 $('#edInfo').textContent=!world3D?'3D önizleme için WebGL gerekli.':clubModels.has(modelKey(myKit(),p.no))?'Sahada özel GLB etkin. Bu tasarımı kullanmak için kadrodan GLB’yi kaldır.':'';
 edPreview();
}
// Küçük portreler maçtaki aynı iskeletten üretilir.
const portraitCache=new Map();
function miniPortrait(sp,kit){
 const key=JSON.stringify([sp.portrait,sp.faceId,sp.look,sp.gear?.band,kit.k,sp.acc,sp.accC,sp.pos==='KL']);
 if(!portraitCache.has(key)){
   const canvas=document.createElement('canvas');
   canvas.width=canvas.height=100;
   world3D.portrait(canvas,sp,kit,.18,true);
   if(portraitCache.size>=96)portraitCache.delete(portraitCache.keys().next().value);
   portraitCache.set(key,canvas);
 }
 return portraitCache.get(key);
}
function paintHead(container,sp,kit){
 const c=document.createElement('canvas');
 c.width=c.height=100;
 c.getContext('2d').drawImage(miniPortrait(sp,kit),0,0);
 container.replaceChildren(c);
}
function edPreview(){
 if(!ED)return;
 const canvas=$('#edCv');
 if(world3D)world3D.portrait(canvas,ED.f,myKit(),ED.angle,ED.close);
 else{
   const g=canvas.getContext('2d'),i=Math.max(0,ED.f.portrait||0);
   g.clearRect(0,0,480,520);
   if(headAtlas.naturalWidth)g.drawImage(headAtlas,i%4*headAtlas.naturalWidth/4,Math.floor(i/4)*headAtlas.naturalHeight/4,headAtlas.naturalWidth/4,headAtlas.naturalHeight/4,60,80,360,360);
 }
}
$('#edBody').onclick=e=>{
 const btn=e.target.closest('[data-f]');
 if(!btn||!ED)return;
 const {f,v}=btn.dataset;
 if(f==='starter'){if(+v!==ED.slot)pickStarter(+v);return}
 if(f==='faceId'||f==='portrait'){
   ED.f.faceId=null;
   ED.f.portrait=+v; ED.f.img=null; ED.f.look={};
   if(f==='faceId')assignReference(ED.f,+v);
 }else ED.f.look[f]=v.startsWith('#')?v:+v;
 edRender();
};
$('#edViews').onclick=e=>{
 const btn=e.target.closest('button');
 if(!btn||!ED)return;
 ED.close=btn.dataset.view==='face';
 ED.angle=Number(btn.dataset.view)||0;
 edPreview();
};
$('#edRnd').onclick=()=>{
 ED.f.faceId=null;
 ED.f.portrait=Math.floor(Math.random()*16);
 ED.f.img=null;
 ED.f.look={build:Math.floor(Math.random()*4),hair:pick(hairTones)};
 edRender();
};
$('#edCancel').onclick=()=>edClose();
$('#edSave').onclick=()=>{
 if(!ED)return;
 const index=PRO.xi[ED.slot];
 PRO.hero=ED.slot;
 ED.f.name=$('#edName').value.trim().slice(0,12)||ED.sp.name;
 PRO.squad[index]=ED.f;
 if(!savePro()){
   PRO.squad[index]=ED.sp;
   delete PRO.hero;
   $('#edTitle').textContent='Kaydedilemedi';
   return;
 }
 HSEL=index;
 edClose(true);
};
