'use strict';
function makeSquad3D({ T, V, scene, node, mesh, batch, paint, plane, dispose, shared }) {
  const half = PI / 2;
  let root,
    rigs = [],
    pack,
    shirtList,
    heroTeam;
  const shadowTex = paint(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 2, 64, 64, 64);
    r.addColorStop(0, '#000d17ab');
    r.addColorStop(0.45, '#00132266');
    r.addColorStop(1, '#00172200');
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  });
  shared.add(shadowTex);
  function shade(owner, w, h) {
    return plane(owner, w, h, shadowTex, 0, 0.016, 0, -half, 0, {
      transparent: true,
      depthWrite: false,
    });
  }
  function ring(radius, c) {
    const r = mesh(
      scene,
      new T.RingGeometry(radius - 0.068, radius, 48),
      new T.MeshBasicMaterial({ color: c, side: T.DoubleSide }),
    );
    r.rotation.x = -half;
    return r;
  }
  const marker = ring(0.78, 0xffdb32),
    target = ring(0.64, 0xeafffc);
  const football = mesh(
    scene,
    new T.SphereGeometry(0.255, 28, 20),
    new T.MeshStandardMaterial({ roughness: 0.53 }),
  );
  // Top yuvarlanırken gittiği yöne dik eksen etrafında döner (kaymadan yuvarlanma).
  const roll = { x: null, y: 0, axis: new T.Vector3(), turn: new T.Quaternion() };
  const patchGeo = new T.CircleGeometry(0.101, 5);
  const dark = new T.MeshStandardMaterial({ color: 0x101928 });
  const phi = (1 + Math.sqrt(5)) / 2;
  for (let i = 0; i < 3; i++)
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const v = new V(
          ...[
            [0, a, b * phi],
            [b * phi, 0, a],
            [a, b * phi, 0],
          ][i],
        ).normalize();
        const patch = mesh(football, patchGeo, dark);
        patch.position.copy(v).multiplyScalar(0.257);
        patch.quaternion.setFromUnitVectors(new V(0, 0, 1), v);
      }
  const spot = shade(scene, 0.85, 0.65);
  const flecks = new T.InstancedMesh(
    new T.BoxGeometry(0.09, 0.032, 0.17),
    new T.MeshBasicMaterial(),
    800,
  );
  flecks.frustumCulled = false;
  scene.add(flecks);
  const temp = new T.Object3D(),
    tint = new T.Color();

  function shirt(p, kit) {
    const tex = paint(384, 128, (c, w, h) => {
      const main = p.gk ? kit.gk : kit.c1;
      c.fillStyle = main;
      c.fillRect(0, 0, w, h);
      c.fillStyle = p.gk ? '#0d2139' : kit.c2;
      switch (p.gk ? 5 : kit.pat || 0) {
        case 0:
          c.fillRect(78, 0, 36, h);
          break;
        case 1:
          for (let x = 2; x < w; x += 48) c.fillRect(x, 0, 19, h);
          break;
        case 2:
          for (let y = 19; y < h; y += 46) c.fillRect(0, y, w, 17);
          break;
        case 3:
          c.transform(1, 0, -0.9, 1, 0, 0);
          c.fillRect(138, 0, 33, h);
          c.resetTransform();
          break;
        case 4:
          c.fillRect(0, 0, 96, h);
          break;
      }
      c.fillStyle = main;
      c.fillRect(238, 4, 100, 112);
      c.fillStyle = '#ffe29f';
      c.beginPath();
      c.moveTo(107, 38);
      c.lineTo(127, 38);
      c.lineTo(125, 54);
      c.lineTo(117, 61);
      c.lineTo(109, 54);
      c.fill();
      c.font = '900 14px sans-serif';
      c.fillStyle = '#091831';
      c.textAlign = 'center';
      c.fillText('★', 117, 53);
      c.fillStyle = '#fff';
      c.strokeStyle = '#162239';
      c.lineWidth = 4;
      c.font = '900 italic 26px sans-serif';
      c.strokeText(kit.k, 96, 91);
      c.fillText(kit.k, 96, 91);
      c.font = '900 74px sans-serif';
      c.strokeText(p.num, 288, 98);
      c.fillText(p.num, 288, 98);
      c.font = '900 16px sans-serif';
      c.fillText(p.name.toLocaleUpperCase('tr').slice(0, 10), 288, 29, 84);
      c.fillStyle = kit.c2;
      c.fillRect(0, 120, w, 5);
    });
    const shape = [
      [0.219, -0.29],
      [0.251, -0.24],
      [0.225, -0.1],
      [0.266, 0.14],
      [0.27, 0.2],
      [0.21, 0.258],
      [0.119, 0.288],
    ].map(([x, y]) => new T.Vector2(x, y));
    const jersey = mesh(
      root,
      new T.LatheGeometry(shape, 24, -half),
      new T.MeshStandardMaterial({ map: tex }),
    );
    jersey.matrixAutoUpdate = false;
    return jersey;
  }
  function face(head, p, part, skin, hair, id,ref) {
    const custom = id < 0;
    const go = (type, c, x, y, z, w, h, d, ...r) => part(head, type, c, x, y, z, w, h, d, ...r);
    const round = (...a) => go('soft', ...a);
    const black = '#1d1620';
    const rand = rngOf(745 + id);
    if(!ref)go('ball', skin, 0, 0, 0, 0.461, 0.48, 0.441);
    for (const s of [-1, 1]) {
      round(skin, s * 0.45, -0.048, 0.015, 0.091, 0.118, 0.079);
      round(new T.Color(skin).multiplyScalar(0.68), s * 0.475, -0.05, 0.077, 0.04, 0.061, 0.026);
    }
    if (p.img) {
      const tx = new T.Texture(),
        image = new Image();
      image.onload = () => {
        tx.image = image;
        tx.colorSpace = T.SRGBColorSpace;
        tx.needsUpdate = true;
      };
      image.src = p.img;
      const mask = mesh(
        root,
        new T.SphereGeometry(0.493, 32, 20, -2.78, 2.42, 0.08, 2.87),
        new T.MeshBasicMaterial({ map: tx, transparent: true, side: T.FrontSide }),
      );
      mask.matrixAutoUpdate = false;
      shirtList.push([mask, head]);
    }
    const eyes = [];
    if(ref){
      const surface=faceSurface(T,ref,shared,skin);
      root.add(surface);shirtList.push([surface,head]);
      eyes.blink=surface.userData.blink;
    }else if(!p.img){
    for (const s of [-1, 1]) {
      const eye = node(head, s * 0.172, 0.003, 0.391);
      eye.rotation.y = s * 0.32;
      eyes.push(eye);
      const add = (c, x, y, z, w, h, d) => part(eye, 'soft', c, x, y, z, w, h, d);
      const height = custom && p.eye === 0 ? 0.069 : 0.101;
      add(black, 0, 0.009, -0.003, 0.118, height + 0.01, 0.036);
      add('#fff8e9', 0, 0, 0, 0.117, height, 0.039);
      add(p.src?.look?.eyes || (id % 4 === 0 ? '#215469' : '#503127'), -s * 0.012, 0.003, 0.031, 0.071, height * 0.88, 0.024);
      add('#150f18', -s * 0.012, 0.005, 0.05, 0.049, height * 0.68, 0.012);
      add('#ffffff', 0.012, 0.044, 0.064, 0.019, 0.019, 0.009);
      go(
        'soft',
        hair,
        s * 0.173,
        0.14,
        0.384,
        0.148,
        0.032,
        0.036,
        0,
        0.34 * s,
        s * (p.src?.look?.brow ?? (id % 3 === 1 ? 0.11 : 0.28)),
      );
      if (id === 12 || id === 0 || p.acc === 3)
        go(
          'box',
          id === 12 ? '#ffdfb2' : '#b45745',
          s * 0.25,
          -0.111,
          0.353,
          0.089,
          0.025,
          0.018,
          0,
          s * 0.54,
          0.27 * s,
        );
    }
    round(skin, 0, -0.08, 0.431, 0.05, 0.038, 0.036);
    const smile = p.src?.look?.smile ?? Number(id % 3 !== 2);
    if(smile===2){
      round('#561d1f',0,-.19,.405,.115,.059,.022);
      round('#fff7e8',0,-.173,.423,.093,.022,.012);
    }
    for (let i = -3; smile!==2 && i <= 3; i++) {
      const x = i / 3;
      go(
        'detail',
        '#602e26',
        x * 0.094,
        -0.192 + (smile ? 0.021 : -0.009) * x * x,
        0.403 - 0.011 * x * x,
        0.023,
        0.013,
        0.013,
      );
    }
    }
    const beard=p.src?.look?.beard??([3,7,10,14].includes(id)||custom&&p.br===2);
    const fullBeard=ref===matchFaces[0];
    if (beard) {
      for (let i = -9; i <= 9; i++) {
        const a = i / 7;
        round(
          hair,
          Math.sin(a) * 0.349,
          (fullBeard ? -.369 : -.331) + .17 * a * a,
          (fullBeard ? .29 : .294) * Math.cos(a),
          0.088,
          fullBeard ? .106 : .084,
          fullBeard ? .098 : .07,
        );
      }
    }
    if(!ref&&beard&&(id===7||id===3||p.src?.look?.beard)){
      for(const s of [-1,1])round(hair,s*.085,-.137,.417,.115,.037,.035,0,.16*s,-s*.15);
      round(hair,0,-.373,.246,.224,.108,.115);
    }
    const style = p.src?.look?.style ?? (custom ? ([0, 8, 5, 12, 6, 10, 0][p.hs] ?? 0) : id);
    const band=gearStyles[p.src?.gear?.band]?.[1] || (style===5?'#efb731':style===15?'#ce1d36':null);
    if(style!==7||band){
      const cap=hairShell(T,hair,style,band);
      root.add(cap);shirtList.push([cap,head]);
    }
    if (style !== 7) {
      const curls = [2,5,9,15].includes(style);
      const braided = style===1||style===11;
      const shortCut = style===8||style===14;
      const count = braided||shortCut ? 0 : curls ? 24 : 12;

      if(braided){
        // Rounded rows follow the scalp and hang behind the ears.
        for(let row=-3;row<=3;row++){
          const x=row*.134,r=Math.sqrt(1-(x/.5)**2);
          for(let j=0;j<8;j++){
            const a=(band?-.75:-.92)+j*.39;
            round(hair,x+.011*(j%2),.119+.416*r*Math.cos(a),-.03-.436*r*Math.sin(a),
              .078,.085,.093);
          }
          for(let j=0;j<5;j++)
            round(hair,x*(1.05+j*.045),.108-j*.09,-.47*r+.013*j,.07,.077,.066);
        }
      }
      if(curls){
        for(let i=0;i<18;i++){
          const a=i*2.4,r=Math.sqrt(i/18);
          round(hair,.346*r*Math.cos(a),.54-.1*r*r+rand()*.045,.31*r*Math.sin(a),
            .102,.094,.107);
        }
      }
      for (let i = 0; i < count; i++) {
        const a = (2 * PI * i) / count;
        const short = [8, 14, 12].includes(style);
        const x = Math.sin(a),
          z = Math.cos(a);
        const k = curls ? .075 + rand()*.048 : short ? .074 : .115;
        const y = (band?.387:.311)+.061*z + (curls ? rand()*.063 : 0);
        go(
          curls ? 'soft' : 'detail',
          hair,
          x * (band?.323:.355),
          y,
          z * (band?.28:.32) - 0.02,
          k,
          k * (curls ? 1 : 1.26),
          k * 1.17,
          -0.3,
          a,
          -0.32,
        );
      }
      if ([0, 3, 4, 6, 12, 13, 15].includes(style)) {
        for (let i = -3; i <= 3; i++) {
          const mohawk = style === 12;
          const x = mohawk ? 0 : i * 0.096;
          go(
            'soft',
            hair,
            x,
            0.482 - 0.48 * x * x,
            mohawk ? i * 0.114 : 0.14,
            .112,
            .157 + rand()*.055,
            0.163,
            -0.68,
            0,
            mohawk ? 0 : style===4 ? -1.02 : -.52,
          );
        }
      }
      if (style === 10) round(hair, 0, 0.47, -0.32, 0.237, 0.217, 0.208);

    }
    if (custom && p.acc === 2)
      for (const s of [-1, 1]) go('brim', p.accC, s * 0.17, 0, 0.439, 0.134, 0.126, 0.13, 0, 0.28 * s);
    return eyes;
  }

  function makePlayer(p, kit,showcase) {
    const { part, tree } = pack;
    const base = node(tree),
      hips = node(base),
      torso = node(hips),
      head = node(torso, 0, 0.73, 0);
    const ref=playerFace(p.src);
    const id = p.img ? -1 : ref?.hair??p.portrait??p.num%16,
      skin = p.src?.look?.skin || ref?.skin || headTones[id] || p.skin,
      hair = p.src?.look?.hair || ref?.tone || hairTones[id] || p.hair;
    const boots=gearStyles[p.src?.gear?.boots],wrist=gearStyles[p.src?.gear?.wrist];
    const cloth = p.gk ? kit.gk : kit.c1,
      trim = p.gk ? '#202937' : kit.c2;
    const shape=visualShape(p.src);
    const width = shape.w*(p.gk?1.08:1),
      leg = 0.31 * shape.leg;
    base.scale.setScalar(p.bd.sc);
    head.scale.setScalar(shape.hd);
    const eyes = face(head, p, part, skin, hair, id,ref);
    const top = node(torso, 0, 0, 0);
    top.scale.set(width, 1, 0.79);
    shirtList.push([shirt(p, kit), top]);
    part(torso, 'tube', skin, 0, 0.29, 0, 0.118, 0.18, 0.11);
    part(torso, 'tube', trim, 0, 0.261, 0, 0.153, 0.036, 0.132);
    part(hips, 'soft', kit.sh, 0, 0, 0, 0.281 * width, 0.162, 0.209);
    const limbs = [-1, 1].map((s) => {
      const thigh = node(hips, s * 0.137 * width, -0.011, 0),
        shin = node(thigh, 0, -leg, 0),
        shoe = node(shin, 0, -leg, 0.026);
      const arm = node(torso, s * 0.258 * width, 0.168, 0),
        elbow = node(arm, 0, -0.264, 0);
      part(thigh, 'tube', skin, 0, -0.171, 0, 0.09, 0.29, 0.096);
      part(thigh, 'tube', kit.sh, 0, -0.078, 0, 0.133, 0.199, 0.145);
      part(thigh, 'tube', trim, 0, -0.16, 0, 0.135, 0.023, 0.147);
      part(shin, 'soft', skin, 0, 0, 0, 0.091, 0.097, 0.095);
      part(shin, 'tube', kit.so, 0, -leg * 0.56, 0, 0.092, leg * 0.89, 0.096);
      part(shin, 'tube', trim, 0, -0.078, 0, 0.095, 0.031, 0.099);
      part(shoe, 'soft', boots?.[1]||'#171c30', 0, 0.014, 0.049, 0.111, 0.099, 0.187);
      part(shoe, 'soft', boots ? boots[2] : id % 2 ? '#ffb532' : '#63ffce', 0, -0.039, 0.049, 0.116, 0.042, 0.193);
      part(shoe, 'box', '#ffffff', 0, 0.091, 0.106, 0.135, 0.014, 0.045, -0.26);
      for(let j=0;j<3;j++)part(shoe,'box','#eaf5ff',0,.108-j*.009,.045+j*.037,.115,.011,.014,-.23,0,.04*s);
      part(shoe,'box',boots?.[2]||trim,s*.102,.023,.052,.014,.033,.14,-.33);
      part(arm, 'soft', cloth, 0, -0.043, 0, 0.115, 0.14, 0.117);
      part(arm, 'tube', p.gk?cloth:skin, 0, -0.184, 0, 0.071, 0.168, 0.074);
      part(arm, 'tube', trim, 0, -0.132, 0, 0.102, 0.035, 0.103);
      part(elbow,'soft',skin,0,0,0,.073,.078,.073);
      if(wrist){
        part(elbow,'tube',wrist[1],0,-.155,0,.085,.098,.087);
        part(elbow,'tube',wrist[2],0,-.155,0,.087,.018,.089);
      }else part(elbow,'tube',p.gk?trim:'#f5f7fa',0,-.178,0,.071,.042,.075);
      part(elbow, 'soft', p.gk?cloth:skin, 0, -0.083, 0, 0.075, 0.154, 0.079);
      part(elbow, 'soft', p.gk ? '#fbfeff' : skin, 0, -0.235, 0.014, p.gk ? 0.119 : 0.084, 0.103, 0.096);
      if(p.gk){
        for(let i=0;i<4;i++)part(elbow,'soft','#fff9ee',(i-1.5)*.052,-.307,.02,.032,.095,.065,0,0,(i-1.5)*.11);
        part(elbow,'soft','#fff9ee',-s*.109,-.24,.055,.05,.081,.06,0,0,-s*.66);
      }
      return { s, thigh, shin, shoe, arm, elbow };
    });
    const shadow = shade(root, 1.84, 1.03);
    const cast = shade(root, 1.35, 2.78);
    cast.rotation.order = 'YXZ';
    cast.rotation.y = -0.63;
    return { p, base, hips, torso, head, eyes, limbs, shadow, cast, leg };
  }
  function pose(r, hero, S) {
    const { p, base, hips, torso, head, eyes, limbs, shadow, cast, leg } = r;
    const time = S.time,
      phase = hero ? time * 4 : p.ph;
    const mv = hero ? 0 : p.gait,
      cycle = Math.sin(phase);
    const dive = hero ? 0 : p.dive > 0 ? Math.sin(CL(p.dive / 0.72, 0, 1) * PI) : 0;
    // Kaleci topun gittiği yana uçar: gövdenin baktığı yöne göre devrilme tarafı çevrilir (sağ kaledeki kaleci ters bakar).
    const slide = hero ? 0 : CL(p.slide / 0.14, 0, 1);
    const fall = hero || !(p.fall > 0) ? 0 : fallK(p);
    const kick = hero ? 0 : p.kick > 0 ? 1 - p.kick / 0.34 : 0;
    // Özel şut hazırlığı: bacak yavaşça en geriye çekilir, gövde geriye yaslanır (actions.js startSuper).
    const sw = !hero && p.superWind > 0 && S.ball.owner === p ? 1 - p.superWind / SUPER_WIND : 0;
    const wind = hero ? 0 : Math.max(Math.min(1, (p.charge || p.pch || 0) * 1.3), Math.min(1, sw * 1.4));
    // Çalımda gövde sahte tarafa düşer (mLean) ve dizler kırılır (mCrouch), moves.js.
    const lean=hero?0:(p.lean||0)+(p.mLean||0), sprint=hero?0:p.sprintBlend||0, crouch=hero?0:p.mCrouch||0;
    const strike=Math.sin(PI*Math.sqrt(CL(kick,0,1)));
    // Vole (specials.js): vuran bacak bel hizasına kalkıp yandan savrulur, gövde geriye ve yana yaslanır.
    const vol = hero || !(p.vol > 0) ? 0 : Math.sin(CL(1 - p.vol / 0.42, 0, 1) * PI);
    // Kafa vuruşu: zıplamanın ortasında baş ve gövde öne vurur.
    const nod = hero || !(p.head > 0) ? 0 : Math.max(0, Math.sin((1 - p.head / 0.35) * PI * 1.4 - 0.5));
    const save = !hero && p.gk && S.ball.owner === p && gkHands(p);
    // taç: top baş üstünde, sonra kollar öne savrulur
    const holdThrow = !hero && S.phase === 'restart' && S.rest?.type === 'tac' && S.rest.p === p;
    const throwing = !hero && p.thr > 0 ? 1 - p.thr / 0.45 : 0;
    const cheers = !hero && S.phase === 'goal' && S.goalBy?.t === p.t;
    const celebrating = cheers && p === S.goalBy;
    const jump = hero
      ? 0
      : dive * 0.69 +
        (p.head > 0 ? Math.sin((p.head / 0.35) * PI) * 0.55 : 0) +
        (p.hop > 0 ? Math.sin((p.hop / 0.55) * PI) * 0.45 : 0) +
        (cheers ? Math.abs(Math.sin(time * 6 + p.i)) * 0.36 : 0);
    const x = hero ? 48 : p.x,
      z = hero ? 30 : p.y;
    base.position.set(x, jump, z);
    base.rotation.y = hero ? -0.32 + 0.11 * Math.sin(time * 0.82) : half - p.bodyAngle;
    hips.position.y =
      0.093 + leg * 2 + (0.044+.025*sprint) * mv * cycle ** 2 - 0.34 * slide - 0.24 * dive - 0.045 * wind - 0.3 * fall - 0.07 * crouch;
    hips.rotation.set(-slide * 0.92 + fall * 1.35, 0.12 * cycle * mv - .16*strike, dive * p.divDir * Math.sign(Math.cos(p.bodyAngle) || 1) * 1.42);
    torso.position.y = 0.342 + 0.009 * Math.sin(time * 3 + p.i);
    torso.rotation.set(
      mv * (.13+.09*sprint) - .11*wind + .14*strike + .16*crouch - .4*vol + .32*nod,
      -.24 * Math.sin(phase-.19) * mv + .28*strike - .22*lean + (hero ? 0.13 * Math.sin(time) : 0),
      p.stun > 0 && !fall ? 0.15 * Math.sin(time * 22) : -.045 * cycle * mv + .26*lean + .15*strike - .38*vol,
    );
    head.rotation.set(
      -mv * 0.09 + (hero ? Math.sin(time * 2) * 0.05 : 0),
      hero
        ? 0.15 * Math.sin(time * 0.93)
        : CL(Math.sin(p.bodyAngle - p.ang), -0.5, 0.5) + cycle * mv * 0.12,
      hero ? -0.064 : 0,
    );
    if(eyes.blink){
      const t=(time+p.i*.61)%4.2;
      eyes.blink.value=p.studio?0:Math.max(0,1-Math.abs(t-.16)/.085);
    }
    for (const e of eyes)
      e.scale.y = Math.max(0.09, Math.min(1, Math.abs(((time + p.i * 0.53) % 3.7) - 0.09) * 16));
    for (const l of limbs) {
      const { s, thigh, shin, shoe, arm, elbow } = l;
      const stride = phase + (s > 0 ? 0 : PI);
      const swing = Math.sin(stride),
        recover = Math.max(0, Math.cos(stride));
      const bend = 0.12 + mv * (0.19 + recover * (1.16 - 0.53 * swing));
      thigh.rotation.x = -(swing * (.67+.16*sprint) * mv + bend * 0.48);
      thigh.rotation.z = 0.053 * s - .09*lean;
      shin.rotation.x = bend + crouch * 0.5;
      thigh.rotation.x -= crouch * 0.3;
      shoe.rotation.x = -0.38 * bend + recover * 0.48 * mv;
      if (s > 0 && kick) {
        const action = legTarget(1, { kick, kw: p.kw, kp: p.kp, kt: p.kt }, 0, 0);
        const mix=1-eIO(CL((kick-.55)/.45,0,1));
        thigh.rotation.x=LE(thigh.rotation.x,-action.fwd*2.85-action.lift*.88,mix);
        shoe.rotation.x=LE(shoe.rotation.x,.27-.56*strike,mix);
        shin.rotation.x=LE(shin.rotation.x,.1+Math.max(0,-action.fwd)*3.5,mix);
      } else if (s > 0 && wind) {
        thigh.rotation.x += wind * (sw ? 0.75 : 0.36);
        shin.rotation.x += wind * (sw ? 1.25 : 0.64);
      }
      // Çalım (moves.js): çalımı yapan bacak topun üstünden döner (makas) ya da tabanla topu çeker.
      if (!hero && p.move && MOVES[p.move.id]?.leg) {
        const L = MOVES[p.move.id].leg(p.move.u),
          u = p.move.u,
          // Çalım duruşuna yumuşak giriş ve çıkış: bacak koşu adımından bir anda sıçramaz (2026-12-15).
          env = CL(Math.min(u / 0.14, (1 - u) / 0.18), 0, 1),
          e = env * env * (3 - 2 * env);
        if (s === (L.side * p.move.s > 0 ? 1 : -1)) {
          thigh.rotation.x = LE(thigh.rotation.x, -0.35 - L.lift * 0.85 + (L.heel || 0) * 0.7, e);
          thigh.rotation.z += L.sweep * 0.55 * s * e;
          // Gökkuşağı: topuk geriye ve yukarı savrulur, diz sert kırılır.
          shin.rotation.x = LE(shin.rotation.x, 0.25 + L.lift * 0.55 + (L.heel || 0) * 1.9, e);
          shoe.rotation.x = LE(shoe.rotation.x, -0.2 + L.lift * 0.3, e);
        } else {
          // Destek bacağı: ağırlık üstünde, diz hafif kırık; koşu adımının yarısı kadar sallanır.
          thigh.rotation.x = LE(thigh.rotation.x, thigh.rotation.x * 0.5 - 0.12, e);
          shin.rotation.x = LE(shin.rotation.x, Math.max(0.3, shin.rotation.x * 0.6), e);
        }
      }
      if (vol) {
        if (s > 0) {
          thigh.rotation.x = LE(thigh.rotation.x, -1.55, vol);
          thigh.rotation.z = LE(thigh.rotation.z, 0.55, vol);
          shin.rotation.x = LE(shin.rotation.x, 0.18, vol);
          shoe.rotation.x = LE(shoe.rotation.x, 0.35, vol);
        } else {
          thigh.rotation.x = LE(thigh.rotation.x, 0.12, vol);
          shin.rotation.x = LE(shin.rotation.x, 0.4, vol);
        }
      }
      if (slide) {
        thigh.rotation.x = -0.66;
        shin.rotation.x = s > 0 ? 0.06 : 1.03;
      }
      if (hero && s > 0) {
        const tap = Math.max(0, Math.cos(time * 4.6)) ** 4;
        thigh.rotation.x = -0.35 - 0.57 * tap;
        shin.rotation.x = 0.47 - 0.38 * tap;
        shoe.rotation.x = -0.22;
      }
      arm.rotation.x = (.66+.19*sprint) * Math.sin(stride-.22) * mv + .18 + s*strike*.49;
      arm.rotation.z = s * (0.26 + mv * 0.18 + (hero ? 0.18 + 0.085 * Math.sin(time * 2 + s) : 0));
      elbow.rotation.x = -.36 - (.74+.18*sprint+.13*Math.cos(stride))*mv;
      if (kick) arm.rotation.z += s * 0.76 * Math.sin(kick * PI);
      if (vol) arm.rotation.z += s * 0.7 * vol;
      if(p.gk&&!save&&!dive){
        arm.rotation.z+=s*.56*(1-mv);
        thigh.rotation.z+=s*.21*(1-mv);
        shin.rotation.x+=.28*(1-mv);
        thigh.rotation.x-=.15*(1-mv);
      }
      if (save) {
        arm.rotation.x = -0.65;
        elbow.rotation.x = -1.58;
        arm.rotation.z = -s * 0.07;
      }
      if (holdThrow || throwing) {
        const swing = holdThrow ? 0 : Math.sin(CL(throwing * 1.6, 0, 1) * half);
        arm.rotation.x = -3.05 + 2.1 * swing;
        arm.rotation.z = s * 0.16;
        elbow.rotation.x = -0.35 * (1 - swing);
      }
      if (cheers || dive) {
        arm.rotation.z = s * (dive ? 2.93 : celebrating ? 1.69 : 2.46);
        arm.rotation.x = 0;
        elbow.rotation.x = -0.15;
      }
    }
    shadow.position.set(x, 0.016, z);
    shadow.scale.setScalar(1 / (1 + jump * 0.5));
    cast.position.set(x + 0.46, 0.012, z - 0.62);
  }
  function rebuild(show, S) {
    for(const r of rigs)r.model?.root.removeFromParent();
    dispose(root);
    root = node(scene);
    pack = batch(root, true);
    shirtList = [];
    heroTeam = CFG.team;
    rigs = S.T.flatMap((t) =>
      t.pl.map(p=>{
        const kit=show&&p.i===6&&t.id===0?KITS[CFG.team]:t.kit;
        const rig=makePlayer(p,kit,show&&p.i===6&&t.id===0);
        rig.key=modelKey(kit,p.num);
        rig.model=!show?clubModels.get(rig.key):null;
        if(rig.model)root.add(rig.model.root);
        return rig;
      }),
    );
  }
  function update(show, S) {
    if (
      !root ||
      (show && heroTeam !== CFG.team) ||
      rigs.some((r, i) => (!show&&r.model!==clubModels.get(r.key))|| S.T[i < 7 ? 0 : 1].pl[i % 7] !== r.p)
    )
      rebuild(show, S);
    for (const [i, r] of rigs.entries()) {
      r.base.scale.setScalar(r.p.bd.sc);
      pose(r, show && i === 6, S);
      if(r.model){
        const {root:body,bones}=r.model;
        body.position.copy(r.base.position);body.rotation.copy(r.base.rotation);
        body.scale.copy(r.base.scale);
        body.position.y+=r.hips.position.y-(.093+r.leg*2);
        r.base.position.y=-100;
        bones[0].rotation.copy(r.hips.rotation);
        bones[1].rotation.copy(r.torso.rotation);
        bones[2].rotation.copy(r.head.rotation);
        r.limbs.forEach((l,j)=>{
          const k=3+j*4;
          [l.thigh,l.shin,l.arm,l.elbow].forEach((o,n)=>bones[k+n].rotation.copy(o.rotation));
          bones[k+2].rotation.z-=l.s*.32;
        });
      }
      if (show && i !== 6) {
        r.base.position.set(13 + i * 5.1, 0, 7 + (i % 3) * 4);
        r.shadow.position.copy(r.base.position);
        r.cast.position.copy(r.base.position);
      }
    }
    pack.sync();
    for (const [m, n] of shirtList) {
      m.matrix.copy(n.matrixWorld);
      m.matrixWorldNeedsUpdate = true;
    }
    const b = S.ball;
    football.position.set(b.x, 0.254 + b.z, b.y);
    if (show) football.position.set(47.99, 0.57 + 0.315 * (1 - Math.cos(S.time * 4.6)), 30.56);
    {
      const x = football.position.x,
        y = football.position.z,
        mx = roll.x === null ? 0 : x - roll.x,
        my = y - roll.y,
        md = Math.hypot(mx, my);
      if (md > 1e-5 && md < 3) {
        roll.axis.set(my / md, 0, -mx / md);
        roll.turn.setFromAxisAngle(roll.axis, md / 0.255);
        football.quaternion.premultiply(roll.turn);
      }
      roll.x = x;
      roll.y = y;
    }
    football.material.color.set(S.th.ball || '#ffffff');
    spot.position.set(football.position.x, 0.014, football.position.z);
    spot.scale.setScalar(1 + football.position.y * 0.09);
    marker.visible = !!S.ctrl && !S.demo;
    if (marker.visible) marker.position.set(S.ctrl.x, 0.026, S.ctrl.y);
    target.visible = !!S.passHi && !S.demo;
    if (target.visible) target.position.set(S.passHi.x, 0.023, S.passHi.y);
    flecks.count = show ? 0 : S.parts.length;
    S.parts.forEach((p, i) => {
      temp.position.set(p.x, p.z, p.y);
      temp.rotation.set(p.r || 0, p.r || 0, S.time * 6);
      temp.scale.setScalar(p.k === 3 ? 1 : 0.38);
      temp.updateMatrix();
      flecks.setMatrixAt(i, temp.matrix);
      flecks.setColorAt(i, tint.set(p.c));
    });
    flecks.instanceMatrix.needsUpdate = true;
    if (flecks.instanceColor) flecks.instanceColor.needsUpdate = true;
    return rigs[6].base.position;
  }
  // Bu yöntem yalnızca ayrı bir stüdyo örneğinde çağrılır.
  function studioModel(sp,kit){
    dispose(root);
    root=node(scene);
    pack=batch(root,false);
    shirtList=[];
    const p={...sp,src:sp,studio:true,i:1,num:sp.no,bd:bodyOf(sp),gk:sp.pos==='KL',
      x:0,y:0,ph:0,gait:0,slide:0,divDir:1,ang:half,bodyAngle:half};
    const rig=makePlayer(p,kit,false);
    pose(rig,false,{time:1,phase:'idle',ball:{}});
    pack.sync();
    for(const [m,n] of shirtList){m.matrix.copy(n.matrixWorld);m.matrixWorldNeedsUpdate=true}
    return root;
  }
  return { update,studioModel };
}
