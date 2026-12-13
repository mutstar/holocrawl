// JP hololive GAMERS — Gamers Abandoned Station (게이머즈 폐역 · ゲーマーズステーション)
// Authentic DCSS 32x32 Hybrid 2-Way Pixel-Art Renderer (Canvas Architecture + agent-sprite-forge 1x Hero Sprites)
// Faithfully merges Hololive DREAMS (Harmony Garden) Gamers Station exterior & HoloCrawl Abandoned Station interior:
// - Forged Hero Sprite #1: Giant Muscular Hatotaurus holding 2 Prisoner-Striped Onigirya (102x73, 32 colors, DCSS 1x grid)
// - Forged Hero Sprite #2: Seated Sukonbu (Fubuki) & Okayu-Cat roof mascots (83x57, 32 colors, DCSS 1x grid)
// - Projecting 5-tile Cream Plaster & Cobalt-Blue Spiky Roof Kiosk w/ Green Ivy, Globe Lamps, Ribbon Banner & Blue ▶ Emblem
// - SW Clear Glass Transit Shelter w/ 4 Koronesuki Benches & Blue ▶ Signpost | SE 4-Head GAMERS Green Notice Board & Chest #16
// - NW Sunken Abandoned Railway Tracks w/ Vintage Commuter Train Car Front, Overgrown Weeds & Fubuki White-Fox Enamel Signal
// - NE Warm-Wood Station Master's Office w/ Mio Red-Lacquer Tarot Desk, Lime-Green Swivel Chair & "1000本ノック" Back Door (ミオ)
// - 16-variant non-repeating Weathered Station Stone Concourse, Warm Wood Office, and Reddish-Brown Staggered Brick Waterfront Plaza

function gmHash(x, y, salt = 0) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(salt | 0, 2246822519)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function drawGamersEllipse(p, col, cx, cy, rx, ry) {
  for (let dy = -ry; dy <= ry; dy++) {
    const t = 1 - (dy * dy) / (ry * ry + 0.01);
    if (t < 0) continue;
    const dx = Math.round(Math.sqrt(t) * rx);
    p(col, cx - dx, cy + dy, dx * 2 + 1, 1);
  }
}

// =========================================================================
// 0. AGENT-SPRITE-FORGE 1x DCSS PIXEL-GRID HERO SPRITES (Cache-Safe Loader)
// =========================================================================
const GM_ASSET_BASE = (() => {
  try {
    const s = document.currentScript && document.currentScript.src;
    if (s) return new URL('.', s).href;
  } catch (_) {}
  return '';
})();
const GM_HATOTAURUS_SPRITE = new Image();
const GM_MASCOTS_SPRITE = new Image();
let GM_ASSETS_READY = false;
const GM_ASSET_LISTENERS = [];
const GM_ART_MODE = new URLSearchParams(location.search).get('art') || 'forge';
window.GM_FORCE_CODE_ART = GM_ART_MODE === 'code';
window.GM_FULL_FORGE = GM_ART_MODE !== 'code';

const GM_FORGE_NAMES = [
  'kiosk', 'kiosk_open', 'koronesuki', 'notice_board', 'train', 'signal', 'mio_desk',
  'okayu_vending', 'korone_arcade', 'sukonbu_counter', 'ticket_gate',
  'chest16', 'signpost', 'cabinet', 'chair', 'park_bench',
  'wall_ext_0', 'wall_ext_1', 'wall_ext_2',
  'wall_int_0', 'wall_int_1', 'wall_int_2',
  'wall_vert_0', 'wall_vert_1', 'wall_vert_2',
];
const GM_FORGE_SPRITES = {};

function isGamersHatotaurusReady() {
  return !window.GM_FORCE_CODE_ART && GM_HATOTAURUS_SPRITE.complete && GM_HATOTAURUS_SPRITE.naturalWidth > 0;
}
function isGamersMascotsReady() {
  return !window.GM_FORCE_CODE_ART && GM_MASCOTS_SPRITE.complete && GM_MASCOTS_SPRITE.naturalWidth > 0;
}
function isForgeSpriteReady(name) {
  if (!window.GM_FULL_FORGE || window.GM_FORCE_CODE_ART) return false;
  const img = GM_FORGE_SPRITES[name];
  return Boolean(img && img.complete && img.naturalWidth > 0);
}
function allGamersSpritesComplete() {
  if (!GM_HATOTAURUS_SPRITE.complete || !GM_MASCOTS_SPRITE.complete) return false;
  if (window.GM_FULL_FORGE) {
    for (const n of GM_FORGE_NAMES) {
      if (!GM_FORGE_SPRITES[n] || !GM_FORGE_SPRITES[n].complete) return false;
    }
  }
  return true;
}
function updateGamersDebug() {
  const missing = [];
  let loaded = 0;
  if (isGamersHatotaurusReady()) loaded++; else missing.push('hatotaurus-onigirya');
  if (isGamersMascotsReady()) loaded++; else missing.push('sukonbu-okayu-mascots');
  for (const n of GM_FORGE_NAMES) {
    const img = GM_FORGE_SPRITES[n];
    if (img && img.complete && img.naturalWidth > 0) loaded++;
    else missing.push(n);
  }
  window._GM_DEBUG = {
    useForge: !window.GM_FORCE_CODE_ART && window.GM_FULL_FORGE,
    loaded,
    total: GM_FORGE_NAMES.length + 2,
    missing,
    names: ['hatotaurus-onigirya', 'sukonbu-okayu-mascots', ...GM_FORGE_NAMES],
    sprites: GM_FORGE_SPRITES,
    hatotaurus: GM_HATOTAURUS_SPRITE,
    mascots: GM_MASCOTS_SPRITE,
  };
}
function checkAllGamersAssets() {
  updateGamersDebug();
  if (allGamersSpritesComplete()) {
    GM_ASSETS_READY = isGamersHatotaurusReady() && isGamersMascotsReady();
    for (const fn of GM_ASSET_LISTENERS.splice(0)) fn();
  }
}
GM_HATOTAURUS_SPRITE.onload = GM_HATOTAURUS_SPRITE.onerror = checkAllGamersAssets;
GM_MASCOTS_SPRITE.onload = GM_MASCOTS_SPRITE.onerror = checkAllGamersAssets;
GM_HATOTAURUS_SPRITE.src = `${GM_ASSET_BASE}assets/hatotaurus-onigirya.png?v=2`;
GM_MASCOTS_SPRITE.src = `${GM_ASSET_BASE}assets/sukonbu-okayu-mascots.png?v=2`;
if (window.GM_FULL_FORGE) {
  for (const n of GM_FORGE_NAMES) {
    const img = new Image();
    img.onload = img.onerror = checkAllGamersAssets;
    img.src = `${GM_ASSET_BASE}assets/forge/${n}.png?v=2`;
    GM_FORGE_SPRITES[n] = img;
  }
}
updateGamersDebug();

function whenGamersAssetsReady(fn) {
  if (allGamersSpritesComplete()) {
    GM_ASSETS_READY = isGamersHatotaurusReady() && isGamersMascotsReady();
    fn();
  } else {
    GM_ASSET_LISTENERS.push(fn);
  }
}

// =========================================================================
// 1. 16-VARIANT NON-REPEATING STATION STONE, OFFICE WOOD, RED BRICK & TRACKS
// =========================================================================
const GM_STONE_CACHE = [];
function getGamersStoneVariant(variantIdx) {
  if (GM_STONE_CACHE[variantIdx]) return GM_STONE_CACHE[variantIdx];
  const baseIdx = variantIdx & 3;
  const rot = (variantIdx >> 2) & 3;
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const p = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

  // Weathered vintage warm-grey/taupe railway concourse stone tiles (4x4 subtle 16-variant non-repeating)
  const fills = ['#6b6962', '#706e66', '#66645d', '#74726a'];
  p('#4c4a45', 0, 0, 32, 32);
  // 2x2 large square station slabs with subtle bevel & grout
  for (let sy = 0; sy < 2; sy++) {
    for (let sx = 0; sx < 2; sx++) {
      const col = fills[(baseIdx + sx + sy * 2) & 3];
      p(col, sx * 16 + 1, sy * 16 + 1, 14, 14);
      p('#807e76', sx * 16 + 1, sy * 16 + 1, 14, 1);
      p('#5b5953', sx * 16 + 1, sy * 16 + 14, 14, 1);
    }
  }
  // Subtle Wear110 abandoned-station hairline crack on half the variants (non-repeating by rot)
  if ((variantIdx % 3) === 0) {
    const cx = 6 + ((baseIdx * 7 + rot * 5) % 16);
    const cy = 5 + ((rot * 6 + baseIdx * 3) % 16);
    p('#42403c', cx, cy, 4, 1);
    p('#42403c', cx + 3, cy + 1, 3, 1);
    p('#42403c', cx + 5, cy + 2, 2, 1);
  }
  // Subtle damp moss fleck on a few variants
  if (variantIdx === 2 || variantIdx === 11) {
    p('#4f6b4a', 15, 15, 2, 2);
    p('#66855d', 16, 15, 1, 1);
  }
  GM_STONE_CACHE[variantIdx] = c;
  return c;
}

const GM_WOOD_CACHE = [];
function getGamersOfficeWoodVariant(variantIdx) {
  if (GM_WOOD_CACHE[variantIdx]) return GM_WOOD_CACHE[variantIdx];
  const baseIdx = variantIdx & 3;
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const p = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  // Warm light-oak station master's office wood planks (matching real Hololive DREAMS window glimpse!)
  const planks = ['#b8966b', '#bf9c70', '#b08e64', '#c4a276'];
  p('#7d613e', 0, 0, 32, 32);
  for (let row = 0; row < 4; row++) {
    const wy = row * 8;
    p(planks[(baseIdx + row) & 3], 0, wy, 32, 7);
    p('#cfb086', 0, wy, 32, 1);
    const seam = ((baseIdx * 11 + row * 7) % 24) + 4;
    p('#7d613e', seam, wy, 1, 7);
  }
  GM_WOOD_CACHE[variantIdx] = c;
  return c;
}

