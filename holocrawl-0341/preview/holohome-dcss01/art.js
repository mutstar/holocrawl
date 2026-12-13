// HoloHome (Floor 1 Guaranteed 15x12 Fixed Facility) — Full Astra + agent-sprite-forge DCSS 32x32 Renderer
// Faithfully modeled after Hololive DREAMS (Holo-dori) HoloHome interior & exterior references:
// - Calm 32x32 + merged 64x32 large-slab warm cream-ivory veined marble lobby floor (16-variant + Wear110 scuffs)
// - 8-direction bitmask ivory manor walls, Hololive DREAMS carpets/tatami zones, and radial warm lamp glows in Canvas
// - All 18 architecture/furniture/wall fixtures rendered as 1x Astra + agent-sprite-forge PNGs (?art=code fallback preserved)

const HH_ASSET_BASE = (() => {
  const s = document.currentScript && document.currentScript.src;
  return s ? s.replace(/[^/]*$/, '') + 'assets/forge/' : 'assets/forge/';
})();
const HH_FORGE_ENABLED = new URLSearchParams(location.search).get('art') !== 'code';
const HH_FORGE_NAMES = [
  'portico', 'portico_open', 'nakayoku_plaque', 'grand_stair_left', 'downstair',
  'bookcase', 'blackboard', 'tv_corner', 'sofa_south',
  'sofa_north', 'tv_sofa', 'coffee_table', 'cafe_table',
  'kotatsu', 'planter', 'umbrella_stand', 'floor_lamp',
  'wall_window', 'wall_sconce',
  'wall_face_0', 'wall_face_1', 'wall_face_2',
  'wall_vert_0', 'wall_vert_1', 'wall_vert_2',
];
const HH_FORGE_SPRITES = {};
const HH_ASSET_LISTENERS = [];

function isHoloHomeForgeReady(name) {
  if (!HH_FORGE_ENABLED) return false;
  const img = HH_FORGE_SPRITES[name];
  return Boolean(img && img.complete && img.naturalWidth > 0);
}
function allHoloHomeSpritesComplete() {
  if (!HH_FORGE_ENABLED) return true;
  for (const n of HH_FORGE_NAMES) {
    if (!HH_FORGE_SPRITES[n] || !HH_FORGE_SPRITES[n].complete) return false;
  }
  return true;
}
function checkHoloHomeAssets() {
  if (allHoloHomeSpritesComplete()) {
    for (const fn of HH_ASSET_LISTENERS.splice(0)) fn();
  }
}
if (HH_FORGE_ENABLED) {
  for (const n of HH_FORGE_NAMES) {
    const img = new Image();
    img.onload = img.onerror = checkHoloHomeAssets;
    img.src = `${HH_ASSET_BASE}${n}.png?v=5`;
    HH_FORGE_SPRITES[n] = img;
  }
}
function whenHoloHomeAssetsReady(fn) {
  if (allHoloHomeSpritesComplete()) fn();
  else HH_ASSET_LISTENERS.push(fn);
}
window._HH_DEBUG = {
  get forgeEnabled() { return HH_FORGE_ENABLED; },
  get totalCount() { return HH_FORGE_NAMES.length; },
  get loadedCount() {
    return HH_FORGE_NAMES.filter(n => isHoloHomeForgeReady(n)).length;
  },
  get allReady() {
    return HH_FORGE_NAMES.every(n => isHoloHomeForgeReady(n));
  },
  sprites: HH_FORGE_SPRITES,
};

function hhHash(x, y, salt = 0) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(salt | 0, 2246822519)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function hhRng(seedInt) {
  let s = (seedInt >>> 0) || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 360-degree independent micro-wear fracture helper (Wear110 standard)
function drawHoloHomeCrack(p, rand, startX, startY, len, clipX, clipY, clipW, clipH, color, hiColor) {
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

// Calm Large-Slab 32x32 + Merged 64x32 Warm Antique Cream-Travertine Marble Lobby Floor
// Harmonized directly to portico.png & grand_stair_left.png weathered limestone palette (#b8ad96 / #9c917b / #cfc5ae)
// 4 subtle mineral tonal washes x 4 rotations = 16 variants; unified top-left bevel applied AFTER rotation
const HOLOHOME_FLOOR_CACHE = new Map();
function getHoloHomeMarbleSlab(variantIdx, openLeft, openRight) {
  const key = `${variantIdx}:${openLeft ? 1 : 0}:${openRight ? 1 : 0}`;
  if (HOLOHOME_FLOOR_CACHE.has(key)) return HOLOHOME_FLOOR_CACHE.get(key);
  const baseIdx = variantIdx & 3;
  const rot = (variantIdx >> 2) & 3;

  const baseCanvas = document.createElement('canvas');
  baseCanvas.width = 32;
  baseCanvas.height = 32;
  const bctx = baseCanvas.getContext('2d');
  bctx.imageSmoothingEnabled = false;
  const bp = (c, x, y, w, h) => { bctx.fillStyle = c; bctx.fillRect(x, y, w, h); };

  const baseTone = baseIdx === 0 ? '#b7ac95' : baseIdx === 1 ? '#b2a790' : baseIdx === 2 ? '#bcb19a' : '#aea38c';
  bp(baseTone, 0, 0, 32, 32);

  // Broad warm travertine stone washes + subtle antique marble veining (zero noisy bright speckling)
  if (baseIdx === 0) {
    bp('#aba089', 2, 4, 16, 12);
    bp('#c1b69f', 14, 15, 15, 13);
    bp('#9c917b', 5, 9, 8, 1);
    bp('#9c917b', 12, 10, 6, 1);
    bp('#a19680', 17, 23, 7, 1);
    bp('#c6bba4', 6, 10, 5, 1);
  } else if (baseIdx === 1) {
    bp('#bfb49d', 3, 3, 19, 10);
    bp('#a99e87', 11, 14, 17, 14);
    bp('#9a8f79', 7, 18, 9, 1);
    bp('#9a8f79', 15, 19, 5, 1);
    bp('#c4b9a2', 8, 17, 6, 1);
  } else if (baseIdx === 2) {
    bp('#ada28b', 12, 4, 16, 13);
    bp('#c2b7a0', 3, 13, 15, 14);
    bp('#9c917b', 4, 21, 8, 1);
    bp('#9c917b', 11, 22, 6, 1);
    bp('#a19680', 18, 8, 6, 1);
  } else {
    bp('#a89d86', 13, 3, 15, 14);
    bp('#bfb49d', 4, 12, 16, 15);
    bp('#998e78', 8, 7, 6, 1);
    bp('#998e78', 13, 8, 7, 1);
    bp('#9c917b', 15, 24, 8, 1);
  }

  const out = document.createElement('canvas');
  out.width = 32;
  out.height = 32;
  const octx = out.getContext('2d');
  octx.imageSmoothingEnabled = false;
  octx.save();
  octx.translate(16, 16);
  octx.rotate((rot * Math.PI) / 2);
  octx.drawImage(baseCanvas, -16, -16);
  octx.restore();

  // Apply unified warm top-left bevel and calm weathered stone grout AFTER rotation
  const op = (c, x, y, w, h) => { octx.fillStyle = c; octx.fillRect(x, y, w, h); };
  op('#ccc1aa', 0, 0, openRight ? 32 : 31, 1);
  if (!openLeft) op('#c7bca5', 0, 0, 1, 31);
  op('#8a7f6b', 0, 31, 32, 1);
  if (!openRight) op('#8a7f6b', 31, 0, 1, 32);

  HOLOHOME_FLOOR_CACHE.set(key, out);
  return out;
}

function drawHoloHomeInteriorFloor(ctx, gx, gy, lx, ly, home) {
  const left = gx * 32;
  const top = gy * 32;
  const isInterior = (x, y) => {
    if (!home || !home.shape) return true;
    if (x < 0 || y < 0 || x >= home.w || y >= home.h) return false;
    return home.shape[y][x] === 'I';
  };
  // ~48% probability horizontal 64x32 large marble slab merge across adjacent interior pairs
  const pairStartX = gx - ((gx + (gy & 1)) & 1);
  const mergedPair = (hhHash(pairStartX, gy, 173) % 100) < 48;
  const isLeftHalf = gx === pairStartX;
  const openRight = mergedPair && isLeftHalf && isInterior(lx + 1, ly);
  const openLeft = mergedPair && !isLeftHalf && isInterior(lx - 1, ly);

  const v = hhHash(gx, gy, 41) & 15;
  ctx.drawImage(getHoloHomeMarbleSlab(v, openLeft, openRight), left, top);

  // Subtle Wear110 hairline marble fracture / scuff
  const r = hhRng(hhHash(gx, gy, 97));
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  if (r() < 0.22) {
    drawHoloHomeCrack(p, r, 4 + Math.floor(r() * 24), 4 + Math.floor(r() * 24), 4 + Math.floor(r() * 5), 1, 1, 30, 30, '#6e64526e', '#d6cbb455');
  }
  // Dynamic wall-neighbor ambient drop shadows (grounds limestone walls solidly onto travertine lobby floor)
  const isW = (x, y) => {
    if (!home || !home.shape) return y === 0 || x === 0 || x === 14;
    if (x < 0 || y < 0 || x >= home.w || y >= home.h) return false;
    return home.shape[y][x] === 'W';
  };
  if (isW(lx, ly - 1)) {
    p('#14121055', 0, 0, 32, 4);
    p('#14121026', 0, 4, 32, 3);
  }
  if (isW(lx - 1, ly)) p('#1412102c', 0, 0, 3, 32);
  if (isW(lx + 1, ly)) p('#1412102c', 29, 0, 3, 32);
}

// Cached 8x8 16-bit DCSS woven pixel textile patterns (fast, crisp 1px weave matching 1-14F Astra props!)
const HH_PATTERN_CACHE = new Map();
function getHoloHomeWeavePattern(ctx, kind) {
  if (HH_PATTERN_CACHE.has(kind)) return HH_PATTERN_CACHE.get(kind);
  const c = document.createElement('canvas');
  c.width = 8;
  c.height = 8;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  const f = (col, x, y, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  if (kind === 'teal-carpet') {
    f('#386668', 0, 0, 8, 8);
    // Subtle 16-bit woven cross-hatch & velvet depth (harmonized to grand_stair_left teal runner!)
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        if ((x + y) % 4 === 0) f('#427476', x, y);
        else if ((x + y) % 4 === 2) f('#30595b', x, y);
      }
    }
    f('#2b5052', 0, 3, 8, 1);
    f('#477c7e', 2, 1, 2, 1);
    f('#477c7e', 6, 5, 2, 1);
  } else if (kind === 'crimson-rug') {
    f('#7a202c', 0, 0, 8, 8);
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        if ((x + y) % 4 === 0) f('#8c2836', x, y);
        else if ((x + y) % 4 === 2) f('#681924', x, y);
      }
    }
    f('#5e1620', 0, 4, 8, 1);
  } else if (kind === 'tatami-h') {
    f('#5e734c', 0, 0, 8, 8);
    for (let y = 0; y < 8; y += 2) {
      f('#687f54', 0, y, 8, 1);
      f('#526641', (y * 2) % 8, y + 1, 3, 1);
      f('#6e8659', ((y * 2) + 4) % 8, y, 2, 1);
    }
  } else if (kind === 'tatami-v') {
    f('#5b7049', 0, 0, 8, 8);
    for (let x = 0; x < 8; x += 2) {
      f('#657b51', x, 0, 1, 8);
      f('#4f633e', x + 1, (x * 2) % 8, 1, 3);
      f('#6c8457', x, ((x * 2) + 4) % 8, 1, 2);
    }
  }
  const pat = ctx.createPattern(c, 'repeat');
  HH_PATTERN_CACHE.set(kind, pat);
  return pat;
}

