// Preloader for all 24 chroma-keyed RGBA character, companion, enemy & boss sprites

const SPRITE_KEYS = [
  'nesrine_idle', 'marouan_walk_1', 'marouan_walk_0', 'yasmine_walk_1', 'yasmine_walk_0', 'nesrine_attack_2', 'nesrine_attack_1', 'nesrine_attack_0', 'nesrine_fall', 'nesrine_run_7', 'nesrine_run_6', 'nesrine_run_5', 'nesrine_run_4', 'nesrine_run_3', 'nesrine_run_2', 'nesrine_run_1', 'nesrine_run_0', 'nesrine_idle_2', 'nesrine_idle_1', 'nesrine_idle_0', 'nesrine_run', 'nesrine_jump', 'nesrine_attack',
  'yasmine', 'marouan', 'family_parent', 'family_child',
  'boss0_malakor', 'enemy_book', 'enemy_armor', 'enemy_gargoyle',
  'boss1_drakeclat', 'enemy_spiky', 'enemy_sparkbee', 'enemy_mossgolem',
  'boss2_vipersang', 'enemy_shadowmask', 'enemy_mistlancer', 'enemy_spintop',
  'boss3_vexor', 'enemy_motodrone', 'enemy_mechabee', 'enemy_crabclaw'
];

const cache = new Map();

export function preloadSprites() {
  for (const key of SPRITE_KEYS) {
    const img = new Image();
    img.decoding = 'async';
    img.src = './assets/sprites/' + key + '.png';
    cache.set(key, img);
  }
}

export function getSprite(key) {
  const img = cache.get(key);
  if (img && img.complete && img.naturalWidth > 0) return img;
  return null;
}

preloadSprites();