const GM_BRICK_CACHE = [];
function getGamersBrickVariant(variantIdx) {
  if (GM_BRICK_CACHE[variantIdx]) return GM_BRICK_CACHE[variantIdx];
  const baseIdx = variantIdx & 3;
  const rot = (variantIdx >> 2) & 3;
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const p = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

  // Authentic Hololive DREAMS Reddish-Brown Staggered Coastal Brick Plaza!
  const bricks = ['#8c4d4a', '#945350', '#824644', '#9c5c58'];
  const liteBrick = '#b57b76';
  p('#59302f', 0, 0, 32, 32);
  for (let row = 0; row < 4; row++) {
    const by = row * 8;
    const shift = (row & 1) ? 8 : 0;
    for (let col = -1; col < 3; col++) {
      const bx = col * 16 + shift;
      const hash = (baseIdx * 5 + rot * 3 + row * 7 + col * 11) & 15;
      const isHighlight = hash === 0;
      p(isHighlight ? liteBrick : bricks[hash & 3], bx + 1, by + 1, 14, 6);
      p(isHighlight ? '#cca09b' : '#a86561', bx + 1, by + 1, 14, 1);
    }
  }
  GM_BRICK_CACHE[variantIdx] = c;
  return c;
}

function drawGamersBrickTile(ctx, gx, gy) {
  const v = gmHash(gx, gy, 79) & 15;
  ctx.drawImage(getGamersBrickVariant(v), gx * 32, gy * 32);
}

function drawGamersTrackTile(ctx, gx, gy, lx, ly) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };

  // Deep sunken crushed dark ballast trench
  p('#262624', 0, 0, 32, 32);
  const h = gmHash(gx, gy, 91);
  // Subtle gravel texture (no bright 1px noise!)
  for (let i = 0; i < 14; i++) {
    const rx = ((h >> (i % 16)) + i * 7) % 28;
    const ry = ((h >> ((i + 5) % 16)) + i * 11) % 28;
    p((i & 1) ? '#32312e' : '#1e1e1c', rx, ry, 3, 2);
  }

  // Weathered wooden railway sleepers running vertically across horizontal twin rails
  for (const sx of [3, 13, 23]) {
    if (ly === 1) {
      p('#1a1612', sx, 14, 6, 18);
      p('#544333', sx + 1, 15, 4, 17);
      p('#6b5642', sx + 1, 15, 2, 17);
    } else {
      p('#1a1612', sx, 0, 6, 22);
      p('#544333', sx + 1, 0, 4, 21);
      p('#6b5642', sx + 1, 0, 2, 21);
    }
  }

  // Twin rusted steel rails (upper rail in ly=1 at y=22..25, lower rail in ly=2 at y=10..13)
  const railY = ly === 1 ? 22 : 10;
  p('#17191c', 0, railY - 1, 32, 6);
  p('#6e5546', 0, railY, 32, 4);      // rusted iron base
  p('#9aa3ab', 0, railY + 1, 32, 2);  // worn steel top sheen
  p('#b8c1c9', 0, railY + 1, 32, 1);

  // Subtle rust gaps & abandoned FloorOvergrowth weeds sprouting between sleepers!
  if ((h & 3) === 0 || lx === 6 || lx === 9) {
    const wx = 8 + (h % 14);
    const wy = ly === 1 ? 8 : 22;
    p('#2b4728', wx, wy, 5, 4);
    p('#4c7d42', wx + 1, wy - 1, 3, 4);
    p('#78b064', wx + 2, wy - 2, 2, 2);
  }
  // Drop shadow under north wall (ly=1) & recessed track rim above platform (ly=2 bottom)
  if (ly === 1) p('#0c0e1466', 0, 0, 32, 6);
  if (ly === 2) {
    p('#161614', 0, 29, 32, 3);
    p('#3d3b37', 0, 28, 32, 1);
  }
}

function drawGamersFloorTile(ctx, gx, gy, lx, ly, ch, station) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };

  if (ch === 'O') {
    const v = gmHash(gx, gy, 61) & 3;
    ctx.drawImage(getGamersOfficeWoodVariant(v), left, top);
  } else if (ch === 'P') {
    drawGamersBrickTile(ctx, gx, gy);
  } else {
    const v = gmHash(gx, gy, 47) & 15;
    ctx.drawImage(getGamersStoneVariant(v), left, top);
  }

  // Platform #1 Yellow Tactile Safety Strip along sunken track edge (ly=3, lx=1..10)!
  if (ch === 'I' && ly === 3 && lx >= 1 && lx <= 10) {
    p('#3d3a33', 0, 0, 32, 2); // concrete platform overhang lip
    p('#9c8230', 0, 2, 32, 7);
    p('#d9b841', 0, 3, 32, 5);
    for (let tx = 2; tx < 32; tx += 6) {
      p('#f2d96b', tx, 4, 3, 3); // raised tactile Braille bumps
    }
    p('#524c41', 0, 9, 32, 1);
    // Platform #1 Brass Number Plate at lx=2!
    if (lx === 2) {
      p('#24221e', 9, 13, 14, 14);
      p('#d9b841', 10, 14, 12, 12);
      p('#24221e', 15, 16, 3, 8);
      p('#24221e', 13, 17, 2, 2);
      p('#24221e', 13, 23, 6, 2);
    }
  }

  // Dynamic ambient shadows from adjacent 'W' walls
  const isW = (x, y) => {
    if (!station || !station.shape) return false;
    if (x < 0 || y < 0 || x >= station.w || y >= station.h) return false;
    return station.shape[y][x] === 'W';
  };
  if (isW(lx, ly - 1)) {
    p('#0c0e1455', 0, 0, 32, 5);
    p('#0c0e1422', 0, 5, 32, 3);
  }
  if (isW(lx - 1, ly)) p('#0c0e1433', 0, 0, 3, 32);
  if (isW(lx + 1, ly)) p('#0c0e1433', 29, 0, 3, 32);
}

// =========================================================================
// 2. WALKABLE FLOOR OVERLAYS: Yellow Waterfront Plaza Line, Blue Bollards & Window Glow
// =========================================================================
function drawGamersFloorOverlays(ctx, sx, sy) {
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

  // 1. Authentic Hololive DREAMS Yellow Safety Line along front of Koronesuki Shelter & Kiosk (ly=10, lx=1..15)
  {
    const x0 = (sx + 1) * 32 + 4;
    const w0 = 15 * 32 - 8;
    const y0 = (sy + 10) * 32 + 10;
    p('#5e4318', x0, y0 - 1, w0, 5);
    p('#d9b23b', x0, y0, w0, 3);
    p('#f5dc78', x0, y0, w0, 1);
  }

  // 2. Crisp Limestone Brick Plaza Curb Border along stepped plaza edges (ly=11..12)
  p('#b8b09c', (sx + 1) * 32, (sy + 10) * 32 + 30, 32, 2);
  p('#b8b09c', (sx + 15) * 32, (sy + 10) * 32 + 30, 32, 2);
  p('#b8b09c', (sx + 2) * 32, (sy + 11) * 32 + 30, 64, 2);
  p('#b8b09c', (sx + 13) * 32, (sy + 11) * 32 + 30, 64, 2);

  // 3. Coastal Blue-and-Gold Waterfront Bollards flanking the open brick plaza entrance (lx=4 & lx=12, ly=12)
  for (const bx of [sx + 4, sx + 12]) {
    const ox = bx * 32 + (bx === sx + 4 ? 2 : 22);
    const oy = (sy + 12) * 32 + 12;
    p('#0c101655', ox - 1, oy + 14, 10, 4);
    p('#0c1016', ox, oy, 8, 16);
    p('#2966b8', ox + 1, oy + 5, 6, 10);
    p('#5295eb', ox + 2, oy + 5, 2, 9);
    p('#e6bd45', ox + 1, oy + 1, 6, 4); // golden finial cap!
    p('#fff0a3', ox + 2, oy + 1, 2, 2);
  }

  // 4. Warm Golden Light Spilling out onto the brick alcove from the Kiosk right office window (lx=11, ly=8)
  p('#ffe69926', (sx + 11) * 32, (sy + 8) * 32 + 6, 22, 24);
  p('#ffe69918', (sx + 11) * 32, (sy + 9) * 32, 16, 16);

  // 5. Subtle Station Entry Welcome Mat inside the kiosk vestibule (lx=8, ly=8)
  {
    const mx = (sx + 8) * 32 + 3;
    const my = (sy + 8) * 32 + 14;
    p('#24384a', mx, my, 26, 14);
    p('#325c80', mx + 2, my + 2, 22, 10);
    p('#7cc9ff', mx + 10, my + 5, 6, 4); // tiny hololive triangle motif on mat
  }

  // 6. Cozy Station Master's Office Woven Rug under Lime Swivel Chair (lx=12..14, ly=2..4, 100% walkable!)
  {
    const rx = (sx + 12) * 32 + 12;
    const ry = (sy + 2) * 32 + 16;
    const rw = 80;
    const rh = 64;
    p('#243d45', rx, ry, rw, rh);
    p('#355c66', rx + 2, ry + 2, rw - 4, rh - 4);
    p('#d9c79e', rx + 4, ry + 4, rw - 8, 2);
    p('#d9c79e', rx + 4, ry + rh - 6, rw - 8, 2);
    p('#d9c79e', rx + 4, ry + 4, 2, rh - 8);
    p('#d9c79e', rx + rw - 6, ry + 4, 2, rh - 8);
    p('#457580', rx + 8, ry + 8, rw - 16, rh - 16);
    // Subtle diamond weave center
    p('#568d99', rx + 30, ry + 22, 20, 20);
    p('#d9c79e44', rx + 34, ry + 26, 12, 12);
  }
}

// =========================================================================
// 3. 8-DIRECTION AUTO-BITMASK STATION WALLS (Astra 6.3 Seamless Walls + Code Fallback)
// =========================================================================
function drawGamersRoofDiamondDeck(ctx, left, top, h, seedIdx) {
  const vKey = `wall_vert_${((seedIdx % 3) + 3) % 3}`;
  if (isForgeSpriteReady(vKey)) {
    ctx.imageSmoothingEnabled = false;
    const vImg = GM_FORGE_SPRITES[vKey];
    ctx.drawImage(vImg, 4, 0, 24, h, left, top, 24, h);
    ctx.drawImage(vImg, 4, 0, 8, h, left + 24, top, 8, h);
    return true;
  }
  return false;
}

