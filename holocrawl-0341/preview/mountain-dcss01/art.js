// Gen 0 Face Mountain (0기생 페이스 마운틴) — Full Astra + agent-sprite-forge DCSS 32x32 Renderer
// Faithfully modeled after Hololive DREAMS Harmony Garden Face Mountain:
// - Non-rectangular 15x12 stratified terracotta canyon amphitheater with 16-bit eroded rock cliffs & ridge coping
// - Calm 16-variant sun-baked canyon dirt floor, carved rose-sandstone flagstone viewing plaza, and organic Y sand trail
// - Monumental 7-tile (222x86px) Gen 0 monochrome terracotta Face Rock sculpture + warm uplight spotlight beams
// - All 9 canyon props & architectural pieces rendered as 100% untouched pure-1x Astra + agent-sprite-forge PNGs (?art=code fallback preserved)

const MTN_ASSET_BASE = (() => {
  const s = document.currentScript && document.currentScript.src;
  return s ? s.replace(/[^/]*$/, '') + 'assets/forge/' : 'assets/forge/';
})();
const MTN_FORGE_ENABLED = new URLSearchParams(location.search).get('art') !== 'code';
const MTN_FORGE_NAMES = [
  'gen0_monument', 'park_gate', 'park_gate_open', 'retaining_ledge', 'canyon_stair', 'saguaro_cactus',
  'golden_torch', 'lantern_post', 'trail_sign', 'park_bench', 'canyon_boulder',
  'wall_face_0', 'wall_face_1', 'wall_face_2',
  'wall_vert_0', 'wall_vert_1', 'wall_vert_2',
];
const MTN_FORGE_SPRITES = {};
const MTN_ASSET_LISTENERS = [];

function isMountainForgeReady(name) {
  if (!MTN_FORGE_ENABLED) return false;
  const img = MTN_FORGE_SPRITES[name];
  return Boolean(img && img.complete && img.naturalWidth > 0);
}
function allMountainSpritesComplete() {
  if (!MTN_FORGE_ENABLED) return true;
  for (const n of MTN_FORGE_NAMES) {
    if (!MTN_FORGE_SPRITES[n] || !MTN_FORGE_SPRITES[n].complete) return false;
  }
  return true;
}
function checkMountainAssets() {
  if (allMountainSpritesComplete()) {
    for (const fn of MTN_ASSET_LISTENERS.splice(0)) fn();
  }
}
if (MTN_FORGE_ENABLED) {
  for (const n of MTN_FORGE_NAMES) {
    const img = new Image();
    img.onload = img.onerror = checkMountainAssets;
    img.src = `${MTN_ASSET_BASE}${n}.png?v=4`;
    MTN_FORGE_SPRITES[n] = img;
  }
}
function whenMountainAssetsReady(fn) {
  if (allMountainSpritesComplete()) fn();
  else MTN_ASSET_LISTENERS.push(fn);
}
window._MTN_DEBUG = {
  get forgeEnabled() { return MTN_FORGE_ENABLED; },
  get totalCount() { return MTN_FORGE_NAMES.length; },
  get loadedCount() {
    return MTN_FORGE_NAMES.filter(n => isMountainForgeReady(n)).length;
  },
  get allReady() {
    return MTN_FORGE_NAMES.every(n => isMountainForgeReady(n));
  },
  sprites: MTN_FORGE_SPRITES,
};

function mtnHash(x, y, salt = 0) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(salt | 0, 2246822519)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function mtnRng(seedInt) {
  let s = (seedInt >>> 0) || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 16-variant calm non-repeating warm terracotta canyon dirt & wind-swept sandstone earth (zero busy boxy squares!)
const MTN_SAND_CACHE = [];
function getMountainGrassVariant(variantIdx) {
  if (MTN_SAND_CACHE[variantIdx]) return MTN_SAND_CACHE[variantIdx];
  const baseIdx = variantIdx & 3;
  const rot = (variantIdx >> 2) & 3;
  const base = document.createElement('canvas');
  base.width = 32;
  base.height = 32;
  const ctx = base.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

  const baseTone = baseIdx === 0 ? '#875b49' : baseIdx === 1 ? '#835746' : baseIdx === 2 ? '#8b5f4d' : '#805544';
  p(baseTone, 0, 0, 32, 32);

  // Broad, subtle low-contrast sun-baked canyon dust washes & wind ripples
  if (baseIdx === 0) {
    p('#7d5241', 2, 3, 17, 11);
    p('#906451', 13, 15, 16, 13);
    p('#754b3b', 6, 11, 9, 1);
    p('#9c6e5a', 17, 23, 8, 1);
  } else if (baseIdx === 1) {
    p('#8f6250', 3, 4, 18, 10);
    p('#7b5040', 11, 15, 17, 13);
    p('#734a3a', 14, 19, 8, 1);
    p('#9b6d59', 5, 9, 7, 1);
  } else if (baseIdx === 2) {
    p('#7f5443', 11, 3, 17, 12);
    p('#916552', 3, 14, 16, 13);
    p('#744b3b', 4, 21, 9, 1);
    p('#9e705c', 18, 8, 7, 1);
  } else {
    p('#7a4f3f', 12, 3, 16, 13);
    p('#8e624f', 3, 13, 17, 14);
    p('#724939', 7, 8, 7, 1);
    p('#9b6d59', 15, 24, 8, 1);
  }

  const out = document.createElement('canvas');
  out.width = 32;
  out.height = 32;
  const octx = out.getContext('2d');
  octx.imageSmoothingEnabled = false;
  octx.save();
  octx.translate(16, 16);
  octx.rotate((rot * Math.PI) / 2);
  octx.drawImage(base, -16, -16);
  octx.restore();
  MTN_SAND_CACHE[variantIdx] = out;
  return out;
}

function drawMountainInteriorFloor(ctx, gx, gy, lx, ly, mtn) {
  const left = gx * 32;
  const top = gy * 32;
  const v = mtnHash(gx, gy, 73) & 15;
  ctx.drawImage(getMountainGrassVariant(v), left, top);

  const r = mtnRng(mtnHash(gx, gy, 193));
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };

  // Occasional terracotta canyon pebble, embedded stone chip, or tiny spiky desert agave tuft
  if (r() < 0.24) {
    const px = 5 + Math.floor(r() * 21);
    const py = 5 + Math.floor(r() * 21);
    p('#4d2b1f', px, py + 1, 3, 2);
    p('#a16550', px, py, 3, 2);
    p('#c78d77', px, py, 2, 1);
  } else if (r() < 0.14 && ly >= 6) {
    const fx = 6 + Math.floor(r() * 19);
    const fy = 6 + Math.floor(r() * 19);
    p('#1e3823', fx, fy + 1, 4, 2);
    p('#3d6e42', fx, fy, 1, 2);
    p('#548f54', fx + 2, fy - 1, 1, 3);
    p('#3d6e42', fx + 3, fy, 1, 2);
  }

  // Grounded drop shadow from adjacent stratified red-rock canyon cliff walls
  const isW = (x, y) => {
    if (!mtn || !mtn.shape) return false;
    if (x < 0 || y < 0 || x >= mtn.w || y >= mtn.h) return false;
    return mtn.shape[y][x] === 'W';
  };
  if (isW(lx, ly - 1)) {
    p('#1c0e0b60', 0, 0, 32, 5);
    p('#1c0e0b2c', 0, 5, 32, 3);
  }
  if (isW(lx - 1, ly)) p('#1c0e0b30', 0, 0, 3, 32);
  if (isW(lx + 1, ly)) p('#1c0e0b30', 29, 0, 3, 32);
}

