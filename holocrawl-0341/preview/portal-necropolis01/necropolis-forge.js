// =========================================================================
// Shiori Novella's Sealed Archive Library (DCSS Necropolis · D:5-15+ Timed Portal)
// Pure 1x gpt-6.3-astra Sprite Forge Loader (36/36 assets, ?art=code fallback)
// =========================================================================
(function () {
  const params = new URLSearchParams(location.search);
  const CODE_ONLY = params.get('art') === 'code';
  const BASE = 'assets/forge/';
  const CACHE_BUST = 'v=necro63sd1';

  const MANIFEST = [
    // 1. Seamless Monochrome Gothic Library Bookshelf Walls & Leaded Viewing Glass (12)
    'wall_archive_0', 'wall_archive_1', 'wall_archive_2',
    'wall_vert_0', 'wall_vert_1', 'wall_vert_2',
    'wall_glass_face_0', 'wall_glass_face_1', 'wall_glass_face_2',
    'wall_glass_vert_0', 'wall_glass_vert_1', 'wall_glass_vert_2',
    // 2. D-1 locked symmetric gothic library double doors & Shiori portal gateways (4)
    'door_archive_closed', 'door_archive_open',
    'enter_necropolis_holo', 'exit_necropolis_holo',
    // 3. Shiori Novella, Yorick, Novelites & Gothic Sealed Library Props (20)
    'lib_shiori_altar',
    'lib_shiori_statue',
    'lib_shiori_brush_statue',
    'lib_yorick_statue',
    'lib_novelite_shrine',
    'lib_typewriter_desk',
    'lib_gothic_bookcase',
    'lib_specimen_cabinet',
    'lib_memorial_stele',
    'lib_flower_urn',
    'lib_woe_tree',
    'lib_reading_table',
    'lib_library_bench',
    'lib_candelabra',
    'lib_book_stack_crate',
    'lib_chest_grimoire',
    'lib_ink_trap',
    'lib_wall_scissors_frame',
    'lib_wall_holo_emblem',
    'lib_wall_sconce',
  ];

  const sprites = Object.create(null);
  let readyResolve;
  const readyPromise = new Promise(res => { readyResolve = res; });

  window.NECRO_FORGE_MANIFEST = MANIFEST;
  window.NECRO_FORGE_NAMES = MANIFEST;
  window.NECRO_FORGE_SPRITES = sprites;
  window.NECRO_FORGE_LOADED_MAP = sprites;
  window.NECRO_FORGE_ENABLED = !CODE_ONLY;
  window.NECRO_FORGE_READY = readyPromise;
  window.loadNecroForgeSprites = () => readyPromise;
  window.getNecroForge = function (name) {
    if (CODE_ONLY) return null;
    const im = sprites[name];
    return (im && im.complete && im.naturalWidth > 0) ? im : null;
  };

  if (CODE_ONLY) {
    window.NECRO_FORGE_LOADED_COUNT = 0;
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
        window.NECRO_FORGE_LOADED_COUNT = loaded;
        readyResolve({ loaded, total: MANIFEST.length, codeOnly: false });
      }
    };
    img.onerror = () => {
      settled++;
      if (settled === MANIFEST.length) {
        window.NECRO_FORGE_LOADED_COUNT = loaded;
        readyResolve({ loaded, total: MANIFEST.length, codeOnly: false });
      }
    };
    img.src = `${BASE}${name}.png?${CACHE_BUST}`;
  }
})();
