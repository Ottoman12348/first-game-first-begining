'use strict';
/* ---------- yapay zekâ yüz görselleri ----------
   Yüklenen görselin düz arka planı kenarlardan başlayan doldurma ile silinir (yüzün içindeki beyazlar korunur),
   kafa kırpılır, en fazla 140 piksele küçültülür ve oyuncunun kaydına PNG olarak yazılır. */
function procFaceImg(file) {
  return new Promise((res, rej) => {
    if (!/^image\//.test(file.type)) return rej(new Error('bu bir görsel dosyası değil'));
    const fr = new FileReader();
    fr.onerror = () => rej(new Error('dosya okunamadı'));
    fr.onload = () => {
      const im = new Image();
      im.onerror = () => rej(new Error('görsel açılamadı'));
      im.onload = () => {
        try {
          const M = 320,
            sc = Math.min(1, M / Math.max(im.width, im.height)),
            w = Math.max(8, Math.round(im.width * sc)),
            h = Math.max(8, Math.round(im.height * sc));
          const c = document.createElement('canvas');
          c.width = w;
          c.height = h;
          const g = c.getContext('2d');
          g.drawImage(im, 0, 0, w, h);
          const D = g.getImageData(0, 0, w, h),
            a = D.data,
            N = w * h;
          const cs = [0, w - 1, (h - 1) * w, (h - 1) * w + w - 1].map((i) => i * 4);
          if (cs.some((i) => a[i + 3] > 200)) {
            // kenarlar şeffaf değil: arka planı sil
            let br = 0,
              bg = 0,
              bb = 0;
            for (const i of cs) {
              br += a[i];
              bg += a[i + 1];
              bb += a[i + 2];
            }
            br /= 4;
            bg /= 4;
            bb /= 4;
            const T = 58,
              dist = (i) => Math.hypot(a[i] - br, a[i + 1] - bg, a[i + 2] - bb),
              seen = new Uint8Array(N),
              q = new Int32Array(N);
            let qh = 0,
              qt = 0;
            const push = (k) => {
              if (!seen[k] && dist(k * 4) < T) {
                seen[k] = 1;
                q[qt++] = k;
              }
            };
            for (let x = 0; x < w; x++) {
              push(x);
              push((h - 1) * w + x);
            }
            for (let y = 0; y < h; y++) {
              push(y * w);
              push(y * w + w - 1);
            }
            while (qh < qt) {
              const k = q[qh++],
                x = k % w,
                y = (k - x) / w;
              if (x > 0) push(k - 1);
              if (x < w - 1) push(k + 1);
              if (y > 0) push(k - w);
              if (y < h - 1) push(k + w);
            }
            for (let k = 0; k < N; k++) if (seen[k]) a[k * 4 + 3] = 0;
            // kenar yumuşatma: silinen alana komşu, arka plana yakın renkteki pikseller yarı saydam
            for (let k = 0; k < N; k++) {
              if (seen[k]) continue;
              const x = k % w,
                y = (k - x) / w;
              if (
                (x > 0 && seen[k - 1]) ||
                (x < w - 1 && seen[k + 1]) ||
                (y > 0 && seen[k - w]) ||
                (y < h - 1 && seen[k + w])
              ) {
                const d = dist(k * 4);
                if (d < T * 2) a[k * 4 + 3] = Math.round(a[k * 4 + 3] * CL((d - T) / T, 0.15, 1));
              }
            }
            g.putImageData(D, 0, 0);
          }
          let x0 = w,
            y0 = h,
            x1 = -1,
            y1 = -1;
          for (let y = 0; y < h; y++)
            for (let x = 0; x < w; x++)
              if (a[(y * w + x) * 4 + 3] > 24) {
                if (x < x0) x0 = x;
                if (x > x1) x1 = x;
                if (y < y0) y0 = y;
                if (y > y1) y1 = y;
              }
          if (x1 < 0) return rej(new Error('görselde kafa bulunamadı (arka plan tümüyle silindi)'));
          const cw = x1 - x0 + 1,
            ch = y1 - y0 + 1;
          if (cw * ch > N * 0.97 && cs.some((i) => a[i + 3] > 200))
            return rej(new Error('arka plan silinemedi; düz renkli arka planlı bir görsel dene'));
          const O = 140,
            k2 = Math.min(1, O / Math.max(cw, ch)),
            ow = Math.max(1, Math.round(cw * k2)),
            oh = Math.max(1, Math.round(ch * k2));
          const o = document.createElement('canvas');
          o.width = ow;
          o.height = oh;
          const og = o.getContext('2d');
          og.imageSmoothingQuality = 'high';
          og.drawImage(c, x0, y0, cw, ch, 0, 0, ow, oh);
          res(o.toDataURL('image/png'));
        } catch (e) {
          rej(new Error('görsel işlenemedi: ' + e.message));
        }
      };
      im.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}
const FIMG = new Map();
function faceImg(src) {
  let im = FIMG.get(src);
  if (!im) {
    im = new Image();
    im.onload = () => {
      if ($('#hub').classList.contains('on')) drawPortraits();
      if (ED) edPreview();
    };
    im.src = src;
    FIMG.set(src, im);
  }
  return im.complete && im.naturalWidth ? im : null;
}
/* ---------- yüz ve forma editörü ---------- */
let ED = null;
const KITPAL = [
  '#e63946',
  '#ff8a1f',
  '#ffc72c',
  '#ffe14d',
  '#2fb36d',
  '#20b27a',
  '#2ec4b6',
  '#3fe0ff',
  '#1f7ae0',
  '#1d3fa8',
  '#5a3fc0',
  '#b46bff',
  '#e055a0',
  '#7a1020',
  '#6b4f3a',
  '#ffffff',
  '#cfd6dc',
  '#4a5560',
  '#2b2d42',
  '#111111',
];
function openEd(tab) {
  const sp = selP(),
    k = myKit();
  ED = {
    tab,
    sp,
    f: {
      name: sp.name,
      portrait: sp.portrait ?? sp.no % 16,
      skin: sp.skin,
      hair: sp.hair,
      hs: sp.hs || 0,
      eye: sp.eye || 0,
      br: sp.br || 0,
      acc: sp.acc || 0,
      accC: sp.accC || '#e63946',
      img: sp.img || null,
    },
    k: { ad: k.ad, k: k.k, c1: k.c1, c2: k.c2, sh: k.sh, so: k.so, gk: k.gk, pat: k.pat || 0 },
  };
  show('#edit', true);
  edRender();
}
function swatches(fd, list, cur) {
  const lc = String(cur).toLowerCase();
  return `<div class="sws">${list.map((c) => `<button class="sw${c.toLowerCase() === lc ? ' on' : ''}" style="background:${c}" data-f="${fd}" data-v="${c}" aria-label="Renk ${c}"></button>`).join('')}<label class="sw cust${list.some((c) => c.toLowerCase() === lc) ? '' : ' on'}" title="Özel renk"><input type="color" data-f="${fd}" value="${cur}" aria-label="Özel renk"></label></div>`;
}
function opts(fd, names, cur) {
  return `<div class="eo">${names.map((n, i) => `<button class="chip${i === +cur ? ' sel' : ''}" data-f="${fd}" data-v="${i}" data-n="1">${n}</button>`).join('')}</div>`;
}
function edRender() {
  const f = ED.f,
    k = ED.k,
    face = ED.tab === 'face';
  for (const b of document.querySelectorAll('#edTabs button'))
    b.classList.toggle('sel', b.dataset.t === ED.tab);
  $('#edTitle').textContent = face ? 'Yüz editörü' : 'Forma editörü';
  $('#edViews').innerHTML = (face ? ['Ön', 'Yan', 'Arka'] : ['Oyuncu', 'Arka', 'Kaleci'])
    .map((s) => `<span>${s}</span>`)
    .join('');
  $('#edBody').innerHTML = face
    ? `<div class="lab">Oyuncu yüzü</div><div class="heads">${Array.from({ length: 16 }, (_, i) => `<button aria-label="Yüz ${i + 1}" class="pickFace ${i === f.portrait && !f.img ? 'active' : ''}" data-f="portrait" data-v="${i}" data-n="1" style="background-position:${((i % 4) * 100) / 3}% ${(Math.floor(i / 4) * 100) / 3}%"></button>`).join('')}</div><button class="chip" data-f="portrait" data-v="-1" data-n="1">Kendi yüzünü çiz</button><div class="imr">${f.img ? `<img src="${f.img}" alt="Yüklenen yüz">` : ''}<button class="chip" data-a="img-up">${f.img ? 'Görseli değiştir' : 'Görsel yükle'}</button>${f.img ? '<button class="chip" data-a="img-del">Görseli kaldır</button>' : ''}<input type="file" id="edFile" accept="image/*" hidden></div>
  <div class="imh" id="edImgMsg">PNG ya da JPG, sadece kafa. Düz arka plan otomatik silinir. Görsel varken çizilmiş yüz yerine o kullanılır; arkadan görünüşte aşağıdaki saç rengi görünür.</div>
  <div class="lab">İsim</div><input class="tin" data-f="name" maxlength="12" value="${esc(f.name)}">
  <div class="lab">Ten rengi</div>${swatches('skin', SKIN_ALL, f.skin)}
  <div class="lab">Saç modeli</div>${opts('hs', HSTY, f.hs)}
  <div class="lab">Saç ve sakal rengi</div>${swatches('hair', HAIR_ALL, f.hair)}
  <div class="lab">Gözler</div>${opts('eye', EYES, f.eye)}
  <div class="lab">Sakal</div>${opts('br', BEARD, f.br)}
  <div class="lab">Aksesuar</div>${opts('acc', ACCS, f.acc)}
  ${f.acc ? `<div class="lab">Aksesuar rengi</div>${swatches('accC', ACC_C, f.accC)}` : ''}`
    : `<div class="two"><div><div class="lab">Takım adı</div><input class="tin" data-f="ad" maxlength="16" value="${esc(k.ad)}"></div><div><div class="lab">Kısaltma</div><input class="tin" data-f="k" maxlength="3" value="${esc(k.k)}" style="width:84px"></div></div>
  <div class="lab">Desen</div>${opts('pat', PATS, k.pat)}
  <div class="lab">Forma rengi</div>${swatches('c1', KITPAL, k.c1)}
  <div class="lab">Desen ve numara rengi</div>${swatches('c2', KITPAL, k.c2)}
  <div class="lab">Şort</div>${swatches('sh', KITPAL, k.sh)}
  <div class="lab">Çorap</div>${swatches('so', KITPAL, k.so)}
  <div class="lab">Kaleci forması</div>${swatches('gk', KITPAL, k.gk)}`;
  edPreview();
}
function edPreview() {
  const c = $('#edCv'),
    w = c.clientWidth || 360,
    h = c.clientHeight || 240;
  c.width = Math.round(w * DPR);
  c.height = Math.round(h * DPR);
  const g = c.getContext('2d'),
    o = ctx;
  ctx = g;
  try {
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#2f7d3e');
    bg.addColorStop(1, '#1b5428');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.05)';
    for (let i = 1; i < 8; i += 2) g.fillRect((i * w) / 8, 0, w / 8, h);
    const sp = ED.sp,
      face = { ...sp, ...ED.f, gk: sp.pos === 'KL' },
      kit = ED.k,
      isF = ED.tab === 'face',
      gkp = { ...(sp.pos === 'KL' ? face : PRO.squad[PRO.xi[0]]), gk: true },
      out = { ...face, gk: false };
    const V = isF
        ? [
            [face, 0, false],
            [face, 1, false],
            [face, 0, true],
          ]
        : [
            [out, 0, false],
            [out, 0, true],
            [gkp, 0, false],
          ],
      u = Math.min(h / 2.55, w / 6.4);
    V.forEach(([pp, side, back], i) => {
      const x = (w * (i * 2 + 1)) / 6,
        y = h * 0.92;
      g.save();
      g.fillStyle = 'rgba(0,0,0,.25)';
      g.beginPath();
      g.ellipse(x, y, u * 0.5, u * 0.17, 0, 0, PI * 2);
      g.fill();
      g.translate(x, y);
      g.scale(u, u);
      chibi(pp, kit, side, back, 0);
      g.restore();
      if (back && !pp.gk) {
        const n = isF ? sp.no : 10;
        g.font = `900 ${Math.round(u * 0.3)}px Nunito,sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.lineWidth = 3;
        g.strokeStyle = 'rgba(0,0,0,.35)';
        g.strokeText(n, x, y - u * 0.88);
        g.fillStyle = kit.c2;
        g.fillText(n, x, y - u * 0.88);
      }
    });
  } finally {
    ctx = o;
  }
}
function edClose() {
  show('#edit', false);
  ED = null;
}
$('#edTabs').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b || !ED) return;
  ED.tab = b.dataset.t;
  edRender();
};
$('#edBody').onclick = (e) => {
  const ab = e.target.closest('button[data-a]');
  if (ab && ED) {
    if (ab.dataset.a === 'img-up') $('#edFile').click();
    else {
      ED.f.img = null;
      edRender();
    }
    return;
  }
  const b = e.target.closest('button[data-f]');
  if (!b || !ED) return;
  if (b.dataset.f === 'portrait') ED.f.img = null;
  else if (ED.tab === 'face' && !ED.f.img) ED.f.portrait = -1;
  (ED.tab === 'face' ? ED.f : ED.k)[b.dataset.f] = b.dataset.n ? +b.dataset.v : b.dataset.v;
  SFX.play('kick', 0.25);
  edRender();
};
$('#edBody').oninput = (e) => {
  const t = e.target;
  if (!ED || !t.dataset.f) return;
  if (t.type === 'color') ED.f.portrait = -1;
  (ED.tab === 'face' ? ED.f : ED.k)[t.dataset.f] = t.value;
  edPreview();
};
$('#edBody').onchange = (e) => {
  if (ED && e.target.id === 'edFile' && e.target.files[0]) {
    const msg = $('#edImgMsg');
    msg.textContent = 'Görsel işleniyor…';
    procFaceImg(e.target.files[0])
      .then((u) => {
        if (!ED) return;
        ED.f.img = u;
        SFX.play('sihir', 0.4);
        edRender();
      })
      .catch((er) => {
        msg.textContent = 'Olmadı: ' + er.message;
      });
    return;
  }
  if (ED && e.target.type === 'color') edRender();
};
$('#edRnd').onclick = () => {
  if (!ED) return;
  if (ED.tab === 'face')
    Object.assign(ED.f, randFace(Math.random), { portrait: Math.floor(Math.random() * 16), img: null });
  else {
    const a = pick(KITPAL);
    let b = pick(KITPAL);
    while (b === a) b = pick(KITPAL);
    Object.assign(ED.k, {
      c1: a,
      c2: b,
      sh: pick([a, b, '#ffffff', '#111111']),
      so: pick([a, b]),
      gk: pick(KITPAL.filter((c) => c !== a && c !== b)),
      pat: Math.floor(Math.random() * PATS.length),
    });
  }
  SFX.play('sihir', 0.4);
  edRender();
};
$('#edCancel').onclick = edClose;
$('#edSave').onclick = () => {
  if (!ED) return;
  const f = ED.f,
    sp = ED.sp;
  Object.assign(sp, {
    portrait: f.portrait,
    name: String(f.name).trim().slice(0, 12) || sp.name,
    skin: f.skin,
    hair: f.hair,
    hs: +f.hs,
    eye: +f.eye,
    br: +f.br,
    acc: +f.acc,
    accC: f.accC,
    img: f.img || null,
  });
  if (!savePro()) {
    $('#edTitle').textContent = 'Kaydedilemedi: tarayıcı hafızası dolu';
    return;
  }
  edClose();
  SFX.play('sihir', 0.5);
  renderHub();
};
