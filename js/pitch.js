'use strict';
/* ---------- çizim ---------- */
let OX = 0,
  OY = 0;
const SX = (x) => OX + x * cam.ppm,
  SY = (y, z = 0) => OY + y * cam.ppm * TILT - z * cam.ppm;
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function circ(x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, PI * 2);
}
// Kamera yayının konum ve hızını birlikte çöz. Pas kesilince hız bir karede ters dönmez.
function followAxis(axis, velocity, target, dt) {
  const rate = 9;
  const delta = cam[axis] - target;
  const slope = cam[velocity] + rate * delta;
  const decay = Math.exp(-rate * dt);
  cam[axis] = target + (delta + slope * dt) * decay;
  cam[velocity] = (cam[velocity] - rate * slope * dt) * decay;
}

function cameraScale() {
  const base = CL(Math.min(W / 48, H / (34 * TILT)), 12, 52);
  return base * ([0.82, 1, 1.2][CFG.zoom] || 1);
}

function updCam(rdt) {
  if (S.paused || !rdt) return;
  const b = S.ball,
    carrier = b.owner || b;
  const goal = S.phase === 'goal';
  // Kamera koşu yönünü yumuşatarak öne bakar: oyuncu dönünce kadraj sarsılmaz, yavaşça kayar.
  const lk = -Math.expm1(-(b.owner ? 2.2 : 5) * rdt);
  cam.lvx = (cam.lvx || 0) + (carrier.vx - (cam.lvx || 0)) * lk;
  cam.lvy = (cam.lvy || 0) + (carrier.vy - (cam.lvy || 0)) * lk;
  const lead = goal ? 0 : Math.min(0.23, 4 / Math.max(1, HY(cam.lvx, cam.lvy)));
  const target = cameraScale() * (goal ? 1.1 : 1);
  if (S.intro && S.time < 1.8 && S.phase === 'restart') {
    const u = CL((S.time - 0.45) / 1.35, 0, 1);
    cam.ppm = LE(openingScale(), target, u * u * (3 - 2 * u));
    cam.x = FW / 2;
    cam.y = FH / 2 - 1.25;
    return;
  }
  S.intro = false;
  cam.ppm += (target - cam.ppm) * -Math.expm1(-3.5 * rdt);
  const vw = W / cam.ppm,
    vh = H / (cam.ppm * TILT);
  const x0 = -10 + vw / 2,
    x1 = FW + 10 - vw / 2;
  const y0 = -13 + vh / 2,
    y1 = FH + 5.5 - vh / 2;
  // Top sürülürken top ayakta gidip gelir; kamera topu değil top süreni izler.
  const ballPt = b.owner && !goal ? b.owner : b;
  const focus=S.solo&&!goal?S.ctrl:ballPt;
  const tx = focus.x + CL(ballPt.x-focus.x,-vw*.32,vw*.32)*.75 + cam.lvx * lead;
  const ty = focus.y + CL(ballPt.y-focus.y,-vh*.32,vh*.32)*.75 + cam.lvy * lead - 1.25 - Math.min(2, b.z * 0.4);
  followAxis('x', 'vx', x0 > x1 ? FW / 2 : CL(tx, x0, x1), rdt);
  followAxis('y', 'vy', y0 > y1 ? (y0 + y1) / 2 : CL(ty, y0, y1), rdt);
  // Dar ekranlarda uzun vuruşlarda bile topu kadrajda tut.
  cam.x = CL(cam.x, focus.x - vw * 0.38, focus.x + vw * 0.38);
  cam.y = CL(cam.y, focus.y - vh * 0.38, focus.y + vh * 0.38);
}
function setWorld() {
  ctx.setTransform(DPR * cam.ppm, 0, 0, DPR * cam.ppm * TILT, DPR * OX, DPR * OY);
}
function setScreen() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}

