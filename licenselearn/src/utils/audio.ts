import { SoundSettings } from '../types';

class AudioEngine {
  private ctx: AudioContext | null = null;
  private settings: SoundSettings = { muted: false, volume: 0.55 };

  public setSettings(settings: SoundSettings) {
    this.settings = settings;
  }

  private getContext(): AudioContext | null {
    if (this.settings.muted || this.settings.volume <= 0) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    delay = 0,
    gainScale = 0.25
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const peak = Math.max(0.001, this.settings.volume * gainScale);

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private vibrate(pattern: number | number[]) {
    if (this.settings.muted) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore unsupported vibration errors gracefully.
      }
    }
  }

  public click() {
    this.playTone(540, 0.045, 'triangle', 0, 0.14);
  }

  public correct() {
    this.playTone(523.25, 0.11, 'sine', 0, 0.22); // C5
    this.playTone(659.25, 0.16, 'sine', 0.08, 0.24); // E5
    this.vibrate(25);
  }

  public incorrect() {
    this.playTone(260, 0.14, 'sawtooth', 0, 0.1);
    this.playTone(196, 0.2, 'sawtooth', 0.11, 0.1);
    this.vibrate([35, 35, 35]);
  }

  public unsafeAlert() {
    this.playTone(310, 0.12, 'square', 0, 0.1);
    this.playTone(220, 0.16, 'square', 0.12, 0.1);
    this.playTone(170, 0.22, 'sawtooth', 0.24, 0.1);
    this.vibrate([80, 40, 120]);
  }

  public tick() {
    this.playTone(880, 0.04, 'sine', 0, 0.09);
  }

  public levelComplete() {
    this.playTone(523.25, 0.14, 'triangle', 0, 0.25);
    this.playTone(659.25, 0.14, 'triangle', 0.11, 0.25);
    this.playTone(783.99, 0.14, 'triangle', 0.22, 0.26);
    this.playTone(1046.5, 0.35, 'sine', 0.33, 0.28);
  }

  public achievementUnlock() {
    this.playTone(587.33, 0.12, 'sine', 0, 0.22);
    this.playTone(739.99, 0.12, 'sine', 0.09, 0.22);
    this.playTone(880, 0.12, 'sine', 0.18, 0.24);
    this.playTone(1174.66, 0.36, 'triangle', 0.27, 0.26);
  }
}

export const audio = new AudioEngine();
