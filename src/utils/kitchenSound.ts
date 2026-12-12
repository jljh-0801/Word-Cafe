// Web Audio API Synthesizer for Word Café Physical Kitchen

class KitchenSoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private sizzleGain: GainNode | null = null;
  private sizzleActive = false;
  private bgmTimer: number | null = null;
  private isBgmPlaying = false;
  private bgmStep = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopSizzle();
      this.stopMusic();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private ensureSizzleLoop() {
    const ctx = this.ensureContext();
    if (!ctx || this.sizzleGain) return;

    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.35;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 3400;
    filter.Q.value = 0.8;

    const gain = ctx.createGain();
    gain.gain.value = 0;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();

    this.sizzleGain = gain;
  }

  public updateSizzle(active: boolean) {
    if (this.muted) active = false;
    if (active === this.sizzleActive) return;
    this.sizzleActive = active;

    const ctx = this.ensureContext();
    if (!ctx) return;
    if (active && !this.sizzleGain) {
      this.ensureSizzleLoop();
    }
    if (this.sizzleGain) {
      this.sizzleGain.gain.setTargetAtTime(active ? 0.042 : 0, ctx.currentTime, 0.08);
    }
  }

  public stopSizzle() {
    this.sizzleActive = false;
    if (this.sizzleGain && this.ctx) {
      this.sizzleGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
    }
  }

  public playGrillDing() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1560, now);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.34);
  }

  public playToasterPop() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.09);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playBurnAlarm() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.14].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(740, now + offset);
      gain.gain.setValueAtTime(0.055, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.12);
    });
  }

  public playPour() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 6; i++) {
      const t = now + i * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(360 + i * 65 + Math.random() * 35, t);
      osc.frequency.exponentialRampToValueAtTime(520 + i * 70, t + 0.06);
      gain.gain.setValueAtTime(0.065, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.08);
    }
  }

  public playPlateClink() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1040, now);
    osc.frequency.exponentialRampToValueAtTime(1480, now + 0.06);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playChaChing() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [1046.5, 1318.5, 1567.98, 2093];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      gain.gain.setValueAtTime(0.12, now + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.35);
    });
  }

  public playWrong() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [240, 185].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + i * 0.14);
      gain.gain.setValueAtTime(0.075, now + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.14);
      osc.stop(now + i * 0.14 + 0.16);
    });
  }

  public playTrash() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(70, now + 0.14);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playVoiceBlip(customerId: string) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const baseFreq =
      customerId === 'dr_faridah'
        ? 300
        : customerId === 'daniel'
          ? 250
          : customerId === 'hana'
            ? 430
            : customerId === 'priya'
              ? 390
              : 350;
    for (let i = 0; i < 4; i++) {
      const t = now + i * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const pitch = baseFreq * (0.9 + Math.random() * 0.28);
      osc.frequency.setValueAtTime(pitch, t);
      osc.frequency.exponentialRampToValueAtTime(
        pitch * (i % 2 === 0 ? 1.15 : 0.88),
        t + 0.05
      );
      gain.gain.setValueAtTime(0.065, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.06);
    }
  }

  public startMusic() {
    if (this.muted || this.isBgmPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.isBgmPlaying = true;
    this.bgmStep = 0;
    const chords = [
      [261.63, 329.63, 392.0],
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
    ];
    const melody = [523.25, 659.25, 587.33, 523.25, 440.0, 523.25, 392.0, 440.0];
    const tick = () => {
      if (!this.isBgmPlaying || this.muted) return;
      const audioCtx = this.ensureContext();
      if (!audioCtx) return;
      const now = audioCtx.currentTime;
      const bar = Math.floor(this.bgmStep / 4) % chords.length;
      const beat = this.bgmStep % 4;
      const chord = chords[bar];

      if (beat === 0 || beat === 2) {
        const bassOsc = audioCtx.createOscillator();
        const bassGain = audioCtx.createGain();
        bassOsc.type = 'triangle';
        bassOsc.frequency.setValueAtTime(chord[0] * (beat === 0 ? 0.5 : 0.75), now);
        bassGain.gain.setValueAtTime(0.036, now);
        bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        bassOsc.connect(bassGain);
        bassGain.connect(audioCtx.destination);
        bassOsc.start(now);
        bassOsc.stop(now + 0.25);
      }

      if (beat === 1 || beat === 3) {
        chord.forEach((freq, idx) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.015);
          gain.gain.setValueAtTime(0.015, now + idx * 0.015);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.015 + 0.16);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now + idx * 0.015);
          osc.stop(now + idx * 0.015 + 0.18);
        });
      }

      if (this.bgmStep % 2 === 0) {
        const note = melody[(this.bgmStep / 2) % melody.length];
        const mOsc = audioCtx.createOscillator();
        const mGain = audioCtx.createGain();
        mOsc.type = 'sine';
        mOsc.frequency.setValueAtTime(note, now);
        mGain.gain.setValueAtTime(0.016, now);
        mGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        mOsc.connect(mGain);
        mGain.connect(audioCtx.destination);
        mOsc.start(now);
        mOsc.stop(now + 0.24);
      }

      this.bgmStep++;
    };
    this.bgmTimer = window.setInterval(tick, 290);
  }

  public stopMusic() {
    this.isBgmPlaying = false;
    if (this.bgmTimer !== null) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}

export const kitchenSound = new KitchenSoundEngine();
