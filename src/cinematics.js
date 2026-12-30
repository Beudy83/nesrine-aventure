// In-engine cinematic & narration director (French)
import { drawPortrait } from './portraits.js';

export const CINEMATICS = {
  intro: {
    chapter: 'PROLOGUE — LE PORTAIL DE DRAP',
    worldTheme: 4,
    swell: 'mystery',
    beats: [
      {
        narrator: "Par un soir doré sur les collines de Drap, dans les Alpes-Maritimes, le ciel s'illumina d'une lueur étrange...",
        speaker: 'narrator', name: 'Narrateur',
        text: "Quatre portails tourbillonnants s'ouvrirent au-dessus des oliviers, aspirant soudain la jeune Nesrine vers des univers inconnus !",
        camX: 120, camZoom: 1.08, actors: ['nesrine', 'yasmine', 'marouan'], portal: true
      },
      {
        speaker: 'yasmine', name: 'Yasmine',
        text: "Nesrine ! Tiens bon ! Mon médaillon lumineux reste lié au tien : je pourrai te guider sur les énigmes et te protéger à distance !",
        camX: 190, camZoom: 1.18, actors: ['nesrine', 'yasmine', 'marouan'], portal: true
      },
      {
        speaker: 'marouan', name: 'Oncle Marouan',
        text: "Ne t'inquiète pas ma grande ! J'ai préparé des gadgets pour chaque univers. Rassemble les 4 Éclats d'Univers et rentre vite à Drap !",
        camX: 250, camZoom: 1.15, actors: ['nesrine', 'yasmine', 'marouan'], portal: true
      },
      {
        speaker: 'nesrine', name: 'Nesrine',
        text: "Je suis prête ! Attendez-moi à la maison, j'arrive !",
        camX: 300, camZoom: 1.24, actors: ['nesrine'], portal: true
      }
    ]
  },

  world_0_enter: {
    chapter: 'MONDE 1 — ACADÉMIE DE VALOMBRE',
    worldTheme: 0,
    swell: 'mystery',
    beats: [
      {
        narrator: "Nesrine atterrit dans la cour d'un château suspendu, éclairé par des centaines de bougies flottantes.",
        speaker: 'marouan', name: 'Oncle Marouan',
        text: "Bienvenue à l'Académie de Valombre ! Prends cette Baguette Astrale : elle lance des éclairs magiques et allume les braseros anciens.",
        camX: 140, camZoom: 1.12, actors: ['nesrine', 'marouan']
      },
      {
        speaker: 'yasmine', name: 'Yasmine',
        text: "Observe bien l'ordre des runes sur les stèles, Nesrine. Et si tu as besoin d'un coup de pouce, appuie sur l'ampoule ou ACTION pour mon bouclier !",
        camX: 260, camZoom: 1.16, actors: ['nesrine', 'yasmine']
      }
    ]
  },

  boss_0_pre: {
    chapter: 'BOSS DU MONDE 1 — MALAKOR',
    worldTheme: 0,
    swell: 'boss',
    beats: [
      {
        narrator: "Au sommet de la tour noire, un dragon d'ombres déploie ses ailes devant le premier Éclat d'Univers.",
        speaker: 'boss0', name: 'Malakor, Dragon des Ombres',
        text: "Une voyageuse perdue ose entrer dans mon sanctuaire ? Jamais tu ne quitteras Valombre !",
        camX: 460, camZoom: 1.20, actors: ['nesrine', 'boss0']
      },
      {
        speaker: 'nesrine', name: 'Nesrine',
        text: "Ma famille m'attend à Drap ! Prépare-toi à goûter à la Baguette Astrale !",
        camX: 220, camZoom: 1.14, actors: ['nesrine', 'boss0']
      }
    ]
  },

  boss_0_post: {
    chapter: 'ÉCLAT DE VALOMBRE RÉCUPÉRÉ !',
    worldTheme: 0,
    swell: 'victory',
    beats: [
      {
        narrator: "Les ombres se dissipent en pluie d'étincelles dorées. Le premier Éclat d'Univers brille dans la main de Nesrine.",
        speaker: 'yasmine', name: 'Yasmine',
        text: "Incroyable, tu as vaincu Malakor ! Le portail vers l'Archipel des Créa-Lumières vient de s'ouvrir !",
        camX: 300, camZoom: 1.12, actors: ['nesrine', 'yasmine'], portal: true
      }
    ]
  },

  world_1_enter: {
    chapter: 'MONDE 2 — ARCHIPEL DES CRÉA-LUMIÈRES',
    worldTheme: 1,
    swell: 'warm',
    beats: [
      {
        narrator: "Un vent parfumé accueille Nesrine au milieu de collines d'émeraude peuplées de petites créatures lumineuses.",
        speaker: 'marouan', name: 'Oncle Marouan',
        text: "Voici la Sphère d'Harmonie ! Harmonise les totems élémentaires et fais-toi des amis parmi les Créa-Lumières.",
        camX: 160, camZoom: 1.12, actors: ['nesrine', 'marouan']
      }
    ]
  },

  boss_1_pre: {
    chapter: 'BOSS DU MONDE 2 — DRAKÉCLAT',
    worldTheme: 1,
    swell: 'boss',
    beats: [
      {
        narrator: "La terre tremble : le gardien cristallin de l'archipel surgit au cœur de la clairière sacrée.",
        speaker: 'boss1', name: 'Drakéclat, Gardien Légendaire',
        text: "Prouve la pureté de ton courage, jeune héroïne, si tu veux mériter l'Éclat d'Émeraude !",
        camX: 440, camZoom: 1.18, actors: ['nesrine', 'boss1']
      }
    ]
  },

  boss_1_post: {
    chapter: "ÉCLAT D'ÉMERAUDE RÉCUPÉRÉ !",
    worldTheme: 1,
    swell: 'victory',
    beats: [
      {
        narrator: "Drakéclat s'incline avec respect et confie le deuxième Éclat à Nesrine.",
        speaker: 'marouan', name: 'Oncle Marouan',
        text: "Deux éclats sur quatre ! Direction la Vallée des Ninjas du Vent, accroche-toi !",
        camX: 300, camZoom: 1.12, actors: ['nesrine', 'marouan'], portal: true
      }
    ]
  },

  world_2_enter: {
    chapter: 'MONDE 3 — VALLÉE DES NINJAS DU VENT',
    worldTheme: 2,
    swell: 'mystery',
    beats: [
      {
        narrator: "Des pétales de cerisier dansent entre les bambous géants et les toits courbés d'anciens dojos.",
        speaker: 'marouan', name: 'Oncle Marouan',
        text: "J'ai amélioré ton écharpe en Écharpe Tourbillon ! Utilise ton double saut et ton attaque tournoyante avec agilité.",
        camX: 160, camZoom: 1.12, actors: ['nesrine', 'marouan']
      }
    ]
  },

  boss_2_pre: {
    chapter: 'BOSS DU MONDE 3 — SEIGNEUR VIPERSANG',
    worldTheme: 2,
    swell: 'boss',
    beats: [
      {
        narrator: "Au centre du dojo embrumé, le redoutable Seigneur Vipersang déploie ses anneaux de jade.",
        speaker: 'boss2', name: 'Seigneur Vipersang',
        text: "Ta vitesse est amusante, enfant... Mais nul ne traverse ma vallée sans affronter le Tourbillon du Serpent !",
        camX: 440, camZoom: 1.18, actors: ['nesrine', 'boss2']
      }
    ]
  },

  boss_2_post: {
    chapter: 'ÉCLAT DE JADE RÉCUPÉRÉ !',
    worldTheme: 2,
    swell: 'victory',
    beats: [
      {
        narrator: "Le maître serpent reconnaît sa défaite et s'efface dans un nuage de pétales.",
        speaker: 'yasmine', name: 'Yasmine',
        text: "Plus qu'un seul univers avant Drap ! Tiens-toi prête, le prochain monde va aller très, très vite !",
        camX: 300, camZoom: 1.12, actors: ['nesrine', 'yasmine'], portal: true
      }
    ]
  },

  world_3_enter: {
    chapter: 'MONDE 4 — ZONE CHRONO-ÉCLAIR',
    worldTheme: 3,
    swell: 'warm',
    beats: [
      {
        narrator: "Des collines à damier turquoise, des ressorts bondissants et des anneaux dorés s'étendent à perte de vue !",
        speaker: 'marouan', name: 'Oncle Marouan',
        text: "Enfile ces Bottes Chrono-Turbo ! Saute sur les ressorts, active les relais de vitesse et stoppe le Docteur Vexor !",
        camX: 160, camZoom: 1.12, actors: ['nesrine', 'marouan']
      }
    ]
  },

  boss_3_pre: {
    chapter: 'BOSS DU MONDE 4 — DOCTEUR VEXOR',
    worldTheme: 3,
    swell: 'boss',
    beats: [
      {
        narrator: "Un rugissement mécanique retentit : le Méca-Sphère du Docteur Vexor bloque le dernier portail vers la maison.",
        speaker: 'boss3', name: 'Docteur Vexor',
        text: "Mwahaha ! Mon génie mécanique va capturer tes Éclats d'Univers ! Tu ne reverras jamais Drap !",
        camX: 440, camZoom: 1.18, actors: ['nesrine', 'boss3']
      },
      {
        speaker: 'nesrine', name: 'Nesrine',
        text: "Tu sous-estimes notre famille ! En avant toute !",
        camX: 220, camZoom: 1.14, actors: ['nesrine', 'boss3']
      }
    ]
  },

  boss_3_post: {
    chapter: 'LES 4 ÉCLATS SONT RÉUNIS !',
    worldTheme: 3,
    swell: 'victory',
    beats: [
      {
        narrator: "Le Méca-Sphère s'envole dans une gerbe d'étincelles ! Les quatre Éclats fusionnent en une boussole d'or pointant vers les Alpes-Maritimes.",
        speaker: 'yasmine', name: 'Yasmine',
        text: "Nesrine, le chemin de Drap est ouvert ! Les collines du Paillon t'attendent !",
        camX: 300, camZoom: 1.15, actors: ['nesrine', 'yasmine'], portal: true
      }
    ]
  },

  world_4_enter: {
    chapter: 'MONDE FINAL — LES COLLINES DE DRAP (06340)',
    worldTheme: 4,
    swell: 'warm',
    beats: [
      {
        narrator: "Le parfum des oliviers, le chant des cigales et la lumière dorée de la vallée du Paillon enveloppent Nesrine.",
        speaker: 'nesrine', name: 'Nesrine',
        text: "Je reconnais ces collines... c'est Drap ! Je suis enfin rentrée !",
        camX: 160, camZoom: 1.12, actors: ['nesrine']
      }
    ]
  },

  ending: {
    chapter: 'RETOUR À DRAP — 06340',
    worldTheme: 4,
    swell: 'victory',
    beats: [
      {
        narrator: "Sur la place ensoleillée de Drap, sous les lanternes dorées et les oliviers, Nesrine retrouve enfin tous ceux qu'elle aime.",
        speaker: 'yasmine', name: 'Yasmine',
        text: "Nesrine !! Tu as réussi ! J'étais sûre que tu traverserais tous ces mondes sans jamais abandonner !",
        camX: 240, camZoom: 1.16, actors: ['nesrine', 'yasmine', 'marouan', 'family']
      },
      {
        speaker: 'marouan', name: 'Oncle Marouan',
        text: "Quelle aventure incroyable ! Châteaux magiques, créatures, ninjas, robots... rien n'a pu arrêter notre championne de Drap !",
        camX: 290, camZoom: 1.18, actors: ['nesrine', 'yasmine', 'marouan', 'family']
      },
      {
        speaker: 'nesrine', name: 'Nesrine',
        text: "Merci Yasmine, merci Oncle Marouan ! C'est grâce à vous que j'ai retrouvé le chemin de la maison. Rien n'est plus beau que d'être ensemble !",
        camX: 260, camZoom: 1.22, actors: ['nesrine', 'yasmine', 'marouan', 'family']
      },
      {
        narrator: "Et ainsi s'acheva la grande odyssée de Nesrine... sous le ciel étoilé de Drap, entourée de sa famille pour toujours.",
        speaker: 'narrator', name: 'Narrateur',
        text: "FIN — Merci d'avoir vécu L'Aventure de Nesrine !",
        camX: 260, camZoom: 1.06, actors: ['nesrine', 'yasmine', 'marouan', 'family']
      }
    ]
  }
};

