// Gen 1 Tarafuku Journey (1기생 타라후쿠 저니) — Unified 1–14F Astra+Neon DCSS 16-Bit Renderer
// Faithfully modeled after Hololive DREAMS (Harmony Garden) Tarafuku Journey exterior & interior:
// - 24 untouched pure-1x Astra 16-bit sprites (32 colors, zero non-integer scaling)
// - 16-bit Sukonbu warm cream stucco exterior + timber wainscot, glazed subway-tile kitchen wall,
//   textured crimson dining wall + lush leafy garland, and 8-direction segmented cream-limestone roof coping
// - 16-variant non-repeating floors: honed navy/cream bistro checker, warm cream kitchen checker,
//   and weathered terracotta-sandstone patio flagstones + woven 16-bit patterned counter mats & welcome mat
// - Seamless 16-bit olive-green & crimson L-shaped counter topped with all 4 Gen 1 pure-1x displays,
//   5-seat green apple table, Haaton+Tarantula Apple Tree, Blue Awning + Ebifrion/Rosetai, and pixel-exact
//   open/closed Sukonbu Red Double Doors entrance portal

const DN_USE_FORGE = !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('art') === 'code');

const DN_ASSET_BASE = (() => {
  if (typeof document !== 'undefined' && document.currentScript && document.currentScript.src) {
    return new URL('./assets/forge/', document.currentScript.src).href;
  }
  return './assets/forge/';
})();

const DN_FORGE_FILES = {
  entry_portal: 'entry_portal.png',
  entry_portal_open: 'entry_portal_open.png',
  blue_awning_mascots: 'blue_awning_mascots.png',
  bistro_window: 'bistro_window.png',
  display_fubuki: 'display_fubuki.png',
  display_haachama: 'display_haachama.png',
  display_matsuri: 'display_matsuri.png',
  display_aki: 'display_aki.png',
  display_tart_bottle: 'display_tart_bottle.png',
  kitchen_sink: 'kitchen_sink.png',
  deck_oven: 'deck_oven.png',
  sticker_fridge: 'sticker_fridge.png',
  apple_crates: 'apple_crates.png',
  prep_island: 'prep_island.png',
  kitchen_barrel: 'kitchen_barrel.png',
  apple_table_5seat: 'apple_table_5seat.png',
  wall_banquette: 'wall_banquette.png',
  west_ledge_table: 'west_ledge_table.png',
  open_shelf: 'open_shelf.png',
  umbrella_stand: 'umbrella_stand.png',
  potted_plant: 'potted_plant.png',
  apple_tree: 'apple_tree.png',
  bistro_table: 'bistro_table.png',
  chalkboard: 'chalkboard.png',
  cactus_planter: 'cactus_planter.png',
  wall_ext_0: 'wall_ext_0.png',
  wall_ext_1: 'wall_ext_1.png',
  wall_ext_2: 'wall_ext_2.png',
  wall_kitchen_0: 'wall_kitchen_0.png',
  wall_kitchen_1: 'wall_kitchen_1.png',
  wall_kitchen_2: 'wall_kitchen_2.png',
  wall_red_0: 'wall_red_0.png',
  wall_red_1: 'wall_red_1.png',
  wall_red_2: 'wall_red_2.png',
  wall_vert_0: 'wall_vert_0.png',
  wall_vert_1: 'wall_vert_1.png',
  wall_vert_2: 'wall_vert_2.png',
};

const DN_SPRITES = {};
const DN_READY_CBS = [];
let dnAssetsReady = !DN_USE_FORGE;
const dnDebugState = {
  useForge: DN_USE_FORGE,
  total: Object.keys(DN_FORGE_FILES).length,
  loaded: 0,
  failed: [],
  sprites: DN_SPRITES,
};
if (typeof window !== 'undefined') window._DN_DEBUG = dnDebugState;

function dnFlushReady() {
  if (dnAssetsReady) return;
  dnAssetsReady = true;
  while (DN_READY_CBS.length) {
    const cb = DN_READY_CBS.shift();
    try { cb(); } catch (err) { console.error(err); }
  }
}

function whenDiningAssetsReady(cb) {
  if (dnAssetsReady) {
    cb();
  } else {
    DN_READY_CBS.push(cb);
  }
}

if (DN_USE_FORGE && typeof Image !== 'undefined') {
  const entries = Object.entries(DN_FORGE_FILES);
  let settled = 0;
  const onOne = () => {
    settled++;
    if (settled >= entries.length) dnFlushReady();
  };
  for (const [key, file] of entries) {
    const img = new Image();
    img.onload = () => {
      DN_SPRITES[key] = img;
      dnDebugState.loaded++;
      onOne();
    };
    img.onerror = () => {
      dnDebugState.failed.push(key);
      onOne();
    };
    img.src = DN_ASSET_BASE + file + '?v=5';
  }
}

function dnForgeImg(key) {
  if (!DN_USE_FORGE) return null;
  const img = DN_SPRITES[key];
  return img && img.complete && img.naturalWidth > 0 ? img : null;
}

