'use strict';
/* ---------- oyuncuya özel hareketler (2026-12-15) ----------
   Her özel hareket OZEL içinde bir kayıttır: ad (geçici; kullanıcı sonra değiştirecek), tuş ve bekleme süresi (cd, sn).
   Bir oyuncunun hangi özel hareketlere sahip olduğu p.ozel listesinde durur (ör. ['falso', 'verkac']).
   Kartlar dağıtılana kadar test için her saha oyuncusu hepsini kullanır (OZEL_HERKES). Kaleci özel hareket kullanmaz.
   Enderlik ışığı js/aura.js içinde. b.ozel topun hangi özel hareketle gittiğini tutar (kaleci okur).
   Şimdilik yalnızca kullanıcı kullanır; bilgisayar takımı kullanmaz.

   - Ver-kaç (F): yerden pas, pası atan boşluğa koşar, arkadaş topu ilk dokunuşta koşunun önüne geri verir.
   - Kesme orta (T): ceza sahasındaki arkadaşa hızlı, alçak ve kaleden dışarı falsolu orta. Kafa yüksekliğinde iner.
   - Falsolu şut (G): top direğin dışına doğru çıkar, havada kıvrılıp uzak köşeye girer.
   - Ölü yaprak (H): top yükselir, en yüksek noktadan sonra sertçe aşağı düşer ve hafifçe titreyerek üst köşeye iner.
   - Vole (S, havadaki topa): tam yukarıdan düşen top yere değmeden sert vurulur.
   Kafa vuruşu özel hareket değil, herkes vurur: top havadayken S kaleye, D arkadaşa kafa (headNow). */
/* 2026-12-21: her saha oyuncusunun tek bir özel yeteneği var, mevkisine göre (ozelOf). OZEL_HERKES=true yaparsan
   test için herkes hepsini kullanır. Hareket Okulu'nda (S.lesson) her ders kendi hareketini açar. */
const OZEL_HERKES = false;
const OZEL = {
  super: { ad: 'Roket Şut', key: 'KeyA', cd: 25 },
  verkac: { ad: 'Şimşek Duvarı', key: 'KeyF', cd: 6 },
  kesme: { ad: 'Jilet Orta', key: 'KeyT', cd: 12 },
  falso: { ad: 'Hilal Şut', key: 'KeyG', cd: 15 },
  yaprak: { ad: 'Meteor Şut', key: 'KeyH', cd: 15 },
  kapan: { ad: 'Buz Kapanı', key: 'KeyB', cd: 12 },
  vole: { ad: 'Yıldırım Vole', key: 'KeyS', cd: 3 },
};
/* Yetenek grupları ve mevkilere göre havuzlar. Kanat ve orta saha: çalım, şut, pas. Forvet: şut, çalım.
   Defans: pas, savunma. Kaleci yetenek almaz. */
const OZEL_GRUP = {
  calim: ['makas', 'rulet', 'terskose', 'gokkusagi'],
  sut: ['super', 'falso', 'yaprak', 'vole'],
  pas: ['verkac', 'kesme'],
  savunma: ['kapan'],
};
const OZEL_MEVKI = { DEF: ['pas', 'savunma'], KAN: ['calim', 'sut', 'pas'], MO: ['calim', 'sut', 'pas'], FV: ['sut', 'calim'] };
// Grubu seçerken bakılan özellik: çalım puanı yüksek olan çoğunlukla çalım, şut puanı yüksek olan şut yeteneği alır.
const OZEL_STAT = { calim: 'cal', sut: 'sut', pas: 'pas', savunma: 'def' };
/* Oyuncunun tek özel yeteneği. Kayıtta sp.ozel varsa ve mevkiye uygunsa o kullanılır (kartlar ileride elle dağıtılınca).
   Yoksa ad, tip ve mevkiden sabit olarak hesaplanır: aynı oyuncu her maçta, kayıt değişmeden aynı yeteneği alır. */
