'use strict';
/* ---------- insan kontrolü ---------- */
const K = {},
  PR = {},
  UP = {},
  JOY = { x: 0, y: 0 },
  JOY_RUN = 1.3; // joystick bu kadar (yarıçapın 1,3 katı) çekilince depar
const inVec = () => {
  const x = (K.ArrowRight ? 1 : 0) - (K.ArrowLeft ? 1 : 0) + JOY.x,
    y = (K.ArrowDown ? 1 : 0) - (K.ArrowUp ? 1 : 0) + JOY.y,
    n = HY(x, y);
  return n > 0.15 ? [x / n, y / n] : null;
};
function human(p, dt) {
  const b = S.ball,
    has = b.owner === p;
  let ix = (K.ArrowRight ? 1 : 0) - (K.ArrowLeft ? 1 : 0) + JOY.x,
    iy = (K.ArrowDown ? 1 : 0) - (K.ArrowUp ? 1 : 0) + JOY.y,
    n = HY(ix, iy);
  if (n > 1) {
    ix /= n;
    iy /= n;
    n = 1;
  }
  // pası alan oyuncu: pası atarken basılı tutulan yön tuşu alıcıyı yana kaçırmasın; tuş bırakılınca ya da değişince kontrol geri gelir
  if (p.ign) {
    p.ignT -= dt;
    if (n < 0.15 || ix * p.ign[0] + iy * p.ign[1] < 0.85 * n || p.ignT <= 0) p.ign = null;
    else {
      ix = 0;
      iy = 0;
      n = 0;
    }
  }
  const spr = !!(K.ShiftLeft || K.ShiftRight || K.Sprint),
    rest = S.phase === 'restart' && S.rest.p === p,
    hands = has && p.gk;
  if (n > 0.15) {
    p.lin = [ix / n, iy / n];
    p.carryT = 0;
  }
  // Pası karşılama: arkadaşın pası 1,2 sn içinde gelecekse alıcı basılan yönden bağımsız topun geleceği yere gider,
  // top yanından kaçmaz. Tuş topa doğru basılıysa oyuncu hızını korur (2026-12-15).
  let airPt = null;
  const meet =
    !has && !b.owner && b.intended === p && b.passTeam === p.t && S.phase === 'live' ? intercept(p) : null;
  if (rest || hands) {
    p.dvx = p.dvy = 0;
    if (n > 0.15) p.ang = Math.atan2(iy, ix);
  } else if (meet && meet.t < 1.2) {
    seekTo(p, meet.x, meet.y, spr ? 1.25 : 1.1);
  } else if (!has && p.airQ && S.time < p.airQ.until && (airPt = airChance(p))) {
    // Havada vuruş sırada: oyuncu topun vurulabileceği yere gider; yön tuşu yalnızca vuruşun yönünü seçer.
    seekTo(p, airPt.x, airPt.y, spr ? 1.25 : 1.15);
  } else if (n > 0.15) {
    const s =
      maxSpeed(p, spr ? 1.25 : 1) *
      Math.min(1, n * 1.25) *
      (has && p.superWind > 0 ? 0.55 : has && (p.pch > 0 || p.charge > 0) ? 0.88 : 1);
    p.run = spr ? 1.25 : 1;
    p.dvx = (ix / n) * s;
    p.dvy = (iy / n) * s;
  } else if (!has && p.v2 && S.time < p.v2.until && b.owner !== p) {
    // Ver-kaç: pası atan oyuncu tuşa basılmasa da boşluğa koşar (specials.js).
    seekTo(p, p.v2.x, p.v2.y, 1.25);
  } else if (has && p.carryT > 0 && HY(p.vx, p.vy) > 1.5 && !rest) {
    // Pası yeni alan oyuncu tuşa basılmasa da koşusunu yavaşça sürdürür, sonra durur.
    p.carryT -= dt;
    const v = HY(p.vx, p.vy),
      s = Math.min(v, maxSpeed(p, 1) * 0.8);
    p.dvx = (p.vx / v) * s;
    p.dvy = (p.vy / v) * s;
    p.run = 1;
  } else if (!has && !b.owner && b.intended === p) {
    const ic = intercept(p);
    seekTo(p, ic.x, ic.y, 1.1);
  } else if (!has && K.KeyD) {
    if (b.owner && b.owner.t !== p.t) seekTo(p, b.owner.x, b.owner.y, 1.2);
    else if (!b.owner) {
      const ic = intercept(p);
      seekTo(p, ic.x, ic.y, 1.2);
    } else {
      p.dvx = p.dvy = 0;
    }
  } else {
    p.dvx = p.dvy = 0;
    p.run = 1;
  }
  if (p.stun > 0 || p.slide > 0 || p.rec > 0 || p.lunge > 0) return;
  const dx = n > 0.15 ? ix / n : p.fx,
    dy = n > 0.15 ? iy / n : p.fy;
  // Vuruş başladıysa ayak topa değene kadar yeni komut alınmaz.
  if (has && p.strike) return;
  if (has) {
    // Çalım hareketleri: Z makas, X rulet, R ters köşe. Basılı yan tuş çıkılacak tarafı seçer.
    if (p.move) return;
    const mk = PR.KeyZ ? 'makas' : PR.KeyX ? 'rulet' : PR.KeyR ? 'terskose' : PR.KeyC ? 'gokkusagi' : null;
    if (mk && !rest && !hands) {
      const lat = -ix * p.fy + iy * p.fx;
      // Makas ve ters köşede s sahte taraftır, oyuncu karşı tarafa çıkar. Rulette s çıkış tarafıdır.
      const side = Math.abs(lat) > 0.3 ? Math.sign(lat) * (mk === 'rulet' ? 1 : -1) : 0;
      startMove(p, mk, side);
      return;
    }
    // Yön tuşu çalımın tarafını seçer. Savunmacı yine topu alabilir.
    if (PR.Space && !rest && !hands && S.phase === 'live' && S.time >= (p.nextCut || 0)) {
      const side = Math.abs(iy) > 0.2 ? Math.sign(iy) : p.y < FH / 2 ? 1 : -1;
      flare(p,'dribble',.54);
      p.charge = p.pch = 0;
      p.vx = (ix < -0.2 ? -1 : 1) * p.spd * 0.68;
      p.vy = side * p.spd * (0.8 + p.drb * 0.48);
      p.nextCut = S.time + 1.5 - p.drb * 0.5;
      p.cutUntil = S.time + 0.22;
      dust(p.x, p.y, 4);
      return;
    }
    if (rest && S.rest.time < 0.35) return;
    const penalty = rest && S.rest.type === 'penalty';
    const direct = penalty || (rest && S.rest.type === 'free');
    const corner = rest && S.rest.type === 'korner';
    if (hands) p.hold += dt;
    // Özel hareketler (specials.js): F ver-kaç, T kesme orta, G falsolu şut, H ölü yaprak. Pas ya da şut doluyorken basılamaz.
    if (!(p.pch > 0) && !(p.charge > 0) && !(p.superWind > 0) && !hands && S.phase !== 'goal') {
      const free = rest && S.rest.type === 'free',
        aim = n > 0.15 ? { x: ix / n, y: iy / n } : null;
      if (PR.KeyF && !rest) return verkacStart(p, dx, dy);
      if (PR.KeyT && (!rest || corner || free)) return kesmeStart(p, dx, dy);
      if ((PR.KeyG || PR.KeyH) && (!rest || free)) return ozelShotStart(p, PR.KeyG ? 'falso' : 'yaprak', aim);
    }
    // pas: tuş basılı tutuldukça güç dolar, bırakınca atılır (kısa basış = yakına yumuşak, uzun = uzağa sert)
    if (!(p.pch > 0) && !(p.charge > 0)) {
      if (PR.KeyD && !penalty) {
        p.pch = 0.001;
        p.pk = 'KeyD';
      } else if (PR.KeyW && !penalty && !hands) {
        // W: havadan pas (alçak kavisle arkadaşın ayağına iner, 2026-12-15).
        p.pch = 0.001;
        p.pk = 'KeyW';
      } else if ((PR.KeyE && !penalty) || (PR.KeyS && ((rest && !direct) || hands))) {
        p.pch = 0.001;
        p.pk = PR.KeyE ? 'KeyE' : 'KeyS';
      } else if (PR.KeyA && (!rest || direct) && !hands && !(p.superWind > 0)) {
        // A: özel şut (25 sn'de bir). Tek basış yeter: oyuncu hazırlık hareketine girer, sonra tam güçle vurur.
        if (ozelCan(p, 'super')) startSuper(p);
      } else if (PR.KeyS && (!rest || direct) && !hands) {
        p.charge = 0.001;
      }
    }
    // Özel şutun hazırlığı bitince yön tuşunun gösterdiği yere vurulur.
    if (p.superWind > 0 && b.owner === p && tickSuper(p, dt))
      doShoot(p, 1, n > 0.15 && !direct ? { x: ix / n, y: iy / n } : Math.abs(iy) > 0.3 ? iy : null, true);
    if (p.pch > 0 && b.owner === p) {
      if (K[p.pk]) p.pch += dt;
      if (UP[p.pk] || !K[p.pk] || p.pch >= 0.85) {
        const pw = CL((p.pch - 0.06) / 0.72, 0, 1),
          kd = p.pk;
        // D yerden pas, W havadan pas, E orta. Kalecinin elindeki top ve duran topta S uzun toptur.
        const kind = corner ? 'cross' : kd === 'KeyD' ? 'short' : kd === 'KeyW' ? 'chip' : kd === 'KeyE' ? 'cross' : 'long';
        const q = pickReceiver(p, dx, dy, kind === 'short' || kind === 'chip' ? kind : 'cross', pw);
        if (q) doPass(p, kind, q, pw);
        // Önce strike hazırlık pozunu alır. Hedef yoksa da tuş serbest kalır.
        p.pch = 0;
      }
    }
    if (p.charge > 0 && b.owner === p) {
      const key = 'KeyS';
      if (K[key]) p.charge += dt;
      if (UP[key] || !K[key] || p.charge >= 1.15) {
        const pw = CL(0.25 + p.charge * 0.7, 0.25, 1);
        // Şut basılı yön tuşunun yönüne gider (sola basıyorsa sola, sağa basıyorsa sağa).
        doShoot(p, pw, n > 0.15 && !direct ? { x: ix / n, y: iy / n } : Math.abs(iy) > 0.3 ? iy : null);
        p.charge = 0;
      }
    }
    if (b.owner === p && ((rest && S.rest.time > 7) || (hands && p.hold > 5))) {
      if (p.gk) gkDistribute(p);
      else restartAction(p);
    }
  } else {
    p.charge = 0;
    p.pch = 0;
    // Top kaptırıldı: özel şut hazırlığı iptal (bekleme süresi harcanmaz).
    p.superWind = 0;
    const own = b.owner && b.owner.t !== p.t && S.phase === 'live' ? b.owner : null;
    // Top havada geliyorsa S kafa (ya da vole), D kafa pası sırasına alınır (specials.js airQ); kayma yapılmaz.
    const air = !own && (PR.KeyS || PR.KeyD || p.airQ) ? airChance(p) : null;
    if (air && (PR.KeyS || PR.KeyD))
      p.airQ = { kind: PR.KeyS ? 'shot' : 'pass', until: S.time + 1.6, aim: n > 0.15 ? { x: ix / n, y: iy / n } : null };
    else if (p.airQ && !p.airQ.auto && n > 0.15) p.airQ.aim = { x: ix / n, y: iy / n };
    if (p.airQ && air && p.head <= 0 && air.t < 0.18 && air.z > 1.25) p.head = 0.35;
    if (PR.KeyB && S.phase==='live' && b.owner?.t!==p.t && b.z<.7 && ozelCan(p,'kapan')) {
      const d=HY(b.x-p.x,b.y-p.y);
      const aim=d>.15 && d<6.5 && n<.15;
      p.airQ=null;
      ozelUse(p,'kapan');
      startSlide(p,aim?(b.x-p.x)/d:dx,aim?(b.y-p.y)/d:dy,true,true);
    } else if (air && (PR.KeyS || PR.KeyD)) {
      // Sıraya alındı: kayma ya da ayak uzatma yok.
    } else if (PR.KeyS) startSlide(p, dx, dy, true);
    // D: rakip 2 m'den yakınsa ayağını uzatıp topa müdahale eder.
    else if (PR.KeyD && own && p.tcd <= 0 && HY(own.x - p.x, own.y - p.y) < 2.2) startLunge(p);
    if (PR.KeyQ) {
      if(!S.solo) switchCtrl();
      else if(S.phase==='live' && b.owner?.t===p.t && !b.owner.stun && !b.owner.slide){
        const mate=b.owner;
        mate.pend=null;
        doPass(mate,'pass',p);
      }
    }
  }
}
// Otomatik oyuncu değiştirme ayarları: geçiş eşiği (puan), geçişten sonra bekleme (sn), eski oyuncuya dönmeme süresi
// (sn) ve rakibin önünde durma avantajı (m).
const SWITCH = { hyst: 1.5, wait: 0.5, back: 2.5, front: 6 };
function autoSwitch(dt) {
  if (S.solo || S.demo || !S.ctrl) return;
  S.swT -= dt;
  const b = S.ball,
    h = S.T[0];
  if (b.owner && b.owner.t === h) return;
  if (b.intended && b.intended.t === h) return;
  if (S.swT > 0) return;
  // Kural (2026-12-21, kullanıcı isteği): top bizde değilken kontrol, rakibin önünde (rakiple kalemizin arasında)
  // duran oyuncuya, öyle biri yoksa rakibe en yakın oyuncuya geçer (defScore). Oyuncu kayarken, düşmüşken ya da
  // ayak uzatırken değişmez; yeni oyuncu belirgin şekilde daha uygunsa geçer (SWITCH).
  const c = S.ctrl;
  if (c.slide > 0 || c.lunge > 0 || c.fall > 0) return;
  let best = null,
    bs = 1e9;
  for (const q of h.pl) {
    if (q.gk) continue;
    const s = defScore(q);
    if (s < bs) {
      bs = s;
      best = q;
    }
  }
  if (!best || best === c) return;
  // Aynı rakibe karşı az önce bırakılan oyuncuya 2,5 sn geri dönülmez (kontrol iki oyuncu arasında titremesin).
  const tg = b.owner || b.intended || null,
    sw = S.swBack;
  if (sw && sw.p === best && sw.tg === tg && S.time < sw.until && !c.gk && !(c.stun > 0)) return;
  if (c.gk || c.stun > 0 || bs < defScore(c) - SWITCH.hyst) {
    S.swBack = { p: c, tg, until: S.time + SWITCH.back };
    S.ctrl = best;
    S.swT = SWITCH.wait;
  }
}
/* Savunmada kontrol puanı (küçük olan seçilir). Hedef: topu süren rakip, pas yoldaysa pası alacak rakip, yoksa top.
   Rakibin önünde, yani rakipten kalemize doğru 0,5-14 m ileride ve o çizgiye 3-5 m'den yakın duran oyuncu 6 m'ye kadar avantaj alır. */
