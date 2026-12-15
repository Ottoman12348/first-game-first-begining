'use strict';
function makeStadium3D({ T, V, scene, node, mesh, batch, paint, plane, dispose }) {
  let nearStand,
    root,
    theme,
    teamKey,
    nets = [],
    scoreboard,
    scoreText = '',
    flags = [],
    sections = [],
    ribbon;
  const half = Math.PI / 2;
  // Doku metrik saha koordinatlarında bir kez üretilir.
  function field(th) {
    const texture = paint(3072, 2048, (c, w, h) => {
      const rand = rngOf(353),
        sx = w / 114,
        sy = h / 76;
      c.fillStyle = th.apron;
      c.fillRect(0, 0, w, h);
      c.save();
      c.scale(sx, sy);
      c.translate(9, 8);
      for (let i = -1; i <= 16; i++) {
        c.fillStyle = th.g[(i + 2) % 2];
        c.fillRect(i * 6, -5, 6.02, 70);
      }
      for (let i = 0; i < 10; i += 2) {
        c.fillStyle = '#fffcce0a';
        c.fillRect(-6, i * 6, FW + 12, 6);
      }
      const light = c.createRadialGradient(48, 30, 6, 48, 30, 61);
      light.addColorStop(0, th.night ? '#f6ffad25' : '#fff68910');
      light.addColorStop(1, th.night ? '#00172489' : '#00263740');
      c.fillStyle = light;
      c.fillRect(-9, -8, 114, 76);
      c.restore();
      const tile = document.createElement('canvas');
      tile.width = tile.height = 384;
      const g = tile.getContext('2d'),
        im = g.createImageData(384, 384);
      for (let i = 0; i < im.data.length; i += 4) {
        const n = rand() < 0.5 ? 235 : 12;
        im.data[i] = n;
        im.data[i + 1] = n + 12;
        im.data[i + 2] = n * 0.8;
        im.data[i + 3] = rand() * 23;
      }
      g.putImageData(im, 0, 0);
      for (let i = 0; i < 12000; i++) {
        g.fillStyle = rand() > 0.5 ? '#cffa9840' : '#0e412d28';
        g.fillRect(rand() * 384, rand() * 384, 0.9, rand() * 3);
      }
      c.fillStyle = c.createPattern(tile, 'repeat');
      c.fillRect(0, 0, w, h);
      c.scale(sx, sy);
      c.translate(9, 8);
      const line = th.line;
      c.strokeStyle = line;
      c.fillStyle = line;
      c.lineWidth = 0.148;
      c.strokeRect(0, 0, FW, FH);
      c.fillRect(47.93, 0, 0.14, FH);
      function arc(x, y, r, a = 0, b = 2 * PI, fill = false) {
        c.beginPath();
        c.arc(x, y, r, a, b);
        fill ? c.fill() : c.stroke();
      }
      arc(48, 30, 9.15);
      arc(48, 30, 0.22, 0, 2 * PI, true);
      for (let i = 0; i < 2; i++) {
        c.save();
        if (i) {
          c.translate(FW, 0);
          c.scale(-1, 1);
        }
        c.strokeRect(0, 14, 15, 32);
        c.strokeRect(0, 22, 5, 16);
        arc(10, 30, 0.2, 0, PI * 2, true);
        const a = Math.acos(5 / 9.15);
        arc(10, 30, 9.15, -a, a);
        arc(0, 0, 1, 0, half);
        arc(0, FH, 1, -half, 0);
        c.restore();
      }
    });
    plane(root, 114, 76, texture, 48, 0, 30, -half);
    plane(root, 180, 125, null, 48, -0.04, 30, -half, 0, { color: th.apron });
  }
  function crowdTexture(S) {
    return paint(2048, 320, (c, w, h) => {
      const rnd = rngOf(776);
      for (let j = 0; j < 13; j++) {
        const y = j * 25;
        c.fillStyle = j % 2 ? '#2f4156' : '#223349';
        c.fillRect(0, y, w, 25);
        for (let i = 0; i < 128; i++) {
          const x = i * 16 + 2 + rnd() * 4;
          if (i % 32 < 2) {
            c.fillStyle = '#88929f';
            c.fillRect(i * 16, y, 16, 21);
            continue;
          }
          const skin = ['#9f6047', '#e5a16b', '#eac39a', '#633b32'][Math.floor(rnd() * 4)];
          const shirt = [
            S.T[0].kit.c1,
            S.T[1].kit.c1,
            '#f6f3e9',
            '#172336',
            '#2e4961',
            '#1c2c3f',
            '#dda536',
          ][Math.floor(rnd() * 7)];
          c.fillStyle = '#0d1822';
          c.fillRect(x - 1, y + 7, 14, 18);
          c.fillStyle = shirt;
          c.beginPath(); c.roundRect(x,y+8,12,15,4); c.fill();
          c.fillStyle='#ffffff44';c.fillRect(x+2,y+10,8,2);
          c.fillStyle=shirt;
          if (rnd() > 0.84) {
            c.fillRect(x - 2, y + 1, 3, 12);
            c.fillRect(x + 11, y, 3, 13);
            c.fillRect(x - 4, y, 20, 3);
          }
          c.fillStyle = skin;
          c.beginPath();c.arc(x+6,y+7,4.6,0,PI*2);c.fill();
          c.fillStyle = '#281e22';
          c.fillRect(x + 2, y + 2, 8, 3);
        }
      }
    });
  }
  function signs(S) {
    return paint(2048, 96, (c, w, h) => {
      const words = ['SÜPER AYAK', '★   7 × 7   ★', S.T[0].kit.ad.toLocaleUpperCase('tr'), 'OYUN SENİN'];
      for (let i = 0; i < 4; i++) {
        c.fillStyle = ['#081832', '#ffcc29', '#173982', '#d5fff3'][i];
        c.fillRect(512 * i, 0, 512, h);
        c.fillStyle = ['#58f6cb', '#192536', '#ffffff', '#0d3252'][i];
        c.font = '1000 italic 51px system-ui';
        c.textAlign = 'center';
        c.fillText(words[i], 256 + i * 512, 67, 468);
      }
      c.fillStyle = '#0003';
      for (let i = 0; i < h; i += 4) c.fillRect(0, i, w, 1);
    });
  }
  // Ön sıralardaki taraftarlar aynı geometriyi paylaşır. Her blok ayrı ritimde hareket eder.
  function supporter(kit,variant){
    const positions=[],colors=[];
    function piece(color,x,y,z,w,h,d,angle=0,round=false){
      const shape=round?new T.IcosahedronGeometry(1,0):new T.BoxGeometry(1,1,1);
      shape.scale(w,h,d).rotateZ(angle).translate(x,y,z);
      const p=shape.attributes.position,c=new T.Color(color);
      for(let i=0;i<(shape.index?.count??p.count);i++){
        const j=shape.index?shape.index.getX(i):i;
        positions.push(p.getX(j),p.getY(j),p.getZ(j));
        colors.push(c.r,c.g,c.b);
      }
      shape.dispose();
    }
    const skin=['#f2ae82','#a76645','#e5aa81','#7f4638'][variant];
    const shirt=variant===1?kit.c2:variant===2?'#efefeb':kit.c1;
    const hair=['#292029','#161423','#9c5934','#211922'][variant];
    piece(shirt,0,.37,0,.49,.72,.36);
    piece(skin,0,.92,0,.25,.28,.23,0,true);
    piece(hair,0,1.065,-.04,.26,.185,.238,0,true);
    piece(kit.c2,0,.684,.18,.48,.085,.045);
    for(const side of [-1,1]){
      const raised=variant!==1;
      piece(shirt,side*.30,.63,0,.14,.28,.19,side*(raised?-.6:.35));
      piece(skin,side*.395,raised?.93:.39,.06,.115,.44,.135,side*(raised?-.17:.25));
      piece(skin,side*.43,raised?1.18:.2,.06,.10,.13,.1,0,true);
    }
    if(variant===0||variant===3){
      piece(kit.c1,0,1.27,.07,1.1,.16,.06);
      for(const x of [-.45,-.32,.32,.45])piece(kit.c2,x,1.27,.105,.065,.16,.02);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();
    return g;
  }
  function addSupporters(basis,len,geometry,material,homeEnd){
    const random=rngOf(616+len);
    const groups=geometry.map(()=>[]);
    const seat=new T.Object3D();
    for(let row=0;row<3;row++){
      for(let x=-len/2+1;x<len/2-1;x+=1.02){
        if((x+len/2+13.6)%17<3.4||random()<.075)continue;
        const team=homeEnd??Number(x>0);
        const group=team*4+Math.floor(random()*4);
        seat.position.set(x,1.06+row*.53,-1.19-row*.78);
        seat.rotation.y=(random()-.5)*.45;
        seat.scale.setScalar(.81+random()*.23);
        seat.updateMatrix();
        groups[group].push(seat.matrix.clone());
      }
    }
    groups.forEach((seats,i)=>{
      if(!seats.length)return;
      const fans=new T.InstancedMesh(geometry[i],material,seats.length);
      seats.forEach((m,k)=>fans.setMatrixAt(k,m));
      fans.name='Taraftar';
      basis.add(fans);
      sections.push({fans,phase:random()*6.28,team:i>>2});
    });
  }
  function buildStands(th, S) {
    const stands = batch(root, false),
      { tree, part } = stands;
    const lit = th.rim || '#b3edff';
    const supporters=S.T.flatMap(team=>[0,1,2,3].map(v=>supporter(team.kit,v)));
    const fabric=new T.MeshLambertMaterial({vertexColors:true});
    const fans = crowdTexture(S);
    fans.wrapS = T.RepeatWrapping;
    fans.repeat.x = 2;
    ribbon = signs(S);
    ribbon.wrapS = T.RepeatWrapping;
    ribbon.repeat.x = 4;
    const trim = paint(2048, 96, (c, w, h) => {
      c.fillStyle = th.rim === '#ff8759' ? '#9e293b' : '#08436f';
      c.fillRect(0, 0, w, h);
      c.fillStyle = lit;
      c.fillRect(0, 0, w, 7);
      c.fillRect(0, h - 7, w, 7);
      c.font = '900 italic 48px system-ui';
      c.textAlign = 'center';
      for (let i = 0; i < 4; i++)
        c.fillText(
          i % 2 ? '★    SÜPER LİG    ★' : th.ad.toLocaleUpperCase('tr'),
          256 + i * 512,
          64,
          470,
        );
    });
    trim.wrapS = T.RepeatWrapping;
    trim.repeat.x = 2;
    const flare = paint(128, 128, (c) => {
      const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, '#ffffffee');
      g.addColorStop(0.12, '#ebffffaa');
      g.addColorStop(0.3, '#8ae3ff43');
      g.addColorStop(1, '#7abfff00');
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
    });
    nearStand = node(root);
    const nearBatch = batch(nearStand, false);
    const sides = [
      [48, -6, 0, 135],
      [-8, 30, half, 100],
      [104, 30, -half, 100],
      [48, 66, PI, 135],
    ];
    for (const [x, z, rot, len] of sides) {
      const near = z > FH;
      const { tree, part } = near ? nearBatch : stands;
      const basis = node(near ? nearStand : root, x, 0, z);
      basis.rotation.y = rot;
      const blocks = node(tree, x, 0, z);
      blocks.rotation.y = rot;
      const bar = (y, z, w, h, d, col, light = true) =>
        part(blocks, 'box', col, 0, y, z, w, h, d, 0, 0, 0, light);
      bar(0.52, -0.95, len, 1.1, 2, '#10223a');
      bar(.78,-2.03,len,1.56,.83,'#182539');
      bar(1.04,-2.81,len,2.08,.83,'#202e43');
      plane(basis, len, 1.02, ribbon, 0, 0.56, 0.09);
      addSupporters(basis,len,supporters,fabric,x<0?0:x>FW?1:null);
      const small = th.bg !== 'crowd';
      const count = small ? 1 : 3;
      for (let i = 0; i < count; i++) {
        const y = 1.15 + i * 5.8,
          d = -2 - i * 6.1;
        plane(basis, len, 7.62, fans, 0, y + 2.38, d - 2.94, -0.889, 0, {
          color: i === 2 ? 0x828da0 : i ? 0xb5bfc7 : 0xffffff,
        });
        bar(y + 5.24, d - 5.81, len, 1.27, 1.18, '#102239');
        plane(basis, len, 1.09, trim, 0, y + 5.22, d - 5.18);
        bar(y + 5.86, d - 5.22, len, 0.1, 0.3, '#e4f7ff', false);
        for (let u = -len / 2 + 5; u < len / 2; u += 17) {
          part(blocks, 'box', '#111e2d', u, y + 1.1, d - 1.01, 2.9, 2.25, 1.3);
          part(blocks, 'box', '#9eafbc', u, y + 2.25, d - 0.9, 3.3, 0.18, 1.6);
        }
      }
      const high = count * 5.8 + 2.65,
        depth = -count * 6.1;
      bar(high, depth + 3, len, 1, 13, '#243148');
      bar(high - 0.6, depth + 9.4, len, 0.55, 0.5, '#b4c6d1');
      bar(high - 0.85, depth + 9.62, len, 0.14, 0.25, lit, false);
      for (let u = -len / 2; u < len / 2; u += 5) {
        part(blocks, 'box', '#63798d', u, high - 0.8, depth + 3, 0.25, 0.5, 13);
        part(
          blocks,
          'box',
          '#eaffff',
          u + 2.4,
          high - 0.98,
          depth + 7.4,
          3.8,
          0.14,
          0.43,
          0,
          0,
          0,
          false,
        );
      }
      if (small) continue;
      for (let u = -len * 0.36; u < len * 0.41; u += len * 0.24) {
        part(blocks, 'box', '#45546b', u, high + 1.75, depth + 8, 0.5, 4, 0.55);
        part(blocks, 'box', '#152237', u, high + 4.1, depth + 8, 8.4, 3.3, 0.6);
        for (let i = 0; i < 10; i++)
          for (let j = 0; j < 3; j++)
            part(
              blocks,
              'box',
              '#ffffff',
              u - 3.6 + i * 0.8,
              high + 3.15 + j * 0.96,
              depth + 8.36,
              0.68,
              0.76,
              0.2,
              0,
              0,
              0,
              false,
            );
        const glow = new T.Sprite(
          new T.SpriteMaterial({
            map: flare,
            blending: T.AdditiveBlending,
            depthWrite: false,
            opacity: th.night ? 0.88 : 0.44,
          }),
        );
        glow.position.set(u, high + 4, depth + 9);
        glow.scale.set(22, 16, 1);
        basis.add(glow);
      }
    }
    // İki kulübün saha kenarı kulübeleri ve oyuncu koltukları.
    for(const [i,x] of [35,61].entries()){
      const kit=S.T[i].kit;
      part(tree,'box','#14283c',x,.96,-5.3,10,2,.22);
      part(tree,'box',kit.c1,x,2.08,-4.39,10.4,.19,2.25);
      part(tree,'box',kit.c2,x,1.96,-3.3,10.4,.12,.09);
      for(let n=-4;n<=4;n++){
        part(tree,'box','#13273d',x+n,.34,-4.3,.75,.62,.75);
        part(tree,'soft',kit.c1,x+n,.97,-4.65,.4,.64,.18);
        part(tree,'box',kit.c2,x+n,.68,-4.23,.75,.12,.74);
      }
    }
    nearBatch.sync();
    // Skor tabelası da tribünle birlikte perspektifte görünür.
    const panel = paint(768, 192, () => {});
    scoreboard = plane(root, 16, 4, panel, 48, 13.4, -14);
    part(tree, 'box', '#081225', 48, 13.4, -14.42, 16.6, 4.6, 0.8);
    for (const x of [0, FW])
      for (const z of [0, FH]) {
        part(tree, 'tube', '#fefaf2', x, 0.84, z, 0.035, 1.68, 0.035);
        const flag = mesh(
          root,
          new T.PlaneGeometry(0.62, 0.36),
          new T.MeshBasicMaterial({ color: 0xffaa19, side: T.DoubleSide }),
          x,
          1.47,
          z,
        );
        flag.geometry.translate(0.31, 0, 0);
        flags.push(flag);
      }
    for (let i = 0; i < 2; i++) {
      const x = i * FW,
        dir = i ? 1 : -1;
      for (const y of [GY1, GY2]) {
        part(tree, 'tube', '#ffffff', x, GH / 2, y, 0.077, GH, 0.077);
        part(tree, 'tube', '#c6d7e1', x + dir * NET, GH * 0.4, y, 0.034, GH * 0.8, 0.034);
        part(
          tree,
          'tube',
          '#ced5de',
          x + dir * NET * 0.5,
          GH * 0.9,
          y,
          0.036,
          HY(NET, GH * 0.2),
          0.036,
          0,
          0,
          dir * (half - Math.atan2(GH * 0.2, NET)),
        );
      }
      part(tree, 'tube', '#ffffff', x, GH, 30, 0.08, GW + 0.12, 0.08, half);
      addNet(x, dir, i);
    }
    stands.sync();
  }
  function addNet(x, dir, i) {
    const points = [];
    function line(x1, y1, z1, x2, y2, z2) {
      points.push(x1, y1, z1, x2, y2, z2);
    }
    const bx = x + dir * NET,
      h = GH * 0.8;
    for (let j = 0; j <= 30; j++) {
      const z = GY1 + (j * GW) / 30;
      line(x, GH, z, bx, h, z);
      for (let k = 0; k < 9; k++) line(bx, (h * k) / 9, z, bx, (h * (k + 1)) / 9, z);
    }
    for (let k = 0; k <= 9; k++) {
      const y = (h * k) / 9;
      for (let j = 0; j < 30; j++) line(bx, y, GY1 + (GW * j) / 30, bx, y, GY1 + (GW * (j + 1)) / 30);
      for (const z of [GY1, GY2]) line(x, (GH * k) / 9, z, bx, y, z);
      const a = k / 9;
      line(LE(x, bx, a), LE(GH, h, a), GY1, LE(x, bx, a), LE(GH, h, a), GY2);
      for (const z of [GY1, GY2]) line(LE(x, bx, a), 0, z, LE(x, bx, a), LE(GH, h, a), z);
    }
    const geo = new T.BufferGeometry(),
      attr = new T.Float32BufferAttribute(points, 3);
    geo.setAttribute('position', attr);
    root.add(
      new T.LineSegments(
        geo,
        new T.LineBasicMaterial({
          color: 0xe7f7ff,
          transparent: true,
          opacity: 0.49,
          depthWrite: false,
        }),
      ),
    );
    nets.push({ attr, points, bx, dir, i, active: false });
  }
  function prepare(S) {
    const th = S.th,
      key = S.T.map((t) => t.kit.k).join('/');
    if (th === theme && key === teamKey) return;
    theme = th;
    teamKey = key;
    dispose(root);
    root = node(scene);
    nets = [];
    flags = [];
    sections = [];
    scoreText = '';
    const night = th.night || th.weather === 'rain';
    const horizon = night ? '#35436c' : '#d8eeff';
    scene.fog = new T.FogExp2(night ? 0x334366 : 0xbad5e5, night ? 0.0057 : 0.0046);
    const sky = paint(16, 512, (c) => {
      const grad = c.createLinearGradient(0, 0, 0, 512);
      grad.addColorStop(0, night ? '#030721' : '#3986cf');
      grad.addColorStop(0.39, night ? '#101533' : '#70c2fa');
      grad.addColorStop(0.5, horizon);
      grad.addColorStop(1, horizon);
      c.fillStyle = grad;
      c.fillRect(0, 0, 16, 512);
    });
    mesh(
      root,
      new T.SphereGeometry(205, 24, 22),
      new T.MeshBasicMaterial({ map: sky, side: T.BackSide, fog: false }),
      48,
      0,
      30,
    );
    field(th);
    buildStands(th, S);
  }
  function update(S, showNear) {
    nearStand.visible = showNear;
    const scoringTeam=S.phase==='goal'?S.goalBy?.t.id??(S.kickT?1-S.kickT.id:-1):-1;
    for(const {fans,phase,team} of sections){
      const celebrating=scoringTeam===team;
      const bounce = celebrating ? .42 : S.ball.shotBy?.id === team ? .13 : .038;
      fans.position.y=bounce*Math.abs(Math.sin(S.time*(celebrating?6:2.3)+phase));
      fans.position.x=.045*Math.sin(S.time*2.2+phase);
    }
    ribbon.offset.x = S.time * 0.008;
    flags.forEach((m, i) => (m.rotation.y = Math.sin(S.time * 4 + i) * 0.38 + 0.35));
    const score = S.T[0].kit.k + '   ' + S.T[0].score + '  :  ' + S.T[1].score + '   ' + S.T[1].kit.k;
    if (score !== scoreText) {
      scoreText = score;
      const map = scoreboard.material.map,
        c = map.image.getContext('2d');
      // Doku 2'nin kuvveti boyuta büyütülmüş olabilir (world3d.js paint): 768x192 düzenine ölçekle.
      c.setTransform(map.image.width / 768, 0, 0, map.image.height / 192, 0, 0);
      c.fillStyle = '#091a38';
      c.fillRect(0, 0, 768, 192);
      c.fillStyle = '#7ff5dc';
      c.font = 'bold 30px system-ui';
      c.textAlign = 'center';
      c.fillText('S Ü P E R   A Y A K     /     7 × 7', 384, 47);
      c.fillStyle = 'white';
      c.font = '900 92px system-ui';
      c.fillText(score, 384, 149, 720);
      map.needsUpdate = true;
    }
    // File (2026-12-15): top arka fileye bastıkça file tam topun olduğu yerde çukurlaşır (topun konumundan hesaplanır,
    // tekrarda da aynı görünür). Top ayrılınca çukur sönerek birkaç kez dalgalanır. Direkler ve yer gergin (netPin).
    const b = S.ball;
    for (const n of nets) {
      const gx = n.i ? FW : 0,
        pen = (b.x - gx) * n.dir - (NET - BR),
        live = pen > 0 && Math.abs(b.y - FH / 2) < GW / 2 && b.z < GH;
      let A = 0,
        cy = 0,
        cz = 0;
      if (live) {
        // Topun bastığı yerde file tam top kadar içeri gider.
        A = pen / Math.max(0.25, netPin(b.y, b.z));
        cy = b.y;
        cz = b.z;
        n.last = { A, cy, cz, at: S.time };
      } else {
        const hit = S.netHits?.[n.i],
          l = n.last && (!hit || n.last.at >= hit.at - 0.05) ? n.last : null;
        // Top ayrıldı: çukur sönerek dalgalanır. Fileye dokunup geçen top (dış ya da yan file) küçük bir dalga yapar.
        if (l && S.time - l.at < 1.6) {
          const age = Math.max(0, S.time - l.at);
          A = l.A * Math.exp(-4.2 * age) * Math.cos(age * 17);
          cy = l.cy;
          cz = l.cz;
        } else if (hit && S.time - hit.at < 1.4) {
          const age = Math.max(0, S.time - hit.at);
          A = CL(hit.imp / 23, 0, 1) * 0.35 * Math.exp(-3.8 * age) * Math.sin(age * 19);
          cy = hit.y;
          cz = hit.z;
        }
      }
      if (!A && !n.active) continue;
      n.active = !!A;
      // Çukurun genişliği esnemeyle büyür: sert şutta file geniş bir alanda içeri çekilir.
      const w = 0.5 / (0.8 + Math.abs(A)) ** 2,
        wz = w * 1.3;
      for (let j = 0; j < n.points.length; j += 3) {
        const x = n.points[j],
          y = n.points[j + 1],
          z = n.points[j + 2];
        n.attr.array[j] =
          x + (A && x === n.bx ? n.dir * A * netPin(z, y) * Math.exp(-w * (z - cy) ** 2 - wz * (y - cz) ** 2) : 0);
      }
      n.attr.needsUpdate = true;
    }
  }
  return { prepare, update };
}
