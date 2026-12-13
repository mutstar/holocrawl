// Residual City 4-7F (Goods Shopping Arcade) — DCSS 32x32 gpt-6.3-astra Full Sprite-Forge Renderer.
// Calm large-slab 32x32/64x32 terrazzo floor, 360-deg random-walker wear, and FloorOvergrowth in Canvas code;
// seamless 3-tile glazed ceramic arcade walls (4-5F / 6-7F), champagne-steel arched glass double doors (closed/open),
// all 17 merch/logistics prop variants and 10 storefront/shutter/sign wall fixtures as pure-1x gpt-6.3-astra PNGs (35 total)!

const CM_ASSET_BASE = (() => {
  const s = document.currentScript && document.currentScript.src;
  return s ? s.replace(/[^/]*$/, '') + 'assets/forge/' : 'assets/forge/';
})();
const CM_FORGE_ENABLED = new URLSearchParams(location.search).get('art') !== 'code';
const CM_FORGE_NAMES = [
  'arcade_lamp_orange', 'arcade_lamp_pink', 'arcade_lamp_dim',
  'gacha_bank', 'acrylic_showcase', 'cargo_rolltainer',
  'apparel_rack_full', 'apparel_rack_empty', 'badge_pegboard',
  'plush_wagon', 'poster_bin', 'folding_crates',
  'boxes_open', 'boxes_closed', 'shopping_bags',
  'trash_bags', 'recycling_bin',
  'wall_acrylic_window', 'wall_shirt_window',
  'wall_goods_awning_cyan', 'wall_goods_awning_red',
  'wall_poster_wall', 'wall_half_shutter',
  'wall_closed_shutter', 'wall_closed_shutter_aged',
  'wall_arcade_sign', 'wall_shutter_box',
  'wall_face_4f_0', 'wall_face_4f_1', 'wall_face_4f_2',
  'wall_face_7f_0', 'wall_face_7f_1', 'wall_face_7f_2',
  'wall_vert_0', 'wall_vert_1', 'wall_vert_2',
  'door_market_closed', 'door_market_open',
];
const CM_FORGE_SPRITES = {};
const CM_ASSET_LISTENERS = [];

function isCityMarketForgeReady(name) {
  if (!CM_FORGE_ENABLED) return false;
  const img = CM_FORGE_SPRITES[name];
  return Boolean(img && img.complete && img.naturalWidth > 0);
}
function allCityMarketSpritesComplete() {
  if (!CM_FORGE_ENABLED) return true;
  for (const n of CM_FORGE_NAMES) {
    if (!CM_FORGE_SPRITES[n] || !CM_FORGE_SPRITES[n].complete) return false;
  }
  return true;
}
function checkCityMarketAssets() {
  if (allCityMarketSpritesComplete()) {
    for (const fn of CM_ASSET_LISTENERS.splice(0)) fn();
  }
}
if (CM_FORGE_ENABLED) {
  for (const n of CM_FORGE_NAMES) {
    const img = new Image();
    img.onload = img.onerror = checkCityMarketAssets;
    img.src = `${CM_ASSET_BASE}${n}.png?v=2`;
    CM_FORGE_SPRITES[n] = img;
  }
}
function whenCityMarketAssetsReady(fn) {
  if (allCityMarketSpritesComplete()) fn();
  else CM_ASSET_LISTENERS.push(fn);
}

const MARKET_FALLBACK_COLORS = [
  '#49E0F4', '#FF8FDF', '#7EC2FE', '#FEE039', '#BA2C2B', '#B190FC',
  '#43BFEF', '#FDAB45', '#A2D5C4', '#F09CC0', '#6E5BF4', '#119A5C',
];

function pickMarketColors(seedInt, count) {
  const members = (typeof MarketMembers !== 'undefined' && Array.isArray(MarketMembers) && MarketMembers.length)
    ? MarketMembers
    : null;
  const out = [];
  let h = (seedInt ^ 0x9e3779b1) >>> 0;
  for (let i = 0; i < count; i++) {
    h = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0;
    h = (h + 0x6d2b79f5) >>> 0;
    if (members) {
      const m = members[h % members.length];
      out.push(m.color || MARKET_FALLBACK_COLORS[i % MARKET_FALLBACK_COLORS.length]);
    } else {
      out.push(MARKET_FALLBACK_COLORS[h % MARKET_FALLBACK_COLORS.length]);
    }
  }
  return out;
}

