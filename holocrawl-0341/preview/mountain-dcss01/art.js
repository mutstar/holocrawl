// Gen 0 Face Mountain (0기생 페이스 마운틴) — Hololive DREAMS ("홀로도리") Red-Rock Canyon Face Rock (DCSS 32x32)
// Faithfully modeled after Hololive DREAMS Harmony Garden Face Mountain:
// - Non-rectangular 15x12 faceted red-rock sandstone canyon amphitheater with 8-neighbor auto-coping
// - 16-variant non-repeating warm terracotta-sand canyon ground + pinkish-beige sandy plaza in front of the faces
// - Monumental 7-tile (224x68px) monolithic reddish-brown sandstone Face Rock sculpture with ALL 5 Gen 0 carved
//   stoic Mt. Rushmore stone heads (Sora · Roboco · AZKi · Miko · Suisei), clifftop wooden observation rail,
//   and 7 dark cylindrical ground spotlights casting warm uplight beams
// - Authentic Harmony Garden canyon props: 54px green saguaro cacti, terracotta retaining cliff w/ X-braced dark-wood
//   railings, tall hanging black-iron lantern posts, golden red-flame torch posts, wooden bench, canyon signboard,
//   terracotta agave boulders, and 3-tile Terracotta-and-Timber Canyon Park Gate (D-1 open/closed)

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

// 16-variant non-repeating warm terracotta canyon dirt/sand ground (DCSS calm readability contrast!)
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

  // Grounded warm reddish-ochre canyon floor so cacti, wooden rails, spotlights, and actors pop cleanly
  p('#8f6351', 0, 0, 32, 32);
  const patches = [
    [[2, 3, 12, 8, '#855a49'], [17, 14, 13, 10, '#996c59'], [4, 21, 10, 8, '#966956'], [19, 2, 10, 9, '#825747']],
    [[0, 0, 15, 13, '#986b58'], [16, 4, 14, 11, '#875b4a'], [3, 16, 14, 12, '#825747'], [19, 19, 11, 10, '#9c6f5c']],
    [[4, 2, 11, 11, '#885c4b'], [18, 6, 12, 9, '#9c6f5c'], [1, 18, 13, 11, '#966956'], [16, 20, 13, 9, '#855a49']],
    [[2, 5, 14, 9, '#966a57'], [17, 1, 12, 12, '#855a49'], [5, 17, 11, 12, '#9c6f5c'], [18, 17, 12, 11, '#885c4b']],
  ][baseIdx];
  for (const [x, y, w, h, c] of patches) p(c, x, y, w, h);

  // Subtle sun-baked sandstone grit & fine horizontal desert wind ripples
  const grit = [
    [[5, 7], [14, 4], [24, 11], [9, 19], [21, 25], [27, 20]],
    [[3, 11], [12, 6], [22, 8], [7, 24], [17, 18], [26, 27]],
    [[8, 5], [19, 13], [4, 22], [15, 26], [25, 4], [28, 17]],
    [[6, 14], [16, 7], [25, 15], [10, 27], [20, 22], [3, 4]],
  ][baseIdx];
  for (const [tx, ty] of grit) {
    p('#6e493b', tx, ty + 1, 3, 1);
    p('#ab7e6a', tx, ty, 2, 1);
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

  // Occasional terracotta canyon pebble or tiny spiky desert agave tuft
  if (r() < 0.22) {
    const px = 5 + Math.floor(r() * 21);
    const py = 5 + Math.floor(r() * 21);
    p('#59372a', px, py + 1, 3, 2);
    p('#a86c57', px, py, 3, 2);
    p('#cfa08c', px, py, 2, 1);
  } else if (r() < 0.14 && ly >= 6) {
    const fx = 6 + Math.floor(r() * 19);
    const fy = 6 + Math.floor(r() * 19);
    p('#27472c', fx, fy + 1, 4, 2);
    p('#47824a', fx, fy, 1, 2);
    p('#5ca358', fx + 2, fy - 1, 1, 3);
    p('#47824a', fx + 3, fy, 1, 2);
  }

  // Soft drop shadow from adjacent canyon cliff walls
  const isW = (x, y) => {
    if (!mtn || !mtn.shape) return false;
    if (x < 0 || y < 0 || x >= mtn.w || y >= mtn.h) return false;
    return mtn.shape[y][x] === 'W';
  };
  if (isW(lx, ly - 1)) {
    p('#1c0e0b55', 0, 0, 32, 5);
    p('#1c0e0b26', 0, 5, 32, 3);
  }
  if (isW(lx - 1, ly)) p('#1c0e0b2c', 0, 0, 3, 32);
  if (isW(lx + 1, ly)) p('#1c0e0b2c', 29, 0, 3, 32);
}

