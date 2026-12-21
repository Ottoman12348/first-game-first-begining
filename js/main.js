'use strict';
let world3D = null;
const fieldCanvas = $('#stadium');
function initView() {
  try {
    if (window.THREE) world3D = makeWorld3D(fieldCanvas);
  } catch (e) {
    console.warn('3D görünüm açılamadı', e);
  }
  fieldCanvas.style.display = world3D ? 'block' : 'none';
}
initView();
if(world3D)restoreModels().catch(()=>{});
fieldCanvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  endFilm();
  world3D = null;
  fieldCanvas.style.display = 'none';
});
fieldCanvas.addEventListener('webglcontextrestored', initView);
$('#slots').value = slot;
$('#slots').onchange = (e) => {
  location.hash = e.target.value;
  location.reload();
};
$('#restore').onclick = ()=>{
  const old=teamCareer;
  selectCareer($('#saveMode').value==='team');
  restorePrevious();
  selectCareer(old);
};
function show(id, on) {
  $(id).classList.toggle('on', on);
}
function startMatch() {
  SFX.init();
  if (SFX.ac && SFX.ac.state === 'suspended') SFX.ac.resume();
  newMatch('quick');
  show('#menu', false);
  show('#end', false);
  show('#pause', false);
  show('#touch', TOUCH);
  banner('BAŞLA!', '#ffd23f', S.T[0].kit.ad + ' - ' + S.T[1].kit.ad);
  SFX.play('whistle');
}
function toMenu() {
  $('#drillPad').hidden=true;
  newMatch('demo');
  show('#end', false);
  show('#pause', false);
  show('#touch', false);
  show('#menu', true);
  drawMenu();
}
function togglePause() {
  if (!S || S.demo || S.phase === 'over') return;
  S.paused = !S.paused;
  if(S.lesson)$('#drillPad').hidden=S.paused;
  if (S.paused) pausePanel();
  else if (S.phase === 'half') S.stT = 0;
  show('#pause', S.paused);
}
function showEnd() {
  const A = S.T[0],
    B = S.T[1];
  $('#eScore').textContent = A.score + ' - ' + B.score;
  $('#eRes').textContent =
    A.score > B.score ? 'Kazandın!' : A.score < B.score ? 'Kaybettin, rövanş zamanı' : 'Berabere';
  $('#eRew').innerHTML = '';
  showHighlights();
  const car = S.mode === 'career';
  $('#again').textContent = car ? 'Kariyere dön' : 'Rövanş';
  $('#again').onclick = car ? openHub : startMatch;
  if (car) careerEnd();
  if (S.mode === 'practice') {
    $('#again').textContent = 'Tekrar çalış';
    $('#again').onclick = () => $('#practice').click();
    $('#eRes').textContent =
      Number(A.st.pasOk >= 5) +
      Number(A.st.isa >= 2) +
      Number(A.score >= 1) +
      ' / 3 hedef · ' +
      A.st.pasOk +
      ' pas · ' +
      A.st.isa +
      ' isabet · ' +
      A.score +
      ' gol';
  }
  if(S.lesson){
    const {item,hits}=S.lesson;
    $('#drillPad').hidden=true;
    $('#again').onclick=()=>startLesson(item);
    $('#eRes').textContent=item.name+' · '+hits+' başarılı deneme';
  }
  const tp = A.st.pos + B.st.pos || 1,
    pa = (s) => (s.pas ? Math.round((s.pasOk / s.pas) * 100) : 0);
  const rows = [
    ['Faul', A.st.fouls, B.st.fouls, ''],
    ['Başarılı pas', A.st.pasOk, B.st.pasOk, ''],
    ['Şut', A.st.sut, B.st.sut, ''],
    ['İsabetli şut', A.st.isa, B.st.isa, ''],
    ['Pas isabeti', pa(A.st), pa(B.st), '%'],
    ['Topa sahip olma', Math.round((A.st.pos / tp) * 100), Math.round((B.st.pos / tp) * 100), '%'],
  ];
  $('#eRows').innerHTML = rows
    .map((r) => {
      const s = r[1] + r[2] || 1;
      return `<div class="row"><div class="t"><span>${r[1]}${r[3]}</span><span>${r[0]}</span><span>${r[2]}${r[3]}</span></div><div class="bar"><i style="width:${(r[1] / s) * 100}%;background:${A.kit.c1}"></i><i style="width:${(r[2] / s) * 100}%;background:${B.kit.c1}"></i></div></div>`;
    })
    .join('');
  $('#eRate').innerHTML = S.mode === 'practice' ? '' : ratingHTML();
  show('#touch', false);
  show('#end', true);
}
const santra=$('#santra');
$('#start').onclick=()=>{drawMenu();santra.showModal();santra.scrollTop=0};
$('#closeSantra').onclick=()=>santra.close();
$('#launch').onclick=()=>{santra.close();save();startMatch()};
$('#volume').value=CFG.volume??50;
$('#volumeValue').textContent='%'+$('#volume').value;
$('#volume').oninput=e=>{
  CFG.volume=Number(e.target.value);
  $('#volumeValue').textContent='%'+CFG.volume;
  SFX.setMute(!!CFG.mute);
  save();
};
$('#sound').checked = !CFG.mute;
SFX.setMute(!!CFG.mute);
$('#sound').onchange = () => {
  CFG.mute = !$('#sound').checked;
  SFX.setMute(CFG.mute);
  syncMenuSound();
  save();
};
$('#tips').checked = CFG.tips !== false;
$('#tips').onchange = () => {
  CFG.tips = $('#tips').checked;
  save();
};
$('#practice').onclick = () => {
  startMatch();
  S.mode = 'practice';
  S.dur = 90;
  S.D = DIFF[1];
  S.banners.length = 0;
  kickoff(S.T[0]);
  banner('ANTRENMAN', '#ffd23f', '5 pas · 2 isabetli şut · 1 gol');
};
$('#again').onclick = startMatch;
function enterCareer(team){
  selectCareer(team);
  HNEW=null;
  HSEL=PRO?PRO.xi[team?4:heroSlot()]:4;
  $('#saveMode').value=team?'team':'player';
  SFX.init();
  openHub();
  if(!team&&PRO&&PRO.hero==null)openEd();
}
$('#toHub').onclick=()=>enterCareer(false);
$('#toTeam').onclick=()=>enterCareer(true);
$('#quit1').onclick = () => {
  if (S.mode !== 'career' || confirm('Bu maçtaki ilerlemen kaybolacak. Ana menüye dönülsün mü?'))
    toMenu();
};
$('#quit2').onclick = toMenu;
$('#resume').onclick = togglePause;
$('#tp').onclick = togglePause;
addEventListener('keydown', (e) => {
  if(academy.open||santra.open||settingsDialog.open||$('#reward')?.open)return;
  const c = gameCode(e.code);
  if (cinema) {
    if (c === 'Escape') endFilm();
    if (c === 'KeyV' && !e.repeat) $('#filmAngle').click();
    return;
  }
  if (board.open) return;
  if (ED && c === 'Escape') {
    edClose();
    return;
  }
  if (e.target?.tagName === 'SELECT' && e.code === 'Escape') {
    e.target.blur();
    return;
  }
  if (
    e.target &&
    (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')
  )
    return;
  if (S?.paused && c !== 'Escape' && c !== 'KeyP') return;
  if (
    ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(c) &&
    !$('#menu').classList.contains('on')
  )
    e.preventDefault();
  if (!K[c]) PR[c] = true;
  K[c] = true;
  if (!e.repeat && (c === 'KeyP' || c === 'Escape')) togglePause();
  if (c === 'KeyV' && !e.repeat && world3D) {
    CFG.sideline = CFG.sideline === 1 ? 0 : 1;
    save();
    if (S && !S.demo) toast(CFG.sideline ? 'Saha kenarı' : 'Yayın kamerası');
  }
  if (c === 'KeyM') {
    $('#sound').checked = SFX.mute;
    $('#sound').onchange();
    if (S && !S.demo) toast(SFX.mute ? 'Ses kapalı' : 'Ses açık');
  }
});
addEventListener('keyup', (e) => {
  if(academy.open||santra.open||settingsDialog.open||$('#reward')?.open)return;
  const c=gameCode(e.code);
  K[c] = false;
  UP[c] = true;
});
addEventListener('blur', () => {
  for (const k in K) K[k] = false;
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && S && !S.demo && !S.paused && S.phase !== 'over') togglePause();
});
for (const b of document.querySelectorAll('#tb button')) {
  // Düğmenin tuşu duruma göre değişir (hud.js touchSync). Basıldığı andaki tuş bırakılırken de kullanılır.
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const k = (b.held = b.dataset.k);
    if (!K[k]) PR[k] = true;
    K[k] = true;
    b.setPointerCapture(e.pointerId);
  });
  const up = () => {
    const k = b.held;
    b.held = null;
    if (k && K[k]) {
      K[k] = false;
      UP[k] = true;
    }
  };
  b.addEventListener('pointerup', up);
  b.addEventListener('pointercancel', up);
}
{
  const joy = $('#joy'),
    knob = $('#knob');
  let id = null,
    ox = 0,
    oy = 0;
  joy.addEventListener('pointerdown', (e) => {
    id = e.pointerId;
    ox = e.clientX;
    oy = e.clientY;
    knob.style.display = 'block';
    knob.style.left = ox + 'px';
    knob.style.top = oy + 'px';
    joy.setPointerCapture(id);
  });
  joy.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return;
    let dx = (e.clientX - ox) / 50,
      dy = (e.clientY - oy) / 50;
    const n = Math.hypot(dx, dy);
    if (n > 1) {
      dx /= n;
      dy /= n;
    }
    JOY.x = dx;
    JOY.y = dy;
    // Joystick halkanın dışına (65 px) çekilirse oyuncu depar atar; Koş düğmesi yok (2026-12-21).
    const run = n > JOY_RUN;
    K.Sprint = run;
    knob.classList.toggle('run', run);
    knob.firstChild.style.transform = `translate(${dx * (run ? 44 : 32)}px,${dy * (run ? 44 : 32)}px)`;
  });
  const end = (e) => {
    if (e.pointerId !== id) return;
    id = null;
    JOY.x = JOY.y = 0;
    K.Sprint = false;
    knob.classList.remove('run');
    knob.style.display = 'none';
    knob.firstChild.style.transform = '';
  };
  joy.addEventListener('pointerup', end);
  joy.addEventListener('pointercancel', end);
}