function dnHash(x, y, salt = 0) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(salt | 0, 2246822519)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function dnRng(seedInt) {
  let s = (seedInt >>> 0) || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawDiningShadowEllipse(ctx, cx, cy, rx, ry, alpha = 0.28) {
  ctx.save();
  ctx.fillStyle = `rgba(10, 14, 20, ${alpha})`;
  for (let dy = -ry; dy <= ry; dy++) {
    const t = 1 - (dy * dy) / (ry * ry + 0.01);
    if (t < 0) continue;
    const dx = Math.round(Math.sqrt(t) * rx);
    ctx.fillRect(Math.round(cx - dx), Math.round(cy + dy), dx * 2 + 1, 1);
  }
  ctx.restore();
}

function drawDiningWarmGlow(ctx, cx, cy, radius, colorInner, colorMid) {
  if (typeof HoloPixelLight !== 'undefined') {
    HoloPixelLight.drawGlow(ctx, cx, cy, radius, radius, [colorInner, colorMid]);
    return;
  }
  ctx.save();
  const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, radius);
  g.addColorStop(0, colorInner);
  g.addColorStop(0.55, colorMid);
  g.addColorStop(1, 'rgba(255, 205, 110, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(Math.floor(cx - radius), Math.floor(cy - radius), Math.ceil(radius * 2), Math.ceil(radius * 2));
  ctx.restore();
}

// 360-degree independent micro-wear fracture helper (Wear110 standard)
function drawDiningCrack(p, rand, startX, startY, len, clipX, clipY, clipW, clipH, color, hiColor) {
  const angle = rand() * Math.PI * 2;
  let fx = startX;
  let fy = startY;
  let dx = Math.cos(angle);
  let dy = Math.sin(angle);
  for (let i = 0; i < len; i++) {
    const ix = Math.round(fx);
    const iy = Math.round(fy);
    if (ix >= clipX && ix < clipX + clipW && iy >= clipY && iy < clipY + clipH) {
      p(color, ix, iy, 1, 1);
      if (hiColor && i % 3 === 0 && iy + 1 < clipY + clipH) p(hiColor, ix, iy + 1, 1, 1);
    }
    if (rand() < 0.34) {
      const turn = (rand() - 0.5) * 1.1;
      const c = Math.cos(turn);
      const s = Math.sin(turn);
      const ndx = dx * c - dy * s;
      const ndy = dx * s + dy * c;
      dx = ndx;
      dy = ndy;
    }
    fx += dx;
    fy += dy;
  }
}

// =========================================================================
// 1. 16-BIT 16-VARIANT NON-REPEATING FLOORS (Dining Checker, Kitchen Checker, Patio)
// =========================================================================
const DINING_FLOOR_CACHES = { dining: [], kitchen: [], terrace: [] };

function getDiningFloorVariant(kind, variantIdx) {
  const cache = DINING_FLOOR_CACHES[kind];
  if (cache[variantIdx]) return cache[variantIdx];
  const baseIdx = variantIdx & 3;
  const rot = (variantIdx >> 2) & 3;
  const base = document.createElement('canvas');
  base.width = 32;
  base.height = 32;
  const ctx = base.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

  if (kind === 'dining' || kind === 'kitchen') {
    // 16-bit Honed Ceramic/Stone 2x2 Checkerboard with fixed alternating parity + micro-stone grain
    const isDining = kind === 'dining';
    const darks = isDining
      ? ['#344052', '#384558', '#303c4d', '#3c4a5e']
      : ['#c4b59b', '#bfb096', '#c9baa0', '#b9aa90'];
    const lights = isDining
      ? ['#bbb2a1', '#c1b8a7', '#b4ab9a', '#c4bba9']
      : ['#ded5c2', '#e2d9c6', '#d8cfbb', '#e5dcc9'];
    const dHi = isDining ? '#46566e' : '#d2c4ab';
    const lHi = isDining ? '#cfc7b6' : '#ece4d3';
    const dLo = isDining ? '#293342' : '#b0a187';
    const lLo = isDining ? '#a89f8e' : '#ccc2ae';
    const dGrain = isDining ? '#3e4c61' : '#cbbca3';
    const lGrain = isDining ? '#c5bdb0' : '#e6decb';
    const grout = isDining ? '#222b36' : '#948870';
    p(grout, 0, 0, 32, 32);

    const cells = [
      [0, 0, isDining], [16, 0, !isDining],
      [0, 16, !isDining], [16, 16, isDining],
    ];
    for (let i = 0; i < 4; i++) {
      const [ox, oy, isDark] = cells[i];
      const r = dnRng(dnHash(variantIdx, i, isDining ? 503 : 607));
      const palIdx = (baseIdx + rot + i * 3) & 3;
      const col = isDark ? darks[palIdx] : lights[palIdx];
      p(col, ox, oy, 15, 15);
      // Beveled top/left catchlight + bottom/right shade
      p(isDark ? dHi : lHi, ox, oy, 15, 1);
      p(isDark ? dHi : lHi, ox, oy, 1, 15);
      p(isDark ? dLo : lLo, ox, oy + 14, 15, 1);
      p(isDark ? dLo : lLo, ox + 14, oy, 1, 15);
      // Corner miter softening
      p(col, ox, oy + 14, 1, 1);
      p(col, ox + 14, oy, 1, 1);
      // Subtle 16-bit honed stone/tile mottling
      for (let m = 0; m < 4; m++) {
        const mx = ox + 2 + Math.floor(r() * 10);
        const my = oy + 2 + Math.floor(r() * 10);
        const mw = 1 + (r() < 0.45 ? 1 : 0);
        p(r() < 0.55 ? (isDark ? dGrain : lGrain) : (isDark ? dLo : lLo), mx, my, mw, 1);
      }
      // Faint diagonal stone glint
      const gIdx = (variantIdx + i * 5) & 7;
      if (gIdx === 0) { p(isDark ? dHi : lHi, ox + 2, oy + 2, 3, 1); p(isDark ? dHi : lHi, ox + 2, oy + 3, 1, 2); }
      else if (gIdx === 3) { p(isDark ? dLo : lLo, ox + 8, oy + 11, 4, 1); }
      else if (gIdx === 5) { p(isDark ? dHi : lHi, ox + 9, oy + 3, 3, 1); }
    }
    cache[variantIdx] = base;
    return base;
  } else {
    // SW Outdoor Bistro Terrace: 16-Bit Weathered Terracotta-Sandstone Flagstones
    const stones = ['#ad8164', '#a3785c', '#b68b6d', '#996e53'];
    const hiStones = ['#c99e80', '#bf9477', '#d1a78a', '#b58b6f'];
    const loStones = ['#855e46', '#7d563f', '#8e654c', '#744e38'];
    p('#5e4130', 0, 0, 32, 32); // warm sandy mortar joints

    const drawSlab = (x, y, w, h, idx) => {
      const r = dnRng(dnHash(variantIdx * 13 + idx, x * 7 + y, 709));
      p(stones[idx], x, y, w, h);
      p(hiStones[idx], x, y, w, 1);
      p(hiStones[idx], x, y, 1, h);
      p(loStones[idx], x, y + h - 1, w, 1);
      p(loStones[idx], x + w - 1, y, 1, h);
      // Softened stone corners
      p('#6e4e3a', x, y, 1, 1);
      p('#6e4e3a', x + w - 1, y + h - 1, 1, 1);
      // Warm sandstone micro-grain & flecks
      const flecks = Math.max(3, Math.floor((w * h) / 48));
      for (let f = 0; f < flecks; f++) {
        const fx = x + 2 + Math.floor(r() * Math.max(1, w - 4));
        const fy = y + 2 + Math.floor(r() * Math.max(1, h - 4));
        p(r() < 0.5 ? hiStones[idx] : loStones[idx], fx, fy, r() < 0.4 ? 2 : 1, 1);
      }
      if (w >= 14 && r() < 0.55) {
        p(loStones[idx], x + 3 + Math.floor(r() * (w - 8)), y + Math.floor(h / 2), 4, 1);
      }
    };

    if (baseIdx === 0) {
      drawSlab(0, 0, 15, 15, 0);
      drawSlab(16, 0, 15, 15, 2);
      drawSlab(0, 16, 15, 15, 1);
      drawSlab(16, 16, 15, 15, 3);
    } else if (baseIdx === 1) {
      drawSlab(0, 0, 20, 15, 2);
      drawSlab(21, 0, 10, 15, 1);
      drawSlab(0, 16, 11, 15, 3);
      drawSlab(12, 16, 19, 15, 0);
    } else if (baseIdx === 2) {
      drawSlab(0, 0, 31, 14, 1);
      drawSlab(0, 15, 15, 16, 0);
      drawSlab(16, 15, 15, 16, 2);
    } else {
      drawSlab(0, 0, 13, 19, 0);
      drawSlab(14, 0, 17, 19, 3);
      drawSlab(0, 20, 21, 11, 2);
      drawSlab(22, 20, 9, 11, 1);
    }
  }

  const out = document.createElement('canvas');
  out.width = 32;
  out.height = 32;
  const octx = out.getContext('2d');
  octx.imageSmoothingEnabled = false;
  octx.translate(16, 16);
  octx.rotate((rot * Math.PI) / 2);
  octx.drawImage(base, -16, -16);
  cache[variantIdx] = out;
  return out;
}

function drawDiningFloorTile(ctx, gx, gy, lx, ly, kind, dining) {
  const left = gx * 32;
  const top = gy * 32;
  const v = dnHash(gx, gy, kind === 'kitchen' ? 73 : kind === 'terrace' ? 109 : 41) & 15;
  ctx.drawImage(getDiningFloorVariant(kind, v), left, top);

  const r = dnRng(dnHash(gx, gy, 191));
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  if (r() < 0.16) {
    const col = kind === 'dining' ? '#1c243060' : kind === 'kitchen' ? '#8c7f684e' : '#573b2a62';
    drawDiningCrack(p, r, 4 + Math.floor(r() * 24), 4 + Math.floor(r() * 24), 4 + Math.floor(r() * 5), 1, 1, 30, 30, col, null);
  }

  // Beveled antique-brass transition strip where Kitchen ('K') meets Dining Hall ('I')
  if (dining && dining.shape && kind === 'kitchen') {
    const cellAt = (x, y) => (x < 0 || y < 0 || x >= dining.w || y >= dining.h) ? '.' : dining.shape[y][x];
    if (cellAt(lx, ly + 1) === 'I') {
      p('#543d20', 0, 29, 32, 3);
      p('#c79f54', 0, 30, 32, 1);
      p('#ebcf88', 2, 30, 28, 1);
    }
    if (cellAt(lx + 1, ly) === 'I') {
      p('#543d20', 29, 0, 3, 32);
      p('#c79f54', 30, 0, 1, 32);
      p('#ebcf88', 30, 2, 1, 28);
    }
  }

  // Outdoor Terrace carved sandstone curb border against city street
  if (dining && dining.shape && kind === 'terrace') {
    const cellAt = (x, y) => (x < 0 || y < 0 || x >= dining.w || y >= dining.h) ? '.' : dining.shape[y][x];
    if (cellAt(lx - 1, ly) === '.') {
      p('#452e20', 0, 0, 1, 32);
      p('#cfa586', 1, 0, 2, 32);
      p('#8f664b', 3, 0, 1, 32);
      for (let sy = 8; sy < 32; sy += 8) p('#6b4b36', 1, sy, 2, 1);
    }
    if (cellAt(lx, ly + 1) === '.') {
      p('#8f664b', 0, 28, 32, 1);
      p('#cfa586', 0, 29, 32, 2);
      p('#452e20', 0, 31, 32, 1);
      for (let sx = 8; sx < 32; sx += 8) p('#6b4b36', sx, 29, 1, 2);
    }
  }

  // Dynamic ambient drop shadows from adjacent 'W' walls
  const isW = (x, y) => {
    if (!dining || !dining.shape) return false;
    if (x < 0 || y < 0 || x >= dining.w || y >= dining.h) return false;
    return dining.shape[y][x] === 'W';
  };
  if (isW(lx, ly - 1)) {
    p('#0b10164a', 0, 0, 32, 4);
    p('#0b10161e', 0, 4, 32, 3);
  }
  if (isW(lx - 1, ly)) p('#0b101628', 0, 0, 3, 32);
  if (isW(lx + 1, ly)) p('#0b101628', 29, 0, 3, 32);
}

// =========================================================================
// 2. 16-BIT WOVEN COUNTER MATS, SHADED STOOLS & CRIMSON WELCOME MAT
// =========================================================================
function drawWovenRect(ctx, x, y, w, h, baseCol, weaveA, weaveB, edgeDark) {
  ctx.fillStyle = 'rgba(10, 14, 20, 0.30)';
  ctx.fillRect(x + 1, y + h, w, 2);
  ctx.fillStyle = edgeDark;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = baseCol;
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  for (let py = y + 2; py < y + h - 2; py += 2) {
    for (let px = x + 2; px < x + w - 2; px += 2) {
      ctx.fillStyle = ((px + py) & 2) ? weaveA : weaveB;
      ctx.fillRect(px, py, 1, 1);
    }
  }
  // Subtle braided left/right fringe ticks
  ctx.fillStyle = weaveA;
  for (let fy = y + 2; fy < y + h - 2; fy += 3) {
    ctx.fillRect(x - 1, fy, 1, 1);
    ctx.fillRect(x + w, fy, 1, 1);
  }
}

function drawDiningFloorOverlays(ctx, dx, dy) {
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

  // 16-bit Turned Walnut & Brushed-Steel Pedestal Counter Stool
  const drawStool = (cx, cy) => {
    drawDiningShadowEllipse(ctx, cx, cy + 5, 7, 3, 0.36);
    // Steel pedestal base & fluted column
    p('#11161e', cx - 5, cy + 3, 11, 4);
    p('#56616e', cx - 4, cy + 4, 9, 2);
    p('#8d9aa8', cx - 3, cy + 4, 5, 1);
    p('#11161e', cx - 2, cy, 5, 5);
    p('#7b8794', cx - 1, cy + 1, 3, 3);
    p('#b6c2cf', cx - 1, cy + 1, 1, 3);
    // Plump turned walnut cushion seat
    p('#11161e', cx - 6, cy - 6, 13, 8);
    p('#11161e', cx - 5, cy - 7, 11, 1);
    p('#472816', cx - 5, cy - 5, 11, 6);
    p('#6e3f23', cx - 5, cy - 6, 11, 5);
    p('#945934', cx - 4, cy - 6, 9, 3);
    p('#bd7d4e', cx - 3, cy - 6, 6, 1);
    p('#d69e6d', cx - 2, cy - 6, 3, 1);
  };

  // --- MAT 1: Left Woven Charcoal-Navy Pentagram/Star Mat (lx=2..3, ly=5) ---
  {
    const mx = (dx + 2) * 32 + 4;
    const my = (dy + 5) * 32 + 3;
    const mw = 58;
    const mh = 26;
    drawWovenRect(ctx, mx, my, mw, mh, '#232836', '#2e3547', '#1c202b', '#10141c');
    // Antique-gold double border
    p('#c7b47f', mx + 3, my + 3, mw - 6, 1);
    p('#c7b47f', mx + 3, my + mh - 4, mw - 6, 1);
    p('#c7b47f', mx + 3, my + 3, 1, mh - 6);
    p('#c7b47f', mx + mw - 4, my + 3, 1, mh - 6);
    // Centered antique-gold circle + pentagram star emblem
    const scx = mx + 29;
    const scy = my + 13;
    p('#d9c793', scx - 6, scy - 6, 13, 1);
    p('#d9c793', scx - 6, scy + 6, 13, 1);
    p('#d9c793', scx - 7, scy - 5, 1, 11);
    p('#d9c793', scx + 7, scy - 5, 1, 11);
    p('#f0e2b4', scx, scy - 5, 1, 11);
    p('#f0e2b4', scx - 5, scy - 1, 11, 1);
    p('#d9c793', scx - 3, scy - 3, 2, 2);
    p('#d9c793', scx + 2, scy - 3, 2, 2);
    p('#d9c793', scx - 4, scy + 3, 2, 2);
    p('#d9c793', scx + 3, scy + 3, 2, 2);
    drawStool(mx + 14, my + 10);
    drawStool(mx + 44, my + 10);
  }

  // --- MAT 2: Center Woven Honey-Amber Mat with Crimson Hearts (Haachama! lx=4..5, ly=5) ---
  {
    const mx = (dx + 4) * 32 + 3;
    const my = (dy + 5) * 32 + 3;
    const mw = 58;
    const mh = 26;
    drawWovenRect(ctx, mx, my, mw, mh, '#cf9432', '#deb04e', '#b87f24', '#4a2a10');
    p('#e6bc5e', mx + 3, my + 3, mw - 6, 1);
    p('#e6bc5e', mx + 3, my + mh - 4, mw - 6, 1);
    p('#e6bc5e', mx + 3, my + 3, 1, mh - 6);
    p('#e6bc5e', mx + mw - 4, my + 3, 1, mh - 6);
    const drawHeart = (hx, hy) => {
      p('#8f1d28', hx, hy + 1, 5, 3);
      p('#bd2a38', hx, hy, 2, 2);
      p('#bd2a38', hx + 3, hy, 2, 2);
      p('#bd2a38', hx, hy + 1, 5, 2);
      p('#bd2a38', hx + 1, hy + 3, 3, 1);
      p('#bd2a38', hx + 2, hy + 4, 1, 1);
      p('#eb6e78', hx, hy, 1, 1);
    };
    drawHeart(mx + 7, my + 17);
    drawHeart(mx + 26, my + 16);
    drawHeart(mx + 45, my + 17);
    drawStool(mx + 14, my + 10);
    drawStool(mx + 44, my + 10);
  }

  // --- MAT 3: Right Woven Antique-Olive Apple-Leaf Mat (Aki! lx=6..7, ly=5) + Return Mat (lx=9, ly=5) ---
  {
    const mx = (dx + 6) * 32 + 2;
    const my = (dy + 5) * 32 + 3;
    const mw = 56;
    const mh = 26;
    drawWovenRect(ctx, mx, my, mw, mh, '#ad903e', '#bfa34e', '#967b30', '#3a401d');
    p('#ccb35e', mx + 3, my + 3, mw - 6, 1);
    p('#ccb35e', mx + 3, my + mh - 4, mw - 6, 1);
    p('#ccb35e', mx + 3, my + 3, 1, mh - 6);
    p('#ccb35e', mx + mw - 4, my + 3, 1, mh - 6);
    for (const ax of [mx + 12, mx + 28, mx + 44]) {
      p('#2c6e32', ax - 3, my + 18, 3, 2);
      p('#479c4c', ax - 2, my + 18, 2, 1);
      p('#2c6e32', ax + 2, my + 18, 3, 2);
      p('#479c4c', ax + 2, my + 18, 2, 1);
      p('#bd2d3a', ax, my + 17, 3, 3);
      p('#eb7880', ax, my + 17, 1, 1);
    }
    drawStool(mx + 15, my + 10);
    drawStool(mx + 42, my + 10);

    // Return-side woven gold-olive mat & stool beside counter-return (lx=9, ly=5)
    const rx = (dx + 9) * 32 + 2;
    const ry = (dy + 5) * 32 + 4;
    drawWovenRect(ctx, rx, ry, 24, 24, '#b89a45', '#cab059', '#9e8336', '#3a401d');
    p('#2c6e32', rx + 15, ry + 17, 4, 2);
    p('#bd2d3a', rx + 17, ry + 16, 3, 3);
    p('#eb7880', rx + 17, ry + 16, 1, 1);
    drawStool(rx + 10, ry + 12);
  }

  // --- CRIMSON & CREAM WOVEN FOYER WELCOME MAT (lx=9..11, tucked clear above Sukonbu portal!) ---
  {
    const wx = (dx + 9) * 32 + 12;
    const wy = (dy + 10) * 32 - 28;
    const ww = 72;
    const wh = 18;
    drawWovenRect(ctx, wx, wy, ww, wh, '#a32832', '#b8353f', '#8c1f28', '#3d1015');
    // Cream woven geometric border
    p('#e8dfcc', wx + 3, wy + 3, ww - 6, 2);
    p('#e8dfcc', wx + 3, wy + wh - 5, ww - 6, 2);
    p('#e8dfcc', wx + 3, wy + 3, 2, wh - 6);
    p('#e8dfcc', wx + ww - 5, wy + 3, 2, wh - 6);
    p('#851e26', wx + 6, wy + 6, ww - 12, wh - 12);
    // Warm cream checkered diamonds
    for (let ox = wx + 10; ox <= wx + ww - 14; ox += 8) {
      p('#ebe2d0', ox + 1, wy + 7, 3, 4);
      p('#ebe2d0', ox, wy + 8, 5, 2);
      p('#cf9a4e', ox + 2, wy + 8, 1, 2);
    }
  }
}

// =========================================================================
// 3. 16-BIT 8-DIRECTION AUTO-BITMASK BISTRO WALLS & SEGMENTED COPING ROOF
// =========================================================================
function drawDiningWallFront(ctx, gx, gy, lx, ly, wallStyle, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  const openN = !edges || edges.openN !== false;
  const openW = Boolean(edges && edges.openW);
  const openE = Boolean(edges && edges.openE);
  const r = dnRng(dnHash(gx, gy, 317));

  // Top 10px: 16-Bit Standing-Seam Slate-Navy Roof Slab + 8px Segmented Cream Coping
  p('#1b232e', 0, 0, 32, 10);
  p('#232e3d', 0, 1, 32, 8);
  for (let rx = 4; rx < 32; rx += 8) {
    p('#2b384a', rx, 2, 3, 7);
    p('#171e28', rx + 3, 2, 1, 7);
  }
  if (openN) {
    p('#0e131a', 0, 0, 32, 1);
    p('#ebe4d4', 0, 1, 32, 2);
    p('#d8ceb8', 0, 2, 32, 1);
    p('#8e99a6', 0, 3, 32, 1);
    for (let jx = 8; jx < 32; jx += 8) p('#9c9484', jx, 1, 1, 2);
  }
  if (openW) {
    p('#0e131a', 0, 0, 1, 10);
    p('#ebe4d4', 1, 0, 2, 10);
    p('#8e99a6', 3, 0, 1, 10);
    p('#9c9484', 1, 5, 2, 1);
  }
  if (openE) {
    p('#8e99a6', 28, 0, 1, 10);
    p('#ebe4d4', 29, 0, 2, 10);
    p('#0e131a', 31, 0, 1, 10);
    p('#9c9484', 29, 5, 2, 1);
  }

  // FULL SPRITE-FORGE MODE: seamless 3-tile gpt-6.3-astra pure-1x wall faces (32x22 at y=10..31)!
  const wfPrefix = wallStyle === 'interior-red' ? 'wall_red_' : wallStyle === 'interior-kitchen' ? 'wall_kitchen_' : 'wall_ext_';
  const wfImg = dnForgeImg(wfPrefix + (((gx % 3) + 3) % 3));
  if (wfImg) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(wfImg, left, top + 10);
    if (openW) p('#11161e', 0, 10, 1, 22);
    if (openE) p('#11161e', 31, 10, 1, 22);
    return;
  }

  // Molded Dentil Cornice (y=10..12)
  p('#11161e', 0, 10, 32, 1);
  p('#f2ead9', 0, 11, 32, 1);
  p('#cfc3aa', 0, 12, 32, 1);
  for (let dx2 = 2; dx2 < 32; dx2 += 4) p('#b3a58c', dx2, 12, 1, 1);

  if (wallStyle === 'interior-red') {
    // 16-Bit Textured Crimson Bistro Wall + Lush Multi-Tone Leafy Garland + Grained Honey-Oak Wainscoting
    p('#a82e36', 0, 13, 32, 10);
    p('#bd3b43', 0, 13, 32, 2);
    p('#8c2229', 0, 22, 32, 1);
    // Subtle vertical bistro damask/plaster ribbing
    for (let rx = 2; rx < 32; rx += 4) {
      p('#9c2830', rx, 14, 1, 8);
      if (rx % 8 === 2) p('#b83840', rx + 1, 15, 1, 6);
    }
    // Lush draped 16-bit evergreen leafy garland with crimson berries & warm gold buds
    for (let gx2 = 0; gx2 < 32; gx2 += 4) {
      const dip = (gx2 % 16 === 4 || gx2 % 16 === 8) ? 1 : 0;
      p('#14331a', gx2, 16 + dip, 4, 4);
      p('#286330', gx2, 16 + dip, 4, 3);
      p('#449449', gx2, 16 + dip, 3, 2);
      p('#6ec26b', gx2 + 1, 16 + dip, 2, 1);
      if (gx2 % 8 === 4) {
        p('#e64552', gx2 + 1, 18 + dip, 2, 1);
        p('#ff9ca3', gx2 + 1, 18 + dip, 1, 1);
      } else if (gx2 % 16 === 12) {
        p('#f2cf6b', gx2 + 2, 17 + dip, 1, 1);
      }
    }
    // Grained honey-oak tongue-and-groove wainscoting (y=23..31)
    p('#57361c', 0, 23, 32, 1);
    p('#c7945c', 0, 24, 32, 6);
    p('#deb27a', 0, 24, 32, 1);
    p('#b5824a', 0, 29, 32, 1);
    for (let px = 0; px < 32; px += 8) {
      p('#946435', px + 3, 25, 1, 5);
      p('#d6a46b', px + 4, 25, 1, 4);
      p('#b8854e', px + 6, 26, 2, 2);
    }
    p('#6e4422', 0, 30, 32, 1);
    p('#11161e', 0, 31, 32, 1);
  } else if (wallStyle === 'interior-kitchen') {
    // 16-Bit Glazed Cream Subway-Tile Kitchen Wall + Grained Honey-Oak Dado
    p('#bfb39b', 0, 13, 32, 10); // tile grout
    // Row 1 (y=13..17): 4 staggered subway tiles
    for (let tx = 0; tx < 32; tx += 8) {
      const col = ((tx / 8 + gx) & 1) ? '#e8e0cf' : '#e0d7c4';
      p(col, tx, 13, 7, 4);
      p('#f4efe2', tx, 13, 7, 1);
      p('#d1c6b0', tx, 16, 7, 1);
    }
    // Row 2 (y=18..22): half-staggered subway tiles
    for (let tx = -4; tx < 32; tx += 8) {
      const sx = Math.max(0, tx);
      const sw = Math.min(32, tx + 7) - sx;
      if (sw <= 0) continue;
      const col = (((tx + 4) / 8 + gx) & 1) ? '#e3dac8' : '#dbd2be';
      p(col, sx, 18, sw, 4);
      p('#f0e9da', sx, 18, sw, 1);
      p('#c9bea6', sx, 21, sw, 1);
    }
    // Grained honey-oak wainscoting (y=23..31)
    p('#613f22', 0, 23, 32, 1);
    p('#c4935b', 0, 24, 32, 6);
    p('#dbb079', 0, 24, 32, 1);
    for (let px = 0; px < 32; px += 8) {
      p('#916336', px + 3, 25, 1, 5);
      p('#d4a36a', px + 4, 25, 1, 4);
    }
    p('#6e4624', 0, 30, 32, 1);
    p('#11161e', 0, 31, 32, 1);
  } else {
    // Exterior Sukonbu Antique Cream-Butter Stucco Plaster (sampled to match entry_portal.png!)
    // + Recessed Plaster Paneling + Grained Honey-Oak Timber Plinth
    p('#e6dcc6', 0, 13, 32, 12);
    p('#f2ead9', 0, 13, 32, 2);
    // Subtle recessed architectural stucco bays (2 bays per 32px tile)
    for (const bx of [2, 18]) {
      p('#c9bc9f', bx, 15, 12, 9);
      p('#e0d5bd', bx + 1, 16, 10, 7);
      p('#eee6d4', bx + 1, 16, 10, 1);
      p('#d4c7ac', bx + 1, 22, 10, 1);
    }
    // Vertical timber/plaster pilaster seams
    p('#bfb194', 15, 13, 2, 12);
    p('#d9ceb4', 16, 13, 1, 12);
    // Hand-troweled warm plaster mottling flecks
    for (let m = 0; m < 6; m++) {
      const mx = 1 + Math.floor(r() * 30);
      const my = 14 + Math.floor(r() * 10);
      p(r() < 0.5 ? '#f5efe2' : '#cfc1a5', mx, my, 2, 1);
    }
    // Grained warm oak-and-terracotta lower bistro plinth (y=25..31)
    p('#54331d', 0, 25, 32, 1);
    p('#b5773f', 0, 26, 32, 4);
    p('#d1955a', 0, 26, 32, 1);
    p('#945c2c', 0, 29, 32, 1);
    for (let px = 4; px < 32; px += 8) {
      p('#7d4c23', px, 27, 1, 3);
      p('#c7894f', px + 1, 27, 2, 2);
    }
    p('#6e4020', 0, 30, 32, 1);
    p('#11161e', 0, 31, 32, 1);
  }

  if (openW) p('#11161e', 0, 10, 1, 22);
  if (openE) p('#11161e', 31, 10, 1, 22);

  if (r() < 0.22 && wallStyle === 'exterior') {
    drawDiningCrack(p, r, 4 + Math.floor(r() * 24), 15 + Math.floor(r() * 8), 4 + Math.floor(r() * 4), 1, 13, 30, 12, '#998c7478', '#fff8e855');
  }
}

