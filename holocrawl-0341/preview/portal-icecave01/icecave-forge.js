// =========================================================================
// Lamy's Eternal Snow Sake Cellar (DCSS Ice Cave · D:11-13+ Timed Portal)
// Pure 1x gpt-6.3-astra Sprite Forge Loader (36/36 assets, ?art=code fallback)
// =========================================================================
(function () {
  const params = new URLSearchParams(location.search);
  const CODE_ONLY = params.get('art') === 'code';
  const BASE = 'assets/forge/';
  const CACHE_BUST = 'v=icecave63sd1';

  const MANIFEST = [
    // 1. Seamless Glacial Ice Block Walls & Translucent Crystal Observation Walls (12)
    'wall_ice_0', 'wall_ice_1', 'wall_ice_2',
    'wall_vert_0', 'wall_vert_1', 'wall_vert_2',
    'wall_crystal_face_0', 'wall_crystal_face_1', 'wall_crystal_face_2',
    'wall_crystal_vert_0', 'wall_crystal_vert_1', 'wall_crystal_vert_2',
    // 2. D-1 locked symmetric Glacial Sake Cellar double doors & Ice Cave gateways (4)
    'door_ice_closed', 'door_ice_open',
    'enter_ice_cave_holo', 'exit_ice_cave_holo',
    // 3. Official Yukihana Lamy, Daifuku, Yukimin, Yukiyozuki Sake & DCSS Ice Cave Props (20)
    'ice_yukiyozuki_altar',
    'ice_lamy_default_statue',
    'ice_lamy_kimono_statue',
    'ice_daifuku_statue',
    'ice_yukimin_statue',
    'ice_yukimin_trio',
    'ice_sake_barrel_rack',
    'ice_sake_chiller',
    'ice_tasting_bar',
    'ice_crystal_statue',
    'ice_orange_crystal_statue',
    'ice_vapour_vent',
    'ice_transporter_pad',
    'ice_frost_chest',
    'ice_snowflake_lamp',
    'ice_icicle_brazier',
    'ice_snow_bench',
    'ice_sake_crate',
    'ice_wall_holo_crest',
    'ice_wall_sconce',
  ];

  const sprites = Object.create(null);
  let readyResolve;
  const readyPromise = new Promise(res => { readyResolve = res; });

  window.ICECAVE_FORGE_MANIFEST = MANIFEST;
  window.ICECAVE_FORGE_NAMES = MANIFEST;
  window.ICECAVE_FORGE_SPRITES = sprites;
  window.ICECAVE_FORGE_LOADED_MAP = sprites;
  window.ICECAVE_FORGE_ENABLED = !CODE_ONLY;
  window.ICECAVE_FORGE_READY = readyPromise;
  window.loadIceCaveForgeSprites = () => readyPromise;
  window.getIceCaveForge = function (name) {
    if (CODE_ONLY) return null;
    const im = sprites[name];
    return (im && im.complete && im.naturalWidth > 0) ? im : null;
  };

  if (CODE_ONLY) {
    window.ICECAVE_FORGE_LOADED_COUNT = 0;
    readyResolve({ loaded: 0, total: MANIFEST.length, codeOnly: true });
    return;
  }

  let settled = 0;
  let loaded = 0;
  for (const name of MANIFEST) {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      sprites[name] = img;
      loaded++;
      settled++;
      if (settled === MANIFEST.length) {
        window.ICECAVE_FORGE_LOADED_COUNT = loaded;
        readyResolve({ loaded, total: MANIFEST.length, codeOnly: false });
      }
    };
    img.onerror = () => {
      settled++;
      if (settled === MANIFEST.length) {
        window.ICECAVE_FORGE_LOADED_COUNT = loaded;
        readyResolve({ loaded, total: MANIFEST.length, codeOnly: false });
      }
    };
    img.src = `${BASE}${name}.png?${CACHE_BUST}`;
  }
})();
