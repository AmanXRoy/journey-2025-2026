/**
 * Procedural Web Audio API synthesizer for magical book & parchment sound effects.
 * No external audio files required; unlocks cleanly on first user interaction.
 */
class MagicalSoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.noiseBuffer = null;

    // Ambient music-box / soft felt-piano state
    this.musicPlaying = false;
    this.musicTimer = null;
    this.musicStep = 0;
    this.musicMasterGain = null;
  }

  _ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (!this.noiseBuffer) {
      // 1.5 seconds of white noise buffer reused for paper & air whooshes
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 1.5);
      this.noiseBuffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = muted;
    return this.muted;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.musicMasterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.musicMasterGain.gain.cancelScheduledValues(now);
      this.musicMasterGain.gain.setTargetAtTime(this.muted ? 0 : 0.35, now, 0.25);
    }
    return this.muted;
  }

  /**
   * Starts a soft, dreamy ambient music-box & felt-piano progression when the book opens.
   */
  startAmbientMusic() {
    const ctx = this._ensureContext();
    if (!ctx || this.musicPlaying) return;
    this.musicPlaying = true;

    if (!this.musicMasterGain) {
      this.musicMasterGain = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1850;
      this.musicMasterGain.connect(lp);
      lp.connect(ctx.destination);
    }

    const now = ctx.currentTime;
    this.musicMasterGain.gain.cancelScheduledValues(now);
    this.musicMasterGain.gain.setValueAtTime(0.001, now);
    this.musicMasterGain.gain.linearRampToValueAtTime(this.muted ? 0 : 0.35, now + 1.8);

    // Gentle Dmaj7 -> Bm7 -> Gmaj7 -> A6 progression (in Hz)
    const chords = [
      { bass: 146.83, notes: [293.66, 440.0, 554.37, 659.25, 880.0] },   // Dmaj7
      { bass: 123.47, notes: [246.94, 369.99, 440.0, 587.33, 739.99] },  // Bm7
      { bass: 98.0, notes: [196.0, 293.66, 369.99, 493.88, 739.99] },    // Gmaj7
      { bass: 110.0, notes: [220.0, 329.63, 440.0, 554.37, 659.25] },    // A6
    ];

    const scheduleStep = () => {
      if (!this.musicPlaying || !this.ctx) return;
      const t = this.ctx.currentTime;
      const barIdx = Math.floor(this.musicStep / 4) % chords.length;
      const beatIdx = this.musicStep % 4;
      const chord = chords[barIdx];

      if (beatIdx === 0) {
        // Warm soft bass pad note on beat 1
        this._playPianoNote(this.ctx, chord.bass, t, 3.8, 0.09);
        this._playPianoNote(this.ctx, chord.notes[0], t + 0.08, 3.2, 0.055);
      }

      // Delicate music-box melody note each beat
      const noteOrder = [1, 2, 4, 3];
      const freq = chord.notes[noteOrder[beatIdx]];
      this._playMusicBoxNote(this.ctx, freq, t + 0.05, 2.4, 0.042);

      this.musicStep++;
      this.musicTimer = setTimeout(scheduleStep, 950);
    };

    scheduleStep();
  }

  /**
   * Fades out the ambient melody gently when the book closes.
   */
  stopAmbientMusic() {
    this.musicPlaying = false;
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.musicMasterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.musicMasterGain.gain.cancelScheduledValues(now);
      this.musicMasterGain.gain.setTargetAtTime(0.0001, now, 0.45);
    }
  }

  _playPianoNote(ctx, freq, startTime, duration, peakGain) {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.musicMasterGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  _playMusicBoxNote(ctx, freq, startTime, duration, peakGain) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.musicMasterGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  /**
   * Ethereal rising chime + soft air swell when opening the book.
   */
  playBookOpen() {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1. Soft mystical air whoosh
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(280, now);
    filter.frequency.exponentialRampToValueAtTime(1100, now + 0.45);
    filter.Q.value = 1.4;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.001, now);
    noiseGain.gain.linearRampToValueAtTime(0.08, now + 0.14);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.8);

    // 2. Shimmering celesta/harp arpeggio (D major 9th)
    const notes = [293.66, 440.0, 554.37, 659.25, 880.0, 1174.66];
    notes.forEach((freq, idx) => {
      const start = now + 0.04 + idx * 0.065;
      this._playBellTone(ctx, freq, start, 1.45, 0.055 - idx * 0.004);
    });
  }

  /**
   * Grounded leather thump + soft descending chime when closing the book.
   */
  playBookClose() {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1. Soft leather thud
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(125, now + 0.22);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.42);

    const thudGain = ctx.createGain();
    thudGain.gain.setValueAtTime(0.001, now + 0.2);
    thudGain.gain.linearRampToValueAtTime(0.16, now + 0.23);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

    osc.connect(thudGain);
    thudGain.connect(ctx.destination);
    osc.start(now + 0.2);
    osc.stop(now + 0.5);

    // 2. Soft descending chime
    this._playBellTone(ctx, 587.33, now, 0.65, 0.035);
    this._playBellTone(ctx, 440.0, now + 0.09, 0.8, 0.03);
  }

  /**
   * Crisp parchment rustle + subtle magical sparkle when turning a page.
   */
  playPageTurn(spreadIndex = 0) {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1. Paper rustle (dual-envelope filtered noise)
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(2600, now + 0.18);
    filter.frequency.exponentialRampToValueAtTime(950, now + 0.45);
    filter.Q.value = 1.1;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.095, now + 0.08);
    gain.gain.linearRampToValueAtTime(0.035, now + 0.22);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.34);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.55);

    // 2. Subtle magical sparkle note (pentatonic scale)
    const scale = [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66];
    const baseNote = scale[((spreadIndex % scale.length) + scale.length) % scale.length];
    this._playBellTone(ctx, baseNote, now + 0.06, 0.85, 0.028);
    this._playBellTone(ctx, baseNote * 1.5, now + 0.15, 0.75, 0.016);
  }

  /**
   * Radiant ascending golden chime when reaching the final page (13 / 13).
   */
  playFinaleChime() {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [440.0, 554.37, 659.25, 880.0, 1108.73, 1318.51, 1760.0];
    notes.forEach((freq, idx) => {
      this._playBellTone(ctx, freq, now + 0.05 + idx * 0.09, 2.2, 0.048 - idx * 0.004);
    });
  }

  /**
   * Crisp 3-note sparkle chime when unlocking a memory quiz page.
   */
  playUnlockChime() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [659.25, 880.0, 1318.51].forEach((freq, idx) => {
      this._playBellTone(ctx, freq, now + idx * 0.075, 1.1, 0.045);
    });
  }

  _playBellTone(ctx, freq, startTime, duration, peakGain) {
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    osc.type = 'sine';
    overtone.type = 'triangle';

    osc.frequency.setValueAtTime(freq, startTime);
    overtone.frequency.setValueAtTime(freq * 2, startTime);

    const mainGain = ctx.createGain();
    mainGain.gain.setValueAtTime(0.0001, startTime);
    mainGain.gain.linearRampToValueAtTime(peakGain, startTime + 0.015);
    mainGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    const overGain = ctx.createGain();
    overGain.gain.setValueAtTime(0.0001, startTime);
    overGain.gain.linearRampToValueAtTime(peakGain * 0.28, startTime + 0.01);
    overGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.55);

    osc.connect(mainGain);
    overtone.connect(overGain);
    mainGain.connect(ctx.destination);
    overGain.connect(ctx.destination);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + duration + 0.02);
    overtone.stop(startTime + duration + 0.02);
  }
}

export const soundEngine = new MagicalSoundEngine();
