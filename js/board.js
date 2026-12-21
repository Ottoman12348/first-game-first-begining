'use strict';
const shapes = [
  FORM.map((f) => [f.a, f.b]),
  [
    [0.03, 0.5],
    [0.22, 0.28],
    [0.22, 0.72],
    [0.58, 0.15],
    [0.36, 0.5],
    [0.58, 0.85],
    [0.65, 0.5],
  ],
  [
    [0.03, 0.5],
    [0.21, 0.2],
    [0.21, 0.8],
    [0.44, 0.27],
    [0.19, 0.5],
    [0.44, 0.73],
    [0.65, 0.5],
  ],
];
const board = $('#squadBoard');
let draft;
function quickRoster(id,off=KITS[id].lv+3){
 const rng=rngOf(98137+id*593);
 const squad=genSquad(rng,shufR(NAMES,rng).slice(0,12),off);
 const saved=CFG.lineups?.[id];
 const valid=saved?.xi?.length===7&&new Set(saved.xi).size===7&&saved.xi.every((n,i)=>squad[n]?.pos===SLOTPOS[i]);
 const xi=valid?[...saved.xi]:autoXI(squad);
 const base=autoXI(squad);
 dressQuickSquad(squad,base,id);
 for(const j of base)if(squad[j].faceId!=null)delete squad[j].look;
 const iconSlot=ICONS[id][1], j=base[iconSlot];
 squad[j]={...iconicPlayer(id),no:squad[j].no};
 [6,4,2,5].filter(slot=>slot!==iconSlot).slice(0,3).forEach((slot,i)=>{
   setRating(squad[base[slot]],[88,75,64][i]);
 });
 return {id,squad,plan:planOf(saved?.plan),kit:KITS[id],xi,shape:shapes[saved?.shape]?saved.shape:0,selected:null};
}
function openQuick(id){
 draft=quickRoster(id);
 if(!board.open)board.showModal();
 renderBoard();
}
$('#clubs').onclick=()=>openQuick(CFG.team);
function openBoard() {
  draft = { plan:planOf(PRO.plan),squad:PRO.squad,kit:myKit(),xi: [...PRO.xi], shape: shapes[PRO.shape] ? PRO.shape : 0, selected: null };
  board.showModal();
  renderBoard();
}
// Tahta ve kariyer sayfası aynı yedi konumu gösterir.
const lineupPositions=[
 [[50,87],[24,64],[76,64],[16,33],[50,39],[84,33],[50,12]],
 [[50,87],[24,65],[76,65],[16,17],[50,43],[84,17],[50,12]],
 [[50,87],[16,62],[84,62],[30,36],[50,62],[70,36],[50,12]]
];
function boardCanSwap(a,b){
  const {squad,xi,id}=draft;
  if(a==null||a===b||!squad[a]||!squad[b]||(!xi.includes(a)&&!xi.includes(b)))return false;
  if(id!=null)return squad[a].pos===squad[b].pos;
  return eligiblePair(squad[a],squad[b])&&!(xi.includes(a)&&unavailable(squad[b]))&&!(xi.includes(b)&&unavailable(squad[a]));
}
// Atama puanında kondisyon ve asıl mevki de hesaba katılır. Her futbolcu yalnızca bir kez seçilir.
function bestAvailable(squad){
  const best=new Array(128);
  best[0]={score:0,xi:[]};
  squad.forEach((sp,j)=>{
    if(unavailable(sp))return;
    const base=ovr(sp)-(100-readiness(sp))*.29;
    for(let mask=126;mask>=0;mask--){
      const prev=best[mask];
      if(!prev)continue;
      for(let i=0;i<7;i++){
        const slot=1<<i;
        if((mask&slot)||((i===0)!==(sp.pos==='KL')))continue;
        const score=prev.score+base+(sp.pos===SLOTPOS[i]?8:0);
        if(score<=(best[mask|slot]?.score??-Infinity))continue;
        const xi=prev.xi.slice();xi[i]=j;
        best[mask|slot]={score,xi};
      }
    }
  });
  return best[127]?.xi;
}
function boardCard(j,slot=-1){
  const sp=draft.squad[j],point=lineupPositions[draft.shape][slot];
  const where=point?`left:${point[0]}%;top:${point[1]}%;`:'';
  const fit=readiness(sp),hurt=unavailable(sp);
  const status=hurt?'✚ '+sp.injury+' maç':'%'+fit;
  return `<button data-rarity="${sp.rar}" class="footballer ${boardCanSwap(draft.selected,j)?'possible':''}" data-player="${j}" draggable="true"
    aria-pressed="${draft.selected===j}" title="${esc(sp.name)} · ${tyName(sp)}${ozelOf(sp)?' · '+ozelName(ozelOf(sp)):''} · ${healthLabel(sp)}"
    style="${where}--club:${draft.kit.c1};--rim:${RAR[sp.rar].c};--fit:${fit}%;--bar:${hurt?'#ff867b':fit<65?'#ffcd54':'#50f4bc'}">
    <span>${sp.pos} <strong>${ovr(sp)}</strong></span>
    ${porHTML('r'+j,68,68,'h')}<b>${esc(shortName(sp.name))}</b>
    <small>${hurt?'':'<i></i>'}${status}</small></button>`;
}
function playerReport(sp,other){
 const pair=!!other;
 return `<div class="compareTitle"><b>${esc(sp.name)} · ${ovr(sp)}</b>
  <span>${pair?'↔ '+esc(other.name)+' · '+ovr(other):rarTag(sp.rar)+" "+tyName(sp)}</span></div>
  <div class="comparison">${statKeys(sp.pos==='KL').map(key=>{
    const v=sp.st[key],d=pair?other.st[key]-v:0;
    return `<span>${STATDEF[key]} <b>${v}</b>${pair?`<em class="${d<0?'minus':''}">${d>0?'+':''}${d}</em>`:''}
      <i style="--rating:${v}%"></i></span>`;
  }).join('')}</div>`;
}
function renderBoard(message=''){
 const scroll=board.querySelector('.reserveGrid')?.scrollTop||0;
 const {xi,squad,selected,shape,kit}=draft,career=draft.id==null;
 const sp=squad[selected],bench=squad.map((_,j)=>j).filter(j=>!xi.includes(j));
 const fit=Math.round(xi.reduce((v,j)=>v+readiness(squad[j]),0)/7);
 const tabs=career?'':`<nav class="clubTabs">${KITS.map((k,i)=>`<button data-team="${i}" title="${k.ad}" aria-label="${k.ad}" aria-pressed="${i===draft.id}">${crestHtml(k)}</button>`).join('')}</nav>`;
 board.innerHTML=`<header>${crestHtml(kit)}<b>${kit.ad} <small>İlk 7</small></b>
  <span>Güç <strong>${rosterOvr(xiOf(squad,xi))}</strong></span>
  <span>Kondisyon <strong>%${fit}</strong></span>
  <button class="mini" data-cmd="cancel">Vazgeç</button><button class="mini y" data-cmd="save">Kaydet</button></header>
  ${tabs}<div class="squadBody"><section>
  <div class="formationTabs">${['2–3–1','2–1–3','3–2–1'].map((s,i)=>`<button class="mini ${shape===i?'y':''}" data-shape="${i}" aria-pressed="${shape===i}">${s}</button>`).join('')}
  <button class="mini" data-cmd="auto">En iyi 7</button><button class="mini" data-cmd="undo" aria-label="Geri al" title="Geri al" ${draft.history?.length?'':'disabled'}>↶</button></div>
  ${planChooser(draft.plan)}
  <div class="turf">${xi.map(boardCard).join('')}</div></section>
  <aside><div class="benchTitle">Yedekler <b>${bench.length}</b></div>
  <p role="status">${esc(message||(sp?'Vurgulanan bir kartı seçerek değiştir.':'Karşılaştırmak için bir kart seç. Sürükleyerek de değiştirebilirsin.'))}</p>
  <div class="reserveGrid">${bench.map(j=>boardCard(j)).join('')}</div>
  <div class="report">${playerReport(sp||squad[xi[6]])}</div></aside></div>`;
 board.querySelector('.reserveGrid').scrollTop=scroll;
 for(const c of board.querySelectorAll('canvas.por'))porDraw(c,squad[+c.dataset.s.slice(1)],kit);
}
function previewSwap(e){
 const btn=e.target.closest('[data-player]');
 const j=btn?+btn.dataset.player:null;
 const {squad,selected,xi}=draft;
 const target=selected??j??xi[6];
 board.querySelector('.report').innerHTML=playerReport(squad[target],boardCanSwap(selected,j)?squad[j]:null);
}
board.addEventListener('pointerover',e=>{if(e.target.closest('[data-player]'))previewSwap(e)});
board.addEventListener('pointerout',e=>{
 if(e.target.closest('[data-player]')&&board.querySelector('.report'))previewSwap({target:board});
});
board.addEventListener('focusin',e=>{if(e.target.closest('[data-player]'))previewSwap(e)});
function rememberBoard(){
 (draft.history??=[]).push({xi:draft.xi.slice(),shape:draft.shape,plan:draft.plan});
 draft.dirty=true;
}
function swapCards(a,b){
 if(a===b){draft.selected=null;return renderBoard()}
 if(!boardCanSwap(a,b)){
   const hurt=[a,b].some(i=>!draft.xi.includes(i)&&unavailable(draft.squad[i]));
   return renderBoard(hurt?'Sakat oyuncu sahaya giremez.':draft.id!=null?'Aynı mevkiden bir saha oyuncusu seç.':'İki yedek değişemez. Kaleciler kendi aralarında değişir.');
 }
 rememberBoard();
 draft.xi=draft.xi.map(j=>j===a?b:j===b?a:j);
 draft.selected=null;
 renderBoard('Kadro değişti. Onaylamak için Kaydet düğmesine bas.');
}
board.onclick = (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const { player, shape, cmd } = btn.dataset;
  if(btn.dataset.plan!=null){
    if(draft.plan!==+btn.dataset.plan){
      rememberBoard();
      draft.plan=+btn.dataset.plan;
      renderBoard(['Kanatlar geriye döner, savunma derinde kalır.','Kanatlar orta sahaya destek verir.','Kanatlar ileri çıkar, savunma çizgisi yükselir.'][draft.plan+1]);
    }
    return;
  }
  if(btn.dataset.team!=null){
    if(draft.dirty&&!confirm('Kaydedilmemiş değişiklikler silinsin mi?'))return;
    return openQuick(+btn.dataset.team);
  }
  if(cmd==='save'&&draft.id!=null){
    CFG.lineups??={};
    CFG.lineups[draft.id]={xi:[...draft.xi],shape:draft.shape,plan:draft.plan};
    save();board.close();drawMenu();return;
  }
  if (cmd === 'cancel') return board.close();
  if (cmd === 'save') {
    const prev = PRO.xi,
      old = PRO.shape,oldPlan=PRO.plan;
    PRO.plan=draft.plan;
    PRO.xi = draft.xi;
    PRO.shape = draft.shape;
    if (!savePro()) {
      PRO.xi = prev;
      PRO.shape = old; PRO.plan=oldPlan;
      renderBoard('Kayıt başarısız. Kadro değiştirilmedi.');
      return;
    }
    HSEL = PRO.xi[4];
    board.close();
    renderHub();
    return;
  }
  if(cmd==='undo'&&draft.history?.length){
    Object.assign(draft,draft.history.pop());
    draft.dirty=!!draft.history.length;
    draft.selected=null;
    return renderBoard('Son değişiklik geri alındı.');
  }
  if(cmd==='auto'){
    const xi=draft.id==null?bestAvailable(draft.squad):autoXI(draft.squad);
    if(!xi)return renderBoard('Yeterli sağlıklı oyuncu yok. Marketten tedavi paketi aç.');
    rememberBoard();
    draft.xi=xi;draft.selected=null;
    return renderBoard('İlk 7 hazır. Kaydet ile onayla.');
  }
  if(shape!=null&&draft.shape!==+shape){
    rememberBoard();
    draft.shape=+shape;
  }
  if (player != null) {
    if (draft.selected !== null) return swapCards(draft.selected, +player);
    draft.selected = +player;
  }
  renderBoard();
};
let dragging = null;
board.ondragstart = (e) => {
  const b = e.target.closest('[data-player]');
  if (b) {
    dragging = +b.dataset.player;
    e.dataTransfer.setData('text/plain', String(dragging));
  }
};
board.ondragend = () => {
  dragging = null;
};
board.ondragover = (e) => {
  if (dragging !== null) e.preventDefault();
};
board.ondrop = (e) => {
  e.preventDefault();
  const target = e.target.closest('[data-player]');
  if (target && dragging !== null) swapCards(dragging, +target.dataset.player);
  dragging = null;
};
board.onclose = () => {if(!board.open)board.replaceChildren()};

