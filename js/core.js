'use strict';
const $ = (s) => document.querySelector(s);
const cv = $('#c');
let ctx = cv.getContext('2d');
let W = 0,
  H = 0,
  DPR = 1;
function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1);
  W = innerWidth;
  H = innerHeight;
  cv.width = Math.round(W * DPR);
  cv.height = Math.round(H * DPR);
}
resize();
addEventListener('resize', resize);

/* ---------- sabitler ---------- */
const FW = 96,
  FH = 60,
  GW = 8.4,
  GH = 2.95,
  TILT = 0.79,
  GRAV = 14.5,
  NET = 2.25,
  RK = 0.42,
  RA = 1.25;
const GY1 = FH / 2 - GW / 2,
  GY2 = FH / 2 + GW / 2,
  BOXD = 15,
  BOXW = 32,
  SIXD = 5,
  SIXW = 16;
const R = (a, b) => a + Math.random() * (b - a),
  CL = (v, a, b) => (v < a ? a : v > b ? b : v),
  HY = Math.hypot,
  LE = (a, b, t) => a + (b - a) * t,
  PI = Math.PI;
const gs = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const KITS = [
  // ligdeki 8 takım; ilk dördü eski kayıtlarla uyumlu. th = iç saha, lv = küçük güç farkı
  {
    ad: 'Kızılhisar',
    seedName: 'Kartallar',
    k: 'KIZ',
    pat: 1,
    c1: '#e63946',
    c2: '#ffffff',
    sh: '#ffffff',
    so: '#e63946',
    gk: '#20b27a',
    th: 'kizil',
    lv: 2,
  },
  {
    ad: 'Mavi Liman',
    seedName: 'Yunuslar',
    k: 'MLM',
    pat: 2,
    c1: '#1f7ae0',
    c2: '#cfeaff',
    sh: '#0d3b75',
    so: '#ffffff',
    gk: '#ff8c42',
    th: 'sahil',
    lv: 0,
  },
  {
    ad: 'Altınova',
    seedName: 'Arılar',
    k: 'ALT',
    c1: '#ffc72c',
    c2: '#1b1b1b',
    sh: '#1b1b1b',
    so: '#ffc72c',
    gk: '#4361ee',
    th: 'mahalle',
    lv: -1,
    pat: 1,
  },
  {
    ad: 'Akzirve',
    seedName: 'Kurtlar',
    k: 'AKZ',
    pat: 3,
    c1: '#f2f2f2',
    c2: '#2b2d42',
    sh: '#2b2d42',
    so: '#f2f2f2',
    gk: '#e76f51',
    th: 'kar',
    lv: 1,
  },
  {
    ad: 'Kor Ateş',
    seedName: 'Kaplanlar',
    k: 'KOR',
    c1: '#ff8c1a',
    c2: '#1b1b1b',
    sh: '#1b1b1b',
    so: '#ff8c1a',
    gk: '#7bd88f',
    th: 'yagmur',
    lv: 1,
    pat: 3,
  },
  {
    ad: 'Mor Gece',
    seedName: 'Baykuşlar',
    k: 'MOR',
    c1: '#5a3fc0',
    c2: '#ffd23f',
    sh: '#2a1d5c',
    so: '#5a3fc0',
    gk: '#3ddc84',
    th: 'ayisigi',
    lv: 0,
    pat: 2,
  },
  {
    ad: 'Demirspor FK',
    seedName: 'Ayılar',
    k: 'DMR',
    c1: '#123c37',
    c2: '#e9ecef',
    sh: '#22282e',
    so: '#123c37',
    gk: '#ffb703',
    th: 'stadyum',
    lv: 2,
    pat: 5,
  },
  {
    ad: 'Poyraz',
    seedName: 'Şimşekler',
    k: 'POY',
    c1: '#22debd',
    c2: '#1f4fd1',
    sh: '#1f4fd1',
    so: '#22debd',
    gk: '#e63946',
    th: 'gece',
    lv: -1,
    pat: 4,
  },
];
const NAMES = [
  'Kaan',
  'Efe',
  'Bora',
  'Deniz',
  'Mert',
  'Tuna',
  'Alp',
  'Ege',
  'Batu',
  'Çınar',
  'Doruk',
  'Kerem',
  'Onur',
  'Selim',
  'Yiğit',
  'Barış',
  'Emir',
  'Rüzgar',
  'Atlas',
  'Poyraz',
  'Kuzey',
  'Toprak',
  'Ozan',
  'Umut',
  'Sarp',
  'Aras',
  'Koray',
  'Levent',
  'Arda',
  'Berk',
  'Cem',
  'Eren',
  'Görkem',
  'Hakan',
  'İlker',
  'Kutay',
  'Metin',
  'Oğuz',
  'Rıza',
  'Serkan',
  'Tolga',
  'Volkan',
  'Yusuf',
  'Zafer',
  'Bulut',
  'Ferit',
  'Kağan',
  'Mirza',
];
/* ---------- oyuncu tipleri ----------
   b: vücut (sc genel boy, leg bacak uzunluğu, w omuz/gövde genişliği, hd kafa), st: stat katkısı,
   f: yüz eğilimi (saç modeli, sakal, aksesuar), ai: oyun tarzı (drb çalım, lng uzaktan şut, crs orta, pas oyun kurma, hdr kafa, str güç) */
