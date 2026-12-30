// Main application coordinator: screens, save state, touch/keyboard controls, cinematics, audio & debug hooks
import { loadSave, persistSave, resetSaveData, loadSettings, persistSettings } from './storage.js';
import { AudioEngine } from './audio.js';
import { CinematicDirector } from './cinematics.js';
import { GameRenderer } from './renderer.js';
import { GameEngine } from './engine.js';
import { WORLDS } from './levels.js';
import { drawPortrait } from './portraits.js';

let save = loadSave();
let settings = loadSettings();
const audio = new AudioEngine(settings);
const canvas = document.getElementById('gameCanvas');
const renderer = new GameRenderer(canvas);
const cinematics = new CinematicDirector(audio);

let screen = 'title'; // title | map | play | pause | complete | credits
let toastTimeout = null;
let settingsReturnTo = 'title';

const els = {
  title: document.getElementById('titleScreen'),
  map: document.getElementById('worldMapScreen'),
  hud: document.getElementById('hud'),
  touch: document.getElementById('touchControls'),
  pause: document.getElementById('pauseScreen'),
  complete: document.getElementById('levelCompleteScreen'),
  settings: document.getElementById('settingsScreen'),
  credits: document.getElementById('creditsScreen'),
  btnContinue: document.getElementById('btnContinue'),
  worldCards: document.getElementById('worldCards'),
  mapShards: document.getElementById('mapShards'),
  mapStars: document.getElementById('mapStars'),
  hudHearts: document.getElementById('hudHearts'),
  hudYasmineFill: document.getElementById('hudYasmineFill'),
  hudCollect: document.getElementById('hudCollect'),
  hudLevelName: document.getElementById('hudLevelName'),
  bossHud: document.getElementById('bossHud'),
  bossName: document.getElementById('bossName'),
  bossPhase: document.getElementById('bossPhase'),
  bossBarFill: document.getElementById('bossBarFill'),
  puzzlePill: document.getElementById('puzzlePill'),
  hudToast: document.getElementById('hudToast'),
  toastPortrait: document.getElementById('toastPortrait'),
  toastSpeaker: document.getElementById('toastSpeaker'),
  toastMessage: document.getElementById('toastMessage'),
  pauseSubtitle: document.getElementById('pauseSubtitle'),
  completeTitle: document.getElementById('completeTitle'),
  completeStats: document.getElementById('completeStats')
};

const engine = new GameEngine(audio, {
  onHudUpdate: updateHud,
  onToast: showToast,
  onLevelComplete: handleLevelComplete,
  onBossDefeated: handleBossDefeated
});

// Service Worker registration for offline PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => reg.update()).catch(() => {});
    let refreshing = false;
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing || !hadController) return;
      refreshing = true;
      window.location.reload();
    });
  });
}

function showToast(who, speaker, msg) {
  els.toastSpeaker.textContent = speaker;
  els.toastMessage.textContent = msg;
  drawPortrait(els.toastPortrait, who, 0);
  els.hudToast.classList.remove('hidden');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => els.hudToast.classList.add('hidden'), 4600);
}

function updateHud(h) {
  els.hudHearts.textContent = '♥'.repeat(h.hp) + '♡'.repeat(Math.max(0, h.maxHp - h.hp));
  els.hudYasmineFill.style.width = Math.round(h.yasmineCharge * 100) + '%';
  els.hudCollect.textContent = '★ ' + h.collected + '/' + h.maxCollect;
  els.hudLevelName.textContent = h.levelName;

  if (h.boss && h.boss.alive) {
    els.bossHud.classList.remove('hidden');
    els.bossName.textContent = h.boss.name;
    els.bossPhase.textContent = 'Phase ' + h.boss.phase + '/3';
    els.bossBarFill.style.width = Math.max(0, Math.round((h.boss.hp / h.boss.maxHp) * 100)) + '%';
  } else {
    els.bossHud.classList.add('hidden');
  }

  if (h.puzzle) {
    els.puzzlePill.classList.remove('hidden');
    els.puzzlePill.textContent = h.puzzle.solved
      ? '✦ ' + h.puzzle.label + ' : RÉSOLUE !'
      : '❖ Énigme : ' + h.puzzle.label;
  } else {
    els.puzzlePill.classList.add('hidden');
  }
}

