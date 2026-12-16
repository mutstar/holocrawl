// =========================================================================
// Dr. Sorashina Sopia's Cosmic Wizard Laboratory (DCSS WizLab · Depths/Elf/Vaults)
// Pure 1x gpt-6.3-astra Sprite Forge Loader (36/36 assets, ?art=code fallback)
// =========================================================================
(function () {
  const params = new URLSearchParams(location.search);
  const CODE_ONLY = params.get('art') === 'code';
  const BASE = 'assets/forge/';
  const CACHE_BUST = 'v=sopia63sd1';

  const MANIFEST = [
    // 1. Seamless Cosmic Observatory Walls & Translucent Star-Crystal Glass Walls (12)
    'wall_wizlab_0', 'wall_wizlab_1', 'wall_wizlab_2',
    'wall_vert_0', 'wall_vert_1', 'wall_vert_2',
    'wall_crystal_face_0', 'wall_crystal_face_1', 'wall_crystal_face_2',
    'wall_crystal_vert_0', 'wall_crystal_vert_1', 'wall_crystal_vert_2',
    // 2. D-1 locked symmetric Cosmic Observatory airlock doors & WizLab gateways (4)
    'door_wizlab_closed', 'door_wizlab_open',
    'enter_wizlab_holo', 'exit_wizlab_holo',
    // 3. Sorashina Sopia, SopiCrew, Gravity Lab, Big Bang Hypothesis & DCSS WizLab Props (19)
    'wiz_bigbang_orrery_altar',
    'wiz_sopia_default_statue',
    'wiz_sopia_eureka_statue',
    'wiz_sopicrew_bot',
    'wiz_telescope_dome',
    'wiz_blackboard_physics',
    'wiz_gravity_dynamo',
    'wiz_spellbook_pedestal',
    'wiz_arcane_bookcase',
    'wiz_alchemy_console',
    'wiz_radar_dish_array',
    'wiz_lunar_crystal_statue',
    'wiz_transporter_pad',
    'wiz_starlight_chest',
    'wiz_meteorite_display',
    'wiz_arcane_lamp_post',
    'wiz_lab_stool_bench',
    'wiz_wall_holo_crest',
    'wiz_wall_star_sconce',
  ];

  const sprites = Object.create(null);
  let readyResolve;
  const readyPromise = new Promise(res => { readyResolve = res; });

  window.WIZLAB_FORGE_MANIFEST = MANIFEST;
  window.WIZLAB_FORGE_NAMES = MANIFEST;
  window.WIZLAB_FORGE_SPRITES = sprites;
  window.WIZLAB_FORGE_LOADED_MAP = sprites;
  window.WIZLAB_FORGE_ENABLED = !CODE_ONLY;
  window.WIZLAB_FORGE_READY = readyPromise;
  window.loadWizLabForgeSprites = () => readyPromise;
  window.getWizLabForge = function (name) {
    if (CODE_ONLY) return null;
    const im = sprites[name];
    return (im && im.complete && im.naturalWidth > 0) ? im : null;
  };

  if (CODE_ONLY) {
    window.WIZLAB_FORGE_LOADED_COUNT = 0;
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
        window.WIZLAB_FORGE_LOADED_COUNT = loaded;
        readyResolve({ loaded, total: MANIFEST.length, codeOnly: false });
      }
    };
    img.onerror = () => {
      settled++;
      if (settled === MANIFEST.length) {
        window.WIZLAB_FORGE_LOADED_COUNT = loaded;
        readyResolve({ loaded, total: MANIFEST.length, codeOnly: false });
      }
    };
    img.src = `${BASE}${name}.png?${CACHE_BUST}`;
  }
})();