function ozelOf(sp, slotPos) {
  const pos = sp.pos || slotPos;
  const grp = OZEL_MEVKI[pos];
  if (!grp) return null;
  const ok = grp.flatMap((g) => OZEL_GRUP[g]);
  const own = [].concat(sp.ozel || []).find((id) => ok.includes(id));
  if (own) return own;
  const h = hashS((sp.name || '') + '|' + (sp.ty || '') + '|' + pos);
  const st = sp.st || {};
  const w = grp.map((g) => Math.max(10, st[OZEL_STAT[g]] || 50) ** 2);
  let r = ((h % 10007) / 10007) * w.reduce((a, b) => a + b, 0),
    k = 0;
  while (k < w.length - 1 && r >= w[k]) r -= w[k++];
  const list = OZEL_GRUP[grp[k]];
  return list[Math.floor(h / 10007) % list.length];
}
const ozelName = (id) => (OZEL[id] || MOVES[id])?.ad || '';
const ozelKey = (id) => OZEL[id]?.key || { makas: 'KeyZ', rulet: 'KeyX', terskose: 'KeyR', gokkusagi: 'KeyC' }[id];
const hasOzel = (p, id) =>
  !p.gk && (OZEL_HERKES || S?.lesson?.item?.id === id || !!p.ozel?.includes(id));
/* Kullanıcı sahip olmadığı yeteneğin tuşuna basınca oyuncunun kendi yeteneği hatırlatılır. */
function ozelHint(p) {
  if (!ozelHum(p) || S.lesson || S.time < (S.ozHintT || 0)) return;
  S.ozHintT = S.time + 2.5;
  const id = p.ozel?.[0];
  toast(id ? tr('{0} yeteneği: {1}', shortName(p.name), ozelName(id)) + ' (' + keyLabel(ozelKey(id)) + ')' : tr('Bu oyuncunun özel yeteneği yok'));
}
const ozelLeft = (p, id) => Math.max(0, (p.ozCd?.[id] || 0) - S.time);
function ozelUse(p, id) {
  flare(p,id,id==='kapan'?.78:1.15);
  if(S.lesson)lessonHit(p,id);
  (p.ozCd ??= {})[id] = S.time + OZEL[id].cd;
}
function ozelCan(p, id) {
  const has=hasOzel(p,id),ready=has&&ozelLeft(p,id)<=0;
  if(!ready)SFX.play('no');
  if(!has)ozelHint(p);
  return ready;
}
const ozelHum = (p) => p.t.human && !S.demo && (!S.solo || S.ctrl === p);
/* Özel topun etkisi bitti mi? Topa dokunulunca, yere değince ya da direğe çarpınca ts sıfırlanır; ölü yaprak da biter. */
function clearOzel(b) {
  b.ozel = null;
  b.xc = false;
  b.v2 = null;
  b.dl = 0;
  b.kn = 0;
  b.zTop = b.z;
}

/* ---------- uçuş çözücü ----------
   Topu oyunun kendi fiziğiyle (stepBall: hava sürtünmesi, falso, ölü yaprak) dener ve kalkış açısını ve dikey hızı
   düzeltir: top (tx, ty) noktasından tz yüksekliğinde geçer. Falso ve ölü yaprak tahmin edilemez bir yol çizdiği için
   basit formül yerine böyle hesaplanır. fx: { spin, ts, dl, kn }. */
function flyTo(b, tx, ty, tz, sp, fx) {
  const d = HY(tx - b.x, ty - b.y) || 1,
    nx = (tx - b.x) / d,
    ny = (ty - b.y) / d,
    h = 1 / 120;
  let a = Math.atan2(ny, nx),
    T = flightT(d, sp),
    vz = (tz - b.z + ((GRAV + Math.max(0, fx.ts || 0)) * T * T) / 2) / T,
    top = 0;
  for (let i = 0; i < 9; i++) {
    const o = {
      x: b.x,
      y: b.y,
      z: b.z,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      vz,
      spin: fx.spin || 0,
      ts: fx.ts || 0,
      dl: fx.dl || 0,
      kn: fx.kn || 0,
      knT: 0,
    };
    let px = o.x,
      py = o.y,
      pz = o.z,
      t = 0,
      hit = null;
    top = o.z;
    while (t < 4) {
      px = o.x;
      py = o.y;
      pz = o.z;
      stepBall(o, h);
      t += h;
      top = Math.max(top, o.z);
      const s1 = (o.x - b.x) * nx + (o.y - b.y) * ny;
      if (s1 >= d) {
        const s0 = (px - b.x) * nx + (py - b.y) * ny,
          k = (d - s0) / (s1 - s0 || 1);
        hit = { y: py + (o.y - py) * k, x: px + (o.x - px) * k, z: pz + (o.z - pz) * k, t };
        break;
      }
    }
    if (!hit) {
      vz += 1.5;
      continue;
    }
    T = hit.t;
    const lat = (tx - hit.x) * -ny + (ty - hit.y) * nx,
      ez = tz - hit.z;
    if (Math.abs(lat) < 0.02 && Math.abs(ez) < 0.02) break;
    a += Math.atan2(lat, d);
    vz += (ez / T) * 0.95;
  }
  return { a, vz, T, top };
}
/* Özel şutun hedefi: yön tuşu (yukarı/aşağı) köşeyi seçer. Basılmıyorsa şutçuya göre uzak direk; ortadaysa kalecinin
   uzak olduğu taraf. */
