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
function quickRoster(id,off=8){
 const rng=rngOf(98137+id*593);
 const squad=genSquad(rng,shufR(NAMES,rng).slice(0,12),off);
 const saved=CFG.lineups?.[id];
 const valid=saved?.xi?.length===7&&new Set(saved.xi).size===7&&saved.xi.every((n,i)=>squad[n]?.pos===SLOTPOS[i]);
 const xi=valid?[...saved.xi]:autoXI(squad);
 dressQuickSquad(squad,autoXI(squad),id);
 return {id,squad,kit:KITS[id],xi,shape:shapes[saved?.shape]?saved.shape:0,selected:null};
}
function openQuick(id){
 draft=quickRoster(id);
 if(!board.open)board.showModal();
 renderBoard();
}
$('#clubs').onclick=()=>openQuick(CFG.team);
function openBoard() {
  draft = { squad:PRO.squad,kit:myKit(),xi: [...PRO.xi], shape: shapes[PRO.shape] ? PRO.shape : 0, selected: null };
  board.showModal();
  renderBoard();
}
function boardCard(j, slot = -1) {
  const p = draft.squad[j],
    pos = slot < 0 ? null : shapes[draft.shape][slot];
  const active = draft.selected === j;
  const match = draft.selected !== null && (draft.id==null?eligiblePair(draft.squad[draft.selected],p):draft.squad[draft.selected].pos === p.pos);
  const where = pos ? 'left:' + pos[1] * 100 + '%;top:' + (91 - pos[0] * 120) + '%;' : '';
  return `<button class="footballer ${active ? 'chosen' : match ? 'possible' : ''}" draggable="true" data-player="${j}" style="${where}--rim:${RAR[p.rar].c};--club:${draft.kit.c1}" title="${esc(p.name)} · ${tyName(p)}">
 <span>${p.pos} <strong>${ovr(p)}</strong></span>${porHTML('r' + j, 66, 60, 'h')}<b>${esc(p.name)}${draft.id==null?' · '+(unavailable(p)?'✚':readiness(p)+'%'):''}</b></button>`;
}
function renderBoard(message = '') {
  const { xi, selected, shape } = draft;
  const p = draft.squad[selected];
  const tabs=draft.id==null?'':`<nav class="clubTabs">${KITS.map((k,i)=>`<button class="mini" data-team="${i}" aria-pressed="${i===draft.id}">${kitHtml(k)}</button>`).join('')}</nav>`;
  board.innerHTML = tabs+`<header><b>${draft.kit.ad} · İlk 7</b><span>Güç ${rosterOvr(xiOf(draft.squad, xi))}</span><button class="mini" data-cmd="cancel">Vazgeç</button><button class="mini y" data-cmd="save">Kaydet</button></header>
 <div class="squadBody"><section><div class="formationTabs">${['2–3–1', '2–1–3', '3–2–1'].map((n, i) => `<button class="mini ${shape === i ? 'y' : ''}" data-shape="${i}">${n}</button>`).join('')}<button class="mini" data-cmd="auto">En iyi 7</button></div>
 <div class="turf"><i></i>${xi.map((j, k) => boardCard(j, k)).join('')}</div></section>
 <aside><b>YEDEKLER</b><p role="status">${message || (p ? esc(p.name) + ' · ' + tyName(p) + (draft.id==null?' · '+healthLabel(p):' · Aynı mevkiden bir kart seç.') : 'İki kart seç veya sürükle. '+(draft.id==null?'Kaleciler kendi aralarında değişir.':'Mevkileri aynı olmalı.'))}</p>
 <div class="reserveGrid">${draft.squad.map((_, j) => (xi.includes(j) ? '' : boardCard(j))).join('')}</div>
 ${
   p
     ? `<h3>${esc(p.name)} · ${ovr(p)}</h3>${statKeys(p.pos === 'KL')
         .map(
           (k) =>
             `<div class="measure">${STATDEF[k]}<meter max="100" value="${p.st[k]}"></meter>${p.st[k]}</div>`,
         )
         .join('')}`
     : ''
 }</aside></div>`;
  modelControls(p);
  for(const c of board.querySelectorAll('canvas.por')){
    const sp=draft.squad[+c.dataset.s.slice(1)];
    porDraw(c,sp,draft.kit);
  }
}
function swapCards(a, b) {
  const xi = draft.xi;
  if (a === b) {
    draft.selected = null;
    renderBoard();
    return;
  }
  if(draft.id==null&&((xi.includes(a)&&unavailable(draft.squad[b]))||(xi.includes(b)&&unavailable(draft.squad[a])))){
    draft.selected=null;renderBoard('Sakat oyuncu sahaya giremez.');return;
  }
  if ((draft.id==null?!eligiblePair(draft.squad[a],draft.squad[b]):draft.squad[a].pos !== draft.squad[b].pos) || (!xi.includes(a) && !xi.includes(b))) {
    draft.selected = b;
    renderBoard('Kalecileri kendi aralarında değiştir. En az bir kart sahada olmalı.');
    return;
  }
  draft.dirty=true;
  draft.xi = xi.map((j) => (j === a ? b : j === b ? a : j));
  draft.selected = null;
  renderBoard('Kadro değişti. Onaylamak için Kaydet düğmesine bas.');
}
board.onclick = (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const { player, shape, cmd } = btn.dataset;
  if(btn.dataset.team!=null){
    if(draft.dirty&&!confirm('Kaydedilmemiş değişiklikler silinsin mi?'))return;
    return openQuick(+btn.dataset.team);
  }
  if(cmd==='save'&&draft.id!=null){
    CFG.lineups??={};
    CFG.lineups[draft.id]={xi:[...draft.xi],shape:draft.shape};
    save();board.close();drawMenu();return;
  }
  if (cmd === 'cancel') return board.close();
  if (cmd === 'save') {
    const prev = PRO.xi,
      old = PRO.shape;
    PRO.xi = draft.xi;
    PRO.shape = draft.shape;
    if (!savePro()) {
      PRO.xi = prev;
      PRO.shape = old;
      renderBoard('Kayıt başarısız. Kadro değiştirilmedi.');
      return;
    }
    HSEL = PRO.xi[4];
    board.close();
    renderHub();
    return;
  }
  if(cmd==='auto'||shape!=null)draft.dirty=true;
  if (cmd === 'auto') {
    if(draft.id==null){
      const fit=draft.squad.map((sp,i)=>i).filter(i=>!unavailable(draft.squad[i])).sort((a,b)=>ovr(draft.squad[b])-ovr(draft.squad[a]));
      const keeper=fit.find(i=>draft.squad[i].pos==='KL');
      const field=fit.filter(i=>draft.squad[i].pos!=='KL').slice(0,6);
      if(keeper==null||field.length<6)return renderBoard('Yeterli sağlıklı oyuncu yok. Marketten tedavi al.');
      draft.xi=[keeper,...field];
    }else draft.xi=autoXI(draft.squad);
    draft.selected = null;
  }
  if (shape != null) draft.shape = +shape;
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
board.onclose = () => board.replaceChildren();

let swapFrom=null,teamNotice='';
function lineupView(){
 const shape=PRO.shape||0;
 const locations=[
  [[50,87],[26,65],[74,65],[16,36],[50,41],[84,36],[50,12]],
  [[50,87],[24,66],[76,66],[16,20],[50,48],[84,20],[50,12]],
  [[50,87],[16,61],[84,61],[31,36],[50,63],[69,36],[50,12]]
 ][shape];
 function tile(j,i){
   const sp=PRO.squad[j],pt=locations[i];
   const role=pt?ROLE[FORM[i].r]:sp.pos;
   return `<button class="lineCard" data-a="inspect" data-i="${j}" draggable="true" aria-pressed="${HSEL===j}" style="${pt?'left:'+pt[0]+'%;top:'+pt[1]+'%;':''}" title="${esc(sp.name)} · ${role} · ${healthLabel(sp)}">
   <span><b>${ovr(sp)}</b> ${sp.pos}</span>${porHTML('r'+j,42,39,'h')}<strong>${esc(sp.name)}</strong>
   <small class="${unavailable(sp)?'hurt':readiness(sp)<60?'tired':''}">${healthLabel(sp)}</small></button>`;
 }
 return `<div class="teamSheet"><div class="shapeRow">${['2–3–1','2–1–3','3–2–1'].map((s,i)=>`<button class="mini" data-a="formation" data-i="${i}" aria-pressed="${i===shape}">${s}</button>`).join('')}</div>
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