// Smooth Continuous Sandy Canyon Approach Trail, Carved Rose-Sandstone Flagstone Viewing Plaza & Twin Astra Canyon Stairs!
function drawMountainTrailsAndTerraces(ctx, mx, my) {
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

  // Build densely sampled smooth Bezier curves so the sandy Y-trail flows organically (zero bumpy scalloped circles!)
  function sampleQuad(p0, p1, p2, steps, rStart, rEnd) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const u = 1 - t;
      const tx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const ty = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      const r = rStart + (rEnd - rStart) * t;
      pts.push([tx, ty, r]);
    }
    return pts;
  }

  const trailPts = [
    // South entry stem: gate (7.5, 10.95) -> canyon fork (7.5, 8.2)
    ...sampleQuad([7.5, 10.95], [7.5, 9.6], [7.5, 8.2], 24, 17, 21),
    // Left smooth curve: fork -> left stairway landing (5.0, 5.5)
    ...sampleQuad([7.45, 8.25], [6.0, 7.6], [5.0, 5.5], 28, 19, 20),
    // Right smooth curve: fork -> right stairway landing (10.0, 5.5)
    ...sampleQuad([7.55, 8.25], [9.0, 7.6], [10.0, 5.5], 28, 19, 20),
    // Upper stair landings connecting smoothly into the viewing plaza
    ...sampleQuad([5.0, 4.45], [5.1, 3.95], [5.6, 3.7], 14, 19, 18),
    ...sampleQuad([10.0, 4.45], [9.9, 3.95], [9.4, 3.7], 14, 19, 18),
  ];

  function paintEllipse(cx, cy, rx, ry, col) {
    for (let dy = -ry; dy <= ry; dy++) {
      const t = 1 - (dy * dy) / (ry * ry);
      if (t < 0) continue;
      const dx = Math.floor(Math.sqrt(t) * rx);
      p(col, cx - dx, cy + dy, dx * 2 + 1, 1);
    }
  }

  // Pass 1: Soft sun-baked canyon dirt transition border (no harsh cartoon black edge)
  for (let i = 0; i < trailPts.length; i++) {
    const [tx, ty, r] = trailPts[i];
    const wob = ((mtnHash(mx * 7 + i, my, 313) & 3) - 1) * 0.6;
    const rx = Math.round(r + 2 + wob);
    const ry = Math.round(r * 0.78 + 2);
    paintEllipse(Math.round((mx + tx) * 32), Math.round((my + ty) * 32), rx, ry, '#6e4738');
  }
  // Pass 2: Dusty rose-ochre outer sand slope
  for (let i = 0; i < trailPts.length; i++) {
    const [tx, ty, r] = trailPts[i];
    const wob = ((mtnHash(mx * 7 + i, my, 313) & 3) - 1) * 0.5;
    const rx = Math.round(r + wob);
    const ry = Math.round(r * 0.76);
    paintEllipse(Math.round((mx + tx) * 32), Math.round((my + ty) * 32), rx, ry, '#b38a79');
  }
  // Pass 3: Sunlit packed sandy walkway center
  for (let i = 0; i < trailPts.length; i++) {
    const [tx, ty, r] = trailPts[i];
    const rx = Math.max(4, Math.round(r - 4));
    const ry = Math.max(3, Math.round(r * 0.72 - 3));
    paintEllipse(Math.round((mx + tx) * 32), Math.round((my + ty) * 32), rx, ry, '#c7a08f');
  }

  // Subtle desert wind-rippled sand texture & dusty edge dither
  const rTrail = mtnRng(mtnHash(mx, my, 881));
  for (let i = 0; i < trailPts.length; i += 2) {
    const [tx, ty, r] = trailPts[i];
    const cx = Math.round((mx + tx) * 32);
    const cy = Math.round((my + ty) * 32);
    for (let g = 0; g < 2; g++) {
      const gx = cx + Math.floor((rTrail() - 0.5) * r * 1.5);
      const gy = cy + Math.floor((rTrail() - 0.5) * r * 1.0);
      p(rTrail() < 0.5 ? '#a37b6a' : '#d8b7a7', gx, gy, 2, 1);
    }
  }

  // Natural flat rounded sandstone stepping stones partially buried flush in the canyon sand!
  function drawEmbeddedSteppingStone(cx, cy, rx, ry, idx) {
    // Soft sand-shadow rim only on lower-right (partially buried in sand, zero harsh box outline!)
    paintEllipse(cx + 1, cy + 1, rx, ry, '#8c6352');
    // Main flat weathered sandstone body
    paintEllipse(cx, cy, rx, ry, '#b5846e');
    // Sunlit worn top stone surface
    paintEllipse(cx, cy - 1, Math.max(2, rx - 1), Math.max(1, ry - 1), '#c99b86');
    // Subtle top catch-light & sand-dusted mineral grain
    p('#dab29f', cx - Math.max(1, rx - 3), cy - Math.max(1, ry - 1), Math.max(2, rx + 1), 1);
    p('#9c6e5b', cx + ((idx & 1) ? 1 : -2), cy, 2, 1);
    // Tiny drifted sand speckles overlapping the stone rim so it feels embedded in the trail
    p('#c7a08f', cx - rx, cy, 2, 1);
    p('#c7a08f', cx + rx - 1, cy - 1, 2, 1);
    // Occasional tiny companion pebble beside the flagstone
    if ((idx & 1) === 0) {
      const px = cx + rx + 2;
      const py = cy + 1;
      p('#8c6352', px, py + 1, 3, 1);
      p('#bf917c', px, py, 3, 1);
    }
  }

  const stones = [
    [7.45, 10.15, 6, 3], [7.6, 9.35, 5, 3], [7.35, 8.55, 6, 3],
    [6.35, 7.65, 5, 3], [5.55, 6.9, 6, 3], [5.1, 6.1, 5, 3],
    [8.65, 7.65, 5, 3], [9.45, 6.9, 6, 3], [9.9, 6.1, 5, 3],
    [5.15, 4.1, 5, 3], [9.85, 4.1, 5, 3],
  ];
  for (let si = 0; si < stones.length; si++) {
    const [sx, sy, rx, ry] = stones[si];
    drawEmbeddedSteppingStone(Math.round((mx + sx) * 32), Math.round((my + sy) * 32), rx, ry, si);
  }

  // 2. Carved Weathered Rose-Sandstone Flagstone Viewing Plaza beneath the 5 Gen 0 Carved Rock Faces (lx=3..11, ly=2..3)
  const ox = (mx + 3) * 32 + 4;
  const oy = (my + 2) * 32 - 2;
  const ow = 9 * 32 - 8;
  const oh = 2 * 32 - 2;
  p('#3b1f1755', ox + 1, oy + 2, ow, oh + 1);
  p('#4d2a20', ox - 1, oy - 1, ow + 2, oh + 2);
  p('#c9a291', ox, oy, ow, oh);
  // Staggered carved rose-sandstone plaza flagstone slabs (32x16 / 48x16 calm paving courses — zero flat digital box!)
  const slabTones = ['#cca594', '#c49c8b', '#d1ab9a', '#bf9786'];
  const rowHs = [15, 16, 16, oh - 47];
  let curY = oy + 2;
  for (let ri = 0; ri < rowHs.length; ri++) {
    const rh = rowHs[ri];
    const off = (ri & 1) ? 16 : 0;
    p('#9c7565', ox + 2, curY + rh - 1, ow - 4, 1);
    for (let sx = -off; sx < ow - 4; sx += 32) {
      const x0 = ox + 2 + Math.max(0, sx);
      const x1 = ox + 2 + Math.min(ow - 4, sx + 32);
      const sw = x1 - x0;
      if (sw <= 0) continue;
      const sh = mtnHash(mx + (sx >> 4), my + ri, 449);
      p(slabTones[sh & 3], x0, curY, sw, rh - 1);
      p('#dbb9a9', x0, curY, sw, 1);
      if (sx > 0) {
        p('#9c7565', x0, curY, 1, rh);
        if (sw > 2) p('#d9b6a6', x0 + 1, curY, 1, rh - 2);
      }
      if (sw > 8) {
        p('#b38b7a', x0 + 3 + (sh % (sw - 6)), curY + 3 + ((sh >> 4) % Math.max(1, rh - 5)), 3, 1);
      }
    }
    curY += rh;
  }
  // Carved sandstone perimeter terrace curb
  p('#e0bfb0', ox, oy, ow, 2);
  p('#d6b3a3', ox, oy, 2, oh);
  p('#9e7463', ox, oy + oh - 2, ow, 2);
  p('#9e7463', ox + ow - 2, oy, 2, oh);

  // Carved terracotta & antique-gold sun-star compass mosaic inlaid at the plaza center (lx=7.5, ly=2.9)
  const mcx = (mx + 7) * 32 + 16;
  const mcy = (my + 2) * 32 + 30;
  p('#4f2a20', mcx - 12, mcy - 10, 24, 20);
  p('#c49885', mcx - 11, mcy - 9, 22, 18);
  p('#dbbaa9', mcx - 10, mcy - 8, 20, 1);
  p('#8c5340', mcx - 9, mcy - 7, 18, 14);
  p('#b88974', mcx - 8, mcy - 6, 16, 12);
  p('#784231', mcx - 2, mcy - 6, 4, 12);
  p('#784231', mcx - 7, mcy - 2, 14, 4);
  p('#cfa15f', mcx - 2, mcy - 2, 4, 4);
  p('#f0cf8e', mcx - 1, mcy - 1, 2, 2);

  // 3. TWIN WALKABLE CANYON STAIRWAYS ascending through the retaining ledge (4..5, 5) & (9..10, 5)!
  for (const stX of [4, 9]) {
    const sx = (mx + stX) * 32;
    const sy = (my + 5) * 32;
    if (isMountainForgeReady('canyon_stair')) {
      const img = MTN_FORGE_SPRITES.canyon_stair;
      const dx = sx + Math.round((64 - img.naturalWidth) / 2);
      const dy = sy + Math.round((32 - img.naturalHeight) / 2);
      p('#1c0e0b55', dx + 1, dy + img.naturalHeight - 1, img.naturalWidth - 2, 3);
      ctx.drawImage(img, dx, dy);
    } else {
      p('#1c0e0b', sx, sy, 64, 32);
      p('#4a2d1e', sx + 1, sy + 1, 5, 30);
      p('#7a4e36', sx + 2, sy + 1, 3, 29);
      p('#4a2d1e', sx + 58, sy + 1, 5, 30);
      p('#7a4e36', sx + 59, sy + 1, 3, 29);
      for (let s = 0; s < 5; s++) {
        const y = sy + 1 + s * 6;
        p('#c79578', sx + 6, y, 52, 2);
        p('#99694f', sx + 6, y + 2, 52, 3);
        p('#472a1d', sx + 6, y + 5, 52, 1);
        p('#5e3927', sx + 19 + (s % 2) * 18, y, 1, 5);
      }
    }
  }
}