function defScore(q) {
  const b = S.ball,
    o = b.owner && b.owner.t !== q.t ? b.owner : b.intended && b.intended.t !== q.t ? b.intended : null,
    tx = o ? o.x : b.x,
    ty = o ? o.y : b.y,
    d = HY(q.x - tx, q.y - ty);
  if (!o) return d;
  const gx = ownGoalX(q.t) - tx,
    gy = FH / 2 - ty,
    gl = HY(gx, gy) || 1,
    along = ((q.x - tx) * gx + (q.y - ty) * gy) / gl,
    lat = Math.abs((q.x - tx) * gy - (q.y - ty) * gx) / gl;
  // Avantaj yumuşak geçişlidir: sınırda duran oyuncu yüzünden kontrol iki oyuncu arasında gidip gelmesin.
  const w = CL((5 - lat) / 2, 0, 1) * CL((along - 0.3) / 1.5, 0, 1) * CL((15 - along) / 3, 0, 1);
  return d - SWITCH.front * w;
}
/* Topa en yakın saha oyuncusu (kaleci hariç). withSelf false ise şu an kontrol edilen oyuncu sayılmaz. */
function nearestMate(c, withSelf) {
  const b = S.ball;
  let best = null,
    bd = 1e9;
  for (const q of S.T[0].pl) {
    if (q.gk || (!withSelf && q === c)) continue;
    const d = HY(q.x - b.x, q.y - b.y);
    if (d < bd) {
      bd = d;
      best = q;
    }
  }
  return best;
}

