'use strict';
/* ---------- ses ---------- */
const SFX={ac:null,m:null,crowd:null,mute:false,nb:null,
 init(){if(this.ac)return;try{const ac=new (window.AudioContext||window.webkitAudioContext)();this.ac=ac;this.m=ac.createGain();this.m.gain.value=this.mute?0:.5;this.m.connect(ac.destination);
  const n=ac.sampleRate*2,buf=ac.createBuffer(1,n,ac.sampleRate),d=buf.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.5}this.nb=buf;
  const s=ac.createBufferSource();s.buffer=buf;s.loop=true;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=650;f.Q.value=.5;this.crowd=ac.createGain();this.crowd.gain.value=0;s.connect(f);f.connect(this.crowd);this.crowd.connect(this.m);s.start();
  // ana çıkış: kompresör (vuruşlara tokluk) + kısa stadyum yankısı
  this.m.disconnect();const cp=ac.createDynamicsCompressor();cp.threshold.value=-16;cp.knee.value=8;cp.ratio.value=5;cp.attack.value=.002;cp.release.value=.15;this.m.connect(cp);cp.connect(ac.destination);
  const wn=ac.sampleRate,wb=ac.createBuffer(1,wn,ac.sampleRate),wd=wb.getChannelData(0);for(let i=0;i<wn;i++)wd[i]=Math.random()*2-1;this.wb=wb;
  const rl=Math.floor(ac.sampleRate*.9),ir=ac.createBuffer(2,rl,ac.sampleRate);for(let c=0;c<2;c++){const d2=ir.getChannelData(c);for(let i=0;i<rl;i++)d2[i]=(Math.random()*2-1)*Math.pow(1-i/rl,3.2)}
  const cv=ac.createConvolver();cv.buffer=ir;const rg=ac.createGain();rg.gain.value=.16;cv.connect(rg);rg.connect(this.m);this.rv=cv}catch(e){this.ac=null}},
 // gerçekçi top vuruşu: temas tıkı + tok gövde + topun kabuk sesi + çim/hava süpürmesi
 hit(v,pt=1,len=1){const ac=this.ac,t=ac.currentTime+.002,out=this.o||this.m;
  const mk=(node,peak,dur,at)=>{const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,peak),t+at);g.gain.exponentialRampToValueAtTime(.0001,t+dur);node.connect(g);g.connect(out);if(this.rv)g.connect(this.rv)};
  {const s=ac.createBufferSource();s.buffer=this.wb;const f=ac.createBiquadFilter();f.type='highpass';f.frequency.value=1600*pt;s.connect(f);mk(f,.5*v,.022,.0007);s.start(t,Math.random()*.5);s.stop(t+.05)}
  {const s=ac.createBufferSource();s.buffer=this.wb;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=700;s.connect(f);mk(f,.45*v,.05*len,.001);s.start(t,Math.random()*.5);s.stop(t+.1)}
  {const o=ac.createOscillator();o.type='sine';o.frequency.setValueAtTime(155*pt,t);o.frequency.exponentialRampToValueAtTime(46,t+.11*len);mk(o,.95*v,.15*len,.0015);o.start(t);o.stop(t+.22*len)}
  {const o=ac.createOscillator();o.type='triangle';o.frequency.setValueAtTime(480*pt,t);o.frequency.exponentialRampToValueAtTime(390*pt,t+.06);mk(o,.22*v,.075,.001);o.start(t);o.stop(t+.12)}
  {const s=ac.createBufferSource();s.buffer=this.wb;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.setValueAtTime(1300,t);f.frequency.exponentialRampToValueAtTime(500,t+.12*len);f.Q.value=.7;s.connect(f);mk(f,.1*v*len,.13*len,.006);s.start(t,Math.random()*.5);s.stop(t+.2)}},
 env(g,t,peak,dur){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur)},
 tone(type,f0,f1,dur,vol,at=0){const ac=this.ac;if(!ac||vol<.002)return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);this.env(g,t,vol,dur);o.connect(g);g.connect(this.o||this.m);o.start(t);o.stop(t+dur+.05)},
 noise(dur,vol,f0,f1,q=1,at=0){const ac=this.ac;if(!ac||vol<.002)return;const t=ac.currentTime+at,s=ac.createBufferSource();s.buffer=this.nb;const f=ac.createBiquadFilter();f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,t);if(f1)f.frequency.exponentialRampToValueAtTime(f1,t+dur);const g=ac.createGain();this.env(g,t,vol,dur);s.connect(f);f.connect(g);g.connect(this.o||this.m);s.start(t,Math.random());s.stop(t+dur+.05)},
 log:null,
 // x verilirse ses, olayın ekrandaki yerine göre sağa/sola kayar; ekran dışındaki olaylar daha kısık duyulur
 play(k,v=1,x){if(this.log)this.log.push([k,Math.round(v*100)/100,S?Math.round(S.time*100)/100:0]);if(!this.ac||this.mute||(S&&S.demo))return;
  this.o=null;if(x!=null&&this.ac.createStereoPanner&&cam.ppm){const hw=W/cam.ppm/2,dx=x-cam.x,pn=this.ac.createStereoPanner();pn.pan.value=CL(dx/hw,-1,1)*.6;pn.connect(this.m);this.o=pn;v*=1/(1+Math.max(0,Math.abs(dx)-hw)/18)}
  const vr=R(.94,1.06);
  if(k==='kick'){this.hit(.7*v,1,1)}
  else if(k==='pass'){this.hit((.45+.25*v)*vr,1.08,.8+v*.25)}
  else if(k==='shot'){this.hit(1.1*v,.86*vr,1.15+v*.35);this.tone('sine',70,38,.22,.35*v)}
  else if(k==='head'){this.hit(.4*v,1.3*vr,.55);this.tone('sine',210,120,.07,.2*v)}
  else if(k==='trap'){this.hit(.3*v,1.15*vr,.5)}
  else if(k==='touch'){this.hit(.2*v,1.22*vr,.4)}
  else if(k==='dive'){this.noise(.3,.22*v,600,1800,.6);this.noise(.12,.12*v,250,150,1)}
  else if(k==='land'){this.tone('sine',95,38,.2,.7*v);this.noise(.16,.45*v,320,140,.8);this.noise(.25,.12*v,2200,900,.6,.03)}  else if(k==='bounce'){this.tone('sine',125*vr,60,.09,.4*v);this.noise(.04,.1*v,700,300,1)}
  else if(k==='board'){this.tone('triangle',140*vr,85,.16,.35*v);this.noise(.12,.3*v,650,250,1.2);this.tone('square',95,70,.06,.04*v)}
  else if(k==='net'){this.noise(.35,.38*v,1400,380,.7);this.noise(.18,.14*v,5200,2600,1.5);this.tone('sine',95,55,.14,.3*v)}
  else if(k==='catch'){this.noise(.07,.45*v,1300,600,1.2);this.tone('sine',190,110,.08,.3*v)}
  else if(k==='slide'){this.noise(.32,.28*v,2400,700,.8)}
  else if(k==='whistle'){this.tone('sine',2650,2600,.35,.16);this.tone('square',2700,2650,.35,.025)}
  else if(k==='long'){for(let i=0;i<3;i++)this.tone('sine',2650,2600,i==2?.8:.3,.16,i*.42)}
  else if(k==='post'){this.tone('triangle',1500*vr,1400,.5,.3*v);this.tone('sine',2300*vr,2200,.3,.12*v);this.tone('sine',180,90,.08,.3*v)}
  else if(k==='tackle'){this.noise(.12,.35*v,400,200,1.5)}
  else if(k==='roket'){this.noise(.8,.5,300,3200,.8);this.tone('sawtooth',90,40,.5,.12)}
  else if(k==='sihir'){[880,1175,1568,2093].forEach((f,i)=>this.tone('sine',f,0,.35,.11,i*.06))}
  else if(k==='hayalet'){this.noise(.45,.35,3000,250,2);this.tone('triangle',600,150,.4,.1)}
  else if(k==='goal'){[523,659,784,1047].forEach((f,i)=>this.tone('triangle',f,0,.5,.14,i*.09));this.cheer(1)}
  else if(k==='save'){this.noise(.15,.4*v,900,300,1);this.tone('sine',160,80,.1,.3*v)}
  else if(k==='no'){this.tone('square',220,180,.12,.05)}
  this.o=null},
 cheer(a){if(!this.crowd||(S&&S.demo))return;const t=this.ac.currentTime,g=this.crowd.gain;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(a*.4,t+.3);g.linearRampToValueAtTime(0,t+3.2)},
 setMute(m){this.mute=m;if(this.m)this.m.gain.value=m?0:.5}};