// 16-Bit DCSS Stratified Red-Rock Terracotta Canyon Cliff Wall (sampled directly from gen0-busts & park_gate palette!)
function drawMountainCliffFront(ctx, gx, gy, lx, ly, isInterior, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  const openN = !edges || edges.openN !== false;
  const openW = Boolean(edges && edges.openW);
  const openE = Boolean(edges && edges.openE);
  const h = mtnHash(gx, gy, 541);
  const v = h & 3;

  // Top 10px: Warm dark terracotta-slate mesa ridge deck + segmented rocky coping (y=0..9)
  p('#22110e', 0, 0, 32, 10);
  p('#2e1814', 1, 2, 30, 6);
  if (openN) {
    p('#170a08', 0, 0, 32, 1);
    p('#cf8a72', 0, 1, 32, 1);
    p('#9e533d', 0, 2, 32, 1);
    p('#5e2b1d', 0, 3, 32, 1);
    p('#170a08', 0, 4, 32, 1);
    for (let sx = 7; sx < 32; sx += 8) p('#471f15', sx, 1, 1, 2);
  }
  if (openW) {
    p('#170a08', 0, 0, 1, 10);
    p('#cf8a72', 1, 0, 1, 10);
    p('#9e533d', 2, 0, 1, 10);
    p('#5e2b1d', 3, 0, 1, 10);
  }
  if (openE) {
    p('#5e2b1d', 28, 0, 1, 10);
    p('#9e533d', 29, 0, 1, 10);
    p('#c47d66', 30, 0, 1, 10);
    p('#170a08', 31, 0, 1, 10);
  }

  // FULL SPRITE-FORGE MODE: seamless 3-tile gpt-6.3-astra pure-1x stratified red-rock canyon cliff wall (rows 8..31)!
  const wfKey = 'wall_face_' + (((gx % 3) + 3) % 3);
  if (MTN_FORGE_ENABLED && isMountainForgeReady(wfKey)) {
    const wimg = MTN_FORGE_SPRITES[wfKey];
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(wimg, left, top + 8);
    if (openW) {
      p('#170a08', 0, 8, 1, 24);
      p('#d6977e', 1, 9, 1, 21);
    }
    if (openE) {
      p('#4a1f14', 30, 9, 1, 21);
      p('#170a08', 31, 8, 1, 24);
    }
    return;
  }

  // Sunlit Eroded Sandstone Cliff Rim Overhang Cap (y=8..13)
  p('#170a08', 0, 8, 32, 1);
  p('#dba088', 0, 9, 32, 1);
  p('#c27b61', 0, 10, 32, 2);
  for (let cx = 0; cx < 32; cx += 8) {
    p('#e6b29c', cx + 1, 9, 6, 1);
    p('#662e1f', cx, 9, 1, 3);
    if (cx + 1 < 32) p('#ad634a', cx + 1, 11, 5, 1);
  }
  p('#59281b', 0, 12, 32, 1);
  p('#3b1910', 0, 13, 32, 1);

  // 3 Staggered Stratified Red-Rock Terracotta Sandstone Courses (y=14..26)
  const rockTones = ['#994c36', '#8c432e', '#a3543d', '#823d2a'];
  const rockHi = ['#c4785e', '#b86c53', '#cc8268', '#b0644c'];
  const courses = [
    { y: 14, h: 4, off: 0 },
    { y: 18, h: 4, off: 8 },
    { y: 22, h: 5, off: 0 },
  ];
  for (let ci = 0; ci < courses.length; ci++) {
    const { y: cy, h: ch, off } = courses[ci];
    p('#4a2015', 0, cy + ch - 1, 32, 1);
    for (let bi = -1; bi < 3; bi++) {
      const bx0 = bi * 16 + off;
      const xStart = Math.max(0, bx0);
      const xEnd = Math.min(32, bx0 + 16);
      if (xEnd <= xStart) continue;
      const bw = xEnd - xStart;
      const bh = mtnHash(gx * 5 + bi, gy * 5 + ci, 719);
      const bv = (v + ci * 3 + bi + 4) & 3;
      p(rockTones[bv], xStart, cy, bw, ch - 1);
      p(rockHi[bv], xStart, cy, bw, 1);
      p('#6e3222', xStart, cy + ch - 2, bw, 1);
      // Natural vertical rock fissure seam + sunlit sandstone bevel
      if (bx0 > 0 && bx0 < 32) {
        p('#421c12', bx0, cy, 1, ch);
        if (bx0 + 1 < 32) p('#cf8a70', bx0 + 1, cy, 1, ch - 2);
      }
      // Horizontal ochre sedimentary vein streaks & desert sandstone speckles
      if (bw > 6) {
        const sx = xStart + 2 + (bh % (bw - 4));
        const sy = cy + 1 + ((bh >> 4) % Math.max(1, ch - 2));
        p((bh & 1) ? '#d69980' : '#5e291b', sx, sy, 3, 1);
        if ((bh & 7) < 3) p('#4a1f14', xStart + 1 + ((bh >> 7) % (bw - 2)), cy + Math.max(1, ch - 2), 2, 1);
      }
    }
  }

  // Dark Terracotta Talus Base Plinth Blocks (y=27..31)
  p('#3b1810', 0, 27, 32, 1);
  p('#9e553e', 0, 28, 32, 1);
  for (let bx = 0; bx < 32; bx += 16) {
    const gv = ((bx >> 4) + v) & 1;
    p(gv ? '#662d1e' : '#592619', bx, 29, 16, 2);
    p('#8a4632', bx + 1, 28, 14, 1);
    p('#38160e', bx, 28, 1, 3);
    p('#421b12', bx, 30, 16, 1);
  }
  p('#170a08', 0, 31, 32, 1);

  if (openW) {
    p('#170a08', 0, 8, 1, 24);
    p('#d6977e', 1, 9, 1, 21);
  }
  if (openE) {
    p('#4a1f14', 30, 9, 1, 21);
    p('#170a08', 31, 8, 1, 24);
  }
}