function drawDiningWallRoofBitmask(ctx, gx, gy, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, ww, hh) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, ww, hh); };
  const { openN, openS, openW, openE, diagNW, diagNE, diagSW, diagSE } = edges;
  const r = dnRng(dnHash(gx, gy, 443));

  // 16-bit weathered slate-navy standing-seam roof deck
  p('#1b232e', 0, 0, 32, 32);
  p('#232e3d', 2, 2, 28, 28);
  for (let sx = 4; sx < 28; sx += 8) {
    p('#2b384a', sx, 2, 3, 28);
    p('#171e28', sx + 3, 2, 1, 28);
  }
  for (let sy = 8; sy < 28; sy += 12) p('#1d2633', 2, sy, 28, 1);
  for (let m = 0; m < 5; m++) {
    p(r() < 0.5 ? '#2f3e52' : '#18202b', 4 + Math.floor(r() * 24), 4 + Math.floor(r() * 24), 2, 1);
  }

  // FULL SPRITE-FORGE MODE: Tarafuku Bistro standing-seam navy roof + cream Sukonbu coping vertical wall!
  const wvImg = dnForgeImg('wall_vert_' + (((gy % 3) + 3) % 3));
  if (wvImg && (openW || openE)) {
    ctx.imageSmoothingEnabled = false;
    if (openW && openE) {
      ctx.drawImage(wvImg, left, top);
    } else {
      if (openW) {
        ctx.drawImage(wvImg, 0, 0, 10, 32, left, top, 10, 32);
        p('#0e131a', 10, openN ? 4 : 0, 1, 32 - (openN ? 4 : 0) - (openS ? 4 : 0));
      }
      if (openE) {
        ctx.drawImage(wvImg, 22, 0, 10, 32, left + 22, top, 10, 32);
        p('#0e131a', 21, openN ? 4 : 0, 1, 32 - (openN ? 4 : 0) - (openS ? 4 : 0));
      }
    }
    if (openN) {
      p('#0e131a', 0, 0, 32, 1);
      p('#efe8d9', 0, 1, 32, 2);
      p('#d8ceb8', 0, 2, 32, 1);
      p('#8e99a6', 0, 3, 32, 1);
      for (let j = 8; j < 32; j += 8) p('#9c9484', j, 1, 1, 2);
    }
    if (openS) {
      p('#8e99a6', 0, 28, 32, 1);
      p('#ebe4d4', 0, 29, 32, 2);
      p('#d1c7b2', 0, 30, 32, 1);
      p('#0e131a', 0, 31, 32, 1);
      for (let j = 8; j < 32; j += 8) p('#9c9484', j, 29, 1, 2);
    }
    if (!openN && !openW && diagNW) { p('#ebe4d4', 0, 0, 3, 3); p('#0e131a', 0, 0, 1, 1); }
    if (!openN && !openE && diagNE) { p('#ebe4d4', 29, 0, 3, 3); p('#0e131a', 31, 0, 1, 1); }
    if (!openS && !openW && diagSW) { p('#ebe4d4', 0, 29, 3, 3); p('#0e131a', 0, 31, 1, 1); }
    if (!openS && !openE && diagSE) { p('#ebe4d4', 29, 29, 3, 3); p('#0e131a', 31, 31, 1, 1); }
    return;
  }

  // Segmented 8px cream-limestone Sukonbu parapet coping along open sides
  if (openN) {
    p('#0e131a', 0, 0, 32, 1);
    p('#efe8d9', 0, 1, 32, 2);
    p('#d8ceb8', 0, 2, 32, 1);
    p('#8e99a6', 0, 3, 32, 1);
    for (let j = 8; j < 32; j += 8) p('#9c9484', j, 1, 1, 2);
  }
  if (openS) {
    p('#8e99a6', 0, 28, 32, 1);
    p('#ebe4d4', 0, 29, 32, 2);
    p('#d1c7b2', 0, 30, 32, 1);
    p('#0e131a', 0, 31, 32, 1);
    for (let j = 8; j < 32; j += 8) p('#9c9484', j, 29, 1, 2);
  }
  if (openW) {
    p('#0e131a', 0, 0, 1, 32);
    p('#ebe4d4', 1, 0, 2, 32);
    p('#8e99a6', 3, 0, 1, 32);
    for (let j = 8; j < 32; j += 8) p('#9c9484', 1, j, 2, 1);
  }
  if (openE) {
    p('#8e99a6', 28, 0, 1, 32);
    p('#ebe4d4', 29, 0, 2, 32);
    p('#0e131a', 31, 0, 1, 32);
    for (let j = 8; j < 32; j += 8) p('#9c9484', 29, j, 2, 1);
  }
  if (!openN && !openW && diagNW) { p('#ebe4d4', 0, 0, 3, 3); p('#0e131a', 0, 0, 1, 1); }
  if (!openN && !openE && diagNE) { p('#ebe4d4', 29, 0, 3, 3); p('#0e131a', 31, 0, 1, 1); }
  if (!openS && !openW && diagSW) { p('#ebe4d4', 0, 29, 3, 3); p('#0e131a', 0, 31, 1, 1); }
  if (!openS && !openE && diagSE) { p('#ebe4d4', 29, 29, 3, 3); p('#0e131a', 31, 31, 1, 1); }
}

