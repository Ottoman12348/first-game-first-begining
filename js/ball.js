'use strict';
/* ---------- top fiziği ---------- */
const rollD = (v) => {
  const k = RK * FRIC,
    a = RA * FRIC;
  return v / k - (a / (k * k)) * Math.log(1 + (k * v) / a);
};
function passSpeed(d, ve) {
  let lo = ve,
    hi = 45;
  const t = rollD(ve);
  for (let i = 0; i < 28; i++) {
    const m = (lo + hi) / 2;
    if (rollD(m) - t < d) lo = m;
    else hi = m;
  }
  return CL(lo, 3.5, 32);
}
/* Fizik tam çözümlü: sonuç kare hızından bağımsız.
   Havada: yatayda üstel hava sürtünmesi, dikeyde sabit yerçekimi. Yerde: v' = -(RA + RK v) * FRIC. Falso hızı döndürür, büyütmez.
   Dikey falso (ts, m/s²): üstten falso topu daha hızlı düşürür, alttan falso süzülmesini sağlar. İlk sekmede biter. */
const KD = -Math.log(0.9),
  BR = 0.11;
const flightT = (d, v) => {
  const q = (KD * d) / v;
  return q < 0.95 ? -Math.log(1 - q) / KD : (d / v) * 3;
};
function stepBall(o, dt) {
  // Ölü yaprak (specials.js): en yüksek noktadan sonra top sertçe düşer (dl) ve hafifçe titrer (kn).
  // Topa dokunulunca, yere ya da direğe değince ts sıfırlanır; etki de biter.
  if (o.dl) {
    if (!o.ts) o.dl = o.kn = 0;
    else {
      if (o.vz < 0) o.ts = o.dl;
      o.knT = (o.knT || 0) + dt;
      o.spin = o.kn * Math.sin(o.knT * 10);
    }
  }
  if (o.spin) {
    if (HY(o.vx, o.vy) > 1) {
      const a = o.spin * dt,
        c = Math.cos(a),
        s = Math.sin(a),
        vx = o.vx;
      o.vx = vx * c - o.vy * s;
      o.vy = vx * s + o.vy * c;
    }
    o.spin *= Math.pow(o.z > 0 ? 0.5 : 0.05, dt);
  }
  stepCore(o, dt);
}
function stepCore(o, dt) {
  if (o.z > 0 || o.vz > 0) {
    const z0 = Math.max(0, o.z),
      vz0 = o.vz,
      g = GRAV + (o.ts || 0),
      zEnd = z0 + vz0 * dt - 0.5 * g * dt * dt;
    // yere değiyorsa tam değme anına kadar ilerle, sektir, kalan süreyi yeniden işle
    const t = zEnd > 0 ? dt : CL((vz0 + Math.sqrt(vz0 * vz0 + 2 * g * z0)) / g, 0, dt);
    const e = Math.exp(-KD * t),
      f = (1 - e) / KD;
    o.x += o.vx * f;
    o.y += o.vy * f;
    o.vx *= e;
    o.vy *= e;
    o.z = z0 + vz0 * t - 0.5 * g * t * t;
    o.vz = vz0 - g * t;
    if (zEnd <= 0) {
      const th = (S && S.th) || {},
        bn = th.bnc || 0.45,
        sk = th.skid || 0.85,
        imp = -o.vz;
      o.z = 0;
      o.bx = o.x;
      if (imp > 2.5) {
        // Dik iniş zeminde daha çok enerji kaybeder. Islak çimde yatay hız daha iyi korunur.
        const incidence = imp / Math.max(imp, HY(o.vx, o.vy, imp));
        // Üstten falsolu top yerde ileri kayar, alttan falsolu top frenlenir.
        const ts = o.ts || 0,
          retention = CL(LE(1, sk, 0.42 + 0.58 * incidence) * (1 + CL(ts * 0.035, -0.16, 0.12)), 0.4, 1);
        o.vz = imp * bn * CL(1.05 - imp * 0.009, 0.8, 1.03);
        o.vx *= retention;
        o.vy *= retention;
        o.spin = (o.spin || 0) * 0.5;
        o.bnc = imp;
      } else o.vz = 0;
      o.ts = 0;
      if (dt - t > 1e-7) stepCore(o, dt - t);
    }
  } else {
    const sp = HY(o.vx, o.vy);
    if (sp > 0) {
      const k = RK * FRIC,
        a = RA * FRIC,
        tS = Math.log(1 + (k * sp) / a) / k,
        te = Math.min(dt, tS),
        ek = Math.exp(-k * te);
      const dist = ((sp + a / k) * (1 - ek)) / k - (a / k) * te,
        ns = te < dt ? 0 : Math.max(0, (sp + a / k) * ek - a / k);
      o.x += (o.vx / sp) * dist;
      o.y += (o.vy / sp) * dist;
      o.vx *= ns / sp;
      o.vy *= ns / sp;
    }
  }
}
function predict() {
  const b = S.ball,
    P = S.pred;
  P.length = 0;
  if (b.owner) return;
  if (b.path) {
    const Q = b.path;
    for (let i = 1; i <= 30; i++) {
      const u = Math.min(1, Q.u + (i * 0.05) / Q.T),
        iu = 1 - u;
      P.push({
        t: i * 0.05,
        x: iu * iu * Q.x0 + 2 * iu * u * Q.cx + u * u * Q.x1,
        y: iu * iu * Q.y0 + 2 * iu * u * Q.cy + u * u * Q.y1,
        z: u >= 1 ? 0 : Q.h * 4 * u * iu,
      });
    }
    return;
  }
  const o = { x: b.x, y: b.y, z: b.z, vx: b.vx, vy: b.vy, vz: b.vz, spin: b.spin, ts: b.ts, dl: b.dl, kn: b.kn, knT: b.knT };
  for (let i = 1; i <= 60; i++) {
    stepBall(o, 0.025);
    stepBall(o, 0.025);
    P.push({ t: i * 0.05, x: o.x, y: o.y, z: o.z });
  }
}
function intercept(p) {
  const P = S.pred,
    b = S.ball;
  const sp = maxSpeed(p, 1.15),
    zr = p.gk ? 2.6 : p === b.intended ? 2 : 1.45;
  if (!P.length) return { x: b.x, y: b.y, t: HY(b.x - p.x, b.y - p.y) / sp };
  for (const q of P) {
    if (q.z > zr) continue;
    const d = HY(q.x - p.x, q.y - p.y) - 0.7;
    if (d <= sp * q.t) return { x: q.x, y: q.y, t: q.t };
  }
  const l = P[P.length - 1];
  return { x: l.x, y: l.y, t: l.t + HY(l.x - p.x, l.y - p.y) / sp };
}
function crossPt(t) {
  const gx = ownGoalX(t);
  for (const q of S.pred) {
    if (t.dir > 0 ? q.x < 0.8 : q.x > FW - 0.8) return q;
  }
  return null;
}

