/**
 * RETRO AUDIO SYNTHESIZER ENGINE (Web Audio API)
 * 100% Real-time synthesized 8-bit sound effects and chiptune BGM.
 * Zero external audio files required, instant latency, full offline support.
 */
class RetroAudioEngine {
  constructor() {
    this.ctx = null;
    this.sfxEnabled = true;
    this.musicEnabled = true;
    this.sfxVolume = 0.8;
    this.musicVolume = 0.5;

    this.musicGain = null;
    this.sfxGain = null;
    this.musicTimer = null;
    this.isPlayingMusic = false;
    this.currentTrack = null;
    this.musicStep = 0;

    // Noise buffer cache for crash/snare synthesis
    this.noiseBuffer = null;
  }

  init() {
    if (this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      // SFX Bus
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(this.sfxVolume, this.ctx.currentTime);
      this.sfxGain.connect(this.ctx.destination);

      // Music Bus
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.setValueAtTime(this.musicVolume, this.ctx.currentTime);
      this.musicGain.connect(this.ctx.destination);

      // Generate 1-second white noise buffer for retro explosions/snare
      const bufferSize = this.ctx.sampleRate * 1;
      this.noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
    } catch (e) {
      console.warn("Web Audio API not supported or blocked", e);
    }
  }

  ensureContext() {
    if (!this.ctx) {
      this.init();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setSfxEnabled(enabled) {
    this.sfxEnabled = enabled;
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = enabled;
    if (!enabled) {
      this.stopMusic();
    } else {
      if (this.currentTrack) {
        this.playMusic(this.currentTrack);
      }
    }
  }

  setSfxVolume(vol) {
    this.sfxVolume = Math.max(0, Math.min(1, vol));
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setValueAtTime(this.sfxVolume, this.ctx.currentTime);
    }
  }

  setMusicVolume(vol) {
    this.musicVolume = Math.max(0, Math.min(1, vol));
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setValueAtTime(this.musicVolume, this.ctx.currentTime);
    }
  }

  // --- Core Sound Synthesis Primitives ---

