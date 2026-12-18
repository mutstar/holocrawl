// ID Gen 2 holoro Tartarus + Dis Hell Pure-1x Forge Sprite Loader (40/40)
const ID_HOLORO_FORGE_GROUPS = {
  arch: [
    'wall_tartarus_0', 'wall_tartarus_1', 'wall_tartarus_2',
    'wall_tartarus_vert_0', 'wall_tartarus_vert_1', 'wall_tartarus_vert_2',
    'wall_dis_0', 'wall_dis_1', 'wall_dis_2',
    'wall_dis_vert_0', 'wall_dis_vert_1', 'wall_dis_vert_2',
    'wall_peacock_glass_0', 'wall_peacock_glass_1', 'wall_peacock_glass_2',
    'wall_peacock_glass_vert_0', 'wall_peacock_glass_vert_1', 'wall_peacock_glass_vert_2',
    'tartarus_door_closed', 'tartarus_door_open',
    'dis_door_closed', 'dis_door_open',
  ],
  statues: [
    'ollie_statue', 'anya_statue', 'reine_statue',
    'holoro_rune_shrine', 'udin_zombie_shrine', 'anya_kris_monolith',
  ],
  portals: [
    'hell_return_vestibule', 'holoro_descent_stair', 'ollie_sword_gravestone',
    'dis_iron_blade_pillar', 'reine_peacock_harpshrine', 'tartarus_soul_trap',
  ],
  props: [
    'ollie_chess_pedestal', 'tartarus_crimson_brazier', 'reine_teal_brazier',
    'dis_blade_rack', 'holoro_treasury_coffer', 'holoro_floor_mosaic',
  ],
};

const ID_HOLORO_FORGE_NAMES = [
  ...ID_HOLORO_FORGE_GROUPS.arch,
  ...ID_HOLORO_FORGE_GROUPS.statues,
  ...ID_HOLORO_FORGE_GROUPS.portals,
  ...ID_HOLORO_FORGE_GROUPS.props,
];

function loadIdHoloroForgeSprites(basePath = 'assets/forge') {
  const ver = 'holorov2';
  const out = {};
  return Promise.all(ID_HOLORO_FORGE_NAMES.map(name => new Promise(resolve => {
    const img = new Image();
    img.onload = () => { out[name] = img; resolve(); };
    img.onerror = () => resolve();
    img.src = `${basePath}/${name}.png?v=${ver}`;
  }))).then(() => out);
}
