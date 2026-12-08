const ENDING_ASSET_BASE = (() => {
  const s = document.currentScript && document.currentScript.src;
  return s ? s.replace(/[^/]*$/, '') + 'assets/forge/endings/' : 'assets/forge/endings/';
})();

const ENDING_FORGE_GROUPS = {
  shared: [
    'ending_reward_chest',
  ],
  flood: [
    'flood_entrance_gate',
    'flood_console_o',
    'flood_valve_v',
    'flood_cable_k',
    'flood_breaker_b',
    'flood_floor_pump_p',
    'flood_wall_pipe',
    'flood_submerged_rack',
    'flood_submerged_pump',
    'flood_submerged_pipe',
    'flood_submerged_footing',
  ],
  street: [
    'street_entrance_gate',
    'street_bakery_center',
    'street_bakery_window',
    'street_cafe_center',
    'street_cafe_window',
    'street_stripped_wood',
    'street_stripped_frame',
    'street_sign_rack',
    'street_lumber_stack',
    'street_scissor_lift',
    'street_flight_cases',
    'street_broken_camera',
    'street_fallen_light',
    'street_cable_reel',
    'street_prop_barrier',
    'street_prop_crate_flat',
    'street_floor_sawhorse',
    'street_wall_signboard',
  ],
  live: [
    'live_entrance_gate',
    'live_screen_main',
    'live_screen_side',
    'live_speaker_stack',
    'live_floor_light',
    'live_seat_single',
    'live_turnstile',
    'live_gate_scanner',
    'live_bag_check',
    'live_metal_detector',
    'live_poster_easel',
    'live_ticket_booth',
    'live_lobby_bench',
    'live_floor_console',
    'live_wall_monitor',
    'live_stanchion_post',
  ],
  tower: [
    'tower_entrance_gate',
    'tower_satellite_dish',
    'tower_feeder_array',
    'tower_oscilloscope',
    'tower_relay_racks',
    'tower_transformer',
    'tower_breakers',
    'tower_workbench',
    'tower_cable_reel',
    'tower_tool_cart',
    'tower_inspection_hatch',
    'tower_floor_tester',
    'tower_wall_meter',
  ],
};

const ENDING_FORGE_NAMES = Object.values(ENDING_FORGE_GROUPS).flat();

window.ENDING_FORGE_GROUPS = ENDING_FORGE_GROUPS;
window.ENDING_FORGE_NAMES = ENDING_FORGE_NAMES;
window.ENDING_FORGE_LOADED_MAP = {};

async function loadEndingForgeSprites() {
  if (typeof STAGE_FORGE_ENABLED !== 'undefined' && !STAGE_FORGE_ENABLED) {
    window.ENDING_FORGE_LOADED_MAP = {};
    return {};
  }
  const entries = await Promise.all(ENDING_FORGE_NAMES.map(name => new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve([name, img.complete && img.naturalWidth > 0 ? img : null]);
    img.onerror = () => resolve([name, null]);
    img.src = `${ENDING_ASSET_BASE}${name}.png?v=7`;
  })));
  const map = {};
  for (const [k, v] of entries) if (v) map[k] = v;
  window.ENDING_FORGE_LOADED_MAP = map;
  return map;
}

function getEndingForge(name) {
  if (typeof STAGE_FORGE_ENABLED !== 'undefined' && !STAGE_FORGE_ENABLED) return null;
  const img = window.ENDING_FORGE_LOADED_MAP && window.ENDING_FORGE_LOADED_MAP[name];
  return img && img.complete && img.naturalWidth > 0 ? img : null;
}

function drawEndingShadow(layer, cx, bottomY, rx, ry, alpha = 0.34) {
  if (!rx || !ry) return;
  layer.save();
  layer.fillStyle = `rgba(14, 17, 22, ${alpha})`;
  layer.beginPath();
  layer.ellipse(Math.round(cx), Math.round(bottomY), rx, ry, 0, 0, Math.PI * 2);
  layer.fill();
  layer.restore();
}

function drawEndingForgeGrounded(layer, name, cx, bottomY, shadowRx = 0, shadowRy = 0) {
  const img = getEndingForge(name);
  if (!img) return false;
  if (shadowRx > 0 && shadowRy > 0) drawEndingShadow(layer, cx, bottomY - 1, shadowRx, shadowRy);
  layer.imageSmoothingEnabled = false;
  const dx = Math.round(cx - img.naturalWidth / 2);
  const dy = Math.round(bottomY - img.naturalHeight);
  layer.drawImage(img, dx, dy);
  return true;
}

function drawEndingForgeCentered(layer, name, x, y, w, h, offsetY = 0) {
  const img = getEndingForge(name);
  if (!img) return false;
  layer.imageSmoothingEnabled = false;
  const dx = Math.round(x + (w - img.naturalWidth) / 2);
  const dy = Math.round(y + (h - img.naturalHeight) / 2 + offsetY);
  layer.drawImage(img, dx, dy);
  return true;
}

function endingEntranceGateKey(id) {
  return `${String(id || '').replace(/-/g, '_')}_entrance_gate`;
}

function hasEndingEntranceGate(id) {
  return Boolean(getEndingForge(endingEntranceGateKey(id)));
}

function drawEndingEntranceGate(layer, ending, originX, originY) {
  const img = getEndingForge(endingEntranceGateKey(ending.id));
  if (!img) return false;
  const entries = ending.entries ?? [ending.entry];
  for (const ent of entries) {
    const ex = (originX + ent.x) * 32;
    const ey = (originY + ent.y) * 32;
    const cx = ex + 16;
    const bottomY = ey + 32;
    const dx = Math.round(cx - img.naturalWidth / 2);
    const dy = Math.round(bottomY - img.naturalHeight);
    layer.save();
    layer.imageSmoothingEnabled = false;
    // Bridge the south wall's continuous top coping & side returns seamlessly behind the door
    // (sampling pure horizontal wall interior from the flanking south wall tile, avoiding its corner bevel).
    const srcX = ex - 20;
    const bridgeLeft = Math.min(ex - 4, dx);
    const bridgeRight = Math.max(ex + 36, dx + img.naturalWidth);
    for (let bx = bridgeLeft; bx < bridgeRight; bx += 8) {
      const bw = Math.min(8, bridgeRight - bx);
      layer.drawImage(layer.canvas, srcX, ey, bw, 9, bx, ey, bw, 9);
    }
    // If door is narrower than 32px (e.g. 30px), fill the 1-2px side jamb returns from the wall face
    if (dx > ex) {
      const gap = dx - ex;
      layer.drawImage(layer.canvas, srcX, ey + 8, gap, 24, ex, ey + 8, gap, 24);
    }
    if (dx + img.naturalWidth < ex + 32) {
      const rightStart = dx + img.naturalWidth;
      const gap = (ex + 32) - rightStart;
      layer.drawImage(layer.canvas, srcX, ey + 8, gap, 24, rightStart, ey + 8, gap, 24);
    }
    // Subtle crisp threshold contact shadow flush along the south wall base
    const sw = Math.min(44, img.naturalWidth);
    layer.fillStyle = 'rgba(12, 15, 20, 0.34)';
    layer.fillRect(Math.round(cx - sw / 2) + 1, bottomY, sw - 2, 2);
    layer.drawImage(img, dx, dy);
    layer.restore();
  }
  return true;
}