function shadeHex(hex, factor) {
  const clean = String(hex || '#66d8f5').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean.padEnd(6, '8');
  const r = Math.max(0, Math.min(255, Math.round(parseInt(full.slice(0, 2), 16) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(parseInt(full.slice(2, 4), 16) * factor)));
  const b = Math.max(0, Math.min(255, Math.round(parseInt(full.slice(4, 6), 16) * factor)));
  return `rgb(${r},${g},${b})`;
}

function tintHex(hex, mixWhite) {
  const clean = String(hex || '#66d8f5').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean.padEnd(6, '8');
  const r = Math.min(255, Math.round(parseInt(full.slice(0, 2), 16) * (1 - mixWhite) + 255 * mixWhite));
  const g = Math.min(255, Math.round(parseInt(full.slice(2, 4), 16) * (1 - mixWhite) + 255 * mixWhite));
  const b = Math.min(255, Math.round(parseInt(full.slice(4, 6), 16) * (1 - mixWhite) + 255 * mixWhite));
  return `rgb(${r},${g},${b})`;
}

// ---------- 1. WALL FIXTURES / STOREFRONTS (7 types, crisp 22px facade alignment) ----------

function renderMarketWallFixtureSprite(id, seedInt, level) {
  const isWide = id !== 'arcade-sign';
  const w = isWide ? 64 : 32;
  const sprite = document.createElement('canvas');
  sprite.width = w;
  sprite.height = 32;
  const ctx = sprite.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const p = (c, x, y, ww, hh) => { ctx.fillStyle = c; ctx.fillRect(x, y, ww, hh); };
  const cols = pickMarketColors(seedInt, 4);
  const dim = level >= 7;

  // FULL SPRITE-FORGE MODE: draw 1x Astra+sprite-forge storefront/shutter PNG centered cleanly in 22px wall face!
  if (CM_FORGE_ENABLED) {
    const mixBit = ((seedInt >>> 3) ^ (seedInt >>> 7) ^ (seedInt >>> 11)) & 1;
    let key = null;
    if (id === 'acrylic-window') key = 'wall_acrylic_window';
    else if (id === 'shirt-window') key = 'wall_shirt_window';
    else if (id === 'goods-awning') key = mixBit === 0 ? 'wall_goods_awning_cyan' : 'wall_goods_awning_red';
    else if (id === 'poster-wall') key = 'wall_poster_wall';
    else if (id === 'half-shutter') key = 'wall_half_shutter';
    else if (id === 'closed-shutter') key = (level >= 6 && mixBit === 0) ? 'wall_closed_shutter_aged' : 'wall_closed_shutter';
    else key = (level <= 5 || (seedInt % 3 === 0)) ? 'wall_arcade_sign' : 'wall_shutter_box';

    if (key && isCityMarketForgeReady(key)) {
      const img = CM_FORGE_SPRITES[key];
      const dx = Math.floor((w - img.naturalWidth) / 2);
      const dy = Math.min(31 - img.naturalHeight, Math.max(8, 30 - img.naturalHeight));
      ctx.fillStyle = 'rgba(12, 17, 23, 0.36)';
      ctx.fillRect(dx + 1, dy + img.naturalHeight - 1, img.naturalWidth - 2, 2);
      ctx.drawImage(img, dx, dy);
      // Subtle dimmed glass mood on abandoned 7F open shopfronts
      if (dim && id !== 'closed-shutter' && id !== 'half-shutter' && key !== 'wall_shutter_box') {
        ctx.fillStyle = 'rgba(14, 20, 28, 0.24)';
        ctx.fillRect(dx + 2, dy + 2, Math.max(1, img.naturalWidth - 4), Math.max(1, img.naturalHeight - 4));
      }
      return sprite;
    }
  }

  if (id === 'acrylic-window') {
    // 64x32 illuminated Hololive Acrylic Stand Glass Shopfront Showcase
    p('#0c111766', 4, 29, 57, 3);
    p('#0c1117', 3, 8, 58, 22);
    p('#5f6d78', 4, 9, 56, 20);
    p('#a8b8c4', 5, 9, 54, 1);
    p('#2b343d', 5, 28, 54, 1);
    // Warm illuminated display interior (dimmed slightly on 7F)
    p(dim ? '#182029' : '#1b2a38', 6, 11, 52, 16);
    p(dim ? '#24303b' : '#284052', 7, 12, 50, 12);
    // Top LED gallery light strip
    p(dim ? '#7a96a3' : '#e8fbff', 8, 11, 48, 1);
    p(dim ? '#4c667544' : '#7ae8ff44', 8, 12, 48, 3);
    // Glass display shelf & 3 crisp member-colored acrylic stands on clear circular bases!
    p('#8fa3b0', 7, 25, 50, 2);
    p('#d6e6f0', 8, 25, 48, 1);
    for (let i = 0; i < 3; i++) {
      const sx = 12 + i * 17;
      const mc = cols[i];
      // Clear acrylic base oval
      p('#9ce8ff', sx, 24, 9, 2);
      p('#eefaff', sx + 1, 24, 5, 1);
      // Crisp 1px acrylic cutout silhouette + idol figure inside!
      p('#d6f4ffaa', sx + 1, 13, 7, 11);
      p('#131b24', sx + 2, 14, 5, 10);
      // Hair / head + vibrant member costume + accent
      p(tintHex(mc, 0.35), sx + 3, 14, 3, 3);
      p('#ffe4d0', sx + 3, 16, 3, 2);
      p(mc, sx + 2, 18, 5, 4);
      p(tintHex(mc, 0.55), sx + 3, 18, 2, 2);
      p('#eef6fa', sx + 3, 22, 3, 2);
    }
    // Crisp diagonal showcase glass glare
    p('#ffffff33', 9, 12, 3, 12);
    p('#ffffff22', 48, 12, 2, 10);
  } else if (id === 'shirt-window') {
    // 64x32 illuminated Member-Color T-Shirt & Apparel Shopfront Display
    p('#0c111766', 4, 29, 57, 3);
    p('#0c1117', 3, 8, 58, 22);
    p('#596773', 4, 9, 56, 20);
    p('#a2b3bf', 5, 9, 54, 1);
    p(dim ? '#192028' : '#212b38', 6, 11, 52, 16);
    // Top chrome hanger bar
    p('#aebfc9', 7, 13, 50, 1);
    p('#ffffff', 9, 13, 44, 1);
    // 3 crisp member-colored T-shirts hanging side by side!
    for (let i = 0; i < 3; i++) {
      const sx = 9 + i * 17;
      const mc = cols[i];
      // Hanger hook
      p('#dce8f0', sx + 5, 13, 2, 2);
      // Crisp T-shirt silhouette with sleeves & bright member print!
      p('#0c1117', sx, 15, 12, 11);
      p(shadeHex(mc, 0.65), sx + 1, 16, 10, 9);
      p(mc, sx + 1, 16, 9, 8);
      p(tintHex(mc, 0.35), sx + 2, 16, 7, 2);
      // Sleeve notch cuts
      p(dim ? '#192028' : '#212b38', sx, 20, 2, 6);
      p(dim ? '#192028' : '#212b38', sx + 10, 20, 2, 6);
      // Mini crisp chest print emblem
      p('#ffffffcc', sx + 4, 19, 4, 2);
      p(tintHex(mc, 0.6), sx + 5, 22, 2, 1);
    }
    // Lower window sill & subtle price plaque
    p('#6e7f8c', 6, 27, 52, 2);
    p('#ffe08a', 26, 27, 12, 1);
    p('#ffffff28', 8, 12, 4, 14);
  } else if (id === 'goods-awning') {
    // 64x32 Japanese Goods Shopfront with Striped Canvas Awning & Counter Window!
    p('#0c111766', 4, 29, 57, 3);
    p('#0c1117', 3, 7, 58, 23);
    // Recessed warm lit shop counter window below awning
    p(dim ? '#181e26' : '#24313d', 5, 16, 54, 12);
    p(dim ? '#252f38' : '#354959', 6, 17, 52, 8);
    // Mini merch plushies & gift boxes sitting on counter shelf
    for (let i = 0; i < 4; i++) {
      const bx = 9 + i * 12;
      const mc = cols[i];
      p('#0c1117', bx, 19, 8, 7);
      p(mc, bx + 1, 20, 6, 5);
      p(tintHex(mc, 0.45), bx + 2, 20, 3, 2);
      p('#eef6fa', bx + 3, 22, 2, 1);
    }
    // Counter ledge
    p('#8595a1', 4, 26, 56, 3);
    p('#cbd8e0', 5, 26, 54, 1);
    // Vibrant striped shopping-arcade awning overhanging top (y=8..16)!
    const stripeMain = cols[0];
    const stripeDark = shadeHex(stripeMain, 0.65);
    for (let s = 0; s < 9; s++) {
      const sx = 4 + s * 6;
      const sw = s === 8 ? 8 : 6;
      const isCol = s % 2 === 0;
      p(isCol ? stripeMain : '#e8eef2', sx, 8, sw, 6);
      p(isCol ? tintHex(stripeMain, 0.35) : '#ffffff', sx, 8, sw, 2);
      p(isCol ? stripeDark : '#b8c4cc', sx, 14, sw, 2);
    }
    p('#0c1117', 4, 16, 56, 1);
  } else if (id === 'poster-wall') {
    // 64x32 Goods Release Poster Showcase + Glowing Mini Arcade Header
    p('#0c111766', 4, 29, 57, 3);
    p('#0c1117', 3, 8, 58, 22);
    p('#53626e', 4, 9, 56, 20);
    p('#9cb0bd', 5, 9, 54, 1);
    p('#161e26', 6, 11, 52, 16);
    // 3 vivid member-colored goods release posters
    for (let i = 0; i < 3; i++) {
      const px = 8 + i * 17;
      const mc = cols[i];
      p('#0b1016', px, 12, 14, 14);
      p(shadeHex(mc, 0.42), px + 1, 13, 12, 12);
      p(mc, px + 1, 13, 12, 3);
      p('#ffffffcc', px + 2, 14, 7, 1);
      // Character silhouette & star burst
      p(tintHex(mc, 0.55), px + 5, 17, 4, 5);
      p('#ffe4d0', px + 6, 17, 2, 2);
      p('#eef4f8', px + 2, 23, 10, 1);
    }
    if (!dim) p('#5ce6f566', 6, 27, 52, 1);
  } else if (id === 'half-shutter') {
    // 64x32 Half-Lowered Corrugated Arcade Steel Shutter (peeking merch cartons underneath!)
    p('#0c111766', 4, 29, 57, 3);
    p('#0c1117', 3, 8, 58, 22);
    p('#4e5b66', 4, 9, 56, 20);
    // Dark unlit shop interior underneath the half-open shutter (y=19..28)
    p('#121820', 6, 19, 52, 9);
    // Dim merch cartons peeking out from inside
    p('#5e442c', 10, 22, 11, 6);
    p('#856442', 11, 22, 9, 2);
    p('#4c6e80', 25, 23, 9, 5);
    p('#7a593b', 42, 21, 12, 7);
    p('#9c7750', 43, 21, 10, 2);
    // Heavy steel shutter box & corrugated slats pulled halfway down (y=9..20)
    p('#6c7c87', 5, 9, 54, 3);
    p('#aebfc9', 6, 9, 52, 1);
    for (let sy = 12; sy <= 18; sy += 2) {
      p('#7b8c98', 6, sy, 52, 1);
      p('#3a4752', 6, sy + 1, 52, 1);
    }
    // Bottom handle rail of shutter
    p('#161e26', 6, 20, 52, 1);
    p('#c4d4de', 27, 19, 10, 1);
  } else if (id === 'closed-shutter') {
    // 64x32 Fully Closed Corrugated Steel Arcade Shutter (7F signature — optional rust/sale sticker wear!)
    p('#0c111766', 4, 29, 57, 3);
    p('#0c1117', 3, 8, 58, 22);
    p('#47545e', 4, 9, 56, 20);
    // Top shutter housing hood
    p('#667682', 5, 9, 54, 3);
    p('#a8b8c4', 6, 9, 52, 1);
    p('#232c33', 5, 12, 54, 1);
    // Full-height corrugated steel shutter ribs (y=13..27)
    for (let sy = 13; sy <= 25; sy += 2) {
      p('#6e7f8c', 6, sy, 52, 1);
      p('#36434d', 6, sy + 1, 52, 1);
    }
    // Bottom lock bar & chrome pull handle + padlock
    p('#4a5963', 6, 27, 52, 2);
    p('#c4d4de', 26, 27, 12, 1);
    p('#e8b84a', 31, 28, 3, 2);
    // Subtle aged "CLOSED / SALE" taped notice or rust stain on deeper floors (6F-7F)
    if (level >= 6 && (seedInt % 3 === 0)) {
      p('#d8d2c2', 11, 16, 9, 7);
      p('#c74a58', 12, 17, 7, 2);
      p('#47545e', 12, 20, 6, 1);
    }
    if (level >= 7 && (seedInt % 2 === 1)) {
      p('#543b2f88', 40, 21, 12, 6);
      p('#3b2a22aa', 43, 24, 7, 3);
    }
  } else {
    // 32x32 'arcade-sign': Glowing vertical protruding shop neon signboard (4-5F) or shutter switch box (6-7F)
    if (level <= 5 || (seedInt % 3 === 0)) {
      const mc = cols[0];
      p('#0c1117', 6, 9, 20, 19);
      p('#475866', 7, 10, 18, 17);
      p('#9eb1bc', 8, 10, 16, 1);
      p(dim ? '#1a222b' : shadeHex(mc, 0.35), 9, 12, 14, 13);
      p(dim ? '#5a6e7c' : mc, 10, 13, 12, 3);
      p('#ffffffcc', 11, 14, 8, 1);
      p(dim ? '#7a8e9c' : '#ffe08a', 11, 18, 10, 2);
      p('#eef6fa', 11, 22, 8, 1);
    } else {
      // Shutter control box & conduit
      p('#0c1117', 12, 24, 4, 7);
      p('#5c6e7a', 13, 25, 2, 6);
      p('#0c1117', 8, 10, 16, 15);
      p('#6a7c8a', 9, 11, 14, 13);
      p('#aebfc9', 10, 11, 12, 1);
      p('#1a222b', 11, 13, 10, 9);
      p('#54e0a8', 13, 15, 2, 2);
      p('#e85662', 17, 15, 2, 2);
      p('#9eb1bc', 13, 19, 6, 2);
    }
  }
  return sprite;
}

// ---------- 2. WALLS, ROOFS & FLOORS (22px Commercial Arcade Facade + 4px Parapet Roof) ----------

function marketWallMix(a, b, c) {
  let h = (Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 2246822519)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function drawMarketWallTile(p, left, top, level, seedHash, edges) {
  // 16-bit DCSS Commercial Goods Arcade Wall: Glazed Ceramic Fascia + Brushed Champagne-Steel Trim + Stone Cladding
  const { openN, openW, openE } = edges || {};
  const gx = left >> 5;
  const gy = top >> 5;
  const h = marketWallMix(gx, gy, seedHash ^ (level * 101));
  const v = h & 3;
  const aged = level >= 6 ? 1 : 0;

  p('#14191f', left, top, 32, 32);

  if (openN) {
    p('#0d1218', left, top, 32, 1);
    p('#bccbd6', left, top + 1, 32, 1);
    p('#7a8a98', left, top + 2, 32, 1);
    p('#414e5c', left, top + 3, 32, 1);
    p('#0d1218', left, top + 4, 32, 1);
    for (let sx = 7; sx < 32; sx += 8) p('#2c343d', left + sx, top + 1, 1, 2);
  }
  if (openW) {
    p('#0d1218', left, top, 1, 6);
    p('#95a3b0', left + 1, top, 1, 6);
    p('#667380', left + 2, top, 1, 6);
    p('#3a434d', left + 3, top, 1, 6);
  }
  if (openE) {
    p('#3a434d', left + 28, top, 1, 6);
    p('#5b6873', left + 29, top, 1, 6);
    p('#818f9c', left + 30, top, 1, 6);
    p('#0d1218', left + 31, top, 1, 6);
  }

  // FULL SPRITE-FORGE MODE: seamless 3-tile gpt-6.3-astra pure-1x glazed ceramic arcade wall (rows 6-31)!
  const wallKey = (level >= 6 ? 'wall_face_7f_' : 'wall_face_4f_') + (((gx % 3) + 3) % 3);
  if (CM_FORGE_ENABLED && p && p.ctx && isCityMarketForgeReady(wallKey)) {
    const wimg = CM_FORGE_SPRITES[wallKey];
    p.ctx.imageSmoothingEnabled = false;
    p.ctx.drawImage(wimg, left, top + 6);
    if (openW) {
      p('#0f141a', left, top + 6, 1, 26);
      p('#95a3b0', left + 1, top + 7, 1, 23);
    }
    if (openE) {
      p('#20262e', left + 30, top + 7, 1, 23);
      p('#0f141a', left + 31, top + 6, 1, 26);
    }
    return;
  }

  // Commercial Arcade Parapet Cap & Champagne-Slate Cornice (rows 6-9)
  p('#10151b', left, top + 6, 32, 1);
  p('#a6b4bf', left, top + 7, 32, 1);
  p('#727f8c', left, top + 8, 32, 1);
  for (let cx = 0; cx < 32; cx += 8) {
    p('#b6c3ce', left + cx + 1, top + 7, 6, 1);
    p('#444e59', left + cx, top + 7, 1, 2);
    if (cx + 1 < 32) p('#8b98a6', left + cx + 1, top + 8, 3, 1);
  }
  p('#262e36', left, top + 9, 32, 1);

  // Course 1 (rows 10-14): Glazed 8px Commercial Arcade Ceramic Fascia Tiles
  const tileTones = aged
    ? ['#515a63', '#4b545d', '#56606a', '#48515a']
    : ['#58626c', '#525b65', '#5e6873', '#4e5761'];
  const tileHi = aged ? '#6c7682' : '#74808c';
  p('#2e363f', left, top + 14, 32, 1);
  for (let tx = 0; tx < 32; tx += 8) {
    const tv = (v + (tx >> 3)) & 3;
    const th = marketWallMix(gx * 4 + (tx >> 3), gy, seedHash ^ 211);
    p(tileTones[tv], left + tx, top + 10, 8, 4);
    p(tileHi, left + tx + 1, top + 10, 6, 1);
    p('#414a54', left + tx, top + 13, 8, 1);
    p('#323a44', left + tx, top + 10, 1, 5);
    if ((th & 3) === 0) p('#7f8c99', left + tx + 2 + (th % 4), top + 11, 2, 1);
    if (aged && (th & 7) < 3) p('#3b434d', left + tx + 2 + ((th >> 3) % 4), top + 12, 2, 1);
  }

  // Horizontal Brushed Champagne-Steel Commercial Trim Molding Rail (rows 15-16)
  p('#8895a1', left, top + 15, 32, 1);
  p('#414b54', left, top + 16, 32, 1);
  for (let mx = 0; mx < 32; mx += 16) {
    p('#a1aeb9', left + mx + 1, top + 15, 13, 1);
    p('#2c343d', left + mx, top + 15, 1, 2);
  }

  // Courses 2-3 (rows 17-26): Staggered 16px Brushed Architectural Stone-Composite Shopfront Cladding
  const cladTones = aged
    ? ['#4c555f', '#464f59', '#525b66', '#434c55']
    : ['#525b65', '#4c555f', '#58626c', '#49525c'];
  const cladHi = aged ? '#66717d' : '#6e7a86';
  const courses = [
    { y: 17, h: 5, off: 0 },
    { y: 22, h: 5, off: 8 },
  ];
  for (let ci = 0; ci < courses.length; ci++) {
    const { y: cy, h: ch, off } = courses[ci];
    p('#2d353e', left, top + cy + ch - 1, 32, 1);
    for (let bi = -1; bi < 3; bi++) {
      const bx0 = bi * 16 + off;
      const xStart = Math.max(0, bx0);
      const xEnd = Math.min(32, bx0 + 16);
      if (xEnd <= xStart) continue;
      const bw = xEnd - xStart;
      const bh = marketWallMix(gx * 5 + bi, gy * 5 + ci, seedHash ^ 307);
      const bv = (v + ci * 2 + bi + 4) & 3;
      p(cladTones[bv], left + xStart, top + cy, bw, ch - 1);
      p(cladHi, left + xStart, top + cy, bw, 1);
      p('#3d4650', left + xStart, top + cy + ch - 2, bw, 1);
      if (bx0 > 0 && bx0 < 32) {
        p('#2a323b', left + bx0, top + cy, 1, ch);
        if (bx0 + 1 < 32) p('#727f8c', left + bx0 + 1, top + cy, 1, ch - 2);
      }
      if (bw > 6) {
        const sx = xStart + 2 + (bh % (bw - 4));
        p('#3e4751', left + sx, top + cy + 2, 2, 1);
        if ((bh & 3) === 0) p('#6b7784', left + xStart + 1 + ((bh >> 5) % (bw - 2)), top + cy + 1, 2, 1);
        if (aged && (bh & 7) < 4) p('#333b44', left + sx, top + cy + 3, 1, 1);
      }
    }
  }
  p('#2e363f99', left, top + 10, 1, 17);
  p('#2e363f99', left + 31, top + 10, 1, 17);

  // Polished Dark Charcoal-Granite Commercial Base Plinth Blocks (rows 27-31)
  p('#1d232b', left, top + 27, 32, 1);
  p('#65717e', left, top + 28, 32, 1);
  for (let bx = 0; bx < 32; bx += 16) {
    const gv = ((bx >> 4) + v) & 1;
    p(gv ? '#313943' : '#2b323b', left + bx, top + 29, 16, 2);
    p('#56626e', left + bx + 1, top + 28, 14, 1);
    p('#1a2027', left + bx, top + 28, 1, 3);
    p('#20262e', left + bx, top + 30, 16, 1);
    if ((h >> (bx >> 3)) & 1) p('#444e5a', left + bx + 4, top + 29, 3, 1);
  }
  p('#0f141a', left, top + 31, 32, 1);

  if (openW) {
    p('#0f141a', left, top + 6, 1, 26);
    p('#95a3b0', left + 1, top + 7, 1, 23);
  }
  if (openE) {
    p('#20262e', left + 30, top + 7, 1, 23);
    p('#0f141a', left + 31, top + 6, 1, 26);
  }
}

function drawMarketWallRoof(p, left, top, openN, openW, openE, diagNW, diagNE, capSouth) {
  const nearEdge = openN || openW || openE || capSouth || diagNW || diagNE;
  if (!nearEdge) return;

  // FULL SPRITE-FORGE MODE: zone-authentic 6.3 seamless champagne-steel & ceramic arcade vertical wall!
  const gy = top >> 5;
  const vKey = 'wall_vert_' + (((gy % 3) + 3) % 3);
  if (CM_FORGE_ENABLED && p && p.ctx && isCityMarketForgeReady(vKey)) {
    const vimg = CM_FORGE_SPRITES[vKey];
    p.ctx.imageSmoothingEnabled = false;
    if ((openW && openE) || capSouth) {
      p.ctx.drawImage(vimg, left, top);
    } else {
      if (openW) {
        p.ctx.drawImage(vimg, 0, 0, 8, 32, left, top, 8, 32);
        p('#11161c', left + 8, top + (openN ? 4 : 0), 1, 32 - (openN ? 4 : 0));
      }
      if (openE) {
        p.ctx.drawImage(vimg, 24, 0, 8, 32, left + 24, top, 8, 32);
        p('#11161c', left + 23, top + (openN ? 4 : 0), 1, 32 - (openN ? 4 : 0));
      }
    }
    if (openN) {
      p('#0d1218', left, top, 32, 1);
      p('#bccbd6', left, top + 1, 32, 1);
      p('#7a8a98', left, top + 2, 32, 1);
      p('#414e5c', left, top + 3, 32, 1);
      p('#11161c', left, top + 4, 32, 1);
      for (let sx = 7; sx < 32; sx += 8) p('#2c343d', left + sx, top + 1, 1, 2);
    }
    if (capSouth) {
      p('#11161c', left, top + 27, 32, 1);
      p('#9fb0bd', left, top + 28, 32, 1);
      p('#62707e', left, top + 29, 32, 1);
      p('#36414c', left, top + 30, 32, 1);
      p('#0d1218', left, top + 31, 32, 1);
      for (let sx = 7; sx < 32; sx += 8) p('#2c343d', left + sx, top + 28, 1, 2);
    }
    if (!openN && !openW && diagNW) {
      p('#414e5c', left, top, 5, 5);
      p('#bccbd6', left + 1, top + 1, 3, 3);
      p('#0d1218', left, top, 1, 1);
    }
    if (!openN && !openE && diagNE) {
      p('#36414c', left + 27, top, 5, 5);
      p('#9fb0bd', left + 28, top + 1, 3, 3);
      p('#0d1218', left + 31, top, 1, 1);
    }
    return;
  }

  // Narrow 1-tile vertical pillars & D-1 door caps get subtle architectural roof-deck panel seams
  if ((openW && openE) || capSouth) {
    p('#1c222a', left, top, 32, 32);
    p('#242c36', left + 4, top + 4, 24, 24);
    p('#191f27', left + 5, top + 5, 22, 22);
    p('#212832', left + 6, top + 6, 20, 20);
    p('#2b3440', left + 6, top + 15, 20, 1);
    p('#2b3440', left + 15, top + 6, 1, 20);
  }

  if (openN) {
    p('#0d1218', left, top, 32, 1);
    p('#95a3b0', left, top + 1, 32, 1);
    p('#667380', left, top + 2, 32, 1);
    p('#3c4550', left, top + 3, 32, 1);
    p('#11161c', left, top + 4, 32, 1);
    for (let sx = 7; sx < 32; sx += 8) p('#2c343d', left + sx, top + 1, 1, 2);
  }
  if (capSouth) {
    // Approved D-1 crisp 4px segmented horizontal parapet cap directly above vertical door!
    p('#11161c', left, top + 27, 32, 1);
    p('#818f9c', left, top + 28, 32, 1);
    p('#566370', left, top + 29, 32, 1);
    p('#323c46', left, top + 30, 32, 1);
    p('#0d1218', left, top + 31, 32, 1);
    for (let sx = 7; sx < 32; sx += 8) p('#2c343d', left + sx, top + 28, 1, 2);
  }
  if (openW) {
    p('#0d1218', left, top, 1, 32);
    p('#95a3b0', left + 1, top, 1, 32);
    p('#667380', left + 2, top, 1, 32);
    p('#3c4550', left + 3, top, 1, 32);
    p('#11161c', left + 4, top + (openN ? 4 : 0), 1, 32 - (openN ? 4 : 0) - (capSouth ? 4 : 0));
    for (let sy = 7; sy < 32; sy += 8) p('#2c343d', left + 1, top + sy, 2, 1);
  }
  if (openE) {
    p('#11161c', left + 27, top + (openN ? 4 : 0), 1, 32 - (openN ? 4 : 0) - (capSouth ? 4 : 0));
    p('#363f48', left + 28, top, 1, 32);
    p('#586572', left + 29, top, 1, 32);
    p('#818f9c', left + 30, top, 1, 32);
    p('#0d1218', left + 31, top, 1, 32);
    for (let sy = 7; sy < 32; sy += 8) p('#283038', left + 29, top + sy, 2, 1);
  }
  if (!openN && !openW && diagNW) {
    p('#3c4550', left, top, 4, 4);
    p('#95a3b0', left + 1, top + 1, 2, 2);
    p('#0d1218', left, top, 1, 1);
  }
  if (!openN && !openE && diagNE) {
    p('#363f48', left + 28, top, 4, 4);
    p('#818f9c', left + 29, top + 1, 2, 2);
    p('#0d1218', left + 31, top, 1, 1);
  }
}

// ---------- 2B. 16-VARIANT NON-REPEATING FLOOR MIXER (RandomFloor 4 bases x 4 rotations) ----------

function marketCoordHash(seedStr, salt, x, y) {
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

function marketRng(seedStr) {
  let n = 2166136261;
  for (let i = 0; i < seedStr.length; i++) n = Math.imul(n ^ seedStr.charCodeAt(i), 16777619);
  return () => {
    n = (n + 0x6d2b79f5) | 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let _marketFloorVariants = null;
function getMarketFloorVariants() {
  if (_marketFloorVariants) return _marketFloorVariants;
  // Calm large-slab (32x32 & 64x32 wide) brushed commercial arcade terrazzo paving:
  // 4 broad subtle warm slate-indigo terrazzo washes x 4 rotations = 16 seamless non-repeating slab faces!
  // Zero tiny 16px quartered sub-squares or dizzy patchwork!
  const surfaces = [];
  for (let b = 0; b < 4; b++) {
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 32;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const p = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

    // Distinct commercial shopping-arcade brushed indigo-charcoal terrazzo tone (warmer/richer than 1-3F outdoor slate!)
    const baseCol = b === 0 ? '#333844' : b === 1 ? '#363b48' : b === 2 ? '#313642' : '#353a46';
    p(baseCol, 0, 0, 32, 32);

    // Broad calm satin terrazzo tonal wash (2-3 steps from base, ZERO noisy 1-2px bright confetti!)
    if (b === 0) {
      p('#2f3440', 3, 4, 15, 11);
      p('#383e4c', 14, 16, 14, 12);
      p('#2e333e', 5, 22, 9, 6);
    } else if (b === 1) {
      p('#3a404e', 4, 3, 18, 9);
      p('#303541', 12, 14, 16, 13);
      p('#393f4d', 3, 21, 11, 7);
    } else if (b === 2) {
      p('#373d4a', 11, 5, 17, 12);
      p('#2d323e', 3, 14, 14, 13);
      p('#353b47', 18, 22, 10, 6);
    } else {
      p('#2f3440', 14, 3, 14, 14);
      p('#383e4c', 4, 12, 16, 14);
      p('#2e333f', 15, 21, 12, 7);
    }
    surfaces.push(c);
  }

  const variants = [];
  for (let b = 0; b < 4; b++) {
    for (let rot = 0; rot < 4; rot++) {
      const c = document.createElement('canvas');
      c.width = 32;
      c.height = 32;
      const ctx = c.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.save();
      ctx.translate(16, 16);
      ctx.rotate((rot * Math.PI) / 2);
      ctx.drawImage(surfaces[b], -16, -16);
      ctx.restore();

      const p = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
      if ((b + rot) % 5 === 0) p('#2b303b', 26, 26, 4, 4);
      else if ((b + rot) % 7 === 0) p('#3b4250', 3, 3, 6, 4);
      variants.push(c);
    }
  }
  _marketFloorVariants = variants;
  return variants;
}

function drawMarketFloorTile(pOrCtx, left, top, x, y, level, isPromenade, seedStr) {
  const seed = seedStr || 'market';
  const idx = marketCoordHash(seed, 'floor16', x, y) % 16;
  const tiles = getMarketFloorVariants();

  // Calm large commercial terrazzo slabs (32x32 & occasional 64x32 wide mall tiles — ZERO tiny busy grid!)
  const rowShift = (y & 1);
  const pairIndex = Math.floor((x + rowShift) / 2);
  const isRightHalfOfPair = ((x + rowShift) & 1) === 1;
  const mergeWithLeft = isRightHalfOfPair && (marketCoordHash(seed, 'wide64', pairIndex, y) % 100) < 48;
  const subtleTint = marketCoordHash(seed, 'slabTone', mergeWithLeft ? x - 1 : x, y) % 5;

  function paintSlabOnto(ctx) {
    ctx.drawImage(tiles[idx], left, top);
    if (subtleTint === 0) {
      ctx.fillStyle = 'rgba(18, 22, 30, 0.09)';
      ctx.fillRect(left, top, 32, 32);
    } else if (subtleTint === 1) {
      ctx.fillStyle = 'rgba(165, 178, 208, 0.05)';
      ctx.fillRect(left, top, 32, 32);
    }
    if (isPromenade) {
      ctx.fillStyle = 'rgba(148, 166, 196, 0.08)';
      ctx.fillRect(left, top, 32, 32);
    }
    // Soft low-contrast satin brass-tinted mall joint & gentle top bevel
    ctx.fillStyle = '#252934';
    ctx.fillRect(left, top, 32, 1);
    ctx.fillStyle = '#3f4555';
    ctx.fillRect(left + (mergeWithLeft ? 0 : 1), top + 1, mergeWithLeft ? 32 : 31, 1);
    if (!mergeWithLeft) {
      ctx.fillStyle = '#252934';
      ctx.fillRect(left, top, 1, 32);
      ctx.fillStyle = 'rgba(160, 174, 204, 0.07)';
      ctx.fillRect(left + 1, top + 2, 1, 29);
    }
  }

  if (pOrCtx && typeof pOrCtx.drawImage === 'function') {
    paintSlabOnto(pOrCtx);
    return;
  }
  if (pOrCtx && pOrCtx.ctx && typeof pOrCtx.ctx.drawImage === 'function') {
    paintSlabOnto(pOrCtx.ctx);
    return;
  }
  const tmp = document.createElement('canvas');
  tmp.width = 32;
  tmp.height = 32;
  const tctx = tmp.getContext('2d');
  tctx.imageSmoothingEnabled = false;
  tctx.drawImage(tiles[idx], 0, 0);
  tctx.fillStyle = '#252934';
  tctx.fillRect(0, 0, 32, 1);
  tctx.fillStyle = '#3f4555';
  tctx.fillRect(mergeWithLeft ? 0 : 1, 1, mergeWithLeft ? 32 : 31, 1);
  if (!mergeWithLeft) {
    tctx.fillStyle = '#252934';
    tctx.fillRect(0, 0, 1, 32);
  }
  const data = tctx.getImageData(0, 0, 32, 32).data;
  for (let py = 0; py < 32; py++) {
    for (let px = 0; px < 32; px++) {
      const i = (py * 32 + px) * 4;
      pOrCtx(`rgb(${data[i]},${data[i + 1]},${data[i + 2]})`, left + px, top + py, 1, 1);
    }
  }
}

// ---------- 2C. INDEPENDENT 360-DEG RANDOM-WALKER WALL & FLOOR WEAR (Wear110 + FloorOvergrowth) ----------

function drawMarketWallWear(ctx, map, level, isSolidFor) {
  const age = Math.max(0, Math.min(3, level - 4));
  if (age === 0) return; // 4F Shopfront Approach is clean!
  const { w, h, cells } = map;
  const W = w * 32;
  const H = h * 32;
  const seed = map.seed || 'market';

  // Build exact 22px front-wall face mask (rows 10..30) & coping chip zone (rows 7..9)
  const frontMask = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (cells[y * w + x] === StreetGen.WALL && !isSolidFor(x, y, x, y + 1)) {
        frontMask[y * w + x] = 1;
      }
    }
  }

  function putWallPixel(px, py, col, allowCoping) {
    const ix = Math.round(px);
    const iy = Math.round(py);
    if (ix < 0 || iy < 0 || ix >= W || iy >= H) return;
    const tx = ix >> 5;
    const ty = iy >> 5;
    if (!frontMask[ty * w + tx]) return;
    const ly = iy & 31;
    const lx = ix & 31;
    if (allowCoping) {
      if (ly < 7 || ly > 9 || lx <= 1 || lx >= 30) return;
    } else {
      if (ly < 10 || ly > 30) return;
    }
    ctx.fillStyle = col;
    ctx.fillRect(ix, iy, 1, 1);
  }

  function drawCrackSeg(a, b, ink, edge, wide) {
    let x = Math.round(a[0]);
    let y = Math.round(a[1]);
    const ex = Math.round(b[0]);
    const ey = Math.round(b[1]);
    const dx = Math.abs(ex - x);
    const sx = x < ex ? 1 : -1;
    const dy = -Math.abs(ey - y);
    const sy = y < ey ? 1 : -1;
    let err = dx + dy;
    const nrm = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]) ? [0, 1] : [1, 0];
    for (;;) {
      if (edge) putWallPixel(x + nrm[0], y + nrm[1], edge, false);
      putWallPixel(x, y, ink, false);
      if (wide) putWallPixel(x - nrm[0], y - nrm[1], ink, false);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }

  // Independent 360-degree random-walker cracks (Wear110 algorithm: hairline / wandering / branching / split)
  const density = [0, 0.24, 0.52, 0.82][age];
  const growth = [0, 0.45, 0.76, 1.0][age];
  for (let ty = 0; ty < h; ty++) {
    for (let tx = 0; tx < w; tx++) {
      if (!frontMask[ty * w + tx]) continue;
      const rng = marketRng(`${seed}:wall-wear110:${tx},${ty}`);
      if (rng() > density) continue;

      const roll = rng();
      const kind = roll < 0.30 ? 'hairline' : roll < 0.62 ? 'wandering' : roll < 0.88 ? 'branching' : 'split';
      // Jittered anchor anywhere inside this 32x20 front facade (never repeating the same x/y!)
      let pt = [tx * 32 + 3 + rng() * 26, ty * 32 + 11 + rng() * 17];
      let angle = rng() * Math.PI * 2;
      const segCount = (kind === 'hairline' ? 3 : kind === 'split' ? 7 : 5) + Math.floor(rng() * 4);
      const scale = 0.7 + rng() * 0.9;
      const points = [pt];
      const heads = [];
      const shade = Math.floor(rng() * 10);
      const ink = `rgb(${22 + shade},${28 + shade},${34 + shade})`;
      const edge = (kind === 'hairline' && rng() < 0.5) ? null : `rgb(${102 + shade},${114 + shade},${126 + shade})`;

      for (let j = 0; j < segCount; j++) {
        const step = (kind === 'hairline' ? 1.5 + rng() * 2.4 : 2.0 + rng() * 4.2) * scale;
        angle += (rng() - 0.5) * (kind === 'split' ? 0.75 : kind === 'wandering' ? 1.9 : 1.35);
        heads.push(angle);
        pt = [pt[0] + Math.cos(angle) * step, pt[1] + Math.sin(angle) * step];
        points.push(pt);
      }

      const branches = [];
      const branchCount = kind === 'branching' ? 1 + Math.floor(rng() * 3) : (kind === 'wandering' && rng() < 0.35 ? 1 : 0);
      for (let k = 0; k < branchCount; k++) {
        const at = 1 + Math.floor(rng() * Math.max(1, segCount - 2));
        const hand = rng() < 0.5 ? -1 : 1;
        let q = points[at];
        let ba = heads[at - 1] + hand * (0.55 + rng() * 1.6);
        const bPts = [q];
        const bLen = 2 + Math.floor(rng() * 3);
        for (let j = 0; j < bLen; j++) {
          ba += (rng() - 0.5) * 1.1;
          const step = (1.5 + rng() * 3.2) * scale;
          q = [q[0] + Math.cos(ba) * step, q[1] + Math.sin(ba) * step];
          bPts.push(q);
        }
        branches.push({ at, points: bPts });
      }

      const steps = Math.max(2, Math.ceil(segCount * growth));
      for (let j = 1; j <= steps && j < points.length; j++) {
        drawCrackSeg(points[j - 1], points[j], ink, edge, age === 3 && kind === 'split' && j > 1 && j < steps);
      }
      if (age >= 2) {
        for (const br of branches) {
          if (br.at >= steps) continue;
          const bn = Math.max(1, Math.ceil((br.points.length - 1) * growth));
          for (let j = 1; j <= bn && j < br.points.length; j++) {
            drawCrackSeg(br.points[j - 1], br.points[j], ink, age >= 3 ? edge : null, false);
          }
        }
      }

      // Sparse inset coping chips & organic varied plinth damp/moss patches on 6F-7F
      if (age >= 2 && rng() < (age === 2 ? 0.16 : 0.34)) {
        const cx = tx * 32 + 4 + Math.floor(rng() * 24);
        const cy = ty * 32 + 7 + Math.floor(rng() * 2);
        putWallPixel(cx, cy, '#35404a', true);
        putWallPixel(cx + 1, cy, '#475461', true);
      }
      if (age >= 2 && rng() < (age === 2 ? 0.18 : 0.42)) {
        const mx = tx * 32 + 3 + Math.floor(rng() * 20);
        const mw = 4 + Math.floor(rng() * 10);
        const mh = age === 3 ? 2 + Math.floor(rng() * 3) : 2;
        for (let dy = 0; dy < mh; dy++) {
          for (let dx = 0; dx < mw; dx++) {
            if (rng() < 0.72) putWallPixel(mx + dx, ty * 32 + 29 - dy, '#364540', false);
          }
        }
        if (age === 3 && rng() < 0.55) {
          const gx = mx + 1 + Math.floor(rng() * Math.max(1, mw - 2));
          putWallPixel(gx, ty * 32 + 28, '#4e7552', false);
          putWallPixel(gx + 1, ty * 32 + 29, '#3e6144', false);
          if (rng() < 0.5) putWallPixel(gx, ty * 32 + 27, '#679466', false);
        }
      }
    }
  }
}

function drawMarketFloorWear(ctx, map, level, doors) {
  const age = Math.max(0, Math.min(3, level - 4));
  if (age === 0) return; // 4F pristine arcade floor!
  const { w, h, cells } = map;
  const W = w * 32;
  const H = h * 32;
  const seed = map.seed || 'market';
  const doorSet = new Set(doors.map(d => d.y * w + d.x));

  function isWearFloor(tx, ty) {
    if (tx < 0 || ty < 0 || tx >= w || ty >= h) return false;
    const k = ty * w + tx;
    return cells[k] !== StreetGen.WALL && !doorSet.has(k);
  }

  function putFloorPx(px, py, col) {
    const ix = Math.round(px);
    const iy = Math.round(py);
    if (ix < 0 || iy < 0 || ix >= W || iy >= H) return;
    if (!isWearFloor(ix >> 5, iy >> 5)) return;
    ctx.fillStyle = col;
    ctx.fillRect(ix, iy, 1, 1);
  }

  function drawFloorSeg(a, b, ink, hi) {
    let x = Math.round(a[0]);
    let y = Math.round(a[1]);
    const ex = Math.round(b[0]);
    const ey = Math.round(b[1]);
    const dx = Math.abs(ex - x);
    const sx = x < ex ? 1 : -1;
    const dy = -Math.abs(ey - y);
    const sy = y < ey ? 1 : -1;
    let err = dx + dy;
    const nrm = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]) ? [0, 1] : [1, 0];
    for (;;) {
      if (hi) putFloorPx(x + nrm[0], y + nrm[1], hi);
      putFloorPx(x, y, ink);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }

  // 1. Independent 360-degree floor tile fracture walkers across 48px jittered grid (NEVER repeating the same stencil!)
  const density = [0, 0.08, 0.22, 0.38][age];
  for (let gy = 0; gy < H; gy += 48) {
    for (let gx = 0; gx < W; gx += 48) {
      const rng = marketRng(`${seed}:floor-crack:${gx},${gy}`);
      if (rng() > density) continue;

      const roll = rng();
      const kind = roll < 0.35 ? 'hairline' : roll < 0.65 ? 'bent' : roll < 0.85 ? 'fork' : 'chip';
      let pt = [gx + 6 + rng() * 36, gy + 6 + rng() * 36];
      if (!isWearFloor(Math.floor(pt[0] / 32), Math.floor(pt[1] / 32))) continue;

      const shade = Math.floor(rng() * 8);
      const ink = `rgb(${24 + shade},${28 + shade},${35 + shade})`;
      const hi = rng() < 0.6 ? `rgb(${74 + shade},${82 + shade},${96 + shade})` : null;

      if (kind === 'chip') {
        // Broken terrazzo tile corner chip (varied orientation & irregular polygon, never identical!)
        const cw = 3 + Math.floor(rng() * 4);
        const ch = 2 + Math.floor(rng() * 3);
        const flipX = rng() < 0.5 ? 1 : -1;
        const flipY = rng() < 0.5 ? 1 : -1;
        for (let dy = 0; dy < ch; dy++) {
          for (let dx = 0; dx < cw - dy; dx++) {
            putFloorPx(pt[0] + dx * flipX, pt[1] + dy * flipY, ink);
          }
        }
        if (hi) putFloorPx(pt[0] - flipX, pt[1], hi);
        continue;
      }

      let angle = rng() * Math.PI * 2;
      const segs = (kind === 'hairline' ? 2 : 4) + Math.floor(rng() * 3);
      const pts = [pt];
      const heads = [];
      for (let j = 0; j < segs; j++) {
        const step = (kind === 'hairline' ? 2.2 + rng() * 3.0 : 2.8 + rng() * 4.8);
        angle += (rng() - 0.5) * (kind === 'bent' ? 1.8 : 1.1);
        heads.push(angle);
        pt = [pt[0] + Math.cos(angle) * step, pt[1] + Math.sin(angle) * step];
        pts.push(pt);
      }
      for (let j = 1; j < pts.length; j++) {
        drawFloorSeg(pts[j - 1], pts[j], ink, hi);
      }
      if (kind === 'fork' && pts.length > 2) {
        const at = 1 + Math.floor(rng() * (pts.length - 2));
        const hand = rng() < 0.5 ? -1 : 1;
        let q = pts[at];
        let ba = heads[at - 1] + hand * (0.65 + rng() * 1.1);
        for (let j = 0; j < 2 + Math.floor(rng() * 2); j++) {
          const nq = [q[0] + Math.cos(ba) * (2.5 + rng() * 3.0), q[1] + Math.sin(ba) * (2.5 + rng() * 3.0)];
          drawFloorSeg(q, nq, ink, null);
          q = nq;
          ba += (rng() - 0.5) * 0.9;
        }
      }
    }
  }

  // 2. On 7F (Shuttered Arcade), layer FloorOvergrowth (20 mirrored non-repeating fissure+sprout shapes, never adjacent!)
  if (age >= 3 && typeof FloorOvergrowth !== 'undefined' && typeof FloorOvergrowth.draw === 'function') {
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        if (!isWearFloor(x, y)) continue;
        FloorOvergrowth.draw(ctx, 'tile', `${seed}:f7`, x, y);
      }
    }
  }
}

