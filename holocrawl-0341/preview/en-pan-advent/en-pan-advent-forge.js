// EN Pandemonium II — EN Advent (Koseki Bijou · Nerissa Ravencroft · Fuwawa & Mococo Abyssgard + Shiori Novella) Pure-1x Forge Sprite Loader (54/54)
const EN_ADVENT_FORGE_GROUPS = {
  arch: [
    'wall_crystal_0', 'wall_crystal_1', 'wall_crystal_2',
    'wall_crystal_vert_0', 'wall_crystal_vert_1', 'wall_crystal_vert_2',
    'wall_raven_0', 'wall_raven_1', 'wall_raven_2',
    'wall_raven_vert_0', 'wall_raven_vert_1', 'wall_raven_vert_2',
    'wall_cell_0', 'wall_cell_1', 'wall_cell_2',
    'wall_cell_vert_0', 'wall_cell_vert_1', 'wall_cell_vert_2',
    'wall_advent_glass_0', 'wall_advent_glass_1', 'wall_advent_glass_2',
    'wall_advent_glass_vert_0', 'wall_advent_glass_vert_1', 'wall_advent_glass_vert_2',
    'wall_prison_bars_0', 'wall_prison_bars_1', 'wall_prison_bars_2',
    'wall_prison_bars_vert_0', 'wall_prison_bars_vert_1', 'wall_prison_bars_vert_2',
    'crystal_door_closed', 'crystal_door_open',
    'prison_door_closed', 'prison_door_open',
  ],
  statues: [
    'shiori_statue', 'bijou_statue', 'nerissa_statue',
    'fuwawa_statue', 'mococo_statue', 'advent_rune_shrine',
  ],
  shrines: [
    'pebble_crystal_shrine', 'jailbird_organ_shrine', 'pero_ruffian_shrine',
    'pan_exit_portal', 'pan_transit_portal', 'advent_chain_trap',
  ],
  props: [
    'bijou_crystal_blade', 'nerissa_tuning_pillar', 'fuwamoco_cell_shackle',
    'bijou_gem_brazier', 'nerissa_sound_brazier', 'fuwamoco_twin_brazier',
    'advent_treasury_coffer', 'advent_floor_mosaic',
  ],
};

const EN_ADVENT_FORGE_NAMES = [
  ...EN_ADVENT_FORGE_GROUPS.arch,
  ...EN_ADVENT_FORGE_GROUPS.statues,
  ...EN_ADVENT_FORGE_GROUPS.shrines,
  ...EN_ADVENT_FORGE_GROUPS.props,
];

function loadEnAdventForgeSprites(basePath = 'assets/forge') {
  const qs = new URLSearchParams(location.search);
  if (qs.get('art') === 'code') return Promise.resolve({});
  const ver = 'advv3';
  const out = {};
  return Promise.all(EN_ADVENT_FORGE_NAMES.map(name => new Promise(resolve => {
    const img = new Image();
    img.onload = () => { out[name] = img; resolve(); };
    img.onerror = () => resolve();
    img.src = `${basePath}/${name}.png?v=${ver}`;
  }))).then(() => out);
}
