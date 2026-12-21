// EN Pandemonium III — EN Justice (Elizabeth Rose Bloodflame · Gigi Murin · Raora Panthera + Cecilia Immergreen) Pure-1x Forge Sprite Loader (47/47)
const EN_JUSTICE_FORGE_GROUPS = {
  arch: [
    'wall_atelier_0', 'wall_atelier_1', 'wall_atelier_2',
    'wall_atelier_vert_0', 'wall_atelier_vert_1', 'wall_atelier_vert_2',
    'wall_gremlin_0', 'wall_gremlin_1', 'wall_gremlin_2',
    'wall_gremlin_vert_0', 'wall_gremlin_vert_1', 'wall_gremlin_vert_2',
    'wall_scarlet_0', 'wall_scarlet_1', 'wall_scarlet_2',
    'wall_scarlet_vert_0', 'wall_scarlet_vert_1', 'wall_scarlet_vert_2',
    'wall_justice_glass_0', 'wall_justice_glass_1', 'wall_justice_glass_2',
    'wall_justice_glass_vert_0', 'wall_justice_glass_vert_1', 'wall_justice_glass_vert_2',
    'justice_door_closed', 'justice_door_open',
    'gremlin_door_closed', 'gremlin_door_open',
  ],
  statues: [
    'elizabeth_statue', 'cecilia_statue', 'raora_statue',
    'gigi_statue', 'justice_rune_shrine',
  ],
  shrines: [
    'chattini_easel_shrine', 'grem_gauntlet_shrine', 'rose_flame_shrine',
    'pan_exit_portal', 'pan_transit_portal', 'justice_seal_trap',
  ],
  props: [
    'raora_canvas_pillar', 'gigi_chase_beacon', 'thorn_blade_monolith',
    'raora_rose_brazier', 'gigi_amber_brazier', 'elizabeth_blue_brazier',
    'justice_treasury_coffer', 'justice_floor_mosaic',
  ],
};

const EN_JUSTICE_FORGE_NAMES = [
  ...EN_JUSTICE_FORGE_GROUPS.arch,
  ...EN_JUSTICE_FORGE_GROUPS.statues,
  ...EN_JUSTICE_FORGE_GROUPS.shrines,
  ...EN_JUSTICE_FORGE_GROUPS.props,
];

function loadEnJusticeForgeSprites(basePath = 'assets/forge') {
  const qs = new URLSearchParams(location.search);
  if (qs.get('art') === 'code') return Promise.resolve({});
  const ver = 'justv1';
  const out = {};
  return Promise.all(EN_JUSTICE_FORGE_NAMES.map(name => new Promise(resolve => {
    const img = new Image();
    img.onload = () => { out[name] = img; resolve(); };
    img.onerror = () => resolve();
    img.src = `${basePath}/${name}.png?v=${ver}`;
  }))).then(() => out);
}
