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
    let s = gain / 14 + lane / 3 + sp / 8 - d / 45;
    if (lane < 1.3) s -= 2;
    if (gain < -3 && aOf(t, p.x) > 0.35) s -= 1;
    if (gain < 2) s -= 0.4;
    // 30 metreden uzun pas havadan gider ve kolay kesilir; yerden pas tercih edilir.
    if (d > 30) s -= 0.5 + (d - 30) / 12;
    // Sırtı dönük oyuncu topu arkasına atmak için önce dönmek zorunda; bu pas biraz daha zayıf.
    {
      const fa = Math.cos(Math.atan2(q.y - p.y, q.x - p.x) - p.ang);
      if (fa < 0 && !p.gk) s += fa * 0.35;
    }
    if (!best || s > best.s) best = { q, s, thr: gain > 8 && sp > 4 && !!(q.f.fw || q.f.wing) };
  }
  return best;
}
function pickReceiver(p, dx, dy, kind, pw) {
  const t = p.t,
    o = other(t);
  let best = null,
    bs = -1e9;
  const want = pw == null ? null : 6 + pw * 36;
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
    if (kind === 'short') {
      const ve = 6 + (pw == null ? 0.5 : pw) * 5,
        rk = laneRisk(p.x, p.y, q.x, q.y, passSpeed(d, ve), ve, o);
      if (rk > 0) s -= d > 9 ? 1 + rk : 2.5 + rk * 3;
    } else if (ln < 1.3) s -= 2.5;
    if (fr < 1.5) s -= 1.5;
    if (want !== null) s -= Math.abs(d - want) / 16;
    if (q.gk) s -= 2;
    if (kind === 'through') {
      s += (aOf(t, q.x) - aOf(t, p.x)) * 2;
      s += CL(thrPlan(p, q, pw == null ? 0.5 : pw).s, -3, 3) * 0.6;
    }
    if (kind === 'cross' && inBox(o, q.x, q.y)) s += 2;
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
} /* ara pas planı: alıcının önünde birkaç yön ve uzaklık denenir. İyi nokta: top ve alıcı aynı anda varır,
   rakipler oraya daha geç yetişir, top yolu kapalı değildir. Basılı tutma süresi ne kadar ileri atılacağını belirler. */
function thrPlan(p, q, pw) {
  const t = p.t,
    o = other(t),
    b = S.ball,
    rs = q.spd * 0.95,
    Lw = 2.5 + pw * 6.5;
  let bx = t.dir,
    by = (FH / 2 - q.y) * 0.015;
  const qs = HY(q.vx, q.vy);
  if (qs > 2) {
    bx = bx * 0.6 + (q.vx / qs) * 0.4;
    by = by * 0.6 + (q.vy / qs) * 0.4;
  }
  const ba = Math.atan2(by, bx);
  let best = null;
  for (const da of [-0.7, -0.35, 0, 0.35, 0.7])
    for (let L = 2; L <= 13; L += 1) {
      const a = ba + da,
        x = q.x + Math.cos(a) * L,
        y = q.y + Math.sin(a) * L;
      if (x < 2 || x > FW - 2 || y < 2 || y > FH - 2) continue;
      const dd = HY(x - b.x, y - b.y);
      if (dd < 5) continue;
      const tr = Math.max(0, HY(x - q.x, y - q.y) - 0.6) / rs + 0.15;
      let to = 1e9;
      for (const r of o.pl) {
        const tt = Math.max(0, HY(x - r.x, y - r.y) - 0.9) / (r.spd * (r.gk ? 1.1 : 1));
        if (tt < to) to = tt;
      }
      const lane = laneOpen(b.x, b.y, x, y, o);
      for (const ve of [2.5, 4, 5.5]) {
        const v = passSpeed(dd, ve),
          tb = rollT(v, ve),
          arr = Math.max(tb, tr);
        let s =
          CL(to - arr, -2, 1.5) * 2.6 -
          Math.abs(tb - tr) * 1.2 -
          Math.abs(L - Lw) * 0.2 +
          (aOf(t, x) - aOf(t, q.x)) * FW * 0.04;
        if (lane < 1.2) s -= 3;
        {
          const rk = laneRisk(b.x, b.y, x, y, v, ve, o);
          if (rk > 0) s -= 1.5 + rk * 2.5;
        }
        if (!best || s > best.s) best = { x, y, ve, s };
      }
    }
  return best || { x: CL(q.x + t.dir * 4, 1.5, FW - 1.5), y: q.y, ve: 3.5, s: -9 };
} /* yerdeki topun v hızından ve hızına inmesi için geçen süre (yuvarlanma modeli: v' = -(a + k v)) */
const rollT = (v, ve) => {
  const k = RK * FRIC,
    a = RA * FRIC;
  return Math.log((v + a / k) / (Math.max(0, ve) + a / k)) / k;
};
/* pas: kısa pas (D) her zaman alıcıya ulaşır, basılı tutmak yalnızca sertliğini (varış hızını) ve kime gideceğini belirler.
   ara pas (E): top, alıcının koşarak yetişeceği noktaya atılır; basılı tutmak ne kadar öne atılacağını belirler. */
