// Gen 2 HOLO Cinemas (2기생 극장 · HOLOシネマズ) — Authentic DCSS 32x32 Pixel-Art Renderer
// Faithfully modeled after Hololive DREAMS (Harmony Garden) HOLO Cinemas exterior & interior:
// - Giant Macho White Subarudo Duck statue in Choco's wide-brimmed purple witch hat (+ black cat Chocola!)
//   holding the "ちょこ刑事" & "余はつらいよ" movie banners above a dark charcoal-navy ribbed barrel-vault arch,
//   flat red studded marquee canopy, burgundy double doors & blue-gold bollards
// - 16-variant non-repeating crimson velvet cinema carpet (RandomFloor + Wear110), gold stage-front trim lines,
//   raised warm-oak proscenium stage apron w/ footlights, and tiered aisle steps w/ glowing gold LED strips
// - 3 authentic color-coded cinema seat tiers: Magenta (Row 1), Mustard-Yellow (Row 2), Teal-Emerald + Popcorn (Row 3)
// - Gen 2 interior showcases: 7-tile glowing Cinema Screen & red-black striped curtains, gold-framed shikishi autograph
//   boards w/ uplights, Choco bat-wing heart vanity, Ayame oni-mask & crossed katanas + floating Poyoyo,
//   Subarudo Duck in "S" cap & 3D glasses on yellow-green gramophone pedestal, bamboo + Treasure Box #15,
//   teal-gold railing w/ Subarudo Duck, and glowing blue-white film projector booth!

function thHash(x, y, salt = 0) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(salt | 0, 2246822519)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function thRng(seedInt) {
  let s = (seedInt >>> 0) || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawTheaterEllipse(p, col, cx, cy, rx, ry) {
  for (let dy = -ry; dy <= ry; dy++) {
    const t = 1 - (dy * dy) / (ry * ry + 0.01);
    if (t < 0) continue;
    const dx = Math.round(Math.sqrt(t) * rx);
    p(col, cx - dx, cy + dy, dx * 2 + 1, 1);
  }
}

// =========================================================================
// 0. AGENT-SPRITE-FORGE 1x DCSS PIXEL-GRID HERO STATUE SPRITE LOADER
//    (macho-subarudo-duck.png: 116x72, 32 colors, rulerEqualShare=1.0)
// =========================================================================
const THEATER_DUCK_SPRITE = new Image();
let THEATER_DUCK_READY = false;
const THEATER_DUCK_LISTENERS = [];
function isTheaterDuckReady() {
  if (THEATER_DUCK_SPRITE.complete && THEATER_DUCK_SPRITE.naturalWidth > 0) {
    THEATER_DUCK_READY = true;
    return true;
  }
  return THEATER_DUCK_READY && THEATER_DUCK_SPRITE.naturalWidth > 0;
}
THEATER_DUCK_SPRITE.onload = () => {
  THEATER_DUCK_READY = THEATER_DUCK_SPRITE.naturalWidth > 0;
  for (const fn of THEATER_DUCK_LISTENERS.splice(0)) fn();
};
THEATER_DUCK_SPRITE.onerror = () => {
  for (const fn of THEATER_DUCK_LISTENERS.splice(0)) fn();
};
THEATER_DUCK_SPRITE.src = 'assets/macho-subarudo-duck.png?v=1';

function whenTheaterAssetsReady(fn) {
  if (THEATER_DUCK_SPRITE.complete) {
    isTheaterDuckReady();
    fn();
  } else {
    THEATER_DUCK_LISTENERS.push(fn);
  }
}

// =========================================================================
// 1. 16-VARIANT NON-REPEATING VELVET CARPET & WARM STAGE WOOD FLOORS
// =========================================================================
const THEATER_CARPET_CACHE = [];
function getTheaterCarpetVariant(variantIdx) {
  if (THEATER_CARPET_CACHE[variantIdx]) return THEATER_CARPET_CACHE[variantIdx];
  const baseIdx = variantIdx & 3;
  const rot = (variantIdx >> 2) & 3;
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const p = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

  // Rich DCSS-readable crimson velvet auditorium carpet (isotropic diamond weave — zero patchwork stripe seams!)
  const bases = ['#822130', '#862332', '#7e1f2e', '#892534'];
  const weaveDark = '#701b28';
  const weaveLite = '#962b3b';
  p(bases[baseIdx], 0, 0, 32, 32);

  // Seamless symmetric cinema carpet rosette pattern across 16x16 sub-grid
  for (let gy2 = 0; gy2 < 2; gy2++) {
    for (let gx2 = 0; gx2 < 2; gx2++) {
      const cx = gx2 * 16 + 8;
      const cy = gy2 * 16 + 8;
      p(weaveLite, cx - 1, cy - 3, 2, 1);
      p(weaveLite, cx - 3, cy - 1, 6, 2);
      p(weaveLite, cx - 1, cy + 2, 2, 1);
      p(weaveDark, cx, cy - 1, 1, 2);
      // Corner subtle connector dots
      p(weaveDark, gx2 * 16, gy2 * 16, 2, 2);
    }
  }
  // Soft per-variant brushed velvet sheen (non-repeating across 16 variants)
  const sx = ((baseIdx * 7 + rot * 5) % 18) + 3;
  const sy = ((rot * 9 + baseIdx * 3) % 20) + 4;
  p('#9e314233', sx, sy, 8, 3);

  THEATER_CARPET_CACHE[variantIdx] = c;
  return c;
}

const THEATER_STAGE_CACHE = [];
function getTheaterStageVariant(variantIdx) {
  if (THEATER_STAGE_CACHE[variantIdx]) return THEATER_STAGE_CACHE[variantIdx];
  const baseIdx = variantIdx & 3;
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const p = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  const woods = ['#7a4f30', '#825534', '#734a2d', '#875938'];
  p('#4d2e19', 0, 0, 32, 32);
  for (let row = 0; row < 4; row++) {
    const wy = row * 8;
    const col = woods[(baseIdx + row) & 3];
    p(col, 0, wy, 32, 7);
    p('#996842', 0, wy, 32, 1);
    const seam = ((baseIdx * 9 + row * 11) % 24) + 4;
    p('#4d2e19', seam, wy, 1, 7);
  }
  THEATER_STAGE_CACHE[variantIdx] = c;
  return c;
}

function drawTheaterFloorTile(ctx, gx, gy, lx, ly, theater) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };

  // Row ly=2 (lx=2..14) is the Raised Warm-Oak Proscenium Stage Apron!
  if (ly === 2 && lx >= 2 && lx <= 14) {
    const v = thHash(gx, gy, 53) & 3;
    ctx.drawImage(getTheaterStageVariant(v), left, top);
    // Warm screen glow cast across center stage
    if (lx >= 5 && lx <= 11) p('#fff4d61c', 0, 0, 32, 24);
    // Dark wood raised stage lip + glowing gold stage footlights along front edge!
    p('#2b180c', 0, 26, 32, 6);
    p('#5c381f', 0, 26, 32, 4);
    p('#b8894c', 0, 26, 32, 1);
    p('#0e1117', 0, 31, 32, 1);
    if (lx >= 4 && lx <= 12 && (lx % 2 === 0)) {
      p('#1f150e', 11, 25, 10, 4);
      p('#f2c85b', 12, 26, 8, 2);
      p('#fff6cc', 14, 26, 4, 2);
    }
  } else {
    const v = thHash(gx, gy, 41) & 15;
    ctx.drawImage(getTheaterCarpetVariant(v), left, top);
    // Subtle front-stage shadow right under the raised wood stage apron (ly=3)
    if (ly === 3 && lx >= 2 && lx <= 14) {
      p('#0c0a0e55', 0, 0, 32, 5);
    }
  }

  // Dynamic ambient shadows from adjacent 'W' walls
  const isW = (x, y) => {
    if (!theater || !theater.shape) return false;
    if (x < 0 || y < 0 || x >= theater.w || y >= theater.h) return false;
    return theater.shape[y][x] === 'W';
  };
  if (isW(lx, ly - 1)) {
    p('#0c0e1455', 0, 0, 32, 5);
    p('#0c0e1422', 0, 5, 32, 3);
  }
  if (isW(lx - 1, ly)) p('#0c0e1433', 0, 0, 3, 32);
  if (isW(lx + 1, ly)) p('#0c0e1433', 29, 0, 3, 32);
}

