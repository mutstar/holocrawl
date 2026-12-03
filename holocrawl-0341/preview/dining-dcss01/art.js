// Gen 1 Tarafuku Journey (1기생 타라후쿠 저니) — Authentic DCSS 32x32 Pixel-Art Renderer
// Faithfully modeled after Hololive DREAMS (Harmony Garden) Tarafuku Journey exterior & interior:
// - Sukonbu-white plaster exterior with warm wood trim, bright red interior dining wall + leafy garland,
//   and 8-direction auto-bitmask slate-navy & snow-white parapet coping
// - 3 distinct 16-variant non-repeating floors (RandomFloor 4x4 + Wear110):
//   * Dining Hall: muted navy-slate & warm-cream checkerboard tiles
//   * Open Kitchen: warm cream & butter-beige checkerboard tiles
//   * SW Outdoor Bistro Terrace: Harmony Garden terracotta-sandstone patio cobbles
// - Exterior landmarks: Deep royal-blue & gold scalloped awning with red bow, perched Ebifrion & Rosetai mascots,
//   giant Apple Tree with yellow Haaton & black Tarantula, outdoor bistro table, A-frame chalkboard, saguaro planter,
//   and Red Double Doors crowned by Sukonbu ears + pentagram hat + foaming "Cheers" beer mug crest
// - Interior landmarks: Olive-green & red-trim L-shaped counter with all 4 Gen 1 displays (Donut Case + Sukonbu,
//   Haachama Tarantula-Ramen + Haaton, Matsuri Ebifrion Plate, Aki Rosetai + Cheers Mug), counter stools on
//   the 3 authentic patterned floor mats (pentagram / red hearts / apple-leaf), 5-seat round green-apple armchair
//   table, open kitchen (sink, glowing deck oven, sticker-covered fridge, prep island, apple crates, barrel)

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
// 1. 16-VARIANT NON-REPEATING FLOORS (Dining Checker, Kitchen Checker, Patio)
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
    // Authentic crisp 2x2 Checkerboard with FIXED alternating parity (zero jagged blotches!)
    // + 16 non-repeating tonal/vein/micro-bevel variations across (baseIdx 0..3 x subRot 0..3)
    const isDining = kind === 'dining';
    const darks = isDining
      ? ['#394557', '#3d4a5d', '#354152', '#404e61']
      : ['#c3b69d', '#beb198', '#c8bba2', '#b9ac93'];
    const lights = isDining
      ? ['#b8b1a1', '#beb7a7', '#b3ac9c', '#c1baa9']
      : ['#dcd4c1', '#e0d8c6', '#d7cfbb', '#e3dbc9'];
    const dHi = isDining ? '#4b5a70' : '#d0c4ac';
    const lHi = isDining ? '#cbc4b4' : '#eae3d3';
    const dLo = isDining ? '#303b4a' : '#b2a58c';
    const lLo = isDining ? '#a9a292' : '#cdc5b2';
    const grout = isDining ? '#28313e' : '#968b75';
    p(grout, 0, 0, 32, 32);

    const cells = [
      [0, 0, isDining], [16, 0, !isDining],
      [0, 16, !isDining], [16, 16, isDining],
    ];
    for (let i = 0; i < 4; i++) {
      const [ox, oy, isDark] = cells[i];
      const palIdx = (baseIdx + rot + i * 3) & 3;
      const col = isDark ? darks[palIdx] : lights[palIdx];
      p(col, ox, oy, 15, 15);
      p(isDark ? dHi : lHi, ox, oy, 15, 1);
      p(isDark ? dHi : lHi, ox, oy, 1, 15);
      p(isDark ? dLo : lLo, ox, oy + 14, 15, 1);
      p(isDark ? dLo : lLo, ox + 14, oy, 1, 15);
      // Ultra-subtle per-variant stone sheen (varied across 16 variants without flipping parity!)
      const gIdx = (variantIdx + i * 5) & 7;
      if (gIdx === 0) { p(isDark ? dHi : lHi, ox + 2, oy + 2, 4, 1); }
      else if (gIdx === 3) { p(isDark ? dLo : lLo, ox + 8, oy + 11, 4, 1); }
      else if (gIdx === 5) { p(isDark ? dHi : lHi, ox + 9, oy + 3, 3, 1); }
    }
    cache[variantIdx] = base;
    return base;
  } else {
    // SW Outdoor Bistro Terrace: Warm Harmony Garden Sandstone-Flagstone Patio
    const stones = ['#ad8468', '#a57c61', '#b48c70', '#9c745a'];
    p('#6e4e3a', 0, 0, 32, 32);
    if (baseIdx === 0) {
      p(stones[0], 0, 0, 15, 15); p('#c49b7e', 0, 0, 15, 1);
      p(stones[2], 16, 0, 15, 15); p('#c9a185', 16, 0, 15, 1);
      p(stones[1], 0, 16, 15, 15); p('#bd9478', 0, 16, 15, 1);
      p(stones[3], 16, 16, 15, 15); p('#b58c70', 16, 16, 15, 1);
    } else if (baseIdx === 1) {
      p(stones[2], 0, 0, 20, 15); p('#c9a185', 0, 0, 20, 1);
      p(stones[1], 21, 0, 10, 15); p('#bd9478', 21, 0, 10, 1);
      p(stones[3], 0, 16, 11, 15); p('#b58c70', 0, 16, 11, 1);
      p(stones[0], 12, 16, 19, 15); p('#c49b7e', 12, 16, 19, 1);
    } else if (baseIdx === 2) {
      p(stones[1], 0, 0, 31, 14); p('#bd9478', 0, 0, 31, 1);
      p(stones[0], 0, 15, 15, 16); p('#c49b7e', 0, 15, 15, 1);
      p(stones[2], 16, 15, 15, 16); p('#c9a185', 16, 15, 15, 1);
    } else {
      p(stones[0], 0, 0, 13, 19); p('#c49b7e', 0, 0, 13, 1);
      p(stones[3], 14, 0, 17, 19); p('#b58c70', 14, 0, 17, 1);
      p(stones[2], 0, 20, 21, 11); p('#c9a185', 0, 20, 21, 1);
      p(stones[1], 22, 20, 9, 11); p('#bd9478', 22, 20, 9, 1);
    }
    p('#87624a', 6, 8, 5, 1);
    p('#87624a', 18, 24, 6, 1);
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
  if (r() < 0.18) {
    const col = kind === 'dining' ? '#20293566' : kind === 'kitchen' ? '#8c806a55' : '#5e413066';
    drawDiningCrack(p, r, 4 + Math.floor(r() * 24), 4 + Math.floor(r() * 24), 4 + Math.floor(r() * 5), 1, 1, 30, 30, col, null);
  }

  // Subtle brass transition strip where Kitchen ('K') meets Dining Hall ('I')
  if (dining && dining.shape && kind === 'kitchen') {
    const cellAt = (x, y) => (x < 0 || y < 0 || x >= dining.w || y >= dining.h) ? '.' : dining.shape[y][x];
    if (cellAt(lx, ly + 1) === 'I') { p('#6e5534', 0, 30, 32, 2); p('#d4b46e', 0, 30, 32, 1); }
    if (cellAt(lx + 1, ly) === 'I') { p('#6e5534', 30, 0, 2, 32); p('#d4b46e', 30, 0, 1, 32); }
  }

  // Outdoor Terrace stone curb border against street
  if (dining && dining.shape && kind === 'terrace') {
    const cellAt = (x, y) => (x < 0 || y < 0 || x >= dining.w || y >= dining.h) ? '.' : dining.shape[y][x];
    if (cellAt(lx - 1, ly) === '.') { p('#4a3426', 0, 0, 1, 32); p('#c9a487', 1, 0, 2, 32); }
    if (cellAt(lx, ly + 1) === '.') { p('#c9a487', 0, 29, 32, 2); p('#4a3426', 0, 31, 32, 1); }
  }

  // Dynamic ambient drop shadows from adjacent 'W' walls
  const isW = (x, y) => {
    if (!dining || !dining.shape) return false;
    if (x < 0 || y < 0 || x >= dining.w || y >= dining.h) return false;
    return dining.shape[y][x] === 'W';
  };
  if (isW(lx, ly - 1)) {
    p('#0c111748', 0, 0, 32, 4);
    p('#0c11171e', 0, 4, 32, 3);
  }
  if (isW(lx - 1, ly)) p('#0c111728', 0, 0, 3, 32);
  if (isW(lx + 1, ly)) p('#0c111728', 29, 0, 3, 32);
}

