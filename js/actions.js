'use strict';
/* ---------- eylemler ---------- */
/* Normal dağılımlı sapma (±3 ile sınırlı). Şut hatası gibi nadiren büyük olabilen sapmalar için. */
function gn() {
  let u = 0;
  while (!u) u = Math.random();
  return CL(Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * PI * Math.random()), -3, 3);
}
function nearOppD(p) {
  let m = 99;
  for (const q of other(p.t).pl) {
    const d = HY(q.x - p.x, q.y - p.y);
    if (d < m) m = d;
  }
  return m;
}
function pressure(p) {
  return CL(1 - (nearOppD(p) - 1) / 4, 0, 1);
}
function laneOpen(x0, y0, x1, y1, t) {
  const dx = x1 - x0,
    dy = y1 - y0,
    L2 = dx * dx + dy * dy || 1;
  let m = 6;
  for (const q of t.pl) {
    const u = ((q.x - x0) * dx + (q.y - y0) * dy) / L2;
    if (u < 0.05 || u > 1) continue;
    const d = HY(x0 + dx * u - q.x, y0 + dy * u - q.y);
    if (d < m) m = d;
  }
  return m;
}
function frontOpp(p) {
  for (const q of other(p.t).pl) {
    const dx = q.x - p.x,
      dy = q.y - p.y,
      d = HY(dx, dy);
    if (d < 4 && dx * p.fx + dy * p.fy > 0) return true;
  }
  return false;
}
/* En iyi pas seçeneği. kind: 'short' yerden pas, 'cross' araya rakip girdiğinde arkadaşa havadan orta. */
function evalPass(p) {
  const t = p.t,
    o = other(t);
  let best = null;
  for (const q of t.pl) {
    if (q === p || q.stun > 0) continue;
    if (q.gk && aOf(t, p.x) > 0.3) continue;
    const d = HY(q.x - p.x, q.y - p.y);
    if (d < 4 || d > 42) continue;
    const gain = (aOf(t, q.x) - aOf(t, p.x)) * FW,
      lane = laneOpen(p.x, p.y, q.x, q.y, o),
      sp = Math.min(8, nearOppD(q));
    if (gain < 0 && aOf(t, p.x) >= 0.32 && aOf(t, p.x) <= 0.68) continue;
    const base = gain / 14 + sp / 8 - d / 45 - (gain < 2 ? 0.4 : 0) - (gain < -3 && aOf(t, p.x) > 0.35 ? 1 : 0);
    // Sırtı dönük oyuncu topu arkasına atmak için önce dönmek zorunda; bu pas biraz daha zayıf.
    const fa = Math.cos(Math.atan2(q.y - p.y, q.x - p.x) - p.ang),
      turn = fa < 0 && !p.gk ? fa * 0.35 : 0;
    // Yerden pas: yol açık olmalı. 30 metreden uzun pas havadan gider ve kolay kesilir.
    let s = base + lane / 3 + turn - (lane < 1.3 ? 2 : 0) - (d > 30 ? 0.5 + (d - 30) / 12 : 0);
    let kind = 'short';
    // Orta: araya rakip girdiyse ama arkadaş boştaysa top rakibin üstünden aşırtılır.
    // Uzun ve kalabalık bölgeye orta kolay kesilir: alıcı en az 4,5 m boş olmalı.
    if (lane < 1.3 && sp > 4.5 && d > 12 && d < 32) {
      const so = base + turn - 0.1 - d / 60 + (inBox(o, q.x, q.y) ? 0.4 : 0);
      if (so > s + 0.25) {
        s = so;
        kind = 'cross';
      }
    }
    if (!best || s > best.s) best = { q, s, kind };
  }
  return best;
}
function pickReceiver(p, dx, dy, kind, pw) {
  const t = p.t,
    o = other(t);
  let best = null,
    bs = -1e9;
  // Kısa basış yakındaki, uzun basış uzaktaki arkadaşı seçer. Orta daha uzun mesafeye gider.
  const want = pw == null ? null : kind === 'cross' ? 12 + pw * 28 : kind === 'chip' ? 8 + pw * 30 : 6 + pw * 36;
  for (const q of t.pl) {
    if (q === p) continue;
    const vx = q.x - p.x,
      vy = q.y - p.y,
      d = HY(vx, vy);
    if (d < 2) continue;
    const c = (vx * dx + vy * dy) / d;
    const ln = laneOpen(p.x, p.y, q.x, q.y, o),
      fr = Math.min(6, nearOppD(q));
    let s = c * 3 - d / 22 + ln / 3 + fr / 4;
    if (kind === 'cross') {
      // Orta havadan gider: yolun kapalı olması önemli değil. İleri ve ceza alanındaki arkadaş tercih edilir.
      s += (aOf(t, q.x) - aOf(t, p.x)) * 1.5;
      if (inBox(o, q.x, q.y)) s += 2;
      if (d < 8) s -= 2;
    } else if (kind === 'chip') {
      // Havadan pas rakiplerin üstünden geçer: yolun kapalı olması daha az önemli, çok yakın arkadaş seçilmez.
      if (d < 6) s -= 2;
    } else {
      const ve = 5 + (pw == null ? 0.5 : pw) * 4,
        rk = laneRisk(p.x, p.y, q.x, q.y, passSpeed(d, ve), ve, o);
      if (rk > 0) s -= d > 9 ? 1 + rk : 2.5 + rk * 3;
      if (ln < 1.3 && kind !== 'short') s -= 2.5;
    }
    if (fr < 1.5) s -= 1.5;
    if (want !== null) s -= Math.abs(d - want) / 16;
    if (q.gk) s -= 2;
    if (c < 0.2) s -= 4;
    if (s > bs) {
      bs = s;
      best = q;
    }
  }
  return best;
}
function sihirTarget(p) {
  const t = p.t;
  let best = null,
    ba = -1;
  for (const q of t.pl) {
    if (q === p || q.gk) continue;
    const d = HY(q.x - p.x, q.y - p.y);
    if (d < 10) continue;
    const a = aOf(t, q.x) + Math.min(6, nearOppD(q)) * 0.01;
    if (a > ba) {
      ba = a;
      best = q;
    }
  }
  return best;
}