// =========================================================================
// 2. WALKABLE AUDITORIUM FLOOR OVERLAYS: Gold Stage Trim, LED Tiered Stairs & Projector Beam
// =========================================================================
function drawTheaterFloorOverlays(ctx, tx, ty) {
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

  // 1. Authentic Hololive DREAMS Parallel Gold Floor Trim Lines on Front Promenade (ly=4, lx=2..14)
  {
    const x0 = (tx + 2) * 32 + 4;
    const w0 = 13 * 32 - 8;
    const y0 = (ty + 4) * 32 + 9;
    p('#5e4312', x0, y0 - 1, w0, 1);
    p('#e6bc4e', x0, y0, w0, 2);
    p('#fff0a8', x0, y0, w0, 1);
    p('#5e4312', x0, y0 + 11, w0, 1);
    p('#e6bc4e', x0, y0 + 12, w0, 2);
    p('#fff0a8', x0, y0 + 12, w0, 1);
  }

  // 2. Tiered Seating Risers & Glowing Gold-Amber LED Step-Edge Strips (ly=5..9)!
  // Runs cleanly across the seating zone & down the wide center aisle (lx=6..10)
  for (const rowY of [5, 7, 9]) {
    const sy = (ty + rowY) * 32;
    // Raised seating deck subtle top lip under each seat tier (left lx=2..5, right lx=11..14)
    p('#52131c', (tx + 2) * 32 + 4, sy - 3, 4 * 32 - 4, 3);
    p('#a83546', (tx + 2) * 32 + 4, sy - 2, 4 * 32 - 4, 1);
    p('#52131c', (tx + 11) * 32, sy - 3, 4 * 32 - 4, 3);
    p('#a83546', (tx + 11) * 32, sy - 2, 4 * 32 - 4, 1);

    // Center Aisle Glowing Gold-Amber LED Step Strips (lx=6..10, 2 illuminated steps per tier!)
    const ax = (tx + 6) * 32 + 12;
    const aw = 5 * 32 - 24;
    for (const dyOff of [0, 16]) {
      p('#47111a', ax, sy + dyOff - 1, aw, 4);
      p('#d99e2e', ax + 2, sy + dyOff, aw - 4, 2);
      p('#ffe380', ax + 4, sy + dyOff, aw - 8, 1);
      // Warm LED guide dots at aisle edges
      p('#fff6cc', ax + 2, sy + dyOff, 3, 2);
      p('#fff6cc', ax + aw - 5, sy + dyOff, 3, 2);
    }
  }
  // Vertical Gold Aisle Runner Borders flanking the center aisle (lx=6 & lx=10, ly=5..10)
  const leftEdgeX = (tx + 6) * 32 + 10;
  const rightEdgeX = (tx + 11) * 32 - 12;
  const topAisleY = (ty + 5) * 32 - 4;
  const aisleH = 5 * 32 + 16;
  p('#d9a93d', leftEdgeX, topAisleY, 2, aisleH);
  p('#d9a93d', rightEdgeX, topAisleY, 2, aisleH);

  // 3. Entry Vestibule Gold-Trimmed Red Carpet Runner (lx=7..9, ly=10..11)
  const rx = (tx + 7) * 32 + 8;
  const ry = (ty + 10) * 32 + 12;
  const rw = 3 * 32 - 16;
  const rh = 44;
  p('#4d1019', rx, ry, rw, rh);
  p('#9e293b', rx + 1, ry + 1, rw - 2, rh - 2);
  p('#e6bc4e', rx + 3, ry + 2, 2, rh - 4);
  p('#e6bc4e', rx + rw - 5, ry + 2, 2, rh - 4);
  p('#e6bc4e', rx + 3, ry + 2, rw - 6, 2);

  // 4. Subtle Cool Blue-White Cinema Projector Beam streaming gently from projector toward screen!
  ctx.save();
  ctx.fillStyle = 'rgba(130, 210, 255, 0.065)';
  ctx.beginPath();
  ctx.moveTo((tx + 12) * 32 + 24, (ty + 10) * 32 + 4);
  ctx.lineTo((tx + 13) * 32 + 4, (ty + 10) * 32 + 4);
  ctx.lineTo((tx + 11) * 32 + 20, (ty + 2) * 32);
  ctx.lineTo((tx + 6) * 32 + 12, (ty + 2) * 32);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// =========================================================================
// 3. 8-DIRECTION AUTO-BITMASK CINEMA WALLS (Dark Wood Interior + Burgundy-Slate Exterior)
// =========================================================================
function drawTheaterWallFront(ctx, gx, gy, lx, ly, isInterior, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  const openN = !edges || edges.openN !== false;
  const openW = Boolean(edges && edges.openW);
  const openE = Boolean(edges && edges.openE);

  // Top 10px: Charcoal-navy theater roof with burgundy-gold coping edges
  p('#181d26', 0, 0, 32, 10);
  p('#222836', 0, 0, 32, 10);
  if (openN) {
    p('#0c1016', 0, 0, 32, 1);
    p('#c9a66b', 0, 1, 32, 2);
    p('#755832', 0, 3, 32, 1);
  }
  if (openW) {
    p('#0c1016', 0, 0, 1, 10);
    p('#c9a66b', 1, 0, 2, 10);
    p('#755832', 3, 0, 1, 10);
  }
  if (openE) {
    p('#755832', 28, 0, 1, 10);
    p('#c9a66b', 29, 0, 2, 10);
    p('#0c1016', 31, 0, 1, 10);
  }

  // Gold-accented cinema cornice molding (y=10..12)
  p('#0c1016', 0, 10, 32, 1);
  p('#d6b16b', 0, 11, 32, 1);
  p('#856534', 0, 12, 32, 1);

  if (isInterior) {
    // Authentic Hololive DREAMS Dark Espresso Wood-Paneled Auditorium Wall + Wainscoting
    p('#4a3023', 0, 13, 32, 18);
    p('#5c3d2d', 0, 13, 32, 2);
    // Vertical acoustic wood panels
    for (let px = 2; px < 32; px += 10) {
      p('#362117', px, 15, 8, 8);
      p('#543728', px + 1, 16, 6, 6);
    }
    // Lower dark wainscoting & brass kick strip
    p('#2b1a12', 0, 24, 32, 1);
    p('#3d261b', 0, 25, 32, 5);
    p('#9e7c44', 0, 29, 32, 1);
    p('#0c1016', 0, 31, 32, 1);
  } else {
    // Exterior Classic Deep Burgundy-Brick & Charcoal Cinema Facade + Gold Trim Band
    p('#59303a', 0, 13, 32, 12);
    p('#6e3d49', 0, 13, 32, 2);
    // Subtle masonry joints
    p('#422129', 0, 18, 32, 1);
    p('#422129', 15, 13, 1, 5);
    p('#422129', 7, 19, 1, 6);
    p('#422129', 23, 19, 1, 6);
    // Charcoal stone plinth & gold belt course
    p('#d6b16b', 0, 24, 32, 1);
    p('#2e3442', 0, 25, 32, 5);
    p('#424a5e', 0, 25, 32, 1);
    p('#0c1016', 0, 31, 32, 1);
  }

  if (openW) p('#0c1016', 0, 10, 1, 22);
  if (openE) p('#0c1016', 31, 10, 1, 22);
}

function drawTheaterWallRoofBitmask(ctx, gx, gy, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, ww, hh) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, ww, hh); };
  const { openN, openS, openW, openE, diagNW, diagNE, diagSW, diagSE } = edges;

  p('#181d26', 0, 0, 32, 32);
  p('#222836', 2, 2, 28, 28);
  p('#1c222e', 5, 5, 22, 22);
  p('#2c3445', 4, 0, 24, 1);

  if (openN) { p('#0c1016', 0, 0, 32, 1); p('#d4b172', 0, 1, 32, 2); p('#755832', 0, 3, 32, 1); }
  if (openS) { p('#755832', 0, 28, 32, 1); p('#c9a66b', 0, 29, 32, 2); p('#0c1016', 0, 31, 32, 1); }
  if (openW) { p('#0c1016', 0, 0, 1, 32); p('#c9a66b', 1, 0, 2, 32); p('#755832', 3, 0, 1, 32); }
  if (openE) { p('#755832', 28, 0, 1, 32); p('#c9a66b', 29, 0, 2, 32); p('#0c1016', 31, 0, 1, 32); }
  if (!openN && !openW && diagNW) { p('#c9a66b', 0, 0, 3, 3); p('#0c1016', 0, 0, 1, 1); }
  if (!openN && !openE && diagNE) { p('#c9a66b', 29, 0, 3, 3); p('#0c1016', 31, 0, 1, 1); }
  if (!openS && !openW && diagSW) { p('#c9a66b', 0, 29, 3, 3); p('#0c1016', 0, 31, 1, 1); }
  if (!openS && !openE && diagSE) { p('#c9a66b', 29, 29, 3, 3); p('#0c1016', 31, 31, 1, 1); }
}

