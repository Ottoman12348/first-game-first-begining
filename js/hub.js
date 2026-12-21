'use strict';
/* ---------- menü, giriş ---------- */
const TOUCH = matchMedia('(pointer:coarse)').matches;
function save() {
  try {
    localStorage.setItem('superayak', JSON.stringify(CFG));
  } catch (e) {}
}
function chips(el, items, sel, on) {
  el.innerHTML = items
    .map(
      (it, i) =>
        `<button class="chip${i === sel ? ' sel' : ''}" data-i="${i}" ${it.dis ? 'disabled' : ''}>${it.html}</button>`,
    )
    .join('');
  for(const btn of el.children){
    btn.setAttribute('aria-pressed',String(btn.classList.contains('sel')));
    btn.title=btn.textContent.trim();
  }
  el.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    on(+b.dataset.i);
    drawMenu();
  };
}
const kitHtml = k=>crestHtml(k)+k.ad;
function drawMenu() {
  if (CFG.opp === CFG.team) CFG.opp = (CFG.team + 1) % KITS.length;
  $('#homeName').innerHTML=kitHtml(KITS[CFG.team]);
  $('#awayName').innerHTML=kitHtml(KITS[CFG.opp]);
  const qualityIndex=[0,1,2].includes(CFG.graphics)?CFG.graphics:0;
  chips($('#graphics'),['Otomatik','Yüksek','Performans'].map(html=>({html})),qualityIndex,i=>{CFG.graphics=i;save()});
  $('#graphicsNote').textContent=[
    'Ayrıntı ve çözünürlük maçın akıcılığına göre ayarlanır.',
    'Yüksek çözünürlük, net çim dokusu ve hareketli oyuncu gölgeleri.',
    'Daha düşük çözünürlük ve sade gölgeler.'
  ][qualityIndex];
  chips($('#angle'),['Yayın','Saha kenarı'].map(html=>({html})),CFG.sideline===1?1:0,i=>{CFG.sideline=i;save()});
  chips(
    $('#zoom'),
    ['Geniş', 'Normal', 'Yakın'].map((html) => ({ html })),
    CFG.zoom ?? 1,
    (i) => {
      CFG.zoom = i;
      save();
    },
  );
  chips(
    $('#teams'),
    KITS.map((k) => ({ html: kitHtml(k) })),
    CFG.team,
    (i) => {
      if(CFG.opp===i)CFG.opp=CFG.team;
      CFG.team = i;
      save();
    },
  );
  chips(
    $('#opps'),
    KITS.map((k, i) => ({ html: kitHtml(k), dis: i === CFG.team })),
    CFG.opp,
    (i) => {
      CFG.opp = i;
      save();
    },
  );
  chips(
    $('#dur'),
    DURS.map((d) => ({ html: d[1] })),
    Math.max(
      0,
      DURS.findIndex((d) => d[0] === CFG.dur),
    ),
    (i) => {
      CFG.dur = DURS[i][0];
      save();
    },
  );
  chips(
    $('#ths'),
    THORDER.map(k=>({html:THEMES[k].ad})),
    THORDER.indexOf(CFG.th),
    (i) => {
      CFG.th = THORDER[i];
      save();
    },
  );
  for(const team of [false,true]){
    let data;
    try{data=JSON.parse(localStorage.getItem(playerKey+(team?'_takim':'')))}catch{}
    $(team?'#teamSub':'#hubSub').textContent=data&&KITS[data.team]
      ? KITS[data.team].ad+' · Sezon '+data.season+' · Hafta '+(data.week+1)
      : team?'Kadro kur ve takımı yönet':'Kendi futbolcunu oluştur';
  }
}
try {
  drawMenu();
} catch (e) {
  console.warn('Menü kayıtsız kuruluyor:', e);
  Object.assign(CFG, { team: 0, opp: 1, diff: 1, dur: 300, th: 'stadyum' });
  PRO = null;
  drawMenu();
}

