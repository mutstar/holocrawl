// Gen 4 Wheel of KISEKI (4기생 기적의 바퀴 · HOLOLIVE GEN 4) — Authentic hololive DREAMS 16-Bit Renderer
// Faithfully rebuilt on gpt-6.3-astra from official hololive DREAMS (Harmony Garden) Wheel of KISEKI screenshots:
// - 21 untouched pure-1x gpt-6.3-astra 16-bit sprites (<=32 colors, 0 semi, 0 fringe, zero non-integer scaling)
// - Seamless 6.3 Neoclassical Cream-Marble & Mint-Teal Walls (wall_face_0..2 32x22, wall_vert_0..2 32x32)
// - Pixel-Locked Closed/Open 3-Tile "Wheel of KISEKI" Wrought-Iron Arch Pair (kiseki_gate_arch / _open, 101x96, outerDiffs=0)
// - Towering 125x109 pure-1x Wheel of KISEKI Ferris Wheel with all 4 Gen 4 mascots (Luknight, Upao, Bibi, Watamate) & 6 themed gondolas
// - Pixel-measured multi-segment contact shadows + 16-bit Bayer lighting (HoloPixelLight)

const WH_USE_FORGE = !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('art') === 'code');

const WH_ASSET_BASE = (() => {
  if (typeof document !== 'undefined' && document.currentScript && document.currentScript.src) {
    return new URL('./assets/forge/', document.currentScript.src).href;
  }
  return './assets/forge/';
})();

const WH_FORGE_FILES = {
  wall_face_0: 'wall_face_0.png',
  wall_face_1: 'wall_face_1.png',
  wall_face_2: 'wall_face_2.png',
  wall_vert_0: 'wall_vert_0.png',
  wall_vert_1: 'wall_vert_1.png',
  wall_vert_2: 'wall_vert_2.png',
  wheel_monument: 'wheel_monument.png',
  kiseki_gate_arch: 'kiseki_gate_arch.png',
  kiseki_gate_arch_open: 'kiseki_gate_arch_open.png',
  ticket_kiosk: 'ticket_kiosk.png',
  luna_gondola_display: 'luna_gondola_display.png',
  deck_railing_seg: 'deck_railing_seg.png',
  mascot_photo_board: 'mascot_photo_board.png',
  park_lantern_tree: 'park_lantern_tree.png',
  tulip_flowerbed: 'tulip_flowerbed.png',
  control_console: 'control_console.png',
  boarding_turnstile: 'boarding_turnstile.png',
  plaza_bench: 'plaza_bench.png',
  plaza_lamp: 'plaza_lamp.png',
  balloon_cart: 'balloon_cart.png',
  gondola_sign_post: 'gondola_sign_post.png',
};

const WH_SPRITES = {};
const WH_READY_CBS = [];
let whAssetsReady = !WH_USE_FORGE;
const whDebugState = {
  useForge: WH_USE_FORGE,
  total: Object.keys(WH_FORGE_FILES).length,
  loaded: 0,
  failed: [],
  sprites: WH_SPRITES,
};
if (typeof window !== 'undefined') window._WH_DEBUG = whDebugState;

function whFlushReady() {
  if (whAssetsReady) return;
  whAssetsReady = true;
  while (WH_READY_CBS.length) {
    const cb = WH_READY_CBS.shift();
    try { cb(); } catch (err) { console.error(err); }
  }
}

function whenWheelAssetsReady(cb) {
  if (whAssetsReady) cb();
  else WH_READY_CBS.push(cb);
}

if (WH_USE_FORGE && typeof Image !== 'undefined') {
  const entries = Object.entries(WH_FORGE_FILES);
  let settled = 0;
  const onOne = () => {
    settled++;
    if (settled >= entries.length) whFlushReady();
  };
  for (const [key, file] of entries) {
    const img = new Image();
    img.onload = () => {
      WH_SPRITES[key] = img;
      whDebugState.loaded++;
      onOne();
    };
    img.onerror = () => {
      whDebugState.failed.push(key);
      onOne();
    };
    img.src = WH_ASSET_BASE + file + '?v=3';
  }
}