// Gold-Framed Shikishi Autograph Boards on Curved Front Wing Walls (lx=2 & lx=14, ly=1)
function drawShikishiWallBoard(ctx, gx, gy, isSubaruRight) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  // Warm cream highlight recess + golden uplight glow
  p('#b8a890', 3, 13, 26, 15);
  p('#fff0b833', 5, 14, 22, 14);
  // Gold-framed shikishi autograph square
  p('#0c1016', 8, 14, 16, 13);
  p('#d9b04c', 9, 15, 14, 11);
  p('#f7f2e6', 10, 16, 12, 9);
  if (isSubaruRight) {
    // Mini Subaru duck doodle + signature strokes ("大空すばる"!)
    p('#242833', 12, 18, 2, 2); p('#242833', 15, 18, 2, 2);
    p('#f0b832', 13, 20, 3, 2); // yellow duck beak!
    p('#242833', 18, 17, 2, 6);
    p('#242833', 12, 23, 8, 1);
  } else {
    // Stylized calligraphic Gen 2 autograph strokes (red hanko stamp!)
    p('#242833', 12, 17, 6, 1);
    p('#242833', 13, 19, 7, 1);
    p('#242833', 12, 21, 5, 1);
    p('#d63643', 19, 22, 2, 2); // red artist seal
  }
  // Recessed gold floor uplight bar below board
  p('#ffe385', 11, 28, 10, 2);
}

// Exterior Brass Cinema Sconce Lamp
function drawCinemaWallSconce(ctx, gx, gy) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  p('#0c1016', 11, 14, 10, 11);
  p('#8f6934', 12, 15, 8, 9);
  p('#f5cc5c', 13, 16, 6, 6);
  p('#fff7cc', 14, 17, 4, 4);
}

