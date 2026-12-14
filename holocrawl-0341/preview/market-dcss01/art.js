// Gen 5 NePoLaBo Mart (5기생 네포라보 마트 · HOLOLIVE GEN 5) — Authentic hololive DREAMS gpt-6.3-astra 16-Bit Renderer
// Faithfully modeled after real hololive DREAMS (Harmony Garden) 「ねぽらぼマート」 official screenshots:
// - 22 untouched pure-1x gpt-6.3-astra 16-bit sprites (<=32 colors, zero semi-transparent edges, zero non-integer scaling):
//   6 seamless walls (wall_face_0..2, wall_vert_0..2) + pixel-locked closed/open carnival entrance arch (114x97, outerDiffs=0)
//   + 14 landmark, mascot & Gen 5 merch props with pixel-measured 2-tier multi-segment grounded contact shadows
// - Asymmetric 20x15 bazaar layout: West-Center Harmony Garden Lawn + Circular Red-and-Gold Carnival Stage Deck
//   with cute brown paw-print stepping stones + East Retail Goods Arcade warm checkered market stone paving
// - Hero Centerpiece: Giant Sleeping SSRB Dome Shop (130x110) + Zahouin Paw Monument + White & Orange Nekko Statues
//   + All 4 Gen 5 Member Merch Stations (Lamy Snow-Sake Chiller, Nene Beetle Shelf, Botan Ramen Stand, Polka Popcorn Cart)
//   + Glowing Rainbow Penlight & 5th Gen Headband Rack + Wooden Sword Barrels + Checkout Counter + Crown Banner Lamps

const MK_USE_FORGE = !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('art') === 'code');

const MK_ASSET_BASE = (() => {
  if (typeof document !== 'undefined' && document.currentScript && document.currentScript.src) {
    return new URL('./assets/forge/', document.currentScript.src).href;
  }
  return './assets/forge/';
})();

const MK_FORGE_FILES = {
  wall_face_0: 'wall_face_0.png',
  wall_face_1: 'wall_face_1.png',
  wall_face_2: 'wall_face_2.png',
  wall_vert_0: 'wall_vert_0.png',
  wall_vert_1: 'wall_vert_1.png',
  wall_vert_2: 'wall_vert_2.png',
  mart_entrance_arch: 'mart_entrance_arch.png',
  mart_entrance_arch_open: 'mart_entrance_arch_open.png',
  ssrb_dome_shop: 'ssrb_dome_shop.png',
  zahouin_paw_statue: 'zahouin_paw_statue.png',
  nekko_white: 'nekko_white.png',
  nekko_orange: 'nekko_orange.png',
  penlight_happi_rack: 'penlight_happi_rack.png',
  nene_beetle_shelf: 'nene_beetle_shelf.png',
  lamy_sake_chiller: 'lamy_sake_chiller.png',
  botan_ramen_stand: 'botan_ramen_stand.png',
  polka_popcorn_cart: 'polka_popcorn_cart.png',
  wooden_sword_barrel: 'wooden_sword_barrel.png',
  mart_checkout_counter: 'mart_checkout_counter.png',
  crown_banner_lamp: 'crown_banner_lamp.png',
  mart_park_bench: 'mart_park_bench.png',
  mart_park_tree: 'mart_park_tree.png',
};

const MK_SPRITES = {};
const MK_READY_CBS = [];
let mkAssetsReady = !MK_USE_FORGE;
const mkDebugState = {
  useForge: MK_USE_FORGE,
  total: Object.keys(MK_FORGE_FILES).length,
  loaded: 0,
  failed: [],
  sprites: MK_SPRITES,
};
if (typeof window !== 'undefined') window._MK_DEBUG = mkDebugState;

function mkFlushReady() {
  if (mkAssetsReady) return;
  mkAssetsReady = true;
  while (MK_READY_CBS.length) {
    const cb = MK_READY_CBS.shift();
    try { cb(); } catch (err) { console.error(err); }
  }
}

function whenMarketAssetsReady(cb) {
  if (mkAssetsReady) cb();
  else MK_READY_CBS.push(cb);
}

if (MK_USE_FORGE && typeof Image !== 'undefined') {
  const entries = Object.entries(MK_FORGE_FILES);
  let settled = 0;
  const onOne = () => {
    settled++;
    if (settled >= entries.length) mkFlushReady();
  };
  for (const [key, file] of entries) {
    const img = new Image();
    img.onload = () => {
      MK_SPRITES[key] = img;
      mkDebugState.loaded++;
      onOne();
    };
    img.onerror = () => {
      mkDebugState.failed.push(key);
      onOne();
    };
    img.src = MK_ASSET_BASE + file + '?v=2';
  }
}