function drawPitch() {
  setWorld();
  const th = S.th,
    crowd = th.bg === 'crowd';
  const cel = crowd && S.phase === 'goal' ? Math.abs(Math.sin(S.time * 14)) * 0.35 : 0;
  ctx.fillStyle = '#16241c';
  ctx.fillRect(-60, -60, FW + 120, FH + 120);
  const exc =
    crowd && (S.phase === 'goal' || (S.phase === 'live' && S.ball.shotBy)) && Math.sin(S.time * 9) > 0;
  ctx.save();
  ctx.translate(0, -cel);
  ctx.fillStyle = exc ? BGP.crowd2 : BGP[th.bg];
  ctx.fillRect(-60, -60, FW + 120, 55.4);
  ctx.fillRect(-60, FH + 5.6, FW + 120, 40);
  ctx.fillRect(-60, -6, 48, FH + 12);
  ctx.fillRect(FW + 12, -6, 48, FH + 12);
  ctx.restore();
  if (crowd) {
    // tribün yapısı: ön beton duvar, çatı gölgesi, kale arkası tribün duvarları
    ctx.fillStyle = '#59636c';
    ctx.fillRect(-60, -6.2, FW + 120, 0.8);
    ctx.fillRect(-60, FH + 5.4, FW + 120, 0.8);
    ctx.fillRect(-12.6, -6, 0.8, FH + 12);
    ctx.fillRect(FW + 11.8, -6, 0.8, FH + 12);
    ctx.fillStyle = 'rgba(255,255,255,.18)';
    ctx.fillRect(-60, -6.2, FW + 120, 0.15);
    ctx.fillRect(-60, FH + 5.4, FW + 120, 0.15);
    const gr = ctx.createLinearGradient(0, -60, 0, -6);
    gr.addColorStop(0, 'rgba(5,10,8,.85)');
    gr.addColorStop(0.55, 'rgba(5,10,8,.25)');
    gr.addColorStop(1, 'rgba(5,10,8,0)');
    ctx.fillStyle = gr;
    ctx.fillRect(-60, -60, FW + 120, 54);
    for (const s of [0, 1]) {
      const g2 = ctx.createLinearGradient(s ? FW + 60 : -60, 0, s ? FW + 12 : -12, 0);
      g2.addColorStop(0, 'rgba(5,10,8,.7)');
      g2.addColorStop(1, 'rgba(5,10,8,0)');
      ctx.fillStyle = g2;
      ctx.fillRect(s ? FW + 12 : -60, -6, 48, FH + 12);
    }
    arenaBowl(th);
  } else if (th.bg === 'city') {
    const gr = ctx.createLinearGradient(0, -30, 0, -5);
    gr.addColorStop(0, 'rgba(10,18,14,.7)');
    gr.addColorStop(1, 'rgba(10,18,14,0)');
    ctx.fillStyle = gr;
    ctx.fillRect(-60, -60, FW + 120, 55);
    // mahalle: üst kenarda küçük metal tribün
    ctx.fillStyle = '#8b949b';
    ctx.fillRect(8, -11.4, FW - 16, 5.6);
    ctx.save();
    ctx.beginPath();
    ctx.rect(8, -11.2, FW - 16, 5.2);
    ctx.clip();
    ctx.fillStyle = BGP.crowd;
    ctx.globalAlpha = 0.9;
    ctx.fillRect(8, -11.2, FW - 16, 5.2);
    ctx.restore();
    ctx.fillStyle = '#c5ccd1';
    for (let y = -11.2; y < -6; y += 1.3) ctx.fillRect(8, y, FW - 16, 0.12);
    for (let x = 8; x <= FW - 8; x += 8) ctx.fillRect(x, -11.4, 0.2, 5.6);
  }
  if (th.bg === 'sea') {
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    for (let i = 0; i < 14; i++) {
      const x = -60 + i * 14 + Math.sin(S.time * 0.8 + i) * 1.2;
      ctx.fillRect(x, -6.4 + Math.sin(S.time * 1.3 + i * 0.7) * 0.25, 10, 0.35);
    }
  }
  ctx.fillStyle = th.apron;
  ctx.fillRect(-10, -5.2, FW + 20, FH + 10.6);
  // çim biçme desenleri: her maçta temanın desenlerinden biri seçilir
  if (!th.sand && th.bg !== 'pines') {
    if (!S.mow) S.mow = pick(th.mows || ['stripe']);
    const mw = S.mow,
      g0 = th.g[0],
      g1 = th.g[1];
    ctx.fillStyle = g0;
    ctx.fillRect(-4, -3, FW + 8, FH + 6);
    ctx.save();
    ctx.beginPath();
    ctx.rect(-4, -3, FW + 8, FH + 6);
    ctx.clip();
    ctx.fillStyle = g1;
    if (mw === 'stripe') {
      for (let i = -1; i < 17; i += 2) ctx.fillRect((i * FW) / 16, -3, FW / 16, FH + 6);
    } else if (mw === 'wide') {
      for (let i = -1; i < 9; i += 2) ctx.fillRect((i * FW) / 8, -3, FW / 8, FH + 6);
    } else if (mw === 'check') {
      for (let i = -1; i < 17; i += 2) ctx.fillRect((i * FW) / 16, -3, FW / 16, FH + 6);
      ctx.fillStyle = 'rgba(255,255,230,.055)';
      for (let j = 0; j < 10; j += 2) ctx.fillRect(-4, (j * FH) / 10, FW + 8, FH / 10);
    } else if (mw === 'diag') {
      for (let i = -12; i < 24; i += 2) {
        const w = 6;
        ctx.beginPath();
        ctx.moveTo(i * w, -3);
        ctx.lineTo(i * w + w, -3);
        ctx.lineTo(i * w + w - FH * 0.9, FH + 3);
        ctx.lineTo(i * w - FH * 0.9, FH + 3);
        ctx.fill();
      }
    } else if (mw === 'ring') {
      for (let r = 64; r > 0; r -= 4) {
        ctx.fillStyle = (r / 4) % 2 ? g1 : g0;
        circ(FW / 2, FH / 2, r);
        ctx.fill();
      }
    }
    ctx.restore();
  } else {
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = th.g[i % 2];
      ctx.fillRect((i * FW) / 16, 0, FW / 16, FH);
    }
  }
  ctx.save();
  ctx.globalAlpha = th.sand ? 0.8 : 0.38;
  ctx.fillStyle = th.sand ? sandP : grassP;
  ctx.fillRect(-10, -5.2, FW + 20, FH + 10.6);
  ctx.restore();
  if (!th.sand) {
    // ışık: sahanın ortası biraz parlak, kenarlar hafif gölgeli
    const lg = ctx.createRadialGradient(FW / 2, FH / 2, 4, FW / 2, FH / 2, 62);
    lg.addColorStop(0, 'rgba(255,255,210,.07)');
    lg.addColorStop(1, 'rgba(0,20,0,.1)');
    ctx.fillStyle = lg;
    ctx.fillRect(-10, -5.2, FW + 20, FH + 10.6);
    // kale ağızlarında ve orta noktada hafif aşınma
    if (!th.worn) {
      ctx.fillStyle = 'rgba(120,100,60,.12)';
      for (const [x, y, a, b] of [
        [2.5, FH / 2, 2.6, 4],
        [FW - 2.5, FH / 2, 2.6, 4],
        [10.5, FH / 2, 1, 1],
        [FW - 10.5, FH / 2, 1, 1],
      ]) {
        ctx.beginPath();
        ctx.ellipse(x, y, a, b, 0, 0, PI * 2);
        ctx.fill();
      }
    }
  }
  if (th.worn) {
    ctx.fillStyle = 'rgba(125,95,55,.38)';
    for (const [x, y, a, b] of [
      [4.5, FH / 2, 4.5, 7],
      [FW - 4.5, FH / 2, 4.5, 7],
      [FW / 2, FH / 2, 5, 3.5],
      [11, FH / 2, 2, 2],
      [FW - 11, FH / 2, 2, 2],
    ]) {
      ctx.beginPath();
      ctx.ellipse(x, y, a, b, 0, 0, PI * 2);
      ctx.fill();
    }
  }
  if (th.weather === 'rain') {
    ctx.fillStyle = 'rgba(180,210,255,.07)';
    for (const [x, y] of [
      [20, 14],
      [70, 44],
      [48, 22],
      [30, 48],
      [78, 12],
    ]) {
      ctx.beginPath();
      ctx.ellipse(x, y, 5, 2.5, 0, 0, PI * 2);
      ctx.fill();
    }
  }
  ctx.strokeStyle = th.line;
  ctx.lineWidth = 0.14;
  ctx.strokeRect(0, 0, FW, FH);
  ctx.beginPath();
  ctx.moveTo(FW / 2, 0);
  ctx.lineTo(FW / 2, FH);
  ctx.stroke();
  circ(FW / 2, FH / 2, CIRC_R);
  ctx.stroke();
  ctx.fillStyle = th.line;
  circ(FW / 2, FH / 2, 0.28);
  ctx.fill();
  for (const s of [0, 1]) {
    const x = s ? FW : 0,
      d = s ? -1 : 1;
    ctx.strokeRect(s ? FW - BOXD : 0, FH / 2 - BOXW / 2, BOXD, BOXW);
    ctx.strokeRect(s ? FW - SIXD : 0, FH / 2 - SIXW / 2, SIXD, SIXW);
    circ(x + d * PENALTY, FH / 2, 0.25);
    ctx.fill();
    ctx.beginPath();
    const a=Math.acos((BOXD-PENALTY)/CIRC_R);
    ctx.arc(x+d*PENALTY,FH/2,CIRC_R,(s?PI:0)-a,(s?PI:0)+a);
    ctx.stroke();
    for (const y of [0, FH]) {
      ctx.beginPath();
      ctx.arc(
        x,
        y,
        1,
        s ? (y ? PI : PI / 2) : y ? -PI / 2 : 0,
        s ? (y ? PI * 1.5 : PI) : y ? 0 : PI / 2,
      );
      ctx.stroke();
    }
  }
}
const ADS = ['VOLLEY', 'ROKET ŞUT', 'SÜPER LİG', 'SİHİRLİ PAS', 'GOL GOL GOL', 'HAYALET ÇALIM'];
const ADC = [
  ['#ffd23f', '#1b1400'],
  ['#e63946', '#ffffff'],
  ['#1f7ae0', '#ffffff'],
  ['#0e2a1a', '#7bd88f'],
  ['#ff8a1f', '#1b1400'],
  ['#2b2d42', '#c792ff'],
];
function drawBoard(y) {
  const h = 1;
  for (let i = 0; i < 10; i++) {
    const x0 = -8 + i * 11.2,
      x1 = x0 + 11.2,
      l = SX(x0),
      r = SX(x1);
    if (r < 0 || l > W) continue;
    const t = SY(y, h),
      bt = SY(y, 0),
      c = ADC[i % 6];
    ctx.fillStyle = c[0];
    ctx.fillRect(l, t, r - l + 1, bt - t);
    ctx.fillStyle = 'rgba(255,255,255,.18)';
    ctx.fillRect(l, t, r - l + 1, (bt - t) * 0.18);
    ctx.fillStyle = c[1];
    ctx.font = `${Math.round((bt - t) * 0.62)}px "Lilita One",Impact,sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(trText(ADS[i % 6]), (l + r) / 2, (t + bt) / 2 + 1);
  }
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.fillRect(SX(-8), SY(y, 0), SX(FW + 8) - SX(-8), 3);
}
/* kale arkası reklam panoları: arkaya yatık durur ki üstten bakışta okunabilsin */
function drawEndBoards() {
  if (S.th.wall !== 'ads') return;
  const u = cam.ppm;
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -7.2 : FW + 7.2,
      x1 = x0 + s * 0.9,
      n = 8,
      L = (FH + 9) / n;
    for (let i = 0; i < n; i++) {
      const y0 = -4.6 + i * L,
        y1 = y0 + L,
        c = ADC[(i + (s > 0 ? 3 : 0)) % 6];
      const a = P3(x0, y0, 0),
        b = P3(x0, y1, 0),
        cc = P3(x1, y1, 1.05),
        d = P3(x1, y0, 1.05);
      if (Math.max(a[0], d[0]) < -20 || Math.min(a[0], d[0]) > W + 20) continue;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.lineTo(cc[0], cc[1]);
      ctx.lineTo(d[0], d[1]);
      ctx.closePath();
      ctx.fillStyle = c[0];
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.35)';
      ctx.lineWidth = 1;
      ctx.stroke();
      const mx = (a[0] + cc[0]) / 2,
        my = (a[1] + cc[1]) / 2,
        hgt = Math.abs(b[1] - a[1]);
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate((-s * PI) / 2);
      ctx.fillStyle = c[1];
      ctx.font = `${Math.round(Math.min(u * 0.62, hgt * 0.16))}px "Lilita One",Impact,sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(trText(ADS[(i + (s > 0 ? 3 : 0)) % 6]), 0, 1);
      ctx.restore();
    }
  }
}
/* köşe bayrakları */
function drawFlag(x, y) {
  const u = cam.ppm,
    b = P3(x, y, 0),
    t = P3(x, y, 1.6);
  if (b[0] < -40 || b[0] > W + 40 || b[1] < -60 || b[1] > H + 40) return;
  ctx.fillStyle = 'rgba(0,0,0,.25)';
  ctx.beginPath();
  ctx.ellipse(b[0] + u * 0.15, b[1], u * 0.18, u * 0.07, 0, 0, PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f4f4f4';
  ctx.lineWidth = Math.max(1.5, u * 0.06);
  ctx.beginPath();
  ctx.moveTo(b[0], b[1]);
  ctx.lineTo(t[0], t[1]);
  ctx.stroke();
  const w = Math.sin(S.time * 5 + x + y) * 0.25,
    fx = x < FW / 2 ? 1 : -1;
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  ctx.moveTo(t[0], t[1]);
  ctx.quadraticCurveTo(
    t[0] + fx * u * 0.3,
    t[1] + u * (0.08 + w * 0.2),
    t[0] + fx * u * 0.6,
    t[1] + u * (0.12 + w * 0.3),
  );
  ctx.lineTo(t[0] + fx * u * 0.55, t[1] + u * (0.48 + w * 0.3));
  ctx.quadraticCurveTo(t[0] + fx * u * 0.28, t[1] + u * (0.42 + w * 0.2), t[0], t[1] + u * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e63946';
  ctx.fillRect(t[0] + (fx > 0 ? 0 : -u * 0.2), t[1] + u * 0.15, u * 0.2, u * 0.12);
}
function drawWall(y) {
  const w = S.th.wall,
    u = cam.ppm;
  if (w === 'ads') return drawBoard(y);
  const l = Math.max(-10, SX(-8)),
    r = Math.min(W + 10, SX(FW + 8));
  if (w === 'fence') {
    const t = SY(y, 2.3),
      bt = SY(y, 0);
    ctx.fillStyle = 'rgba(210,220,225,.1)';
    ctx.fillRect(l, t, r - l, bt - t);
    ctx.save();
    ctx.beginPath();
    ctx.rect(l, t, r - l, bt - t);
    ctx.clip();
    ctx.strokeStyle = 'rgba(225,230,235,.38)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    const h = bt - t,
      st = Math.max(6, u * 0.3),
      o = SX(0) % st;
    for (let x = l - h + o - st; x < r + st; x += st) {
      ctx.moveTo(x, bt);
      ctx.lineTo(x + h, t);
      ctx.moveTo(x, t);
      ctx.lineTo(x + h, bt);
    }
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#7b858c';
    for (let x = -8; x <= FW + 8; x += 6) {
      const sx = SX(x);
      if (sx < -10 || sx > W + 10) continue;
      ctx.fillRect(sx - u * 0.06, t, u * 0.12, bt - t);
    }
    ctx.fillRect(l, t, r - l, Math.max(2, u * 0.08));
  } else if (w === 'rope') {
    ctx.strokeStyle = '#1d7fd8';
    ctx.lineWidth = Math.max(2, u * 0.07);
    ctx.beginPath();
    ctx.moveTo(l, SY(y, 0.85));
    ctx.lineTo(r, SY(y, 0.85));
    ctx.stroke();
    for (let x = -8; x <= FW + 8; x += 5) {
      const sx = SX(x);
      if (sx < -10 || sx > W + 10) continue;
      ctx.fillStyle = '#f4f4f4';
      ctx.fillRect(sx - u * 0.07, SY(y, 1), u * 0.14, u * 1);
      ctx.fillStyle = '#e63946';
      ctx.fillRect(sx - u * 0.07, SY(y, 1), u * 0.14, u * 0.2);
    }
  }
}
const LAMPS = [
  [-7, -6],
  [FW / 3, -6.5],
  [(FW * 2) / 3, -6.5],
  [FW + 7, -6],
  [-7, FH + 6],
  [FW + 7, FH + 6],
];
function nightFx() {
  const u = cam.ppm;
  ctx.fillStyle = 'rgba(3,6,26,.32)';
  ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter';
  for (const [x, y] of [
    [FW * 0.25, FH * 0.5],
    [FW * 0.75, FH * 0.5],
  ]) {
    const sx = SX(x),
      sy = SY(y),
      r = u * 40,
      g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r);
    g.addColorStop(0, 'rgba(174,205,180,.14)');
    g.addColorStop(1, 'rgba(174,205,180,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  for (const [x, y] of LAMPS) {
    const sx = SX(x),
      sy = SY(y, 4);
    if (sx < -u * 30 || sx > W + u * 30 || sy < -u * 30 || sy > H + u * 30) continue;
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, u * 16);
    g.addColorStop(0, 'rgba(255,240,200,.55)');
    g.addColorStop(0.25, 'rgba(255,240,200,.16)');
    g.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = g;
    circ(sx, sy, u * 16);
    ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  for (const [x, y] of LAMPS) {
    const sx = SX(x),
      sy = SY(y, 4),
      by = SY(y, 0);
    if (sx < -60 || sx > W + 60 || sy < -60 || sy > H + 60) continue;
    ctx.fillStyle = '#2a2f36';
    ctx.fillRect(sx - u * 0.09, sy, u * 0.18, by - sy);
    ctx.fillStyle = '#3a414a';
    rr(sx - u * 1.1, sy - u * 0.7, u * 2.2, u * 0.9, u * 0.15);
    ctx.fill();
    ctx.fillStyle = '#fffbe8';
    ctx.shadowColor = '#fff3c4';
    ctx.shadowBlur = u * 0.8;
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 2; j++) {
        circ(sx - u * 0.75 + i * u * 0.5, sy - u * 0.47 + j * u * 0.42, u * 0.15);
        ctx.fill();
      }
    ctx.shadowBlur = 0;
  }
}
function weather(rdt) {
  const w = S.th.weather;
  if (!w) return;
  if (w === 'rain') {
    ctx.strokeStyle = 'rgba(195,215,255,.42)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (const d of S.wx) {
      d.y += d.s * rdt;
      d.x -= d.s * 0.18 * rdt;
      if (d.y > H + 20) {
        d.y = -30;
        d.x = Math.random() * (W + 200);
      }
      if (d.x < -30) d.x += W + 60;
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x + 3.2, d.y - 18);
    }
    ctx.stroke();
    if (Math.random() < 0.9) S.spl.push({ x: Math.random() * W, y: Math.random() * H, t: 0 });
    ctx.strokeStyle = 'rgba(210,225,255,.5)';
    ctx.lineWidth = 1;
    for (const s of S.spl) {
      s.t += rdt;
      ctx.globalAlpha = Math.max(0, 1 - s.t / 0.3);
      ctx.beginPath();
      if (s.t > 0) {
        ctx.ellipse(s.x, s.y, 2 + s.t * 22, 1 + s.t * 9, 0, 0, PI * 2);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    S.spl = S.spl.filter((s) => s.t < 0.3);
  } else {
    for (const d of S.wx) {
      d.y += d.s * rdt;
      d.x += Math.sin(S.time * 1.4 + d.ph) * 22 * rdt;
      if (d.y > H + 10) {
        d.y = -10;
        d.x = Math.random() * W;
      }
      if (d.x < -10) d.x += W + 20;
      if (d.x > W + 10) d.x -= W + 20;
      ctx.fillStyle = 'rgba(90,120,165,.3)';
      circ(d.x + 0.6, d.y + 0.8, d.r + 0.7);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.95)';
      circ(d.x, d.y, d.r);
      ctx.fill();
    }
  }
}
function P3(x, y, z) {
  return [SX(x), SY(y, z)];
}
function poly(pts, fill) {
  ctx.beginPath();
  pts.forEach((q, i) => {
    const s = P3(q[0], q[1], q[2]);
    i ? ctx.lineTo(s[0], s[1]) : ctx.moveTo(s[0], s[1]);
  });
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}
function seg3(a, b) {
  const s = P3(a[0], a[1], a[2]),
    e = P3(b[0], b[1], b[2]);
  ctx.moveTo(s[0], s[1]);
  ctx.lineTo(e[0], e[1]);
}
function postLine(a, b) {
  const u = cam.ppm;
  ctx.lineCap = 'round';
  ctx.beginPath();
  seg3(a, b);
  ctx.strokeStyle = 'rgba(0,0,0,.4)';
  ctx.lineWidth = u * 0.2;
  ctx.stroke();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = u * 0.13;
  ctx.stroke();
}
function netGrid(fn, n) {
  ctx.beginPath();
  for (let i = 0; i <= n; i++) fn(i / n);
  ctx.strokeStyle = 'rgba(255,255,255,.38)';
  ctx.lineWidth = 1;
  ctx.stroke();
}
function netSurface(side, bx, th) {
  const hit = S.netHits?.[side];
  const age = hit ? S.time - hit.at : 99;
  const stretch =
    age < 1.4 ? (side ? 1 : -1) * CL(hit.imp / 23, 0, 1) * Math.exp(-3.8 * age) * Math.sin(age * 19) : 0;
  function node(u, v) {
    const y = GY1 + u * GW,
      z = v * th;
    const bend = stretch
      ? stretch *
        Math.exp(-0.42 * (y - hit.y) ** 2 - 0.65 * (z - hit.z) ** 2) *
        Math.sin(PI * u) *
        Math.sin(PI * v)
      : 0;
    return [bx + bend, y, z];
  }
  netGrid((u) => {
    if (!stretch) return seg3(node(u, 0), node(u, 1));
    for (let j = 0; j < 6; j++) seg3(node(u, j / 6), node(u, (j + 1) / 6));
  }, 18);
  netGrid((v) => {
    if (!stretch) return seg3(node(0, v), node(1, v));
    for (let j = 0; j < 18; j++) seg3(node(j / 18, v), node((j + 1) / 18, v));
  }, 6);
}
function goalBack(side) {
  const gx = side ? FW : 0,
    s = side ? 1 : -1,
    wob = S.net[side] * Math.sin(S.time * 28) * 0.055,
    bx = gx + s * (NET + wob),
    th = GH * 0.8;
  poly(
    [
      [gx, GY1, 0],
      [bx, GY1, 0],
      [bx, GY2, 0],
      [gx, GY2, 0],
    ],
    'rgba(0,0,0,.18)',
  );
  poly(
    [
      [bx, GY1, 0],
      [bx, GY2, 0],
      [bx, GY2, th],
      [bx, GY1, th],
    ],
    'rgba(255,255,255,.08)',
  );
  netSurface(side, bx, th);
  poly(
    [
      [gx, GY1, 0],
      [gx, GY1, GH],
      [bx, GY1, th],
      [bx, GY1, 0],
    ],
    'rgba(255,255,255,.08)',
  );
  netGrid((u) => {
    seg3([LE(gx, bx, u), GY1, 0], [LE(gx, bx, u), GY1, LE(GH, th, u)]);
  }, 5);
  poly(
    [
      [gx, GY1, GH],
      [gx, GY2, GH],
      [bx, GY2, th],
      [bx, GY1, th],
    ],
    'rgba(255,255,255,.1)',
  );
  netGrid((u) => {
    seg3([gx, GY1 + u * GW, GH], [bx, GY1 + u * GW, th]);
  }, 18);
  postLine([gx, GY1, 0], [gx, GY1, GH]);
}
function goalFront(side) {
  const gx = side ? FW : 0,
    s = side ? 1 : -1,
    wob = S.net[side] * Math.sin(S.time * 28) * 0.055,
    bx = gx + s * (NET + wob),
    th = GH * 0.8;
  poly(
    [
      [gx, GY2, 0],
      [gx, GY2, GH],
      [bx, GY2, th],
      [bx, GY2, 0],
    ],
    'rgba(255,255,255,.08)',
  );
  netGrid((u) => {
    seg3([LE(gx, bx, u), GY2, 0], [LE(gx, bx, u), GY2, LE(GH, th, u)]);
  }, 5);
  postLine([gx, GY2, 0], [gx, GY2, GH]);
  postLine([gx, GY1, GH], [gx, GY2, GH]);
}
