const SAVE_KEY = 'nesrine_aventure_save_v1';
const SETTINGS_KEY = 'nesrine_aventure_settings_v1';

export function defaultSave() {
  return {
    started: false,
    introSeen: false,
    unlockedWorld: 0,
    unlockedLevel: 0,
    completed: {},   // "w-l": { stars, maxStars }
    shards: [false, false, false, false],
    endingSeen: false
  };
}

export function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultSave();
    return { ...defaultSave(), ...JSON.parse(raw) };
  } catch {
    return defaultSave();
  }
}

export function persistSave(save) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {}
}

export function resetSaveData() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {}
  return defaultSave();
}

export function defaultSettings() {
  return {
    musicVol: 0.65,
    sfxVol: 0.80,
    voiceNarration: false,
    touchMode: 'auto'
  };
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaultSettings();
    return { ...defaultSettings(), ...JSON.parse(raw) };
  } catch {
    return defaultSettings();
  }
}

export function persistSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {}
}