function whForgeImg(key) {
  if (!WH_USE_FORGE) return null;
  const img = WH_SPRITES[key];
  return img && img.complete && img.naturalWidth > 0 ? img : null;
}

function whHash(x, y, salt = 0) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(salt | 0, 2246822519)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function whRng(seedInt) {
  let s = (seedInt >>> 0) || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawWheelShadowEllipse(ctx, cx, cy, rx, ry, alpha = 0.25) {
  ctx.save();
  ctx.fillStyle = `rgba(24, 28, 36, ${alpha})`;
  for (let dy = -ry; dy <= ry; dy++) {
    const t = 1 - (dy * dy) / (ry * ry + 0.01);
    if (t < 0) continue;
    const dx = Math.round(Math.sqrt(t) * rx);
    ctx.fillRect(Math.round(cx - dx), Math.round(cy + dy), dx * 2 + 1, 1);
  }
  ctx.restore();
}

function drawWheelWarmGlow(ctx, cx, cy, radius, innerCol, midCol) {
  if (typeof HoloPixelLight !== 'undefined') {
    HoloPixelLight.drawGlow(ctx, cx, cy, radius, radius, [innerCol, midCol]);
    return;
  }
  ctx.save();
  const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, radius);
  g.addColorStop(0, innerCol);
  g.addColorStop(0.55, midCol);
  g.addColorStop(1, 'rgba(255, 232, 160, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(Math.floor(cx - radius), Math.floor(cy - radius), Math.ceil(radius * 2), Math.ceil(radius * 2));
  ctx.restore();
}

// =========================================================================
// 1. 16-BIT HARMONY GARDEN PROMENADE STONE DECK FLOOR + INLAID PEACH BORDER
//    + CENTRAL STAR-COMPASS BOARDING MEDALLION + WHITE MARBLE ENTRY WALKWAY
// =========================================================================
const WHEEL_TILE_CACHE = [];
function getWheelFloorVariant(variantIdx) {
  if (WHEEL_TILE_CACHE[variantIdx]) return WHEEL_TILE_CACHE[variantIdx];
  const r = whRng(whHash(variantIdx, 23, 811));
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const p = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

  // Warm sandy-cream Harmony Garden terrace stone slabs (from official-park02 & official-park10!)
  const tones = ['#c9bfa9', '#c2b8a3', '#cfc5b0', '#bdb39e'];
  p('#9e9583', 0, 0, 32, 32); // soft limestone grout
  const splitY = (variantIdx & 1) ? 16 : 15;
  const splitX1 = 14 + (variantIdx & 3);
  const splitX2 = 17 - ((variantIdx >> 1) & 3);
  const slabs = [
    [0, 0, splitX1, splitY],
    [splitX1 + 1, 0, 31 - splitX1, splitY],
    [0, splitY + 1, splitX2, 31 - splitY],
    [splitX2 + 1, splitY + 1, 31 - splitX2, 31 - splitY],
  ];
  for (let i = 0; i < slabs.length; i++) {
    const [sx, sy, sw, sh] = slabs[i];
    const base = tones[(variantIdx + i) & 3];
    p(base, sx, sy, sw, sh);
    p('#dbd2be', sx, sy, sw, 1);
    p('#afa591', sx, sy + sh - 1, sw, 1);
  }
  // Subtle natural sandstone grain flecks
  for (let i = 0; i < 14; i++) {
    const gx = 1 + Math.floor(r() * 30);
    const gy = 1 + Math.floor(r() * 30);
    p(r() < 0.5 ? '#d8cfbc' : '#afa693', gx, gy, r() < 0.4 ? 2 : 1, 1);
  }

  WHEEL_TILE_CACHE[variantIdx] = c;
  return c;
}

function drawWheelFloorTile(ctx, gx, gy) {
  const v = whHash(gx, gy, 131) & 15;
  ctx.drawImage(getWheelFloorVariant(v), gx * 32, gy * 32);
}

let cachedPlazaOverlay = null;
function getWheelPlazaOverlayCanvas() {
  if (cachedPlazaOverlay) return cachedPlazaOverlay;
  const W = 19 * 32; // 608
  const H = 15 * 32; // 480
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const p = (col, x, y, w = 1, h = 1) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

  // 1. Grand Soft Peach-Terracotta Inlaid Promenade Frame around the Central 19x15 Festival Plaza (from official-park10.png!)
  //    Center cx=304 (lx=9.5), cy=224 (ly=7.0)
  const peach = ['#c88e77', '#c18770', '#cf957e', '#ba816a'];
  const cx = 304;
  const cy = 224;
  const rx0 = 152;
  const ry0 = 76;
  for (let y = 96; y < 356; y++) {
    for (let x = 96; x < 512; x++) {
      const dx = Math.max(0, Math.abs(x - cx) - rx0);
      const dy = Math.max(0, Math.abs(y - cy) - ry0);
      const d = Math.hypot(dx, dy);
      const h = whHash(x >> 1, y >> 1, 311);

      if (d >= 30 && d <= 44) {
        if (d < 31.2 || d > 42.8) {
          p('#8c7f6f', x, y);
        } else if (d >= 36.3 && d <= 37.7) {
          p('#52998b', x, y); // signature mint-teal inlaid accent pinstripe!
        } else {
          p(peach[h & 3], x, y);
        }
      }
    }
  }

  // 2. Grand Inlaid Radial Star-Compass Boarding Deck Medallion right beneath & in front of the Giant Ferris Wheel (cx=304, cy=194)
  for (let y = 136; y <= 252; y++) {
    for (let x = 212; x <= 396; x++) {
      const ex = (x - 304) / 86;
      const ey = (y - 194) / 52;
      const r = Math.hypot(ex, ey);
      const h = whHash(x, y, 419);
      if (r <= 1.0) {
        if (r > 0.95) {
          p('#8c7f6f', x, y);
        } else if (r > 0.87) {
          p((h & 1) ? '#5ea697' : '#52998b', x, y); // mint-teal outer medallion ring
        } else if (r > 0.81) {
          p('#e6dcc6', x, y); // cream marble inlay
        } else if (r > 0.36) {
          const ang = Math.atan2(ey, ex);
          const sec = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 16);
          p((sec & 1) ? '#d6ccb8' : '#c6d1d6', x, y);
        } else if (r > 0.29) {
          p('#d9b86c', x, y); // golden star ring
        } else {
          const st = Math.abs(ex) + Math.abs(ey);
          p(st < 0.21 ? '#f0d88b' : '#74a8c7', x, y);
        }
      }
    }
  }

  // 3. Grand Cream-White Marble Entrance Promenade Walkway connecting "Wheel of KISEKI" Steps (lx=9, ly=10..14)
  {
    const wx0 = 9 * 32 - 14; // 274 (60px wide aligning pixel-exact with kiseki_gate_arch.png marble stairs!)
    const ww = 60;
    for (let y = 330; y < 480; y++) {
      for (let x = wx0; x < wx0 + ww; x++) {
        const h = whHash(x, y, 509);
        const col = ['#dfd7c5', '#d8cfbd', '#e6decb', '#d1c8b6'][h & 3];
        p(col, x, y);
      }
    }
    p('#425958', wx0 - 4, 330, 1, 150);
    p('#4ca190', wx0 - 3, 330, 2, 150);
    p('#ece4d3', wx0 - 1, 330, 1, 150);
    p('#ece4d3', wx0 + ww, 330, 1, 150);
    p('#4ca190', wx0 + ww + 1, 330, 2, 150);
    p('#425958', wx0 + ww + 3, 330, 1, 150);
    for (let sy = 338; sy < 480; sy += 12) {
      p('#a89e8c', wx0, sy, ww, 1);
      p('#ede6d5', wx0, sy + 1, ww, 1);
      const off = ((sy / 12) & 1) ? 14 : 28;
      p('#a89e8c', wx0 + off, sy, 1, 12);
      p('#a89e8c', wx0 + ww - off, sy, 1, 12);
    }
  }

  cachedPlazaOverlay = c;
  return c;
}