const TYPES = {
  dev: {
    ad: 'Dev Kaleci',
    pos: 'KL',
    b: { sc: 1.1, leg: 1.08, w: 1.15, hd: 0.95 },
    st: { ref: 3, def: 5, hiz: -3 },
    d: 'Uzun boyuyla geniş alan kapatır, yüksek toplara uzanır',
    f: { hs: [1, 0] },
  },
  kedi: {
    ad: 'Kedi Refleks',
    pos: 'KL',
    b: { sc: 0.95, leg: 1, w: 0.92, hd: 1 },
    st: { ref: 8, hiz: 3, def: -2 },
    d: 'Çok hızlı tepki verir, yakın şutlarda atik',
  },
  libero: {
    ad: 'Oyun Kurucu Kaleci',
    pos: 'KL',
    b: { sc: 1, leg: 1, w: 1, hd: 1 },
    st: { pas: 9, hiz: 2 },
    d: 'Topu ayağıyla iyi dağıtır',
    f: { acc: [1] },
  },
  kule: {
    ad: 'Kule Stoper',
    pos: 'DEF',
    b: { sc: 1.12, leg: 1.1, w: 1.18, hd: 0.94 },
    st: { def: 8, hiz: -4, sut: -2 },
    ai: { hdr: 1 },
    d: 'Hava toplarında rakipsiz',
    f: { hs: [1, 0, 5] },
  },
  buldozer: {
    ad: 'Buldozer',
    pos: 'DEF',
    b: { sc: 0.98, leg: 0.9, w: 1.35, hd: 1 },
    st: { def: 6, kon: 4, cal: -4 },
    ai: { str: 1 },
    d: 'Güçlü gövdesiyle topu söker',
    f: { br: [1, 2], hs: [1] },
  },
  firtina: {
    ad: 'Fırtına Bek',
    pos: 'DEF',
    b: { sc: 1, leg: 1.14, w: 0.9, hd: 0.97 },
    st: { hiz: 8, def: 2, kon: 2 },
    d: 'Hızıyla kanadı tek başına kapatır',
  },
  okuyucu: {
    ad: 'Oyun Okuyan',
    pos: 'DEF',
    b: { sc: 1.03, leg: 1.02, w: 1.02, hd: 1 },
    st: { def: 5, pas: 5 },
    ai: { pas: 1 },
    d: 'Doğru yerde durur, topu pasla çıkarır',
    f: { acc: [2] },
  },
  ruzgar: {
    ad: 'Rüzgâr Kanat',
    pos: 'KAN',
    b: { sc: 0.98, leg: 1.16, w: 0.86, hd: 0.97 },
    st: { hiz: 10, def: -3 },
    d: 'Kanatta çok hızlı',
  },
  cambaz: {
    ad: 'Cambaz',
    pos: 'KAN',
    b: { sc: 0.88, leg: 0.92, w: 0.9, hd: 1.08 },
    st: { cal: 10, def: -3 },
    ai: { drb: 1 },
    d: 'Dar alanda çalım atmayı sever',
    f: { hs: [6, 2, 3] },
  },
  ortaci: {
    ad: 'Ortacı',
    pos: 'KAN',
    b: { sc: 1, leg: 1.02, w: 0.96, hd: 1 },
    st: { pas: 8, cal: 2 },
    ai: { crs: 1 },
    d: 'Ceza sahasına ölçülü orta açar',
  },
  piston: {
    ad: 'Piston',
    pos: 'KAN',
    b: { sc: 1, leg: 1.05, w: 1.02, hd: 1 },
    st: { kon: 10, hiz: 3, sut: -2 },
    d: 'Maç boyu yorulmaz',
    f: { acc: [1] },
  },
  sef: {
    ad: 'Orkestra Şefi',
    pos: 'MO',
    b: { sc: 0.97, leg: 0.97, w: 0.95, hd: 1.03 },
    st: { pas: 10, hiz: -2 },
    ai: { pas: 1 },
    d: 'Oyunu yönetir, ara pas ustası',
    f: { hs: [4, 5, 0] },
  },
  motor: {
    ad: 'Motor',
    pos: 'MO',
    b: { sc: 1.02, leg: 1.04, w: 1.1, hd: 0.98 },
    st: { kon: 10, def: 3 },
    d: 'Sahanın her yerine yetişir',
  },
  kesici: {
    ad: 'Top Kesici',
    pos: 'MO',
    b: { sc: 1.06, leg: 1, w: 1.22, hd: 0.97 },
    st: { def: 9, cal: -3 },
    ai: { str: 1 },
    d: 'Rakip atakları ortada keser',
    f: { br: [1, 2, 3] },
  },
  topcu: {
    ad: 'Uzaktan Topçu',
    pos: 'MO',
    b: { sc: 1, leg: 0.98, w: 1.06, hd: 1 },
    st: { sut: 9, pas: 2, hiz: -2 },
    ai: { lng: 1 },
    d: 'Ceza sahası dışından sert vurur',
  },
  tank: {
    ad: 'Tank Forvet',
    pos: 'FV',
    b: { sc: 1.1, leg: 0.96, w: 1.36, hd: 0.96 },
    st: { sut: 6, def: 2, hiz: -4 },
    ai: { hdr: 1, str: 1 },
    d: 'Topu gövdesiyle saklar, sert vurur',
    f: { br: [1, 2], hs: [1, 0] },
  },
  tilki: {
    ad: 'Fırsatçı Tilki',
    pos: 'FV',
    b: { sc: 0.9, leg: 0.95, w: 0.9, hd: 1.05 },
    st: { hiz: 6, sut: 4, def: -3 },
    d: 'Küçük ve çevik, ceza sahasında boşluğu bulur',
  },
  hava: {
    ad: 'Hava Hakimi',
    pos: 'FV',
    b: { sc: 1.15, leg: 1.15, w: 0.96, hd: 0.93 },
    st: { sut: 5, hiz: -1 },
    ai: { hdr: 1 },
    d: 'Kafa vuruşlarında çok tehlikeli',
  },
  sihirbaz: {
    ad: 'On Numara',
    pos: 'FV',
    b: { sc: 0.94, leg: 0.96, w: 0.94, hd: 1.04 },
    st: { cal: 8, pas: 5, def: -3 },
    ai: { drb: 1 },
    d: 'Çalım ve pasla fark yaratır',
    f: { hs: [2, 6, 4] },
  },
};
const POS = {
  KL: { ad: 'Kaleci', i: 0, sl: [0] },
  DEF: { ad: 'Defans', i: 1, sl: [1, 2] },
  KAN: { ad: 'Kanat', i: 3, sl: [3, 5] },
  MO: { ad: 'Orta saha', i: 4, sl: [4] },
  FV: { ad: 'Forvet', i: 6, sl: [6] },
};
const SLOTPOS = ['KL', 'DEF', 'DEF', 'KAN', 'MO', 'KAN', 'FV'];
const SQUAD = ['KL', 'DEF', 'DEF', 'KAN', 'MO', 'KAN', 'FV', 'KL', 'DEF', 'KAN', 'MO', 'FV'],
  SQNO = [1, 3, 4, 11, 8, 7, 9, 12, 5, 17, 6, 10]; // 7 as + 5 yedek
