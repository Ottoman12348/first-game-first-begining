'use strict';
/* ---------- yapay zeka ---------- */
function maxSpeed(p, run) {
  let s = p.spd * (S.th.pv || 1);
  if (cpuT(p.t)) s *= S.D.spd;
  // Top sürerken çalım puanı yüksek oyuncu daha az yavaşlar. Yorgunluk en fazla %12 yavaşlatır.
  if (S.ball.owner === p) s *= 0.86 + 0.08 * p.drb;
  s *= 0.88 + 0.12 * (p.fit ?? 100) / 100;
  if (p.boost > 0) s *= 1.25;
  if (run > 1 && p.stam > 5) s *= run;
  return s;
}
function seekTo(p, x, y, run) {
  const dx = x - p.x,
    dy = y - p.y,
    d = HY(dx, dy);
  p.run = run;
  if (d < 0.25) {
    p.dvx = p.dvy = 0;
    return;
  }
  let s = maxSpeed(p, run);
  if (d < 2.5) s *= Math.max(0.25, d / 2.5);
  p.dvx = (dx / d) * s;
  p.dvy = (dy / d) * s;
}
function homePos(p, has) {
  const t = p.t,
    b = S.ball,
    ba = aOf(t, b.x),
    bb = bOf(t, b.y),
    f = p.f;
  let a = has ? f.a + 0.12 + (ba - 0.45) * 0.6 : f.a - 0.04 + (ba - 0.5) * 0.55;
  a += (t.style.depth || 0) + mentality(t) * (f.wing ? 0.145 : f.def ? 0.06 : 0.09);
  // Savunma hattı top ceza alanına girmeden kale ağzına çekilmez; topun 13 m kadar gerisinde durur.
  if (!has) a = Math.max(a, Math.min(ba - 0.14, 0.16));
  if (!has && f.def) a = Math.min(a, Math.max(ba - 0.05, 0.1));
  a = CL(a, 0.07, has ? 0.88 : 0.75);
  const q = CL(0.5 + (f.b - 0.5) * (t.style.width || 1) + (bb - 0.5) * (has ? 0.3 : 0.45), 0.05, 0.95);
  return toW(t, a, q);
}
function nearestOpp(t, x, y, r, ex) {
  let m = null,
    md = r;
  for (const q of other(t).pl) {
    if (q === ex || q.gk) continue;
    const d = HY(q.x - x, q.y - y);
    if (d < md) {
      md = d;
      m = q;
    }
  }
  return m;
}
const CSLOT = [
  [9, -5],
  [7, 0],
  [11, 4],
  [6, 6],
  [12, -1],
  [8, 3],
];

