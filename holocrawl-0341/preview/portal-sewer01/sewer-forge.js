(() => {
  const src = document.currentScript ? document.currentScript.src : '';
  const baseUrl = src ? src.slice(0, src.lastIndexOf('/') + 1) : '';
  const params = new URLSearchParams(location.search);
  const enabled = params.get('art') !== 'code';

  const NAMES = [
    // 12 seamless 6.3 midnight park & neon mirror-glass walls
    'wall_park_0',
    'wall_park_1',
    'wall_park_2',
    'wall_vert_0',
    'wall_vert_1',
    'wall_vert_2',
    'wall_glass_face_0',
    'wall_glass_face_1',
    'wall_glass_face_2',
    'wall_glass_vert_0',
    'wall_glass_vert_1',
    'wall_glass_vert_2',
    // 2 pixel-locked symmetric D-1 park shutter doors (28x31)
    'door_park_closed',
    'door_park_open',
    // 2 exact 32x32 portal entry & exit turnstiles
    'enter_sewer_holo',
    'exit_sewer_holo',
    // 18 hero attractions, vehicles, booths, lamps & Holo signage
    'park_start_gantry',
    'park_ticket_kiosk',
    'park_coaster_car',
    'park_fountain_jet',
    'park_kart_cyan',
    'park_bumper_pink',
    'park_bumper_gold',
    'park_bumper_charger',
    'park_claw_arcade',
    'park_neon_lamp',
    'park_tire_barrier',
    'park_stanchion_rope',
    'park_locker_bank',
    'park_bench',
    'park_prize_chest',
    'park_wall_sign_holo',
    'park_wall_poster_mascot',
    'park_drain_grate',
  ];

  const loaded = {};
  let loadPromise = null;

  function loadSewerForgeSprites() {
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
            img.src = `${baseUrl}assets/forge/${name}.png?v=63v2`;
          })
      )
    ).then(() => loaded);
    return loadPromise;
  }

  function getSewerForge(name) {
    if (!enabled) return null;
    const img = loaded[name];
    return img && img.complete && img.naturalWidth > 0 ? img : null;
  }

  function drawSewerForgeGrounded(ctx, name, cx, bottomY) {
    const img = getSewerForge(name);
    if (!img) return false;
    ctx.imageSmoothingEnabled = false;
    const dx = Math.round(cx - img.naturalWidth / 2);
    const dy = Math.round(bottomY - img.naturalHeight);
    ctx.drawImage(img, dx, dy, img.naturalWidth, img.naturalHeight);
    return true;
  }

  function drawSewerForgeCentered(ctx, name, x, y, w, h) {
    const img = getSewerForge(name);
    if (!img) return false;
    ctx.imageSmoothingEnabled = false;
    const dx = Math.round(x + (w - img.naturalWidth) / 2);
    const dy = Math.round(y + (h - img.naturalHeight) / 2);
    ctx.drawImage(img, dx, dy, img.naturalWidth, img.naturalHeight);
    return true;
  }

  window.SEWER_FORGE_ENABLED = enabled;
  window.SEWER_FORGE_NAMES = NAMES;
  window.SEWER_FORGE_LOADED_MAP = loaded;
  window.loadSewerForgeSprites = loadSewerForgeSprites;
  window.getSewerForge = getSewerForge;
  window.drawSewerForgeGrounded = drawSewerForgeGrounded;
  window.drawSewerForgeCentered = drawSewerForgeCentered;
})();