function ballUpdate(dt) {
  const b = S.ball;
  if (b.owner) {
    b.trail.length = 0;
    return;
  }
  if (b.path) {
    const Q = b.path;
    Q.u += dt / Q.T;
    const u = Math.min(1, Q.u),
      iu = 1 - u;
    const nx = iu * iu * Q.x0 + 2 * iu * u * Q.cx + u * u * Q.x1,
      ny = iu * iu * Q.y0 + 2 * iu * u * Q.cy + u * u * Q.y1;
    if (dt > 0) {
      b.vx = (nx - b.x) / dt;
      b.vy = (ny - b.y) / dt;
    }
    b.x = nx;
    b.y = ny;
    b.z = Q.h * 4 * u * iu + 0.12;
    b.rot += dt * 18;
    if (Math.random() < 0.8) spark(b.x, b.y, b.z, pick(['#3fe0ff', '#bff6ff', '#ffffff']));
    trailPush();
    if (Q.u >= 1) {
      b.path = null;
      b.special = null;
      b.z = 0.15;
      b.vz = -1;
      b.vx *= 0.4;
      b.vy *= 0.4;
    }
    return;
  }
  b.relT = (b.relT || 0) + dt;
  b.px = b.x;
  b.py = b.y;
  b.sT = (b.sT || 0) - dt;
  // hızlı topta alt adımlar: her adımda en fazla ~0.25 m ilerle (direk ve file kaçırılmasın)
  const n = CL(Math.ceil((HY(b.vx, b.vy, b.vz) * dt) / 0.25), 2, 12);
  for (let i = 0; i < n; i++) {
    const px = b.x,
      py = b.y,
      pz = b.z;
    b.bnc = 0;
    stepBall(b, dt / n);
    if (b.bnc > 3.2 && b.sT <= 0) {
      SFX.play('bounce', CL(b.bnc / 14, 0.12, 0.9), b.x);
      b.sT = 0.07;
    }
    if (frameHit(px, py, pz)) continue;
    if (S.phase === 'live') lines(px, py, pz);
    netPhys(px, py, pz, dt / n);
  }
  b.rot += HY(b.vx, b.vy) * dt * 2.5;
  // Topun dokunuştan beri çıktığı en yüksek nokta (vole: tam yukarıdan düşen top, specials.js).
  if (b.z > (b.zTop || 0)) b.zTop = b.z;
  if (b.special === 'roket') {
    for (let i = 0; i < 3; i++) fireP(b.x, b.y, b.z);
  }
  trailPush();
  // reklam panoları
  let bh = 0;
  if (b.x < -7) {
    bh = Math.abs(b.vx);
    b.x = -7;
    b.vx = -b.vx * 0.3;
  }
  if (b.x > FW + 7) {
    bh = Math.abs(b.vx);
    b.x = FW + 7;
    b.vx = -b.vx * 0.3;
  }
  if (b.y < -4.6 && b.z < 1.1) {
    bh = Math.max(bh, Math.abs(b.vy));
    b.y = -4.6;
    b.vy = -b.vy * 0.3;
  }
  if (b.y > FH + 4.4 && b.z < 1.1) {
    bh = Math.max(bh, Math.abs(b.vy));
    b.y = FH + 4.4;
    b.vy = -b.vy * 0.3;
  }
  if (b.y < -9) {
    b.y = -9;
    b.vy = 0;
  }
  if (b.y > FH + 9) {
    b.y = FH + 9;
    b.vy = 0;
  }
  if (bh > 3) SFX.play('board', CL(bh / 18, 0.15, 1), b.x);
}
/* kale çerçevesi: direkler (x-y düzleminde daire) ve üst direk (x-z düzleminde daire) */
const PRR = 0.085,
  RRP = BR + PRR;
function segCircle(x0, y0, x1, y1, cx, cy, r) {
  const dx = x1 - x0,
    dy = y1 - y0,
    fx = x0 - cx,
    fy = y0 - cy,
    a = dx * dx + dy * dy;
  if (a < 1e-10) return -1;
  const bq = 2 * (fx * dx + fy * dy),
    c = fx * fx + fy * fy - r * r;
  if (c < 0) return -1;
  const disc = bq * bq - 4 * a * c;
  if (disc < 0) return -1;
  const s = (-bq - Math.sqrt(disc)) / (2 * a);
  return s >= 0 && s <= 1 ? s : -1;
}
function frameHit(px, py, pz) {
  const b = S.ball,
    E = 0.62;
  for (const gx of [0, FW]) {
    if (Math.abs(b.x - gx) > 2.5 && Math.abs(px - gx) > 2.5) continue;
    for (const gy of [GY1, GY2]) {
      const s = segCircle(px, py, b.x, b.y, gx, gy, RRP);
      if (s < 0) continue;
      const cz = pz + (b.z - pz) * s;
      if (cz > GH + BR) continue;
      const cx = px + (b.x - px) * s,
        cy = py + (b.y - py) * s;
      let nx = cx - gx,
        ny = cy - gy;
      const nl = HY(nx, ny) || 1;
      nx /= nl;
      ny /= nl;
      const vn = b.vx * nx + b.vy * ny;
      if (vn >= 0) continue;
      b.vx -= (1 + E) * vn * nx;
      b.vy -= (1 + E) * vn * ny;
      b.x = gx + nx * (RRP + 0.005);
      b.y = gy + ny * (RRP + 0.005);
      b.z = cz;
      onFrame(gx, -vn, 'Direk!');
      return true;
    }
    const s = segCircle(px, pz, b.x, b.z, gx, GH, RRP);
    if (s < 0) continue;
    const cy = py + (b.y - py) * s;
    if (cy < GY1 || cy > GY2) continue;
    const cx = px + (b.x - px) * s,
      cz = pz + (b.z - pz) * s;
    let nx = cx - gx,
      nz = cz - GH;
    const nl = HY(nx, nz) || 1;
    nx /= nl;
    nz /= nl;
    const vn = b.vx * nx + b.vz * nz;
    if (vn >= 0) continue;
    b.vx -= (1 + E) * vn * nx;
    b.vz -= (1 + E) * vn * nz;
    b.x = gx + nx * (RRP + 0.005);
    b.z = GH + nz * (RRP + 0.005);
    b.y = cy;
    onFrame(gx, -vn, 'Üst direk!');
    return true;
  }
  return false;
}
function onFrame(gx, imp, msg) {
  const b = S.ball;
  b.special = null;
  b.spin *= 0.3;
  b.ts = 0;
  b.gkTried = false;
  SFX.play('post', CL(imp / 22, 0.2, 1), b.x);
  S.net[gx ? 1 : 0] = Math.max(S.net[gx ? 1 : 0], CL(imp / 40, 0.1, 0.35));
  if (imp > 7) {
    shake(Math.min(6, imp / 4));
    if (S.phase === 'live') {
      toast(msg);
      SFX.cheer(0.35);
    }
  }
}
/* file: içeride kalan top duvarlardan emilerek seker; dışarıdan gelen top yan/arka/üst fileden geçemez */
/* Arka filenin bir noktasının ne kadar serbest olduğu (0 gergin, 1 serbest): direklerde ve yerde sabit,
   ortada ve yukarıda daha esnek. Fizik (netPhys) ve 3D çizim (stadium3d.js) aynı değeri kullanır. */