// 8-Neighbor Bitmask Stratified Terracotta Canyon Ridge Roof Cap
function drawMountainCliffRoofBitmask(ctx, gx, gy, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, ww, hh) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, ww, hh); };
  const { openN, openS, openW, openE, diagNW, diagNE, diagSW, diagSE } = edges;
  const rh = mtnHash(gx, gy, 521);

  p('#1f100d', 0, 0, 32, 32);
  p('#2c1713', 2, 2, 28, 28);
  p('#261310', 5, 5, 22, 22);
  // Subtle mesa sedimentary ridge lines
  p('#381e18', 5, 14, 22, 1);
  p('#361c17', 15, 5, 1, 22);
  if ((rh & 3) === 0) p('#42231c', 7 + (rh % 12), 7 + ((rh >> 4) % 12), 5, 2);

  // FULL SPRITE-FORGE MODE: Face Mountain red-rock canyon mesa ridge 6.3 seamless vertical wall!
  const wvKey = 'wall_vert_' + (((gy % 3) + 3) % 3);
  if (MTN_FORGE_ENABLED && isMountainForgeReady(wvKey) && (openW || openE)) {
    const vimg = MTN_FORGE_SPRITES[wvKey];
    ctx.imageSmoothingEnabled = false;
    if (openW && openE) {
      ctx.drawImage(vimg, left, top);
    } else {
      if (openW) {
        ctx.drawImage(vimg, 0, 0, 10, 32, left, top, 10, 32);
        p('#170a08', 10, openN ? 4 : 0, 1, 32 - (openN ? 4 : 0) - (openS ? 4 : 0));
      }
      if (openE) {
        ctx.drawImage(vimg, 22, 0, 10, 32, left + 22, top, 10, 32);
        p('#170a08', 21, openN ? 4 : 0, 1, 32 - (openN ? 4 : 0) - (openS ? 4 : 0));
      }
    }
    if (openN) {
      p('#170a08', 0, 0, 32, 1);
      p('#d6977e', 0, 1, 32, 1);
      p('#a85b44', 0, 2, 32, 1);
      p('#5e2b1d', 0, 3, 32, 1);
      p('#170a08', 0, 4, 32, 1);
      for (let sx = 7; sx < 32; sx += 8) p('#471f15', sx, 1, 1, 2);
    }
    if (openS) {
      p('#170a08', 0, 27, 32, 1);
      p('#5e2b1d', 0, 28, 32, 1);
      p('#a85b44', 0, 29, 32, 1);
      p('#8f4934', 0, 30, 32, 1);
      p('#170a08', 0, 31, 32, 1);
      for (let sx = 7; sx < 32; sx += 8) p('#471f15', sx, 29, 1, 2);
    }
    if (!openN && !openW && diagNW) { p('#5e2b1d', 0, 0, 4, 4); p('#cf8a72', 1, 1, 2, 2); p('#170a08', 0, 0, 1, 1); }
    if (!openN && !openE && diagNE) { p('#5e2b1d', 28, 0, 4, 4); p('#b56b52', 29, 1, 2, 2); p('#170a08', 31, 0, 1, 1); }
    if (!openS && !openW && diagSW) { p('#5e2b1d', 0, 28, 4, 4); p('#cf8a72', 1, 29, 2, 2); p('#170a08', 0, 31, 1, 1); }
    if (!openS && !openE && diagSE) { p('#5e2b1d', 28, 28, 4, 4); p('#b56b52', 29, 29, 2, 2); p('#170a08', 31, 31, 1, 1); }
    return;
  }

  if (openN) {
    p('#170a08', 0, 0, 32, 1);
    p('#d6977e', 0, 1, 32, 1);
    p('#a85b44', 0, 2, 32, 1);
    p('#5e2b1d', 0, 3, 32, 1);
    p('#170a08', 0, 4, 32, 1);
    for (let sx = 7; sx < 32; sx += 8) p('#471f15', sx, 1, 1, 2);
  }
  if (openS) {
    p('#170a08', 0, 27, 32, 1);
    p('#5e2b1d', 0, 28, 32, 1);
    p('#a85b44', 0, 29, 32, 1);
    p('#8f4934', 0, 30, 32, 1);
    p('#170a08', 0, 31, 32, 1);
    for (let sx = 7; sx < 32; sx += 8) p('#471f15', sx, 29, 1, 2);
  }
  if (openW) {
    p('#170a08', 0, 0, 1, 32);
    p('#d6977e', 1, 0, 1, 32);
    p('#a85b44', 2, 0, 1, 32);
    p('#5e2b1d', 3, 0, 1, 32);
    p('#170a08', 4, openN ? 4 : 0, 1, 32 - (openN ? 4 : 0) - (openS ? 4 : 0));
    for (let sy = 7; sy < 32; sy += 8) p('#471f15', 1, sy, 2, 1);
  }
  if (openE) {
    p('#170a08', 27, openN ? 4 : 0, 1, 32 - (openN ? 4 : 0) - (openS ? 4 : 0));
    p('#5e2b1d', 28, 0, 1, 32);
    p('#a85b44', 29, 0, 1, 32);
    p('#8f4934', 30, 0, 1, 32);
    p('#170a08', 31, 0, 1, 32);
    for (let sy = 7; sy < 32; sy += 8) p('#471f15', 29, sy, 2, 1);
  }
  if (!openN && !openW && diagNW) { p('#5e2b1d', 0, 0, 4, 4); p('#cf8a72', 1, 1, 2, 2); p('#170a08', 0, 0, 1, 1); }
  if (!openN && !openE && diagNE) { p('#5e2b1d', 28, 0, 4, 4); p('#b56b52', 29, 1, 2, 2); p('#170a08', 31, 0, 1, 1); }
  if (!openS && !openW && diagSW) { p('#5e2b1d', 0, 28, 4, 4); p('#cf8a72', 1, 29, 2, 2); p('#170a08', 0, 31, 1, 1); }
  if (!openS && !openE && diagSE) { p('#5e2b1d', 28, 28, 4, 4); p('#b56b52', 29, 29, 2, 2); p('#170a08', 31, 31, 1, 1); }
}