/* Telefonda oyun yatay ve tam ekran açılır. Tarayıcı bunu yalnızca bir dokunuştan sonra izin verir; dikey tutulursa
   "Telefonu yan çevir" ekranı çıkar (style.css #rotate). Android uygulamasında yön uygulama ayarından gelecek. */
if (TOUCH) {
  const landscape = () => {
    const lock = () => screen.orientation?.lock?.('landscape').catch(() => {});
    const d = document.documentElement;
    if (!document.fullscreenElement && d.requestFullscreen) d.requestFullscreen({ navigationUI: 'hide' }).then(lock, () => {});
    else lock();
  };
  addEventListener('pointerup', landscape, { capture: true });
}
syncMenuSound();
introScreen();
let last = performance.now();
function loop(now) {
  const rdt = Math.min(0.05, (now - last) / 1000);
  last = now;
  try {
    if (cinema) renderFilm(rdt);
    else {
      // Yavaş bilgisayarda büyük adım fiziği bozmasın: kare uzunsa güncelleme eşit küçük adımlara bölünür.
      // Tuş basma ve bırakma olayları yalnızca ilk adımda okunur.
      const inMenu = S?.mode === 'demo';
      if (S && !inMenu && !S.paused) {
        const n = Math.ceil(rdt / (1 / 55) - 1e-6) || 1;
        for (let i = 0; i < n && S && !S.paused; i++) {
          update(rdt / n);
          if (i === 0) {
            for (const k in PR) delete PR[k];
            for (const k in UP) delete UP[k];
          }
        }
      }
      if (!inMenu) render(rdt);
    }
  } catch (err) {
    console.error(err);
    if (!loop.e && window.__showErr) {
      loop.e = 1;
      __showErr(
        String(err.stack || err)
          .split('\n')
          .slice(0, 3)
          .join('\n'),
      );
    }
  }
  for (const k in PR) delete PR[k];
  for (const k in UP) delete UP[k];
  requestAnimationFrame(loop);
}
newMatch('demo');
if (document.fonts && document.fonts.load) {
  document.fonts.load('20px "Lilita One"').catch(() => {});
}
window.__S = () => S;
window.__G = {
  THEMES,
  KITS,
  TYPES,
  genSquad,
  autoXI,
  simMatch,
  rankTbl,
  teamSquad,
  teamXI,
  render: (r) => render(r),
  setTheme: (k) => {
    S.th = THEMES[k];
    FRIC = S.th.fric;
    S.wx = [];
    if (S.th.weather)
      for (let i = 0; i < 180; i++)
        S.wx.push({
          x: Math.random() * 2000,
          y: Math.random() * 1400,
          s: S.th.weather === 'rain' ? R(700, 950) : R(35, 80),
          r: R(1.2, 3.2),
          ph: Math.random() * 6,
        });
  },
  pro: () => PRO,
  newPro,
  rollPack,
  ovr,
  RAR,
  openHub,
  startCareer,
  careerEnd,
  savePro,
  stepBall: (o, dt) => stepBall(o, dt),
  ballUpdate: (dt) => ballUpdate(dt),
  passSpeed: (d, v) => passSpeed(d, v),
  doShoot: (p, pw, a) => doShoot(p, pw, a),
  doPass: (p, k, q, pw) => doPass(p, k, q, pw),
  pickReceiver: (p, dx, dy, k, pw) => pickReceiver(p, dx, dy, k, pw),
  possess: (dt) => possess(dt),
  SFX,
  cam,
  setFric: (f) => {
    FRIC = f;
  },
};
window.__sim = (n, dt = 1 / 60) => {
  for (let i = 0; i < n; i++) {
    if (S && !S.paused) {
      update(dt);
      updCam(dt);
    }
    for (const k in PR) delete PR[k];
    for (const k in UP) delete UP[k];
  }
};
requestAnimationFrame(loop);
