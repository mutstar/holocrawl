// =========================================================================
// Hololive Limited Pop-Up Bazaar (DCSS Bazaar · D:11-15+ Timed Portal)
// Pure 1x gpt-6.3-astra Sprite Forge Loader (36/36 assets, ?art=code fallback)
// =========================================================================
(function () {
  const params = new URLSearchParams(location.search);
  const CODE_ONLY = params.get('art') === 'code';
  const BASE = 'assets/forge/';
  const CACHE_BUST = 'v=bazaar63v1';

  const MANIFEST = [
    // 1. Seamless Exhibition Hall Walls & Boutique Showcase Glass (12)
    'wall_bazaar_0', 'wall_bazaar_1', 'wall_bazaar_2',
    'wall_vert_0', 'wall_vert_1', 'wall_vert_2',
    'wall_glass_face_0', 'wall_glass_face_1', 'wall_glass_face_2',
    'wall_glass_vert_0', 'wall_glass_vert_1', 'wall_glass_vert_2',
    // 2. D-1 locked symmetric boutique double doors & Bazaar portal gateways (4)
    'door_bazaar_closed', 'door_bazaar_open',
    'enter_bazaar_holo', 'exit_bazaar_holo',
    // 3. Hololive SUPER EXPO Pop-Up Merchant Shops & Plaza Props (20)
    'baz_expo_fountain',
    'baz_shop_weapons',
    'baz_shop_armour',
    'baz_shop_jewellery',
    'baz_shop_books',
    'baz_shop_drinks',
    'baz_shop_soldout',
    'baz_plush_booth',
    'baz_gacha_bank',
    'baz_info_counter',
    'baz_mascot_standee',
    'baz_banner_flag',
    'baz_prize_wheel',
    'baz_expo_lamp',
    'baz_velvet_queue',
    'baz_plaza_bench',
    'baz_goods_wagon',
    'baz_wall_expo_sign',
    'baz_wall_poster',
    'baz_wall_sconce',
  ];

  const sprites = Object.create(null);
  let readyResolve;
  const readyPromise = new Promise(res => { readyResolve = res; });

  window.BAZAAR_FORGE_MANIFEST = MANIFEST;
  window.BAZAAR_FORGE_NAMES = MANIFEST;
  window.BAZAAR_FORGE_SPRITES = sprites;
  window.BAZAAR_FORGE_LOADED_MAP = sprites;
  window.BAZAAR_FORGE_ENABLED = !CODE_ONLY;
  window.BAZAAR_FORGE_READY = readyPromise;
  window.loadBazaarForgeSprites = () => readyPromise;
  window.getBazaarForge = function (name) {
    if (CODE_ONLY) return null;
    const im = sprites[name];
    return (im && im.complete && im.naturalWidth > 0) ? im : null;
  };

  if (CODE_ONLY) {
    window.BAZAAR_FORGE_LOADED_COUNT = 0;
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
        window.BAZAAR_FORGE_LOADED_COUNT = loaded;
        readyResolve({ loaded, total: MANIFEST.length, codeOnly: false });
      }
    };
    img.onerror = () => {
      settled++;
      if (settled === MANIFEST.length) {
        window.BAZAAR_FORGE_LOADED_COUNT = loaded;
        readyResolve({ loaded, total: MANIFEST.length, codeOnly: false });
      }
    };
    img.src = `${BASE}${name}.png?${CACHE_BUST}`;
  }
})();
