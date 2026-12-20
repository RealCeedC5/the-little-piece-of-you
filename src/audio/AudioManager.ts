import type { AmbienceId, MoodId } from '../types';

/**
 * Procedural, original music and ambience generated with the Web Audio API.
 * No audio files: every note is synthesized at runtime, so nothing is copyrighted.
 */

type Inst = 'piano' | 'epiano' | 'pluck' | 'pad' | 'strings' | 'bell' | 'arp' | 'bass' | 'flute';
type ChordStyle = 'broken' | 'strum' | 'block' | 'pad' | 'arp';

export interface Layers { melody: boolean; chords: boolean; bass: boolean; drums: boolean; sparkle: boolean; rain: boolean }
export interface MoodDef {
  bpm: number; root: number; scale: number[]; prog: number[][];
  chordInst: Inst; chordStyle: ChordStyle; barsPerChord?: number;
  padUnder?: Inst;
  melodyInst?: Inst; melodyDensity: number; melodyOct: number;
  bassInst?: Inst; drums?: 'lofi' | 'soft';
  sparkle?: number; rain?: boolean; vinyl?: boolean;
  reverb: number; delay: number; swing?: number;
}
export interface CustomTrack { mood: MoodId; tempo: number; layers: Layers }

const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], LYD = [0, 2, 4, 6, 7, 9, 11], DOR = [0, 2, 3, 5, 7, 9, 10];

export const MOODS: Record<MoodId, MoodDef> = {
  nostalgic: { bpm: 70, root: 53, scale: MAJ, prog: [[9, 12, 16, 19], [5, 9, 12, 16], [0, 4, 7, 11], [7, 11, 14, 17]],
    chordInst: 'piano', chordStyle: 'broken', melodyInst: 'piano', melodyDensity: 0.42, melodyOct: 12, bassInst: 'bass', reverb: 0.55, delay: 0.1 },
  ambient: { bpm: 52, root: 50, scale: LYD, prog: [[0, 4, 7, 11], [2, 6, 9, 13], [9, 12, 16, 19], [7, 11, 14, 18]],
    chordInst: 'pad', chordStyle: 'pad', barsPerChord: 2, melodyInst: 'bell', melodyDensity: 0.12, melodyOct: 24, sparkle: 0.05, reverb: 0.8, delay: 0.25 },
  acoustic: { bpm: 86, root: 55, scale: MAJ, prog: [[0, 4, 7, 12], [7, 11, 14, 19], [9, 12, 16, 21], [5, 9, 12, 17]],
    chordInst: 'pluck', chordStyle: 'strum', melodyInst: 'flute', melodyDensity: 0.32, melodyOct: 12, bassInst: 'bass', reverb: 0.35, delay: 0.08 },
  dreamy: { bpm: 92, root: 57, scale: MIN, prog: [[0, 3, 7, 10], [8, 12, 15, 19], [3, 7, 10, 14], [10, 14, 17, 21]],
    chordInst: 'arp', chordStyle: 'arp', padUnder: 'pad', melodyInst: 'bell', melodyDensity: 0.18, melodyOct: 24, drums: 'soft', reverb: 0.55, delay: 0.4 },
  lofi: { bpm: 76, root: 51, scale: MAJ, prog: [[2, 5, 9, 12], [7, 11, 14, 17], [0, 4, 7, 11], [9, 12, 16, 19]],
    chordInst: 'epiano', chordStyle: 'block', melodyInst: 'epiano', melodyDensity: 0.22, melodyOct: 12, bassInst: 'bass', drums: 'lofi', vinyl: true, swing: 0.14, reverb: 0.35, delay: 0.12 },
  magical: { bpm: 64, root: 52, scale: LYD, prog: [[0, 4, 7, 11], [2, 6, 9, 13], [4, 7, 11, 14], [9, 12, 16, 19]],
    chordInst: 'bell', chordStyle: 'arp', padUnder: 'pad', melodyInst: 'flute', melodyDensity: 0.2, melodyOct: 12, sparkle: 0.1, reverb: 0.8, delay: 0.3 },
  hopeful: { bpm: 94, root: 48, scale: MAJ, prog: [[0, 4, 7, 12], [7, 11, 14, 19], [9, 12, 16, 21], [5, 9, 12, 17]],
    chordInst: 'piano', chordStyle: 'broken', padUnder: 'strings', melodyInst: 'flute', melodyDensity: 0.38, melodyOct: 24, bassInst: 'bass', reverb: 0.5, delay: 0.1 },
  rainy: { bpm: 60, root: 50, scale: DOR, prog: [[0, 3, 7, 10], [5, 9, 12, 15], [0, 3, 7, 10], [-2, 2, 5, 9]],
    chordInst: 'epiano', chordStyle: 'broken', melodyInst: 'piano', melodyDensity: 0.22, melodyOct: 12, rain: true, reverb: 0.6, delay: 0.15 },
};

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

