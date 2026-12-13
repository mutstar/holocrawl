// Gen 2 HOLO Cinemas (2기생 극장 · HOLOシネマズ) — Unified 1–14F Astra+Neon DCSS 16-Bit Renderer
// Faithfully modeled after Hololive DREAMS (Harmony Garden) HOLO Cinemas exterior & interior:
// - 15 untouched pure-1x forged sprites: existing Macho Subarudo Duck (116x72) + 14 new Astra 32-color sprites
//   (cinema_arch_door w/ pixel-exact open/closed doors, banner_choco, banner_ayame, curtain_drape, choco_vanity,
//    ayame_oni_stand, subaru_gramophone, bamboo_chest, 4 plush tiered cinema seats, duck_railing, projector_booth)
// - 16-bit staggered burgundy cinema brick exterior, fluted espresso-mahogany acoustic auditorium walls,
//   8px segmented antique-gold Art-Deco roof coping, plush crimson velvet rosette carpet, oak stage apron,
//   upgraded 7-tile glowing Art-Deco Hololive cinema screen, volumetric projector beam & warm radial stage lights

const TH_USE_FORGE = !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('art') === 'code');

const TH_SCRIPT_BASE = (() => {
  if (typeof document !== 'undefined' && document.currentScript && document.currentScript.src) {
    return new URL('./', document.currentScript.src).href;
  }
  return './';
})();

const TH_ASSET_FILES = {
  macho_duck: 'assets/macho-subarudo-duck.png',
  cinema_arch_door: 'assets/forge/cinema_arch_door.png',
  cinema_arch_door_open: 'assets/forge/cinema_arch_door_open.png',
  banner_choco: 'assets/forge/banner_choco.png',
  banner_ayame: 'assets/forge/banner_ayame.png',
  curtain_drape: 'assets/forge/curtain_drape.png',
  choco_vanity: 'assets/forge/choco_vanity.png',
  ayame_oni_stand: 'assets/forge/ayame_oni_stand.png',
  subaru_gramophone: 'assets/forge/subaru_gramophone.png',
  bamboo_chest: 'assets/forge/bamboo_chest.png',
  seat_magenta: 'assets/forge/seat_magenta.png',
  seat_yellow: 'assets/forge/seat_yellow.png',
  seat_teal: 'assets/forge/seat_teal.png',
  seat_teal_popcorn: 'assets/forge/seat_teal_popcorn.png',
  duck_railing: 'assets/forge/duck_railing.png',
  projector_booth: 'assets/forge/projector_booth.png',
  wall_ext_0: 'assets/forge/wall_ext_0.png',
  wall_ext_1: 'assets/forge/wall_ext_1.png',
  wall_ext_2: 'assets/forge/wall_ext_2.png',
  wall_int_0: 'assets/forge/wall_int_0.png',
  wall_int_1: 'assets/forge/wall_int_1.png',
  wall_int_2: 'assets/forge/wall_int_2.png',
  wall_vert_0: 'assets/forge/wall_vert_0.png',
  wall_vert_1: 'assets/forge/wall_vert_1.png',
  wall_vert_2: 'assets/forge/wall_vert_2.png',
};

const TH_SPRITES = {};
const TH_READY_CBS = [];
let thAssetsReady = !TH_USE_FORGE;
const thDebugState = {
  useForge: TH_USE_FORGE,
  total: Object.keys(TH_ASSET_FILES).length,
  loaded: 0,
  failed: [],
  sprites: TH_SPRITES,
};
if (typeof window !== 'undefined') window._TH_DEBUG = thDebugState;

function thFlushReady() {
  if (thAssetsReady) return;
  thAssetsReady = true;
  while (TH_READY_CBS.length) {
    const cb = TH_READY_CBS.shift();
    try { cb(); } catch (err) { console.error(err); }
  }
}

function whenTheaterAssetsReady(cb) {
  if (thAssetsReady) cb();
  else TH_READY_CBS.push(cb);
}

if (TH_USE_FORGE && typeof Image !== 'undefined') {
  const entries = Object.entries(TH_ASSET_FILES);
  let settled = 0;
  const onOne = () => {
    settled++;
    if (settled >= entries.length) thFlushReady();
  };
  for (const [key, rel] of entries) {
    const img = new Image();
    img.onload = () => {
      TH_SPRITES[key] = img;
      thDebugState.loaded++;
      onOne();
    };
    img.onerror = () => {
      thDebugState.failed.push(key);
      onOne();
    };
    img.src = TH_SCRIPT_BASE + rel + '?v=6';
  }
}

function thForgeImg(key) {
  if (!TH_USE_FORGE) return null;
  const img = TH_SPRITES[key];
  return img && img.complete && img.naturalWidth > 0 ? img : null;
}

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

function drawTheaterShadowEllipse(ctx, cx, cy, rx, ry, alpha = 0.34) {
  ctx.save();
  ctx.fillStyle = `rgba(10, 8, 14, ${alpha})`;
  for (let dy = -ry; dy <= ry; dy++) {
    const t = 1 - (dy * dy) / (ry * ry + 0.01);
    if (t < 0) continue;
    const dx = Math.round(Math.sqrt(t) * rx);
    ctx.fillRect(Math.round(cx - dx), Math.round(cy + dy), dx * 2 + 1, 1);
  }
  ctx.restore();
}

function drawTheaterRadialGlow(ctx, cx, cy, radius, innerCol, midCol) {
  if (typeof HoloPixelLight !== 'undefined') {
    HoloPixelLight.drawGlow(ctx, cx, cy, radius, radius, [innerCol, midCol]);
    return;
  }
  ctx.save();
  const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, radius);
  g.addColorStop(0, innerCol);
  g.addColorStop(0.55, midCol);
  g.addColorStop(1, 'rgba(255, 220, 140, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(Math.floor(cx - radius), Math.floor(cy - radius), Math.ceil(radius * 2), Math.ceil(radius * 2));
  ctx.restore();
}