function netPin(y, z) {
  const u = CL((y - GY1) / GW, 0, 1),
    v = CL(z / (GH * 0.8), 0, 1);
  return Math.sin(PI * u) * (0.3 + 0.7 * Math.sin(PI * Math.min(1, v * 0.85 + 0.08)));
}
function netPhys(px, py, pz, dt) {
  const b = S.ball;
  for (const gx of [0, FW]) {
    const s = gx ? 1 : -1,
      x1 = gx + s * NET,
      depth = (x) => (x - gx) * s,
      roof = (x) => GH - GH * 0.2 * CL(depth(x) / NET, 0, 1);
    const inBoxP = (x, y, z) => depth(x) > 0 && depth(x) < NET && y > GY1 && y < GY2 && z < roof(x);
    if (b.inNet === gx) {
      if (depth(b.x) <= 0) {
        b.inNet = null;
        b.netC = null;
        continue;
      }
      let hit = 0;
      // Arka file yay gibi esner (2026-12-15): top fileyi içeri iter, sert şut yaklaşık 0,8 m'de durur, file topu
      // yavaşça geri verir, top fileden aşağı süzülür. Direklere ve yere yakın yerde file gergindir, az esner (netPin).
      const pen = depth(b.x) - (NET - BR);
      if (pen > 0 && dt) {
        const vin = b.vx * s,
          pin = Math.max(0.25, netPin(b.y, b.z));
        if (!b.netC) {
          b.netC = { imp: Math.max(0, vin), max: 0 };
          hit = Math.max(0, vin);
          b.spin *= 0.2;
        }
        b.netC.max = Math.max(b.netC.max, pen);
        const k = 1300 / (pin * pin);
        let v = vin - k * pen * dt;
        // Geri dönüşte file enerjiyi emer: top fileden yavaşça ayrılır.
        if (v < 0) v = Math.max(v, -(0.1 * b.netC.imp + 0.5));
        b.vx = v * s;
        // File topu tutar: yanal ve dikey hız sürtünmeyle azalır, top aşağı süzülür.
        const f = Math.exp(-5 * dt);
        b.vy *= f;
        if (b.vz > 0) b.vz *= f;
        // Ne kadar sert olursa olsun file 1,1 m'den fazla esnemez.
        if (pen > 1.1 * pin) {
          b.x = x1 - s * BR + s * 1.1 * pin;
          if (b.vx * s > 0) b.vx = 0;
        }
      } else if (b.netC && pen < -0.05) b.netC = null;
      if (b.y < GY1 + BR) {
        hit = Math.max(hit, Math.abs(b.vy));
        b.y = GY1 + BR;
        b.vy = Math.abs(b.vy) * 0.12;
        b.vx *= 0.7;
      }
      if (b.y > GY2 - BR) {
        hit = Math.max(hit, Math.abs(b.vy));
        b.y = GY2 - BR;
        b.vy = -Math.abs(b.vy) * 0.12;
        b.vx *= 0.7;
      }
      const rf = roof(b.x) - BR;
      if (b.z > rf) {
        hit = Math.max(hit, Math.abs(b.vz));
        b.z = rf;
        b.vz = -Math.abs(b.vz) * 0.12;
      }
      if (hit > 2) netHit(gx, hit);
      continue;
    }
    if (!inBoxP(b.x, b.y, b.z) || inBoxP(px, py, pz)) continue;
    if (depth(px) <= 0 && py > GY1 && py < GY2 && pz < GH) {
      if (S.phase !== 'live') b.inNet = gx;
      continue;
    }
    // dışarıdan çarptı: hangi yüzden girdiyse o yönde geri it
    let hit = 0;
    if (depth(px) >= NET) {
      hit = Math.abs(b.vx);
      b.vx = -b.vx * 0.15;
    } else if (py <= GY1 || py >= GY2) {
      hit = Math.abs(b.vy);
      b.vy = -b.vy * 0.15;
      b.vx *= 0.6;
    } else {
      hit = Math.abs(b.vz);
      b.vz = Math.abs(b.vz) * 0.2;
      b.vx *= 0.6;
      b.vy *= 0.6;
    }
    b.x = px;
    b.y = py;
    b.z = pz;
    if (hit > 1.5) netHit(gx, hit * 0.7);
  }
}
function netHit(gx, imp) {
  const b = S.ball,
    i = gx ? 1 : 0;
  if (!S.netHits) S.netHits = [null, null];
  const prev = S.netHits[i];
  if (!prev || S.time - prev.at > 0.16 || imp > prev.imp)
    S.netHits[i] = { at: S.time, y: b.y, z: b.z, imp };
  S.net[i] = Math.max(S.net[i], CL(imp / 16, 0.2, 1));
  if (S.phase!=='goal' && (b.nT || 0) < S.time) {
    SFX.play('net', CL(imp / 20, 0.15, 1), b.x);
    b.nT = S.time + 0.18;
  }
}
function trailPush() {
  const b = S.ball,
    sp = HY(b.vx, b.vy);
  if (b.special || sp > 15) {
    b.trail.push({ x: b.x, y: b.y, z: b.z });
    if (b.trail.length > 16) b.trail.shift();
  } else if (b.trail.length) b.trail.shift();
}

function lines(px, py, pz) {
  const b = S.ball;
  for (const gx of [0, FW]) {
    const crossed = gx === 0 ? px >= 0 && b.x < 0 : px <= FW && b.x > FW;
    if (!crossed) continue;
    const f = (gx - px) / (b.x - px || 1e-6),
      yl = py + (b.y - py) * f,
      zl = pz + (b.z - pz) * f;
    if (yl > GY1 && yl < GY2 && zl < GH) {
      b.inNet = gx;
      goalScored(S.T.find((t) => oppGoalX(t) === gx));
      return;
    }
    if (b.shotBy && Math.abs(yl - FH / 2) < GW / 2 + 2.5 && zl < GH + 1.6) SFX.cheer(0.3);
    outOfPlay('goal', gx);
    return;
  }
  if (b.y < 0 || b.y > FH) outOfPlay('side');
}

function outOfPlay(kind, gx) {
  const b = S.ball,
    last = b.last || { t: S.T[0] };
  S.phase = 'dead';
  S.deadT = 1.1;
  SFX.play('whistle');
  b.special = null;
  b.intended = null;
  b.passTeam = null;
  if (kind === 'side') {
    const t = other(last.t);
    S.next = { type: 'tac', t, x: CL(b.x, 1, FW - 1), y: b.y < 0 ? 0 : FH };
    toast('Taç');
  } else {
    const def = S.T.find((t) => ownGoalX(t) === gx);
    if (last.t === def) {
      S.next = { type: 'korner', t: other(def), x: gx, y: b.y < FH / 2 ? 0 : FH };
      toast('Korner');
    } else {
      S.next = { type: 'aut', t: def };
      toast('Kale vuruşu');
    }
  }
}

function applyRestart(n) {
  enterSubs();
  const b = S.ball;
  S.foul = null;
  Object.assign(b, {
    vx: 0,
    vy: 0,
    vz: 0,
    z: 0,
    special: null,
    path: null,
    spin: 0,
    ts: 0,
    intended: null,
    passTeam: null,
    shotBy: null,
    inNet: null,
  });
  b.trail.length = 0;
  S.wall = null;
  S.wallT = null;
  let p;
  if (n.type === 'penalty' || n.type === 'free') {
    const pen = n.type === 'penalty',
      gx = oppGoalX(n.t);
    p = n.t.pl[6];
    p.x = pen ? gx - n.t.dir * PENALTY : CL(n.x, 1, FW - 1);
    p.y = pen ? FH / 2 : CL(n.y, 1, FH - 1);
    p.ang = Math.atan2(FH / 2 - p.y, gx - p.x);
    p.pch = p.charge = 0;
    b.ast = null;
    if (pen) {
      for (const t of S.T)
        for (const q of t.pl) {
          if (q === p || q.gk) continue;
          q.x = gx - n.t.dir * (18 + t.id * 2);
          q.y = FH / 2 + (q.i - 3.5) * 4;
        }
      const keeper = other(n.t).pl[0];
      keeper.x = gx - n.t.dir * 0.5;
      keeper.y = FH / 2;
      keeper.dive = keeper.rec = keeper.stun = 0;
    }
    if (!pen) makeWall(n.t, p);
    if (n.t.human && !S.demo && (!S.solo||S.ctrl===p)) toast(pen ? 'Yön + S ile vur' : 'S şut · D pas');
  } else if (n.type === 'aut') {
    // Kale vuruşu: top kale önünde yere konur, kaleci topun arkasından ayakla vurur.
    p = n.t.pl[0];
    p.x = ownGoalX(n.t) + n.t.dir * 4.5;
    p.y = FH / 2;
    p.ang = n.t.dir > 0 ? 0 : PI;
    b.x = p.x + n.t.dir * 0.5;
    b.y = p.y;
  } else {
    let bd = 1e9;
    for (const q of n.t.pl) {
      if (q.gk) continue;
      const d = HY(q.x - n.x, q.y - n.y);
      if (d < bd) {
        bd = d;
        p = q;
      }
    }
    if (n.type === 'tac') {
      p.x = n.x;
      p.y = n.y === 0 ? -0.55 : FH + 0.55;
      p.ang = n.y === 0 ? PI / 2 : -PI / 2;
    } else {
      p.x = n.x === 0 ? -0.5 : FW + 0.5;
      p.y = n.y === 0 ? -0.5 : FH + 0.5;
      p.ang = Math.atan2(FH / 2 - p.y, (n.x === 0 ? 9 : FW - 9) - p.x);
    }
  }
  p.vx = p.vy = 0;
  p.fx = Math.cos(p.ang);
  p.fy = Math.sin(p.ang);
  p.stun = p.fall = p.slide = p.rec = p.dash = p.dive = p.lunge = 0;
  p.strike = null;
  setRestart(n.t, p, n.type);
}