// Warm Multi-Pane Bistro Window (pure-1x Astra sprite 19x16 + soft amber sill glow!)
function drawBistroWindow(ctx, gx, gy) {
  const left = gx * 32;
  const top = gy * 32;
  const img = dnForgeImg('bistro_window');
  if (img) {
    const dx = Math.round(left + (32 - img.naturalWidth) / 2);
    const dy = Math.round(top + 13);
    drawDiningWarmGlow(ctx, dx + img.naturalWidth / 2, dy + img.naturalHeight * 0.65, 16, 'rgba(255, 206, 108, 0.20)', 'rgba(255, 190, 90, 0.08)');
    ctx.drawImage(img, dx, dy);
    return;
  }
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  p('#0e141a', 6, 13, 20, 15);
  p('#4a3425', 7, 14, 18, 13);
  p('#f2bd61', 9, 15, 14, 10);
  p('#ffe094', 10, 16, 12, 8);
  p('#4a3425', 9, 15, 2, 1);
  p('#4a3425', 21, 15, 2, 1);
  p('#4a3425', 15, 15, 2, 10);
  p('#4a3425', 9, 20, 14, 1);
  p('#785235', 5, 27, 22, 2);
  p('#c99d6c', 6, 27, 20, 1);
}

// 16-Bit Hand-Carved Wooden Apple Emblem Plaque on North Kitchen Wall (lx=5, ly=0)
function drawAppleWallPlaque(ctx, gx, gy) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  p('#0c111748', 6, 25, 20, 2); // plaque cast shadow
  p('#14100d', 5, 12, 22, 14);
  p('#6e4422', 6, 13, 20, 12);
  p('#9e6635', 7, 13, 18, 1);
  p('#bd854e', 7, 14, 18, 10);
  p('#d49e66', 8, 14, 16, 2);
  p('#8f5c2e', 7, 23, 18, 1);
  // Shaded 16-bit crimson apple crest
  p('#4d2a14', 15, 15, 2, 2);
  p('#26692d', 17, 15, 4, 2);
  p('#52b558', 18, 15, 2, 1);
  p('#7a1c24', 12, 17, 8, 6);
  p('#bd2c38', 12, 17, 7, 5);
  p('#e04855', 13, 17, 5, 3);
  p('#ffa8b0', 13, 18, 2, 1);
}