/* ---------- müdahaleler ---------- */
/* Kayarak müdahale. assist: insan oyuncu topa aşağı yukarı doğru kayıyorsa yön topun 0,2 sn sonraki yerine düzeltilir. */
function startSlide(p, dx, dy, assist, power=false) {
  const b = S.ball;
  // Koşarak giren oyuncu daha uzağa kayar; ıslak zeminde de kayma uzar. Savunma puanı yüksek oyuncu daha hızlı kayar.
  const sv = (power?1.38:1)*Math.max(10, HY(p.vx, p.vy) + 4.5) * Math.sqrt(S.th.slip || 1) * (0.85 + 0.3 * p.def);
  if (assist && (b.owner ? b.owner.t !== p.t : b.z < 0.6)) {
    // Ayağın topa varacağı ana göre topun o anki yerine nişan alır.
    const o = b.owner,
      vx = o ? o.vx : b.vx,
      vy = o ? o.vy : b.vy;
    let tx = b.x,
      ty = b.y;
    for (let i = 0; i < 2; i++) {
      const T = CL((HY(tx - p.x, ty - p.y) - 0.65) / (sv * 0.8), 0, 0.4);
      tx = b.x + vx * T;
      ty = b.y + vy * T;
    }
    const d = HY(tx - p.x, ty - p.y);
    if (d > 0.5 && d < 5.5 && (tx - p.x) * dx + (ty - p.y) * dy > Math.cos(1) * d) {
      dx = (tx - p.x) / d;
      dy = (ty - p.y) / d;
    }
  }
  p.powerSlide=power;
  p.slideHit=false;
  p.sv = sv;
  p.slide = 0.45;
  p.sdx = dx;
  p.sdy = dy;
  p.ang = Math.atan2(dy, dx);
  p.fx = dx;
  p.fy = dy;
  p.lunge = 0;
  p.slideFoul = false;
  SFX.play('slide', 0.8, p.x);
}
/* Ayakta müdahale: savunmacı topa doğru bir adım atıp ayağını uzatır. Ayak topa değerse kapma denemesi olur.
   Kaçırırsa dengesini kaybeder; hücumcu bu anı çalımla değerlendirebilir. */