// ---------- 3. APPROVED D-1 DOORS (Identical 28x32px Horizontal & Vertical Commercial Glass Doors) ----------

const MARKET_DOOR_ARCH_TOP = col =>
  Math.round(10 * (1 - Math.sqrt(Math.max(0, 1 - Math.pow((col - 13.5) / 13.5, 2)))));
const MARKET_DOOR_OPENING_TOP = col => MARKET_DOOR_ARCH_TOP(col) + 3;
const _marketDoorCache = new Map();

function getMarketDoorSprite(open) {
  const key = open ? 'open' : 'closed';
  if (_marketDoorCache.has(key)) return _marketDoorCache.get(key);
  const c = document.createElement('canvas');
  c.width = 28;
  c.height = 32;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const paint = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

  // 28x32 DCSS Arched Commercial Arcade Glass & Champagne-Steel Double Door
  for (let col = 0; col < 28; col++) {
    const t = MARKET_DOOR_ARCH_TOP(col);
    const op = MARKET_DOOR_OPENING_TOP(col);
    const edge = Math.min(col, 27 - col);
    paint('#0c1117', col, t, 1, 1);
    if (edge === 0) {
      paint('#0c1117', col, t, 1, 32 - t);
      continue;
    }
    // Warm anodized champagne-silver arcade arch trim (distinguishes shopping arcade from outdoor street!)
    paint(col < 14 ? '#d4d8dc' : '#9aa4ad', col, t + 1, 1, 1);
    paint(col < 14 ? '#7c8691' : '#535e69', col, t + 2, 1, Math.max(1, op - t - 2));
    if (edge <= 2) {
      paint(col < 14 ? (edge === 1 ? '#aeb6bf' : '#636e7a') : (edge === 1 ? '#687380' : '#404a54'), col, op, 1, 32 - op);
    }
  }
  for (const rx of [3, 8, 19, 24]) paint('#fff2cc', rx, MARKET_DOOR_ARCH_TOP(rx) + 1, 1, 1);
  for (const ry of [15, 26]) {
    paint('#eef2f5', 1, ry, 1, 1);
    paint('#aab3bd', 26, ry, 1, 1);
  }

  ctx.save();
  ctx.beginPath();
  for (let col = 3; col <= 24; col++) {
    const y = MARKET_DOOR_OPENING_TOP(col);
    ctx.rect(col, y, 1, 32 - y);
  }
  ctx.clip();

  if (!open) {
    paint('#384452', 3, 0, 22, 32);
    paint('#505e6e', 3, 3, 10, 29);
    paint('#2f3b47', 15, 3, 10, 29);
    paint('#0e151c', 13, 2, 2, 30);
    // Warm shopfront teal-aqua glass panes + golden push-bar handles
    for (const gx of [4, 16]) {
      paint('#101921', gx, 6, 8, 20);
      paint('#204a5c', gx + 1, 7, 6, 18);
      paint('#39849e', gx + 1, 7, 5, 13);
      paint('#7ee0f5', gx + 2, 8, 2, 6);
      paint('#e8fcff', gx + 2, 8, 1, 3);
      paint('#ffe8a866', gx + 4, 15, 2, 4);
      // Kickplate
      paint('#1a232d', gx, 26, 8, 5);
      paint('#727f8c', gx + 1, 27, 6, 3);
      paint('#adb8c4', gx + 1, 27, 6, 1);
    }
    paint('#10171f', 10, 16, 3, 6);
    paint('#ffe499', 11, 17, 1, 4);
    paint('#10171f', 15, 16, 3, 6);
    paint('#ffe499', 16, 17, 1, 4);
    paint('#14191f', 3, 31, 22, 1);
  } else {
    // Open folded glass leaves inside jambs + golden handle highlights
    paint('#0f171f', 3, 3, 4, 29);
    paint('#596775', 3, 4, 3, 27);
    paint('#9ba8b5', 3, 4, 1, 26);
    paint('#3c8aa6', 4, 8, 2, 16);
    paint('#a8f2ff', 4, 9, 1, 6);
    paint('#ffe499', 5, 18, 1, 3);

    paint('#0f171f', 21, 3, 4, 29);
    paint('#495663', 22, 4, 3, 27);
    paint('#8492a1', 24, 4, 1, 26);
    paint('#327891', 22, 8, 2, 16);
    paint('#92e6fa', 23, 9, 1, 6);
    paint('#ffe499', 22, 18, 1, 3);
  }
  ctx.restore();

  _marketDoorCache.set(key, c);
  return c;
}

