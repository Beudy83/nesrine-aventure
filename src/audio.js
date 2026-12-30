// Procedural Web Audio API music, swells, SFX & optional fr-FR speechSynthesis

const THEMES = {
  title: {
    tempo: 104, wave: 'triangle', bassWave: 'sine',
    melody: [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 783.99, 659.25, 523.25, 587.33, 493.88, 523.25, 0, 392, 0],
    bass:   [130.81, 0, 196, 0, 146.83, 0, 220, 0, 164.81, 0, 146.83, 0, 130.81, 0, 196, 0]
  },
  world0: { // Valombre: mysterious magical waltz
    tempo: 112, wave: 'triangle', bassWave: 'sine',
    melody: [440, 523.25, 659.25, 622.25, 659.25, 523.25, 493.88, 440, 392, 493.88, 587.33, 523.25, 493.88, 440, 392, 329.63],
    bass:   [110, 0, 164.81, 0, 130.81, 0, 196, 0, 98, 0, 146.83, 0, 110, 0, 164.81, 0]
  },
  world1: { // Créa-Lumières: bright adventure
    tempo: 126, wave: 'square', bassWave: 'triangle',
    melody: [523.25, 587.33, 659.25, 783.99, 880, 783.99, 659.25, 587.33, 698.46, 783.99, 880, 1046.5, 880, 783.99, 659.25, 523.25],
    bass:   [130.81, 196, 130.81, 196, 174.61, 220, 174.61, 220, 146.83, 220, 196, 246.94, 130.81, 196, 130.81, 0]
  },
  world2: { // Ninjas du Vent: pentatonic koto/flute
    tempo: 132, wave: 'triangle', bassWave: 'sine',
    melody: [587.33, 659.25, 880, 987.77, 880, 659.25, 587.33, 440, 587.33, 880, 987.77, 1174.66, 987.77, 880, 659.25, 587.33],
    bass:   [146.83, 0, 146.83, 220, 110, 0, 110, 164.81, 146.83, 0, 220, 0, 110, 0, 146.83, 0]
  },
  world3: { // Chrono-Éclair: energetic high-speed arcade synth
    tempo: 152, wave: 'sawtooth', bassWave: 'square',
    melody: [659.25, 783.99, 987.77, 1318.5, 1174.66, 987.77, 783.99, 880, 987.77, 1174.66, 1318.5, 1567.98, 1318.5, 1174.66, 987.77, 783.99],
    bass:   [164.81, 164.81, 246.94, 196, 146.83, 146.83, 220, 164.81, 130.81, 130.81, 196, 164.81, 146.83, 196, 246.94, 196]
  },
  world4: { // Drap: warm Mediterranean sunset
    tempo: 98, wave: 'triangle', bassWave: 'sine',
    melody: [523.25, 659.25, 783.99, 880, 783.99, 659.25, 587.33, 659.25, 523.25, 440, 523.25, 659.25, 587.33, 523.25, 493.88, 523.25],
    bass:   [130.81, 0, 196, 0, 174.61, 0, 220, 0, 146.83, 0, 196, 0, 130.81, 0, 196, 0]
  },
  boss: {
    tempo: 146, wave: 'sawtooth', bassWave: 'sawtooth',
    melody: [329.63, 349.23, 392, 349.23, 329.63, 293.66, 329.63, 440, 493.88, 466.16, 440, 392, 349.23, 329.63, 293.66, 329.63],
    bass:   [82.41, 82.41, 98, 82.41, 73.42, 73.42, 82.41, 110, 82.41, 82.41, 110, 98, 87.31, 82.41, 73.42, 82.41]
  }
};

export class AudioEngine {
  constructor(settings) {
    this.ctx = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.musicVol = settings.musicVol ?? 0.65;
    this.sfxVol = settings.sfxVol ?? 0.80;
    this.voiceNarration = !!settings.voiceNarration;
    this.currentTheme = null;
    this.step = 0;
    this.timer = null;
    this.unlocked = false;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicVol * 0.22;
      this.sfxGain.gain.value = this.sfxVol * 0.35;
      this.musicGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
    if (this.currentTheme && !this.timer) {
      this._startLoop();
    }
  }