function mkForgeImg(key) {
  if (!MK_USE_FORGE) return null;
  const img = MK_SPRITES[key];
  return img && img.complete && img.naturalWidth > 0 ? img : null;
}

function mkHash(x, y, salt = 0) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(salt | 0, 2246822519)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function mkRng(seedInt) {
  let s = (seedInt >>> 0) || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawMarketShadowEllipse(ctx, cx, cy, rx, ry, alpha = 0.27) {
  ctx.save();
  ctx.fillStyle = `rgba(18, 16, 20, ${alpha})`;
  for (let dy = -ry; dy <= ry; dy++) {
    const t = 1 - (dy * dy) / (ry * ry + 0.01);
    if (t < 0) continue;
    const dx = Math.round(Math.sqrt(t) * rx);
    ctx.fillRect(Math.round(cx - dx), Math.round(cy + dy), dx * 2 + 1, 1);
  }
  ctx.restore();
}

function drawMarketWarmGlow(ctx, cx, cy, radius, innerCol, midCol) {
  if (typeof HoloPixelLight !== 'undefined') {
    HoloPixelLight.drawGlow(ctx, cx, cy, radius, radius, [innerCol, midCol]);
    return;
  }
  ctx.save();
  const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, radius);
  g.addColorStop(0, innerCol);
  g.addColorStop(0.55, midCol);
  g.addColorStop(1, 'rgba(255, 224, 145, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(Math.floor(cx - radius), Math.floor(cy - radius), Math.ceil(radius * 2), Math.ceil(radius * 2));
  ctx.restore();
}

// =========================================================================
// 1. HARMONY GARDEN PARK LAWN + EAST RETAIL ARCADE STONE PAVING
//    + CIRCULAR RED-AND-GOLD CARNIVAL STAGE DECK + PAW-PRINT STEPPING STONES
// =========================================================================
const MK_GRASS_CACHE = [];
function getMarketGrassTile(v) {
  if (MK_GRASS_CACHE[v]) return MK_GRASS_CACHE[v];
  const r = mkRng(mkHash(v, 31, 619));
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const p = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

  const base = (v & 1) ? '#4b6c3d' : '#4f7141';
  const hi = '#5f844e';
  const lo = '#3e5b32';
  p(base, 0, 0, 32, 32);
  for (let i = 0; i < 20; i++) {
    p(r() < 0.5 ? hi : lo, Math.floor(r() * 30), Math.floor(r() * 30), r() < 0.4 ? 2 : 1, 1);
  }
  for (let i = 0; i < 5; i++) {
    const gx = 2 + Math.floor(r() * 27);
    const gy = 2 + Math.floor(r() * 27);
    p(lo, gx, gy + 1, 1, 2);
    p(hi, gx + 1, gy, 1, 2);
  }
  if (r() < 0.25) {
    p(r() < 0.5 ? '#d8e39a' : '#f0d88b', 4 + Math.floor(r() * 24), 4 + Math.floor(r() * 24), 2, 1);
  }
  MK_GRASS_CACHE[v] = c;
  return c;
}

const MK_ARCADE_CACHE = [];
function getMarketArcadeTile(v) {
  if (MK_ARCADE_CACHE[v]) return MK_ARCADE_CACHE[v];
  const r = mkRng(mkHash(v, 47, 911));
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const p = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

  // Warm cream-biscuit & soft-sand checkered retail arcade paving (16x16 subtle tiles!)
  p('#9e8e7b', 0, 0, 32, 32);
  const light = ['#dfd1ba', '#d8cab3', '#e4d7c1', '#d2c4ad'];
  const warm = ['#ccbba3', '#c4b39b', '#d1c0a8', '#beac95'];
  for (let ty = 0; ty < 2; ty++) {
    for (let tx = 0; tx < 2; tx++) {
      const isAlt = ((tx + ty) & 1) === 1;
      const col = (isAlt ? warm : light)[(v + tx + ty) & 3];
      p(col, tx * 16, ty * 16, 15, 15);
      p(isAlt ? '#dacbb5' : '#ede2ce', tx * 16, ty * 16, 15, 1);
      p(isAlt ? '#b3a189' : '#c4b59e', tx * 16, ty * 16 + 14, 15, 1);
    }
  }
  for (let i = 0; i < 8; i++) {
    p(r() < 0.5 ? '#ebe0cc' : '#b5a48e', 1 + Math.floor(r() * 30), 1 + Math.floor(r() * 30), 1, 1);
  }
  MK_ARCADE_CACHE[v] = c;
  return c;
}

function drawMarketGrassTile(ctx, gx, gy) {
  ctx.drawImage(getMarketGrassTile(mkHash(gx, gy, 71) & 15), gx * 32, gy * 32);
}

function drawMarketArcadeTile(ctx, gx, gy) {
  ctx.drawImage(getMarketArcadeTile(mkHash(gx, gy, 83) & 15), gx * 32, gy * 32);
}

let cachedMarketOverlay = null;
function getMarketBazaarOverlayCanvas() {
  if (cachedMarketOverlay) return cachedMarketOverlay;
  const W = 20 * 32; // 640
  const H = 15 * 32; // 480
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const p = (col, x, y, w = 1, h = 1) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

  // 1. Clean Curb Transition between West Park Garden Lawn (lx <= 11) and East Retail Goods Arcade (lx >= 12)
  //    Soft stone promenade curb border running down x=382..386 (ly=2..11) + connecting cross-promenade along ly=7!
  for (let y = 64; y < 384; y++) {
    p('#5f5554', 381, y, 1, 1);
    p('#e8cea8', 382, y, 3, 1);
    p('#a5907e', 385, y, 1, 1);
    if (y % 12 === 0) p('#736c62', 382, y, 3, 1);
  }

  // 2. Sunny-Cream Promenade Plaza Path connecting South Entrance Arch (lx=7, ly=14) -> Central Boulevard (ly=7..11) -> East Arcade!
  //    Matches the exact sunny yellow-cream bordered path in official-park03.png!
  const drawWalkwayRect = (x0, y0, ww, hh) => {
    for (let y = y0; y < y0 + hh; y++) {
      for (let x = x0; x < x0 + ww; x++) {
        const h = mkHash(x >> 1, y >> 1, 223);
        const col = ['#dfd3bc', '#d8ccb5', '#e4d8c1', '#d2c5ae'][h & 3];
        p(col, x, y);
      }
    }
    for (let sy = y0 + 12; sy < y0 + hh; sy += 12) {
      p('#b0a18c', x0, sy, ww, 1);
      p('#ece1cc', x0, sy + 1, ww, 1);
    }
  };
  // Main vertical sunny bazaar avenue from South Arch (lx=6..8 -> x=206..274, w=68) aligned pixel-exact to arch pillar aperture!
  drawWalkwayRect(206, 232, 68, 248);
  // Crisp sunny-gold & terracotta walkway curbs (straight from official-park03.png foreground!)
  for (let y = 232; y < 480; y++) {
    const seg = ((y >> 4) & 1) ? '#e8c47a' : '#d68c65';
    p('#594c42', 202, y, 1, 1);
    p(seg, 203, y, 3, 1);
    p(seg, 274, y, 3, 1);
    p('#594c42', 277, y, 1, 1);
  }
  // Horizontal connecting plaza strip linking SSRB Dome Front & Polka Cart across to the East Goods Arcade (y=234..262, x=126..382)
  drawWalkwayRect(126, 234, 256, 28);
  // Crisp west end-cap curb beside Polka's popcorn cart
  for (let y = 232; y < 264; y++) {
    const seg = ((y >> 4) & 1) ? '#e8c47a' : '#d68c65';
    p('#594c42', 123, y, 1, 1);
    p(seg, 124, y, 2, 1);
  }
  for (let x = 124; x < 382; x++) {
    const seg = ((x >> 4) & 1) ? '#e8c47a' : '#d68c65';
    if (x < 202 || x > 277) {
      p('#594c42', x, 231, 1, 1);
      p(seg, x, 232, 1, 2);
      p(seg, x, 262, 1, 2);
      p('#594c42', x, 264, 1, 1);
    }
  }

  // 3. ICONIC REAL HOLOLIVE DREAMS CIRCULAR CARNIVAL STAGE DECK under the Giant SSRB Dome (cx=240, cy=180, rx=92, ry=52)
  //    Red carnival stage floor bordered by blue-and-white carnival stripes & golden-tan outer rim! (From step_10_shot_1.png!)
  for (let y = 122; y <= 238; y++) {
    for (let x = 142; x <= 338; x++) {
      const ex = (x - 240) / 92;
      const ey = (y - 180) / 52;
      const r = Math.hypot(ex, ey);
      const h = mkHash(x, y, 401);
      if (r <= 1.0) {
        if (r > 0.96) {
          p('#3b3233', x, y); // crisp dark outer stage outline
        } else if (r > 0.90) {
          // Warm golden-yellow stage rim
          p((h & 1) ? '#e6c26e' : '#d4ae57', x, y);
        } else if (r > 0.81) {
          // Iconic blue-and-white alternating carnival stage border segments (seen in official-park03.png & step_10_shot_1.png!)
          const ang = Math.atan2(ey, ex);
          const seg = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 24);
          p((seg & 1) ? '#4382c4' : '#f0e9db', x, y);
        } else if (r > 0.77) {
          p('#943038', x, y);
        } else {
          // Rich crimson-rose carnival stage deck with subtle radial cream/rose striping
          const ang = Math.atan2(ey, ex);
          const sec = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 16);
          const base = (sec & 1) ? '#bd4650' : '#c9545d';
          p((h % 7 === 0) ? '#b03e48' : base, x, y);
        }
      }
    }
  }

  // 4. Cute Flat Rounded Terracotta Cat-Paw Stepping Stones on the Green Park Lawn (from official-park03.png!)
  const fillStoneEllipse = (cx, cy, rx, ry, col) => {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) <= 1.0) {
          p(col, Math.round(cx + dx), Math.round(cy + dy));
        }
      }
    }
  };
  const drawPawStone = (cx, cy) => {
    // Main flat oval paw pad flush in the grass (soft soil shadow -> terracotta stone -> warm highlight)
    fillStoneEllipse(cx, cy + 1, 5.2, 3.6, '#394f2b');
    fillStoneEllipse(cx, cy, 4.6, 3.1, '#a9754f');
    fillStoneEllipse(cx, cy - 0.6, 3.3, 1.8, '#c9956b');
    // 3 separated rounded toe-bean stepping pebbles curving above the main pad
    for (const [ox, oy] of [[-4.8, -4.4], [0, -5.8], [4.8, -4.4]]) {
      fillStoneEllipse(cx + ox, cy + oy + 0.7, 2.2, 1.8, '#394f2b');
      fillStoneEllipse(cx + ox, cy + oy, 1.8, 1.4, '#b37d56');
      p('#d4a379', Math.round(cx + ox), Math.round(cy + oy - 0.5));
    }
  };
  // Cozy garden lawn paw-print stepping stones flanking the sunny promenade & dome approach
  drawPawStone(178, 282);
  drawPawStone(150, 296);
  drawPawStone(304, 282);
  drawPawStone(332, 296);
  drawPawStone(104, 178);

  cachedMarketOverlay = c;
  return c;
}