// Smooth 3-Pass Sandy Canyon Approach Trail, Pinkish-Beige Hololive DREAMS Plaza & Twin Canyon Stairs!
function drawMountainTrailsAndTerraces(ctx, mx, my) {
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

  const pathPts = [
    // Entry ramp from gate (7.5, 11) -> canyon fork (7.5, 8.2)
    [7.5, 10.9, 20, 15], [7.5, 10.3, 21, 15], [7.5, 9.7, 22, 15], [7.5, 9.1, 22, 15], [7.5, 8.5, 24, 15],
    // Smooth left branch curving up to Left Canyon Stairway (4.9, 5.7)
    [7.0, 8.1, 21, 14], [6.4, 7.7, 20, 14], [5.9, 7.2, 20, 14], [5.4, 6.7, 20, 14], [5.0, 6.2, 21, 14], [4.9, 5.7, 23, 14],
    // Smooth right branch curving up to Right Canyon Stairway (10.1, 5.7)
    [8.0, 8.1, 21, 14], [8.6, 7.7, 20, 14], [9.1, 7.2, 20, 14], [9.6, 6.7, 20, 14], [10.0, 6.2, 21, 14], [10.1, 5.7, 23, 14],
    // Upper connectors above both stairs into the pinkish-beige viewing plaza (ly=4.3..3.5)
    [4.9, 4.4, 22, 14], [5.2, 4.0, 21, 14], [5.7, 3.7, 22, 14],
    [10.1, 4.4, 22, 14], [9.8, 4.0, 21, 14], [9.3, 3.7, 22, 14],
  ];

  function paintEllipse(cx, cy, rx, ry, col) {
    for (let dy = -ry; dy <= ry; dy++) {
      const t = 1 - (dy * dy) / (ry * ry);
      if (t < 0) continue;
      const dx = Math.floor(Math.sqrt(t) * rx);
      p(col, cx - dx, cy + dy, dx * 2 + 1, 1);
    }
  }

  // Pass 1: Continuous warm canyon-earth border
  for (const [tx, ty, rx, ry] of pathPts) {
    paintEllipse(Math.round((mx + tx) * 32), Math.round((my + ty) * 32), rx + 2, ry + 2, '#6b4436');
  }
  // Pass 2: Continuous pinkish-tan sand walkway bed (matches Hololive DREAMS Face Mountain approach!)
  for (const [tx, ty, rx, ry] of pathPts) {
    paintEllipse(Math.round((mx + tx) * 32), Math.round((my + ty) * 32), rx, ry, '#c49d8d');
  }
  // Pass 3: Continuous sunlit sandy path crown
  for (const [tx, ty, rx, ry] of pathPts) {
    paintEllipse(Math.round((mx + tx) * 32), Math.round((my + ty) * 32), Math.max(4, rx - 5), Math.max(3, ry - 4), '#d9b5a5');
  }

  // Subtle fine sand speckles & warm flat sandstone stepping pavers
  const rTrail = mtnRng(mtnHash(mx, my, 881));
  for (const [tx, ty, rx, ry] of pathPts) {
    const cx = Math.round((mx + tx) * 32);
    const cy = Math.round((my + ty) * 32);
    for (let g = 0; g < 3; g++) {
      const gx = cx + Math.floor((rTrail() - 0.5) * rx * 1.4);
      const gy = cy + Math.floor((rTrail() - 0.5) * ry * 1.3);
      p(rTrail() < 0.5 ? '#ab8474' : '#e8cabd', gx, gy, 2, 1);
    }
  }
  const stones = [
    [7.4, 10.3], [7.6, 9.4], [7.3, 8.6],
    [6.1, 7.4], [5.2, 6.5], [8.9, 7.4], [9.8, 6.5],
    [5.1, 4.1], [9.9, 4.1],
  ];
  for (const [sx, sy] of stones) {
    const px = Math.round((mx + sx) * 32);
    const py = Math.round((my + sy) * 32);
    p('#664133', px - 6, py - 3, 12, 7);
    p('#b5846e', px - 5, py - 2, 10, 5);
    p('#cfa18c', px - 4, py - 2, 8, 2);
  }

  // 2. Hololive DREAMS Pinkish-Beige Sandy Viewing Plaza directly beneath the 5 Carved Rock Faces (lx=3..11, ly=2..3)
  const ox = (mx + 3) * 32 + 4;
  const oy = (my + 2) * 32 - 2;
  const ow = 9 * 32 - 8;
  const oh = 2 * 32 - 2;
  p('#664133', ox - 1, oy - 1, ow + 2, oh + 2);
  p('#cfab9b', ox, oy, ow, oh);
  p('#dbb8a9', ox + 2, oy + 2, ow - 4, oh - 4);
  // Subtle sandy grain & faint pale sandstone terrace curb edging
  const rPlaza = mtnRng(mtnHash(mx, my, 421));
  for (let i = 0; i < 90; i++) {
    const sx = ox + 4 + Math.floor(rPlaza() * (ow - 8));
    const sy = oy + 4 + Math.floor(rPlaza() * (oh - 8));
    p(rPlaza() < 0.5 ? '#c49e8d' : '#e6c8ba', sx, sy, 2, 1);
  }
  p('#e6c8ba', ox + 1, oy + 1, ow - 2, 2);
  p('#b58d7c', ox + 1, oy + oh - 3, ow - 2, 2);

  // Subtle carved terracotta star compass stone inlaid at the plaza center (lx=7.5, ly=2.9)
  const mcx = (mx + 7) * 32 + 16;
  const mcy = (my + 2) * 32 + 30;
  p('#7d5140', mcx - 11, mcy - 9, 22, 18);
  p('#c79f8d', mcx - 10, mcy - 8, 20, 16);
  p('#9c634e', mcx - 2, mcy - 6, 4, 12);
  p('#9c634e', mcx - 7, mcy - 2, 14, 4);
  p('#e3b878', mcx - 2, mcy - 2, 4, 4);
  p('#f7dfb2', mcx - 1, mcy - 1, 2, 2);

  // 3. TWIN WALKABLE WEATHERED TIMBER-PLANK & RED-ROCK STAIRWAYS ascending through the retaining ledge (4..5, 5) & (9..10, 5)!
  for (const stX of [4, 9]) {
    const sx = (mx + stX) * 32;
    const sy = (my + 5) * 32;
    p('#1c0e0b', sx, sy, 64, 32);
    // Rustic dark-wood stair stringer curbs
    p('#4a2d1e', sx + 1, sy + 1, 5, 30);
    p('#7a4e36', sx + 2, sy + 1, 3, 29);
    p('#4a2d1e', sx + 58, sy + 1, 5, 30);
    p('#7a4e36', sx + 59, sy + 1, 3, 29);
    // 5 wide weathered canyon-wood / sandstone steps
    for (let s = 0; s < 5; s++) {
      const y = sy + 1 + s * 6;
      p('#c79578', sx + 6, y, 52, 2);
      p('#99694f', sx + 6, y + 2, 52, 3);
      p('#472a1d', sx + 6, y + 5, 52, 1);
      p('#5e3927', sx + 19 + (s % 2) * 18, y, 1, 5);
    }
  }
}