  setVolumes(musicVol, sfxVol) {
    this.musicVol = musicVol;
    this.sfxVol = sfxVol;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(musicVol * 0.22, this.ctx.currentTime, 0.05);
    }
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(sfxVol * 0.35, this.ctx.currentTime, 0.05);
    }
  }

  setVoiceNarration(enabled) {
    this.voiceNarration = !!enabled;
    if (!enabled) this.stopSpeech();
  }

  playMusic(themeName) {
    if (this.currentTheme === themeName && this.timer) return;
    this.currentTheme = themeName;
    this.step = 0;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (this.unlocked && this.ctx && THEMES[themeName]) {
      this._startLoop();
    }
  }

  stopMusic() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.currentTheme = null;
  }

  _startLoop() {
    const t = THEMES[this.currentTheme];
    if (!t || !this.ctx) return;
    const stepMs = (60 / t.tempo / 2) * 1000;
    this.timer = setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || this.musicVol <= 0.001) return;
      const now = this.ctx.currentTime;
      const idx = this.step % t.melody.length;
      const mFreq = t.melody[idx];
      const bFreq = t.bass[idx];
      const dur = stepMs / 1000;

      if (mFreq > 0) {
        this._note(mFreq, dur * 0.85, t.wave, 0.26, this.musicGain, now);
      }
      if (bFreq > 0) {
        this._note(bFreq, dur * 1.1, t.bassWave, 0.32, this.musicGain, now);
      }
      this.step++;
    }, stepMs);
  }

  _note(freq, dur, wave, vol, dest, startTime) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, startTime);
    g.gain.setValueAtTime(0.001, startTime);
    g.gain.linearRampToValueAtTime(vol, startTime + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.02);
  }

  playSwell(mood = 'warm') {
    if (!this.ctx || this.ctx.state !== 'running' || this.musicVol <= 0.01) return;
    const now = this.ctx.currentTime;
    const chords = {
      warm: [261.63, 329.63, 392.0, 523.25],
      mystery: [220.0, 261.63, 329.63, 415.30],
      boss: [146.83, 174.61, 220.0, 277.18],
      victory: [261.63, 329.63, 392.0, 523.25, 659.25]
    };
    const notes = chords[mood] || chords.warm;
    notes.forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = mood === 'boss' ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.05);
      g.gain.setValueAtTime(0.001, now + i * 0.05);
      g.gain.linearRampToValueAtTime(0.18, now + 0.55 + i * 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.9);
      osc.connect(g);
      g.connect(this.musicGain);
      osc.start(now + i * 0.05);
      osc.stop(now + 1.95);
    });
  }

  playSfx(name) {
    if (!this.ctx || this.ctx.state !== 'running' || this.sfxVol <= 0.001) return;
    const now = this.ctx.currentTime;
    const sweep = (f1, f2, dur, type = 'triangle', vol = 0.45) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f1, now);
      o.frequency.exponentialRampToValueAtTime(Math.max(30, f2), now + dur);
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      o.connect(g);
      g.connect(this.sfxGain);
      o.start(now);
      o.stop(now + dur + 0.02);
    };

    switch (name) {
      case 'jump': sweep(260, 560, 0.14, 'triangle', 0.45); break;
      case 'doubleJump': sweep(420, 880, 0.16, 'sine', 0.5); break;
      case 'land': sweep(130, 65, 0.07, 'sine', 0.25); break;
      case 'attack': sweep(540, 210, 0.13, 'sawtooth', 0.35); break;
      case 'collect':
        this._note(784, 0.09, 'sine', 0.45, this.sfxGain, now);
        this._note(1046.5, 0.14, 'sine', 0.45, this.sfxGain, now + 0.06);
        break;
      case 'switch':
        this._note(523.25, 0.10, 'triangle', 0.45, this.sfxGain, now);
        this._note(659.25, 0.14, 'triangle', 0.45, this.sfxGain, now + 0.07);
        break;
      case 'puzzleSolved':
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
          this._note(f, 0.18, 'triangle', 0.45, this.sfxGain, now + i * 0.08));
        break;
      case 'checkpoint':
        [440, 554.37, 659.25].forEach((f, i) =>
          this._note(f, 0.16, 'sine', 0.42, this.sfxGain, now + i * 0.07));
        break;
      case 'heal':
        [587.33, 739.99, 880, 1174.66].forEach((f, i) =>
          this._note(f, 0.15, 'sine', 0.42, this.sfxGain, now + i * 0.06));
        break;
      case 'spring': sweep(220, 920, 0.22, 'sine', 0.55); break;
      case 'boost': sweep(320, 1200, 0.24, 'sawtooth', 0.4); break;
      case 'hurt': sweep(220, 80, 0.22, 'sawtooth', 0.55); break;
      case 'enemyDefeat': sweep(420, 120, 0.18, 'square', 0.35); break;
      case 'bossHit': sweep(300, 90, 0.2, 'sawtooth', 0.55); break;
      case 'bossDefeat':
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) =>
          this._note(f, 0.25, 'triangle', 0.5, this.sfxGain, now + i * 0.09));
        break;
      case 'blip': sweep(640, 720, 0.03, 'sine', 0.15); break;
    }
  }

  speak(text) {
    if (!this.voiceNarration || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'fr-FR';
      u.rate = 1.02;
      u.pitch = 1.02;
      const voices = window.speechSynthesis.getVoices();
      const fr = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('fr'));
      if (fr) u.voice = fr;
      window.speechSynthesis.speak(u);
    } catch {}
  }

  stopSpeech() {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {}
  }
}