// =========================================================================
// 2. 16-BIT NEPOLABO CARNIVAL BAZAAR STONE & CHARCOAL-SLATE WALLS
//    (Astra 6.3 Seamless wall_face_0..2 & wall_vert_0..2 + Code Fallback)
// =========================================================================
const MK_HORIZ_DECK_CACHE = [];
function getMarketHorizDeckStrip(variantIdx) {
  const idx = ((variantIdx % 3) + 3) % 3;
  if (MK_HORIZ_DECK_CACHE[idx]) return MK_HORIZ_DECK_CACHE[idx];
  const vImg = mkForgeImg(`wall_vert_${idx}`);
  if (!vImg) return null;
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 22;
  const ictx = c.getContext('2d');
  ictx.imageSmoothingEnabled = false;
  ictx.translate(0, 22);
  ictx.rotate(-Math.PI / 2);
  ictx.drawImage(vImg, 5, 0, 22, 32, 0, 0, 22, 32);
  MK_HORIZ_DECK_CACHE[idx] = c;
  return c;
}

function drawMarketParapetDeck(ctx, left, top, w, h, gx, gy) {
  if (h <= 12) {
    const hStrip = getMarketHorizDeckStrip(gx);
    if (hStrip) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(hStrip, 0, 6, Math.min(32, w), h, left, top, Math.min(32, w), h);
      return true;
    }
  } else {
    const vImg = mkForgeImg(`wall_vert_${((gy % 3) + 3) % 3}`);
    if (vImg) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(vImg, 5, 0, 22, Math.min(32, h), left, top, 22, Math.min(32, h));
      if (w > 22) ctx.drawImage(vImg, 5, 0, Math.min(22, w - 22), Math.min(32, h), left + 22, top, Math.min(22, w - 22), Math.min(32, h));
      return true;
    }
  }
  return false;
}

