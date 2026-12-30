// Preloader for chroma-keyed RGBA sprites, with retries.
// A failed request (dropped connection, stale cache miss) is retried, and callers
// can tell "still loading" from "loaded" so the renderer can draw a fallback.

const SPRITE_KEYS = [
  'nesrine_idle', 'nesrine_idle_0', 'nesrine_idle_1', 'nesrine_idle_2',
  'nesrine_run', 'nesrine_run_0', 'nesrine_run_1', 'nesrine_run_2', 'nesrine_run_3',
  'nesrine_run_4', 'nesrine_run_5', 'nesrine_run_6', 'nesrine_run_7',
  'nesrine_jump', 'nesrine_fall',
  'nesrine_attack', 'nesrine_attack_0', 'nesrine_attack_1', 'nesrine_attack_2',
  'yasmine', 'yasmine_walk_0', 'yasmine_walk_1',
  'marouan', 'marouan_walk_0', 'marouan_walk_1',
  'family_parent', 'family_child',
  'boss0_malakor', 'enemy_book', 'enemy_armor', 'enemy_gargoyle',
  'boss1_drakeclat', 'enemy_spiky', 'enemy_sparkbee', 'enemy_mossgolem',
  'boss2_vipersang', 'enemy_shadowmask', 'enemy_mistlancer', 'enemy_spintop',
  'boss3_vexor', 'enemy_motodrone', 'enemy_mechabee', 'enemy_crabclaw'
];

const cache = new Map();
const attempts = new Map();
const MAX_ATTEMPTS = 6;

function load(key) {
  const img = new Image();
  img.decoding = 'async';
  const n = (attempts.get(key) || 0) + 1;
  attempts.set(key, n);
  img.onerror = () => {
    if (n < MAX_ATTEMPTS) {
      setTimeout(() => load(key), 250 * n);
    }
  };
  // cache-bust retries so a failed/partial cached response is not reused
  img.src = './assets/sprites/' + key + '.png' + (n > 1 ? '?r=' + n : '');
  cache.set(key, img);
}

export function preloadSprites() {
  for (const key of SPRITE_KEYS) load(key);
}

export function getSprite(key) {
  const img = cache.get(key);
  if (img && img.complete && img.naturalWidth > 0) return img;
  // Retry if the browser finished with an error (complete but empty)
  if (img && img.complete && img.naturalWidth === 0 && (attempts.get(key) || 0) < MAX_ATTEMPTS) {
    load(key);
  }
  return null;
}

preloadSprites();