const LUNGE = 0.26;
function startLunge(p) {
  const b = S.ball,
    o = b.owner,
    // Topun 0,15 sn sonraki yerine uzanır.
    a = Math.atan2(b.y + (o ? o.vy : b.vy) * 0.15 - p.y, b.x + (o ? o.vx : b.vx) * 0.15 - p.x);
  p.lunge = LUNGE;
  p.la = a;
  p.lungeHit = false;
  p.jk = 0;
  p.tcd = cpuT(p.t) ? S.D.cd : 0.55;
  p.kick = 0.34;
  p.kickA = a;
  p.kickStyle = 'tackle';
  p.windStart = 0;
  p.contactDelay = LUNGE * .42;
  p.kw = 0.55;
  p.kp = 0.3;
  p.kt = 0;
  SFX.play('touch', 0.25, p.x);
}
function lungeHit(p) {
  if (p.lungeHit) return;
  const b = S.ball,
    fx = p.x + Math.cos(p.la) * 0.6,
    fy = p.y + Math.sin(p.la) * 0.6;
  if (HY(b.x - fx, b.y - fy) > 0.7 || b.z > 0.7) return;
  const q = b.owner;
  if (q && q.t === p.t) return;
  p.lungeHit = true;
  if (!q) {
    // Sahipsiz topa ayak değer: top uzaklaşır.
    if (S.phase !== 'live' || b.special) return;
    b.vx = Math.cos(p.la) * 6 + p.vx * 0.3;
    b.vy = Math.sin(p.la) * 6 + p.vy * 0.3;
    b.last = p;
    b.intended = null;
    b.passTeam = null;
    SFX.play('touch', 0.6, b.x);
    return;
  }
  if (S.phase !== 'live' || q.dash > 0 || (q.gk && inBox(q.t, q.x, q.y))) return;
  let ch = 0.66 + (p.def - q.drb) * 0.5 + ((p.str || 1) - (q.str || 1)) * 0.3 + (cpuT(p.t) ? S.D.tack : 0);
  // Duran ya da sırtı dönük oyuncunun topu daha kolay alınır; koşarak geçen oyuncunun daha zor.
  ch += HY(q.vx, q.vy) < 1.5 ? 0.12 : -CL((HY(q.vx, q.vy) - 4) * 0.04, 0, 0.12);
  if (q.t.human && !S.demo && p.t !== q.t && q === S.ctrl) ch -= 0.05;
  // Çalım sırasında gövdeyle korunan top (rulet) zor alınır.
  if (q.shield) ch -= 0.3;
  if (Math.random() < CL(ch, 0.15, 0.85)) steal(p, q);
  else {
    // Top ayağa değdi ama hücumcu topu korudu: savunmacı dengesini kaybeder.
    p.lunge = Math.min(p.lunge, 0.08);
    p.rec = 0.35;
    SFX.play('touch', 0.45, b.x);
  }
}

/* ---------- hareket ---------- */
/* Oyuncu yere düşer: önce devrilir, kısa süre yerde kalır, sonra kalkar (hud.js ve squad3d.js çizer). */
const FALL = 1.15;
// Düşme eğrisi: 0 ayakta, 1 yerde yatıyor.
const fallK = (q) => eOut(CL((FALL - q.fall) / 0.22, 0, 1)) * eIO(CL(q.fall / 0.35, 0, 1));
function fallDown(q, ax, ay) {
  q.fall = q.stun = FALL;
  q.fallA = Math.atan2(ay, ax);
  q.slide = q.lunge = q.charge = q.pch = 0;
  q.strike = null;
  q.vx = ax * 3;
  q.vy = ay * 3;
  dust(q.x, q.y, 8);
}
/* Kayan oyuncunun ayağı gövdesinin 0,65 m önündedir. Ayak önce topa değerse temiz müdahaledir,
   rakip sonra ayağa takılıp düşse bile faul değildir. Ayak topa değmeden rakibin ayaklarına girerse rakip düşer,
   düştükten sonra hakem düdüğü çalar (S.foul). Savunma puanı yüksek oyuncunun ayağı topa daha kolay ulaşır. */