const TYK = Object.keys(TYPES),
  tyOf = (pos) => TYK.filter((k) => TYPES[k].pos === pos);
const DEFB = { sc: 1, leg: 1, w: 1, hd: 1 },
  bodyOf = (s) => (TYPES[s.ty] && TYPES[s.ty].b) || DEFB;
const HAIR = ['#2b1d14', '#4a2c17', '#151515', '#8a5a2b', '#d9a55b', '#6b3e26', '#3b2a20', '#b5532b'];
const SKIN = ['#f3c9a5', '#e0ac85', '#c68b5e', '#9c6640', '#f6d5b8'];
const FORM = [
  { r: 'KL', a: 0.03, b: 0.5, n: 1, sk: null },
  { r: 'SLB', a: 0.2, b: 0.26, n: 3, sk: 'sihir', def: 1 },
  { r: 'SĞB', a: 0.2, b: 0.74, n: 4, sk: 'roket', def: 1 },
  { r: 'SLK', a: 0.47, b: 0.15, n: 11, sk: 'hayalet', wing: 1 },
  { r: 'MO', a: 0.4, b: 0.5, n: 8, sk: 'sihir' },
  { r: 'SĞK', a: 0.47, b: 0.85, n: 7, sk: 'hayalet', wing: 1 },
  { r: 'FV', a: 0.64, b: 0.5, n: 9, sk: 'roket', fw: 1 },
];
const ROLE = {
  KL: 'Kaleci',
  SLB: 'Sol bek',
  SĞB: 'Sağ bek',
  SLK: 'Sol kanat',
  MO: 'Orta saha',
  SĞK: 'Sağ kanat',
  FV: 'Forvet',
};
/* özel hareketler şimdilik kapalı (kullanıcı isteği); açmak için true yap */
const SKILLS_ON = false;
const SKILLS = {
  roket: { ad: 'Roket Şut', c: '#ff8a1f', cost: 50 },
  sihir: { ad: 'Sihirli Pas', c: '#3fe0ff', cost: 40 },
  hayalet: { ad: 'Hayalet Çalım', c: '#c792ff', cost: 40 },
};
const DIFF = [
  { ad: 'Kolay', react: 0.6, tack: -0.12, err: 1.5, spd: 0.92, gk: -0.12, cd: 1.3 },
  { ad: 'Normal', react: 0.36, tack: 0, err: 1, spd: 1, gk: 0, cd: 0.9 },
  { ad: 'Zor', react: 0.2, tack: 0.1, err: 0.7, spd: 1.05, gk: 0.07, cd: 0.65 },
];
const DURS = [
  [180, '3 dk'],
  [300, '5 dk'],
  [480, '8 dk'],
];

