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
  if(p.rar>=2){
    const color=RAR[p.rar].c,k=auraPower(p,S.time),r=u*(.78+k*.21);
    ctx.save();ctx.translate(sx,sy);ctx.scale(1,.32);
    const glow=ctx.createRadialGradient(0,0,0,0,0,r);
    glow.addColorStop(0,color);glow.addColorStop(1,color+'00');
    ctx.globalAlpha=.42+k*.28;ctx.fillStyle=glow;ctx.fillRect(-r,-r,2*r,2*r);
    ctx.strokeStyle=color;ctx.lineWidth=1.5+k;ctx.beginPath();
    ctx.arc(0,0,r*.78,0,PI*2);ctx.stroke();ctx.restore();
  }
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
    } else if (b.owner === p && gkHands(p)) po.hold = 1;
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
  else if (p.fall > 0) {
    // Yere düşme: hızla devrilir, yerde kalır, sonra kalkar.
    const k = fallK(p);
    rot = (Math.cos(p.fallA) >= 0 ? 1 : -1) * 1.45 * k;
    ctx.translate(0, -u * 0.3 * k);
  } else if (p.stun > 0) rot = Math.sin(S.time * 9) * 0.18;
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
  if (p.stun > 0 && !(p.fall > 0)) {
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
    const lb = p.num + ' ' + shortName(p.name);
    ctx.strokeText(lb, sx, ty - 6);
    ctx.fillStyle = p.rar >= 2 ? (RAR[p.rar].ink || RAR[p.rar].c) : '#fff';
    ctx.fillText(lb, sx, ty - 6);
    ctx.fillStyle = 'rgba(0,0,0,.5)';
    ctx.fillRect(sx - 18, ty - 4, 36, 4);
    ctx.fillStyle = p.stam > 30 ? '#7bd88f' : '#ff6b6b';
    ctx.fillRect(sx - 18, ty - 4, (36 * p.stam) / 100, 4);
    // Alttaki ince çubuk maç boyu kondisyondur.
    ctx.fillStyle = 'rgba(0,0,0,.5)';
    ctx.fillRect(sx - 18, ty + 1, 36, 2);
    ctx.fillStyle = (p.fit ?? 100) > 55 ? '#5cc8ff' : '#ffb347';
    ctx.fillRect(sx - 18, ty + 1, (36 * (p.fit ?? 100)) / 100, 2);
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
        ps ? (p.pk === 'KeyD' ? 'PAS' : 'ORTA') : 'ŞUT',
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
    tier=ballAura(b,S.time),
    c = tier>=2?RAR[tier].c.slice(1).match(/../g).map(s=>parseInt(s,16)).join(','):b.special === 'roket' ? '255,120,30' : b.special === 'sihir' ? '63,224,255' : '255,255,255';
  ctx.lineCap = 'round';
  for (let i = 1; i < T.length; i++) {
    const a = i / T.length,
      p = P3(T[i - 1].x, T[i - 1].y, T[i - 1].z),
      q = P3(T[i].x, T[i].y, T[i].z);
    ctx.strokeStyle = `rgba(${c},${a * (tier>=2||b.special ? 0.8 : 0.35)})`;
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

function txt(s, x, y, font, c, al = 'left') {
  ctx.font = font;
  ctx.fillStyle = c;
  ctx.textAlign = al;
  ctx.textBaseline = 'middle';
  ctx.fillText(trText(s), x, y);
}
/* Dokunmatik düğmeler (2026-12-21): altı düğme, görevi topun kimde olduğuna göre değişir.
   Top bizde: Şut, Pas, Havadan (rakip ceza sahası yanında Orta), Çalım. Rakipte ya da boşta: Kay, Pres, Değiş.
   Top havada: Kafa, Kafa pası. Yetenek düğmesi oyuncunun tek özel yeteneğini kullanır, uygun değilse soluk görünür.
   Depar joystick'i sonuna kadar çekince (main.js). Oyuncu değiştirme düğmesi yok: kontrol kendiliğinden geçer
   (simulation.js autoSwitch). Klavye tuşları değişmedi. */
function touchSync(p){
  const b=S.ball,own=b.owner,mine=!!p&&own===p,ours=!!p&&own?.t===p.t,air=!own&&b.z>1;
  const wide=mine&&!p.gk&&Math.abs(oppGoalX(p.t)-p.x)<30&&Math.abs(p.y-FH/2)>11;
  const lesson=S.lesson?.item,oz=lesson?lesson.id:p?.ozel?.[0];
  let skill=null,ready=false;
  if(oz){
    const grp=Object.keys(OZEL_GRUP).find(g=>OZEL_GRUP[g].includes(oz));
    skill=[lesson?lesson.key:ozelKey(oz),ozelName(oz)];
    ready=!(OZEL[oz]&&p&&ozelLeft(p,oz)>0)&&(grp==='savunma'?!ours:oz==='vole'?air:mine);
  }
  const slots={
    shot:mine?['KeyS','Şut']:air?['KeyS','Kafa']:['KeyS','Kay'],
    pass:mine?['KeyD','Pas']:air?['KeyD','Kafa pası']:['KeyD','Pres'],
    loft:mine?(wide?['KeyE','Orta']:['KeyW','Havadan']):S.solo&&ours?['KeyQ','Pas iste']:null,
    dribble:mine&&!p.gk?['Space','Çalım']:null,
    skill,
  };
  for(const btn of document.querySelectorAll('#tb [data-slot]')){
    const v=slots[btn.dataset.slot];
    btn.style.visibility=v?'':'hidden';
    if(!v)continue;
    btn.dataset.k=v[0];
    const label=trText(v[1]);
    if(btn.textContent!==label)btn.textContent=label;
    if(btn.dataset.slot==='skill')btn.style.opacity=ready?'':'.45';
  }
}
function hud() {
  if (S.demo) return;
  const k = CL(W / 1050, 0.66, 1.15),
    w = W / k,
    h = H / k;
  ctx.setTransform(DPR * k, 0, 0, DPR * k, 0, 0);
  const A=S.T[0],B=S.T[1],p=S.ctrl,
    mobile=$('#touch').classList.contains('on'),
    training=S.mode==='practice',
    dark='#103764f5',gold='#ffdb38',ice='#56eafa';
  function panel(x,y,width,height,bg,r=8){
    ctx.fillStyle=bg;rr(x,y,width,height,r);ctx.fill();
  }
  // Yayın bandı. Skor ve oyuncu bilgileri saha çizgilerinden bağımsız okunur.
  panel(14,15,355,48,dark);
  panel(14,14,110,3,A.kit.c1,1.5);
  panel(186,14,91,3,B.kit.c1,1.5);
  printCrest(ctx,A.kit,22,22,34);printCrest(ctx,B.kit,232,22,34);
  txt(A.kit.k,81,39,'900 18px "Segoe UI Variable",system-ui','#fff','center');
  txt(B.kit.k,208,39,'900 18px "Segoe UI Variable",system-ui','#fff','center');
  panel(108,14,76,49,'#e8f7ff',4);
  txt(A.score+' – '+B.score,146,38,'italic 1000 24px "Segoe UI Variable",system-ui','#071832','center');
  const seconds=Math.min(5400,Math.floor(S.clock/S.dur*5400));
  const two=v=>String(v).padStart(2,'0');
  txt(training?'ANTRENMAN':(S.half===1?'1. YARI':'2. YARI'),320,27,'900 10px "Segoe UI Variable",system-ui','#acc2de','center');
  txt(training?Math.ceil(S.dur-S.clock)+' sn':two(Math.floor(seconds/60))+':'+two(seconds%60),
      320,46,'bold 20px monospace',gold,'center');
  if(S.lesson){
    const {item,hits}=S.lesson;
    panel(14,69,298,29,dark);
    txt(item.name+(hits?'   ✓  '+tr('{0} başarılı',hits):'   /   '+tr('{0} ile dene',keyLabel(item.key))),30,83,
      '850 14px "Segoe UI Variable",system-ui',hits?'#70ffd0':'#fff');
  }else if(training){
    panel(14,69,302,29,dark);
    txt(A.st.pasOk+'/5 pas   •   '+A.st.isa+'/2 isabet   •   '+A.score+'/1 gol',
      30,83,'800 14px "Segoe UI Variable",system-ui','#fff');
  }
  if(p&&!mobile){
    const x=14,y=h-94;
    panel(x,y,273,80,dark,11);
    printCrest(ctx,p.t.kit,x+10,y+11,43);
    txt('#'+p.num+'  '+shortName(p.name),x+63,y+19,'italic 900 18px "Segoe UI Variable",system-ui','#fff');
    txt(String(p.ovr),x+255,y+20,'italic 1000 23px "Segoe UI Variable",system-ui',RAR[p.rar].ink || RAR[p.rar].c,'right');
    txt(ROLE[p.f.r],x+63,y+41,'750 12px "Segoe UI Variable",system-ui','#c1d6f0');
    // Oyuncunun tek özel yeteneği: panelin üstünde küçük bir şerit (tuş, ad, bekleme süresi).
    const oz=p.ozel?.[0];
    if(oz){
      const left=OZEL[oz]?Math.ceil(ozelLeft(p,oz)):0,
        cap=keyLabel(ozelKey(oz)),
        label=trText(ozelName(oz))+(left>0?'  '+left+' sn':'');
      ctx.font='900 11px "Segoe UI Variable",system-ui';
      const keyW=Math.max(18,ctx.measureText(cap).width+8);
      ctx.font='800 12px "Segoe UI Variable",system-ui';
      const wid=Math.min(273,keyW+ctx.measureText(trText(label)).width+22);
      panel(x,y-27,wid,23,dark,7);
      panel(x+5,y-23,keyW,15,left>0?'#8aa0bd':'#ffd36b',3);
      txt(cap,x+5+keyW/2,y-15,'900 11px "Segoe UI Variable",system-ui','#05152e','center');
      txt(label,x+keyW+12,y-15,'800 12px "Segoe UI Variable",system-ui',left>0?'#8aa0bd':'#ffe9a8');
    }
    function gauge(left,name,value,lit){
      txt(name,x+left,y+63,'800 11px "Segoe UI Variable",system-ui','#ccddf4');
      panel(x+left+62,y+60,57,6,'#ffffff27',3);
      const a=CL(value/100,0,1);
      if(a>0)panel(x+left+62,y+60,a*57,6,value<33?'#ff7547':lit,Math.min(a*31,3));
    }
    gauge(12,'Kondisyon',p.fit??100,ice);gauge(143,'Depar',p.stam,gold);
  }
  if(mobile)touchSync(p);
  const toastY = mobile ? h-150 : h-78;
  for(const tt of S.toasts){
    ctx.globalAlpha=CL((1.6-tt.t)/.4,0,1);
    ctx.font='800 16px "Segoe UI Variable",system-ui';
    const tw=ctx.measureText(tt.tx).width+28;
    panel(w/2-tw/2,toastY,tw,34,dark,12);
    txt(tt.tx,w/2,toastY+17,'800 16px "Segoe UI Variable",system-ui','#fff','center');
    ctx.globalAlpha=1;
  }
  if(training&&!S.lesson&&w>860&&!mobile&&CFG.tips!==false){
    const own=S.ball.owner;
    const list=own===p&&p?
      [['KeyD','Pas'],['KeyW','Havadan'],['KeyS','Şut']]:
      S.ball.z>1&&!own?[['KeyS','Kafa / vole'],['KeyD','Kafa pası']]:
      S.solo&&own?.t===A?[['KeyQ','Pas iste'],['ShiftLeft','Depar']]:
      [...(p&&hasOzel(p,'kapan')?[['KeyB',OZEL.kapan.ad]]:[]),['KeyS','Kay'],[S.solo?'ShiftLeft':'KeyQ',S.solo?'Depar':'Değiştir']];
    let x=w-14;
    for(const [key,text] of [...list,['KeyP','Mola']].reverse()){
      const cap=keyLabel(key),label=trText(text);
      ctx.font='800 13px "Segoe UI Variable",system-ui';
      const keyW=Math.max(22,ctx.measureText(cap).width+9);
      const wid=ctx.measureText(label).width+keyW+24;
      x-=wid;
      panel(x,15,wid,35,'#03122bc9',7);
      panel(x+7,21,keyW,23,'#e3f2ff',4);
      txt(cap,x+7+keyW/2,32,'900 12px "Segoe UI Variable",system-ui','#05152e','center');
      txt(label,x+keyW+14,32,'800 13px "Segoe UI Variable",system-ui','#fff');
      x-=4;
    }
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
