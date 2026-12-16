// =========================================================================
// Endless Encore 1-3F (DCSS Realm of Zot · Zot:1-5 Finale Arena)
// Full gpt-6.3-astra Pure-1x Sprite Forge Loader (27/27 assets, ?art=code fallback)
// =========================================================================
(() => {
  const src = document.currentScript ? document.currentScript.src : '';
  const baseUrl = src ? src.slice(0, src.lastIndexOf('/') + 1) : '';
  const params = new URLSearchParams(location.search);
  const enabled = params.get('art') !== 'code';
  const CACHE_BUST = 'v=encore63v3';

  const NAMES = [
    // 0. Seamless 6.3 Concert Arena Audience-Tier & Steel Catwalk Roof Walls (9)
    'wall_arena_0', 'wall_arena_1', 'wall_arena_2',
    'wall_arena_broken_0', 'wall_arena_broken_1', 'wall_arena_broken_2',
    'wall_vert_0', 'wall_vert_1', 'wall_vert_2',
    // 1. Wall Decor & Arena Seating / Concert Equipment (14)
    'encore_wall_monitor',
    'encore_wall_banner',
    'encore_wall_array',
    'encore_wall_sign',
    'encore_seat_single',
    'encore_seat_pair',
    'encore_seat_trio',
    'encore_barrier',
    'encore_mixer',
    'encore_cable_case',
    'encore_speaker_stack',
    'encore_truss_ruin',
    'encore_light_tower',
    'encore_confetti_cannon',
    // 2. 3F (Zot:5) Finale Main Stage & Legendary Finale Orb (4)
    'encore_followspot_l',
    'encore_followspot_r',
    'encore_arch_pylon',
    'encore_finale_orb',
  ];

  const loaded = {};
  let loadPromise = null;

  function loadEncoreForgeSprites() {
    if (!enabled) return Promise.resolve(loaded);
    if (loadPromise) return loadPromise;
    loadPromise = Promise.all(
      NAMES.map(
        name =>
          new Promise(resolve => {
            const img = new Image();
            img.onload = () => {
              if (img.naturalWidth > 0) loaded[name] = img;
              resolve();
            };
            img.onerror = () => resolve();
            img.src = `${baseUrl}assets/forge/${name}.png?${CACHE_BUST}`;
          })
      )
    ).then(() => loaded);
    return loadPromise;
  }

  function getEncoreForge(name) {
    if (!enabled) return null;
    const img = loaded[name];
    return img && img.complete && img.naturalWidth > 0 ? img : null;
  }

  function drawEncoreForgeGrounded(ctx, name, cx, bottomY) {
    const img = getEncoreForge(name);
    if (!img) return false;
    ctx.imageSmoothingEnabled = false;
    const dx = Math.round(cx - img.naturalWidth / 2);
    const dy = Math.round(bottomY - img.naturalHeight);
    ctx.drawImage(img, dx, dy, img.naturalWidth, img.naturalHeight);
    return true;
  }

  function drawEncoreForgeCentered(ctx, name, x, y, w, h) {
    const img = getEncoreForge(name);
    if (!img) return false;
    ctx.imageSmoothingEnabled = false;
    const dx = Math.round(x + (w - img.naturalWidth) / 2);
    const dy = Math.round(y + (h - img.naturalHeight) / 2);
    ctx.drawImage(img, dx, dy, img.naturalWidth, img.naturalHeight);
    return true;
  }

  window.ENCORE_FORGE_ENABLED = enabled;
  window.ENCORE_FORGE_NAMES = NAMES;
  window.ENCORE_FORGE_LOADED_MAP = loaded;
  window.loadEncoreForgeSprites = loadEncoreForgeSprites;
  window.getEncoreForge = getEncoreForge;
  window.drawEncoreForgeGrounded = drawEncoreForgeGrounded;
  window.drawEncoreForgeCentered = drawEncoreForgeCentered;
})();
