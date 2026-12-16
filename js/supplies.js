'use strict';
// İki paket de aynı kayıttaki tüm oyuncuların kullanabildiği sarf malzemesi verir.
const supplies={
 heal:{title:'Tedavi',unit:'Tedavi kiti',action:'Sakatlığı gider',qty:3,
  icon:'<path d="M33 35V24Q33 18 39 18H57Q63 18 63 24V35" fill="none" stroke="#ffa8a8" stroke-width="7"/><rect x="9" y="28" width="78" height="55" rx="11" fill="#800932"/><rect x="8" y="25" width="78" height="51" rx="10" fill="#fff1ee"/><path d="M17 27V74M76 27V74" stroke="#ff938e" stroke-width="5"/><path d="M41 33H53V45H65V57H53V69H41V57H29V45H41Z" fill="#ed2640"/>'},
 restoreFit:{title:'Enerji',unit:'Enerji içeceği',action:'Kondisyonu %100 yap',qty:3,
  icon:'<g transform="rotate(14 48 49)"><rect x="35" y="6" width="26" height="14" rx="4" fill="#d6fcff"/><path d="M36 16H60V23L70 32V77L64 85H32L26 77V32L36 23Z" fill="#1decc5" stroke="#a5ffef" stroke-width="3"/><path d="M26 32H70V73H26Z" fill="#003f62"/><path d="M51 34L31 57H45L40 74L64 48H51L57 34Z" fill="#fff36a"/><path d="M30 34V70" stroke="#fff7" stroke-width="4"/></g>'}
};
function stock(id){
 const n=PRO.supplies?.[id];
 return Number.isSafeInteger(n)&&n>=0?n:0;
}
function needsSupply(sp,id){
 return id==='heal'?unavailable(sp):readiness(sp)<100;
}
function supplyShelf(sp){
 return `<section class="box medical">
  <header><h3>SAĞLIK PAKETLERİ</h3><small>Ücretsiz</small></header>
  <div class="supplyPacks">${Object.entries(supplies).map(([id,s])=>
   `<button data-a="supply" data-kind="${id}" class="supply ${id}">
    <span class="wrapper"><svg viewBox="0 0 96 96" aria-hidden="true">${s.icon}</svg><i>×${s.qty}</i></span>
    <span><b>${s.title} paketi</b><small>${s.qty} × ${s.unit}</small><strong>Paket aç　›</strong></span>
   </button>`).join('')}</div>
  <div class="supplyBag">
   <label>Futbolcu<select id="patient">${PRO.squad.map((s,j)=>`<option value="${j}" ${j===HSEL?'selected':''}>${esc(s.name)} · %${readiness(s)}${unavailable(s)?' · '+healthLabel(s):''}</option>`).join('')}</select></label>
   ${Object.entries(supplies).map(([id,s])=>`<button class="apply ${id}" data-a="${id}" ${stock(id)&&needsSupply(sp,id)?'':'disabled'}>
    <span>${s.unit} <b>×${stock(id)}</b></span>
    <small>${!needsSupply(sp,id)?(id==='heal'?'Sakatlık yok':'Kondisyon tam'):stock(id)?s.action:'Önce paket aç'}</small>
   </button>`).join('')}
  </div>
  <small role="status">${esc(teamNotice||'Paket içeriği çantana eklenir. Kullanmak için bir futbolcu seç.')}</small>
 </section>`;
}
function supplyAction(id,open,sp){
 if(!teamCareer||careerPage!=='market'||!Object.hasOwn(supplies,id))return;
 const s=supplies[id],qty=stock(id);
 if(!open&&(!qty||!needsSupply(sp,id)))return;
 const old=PRO.supplies,prior=[sp.injury,sp.fitness];
 PRO.supplies={...old,[id]:open?qty+s.qty:qty-1};
 if(!open){
   if(id==='heal')sp.injury=0;
   else sp.fitness=100;
 }
 if(!savePro()){
   PRO.supplies=old;[sp.injury,sp.fitness]=prior;
   return;
 }
 teamNotice=open?`Çantana ${s.qty} adet ${s.unit.toLocaleLowerCase('tr')} eklendi.`:sp.name+(id==='heal'?' tekrar oynayabilir.':' · Kondisyon %100');
 renderHub();
 if(open){
   const pack=$('.medical .supply.'+id);
   pack.classList.add('opened');
   pack.focus({preventScroll:true});
 }
}