// =========================================================================
// 2. 16-BIT NEOCLASSICAL CREAM-MARBLE & MINT-TEAL TRIM TERRACE WALLS
//    (Astra 6.3 Seamless wall_face_0..2 & wall_vert_0..2 + Code Fallback)
// =========================================================================
const WH_HORIZ_DECK_CACHE = [];
function getWheelHorizDeckStrip(variantIdx) {
  const idx = ((variantIdx % 3) + 3) % 3;
  if (WH_HORIZ_DECK_CACHE[idx]) return WH_HORIZ_DECK_CACHE[idx];
  const vImg = whForgeImg(`wall_vert_${idx}`);
  if (!vImg) return null;
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 22;
  const ictx = c.getContext('2d');
  ictx.imageSmoothingEnabled = false;
  ictx.translate(0, 22);
  ictx.rotate(-Math.PI / 2);
  ictx.drawImage(vImg, 5, 0, 22, 32, 0, 0, 22, 32);
  WH_HORIZ_DECK_CACHE[idx] = c;
  return c;
}

function drawWheelTerraceDeck(ctx, left, top, w, h, gx, gy) {
  if (h <= 12) {
    const hStrip = getWheelHorizDeckStrip(gx);
    if (hStrip) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(hStrip, 0, 6, Math.min(32, w), h, left, top, Math.min(32, w), h);
      return true;
    }
  } else {
    const vImg = whForgeImg(`wall_vert_${((gy % 3) + 3) % 3}`);
    if (vImg) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(vImg, 5, 0, 22, Math.min(32, h), left, top, 22, Math.min(32, h));
      if (w > 22) ctx.drawImage(vImg, 5, 0, Math.min(22, w - 22), Math.min(32, h), left + 22, top, Math.min(22, w - 22), Math.min(32, h));
      return true;
    }
  }
  return false;
}

