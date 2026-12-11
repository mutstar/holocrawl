const STAGE_ASSET_BASE = (() => {
  const s = document.currentScript && document.currentScript.src;
  return s ? s.replace(/[^/]*$/, '') + 'assets/forge/' : 'assets/forge/';
})();

const STAGE_FORGE_ENABLED = new URLSearchParams(location.search).get('art') !== 'code';

const STAGE_FORGE_GROUPS = {
  studioWall: [
    'studio_wall_window',
    'studio_wall_rack',
    'studio_wall_shutter',
    'studio_patch_panel',
    'studio_charging_shelf',
    'studio_mixing_console',
    'studio_monitor_trio',
    'studio_countdown_panel',
  ],
  studioStage: [
    'studio_boom_mic_monitor',
    'studio_script_stand',
    'studio_vocal_partition',
    'studio_quiz_podium_teal',
    'studio_quiz_podium_violet',
    'studio_quiz_podium_amber',
    'studio_dolly_camera',
    'studio_backdrop_rack',
    'studio_flight_case',
    'studio_cloth_stack',
    'studio_portable_lamp',
    'studio_wood_crate',
    'studio_color_bins',
    'studio_cable_reel',
  ],
  equipment: [
    'equip_lighting_rack',
    'equip_lighting_desk',
    'equip_cable_junction',
    'equip_stage_lift',
    'equip_truss_cart',
    'equip_wall_fan',
    'equip_curtain_roll',
    'equip_power_lever',
    'equip_wall_ladder',
    'equip_spotlight_workbench',
    'work_flight_case_pair',
    'work_cable_spool',
    'work_stage_lamp',
  ],
  dock: [
    'dock_freight_lift',
    'dock_goods_shutter',
    'dock_hoist_controls',
    'dock_forklift_charger',
    'dock_inspection_window',
    'dock_wall_bumpers',
    'dock_strap_rack',
    'dock_forklift',
    'dock_scenery_pallet',
    'dock_cargo_crate',
    'dock_pallet_scale',
  ],
};

const STAGE_FORGE_NAMES = [
  ...STAGE_FORGE_GROUPS.studioWall,
  ...STAGE_FORGE_GROUPS.studioStage,
  ...STAGE_FORGE_GROUPS.equipment,
  ...STAGE_FORGE_GROUPS.dock,
];

window.STAGE_FORGE_NAMES = STAGE_FORGE_NAMES;
window.STAGE_FORGE_GROUPS = STAGE_FORGE_GROUPS;
window.STAGE_FORGE_ENABLED = STAGE_FORGE_ENABLED;

async function loadStageForgeSprites() {
  if (!STAGE_FORGE_ENABLED) {
    window.STAGE_FORGE_LOADED_MAP = {};
    return {};
  }
  const entries = await Promise.all(STAGE_FORGE_NAMES.map(name => new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve([name, img.naturalWidth > 0 ? img : null]);
    img.onerror = () => resolve([name, null]);
    img.src = `${STAGE_ASSET_BASE}${name}.png?v=4`;
  })));
  const map = {};
  for (const [k, v] of entries) if (v) map[k] = v;
  window.STAGE_FORGE_LOADED_MAP = map;
  return map;
}

function drawStageForgeCentered(ctx, img, x, y, w, h, offsetY = 0) {
  if (!img) return false;
  ctx.imageSmoothingEnabled = false;
  const dx = Math.round(x + (w - img.naturalWidth) / 2);
  const dy = Math.round(y + (h - img.naturalHeight) / 2 + offsetY);
  ctx.drawImage(img, dx, dy);
  return true;
}

function drawStageForgeGrounded(ctx, img, cx, bottomY) {
  if (!img) return false;
  ctx.imageSmoothingEnabled = false;
  const dx = Math.round(cx - img.naturalWidth / 2);
  const dy = Math.round(bottomY - img.naturalHeight);
  ctx.drawImage(img, dx, dy);
  return true;
}

function paintStageRadialGlow(ctx, cx, cy, radius, innerRgba, midRgba) {
  if (typeof HoloPixelLight !== 'undefined') {
    HoloPixelLight.drawGlow(ctx, cx, cy, radius, radius, midRgba ? [innerRgba, midRgba] : [innerRgba]);
    return;
  }
  ctx.save();
  const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, radius);
  g.addColorStop(0, innerRgba);
  if (midRgba) g.addColorStop(0.5, midRgba);
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(Math.floor(cx - radius), Math.floor(cy - radius), Math.ceil(radius * 2), Math.ceil(radius * 2));
  ctx.restore();
}

function stageCoordHash(seedStr, salt, x, y) {
  let h = 2166136261;
  const s = `${seedStr}:${salt}`;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  h = Math.imul(h ^ x, 0x85ebca6b);
  h = Math.imul(h ^ y, 0xc2b2ae35);
  h ^= h >>> 16;
  h = Math.imul(h, 0x7feb352d);
  h ^= h >>> 15;
  h = Math.imul(h, 0x846ca68b);
  return (h ^ (h >>> 16)) >>> 0;
}