function drawGamersWallFront(ctx, gx, gy, lx, ly, isInterior, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  const openN = !edges || edges.openN !== false;
  const openW = Boolean(edges && edges.openW);
  const openE = Boolean(edges && edges.openE);

  // Top 10px: Signature Hololive DREAMS Cobalt-Blue Diamond-Tiled Station Roof Coping!
  if (!drawGamersRoofDiamondDeck(ctx, left, top, 10, lx + ly)) {
    p('#1b3c78', 0, 0, 32, 10);
    p('#2655a8', 0, 0, 32, 10);
    for (let rx = 2; rx < 32; rx += 8) {
      p('#336cd1', rx, 3, 6, 4);
      p('#1c4285', rx, 7, 6, 1);
    }
  }
  if (openN) {
    p('#0c1016', 0, 0, 32, 1);
    p('#6ea8ff', 0, 1, 32, 2);
    p('#1e448a', 0, 3, 32, 1);
  }
  if (openW) {
    p('#0c1016', 0, 0, 1, 10);
    p('#6ea8ff', 1, 0, 2, 10);
  }
  if (openE) {
    p('#6ea8ff', 29, 0, 2, 10);
    p('#0c1016', 31, 0, 1, 10);
  }

  // Bottom 22px (y=10..31): Astra 6.3 Seamless Station Interior/Exterior Wall Tiles!
  const wallVariant = ((lx % 3) + 3) % 3;
  const wallKey = `${isInterior ? 'wall_int' : 'wall_ext'}_${wallVariant}`;
  if (isForgeSpriteReady(wallKey)) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(GM_FORGE_SPRITES[wallKey], left, top + 10);
  } else {
    p('#0c1016', 0, 10, 32, 1);
    p('#a8c8f5', 0, 11, 32, 1);
    p('#4c607a', 0, 12, 32, 1);
    if (isInterior) {
      p('#cfc8b8', 0, 13, 32, 10);
      p('#dfd9ca', 0, 13, 32, 2);
      for (let tx = 8; tx < 32; tx += 8) p('#b5ae9e', tx, 13, 1, 10);
      p('#2c4d4a', 0, 23, 32, 1);
      p('#3c6b66', 0, 24, 32, 6);
      p('#528c85', 0, 24, 32, 1);
      p('#213634', 0, 30, 32, 1);
      p('#0c1016', 0, 31, 32, 1);
    } else {
      p('#dbd4c3', 0, 13, 32, 13);
      p('#ede7d8', 0, 13, 32, 2);
      p('#ccc4b2', 6, 17, 10, 4);
      p('#ccc4b2', 20, 20, 8, 4);
      p('#6e8280', 0, 26, 32, 4);
      p('#8aa19e', 0, 26, 32, 1);
      p('#0c1016', 0, 30, 32, 2);
      if (lx === 1 || lx === 5 || lx === 15) {
        const ix = lx === 1 ? 3 : 21;
        p('#244d29', ix, 13, 6, 14);
        p('#3f7d43', ix + 1, 14, 4, 12);
        p('#62ad64', ix + 2, 15, 2, 4);
        p('#62ad64', ix + 1, 21, 3, 3);
      }
    }
  }

  if (openW) p('#0c1016', 0, 10, 1, 22);
  if (openE) p('#0c1016', 31, 10, 1, 22);
}

function drawGamersWallRoofBitmask(ctx, gx, gy, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, ww, hh) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, ww, hh); };
  const { openN, openS, openW, openE, diagNW, diagNE, diagSW, diagSE } = edges;
  const vKey = `wall_vert_${((gy % 3) + 3) % 3}`;

  if (!openN && !openS && openW && openE && isForgeSpriteReady(vKey)) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(GM_FORGE_SPRITES[vKey], left, top);
    return;
  }

  if (!drawGamersRoofDiamondDeck(ctx, left, top, 32, gx + gy)) {
    p('#1b3c78', 0, 0, 32, 32);
    p('#2655a8', 2, 2, 28, 28);
    p('#214a94', 6, 6, 20, 20);
    for (let sy = 4; sy < 28; sy += 8) {
      p('#3267c4', 4, sy, 24, 2);
    }
  }

  if (openN) { p('#0c1016', 0, 0, 32, 1); p('#75b0ff', 0, 1, 32, 2); p('#1a3b75', 0, 3, 32, 1); }
  if (openS) { p('#1a3b75', 0, 28, 32, 1); p('#6ea8ff', 0, 29, 32, 2); p('#0c1016', 0, 31, 32, 1); }
  if (openW) { p('#0c1016', 0, 0, 1, 32); p('#6ea8ff', 1, 0, 2, 32); p('#1a3b75', 3, 0, 1, 32); }
  if (openE) { p('#1a3b75', 28, 0, 1, 32); p('#6ea8ff', 29, 0, 2, 32); p('#0c1016', 31, 0, 1, 32); }
  if (!openN && !openW && diagNW) { p('#6ea8ff', 0, 0, 3, 3); p('#0c1016', 0, 0, 1, 1); }
  if (!openN && !openE && diagNE) { p('#6ea8ff', 29, 0, 3, 3); p('#0c1016', 31, 0, 1, 1); }
  if (!openS && !openW && diagSW) { p('#6ea8ff', 0, 29, 3, 3); p('#0c1016', 0, 31, 1, 1); }
  if (!openS && !openE && diagSE) { p('#6ea8ff', 29, 29, 3, 3); p('#0c1016', 31, 31, 1, 1); }
}

// Special Interior Wall Accents: "1000本ノック" Back Wooden Door w/ Glowing "ミオ" Sign + Vintage Station Clock + Office Glass Window
function drawGamersBackDoorEasterEgg(ctx, gx, gy) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  // Paneled brown wooden back door (AppMedia "1000本ノック" hidden achievement reference!)
  p('#0c1016', 7, 15, 18, 17);
  p('#6e462c', 8, 16, 16, 15);
  p('#8a5a3a', 10, 18, 12, 5);
  p('#8a5a3a', 10, 25, 12, 4);
  p('#f2cb57', 21, 23, 2, 2); // brass doorknob
  // Glowing Emergency-Exit Style Green/White Staff Name Indicator ("ミオ") above back door!
  p('#0c1016', 8, 9, 16, 6);
  p('#32a866', 9, 10, 14, 4);
  p('#e8fff0', 11, 11, 10, 2);
  p('#1b5e38', 13, 11, 2, 2);
  p('#1b5e38', 17, 11, 2, 2);
}

function drawGamersWallClock(ctx, gx, gy) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  drawGamersEllipse(p, '#0c1016', 16, 20, 7, 7);
  drawGamersEllipse(p, '#2c4d4a', 16, 20, 6, 6);
  drawGamersEllipse(p, '#f5f0e1', 16, 20, 5, 5);
  p('#1c2026', 16, 16, 1, 5);
  p('#1c2026', 16, 20, 4, 1);
  p('#d63643', 15, 19, 2, 2);
}

function drawGamersOfficeWallWindow(ctx, gx, gy) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  // Warm yellow-lit double-pane office window overlooking Chest #16 (horodori.com reference!)
  p('#0c1016', 4, 14, 24, 13);
  p('#f2ece1', 5, 15, 22, 11);
  p('#ffd875', 6, 16, 9, 9);
  p('#ffe8a3', 7, 17, 4, 5);
  p('#ffd875', 17, 16, 9, 9);
  p('#ffe8a3', 18, 17, 4, 5);
  p('#b8afa0', 4, 26, 24, 2);
}