// =========================================================================
// 4. SHOWSTOPPER EXTERIOR: GIANT MACHO SUBARUDO DUCK IN WITCH HAT + CHOCOLA
//    + "ちょこ刑事" & "余はつらいよ" MOVIE BANNERS + RIBBED ARCH RED DOORS!
//    Spans 7 tiles (lx=5..11, ly=12 -> 224px wide!)
// =========================================================================
function drawHoloCinemasFacade(ctx, gx, gy, open) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };

  // Center of 7-tile facade = x=112 (door center tile lx=8 -> x=96..127)
  const cx = 112;
  const duckX = 54;   // 116px wide -> x=54..170 (left fist x=54..71, right fist x=152..169)
  const duckY = -67;  // 72px tall  -> y=-67..+4 (fist grip y=-23..-22, lower waist tucked behind arch)

  // --- A1. BLUE BANNER GRIP DOWEL RODS (drawn behind clenched fists so knuckles wrap over the rods!) ---
  for (const [rx, rw] of [[49, 26], [149, 26]]) {
    p('#0c1016', rx - 1, -25, rw + 2, 5);
    p('#2b5ca8', rx, -24, rw, 3);
    p('#5694e8', rx + 1, -24, rw - 2, 1);
  }

  // --- A2. GIANT MACHO WHITE SUBARUDO DUCK STATUE (agent-sprite-forge 116x72 DCSS 1x pixel-grid sprite) ---
  if (isTheaterDuckReady()) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(THEATER_DUCK_SPRITE, left + duckX, top + duckY);
  } else {
    // Minimal crisp fallback if sprite is still loading
    drawTheaterEllipse(p, '#0c1016', cx, -16, 26, 14);
    drawTheaterEllipse(p, '#eef2f7', cx, -16, 25, 13);
  }

  // --- B. DARK CHARCOAL-NAVY RIBBED SEMI-CIRCULAR ENTRANCE ARCH (x=68..156, peak y=-7..31) ---
  // Naturally rises across the duck's lower abs/waist, matching Hololive DREAMS HOLO Cinemas!
  for (let dy = -12; dy <= 14; dy++) {
    const t = 1 - (dy * dy) / (13 * 13);
    if (t < 0) continue;
    const dx2 = Math.round(Math.sqrt(t) * 44);
    if (dy <= 0) {
      p('#0c1016', cx - dx2 - 1, 5 + dy, dx2 * 2 + 3, 1);
      p('#2d3442', cx - dx2, 5 + dy, dx2 * 2 + 1, 1);
      if (dy < -4) p('#4b5569', cx - dx2 + 3, 5 + dy, Math.max(0, (dx2 - 3) * 2 + 1), 1);
    }
  }
  p('#0c1016', 68, 5, 88, 27);
  p('#2a3140', 69, 6, 86, 25);
  p('#434d61', 71, 6, 82, 2);
  // Metallic silver arch side ribs & dark vent slots
  for (const rx of [73, 81, 141, 149]) p('#5c677d', rx, 7, 2, 24);
  for (let vx = 88; vx <= 134; vx += 6) p('#141821', vx, -1, 3, 4);

  // --- C. FLAT CRIMSON-RED STUDDED MARQUEE CANOPY (x=77..147, y=5..11) ---
  p('#0c1016', 76, 4, 72, 8);
  p('#a82430', 77, 5, 70, 6);
  p('#cf3846', 78, 5, 68, 2);
  // Small round white/silver marquee studs along front edge!
  for (let sx = 81; sx <= 143; sx += 8) {
    p('#eef2f7', sx, 8, 2, 2);
  }

  // --- D. DARK BURGUNDY DOUBLE DOORS w/ GOLD HANDLES (center x=96..127 -> 28px portal x=98..125) ---
  const dx0 = 98;
  const dw = 28;
  const dy0 = 11;
  const dh = 21;
  p('#0c1016', dx0 - 2, dy0, dw + 4, dh);
  p('#4a1920', dx0 - 1, dy0 + 1, dw + 2, dh - 1);

  if (open) {
    // Open crimson velvet foyer seamlessly visible!
    p('#822130', dx0, dy0 + 1, dw, dh - 1);
    p('#e6bc4e', dx0 + 3, dy0 + 1, 2, dh - 1);
    p('#e6bc4e', dx0 + dw - 5, dy0 + 1, 2, dh - 1);
    p('#0c101688', dx0, dy0 + 1, dw, 3);
    // Folded burgundy double door leaves tucked into jambs
    p('#0c1016', dx0, dy0 + 1, 5, dh - 1);
    p('#7d202b', dx0 + 1, dy0 + 2, 3, dh - 3);
    p('#f2cb57', dx0 + 3, dy0 + 10, 1, 4);
    p('#0c1016', dx0 + dw - 5, dy0 + 1, 5, dh - 1);
    p('#7d202b', dx0 + dw - 4, dy0 + 2, 3, dh - 3);
    p('#f2cb57', dx0 + dw - 4, dy0 + 10, 1, 4);
  } else {
    // Closed Hololive DREAMS Dark Burgundy Cinema Double Doors w/ Tall Dark Glass Panels & Gold Handles
    p('#6e1d27', dx0, dy0 + 1, 13, dh - 2);
    p('#6e1d27', dx0 + 15, dy0 + 1, 13, dh - 2);
    p('#8f2935', dx0 + 1, dy0 + 2, 11, 2);
    p('#8f2935', dx0 + 16, dy0 + 2, 11, 2);
    p('#1c090c', dx0 + 13, dy0 + 1, 2, dh - 2);
    for (const wx of [dx0 + 2, dx0 + 17]) {
      p('#261217', wx, dy0 + 3, 9, 14);
      p('#3b222a', wx + 1, dy0 + 4, 7, 12);
      p('#54343e', wx + 2, dy0 + 5, 2, 9); // soft glass reflection
    }
    // Tall vertical gold brass handles
    p('#f5d061', dx0 + 11, dy0 + 9, 1, 6);
    p('#f5d061', dx0 + 16, dy0 + 9, 1, 6);
    p('#0c1016', dx0 - 2, dy0 + dh - 1, dw + 4, 1);
  }
  // Small metal entrance side handrails
  p('#8d99a8', 84, 24, 9, 2); p('#535d6b', 84, 26, 2, 5);
  p('#8d99a8', 131, 24, 9, 2); p('#535d6b', 138, 26, 2, 5);

  // --- E. TWO GIANT VERTICAL MOVIE BANNERS HANGING DIRECTLY FROM MACHO SUBARUDO FISTS! ---
  // Helper for crisp 1px diagonal crimson-pink hanging cords from fist dowel ends to banner top bar
  const drawCord = (x0, y0, x1, y1) => {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / steps);
      const y = Math.round(y0 + ((y1 - y0) * i) / steps);
      p('#0c1016', x - 1, y, 3, 1);
      p('#cf6b84', x, y, 1, 1);
    }
  };

  // Left Hanging Banner: "ちょこ刑事" (Choco Deka) directly under left fist (x=44..75, y=-15..29)
  {
    const bx = 44;
    const by = -15;
    const bw = 32;
    const bh = 44;
    // Hanging cords from left fist blue dowel (x=50..74, y=-22) to banner top bar
    drawCord(50, -22, bx + 1, by);
    drawCord(73, -22, bx + bw - 2, by);
    // Blue hanging top bar
    p('#0c1016', bx - 2, by - 1, bw + 4, 5);
    p('#2b5ca8', bx - 1, by, bw + 2, 3);
    p('#5694e8', bx, by, bw, 1);
    // Banner frame & dark teal-navy Choco Deka poster art!
    p('#0c1016', bx, by + 2, bw, bh);
    p('#1c3347', bx + 1, by + 3, bw - 2, bh - 2);
    p('#2c526e', bx + 2, by + 4, bw - 4, 18);
    // Blonde Choco-sensei pixel portrait (blonde hair + dark devil horns + red sailor scarf!)
    p('#241c2b', bx + 4, by + 8, 3, 4); p('#241c2b', bx + 14, by + 8, 3, 4); // devil horns
    p('#f2cf66', bx + 5, by + 10, 12, 15); // golden blonde hair
    p('#ffe694', bx + 7, by + 11, 8, 5);
    p('#f5cfb0', bx + 7, by + 14, 7, 7);   // face
    p('#242833', bx + 4, by + 22, 14, 14); // dark sailor uniform
    p('#d63643', bx + 8, by + 24, 6, 4);   // crimson sailor ribbon!
    // Bold vertical white-red movie title ("ちょこ刑事") on right side of poster!
    p('#ffffff', bx + 21, by + 14, 7, 6);
    p('#e64553', bx + 22, by + 15, 5, 2);
    p('#ffffff', bx + 21, by + 22, 7, 8);
    p('#d63643', bx + 23, by + 24, 3, 4);
    p('#ffffff', bx + 21, by + 32, 7, 8);
    // Gold bottom rod & Blue-Gold Plaza Bollard in front!
    p('#c9a66b', bx + 1, by + bh, bw - 2, 2);
    p('#0c1016', bx + 13, by + bh - 6, 6, 10);
    p('#2b5ca8', bx + 14, by + bh - 3, 4, 6);
    p('#f2cb57', bx + 14, by + bh - 6, 4, 3);
  }

  // Right Hanging Banner: "余はつらいよ" (Ayame) directly under right fist (x=149..180, y=-15..29)
  {
    const bx = 149;
    const by = -15;
    const bw = 32;
    const bh = 44;
    // Hanging cords from right fist blue dowel (x=150..174, y=-22) to banner top bar
    drawCord(150, -22, bx + 1, by);
    drawCord(174, -22, bx + bw - 2, by);
    // Blue hanging top bar
    p('#0c1016', bx - 2, by - 1, bw + 4, 5);
    p('#2b5ca8', bx - 1, by, bw + 2, 3);
    p('#5694e8', bx, by, bw, 1);
    // Warm sunset-peach Ayame poster art!
    p('#0c1016', bx, by + 2, bw, bh);
    p('#cf7c78', bx + 1, by + 3, bw - 2, bh - 2);
    p('#eb9e8a', bx + 2, by + 4, bw - 4, 16);
    // White-haired Ayame pixel portrait (red oni horns + white hair + white "かわ余" shirt!)
    p('#d63643', bx + 15, by + 7, 3, 4); p('#d63643', bx + 23, by + 7, 3, 4); // red oni horns!
    p('#f5f3f7', bx + 14, by + 9, 14, 16); // white hair
    p('#f7d5be', bx + 17, by + 13, 8, 7);  // smiling face
    p('#ffffff', bx + 15, by + 22, 13, 15); // white "かわ余" t-shirt
    p('#b82e38', bx + 15, by + 37, 13, 5);  // crimson skirt hem
    // Bold dark vertical title ("余はつらいよ") + Yellow vertical "かわいすぎる" box on left!
    p('#241c24', bx + 3, by + 14, 6, 7);
    p('#241c24', bx + 4, by + 23, 5, 15);
    p('#f5cc45', bx + 10, by + 24, 4, 14); // iconic yellow vertical tagline box!
    p('#241c24', bx + 11, by + 26, 2, 10);
    // Gold bottom rod & Blue-Gold Plaza Bollard!
    p('#c9a66b', bx + 1, by + bh, bw - 2, 2);
    p('#0c1016', bx + 13, by + bh - 6, 6, 10);
    p('#2b5ca8', bx + 14, by + bh - 3, 4, 6);
    p('#f2cb57', bx + 14, by + bh - 6, 4, 3);
  }
}

