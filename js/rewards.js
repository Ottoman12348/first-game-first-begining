'use strict';
let openingTier=1;
function rewardHTML(s,view=false){
 const rarity=RAR[s.rar], level=s.rar;
 const stats=statKeys(s.pos==='KL').map(k=>`<div class="attribute"><span>${STATDEF[k]}</span><strong>${s.st[k]}</strong><i style="--value:${CL(s.st[k],0,100)}%"></i></div>`).join('');
 const bursts=Array.from({length:[6,12,20,32,48,54][level]},(_,i)=>`<i style="--angle:${i*137.5}deg;--distance:${24+i%7*4}vmin;--wait:${i%8*.035}s"></i>`).join('');
 const foil=`<div class="foil"><img alt=""><i>${'★'.repeat(openingTier+1)}</i></div>`;
 const tag=view?'OYUNCU KARTI':'YENİ TRANSFER';
 return `<dialog id="reward" aria-label="${tag}" data-view="${view}" data-rarity="${level}" style="--glow:${rarity.ink || rarity.c}">
 <div class="rewardStage">
 <div class="packSeal pk tier${openingTier}">${foil}${foil}</div>
 <button class="mini" id="skipReward" autofocus>Atla »</button>
 <div class="sparks" aria-hidden="true">${bursts}</div>
 <section class="prize" hidden>
 <article class="prizeFace">
   <div class="prizeArt">
     <div class="overall">${ovr(s)}<small>${s.pos}</small></div>
     <div class="grade">${rarity.ad.toLocaleUpperCase('tr')}</div>
     ${porHTML('r'+PRO.squad.indexOf(s),484,444,'card')}
     <span class="stars">${'★'.repeat(level+1)}</span>
   </div>
   <div class="nameplate">${crestHtml(myKit())}<b>${esc(s.name)}</b><small>${myKit().ad}</small><em>#${s.no}</em></div>
   <div class="attributes">${stats}</div>
 </article>
 <div class="ability"><small>${tag}</small><h2>${tyName(s)}</h2><p>${TYPES[s.ty].d}</p>
 <div class="roleBadge">${POS[s.pos].ad}　·　Seviye ${s.lvl||1}</div>
 ${ozelOf(s)?`<div class="roleBadge">Özel yetenek: ${ozelName(ozelOf(s))} (${keyLabel(ozelKey(ozelOf(s)))})</div>`:''}
 <button class="mini y" data-a="keep">${view?'Kapat':careerPage==='market'?'Markete dön':'Devam et'}</button></div>
 </section></div></dialog>`;
}
function presentReward(view=false){
 const d=$('#reward'),skip=$('#skipReward'),card=d.querySelector('.prize'),keep=d.querySelector('[data-a=keep]');
 for(const img of d.querySelectorAll('.foil img'))img.src=matchSources[[1,4,2][openingTier]];
 d.showModal();
 const later=(fn,t)=>setTimeout(()=>{if(d.open&&d.isConnected&&card.hidden)fn()},t);
 function chime(n){
   if(SFX.mute||!SFX.ac||view)return;
   const hz=220*2**(n/12);
   SFX.tone('sine',hz,0,.7,.16);
   SFX.tone('triangle',hz*2,0,.3,.044);
 }
 const reveal=()=>{
   if(!d.open||!d.isConnected||!card.hidden)return;
   card.hidden=false;
   d.classList.add('shown');
   skip.hidden=true;
   keep.focus({preventScroll:true});
   if(!view)[0,7,12,16,19,24,28].slice(0,3+Number(d.dataset.rarity)).forEach((n,i)=>
     setTimeout(()=>{if(d.open&&d.isConnected)chime(n)},i*90));
 };
 skip.onclick=reveal;
 d.oncancel=e=>{e.preventDefault();if(card.hidden)reveal();else keep.click()};
 if(view||matchMedia('(prefers-reduced-motion: reduce)').matches)reveal();
 else{
   [0,3,7,12,15,19].forEach((n,i)=>later(()=>chime(n),[300,1350,2080,2620,3040,3360][i]));
   later(reveal,4150);
 }
}
