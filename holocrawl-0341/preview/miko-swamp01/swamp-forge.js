(() => {
  const src = document.currentScript ? document.currentScript.src : '';
  const baseUrl = src ? src.slice(0, src.lastIndexOf('/') + 1) : '';
  const params = new URLSearchParams(location.search);
  const enabled = params.get('art') !== 'code';

  const NAMES = [
    'wall_shrine_0',
    'wall_shrine_1',
    'wall_shrine_2',
    'wall_shrine_vert_0',
    'wall_shrine_vert_1',
    'wall_shrine_vert_2',
    'swamp_miko_statue',
    'swamp_35p_statue',
    'swamp_rune_shrine',
    'swamp_torii_gate',
    'swamp_sakura_gnarled',
    'swamp_bell_stand',
    'swamp_ema_board',
    'swamp_omikuji_box',
    'swamp_chozuya',
    'swamp_stone_lantern',
    'swamp_broken_lantern',
    'swamp_offertory_box',
    'swamp_komainu',
    'swamp_sunken_boat',
    'swamp_reeds_lotus',
    'swamp_mossy_stump',
    'swamp_shrine_banner',
    'swamp_tree_a',
    'swamp_tree_b',
    'swamp_tree_c',
    'swamp_tree_d',
    'swamp_tree_e',
    'swamp_tree_f',
    'swamp_tree_g',
    'swamp_tree_h',
  ];

  const loaded = {};
  let loadPromise = null;

  function loadSwampForgeSprites() {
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
            img.src = `${baseUrl}assets/forge/${name}.png?v=swamp63v1`;
          })
      )
    ).then(() => loaded);
    return loadPromise;
  }

  function getSwampForge(name) {
    if (!enabled) return null;
    const img = loaded[name];
    return img && img.complete && img.naturalWidth > 0 ? img : null;
  }

  function drawSwampForgeGrounded(ctx, name, cx, bottomY) {
    const img = getSwampForge(name);
    if (!img) return false;
    ctx.imageSmoothingEnabled = false;
    const dx = Math.round(cx - img.naturalWidth / 2);
    const dy = Math.round(bottomY - img.naturalHeight);
    ctx.drawImage(img, dx, dy, img.naturalWidth, img.naturalHeight);
    return true;
  }

  window.SWAMP_FORGE_ENABLED = enabled;
  window.SWAMP_FORGE_NAMES = NAMES;
  window.SWAMP_FORGE_LOADED_MAP = loaded;
  window.loadSwampForgeSprites = loadSwampForgeSprites;
  window.getSwampForge = getSwampForge;
  window.drawSwampForgeGrounded = drawSwampForgeGrounded;
})();