function drawWheelWallFront(ctx, gx, gy, lx, ly, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  const openN = !edges || edges.openN !== false;
  const openW = Boolean(edges && edges.openW);
  const openE = Boolean(edges && edges.openE);

  // Top 10px: Neoclassical Slate-Teal Terrace Cap + Segmented Cream-Ivory Marble Coping
  if (!drawWheelTerraceDeck(ctx, left, top, 32, 10, gx, gy)) {
    p('#2d3f44', 0, 0, 32, 10);
    p('#3b5156', 0, 1, 32, 8);
    for (let rx = 0; rx < 32; rx += 8) {
      p('#486266', rx + 1, 2, 6, 6);
      p('#243338', rx, 2, 1, 7);
    }
  }
  if (openN) {
    p('#1b2328', 0, 0, 32, 1);
    p('#f5ead0', 0, 1, 32, 2);
    p('#cdc3ab', 0, 2, 32, 1);
    p('#438d81', 0, 3, 32, 1);
    for (let j = 8; j < 32; j += 8) p('#918d80', j, 1, 1, 2);
  }
  if (openW) {
    p('#1b2328', 0, 0, 1, 10); p('#f5ead0', 1, 0, 2, 10); p('#438d81', 3, 0, 1, 10);
  }
  if (openE) {
    p('#438d81', 28, 0, 1, 10); p('#f5ead0', 29, 0, 2, 10); p('#1b2328', 31, 0, 1, 10);
  }

  // Bottom 22px (y=10..31): Astra 6.3 Seamless Cream-Marble & Mint-Teal Terrace Wall (wall_face_0..2)
  const faceImg = whForgeImg(`wall_face_${((lx % 3) + 3) % 3}`);
  if (faceImg) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(faceImg, left, top + 10);
    if (openW) p('#12181c', 0, 10, 1, 22);
    if (openE) p('#12181c', 31, 10, 1, 22);
    return;
  }

  // Code fallback (?art=code)
  const r = whRng(whHash(gx, gy, 613));
  p('#1b2328', 0, 10, 32, 1);
  p('#60afa0', 0, 11, 32, 1);
  p('#438d81', 0, 12, 32, 2);
  p('#1d6a64', 0, 14, 32, 1);
  for (let d = 4; d < 32; d += 8) p('#267c73', d, 12, 1, 2);

  const blocks = ['#cdc3ab', '#d6ccb4', '#bfb59e', '#ddd3bc'];
  const hiBlk = ['#ecdcbe', '#f2e5cb', '#dfd3b9', '#f5ead0'];
  p('#7c7669', 0, 15, 32, 11);
  const courses = [
    { y: 15, h: 5, w: 16, off: 0 },
    { y: 21, h: 4, w: 16, off: 8 },
  ];
  for (let ci = 0; ci < courses.length; ci++) {
    const { y, h, w: bw, off } = courses[ci];
    for (let bx = -off; bx < 32; bx += bw) {
      const sx = Math.max(0, bx);
      const ex = Math.min(32, bx + bw - 1);
      if (ex <= sx) continue;
      const bi = whHash(gx * 7 + bx, gy * 5 + ci, 733) & 3;
      p(blocks[bi], sx, y, ex - sx, h);
      p(hiBlk[bi], sx, y, ex - sx, 1);
      p('#9c9382', sx, y + h - 1, ex - sx, 1);
    }
  }
  for (let m = 0; m < 3; m++) {
    p(r() < 0.5 ? '#ece0c5' : '#a89f8d', 2 + Math.floor(r() * 28), 16 + Math.floor(r() * 8), 2, 1);
  }
  p('#1b2328', 0, 26, 32, 5);
  for (let sx = 0; sx < 32; sx += 16) {
    p('#3c4d52', sx, 27, 15, 3);
    p('#566b70', sx, 27, 15, 1);
    p('#283539', sx, 29, 15, 1);
    p('#161d21', sx + 15, 27, 1, 3);
  }
  p('#12181c', 0, 31, 32, 1);
  if (openW) p('#12181c', 0, 10, 1, 22);
  if (openE) p('#12181c', 31, 10, 1, 22);
}