// Real Hololive DREAMS Floor Zones — Richly Woven 16-Bit DCSS Carpets & Rush Tatami
function drawHoloHomeZones(ctx, hx, hy) {
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const tealPat = getHoloHomeWeavePattern(ctx, 'teal-carpet');
  const crimPat = getHoloHomeWeavePattern(ctx, 'crimson-rug');
  const tatH = getHoloHomeWeavePattern(ctx, 'tatami-h');
  const tatV = getHoloHomeWeavePattern(ctx, 'tatami-v');

  // 1. North Central Alcove Woven Antique-Teal Landing Mat under "なかよくしろ" & Dedicated 2F Stairwell (lx=6..8, ly=1..2)
  const ax = (hx + 6) * 32 + 2;
  const ay = (hy + 1) * 32 + 2;
  const aw = 3 * 32 - 4;
  const ah = 2 * 32 - 4;
  p('#14121044', ax + 1, ay + 1, aw, ah);
  p('#1e383a', ax, ay, aw, ah);
  p('#2b4f52', ax + 1, ay + 1, aw - 2, ah - 2);
  ctx.fillStyle = tealPat;
  ctx.fillRect(ax + 2, ay + 2, aw - 4, ah - 4);
  // Weathered antique-gold ornamental inner border + corner ticks
  p('#b8a16b', ax + 4, ay + 4, aw - 8, 1);
  p('#b8a16b', ax + 4, ay + ah - 5, aw - 8, 1);
  p('#b8a16b', ax + 4, ay + 4, 1, ah - 8);
  p('#b8a16b', ax + aw - 5, ay + 4, 1, ah - 8);
  p('#7a6a44', ax + 5, ay + 5, aw - 10, 1);
  p('#7a6a44', ax + 5, ay + ah - 6, aw - 10, 1);
  for (const [cx0, cy0] of [[ax + 3, ay + 3], [ax + aw - 6, ay + 3], [ax + 3, ay + ah - 6], [ax + aw - 6, ay + ah - 6]]) {
    p('#dec89d', cx0, cy0, 3, 3);
    p('#2b4f52', cx0 + 1, cy0 + 1, 1, 1);
  }

  // 2. Center Lobby Woven Antique-Teal Lounge Carpet (lx=5..9, ly=4..8)
  const rx = (hx + 5) * 32 + 6;
  const ry = (hy + 4) * 32 - 2;
  const rw = 5 * 32 - 12;
  const rh = 5 * 32 + 4;
  p('#14121048', rx + 1, ry + 2, rw, rh);
  p('#1b3336', rx, ry, rw, rh);
  p('#2c5254', rx + 1, ry + 1, rw - 2, rh - 2);
  ctx.fillStyle = tealPat;
  ctx.fillRect(rx + 2, ry + 2, rw - 4, rh - 4);
  // Double antique-gold & deep-teal woven ornamental border frame
  p('#bda66e', rx + 4, ry + 4, rw - 8, 2);
  p('#bda66e', rx + 4, ry + rh - 6, rw - 8, 2);
  p('#bda66e', rx + 4, ry + 4, 2, rh - 8);
  p('#bda66e', rx + rw - 6, ry + 4, 2, rh - 8);
  p('#dec89d', rx + 4, ry + 4, rw - 8, 1);
  p('#dec89d', rx + 4, ry + 4, 1, rh - 8);
  p('#7d6d46', rx + 5, ry + rh - 5, rw - 9, 1);
  p('#7d6d46', rx + rw - 5, ry + 5, 1, rh - 9);
  p('#234244', rx + 6, ry + 6, rw - 12, 1);
  p('#234244', rx + 6, ry + rh - 7, rw - 12, 1);
  p('#234244', rx + 6, ry + 6, 1, rh - 12);
  p('#234244', rx + rw - 7, ry + 6, 1, rh - 12);
  // Repeating tiny woven gold diamond fretwork inside border
  for (let fx = rx + 10; fx < rx + rw - 10; fx += 8) {
    p('#9e8c6888', fx, ry + 8, 2, 1);
    p('#9e8c6888', fx, ry + rh - 9, 2, 1);
  }
  for (let fy = ry + 10; fy < ry + rh - 10; fy += 8) {
    p('#9e8c6888', rx + 8, fy, 1, 2);
    p('#9e8c6888', rx + rw - 9, fy, 1, 2);
  }
  // Subtle woven center damask frame around coffee table
  p('#2b505288', rx + 22, ry + 46, rw - 44, rh - 92);
  p('#487e8066', rx + 24, ry + 48, rw - 48, rh - 96);
  // Warm antique cream-linen fringes on left & right edges
  for (let fy = ry + 2; fy < ry + rh - 2; fy += 3) {
    p('#cdb489', rx - 2, fy, 2, 1);
    p('#867b5c', rx - 2, fy + 1, 2, 1);
    p('#cdb489', rx + rw, fy, 2, 1);
    p('#867b5c', rx + rw, fy + 1, 2, 1);
  }

  // 3. West Raised Japanese Tatami Seating Platform (lx=1..3, ly=6..8 -> walkable raised dark-walnut & woven rush deck!)
  const tx = (hx + 1) * 32 + 1;
  const ty = (hy + 6) * 32 + 1;
  const tw = 3 * 32 - 2;
  const th = 3 * 32 - 2;
  p('#14121066', tx + 2, ty + th, tw, 4);
  p('#14121044', tx + tw, ty + 2, 3, th);
  p('#141413', tx, ty, tw, th);
  // Aged dark-walnut timber curb frame harmonized to kotatsu & bookcase wood!
  p('#7d542d', tx + 1, ty + 1, tw - 2, th - 2);
  p('#9e6e3e', tx + 1, ty + 1, tw - 2, 2);
  p('#b5824a', tx + 2, ty + 1, tw - 4, 1);
  p('#593a1d', tx + 1, ty + th - 5, tw - 2, 4);
  p('#3d2612', tx + 1, ty + th - 2, tw - 2, 1);
  // Subtle wood-grain joints along curb
  for (let gx0 = tx + 14; gx0 < tx + tw - 8; gx0 += 18) {
    p('#4c3018', gx0, ty + 1, 1, 3);
    p('#4c3018', gx0 + 5, ty + th - 5, 1, 4);
  }
  // Authentic woven rush tatami mats with dark brocade heri borders
  const ix = tx + 4;
  const iy = ty + 4;
  const iw = tw - 8;
  const ih = th - 10;
  p('#263322', ix, iy, iw, ih);
  const mats = [
    [ix + 1, iy + 1, iw - 2, 26, tatH],
    [ix + 1, iy + 29, 41, ih - 30, tatV],
    [ix + 44, iy + 29, iw - 45, ih - 30, tatH],
  ];
  for (const [mx, my, mw, mh, pat] of mats) {
    ctx.fillStyle = pat;
    ctx.fillRect(mx, my, mw, mh);
    // Subtle shaded edge bevel inside heri cloth tape
    p('#778f6088', mx, my, mw, 1);
    p('#3f523388', mx, my + mh - 1, mw, 1);
    p('#3f523366', mx + mw - 1, my, 1, mh);
  }
  // Tiny woven gold brocade stitch ticks along tatami heri borders
  for (let hx0 = ix + 4; hx0 < ix + iw - 4; hx0 += 6) {
    p('#8a7d5499', hx0, iy + 27, 2, 1);
  }
  for (let hy0 = iy + 32; hy0 < iy + ih - 3; hy0 += 6) {
    p('#8a7d5499', ix + 42, hy0, 1, 2);
  }
  // Cute tiny pair of muted dusty-rose slippers resting by the front wooden step
  p('#141413', tx + tw - 18, ty + th + 1, 5, 3);
  p('#c97091', tx + tw - 17, ty + th + 1, 3, 2);
  p('#141413', tx + tw - 11, ty + th + 1, 5, 3);
  p('#c97091', tx + tw - 10, ty + th + 1, 3, 2);

  // 4. East Round Woven Antique-Teal TV Corner Rug centered under tv-corner & tv-sofa (lx=12..13, ly=4..6)
  const cx = (hx + 12) * 32 + 25;
  const cy = (hy + 5) * 32 + 22;
  const radX = 39;
  const radY = 46;
  for (let dy = -radY; dy <= radY; dy++) {
    const t = 1 - (dy * dy) / (radY * radY);
    if (t < 0) continue;
    const dx = Math.floor(Math.sqrt(t) * radX);
    p('#14121038', cx - dx + 1, cy + dy + 2, dx * 2 + 1, 1);
    p('#1b3336', cx - dx, cy + dy, dx * 2 + 1, 1);
    if (dx > 2 && Math.abs(dy) < radY - 2) {
      p('#2c5254', cx - dx + 2, cy + dy, (dx - 2) * 2 + 1, 1);
    }
    if (dx > 5 && Math.abs(dy) < radY - 5) {
      p('#bda66e', cx - dx + 4, cy + dy, (dx - 4) * 2 + 1, 1);
    }
    if (dx > 7 && Math.abs(dy) < radY - 7) {
      ctx.fillStyle = tealPat;
      ctx.fillRect(cx - dx + 6, cy + dy, (dx - 6) * 2 + 1, 1);
    }
  }

  // 5. Iconic Deep-Woven Burgundy Crimson & Antique Gold Semicircular Welcome Rug inside South Portico (lx=6..8, ly=10)
  const wcx = (hx + 7) * 32 + 16;
  const wcy = (hy + 11) * 32 - 2;
  const wrX = 42;
  const wrY = 30;
  for (let dy = -wrY; dy <= 0; dy++) {
    const t = 1 - (dy * dy) / (wrY * wrY);
    if (t < 0) continue;
    const dx = Math.floor(Math.sqrt(t) * wrX);
    p('#14121044', wcx - dx + 1, wcy + dy + 1, dx * 2 + 1, 1);
    p('#330d14', wcx - dx, wcy + dy, dx * 2 + 1, 1);
    if (dx > 2 && dy > -wrY + 2) {
      p('#bfa054', wcx - dx + 1, wcy + dy, (dx - 1) * 2 + 1, 1);
    }
    if (dx > 5 && dy > -wrY + 4) {
      p('#5e1620', wcx - dx + 4, wcy + dy, (dx - 4) * 2 + 1, 1);
    }
    if (dx > 7 && dy > -wrY + 6) {
      ctx.fillStyle = crimPat;
      ctx.fillRect(wcx - dx + 6, wcy + dy, (dx - 6) * 2 + 1, 1);
    }
  }
  // Subtle antique-gold woven star crest peek on burgundy welcome mat
  p('#c9a653', wcx - 5, wcy - 12, 10, 2);
  p('#c9a653', wcx - 3, wcy - 14, 6, 6);
  p('#eedbb3', wcx - 1, wcy - 15, 2, 8);
}