// Pure <canvas> Code Pixel Art: Giant Hatotaurus holding 2 Prisoner-Striped Onigirya (100% code-drawn comparison!)
function drawCodeHatotaurusOnigirya(p, cx) {
  // Muscular Bronze Torso & Pecs rising behind cobalt kiosk roof (y=-42..-1)
  drawGamersEllipse(p, '#0c1016', cx, -22, 26, 20);
  drawGamersEllipse(p, '#784136', cx, -22, 25, 19);
  drawGamersEllipse(p, '#965446', cx - 10, -25, 11, 8);
  drawGamersEllipse(p, '#965446', cx + 10, -25, 11, 8);
  drawGamersEllipse(p, '#ad6657', cx - 10, -27, 7, 4);
  drawGamersEllipse(p, '#ad6657', cx + 10, -27, 7, 4);
  p('#592d25', cx - 1, -30, 2, 14);
  p('#592d25', cx - 16, -18, 32, 2);

  // Massive Bent Muscular Bronze Shoulders, Biceps & Raised Forearms (Left & Right)
  for (const s of [-1, 1]) {
    const sx = cx + s * 28;
    const ex = cx + s * 41;
    const fx = cx + s * 39;
    // Deltoid & bicep
    drawGamersEllipse(p, '#0c1016', sx, -29, 13, 11);
    drawGamersEllipse(p, '#8a4c3f', sx, -29, 12, 10);
    drawGamersEllipse(p, '#a86354', sx - s * 2, -32, 8, 5);
    // Lower elbow curve
    drawGamersEllipse(p, '#0c1016', ex, -30, 10, 12);
    drawGamersEllipse(p, '#7a4236', ex, -30, 9, 11);
    drawGamersEllipse(p, '#995749', ex - s * 1, -33, 6, 7);
    // Upright forearm
    p('#0c1016', fx - 9, -54, 18, 22);
    p('#8a4c3f', fx - 8, -53, 16, 20);
    p('#a86354', fx - 6, -52, 9, 14);
    // Grey fur wrist cuff
    p('#0c1016', fx - 10, -49, 20, 7);
    p('#4c545e', fx - 9, -48, 18, 5);
    p('#6c7785', fx - 8, -48, 16, 2);
    // Giant clenched bronze fist holding prisoner Onigirya aloft!
    drawGamersEllipse(p, '#0c1016', fx - s * 2, -59, 11, 9);
    drawGamersEllipse(p, '#965446', fx - s * 2, -59, 10, 8);
    drawGamersEllipse(p, '#b56e5e', fx - s * 2, -62, 7, 4);
    p('#592d25', fx - s * 2 - 4, -63, 1, 5);
    p('#592d25', fx - s * 2, -64, 1, 6);
    p('#592d25', fx - s * 2 + 4, -63, 1, 5);

    // Dangling Prisoner-Striped Onigirya held in fist!
    const ox = fx - s * 4;
    const oy = -52;
    // White triangular rice-ball head w/ black nori band
    p('#0c1016', ox - 3, oy - 6, 6, 3);
    p('#0c1016', ox - 6, oy - 4, 12, 4);
    p('#0c1016', ox - 8, oy, 16, 7);
    p('#f2f6fa', ox - 2, oy - 5, 4, 2);
    p('#f2f6fa', ox - 5, oy - 3, 10, 3);
    p('#f2f6fa', ox - 7, oy, 14, 6);
    p('#1c2026', ox - 4, oy + 1, 8, 5); // black nori wrap!
    // Black-and-white horizontal-striped prisoner jumpsuit & tiny dangling arms/legs!
    p('#0c1016', ox - 7, oy + 7, 14, 11);
    p('#0c1016', ox - 9, oy + 8, 3, 5); p('#0c1016', ox + 6, oy + 8, 3, 5);
    for (let r = 0; r < 5; r++) {
      const col = (r % 2 === 0) ? '#f2f6fa' : '#262b33';
      p(col, ox - 5, oy + 7 + r * 2, 10, 2);
    }
    p('#f2f6fa', ox - 8, oy + 9, 2, 3); p('#f2f6fa', ox + 6, oy + 9, 2, 3);
    p('#0c1016', ox - 6, oy + 17, 5, 5); p('#0c1016', ox + 1, oy + 17, 5, 5);
    p('#f2f6fa', ox - 5, oy + 17, 3, 4); p('#f2f6fa', ox + 2, oy + 17, 3, 4);
  }

  // Curved Ribbed Tan-Brown Ram Horns flanking Hatotaurus's pigeon head!
  for (const s of [-1, 1]) {
    drawGamersEllipse(p, '#0c1016', cx + s * 17, -48, 8, 8);
    drawGamersEllipse(p, '#8c7250', cx + s * 17, -48, 7, 7);
    drawGamersEllipse(p, '#b3956d', cx + s * 16, -50, 5, 4);
    drawGamersEllipse(p, '#0c1016', cx + s * 18, -42, 6, 5);
    drawGamersEllipse(p, '#6e573b', cx + s * 18, -42, 5, 4);
    p('#423322', cx + s * 15, -51, 2, 6);
    p('#423322', cx + s * 20, -49, 2, 6);
  }

  // Dark Charcoal-Grey Feathered Pigeon Head & Jagged Feather Collar Mane!
  drawGamersEllipse(p, '#0c1016', cx, -44, 15, 14);
  drawGamersEllipse(p, '#4c545e', cx, -44, 14, 13);
  drawGamersEllipse(p, '#687380', cx, -47, 10, 8);
  // Jagged feather mane points across chest
  for (let fx = cx - 18; fx <= cx + 14; fx += 6) {
    p('#0c1016', fx, -35, 6, 8);
    p('#4c545e', fx + 1, -36, 4, 7);
    p('#636e7a', fx + 2, -36, 2, 4);
  }
  // Glowing Crimson Pigeon Eyes & Sharp Dark Triangle Beak!
  p('#0c1016', cx - 9, -49, 5, 4); p('#0c1016', cx + 4, -49, 5, 4);
  p('#e63232', cx - 8, -48, 3, 2); p('#e63232', cx + 5, -48, 3, 2);
  p('#ff8585', cx - 7, -48, 1, 1); p('#ff8585', cx + 6, -48, 1, 1);
  // Sharp dark diamond beak
  p('#0c1016', cx - 4, -45, 8, 7);
  p('#2a2f36', cx - 3, -44, 6, 5);
  p('#525b66', cx - 2, -44, 4, 2);
  p('#0c1016', cx - 2, -39, 4, 3);
}

// Pure <canvas> Code Pixel Art: Seated Sukonbu (Fubuki) & Okayu-Cat side-by-side atop glass canopy!
function drawCodeSukonbuOkayu(p) {
  // 1. LEFT: SUKONBU (Fubuki White Fox Mascot, centered at x=41, y=-54..-5)
  const fx = 41;
  // Golden-yellow fluffy tail poking out on right
  drawGamersEllipse(p, '#0c1016', fx + 15, -13, 6, 7);
  drawGamersEllipse(p, '#f2c44d', fx + 15, -13, 5, 6);
  p('#ffe68a', fx + 14, -17, 3, 4);
  // Tall pointy white fox ears w/ dark inner triangles
  for (const s of [-1, 1]) {
    const ex = fx + s * 8;
    for (let r = 0; r < 14; r++) {
      const hw = Math.max(1, Math.floor((14 - r) * 0.42));
      p('#0c1016', ex - hw - 1, -41 - r, hw * 2 + 2, 1);
      p('#f2f7fc', ex - hw, -41 - r, hw * 2, 1);
      if (r < 9 && hw >= 2) p('#2c3442', ex - hw + 1, -41 - r, Math.max(1, hw * 2 - 2), 1);
    }
  }
  // Seated white fox body & light-blue necktie ribbon
  drawGamersEllipse(p, '#0c1016', fx, -13, 13, 9);
  drawGamersEllipse(p, '#e4edf7', fx, -13, 12, 8);
  drawGamersEllipse(p, '#ffffff', fx, -14, 9, 6);
  // Light-blue collar & necktie!
  p('#0c1016', fx - 9, -21, 18, 4);
  p('#6cd9eb', fx - 8, -20, 16, 2);
  p('#0c1016', fx - 4, -18, 8, 9);
  p('#6cd9eb', fx - 3, -17, 6, 7);
  p('#a3f0fc', fx - 2, -16, 3, 4);
  // Plump white fox head
  drawGamersEllipse(p, '#0c1016', fx, -31, 16, 13);
  drawGamersEllipse(p, '#e8f1fa', fx, -31, 15, 12);
  drawGamersEllipse(p, '#ffffff', fx, -33, 13, 9);
  // Cyan forehead diamond & cheek markings
  p('#6cd9eb', fx - 1, -40, 2, 6);
  p('#6cd9eb', fx - 4, -38, 2, 3); p('#6cd9eb', fx + 2, -38, 2, 3);
  p('#6cd9eb', fx - 13, -30, 4, 2); p('#6cd9eb', fx + 9, -30, 4, 2);
  p('#6cd9eb', fx - 12, -27, 3, 2); p('#6cd9eb', fx + 9, -27, 3, 2);
  // Happy curved ^ ^ eyes & open pink smiling mouth
  p('#14171f', fx - 9, -33, 5, 2); p('#14171f', fx - 10, -32, 2, 2); p('#14171f', fx - 5, -32, 2, 2);
  p('#14171f', fx + 4, -33, 5, 2); p('#14171f', fx + 3, -32, 2, 2); p('#14171f', fx + 8, -32, 2, 2);
  p('#14171f', fx - 1, -29, 2, 1);
  p('#0c1016', fx - 3, -28, 6, 6);
  p('#eb6b7d', fx - 2, -27, 4, 4);

  // 2. RIGHT: OKAYU-CAT (Lavender-Grey Chubby Cat Mascot, centered at x=84, y=-48..-5)
  const cx2 = 84;
  // Pointed cat ears w/ soft pink inner ears
  for (const s of [-1, 1]) {
    const ex = cx2 + s * 10;
    for (let r = 0; r < 9; r++) {
      const hw = Math.max(1, Math.floor((9 - r) * 0.6));
      p('#0c1016', ex - hw - 1, -39 - r, hw * 2 + 2, 1);
      p('#9b95b8', ex - hw, -39 - r, hw * 2, 1);
      if (r < 6 && hw >= 2) p('#e6b3bd', ex - hw + 1, -39 - r, Math.max(1, hw * 2 - 2), 1);
    }
  }
  // Seated lavender-grey cat body & cute purple paw pads
  drawGamersEllipse(p, '#0c1016', cx2, -13, 13, 9);
  drawGamersEllipse(p, '#9b95b8', cx2, -13, 12, 8);
  drawGamersEllipse(p, '#b5afd1', cx2, -15, 10, 5);
  // Seated paws
  drawGamersEllipse(p, '#0c1016', cx2 - 9, -9, 5, 4);
  drawGamersEllipse(p, '#7e75a3', cx2 - 9, -9, 4, 3);
  p('#c994b8', cx2 - 10, -9, 2, 2);
  drawGamersEllipse(p, '#0c1016', cx2 + 9, -9, 5, 4);
  drawGamersEllipse(p, '#7e75a3', cx2 + 9, -9, 4, 3);
  p('#c994b8', cx2 + 8, -9, 2, 2);
  // Red collar, gold bell & small red bib!
  p('#0c1016', cx2 - 10, -21, 20, 4);
  p('#b82e38', cx2 - 9, -20, 18, 2);
  p('#0c1016', cx2 - 4, -17, 8, 6);
  p('#c93440', cx2 - 3, -16, 6, 4);
  drawGamersEllipse(p, '#0c1016', cx2, -18, 4, 4);
  drawGamersEllipse(p, '#e6b832', cx2, -18, 3, 3);
  p('#fff0a3', cx2 - 1, -19, 2, 2);
  // Round lavender-grey cat head
  drawGamersEllipse(p, '#0c1016', cx2, -31, 16, 12);
  drawGamersEllipse(p, '#a8a2c4', cx2, -31, 15, 11);
  drawGamersEllipse(p, '#bdb7d9', cx2, -33, 12, 8);
  // Orange-peach cheek blushes, happy curved ^ ^ eyes & smiling mouth
  p('#eb7d66', cx2 - 12, -29, 4, 2); p('#eb7d66', cx2 + 8, -29, 4, 2);
  p('#14171f', cx2 - 9, -33, 5, 2); p('#14171f', cx2 - 10, -32, 2, 2); p('#14171f', cx2 - 5, -32, 2, 2);
  p('#14171f', cx2 + 4, -33, 5, 2); p('#14171f', cx2 + 3, -32, 2, 2); p('#14171f', cx2 + 8, -32, 2, 2);
  p('#eb7d66', cx2 - 1, -30, 2, 1);
  p('#0c1016', cx2 - 3, -28, 6, 5);
  p('#eb6b7d', cx2 - 2, -27, 4, 3);
}

