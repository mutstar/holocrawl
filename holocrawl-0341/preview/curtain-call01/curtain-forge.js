(() => {
  const src = document.currentScript ? document.currentScript.src : '';
  const baseUrl = src ? src.slice(0, src.lastIndexOf('/') + 1) : '';
  const params = new URLSearchParams(location.search);
  const enabled = params.get('art') !== 'code';

  const NAMES = [
    // 12 seamless 6.3 theater walls (1F velvet, 2F worn velvet, 3-5F stage blackout, 1-5F vertical roof)
    'wall_backstage_0',
    'wall_backstage_1',
    'wall_backstage_2',
    'wall_backstage_worn_0',
    'wall_backstage_worn_1',
    'wall_backstage_worn_2',
    'wall_stage_0',
    'wall_stage_1',
    'wall_stage_2',
    'wall_vert_0',
    'wall_vert_1',
    'wall_vert_2',
    // Part A: 1-2F Backstage (12)
    'curtain_waiting_door',
    'curtain_cue_lit',
    'curtain_cue_dark',
    'curtain_velvet_chair',
    'curtain_vanity_mirror',
    'curtain_costume_rack',
    'curtain_drape_intact',
    'curtain_drape_worn',
    'curtain_tour_trunk',
    'curtain_bouquet_stand',
    'curtain_wall_sconce',
    'curtain_wall_poster',
    // Part B: 3-5F Behind the Curtain & 5F Encore Gate (12)
    'curtain_light_tree',
    'curtain_cue_podium',
    'curtain_flight_case',
    'curtain_stage_parcan',
    'curtain_truss_rack',
    'curtain_prop_flats',
    'curtain_wall_switchboard',
    'curtain_wall_ropepin',
    'curtain_debris_concrete',
    'curtain_debris_lantern',
    'curtain_debris_monitor',
    'curtain_encore_gate',
  ];

  const loaded = {};
  let loadPromise = null;

  function loadCurtainForgeSprites() {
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

  function getCurtainForge(name) {
    if (!enabled) return null;
    const img = loaded[name];
    return img && img.complete && img.naturalWidth > 0 ? img : null;
  }

  function drawCurtainForgeGrounded(ctx, name, cx, bottomY) {
    const img = getCurtainForge(name);
    if (!img) return false;
    ctx.imageSmoothingEnabled = false;
    const dx = Math.round(cx - img.naturalWidth / 2);
    const dy = Math.round(bottomY - img.naturalHeight);
    ctx.drawImage(img, dx, dy, img.naturalWidth, img.naturalHeight);
    return true;
  }

  function drawCurtainForgeCentered(ctx, name, x, y, w, h) {
    const img = getCurtainForge(name);
    if (!img) return false;
    ctx.imageSmoothingEnabled = false;
    const dx = Math.round(x + (w - img.naturalWidth) / 2);
    const dy = Math.round(y + (h - img.naturalHeight) / 2);
    ctx.drawImage(img, dx, dy, img.naturalWidth, img.naturalHeight);
    return true;
  }

  window.CURTAIN_FORGE_ENABLED = enabled;
  window.CURTAIN_FORGE_NAMES = NAMES;
  window.CURTAIN_FORGE_LOADED_MAP = loaded;
  window.loadCurtainForgeSprites = loadCurtainForgeSprites;
  window.getCurtainForge = getCurtainForge;
  window.drawCurtainForgeGrounded = drawCurtainForgeGrounded;
  window.drawCurtainForgeCentered = drawCurtainForgeCentered;
})();
