'use strict';
const settingsDialog=$('#settings'),quietMotion=matchMedia('(prefers-reduced-motion: reduce)');
const controls={
 ArrowUp:'Yukarı',ArrowDown:'Aşağı',ArrowLeft:'Sol',ArrowRight:'Sağ',
 KeyD:'Pas / pres',KeyW:'Havadan pas',KeyE:'Orta',KeyS:'Şut / müdahale / kafa / '+OZEL.vole.ad,KeyB:OZEL.kapan.ad+' / kayma',KeyA:OZEL.super.ad,
 Space:'Çalım',KeyZ:MOVES.makas.ad,KeyX:MOVES.rulet.ad,KeyR:MOVES.terskose.ad,KeyC:MOVES.gokkusagi.ad,KeyF:OZEL.verkac.ad,KeyT:OZEL.kesme.ad,KeyG:OZEL.falso.ad,KeyH:OZEL.yaprak.ad,KeyQ:'Oyuncu değiştir / pas iste',ShiftLeft:'Koş',KeyV:'Kamera',KeyP:'Mola',KeyM:'Ses'
};
const assigned=action=>CFG.bindings?.[action]||action;
function keyLabel(action){
 const k=assigned(action);
 return ({ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Space:tr('Boşluk'),ShiftLeft:'Shift'})[k]||k.replace(/^(Key|Digit)/,'');
}
function gameCode(code){
 if(code==='ShiftRight')code='ShiftLeft';
 return Object.keys(controls).find(action=>assigned(action)===code)||
   (Object.hasOwn(controls,code)?'Unbound':code);
}
let waiting=null;
function renderKeys(note='Değiştireceğin komutu seç ve yeni tuşa bas.'){
 $('#keyNote').textContent=note;
 $('#keyGrid').innerHTML=Object.entries(controls).map(([code,label])=>
   `<button data-bind="${code}">${label}<kbd>${waiting===code?'…':keyLabel(code)}</kbd></button>`).join('');
}
$('#keyGrid').onclick=e=>{
 const button=e.target.closest('[data-bind]');
 if(!button)return;
 waiting=button.dataset.bind;
 renderKeys(tr('{0} için tuşa bas. Esc ile vazgeçebilirsin.',trText(controls[waiting])));
};
window.addEventListener('keydown',e=>{
 if(!settingsDialog.open||!waiting)return;
 e.preventDefault();
 e.stopImmediatePropagation();
 if(e.repeat)return;
 if(e.code==='Escape'){waiting=null;renderKeys();return}
 const code=e.code==='ShiftRight'?'ShiftLeft':e.code;
 if(!/^(Key[A-Z]|Digit[0-9]|Space|ShiftLeft|Arrow(Left|Right|Up|Down))$/.test(code)){
   renderKeys('Harf, sayı, yön tuşu, Shift veya Boşluk seç.');return;
 }
 const other=Object.keys(controls).find(k=>assigned(k)===code);
 CFG.bindings??={};
 if(other)CFG.bindings[other]=assigned(waiting);
 CFG.bindings[waiting]=code;
 const msg=other&&other!==waiting?tr('{0} ile {1} tuşları yer değiştirdi.',trText(controls[waiting]),trText(controls[other])):'Tuş kaydedildi.';
 save();waiting=null;renderKeys(msg);
},true);
$('#defaults').onclick=()=>{waiting=null;CFG.bindings={};save();renderKeys()};
function settingsPage(id){
 waiting=null;
 for(const b of settingsDialog.querySelectorAll('[data-page]')){
  const selected=b.dataset.page===id;
  b.setAttribute('aria-pressed',String(selected));
  $('#'+b.dataset.page).hidden=!selected;
 }
 renderKeys();
 settingsDialog.scrollTop=0;
}
for(const b of settingsDialog.querySelectorAll('[data-page]'))b.onclick=()=>settingsPage(b.dataset.page);
$('#preferences').onclick=()=>{settingsPage('options');settingsDialog.showModal()};
$('#closeSettings').onclick=()=>settingsDialog.close();
$('#cycle').checked=CFG.cycle!==false&&!quietMotion.matches;
$('#menu').classList.toggle('static',!$('#cycle').checked);
$('#cycle').onchange=e=>{
  CFG.cycle=e.target.checked;
  $('#menu').classList.toggle('static',!CFG.cycle);
  save();
};
// Dil seçimi: CFG.lang içinde saklanır, sayfa yenilenmeden uygulanır (js/i18n.js).
const languageSelect=$('#language');
languageSelect.innerHTML=LANGS.map(([code,name])=>`<option value="${code}" translate="no">${name}</option>`).join('');
languageSelect.value=LANG;
CFG.lang=LANG;
languageSelect.onchange=()=>{setLang(languageSelect.value);save()};
i18nRedraw.push(()=>{languageSelect.value=LANG;renderKeys();drawMenu();syncMenuSound();if($("#hub").classList.contains("on"))renderHub()});