function ozelGoal(p, aim, inset) {
  const t = p.t,
    b = S.ball,
    gx = oppGoalX(t),
    c = FH / 2,
    gk = other(t).pl[0];
  let side;
  if (aim && typeof aim === 'object' && Math.abs(aim.y) > 0.3) side = Math.sign(aim.y);
  else if (typeof aim === 'number' && aim) side = Math.sign(aim);
  else side = Math.abs(b.y - c) > 3 ? Math.sign(c - b.y) : gk.y < c ? 1 : -1;
  return { tx: gx, ty: c + side * (GW / 2 - inset), side };
}
/* Şutçunun isabet sapması (radyan). Şut puanı yüksek, baskısız oyuncuda küçük. */
function ozelErr(p, dist) {
  return (0.014 + (1.1 - p.sht) * 0.045 + pressure(p) * 0.025 + Math.max(0, dist - 22) * 0.002) * (cpuT(p.t) ? S.D.err : 1);
}
/* Özel şutun temel hızı: normal tam güçlü şutun hızına yakın, şut puanı ve koşu hızı katkı yapar. */
function ozelSpeed(p, ang) {
  const run = CL((p.vx * Math.cos(ang) + p.vy * Math.sin(ang)) / 6, 0, 1);
  return (15.4 + 0.85 * 12.5 + (p.sht - 0.55) * 10 + run * 2) * SHOT_K * (0.93 + (0.07 * (p.fit ?? 100)) / 100);
}

/* ---------- falsolu şut (G) ve ölü yaprak (H) ---------- */
function ozelShotStart(p, id, aim) {
  if (p.strike) return;
  const t = p.t,
    b = S.ball,
    gx = oppGoalX(t),
    dist = HY(gx - b.x, FH / 2 - b.y);
  if (id === 'yaprak' && dist < 14) {
    SFX.play('no');
    return;
  }
  if (!ozelCan(p, id)) return;
  t.st.sut++;
  p.ms.sh++;
  const g = ozelGoal(p, aim, id === 'yaprak' ? 0.85 : 0.5);
  strike(p, Math.atan2(g.ty - p.y, g.tx - p.x), 1, true, () => (id === 'falso' ? falsoNow : yaprakNow)(p, aim), id);
  // Bacak en geriden ve tam güçle savrulur.
  p.kw = 1;
}
/* Falsolu şut: top direğin dışına doğru çıkar, uçuş boyunca kıvrılıp uzak köşeye girer. Kıvrılma mesafeyle artar.
   Barajlı serbest vuruşta top barajın üstünden aşırılır (gerekirse üstten falso eklenir). */
