'use strict';
/* sırt numarasının ve isim etiketinin yüksekliği vücuda göre */
const numY = (p) => {
    const B = bodyOf(p);
    return (0.88 + (B.leg - 1) * 0.45) * B.sc;
  },
  topY = (p) => {
    const B = bodyOf(p);
    return (2.15 + (B.leg - 1) * 0.45) * B.sc;
  };
function drawPlayer(p) {
  const u = cam.ppm,
    b = S.ball;
  let z = 0;
  if (p.head > 0) z = Math.sin((p.head / 0.35) * PI) * 0.55;
  const sx = SX(p.x),
    sy = SY(p.y);
  if (sx < -80 || sx > W + 80 || sy < -120 || sy > H + 80) return;
  const kit = p.t.kit,
    jc = p.gk ? kit.gk : kit.c1,
    sec = p.gk ? '#18221c' : kit.c2;
  const sp = HY(p.vx, p.vy),
    mv = p.gait;
  if (p === S.ctrl && !S.demo) {
    ctx.save();
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = Math.max(2.5, u * 0.09);
    ctx.globalAlpha = 0.7 + 0.3 * Math.sin(S.time * 6);
    ctx.beginPath();
    ctx.ellipse(sx, sy, u * 0.66, u * 0.66 * TILT, 0, 0, PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (b.owner === p) {
    ctx.strokeStyle = jc;
    ctx.lineWidth = Math.max(2, u * 0.07);
    ctx.beginPath();
    ctx.ellipse(sx, sy, u * 0.6, u * 0.6 * TILT, 0, 0, PI * 2);
    ctx.stroke();
  }
  if (p === S.passHi) {
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = 'rgba(255,255,255,.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(sx, sy, u * 0.62, u * 0.62 * TILT, 0, 0, PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  if (p.rar >= 2) {
    const rc = RAR[p.rar].c;
    ctx.save();
    if (p.rar >= 3) {
      const pr = 1 + 0.12 * Math.sin(S.time * 4 + p.ph),
        g = ctx.createRadialGradient(sx, sy, 0, sx, sy, u * 0.95 * pr);
      g.addColorStop(0, rc + '88');
      g.addColorStop(1, rc + '00');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(sx, sy, u * 0.95 * pr, u * 0.95 * pr * TILT, 0, 0, PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = rc;
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = Math.max(1.5, u * 0.05);
    ctx.beginPath();
    ctx.ellipse(sx, sy, u * 0.5, u * 0.5 * TILT, 0, 0, PI * 2);
    ctx.stroke();
    ctx.restore();
    if (p.rar === 4 && Math.random() < 0.06) spark(p.x + R(-0.4, 0.4), p.y, R(0.4, 2), rc);
  }
  // duruş: koşu döngüsü, eğilme, vuruş, sevinç, kaleci duruşu ve uçuşu
  const spr = p.sprintBlend;
  const side = Math.cos(p.bodyAngle);
  const bounce = (1 + Math.cos(2 * p.ph)) * 0.5;
  const po = {
    ph: p.ph,
    mv,
    spr,
    bob: bounce * (0.034 + 0.022 * spr) * mv + 0.009 * (1 - mv) * Math.sin(S.time * 3 + p.i),
    lean: side * mv * (0.095 + 0.05 * spr) + (p.fx - side) * 0.09 * mv,
  };
  if (p.kick > 0) {
    const k = 1 - p.kick / 0.34;
    Object.assign(po, {
      kick: k,
      kw: p.kw || 0.6,
      kp: p.kp == null ? 0.45 : p.kp,
      kt: p.kt || 0,
      mv: 0,
      bob: 0,
    });
    po.hipDrop = 0.06 * Math.sin(Math.min(1, k * 1.7) * PI);
    po.lean = -side * (0.04 + 0.08 * po.kt * po.kp) * Math.sin(Math.min(1, k * 1.4) * PI);
    if (po.kt && po.kp > 0.5 && k > 0.16 && k < 0.62)
      z += Math.sin(((k - 0.16) / 0.46) * PI) * 0.1 * po.kp;
  } // sert şutta vuruştan sonra hafif sıçrama
  else if ((p.pch > 0 || p.charge > 0) && sp < 1.2) {
    const c = p.pch > 0 ? CL(p.pch / 0.78, 0, 1) : CL(p.charge / 1.15, 0, 1);
    Object.assign(po, { wind: c, mv: 0, bob: 0, hipDrop: 0.04 * c });
    po.lean = -side * 0.1 * c;
  }
  if (p.slide > 0)
    Object.assign(po, { kick: 0.33, kw: 0.6, kp: 0.2, kt: 0, mv: 0, bob: 0, armUp: 0.25 });
  if (p.head > 0) {
    po.armUp = 0.45;
    po.legsT = 1;
  }
  const cel = S.phase === 'goal' && S.goalBy && p.t === S.goalBy.t;
  if (cel) {
    po.armUp = 1;
    z += Math.abs(Math.sin(S.time * 7 + p.i * 1.3)) * (p === S.goalBy ? 0.55 : 0.35);
  }
  // kaleci uçuşu: hazırlık (çökme) → sıçrama ve gövdenin yatması → havada süzülme → yere iniş → kalkış
  let dv = 0,
    rotK = 0;
  if (p.gk) {
    if (p.dive > 0) {
      const T = p.diveT || 0.72,
        el = T - p.dive,
        fe = 0.18;
      if (el < 0.06) {
        dv = 3;
        po.crouch = (0.14 * el) / 0.06;
        po.armUp = 0.45;
      } else if (p.dive > fe) {
        dv = 1;
        const fl = CL((el - 0.06) / (T - fe - 0.06), 0, 1),
          hz = 0.3 + 0.85 * CL((p.divZ || 1) / 2.2, 0, 1);
        z += Math.sin(fl * PI) * hz;
        po.armUp = 1;
        po.legsT = 1;
        rotK = eOut(Math.min(1, (el - 0.06) / 0.11));
      } else {
        dv = 2;
        const v = (fe - p.dive) / fe;
        z += Math.sin(Math.min(1, v * 2.2) * PI) * 0.09 * (1 - v);
        po.armUp = 0.75;
        po.legsT = 1;
        rotK = 1;
      }
    } else if (p.getUp > 0) {
      dv = 4;
      rotK = eIO(CL(p.getUp / 0.32, 0, 1));
      po.armUp = 0.35 * rotK;
      po.crouch = 0.08 * (1 - rotK);
    } else if (b.owner !== p && S.phase === 'live' && Math.abs(b.x - ownGoalX(p.t)) < 34) {
      po.crouch = 0.07;
      po.armUp = 0.22;
      po.bob = Math.abs(Math.sin(p.ph * 1.6)) * 0.03 * mv;
    } else if (b.owner === p && inBox(p.t, p.x, p.y)) po.hold = 1;
    if (p.parT > 0 && !(p.dive > 0)) po.armUp = Math.max(po.armUp || 0, 0.95);
  }
  const dsg = p.divX >= 0 ? 1 : -1,
    lay = dv === 1 || dv === 2 || dv === 4;
  const zs = 1 / (1 + z * 0.6);
  ctx.fillStyle = `rgba(0,0,0,${0.3 * zs})`;
  ctx.beginPath();
  ctx.ellipse(
    sx + u * (0.1 + z * 0.25) + (lay ? dsg * u * 0.8 * rotK : 0),
    sy + u * 0.03,
    u * (0.44 + 0.4 * rotK) * (1 + z * 0.2),
    u * 0.2 * (1 + 0.2 * rotK),
    0,
    0,
    PI * 2,
  );
  ctx.fill();
  ctx.save();
  ctx.translate(sx, sy - z * u);
  let rot = 0;
  if (p.slide > 0) {
    const sx2 = p.sdx >= 0 ? 1 : -1;
    rot = -sx2 * 1.2 * Math.max(0.5, Math.abs(p.sdx));
    ctx.translate(sx2 * u * 0.35, -u * 0.12);
  } else if (lay) rot = dsg * 1.5 * rotK;
  else if (p.stun > 0) rot = Math.sin(S.time * 9) * 0.18;
  if (lay) ctx.translate(0, -u * 0.3 * rotK);
  ctx.rotate(rot);
  ctx.scale(u, u);
  if (dv === 1) ctx.scale(1, 1 + 0.12 * rotK);
  const back = Math.sin(p.bodyAngle) < -0.3;
  chibi(p, kit, side, back, 0, po);
  ctx.restore();
  const ny = numY(p),
    ty0 = topY(p);
  if (back && !rot && u > 16) {
    ctx.font = `900 ${Math.round(u * 0.32)}px Nunito,sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(0,0,0,.35)';
    ctx.strokeText(p.num, sx, sy - z * u - u * ny);
    ctx.fillStyle = p.gk ? '#fff' : kit.c2;
    ctx.fillText(p.num, sx, sy - z * u - u * ny);
  }
  if (p.stun > 0) {
    for (let i = 0; i < 3; i++) {
      const a = S.time * 5 + i * 2.1;
      star(sx + Math.cos(a) * u * 0.45, sy - u * ty0 + Math.sin(a) * u * 0.15, u * 0.12, '#ffd23f');
    }
  }
  if (p.boost > 0 && Math.random() < 0.4) spark(p.x, p.y, R(0.2, 1.6), '#3fe0ff');
  if (p.dash > 0 && Math.random() < 0.7) spark(p.x, p.y, R(0.3, 1.8), '#c792ff');
  if (p === S.ctrl && !S.demo) {
    const ty = sy - z * u - u * ty0;
    ctx.font = '900 13px Nunito,sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(0,0,0,.6)';
    const lb = p.num + ' ' + p.name;
    ctx.strokeText(lb, sx, ty - 6);
    ctx.fillStyle = p.rar >= 2 ? RAR[p.rar].c : '#fff';
    ctx.fillText(lb, sx, ty - 6);
    ctx.fillStyle = 'rgba(0,0,0,.5)';
    ctx.fillRect(sx - 18, ty - 4, 36, 4);
    ctx.fillStyle = p.stam > 30 ? '#7bd88f' : '#ff6b6b';
    ctx.fillRect(sx - 18, ty - 4, (36 * p.stam) / 100, 4);
    if (p.charge > 0 || p.pch > 0) {
      const ps = p.pch > 0,
        c = ps ? CL((p.pch - 0.06) / 0.72, 0, 1) : Math.min(1, p.charge / 1.15);
      ctx.fillStyle = 'rgba(0,0,0,.55)';
      rr(sx - 26, ty - 24 - 14, 52, 9, 4);
      ctx.fill();
      ctx.fillStyle = ps
        ? c > 0.75
          ? '#2f6bff'
          : c > 0.4
            ? '#3fa8ff'
            : '#8fd3ff'
        : c > 0.8
          ? '#ff4d1f'
          : c > 0.5
            ? '#ff8a1f'
            : '#ffd23f';
      rr(sx - 25, ty - 23 - 14, Math.max(2, 50 * c), 7, 3);
      ctx.fill();
      txt(
        ps ? (p.pk === 'KeyD' ? 'PAS' : 'ARA PAS') : 'ŞUT',
        sx,
        ty - 44,
        '900 11px Nunito,sans-serif',
        '#fff',
        'center',
      );
    }
  }
}
function star(x, y, r, c) {
  ctx.fillStyle = c;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4,
      rr2 = i % 2 ? r * 0.42 : r;
    ctx.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2);
  }
  ctx.closePath();
  ctx.fill();
}
function drawGhosts() {
  const u = cam.ppm;
  for (const t of S.T)
    for (const p of t.pl)
      for (const g of p.ghosts) {
        const sx = SX(g.x),
          sy = SY(g.y);
        ctx.globalAlpha = g.a * 0.6;
        ctx.fillStyle = '#c792ff';
        rr(sx - 0.31 * u, sy - 1.19 * u, 0.62 * u, 0.6 * u, 0.17 * u);
        ctx.fill();
        circ(sx, sy - 1.56 * u, 0.42 * u);
        ctx.fill();
        ctx.fillRect(sx - 0.2 * u, sy - 0.62 * u, 0.4 * u, 0.6 * u);
      }
  ctx.globalAlpha = 1;
}
function drawBall() {
  const b = S.ball,
    u = cam.ppm,
    sx = SX(b.x),
    sg = SY(b.y),
    sy = SY(b.y, b.z),
    r = Math.max(4, 0.27 * u);
  ctx.fillStyle = `rgba(0,0,0,${0.32 / (1 + b.z * 0.5)})`;
  ctx.beginPath();
  ctx.ellipse(sx + b.z * u * 0.12, sg, r * (1 + b.z * 0.08), r * 0.5 * (1 + b.z * 0.08), 0, 0, PI * 2);
  ctx.fill();
  if (b.special) {
    const c = b.special === 'roket' ? '255,138,31' : '63,224,255';
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 3.2);
    g.addColorStop(0, `rgba(${c},.75)`);
    g.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = g;
    circ(sx, sy, r * 3.2);
    ctx.fill();
  }
  const g = ctx.createRadialGradient(sx - r * 0.35, sy - r * 0.35, r * 0.1, sx, sy, r);
  g.addColorStop(0, S.th.ball ? '#ffc08a' : '#ffffff');
  g.addColorStop(1, S.th.ball || '#c9d2da');
  ctx.fillStyle = g;
  circ(sx, sy, r);
  ctx.fill();
  ctx.save();
  circ(sx, sy, r);
  ctx.clip();
  ctx.fillStyle = '#22262b';
  for (let k = 0; k < 3; k++) {
    const a = b.rot + k * 2.09;
    circ(sx + Math.cos(a) * r * 0.62, sy + Math.sin(a * 1.3) * r * 0.45, r * 0.3);
    ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(20,24,28,.7)';
  ctx.lineWidth = 1.2;
  circ(sx, sy, r);
  ctx.stroke();
}
function drawTrail() {
  const b = S.ball,
    T = b.trail;
  if (T.length < 2) return;
  const u = cam.ppm,
    c = b.special === 'roket' ? '255,120,30' : b.special === 'sihir' ? '63,224,255' : '255,255,255';
  ctx.lineCap = 'round';
  for (let i = 1; i < T.length; i++) {
    const a = i / T.length,
      p = P3(T[i - 1].x, T[i - 1].y, T[i - 1].z),
      q = P3(T[i].x, T[i].y, T[i].z);
    ctx.strokeStyle = `rgba(${c},${a * (b.special ? 0.8 : 0.35)})`;
    ctx.lineWidth = Math.max(1, u * 0.3 * a * (b.special ? 1.6 : 1));
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    ctx.lineTo(q[0], q[1]);
    ctx.stroke();
  }
}
function drawParts() {
  const u = cam.ppm;
  for (const q of S.parts) {
    const x = SX(q.x),
      y = SY(q.y, q.z);
    if (x < -20 || x > W + 20 || y < -20 || y > H + 20) continue;
    const a = CL(q.l / q.m, 0, 1),
      s = q.s * u;
    ctx.globalAlpha = a;
    if (q.k === 0) {
      ctx.fillStyle = q.c;
      circ(x, y, s);
      ctx.fill();
    } else if (q.k === 1) {
      ctx.fillStyle = q.c;
      circ(x, y, s * (1.4 - a * 0.6));
      ctx.fill();
    } else if (q.k === 2) star(x, y, s, q.c);
    else {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(q.r);
      ctx.fillStyle = q.c;
      ctx.fillRect(-s, -s * 0.5, s * 2, s);
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
}
const eB = (x) => {
  const c = 1.70158;
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};
function drawBanners() {
  for (const bn of S.banners) {
    const t = bn.t,
      s = t < 0.3 ? eB(t / 0.3) : 1,
      a = t > bn.d - 0.35 ? Math.max(0, (bn.d - t) / 0.35) : 1;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(W / 2, H * (bn.sm ? 0.2 : 0.3));
    ctx.scale(s, s);
    const fs = CL(W * 0.085, 36, 104) * (bn.sm ? 0.62 : 1);
    ctx.font = `${fs}px "Lilita One",Impact,sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = fs * 0.17;
    ctx.strokeStyle = '#0b1d12';
    ctx.strokeText(bn.tx, 0, 0);
    ctx.fillStyle = bn.c;
    ctx.fillText(bn.tx, 0, 0);
    if (bn.sub) {
      ctx.font = `900 ${Math.round(fs * 0.27)}px Nunito,sans-serif`;
      ctx.lineWidth = 6;
      ctx.strokeText(bn.sub, 0, fs * 0.66);
      ctx.fillStyle = '#fff';
      ctx.fillText(bn.sub, 0, fs * 0.66);
    }
    ctx.restore();
  }
}

function kitChip(x, y, kit) {
  ctx.fillStyle = kit.c1;
  rr(x, y, 18, 22, 5);
  ctx.fill();
  ctx.fillStyle = kit.c2;
  ctx.fillRect(x + 7, y + 2, 4, 18);
  ctx.strokeStyle = 'rgba(0,0,0,.4)';
  ctx.lineWidth = 1;
  rr(x, y, 18, 22, 5);
  ctx.stroke();
}
function txt(s, x, y, font, c, al = 'left') {
  ctx.font = font;
  ctx.fillStyle = c;
  ctx.textAlign = al;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}
function hud() {
  if (S.demo) return;
  const k = CL(W / 1050, 0.66, 1.15),
    w = W / k,
    h = H / k;
  ctx.setTransform(DPR * k, 0, 0, DPR * k, 0, 0);
  const A = S.T[0],
    B = S.T[1];
  ctx.fillStyle = 'rgba(6,24,13,.88)';
  rr(14, 14, 344, 48, 13);
  ctx.fill();
  kitChip(26, 27, A.kit);
  txt(A.kit.k, 52, 38, '900 17px Nunito,sans-serif', '#fff');
  ctx.fillStyle = '#fff';
  rr(100, 20, 92, 36, 9);
  ctx.fill();
  txt(A.score + ' - ' + B.score, 146, 39, '28px "Lilita One",Impact,sans-serif', '#0b1d12', 'center');
  txt(B.kit.k, 204, 38, '900 17px Nunito,sans-serif', '#fff');
  kitChip(246, 27, B.kit);
  const mn = Math.min(90, Math.floor((S.clock / S.dur) * 90));
  ctx.fillStyle = '#ffd23f';
  rr(276, 20, 74, 36, 9);
  ctx.fill();
  txt(
    S.mode === 'practice' ? Math.ceil(S.dur - S.clock) + ' sn' : mn + "'",
    313,
    39,
    '900 20px Nunito,sans-serif',
    '#231a00',
    'center',
  );
  if (SKILLS_ON)
    for (const [t, x] of [
      [A, 14],
      [B, 190],
    ]) {
      ctx.fillStyle = 'rgba(6,24,13,.8)';
      rr(x, 66, 168, 10, 5);
      ctx.fill();
      ctx.fillStyle = t.energy >= 40 ? '#ffd23f' : '#8aa894';
      rr(x + 2, 68, (164 * t.energy) / 100, 6, 3);
      ctx.fill();
    }
  if (S.mode === 'practice') {
    txt(
      A.st.pasOk + '/5 pas   ' + A.st.isa + '/2 isabet   ' + A.score + '/1 gol',
      20,
      80,
      '900 16px Nunito,sans-serif',
      '#fff',
    );
  } else
    txt(
      S.half === 1 ? '1. yarı' : '2. yarı',
      366,
      38,
      '800 13px Nunito,sans-serif',
      'rgba(255,255,255,.85)',
    );
  if (S.ctrl) {
    const p = S.ctrl,
      sk = SKILLS_ON ? SKILLS[p.sk] : null,
      x = 14,
      y = h - 100;
    ctx.fillStyle = 'rgba(6,24,13,.88)';
    rr(x, y, 318, 86, 14);
    ctx.fill();
    const jc = p.gk ? p.t.kit.gk : p.t.kit.c1;
    ctx.fillStyle = jc;
    circ(x + 34, y + 32, 20);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(0,0,0,.35)';
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(0,0,0,.45)';
    ctx.font = '900 18px Nunito,sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeText(p.num, x + 34, y + 33);
    ctx.fillStyle = '#fff';
    ctx.fillText(p.num, x + 34, y + 33);
    txt(p.name, x + 64, y + 24, '900 18px Nunito,sans-serif', '#fff');
    {
      const nw = ctx.measureText(p.name).width,
        rc = RAR[p.rar];
      ctx.font = '900 11px Nunito,sans-serif';
      const tw = ctx.measureText(rc.ad).width + 12;
      ctx.fillStyle = rc.c;
      rr(x + 72 + nw, y + 16, tw, 17, 8);
      ctx.fill();
      txt(rc.ad, x + 78 + nw, y + 25, '900 11px Nunito,sans-serif', '#10180f');
    }
    txt(
      ROLE[p.f.r] + ' · Güç ' + p.ovr + (S.mode === 'career' ? ' · Sv ' + p.lvl : ''),
      x + 64,
      y + 44,
      '800 13px Nunito,sans-serif',
      '#a9d8b6',
    );
    const en = p.t.energy;
    if (sk) {
      const cost = skv(p).cost,
        ready = en >= cost;
      ctx.fillStyle = sk.c;
      circ(x + 22, y + 68, 6);
      ctx.fill();
      txt(
        sk.ad + (p.skl > 1 ? ' ' + p.skl : ''),
        x + 34,
        y + 68,
        '900 14px Nunito,sans-serif',
        ready ? '#fff' : '#a9d8b6',
      );
      ctx.fillStyle = 'rgba(255,255,255,.14)';
      rr(x + 144, y + 62, 40, 14, 5);
      ctx.fill();
      txt('W', x + 164, y + 69, '900 12px Nunito,sans-serif', '#fff', 'center');
      ctx.fillStyle = 'rgba(255,255,255,.1)';
      rr(x + 192, y + 63, 112, 12, 6);
      ctx.fill();
      ctx.fillStyle = ready ? sk.c : '#8aa894';
      rr(x + 193, y + 64, (110 * en) / 100, 10, 5);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillRect(x + 193 + (110 * cost) / 100, y + 61, 2, 16);
      if (ready) {
        ctx.save();
        ctx.globalAlpha = 0.5 + 0.5 * Math.sin(S.time * 7);
        ctx.strokeStyle = sk.c;
        ctx.lineWidth = 2;
        rr(x + 1, y + 1, 316, 84, 14);
        ctx.stroke();
        ctx.restore();
      }
    } else if (!SKILLS_ON)
      txt(
        p.charge > 0
          ? p.shotKey === 'KeyA'
            ? 'Plase'
            : p.shotKey === 'KeyC'
              ? 'Yerden şut'
              : 'Şut'
          : p.pch > 0
            ? p.pk === 'KeyD'
              ? 'Pas'
              : 'Ara pas'
            : plans[S.plan + 1] + ' · ' + (p.nextCut > S.time ? 'Çalım beklemede' : 'Çalım hazır'),
        x + 22,
        y + 68,
        '800 14px Nunito,sans-serif',
        '#ffd23f',
      );
    else if (SKILLS_ON)
      txt(
        p.gk ? 'Kalecinin özel hareketi yok' : 'Özel hareket yok (Ender ve üstü)',
        x + 22,
        y + 68,
        '800 14px Nunito,sans-serif',
        '#a9d8b6',
      );
  }
  const mobile = $('#touch').classList.contains('on');
  const mw = mobile ? 144 : 196,
    mh = mobile ? 90 : 122,
    mx = mobile ? 16 : (w - mw) / 2,
    my = mobile ? 112 : h - mh - 12,
    sc = mw / FW;
  const toastY = mobile ? h - 150 : my - 52;
  ctx.fillStyle = 'rgba(6,24,13,.75)';
  rr(mx - 6, my - 6, mw + 12, mh + 12, 10);
  ctx.fill();
  ctx.fillStyle = 'rgba(72,167,83,.75)';
  ctx.fillRect(mx, my, mw, mh);
  ctx.strokeStyle = 'rgba(255,255,255,.55)';
  ctx.lineWidth = 1;
  ctx.strokeRect(mx, my, mw, mh);
  ctx.beginPath();
  ctx.moveTo(mx + mw / 2, my);
  ctx.lineTo(mx + mw / 2, my + mh);
  ctx.stroke();
  ctx.strokeRect(mx, my + ((FH / 2 - BOXW / 2) * sc * mh) / (FH * sc), BOXD * sc, (BOXW * mh) / FH);
  ctx.strokeRect(mx + mw - BOXD * sc, my + ((FH / 2 - BOXW / 2) * mh) / FH, BOXD * sc, (BOXW * mh) / FH);
  const vw = W / cam.ppm,
    vh = H / (cam.ppm * TILT);
  ctx.strokeStyle = 'rgba(255,255,255,.35)';
  ctx.strokeRect(
    mx + CL(cam.x - vw / 2, 0, FW) * sc,
    my + (CL(cam.y - vh / 2, 0, FH) * mh) / FH,
    Math.min(vw, FW) * sc,
    (Math.min(vh, FH) * mh) / FH,
  );
  for (const t of S.T)
    for (const p of t.pl) {
      const x = mx + CL(p.x, 0, FW) * sc,
        y = my + (CL(p.y, 0, FH) * mh) / FH;
      ctx.fillStyle = p.gk ? t.kit.gk : t.kit.c1;
      circ(x, y, 3.4);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.5)';
      ctx.stroke();
      if (p === S.ctrl) {
        ctx.strokeStyle = '#ffd23f';
        ctx.lineWidth = 2;
        circ(x, y, 5.5);
        ctx.stroke();
        ctx.lineWidth = 1;
      }
    }
  ctx.fillStyle = '#fff';
  circ(mx + CL(S.ball.x, 0, FW) * sc, my + (CL(S.ball.y, 0, FH) * mh) / FH, 2.6);
  ctx.fill();
  for (const tt of S.toasts) {
    const a = tt.t > 1.2 ? (1.6 - tt.t) / 0.4 : 1;
    ctx.globalAlpha = a;
    ctx.font = '900 16px Nunito,sans-serif';
    const tw = ctx.measureText(tt.tx).width + 28;
    ctx.fillStyle = 'rgba(6,24,13,.88)';
    rr(w / 2 - tw / 2, toastY, tw, 34, 17);
    ctx.fill();
    txt(tt.tx, w / 2, toastY + 17, '900 16px Nunito,sans-serif', '#fff', 'center');
    ctx.globalAlpha = 1;
  }
  if (w > 860 && !mobile && CFG.tips !== false) {
    const L = [
      ['Oklar', 'hareket'],
      ['D', 'pas (tut: güç)'],
      ['E', 'ara pas'],
      ['S', 'şut / kay'],
      ['A', 'plase'],
      ['C', 'yerden'],
      ['␣', 'çalım'],
      ['Q', 'değiştir'],
      ['Shift', 'koş'],
      ['V', 'kamera'],
      ['P', 'mola'],
    ];
    const x = w - 150,
      y = 14;
    ctx.fillStyle = 'rgba(6,24,13,.7)';
    rr(x, y, 136, L.length * 19 + 12, 10);
    ctx.fill();
    L.forEach((l, i) => {
      txt(l[0], x + 12, y + 16 + i * 19, '900 12px Nunito,sans-serif', '#ffd23f');
      txt(l[1], x + 56, y + 16 + i * 19, '700 12px Nunito,sans-serif', '#e5f3ea');
    });
  }
  setScreen();
}

function render(rdt) {
  if (!S) return;
  updCam(rdt);
  const shx = Math.sin(S.time * 42) * S.shk * 0.18,
    shy = Math.sin(S.time * 57) * S.shk * 0.12;
  OX = W / 2 - cam.x * cam.ppm + shx;
  OY = H / 2 - cam.y * cam.ppm * TILT + shy;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, cv.width, cv.height);
  if (world3D) {
    world3D.frame(rdt, S);
    return;
  }
  drawPitch();
  setScreen();
  drawWall(-4.9);
  drawEndBoards();
  goalBack(0);
  goalBack(1);
  drawGhosts();
  const items = [];
  for (const t of S.T) for (const p of t.pl) items.push([p.y, p]);
  items.push([S.ball.y + 0.01, 0]);
  items.push([GY2, 1]);
  items.push([GY2 + 0.001, 2]);
  for (const [x, y] of [
    [0, 0],
    [FW, 0],
    [0, FH],
    [FW, FH],
  ])
    items.push([y, { cflag: 1, x, y }]);
  items.sort((a, b) => a[0] - b[0]);
  drawTrail();
  const bo = S.ball.owner,
    gkH = bo && bo.gk && inBox(bo.t, bo.x, bo.y) && !(bo.fy < -0.3);
  for (const it of items) {
    const o = it[1];
    if (o === 0) {
      if (!gkH) drawBall();
    } else if (o === 1) goalFront(0);
    else if (o === 2) goalFront(1);
    else if (o.cflag) drawFlag(o.x, o.y);
    else drawPlayer(o);
  }
  drawParts();
  drawWall(FH + 4.7);
  if (S.th.tint) {
    ctx.fillStyle = S.th.tint;
    ctx.fillRect(0, 0, W, H);
  }
  if (S.th.night) nightFx();
  weather(rdt || 0);
  const vg = ctx.createRadialGradient(
    W / 2,
    H / 2,
    Math.min(W, H) * 0.35,
    W / 2,
    H / 2,
    Math.max(W, H) * 0.75,
  );
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,12,4,.42)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
  if (S.intro && S.time < 1.05) {
    txt(S.th.ad, W / 2, H * 0.86, '900 24px Nunito, sans-serif', '#fff', 'center');
  } else {
    drawBanners();
    hud();
  }
}
