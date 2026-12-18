// ID Gen 3 holoh3ro Gehenna + Cocytus Hell Pure-1x Forge Sprite Loader (40/40)
const ID_H3RO_FORGE_GROUPS = {
  arch: [
    'wall_forge_0', 'wall_forge_1', 'wall_forge_2',
    'wall_forge_vert_0', 'wall_forge_vert_1', 'wall_forge_vert_2',
    'wall_glacier_0', 'wall_glacier_1', 'wall_glacier_2',
    'wall_glacier_vert_0', 'wall_glacier_vert_1', 'wall_glacier_vert_2',
    'wall_storm_glass_0', 'wall_storm_glass_1', 'wall_storm_glass_2',
    'wall_storm_glass_vert_0', 'wall_storm_glass_vert_1', 'wall_storm_glass_vert_2',
    'forge_door_closed', 'forge_door_open',
    'glacier_door_closed', 'glacier_door_open',
  ],
  statues: [
    'kaela_statue', 'kobo_statue', 'zeta_statue',
    'h3ro_rune_shrine', 'kaela_anvil_altar', 'kobo_rain_shrine',
  ],
  portals: [
    'hell_return_vestibule', 'h3ro_descent_stair', 'zeta_spy_terminal',
    'forge_magma_pillar', 'glacier_storm_pillar', 'thermal_shock_trap',
  ],
  props: [
    'kaela_smelter_pot', 'forge_lava_brazier', 'kobo_storm_brazier',
    'zeta_agent_case', 'h3ro_treasury_coffer', 'h3ro_floor_mosaic',
  ],
};

const ID_H3RO_FORGE_NAMES = [
  ...ID_H3RO_FORGE_GROUPS.arch,
  ...ID_H3RO_FORGE_GROUPS.statues,
  ...ID_H3RO_FORGE_GROUPS.portals,
  ...ID_H3RO_FORGE_GROUPS.props,
];

function loadIdH3roForgeSprites(basePath = 'assets/forge') {
  const ver = 'h3rov2';
  const out = {};
  return Promise.all(ID_H3RO_FORGE_NAMES.map(name => new Promise(resolve => {
    const img = new Image();
    img.onload = () => { out[name] = img; resolve(); };
    img.onerror = () => resolve();
    img.src = `${basePath}/${name}.png?v=${ver}`;
  }))).then(() => out);
}