function drawMarketDoorCore(ctx, x, y, open) {
  const key = open ? 'door_market_open' : 'door_market_closed';
  if (CM_FORGE_ENABLED && isCityMarketForgeReady(key)) {
    const img = CM_FORGE_SPRITES[key];
    ctx.imageSmoothingEnabled = false;
    const dx = Math.floor((32 - img.naturalWidth) / 2);
    const dy = 32 - img.naturalHeight;
    ctx.drawImage(img, x + dx, y + dy);
    return;
  }
  const sp = getMarketDoorSprite(open);
  ctx.drawImage(sp, x + 2, y);
}

const _marketDoorSilCache = new WeakMap();
function getMarketDoorSilhouette(img) {
  if (_marketDoorSilCache.has(img)) return _marketDoorSilCache.get(img);
  const w = img.naturalWidth, h = img.naturalHeight;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, w, h).data;
  const topY = new Int16Array(w);
  for (let x = 0; x < w; x++) {
    let ty = h;
    for (let y = 0; y < h; y++) {
      if (d[(y * w + x) * 4 + 3] > 128) { ty = y; break; }
    }
    topY[x] = ty;
  }
  const res = { w, h, topY };
  _marketDoorSilCache.set(img, res);
  return res;
}

function drawFittedMarketDoor(ctx, baseCanvas, door, open) {
  const x = door.x * 32;
  const y = door.y * 32;
  const dir = door.dir || 'horizontal';
  const doorKey = open ? 'door_market_open' : 'door_market_closed';
  const useForgeDoor = CM_FORGE_ENABLED && isCityMarketForgeReady(doorKey);
  ctx.save();
  ctx.imageSmoothingEnabled = false;

  if (useForgeDoor) {
    const img = CM_FORGE_SPRITES[doorKey];
    const sil = getMarketDoorSilhouette(img);
    const dx = Math.floor((32 - sil.w) / 2);
    const dy = 32 - sil.h;
    const rightStart = dx + sil.w;

    if (dir === 'horizontal') {
      const srcLeftX = Math.max(0, x - 4);
      const srcRightX = Math.min(baseCanvas.width - 1, x + 32 + 3);
      for (let cx = 0; cx < dx; cx++) ctx.drawImage(baseCanvas, srcLeftX, y, 1, 32, x + cx, y, 1, 32);
      for (let cx = rightStart; cx < 32; cx++) ctx.drawImage(baseCanvas, srcRightX, y, 1, 32, x + cx, y, 1, 32);
      const mid = sil.w >> 1;
      for (let col = 0; col < sil.w; col++) {
        const sh = Math.min(32, dy + sil.topY[col] + 1);
        if (sh > 0) ctx.drawImage(baseCanvas, col < mid ? srcLeftX : srcRightX, y, 1, sh, x + dx + col, y, 1, sh);
      }
      if (dx >= 1) {
        ctx.fillStyle = 'rgba(10, 14, 20, 0.35)';
        ctx.fillRect(x + dx - 1, y + 6, 1, 26);
      }
      if (rightStart < 32) {
        ctx.fillStyle = 'rgba(10, 14, 20, 0.35)';
        ctx.fillRect(x + rightStart, y + 6, 1, 26);
      }
    } else {
      ctx.fillStyle = 'rgba(8, 12, 18, 0.28)';
      ctx.fillRect(x - 2, y, 2, 32);
      ctx.fillStyle = 'rgba(8, 12, 18, 0.38)';
      ctx.fillRect(x + 32, y, 3, 32);
      const vKey = 'wall_vert_' + (((door.y % 3) + 3) % 3);
      if (isCityMarketForgeReady(vKey)) {
        const vimg = CM_FORGE_SPRITES[vKey];
        if (dx > 0) ctx.drawImage(vimg, 0, 0, dx + 1, 32, x, y, dx + 1, 32);
        if (rightStart < 32) ctx.drawImage(vimg, rightStart - 1, 0, 32 - rightStart + 1, 32, x + rightStart - 1, y, 32 - rightStart + 1, 32);
        for (let col = 0; col < sil.w; col++) {
          const sh = Math.min(32, dy + sil.topY[col] + 1);
          if (sh > 0) ctx.drawImage(vimg, dx + col, 0, 1, sh, x + dx + col, y, 1, sh);
        }
      } else {
        ctx.fillStyle = '#45505a';
        if (dx > 0) ctx.fillRect(x, y, dx, 32);
        if (rightStart < 32) ctx.fillRect(x + rightStart, y, 32 - rightStart, 32);
        for (let col = 0; col < sil.w; col++) {
          const sh = Math.min(32, dy + sil.topY[col] + 1);
          if (sh > 0) ctx.fillRect(x + dx + col, y, 1, sh);
        }
      }
    }
    if (open) {
      for (let col = 4; col < sil.w - 4; col++) {
        const op = dy + sil.topY[col] + 3;
        if (op < 30) {
          ctx.fillStyle = 'rgba(8, 12, 18, 0.45)';
          ctx.fillRect(x + dx + col, y + op, 1, 2);
          ctx.fillStyle = 'rgba(8, 12, 18, 0.20)';
          ctx.fillRect(x + dx + col, y + op + 2, 1, 2);
        }
      }
    }
    ctx.drawImage(img, x + dx, y + dy);
    ctx.restore();
    return;
  }

  if (dir === 'horizontal') {
    const srcLeftX = Math.max(0, x - 4);
    const srcRightX = Math.min(baseCanvas.width - 1, x + 32 + 3);
    for (let dx = 0; dx < 2; dx++) {
      ctx.drawImage(baseCanvas, srcLeftX, y, 1, 32, x + dx, y, 1, 32);
      ctx.drawImage(baseCanvas, srcRightX, y, 1, 32, x + 30 + dx, y, 1, 32);
    }
    for (let col = 0; col < 14; col++) {
      const h = MARKET_DOOR_ARCH_TOP(col);
      if (h > 0) ctx.drawImage(baseCanvas, srcLeftX, y, 1, h, x + 2 + col, y, 1, h);
    }
    for (let col = 14; col < 28; col++) {
      const h = MARKET_DOOR_ARCH_TOP(col);
      if (h > 0) ctx.drawImage(baseCanvas, srcRightX, y, 1, h, x + 2 + col, y, 1, h);
    }
    ctx.fillStyle = 'rgba(10, 14, 20, 0.35)';
    ctx.fillRect(x + 1, y + 6, 1, 26);
    ctx.fillRect(x + 30, y + 6, 1, 26);
    if (open) {
      for (let col = 3; col <= 24; col++) {
        const op = MARKET_DOOR_OPENING_TOP(col);
        ctx.fillStyle = 'rgba(8, 12, 18, 0.5)';
        ctx.fillRect(x + 2 + col, y + op, 1, 2);
        ctx.fillStyle = 'rgba(8, 12, 18, 0.22)';
        ctx.fillRect(x + 2 + col, y + op + 2, 1, 2);
      }
    }
    drawMarketDoorCore(ctx, x, y, open);
  } else {
    // Approved D-1 Vertical Door (100% identical 28x32px door size + 2px protruding parapet cheeks!)
    const p = (col, rx, ry, rw, rh) => { ctx.fillStyle = col; ctx.fillRect(x + rx, y + ry, rw, rh); };
    ctx.fillStyle = 'rgba(8, 12, 18, 0.28)';
    ctx.fillRect(x - 2, y, 2, 32);
    ctx.fillStyle = 'rgba(8, 12, 18, 0.38)';
    ctx.fillRect(x + 32, y, 3, 32);
    for (let col = 0; col < 28; col++) {
      const ah = MARKET_DOOR_ARCH_TOP(col);
      if (ah > 0) {
        p('#45505a', 2 + col, 0, 1, ah);
        p('#2d3640', 2 + col, ah - 1, 1, 1);
      }
    }
    p('#4f5b66', 0, 0, 2, 32);
    p('#8997a3', 0, 0, 1, 32);
    p('#6a7885', 1, 0, 1, 32);
    p('#45505a', 30, 0, 2, 32);
    p('#5b6873', 30, 0, 1, 32);
    p('#7d8b96', 31, 0, 1, 32);
    if (open) {
      for (let col = 3; col <= 24; col++) {
        const op = MARKET_DOOR_OPENING_TOP(col);
        p('rgba(8, 12, 18, 0.5)', 2 + col, op, 1, 2);
        p('rgba(8, 12, 18, 0.22)', 2 + col, op + 2, 1, 2);
      }
    }
    drawMarketDoorCore(ctx, x, y, open);
  }
  ctx.restore();
}