// Weathered Classical Ashlar Cream-Gold Limestone 22px Front Wall
// Sampled DIRECTLY from portico.png's 32-color Astra palette (#eedbb3 / #dec89d / #cdb489 / #b69f78 / #867b5c / #70664e / #4c422c)
function drawHoloHomeWallFront(ctx, gx, gy, lx, ly, isInterior, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  const openN = !edges || edges.openN !== false;
  const openW = Boolean(edges && edges.openW);
  const openE = Boolean(edges && edges.openE);
  const h = hhHash(gx, gy, 577);
  const v = h & 3;

  // Top 10px: Warm dark stone-slate roof recess + weathered limestone parapet coping (y=0..9)
  p('#1e1c18', 0, 0, 32, 10);
  p('#26231e', 1, 2, 30, 6);
  if (openN) {
    p('#141413', 0, 0, 32, 1);
    p('#dec89d', 0, 1, 32, 1);
    p('#b69f78', 0, 2, 32, 1);
    p('#70664e', 0, 3, 32, 1);
    p('#141413', 0, 4, 32, 1);
    for (let sx = 7; sx < 32; sx += 8) p('#867b5c', sx, 1, 1, 2);
  }
  if (openW) {
    p('#141413', 0, 0, 1, 10);
    p('#dec89d', 1, 0, 1, 10);
    p('#b69f78', 2, 0, 1, 10);
    p('#70664e', 3, 0, 1, 10);
  }
  if (openE) {
    p('#70664e', 28, 0, 1, 10);
    p('#b69f78', 29, 0, 1, 10);
    p('#dec89d', 30, 0, 1, 10);
    p('#141413', 31, 0, 1, 10);
  }

  // FULL SPRITE-FORGE MODE: seamless 3-tile gpt-6.3-astra pure-1x classical ivory limestone wall (rows 8..31)!
  const wfKey = 'wall_face_' + (((gx % 3) + 3) % 3);
  if (HH_FORGE_ENABLED && isHoloHomeForgeReady(wfKey)) {
    const wimg = HH_FORGE_SPRITES[wfKey];
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(wimg, left, top + 8);
    if (openW) {
      p('#141413', 0, 8, 1, 24);
      p('#eedbb3', 1, 9, 1, 21);
    }
    if (openE) {
      p('#70664e', 30, 9, 1, 21);
      p('#141413', 31, 8, 1, 24);
    }
    const rF = hhRng(hhHash(gx, gy, 311));
    if (rF() < 0.24) {
      drawHoloHomeCrack(p, rF, 4 + Math.floor(rF() * 24), 15 + Math.floor(rF() * 9), 4 + Math.floor(rF() * 4), 1, 13, 30, 13, '#57544280', '#eedbb366');
    }
    return;
  }

  // Carved Classical Dentil Cornice Molding matching portico.png (y=8..13)
  p('#141413', 0, 8, 32, 1);
  p('#eedbb3', 0, 9, 32, 1);
  p('#dec89d', 0, 10, 32, 2);
  for (let dx = 1; dx < 31; dx += 4) {
    p('#fbf2d4', dx, 10, 2, 1);
    p('#867b5c', dx + 2, 11, 2, 1);
  }
  p('#70664e', 0, 12, 32, 1);
  p('#4c422c', 0, 13, 32, 1);

  // 3 Staggered Courses of Weathered Carved Ashlar Limestone Blocks (y=14..26)
  const stonePalette = ['#dec89d', '#cdb489', '#d6bf93', '#c4ab80'];
  const hiPalette = ['#eedbb3', '#e6d2a8', '#eedbb3', '#dec89d'];
  const courses = [
    { y: 14, h: 4, off: 0 },
    { y: 18, h: 4, off: 8 },
    { y: 22, h: 5, off: 0 },
  ];
  for (let ci = 0; ci < courses.length; ci++) {
    const { y: cy, h: ch, off } = courses[ci];
    // Mortar bed line beneath course
    p('#867b5c', 0, cy + ch - 1, 32, 1);
    for (let bi = -1; bi < 3; bi++) {
      const bx0 = bi * 16 + off;
      const xStart = Math.max(0, bx0);
      const xEnd = Math.min(32, bx0 + 16);
      if (xEnd <= xStart) continue;
      const bw = xEnd - xStart;
      const bv = (v + ci * 3 + bi + 4) & 3;
      p(stonePalette[bv], xStart, cy, bw, ch - 1);
      // Warm carved stone catch-light on top edge of each block
      p(hiPalette[bv], xStart, cy, bw, 1);
      // Lower shadow edge just above mortar seam
      p('#b69f78', xStart, cy + ch - 2, bw, 1);
      // Vertical mortar joint between blocks
      if (bx0 > 0 && bx0 < 32) {
        p('#70664e', bx0, cy, 1, ch);
        if (bx0 + 1 < 32) p('#eedbb3', bx0 + 1, cy, 1, ch - 2);
      }
      // Subtle 1px weathered limestone grain speckles matching portico.png
      const bh = hhHash(gx * 3 + bi, gy * 3 + ci, 709);
      if (bw > 5) {
        p('#9e8c68', xStart + 2 + (bh % (bw - 4)), cy + 1 + ((bh >> 4) % Math.max(1, ch - 2)), 2, 1);
        if ((bh & 7) < 4) p('#867b5c', xStart + 1 + ((bh >> 7) % (bw - 2)), cy + Math.max(1, ch - 2), 1, 1);
      }
    }
  }
  // Subtle recessed architectural panel seam on tile boundary
  p('#867b5c66', 0, 14, 1, 13);
  p('#867b5c66', 31, 14, 1, 13);

  // Weathered Carved Limestone Plinth / Baseboard (y=27..31)
  p('#575442', 0, 27, 32, 1);
  p(isInterior ? '#dec89d' : '#cdb489', 0, 28, 32, 1);
  p(isInterior ? '#b69f78' : '#a8926e', 0, 29, 32, 1);
  for (let px0 = 8; px0 < 32; px0 += 16) p('#70664e', px0, 28, 1, 3);
  p('#575442', 0, 30, 32, 1);
  p('#141413', 0, 31, 32, 1);

  // Crisp outer edge outline & carved stone bevel on exposed stepped corner ends
  if (openW) {
    p('#141413', 0, 8, 1, 24);
    p('#eedbb3', 1, 9, 1, 21);
  }
  if (openE) {
    p('#70664e', 30, 9, 1, 21);
    p('#141413', 31, 8, 1, 24);
  }

  const r = hhRng(hhHash(gx, gy, 311));
  if (r() < 0.34) {
    drawHoloHomeCrack(p, r, 4 + Math.floor(r() * 24), 15 + Math.floor(r() * 9), 4 + Math.floor(r() * 5), 1, 13, 30, 13, '#57544299', '#eedbb377');
  }
}

