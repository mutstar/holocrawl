(() => {
  const src = document.currentScript ? document.currentScript.src : '';
  const baseUrl = src ? src.slice(0, src.lastIndexOf('/') + 1) : '';
  const params = new URLSearchParams(location.search);
  const enabled = params.get('art') !== 'code';

  const NAMES = [
    'wall_hull_0',
    'wall_hull_1',
    'wall_hull_2',
    'wall_hull_vert_0',
    'wall_hull_vert_1',
    'wall_hull_vert_2',
    'shoals_marine_statue',
    'shoals_pirate_ship_bow',
    'shoals_pirate_ship_stern',
    'shoals_lighthouse',
    'shoals_rune_shrine',
    'shoals_palm_tree',
    'shoals_pirate_hut',
    'shoals_cannon',
    'shoals_treasure_chest',
    'shoals_anchor',
    'shoals_rum_barrels',
    'shoals_parasol',
    'shoals_captain_flag',
    'shoals_coral_pink',
    'shoals_coral_teal',
    'shoals_rowboat',
    'shoals_buoy',
    'shoals_driftwood',
    'shoals_lantern_post',
    'shoals_marine_helm',
    'shoals_dokuro_statue',
    'shoals_marine_easel',
    'shoals_dokuro_sandcastle',
  ];

  const loaded = {};
  let loadPromise = null;

  function loadShoalsForgeSprites() {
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
            img.src = `${baseUrl}assets/forge/${name}.png?v=shoals63sd1`;
          })
      )
    ).then(() => loaded);
    return loadPromise;
  }

  function getShoalsForge(name) {
    if (!enabled) return null;
    const img = loaded[name];
    return img && img.complete && img.naturalWidth > 0 ? img : null;
  }

  function drawShoalsForgeGrounded(ctx, name, cx, bottomY) {
    const img = getShoalsForge(name);
    if (!img) return false;
    ctx.imageSmoothingEnabled = false;
    const dx = Math.round(cx - img.naturalWidth / 2);
    const dy = Math.round(bottomY - img.naturalHeight);
    ctx.drawImage(img, dx, dy, img.naturalWidth, img.naturalHeight);
    return true;
  }

  window.SHOALS_FORGE_ENABLED = enabled;
  window.SHOALS_FORGE_NAMES = NAMES;
  window.SHOALS_FORGE_LOADED_MAP = loaded;
  window.loadShoalsForgeSprites = loadShoalsForgeSprites;
  window.getShoalsForge = getShoalsForge;
  window.drawShoalsForgeGrounded = drawShoalsForgeGrounded;
})();