// =========================================================================
// 4. SHOWSTOPPER EXTERIOR: 5-TILE GAMERS STATION TICKET KIOSK FACADE
//    + GIANT HATOTAURUS HOLDING 2 PRISONER ONIGIRYA!
//    Spans 5 tiles (lx=6..10, ly=9 -> 160px wide, door 'D' centered at lx=8)
// =========================================================================
function drawGamersKioskFacade(ctx, gx, gy, open) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };

  const cx = 80; // center of 5-tile (160px) kiosk facade

  // FULL-FORGE MODE (?art=forge): Pure 1x Astra 6.3 Hatotaurus (131x76) + Pixel-Locked Kiosk Closed/Open (147x99)!
  if (isForgeSpriteReady('kiosk')) {
    ctx.imageSmoothingEnabled = false;
    drawGamersWallFront(ctx, gx, gy, 6, 9, false, { openN: false, openW: true, openE: false });
    drawGamersWallFront(ctx, gx + 4, gy, 10, 9, false, { openN: false, openW: false, openE: true });
    const kioskImg = (open && isForgeSpriteReady('kiosk_open'))
      ? GM_FORGE_SPRITES.kiosk_open
      : GM_FORGE_SPRITES.kiosk;
    const kw = kioskImg.naturalWidth || 147;
    const kh = kioskImg.naturalHeight || 99;
    const kx = Math.floor((160 - kw) / 2);
    const ky = 32 - kh;
    if (isGamersHatotaurusReady()) {
      const hw = GM_HATOTAURUS_SPRITE.naturalWidth || 131;
      const hh = GM_HATOTAURUS_SPRITE.naturalHeight || 76;
      const hx = Math.floor((160 - hw) / 2);
      const hy = ky + 28 - hh;
      ctx.drawImage(GM_HATOTAURUS_SPRITE, left + hx, top + hy);
    }
    p('#0c101655', kx + 4, 29, kw - 8, 4);
    if (open) {
      // Subtle recessed interior threshold shadow over real station stone floor visible through transparent aperture
      p('#0c101666', kx + 59, ky + 64, 29, 5);
    }
    ctx.drawImage(kioskImg, left + kx, top + ky);
    return;
  }

  // --- A. GIANT HATOTAURUS + 2 PRISONER ONIGIRYA STATUE ---
  // Centered cleanly at cx=80 -> x=29..131, rising behind cobalt-blue roof ridge (y=-74..-1)!
  if (isGamersHatotaurusReady()) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(GM_HATOTAURUS_SPRITE, left + 29, top - 74);
  } else {
    drawCodeHatotaurusOnigirya(p, cx);
  }

  // --- B. COBALT-BLUE DIAMOND-TILED PITCHED KIOSK ROOF + SPIKY BLUE HORNS (x=0..160, y=-18..+4) ---
  // Spiky blue horn ridge accents peeking along top edge (real Hololive DREAMS roof!)
  for (const [sx, sh] of [[24, 8], [46, 6], [112, 6], [134, 8]]) {
    for (let r = 0; r < sh; r++) {
      const hw = Math.max(1, Math.floor((sh - r) * 0.55));
      p('#0c1016', sx - hw - 1, -18 - r, hw * 2 + 2, 1);
      p('#2c6be0', sx - hw, -18 - r, hw * 2, 1);
      p('#70b0ff', sx - Math.max(0, hw - 1), -18 - r, 1, 1);
    }
  }
  // Sloped cobalt-blue pitched roof trapezoid
  for (let row = 0; row < 18; row++) {
    const inset = Math.max(0, Math.floor((17 - row) * 0.55));
    const y = -18 + row;
    p('#0c1016', inset - 1, y, 162 - inset * 2, 1);
    p(row < 4 ? '#3b7be8' : row < 13 ? '#265cc2' : '#1b4494', inset, y, 160 - inset * 2, 1);
    // Shingle tile weave highlights
    if (row >= 3 && row <= 14 && (row % 3 === 0)) {
      const shift = (row % 6 === 0) ? 0 : 4;
      for (let rx = inset + 4 + shift; rx < 156 - inset; rx += 8) {
        p('#5998fa', rx, y, 4, 1);
      }
    }
  }
  // White fascia eave molding under cobalt roof
  p('#0c1016', -2, 0, 164, 4);
  p('#eef2f7', -1, 1, 162, 2);
  p('#b8c4d4', 0, 3, 160, 1);

  // --- C. CREAM PLASTER KIOSK BODY + GREEN CLIMBING IVY (x=2..158, y=4..32) ---
  p('#0c1016', 2, 4, 156, 28);
  p('#e6dfd0', 3, 4, 154, 26);
  p('#f5f0e4', 4, 4, 152, 3);
  p('#d1c8b6', 3, 24, 154, 6);
  p('#6e8280', 3, 27, 154, 4); // teal-stone plinth
  p('#0c1016', 2, 31, 156, 1);

  // Authentic Climbing Green Ivy up front-left corner of kiosk (x=5..24, y=6..29)
  for (const [vx, vy, vw, vh] of [[6, 7, 5, 19], [11, 11, 6, 15], [17, 17, 5, 10], [8, 22, 12, 6]]) {
    p('#214a26', vx, vy, vw, vh);
    p('#3d7d42', vx + 1, vy + 1, Math.max(1, vw - 2), Math.max(1, vh - 2));
  }
  for (const [lx, ly] of [[8, 9], [13, 13], [18, 19], [10, 24], [15, 25]]) p('#68b86a', lx, ly, 2, 2);

  // Two Round Glowing White Globe Wall Lamps flanking upper front facade!
  for (const gxLamp of [24, 136]) {
    p('#1c2430', gxLamp - 1, 3, 2, 3);
    drawGamersEllipse(p, '#0c1016', gxLamp, 8, 5, 5);
    drawGamersEllipse(p, '#dce6f2', gxLamp, 8, 4, 4);
    drawGamersEllipse(p, '#ffffff', gxLamp - 1, 7, 2, 2);
  }

  // --- D. CURVED WHITE RIBBON BANNER ("» [BUS] » [HELI]") + BLUE HOLOLIVE ▶ EMBLEM ---
  // Ribbon banner centered above reception counter & doors (x=36..124, y=3..12)
  p('#0c1016', 35, 3, 90, 9);
  p('#f5f2eb', 36, 4, 88, 7);
  p('#d6cfc2', 36, 9, 88, 2);
  // Ribbon forked tails left & right
  p('#0c1016', 30, 5, 6, 7); p('#e6dfd0', 31, 6, 5, 5);
  p('#0c1016', 124, 5, 6, 7); p('#e6dfd0', 124, 6, 5, 5);
  // Blue transit icons on ribbon: >> [bus] >> [helicopter]
  p('#265cc2', 42, 6, 2, 3); p('#265cc2', 46, 6, 2, 3);       // >>
  p('#265cc2', 52, 5, 16, 5); p('#a8d4ff', 54, 6, 12, 2);    // bus/train icon!
  p('#265cc2', 72, 6, 2, 3); p('#265cc2', 76, 6, 2, 3);       // >>
  p('#265cc2', 84, 5, 14, 1); p('#265cc2', 88, 6, 10, 4);     // helicopter rotor + cabin!
  p('#a8d4ff', 90, 7, 4, 2);
  p('#265cc2', 103, 6, 2, 3); p('#265cc2', 107, 6, 2, 3);     // >>

  // Left Ticket Reception Window & Protruding Cream Counter Ledge (x=28..60, y=14..26)
  p('#0c1016', 28, 14, 32, 11);
  p('#4c6578', 29, 15, 30, 9);
  p('#8cc7e0', 30, 16, 28, 7);
  p('#d4f2ff', 31, 16, 10, 4); // bright glass shine
  p('#1e2a36', 44, 15, 2, 9);  // sliding mullion
  // Small menu stand & cream counter shelf
  p('#0c1016', 25, 24, 38, 4);
  p('#f5f0e4', 26, 25, 36, 2);

  // Right Reception Window + Circular Blue Hololive Play-Triangle (▶) Emblem (x=100..136, y=14..26)
  p('#0c1016', 100, 14, 26, 11);
  p('#4c6578', 101, 15, 24, 9);
  p('#8cc7e0', 102, 16, 22, 7);
  p('#ffe8a3', 104, 17, 16, 5); // warm yellow office glow inside!
  p('#0c1016', 98, 24, 34, 4);
  p('#f5f0e4', 99, 25, 32, 2);
  // Iconic Round Blue Hololive Play-Triangle Emblem!
  drawGamersEllipse(p, '#0c1016', 132, 19, 7, 7);
  drawGamersEllipse(p, '#2b70d6', 132, 19, 6, 6);
  drawGamersEllipse(p, '#59a2ff', 132, 19, 4, 4);
  p('#ffffff', 130, 16, 2, 6);
  p('#ffffff', 132, 17, 2, 4);
  p('#ffffff', 134, 18, 2, 2);

  // --- E. CENTER STATION SLIDING ENTRANCE DOOR 'D' (x=66..94 -> 28px portal centered at cx=80) ---
  const dx0 = 66;
  const dw = 28;
  const dy0 = 13;
  const dh = 19;
  p('#0c1016', dx0 - 2, dy0, dw + 4, dh);
  p('#324d5c', dx0 - 1, dy0 + 1, dw + 2, dh - 1);

  if (open) {
    // Open station vestibule floor & folded sliding glass door leaves!
    p('#6b6962', dx0, dy0 + 1, dw, dh - 1);
    p('#0c101666', dx0, dy0 + 1, dw, 3);
    p('#0c1016', dx0, dy0 + 1, 5, dh - 1);
    p('#427370', dx0 + 1, dy0 + 2, 3, dh - 3);
    p('#8cc7e0', dx0 + 2, dy0 + 3, 1, 9);
    p('#0c1016', dx0 + dw - 5, dy0 + 1, 5, dh - 1);
    p('#427370', dx0 + dw - 4, dy0 + 2, 3, dh - 3);
    p('#8cc7e0', dx0 + dw - 3, dy0 + 3, 1, 9);
  } else {
    // Closed Teal-Steel & Glass Station Automatic Double Doors w/ Blue Transit Stripe
    p('#3b6663', dx0, dy0 + 1, 13, dh - 2);
    p('#3b6663', dx0 + 15, dy0 + 1, 13, dh - 2);
    p('#1c2e30', dx0 + 13, dy0 + 1, 2, dh - 2);
    for (const wx of [dx0 + 2, dx0 + 17]) {
      p('#26424a', wx, dy0 + 3, 9, 11);
      p('#6eb5c9', wx + 1, dy0 + 4, 7, 9);
      p('#bce8f5', wx + 2, dy0 + 5, 2, 6);
      // Blue transit safety bar across glass
      p('#265cc2', wx + 1, dy0 + 9, 7, 2);
    }
    p('#0c1016', dx0 - 2, dy0 + dh - 1, dw + 4, 1);
  }
}