// Bitmask-driven Warm Stone-Slate Roof & Weathered Carved Limestone Parapet Coping!
function drawHoloHomeWallRoofBitmask(ctx, gx, gy, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, ww, hh) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, ww, hh); };
  const { openN, openS, openW, openE, diagNW, diagNE, diagSW, diagSE } = edges;
  const rh = hhHash(gx, gy, 613);

  // Warm dark architectural stone-slate roof deck matching 1-14F dark roofs & portico stone warmth
  p('#1a1815', 0, 0, 32, 32);
  p('#23201b', 2, 2, 28, 28);
  p('#1f1c18', 5, 5, 22, 22);
  // Subtle roof slate course seam & weathered speck
  p('#2b2721', 4, 15, 24, 1);
  p('#29251f', 15, 4, 1, 24);
  if ((rh & 3) === 0) p('#2e2a23', 8 + (rh % 12), 8 + ((rh >> 4) % 12), 4, 2);

  // FULL SPRITE-FORGE MODE: HoloHome-themed 6.3 seamless scalloped royal-slate & ivory parapet vertical wall!
  const wvKey = 'wall_vert_' + (((gy % 3) + 3) % 3);
  if (HH_FORGE_ENABLED && isHoloHomeForgeReady(wvKey) && (openW || openE)) {
    const vimg = HH_FORGE_SPRITES[wvKey];
    ctx.imageSmoothingEnabled = false;
    if (openW && openE) {
      ctx.drawImage(vimg, left, top);
    } else {
      if (openW) {
        ctx.drawImage(vimg, 0, 0, 10, 32, left, top, 10, 32);
        p('#141413', 10, openN ? 4 : 0, 1, 32 - (openN ? 4 : 0) - (openS ? 4 : 0));
      }
      if (openE) {
        ctx.drawImage(vimg, 22, 0, 10, 32, left + 22, top, 10, 32);
        p('#141413', 21, openN ? 4 : 0, 1, 32 - (openN ? 4 : 0) - (openS ? 4 : 0));
      }
    }
    if (openN) {
      p('#141413', 0, 0, 32, 1);
      p('#eedbb3', 0, 1, 32, 1);
      p('#cdb489', 0, 2, 32, 1);
      p('#70664e', 0, 3, 32, 1);
      p('#141413', 0, 4, 32, 1);
      for (let sx = 7; sx < 32; sx += 8) p('#867b5c', sx, 1, 1, 2);
    }
    if (openS) {
      p('#141413', 0, 27, 32, 1);
      p('#70664e', 0, 28, 32, 1);
      p('#cdb489', 0, 29, 32, 1);
      p('#b69f78', 0, 30, 32, 1);
      p('#141413', 0, 31, 32, 1);
      for (let sx = 7; sx < 32; sx += 8) p('#70664e', sx, 29, 1, 2);
    }
    if (!openN && !openW && diagNW) { p('#70664e', 0, 0, 4, 4); p('#dec89d', 1, 1, 2, 2); p('#141413', 0, 0, 1, 1); }
    if (!openN && !openE && diagNE) { p('#70664e', 28, 0, 4, 4); p('#cdb489', 29, 1, 2, 2); p('#141413', 31, 0, 1, 1); }
    if (!openS && !openW && diagSW) { p('#70664e', 0, 28, 4, 4); p('#dec89d', 1, 29, 2, 2); p('#141413', 0, 31, 1, 1); }
    if (!openS && !openE && diagSE) { p('#70664e', 28, 28, 4, 4); p('#cdb489', 29, 29, 2, 2); p('#141413', 31, 31, 1, 1); }
    return;
  }

  if (openN) {
    p('#141413', 0, 0, 32, 1);
    p('#eedbb3', 0, 1, 32, 1);
    p('#cdb489', 0, 2, 32, 1);
    p('#70664e', 0, 3, 32, 1);
    p('#141413', 0, 4, 32, 1);
    for (let sx = 7; sx < 32; sx += 8) p('#867b5c', sx, 1, 1, 2);
  }
  if (openS) {
    p('#141413', 0, 27, 32, 1);
    p('#70664e', 0, 28, 32, 1);
    p('#cdb489', 0, 29, 32, 1);
    p('#b69f78', 0, 30, 32, 1);
    p('#141413', 0, 31, 32, 1);
    for (let sx = 7; sx < 32; sx += 8) p('#70664e', sx, 29, 1, 2);
  }
  if (openW) {
    p('#141413', 0, 0, 1, 32);
    p('#eedbb3', 1, 0, 1, 32);
    p('#cdb489', 2, 0, 1, 32);
    p('#70664e', 3, 0, 1, 32);
    p('#141413', 4, openN ? 4 : 0, 1, 32 - (openN ? 4 : 0) - (openS ? 4 : 0));
    for (let sy = 7; sy < 32; sy += 8) p('#867b5c', 1, sy, 2, 1);
  }
  if (openE) {
    p('#141413', 27, openN ? 4 : 0, 1, 32 - (openN ? 4 : 0) - (openS ? 4 : 0));
    p('#70664e', 28, 0, 1, 32);
    p('#cdb489', 29, 0, 1, 32);
    p('#b69f78', 30, 0, 1, 32);
    p('#141413', 31, 0, 1, 32);
    for (let sy = 7; sy < 32; sy += 8) p('#70664e', 29, sy, 2, 1);
  }
  // Crisp inner-corner limestone coping bevels where stepped L-corners meet open space diagonally!
  if (!openN && !openW && diagNW) { p('#70664e', 0, 0, 4, 4); p('#dec89d', 1, 1, 2, 2); p('#141413', 0, 0, 1, 1); }
  if (!openN && !openE && diagNE) { p('#70664e', 28, 0, 4, 4); p('#cdb489', 29, 1, 2, 2); p('#141413', 31, 0, 1, 1); }
  if (!openS && !openW && diagSW) { p('#70664e', 0, 28, 4, 4); p('#dec89d', 1, 29, 2, 2); p('#141413', 0, 31, 1, 1); }
  if (!openS && !openE && diagSE) { p('#70664e', 28, 28, 4, 4); p('#cdb489', 29, 29, 2, 2); p('#141413', 31, 31, 1, 1); }
}

// Weathered sage-mint & steel-blue arched window (exact 16-bit DCSS match to portico.png windows!)
function drawHoloHomeWindow(ctx, gx, gy, arched = false) {
  const left = gx * 32;
  const top = gy * 32;
  if (isHoloHomeForgeReady('wall_window')) {
    const img = HH_FORGE_SPRITES.wall_window;
    const dx = left + Math.round((32 - img.naturalWidth) / 2);
    const dy = top + Math.max(1, 30 - img.naturalHeight);
    ctx.fillStyle = 'rgba(20, 18, 16, 0.30)';
    ctx.fillRect(dx + 1, dy + img.naturalHeight - 1, img.naturalWidth - 2, 2);
    ctx.drawImage(img, dx, dy);
    return;
  }
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };

  p('#0c111744', 5, 27, 22, 2);
  if (arched) {
    p('#0c1117', 8, 9, 16, 3);
    p('#0c1117', 6, 11, 20, 2);
    p('#0c1117', 5, 12, 22, 15);
    p('#4c9e8d', 9, 10, 14, 2);
    p('#7fd4c2', 7, 11, 18, 2);
    p('#4c9e8d', 6, 13, 20, 13);
  } else {
    p('#0c1117', 5, 11, 22, 16);
    p('#4c9e8d', 6, 12, 20, 14);
    p('#7fd4c2', 6, 12, 19, 2);
  }
  p('#2d6b60', 6, 24, 20, 2);
  const panes = [[8, 14], [17, 14], [8, 20], [17, 20]];
  for (const [px, py] of panes) {
    p('#294f6b', px, py, 7, 4);
    p('#6ab5d9', px, py, 6, 3);
    p('#b5ecff', px + 1, py, 3, 2);
    p('#ffffff', px + 1, py, 1, 1);
  }
  p('#4c9e8d', 15, 14, 2, 10);
  p('#7fd4c2', 15, 14, 1, 10);
  p('#4c9e8d', 8, 18, 16, 2);
  p('#7fd4c2', 8, 18, 16, 1);
  p('#0c1117', 4, 26, 24, 3);
  p('#f2efe4', 5, 27, 22, 1);
  p('#b8b09e', 5, 28, 22, 1);
}

// Warm brass wall sconce lantern (twin-lamp bracket matching lounge.jpg & tv-corner.jpg!)
function drawHoloHomeWallSconce(ctx, gx, gy) {
  const left = gx * 32;
  const top = gy * 32;
  if (isHoloHomeForgeReady('wall_sconce')) {
    const img = HH_FORGE_SPRITES.wall_sconce;
    const dx = left + Math.round((32 - img.naturalWidth) / 2);
    const dy = top + Math.max(8, 30 - img.naturalHeight);
    const cx = dx + img.naturalWidth / 2;
    const cy = dy + Math.round(img.naturalHeight * 0.36);
    if (typeof HoloPixelLight !== 'undefined') {
      HoloPixelLight.drawGlow(ctx, cx, cy, 16, 16, ['rgba(255, 224, 138, 0.28)', 'rgba(255, 212, 118, 0.09)']);
    } else {
      const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 16);
      g.addColorStop(0, 'rgba(255, 224, 138, 0.28)');
      g.addColorStop(0.55, 'rgba(255, 212, 118, 0.09)');
      g.addColorStop(1, 'rgba(255, 212, 118, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(cx - 16, cy - 16, 32, 32);
    }
    ctx.drawImage(img, dx, dy);
    return;
  }
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };

  p('#ffe08a24', 7, 11, 18, 15);
  p('#ffe08a38', 9, 13, 14, 11);
  p('#0c1117', 11, 13, 10, 12);
  p('#8a6830', 12, 14, 8, 10);
  p('#d4ad59', 12, 14, 7, 2);
  p('#f5bd4e', 13, 16, 6, 6);
  p('#ffe89c', 14, 17, 4, 4);
  p('#ffffff', 15, 17, 2, 2);
  p('#59421d', 14, 24, 4, 2);
}

// Iconic "なかよくしろ" Balcony Crest Plaque centered on North Wall above the central alcove (3-tile span x=6..8, y=0)
function drawHoloHomeNakayokuPlaque(ctx, gx, gy) {
  const left = gx * 32;
  const top = gy * 32;
  if (isHoloHomeForgeReady('nakayoku_plaque')) {
    const img = HH_FORGE_SPRITES.nakayoku_plaque;
    const dx = left + Math.round((96 - img.naturalWidth) / 2);
    const dy = top + Math.max(10, 29 - img.naturalHeight);
    ctx.fillStyle = 'rgba(12, 17, 23, 0.30)';
    ctx.fillRect(dx + 2, dy + img.naturalHeight - 1, img.naturalWidth - 4, 2);
    ctx.drawImage(img, dx, dy);
    return;
  }
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };

  // Ivory classical balcony rail trim across all 3 tiles
  p('#0c1117', 2, 10, 92, 19);
  p('#ebe6d8', 3, 11, 90, 17);
  p('#f7f4eb', 4, 11, 88, 2);
  p('#cfc8b6', 3, 25, 90, 3);

  // Cute Holomem mascot stickers flanking the plaque (orange bear left, pink sakura right — matching lobby.jpg!)
  p('#0c1117', 8, 14, 10, 10);
  p('#e89448', 9, 15, 8, 8);
  p('#ffd68a', 11, 17, 4, 4);
  p('#0c1117', 78, 14, 10, 10);
  p('#e878a8', 79, 15, 8, 8);
  p('#ffd0e4', 81, 17, 4, 4);

  // Central iconic dark-green wood framed "なかよくしろ" plaque (x=22..73, y=13..25)
  p('#0c1117', 21, 12, 54, 14);
  p('#7a5334', 22, 13, 52, 12);
  p('#b58250', 23, 13, 50, 1);
  p('#26473b', 24, 15, 48, 8);
  p('#325c4c', 25, 16, 46, 6);
  // Crisp golden-cream pixel calligraphy strokes evoking "なかよくしろ"
  const strokes = [
    [28, 17, 5, 1], [30, 16, 1, 5], [29, 20, 3, 1],
    [36, 17, 4, 1], [38, 16, 1, 5], [41, 18, 1, 3],
    [45, 17, 4, 1], [46, 16, 1, 5], [45, 20, 4, 1],
    [52, 16, 2, 2], [51, 18, 2, 2], [52, 20, 2, 1],
    [57, 16, 1, 5], [58, 20, 3, 1],
    [64, 17, 4, 1], [67, 18, 1, 2], [64, 20, 3, 1],
  ];
  for (const [sx, sy, sw, sh] of strokes) p('#f5eed8', sx, sy, sw, sh);
}