// =========================================================================
// 1. 16-BIT NON-REPEATING VELVET ROSETTE CARPET & GRAINED OAK STAGE FLOORS
// =========================================================================
const THEATER_CARPET_CACHE = [];
function getTheaterCarpetVariant(variantIdx) {
  if (THEATER_CARPET_CACHE[variantIdx]) return THEATER_CARPET_CACHE[variantIdx];
  const baseIdx = variantIdx & 3;
  const rot = (variantIdx >> 2) & 3;
  const r = thRng(thHash(baseIdx, rot, 811));
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const p = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

  // Rich plush crimson-burgundy velvet cinema carpet with woven micro-pile & subtle damask rosettes
  const bases = ['#7d1f2e', '#822231', '#781d2b', '#862434'];
  const weaveDark = '#691825';
  const weaveLite = '#942b3c';
  const goldHint = '#9e4440';
  p(bases[baseIdx], 0, 0, 32, 32);

  // Subtle woven velvet pile stipple
  for (let py = 0; py < 32; py += 2) {
    for (let px = (py & 2) ? 1 : 0; px < 32; px += 4) {
      p(r() < 0.5 ? weaveDark : '#8a2637', px, py, 1, 1);
    }
  }

  // Symmetric 16x16 Art-Deco cinema carpet rosettes (zero seam lines across tiles)
  for (let gy2 = 0; gy2 < 2; gy2++) {
    for (let gx2 = 0; gx2 < 2; gx2++) {
      const cx = gx2 * 16 + 8;
      const cy = gy2 * 16 + 8;
      p(weaveLite, cx - 1, cy - 3, 2, 1);
      p(weaveLite, cx - 3, cy - 1, 6, 2);
      p(weaveLite, cx - 1, cy + 2, 2, 1);
      p(goldHint, cx - 1, cy - 1, 2, 2);
      p(weaveDark, cx, cy, 1, 1);
      p(weaveDark, gx2 * 16, gy2 * 16, 2, 2);
      p(weaveLite, gx2 * 16 + 1, gy2 * 16 + 1, 1, 1);
    }
  }

  // Soft non-repeating brushed velvet sheen
  const sx = ((baseIdx * 7 + rot * 5) % 18) + 3;
  const sy = ((rot * 9 + baseIdx * 3) % 20) + 4;
  p('rgba(168, 52, 70, 0.22)', sx, sy, 8, 3);

  THEATER_CARPET_CACHE[variantIdx] = c;
  return c;
}

const THEATER_STAGE_CACHE = [];
function getTheaterStageVariant(variantIdx) {
  if (THEATER_STAGE_CACHE[variantIdx]) return THEATER_STAGE_CACHE[variantIdx];
  const baseIdx = variantIdx & 3;
  const r = thRng(thHash(baseIdx, 19, 907));
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const p = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

  const woods = ['#7c5030', '#855735', '#73492b', '#8c5d39'];
  const hiWoods = ['#9e6d45', '#a6744b', '#94643f', '#ad7a50'];
  const loWoods = ['#613c22', '#694226', '#59361e', '#6e4629'];
  p('#472a16', 0, 0, 32, 32);
  for (let row = 0; row < 4; row++) {
    const wy = row * 8;
    const idx = (baseIdx + row) & 3;
    p(woods[idx], 0, wy, 32, 7);
    p(hiWoods[idx], 0, wy, 32, 1);
    p(loWoods[idx], 0, wy + 6, 32, 1);
    // Grained oak wood streaks
    for (let g = 0; g < 3; g++) {
      p(r() < 0.5 ? hiWoods[idx] : loWoods[idx], Math.floor(r() * 24), wy + 2 + Math.floor(r() * 3), 4 + Math.floor(r() * 5), 1);
    }
    const seam = ((baseIdx * 9 + row * 11) % 24) + 4;
    p('#472a16', seam, wy, 1, 7);
    p(hiWoods[idx], seam + 1, wy + 1, 1, 5);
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
    // Cool-white movie screen ambient bounce light across center stage
    if (lx >= 5 && lx <= 11) p('rgba(190, 232, 255, 0.12)', 0, 0, 32, 24);
    // Molded dark walnut stage lip + brass edge + warm glowing stage footlights!
    p('#26150b', 0, 25, 32, 7);
    p('#57341c', 0, 26, 32, 4);
    p('#c79752', 0, 26, 32, 1);
    p('#0d1016', 0, 31, 32, 1);
    if (lx >= 4 && lx <= 12 && (lx % 2 === 0)) {
      drawTheaterRadialGlow(ctx, left + 16, top + 25, 14, 'rgba(255, 224, 130, 0.24)', 'rgba(255, 200, 95, 0.08)');
      p('#1c120b', 11, 25, 10, 4);
      p('#8f6829', 12, 25, 8, 1);
      p('#f2c85b', 12, 26, 8, 2);
      p('#fff6cc', 14, 26, 4, 2);
    }
  } else {
    const v = thHash(gx, gy, 41) & 15;
    ctx.drawImage(getTheaterCarpetVariant(v), left, top);
    if (ly === 3 && lx >= 2 && lx <= 14) {
      p('rgba(10, 8, 14, 0.36)', 0, 0, 32, 5);
    }
  }

  // Dynamic ambient shadows from adjacent 'W' walls
  const isW = (x, y) => {
    if (!theater || !theater.shape) return false;
    if (x < 0 || y < 0 || x >= theater.w || y >= theater.h) return false;
    return theater.shape[y][x] === 'W';
  };
  if (isW(lx, ly - 1)) {
    p('rgba(10, 12, 18, 0.36)', 0, 0, 32, 5);
    p('rgba(10, 12, 18, 0.14)', 0, 5, 32, 3);
  }
  if (isW(lx - 1, ly)) p('rgba(10, 12, 18, 0.22)', 0, 0, 3, 32);
  if (isW(lx + 1, ly)) p('rgba(10, 12, 18, 0.22)', 29, 0, 3, 32);
}

