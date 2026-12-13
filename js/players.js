'use strict';
/* ---------- oyuncu çizimi (sahada ve kartlarda ortak) ---------- */
const HSTY=['Kısa','Kazınmış','Kabarık','Ibik','Uzun','Topuz','Diken'],EYES=['Nokta','İri','Mutlu','Kararlı'],BEARD=['Yok','Kirli sakal','Sakal','Bıyık'],ACCS=['Yok','Saç bandı','Gözlük','Yüz boyası'];
const PATS=['Orta şerit','Çubuklu','Yatay','Çapraz','Yarım','Düz'];
function torsoPath(){rr(-.31,-1.19,.62,.57,.17)}
function kitPat(pt,sec,back){ctx.save();torsoPath();ctx.clip();ctx.fillStyle=sec;
 if(pt===0){if(back)ctx.fillRect(-.32,-1.2,.64,.11);else ctx.fillRect(-.07,-1.2,.14,.6)}
 else if(pt===1){for(const x of [-.26,-.06,.14])ctx.fillRect(x,-1.2,.11,.6)}
 else if(pt===2){ctx.fillRect(-.32,-1.08,.64,.12);ctx.fillRect(-.32,-.86,.64,.12)}
 else if(pt===3){ctx.beginPath();ctx.moveTo(-.32,-1.22);ctx.lineTo(-.12,-1.22);ctx.lineTo(.32,-.8);ctx.lineTo(.32,-.6);ctx.closePath();ctx.fill()}
 else if(pt===4)ctx.fillRect(back?0:-.32,-1.2,.32,.6);
 else ctx.fillRect(-.32,-1.2,.64,.07);
 ctx.restore()}
function eyeAt(x,y,t,side){const d='#1d1d26';
 if(t===1){ctx.fillStyle='#fff';circ(x,y,.088);ctx.fill();ctx.fillStyle=d;circ(x+side*.02,y+.01,.058);ctx.fill();ctx.fillStyle='#fff';circ(x+side*.02-.02,y-.02,.018);ctx.fill()}
 else if(t===2){ctx.strokeStyle=d;ctx.lineWidth=.04;ctx.beginPath();ctx.arc(x,y+.04,.065,PI*1.1,PI*1.9);ctx.stroke()}
 else{ctx.fillStyle=d;circ(x,y,.06);ctx.fill()}}
/* po (isteğe bağlı duruş):
   ph, mv = koşu döngüsü ve hız (0..1), spr = depar, bob = salınım, lean = eğilme, hipDrop = kalçanın inmesi
   wind = vuruş öncesi geri çekiş (0..1), kick = vuruş ilerlemesi (0..1) ve kw/kp/kt = çekiş, güç, şut mu
   armUp = kollar yukarı (sevinç, kaleci), crouch = çömelme, legsT = bacaklar bitişik ve düz (kaleci uçuşu) */
const LN=(x0,y0,x1,y1)=>{ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke()};
const eIn=u=>u*u,eOut=u=>1-(1-u)*(1-u),eIO=u=>u<.5?2*u*u:1-2*(1-u)*(1-u);
function chibi(p,kit,side,back,sw,po){const B=bodyOf(p);ctx.save();ctx.scale(B.sc,B.sc);try{chibi0(p,kit,side,back,sw,po||{},B)}finally{ctx.restore()}}
/* ayağın kalçaya göre hedefi: fwd = bakılan yöne ileri, lift = yerden yükseklik */
function legTarget(s,P,mv,ph){
 if(P.legsT)return{fwd:-.04,lift:0,str:1};
 if(P.kick!=null){const k=P.kick,w0=P.kw||.6,pw=P.kp==null?.5:P.kp,fol=P.kt?.5+.5*pw:.18+.3*pw;
  if(s!==1)return{fwd:.07,lift:0};
  if(k<.16){const u=eIn(k/.16);return{fwd:LE(-.32*w0,.15,u),lift:LE(.22*w0,.04,u),str:u}}
  if(k<.5){const u=eOut((k-.16)/.34);return{fwd:LE(.15,.28+.12*fol,u),lift:LE(.04,.08+.44*fol,u),str:1}}
  const u=eIO((k-.5)/.5);return{fwd:LE(.28+.12*fol,0,u),lift:LE(.08+.44*fol,0,u),str:1-u}}
 if(P.wind!=null){const w=P.wind;return s===1?{fwd:-.32*w,lift:.22*w}:{fwd:.05*w,lift:0}}
 const a=ph+(s>0?0:PI),c=Math.cos(a),sn=Math.sin(a),stride=(.25+.1*(P.spr||0))*mv;
 let lift=0;if(c>0)lift=c*(.09+.08*mv)*mv+Math.max(0,-sn)*c*(.32+.12*(P.spr||0))*mv;
 return{fwd:sn*stride,lift}}
