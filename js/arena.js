'use strict';
// Dört tribünde aynı basamakları yerel koordinatlarda çiz. Ön sıra çizgiye en yakın tarafta.
function arenaBowl(th) {
  const rim = th.rim || '#f7df92';
  function stand(x, y, angle, length) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    const left = -length / 2;
    const stripe = (depth, h, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(left, -depth - h, length, h);
    };
    stripe(0, 0.85, '#172a36');
    stripe(0.8, 0.18, rim);
    stripe(1, 5, '#00152e33');
    stripe(6, 2, '#152530');
    stripe(6.15, 0.26, rim);
    stripe(7.8, 0.15, '#e4edf2');
    stripe(8, 7, '#04102b47');
    stripe(15, 7, '#14202a');
    stripe(15, 0.65, '#405365');
    stripe(15.65, 0.23, '#ffeccc');
    for (let i = left + 2; i < length / 2; i += 7) {
      ctx.fillStyle = '#263342';
      ctx.fillRect(i, -15, 0.78, 14);
      ctx.fillStyle = '#65777f';
      for (let j = 1; j < 15; j += 0.55) ctx.fillRect(i, -j, 0.78, 0.14);
      ctx.fillStyle = '#7a8791';
      ctx.fillRect(i, -22, 0.22, 6);
      ctx.fillStyle = '#ecf9ff';
      ctx.fillRect(i + 0.4, -16, 5.7, 0.23);
      ctx.fillStyle = rim;
      ctx.fillRect(i + 1, -7.6, 5, 0.55);
    }
    ctx.restore();
  }
  stand(FW / 2, -5.6, 0, FW + 24);
  stand(FW / 2, FH + 5.6, PI, FW + 24);
  stand(-10, FH / 2, -PI / 2, FH + 42);
  stand(FW + 10, FH / 2, PI / 2, FH + 42);
  for (const x of [-8, FW + 8])
    for (const y of [-8, FH + 8]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = '#081323';
      ctx.fillRect(-3.8, -1.6, 7.6, 3.2);
      ctx.fillStyle = '#fcffff';
      for (let j = 0; j < 4; j++)
        for (let k = 0; k < 10; k++) ctx.fillRect(-3.45 + k * 0.7, -1.26 + j * 0.65, 0.54, 0.48);
      const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, 13);
      glow.addColorStop(0, '#e3fbffbe');
      glow.addColorStop(0.32, '#dff8ff46');
      glow.addColorStop(1, '#afe2ff00');
      ctx.fillStyle = glow;
      ctx.fillRect(-13, -13, 26, 26);
      ctx.restore();
    }
}
function openingScale() {
  return Math.min(W / (FW + 48), H / ((FH + 46) * TILT));
}