// Helper for crisp Koronesuki Single-Seat Stool/Bench (used both under Glass Shelter & indoors!)
function drawKoronesukiSeat(p, x, y) {
  // Chrome pedestal base
  p('#0c101655', x + 4, y + 20, 18, 3);
  p('#0c1016', x + 9, y + 15, 8, 6);
  p('#9aa6b5', x + 10, y + 16, 6, 4);
  p('#d4dde8', x + 11, y + 16, 2, 4);
  // Iconic Light-Tan Rounded Koronesuki Side-Profile Seat (open mouth = seat pan, smiling curved eye, floppy brown ear!)
  drawGamersEllipse(p, '#0c1016', x + 13, y + 7, 10, 9);
  drawGamersEllipse(p, '#d9be8c', x + 13, y + 7, 9, 8);
  drawGamersEllipse(p, '#ebd4a7', x + 13, y + 4, 7, 4);
  // Open-mouth seat cutaway on the left side!
  p('#0c1016', x + 3, y + 8, 10, 4);
  p('#594c3a', x + 4, y + 9, 9, 2);
  p('#ebd4a7', x + 5, y + 11, 12, 3); // seat cushion ledge
  // Cute happy curved smiling eye & floppy dark-brown ear nub on right!
  p('#2b1e14', x + 9, y + 3, 5, 1);
  p('#2b1e14', x + 8, y + 4, 1, 1);
  p('#2b1e14', x + 14, y + 4, 1, 1);
  p('#5c3d28', x + 19, y + 5, 4, 6);
  p('#7a5338', x + 20, y + 6, 2, 4);
}