function drawMarketWallFront(ctx, gx, gy, lx, ly, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  const openN = !edges || edges.openN !== false;
  const openW = Boolean(edges && edges.openW);
  const openE = Boolean(edges && edges.openE);

  // Top 10px: SSRB Charcoal-Slate Bazaar Parapet Deck (6.3 90-deg seamless roof cap + biscuit-cream coping)
  if (!drawMarketParapetDeck(ctx, left, top, 32, 10, gx, gy)) {
    p('#352c33', 0, 0, 32, 10);
    p('#4e484d', 0, 1, 32, 8);
    for (let rx = 0; rx < 32; rx += 8) {
      p('#5f5554', rx + 1, 2, 6, 6);
      p('#262126', rx, 2, 1, 7);
    }
  }
  if (openN) {
    p('#1c1419', 0, 0, 32, 1);
    p('#fbe4be', 0, 1, 32, 2);
    p('#dcc09b', 0, 2, 32, 1);
    p('#bd3d40', 0, 3, 32, 1);
    for (let j = 8; j < 32; j += 8) p('#8c7b6a', j, 1, 1, 2);
  }
  if (openW) { p('#1c1419', 0, 0, 1, 10); p('#fbe4be', 1, 0, 2, 10); p('#bd3d40', 3, 0, 1, 10); }
  if (openE) { p('#bd3d40', 28, 0, 1, 10); p('#fbe4be', 29, 0, 2, 10); p('#1c1419', 31, 0, 1, 10); }

  // Bottom 22px (y=10..31): Astra 6.3 Seamless NePoLaBo Carnival Stone Wall (wall_face_0..2)
  const faceImg = mkForgeImg(`wall_face_${((lx % 3) + 3) % 3}`);
  if (faceImg) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(faceImg, left, top + 10);
    if (openW) p('#141014', 0, 10, 1, 22);
    if (openE) p('#141014', 31, 10, 1, 22);
    return;
  }

  // Code fallback (?art=code)
  const r = mkRng(mkHash(gx, gy, 577));
  p('#1c1419', 0, 10, 32, 1);
  for (let sx = 0; sx < 32; sx += 8) {
    const isRed = ((sx / 8) & 1) === 0;
    p(isRed ? '#bd3d40' : '#e8cea8', sx, 11, 8, 2);
    p(isRed ? '#d95759' : '#fbe4be', sx, 11, 8, 1);
    p(isRed ? '#8c2e37' : '#a5907e', sx, 13, 8, 1);
  }
  const blocks = ['#dcc09b', '#e8cea8', '#ccb08d', '#e0c59f'];
  const hiBlk = ['#f2dbb6', '#fbe4be', '#e6cca7', '#f5dfb9'];
  p('#736c62', 0, 14, 32, 12);
  const courses = [
    { y: 14, h: 5, w: 16, off: 0 },
    { y: 20, h: 5, w: 16, off: 8 },
  ];
  for (let ci = 0; ci < courses.length; ci++) {
    const { y, h, w: bw, off } = courses[ci];
    for (let bx = -off; bx < 32; bx += bw) {
      const sx = Math.max(0, bx);
      const ex = Math.min(32, bx + bw - 1);
      if (ex <= sx) continue;
      const bi = mkHash(gx * 7 + bx, gy * 5 + ci, 733) & 3;
      p(blocks[bi], sx, y, ex - sx, h);
      p(hiBlk[bi], sx, y, ex - sx, 1);
      p('#a5907e', sx, y + h - 1, ex - sx, 1);
    }
  }
  for (let m = 0; m < 3; m++) {
    p(r() < 0.5 ? '#f5dfb9' : '#b59d82', 2 + Math.floor(r() * 28), 15 + Math.floor(r() * 9), 2, 1);
  }
  p('#262126', 0, 26, 32, 5);
  for (let sx = 0; sx < 32; sx += 16) {
    p('#4e484d', sx, 27, 15, 3);
    p('#6b6366', sx, 27, 15, 1);
    p('#352c33', sx, 29, 15, 1);
    p('#1c1419', sx + 15, 27, 1, 3);
  }
  p('#141014', 0, 31, 32, 1);
  if (openW) p('#141014', 0, 10, 1, 22);
  if (openE) p('#141014', 31, 10, 1, 22);
}