// =========================================================================
// 2. WALKABLE FLOOR OVERLAYS: 3 Iconic Counter Mats & Stools + Red Welcome Mat
// =========================================================================
function drawDiningFloorOverlays(ctx, dx, dy) {
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

  // Helper to draw a dark-brown round pedestal counter stool (matches Hololive DREAMS hidden achievement stools!)
  const drawStool = (cx, cy) => {
    p('#0c111755', cx - 6, cy + 5, 13, 3); // drop shadow
    // Pedestal base & stem
    p('#0c1117', cx - 4, cy + 3, 9, 4);
    p('#525b66', cx - 3, cy + 4, 7, 2);
    p('#0c1117', cx - 2, cy, 5, 5);
    p('#7b8694', cx - 1, cy + 1, 3, 3);
    // Round dark-brown wood seat cushion
    p('#0c1117', cx - 6, cy - 6, 13, 8);
    p('#4d2e1b', cx - 5, cy - 5, 11, 6);
    p('#75472c', cx - 5, cy - 5, 11, 4);
    p('#9c6440', cx - 4, cy - 5, 9, 2);
    p('#b87f58', cx - 3, cy - 5, 5, 1);
  };

  // --- MAT 1: Left Black Pentagram/Star Mat (lx=2..3, ly=5) ---
  {
    const mx = (dx + 2) * 32 + 4;
    const my = (dy + 5) * 32 + 3;
    const mw = 58;
    const mh = 26;
    p('#0c1117', mx, my, mw, mh);
    p('#242733', mx + 1, my + 1, mw - 2, mh - 2);
    p('#d9c998', mx + 3, my + 3, mw - 6, 1);
    p('#d9c998', mx + 3, my + mh - 4, mw - 6, 1);
    p('#d9c998', mx + 3, my + 3, 1, mh - 6);
    p('#d9c998', mx + mw - 4, my + 3, 1, mh - 6);
    // Centered white/gold circle + pentagram star emblem
    const scx = mx + 29;
    const scy = my + 13;
    p('#e6d9a8', scx - 6, scy - 6, 13, 1);
    p('#e6d9a8', scx - 6, scy + 6, 13, 1);
    p('#e6d9a8', scx - 7, scy - 5, 1, 11);
    p('#e6d9a8', scx + 7, scy - 5, 1, 11);
    // Star points inside circle
    p('#fff2c4', scx, scy - 5, 1, 11);
    p('#fff2c4', scx - 5, scy - 1, 11, 1);
    p('#e6d9a8', scx - 3, scy - 3, 2, 2);
    p('#e6d9a8', scx + 2, scy - 3, 2, 2);
    p('#e6d9a8', scx - 4, scy + 3, 2, 2);
    p('#e6d9a8', scx + 3, scy + 3, 2, 2);
    // 2 dark-brown counter stools tucked up near the counter edge
    drawStool(mx + 14, my + 10);
    drawStool(mx + 44, my + 10);
  }

  // --- MAT 2: Center Amber-Yellow Mat with Red Hearts (Haachama! lx=4..5, ly=5) ---
  {
    const mx = (dx + 4) * 32 + 3;
    const my = (dy + 5) * 32 + 3;
    const mw = 58;
    const mh = 26;
    p('#4f2e12', mx, my, mw, mh);
    p('#e0a63b', mx + 1, my + 1, mw - 2, mh - 2);
    p('#f2c45a', mx + 3, my + 3, mw - 6, mh - 6);
    // Cute red hearts along the mat
    const drawHeart = (hx, hy) => {
      p('#c72c3b', hx, hy, 2, 2);
      p('#c72c3b', hx + 3, hy, 2, 2);
      p('#c72c3b', hx, hy + 1, 5, 2);
      p('#c72c3b', hx + 1, hy + 3, 3, 1);
      p('#c72c3b', hx + 2, hy + 4, 1, 1);
      p('#f26d78', hx, hy, 1, 1);
    };
    drawHeart(mx + 7, my + 17);
    drawHeart(mx + 26, my + 16);
    drawHeart(mx + 45, my + 17);
    drawStool(mx + 14, my + 10);
    drawStool(mx + 44, my + 10);
  }

  // --- MAT 3: Right Golden-Olive Apple-Leaf Mat (Aki! lx=6..7, ly=5) + Side Return Mat (lx=9, ly=5) ---
  {
    const mx = (dx + 6) * 32 + 2;
    const my = (dy + 5) * 32 + 3;
    const mw = 56;
    const mh = 26;
    p('#3f4722', mx, my, mw, mh);
    p('#b89a44', mx + 1, my + 1, mw - 2, mh - 2);
    p('#d4b85e', mx + 3, my + 3, mw - 6, mh - 6);
    // Tiny green leaves & red apple berries
    for (const ax of [mx + 12, mx + 28, mx + 44]) {
      p('#3f8a43', ax - 3, my + 18, 3, 2);
      p('#3f8a43', ax + 2, my + 18, 3, 2);
      p('#cf3642', ax, my + 17, 3, 3);
      p('#f58a92', ax, my + 17, 1, 1);
    }
    drawStool(mx + 15, my + 10);
    drawStool(mx + 42, my + 10);

    // Return-side small gold mat & stool beside counter-return (lx=9, ly=5)
    const rx = (dx + 9) * 32 + 2;
    const ry = (dy + 5) * 32 + 4;
    p('#3f4722', rx, ry, 24, 24);
    p('#c7aa50', rx + 1, ry + 1, 22, 22);
    p('#3f8a43', rx + 15, ry + 17, 4, 2);
    p('#cf3642', rx + 17, ry + 16, 3, 3);
    drawStool(rx + 10, ry + 12);
  }

  // --- RED & WHITE PATTERNED WELCOME MAT inside SE Red Double Doors (lx=9..11, ly=10, clear above Sukonbu crest!) ---
  {
    const wx = (dx + 9) * 32 + 12;
    const wy = (dy + 10) * 32 - 4;
    const ww = 72;
    const wh = 19;
    p('#421218', wx, wy, ww, wh);
    p('#b82e38', wx + 1, wy + 1, ww - 2, wh - 2);
    // White scalloped diamond welcome border
    p('#f0e9da', wx + 3, wy + 3, ww - 6, 2);
    p('#f0e9da', wx + 3, wy + wh - 5, ww - 6, 2);
    p('#f0e9da', wx + 3, wy + 3, 2, wh - 6);
    p('#f0e9da', wx + ww - 5, wy + 3, 2, wh - 6);
    p('#9c222b', wx + 6, wy + 6, ww - 12, wh - 12);
    // Warm cream checkered center diamonds
    for (let ox = wx + 10; ox <= wx + ww - 14; ox += 8) {
      p('#f0e9da', ox + 1, wy + 7, 3, 4);
      p('#f0e9da', ox, wy + 8, 5, 2);
    }
  }
}

// =========================================================================
// 3. 8-DIRECTION AUTO-BITMASK BISTRO WALLS (Sukonbu White + Red Interior + Coping)
// =========================================================================
function drawDiningWallFront(ctx, gx, gy, lx, ly, wallStyle, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  const openN = !edges || edges.openN !== false;
  const openW = Boolean(edges && edges.openW);
  const openE = Boolean(edges && edges.openE);

  // Top 10px: Slate-navy roof slab with snow-white Sukonbu coping edges
  p('#1e2733', 0, 0, 32, 10);
  p('#263242', 0, 0, 32, 10);
  if (openN) {
    p('#0e141a', 0, 0, 32, 1);
    p('#ebe6da', 0, 1, 32, 2);
    p('#9da8b3', 0, 3, 32, 1);
  }
  if (openW) {
    p('#0e141a', 0, 0, 1, 10);
    p('#ebe6da', 1, 0, 2, 10);
    p('#9da8b3', 3, 0, 1, 10);
  }
  if (openE) {
    p('#9da8b3', 28, 0, 1, 10);
    p('#ebe6da', 29, 0, 2, 10);
    p('#0e141a', 31, 0, 1, 10);
  }

  // Eave / Cornice Molding (y=10..12)
  p('#0e141a', 0, 10, 32, 1);
  p('#f7f4ec', 0, 11, 32, 1);
  p('#cfc8b8', 0, 12, 32, 1);

  if (wallStyle === 'interior-red') {
    // Authentic Hololive DREAMS Bright Red Bistro Wall + Light-Oak Wainscoting + Green Leafy Garland!
    p('#b5383e', 0, 13, 32, 10);
    p('#c9474d', 0, 13, 32, 2);
    p('#992b31', 0, 22, 32, 1);
    // Horizontal green leafy garland draped along the red dining wall!
    for (let gx2 = 0; gx2 < 32; gx2 += 4) {
      const dip = (gx2 % 16 === 4 || gx2 % 16 === 8) ? 1 : 0;
      p('#1d4724', gx2, 16 + dip, 4, 3);
      p('#3b8a42', gx2, 16 + dip, 4, 2);
      p('#62bd65', gx2 + 1, 16 + dip, 2, 1);
      if (gx2 % 8 === 4) p('#e3545e', gx2 + 1, 18 + dip, 2, 1); // tiny red berry
    }
    // Light-oak wood wainscoting lower wall (y=23..31)
    p('#5e3f25', 0, 23, 32, 1);
    p('#d1a673', 0, 24, 32, 6);
    p('#e3be8d', 0, 24, 32, 1);
    for (let px = 4; px < 32; px += 8) p('#a87e4e', px, 25, 1, 5);
    p('#7a5432', 0, 30, 32, 1);
    p('#0e141a', 0, 31, 32, 1);
  } else if (wallStyle === 'interior-kitchen') {
    // Warm Cream-Ivory Kitchen Upper Wall + Light-Oak Wainscoting
    p('#e3dccb', 0, 13, 32, 10);
    p('#efe9da', 0, 13, 32, 2);
    p('#cfc7b4', 0, 18, 32, 1);
    p('#cfc7b4', 15, 13, 1, 10);
    // Light-oak wainscoting
    p('#704e2f', 0, 23, 32, 1);
    p('#cca270', 0, 24, 32, 6);
    p('#deb887', 0, 24, 32, 1);
    for (let px = 4; px < 32; px += 8) p('#a37a4b', px, 25, 1, 5);
    p('#75502f', 0, 30, 32, 1);
    p('#0e141a', 0, 31, 32, 1);
  } else {
    // Exterior Sukonbu Snow-White Plaster Facade + Warm Timber Trim & Brick Plinth
    p('#ebe7dc', 0, 13, 32, 12);
    p('#f5f2e9', 0, 13, 32, 2);
    p('#ded9cb', 2, 15, 28, 9);
    p('#ebe7dc', 3, 16, 26, 7);
    p('#cfc9b8', 15, 13, 1, 12);
    // Warm wood-and-terracotta lower bistro plinth (y=25..31)
    p('#5e3f27', 0, 25, 32, 1);
    p('#b37e4e', 0, 26, 32, 4);
    p('#cc9866', 0, 26, 32, 1);
    p('#784f2e', 0, 30, 32, 1);
    p('#0e141a', 0, 31, 32, 1);
  }

  if (openW) p('#0e141a', 0, 10, 1, 22);
  if (openE) p('#0e141a', 31, 10, 1, 22);

  const r = dnRng(dnHash(gx, gy, 317));
  if (r() < 0.22 && wallStyle === 'exterior') {
    drawDiningCrack(p, r, 4 + Math.floor(r() * 24), 15 + Math.floor(r() * 8), 4 + Math.floor(r() * 4), 1, 13, 30, 12, '#9e978888', '#ffffff66');
  }
}