// =========================================================================
// 5. BESPOKE 32x32 DCSS PROPS (Plaza + Abandoned Tracks + Station Office + Concourse)
// =========================================================================
function drawGamersProp(ctx, kind, gx, gy, span = 1) {
  const ox = gx * 32;
  const oy = gy * 32;
  const wPx = span * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(ox + x, oy + y, w, h); };

  // FULL-FORGE MODE (?art=forge): Render 100% Astra 6.3 Pure 1x DCSS sprites for every prop!
  if (window.GM_FULL_FORGE && !window.GM_FORCE_CODE_ART && kind !== 'glass-shelter') {
    const mapKind = {
      'blue-signpost': ['signpost', 6, -17, 18],
      'gamers-notice-board': ['notice_board', 4, -18, 52],
      'treasure-chest-16': ['chest16', 1, 3, 28],
      'park-bench': ['park_bench', 8, 7, 46],
      'abandoned-train': ['train', 2, 4, 0],
      'fubuki-signal': ['signal', -1, -23, 26],
      'mio-tarot-desk': ['mio_desk', 0, -11, 60],
      'holowork-cabinet': ['cabinet', 1, -27, 26],
      'lime-office-chair': ['chair', 2, -8, 22],
      'okayu-vending': ['okayu_vending', 2, -12, 24],
      'korone-arcade': ['korone_arcade', -1, -18, 62],
      'sukonbu-counter': ['sukonbu_counter', 7, -10, 48],
      'ticket-gate': ['ticket_gate', -1, 1, 26],
    };
    if (kind === 'indoor-koronesuki-bench' && isForgeSpriteReady('koronesuki')) {
      ctx.imageSmoothingEnabled = false;
      p('#0c101644', 5, 27, 22, 4);
      p('#0c101644', 37, 27, 22, 4);
      ctx.drawImage(GM_FORGE_SPRITES.koronesuki, ox + 2, oy - 2);
      ctx.drawImage(GM_FORGE_SPRITES.koronesuki, ox + 34, oy - 2);
      return;
    }
    const spec = mapKind[kind];
    if (spec && isForgeSpriteReady(spec[0])) {
      ctx.imageSmoothingEnabled = false;
      if (spec[3] > 0) p('#0c101644', Math.floor((wPx - spec[3]) / 2), 27, spec[3], 4);
      ctx.drawImage(GM_FORGE_SPRITES[spec[0]], ox + spec[1], oy + spec[2]);
      return;
    }
  }

  if (kind === 'glass-shelter') {
    // 4-tile (128px) Clear Blue-Tinted Glass Transit Shelter + 4 Koronesuki Benches + Forged Sukonbu & Okayu-Cat!
    // Back white steel support columns
    for (const px of [6, 46, 86, 122]) {
      p('#0c1016', px - 1, -2, 6, 29);
      p('#d9e3ed', px, -1, 4, 27);
      p('#ffffff', px + 1, -1, 2, 26);
    }
    // Translucent glass back screen panels
    ctx.save();
    ctx.fillStyle = 'rgba(135, 205, 240, 0.24)';
    ctx.fillRect(ox + 10, oy + 2, 112, 20);
    ctx.restore();

    // 4 Iconic Warm-Bronze Koronesuki Single-Seat Benches lined up under the shelter!
    if (isForgeSpriteReady('koronesuki')) {
      ctx.imageSmoothingEnabled = false;
      for (let i = 0; i < 4; i++) {
        p('#0c101644', 7 + i * 31, 28, 20, 3);
        ctx.drawImage(GM_FORGE_SPRITES.koronesuki, ox + 4 + i * 31, oy - 1);
      }
    } else {
      for (let i = 0; i < 4; i++) {
        drawKoronesukiSeat(p, 7 + i * 29, 7);
      }
    }

    // Translucent Sky-Blue Glass Canopy Roof & Crisp White Steel Fascia Frame (y=-8..+4)
    p('#0c1016', 1, -9, wPx - 2, 12);
    ctx.save();
    ctx.fillStyle = 'rgba(128, 204, 245, 0.72)';
    ctx.fillRect(ox + 2, oy - 8, wPx - 4, 9);
    ctx.fillStyle = 'rgba(220, 246, 255, 0.55)';
    ctx.fillRect(ox + 6, oy - 7, wPx - 12, 3);
    ctx.restore();
    // Crisp white steel rafters & front beam
    for (const rx of [6, 46, 86, 122]) p('#eef4fa', rx, -8, 3, 9);
    p('#ffffff', 2, 0, wPx - 4, 2);
    p('#a8b8c9', 2, 2, wPx - 4, 1);

    // SUKONBU (FUBUKI) & OKAYU-CAT MASCOTS perched atop glass canopy!
    if (isGamersMascotsReady()) {
      ctx.imageSmoothingEnabled = false;
      const mw = GM_MASCOTS_SPRITE.naturalWidth || 90;
      const mh = GM_MASCOTS_SPRITE.naturalHeight || 67;
      ctx.drawImage(GM_MASCOTS_SPRITE, ox + Math.floor((wPx - mw) / 2), oy - 6 - mh);
    } else {
      drawCodeSukonbuOkayu(p);
    }
  } else if (kind === 'blue-signpost') {
    // Authentic Hololive DREAMS Blue Transit Stop Signpost w/ White ▶ Play-Triangle Icon! (32x46px)
    p('#0c101655', 8, 27, 16, 4);
    p('#0c1016', 13, 10, 6, 19);
    p('#2962ba', 14, 11, 4, 17);
    p('#5494f0', 15, 11, 2, 17);
    // Rounded blue signpost plaque
    p('#0c1016', 6, -12, 20, 24);
    p('#265cc2', 7, -11, 18, 22);
    p('#4282eb', 8, -10, 16, 5);
    // White circular emblem + ▶ arrow + tiny timetable box
    drawGamersEllipse(p, '#ffffff', 16, -4, 5, 5);
    p('#265cc2', 14, -7, 2, 6);
    p('#265cc2', 16, -6, 2, 4);
    p('#265cc2', 18, -5, 1, 2);
    p('#e8f0f7', 10, 3, 12, 6);
    p('#4c6578', 11, 5, 10, 1);
    p('#4c6578', 11, 7, 7, 1);
  } else if (kind === 'gamers-notice-board') {
    // 2-tile (64x48px) Authentic Hololive DREAMS Green Wooden Notice Board topped by ALL 4 GAMERS Plush Heads + Red Flower Planter!
    p('#0c101655', 4, 28, 56, 4);
    // Wooden posts & green bulletin board frame
    p('#0c1016', 8, 12, 5, 18); p('#754c2e', 9, 13, 3, 16);
    p('#0c1016', 51, 12, 5, 18); p('#754c2e', 52, 13, 3, 16);
    p('#0c1016', 4, -4, 56, 22);
    p('#7d5131', 5, -3, 54, 20);
    p('#387a6b', 7, -1, 50, 16); // green notice board felt!
    // Pinned yellow & cream flyers on board
    p('#f5e898', 11, 2, 11, 10); p('#594c3a', 13, 4, 7, 1); p('#594c3a', 13, 7, 5, 1);
    p('#ffffff', 26, 1, 12, 11); p('#265cc2', 28, 3, 8, 2); p('#594c3a', 28, 7, 8, 1);
    p('#ffd4b8', 42, 3, 11, 9);  p('#c94242', 44, 5, 7, 2);

    // 4 ADORABLE GAMERS PLUSH HEADS LINED UP ON TOP OF BOARD (Fubuki / Mio / Okayu / Korone)!
    const heads = [
      { cx: 13, body: '#f5f8fc', ear: '#303b47', accent: '#6bd6e8' }, // White Fox Fubuki
      { cx: 26, body: '#2b2833', ear: '#1c1921', accent: '#e63946' }, // Black Wolf Mio
      { cx: 39, body: '#b5aed1', ear: '#8e86ad', accent: '#7b52ab' }, // Lavender Cat Okayu
      { cx: 52, body: '#8c5a38', ear: '#5e3820', accent: '#e64553' }, // Brown Dog Korone (w/ red ribbon!)
    ];
    for (const h of heads) {
      p('#0c1016', h.cx - 5, -13, 3, 4); p('#0c1016', h.cx + 2, -13, 3, 4);
      p(h.ear, h.cx - 4, -12, 2, 3); p(h.ear, h.cx + 2, -12, 2, 3);
      drawGamersEllipse(p, '#0c1016', h.cx, -7, 6, 5);
      drawGamersEllipse(p, h.body, h.cx, -7, 5, 4);
      p(h.accent, h.cx - 2, -5, 4, 2);
    }

    // Wooden Red-Flower Planter Box right in front of the notice board!
    p('#0c1016', 10, 17, 44, 13);
    p('#8f5c36', 11, 21, 42, 8);
    p('#ad7549', 12, 21, 40, 2);
    p('#2d6b38', 12, 16, 40, 5);
    p('#479953', 14, 15, 36, 4);
    for (const fx of [15, 23, 31, 39, 46]) {
      p('#e63946', fx, 14 + (fx & 1), 4, 3);
      p('#ffe066', fx + 1, 15 + (fx & 1), 2, 1);
    }
  } else if (kind === 'treasure-chest-16') {
    // Harmony Garden Blue-and-Gold Treasure Chest #16 + Potted Flower (horodori.com reference!)
    p('#0c101655', 3, 27, 26, 4);
    // Blue-and-gold ornate chest
    p('#0c1016', 4, 9, 24, 19);
    p('#24559c', 5, 10, 22, 17);
    p('#3a78cf', 6, 11, 20, 5);
    // Gold straps & glowing latch
    p('#d9b043', 5, 10, 3, 17);
    p('#d9b043', 24, 10, 3, 17);
    p('#d9b043', 5, 17, 22, 2);
    p('#ffe37a', 13, 15, 6, 6);
    p('#1c2a40', 15, 17, 2, 2);
    // Cute small potted flower tucked beside chest (top-left corner)
    p('#0c1016', 1, 1, 10, 9);
    p('#8f5436', 2, 5, 8, 4);
    p('#459950', 2, 2, 8, 4);
    p('#ff6b8b', 4, 1, 4, 2);
  } else if (kind === 'park-bench') {
    // 2-tile (64x32px) Waterfront Brick Plaza Wooden Bench
    p('#0c101655', 4, 26, 56, 4);
    p('#0c1016', 5, 6, 54, 21);
    p('#8f5d38', 6, 7, 52, 6);
    p('#ad764b', 7, 7, 50, 2);
    p('#6b4428', 6, 13, 52, 2);
    p('#9c6840', 6, 15, 52, 6);
    p('#bd8659', 7, 15, 50, 2);
    // Iron armrests & legs
    p('#2b3340', 6, 7, 4, 19);
    p('#2b3340', 54, 7, 4, 19);
  } else if (kind === 'abandoned-train') {
    // 4-tile (128x58px) Vintage Abandoned Cobalt-Blue & Cream Commuter Train Front Car on NW Tracks!
    p('#0c1016', 2, 2, wPx - 6, 52);
    // Rounded commuter roof
    p('#7a8796', 4, 3, wPx - 10, 12);
    p('#9aa7b5', 6, 4, wPx - 14, 5);
    // Roof pantograph / AC vent box
    p('#3c4552', 22, 5, 28, 7);
    p('#566170', 24, 6, 24, 3);
    p('#3c4552', 74, 5, 24, 7);
    // Cream upper train body + Cobalt-Blue Gamers Express stripe!
    p('#ded7c8', 3, 15, wPx - 8, 37);
    p('#2655a8', 3, 33, wPx - 8, 10);
    p('#4282eb', 3, 33, wPx - 8, 2);
    p('#4f5761', 3, 47, wPx - 8, 5); // underframe bumper
    // Side passenger windows (dark interior + dusty cracked panes)
    for (const wx of [10, 34, 58]) {
      p('#1a222b', wx, 18, 18, 13);
      p('#476678', wx + 1, 19, 16, 11);
      p('#7ba5bd', wx + 2, 20, 5, 7);
    }
    // Front cab nose facing EAST along the tracks (x=84..122)!
    p('#21384a', 86, 17, 28, 14);
    p('#5c899e', 88, 18, 11, 12);
    p('#5c899e', 101, 18, 11, 12);
    // Cracked windshield line on left pane
    p('#dceef7', 91, 20, 2, 2); p('#dceef7', 93, 22, 2, 2); p('#dceef7', 95, 24, 2, 2);
    // Destination Rollsign ("ゲーマーズ" cyan-white strip)
    p('#141c24', 90, 11, 22, 5);
    p('#75d5ff', 92, 12, 18, 3);
    p('#141c24', 96, 12, 2, 3); p('#141c24', 102, 12, 2, 3);
    // Twin Headlights (one broken dark, one softly flickering warm amber!)
    drawGamersEllipse(p, '#1c2026', 92, 43, 4, 3);
    drawGamersEllipse(p, '#f5d061', 108, 43, 4, 3);
    p('#fff6cc', 107, 42, 2, 2);
    // Organic cascading abandoned ivy vines draping from train roof edge across side paneling!
    for (const [vx, vy, vw, vh] of [[30, 12, 8, 4], [34, 15, 6, 5], [37, 19, 4, 6], [42, 12, 6, 4], [45, 15, 4, 5], [26, 13, 4, 4]]) {
      p('#244a29', vx, vy, vw, vh);
      p('#47874c', vx + 1, vy + 1, Math.max(1, vw - 2), Math.max(1, vh - 2));
    }
    for (const [lx, ly] of [[31, 13], [36, 16], [38, 21], [44, 13], [46, 17]]) p('#78c27a', lx, ly, 2, 2);
  } else if (kind === 'fubuki-signal') {
    // 1-tile (32x48px) Fubuki White-Fox Enamel Railway Signal Lamp + Wooden Track Buffer Stop!
    // Track buffer crossbeam on left edge
    p('#0c1016', 2, 14, 8, 16);
    p('#754c2e', 3, 15, 6, 14);
    p('#d63643', 3, 17, 6, 3);
    p('#ffffff', 3, 20, 6, 3);
    // Iron signal post
    p('#0c1016', 15, 10, 6, 20);
    p('#5c6773', 16, 11, 4, 18);
    p('#424a54', 10, 27, 16, 4);
    // Enamel Teal-Grey Railway Signal Box with Iconic Fubuki White-Fox Silhouette!
    p('#0c1016', 7, -14, 22, 26);
    p('#476e6a', 8, -13, 20, 24);
    p('#243836', 10, -11, 16, 15);
    // Crisp White Fox face w/ mint inner ears!
    p('#f2f7fa', 11, -10, 3, 6); p('#f2f7fa', 22, -10, 3, 6); // tall fox ears
    p('#7de0d8', 12, -8, 1, 3);  p('#7de0d8', 23, -8, 1, 3);  // mint ear accents
    p('#f2f7fa', 12, -5, 12, 6);
    p('#f2f7fa', 14, 1, 8, 2);
    p('#1c262b', 14, -4, 2, 2);  p('#1c262b', 20, -4, 2, 2);  // fox eyes
    // Glowing Red & Mint-Green Railway Signal Lenses underneath!
    p('#e64553', 12, 6, 4, 3);
    p('#66f0c2', 20, 6, 4, 3);
  } else if (kind === 'mio-tarot-desk') {
    // 2-tile (64x40px) Mio's Dark-Crimson Lacquer Tarot & Station Dispatch Desk w/ Miofa Wolf Emblem & 3 Glowing Tarot Cards!
    p('#0c101655', 4, 28, 56, 4);
    p('#0c1016', 4, 4, 56, 25);
    p('#752831', 5, 5, 54, 9);  // lacquer desktop
    p('#943540', 6, 5, 52, 3);
    p('#571b22', 5, 14, 54, 14); // front panel
    // Miofa Black-Wolf & Red-Eye Emblem on Left Panel!
    p('#17151c', 12, 16, 12, 10);
    p('#17151c', 12, 14, 3, 3); p('#17151c', 21, 14, 3, 3); // wolf ears
    p('#e63946', 14, 19, 2, 2); p('#e63946', 20, 19, 2, 2); // crimson eyes
    p('#f2ece1', 16, 22, 4, 2); // snout
    // 3 Glowing Golden Tarot Cards laid out on right desktop + front showcase!
    for (let i = 0; i < 3; i++) {
      const cx = 33 + i * 8;
      p('#0c1016', cx, 15, 7, 11);
      p('#f5e6ba', cx + 1, 16, 5, 9);
      p('#d99b26', cx + 2, 18, 3, 5);
    }
    // Desk lamp & tarot crystal on desktop
    p('#ffe37a', 10, 6, 5, 4);
    p('#a875ff', 48, 6, 5, 5);
  } else if (kind === 'holowork-cabinet') {
    // 1-tile (32x42px) Cream/Beige Office Drawer Cabinet + holoWork Dispatch Folders (horodori.com window detail!)
    p('#0c101655', 3, 28, 26, 4);
    p('#0c1016', 4, -4, 24, 33);
    p('#d9d0be', 5, -3, 22, 31);
    p('#ede6d8', 6, -2, 20, 4);
    // 3 stacked beige office drawers w/ steel pulls
    for (const dy of [5, 13, 21]) {
      p('#b5ab98', 6, dy, 20, 7);
      p('#cfc6b4', 7, dy + 1, 18, 5);
      p('#4c5766', 13, dy + 3, 6, 2);
    }
    // Colorful holoWork expedition folders stacked on top (歌/ゲーム/収録/雑談!)
    p('#4299e1', 7, -8, 12, 4);
    p('#f56565', 11, -11, 12, 4);
    p('#48bb78', 9, -14, 10, 3);
  } else if (kind === 'lime-office-chair') {
    // 1-tile (32x34px) Bright Lime-Green Swivel Office Chair (exact Hololive DREAMS interior glimpse!)
    p('#0c101655', 6, 26, 20, 4);
    // Black 5-star caster base
    p('#1c2026', 8, 24, 16, 3);
    p('#1c2026', 14, 19, 4, 7);
    // Bright lime-green plush seat & curved backrest!
    p('#0c1016', 7, 4, 18, 17);
    p('#5eb844', 8, 5, 16, 15);
    p('#85de66', 9, 6, 14, 6);
    p('#3f872b', 8, 15, 16, 5);
    p('#242933', 6, 11, 3, 8); p('#242933', 23, 11, 3, 8); // black armrests
  } else if (kind === 'indoor-koronesuki-bench') {
    // 2-tile (64x32px) Pair of Indoor Platform Koronesuki Benches
    drawKoronesukiSeat(p, 5, 6);
    drawKoronesukiSeat(p, 34, 6);
  } else if (kind === 'okayu-vending') {
    // 1-tile (32x46px) Okayu's Purple Glowing Onigiri Vending Machine!
    p('#0c101655', 3, 28, 26, 4);
    p('#0c1016', 4, -10, 24, 39);
    p('#6b488f', 5, -9, 22, 37);
    p('#8e68b5', 6, -8, 20, 4);
    // Illuminated Onigiri Showcase Window!
    p('#1c1824', 7, -3, 18, 17);
    p('#e6daf5', 8, -2, 16, 15);
    // Big crisp triangular White-and-Nori Onigiri Emblem!
    p('#0c1016', 14, 0, 4, 2);
    p('#0c1016', 12, 2, 8, 2);
    p('#0c1016', 10, 4, 12, 7);
    p('#ffffff', 14, 1, 4, 2);
    p('#ffffff', 12, 3, 8, 2);
    p('#ffffff', 11, 5, 10, 5);
    p('#24242b', 13, 6, 6, 4); // black nori wrap!
    // Selection buttons & pickup slot
    p('#b894e0', 7, 16, 12, 3);
    p('#56e088', 21, 16, 3, 3);
    p('#241830', 7, 21, 18, 5);
  } else if (kind === 'korone-arcade') {
    // 2-tile (64x46px) Korone's Retro Arcade Cabinet + Golden Korone-Pan / Yubi Bakery Stand!
    p('#0c101655', 4, 28, 56, 4);
    // Left: Retro Arcade Cabinet (x=4..30, y=-10..29)
    p('#0c1016', 4, -10, 26, 39);
    p('#c78c34', 5, -9, 24, 37); // warm golden-amber arcade cabinet!
    p('#e6b055', 6, -8, 22, 4);
    // Marquee banner ("DOOG / YUBI")
    p('#d63643', 7, -6, 20, 4);
    p('#ffe380', 9, -5, 16, 2);
    // Glowing retro CRT screen
    p('#141c29', 7, 0, 20, 14);
    p('#2e7bb8', 8, 1, 18, 12);
    p('#75e0ff', 10, 3, 6, 4);
    p('#ffe066', 18, 7, 5, 4);
    // Arcade joystick & red/blue buttons deck
    p('#754724', 6, 15, 22, 6);
    p('#e63946', 10, 16, 3, 3); // joystick ball
    p('#ffe066', 17, 17, 2, 2); p('#4299e1', 21, 17, 2, 2);
    // Right: Warm Wooden Korone-Pan Bakery Stand (x=34..60, y=2..29)
    p('#0c1016', 34, 4, 26, 25);
    p('#8f5d38', 35, 5, 24, 23);
    p('#d9b07e', 36, 6, 22, 10);
    // Golden spiral chocolate korone-pan pastries!
    for (const bx of [39, 49]) {
      drawGamersEllipse(p, '#0c1016', bx + 3, 10, 4, 3);
      drawGamersEllipse(p, '#d99038', bx + 3, 10, 3, 2);
      p('#4a2816', bx + 5, 9, 2, 2); // chocolate filling!
    }
    p('#d63643', 36, 18, 22, 5); // Korone red-ribbon awning accent!
    p('#ffe380', 44, 19, 6, 3);
  } else if (kind === 'sukonbu-counter') {
    // 2-tile (64x42px) Fubuki's Mint-and-Cream Station Lost-and-Found Info Booth + Mini Sukonbu Mascot!
    p('#0c101655', 4, 28, 56, 4);
    p('#0c1016', 4, 6, 56, 23);
    p('#428a86', 5, 7, 54, 21);
    p('#66bab5', 6, 8, 52, 4);
    p('#e8f2f0', 6, 12, 52, 4); // crisp white counter top
    p('#2e6360', 8, 18, 48, 8);
    // Mini info display & adorable white Sukonbu figurine on counter!
    p('#0c1016', 11, -3, 16, 11);
    p('#1c3336', 12, -2, 14, 9);
    p('#75e8e0', 14, 0, 10, 2); p('#ffffff', 14, 3, 8, 2);
    // Cute Mini Sukonbu sitting on counter right (x=42..54, y=-5..8)
    p('#0c1016', 42, -6, 3, 4); p('#0c1016', 49, -6, 3, 4);
    p('#ffffff', 43, -5, 1, 3); p('#ffffff', 50, -5, 1, 3);
    drawGamersEllipse(p, '#0c1016', 47, 1, 6, 6);
    drawGamersEllipse(p, '#f5f8fc', 47, 1, 5, 5);
    p('#14171f', 44, 0, 2, 1); p('#14171f', 48, 0, 2, 1);
    p('#56c8f5', 45, 4, 4, 3); // light-blue necktie!
    p('#f2cb57', 52, 1, 3, 3); // yellow tail!
  } else if (kind === 'ticket-gate') {
    // 1-tile (32x34px) Vintage Teal-Steel Commuter IC Ticket Turnstile Gate!
    p('#0c101655', 6, 27, 20, 4);
    p('#0c1016', 8, 4, 16, 24);
    p('#4f787d', 9, 5, 14, 22);
    p('#75a4ab', 10, 6, 12, 6);
    // Glowing cyan IC card reader pad on top!
    p('#162a33', 11, 7, 10, 4);
    p('#5ce6f5', 13, 8, 6, 2);
    // Red flap gate wing & metallic base
    p('#d63643', 3, 14, 6, 7);
    p('#d63643', 23, 14, 6, 7);
    p('#324d52', 10, 15, 12, 11);
    p('#75e8e0', 14, 18, 4, 4); // green arrow indicator
  }
}

