'use strict';
/* Maç notu (3-10): gol, asist, müdahale, kurtarış, isabetli ve kaçan pas, top kaybı, sonuç ve yenilen gol. */
function playerRating(p) {
  const m = p.ms,
    own = p.t.score,
    con = other(p.t).score,
    pa = p.pa || 0;
  let r =
    6 +
    m.g * 1 +
    m.a * 0.6 +
    m.tk * 0.22 +
    m.sv * 0.35 +
    m.pc * 0.05 -
    Math.max(0, pa - m.pc) * 0.08 +
    m.sh * 0.08 -
    (p.lost || 0) * 0.12 +
    (own > con ? 0.3 : own < con ? -0.3 : 0);
  if (p.gk) r += con ? -con * 0.45 : 0.5;
  else if (p.f.def) r += con ? -con * 0.15 : 0.3;
  return Math.round(CL(r, 3, 10) * 10) / 10;
}
function ratingHTML() {
  const all = S.T.flatMap((t) => t.pl.concat(t === S.T[0] ? S.off || [] : []));
  const best = all.reduce((m, p) => (playerRating(p) > playerRating(m) ? p : m), all[0]);
  const col = (r) => (r >= 8 ? '#4be38a' : r >= 7 ? '#a9e66b' : r >= 6 ? '#ffd23f' : '#ff9550');
  const mine = S.T[0].pl.concat(S.off || []).map((p) => {
    const r = playerRating(p),
      bits = [p.ms.g && p.ms.g + ' gol', p.ms.a && p.ms.a + ' asist', p.ms.sv && p.ms.sv + ' kurtarış', p.ms.tk && p.ms.tk + ' top kapma']
        .filter(Boolean)
        .join(' · ');
    return `<div class="rate${p === best ? ' motm' : ''}"><span class="pos">${esc(p.f.r)}</span><span class="nm">${esc(p.name)}${p === best ? ' ★' : ''}<small>${bits}</small></span><b style="background:${col(r)}">${r.toFixed(1)}</b></div>`;
  });
  return `<div class="motm-banner"><span>Maçın oyuncusu</span><b>${esc(best.name)}</b><em>${esc(best.t.kit.ad)} · ${playerRating(best).toFixed(1)}</em></div><div class="rates">${mine.join('')}</div>`;
}
function startCareer() {
  SFX.init();
  if (SFX.ac && SFX.ac.state === 'suspended') SFX.ac.resume();
  newMatch('career');
  if(teamCareer)for(const p of S.T[0].pl)p.fit=readiness(p.src);
  show('#hub', false);
  show('#end', false);
  show('#pause', false);
  show('#touch', TOUCH);
  banner(
    'HAFTA ' + (PRO.week + 1),
    '#ffd23f',
    (S.lg.home ? 'İç saha · ' : 'Deplasman · ') + S.T[1].kit.ad + ' · ' + S.th.ad,
  );
  SFX.play('whistle');
}
function careerEnd() {
  const A = S.T[0],
    B = S.T[1],
    res = A.score > B.score ? 'w' : A.score < B.score ? 'l' : 'd',
    lg = S.lg;
  const achieved = mission()[1](A, B);
  const gold =
    (achieved ? 60 : 0) + 80 + (res === 'w' ? 120 : res === 'd' ? 50 : 0) + A.score * 15 + PRO.week * 6;
  // Takımın en yüksek maç notunu alan oyuncusu ek tecrübe kazanır.
  const participants = A.pl.concat(S.off);
  if(teamCareer)recoverAfterMatch(participants);
  const mvp = participants.reduce((m, p) => (playerRating(p) > playerRating(m) ? p : m), A.pl[0]);
  const out = [];
  const lvUp = (sp, xp) => {
    sp.xp += xp;
    let up = 0;
    while (sp.xp >= xpNeed(sp.lvl)) {
      sp.xp -= xpNeed(sp.lvl);
      sp.lvl++;
      sp.pts += 4;
      up++;
    }
    return up;
  };
  for (const p of participants) {
    const sp = PRO.squad.includes(p.src) ? p.src : PRO.squad[PRO.xi[p.i]],
      m = p.ms;
    let xp =
      30 +
      (res === 'w' ? 30 : res === 'd' ? 15 : 0) +
      m.g * 40 +
      m.a * 25 +
      m.pc * 3 +
      m.tk * 8 +
      m.sv * 10 +
      m.sh * 4 +
      (p === mvp ? 20 : 0);
    recordAppearance(sp, m);
    const up = lvUp(sp, xp);
    out.push({ p, xp, up, lvl: sp.lvl });
  }
  PRO.squad.forEach((s, j) => {
    if (!participants.some((p) => p.src === s)) lvUp(s, 12);
  }); // yedekler antrenmandan az tecrübe alır
  PRO.coins += gold;
  PRO.played++;
  PRO.goals += A.score;
  if (res === 'w') PRO.won++;
  if (res === 'd') PRO.drawn++;
  // haftanın bütün maçları: bizimki oynandı, diğerleri hesaplanır
  const lines = [];
  for (const [h, a] of PRO.fx[PRO.week]) {
    let gh, ga;
    if (h === PRO.team || a === PRO.team) {
      gh = h === PRO.team ? A.score : B.score;
      ga = h === PRO.team ? B.score : A.score;
    } else [gh, ga] = simMatch(h, a);
    addRes(h, a, gh, ga);
    lines.push([h, a, gh, ga]);
  }
  PRO.signed = [];
  PRO.lastRes = lines;
  PRO.week++;
  let msg =
    res === 'w'
      ? 'Kazandın! +3 puan'
      : res === 'd'
        ? 'Berabere. +1 puan'
        : 'Kaybettin. Oyuncularını geliştirip sonraki haftaya hazırlan';
  let bonus = 0;
  if (res === 'w' && lg && !lg.home) {
    const th = KITS[lg.h].th;
    if (!PRO.unlocked.includes(th)) {
      PRO.unlocked.push(th);
      msg += ' · Yeni saha: ' + THEMES[th].ad;
    }
  }
  const rk = rankTbl(),
    pos = rk.indexOf(PRO.team) + 1;
  if (PRO.week >= PRO.fx.length) {
    bonus = [600, 380, 260, 180, 140, 110, 90, 70][pos - 1];
    PRO.coins += bonus;
    msg =
      pos === 1
        ? 'ŞAMPİYONSUN! Sezon ' + PRO.season + ' ligin zirvesinde bitti'
        : 'Sezon bitti: ligi ' + pos + '. sırada tamamladın';
    if (pos === 1) {
      PRO.cups++;
      const np = rollPack(1);
      if (PRO.squad.length < SQMAX) {
        PRO.squad.push(np);
        HNEW = np;
        msg += ' · Ödül: ' + RAR[np.rar].ad + ' ' + np.name;
      } else {
        bonus += sellOf(np);
        PRO.coins += sellOf(np);
      }
    }
    PRO.history = [{ season: PRO.season, pos, champion: rk[0] }, ...(PRO.history || [])].slice(0, 10);
    PRO.last = { season: PRO.season, pos };
    PRO.season++;
    PRO.week = 0;
    PRO.fx = mkFixtures(Math.random);
    PRO.tbl = newTbl();
    msg += ' · Sezon ' + PRO.season + ' daha güçlü rakiplerle başlıyor';
  } else msg += ' · Ligde ' + pos + '. sıradasın';
  savePro();
  $('#eRes').textContent = msg + (achieved ? ' · Hedef tamamlandı (+60 altın)' : '');
  $('#eRew').innerHTML =
    `<div class="r"><span>Kazanılan altın</span><span class="gold">+${gold + bonus}</span></div><div class="r"><span>Maçın oyuncusu</span><span>${esc(mvp.name)} · ${mvp.ms.g} gol, ${mvp.ms.a} asist</span></div>` +
    out
      .map(
        (o) =>
          `<div class="r"><span>${o.p.num} ${esc(o.p.name)}<br><small>${o.p.ms.g} gol · ${o.p.ms.a} asist · ${o.p.ms.pc} pas${teamCareer?' · Kondisyon %'+readiness(o.p.src)+(unavailable(o.p.src)?' · '+healthLabel(o.p.src):''):''}</small></span><span>+${o.xp} XP${o.up ? ` <span class="up">Seviye ${o.lvl}! +${o.up * 4} puan</span>` : ''}</span></div>`,
      )
      .join('');
}