// =================================================================================================
// THE MONUMENTAL 7-TILE (222x86px) HOLOLIVE DREAMS TERRACOTTA FACE ROCK MONUMENT!
//   - Preserves the likeness-locked 5 Gen 0 monochrome terracotta stone heads (Sora · Roboco · AZKi · Miko · Suisei)
//   - Enhanced with warm radial uplight beams from the 7 ground spotlights illuminating the carved sandstone rock!
// =================================================================================================
function drawGen0FaceMonument(ctx, gx, gy) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };

  // Rich grounded canyon shadow cast onto the carved rose-sandstone viewing plaza
  p('#3b1a1266', 1, 31, 222, 6);
  p('#3b1a1238', 5, 36, 214, 3);

  // 1. Monolithic 7-tile Stratified Canyon Sandstone Face Mountain (Pure-1x gpt-6.3-astra OR ?art=code matrix fallback!)
  if (isMountainForgeReady('gen0_monument')) {
    const mImg = MTN_FORGE_SPRITES.gen0_monument;
    const mdx = left + Math.round((7 * 32 - mImg.naturalWidth) / 2);
    const mdy = top + 32 - mImg.naturalHeight;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(mImg, mdx, mdy);
  } else if (typeof drawFaceMountainMonumentMatrix === 'function') {
    // Subtle Clifftop Wooden Observation Railing peeking behind code-matrix rock ridge valleys
    for (const [rx, ry, rw] of [[76, -32, 16], [122, -32, 15]]) {
      p('#1c0e0b', rx, ry, rw, 7);
      p('#7a4e36', rx + 1, ry + 1, rw - 2, 1);
      p('#5c3824', rx + 1, ry + 4, rw - 2, 1);
    }
    drawFaceMountainMonumentMatrix(ctx, left + 1, top - 52, 1);
  }

  // 3. Seven Ground Uplight Spotlights casting soft warm radial uplight beams onto the monument base!
  for (let i = 0; i < 7; i++) {
    const sx = 16 + i * 31;
    const gxGlow = left + sx + 3.5;
    const gyGlow = top + 24;
    if (typeof HoloPixelLight !== 'undefined') {
      HoloPixelLight.drawGlow(ctx, gxGlow, gyGlow - 6, 22, 22, ['rgba(255, 238, 178, 0.24)', 'rgba(255, 220, 145, 0.08)'], { clipRect: [gxGlow - 22, gyGlow - 32, 44, 42] });
    } else {
      const g = ctx.createRadialGradient(gxGlow, gyGlow, 2, gxGlow, gyGlow - 10, 22);
      g.addColorStop(0, 'rgba(255, 238, 178, 0.24)');
      g.addColorStop(0.55, 'rgba(255, 220, 145, 0.08)');
      g.addColorStop(1, 'rgba(255, 220, 145, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(gxGlow - 22, gyGlow - 32, 44, 42);
    }
    p('#1c0e0b66', sx - 1, 35, 9, 3);
    p('#12151a', sx, 30, 7, 6);
    p('#2c333d', sx + 1, 31, 5, 4);
    p('#607082', sx + 1, 31, 2, 3);
    p('#ffefb8', sx + 1, 30, 5, 2);
    p('#ffffff', sx + 2, 30, 3, 1);
  }
}

// Mid-Terrace Terracotta Canyon Retaining Cliff + Rustic Dark-Wood X-Braced Fence (Pure-1x Astra + fallback)
function drawMountainRetainingLedge(ctx, gx, gy, spanW = 3) {
  const left = gx * 32;
  const top = gy * 32;
  const wPx = spanW * 32;
  if (isMountainForgeReady('retaining_ledge')) {
    const img = MTN_FORGE_SPRITES.retaining_ledge;
    const dx = left + Math.round((wPx - img.naturalWidth) / 2);
    const dy = top + 30 - img.naturalHeight;
    ctx.fillStyle = 'rgba(28, 14, 11, 0.36)';
    ctx.fillRect(dx + 1, top + 28, img.naturalWidth - 2, 4);
    ctx.drawImage(img, dx, dy);
    return;
  }
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };

  p('#1c0e0b55', 1, 27, wPx - 2, 5);
  p('#1c0e0b', 0, 9, wPx, 20);
  p('#c78770', 1, 10, wPx - 2, 3);
  p('#e0ab94', 2, 10, wPx - 4, 1);
  p('#945341', 1, 13, wPx - 2, 13);
  p('#6b372a', 1, 18, wPx - 2, 2);
  p('#592d22', 1, 25, wPx - 2, 3);
  for (let bx = 14; bx < wPx - 8; bx += 18) {
    p('#472219', bx, 13, 1, 13);
    p('#b06c58', bx + 1, 13, 1, 11);
  }
  p('#1c0e0b', 2, 0, wPx - 4, 3);
  p('#7d5036', 3, 1, wPx - 6, 1);
  p('#1c0e0b', 2, 6, wPx - 4, 3);
  p('#6e442c', 3, 7, wPx - 6, 1);
  for (let px = 6; px < wPx - 18; px += 22) {
    for (let d = 0; d < 5; d++) {
      p('#543321', px + 5 + d * 3, 2 + d, 3, 1);
      p('#543321', px + 17 - d * 3, 2 + d, 3, 1);
    }
  }
  for (let px = 4; px < wPx - 4; px += 22) {
    p('#1c0e0b', px, -2, 5, 13);
    p('#663e28', px + 1, -1, 3, 11);
    p('#9c6646', px + 1, -1, 1, 10);
  }
}