/* pas yolu riski: top bir noktadan geçene kadar rakip oraya koşup yetişebiliyor mu? >0 ise yetişir (saniye cinsinden pay) */
function laneRisk(x0, y0, x1, y1, v0, ve, o) {
  const dx = x1 - x0,
    dy = y1 - y0,
    L = HY(dx, dy) || 1,
    avg = Math.max(2, (v0 + ve) / 2);
  let worst = -9;
  for (const r of o.pl) {
    const u = ((r.x - x0) * dx + (r.y - y0) * dy) / (L * L);
    if (u < 0.04 || u > 1.05) continue;
    const uc = CL(u, 0, 1),
      px = x0 + dx * uc,
      py = y0 + dy * uc,
      dp = HY(px - r.x, py - r.y);
    const m = (uc * L) / avg - (Math.max(0, dp - 0.85) / (r.spd * 0.9) + 0.2);
    if (m > worst) worst = m;
  }
  return worst;
}
/* yerdeki topun v hızından ve hızına inmesi için geçen süre (yuvarlanma modeli: v' = -(a + k v)) */
const rollT = (v, ve) => {
  const k = RK * FRIC,
    a = RA * FRIC;
  return Math.log((v + a / k) / (Math.max(0, ve) + a / k)) / k;
};
/* Vuruş ayağın topa değdiği anda olur. Tuş bırakılınca bacak savrulur, top yaklaşık 0,065 sn sonra ayaktan çıkar.
   Bu sırada top hâlâ oyuncudadır; rakip araya girerse vuruş yarıda kalır. */
const CONTACT = 0.065,
  // Şut hızı çarpanı (2026-12-15'te 1'den 1,07'ye çıkarıldı).
  SHOT_K = 1.07;
