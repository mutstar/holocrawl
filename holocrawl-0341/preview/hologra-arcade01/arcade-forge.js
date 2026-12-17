// HoloGra Shopping Arcade 1-3F (DCSS 0.34.1 Orcish Mines + Elven Halls Combined Equivalent)
// Pure-1x gpt-6.3-astra Asset Registry (48/48: 22 arch/walls/glass/doors + 14 arcade shops/props + 12 3F vault/blade props)
const ARCADE_ASSET_BASE = (() => {
  const s = document.currentScript && document.currentScript.src;
  return s ? s.replace(/[^/]*$/, '') + 'assets/forge/' : 'assets/forge/';
})();

const ARCADE_FORGE_ENABLED = new URLSearchParams(location.search).get('art') !== 'code';

const ARCADE_FORGE_GROUPS = {
  arch: [
    'wall_arcade_0',
    'wall_arcade_1',
    'wall_arcade_2',
    'wall_arcade_vert_0',
    'wall_arcade_vert_1',
    'wall_arcade_vert_2',
    'arcade_door_closed',
    'arcade_door_open',
    'wall_vault_0',
    'wall_vault_1',
    'wall_vault_2',
    'wall_vault_vert_0',
    'wall_vault_vert_1',
    'wall_vault_vert_2',
    'wall_vault_glass_0',
    'wall_vault_glass_1',
    'wall_vault_glass_2',
    'wall_vault_glass_vert_0',
    'wall_vault_glass_vert_1',
    'wall_vault_glass_vert_2',
    'vault_door_closed',
    'vault_door_open',
  ],
  shops: [
    'shop_weapon',
    'shop_armour',
    'shop_potion',
    'shop_goods',
    'shop_book',
    'arcade_sign_arch',
    'vault_stair_portal',
  ],
  arcadeProps: [
    'arcade_vending',
    'arcade_broken_window',
    'arcade_notice_board',
    'arcade_shutter_closed',
    'arcade_street_lamp',
    'arcade_cardboard_stack',
    'arcade_prop_cart',
    'arcade_benches',
  ],
  vaultProps: [
    'vault_blade_case',
    'vault_blade_rack',
    'vault_treasure_chest',
    'vault_artefact_pedestal',
    'vault_grimoire_lectern',
    'vault_crystal_pillar',
    'vault_prop_showcase',
    'vault_magic_brazier',
    'vault_carpet_crest',
    'vault_broken_portal_frame',
    'vault_gold_pile',
  ],
};

const ARCADE_FORGE_NAMES = [
  ...ARCADE_FORGE_GROUPS.arch,
  ...ARCADE_FORGE_GROUPS.shops,
  ...ARCADE_FORGE_GROUPS.arcadeProps,
  ...ARCADE_FORGE_GROUPS.vaultProps,
];

window.ARCADE_FORGE_GROUPS = ARCADE_FORGE_GROUPS;
window.ARCADE_FORGE_NAMES = ARCADE_FORGE_NAMES;
window.ARCADE_FORGE_ENABLED = ARCADE_FORGE_ENABLED;

async function loadArcadeForgeSprites() {
  if (!ARCADE_FORGE_ENABLED) {
    window.ARCADE_FORGE_MAP = {};
    return {};
  }
  const entries = await Promise.all(ARCADE_FORGE_NAMES.map(name => new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve([name, img.naturalWidth > 0 ? img : null]);
    img.onerror = () => resolve([name, null]);
    img.src = `${ARCADE_ASSET_BASE}${name}.png?v=arcade63v2`;
  })));
  const map = {};
  for (const [k, v] of entries) if (v) map[k] = v;
  window.ARCADE_FORGE_MAP = map;
  return map;
}