// 3-TILE RUSTIC CANYON TIMBER & TERRACOTTA-STONE PARK ARCH GATE (Pure-1x Astra 110x61 + pixel-exact D-1 open doors!)
function drawMountainParkGate(ctx, gx, gy, doorsOpen) {
  const left = gx * 32;
  const top = gy * 32;
  if (isMountainForgeReady('park_gate')) {
    const useOpenSprite = doorsOpen && isMountainForgeReady('park_gate_open');
    const img = useOpenSprite ? MTN_FORGE_SPRITES.park_gate_open : MTN_FORGE_SPRITES.park_gate;
    const dx = left + Math.round((96 - img.naturalWidth) / 2);
    const dy = top + 32 - img.naturalHeight;
    // Soft exterior canyon stone threshold shadow
    ctx.fillStyle = 'rgba(23, 10, 8, 0.42)';
    ctx.fillRect(dx + 2, top + 31, img.naturalWidth - 4, 3);
    if (useOpenSprite) {
      // Paint warm sandy canyon trail floor & top lintel shadow behind pixel-locked transparent gateway!
      const ow = 36;
      const ox = left + Math.round((96 - ow) / 2);
      const oy = top + 2;
      const oh = 30;
      const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
      p('#b88f7e', ox, oy, ow, oh);
      p('#cca695', ox + 4, oy + 3, ow - 8, oh - 4);
      p('#9c7565', ox + 4, oy + oh - 3, ow - 8, 2);
      p('rgba(23, 10, 8, 0.72)', ox, oy, ow, 3);
      p('rgba(23, 10, 8, 0.34)', ox, oy + 3, ow, 2);
    }
    ctx.drawImage(img, dx, dy);
    // Soft warm amber radial glows on the twin iron pier lanterns
    for (const lx of [dx + Math.round(img.naturalWidth * 0.19), dx + Math.round(img.naturalWidth * 0.81)]) {
      const ly = dy + Math.round(img.naturalHeight * 0.68);
      if (typeof HoloPixelLight !== 'undefined') {
        HoloPixelLight.drawGlow(ctx, lx, ly, 13, 13, ['rgba(255, 210, 118, 0.34)', 'rgba(255, 185, 92, 0.10)']);
      } else {
        const g = ctx.createRadialGradient(lx, ly, 1, lx, ly, 13);
        g.addColorStop(0, 'rgba(255, 210, 118, 0.34)');
        g.addColorStop(0.55, 'rgba(255, 185, 92, 0.10)');
        g.addColorStop(1, 'rgba(255, 185, 92, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(lx - 13, ly - 13, 26, 26);
      }
    }
    if (doorsOpen && !useOpenSprite) {
      // Pixel-exact recessed open park gate aligned to pure-1x park_gate.png (110x61) doorway x=35..74, y=28..59
      const ox = dx + 35;
      const oy = dy + 28;
      const ow = 40;
      const oh = 32;
      const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
      p('#b88f7e', ox, oy, ow, oh);
      p('#cca695', ox + 5, oy + 3, ow - 10, oh - 4);
      p('#9c7565', ox + 5, oy + oh - 3, ow - 10, 2);
      // D-1 top lintel arch shadow inside open gateway
      p('rgba(23, 10, 8, 0.85)', ox, oy, ow, 4);
      p('rgba(23, 10, 8, 0.48)', ox, oy + 4, ow, 3);
      p('rgba(23, 10, 8, 0.22)', ox, oy + 7, ow, 2);
      // Folded iron-bound aged-cedar double gate leaves tucked cleanly inside left/right stone piers
      p('#170a08', ox, oy, 6, oh);
      p('#784426', ox + 1, oy + 1, 4, oh - 2);
      p('#9c5f38', ox + 1, oy + 1, 2, oh - 2);
      p('#2b3036', ox + 1, oy + 7, 4, 3);
      p('#5d6873', ox + 1, oy + 7, 3, 1);
      p('#2b3036', ox + 1, oy + 23, 4, 3);
      p('#5d6873', ox + 1, oy + 23, 3, 1);
      p('#e0b55e', ox + 4, oy + 16, 1, 2);

      p('#170a08', ox + ow - 6, oy, 6, oh);
      p('#784426', ox + ow - 5, oy + 1, 4, oh - 2);
      p('#542d17', ox + ow - 3, oy + 1, 2, oh - 2);
      p('#2b3036', ox + ow - 5, oy + 7, 4, 3);
      p('#5d6873', ox + ow - 4, oy + 7, 3, 1);
      p('#2b3036', ox + ow - 5, oy + 23, 4, 3);
      p('#5d6873', ox + ow - 4, oy + 23, 3, 1);
      p('#e0b55e', ox + ow - 5, oy + 16, 1, 2);
    }
    return;
  }
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };

  p('#1c0e0b66', 2, 31, 92, 3);

  // Left & Right Stacked Terracotta-Sandstone Gate Piers (x=6..31 and x=64..89, y=-4..31)
  for (const px of [6, 64]) {
    p('#1c0e0b', px, -4, 26, 36);
    p('#945441', px + 1, -3, 24, 34);
    p('#c78770', px + 2, -3, 22, 3);
    p('#5e3024', px + 1, 27, 24, 4);
    for (const sy of [6, 15, 24]) {
      p('#472219', px + 1, sy, 24, 1);
      p('#b5755e', px + 2, sy + 1, 22, 1);
    }
    p('#472219', px + 13, -2, 1, 8);
    p('#472219', px + 8, 7, 1, 8);
    p('#472219', px + 17, 16, 1, 8);
    // Warm black-iron hanging canyon lantern on inner face of pier
    const lx = px < 40 ? px + 14 : px + 4;
    p('#ffe49926', lx - 2, 8, 12, 12);
    p('#1c0e0b', lx, 10, 8, 9);
    p('#2b333b', lx + 1, 11, 6, 7);
    p('#f5bd4e', lx + 2, 12, 4, 5);
    p('#fff2b2', lx + 3, 13, 2, 3);
  }

  // Rustic Pitched Dark-Cedar Canyon Timber Arch Roof spanning both piers (x=1..94, y=-17..-3)
  p('#1c0e0b', 10, -17, 76, 4);
  p('#1c0e0b', 4, -14, 88, 6);
  p('#1c0e0b', 1, -9, 94, 7);
  p('#42291c', 5, -13, 86, 5);
  p('#613d2a', 11, -16, 74, 3);
  p('#966345', 13, -16, 70, 1);
  p('#543423', 2, -8, 92, 5);
  for (let sx = 6; sx < 90; sx += 8) {
    p('#2b1a12', sx, -13, 1, 9);
  }
  // Carved Wooden Canyon Park Plaque ("FACE MT · 0")
  p('#1c0e0b', 27, -10, 42, 11);
  p('#8c5938', 28, -9, 40, 9);
  p('#bd8259', 29, -9, 38, 2);
  p('#3b2216', 30, -7, 36, 6);
  p('#ffe066', 33, -6, 3, 3);
  p('#f5e8d8', 38, -5, 20, 1);
  p('#f5e8d8', 40, -3, 16, 1);
  p('#ffe066', 60, -6, 3, 3);

  // Central Iron-Bound Rustic Cedar Double Gate (x=32..63 -> 28px opening, D-1 style!)
  if (!doorsOpen) {
    p('#1c0e0b', 33, 1, 30, 30);
    for (const lx of [34, 49]) {
      p('#6e442c', lx, 2, 13, 28);
      p('#8f5b3c', lx + 1, 3, 11, 26);
      p('#b57a54', lx + 1, 3, 10, 2);
      p('#4d2e1d', lx + 4, 3, 1, 26);
      p('#4d2e1d', lx + 8, 3, 1, 26);
      p('#262e36', lx + 1, 8, 11, 3);
      p('#586875', lx + 2, 8, 9, 1);
      p('#262e36', lx + 1, 21, 11, 3);
      p('#586875', lx + 2, 21, 9, 1);
    }
    p('#1a100c', 47, 2, 2, 28);
    p('#e6be6a', 45, 15, 2, 3);
    p('#e6be6a', 49, 15, 2, 3);
  } else {
    // OPEN: Pinkish-beige canyon sand trail peeking out + D-1 arch shadow + 4px folded timber leaves!
    p('#b58d7c', 33, 1, 30, 31);
    p('#d4ad9c', 37, 2, 22, 30);
    p('#1c0e0bdd', 33, 1, 30, 3);
    p('#1c0e0b77', 33, 4, 30, 3);
    p('#1c0e0b', 33, 1, 5, 30);
    p('#8f5b3c', 34, 2, 3, 28);
    p('#b57a54', 34, 2, 1, 28);
    p('#262e36', 34, 9, 3, 2);
    p('#1c0e0b', 58, 1, 5, 30);
    p('#8f5b3c', 59, 2, 3, 28);
    p('#593522', 61, 2, 1, 28);
    p('#262e36', 59, 9, 3, 2);
  }
}

