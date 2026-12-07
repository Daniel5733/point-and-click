// Every sound is made here with WebAudio, nothing is loaded: the sea as filtered noise, a soft
// drone, voice blips for each speaker, and short effects for each action.

export class Audio {
  constructor() {
    this.ctx = null;
    this.on = true;
    this.master = null;
    this.noise = null;
  }

  /** Browsers start audio only after a gesture: call on the first click or key. */
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.on ? 0.7 : 0;
    this.master.connect(this.ctx.destination);
    const len = this.ctx.sampleRate * 2;
    this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.ambience();
  }

  toggle() {
    this.on = !this.on;
    if (this.master) this.master.gain.value = this.on ? 0.7 : 0;
    return this.on;
  }

  ambience() {
    const c = this.ctx;
    // Waves: looping noise through a lowpass whose cutoff breathes slowly.
    const src = c.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 420;
    const lfo = c.createOscillator();
    lfo.frequency.value = 0.12;
    const depth = c.createGain();
    depth.gain.value = 260;
    lfo.connect(depth).connect(lp.frequency);
    const g = c.createGain();
    g.gain.value = 0.09;
    src.connect(lp).connect(g).connect(this.master);
    src.start();
    lfo.start();
    // A low two-note drone, like a distant bell buoy's hum.
    for (const f of [110, 164.8]) {
      const o = c.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      const og = c.createGain();
      og.gain.value = 0.018;
      o.connect(og).connect(this.master);
      o.start();
    }
  }

  tone(freq, dur, { type = 'sine', vol = 0.2, slide = 0, at = 0 } = {}) {
    const c = this.ctx;
    const t = c.currentTime + at;
    const o = c.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  hiss(dur, { freq = 1200, q = 1, vol = 0.2, type = 'bandpass', at = 0 } = {}) {
    const c = this.ctx;
    const t = c.currentTime + at;
    const src = c.createBufferSource();
    src.buffer = this.noise;
    const f = c.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.master);
    src.start(t, Math.random());
    src.stop(t + dur + 0.05);
  }

  play(name) {
    if (!this.ctx || !this.on) return;
    const voices = { 'voice-tamsin': [520, 'triangle'], 'voice-hesk': [260, 'square'], 'voice-bosun': [900, 'sawtooth'] };
    if (voices[name]) {
      const [f, type] = voices[name];
      for (let i = 0; i < 3; i++) this.tone(f * (1 + ((i * 7) % 5) * 0.06), 0.06, { type, vol: 0.05, at: i * 0.07 });
      return;
    }
    switch (name) {
      case 'pickup': this.tone(660, 0.12, { type: 'triangle' }); this.tone(990, 0.2, { type: 'triangle', at: 0.08 }); break;
      case 'key': this.tone(1320, 0.25, { vol: 0.12 }); this.tone(1760, 0.3, { vol: 0.08, at: 0.06 }); break;
      case 'gull': this.tone(1400, 0.3, { type: 'sawtooth', vol: 0.08, slide: -700 }); this.tone(1200, 0.25, { type: 'sawtooth', vol: 0.06, slide: -500, at: 0.3 }); break;
      case 'unlock': this.hiss(0.05, { freq: 3000, vol: 0.3 }); this.tone(180, 0.15, { type: 'square', vol: 0.1, at: 0.08 }); break;
      case 'rattle': for (let i = 0; i < 4; i++) this.hiss(0.04, { freq: 2200, vol: 0.25, at: i * 0.07 }); break;
      case 'door': this.tone(140, 0.4, { type: 'sawtooth', vol: 0.05, slide: 60 }); this.hiss(0.3, { freq: 400, vol: 0.1 }); break;
      case 'steps': for (let i = 0; i < 4; i++) this.hiss(0.06, { freq: 500, vol: 0.2, at: i * 0.11 }); break;
      case 'pour': this.hiss(0.7, { freq: 700, q: 4, vol: 0.18 }); for (let i = 0; i < 4; i++) this.tone(300 + i * 40, 0.06, { vol: 0.08, at: i * 0.15 }); break;
      case 'sizzle': this.hiss(1.0, { freq: 5000, q: 0.5, vol: 0.15, type: 'highpass', at: 0.3 }); break;
      case 'flame': this.hiss(0.6, { freq: 300, q: 0.7, vol: 0.35, type: 'lowpass' }); this.tone(392, 0.8, { type: 'triangle', vol: 0.08, at: 0.2 }); this.tone(587, 1.0, { type: 'triangle', vol: 0.06, at: 0.35 }); break;
      case 'click': this.hiss(0.03, { freq: 2500, vol: 0.2 }); break;
      case 'crank': for (let i = 0; i < 8; i++) this.hiss(0.03, { freq: 1800, vol: 0.18, at: i * 0.08 }); break;
      case 'horn': this.tone(98, 1.8, { type: 'sawtooth', vol: 0.12, at: 0.4 }); this.tone(147, 1.8, { type: 'sawtooth', vol: 0.06, at: 0.4 }); break;
      case 'ui': this.tone(880, 0.05, { type: 'triangle', vol: 0.06 }); break;
      default: break;
    }
  }
}