function falsoNow(p, aim) {
  const t = p.t,
    b = S.ball,
    g = ozelGoal(p, aim, 0.5),
    dist = HY(g.tx - b.x, g.ty - b.y),
    a0 = Math.atan2(g.ty - b.y, g.tx - b.x),
    sp0 = ozelSpeed(p, a0) * 0.95;
  ozelUse(p, 'falso');
  // Top kaleden dışarı doğru çıkar, içeri kıvrılır: dönüş yönü hedefin kale ortasına göre hangi tarafta olduğuna bağlı.
  // out: hedef, kale ortasına göre topun gidiş yönünün solunda (+1) mı sağında (-1) mı?
  const out = Math.sign(Math.cos(a0) * (g.ty - FH / 2)) || g.side,
    T0 = flightT(dist, sp0),
    // 2026-12-15: kavis yandan ve daha büyük (25 m'de yaklaşık 1 radyan dönüş), top alçak ve düz gider.
    bend = CL(0.35 + dist * 0.028, 0.5, 1.05);
  let sp = sp0,
    spin = (-out * bend * Math.LN2) / (1 - Math.pow(0.5, T0)),
    tz = R(0.35, 1.25),
    ts = 2.5,
    sol = flyTo(b, g.tx, g.ty, tz, sp, { spin, ts });
  // Top havaya dikilmez: en yüksek nokta mesafeye göre en fazla 1,9-2,5 m; gerekirse top biraz daha sert gider.
  for (let i = 0; i < 4 && !S.wall && sol.top > 1.9 + dist * 0.02; i++) {
    sp += 2;
    spin = (-out * bend * Math.LN2) / (1 - Math.pow(0.5, flightT(dist, sp)));
    sol = flyTo(b, g.tx, g.ty, tz, sp, { spin, ts });
  }
  // Baraj: top barajın olduğu yerde 2,4 m'den alçaksa hedef yükseltilir ve üstten falso eklenir.
  if (S.phase === 'restart' && S.wall)
    for (let i = 0; i < 4 && wallZ(b, sol, sp, { spin, ts }) < 2.45; i++) {
      tz = Math.min(GH - 0.35, tz + 0.35);
      ts += 4;
      sol = flyTo(b, g.tx, g.ty, tz, sp, { spin, ts });
    }
  const err = ozelErr(p, dist);
  ozelLaunch(p, sol.a + gs() * err, sp, sol.vz + gs() * err * 6, { spin, ts }, 'falso');
}
/* Ölü yaprak: neredeyse falsosuz vurulur. Top alçak bir yayla yükselir (en yüksek nokta 2,4-3 m), tepede bir an
   asılı kalır (ts eksi), sonra yerçekiminin yaklaşık 2,8 katı hızla bir anda aşağı düşer (dl) ve hafifçe titrer (kn).
   Uzaktan daha etkili: top daha sert gider ve kaleci düşüşü daha geç okur (ball.js gkSave, b.ozelD). */
function yaprakNow(p, aim) {
  const t = p.t,
    b = S.ball,
    g = ozelGoal(p, aim, 0.85),
    dist = HY(g.tx - b.x, g.ty - b.y),
    fx = { ts: -2.5, dl: 22, kn: 0.45 },
    // İstenen en yüksek nokta: yakından 2,5 m, uzaktan en fazla 3,1 m. Top kaleye tepeden 1,2-1,6 m aşağıda varır:
    // düşüş uçuşun son çeyreğinde bir anda olur.
    want = CL(2.5 + (dist - 14) * 0.035, 2.5, 3.1),
    tz = Math.max(1, want - R(1.2, 1.6));
  ozelUse(p, 'yaprak');
  // Yatay hız, top istenen yüksekliğe çıkacak şekilde aranır: hız arttıkça yay alçalır.
  let lo = 14,
    hi = 36,
    sp = 24,
    sol = null;
  for (let i = 0; i < 9; i++) {
    sp = (lo + hi) / 2;
    sol = flyTo(b, g.tx, g.ty, tz, sp, fx);
    if (sol.top > want) lo = sp;
    else hi = sp;
  }
  sp *= 0.95 + 0.1 * p.sht * (0.93 + (0.07 * (p.fit ?? 100)) / 100);
  sol = flyTo(b, g.tx, g.ty, tz, sp, fx);
  const err = ozelErr(p, Math.min(dist, 24));
  ozelLaunch(p, sol.a + gs() * err, sp, sol.vz + gs() * err * 5, fx, 'yaprak');
}
/* Barajın olduğu mesafede topun yüksekliği. */
function wallZ(b, sol, sp, fx) {
  const w = S.wall.pl[0],
    dw = w ? HY(w.x - b.x, w.y - b.y) : 9.15,
    o = { x: b.x, y: b.y, z: b.z, vx: Math.cos(sol.a) * sp, vy: Math.sin(sol.a) * sp, vz: sol.vz, spin: fx.spin, ts: fx.ts };
  for (let t = 0; t < 3; t += 1 / 120) {
    stepBall(o, 1 / 120);
    if (HY(o.x - b.x, o.y - b.y) >= dw) return o.z;
  }
  return 9;
}
function ozelLaunch(p, a, sp, vz, fx, id) {
  const t = p.t,
    b = S.ball;
  release(p);
  p.kickA = a;
  p.kt = 1;
  p.kp = 1;
  b.vx = Math.cos(a) * sp;
  b.vy = Math.sin(a) * sp;
  b.vz = vz;
  b.spin = fx.spin || 0;
  b.ts = fx.ts || 0;
  b.dl = fx.dl || 0;
  b.kn = fx.kn || 0;
  b.knT = 0;
  b.shotBy = t;
  b.ozel = id;
  b.ozelAt = S.time;
  b.ozelD = HY(oppGoalX(t) - b.x, FH / 2 - b.y);
  SFX.play('shot', 0.95, b.x);
  dust(b.x, b.y, 14);
  slow(0.35, 0.05);
  shake(4);
}