function drawDiningWallRoofBitmask(ctx, gx, gy, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, ww, hh) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, ww, hh); };
  const { openN, openS, openW, openE, diagNW, diagNE, diagSW, diagSE } = edges;

  p('#1e2733', 0, 0, 32, 32);
  p('#263242', 2, 2, 28, 28);
  p('#212c3a', 5, 5, 22, 22);
  p('#303e52', 4, 0, 24, 1);

  if (openN) {
    p('#0e141a', 0, 0, 32, 1);
    p('#f2eee3', 0, 1, 32, 2);
    p('#9da8b3', 0, 3, 32, 1);
  }
  if (openS) {
    p('#9da8b3', 0, 28, 32, 1);
    p('#ebe6da', 0, 29, 32, 2);
    p('#0e141a', 0, 31, 32, 1);
  }
  if (openW) {
    p('#0e141a', 0, 0, 1, 32);
    p('#ebe6da', 1, 0, 2, 32);
    p('#9da8b3', 3, 0, 1, 32);
  }
  if (openE) {
    p('#9da8b3', 28, 0, 1, 32);
    p('#ebe6da', 29, 0, 2, 32);
    p('#0e141a', 31, 0, 1, 32);
  }
  if (!openN && !openW && diagNW) { p('#ebe6da', 0, 0, 3, 3); p('#0e141a', 0, 0, 1, 1); }
  if (!openN && !openE && diagNE) { p('#ebe6da', 29, 0, 3, 3); p('#0e141a', 31, 0, 1, 1); }
  if (!openS && !openW && diagSW) { p('#ebe6da', 0, 29, 3, 3); p('#0e141a', 0, 31, 1, 1); }
  if (!openS && !openE && diagSE) { p('#ebe6da', 29, 29, 3, 3); p('#0e141a', 31, 31, 1, 1); }
}

// Warm Arched Multi-Pane Bistro Window (matches exterior right-wall glowing window!)
function drawBistroWindow(ctx, gx, gy) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  p('#0e141a', 6, 13, 20, 15);
  p('#4a3425', 7, 14, 18, 13);
  // Warm amber interior glow behind 6 panes
  p('#f2bd61', 9, 15, 14, 10);
  p('#ffe094', 10, 16, 12, 8);
  // Arched dark wood corner cutouts + muntin grid
  p('#4a3425', 9, 15, 2, 1);
  p('#4a3425', 21, 15, 2, 1);
  p('#4a3425', 15, 15, 2, 10);
  p('#4a3425', 9, 20, 14, 1);
  // Sill
  p('#785235', 5, 27, 22, 2);
  p('#c99d6c', 6, 27, 20, 1);
}

// Wooden Apple Emblem Plaque on Back-Left Kitchen Wall (lx=5, ly=0)
function drawAppleWallPlaque(ctx, gx, gy) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  p('#0e141a', 5, 12, 22, 14);
  p('#8c5d36', 6, 13, 20, 12);
  p('#b88252', 7, 14, 18, 10);
  // Crisp apple emblem in center
  p('#59331c', 15, 15, 2, 2);
  p('#3b8a42', 17, 15, 4, 2);
  p('#62bd65', 18, 15, 2, 1);
  p('#cf3642', 12, 17, 8, 6);
  p('#e85662', 13, 18, 6, 4);
  p('#ffa8b0', 13, 18, 2, 2);
}

// Hanging Woven Conical Pendant Lamp on North Wall
function drawPendantLampOnWall(ctx, gx, gy) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  p('#0e141a', 15, 10, 2, 5);
  p('#0e141a', 11, 14, 10, 7);
  p('#9e7446', 12, 15, 8, 5);
  p('#c99d65', 13, 16, 6, 3);
  p('#ffdf82', 13, 20, 6, 2);
  p('#fff6cc', 15, 20, 2, 2);
}

// =========================================================================
// 4. EXTERIOR SIGNATURE LANDMARKS: Blue-Gold Scalloped Awning + Mascots & Red Entry Portal
// =========================================================================

// Deep Royal-Blue & Gold Scalloped Awning + Red Bow + Perched Ebifrion & Rosetai (lx=3..6, ly=8 -> 122px wide flush with terrace!)
function drawBlueAwningAndMascots(ctx, gx, gy) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  const awW = 122;

  // Wooden support posts framing terrace awning sides
  p('#0e141a', 2, 24, 5, 16);
  p('#8f5e36', 3, 25, 3, 14);
  p('#0e141a', awW - 7, 24, 5, 16);
  p('#8f5e36', awW - 6, 25, 3, 14);

  // Drop shadow on patio below awning
  p('#0c111744', 2, 34, awW - 4, 5);

  // Sloped Deep Royal-Blue Bistro Awning Canopy (y=14..32)
  p('#0e141a', 1, 14, awW - 2, 19);
  p('#1d3f85', 2, 15, awW - 4, 17);
  // Subtle vertical royal-blue fabric panels
  for (let sx = 4; sx < awW - 4; sx += 12) {
    p('#2b58b3', sx, 15, 8, 14);
    p('#386bd1', sx + 1, 15, 5, 4);
  }
  // Scalloped Gold Trim along bottom valance (y=29..33)
  for (let sx = 3; sx < awW - 5; sx += 10) {
    p('#0e141a', sx - 1, 31, 10, 4);
    p('#1d3f85', sx, 29, 8, 4);
    p('#e6b640', sx, 31, 8, 2);
    p('#ffe07d', sx + 2, 32, 4, 1);
  }
  // Centered Pink-Red Ribbon Bow on Front Valance (x=54..74, y=26..35)
  const bx = 64;
  p('#0e141a', bx - 10, 26, 20, 9);
  p('#d63e52', bx - 9, 27, 7, 7);
  p('#f06577', bx - 8, 28, 4, 3);
  p('#d63e52', bx + 2, 27, 7, 7);
  p('#f06577', bx + 3, 28, 4, 3);
  p('#9e2232', bx - 2, 28, 4, 5);
  p('#ff8c9b', bx - 1, 29, 2, 2);
  // Trailing bow tails
  p('#0e141a', bx - 6, 34, 4, 4); p('#d63e52', bx - 5, 34, 2, 3);
  p('#0e141a', bx + 2, 34, 4, 4); p('#d63e52', bx + 3, 34, 2, 3);

  // --- GIANT EBIFRION MASCOT resting on left half of awning (x=8..66, y=-4..24) ---
  {
    const ex = 10;
    const ey = 0;
    const ell = (col, cx, cy, rx, ry) => {
      for (let dy2 = -ry; dy2 <= ry; dy2++) {
        const t = 1 - (dy2 * dy2) / (ry * ry + 0.01);
        if (t < 0) continue;
        const dx2 = Math.round(Math.sqrt(t) * rx);
        p(col, cx - dx2, cy + dy2, dx2 * 2 + 1, 1);
      }
    };
    // Plump curved fried-shrimp body tapering toward tail
    ell('#0e141a', ex + 33, ey + 14, 16, 9);
    ell('#d9a45b', ex + 33, ey + 14, 15, 8);
    ell('#ebc07a', ex + 32, ey + 12, 13, 5);
    // Crispy pink-red twin shrimp tail fan on right!
    ell('#0e141a', ex + 50, ey + 13, 5, 4);
    ell('#0e141a', ex + 50, ey + 19, 5, 4);
    ell('#e86d77', ex + 50, ey + 13, 4, 3);
    ell('#e86d77', ex + 50, ey + 19, 4, 3);
    p('#ff9ca4', ex + 48, ey + 12, 3, 2);
    p('#ff9ca4', ex + 48, ey + 18, 3, 2);
    // Fluffy round scalloped lion mane (outline + warm golden brown)
    ell('#0e141a', ex + 13, ey + 12, 13, 12);
    ell('#0e141a', ex + 6, ey + 3, 4, 3);  // left ear
    ell('#0e141a', ex + 20, ey + 3, 4, 3); // right ear
    ell('#a8733d', ex + 13, ey + 12, 12, 11);
    ell('#c79054', ex + 13, ey + 11, 10, 9);
    ell('#c79054', ex + 6, ey + 3, 3, 2);
    ell('#c79054', ex + 20, ey + 3, 3, 2);
    // Soft round cream face inside mane
    ell('#f7ebd2', ex + 13, ey + 12, 8, 7);
    ell('#fff6e6', ex + 13, ey + 10, 6, 4);
    // Happy sleepy Ebifrion eyes, rosy cheeks & tiny snout
    p('#3b2517', ex + 8, ey + 12, 3, 1);
    p('#3b2517', ex + 15, ey + 12, 3, 1);
    p('#e89982', ex + 7, ey + 14, 3, 2);
    p('#e89982', ex + 16, ey + 14, 3, 2);
    p('#fffdf7', ex + 11, ey + 13, 4, 3);
    p('#3b2517', ex + 12, ey + 13, 2, 1);
  }

  // --- GIANT ROSETAI APPLE KNIGHT MASCOT resting on right half of awning (x=80..114, y=-2..24) ---
  {
    const rx = 82;
    const ry = 0;
    const ell = (col, cx, cy, rx2, ry2) => {
      for (let dy2 = -ry2; dy2 <= ry2; dy2++) {
        const t = 1 - (dy2 * dy2) / (ry2 * ry2 + 0.01);
        if (t < 0) continue;
        const dx2 = Math.round(Math.sqrt(t) * rx2);
        p(col, cx - dx2, cy + dy2, dx2 * 2 + 1, 1);
      }
    };
    // Stem & curved green apple leaf sprouting from top
    p('#0e141a', rx + 13, ry - 2, 3, 6);
    p('#7a4e26', rx + 14, ry - 1, 1, 4);
    ell('#0e141a', rx + 21, ry + 1, 6, 3);
    ell('#42a349', rx + 21, ry + 1, 5, 2);
    p('#73d478', rx + 19, ry, 4, 1);
    // Round red apple-knight sphere!
    ell('#0e141a', rx + 14, ry + 13, 12, 11);
    ell('#cf3245', rx + 14, ry + 13, 11, 10);
    ell('#eb4b5e', rx + 14, ry + 10, 9, 5);
    // Rounded silver knight visor plate (front-left)
    ell('#0e141a', rx + 10, ry + 14, 7, 7);
    ell('#c7cfd6', rx + 10, ry + 14, 6, 6);
    ell('#e4eaf0', rx + 9, ry + 12, 4, 3);
    // Dark vertical helmet eye slits
    p('#1e242b', rx + 7, ry + 11, 2, 5);
    p('#1e242b', rx + 12, ry + 11, 2, 5);
    // Green circular side headphone disc on right
    ell('#0e141a', rx + 20, ry + 14, 4, 5);
    ell('#3b9e4b', rx + 20, ry + 14, 3, 4);
    ell('#24303b', rx + 20, ry + 14, 2, 2);
    // Cute blue bow tie under chin
    p('#0e141a', rx + 4, ry + 19, 10, 5);
    p('#3c6ad4', rx + 5, ry + 20, 8, 3);
    p('#6b95f0', rx + 6, ry + 20, 2, 2);
    p('#6b95f0', rx + 10, ry + 20, 2, 2);
  }
}