function chibi0(p,kit,side,back,sw,P,B){
 const ol='rgba(18,22,26,.6)',sideV=Math.abs(side)>.45,jc=p.gk?kit.gk:kit.c1,sec=p.gk?'#18221c':kit.c2,hs=p.hs||0,hc=p.hair;
 const sg=side>=0?1:-1,glove=p.gk?'#ffffff':p.skin,W=B.w,LO=(B.leg-1)*.45;
 const mv=P.mv!=null?P.mv:Math.min(1,Math.abs(sw)),ph=P.ph!=null?P.ph:0;
 ctx.lineJoin='round';ctx.lineCap='round';
 const hx=side*.05,hy=-1.56,drop=(P.hipDrop||0)+(P.crouch||0)*.6;
 // bacaklar: kalça-diz-ayak, dizin yeri iki kemikli ters kinematikle bulunur
 const hipY=-.5-LO+drop,L1=(.45+LO)*.54,L2=L1;
 const legs=[-1,1].map(s=>{const T=legTarget(s,P,mv,ph),hX=sideV?s*.06*W:s*.11*Math.sqrt(W);
  let fX,fY;if(sideV){fX=hX+T.fwd*sg;fY=-.05-T.lift}else{fX=hX+s*.015;fY=-.05-T.lift-Math.max(0,T.fwd)*.35}
  let dx=fX-hX,dy=fY-hipY,d=HY(dx,dy);const mx=L1+L2-.002;if(d>mx){fX=hX+dx/d*mx;fY=hipY+dy/d*mx;dx=fX-hX;dy=fY-hipY;d=mx}
  const h=Math.sqrt(Math.max(0,L1*L1-d*d/4)),nx=-dy/(d||1),ny=dx/(d||1);let kX,kY;
  if(sideV){const k=nx*sg>=0?1:-1;kX=(hX+fX)/2+nx*h*k;kY=(hipY+fY)/2+ny*h*k}else{kX=(hX+fX)/2+s*h*.25;kY=(hipY+fY)/2-h*.75}
  return{s,hX,fX,fY,kX,kY,lift:T.lift,fwd:T.fwd}});
 if(sideV)legs.sort((a,c)=>(a.s*sg)-(c.s*sg));
 for(const L of legs){ctx.strokeStyle=ol;ctx.lineWidth=.2;ctx.beginPath();ctx.moveTo(L.hX,hipY);ctx.lineTo(L.kX,L.kY);ctx.lineTo(L.fX,L.fY);ctx.stroke();
  ctx.strokeStyle=p.skin;ctx.lineWidth=.13;LN(L.hX,hipY,L.kX,L.kY);
  ctx.strokeStyle=kit.so;ctx.lineWidth=.135;LN(L.kX+(L.fX-L.kX)*.1,L.kY+(L.fY-L.kY)*.1,L.fX,L.fY);
  const ba=sideV?sg*(L.fwd<0?1:-.8)*Math.min(.9,L.lift*2.6):0;
  ctx.save();ctx.translate(L.fX,L.fY+.02);ctx.rotate(ba);
  ctx.fillStyle='#16161b';ctx.beginPath();ctx.ellipse(sideV?sg*.05:0,0,sideV?.14:.105,.07,0,0,PI*2);ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.3)';ctx.beginPath();ctx.ellipse(sideV?sg*.07:0,-.03,.05,.018,0,0,PI*2);ctx.fill();ctx.restore()}
 // üst gövde: bacak boyu kadar yukarıda; salınım ve eğilme kalça etrafında
 ctx.save();ctx.translate(0,-LO-(P.bob||0)+drop);if(P.lean){ctx.translate(0,-.5);ctx.rotate(P.lean);ctx.translate(0,.5)}
 const headT=()=>{ctx.translate(hx,hy);ctx.scale(B.hd,B.hd);ctx.translate(-hx,-hy)};
 if(hs===4&&!back&&!p.img){ctx.save();headT();ctx.fillStyle=hc;rr(hx-.47-side*.08,hy-.2,.94,.78,.22);ctx.fill();ctx.restore()}
 ctx.save();ctx.scale(W,1);ctx.lineWidth=.05;ctx.strokeStyle=ol;
 ctx.fillStyle=p.gk?'#18221c':kit.sh;rr(-.27,-.68,.54,.25,.08);ctx.fill();ctx.stroke();
 ctx.fillStyle='rgba(0,0,0,.16)';ctx.fillRect(-.25,-.5,.5,.06);ctx.restore();
 // kollar: omuz-dirsek-el. Koşarken bacakların tersine sallanır, dirsek bükülür; vuruşta denge için açılır
 const ki=P.kick!=null?(P.kick<.6?1:1-(P.kick-.6)/.4):P.wind!=null?P.wind:0;
 const arm=s=>{const up=P.armUp||0,shX=s*.29*W,shY=-1.04;let eX,eY,aX,aY;
  if(sideV){const a=ph+(s>0?0:PI),swg=-Math.sin(a)*mv*(1+.3*(P.spr||0));let tu=swg*1.15,tf=tu+.25+.85*mv;
   if(ki){const fwdArm=s===-1;tu=LE(tu,fwdArm?1.5:-.9,ki);tf=LE(tf,fwdArm?1.75:-.55,ki)}
   const lu=.22,lf=.21,bx=shX*.2;eX=bx+Math.sin(tu)*lu*sg;eY=shY+Math.cos(tu)*lu;aX=eX+Math.sin(tf)*lf*sg;aY=eY+Math.cos(tf)*lf}
  else{const a=ph+(s>0?0:PI),swg=Math.sin(a)*mv;aX=s*(.4+.05*mv)*W;aY=-.78-swg*.07;
   if(ki){aX=LE(aX,s*.64*W,ki);aY=LE(aY,-1.0,ki)}eX=LE(shX,aX,.5)+s*.05;eY=LE(shY,aY,.5)}
  if(up){aX=LE(aX,s*.52*W,up);aY=LE(aY,-1.78,up);eX=LE(eX,s*.44*W,up);eY=LE(eY,-1.42,up)}
  // kaleci topu tutuyor: iki el topun iki yanında
  if(P.hold){if(sideV){aX=sg*.38;aY=-.99+(s*sg>0?-.21:.21);eX=LE(shX,aX,.45)-sg*.04;eY=(shY+aY)/2+.13}else{aX=s*.25;aY=-1.0;eX=s*.36*W;eY=-.86}}
  ctx.strokeStyle=ol;ctx.lineWidth=.2;ctx.beginPath();ctx.moveTo(shX,shY);ctx.lineTo(eX,eY);ctx.lineTo(aX,aY);ctx.stroke();
  const sl=p.gk?1:.62,mX=LE(shX,eX,sl),mY=LE(shY,eY,sl);
  ctx.strokeStyle=p.gk?jc:p.skin;ctx.lineWidth=.11;LN(eX,eY,aX,aY);
  ctx.strokeStyle=p.skin;ctx.lineWidth=.12;LN(mX,mY,eX,eY);
  ctx.strokeStyle=jc;ctx.lineWidth=.155;LN(shX,shY,mX,mY);
  if(p.gk){ctx.fillStyle=glove;ctx.strokeStyle='rgba(20,24,30,.85)';ctx.lineWidth=.035;circ(aX,aY,.115);ctx.fill();ctx.stroke();ctx.fillStyle=kit.gk;circ(aX,aY,.05);ctx.fill()}
  else{ctx.fillStyle=glove;circ(aX,aY,.075);ctx.fill()}
  ctx.fillStyle=jc;circ(shX,shY,.11);ctx.fill()};
 const far=sideV?-sg:0;
 if(back){arm(-1);arm(1)}else if(sideV)arm(far);
 ctx.save();ctx.scale(W,1);
 ctx.fillStyle=jc;torsoPath();ctx.fill();
 if(!p.gk)kitPat(kit.pat||0,sec,back);
 // formaya ışık ve gölge, yaka
 ctx.save();torsoPath();ctx.clip();{const g=ctx.createLinearGradient(-.31,-1.2,.31,-.62);g.addColorStop(0,'rgba(255,255,255,.2)');g.addColorStop(.45,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.24)');ctx.fillStyle=g;ctx.fillRect(-.35,-1.25,.7,.7)}
 ctx.fillStyle='rgba(0,0,0,.18)';ctx.fillRect(-.35,-.7,.7,.08);
 if(!back){ctx.fillStyle=sec;ctx.beginPath();ctx.ellipse(side*.04/W,-1.2,.13/W,.07,0,0,PI);ctx.fill()}ctx.restore();
 torsoPath();ctx.lineWidth=.05;ctx.strokeStyle=ol;ctx.stroke();ctx.restore();
 if(P.hold&&!back){const bx=sideV?sg*.38:0,by=-.99,r=.27/B.sc,g=ctx.createRadialGradient(bx-r*.35,by-r*.35,r*.1,bx,by,r);g.addColorStop(0,'#fff');g.addColorStop(1,'#c9d2da');
  ctx.fillStyle=g;circ(bx,by,r);ctx.fill();ctx.fillStyle='#22262b';for(const [ox,oy] of [[-.35,-.2],[.4,.1],[-.05,.45]]){circ(bx+ox*r,by+oy*r,r*.27);ctx.fill()}ctx.strokeStyle='rgba(20,24,28,.7)';ctx.lineWidth=.03;circ(bx,by,r);ctx.stroke()}
 if(!back){if(sideV)arm(-far);else{arm(-1);arm(1)}}
 ctx.save();headT();
 // yüklenmiş yapay zekâ yüz görseli: önden ve yandan görselin kendisi, arkadan saç rengiyle çizilmiş ense
 const fim=!back&&p.img?faceImg(p.img):null;
 if(fim){const iw=fim.naturalWidth,ih=fim.naturalHeight,k=Math.min(1.08/iw,1.22/ih),dw=iw*k,dh=ih*k;
  ctx.save();ctx.translate(hx,-1.1);if(side<-.2)ctx.scale(-1,1);ctx.drawImage(fim,-dw/2,-dh,dw,dh);ctx.restore();ctx.restore();ctx.restore();return}
 if(hs===2){ctx.fillStyle=hc;circ(hx-side*.04,hy-.08,.57);ctx.fill()}
 if(hs===5){ctx.fillStyle=hc;circ(hx-side*.22,hy-.43,.16);ctx.fill()}
 ctx.lineWidth=.05;ctx.strokeStyle=ol;ctx.fillStyle=p.skin;circ(hx,hy,.42);ctx.fill();ctx.stroke();
 {const g=ctx.createRadialGradient(hx-.13,hy-.16,.04,hx,hy,.44);g.addColorStop(0,'rgba(255,255,255,.2)');g.addColorStop(.6,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.14)');ctx.fillStyle=g;circ(hx,hy,.42);ctx.fill()}
 if(!back&&!sideV){ctx.fillStyle=p.skin;for(const s of [-1,1]){circ(hx+s*.41,hy+.04,.08);ctx.fill()}}
 const band=()=>{if(p.acc!==1)return;ctx.save();circ(hx,hy,.43);ctx.clip();ctx.fillStyle=p.accC||'#e63946';ctx.fillRect(hx-.5,hy-.24,1,.11);ctx.restore()};
 ctx.fillStyle=hc;
 if(back){
  if(hs===1){ctx.globalAlpha=.35;circ(hx,hy-.03,.43);ctx.fill();ctx.globalAlpha=1}
  else if(hs===3){ctx.globalAlpha=.3;circ(hx,hy-.03,.43);ctx.fill();ctx.globalAlpha=1;rr(hx-.08,hy-.5,.16,.82,.08);ctx.fill()}
  else{circ(hx,hy-.03,.44);ctx.fill();if(hs===4){rr(hx-.4,hy-.05,.8,.62,.2);ctx.fill()}}
  band()}
 else{
  if(hs===1){ctx.globalAlpha=.35;ctx.beginPath();ctx.ellipse(hx-side*.1,hy-.14,.44,.3,0,PI,PI*2);ctx.fill();ctx.globalAlpha=1}
  else if(hs===3){ctx.globalAlpha=.3;ctx.beginPath();ctx.ellipse(hx-side*.1,hy-.14,.44,.3,0,PI,PI*2);ctx.fill();ctx.globalAlpha=1;ctx.beginPath();ctx.ellipse(hx-side*.06,hy-.4,.1,.22,0,0,PI*2);ctx.fill()}
  else{ctx.beginPath();ctx.ellipse(hx-side*.1,hy-.16,hs===2?.48:.45,hs===2?.33:.3,0,PI,PI*2);ctx.fill();
   if(hs===6)for(let i=-2;i<=2;i++){const x=hx-side*.1+i*.16;ctx.beginPath();ctx.moveTo(x-.09,hy-.36+Math.abs(i)*.04);ctx.lineTo(x+i*.03,hy-.6+Math.abs(i)*.07);ctx.lineTo(x+.09,hy-.36+Math.abs(i)*.04);ctx.fill()}
   if(hs===4){for(const s of [-1,1])if(!sideV||s===-Math.sign(side)){ctx.beginPath();ctx.ellipse(hx+s*.36-side*.05,hy+.05,.13,.34,0,0,PI*2);ctx.fill()}}
   if(sideV&&hs!==4){ctx.beginPath();ctx.ellipse(hx-side*.25,hy-.04,.21,.3,0,0,PI*2);ctx.fill()}}
  band();
  const ex=hx+side*.17,sep=.13*(1-.5*Math.abs(side)),one=Math.abs(side)>.88,E=one?[ex+side*.07]:[ex-sep,ex+sep],ey=hy+.05,et=p.eye||0;
  if(p.br===2){ctx.fillStyle=hc;ctx.beginPath();ctx.ellipse(hx+side*.06,hy+.15,.35,.27,0,0,PI);ctx.fill();ctx.fillStyle=p.skin;ctx.beginPath();ctx.ellipse(hx+side*.12,hy+.22,.085,.045,0,0,PI*2);ctx.fill()}
  else if(p.br===1){ctx.fillStyle=hc;ctx.globalAlpha=.28;ctx.beginPath();ctx.ellipse(hx+side*.06,hy+.1,.39,.31,0,0,PI);ctx.fill();ctx.globalAlpha=1}
  for(const x of E)eyeAt(x,ey,et,side);
  if(et===3){ctx.strokeStyle='#1d1d26';ctx.lineWidth=.045;for(const x of E){const s=x<ex?1:-1;ctx.beginPath();ctx.moveTo(x-.07,ey-.13+(one?0:s*.03));ctx.lineTo(x+.07,ey-.13-(one?0:s*.03));ctx.stroke()}}
  if(p.br===3){ctx.fillStyle=hc;rr(hx+side*.15-.11,hy+.16,.22,.065,.03);ctx.fill()}
  if(p.acc===2){ctx.strokeStyle=p.accC||'#222';ctx.lineWidth=.035;for(const x of E){circ(x,ey,.11);ctx.stroke()}if(!one){ctx.beginPath();ctx.moveTo(E[0]+.11,ey);ctx.lineTo(E[1]-.11,ey);ctx.stroke()}}
  if(p.acc===3){ctx.fillStyle=p.accC||'#e63946';for(const x of E){rr(x-.07,ey+.1,.14,.05,.02);ctx.fill();rr(x-.07,ey+.17,.14,.05,.02);ctx.fill()}}
  if(!sideV&&p.br!==2){ctx.fillStyle='rgba(255,120,120,.28)';circ(hx-.24,hy+.17,.07);ctx.fill();circ(hx+.24,hy+.17,.07);ctx.fill()}
  if(p.br!==2&&p.br!==3){const mx=hx+side*.2,my=hy+.24;ctx.strokeStyle='rgba(60,25,20,.75)';ctx.fillStyle='#7a2b2b';ctx.lineWidth=.035;
   if(P.armUp>.5||(P.kick!=null&&P.kt&&P.kick<.5)){ctx.beginPath();ctx.ellipse(mx,my,.07,.06,0,0,PI*2);ctx.fill()}
   else if(P.kick!=null||P.wind!=null||P.lean>.05||P.lean<-.05){LN(mx-.05,my,mx+.05,my)}
   else{ctx.beginPath();ctx.arc(mx,my-.05,.07,PI*.25,PI*.75);ctx.stroke()}}}
 ctx.restore();ctx.restore()}