function slideHit(p) {
  const b = S.ball;
  // Aynı ayak sürüklediği topu her fizik adımında yeniden pas olarak göndermesin.
  if (b.owner === p || p.slideFoul || p.slideHit || b.last?.dragT>0) return;
  const fx = p.x + p.sdx * 0.65,
    fy = p.y + p.sdy * 0.65,
    reachB = (p.powerSlide?.88:.65) + 0.35 * p.def,
    db = HY(b.x - fx, b.y - fy);
  if (b.owner && b.owner.t !== p.t) {
    const q = b.owner;
    if (q.dash > 0 || (q.gk && inBox(q.t, q.x, q.y)) || S.phase !== 'live') return;
    const dq = HY(q.x - fx, q.y - fy);
    if (db < reachB && b.z < 0.6) {
      // Temiz müdahale (2026-12-15): ayak topu yakalar, top kayan ayağın önünde yerde sürüklenir (dragT),
      // sonra kayış yönünde yuvarlanarak uzaklaşır (slideDrag). Ayak hücumcuya da yetişiyorsa hücumcu düşer.
      p.slideHit = true;
      loose(p.vx, p.vy, 0);
      b.z = 0;
      b.last = p;
      p.dragT = SLIDE_DRAG;
      // Topun çıkacağı yön: kayış yönü, hücumcunun koşu yolundan dışarı doğru eğilir.
      // Hücumcunun ileri bileşeni silinir, top onun yanına ve biraz gerisine çıkar.
      const qv = HY(q.vx, q.vy),
        qfx = qv > 0.5 ? q.vx / qv : q.fx,
        qfy = qv > 0.5 ? q.vy / qv : q.fy,
        along = p.sdx * qfx + p.sdy * qfy + 0.35;
      let ox = p.sdx - along * qfx,
        oy = p.sdy - along * qfy;
      const ol = HY(ox, oy) || 1;
      p.dragX = ox / ol;
      p.dragY = oy / ol;
      // Topu kaptıran hücumcu sendeler, top ayaktan çıkana kadar ve biraz sonrasına dek topa dokunamaz.
      if (dq < 0.9) fallDown(q, p.sdx, p.sdy);
      else q.stun = 0.7;
      q.noPick = SLIDE_DRAG + 1;
      S.possT = p.t;
      p.ms.tk++;
      p.t.energy = Math.min(100, p.t.energy + 6);
      SFX.play('tackle');
      dust(b.x, b.y, 10);
      return;
    }
    // Faul: ayak topa değmeden hücumcunun ayaklarına girdi. Kötü savunmacı daha sık çarpar.
    if (!p.slideHit && dq < 0.7 - 0.25 * p.def) {
      p.slideFoul = true;
      fallDown(q, p.sdx, p.sdy);
      q.noPick = 0.8;
      // Top hücumcunun ayağından kaçar; düdük hücumcu yere düştükten sonra çalar.
      loose(q.vx * 0.35 + R(-1, 1), q.vy * 0.35 + R(-1, 1), 0);
      b.last = q;
      SFX.play('tackle');
      S.foul = { at: S.time + 0.55, by: p.t, t: q.t, x: q.x, y: q.y, pen: inBox(p.t, q.x, q.y) };
      return;
    }
  } else if (!b.owner && b.z < 0.6 && db < reachB + 0.15 && !b.special && S.phase === 'live') {
    p.slideHit = true;
    b.vx = p.sdx * 8;
    b.vy = p.sdy * 8;
    b.last = p;
    b.intended = null;
    p.noPick = 0.15;
    SFX.play('pass', 0.5, b.x);
  }
}
/* Kayarak top çalma: top ayağın önünde SLIDE_DRAG sn sürüklenir, çimden toz kalkar, sonra ayaktan çıkıp
   kayış yönünde (biraz yana sapmayla) yuvarlanarak uzaklaşır. Bu sırada rakip topa dokunamaz. */