function shouldShowTouch() {
  if (settings.touchMode === 'always') return true;
  if (settings.touchMode === 'never') return false;
  return ('ontouchstart' in window) || navigator.maxTouchPoints > 0 || window.innerWidth <= 920;
}

function setScreen(next) {
  screen = next;
  els.title.classList.toggle('hidden', next !== 'title');
  els.map.classList.toggle('hidden', next !== 'map');
  els.pause.classList.toggle('hidden', next !== 'pause');
  els.complete.classList.toggle('hidden', next !== 'complete');
  els.credits.classList.toggle('hidden', next !== 'credits');
  const inPlay = (next === 'play');
  els.hud.classList.toggle('hidden', !inPlay);
  els.touch.classList.toggle('hidden', !(inPlay && shouldShowTouch()));
  els.btnContinue.classList.toggle('hidden', !save.started);
  if (next === 'title') audio.playMusic('title');
  if (next === 'map') renderWorldMap();
}

function startLevelWithCinematics(wIdx, lIdx, skipWorldIntro = false) {
  const isFirstInWorld = (lIdx === 0 && !skipWorldIntro);
  const isBoss = WORLDS[wIdx].levels[lIdx].isBoss;
  const goPlay = () => {
    engine.loadLevel(wIdx, lIdx);
    setScreen('play');
    showToast('yasmine', 'Yasmine', WORLDS[wIdx].levels[lIdx].hint);
  };

  if (isFirstInWorld) {
    setScreen('play');
    els.hud.classList.add('hidden');
    els.touch.classList.add('hidden');
    cinematics.play('world_' + wIdx + '_enter', goPlay);
  } else if (isBoss) {
    setScreen('play');
    els.hud.classList.add('hidden');
    els.touch.classList.add('hidden');
    cinematics.play('boss_' + wIdx + '_pre', goPlay);
  } else {
    goPlay();
  }
}

function markCompleted(wIdx, lIdx, stars, maxStars) {
  save.started = true;
  const key = wIdx + '-' + lIdx;
  const prev = save.completed[key];
  save.completed[key] = {
    stars: Math.max(stars, prev ? prev.stars : 0),
    maxStars
  };
  // Unlock next level/world
  if (lIdx + 1 < WORLDS[wIdx].levels.length) {
    if (wIdx > save.unlockedWorld || (wIdx === save.unlockedWorld && lIdx + 1 > save.unlockedLevel)) {
      save.unlockedWorld = wIdx;
      save.unlockedLevel = lIdx + 1;
    }
  } else if (wIdx + 1 < WORLDS.length) {
    if (wIdx + 1 > save.unlockedWorld) {
      save.unlockedWorld = wIdx + 1;
      save.unlockedLevel = 0;
    }
  }
  persistSave(save);
}

let pendingNext = null;

function handleLevelComplete(res) {
  markCompleted(res.worldIndex, res.levelIndex, res.stars, res.maxStars);
  // Check if final Drap level!
  if (res.worldIndex === 4 && res.levelIndex === 0) {
    save.endingSeen = true;
    persistSave(save);
    els.hud.classList.add('hidden');
    els.touch.classList.add('hidden');
    cinematics.play('ending', () => setScreen('credits'));
    return;
  }
  const hasNextInWorld = res.levelIndex + 1 < WORLDS[res.worldIndex].levels.length;
  pendingNext = hasNextInWorld
    ? { w: res.worldIndex, l: res.levelIndex + 1 }
    : (res.worldIndex + 1 < WORLDS.length ? { w: res.worldIndex + 1, l: 0 } : null);

  els.completeTitle.textContent = WORLDS[res.worldIndex].levels[res.levelIndex].name;
  els.completeStats.textContent = 'Collectibles : ★ ' + res.stars + ' / ' + res.maxStars + ' — Progression sauvegardée !';
  setScreen('complete');
}