/* ---------- statlar, yetenek seviyeleri ---------- */
const STATDEF = {
  hiz: 'Hız',
  sut: 'Şut',
  pas: 'Pas',
  cal: 'Çalım',
  def: 'Savunma',
  kon: 'Kondisyon',
  ref: 'Refleks',
};
const statKeys = (gk) =>
  gk ? ['ref', 'hiz', 'pas', 'def', 'kon'] : ['hiz', 'sut', 'pas', 'cal', 'def', 'kon'];
const ROLEW = {
  KL: { ref: 0.45, def: 0.25, pas: 0.1, hiz: 0.1, kon: 0.1 },
  SLB: { def: 0.35, hiz: 0.2, pas: 0.2, kon: 0.15, cal: 0.05, sut: 0.05 },
  SĞB: { def: 0.35, hiz: 0.2, pas: 0.2, kon: 0.15, cal: 0.05, sut: 0.05 },
  SLK: { cal: 0.3, hiz: 0.3, pas: 0.15, sut: 0.15, kon: 0.1 },
  SĞK: { cal: 0.3, hiz: 0.3, pas: 0.15, sut: 0.15, kon: 0.1 },
  MO: { pas: 0.35, cal: 0.15, def: 0.15, kon: 0.15, sut: 0.1, hiz: 0.1 },
  FV: { sut: 0.4, hiz: 0.2, cal: 0.2, kon: 0.1, pas: 0.1 },
};
const ROLEB = {
  KL: { ref: 8, def: 4 },
  SLB: { def: 8, hiz: 2 },
  SĞB: { def: 8, hiz: 2 },
  SLK: { cal: 7, hiz: 6 },
  MO: { pas: 8, kon: 4 },
  SĞK: { cal: 7, hiz: 6 },
  FV: { sut: 9, hiz: 3 },
};
const ovr = (sp) => {
  const w = ROLEW[FORM[sp.i].r];
  let s = 0;
  for (const k in w) s += w[k] * (sp.st[k] || 50);
  return Math.round(s);
};
const SKLV = {
  roket: [
    { cost: 50, gk: 0.2, rng: 44 },
    { cost: 44, gk: 0.14, rng: 48 },
    { cost: 38, gk: 0.08, rng: 54 },
  ],
  sihir: [
    { cost: 40, boost: 2.4 },
    { cost: 35, boost: 3.4 },
    { cost: 30, boost: 4.5 },
  ],
  hayalet: [
    { cost: 40, dash: 0.5, rad: 2.4 },
    { cost: 35, dash: 0.62, rad: 2.9 },
    { cost: 30, dash: 0.75, rad: 3.4 },
  ],
};
const skv = (p) => SKLV[p.sk][CL(p.skl || 1, 1, 3) - 1];
function skDesc(k, l) {
  const v = SKLV[k][l - 1];
  return k === 'roket'
    ? `Enerji ${v.cost} · kaleci tutma şansı %${Math.round(v.gk * 100)} · menzil ${v.rng} m`
    : k === 'sihir'
      ? `Enerji ${v.cost} · pası alan ${v.boost} sn hızlanır`
      : `Enerji ${v.cost} · ${v.dash} sn atılma · ${v.rad} m sersemletme`;
}
function rngOf(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hashS = (s) => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
};
/* ---------- enderlik ---------- */
const RAR = [
  { ad: 'Sıradan', c: '#aab4bb', g: [42, 50], cap: 68, skMax: 0, sell: 40 },
  { ad: 'Normal', c: '#5fd17a', g: [51, 59], cap: 76, skMax: 0, sell: 90 },
  { ad: 'Ender', c: '#3fa8ff', g: [60, 68], cap: 85, skMax: 2, sell: 220 },
  { ad: 'Destansı', c: '#b46bff', g: [69, 78], cap: 93, skMax: 3, sell: 500 },
  { ad: 'Efsane', c: '#ffb020', g: [79, 88], cap: 99, skMax: 3, sell: 1100 },
];
const rarOf = (r) => (r >= 79 ? 4 : r >= 69 ? 3 : r >= 60 ? 2 : r >= 51 ? 1 : 0);
const PROMO = [
  { cost: 250, lvl: 3 },
  { cost: 600, lvl: 5 },
  { cost: 1400, lvl: 8 },
  { cost: 3000, lvl: 12 },
];
const PACKS = [
  { ad: 'Standart Paket', cost: 250, odds: [45, 35, 15, 4.5, 0.5] },
  { ad: 'Altın Paket', cost: 900, odds: [0, 30, 45, 20, 5] },
  { ad: 'Elmas Paket', cost: 2500, odds: [0, 0, 40, 45, 15] },
];
const SKK = ['roket', 'sihir', 'hayalet'];
function genPlayer(i, r, rng, name, rar, ty) {
  const pos = SLOTPOS[i];
  i = POS[pos].i;
  const f = FORM[i];
  if (rar == null) rar = rarOf(r);
  const pool = tyOf(pos);
  if (!TYPES[ty] || TYPES[ty].pos !== pos) ty = pool[Math.floor(rng() * pool.length)];
  const T = TYPES[ty],
    cap = RAR[rar].cap,
    st = {};
  for (const k of statKeys(i === 0))
    st[k] = Math.round(
      CL(r - 4 + (rng() - 0.5) * 8 + ((ROLEB[f.r] || {})[k] || 0) + (T.st[k] || 0), 20, cap),
    );
  const fc = randFace(rng);
  if (T.f) for (const k in T.f) if (rng() < 0.7) fc[k] = T.f[k][Math.floor(rng() * T.f[k].length)];
  const sk = i > 0 && rar >= 2 ? (rng() < 0.6 ? f.sk : SKK[Math.floor(rng() * 3)]) : null;
  return {
    i,
    portrait: hashS(name + ty) % 16,
    pos,
    ty,
    no: f.n,
    name,
    st,
    rar,
    sk,
    skl: sk ? Math.min(RAR[rar].skMax, rar - 1) : 0,
    ...fc,
    lvl: Math.max(1, Math.round((r - 40) / 3)),
  };
}
/* 12 kişilik kadro: 10 Sıradan + 2 Normal. Aynı takımda en fazla 2 oyuncu başka biriyle aynı tipte olabilir (en az 10 farklı tip) */
function genSquad(rng, names, off) {
  off = off || 0;
  const norm = new Set();
  while (norm.size < 2) norm.add(Math.floor(rng() * 12));
  const used = {};
  let dup = 0;
  return SQUAD.map((pos, j) => {
    const pool = tyOf(pos),
      free = pool.filter((k) => !used[k]);
    let ty;
    if (!free.length || (dup < 2 && rng() < 0.12)) ty = pool[Math.floor(rng() * pool.length)];
    else ty = free[Math.floor(rng() * free.length)];
    if (used[ty]) dup++;
    used[ty] = 1;
    const rar = norm.has(j) ? 1 : 0,
      g = RAR[rar].g,
      r = g[0] + rng() * (g[1] - g[0]) + off;
    return {
      ...genPlayer(POS[pos].i, r, rng, names[j % names.length], rar, ty),
      portrait: (hashS(names[0]) + 5 * j) % 16,
      no: SQNO[j],
      lvl: 1,
      xp: 0,
      pts: 0,
    };
  });
}
/* en iyi 7: her mevkiye o mevkinin en güçlüsü */
function autoXI(sq) {
  const used = new Set();
  return SLOTPOS.map((pos) => {
    let b = -1,
      bv = -1;
    sq.forEach((s, j) => {
      if (s.pos === pos && !used.has(j) && ovr(s) > bv) {
        bv = ovr(s);
        b = j;
      }
    });
    if (b < 0)
      sq.forEach((s, j) => {
        if (b < 0 && !used.has(j) && (s.pos === 'KL') === (pos === 'KL')) b = j;
      });
    if (b < 0) b = sq.findIndex((s, j) => !used.has(j));
    used.add(b);
    return b;
  });
}
const xiOf = (sq, xi) => xi.map((j) => sq[j]);
const shufR = (a, rng) => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const SKIN_ALL = SKIN.concat(['#fbe3cf', '#7a4a2c', '#5c3620']),
  HAIR_ALL = HAIR.concat(['#f2d16b', '#e8e8e8', '#c0392b', '#3f6fd8', '#e055a0', '#2fb36d']);