function drawWheelWallRoofBitmask(ctx, gx, gy, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, ww, hh) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, ww, hh); };
  const { openN, openS, openW, openE, diagNW, diagNE, diagSW, diagSE } = edges;
  const vImg = whForgeImg(`wall_vert_${((gy % 3) + 3) % 3}`);

  // Direct 1-tile vertical neoclassical terrace wall segment: draw full seamless 6.3 wall_vert_0..2!
  if (!openN && !openS && openW && openE && vImg) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(vImg, left, top);
    return;
  }

  // Thick corners / L-junctions: sculpted 6.3 slate-teal parapet deck + cream coping on exposed edges
  if (!drawWheelTerraceDeck(ctx, left, top, 32, 32, gx, gy)) {
    const r = whRng(whHash(gx, gy, 823));
    p('#2d3f44', 0, 0, 32, 32);
    p('#3b5156', 2, 2, 28, 28);
    for (let sy = 4; sy < 28; sy += 12) {
      p('#243338', 2, sy, 28, 1);
      p('#4c676b', 2, sy + 1, 28, 1);
    }
    for (let sx = 8; sx < 28; sx += 12) p('#243338', sx, 2, 1, 28);
    for (let m = 0; m < 4; m++) {
      p(r() < 0.5 ? '#526e73' : '#26363b', 4 + Math.floor(r() * 24), 4 + Math.floor(r() * 24), 2, 1);
    }
  }

  if (openN) {
    p('#1b2328', 0, 0, 32, 1); p('#f5ead0', 0, 1, 32, 2); p('#cdc3ab', 0, 2, 32, 1); p('#438d81', 0, 3, 32, 1);
    for (let j = 8; j < 32; j += 8) p('#918d80', j, 1, 1, 2);
  }
  if (openS) {
    p('#438d81', 0, 28, 32, 1); p('#f5ead0', 0, 29, 32, 2); p('#cdc3ab', 0, 30, 32, 1); p('#1b2328', 0, 31, 32, 1);
    for (let j = 8; j < 32; j += 8) p('#918d80', j, 29, 1, 2);
  }
  if (openW) {
    p('#1b2328', 0, 0, 1, 32); p('#f5ead0', 1, 0, 2, 32); p('#438d81', 3, 0, 1, 32);
    for (let j = 8; j < 32; j += 8) p('#918d80', 1, j, 2, 1);
  }
  if (openE) {
    p('#438d81', 28, 0, 1, 32); p('#f5ead0', 29, 0, 2, 32); p('#1b2328', 31, 0, 1, 32);
    for (let j = 8; j < 32; j += 8) p('#918d80', 29, j, 2, 1);
  }
  if (!openN && !openW && diagNW) { p('#f5ead0', 0, 0, 3, 3); p('#1b2328', 0, 0, 1, 1); }
  if (!openN && !openE && diagNE) { p('#f5ead0', 29, 0, 3, 3); p('#1b2328', 31, 0, 1, 1); }
  if (!openS && !openW && diagSW) { p('#f5ead0', 0, 29, 3, 3); p('#1b2328', 0, 31, 1, 1); }
  if (!openS && !openE && diagSE) { p('#f5ead0', 29, 29, 3, 3); p('#1b2328', 31, 31, 1, 1); }
}