  playTone(freq, type = 'square', duration = 0.1, startVol = 0.3, endVol = 0.01, pitchSlide = 0) {
    if (!this.sfxEnabled) return;
    this.ensureContext();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      const t = this.ctx.currentTime;
      osc.frequency.setValueAtTime(freq, t);
      if (pitchSlide !== 0) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(10, freq + pitchSlide), t + duration);
      }

      gain.gain.setValueAtTime(startVol, t);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, endVol), t + duration);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(t);
      osc.stop(t + duration);
    } catch (e) {}
  }

  playNoise(duration = 0.2, startVol = 0.4, endVol = 0.01, filterFreq = 1000) {
    if (!this.sfxEnabled) return;
    this.ensureContext();
    if (!this.ctx || !this.noiseBuffer) return;

    try {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterFreq, this.ctx.currentTime);

      const gain = this.ctx.createGain();
      const t = this.ctx.currentTime;
      gain.gain.setValueAtTime(startVol, t);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, endVol), t + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);

      noise.start(t);
      noise.stop(t + duration);
    } catch (e) {}
  }

  // --- Game Event Sound FX ---

  playMenuMove() {
    this.playTone(520, 'square', 0.04, 0.2, 0.01, 100);
  }

  playMenuSelect() {
    this.playTone(440, 'triangle', 0.05, 0.25, 0.01);
    setTimeout(() => this.playTone(660, 'square', 0.08, 0.25, 0.01), 40);
    setTimeout(() => this.playTone(880, 'square', 0.12, 0.3, 0.01), 90);
  }

  playSnakeMove() {
    // Very gentle tick
    this.playTone(180, 'triangle', 0.02, 0.04, 0.001, -30);
  }

  playFoodEat(foodType = 'normal') {
    if (!this.sfxEnabled) return;
    switch (foodType) {
      case 'gold':
        this.playTone(587, 'square', 0.06, 0.3, 0.05, 100);
        setTimeout(() => this.playTone(880, 'square', 0.08, 0.35, 0.05, 150), 50);
        setTimeout(() => this.playTone(1174, 'triangle', 0.18, 0.4, 0.01), 110);
        break;

      case 'speed':
        this.playTone(350, 'sawtooth', 0.1, 0.3, 0.05, 400);
        setTimeout(() => this.playTone(700, 'sawtooth', 0.15, 0.3, 0.01, 300), 70);
        break;

      case 'slow':
        this.playTone(750, 'sine', 0.12, 0.3, 0.05, -300);
        setTimeout(() => this.playTone(420, 'triangle', 0.18, 0.3, 0.01, -150), 80);
        break;

      case 'ghost':
        this.playTone(400, 'sine', 0.08, 0.25, 0.05, 200);
        setTimeout(() => this.playTone(600, 'sine', 0.12, 0.3, 0.05, -100), 60);
        setTimeout(() => this.playTone(900, 'triangle', 0.18, 0.3, 0.01, 100), 130);
        break;

      case 'bonus':
        this.playTone(523, 'square', 0.06, 0.3, 0.05);
        setTimeout(() => this.playTone(659, 'square', 0.06, 0.3, 0.05), 50);
        setTimeout(() => this.playTone(784, 'square', 0.06, 0.3, 0.05), 100);
        setTimeout(() => this.playTone(1046, 'triangle', 0.2, 0.4, 0.01), 150);
        break;

      case 'normal':
      default:
        this.playTone(330, 'square', 0.06, 0.3, 0.02, 220);
        break;
    }
  }

  playCombo(comboCount = 1) {
    if (!this.sfxEnabled) return;
    const baseFreq = 440 + Math.min(comboCount * 70, 700);
    this.playTone(baseFreq, 'square', 0.08, 0.3, 0.02, 100);
    setTimeout(() => {
      this.playTone(baseFreq * 1.25, 'triangle', 0.1, 0.35, 0.01, 80);
    }, 60);
  }

  playCrash() {
    // Low rumble oscillator + explosion noise
    this.playTone(130, 'sawtooth', 0.35, 0.5, 0.01, -90);
    this.playNoise(0.4, 0.5, 0.01, 600);
  }

  playLevelClear() {
    const notes = [440, 554, 659, 880, 1108];
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        this.playTone(freq, idx === notes.length - 1 ? 'triangle' : 'square', 0.18, 0.35, 0.01);
      }, idx * 80);
    });
  }

  playHighScoreFanfare() {
    const melody = [523, 659, 784, 1046, 784, 1046];
    melody.forEach((freq, idx) => {
      setTimeout(() => {
        this.playTone(freq, 'square', idx === melody.length - 1 ? 0.4 : 0.12, 0.35, 0.01);
      }, idx * 100);
    });
  }

  playCountdown(count) {
    if (count > 0) {
      this.playTone(440, 'square', 0.08, 0.3, 0.01);
    } else {
      this.playTone(880, 'square', 0.22, 0.4, 0.01, 100);
    }
  }

  // --- Realtime 8-Bit Chiptune Music Generator ---

  playMusic(trackName = 'game') {
    this.currentTrack = trackName;
    if (!this.musicEnabled) return;
    this.ensureContext();
    if (!this.ctx) return;

    this.stopMusic();
    this.isPlayingMusic = true;
    this.musicStep = 0;

    const tempoMs = trackName === 'menu' ? 170 : 130; // BPM step speed
    this.musicTimer = setInterval(() => {
      this.tickMusicStep(trackName);
    }, tempoMs);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.isPlayingMusic = false;
  }

  tickMusicStep(track) {
    if (!this.isPlayingMusic || !this.ctx || !this.musicEnabled) return;

    const t = this.ctx.currentTime;
    const step = this.musicStep;

    if (track === 'menu') {
      // Atmospheric nostalgic retro bass & arpeggio
      const bassNotes = [110, 110, 130.81, 146.83, 110, 110, 164.81, 146.83];
      const melodyNotes = [
        440, 0, 523.25, 0, 659.25, 587.33, 440, 0,
        523.25, 0, 659.25, 783.99, 659.25, 0, 587.33, 0
      ];

      // Bass note on every 2 steps
      if (step % 2 === 0) {
        const bassFreq = bassNotes[(step / 2) % bassNotes.length];
        this.playMusicTone(bassFreq, 'triangle', 0.2, 0.25);
      }

      // Melody note
      const melFreq = melodyNotes[step % melodyNotes.length];
      if (melFreq > 0) {
        this.playMusicTone(melFreq, 'square', 0.12, 0.15);
      }
    } else {
      // Energetic Arcade Gameplay Track
      const bassSeq = [
        130.81, 130.81, 155.56, 174.61, 130.81, 130.81, 196.00, 174.61,
        116.54, 116.54, 130.81, 155.56, 174.61, 155.56, 130.81, 116.54
      ];
      const arpSeq = [
        261.63, 329.63, 392.00, 523.25, 311.13, 392.00, 466.16, 622.25,
        349.23, 440.00, 523.25, 698.46, 392.00, 493.88, 587.33, 783.99
      ];

      // Bass
      const bassFreq = bassSeq[step % bassSeq.length];
      this.playMusicTone(bassFreq, 'triangle', 0.12, 0.25);

      // Lead Arpeggio
      if (step % 2 === 0) {
        const arpFreq = arpSeq[step % arpSeq.length];
        this.playMusicTone(arpFreq, 'square', 0.08, 0.12);
      }

      // Retro Snare / Hihat beat
      if (step % 4 === 2) {
        this.playMusicNoise(0.04, 0.12, 1200); // Snare
      } else if (step % 2 === 0) {
        this.playMusicNoise(0.02, 0.05, 3000); // Hi-hat
      }
    }

    this.musicStep = (this.musicStep + 1) % 64;
  }

  playMusicTone(freq, type, duration, vol) {
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = this.ctx.currentTime;

      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

      osc.connect(gain);
      gain.connect(this.musicGain);

      osc.start(t);
      osc.stop(t + duration);
    } catch (e) {}
  }

  playMusicNoise(duration, vol, filterFreq) {
    if (!this.noiseBuffer) return;
    try {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(filterFreq, this.ctx.currentTime);

      const gain = this.ctx.createGain();
      const t = this.ctx.currentTime;
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);

      noise.start(t);
      noise.stop(t + duration);
    } catch (e) {}
  }
}

// Global audio engine singleton
window.retroAudio = new RetroAudioEngine();