function doPass(p, kind, q, pw) {
  const t = p.t,
    b = S.ball;
  if (!q) return;
  if (S.phase === 'restart' && S.rest.type === 'tac' && S.rest.p === p) return throwIn(p, q, pw);
  const hp = pw != null,
    hum = t.human && !S.demo && (!S.solo || S.ctrl===p);
  const d0 = HY(q.x - p.x, q.y - p.y);
  let tx,
    ty,
    thrV = 0;
  if (kind === 'through') {
    const pl = thrPlan(p, q, hp ? pw : 0.5);
    tx = pl.x;
    ty = pl.y;
    thrV = pl.ve;
  } else if (kind === 'cross') {
    tx = q.x + R(-1, 1);
    ty = q.y + R(-1, 1);
  } else {
    const lt = d0 / 17;
    tx = q.x + q.vx * lt * 0.8;
    ty = q.y + q.vy * lt * 0.8;
  }
  tx = CL(tx, 1.5, FW - 1.5);
  ty = CL(ty, 1.5, FH - 1.5);
  const d = HY(tx - b.x, ty - b.y),
    err = (0.05 * (1.1 - p.pas) + 0.035 * pressure(p)) * (cpuT(t) ? S.D.err : hum ? 0.5 : 1);
  const ang = Math.atan2(ty - b.y, tx - b.x) + gs() * err;
  const lof =
    kind === 'cross' ||
    kind === 'long' ||
    d > 30 ||
    (kind === 'through' && laneOpen(b.x, b.y, tx, ty, other(t)) < 1.2);
  release(p);
  p.kickA = ang;
  p.kp = hp ? pw : CL(d / 40, 0.2, 0.8);
  if (kind === 'long' || kind === 'cross') p.kp = Math.max(p.kp, 0.6);
  if (lof) {
    // Havadan pas alttan falsolu gider: süzülür ve indiği yerde fazla kaçmaz.
    const vh = CL(8 + d * 0.33, 10, 19) * (hp ? 0.95 + pw * 0.1 : 1),
      T = flightT(d, vh),
      ts = -R(1.5, 3) * (0.8 + p.pas * 0.4);
    b.vx = Math.cos(ang) * vh;
    b.vy = Math.sin(ang) * vh;
    b.vz = ((GRAV + ts) * T) / 2;
    b.ts = ts;
  } else {
    const ve = kind === 'through' ? thrV || 3.5 : hp ? 6 + pw * 5 : 7,
      v = passSpeed(d * (1 + gs() * err * (hum ? 0.5 : 1.5)), ve);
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
function doShoot(p, pw, aim, key = 'KeyS') {
  const placed = key === 'KeyA',
    low = key === 'KeyC';
  const t = p.t,
    b = S.ball,
    gx = oppGoalX(t),
    gk = other(t).pl[0];
  let ty = aim
    ? FH / 2 + Math.sign(aim) * (GW / 2 - 0.55)
    : FH / 2 + (gk.y < FH / 2 ? 1 : -1) * (GW / 2 - 0.6);
  const dist = HY(gx - b.x, ty - b.y);
  const e =
    ((1.05 - p.sht) * 0.9 +
      pressure(p) * 0.7 +
      Math.max(0, pw - 0.8) * 2.5 +
      dist / 24 +
      Math.max(0, dist - 16) ** 2 / 260) *
    (cpuT(t) ? S.D.err : 1);
  // Uzaktan ve baskı altında atılan şutlar daha sık kaleyi bulmaz.
  ty += gn() * e * (placed ? 0.5 : 0.85);
  const sp = (12.5 + pw * 11 + p.sht * 3) * (placed ? 0.82 : 1),
    T = flightT(dist, sp);
  let h = CL(R(0.15, 1.2) + pw * R(0, 1.1) + Math.max(0, gn()) * e * 0.55, 0.1, 4);
  // Barajlı serbest vuruşta top barajı aşacak şekilde kaldırılır.
  if (S.phase === 'restart' && S.wall && !low) h = CL(h + 0.25, 0.9, 2.4);
  // Plase dışarıdan içeri kıvrılır. Başlangıç yönü beklenen falsoyu dengeler.
  const spin = placed ? Math.sign(ty - FH / 2) * t.dir * (0.14 + 0.13 * p.sht) : gs() * 0.1;
  const ang = Math.atan2(ty - b.y, gx - b.x) - spin * Math.min(T, 1.8) * 0.39;
  release(p);
  p.kickA = ang;
  p.kt = 1;
  p.kp = pw;
  b.vx = Math.cos(ang) * sp;
  b.vy = Math.sin(ang) * sp;
  // Sert şut üstten falsolu gider ve kaleye yaklaşınca düşer; plase hafif, yerden şut falsosuz.
  const ts = low ? 0 : placed ? R(0.5, 1.5) : pw * R(1, 4.5) * (0.7 + p.sht * 0.5);
  b.vz = low ? 0.55 : Math.min(11.5, (h + ((GRAV + ts) * T * T) / 2) / T);
  b.ts = ts;
  b.spin = spin;
  b.shotBy = t;
  t.st.sut++;
  p.ms.sh++;
  SFX.play('shot', 0.55 + pw * 0.45, b.x);
  dust(b.x, b.y, 8);
  if (pw > 0.75) shake(5);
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
function gkDistribute(p) {
  const e = evalPass(p);
  if (e && e.s > -0.5) doPass(p, HY(e.q.x - p.x, e.q.y - p.y) > 30 ? 'long' : 'short', e.q);
  else doPass(p, 'long', p.t.pl[6]);
}
function switchCtrl() {
  if(S.solo)return;
  const t = S.T[0],
    b = S.ball;
  let best = null,
    bd = 1e9;
  for (const q of t.pl) {
    if (q.gk || q === S.ctrl) continue;
    const d = HY(q.x - b.x, q.y - b.y);
    if (d < bd) {
      bd = d;
      best = q;
    }
  }
  if (best) {
    S.ctrl = best;
    S.swT = 0.5;
  }
}