// SIGNATURE 3-TILE CLASSICAL IVORY ARCH PORTICO ENTRANCE (anchored at (hx+6, hy+11))
function drawHoloHomePortico(ctx, gx, gy, doorsOpen) {
  const left = gx * 32;
  const top = gy * 32;
  if (isHoloHomeForgeReady('portico')) {
    const useOpenSprite = doorsOpen && isHoloHomeForgeReady('portico_open');
    const img = useOpenSprite ? HH_FORGE_SPRITES.portico_open : HH_FORGE_SPRITES.portico;
    const dx = left + Math.round((96 - img.naturalWidth) / 2);
    const dy = top + 32 - img.naturalHeight;
    // Soft exterior threshold shadow
    ctx.fillStyle = 'rgba(12, 17, 23, 0.36)';
    ctx.fillRect(dx + 2, top + 31, img.naturalWidth - 4, 3);
    // Subtle cyan glow behind Hololive play-triangle emblem at top crown
    const cx = dx + Math.round(img.naturalWidth / 2);
    const cy = dy + 11;
    if (typeof HoloPixelLight !== 'undefined') {
      HoloPixelLight.drawGlow(ctx, cx, cy, 10, 10, ['rgba(92, 230, 245, 0.28)']);
    } else {
      const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, 10);
      g.addColorStop(0, 'rgba(92, 230, 245, 0.28)');
      g.addColorStop(1, 'rgba(92, 230, 245, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(cx - 10, cy - 10, 20, 20);
    }
    if (useOpenSprite) {
      // Paint warm crimson welcome carpet & gold trim directly behind the pixel-locked transparent doorway opening!
      const ow = 26;
      const ox = left + 35;
      const oy = top + 7;
      const oh = 25;
      const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
      p('#8c2231', ox, oy, ow, oh - 3);
      p('#a82e3f', ox + 2, oy + 4, ow - 4, oh - 7);
      p('#cfa953', ox, oy + oh - 3, ow, 2);
      p('#beb8aa', ox, oy + oh - 1, ow, 2);
      p('rgba(12, 17, 23, 0.72)', ox, oy, ow, 3);
      p('rgba(12, 17, 23, 0.36)', ox, oy + 3, ow, 2);
      ctx.drawImage(img, dx, dy);
      return;
    }
    ctx.drawImage(img, dx, dy);
    if (doorsOpen) {
      // Legacy fallback if portico_open not loaded
      const ox = dx + 37;
      const oy = dy + 20;
      const ow = 22;
      const oh = 22;
      const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
      p('#8c2231', ox, oy, ow, oh - 3);
      p('#a82e3f', ox + 2, oy + 4, ow - 4, oh - 7);
      p('#cfa953', ox, oy + oh - 3, ow, 2);
      p('#beb8aa', ox, oy + oh - 1, ow, 2);
      p('rgba(12, 17, 23, 0.85)', ox, oy, ow, 3);
      p('rgba(12, 17, 23, 0.45)', ox, oy + 3, ow, 2);
      p('#0c1117', ox, oy, 4, oh);
      p('#784e2c', ox + 1, oy + 1, 2, oh - 2);
      p('#9e6c40', ox + 1, oy + 1, 1, oh - 2);
      p('#e0ba63', ox + 2, oy + 11, 1, 2);
      p('#0c1117', ox + ow - 4, oy, 4, oh);
      p('#784e2c', ox + ow - 3, oy + 1, 2, oh - 2);
      p('#54341d', ox + ow - 2, oy + 1, 1, oh - 2);
      p('#e0ba63', ox + ow - 3, oy + 11, 1, 2);
    }
    return;
  }
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };

  p('#0c111766', 1, 31, 94, 3);

  // Main raised classical ivory facade body
  p('#0c1117', 1, -9, 94, 41);
  p('#ebe6d8', 2, -8, 92, 39);
  p('#f7f4eb', 3, -8, 90, 3);
  p('#d6cfc0', 2, 25, 92, 5);
  p('#9e9788', 2, 29, 92, 2);

  // Stepped classical cornice molding
  p('#0c1117', 0, -12, 96, 5);
  p('#f7f4eb', 1, -11, 94, 2);
  p('#cfc8b8', 1, -9, 94, 1);

  // Elevated central pediment crown
  p('#0c1117', 26, -15, 44, 5);
  p('#f7f4eb', 27, -14, 42, 3);
  p('#d6cfc0', 27, -11, 42, 1);

  // Iconic glowing Holo-Cyan Play Triangle Emblem at crown center!
  p('#4cc8ec33', 41, -19, 14, 12);
  p('#0c1117', 44, -17, 2, 9);
  p('#0c1117', 46, -16, 2, 7);
  p('#0c1117', 48, -15, 2, 5);
  p('#0c1117', 50, -14, 2, 3);
  p('#38b5e0', 45, -16, 1, 7);
  p('#5ce6f5', 46, -15, 2, 5);
  p('#b8f7ff', 48, -14, 2, 3);
  p('#ffffff', 46, -14, 1, 2);

  for (const wy of [-3, 21]) {
    p('#cfc8b8', 3, wy, 26, 1);
    p('#cfc8b8', 67, wy, 26, 1);
  }

  // Paired Arched Mint-Green Sash Windows
  for (const wx of [7, 71]) {
    p('#0c1117', wx + 3, -3, 12, 2);
    p('#0c1117', wx + 1, -1, 16, 2);
    p('#0c1117', wx, 1, 18, 17);
    p('#4c9e8d', wx + 4, -2, 10, 2);
    p('#7fd4c2', wx + 2, 0, 14, 2);
    p('#4c9e8d', wx + 1, 2, 16, 15);
    p('#2b5270', wx + 3, 2, 5, 6);
    p('#5fa3c7', wx + 3, 2, 4, 5);
    p('#a8e8fa', wx + 4, 2, 2, 2);
    p('#2b5270', wx + 10, 2, 5, 6);
    p('#5fa3c7', wx + 10, 2, 4, 5);
    p('#a8e8fa', wx + 11, 2, 2, 2);
    p('#2b5270', wx + 3, 10, 5, 5);
    p('#5fa3c7', wx + 3, 10, 4, 4);
    p('#2b5270', wx + 10, 10, 5, 5);
    p('#5fa3c7', wx + 10, 10, 4, 4);
    p('#7fd4c2', wx + 8, 1, 2, 15);
    p('#7fd4c2', wx + 2, 8, 14, 2);
    p('#0c1117', wx - 1, 18, 20, 3);
    p('#f7f4eb', wx, 19, 18, 1);
  }

  // Classical Fluted Pilasters
  for (const px of [28, 61]) {
    p('#0c1117', px, -5, 7, 36);
    p('#f2efe4', px + 1, -4, 5, 34);
    p('#cfc8b8', px + 2, -2, 1, 28);
    p('#cfc8b8', px + 4, -2, 1, 28);
    p('#0c1117', px - 1, -6, 9, 3);
    p('#f7f4eb', px, -5, 7, 1);
    p('#0c1117', px - 1, 27, 9, 4);
    p('#d6cfc0', px, 28, 7, 2);
  }

  // Arched Navy-Blue & Gold "HOLO HOME" Transom Plaque
  p('#0c1117', 34, -9, 28, 2);
  p('#0c1117', 31, -7, 34, 9);
  p('#d4b468', 35, -8, 26, 2);
  p('#d4b468', 32, -6, 32, 7);
  p('#1e3154', 36, -7, 24, 2);
  p('#27406e', 33, -5, 30, 5);
  p('#f5dc93', 38, -4, 2, 3);
  p('#f5dc93', 41, -4, 3, 1);
  p('#f5dc93', 41, -2, 3, 1);
  p('#f5dc93', 45, -4, 2, 3);
  p('#5ce6f5', 48, -4, 2, 3);
  p('#f5dc93', 51, -4, 2, 3);
  p('#f5dc93', 54, -4, 3, 1);
  p('#f5dc93', 54, -2, 3, 1);
  p('#f5dc93', 58, -4, 2, 3);

  // Central Arched Door Opening
  if (!doorsOpen) {
    p('#0c1117', 35, 2, 26, 29);
    for (const lx of [36, 49]) {
      p('#6e482b', lx, 3, 11, 27);
      p('#8f5f3a', lx + 1, 4, 9, 25);
      p('#b07a4d', lx + 1, 4, 8, 2);
      p('#4f321c', lx + 2, 7, 7, 9);
      p('#7a5030', lx + 3, 8, 5, 7);
      p('#d4b468', lx + 3, 8, 5, 1);
      p('#4f321c', lx + 2, 18, 7, 9);
      p('#7a5030', lx + 3, 19, 5, 7);
    }
    p('#1a120c', 47, 3, 2, 27);
    p('#f0ca6e', 45, 16, 2, 3);
    p('#f0ca6e', 49, 16, 2, 3);
    p('#b8b09e', 35, 30, 26, 1);
  } else {
    // OPEN: Red welcome rug & warm marble threshold peeking out + D-1 ceiling shadow & folded cedar leaves!
    p('#b53143', 35, 2, 26, 24);
    p('#d9b65b', 35, 26, 26, 2);
    p('#beb8aa', 35, 28, 26, 4);
    p('#0c1117dd', 35, 2, 26, 3);
    p('#0c111777', 35, 5, 26, 3);
    p('#0c1117', 35, 2, 5, 29);
    p('#8f5f3a', 36, 3, 3, 27);
    p('#b07a4d', 36, 3, 1, 27);
    p('#f0ca6e', 38, 16, 1, 2);
    p('#0c1117', 56, 2, 5, 29);
    p('#8f5f3a', 57, 3, 3, 27);
    p('#593820', 59, 3, 1, 27);
    p('#f0ca6e', 57, 16, 1, 2);
  }
}

// Dedicated Floor 2 Downstairs Stairwell inside HoloHome (walkable 32x32 architectural descending stair)
function drawHoloHomeDownstair(ctx, gx, gy) {
  const left = gx * 32;
  const top = gy * 32;
  if (isHoloHomeForgeReady('downstair')) {
    const img = HH_FORGE_SPRITES.downstair;
    const dx = left + Math.round((32 - img.naturalWidth) / 2);
    const dy = top + Math.round((32 - img.naturalHeight) / 2);
    ctx.fillStyle = 'rgba(12, 17, 23, 0.34)';
    ctx.fillRect(dx + 1, dy + img.naturalHeight - 1, img.naturalWidth - 2, 2);
    ctx.drawImage(img, dx, dy);
    return;
  }
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };

  p('#0c111788', 1, 3, 30, 29);
  p('#0c1117', 2, 2, 28, 28);
  p('#ebe6d8', 3, 3, 26, 26);
  p('#f7f4eb', 3, 3, 25, 2);
  p('#9e9788', 3, 27, 26, 2);
  for (const [bx, by] of [[3, 3], [26, 3], [3, 26], [26, 26]]) {
    p('#d4ad59', bx, by, 3, 3);
    p('#ffe794', bx, by, 2, 1);
  }
  p('#0c1117', 6, 6, 20, 20);
  p('#111824', 7, 7, 18, 18);
  const steps = [
    { y: 7, x: 7, w: 18, h: 3, hi: '#a3b5c4', mid: '#6e8294' },
    { y: 11, x: 9, w: 16, h: 3, hi: '#879bab', mid: '#56697a' },
    { y: 15, x: 11, w: 14, h: 3, hi: '#6a7f91', mid: '#3f5161' },
    { y: 19, x: 13, w: 12, h: 3, hi: '#4c6073', mid: '#2b3947' },
    { y: 23, x: 15, w: 10, h: 2, hi: '#344557', mid: '#1c2633' },
  ];
  for (const s of steps) {
    p(s.hi, s.x, s.y, s.w, 1);
    p(s.mid, s.x, s.y + 1, s.w, s.h - 1);
    p('#0c1117', s.x, s.y + s.h, s.w, 1);
  }
  p('#5ce6f5', 14, 4, 4, 1);
}