function drawMarketWallRoofBitmask(ctx, gx, gy, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, ww, hh) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, ww, hh); };
  const { openN, openS, openW, openE, diagNW, diagNE, diagSW, diagSE } = edges;
  const vImg = mkForgeImg(`wall_vert_${((gy % 3) + 3) % 3}`);

  // Direct 1-tile vertical bazaar parapet wall: draw full seamless 6.3 wall_vert_0..2!
  if (!openN && !openS && openW && openE && vImg) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(vImg, left, top);
    return;
  }

  // Thick corners / L-junctions: sculpted 6.3 charcoal-slate parapet deck + cream coping & crimson accent
  if (!drawMarketParapetDeck(ctx, left, top, 32, 32, gx, gy)) {
    const r = mkRng(mkHash(gx, gy, 827));
    p('#352c33', 0, 0, 32, 32);
    p('#473a3c', 2, 2, 28, 28);
    for (let sy = 4; sy < 28; sy += 12) {
      p('#262126', 2, sy, 28, 1);
      p('#5f5554', 2, sy + 1, 28, 1);
    }
    for (let sx = 8; sx < 28; sx += 12) p('#262126', sx, 2, 1, 28);
    for (let m = 0; m < 4; m++) {
      p(r() < 0.5 ? '#6b605f' : '#2e262c', 4 + Math.floor(r() * 24), 4 + Math.floor(r() * 24), 2, 1);
    }
  }

  if (openN) {
    p('#1c1419', 0, 0, 32, 1); p('#fbe4be', 0, 1, 32, 2); p('#dcc09b', 0, 2, 32, 1); p('#bd3d40', 0, 3, 32, 1);
    for (let j = 8; j < 32; j += 8) p('#8c7b6a', j, 1, 1, 2);
  }
  if (openS) {
    p('#bd3d40', 0, 28, 32, 1); p('#fbe4be', 0, 29, 32, 2); p('#dcc09b', 0, 30, 32, 1); p('#1c1419', 0, 31, 32, 1);
    for (let j = 8; j < 32; j += 8) p('#8c7b6a', j, 29, 1, 2);
  }
  if (openW) {
    p('#1c1419', 0, 0, 1, 32); p('#fbe4be', 1, 0, 2, 32); p('#bd3d40', 3, 0, 1, 32);
    for (let j = 8; j < 32; j += 8) p('#8c7b6a', 1, j, 2, 1);
  }
  if (openE) {
    p('#bd3d40', 28, 0, 1, 32); p('#fbe4be', 29, 0, 2, 32); p('#1c1419', 31, 0, 1, 32);
    for (let j = 8; j < 32; j += 8) p('#8c7b6a', 29, j, 2, 1);
  }
  if (!openN && !openW && diagNW) { p('#fbe4be', 0, 0, 3, 3); p('#1c1419', 0, 0, 1, 1); }
  if (!openN && !openE && diagNE) { p('#fbe4be', 29, 0, 3, 3); p('#1c1419', 31, 0, 1, 1); }
  if (!openS && !openW && diagSW) { p('#fbe4be', 0, 29, 3, 3); p('#1c1419', 0, 31, 1, 1); }
  if (!openS && !openE && diagSE) { p('#fbe4be', 29, 29, 3, 3); p('#1c1419', 31, 31, 1, 1); }
}