// 16-Bit Woven Rattan Pendant Lamp on North Kitchen Wall + Soft Warm Pool
function drawPendantLampOnWall(ctx, gx, gy) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  drawDiningWarmGlow(ctx, left + 16, top + 24, 20, 'rgba(255, 222, 132, 0.22)', 'rgba(255, 205, 105, 0.08)');
  p('#141820', 15, 10, 2, 5);
  p('#3b444f', 15, 11, 1, 3);
  p('#17120e', 11, 14, 10, 7);
  p('#78512b', 12, 15, 8, 5);
  p('#ad7d47', 12, 15, 7, 4);
  p('#d1a366', 13, 16, 5, 2);
  p('#f5cb69', 13, 20, 6, 2);
  p('#fff3c4', 14, 20, 4, 1);
}

// =========================================================================
// 4. EXTERIOR SIGNATURE LANDMARKS: Blue-Gold Awning + Mascots & Sukonbu Entry Portal
// =========================================================================

// Pure-1x Blue-Gold Scalloped Awning + Ebifrion & Rosetai (lx=3..6, ly=8 -> 107x53px!)
function drawBlueAwningAndMascots(ctx, gx, gy) {
  const left = gx * 32;
  const top = gy * 32;
  const img = dnForgeImg('blue_awning_mascots');
  if (img) {
    const dx = Math.round(left + (124 - img.naturalWidth) / 2);
    const dy = Math.round(top + 36 - img.naturalHeight);
    // Soft canopy cast shadow onto terrace flagstones below awning
    ctx.fillStyle = 'rgba(10, 14, 22, 0.24)';
    ctx.fillRect(dx + 3, dy + img.naturalHeight - 4, img.naturalWidth - 6, 6);
    ctx.drawImage(img, dx, dy);
    return;
  }

  // Code fallback (?art=code)
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  const awW = 122;
  p('#0e141a', 2, 24, 5, 16); p('#8f5e36', 3, 25, 3, 14);
  p('#0e141a', awW - 7, 24, 5, 16); p('#8f5e36', awW - 6, 25, 3, 14);
  p('#0c111744', 2, 34, awW - 4, 5);
  p('#0e141a', 1, 14, awW - 2, 19);
  p('#1d3f85', 2, 15, awW - 4, 17);
  for (let sx = 4; sx < awW - 4; sx += 12) { p('#2b58b3', sx, 15, 8, 14); p('#386bd1', sx + 1, 15, 5, 4); }
  for (let sx = 3; sx < awW - 5; sx += 10) {
    p('#0e141a', sx - 1, 31, 10, 4); p('#1d3f85', sx, 29, 8, 4);
    p('#e6b640', sx, 31, 8, 2); p('#ffe07d', sx + 2, 32, 4, 1);
  }
  const bx = 64;
  p('#0e141a', bx - 10, 26, 20, 9); p('#d63e52', bx - 9, 27, 7, 7); p('#d63e52', bx + 2, 27, 7, 7); p('#9e2232', bx - 2, 28, 4, 5);
}