function handleBossDefeated(res) {
  if (res.worldIndex < 4) save.shards[res.worldIndex] = true;
  markCompleted(res.worldIndex, res.levelIndex, res.stars, res.maxStars);
  els.hud.classList.add('hidden');
  els.touch.classList.add('hidden');
  cinematics.play('boss_' + res.worldIndex + '_post', () => {
    const nextW = res.worldIndex + 1;
    if (nextW < WORLDS.length) {
      startLevelWithCinematics(nextW, 0);
    } else {
      setScreen('credits');
    }
  });
}

function renderWorldMap() {
  const shardCount = save.shards.filter(Boolean).length;
  const totalStars = Object.values(save.completed).reduce((s, c) => s + (c.stars || 0), 0);
  els.mapShards.textContent = '✦ ' + shardCount + ' / 4 Éclats';
  els.mapStars.textContent = '★ ' + totalStars;

  els.worldCards.innerHTML = '';
  WORLDS.forEach((w, wIdx) => {
    const unlocked = wIdx <= save.unlockedWorld;
    const card = document.createElement('div');
    card.className = 'world-card' + (unlocked ? '' : ' locked');
    card.style.borderTop = '3px solid ' + w.accent;
    card.innerHTML = `
      <div class="world-card-head">
        <div class="world-card-title">${wIdx + 1}. ${w.name}</div>
        <div class="world-card-tag">${wIdx < 4 ? (save.shards[wIdx] ? '✦ Éclat acquis' : w.powerName) : 'Drap 06340'}</div>
      </div>
      <p class="world-card-desc">${w.subtitle}</p>
      <div class="level-btns"></div>
    `;
    const btnWrap = card.querySelector('.level-btns');
    w.levels.forEach((lv, lIdx) => {
      const lvUnlocked = wIdx < save.unlockedWorld || (wIdx === save.unlockedWorld && lIdx <= save.unlockedLevel);
      const done = !!save.completed[wIdx + '-' + lIdx];
      const b = document.createElement('button');
      b.className = 'lvl-btn' + (done ? ' done' : '');
      b.disabled = !lvUnlocked;
      b.textContent = (done ? '✓ ' : '') + lv.shortName;
      b.addEventListener('click', () => {
        audio.unlock();
        startLevelWithCinematics(wIdx, lIdx, false);
      });
      btnWrap.appendChild(b);
    });
    els.worldCards.appendChild(card);
  });
}

// UI Button Wiring
document.getElementById('btnNewGame').addEventListener('click', () => {
  audio.unlock();
  save.started = true;
  persistSave(save);
  setScreen('play');
  els.hud.classList.add('hidden');
  els.touch.classList.add('hidden');
  cinematics.play('intro', () => startLevelWithCinematics(0, 0));
});

document.getElementById('btnContinue').addEventListener('click', () => {
  audio.unlock();
  startLevelWithCinematics(save.unlockedWorld, save.unlockedLevel, true);
});

document.getElementById('btnWorldMap').addEventListener('click', () => { audio.unlock(); setScreen('map'); });
document.getElementById('btnMapBack').addEventListener('click', () => setScreen('title'));
document.getElementById('btnCredits').addEventListener('click', () => setScreen('credits'));
document.getElementById('btnCreditsClose').addEventListener('click', () => setScreen('title'));

document.getElementById('btnHint').addEventListener('click', () => {
  if (engine.level) showToast('yasmine', 'Yasmine', engine.level.hint);
});

