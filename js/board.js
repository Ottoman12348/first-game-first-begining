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
function openBoard() {
  draft = { xi: [...PRO.xi], shape: shapes[PRO.shape] ? PRO.shape : 0, selected: null };
  board.showModal();
  renderBoard();
}
function boardCard(j, slot = -1) {
  const p = PRO.squad[j],
    pos = slot < 0 ? null : shapes[draft.shape][slot];
  const active = draft.selected === j;
  const match = draft.selected !== null && PRO.squad[draft.selected].pos === p.pos;
  const where = pos ? 'left:' + pos[1] * 100 + '%;top:' + (91 - pos[0] * 120) + '%;' : '';
  return `<button class="footballer ${active ? 'chosen' : match ? 'possible' : ''}" draggable="true" data-player="${j}" style="${where}--rim:${RAR[p.rar].c};--club:${myKit().c1}" title="${esc(p.name)} · ${tyName(p)}">
 <span>${p.pos} <strong>${ovr(p)}</strong></span>${porHTML('r' + j, 66, 60, 'h')}<b>${esc(p.name)}</b></button>`;
}
function renderBoard(message = '') {
  const { xi, selected, shape } = draft;
  const p = PRO.squad[selected];
  board.innerHTML = `<header><b>${myKit().ad} · İlk 7</b><span>Güç ${rosterOvr(xiOf(PRO.squad, xi))}</span><button class="mini" data-cmd="cancel">Vazgeç</button><button class="mini y" data-cmd="save">Kaydet</button></header>
 <div class="squadBody"><section><div class="formationTabs">${['2–3–1', '2–1–3', '3–2–1'].map((n, i) => `<button class="mini ${shape === i ? 'y' : ''}" data-shape="${i}">${n}</button>`).join('')}<button class="mini" data-cmd="auto">En iyi 7</button></div>
 <div class="turf"><i></i>${xi.map((j, k) => boardCard(j, k)).join('')}</div></section>
 <aside><b>YEDEKLER</b><p role="status">${message || (p ? esc(p.name) + ' · ' + tyName(p) + ' · Aynı mevkiden bir kart seç.' : 'İki kart seç veya birini diğerinin üzerine sürükle. Mevkileri aynı olmalı.')}</p>
 <div class="reserveGrid">${PRO.squad.map((_, j) => (xi.includes(j) ? '' : boardCard(j))).join('')}</div>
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
  drawPortraits();
}
function swapCards(a, b) {
  const xi = draft.xi;
  if (a === b) {
    draft.selected = null;
    renderBoard();
    return;
  }
  if (PRO.squad[a].pos !== PRO.squad[b].pos || (!xi.includes(a) && !xi.includes(b))) {
    draft.selected = b;
    renderBoard('Aynı mevkiden en az bir saha oyuncusu seç.');
    return;
  }
  draft.xi = xi.map((j) => (j === a ? b : j === b ? a : j));
  draft.selected = null;
  renderBoard('Kadro değişti. Onaylamak için Kaydet düğmesine bas.');
}
board.onclick = (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const { player, shape, cmd } = btn.dataset;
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
  if (cmd === 'auto') {
    draft.xi = autoXI(PRO.squad);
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
