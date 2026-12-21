'use strict';
/* ---------- çalım hareketleri (makas, rulet, ters köşe) ----------
   Her çalım aynı altyapıyı kullanır. Çalım başlarken oyuncunun yönü (f) ve çalımın tarafı (s: +1 ya da -1) kaydedilir.
   Çalımın zamanı u (0..1) ilerledikçe:
   - vel(u): oyuncunun hedef hızı, oyuncunun yerel ekseninde [ileri, yan] (yan, s tarafına doğru), hız puanıyla çarpılır.
     Gerçek hız hedefe ataletle yaklaşır (acc): oyuncu bir anda durmaz ya da bir anda yana kaymaz.
   - ball(u): topun ayağa göre yeri [ileri, yan] metre.
   - spin(u): gövdenin çalım başındaki yöne göre dönüşü (radyan, s yönünde). Yoksa gövde hız yönüne döner.
   - fake(u): savunmacıya gösterilen sahte hareket [ileri, yan] (bilgisayar savunmacısı buna göre kayar).
   - dip(u): gövdenin yana eğilmesi (+1 s tarafına), crouch(u): dizlerin kırılıp gövdenin alçalması (0..1). squad3d.js çizer.
   - shield(u): top gövdeyle korunuyor mu (rakibin topu alma şansı düşer).
   - leg(u): animasyon için çalımı yapan ayağın hareketi (squad3d.js okur): { side: 1 sağ / -1 sol, lift, sweep }.
   - push: çalım bitince top kaç metre öne itilir (oyuncu peşinden koşar).
   Yeni çalım eklemek için MOVES içine aynı biçimde bir kayıt yazılır.
   2026-12-15: çalımlar gerçekçi oldu: ataletle yavaşlama, gövdeyi sahte tarafa düşürme, çapraz patlayarak çıkış, topu öne itme. */
