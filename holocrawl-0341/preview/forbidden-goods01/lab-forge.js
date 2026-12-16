// Full gpt-6.3-astra Pure-1x sprite loader for Koyori's Secret Laboratory (1-3F, Slime Pits equivalent).
// Supports `?art=code` fallback to procedural canvas art (31/31 assets).
(() => {
  const scriptSrc = document.currentScript && document.currentScript.src;
  const baseUrl = scriptSrc ? new URL('assets/forge/', scriptSrc).href : 'assets/forge/';
  const params = new URLSearchParams(location.search);
  const LAB_FORGE_ENABLED = params.get('art') !== 'code';

  const LAB_FORGE_GROUPS = {
    wallTiles: [
      'wall_lab_0',
      'wall_lab_1',
      'wall_lab_2',
      'wall_lab_ooze_0',
      'wall_lab_ooze_1',
      'wall_lab_ooze_2',
      'wall_vert_0',
      'wall_vert_1',
      'wall_vert_2',
    ],
    landmarks: [
      'lab_down_shutter',
      'lab_vault_door',
      'door_lab_closed',
      'door_lab_open',
      'lab_rune_pedestal',
      'lab_koyori_statue',
      'lab_joshukun_statue',
    ],
    walls: [
      'lab_wall_beacon',
      'lab_wall_board',
      'lab_wall_pipe',
      'lab_wall_chute',
    ],
    props: [
      'lab_bench_scanner',
      'lab_vat_intact',
      'lab_vat_broken',
      'lab_reagent_rack',
      'lab_slime_cage',
      'lab_slime_cage_sm',
      'lab_holox_crate',
      'lab_reagent_cart',
    ],
    drums: [
      'lab_drum_yellow',
      'lab_drum_tipped',
      'lab_drum_sealed',
      'lab_drum_corroded',
      'lab_drum_canisters',
    ],
  };

  const LAB_FORGE_NAMES = Object.values(LAB_FORGE_GROUPS).flat();
  const ASSET_VER = 'koyori63sd1';

  window.LAB_FORGE_ENABLED = LAB_FORGE_ENABLED;
  window.LAB_FORGE_GROUPS = LAB_FORGE_GROUPS;
  window.LAB_FORGE_NAMES = LAB_FORGE_NAMES;
  window.LAB_FORGE_LOADED_MAP = {};

  async function loadLabForgeSprites() {
    if (!LAB_FORGE_ENABLED) {
      window.LAB_FORGE_LOADED_MAP = {};
      return {};
    }
    const entries = await Promise.all(LAB_FORGE_NAMES.map(name => new Promise(resolve => {
      const img = new Image();
      img.onload = () => resolve([name, img.complete && img.naturalWidth > 0 ? img : null]);
      img.onerror = () => resolve([name, null]);
      img.src = `${baseUrl}${name}.png?v=${ASSET_VER}`;
    })));
    const map = {};
    for (const [k, v] of entries) if (v) map[k] = v;
    window.LAB_FORGE_LOADED_MAP = map;
    return map;
  }

  function getLabForge(name) {
    if (!LAB_FORGE_ENABLED) return null;
    const img = window.LAB_FORGE_LOADED_MAP && window.LAB_FORGE_LOADED_MAP[name];
    return img && img.complete && img.naturalWidth > 0 ? img : null;
  }

  // Draw pure 1x sprite centered horizontally on cx, with its bottom flush at by (zero scaling).
  function drawLabForgeGrounded(ctx, name, cx, by) {
    const img = getLabForge(name);
    if (!img || !ctx) return false;
    ctx.imageSmoothingEnabled = false;
    const dx = Math.round(cx - img.naturalWidth / 2);
    const dy = Math.round(by - img.naturalHeight);
    ctx.drawImage(img, dx, dy);
    return true;
  }

  // Draw pure 1x sprite centered cleanly inside a target box (bx, by, bw, bh).
  function drawLabForgeCentered(ctx, name, bx, by, bw, bh) {
    const img = getLabForge(name);
    if (!img || !ctx) return false;
    ctx.imageSmoothingEnabled = false;
    const dx = Math.round(bx + (bw - img.naturalWidth) / 2);
    const dy = Math.round(by + (bh - img.naturalHeight) / 2);
    ctx.drawImage(img, dx, dy);
    return true;
  }

  window.loadLabForgeSprites = loadLabForgeSprites;
  window.getLabForge = getLabForge;
  window.drawLabForgeGrounded = drawLabForgeGrounded;
  window.drawLabForgeCentered = drawLabForgeCentered;
})();