// =========================================================================
// 3. HERO 3-TILE "Wheel of KISEKI" WROUGHT-IRON ARCH GATE & WHITE MARBLE STEPS
//    (Pixel-Locked Closed/Open Pair: kiseki_gate_arch / _open, 101x96, outerDiffs=0!)
// =========================================================================
function drawWheelGateArch(ctx, doorGx, doorGy, open) {
  const left = (doorGx - 1) * 32; // lx=8
  const top = doorGy * 32;        // ly=14
  const img = whForgeImg(open ? 'kiseki_gate_arch_open' : 'kiseki_gate_arch') || whForgeImg('kiseki_gate_arch');
  if (img) {
    const dx = Math.round(left + (96 - img.naturalWidth) / 2); // left - 2
    const dy = Math.round(top + 32 - img.naturalHeight);       // top - 64
    ctx.drawImage(img, dx, dy);

    // 16-bit Bayer warm lantern glow under the two tiny emerald hanging arch lamps
    drawWheelWarmGlow(ctx, dx + 36, dy + 22, 13, 'rgba(255, 240, 170, 0.22)', 'rgba(255, 218, 120, 0.07)');
    drawWheelWarmGlow(ctx, dx + 65, dy + 22, 13, 'rgba(255, 240, 170, 0.22)', 'rgba(255, 218, 120, 0.07)');
    return;
  }

  // Minimal clean code fallback (?art=code)
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  p('#1d6a64', 8, -14, 80, 18);
  p('#dfd7c5', 16, 4, 64, 28);
  if (!open) p('#267c73', 18, 12, 60, 12);
}

// =========================================================================
// 4. ALL 13 PURE-1X WHEEL OF KISEKI LANDMARK & PLAZA PROPS
//    (Pixel-Measured 2-Tier Multi-Segment Grounded Contact Shadows!)
// =========================================================================
function drawWheelFootShadows(ctx, dx, baseY, segments, alpha = 0.30) {
  ctx.save();
  for (const [s0, s1] of segments) {
    const sw = Math.max(2, s1 - s0 + 1);
    const sx = Math.round(dx + s0);
    ctx.fillStyle = `rgba(22, 28, 34, ${(alpha * 0.55).toFixed(2)})`;
    ctx.fillRect(sx - 1, baseY - 1, sw + 2, 4);
    ctx.fillStyle = `rgba(18, 23, 28, ${alpha.toFixed(2)})`;
    ctx.fillRect(sx, baseY, sw, 2);
  }
  ctx.restore();
}