const ease = (u) => u * u * (3 - 2 * u);
const win = (u, a, b) => CL((u - a) / (b - a), 0, 1);
const bump = (u, a, b) => Math.sin(win(u, a, b) * PI);
const MOVES = {
  // Makas: oyuncu yavaşlar, sağ ayağı topun üstünden dışarı doğru döner, omuz ve kalça s tarafına düşer.
  // Ağırlık o ayağa geçer, sonra diğer ayağın dışıyla top karşı tarafa çapraz itilir ve oyuncu patlar.
  makas: {
    ad: 'Hayalet Makas',
    dur: 0.66,
    cd: 1.3,
    acc: (u) => (u < 0.55 ? 11 : 15),
    vel: (u) =>
      u < 0.55
        ? [0.55 - 0.2 * win(u, 0, 0.25), 0.18 * bump(u, 0.1, 0.55)]
        : [0.6 + 0.35 * win(u, 0.7, 1), -0.85 * ease(win(u, 0.55, 0.72)) * (1 - 0.55 * win(u, 0.8, 1))],
    ball: (u) => [0.45 + 0.25 * ease(win(u, 0.55, 0.85)), -0.38 * ease(win(u, 0.55, 0.8))],
    fake: (u) => (u < 0.58 ? [0.15, 1.2 * Math.sin(win(u, 0.08, 0.5) * PI * 0.5)] : [0, 0]),
    dip: (u) => 0.75 * bump(u, 0.1, 0.62) - 0.45 * bump(u, 0.55, 0.9),
    crouch: (u) => 0.6 * bump(u, 0.05, 0.75),
    shield: () => false,
    push: 1.1,
    leg: (u) => ({ side: 1, lift: bump(u, 0.12, 0.5), sweep: Math.sin(win(u, 0.12, 0.5) * PI * 2) }),
  },
  // Rulet: oyuncu durur, tabanıyla topu kendine çekerek 360° döner. Gövde rakiple topun arasında kalır,
  // top ayaklarının dibinde döner. Dönüş bitince s tarafına çapraz çıkar.
  rulet: {
    ad: 'Kasırga Ruleti',
    dur: 0.82,
    cd: 1.6,
    orbit: true,
    acc: (u) => (u < 0.7 ? 13 : 12),
    vel: (u) => [0.12 + 0.75 * win(u, 0.72, 1), 0.45 * bump(u, 0.05, 0.85) + 0.4 * win(u, 0.7, 1)],
    ball: (u) => [0.3 + 0.2 * win(u, 0.8, 1), 0],
    spin: (u) => ease(win(u, 0.08, 0.86)) * PI * 2,
    fake: () => [0, 0],
    dip: (u) => -0.3 * bump(u, 0.1, 0.8),
    crouch: (u) => 0.75 * bump(u, 0.0, 0.9),
    shield: (u) => u > 0.12 && u < 0.88,
    push: 0.8,
    leg: (u) => ({ side: u < 0.5 ? 1 : -1, lift: 0.35 * Math.sin(win(u, 0.05, 0.9) * PI * 2), sweep: 0 }),
  },
  // Ters köşe: oyuncu s tarafına büyük bir yan adım atar gibi yapar, omuz ve kalça o tarafa düşer.
  // Ayağın içiyle top karşı tarafa çekilir, oyuncu çapraz öne patlar.
  terskose: {
    ad: 'Gölge Adımı',
    dur: 0.5,
    cd: 1.1,
    acc: (u) => (u < 0.42 ? 12 : 16),
    vel: (u) =>
      u < 0.42
        ? [0.55, 0.42 * bump(u, 0, 0.42)]
        : [0.7 + 0.3 * win(u, 0.65, 1), -0.8 * ease(win(u, 0.42, 0.62)) * (1 - 0.5 * win(u, 0.75, 1))],
    ball: (u) => [0.5 + 0.2 * win(u, 0.45, 0.9), -0.36 * ease(win(u, 0.42, 0.72))],
    fake: (u) => (u < 0.45 ? [0.1, 1.35 * Math.sin(win(u, 0, 0.42) * PI * 0.5)] : [0, 0]),
    dip: (u) => 0.95 * bump(u, 0.0, 0.5) - 0.5 * bump(u, 0.42, 0.85),
    crouch: (u) => 0.45 * bump(u, 0.0, 0.6),
    shield: () => false,
    push: 1.0,
    leg: (u) => ({ side: -1, lift: 0.4 * bump(u, 0.35, 0.75), sweep: -bump(u, 0.35, 0.75) }),
  },
  // Gökkuşağı (2026-12-15): oyuncu koşarken topu ön ayağıyla arka ayağının topuğuna yuvarlar, topuk topu baldırdan
  // yukarı kaldırıp başının üstünden öne fırlatır. Top savunmacının üstünden aşar, oyuncu koşup önde yakalar.
  // Top havadayken kimsede değildir: z(u) topun yerdeki yüksekliği, flick çalım bitince topun havaya atılması.
  gokkusagi: {
    ad: 'Anka Aşırtması',
    dur: 0.36,
    cd: 2.2,
    acc: () => 10,
    vel: (u) => [0.62 - 0.17 * bump(u, 0.1, 0.9), 0],
    ball: (u) => [0.45 - 0.6 * ease(win(u, 0.05, 0.5)) + 0.1 * win(u, 0.6, 1), 0.05 * bump(u, 0.05, 0.5)],
    z: (u) => 0.1 + 0.55 * ease(win(u, 0.55, 1)),
    fake: () => [0, 0],
    dip: () => 0,
    crouch: (u) => 0.35 * bump(u, 0.0, 0.7),
    shield: (u) => u > 0.35,
    // Top savunmacının başının üstünden geçecek kadar (yaklaşık 2,1 m) yükselir, 1 sn havada kalır ve
    // yaklaşık 5 m önde, koşan oyuncunun yetiştiği yere iner (fwd: topun yerdeki ileri hızı, m/s).
    flick: { fwd: 5.6, vz: 6.5 },
    leg: (u) => ({ side: 1, lift: 0.25 * bump(u, 0.05, 0.45), sweep: 0, heel: bump(u, 0.5, 1) }),
  },
};
/* Çalım sırasında topun yüksekliği (yalnızca z tanımlı çalımlarda; yoksa null). possess çağırır. */
function moveZ(p) {
  const M = p.move && MOVES[p.move.id];
  return M && M.z ? M.z(p.move.u) : null;
}
/* Çalımı başlat. side: +1/-1 (yoksa en yakın rakibin ters tarafı). Başarılıysa true döner. */
function startMove(p, id, side) {
  const M = MOVES[id],
    b = S.ball;
  if (!M || b.owner !== p || p.move || p.strike || p.gk || S.phase !== 'live') return false;
  if (S.time < (p.nextMove || 0) || p.stun > 0 || p.slide > 0 || p.rec > 0 || p.lunge > 0) return false;
  // Çalım özel yetenektir: oyuncu yalnızca kendi çalımını yapabilir (specials.js hasOzel).
  if (!hasOzel(p, id)) {
    SFX.play('no');
    ozelHint(p);
    p.nextMove = S.time + 0.4;
    return false;
  }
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
  flare(p,'dribble',M.dur+.27);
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
  // Atalet: hız hedefe hızla ama bir anda değil yaklaşır. Çalım puanı yüksek oyuncu daha çevik.
  const k = -Math.expm1(-M.acc(u) * (0.85 + 0.3 * p.drb) * dt);
  p.vx += (vx - p.vx) * k;
  p.vy += (vy - p.vy) * k;
  p.dvx = vx;
  p.dvy = vy;
  // Savunmacının gördüğü sahte hareket.
  const [fa, fl] = M.fake(u),
    [kx, ky] = moveVec(m, fa * sp, fl * sp);
  p.fakeVx = kx;
  p.fakeVy = ky;
  p.shield = M.shield(u);
  // Gövde: yana eğilme (s tarafına +) ve diz kırma. squad3d.js çizer.
  p.mLean = (M.dip ? M.dip(u) : 0) * m.s * 0.55;
  p.mCrouch = M.crouch ? M.crouch(u) : 0;
  // Gövde yönü: dönüşlü çalımda dönüşü izler, değilse hız yönüne bakar.
  if (M.spin) {
    // Dönüşün sonunda gövde çıkış yönüne yumuşakça döner (çalım bitince bir anda dönmesin).
    const a = m.a0 + m.s * M.spin(u),
      w = ease(win(u, 0.78, 1));
    if (w > 0 && HY(p.vx, p.vy) > 0.5) {
      const d = Math.atan2(p.vy, p.vx) - a;
      p.ang = a + Math.atan2(Math.sin(d), Math.cos(d)) * w;
    } else p.ang = a;
  } else if (HY(p.vx, p.vy) > 0.5) {
    const d = Math.atan2(p.vy, p.vx) - p.ang;
    p.ang += Math.atan2(Math.sin(d), Math.cos(d)) * -Math.expm1(-12 * dt);
  }
  if (u >= 1) {
    if(S.lesson)lessonHit(p,m.id);
    endMove(p);
  }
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
  const M = MOVES[p.move.id],
    b = S.ball;
  p.move = null;
  p.fakeVx = p.fakeVy = 0;
  p.shield = false;
  p.mLean = p.mCrouch = 0;
  if (b.owner === p && M.flick && S.phase === 'live') {
    // Gökkuşağı: topuk topu başın üstünden öne fırlatır. Top kimsede değildir, oyuncu peşinden koşup yakalar.
    const fx = p.fx,
      fy = p.fy;
    release(p);
    p.kick = 0;
    p.noPick = 0.75;
    b.x = p.x + fx * 0.05;
    b.y = p.y + fy * 0.05;
    b.z = 0.65;
    b.vx = fx * M.flick.fwd;
    b.vy = fy * M.flick.fwd;
    b.vz = M.flick.vz;
    b.intended = p;
    b.passer = p;
    b.passTeam = p.t;
    // Önündeki savunmacı şaşırır: top başının üstünden geçerken ters yöne bakıyordur. Kısa süre topa dokunamaz,
    // ayak uzatamaz. Savunma puanı yüksek olan daha çabuk toparlanır.
    for (const q of other(p.t).pl) {
      const dx = q.x - p.x,
        dy = q.y - p.y;
      if (q.gk || HY(dx, dy) > 5.5 || dx * fx + dy * fy < 0) continue;
      q.wrongT = Math.max(q.wrongT || 0, 1.1 + 0.35 * (1 - q.def));
      q.noPick = Math.max(q.noPick || 0, 0.95 + 0.25 * (1 - q.def));
    }
    SFX.play('touch', 0.6, b.x);
    return;
  }
  // Çıkış: top koşu yönüne doğru öne itilir, oyuncu peşinden hızlanır (top sürme dokunuşla devam eder).
  if (b.owner === p && M.push) {
    const v = HY(p.vx, p.vy) || 1;
    // Gövde yönü burada bir anda değiştirilmez; normal koşu dönüşü yumuşakça çevirir.
    p.fx = p.vx / v;
    p.fy = p.vy / v;
    b.dribbler = p;
    p.dfx = p.fx;
    p.dfy = p.fy;
    p.dva = Math.sqrt(2 * DRIB_DECEL * M.push * (0.8 + 0.4 * p.drb));
    p.tch = 0.3;
  } else if (b.dribbler === p) b.dribbler = null;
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
    // Gökkuşağı yalnızca koşarken ve savunmacı biraz uzaktayken (top üstünden aşsın diye).
    id =
      qd < 1.8
        ? r < 0.5
          ? 'rulet'
          : 'terskose'
        : qd > 2.2 && HY(p.vx, p.vy) > 4 && r > 0.85
          ? 'gokkusagi'
          : r < 0.5
            ? 'makas'
            : 'terskose';
  // Oyuncu yalnızca kendi çalım yeteneğini kullanır; çalım yeteneği olmayan bilgisayar oyuncusu özel çalım yapmaz.
  if (!hasOzel(p, id)) {
    const own = p.ozel?.find((k) => MOVES[k]);
    if (!own || (own === 'gokkusagi' && !(qd > 2.2 && HY(p.vx, p.vy) > 4))) return false;
    return startMove(p, own);
  }
  return startMove(p, id);
}
