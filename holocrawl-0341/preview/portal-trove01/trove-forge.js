// =========================================================================
// YAGOO's Secret Archive Vault (DCSS Treasure Trove · D:12-15+ Tolled Portal)
// Pure 1x gpt-6.3-astra Sprite Forge Loader (37/37 assets, ?art=code fallback)
// =========================================================================
(function () {
  const params = new URLSearchParams(location.search);
  const CODE_ONLY = params.get('art') === 'code';
  const BASE = 'assets/forge/';
  const CACHE_BUST = 'v=trove63sd1';

  const MANIFEST = [
    // 1. Seamless Armored Bank-Vault Steel Walls & Bulletproof Security Glass Walls (12)
    'wall_vault_0', 'wall_vault_1', 'wall_vault_2',
    'wall_vert_0', 'wall_vert_1', 'wall_vert_2',
    'wall_glass_face_0', 'wall_glass_face_1', 'wall_glass_face_2',
    'wall_glass_vert_0', 'wall_glass_vert_1', 'wall_glass_vert_2',
    // 2. D-1 locked symmetric Armored Bank-Vault double doors & Treasure Trove gateways (4)
    'door_vault_closed', 'door_vault_open',
    'enter_trove_holo', 'exit_trove_holo',
    // 3. YAGOO Secret Archive Museum, Hololive Awards & DCSS Treasure Trove Props (21)
    'trv_archive_monolith',
    'trv_yagoo_gold_statue',
    'trv_yagoo_bust_pedestal',
    'trv_trophy_case',
    'trv_relic_weapon_case',
    'trv_relic_armour_case',
    'trv_jewel_vitrine',
    'trv_archive_bookcase',
    'trv_ceo_desk',
    'trv_gold_bullion',
    'trv_superchat_hoard',
    'trv_archive_server',
    'trv_deposit_lockers',
    'trv_toll_pedestal',
    'trv_sovereign_chest',
    'trv_security_scanner',
    'trv_bank_lamp',
    'trv_leather_bench',
    'trv_wall_holo_plaque',
    'trv_wall_yagoo_frame',
    'trv_wall_sconce',
  ];

  const sprites = Object.create(null);
  let readyResolve;
  const readyPromise = new Promise(res => { readyResolve = res; });

  window.TROVE_FORGE_MANIFEST = MANIFEST;
  window.TROVE_FORGE_NAMES = MANIFEST;
  window.TROVE_FORGE_SPRITES = sprites;
  window.TROVE_FORGE_LOADED_MAP = sprites;
  window.TROVE_FORGE_ENABLED = !CODE_ONLY;
  window.TROVE_FORGE_READY = readyPromise;
  window.loadTroveForgeSprites = () => readyPromise;
  window.getTroveForge = function (name) {
    if (CODE_ONLY) return null;
    const im = sprites[name];
    return (im && im.complete && im.naturalWidth > 0) ? im : null;
  };

  if (CODE_ONLY) {
    window.TROVE_FORGE_LOADED_COUNT = 0;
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
        window.TROVE_FORGE_LOADED_COUNT = loaded;
        readyResolve({ loaded, total: MANIFEST.length, codeOnly: false });
      }
    };
    img.onerror = () => {
      settled++;
      if (settled === MANIFEST.length) {
        window.TROVE_FORGE_LOADED_COUNT = loaded;
        readyResolve({ loaded, total: MANIFEST.length, codeOnly: false });
      }
    };
    img.src = `${BASE}${name}.png?${CACHE_BUST}`;
  }
})();
