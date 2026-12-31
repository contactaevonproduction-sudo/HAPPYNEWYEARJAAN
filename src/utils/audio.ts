// Soulful Hindi Romantic Love Song Audio Engine
// Built-in: Original Hindi romantic ballad in Raag Pahadi / D Major mood
//   - Expressive Bansuri (bamboo flute) lead with meend (pitch glides) & vibrato
//   - Plucked santoor / acoustic guitar ballad arpeggios (Dmaj7 -> Bm7 -> Gmaj7 -> Aadd9)
//   - Soft warm strings pad + gentle slow dholak/heartbeat warmth
//   - Real Mukhda -> Antara song structure
// Also supports playing any user-selected Hindi song audio file (MP3/M4A/WAV/OGG).

type NoteEvent = {
  freq: number;
  beat: number;
  dur: number;
  slideFrom?: number; // meend (smooth pitch glide from previous note)
  vel?: number;
};

class RomanticAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;
  private loopTimer: number | null = null;
  private isPlaying = false;
  private isMuted = false;
  private barIndex = 0;

  // Optional custom user audio file
  private audioEl: HTMLAudioElement | null = null;
  private customUrl: string | null = null;
  private customTitle: string | null = null;
  private listeners = new Set<() => void>();

  // Tempo: ~72 BPM slow soulful Hindi romantic ballad (1 beat = 0.833s, 4 beats/bar = 3.333s)
  private readonly beatSec = 0.82;

  // Chord progression: Dmaj7 -> Bm7 -> Gmaj7 -> Aadd9 (timeless Bollywood ballad feel)
  private readonly chords: number[][] = [
    [146.83, 220.0, 277.18, 369.99], // Dmaj7 (D3, A3, C#4, F#4)
    [123.47, 185.0, 220.0, 293.66],  // Bm7   (B2, F#3, A3, D4)
    [98.0, 146.83, 246.94, 369.99],  // Gmaj7 (G2, D3, B3, F#4)
    [110.0, 164.81, 246.94, 329.63], // Aadd9 (A2, E3, B3, E4)
  ];

  // Expressive Hindi love song melody (8 bars: Mukhda bars 0-3, Antara bars 4-7)
  // Frequencies in D Major / Raag Pahadi (D4=293.66, E4=329.63, F#4=369.99, G4=392.00,
  // A4=440.00, B4=493.88, C#5=554.37, D5=587.33, E5=659.25, F#5=739.99, G5=783.99, A5=880.00)
  private readonly songBars: NoteEvent[][] = [
    // Bar 0 — Mukhda line 1 (soft yearning opening)
    [
      { freq: 587.33, beat: 0.0, dur: 1.4, slideFrom: 554.37, vel: 0.14 },
      { freq: 554.37, beat: 1.5, dur: 0.9, slideFrom: 587.33, vel: 0.12 },
      { freq: 440.0, beat: 2.5, dur: 1.4, slideFrom: 493.88, vel: 0.13 },
    ],
    // Bar 1 — Mukhda answer
    [
      { freq: 493.88, beat: 0.0, dur: 1.1, slideFrom: 440.0, vel: 0.13 },
      { freq: 587.33, beat: 1.25, dur: 1.15, slideFrom: 493.88, vel: 0.14 },
      { freq: 554.37, beat: 2.5, dur: 1.35, slideFrom: 587.33, vel: 0.12 },
    ],
    // Bar 2 — Mukhda soaring emotion
    [
      { freq: 659.25, beat: 0.0, dur: 1.1, slideFrom: 587.33, vel: 0.15 },
      { freq: 739.99, beat: 1.2, dur: 1.3, slideFrom: 659.25, vel: 0.15 },
      { freq: 587.33, beat: 2.6, dur: 1.25, slideFrom: 659.25, vel: 0.13 },
    ],
    // Bar 3 — Mukhda tender landing
    [
      { freq: 554.37, beat: 0.0, dur: 1.2, slideFrom: 587.33, vel: 0.13 },
      { freq: 493.88, beat: 1.3, dur: 0.85, vel: 0.11 },
      { freq: 440.0, beat: 2.25, dur: 1.65, slideFrom: 493.88, vel: 0.12 },
    ],
    // Bar 4 — Antara rise (deep romantic lift)
    [
      { freq: 739.99, beat: 0.0, dur: 1.35, slideFrom: 659.25, vel: 0.16 },
      { freq: 880.0, beat: 1.5, dur: 1.0, slideFrom: 739.99, vel: 0.15 },
      { freq: 783.99, beat: 2.6, dur: 1.25, slideFrom: 880.0, vel: 0.14 },
    ],
    // Bar 5 — Antara sigh
    [
      { freq: 739.99, beat: 0.0, dur: 1.1, slideFrom: 783.99, vel: 0.14 },
      { freq: 587.33, beat: 1.25, dur: 1.2, slideFrom: 659.25, vel: 0.14 },
      { freq: 659.25, beat: 2.6, dur: 1.2, slideFrom: 587.33, vel: 0.13 },
    ],
    // Bar 6 — Antara emotional peak
    [
      { freq: 783.99, beat: 0.0, dur: 1.1, slideFrom: 739.99, vel: 0.15 },
      { freq: 739.99, beat: 1.2, dur: 0.9, slideFrom: 783.99, vel: 0.14 },
      { freq: 659.25, beat: 2.2, dur: 0.9, slideFrom: 739.99, vel: 0.13 },
      { freq: 587.33, beat: 3.1, dur: 0.85, slideFrom: 659.25, vel: 0.12 },
    ],
    // Bar 7 — Gentle resolution back to Mukhda
    [
      { freq: 554.37, beat: 0.0, dur: 1.2, slideFrom: 587.33, vel: 0.13 },
      { freq: 440.0, beat: 1.4, dur: 1.1, slideFrom: 493.88, vel: 0.12 },
      { freq: 493.88, beat: 2.65, dur: 0.55, vel: 0.11 },
      { freq: 554.37, beat: 3.25, dur: 0.65, vel: 0.11 },
    ],
  ];

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit() {
    this.listeners.forEach((fn) => fn());
  }

  public getTrackInfo() {
    return {
      title: this.customTitle ?? 'Raag Pahadi — Hindi Love Ballad',
      isCustom: Boolean(this.customUrl),
      isMuted: this.isMuted,
      isPlaying: this.isPlaying,
    };
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

      // Warm spacious hall echo for flute & santoor
      this.delayNode = this.ctx.createDelay(1.2);
      this.delayNode.delayTime.setValueAtTime(0.38, this.ctx.currentTime);
      this.delayFeedback = this.ctx.createGain();
      this.delayFeedback.gain.setValueAtTime(0.32, this.ctx.currentTime);

      const lowpass = this.ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(2400, this.ctx.currentTime);

      this.masterGain.connect(this.ctx.destination);
      this.masterGain.connect(this.delayNode);
      this.delayNode.connect(lowpass);
      lowpass.connect(this.delayFeedback);
      this.delayFeedback.connect(this.delayNode);
      lowpass.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  // Expressive bamboo flute (Bansuri) with breathy softness, vibrato & meend glide
  private playBansuriNote(ev: NoteEvent) {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;

    const start = ctx.currentTime + ev.beat * this.beatSec;
    const duration = ev.dur * this.beatSec;
    const vel = ev.vel ?? 0.13;

    // Core flute oscillator
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    osc.type = 'sine';
    harmonic.type = 'triangle';

    // Vibrato LFO for authentic vocal/flute expressiveness
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(5.1, start);
    lfoGain.gain.setValueAtTime(0.01, start);
    lfoGain.gain.linearRampToValueAtTime(ev.freq * 0.0085, start + Math.min(0.45, duration * 0.5));
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    // Smooth pitch slide (meend)
    if (ev.slideFrom) {
      osc.frequency.setValueAtTime(ev.slideFrom, start);
      osc.frequency.exponentialRampToValueAtTime(ev.freq, start + 0.16);
      harmonic.frequency.setValueAtTime(ev.slideFrom * 2, start);
      harmonic.frequency.exponentialRampToValueAtTime(ev.freq * 2, start + 0.16);
    } else {
      osc.frequency.setValueAtTime(ev.freq, start);
      harmonic.frequency.setValueAtTime(ev.freq * 2, start);
    }

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1750, start);
    filter.Q.setValueAtTime(1.1, start);

    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(0.11, start);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(vel, start + 0.14);
    gain.gain.setValueAtTime(vel * 0.88, start + Math.max(0.18, duration * 0.65));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration + 0.45);

    osc.connect(filter);
    harmonic.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(gain);
    gain.connect(master);

    osc.start(start);
    harmonic.start(start);
    lfo.start(start);
    const end = start + duration + 0.5;
    osc.stop(end);
    harmonic.stop(end);
    lfo.stop(end);
  }

  // Soft warm pad chord under the flute
  private playPadChord(freqs: number[], durationSec: number) {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    const now = ctx.currentTime;

    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, now);

      const targetVol = i === 0 ? 0.05 : 0.018;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(targetVol, now + 0.9);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.6);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + durationSec + 0.7);
    });
  }

  // Delicate acoustic guitar / santoor pluck arpeggio
  private playPluck(freq: number, beatOffset: number, velocity = 0.048) {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    const start = ctx.currentTime + beatOffset * this.beatSec;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1900, start);
    filter.frequency.exponentialRampToValueAtTime(480, start + 1.1);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(velocity, start + 0.016);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.5);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(master);

    osc.start(start);
    osc.stop(start + 1.6);
  }

  // Soft warm ballad heartbeat / low dholak pulse
  private playSoftPulse(beatOffset: number, strength = 0.095) {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;
    const start = ctx.currentTime + beatOffset * this.beatSec;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(98, start);
    osc.frequency.exponentialRampToValueAtTime(52, start + 0.16);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(strength, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);

    osc.connect(gain);
    gain.connect(master);
    osc.start(start);
    osc.stop(start + 0.3);
  }

  private stopSynthLoop() {
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }

  private startSynthLoop() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    this.stopSynthLoop();

    const target = this.isMuted ? 0.0001 : 0.72;
    this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
    this.masterGain.gain.linearRampToValueAtTime(target, ctx.currentTime + 1.0);

    const barDurationMs = this.beatSec * 4 * 1000;

    const tickBar = () => {
      if (!this.isPlaying || this.customUrl || !this.ctx) return;

      const chord = this.chords[this.barIndex % this.chords.length];
      const melodyBar = this.songBars[this.barIndex % this.songBars.length];

      // 1. Warm strings pad
      this.playPadChord(chord, this.beatSec * 4);

      // 2. Soft ballad acoustic guitar / santoor pattern
      this.playPluck(chord[0] * 2, 0.0, 0.046);
      this.playPluck(chord[1] * 2, 0.5, 0.036);
      this.playPluck(chord[2], 1.0, 0.04);
      this.playPluck(chord[3], 1.5, 0.036);
      this.playPluck(chord[1] * 2, 2.0, 0.042);
      this.playPluck(chord[2], 2.5, 0.035);
      this.playPluck(chord[3], 3.0, 0.038);
      this.playPluck(chord[1] * 2, 3.5, 0.03);

      // 3. Soft low dholak / heartbeat pulse
      this.playSoftPulse(0.0, 0.09);
      this.playSoftPulse(2.0, 0.06);
      this.playSoftPulse(2.5, 0.045);

      // 4. Expressive Hindi love song flute melody
      melodyBar.forEach((ev) => this.playBansuriNote(ev));

      this.barIndex = (this.barIndex + 1) % this.songBars.length;
    };

    tickBar();
    this.loopTimer = window.setInterval(tickBar, barDurationMs);
  }

  public start() {
    this.isPlaying = true;
    if (this.customUrl && this.audioEl) {
      this.audioEl.muted = this.isMuted;
      void this.audioEl.play().catch(() => {});
    } else {
      this.startSynthLoop();
    }
    this.emit();
  }

  public restart() {
    if (this.customUrl && this.audioEl) {
      this.audioEl.currentTime = 0;
      this.audioEl.muted = this.isMuted;
      void this.audioEl.play().catch(() => {});
    } else {
      this.barIndex = 0;
      this.isPlaying = true;
      this.startSynthLoop();
    }
    this.emit();
  }

  public loadCustomSong(file: File) {
    // Clean up previous custom song URL
    if (this.customUrl) {
      URL.revokeObjectURL(this.customUrl);
      this.customUrl = null;
    }
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl = null;
    }

    // Stop built-in flute ballad
    this.stopSynthLoop();
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.15);
    }

    const url = URL.createObjectURL(file);
    const audio = new Audio(url);
    audio.loop = true;
    audio.volume = 0.72;
    audio.muted = this.isMuted;
    this.customUrl = url;
    this.customTitle = file.name.replace(/\.[^/.]+$/, '');
    this.audioEl = audio;
    this.isPlaying = true;
    this.isMuted = false;
    void audio.play().catch(() => {});
    this.emit();
  }

  public useBuiltInSong() {
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl = null;
    }
    if (this.customUrl) {
      URL.revokeObjectURL(this.customUrl);
      this.customUrl = null;
    }
    this.customTitle = null;
    this.barIndex = 0;
    this.isPlaying = true;
    this.startSynthLoop();
    this.emit();
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;

    if (this.customUrl && this.audioEl) {
      this.audioEl.muted = this.isMuted;
      if (!this.isMuted && this.audioEl.paused) {
        void this.audioEl.play().catch(() => {});
      }
      this.emit();
      return this.isMuted;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) {
      this.emit();
      return this.isMuted;
    }

    if (!this.isPlaying && !this.isMuted) {
      this.start();
      return this.isMuted;
    }

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(this.isMuted ? 0.0001 : 0.72, now, 0.18);
    this.emit();
    return this.isMuted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public playChime(type: 'reveal' | 'letter' | 'spark' | 'finale' = 'spark') {
    if (this.isMuted) return;
    // Avoid overlapping bright synth chimes loudly when a custom MP3 song is playing
    if (this.customUrl && type === 'spark') return;

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    if (type === 'reveal') {
      [587.33, 739.99, 880.0, 1174.66].forEach((n, i) =>
        this.playPluck(n, i * 0.14, 0.055)
      );
    } else if (type === 'letter') {
      [440.0, 587.33, 739.99].forEach((n, i) =>
        this.playPluck(n, i * 0.18, 0.048)
      );
    } else if (type === 'finale') {
      [369.99, 440.0, 587.33, 739.99, 880.0, 1174.66].forEach((n, i) =>
        this.playPluck(n, i * 0.11, 0.06)
      );
    } else {
      const pool = [587.33, 739.99, 880.0, 987.77];
      this.playPluck(pool[Math.floor(Math.random() * pool.length)], 0, 0.04);
    }
  }

  public stop() {
    this.isPlaying = false;
    this.stopSynthLoop();
    if (this.audioEl) {
      this.audioEl.pause();
    }
    this.emit();
  }
}

export const romanticAudio = new RomanticAudioEngine();
