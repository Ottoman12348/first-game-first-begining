'use strict';
// Import local, self-contained GLB files. Keep binary data out of career saves.
const clubModels=new Map();
const modelKey=(kit,no)=>(kit.modelId||kit.k)+'-'+no;
function modelStore(key,bytes){
 return new Promise((resolve,reject)=>{
 const req=indexedDB.open('superayak-models',1);
 req.onupgradeneeded=()=>req.result.createObjectStore('shirts');
 req.onerror=()=>reject(req.error);
 req.onsuccess=()=>{
 const db=req.result,tx=db.transaction('shirts','readwrite'),store=tx.objectStore('shirts');
 const result=!key?store.getAllKeys():bytes===undefined?store.get(key):bytes===null?store.delete(key):store.put(bytes,key);
 tx.oncomplete=()=>{db.close();resolve(result.result)};
 tx.onabort=()=>{db.close();reject(tx.error)};
 };
 });
}
async function loadFootballer(bytes){
 const T=THREE,manager=new T.LoadingManager();
 manager.setURLModifier(url=>{
 if(!/^(blob:|data:)/.test(url))throw Error('Harici dosya');
 return url;
 });
 const {scene}=await new SAFormat.GLTFLoader(manager).parseAsync(bytes,'');
 scene.updateMatrixWorld(true);
 const bounds=new T.Box3().setFromObject(scene,true),center=bounds.getCenter(new T.Vector3());
 center.y=bounds.min.y;
 const height=bounds.max.y-bounds.min.y;
 if(!Number.isFinite(height)||height<=0)throw Error('Model boyutu');
 // Normalize the rest pose and attach a shared game skeleton to all material groups.
 const root=new T.Group(),bones=[];
 function joint(parent,x,y){
 const b=new T.Bone();parent.add(b);b.position.set(x,y,0);bones.push(b);return b;
 }
 const hips=joint(root,0,.81),body=joint(hips,0,.22),head=joint(body,0,.48);
 for(const side of [-1,1]){
  const thigh=joint(hips,side*.16,0);
  joint(thigh,0,-.39);
  const arm=joint(body,side*.29,.23);
  joint(arm,side*.15,-.29);
 }
 root.updateMatrixWorld(true);
 const skeleton=new T.Skeleton(bones),v=new T.Vector3();
 let count=0;
 scene.traverse(m=>{
 if(!m.isMesh)return;
 const g=m.geometry.clone(),pos=g.attributes.position;
 const joints=new Uint16Array(pos.count*4),weights=new Float32Array(pos.count*4);
 for(let i=0;i<pos.count;i++){
 m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld).sub(center).multiplyScalar(2.35/height);
 pos.setXYZ(i,v.x,v.y,v.z);
 const side=v.x>0?7:3,y=v.y;
 let a=0,b=1,w=CL((y-.85)/.28,0,1);
 if(y>1.35){a=1;b=2;w=CL((y-1.35)/.24,0,1)}
 else if(Math.abs(v.x)>.345&&y>.59){
 a=side+2;b=a+1;w=CL((1.1-y)/.2,0,1);
 }else if(y<.88){
 a=side;b=a+1;w=CL((.52-y)/.2,0,1);
 if(y>.65){b=0;w=CL((y-.65)/.23,0,1)}
 }
 joints.set([a,b],i*4);weights.set([1-w,w],i*4);
 }
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4));
 g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
 g.computeVertexNormals();g.computeBoundingSphere();
 const mesh=new T.SkinnedMesh(g,m.material);mesh.frustumCulled=false;root.add(mesh);mesh.bind(skeleton,new T.Matrix4());
 count+=pos.count;
 });
 if(!count)throw Error('Boş model');
 return {root,bones,skeleton};
}
function releaseFootballer(model){
 if(!model)return;
 model.root.removeFromParent();
 model.skeleton.dispose();
 model.root.traverse(m=>{
 if(!m.isMesh)return;
 m.geometry.dispose();
 for(const mat of [m.material].flat()){
 for(const t of Object.values(mat))if(t?.isTexture)t.dispose();
 mat.dispose();
 }
 });
}
function modelControls(player){
 if(!world3D||!player)return;
 const key=modelKey(draft.kit,player.no);
 const bar=document.createElement('div');
 bar.className='imports';
 bar.innerHTML='<button class="mini" type="button">GLB model seç</button><input type="file" hidden accept=".glb"><small></small>';
 const file=bar.querySelector('input'),msg=bar.querySelector('small');
 bar.querySelector('button').onclick=()=>file.click();
 const active=clubModels.has(key);
 msg.textContent=active?'Özel model etkin':'Ayakta duran, öne bakan GLB · Forma numarasına bağlanır';
 if(active){
 const reset=document.createElement('button');reset.className='mini';reset.textContent='Kaldır';
 reset.onclick=()=>change(null);bar.append(reset);
 }
 async function change(input){
 try{
 msg.textContent='Model hazırlanıyor…';
 const bytes=input?await input.arrayBuffer():null;
 const model=bytes?await loadFootballer(bytes):null;
 await modelStore(key,bytes);
 releaseFootballer(clubModels.get(key));
 if(model)clubModels.set(key,model);else clubModels.delete(key);
 if(bar.isConnected)renderBoard('Model ayarı kaydedildi.');
 }catch(e){msg.textContent='Yüklenemedi. Dokuları içinde olan sıkıştırılmamış GLB seç.'}
 }
 file.onchange=()=>{if(file.files[0])change(file.files[0])};
 board.querySelector('aside').append(bar);
}
async function restoreModels(){
 for(const key of await modelStore()){
 try{
 const model=await loadFootballer(await modelStore(key));
 if(!clubModels.has(key))clubModels.set(key,model);
 }catch(e){console.warn('Model okunamadı',key)}
 }
}