/* ---------- kesme orta (T) ---------- */
function kesmeStart(p, dx, dy) {
  if (p.strike) return;
  const t = p.t,
    o = other(t),
    gx = oppGoalX(t);
  let best = null,
    bs = -1e9;
  for (const q of t.pl) {
    if (q === p || q.gk || q.stun > 0) continue;
    const d = HY(q.x - p.x, q.y - p.y);
    if (d < 9 || d > 45) continue;
    // Kaleye yakın, boşta ve ceza sahasındaki arkadaş seçilir. Basılı yön tuşu o taraftaki arkadaşı öne çıkarır.
    let s = -Math.abs(gx - q.x) / 6 + Math.min(5, nearOppD(q)) / 2.5 + (inBox(o, q.x, q.y) ? 2 : 0) - Math.abs(d - 24) / 20;
    s += (((q.x - p.x) * dx + (q.y - p.y) * dy) / d) * 1.2;
    if (s > bs) {
      bs = s;
      best = q;
    }
  }
  if (!best) {
    SFX.play('no');
    return;
  }
  if (!ozelCan(p, 'kesme')) return;
  t.st.pas++;
  p.pa = (p.pa || 0) + 1;
  S.ball.intended = best;
  strike(p, Math.atan2(best.y - p.y, best.x - p.x), 0.85, false, () => kesmeNow(p, best), 'kesme');
  p.kw = 0.95;
}
/* Kesme orta: top alıcının koşusunun önüne, kale çizgisinden 5,5-13 m uzağa kafa yüksekliğinde iner.
   Hızlı ve alçak gider (en yüksek nokta en az 2,9 m: aradaki oyuncuların başını aşar), kaleden dışarı kıvrılır;
   kaleci çıkıp alamaz. Bilgisayarın alıcısı ilk dokunuşta kafa vurur; kullanıcının alıcısı S (kafa ya da vole) ile vurur. */
