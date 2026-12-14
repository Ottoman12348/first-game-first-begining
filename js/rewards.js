'use strict';
let openingTier=1;
function rewardHTML(s){
 const rarity=RAR[s.rar], level=s.rar;
 const stats=statKeys(s.pos==='KL').map(k=>`<div class="attribute"><span>${STATDEF[k]}</span><strong>${s.st[k]}</strong><i style="--value:${CL(s.st[k],0,100)}%"></i></div>`).join('');
 const bursts=Array.from({length:[6,12,20,32,48][level]},(_,i)=>`<i style="--angle:${i*137.5}deg;--distance:${24+i%7*4}vmin;--wait:${i%8*.035}s"></i>`).join('');
 return `<dialog id="reward" aria-label="Paket açılışı" data-rarity="${level}" style="--glow:${rarity.c}">
 <div class="rewardStage">
 <div class="wrapper tier${openingTier}"><div class="foil"><img alt=""><i>${'★'.repeat(openingTier+1)}</i></div></div>
 <button class="mini" id="skipReward" autofocus>Atla »</button>
 <div class="sparks" aria-hidden="true">${bursts}</div>
 <section class="prize" hidden>
 <div class="prizeFace">
 <div class="grade">${rarity.ad}</div>
 <div class="overall">${ovr(s)}<small>${s.pos}</small></div>
 ${porHTML('r'+PRO.squad.indexOf(s),176,202,'f')}
 <b>${esc(s.name)}</b><span>${POS[s.pos].ad}</span>
 </div>
 <div class="ability"><small>${PRO.squad.includes(s)?'YENİ TRANSFER':'ÖNİZLEME · KADRO DOLU'}</small><h2>${tyName(s)}</h2><p>${TYPES[s.ty].d}</p>
 <div class="attributes">${stats}</div>
 <button class="mini y" data-a="keep">Markete dön</button></div>
 </section></div></dialog>`;
}
function presentReward(){
 const d=$('#reward'),skip=$('#skipReward'),card=d.querySelector('.prize'),keep=d.querySelector('[data-a=keep]');
 d.querySelector('.foil img').src=matchSources[[1,4,2][openingTier]];
 d.showModal();
 const reveal=()=>{
   if(!d.open||!d.isConnected||!card.hidden)return;
   card.hidden=false;
   d.classList.add('shown');
   skip.hidden=true;
   keep.focus();
   SFX.play(HNEW.rar>=3?'roket':'sihir');
 };
 skip.onclick=reveal;
 d.oncancel=e=>{e.preventDefault();if(card.hidden)reveal();else keep.click()};
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)reveal();
 else setTimeout(reveal,1850);
}