// Signature Red Double Doors + Sukonbu Ears & Pouring "Cheers" Beer Mug Crest (3 tiles wide: lx=9..11, ly=11)
function drawTarafukuEntryPortal(ctx, gx, gy, open) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };

  // Left & Right warm lantern sconces beside doors
  const drawSconce = (sx, sy) => {
    p('#0e141a', sx, sy, 8, 11);
    p('#453224', sx + 1, sy + 1, 6, 9);
    p('#f5c85c', sx + 2, sy + 3, 4, 5);
    p('#fff3bd', sx + 3, sy + 4, 2, 3);
  };
  drawSconce(17, 16);
  drawSconce(71, 16);

  // Decorative wooden portal pilasters framing center doorway (x=28..67)
  p('#0e141a', 27, 4, 42, 28);
  p('#d6a874', 28, 5, 40, 26);
  p('#f0c997', 29, 6, 38, 3);
  p('#9e6f40', 28, 5, 3, 26);
  p('#9e6f40', 65, 5, 3, 26);

  // --- SUKONBU EARS + PENTAGRAM CONE HAT + POURING GOLDEN "CHEERS" BEER MUG CREST (y=-20..8) ---
  // Rounded White Sukonbu Gable Faceplate (x=26..70, y=-6..8)
  p('#0e141a', 28, -7, 40, 1);
  p('#0e141a', 26, -6, 44, 15);
  p('#f2eee4', 27, -5, 42, 13);
  p('#ffffff', 29, -5, 38, 4);
  // Crisp Tapered Triangular White Sukonbu Fox Ears!
  for (let row = 0; row < 10; row++) {
    const wEar = Math.min(11, 2 + row);
    // Left pointed ear leaning slightly outward
    p('#0e141a', 27, -15 + row, wEar + 1, 1);
    if (row >= 1) p('#f2eee4', 28, -15 + row, Math.max(1, wEar - 1), 1);
    if (row >= 4) p('#7b8694', 29, -15 + row, Math.max(1, wEar - 4), 1);
    // Right pointed ear mirrored
    p('#0e141a', 69 - wEar, -15 + row, wEar + 1, 1);
    if (row >= 1) p('#f2eee4', 70 - wEar, -15 + row, Math.max(1, wEar - 1), 1);
    if (row >= 4) p('#7b8694', 72 - wEar, -15 + row, Math.max(1, wEar - 4), 1);
  }
  // Tapered Dark-Grey Pointed Pentagram Cone Hat on top-right!
  for (let row = 0; row < 10; row++) {
    const hw = Math.floor(row * 0.65) + 1;
    p('#0e141a', 54 - hw - 1, -18 + row, hw * 2 + 2, 1);
    p('#3b404d', 54 - hw, -18 + row, hw * 2, 1);
  }
  p('#ffffff', 53, -13, 2, 3); // white pentagram star mark
  // Cute Sukonbu half-closed eyes, soft pink cheeks & glowing warm open mouth
  p('#262c36', 32, -1, 5, 2);
  p('#262c36', 59, -1, 5, 2);
  p('#f29ea9', 29, 2, 6, 3);
  p('#f29ea9', 61, 2, 6, 3);
  p('#4d241c', 42, -1, 12, 8);
  p('#f5c04c', 43, 0, 10, 6);
  p('#ffe691', 45, 1, 6, 4);
  // Tilted Golden Foaming "Cheers" Beer Mug pouring into Sukonbu mouth!
  p('#0e141a', 37, -20, 15, 11);
  p('#7ea8e6', 38, -19, 13, 9);
  p('#e8a33a', 39, -18, 10, 7);
  p('#ffc95c', 40, -17, 7, 4);
  p('#0e141a', 41, -22, 7, 3); p('#7ea8e6', 42, -21, 5, 2); // top handle loop
  p('#ffffff', 46, -19, 6, 7);   // overflowing frothy foam!
  p('#fff5d6', 47, -12, 4, 12);  // golden-white striped pour stream!
  p('#f0a832', 48, -10, 2, 2);
  p('#f0a832', 48, -6, 2, 2);
  p('#f0a832', 48, -2, 2, 2);

  // --- D-1 RED DOUBLE DOORS (center tile x=32..63 -> 28x28px portal inside x=34..61) ---
  const dx0 = 34;
  const dw = 28;
  const dy0 = 8;
  const dh = 24;
  p('#0e141a', dx0 - 2, dy0 - 1, dw + 4, dh + 1);
  p('#592024', dx0 - 1, dy0, dw + 2, dh);

  if (open) {
    // Open interior threshold floor seamlessly visible
    p('#3e4b5e', dx0, dy0, dw, dh);
    p('#b8b1a2', dx0 + 7, dy0, 14, dh);
    p('#0e141a77', dx0, dy0, dw, 3); // ceiling lintel shade
    // Folded crimson double doors tucked neatly inside left & right jambs (4px each)
    p('#0e141a', dx0, dy0, 5, dh);
    p('#b52d36', dx0 + 1, dy0 + 1, 3, dh - 2);
    p('#f2cb57', dx0 + 3, dy0 + 11, 1, 4);
    p('#0e141a', dx0 + dw - 5, dy0, 5, dh);
    p('#b52d36', dx0 + dw - 4, dy0 + 1, 3, dh - 2);
    p('#f2cb57', dx0 + dw - 4, dy0 + 11, 1, 4);
  } else {
    // Closed Hololive DREAMS Red Double Doors with upper warm glass panes & gold handles!
    // Left door leaf (dx0..dx0+13)
    p('#b82e35', dx0, dy0, 13, dh - 1);
    p('#cf424a', dx0 + 1, dy0 + 1, 11, 2);
    p('#8f2027', dx0 + 1, dy0 + dh - 3, 11, 2);
    // Right door leaf (dx0+15..dx0+27)
    p('#b82e35', dx0 + 15, dy0, 13, dh - 1);
    p('#cf424a', dx0 + 16, dy0 + 1, 11, 2);
    p('#8f2027', dx0 + 16, dy0 + dh - 3, 11, 2);
    // Center seam
    p('#2b0d10', dx0 + 13, dy0, 2, dh - 1);
    // Warm multi-pane upper windows on each red door leaf
    for (const wx of [dx0 + 2, dx0 + 17]) {
      p('#471317', wx, dy0 + 3, 9, 8);
      p('#f2c063', wx + 1, dy0 + 4, 7, 6);
      p('#ffe299', wx + 2, dy0 + 5, 5, 4);
      p('#782026', wx + 4, dy0 + 4, 1, 6);
      p('#782026', wx + 1, dy0 + 7, 7, 1);
      // Recessed lower wooden door panel
      p('#8f2027', wx, dy0 + 14, 9, 6);
      p('#a82830', wx + 1, dy0 + 15, 7, 4);
    }
    // Bright gold vertical push handles
    p('#593b0c', dx0 + 11, dy0 + 12, 2, 6);
    p('#f5d061', dx0 + 11, dy0 + 12, 1, 5);
    p('#593b0c', dx0 + 15, dy0 + 12, 2, 6);
    p('#f5d061', dx0 + 16, dy0 + 12, 1, 5);
    // Ground contact line
    p('#0e141a', dx0 - 2, dy0 + dh - 1, dw + 4, 1);
  }
}

// =========================================================================
// 5. BESPOKE 32x32 DCSS PROPS (Open Kitchen, L-Counter + 4 Gen 1 Displays,
//    5-Seat Apple Table, Bistro Furniture, Giant Haaton+Tarantula Apple Tree)
// =========================================================================

