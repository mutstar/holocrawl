// EN Pandemonium I — EN Promise (IRyS · Ouro Kronii · Hakos Baelz) Pure-1x Forge Sprite Loader (45/45)
const EN_PROMISE_FORGE_GROUPS = {
  arch: [
    'wall_nephilim_0', 'wall_nephilim_1', 'wall_nephilim_2',
    'wall_nephilim_vert_0', 'wall_nephilim_vert_1', 'wall_nephilim_vert_2',
    'wall_chrono_0', 'wall_chrono_1', 'wall_chrono_2',
    'wall_chrono_vert_0', 'wall_chrono_vert_1', 'wall_chrono_vert_2',
    'wall_chaos_0', 'wall_chaos_1', 'wall_chaos_2',
    'wall_chaos_vert_0', 'wall_chaos_vert_1', 'wall_chaos_vert_2',
    'wall_prism_glass_0', 'wall_prism_glass_1', 'wall_prism_glass_2',
    'wall_prism_glass_vert_0', 'wall_prism_glass_vert_1', 'wall_prism_glass_vert_2',
    'promise_door_closed', 'promise_door_open',
    'chaos_door_closed', 'chaos_door_open',
  ],
  statues: [
    'irys_statue', 'kronii_statue', 'baelz_statue',
    'promise_rune_shrine', 'bloom_gloom_shrine', 'boros_clock_shrine',
  ],
  portals: [
    'pan_exit_portal', 'pan_transit_portal', 'kronii_clock_monolith',
    'baelz_dice_altar', 'chaos_warp_trap',
  ],
  props: [
    'irys_crystal_pillar', 'nephilim_brazier', 'chrono_gear_brazier',
    'baelz_chaos_brazier', 'promise_treasury_coffer', 'promise_floor_mosaic',
  ],
};

const EN_PROMISE_FORGE_NAMES = [
  ...EN_PROMISE_FORGE_GROUPS.arch,
  ...EN_PROMISE_FORGE_GROUPS.statues,
  ...EN_PROMISE_FORGE_GROUPS.portals,
  ...EN_PROMISE_FORGE_GROUPS.props,
];

function loadEnPromiseForgeSprites(basePath = 'assets/forge') {
  const qs = new URLSearchParams(location.search);
  if (qs.get('art') === 'code') return Promise.resolve({});
  const ver = 'promv1';
  const out = {};
  return Promise.all(EN_PROMISE_FORGE_NAMES.map(name => new Promise(resolve => {
    const img = new Image();
    img.onload = () => { out[name] = img; resolve(); };
    img.onerror = () => resolve();
    img.src = `${basePath}/${name}.png?v=${ver}`;
  }))).then(() => out);
}