function strike(p, ang, pw, shot, go, style = shot ? 'drive' : 'pass') {
  p.kickStyle = style;
  p.windStart = style==='super' ? 1 : CL((p.charge||p.pch||0)*1.3,0,1);
  p.kw = Math.max(0.5, p.pch > 0 ? CL(p.pch / 0.78, 0, 1) : p.charge > 0 ? CL(p.charge / 1.15, 0, 1) : 0.6);
  // Top ayaktan açıksa oyuncu önce topa yetişir, vuruş bir an gecikir.
  const b = S.ball,
    far = b.owner === p ? Math.max(0, (b.x - p.x) * p.fx + (b.y - p.y) * p.fy - 0.65) : 0;
  p.contactDelay = CONTACT + Math.min(0.06, far * 0.13);
  p.strike = { t: p.contactDelay, go, ph: S.phase };
  p.kick = 0.34;
  p.kickA = ang;
  p.kp = pw;
  p.kt = shot ? 1 : 0;
  p.charge = p.pch = 0;
  p.pend = null;
}
function tickStrike(p, dt) {
  const s = p.strike;
  if (!s) return;
  if (S.ball.owner !== p || S.phase !== s.ph) {
    p.kick = 0;
    p.strike = null;
    return;
  }
  s.t -= dt;
  if (s.t > 0) return;
  p.strike = null;
  const k = p.kick,
    kw = p.kw;
  s.go();
  p.kick = k;
  p.kw = kw;
}
/* pas (D): yerden, her zaman arkadaşa gider. Basılı tutmak sertliğini ve ne kadar uzaktaki arkadaşa gideceğini belirler.
   orta (E): havadan arkadaşın koşarak varacağı yere iner. Köşe vuruşu, uzun top ve aşırtma pas da ortadır. */
function doPass(p, kind, q, pw) {
  if (!q || p.strike) return;
  if (S.phase === 'restart' && S.rest.type === 'tac' && S.rest.p === p) return throwIn(p, q, pw);
  // Pas kararı verildi: alıcı topa doğru hareketlenmeye başlar.
  S.ball.intended = q;
  strike(p, Math.atan2(q.y - p.y, q.x - p.x), pw == null ? 0.5 : pw, false, () => passNow(p, kind, q, pw), kind);
}
function passNow(p, kind, q, pw) {
  const t = p.t,
    b = S.ball;
  const hp = pw != null,
    hum = t.human && !S.demo && (!S.solo || S.ctrl === p);
  const chip = kind === 'chip';
  const lof = chip || kind === 'cross' || kind === 'long' || HY(q.x - b.x, q.y - b.y) > 30;
  const vh0 = (d) => CL(8 + d * 0.33, 10, 19) * (hp ? 0.95 + pw * 0.1 : 1),
    ve = hp ? 5 + pw * 4 : 6.5;
  // Havadan pasın uçuş süresi. Top kafaların üstünden geçecek kadar (en az hMin) yükselir, ama uzun topta
  // havaya dikilmez: en yüksek nokta hMax ile sınırlı, gerekirse top daha sert (en fazla 29 m/s) gider.
  const loftT = (d, g) => {
    // Havadan pas (W): alçak kavis, en yüksek nokta 1,9-2,5 m (rakibin başını ancak aşar).
    const hMin = chip ? CL(1.6 + d * 0.025, 1.9, 2.3) : CL(1.4 + d * 0.11, 2.6, 4.6),
      hMax = chip ? hMin + 0.25 : CL(2.8 + d * 0.06, 3.4, 5.6);
    let T = Math.min(Math.max(flightT(d, vh0(d)), Math.sqrt((8 * hMin) / g)), Math.sqrt((8 * hMax) / g));
    if ((d * KD) / (1 - Math.exp(-KD * T)) > 29) T = flightT(d, 29);
    return T;
  };
  // Alıcının koştuğu yöne göre topun varacağı yer: iki kez tahmin edilir.
  let tx = q.x,
    ty = q.y;
  for (let i = 0; i < 2; i++) {
    const d = HY(tx - b.x, ty - b.y),
      T = lof ? loftT(d, GRAV - 2.6) : rollT(passSpeed(d, ve), ve);
    tx = q.x + q.vx * T * 0.85;
    ty = q.y + q.vy * T * 0.85;
  }
  tx = CL(tx, 1.5, FW - 1.5);
  ty = CL(ty, 1.5, FH - 1.5);
  const d = HY(tx - b.x, ty - b.y),
    err = (0.035 * (1.1 - p.pas) + 0.025 * pressure(p)) * (cpuT(t) ? S.D.err : hum ? 0.5 : 1);
  const ang = Math.atan2(ty - b.y, tx - b.x) + gs() * err;
  release(p);
  // Kaleci elindeki topu ayağına bırakıp vurur: top bel hizasından değil ayak hizasından çıkar.
  // Böylece yerden pas sekmeden yuvarlanır, havadan pas hesaplanan yere iner.
  if (p.gk) b.z = Math.min(b.z, 0.12);
  p.kickA = ang;
  p.kp = hp ? pw : CL(d / 40, 0.2, 0.8);
  if (lof) p.kp = Math.max(p.kp, 0.6);
  if (lof) {
    // Havadan pas alttan falsolu gider: süzülür ve indiği yerde fazla kaçmaz.
    // Aradaki oyuncuların kafasının üstünden geçmesi için en yüksek noktası en az 2,6 m olur.
    const ts = -(chip ? R(0.8, 1.6) : R(1.5, 3)) * (0.8 + p.pas * 0.4),
      g = GRAV + ts;
    let T = loftT(d, g);
    const vh = ((d * KD) / (1 - Math.exp(-KD * T))) * (1 + gs() * err * 0.6);
    T = flightT(d, vh);
    b.vx = Math.cos(ang) * vh;
    b.vy = Math.sin(ang) * vh;
    b.vz = (g * T) / 2;
    b.ts = ts;
  } else {
    const v = passSpeed(d * (1 + gs() * err * (hum ? 0.5 : 1.2)), ve);
    b.vx = Math.cos(ang) * v;
    b.vy = Math.sin(ang) * v;
    b.vz = 0;
  }
  b.intended = q;
  b.passer = p;
  b.passTeam = t;
  t.st.pas++;
  p.pa = (p.pa || 0) + 1;
  if (hum && !S.solo && !q.gk) {
    S.ctrl = q;
    const iv = inVec();
    if (iv) {
      q.ign = iv;
      q.ignT = 3;
    }
  }
  SFX.play('pass', hp ? 0.35 + pw * 0.6 : lof ? 0.85 : 0.6, b.x);
  dust(b.x, b.y, lof ? 4 : 2);
}
/* Yerden pas alıcıya doğru hafifçe yön değiştirir: alıcı koşu yönünü değiştirse de top onu bulur.
   Yalnızca küçük sapmaları düzeltir, rakibin içinden geçirmez. */
