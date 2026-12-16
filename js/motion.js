'use strict';
// İki bacak için aynı adım eğrisini yarım tur arayla örnekle.
// Açıları uyluktan uca topladığımız için basan ayağın tabanı düz kalır.
function stridePose(leg, phase, gait, sprint, height, side, lateral, forward) {
  const swing = Math.sin(phase), lift = Math.max(0, Math.cos(phase));
  const tilt = lift*lift*gait;
  const travel = gait*(.32+.075*sprint)*swing;
  const reach = travel*forward;
  const out = travel*lateral;
  const heel = tilt*(.17+.093*sprint-.1*swing);
  const drop = Math.max(.19, height-.104-heel);
  const dist = Math.hypot(drop, reach, out);
  const bend = Math.acos(CL(dist/(2*leg),0,.995));
  const thigh = -Math.atan2(reach,drop)-bend;
  const foot = .04 + tilt*(.6-.42*swing);
  return { thigh, shin:bend*2, shoe:foot-thigh-bend*2, spread:side*.055+Math.atan2(out,drop) };
}
// Salınımın destek, temas ve takip aşamaları gerçek vurma süresini kullanır.
function kickMotion(p, wind) {
  const shot = !!p.kt, style = p.kickStyle;
  const loft = ['cross','long','chip','kesme'].includes(style);
  const inside = style === 'falso' || (!shot && !loft && style !== 'tackle');
  const curve = style === 'falso' || style === 'kesme';
  const power = CL(p.kp ?? .5,0,1), strength = (shot?.8:loft?.58:.2) + power*.25;
  if (!(p.kick > 0)) return { amount:wind, back:wind, follow:0, turn:0, strength:wind, open:0, curve:0, loft:0 };
  const elapsed = .34-p.kick, hit = p.contactDelay || CONTACT;
  const approach = ease(win(elapsed,0,hit));
  const through = ease(win(elapsed,hit,hit+(shot?.091:.07)));
  const settle = ease(win(elapsed,hit+(shot?.091:.07),.34));
  // Tuş bırakıldığında bacağı, gövdeyi ve omuzları hazırlandıkları açıdan başlat.
  const start = p.windStart || 0, swing = ease(win(elapsed,0,hit*.48));
  const amount = (1-settle)*LE(start,1,swing);
  const back = (1-approach)*LE(start,Math.max(start,p.kw||.6),swing);
  return { amount, back, follow:through, turn:approach*amount, strength:LE(start,strength,approach),
    open:inside?.63:.04, curve:curve?swing:0, loft:loft?approach:0 };
}
function keeperMotion(p) {
  const flying = p.dive>0;
  const t = flying ? .72-p.dive : .72;
  const rising = flying ? 1 : ease(CL((p.getUp||0)/.32,0,1));
  const push = ease(win(t,0,.21)), height=CL((p.divZ||0)/GH,0,1);
  const arc = Math.sin(win(t,0,.56)*PI);
  const dive = push*rising;
  const side = p.divX || p.divDir || 1;
  const parry = CL((p.parT||0)/.4,0,1);
  const bank = dive*(1.48-height*arc*.62);
  return { dive, side, bank, parry, lift:arc*(.16+height*.95), reach:push*(1-ease(win(t,.43,.71))), height };
}

