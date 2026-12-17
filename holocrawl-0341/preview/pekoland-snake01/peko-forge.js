// Shared Pure-1x Astra 6.3 Sprite Loader for Pekoland Underground Fortress 1-3F
// (Usada Pekora · DCSS 0.34.1 Snake Pit equivalent · 29/29 Pure-1x)
(() => {
  const ASSET_BASE = (() => {
    const s = document.currentScript && document.currentScript.src;
    return s ? new URL('assets/forge/', s).href : 'assets/forge/';
  })();

  const PARAMS = new URLSearchParams(location.search);
  const ENABLED = PARAMS.get('art') !== 'code';

  const NAMES = [
    // Seamless 6.3 Pekoland Sandstone-Bronze-Sapphire Fortress Walls & Door (7)
    'wall_fort_0',
    'wall_fort_1',
    'wall_fort_2',
    'wall_fort_vert_0',
    'wall_fort_vert_1',
    'wall_fort_vert_2',
    'peko_fort_door',
    // Official 50px 2-Head SD Usada Pekora Statues (2) & 3F Monuments (4)
    'peko_golden_statue',
    'peko_pekora_bust',
    'peko_rune_altar',
    'peko_megami_portrait',
    'peko_throne',
    'peko_fortress_gate',
    // Armless Nousagi Mascot Statues (3)
    'peko_nousagi_statue',
    'peko_nousagi_smug',
    'peko_nousagi_stack',
    // Usada Construction Fortress Props, Traps & Armory (13)
    'peko_tnt_cannon',
    'peko_tnt_crate',
    'peko_carrot_brazier',
    'peko_banner_stand',
    'peko_war_table',
    'peko_spear_rack',
    'peko_treasure_chest',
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
      im.src = `${ASSET_BASE}${name}.png?v=peko63v1`;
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
