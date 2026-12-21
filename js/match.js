'use strict';
/* ---------- durum ---------- */
let S = null;
const cam = { x: FW / 2, y: FH / 2, ppm: 30 };
const toW = (t, a, b) => (t.dir > 0 ? [a * FW, b * FH] : [FW - a * FW, FH - b * FH]);
const aOf = (t, x) => (t.dir > 0 ? x / FW : 1 - x / FW);
const bOf = (t, y) => (t.dir > 0 ? y / FH : 1 - y / FH);
const oppGoalX = (t) => (t.dir > 0 ? FW : 0),
  ownGoalX = (t) => (t.dir > 0 ? 0 : FW);
const other = (t) => S.T[1 - t.id];
const inBox = (t, x, y) => Math.abs(x - ownGoalX(t)) < BOXD && Math.abs(y - FH / 2) < BOXW / 2;
/* Kale vuruşunda rakip oyuncular top vurulana kadar ceza alanına giremez (2026-12-15).
   Ceza alanının içindeki bir noktayı en yakın kenarın 0,6 m dışına taşır; kural yoksa noktayı aynen döndürür. */
function autOut(p, x, y) {
  const r = S.phase === 'restart' && S.rest && S.rest.type === 'aut' ? S.rest.t : null;
  if (!r || p.t === r || !inBox(r, x, y)) return null;
  const gx = ownGoalX(r),
    front = gx + r.dir * (BOXD + 0.6),
    side = FH / 2 + Math.sign(y - FH / 2 || 1) * (BOXW / 2 + 0.6),
    dFront = BOXD - Math.abs(x - gx),
    dSide = BOXW / 2 - Math.abs(y - FH / 2);
  return dFront < dSide ? [front, y] : [x, side];
}
/* Santrada rakip oyuncular top vurulana kadar orta yuvarlağa (9,15 m) ve rakip yarı sahaya giremez (2026-12-15).
   Yasak bir noktayı yuvarlağın 0,7 m dışına, kendi yarı sahasına taşır; kural yoksa null döner. */
const CIRC_R = 9.15;
function koOut(p, x, y) {
  const r = S.phase === 'restart' && S.rest && S.rest.type === 'kickoff' ? S.rest.t : null;
  // Santrayı kullanan takım topa gidebilir (ai.js kendi yarısında tutar).
  if (!r || p.t === r) return null;
  const half = p.t.dir > 0 ? Math.min(x, FW / 2 - 0.6) : Math.max(x, FW / 2 + 0.6);
  const dx = half - FW / 2,
    dy = y - FH / 2,
    d = HY(dx, dy),
    R = CIRC_R + 0.7;
  if (d >= R) return half !== x ? [half, y] : null;
  const ux = d > 0.01 ? dx / d : -p.t.dir,
    uy = d > 0.01 ? dy / d : 0;
  return [FW / 2 + ux * R, FH / 2 + uy * R];
}
const cpuT = (t) => !t.human && !S.demo;

