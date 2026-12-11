// Shared Pure-1x Astra Sprite Loader for Pekoland Underground Fortress 1-3F
// (Usada Pekora · DCSS 0.34.1 Snake Pit equivalent)
(() => {
  const ASSET_BASE = (() => {
    const s = document.currentScript && document.currentScript.src;
    return s ? new URL('assets/forge/', s).href : 'assets/forge/';
  })();

  const PARAMS = new URLSearchParams(location.search);
  const ENABLED = PARAMS.get('art') !== 'code';

  const NAMES = [
    // Wave 1: Landmarks, Megami Portrait & Pekora / Nousagi Monuments (10)
    'peko_rune_altar',
    'peko_golden_statue',
    'peko_pekora_bust',
    'peko_megami_portrait',
    'peko_throne',
    'peko_fortress_gate',
    'peko_tnt_cannon',
    'peko_nousagi_statue',
    'peko_nousagi_smug',
    'peko_nousagi_stack',
    // Wave 2: Usada Construction Fortress Props & Armory (6)
    'peko_tnt_crate',
    'peko_carrot_brazier',
    'peko_banner_stand',
    'peko_war_table',
    'peko_spear_rack',
    'peko_treasure_chest',
    // Wave 3: Traps, Alchemy & Subterranean Construction Details (6)
    'peko_trap_plate',
    'peko_poison_vat',
    'peko_minecart',
    'peko_carrot_pillar',
    'peko_caution_barricade',
    'peko_rubble_pile',
  ];

  const CACHE = Object.create(null);
  let loadPromise = null;

  function loadOne(name) {
    return new Promise(resolve => {
      const im = new Image();
      im.onload = () => { CACHE[name] = im; resolve(im); };
      im.onerror = () => resolve(null);
      im.src = `${ASSET_BASE}${name}.png?v=4`;
    });
  }

  function loadPekoForgeSprites() {
    if (!ENABLED) return Promise.resolve(CACHE);
    if (!loadPromise) {
      loadPromise = Promise.all(NAMES.map(loadOne)).then(() => CACHE);
    }
    return loadPromise;
  }

  function pekoForgeActive() {
    return ENABLED;
  }

  function getPekoForge(name) {
    return ENABLED ? (CACHE[name] || null) : null;
  }

  // Pure 1:1 integer pixel draw — ZERO non-integer scaling (supports clean horizontal flip!)
  function drawPekoForgeGrounded(ctx, name, cx, bottomY, flipX = false) {
    const im = getPekoForge(name);
    if (!im) return false;
    const dx = Math.round(cx - im.naturalWidth / 2);
    const dy = Math.round(bottomY - im.naturalHeight);
    ctx.imageSmoothingEnabled = false;
    if (flipX) {
      ctx.save();
      ctx.translate(dx + im.naturalWidth, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(im, 0, 0);
      ctx.restore();
    } else {
      ctx.drawImage(im, dx, dy);
    }
    return true;
  }

  window.PEKO_FORGE_ENABLED = ENABLED;
  window.PEKO_FORGE_NAMES = NAMES;
  window.PEKO_FORGE_LOADED_MAP = CACHE;
  window.loadPekoForgeSprites = loadPekoForgeSprites;
  window.pekoForgeActive = pekoForgeActive;
  window.getPekoForge = getPekoForge;
  window.drawPekoForgeGrounded = drawPekoForgeGrounded;
})();