/* Baraj: kaleye 30 m'den yakın serbest vuruşta savunan takım topla yakın direk arasına 2-3 kişilik duvar kurar. */
function makeWall(t, k) {
  const o = other(t),
    gx = oppGoalX(t),
    d = HY(gx - k.x, FH / 2 - k.y);
  if (d > 30) return;
  const n = d < 25 ? 3 : 2,
    post = FH / 2 + Math.sign(k.y - FH / 2) * (GW / 2 - 1),
    ux = gx - k.x,
    uy = post - k.y,
    L = HY(ux, uy) || 1,
    dist = Math.min(8.5, d - 5),
    cx = k.x + (ux / L) * dist,
    cy = k.y + (uy / L) * dist,
    vx = -uy / L,
    vy = ux / L;
  const spots = [];
  for (let i = 0; i < n; i++) {
    const s = (i - (n - 1) / 2) * 0.95;
    spots.push([cx + vx * s, cy + vy * s]);
  }
  const free = o.pl.filter((q) => !q.gk);
  const pl = spots.map(([x, y]) => {
    let best = null,
      bd = 1e9;
    for (const q of free) {
      const dd = HY(q.x - x, q.y - y);
      if (dd < bd) {
        bd = dd;
        best = q;
      }
    }
    free.splice(free.indexOf(best), 1);
    best.x = x;
    best.y = y;
    best.vx = best.vy = 0;
    best.ang = Math.atan2(k.y - y, k.x - x);
    best.bodyAngle = best.ang;
    best.stun = best.slide = best.rec = 0;
    return best;
  });
  // Öteki oyuncular barajdan ve toptan uzakta beklesin
  for (const q of free) {
    if (HY(q.x - k.x, q.y - k.y) < 9.5) {
      const a = Math.atan2(q.y - k.y, q.x - k.x);
      q.x = CL(k.x + Math.cos(a) * 9.5, 1, FW - 1);
      q.y = CL(k.y + Math.sin(a) * 9.5, 1, FH - 1);
    }
  }
  S.wall = { t: o, pl, spots };
}
function setRestart(t, p, type) {
  const b = S.ball;
  S.phase = 'restart';
  S.rest = { t, p, type, time: 0 };
  b.owner = p;
  b.last = p;
  b.ast = null;
  p.hold = p.pch = p.charge = 0;
  S.possT = t;
  if (t.human && !S.demo) S.ctrl = p;
  if (!S.ctrl && !S.demo) S.ctrl = S.T[0].pl[4];
}

function kickoff(kt) {
  enterSubs();
  S.frames = [];
  S.foul = null;
  const b = S.ball;
  Object.assign(b, {
    x: FW / 2,
    y: FH / 2,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    owner: null,
    special: null,
    path: null,
    intended: null,
    passTeam: null,
    shotBy: null,
    spin: 0,
    ts: 0,
    ast: null,
    inNet: null,
    netC: null,
  });
  b.trail.length = 0;
  for (const t of S.T)
    for (const p of t.pl) {
      const f = p.f;
      let a = Math.min(f.a, 0.42),
        bb = f.b;
      if (t === kt && f.r === 'MO') {
        a = 0.46;
        bb = 0.4;
      }
      const w = toW(t, a, bb);
      p.x = w[0];
      p.y = w[1];
      p.vx = p.vy = p.dvx = p.dvy = 0;
      p.ang = t.dir > 0 ? 0 : PI;
      p.bodyAngle = p.ang;
      p.gait = p.sprintBlend = 0;
      p.fx = t.dir;
      p.fy = 0;
      p.stun = p.fall = p.slide = p.rec = p.dash = p.dive = p.charge = p.lunge = 0;
      p.strike = null;
      p.ghosts.length = 0;
      p.cutUntil = p.pch = 0;
      if (S.phase === 'half') {
        p.stam = Math.min(100, p.stam + 35);
        // Devre arasında biraz dinlenir.
        p.fit = Math.min(100, (p.fit ?? 100) + 12);
      }
    }
  const tk = kt.pl[6];
  tk.x = FW / 2 - kt.dir * 0.7;
  tk.y = FH / 2;
  S.goalBy = null;
  setRestart(kt, tk, 'kickoff');
  // Rakip oyuncular orta yuvarlağın dışında başlar (koOut, match.js).
  for (const p of other(kt).pl) {
    const o = koOut(p, p.x, p.y);
    if (o) [p.x, p.y] = o;
  }
  if (!S.demo && !kt.human) S.ctrl = S.T[0].pl[6];
}

function goalScored(st) {
  const b = S.ball,
    last = b.last;
  st.score++;
  saveGoal(st, last);
  S.phase = 'goal';
  S.stT = 3.6;
  b.owner = null;
  if (b.shotBy === st) st.st.isa++;
  b.shotBy = null;
  S.goalBy = last && last.t === st ? last : null;
  // Her maçın ilk sevinci farklı olabilir. Sonraki gollerde aynı hareket tekrarlanmaz.
  S.celebration=S.celebration==null?Math.floor(Math.random()*5):(S.celebration+1)%5;
  S.celebrateSide=S.goalBy?.y<FH/2?-1:1;
  S.kickT = other(st);
  if (S.goalBy) {
    S.goalBy.ms.g++;
    if (b.ast && b.ast !== S.goalBy && b.ast.t === st) b.ast.ms.a++;
  }
  const own = last && last.t !== st;
  banner(
    'GOL!',
    st.kit.c1 === '#f2f2f2' ? '#ffffff' : st.kit.c1,
    own ? 'Kendi kalesine' : last ? last.name + ' attı' : '',
  );
  slow(0.3, 1.1);
  shake(14);
  SFX.play('goal');
  confetti(oppGoalX(st) - st.dir * 3, FH / 2);
  b.special = null;
}