function kesmeNow(p, q) {
  ozelUse(p, 'kesme');
  const t = p.t,
    b = S.ball,
    gx = oppGoalX(t),
    tz = 1.75 * (q.tall || 1),
    g = GRAV;
  let tx = q.x,
    ty = q.y,
    T = 1,
    d = 1;
  for (let i = 0; i < 3; i++) {
    tx = q.x + q.vx * T * 0.7 + t.dir * 1.2;
    ty = q.y + q.vy * T * 0.7;
    const dg = (gx - tx) * t.dir;
    if (dg < 5.5) tx = gx - t.dir * 5.5;
    else if (dg > 13 && inBox(other(t), q.x, q.y)) tx = gx - t.dir * 13;
    if (Math.abs(ty - FH / 2) < BOXW / 2 + 2) ty = CL(ty, FH / 2 - BOXW / 2 + 2.5, FH / 2 + BOXW / 2 - 2.5);
    tx = CL(tx, 2, FW - 2);
    ty = CL(ty, 2, FH - 2);
    d = HY(tx - b.x, ty - b.y);
    // Uçuş süresi: hızlı gider (yatayda en fazla 26 m/s) ama en yüksek nokta en az 2,9 m olur.
    T = Math.max(0.45, flightT(d, 26));
    for (let k = 0; k < 60; k++) {
      const vz = (tz - b.z + (g * T * T) / 2) / T;
      if (vz > 0 && b.z + (vz * vz) / (2 * g) >= 2.9) break;
      T += 0.025;
    }
  }
  const hsp = (d * KD) / (1 - Math.exp(-KD * T)),
    a0 = Math.atan2(ty - b.y, tx - b.x),
    // Dışarı falso: hız vektörü kaleden uzaklaşacak yöne döner (kalecinin çıkamayacağı yere kıvrılır).
    rot = t.dir * (Math.sign(Math.sin(a0)) || 1),
    spin = (rot * 0.26 * Math.LN2) / (1 - Math.pow(0.5, T)),
    sol = flyTo(b, tx, ty, tz, hsp, { spin }),
    err = (0.006 + (1.1 - p.pas) * 0.02 + pressure(p) * 0.015) * (cpuT(t) ? S.D.err : 1);
  release(p);
  const a = sol.a + gs() * err;
  p.kickA = a;
  p.kp = 0.85;
  b.vx = Math.cos(a) * hsp;
  b.vy = Math.sin(a) * hsp;
  b.vz = sol.vz + gs() * err * 4;
  b.spin = spin;
  b.ts = 0;
  b.intended = q;
  b.passer = p;
  b.passTeam = t;
  b.xc = true;
  b.ozel = 'kesme';
  b.ozelAt = S.time;
  if (ozelHum(p) && !S.solo) S.ctrl = q;
  // Bilgisayarın alıcısı ilk dokunuşta kafa ya da vole vurur. Kullanıcının alıcısı S'ye basarak vurur.
  if (!(q.t.human && !S.demo && S.ctrl === q)) q.airQ = { kind: 'shot', until: S.time + sol.T + 0.7, aim: null, auto: true };
  SFX.play('pass', 0.95, b.x);
  dust(b.x, b.y, 6);
}

/* ---------- ver-kaç (F) ---------- */
function verkacStart(p, dx, dy) {
  if (p.strike) return;
  const q = pickReceiver(p, dx, dy, 'short', 0.35),
    d = q ? HY(q.x - p.x, q.y - p.y) : 0;
  if (!q || q.gk || d < 4 || d > 22) {
    SFX.play('no');
    return;
  }
  if (!ozelCan(p, 'verkac')) return;
  S.ball.intended = q;
  strike(p, Math.atan2(q.y - p.y, q.x - p.x), 0.45, false, () => verkacNow(p, q), 'verkac');
}
function verkacNow(p, q) {
  const t = p.t,
    b = S.ball;
  passNow(p, 'short', q, 0.45);
  ozelUse(p, 'verkac');
  b.v2 = { by: p, at: S.time };
  b.ozel = 'verkac';
  // Koşu: kaleye doğru 12 m, alıcının yanından geçen boşluğa. Kullanıcı yön tuşuyla koşuyu değiştirebilir.
  const gx = oppGoalX(t),
    fx = Math.min(12, Math.abs(gx - p.x) - 4) * t.dir;
  p.v2 = {
    until: S.time + 2.6,
    x: CL(p.x + fx, 3, FW - 3),
    // Savunmacının alıcı tarafından geçilir: koşu alıcıya doğru biraz kayar.
    y: CL(p.y + (q.y - p.y) * 0.45 + (FH / 2 - p.y) * 0.1, 3, FH - 3),
  };
  // Kontrol pası atanda kalır: kullanıcı koşuyu yönetir, top geri gelince onu alır.
  if (ozelHum(p) && !S.solo) {
    S.ctrl = p;
    q.ign = null;
  }
}
/* Ver-kaçta alıcı topu kontrol etmeden ilk dokunuşta geri verir (possess, ball.js). Top koşanın ayağına değil,
   koşusunun önündeki boşluğa (savunmacının arkasına) yuvarlanır: koşan oyuncu ile top aynı anda oraya varır. */