// Unified Astra + agent-sprite-forge DCSS 32x32 Interior Furniture Props (with ?art=code fallback preserved)
const HH_PROP_FORGE_MAP = {
  'grand-stair-left': { key: 'grand_stair_left', flipX: false, baseY: 30, shadowH: 4 },
  'grand-stair-right': { key: 'grand_stair_left', flipX: true, baseY: 30, shadowH: 4 },
  'bookcase': { key: 'bookcase', flipX: false, baseY: 30, shadowH: 4, offsetX: 1 },
  'blackboard': { key: 'blackboard', flipX: false, baseY: 30, shadowH: 4 },
  'cafe-table': { key: 'cafe_table', flipX: false, baseY: 29, shadowH: 4 },
  'kotatsu': { key: 'kotatsu', flipX: false, baseY: 28, shadowH: 4 },
  'tv-corner': { key: 'tv_corner', flipX: false, baseY: 30, shadowH: 4, offsetX: -2 },
  'tv-sofa': { key: 'tv_sofa', flipX: false, baseY: 29, shadowH: 4 },
  'sofa-south': { key: 'sofa_south', flipX: false, baseY: 30, shadowH: 5 },
  'sofa-north': { key: 'sofa_north', flipX: false, baseY: 30, shadowH: 5 },
  'coffee-table': { key: 'coffee_table', flipX: false, baseY: 27, shadowH: 4 },
  'umbrella-stand': { key: 'umbrella_stand', flipX: false, baseY: 29, shadowH: 3 },
  'planter': { key: 'planter', flipX: false, baseY: 29, shadowH: 4 },
  'floor-lamp': { key: 'floor_lamp', flipX: false, baseY: 29, shadowH: 3, lampGlow: true },
};

