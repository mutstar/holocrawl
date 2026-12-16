// =========================================================================
// Mori Calliope's Underworld Salt Wastes (DCSS Desolation of Salt · Elf/Vaults)
// Pure 1x gpt-6.3-astra Sprite Forge Loader (36/36 assets, ?art=code fallback)
// =========================================================================
(function () {
  const params = new URLSearchParams(location.search);
  const CODE_ONLY = params.get('art') === 'code';
  const BASE = 'assets/forge/';
  const CACHE_BUST = 'v=desolation63sd1';

  const MANIFEST = [
    // 1. Seamless Salt-Crusted Obsidian Gothic Walls & Crypt Iron-Grates (12)
    'wall_salt_ruin_0', 'wall_salt_ruin_1', 'wall_salt_ruin_2',
    'wall_vert_0', 'wall_vert_1', 'wall_vert_2',
    'wall_grate_face_0', 'wall_grate_face_1', 'wall_grate_face_2',
    'wall_grate_vert_0', 'wall_grate_vert_1', 'wall_grate_vert_2',
    // 2. D-1 locked symmetric Gothic Reaper double doors & Desolation gateways (4)
    'door_reaper_closed', 'door_reaper_open',
    'enter_desolation_holo', 'exit_desolation_holo',
    // 3. Mori Calliope, Death-sensei, Dead Beats & DCSS Desolation of Salt Props (20)
    'dsl_scythe_throne_altar',
    'dsl_calli_reaper_statue',
    'dsl_calli_gown_statue',
    'dsl_deathsensei_statue',
    'dsl_deadbeat_skeleton',
    'dsl_deadbeat_dj_booth',
    'dsl_petrified_tree',
    'dsl_salt_pillar_figure',
    'dsl_crumbled_column',
    'dsl_salt_mist_vent',
    'dsl_petrified_rose_patch',
    'dsl_scythe_weapon_rack',
    'dsl_wine_chalice_table',
    'dsl_reaper_coffin_chest',
    'dsl_gargoyle_perch',
    'dsl_soul_lantern_post',
    'dsl_bone_ribcage_ruin',
    'dsl_obsidian_pew',
    'dsl_wall_skull_crest',
    'dsl_wall_rose_sconce',
  ];

  const sprites = Object.create(null);
  let readyResolve;
  const readyPromise = new Promise(res => { readyResolve = res; });

  window.DESOLATION_FORGE_MANIFEST = MANIFEST;
  window.DESOLATION_FORGE_NAMES = MANIFEST;
  window.DESOLATION_FORGE_SPRITES = sprites;
  window.DESOLATION_FORGE_LOADED_MAP = sprites;
  window.DESOLATION_FORGE_ENABLED = !CODE_ONLY;
  window.DESOLATION_FORGE_READY = readyPromise;
  window.loadDesolationForgeSprites = () => readyPromise;
  window.getDesolationForge = function (name) {
    if (CODE_ONLY) return null;
    const im = sprites[name];
    return (im && im.complete && im.naturalWidth > 0) ? im : null;
  };

  if (CODE_ONLY) {
    window.DESOLATION_FORGE_LOADED_COUNT = 0;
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
        window.DESOLATION_FORGE_LOADED_COUNT = loaded;
        readyResolve({ loaded, total: MANIFEST.length, codeOnly: false });
      }
    };
    img.onerror = () => {
      settled++;
      if (settled === MANIFEST.length) {
        window.DESOLATION_FORGE_LOADED_COUNT = loaded;
        readyResolve({ loaded, total: MANIFEST.length, codeOnly: false });
      }
    };
    img.src = `${BASE}${name}.png?${CACHE_BUST}`;
  }
})();