// =========================================================================
// 3. HERO 3-TILE NEPOLABO MART CARNIVAL ENTRANCE ARCH (114x97 pure 1x)
//    Pixel-Locked Closed/Open Pair (outerDiffs=0, centerA(open)=0, ZERO fake JS doors!)
// =========================================================================
function drawMarketEntranceArch(ctx, doorGx, doorGy, open) {
  const left = (doorGx - 1) * 32; // lx=6
  const top = doorGy * 32;        // ly=14
  const img = mkForgeImg(open ? 'mart_entrance_arch_open' : 'mart_entrance_arch');
  if (img) {
    const dx = Math.round(left + (96 - img.naturalWidth) / 2); // left - 9 (x=183)
    const dy = Math.round(top + 32 - img.naturalHeight);       // top - 65
    const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(dx + x, dy + y, w, h); };

    // Seamless mottled sunny-cream bazaar promenade stone threshold matching getMarketBazaarOverlayCanvas()!
    for (let y = 65; y < 97; y++) {
      const localY = 448 + (dy + y - top);
      for (let x = 23; x < 91; x++) {
        const localX = 183 + x;
        const h = mkHash(localX >> 1, localY >> 1, 223);
        p(['#dfd3bc', '#d8ccb5', '#e4d8c1', '#d2c5ae'][h & 3], x, y, 1, 1);
      }
      if ((localY - 232) % 12 === 0) {
        p('#b0a18c', 23, y, 68, 1);
      } else if ((localY - 232) % 12 === 1) {
        p('#ece1cc', 23, y, 68, 1);
      }
      const seg = ((localY >> 4) & 1) ? '#e8c47a' : '#d68c65';
      p(seg, 20, y, 3, 1);
      p(seg, 91, y, 3, 1);
    }

    ctx.drawImage(img, dx, dy);

    // Subtle 16-bit Bayer warm lantern glow halos centered pixel-exact on left (26,44) & right (84,44) hanging globe lanterns
    drawMarketWarmGlow(ctx, dx + 26, dy + 44, 14, 'rgba(255, 232, 150, 0.28)', 'rgba(255, 200, 95, 0.09)');
    drawMarketWarmGlow(ctx, dx + 84, dy + 44, 14, 'rgba(255, 232, 150, 0.28)', 'rgba(255, 200, 95, 0.09)');
    return;
  }

  // Minimal clean code fallback (?art=code)
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  p('#bd3d40', 6, -12, 84, 16);
  p('#dfd3bc', 14, 4, 68, 28);
  if (!open) p('#8f5c38', 16, 10, 64, 18);
}