function drawHoloHomeProp(ctx, kind, gx, gy, spanW = 1) {
  const left = gx * 32;
  const top = gy * 32;
  const spec = HH_PROP_FORGE_MAP[kind];
  if (spec && isHoloHomeForgeReady(spec.key)) {
    const img = HH_FORGE_SPRITES[spec.key];
    const footW = spanW * 32;
    const dx = left + Math.round((footW - img.naturalWidth) / 2) + (spec.offsetX || 0);
    const dy = top + spec.baseY - img.naturalHeight;
    // Soft grounded elliptical contact shadow
    ctx.save();
    ctx.fillStyle = 'rgba(12, 17, 23, 0.30)';
    ctx.beginPath();
    ctx.ellipse(
      dx + img.naturalWidth / 2,
      top + spec.baseY - 1,
      Math.max(5, Math.round(img.naturalWidth * 0.44)),
      Math.max(2, Math.round(spec.shadowH * 0.7)),
      0, 0, Math.PI * 2
    );
    ctx.fill();
    if (spec.lampGlow) {
      const gxGlow = dx + img.naturalWidth / 2;
      const gyGlow = dy + 7;
      if (typeof HoloPixelLight !== 'undefined') {
        HoloPixelLight.drawGlow(ctx, gxGlow, gyGlow, 18, 18, ['rgba(255, 235, 168, 0.38)', 'rgba(255, 218, 132, 0.12)']);
      } else {
        const g = ctx.createRadialGradient(gxGlow, gyGlow, 2, gxGlow, gyGlow, 18);
        g.addColorStop(0, 'rgba(255, 235, 168, 0.38)');
        g.addColorStop(0.55, 'rgba(255, 218, 132, 0.12)');
        g.addColorStop(1, 'rgba(255, 218, 132, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(gxGlow - 18, gyGlow - 18, 36, 36);
      }
    }
    if (spec.flipX) {
      ctx.translate(dx + img.naturalWidth, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0);
    } else {
      ctx.drawImage(img, dx, dy);
    }
    ctx.restore();
    return;
  }
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };

  if (kind === 'grand-stair-left' || kind === 'grand-stair-right') {
    // 2x1 footprint (64px wide x 38px tall): Crisp DCSS decorative grand staircase wing sweeping up cleanly to north balcony!
    const flip = kind === 'grand-stair-right';
    const px = (c, x, y, w, h) => p(c, flip ? 64 - x - w : x, y, w, h);

    px('#0c111755', 2, 27, 60, 4);
    // Stepped ivory staircase base rising neatly to the balcony plinth (y=-6..29, zero window overlap!)
    px('#0c1117', 2, 10, 60, 20);
    px('#0c1117', 16, 3, 46, 9);
    px('#0c1117', 34, -4, 28, 9);
    px('#0c1117', 46, -7, 16, 5);

    px('#e6e0d0', 3, 11, 58, 18);
    px('#d6cfc0', 3, 25, 58, 4);
    px('#e6e0d0', 17, 4, 44, 10);
    px('#e6e0d0', 35, -3, 26, 9);

    // 5 crisp ascending turquoise-teal carpeted steps
    const stepCoords = [
      { x: 5, y: 23, w: 18, h: 5 },
      { x: 14, y: 18, w: 20, h: 5 },
      { x: 24, y: 13, w: 20, h: 5 },
      { x: 34, y: 8, w: 20, h: 5 },
      { x: 44, y: 3, w: 16, h: 5 },
    ];
    for (const s of stepCoords) {
      px('#f7f4eb', s.x, s.y, s.w, 2);
      px('#4c8788', s.x + 2, s.y + 1, s.w - 4, 3);
      px('#7fd4c2', s.x + 2, s.y + 1, s.w - 4, 1);
      px('#2b5254', s.x + 2, s.y + 4, s.w - 4, 1);
    }

    // Sweeping golden-wood handrail & ivory balusters
    for (let i = 0; i < 6; i++) {
      const bx = 6 + i * 9;
      const by = 16 - i * 3;
      px('#0c1117', bx, by, 4, 8);
      px('#f2efe4', bx + 1, by + 1, 2, 6);
      px('#0c1117', bx - 2, by - 3, 12, 4);
      px('#9c6838', bx - 1, by - 2, 10, 2);
      px('#e6be6a', bx, by - 2, 8, 1);
    }
    // Golden orb newel post at foot of stairs
    px('#0c1117', 2, 14, 8, 16);
    px('#ebe6d8', 3, 17, 6, 12);
    px('#d4ad59', 3, 15, 6, 4);
    px('#ffe89c', 4, 15, 3, 2);
  } else if (kind === 'blackboard') {
    // 2x1 footprint (64px wide x 46px tall): Iconic Mint-Green Framed Holomem Sticky-Note Blackboard (lobby.jpg right-back!)
    p('#0c111755', 4, 27, 56, 4);
    // Wooden easel stand legs
    for (const lx of [10, 49]) {
      p('#0c1117', lx, 22, 5, 8);
      p('#8f5f3a', lx + 1, 23, 3, 6);
    }
    // Mint-teal rounded-corner frame with tiny Holo-triangle crest on top!
    p('#0c1117', 28, -16, 8, 5);
    p('#5ce6f5', 30, -15, 4, 3);
    p('#0c1117', 5, -12, 54, 36);
    p('#4c9e8d', 6, -11, 52, 34);
    p('#7fd4c2', 7, -11, 50, 2);
    p('#2d6b60', 6, 20, 52, 3);
    // Deep slate chalkboard surface
    p('#0c1117', 9, -8, 46, 26);
    p('#1b2b2c', 10, -7, 44, 24);
    p('#233839', 11, -6, 42, 22);
    // Colorful Holomem sticky notes pinned all over the board (matching lobby.jpg!)
    const notes = [
      [13, -4, 5, 6, '#f56c9e'], [20, -3, 6, 5, '#ffe066'], [28, -5, 5, 7, '#5ce6f5'],
      [36, -3, 6, 5, '#84e07c'], [44, -4, 6, 6, '#ff9852'],
      [15, 5, 6, 6, '#ffe066'], [23, 4, 5, 7, '#b28cff'], [31, 6, 6, 5, '#f56c9e'],
      [40, 4, 5, 6, '#5ce6f5'], [47, 7, 4, 5, '#ffffff'],
    ];
    for (const [nx, ny, nw, nh, col] of notes) {
      p('#0c111799', nx + 1, ny + 1, nw, nh);
      p(col, nx, ny, nw, nh);
      p('#ffffff66', nx, ny, nw, 1);
    }
    // Chalk tray & chalk sticks along bottom rim
    p('#d6cfc0', 14, 19, 36, 2);
    p('#ffffff', 18, 18, 4, 1);
    p('#f58cb8', 25, 18, 4, 1);
  } else if (kind === 'bookcase') {
    // 2x1 footprint (64px wide x 44px tall): Tall Mahogany Twin Bookcase (lounge.jpg & tv-corner.jpg!)
    p('#0c111766', 2, 27, 60, 4);
    p('#0c1117', 3, -14, 58, 44);
    p('#6b3f24', 4, -13, 56, 42);
    p('#9c623b', 4, -13, 55, 3);
    p('#bf8052', 5, -13, 46, 1);
    p('#472714', 57, -11, 3, 40);
    for (const bx of [6, 33]) {
      p('#26150c', bx, -8, 23, 24);
      const bookCols = ['#4cc8ec', '#e8689e', '#f0c446', '#66d18a', '#9c78f0', '#e85858', '#f2ede0'];
      for (let shelf = 0; shelf < 3; shelf++) {
        const sy = -7 + shelf * 8;
        p('#7d4c2c', bx, sy + 6, 23, 2);
        p('#a66a41', bx, sy + 6, 23, 1);
        for (let b = 0; b < 7; b++) {
          const bh = 4 + ((b * 3 + shelf + bx) % 3);
          const col = bookCols[(b + shelf * 2 + (bx > 10 ? 3 : 0)) % bookCols.length];
          p(col, bx + 1 + b * 3, sy + 6 - bh, 2, bh);
          p('#ffffff55', bx + 1 + b * 3, sy + 6 - bh, 1, 1);
        }
      }
      p('#4f2d18', bx, 18, 23, 10);
      p('#7d4c2c', bx + 1, 19, 10, 8);
      p('#7d4c2c', bx + 12, 19, 10, 8);
      p('#a66a41', bx + 2, 19, 8, 1);
      p('#a66a41', bx + 13, 19, 8, 1);
      p('#f0ca6e', bx + 9, 22, 1, 2);
      p('#f0ca6e', bx + 13, 22, 1, 2);
    }
    p('#7d4c2c', 29, -8, 4, 36);
    p('#a66a41', 30, -8, 1, 35);
  } else if (kind === 'cafe-table') {
    // 2x1 footprint (64px wide x 28px tall): Round White Cafe Table + Potted Plant + Yellow Bench Stool (lobby.jpg & lounge.jpg left!)
    p('#0c111755', 4, 24, 32, 5);
    // Pedestal legs
    p('#0c1117', 16, 17, 6, 10);
    p('#2b343d', 17, 18, 4, 8);
    // Round cream-white tabletop (x=4..35, y=4..20)
    p('#0c1117', 8, 4, 22, 17);
    p('#0c1117', 5, 6, 28, 13);
    p('#0c1117', 4, 8, 30, 9);
    p('#ebe6d8', 9, 5, 20, 14);
    p('#ebe6d8', 6, 7, 26, 10);
    p('#f7f4eb', 9, 5, 20, 5);
    p('#cfc8b6', 6, 16, 26, 2);
    // Small lush dark-pot tabletop plant (matching lounge.jpg & opposite.jpg!)
    p('#0c1117', 15, 0, 8, 10);
    p('#2d383d', 16, 5, 6, 4);
    p('#327d49', 16, 1, 6, 4);
    p('#7bd46e', 17, 1, 3, 2);
    // Book & cup on table
    p('#4cc8ec', 9, 11, 5, 3);
    p('#f2ede0', 25, 11, 3, 3);
    // Yellow-cushioned low bench right beside the round table (matching lobby.jpg left!)
    p('#0c111755', 38, 24, 22, 4);
    p('#0c1117', 40, 18, 3, 8);
    p('#0c1117', 55, 18, 3, 8);
    p('#cfc8b6', 41, 19, 1, 6);
    p('#cfc8b6', 56, 19, 1, 6);
    p('#0c1117', 38, 11, 22, 9);
    p('#e6a832', 39, 12, 20, 7);
    p('#ffd466', 40, 12, 18, 3);
    p('#b57c1c', 39, 17, 20, 2);
  } else if (kind === 'kotatsu') {
    // 2x1 footprint sitting cleanly inside the raised Tatami platform border (x=6..62)
    p('#0c111755', 14, 24, 38, 5);
    // Left & right green zabuton floor cushions tucked neatly inside the tatami mat frame
    for (const zx of [6, 52]) {
      p('#0c1117', zx, 13, 10, 11);
      p('#366b4c', zx + 1, 14, 8, 9);
      p('#54996e', zx + 2, 14, 6, 4);
      p('#234732', zx + 4, 17, 2, 2);
    }
    // Draped warm teal-green kotatsu futon blanket skirt
    p('#0c1117', 15, 9, 38, 18);
    p('#2b5c5e', 16, 11, 36, 15);
    p('#448587', 17, 11, 34, 11);
    p('#1e4244', 21, 16, 2, 9);
    p('#1e4244', 33, 17, 2, 8);
    p('#1e4244', 45, 16, 2, 9);
    // Warm square golden-oak tabletop (Shogi board + tea cup + mandarin bowl!)
    p('#0c1117', 19, 4, 30, 14);
    p('#c78d4e', 20, 5, 28, 11);
    p('#e6b373', 21, 5, 26, 4);
    p('#8f5d2c', 20, 15, 28, 2);
    p('#3b2414', 24, 8, 6, 4);
    p('#f2ede0', 33, 8, 3, 2);
    p('#1a1f24', 37, 9, 3, 2);
    p('#f59438', 42, 8, 3, 3);
  } else if (kind === 'tv-corner') {
    // 2x1 footprint (64px wide x 46px tall): Widescreen Holo-TV Console + Iconic Sakura-Pink Mini-Fridge & Black Microwave!
    p('#0c111766', 2, 27, 60, 4);
    p('#0c1117', 3, 9, 33, 21);
    p('#855632', 4, 10, 31, 19);
    p('#b57c4e', 4, 10, 30, 3);
    p('#d69c6b', 5, 10, 24, 1);
    p('#52321b', 4, 27, 31, 2);
    for (const dx of [6, 20]) {
      p('#472a16', dx, 15, 12, 10);
      p('#754a2a', dx + 1, 16, 10, 8);
      p('#a36c42', dx + 1, 16, 10, 1);
      p('#f0ca6e', dx + 4, 19, 4, 2);
    }
    // Widescreen Glowing Holo-Blue TV Monitor (matching lobby.jpg & tv-corner.jpg!)
    p('#0c1117', 16, 7, 8, 4);
    p('#475966', 17, 8, 6, 2);
    p('#0c1117', 5, -9, 30, 18);
    p('#24303b', 6, -8, 28, 16);
    p('#526675', 6, -8, 27, 1);
    p('#113554', 8, -6, 24, 12);
    p('#2874b5', 9, -5, 22, 10);
    p('#5ce6f5', 16, -3, 6, 6);
    p('#d6fbff', 18, -2, 3, 4);
    p('#7ed9f055', 9, 1, 22, 1);
    p('#54e0a8', 31, 6, 2, 1);

    // Sakura-Pink Mini-Fridge with pinned memo + Black Microwave on top!
    p('#0c1117', 37, -5, 24, 35);
    p('#e884a8', 38, -4, 22, 33);
    p('#ffbdd4', 39, -4, 16, 2);
    p('#ffbdd4', 38, -4, 2, 31);
    p('#b85478', 57, -3, 3, 32);
    p('#8f3b5b', 38, 27, 22, 2);
    p('#9c4466', 39, 5, 19, 1);
    p('#f2f7fa', 41, 8, 2, 10);
    p('#7a8f9c', 43, 8, 1, 10);
    p('#5e3244', 47, 8, 8, 9);
    p('#fff2b2', 48, 9, 6, 7);
    p('#d6b86b', 49, 12, 4, 1);
    p('#d6b86b', 49, 14, 3, 1);
    p('#4cc8ec', 50, 8, 2, 2);
    p('#0c1117', 39, -16, 20, 12);
    p('#384652', 40, -15, 18, 10);
    p('#6e8291', 40, -15, 17, 2);
    p('#121a21', 42, -12, 10, 6);
    p('#243847', 43, -11, 8, 4);
    p('#54e0a8', 54, -12, 3, 2);
    p('#c4d4de', 54, -9, 2, 2);
  } else if (kind === 'tv-sofa') {
    // 2x1 footprint (64px wide x 32px tall): Sapphire 2-seater sofa facing NORTH toward the TV (matching tv-corner.jpg!)
    p('#0c111766', 3, 25, 58, 5);
    for (const lx of [7, 53]) {
      p('#0c1117', lx, 24, 4, 5);
      p('#6e4427', lx + 1, 25, 2, 3);
    }
    p('#0c1117', 3, 2, 58, 24);
    p('#3859ad', 9, 3, 46, 6);
    p('#5c86de', 11, 3, 42, 3);
    p('#85acf5', 14, 4, 14, 1);
    p('#85acf5', 36, 4, 14, 1);
    p('#1c2f61', 31, 3, 2, 6);
    p('#243b78', 9, 9, 46, 14);
    p('#2d4991', 11, 10, 42, 11);
    p('#6e482b', 8, 23, 48, 2);
    for (const ax of [4, 51]) {
      p('#264082', ax + 1, 5, 7, 19);
      p('#4e75cc', ax + 2, 5, 5, 3);
    }
  } else if (kind === 'sofa-south') {
    // 3x1 footprint (96px wide x 34px tall): Front-facing deep sapphire plush tufted 3-seater sofa!
    p('#0c111766', 3, 26, 90, 5);
    for (const lx of [7, 85]) {
      p('#0c1117', lx, 25, 5, 5);
      p('#6e4427', lx + 1, 26, 3, 3);
    }
    p('#0c1117', 8, -2, 80, 16);
    p('#0c1117', 3, 6, 90, 21);
    p('#223873', 9, -1, 78, 15);
    p('#3354a3', 10, 0, 76, 11);
    p('#4f77cf', 12, 0, 72, 3);
    p('#759ce8', 15, 1, 20, 1);
    p('#759ce8', 41, 1, 14, 1);
    p('#759ce8', 61, 1, 20, 1);
    for (const bx of [35, 60]) p('#182854', bx, 0, 2, 13);
    for (const tx of [22, 47, 73]) {
      p('#142247', tx, 6, 2, 2);
      p('#6b93e0', tx, 5, 2, 1);
    }
    p('#1c2f61', 12, 13, 72, 10);
    for (let i = 0; i < 3; i++) {
      const cx = 13 + i * 24;
      p('#3b5eb5', cx, 14, 22, 8);
      p('#5b84db', cx + 1, 14, 20, 2);
      p('#264082', cx, 21, 22, 1);
    }
    p('#1b2b57', 8, 22, 80, 4);
    p('#2b4587', 10, 22, 76, 2);
    for (const ax of [4, 83]) {
      p('#0c1117', ax, 6, 10, 19);
      p('#2c498f', ax + 1, 7, 8, 17);
      p('#527ad1', ax + 2, 7, 6, 4);
      p('#7ba2ed', ax + 3, 8, 4, 1);
      p('#1b2e5e', ax + 1, 21, 8, 3);
    }
    p('#0c1117', 14, 8, 10, 9);
    p('#e6c97a', 15, 9, 8, 7);
    p('#fff0ba', 16, 9, 6, 2);
    p('#5ce6f5', 18, 12, 2, 2);
  } else if (kind === 'sofa-north') {
    // 3x1 footprint (96px wide x 32px tall): TRUE 3/4 BACK-VIEW tufted sofa!
    p('#0c111766', 3, 26, 90, 5);
    for (const lx of [7, 85]) {
      p('#0c1117', lx, 25, 5, 5);
      p('#6e4427', lx + 1, 26, 3, 3);
    }
    p('#0c1117', 3, 2, 90, 25);
    p('#3859ad', 10, 3, 76, 6);
    p('#5c86de', 12, 3, 72, 3);
    p('#85acf5', 16, 4, 18, 1);
    p('#85acf5', 42, 4, 12, 1);
    p('#85acf5', 62, 4, 18, 1);
    p('#1c2f61', 35, 3, 2, 6);
    p('#1c2f61', 60, 3, 2, 6);
    p('#243b78', 9, 9, 78, 15);
    p('#2d4991', 11, 10, 74, 12);
    p('#1c2e5e', 11, 22, 74, 2);
    p('#6e482b', 8, 24, 80, 2);
    p('#9c6b43', 10, 24, 76, 1);
    for (const ax of [4, 83]) {
      p('#264082', ax + 1, 5, 8, 20);
      p('#4e75cc', ax + 2, 5, 6, 3);
      p('#1b2e5e', ax + 1, 22, 8, 3);
    }
  } else if (kind === 'coffee-table') {
    // 3x1 footprint (centered 74px wide x 24px tall warm walnut lounge table matching lobby.jpg!)
    const ox = spanW >= 3 ? 11 : 6;
    const tw = spanW >= 3 ? 74 : 52;
    p('#0c111766', ox - 1, 22, tw + 2, 5);
    for (const lx of [ox + 4, ox + tw - 8]) {
      p('#0c1117', lx, 18, 4, 8);
      p('#6e4427', lx + 1, 19, 2, 6);
    }
    p('#0c1117', ox, 7, tw, 14);
    p('#8f5e38', ox + 1, 8, tw - 2, 9);
    p('#b88052', ox + 2, 8, tw - 4, 3);
    p('#663e22', ox + 1, 17, tw - 2, 3);
    p('#4a2c16', ox + 1, 19, tw - 2, 1);
    // Small potted succulent + live flyer + twin Holo-mugs
    p('#0c1117', ox + 7, 3, 9, 9);
    p('#e6e0d0', ox + 8, 7, 7, 4);
    p('#429452', ox + 8, 3, 7, 4);
    p('#84d97c', ox + 9, 4, 4, 2);
    const midX = ox + Math.floor(tw / 2) - 6;
    p('#24303d', midX, 10, 12, 5);
    p('#f2f6fa', midX + 1, 11, 10, 3);
    p('#4cc8ec', midX + 2, 11, 4, 2);
    p('#e8689e', midX + 7, 12, 3, 1);
    const mugX = ox + tw - 17;
    p('#0c1117', mugX, 6, 8, 7);
    p('#f2efe6', mugX + 1, 7, 5, 5);
    p('#6e482b', mugX + 2, 7, 3, 2);
    p('#d6cfc0', mugX + 6, 8, 1, 3);
  } else if (kind === 'umbrella-stand') {
    // 1x1 footprint (32px wide x 34px tall): Brass Umbrella Stand with colorful Holomem umbrellas (tv-corner.jpg right!)
    p('#0c111755', 4, 25, 24, 4);
    // Umbrellas sticking up above brass rack (red, cyan, cream, pink!)
    const umbs = [
      { x: 7, h: 24, c: '#e04f5f', hi: '#ff96a1' },
      { x: 12, h: 26, c: '#4cc8ec', hi: '#b5f4ff' },
      { x: 17, h: 23, c: '#f2ede0', hi: '#ffffff' },
      { x: 22, h: 25, c: '#f078b0', hi: '#ffc4df' },
    ];
    for (const u of umbs) {
      // Curved handle at top
      p('#0c1117', u.x, 26 - u.h, 4, 3);
      p('#8f5f3a', u.x + 1, 27 - u.h, 2, 2);
      // Folded canopy shaft
      p('#0c1117', u.x - 1, 29 - u.h, 5, u.h - 4);
      p(u.c, u.x, 30 - u.h, 3, u.h - 6);
      p(u.hi, u.x, 30 - u.h, 1, u.h - 8);
    }
    // Golden brass outer stand frame & drip tray
    p('#0c1117', 4, 13, 24, 3);
    p('#d4ad59', 5, 14, 22, 1);
    p('#0c1117', 4, 14, 3, 14);
    p('#0c1117', 25, 14, 3, 14);
    p('#d4ad59', 5, 14, 1, 13);
    p('#d4ad59', 26, 14, 1, 13);
    p('#0c1117', 4, 24, 24, 4);
    p('#9c7736', 5, 25, 22, 2);
    p('#e6be6a', 6, 25, 20, 1);
  } else if (kind === 'planter') {
    // 2x1 footprint (64px wide x 28px tall): Ivory architectural planter trough with lush foliage
    p('#0c111766', 3, 25, 58, 5);
    p('#0c1117', 4, 13, 56, 15);
    p('#e6e0d0', 5, 14, 54, 13);
    p('#f7f4eb', 5, 14, 54, 3);
    p('#b5ae9c', 5, 24, 54, 3);
    for (const px of [9, 34]) {
      p('#cfc8b6', px, 18, 21, 5);
      p('#e8e2d3', px + 1, 19, 19, 3);
    }
    p('#0d1a12', 4, 4, 56, 12);
    p('#0d1a12', 8, 1, 48, 4);
    p('#215433', 5, 6, 54, 9);
    p('#327d49', 7, 4, 50, 9);
    p('#4fa65b', 9, 3, 46, 7);
    for (let i = 0; i < 6; i++) {
      const fx = 10 + i * 8;
      p('#84d474', fx, 3 + (i % 2), 6, 4);
      p('#b8f09c', fx + 1, 3 + (i % 2), 3, 2);
    }
    p('#fff2b2', 16, 8, 2, 2);
    p('#9ce8f5', 32, 7, 2, 2);
    p('#f5a6c7', 48, 8, 2, 2);
  } else if (kind === 'floor-lamp') {
    // 1x1 footprint (32px wide x 52px tall): Tall Brass Globe Floor Lamp (matching lounge.jpg & tv-corner.jpg!)
    p('#0c111766', 9, 25, 14, 4);
    p('#ffe49926', 2, -24, 28, 22);
    p('#ffe49940', 6, -21, 20, 16);
    p('#0c1117', 10, 23, 12, 5);
    p('#9c7736', 11, 24, 10, 3);
    p('#e6be6a', 12, 24, 6, 1);
    p('#0c1117', 14, -8, 4, 32);
    p('#a8803b', 15, -7, 2, 30);
    p('#f0cf7d', 15, -7, 1, 29);
    // Warm glowing round glass globe shade (matching real HoloHome globe lamps!)
    p('#0c1117', 11, -22, 10, 2);
    p('#0c1117', 9, -20, 14, 10);
    p('#0c1117', 11, -10, 10, 2);
    p('#f5cc6e', 10, -19, 12, 8);
    p('#fff2c7', 11, -20, 10, 8);
    p('#ffffff', 12, -19, 5, 4);
  }
}

