'use strict';
// Son 6 saniyeyi saniyede 15 kare tut. Görsel dosyaları ve oyun durumunu kopyalama.
function trackPlay(goal = false) {
  if (S.demo || (!goal && S.phase !== 'live')) return;
  if (!goal && S.time < S.captureAt) return;
  S.captureAt = S.time + 1 / 15;
  const b = S.ball;
  S.frames.push({
    time: S.time,
    x: b.x,
    y: b.y,
    z: b.z,
    players: S.T.flatMap((t) => t.pl.map((p) => [p.x, p.y, p.num, t.kit.c1])),
  });
  while (S.frames[0].time < S.time - 6) S.frames.shift();
}
function saveGoal(t, last) {
  if (S.demo) return;
  trackPlay(true);
  const name = last ? (last.t === t ? last.name : last.name + ' (k.k.)') : t.kit.ad;
  S.goals.push({
    label:
      Math.floor((S.clock / S.dur) * 90) + '′ · ' + name + ' · ' + S.T[0].score + '–' + S.T[1].score,
    frames: S.frames,
  });
  S.frames = [];
}
function showHighlights() {
  const host = $('#highlights');
  host.replaceChildren();
  if (!S.goals.length) return;
  const select = document.createElement('select');
  select.className = 'mini';
  select.setAttribute('aria-label', 'Gol seç');
  S.goals.forEach((g) => select.add(new Option(g.label)));
  const play = document.createElement('button');
  play.className = 'mini y';
  play.textContent = 'Golü izle';
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 440;
  canvas.hidden = true;
  host.append(select, play, canvas);
  let anim;
  select.onchange = () => {
    cancelAnimationFrame(anim);
    canvas.hidden = true;
  };
  play.onclick = () => {
    cancelAnimationFrame(anim);
    const frames = S.goals[select.selectedIndex].frames;
    canvas.hidden = false;
    const start = performance.now();
    let i = 0;
    function frame(now) {
      if (!canvas.isConnected || !$('#end').classList.contains('on')) return;
      const time = frames[0].time + (now - start) * 0.0008;
      while (i + 1 < frames.length && frames[i + 1].time <= time) i++;
      drawReplay(canvas.getContext('2d'), frames, i);
      if (i + 1 < frames.length) anim = requestAnimationFrame(frame);
    }
    frame(start);
  };
}
function drawReplay(c, frames, i) {
  const X = (x) => 20 + (x / FW) * 680,
    Y = (y) => 20 + (y / FH) * 400;
  c.fillStyle = '#126545';
  c.fillRect(0, 0, 720, 440);
  c.strokeStyle = '#ffffff77';
  c.lineWidth = 2;
  c.strokeRect(20, 20, 680, 400);
  c.strokeRect(20, 20, 340, 400);
  function disk(x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  }
  disk(360, 220, 54, '#126545');
  for (const side of [1, -1]) {
    const x = side === 1 ? 20 : 700;
    c.strokeRect(x, Y(GY1), -side * 14, Y(GY2) - Y(GY1));
    c.strokeRect(x, Y((FH - BOXW) / 2), (side * BOXD * 680) / FW, (BOXW * 400) / FH);
  }
  c.textAlign = 'center';
  c.font = 'bold 15px system-ui';
  for (const [x, y, n, color] of frames[i].players) {
    disk(X(x), Y(y), 14, color);
    c.fillStyle = hexRGB(color).reduce((a, b) => a + b, 0) > 420 ? '#071b15' : 'white';
    c.fillText(n, X(x), Y(y) + 5);
  }
  c.beginPath();
  c.strokeStyle = '#ffe562';
  c.lineWidth = 4;
  for (const f of frames.slice(Math.max(0, i - 9), i + 1)) c.lineTo(X(f.x), Y(f.y) - f.z * 4);
  c.stroke();
  const f = frames[i];
  disk(X(f.x), Y(f.y) - f.z * 4, 7, 'white');
}