// Authentic Hololive DREAMS Harmony Garden Canyon Props!
//   'alpine-pine'   -> 54px Tall Green Saguaro Cactus & Spiky Agave Base (exact Hololive DREAMS cactus!)
//   'telescope'     -> 38px Golden Red-Flame Canyon Torch Post (lines the approach ramp in Hololive DREAMS!)
//   'stone-lantern' -> 42px Tall Rustic Wood Hanging Black-Iron Lantern Post (exact Hololive DREAMS streetlamp!)
//   'trail-sign'    -> 38px Canyon Guide Board showing the 5 terracotta Face Rock silhouettes
//   'park-bench'    -> 24px Rustic Dark-Wood Viewing Bench
//   'boulder'       -> 22px Stratified Terracotta Canyon Boulder w/ Spiky Desert Agave
const MTN_PROP_FORGE_MAP = {
  'alpine-pine':   { key: 'saguaro_cactus', baseY: 29, shadowH: 5 },
  'telescope':     { key: 'golden_torch',   baseY: 29, shadowH: 4, glow: { ox: 0.5, oy: 9, r: 18, c0: 'rgba(255, 168, 72, 0.36)', c1: 'rgba(255, 120, 48, 0.11)' } },
  'stone-lantern': { key: 'lantern_post',   baseY: 29, shadowH: 4, glow: { ox: 0.74, oy: 17, r: 16, c0: 'rgba(255, 224, 136, 0.36)', c1: 'rgba(255, 200, 102, 0.10)' } },
  'trail-sign':    { key: 'trail_sign',     baseY: 29, shadowH: 5 },
  'park-bench':    { key: 'park_bench',     baseY: 28, shadowH: 4 },
  'boulder':       { key: 'canyon_boulder', baseY: 28, shadowH: 4 },
};

function drawMountainProp(ctx, kind, gx, gy, spanW = 1) {
  const left = gx * 32;
  const top = gy * 32;
  if (kind === 'face-monument') {
    drawGen0FaceMonument(ctx, gx, gy);
    return;
  }
  if (kind === 'retaining-ledge') {
    drawMountainRetainingLedge(ctx, gx, gy, spanW);
    return;
  }
  const spec = MTN_PROP_FORGE_MAP[kind];
  if (spec && isMountainForgeReady(spec.key)) {
    const img = MTN_FORGE_SPRITES[spec.key];
    const footW = spanW * 32;
    const dx = left + Math.round((footW - img.naturalWidth) / 2);
    const dy = top + spec.baseY - img.naturalHeight;
    // Soft grounded desert elliptical contact shadow
    ctx.save();
    ctx.fillStyle = 'rgba(28, 14, 11, 0.34)';
    ctx.beginPath();
    ctx.ellipse(
      dx + img.naturalWidth / 2,
      top + spec.baseY - 1,
      Math.max(5, Math.round(img.naturalWidth * 0.44)),
      Math.max(2, Math.round(spec.shadowH * 0.65)),
      0, 0, Math.PI * 2
    );
    ctx.fill();
    if (spec.glow) {
      const gxGlow = dx + Math.round(img.naturalWidth * spec.glow.ox);
      const gyGlow = dy + spec.glow.oy;
      if (typeof HoloPixelLight !== 'undefined') {
        HoloPixelLight.drawGlow(ctx, gxGlow, gyGlow, spec.glow.r, spec.glow.r, [spec.glow.c0, spec.glow.c1]);
      } else {
        const g = ctx.createRadialGradient(gxGlow, gyGlow, 2, gxGlow, gyGlow, spec.glow.r);
        g.addColorStop(0, spec.glow.c0);
        g.addColorStop(0.55, spec.glow.c1);
        g.addColorStop(1, 'rgba(255, 190, 96, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(gxGlow - spec.glow.r, gyGlow - spec.glow.r, spec.glow.r * 2, spec.glow.r * 2);
      }
    }
    ctx.drawImage(img, dx, dy);
    ctx.restore();
    return;
  }
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };

  if (kind === 'alpine-pine') {
    // 1x1 footprint (32px wide x 54px tall, y=-24..29): Tall Ribbed Green Saguaro Cactus (Hololive DREAMS!)
    p('#1c0e0b55', 5, 24, 22, 6);
    // Main central columnar cactus trunk (x=11..20, y=-22..28)
    p('#0d2414', 12, -24, 8, 3);
    p('#0d2414', 10, -22, 12, 51);
    p('#245930', 11, -21, 10, 49);
    p('#388545', 12, -21, 6, 48);
    p('#5cb863', 13, -22, 3, 47);
    p('#9ce08b', 14, -21, 1, 44);
    // Vertical cactus rib shadow grooves
    p('#1a4224', 16, -20, 1, 46);
    p('#1a4224', 19, -20, 1, 46);
    // Left raised saguaro arm (x=3..11, y=-8..10)
    p('#0d2414', 4, -10, 6, 3);
    p('#0d2414', 3, -8, 8, 17);
    p('#0d2414', 6, 4, 6, 7);
    p('#245930', 4, -7, 6, 15);
    p('#388545', 5, -8, 4, 15);
    p('#5cb863', 5, -7, 2, 13);
    p('#388545', 8, 5, 4, 5);
    p('#245930', 8, 8, 4, 2);
    // Right raised saguaro arm (higher asymmetric arm, x=21..28, y=-15..4)
    p('#0d2414', 22, -17, 6, 3);
    p('#0d2414', 21, -15, 8, 18);
    p('#0d2414', 20, -2, 6, 7);
    p('#245930', 22, -14, 6, 16);
    p('#388545', 23, -15, 4, 15);
    p('#5cb863', 23, -14, 2, 13);
    p('#245930', 20, -1, 4, 5);
    // Tiny sunlit cactus spines along edges + spiky agave tuft at base
    for (const [nx, ny] of [[12, -16], [19, -12], [12, -4], [19, 6], [12, 16], [5, -3], [24, -9]]) {
      p('#d4f5b8', nx, ny, 1, 1);
    }
    p('#0d2414', 6, 22, 6, 7);
    p('#388545', 7, 23, 4, 5);
    p('#78cc72', 8, 22, 2, 3);
    p('#0d2414', 20, 23, 6, 6);
    p('#245930', 21, 24, 4, 4);
    p('#5cb863', 22, 23, 2, 2);
  } else if (kind === 'telescope') {
    // 1x1 footprint (32px wide x 38px tall): Golden Canyon Torch Post w/ Red-Orange Flame (Hololive DREAMS!)
    p('#1c0e0b55', 7, 25, 18, 4);
    p('#ff7a3326', 4, -14, 24, 22);
    // Dark stone base footing
    p('#1c0e0b', 8, 22, 16, 6);
    p('#5e3b2c', 9, 23, 14, 4);
    p('#9c6b54', 10, 23, 10, 1);
    // Fluted golden torch pedestal body (exact gold-colored torch from Hololive DREAMS ramp!)
    p('#1c0e0b', 11, 2, 10, 21);
    p('#8f6824', 12, 3, 8, 19);
    p('#d9a73b', 13, 3, 5, 18);
    p('#ffe37d', 14, 3, 2, 17);
    // Flared gold sconce cup
    p('#1c0e0b', 9, -2, 14, 6);
    p('#b5852b', 10, -1, 12, 4);
    p('#ffe37d', 11, -1, 9, 2);
    // Vibrant sculpted red-orange torch flame
    p('#1c0e0b', 11, -12, 10, 11);
    p('#1c0e0b', 13, -15, 6, 4);
    p('#d93829', 12, -11, 8, 9);
    p('#ff6b2b', 13, -13, 6, 10);
    p('#ffbd38', 14, -10, 4, 7);
    p('#fff2a6', 15, -7, 2, 4);
  } else if (kind === 'stone-lantern') {
    // 1x1 footprint (32px wide x 42px tall): Tall Dark-Wood Hanging Black-Iron Lantern Post (Hololive DREAMS!)
    p('#1c0e0b55', 6, 25, 20, 4);
    p('#ffe49928', 10, -8, 18, 18);
    // Heavy timber footing & tall dark-wood streetlamp post (left-aligned with right cross-arm)
    p('#1c0e0b', 7, 22, 12, 6);
    p('#4d2e1e', 8, 23, 10, 4);
    p('#7d4f36', 9, 23, 6, 1);
    p('#1c0e0b', 10, -15, 6, 38);
    p('#4d2e1e', 11, -14, 4, 36);
    p('#85553b', 11, -14, 2, 35);
    // Cross-arm bracket extending right
    p('#1c0e0b', 14, -13, 12, 4);
    p('#663e28', 15, -12, 10, 2);
    p('#9c6646', 15, -12, 8, 1);
    // Hanging wrought-iron glowing lantern cage
    p('#1c0e0b', 20, -9, 2, 4);
    p('#1c0e0b', 16, -6, 10, 13);
    p('#242b33', 17, -5, 8, 11);
    p('#4d5b69', 18, -5, 6, 2);
    p('#f5be4f', 18, -2, 6, 6);
    p('#fff3b5', 19, -1, 4, 4);
    p('#ffffff', 20, 0, 2, 2);
    p('#1c0e0b', 19, 7, 4, 2);
  } else if (kind === 'trail-sign') {
    // 2x1 footprint (64px wide x 38px tall): Rustic Canyon Park Map Board showing the 5 Terracotta Face Rocks!
    p('#1c0e0b55', 6, 25, 52, 5);
    for (const px of [10, 49]) {
      p('#1c0e0b', px, -4, 5, 32);
      p('#663e28', px + 1, -3, 3, 30);
      p('#9c6646', px + 1, -3, 1, 29);
    }
    p('#1c0e0b', 4, -10, 56, 7);
    p('#543423', 5, -9, 54, 5);
    p('#8c5b3e', 7, -9, 50, 2);
    p('#1c0e0b', 12, -3, 40, 21);
    p('#75492e', 13, -2, 38, 19);
    p('#f0e2d1', 15, 0, 34, 15);
    // Miniature canyon Face Mountain map on the signboard!
    p('#bd8c75', 17, 2, 30, 11);
    p('#7d4435', 20, 3, 24, 5);
    // 5 tiny chiseled terracotta rock heads silhouette
    for (let i = 0; i < 5; i++) p('#d99e87', 22 + i * 4, 4, 3, 3);
    p('#e6c8ba', 29, 8, 6, 5);
    p('#d93829', 31, 11, 2, 2); // "You are here" marker!
  } else if (kind === 'park-bench') {
    // 2x1 footprint (64px wide x 24px tall): Rustic Dark-Wood Canyon Park Bench (Hololive DREAMS!)
    p('#1c0e0b55', 4, 23, 56, 5);
    for (const lx of [7, 52]) {
      p('#1c0e0b', lx, 10, 5, 17);
      p('#3b2419', lx + 1, 11, 3, 15);
      p('#754a32', lx + 1, 11, 1, 14);
    }
    p('#1c0e0b', 8, 6, 48, 10);
    for (const sy of [7, 11]) {
      p('#6e442c', 9, sy, 46, 3);
      p('#a36c49', 10, sy, 44, 1);
    }
    p('#1c0e0b', 6, 16, 52, 7);
    p('#875538', 7, 17, 50, 4);
    p('#b57953', 8, 17, 48, 2);
    p('#4d2e1d', 7, 21, 50, 1);
  } else if (kind === 'boulder') {
    // 1x1 footprint (32px wide x 22px tall): Stratified Terracotta Canyon Boulder w/ Spiky Desert Agave!
    p('#1c0e0b55', 3, 24, 26, 5);
    p('#1c0e0b', 4, 11, 18, 15);
    p('#1c0e0b', 7, 8, 12, 5);
    p('#753f30', 5, 12, 16, 13);
    p('#a86651', 6, 11, 13, 8);
    p('#cf957e', 8, 9, 8, 4);
    p('#592d22', 5, 18, 16, 2);
    // Side rock + spiky green desert agave shrub
    p('#1c0e0b', 18, 16, 11, 10);
    p('#854938', 19, 17, 9, 8);
    p('#ba7862', 20, 17, 6, 3);
    p('#0d2414', 18, 10, 9, 7);
    p('#2c6b38', 19, 11, 7, 5);
    p('#5cb863', 21, 10, 3, 4);
    p('#8ce07e', 22, 10, 1, 2);
  }
}

