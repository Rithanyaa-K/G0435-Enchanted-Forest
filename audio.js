// Web Audio API Fantasy Synthesizer for G0435: Enchanted Forest
(function () {
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.enabled = true;
      this.musicTimer = null;
      this.musicStep = 0;
      this.isPlayingMusic = false;
      this.padOscs = [];
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {});
        }
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.enabled ? 0.65 : 0;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.28;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.72;
      this.sfxGain.connect(this.masterGain);
    }

    setEnabled(val) {
      this.enabled = Boolean(val);
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(
          this.enabled ? 0.65 : 0,
          this.ctx.currentTime,
          0.06
        );
      }
      if (this.enabled) {
        this.init();
        if (!this.isPlayingMusic) {
          this.startMusic();
        }
      }
    }

    toggle() {
      this.setEnabled(!this.enabled);
      return this.enabled;
    }

    playTone(freq, duration, type = "sine", vol = 0.2, delay = 0, target = "sfx") {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.001, vol), now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(target === "music" ? this.musicGain : this.sfxGain);

      osc.start(now);
      osc.stop(now + duration + 0.03);
    }

    startMusic() {
      if (this.isPlayingMusic) return;
      this.init();
      if (!this.ctx) return;
      this.isPlayingMusic = true;

      // Soft ambient forest pad
      const padFreqs = [146.83, 220.0, 293.66]; // D3, A3, D4
      this.padOscs = padFreqs.map((f) => {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value = f;
        filter.type = "lowpass";
        filter.frequency.value = 520;
        g.gain.value = 0.06;
        osc.connect(filter);
        filter.connect(g);
        g.connect(this.musicGain);
        osc.start();
        return { osc, g };
      });

      // Gentle D minor pentatonic / Dorian fantasy harp notes
      const scale = [293.66, 329.63, 349.23, 440.0, 523.25, 587.33, 659.25, 440.0];
      const pattern = [0, 3, 4, 5, 2, 4, 6, 3, 1, 3, 5, 7, 4, 2, 0, 3];

      this.musicTimer = setInterval(() => {
        if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
        const idx = pattern[this.musicStep % pattern.length];
        const freq = scale[idx];
        this.playTone(freq, 1.35, "sine", 0.12, 0, "music");
        if (this.musicStep % 4 === 0) {
          this.playTone(freq * 0.5, 1.8, "triangle", 0.08, 0.04, "music");
        }
        this.musicStep++;
      }, 650);
    }

    stopMusic() {
      this.isPlayingMusic = false;
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
      this.padOscs.forEach(({ osc }) => {
        try {
          osc.stop();
        } catch (_) {}
      });
      this.padOscs = [];
    }

    playLightStep(stepIdx = 0) {
      const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 987.77];
      const base = notes[stepIdx % notes.length];
      this.playTone(base, 0.35, "sine", 0.18, 0);
      this.playTone(base * 1.5, 0.45, "triangle", 0.09, 0.05);
    }

    playCollect() {
      this.playTone(659.25, 0.22, "sine", 0.22, 0);
      this.playTone(880.0, 0.26, "sine", 0.22, 0.07);
      this.playTone(1174.66, 0.42, "triangle", 0.18, 0.14);
    }

    playRune(order = 1) {
      const base = 440 * Math.pow(1.122, order);
      this.playTone(base, 0.3, "triangle", 0.22, 0);
      this.playTone(base * 1.5, 0.45, "sine", 0.16, 0.06);
    }

    playLantern() {
      this.playTone(392.0, 0.35, "triangle", 0.2, 0);
      this.playTone(587.33, 0.5, "sine", 0.2, 0.06);
      this.playTone(783.99, 0.65, "sine", 0.15, 0.12);
    }

    playWrongPath() {
      this.playTone(207.65, 0.25, "sawtooth", 0.1, 0);
      this.playTone(185.0, 0.34, "sawtooth", 0.1, 0.1);
    }

    playHit() {
      this.playTone(146.83, 0.22, "sawtooth", 0.16, 0);
      this.playTone(110.0, 0.28, "square", 0.11, 0.06);
    }

    playShrineUnlock() {
      const chord = [440.0, 554.37, 659.25, 880.0];
      chord.forEach((f, i) => this.playTone(f, 0.7, "sine", 0.16, i * 0.07));
    }

    playLevelComplete() {
      const fanfare = [523.25, 659.25, 783.99, 1046.5];
      fanfare.forEach((f, i) => {
        this.playTone(f, 0.55, "triangle", 0.2, i * 0.1);
        this.playTone(f * 0.5, 0.65, "sine", 0.12, i * 0.1);
      });
    }

    playVictory() {
      const melody = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.51];
      melody.forEach((f, i) => {
        this.playTone(f, 0.75, "sine", 0.2, i * 0.13);
        this.playTone(f * 0.5, 0.85, "triangle", 0.12, i * 0.13);
      });
    }

    playGameOver() {
      const desc = [329.63, 293.66, 261.63, 196.0];
      desc.forEach((f, i) => {
        this.playTone(f, 0.45, "triangle", 0.16, i * 0.14);
      });
    }
  }

  window.SoundEngine = new SoundEngine();
})();
