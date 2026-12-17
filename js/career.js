'use strict';
/* ---------- kariyer: çift devreli lig ---------- */
const xpNeed = (l) => 60 + l * 30,
  trainCost = (v) => Math.round(10 + v * 0.8),
  SKUP = [0, 250, 600],
  slot = ['2', '3'].includes(location.hash.slice(1)) ? location.hash.slice(1) : '1',
  playerKey = 'superayak_kariyer' + (slot === '1' ? '' : '_' + slot),
  SQMAX = 20,
  SQMIN = 12;
const hexRGB = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const cdist = (a, b) => {
  const x = hexRGB(a),
    y = hexRGB(b);
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
};
let PRO = null;
let teamCareer=false, PKEY=playerKey, backupKey=PKEY+'_onceki';
function heroSlot(){
  const i=PRO.hero??PRO.pick;
  return Number.isInteger(i)&&i>=1&&i<=6?i:4;
}
function selectCareer(team){
  teamCareer=team;
  PKEY=playerKey+(team?'_takim':'');
  backupKey=PKEY+'_onceki';
  PRO=lastSave=null;
  readCareer();
  validateCareer();
}

let lastSave = null;
function warnSave(message) {
  const box = $('#saveWarning');
  box.hidden = false;
  box.textContent = message;
}
function savePro() {
  try {
    const current = localStorage.getItem(PKEY);
    if (current !== lastSave) throw Error('Kayıt başka sekmede değişti. Sayfayı yenile.');
    const next = JSON.stringify(PRO);
    if (next === current) return true;
    if (current) {
      try {
        localStorage.setItem(backupKey, current);
      } catch {
        warnSave('Önceki sürüm yedeklenemedi. Tarayıcıda alan aç.');
      }
    }
    localStorage.setItem(PKEY, next);
    lastSave = next;
    return true;
  } catch (e) {
    warnSave(
      e.message.startsWith('Kayıt') ? e.message : 'Kaydedilemedi. Tarayıcıda alan aç ve tekrar dene.',
    );
    return false;
  }
}
function restorePrevious() {
  try {
    const previous = localStorage.getItem(backupKey);
    if (!previous) return alert('Bu yuvada henüz yedek yok.');
    const old = JSON.parse(previous);
    if (!old?.squad || !KITS[old.team]) throw Error();
    if (
      !confirm(
        KITS[old.team].ad +
          ' · Sezon ' +
          old.season +
          ' · ' +
          old.played +
          ' maç. Bu yedeğe dönülsün mü?',
      )
    )
      return;
    if (lastSave !== localStorage.getItem(PKEY)) throw Error();
    localStorage.setItem(PKEY, previous);
    location.reload();
  } catch {
    warnSave('Yedek yüklenemedi. Kaydı kontrol et.');
  }
}
function readCareer(){
try {
  lastSave = localStorage.getItem(PKEY);
  PRO = JSON.parse(lastSave);
} catch {
  try {
    if (lastSave) localStorage.setItem(PKEY + '_yedek', lastSave);
  } catch {}
  warnSave('Kayıt okunamadı. Yeni kariyer açmadan önce önceki kaydı dene.');
}
}
readCareer();
/* çift devreli fikstür (çember yöntemi): ikinci yarıda ev sahibi ve deplasman yer değiştirir */
function mkFixtures(rng, n = KITS.length, team = PRO?.team ?? 0) {
  const ids = shufR([...Array(n).keys()], rng),
    R1 = [];
  // Sabit takımı her hafta farklı tarafa koy. Dönen eşleşmelerde saha sırasını çift belirler.
  const pivot=ids.indexOf(team);
  if(pivot>=0)[ids[0],ids[pivot]]=[ids[pivot],ids[0]];
  for (let r = 0; r < n - 1; r++) {
    const w = [];
    for (let k = 0; k < n / 2; k++) {
      let a = ids[k],
        b = ids[n - 1 - k];
      if ((k===0?r:k) % 2) [a, b] = [b, a];
      w.push([a, b]);
    }
    R1.push(w);
    ids.splice(1, 0, ids.pop());
  }
  return R1.concat(R1.map((w) => w.map(([a, b]) => [b, a])));
}
const newTbl = () => KITS.map(() => ({ o: 0, g: 0, b: 0, m: 0, a: 0, y: 0 }));
const ptsOf = (r) => r.g * 3 + r.b;
function rankTbl() {
  return PRO.tbl.map((k, i) => i).sort((x, y) => {
    const a = PRO.tbl[x],
      b = PRO.tbl[y];
    return ptsOf(b) - ptsOf(a) || b.a - b.y - (a.a - a.y) || b.a - a.a || x - y;
  });
}
function addRes(h, a, gh, ga) {
  const H = PRO.tbl[h],
    A = PRO.tbl[a];
  H.o++;
  A.o++;
  H.a += gh;
  H.y += ga;
  A.a += ga;
  A.y += gh;
  if (gh > ga) {
    H.g++;
    A.m++;
  } else if (gh < ga) {
    A.g++;
    H.m++;
  } else {
    H.b++;
    A.b++;
  }
}
/* rakip kadroları kayıtta tutulmaz: takım adı, sezon ve kariyer tohumundan her seferinde aynı şekilde üretilir */
const SQC = new Map();
function teamSquad(ti) {
  if (ti === PRO.team) return PRO.squad;
  const key = ti + '/' + PRO.season + '/' + PRO.seed;
  let sq = SQC.get(key);
  if (!sq) {
    const T = KITS[ti],
      rng = rngOf(hashS(T.seedName) + PRO.season * 7919 + PRO.seed);
    sq = genSquad(rng, shufR(NAMES, rng), (T.lv || 0) + (PRO.season - 1) * 3);
    SQC.set(key, sq);
  }
  return sq;
}
const teamXI = (ti) =>
  ti === PRO.team ? xiOf(PRO.squad, PRO.xi) : xiOf(teamSquad(ti), autoXI(teamSquad(ti)));