// =========================================================================
// 5. BESPOKE 32x32 DCSS INTERIOR PROPS (Screen, Striped Curtains, 3-Color Seats,
//    Gen 2 Showcases: Choco Vanity, Ayame+Poyoyo, Subaru 3D-Glasses Gramophone,
//    Bamboo+Chest #15, Teal-Gold Duck Railing, Blue-White Film Projector!)
// =========================================================================
function drawTheaterProp(ctx, kind, gx, gy, span = 1) {
  const ox = gx * 32;
  const oy = gy * 32;
  const wPx = span * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(ox + x, oy + y, w, h); };

  if (kind === 'cinema-screen') {
    // 7-tile (224x48px) Grand Glowing Hololive Movie Screen!
    p('#0c1016', 2, -16, wPx - 4, 46);
    p('#2b3240', 4, -14, wPx - 8, 42);
    p('#d6b16b', 6, -12, wPx - 12, 38); // slim gold proscenium frame
    p('#161b24', 8, -10, wPx - 16, 34);
    // Luminous movie projection playing a vibrant hololive live/anime frame!
    p('#8ad6ff', 10, -8, wPx - 20, 30);
    p('#b5e8ff', 10, -8, wPx - 20, 14);
    p('#e6f7ff', 28, -6, wPx - 56, 10);
    // Subtle anime stage & golden starlight sparkles inside the movie frame!
    p('#4c6fb8', 10, 14, wPx - 20, 8);
    p('#6a8fd9', 36, 12, wPx - 72, 6);
    // Stage spotlight diagonal beams
    for (let i = 0; i < 4; i++) {
      const bx = 38 + i * 44;
      p('#ffffff66', bx, -8, 12, 28);
      p('#ffe894', bx + 4, -4 + (i & 1) * 4, 4, 4);
    }
    // Center cute blue hololive triangle star emblem on screen!
    const mid = wPx >> 1;
    p('#2a8ee0', mid - 12, 1, 24, 3);
    p('#2a8ee0', mid - 8, -2, 16, 3);
    p('#2a8ee0', mid - 4, -5, 8, 3);
    p('#56c8f5', mid - 6, -1, 12, 4);
    p('#ffffff', mid - 2, -2, 4, 4);
    // Bottom screen ledge
    p('#4d3321', 2, 28, wPx - 4, 3);
  } else if (kind === 'curtain-left' || kind === 'curtain-right') {
    // Authentic Hololive DREAMS Red-and-Black Vertical Striped Stage Curtains w/ Gold Tieback!
    p('#0c1016', 1, -16, 30, 47);
    for (let sx = 2; sx < 30; sx += 4) {
      const isRed = ((sx / 4) | 0) % 2 === 0;
      p(isRed ? '#a82230' : '#241c24', sx, -15, 4, 45);
      if (isRed) p('#cf3847', sx + 1, -15, 2, 43);
    }
    // Gold valence top & tieback cord
    p('#d9b04c', 2, -15, 28, 3);
    p('#ffe385', 3, -14, 26, 1);
    p('#f0c857', 2, 12, 28, 3);
    p('#8c6322', 2, 15, 28, 1);
  } else if (kind === 'choco-vanity') {
    // 2-tile Yuzuki Choco Bat-Wing Heart-Mirror Vanity Dressing Table + Mini Chocola! (64x46px)
    p('#0c101655', 4, 28, 56, 4);
    // Scalloped Pointed Dark-Purple Bat Wings flanking heart mirror!
    const drawBatWing = (side) => {
      const s = side; // -1 left, +1 right
      const bx0 = s < 0 ? 19 : 45;
      // Upper swept wing bone & 3 jagged bat-wing points
      for (let i = 0; i < 14; i++) {
        const wx = bx0 + s * i;
        const topY = -8 - Math.floor(i * 0.45);
        const botY = (i % 5 === 0) ? 2 : (i % 5 === 3) ? -2 : 0;
        p('#0c1016', wx, topY - 1, 1, botY - topY + 3);
        p('#542d73', wx, topY, 1, Math.max(2, botY - topY + 1));
        if (i > 1 && i < 12) p('#7b48a3', wx, topY + 1, 1, Math.max(1, Math.floor((botY - topY) * 0.5)));
      }
      p('#0c1016', bx0 + s * 14, -14, 1, 12);
    };
    drawBatWing(-1);
    drawBatWing(1);
    // Large Pink Heart-Shaped Vanity Mirror w/ Glowing Bulbs!
    drawTheaterEllipse(p, '#0c1016', 26, -7, 8, 7);
    drawTheaterEllipse(p, '#0c1016', 38, -7, 8, 7);
    drawTheaterEllipse(p, '#0c1016', 32, -2, 12, 8);
    drawTheaterEllipse(p, '#e675a6', 26, -7, 7, 6);
    drawTheaterEllipse(p, '#e675a6', 38, -7, 7, 6);
    drawTheaterEllipse(p, '#e675a6', 32, -2, 11, 7);
    drawTheaterEllipse(p, '#d9eef7', 32, -4, 9, 6); // glass mirror
    p('#ffffff', 27, -7, 4, 3); // mirror shine
    // Glowing makeup lights around mirror
    for (const [bx, by] of [[21, -10], [32, -12], [43, -10], [22, 1], [42, 1]]) p('#fff0a8', bx, by, 2, 2);
    // Rose-pink wooden dressing table & drawers
    p('#0c1016', 4, 6, 56, 23);
    p('#c96d8c', 5, 7, 54, 8);
    p('#e899b4', 6, 7, 52, 2);
    p('#9e4967', 5, 15, 54, 8);
    p('#f2cb57', 29, 18, 6, 2); // gold drawer knob
    p('#7a324c', 6, 23, 5, 6); p('#7a324c', 53, 23, 5, 6); // legs
    // Perfume bottle & Tiny Black Cat Chocola on vanity top!
    p('#56c8e8', 11, 4, 4, 6); p('#ffffff', 12, 2, 2, 2);
    p('#0c1016', 47, 1, 9, 9); p('#2b2638', 48, 2, 7, 7);
    p('#f5d142', 49, 4, 2, 2); p('#f5d142', 52, 4, 2, 2); p('#eb5987', 50, 7, 3, 2);
  } else if (kind === 'ayame-oni-stand') {
    // Nakiri Ayame Red Oni Mask & Crossed Prop Katanas + Floating White Poyoyo Mascot! (32x48px)
    p('#0c101655', 3, 28, 26, 4);
    // Wooden lacquer weapon stand
    p('#0c1016', 4, 8, 24, 21);
    p('#6e3a28', 5, 9, 22, 19);
    p('#8f5038', 6, 10, 20, 3);
    p('#2b1812', 8, 13, 16, 12);
    // Crossed white/red prop katanas
    for (let i = 0; i < 16; i++) {
      p('#dce5ed', 8 + i, 10 + Math.floor(i * 0.8), 2, 2);
      p('#dce5ed', 22 - i, 10 + Math.floor(i * 0.8), 2, 2);
    }
    p('#d63643', 7, 23, 4, 3); p('#d63643', 21, 23, 4, 3); // katana hilts
    // Iconic Crimson Oni Mask centered on stand!
    drawTheaterEllipse(p, '#0c1016', 16, 15, 7, 6);
    drawTheaterEllipse(p, '#cf2939', 16, 15, 6, 5);
    p('#f2eee6', 11, 8, 3, 4); p('#f2eee6', 18, 8, 3, 4); // white oni horns!
    p('#ffe385', 13, 14, 2, 2); p('#ffe385', 17, 14, 2, 2); // gold eyes
    p('#ffffff', 13, 18, 6, 2);
    // Floating White POYOYO Mascot hovering directly above stand! (matches Hololive DREAMS interior!)
    drawTheaterEllipse(p, '#0c1016', 16, -6, 8, 7);
    drawTheaterEllipse(p, '#f5f5fa', 16, -6, 7, 6);
    p('#d63643', 15, -15, 3, 4); // tiny red oni horn
    p('#1c1f29', 11, -8, 10, 3); // cool dark Poyoyo shades!
    p('#f2cb57', 15, -3, 3, 2);  // gold ornament
    p('#d63643', 22, -4, 4, 2); p('#ffffff', 24, -2, 3, 2); // red-white shimenawa rope tail!
  } else if (kind === 'subaru-gramophone') {
    // 2-tile SHOWSTOPPER: Subarudo Duck in Red-White "S" Cap & Red-Blue 3D Glasses on Yellow-Green Gramophone Pedestal! (64x48px)
    p('#0c101655', 4, 28, 56, 4);
    // Yellow-and-Green Gramophone / Megaphone Pedestal on left (x=5..41, y=0..29)
    p('#0c1016', 7, 13, 32, 17);
    p('#3b8a4e', 8, 14, 30, 15);  // green pedestal base
    p('#56b36b', 9, 15, 28, 4);
    p('#e6c245', 8, 18, 30, 6);   // yellow-gold band!
    p('#ffe380', 10, 19, 26, 2);
    // Flared yellow gramophone horn rim behind duck
    drawTheaterEllipse(p, '#0c1016', 23, 8, 18, 8);
    drawTheaterEllipse(p, '#e6b832', 23, 8, 17, 7);
    drawTheaterEllipse(p, '#2f6e3e', 23, 9, 13, 5);
    // Adorable White Subarudo Duck sitting inside wearing Red-White "S" Cap & 3D Glasses!
    drawTheaterEllipse(p, '#0c1016', 23, 2, 10, 10);
    drawTheaterEllipse(p, '#f5f8fc', 23, 2, 9, 9);
    // Red-and-white baseball cap!
    drawTheaterEllipse(p, '#0c1016', 23, -7, 9, 5);
    drawTheaterEllipse(p, '#d9323e', 23, -7, 8, 4);
    p('#ffffff', 19, -9, 8, 3); // white cap front panel
    p('#d9323e', 22, -9, 2, 3); // tiny "S"
    p('#d9323e', 14, -5, 18, 2); // cap visor
    // Iconic Red & Cyan 3D Cinema Glasses!
    p('#ffffff', 15, -2, 16, 5);
    p('#e63946', 16, -1, 6, 3); // red left lens!
    p('#38b6ff', 24, -1, 6, 3); // blue-cyan right lens!
    // Cute yellow duck beak below 3D glasses!
    drawTheaterEllipse(p, '#f5c238', 23, 5, 5, 2);
    // Classic Film-Reel Display Stand beside pedestal (x=44..60, y=4..29)
    p('#0c1016', 45, 13, 14, 17);
    p('#5e432c', 46, 14, 12, 15);
    p('#8f6846', 47, 15, 10, 3);
    drawTheaterEllipse(p, '#0c1016', 52, 6, 7, 7);
    drawTheaterEllipse(p, '#aeb8c4', 52, 6, 6, 6);
    p('#242b36', 51, 3, 2, 2); p('#242b36', 51, 8, 2, 2); p('#242b36', 48, 5, 2, 2); p('#242b36', 54, 5, 2, 2);
  } else if (kind === 'bamboo-chest') {
    // Dark Green Bamboo Stalks + Hololive DREAMS Treasure Chest #15 (Teal-Green & Bronze!) (32x46px)
    p('#0c101655', 3, 27, 26, 4);
    // Tall dark-green bamboo stalks rising up behind chest (matches Hololive DREAMS right stage niche!)
    for (const bx of [6, 13, 21]) {
      p('#0c1016', bx - 1, -14, 6, 30);
      p('#296e3b', bx, -13, 4, 28);
      p('#459c59', bx + 1, -13, 2, 28);
      p('#75cf85', bx, -6, 4, 1);
      p('#75cf85', bx, 2, 4, 1);
      p('#3b8a4b', bx - 3, -10, 4, 2);
      p('#3b8a4b', bx + 4, -3, 4, 2);
    }
    // Hololive DREAMS Treasure Box #15 (dark teal-green & bronze ornate chest!)
    p('#0c1016', 3, 10, 26, 20);
    p('#235e63', 4, 11, 24, 18);
    p('#328287', 5, 12, 22, 6);
    // Antique bronze straps & glowing clasp
    p('#a87e42', 4, 11, 3, 18);
    p('#a87e42', 25, 11, 3, 18);
    p('#a87e42', 4, 18, 24, 2);
    p('#f2cb57', 13, 16, 6, 6);
    p('#2b1e10', 15, 18, 2, 2);
  } else if (kind.startsWith('seats-')) {
    // 3-tile Bank of 3 Plush Tiered Hololive DREAMS Cinema Seats (Magenta / Mustard-Yellow / Teal-Emerald!)
    const isMag = kind === 'seats-magenta';
    const isYel = kind === 'seats-yellow';
    const hasPopcorn = kind === 'seats-teal-popcorn';
    const cDark = isMag ? '#82224d' : isYel ? '#8a6d1f' : '#1b6359';
    const cMid  = isMag ? '#b8356f' : isYel ? '#c79e30' : '#2c8f80';
    const cLite = isMag ? '#de5993' : isYel ? '#e8c254' : '#4ab8a6';

    p('#0c101655', 2, 27, wPx - 4, 4);
    for (let i = 0; i < 3; i++) {
      const sx = i * 32 + 2;
      // Curved plush backrest facing NORTH toward the movie screen (seen slightly from rear-top!)
      p('#0c1016', sx + 2, 2, 24, 26);
      p(cDark, sx + 3, 3, 22, 24);
      p(cMid, sx + 4, 4, 20, 14);
      p(cLite, sx + 6, 5, 16, 5); // headrest cushion highlight
      // Seat pan front edge
      p(cDark, sx + 4, 19, 20, 7);
      p(cMid, sx + 5, 20, 18, 4);
      // Dark armrests & silver cupholders flanking each seat!
      p('#0c1016', sx, 10, 5, 17); p('#2b303b', sx + 1, 11, 3, 15); p('#6e7787', sx + 1, 12, 2, 2);
      p('#0c1016', sx + 23, 10, 5, 17); p('#2b303b', sx + 24, 11, 3, 15); p('#6e7787', sx + 24, 12, 2, 2);
    }
    // Hidden Achievement ("映画鑑賞") Red-and-White Striped Popcorn Bucket on back teal row!
    if (hasPopcorn) {
      const px = 42;
      p('#0c1016', px, 6, 12, 13);
      p('#ffffff', px + 1, 10, 10, 8);
      p('#d9323e', px + 2, 10, 2, 8); p('#d9323e', px + 6, 10, 2, 8); p('#d9323e', px + 10, 10, 1, 8);
      // Fluffy golden buttered popcorn mounded on top!
      drawTheaterEllipse(p, '#f5d15c', px + 6, 8, 5, 3);
      p('#fff3b8', px + 4, 6, 4, 2);
      p('#fff3b8', px + 7, 7, 3, 2);
    }
  } else if (kind === 'duck-railing') {
    // 2-tile Authentic Hololive DREAMS Teal-and-Gold Railing w/ Subarudo Duck in "S" Cap! (64x36px)
    p('#0c101655', 2, 27, 60, 4);
    p('#0c1016', 2, 10, 60, 18);
    // Warm cream-gold top rail
    p('#e6c98a', 3, 11, 58, 4);
    p('#fff2cc', 4, 11, 56, 2);
    // Teal theater barrier body & gold stanchion posts
    p('#2c7873', 4, 15, 56, 12);
    p('#429e98', 6, 17, 52, 8);
    p('#d9b04c', 6, 15, 3, 12);
    p('#d9b04c', 30, 15, 3, 12);
    p('#d9b04c', 55, 15, 3, 12);
    // Adorable Mini Subarudo Duck wearing Red-White "S" Cap perched on railing!
    drawTheaterEllipse(p, '#0c1016', 20, 4, 8, 7);
    drawTheaterEllipse(p, '#f5f8fc', 20, 4, 7, 6);
    p('#0c1016', 13, -4, 14, 5);
    p('#d9323e', 14, -3, 12, 3); p('#ffffff', 17, -3, 6, 2); // red-white S cap!
    p('#14171f', 17, 2, 2, 2); p('#14171f', 21, 2, 2, 2);
    p('#f5c238', 18, 5, 4, 2); // yellow beak!
  } else if (kind === 'projector-booth') {
    // 2-tile Classic Cinema Film Projector Console w/ Twin Silver Reels & Glowing Blue-White Lens! (64x44px)
    p('#0c101655', 4, 28, 56, 4);
    // Dark steel projection console stand
    p('#0c1016', 6, 8, 52, 22);
    p('#2b3340', 7, 9, 50, 20);
    p('#434e61', 8, 10, 48, 4);
    // Glowing amber status gauges & reel control buttons
    p('#161b24', 10, 16, 44, 10);
    p('#56e088', 13, 18, 4, 3);
    p('#f5cc45', 20, 18, 4, 3);
    p('#e64553', 27, 18, 4, 3);
    p('#7a8799', 36, 18, 14, 6);
    // Projector body + Glowing Cool Blue-White Cinema Projection Lens aiming north!
    p('#0c1016', 16, -6, 32, 18);
    p('#3b4454', 17, -5, 30, 16);
    p('#59657a', 18, -4, 28, 4);
    // Glowing cyan-white projection lens on top-front edge!
    p('#0c1016', 26, -10, 12, 8);
    p('#66ccff', 27, -9, 10, 6);
    p('#d9f5ff', 29, -8, 6, 4);
    p('#ffffff', 31, -7, 2, 2);
    // Twin Silver Spinning Film Reels on left & right!
    for (const rx of [16, 48]) {
      drawTheaterEllipse(p, '#0c1016', rx, -4, 7, 7);
      drawTheaterEllipse(p, '#b0bac7', rx, -4, 6, 6);
      drawTheaterEllipse(p, '#262c38', rx, -4, 3, 3);
      p('#ffffff', rx - 1, -5, 2, 2);
    }
  }
}