// =========================================================================
// 2. WALKABLE AUDITORIUM OVERLAYS: Gold Stage Trim, LED Stairs, Woven Runner & Projector Beam
// =========================================================================
function drawTheaterFloorOverlays(ctx, tx, ty) {
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

  // 1. Parallel Antique-Gold Brass Stage-Front Trim Lines on Promenade (ly=4, lx=2..14)
  {
    const x0 = (tx + 2) * 32 + 4;
    const w0 = 13 * 32 - 8;
    const y0 = (ty + 4) * 32 + 9;
    p('#4d340d', x0, y0 - 1, w0, 1);
    p('#cf9e36', x0, y0, w0, 2);
    p('#f7df94', x0, y0, w0, 1);
    p('#4d340d', x0, y0 + 11, w0, 1);
    p('#cf9e36', x0, y0 + 12, w0, 2);
    p('#f7df94', x0, y0 + 12, w0, 1);
  }

  // 2. Tiered Seating Risers & Glowing Gold-Amber LED Step-Edge Strips (ly=5..9)
  for (const rowY of [5, 7, 9]) {
    const sy = (ty + rowY) * 32;
    p('#4a1019', (tx + 2) * 32 + 4, sy - 3, 4 * 32 - 4, 3);
    p('#a33243', (tx + 2) * 32 + 4, sy - 2, 4 * 32 - 4, 1);
    p('#4a1019', (tx + 11) * 32, sy - 3, 4 * 32 - 4, 3);
    p('#a33243', (tx + 11) * 32, sy - 2, 4 * 32 - 4, 1);

    const ax = (tx + 6) * 32 + 12;
    const aw = 5 * 32 - 24;
    for (const dyOff of [0, 16]) {
      p('#420e16', ax, sy + dyOff - 1, aw, 4);
      p('#cf9427', ax + 2, sy + dyOff, aw - 4, 2);
      p('#ffe385', ax + 4, sy + dyOff, aw - 8, 1);
      p('#fff6cc', ax + 2, sy + dyOff, 3, 2);
      p('#fff6cc', ax + aw - 5, sy + dyOff, 3, 2);
    }
  }
  const leftEdgeX = (tx + 6) * 32 + 10;
  const rightEdgeX = (tx + 11) * 32 - 12;
  const topAisleY = (ty + 5) * 32 - 4;
  const aisleH = 5 * 32 + 16;
  p('#5e4110', leftEdgeX - 1, topAisleY, 4, aisleH);
  p('#d6a53a', leftEdgeX, topAisleY, 2, aisleH);
  p('#f2d680', leftEdgeX, topAisleY, 1, aisleH);
  p('#5e4110', rightEdgeX - 1, topAisleY, 4, aisleH);
  p('#d6a53a', rightEdgeX, topAisleY, 2, aisleH);
  p('#f2d680', rightEdgeX, topAisleY, 1, aisleH);

  // 3. Woven Gold-Trimmed Crimson Entry Vestibule Runner (lx=7..9, ly=10..11)
  {
    const rx = (tx + 7) * 32 + 8;
    const ry = (ty + 10) * 32 + 12;
    const rw = 3 * 32 - 16;
    const rh = 44;
    p('#420d15', rx, ry, rw, rh);
    p('#942436', rx + 1, ry + 1, rw - 2, rh - 2);
    for (let py = ry + 4; py < ry + rh - 4; py += 2) {
      for (let px = rx + 6; px < rx + rw - 6; px += 2) {
        p(((px + py) & 2) ? '#a62d40' : '#851e2f', px, py, 1, 1);
      }
    }
    p('#d9ad48', rx + 3, ry + 2, 2, rh - 4);
    p('#f2d785', rx + 3, ry + 2, 1, rh - 4);
    p('#d9ad48', rx + rw - 5, ry + 2, 2, rh - 4);
    p('#f2d785', rx + rw - 4, ry + 2, 1, rh - 4);
    p('#d9ad48', rx + 3, ry + 2, rw - 6, 2);
  }

  // 4. Subtle Cool Blue-White Cinema Projector Volumetric Beam streaming toward the 7-tile screen!
  if (typeof HoloPixelLight !== 'undefined') {
    HoloPixelLight.drawBeam(
      ctx,
      [
        [(tx + 12) * 32 + 24, (ty + 10) * 32 + 2],
        [(tx + 13) * 32 + 4, (ty + 10) * 32 + 2],
        [(tx + 11) * 32 + 24, (ty + 2) * 32],
        [(tx + 6) * 32 + 8, (ty + 2) * 32],
      ],
      (tx + 12.8) * 32, (ty + 10) * 32,
      (tx + 8.5) * 32, (ty + 1.8) * 32,
      ['rgba(145, 224, 255, 0.14)', 'rgba(130, 210, 255, 0.065)', 'rgba(180, 232, 255, 0.03)'],
      { fadeToZero: false }
    );
  } else {
    ctx.save();
    const beamGrad = ctx.createLinearGradient((tx + 12.8) * 32, (ty + 10) * 32, (tx + 8.5) * 32, (ty + 1.8) * 32);
    beamGrad.addColorStop(0, 'rgba(145, 224, 255, 0.14)');
    beamGrad.addColorStop(0.55, 'rgba(130, 210, 255, 0.065)');
    beamGrad.addColorStop(1, 'rgba(180, 232, 255, 0.03)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo((tx + 12) * 32 + 24, (ty + 10) * 32 + 2);
    ctx.lineTo((tx + 13) * 32 + 4, (ty + 10) * 32 + 2);
    ctx.lineTo((tx + 11) * 32 + 24, (ty + 2) * 32);
    ctx.lineTo((tx + 6) * 32 + 8, (ty + 2) * 32);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

// =========================================================================
// 3. 16-BIT 8-DIRECTION AUTO-BITMASK CINEMA WALLS & SEGMENTED ART-DECO COPING
// =========================================================================
function drawTheaterWallFront(ctx, gx, gy, lx, ly, isInterior, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  const openN = !edges || edges.openN !== false;
  const openW = Boolean(edges && edges.openW);
  const openE = Boolean(edges && edges.openE);
  const r = thRng(thHash(gx, gy, 389));

  // Top 10px: Standing-Seam Charcoal-Navy Theater Roof + 8px Segmented Antique-Gold Coping
  p('#161b24', 0, 0, 32, 10);
  p('#1f2633', 0, 1, 32, 8);
  for (let rx = 4; rx < 32; rx += 8) {
    p('#283142', rx, 2, 3, 7);
    p('#12161e', rx + 3, 2, 1, 7);
  }
  if (openN) {
    p('#0b0e14', 0, 0, 32, 1);
    p('#d6b36e', 0, 1, 32, 2);
    p('#b8934d', 0, 2, 32, 1);
    p('#6e5128', 0, 3, 32, 1);
    for (let j = 8; j < 32; j += 8) p('#7d5e2f', j, 1, 1, 2);
  }
  if (openW) {
    p('#0b0e14', 0, 0, 1, 10);
    p('#d6b36e', 1, 0, 2, 10);
    p('#6e5128', 3, 0, 1, 10);
    p('#7d5e2f', 1, 5, 2, 1);
  }
  if (openE) {
    p('#6e5128', 28, 0, 1, 10);
    p('#d6b36e', 29, 0, 2, 10);
    p('#0b0e14', 31, 0, 1, 10);
    p('#7d5e2f', 29, 5, 2, 1);
  }

  // FULL SPRITE-FORGE MODE: seamless 3-tile gpt-6.3-astra pure-1x cinema wall faces (32x22 at y=10..31)!
  const wfKey = (isInterior ? 'wall_int_' : 'wall_ext_') + (((gx % 3) + 3) % 3);
  const wfImg = thForgeImg(wfKey);
  if (wfImg) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(wfImg, left, top + 10);
    if (openW) p('#0b0e14', 0, 10, 1, 22);
    if (openE) p('#0b0e14', 31, 10, 1, 22);
    return;
  }

  // Molded Antique-Gold Art-Deco Dentil Cornice (y=10..12)
  p('#0b0e14', 0, 10, 32, 1);
  p('#e3c178', 0, 11, 32, 1);
  p('#9c7738', 0, 12, 32, 1);
  for (let dx2 = 2; dx2 < 32; dx2 += 4) p('#705324', dx2, 12, 1, 1);

  if (isInterior) {
    // 16-Bit Fluted Espresso-Mahogany Acoustic Auditorium Wall + Molded Brass Dado Rail
    p('#472c1f', 0, 13, 32, 18);
    p('#5c3b2b', 0, 13, 32, 2);
    // 3 Recessed Beveled Acoustic Wood Coffer Panels
    for (let px = 2; px < 32; px += 10) {
      p('#2e1b12', px, 15, 8, 8);
      p('#543526', px + 1, 16, 6, 6);
      p('#694533', px + 1, 16, 6, 1);
      p('#3b2318', px + 1, 21, 6, 1);
      p('#472c1f', px + 3, 17, 1, 4);
      p('#634130', px + 4, 17, 1, 4);
    }
    // Lower dark walnut wainscoting & brushed-brass kick strip
    p('#26160f', 0, 24, 32, 1);
    p('#3d251a', 0, 25, 32, 5);
    p('#523325', 0, 25, 32, 1);
    for (let wx = 5; wx < 32; wx += 8) p('#2e1b12', wx, 26, 1, 3);
    p('#ba924c', 0, 29, 32, 1);
    p('#e0bc72', 2, 29, 28, 1);
    p('#0b0e14', 0, 31, 32, 1);
  } else {
    // 16-Bit Classic 3-Course Staggered Burgundy-Clinker Cinema Brick Facade + Gold Art-Deco Belt + Granite Plinth
    const bricks = ['#592b36', '#663340', '#4f242e', '#703a48'];
    p('#36181f', 0, 13, 32, 11); // dark brick mortar
    const courses = [
      { y: 13, h: 3, off: 0 },
      { y: 17, h: 3, off: 4 },
      { y: 21, h: 3, off: 0 },
    ];
    for (let ci = 0; ci < courses.length; ci++) {
      const { y, h, off } = courses[ci];
      for (let bx = -off; bx < 32; bx += 8) {
        const sx = Math.max(0, bx);
        const ex = Math.min(32, bx + 7);
        if (ex <= sx) continue;
        const bi = thHash(gx * 5 + bx, gy * 3 + ci, 521) & 3;
        p(bricks[bi], sx, y, ex - sx, h);
        p('#7d4654', sx, y, ex - sx, 1);
      }
    }
    // Subtle weathering speckles
    for (let m = 0; m < 4; m++) {
      p(r() < 0.5 ? '#854c5b' : '#3d1c24', 1 + Math.floor(r() * 30), 14 + Math.floor(r() * 9), 2, 1);
    }
    // Antique-Gold Art-Deco Belt Course (y=24) + Staggered Charcoal Granite Plinth (y=25..31)
    p('#d6b16b', 0, 24, 32, 1);
    p('#f0d48d', 3, 24, 26, 1);
    p('#242936', 0, 25, 32, 6);
    for (let sx = 0; sx < 32; sx += 16) {
      p('#343b4d', sx, 25, 15, 5);
      p('#485169', sx, 25, 15, 1);
      p('#1d222e', sx + 15, 25, 1, 5);
    }
    p('#0b0e14', 0, 31, 32, 1);
  }

  if (openW) p('#0b0e14', 0, 10, 1, 22);
  if (openE) p('#0b0e14', 31, 10, 1, 22);
}

function drawTheaterWallRoofBitmask(ctx, gx, gy, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, ww, hh) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, ww, hh); };
  const { openN, openS, openW, openE, diagNW, diagNE, diagSW, diagSE } = edges;
  const r = thRng(thHash(gx, gy, 613));

  // Standing-seam charcoal-navy roof deck
  p('#161b24', 0, 0, 32, 32);
  p('#1f2633', 2, 2, 28, 28);
  for (let sx = 4; sx < 28; sx += 8) {
    p('#283142', sx, 2, 3, 28);
    p('#12161e', sx + 3, 2, 1, 28);
  }
  for (let sy = 8; sy < 28; sy += 12) p('#181e29', 2, sy, 28, 1);
  for (let m = 0; m < 4; m++) {
    p(r() < 0.5 ? '#2d374a' : '#141922', 4 + Math.floor(r() * 24), 4 + Math.floor(r() * 24), 2, 1);
  }

  // FULL SPRITE-FORGE MODE: HOLO Cinemas charcoal-navy standing-seam roof + segmented gold coping vertical wall!
  const wvImg = thForgeImg('wall_vert_' + (((gy % 3) + 3) % 3));
  if (wvImg && (openW || openE)) {
    ctx.imageSmoothingEnabled = false;
    if (openW && openE) {
      ctx.drawImage(wvImg, left, top);
    } else {
      if (openW) {
        ctx.drawImage(wvImg, 0, 0, 10, 32, left, top, 10, 32);
        p('#0b0e14', 10, openN ? 4 : 0, 1, 32 - (openN ? 4 : 0) - (openS ? 4 : 0));
      }
      if (openE) {
        ctx.drawImage(wvImg, 22, 0, 10, 32, left + 22, top, 10, 32);
        p('#0b0e14', 21, openN ? 4 : 0, 1, 32 - (openN ? 4 : 0) - (openS ? 4 : 0));
      }
    }
    if (openN) {
      p('#0b0e14', 0, 0, 32, 1); p('#dbb872', 0, 1, 32, 2); p('#b8934d', 0, 2, 32, 1); p('#6e5128', 0, 3, 32, 1);
      for (let j = 8; j < 32; j += 8) p('#7d5e2f', j, 1, 1, 2);
    }
    if (openS) {
      p('#6e5128', 0, 28, 32, 1); p('#d6b36e', 0, 29, 32, 2); p('#b08a46', 0, 30, 32, 1); p('#0b0e14', 0, 31, 32, 1);
      for (let j = 8; j < 32; j += 8) p('#7d5e2f', j, 29, 1, 2);
    }
    if (!openN && !openW && diagNW) { p('#d6b36e', 0, 0, 3, 3); p('#0b0e14', 0, 0, 1, 1); }
    if (!openN && !openE && diagNE) { p('#d6b36e', 29, 0, 3, 3); p('#0b0e14', 31, 0, 1, 1); }
    if (!openS && !openW && diagSW) { p('#d6b36e', 0, 29, 3, 3); p('#0b0e14', 0, 31, 1, 1); }
    if (!openS && !openE && diagSE) { p('#d6b36e', 29, 29, 3, 3); p('#0b0e14', 31, 31, 1, 1); }
    return;
  }

  // 8px Segmented Antique-Gold Art-Deco Parapet Coping
  if (openN) {
    p('#0b0e14', 0, 0, 32, 1); p('#dbb872', 0, 1, 32, 2); p('#b8934d', 0, 2, 32, 1); p('#6e5128', 0, 3, 32, 1);
    for (let j = 8; j < 32; j += 8) p('#7d5e2f', j, 1, 1, 2);
  }
  if (openS) {
    p('#6e5128', 0, 28, 32, 1); p('#d6b36e', 0, 29, 32, 2); p('#b08a46', 0, 30, 32, 1); p('#0b0e14', 0, 31, 32, 1);
    for (let j = 8; j < 32; j += 8) p('#7d5e2f', j, 29, 1, 2);
  }
  if (openW) {
    p('#0b0e14', 0, 0, 1, 32); p('#d6b36e', 1, 0, 2, 32); p('#6e5128', 3, 0, 1, 32);
    for (let j = 8; j < 32; j += 8) p('#7d5e2f', 1, j, 2, 1);
  }
  if (openE) {
    p('#6e5128', 28, 0, 1, 32); p('#d6b36e', 29, 0, 2, 32); p('#0b0e14', 31, 0, 1, 32);
    for (let j = 8; j < 32; j += 8) p('#7d5e2f', 29, j, 2, 1);
  }
  if (!openN && !openW && diagNW) { p('#d6b36e', 0, 0, 3, 3); p('#0b0e14', 0, 0, 1, 1); }
  if (!openN && !openE && diagNE) { p('#d6b36e', 29, 0, 3, 3); p('#0b0e14', 31, 0, 1, 1); }
  if (!openS && !openW && diagSW) { p('#d6b36e', 0, 29, 3, 3); p('#0b0e14', 0, 31, 1, 1); }
  if (!openS && !openE && diagSE) { p('#d6b36e', 29, 29, 3, 3); p('#0b0e14', 31, 31, 1, 1); }
}

