// =========================================================================
// Korone's 24-Hour Endurance Arena (DCSS Gauntlet · D:11-15+ Timed Portal)
// Pure 1x gpt-6.3-astra Sprite Forge Loader (36/36 assets, ?art=code fallback)
// =========================================================================
(function () {
  const params = new URLSearchParams(location.search);
  const CODE_ONLY = params.get('art') === 'code';
  const BASE = 'assets/forge/';
  const CACHE_BUST = 'v=gauntlet63sd1';

  const MANIFEST = [
    // 1. Seamless Colosseum Arena Walls & Transparent Scouting Cage Grates (12)
    'wall_arena_0', 'wall_arena_1', 'wall_arena_2',
    'wall_vert_0', 'wall_vert_1', 'wall_vert_2',
    'wall_grate_face_0', 'wall_grate_face_1', 'wall_grate_face_2',
    'wall_grate_vert_0', 'wall_grate_vert_1', 'wall_grate_vert_2',
    // 2. D-1 locked symmetric Arena Gate double doors & Gauntlet portal gateways (4)
    'door_arena_closed', 'door_arena_open',
    'enter_gauntlet_holo', 'exit_gauntlet_holo',
    // 3. Inugami Korone 24-Hour Endurance Colosseum & DCSS Gauntlet Props (20)
    'gnt_korone_champion_altar',
    'gnt_korone_doog_statue',
    'gnt_korone_viking_statue',
    'gnt_korone_default_statue',
    'gnt_koronesuki_statue',
    'gnt_koronesuki_cheer_trio',
    'gnt_koronesuki_corner_stool',
    'gnt_boxing_corner_post',
    'gnt_arcade_marathon_rig',
    'gnt_cornet_bakery_cart',
    'gnt_yubi_trophy_case',
    'gnt_punching_bag',
    'gnt_arena_scoreboard',
    'gnt_transporter_pad',
    'gnt_dispersal_trap',
    'gnt_prize_chest',
    'gnt_arena_brazier',
    'gnt_weapon_rack',
    'gnt_spectator_bench',
    'gnt_wall_korone_banner',
    'gnt_wall_bone_crest',
    'gnt_wall_sconce',
  ];

  const sprites = Object.create(null);
  let readyResolve;
  const readyPromise = new Promise(res => { readyResolve = res; });

  window.GAUNTLET_FORGE_MANIFEST = MANIFEST;
  window.GAUNTLET_FORGE_NAMES = MANIFEST;
  window.GAUNTLET_FORGE_SPRITES = sprites;
  window.GAUNTLET_FORGE_LOADED_MAP = sprites;
  window.GAUNTLET_FORGE_ENABLED = !CODE_ONLY;
  window.GAUNTLET_FORGE_READY = readyPromise;
  window.loadGauntletForgeSprites = () => readyPromise;
  window.getGauntletForge = function (name) {
    if (CODE_ONLY) return null;
    const im = sprites[name];
    return (im && im.complete && im.naturalWidth > 0) ? im : null;
  };

  if (CODE_ONLY) {
    window.GAUNTLET_FORGE_LOADED_COUNT = 0;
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
        window.GAUNTLET_FORGE_LOADED_COUNT = loaded;
        readyResolve({ loaded, total: MANIFEST.length, codeOnly: false });
      }
    };
    img.onerror = () => {
      settled++;
      if (settled === MANIFEST.length) {
        window.GAUNTLET_FORGE_LOADED_COUNT = loaded;
        readyResolve({ loaded, total: MANIFEST.length, codeOnly: false });
      }
    };
    img.src = `${BASE}${name}.png?${CACHE_BUST}`;
  }
})();