function passAssist(dt) {
  const b = S.ball,
    q = b.intended;
  if (!q || b.owner || b.path || b.special || b.passTeam !== q.t || b.z > 0.3 || b.relT > 2.5) return;
  const sp = HY(b.vx, b.vy),
    d = HY(q.x - b.x, q.y - b.y);
  if (sp < 2 || d < 1.2) return;
  const T = d / sp,
    want = Math.atan2(q.y + q.vy * T * 0.6 - b.y, q.x + q.vx * T * 0.6 - b.x),
    cur = Math.atan2(b.vy, b.vx),
    da = Math.atan2(Math.sin(want - cur), Math.cos(want - cur));
  if (Math.abs(da) > 0.6) return;
  const a = CL(da, -0.4 * dt, 0.4 * dt),
    c = Math.cos(a),
    s = Math.sin(a),
    vx = b.vx;
  b.vx = vx * c - b.vy * s;
  b.vy = vx * s + b.vy * c;
}
/* Taç: top iki elle baş üstünden atılır. Çizginin hemen içinden başlar, en az 3 m içeri,
   en fazla 22 m uzağa düşer. Basılı tutma süresi atışı uzatır. */
function throwIn(p, q, pw) {
  const t = p.t,
    b = S.ball,
    side = p.y < FH / 2 ? 1 : -1,
    edge = side > 0 ? 0 : FH,
    hum = t.human && !S.demo && (!S.solo || S.ctrl===p);
  const lt = HY(q.x - p.x, q.y - p.y) / 11;
  let tx = q.x + q.vx * lt * 0.7,
    ty = q.y + q.vy * lt * 0.7;
  ty = side > 0 ? Math.max(ty, 3) : Math.min(ty, FH - 3);
  {
    const dx = tx - p.x,
      dy = ty - edge,
      L = HY(dx, dy),
      max = pw == null ? 22 : 10 + pw * 12;
    if (L > max) {
      tx = p.x + (dx / L) * max;
      ty = edge + (dy / L) * max;
    }
  }
  tx = CL(tx, 1.5, FW - 1.5);
  release(p);
  p.kick = 0;
  p.thr = 0.45;
  b.x = p.x;
  b.y = edge + side * 0.15;
  b.z = 2.2 * (p.tall || 1);
  const err = 0.04 * (1.1 - p.pas) * (cpuT(t) ? S.D.err : hum ? 0.6 : 1),
    ang = Math.atan2(ty - b.y, tx - b.x) + gs() * err,
    d = HY(tx - b.x, ty - b.y),
    v = CL(4 + d * 0.5, 6, 14),
    T = flightT(d, v);
  p.kickA = ang;
  b.vx = Math.cos(ang) * v;
  b.vy = Math.sin(ang) * v;
  b.vz = (GRAV * T * T * 0.5 - b.z) / T;
  b.ts = 0;
  b.intended = q;
  b.passer = p;
  b.passTeam = t;
  t.st.pas++;
  p.pa = (p.pa || 0) + 1;
  if (hum && !S.solo && !q.gk) S.ctrl = q;
  SFX.play('pass', 0.3, b.x);
}
/* Şut. Tuş bırakılınca oyuncu bacağını savurur, top ayak değdiği anda çıkar.
   Topa nasıl vurulduğu önemlidir: gövde kaleye dönükse ve oyuncu koşarak vuruyorsa top daha sert ve isabetli gider. */
