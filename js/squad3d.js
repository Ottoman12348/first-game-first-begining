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
  // İkosahedronun 12 köşesi ve 20 yüzünden kesintisiz bir 32 panel doku çıkar.
  function ballPanels(g,w,h) {
    const axes=[],phi=(1+Math.sqrt(5))/2;
    for(const a of [-1,1])for(const b of [-phi,phi]){
      axes.push(new V(0,a,b).normalize(),new V(b,0,a).normalize(),new V(a,b,0).normalize());
    }
    for(let i=0;i<12;i++)for(let j=0;j<i;j++)for(let k=0;k<j;k++){
      const a=axes[i],b=axes[j],c=axes[k];
      if(Math.min(a.dot(b),b.dot(c),c.dot(a))>.44)axes.push(a.clone().add(b).add(c).normalize());
    }
    const img=g.createImageData(w,h);
    const ink=[14,26,52],line=[139,156,169],white=[252,253,255],lime=[228,255,77];
    for(let j=0;j<h;j++){
      const t=(j+.5)*PI/h,rad=Math.sin(t),y=Math.cos(t);
      for(let i=0;i<w;i++){
        const a=(i+.5)*2*PI/w,x=-rad*Math.cos(a),z=rad*Math.sin(a);
        let best=-2,next=-2,panel=0;
        for(let k=0;k<axes.length;k++){
          const v=axes[k],d=x*v.x+y*v.y+z*v.z-(k<12?.029:0);
          if(d>best){ next=best; best=d;panel=k; }
          else if(d>next)next=d;
        }
        const edge=best-next;
        const c=edge<.005?line:panel>=12?white:edge>.023&&edge<.04?lime:ink;
        const idx=4*(i+w*j),shade=edge<.014?.91:1;
        for(let n=0;n<3;n++)img.data[idx+n]=c[n]*shade;
        img.data[idx+3]=255;
      }
    }
    g.putImageData(img,0,0);
  }
  const football=mesh(scene,new T.SphereGeometry(.255,36,24),
    new T.MeshStandardMaterial({map:paint(512,256,ballPanels),roughness:.47}));
  football.name='Maç topu';
  football.castShadow=true;
  const roll={time:0,ball:null,x:0,y:0,axis:new V(),turn:new T.Quaternion()};
  const hand=new V(),grip=new V();
  function moveFootball(b,S,show){
    football.position.set(b.x,.255+b.z,b.y);
    if(show)football.position.set(FW/2-.01,.57+.315*(1-Math.cos(S.time*4.6)),FH/2+.56);
    const held=b.owner?.gk && (S.mode==='replay'?b.held:gkHands(b.owner));
    if(held){
      const r=rigs.find(r=>r.p===b.owner);
      if(r && !r.model){
        grip.set(0,0,0);
        for(const {elbow} of r.limbs)grip.add(hand.set(0,-.245,.055).applyMatrix4(elbow.matrixWorld));
        const release = r.p.kick>0 ? ease(win(.34-r.p.kick,0,r.p.contactDelay||CONTACT)) : 0;
        football.position.y=LE(football.position.y,.3,release);
        football.position.lerp(grip.multiplyScalar(.5),1-release);
      }
    }
    const dt=S.time-roll.time, dx=b.x-roll.x,dy=b.y-roll.y,d=HY(dx,dy);
    if(b!==roll.ball || dt<0 || dt>.25) football.quaternion.identity();
    else if(!held && dt>0 && d>.00001 && d<5.6){
      // Yerde katedilen yol, havada falso ve vuruşun yönü dönüşü belirler.
      const spin=b.spin||0,ts=b.ts||0;
      const rate=b.z>.018 ? CL((ts===0?9:ts*6),-22,26)*dt : d/.255;
      roll.axis.set(dy/d*rate,-spin*dt*26,-dx/d*rate);
      const radians=roll.axis.length();
      roll.turn.setFromAxisAngle(roll.axis.normalize(),radians);
      football.quaternion.premultiply(roll.turn).normalize();
    }
    roll.x=b.x;roll.y=b.y;roll.time=S.time;roll.ball=b;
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
    const tex = paint(768, 256, (c) => {
      const w=384,h=128;
      c.scale(2,2);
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
          c.setTransform(2,0,0,2,0,0);
          break;
        case 4:
          c.fillRect(0, 0, 96, h);
          break;
      }
      c.fillStyle = main;
      c.fillRect(238, 4, 100, 112);
      const folds=c.createLinearGradient(0,0,0,h);
      for(const [at,col] of [[0,'#fff3'],[.3,'#fff0'],[.79,'#01162d14'],[.85,'#fff1'],[.92,'#0003'],[1,'#fff2']])folds.addColorStop(at,col);
      c.fillStyle=folds;
      c.fillRect(0,0,w,h);
      c.fillStyle='#fff1';
      for(let x=0;x<w;x+=3)c.fillRect(x,0,.55,h);
      printCrest(c,kit,100,21,38);
      c.textAlign = 'center';
      c.fillStyle = '#fff';
      c.strokeStyle = '#162239';
      c.lineWidth = 4;
      c.font = '900 italic 23px sans-serif';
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
    jersey.castShadow=true;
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
      surface.castShadow=true;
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
      cap.children.forEach(o=>o.castShadow=true);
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
            'lock',
            hair,
            x,
            0.47 - 0.48 * x * x,
            mohawk ? i * 0.114 : 0.14,
            .112,
            .37 + rand()*.07,
            0.15,
            -0.72,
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
      part(thigh, 'muscle', skin, 0, -leg*.57, 0, .108, leg*.91, .111);
      part(thigh,'shorts',kit.sh,0,-.077,0,.139,.218,.156);
      part(thigh,'tube',trim,0,-.17,0,.142,.018,.159);
      part(thigh,'box',trim,s*.137,-.08,0,.013,.167,.033,0,0,s*.025);
      part(shin, 'soft', skin, 0, 0, 0, 0.091, 0.097, 0.095);
      part(shin,'calf',kit.so,0,-leg*.555,-.008,.097,leg*.91,.099);
      part(shin,'tube',kit.so,0,-.051,0,.099,.057,.104);
      part(shin,'tube',trim,0,-.05,0,.101,.012,.106);
      part(shin, 'tube', trim, 0, -.074, 0, .102, .02, .106);
      part(shoe, 'soft', boots?.[1]||'#171c30', 0, 0.014, 0.049, 0.111, 0.099, 0.187);
      part(shoe, 'soft', boots ? boots[2] : id % 2 ? '#ffb532' : '#63ffce', 0, -0.039, 0.049, 0.116, 0.042, 0.193);
      for(const foot of [-1,1])for(const depth of [-.046,.14])
        part(shoe,'tube','#333047',foot*.053,-.073,depth,.022,.032,.024);
      part(shoe,'soft',boots?.[1]||'#171c30',0,.049,.067,.086,.069,.108,-.28);
      for(let j=0;j<3;j++)part(shoe,'box','#eaf5ff',0,.108-j*.009,.045+j*.037,.115,.011,.014,-.23,0,.04*s);
      part(shoe,'box',boots?.[2]||trim,s*.102,.023,.052,.014,.033,.14,-.33);
      part(arm,'sleeve',cloth,0,-.036,0,.111,.23,.125);
      part(arm,'muscle',p.gk?cloth:skin,0,-.184,0,.084,.17,.086);
      part(arm, 'tube', trim, 0, -.14, 0, .11, .028, .124);
      part(elbow,'soft',p.gk?cloth:skin,0,0,0,.074,.075,.077);
      if(wrist){
        part(elbow,'tube',wrist[1],0,-.155,0,.085,.098,.087);
        part(elbow,'tube',wrist[2],0,-.155,0,.087,.018,.089);
      }else part(elbow,'tube',p.gk?trim:'#f5f7fa',0,-.178,0,.071,.042,.075);
      part(elbow,'muscle',p.gk?cloth:skin,0,-.095,0,.076,.197,.078);
      part(elbow, 'soft', p.gk ? '#fbfeff' : skin, 0, -0.235, 0.014, p.gk ? 0.119 : 0.084, 0.103, 0.096);
      if(p.gk){
        for(let i=0;i<4;i++)part(elbow,'soft','#fff9ee',(i-1.5)*.052,-.307,.02,.032,.095,.065,0,0,(i-1.5)*.11);
        part(elbow,'soft',trim,0,-.26,-.057,.105,.078,.036);
        part(elbow,'soft','#fff9ee',-s*.109,-.24,.055,.05,.081,.06,0,0,-s*.66);
      }else part(elbow,'soft',skin,-s*.051,-.22,.075,.042,.049,.045,0,0,s*.34);
      return { s, thigh, shin, shoe, arm, elbow };
    });
    const shadow = shade(root, 1.84, 1.03);
    const cast = shade(root, 1.35, 2.78);
    cast.rotation.order = 'YXZ';
    cast.rotation.y = -0.63;
    return { p, base, hips, torso, head, eyes, limbs, shadow, cast, leg };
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
  function update(show, S, shadows) {
    if (
      !root ||
      (show && heroTeam !== CFG.team) ||
      rigs.some((r, i) => (!show&&r.model!==clubModels.get(r.key))|| S.T[i < 7 ? 0 : 1].pl[i % 7] !== r.p)
    )
      rebuild(show, S);
    for (const [i, r] of rigs.entries()) {
      r.base.scale.setScalar(r.p.bd.sc);
      poseFootballer(r, show && i === 6, S);
      r.cast.visible=!shadows;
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
    moveFootball(b,S,show);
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
  function studioModel(sp,kit,card=false){
    dispose(root);
    root=node(scene);
    pack=batch(root,false);
    shirtList=[];
    const p={...sp,src:sp,studio:true,i:1,num:sp.no,bd:bodyOf(sp),gk:sp.pos==='KL',
      x:0,y:0,ph:0,gait:0,slide:0,divDir:1,ang:half,bodyAngle:half};
    const rig=makePlayer(p,kit,false);
    if(card){
      Object.assign(p,{ph:1.2,gait:.81,sprintBlend:.75});
      if(!p.gk&&['FV','KAN'].includes(sp.pos))Object.assign(p,{kick:.193,kt:1,kp:.98,kw:1,kickStyle:'drive'});
    }
    poseFootballer(rig,false,{time:1,phase:'idle',ball:{}});
    if(card){
      rig.cast.visible=rig.shadow.visible=false;
      rig.torso.rotation.y=-.33;
      rig.torso.rotation.z=-.16;
      rig.head.rotation.y=-.15;
      for(const l of rig.limbs){
        l.arm.rotation.z=l.s*(p.gk?1.32:l.s===1?1.21:.64);
        l.arm.rotation.x=l.s===1?.55:-.87;
        l.elbow.rotation.x=-.45;
      }
    }
    pack.sync();
    for(const [m,n] of shirtList){m.matrix.copy(n.matrixWorld);m.matrixWorldNeedsUpdate=true}
    return root;
  }
  return { update,studioModel };
}
