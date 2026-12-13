'use strict';
/* ---------- dokular ---------- */
/* çim dokusu: ince gürültü + binlerce çim yaprağı + yumuşak tutam lekeleri (şerit renklerinin üstüne biner) */
const grassC = document.createElement('canvas');
grassC.width = grassC.height = 512;
{
  const g = grassC.getContext('2d'),
    im = g.createImageData(512, 512);
  for (let i = 0; i < im.data.length; i += 4) {
    const v = Math.random() > 0.5 ? 255 : 0;
    im.data[i] = v ? 235 : 0;
    im.data[i + 1] = v ? 255 : 30;
    im.data[i + 2] = v ? 200 : 0;
    im.data[i + 3] = Math.random() * 20;
  }
  g.putImageData(im, 0, 0);
  for (let i = 0; i < 70; i++) {
    const x = Math.random() * 512,
      y = Math.random() * 512,
      r = 8 + Math.random() * 26,
      gr = g.createRadialGradient(x, y, 0, x, y, r);
    const lt = Math.random() < 0.5;
    gr.addColorStop(0, lt ? 'rgba(220,255,160,.07)' : 'rgba(0,40,10,.08)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.lineCap = 'round';
  for (let i = 0; i < 14000; i++) {
    const x = Math.random() * 512,
      y = Math.random() * 512,
      l = 2 + Math.random() * 5,
      a = -Math.PI / 2 + (Math.random() - 0.5) * 1.1,
      lt = Math.random() < 0.5;
    g.strokeStyle = lt
      ? `rgba(225,255,170,${0.05 + Math.random() * 0.11})`
      : `rgba(0,32,6,${0.06 + Math.random() * 0.13})`;
    g.lineWidth = 0.7 + Math.random() * 0.9;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    g.stroke();
  }
}
/* tribün: basamaklı koltuk sıraları, merdiven boşlukları ve seyirciler; gol anında kolları havada ikinci kare */
const CROWD = [];
{
  const cols = [
    '#e63946',
    '#f1faee',
    '#ffd23f',
    '#1f7ae0',
    '#2b2d42',
    '#ff8c42',
    '#43aa8b',
    '#e9c46a',
    '#f4a3b4',
    '#264653',
    '#c0392b',
    '#ffffff',
  ];
  for (let r = 0; r < 12; r++)
    for (let x = -8; x < 488; x += 15) {
      const jx = x + R(-3, 3) + (r % 2) * 7;
      if ((jx > 226 && jx < 254) || Math.random() < 0.07) continue;
      CROWD.push({ r, x: jx, c: pick(cols), s: pick(SKIN), h: pick(HAIR), ph: Math.random() });
    }
}
function mkCrowd(ex) {
  const c = document.createElement('canvas');
  c.width = 480;
  c.height = 360;
  const g = c.getContext('2d');
  for (let r = 0; r < 12; r++) {
    const y = r * 30;
    g.fillStyle = r % 2 ? '#1b2830' : '#223038';
    g.fillRect(0, y, 480, 30);
    g.fillStyle = '#3a4650';
    g.fillRect(0, y + 26, 480, 4);
    g.fillStyle = 'rgba(255,255,255,.07)';
    g.fillRect(0, y + 26, 480, 1);
    g.fillStyle = r % 2 ? '#2a5aa8' : '#2f63b5';
    for (let x = 0; x < 480; x += 15) g.fillRect(x + (r % 2) * 7 - 5, y + 19, 10, 7);
  }
  g.fillStyle = '#4b5560';
  g.fillRect(230, 0, 20, 360);
  g.fillStyle = 'rgba(0,0,0,.25)';
  for (let y = 0; y < 360; y += 10) g.fillRect(230, y + 8, 20, 2);
  for (const q of CROWD) {
    const y = q.r * 30,
      jx = q.x,
      up = ex && q.ph < 0.75,
      hop = ex ? (q.ph < 0.5 ? -3 : 0) : 0;
    g.fillStyle = q.c;
    g.beginPath();
    g.moveTo(jx - 6, y + 28 + hop);
    g.lineTo(jx - 5, y + 15 + hop);
    g.quadraticCurveTo(jx, y + 11 + hop, jx + 5, y + 15 + hop);
    g.lineTo(jx + 6, y + 28 + hop);
    g.fill();
    if (up) {
      g.strokeStyle = q.c;
      g.lineWidth = 3;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(jx - 4, y + 16 + hop);
      g.lineTo(jx - 8, y + 3 + hop);
      g.moveTo(jx + 4, y + 16 + hop);
      g.lineTo(jx + 8, y + 3 + hop);
      g.stroke();
      g.fillStyle = q.s;
      g.beginPath();
      g.arc(jx - 8, y + 3 + hop, 2, 0, 7);
      g.arc(jx + 8, y + 3 + hop, 2, 0, 7);
      g.fill();
    }
    g.fillStyle = q.s;
    g.beginPath();
    g.arc(jx, y + 10 + hop, 4.6, 0, 7);
    g.fill();
    g.fillStyle = q.h;
    g.beginPath();
    g.arc(jx, y + 8.5 + hop, 4.6, PI, 0);
    g.fill();
  }
  return c;
}
const crowdC = mkCrowd(false),
  crowdC2 = mkCrowd(true);
function mkC(w, h, f) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'));
  return c;
}
const sandC = mkC(256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let i = 0; i < im.data.length; i += 4) {
    const v = Math.random();
    im.data[i] = v > 0.5 ? 255 : 120;
    im.data[i + 1] = v > 0.5 ? 240 : 95;
    im.data[i + 2] = v > 0.5 ? 210 : 60;
    im.data[i + 3] = Math.random() * 50;
  }
  g.putImageData(im, 0, 0);
});
const cityC = mkC(480, 360, (g) => {
  g.fillStyle = '#5b636b';
  g.fillRect(0, 0, 480, 360);
  g.fillStyle = '#6b737b';
  for (let x = 0; x < 480; x += 96) g.fillRect(x + 86, 0, 10, 360);
  for (let y = 0; y < 360; y += 90) g.fillRect(0, y + 80, 480, 10);
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 5; c++) {
      const x = c * 96 + R(3, 10),
        y = r * 90 + R(3, 8),
        w = R(58, 74),
        h = R(50, 66);
      g.fillStyle = 'rgba(0,0,0,.25)';
      g.fillRect(x + 5, y + 5, w, h);
      g.fillStyle = pick(['#c8755a', '#d9c7a7', '#9aa6ae', '#e0b48a', '#b86b52', '#cfd6dc', '#a7c4a0']);
      g.fillRect(x, y, w, h);
      g.fillStyle = 'rgba(255,255,255,.18)';
      g.fillRect(x, y, w, h * 0.45);
      g.fillStyle = 'rgba(0,0,0,.12)';
      g.fillRect(x + w * 0.1, y + h * 0.55, w * 0.18, h * 0.2);
      g.fillRect(x + w * 0.6, y + h * 0.6, w * 0.14, h * 0.16);
    }
  for (let i = 0; i < 26; i++) {
    const x = R(0, 480),
      y = R(0, 360);
    g.fillStyle = 'rgba(0,0,0,.22)';
    g.beginPath();
    g.arc(x + 3, y + 3, 8, 0, 7);
    g.fill();
    g.fillStyle = pick(['#3f8f3a', '#4fa547', '#367a33']);
    g.beginPath();
    g.arc(x, y, 8, 0, 7);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,.15)';
    g.beginPath();
    g.arc(x - 2, y - 3, 3.5, 0, 7);
    g.fill();
  }
});
const seaC = mkC(480, 360, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 360);
  gr.addColorStop(0, '#1c78b8');
  gr.addColorStop(0.5, '#2a95cf');
  gr.addColorStop(1, '#1c78b8');
  g.fillStyle = gr;
  g.fillRect(0, 0, 480, 360);
  g.strokeStyle = 'rgba(255,255,255,.4)';
  g.lineWidth = 2;
  for (let i = 0; i < 80; i++) {
    const x = R(-20, 480),
      y = R(0, 360),
      w = R(14, 32);
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + w / 2, y - 5, x + w, y);
    g.stroke();
  }
});
const pineC = mkC(480, 360, (g) => {
  g.fillStyle = '#eef4f7';
  g.fillRect(0, 0, 480, 360);
  for (let i = 0; i < 46; i++) {
    const x = R(0, 480),
      y = R(10, 360),
      s = R(14, 24);
    g.fillStyle = 'rgba(60,80,110,.18)';
    g.beginPath();
    g.ellipse(x + s * 0.35, y + s * 0.5, s * 0.6, s * 0.22, 0, 0, 7);
    g.fill();
    g.fillStyle = pick(['#2f5d46', '#2a5240', '#36684f']);
    for (let k = 0; k < 3; k++) {
      const yy = y - s + k * s * 0.42;
      g.beginPath();
      g.moveTo(x, yy);
      g.lineTo(x - s * (0.3 + k * 0.13), yy + s * 0.55);
      g.lineTo(x + s * (0.3 + k * 0.13), yy + s * 0.55);
      g.fill();
    }
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.moveTo(x, y - s);
    g.lineTo(x - s * 0.18, y - s * 0.62);
    g.lineTo(x + s * 0.18, y - s * 0.62);
    g.fill();
  }
});
let grassP = null,
  sandP = null,
  BGP = {};
function pats() {
  grassP = ctx.createPattern(grassC, 'repeat');
  sandP = ctx.createPattern(sandC, 'repeat');
  BGP = {
    crowd: ctx.createPattern(crowdC, 'repeat'),
    crowd2: ctx.createPattern(crowdC2, 'repeat'),
    city: ctx.createPattern(cityC, 'repeat'),
    sea: ctx.createPattern(seaC, 'repeat'),
    pines: ctx.createPattern(pineC, 'repeat'),
  };
  try {
    grassP.setTransform(new DOMMatrix().scale(1 / 64));
    sandP.setTransform(new DOMMatrix().scale(1 / 48));
    for (const k in BGP) BGP[k].setTransform(new DOMMatrix().scale(1 / 20));
  } catch (e) {}
}
pats();