function verkacReturn(q) {
  const b = S.ball,
    t = q.t,
    r = b.v2.by,
    ve = 6,
    rs = maxSpeed(r, 1.25);
  take(q);
  // Koşu yönü: koşan oyuncunun hızı (yön tuşuyla değiştirmiş olabilir), duruyorsa koşu hedefi.
  let ux = r.vx,
    uy = r.vy;
  if (HY(ux, uy) < 2 && r.v2) {
    ux = r.v2.x - r.x;
    uy = r.v2.y - r.y;
  }
  const un = HY(ux, uy) || 1;
  ux /= un;
  uy /= un;
  let L = 6,
    tx = r.x,
    ty = r.y,
    v = 8;
  for (let i = 0; i < 5; i++) {
    tx = CL(r.x + ux * L, 1.5, FW - 1.5);
    ty = CL(r.y + uy * L, 1.5, FH - 1.5);
    v = passSpeed(HY(tx - b.x, ty - b.y), ve);
    L = CL(rs * (rollT(v, ve) + CONTACT) * 0.92, 2.5, 12);
  }
  const err = (0.015 + (1.1 - q.pas) * 0.03) * (cpuT(t) ? S.D.err : 1),
    a = Math.atan2(ty - b.y, tx - b.x) + gs() * err;
  release(q);
  q.kickStyle='verkac';q.windStart=0;q.contactDelay=.04;
  q.kickA = a;
  q.kp = 0.55;
  b.vx = Math.cos(a) * v;
  b.vy = Math.sin(a) * v;
  b.vz = 0;
  b.intended = r;
  b.passer = q;
  b.passTeam = t;
  b.ozel = 'verkac';
  flare(q,'verkac');
  t.st.pas++;
  q.pa = (q.pa || 0) + 1;
  if (ozelHum(r) && !S.solo) S.ctrl = r;
  SFX.play('pass', 0.6, b.x);
}

/* ---------- havada vuruş: kafa (herkes) ve vole (özel) ----------
   Kullanıcı top havadayken S (şut) ya da D (pas) basarsa oyuncu topa gider ve top gelince vurur (p.airQ).
   Top kafa yüksekliğindeyse kafa, tam yukarıdan düşüyor ve bel hizasındaysa (vole hareketi varsa) vole olur. */