const teamStr = (ti) => rosterOvr(teamXI(ti));
function poi(l) {
  const L = Math.exp(-l);
  let k = 0,
    p = 1;
  do {
    k++;
    p *= Math.random();
  } while (p > L);
  return k - 1;
}
function simMatch(h, a) {
  const d = teamStr(h) - teamStr(a);
  return [poi(CL(1.5 + d * 0.08 + 0.15, 0.3, 4.5)), poi(CL(1.5 - d * 0.08, 0.3, 4.5))];
}
const nextFx = () => PRO.fx[PRO.week].find((m) => m[0] === PRO.team || m[1] === PRO.team);
function newPro(ti, draftOnly=false) {
  const sd = Math.floor(Math.random() * 1e9),
    rng = rngOf(sd ^ 0x5bd1e995);
  const squad = genSquad(rng, shufR(NAMES, rng), KITS[ti].lv || 0);
  PRO = {
    v: 3,
    team: ti,
    kitC: null,
    seed: sd,
    coins: 150,
    season: 1,
    week: 0,
    fx: mkFixtures(rng,KITS.length,ti),
    tbl: newTbl(),
    last: null,
    lastRes: null,
    played: 0,
    won: 0,
    drawn: 0,
    goals: 0,
    cups: 0,
    squad,
    xi: autoXI(squad),
  };
  if(!draftOnly)savePro();
}
function migrate() {
  if (!PRO || PRO.v >= 2) return;
  PRO.bench = [];
  let best = null;
  for (const s of PRO.roster) {
    s.rar = rarOf(ovr(s));
    if (s.i && (!best || ovr(s) > ovr(best))) best = s;
  }
  if (best && !PRO.roster.some((s) => s.rar >= 2)) setRating(best, 55);
  for (const s of PRO.roster) {
    if (s.rar < 2 || s.i === 0) {
      s.sk = null;
      s.skl = 0;
    } else {
      s.sk = s.sk || FORM[s.i].sk;
      s.skl = CL(s.skl || 1, 1, RAR[s.rar].skMax);
    }
  }
  PRO.v = 2;
  savePro();
}
/* sürüm 2 (7 kişi + yedek kulübesi, kupa) → sürüm 3 (12 kişilik kadro, lig). Oyuncular, altın ve istatistik korunur */
function migrate3() {
  if (!PRO || PRO.v >= 3 || !Array.isArray(PRO.roster)) return;
  const conv = (s, k) => {
    const pos = SLOTPOS[CL(s.i | 0, 0, 6)],
      pool = tyOf(pos);
    return {
      ...s,
      i: POS[pos].i,
      pos,
      ty: pool[hashS(s.name || 'x') % pool.length],
      no: FORM[CL(s.i | 0, 0, 6)].n,
    };
  };
  const sq = PRO.roster.map(conv).concat((PRO.bench || []).map((s, k) => ({ ...conv(s), no: 20 + k })));
  const nm = shuffle(NAMES.filter((n) => !sq.some((s) => s.name === n)));
  for (const pos of Object.keys(POS)) {
    const need = SQUAD.filter((p) => p === pos).length;
    while (sq.filter((s) => s.pos === pos).length < need)
      sq.push({
        ...genPlayer(POS[pos].i, R(43, 49), Math.random, nm.pop() || pick(NAMES), 0),
        no: 13 + sq.length,
        lvl: 1,
        xp: 0,
        pts: 0,
      });
  }
  const kit = PRO.kit >= 0 && PRO.kit < KITS.length ? PRO.kit : 0;
  PRO = {
    v: 3,
    team: kit,
    kitC: PRO.kitC || null,
    seed: Math.floor(Math.random() * 1e9),
    coins: PRO.coins || 0,
    season: PRO.season || 1,
    week: 0,
    fx: mkFixtures(Math.random,KITS.length,kit),
    tbl: newTbl(),
    last: null,
    lastRes: null,
    played: PRO.played || 0,
    won: PRO.won || 0,
    drawn: PRO.drawn || 0,
    goals: PRO.goals || 0,
    cups: PRO.cups || 0,
    squad: sq,
    xi: [0, 1, 2, 3, 4, 5, 6],
  };
  savePro();
}
/* kayıt bozuk ya da eski bir sürümden kalmışsa oyunu kilitlemesin: onarmayı dene, olmazsa yedekleyip yeni kariyer iste */
function validPro() {
  if (!PRO || typeof PRO !== 'object' || !Array.isArray(PRO.squad)) return false;
  const icons = new Set();
  const fixP = (s) => {
    if (!s || typeof s !== 'object' || !s.st || typeof s.st !== 'object' || typeof s.name !== 'string')
      return false;
    if (!POS[s.pos]) s.pos = SLOTPOS[CL(s.i | 0, 0, 6)];
    s.i = POS[s.pos].i;
    if (!TYPES[s.ty] || TYPES[s.ty].pos !== s.pos) s.ty = tyOf(s.pos)[0];
    if (!(s.no >= 1 && s.no < 100)) s.no = FORM[s.i].n;
    if (!Number.isInteger(s.iconId) || ICONS[s.iconId]?.[0] !== s.name || icons.has(s.iconId) || rawOvr(s) < 95)
      delete s.iconId;
    else icons.add(s.iconId);
    s.rar = rarOf(ovr(s));
    if (!(s.lvl >= 1)) s.lvl = 1;
    if (!(s.xp >= 0)) s.xp = 0;
    if (!(s.pts >= 0)) s.pts = 0;
    if (s.sk && !SKILLS[s.sk]) s.sk = null;
    return true;
  };
  PRO.squad = PRO.squad.filter(fixP).slice(0, SQMAX);
  if (PRO.squad.length < 7 || !PRO.squad.some((s) => s.pos === 'KL')) return false;
  const hero=teamCareer?null:PRO.squad[PRO.xi?.[heroSlot()]];
  const used=new Set(PRO.squad.map(p=>p.name));
  const pool=shufR(NAMES,rngOf(PRO.seed||1)).filter(n=>!used.has(n));
  for(const p of PRO.squad)if(p!==hero&&oldNames.includes(p.name))p.name=pool.pop();
  const xi = PRO.xi;
  if (
    !Array.isArray(xi) ||
    xi.length !== 7 ||
    new Set(xi).size !== 7 ||
    !xi.every((j, k) => PRO.squad[j] && (teamCareer ? (PRO.squad[j].pos==='KL')===(k===0) : PRO.squad[j].pos===SLOTPOS[k]))
  )
    PRO.xi = autoXI(PRO.squad);
  delete PRO.unlocked;
  if (!(PRO.team >= 0 && PRO.team < KITS.length)) PRO.team = 0;
  if (PRO.kitC && (typeof PRO.kitC !== 'object' || !PRO.kitC.c1)) PRO.kitC = null;
  for (const k of ['coins', 'season', 'week', 'played', 'won', 'drawn', 'goals', 'cups', 'seed'])
    if (typeof PRO[k] !== 'number' || !isFinite(PRO[k])) PRO[k] = k === 'season' ? 1 : 0;
  // Devam eden 8 takımlı sezonda maç sonuçları yeniden üretilemez.
  // Bu fikstürü tamamla, sezon sonunda normal 10 takımlı lige geç.
  const old = PRO.week>0 && PRO.team<8 && PRO.tbl?.length===8 && PRO.fx?.length===14;
  const n = old?8:KITS.length;
  const scheduleOK=Array.isArray(PRO.fx) && PRO.fx.length===(n-1)*2 &&
    PRO.fx.every(round=>Array.isArray(round) && round.length===n/2 &&
      round.every(pair=>Array.isArray(pair) && pair.length===2 &&
        pair.every(i=>Number.isInteger(i) && i>=0 && i<n)) &&
      new Set(round.flat()).size===n) && new Set(PRO.fx.flat().map(String)).size===n*(n-1);
  if(!scheduleOK || !Array.isArray(PRO.tbl) || PRO.tbl.length!==n ||
     !PRO.tbl.every(r=>r && typeof r.o==='number')){
    PRO.fx=mkFixtures(rngOf(PRO.seed+PRO.season*7919));
    PRO.week=0;
    PRO.tbl=newTbl();
  }
  PRO.week = CL(Math.floor(PRO.week), 0, PRO.fx.length - 1);
  // Oynanmış haftaları sabit tut. Eski takvimde kalan haftaları saha sırasına göre diz.
  const home=w=>w.some(([h])=>h===PRO.team);
  for(let i=PRO.week||1;i<PRO.fx.length;i++){
    const j=PRO.fx.findIndex((w,k)=>k>=i&&home(w)!==home(PRO.fx[i-1]));
    if(j>i)PRO.fx.splice(i,0,PRO.fx.splice(j,1)[0]);
  }
  return true;
}
function validateCareer(){
try {
  migrate();
  migrate3();
  if (PRO && !validPro()) throw new Error('kariyer kaydı okunamadı');
} catch (e) {
  console.warn('Kariyer kaydı sıfırlandı:', e);
  try {
    localStorage.setItem(PKEY + '_yedek', localStorage.getItem(PKEY) || '');
  } catch (_) {}
  PRO = null;
  warnSave('Kariyer okunamadı. Önceki kaydı dene.');
}
}
validateCareer();
/* paketler şimdilik rastgele oyuncu verir (mevki ve tip rastgele) */
function rollPack(k) {
  const o = PACKS[k].odds,
    tot = o.reduce((a, b) => a + b, 0);
  let x = Math.random() * tot,
    rar = 0;
  for (let j = 0; j < o.length; j++) {
    if (x < o[j]) {
      rar = j;
      break;
    }
    x -= o[j];
  }
  const used = new Set(PRO.squad.map((s) => s.name)),
    pool = NAMES.filter((n) => !used.has(n)),
    nos = new Set(PRO.squad.map((s) => s.no));
  let no = 13;
  while (nos.has(no)) no++;
  if (rar === 5) {
    const available = ICONS.map((_, id) => id).filter(id => !PRO.squad.some(p => p.iconId === id));
    if (available.length) return {...iconicPlayer(pick(available)), no};
    rar = 4;
  }
  const pos = pick(SQUAD), g = RAR[rar].g;
  return {
    ...genPlayer(POS[pos].i, R(g[0], g[1]), Math.random, pick(pool.length ? pool : NAMES), rar),
    no,
    lvl: 1,
    xp: 0,
    pts: 0,
  };
}
const sellOf = (s) => RAR[s.rar].sell + (s.lvl - 1) * 15;
const rosterOvr = (r) => Math.round(r.reduce((a, s) => a + ovr(s), 0) / r.length);

