/**
 * Procedural Web Audio 8-bit chiptune synthesizer.
 * Zero external audio assets — tiny footprint, instant playback.
 */
class RetroAudio {
  private ctx: AudioContext | null = null;
  private isMuted: () => boolean = () => true;

  bindMuteGetter(getter: () => boolean) {
    this.isMuted = getter;
  }

  private ensureContext(): AudioContext | null {
    if (this.isMuted()) return null;
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = "square",
    volume = 0.05,
    delay = 0,
    slideTo?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  step() {
    this.tone(130 + Math.random() * 25, 0.035, "triangle", 0.025);
  }

  click() {
    this.tone(520, 0.05, "square", 0.035, 0, 740);
  }

  interact() {
    this.tone(523.25, 0.08, "square", 0.04, 0);
    this.tone(659.25, 0.1, "square", 0.04, 0.06);
  }

  discover() {
    this.tone(523.25, 0.09, "square", 0.04, 0);
    this.tone(659.25, 0.09, "square", 0.04, 0.08);
    this.tone(783.99, 0.09, "square", 0.04, 0.16);
    this.tone(1046.5, 0.22, "triangle", 0.055, 0.24);
  }

  warp() {
    this.tone(240, 0.22, "sawtooth", 0.035, 0, 960);
    this.tone(660, 0.12, "triangle", 0.04, 0.15, 1180);
  }

  bugZap() {
    this.tone(720, 0.06, "sawtooth", 0.045, 0, 180);
    this.tone(980, 0.1, "square", 0.035, 0.05, 1320);
  }

  chai() {
    this.tone(392, 0.08, "triangle", 0.05, 0);
    this.tone(493.88, 0.08, "triangle", 0.05, 0.08);
    this.tone(587.33, 0.08, "triangle", 0.05, 0.16);
    this.tone(783.99, 0.18, "triangle", 0.06, 0.24);
  }

  npcBlip() {
    this.tone(420 + Math.random() * 140, 0.045, "square", 0.025);
  }

  meow() {
    // Soft playful cat meow (rise then gentle downward purr slide!)
    this.tone(520, 0.09, "triangle", 0.05, 0, 760);
    this.tone(760, 0.16, "triangle", 0.048, 0.08, 430);
  }
}

export const retroAudio = new RetroAudio();
