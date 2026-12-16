// =========================================================================
// Takanashi Kiara's Phoenix Hearth (DCSS Volcano · Lair/Orc Timed Portal)
// Pure 1x gpt-6.3-astra Sprite Forge Loader (36/36 assets, ?art=code fallback)
// =========================================================================
(function () {
  const params = new URLSearchParams(location.search);
  const CODE_ONLY = params.get('art') === 'code';
  const BASE = 'assets/forge/';
  const CACHE_BUST = 'v=volcano63sd1';

  const MANIFEST = [
    // 1. Seamless Volcanic Basalt Temple Walls & Forged Obsidian Iron-Grate Walls (12)
    'wall_volcano_0', 'wall_volcano_1', 'wall_volcano_2',
    'wall_vert_0', 'wall_vert_1', 'wall_vert_2',
    'wall_grate_face_0', 'wall_grate_face_1', 'wall_grate_face_2',
    'wall_grate_vert_0', 'wall_grate_vert_1', 'wall_grate_vert_2',
    // 2. D-1 locked symmetric Forged Volcanic Phoenix Hearth double doors & Volcano gateways (4)
    'door_volcano_closed', 'door_volcano_open',
    'enter_volcano_holo', 'exit_volcano_holo',
    // 3. Takanashi Kiara / KFP Official Mascots & DCSS Volcano Props (20)
    'vlc_phoenix_hearth_altar',
    'vlc_kiara_warrior_statue',
    'vlc_kiara_dress_statue',
    'vlc_kfp_employee_statue',
    'vlc_kotori_nest_statue',
    'vlc_kfp_dining_booth',
    'vlc_flame_geyser_vent',
    'vlc_lava_gargoyle_statue',
    'vlc_flaming_weapon_rack',
    'vlc_fire_armour_stand',
    'vlc_ember_brazier',
    'vlc_magma_cauldron',
    'vlc_phoenix_chest',
    'vlc_kfp_bucket_crate',
    'vlc_usual_room_sign',
    'vlc_obsidian_table',
    'vlc_basalt_bench',
    'vlc_wall_phoenix_crest',
    'vlc_wall_kfp_menu',
    'vlc_wall_torch_sconce',
  ];

  const sprites = Object.create(null);
  let readyResolve;
  const readyPromise = new Promise(res => { readyResolve = res; });

  window.VOLCANO_FORGE_MANIFEST = MANIFEST;
  window.VOLCANO_FORGE_NAMES = MANIFEST;
  window.VOLCANO_FORGE_SPRITES = sprites;
  window.VOLCANO_FORGE_LOADED_MAP = sprites;
  window.VOLCANO_FORGE_ENABLED = !CODE_ONLY;
  window.VOLCANO_FORGE_READY = readyPromise;
  window.loadVolcanoForgeSprites = () => readyPromise;
  window.getVolcanoForge = function (name) {
    if (CODE_ONLY) return null;
    const im = sprites[name];
    return (im && im.complete && im.naturalWidth > 0) ? im : null;
  };

  if (CODE_ONLY) {
    window.VOLCANO_FORGE_LOADED_COUNT = 0;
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
        window.VOLCANO_FORGE_LOADED_COUNT = loaded;
        readyResolve({ loaded, total: MANIFEST.length, codeOnly: false });
      }
    };
    img.onerror = () => {
      settled++;
      if (settled === MANIFEST.length) {
        window.VOLCANO_FORGE_LOADED_COUNT = loaded;
        readyResolve({ loaded, total: MANIFEST.length, codeOnly: false });
      }
    };
    img.src = `${BASE}${name}.png?${CACHE_BUST}`;
  }
})();