/* Şutun hedefi. aim: sayı (-1/1, bilgisayar ve penaltı için köşe) ya da {x,y} (oyuncunun bastığı yön tuşu).
   Yön kaleye bakıyorsa top kalenin o tarafına gider; kale ağzının çok dışına bakıyorsa top tam basılan yöne gider. */
function shotTarget(p, aim) {
  const t = p.t,
    b = S.ball,
    gx = oppGoalX(t),
    gk = other(t).pl[0],
    post = GW / 2 - 0.55;
  // Uzaktan şutta otomatik nişan direkten içeri alınır, top kaleyi bulsun.
  const far = CL(1.25 - HY(gx - b.x, FH / 2 - b.y) / 40, 0.4, 1),
    auto = { tx: gx, ty: FH / 2 + (gk.y < FH / 2 ? 1 : -1) * (GW / 2 - 0.6) * far, goal: true };
  if (aim == null) return auto;
  if (typeof aim === 'number') return { tx: gx, ty: FH / 2 + Math.sign(aim) * post, goal: true };
  const fwd = aim.x * t.dir;
  // Yalnızca kaleye doğru basılıyorsa otomatik nişan kalır.
  if (fwd > 0.2 && Math.abs(aim.y) < 0.2) return auto;
  if (fwd > 0.15) {
    const yHit = b.y + (aim.y * (gx - b.x)) / aim.x;
    if (Math.abs(yHit - FH / 2) < GW / 2 + 4) return { tx: gx, ty: CL(yHit, FH / 2 - post, FH / 2 + post), goal: true };
    // Çapraz ileri basış: top kalenin o tarafındaki köşeye. Neredeyse yana basılıyorsa tam o yöne.
    if (fwd > 0.35) return { tx: gx, ty: FH / 2 + Math.sign(yHit - FH / 2) * post, goal: true };
    return { tx: gx, ty: yHit, goal: false };
  }
  // Kaleye bakmayan yön: top basılan yöne gider.
  return { tx: b.x + aim.x * 28, ty: b.y + aim.y * 28, goal: false };
}
/* Normal şut S. Plase (A) ve yerden şut (C) kullanıcı isteğiyle 2026-12-15'te kaldırıldı.
   Özel şut (A, 2026-12-15): top normal şuttan %60 daha hızlı (SUPER_K) gider. Efektleri (ateş, iz, yazı, ağır çekim) kullanıcı isteğiyle kapalı; kullanıcı sonra ayarlayacak. Her oyuncu 25 saniyede bir kullanır (specials.js OZEL.super.cd).
   Kaleci özel şutu tutamaz, yalnızca bazen çeler. Şimdilik yalnızca kullanıcının oyuncuları kullanır. */
