'use strict';
// İki paket de aynı kayıttaki tüm oyuncuların kullanabildiği sarf malzemesi verir.
const supplies={
 heal:{price:75,title:'Tedavi',unit:'Tedavi kiti',action:'Sakatlığı gider',qty:3,
  icon:'<path d="M33 35V24Q33 18 39 18H57Q63 18 63 24V35" fill="none" stroke="#ffa8a8" stroke-width="7"/><rect x="9" y="28" width="78" height="55" rx="11" fill="#800932"/><rect x="8" y="25" width="78" height="51" rx="10" fill="#fff1ee"/><path d="M17 27V74M76 27V74" stroke="#ff938e" stroke-width="5"/><path d="M41 33H53V45H65V57H53V69H41V57H29V45H41Z" fill="#ed2640"/>'},
 restoreFit:{price:45,title:'Enerji',unit:'Enerji içeceği',action:'Kondisyonu %100 yap',qty:3,
  icon:'<g transform="rotate(14 48 49)"><rect x="35" y="6" width="26" height="14" rx="4" fill="#d6fcff"/><path d="M36 16H60V23L70 32V77L64 85H32L26 77V32L36 23Z" fill="#1decc5" stroke="#a5ffef" stroke-width="3"/><path d="M26 32H70V73H26Z" fill="#003f62"/><path d="M51 34L31 57H45L40 74L64 48H51L57 34Z" fill="#fff36a"/><path d="M30 34V70" stroke="#fff7" stroke-width="4"/></g>'}
};
function stock(id){
 const n=PRO.supplies?.[id];
 return Number.isSafeInteger(n)&&n>=0?n:0;
}
function needsSupply(sp,id){
 return id==='heal'?unavailable(sp):readiness(sp)<100;
}
function supplyShelf(){
 return `<section class="box medical">
  <header><h3>SAĞLIK PAKETLERİ</h3></header>
  <div class="supplyPacks">${Object.entries(supplies).map(([id,s])=>
   `<button data-a="supply" ${PRO.coins<s.price?"disabled":""} data-kind="${id}" class="supply ${id}">
    <span class="wrapper"><svg viewBox="0 0 96 96" aria-hidden="true">${s.icon}</svg><i>×${s.qty}</i></span>
    <span><b>${s.title} paketi</b><small>${s.qty} × ${s.unit} · Stok ${stock(id)}</small><strong>${coinTx(s.price)} altın　›</strong></span>
   </button>`).join('')}</div>
  <small role="status">${esc(teamNotice||'Paket içeriğini Kadro’da seçtiğin futbolcuya uygulayabilirsin.')}</small>
  <button class="mini" data-a="nav" data-page="players">Kadroya git　›</button>
 </section>`;
}
function supplyBag(sp){
 return `<div class="supplyBag">
   ${Object.entries(supplies).map(([id,s])=>`<button class="apply ${id}" data-a="${id}" ${stock(id)&&needsSupply(sp,id)?'':'disabled'}>
    <span>${s.unit} <b>×${stock(id)}</b></span>
    <small>${!needsSupply(sp,id)?(id==='heal'?'Sakatlık yok':'Kondisyon tam'):stock(id)?s.action:'Önce paket aç'}</small>
   </button>`).join('')}
  </div>`;
}
function supplyAction(id,open,sp){
 if(!teamCareer||careerPage!==(open?'market':'players')||!Object.hasOwn(supplies,id))return;
 const s=supplies[id],qty=stock(id);
 if(!open&&(!qty||!needsSupply(sp,id)))return;
 if(open&&(PRO.coins<s.price||$('#unbox')))return;
 const balance=PRO.coins;
 if(open)PRO.coins-=s.price;
 const old=PRO.supplies,prior=[sp.injury,sp.fitness];
 PRO.supplies={...old,[id]:open?qty+s.qty:qty-1};
 if(!open){
   if(id==='heal')sp.injury=0;
   else sp.fitness=100;
 }
 if(!savePro()){
   PRO.coins=balance;PRO.supplies=old;[sp.injury,sp.fitness]=prior;
   return;
 }
 teamNotice=open?tr('Çantana {0} adet {1} eklendi.',s.qty,LANG==='tr'?s.unit.toLocaleLowerCase('tr'):trText(s.unit)):id==='heal'?tr('{0} tekrar oynayabilir.',sp.name):sp.name+' · Kondisyon %100';
 renderHub();
 if(open){
   const pack=$('.medical .supply.'+id);
   const dialog=document.createElement('dialog');
   dialog.id='unbox';dialog.className=id;
   dialog.setAttribute('aria-label',s.title+' paketi');
   dialog.innerHTML=`<h2>${s.title} paketi</h2><div class="burst">${pack.querySelector('.wrapper').outerHTML}
     <div class="items">${Array.from({length:s.qty},(_,i)=>`<svg style="--n:${i-1}" viewBox="0 0 96 96">${s.icon}</svg>`).join('')}</div></div>
     <div class="receipt"><b>+${s.qty} ${s.unit}</b><p>Çantanda ${stock(id)} adet var</p></div><button class="mini y">Tamam</button>`;
   pack.closest('.medical').append(dialog);
   dialog.onclose=()=>{dialog.remove();pack.focus({preventScroll:true})};
   dialog.querySelector('button').onclick=()=>dialog.close();
   dialog.showModal();
   if(SFX.ac&&!SFX.mute)SFX.tone('triangle',240,540,.44,.12);
   dialog.querySelector('.items').onanimationstart=()=>{
     if(SFX.ac&&!SFX.mute)[523,659,784].forEach((f,i)=>SFX.tone('sine',f,f,.32,.13,i*.09));
   };
 }
}