export class CinematicDirector {
  constructor(audio) {
    this.audio = audio;
    this.active = false;
    this.script = null;
    this.beatIdx = 0;
    this.charIdx = 0;
    this.timer = 0;
    this.onDone = null;
    this.holdTime = 0;
    this.holding = false;

    this.overlay = document.getElementById('cinematicOverlay');
    this.titleEl = document.getElementById('cinematicTitle');
    this.narratorEl = document.getElementById('narratorBanner');
    this.dialogueBox = document.getElementById('dialogueBox');
    this.speakerEl = document.getElementById('dialogueSpeaker');
    this.textEl = document.getElementById('dialogueText');
    this.portraitCanvas = document.getElementById('dialoguePortrait');
    this.skipHoldBar = document.getElementById('skipHoldBar');
    this.skipHoldFill = document.getElementById('skipHoldFill');
    this.voiceBtn = document.getElementById('btnCinematicVoice');
    this.skipBtn = document.getElementById('btnCinematicSkip');

    this._bindEvents();
  }

  _bindEvents() {
    this.skipBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.skip();
    });
    this.voiceBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const next = !this.audio.voiceNarration;
      this.audio.setVoiceNarration(next);
      this._updateVoiceBtn();
      if (next && this.active) this._speakCurrent();
    });

    const startHold = (e) => {
      if (!this.active || e.target.closest('button')) return;
      this.holding = true;
      this.holdTime = 0;
    };
    const endHold = (e) => {
      if (!this.active || e.target.closest('button')) return;
      if (this.holding && this.holdTime < 0.55) {
        this.advance();
      }
      this.holding = false;
      this.holdTime = 0;
      this.skipHoldBar.classList.remove('visible');
      this.skipHoldFill.style.width = '0%';
    };
    this.overlay.addEventListener('pointerdown', startHold);
    this.overlay.addEventListener('pointerup', endHold);
    this.overlay.addEventListener('pointercancel', () => { this.holding = false; this.holdTime = 0; });
  }

  _updateVoiceBtn() {
    this.voiceBtn.textContent = this.audio.voiceNarration ? '🔊 Voix' : '🔇 Voix';
  }

  play(id, onDone) {
    const script = CINEMATICS[id];
    if (!script) {
      if (onDone) onDone();
      return;
    }
    this.active = true;
    this.script = script;
    this.beatIdx = 0;
    this.onDone = onDone;
    this.holding = false;
    this.holdTime = 0;
    this.titleEl.textContent = script.chapter;
    this._updateVoiceBtn();
    this.overlay.classList.remove('hidden');
    this.audio.playSwell(script.swell || 'warm');
    this._showBeat(0);
  }

  _showBeat(idx) {
    const beat = this.script.beats[idx];
    this.charIdx = 0;
    this.timer = 0;
    if (beat.narrator) {
      this.narratorEl.textContent = beat.narrator;
      this.narratorEl.classList.remove('hidden');
    } else {
      this.narratorEl.classList.add('hidden');
    }
    this.dialogueBox.classList.remove('hidden');
    this.speakerEl.textContent = beat.name || '';
    this.textEl.textContent = '';
    drawPortrait(this.portraitCanvas, beat.speaker, 0.5);
    this._speakCurrent();
  }

  _speakCurrent() {
    const beat = this.script?.beats[this.beatIdx];
    if (!beat) return;
    const spoken = [beat.narrator, beat.text].filter(Boolean).join(' ');
    this.audio.speak(spoken);
  }

  advance() {
    if (!this.active || !this.script) return;
    const beat = this.script.beats[this.beatIdx];
    if (this.charIdx < beat.text.length) {
      this.charIdx = beat.text.length;
      this.textEl.textContent = beat.text;
      return;
    }
    this.beatIdx++;
    if (this.beatIdx >= this.script.beats.length) {
      this.finish();
    } else {
      this._showBeat(this.beatIdx);
    }
  }

  skip() {
    if (!this.active) return;
    this.finish();
  }

  finish() {
    this.active = false;
    this.holding = false;
    this.audio.stopSpeech();
    this.overlay.classList.add('hidden');
    this.skipHoldBar.classList.remove('visible');
    const cb = this.onDone;
    this.onDone = null;
    this.script = null;
    if (cb) cb();
  }

  update(dt) {
    if (!this.active || !this.script) return;
    this.timer += dt;
    const beat = this.script.beats[this.beatIdx];
    if (this.charIdx < beat.text.length) {
      const prev = Math.floor(this.charIdx);
      this.charIdx = Math.min(beat.text.length, this.charIdx + dt * 44);
      const cur = Math.floor(this.charIdx);
      if (cur !== prev) {
        this.textEl.textContent = beat.text.slice(0, cur);
        if (cur % 4 === 0) this.audio.playSfx('blip');
      }
      drawPortrait(this.portraitCanvas, beat.speaker, this.timer);
    } else {
      drawPortrait(this.portraitCanvas, beat.speaker, 0);
    }

    if (this.holding) {
      this.holdTime += dt;
      if (this.holdTime > 0.12) {
        this.skipHoldBar.classList.add('visible');
        const pct = Math.min(100, ((this.holdTime - 0.12) / 0.5) * 100);
        this.skipHoldFill.style.width = pct + '%';
        if (this.holdTime >= 0.62) {
          this.skip();
        }
      }
    }
  }

  getStageState() {
    if (!this.active || !this.script) return null;
    return {
      worldTheme: this.script.worldTheme,
      beat: this.script.beats[this.beatIdx],
      time: this.timer
    };
  }
}
