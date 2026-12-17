'use strict';
/* ---------- ses ---------- */
const SFX = {
  ac: null,
  m: null,
  crowd: null,
  mute: false,
  nb: null,
  samples: {},
  async loadRecordings(ac) {
    await Promise.all(
      Object.entries(recordings).map(async ([key, encoded]) => {
        const buffer = await ac.decodeAudioData(
          Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0)).buffer,
        );
        let peak = 0,
          first = buffer.length;
        for (let c = 0; c < buffer.numberOfChannels; c++) {
          const data = buffer.getChannelData(c);
          for (let i = 0; i < data.length; i++) peak = Math.max(peak, Math.abs(data[i]));
        }
        if (peak < 0.001) return;
        for (let c = 0; c < buffer.numberOfChannels; c++) {
          const data = buffer.getChannelData(c);
          const index = data.findIndex((v) => Math.abs(v) > peak * 0.13);
          if (index >= 0) first = Math.min(first, index);
        }
        this.samples[key] = { buffer, peak, offset: Math.max(0, first / buffer.sampleRate - 0.008) };
      }),
    );
  },
  fieldSound(key, volume, speed, duration) {
    const clip = this.samples[key];
    if (!clip) return false;
    const ac = this.ac,
      src = ac.createBufferSource(),
      gain = ac.createGain(),
      now = ac.currentTime;
    src.buffer = clip.buffer;
    src.playbackRate.value = speed;
    const end = now + Math.min(duration, (clip.buffer.duration - clip.offset) / speed);
    gain.gain.setValueAtTime(volume / clip.peak, now);
    if(key==='grass'){
      // Hız düştükçe çime sürtünmenin tiz kısmı ve ses seviyesi birlikte azalır.
      const surface=ac.createBiquadFilter();
      surface.type='lowpass';
      surface.frequency.setValueAtTime(5500,now);
      surface.frequency.exponentialRampToValueAtTime(1120,end);
      gain.gain.setValueAtTime(.73*volume/clip.peak,now+(end-now)*.35);
      src.connect(surface);surface.connect(gain);
    }else{
      gain.gain.setValueAtTime(volume / clip.peak, Math.max(now, end - 0.065));
      src.connect(gain);
    }
    gain.gain.linearRampToValueAtTime(0, end);
    gain.connect(this.o || this.m);
    if (this.rv && S?.th.bg === 'crowd') gain.connect(this.rv);
    src.start(now, clip.offset);
    src.stop(end);
    return true;
  },
  init() {
    if (this.ac) return;
    try {
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      this.ac = ac;
      this.m = ac.createGain();
      this.m.gain.value = this.mute ? 0 : (CFG.volume??50)/100;
      this.m.connect(ac.destination);
      const n = ac.sampleRate * 2,
        buf = ac.createBuffer(1, n, ac.sampleRate),
        d = buf.getChannelData(0);
      let l = 0;
      for (let i = 0; i < n; i++) {
        l = (l + 0.02 * (Math.random() * 2 - 1)) / 1.02;
        d[i] = l * 3.5;
      }
      this.nb = buf;
      const s = ac.createBufferSource();
      s.buffer = buf;
      s.loop = true;
      const f = ac.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 650;
      f.Q.value = 0.5;
      this.crowd = ac.createGain();
      this.crowd.gain.value = 0;
      s.connect(f);
      f.connect(this.crowd);
      this.crowd.connect(this.m);
      s.start();
      // ana çıkış: kompresör (vuruşlara tokluk) + kısa stadyum yankısı
      this.m.disconnect();
      const cp = ac.createDynamicsCompressor();
      cp.threshold.value = -16;
      cp.knee.value = 8;
      cp.ratio.value = 5;
      cp.attack.value = 0.002;
      cp.release.value = 0.15;
      this.m.connect(cp);
      cp.connect(ac.destination);
      const wn = ac.sampleRate,
        wb = ac.createBuffer(1, wn, ac.sampleRate),
        wd = wb.getChannelData(0);
      for (let i = 0; i < wn; i++) wd[i] = Math.random() * 2 - 1;
      this.wb = wb;
      const rl = Math.floor(ac.sampleRate * 0.9),
        ir = ac.createBuffer(2, rl, ac.sampleRate);
      for (let c = 0; c < 2; c++) {
        const d2 = ir.getChannelData(c);
        for (let i = 0; i < rl; i++) d2[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / rl, 3.2);
      }
      const cv = ac.createConvolver();
      cv.buffer = ir;
      const rg = ac.createGain();
      rg.gain.value = 0.16;
      cv.connect(rg);
      rg.connect(this.m);
      this.rv = cv;
      this.loadRecordings(ac).catch((e) => console.warn('Ses kaydı yüklenemedi', e));
    } catch (e) {
      this.ac = null;
    }
  },
  // gerçekçi top vuruşu: temas tıkı + tok gövde + topun kabuk sesi + çim/hava süpürmesi
  hit(v, pt = 1, len = 1) {
    const ac = this.ac,
      t = ac.currentTime + 0.002,
      out = this.o || this.m;
    const mk = (node, peak, dur, at) => {
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + at);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      node.connect(g);
      g.connect(out);
      if (this.rv) g.connect(this.rv);
    };
    {
      const s = ac.createBufferSource();
      s.buffer = this.wb;
      const f = ac.createBiquadFilter();
      f.type = 'highpass';
      f.frequency.value = 1600 * pt;
      s.connect(f);
      mk(f, 0.5 * v, 0.022, 0.0007);
      s.start(t, Math.random() * 0.5);
      s.stop(t + 0.05);
    }
    {
      const s = ac.createBufferSource();
      s.buffer = this.wb;
      const f = ac.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 700;
      s.connect(f);
      mk(f, 0.45 * v, 0.05 * len, 0.001);
      s.start(t, Math.random() * 0.5);
      s.stop(t + 0.1);
    }
    {
      const o = ac.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(155 * pt, t);
      o.frequency.exponentialRampToValueAtTime(46, t + 0.11 * len);
      mk(o, 0.95 * v, 0.15 * len, 0.0015);
      o.start(t);
      o.stop(t + 0.22 * len);
    }
    {
      const o = ac.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(480 * pt, t);
      o.frequency.exponentialRampToValueAtTime(390 * pt, t + 0.06);
      mk(o, 0.22 * v, 0.075, 0.001);
      o.start(t);
      o.stop(t + 0.12);
    }
    {
      const s = ac.createBufferSource();
      s.buffer = this.wb;
      const f = ac.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(1300, t);
      f.frequency.exponentialRampToValueAtTime(500, t + 0.12 * len);
      f.Q.value = 0.7;
      s.connect(f);
      mk(f, 0.1 * v * len, 0.13 * len, 0.006);
      s.start(t, Math.random() * 0.5);
      s.stop(t + 0.2);
    }
  },
  env(g, t, peak, dur) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  },
  tone(type, f0, f1, dur, vol, at = 0) {
    const ac = this.ac;
    if (!ac || vol < 0.002) return;
    const t = ac.currentTime + at,
      o = ac.createOscillator(),
      g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    this.env(g, t, vol, dur);
    o.connect(g);
    g.connect(this.o || this.m);
    o.start(t);
    o.stop(t + dur + 0.05);
  },
  noise(dur, vol, f0, f1, q = 1, at = 0) {
    const ac = this.ac;
    if (!ac || vol < 0.002) return;
    const t = ac.currentTime + at,
      s = ac.createBufferSource();
    s.buffer = this.nb;
    const f = ac.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ac.createGain();
    this.env(g, t, vol, dur);
    s.connect(f);
    f.connect(g);
    g.connect(this.o || this.m);
    s.start(t, Math.random());
    s.stop(t + dur + 0.05);
  },
  log: null,
  // x verilirse ses, olayın ekrandaki yerine göre sağa/sola kayar; ekran dışındaki olaylar daha kısık duyulur
  standDetails(){
    // Tek stereo tamponda dağınık alkışlar ve iki uzak taraftar ıslığı.
    const ac=this.ac,rate=ac.sampleRate;
    if(!this.applause){
      const buffer=ac.createBuffer(2,Math.ceil(rate*2.1),rate);
      for(let channel=0;channel<2;channel++){
        const data=buffer.getChannelData(channel);
        for(let n=0;n<78;n++){
          const at=.31+Math.random()*1.59, offset=Math.floor(at*rate);
          const gain=(.028+.067*Math.random())*Math.sin(Math.PI*(at-.25)/1.78);
          const pitch=780+Math.random()*750;
          let low=0;
          for(let i=0;i<rate*.09;i++){
            const t=i/rate;
            low+=.42*(Math.random()*2-1-low);
            const crack=low+.36*Math.sin(2*Math.PI*pitch*t)*Math.exp(-180*t);
            data[offset+i]+=gain*crack*(Math.exp(-82*t)+.52*Math.exp(-145*Math.abs(t-.012)));
          }
        }
        const offset=Math.floor(rate*(.78+.54*channel));
        let phase=0;
        for(let i=0;i<rate*.33;i++){
          const t=i/rate;
          phase+=2*Math.PI*(1930+410*channel+180*Math.sin(11*t)+25*Math.sin(87*t))/rate;
          data[offset+i]+=.019*Math.sin(phase)*Math.sin(Math.PI*t/.33)**2;
        }
      }
      this.applause=buffer;
    }
    const source=ac.createBufferSource();
    source.buffer=this.applause;
    source.connect(this.m);source.connect(this.standReverb);source.start();
  },
  stadiumGoal(){
    const ac=this.ac,clip=this.samples.goalCall;
    this.cheer(.44,2.15);
    if(!clip)return;
    // Farklı tribün blokları. Birbirinden bağımsız ilk yansımalar ve geniş stereo kuyruk.
    if(!this.standReverb){
      const reverb=ac.createConvolver(), ir=ac.createBuffer(2,Math.floor(ac.sampleRate*.85),ac.sampleRate);
      for(let ch=0;ch<2;ch++){
        const data=ir.getChannelData(ch);
        let low=0;
        for(let i=0;i<data.length;i++){
          const t=i/ac.sampleRate;
          low=.73*low+.27*(Math.random()*2-1);
          if(t>.085)data[i]=low*Math.exp(-6*t);
        }
      }
      reverb.buffer=ir;
      const wet=ac.createGain();
      wet.gain.value=.34;reverb.connect(wet);wet.connect(this.m);
      this.standReverb=reverb;
    }
    this.standDetails();
    const start=ac.currentTime;
    for(const [delay,rate,pan,level] of [
      // Kalın sesler merkezde, diğer tribünler yanlarda ve biraz geride.
      [.09,.82,-.08,.36],[.12,.86,.48,.28],[.15,.77,-.68,.26],
      [.19,.94,-.39,.20],[.22,.79,.78,.24],[.26,.89,.24,.17],[.32,.74,-.52,.13]
    ]){
      const s=ac.createBufferSource(),g=ac.createGain(),side=ac.createStereoPanner(),filter=ac.createBiquadFilter();
      const t=start+delay,d=Math.min(2.05-delay,(clip.buffer.duration-clip.offset)/rate);
      s.buffer=clip.buffer;s.playbackRate.value=rate;side.pan.value=pan;
      const chest=ac.createBiquadFilter();
      chest.type='peaking';chest.frequency.value=310*rate;chest.Q.value=.78;chest.gain.value=4;
      filter.type='lowpass';filter.frequency.value=5200/(1+delay*2);
      g.gain.setValueAtTime(0,t);
      g.gain.linearRampToValueAtTime(level/clip.peak,t+.09);
      g.gain.setValueAtTime(level*.87/clip.peak,t+d*.56);
      g.gain.exponentialRampToValueAtTime(.01*level/clip.peak,t+d*.97);
      g.gain.linearRampToValueAtTime(0,t+d);
      s.connect(chest);chest.connect(filter);filter.connect(g);g.connect(side);
      side.connect(this.m);side.connect(this.standReverb);
      s.start(t,clip.offset);s.stop(t+d);
    }
  },
  play(k, v = 1, x) {
    if (this.log) this.log.push([k, Math.round(v * 100) / 100, S ? Math.round(S.time * 100) / 100 : 0]);
    if (!this.ac || this.mute || (S && S.demo)) return;
    this.o = null;
    if (x != null && this.ac.createStereoPanner && cam.ppm) {
      const hw = W / cam.ppm / 2,
        dx = x - cam.x,
        pn = this.ac.createStereoPanner();
      pn.pan.value = CL(dx / hw, -1, 1) * 0.6;
      pn.connect(this.m);
      this.o = pn;
      v *= 1 / (1 + Math.max(0, Math.abs(dx) - hw) / 18);
    }
    const vr = R(0.94, 1.06);
    if (k === 'kick') {
      this.hit(0.7 * v, 1, 1);
    } else if (k === 'pass') {
      if (!this.fieldSound('kick', 0.68 * v, 1.08 * vr, 0.24)) this.hit(0.6 * v, 1.08, 0.85);
    } else if (k === 'shot') {
      if (!this.fieldSound('kick', 1.12 * v, 0.88 * vr, 0.46)) this.hit(v, 0.92, 1.2);
      this.noise(0.095, 0.12 * v, 310, 130, 0.85);
    } else if (k === 'head') {
      this.hit(0.4 * v, 1.3 * vr, 0.55);
      this.tone('sine', 210, 120, 0.07, 0.2 * v);
    } else if (k === 'trap') {
      this.hit(0.3 * v, 1.15 * vr, 0.5);
    } else if (k === 'touch') {
      if (!this.fieldSound('kick', 0.32 * v, 1.24 * vr, 0.115)) this.hit(0.2 * v, 1.22 * vr, 0.4);
    } else if (k === 'dive') {
      this.noise(0.3, 0.22 * v, 600, 1800, 0.6);
      this.noise(0.12, 0.12 * v, 250, 150, 1);
    } else if (k === 'land') {
      this.tone('sine', 95, 38, 0.2, 0.7 * v);
      this.noise(0.16, 0.45 * v, 320, 140, 0.8);
      this.noise(0.25, 0.12 * v, 2200, 900, 0.6, 0.03);
    } else if (k === 'bounce') {
      this.tone('sine', 125 * vr, 60, 0.09, 0.4 * v);
      this.noise(0.04, 0.1 * v, 700, 300, 1);
    } else if (k === 'board') {
      this.tone('triangle', 140 * vr, 85, 0.16, 0.35 * v);
      this.noise(0.12, 0.3 * v, 650, 250, 1.2);
      this.tone('square', 95, 70, 0.06, 0.04 * v);
    } else if (k === 'net') {
      const loaded = this.fieldSound('net', 0.92 * v, vr * (0.87 + 0.12 * v), 0.64);
      this.noise(0.26, (loaded ? 0.075 : 0.34) * v, 2400, 460, 0.7);
      for (let n = 1; n <= 4; n++) this.noise(0.09, (0.11 * v) / n, 3100, 930, 1, n * 0.029 * vr);
    } else if (k === 'catch') {
      this.noise(0.07, 0.45 * v, 1300, 600, 1.2);
      this.tone('sine', 190, 110, 0.08, 0.3 * v);
    } else if (k === 'slide') {
      if(!this.fieldSound('grass',.58*v,vr,.63))this.noise(.5,.29*v,2500,580,.8);
      this.tone('sine',105,42,.17,.24*v);
      this.noise(.41,.21*v,530,160,.8);
    } else if (k === 'whistle') {
      this.tone('sine', 2650, 2600, 0.35, 0.16);
      this.tone('square', 2700, 2650, 0.35, 0.025);
    } else if (k === 'long') {
      for (let i = 0; i < 3; i++) this.tone('sine', 2650, 2600, i == 2 ? 0.8 : 0.3, 0.16, i * 0.42);
    } else if (k === 'post') {
      this.tone('triangle', 1500 * vr, 1400, 0.5, 0.3 * v);
      this.tone('sine', 2300 * vr, 2200, 0.3, 0.12 * v);
      this.tone('sine', 180, 90, 0.08, 0.3 * v);
    } else if (k === 'tackle') {
      if(this.ac.currentTime>=(this.impactAfter||0)){
        this.impactAfter=this.ac.currentTime+.23;
        if(!this.fieldSound('bodyImpact',.68*v,vr,.34))this.noise(.12,.3*v,400,200,1.5);
      }
    } else if (k === 'roket') {
      this.noise(0.8, 0.5, 300, 3200, 0.8);
      this.tone('sawtooth', 90, 40, 0.5, 0.12);
    } else if (k === 'sihir') {
      [880, 1175, 1568, 2093].forEach((f, i) => this.tone('sine', f, 0, 0.35, 0.11, i * 0.06));
    } else if (k === 'hayalet') {
      this.noise(0.45, 0.35, 3000, 250, 2);
      this.tone('triangle', 600, 150, 0.4, 0.1);
    } else if (k === 'goal') {
      // Golde önce file sesi, ardından tribün tepkisi.
      if(!this.fieldSound('goalNet',.88,vr,1.48))this.fieldSound('net',.78,vr,.64);
      this.stadiumGoal();
    } else if (k === 'save') {
      this.noise(0.15, 0.4 * v, 900, 300, 1);
      this.tone('sine', 160, 80, 0.1, 0.3 * v);
    } else if (k === 'no') {
      this.tone('square', 220, 180, 0.12, 0.05);
    }
    this.o = null;
  },
  cheer(a,duration=3.2) {
    if (!this.crowd || (S && S.demo)) return;
    const t = this.ac.currentTime,
      g = this.crowd.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(a * 0.45, t + duration*.17);
    g.linearRampToValueAtTime(0, t + duration);
  },
  setMute(m) {
    this.mute = m;
    menuMusic.sync();
    if (this.m) this.m.gain.value = m ? 0 : (CFG.volume??50)/100;
  },
};