// Stratified Reddish-Brown Terracotta Canyon Cliff Front Wall (matches Hololive DREAMS red rock!)
function drawMountainCliffFront(ctx, gx, gy, lx, ly, isInterior, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  const openN = !edges || edges.openN !== false;
  const openW = Boolean(edges && edges.openW);
  const openE = Boolean(edges && edges.openE);

  // Top 10px: Deep canyon terracotta-slate ridge cap (y=0..9)
  p('#2b1714', 0, 0, 32, 10);
  p('#3b201b', 0, 0, 32, 10);
  if (openN) {
    p('#1c0e0b', 0, 0, 32, 1);
    p('#ba7963', 0, 1, 32, 2);
    p('#7d4637', 0, 3, 32, 1);
  }
  if (openW) {
    p('#1c0e0b', 0, 0, 1, 10);
    p('#ba7963', 1, 0, 2, 10);
    p('#7d4637', 3, 0, 1, 10);
  }
  if (openE) {
    p('#7d4637', 28, 0, 1, 10);
    p('#ba7963', 29, 0, 2, 10);
    p('#1c0e0b', 31, 0, 1, 10);
  }

  // Sunlit reddish-ochre canyon cliff rim (y=10..13)
  p('#1c0e0b', 0, 10, 32, 1);
  p('#cfa08a', 0, 11, 32, 2);
  p('#b5755e', 0, 13, 32, 1);

  // Horizontally stratified terracotta sandstone rock wall (y=14..30)
  p('#8f503e', 0, 14, 32, 17);
  const r = mtnRng(mtnHash(gx, gy, 409));
  const s1 = 9 + Math.floor(r() * 14);
  const s2 = 6 + Math.floor(r() * 18);
  // Sedimentary horizontal bands (signature Hololive DREAMS canyon red-rock!)
  p('#a86651', 1, 14, s1 - 1, 6);
  p('#854938', s1 + 1, 14, 30 - s1, 6);
  p('#592d22', s1, 14, 1, 7);
  p('#663427', 0, 20, 32, 2);
  p('#9e5d49', 1, 22, s2 - 1, 6);
  p('#784031', s2 + 1, 22, 30 - s2, 6);
  p('#4f261c', s2, 22, 1, 7);
  p('#5e3024', 0, 28, 32, 3);
  p('#1c0e0b', 0, 31, 32, 1);

  // Occasional pale sandstone sedimentary streak along cliff rim
  if (r() < 0.55) {
    const mx2 = 3 + Math.floor(r() * 14);
    const mw = 8 + Math.floor(r() * 9);
    p('#d9a993', mx2, 15, mw, 2);
  }
  if (openW) p('#1c0e0b', 0, 10, 1, 22);
  if (openE) p('#1c0e0b', 31, 10, 1, 22);
}