function rng(seed: number) {
  return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

class Track {
  out: GainNode; rev: GainNode; del: GainNode;
  next = 0; step = 0; bar = 0; prevMel = 0; dead = false;
  rand: () => number; layers: Layers; spb: number;
  rainSrc?: AudioScheduledSourceNode[];
  constructor(private am: AudioManager, public def: MoodDef, layers: Layers, tempo = 1) {
    const c = am.ctx!;
    this.layers = layers;
    this.out = c.createGain(); this.out.gain.value = 0; this.out.connect(am.musicBus!);
    this.rev = c.createGain(); this.rev.gain.value = def.reverb; this.rev.connect(am.reverb!);
    this.del = c.createGain(); this.del.gain.value = def.delay; this.del.connect(am.delay!);
    this.rand = rng(Math.floor(Math.random() * 1e9));
    this.spb = 60 / (def.bpm * tempo) / 2;     // seconds per eighth note
    this.next = c.currentTime + 0.12;
    this.prevMel = 2;
    if ((def.rain && layers.rain) || (layers.rain && !def.rain && layers !== DEFAULT_LAYERS)) this.rainSrc = am.makeRainLayer(this.out);
    if (def.vinyl) this.rainSrc = [...(this.rainSrc || []), ...am.makeVinyl(this.out)];
  }
  dest() { return { out: this.out, rev: this.rev, del: this.del }; }
  schedule(until: number) {
    while (this.next < until) {
      const swing = this.def.swing && this.step % 2 === 1 ? this.spb * this.def.swing : 0;
      this.tick(this.next + swing);
      this.next += this.spb;
      this.step = (this.step + 1) % 8;
      if (this.step === 0) this.bar++;
    }
  }
  private tick(t: number) {
    const d = this.def, s = this.step, L = this.layers, am = this.am;
    const ci = Math.floor(this.bar / (d.barsPerChord ?? 1)) % d.prog.length;
    const chord = d.prog[ci].map(n => n + d.root);
    const bar = this.spb * 8;
    const firstOfChord = s === 0 && this.bar % (d.barsPerChord ?? 1) === 0;
    if (L.chords) {
      switch (d.chordStyle) {
        case 'broken': { const pat = [0, 2, 1, 3, 2, 1, 3, 2]; const n = chord[pat[s] % chord.length] + (s === 0 ? -12 : 0); am.voice(d.chordInst, this.dest(), t, n, s === 0 ? 0.5 : 0.32, this.spb * 2); break; }
        case 'strum': if ([0, 3, 4, 6].includes(s)) chord.forEach((n, i) => am.voice(d.chordInst, this.dest(), t + i * 0.018, n, s === 0 ? 0.5 : 0.32, this.spb * 2)); break;
        case 'block': if (s === 0 || s === 3) chord.forEach(n => am.voice(d.chordInst, this.dest(), t, n, 0.36, this.spb * (s === 0 ? 3 : 5))); break;
        case 'pad': if (firstOfChord) chord.forEach(n => am.voice(d.chordInst, this.dest(), t, n, 0.5, bar * (d.barsPerChord ?? 1))); break;
        case 'arp': { const up = [...chord, chord[1] + 12]; const n = up[s % up.length] + 12; am.voice(d.chordInst, this.dest(), t, n, 0.32, this.spb * 1.5); break; }
      }
      if (d.padUnder && firstOfChord) chord.forEach(n => am.voice(d.padUnder!, this.dest(), t, n, 0.35, bar * (d.barsPerChord ?? 1)));
    }
    if (L.bass && d.bassInst) {
      if (s === 0) am.voice(d.bassInst, this.dest(), t, chord[0] - 12, 0.6, this.spb * 3);
      if (s === 4) am.voice(d.bassInst, this.dest(), t, chord[0] - 12 + 7, 0.45, this.spb * 2);
    }
    if (L.drums && (d.drums || L !== DEFAULT_LAYERS)) {
      const soft = d.drums !== 'lofi';
      if (s === 0 || (s === 5 && !soft) || (s === 4 && soft)) am.kick(this.out, t, soft ? 0.45 : 0.7);
      if (s === 2 || s === 6) { if (!soft) am.snare(this.out, t, 0.35); else if (s === 6) am.hat(this.out, t, 0.12, true); }
      am.hat(this.out, t, s % 2 === 0 ? 0.09 : 0.05);
    }
    if (L.melody && d.melodyInst) {
      const strong = s % 2 === 0;
      if (this.rand() < d.melodyDensity * (strong ? 1.3 : 0.6)) {
        const sc = d.scale;
        this.prevMel = Math.max(-2, Math.min(9, this.prevMel + Math.round((this.rand() - 0.5) * 4)));
        let deg = this.prevMel;
        if (strong && this.rand() < 0.5) { // land on a chord tone
          const target = chord[Math.floor(this.rand() * 3)] - d.root;
          deg = sc.findIndex(x => x === ((target % 12) + 12) % 12); if (deg < 0) deg = this.prevMel; else this.prevMel = deg;
        }
        const oct = Math.floor(deg / 7), idx = ((deg % 7) + 7) % 7;
        const n = d.root + d.melodyOct + sc[idx] + oct * 12;
        const len = this.spb * (1 + Math.floor(this.rand() * 3));
        am.voice(d.melodyInst, this.dest(), t, n, 0.42, len);
      }
    }
    const sp = (d.sparkle ?? 0) + (L.sparkle && !d.sparkle ? 0.08 : 0);
    if ((L.sparkle || d.sparkle) && sp && this.rand() < sp) {
      const n = chord[Math.floor(this.rand() * chord.length)] + 24 + (this.rand() < 0.3 ? 12 : 0);
      am.voice('bell', this.dest(), t, n, 0.18, 1.5);
    }
  }
  fade(to: number, secs: number) {
    const c = this.am.ctx!; const g = this.out.gain;
    g.cancelScheduledValues(c.currentTime); g.setValueAtTime(g.value, c.currentTime); g.linearRampToValueAtTime(to, c.currentTime + secs);
  }
  kill() {
    this.dead = true;
    this.rainSrc?.forEach(s => { try { s.stop(); } catch {} });
    setTimeout(() => { try { this.out.disconnect(); this.rev.disconnect(); this.del.disconnect(); } catch {} }, 200);
  }
}

const DEFAULT_LAYERS: Layers = { melody: true, chords: true, bass: true, drums: true, sparkle: true, rain: true };

interface Amb { id: AmbienceId; out: GainNode; srcs: AudioScheduledSourceNode[]; nextEvt: number }

export class AudioManager {
  ctx?: AudioContext;
  master?: GainNode; musicBus?: GainNode; sfxBus?: GainNode; ambBus?: GainNode;
  reverb?: ConvolverNode; delay?: DelayNode;
  private noise?: AudioBuffer;
  private tracks: Track[] = [];
  private current?: Track; private currentKey = '';
  private ambs: Amb[] = [];
  private timer?: number;
  private vol = { music: 0.6, sfx: 0.7, muted: false };
  private wantMood?: { key: string; def: MoodDef; layers: Layers; tempo: number };
  private wantAmb: AmbienceId[] = [];

  get ready() { return !!this.ctx; }

  /** Must be called from a user gesture. */
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    const AC: typeof AudioContext = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AC) return;
    let c: AudioContext;
    try { c = new AC(); } catch { return; }
    this.ctx = c;
    this.master = c.createGain(); this.master.connect(c.destination);
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3;
    this.musicBus = c.createGain(); this.sfxBus = c.createGain(); this.ambBus = c.createGain();
    this.musicBus.connect(comp); this.sfxBus.connect(comp); this.ambBus.connect(comp); comp.connect(this.master);
    // generated reverb impulse
    const len = Math.floor(c.sampleRate * 2.8), ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    this.reverb = c.createConvolver(); this.reverb.buffer = ir;
    const revOut = c.createGain(); revOut.gain.value = 0.5; this.reverb.connect(revOut); revOut.connect(this.musicBus);
    this.delay = c.createDelay(2); this.delay.delayTime.value = 0.42;
    const fb = c.createGain(); fb.gain.value = 0.38; const lp = c.createBiquadFilter(); lp.frequency.value = 2400;
    this.delay.connect(lp); lp.connect(fb); fb.connect(this.delay); lp.connect(this.musicBus);
    // shared noise
    this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const nd = this.noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    this.applyVolume();
    this.timer = window.setInterval(() => this.pump(), 30);
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) this.ctx.suspend().catch(() => {}); else this.ctx.resume().catch(() => {});
    });
    if (this.wantMood) { const w = this.wantMood; this.wantMood = undefined; this.playDef(w.key, w.def, w.layers, w.tempo); }
    this.setAmbience(this.wantAmb);
  }

  setVolumes(music: number, sfx: number, muted: boolean) { this.vol = { music, sfx, muted }; this.applyVolume(); }
  private applyVolume() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.master!.gain.setTargetAtTime(this.vol.muted ? 0 : 1, t, 0.05);
    this.musicBus!.gain.setTargetAtTime(this.vol.music * 0.55, t, 0.05);
    this.sfxBus!.gain.setTargetAtTime(this.vol.sfx * 0.7, t, 0.05);
    this.ambBus!.gain.setTargetAtTime(this.vol.sfx * 0.55, t, 0.05);
  }

  private pump() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const until = this.ctx.currentTime + 0.25;
    this.tracks = this.tracks.filter(tr => !tr.dead);
    this.tracks.forEach(tr => tr.schedule(until));
    this.ambs.forEach(a => this.ambEvents(a, until));
  }

  setMood(id: MoodId) { this.playDef(id, MOODS[id], DEFAULT_LAYERS, 1); }
  playCustom(c: CustomTrack) {
    const key = `custom:${c.mood}:${c.tempo}:${Object.values(c.layers).join('')}`;
    this.playDef(key, MOODS[c.mood], c.layers, c.tempo);
  }
  private playDef(key: string, def: MoodDef, layers: Layers, tempo: number) {
    if (!this.ctx) { this.wantMood = { key, def, layers, tempo }; return; }
    if (key === this.currentKey) return;
    this.currentKey = key;
    const old = this.current;
    if (old) { old.fade(0, 2.2); setTimeout(() => old.kill(), 2400); }
    const tr = new Track(this, def, layers, tempo);
    tr.fade(1, 2.5);
    this.tracks.push(tr); this.current = tr;
  }
  stopMusic() {
    this.currentKey = '';
    const old = this.current; this.current = undefined;
    if (old) { old.fade(0, 1.2); setTimeout(() => old.kill(), 1300); }
  }

  // ───── instruments ─────
  voice(inst: Inst, d: { out: AudioNode; rev: AudioNode; del: AudioNode }, t: number, midi: number, vel: number, dur: number) {
    const c = this.ctx!; const f = mtof(midi);
    const g = c.createGain(); g.gain.value = 0;
    g.connect(d.out); g.connect(d.rev);
    const osc = (type: OscillatorType, freq: number, gain = 1, det = 0) => {
      const o = c.createOscillator(); o.type = type; o.frequency.value = freq; o.detune.value = det;
      if (gain === 1) o.connect(nodeIn); else { const og = c.createGain(); og.gain.value = gain; o.connect(og); og.connect(nodeIn); }
      return o;
    };
    let nodeIn: AudioNode = g; let end = t + dur + 1.6; const oscs: OscillatorNode[] = [];
    const lp = (freq: number, q = 0.7) => { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = freq; fl.Q.value = q; fl.connect(g); nodeIn = fl; return fl; };
    switch (inst) {
      case 'piano': {
        lp(Math.min(5200, f * 7));
        oscs.push(osc('triangle', f), osc('sine', f * 2, 0.25), osc('sine', f * 3, 0.06));
        const v = vel * 0.26;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.006);
        g.gain.setTargetAtTime(v * 0.3, t + 0.01, 0.35); g.gain.setTargetAtTime(0, t + dur, 0.3);
        end = t + dur + 1.8; break;
      }
      case 'epiano': {
        lp(2600);
        const car = osc('sine', f); const mod = c.createOscillator(); mod.frequency.value = f; const mg = c.createGain();
        mg.gain.setValueAtTime(f * 1.4, t); mg.gain.setTargetAtTime(f * 0.15, t, 0.25); mod.connect(mg); mg.connect(car.frequency);
        oscs.push(car, mod, osc('sine', f * 2, 0.08));
        const v = vel * 0.24;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.012);
        g.gain.setTargetAtTime(v * 0.4, t + 0.02, 0.6); g.gain.setTargetAtTime(0, t + dur, 0.35);
        d.del && vel > 0.4 && g.connect(d.del);
        end = t + dur + 2; break;
      }
      case 'pluck': {
        const fl = lp(3600, 1.2); fl.frequency.setValueAtTime(3600, t); fl.frequency.setTargetAtTime(500, t, 0.09);
        oscs.push(osc('sawtooth', f, 0.6), osc('triangle', f, 0.5));
        const v = vel * 0.2;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.003); g.gain.setTargetAtTime(0, t + 0.005, 0.4);
        end = t + 2; break;
      }
      case 'pad': case 'strings': {
        lp(inst === 'pad' ? 900 : 1900, 0.6);
        oscs.push(osc('sawtooth', f, 0.5, -8), osc('sawtooth', f, 0.5, 8), osc('triangle', f / 2, 0.4));
        const v = vel * (inst === 'pad' ? 0.07 : 0.06), atk = inst === 'pad' ? 1.4 : 0.7;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + atk);
        g.gain.setValueAtTime(v, t + Math.max(atk, dur - 0.2)); g.gain.linearRampToValueAtTime(0, t + dur + 1.4);
        end = t + dur + 1.5; break;
      }
      case 'bell': {
        oscs.push(osc('sine', f), osc('sine', f * 2.76, 0.35), osc('sine', f * 5.4, 0.12));
        const v = vel * 0.16;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.003); g.gain.setTargetAtTime(0, t + 0.005, 0.8);
        g.connect(d.del); end = t + 4; break;
      }
      case 'arp': {
        const fl = lp(1600, 3); fl.frequency.setValueAtTime(2400, t); fl.frequency.setTargetAtTime(700, t, 0.12);
        oscs.push(osc('square', f, 0.4), osc('sawtooth', f, 0.25, 6));
        const v = vel * 0.12;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.004); g.gain.setTargetAtTime(0, t + 0.01, 0.16);
        g.connect(d.del); end = t + 1.2; break;
      }
      case 'bass': {
        lp(420, 0.8);
        oscs.push(osc('triangle', f), osc('sine', f, 0.6));
        const v = vel * 0.32;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.012);
        g.gain.setTargetAtTime(v * 0.55, t + 0.02, 0.25); g.gain.setTargetAtTime(0, t + dur, 0.12);
        end = t + dur + 0.8; break;
      }
      case 'flute': {
        lp(3000, 0.5);
        const o = osc('sine', f); const o2 = osc('triangle', f, 0.15);
        const lfo = c.createOscillator(); lfo.frequency.value = 5.2; const lg = c.createGain(); lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(9, t + 0.4);
        lfo.connect(lg); lg.connect(o.detune); oscs.push(o, o2, lfo);
        const v = vel * 0.16;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.07);
        g.gain.setValueAtTime(v * 0.9, t + Math.max(0.08, dur - 0.05)); g.gain.setTargetAtTime(0, t + dur, 0.12);
        g.connect(d.del); end = t + dur + 0.8; break;
      }
    }
    oscs.forEach(o => { o.start(t); o.stop(end); });
    oscs[0].onended = () => { try { g.disconnect(); } catch {} };
  }

  private noiseSrc(loop = false) { const s = this.ctx!.createBufferSource(); s.buffer = this.noise!; s.loop = loop; return s; }

  kick(dest: AudioNode, t: number, vel: number) {
    const c = this.ctx!; const o = c.createOscillator(); const g = c.createGain();
    o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    g.gain.setValueAtTime(vel * 0.7, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + 0.4);
  }
  snare(dest: AudioNode, t: number, vel: number) {
    const c = this.ctx!; const n = this.noiseSrc(); const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1900; bp.Q.value = 0.7;
    const g = c.createGain(); g.gain.setValueAtTime(vel * 0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    n.connect(bp); bp.connect(g); g.connect(dest); n.start(t, Math.random()); n.stop(t + 0.2);
  }
  hat(dest: AudioNode, t: number, vel: number, open = false) {
    const c = this.ctx!; const n = this.noiseSrc(); const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7200;
    const g = c.createGain(); g.gain.setValueAtTime(vel * 0.4, t); g.gain.exponentialRampToValueAtTime(0.001, t + (open ? 0.18 : 0.045));
    n.connect(hp); hp.connect(g); g.connect(dest); n.start(t, Math.random()); n.stop(t + 0.2);
  }

  makeRainLayer(dest: AudioNode): AudioScheduledSourceNode[] {
    const c = this.ctx!; const n = this.noiseSrc(true);
    const lp = c.createBiquadFilter(); lp.frequency.value = 2600; const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 450;
    const g = c.createGain(); g.gain.value = 0.18;
    n.connect(lp); lp.connect(hp); hp.connect(g); g.connect(dest); n.start();
    return [n];
  }
  makeVinyl(dest: AudioNode): AudioScheduledSourceNode[] {
    const c = this.ctx!; const len = c.sampleRate * 3; const b = c.createBuffer(1, len, c.sampleRate); const d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.02 + (Math.random() < 0.0004 ? (Math.random() * 2 - 1) * 0.7 : 0);
    const s = c.createBufferSource(); s.buffer = b; s.loop = true;
    const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900; const g = c.createGain(); g.gain.value = 0.22;
    s.connect(hp); hp.connect(g); g.connect(dest); s.start(); return [s];
  }

  // ───── ambience ─────
  setAmbience(ids: AmbienceId[]) {
    this.wantAmb = ids;
    if (!this.ctx) return;
    const c = this.ctx, now = c.currentTime;
    this.ambs = this.ambs.filter(a => {
      if (ids.includes(a.id)) return true;
      a.out.gain.cancelScheduledValues(now); a.out.gain.setValueAtTime(a.out.gain.value, now); a.out.gain.linearRampToValueAtTime(0, now + 2);
      setTimeout(() => { a.srcs.forEach(s => { try { s.stop(); } catch {} }); try { a.out.disconnect(); } catch {} }, 2200);
      return false;
    });
    for (const id of ids) {
      if (this.ambs.some(a => a.id === id)) continue;
      const out = c.createGain(); out.gain.value = 0; out.connect(this.ambBus!); out.gain.linearRampToValueAtTime(1, now + 2.5);
      this.ambs.push({ id, out, srcs: this.ambBed(id, out), nextEvt: now + 0.5 });
    }
  }
  private ambBed(id: AmbienceId, out: GainNode): AudioScheduledSourceNode[] {
    const c = this.ctx!; const srcs: AudioScheduledSourceNode[] = [];
    const bed = (type: BiquadFilterType, freq: number, q: number, gain: number, lfoRate = 0, lfoDepth = 0) => {
      const n = this.noiseSrc(true); const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
      const g = c.createGain(); g.gain.value = gain; n.connect(f); f.connect(g); g.connect(out); n.start(0, Math.random() * 1.5); srcs.push(n);
      if (lfoRate) { const l = c.createOscillator(); l.frequency.value = lfoRate; const lg = c.createGain(); lg.gain.value = lfoDepth; l.connect(lg); lg.connect(g.gain); l.start(); srcs.push(l); }
      return f;
    };
    switch (id) {
      case 'rain': bed('lowpass', 2800, 0.5, 0.2); bed('bandpass', 5200, 0.6, 0.05); break;
      case 'waves': bed('lowpass', 520, 0.6, 0.22, 0.085, 0.18); break;
      case 'wind': { const f = bed('bandpass', 520, 1.2, 0.1, 0.06, 0.07); const l = c.createOscillator(); l.frequency.value = 0.05; const lg = c.createGain(); lg.gain.value = 260; l.connect(lg); lg.connect(f.frequency); l.start(); srcs.push(l); break; }
      case 'fire': bed('lowpass', 700, 0.5, 0.08); break;
      case 'cafe': bed('bandpass', 420, 0.8, 0.07, 0.3, 0.03); break;
      case 'train': bed('lowpass', 160, 0.7, 0.22); break;
      case 'city': bed('lowpass', 320, 0.6, 0.06, 0.07, 0.025); break;
      case 'river': bed('bandpass', 1300, 0.45, 0.07, 0.6, 0.015); break;
      default: break;
    }
    return srcs;
  }
  private ambEvents(a: Amb, until: number) {
    const c = this.ctx!;
    while (a.nextEvt < until) {
      const t = a.nextEvt; const r = Math.random();
      switch (a.id) {
        case 'crickets': for (let i = 0; i < 3; i++) this.blip(a.out, t + i * 0.055, 4300 + r * 300, 0.025, 0.018, 'sine'); a.nextEvt += 0.7 + r * 1.1; break;
        case 'birds': { const n = 2 + Math.floor(r * 3); for (let i = 0; i < n; i++) this.chirp(a.out, t + i * 0.12, 2400 + Math.random() * 1500); a.nextEvt += 2.5 + r * 5; break; }
        case 'fire': this.burst(a.out, t, 2500, 0.03 + r * 0.06, 0.012); a.nextEvt += 0.05 + r * 0.45; break;
        case 'cafe': this.blip(a.out, t, 2400 + r * 800, 0.02, 0.4, 'sine'); a.nextEvt += 5 + r * 8; break;
        case 'train': this.burst(a.out, t, 700, 0.18, 0.05); this.burst(a.out, t + 0.16, 650, 0.16, 0.05); a.nextEvt += 1.25; break;
        case 'clock': this.burst(a.out, t, a.nextEvt % 2 < 1 ? 2600 : 1900, 0.05, 0.012); a.nextEvt += 1; break;
        case 'city': this.whoosh(a.out, t); a.nextEvt += 7 + r * 9; break;
        case 'rain': this.blip(a.out, t, 1800 + r * 2000, 0.012, 0.03, 'sine'); a.nextEvt += 0.08 + r * 0.25; break;
        default: a.nextEvt = until + 3600;
      }
      void c;
    }
  }
  private blip(dest: AudioNode, t: number, freq: number, vol: number, dur: number, type: OscillatorType = 'square') {
    const c = this.ctx!; const o = c.createOscillator(); o.type = type; o.frequency.value = freq; const g = c.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
  }
  private chirp(dest: AudioNode, t: number, f: number) {
    const c = this.ctx!; const o = c.createOscillator(); o.type = 'sine'; const g = c.createGain();
    o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.07);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.035, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + 0.1);
  }
  private burst(dest: AudioNode, t: number, freq: number, vol: number, dur: number) {
    const c = this.ctx!; const n = this.noiseSrc(); const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.5;
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.connect(f); f.connect(g); g.connect(dest); n.start(t, Math.random()); n.stop(t + dur + 0.02);
  }
  private whoosh(dest: AudioNode, t: number) {
    const c = this.ctx!; const n = this.noiseSrc(); const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 2;
    f.frequency.setValueAtTime(300, t); f.frequency.linearRampToValueAtTime(900, t + 1.2); f.frequency.linearRampToValueAtTime(250, t + 2.6);
    const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 1.2); g.gain.linearRampToValueAtTime(0, t + 2.6);
    n.connect(f); f.connect(g); g.connect(dest); n.start(t); n.stop(t + 2.7);
  }

  // ───── UI sounds ─────
  sfx(kind: 'click' | 'select' | 'back' | 'page' | 'chime' | 'sparkle' | 'type' | 'pop' | 'flower' | 'meow' | 'water' | 'place') {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const c = this.ctx, t = c.currentTime + 0.01, d = this.sfxBus!;
    const bellTo = (notes: number[], gap: number, vol = 0.5) => notes.forEach((n, i) => this.voice('bell', { out: d, rev: this.reverb!, del: d }, t + i * gap, n, vol, 0.6));
    switch (kind) {
      case 'click': this.blip(d, t, 740, 0.05, 0.05); break;
      case 'select': this.blip(d, t, 660, 0.05, 0.05); this.blip(d, t + 0.05, 990, 0.05, 0.07); break;
      case 'back': this.blip(d, t, 520, 0.045, 0.05); this.blip(d, t + 0.05, 390, 0.045, 0.07); break;
      case 'type': this.blip(d, t, 900 + Math.random() * 300, 0.012, 0.025); break;
      case 'place': this.blip(d, t, 330, 0.06, 0.06, 'triangle'); this.blip(d, t + 0.04, 495, 0.05, 0.06, 'triangle'); break;
      case 'page': { const n = this.noiseSrc(); const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(800, t); f.frequency.linearRampToValueAtTime(3500, t + 0.15);
        const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.08, t + 0.04); g.gain.linearRampToValueAtTime(0, t + 0.18);
        n.connect(f); f.connect(g); g.connect(d); n.start(t); n.stop(t + 0.2); break; }
      case 'chime': bellTo([76, 79, 84, 88], 0.09); break;
      case 'sparkle': bellTo([88, 91, 96, 100, 103], 0.05, 0.35); break;
      case 'flower': bellTo([79, 84, 91], 0.12, 0.45); break;
      case 'pop': { const o = c.createOscillator(); o.type = 'sine'; const g = c.createGain(); o.frequency.setValueAtTime(500, t); o.frequency.exponentialRampToValueAtTime(1300, t + 0.08);
        g.gain.setValueAtTime(0.1, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12); o.connect(g); g.connect(d); o.start(t); o.stop(t + 0.13); break; }
      case 'meow': { const o = c.createOscillator(); o.type = 'triangle'; const g = c.createGain(); const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1200; f.Q.value = 1;
        o.frequency.setValueAtTime(560, t); o.frequency.linearRampToValueAtTime(880, t + 0.12); o.frequency.linearRampToValueAtTime(520, t + 0.38);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.12, t + 0.05); g.gain.linearRampToValueAtTime(0, t + 0.4);
        o.connect(f); f.connect(g); g.connect(d); o.start(t); o.stop(t + 0.42); break; }
      case 'water': for (let i = 0; i < 5; i++) this.blip(d, t + i * 0.06, 1200 + Math.random() * 900, 0.03, 0.05, 'sine'); break;
    }
  }
}

export const audio = new AudioManager();