// 16-Bit Gold-Framed Shikishi Autograph Boards + Warm Uplight Halo (lx=2 & lx=14, ly=1)
function drawShikishiWallBoard(ctx, gx, gy, isSubaruRight) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  drawTheaterRadialGlow(ctx, left + 16, top + 21, 18, 'rgba(255, 224, 138, 0.24)', 'rgba(255, 200, 100, 0.08)');
  p('#382217', 4, 13, 24, 16);
  p('#b8a488', 5, 14, 22, 14);
  p('#d4c4a8', 6, 14, 20, 2);
  // Gold-framed shikishi autograph square
  p('#0c1016', 8, 14, 16, 13);
  p('#c99d3e', 9, 15, 14, 11);
  p('#f0cf78', 9, 15, 14, 1);
  p('#f7f2e6', 10, 16, 12, 9);
  if (isSubaruRight) {
    p('#242833', 12, 18, 2, 2); p('#242833', 15, 18, 2, 2);
    p('#f0b832', 13, 20, 3, 2);
    p('#242833', 18, 17, 2, 6);
    p('#242833', 12, 23, 8, 1);
  } else {
    p('#242833', 12, 17, 6, 1);
    p('#242833', 13, 19, 7, 1);
    p('#242833', 12, 21, 5, 1);
    p('#d63643', 19, 22, 2, 2);
  }
  p('#ffdf80', 11, 28, 10, 2);
  p('#fff7d6', 13, 28, 6, 1);
}