function plan(t, dt) {
  const b = S.ball,
    o = other(t),
    own = b.owner,
    live = S.phase === 'live';
  const has = !!own && own.t === t,
    oppHas = !!own && own.t === o,
    hum = t.human && !S.demo;
  let chaser = null;
  // rakip pası: savunmacılar pasın gideceği yeri hemen bilemez, kısa bir tepki süresinden sonra topa koşar
  const lateRead = b.passTeam && b.passTeam !== t && b.relT < (cpuT(t) ? S.D.react * 0.7 : 0.15);
  if (!own && live && !lateRead) {
    let best = 1e9;
    for (const p of t.pl) {
      if (p.stun > 0 || p.slide > 0 || (hum && p === S.ctrl)) continue;
      if (b.special === 'roket') continue;
      if (b.special === 'sihir' && p !== b.intended) continue;
      const ic = intercept(p);
      // Kaleci yalnızca topa ceza alanında ya da hemen önünde yetişecekse çıkar.
      if (p.gk && !inBox(t, ic.x, ic.y) && HY(ic.x - ownGoalX(t), ic.y - FH / 2) > BOXD + 3) continue;
      // Rakip şutu gelirken kaleci topa koşmaz, çizgisinde bekleyip kurtarışa uçar (aiGK). Eskiden uzaktan şutta
      // öne koşup topu 5 m önde karşılamaya çalışıyordu (2026-12-15).
      if (p.gk && b.shotBy && b.shotBy !== t) continue;
      let tt = ic.t;
      if (p === b.intended) tt *= 0.4;
      if (tt < best) {
        best = tt;
        chaser = p;
        p.ic = ic;
      }
    }
  }
  let presser = null,
    cover = null,
    humNear = false;
  if (oppHas && live) {
    const c = t.pl
      .filter((p) => !p.gk && !(hum && p === S.ctrl) && p.stun <= 0)
      .sort((a, q) => HY(a.x - own.x, a.y - own.y) - HY(q.x - own.x, q.y - own.y));
    presser = c[0];
    cover = c[1];
    if (
      hum &&
      S.ctrl &&
      presser &&
      HY(S.ctrl.x - own.x, S.ctrl.y - own.y) < HY(presser.x - own.x, presser.y - own.y) + 1
    )
      humNear = true;
  }
  for (const p of t.pl) {
    if (hum && p === S.ctrl) continue;
    // Kesme ortayı karşılayan oyuncu topu kafa yüksekliğinde vurabileceği yere koşar (specials.js airQ).
    if (p.airQ?.auto && !S.ball.owner && S.time < p.airQ.until) {
      const a = airChance(p);
      if (a) {
        seekTo(p, a.x, a.y, 1.25);
        continue;
      }
    }
    if (p === own) {
      aiCarrier(p, dt);
      continue;
    }
    if (p === chaser && !(hum && p === S.ctrl)) {
      seekTo(p, p.ic.x, p.ic.y, 1.2);
      continue;
    }
    if (p.gk) {
      aiGK(p, dt);
      continue;
    }
    if (p === presser || p === cover) {
      const gx = ownGoalX(t),
        dx = gx - own.x,
        dy = FH / 2 - own.y,
        d = HY(dx, dy) || 1,
        dd = HY(p.x - own.x, p.y - own.y);
      if (p === presser && !humNear && p.lunge <= 0 && p.slide <= 0 && aiTackle(p, own, dt, hum)) continue;
      // Savunmacı hücumcunun hareketini gecikmeyle okur (savunma puanı düşükse daha geç): ani yön değişikliği ve çalım onu geçer.
      // Çalıma kanıp ters ayakta kalan savunmacı hücumcunun yeni yönünü çok geç okur.
      const lag = -Math.expm1(-dt / ((0.14 + 0.24 * (1 - p.def)) * (p.wrongT > 0 && !own.move ? 3 : 1)));
      // Çalımdaki sahte hareket (fakeVx) savunmacıyı o tarafa çeker; kanan savunmacı tamamen o tarafa gider.
      const fk = own.move && p.bitM === own.move ? (p.bitten ? 1.6 : 0.35) : 1;
      const seenX = own.vx + (own.fakeVx || 0) * fk,
        seenY = own.vy + (own.fakeVy || 0) * fk;
      p.rvx = (p.rvx ?? seenX) + (seenX - (p.rvx ?? seenX)) * lag;
      p.rvy = (p.rvy ?? seenY) + (seenY - (p.rvy ?? seenY)) * lag;
      // İç taraf (sahanın ortasına bakan yan): savunmacı burayı kapatır, hücumcuyu çizgiye yönlendirir.
      let nx = -dy / d,
        ny = dx / d;
      if (ny * (FH / 2 - own.y) < 0) {
        nx = -nx;
        ny = -ny;
      }
      if (p === cover || humNear) {
        // Destek oyuncusu topa koşmaz: kaleye giden iç koridorda, baskıdaki arkadaşının 6-7 m gerisinde bekler.
        const off = p === cover ? 7.5 : 3.2,
          inside = p === cover ? 2.2 : 0.6;
        seekTo(
          p,
          own.x + (dx / d) * off + nx * inside + p.rvx * 0.15,
          own.y + (dy / d) * off + ny * inside + p.rvy * 0.15,
          dd > 8 ? 1.15 : 1,
        );
        continue;
      }
      // Yönlendirme: kale tarafında, iç omzu önde durur. Hücumcuyu kaleye değil çizgiye doğru gönderir,
      // yanal hareketini gecikmeyle izler ve küçük yan adımlar atar.
      const off = (dd > 3 ? 1.7 : 1.3) - (t.style.press || 0) * 0.5,
        sh = dd < 3 ? Math.sin(S.time * 4.2 + p.i * 1.7) * 0.3 : 0,
        inside = dd < 4 ? 0.55 : 0.9;
      let ux = dx / d,
        uy = dy / d;
      // Hücumcu topu gövdesiyle saklıyorsa savunmacı yanından dolaşıp topun olduğu tarafa geçer.
      if (dd < 3.2) {
        const bl = HY(b.x - own.x, b.y - own.y) || 1,
          bx = (b.x - own.x) / bl,
          by = (b.y - own.y) / bl;
        if (ux * bx + uy * by < 0.3) {
          const L = HY(ux + bx * 1.6, uy + by * 1.6) || 1;
          ux = (ux + bx * 1.6) / L;
          uy = (uy + by * 1.6) / L;
        }
        p.jkF = S.time + 0.15;
      }
      seekTo(
        p,
        own.x + ux * off + p.rvx * 0.25 + nx * inside - uy * sh,
        own.y + uy * off + p.rvy * 0.25 + ny * inside + ux * sh,
        dd > 6 ? 1.15 : 1,
      );
      continue;
    }
    // Baraj oyuncusu yerinde durur.
    if (S.phase === 'restart' && S.wall && S.wall.t === t) {
      const wi = S.wall.pl.indexOf(p);
      if (wi >= 0) {
        seekTo(p, S.wall.spots[wi][0], S.wall.spots[wi][1], 1);
        continue;
      }
    }
    let [tx, ty] = homePos(p, has);
    if (oppHas || (!own && b.last && b.last.t === o)) {
      const m = nearestOpp(t, tx, ty, 11, own);
      if (m) {
        const gx = ownGoalX(t),
          dx = gx - m.x,
          dy = FH / 2 - m.y,
          d = HY(dx, dy) || 1;
        let mx = m.x + (dx / d) * 1.8,
          my = m.y + (dy / d) * 1.8;
        // Bölgesel savunma: top taşıyana koşmaz, bölgesini tutar ve top taşıyan ile
        // bölgesindeki hücumcu arasındaki pas yoluna girer.
        if (own) {
          mx = LE(mx, LE(own.x, m.x, 0.68), 0.5);
          my = LE(my, LE(own.y, m.y, 0.68), 0.5);
        }
        tx = LE(tx, mx, 0.6);
        ty = LE(ty, my, 0.6);
      }
    }
    if (has) {
      if (p.f.fw || p.f.wing) {
        p.runT -= dt;
        if (p.runT <= 0) {
          p.runT = R(1.5, 3);
          p.runOn = Math.random() < 0.5 + mentality(t) * 0.19 + (t.style.runs || 0);
        }
        if (p.runOn && aOf(t, own.x) < aOf(t, p.x) + 0.1) tx += t.dir * 7;
      }
      const m = nearestOpp(t, p.x, p.y, 3.5, null);
      if (m) ty += (p.y > m.y ? 1 : -1) * 3;
    }
    if (S.phase === 'restart') {
      const rt = S.rest;
      if (rt.type === 'korner' && t === rt.t && !p.f.def) {
        const s = CSLOT[p.i % 6];
        tx = oppGoalX(t) - t.dir * s[0];
        ty = FH / 2 + s[1];
      }
      if (rt.type === 'korner' && t !== rt.t) {
        const m = nearestOpp(t, tx, ty, 14, rt.p);
        if (m) {
          tx = m.x + (ownGoalX(t) ? 1.2 : -1.2);
          ty = m.y;
        }
      }
      if (rt.type === 'kickoff')
        tx = t.dir > 0 ? Math.min(tx, FW / 2 - 1.2) : Math.max(tx, FW / 2 + 1.2);
      // Kale vuruşu: rakip ceza alanının dışında bekler.
      const ko = autOut(p, tx, ty);
      if (ko) [tx, ty] = ko;
      if (t !== rt.t) {
        const kr = rt.type === 'kickoff' ? 9.3 : 6.5,
          dx = tx - b.x,
          dy = ty - b.y,
          d = HY(dx, dy);
        if (d < kr) {
          const ux = d > 0.01 ? dx / d : -t.dir,
            uy = d > 0.01 ? dy / d : 0;
          tx = b.x + ux * kr;
          ty = b.y + uy * kr;
        }
      }
    }
    for (const q of t.pl) {
      if (q === p) continue;
      const dx = tx - q.x,
        dy = ty - q.y,
        d = HY(dx, dy);
      if (d < 5 && d > 0.01) {
        tx += (dx / d) * (5 - d) * 0.5;
        ty += (dy / d) * (5 - d) * 0.5;
      }
    }
    const ko2 = autOut(p, tx, ty) || koOut(p, tx, ty);
    if (ko2) [tx, ty] = ko2;
    seekTo(p, CL(tx, 1, FW - 1), CL(ty, 1, FH - 1), HY(tx - p.x, ty - p.y) > 10 ? 1.1 : 0.85);
  }
}