let swapFrom=null,teamNotice='';
function lineupView(){
 const shape=PRO.shape||0;
 const locations=lineupPositions[shape];
 function tile(j,i){
   const sp=PRO.squad[j],pt=locations[i];
   const role=pt?ROLE[FORM[i].r]:sp.pos;
   return `<button class="lineCard" data-rarity="${sp.rar}" data-a="inspect" data-i="${j}" draggable="true" aria-pressed="${HSEL===j}" style="--rim:${RAR[sp.rar].c};${pt?'left:'+pt[0]+'%;top:'+pt[1]+'%;':''}" title="${esc(sp.name)} · ${role} · ${healthLabel(sp)}">
   <span><b>${ovr(sp)}</b> ${sp.pos}</span>${porHTML('r'+j,42,39,'h')}<strong>${esc(shortName(sp.name))}</strong>
   <small class="${unavailable(sp)?'hurt':readiness(sp)<60?'tired':''}">${healthLabel(sp)}</small></button>`;
 }
 return `<div class="teamSheet"><div class="shapeRow">${['2–3–1','2–1–3','3–2–1'].map((s,i)=>`<button class="mini" data-a="formation" data-i="${i}" aria-pressed="${i===shape}">${s}</button>`).join('')}</div>
 ${planChooser(PRO.plan,true)}
 <div class="lineField">${PRO.xi.map(tile).join('')}</div>
 <h3>Yedekler · ${PRO.squad.length-7}</h3><div class="benchCards">${PRO.squad.map((sp,j)=>PRO.xi.includes(j)?'':tile(j,-1)).join('')}</div></div>`;
}
function swapInCareer(a,b){
 const {squad,xi}=PRO;
 swapFrom=null;
 if(a===b){teamNotice='';return}
 if(!eligiblePair(squad[a],squad[b]))teamNotice='Kaleci yalnızca başka bir kaleciyle değişebilir.';
 else if(!xi.includes(a)&&!xi.includes(b))teamNotice='Bir saha oyuncusu seç.';
 else if((xi.includes(a)&&unavailable(squad[b]))||(xi.includes(b)&&unavailable(squad[a])))teamNotice='Sakat oyuncu sahaya giremez.';
 else{
   PRO.xi=xi.map(j=>j===a?b:j===b?a:j);
   if(!savePro()){PRO.xi=xi;teamNotice='Değişiklik kaydedilemedi.';return}
   teamNotice=squad[a].name+' ↔ '+squad[b].name+' · Kaydedildi';
   HSEL=xi.includes(a)?b:a;
 }
}
let dragIndex=null;
const careerRoot=$('#hubIn');
careerRoot.addEventListener('dragstart',e=>{
 const card=e.target.closest('.lineCard');
 if(!card)return;
 dragIndex=+card.dataset.i;
 e.dataTransfer.setData('text/plain',String(dragIndex));
});
careerRoot.addEventListener('dragover',e=>{
 if(dragIndex!=null&&e.target.closest('.lineCard'))e.preventDefault();
});
careerRoot.addEventListener('dragend',()=>dragIndex=null);
careerRoot.addEventListener('drop',e=>{
 const card=e.target.closest('.lineCard');
 if(!card||dragIndex==null||!teamCareer)return;
 e.preventDefault();
 swapInCareer(dragIndex,+card.dataset.i);dragIndex=null;renderHub();
});