document.getElementById('btnPause').addEventListener('click', () => {
  if (screen !== 'play' || cinematics.active) return;
  engine.paused = true;
  els.pauseSubtitle.textContent = engine.level ? engine.level.name : '';
  setScreen('pause');
});
document.getElementById('btnResume').addEventListener('click', () => { engine.paused = false; setScreen('play'); });
document.getElementById('btnRestartLevel').addEventListener('click', () => {
  engine.loadLevel(engine.worldIndex, engine.levelIndex);
  setScreen('play');
});
document.getElementById('btnPauseMap').addEventListener('click', () => { engine.running = false; setScreen('map'); });
document.getElementById('btnPauseTitle').addEventListener('click', () => { engine.running = false; setScreen('title'); });

document.getElementById('btnNextLevel').addEventListener('click', () => {
  if (pendingNext) startLevelWithCinematics(pendingNext.w, pendingNext.l);
  else setScreen('map');
});
document.getElementById('btnCompleteMap').addEventListener('click', () => setScreen('map'));

// Settings Modal
const optMusic = document.getElementById('optMusic');
const optSfx = document.getElementById('optSfx');
const optVoice = document.getElementById('optVoice');
const optTouch = document.getElementById('optTouch');

function openSettings(from) {
  settingsReturnTo = from;
  optMusic.value = Math.round(settings.musicVol * 100);
  optSfx.value = Math.round(settings.sfxVol * 100);
  optVoice.checked = !!settings.voiceNarration;
  optTouch.value = settings.touchMode || 'auto';
  els.settings.classList.remove('hidden');
}

document.getElementById('btnTitleSettings').addEventListener('click', () => openSettings('title'));
document.getElementById('btnPauseSettings').addEventListener('click', () => openSettings('pause'));
document.getElementById('btnSettingsClose').addEventListener('click', () => {
  els.settings.classList.add('hidden');
  if (settingsReturnTo === 'play') els.touch.classList.toggle('hidden', !shouldShowTouch());
});

optMusic.addEventListener('input', () => {
  settings.musicVol = Number(optMusic.value) / 100;
  audio.setVolumes(settings.musicVol, settings.sfxVol);
  persistSettings(settings);
});
optSfx.addEventListener('input', () => {
  settings.sfxVol = Number(optSfx.value) / 100;
  audio.setVolumes(settings.musicVol, settings.sfxVol);
  persistSettings(settings);
});
optVoice.addEventListener('change', () => {
  settings.voiceNarration = optVoice.checked;
  audio.setVoiceNarration(settings.voiceNarration);
  persistSettings(settings);
});
optTouch.addEventListener('change', () => {
  settings.touchMode = optTouch.value;
  persistSettings(settings);
});
document.getElementById('btnResetSave').addEventListener('click', () => {
  save = resetSaveData();
  els.settings.classList.add('hidden');
  setScreen('title');
});

// Keyboard Controls (AZERTY ZQSD + WASD + Arrows)
const KEY_MAP = {
  ArrowLeft: 'left', KeyA: 'left', KeyQ: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', Space: 'jump', KeyW: 'jump', KeyZ: 'jump',
  KeyJ: 'attack', KeyX: 'attack', ControlLeft: 'attack', ControlRight: 'attack',
  KeyE: 'action', KeyK: 'action', ShiftLeft: 'action', ShiftRight: 'action'
};

window.addEventListener('keydown', (e) => {
  audio.unlock();
  if (cinematics.active) {
    if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); cinematics.advance(); }
    if (e.code === 'Escape') { e.preventDefault(); cinematics.skip(); }
    return;
  }
  if (e.code === 'KeyP' || e.code === 'Escape') {
    if (screen === 'play') { engine.paused = true; els.pauseSubtitle.textContent = engine.level?.name || ''; setScreen('pause'); }
    else if (screen === 'pause') { engine.paused = false; setScreen('play'); }
    return;
  }
  if (e.code === 'KeyH' && screen === 'play' && engine.level) {
    showToast('yasmine', 'Yasmine', engine.level.hint);
    return;
  }
  const act = KEY_MAP[e.code];
  if (act) {
    e.preventDefault();
    engine.input[act] = true;
  }
});

window.addEventListener('keyup', (e) => {
  const act = KEY_MAP[e.code];
  if (act) engine.input[act] = false;
});