// 8-Neighbor Bitmask Terracotta Canyon Ridge Roof Cap
function drawMountainCliffRoofBitmask(ctx, gx, gy, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, ww, hh) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, ww, hh); };
  const { openN, openS, openW, openE, diagNW, diagNE, diagSW, diagSE } = edges;

  p('#261411', 0, 0, 32, 32);
  p('#361d18', 2, 2, 28, 28);
  p('#2e1814', 5, 5, 22, 22);
  const r = mtnRng(mtnHash(gx, gy, 521));
  if (r() < 0.5) p('#4a2922', 6, 8 + Math.floor(r() * 14), 16, 1);

  if (openN) {
    p('#1c0e0b', 0, 0, 32, 1);
    p('#c4846d', 0, 1, 32, 2);
    p('#7d4637', 0, 3, 32, 1);
  }
  if (openS) {
    p('#7d4637', 0, 28, 32, 1);
    p('#ba7963', 0, 29, 32, 2);
    p('#1c0e0b', 0, 31, 32, 1);
  }
  if (openW) {
    p('#1c0e0b', 0, 0, 1, 32);
    p('#ba7963', 1, 0, 2, 32);
    p('#7d4637', 3, 0, 1, 32);
  }
  if (openE) {
    p('#7d4637', 28, 0, 1, 32);
    p('#ba7963', 29, 0, 2, 32);
    p('#1c0e0b', 31, 0, 1, 32);
  }
  if (!openN && !openW && diagNW) { p('#ba7963', 0, 0, 3, 3); p('#1c0e0b', 0, 0, 1, 1); }
  if (!openN && !openE && diagNE) { p('#ba7963', 29, 0, 3, 3); p('#1c0e0b', 31, 0, 1, 1); }
  if (!openS && !openW && diagSW) { p('#ba7963', 0, 29, 3, 3); p('#1c0e0b', 0, 31, 1, 1); }
  if (!openS && !openE && diagSE) { p('#ba7963', 29, 29, 3, 3); p('#1c0e0b', 31, 31, 1, 1); }
}