/* ---------- top sahipliği ---------- */
function release(p) {
  const b = S.ball;
  b.owner = null;
  b.relT = 0;
  b.last = p;
  p.noPick = 0.3;
  // vuruş animasyonu için: ne kadar geri çekildi (kw), güç (kp), şut mu (kt)
  p.kw = Math.max(
    0.5,
    p.pch > 0 ? CL(p.pch / 0.78, 0, 1) : p.charge > 0 ? CL(p.charge / 1.15, 0, 1) : 0.6,
  );
  p.kt = 0;
  p.kp = 0.45;
  p.charge = 0;
  p.pch = 0;
  p.kick = 0.34;
  p.pend = null;
  p.kickA = null;
  b.special = null;
  b.path = null;
  b.gkTried = false;
  b.spin = 0;
  b.ts = 0;
  b.shotBy = null;
  b.intended = null;
  b.passTeam = null;
  b.hdN = 0;
  b.wallHit = false;
  clearOzel(b);
  if (S.phase === 'restart' && S.wall) {
    S.wallT = S.time;
    for (const q of S.wall.pl) q.hop = 0.55;
  }
  if (S.phase === 'restart') S.phase = 'live';
}
function take(p) {
  const b = S.ball;
  if (b.passTeam) {
    if (b.passTeam === p.t && b.passer !== p) {
      p.t.st.pasOk++;
      p.t.energy = Math.min(100, p.t.energy + 4);
      b.passer.ms.pc++;
      b.ast = b.passer;
    }
    b.passTeam = null;
  } else if (b.ast && b.ast.t !== p.t) b.ast = null;
  b.owner = p;
  b.dribbler = null;
  b.last = p;
  b.special = null;
  b.path = null;
  b.intended = null;
  b.spin = 0;
  b.ts = 0;
  b.hdN = 0;
  b.gkTried = false;
  b.shotBy = null;
  b.vz = 0;
  clearOzel(b);
  p.airQ = null;
  p.v2 = null;
  p.hold = 0;
  p.charge = 0;
  p.pch = 0;
  p.pend = null;
  p.think = R(0.45, 0.9);
  // Top alındı: pas sırasında yok sayılan yön tuşu hemen geçerli olur, oyuncu donmaz.
  p.ign = null;
  // Tuşa basılmıyorsa da alıcı bir an koşusunu sürdürür (topu alıp durmaz).
  p.carryT = 0.45;
  const changed = S.possT !== p.t;
  S.possT = p.t;
  if (S.demo) return;
  if (p.t.human) {
    S.ctrl = p;
  } else if (changed && S.ctrl && !S.solo) {
    // Top rakibe geçti: kontrol hemen topa en yakın oyuncuya geçer.
    S.ctrl = nearestMate(S.ctrl, true) || S.ctrl;
    S.swT = 0.6;
  }
}
function steal(q, p) {
  const b = S.ball;
  p.noPick = 0.55;
  // Topu kaptıran oyuncu dengesini toplamadan hemen geri müdahale edemez.
  p.tcd = Math.max(p.tcd, 0.8);
  p.lost = (p.lost || 0) + 1;
  q.ms.tk++;
  p.charge = 0;
  q.t.energy = Math.min(100, q.t.energy + 6);
  SFX.play('tackle');
  dust(b.x, b.y, 6);
  if (Math.random() < 0.55) take(q);
  else {
    b.owner = null;
    b.last = q;
    const a = q.ang + R(-0.6, 0.6),
      s = R(4, 7);
    b.vx = Math.cos(a) * s;
    b.vy = Math.sin(a) * s;
    b.vz = 0;
    b.intended = null;
    q.noPick = 0.15;
    S.possT = q.t;
    if (!S.demo && q.t.human) S.ctrl = q;
  }
}
function gkSave(p, sp) {
  const b = S.ball,
    cpu = cpuT(p.t);
  // Şutlar 2026-12-14'ten beri daha sert; kurtarış hesabı yeni hız aralığına göre ayarlandı.
  // Takım arkadaşları artık kendi şutlarını kesmediği için kaleci biraz güçlendirildi (2026-12-14).
  // 2026-12-15: şutlar %7 hızlandı, kaleci de aynı oranda güçlendi (taban 1,04'ten 1,12'ye).
  let ps = 1.12 - Math.max(0, sp - 18) * 0.03 + (cpu ? S.D.gk : 0) + (p.ref - 0.6) * 0.6;
  ps -= HY(p.x - b.x, p.y - b.y) * 0.085;
  // Uzaktan gelen şutu kaleci uzun süre görür: uçuş süresi uzadıkça kurtarış kolaylaşır.
  if (b.relT != null) ps += CL((b.relT - 0.7) * 0.3, 0, 0.35) * (0.7 + 0.6 * p.ref);
  // Köşeye ve üst köşeye giden şut daha zor kurtarılır.
  ps -= Math.max(0, Math.abs(b.y - FH / 2) - 1.8) * 0.13 + Math.max(0, b.z - 1.5) * 0.12;
  // Serbest vuruşta kaleci yerini önceden almıştır.
  if (S.wallT != null && S.time - S.wallT < 2) ps += 0.14;
  if (b.special === 'roket') ps = b.rgk + (p.ref - 0.6) * 0.25 + (cpu ? S.D.gk * 0.5 : 0);
  // Özel şutu kaleci tutamaz; refleksi iyiyse ve top gövdesine yakınsa bazen çeler.
  const sup = superBall(b);
  if (sup) ps = 0.12 + (p.ref - 0.6) * 0.4 + (cpu ? S.D.gk * 0.5 : 0) + CL((b.relT - 0.9) * 0.4, 0, 0.25);
  // Özel şutlar (specials.js): falsolu ve ölü yaprak topun yolu geç okunur, vole sert ve ani gelir.
  const oz = b.shotBy && S.time - (b.ozelAt || -9) < 3 ? b.ozel : null;
  if (oz === 'falso') ps -= 0.13;
  // Ölü yaprak uzaktan daha etkili: 16 m'den 32 m'ye kaleci giderek daha geç okur.
  else if (oz === 'yaprak') ps -= 0.03 + 0.12 * CL(((b.ozelD || 20) - 16) / 16, 0, 1);
  else if (oz === 'vole') ps -= 0.08;
  else if (oz === 'kafa') ps -= 0.3;
  ps = CL(ps, 0.04, 0.96);
  b.gkTried = true;
  if (Math.random() < ps) {
    if (b.shotBy) {
      b.shotBy.st.isa++;
      b.shotBy = null;
    }
    p.ms.sv++;
    // Gövdeye yakın ve çok sert olmayan topu tutar. İyi refleksli kaleci daha çok tutar, uçarken ve yüksek topta zorlanır.
    // 2026-12-15: şutlar hızlanınca kaleci neredeyse hiç tutamıyordu (kurtarışların %5'i). Şimdi şutun hızına göre
    // yavaşlayan bir olasılık var: orta sertlikte, gövdeye gelen topu çoğu zaman tutar, çok sert ve köşedeki topu çeler.
    const near = HY(p.x - b.x, p.y - b.y) < 1.1,
      hold = CL(
        0.72 + 0.25 * p.ref - Math.max(0, sp - 20) * 0.028 + (near ? 0.18 : -0.08) - (p.dive > 0 ? 0.18 : 0) -
          Math.max(0, b.z - 1.9) * 0.3,
        0.05,
        0.93,
      );
    if (b.special !== 'roket' && !sup && Math.random() < hold - (oz === 'falso' || oz === 'yaprak' || oz === 'kafa' ? 0.2 : 0)) {
      take(p);
      p.hold = 0;
      toast('Kurtarış!');
    } else {
      const d = p.t.dir,
        wide = Math.abs(b.y - FH / 2) > GW / 2 - 1.3,
        high = b.z > 1.9;
      p.parT = 0.4;
      b.ts = 0;
      if ((wide || high) && Math.random() < 0.75) {
        // Köşeye giden top direğin yanından ya da üst direğin üstünden dışarı çelinir: korner.
        b.vx = -d * R(2.5, 5);
        b.vy = (b.y < FH / 2 ? -1 : 1) * (wide ? R(5, 9) : R(0.5, 2));
        b.vz = high ? R(5.5, 7) : R(1, 3);
      } else {
        // Çelinen top kale önüne değil kanada, ceza alanının dışına doğru yükselerek gider.
        // Eskiden gollerin %35'i çelinen topun dönüşünden geliyordu (2026-12-15).
        b.vx = d * R(4, 7);
        b.vy = (b.y < FH / 2 ? -1 : 1) * R(8, 13);
        b.vz = R(4, 6.5);
      }
      b.special = null;
      b.last = p;
      b.intended = null;
      p.noPick = 0.6;
      toast('Çeldi!');
    }
    SFX.play(b.owner === p ? 'catch' : 'save', 1, b.x);
    SFX.cheer(0.45);
    // Kurtarışta oyun yavaşlamaz ve takılmaz; şutun yavaşlaması varsa bitirilir.
    S.slowT = 0;
    S.ts = Math.max(S.ts, 0.9);
    if (b.owner !== p) shake(2.5);
  } else p.noPick = 0.5;
}
function header(p) {
  const b = S.ball,
    t = p.t;
  p.head = 0.35;
  p.noPick = 0.35;
  b.ts = 0;
  // Ardışık kafa vuruşlarını sınırlamak için son kafa zamanı ve takımı saklanır.
  b.hdT = S.time;
  b.hdTeam = t;
  b.hdN = (b.hdN || 0) + 1;
  b.last = p;
  b.intended = null;
  b.passTeam = null;
  b.special = null;
  clearOzel(b);
  const gx = oppGoalX(t);
  if (Math.abs(p.x - gx) < BOXD + 2 && Math.abs(p.y - FH / 2) < BOXW / 2) {
    const ty = FH / 2 + R(-GW / 2 + 0.5, GW / 2 - 0.5),
      d = HY(gx - b.x, ty - b.y),
      s = 11.5 + p.sht * 3 + (p.tall - 1) * 6 + (p.ai.hdr ? 1.5 : 0),
      T = flightT(d, s),
      h = R(0.2, 1.9);
    b.vx = ((gx - b.x) / d) * s;
    b.vy = ((ty - b.y) / d) * s;
    b.vz = (h - b.z + (GRAV * T * T) / 2) / T;
    b.shotBy = t;
    t.st.sut++;
    p.ms.sh++;
    toast('Kafa vuruşu!');
  } else if (Math.abs(p.x - ownGoalX(t)) < BOXD + 5) {
    // Uzaklaştırma: kanada doğru uzun ve orta yükseklikte.
    b.vx = t.dir * R(11, 15);
    b.vy = (p.y < FH / 2 ? -1 : 1) * R(3, 7);
    b.vz = R(3.5, 5.5);
  } else {
    // Kafa pası arkadaşın ayağına iner. Top yeniden kafa yüksekliğine çıkmaz.
    const e = evalPass(p);
    let tx = p.x + t.dir * 8,
      ty = p.y;
    if (e && HY(e.q.x - b.x, e.q.y - b.y) < 20) {
      tx = e.q.x + e.q.vx * 0.5;
      ty = e.q.y + e.q.vy * 0.5;
      b.intended = e.q;
    }
    // Top hafifçe yükselip kısa sürede yere iner; kalan yolu yuvarlanarak gider.
    const dx = tx - b.x,
      dy = ty - b.y,
      d = HY(dx, dy) || 1,
      vz = 1.2,
      T = (vz + Math.sqrt(vz * vz + 2 * GRAV * Math.max(0.3, b.z))) / GRAV,
      v = CL((d / T) * 0.8, 4, 11);
    b.vx = (dx / d) * v;
    b.vy = (dy / d) * v;
    b.vz = vz;
  }
  SFX.play('head', 0.8, b.x);
}
function loose(vx, vy, vz) {
  const b = S.ball;
  b.owner = null;
  b.vx = vx;
  b.vy = vy;
  b.vz = vz || 0;
  b.ts = 0;
  b.special = null;
  b.intended = null;
  b.gkTried = false;
}