function airChance(p) {
  const b = S.ball;
  if (b.owner || S.phase !== 'live' || !S.pred.length || (b.z < 0.3 && b.vz <= 0.5)) return null;
  const sp = maxSpeed(p, 1.2),
    top = 2.7 * (p.tall || 1) + 0.35;
  for (const q of S.pred) {
    if (q.z < 0.35 || q.z > top) continue;
    if (HY(q.x - p.x, q.y - p.y) - 0.8 <= sp * q.t) return q;
  }
  return null;
}
/* Top bu oyuncuya ulaştı: kafa mı, vole mi, yoksa normal kontrol mü? */
function airKind(p, b) {
  const tl = p.tall || 1;
  if (b.z >= 1.2 && b.z < 2.7 * tl + 0.35) return 'head';
  // Tam yukarıdan: top en az 2 m yükselmiş, dik (en az ~27°) düşüyor ve bel hizasında.
  const steep = b.vz < -2 && -b.vz > 0.5 * HY(b.vx, b.vy) && (b.zTop || 0) > 2;
  if (p.airQ.kind === 'shot' && steep && b.z >= 0.35 && hasOzel(p, 'vole') && ozelLeft(p, 'vole') <= 0) return 'vole';
  return null;
}
function airHit(p, kind) {
  const q = p.airQ;
  p.airQ = null;
  if (kind === 'vole') return voleNow(p, q.aim);
  headNow(p, q.kind, q.aim);
}
/* Kafa vuruşu. Şut: kaleye doğru, top aşağı vurulur (yerden sekerek kaleciyi zorlar). Pas: basılan yöndeki arkadaşa. */
function headNow(p, kind, aim) {
  const t = p.t,
    b = S.ball,
    gx = oppGoalX(t),
    inc = HY(b.vx, b.vy);
  if (!(p.head > 0)) p.head = 0.35;
  p.noPick = 0.35;
  b.hdT = S.time;
  b.hdTeam = t;
  b.hdN = (b.hdN || 0) + 1;
  b.last = p;
  b.intended = null;
  b.passTeam = null;
  b.special = null;
  b.shotBy = null;
  b.spin = 0;
  b.ts = 0;
  clearOzel(b);
  if (kind === 'shot') {
    const g = shotTarget(p, aim),
      dist = HY(g.tx - b.x, g.ty - b.y),
      a0 = Math.atan2(g.ty - b.y, g.tx - b.x),
      run = CL((p.vx * Math.cos(a0) + p.vy * Math.sin(a0)) / 6, 0, 1),
      s = Math.min(24, 13 + p.sht * 4 + ((p.tall || 1) - 1) * 6 + (p.ai.hdr ? 1.5 : 0) + inc * 0.15 + run * 1.5),
      err = (0.03 + (1.1 - p.sht) * 0.06 + dist / 400) * (cpuT(t) ? S.D.err : 1),
      a = a0 + gs() * err,
      // Kafa topu aşağı vurur: kaleye 0,1-1,1 m yükseklikte varır (yakında yerden seker, kaleciyi zorlar).
      h = R(0.1, 1.1),
      T = flightT(dist, s);
    p.kickA = a;
    b.vx = Math.cos(a) * s;
    b.vy = Math.sin(a) * s;
    b.vz = CL((h - b.z + (GRAV * T * T) / 2) / T, -9, 5.5);
    if (g.goal) {
      b.shotBy = t;
      t.st.sut++;
      p.ms.sh++;
      // Kaleci yakından ve aşağı vurulan kafayı zor kurtarır (ball.js gkSave).
      b.ozel = 'kafa';
      b.ozelAt = S.time;
    }

  } else {
    const dx = aim ? aim.x : p.fx,
      dy = aim ? aim.y : p.fy,
      q = pickReceiver(p, dx, dy, 'short', 0.4);
    let tx = p.x + dx * 8,
      ty = p.y + dy * 8;
    if (q && HY(q.x - b.x, q.y - b.y) < 22) {
      tx = q.x + q.vx * 0.5;
      ty = q.y + q.vy * 0.5;
      b.intended = q;
      b.passer = p;
      b.passTeam = t;
      t.st.pas++;
      p.pa = (p.pa || 0) + 1;
      if (ozelHum(p) && !S.solo && !q.gk) S.ctrl = q;
    }
    // Top hafifçe yükselir, arkadaşın önüne iner ve yuvarlanır.
    const ddx = tx - b.x,
      ddy = ty - b.y,
      d = HY(ddx, ddy) || 1,
      vz = 1.6,
      T = (vz + Math.sqrt(vz * vz + 2 * GRAV * Math.max(0.3, b.z))) / GRAV,
      v = CL((d / T) * 0.75, 4, 13);
    b.vx = (ddx / d) * v;
    b.vy = (ddy / d) * v;
    b.vz = vz;
  }
  SFX.play('head', 0.9, b.x);
}
/* Vole: top yere değmeden, bel hizasında sert vurulur. Normal tam güçlü şuttan biraz daha hızlı, üstten falsolu
   (kaleye yaklaşınca düşer). Zor bir vuruş olduğu için isabet normal şuttan biraz düşüktür. */
function voleNow(p, aim) {
  const t = p.t,
    b = S.ball;
  ozelUse(p, 'vole');
  const g = shotTarget(p, aim),
    dist = HY(g.tx - b.x, g.ty - b.y),
    a0 = Math.atan2(g.ty - b.y, g.tx - b.x),
    sp = ozelSpeed(p, a0) * 1.08 + HY(b.vx, b.vy) * 0.08,
    err = (0.015 + (1.1 - p.sht) * 0.05 + pressure(p) * 0.02 + dist / 900) * (cpuT(t) ? S.D.err : 1),
    a = a0 + gs() * err,
    ts = R(3, 5),
    T = flightT(dist, sp),
    h = R(0.4, 1.9);
  release(p);
  p.kickA = a;
  p.kt = 1;
  p.kp = 1;
  p.kw = 1;
  p.vol = 0.42;
  p.kickStyle = 'vole';
  b.vx = Math.cos(a) * sp;
  b.vy = Math.sin(a) * sp;
  b.vz = CL((h - b.z + ((GRAV + ts) * T * T) / 2) / T, -4, 9);
  b.ts = ts;
  if (g.goal) {
    b.shotBy = t;
    t.st.sut++;
    p.ms.sh++;
  }
  b.ozel = 'vole';
  b.ozelAt = S.time;
  SFX.play('shot', 1, b.x);
  dust(b.x, b.y, 10);
  slow(0.35, 0.06);
  shake(5);
}
