// =========================================================================
// Shirogane Noel's Silver Knight Bailey (DCSS Bailey · D:7-10 Timed Portal)
// Pure 1x gpt-6.3-astra Sprite Forge Loader (36/36 assets, ?art=code fallback)
// =========================================================================
(function () {
  const params = new URLSearchParams(location.search);
  const CODE_ONLY = params.get('art') === 'code';
  const BASE = 'assets/forge/';
  const CACHE_BUST = 'v=bailey63sd1';

  const MANIFEST = [
    // 1. Seamless Silver-Knight Castle Walls & DCSS Iron Grates (12)
    'wall_castle_0', 'wall_castle_1', 'wall_castle_2',
    'wall_vert_0', 'wall_vert_1', 'wall_vert_2',
    'wall_grate_face_0', 'wall_grate_face_1', 'wall_grate_face_2',
    'wall_grate_vert_0', 'wall_grate_vert_1', 'wall_grate_vert_2',
    // 2. D-1 locked symmetric castle double doors & portal gateways (4)
    'door_bailey_closed', 'door_bailey_open',
    'enter_bailey_holo', 'exit_bailey_holo',
    // 3. Shirogane Noel Silver-Knight Order & DCSS Bailey Armory Props (20)
    'bai_noel_mace_altar',
    'bai_noel_statue',
    'bai_noel_guard_statue',
    'bai_danin_knight',
    'bai_danin_muscle',
    'bai_gyudon_cauldron',
    'bai_armor_stand',
    'bai_weapon_rack',
    'bai_training_dummy',
    'bai_war_table',
    'bai_banquet_table',
    'bai_knight_banner',
    'bai_iron_brazier',
    'bai_shield_barrel',
    'bai_chest_armory',
    'bai_tyrant_trap',
    'bai_wall_crest_shield',
    'bai_wall_tapestry',
    'bai_wall_holo_emblem',
    'bai_wall_torch',
  ];

  const sprites = Object.create(null);
  let readyResolve;
  const readyPromise = new Promise(res => { readyResolve = res; });

  window.BAILEY_FORGE_MANIFEST = MANIFEST;
  window.BAILEY_FORGE_NAMES = MANIFEST;
  window.BAILEY_FORGE_SPRITES = sprites;
  window.BAILEY_FORGE_LOADED_MAP = sprites;
  window.BAILEY_FORGE_ENABLED = !CODE_ONLY;
  window.BAILEY_FORGE_READY = readyPromise;
  window.loadBaileyForgeSprites = () => readyPromise;
  window.getBaileyForge = function (name) {
    if (CODE_ONLY) return null;
    const im = sprites[name];
    return (im && im.complete && im.naturalWidth > 0) ? im : null;
  };

  if (CODE_ONLY) {
    window.BAILEY_FORGE_LOADED_COUNT = 0;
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
        window.BAILEY_FORGE_LOADED_COUNT = loaded;
        readyResolve({ loaded, total: MANIFEST.length, codeOnly: false });
      }
    };
    img.onerror = () => {
      settled++;
      if (settled === MANIFEST.length) {
        window.BAILEY_FORGE_LOADED_COUNT = loaded;
        readyResolve({ loaded, total: MANIFEST.length, codeOnly: false });
      }
    };
    img.src = `${BASE}${name}.png?${CACHE_BUST}`;
  }
})();