// =========================================================================
// 6. FULL GAMERS ABANDONED STATION FACILITY RENDERER (Non-Rectangular 17x13)
// =========================================================================
function drawGamersStationFacility(ctx, station, doorsOpen = false) {
  const { x: sx, y: sy, w, h, shape, props, entrance } = station;
  const cellAt = (lx, ly) => (lx < 0 || ly < 0 || lx >= w || ly >= h) ? '.' : shape[ly][lx];
  const isW = (lx, ly) => cellAt(lx, ly) === 'W';

  // PASS 1: Floors & Sunken Tracks ('I' Concourse Stone, 'O' Office Wood, 'P' Red Brick Plaza, 'T' Abandoned Tracks)
  for (let ly = 0; ly < h; ly++) {
    for (let lx = 0; lx < w; lx++) {
      const ch = cellAt(lx, ly);
      if (ch === 'T') {
        drawGamersTrackTile(ctx, sx + lx, sy + ly, lx, ly);
      } else if (ch === 'I' || ch === 'O' || ch === 'P' || ch === 'D') {
        drawGamersFloorTile(ctx, sx + lx, sy + ly, lx, ly, ch === 'D' ? 'I' : ch, station);
      }
    }
  }

  // PASS 2: Walkable Floor Overlays (Yellow Waterfront Line, Limestone Curbs, Blue Bollards, Window Glow, Mat)
  drawGamersFloorOverlays(ctx, sx, sy);

  // PASS 3: 8-Direction Auto-Bitmask Station Walls (Cobalt-Blue Roof + Cream Plaster / Station Tile Interior)
  // Skip kiosk front facade row (lx=6..10, ly=9) since drawGamersKioskFacade draws the continuous 5-tile kiosk!
  for (let ly = 0; ly < h; ly++) {
    for (let lx = 0; lx < w; lx++) {
      if (!isW(lx, ly)) continue;
      if (ly === 9 && lx >= 6 && lx <= 10) continue;
      const gx = sx + lx;
      const gy = sy + ly;
      const southCh = cellAt(lx, ly + 1);
      const edges = {
        openN: !isW(lx, ly - 1),
        openS: !isW(lx, ly + 1),
        openW: !isW(lx - 1, ly),
        openE: !isW(lx + 1, ly),
        diagNW: !isW(lx - 1, ly - 1),
        diagNE: !isW(lx + 1, ly - 1),
        diagSW: !isW(lx - 1, ly + 1),
        diagSE: !isW(lx + 1, ly + 1),
      };
      if (!isW(lx, ly + 1)) {
        const isInterior = southCh === 'I' || southCh === 'O' || southCh === 'T';
        drawGamersWallFront(ctx, gx, gy, lx, ly, isInterior, edges);
      } else {
        drawGamersWallRoofBitmask(ctx, gx, gy, edges);
      }
    }
  }

  // PASS 4: Wall-Mounted Details ("1000本ノック" Back Wooden Door w/ "ミオ" sign, Station Clock, Office Window)
  drawGamersBackDoorEasterEgg(ctx, sx + 14, sy + 0);
  drawGamersWallClock(ctx, sx + 1, sy + 0);
  drawGamersOfficeWallWindow(ctx, sx + 11, sy + 7);
  drawGamersOfficeWallWindow(ctx, sx + 14, sy + 7);

  // PASS 5: Y-Sorted Interior/Track/Plaza Props + 5-Tile Projecting Ticket Kiosk & Giant Hatotaurus Facade
  const renderQueue = [];
  for (const prop of props) {
    renderQueue.push({ sortY: prop.y, order: 1, draw: () => drawGamersProp(ctx, prop.kind, prop.x, prop.y, prop.span) });
  }
  renderQueue.push({
    sortY: entrance.y,
    order: 2,
    draw: () => drawGamersKioskFacade(ctx, sx + 6, sy + 9, doorsOpen),
  });

  renderQueue.sort((a, b) => (a.sortY - b.sortY) || (a.order - b.order));
  for (const item of renderQueue) item.draw();
}
