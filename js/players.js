'use strict';
/* ---------- oyuncu çizimi (sahada ve kartlarda ortak) ---------- */
const HSTY = ['Kısa', 'Kazınmış', 'Kabarık', 'Ibik', 'Uzun', 'Topuz', 'Diken'],
  EYES = ['Nokta', 'İri', 'Mutlu', 'Kararlı'],
  BEARD = ['Yok', 'Kirli sakal', 'Sakal', 'Bıyık'],
  ACCS = ['Yok', 'Saç bandı', 'Gözlük', 'Yüz boyası'];
const PATS = ['Orta şerit', 'Çubuklu', 'Yatay', 'Çapraz', 'Yarım', 'Düz'];
function torsoPath() {
  rr(-0.31, -1.19, 0.62, 0.57, 0.17);
}
function kitPat(pt, sec, back) {
  ctx.save();
  torsoPath();
  ctx.clip();
  ctx.fillStyle = sec;
  if (pt === 0) {
    if (back) ctx.fillRect(-0.32, -1.2, 0.64, 0.11);
    else ctx.fillRect(-0.07, -1.2, 0.14, 0.6);
  } else if (pt === 1) {
    for (const x of [-0.26, -0.06, 0.14]) ctx.fillRect(x, -1.2, 0.11, 0.6);
  } else if (pt === 2) {
    ctx.fillRect(-0.32, -1.08, 0.64, 0.12);
    ctx.fillRect(-0.32, -0.86, 0.64, 0.12);
  } else if (pt === 3) {
    ctx.beginPath();
    ctx.moveTo(-0.32, -1.22);
    ctx.lineTo(-0.12, -1.22);
    ctx.lineTo(0.32, -0.8);
    ctx.lineTo(0.32, -0.6);
    ctx.closePath();
    ctx.fill();
  } else if (pt === 4) ctx.fillRect(back ? 0 : -0.32, -1.2, 0.32, 0.6);
  else ctx.fillRect(-0.32, -1.2, 0.64, 0.07);
  ctx.restore();
}
function eyeAt(x, y, t, side) {
  const d = '#1d1d26';
  if (t === 1) {
    ctx.fillStyle = '#fff';
    circ(x, y, 0.088);
    ctx.fill();
    ctx.fillStyle = d;
    circ(x + side * 0.02, y + 0.01, 0.058);
    ctx.fill();
    ctx.fillStyle = '#fff';
    circ(x + side * 0.02 - 0.02, y - 0.02, 0.018);
    ctx.fill();
  } else if (t === 2) {
    ctx.strokeStyle = d;
    ctx.lineWidth = 0.04;
    ctx.beginPath();
    ctx.arc(x, y + 0.04, 0.065, PI * 1.1, PI * 1.9);
    ctx.stroke();
  } else {
    ctx.fillStyle = d;
    circ(x, y, 0.06);
    ctx.fill();
  }
}
/* po (isteğe bağlı duruş):
   ph, mv = koşu döngüsü ve hız (0..1), spr = depar, bob = salınım, lean = eğilme, hipDrop = kalçanın inmesi
   wind = vuruş öncesi geri çekiş (0..1), kick = vuruş ilerlemesi (0..1) ve kw/kp/kt = çekiş, güç, şut mu
   armUp = kollar yukarı (sevinç, kaleci), crouch = çömelme, legsT = bacaklar bitişik ve düz (kaleci uçuşu) */
const LN = (x0, y0, x1, y1) => {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
};
const eIn = (u) => u * u,
  eOut = (u) => 1 - (1 - u) * (1 - u),
  eIO = (u) => (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u));