// Shared helper: Olive-Green & Red-Kickplate Serving Counter base (matches Hololive DREAMS!)
function drawOliveCounterBase(p, ox, oy, wPx, connectLeft, connectRight) {
  p('#0c111744', ox + 1, oy + 28, wPx - 1, 4); // drop shadow
  const x0 = connectLeft ? ox : ox + 1;
  const x1 = connectRight ? ox + wPx : ox + wPx - 1;
  const cw = x1 - x0;
  p('#0e141a', x0, oy + 4, cw, 26);
  // Light-oak wood countertop (y=5..12)
  p('#d6a870', x0 + (connectLeft ? 0 : 1), oy + 5, cw - (connectLeft ? 0 : 1) - (connectRight ? 0 : 1), 8);
  p('#ebd0a0', x0 + (connectLeft ? 0 : 1), oy + 5, cw - (connectLeft ? 0 : 1) - (connectRight ? 0 : 1), 2);
  p('#a67844', x0, oy + 12, cw, 1);
  // Olive-green front wood paneling (y=13..24)
  p('#597046', x0 + (connectLeft ? 0 : 1), oy + 13, cw - (connectLeft ? 0 : 1) - (connectRight ? 0 : 1), 12);
  p('#6c8756', x0 + (connectLeft ? 0 : 1), oy + 13, cw - (connectLeft ? 0 : 1) - (connectRight ? 0 : 1), 2);
  for (let px = ox + 4; px < ox + wPx - 4; px += 16) {
    p('#425434', px, oy + 15, 12, 8);
    p('#60784c', px + 1, oy + 16, 10, 6);
  }
  // Iconic bright red bottom kickplate trim (y=25..29)
  p('#3b1216', x0, oy + 25, cw, 1);
  p('#b53339', x0 + (connectLeft ? 0 : 1), oy + 26, cw - (connectLeft ? 0 : 1) - (connectRight ? 0 : 1), 3);
  p('#cf484e', x0 + (connectLeft ? 0 : 1), oy + 26, cw - (connectLeft ? 0 : 1) - (connectRight ? 0 : 1), 1);
}