/* Top sürme: oyuncu topa dokunur, top ayağın önüne yuvarlanır ve yavaşlar, oyuncu yetişince yeniden dokunur.
   Topun yeri oyuncuya göre tutulur: "ileri" (p.da) ve "yan" (yan sapma) uzaklık.
   Oyuncu dönerse top bir an eski yerinde kalır, sonra ayak onu yeni yöne çeker; top yana açılmaz.
   Dokunuş adımla eşleşir. Çalım puanı düşük oyuncunun dokunuşu biraz daha uzun, top ayağından daha çok uzaklaşır. */
const DRIB_DECEL = 9,
  DRIB_NEAR = 0.42;
function dribble(p, b, sp, dt) {
  const fx = p.fx,
    fy = p.fy;
  if (b.dribbler !== p) {
    b.dribbler = p;
    p.dva = 0;
    p.tch = 0;
    p.dfx = fx;
    p.dfy = fy;
  }
  p.tch -= dt;
  // Top, oyuncunun hızı artı son dokunuşun ileri hızıyla (p.dva) hareket eder.
  b.x += (p.vx + p.dfx * p.dva) * dt;
  b.y += (p.vy + p.dfy * p.dva) * dt;
  let rx = b.x - p.x,
    ry = b.y - p.y,
    along = rx * fx + ry * fy,
    side = -rx * fy + ry * fx;
  const still = sp < 1.2 && HY(p.dvx, p.dvy) < 1;
  // Ayak topu oyuncunun önüne çeker: yan sapma hızla kapanır. İyi top süren daha sıkı tutar.
  side *= Math.exp(-(p.strike ? 30 : still ? 12 : 6 + 5 * p.drb) * dt);
  if (p.strike) {
    // Vuruş için son adım: oyuncu topa yetişir, ayak değdiğinde top vuran ayağın önündedir.
    along += (0.55 - along) * -Math.expm1(-28 * dt);
    p.dva = 0;
  } else if (still) {
    // Dururken top tabanla ayağın önünde tutulur.
    along += (0.5 - along) * -Math.expm1(-12 * dt);
    p.dva = 0;
  } else {
    // Dokunulan top oyuncudan biraz uzaklaşır, yavaşlar ve oyuncu ona yetişir.
    p.dva -= DRIB_DECEL * dt;
    const step = Math.floor((p.ph + PI * 0.5) / PI),
      phase = (p.ph + PI * 0.5) / PI - step;
    if (p.tch <= 0 && along < 0.56 && p.dva < 0.4 && (phase < 0.4 || along < DRIB_NEAR)) {
      p.tch = 0.16;
      // Topun ne kadar açılacağı: koşu hızı ve çalım puanına bağlı (en fazla yaklaşık 0,95 m).
      const reach = (0.14 + 0.042 * Math.min(sp, 8)) * (1.25 - 0.45 * p.drb),
        err = gs() * (1 - p.drb) * 0.04;
      p.dva = Math.sqrt(2 * DRIB_DECEL * reach);
      side += err * 0.6;
      if (S.phase === 'live' && p === S.ctrl && sp > 2) SFX.play('touch', 0.17 + sp * 0.018, b.x);
    }
    // Top ayağın arkasına düşmez, oyuncudan da kopmaz.
    if (along < 0.3) {
      along = 0.3;
      p.dva = Math.max(p.dva, 0);
    } else if (along > 1.1) {
      along = 1.1;
      p.dva = Math.min(p.dva, 0);
    }
  }
  p.dfx = fx;
  p.dfy = fy;
  b.x = p.x + fx * along - fy * side;
  b.y = p.y + fy * along + fx * side;
}
/* Kaleci topu elinde mi tutuyor? Ceza alanında evet; kale vuruşunda top yerdedir, ayakla vurulur (2026-12-15). */
function gkHands(p) {
  return p.gk && inBox(p.t, p.x, p.y) && !(S.phase === 'restart' && S.rest && S.rest.type === 'aut' && S.rest.p === p);
}
function possess(dt) {
  const b = S.ball;
  if (b.owner) {
    const p = b.owner,
      sp = HY(p.vx, p.vy),
      hands = gkHands(p),
      // taç atan oyuncu topu iki eliyle başının üstünde tutar
      held = S.phase === 'restart' && S.rest.type === 'tac' && S.rest.p === p;
    if (held || hands) {
      b.x = p.x + p.fx * (held ? 0 : 0.38);
      b.y = p.y + p.fy * (held ? 0 : 0.38);
      b.dribbler = null;
    } else if (!moveBall(p, b, dt)) dribble(p, b, sp, dt);
    // Göğüsle alınan top bir anda yere ışınlanmaz, hızla ayağa iner.
    const mz = moveZ(p);
    b.z = held ? 2.2 * (p.tall || 1) : hands ? 0.95 : mz != null ? mz : Math.max(0, b.z - dt * 7);
    b.vx = b.dribbler === p ? p.vx + p.dfx * p.dva : p.vx;
    b.vy = b.dribbler === p ? p.vy + p.dfy * p.dva : p.vy;
    b.vz = 0;
    b.rot += HY(b.vx, b.vy) * dt * 2.5;
    // topla birlikte çizgiyi geçti: top tamamen dışarıdaysa oyun durur (kaleye sürülürse gol)
    if (S.phase === 'live' && !hands && (b.x < -BR || b.x > FW + BR || b.y < -BR || b.y > FH + BR)) {
      ballOutOwned(p);
      return;
    }
    if (S.phase !== 'live' || p.dash > 0 || hands) return;
    for (const q of other(p.t).pl) {
      if (q.stun > 0 || q.slide > 0 || q.rec > 0 || q.dash > 0 || q.tcd > 0 || q.lunge > 0) continue;
      // Kaleci yalnızca kendi ceza alanında forvetin ayağından topu alabilir.
      const kp = q.gk;
      if (kp && !inBox(q.t, q.x, q.y)) continue;
      // Bilgisayarın oyuncuları topu görünür bir hamleyle alır (ayak uzatma ya da kayma; ai.js aiTackle).
      // Hücumcu onların gövdesine koşarak çarparsa yine topu kaptırabilir. Yakında durmak tek başına topu almaz.
      const userP = q.t.human && !S.demo && q === S.ctrl;
      // Çalıma kanıp ters ayakta kalan savunmacı çarpışmada topu alamaz (ai.js aiTackle, p.wrongT).
      if (!userP && q.wrongT > 0) continue;
      if (!kp && !userP && (HY(q.x - p.x, q.y - p.y) > 0.95 || sp < 2.5)) continue;
      if (HY(q.x - b.x, q.y - b.y) < (kp ? 1.3 : 1.05) || HY(q.x - p.x, q.y - p.y) < 0.95) {
        const cpu = !q.t.human || S.demo;
        q.tcd = cpu ? (S.demo ? 0.9 : S.D.cd) : 0.55;
        // Kaleci forvetin ayağına atıldığında topu daha sık alır (2026-12-15: 0,3'ten 0,4'e).
        let ch = kp
          ? 0.4 + (q.ref - 0.6) * 0.5 - p.drb * 0.15 + (cpuT(q.t) ? S.D.gk : 0)
          : 0.28 +
            (q.def - p.drb) * 0.45 +
            ((q.str || 1) - (p.str || 1)) * 0.3 +
            (cpuT(q.t) ? S.D.tack : 0);
        if (q.t.human && !S.demo && q !== S.ctrl) ch -= 0.08;
        // Rulette gövdeyle korunan top zor alınır.
        if (p.shield) ch *= 0.35;
        ch = CL(ch, 0.06, 0.7);
        if (Math.random() < ch) {
          steal(q, p);
          return;
        }
      }
    }
    return;
  }
  b.dribbler = null;
  if (S.phase !== 'live') return;
  const sp = HY(b.vx, b.vy);
  if (b.path) {
    const q = b.intended;
    if (q && b.path.u > 0.7 && HY(q.x - b.x, q.y - b.y) < 1.4 && b.z < 2.4) {
      take(q);
      for (let i = 0; i < 14; i++) spark(q.x, q.y, 1, '#3fe0ff');
    }
    return;
  }
  let cand = null,
    cd = 1e9,
    hd = null,
    air = null,
    airD = 1e9,
    bumped = false;
  const bx0 = b.px != null ? b.px : b.x,
    by0 = b.py != null ? b.py : b.y;
  if (S.wall && S.wallT != null && S.time - S.wallT < 1.2 && !b.wallHit) {
    for (const q of S.wall.pl) {
      // zıplayan oyuncunun kafası ve omuzları en fazla bu yüksekliğe çıkar
      const top = 1.75 * (q.tall || 1) + (q.hop > 0 ? Math.sin((q.hop / 0.55) * PI) * 0.5 : 0);
      if (segD(q.x, q.y, bx0, by0, b.x, b.y) < 0.5 && b.z < top) {
        b.wallHit = true;
        const sp0 = HY(b.vx, b.vy),
          a = Math.atan2(b.vy, b.vx) + PI + R(-1.1, 1.1);
        b.vx = Math.cos(a) * sp0 * R(0.18, 0.35);
        b.vy = Math.sin(a) * sp0 * R(0.18, 0.35);
        b.vz = R(1, 4);
        b.ts = 0;
        b.spin = 0;
        b.last = q;
        b.shotBy = null;
        b.intended = null;
        b.special = null;
        q.noPick = 0.3;
        SFX.play('touch', 0.9, b.x);
        SFX.cheer(0.3);
        toast('Barajdan döndü!');
        return;
      }
    }
  }
  for (const t of S.T)
    for (const p of t.pl) {
      // Takımın kendi şutu arkadaşlarına çarpmaz, onların arasından kaleye gider.
      if (b.shotBy === t && !p.gk && sp > 7) continue;
      if (p.noPick > 0 || p.stun > 0 || p.slide > 0 || p.rec > 0) {
        if (!bumped) bumped = bodyHit(p, bx0, by0);
        continue;
      }
      const gkb = p.gk && inBox(t, p.x, p.y);
      if (b.special === 'roket' && !gkb) continue;
      if (b.relT < 0.2 && b.last && b.last.t !== t) continue;
      const d = segD(p.x, p.y, bx0, by0, b.x, b.y),
        tl = p.tall || 1,
        // Yavaş gelen top göğüs ve uylukla kontrol edilir; yalnızca hızlı top ayak yüksekliğinde alınır.
        ctl = p === b.intended ? 2.3 : sp < 14 ? (b.passTeam && b.passTeam !== t ? 1.15 : 1.6) : 0.95,
        reach = gkb ? (p.dive > 0 ? 2.25 : 1.6) * (0.55 + 0.45 * tl) : p === b.intended ? 1.2 : 0.95,
        zmax = gkb ? 2.75 * (0.7 + 0.3 * tl) : ctl * (0.8 + 0.2 * tl);
      if (d < reach && b.z < zmax && d < cd) {
        cand = p;
        cd = d;
      }
      // Havada vuruş sırası (specials.js airQ): kullanıcı S ya da D'ye bastıysa ya da kesme ortayı bilgisayar karşılıyorsa
      // top gelince kafa ya da vole vurulur. Bu, topu kontrol etmekten önce gelir.
      if (p.airQ && !gkb && d < 1.1 && d < airD) {
        if (S.time > p.airQ.until) p.airQ = null;
        else {
          const k = airKind(p, b);
          if (k) {
            air = { p, k };
            airD = d;
          }
        }
      }
      // Kafa: oyuncu yeni kafa vurmamış olmalı, top yükselmiyor olmalı ve aynı takım üst üste kafa yapmamalı.
      const hdOk =
        p.head <= 0 &&
        b.vz < 2.5 &&
        !(b.hdTeam === t && S.time - (b.hdT || -9) < 0.9) &&
        (b.hdN || 0) < 3;
      // Havadan pası bekleyen oyuncu rakip ceza sahası dışında kafa vurmaz, topun inmesini bekleyip göğsüyle alır.
      const waitDrop = p === b.intended && b.passTeam === t && !inBox(other(t), p.x, p.y);
      if (
        !gkb &&
        !b.special &&
        !waitDrop &&
        hdOk &&
        b.z > zmax &&
        b.z < 2.7 * tl + (p.ai.hdr ? 0.25 : 0) &&
        d < 1 &&
        !hd
      )
        hd = p;
    }
  // Kaleci daha yakınsa önce o alır; yoksa havada vuruş yapılır.
  if (air && !(cand && cand.gk && cd < airD)) {
    airHit(air.p, air.k);
    return;
  }
  if (cand) {
    const p = cand,
      gkb = p.gk && inBox(p.t, p.x, p.y);
    // Ver-kaç: alıcı topu kontrol etmeden ilk dokunuşta koşanın önüne geri verir (specials.js).
    if (b.v2 && p === b.intended && p.t === b.v2.by.t && !p.gk && S.time - b.v2.at < 3) {
      verkacReturn(p);
      return;
    }
    if (gkb && sp > 9 && b.last && b.last.t !== p.t && !b.gkTried) {
      gkSave(p, sp);
      return;
    }
    if (!gkb && p !== b.intended && sp > 10 && b.last && b.last.t !== p.t) {
      const r = Math.random();
      if (r > 0.4) {
        p.noPick = 0.3;
        if (r < 0.7) {
          const a = Math.atan2(b.vy, b.vx) + R(-0.9, 0.9),
            s = sp * 0.45;
          b.vx = Math.cos(a) * s;
          b.vy = Math.sin(a) * s;
          b.vz = R(0.5, 3);
          b.ts = 0;
          b.last = p;
          b.special = null;
          b.shotBy = null;
          b.intended = null;
          b.passTeam = null;
          SFX.play('touch', 0.55, b.x);
        }
        return;
      }
    }
    if (!gkb && heavyTouch(p)) return;
    const gkc = gkb && b.z > 0.4;
    take(p);
    SFX.play(gkc ? 'catch' : 'trap', CL(sp / 18, 0.25, 0.9), b.x);
    return;
  }
  if (hd) header(hd);
}
/* İlk dokunuş: hızlı, yüksekten ya da arkadan gelen top kontrol edilmesi zor bir toptur.
   Kontrol kaçarsa top ayaktan seker ve oyuncunun 1-3 m önüne ya da yanına gider; oyuncu peşinden koşar. */