// 16-Bit Art-Deco Exterior Brass Cinema Wall Sconce + Warm Amber Halo
function drawCinemaWallSconce(ctx, gx, gy) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  drawTheaterRadialGlow(ctx, left + 16, top + 20, 18, 'rgba(255, 214, 118, 0.26)', 'rgba(255, 188, 82, 0.09)');
  p('#0c1016', 11, 13, 10, 12);
  p('#785525', 12, 14, 8, 10);
  p('#c99d4a', 12, 14, 8, 2);
  p('#f2c452', 13, 16, 6, 6);
  p('#fff4bf', 14, 17, 4, 4);
  p('#c99d4a', 13, 22, 6, 2);
}

// =========================================================================
// 4. SHOWSTOPPER EXTERIOR: MACHO SUBARUDO DUCK + PURE-1X ARCH DOOR + MOVIE BANNERS!
//    Spans 7 tiles (lx=5..11, ly=12 -> 224px wide!)
// =========================================================================
function drawHoloCinemasFacade(ctx, gx, gy, open) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };

  const cx = 112;
  const duckImg = thForgeImg('macho_duck');
  const duckW = duckImg ? duckImg.naturalWidth : 137;
  const duckH = duckImg ? duckImg.naturalHeight : 77;
  const duckX = Math.round((224 - duckW) / 2); // 137px wide -> x=44..181
  const duckY = -4 - duckH;                     // 77px tall  -> y=-81..-4 (curved pec arch hugs cinema_arch_door!)

  // --- A1. BLUE BANNER GRIP DOWEL RODS behind Macho Duck fists ---
  for (const [rx, rw] of [[34, 34], [156, 34]]) {
    p('#0c1016', rx - 1, -31, rw + 2, 5);
    p('#2b5ca8', rx, -30, rw, 3);
    p('#5694e8', rx + 1, -30, rw - 2, 1);
  }

  // --- A2. GIANT MACHO WHITE SUBARUDO DUCK STATUE (pure-1x 6.3 137x77) ---
  if (duckImg) {
    ctx.drawImage(duckImg, left + duckX, top + duckY);
  } else {
    drawTheaterEllipse(p, '#0c1016', cx, -16, 26, 14);
    drawTheaterEllipse(p, '#eef2f7', cx, -16, 25, 13);
  }

  // --- B. PURE-1X RIBBED CINEMA ARCH & RED MARQUEE DOUBLE DOORS (99x60 pixel-locked open/closed!) ---
  const archOpenImg = open ? thForgeImg('cinema_arch_door_open') : null;
  const archImg = archOpenImg || thForgeImg('cinema_arch_door');
  if (archImg) {
    const ax = left + Math.round((224 - archImg.naturalWidth) / 2); // left + 62 (x=62..161)
    const ay = top + 32 - archImg.naturalHeight;                    // top - 28
    if (open && archOpenImg) {
      // Paint open crimson velvet cinema foyer + twin gold carpet runner borders behind transparent doorway (x=27..71, y=33..59)!
      const ox = ax + 27;
      const oy = ay + 33;
      const ow = 45;
      const oh = 27;
      const dp = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(ox + x, oy + y, w, h); };
      dp('#6e1926', 0, 0, ow, oh);
      dp('#852132', 4, 3, ow - 8, oh - 3);
      dp('#d6a842', 8, 3, 2, oh - 3);
      dp('#d6a842', ow - 10, 3, 2, oh - 3);
      dp('#0c1016', 0, 0, ow, 2);
      dp('rgba(10, 12, 18, 0.58)', 0, 2, ow, 3);
      dp('rgba(10, 12, 18, 0.24)', 0, 5, ow, 2);
      dp('#5e6778', 3, oh - 1, ow - 6, 1);
    }
    ctx.drawImage(archImg, ax, ay);

    // Subtle warm marquee bulb glow along the crimson canopy valance
    drawTheaterRadialGlow(ctx, ax + Math.round(archImg.naturalWidth / 2), ay + 30, 30, 'rgba(255, 224, 145, 0.14)', 'rgba(255, 195, 100, 0.05)');
  } else {
    // Code fallback (?art=code)
    p('#0c1016', 68, 5, 88, 27); p('#2a3140', 69, 6, 86, 25);
    p('#a82430', 77, 5, 70, 6);
    if (open) { p('#822130', 98, 12, 28, 20); }
    else { p('#6e1d27', 98, 12, 13, 19); p('#6e1d27', 113, 12, 13, 19); }
  }

  // --- C. PURE-1X HANGING MOVIE BANNERS ("ちょこ刑事" & "余はつらいよ") + PLAZA BOLLARDS ---
  const drawCord = (x0, y0, x1, y1) => {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / steps);
      const y = Math.round(y0 + ((y1 - y0) * i) / steps);
      p('#0c1016', x - 1, y, 3, 1);
      p('#cf6b84', x, y, 1, 1);
    }
  };
  const drawBollard = (bx, by) => {
    p('#0c1016', bx, by, 6, 10);
    p('#245096', bx + 1, by + 3, 4, 6);
    p('#4278cc', bx + 1, by + 3, 2, 5);
    p('#e6bc4e', bx + 1, by + 1, 4, 2);
    p('#fff0a8', bx + 2, by + 1, 2, 1);
  };

  const bChoco = thForgeImg('banner_choco');
  if (bChoco) {
    const bx = 23; // x=23..60 (2px clear left of arch x=62!)
    const by = 30 - bChoco.naturalHeight; // -27 (exact top-bar match with banner_ayame!)
    drawCord(37, -28, bx + 4, by + 2);
    drawCord(64, -28, bx + bChoco.naturalWidth - 5, by + 2);
    ctx.drawImage(bChoco, left + bx, top + by);
    drawBollard(bx + Math.floor((bChoco.naturalWidth - 6) / 2), 23);
  } else {
    p('#1c3347', 44, -13, 32, 44);
    drawBollard(57, 22);
  }

  const bAyame = thForgeImg('banner_ayame');
  if (bAyame) {
    const bx = 163; // x=163..202 (2px clear right of arch end x=161!)
    const by = 34 - bAyame.naturalHeight; // -27 (exact top-bar match with banner_choco!)
    drawCord(160, -28, bx + 4, by + 2);
    drawCord(187, -28, bx + bAyame.naturalWidth - 5, by + 2);
    ctx.drawImage(bAyame, left + bx, top + by);
    drawBollard(bx + Math.floor((bAyame.naturalWidth - 6) / 2), 23);
  } else {
    p('#cf7c78', 149, -13, 32, 44);
    drawBollard(162, 22);
  }
}