/* Pres yapan savunmacı müdahale kararı verir. Hareket başladıysa true döner.
   Yakın mesafede beklediği süre dolunca ayak uzatır. Hücumcu koşarken yandan ya da önden gelip top ondan
   önce ulaşılabilir durumdaysa kayar. Bekleme süresi zorluk ve savunma puanına göre değişir. */
function aiTackle(p, own, dt, hum) {
  const b = S.ball;
  if (S.phase !== 'live' || own.gk || own.dash > 0 || p.tcd > 0 || p.rec > 0 || p.stun > 0) {
    p.jk = 0;
    return false;
  }
  const cpu = cpuT(p.t),
    dd = HY(p.x - own.x, p.y - own.y),
    db = HY(p.x - b.x, p.y - b.y),
    osp = HY(own.vx, own.vy);
  // Çalıma kanmak: her çalımda bir kez karar verilir. Savunma puanı düşük, çalımcının puanı yüksekse daha sık kanar.
  // Kanan savunmacı çalım sürerken ayak uzatmaz, çalım bitince kısa süre ters ayakta kalır (p.wrongT).
  if (own.move && dd < 4.5) {
    if (p.bitM !== own.move) {
      p.bitM = own.move;
      p.bitten = Math.random() < CL(0.72 - 0.45 * p.def + 0.35 * own.drb, 0.25, 0.85);
      if (p.bitten) p.wrongT = MOVES[own.move.id].dur * (1 - own.move.u) * 2 + 0.5 + 0.3 * (1 - p.def);
    }
    if (p.bitten) {
      p.jk = 0;
      return false;
    }
  }
  // wrongT her karede movePlayer içinde azalır.
  if (p.wrongT > 0) {
    p.jk = 0;
    return false;
  }
  // Kayarak müdahale (insan takımın oyuncuları kaymaz, faul riski kullanıcıya kalsın).
  if (!hum && osp > 3 && p.slide <= 0) {
    const bx = b.x + own.vx * 0.2,
      by = b.y + own.vy * 0.2,
      d = HY(bx - p.x, by - p.y),
      cd = HY(own.x + own.vx * 0.2 - p.x, own.y + own.vy * 0.2 - p.y);
    // Top hücumcunun gövdesinden önce ayağa gelmeli; arkadan kayış faul olur.
    if (d > 1.3 && d < 3.3 && cd > d + 0.2) {
      const box = inBox(p.t, own.x, own.y),
        rate = (box ? 0.3 : 1.1) * (0.6 + p.def * 0.6) * (cpu ? 1 + S.D.tack * 2 : 1);
      if (Math.random() < dt * rate) {
        startSlide(p, (bx - p.x) / d, (by - p.y) / d, false);
        p.tcd = 2;
        p.jk = 0;
        return true;
      }
    }
  }
  // Uzun dokunuş fırsatı: top hücumcunun ayağından açılmış ve savunmacıya yakınsa beklemeden ayak uzatır.
  // Topu ayağına yakın süren oyuncu bu riske girmez.
  const touch = HY(b.x - own.x, b.y - own.y);
  if (touch > 0.9 && db < 1.6 && db < touch + 0.4 && !own.strike) {
    if (Math.random() < dt * (4 + 6 * p.def)) {
      startLunge(p);
      p.jw = null;
      return true;
    }
  }
  if (dd > 2.3) {
    p.jk = 0;
    return false;
  }
  p.jk = (p.jk || 0) + dt;
  if (p.jw == null) p.jw = R(0.25, 0.75) * (cpu ? S.D.react / 0.36 : 1) * (1.2 - p.def * 0.4);
  // Duran oyuncuya ve kendi kalesine 30 m'den yakın hücumcuya daha çabuk girer.
  const danger = HY(ownGoalX(p.t) - own.x, FH / 2 - own.y) < 30,
    wait = p.jw * (osp < 1.5 ? 0.6 : 1) * (danger ? 0.65 : 1);
  if (p.jk > wait && db < 1.9) {
    startLunge(p);
    p.jw = null;
    return true;
  }
  return false;
}
/* Top taşıyan bilgisayar oyuncusu rakip ayak uzattığında ya da kaydığında yana çalımla kaçmayı dener. */
function aiDodge(p) {
  if (S.phase !== 'live' || S.time < (p.nextCut || 0)) return false;
  for (const q of other(p.t).pl) {
    if (!(q.lunge > 0 || q.slide > 0) || HY(q.x - p.x, q.y - p.y) > 2.8) continue;
    p.nextCut = S.time + 0.6;
    if (Math.random() > 0.1 + p.drb * 0.3) return false;
    const ax = p.x - q.x,
      ay = p.y - q.y,
      L = HY(ax, ay) || 1,
      // Rakibin geliş yönüne dik, kaleye yakın tarafa kaç.
      side = (-ay / L) * p.t.dir >= 0 ? 1 : -1,
      px = (-ay / L) * side,
      py = (ax / L) * side;
    p.vx = (p.t.dir * 0.45 + px * 0.9) * p.spd;
    p.vy = py * 0.9 * p.spd;
    p.nextCut = S.time + 1.6 - p.drb * 0.5;
    p.cutUntil = S.time + 0.22;
    dust(p.x, p.y, 4);
    return true;
  }
  return false;
}
function aiCarrier(p, dt) {
  const t = p.t,
    b = S.ball;
  if (p.gk) {
    aiGK(p, dt);
    return;
  }
  // Vuruş başladı: ayak topa değene kadar bekle. Çalım sürüyorsa bitmesini bekle.
  if (p.strike || p.move) return;
  if (aiDodge(p)) return;
  if (S.phase === 'live' && aiMove(p, dt)) return;
  if (S.phase === 'restart') {
    p.dvx = p.dvy = 0;
    if (S.rest.time > 1 + S.D.react) restartAction(p);
    return;
  }
  // Önce dönüp sonra vur: hedef oyuncunun arkasında kalıyorsa topla birlikte döner.
  if (p.pend) {
    const P = p.pend;
    P.t -= dt;
    const a = Math.atan2(P.y() - p.y, P.x() - p.x),
      s = maxSpeed(p, 1) * 0.4;
    p.run = 1;
    p.dvx = Math.cos(a) * s;
    p.dvy = Math.sin(a) * s;
    if (Math.cos(a - p.ang) > 0.75 || P.t <= 0) {
      p.pend = null;
      P.go();
    }
    return;
  }
  const gx = oppGoalX(t),
    gy = FH / 2;
  let dx = gx - p.x,
    dy = gy - p.y;
  const dg = HY(dx, dy) || 1;
  dx /= dg;
  dy /= dg;
  if (dg > 25) {
    dx = t.dir;
    dy = ((gy - p.y) / FH) * 0.6;
  }
  let clear = true;
  for (const q of other(t).pl) {
    const rx = p.x - q.x,
      ry = p.y - q.y,
      d = HY(rx, ry);
    if (d < 7) {
      const ah = (q.x - p.x) * dx + (q.y - p.y) * dy;
      if (ah > -1) {
        clear = false;
        const w = ((7 - d) / 7) * 1.4,
          side = rx * -dy + ry * dx >= 0 ? 1 : -1;
        dx += -dy * side * w;
        dy += dx * side * w;
      }
    }
  }
  if (p.y < 4) dy += (4 - p.y) * 0.3;
  if (p.y > FH - 4) dy -= (p.y - (FH - 4)) * 0.3;
  {
    const ex = t.dir > 0 ? FW - p.x : p.x;
    if (ex < 6 && Math.abs(p.y - FH / 2) > GW / 2) {
      dx -= t.dir * (6 - ex) * 0.45;
      dy += Math.sign(FH / 2 - p.y) * (6 - ex) * 0.25;
    }
  }
  {
    // Taç çizgisine 6 m'den yakınken dışarı doğru sürmez; top ayağın önünde olduğu için erken içeri kıvrılır.
    const L0 = HY(dx, dy) || 1;
    dx /= L0;
    dy /= L0;
    if (p.y < 6) dy = Math.max(dy, ((6 - p.y) / 6) * 0.85);
    if (p.y > FH - 6) dy = Math.min(dy, (-(p.y - (FH - 6)) / 6) * 0.85);
  }
  const L = HY(dx, dy) || 1,
    run = clear ? 1.2 : 1,
    s = maxSpeed(p, run);
  p.run = run;
  p.dvx = (dx / L) * s;
  p.dvy = (dy / L) * s;
  p.think -= dt;
  if (p.think > 0) return;
  p.think = (S.demo ? 0.32 : S.D.react) * R(0.8, 1.3);
  const ang = Math.abs(gy - p.y) / Math.max(1, Math.abs(gx - p.x)),
    pr = pressure(p),
    sk = SKILLS_ON ? SKILLS[p.sk] : null;
  if (sk && t.energy >= skv(p).cost) {
    const ex = t.energy >= skv(p).cost + 35 ? 1.6 : 1;
    if (p.sk === 'roket' && dg < 36 && dg > 13 && ang < 1 && Math.random() < 0.45 * ex && doSkill(p))
      return;
    if (
      p.sk === 'hayalet' &&
      pr > 0.4 &&
      frontOpp(p) &&
      aOf(t, p.x) > 0.4 &&
      Math.random() < 0.22 * ex &&
      doSkill(p)
    )
      return;
    if (p.sk === 'sihir' && Math.random() < 0.3 * ex) {
      const q = sihirTarget(p);
      if (q && aOf(t, q.x) - aOf(t, p.x) > 0.15 && doSkill(p)) return;
    }
  }
  const A = p.ai || {};
  const e = evalPass(p);
  // Savunmacı şut yolunu kapatıyorsa önce uygun koşuyu ara.
  const blocked = laneOpen(p.x, p.y, gx, gy, other(t)) < 1.25;
  if (e && e.s > 1.05 && dg > 8 && (blocked || ang > 0.75 || pr > 0.55) && aOf(t, e.q.x) > aOf(t, p.x)) {
    aiKick(p, e.q.x, e.q.y, () => doPass(p, e.kind, e.q), e.q);
    return;
  }
  if (dg < 14 && ang < 1.3) {
    // Önü kapalıysa ve kaleye daha yakın, boş bir arkadaş varsa ona çevirir; yoksa vurur.
    if (blocked && e && e.kind === 'short' && e.s > 0.3) {
      const qd = HY(gx - e.q.x, gy - e.q.y);
      if (qd < dg + 2 && laneOpen(e.q.x, e.q.y, gx, gy, other(t)) > 1.6 && nearOppD(e.q) > 2.5) {
        aiKick(p, e.q.x, e.q.y, () => doPass(p, 'short', e.q), e.q);
        return;
      }
    }
    // Baskı altında ve açı darken her fırsatta vurmaz, bir an daha topu sürer.
    if (!(pr > 0.7 && ang > 0.8 && Math.random() < 0.5)) {
      aiKick(p, gx, gy, () => doShoot(p, R(0.45, 0.8), null));
      return;
    }
  }
  // Uzaktan şut: önce ileri pas ya da çalım düşünülür. Uzak şutçu tipler daha sık dener.
  if (
    dg < (A.lng ? 30 : 23) &&
    ang < (A.lng ? 1 : 0.85) &&
    !(e && e.s > 0.7 && aOf(t, e.q.x) > aOf(t, p.x) + 0.04 && Math.random() < 0.6) &&
    Math.random() < (dg < 18 ? 0.5 : 0.28) * (pr > 0.5 ? 0.7 : 1) + (A.lng ? 0.15 : 0)
  ) {
    aiKick(p, gx, gy, () => doShoot(p, R(0.6, 0.95), null));
    return;
  }
  // ortacı: rakip yarı sahada kanattan ceza sahasındaki arkadaşa orta
  if (A.crs && aOf(t, p.x) > 0.68 && Math.abs(p.y - FH / 2) > FH * 0.22 && Math.random() < 0.55) {
    let best = null,
      bs = -1e9;
    const o = other(t);
    for (const q of t.pl) {
      if (q === p || !inBox(o, q.x, q.y)) continue;
      const s = nearOppD(q);
      if (s > bs) {
        bs = s;
        best = q;
      }
    }
    if (best) {
      aiKick(p, best.x, best.y, () => doPass(p, 'cross', best), best);
      return;
    }
  }
  if (e) {
    let want = pr > 0.6 ? 0.6 : pr > 0.3 ? 0.22 : 0.05;
    want *= t.style.pass || 1;
    if (A.drb) want *= 0.45;
    if (A.pas) want = Math.min(0.8, want * 1.6 + 0.06);
    if (e.s > (A.drb ? 1.9 : 1.4) || (e.s > 0.2 && Math.random() < want)) {
      aiKick(p, e.q.x, e.q.y, () => doPass(p, e.kind, e.q), e.q);
      return;
    }
  }
}
/* Hedef gövdenin önündeyse hemen vurur. Arkadaysa oyuncu yavaşlayıp döner, en geç 0.55 sn sonra vurur. */
function aiKick(p, x, y, go, q) {
  if (Math.cos(Math.atan2(y - p.y, x - p.x) - p.ang) > 0.3) return go();
  p.pend = {
    go,
    t: 0.55,
    x: q ? () => q.x : () => x,
    y: q ? () => q.y : () => y,
  };
}
function restartAction(p) {
  const ty = S.rest.type,
    t = p.t;
  if (ty === 'penalty') return doShoot(p, 0.72, Math.random() < 0.5 ? -1 : 1);
  if (ty === 'free' && HY(oppGoalX(t) - p.x, FH / 2 - p.y) < 24) {
    // Barajın üstünden uzak köşeye ya da kalecinin tarafına sert şut
    const far = Math.sign(FH / 2 - p.y) || (Math.random() < 0.5 ? -1 : 1);
    return Math.random() < 0.6 ? doShoot(p, 0.65, far) : doShoot(p, 0.8, Math.random() < 0.5 ? -1 : 1);
  }
  if (ty === 'aut') return gkDistribute(p);
  if (ty === 'tac') {
    // Taçta yakındaki, boşta ve ileride olan arkadaş seçilir (en fazla 24 m).
    let best = null,
      bs = -1e9;
    for (const q of t.pl) {
      if (q === p || q.gk) continue;
      const d = HY(q.x - p.x, q.y - p.y);
      if (d < 3 || d > 24) continue;
      const s =
        Math.min(6, nearOppD(q)) / 2 +
        ((aOf(t, q.x) - aOf(t, p.x)) * FW) / 15 -
        Math.abs(d - 11) / 10 +
        laneOpen(p.x, p.y, q.x, q.y, other(t)) / 3;
      if (s > bs) {
        bs = s;
        best = q;
      }
    }
    if (best) return doPass(p, 'short', best);
  }
  if (ty === 'korner') {
    const o = other(t);
    let best = null,
      bs = -1e9;
    for (const q of t.pl) {
      if (q === p || !inBox(o, q.x, q.y)) continue;
      const s = nearOppD(q);
      if (s > bs) {
        bs = s;
        best = q;
      }
    }
    if (best) return doPass(p, 'cross', best);
  }
  if (ty === 'kickoff') return doPass(p, 'short', t.pl[4]);
  const e = evalPass(p);
  if (e) return doPass(p, 'short', e.q);
  let n = null,
    nd = 1e9;
  for (const q of t.pl) {
    if (q === p) continue;
    const d = HY(q.x - p.x, q.y - p.y);
    if (d < nd) {
      nd = d;
      n = q;
    }
  }
  doPass(p, 'short', n);
}
function aiGK(p, dt) {
  const t = p.t,
    b = S.ball,
    gx = ownGoalX(t),
    dir = t.dir;
  if (b.owner === p) {
    p.dvx = p.dvy = 0;
    p.hold += dt;
    if (S.phase === 'restart' && S.rest.time < 1 + S.D.react) return;
    // Kale vuruşu: rakipler ceza alanından çıkana kadar (en fazla 5 sn) bekler.
    if (S.phase === 'restart' && S.rest.type === 'aut' && S.rest.time < 5 && other(t).pl.some((q) => inBox(t, q.x, q.y)))
      return;
    if (t.human && !S.demo && S.ctrl === p && p.hold < 5) return;
    // Ceza alanı dışında topu ayakla aldıysa beklemeden oyuna verir.
    const lim = S.phase === 'restart' ? 0 : inBox(t, p.x, p.y) ? 1.1 : 0.3;
    if (p.hold > lim) gkDistribute(p);
    return;
  }
  p.hold = 0;
  if (!b.owner && S.phase === 'live' && b.last && b.last.t !== t && !b.path) {
    const c = crossPt(t);
    if (c && Math.abs(c.y - FH / 2) < GW / 2 + 1.2 && c.z < GH + 0.4) {
      let ty = CL(c.y, GY1 - 0.6, GY2 + 0.6),
        tx = gx + dir * 0.7,
        tz = c.z,
        tt = c.t;
      // Kaleci çizginin önündeyse topu geri koşup çizgide değil, durduğu derinlikte karşılar (yana uçar).
      // Top o noktada başının üstünden geçecekse çizgiye geri çekilir (2026-12-15).
      const depth = Math.abs(p.x - gx);
      if (depth > 1.2 && S.pred)
        for (const q of S.pred) {
          if (Math.abs(q.x - gx) > depth) continue;
          if (q.z < 2.3 && q.t > 0.05) {
            tx = gx + dir * Math.max(0.7, Math.abs(q.x - gx));
            ty = CL(q.y, GY1 - 0.6, GY2 + 0.6);
            tz = q.z;
            tt = q.t;
          }
          break;
        }
      const d = HY(tx - p.x, ty - p.y);
      // Refleksi iyi kaleci topu daha erken okur ve daha hızlı uçar (2026-12-15: daha hızlı şutlara göre güçlendi).
      if (tt < 0.58 + 0.3 * p.ref && d > 1.1 && p.dive <= 0 && !(p.rec > 0)) {
        p.dive = p.diveT = 0.72;
        p.divZ = tz;
        const s = Math.min(10 + 3.5 * p.ref, d / Math.max(0.2, tt - 0.05));
        p.vx = ((tx - p.x) / d) * s;
        p.vy = ((ty - p.y) / d) * s;
        p.divDir = Math.sign(ty - p.y) || 1;
        p.divX = p.divDir * p.t.dir;
        SFX.play('dive', 0.8, p.x);
        return;
      }
      seekTo(p, tx, ty, 1.3);
      return;
    }
    // Havadan gelen orta kale önüne düşecekse ve kaleci yetişebiliyorsa çıkıp topu havada alır.
    // Kesme orta (specials.js) kalecinin çıkamayacağı yere kıvrılır; kaleci çizgide kalır.
    if (!b.shotBy && !b.xc && (b.z > 1 || b.vz > 2)) {
      const sp = maxSpeed(p, 1.3);
      for (const q of S.pred) {
        if (q.z < 0.3) break;
        if (q.z > 2.5 || q.t < 0.15) continue;
        if (Math.abs(q.x - gx) < 6.5 && Math.abs(q.y - FH / 2) < 7.5 && HY(q.x - p.x, q.y - p.y) < sp * q.t + 1.2) {
          seekTo(p, q.x, q.y, 1.3);
          return;
        }
      }
    }
  }
  const own = b.owner,
    opp = own && own.t !== t,
    // Top sürülürken top ayağın önünde gidip gelir; kaleci titreyen topu değil top sürenin ayağını izler.
    bx = opp ? own.x + own.fx * 0.6 : b.x,
    by = opp ? own.y + own.fy * 0.6 : b.y,
    dx = bx - gx,
    dy = by - FH / 2,
    d = HY(dx, dy) || 1;
  // Rakip savunmanın arkasına geçti mi? Kale ile top arasında kendi oyuncumuz yoksa kaleci çıkar.
  let alone = false;
  if (opp && d < 24) {
    alone = true;
    for (const q of t.pl) {
      if (q.gk) continue;
      if (HY(q.x - gx, q.y - FH / 2) < d - 1 && segD(q.x, q.y, own.x, own.y, gx, FH / 2) < 3) {
        alone = false;
        break;
      }
    }
  }
  // Durumlar arasında yumuşak geçiş (2026-12-15): eskiden "bire bir" açılıp kapandıkça kaleci 3 m'den 10 m'ye
  // sıçrayıp geri dönüyordu. Şimdi bire bir payı (gkA) yavaşça artıp azalır, geri çekilmesi daha da yavaştır.
  p.gkA = p.gkA ?? 0;
  // Öne çıkmış kaleci forvet yakınken geri kaçmaz (kale boş kalırdı); kararından dönmez.
  if (alone) p.gkA = Math.min(1, p.gkA + dt * 2.5);
  else if (!(opp && d < 13)) p.gkA = Math.max(0, p.gkA - dt * 1.2);
  const duelK = opp ? CL((16 - d) / 4, 0, 1) * CL((9 - Math.abs(dy)) / 3, 0, 1) : 0;
  let r = LE(CL(d * 0.1, 0.8, 4.2), CL(d * 0.42, 1.1, 5.2), duelK);
  // Top uzaktayken kaleci çizgiden ayrılıp ceza alanının içinde süpürücü gibi bekler.
  r = LE(r, 8.5, CL((d - 34) / 26, 0, 1) * (1 - duelK));
  // Rakip şut menzilindeyken (45 m'ye kadar) kaleci çizgiye yakın durur: uzaktan şut başının üstünden aşmasın.
  if (opp) r = Math.min(r, LE(2, r, Math.max(duelK, CL((d - 45) / 8, 0, 1))));
  // Bire bir: forvet yaklaştıkça kaleci adım adım öne çıkıp açıyı daraltır, hiç geri dönmez.
  // Aradaki mesafe 2,4 m'ye inince forvetin ayağına atılır (aşağıda "near").
  const rush = CL(Math.min((24 - d) * 0.55 + 1.5, d - 2.4), 1.1, 9),
    a = p.gkA * p.gkA * (3 - 2 * p.gkA);
  r = Math.max(r, LE(r, rush, a));
  const yl = LE(r > 5 ? 3.5 + r * 0.25 : 0.4, 6, a);
  let tx = gx + (dx / d) * r,
    ty = CL(FH / 2 + (dy / d) * r, GY1 - yl, GY2 + yl);
  // Forvet kaleciye çok yaklaştıysa kaleci ayağına atılıp topu kapar.
  const near = opp && inBox(t, b.x, b.y) && HY(b.x - p.x, b.y - p.y) < 2.6 + p.ref;
  if (near && a > 0.5) {
    tx = b.x;
    ty = b.y;
  }
  // Hedef yumuşatılır: kaleci her küçük harekete adım atmaz, ufak düzeltmeleri yan adımlarla yapar.
  const k = -Math.expm1(-dt / (near ? 0.05 : 0.2));
  if (p.gtx == null || HY(p.gtx - tx, p.gty - ty) > 12) {
    p.gtx = tx;
    p.gty = ty;
  }
  p.gtx += (tx - p.gtx) * k;
  p.gty += (ty - p.gty) * k;
  const gap = HY(p.gtx - p.x, p.gty - p.y);
  // Yerindeyken yüzü topa dönük durur; uzaktaysa koşar. Geri dönerken ve bire birde daha hızlıdır.
  if (gap < 3.5) p.jkF = S.time + 0.15;
  seekTo(p, p.gtx, p.gty, near ? 1.35 : LE(1.1, 1.3, Math.max(a, CL(gap - 1, 0, 1))));
}

function celebratePlan(t) {
  const g = S.goalBy;
  for (const p of t.pl) {
    if (S.phase === 'goal' && g && g.t === t) {
      if (p === g){
        const elapsed=3.6-S.stT;
        const speed=S.celebration===0?1:
          1-ease(win(elapsed,1.17,S.celebration===1?2.55:1.83));
        seekTo(p,oppGoalX(t)-t.dir*6,S.celebrateSide===-1?4:FH-4,1);
        p.dvx*=speed;p.dvy*=speed;
      }
      else seekTo(p, g.x - t.dir * 1.6 + ((p.i % 3) - 1) * 1.4, g.y + (p.i % 2 ? 1.3 : -1.3), 1.15);
    } else {
      const w = toW(t, Math.min(p.f.a, 0.45), p.f.b);
      seekTo(p, w[0], w[1], 0.55);
    }
  }
}