const SLIDE_DRAG = 0.24;
function slideDrag(p, dt) {
  const b = S.ball;
  if (b.owner || b.last !== p || S.phase !== 'live' || b.z > 0.3) {
    p.dragT = 0;
    return;
  }
  p.dragT -= dt;
  const fx = p.x + p.sdx * 0.78,
    fy = p.y + p.sdy * 0.78,
    k = -Math.expm1(-30 * dt);
  b.x += (fx - b.x) * k;
  b.y += (fy - b.y) * k;
  b.vx = p.vx;
  b.vy = p.vy;
  b.z = b.vz = 0;
  for (const q of other(p.t).pl) if (HY(q.x - b.x, q.y - b.y) < 2.5) q.noPick = Math.max(q.noPick, 0.25);
  // Kayan oyuncu da topu ayağında tutmaz; top ayaktan çıktıktan sonra kısa süre alamaz.
  p.noPick = Math.max(p.noPick, 0.3);
  if (Math.random() < dt * 40) dust(b.x, b.y, 1);
  if (p.dragT <= 0) {
    p.dragT = 0;
    // Yakında arkadaş yoksa top ayaktan yavaşça 1,5-2 m öne çıkar; kayan oyuncu hemen kalkıp topu alır (2026-12-15).
    let s = R(2.3, 2.8),
      side = R(-0.2, 0.2),
      ux = p.dragX ?? p.sdx,
      uy = p.dragY ?? p.sdy;
    // Kayış yönünden en fazla 110° sapan, 22 m içindeki en yakın takım arkadaşına doğru yuvarlanır.
    let mate = null,
      md = 22;
    for (const q of p.t.pl) {
      if (q === p || q.gk) continue;
      const dx = q.x - b.x,
        dy = q.y - b.y,
        d = HY(dx, dy);
      // Rakiplerden biri o arkadaştan topa daha yakınsa ona gönderilmez.
      if (other(p.t).pl.some((o) => !o.gk && !(o.stun > 0) && HY(o.x - b.x, o.y - b.y) < d * 0.6)) continue;
      if (d > 3 && d < md && (dx * ux + dy * uy) / d > Math.cos(1.9)) {
        md = d;
        mate = q;
      }
    }
    if (mate) {
      ux = (mate.x - b.x) / md;
      uy = (mate.y - b.y) / md;
      // Top arkadaşa yaklaşık 2,5 m/s ile varacak hızda yuvarlanır (zemin sürtünmesi stepBall ile denenir).
      for (s = 5; s < 13; s += 0.25) {
        const o = { x: 0, y: 0, z: 0, vx: s, vy: 0, vz: 0 };
        let i = 0;
        while (o.x < md && o.vx > 2.5 && i++ < 200) stepBall(o, 0.05);
        if (o.x >= md) break;
      }
      side = R(-0.06, 0.06);
      b.intended = mate;
    } else b.intended = p;
    // Top bizim takımın sayılır: rakip bilgisayar topa geç tepki verir (lateRead, ai.js).
    b.passTeam = p.t;
    b.passer = p;
    b.vx = (ux - uy * side) * s;
    b.vy = (uy + ux * side) * s;
    b.relT = 0;
    p.noPick = 0.12;
    // Yakındaki rakipler müdahaleye şaşırır, topa bir an geç tepki verir.
    for (const q of other(p.t).pl) if (!q.gk && HY(q.x - b.x, q.y - b.y) < 5) q.noPick = Math.max(q.noPick, 0.65);
    SFX.play('touch', 0.5, b.x);
    dust(b.x, b.y, 5);
  }
}
/* Faulden sonra düdük: rakip yere düşünce çalar. Bu arada top başka yere gitse de serbest vuruş ya da penaltı verilir. */
function callFoul() {
  const f = S.foul,
    b = S.ball;
  S.foul = null;
  // Top bu arada auta çıktıysa da faul geçerlidir; gol olduysa avantaj sayılır.
  if (S.phase !== 'live' && S.phase !== 'dead') return;
  f.by.st.fouls++;
  S.phase = 'dead';
  S.deadT = 1.1;
  S.next = { type: f.pen ? 'penalty' : 'free', t: f.t, x: f.x, y: f.y };
  b.owner = null;
  b.ast = null;
  b.intended = null;
  b.shotBy = null;
  b.vx *= 0.3;
  b.vy *= 0.3;
  SFX.play('whistle');
  banner(f.pen ? 'PENALTI' : 'FAUL · SERBEST VURUŞ', '#ffd23f', f.t.kit.ad);
}
function dashHit(p) {
  for (const q of other(p.t).pl) {
    if (q.gk || p.hitSet.has(q)) continue;
    const dx = q.x - p.x,
      dy = q.y - p.y,
      d = HY(dx, dy);
    if (d < p.drad) {
      p.hitSet.add(q);
      q.stun = 1.3;
      q.vx = (dx / (d || 1)) * 5;
      q.vy = (dy / (d || 1)) * 5;
      q.slide = 0;
      for (let i = 0; i < 10; i++) spark(q.x, q.y, 1.5, '#c792ff');
    }
  }
}
function movePlayer(p, dt) {
  if (S.phase === 'restart' && S.rest.type === 'penalty' && p !== S.rest.p) {
    p.vx = p.vy = p.dvx = p.dvy = 0;
    return;
  }
  tickStrike(p, dt);
  p.tcd -= dt;
  p.noPick -= dt;
  p.boost -= dt;
  if (p.head > 0) p.head -= dt;
  if (p.vol > 0) p.vol -= dt;
  if (p.thr > 0) p.thr -= dt;
  if (p.hop > 0) p.hop -= dt;
  if (p.getUp > 0) p.getUp -= dt;
  if (p.parT > 0) p.parT -= dt;
  // Çalıma kanıp ters ayakta kalma süresi (ai.js aiTackle, moves.js).
  if (p.wrongT > 0) p.wrongT -= dt;
  if (p.dragT > 0) slideDrag(p, dt);
  let fixed = false;
  // Çalım sürüyorsa oyuncunun hızını ve yönünü çalım belirler (moves.js).
  if (p.move && moveStep(p, dt)) {
    fixed = true;
  } else if (p.stun > 0) {
    p.stun -= dt;
    if (p.fall > 0) p.fall -= dt;
    p.vx *= Math.pow(0.05, dt);
    p.vy *= Math.pow(0.05, dt);
    fixed = true;
  } else if (p.slide > 0) {
    p.slide -= dt;
    // Kayış hızla başlar, çimde sürtünerek yavaşlar.
    const k = 0.25 + 0.75 * (Math.max(0, p.slide) / 0.45) ** 1.5;
    p.vx = p.sdx * (p.sv || 11.5) * k;
    p.vy = p.sdy * (p.sv || 11.5) * k;
    slideHit(p);
    // Topa değmeyen kayış daha uzun toparlanma ister.
    if (p.slide <= 0) {
      // Topu temiz alan oyuncu çabuk kalkar (top önünde bekliyor).
      p.rec = p.slideHit ? (p.powerSlide?.06:.15) : .7;
      dust(p.x, p.y, 3);
    }
    fixed = true;
  } else if (p.lunge > 0) {
    p.lunge -= dt;
    // Ayak uzatma: kısa ve hızlı bir adım, sonra fren.
    const k = Math.max(0, p.lunge) / LUNGE,
      s = 1.5 + 6 * k;
    // Hamlenin ilk yarısında ayak topu biraz takip eder.
    if (k > 0.5 && !p.lungeHit) {
      const b = S.ball,
        da = Math.atan2(b.y - p.y, b.x - p.x) - p.la;
      p.la += CL(Math.atan2(Math.sin(da), Math.cos(da)), -3.5 * dt, 3.5 * dt);
      p.kickA = p.la;
    }
    p.vx = Math.cos(p.la) * s;
    p.vy = Math.sin(p.la) * s;
    lungeHit(p);
    if (p.lunge <= 0 && !p.lungeHit) p.rec = Math.max(p.rec, 0.22);
    fixed = true;
  } else if (p.rec > 0) {
    p.rec -= dt;
    p.vx *= Math.pow(0.02, dt);
    p.vy *= Math.pow(0.02, dt);
    fixed = true;
  } else if (p.dash > 0) {
    p.dash -= dt;
    p.vx = p.ddx * 14;
    p.vy = p.ddy * 14;
    dashHit(p);
    p.gT -= dt;
    if (p.gT <= 0) {
      p.gT = 0.035;
      p.ghosts.push({ x: p.x, y: p.y, a: 0.6 });
    }
    fixed = true;
  } else if (p.dive > 0) {
    const pd = p.dive;
    p.dive -= dt;
    // uçuş: hız korunur; yere iniş: toz, tok ses, hafif sarsıntı, kısa toparlanma
    if (p.dive > 0.18) {
      p.vx *= Math.pow(0.55, dt);
      p.vy *= Math.pow(0.55, dt);
    } else {
      p.vx *= Math.pow(0.0005, dt);
      p.vy *= Math.pow(0.0005, dt);
    }
    if (pd > 0.18 && p.dive <= 0.18) {
      dust(p.x, p.y, 10);
      SFX.play('land', 1, p.x);
      shake(2.5);
    }
    if (p.dive <= 0) {
      p.rec = 0.25;
      p.getUp = 0.32;
    }
    fixed = true;
  } else if (S.phase === 'restart' && S.rest.p === p) {
    p.vx = p.vy = 0;
    fixed = true;
  }
  if (p.kick > 0) p.kick -= dt;
  if (!fixed && p.kick > 0) {
    // vuruş anı: oyuncu durmaz, adımını yavaşlatarak vurur (hızı yaklaşık yarıya iner)
    const k = Math.pow(0.06, dt);
    p.vx *= k;
    p.vy *= k;
    fixed = true;
  }
  if (p.cutUntil > S.time && S.ball.owner === p) fixed = true;
  if (!fixed) {
    // Hız puanı yüksek oyuncu daha çabuk hızlanır.
    const response = (S.ball.owner === p ? 6.9 : 9.6) * (p.acceleration || 1) * (S.th.slip || 1);
    const a = -Math.expm1(-response * dt);
    p.vx += (p.dvx - p.vx) * a;
    p.vy += (p.dvy - p.vy) * a;
  }
  const sp = HY(p.vx, p.vy);
  // kondisyon: yalnızca gerçek depar (normal hızın üstü) tüketir; yürürken ve dururken hızlı dolar
  const fit = p.fit ?? 100;
  if (p.run > 1.1 && sp > p.spd * 1.04) p.stam = Math.max(0, p.stam - 8 * (1.45 - p.kon) * dt);
  else p.stam = Math.min(100, p.stam + (sp < p.spd * 0.6 ? 16 : 10) * (0.55 + 0.45 * fit / 100) * dt);
  // Maç boyu kondisyon: yürümek az, koşmak orta, depar çok yorar. Kondisyon puanı yüksek olan daha az yorulur.
  // Maç süresine göre ölçeklenir; ortalama oyuncu maçı yaklaşık %70 kondisyonla bitirir.
  if (S.phase === 'live' && S.mode !== 'practice' && sp > 1.5) {
    const r = sp / p.spd,
      use = r < 0.7 ? r * 0.35 : p.run > 1.1 && sp > p.spd * 1.04 ? 2.4 : r;
    p.fit = Math.max(30, fit - use * (1.75 - 1.5 * p.kon) * (59 / Math.max(60, S.dur)) * dt);
  }
  p.x = CL(p.x + p.vx * dt, -3, FW + 3);
  p.y = CL(p.y + p.vy * dt, -2.5, FH + 2.5);
  // Kale vuruşunda rakip ceza alanına giremez: kullanıcının oyuncusu da kenarda durur, içerideki oyuncu dışarı yürür.
  if (S.phase === 'restart' && S.rest.type === 'aut' && p.t !== S.rest.t && inBox(S.rest.t, p.x, p.y)) {
    const px = p.x - p.vx * dt,
      py = p.y - p.vy * dt;
    if (!inBox(S.rest.t, px, py)) {
      p.x = px;
      p.y = py;
    } else {
      // Zaten içerideyse (kullanıcının oyuncusu da) en yakın kenardan dışarı yürür, daha derine giremez (2026-12-15).
      const o = autOut(p, px, py),
        dx = o[0] - px,
        dy = o[1] - py,
        d = HY(dx, dy) || 1,
        out = ((p.x - px) * dx + (p.y - py) * dy) / d;
      if (out < 0) {
        p.x = px;
        p.y = py;
      }
      const step = Math.min(d, 4.5 * dt);
      p.x += (dx / d) * step;
      p.y += (dy / d) * step;
    }
  }
  // Santrada rakip orta yuvarlağa ve rakip yarı sahaya giremez (kullanıcının oyuncusu da).
  const kco = koOut(p, p.x, p.y);
  if (kco) {
    p.x = kco[0];
    p.y = kco[1];
  }
  if (p.gk && S.ball.owner === p) p.x = CL(p.x, 0.8, FW - 0.8);
  // Kaleci uçtuktan sonra filenin içine girmez.
  else if (p.gk) p.x = CL(p.x, 0.25, FW - 0.25);
  if (sp > 5.2 && !S.demo && Math.random() < dt * 5) dust(p.x - p.vx * 0.05, p.y - p.vy * 0.05, 1);
  let ta = null;
  if (
    p.move ||
    p.slide > 0 ||
    p.dash > 0 ||
    p.stun > 0 ||
    (S.phase === 'restart' && S.rest.p === p)
  ) {
  } else if (p.dive > 0 || p.getUp > 0) ta = p.t.dir > 0 ? 0 : PI;
  else if (p.kick > 0 && p.kickA != null) ta = p.kickA;
  else if (S.phase==='goal' && p===S.goalBy && S.stT<2.25)
    ta=S.celebrateSide*PI/2;
  // Kaleci kalede yan adım atarken de topu takip eder.
  else if (p.gk && S.ball.owner !== p && inBox(p.t,p.x,p.y)) ta = Math.atan2(S.ball.y-p.y,S.ball.x-p.x);
  // Oyalayan savunmacı yan adım atarken yüzünü topa dönük tutar.
  else if (p.jkF > S.time) ta = Math.atan2(S.ball.y - p.y, S.ball.x - p.x);
  else if (sp < 1.1 && HY(p.dvx, p.dvy) > 2) ta = Math.atan2(p.dvy, p.dvx);
  else if (sp > 0.6) ta = Math.atan2(p.vy, p.vx);
  else if (S.ball.owner !== p) ta = Math.atan2(S.ball.y - p.y, S.ball.x - p.x);
  if (ta !== null) {
    let d = ta - p.ang;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    const rate = (p.kick > 0 && p.kickA != null ? 18 : S.ball.owner === p ? 10 : 14) * dt;
    p.ang += CL(d * -Math.expm1(-18 * dt), -rate, rate);
  }
  p.fx = Math.cos(p.ang);
  p.fy = Math.sin(p.ang);
  // Koşu ritmi adım boyuna bağlı. Omuzlar yön değişimini ayaklardan biraz sonra tamamlar.
  const turn = p.ang - p.bodyAngle;
  const lag = Math.atan2(Math.sin(turn), Math.cos(turn));
  p.lean = LE(p.lean || 0, CL(lag,-.85,.85)*p.gait, -Math.expm1(-10*dt));
  p.bodyAngle += lag * -Math.expm1(-(p.kick>0?21:15)*dt);
  p.gait += (CL(sp / 5.2, 0, 1) - p.gait) * -Math.expm1(-14 * dt);
  p.sprintBlend += (CL((sp / p.spd - 0.72) / 0.5, 0, 1) - p.sprintBlend) * -Math.expm1(-10 * dt);
  // Geri ve yan koşuda ayaklar, başın değil gerçek hareketin yönünde açılır.
  const facingX = Math.cos(p.bodyAngle), facingY = Math.sin(p.bodyAngle);
  const kStep = -Math.expm1(-16*dt);
  p.lateral = LE(p.lateral||0, (p.vx*facingY - p.vy*facingX)/Math.max(1,sp), kStep);
  p.forward = LE(p.forward??1, sp<1?1:(p.vx*facingX + p.vy*facingY)/sp, kStep);
  p.balance = LE(p.balance||0,p.mLean||0,-Math.expm1(-24*dt));
  p.dip = LE(p.dip||0,p.mCrouch||0,-Math.expm1(-25*dt));
  const cadence = 2.85 - 0.44 * p.gait - 0.42 * p.sprintBlend;
  p.ph += (sp * dt * cadence) / (p.bd ? p.bd.leg * p.bd.sc : 1);
  for (const g of p.ghosts) g.a -= dt * 2.2;
  if (p.ghosts.length && p.ghosts[0].a <= 0) p.ghosts = p.ghosts.filter((g) => g.a > 0);
}
function separate() {
  const A = S.T[0].pl.concat(S.T[1].pl);
  for (let i = 0; i < A.length; i++)
    for (let j = i + 1; j < A.length; j++) {
      const a = A[i],
        c = A[j],
        dx = c.x - a.x,
        dy = c.y - a.y,
        d = HY(dx, dy);
      // Aynı omuz mücadelesinde yeniden ses için önce oyuncuların ayrılması gerekir.
      if(a.t!==c.t && S.phase==='live' && !S.demo){
        const contacts=a.contacts??=new WeakSet();
        if(d>1.15)contacts.delete(c);
        if(d<.85 && d>1e-4 && !contacts.has(c)){
          contacts.add(c);
          const speed=((a.vx-c.vx)*dx+(a.vy-c.vy)*dy)/d;
          if(speed>2)SFX.play('tackle',CL(speed/9,.32,.92),(a.x+c.x)/2);
        }
      }
      if (d < 0.85 && d > 1e-4) {
        const k = (0.85 - d) / d,
          ma = a.str || 1,
          mc = c.str || 1,
          wa = mc / (ma + mc),
          wc = ma / (ma + mc);
        a.x -= dx * k * wa;
        a.y -= dy * k * wa;
        c.x += dx * k * wc;
        c.y += dy * k * wc;
      }
    }
}