// =========================================================================
// 5. 16-BIT ART-DECO CINEMA SCREEN + ALL 11 PURE-1X INTERIOR PROPS
// =========================================================================
function drawTheaterProp(ctx, kind, gx, gy, span = 1) {
  const ox = gx * 32;
  const oy = gy * 32;
  const wPx = span * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(ox + x, oy + y, w, h); };

  if (kind === 'cinema-screen') {
    // 7-tile (224x48px) 16-Bit Art-Deco Proscenium Glowing Hololive Movie Screen!
    drawTheaterRadialGlow(ctx, ox + wPx / 2, oy + 8, 92, 'rgba(130, 214, 255, 0.16)', 'rgba(90, 175, 240, 0.06)');
    p('#0b0e14', 2, -16, wPx - 4, 46);
    p('#242b38', 4, -14, wPx - 8, 42);
    p('#384254', 5, -13, wPx - 10, 2);
    // Beveled antique-gold Art-Deco proscenium inner frame
    p('#8f6929', 6, -12, wPx - 12, 38);
    p('#d6b16b', 7, -11, wPx - 14, 36);
    p('#f5dc93', 7, -11, wPx - 14, 1);
    p('#141922', 9, -9, wPx - 18, 32);

    // Rich 16-bit Hololive Live Concert / Anime Projection Gradient & Stage Scene
    p('#56a8e8', 10, -8, wPx - 20, 30);
    p('#7ec8f7', 10, -8, wPx - 20, 16);
    p('#b8e6ff', 16, -7, wPx - 32, 10);
    p('#e6f7ff', 36, -6, wPx - 72, 6);
    // Concert stage deck horizon & glow bands
    p('#345294', 10, 14, wPx - 20, 8);
    p('#4c71bf', 28, 12, wPx - 56, 6);
    p('#6f96e3', 48, 13, wPx - 96, 3);
    // Stage spotlight shafts & floating starlight sparkles
    for (let i = 0; i < 4; i++) {
      const bx = 34 + i * 44;
      p('rgba(255, 255, 255, 0.34)', bx, -8, 14, 28);
      p('rgba(255, 250, 210, 0.25)', bx + 3, -8, 8, 28);
      p('#ffe894', bx + 5, -4 + (i & 1) * 4, 3, 3);
      p('#ffffff', bx + 6, -3 + (i & 1) * 4, 1, 1);
    }
    // Crisp glowing Hololive Blue Prism Triangle Emblem centered on screen
    const mid = wPx >> 1;
    p('#1d6fb8', mid - 13, 2, 26, 3);
    p('#2b8fe0', mid - 11, 0, 22, 4);
    p('#2b8fe0', mid - 8, -3, 16, 3);
    p('#2b8fe0', mid - 4, -6, 8, 3);
    p('#5ecdf7', mid - 7, -1, 14, 4);
    p('#a8ebff', mid - 4, -3, 8, 4);
    p('#ffffff', mid - 2, -2, 4, 3);
    // Subtle pixel scanline sheen across screen glass
    for (let sy = -7; sy < 21; sy += 3) p('rgba(255, 255, 255, 0.06)', 10, sy, wPx - 20, 1);
    // Molded walnut bottom screen sill
    p('#422918', 2, 28, wPx - 4, 3);
    p('#7a5030', 4, 28, wPx - 8, 1);
    return;
  }

  if (kind === 'curtain-left' || kind === 'curtain-right') {
    const img = thForgeImg('curtain_drape');
    if (img) {
      const dx = Math.round(ox + (wPx - img.naturalWidth) / 2);
      const dy = Math.round(oy + 38 - img.naturalHeight); // tucks golden valance cleanly below north coping!
      if (kind === 'curtain-right') {
        ctx.save();
        ctx.translate(dx + img.naturalWidth, dy);
        ctx.scale(-1, 1);
        ctx.drawImage(img, 0, 0);
        ctx.restore();
      } else {
        ctx.drawImage(img, dx, dy);
      }
      return;
    }
    p('#a82230', 2, -15, 28, 45); p('#d9b04c', 2, 12, 28, 3);
    return;
  }

  if (kind === 'choco-vanity') {
    const img = thForgeImg('choco_vanity');
    if (img) {
      const dx = Math.round(ox + (wPx - img.naturalWidth) / 2);
      const dy = Math.round(oy + 30 - img.naturalHeight);
      drawTheaterShadowEllipse(ctx, ox + wPx / 2, oy + 29, 26, 4, 0.34);
      drawTheaterRadialGlow(ctx, ox + wPx / 2, dy + 14, 22, 'rgba(255, 224, 185, 0.16)', 'rgba(255, 190, 210, 0.06)');
      ctx.drawImage(img, dx, dy);
      return;
    }
    p('#c96d8c', 5, 7, 54, 18); p('#e675a6', 20, -10, 24, 16);
    return;
  }

  if (kind === 'ayame-oni-stand') {
    const img = thForgeImg('ayame_oni_stand');
    if (img) {
      const dx = Math.round(ox + (wPx - img.naturalWidth) / 2);
      const dy = Math.round(oy + 30 - img.naturalHeight);
      drawTheaterShadowEllipse(ctx, ox + 16, oy + 29, 14, 4, 0.34);
      ctx.drawImage(img, dx, dy);
      return;
    }
    p('#6e3a28', 5, 9, 22, 19); p('#cf2939', 10, 10, 12, 10); p('#f5f5fa', 9, -12, 14, 12);
    return;
  }

  if (kind === 'subaru-gramophone') {
    const img = thForgeImg('subaru_gramophone');
    if (img) {
      const dx = Math.round(ox + (wPx - img.naturalWidth) / 2);
      const dy = Math.round(oy + 30 - img.naturalHeight);
      drawTheaterShadowEllipse(ctx, ox + wPx / 2, oy + 29, 28, 4, 0.34);
      ctx.drawImage(img, dx, dy);
      return;
    }
    p('#3b8a4e', 8, 14, 30, 15); p('#f5f8fc', 14, -6, 18, 18); p('#5e432c', 46, 14, 12, 15);
    return;
  }

  if (kind === 'bamboo-chest') {
    const img = thForgeImg('bamboo_chest');
    if (img) {
      const dx = Math.round(ox + (wPx - img.naturalWidth) / 2);
      const dy = Math.round(oy + 30 - img.naturalHeight);
      drawTheaterShadowEllipse(ctx, ox + 16, oy + 29, 14, 4, 0.34);
      ctx.drawImage(img, dx, dy);
      return;
    }
    p('#296e3b', 6, -13, 20, 28); p('#235e63', 4, 11, 24, 18); p('#f2cb57', 13, 16, 6, 6);
    return;
  }

  if (kind.startsWith('seats-')) {
    const isMag = kind === 'seats-magenta';
    const isYel = kind === 'seats-yellow';
    const hasPopcorn = kind === 'seats-teal-popcorn';
    const baseKey = isMag ? 'seat_magenta' : isYel ? 'seat_yellow' : 'seat_teal';
    const baseImg = thForgeImg(baseKey);
    const popImg = hasPopcorn ? thForgeImg('seat_teal_popcorn') : null;

    if (baseImg) {
      for (let i = 0; i < 3; i++) {
        // Put popcorn bucket on aisle seat (i=0, lx=11) so projector reels at lx=12..13 never hide it!
        const img = (hasPopcorn && i === 0 && popImg) ? popImg : baseImg;
        const cx = ox + i * 32 + 16;
        const dx = Math.round(cx - img.naturalWidth / 2);
        const dy = Math.round(oy + 30 - img.naturalHeight);
        drawTheaterShadowEllipse(ctx, cx, oy + 29, Math.round(img.naturalWidth * 0.44), 3, 0.34);
        ctx.drawImage(img, dx, dy);
      }
      return;
    }
    const cMid = isMag ? '#b8356f' : isYel ? '#c79e30' : '#2c8f80';
    for (let i = 0; i < 3; i++) p(cMid, i * 32 + 4, 4, 24, 22);
    return;
  }

  if (kind === 'duck-railing') {
    const img = thForgeImg('duck_railing');
    if (img) {
      const dx = Math.round(ox + (wPx - img.naturalWidth) / 2);
      const dy = Math.round(oy + 30 - img.naturalHeight);
      p('rgba(10, 8, 14, 0.34)', dx - ox + 2, 28, img.naturalWidth - 4, 4);
      ctx.drawImage(img, dx, dy);
      return;
    }
    p('#2c7873', 4, 15, 56, 12); p('#e6c98a', 3, 11, 58, 4); p('#f5f8fc', 13, -2, 14, 12);
    return;
  }

  if (kind === 'projector-booth') {
    const img = thForgeImg('projector_booth');
    if (img) {
      const dx = Math.round(ox + (wPx - img.naturalWidth) / 2);
      const dy = Math.round(oy + 32 - img.naturalHeight);
      drawTheaterShadowEllipse(ctx, ox + wPx / 2, oy + 31, 24, 4, 0.34);
      // Cool blue-white projector lens halo
      drawTheaterRadialGlow(ctx, ox + wPx / 2, dy + 16, 20, 'rgba(130, 220, 255, 0.28)', 'rgba(95, 195, 255, 0.10)');
      ctx.drawImage(img, dx, dy);
      return;
    }
    p('#2b3340', 7, 9, 50, 20); p('#66ccff', 27, -9, 10, 6);
  }
}

