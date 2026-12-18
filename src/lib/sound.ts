/**
 * Lightweight Web Audio API synthesizer for warm music-box birthday notes
 * and tactile UI effects (zero external MP3 dependencies).
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private melodyTimer: number | null = null;
  private melodyGain: GainNode | null = null;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public setMuted(m: boolean) {
    this.muted = m;
    if (m) this.stopMelody();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public playTone(
    freq: number,
    duration = 0.28,
    volume = 0.08,
    type: OscillatorType = 'sine',
    delay = 0,
    destination?: AudioNode,
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(destination || ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playSparkle() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.playTone(n, 0.35, 0.06, 'triangle', i * 0.065));
  }

  public playPop() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.09);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
    this.playTone(880, 0.18, 0.04, 'triangle', 0.03);
  }

  public playBlow() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bufferSize = Math.floor(ctx.sampleRate * 0.35);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 650;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.09, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  }

  public playKnock() {
    this.playTone(155, 0.1, 0.16, 'triangle', 0);
    this.playTone(110, 0.08, 0.1, 'sine', 0.02);
  }

  private playLoop(melody: Array<[number, number]>, type: OscillatorType, volume: number) {
    this.stopMelody();
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(1, ctx.currentTime);
    bus.connect(ctx.destination);
    this.melodyGain = bus;

    let offset = 0;
    const playPass = () => {
      if (this.melodyGain !== bus || this.muted) return;
      offset = 0;
      melody.forEach(([freq, dur]) => {
        if (freq > 0) {
          this.playTone(freq, dur + 0.2, volume, type, offset, bus);
        }
        offset += dur + 0.04;
      });
    };
    playPass();
    this.melodyTimer = window.setInterval(() => {
      if (!this.muted) playPass();
    }, Math.ceil((offset + 2.2) * 1000));
  }

  public playBirthdayChime() {
    const melody: Array<[number, number]> = [
      [392.0, 0.25], [392.0, 0.18], [440.0, 0.38], [392.0, 0.38], [523.25, 0.38], [493.88, 0.65],
      [392.0, 0.25], [392.0, 0.18], [440.0, 0.38], [392.0, 0.38], [587.33, 0.38], [523.25, 0.65],
      [392.0, 0.25], [392.0, 0.18], [783.99, 0.38], [659.25, 0.38], [523.25, 0.38], [493.88, 0.38], [440.0, 0.55],
      [698.46, 0.25], [698.46, 0.18], [659.25, 0.38], [523.25, 0.38], [587.33, 0.38], [523.25, 0.8],
    ];
    this.playLoop(melody, 'triangle', 0.045);
  }

  public playLullaby() {
    const melody: Array<[number, number]> = [
      [329.63, 0.42], [392.0, 0.42], [523.25, 0.72], [493.88, 0.42], [392.0, 0.62],
      [349.23, 0.42], [440.0, 0.42], [523.25, 0.72], [440.0, 0.42], [329.63, 0.62],
      [293.66, 0.42], [392.0, 0.42], [493.88, 0.72], [587.33, 0.52], [523.25, 0.9],
    ];
    this.playLoop(melody, 'sine', 0.05);
  }

  public playWarmChime() {
    const melody: Array<[number, number]> = [
      [261.63, 0.32], [329.63, 0.32], [392.0, 0.32], [493.88, 0.55],
      [220.0, 0.32], [261.63, 0.32], [329.63, 0.32], [392.0, 0.55],
      [174.61, 0.32], [261.63, 0.32], [349.23, 0.32], [440.0, 0.55],
      [196.0, 0.32], [293.66, 0.32], [392.0, 0.32], [493.88, 0.65],
    ];
    this.playLoop(melody, 'triangle', 0.04);
  }

  public playPreset(mode: 'musicbox' | 'lullaby' | 'warm') {
    if (mode === 'lullaby') this.playLullaby();
    else if (mode === 'warm') this.playWarmChime();
    else this.playBirthdayChime();
  }

  public stopMelody() {
    if (this.melodyTimer !== null) {
      window.clearInterval(this.melodyTimer);
      this.melodyTimer = null;
    }
    if (this.melodyGain) {
      try {
        const bus = this.melodyGain;
        if (this.ctx) {
          bus.gain.cancelScheduledValues(this.ctx.currentTime);
          bus.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.03);
          window.setTimeout(() => {
            try {
              bus.disconnect();
            } catch {
              // ignore
            }
          }, 180);
        } else {
          bus.disconnect();
        }
      } catch {
        // ignore
      }
      this.melodyGain = null;
    }
  }
}

export const sound = new SoundEngine();