// =========================================================================
// 4. ALL 14 PURE-1X NEPOLABO MART LANDMARK, MASCOT & MERCH PROPS
//    (Pixel-Measured 2-Tier Multi-Segment Grounded Contact Shadows!)
// =========================================================================
function drawMarketFootShadows(ctx, dx, baseY, segments) {
  ctx.save();
  for (const [s0, s1] of segments) {
    const sw = Math.max(2, s1 - s0 + 1);
    const sx = Math.round(dx + s0);
    ctx.fillStyle = 'rgba(18, 16, 20, 0.20)';
    ctx.fillRect(sx - 1, baseY - 1, sw + 2, 4);
    ctx.fillStyle = 'rgba(14, 12, 16, 0.36)';
    ctx.fillRect(sx, baseY, sw, 2);
  }
  ctx.restore();
}

function drawMarketProp(ctx, kind, gx, gy, span = 1, dxExtra = 0) {
  const ox = gx * 32;
  const oy = gy * 32;
  const wPx = span * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(ox + x, oy + y, w, h); };

  const MAP = {
    'ssrb-dome-shop':        { key: 'ssrb_dome_shop',        baseOff: 31, dxOff: 0,  foot: [[3, 126]],            domeGlow: true },
    'zahouin-paw-statue':    { key: 'zahouin_paw_statue',    baseOff: 30, dxOff: -2, foot: [[2, 31]] },
    'nekko-white':           { key: 'nekko_white',           baseOff: 30, dxOff: -6, foot: [[10, 32]],            cyanGlow: true },
    'nekko-orange':          { key: 'nekko_orange',          baseOff: 30, dxOff: 6,  foot: [[12, 18], [23, 29]],  yellowGlow: true },
    'penlight-happi-rack':   { key: 'penlight_happi_rack',   baseOff: 30, dxOff: 0,  foot: [[0, 62]],             rainbowGlow: true },
    'nene-beetle-shelf':     { key: 'nene_beetle_shelf',     baseOff: 30, dxOff: 0,  foot: [[0, 64]] },
    'lamy-sake-chiller':     { key: 'lamy_sake_chiller',     baseOff: 30, dxOff: 0,  foot: [[3, 59]],             iceGlow: true },
    'botan-ramen-stand':     { key: 'botan_ramen_stand',     baseOff: 30, dxOff: 0,  foot: [[3, 59], [62, 73]] },
    'polka-popcorn-cart':    { key: 'polka_popcorn_cart',    baseOff: 30, dxOff: -4, foot: [[4, 16], [38, 50]] },
    'wooden-sword-barrel':   { key: 'wooden_sword_barrel',   baseOff: 29, dxOff: 4,  foot: [[2, 23]] },
    'mart-checkout-counter': { key: 'mart_checkout_counter', baseOff: 30, dxOff: 0,  foot: [[0, 8], [54, 62]] },
    'crown-banner-lamp':     { key: 'crown_banner_lamp',     baseOff: 30, dxOff: 2,  foot: [[1, 12]],             lampGlow: true },
    'mart-park-bench':       { key: 'mart_park_bench',       baseOff: 29, dxOff: 0,  foot: [[2, 12], [57, 67]] },
    'mart-park-tree':        { key: 'mart_park_tree',        baseOff: 30, dxOff: 0,  foot: [[13, 55]] },
  };

  const spec = MAP[kind];
  if (!spec) return;
  const img = mkForgeImg(spec.key);
  if (img) {
    const dx = Math.round(ox + (wPx - img.naturalWidth) / 2) + (spec.dxOff || 0) + dxExtra;
    const dy = Math.round(oy + spec.baseOff - img.naturalHeight);
    const shCx = ox + wPx / 2 + (spec.dxOff || 0) + dxExtra;

    if (spec.foot) {
      drawMarketFootShadows(ctx, dx, oy + spec.baseOff, spec.foot);
    }
    if (spec.domeGlow) {
      drawMarketWarmGlow(ctx, shCx, dy + 76, 44, 'rgba(255, 232, 165, 0.22)', 'rgba(255, 204, 120, 0.07)');
    }
    if (spec.lampGlow) {
      drawMarketWarmGlow(ctx, dx + 6, dy + 10, 22, 'rgba(255, 238, 170, 0.32)', 'rgba(255, 210, 110, 0.10)');
    }
    if (spec.iceGlow) {
      drawMarketWarmGlow(ctx, shCx, dy + 46, 28, 'rgba(135, 218, 255, 0.22)', 'rgba(95, 185, 255, 0.06)');
    }
    if (spec.rainbowGlow) {
      drawMarketWarmGlow(ctx, shCx, dy + 24, 28, 'rgba(255, 232, 150, 0.18)', 'rgba(155, 225, 255, 0.06)');
    }
    if (spec.cyanGlow) {
      drawMarketWarmGlow(ctx, dx + 8, dy + 24, 12, 'rgba(120, 235, 255, 0.24)', 'rgba(90, 210, 255, 0.06)');
      drawMarketWarmGlow(ctx, dx + 34, dy + 22, 12, 'rgba(120, 235, 255, 0.24)', 'rgba(90, 210, 255, 0.06)');
    }
    if (spec.yellowGlow) {
      drawMarketWarmGlow(ctx, dx + 4, dy + 19, 12, 'rgba(255, 236, 115, 0.24)', 'rgba(255, 210, 80, 0.06)');
      drawMarketWarmGlow(ctx, dx + 37, dy + 18, 12, 'rgba(255, 236, 115, 0.24)', 'rgba(255, 210, 80, 0.06)');
    }

    ctx.drawImage(img, dx, dy);
    return;
  }

  // Minimal clean code fallback (?art=code)
  p('#4e484d', 2, 4, wPx - 4, 24);
  p('#e8cea8', 6, 8, wPx - 12, 16);
}