/* ---------- kariyer merkezi ---------- */
let HSEL = 4,
  HKIT = 0,
  HCONF = false,
  HNEW = null;
const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const stCol = (v) => (v >= 80 ? '#7bd88f' : v >= 65 ? '#ffd23f' : v >= 50 ? '#ff8a1f' : '#ff6b6b');
const kitSw = crestHtml;
const rosterWarning = 'Paket açmak veya transfer yapmak için önce 1 yedek oyuncuyu satmalısın.';
const coinTx = (n) => `<span class="coin"></span>${n}`;
const rarTag = (r) => `<span class="rt" style="--rc:${RAR[r].ink || RAR[r].c}">${RAR[r].ad}</span>`;
const selP = () => PRO.squad[HSEL] || PRO.squad[PRO.xi[0]];
const rarDots = (r) => {
  const c = RAR.map(() => 0);
  r.forEach((s) => c[s.rar]++);
  return `<span class="rds">${c.map((n, k) => (n ? `<span class="rd" style="background:${RAR[k].ink || RAR[k].c}" title="${RAR[k].ad}">${n}</span>` : '')).join('')}</span>`;
};
const porHTML = (src, w, h, m) =>
  `<canvas class="por" data-s="${src}" data-w="${w}" data-h="${h}" data-m="${m}" style="width:${w}px;height:${h}px"></canvas>`;