function heavyTouch(p) {
  const b = S.ball;
  if (b.last === p && b.relT < 0.3) return false;
  const rx = b.vx - p.vx,
    ry = b.vy - p.vy,
    rel = HY(rx, ry);
  if (rel < 8) return false;
  // 1: top yüzüne doğru geliyor, -1: arkasından geliyor
  const front = -(rx * p.fx + ry * p.fy) / rel;
  // Arkadaşın pası alıcının ayağına göre ayarlanmıştır: yalnızca çok sert ya da yüksek gelirse kaçar (2026-12-15).
  // Eskiden pasların %15'inde ilk dokunuş kaçıyordu.
  const mine = p === b.intended && b.passTeam === p.t;
  let bad = mine
    ? (rel - 15) / 30 + Math.max(0, b.z - 0.6) * 0.1 - (p.drb - 0.5) * 0.3
    : (rel - 10.5) / 22 + Math.max(0, b.z - 0.3) * 0.18 + (1 - front) * 0.05 - (p.drb - 0.5) * 0.4;
  if (p.t.human && !S.demo) bad -= 0.05;
  bad = CL(bad, 0, mine ? 0.12 : 0.35);
  if (Math.random() >= bad) return false;
  const a = Math.atan2(ry, rx) + R(-0.8, 0.8),
    k = R(0.18, 0.34) * rel * (mine ? 0.6 : 1);
  b.vx = p.vx * 0.85 + Math.cos(a) * k;
  b.vy = p.vy * 0.85 + Math.sin(a) * k;
  b.vz = b.z > 0.3 ? R(0.8, 2.2) : R(0, 0.8);
  b.ts = 0;
  b.spin = 0;
  b.last = p;
  b.intended = p;
  b.special = null;
  b.shotBy = null;
  p.noPick = 0.2;
  SFX.play('touch', CL(rel / 20, 0.3, 0.8), b.x);
  return true;
}
function ballOutOwned(p) {
  const b = S.ball;
  b.owner = null;
  b.last = p;
  b.relT = 1;
  b.vx = p.vx * 0.4;
  b.vy = p.vy * 0.4;
  p.noPick = 0.6;
  p.charge = 0;
  p.pch = 0;
  const gx = b.x < -BR ? 0 : b.x > FW + BR ? FW : null;
  if (gx !== null && b.y > GY1 && b.y < GY2) {
    b.inNet = gx;
    goalScored(S.T.find((t) => oppGoalX(t) === gx));
    return;
  }
  if (gx !== null) outOfPlay('goal', gx);
  else outOfPlay('side');
}
function segD(x, y, x0, y0, x1, y1) {
  const dx = x1 - x0,
    dy = y1 - y0,
    L = dx * dx + dy * dy;
  const u = L > 1e-9 ? CL(((x - x0) * dx + (y - y0) * dy) / L, 0, 1) : 1;
  return HY(x0 + dx * u - x, y0 + dy * u - y);
}
/* topu alamayan (sersemlemiş, yeni topu kaçırmış) oyuncunun gövdesine çarpan top seker */
function bodyHit(p, x0, y0) {
  const b = S.ball;
  // Kayan ayağın sürüklediği top (slideDrag) gövdelere çarpmaz.
  if (b.special || b.path || b.z > 1.4 || p.gk || p.slide > 0 || (b.last === p && b.relT < 0.3) || b.last?.dragT > 0)
    return false;
  if (segD(p.x, p.y, x0, y0, b.x, b.y) > 0.42 * Math.sqrt(p.str || 1)) return false;
  let nx = b.x - p.x,
    ny = b.y - p.y;
  const nl = HY(nx, ny) || 1;
  nx /= nl;
  ny /= nl;
  const vn = b.vx * nx + b.vy * ny;
  if (vn >= -1) return false;
  b.vx -= 1.35 * vn * nx;
  b.vy -= 1.35 * vn * ny;
  b.x = p.x + nx * 0.44;
  b.y = p.y + ny * 0.44;
  b.last = p;
  b.intended = null;
  b.passTeam = null;
  SFX.play('touch', CL(-vn / 16, 0.15, 0.7), b.x);
  return true;
}
