'use strict';
const plans = ['Savunma', 'Dengeli', 'Hücum'];
function mentality(t) {
  if (t.human && !S.demo) return S.plan;
  const gap = t.score - other(t).score;
  if (S.clock > S.dur * 0.72 && gap) return -Math.sign(gap);
  return 0;
}
function pausePanel() {
  const [a, b] = S.T,
    half = S.phase === 'half';
  $('#pause h2').textContent = (half ? 'Devre arası' : 'Mola') + ' · ' + a.score + ' – ' + b.score;
  $('#resume').textContent = half ? 'İkinci yarı' : 'Devam et';
  if(S.solo){
    const p=S.ctrl;
    $('#management').innerHTML='<h3>'+esc(p.name)+' · '+ROLE[p.f.r]+'</h3><p>Kondisyon %'+Math.round(p.stam)+'</p><p>'+p.ms.g+' gol · '+p.ms.a+' asist · '+p.ms.pc+' başarılı pas</p><p class="desc">Takım arkadaşın topu taşırken oyuncu değiştirme tuşuyla pas iste.</p>';
    return;
  }
  const tactics = plans
    .map(
      (name, i) =>
        `<button class="chip ${S.plan === i - 1 ? 'sel' : ''}" data-plan="${i - 1}">${name}</button>`,
    )
    .join('');
  const list = a.pl
    .map((p) => {
      const options =
        half && S.mode === 'career' && S.off.length < 3 && !p.sub
          ? PRO.squad
              .map((sp, j) =>
                eligiblePair(sp,p.src) && !unavailable(sp) && !PRO.xi.includes(j) && !a.pl.some((q) => q.src === sp)
                  ? `<option value="${j}">${esc(sp.name)} · ${ovr(sp)} · %${readiness(sp)}</option>`
                  : '',
              )
              .join('')
          : '';
      return `<div class="lineup"><span>${esc(p.name)} · ${p.ovr}<small>${ROLE[p.f.r]} · Kondisyon %${Math.round(p.fit??100)}</small></span>
   ${options ? `<select class="mini" aria-label="${esc(p.name)} yerine" data-sub="${p.i}"><option value="">Yedek seç</option>${options}</select>` : p.sub ? 'Girdi' : ''}</div>`;
    })
    .join('');
  $('#management').innerHTML =
    `<div class="desc">Şut ${a.st.sut} – ${b.st.sut} · Başarılı pas ${a.st.pasOk} – ${b.st.pasOk}</div>
 <div class="plan">${tactics}</div>
 <p class="desc">${['Kanatlar geriye gelir, savunma derinde kalır.', 'Kanatlar orta sahaya destek verir.', 'Kanatlar ileri çıkar, savunma çizgisi yükselir.'][S.plan + 1]}</p>
 ${S.mode === 'career' ? `<div class="lab">Devre arasında en fazla 3 değişiklik · ${S.off.length}/3</div>` : ''}${list}`;
}
$('#management').onclick = (e) => {
  if (e.target.dataset.plan === undefined) return;
  S.plan = Number(e.target.dataset.plan);
  pausePanel();
};
$('#management').onchange = (e) => {
  const el = e.target;
  if (!el.value || S.phase !== 'half' || S.mode !== 'career' || S.off.length >= 3) return;
  const t = S.T[0],
    i = Number(el.dataset.sub),
    old = t.pl[i],
    j = Number(el.value),
    sp = PRO.squad[j];
  if (
    !old ||
    old.sub ||
    !sp ||
    !eligiblePair(sp,old.src) || unavailable(sp) ||
    PRO.xi.includes(j) ||
    t.pl.some((p) => p.src === sp)
  )
    return;
  if (!confirm(old.name + ' yerine ' + sp.name + ' girsin mi?')) {
    el.value = '';
    return;
  }
  S.off.push(old);
  t.pl[i] = Object.assign(mkPlayer(t, i, sp), { x: old.x, y: old.y, fit:readiness(sp), sub: true });
  if (S.ctrl === old) S.ctrl = t.pl[i];
  pausePanel();
};

// Roller oyuncu bazında, oyun tarzı takım bazında kararları etkiler.
const identities = {
  EGL: { name: 'Dikey oyun', pass: 1.1, runs: .17, width: .91 },
  LYN: { name: 'Önde baskı', press: .23, runs: .12, depth: .02 },
  KIZ: { name: 'Dengeli' },
  MLM: { name: 'Kısa pas', pass: 1.4 },
  ALT: { name: 'Yüksek pres', press: 0.28 },
  AKZ: { name: 'Kontratak', runs: 0.18, depth: -0.025 },
  KOR: { name: 'Bire bir', pass: 0.76 },
  MOR: { name: 'Top kontrolü', pass: 1.25, depth: -0.02 },
  DMR: { name: 'Derin savunma', depth: -0.055 },
  POY: { name: 'Hızlı kanatlar', runs: 0.22, width: 1.14 },
};
function identity(kit) {
  return identities[kit.modelId || kit.k] || identities.KIZ;
}
