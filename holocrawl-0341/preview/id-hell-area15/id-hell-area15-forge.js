// ID Hell Vestibule + ID Gen 1 AREA 15 Eclipse Hell Pure-1x Forge Sprite Loader (40/40)
// 18 seamless 6.3 walls (Vestibule volcanic iron + AREA 15 lunar eclipse + translucent alien prism glass H/V)
// + 4 exact 28x31 doors + 3 locked 50px 2-head SD ID Gen 1 statues (Moona, Risu, Iofi)
// + 3 focal shrines + 4 Hell gateways + one-way descent + curse trap + 6 AREA 15 props/mosaic!
const ID_AREA15_FORGE_GROUPS = {
  arch: [
    'wall_vestibule_0', 'wall_vestibule_1', 'wall_vestibule_2',
    'wall_vestibule_vert_0', 'wall_vestibule_vert_1', 'wall_vestibule_vert_2',
    'wall_eclipse_0', 'wall_eclipse_1', 'wall_eclipse_2',
    'wall_eclipse_vert_0', 'wall_eclipse_vert_1', 'wall_eclipse_vert_2',
    'wall_alien_glass_0', 'wall_alien_glass_1', 'wall_alien_glass_2',
    'wall_alien_glass_vert_0', 'wall_alien_glass_vert_1', 'wall_alien_glass_vert_2',
    'vestibule_door_closed', 'vestibule_door_open',
    'eclipse_door_closed', 'eclipse_door_open',
  ],
  statues: [
    'moona_statue', 'risu_statue', 'iofi_statue',
    'geryon_horn_altar', 'area15_eclipse_rune_shrine', 'moonabito_shrine',
  ],
  portals: [
    'hell_gate_area15', 'hell_gate_holoro', 'hell_gate_h3ro',
    'hell_exit_portal', 'hell_return_vestibule', 'hell_descent_stair', 'eclipse_curse_trap',
  ],
  props: [
    'lunar_crescent_pillar', 'risu_acorn_brazier', 'moona_eclipse_brazier',
    'iofi_ufo_beacon', 'hell_treasury_chest', 'area15_floor_mosaic',
  ],
};

const ID_AREA15_FORGE_NAMES = [
  ...ID_AREA15_FORGE_GROUPS.arch,
  ...ID_AREA15_FORGE_GROUPS.statues,
  ...ID_AREA15_FORGE_GROUPS.portals,
  ...ID_AREA15_FORGE_GROUPS.props,
];

function loadIdArea15ForgeSprites(basePath = 'assets/forge') {
  const ver = 'area15v2';
  const out = {};
  return Promise.all(ID_AREA15_FORGE_NAMES.map(name => new Promise(resolve => {
    const img = new Image();
    img.onload = () => { out[name] = img; resolve(); };
    img.onerror = () => resolve();
    img.src = `${basePath}/${name}.png?v=${ver}`;
  }))).then(() => out);
}