// Render Non-Rectangular Faceted Red-Rock Canyon Gen 0 Face Mountain (15x12) onto map context
function drawMountainFacility(ctx, mtn, doorsOpen) {
  const { x: mx, y: my, w: mw, h: mh, props, shape } = mtn;
  const cell = (lx, ly) => (lx >= 0 && ly >= 0 && lx < mw && ly < mh ? shape[ly][lx] : '.');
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

  // 1. Interior 16-variant terracotta desert canyon ground (strictly inside 'I' amphitheater cells!)
  for (let ly = 0; ly < mh; ly++) {
    for (let lx = 0; lx < mw; lx++) {
      if (cell(lx, ly) === 'I') {
        drawMountainInteriorFloor(ctx, mx + lx, my + ly, lx, ly, mtn);
      }
    }
  }

  // 2. Winding sandy canyon approach path, pinkish-beige overlook plaza, and twin walkable stairways!
  drawMountainTrailsAndTerraces(ctx, mx, my);

  // 3. Upper & Side Irregular Terracotta Canyon Cliff Walls (ly = 0..9)
  for (let ly = 0; ly <= 9; ly++) {
    for (let lx = 0; lx < mw; lx++) {
      if (cell(lx, ly) !== 'W') continue;
      const edges = getEdges(lx, ly);
      const southCell = cell(lx, ly + 1);
      if (southCell === 'I' || southCell === '.') {
        drawMountainCliffFront(ctx, mx + lx, my + ly, lx, ly, southCell === 'I', edges);
      } else {
        drawMountainCliffRoofBitmask(ctx, mx + lx, my + ly, edges);
      }
    }
  }

  // 4. All Monumental Features & Canyon Props Y-sorted top-to-bottom
  const sortedProps = [...props].sort((a, b) => a.y - b.y || a.x - b.x);
  for (const pr of sortedProps) {
    drawMountainProp(ctx, pr.kind, pr.x, pr.y, pr.span);
  }

  // 5. Lower Canyon Walls & Protruding Trailhead Gatehouse Walls (ly = 10..11)
  for (let ly = 10; ly < mh; ly++) {
    for (let lx = 0; lx < mw; lx++) {
      if (cell(lx, ly) !== 'W' && cell(lx, ly) !== 'D') continue;
      const edges = getEdges(lx, ly);
      const southCell = cell(lx, ly + 1);
      if (southCell === '.' || southCell === 'I') {
        drawMountainCliffFront(ctx, mx + lx, my + ly, lx, ly, southCell === 'I', edges);
      } else {
        drawMountainCliffRoofBitmask(ctx, mx + lx, my + ly, edges);
      }
    }
  }

  // 6. Protruding 3-Tile Terracotta-and-Timber Canyon Park Gate (centered at lx=6..8, ly=11)
  drawMountainParkGate(ctx, mx + 6, my + 11, doorsOpen);
}