let CFG = { team: 0, opp: 1, diff: 1, dur: 300, th: 'stadyum' };
try {
  Object.assign(CFG, JSON.parse(localStorage.getItem('superayak') || '{}'));
} catch (e) {}
{
  const ok = (v, n) => Number.isInteger(v) && v >= 0 && v < n;
  if (!ok(CFG.team, KITS.length)) CFG.team = 0;
  if (!ok(CFG.opp, KITS.length)) CFG.opp = 1;
  if (!ok(CFG.diff, 3)) CFG.diff = 1;
  if (!DURS.some((d) => d[0] === CFG.dur)) CFG.dur = 300;
  if (!THEMES[CFG.th]) CFG.th = 'stadyum';
}

// Kalıcı maç kondisyonu ile anlık depar enerjisi ayrı tutulur.
const readiness=sp=>CL(Math.round(sp.fitness??100),30,100);
const unavailable=sp=>(sp.injury||0)>0;
const healthLabel=sp=>unavailable(sp)?'Sakat · '+sp.injury+' maç':'%'+readiness(sp);
function recoverAfterMatch(participants,random=Math.random){
 const used=new Map(participants.map(p=>[p.src,p]));
 for(const sp of PRO.squad){
   const p=used.get(sp);
   if(!p){
     sp.injury=Math.max(0,(sp.injury||0)-1);
     sp.fitness=Math.min(100,readiness(sp)+24);
     continue;
   }
   const start=readiness(sp);
   const load=Math.max(0,start-(p.fit??start));
   const loss=Math.round((p.gk?5:11)+load*.37);
   sp.fitness=Math.max(30,start-((p.sub||S.off.includes(p))?Math.ceil(loss/2):loss));
   const risk=.018+Math.max(0,75-sp.fitness)*.0025;
   if(random()<risk)sp.injury=random()<.7?1:2;
 }
}
function eligiblePair(a,b){
 return (a.pos==='KL')===(b.pos==='KL');
}