function chibi(p, kit, side, back, sw, po) {
  const B = bodyOf(p);
  ctx.save();
  ctx.scale(B.sc, B.sc);
  try {
    chibi0(p, kit, side, back, sw, po || {}, B);
  } finally {
    ctx.restore();
  }
}
/* ayağın kalçaya göre hedefi: fwd = bakılan yöne ileri, lift = yerden yükseklik */
function legTarget(s, P, mv, ph) {
  if (P.legsT) return { fwd: -0.04, lift: 0, str: 1 };
  if (P.kick != null) {
    const k = P.kick,
      w0 = P.kw || 0.6,
      pw = P.kp == null ? 0.5 : P.kp,
      fol = P.kt ? 0.5 + 0.5 * pw : 0.18 + 0.3 * pw;
    if (s !== 1) return { fwd: 0.07, lift: 0 };
    if (k < 0.16) {
      const u = eIn(k / 0.16);
      return { fwd: LE(-0.32 * w0, 0.15, u), lift: LE(0.22 * w0, 0.04, u), str: u };
    }
    if (k < 0.5) {
      const u = eOut((k - 0.16) / 0.34);
      return { fwd: LE(0.15, 0.28 + 0.12 * fol, u), lift: LE(0.04, 0.08 + 0.44 * fol, u), str: 1 };
    }
    const u = eIO((k - 0.5) / 0.5);
    return { fwd: LE(0.28 + 0.12 * fol, 0, u), lift: LE(0.08 + 0.44 * fol, 0, u), str: 1 - u };
  }
  if (P.wind != null) {
    const w = P.wind;
    return s === 1 ? { fwd: -0.32 * w, lift: 0.22 * w } : { fwd: 0.05 * w, lift: 0 };
  }
  const a = ph + (s > 0 ? 0 : PI),
    c = Math.cos(a),
    sn = Math.sin(a),
    stride = (0.25 + 0.1 * (P.spr || 0)) * mv;
  let lift = 0;
  if (c > 0)
    lift = c * (0.09 + 0.08 * mv) * mv + Math.max(0, -sn) * c * (0.32 + 0.12 * (P.spr || 0)) * mv;
  return { fwd: sn * stride, lift };
}
const backAtlas = document.querySelector('#backAtlas');
const headAtlas = document.querySelector('#headAtlas');
headAtlas.addEventListener('load', () => {
  if (typeof drawPortraits === 'function' && PRO) drawPortraits();
});
const headTones = [
  '#ce8754',
  '#804425',
  '#f2ad82',
  '#cc824e',
  '#eca776',
  '#753d26',
  '#edaa7a',
  '#b96b40',
  '#804323',
  '#efaa77',
  '#cc8257',
  '#834226',
  '#d18a57',
  '#f0ba96',
  '#874a31',
  '#e2a576',
];
const hairTones = [
  '#321e1c',
  '#2f1916',
  '#b84b16',
  '#201618',
  '#da9e4b',
  '#311916',
  '#191418',
  '#b96b40',
  '#edd2af',
  '#753820',
  '#321d13',
  '#301e18',
  '#211418',
  '#d9cbc2',
  '#211515',
  '#ca8744',
];
function chibi0(p, kit, side, back, sw, P, B) {
  const id = p.portrait ?? (p.num ?? p.no ?? 0) % 16;
  const preset = !p.img && id >= 0 && id < 16 && headAtlas.naturalWidth > 0;
  if (preset)
    p = {
      skin: headTones[id],
      hair: hairTones[id],
      gk: p.gk,
      hs: [6, 0, 2, 0, 0, 2, 0, 1, 1, 2, 5, 2, 3, 6, 0, 0][id],
    };

  const ol = 'rgba(18,22,26,.6)',
    profile = Math.abs(side),
    sideV = profile > 0.45,
    jc = p.gk ? kit.gk : kit.c1,
    sec = p.gk ? '#18221c' : kit.c2,
    hs = p.hs || 0,
    hc = p.hair;
  const sg = side >= 0 ? 1 : -1,
    glove = p.gk ? '#ffffff' : p.skin,
    W = B.w,
    LO = (B.leg - 1) * 0.45;
  const mv = P.mv != null ? P.mv : Math.min(1, Math.abs(sw)),
    ph = P.ph != null ? P.ph : 0;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const hx = side * 0.05,
    hy = -1.56,
    drop = (P.hipDrop || 0) + (P.crouch || 0) * 0.6;
  // bacaklar: kalça-diz-ayak, dizin yeri iki kemikli ters kinematikle bulunur
  const hipY = -0.5 - LO + drop,
    L1 = (0.45 + LO) * 0.54,
    L2 = L1;
  const legs = [-1, 1].map((s) => {
    const T = legTarget(s, P, mv, ph),
      hX = s * LE(0.11 * Math.sqrt(W), 0.06 * W, profile);
    let fX = hX + T.fwd * side + s * 0.015 * (1 - profile);
    let fY = -0.05 - T.lift - Math.max(0, T.fwd) * 0.35 * (1 - profile);
    let dx = fX - hX,
      dy = fY - hipY,
      d = HY(dx, dy);
    const mx = L1 + L2 - 0.002;
    if (d > mx) {
      fX = hX + (dx / d) * mx;
      fY = hipY + (dy / d) * mx;
      dx = fX - hX;
      dy = fY - hipY;
      d = mx;
    }
    const h = Math.sqrt(Math.max(0, L1 * L1 - (d * d) / 4)),
      nx = -dy / (d || 1),
      ny = dx / (d || 1);
    const kX = (hX + fX) / 2 + h * (s * 0.25 * (1 - profile) - nx * side);
    const kY = (hipY + fY) / 2 - h * (0.75 * (1 - profile) + ny * side);
    return { s, hX, fX, fY, kX, kY, lift: T.lift, fwd: T.fwd };
  });
  if (sideV) legs.sort((a, c) => a.s * sg - c.s * sg);
  for (const L of legs) {
    ctx.strokeStyle = ol;
    ctx.lineWidth = 0.2;
    ctx.beginPath();
    ctx.moveTo(L.hX, hipY);
    ctx.lineTo(L.kX, L.kY);
    ctx.lineTo(L.fX, L.fY);
    ctx.stroke();
    ctx.strokeStyle = p.skin;
    ctx.lineWidth = 0.13;
    LN(L.hX, hipY, L.kX, L.kY);
    ctx.strokeStyle = kit.so;
    ctx.lineWidth = 0.135;
    LN(L.kX + (L.fX - L.kX) * 0.1, L.kY + (L.fY - L.kY) * 0.1, L.fX, L.fY);
    const ba = -side * Math.tanh(8 * L.fwd) * Math.min(0.75, L.lift * 2.4);
    ctx.save();
    ctx.translate(L.fX, L.fY + 0.02);
    ctx.rotate(ba);
    ctx.fillStyle = '#16161b';
    ctx.beginPath();
    ctx.ellipse(side * 0.05, 0, 0.105 + profile * 0.035, 0.07, 0, 0, PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.3)';
    ctx.beginPath();
    ctx.ellipse(side * 0.07, -0.03, 0.05, 0.018, 0, 0, PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // üst gövde: bacak boyu kadar yukarıda; salınım ve eğilme kalça etrafında
  ctx.save();
  ctx.translate(0, -LO - (P.bob || 0) + drop);
  if (P.lean) {
    ctx.translate(0, -0.5);
    ctx.rotate(P.lean);
    ctx.translate(0, 0.5);
  }
  const headT = () => {
    ctx.translate(hx, hy);
    ctx.scale(B.hd, B.hd);
    ctx.translate(-hx, -hy);
  };
  if (hs === 4 && !back && !p.img) {
    ctx.save();
    headT();
    ctx.fillStyle = hc;
    rr(hx - 0.47 - side * 0.08, hy - 0.2, 0.94, 0.78, 0.22);
    ctx.fill();
    ctx.restore();
  }
  ctx.save();
  ctx.scale(W, 1);
  ctx.lineWidth = 0.05;
  ctx.strokeStyle = ol;
  ctx.fillStyle = p.gk ? '#18221c' : kit.sh;
  rr(-0.27, -0.68, 0.54, 0.25, 0.08);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,.16)';
  ctx.fillRect(-0.25, -0.5, 0.5, 0.06);
  ctx.restore();
  // kollar: omuz-dirsek-el. Koşarken bacakların tersine sallanır, dirsek bükülür; vuruşta denge için açılır
  const ki =
    P.kick != null ? (P.kick < 0.6 ? 1 : 1 - (P.kick - 0.6) / 0.4) : P.wind != null ? P.wind : 0;
  const arm = (s) => {
    const up = P.armUp || 0,
      phase = ph + (s > 0 ? 0 : PI),
      swing = -Math.sin(phase - 0.12) * mv,
      shX = s * 0.29 * W * (1 - 0.44 * profile),
      shY = -1.04 - swing * 0.024;
    // El, dirseği küçük bir gecikmeyle izler. Ön ve yan pozlar açıyla birlikte karışır.
    const upper = LE(swing * (0.79 + 0.22 * (P.spr || 0)), s < 0 ? 1.35 : -0.92, ki);
    const lower = LE(-Math.sin(phase - 0.38) * mv * 0.88 + 0.18 + 0.93 * mv, s < 0 ? 1.75 : -0.55, ki);
    let eX = shX + Math.sin(upper) * 0.23 * side + s * (0.1 + 0.075 * ki) * (1 - profile),
      eY = shY + 0.22 * Math.cos(upper),
      aX = eX + Math.sin(lower) * 0.22 * side + s * (0.025 - 0.09 * mv + 0.16 * ki) * (1 - profile),
      aY = eY + 0.21 * Math.cos(lower) - (1 - profile) * (0.08 * mv + 0.36 * ki);
    if (up) {
      aX = LE(aX, s * 0.52 * W, up);
      aY = LE(aY, -1.78, up);
      eX = LE(eX, s * 0.44 * W, up);
      eY = LE(eY, -1.42, up);
    }
    // kaleci topu tutuyor: iki el topun iki yanında
    if (P.hold) {
      if (sideV) {
        aX = sg * 0.38;
        aY = -0.99 + (s * sg > 0 ? -0.21 : 0.21);
        eX = LE(shX, aX, 0.45) - sg * 0.04;
        eY = (shY + aY) / 2 + 0.13;
      } else {
        aX = s * 0.25;
        aY = -1.0;
        eX = s * 0.36 * W;
        eY = -0.86;
      }
    }
    ctx.strokeStyle = ol;
    ctx.lineWidth = 0.2;
    ctx.beginPath();
    ctx.moveTo(shX, shY);
    ctx.lineTo(eX, eY);
    ctx.lineTo(aX, aY);
    ctx.stroke();
    const sl = p.gk ? 1 : 0.62,
      mX = LE(shX, eX, sl),
      mY = LE(shY, eY, sl);
    ctx.strokeStyle = p.gk ? jc : p.skin;
    ctx.lineWidth = 0.11;
    LN(eX, eY, aX, aY);
    ctx.strokeStyle = p.skin;
    ctx.lineWidth = 0.12;
    LN(mX, mY, eX, eY);
    ctx.strokeStyle = jc;
    ctx.lineWidth = 0.155;
    LN(shX, shY, mX, mY);
    if (p.gk) {
      ctx.fillStyle = glove;
      ctx.strokeStyle = 'rgba(20,24,30,.85)';
      ctx.lineWidth = 0.035;
      circ(aX, aY, 0.115);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = kit.gk;
      circ(aX, aY, 0.05);
      ctx.fill();
    } else {
      ctx.fillStyle = glove;
      circ(aX, aY, 0.075);
      ctx.fill();
    }
    ctx.fillStyle = jc;
    circ(shX, shY, 0.11);
    ctx.fill();
  };
  const far = sideV ? -sg : 0;
  if (back) {
    arm(-1);
    arm(1);
  } else if (sideV) arm(far);
  ctx.save();
  ctx.scale(W, 1);
  ctx.fillStyle = jc;
  torsoPath();
  ctx.fill();
  if (!p.gk) kitPat(kit.pat || 0, sec, back);
  // formaya ışık ve gölge, yaka
  ctx.save();
  torsoPath();
  ctx.clip();
  {
    const g = ctx.createLinearGradient(-0.31, -1.2, 0.31, -0.62);
    g.addColorStop(0, 'rgba(255,255,255,.2)');
    g.addColorStop(0.45, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(0,0,0,.24)');
    ctx.fillStyle = g;
    ctx.fillRect(-0.35, -1.25, 0.7, 0.7);
  }
  ctx.fillStyle = 'rgba(0,0,0,.18)';
  ctx.fillRect(-0.35, -0.7, 0.7, 0.08);
  if (!back) {
    ctx.fillStyle = sec;
    ctx.beginPath();
    ctx.ellipse((side * 0.04) / W, -1.2, 0.13 / W, 0.07, 0, 0, PI);
    ctx.fill();
  }
  ctx.restore();
  torsoPath();
  ctx.lineWidth = 0.05;
  ctx.strokeStyle = ol;
  ctx.stroke();
  ctx.restore();
  if (P.hold && !back) {
    const bx = sideV ? sg * 0.38 : 0,
      by = -0.99,
      r = 0.27 / B.sc,
      g = ctx.createRadialGradient(bx - r * 0.35, by - r * 0.35, r * 0.1, bx, by, r);
    g.addColorStop(0, '#fff');
    g.addColorStop(1, '#c9d2da');
    ctx.fillStyle = g;
    circ(bx, by, r);
    ctx.fill();
    ctx.fillStyle = '#22262b';
    for (const [ox, oy] of [
      [-0.35, -0.2],
      [0.4, 0.1],
      [-0.05, 0.45],
    ]) {
      circ(bx + ox * r, by + oy * r, r * 0.27);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(20,24,28,.7)';
    ctx.lineWidth = 0.03;
    circ(bx, by, r);
    ctx.stroke();
  }
  if (!back) {
    if (sideV) arm(-far);
    else {
      arm(-1);
      arm(1);
    }
  }
  ctx.save();
  headT();
  // yüklenmiş yapay zekâ yüz görseli: önden ve yandan görselin kendisi, arkadan saç rengiyle çizilmiş ense
  const atlas = back ? backAtlas : headAtlas;
  if (preset && atlas.naturalWidth) {
    const w = atlas.naturalWidth / 4,
      h = atlas.naturalHeight / 4;
    ctx.translate(hx, -1.065);
    ctx.scale((side < -0.12 ? -1 : 1) * (1 - 0.055 * profile), 1);
    ctx.drawImage(
      atlas,
      (id % 4) * w + 1,
      Math.floor(id / 4) * h + 1,
      w - 2,
      h - 2,
      -0.61,
      -1.22,
      1.22,
      1.22,
    );
    ctx.restore();
    ctx.restore();
    return;
  }
  const fim = !back && p.img ? faceImg(p.img) : null;
  if (fim) {
    const iw = fim.naturalWidth,
      ih = fim.naturalHeight,
      k = Math.min(1.08 / iw, 1.22 / ih),
      dw = iw * k,
      dh = ih * k;
    ctx.save();
    ctx.translate(hx, -1.1);
    if (side < -0.2) ctx.scale(-1, 1);
    ctx.drawImage(fim, -dw / 2, -dh, dw, dh);
    ctx.restore();
    ctx.restore();
    ctx.restore();
    return;
  }
  if (hs === 2) {
    ctx.fillStyle = hc;
    circ(hx - side * 0.04, hy - 0.08, 0.57);
    ctx.fill();
  }
  if (hs === 5) {
    ctx.fillStyle = hc;
    circ(hx - side * 0.22, hy - 0.43, 0.16);
    ctx.fill();
  }
  ctx.lineWidth = 0.05;
  ctx.strokeStyle = ol;
  ctx.fillStyle = p.skin;
  circ(hx, hy, 0.42);
  ctx.fill();
  ctx.stroke();
  {
    const g = ctx.createRadialGradient(hx - 0.13, hy - 0.16, 0.04, hx, hy, 0.44);
    g.addColorStop(0, 'rgba(255,255,255,.2)');
    g.addColorStop(0.6, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(0,0,0,.14)');
    ctx.fillStyle = g;
    circ(hx, hy, 0.42);
    ctx.fill();
  }
  if (!back && !sideV) {
    ctx.fillStyle = p.skin;
    for (const s of [-1, 1]) {
      circ(hx + s * 0.41, hy + 0.04, 0.08);
      ctx.fill();
    }
  }
  const band = () => {
    if (p.acc !== 1) return;
    ctx.save();
    circ(hx, hy, 0.43);
    ctx.clip();
    ctx.fillStyle = p.accC || '#e63946';
    ctx.fillRect(hx - 0.5, hy - 0.24, 1, 0.11);
    ctx.restore();
  };
  ctx.fillStyle = hc;
  if (back) {
    if (hs === 1) {
      ctx.globalAlpha = 0.35;
      circ(hx, hy - 0.03, 0.43);
      ctx.fill();
      ctx.globalAlpha = 1;
    } else if (hs === 3) {
      ctx.globalAlpha = 0.3;
      circ(hx, hy - 0.03, 0.43);
      ctx.fill();
      ctx.globalAlpha = 1;
      rr(hx - 0.08, hy - 0.5, 0.16, 0.82, 0.08);
      ctx.fill();
    } else {
      circ(hx, hy - 0.03, 0.44);
      ctx.fill();
      if (hs === 4) {
        rr(hx - 0.4, hy - 0.05, 0.8, 0.62, 0.2);
        ctx.fill();
      }
    }
    band();
  } else {
    if (hs === 1) {
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.ellipse(hx - side * 0.1, hy - 0.14, 0.44, 0.3, 0, PI, PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    } else if (hs === 3) {
      ctx.globalAlpha = 0.3;
      ctx.beginPath();
      ctx.ellipse(hx - side * 0.1, hy - 0.14, 0.44, 0.3, 0, PI, PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.ellipse(hx - side * 0.06, hy - 0.4, 0.1, 0.22, 0, 0, PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.ellipse(
        hx - side * 0.1,
        hy - 0.16,
        hs === 2 ? 0.48 : 0.45,
        hs === 2 ? 0.33 : 0.3,
        0,
        PI,
        PI * 2,
      );
      ctx.fill();
      if (hs === 6)
        for (let i = -2; i <= 2; i++) {
          const x = hx - side * 0.1 + i * 0.16;
          ctx.beginPath();
          ctx.moveTo(x - 0.09, hy - 0.36 + Math.abs(i) * 0.04);
          ctx.lineTo(x + i * 0.03, hy - 0.6 + Math.abs(i) * 0.07);
          ctx.lineTo(x + 0.09, hy - 0.36 + Math.abs(i) * 0.04);
          ctx.fill();
        }
      if (hs === 4) {
        for (const s of [-1, 1])
          if (!sideV || s === -Math.sign(side)) {
            ctx.beginPath();
            ctx.ellipse(hx + s * 0.36 - side * 0.05, hy + 0.05, 0.13, 0.34, 0, 0, PI * 2);
            ctx.fill();
          }
      }
      if (sideV && hs !== 4) {
        ctx.beginPath();
        ctx.ellipse(hx - side * 0.25, hy - 0.04, 0.21, 0.3, 0, 0, PI * 2);
        ctx.fill();
      }
    }
    band();
    const ex = hx + side * 0.17,
      sep = 0.13 * (1 - 0.5 * Math.abs(side)),
      one = Math.abs(side) > 0.88,
      E = one ? [ex + side * 0.07] : [ex - sep, ex + sep],
      ey = hy + 0.05,
      et = p.eye || 0;
    if (p.br === 2) {
      ctx.fillStyle = hc;
      ctx.beginPath();
      ctx.ellipse(hx + side * 0.06, hy + 0.15, 0.35, 0.27, 0, 0, PI);
      ctx.fill();
      ctx.fillStyle = p.skin;
      ctx.beginPath();
      ctx.ellipse(hx + side * 0.12, hy + 0.22, 0.085, 0.045, 0, 0, PI * 2);
      ctx.fill();
    } else if (p.br === 1) {
      ctx.fillStyle = hc;
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.ellipse(hx + side * 0.06, hy + 0.1, 0.39, 0.31, 0, 0, PI);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    for (const x of E) eyeAt(x, ey, et, side);
    if (et === 3) {
      ctx.strokeStyle = '#1d1d26';
      ctx.lineWidth = 0.045;
      for (const x of E) {
        const s = x < ex ? 1 : -1;
        ctx.beginPath();
        ctx.moveTo(x - 0.07, ey - 0.13 + (one ? 0 : s * 0.03));
        ctx.lineTo(x + 0.07, ey - 0.13 - (one ? 0 : s * 0.03));
        ctx.stroke();
      }
    }
    if (p.br === 3) {
      ctx.fillStyle = hc;
      rr(hx + side * 0.15 - 0.11, hy + 0.16, 0.22, 0.065, 0.03);
      ctx.fill();
    }
    if (p.acc === 2) {
      ctx.strokeStyle = p.accC || '#222';
      ctx.lineWidth = 0.035;
      for (const x of E) {
        circ(x, ey, 0.11);
        ctx.stroke();
      }
      if (!one) {
        ctx.beginPath();
        ctx.moveTo(E[0] + 0.11, ey);
        ctx.lineTo(E[1] - 0.11, ey);
        ctx.stroke();
      }
    }
    if (p.acc === 3) {
      ctx.fillStyle = p.accC || '#e63946';
      for (const x of E) {
        rr(x - 0.07, ey + 0.1, 0.14, 0.05, 0.02);
        ctx.fill();
        rr(x - 0.07, ey + 0.17, 0.14, 0.05, 0.02);
        ctx.fill();
      }
    }
    if (!sideV && p.br !== 2) {
      ctx.fillStyle = 'rgba(255,120,120,.28)';
      circ(hx - 0.24, hy + 0.17, 0.07);
      ctx.fill();
      circ(hx + 0.24, hy + 0.17, 0.07);
      ctx.fill();
    }
    if (p.br !== 2 && p.br !== 3) {
      const mx = hx + side * 0.2,
        my = hy + 0.24;
      ctx.strokeStyle = 'rgba(60,25,20,.75)';
      ctx.fillStyle = '#7a2b2b';
      ctx.lineWidth = 0.035;
      if (P.armUp > 0.5 || (P.kick != null && P.kt && P.kick < 0.5)) {
        ctx.beginPath();
        ctx.ellipse(mx, my, 0.07, 0.06, 0, 0, PI * 2);
        ctx.fill();
      } else if (P.kick != null || P.wind != null || P.lean > 0.05 || P.lean < -0.05) {
        LN(mx - 0.05, my, mx + 0.05, my);
      } else {
        ctx.beginPath();
        ctx.arc(mx, my - 0.05, 0.07, PI * 0.25, PI * 0.75);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
  ctx.restore();
}
