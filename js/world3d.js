'use strict';
// Oyun (x,y,z) -> Three.js (x,yükseklik,derinlik). Fizik ve kayıtlar ortak kalır.
function makeWorld3D(canvas) {
  const T = THREE,
    V = T.Vector3;
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(39, 1, 0.12, 290);
  // Yarıçapı eklem boyunca değişen profiller. Her oyuncu aynı kalıbı paylaşır.
  const limb = (profile) => new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),16);
  const primitives = {
    sleeve:limb([[0,-.5],[.95,-.5],[.99,-.35],[1,.04],[.97,.21],[.84,.36],[.6,.46],[.04,.51]]),
    shorts:limb([[.38,-.5],[1,-.5],[1.01,-.4],[.94,-.27],[1.02,.21],[1.01,.44],[.7,.5]]),
    calf:limb([[.73,-.5],[.75,-.36],[.86,-.13],[1,.14],[1.02,.34],[.95,.5]]),
    muscle:limb([[.81,-.5],[.86,-.32],[.99,.02],[1,.22],[.87,.5]]),
    lock:limb([[.05,-.5],[.66,-.41],[.93,-.28],[1,-.09],[.92,.08],[.68,.25],[.41,.36],[.03,.5]]),
    ball: new T.SphereGeometry(1, 20, 14),
    soft: new T.SphereGeometry(1, 10, 8),
    detail: new T.SphereGeometry(1, 8, 6),
    box: new T.BoxGeometry(1, 1, 1),
    tube: new T.CylinderGeometry(1, 1, 1, 16),
    cone: new T.ConeGeometry(1, 1, 9),
    curl: new T.IcosahedronGeometry(1, 0),
    brim: new T.TorusGeometry(1, 0.08, 6, 24),
  };
  const matte = new T.MeshStandardMaterial({ roughness: 0.76 }),
    unlit = new T.MeshBasicMaterial();
  const colorCache = new Map();
  const color = (c) => {
    if (!colorCache.has(c)) colorCache.set(c, new T.Color(c));
    return colorCache.get(c);
  };
  function node(parent, x = 0, y = 0, z = 0) {
    const n = new T.Group();
    parent.add(n);
    n.position.set(x, y, z);
    return n;
  }
  function mesh(parent, geo, mat, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  // Aynı geometriyi paylaşan eklemleri tek çizim çağrısında birleştir.
  function batch(parent, dynamic) {
    const tree = new T.Group(),
      sets = new Map();
    function part(base, type, c, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0, lit = true) {
      const o = node(base, x, y, z);
      o.scale.set(w, h, d);
      o.rotation.set(rx, ry, rz);
      const key = type + lit;
      if (!sets.has(key)) sets.set(key, { items: [], geo: primitives[type], mat: lit ? matte : unlit });
      sets.get(key).items.push([o, color(c)]);
      return o;
    }
    function sync() {
      tree.updateMatrixWorld(true);
      for (const group of sets.values()) {
        if (!group.m) {
          const m = (group.m = new T.InstancedMesh(group.geo, group.mat, group.items.length));
          parent.add(m);
          m.frustumCulled = false;
          if(dynamic){
            m.instanceMatrix.setUsage(T.DynamicDrawUsage);
            m.castShadow=true;
          }
          group.items.forEach((item, i) => m.setColorAt(i, item[1]));
        }
        group.items.forEach(([o], i) => group.m.setMatrixAt(i, o.matrixWorld));
        group.m.instanceMatrix.needsUpdate = true;
      }
    }
    return { tree, part, sync };
  }
  function paint(w, h, fn) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    fn(c.getContext('2d'), w, h);
    // 2'nin kuvveti olmayan dokunun küçük mip seviyeleri bazı ekran kartlarında (Intel, ANGLE) siyah çıkıyordu:
    // uzaktaki çim siyah görünüyordu. Doku en yakın üst 2'nin kuvveti boyuta büyütülüp kopyalanır (2026-12-15).
    const pot = (n) => 2 ** Math.ceil(Math.log2(n));
    let src = c;
    if (pot(w) !== w || pot(h) !== h) {
      src = document.createElement('canvas');
      src.width = pot(w);
      src.height = pot(h);
      const g = src.getContext('2d');
      g.imageSmoothingQuality = 'high';
      g.drawImage(c, 0, 0, src.width, src.height);
    }
    const tx = new T.CanvasTexture(src);
    tx.colorSpace = T.SRGBColorSpace;
    tx.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return tx;
  }
  function plane(parent, w, h, tx, x, y, z, rx = 0, ry = 0, options = {}) {
    const m = mesh(
      parent,
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: tx, ...options }),
      x,
      y,
      z,
    );
    m.rotation.set(rx, ry, 0, 'YXZ');
    return m;
  }
  const shared = new Set([...Object.values(primitives), matte, unlit]);
  function dispose(root) {
    if (!root) return;
    root.removeFromParent();
    const resources = new Set();
    root.traverse((o) => {
      if (o.isInstancedMesh) o.dispose();
      if (o.geometry) resources.add(o.geometry);
      if (o.material) {
        resources.add(o.material);
        if (o.material.map) resources.add(o.material.map);
      }
    });
    resources.forEach((item) => {
      if (!shared.has(item)) item.dispose();
    });
  }
  const env = { T, V, scene, node, mesh, batch, paint, plane, dispose, shared };
  const sky = new T.HemisphereLight(0xfffaff, 0x91acb4, 1.92);
  const sun = new T.DirectionalLight(0xffebcd, 2.15);
  sun.position.set(-30, 54, 32);
  const rim = new T.DirectionalLight(0xd7eeff, 1.7);
  rim.position.set(10, 14, -32);
  sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-69,right:69,top:62,bottom:-62,near:1,far:245});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias=-.00032;
  sun.shadow.normalBias=.022;
  sun.target.position.set(FW/2,0,FH/2);
  scene.add(sky,sun,sun.target,rim);
  const updateAuras=createAuras(env);
  const stadium = makeStadium3D(env),
    squad = makeSquad3D(env);
  let width = 0,
    height = 0,
    previous = null,
    sideView = 0;
  const focus = new V(),
    pos = new V(),
    pin = new V();
  // Aynı sürede aynı uzunluk. Kare beklediğinde, konum sıçradığında ve
  // tekrarı geri sardığında önceki atıştan bir çizgi kalmasın.
  const capacity=48, life=.132, points=[], ribbon=new T.BufferGeometry();
  const coords=new T.BufferAttribute(new Float32Array(capacity*6),3);
  const alpha=new T.BufferAttribute(new Float32Array(capacity*8),4);
  ribbon.setAttribute('position',coords);
  ribbon.setAttribute('color',alpha);
  const indices=[];
  for(let i=0;i<2*capacity-2;i+=2)indices.push(i,i+1,i+2,i+2,i+1,i+3);
  ribbon.setIndex(indices);
  const trail=mesh(scene,ribbon,new T.MeshBasicMaterial({
    vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,
  }));
  trail.frustumCulled=false;
  const normal=new V(),eye=new V();
  const trailInk=new T.Color();
  function updateTrail(t,b,reset,tier){
    const lit=tier>=2;
    if(lit)trailInk.set(RAR[tier].c);
    if(reset || b.owner || t<points[0]?.t || t-points[0]?.t>life) points.length=0;
    if(!b.owner && points[0]?.t!==t){
      const pt=points.length===capacity?points.pop():{v:new V()};
      pt.t=t;
      pt.v.set(b.x,.255+b.z,b.y);
      points.unshift(pt);
    }
    while(points.length && t-points.at(-1).t>life)points.pop();
    let count=0;
    for(let i=0;i<points.length && points.length>1;i++){
      const cur=points[i],a=points[Math.max(0,i-1)],end=points[Math.min(points.length-1,i+1)];
      normal.subVectors(a.v,end.v);
      const speed=normal.length()/(a.t-end.t);
      if(speed>88||speed<(lit?4:12))break;
      normal.cross(eye.subVectors(camera.position,cur.v)).normalize();
      const f=1-(t-cur.t)/life, strength=lit?.9:ease(win(speed,12,28));
      normal.multiplyScalar((lit?.27:.157)*f*strength);
      for(let side=0;side<2;side++){
        const s=side?1:-1;
        coords.setXYZ(i*2+side,cur.v.x+s*normal.x,cur.v.y+s*normal.y,cur.v.z+s*normal.z);
        if(lit)alpha.setXYZW(i*2+side,trailInk.r,trailInk.g,trailInk.b,.97*f);
        else alpha.setXYZW(i*2+side,.91,.96,1,.38*f*f*strength);
      }
      count++;
    }
    ribbon.setDrawRange(0,Math.max(0,count-1)*6);
    if(count>1)coords.needsUpdate=alpha.needsUpdate=true;
  }
  /* Otomatik çözünürlük (2026-12-15): zayıf ekran kartında (ör. dahili Intel) sahne kare başına 30 ms'yi aşıp
     oyun kasıyordu. Kareler 1 sn boyunca ortalama 24 ms'den uzun sürerse 3D çizim çözünürlüğü %10 düşer (en az %60).
     5 sn boyunca akıcıysa %5 artar. Artırınca yine kasarsa o seviyeye bir daha çıkılmaz (ceil). */
  let profile=-1, quality = 1,
    ceil = 1,
    qAvg = 1 / 60,
    qT = 0,
    qGood = 0,
    qRaised = -1;
  function autoQuality(dt) {
    // Test kancası: window.__q sabit kalite verir.
    if (window.__q) {
      quality = window.__q;
      return;
    }
    if (!dt || document.hidden) return;
    qAvg += (dt - qAvg) * 0.06;
    qT += dt;
    if (qT < 1) return;
    qT = 0;
    if (qAvg > 0.024 && quality > 0.6) {
      if (qRaised >= 0 && qRaised < 4) ceil = Math.max(0.6, quality - 0.05);
      quality = Math.max(0.6, +(quality - 0.1).toFixed(2));
      qGood = 0;
      qRaised = -1;
    } else if (qAvg < 0.0185) {
      if (++qGood >= 5 && quality < ceil) {
        quality = Math.min(ceil, +(quality + 0.05).toFixed(2));
        qGood = 0;
        qRaised = 0;
      }
    } else qGood = 0;
    if (qRaised >= 0) qRaised++;
  }
  function project(x, y, z) {
    pin.set(x, z, y).project(camera);
    return [((pin.x + 1) * W) / 2, ((1 - pin.y) * H) / 2, pin.z];
  }
  function frame(dt, S, film = null) {
    const selected=CFG.graphics||0;
    if(profile!==selected){
      profile=selected;quality=ceil=1;qAvg=1/60;qRaised=-1;qGood=qT=0;
    }
    if(!profile&&!S.paused) autoQuality(dt);
    const high=profile===1,fast=profile===2;
    const shadows=high||(!fast&&quality>.8);
    renderer.shadowMap.enabled=shadows;
    const scale=Math.min(high?Math.max(1.25,DPR):DPR,high?2:fast?1:1.5,
      Math.sqrt((high?4200000:fast?1300000:2500000)/(W*H)))*(fast?.88:quality);
    const w = Math.round(scale * W),
      h = Math.round(scale * H);
    if (!w || !h) return;
    if (w !== width || h !== height) {
      renderer.setSize(w, h, false);
      width = w;
      height = h;
    }
    const reset = previous !== S;
    if (reset) {
      previous = S;
      stadium.prepare(S);
      const night=S.th.night;
      sun.color.set(night?0xe2f5ff:0xffefcf);
      sun.intensity=night?2.15:2.45;
      sun.position.set(FW/2-(night?30:61),96,FH/2+(night?28:44));
      sky.intensity=night?1.78:2.04;
      rim.color.set(night?0x99dfff:0xe2f6ff);
      rim.intensity=night?2.24:1.52;
    }
    const b = S.ball,
      aspect = W / H;
    camera.aspect = aspect;
    camera.fov = 39;
    const demo = S.mode === 'demo',
      show = demo && $('#menu').classList.contains('on');
    const hero = squad.update(show, S, shadows);

    const goal = S.phase === 'goal' && S.goalBy && S.stT < 2.65;
    if (film) {
      const d = film.goal.dir;
      const gx = d > 0 ? FW : 0;
      const h = b.z + 0.45;
      if (film.angle === 0) {
        pos.set(b.x - d * 12, 4.7 + b.z * 0.45, b.y + 5);
        focus.set(b.x + 1.1 * d, h + 0.5, b.y);
      } else if (film.angle === 1) {
        pos.set(b.x - d * 3, 3.1 + b.z * 0.55, b.y + 11);
        focus.set(b.x, h + 0.48, b.y);
      } else {
        pos.set(gx + d * 5.4, 3.8, FH / 2 + 3.6);
        focus.set(b.x, h, b.y);
      }
    } else if (show) {
      // Menüde seçilen kulübün oyuncusunu saha kenarından göster.
      const dx = Math.min(1.25, Math.max(0.96, (420 / W) * 2.4));
      const a = 0.31 * Math.sin(S.time * 0.32);
      pos.set(hero.x + Math.sin(a) * 5, 1.5 + 0.18 * Math.sin(S.time * 0.56), hero.z + Math.cos(a) * 5);
      focus.set(hero.x - dx, 1.26, hero.z + dx * Math.sin(a));
    } else if (goal) {
      const g = S.goalBy;
      const t = 2.65 - S.stT;
      // Golcünün köşeye doğru koşusunu sabit hızla yay çizerek izle.
      const angle = S.celebrateSide * (1.33 + .24*t*g.t.dir);
      const lift=S.celebration===1?-.25:S.celebration===2?.28:0;
      const distance=S.celebration===2?5.65:5.1;
      pos.set(g.x+Math.cos(angle)*distance,1.22+t*.4+lift,g.y+Math.sin(angle)*distance);
      focus.set(g.x,1.24+lift,g.y);
      // Yakın planda kamera kale içinden bakmasın.
      if (pos.x < 0 || pos.x > FW) pos.set(g.x + g.t.dir * -1.8, 1.9, g.y + 4.7);
    } else {
      const zoom = [1.22, 1, 0.77][CFG.zoom] || 1;
      const intro = S.intro ? 1 - eIO(CL((S.time - 0.25) / 1.55, 0, 1)) : 0;
      const low = CFG.sideline === 1 ? 1 : 0;
      sideView = reset || !dt ? low : LE(sideView, low, 1 - Math.exp(-7 * dt));
      const scale = zoom * CL(1.58 / aspect, 1, 1.65);
      const distance = LE(LE(35.5,24,sideView)*scale, Math.max(86,146/aspect),intro);
      const elevation = LE(LE(16,7.6,sideView)*scale,36,intro);
      // Perspektifte yakın çizgi daha hızlı büyür. Topu kadraj içinde tut.
      const margin = distance * aspect * 0.19, anchor=S.solo?S.ctrl:b.owner||b;
      const x = CL(CL(cam.x, 3, FW - 3), anchor.x - margin, anchor.x + margin);
      const z = CL(cam.y + 1.25, anchor.y - distance * 0.16, anchor.y + distance * 0.32);
      const toward = CL((x - FW / 2) / 40, -1, 1);
      // Son üçte kaleyi yandan ve hafif içeriden gör.
      pos.set(x - toward * distance * 0.26 - 5*intro, elevation, z + distance);
      focus.set(x, 1 + CL(b.z * 0.36, 0, 3) + intro*4, z);
    }
    stadium.update(S, pos.z < FH + 2 && focus.z > pos.z - 8,shadows);
    camera.position.copy(pos);
    const tier=film?b.aura:ballAura(b,S.time);
    updateAuras(S,show,tier);
    updateTrail(S.time,b,show||reset,tier);
    camera.lookAt(focus);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    renderer.render(scene, camera);
    if (demo || film) return;
    setScreen();
    weather(S.paused ? 0 : dt);
    const v = ctx.createRadialGradient(W / 2, H * 0.46, 0, W / 2, H * 0.46, Math.hypot(W, H) * 0.56);
    v.addColorStop(0.48, 'rgba(6,18,34,0)');
    v.addColorStop(1, 'rgba(6,18,34,.17)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
    if (S.intro && S.time < 0.85) {
      ctx.save();
      const x=W/2,y=H*.8;
      ctx.fillStyle='#071832db';rr(x-195,y-35,390,77,12);ctx.fill();
      printCrest(ctx,S.T[0].kit,x-183,y-22,52);printCrest(ctx,S.T[1].kit,x+131,y-22,52);
      txt(S.th.ad,x,y-8,'italic 900 23px system-ui','#fff','center');
      txt(S.th.night?'GECE   /   7 × 7':'GÜNDÜZ   /   7 × 7',x,y+19,'900 12px system-ui',S.th.rim,'center');
      ctx.restore();
      return;
    }
    if (S.ctrl && !goal) {
      const p = S.ctrl,
        [x, y, z] = project(p.x, p.y, 2.68 * p.bd.sc + (p.head > 0 ? 0.5 : 0));
      if (z < 1 && z > -1) {
        ctx.save();
        ctx.font = '900 14px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#091929';
        ctx.lineJoin = 'round';
        ctx.strokeText(p.name, x, y - 9);
        ctx.fillStyle = 'white';
        ctx.fillText(p.name, x, y - 9);
        ctx.fillStyle = '#ffdc32';
        ctx.beginPath();
        ctx.moveTo(x - 5, y - 5);
        ctx.lineTo(x + 5, y - 5);
        ctx.lineTo(x, y + 2);
        ctx.fill();
        if (p.charge > 0 || p.pch > 0) {
          const power = CL(p.charge > 0 ? p.charge / 1.15 : (p.pch - 0.06) / 0.72, 0, 1);
          ctx.fillStyle = '#071622';
          ctx.fillRect(x - 29, y - 35, 58, 9);
          ctx.fillStyle = power > 0.82 ? '#ff7955' : '#fbe054';
          ctx.fillRect(x - 27, y - 33, 54 * power, 5);
        }
        ctx.restore();
      }
    }
    if(S.solo&&!goal){
      const [bx,by,depth]=project(b.x,b.y,b.z+.25);
      if(depth>1||bx<0||by<0||bx>W||by>H){
        // Kamera arkasında izdüşüm ters döner.
        const dx=depth>1?b.x-S.ctrl.x:bx-W/2;
        const dy=depth>1?b.y-S.ctrl.y:by-H/2;
        const scale=Math.min((W/2-32)/Math.max(.01,Math.abs(dx)),(H/2-64)/Math.max(.01,Math.abs(dy)));
        ctx.save();
        ctx.translate(W/2+scale*dx,H/2+scale*dy);
        ctx.rotate(Math.atan2(dy,dx));
        ctx.fillStyle='#ffdc32';
        ctx.beginPath();ctx.moveTo(20,0);ctx.lineTo(10,-6);ctx.lineTo(10,6);ctx.fill();
        ctx.rotate(-Math.atan2(dy,dx));
        ctx.fillStyle='#07192e';
        ctx.beginPath();ctx.arc(0,0,12,0,2*Math.PI);ctx.fill();
        ctx.font='15px system-ui';ctx.textAlign='center';ctx.fillStyle='white';
        ctx.fillText('⚽',0,5);
        ctx.restore();
      }
    }
    drawBanners();
    hud();
  }
  let studio;
  function portrait(target,sp,kit,angle=0,close=false,reuse=false){
    if(!studio){
      const room=new T.Scene();
      const fill=new T.HemisphereLight(0xfff7f3,0xaabbef,1.77);
      const key=new T.DirectionalLight(0xfff4dc,2.45),edge=new T.DirectionalLight(0xb1eaff,3.5);
      key.position.set(-3,5,5);edge.position.set(3,4,-4);
      room.add(fill,key,edge);
      const backdrop=paint(512,512,(c,w,h)=>{
        const halo=c.createRadialGradient(260,221,8,260,221,338);
        halo.addColorStop(0,'#2874a9');halo.addColorStop(.6,'#124172');halo.addColorStop(1,'#061835');
        c.fillStyle=halo;c.fillRect(0,0,w,h);
        c.strokeStyle='#b6efff1a';
        for(let n=-3;n<14;n++){
          c.beginPath();c.moveTo(n*56,-10);c.lineTo(n*56-214,520);c.stroke();
        }
        c.fillStyle='#7cefff0f';
        for(let i of [50,480,521]){
          c.beginPath();c.moveTo(i,0);c.lineTo(i+31,0);c.lineTo(i-180,h);c.lineTo(i-210,h);c.fill();
        }
        for(let i=0;i<3;i++){
          c.beginPath();c.ellipse(256,464,172+i*24,21+i*5,0,0,2*PI);
          c.strokeStyle=i?'#75faff4d':'#87f5ffc4';c.lineWidth=i?1:3;c.stroke();
          if(!i){c.fillStyle='#65e8ff27';c.fill()}
        }
      });
      studio={room,backdrop,plain:new T.Color('#102941'),
        model:makeSquad3D({...env,scene:new T.Group()}),camera:new T.PerspectiveCamera(30,1,.1,20)};
    }
    const {room,model,camera:cam}=studio;
    const card=target.dataset.m==='card';
    // Sürükleme sırasında aynı iskeleti döndür. Yüz ve forma dokularını tekrar üretme.
    if(!reuse||sp!==studio.source||kit!==studio.kit){
      studio.actor=model.studioModel(sp,kit,card);
      studio.source=sp;studio.kit=kit;room.add(studio.actor);
    }
    const stage=target.id==='edCv';
    room.background=stage?(close?studio.plain:studio.backdrop):null;
    studio.actor.rotation.y=angle;
    const size=bodyOf(sp).sc;
    const y=(close?1.84+(visualShape(sp).leg-1)*.62:1.23)*size;
    cam.position.set(0,y+.17,(close?2.72:stage?5.65:card?5.08:5.35)*size);
    cam.lookAt(0,y,0);
    cam.aspect=target.width/target.height;
    cam.updateProjectionMatrix();
    if(canvas.width!==target.width||canvas.height!==target.height)renderer.setSize(target.width,target.height,false);
    width=height=0;
    renderer.shadowMap.enabled=false;
    renderer.render(room,cam);
    target.getContext('2d').drawImage(canvas,0,0);
  }
  return { frame, project, renderer, camera, scene, portrait, quality: () => quality };
}