// Pure-1x Sukonbu & Pouring Beer Mug Red Double Doors Entry Portal (114x69px, pixel-locked closed/open!)
function drawTarafukuEntryPortal(ctx, gx, gy, open) {
  const left = gx * 32;
  const top = gy * 32;
  const openImg = open ? dnForgeImg('entry_portal_open') : null;
  const img = openImg || dnForgeImg('entry_portal');
  if (img) {
    const dx = Math.round(left + (96 - img.naturalWidth) / 2);
    const dy = Math.round(top + 32 - img.naturalHeight);
    if (open && openImg) {
      // Paint recessed open bistro checkerboard foyer floor & top lintel shadow behind transparent doorway (x=45..68, y=36..68)!
      const ox = dx + 45;
      const oy = dy + 36;
      const ow = 24;
      const oh = 33;
      const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(ox + x, oy + y, w, h); };
      p('#26303d', 0, 0, ow, oh);
      p('#344052', 0, 4, ow, oh - 4);
      p('#aba291', 6, 4, 12, 13);
      p('#b8af9e', 6, 17, 12, 14);
      p('#424f63', 0, 17, 6, 14);
      p('#424f63', 18, 17, 6, 14);
      p('#11161f', 0, 0, ow, 2);
      p('rgba(12, 16, 24, 0.58)', 0, 2, ow, 4);
      p('rgba(12, 16, 24, 0.24)', 0, 6, ow, 3);
      p('#8f8270', 0, oh - 2, ow, 1);
      p('#544a3e', 0, oh - 1, ow, 1);
    }
    ctx.drawImage(img, dx, dy);

    // Subtle warm lantern sconce halos on left & right cream stucco walls (aligned to 114x69 lanterns!)
    drawDiningWarmGlow(ctx, dx + 19, dy + 47, 14, 'rgba(255, 212, 118, 0.22)', 'rgba(255, 190, 82, 0.08)');
    drawDiningWarmGlow(ctx, dx + 95, dy + 47, 14, 'rgba(255, 212, 118, 0.22)', 'rgba(255, 190, 82, 0.08)');

    if (open && !openImg) {
      // Legacy fallback if only entry_portal exists
      const ox = dx + 41;
      const oy = dy + 36;
      const ow = 32;
      const oh = 32;
      const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(ox + x, oy + y, w, h); };
      p('#344052', 0, 0, ow, oh);
      p('#b8af9e', 10, 4, 12, oh - 6);
    }
    return;
  }

  // Code fallback (?art=code)
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  p('#0e141a', 27, 4, 42, 28); p('#d6a874', 28, 5, 40, 26);
  p('#0e141a', 26, -6, 44, 15); p('#f2eee4', 27, -5, 42, 13);
  const dx0 = 34, dw = 28, dy0 = 8, dh = 24;
  p('#0e141a', dx0 - 2, dy0 - 1, dw + 4, dh + 1);
  if (open) {
    p('#3e4b5e', dx0, dy0, dw, dh); p('#b8b1a2', dx0 + 7, dy0, 14, dh);
    p('#b52d36', dx0 + 1, dy0 + 1, 3, dh - 2); p('#b52d36', dx0 + dw - 4, dy0 + 1, 3, dh - 2);
  } else {
    p('#b82e35', dx0, dy0, 13, dh - 1); p('#b82e35', dx0 + 15, dy0, 13, dh - 1);
    p('#f2c063', dx0 + 3, dy0 + 4, 7, 6); p('#f2c063', dx0 + 18, dy0 + 4, 7, 6);
  }
}

// =========================================================================
// 5. 16-BIT SEAMLESS OLIVE-GREEN L-COUNTER & ALL 21 PURE-1X PROPS
// =========================================================================

// Shared 16-bit Handcrafted Olive-Green & Crimson L-Counter Base (zero seams across 7 tiles!)
function drawOliveCounterBase(ctx, ox, oy, wPx, connectLeft, connectRight) {
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(ox + x, oy + y, w, h); };
  p('rgba(10, 14, 20, 0.34)', 1, 29, wPx - 1, 4);
  const x0 = connectLeft ? 0 : 1;
  const x1 = connectRight ? wPx : wPx - 1;
  const cw = x1 - x0;
  const ix = x0 + (connectLeft ? 0 : 1);
  const iw = cw - (connectLeft ? 0 : 1) - (connectRight ? 0 : 1);

  p('#14110f', x0, 4, cw, 26);

  // Honey-Oak Butcher-Block Countertop (y=5..12)
  p('#c98e4f', ix, 5, iw, 8);
  p('#e3b072', ix, 5, iw, 2);
  p('#f0c88d', ix, 5, iw, 1);
  p('#b57a3f', ix, 10, iw, 2);
  p('#855326', x0, 12, cw, 1);
  // Subtle butcher-block wood plank seams
  for (let gx = 10; gx < wPx - 4; gx += 16) {
    p('#b0763c', gx, 6, 1, 5);
    p('#db9f60', gx + 1, 6, 1, 4);
  }
  p('#ad743b', ix, 8, iw, 1);

  // Shaded 16-Bit Sage-Olive Coffered Wood Wainscoting (y=13..24)
  p('#4c633b', ix, 13, iw, 12);
  p('#627d4e', ix, 13, iw, 2);
  p('#3a4d2c', ix, 24, iw, 1);
  for (let px = 4; px < wPx - 4; px += 16) {
    // Deep recessed coffer panel with bevel light/shadow
    p('#2d3d22', px, 15, 12, 8);
    p('#567044', px + 1, 16, 10, 6);
    p('#6c8a57', px + 1, 21, 10, 1);
    p('#6c8a57', px + 10, 16, 1, 6);
    p('#3f5431', px + 1, 16, 10, 1);
    p('#3f5431', px + 1, 16, 1, 6);
    // Subtle vertical stile highlight between panels
    if (px + 13 < wPx - 2) p('#6b8756', px + 13, 14, 2, 10);
  }

  // Deep Crimson Bistro Kickplate + Antique Brass Footrail Gleam (y=25..29)
  p('#361014', x0, 25, cw, 1);
  p('#9e2930', ix, 26, iw, 3);
  p('#bd373f', ix, 26, iw, 1);
  p('#751c22', ix, 28, iw, 1);
  // Subtle brass footrail bar accent
  p('#c99d4a', ix + 2, 27, iw - 4, 1);
  p('#f0cf7d', ix + 4, 27, Math.max(0, iw - 12), 1);
}

// Helper for drawing a pure-1x Astra sprite with grounded shadow
function drawForgeProp(ctx, key, dx, dy, shadowCfg) {
  const img = dnForgeImg(key);
  if (!img) return false;
  if (shadowCfg) {
    drawDiningShadowEllipse(ctx, shadowCfg.cx, shadowCfg.cy, shadowCfg.rx, shadowCfg.ry, shadowCfg.alpha || 0.28);
  }
  ctx.drawImage(img, Math.round(dx), Math.round(dy));
  return true;
}