const SUPER_K = 1.6;
// Bekleme süresi özel hareket tablosunda (specials.js OZEL.super).
const superReady = (p) => hasOzel(p, 'super') && ozelLeft(p, 'super') <= 0;
/* Özel şut tek basışla başlar: oyuncu ayağını basıp bacağını geriye çeker (SUPER_WIND sn), sonra tam güçle vurur.
   Bu sırada top kaptırılırsa şut iptal olur, bekleme süresi harcanmaz. */
const SUPER_WIND = 0.55;
function startSuper(p) {
  flare(p,'super',SUPER_WIND+.24);
  p.superWind = SUPER_WIND;
  p.charge = p.pch = 0;
}
function tickSuper(p, dt) {
  p.superWind -= dt;
  if (p.superWind > 0) return false;
  p.superWind = 0;
  return true;
}
/* Top şu an özel şutla mı gidiyor? (şut kurtarılınca ya da topa dokunulunca b.shotBy silinir) */
const superBall = (b) => !!b.superBy && b.shotBy === b.superBy.t && S.time - b.superAt < 3;
function doShoot(p, pw, aim, sup) {
  if (p.strike) return;
  const t = p.t,
    g = shotTarget(p, aim);
  if (sup) {
    if (!superReady(p)) return;
    ozelUse(p, 'super');
  }
  t.st.sut++;
  p.ms.sh++;
  strike(p, Math.atan2(g.ty - p.y, g.tx - p.x), pw, true, () => shootNow(p, pw, aim, sup), sup ? 'super' : 'drive');
  // Özel şutta bacak en geriden ve tam güçle savrulur.
  if (sup) p.kw = 1;
}
function shootNow(p, pw, aim, sup) {
  const t = p.t,
    b = S.ball,
    g = shotTarget(p, aim),
    gx = g.tx;
  let ty = g.ty;
  const dist = HY(gx - b.x, ty - b.y),
    aimA = Math.atan2(ty - b.y, gx - b.x);
  // Vuruş kalitesi: kaleye dönük gövde (1) ile ters dönük gövde (0) arası. Koşu hızı topa güç katar.
  const face = CL((Math.cos(aimA - p.ang) + 0.3) / 1.3, 0, 1),
    run = CL((p.vx * Math.cos(aimA) + p.vy * Math.sin(aimA)) / 6, 0, 1),
    qual = 0.8 + 0.2 * face;
  // Şut puanı isabeti belirler. Uzaktan şut da kaleye yönelir, sapma mesafeyle yavaş büyür.
  const e =
    ((1.1 - p.sht) * 1.3 +
      pressure(p) * 0.7 +
      Math.max(0, pw - 0.8) * 2.5 * (1.3 - p.sht) +
      (1 - face) * 0.9 +
      dist / 30 +
      Math.max(0, dist - 20) ** 2 / 900) *
    (cpuT(t) ? S.D.err : 1);
  // Uzaktan ve baskı altında atılan şutlar daha sık kaleyi bulmaz. Sapma yöne dik uygulanır.
  const dev = gn() * e * 0.85;
  // Şut puanı yüksek oyuncunun topu belirgin şekilde daha sert gider. Yorgun oyuncunun şutu biraz zayıflar.
  // Uzaktan (24 m'den, orta sahada en çok) sert vurulan şut daha hızlı çıkar ve havadan kaleye kadar gider.
  // 2026-12-15: bütün şutlar %7 daha hızlı (SHOT_K).
  const longK = CL((dist - 24) / 22, 0, 1);
  const sp =
      (15.4 + pw * 12.5 + (p.sht - 0.55) * 10 + run * 2) *
      SHOT_K *
      qual *
      (0.93 + 0.07 * (p.fit ?? 100) / 100) *
      (1 + 0.2 * longK * (0.4 + 0.6 * pw)) *
      (sup ? SUPER_K : 1),
    T = flightT(dist, sp);
  // Kaleye varış yüksekliği: çoğu şut bel ile omuz arasında gelir, kötü vuruş üst direğe ya da üstüne kaçar.
  let h = CL(R(0.15, 0.85) + pw * R(0, 0.7) + Math.max(0, gn()) * Math.min(e, 2.2) * 0.45, 0.1, 3.6);
  // Barajlı serbest vuruşta top barajı aşacak şekilde kaldırılır.
  if (S.phase === 'restart' && S.wall) h = CL(h + 0.25, 0.9, 2.4);
  const spin = gs() * 0.1;
  const ang = aimA + Math.atan2(dev, dist) - spin * Math.min(T, 1.8) * 0.39;
  release(p);
  p.kickA = ang;
  p.kt = 1;
  p.kp = pw;
  b.vx = Math.cos(ang) * sp;
  b.vy = Math.sin(ang) * sp;
  // Sert şut üstten falsolu gider ve kaleye yaklaşınca düşer.
  // Uzun şutta üstten falso azalır. Top havaya dikilmez: uzaktan şut alçak ve sert gider, gerekirse sekerek ilerler.
  // Top düz bir çizgiyle kaleye süzülür, sonda hafifçe düşer: kalkış açısı düşük tutulur (sert şutta yaklaşık 8-12°).
  const ts = pw * R(0.8, 2.6) * (0.7 + p.sht * 0.5) * CL(1.5 - dist / 40, 0.3, 1);
  // Yakın şutta kalkış en fazla yaklaşık 19°. Uzak şut kaleye havadan ulaşacak kadar (en fazla yaklaşık 23°) yükselir.
  const vzMax = Math.min(
    LE(CL(11.5 - Math.max(0, dist - 22) * 0.3, 6.5, 11.5), 13.5, longK),
    sp * Math.tan(0.33 + 0.07 * longK),
  );
  b.vz = Math.min(vzMax, (h + ((GRAV + ts) * T * T) / 2) / T);
  b.ts = ts;
  b.spin = spin;
  b.shotBy = t;
  // Temas hissi: ses, çim ve toz, güçlü vuruşta kısa bir duraksama ve sarsıntı.
  SFX.play('shot', CL(0.5 + pw * 0.55, 0, 1), b.x);
  dust(b.x, b.y, 6 + Math.round(pw * 10));
  // Vuruş hissi için çok kısa bir yavaşlama; oyun hemen normal hıza döner (kurtarışa sarkmaz).
  if (pw > 0.55) {
    slow(0.35, 0.03 + pw * 0.03);
    shake(2 + pw * 4);
  }
  b.superBy = sup ? p : null;
  b.superAt = S.time;
}
function doSkill(p) {
  if (!SKILLS_ON) return false;
  const t = p.t,
    sk = SKILLS[p.sk],
    b = S.ball,
    hum = t.human && !S.demo && (!S.solo || S.ctrl===p);
  if (!sk) {
    if (hum) {
      toast(p.gk ? 'Kalecinin özel hareketi yok' : 'Özel hareket yalnızca Ender ve üstü oyuncularda');
      SFX.play('no');
    }
    return false;
  }
  const lv = skv(p);
  if (t.energy < lv.cost) {
    if (hum) {
      toast('Enerji yetersiz');
      SFX.play('no');
    }
    return false;
  }
  if (p.sk === 'roket') {
    const gx = oppGoalX(t),
      d = HY(gx - p.x, FH / 2 - p.y);
    if (d > lv.rng) {
      if (hum) {
        toast('Kaleye çok uzak');
        SFX.play('no');
      }
      return false;
    }
    const gk = other(t).pl[0],
      ty = FH / 2 + (gk.y < FH / 2 ? 1 : -1) * (GW / 2 - 0.75) + gs() * 0.6 * (cpuT(t) ? S.D.err : 1);
    release(p);
    p.kickStyle='drive';p.kt=1;p.kp=1;p.windStart=0;p.contactDelay=CONTACT;
    const dd = HY(gx - b.x, ty - b.y),
      sp = 38,
      T = flightT(dd, sp),
      h = R(0.4, 1.6);
    b.vx = ((gx - b.x) / dd) * sp;
    b.vy = ((ty - b.y) / dd) * sp;
    b.vz = (h + (GRAV * T * T) / 2) / T;
    b.special = 'roket';
    b.rgk = lv.gk;
    b.shotBy = t;
    t.st.sut++;
    p.ms.sh++;
    slow(0.22, 0.45);
    shake(10);
    SFX.play('shot', 1, b.x);
    SFX.play('roket');
    for (let i = 0; i < 20; i++) fireP(b.x, b.y, 0.3);
  } else if (p.sk === 'sihir') {
    const q = sihirTarget(p);
    if (!q) {
      if (hum) {
        toast('Uygun arkadaş yok');
        SFX.play('no');
      }
      return false;
    }
    const d = HY(q.x - p.x, q.y - p.y),
      T = CL(d / 22, 0.75, 1.6);
    const ex = CL(q.x + q.vx * T * 0.6 + t.dir * 2, 2, FW - 2),
      ey = CL(q.y + q.vy * T * 0.6, 2, FH - 2);
    release(p);
    p.kickStyle='chip';p.windStart=0;p.contactDelay=CONTACT;
    const mx = (b.x + ex) / 2,
      my = (b.y + ey) / 2,
      dx = ex - b.x,
      dy = ey - b.y,
      L = HY(dx, dy) || 1,
      side = Math.random() < 0.5 ? 1 : -1;
    b.path = {
      x0: b.x,
      y0: b.y,
      x1: ex,
      y1: ey,
      cx: CL(mx - (dy / L) * side * L * 0.28, 2, FW - 2),
      cy: CL(my + (dx / L) * side * L * 0.28, 2, FH - 2),
      T,
      u: 0,
      h: Math.min(5.5, 2 + L * 0.08),
    };
    b.special = 'sihir';
    b.intended = q;
    b.passer = p;
    b.passTeam = t;
    t.st.pas++;
    q.boost = lv.boost;
    if (hum) S.ctrl = q;
    slow(0.4, 0.3);
    SFX.play('pass', 0.5, b.x);
    SFX.play('sihir');
  } else if (p.sk === 'hayalet') {
    let dx = p.fx,
      dy = p.fy;
    if (hum && p.lin) {
      dx = p.lin[0];
      dy = p.lin[1];
    } else if (!hum) {
      const gx = oppGoalX(t);
      const L = HY(gx - p.x, FH / 2 - p.y) || 1;
      dx = (gx - p.x) / L;
      dy = (FH / 2 - p.y) / L;
    }
    p.dash = lv.dash;
    p.drad = lv.rad;
    p.ddx = dx;
    p.ddy = dy;
    p.ang = Math.atan2(dy, dx);
    p.hitSet = new Set();
    slow(0.5, 0.2);
    SFX.play('hayalet');
  }
  t.energy -= lv.cost;
  banner(sk.ad.toLocaleUpperCase('tr') + '!', sk.c, p.name, 1);
  return true;
}
/* Kalecinin oyunu başlatması. 20 m'ye kadar yerden pas, daha uzağa havadan pas (alıcının önüne iner).
   Eskiden 30 m'ye kadar yerden ve çok sert gidiyordu, alıcı topu kaçırıyordu (2026-12-15). */
function gkDistribute(p) {
  const e = evalPass(p);
  if (e && e.s > -0.5) doPass(p, HY(e.q.x - p.x, e.q.y - p.y) > 20 ? 'long' : 'short', e.q);
  else doPass(p, 'long', p.t.pl[6]);
}
function switchCtrl() {
  if(S.solo)return;
  // Q: topa en yakın oyuncuya geç; zaten o ise bir sonraki en yakına (simulation.js nearestMate).
  const best = nearestMate(S.ctrl, false);
  if (best) {
    S.ctrl = best;
    // Elle seçilen oyuncu 1,2 sn otomatik değişmez.
    S.swT = 1.2;
  }
}