function mkPlayer(t, i, sp) {
  const shape = S?.mode === 'career' && t.id === 0 ? shapes[PRO.shape] : S?.mode==='quick'?shapes[S.quickShapes[t.id]]:null;
  const f = shape ? { ...FORM[i], a: shape[i][0], b: shape[i][1] } : FORM[i],
    s = matchStats(sp);
  const p = {
    t,
    i,
    f,
    gk: i === 0,
    sk: i === 0 ? null : sp.sk || null,
    // Tek özel yetenek, mevkiye göre (specials.js ozelOf).
    ozel: i === 0 ? [] : [ozelOf(sp, SLOTPOS[i])].filter(Boolean),
    skl: sp.skl || 1,
    rar: sp.rar || 0,
    lvl: sp.lvl || 1,
    ovr: ovr(sp),
    name: sp.name,
    num: sp.no || f.n,
    ty: sp.ty || null,
    src: sp,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    dvx: 0,
    dvy: 0,
    run: 1,
    ang: 0,
    bodyAngle: 0,
    gait: 0,
    sprintBlend: 0,
    fx: 1,
    fy: 0,
    // Hız puanı oyunda belirgin olsun: 40 hız yaklaşık 6,7 m/s, 76 hız 8,1 m/s.
    spd: i === 0 ? 5.8 + (s.hiz / 100) * 1.7 : 7.25 + (s.hiz / 100 - 0.55) * 4,
    acceleration: 0.75 + (s.hiz / 100) * 0.5,
    sht: (s.sut || 40) / 100,
    pas: s.pas / 100,
    drb: (s.cal || 40) / 100,
    def: s.def / 100,
    kon: s.kon / 100,
    ref: (s.ref || 50) / 100,
    stam: 100,
    // Maç boyu kondisyon: koştukça yavaşça azalır, kondisyon puanı yüksek olan daha az yorulur.
    fit: 100,
    stun: 0,
    slide: 0,
    sdx: 0,
    sdy: 0,
    rec: 0,
    tcd: 0,
    noPick: 0,
    ph: Math.random() * 6,
    dash: 0,
    ddx: 0,
    ddy: 0,
    drad: 2.4,
    boost: 0,
    dive: 0,
    divDir: 1,
    head: 0,
    hold: 0,
    think: 0,
    charge: 0,
    runT: 0,
    runOn: false,
    ghosts: [],
    gT: 0,
    hitSet: null,
    ic: null,
    hair: sp.hair || pick(HAIR),
    skin: sp.skin || pick(SKIN),
    hs: sp.hs || 0,
    eye: sp.eye || 0,
    br: sp.br || 0,
    acc: sp.acc || 0,
    accC: sp.accC || '#e63946',
    portrait: sp.portrait,
    img: sp.img || null,
    ai: (TYPES[sp.ty] && TYPES[sp.ty].ai) || {},
    ...(() => {
      const B = bodyOf(sp);
      return { bd: B, tall: B.sc * (0.6 + 0.4 * B.leg), str: B.w * B.sc };
    })(),
    ms: { g: 0, a: 0, pc: 0, tk: 0, sv: 0, sh: 0 },
  };
  return p;
}
function mkTeam(id, kit, human, roster) {
  const t = {
    id,
    style: identity(kit),
    dir: id === 0 ? 1 : -1,
    kit,
    human,
    score: 0,
    energy: 30,
    pl: [],
    st: { fouls: 0, sut: 0, isa: 0, pas: 0, pasOk: 0, pos: 0 },
  };
  for (let i = 0; i < 7; i++) t.pl.push(mkPlayer(t, i, roster[i]));
  return t;
}
function mkBall() {
  return {
    x: FW / 2,
    y: FH / 2,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    spin: 0,
    rot: 0,
    owner: null,
    last: null,
    intended: null,
    passer: null,
    passTeam: null,
    special: null,
    path: null,
    trail: [],
    gkTried: false,
    shotBy: null,
    ast: null,
    rgk: 0.2,
  };
}

function matchKit(kit,away){
  if(!away)return kit;
  const light=cdist(kit.c1,'#ffffff')>200;
  const c1=light?'#f4f8fc':'#121c32';
  return {...kit,c1,c2:kit.c1,sh:kit.c1,so:c1,pat:3};
}
function newMatch(mode) {
  const demo = mode === 'demo',
    nm = shuffle(NAMES);
  let ka,
    kb,
    ra,
    bench=[],
    rb,
    th,
    dur = CFG.dur,
    D = DIFF[1];
  let lg = null,quickShapes,plan=0,awayPlan;
  if (mode === 'career') {
    const m = nextFx(),
      home = m[0] === PRO.team,
      oi = home ? m[1] : m[0];
    lg = { oi, home, h: m[0] };
    if(teamCareer)plan=planOf(PRO.plan);
    ka = matchKit(myKit(),PRO.jersey??!home);
    kb = KITS[oi];
    if(cdist(ka.c1,kb.c1)<110)kb=matchKit(kb,true);
    ra = xiOf(PRO.squad, PRO.xi);
    bench=PRO.squad.filter(sp=>!ra.includes(sp));
    rb = teamXI(oi);
    th = KITS[m[0]].th;
    D = DIFF[1];
  } else if (demo) {
    ka = KITS[CFG.team];
    kb = pick(KITS.filter((k) => k !== ka));
    ra = genXI(Math.random, nm.slice(0, 12), R(0, 12));
    rb = genXI(Math.random, nm.slice(12, 24), R(0, 12));
    ra[6].portrait = [0, 1, 2, 3, 4, 5, 10, 15, 13, 9][CFG.team];
    th = 'ayisigi';
    dur = 200;
    D = DIFF[1];
  } else {
    ka = KITS[CFG.team];
    kb = KITS[CFG.opp];
    const home=quickRoster(CFG.team),away=quickRoster(CFG.opp);
    ra=xiOf(home.squad,home.xi);
    bench=home.squad.filter(sp=>!ra.includes(sp));
    rb=xiOf(away.squad,away.xi);
    quickShapes=[home.shape,away.shape];
    plan=home.plan;
    if(CFG.lineups?.[CFG.opp]?.plan!=null)awayPlan=away.plan;
    th = THEMES[CFG.th] ? CFG.th : 'stadyum';
  }
  S = {
    mode,quickShapes,
    goals: [],
    frames: [],
    captureAt: 0,
    plan,awayPlan,
    off: [], bench, pendingSubs:[],
    demo,
    T: [],
    ball: mkBall(),
    phase: 'restart',
    clock: 0,
    dur,
    half: 1,
    D,
    solo: mode==='career'&&!teamCareer,
    selected: null,
    get ctrl(){return this.solo?this.T[0].pl[this.hero]:this.selected},
    set ctrl(player){if(!this.solo)this.selected=player},
    hero: mode==='career'&&!teamCareer?heroSlot():null,
    th: THEMES[th],
    parts: [],
    banners: [],
    toasts: [],
    ts: 1,
    slowT: 0,
    slowTo: 1,
    shk: 0,
    net: [0, 0],
    stT: 0,
    next: null,
    rest: null,
    pred: [],
    firstKick: null,
    swT: 0,
    lg,
    time: 0,
    deadT: 0,
    possT: null,
    goalBy: null,
    kickT: null,
    paused: false,
    endShown: false,
    passHi: null,
    wx: [],
    spl: [],
  };
  FRIC = S.th.fric;
  if (S.th.weather)
    for (let i = 0; i < (S.th.weather === 'rain' ? 220 : 150); i++)
      S.wx.push({
        x: Math.random() * 2000,
        y: Math.random() * 1400,
        s: S.th.weather === 'rain' ? R(700, 950) : R(35, 80),
        r: R(1.2, 3.2),
        ph: Math.random() * 6,
      });
  S.T = [mkTeam(0, ka, !demo, ra), mkTeam(1, kb, false, rb)];
  $('#tb [data-k=KeyQ]').textContent=S.solo?'Pas iste':'Değiş';
  S.firstKick = S.T[Math.random() < 0.5 ? 0 : 1];
  kickoff(S.firstKick);
  cam.x = FW / 2;
  cam.y = FH / 2 - 1.25;
  cam.vx = cam.vy = 0;
  S.intro = !demo && S.th.bg === 'crowd' && W > 640;
  cam.ppm = S.intro ? openingScale() : cameraScale();
}