// ---------- 4. 12 CRISP DCSS GOODS ARCADE PROPS (True Vertical Scale Hierarchy!) ----------

function drawMarketProp(paint, kind, left, top, width, level, variantOverride) {
  const p = (c, x, y, w, h) => paint(c, left + x, top + y, w, h);
  const tx = Math.floor(left / 32);
  const ty = Math.floor(top / 32);
  let h = Math.imul((tx + 53) ^ Math.imul(ty + 79, 0x9e3779b1), 0x85ebca6b);
  h = (h ^ (h >>> 13)) >>> 0;
  const v = typeof variantOverride === 'number' ? variantOverride : h % 6;
  const cols = pickMarketColors(h + (variantOverride || 0) * 19, 6);
  const dim = level >= 7;

  // FULL SPRITE-FORGE MODE: draw 1x Astra+sprite-forge merch & logistics PNG directly onto canvas!
  if (CM_FORGE_ENABLED && paint && paint.ctx) {
    let key = null;
    if (kind === 'arcade-lamp') {
      key = dim ? 'arcade_lamp_dim' : (v % 2 === 0 ? 'arcade_lamp_orange' : 'arcade_lamp_pink');
    } else if (kind === 'gacha-bank') key = 'gacha_bank';
    else if (kind === 'acrylic-showcase') key = 'acrylic_showcase';
    else if (kind === 'cargo-rolltainer') key = 'cargo_rolltainer';
    else if (kind === 'apparel-rack') {
      key = (level >= 7 && (typeof variantOverride === 'number' ? variantOverride % 2 === 1 : h % 2 === 1))
        ? 'apparel_rack_empty'
        : 'apparel_rack_full';
    } else if (kind === 'badge-pegboard') key = 'badge_pegboard';
    else if (kind === 'plush-wagon') key = 'plush_wagon';
    else if (kind === 'poster-bin') key = 'poster_bin';
    else if (kind === 'folding-crates') key = 'folding_crates';
    else if (kind === 'delivery-boxes') key = (v % 2 === 0) ? 'boxes_closed' : 'boxes_open';
    else if (kind === 'shopping-bags') key = 'shopping_bags';
    else key = (level <= 5) ? 'recycling_bin' : 'trash_bags';

    if (key && isCityMarketForgeReady(key)) {
      const img = CM_FORGE_SPRITES[key];
      const ctx = paint.ctx;
      ctx.imageSmoothingEnabled = false;
      if (kind === 'arcade-lamp' && !dim) {
        p('#ffe8a624', 0, -34, 32, 18);
        p('#ffe8a614', -4, -30, 40, 22);
      }
      const shadowW = Math.min(width - 2, img.naturalWidth - 2);
      p('#0b101688', Math.floor((width - shadowW) / 2), 26, shadowW, 4);
      const dx = Math.floor((width - img.naturalWidth) / 2);
      const dy = 29 - img.naturalHeight;
      ctx.drawImage(img, left + dx, top + dy);
      return;
    }
  }

  // Ground contact shadow anchored cleanly to base tile row
  p('#0b101688', 2, 25, width - 4, 5);

  if (kind === 'arcade-lamp') {
    // TALL 60px (1x2 vertical overhang) Shopping-Arcade Twin-Globe Lamp with GOODS Hanging Pennant!
    if (!dim) {
      p('#ffe8a626', 0, -32, 32, 18);
      p('#ffe8a614', -4, -28, 40, 20);
    }
    p('#0c111799', 7, 25, 18, 5);
    // Cast-iron decorative arcade pedestal base
    p('#0c1117', 8, 22, 16, 8);
    p('#3f4c59', 9, 23, 14, 6);
    p('#8595a3', 10, 23, 12, 2);
    p('#cddae3', 11, 23, 6, 1);
    p('#0c1117', 10, 17, 12, 6);
    p('#526270', 11, 18, 10, 4);
    p('#a2b4c2', 11, 18, 3, 4);
    // Tall slender lamp post rising to y = -28
    p('#0c1117', 13, -24, 6, 43);
    p('#4c5c6b', 14, -23, 4, 41);
    p('#a2b4c2', 14, -23, 2, 40);
    p('#e0ebf2', 14, -22, 1, 34);
    // Classic Japanese shopping-arcade twin cross-arm with twin glowing warm globes at y = -30!
    p('#0c1117', 4, -24, 24, 4);
    p('#7b8d9c', 5, -23, 22, 2);
    for (const gx of [4, 21]) {
      p('#0c1117', gx, -31, 7, 8);
      p(dim ? '#6a7885' : '#f2c35a', gx + 1, -30, 5, 6);
      p(dim ? '#9eb0bd' : '#fff6cc', gx + 2, -29, 3, 4);
      if (!dim) p('#ffffff', gx + 2, -29, 2, 2);
    }
    // Crisp hanging GOODS vertical arcade pennant banner (3 color palettes!)
    const bCol = cols[0];
    p('#0c1117', 18, -17, 13, 3);
    p('#b8cad4', 19, -16, 11, 1);
    p('#0c1117', 18, 6, 13, 3);
    p('#b8cad4', 19, 7, 11, 1);
    p('#0c1117', 19, -15, 12, 22);
    p(shadeHex(bCol, 0.55), 20, -14, 10, 20);
    p(bCol, 21, -14, 8, 19);
    p(tintHex(bCol, 0.45), 21, -13, 2, 17);
    // Mini shopping bag / star icon on banner
    p('#ffffff', 23, -10, 5, 5);
    p(shadeHex(bCol, 0.6), 24, -9, 3, 3);
    p('#ffffff', 22, -2, 6, 1);
    p('#ffffff', 22, 1, 5, 1);
  } else if (kind === 'gacha-bank') {
    // LARGE & TALL (2-tile wide x 46px tall, top - 16..top + 29!) Iconic Akihabara 4-Unit Capsule Gacha Bank!
    p('#0c111799', 2, 26, width - 4, 5);
    const leftHdr = cols[0];
    const rightHdr = cols[1];
    const units = [
      { ox: 3, hdr: leftHdr },
      { ox: 33, hdr: rightHdr },
    ];
    for (const u of units) {
      // Main tall white-steel stacked gacha tower (28x45)
      p('#0c1117', u.ox, -15, 28, 45);
      p('#dce6ed', u.ox + 1, -14, 26, 43);
      p('#ffffff', u.ox + 2, -14, 18, 2);
      p('#95a8b5', u.ox + 23, -13, 4, 42);
      p('#3b4854', u.ox + 1, 27, 26, 2);
      // Colored arcade marquee cap on top
      p(shadeHex(u.hdr, 0.65), u.ox + 2, -13, 21, 5);
      p(u.hdr, u.ox + 3, -12, 19, 3);
      p('#ffffffcc', u.ox + 5, -11, 10, 1);

      // 2 stacked transparent capsule bins (upper bin y=-7..7, lower bin y=10..24)!
      for (let tier = 0; tier < 2; tier++) {
        const by = tier === 0 ? -7 : 10;
        p('#0d1620', u.ox + 2, by, 21, 11);
        p('#1c3345', u.ox + 3, by + 1, 19, 9);
        p('#2c4d63', u.ox + 3, by + 1, 19, 3);
        // Colorful round gacha capsules piled inside!
        for (let r = 0; r < 2; r++) {
          for (let i = 0; i < 4; i++) {
            const cx = u.ox + 4 + i * 4 + (r === 0 ? 1 : 0);
            const cy = by + 2 + r * 4;
            const cc = cols[(i + r * 2 + tier * 3) % cols.length];
            p(cc, cx, cy, 3, 3);
            p('#ffffffcc', cx, cy, 2, 1);
          }
        }
        // Chrome turn-dial + coin chute bar right below each capsule bin!
        p('#354452', u.ox + 2, by + 11, 21, 5);
        p('#b8cad6', u.ox + 4, by + 12, 5, 3);
        p('#141c24', u.ox + 6, by + 12, 1, 3);
        p('#ffe08a', u.ox + 12, by + 12, 3, 2);
        p('#10171f', u.ox + 17, by + 12, 4, 3);
      }
    }
  } else if (kind === 'acrylic-showcase') {
    // LARGE & TALL (2-tile wide x 44px tall, top - 14..top + 29!) Museum-Grade Illuminated Acrylic Goods Cabinet!
    p('#0c111799', 3, 26, width - 6, 5);
    p('#0c1117', 4, -14, 56, 44);
    // Anodized dark-charcoal & brushed-silver display cabinet housing
    p('#566573', 5, -13, 54, 42);
    p('#a8b8c4', 6, -13, 52, 2);
    p('#2c3640', 5, 19, 54, 10);
    p('#6c7d8a', 6, 19, 52, 2);
    p('#1c242c', 6, 21, 52, 7);
    // Subtle twin cabinet locker doors at bottom with chrome pulls
    p('#3f4d59', 8, 22, 22, 5);
    p('#3f4d59', 34, 22, 22, 5);
    p('#dce8f0', 26, 23, 2, 3);
    p('#dce8f0', 36, 23, 2, 3);

    // Tall illuminated glass gallery case (y=-10..18) with 2 glowing glass shelves!
    p('#0f1a24', 7, -10, 50, 28);
    p(dim ? '#1a242e' : '#1f3647', 8, -9, 48, 26);
    if (!dim) {
      p('#eefbff', 9, -9, 46, 1);
      p('#6ee8ff33', 9, -8, 46, 4);
    }
    // Glass middle shelf (y=4)
    p('#8ee6fa88', 8, 4, 48, 2);
    p('#ffffffaa', 9, 4, 46, 1);

    // Upper shelf: 4 crisp glowing member-colored acrylic figure stands!
    for (let i = 0; i < 4; i++) {
      const sx = 11 + i * 11;
      const mc = cols[i];
      p('#9ce8ff', sx, 2, 7, 2);
      p('#e8fbff88', sx + 1, -7, 5, 9);
      p(tintHex(mc, 0.4), sx + 2, -6, 3, 2);
      p('#ffe4d0', sx + 2, -4, 3, 2);
      p(mc, sx + 1, -2, 5, 4);
    }
    // Lower shelf: 4 colorful boxed collector figures & mini plushies!
    for (let i = 0; i < 4; i++) {
      const sx = 11 + i * 11;
      const mc = cols[(i + 2) % cols.length];
      p('#0c1117', sx, 8, 8, 9);
      p(mc, sx + 1, 9, 6, 7);
      p(tintHex(mc, 0.5), sx + 2, 10, 4, 3);
      p('#eef6fa', sx + 2, 14, 4, 1);
    }
    // Diagonal showcase glass gleam
    p('#ffffff33', 10, -8, 3, 24);
    p('#ffffff22', 49, -8, 2, 22);
  } else if (kind === 'cargo-rolltainer') {
    // LARGE & TALL (2-tile wide x 42px tall, top - 12..top + 29!) Heavy Steel-Mesh Logistics Roll-Cage Cart!
    p('#0c111799', 4, 26, width - 8, 5);
    // 4 swivel industrial rubber casters at bottom
    for (const wx of [10, 22, 40, 52]) {
      p('#0c1117', wx, 24, 5, 6);
      p('#36434d', wx + 1, 25, 3, 4);
      p('#9eb1bc', wx + 2, 26, 1, 2);
    }
    // Heavy blue-steel flatbed base frame
    p('#0c1117', 6, 20, 52, 6);
    p('#325f82', 7, 21, 50, 4);
    p('#6eb4de', 8, 21, 48, 1);
    // Tall steel side cage rails rising to y = -12!
    p('#0c1117', 6, -12, 4, 34);
    p('#8fa3b0', 7, -11, 2, 32);
    p('#dce8f0', 7, -11, 1, 30);
    p('#0c1117', 54, -12, 4, 34);
    p('#6e828f', 55, -11, 2, 32);
    // Back steel mesh crossbar frame
    p('#0c1117', 9, -12, 46, 3);
    p('#8fa3b0', 10, -11, 44, 1);
    // Stacked merch cartons & blue folding logistics crates inside the cage!
    function box(bx, by, bw, bh, body, hi, tape) {
      p('#0c1117', bx, by, bw, bh);
      p(body, bx + 1, by + 1, bw - 2, bh - 2);
      p(hi, bx + 2, by + 1, bw - 4, 2);
      p(tape, bx + 2, by + 3, bw - 4, 2);
      p('#eef4f7', bx + 3, by + 6, 4, 2);
    }
    box(10, 7, 17, 14, '#9c6e40', '#deb073', '#4cc8ec');
    box(27, 8, 15, 13, '#2e7299', '#66c7eb', '#ffe08a');
    box(41, 6, 13, 15, '#916439', '#d4a368', '#f072a6');
    box(12, -6, 18, 14, '#a67646', '#e3b87d', '#e8b84a');
    box(31, -8, 21, 15, '#2b678a', '#5eb8de', '#ffffffaa');
    // Front thin vertical steel cage bars overlaying the boxes (authentic roll-cage silhouette!)
    for (const bx of [19, 32, 45]) {
      p('#0c111788', bx - 1, -10, 3, 31);
      p('#a8bcc9', bx, -10, 1, 31);
    }
    p('#0c1117', 9, 4, 46, 3);
    p('#c4d4de', 10, 5, 44, 1);
  } else if (kind === 'apparel-rack') {
    // TALL (2-tile wide x 38px tall, top - 8..top + 29!) Crisp Brushed-Chrome Hololive Hoodie & Shirt Garment Rack!
    p('#0c111799', 4, 25, width - 8, 5);
    // Chrome caster feet & lower display shelf
    for (const fx of [7, 53]) {
      p('#0c1117', fx, 23, 5, 6);
      p('#8fa3b0', fx + 1, 24, 3, 4);
    }
    p('#0c1117', 6, 19, 52, 6);
    p('#566573', 7, 20, 50, 4);
    p('#9eb1bc', 8, 20, 48, 1);
    // Folded shirts neatly stacked on lower shelf
    for (let i = 0; i < 3; i++) {
      const fx = 11 + i * 15;
      p('#0c1117', fx, 16, 12, 5);
      p(cols[(i + 3) % cols.length], fx + 1, 17, 10, 3);
      p('#ffffff88', fx + 2, 17, 7, 1);
    }
    // Tall chrome side uprights & top hanging rail rising to y = -8!
    p('#0c1117', 6, -8, 4, 29);
    p('#b8cad6', 7, -7, 2, 27);
    p('#ffffff', 7, -7, 1, 24);
    p('#0c1117', 54, -8, 4, 29);
    p('#8fa3b0', 55, -7, 2, 27);
    p('#0c1117', 6, -8, 52, 4);
    p('#dce8f0', 7, -7, 50, 2);
    // 5 crisp hanging member-colored hoodies/T-shirts (7F shows half-cleared rack with empty chrome hangers!)
    if (level < 7 || (h % 2 === 0)) {
      const count = level >= 7 ? 3 : 5;
      for (let i = 0; i < count; i++) {
        const hx = 10 + i * 9;
        const mc = cols[i];
        p('#eef6fa', hx + 3, -5, 2, 2);
        p('#0c1117', hx, -3, 9, 17);
        p(shadeHex(mc, 0.65), hx + 1, -2, 7, 15);
        p(mc, hx + 1, -2, 6, 14);
        p(tintHex(mc, 0.4), hx + 2, -2, 4, 3);
        p('#ffffffbb', hx + 2, 3, 4, 2);
        p(shadeHex(mc, 0.5), hx + 2, 8, 4, 3);
      }
    } else {
      // Abandoned 7F rack: 1 remaining lone hoodie + 3 empty dangling chrome coat hangers
      const mc = cols[0];
      p('#eef6fa', 14, -5, 2, 2);
      p('#0c1117', 11, -3, 9, 17);
      p(shadeHex(mc, 0.6), 12, -2, 7, 15);
      p(mc, 12, -2, 6, 14);
      p('#ffffffaa', 13, 3, 4, 2);
      for (const hx of [24, 34, 44]) {
        p('#dce8f0', hx + 2, -5, 2, 3);
        p('#aebfc9', hx, -2, 6, 1);
        p('#7b8f9c', hx + 1, -1, 4, 1);
      }
    }
  } else if (kind === 'badge-pegboard') {
    // TALL SLENDER (1x1 base, 36px tall, top - 6..top + 29!) Sparkling Can-Badge & Keychain Pegboard Display!
    p('#0c111799', 5, 25, 22, 5);
    p('#0c1117', 6, 24, 20, 5);
    p('#5a6a78', 7, 25, 18, 3);
    p('#aebfc9', 8, 25, 14, 1);
    // Standing white/slate pegboard monolith
    p('#0c1117', 6, -6, 20, 31);
    p('#8fa3b0', 7, -5, 18, 29);
    p('#dce8f0', 8, -5, 16, 2);
    // Colored top header sign ("BADGE")
    p(cols[0], 8, -3, 16, 4);
    p('#ffffffcc', 10, -2, 10, 1);
    // Dark pegboard recessed panel studded with 12 sparkling colorful round can-badges & charms!
    p('#1e2833', 8, 2, 16, 21);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        const bx = 9 + c * 5;
        const by = 4 + r * 5;
        const mc = cols[(r * 3 + c) % cols.length];
        p('#0c1117', bx, by, 4, 4);
        p(mc, bx + 1, by + 1, 2, 2);
        p('#ffffffcc', bx + 1, by + 1, 1, 1);
      }
    }
  } else if (kind === 'plush-wagon') {
    // WAIST-HEIGHT (2-tile wide x 28px tall) Commercial Goods Sale Bin Overflowing with Cute Pixel Plushies!
    p('#0c111788', 3, 25, 58, 5);
    // Wagon legs + lower shelf
    for (const lx of [7, 53]) {
      p('#0c1117', lx, 21, 5, 7);
      p('#7b8f9c', lx + 1, 22, 3, 5);
    }
    // Deep bright-frame sale wagon tub
    p('#0c1117', 5, 9, 54, 15);
    p('#b5844e', 6, 10, 52, 13);
    p('#e3b87d', 7, 10, 50, 2);
    p('#7a532d', 6, 20, 52, 3);
    // Cute colorful pixel plush heads & ears peeking over the bin rim!
    for (let i = 0; i < 5; i++) {
      const px = 9 + i * 9;
      const mc = cols[i];
      // Cute bunny/cat ears
      p('#0c1117', px + 1, 1, 3, 4);
      p('#0c1117', px + 5, 1, 3, 4);
      p(mc, px + 2, 2, 1, 3);
      p(mc, px + 6, 2, 1, 3);
      // Round plush head & face
      p('#0c1117', px, 4, 9, 8);
      p(mc, px + 1, 5, 7, 6);
      p(tintHex(mc, 0.55), px + 2, 5, 5, 3);
      // Tiny cute eyes
      p('#151b22', px + 2, 8, 1, 1);
      p('#151b22', px + 6, 8, 1, 1);
      p('#ff94b8', px + 4, 9, 1, 1);
    }
    // Crisp bright yellow "SALE" placard on front center of wagon!
    p('#0c1117', 22, 13, 20, 8);
    p('#f5cb52', 23, 14, 18, 6);
    p('#fff4b8', 24, 14, 16, 1);
    p('#d63b48', 25, 16, 14, 2);
  } else if (kind === 'poster-bin') {
    // 32x32 Commercial Rolled Concert Poster Cylinder Bin
    p('#0c111788', 5, 25, 22, 4);
    // Colorful glossy rolled posters sticking out of the bin!
    for (let i = 0; i < 4; i++) {
      const rx = 8 + i * 4;
      const ry = (i % 2 === 0) ? 2 : 4;
      const mc = cols[i];
      p('#0c1117', rx, ry, 5, 14);
      p(mc, rx + 1, ry + 1, 3, 12);
      p('#ffffffcc', rx + 1, ry + 1, 2, 2);
      p('#e8b84a', rx + 1, ry + 6, 3, 1); // rubber band
    }
    // Brushed steel hexagonal poster bin container
    p('#0c1117', 6, 12, 20, 16);
    p('#5c6e7a', 7, 13, 18, 14);
    p('#a8bcc9', 8, 13, 16, 2);
    p('#32404a', 7, 24, 18, 3);
    p('#e6f2f8', 11, 18, 10, 4);
    p(cols[0], 12, 19, 8, 2);
  } else if (kind === 'folding-crates') {
    // 32x32 Stacked Japanese Ventilated Folding Logistics Crates (Oricon blue/cyan & amber)
    p('#0c111788', 3, 25, 26, 4);
    function crate(cx, cy, cw, ch, col, hi, dark) {
      p('#0c1117', cx, cy, cw, ch);
      p(col, cx + 1, cy + 1, cw - 2, ch - 2);
      p(hi, cx + 2, cy + 1, cw - 4, 2);
      p(dark, cx + 1, cy + ch - 3, cw - 2, 2);
      // Ventilated side slots & center handle grip
      p('#141c24', cx + 4, cy + 4, 4, 2);
      p('#141c24', cx + cw - 8, cy + 4, 4, 2);
      p('#eef6fa', cx + Math.floor(cw / 2) - 2, cy + 7, 4, 2);
    }
    crate(4, 14, 24, 13, '#2b6f99', '#6ac9eb', '#1a4561');
    crate(6, 4, 20, 11, '#c78a2c', '#f5cb64', '#855818');
  } else if (kind === 'delivery-boxes') {
    // 32x32 Crisp Stacked Cardboard Merch Delivery Cartons (with opened-box merch peek variant!)
    p('#0c111788', 2, 25, 28, 5);
    function carton(x, y, w, h, tapeCol) {
      p('#0c1117', x, y, w, h);
      p('#b5844e', x + 1, y + 1, w - 2, 4);
      p('#deb073', x + 2, y + 1, w - 4, 2);
      p('#8f6236', x + 1, y + 5, w - 2, h - 6);
      p('#634122', x + w - 4, y + 5, 3, h - 6);
      p(tapeCol, x + 2, y + 3, w - 4, 2);
      p('#eef4f7', x + 3, y + 7, 5, 3);
      p('#34424d', x + 4, y + 8, 3, 1);
    }
    carton(3, 14, 14, 13, '#4cc8ec');
    carton(15, 13, 14, 14, '#e8689e');
    if (v % 2 === 0) {
      carton(8, 4, 15, 11, '#e8b84a');
    } else {
      // Opened top merch carton with colorful boxed goods peeking out!
      p('#0c1117', 7, 5, 17, 11);
      p('#8f6236', 8, 9, 15, 6);
      p('#54371c', 8, 6, 15, 4);
      p(cols[0], 10, 4, 5, 5);
      p('#ffffffaa', 11, 5, 2, 2);
      p(cols[1], 16, 3, 5, 6);
      p('#ffffffaa', 17, 4, 2, 2);
      // Folded open cardboard flaps left & right
      p('#deb073', 6, 7, 3, 4);
      p('#deb073', 22, 7, 3, 4);
    }
  } else if (kind === 'shopping-bags') {
    // COMPACT 20px TALL (1x1) Glossy Hololive Goods Paper Shopping Bags!
    p('#0c111788', 5, 25, 22, 4);
    // Back left cyan goods bag
    p('#0c1117', 5, 11, 13, 16);
    p(cols[0], 6, 12, 11, 14);
    p(tintHex(cols[0], 0.45), 7, 12, 9, 2);
    p(shadeHex(cols[0], 0.65), 14, 13, 3, 13);
    p('#eef6fa', 8, 9, 5, 3); // rope handle loop
    p('#11161c', 9, 10, 3, 2);
    p('#ffffffcc', 8, 17, 5, 4); // white holo emblem
    // Front right pink/white goods bag
    p('#0c1117', 14, 14, 13, 14);
    p('#eef4f7', 15, 15, 11, 12);
    p(cols[1], 15, 15, 11, 4);
    p('#b8c6cf', 23, 16, 3, 11);
    p('#475866', 18, 12, 5, 3);
    p('#11161c', 19, 13, 3, 2);
    p(cols[1], 18, 21, 4, 3);
  } else {
    // COMPACT 20px TALL (1x1) 'trash-cluster': Clean Arcade Recycling Bin (4-5F) or Tied Trash Bags & Flat Cardboard (6-7F)
    p('#0c111788', 4, 25, 24, 4);
    if (level <= 5) {
      p('#0c1117', 5, 10, 22, 18);
      p('#7b8f9c', 6, 11, 20, 16);
      p('#c4d4de', 7, 11, 16, 2);
      p('#42525e', 6, 24, 20, 3);
      p('#161e26', 15, 11, 2, 16);
      p('#247ea6', 7, 12, 8, 5);
      p('#66d8f5', 8, 12, 6, 2);
      p('#121a21', 8, 14, 6, 2);
      p('#b87c24', 17, 12, 8, 5);
      p('#f5cb64', 18, 12, 6, 2);
      p('#121a21', 18, 14, 6, 2);
    } else {
      // Crisp DCSS tied glossy dark trash bags + tied flattened cardboard bundle!
      // Flattened cardboard leaning behind right
      p('#0c1117', 17, 11, 11, 16);
      p('#a67846', 18, 12, 9, 14);
      p('#d6a96e', 19, 12, 7, 2);
      p('#eef4f7', 18, 18, 9, 2); // string tie
      // Glossy dark tied trash bag front-left
      p('#0c1117', 4, 15, 16, 13);
      p('#0c1117', 8, 11, 8, 5);
      p('#27323d', 5, 16, 14, 11);
      p('#3f4f5e', 6, 16, 10, 7);
      p('#687e91', 7, 17, 4, 3);
      p('#27323d', 9, 12, 6, 4);
      p('#e8b84a', 9, 15, 6, 1); // yellow bag tie
    }
  }
}