// =========================================================================
// 5. FULL 5기생 네포라보 마트 FACILITY RENDERER (Asymmetric Grand 20x15)
// =========================================================================
function drawNepolaboMartFacility(ctx, market, doorsOpen = false) {
  const { x: mx, y: my, w, h, shape, props, entrance } = market;
  const cellAt = (lx, ly) => (lx < 0 || ly < 0 || lx >= w || ly >= h) ? '.' : shape[ly][lx];
  const isW = (lx, ly) => cellAt(lx, ly) === 'W';

  // PASS 1: West-Center Park Garden Lawn (lx <= 11) + East Retail Goods Arcade Checkered Stone Paving (lx >= 12)
  for (let ly = 0; ly < h; ly++) {
    for (let lx = 0; lx < w; lx++) {
      const ch = cellAt(lx, ly);
      if (ch !== 'G' && ch !== 'D') continue;
      if (lx >= 12) drawMarketArcadeTile(ctx, mx + lx, my + ly);
      else drawMarketGrassTile(ctx, mx + lx, my + ly);
    }
  }

  // PASS 2: Cached Sunny Bazaar Promenade, Circular Red-Gold Carnival Stage Deck & Cute Brown Paw Stepping Stones
  ctx.drawImage(getMarketBazaarOverlayCanvas(), mx * 32, my * 32);

  // PASS 2B: Soft Dynamic Drop Shadows from adjacent bazaar walls onto floor
  for (let ly = 0; ly < h; ly++) {
    for (let lx = 0; lx < w; lx++) {
      if (cellAt(lx, ly) !== 'G') continue;
      const left = (mx + lx) * 32;
      const top = (my + ly) * 32;
      if (isW(lx, ly - 1)) {
        ctx.fillStyle = 'rgba(18, 16, 20, 0.28)';
        ctx.fillRect(left, top, 32, 4);
        ctx.fillStyle = 'rgba(18, 16, 20, 0.12)';
        ctx.fillRect(left, top + 4, 32, 3);
      }
      if (isW(lx - 1, ly)) {
        ctx.fillStyle = 'rgba(18, 16, 20, 0.18)';
        ctx.fillRect(left, top, 3, 32);
      }
      if (isW(lx + 1, ly)) {
        ctx.fillStyle = 'rgba(18, 16, 20, 0.18)';
        ctx.fillRect(left + 29, top, 3, 32);
      }
    }
  }

  // PASS 3: 8-Direction Auto-Bitmask NePoLaBo Carnival Bazaar Stone & Charcoal Walls
  for (let ly = 0; ly < h; ly++) {
    for (let lx = 0; lx < w; lx++) {
      if (!isW(lx, ly)) continue;
      const gx = mx + lx;
      const gy = my + ly;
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
        drawMarketWallFront(ctx, gx, gy, lx, ly, edges);
      } else {
        drawMarketWallRoofBitmask(ctx, gx, gy, edges);
      }
    }
  }

  // PASS 4: Y-Sorted SSRB Dome Shop, Gen 5 Mascots, Member Merch Displays & Hero 3-Tile Carnival Entrance Arch
  const renderQueue = [];
  for (const prop of props) {
    let dxExtra = 0;
    const lx = prop.x - mx;
    if (prop.kind === 'mart-park-tree') dxExtra = (lx > 10) ? 6 : 6;
    if (prop.kind === 'wooden-sword-barrel') dxExtra = (lx > 10) ? 0 : 2;
    if (prop.kind === 'mart-park-bench') dxExtra = 4;
    renderQueue.push({ sortY: prop.y, order: 1, draw: () => drawMarketProp(ctx, prop.kind, prop.x, prop.y, prop.span, dxExtra) });
  }
  renderQueue.push({
    sortY: entrance.y,
    order: 2,
    draw: () => drawMarketEntranceArch(ctx, entrance.x, entrance.y, doorsOpen),
  });

  renderQueue.sort((a, b) => (a.sortY - b.sortY) || (a.order - b.order));
  for (const item of renderQueue) item.draw();
}
