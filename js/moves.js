'use strict';
/* ---------- çalım hareketleri (makas, rulet, ters köşe) ----------
   Her çalım aynı altyapıyı kullanır. Çalım başlarken oyuncunun yönü (f) ve çalımın tarafı (s: +1 ya da -1) kaydedilir.
   Çalımın zamanı u (0..1) ilerledikçe:
   - vel(u): oyuncunun hızı, oyuncunun yerel ekseninde [ileri, yan] (yan, s tarafına doğru), hız puanıyla çarpılır.
   - ball(u): topun ayağa göre yeri [ileri, yan] metre.
   - spin(u): gövdenin çalım başındaki yöne göre dönüşü (radyan, s yönünde). Yoksa gövde hız yönüne döner.
   - fake(u): savunmacıya gösterilen sahte hareket [ileri, yan] (bilgisayar savunmacısı buna göre kayar).
   - shield(u): top gövdeyle korunuyor mu (rakibin topu alma şansı düşer).
   - leg(u): animasyon için vuran ayağın hareketi (squad3d.js okur): { side: 1 sağ / -1 sol, lift, sweep }.
   Yeni çalım eklemek için MOVES içine aynı biçimde bir kayıt yazılır. */
const ease = (u) => u * u * (3 - 2 * u);
const win = (u, a, b) => CL((u - a) / (b - a), 0, 1);
const MOVES = {
  // Makas: ayak topun üstünden dışarı doğru döner, gövde s tarafına gider gibi yapar, sonra ters yöne patlar.
  makas: {
    ad: 'Makas',
    dur: 0.62,
    cd: 1.3,
    vel: (u) => (u < 0.55 ? [0.42, 0.22 * Math.sin(win(u, 0, 0.55) * PI)] : [0.6, -1.0 * ease(win(u, 0.55, 0.8))]),
    ball: (u) => [0.48 + 0.18 * win(u, 0.55, 1), -0.28 * ease(win(u, 0.55, 0.85))],
    fake: (u) => (u < 0.55 ? [0.2, 1.1 * Math.sin(win(u, 0.05, 0.55) * PI * 0.5)] : [0, 0]),
    shield: () => false,
    leg: (u) => ({ side: 1, lift: Math.sin(win(u, 0.05, 0.5) * PI), sweep: Math.sin(win(u, 0.05, 0.5) * PI * 2) }),
  },
  // Rulet: oyuncu topun üstünde tabanıyla 360° döner, gövdesini rakiple top arasına koyar ve s tarafına çıkar.
  rulet: {
    ad: 'Rulet',
    dur: 0.78,
    cd: 1.6,
    orbit: true,
    vel: (u) => [0.25 + 0.35 * win(u, 0.75, 1), 0.55 * Math.sin(u * PI) + 0.35 * win(u, 0.7, 1)],
    ball: (u) => [0.42, 0],
    spin: (u) => ease(win(u, 0.05, 0.9)) * PI * 2,
    fake: () => [0, 0],
    shield: (u) => u > 0.12 && u < 0.88,
    leg: (u) => ({ side: u < 0.5 ? 1 : -1, lift: 0.35 * Math.sin(win(u, 0.05, 0.9) * PI * 2), sweep: 0 }),
  },
  // Ters köşe: omuz ve kalça s tarafına düşer (sahte), top ayağın içiyle karşı tarafa çekilir, oyuncu çapraz çıkar.
  terskose: {
    ad: 'Ters köşe',
    dur: 0.46,
    cd: 1.1,
    vel: (u) => (u < 0.4 ? [0.5, 0.4 * Math.sin(win(u, 0, 0.4) * PI)] : [0.75, -0.85 * ease(win(u, 0.4, 0.7))]),
    ball: (u) => [0.5 + 0.12 * win(u, 0.45, 1), -0.32 * ease(win(u, 0.4, 0.75))],
    fake: (u) => (u < 0.42 ? [0.1, 1.3 * Math.sin(win(u, 0, 0.42) * PI * 0.5)] : [0, 0]),
    shield: () => false,
    leg: (u) => ({ side: -1, lift: 0.4 * Math.sin(win(u, 0.35, 0.75) * PI), sweep: -Math.sin(win(u, 0.35, 0.75) * PI) }),
  },
};
/* Çalımı başlat. side: +1/-1 (yoksa en yakın rakibin ters tarafı). Başarılıysa true döner. */
function startMove(p, id, side) {
  const M = MOVES[id],
    b = S.ball;
  if (!M || b.owner !== p || p.move || p.strike || p.gk || S.phase !== 'live') return false;
  if (S.time < (p.nextMove || 0) || p.stun > 0 || p.slide > 0 || p.rec > 0 || p.lunge > 0) return false;
  const fx = p.fx,
    fy = p.fy;
  if (!side) {
    // Rakibin olduğu tarafa sahte yapılır (makas, ters köşe), rulette rakipten uzağa dönülür.
    let q = null,
      qd = 6;
    for (const o of other(p.t).pl) {
      const d = HY(o.x - p.x, o.y - p.y);
      if (!o.gk && d < qd) {
        qd = d;
        q = o;
      }
    }
    const lat = q ? -(q.x - p.x) * fy + (q.y - p.y) * fx : p.y < FH / 2 ? -fx : fx;
    side = (lat >= 0 ? 1 : -1) * (M.orbit ? -1 : 1);
  }
  p.move = { id, t: 0, u: 0, s: side, fx, fy, a0: p.ang, bx: b.x, by: b.y };
  p.nextMove = S.time + M.dur + M.cd * (1.2 - 0.4 * p.drb);
  p.charge = p.pch = 0;
  return true;
}
/* Yerel eksenden dünyaya: [ileri, yan] -> [x, y] (yan, s tarafına). */
function moveVec(m, a, l) {
  const nx = -m.fy * m.s,
    ny = m.fx * m.s;
  return [m.fx * a + nx * l, m.fy * a + ny * l];
}
/* Oyuncunun hareketi: movePlayer çağırır. Çalım sürüyorsa hız ve yönü belirler, true döner. */
function moveStep(p, dt) {
  const m = p.move;
  if (!m) return false;
  const M = MOVES[m.id],
    b = S.ball;
  if (b.owner !== p || S.phase !== 'live' || p.stun > 0 || p.slide > 0) return endMove(p), false;
  m.t += dt;
  m.u = Math.min(1, m.t / M.dur);
  const u = m.u,
    sp = maxSpeed(p, 1) * (0.85 + 0.3 * p.drb);
  const [va, vl] = M.vel(u),
    [vx, vy] = moveVec(m, va * sp, vl * sp);
  p.vx = vx;
  p.vy = vy;
  p.dvx = vx;
  p.dvy = vy;
  // Savunmacının gördüğü sahte hareket.
  const [fa, fl] = M.fake(u),
    [kx, ky] = moveVec(m, fa * sp, fl * sp);
  p.fakeVx = kx;
  p.fakeVy = ky;
  p.shield = M.shield(u);
  // Gövde yönü: dönüşlü çalımda dönüşü izler, değilse hız yönüne bakar.
  if (M.spin) p.ang = m.a0 + m.s * M.spin(u);
  else if (HY(vx, vy) > 0.5) {
    const d = Math.atan2(vy, vx) - p.ang;
    p.ang += Math.atan2(Math.sin(d), Math.cos(d)) * -Math.expm1(-12 * dt);
  }
  if (u >= 1) endMove(p);
  return true;
}
/* Topun yeri: possess çağırır. Çalım sürüyorsa topu çalımın yoluna koyar, true döner. */
function moveBall(p, b, dt) {
  const m = p.move;
  if (!m) return false;
  const M = MOVES[m.id],
    [ba, bl] = M.ball(m.u);
  let tx, ty;
  if (M.orbit) {
    // Rulet: top tabanın altında kalır, oyuncu topun çevresinde döner. Top gövdenin baktığı yönde durur.
    tx = p.x + Math.cos(p.ang) * ba;
    ty = p.y + Math.sin(p.ang) * ba;
  } else {
    const [ox, oy] = moveVec(m, ba, bl);
    tx = p.x + ox;
    ty = p.y + oy;
  }
  const k = -Math.expm1(-22 * dt);
  b.x += (tx - b.x) * k;
  b.y += (ty - b.y) * k;
  b.vx = p.vx;
  b.vy = p.vy;
  return true;
}
function endMove(p) {
  if (!p.move) return;
  p.move = null;
  p.fakeVx = p.fakeVy = 0;
  p.shield = false;
  // Çalımdan sonra top sürme yeni yöne göre baştan başlar.
  if (S.ball.dribbler === p) S.ball.dribbler = null;
}
/* Bilgisayarın top taşıyıcısı önünde savunmacı varsa ara sıra çalım dener. */
function aiMove(p, dt) {
  if (p.move || S.time < (p.nextMove || 0)) return false;
  let q = null,
    qd = 3;
  for (const o of other(p.t).pl) {
    if (o.gk) continue;
    const d = HY(o.x - p.x, o.y - p.y);
    // Yalnızca önündeki savunmacıya karşı.
    if (d < qd && (o.x - p.x) * p.fx + (o.y - p.y) * p.fy > 0.3) {
      qd = d;
      q = o;
    }
  }
  if (!q || Math.random() > dt * (0.25 + 0.75 * p.drb)) return false;
  const r = Math.random(),
    id = qd < 1.8 ? (r < 0.5 ? 'rulet' : 'terskose') : r < 0.55 ? 'makas' : 'terskose';
  return startMove(p, id);
}