// ---------- 5. FULL ARCADE MAP RENDERER ----------

function drawCityMarket(context, map, zones, wallDecorations, extras, stairsUp, stairsDown, options) {
  const size = 32;
  const { w, h, cells, level } = map;
  const { promenadeTiles, looseProps, doors } = extras;
  const doorsOpen = Boolean(options && options.doorsOpen);

  // Approved D-1 structural wall masking
  const doorAt = new Map();
  const aboveVertDoor = new Set();
  const belowVertDoor = new Set();
  for (const d of doors) {
    const dk = d.y * w + d.x;
    doorAt.set(dk, d);
    if (d.dir === 'vertical') {
      if (d.y > 0) aboveVertDoor.add((d.y - 1) * w + d.x);
      if (d.y + 1 < h) belowVertDoor.add((d.y + 1) * w + d.x);
    }
  }
  const isRawFloor = (x, y) => x >= 0 && y >= 0 && x < w && y < h && cells[y * w + x] !== StreetGen.WALL;
  const isSolidFor = (ownerX, ownerY, nx, ny) => {
    if (nx < 0 || ny < 0 || nx >= w || ny >= h) return true;
    const nk = ny * w + nx;
    if (cells[nk] === StreetGen.WALL) return true;
    const d = doorAt.get(nk);
    if (!d) return false;
    if (d.dir === 'vertical' && belowVertDoor.has(ownerY * w + ownerX) && nx === ownerX && ny === ownerY - 1) {
      return false;
    }
    return true;
  };

  // Pure baseCanvas pass so horizontal door wall-returns sample clean commercial arcade walls
  const baseCanvas = document.createElement('canvas');
  baseCanvas.width = w * size;
  baseCanvas.height = h * size;
  const bctx = baseCanvas.getContext('2d');
  bctx.imageSmoothingEnabled = false;
  const bpaint = (color, x, y, width, height) => {
    bctx.fillStyle = color;
    bctx.fillRect(x, y, width, height);
  };
  bpaint.ctx = bctx;
  bpaint('#14191f', 0, 0, w * size, h * size);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const left = x * size;
      const top = y * size;
      const k = y * w + x;
      if (isRawFloor(x, y)) {
        drawMarketFloorTile(bctx, left, top, x, y, level, promenadeTiles.has(k), map.seed || 'market');
      } else {
        const openS = !isSolidFor(x, y, x, y + 1);
        const openN = !isSolidFor(x, y, x, y - 1);
        const openW = !isSolidFor(x, y, x - 1, y);
        const openE = !isSolidFor(x, y, x + 1, y);
        if (openS) {
          drawMarketWallTile(bpaint, left, top, level, (x * 37 + y * 19) & 255, { openN, openW, openE });
        } else {
          const diagNW = !isSolidFor(x, y, x - 1, y - 1);
          const diagNE = !isSolidFor(x, y, x + 1, y - 1);
          drawMarketWallRoof(bpaint, left, top, openN, openW, openE, diagNW, diagNE, aboveVertDoor.has(k));
        }
      }
    }
  }

  // Apply non-repeating 360-deg random-walker wall fractures + floor cracks & FloorOvergrowth onto baseCanvas
  // BEFORE storefront fixtures, doors, and props so openings and furniture layer cleanly over weathered masonry!
  drawMarketWallWear(bctx, map, level, isSolidFor);
  drawMarketFloorWear(bctx, map, level, doors);

  context.imageSmoothingEnabled = false;
  context.drawImage(baseCanvas, 0, 0);
  const paint = (color, x, y, width, height) => {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  };
  paint.ctx = context;

  // Storefront wall fixtures (windows, awnings, posters, half/closed shutters)
  for (const dec of wallDecorations) {
    context.drawImage(dec.sprite, dec.x * size, dec.y * size);
  }

  // Approved D-1 horizontal & vertical commercial glass doors
  for (const d of doors) {
    drawFittedMarketDoor(context, baseCanvas, d, doorsOpen);
  }

  // Y-sorted floor merch & logistics props (true 3/4 vertical overhang layering!)
  const sortedProps = [...looseProps].sort((a, b) => a.y - b.y || a.x - b.x);
  for (const prop of sortedProps) {
    drawMarketProp(paint, prop.kind, prop.x * size, prop.y * size, prop.span * size, level);
  }

  // Upstairs & Downstairs
  const { upstairs, exit } = map;
  paint('#28323d', upstairs.x * 32 - 2, upstairs.y * 32 - 2, 36, 36);
  paint('#5ce6f5', upstairs.x * 32 - 2, upstairs.y * 32 - 2, 36, 2);
  if (stairsUp && stairsUp.complete && stairsUp.naturalWidth > 0) {
    context.drawImage(stairsUp, upstairs.x * 32, upstairs.y * 32, 32, 32);
  }
  paint('#28323d', exit.x * 32 - 2, exit.y * 32 - 2, 36, 36);
  paint('#e8b84a', exit.x * 32 - 2, exit.y * 32 - 2, 36, 2);
  if (stairsDown && stairsDown.complete && stairsDown.naturalWidth > 0) {
    context.drawImage(stairsDown, exit.x * 32, exit.y * 32, 32, 32);
  }
}