function myKit() {
  return KITS[PRO.team];
}
/* kart portresi: tam boy kartta uzun oyuncular sığsın diye küçültülür; kafa kartında kafa hep aynı yerde ve boyda durur */
function porDraw(c, sp, kit) {
  const w = +c.dataset.w,
    h = +c.dataset.h,
    f = c.dataset.m === 'f';
  c.width = Math.round(w * DPR);
  c.height = Math.round(h * DPR);
  const g=c.getContext('2d');
  if(world3D&&!sp.img){
    if(c.dataset.m==='card')world3D.portrait(c,sp,kit,.68);
    else if(f)world3D.portrait(c,sp,kit,-.25);
    else g.drawImage(miniPortrait(sp,kit),0,0,c.width,c.height);
    return;
  }
  const image=sp.img?faceImg(sp.img):headAtlas;
  if(!image?.naturalWidth)return;
  const i=sp.img?0:sp.portrait??0,cols=sp.img?1:4;
  const sw=image.naturalWidth/cols,sh=image.naturalHeight/cols;
  const scale=Math.min(c.width/sw,c.height/sh);
  g.drawImage(image,i%cols*sw,Math.floor(i/cols)*sh,sw,sh,
    (c.width-sw*scale)/2,(c.height-sh*scale)/2,sw*scale,sh*scale);
}
function drawPortraits() {
  if (!PRO) return;
  const kit = myKit();
  for (const c of $('#hubIn').querySelectorAll('canvas.por')) {
    const sp = PRO.squad[+c.dataset.s.slice(1)];
    if (sp) porDraw(c, sp, kit);
  }
}
const tyName = (s) => (TYPES[s.ty] ? TYPES[s.ty].ad : '');
function pRow(s, j, sel, lab) {
  const r = RAR[s.rar];
  return `<button class="pr${sel ? ' sel' : ''}" style="--rc:${r.c}" data-a="sel" data-i="${j}"><span class="pf">${porHTML('r' + j, 42, 42, 'h')}<i>${s.no}</i></span>
 <span class="pn">${esc(s.name)} ${rarTag(s.rar)}${s.pts ? `<span class="badge">+${s.pts}</span>` : ''}<small>${lab} · ${tyName(s)}${ozelOf(s) ? ` · <span style="white-space:nowrap">★ ${ozelName(ozelOf(s))}</span>` : ''}</small><span class="xpb"><i style="width:${Math.min(100, (s.xp / xpNeed(s.lvl)) * 100)}%"></i></span></span>
 <span class="lv">Seviye ${s.lvl}</span><span class="ov2" style="color:${r.ink || r.c}">${ovr(s)}</span></button>`;
}
function tblHTML() {
  const rk = rankTbl();
  return `<table class="ltb"><tr><th>#</th><th class="tl">Takım</th>${['O','G','B','M','Av','P'].map(h=>`<th>${tr(h)}</th>`).join('')}</tr>${rk
    .map((ti, n) => {
      const r = PRO.tbl[ti],
        k = ti === PRO.team ? myKit() : KITS[ti];
      return `<tr class="${ti === PRO.team ? 'me' : ''}"><td>${n + 1}</td><td class="tl">${kitSw(k)}${esc(k.ad)}</td><td>${r.o}</td><td>${r.g}</td><td>${r.b}</td><td>${r.m}</td><td>${r.a - r.y > 0 ? '+' : ''}${r.a - r.y}</td><td><b>${ptsOf(r)}</b></td></tr>`;
    })
    .join('')}</table>`;
}
const tName = (ti) => (ti === PRO.team ? myKit().ad : KITS[ti].ad);
let careerPage='home';
const careerTabs={home:'Maç günü',players:'Oyuncular',league:'Lig',market:'Market'};
function hubHTML() {
  if (!PRO)
    return `<section class="selectClub">
     <header><div><small>YENİ KARİYER</small><h2>${teamCareer?'Takım':'Oyuncu'} kariyeri</h2></div><button class="mini" data-a="back">Ana menü</button></header>
     <p>${teamCareer?'Kulübünü seç, ilk 7’yi kur ve tüm takımı yönet.':'Kulübünü seç. Sonraki adımda kendi futbolcunu oluşturacaksın.'}</p>
     <div class="teams">${KITS.map((k,i)=>`<button class="chip" data-a="kit" data-i="${i}" aria-pressed="${i===HKIT}" style="--team:${k.c1}">${kitSw(k)}${k.ad}<small>${THEMES[k.th].ad}</small></button>`).join('')}</div>
     <button class="go" data-a="new">${teamCareer?'Kariyere başla':'Futbolcunu oluştur'}　→</button>
    </section>`;
  if(!teamCareer) HSEL=PRO.xi[heroSlot()];
  if (!PRO.squad[HSEL]) HSEL = PRO.xi[4];
  const kit = myKit(),
    m = nextFx(),
    home = m[0] === PRO.team,
    oi = home ? m[1] : m[0],
    o = KITS[oi],
    opp = teamXI(oi),
    rt = rosterOvr(opp),
    mine = xiOf(PRO.squad, PRO.xi),
    my = rosterOvr(mine);
  const sp = selP(),
    gk = sp.pos === 'KL',
    need = xpNeed(sp.lvl),
    R0 = RAR[sp.rar],
    cap = R0.cap,
    slotOf = PRO.xi.indexOf(HSEL),
    T = TYPES[sp.ty];
  const effective=matchStats(sp);
  const stats = statKeys(gk)
    .map((k) => {
      const v = sp.st[k],
        c = trainCost(v),
        full = v >= cap || (sp.rar === 4 && ovr(sp) >= 94);
      return `<div class="st"><span>${k==='kon'?'Dayanıklılık':STATDEF[k]}</span><span class="sb"><i style="width:${v}%;background:${stCol(v)}"></i><b style="left:${cap}%"></b></span><span class="v" title="Maç puanı ${effective[k]}">${v}${effective[k]>v?`<sup style="color:#6aefcf">+${effective[k]-v}</sup>`:''}</span>
  <button class="mini y" data-a="pt" data-k="${k}" ${!sp.pts || full ? 'disabled' : ''} aria-label="${tr('{0} puan ver',trText(STATDEF[k]))}">+1</button>
  <button class="mini" data-a="tr" data-k="${k}" ${full ? 'disabled' : ''} title="Antrenman">${full ? 'Tavan' : coinTx(c)}</button></div>`;
    })
    .join('');
  let promo;
  if (sp.rar < 4) {
    const pr = PROMO[sp.rar],
      nx = RAR[sp.rar + 1],
      ok = sp.lvl >= pr.lvl;
    promo = `<div class="skb"><div class="skr"><b>Terfi</b> ${rarTag(sp.rar)} → ${rarTag(sp.rar + 1)}</div>
   <div class="desc">Stat tavanı ${R0.cap} → ${nx.cap}, genel puan en az ${nx.g[0]}. Gerekli: seviye ${pr.lvl}${sp.lvl < pr.lvl ? ` (şu an ${sp.lvl})` : ''}.</div>
   <div class="skr"><button class="mini y" data-a="promo" ${ok ? '' : 'disabled'}>Terfi ettir · ${coinTx(pr.cost)}</button></div></div>`;
  } else promo = `<div class="skb"><div class="desc">${rarTag(sp.rar)} ${sp.rar === 5 ? 'En üst kademede.' : 'Genel puan tavanı 94 · İkonik seri 10 özel futbolcuyla sınırlı.'}</div></div>`;
  const canSell=slotOf<0&&PRO.squad.length>SQMIN;
  const xiAct=`<div class="readiness"><b>${slotOf<0?'Yedek':ROLE[FORM[slotOf].r]} · Kondisyon %${readiness(sp)}</b>
    <meter value="${readiness(sp)}" max="100"></meter>
    ${unavailable(sp)?`<b class="hurt">Sakat · ${sp.injury} maç dinlenmeli</b>`:''}
    <div class="skr"><button class="mini y" data-a="swap">${swapFrom==null?'Yer değiştir':'Vazgeç'}</button>
    <button class="mini" data-a="nav" data-page="market">Sağlık ürünleri</button>
    ${canSell?`<button class="mini" data-a="sell">Sat · ${coinTx(sellOf(sp))}</button>`:''}</div>
    ${teamCareer?supplyBag(sp):''}
    <small role="status">${esc(teamNotice||'Bir kartı sürükle veya Yer değiştir düğmesini kullan.')}</small></div>`;
  const rev = HNEW ? rewardHTML(HNEW) : '';
  const full = PRO.squad.length >= SQMAX;
  const packs = PACKS.map(
    (p, k) =>
      `<div class="pk tier${k}">
         <div class="foil"><img alt="${p.ad}"><i aria-hidden="true">${'★'.repeat(k+1)}</i></div>
         <button class="mini y" data-a="pack" ${full?'disabled':''} data-p="${k}" aria-label="${tr('{0} aç, {1} altın',trText(p.ad),p.cost)}"
           >${coinTx(p.cost)}</button>
       </div>`,
  ).join('');
  const weeks = PRO.fx
    .map((w, i) => {
      const mm = w.find((x) => x[0] === PRO.team || x[1] === PRO.team),
        h = mm[0] === PRO.team;
      return `<i class="${i < PRO.week ? 'd' : i === PRO.week ? 'c' : ''}" title="${h ? 'İç saha' : 'Deplasman'}: ${esc(tName(h ? mm[1] : mm[0]))}">${i + 1}</i>`;
    })
    .join('');
  const lr = PRO.lastRes
    ? `<div class="desc" style="margin-top:12px"><b>Geçen hafta:</b> ${PRO.lastRes.map(([h, a, gh, ga]) => `${esc(tName(h))} ${gh}-${ga} ${esc(tName(a))}`).join(' · ')}</div>`
    : '';
  const lastS = PRO.last
    ? `<div class="desc" style="margin-bottom:10px">Geçen sezon (${PRO.last.season}) ${PRO.last.pos}. oldun.</div>`
    : '';
  const place=rankTbl().indexOf(PRO.team)+1;
  const schedule=PRO.fx.map((round,i)=>{
    const [h,a]=round.find(pair=>pair.includes(PRO.team));
    return `<li class="${i===PRO.week?'current':''}"><b>${i+1}</b> ${esc(tName(h===PRO.team?a:h))}<small>${h===PRO.team?'İç saha':'Deplasman'}</small></li>`;
  }).join('');
  const hurt=mine.filter(unavailable);
  const tired=mine.filter(p=>readiness(p)<100).sort((a,b)=>readiness(a)-readiness(b));
  const check= hurt[0] || tired[0];
  const condition=teamCareer?`<div class="fitCheck">
    <strong>${hurt.length?hurt.length+' sakat':tired.length?'Sakat yok':'✓ İlk 7 hazır'}</strong>
    <span>${!check?'Sakat yok · Enerji %100':hurt.length?esc(check.name)+' · '+check.injury+' maç':esc(check.name)+' · Enerji %'+readiness(check)}</span>
    ${check?`<button class="mini" data-a="checkFit" data-i="${PRO.squad.indexOf(check)}">${hurt.length?'Tedavi et veya değiştir':'Enerjiyi kontrol et'} ›</button>`:''}
  </div>`:'';
  const fixtureCard=`<section class="matchHero box">
      <h3>HAFTA ${PRO.week+1} / ${PRO.fx.length}　·　${home?'İÇ SAHA':'DEPLASMAN'}</h3>
      <div class="clash">
      ${(home?[[kit,my],[o,rt]]:[[o,rt],[kit,my]]).map(([team,strength])=>`<div>${kitSw(team,'crest')}<b>${esc(team.ad)}</b><small>Güç ${strength}</small></div>`).join('<em>VS</em>')}
      </div>
      <p>${THEMES[KITS[m[0]].th].ad} · ${identity(o).name}</p>
      <div class="jerseys" role="group" aria-label="Forma seç">
      ${['İç saha','Deplasman'].map((label,i)=>{
        const club=matchKit(kit,i);
        return `<button class="mini" data-a="jersey" data-i="${i}" aria-pressed="${i===(PRO.jersey??Number(!home))}">
          <svg viewBox="0 0 40 38" width="28" height="27" aria-hidden="true"><path d="M13 2Q20 10 27 2L39 9L34 19L30 17V36H10V17L6 19L1 9Z" stroke="#fff9" fill="${club.c1}"/><path d="M13 2L20 9L27 2M11 31H29" fill="none" stroke="${club.c2}" stroke-width="4"/></svg>${label}</button>`;
      }).join('')}</div>
      ${condition}<div class="kickoffRow"><button class="play" data-a="play">${teamCareer&&hurt.length?"Kadroya git":"Maça çık"}　▶</button></div>
      <div class="path" style="--half:${PRO.fx.length/2}">${weeks}</div>
    </section>`;
  const pages={
    home:fixtureCard+`<aside class="stack">
    <div class="box seasonPanel"><h3>SEZON ÖZETİ</h3><div class="figures"><span><b>${place}.</b>Sıra</span><span><b>${ptsOf(PRO.tbl[PRO.team])}</b>Puan</span><span><b>${PRO.tbl[PRO.team].g}</b>Galibiyet</span></div></div>
    <div class="box objective"><h3>HAFTANIN HEDEFİ</h3><strong>${mission()[0]}</strong><p class="gold">+60 altın</p></div>
    <button class="mini y arrange" data-a="board">Kadroyu düzenle　↗</button>
    </aside>`,
    players:teamCareer&&careerPage==='players'?lineupView():'',
    profile:`<div class="profilePane"><div class="box" style="--rc:${R0.c}"><div class="skr" style="margin-bottom:10px;align-items:flex-start"><span class="pfb">${porHTML('r' + HSEL, 102, 124, 'f')}</span><span style="display:flex;flex-direction:column;gap:8px;flex:1;min-width:0"><span class="pn" style="font-size:19px">${esc(sp.name)} ${rarTag(sp.rar)}<small>${POS[sp.pos].ad} · No ${sp.no} · Seviye ${sp.lvl} · ${sp.xp}/${need} XP</small></span></span><span class="ov2" style="color:${R0.ink || R0.c};font-size:34px">${ovr(sp)}</span></div>
   <button class="mini viewCard" data-a="card">Oyuncu kartını gör　↗</button>
   ${teamCareer?xiAct:''}
   ${stats}
   <div class="tyb"><b>${T.ad}</b><span>${T.d}</span></div>
   ${recordHTML(sp.record)}
   <p class="desc">${sp.pts || 0} gelişim puanı · Özellik sınırı ${cap}</p>
   ${promo}</div>
</div>`,
    league:`<div class="stack"><div class="box"><h3>PUAN DURUMU</h3>${PRO.tbl.length<KITS.length?'<p class="desc">Mevcut sezonun puanları korundu. Gelecek sezon lig 10 takıma çıkacak.</p>':''}${lastS}${tblHTML()}
  ${PRO.history?.length ? `<details><summary>Son sezonlar</summary>${PRO.history.map((h) => `<p class="desc">Sezon ${h.season} · ${h.pos}. sıra · ${tr('Şampiyon')} ${KITS[h.champion].ad}</p>`).join('')}</details>` : ''}</div>
${lr}<div class="box historyBox"><details><summary>${myKit().ad} · Kariyer geçmişi ve kayıt</summary><p>Şampiyonluk · ${PRO.cups}</p><div class="desc">${PRO.played} maç · ${PRO.won} galibiyet · ${PRO.drawn} beraberlik · ${PRO.played - PRO.won - PRO.drawn} yenilgi · ${PRO.goals} gol</div>
   <div style="margin-top:10px" class="skr"><button class="mini" data-a="reset">Kariyeri sıfırla</button><span class="conf${HCONF ? ' on' : ''}">Emin misin? Tüm ilerleme silinir. <button class="mini y" data-a="reset2">Evet, sil</button><button class="mini" data-a="reset0">Vazgeç</button></span></div></details></div></div><div class="box"><h3>FİKSTÜR</h3><ol class="rounds">${schedule}</ol></div>`,
    market:!teamCareer?(careerPage==='market'?gearShop(sp):''):`${supplyShelf()}
 ${full?`<div class="rosterWarning" role="alert"><span><b>Kadro dolu · ${PRO.squad.length}/${SQMAX}</b>${rosterWarning}</span><button class="mini y" data-a="nav" data-page="players" data-reserves>Kadroya git ›</button></div>`:''}
 <div class="box"><h3>TRANSFER PAZARI</h3><p class="desc">Hafta ${PRO.week+1} · Kadro ${PRO.squad.length}/${SQMAX} · Her hafta yenilenir</p>${marketHTML()}</div>
  <div class="box"><h3>OYUNCU PAKETLERİ</h3><p class="desc">${full?'Kadro dolu · Paketler kilitli':'Oyuncu paketleri denemeye açık'}</p><div class="pks">${packs}</div></div>
`,
  };
  if(!teamCareer){
    const card=`<div class="box myCard"><h3>FUTBOLCUM　·　#${sp.no}</h3>
      <div class="soloPortrait">${porHTML('r'+HSEL,154,176,'f')}<strong>${ovr(sp)}</strong></div>
      <h2>${esc(sp.name)}</h2><p>${ROLE[FORM[heroSlot()].r]} · ${T.ad}</p>
      <div class="xpb"><i style="width:${100*sp.xp/need}%"></i></div>
      <small>Seviye ${sp.lvl}　·　${sp.xp} / ${need} XP</small>
      <div class="figures">${[['games','Maç'],['g','Gol'],['a','Asist']].map(([k,label])=>`<span><b>${sp.record?.[k]||0}</b>${label}</span>`).join('')}</div>
      ${careerPage==='home'?'<button class="mini y" data-a="nav" data-page="players">Oyuncumu geliştir　↗</button>':''}</div>`;
    pages.home=card+fixtureCard;
    pages.players=card;
  }
  pages.players+=pages.profile;
  return `<header class="careerTop">${kitSw(kit,'crest')}<div><small>${teamCareer?'TAKIM KARİYERİ':'OYUNCU KARİYERİ'} · SEZON ${PRO.season}</small><h2>${esc(kit.ad)}</h2></div>
  <span class="bank">${coinTx(PRO.coins)} Altın</span><button class="mini" data-a="back">Ana menü</button></header>
  <nav class="careerNav">${Object.entries(teamCareer?{...careerTabs,players:'Kadro'}:{...careerTabs,players:'Futbolcum',market:'Ekipman'}).map(([key,label])=>`<button data-a="nav" data-page="${key}" aria-pressed="${careerPage===key}">${label}</button>`).join('')}</nav>
  ${rev}<main class="careerPage ${careerPage}">${pages[careerPage]}</main>`;
}
function renderHub() {
  const el = $('#hubIn'),
    y = $('#hub').scrollTop;
  el.classList.toggle('soloHub',!teamCareer);
  el.classList.toggle('teamHub',teamCareer);
  el.innerHTML = hubHTML();
  if(teamCareer&&world3D&&PRO&&careerPage==='market'){
    const items=offers();
    el.querySelectorAll('.offerHead').forEach((c,i)=>paintHead(c,items[i].sp,myKit()));
  }
  el.querySelectorAll('.foil img').forEach((img,i)=>{img.src=matchSources[[1,4,2][i]]});
  $('#hub').scrollTop = y;
  drawPortraits();
  if(HNEW && $('#reward')) presentReward();
}
function openHub() {
  careerPage='home';swapFrom=null;teamNotice='';
  $('#hub').scrollTop=0;
  show('#menu', false);
  show('#end', false);
  show('#pause', false);
  show('#touch', false);
  if (S.mode !== 'demo') newMatch('demo');
  HCONF = false;
  show('#hub', true);
  renderHub();
}
$('#hubIn').onclick = (e) => {
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled) return;
  if($('#reward')?.open && b.dataset.a!=='keep')return;
  const a = b.dataset.a,
    sp = PRO && selP();
  SFX.init();
  if(a==='jersey'){
    const old=PRO.jersey;
    PRO.jersey=Number(b.dataset.i);
    if(!savePro())PRO.jersey=old;
    renderHub();return;
  }
  if(a==='card'){
    $('#hubIn').insertAdjacentHTML('beforeend',rewardHTML(sp,true));
    porDraw($('#reward canvas'),sp,myKit());
    presentReward(true);
    return;
  }
  if(a==='keep'&&$('#reward')?.dataset.view==='true'){
    const dialog=$('#reward');dialog.close();dialog.remove();return;
  }
  if(a==='nav'){
    swapFrom=null;teamNotice='';
    careerPage=b.dataset.page;
    if(b.hasAttribute('data-reserves'))HSEL=PRO.squad.findIndex((_,i)=>!PRO.xi.includes(i));
    HCONF=false;
    $('#hub').scrollTop=0;
    renderHub();
    return;
  }
  if(!teamCareer&&['board','xi','sell','sel','buy','pack'].includes(a))return;
  if(teamCareer&&a==='checkFit'){
    HSEL=+b.dataset.i;swapFrom=null;teamNotice='';careerPage='players';
    $('#hub').scrollTop=0;renderHub();return;
  }
  if(teamCareer&&a==='inspect'){
    if(swapFrom!=null)swapInCareer(swapFrom,+b.dataset.i);
    else{HSEL=+b.dataset.i;teamNotice=''}
    renderHub();return;
  }
  if(teamCareer&&a==='swap'){
    swapFrom=swapFrom==null?HSEL:null;
    teamNotice=swapFrom==null?'':'Şimdi ikinci kartı seç.';
    renderHub();return;
  }
  if(teamCareer&&a==='formation'){
    PRO.shape=+b.dataset.i;savePro();renderHub();return;
  }
  if(a==='mentality'&&teamCareer&&careerPage==='players'){
    const old=PRO.plan;
    PRO.plan=planOf(+b.dataset.plan);
    if(!savePro())PRO.plan=old;
    renderHub();return;
  }
  if(a==='supply'||a==='heal'||a==='restoreFit'){
    supplyAction(a==='supply'?b.dataset.kind:a,a==='supply',sp);return;
  }
  if(a==='gearTab'||a==='equip'){
    if(teamCareer||careerPage!=='market'||!sp)return;
    if(a==='gearTab')gearTab=b.dataset.type;
    else equip(sp,gearTab,Number(b.dataset.i));
    renderHub();
    return;
  }
  if (a === 'board') {
    openBoard();
    return;
  }
  if (a === 'back') {
    show('#hub', false);
    show('#menu', true);
    drawMenu();
    return;
  }
  if (a === 'kit') HKIT = +b.dataset.i;
  else if (a === 'new') {
    careerPage='home';
    newPro(HKIT,!teamCareer);
    if(!teamCareer){openEd(true);return}
    HSEL = PRO.xi[4];
    HNEW = null;
  } else if (a === 'play') {
    if(teamCareer&&PRO.xi.some(j=>unavailable(PRO.squad[j]))){
      HSEL=PRO.xi.find(j=>unavailable(PRO.squad[j]));
      careerPage='players';teamNotice='Sakat oyuncuyu değiştir veya tedavi et.';
      $('#hub').scrollTop=0;renderHub();return;
    }
    if(!teamCareer&&PRO.hero==null){openEd();return}
    startCareer();
    return;
  } else if (a === 'sel') HSEL = +b.dataset.i;
  else if (a === 'pt') {
    const k = b.dataset.k;
    if (sp.pts > 0 && sp.st[k] < RAR[sp.rar].cap && (sp.rar !== 4 || ovr(sp) < 94)) {
      sp.pts--;
      sp.st[k]++;
      sp.rar = rarOf(ovr(sp));
    }
  } else if (a === 'tr') {
    const k = b.dataset.k;
    if (sp.st[k] < RAR[sp.rar].cap && (sp.rar !== 4 || ovr(sp) < 94)) {

      sp.st[k]++;
      sp.rar = rarOf(ovr(sp));
    }
  } else if (a === 'promo') {
    const pr = PROMO[sp.rar];
    if (sp.rar < 4 && sp.lvl >= pr.lvl) {

      setRating(sp, Math.max(ovr(sp) + 2, RAR[sp.rar + 1].g[0]));
      SFX.play('sihir');
    }
  } else if (a === 'buy') buy(+b.dataset.i);
  else if (a === 'pack') {
    const k = +b.dataset.p,
      p = PACKS[k];
    if (PRO.squad.length >= SQMAX) return;
    if (p) {
      HNEW = rollPack(k);
      PRO.squad.push(HNEW);
      HSEL = PRO.squad.length - 1;
      openingTier = k;
      $('#hub').scrollTop = 0;
    }
  } else if (a === 'sell') {
    swapFrom=null;teamNotice='';
    if (PRO.xi.indexOf(HSEL) < 0 && PRO.squad.length > SQMIN && confirm(tr('{0} satılsın mı?', sp.name))) {
      PRO.coins += sellOf(sp);
      PRO.squad.splice(HSEL, 1);
      PRO.xi = PRO.xi.map((j) => (j > HSEL ? j - 1 : j));
      HSEL = PRO.xi[4];
      HNEW = null;
    }
  } else if (a === 'keep') {
    HNEW = null;
    openingTier = 1;
    $('#reward')?.close();
  }
  else if (a === 'reset') HCONF = true;
  else if (a === 'reset0') HCONF = false;
  else if (a === 'reset2') {
    try {
      if (lastSave !== localStorage.getItem(PKEY)) throw Error();
      if (lastSave) localStorage.setItem(backupKey, lastSave);
      localStorage.removeItem(PKEY);
      PRO = lastSave = HNEW = null;
      HCONF = false;
    } catch {
      warnSave('Yedek alınamadı veya kayıt değişti. Sıfırlama iptal edildi.');
    }
  }
  if (PRO) savePro();
  renderHub();
};