// =================================================================================================
// THE MONUMENTAL 7-TILE (224x68px) HOLOLIVE DREAMS TERRACOTTA FACE ROCK MONUMENT!
// Continuous monolithic reddish-brown canyon sandstone massif (ZERO boxes, ZERO painted anime colors!):
//   - Upper clifftop wooden observation fence & tiny lantern post peeking behind the ridge
//   - All 5 Gen 0 monochrome terracotta stone heads overlapping naturally shoulder-to-shoulder:
//       [0] Tokino Sora (tallest far left) · [1] Roboco · [2] AZKi · [3] Sakura Miko · [4] Hoshimachi Suisei
//   - Rugged horizontally stratified terracotta boulders binding the lower necks & base
//   - 7 crisp black cylindrical ground spotlights lined up along the sandy plaza casting warm uplight beams!
// =================================================================================================
function drawGen0FaceMonument(ctx, gx, gy) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };

  // Soft irregular canyon rock shadow cast onto the pinkish-beige sandy plaza
  p('#3b1d1655', 2, 31, 220, 6);
  p('#3b1d1633', 6, 36, 212, 2);

  // 1. Subtle Clifftop Wooden Observation Railing peeking behind the rock ridge valleys (Hololive DREAMS!)
  for (const [rx, ry, rw] of [[76, -32, 16], [122, -32, 15]]) {
    p('#1c0e0b', rx, ry, rw, 7);
    p('#7a4e36', rx + 1, ry + 1, rw - 2, 1);
    p('#5c3824', rx + 1, ry + 4, rw - 2, 1);
  }

  // 2. Monolithic 222x86 Craggy Stratified Canyon Sandstone Face Mountain (5 Gen 0 + natural boulders & flanks!)
  if (typeof drawFaceMountainMonumentMatrix === 'function') {
    drawFaceMountainMonumentMatrix(ctx, left + 1, top - 52, 1);
  }

  // 3. Seven Dark Cylindrical Ground Spotlights lined up cleanly across the sandy plaza!
  for (let i = 0; i < 7; i++) {
    const sx = 16 + i * 31;
    p('#fff0bd22', sx - 2, 26, 11, 5);
    p('#1c0e0b66', sx - 1, 35, 9, 3);
    p('#12151a', sx, 30, 7, 6);
    p('#2c333d', sx + 1, 31, 5, 4);
    p('#586575', sx + 1, 31, 2, 3);
    p('#fff2c2', sx + 1, 30, 5, 2);
  }
}

// Mid-Terrace Terracotta Canyon Retaining Cliff + Rustic Dark-Wood X-Braced Fence (Hololive DREAMS!)
function drawMountainRetainingLedge(ctx, gx, gy, spanW = 3) {
  const left = gx * 32;
  const top = gy * 32;
  const wPx = spanW * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };

  // Drop shadow on canyon floor below retaining cliff
  p('#1c0e0b55', 1, 27, wPx - 2, 5);
  // Stratified terracotta sandstone retaining wall body (y=9..28)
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

  // Rustic dark-brown wooden post-and-rail fence WITH X-BRACING (straight from Hololive DREAMS ramp!)
  p('#1c0e0b', 2, 0, wPx - 4, 3);
  p('#7d5036', 3, 1, wPx - 6, 1);
  p('#1c0e0b', 2, 6, wPx - 4, 3);
  p('#6e442c', 3, 7, wPx - 6, 1);
  // Subtle diagonal X-braces between fence posts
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

// 3-TILE RUSTIC CANYON TIMBER & TERRACOTTA-STONE PARK ARCH GATE (96x48px, centered at (mx+6, my+11), D-1 open/closed!)
function drawMountainParkGate(ctx, gx, gy, doorsOpen) {
  const left = gx * 32;
  const top = gy * 32;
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
function drawMountainProp(ctx, kind, gx, gy, spanW = 1) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };

  if (kind === 'face-monument') {
    drawGen0FaceMonument(ctx, gx, gy);
  } else if (kind === 'retaining-ledge') {
    drawMountainRetainingLedge(ctx, gx, gy, spanW);
  } else if (kind === 'alpine-pine') {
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
