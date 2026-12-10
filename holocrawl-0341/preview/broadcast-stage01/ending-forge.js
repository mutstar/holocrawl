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
  office: [
    'office_entrance_gate',
    'office_latch_door_closed',
    'office_latch_door_open',
    'office_window_left',
    'office_window_right',
    'office_yagoo_display',
    'office_workstation_snapped',
    'office_workstation_tilted',
    'office_sofa_left',
    'office_sofa_right',
    'office_tea_table',
    'office_fallen_chair',
    'office_conference_table',
    'office_whiteboard',
    'office_filing_cabinets',
    'office_potted_plant',
    'office_wall_blinds',
  ],
  garden: [
    'garden_entrance_gate',
    'garden_glasshouse',
    'garden_water_tank',
    'garden_dolly_camera',
    'garden_potting_bench',
    'garden_plant_cart',
    'garden_wheelbarrow_spade',
    'garden_seed_drawers',
    'garden_seed_cabinet',
    'garden_floor_planter_p',
    'garden_wall_growlight',
    'garden_crop_leafy',
    'garden_crop_herbs',
    'garden_crop_blooms',
  ],
  archive: [
    'archive_entrance_gate',
    'archive_film_rack_a',
    'archive_film_rack_b',
    'archive_inspection_bench',
    'archive_packing_table',
    'archive_reel_bin_a',
    'archive_reel_bin_b',
    'archive_cabinet_tall',
    'archive_cabinet_short',
    'archive_film_cart',
    'archive_wall_hygrometer',
  ],
  mirror: [
    'mirror_entrance_gate',
    'mirror_bulb_vanity',
    'mirror_standing_mirror',
    'mirror_costume_holo_a',
    'mirror_costume_holo_b',
    'mirror_vanity_wide',
    'mirror_vanity_small',
    'mirror_mannequin_standing',
    'mirror_mannequin_reaching',
    'mirror_mannequin_seated',
    'mirror_mannequin_fallen',
    'mirror_prop_oval',
    'mirror_prop_tall',
    'mirror_prop_wide',
  ],
  rail: [
    'rail_entrance_gate',
    'rail_pekodam',
    'rail_aquamarine',
    'rail_sakura_tree',
    'rail_menya_botan',
    'rail_subaru_duck',
    'rail_pekoland',
    'rail_rabbit_office',
    'rail_moon_workbench',
    'rail_carrot_beds',
    'rail_sora_station',
    'rail_diamond_rack',
    'rail_supply_chests',
    'rail_minecart',
    'rail_ore_cart',
    'rail_creeper',
    'rail_prop_chest_o',
    'rail_floor_bench_p',
    'rail_wall_blueprint',
  ],
  'fan-mail': [
    'fan_mail_entrance_gate',
    'fan_mail_postbox',
    'fan_mail_sorting_desk',
    'fan_mail_pigeonholes',
    'fan_mail_dispatch_cart',
    'fan_mail_sacks_a',
    'fan_mail_sacks_b',
    'fan_mail_gift_parcels',
    'fan_mail_bundles',
    'fan_mail_floor_tray_p',
    'fan_mail_wall_slots',
  ],
  'family-bakery': [
    'family_bakery_entrance_gate',
    'family_bakery_window_bay',
    'family_bakery_bread_sign',
    'family_bakery_counter',
    'family_bakery_bread_oven',
    'family_bakery_bread_van',
    'family_bakery_altar',
    'family_bakery_baskets',
    'family_bakery_cooling_rack',
    'family_bakery_kneading_table',
    'family_bakery_aprons',
    'family_bakery_pew',
    'family_bakery_flowers',
    'family_bakery_cafe_table',
  ],
  'fubuki-er': [
    'fubuki_er_entrance_gate',
    'fubuki_er_fox_sign',
    'fubuki_er_ambulance',
    'fubuki_er_nurses',
    'fubuki_er_admissions',
    'fubuki_er_director_portrait',
    'fubuki_er_director_desk',
    'fubuki_er_operating',
    'fubuki_er_supply',
    'fubuki_er_monitor',
    'fubuki_er_bed',
    'fubuki_er_curtain',
    'fubuki_er_waiting',
    'fubuki_er_gurney',
    'fubuki_er_ward_door_closed',
    'fubuki_er_ward_door_open',
    'fubuki_er_director_shelf',
  ],
  'okayu-garage': [
    'okayu_garage_entrance_gate',
    'okayu_garage_lift',
    'okayu_garage_onigiri_counter',
    'okayu_garage_parts_rack',
    'okayu_garage_paint_shell',
    'okayu_garage_tools',
    'okayu_garage_charging_station',
    'okayu_garage_engine_hoist',
    'okayu_garage_compressor',
    'okayu_garage_tyres',
    'okayu_garage_paint_door',
    'okayu_garage_wash_reel',
    'okayu_garage_wash_kit',
    'okayu_garage_diagnostics',
    'okayu_garage_roller_chest',
    'okayu_garage_sketch_easel',
    'okayu_garage_paint_cart',
    'okayu_garage_bins',
    'okayu_garage_keys',
  ],
  'oozora-police': [
    'oozora_police_entrance_gate',
    'oozora_police_cruiser',
    'oozora_police_subaru_crest',
    'oozora_police_baelz_crest',
    'oozora_police_front_desk',
    'oozora_police_file_cabinet',
    'oozora_police_gun_rack',
    'oozora_police_patrol_gear',
    'oozora_police_radio_desk',
    'oozora_police_observation_glass',
    'oozora_police_interview_table',
    'oozora_police_case_board',
    'oozora_police_waiting_bench',
    'oozora_police_motor_lockers',
    'oozora_police_booking',
    'oozora_police_cell_grille',
    'oozora_police_cell_divider',
    'oozora_police_cell_cot_blue',
    'oozora_police_cell_cot_tan',
    'oozora_police_cell_cot_olive',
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
    img.src = `${ENDING_ASSET_BASE}${name}.png?v=33`;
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
    // (sampling pure horizontal wall interior from whichever flanking south wall tile is not a vertical corner).
    const isPureHorizSouthWall = (tx, ty) => {
      if (typeof endingTile !== 'function') return true;
      return endingTile(ending, tx, ty) === '#' && endingTile(ending, tx, ty + 1) !== '#';
    };
    const leftClean = isPureHorizSouthWall(ent.x - 1, ent.y);
    const rightClean = isPureHorizSouthWall(ent.x + 1, ent.y);
    const srcX = (!leftClean && rightClean) ? ex + 44 : ex - 20;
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