// Multi-Touch Controls (pointerId tracked so left/right + jump + attack work simultaneously!)
const activePointers = new Map();
document.querySelectorAll('#touchControls .tbtn').forEach((btn) => {
  const action = btn.dataset.action;
  const press = (e) => {
    e.preventDefault();
    audio.unlock();
    activePointers.set(e.pointerId, { action, btn });
    engine.input[action] = true;
    btn.classList.add('active');
    try { btn.setPointerCapture(e.pointerId); } catch {}
  };
  const release = (e) => {
    const info = activePointers.get(e.pointerId);
    if (info) {
      activePointers.delete(e.pointerId);
      const stillHeld = Array.from(activePointers.values()).some((x) => x.action === info.action);
      if (!stillHeld) {
        engine.input[info.action] = false;
        info.btn.classList.remove('active');
      }
    }
  };
  btn.addEventListener('pointerdown', press);
  btn.addEventListener('pointerup', release);
  btn.addEventListener('pointercancel', release);
});

window.addEventListener('resize', () => {
  if (screen === 'play') els.touch.classList.toggle('hidden', !shouldShowTouch());
});

// Main 60 FPS Animation Loop
let lastTs = performance.now();
function frame(ts) {
  const dt = Math.min((ts - lastTs) / 1000, 0.05);
  lastTs = ts;
  if (cinematics.active) {
    cinematics.update(dt);
    renderer.render(engine.getRenderState(), cinematics.getStageState());
  } else {
    engine.step(dt);
    renderer.render(engine.getRenderState(), null);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
setScreen('title');

// Test & Debug Hook (used by automated Playwright verification suite)
window.__NESRINE_DEBUG__ = {
  getState: () => ({
    screen,
    cinematicActive: cinematics.active,
    worldIndex: engine.worldIndex,
    levelIndex: engine.levelIndex,
    fps: engine.fps,
    player: engine.player ? {
      x: engine.player.x, y: engine.player.y, vx: engine.player.vx, vy: engine.player.vy,
      facing: engine.player.facing, grounded: engine.player.grounded, jumpsLeft: engine.player.jumpsLeft,
      hp: engine.player.hp, animState: engine.player.animState, collected: engine.player.collected
    } : null,
    enemies: (engine.level?.enemies || []).map((e) => ({ x: e.x, y: e.y, vx: e.vx, facing: e.facing, alive: e.alive, type: e.type })),
    boss: engine.level?.boss ? { name: engine.level.boss.name, hp: engine.level.boss.hp, maxHp: engine.level.boss.maxHp, phase: engine.level.boss.phase, alive: engine.level.boss.alive } : null,
    puzzle: engine.level?.puzzle ? { type: engine.level.puzzle.type, solved: engine.level.puzzle.solved } : null
  }),
  loadLevel: (w, l) => { cinematics.skip(); els.hudToast.classList.add('hidden'); engine.loadLevel(w, l); setScreen('play'); },
  playCinematic: (id) => { setScreen('play'); els.hud.classList.add('hidden'); els.touch.classList.add('hidden'); cinematics.play(id, () => setScreen('play')); },
  skipCinematic: () => cinematics.skip(),
  advanceCinematic: () => cinematics.advance(),
  teleportPlayer: (x, y) => { if (engine.player) { engine.player.x = x; engine.player.y = y; engine.player.vx = 0; engine.player.vy = 0; } },
  solvePuzzle: () => {
    const pz = engine.level?.puzzle;
    if (!pz) return false;
    (pz.nodes || []).forEach((n) => { n.active = true; });
    (pz.plates || []).forEach((pl) => { pl.active = true; });
    pz.solved = true;
    engine._notifyHud();
    return true;
  },
  damageBoss: (n = 1) => engine.damageBoss(n),
  setInput: (k, v) => { engine.input[k] = v; },
  unlockAll: () => { save.unlockedWorld = 4; save.unlockedLevel = 0; save.shards = [true, true, true, true]; persistSave(save); }
};