function drawDiningProp(ctx, kind, gx, gy, span = 1) {
  const ox = gx * 32;
  const oy = gy * 32;
  const wPx = span * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(ox + x, oy + y, w, h); };

  // === L-SHAPED OLIVE COUNTER SECTIONS (Continuous 16-bit Base + Pure-1x Astra Gen 1 Toppers!) ===
  if (kind === 'counter-fubuki') {
    drawOliveCounterBase(ctx, ox, oy, wPx, false, true);
    const img = dnForgeImg('display_fubuki');
    if (img) {
      // 53x33 resting neatly on the oak counter surface (x=5..58 across 224px counter)
      ctx.fillStyle = 'rgba(20, 14, 10, 0.28)';
      ctx.fillRect(ox + 7, oy + 10, img.naturalWidth - 4, 2);
      ctx.drawImage(img, Math.round(ox + 5), Math.round(oy + 11 - img.naturalHeight));
      return;
    }
    p('#0e141a', 4, -7, 32, 18); p('#8fb2cc', 7, -4, 26, 12); p('#f7f5f0', 43, -5, 14, 14);
    return;
  }

  if (kind === 'counter-haachama') {
    drawOliveCounterBase(ctx, ox, oy, wPx, true, true);
    const img = dnForgeImg('display_haachama');
    if (img) {
      // 52x25 resting cleanly (x=66..118 across 224px counter -> 8px clear of fubuki!)
      ctx.fillStyle = 'rgba(20, 14, 10, 0.28)';
      ctx.fillRect(ox + 4, oy + 10, img.naturalWidth - 4, 2);
      ctx.drawImage(img, Math.round(ox + 2), Math.round(oy + 11 - img.naturalHeight));
      return;
    }
    p('#c7323c', 7, 3, 22, 7); p('#f5cf45', 42, -6, 14, 15);
    return;
  }

  if (kind === 'counter-matsuri') {
    drawOliveCounterBase(ctx, ox, oy, wPx, true, true);
    const img = dnForgeImg('display_matsuri');
    if (img) {
      // 32x18 tucked cleanly on 1-tile slot (x=124..156 across 224px counter -> 6px clear of haachama!)
      ctx.fillStyle = 'rgba(20, 14, 10, 0.26)';
      ctx.fillRect(ox - 2, oy + 10, img.naturalWidth - 4, 2);
      ctx.drawImage(img, Math.round(ox - 4), Math.round(oy + 11 - img.naturalHeight));
      return;
    }
    p('#f2eee6', 4, 2, 24, 8); p('#d99a45', 7, -5, 16, 12);
    return;
  }

  if (kind === 'counter-aki') {
    drawOliveCounterBase(ctx, ox, oy, wPx, true, false);
    const img = dnForgeImg('display_aki');
    if (img) {
      // 66x27 right-aligned on 2-tile slot (x=158..224 across 224px counter -> zero overlap!)
      ctx.fillStyle = 'rgba(20, 14, 10, 0.28)';
      ctx.fillRect(ox, oy + 10, img.naturalWidth - 4, 2);
      ctx.drawImage(img, Math.round(ox - 2), Math.round(oy + 11 - img.naturalHeight));
      return;
    }
    p('#cf3245', 7, -6, 15, 15); p('#e69d32', 29, -4, 10, 13); p('#c79258', 48, 3, 11, 6);
    return;
  }

  if (kind === 'counter-return') {
    // 16-bit Vertical L-Return Counter Corner connecting seamlessly to north counter!
    p('rgba(10, 14, 20, 0.34)', 2, 29, 28, 4);
    p('#14110f', 1, -2, 30, 32);
    // Honey-oak butcher-block countertop turning south
    p('#c98e4f', 2, -2, 28, 17);
    p('#e3b072', 3, -1, 26, 2);
    p('#b57a3f', 2, 13, 28, 2);
    for (let ry = 3; ry < 14; ry += 4) p('#b0763c', 3, ry, 26, 1);
    p('#855326', 2, 15, 28, 1);
    // Matching olive-green coffer panel
    p('#4c633b', 2, 16, 28, 9);
    p('#627d4e', 2, 16, 28, 1);
    p('#2d3d22', 6, 18, 20, 6);
    p('#567044', 7, 19, 18, 4);
    p('#6c8a57', 7, 22, 18, 1);
    // Crimson kickplate + brass rail gleam
    p('#361014', 2, 25, 28, 1);
    p('#9e2930', 2, 26, 28, 3);
    p('#bd373f', 2, 26, 28, 1);
    p('#c99d4a', 5, 27, 22, 1);

    const img = dnForgeImg('display_tart_bottle');
    if (img) {
      ctx.fillStyle = 'rgba(20, 14, 10, 0.26)';
      ctx.fillRect(ox + 4, oy + 12, img.naturalWidth - 4, 2);
      ctx.drawImage(img, Math.round(ox + 2), Math.round(oy + 13 - img.naturalHeight));
      return;
    }
    p('#f5f2eb', 6, 3, 14, 9); p('#4ba66a', 23, 1, 4, 9);
    return;
  }

  // === ALL OTHER 16 PURE-1X ASTRA PROPS ===
  if (kind === 'kitchen-sink') {
    const img = dnForgeImg('kitchen_sink');
    if (img) {
      p('rgba(10, 14, 20, 0.30)', 7, 28, img.naturalWidth - 2, 4);
      ctx.drawImage(img, Math.round(ox + (wPx - img.naturalWidth) / 2), Math.round(oy + 30 - img.naturalHeight));
      return;
    }
    p('#0e141a', 2, 4, 60, 26); p('#c2ccd4', 3, 5, 58, 10); p('#8b98a6', 3, 16, 58, 13);
    return;
  }

  if (kind === 'deck-oven') {
    const img = dnForgeImg('deck_oven');
    if (img) {
      const dx = Math.round(ox + (wPx - img.naturalWidth) / 2);
      const dy = Math.round(oy + 31 - img.naturalHeight);
      // Warm glowing bakery spill on kitchen floor in front of deck oven
      drawDiningWarmGlow(ctx, ox + 32, oy + 32, 28, 'rgba(255, 186, 78, 0.20)', 'rgba(255, 162, 56, 0.07)');
      p('rgba(10, 14, 20, 0.32)', dx - ox + 3, 29, img.naturalWidth - 6, 4);
      ctx.drawImage(img, dx, dy);
      return;
    }
    p('#0e141a', 3, -12, 58, 42); p('#9daab5', 4, -11, 56, 40); p('#e89432', 9, -3, 34, 7); p('#e89432', 9, 11, 34, 7);
    return;
  }

  if (kind === 'sticker-fridge') {
    const img = dnForgeImg('sticker_fridge');
    if (img) {
      const dx = Math.round(ox + (wPx - img.naturalWidth) / 2);
      const dy = Math.round(oy + 31 - img.naturalHeight);
      p('rgba(10, 14, 20, 0.30)', dx - ox + 2, 29, img.naturalWidth - 4, 4);
      ctx.drawImage(img, dx, dy);
      return;
    }
    p('#0e141a', 5, -14, 54, 44); p('#b0bcc7', 6, -13, 52, 42);
    return;
  }

  if (kind === 'apple-crates') {
    const img = dnForgeImg('apple_crates');
    if (img) {
      const dx = Math.round(ox + (wPx - img.naturalWidth) / 2);
      const dy = Math.round(oy + 30 - img.naturalHeight);
      p('rgba(10, 14, 20, 0.30)', dx - ox + 2, 28, img.naturalWidth - 4, 4);
      ctx.drawImage(img, dx, dy);
      return;
    }
    p('#2d62a8', 3, 14, 26, 15); p('#b58550', 5, 1, 22, 14); p('#d63643', 8, -2, 16, 6);
    return;
  }

  if (kind === 'prep-island') {
    const img = dnForgeImg('prep_island');
    if (img) {
      const dx = Math.round(ox + (wPx - img.naturalWidth) / 2);
      const dy = Math.round(oy + 30 - img.naturalHeight);
      drawDiningShadowEllipse(ctx, ox + wPx / 2, oy + 29, 26, 4, 0.28);
      ctx.drawImage(img, dx, dy);
      return;
    }
    p('#0e141a', 3, 4, 58, 26); p('#cbd5de', 4, 5, 56, 12); p('#c79156', 9, 7, 20, 7);
    return;
  }

  if (kind === 'kitchen-barrel') {
    const img = dnForgeImg('kitchen_barrel');
    if (img) {
      const dx = Math.round(ox + (wPx - img.naturalWidth) / 2);
      const dy = Math.round(oy + 30 - img.naturalHeight);
      drawDiningShadowEllipse(ctx, ox + 16, oy + 29, 13, 4, 0.30);
      ctx.drawImage(img, dx, dy);
      return;
    }
    p('#0e141a', 5, 2, 22, 27); p('#9c6838', 6, 3, 20, 25);
    return;
  }

  if (kind === 'wall-banquette') {
    const img = dnForgeImg('wall_banquette');
    if (img) {
      const dx = Math.round(ox + wPx - img.naturalWidth); // flush inside east wall lx=15!
      const dy = Math.round(oy + 30 - img.naturalHeight);
      p('rgba(10, 14, 20, 0.32)', dx - ox + 2, 28, img.naturalWidth - 4, 4);
      ctx.drawImage(img, dx, dy);
      return;
    }
    p('#9e6a3b', 3, 3, 58, 14); p('#b8333b', 4, 13, 56, 7); p('#d1a068', 6, 21, 52, 8);
    return;
  }

  if (kind === 'apple-table-5seat') {
    const img = dnForgeImg('apple_table_5seat');
    if (img) {
      const dx = Math.round(ox + (wPx - img.naturalWidth) / 2);
      const dy = Math.round(oy + 45 - img.naturalHeight);
      drawDiningShadowEllipse(ctx, ox + wPx / 2, oy + 32, 42, 14, 0.26);
      ctx.drawImage(img, dx, dy);
      return;
    }
    p('#47a84e', 20, -4, 56, 40); p('#c9945a', 20, 0, 56, 28);
    return;
  }

  if (kind === 'west-ledge-table') {
    const img = dnForgeImg('west_ledge_table');
    if (img) {
      const dx = Math.round(ox + (wPx - img.naturalWidth) / 2);
      const dy = Math.round(oy + 30 - img.naturalHeight);
      drawDiningShadowEllipse(ctx, ox + wPx / 2, oy + 29, 28, 4, 0.28);
      ctx.drawImage(img, dx, dy);
      return;
    }
    p('#c9945a', 5, 7, 54, 14); p('#8c5b30', 8, 21, 48, 8);
    return;
  }

  if (kind === 'open-shelf') {
    const img = dnForgeImg('open_shelf');
    if (img) {
      const dx = Math.round(ox + (wPx - img.naturalWidth) / 2);
      const dy = Math.round(oy + 30 - img.naturalHeight);
      p('rgba(10, 14, 20, 0.32)', dx - ox + 2, 28, img.naturalWidth - 4, 4);
      ctx.drawImage(img, dx, dy);
      return;
    }
    p('#0e141a', 3, -10, 58, 40); p('#a87544', 4, -9, 56, 38);
    return;
  }

  if (kind === 'umbrella-stand') {
    const img = dnForgeImg('umbrella_stand');
    if (img) {
      const dx = Math.round(ox + (wPx - img.naturalWidth) / 2);
      const dy = Math.round(oy + 30 - img.naturalHeight);
      drawDiningShadowEllipse(ctx, ox + 16, oy + 29, 11, 3, 0.28);
      ctx.drawImage(img, dx, dy);
      return;
    }
    p('#9c6838', 7, 10, 18, 19); p('#56c8e8', 10, -3, 2, 14); p('#e64558', 15, -5, 2, 16);
    return;
  }

  if (kind === 'potted-plant') {
    const img = dnForgeImg('potted_plant');
    if (img) {
      const dx = Math.round(ox + (wPx - img.naturalWidth) / 2);
      const dy = Math.round(oy + 30 - img.naturalHeight);
      drawDiningShadowEllipse(ctx, ox + 16, oy + 29, 10, 3, 0.28);
      ctx.drawImage(img, dx, dy);
      return;
    }
    p('#ba5d3d', 8, 16, 16, 13); p('#3f9c48', 6, -2, 20, 18);
    return;
  }

  if (kind === 'apple-tree') {
    const img = dnForgeImg('apple_tree');
    if (img) {
      const dx = Math.round(ox + (wPx - img.naturalWidth) / 2);
      const dy = Math.round(oy + 31 - img.naturalHeight);
      drawDiningShadowEllipse(ctx, ox + 32, oy + 29, 28, 6, 0.30);
      ctx.drawImage(img, dx, dy);
      return;
    }
    p('#6e4425', 24, 3, 16, 24); p('#388f41', 10, -28, 44, 34); p('#f5cf45', 23, -38, 20, 14);
    return;
  }

  if (kind === 'bistro-table') {
    const img = dnForgeImg('bistro_table');
    if (img) {
      const dx = Math.round(ox + (wPx - img.naturalWidth) / 2);
      const dy = Math.round(oy + 31 - img.naturalHeight);
      drawDiningShadowEllipse(ctx, ox + 16, oy + 30, 20, 4, 0.28);
      ctx.drawImage(img, dx, dy);
      return;
    }
    p('#594438', 7, 9, 18, 10); p('#453c38', 2, 11, 5, 14); p('#453c38', 25, 11, 5, 14);
    return;
  }

  if (kind === 'chalkboard') {
    const img = dnForgeImg('chalkboard');
    if (img) {
      const dx = Math.round(ox + wPx - img.naturalWidth - 1); // tucked neatly left of terrace wall lx=6
      const dy = Math.round(oy + 30 - img.naturalHeight);
      drawDiningShadowEllipse(ctx, dx + img.naturalWidth / 2, oy + 29, 14, 3, 0.28);
      ctx.drawImage(img, dx, dy);
      return;
    }
    p('#784f2e', 7, 4, 18, 24); p('#242b33', 9, 7, 14, 17);
    return;
  }

  if (kind === 'cactus-planter') {
    const img = dnForgeImg('cactus_planter');
    if (img) {
      const dx = Math.round(ox + (wPx - img.naturalWidth) / 2);
      const dy = Math.round(oy + 30 - img.naturalHeight);
      drawDiningShadowEllipse(ctx, ox + 16, oy + 29, 11, 3, 0.28);
      ctx.drawImage(img, dx, dy);
      return;
    }
    p('#5c3b24', 7, 17, 18, 12); p('#2d823b', 12, -11, 8, 28);
  }
}

