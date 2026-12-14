// 童年守護者：消失的五把鑰匙 — 溫和紙雕校園風格音效系統（Web Audio API）
(function (global) {
  'use strict';

  class SoundManager {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;
        try {
          this.ctx = new AudioCtx();
        } catch (e) {
          return null;
        }
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    toggle() {
      this.muted = !this.muted;
      if (!this.muted) {
        this.ensureContext();
        this.playClick();
      }
      return this.muted;
    }

    isMuted() {
      return this.muted;
    }

    playTone(freq, duration = 0.14, type = 'sine', volume = 0.12, delay = 0) {
      const ctx = this.ensureContext();
      if (!ctx || this.muted) return;

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playClick() {
      this.playTone(520, 0.06, 'triangle', 0.08);
    }

    playCollect() {
      this.playTone(587.33, 0.11, 'sine', 0.11, 0);
      this.playTone(880, 0.16, 'sine', 0.12, 0.08);
    }

    playCorrect() {
      this.playTone(523.25, 0.12, 'triangle', 0.11, 0);
      this.playTone(659.25, 0.12, 'triangle', 0.11, 0.08);
      this.playTone(783.99, 0.22, 'sine', 0.13, 0.16);
    }

    playGentleWrong() {
      // 溫和木琴低音提醒，不刺耳、不嚇人
      this.playTone(311.13, 0.14, 'sine', 0.09, 0);
      this.playTone(261.63, 0.2, 'sine', 0.09, 0.11);
    }

    playDiaryWarn() {
      this.playTone(440, 0.14, 'triangle', 0.1, 0);
      this.playTone(392, 0.22, 'triangle', 0.1, 0.13);
    }

    playKeypad() {
      this.playTone(698.46, 0.07, 'sine', 0.09);
    }

    playChestUnlock() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this.playTone(n, 0.24, 'triangle', 0.13, idx * 0.1);
      });
    }

    playVictory() {
      const melody = [
        [523.25, 0.16, 0],
        [659.25, 0.16, 0.14],
        [783.99, 0.16, 0.28],
        [1046.5, 0.28, 0.42],
        [880.0, 0.16, 0.68],
        [1046.5, 0.48, 0.84],
      ];
      melody.forEach(([f, d, t]) => {
        this.playTone(f, d, 'triangle', 0.13, t);
      });
    }
  }

  global.GameAudio = new SoundManager();
})(window);