/* ---------- efektler ---------- */
function part(o) {
  if (S.parts.length < 800) S.parts.push(o);
}
function dust(x, y, n) {
  for (let i = 0; i < n; i++)
    part({
      x,
      y,
      z: 0.05,
      vx: R(-2.5, 2.5),
      vy: R(-2.5, 2.5),
      vz: R(1, 3.5),
      l: R(0.3, 0.6),
      m: 0.6,
      s: R(0.05, 0.11),
      c: pick(['#9be07a', '#6fbf4f', '#d8c79a']),
      k: 0,
      g: 1,
    });
}
function fireP(x, y, z) {
  part({
    x: x + R(-0.2, 0.2),
    y: y + R(-0.2, 0.2),
    z: z + R(0, 0.3),
    vx: R(-1, 1),
    vy: R(-1, 1),
    vz: R(0.5, 2),
    l: R(0.25, 0.45),
    m: 0.45,
    s: R(0.18, 0.34),
    c: pick(['#ffd23f', '#ff8a1f', '#ff4d1f']),
    k: 1,
    g: -0.05,
  });
}
function spark(x, y, z, c) {
  part({
    x,
    y,
    z,
    vx: R(-2, 2),
    vy: R(-2, 2),
    vz: R(-1, 2),
    l: R(0.4, 0.8),
    m: 0.8,
    s: R(0.12, 0.22),
    c,
    k: 2,
    g: 0.1,
    r: Math.random() * 6,
  });
}
function confetti(x, y) {
  for (let i = 0; i < 140; i++)
    part({
      x: x + R(-10, 10),
      y: y + R(-12, 12),
      z: R(4, 9),
      vx: R(-3, 3),
      vy: R(-3, 3),
      vz: R(0, 3),
      l: R(2.2, 3.6),
      m: 3.6,
      s: R(0.12, 0.2),
      c: pick(['#ffd23f', '#e63946', '#3fe0ff', '#ffffff', '#7bd88f', '#ff8a1f']),
      k: 3,
      g: 0.12,
      r: Math.random() * 6,
    });
}
function banner(tx, c, sub, sm) {
  S.banners = [{ tx: trText(tx), c, sub: sub && trText(sub), t: 0, d: sm ? 1.3 : 1.7, sm }];
}
function toast(tx) {
  S.toasts = [{ tx: trText(tx), t: 0 }];
}
function slow(to, d) {
  S.slowTo = to;
  S.slowT = d;
}
function shake(a) {
  S.shk = Math.max(S.shk, a);
}
function updFx(dt, rdt) {
  for (const q of S.parts) {
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    q.z += q.vz * dt;
    q.vz -= GRAV * q.g * dt;
    if (q.k === 3) {
      q.vx *= Math.pow(0.4, dt);
      q.vy *= Math.pow(0.4, dt);
      q.r += dt * 6;
    }
    if (q.z < 0) {
      q.z = 0;
      q.vz *= -0.3;
      q.vx *= 0.6;
      q.vy *= 0.6;
    }
    q.l -= dt;
  }
  S.parts = S.parts.filter((q) => q.l > 0);
  for (const b of S.banners) b.t += rdt;
  S.banners = S.banners.filter((b) => b.t < b.d);
  for (const b of S.toasts) b.t += rdt;
  S.toasts = S.toasts.filter((b) => b.t < 1.6);
}