// =========================================================================
// 6. FULL GEN 2 HOLO CINEMAS FACILITY RENDERER (Non-Rectangular 17x13)
// =========================================================================
function drawGen2TheaterFacility(ctx, theater, doorsOpen = false) {
  const { x: tx, y: ty, w, h, shape, props, entrance } = theater;
  const cellAt = (lx, ly) => (lx < 0 || ly < 0 || lx >= w || ly >= h) ? '.' : shape[ly][lx];
  const isW = (lx, ly) => cellAt(lx, ly) === 'W';

  // PASS 1: Floors (16-bit Velvet Rosette Carpet & Grained Warm-Oak Stage Apron)
  for (let ly = 0; ly < h; ly++) {
    for (let lx = 0; lx < w; lx++) {
      const ch = cellAt(lx, ly);
      if (ch === 'I' || ch === 'D') drawTheaterFloorTile(ctx, tx + lx, ty + ly, lx, ly, theater);
    }
  }

  // PASS 2: Walkable Floor Overlays (Gold Stage Trim, LED Tiered Aisle Steps, Woven Entry Runner & Projector Beam)
  drawTheaterFloorOverlays(ctx, tx, ty);

  // PASS 3: 8-Direction Auto-Bitmask Walls (Standing-Seam Roof + Gold Coping + Fluted Wood / Burgundy Brick)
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

  // PASS 4: Interior Gold-Framed Shikishi Autograph Boards & Exterior Art-Deco Cinema Sconces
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
