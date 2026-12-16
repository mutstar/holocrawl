// =========================================================================
// Raden's Midnight Noh-Mask Museum (DCSS Ossuary · D:4-7 Timed Portal)
// Pure 1x gpt-6.3-astra Sprite Forge Loader (36/36 assets, ?art=code fallback)
// =========================================================================
(function () {
  const params = new URLSearchParams(location.search);
  const CODE_ONLY = params.get('art') === 'code';
  const BASE = 'assets/forge/';
  const CACHE_BUST = 'v=ossuary63sd1';

  const MANIFEST = [
    // 1. Seamless Raden emerald-jade & black-lacquer museum walls + display glass (12)
    'wall_raden_0', 'wall_raden_1', 'wall_raden_2',
    'wall_vert_0', 'wall_vert_1', 'wall_vert_2',
    'wall_glass_face_0', 'wall_glass_face_1', 'wall_glass_face_2',
    'wall_glass_vert_0', 'wall_glass_vert_1', 'wall_glass_vert_2',
    // 2. D-1 locked symmetric museum double doors & portal gateways (4)
    'door_museum_closed', 'door_museum_open',
    'enter_ossuary_holo', 'exit_ossuary_holo',
    // 3. Raden Noh-Mask Museum centerpieces, statues, Haniwa & gallery props (20)
    'oss_nomen_altar',
    'oss_nomen_rack',
    'oss_nomen_vitrine',
    'oss_raden_statue',
    'oss_raden_mask_statue',
    'oss_dendoshi_haniwa',
    'oss_rakugo_koza',
    'oss_maitake_display',
    'oss_gold_byobu',
    'oss_glass_vitrine',
    'oss_curator_desk',
    'oss_gallery_bench',
    'oss_velvet_stanchion',
    'oss_brazier_lamp',
    'oss_treasure_reliquary',
    'oss_alarm_plate',
    'oss_wall_mask_plaque',
    'oss_wall_frame_art',
    'oss_wall_holo_emblem',
    'oss_wall_sconce',
  ];

  const sprites = Object.create(null);
  let readyResolve;
  const readyPromise = new Promise(res => { readyResolve = res; });

  window.OSSUARY_FORGE_MANIFEST = MANIFEST;
  window.OSSUARY_FORGE_NAMES = MANIFEST;
  window.OSSUARY_FORGE_SPRITES = sprites;
  window.OSSUARY_FORGE_LOADED_MAP = sprites;
  window.OSSUARY_FORGE_ENABLED = !CODE_ONLY;
  window.OSSUARY_FORGE_READY = readyPromise;
  window.loadOssuaryForgeSprites = () => readyPromise;
  window.getOssuaryForge = function (name) {
    if (CODE_ONLY) return null;
    const im = sprites[name];
    return (im && im.complete && im.naturalWidth > 0) ? im : null;
  };

  if (CODE_ONLY) {
    window.OSSUARY_FORGE_LOADED_COUNT = 0;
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
        window.OSSUARY_FORGE_LOADED_COUNT = loaded;
        readyResolve({ loaded, total: MANIFEST.length, codeOnly: false });
      }
    };
    img.onerror = () => {
      settled++;
      if (settled === MANIFEST.length) {
        window.OSSUARY_FORGE_LOADED_COUNT = loaded;
        readyResolve({ loaded, total: MANIFEST.length, codeOnly: false });
      }
    };
    img.src = `${BASE}${name}.png?${CACHE_BUST}`;
  }
})();