// Render non-rectangular Stepped Grand Manor Hololive DREAMS HoloHome (15x12) onto map context
function drawHoloHomeBuilding(ctx, home, doorsOpen) {
  const { x: hx, y: hy, w: hw, h: hh, props, stair, shape } = home;
  const cell = (lx, ly) => (lx >= 0 && ly >= 0 && lx < hw && ly < hh ? shape[ly][lx] : '.');
  const isSolid = (lx, ly) => {
    const ch = cell(lx, ly);
    return ch === 'W' || ch === 'D';
  };
  const getEdges = (lx, ly) => ({
    openN: !isSolid(lx, ly - 1),
    openS: !isSolid(lx, ly + 1),
    openW: !isSolid(lx - 1, ly),
    openE: !isSolid(lx + 1, ly),
    diagNW: !isSolid(lx - 1, ly - 1),
    diagNE: !isSolid(lx + 1, ly - 1),
    diagSW: !isSolid(lx - 1, ly + 1),
    diagSE: !isSolid(lx + 1, ly + 1),
  });

  // 1. Interior 16-variant cream-ivory veined marble lobby floor (strictly inside 'I' mask cells!)
  for (let ly = 0; ly < hh; ly++) {
    for (let lx = 0; lx < hw; lx++) {
      if (cell(lx, ly) === 'I') {
        drawHoloHomeInteriorFloor(ctx, hx + lx, hy + ly, lx, ly, home);
      }
    }
  }

  // 2. Authentic Hololive DREAMS floor zones (center turquoise carpet, crimson welcome rug, west tatami deck, east round TV rug)
  drawHoloHomeZones(ctx, hx, hy);

  // 3. Dedicated Floor 2 Downstairs Stairwell (walkable, centered under "なかよくしろ" alcove!)
  drawHoloHomeDownstair(ctx, stair.x, stair.y);

  // 4. Upper & Side Manor Walls (ly = 0..9) rendered with automatic bitmask coping & 22px ivory facades!
  for (let ly = 0; ly <= 9; ly++) {
    for (let lx = 0; lx < hw; lx++) {
      if (cell(lx, ly) !== 'W') continue;
      const edges = getEdges(lx, ly);
      const southCell = cell(lx, ly + 1);
      if (southCell === 'I' || southCell === '.') {
        drawHoloHomeWallFront(ctx, hx + lx, hy + ly, lx, ly, southCell === 'I', edges);
      } else {
        drawHoloHomeWallRoofBitmask(ctx, hx + lx, hy + ly, edges);
      }
    }
  }
  // North projecting apse gallery windows, sconces & iconic "なかよくしろ" plaque (ly=0, lx=4..10)
  drawHoloHomeWindow(ctx, hx + 4, hy, true);
  drawHoloHomeWallSconce(ctx, hx + 5, hy);
  drawHoloHomeNakayokuPlaque(ctx, hx + 6, hy);
  drawHoloHomeWallSconce(ctx, hx + 9, hy);
  drawHoloHomeWindow(ctx, hx + 10, hy, true);
  // Subtle sconces on the stepped NW & NE wing walls (ly=1)
  drawHoloHomeWallSconce(ctx, hx + 3, hy + 1);
  drawHoloHomeWallSconce(ctx, hx + 11, hy + 1);

  // 5. Interior Furniture sorted top-to-bottom (true 3/4 vertical layering!)
  const sortedProps = [...props].sort((a, b) => a.y - b.y || a.x - b.x);
  for (const pr of sortedProps) {
    drawHoloHomeProp(ctx, pr.kind, pr.x, pr.y, pr.span);
  }

  // 6. Stepped South Manor Walls (ly = 10..11) drawn AFTER interior props so SW/SE planters tuck neatly behind stepped wing walls!
  for (let ly = 10; ly < hh; ly++) {
    for (let lx = 0; lx < hw; lx++) {
      if (cell(lx, ly) !== 'W' && cell(lx, ly) !== 'D') continue;
      const edges = getEdges(lx, ly);
      const southCell = cell(lx, ly + 1);
      if (southCell === '.' || southCell === 'I') {
        drawHoloHomeWallFront(ctx, hx + lx, hy + ly, lx, ly, southCell === 'I', edges);
      } else {
        drawHoloHomeWallRoofBitmask(ctx, hx + lx, hy + ly, edges);
      }
    }
  }
  // Exterior arched mint windows on the stepped SW & SE wing facades (ly=10, lx=1 & lx=13)!
  drawHoloHomeWindow(ctx, hx + 1, hy + 10, true);
  drawHoloHomeWindow(ctx, hx + 13, hy + 10, true);
  // Exterior flanking arched mint windows & brass sconces on the projecting South Entrance Pavilion (ly=11)!
  drawHoloHomeWindow(ctx, hx + 4, hy + 11, true);
  drawHoloHomeWallSconce(ctx, hx + 5, hy + 11);
  drawHoloHomeWallSconce(ctx, hx + 9, hy + 11);
  drawHoloHomeWindow(ctx, hx + 10, hy + 11, true);

  // 7. Signature 3-Tile Classical Ivory Arch Portico Entrance (centered on projecting south bay lx=6..8, ly=11)
  drawHoloHomePortico(ctx, hx + 6, hy + 11, doorsOpen);
}