function drawWheelProp(ctx, kind, gx, gy, span = 1, dxExtra = 0) {
  const ox = gx * 32;
  const oy = gy * 32;
  const wPx = span * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(ox + x, oy + y, w, h); };

  const MAP = {
    'wheel-monument':       { key: 'wheel_monument',       baseOff: 31, dxOff: 0,  foot: [[20, 39], [54, 69], [83, 102]], wheelGlow: true },
    'ticket-kiosk':         { key: 'ticket_kiosk',         baseOff: 30, dxOff: 2,  foot: [[1, 59]] },
    'luna-gondola-display': { key: 'luna_gondola_display', baseOff: 30, dxOff: -2, foot: [[3, 40]] },
    'deck-railing-seg':     { key: 'deck_railing_seg',     baseOff: 29, dxOff: 0,  foot: [[0, 82]] },
    'mascot-photo-board':   { key: 'mascot_photo_board',   baseOff: 31, dxOff: 1,  foot: [[5, 17], [51, 63]] },
    'park-lantern-tree':    { key: 'park_lantern_tree',    baseOff: 30, dxOff: 0,  foot: [[18, 42]], treeGlow: true },
    'tulip-flowerbed':      { key: 'tulip_flowerbed',      baseOff: 30, dxOff: 0,  foot: [[0, 84]] },
    'control-console':      { key: 'control_console',      baseOff: 27, dxOff: -1, foot: [[1, 36]] },
    'boarding-turnstile':   { key: 'boarding_turnstile',   baseOff: 30, dxOff: 2,  foot: [[17, 38]] },
    'plaza-bench':          { key: 'plaza_bench',          baseOff: 28, dxOff: 0,  foot: [[1, 6], [48, 53]] },
    'plaza-lamp':           { key: 'plaza_lamp',           baseOff: 30, dxOff: 0,  foot: [[2, 16]], lampGlow: true },
    'balloon-cart':         { key: 'balloon_cart',         baseOff: 30, dxOff: 2,  foot: [[6, 19]] },
    'gondola-sign-post':    { key: 'gondola_sign_post',    baseOff: 30, dxOff: -3, foot: [[6, 30]] },
  };

  const spec = MAP[kind];
  if (!spec) return;
  const img = whForgeImg(spec.key);
  if (img) {
    const dx = Math.round(ox + (wPx - img.naturalWidth) / 2) + (spec.dxOff || 0) + dxExtra;
    const dy = Math.round(oy + spec.baseOff - img.naturalHeight);
    const shCx = ox + wPx / 2 + (spec.dxOff || 0) + dxExtra;

    if (spec.foot) {
      drawWheelFootShadows(ctx, dx, oy + spec.baseOff, spec.foot, kind === 'wheel-monument' ? 0.34 : 0.28);
    }
    if (spec.wheelGlow) {
      drawWheelWarmGlow(ctx, shCx, dy + 46, 50, 'rgba(180, 232, 255, 0.18)', 'rgba(255, 224, 150, 0.07)');
    }
    if (spec.lampGlow) {
      drawWheelWarmGlow(ctx, shCx, dy + 11, 22, 'rgba(255, 240, 175, 0.32)', 'rgba(255, 215, 115, 0.10)');
    }
    if (spec.treeGlow) {
      drawWheelWarmGlow(ctx, dx + 38, dy + 19, 10, 'rgba(255, 226, 130, 0.24)', 'rgba(255, 200, 90, 0.06)');
      drawWheelWarmGlow(ctx, dx + 14, dy + 28, 10, 'rgba(255, 226, 130, 0.24)', 'rgba(255, 200, 90, 0.06)');
      drawWheelWarmGlow(ctx, dx + 45, dy + 35, 10, 'rgba(255, 226, 130, 0.24)', 'rgba(255, 200, 90, 0.06)');
    }

    ctx.drawImage(img, dx, dy);
    return;
  }

  // Minimal clean code fallback (?art=code)
  p('#4ca190', 2, 4, wPx - 4, 24);
  p('#f5ead0', 6, 8, wPx - 12, 16);
}