const ACC_C = ['#e63946', '#ffffff', '#1f7ae0', '#ffd23f', '#2fb36d', '#1d1d26', '#ff8a1f', '#b46bff'];
function randFace(rng) {
  const r = () => rng(),
    pk = (a) => a[Math.floor(r() * a.length)];
  return {
    hair: r() < 0.92 ? pk(HAIR) : pk(HAIR_ALL),
    skin: pk(SKIN),
    hs: pk([0, 0, 0, 1, 2, 3, 4, 5, 6]),
    eye: pk([0, 0, 1, 2, 3]),
    br: r() < 0.72 ? 0 : 1 + Math.floor(r() * 3),
    acc: r() < 0.8 ? 0 : 1 + Math.floor(r() * 3),
    accC: pk(ACC_C),
  };
}
function genRoster(rt, rng, names) {
  return FORM.map((f, i) => genPlayer(i, rt + (rng() - 0.5) * 10, rng, names[i]));
}
function genXI(rng, names, off) {
  const sq = genSquad(rng, names, off);
  return xiOf(sq, autoXI(sq));
}

/* ---------- ortamlar ---------- */
const THEMES = {
  mahalle: {
    ad: 'Mahalle Sahası',
    g: ['#60a65e', '#69b067'],
    mows: ['wide', 'stripe'],
    apron: '#8d7d60',
    line: 'rgba(255,255,255,.82)',
    bg: 'city',
    wall: 'fence',
    fric: 1.05,
    worn: 1,
  },
  sahil: {
    ad: 'Sahil',
    g: ['#ead492', '#e3cb85'],
    apron: '#dcc27a',
    line: 'rgba(25,110,200,.85)',
    bg: 'sea',
    wall: 'rope',
    fric: 1.6,
    sand: 1,
    pv: 0.93,
    bnc: 0.25,
    skid: 0.7,
  },
  kar: {
    ad: 'Karlı Dağ',
    g: ['#e6eef2', '#dce6eb'],
    apron: '#f2f6f8',
    line: 'rgba(40,100,180,.85)',
    bg: 'pines',
    wall: 'ads',
    fric: 1.25,
    weather: 'snow',
    ball: '#ff7a1f',
    pv: 0.96,
    bnc: 0.35,
    skid: 0.8,
  },
  yagmur: {
    ad: 'Yağmurlu Akşam',
    g: ['#338358', '#3c8d60'],
    mows: ['diag', 'stripe'],
    apron: '#24602e',
    line: 'rgba(255,255,255,.85)',
    bg: 'crowd',
    wall: 'ads',
    fric: 0.72,
    weather: 'rain',
    tint: 'rgba(18,32,58,.3)',
    slip: 0.55,
    bnc: 0.5,
    skid: 0.95,
  },
  gece: {
    ad: 'Gece Maçı',
    g: ['#40965e', '#4aa369'],
    mows: ['stripe', 'ring', 'check'],
    apron: '#2b6e37',
    line: 'rgba(255,255,255,.95)',
    bg: 'crowd',
    wall: 'ads',
    fric: 1,
    night: 1,
  },
  stadyum: {
    ad: 'Büyük Stadyum',
    g: ['#439e65', '#50aa70'],
    mows: ['check', 'stripe', 'diag', 'ring'],
    apron: '#2b6e37',
    line: 'rgba(255,255,255,.92)',
    bg: 'crowd',
    wall: 'ads',
    fric: 1,
  },
};
THEMES.ayisigi = {
  ...THEMES.gece,
  ad: 'Ayışığı Arena',
  g: ['#328356', '#39915b'],
  mows: ['stripe', 'check'],
  rim: '#73e6ff',
  apron: '#1f6046',
};
THEMES.kizil = {
  ...THEMES.stadyum,
  ad: 'Hisar Park',
  g: ['#438847', '#549951'],
  mows: ['wide', 'stripe'],
  rim: '#ff8759',
  apron: '#296437',
  night: 1,
};
const THORDER = ['stadyum', 'ayisigi', 'kizil', 'mahalle', 'sahil', 'kar', 'yagmur', 'gece'];
const openVenues = ['stadyum', 'mahalle', 'ayisigi', 'kizil'];
let FRIC = 1;
