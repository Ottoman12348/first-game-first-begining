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
    groundShadow,
    banners=[],
    ribbon;
  const half = Math.PI / 2;
  // Saha çizgileri, çim deseni ve fileler, fiziğin kullandığı ölçülerde çizilir.
  function field(th) {
    const width=FW+18,height=FH+16,mid=FW/2,cy=FH/2;
    const texture=paint(4096,2048,(c,w,h)=>{
      const rand=rngOf(353);
      c.fillStyle=th.apron;
      c.fillRect(0,0,w,h);
      c.save();
      c.scale(w/width,h/height);
      c.translate(9,8);
      // Yön değiştiren biçim izleri, kale önünde aşınma ve çizgi dışı koşu bandı.
      const dx=FW/16,dy=FH/10;
      c.save();
      c.beginPath();c.rect(-4,-3,FW+8,FH+6);c.clip();
      for(let i=-1;i<=16;i++){
        c.fillStyle=th.g[(i+2)%2];
        c.fillRect(i*dx,-4,dx+.04,FH+8);
        c.fillStyle='#ffffff09';c.fillRect(i*dx,-4,.08,FH+8);
      }
      if(!th.night){
        for(let j=-1;j<=10;j++){
          c.fillStyle=j%2?'#08392813':'#d2f87c10';
          c.fillRect(-4,j*dy,FW+8,dy);
        }
      }
      function wash(x,y,rx,ry,hot,cold){
        c.save();c.translate(x,y);c.scale(rx,ry);
        const light=c.createRadialGradient(0,0,.06,0,0,1);
        light.addColorStop(0,hot);light.addColorStop(1,cold);
        c.fillStyle=light;c.fillRect(-1,-1,2,2);
        c.restore();
      }
      wash(mid,cy,mid*1.25,cy*1.45,th.night?'#95f78820':'#ffe58025',th.night?'#00153888':'#05253153');
      for(const x of [0,FW]){
        wash(x,cy,9,9,'#ddcc7938','#d5d58000');
        wash(x,cy,3.8,5.5,'#ab885440','#af9a6300');
        for(let j=0;j<1600;j++){
          const dist=(rand()+rand()+rand()-1.5);
          c.fillStyle=rand()<.7?'#57402325':'#f4cf8d33';
          c.fillRect(x+(x?-1:1)*(rand()+rand())*1.75,cy+dist*4,rand()*.14,.04);
        }
        if(th.night){
          for(const z of [2,FH-2])wash(x+(x?-19:19),z,32,32,'#befbde3c','#42ccfe00');
        }
      }
      if(!th.night){
        // Tribün çatısının ve kirişlerin gölgesi.
        c.save();
        c.translate(0,FH);c.transform(1,-.052,.36,1,0,0);
        c.fillStyle='#0b203b45';c.fillRect(-10,-5,FW+25,22);
        c.fillStyle='#0a173555';c.fillRect(-10,-5.45,FW+25,.25);
        for(let i=-9;i<=FW+12;i+=6)c.fillRect(i,-6,.21,1.2);
        c.restore();
      }
      c.restore();c.restore();
      // Yakın ve uzak planlar için çim dokusu ve krampon izleri.
      const grain=document.createElement('canvas');
      grain.width=grain.height=512;
      const g=grain.getContext('2d');
      for(let i=0;i<57000;i++){
        g.fillStyle=rand()>.49?'#dff7a52b':'#042a242c';
        const x=rand()*512,y=rand()*512;
        g.fillRect(x,y,.6+rand(),.5+rand()*3);
      }
      c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(0,0,w,h);
      c.save();c.scale(w/width,h/height);c.translate(9,8);
      for(let i=0;i<4200;i++){
        const x=rand()*FW,y=rand()*FH;
        c.fillStyle=rand()>.5?'#23482619':'#c4ef8714';
        c.fillRect(x,y,.04+rand()*.21,.026+rand()*.09);
      }
      c.strokeStyle=c.fillStyle=th.line;
      c.lineWidth=.153;
      c.strokeRect(0,0,FW,FH);c.fillRect(mid-.075,0,.15,FH);
      function arc(x,y,r,a=0,b=2*PI,fill=false){
        c.beginPath();c.arc(x,y,r,a,b);fill?c.fill():c.stroke();
      }
      arc(mid,cy,CIRC_R);
      arc(mid,cy,.23,0,2*PI,true);
      for(const end of [0,1]){
        c.save();
        if(end){c.translate(FW,0);c.scale(-1,1)}
        c.strokeRect(0,cy-BOXW/2,BOXD,BOXW);
        c.strokeRect(0,cy-SIXW/2,SIXD,SIXW);
        arc(PENALTY,cy,.21,0,PI*2,true);
        const a=Math.acos((BOXD-PENALTY)/CIRC_R);
        arc(PENALTY,cy,CIRC_R,-a,a);
        arc(0,0,1,0,half);arc(0,FH,1,-half,0);
        // Kalenin gölgesi, yan çizgi ve üst direk.
        c.fillStyle='#04142d24';c.fillRect(-NET,GY1,NET,GW);
        const offset=th.night?.78:2.12;
        c.strokeStyle='#09213559';c.lineWidth=.1;
        c.beginPath();c.moveTo(0,GY1);c.lineTo(end?-offset:offset,GY1-offset*.72);
        c.lineTo(end?-offset:offset,GY2-offset*.72);c.lineTo(0,GY2);c.stroke();
        c.restore();
      }
      // Teknik alan ve yedek kulübelerinin saha izi.
      for(const x of [mid-13,mid+13]){
        c.strokeStyle='#ffffffaf';c.setLineDash([.48,.35]);c.lineWidth=.105;
        c.strokeRect(x-5.7,-4.9,11.4,3.1);
        c.fillStyle='#07123455';c.fillRect(x-5.25,-5.46,10.5,2.18);
      }
      c.restore();
    });
    plane(root,width,height,texture,mid,0,cy,-half);
    plane(root,210,160,null,mid,-.04,cy,-half,0,{color:th.apron});
    const receiver=mesh(root,new T.PlaneGeometry(width,height),
      new T.ShadowMaterial({opacity:th.night?.23:.34,depthWrite:false}),mid,.009,cy);
    receiver.rotation.x=-half;
    receiver.receiveShadow=true;
    receiver.name='Çim gölgeleri';
    groundShadow=receiver;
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
      const words = ['VOLLEY', '★   7 × 7   ★', S.T[0].kit.ad.toUpperCase(), S.T[1].kit.ad.toUpperCase()];
      for (let i = 0; i < 4; i++) {
        c.fillStyle = (S.th.night?['#150d41','#48efff','#5131b9','#162255']:['#091c43','#ffcb24','#004592','#13314c'])[i];
        c.fillRect(512 * i, 0, 512, h);
        c.fillStyle = ['#58f6cb','#0c1b3f','#ffffff','#eafff6'][i];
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
  // Gündüz açık çatı ve asma kirişler, gece kapalı ışık halkası.
  function roof(basis,blocks,part,len,high,depth,th,flare) {
    const neon=th.night,front=depth+(neon?9:4),length=len-2*front;
    const beam=(a,b,r,color,lit=true)=>{
      const [x,y,z]=a,ex=b[0]-x,ey=b[1]-y,ez=b[2]-z;
      const tube=part(blocks,'tube',color,x+ex/2,y+ey/2,z+ez/2,r,HY(ex,ey,ez),r,0,0,0,lit);
      tube.quaternion.setFromUnitVectors(new V(0,1,0),new V(ex,ey,ez).normalize());
    };
    if(neon){
      part(blocks,'box','#172238',0,high,front-6,length,1.1,12.3);
      for(const [offset,c] of [[0,'#39edff'],[-.6,'#3373ff'],[-1.2,'#845cff']])
        part(blocks,'box',c,0,high+offset,front+.17,length,.16,.18,0,0,0,false);
      for(let x=-length/2;x<length/2;x+=5){
        part(blocks,'box','#4e667f',x,high-.8,front-6,.24,.54,12);
        beam([x,high+2,front-1],[x+2.5,high+.4,front-1],.085,'#90a5bf');
        beam([x+2.5,high+.4,front-1],[x+5,high+2,front-1],.085,'#90a5bf');
      }
      part(blocks,'box','#7f92b7',0,high+2,front-1,length,.16,.16);
    }else{
      const bays=Math.max(3,Math.round(len/19)),span=len/bays;
      const coords=[],faces=[];
      for(let j=0;j<bays;j++){
        const start=-len/2+span*j;
        const num=14;
        for(let i=0;i<=num;i++){
          const a=i/num,x=start+a*span;
          const y=high+3.1*Math.sin(a*PI),z=front+Math.sin(a*PI)*1.65;
          const idx=coords.length/3;
          coords.push(x,y,z,x,high-1.6,-20);
          if(i<num)faces.push(idx,idx+2,idx+1,idx+1,idx+2,idx+3);
          if(i>0)beam([coords[(idx-2)*3],coords[(idx-2)*3+1],coords[(idx-2)*3+2]],[x,y,z],.12,'#fff6da');
        }
        const mast=[start,high+5.8,front-6];
        beam([start,high-5,front-6],mast,.16,'#213247');
        beam(mast,[start,high,front],.075,'#ffb133');
        beam(mast,[start+span/2,high+2.8,front+1.65],.06,'#ecefff');
        beam(mast,[start,high-1.6,-20],.06,'#fff6df');
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));geo.setIndex(faces);
      geo.computeVertexNormals();
      mesh(basis,geo,new T.MeshStandardMaterial({color:0xfff5d5,emissive:0x6c5943,side:T.DoubleSide}));
    }
    // Projektör grubunu ve halesini çatıya birlikte bağla.
    const banks=neon?7:3;
    for(let j=0;j<banks;j++){
      const u=((j+.5)/banks-.5)*len;
      const y=neon?high-1.7:high+3.6,z=neon?front+.45:front-1;
      if(!neon)part(blocks,'box','#637b8d',u,y-2,z,.37,5,.5);
      part(blocks,'box','#081635',u,y,z,8.45,neon?1.4:2.9,.44);
      for(let i=0;i<10;i++)for(let k=0;k<(neon?2:3);k++)
        part(blocks,'box',neon?'#f3ffff':'#ebf5ff',u-3.6+i*.8,y+(neon?k*.61-.3:k*.87-.87),z+.26,.69,neon?.48:.72,.14,0,0,0,false);
      const glow=new T.Sprite(new T.SpriteMaterial({
        map:flare,blending:T.AdditiveBlending,depthWrite:false,opacity:neon?.92:.21
      }));
      glow.position.set(u,y,z+.8);glow.scale.set(neon?28:15,neon?12:8,1);basis.add(glow);
    }
  }
  function skyDome(night) {
    const sky=paint(4096,1024,(c,w,h)=>{
      const random=rngOf(night?3633:7112);
      const grad=c.createLinearGradient(0,0,0,h);
      grad.addColorStop(0,night?'#02051d':'#1665c4');
      grad.addColorStop(.437,night?'#102260':'#70caff');
      grad.addColorStop(.5,night?'#563682':'#ffefcc');
      grad.addColorStop(1,night?'#071025':'#dcebff');
      c.fillStyle=grad;c.fillRect(0,0,w,h);
      if(night){
        for(let j=0;j<1300;j++){
          c.fillStyle=j%3?'#9ee5ffb3':'#ffffff6b';
          c.fillRect(random()*w,random()*500,1.4,1);
        }
      }else{
        for(let i=0;i<75;i++){
          const x=random()*w,y=352+random()*120;
          for(let j=0;j<14;j++){
            c.fillStyle='#fffef52b';c.beginPath();
            c.ellipse(x+random()*180-90,y-random()*22,random()*64+12,random()*15+3,0,0,2*PI);c.fill();
          }
        }
      }
      if(!night)for(let j=0;j<3;j++){
        c.fillStyle=['#99bede','#7badc6','#689fb0'][j];
        c.beginPath();c.moveTo(0,550);
        for(let x=0;x<=w;x+=6)c.lineTo(x,472+j*13+
          Math.sin(x*.008+j)*9+Math.sin(x*.031+j*3)*5+random()*2);
        c.lineTo(w,550);c.fill();
      }
      for(let layer=0;layer<3;layer++){
        c.fillStyle=(night?['#292953','#141f3f','#0e182e']:['#a0c1d9','#7aa6c5','#628da8'])[layer];
        for(let x=0;x<w;){
          const dx=5+random()*12,y=497+layer*9-random()**3*(night?28:18);
          c.fillRect(x,y,dx,570-y);
          if(night)for(let a=x+3;a<x+dx-2;a+=5)for(let b=y+3;b<500;b+=4){
            if(random()>.4)continue;
            c.fillStyle=random()<.65?'#ffdf9655':'#6cccff88';
            c.fillRect(a,b,2.5,1.8);
            c.fillStyle=['#292953','#141f3f','#0e182e'][layer];
          }
          x+=dx;
        }
      }
    });
    mesh(root,new T.SphereGeometry(185,64,32),
      new T.MeshBasicMaterial({map:sky,side:T.BackSide,fog:false}),FW/2,0,FH/2);
  }
  function wavingFlags(basis,len,S,homeEnd){
    for(let i=0;i<7;i++){
      const u=(i-3)*len/7;
      if(Math.abs(u)<4)continue;
      const team=homeEnd??Number(u>0);
      const kit=S.T[team].kit;
      const tx=paint(128,96,c=>{
        c.fillStyle=kit.c1;c.fillRect(0,0,128,96);
        c.fillStyle=kit.c2;c.fillRect(0,9,128,7);c.fillRect(0,80,128,7);
        printCrest(c,kit,29,13,70);
      });
      const flag=plane(basis,2.35,1.52,tx,u,4.12,-3.12,0,0,{side:T.DoubleSide});
      flag.geometry.dispose();
      flag.geometry=new T.PlaneGeometry(2.35,1.52,8,1).translate(1.175,0,0);
      const pole=mesh(basis,new T.CylinderGeometry(.035,.035,2.9,5),new T.MeshBasicMaterial({color:0xe2edfc}),u,3.47,-3.12);
      pole.rotation.z=.03;
      banners.push({flag,phase:u*.4,team});
    }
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
      c.fillStyle = th.night?'#291c65':'#132a50';
      c.fillRect(0, 0, w, h);
      c.fillStyle = lit;
      c.fillRect(0, 0, w, 7);
      c.fillRect(0, h - 7, w, 7);
      c.font = '900 italic 48px system-ui';
      c.textAlign = 'center';
      for (let i = 0; i < 4; i++)
        c.fillText(
          i % 2 ? trText('◆    SÜPER LİG    ◆') : th.ad.toUpperCase(),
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
      [FW/2, -6, 0, FW+16],
      [-8, FH/2, half, FH+12],
      [FW+8, FH/2, -half, FH+12],
      [FW/2, FH+6, PI, FW+16],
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
      const count = th.night ? 3 : 2;
      for (let i = 0; i < count; i++) {
        const y = 1.15 + i * 5.8,
          d = -2 - i * 6.1;
        const span = len-2*d+6;
        plane(basis, span, 7.62, fans, 0, y + 2.38, d - 2.94, -0.889, 0, {
          color: i === 2 ? 0x828da0 : i ? 0xb5bfc7 : 0xffffff,
        });
        bar(y + 5.24, d - 5.81, span+6, 1.27, 1.18, '#102239');
        plane(basis, span+5, 1.09, trim, 0, y + 5.22, d - 5.18);
        bar(y + 5.86, d - 5.22, span+5, .16, 0.3, lit, false);
        for (let u = -len / 2 + 5; u < len / 2; u += 17) {
          part(blocks, 'box', '#111e2d', u, y + 1.1, d - 1.01, 2.9, 2.25, 1.3);
          part(blocks, 'box', '#9eafbc', u, y + 2.25, d - 0.9, 3.3, 0.18, 1.6);
        }
      }
      const high = count * 5.8 + 2.65,
        depth = -count * 6.1;
      roof(basis,blocks,part,len,high,depth,th,flare);
      wavingFlags(basis,len,S,x<0?0:x>FW?1:null);
    }
    // İki kulübün saha kenarı kulübeleri ve oyuncu koltukları.
    for(const [i,x] of [FW/2-13,FW/2+13].entries()){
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
    scoreboard = plane(root, 16, 4, panel, FW/2, 10.6, -12.5);
    part(tree, 'box', '#081225', FW/2, 10.6, -12.96, 16.6, 4.6, 0.8);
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
        part(tree,'tube','#ffffff',x,GH/2,y,PRR,GH+.06,PRR,0,0,0,false);
        part(tree,'tube','#dfebf1',x+dir*NET/2,.052,y,.05,NET,.05,0,0,half);
        part(tree,'tube','#c4d2d9',x,.08,y,PRR+.016,.16,PRR+.016);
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
      part(tree, 'tube', '#ffffff', x, GH, FH/2, PRR, GW+PRR*2, PRR,half,0,0,false);
      part(tree,'tube','#dceaf6',x+dir*NET,.055,FH/2,.052,GW,.052,half);
      part(tree,'tube','#b2cbd9',x+dir*NET,GH*.8,FH/2,.034,GW,.034,half);
      addNet(x, dir, i);
    }
    stands.sync();
  }
  function addNet(x,dir,i){
    // Ortak köşeler sayesinde tavan, yan ve arka ağ aynı anda esner.
    const points=[],links=[],depth=10,cols=36,rows=12;
    const bx=x+dir*NET,h=GH*.8;
    function panel(nx,ny,point){
      for(let j=0;j<=ny;j++)for(let k=0;k<=nx;k++){
        const n=points.length/3;
        points.push(...point(k/nx,j/ny));
        if(k)links.push(n-1,n);
        if(j)links.push(n-nx-1,n);
      }
    }
    panel(cols,rows,(u,v)=>[bx,h*v,GY1+GW*u]);
    panel(cols,depth,(u,v)=>[LE(x,bx,v),LE(GH,h,v),GY1+GW*u]);
    for(const edge of [GY1,GY2])panel(depth,rows,(u,v)=>[LE(x,bx,u),LE(GH,h,u)*v,edge]);
    const geo=new T.BufferGeometry(),attr=new T.Float32BufferAttribute(points,3);
    attr.setUsage(T.DynamicDrawUsage);
    geo.setAttribute('position',attr);geo.setIndex(links);
    const net=new T.LineSegments(geo,new T.LineBasicMaterial({
      color:theme.night?0xe8fcff:0xffffff,transparent:true,opacity:.54,depthWrite:false
    }));
    net.name='Kale ağı';root.add(net);
    nets.push({attr,points,bx,dir,i,active:false});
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
    banners = [];
    scoreText = '';
    const night = th.night || th.weather === 'rain';
    scene.fog = new T.FogExp2(night ? 0x27345a : 0xb7d9ed, night ? .0052 : .0041);
    skyDome(night);
    field(th);
    buildStands(th, S);
  }
  function update(S, showNear, shadows) {
    groundShadow.visible=shadows;
    for(const {flag,phase} of banners){
      if(!flag.parent.visible)continue;
      const p=flag.geometry.attributes.position;
      const t=S.time*4+phase;
      flag.rotation.z=Math.sin(t*.65)*.135;
      for(let i=0;i<p.count;i++){
        const u=p.getX(i)/2.35;
        p.setZ(i,u*(.36*Math.sin(6*u-t)+.1*Math.sin(12*u-t*1.7)));
      }
      p.needsUpdate=true;
    }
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
      c.fillText(score, 384, 149, 554);
      printCrest(c,S.T[0].kit,5,57,103);
      printCrest(c,S.T[1].kit,660,57,103);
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
        if (l && S.time >= l.at && S.time - l.at < 1.6) {
          const age = Math.max(0, S.time - l.at);
          A = l.A * Math.exp(-4.2 * age) * Math.cos(age * 17);
          cy = l.cy;
          cz = l.cz;
        } else if (hit && S.time >= hit.at && S.time - hit.at < 1.4) {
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
          x + (A ? n.dir * A * ((x-gx)/NET)**3 * netPin(z, y) * Math.exp(-w * (z - cy) ** 2 - wz * (y - cz) ** 2) : 0);
      }
      n.attr.needsUpdate = true;
    }
  }
  return { prepare, update };
}
