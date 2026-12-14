'use strict';
// Son altı saniye ve fileye çarpma. Görseller her karede kopyalanmaz.
const poseKeys = [
  'x',
  'y',
  'bodyAngle',
  'ang',
  'ph',
  'gait', 'lean', 'sprintBlend', 'hop', 'thr',
  'dive',
  'head',
  'slide',
  'kick',
  'kw',
  'kp',
  'kt',
  'pch',
  'charge',
  'stun',
  'divDir',
  'fall',
  'fallA',
];
function trackPlay(goal = false) {
  if (S.demo) return;
  const tail = !goal && S.phase === 'goal' && S.goals.at(-1);
  if (tail ? S.time - tail.at > 0.92 : !goal && S.phase !== 'live') return;
  if (!goal && S.time < S.captureAt) return;
  S.captureAt = S.time + 1 / 15;
  const b = S.ball;
  const frames = tail ? tail.frames : S.frames;
  const players = S.T.flatMap((t) => t.pl);
  frames.push({
    rot: b.rot,
    hits: S.netHits?.slice(),
    owner: players.indexOf(b.owner),
    poses: players.map((p) => poseKeys.map((k) => p[k] ?? 0)),
    time: S.time,
    x: b.x,
    y: b.y,
    z: b.z,
    players: S.T.flatMap((t) => t.pl.map((p) => [p.x, p.y, p.num, t.kit.c1])),
  });
  while (!tail && S.frames[0].time < S.time - 6) S.frames.shift();
}
function saveGoal(t, last) {
  if (S.demo) return;
  trackPlay(true);
  const name = last ? (last.t === t ? last.name : last.name + ' (k.k.)') : t.kit.ad;
  S.goals.push({
    label:
      Math.floor((S.clock / S.dur) * 90) + '′ · ' + name + ' · ' + S.T[0].score + '–' + S.T[1].score,
    frames: S.frames,
    at: S.time,
    dir: t.dir,
    team: t.id,
    lineup: S.T.map((team) => ({
      score: team.score,
      kit: team.kit,
      pl: team.pl.map((p) => ({ ...p })),
    })),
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
  if (world3D) {
    play.textContent = 'Kuş bakışı';
    play.className = 'mini';
    const cinemaButton = document.createElement('button');
    cinemaButton.id = 'watch3d';
    cinemaButton.className = 'mini y';
    cinemaButton.textContent = '3D tekrar';
    play.after(cinemaButton);
    cinemaButton.onclick = () => {
      if (!world3D) return;
      cancelAnimationFrame(anim);
      canvas.hidden = true;
      startFilm(S.goals[select.selectedIndex]);
    };
  }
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

// Tekrar kendi kadrosunu ve topunu çizer. Maç saati, fizik ve kariyer sabit kalır.
let cinema = null;
function startFilm(goal) {
  const teams = goal.lineup.map((t) => ({ ...t, pl: t.pl.map((p) => ({ ...p })) }));
  for (const team of teams) for (const p of team.pl) p.t = team;
  const model = { mode: 'replay', demo: true, phase: 'live', T: teams, th: S.th, parts: [], ball: {} };
  const start = goal.frames[0].time,
    end = goal.frames.at(-1).time;
  cinema = {
    goal,
    model,
    start,
    end,
    playing: true,
    angle: 0,
    time: start,
    players: teams.flatMap((t) => t.pl),
  };
  show('#end', false);
  $('#filmTitle').textContent = goal.label;
  $('#cinema').hidden = false;
  $('#filmToggle').focus();
  renderFilm(0);
}
function endFilm() {
  if (!cinema) return;
  cinema = null;
  $('#cinema').hidden = true;
  show('#end', true);
  $('#watch3d')?.focus();
}
$('#filmExit').onclick = endFilm;
$('#filmToggle').onclick = () => {
  if (cinema.time >= cinema.end) cinema.time = cinema.start;
  cinema.playing = !cinema.playing;
};
$('#filmAngle').onclick = () => {
  cinema.angle = (cinema.angle + 1) % 3;
};
$('#filmSeek').oninput = (e) => {
  const u = e.target.valueAsNumber / Number(e.target.max);
  cinema.time = u === 1 ? cinema.end : LE(cinema.start, cinema.end, u);
  cinema.playing = false;
};
function renderFilm(dt) {
  const c = cinema,
    { goal, model, start, end, players } = c,
    frames = goal.frames;
  if (c.playing) c.time = Math.min(end, c.time + dt * (c.time < goal.at - 1 ? 0.85 : 0.42));
  if (c.time >= end) c.playing = false;
  let i = 0;
  while (i + 1 < frames.length && frames[i + 1].time <= c.time) i++;
  const a = frames[i],
    b = frames[i + 1] || a;
  const u = a === b ? 0 : (c.time - a.time) / (b.time - a.time);
  model.time = c.time;
  model.netHits = a.hits;
  model.ball.owner = players[a.owner];
  for (const k of ['x', 'y', 'z', 'rot']) model.ball[k] = LE(a[k], b[k], u);
  model.T[goal.team].score = goal.lineup[goal.team].score - Number(c.time < goal.at);
  players.forEach((p, j) =>
    poseKeys.forEach((k, n) => {
      const from = a.poses[j][n],
        to = b.poses[j][n];
      if (k === 'ang' || k === 'bodyAngle') {
        p[k] = from + u * Math.atan2(Math.sin(to - from), Math.cos(to - from));
      } else p[k] = k === 'divDir' || k === 'kt' ? from : LE(from, to, u);
    }),
  );
  $('#filmSeek').value = end === start ? 1000 : (1000 * (c.time - start)) / (end - start);
  $('#filmToggle').textContent = c.playing ? 'Duraklat' : c.time >= end ? 'Baştan' : 'Oynat';
  $('#filmAngle').textContent = ['Şut kamerası', 'Saha kenarı', 'Kale arkası'][c.angle] + '  ↻';
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, cv.width, cv.height);
  world3D.frame(dt, model, c);
}
