'use strict';
// Taktik çiziminde x kaleye doğru, y sahanın enine, z yerden yüksekliğe karşılık gelir.
function lessonFrame(id,t){
  const u=win(t,.22,.92),arc=Math.sin(PI*u);
  const player={x:57,y:133,angle:0,kick:bump(t,.12,.37)},others=[];
  let ball=[72+245*u,133-40*u,18*u];
  const move=MOVES[id];
  if(move){
    const flick=!!move.flick,phase=win(t,.08,flick?.4:.82),exit=win(t,flick?.4:.82,1);
    player.x=60;player.y=128;player.kick=0;
    // Oyundaki hız, dönüş, top mesafesi ve ayak hareketlerini yavaş çekime örnekle.
    for(let i=0;i<32;i++){
      const [vx,vy]=move.vel((i+.5)*phase/32);
      const step=move.dur*phase*200/32;
      player.x+=step*vx;player.y+=step*vy;
    }
    player.angle=move.spin?.(phase)||0;
    player.lean=move.dip(phase)*7;
    player.sweep=move.leg?.(phase)?.sweep||0;
    const [dx,dy]=move.ball(phase);
    const x=player.x+32*dx*Math.cos(player.angle),y=player.y+32*(dy+dx*Math.sin(player.angle));
    if(flick){
      ball=[x+move.flick.fwd*28*exit,y,24*(move.z(phase)*(1-exit)+move.flick.vz*exit*(1-exit))];
      player.x+=134*exit;player.y+=23*Math.sin(PI*exit);
      others.push({x:175,y:125,rival:true});
    }else{
      const side=move.orbit?1:-1;
      player.x+=55*exit;player.y+=side*20*exit;
      ball=[x+55*exit,y+side*20*exit,0];
      others.push({x:145,y:123-side*16*bump(t,.22,.86),rival:true});
    }
  }else if(id==='verkac'){
    const out=win(t,.22,.53),back=win(t,.53,.94),run=ease(win(t,.23,.98));
    player.x+=186*run;player.y+=18*Math.sin(PI*run);
    others.push({x:155,y:68,kick:bump(t,.47,.62)},{x:164,y:111,rival:true});
    ball=[72+95*out+91*back,133-65*out+65*back,0];
  }else if(id==='kapan'){
    player.x+=110*ease(win(t,.16,.62));player.slide=bump(t,.16,.89);player.kick=0;
    others.push({x:229-20*t,y:130,rival:true});
    const hit=win(t,.52,.95);
    ball=[212-20*Math.min(t,.52)+65*hit,133-42*hit,5*Math.sin(PI*hit)];
  }else if(id==='kesme'){
    player.y=184;player.x=124;
    others.push({x:204+41*u,y:105-17*u,kick:bump(t,.85,1)});
    ball=[139+118*u+31*arc,184-96*u,28*u+31*arc];
  }else if(id==='falso'){
    player.y=167;ball=[72+245*u,167-77*u-46*arc,15*u+11*arc];
  }else if(id==='yaprak'){
    ball[2]=10*u+54*Math.sin(PI*Math.pow(u,1.45));
  }else if(id==='vole'){
    ball[2]=19+45*(1-win(t,0,.22))+9*arc;
    player.lift=19*bump(t,.09,.35);
  }else if(id==='super'){
    const fire=win(t,.47,.89);
    player.kick=fire?bump(t,.46,.64):-bump(t,.05,.47);
    ball=[72+245*fire,133-40*fire,21*fire];
  }
  return {player,others,ball};
}

function animateLesson(canvas,id){
  const c=canvas.getContext('2d'),start=performance.now();
  c.scale(2,2);
  function line(x,y,a,b,color,w=1){
    c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=w;c.stroke();
  }
  function oval(x,y,w,h,color){
    c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fillStyle=color;c.fill();
  }
  function actor(p,t){
    const {x,y,angle=0,slide=0,kick=0,lean=0,rival}=p;
    oval(x,y,16,5,'#00283770');
    c.save();c.translate(x,y);c.rotate(-slide*1.12);
    const shirt=rival?'#ff505c':'#1474ed';
    line(-4,-12,-6,0,'#132951',6);
    line(3,-12,6+kick*10, -Math.abs(kick)*5-(p.lift||0)+(p.sweep||0)*7,'#fff',5);
    const stride=Math.sin(t*PI*6)*3;
    line(lean,-23,lean-10+stride,-14,'#f2bc83',4);
    line(lean,-23,lean+10-stride,-16,'#f2bc83',4);
    line(0,-12,lean,-25,'#10214c',17);
    line(0,-13,lean,-25,shirt,14);
    line(lean-5,-24,lean+6,-24,'#fff',2);
    oval(lean,-34,9,9,'#472522');
    oval(lean+Math.cos(angle)*4,-32+Math.sin(angle)*4,6,6,'#efad78');
    oval(lean+Math.cos(angle)*7,-33+Math.sin(angle)*4,1.1,1.4,'#251929');
    if(!rival){
      c.fillStyle='#ffea63';c.beginPath();c.moveTo(-5,-54);c.lineTo(5,-54);c.lineTo(0,-48);c.fill();
    }
    c.restore();
  }
  const grass=c.createLinearGradient(0,0,0,210);
  grass.addColorStop(0,'#086053');grass.addColorStop(1,'#18a076');
  function draw(now){
    if(!canvas.isConnected||!academy.open)return;
    const t=quietMotion.matches?.72:((now-start)%3600)/3600;
    c.fillStyle=grass;c.fillRect(0,0,360,210);
    c.fillStyle='#ffffff0b';
    for(let i=0;i<360;i+=72)c.fillRect(i,0,36,210);
    c.lineCap='round';c.strokeStyle='#defffaaa';c.lineWidth=1.5;
    c.strokeRect(-5,12,317,186);c.strokeRect(213,39,99,132);c.strokeRect(274,73,38,64);
    c.beginPath();c.arc(214,105,29,PI*.5,PI*1.5);c.stroke();
    c.fillStyle='#bcfaff38';c.fillRect(312,53,25,80);
    for(let y=53;y<=133;y+=5)line(312,y,337,y,'#ffffff70');
    for(let x=312;x<=337;x+=5)line(x,53,x,133,'#ffffff70');
    line(312,53,312,108,'#fff',3);
    for(const y of [53,108]){
      line(312,y,337,y,'#daf4ff',2);
      line(312,y,312,y+25,'#fff',3);
    }
    const {player,others,ball:[x,y,z]}=lessonFrame(id,t);
    for(let i=0;i<50*t;i++){
      const [a,b,h]=lessonFrame(id,i/50).ball;
      oval(a,b-h,1.6,1.6,'#ffed86bd');
    }
    others.forEach(p=>actor(p,t));actor(player,t);
    oval(x,y,7,3,'#05243680');
    oval(x,y-z-4,6,6,'#112652');oval(x,y-z-4,5,5,'#fff');oval(x+1,y-z-5,2,2,'#15284b');
    c.fillStyle='#ffe779';c.fillRect(0,207,360*t,3);
    if(!quietMotion.matches)requestAnimationFrame(draw);
  }
  draw(start);
}