// =========================================================================
// 6. FULL TARAFUKU JOURNEY FACILITY RENDERER (Non-Rectangular 16x12)
// =========================================================================
function drawTarafukuDiningFacility(ctx, dining, doorsOpen = false) {
  const { x: dx, y: dy, w, h, shape, props, entrance } = dining;
  const cellAt = (lx, ly) => (lx < 0 || ly < 0 || lx >= w || ly >= h) ? '.' : shape[ly][lx];
  const isW = (lx, ly) => cellAt(lx, ly) === 'W';

  // PASS 1: Floors (Kitchen Cream Checker 'K', Dining Navy Checker 'I', SW Outdoor Patio 'T', & Door threshold 'D')
  for (let ly = 0; ly < h; ly++) {
    for (let lx = 0; lx < w; lx++) {
      const ch = cellAt(lx, ly);
      if (ch === 'K') drawDiningFloorTile(ctx, dx + lx, dy + ly, lx, ly, 'kitchen', dining);
      else if (ch === 'I' || ch === 'D') drawDiningFloorTile(ctx, dx + lx, dy + ly, lx, ly, 'dining', dining);
      else if (ch === 'T') drawDiningFloorTile(ctx, dx + lx, dy + ly, lx, ly, 'terrace', dining);
    }
  }

  // PASS 2: Walkable Floor Overlays (3 Woven Counter Mats & Stools + Red Welcome Mat)
  drawDiningFloorOverlays(ctx, dx, dy);

  // PASS 3: 8-Direction Auto-Bitmask Walls (Slate Roof + Segmented Coping + Interior/Exterior Front Walls)
  for (let ly = 0; ly < h; ly++) {
    for (let lx = 0; lx < w; lx++) {
      if (!isW(lx, ly)) continue;
      const gx = dx + lx;
      const gy = dy + ly;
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
        let wallStyle = 'exterior';
        if (southCh === 'K') wallStyle = 'interior-kitchen';
        else if (southCh === 'I') wallStyle = 'interior-red';
        drawDiningWallFront(ctx, gx, gy, lx, ly, wallStyle, edges);
      } else {
        drawDiningWallRoofBitmask(ctx, gx, gy, edges);
      }
    }
  }

  // PASS 4: North Kitchen Wall Plaque & Pendant Lamps + Front Pavilion Bistro Windows
  drawAppleWallPlaque(ctx, dx + 5, dy + 0);
  drawPendantLampOnWall(ctx, dx + 4, dy + 0);
  drawPendantLampOnWall(ctx, dx + 8, dy + 0);
  drawBistroWindow(ctx, dx + 7, dy + 11);
  drawBistroWindow(ctx, dx + 13, dy + 11);

  // PASS 5: Y-Sorted Props + Architectural Overlays (Blue Awning & Red Door Portal interleaved cleanly by row!)
  const renderQueue = [];
  for (const prop of props) {
    renderQueue.push({ sortY: prop.y, order: 1, draw: () => drawDiningProp(ctx, prop.kind, prop.x, prop.y, prop.span) });
  }
  // Blue-Gold Scalloped Awning + Ebifrion & Rosetai aligned flush inside SW terrace (lx=2.66..6.00)
  renderQueue.push({
    sortY: dy + 8,
    order: 2,
    draw: () => drawBlueAwningAndMascots(ctx, dx + 2.4, dy + 8),
  });
  // Red Double Door Entry Pavilion + Sukonbu & Cheers Mug Crest sit on ly=11 (lx=9..11)
  renderQueue.push({
    sortY: entrance.y,
    order: 2,
    draw: () => drawTarafukuEntryPortal(ctx, entrance.x - 1, entrance.y, doorsOpen),
  });

  renderQueue.sort((a, b) => (a.sortY - b.sortY) || (a.order - b.order));
  for (const item of renderQueue) item.draw();
}