// =========================================================================
// 6. FULL GEN 2 HOLO CINEMAS FACILITY RENDERER (Non-Rectangular 17x13)
// =========================================================================
function drawGen2TheaterFacility(ctx, theater, doorsOpen = false) {
  const { x: tx, y: ty, w, h, shape, props, entrance } = theater;
  const cellAt = (lx, ly) => (lx < 0 || ly < 0 || lx >= w || ly >= h) ? '.' : shape[ly][lx];
  const isW = (lx, ly) => cellAt(lx, ly) === 'W';

  // PASS 1: Floors (16-variant Velvet Crimson Carpet & Raised Wood Stage Apron)
  for (let ly = 0; ly < h; ly++) {
    for (let lx = 0; lx < w; lx++) {
      const ch = cellAt(lx, ly);
      if (ch === 'I' || ch === 'D') drawTheaterFloorTile(ctx, tx + lx, ty + ly, lx, ly, theater);
    }
  }

  // PASS 2: Walkable Floor Overlays (Gold Stage Trim, LED Tiered Aisle Steps, Entry Runner & Projector Beam)
  drawTheaterFloorOverlays(ctx, tx, ty);

  // PASS 3: 8-Direction Auto-Bitmask Walls (Roof slabs + Dark Wood Interior / Burgundy Exterior Front Walls)
  for (let ly = 0; ly < h; ly++) {
    for (let lx = 0; lx < w; lx++) {
      if (!isW(lx, ly)) continue;
      const gx = tx + lx;
      const gy = ty + ly;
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
        drawTheaterWallFront(ctx, gx, gy, lx, ly, southCh === 'I', edges);
      } else {
        drawTheaterWallRoofBitmask(ctx, gx, gy, edges);
      }
    }
  }

  // PASS 4: Interior Gold-Framed Shikishi Autograph Boards (lx=2 & lx=14, ly=1) & Exterior Cinema Sconces
  drawShikishiWallBoard(ctx, tx + 2, ty + 1, false);
  drawShikishiWallBoard(ctx, tx + 14, ty + 1, true);
  drawCinemaWallSconce(ctx, tx + 2, ty + 11);
  drawCinemaWallSconce(ctx, tx + 14, ty + 11);

  // PASS 5: Y-Sorted Props + Iconic 7-tile Macho Subarudo Duck Entrance Arch Facade
  const renderQueue = [];
  for (const prop of props) {
    renderQueue.push({ sortY: prop.y, order: 1, draw: () => drawTheaterProp(ctx, prop.kind, prop.x, prop.y, prop.span) });
  }
  renderQueue.push({
    sortY: entrance.y,
    order: 2,
    draw: () => drawHoloCinemasFacade(ctx, tx + 5, ty + 12, doorsOpen),
  });

  renderQueue.sort((a, b) => (a.sortY - b.sortY) || (a.order - b.order));
  for (const item of renderQueue) item.draw();
}
