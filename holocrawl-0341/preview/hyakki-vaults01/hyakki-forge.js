// Nakiri Ayame's Hyakki Castle 1-3F (DCSS 0.34.1 Vaults Equivalent · 1 Rune · Sengoku Fortress)
// Pure-1x gpt-6.3-astra Asset Registry (40/40: 22 seamless walls/shoji/doors + 4 statues/shrine + 8 garrison + 6 palace)
const HYAKKI_ASSET_BASE = (() => {
  const s = document.currentScript && document.currentScript.src;
  return s ? s.replace(/[^/]*$/, '') + 'assets/forge/' : 'assets/forge/';
})();

const HYAKKI_FORGE_ENABLED = new URLSearchParams(location.search).get('art') !== 'code';

const HYAKKI_FORGE_GROUPS = {
  arch: [
    'wall_castle_0',
    'wall_castle_1',
    'wall_castle_2',
    'wall_castle_vert_0',
    'wall_castle_vert_1',
    'wall_castle_vert_2',
    'wall_keep_0',
    'wall_keep_1',
    'wall_keep_2',
    'wall_keep_vert_0',
    'wall_keep_vert_1',
    'wall_keep_vert_2',
    'wall_shoji_0',
    'wall_shoji_1',
    'wall_shoji_2',
    'wall_shoji_vert_0',
    'wall_shoji_vert_1',
    'wall_shoji_vert_2',
    'castle_door_closed',
    'castle_door_open',
    'fusuma_door_closed',
    'fusuma_door_open',
  ],
  statues: [
    'ayame_statue_default',
    'ayame_statue_kimono',
    'poyoyo_lantern_statue',
    'hyakki_rune_shrine',
  ],
  garrison: [
    'ayame_sword_stand',
    'sengoku_armor_stand',
    'samurai_weapon_rack',
    'war_drum_taiko',
    'hyakki_nobori_banner',
    'oni_mask_wall',
    'onibi_brazier_karma',
    'onibi_brazier_shiranui',
  ],
  palace: [
    'gold_byobu_screen',
    'lacquer_treasure_chest',
    'shogun_floor_crest',
    'castle_lantern_stone',
    'castle_bonsai_pine',
    'tomb_crypt_gate',
  ],
};

const HYAKKI_FORGE_NAMES = [
  ...HYAKKI_FORGE_GROUPS.arch,
  ...HYAKKI_FORGE_GROUPS.statues,
  ...HYAKKI_FORGE_GROUPS.garrison,
  ...HYAKKI_FORGE_GROUPS.palace,
];

window.HYAKKI_FORGE_GROUPS = HYAKKI_FORGE_GROUPS;
window.HYAKKI_FORGE_NAMES = HYAKKI_FORGE_NAMES;
window.HYAKKI_FORGE_ENABLED = HYAKKI_FORGE_ENABLED;

async function loadHyakkiForgeSprites() {
  if (!HYAKKI_FORGE_ENABLED) {
    window.HYAKKI_FORGE_MAP = {};
    return {};
  }
  const entries = await Promise.all(HYAKKI_FORGE_NAMES.map(name => new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve([name, img.naturalWidth > 0 ? img : null]);
    img.onerror = () => resolve([name, null]);
    img.src = `${HYAKKI_ASSET_BASE}${name}.png?v=hyakki63v1`;
  })));
  const map = {};
  for (const [k, v] of entries) if (v) map[k] = v;
  window.HYAKKI_FORGE_MAP = map;
  return map;
}
