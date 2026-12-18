// Ninomae Ina'nis's Ancient Abyss 1-3F (DCSS 0.34.1 Abyss Equivalent · 1 Rune · Abyssal Rune)
// Pure-1x gpt-6.3-astra Asset Registry (40/40: 22 seamless abyss/eldritch/rift walls & doors + 6 statues/shrines + 6 portals/hazards + 6 studio/WAH props)
const INA_ABYSS_ASSET_BASE = (() => {
  const s = document.currentScript && document.currentScript.src;
  return s ? s.replace(/[^/]*$/, '') + 'assets/forge/' : 'assets/forge/';
})();

const INA_ABYSS_FORGE_ENABLED = new URLSearchParams(location.search).get('art') !== 'code';

const INA_ABYSS_FORGE_GROUPS = {
  arch: [
    'wall_abyss_0',
    'wall_abyss_1',
    'wall_abyss_2',
    'wall_abyss_vert_0',
    'wall_abyss_vert_1',
    'wall_abyss_vert_2',
    'wall_eldritch_0',
    'wall_eldritch_1',
    'wall_eldritch_2',
    'wall_eldritch_vert_0',
    'wall_eldritch_vert_1',
    'wall_eldritch_vert_2',
    'wall_rift_0',
    'wall_rift_1',
    'wall_rift_2',
    'wall_rift_vert_0',
    'wall_rift_vert_1',
    'wall_rift_vert_2',
    'abyss_door_closed',
    'abyss_door_open',
    'eldritch_door_closed',
    'eldritch_door_open',
  ],
  statues: [
    'ina_statue_default',
    'ina_statue_artist',
    'takodachi_statue',
    'takodachi_cookie_shrine',
    'aochan_altar',
    'ina_abyssal_rune_shrine',
  ],
  portals: [
    'abyss_exit_rift',
    'abyss_descent_fissure',
    'abyss_fake_exit',
    'void_tentacle_pillar',
    'abyss_eye_obelisk',
    'abyss_void_trap',
  ],
  studio: [
    'ina_art_easel',
    'ina_crowbar_rack',
    'tako_cookie_jar',
    'abyss_ink_brazier',
    'abyss_halo_brazier',
    'ina_floor_crest',
  ],
};

const INA_ABYSS_FORGE_NAMES = [
  ...INA_ABYSS_FORGE_GROUPS.arch,
  ...INA_ABYSS_FORGE_GROUPS.statues,
  ...INA_ABYSS_FORGE_GROUPS.portals,
  ...INA_ABYSS_FORGE_GROUPS.studio,
];

window.INA_ABYSS_FORGE_GROUPS = INA_ABYSS_FORGE_GROUPS;
window.INA_ABYSS_FORGE_NAMES = INA_ABYSS_FORGE_NAMES;
window.INA_ABYSS_FORGE_ENABLED = INA_ABYSS_FORGE_ENABLED;

async function loadInaAbyssForgeSprites() {
  if (!INA_ABYSS_FORGE_ENABLED) {
    window.INA_ABYSS_FORGE_MAP = {};
    return {};
  }
  const entries = await Promise.all(INA_ABYSS_FORGE_NAMES.map(name => new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve([name, img.naturalWidth > 0 ? img : null]);
    img.onerror = () => resolve([name, null]);
    img.src = `${INA_ABYSS_ASSET_BASE}${name}.png?v=ina63v5`;
  })));
  const map = {};
  for (const [k, v] of entries) if (v) map[k] = v;
  window.INA_ABYSS_FORGE_MAP = map;
  return map;
}