/* ---------- ana güncelleme ---------- */
function halfTime() {
  enterSubs();
  S.phase = 'half';
  S.stT = 3;
  S.ball.owner = null;
  loose(0, 0, 0);
  SFX.play('long');
  banner('DEVRE ARASI', '#ffd23f', 'İkinci yarı birazdan');
  if (!S.demo) togglePause();
}
function fullTime() {
  S.phase = 'over';
  S.stT = S.demo ? 2.5 : 2;
  S.ball.owner = null;
  loose(0, 0, 0);
  SFX.play('long');
  banner('MAÇ BİTTİ', '#ffd23f', S.T[0].score + ' - ' + S.T[1].score);
}
function update(rdt) {
  if(S.lesson?.waiting){
    if(!Object.values(PR).some(Boolean)&&!JOY.x&&!JOY.y)return;
    S.lesson.waiting=false;
  }
  S.time += rdt;
  trackPlay();
  if (S.slowT > 0) {
    S.slowT -= rdt;
    S.ts = LE(S.ts, S.slowTo, 0.25);
  } else S.ts = LE(S.ts, 1, -Math.expm1(-(S.phase === 'goal' ? 5 : 22) * rdt));
  const dt = rdt * S.ts;
  S.shk *= Math.pow(0.015, rdt);
  S.net[0] *= Math.pow(0.15, rdt);
  S.net[1] *= Math.pow(0.15, rdt);
  updFx(dt, rdt);
  const ph = S.phase;
  if (ph === 'live' || ph === 'restart') {
    S.clock += dt;
    if (ph === 'restart') S.rest.time += dt;
    for (const t of S.T) t.energy = Math.min(100, t.energy + 3.2 * dt);
    const ow = S.ball.owner || S.ball.last;
    if (ow && ph === 'live') ow.t.st.pos += dt;
    if (S.mode !== 'practice' && S.half === 1 && S.clock >= S.dur / 2) {
      halfTime();
      return;
    }
    if (S.clock >= S.dur) {
      fullTime();
      return;
    }
  } else if (ph === 'dead') {
    S.deadT -= rdt;
    if (S.deadT <= 0) {
      applyRestart(S.next);
      return;
    }
  } else if (ph === 'goal') {
    S.stT -= rdt;
    if (S.stT <= 0) {
      kickoff(S.kickT);
      SFX.play('whistle');
      return;
    }
  } else if (ph === 'half') {
    S.stT -= rdt;
    if (S.stT <= 0) {
      S.half = 2;
      kickoff(other(S.firstKick));
      SFX.play('whistle');
      return;
    }
  } else if (ph === 'over') {
    S.stT -= rdt;
    if (S.stT <= 0) {
      if (S.demo) {
        newMatch('demo');
        return;
      }
      if (!S.endShown) {
        S.endShown = true;
        showEnd();
      }
    }
  }
  if (S.foul && (S.phase !== 'live' || S.time >= S.foul.at)) callFoul();
  predict();
  for (const t of S.T) {
    if (ph === 'goal' || ph === 'half' || ph === 'over') celebratePlan(t);
    else plan(t, dt);
  }
  if (!S.demo && S.ctrl && (ph === 'live' || ph === 'restart' || ph === 'dead')) human(S.ctrl, dt);
  for (const t of S.T) for (const p of t.pl) movePlayer(p, dt);
  separate();
  if (S.ball.owner) possess(dt);
  passAssist(dt);
  ballUpdate(dt);
  if (!S.ball.owner) possess(dt);
  if (ph === 'live') autoSwitch(dt);
  S.passHi = null;
  if (!S.demo && S.ctrl && S.ball.owner === S.ctrl) {
    const p = S.ctrl,
      l =
        p.lin && (K.ArrowUp || K.ArrowDown || K.ArrowLeft || K.ArrowRight || JOY.x || JOY.y)
          ? p.lin
          : [p.fx, p.fy];
    const kind =
      S.phase === 'restart' && S.rest.type === 'korner'
        ? 'cross'
        : p.pch && p.pk !== 'KeyD'
          ? 'cross'
          : 'short';
    S.passHi = pickReceiver(p, l[0], l[1], kind, CL(((p.pch || 0) - 0.06) / 0.72, 0, 1));
  }
}