// =========================================================================
// 5. FULL 4기생 기적의 바퀴 FACILITY RENDERER (Non-Rectangular 15x12 Plaza)
// =========================================================================
function drawWheelPlazaFacility(ctx, wheel, doorsOpen = false) {
  const { x: wx, y: wy, w, h, shape, props, entrance } = wheel;
  const cellAt = (lx, ly) => (lx < 0 || ly < 0 || lx >= w || ly >= h) ? '.' : shape[ly][lx];
  const isW = (lx, ly) => cellAt(lx, ly) === 'W';

  // PASS 1: Warm 16-Bit Sandy-Cream Harmony Garden Promenade Stone Flagstones
  for (let ly = 0; ly < h; ly++) {
    for (let lx = 0; lx < w; lx++) {
      const ch = cellAt(lx, ly);
      if (ch === 'P' || ch === 'D') drawWheelFloorTile(ctx, wx + lx, wy + ly);
    }
  }

  // PASS 2: Cached Peach-Terracotta Promenade Frame + Central Star-Compass Medallion + Marble Entry Walkway
  ctx.drawImage(getWheelPlazaOverlayCanvas(), wx * 32, wy * 32);

  // PASS 2B: Soft Dynamic Drop Shadows from adjacent neoclassical terrace walls onto plaza floor
  for (let ly = 0; ly < h; ly++) {
    for (let lx = 0; lx < w; lx++) {
      if (cellAt(lx, ly) !== 'P') continue;
      const left = (wx + lx) * 32;
      const top = (wy + ly) * 32;
      if (isW(lx, ly - 1)) {
        ctx.fillStyle = 'rgba(24, 30, 36, 0.26)';
        ctx.fillRect(left, top, 32, 4);
        ctx.fillStyle = 'rgba(24, 30, 36, 0.11)';
        ctx.fillRect(left, top + 4, 32, 3);
      }
      if (isW(lx - 1, ly)) {
        ctx.fillStyle = 'rgba(24, 30, 36, 0.16)';
        ctx.fillRect(left, top, 3, 32);
      }
      if (isW(lx + 1, ly)) {
        ctx.fillStyle = 'rgba(24, 30, 36, 0.16)';
        ctx.fillRect(left + 29, top, 3, 32);
      }
    }
  }

  // PASS 3: 8-Direction Auto-Bitmask Neoclassical Cream-Marble & Mint-Teal Trim Terrace Walls
  for (let ly = 0; ly < h; ly++) {
    for (let lx = 0; lx < w; lx++) {
      if (!isW(lx, ly)) continue;
      const gx = wx + lx;
      const gy = wy + ly;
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
        drawWheelWallFront(ctx, gx, gy, lx, ly, edges);
      } else {
        drawWheelWallRoofBitmask(ctx, gx, gy, edges);
      }
    }
  }

  // PASS 4: Y-Sorted Ferris Wheel Monument, Plaza Props & Hero 3-Tile "Wheel of KISEKI" South Arch Gate
  const renderQueue = [];
  for (const prop of props) {
    let dxExtra = 0;
    const lx = prop.x - wx;
    if (prop.kind === 'deck-railing-seg') dxExtra = (lx < 9) ? -6 : 6;
    if (prop.kind === 'plaza-bench') dxExtra = (lx < 9) ? -2 : 2;
    if (prop.kind === 'park-lantern-tree') dxExtra = (lx < 9) ? -2 : 2;
    if (prop.kind === 'tulip-flowerbed') dxExtra = (prop.y - wy === 11) ? 12 : ((lx < 9) ? 2 : -2);
    renderQueue.push({ sortY: prop.y, order: 1, draw: () => drawWheelProp(ctx, prop.kind, prop.x, prop.y, prop.span, dxExtra) });
  }
  renderQueue.push({
    sortY: entrance.y,
    order: 2,
    draw: () => drawWheelGateArch(ctx, entrance.x, entrance.y, doorsOpen),
  });

  renderQueue.sort((a, b) => (a.sortY - b.sortY) || (a.order - b.order));
  for (const item of renderQueue) item.draw();
}