// Yalnızca iskeleti pozla. Fizik, anlık fotoğraf ve tekrar aynı değerlerden okunur.
function poseFootballer(r, hero, S) {
  const { p, base, hips, torso, head, eyes, limbs, shadow, cast, leg } = r;
  const time=S.time, phase=hero?time*4:p.ph, cycle=Math.sin(phase);
  const gk = keeperMotion(p);
  const slide = !hero && p.slide>0 ? ease(win(.45-p.slide,0,.105))*ease(win(p.slide,0,.165)) : 0;
  const fall = !hero && p.fall>0 ? fallK(p) : 0;
  const sw = !hero && p.superWind>0 && S.ball.owner===p ? 1-p.superWind/SUPER_WIND : 0;
  const wind = hero ? 0 : CL(Math.max((p.charge||p.pch||0)*1.3,sw*1.4),0,1);
  const action = kickMotion(p,wind);
  const vol = p.vol>0 ? ease(win(.42-p.vol,0,.063))*ease(win(p.vol,0,.3)) : 0;
  const headU = p.head>0 ? win(.35-p.head,0,.35) : 0;
  const nod = bump(headU,.14,.76);
  const lean = hero?0:(p.lean||0)+(p.balance||0);
  const mv = hero?0:p.gait*(1-slide)*(1-gk.dive)*(1-fall)*(1-action.amount*.85);
  const sprint = hero?0:p.sprintBlend||0, crouch = hero?0:p.dip||0;
  const shift = (.85*action.strength+.15)*action.amount;
  const parry = gk.parry*(1-gk.dive);
  const save = !hero && p.gk && S.ball.owner===p && (S.mode==='replay'?S.ball.held:gkHands(p));
  const ready = p.gk && !save && !hero ? (1-gk.dive)*(1-mv)*(1-action.amount) : 0;
  const holdThrow = !hero && S.phase==='restart' && S.rest?.type==='tac' && S.rest.p===p;
  const throwing = !hero && p.thr>0 ? 1-p.thr/.45 : 0;
  const cheers = !hero && S.phase==='goal' && S.goalBy?.t===p.t;
  const celebrating = cheers && p===S.goalBy;
  const age=cheers?3.6-S.stT:0, style=celebrating?S.celebration:-1;
  const joy=ease(win(age,.36,.98)), finish=ease(win(age,1.05,1.59));
  const knee=style===1?finish:0, beat=Math.sin(age*10);
  const leap=style===2?Math.sin(PI*win(age,1.41,2.06)):0;
  const spin=style===3?ease(win(age,1.16,2.12)):0;
  const dance=style===4?finish:0;
  const jump = hero?0:gk.lift+Math.sin(headU*PI)*.55+
    (p.hop>0?Math.sin((p.hop/.55)*PI)*.45:0)+
    (cheers&&!celebrating?joy*Math.max(0,Math.sin(age*7+p.i))*.3:leap*.7+Math.abs(beat)*dance*.09);
  const x=hero?FW/2:p.x,z=hero?FH/2:p.y;
  base.position.set(x,jump,z);
  base.rotation.y=hero?-.32+.11*Math.sin(time*.82):PI/2-p.bodyAngle;
  base.rotation.y+=PI*2*spin+.29*dance*beat;
  // Basan diz hafifçe kırılır. İleri uzanan bacak ve havadaki topuk gövdeyi yükseltir.
  const bounce=mv*((.062+.03*sprint)*cycle*cycle-.039);
  const standing = .1+2*leg+bounce-.04*action.amount-.078*crouch-.058*ready;
  hips.position.y=LE(LE(standing,.215,slide),.46,gk.dive)-.265*fall;
  hips.position.x = -.062*shift-.044*lean + .015*mv*Math.cos(phase);
  hips.rotation.set(-slide*.86+fall*1.28,.135*cycle*mv+(.2*action.back-.23*action.turn)*shift,
    gk.bank*gk.side-.17*slide-.03*lean);
  torso.position.y=.335+.009*Math.sin(time*3+p.i);
  torso.rotation.set(
    mv*(.15+.092*sprint)-.11*action.back+.23*action.turn*action.strength+.17*crouch-.38*vol+.33*nod+.18*ready+.23*slide,
    -.26*Math.sin(phase-.18)*mv+shift*(.52*action.turn-.47*action.back)-.27*lean+.22*slide+(hero?.13*Math.sin(time):0),
    -.052*cycle*mv+.31*lean+.21*shift-.4*vol+.2*slide+(p.stun>0 && !fall?.12*Math.sin(time*21):0)
  );
  head.rotation.set(
    -mv*.113+.16*nod-.11*ready+.23*slide-.13*action.turn+(hero?Math.sin(time*2)*.05:0),
    hero?.15*Math.sin(time*.93):CL(Math.sin(p.bodyAngle-p.ang),-.52,.52)+cycle*mv*.11-.28*action.turn,
    hero?-.064:-.14*lean-.16*gk.side*gk.dive
  );
  if(celebrating){
    hips.position.y=LE(hips.position.y,leg+.086,knee);
    torso.rotation.x-=.34*knee+.18*leap;
    torso.rotation.z+=.17*beat*dance+(style===0?.21*joy*Math.sin(age*5):0);
    head.rotation.x-=.18*joy;
  }
  if(eyes.blink){
    const t=(time+p.i*.61)%4.2;
    eyes.blink.value=p.studio?0:Math.max(0,1-Math.abs(t-.16)/.085);
  }
  for(const e of eyes)e.scale.y=Math.max(.09,Math.min(1,Math.abs(((time+p.i*.53)%3.7)-.09)*16));
  for(const {s,thigh,shin,shoe,arm,elbow} of limbs) {
    const stride = phase + (s>0?0:PI);
    const step = stridePose(leg,stride,mv,sprint,standing,s,p.lateral||0,p.forward??1);
    thigh.rotation.set(step.thigh,0,step.spread+s*ready*.27);
    shin.rotation.x=step.shin;
    shoe.rotation.set(step.shoe,s*(.086+.24*ready),0);
    if(action.amount>0){
      const {amount,back,follow,strength,open,curve,loft,turn}=action;
      if(s>0){
        const backswing = back*(.7+.3*strength);
        thigh.rotation.x=LE(thigh.rotation.x,-.53+1.17*backswing-(.32+.54*strength+.24*loft)*follow,amount);
        shin.rotation.x=LE(shin.rotation.x,.18+1.51*backswing+follow*.16,amount);
        thigh.rotation.z=LE(thigh.rotation.z,.035+.27*back-.18*follow+.27*curve*(1-follow),amount);
        shoe.rotation.x=LE(shoe.rotation.x,.37-.15*turn-.24*follow-.24*loft,amount);
        shoe.rotation.y+=turn*(open-.42*curve*follow);
      }else{
        thigh.rotation.x=LE(thigh.rotation.x,-.44+.16*follow,amount);
        shin.rotation.x=LE(shin.rotation.x,.7-.18*follow,amount);
        shoe.rotation.x=LE(shoe.rotation.x,-.24,amount);
        shoe.rotation.y-=.22*amount;
      }
    }
    if(!hero && p.move && MOVES[p.move.id]?.leg) {
      const m=p.move,u=m.u,L=MOVES[m.id].leg(u);
      const weight=ease(win(u,0,.15))*ease(win(u,1,.8));
      const cross = m.id==='rulet' ? ease(win(u,.39,.61)) : +(L.side<0);
      const active = weight*(s===-m.s?1-cross:cross);
      const lift=Math.abs(L.lift),heel=L.heel||0;
      thigh.rotation.x=LE(LE(thigh.rotation.x,-.44,weight),-.41-lift*.98+heel*.8,active);
      thigh.rotation.z+=L.sweep*.64*s*active;
      shin.rotation.x=LE(LE(shin.rotation.x,.76,weight),.39+lift*.36+heel*1.78,active);
      shoe.rotation.x=LE(LE(shoe.rotation.x,-.3,weight),-.04+lift*.4,active);
    }
    if(vol) {
      thigh.rotation.x=LE(thigh.rotation.x,s>0?-1.72:.1,vol);
      thigh.rotation.z=LE(thigh.rotation.z,s>0?.65:-.09,vol);
      shin.rotation.x=LE(shin.rotation.x,s>0?.18:.43,vol);
      shoe.rotation.x=LE(shoe.rotation.x,.3,vol);
    }
    if(slide) {
      const lead=s>0;
      thigh.rotation.x=LE(thigh.rotation.x,lead?-.71:-.83,slide);
      thigh.rotation.z=LE(thigh.rotation.z,lead?.08:-.87,slide);
      shin.rotation.x=LE(shin.rotation.x,lead?.13:.89,slide);
      shoe.rotation.x=LE(shoe.rotation.x,lead?.54:.44,slide);
    }
    if(gk.dive){
      const high=s===gk.side;
      thigh.rotation.x=LE(thigh.rotation.x,high?-.55:-.12,gk.dive);
      thigh.rotation.z=LE(thigh.rotation.z,s*(high?.53:.15),gk.dive);
      shin.rotation.x=LE(shin.rotation.x,high?1.29:.48,gk.dive);
      shoe.rotation.x=LE(shoe.rotation.x,.32,gk.dive);
    }
    if(hero && s>0) {
      const tap=Math.max(0,Math.cos(time*4.6))**4;
      thigh.rotation.x=-.35-.57*tap;
      shin.rotation.x=.47-.38*tap;
      shoe.rotation.x=-.22;
    }

    arm.rotation.order='ZXY';
    arm.rotation.set(
      (.69+.18*sprint)*Math.sin(stride-.23)*mv+.18+s*shift*(action.turn*.81-action.back*.5)-.48*ready,
      -.16*s*mv,
      s*(.26+mv*.17+shift*(s>0?.43:.73)+.65*vol+.2*nod+.45*ready+.22*crouch+(hero?.18+.085*Math.sin(time*2+s):0))+.19*lean
    );
    elbow.rotation.set(-.35-(.74+.23*sprint+.135*Math.cos(stride))*mv-.19*shift-.36*ready,-s*.12*mv,0);
    if(slide) {
      arm.rotation.x=LE(arm.rotation.x,s>0?.93:-.87,slide);
      arm.rotation.z=LE(arm.rotation.z,s>0?.4:-1.05,slide);
      elbow.rotation.x=LE(elbow.rotation.x,-.25,slide);
    }
    if(save) {
      arm.rotation.set(-.76,0,-s*.11);
      elbow.rotation.set(-1.18,0,0);
    }else if(gk.dive || parry) {
      // Kaleci uzağa düşen topa doğru dış elini uzatır, inişte dirseğini kırar.
      const stretch=gk.reach;
      const high=s===gk.side;
      arm.rotation.x=LE(arm.rotation.x,-.81+(high?.5:.31)*stretch, gk.dive);
      arm.rotation.z=LE(arm.rotation.z,s*(.91+stretch*(high?1.8:1.57)), gk.dive);
      elbow.rotation.x=LE(elbow.rotation.x,-.26-.38*(1-stretch),gk.dive);
      arm.rotation.x=LE(arm.rotation.x,-1.69-.63*gk.height,parry);
      arm.rotation.z=LE(arm.rotation.z,.34*s,parry);
    }
    if(holdThrow || throwing) {
      const toss=holdThrow?0:Math.sin(CL(throwing*1.6,0,1)*PI/2);
      arm.rotation.x=-3.05+2.1*toss;
      arm.rotation.z=s*.09;
      elbow.rotation.x=-.35*(1-toss);
    }
    if(slide&&p.powerSlide){
      thigh.rotation.x-=.28*slide;
      arm.rotation.z+=s*.53*slide;
      shoe.rotation.y+=s*.51*slide;
    }
    if(cheers){
      let reach=2.32+.31*Math.sin(age*7+p.i+s),forward=0,bend=-.26;
      if(celebrating){
        // Uçak, diz kayışı, yumruk, dönüş ve ritmik dans.
        if(style===0)reach=1.55+.07*Math.cos(age*5);
        if(style===1){
          thigh.rotation.x=LE(thigh.rotation.x,-.12,knee);
          shin.rotation.x=LE(shin.rotation.x,1.72,knee);
          shoe.rotation.x=LE(shoe.rotation.x,-.19,knee);
          reach=1.52+.62*knee;forward=.38*knee;
        }
        if(style===2){
          reach=s>0?1.29+1.03*finish:.63;
          forward=s>0?.38*leap:0;
          bend=s>0?-1.3+1.14*leap:-.8;
          thigh.rotation.x-=leap*(s>0?1.16:.35);shin.rotation.x+=leap*.85;
        }
        if(style===3){reach=1.47+spin*1.05;forward=-.36}
        if(style===4){
          reach=1.03+s*beat*.51;forward=-.76-.35*beat*s;
          bend=-1.32;
          thigh.rotation.z+=s*.27*dance;
        }
      }
      arm.rotation.z=LE(arm.rotation.z,s*reach,joy);
      arm.rotation.x=LE(arm.rotation.x,forward,joy);
      elbow.rotation.x=LE(elbow.rotation.x,bend,joy);
    }
  }
  shadow.position.set(x,.016,z);
  shadow.scale.setScalar(1/(1+jump*.5));
  cast.position.set(x+.46,.012,z-.62);
}
