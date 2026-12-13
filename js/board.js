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
 return {id,squad,kit:KITS[id],xi:valid?[...saved.xi]:autoXI(squad),shape:shapes[saved?.shape]?saved.shape:0,selected:null};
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
  const match = draft.selected !== null && draft.squad[draft.selected].pos === p.pos;
  const where = pos ? 'left:' + pos[1] * 100 + '%;top:' + (91 - pos[0] * 120) + '%;' : '';
  return `<button class="footballer ${active ? 'chosen' : match ? 'possible' : ''}" draggable="true" data-player="${j}" style="${where}--rim:${RAR[p.rar].c};--club:${draft.kit.c1}" title="${esc(p.name)} · ${tyName(p)}">
 <span>${p.pos} <strong>${ovr(p)}</strong></span>${porHTML('r' + j, 66, 60, 'h')}<b>${esc(p.name)}</b></button>`;
}
function renderBoard(message = '') {
  const { xi, selected, shape } = draft;
  const p = draft.squad[selected];
  const tabs=draft.id==null?'':`<nav class="clubTabs">${KITS.map((k,i)=>`<button class="mini" data-team="${i}" aria-pressed="${i===draft.id}">${kitHtml(k)}</button>`).join('')}</nav>`;
  board.innerHTML = tabs+`<header><b>${draft.kit.ad} · İlk 7</b><span>Güç ${rosterOvr(xiOf(draft.squad, xi))}</span><button class="mini" data-cmd="cancel">Vazgeç</button><button class="mini y" data-cmd="save">Kaydet</button></header>
 <div class="squadBody"><section><div class="formationTabs">${['2–3–1', '2–1–3', '3–2–1'].map((n, i) => `<button class="mini ${shape === i ? 'y' : ''}" data-shape="${i}">${n}</button>`).join('')}<button class="mini" data-cmd="auto">En iyi 7</button></div>
 <div class="turf"><i></i>${xi.map((j, k) => boardCard(j, k)).join('')}</div></section>
 <aside><b>YEDEKLER</b><p role="status">${message || (p ? esc(p.name) + ' · ' + tyName(p) + ' · Aynı mevkiden bir kart seç.' : 'İki kart seç veya birini diğerinin üzerine sürükle. Mevkileri aynı olmalı.')}</p>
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
    const ref=draft.id==null?null:matchFace(sp.no,draft.kit);
    if(!ref){porDraw(c,sp,draft.kit);continue}
    const div=document.createElement('div');
    div.style.cssText='width:60px;height:56px;border-radius:10px;background:center top / '+(sp.no===1?165:120)+'px auto no-repeat';
    div.style.backgroundImage='url('+ref.image.src+')';c.replaceWith(div);
  }
}
function swapCards(a, b) {
  const xi = draft.xi;
  if (a === b) {
    draft.selected = null;
    renderBoard();
    return;
  }
  if (draft.squad[a].pos !== draft.squad[b].pos || (!xi.includes(a) && !xi.includes(b))) {
    draft.selected = b;
    renderBoard('Aynı mevkiden en az bir saha oyuncusu seç.');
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
    draft.xi = autoXI(draft.squad);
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