function drawDiningProp(ctx, kind, gx, gy, span = 1) {
  const ox = gx * 32;
  const oy = gy * 32;
  const wPx = span * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(ox + x, oy + y, w, h); };

  if (kind === 'kitchen-sink') {
    // 2-tile Stainless Steel Sink + Hanging Ladle Rack & Spice Shelf (64x40px)
    p('#0c111744', 2, 28, 60, 4);
    // Back splash & hanging utensils rising slightly onto kitchen wall (y=-8..5)
    p('#0e141a', 4, -8, 56, 12);
    p('#8f643c', 5, -7, 54, 4); // wooden spice shelf
    p('#ba8a58', 6, -7, 52, 2);
    // Tiny colorful spice jars on shelf
    p('#d94a4a', 9, -11, 5, 4); p('#ffffff', 10, -12, 3, 1);
    p('#4fa359', 16, -11, 5, 4); p('#ffffff', 17, -12, 3, 1);
    p('#f0c24d', 23, -10, 5, 3);
    // Stainless steel hanging bar & ladles/spatulas
    p('#b8c4cf', 32, -5, 24, 2);
    p('#dce5ed', 36, -3, 2, 6); p('#dce5ed', 35, 2, 4, 3);
    p('#dce5ed', 44, -3, 2, 7); p('#dce5ed', 43, 3, 4, 2);
    p('#dce5ed', 51, -3, 2, 6);
    // Stainless steel sink cabinet body (y=4..29)
    p('#0e141a', 2, 4, 60, 26);
    p('#c2ccd4', 3, 5, 58, 10); // steel countertop
    p('#dfe7ed', 4, 5, 56, 2);
    // Deep recessed sink basin (left half) + faucet
    p('#4e5a66', 7, 7, 22, 7);
    p('#6c7a87', 8, 8, 20, 5);
    p('#0e141a', 16, 1, 5, 7);
    p('#e6eff7', 17, 2, 3, 5);
    // Dish drying rack on right half
    p('#95a3b0', 34, 7, 22, 6);
    p('#f7f4ec', 37, 5, 3, 6);
    p('#f7f4ec', 42, 5, 3, 6);
    p('#f7f4ec', 47, 5, 3, 6);
    // Brushed metal cabinet doors below
    p('#8b98a6', 3, 16, 58, 13);
    p('#727f8c', 6, 18, 24, 9); p('#a2b0bd', 7, 19, 22, 7);
    p('#727f8c', 34, 18, 24, 9); p('#a2b0bd', 35, 19, 22, 7);
    p('#2c3540', 26, 21, 2, 4); p('#2c3540', 36, 21, 2, 4);
  } else if (kind === 'deck-oven') {
    // 2-tile Tall Glowing Multi-Tier Commercial Deck Oven (64x44px!)
    p('#0c111744', 3, 28, 58, 4);
    p('#0e141a', 3, -12, 58, 42);
    p('#9daab5', 4, -11, 56, 40);
    p('#c8d3dc', 5, -10, 54, 4);
    p('#7e8b96', 4, 24, 56, 5);
    // Exhaust hood lip on top
    p('#64707a', 6, -10, 52, 2);
    // Two glowing warm-amber oven decks!
    for (const dy of [-5, 9]) {
      p('#2c3540', 7, dy, 38, 11);
      p('#e89432', 9, dy + 2, 34, 7); // glowing glass window
      p('#ffc857', 10, dy + 3, 32, 5);
      // Golden baked loaves silhouettes inside oven
      p('#9c5619', 13, dy + 5, 8, 3); p('#cc7c32', 14, dy + 4, 6, 2);
      p('#9c5619', 26, dy + 5, 9, 3); p('#cc7c32', 27, dy + 4, 7, 2);
      // Heavy chrome handle bar across glass
      p('#dfe7ed', 9, dy + 1, 34, 1);
      // Control dials & red power LED on right panel
      p('#45505c', 47, dy, 10, 11);
      p('#e64545', 49, dy + 2, 2, 2);
      p('#dce5ed', 53, dy + 2, 2, 2);
      p('#dce5ed', 49, dy + 6, 2, 2);
      p('#dce5ed', 53, dy + 6, 2, 2);
    }
  } else if (kind === 'sticker-fridge') {
    // 2-tile Tall Double-Door Stainless Commercial Fridge covered in Colorful Gen 1 Magnets (64x46px!)
    p('#0c111744', 5, 28, 54, 4);
    p('#0e141a', 5, -14, 54, 44);
    p('#b0bcc7', 6, -13, 52, 42);
    p('#d6e0e8', 7, -12, 50, 5);
    // Twin doors seam
    p('#4e5966', 31, -8, 2, 36);
    p('#8f9ca8', 7, -7, 24, 34); p('#c4cfd9', 8, -6, 22, 32);
    p('#8f9ca8', 33, -7, 24, 34); p('#c4cfd9', 34, -6, 22, 32);
    // Vertical steel handles
    p('#3a444f', 26, 2, 3, 14); p('#eef4fa', 27, 3, 1, 12);
    p('#3a444f', 35, 2, 3, 14); p('#eef4fa', 36, 3, 1, 12);
    // Colorful Gen 1 magnets & recipe notes stuck to fridge doors!
    p('#56c8e8', 11, -3, 5, 5); p('#ffffff', 12, -2, 3, 3); // Fubuki cyan magnet
    p('#eb4b59', 18, 0, 5, 4);  p('#ffe07d', 19, 1, 3, 2); // Haachama red-gold note
    p('#f59a38', 12, 8, 6, 5);  p('#fff3d1', 13, 9, 4, 3); // Matsuri orange memo
    p('#4bb356', 42, -2, 6, 5); p('#d93b47', 44, -1, 3, 3); // Aki apple magnet
    p('#e670a8', 46, 8, 5, 6);  p('#fff0f7', 47, 9, 3, 4); // Recipe card
    p('#4a7ae0', 40, 16, 6, 4);
    // Bottom vent grille
    p('#535f6b', 9, 25, 46, 3);
  } else if (kind === 'apple-crates') {
    // Stacked Cardboard Apple Produce Crates & Blue Kitchen Bin (32x36px)
    p('#0c111744', 2, 28, 28, 4);
    // Bottom blue plastic kitchen crate
    p('#0e141a', 2, 13, 28, 17);
    p('#2d62a8', 3, 14, 26, 15);
    p('#4480cc', 4, 15, 24, 4);
    p('#1c4275', 6, 20, 20, 6);
    // Top cardboard produce box brimming with red apples!
    p('#0e141a', 4, 0, 24, 16);
    p('#b58550', 5, 1, 22, 14);
    p('#cfa06b', 6, 2, 20, 12);
    p('#7a532b', 6, 7, 20, 1);
    // Red apples mounded on top
    for (const [ax, ay] of [[8, -2], [14, -3], [20, -2], [11, 1], [17, 1]]) {
      p('#0e141a', ax - 1, ay - 1, 7, 6);
      p('#d63643', ax, ay, 5, 4);
      p('#ff8c94', ax + 1, ay, 2, 1);
      p('#47a84e', ax + 3, ay - 1, 2, 2);
    }
  } else if (kind === 'prep-island') {
    // 2-tile Stainless Steel Center Kitchen Prep Island w/ Cutting Board, Baguette & White Pot (64x36px)
    p('#0c111744', 3, 28, 58, 4);
    p('#0e141a', 3, 4, 58, 26);
    p('#cbd5de', 4, 5, 56, 12);
    p('#e8eff5', 5, 5, 54, 2);
    // Lower stainless legs & open shelf
    p('#5a6773', 4, 17, 56, 12);
    p('#95a3b0', 7, 22, 50, 3);
    p('#cbd5de', 5, 17, 4, 12);
    p('#cbd5de', 55, 17, 4, 12);
    // Wooden cutting board + golden baguette loaf (left)
    p('#0e141a', 8, 6, 22, 9);
    p('#c79156', 9, 7, 20, 7);
    p('#e0ae72', 10, 7, 18, 2);
    p('#8f541d', 11, 8, 16, 4);
    p('#e8b25a', 12, 8, 14, 3); // crusty baguette
    p('#fff0b8', 14, 8, 2, 1); p('#fff0b8', 19, 8, 2, 1);
    // White enamel cooking pot w/ lid & red handle (right)
    p('#0e141a', 37, 0, 18, 15);
    p('#ebe8df', 38, 4, 16, 10);
    p('#ffffff', 39, 5, 12, 4);
    p('#c7c2b6', 38, 11, 16, 3);
    p('#d93b47', 44, 1, 4, 3); // lid knob
    p('#4e5966', 35, 6, 3, 3); p('#4e5966', 54, 6, 3, 3); // pot ears
  } else if (kind === 'kitchen-barrel') {
    // Oak Apple-Cider Barrel & Orange Bin (32x34px)
    p('#0c111744', 4, 27, 24, 4);
    p('#0e141a', 5, 2, 22, 27);
    p('#9c6838', 6, 3, 20, 25);
    p('#ba834c', 8, 4, 16, 23);
    p('#d19c64', 11, 4, 8, 22);
    // Top barrel lid
    p('#7a4e26', 8, 4, 16, 5);
    p('#b5804a', 9, 5, 14, 3);
    // Iron hoops
    p('#38414d', 6, 10, 20, 2); p('#6e7c8c', 8, 10, 12, 1);
    p('#38414d', 6, 21, 20, 2); p('#6e7c8c', 8, 21, 12, 1);
  } else if (kind === 'wall-banquette') {
    // 2-tile Warm Wood Wall Banquette Bench & Narrow Bistro Ledge (64x34px)
    p('#0c111744', 2, 28, 60, 4);
    // Wooden bench backrest along north wall
    p('#0e141a', 2, 2, 60, 16);
    p('#9e6a3b', 3, 3, 58, 14);
    p('#bd8653', 4, 4, 56, 4);
    // Red padded bistro cushion
    p('#0e141a', 3, 12, 58, 9);
    p('#b8333b', 4, 13, 56, 7);
    p('#d44850', 5, 14, 54, 2);
    // Narrow wooden ledge table in front
    p('#0e141a', 5, 20, 54, 10);
    p('#d1a068', 6, 21, 52, 5);
    p('#e6bc8a', 7, 21, 50, 2);
    p('#784f2b', 6, 26, 52, 3);
    // Tiny teacup & plate
    p('#ffffff', 16, 21, 6, 4); p('#d45353', 18, 22, 2, 2);
    p('#ffffff', 42, 21, 5, 4); p('#5ec2e6', 43, 22, 3, 2);
  } else if (kind === 'counter-fubuki') {
    // 2-tile Olive-Green Counter: Glass Donut Display Case (4 donuts!) + White Sukonbu Figurine (Fubuki!)
    drawOliveCounterBase(p, 0, 0, wPx, false, true);
    // Glass Pastry Display Case on left (x=4..36, y=-7..11)
    p('#0e141a', 4, -7, 32, 18);
    p('#dbe6f0', 5, -6, 30, 16); // white-silver frame
    p('#8fb2cc', 7, -4, 26, 12); // glass window tint
    p('#b8d6eb', 8, -3, 24, 5);  // glass shine
    // 4 Colorful Glazed Donuts inside case!
    const donuts = [[10, -2, '#f082a8'], [21, -2, '#7d4928'], [10, 4, '#f2cc5c'], [21, 4, '#6cc4e8']];
    for (const [dx2, dy2, glaze] of donuts) {
      p('#0e141a', dx2, dy2, 8, 5);
      p('#d99e57', dx2 + 1, dy2 + 1, 6, 3);
      p(glaze, dx2 + 1, dy2 + 1, 6, 2);
      p('#8fb2cc', dx2 + 3, dy2 + 2, 2, 1); // donut hole
    }
    // Cute Rounded White Sukonbu Figurine on right (x=41..59, y=-10..10)!
    // Tapered triangular white fox ears
    for (let r = 0; r < 5; r++) {
      p('#0e141a', 43, -10 + r, 2 + r, 1);
      if (r > 0) p('#ffffff', 44, -10 + r, Math.max(1, r), 1);
      p('#0e141a', 56 - r, -10 + r, 2 + r, 1);
      if (r > 0) p('#ffffff', 57 - r, -10 + r, Math.max(1, r), 1);
    }
    p('#0e141a', 43, -6, 14, 1);
    p('#0e141a', 42, -5, 16, 14);
    p('#0e141a', 43, 9, 14, 1);
    p('#f7f5f0', 43, -5, 14, 14);
    p('#ffffff', 44, -4, 12, 6);
    p('#242c38', 46, 0, 2, 2); p('#242c38', 52, 0, 2, 2);
    p('#f29ea9', 44, 2, 2, 2); p('#f29ea9', 54, 2, 2, 2);
    p('#56c8e8', 43, 6, 14, 3); p('#8ae0f7', 45, 6, 10, 1);
  } else if (kind === 'counter-haachama') {
    // 2-tile Olive-Green Counter: Haachama Tarantula-Ramen Bowl + Yellow Haaton Figurine!
    drawOliveCounterBase(p, 0, 0, wPx, true, true);
    // Iconic Haachama Tarantula-Ramen Bowl (x=5..33, y=-6..11)
    p('#0e141a', 7, -3, 22, 1);
    p('#0e141a', 6, -2, 24, 12);
    p('#0e141a', 8, 10, 20, 1);
    p('#c7323c', 7, 3, 22, 7);
    p('#e64c56', 8, 4, 20, 3);
    p('#f5d178', 8, -2, 20, 6);
    p('#d9a648', 10, 0, 16, 3);
    p('#8f5e36', 13, -7, 2, 6);
    p('#8f5e36', 20, -7, 2, 6);
    // Black Tarantula perched on the noodles!
    p('#16161f', 15, -3, 6, 8);
    p('#16161f', 14, -2, 8, 6);
    p('#383a4d', 16, -1, 4, 3);
    p('#16161f', 10, -2, 4, 1); p('#16161f', 9, 1, 5, 1); p('#16161f', 10, 3, 4, 1);
    p('#16161f', 22, -2, 4, 1); p('#16161f', 22, 1, 5, 1); p('#16161f', 22, 3, 4, 1);
    // Cute Rounded Yellow Haaton Figurine on right (x=40..58, y=-9..10)!
    p('#0e141a', 42, -9, 4, 4); p('#f5cf45', 43, -8, 2, 3);
    p('#0e141a', 52, -9, 4, 4); p('#f5cf45', 53, -8, 2, 3);
    p('#eb4b68', 51, -9, 4, 3);
    p('#0e141a', 43, -7, 12, 1);
    p('#0e141a', 41, -6, 16, 15);
    p('#0e141a', 43, 9, 12, 1);
    p('#f5cf45', 42, -6, 14, 15);
    p('#ffe378', 43, -5, 12, 6);
    p('#2b1e14', 45, -1, 2, 2); p('#2b1e14', 51, -1, 2, 2);
    p('#eb6378', 47, 1, 4, 3); p('#4a1922', 48, 2, 1, 1); p('#4a1922', 50, 2, 1, 1);
    p('#7a5126', 44, 6, 10, 1);
  } else if (kind === 'counter-matsuri') {
    // 1-tile Olive-Green Counter: Golden Ebifrion Crispy Shrimp Plate (Matsuri!)
    drawOliveCounterBase(p, 0, 0, wPx, true, true);
    // Rounded white serving plate
    p('#0e141a', 5, 1, 22, 1);
    p('#0e141a', 3, 2, 26, 8);
    p('#0e141a', 5, 10, 22, 1);
    p('#f2eee6', 4, 2, 24, 8);
    p('#ffffff', 6, 3, 20, 5);
    // Rounded Golden Ebifrion fried-shrimp lion sitting on plate!
    p('#0e141a', 8, -7, 14, 1);
    p('#0e141a', 6, -6, 18, 13);
    p('#0e141a', 8, 7, 14, 1);
    p('#d99a45', 7, -5, 16, 12);
    p('#f0bc65', 8, -4, 14, 8);
    // Forked pink-red shrimp tail sticking up right
    p('#0e141a', 22, -6, 5, 4); p('#0e141a', 22, -1, 5, 4);
    p('#e65762', 23, -5, 3, 2); p('#e65762', 23, 0, 3, 2);
    // Cute cream lion face on left
    p('#fff3d6', 9, -3, 9, 8);
    p('#382315', 10, 0, 2, 1); p('#382315', 15, 0, 2, 1);
    p('#382315', 13, 2, 2, 1);
  } else if (kind === 'counter-aki') {
    // 2-tile Olive-Green Counter: Rounded Apple Rosetai Figurine + Foaming Golden "Cheers" Beer Mug & Bread Basket (Aki!)
    drawOliveCounterBase(p, 0, 0, wPx, true, false);
    // Rounded Apple Rosetai Figurine on left (x=5..24, y=-9..10)
    p('#0e141a', 13, -11, 8, 5); p('#42a349', 14, -10, 6, 3);
    p('#0e141a', 8, -7, 13, 1);
    p('#0e141a', 6, -6, 17, 15);
    p('#0e141a', 8, 9, 13, 1);
    p('#cf3245', 7, -6, 15, 15);
    p('#eb4b5e', 8, -5, 13, 5);
    p('#d2d9e0', 8, -3, 9, 10);
    p('#1e242b', 10, -1, 2, 4); p('#1e242b', 14, -1, 2, 4);
    p('#3b9e4b', 18, -1, 3, 5);
    p('#3c6ad4', 8, 7, 8, 3);
    // Tall Foaming Golden "Cheers" Beer Mug (x=27..42, y=-11..10)
    p('#0e141a', 28, -8, 12, 18);
    p('#e69d32', 29, -4, 10, 13);
    p('#ffc857', 30, -3, 7, 10);
    p('#0e141a', 39, -3, 5, 10); p('#d2dce6', 40, -2, 3, 8); p('#d6a870', 40, 0, 2, 4); // glass handle
    // Overflowing white beer foam!
    p('#0e141a', 27, -11, 14, 7);
    p('#ffffff', 28, -10, 12, 6);
    p('#fff2cc', 29, -6, 10, 2);
    // Warm Woven Bread & Croissant Basket (x=46..61, y=-2..10)
    p('#0e141a', 46, 1, 15, 10);
    p('#9c6838', 47, 2, 13, 8);
    p('#c79258', 48, 3, 11, 6);
    p('#e8b25a', 48, -1, 6, 4); p('#f5cf7a', 53, -2, 6, 5);
  } else if (kind === 'counter-return') {
    // Vertical L-Return Counter Corner (32x34px) holding Apple-Berry Fruit Tart & Glass Bottle
    p('#0c111744', 2, 28, 28, 4);
    p('#0e141a', 1, -2, 30, 32);
    // Light oak wood countertop connecting seamlessly to north counter!
    p('#d6a870', 2, -2, 28, 18);
    p('#ebd0a0', 3, -1, 26, 3);
    p('#a67844', 2, 15, 28, 1);
    // Olive-green front & red kickplate
    p('#597046', 2, 16, 28, 10);
    p('#425434', 6, 18, 20, 6);
    p('#60784c', 7, 19, 18, 4);
    p('#b53339', 2, 26, 28, 3);
    // Colorful Fruit Tart Plate & Glass Syrup Bottle
    p('#0e141a', 5, 2, 16, 11);
    p('#f5f2eb', 6, 3, 14, 9);
    p('#d99b4e', 8, 4, 10, 7); // tart crust
    p('#e64553', 10, 5, 3, 3); p('#f5cc45', 14, 6, 3, 2); p('#47a84e', 12, 8, 3, 2);
    p('#0e141a', 22, -2, 6, 13);
    p('#4ba66a', 23, 1, 4, 9); p('#85e0a2', 24, 2, 1, 6); p('#d4a870', 24, -1, 2, 2);
  } else if (kind === 'apple-table-5seat') {
    // 3-tile SHOWSTOPPER: Iconic Hololive DREAMS 5-Seat Round Wooden Table + 5 Plump Green Apple Armchairs (96x56px!)
    p('#0c111744', 10, 29, 76, 8);
    const ell = (col, cx, cy, rx, ry) => {
      for (let dy2 = -ry; dy2 <= ry; dy2++) {
        const t = 1 - (dy2 * dy2) / (ry * ry + 0.01);
        if (t < 0) continue;
        const dx2 = Math.round(Math.sqrt(t) * rx);
        p(col, cx - dx2, cy + dy2, dx2 * 2 + 1, 1);
      }
    };

    // Helper: Plump Rounded Green Apple Armchair with leafy collar & tiny red apple blossom!
    const drawAppleChair = (cx, cy, facing) => {
      ell('#0e141a', cx, cy, 10, 9);
      ell('#2c7a36', cx, cy, 9, 8);
      ell('#47a84e', cx, cy - 1, 8, 7);
      ell('#6ed172', cx, cy - 2, 6, 4);
      ell('#8be38d', cx, cy, 5, 4); // plump green seat cushion
      // Cute red apple blossom accent on backrest
      const ax = facing === 'L' ? cx - 7 : facing === 'R' ? cx + 4 : cx - 2;
      const ay = facing === 'S' ? cy - 7 : facing === 'N' ? cy + 3 : cy - 5;
      p('#cf3245', ax, ay, 4, 3);
      p('#ff919a', ax + 1, ay, 1, 1);
    };

    // 2 Back Apple Armchairs (behind top of round table)
    drawAppleChair(30, -4, 'S');
    drawAppleChair(66, -4, 'S');
    // 2 Side Apple Armchairs (left & right of round table)
    drawAppleChair(14, 15, 'L');
    drawAppleChair(82, 15, 'R');

    // Large Round Warm-Oak 5-Seat Dining Table (center x=48, y=13, rx=28, ry=16)
    for (let dy2 = -15; dy2 <= 18; dy2++) {
      const t = 1 - (dy2 * dy2) / (17 * 17);
      if (t < 0) continue;
      const dx2 = Math.floor(Math.sqrt(t) * 29);
      p('#0e141a', 48 - dx2 - 1, 12 + dy2, dx2 * 2 + 3, 1);
      if (dy2 <= 12) {
        p('#c9945a', 48 - dx2, 12 + dy2, dx2 * 2 + 1, 1);
        if (dy2 < 0) p('#deb078', 48 - dx2 + 2, 12 + dy2, Math.max(0, (dx2 - 2) * 2 + 1), 1);
      } else {
        p('#7d5129', 48 - dx2, 12 + dy2, dx2 * 2 + 1, 1);
      }
    }
    p('#0e141a', 42, 29, 12, 6);
    p('#6e4522', 43, 29, 10, 5);
    const dishes = [[34, 4, '#eb636b'], [56, 4, '#f5c249'], [26, 13, '#5ec2e6'], [63, 13, '#73d478'], [45, 19, '#f082a8']];
    for (const [dx2, dy2, food] of dishes) {
      p('#0e141a', dx2, dy2, 9, 6);
      p('#f7f4ec', dx2 + 1, dy2 + 1, 7, 4);
      p(food, dx2 + 2, dy2 + 2, 5, 2);
    }
    p('#0e141a', 45, 7, 6, 8);
    p('#4e878c', 46, 10, 4, 4);
    p('#e64558', 46, 7, 4, 3);
    p('#47a84e', 47, 9, 2, 2);
    drawAppleChair(48, 28, 'N');
  } else if (kind === 'west-ledge-table') {
    // 2-tile Cozy Wooden Ledge Table & Pair of Round Stools (foreground-left dining seating, 64x34px)
    p('#0c111744', 3, 28, 58, 4);
    p('#0e141a', 4, 6, 56, 16);
    p('#c9945a', 5, 7, 54, 10);
    p('#e0b37b', 6, 7, 52, 3);
    p('#7d5129', 5, 17, 54, 4);
    // Table legs
    p('#0e141a', 7, 21, 5, 9); p('#8c5b30', 8, 21, 3, 8);
    p('#0e141a', 52, 21, 5, 9); p('#8c5b30', 53, 21, 3, 8);
    // Coffee mug & pastry plate on table
    p('#ffffff', 16, 9, 8, 5); p('#d99b4e', 18, 10, 4, 3);
    p('#56c8e8', 38, 8, 6, 6); p('#ffffff', 39, 9, 4, 3);
    // Pair of tucked stools underneath/front
    for (const sx of [16, 42]) {
      p('#0e141a', sx, 22, 11, 8);
      p('#6e4226', sx + 1, 23, 9, 5);
      p('#99623e', sx + 2, 23, 7, 2);
    }
  } else if (kind === 'open-shelf') {
    // 2-tile Natural Wood Open Shelving Unit (red recipe book, white bowl, spice jars — matches foyer interior!)
    p('#0c111744', 3, 28, 58, 4);
    p('#0e141a', 3, -10, 58, 40);
    p('#a87544', 4, -9, 56, 38);
    p('#c7935d', 5, -8, 54, 3);
    // 3 dark recessed wooden cubbies
    for (const sy of [-4, 7, 18]) {
      p('#54351c', 7, sy, 50, 9);
      p('#c7935d', 6, sy + 9, 52, 2);
    }
    // Top shelf: Red recipe books + glass jar
    p('#cf3245', 10, -3, 5, 8); p('#f2c85b', 11, -2, 3, 2);
    p('#3c6ad4', 16, -2, 4, 7);
    p('#ebe6da', 28, -2, 6, 7); p('#56c8e8', 29, -1, 4, 3);
    p('#47a84e', 42, -3, 10, 8); p('#73d478', 44, -2, 6, 4);
    // Mid shelf: White ceramic bowl & stacked plates
    p('#f7f4ec', 11, 10, 12, 6); p('#d9d2c3', 12, 14, 10, 2);
    p('#f7f4ec', 30, 11, 10, 5); p('#e65762', 31, 12, 8, 1);
    p('#e6a845', 46, 9, 8, 7);
    // Bottom shelf: Woven bread storage baskets
    p('#b8834b', 10, 20, 18, 7); p('#875b2e', 11, 22, 16, 1); p('#875b2e', 11, 24, 16, 1);
    p('#b8834b', 34, 20, 18, 7); p('#875b2e', 35, 22, 16, 1); p('#875b2e', 35, 24, 16, 1);
  } else if (kind === 'umbrella-stand') {
    // Wooden Umbrella Stand with Gen 1 Color Umbrellas (32x38px)
    p('#0c111744', 6, 27, 20, 4);
    // Umbrellas rising out (cyan, red, orange, green)
    p('#0e141a', 9, -4, 4, 16); p('#56c8e8', 10, -3, 2, 14); p('#f0c869', 9, -5, 4, 2);
    p('#0e141a', 14, -6, 4, 18); p('#e64558', 15, -5, 2, 16); p('#f0c869', 14, -7, 4, 2);
    p('#0e141a', 19, -3, 4, 15); p('#47a84e', 20, -2, 2, 13); p('#f0c869', 19, -4, 4, 2);
    // Wooden box stand
    p('#0e141a', 6, 9, 20, 21);
    p('#9c6838', 7, 10, 18, 19);
    p('#c28c56', 8, 11, 16, 4);
    p('#6e4623', 9, 16, 14, 11);
    p('#b57f4b', 10, 17, 12, 9);
  } else if (kind === 'potted-plant') {
    // Lush Rounded Green Bistro Fern in Terracotta Pot (32x40px)
    const ell = (col, cx, cy, rx, ry) => {
      for (let dy2 = -ry; dy2 <= ry; dy2++) {
        const t = 1 - (dy2 * dy2) / (ry * ry + 0.01);
        if (t < 0) continue;
        const dx2 = Math.round(Math.sqrt(t) * rx);
        p(col, cx - dx2, cy + dy2, dx2 * 2 + 1, 1);
      }
    };
    p('#0c111744', 6, 27, 20, 4);
    p('#0e141a', 7, 15, 18, 15);
    p('#ba5d3d', 8, 16, 16, 13);
    p('#d97957', 8, 16, 16, 3);
    p('#8f4127', 9, 26, 14, 3);
    // Organic rounded leafy foliage puffs
    for (const [cx, cy, rx, ry] of [[11, 8, 7, 7], [21, 8, 7, 7], [16, 4, 8, 8]]) ell('#0e141a', cx, cy, rx + 1, ry + 1);
    for (const [cx, cy, rx, ry] of [[11, 8, 7, 7], [21, 8, 7, 7], [16, 4, 8, 8]]) ell('#297032', cx, cy, rx, ry);
    ell('#3f9c48', 16, 5, 9, 7);
    ell('#6ad170', 15, 2, 6, 5);
    ell('#94eb98', 14, 1, 3, 2);
  } else if (kind === 'apple-tree') {
    // 2-tile SHOWSTOPPER: Giant Organic Rounded Apple Tree w/ Red Apples, Yellow Haaton & Black Tarantula! (64x68px!)
    const ell = (col, cx, cy, rx, ry) => {
      for (let dy2 = -ry; dy2 <= ry; dy2++) {
        const t = 1 - (dy2 * dy2) / (ry * ry + 0.01);
        if (t < 0) continue;
        const dx2 = Math.round(Math.sqrt(t) * rx);
        p(col, cx - dx2, cy + dy2, dx2 * 2 + 1, 1);
      }
    };
    ell('#0c111755', 32, 28, 24, 5); // organic oval shadow
    // Tapered brown trunk & flaring roots
    p('#0e141a', 23, 2, 18, 26);
    p('#6e4425', 24, 3, 16, 24);
    p('#8f5c36', 26, 4, 11, 22);
    p('#a87247', 28, 6, 4, 17);
    ell('#0e141a', 32, 26, 15, 4);
    ell('#6e4425', 32, 26, 14, 3);
    ell('#8f5c36', 31, 25, 10, 2);
    // Fallen red apple on ground right beside roots ("重力には逆らえない"!)
    ell('#0e141a', 52, 26, 4, 4);
    ell('#d93240', 52, 26, 3, 3);
    p('#ff8c96', 50, 25, 2, 1);
    p('#47a84e', 53, 22, 3, 2);

    // Organic billowy rounded Apple Tree Canopy (5 overlapping foliage puffs!)
    const puffs = [
      [18, -14, 15, 13],
      [46, -14, 15, 13],
      [32, -22, 19, 14],
      [22, -2, 14, 11],
      [42, -2, 14, 11],
    ];
    for (const [cx, cy, rx, ry] of puffs) ell('#0e141a', cx, cy, rx + 1, ry + 1);
    for (const [cx, cy, rx, ry] of puffs) ell('#24632c', cx, cy, rx, ry);
    for (const [cx, cy, rx, ry] of puffs) ell('#388f41', cx, cy - 2, rx - 2, ry - 2);
    ell('#52b558', 22, -19, 12, 9);
    ell('#52b558', 42, -18, 11, 8);
    ell('#52b558', 32, -24, 14, 8);
    ell('#75d678', 26, -24, 9, 5);
    ell('#75d678', 40, -21, 7, 4);

    // Bright round red apples dotted across the green foliage!
    for (const [ax, ay] of [[12, -13], [19, 0], [50, -16], [47, -2], [14, -1]]) {
      ell('#0e141a', ax, ay, 4, 4);
      ell('#d93240', ax, ay, 3, 3);
      p('#ff8c96', ax - 1, ay - 1, 2, 1);
      p('#47a84e', ax + 1, ay - 4, 2, 2);
    }

    // --- ROUNDED YELLOW HAATON peeking proudly atop the tree canopy! ---
    // Pointed yellow ears + pink ear ribbon
    p('#0e141a', 24, -41, 5, 6); p('#f5cf45', 25, -40, 3, 4);
    p('#0e141a', 37, -41, 5, 6); p('#f5cf45', 38, -40, 3, 4);
    ell('#0e141a', 39, -39, 4, 3); ell('#e64566', 39, -39, 3, 2); p('#ff8ca6', 38, -40, 2, 1);
    ell('#0e141a', 33, -30, 11, 8);
    ell('#f5cf45', 33, -30, 10, 7);
    ell('#ffe680', 33, -32, 8, 4);
    p('#2b1e14', 28, -33, 2, 2); p('#2b1e14', 37, -33, 2, 2);
    ell('#e85d70', 33, -30, 3, 2);
    p('#4a1922', 32, -31, 1, 2); p('#4a1922', 34, -31, 1, 2);
    p('#7a5126', 26, -26, 15, 1);
    for (let st = 28; st <= 39; st += 3) p('#7a5126', st, -27, 1, 3);

    // --- ORGANIC GLOSSY BLACK TARANTULA clinging to front of foliage! ---
    const legs = [
      [21, -15, 6, 2], [19, -13, 3, 4],
      [19, -11, 7, 2], [17, -9, 3, 4],
      [20, -7, 6, 2],  [18, -5, 3, 4],
      [22, -4, 5, 2],  [21, -2, 3, 4],
      [38, -15, 6, 2], [43, -13, 3, 4],
      [39, -11, 7, 2], [45, -9, 3, 4],
      [39, -7, 6, 2],  [44, -5, 3, 4],
      [38, -4, 5, 2],  [41, -2, 3, 4],
    ];
    for (const [lx2, ly2, lw, lh] of legs) {
      p('#0c0d14', lx2, ly2, lw, lh);
      p('#3b3f57', lx2 + 1, ly2, Math.max(1, lw - 2), 1);
    }
    ell('#0c0d14', 33, -10, 7, 7);
    ell('#222433', 33, -10, 6, 6);
    ell('#4e5473', 31, -12, 3, 2); // glossy highlight
    p('#e63946', 30, -7, 2, 2); p('#e63946', 34, -7, 2, 2);
  } else if (kind === 'bistro-table') {
    // Outdoor Round Dark Bistro Table & Slender Chairs with Drinks under Blue Awning (32x34px)
    p('#0c111744', 3, 27, 26, 4);
    // Left & right slender dark bistro chairs
    p('#0e141a', 1, 10, 7, 18); p('#453c38', 2, 11, 5, 8); p('#6e5f57', 2, 19, 5, 3);
    p('#0e141a', 24, 10, 7, 18); p('#453c38', 25, 11, 5, 8); p('#6e5f57', 25, 19, 5, 3);
    // Round dark bistro table
    p('#0e141a', 6, 8, 20, 13);
    p('#594438', 7, 9, 18, 10);
    p('#785d4e', 8, 9, 16, 4);
    p('#0e141a', 14, 21, 4, 8); p('#3d454f', 15, 21, 2, 7);
    p('#0e141a', 10, 27, 12, 3); p('#3d454f', 11, 28, 10, 1);
    // Tiny drinks on table
    p('#56c8e8', 11, 10, 3, 4); p('#ffffff', 11, 9, 3, 1);
    p('#f5c249', 18, 10, 3, 4); p('#ffffff', 18, 9, 3, 1);
  } else if (kind === 'chalkboard') {
    // Dark A-Frame Bistro Chalkboard Menu Sign (32x32px)
    p('#0c111744', 6, 27, 20, 4);
    p('#0e141a', 6, 3, 20, 26);
    p('#784f2e', 7, 4, 18, 24); // wooden frame
    p('#a87448', 8, 5, 16, 2);
    // Dark slate chalkboard panel
    p('#242b33', 9, 7, 14, 17);
    // Crisp white cursive menu lines & tiny red apple icon
    p('#f2eee6', 11, 9, 10, 1);
    p('#f2eee6', 12, 11, 8, 1);
    p('#e65762', 11, 14, 3, 3);
    p('#d6dce3', 15, 14, 6, 1);
    p('#d6dce3', 15, 16, 5, 1);
    p('#f5cc5c', 11, 19, 10, 1);
    // Wooden A-frame legs
    p('#0e141a', 9, 25, 14, 4);
    p('#b58868', 10, 26, 12, 3); // patio ground visible between legs
  } else if (kind === 'cactus-planter') {
    // Green Ribbed Saguaro Cactus in Dark-Brown Square Planter Box (32x48px)
    p('#0c111744', 5, 27, 22, 4);
    // Square dark-brown wooden planter box
    p('#0e141a', 6, 16, 20, 14);
    p('#5c3b24', 7, 17, 18, 12);
    p('#7d5234', 8, 17, 16, 3);
    p('#3d2515', 8, 21, 16, 1);
    // Ribbed green saguaro cactus rising out!
    p('#0e141a', 11, -12, 10, 30);
    p('#0e141a', 5, -2, 7, 11);  // left arm
    p('#0e141a', 20, -5, 7, 11); // right arm
    p('#2d823b', 12, -11, 8, 28);
    p('#47ad55', 13, -10, 5, 26);
    p('#73d47d', 14, -9, 2, 23);
    p('#2d823b', 6, -1, 6, 9);  p('#47ad55', 7, 0, 3, 7);
    p('#2d823b', 20, -4, 6, 9); p('#47ad55', 21, -3, 3, 7);
    // Tiny cute yellow desert flower on cactus top!
    p('#f5d142', 14, -13, 4, 2);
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

  // PASS 2: Walkable Floor Overlays (3 Iconic Counter Mats & Stools + Red Welcome Mat)
  drawDiningFloorOverlays(ctx, dx, dy);

  // PASS 3: 8-Direction Auto-Bitmask Walls (Roof slabs + Interior/Exterior Front Walls)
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
  // Blue-Gold Scalloped Awning + Ebifrion & Rosetai sit on ly=8 (lx=3..6)
  renderQueue.push({
    sortY: dy + 8,
    order: 2,
    draw: () => drawBlueAwningAndMascots(ctx, dx + 3, dy + 8),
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
