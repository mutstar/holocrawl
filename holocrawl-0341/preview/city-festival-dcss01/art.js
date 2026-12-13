// Residual City 8-10F (Endless Festival / 끝나지 않는 축제) — DCSS 32x32 gpt-6.3-astra Full Sprite-Forge Renderer.
// Follows all permanent Residual City art standards:
// - Seamless 3-tile gpt-6.3-astra pure-1x shikkui plaster + terracotta brick walls (8-9F / 10F ruined) + 4px stone parapet roofs
// - Calm large-slab 32x32 / 64x32 warm weathered shrine-plaza flagstones (16 non-repeating low-contrast washes, zero noisy sub-tile grid)
// - 360-deg independent random-walker plaster wall cracks & stone floor cracks (Wear110 style) + FloorOvergrowth (stone, 9-10F)
// - Approved D-1 slim-arch aged cedar timber double doors (closed/open) as matched pure-1x gpt-6.3-astra PNGs
// - All 59 sprites (6 seamless wall tiles, 2 cedar doors, 2 Yaguras, 10 intact + 10 broken Hololive member stalls, 19 floor props, 10 wall fixtures) as pure-1x gpt-6.3-astra PNGs!

const CF_ASSET_BASE = (() => {
  const s = document.currentScript && document.currentScript.src;
  return s ? s.replace(/[^/]*$/, '') + 'assets/forge/' : 'assets/forge/';
})();
const CF_FORGE_ENABLED = new URLSearchParams(location.search).get('art') !== 'code';
const CF_FORGE_NAMES = [
  'yagura_intact', 'yagura_collapsed',
  'stall_matsuri', 'stall_subaru', 'stall_aki', 'stall_gura', 'stall_tsuzuri',
  'stall_lamy', 'stall_watame', 'stall_okayu', 'stall_polka', 'stall_miko',
  'stall_matsuri_broken', 'stall_subaru_broken', 'stall_aki_broken', 'stall_gura_broken', 'stall_tsuzuri_broken',
  'stall_lamy_broken', 'stall_watame_broken', 'stall_okayu_broken', 'stall_polka_broken', 'stall_miko_broken',
  'lantern_pole_red', 'lantern_pole_cream', 'lantern_pole_broken',
  'nobori_red', 'nobori_blue', 'nobori_gold', 'nobori_tattered',
  'mask_rack_intact', 'mask_rack_broken',
  'toro_lantern_lit', 'toro_lantern_unlit',
  'cart_intact', 'cart_broken',
  'taiko_drum_intact', 'taiko_drum_torn',
  'sakadaru_barrel',
  'festival_bench_intact', 'festival_bench_torn',
  'lantern_debris',
  'wall_garland_lit', 'wall_garland_broken',
  'wall_kohaku_intact', 'wall_kohaku_torn',
  'wall_lattice_lit', 'wall_lattice_broken',
  'wall_poster_intact', 'wall_poster_torn',
  'wall_eaves_lantern_lit', 'wall_eaves_lantern_unlit',
  'wall_face_8f_0', 'wall_face_8f_1', 'wall_face_8f_2',
  'wall_face_10f_0', 'wall_face_10f_1', 'wall_face_10f_2',
  'wall_vert_0', 'wall_vert_1', 'wall_vert_2',
  'door_festival_closed', 'door_festival_open',
];
const CF_FORGE_SPRITES = {};
const CF_ASSET_LISTENERS = [];

function isCityFestivalForgeReady(name) {
  if (!CF_FORGE_ENABLED) return false;
  const img = CF_FORGE_SPRITES[name];
  return Boolean(img && img.complete && img.naturalWidth > 0);
}
function allCityFestivalSpritesComplete() {
  if (!CF_FORGE_ENABLED) return true;
  for (const n of CF_FORGE_NAMES) {
    if (!CF_FORGE_SPRITES[n] || !CF_FORGE_SPRITES[n].complete) return false;
  }
  return true;
}
function checkCityFestivalAssets() {
  if (allCityFestivalSpritesComplete()) {
    for (const fn of CF_ASSET_LISTENERS.splice(0)) fn();
  }
}
if (CF_FORGE_ENABLED) {
  for (const n of CF_FORGE_NAMES) {
    const img = new Image();
    img.onload = img.onerror = checkCityFestivalAssets;
    img.src = `${CF_ASSET_BASE}${n}.png?v=2`;
    CF_FORGE_SPRITES[n] = img;
  }
}
function whenCityFestivalAssetsReady(fn) {
  if (allCityFestivalSpritesComplete()) fn();
  else CF_ASSET_LISTENERS.push(fn);
}

function festivalCoordHash(seedStr, salt, x, y) {
  let h = 2166136261;
  const s = `${seedStr}:${salt}`;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  h = Math.imul(h ^ x, 0x85ebca6b);
  h = Math.imul(h ^ y, 0xc2b2ae35);
  h ^= h >>> 16;
  h = Math.imul(h, 0x7feb352d);
  h ^= h >>> 15;
  h = Math.imul(h, 0x846ca68b);
  return (h ^ (h >>> 16)) >>> 0;
}

function festivalRng(seedStr) {
  let n = 2166136261;
  for (let i = 0; i < seedStr.length; i++) n = Math.imul(n ^ seedStr.charCodeAt(i), 16777619);
  return () => {
    n = (n + 0x6d2b79f5) | 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- 1. 22PX FADED FESTIVAL PLASTER & BRICK WALLS + 4PX STONE PARAPET ROOFS ----------

function festivalWallMix(a, b, c) {
  let h = (Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 2246822519)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function drawFestivalWallTile(p, left, top, level, seedHash, edges) {
  // 16-bit DCSS Weathered Edo-Shrine Shikkui Plaster, Grained Cedar Timber & Mottled Terracotta Brick Wall
  const { openN, openW, openE } = edges || {};
  const gx = left >> 5;
  const gy = top >> 5;
  const h = festivalWallMix(gx, gy, seedHash ^ (level * 89));
  const v = h & 3;
  const ruined = level >= 10 ? 1 : 0;

  p('#181512', left, top, 32, 32);

  if (openN) {
    p('#140f0c', left, top, 32, 1);
    p('#9c8a73', left, top + 1, 32, 1);
    p('#63554c', left, top + 2, 32, 1);
    p('#3d322b', left, top + 3, 32, 1);
    p('#140f0c', left, top + 4, 32, 1);
    for (let sx = 3; sx < 32; sx += 4) p('#2b231e', left + sx, top + 1, 1, 2);
  }
  if (openW) {
    p('#120f0d', left, top, 1, 6);
    p('#a89b87', left + 1, top, 1, 6);
    p('#7a6f5f', left + 2, top, 1, 6);
    p('#4c443a', left + 3, top, 1, 6);
  }
  if (openE) {
    p('#4c443a', left + 28, top, 1, 6);
    p('#6b6154', left + 29, top, 1, 6);
    p('#948877', left + 30, top, 1, 6);
    p('#120f0d', left + 31, top, 1, 6);
  }

  // FULL SPRITE-FORGE MODE: seamless 3-tile gpt-6.3-astra pure-1x shikkui plaster & terracotta brick wall (rows 6-31)!
  const wallKey = (level >= 10 ? 'wall_face_10f_' : 'wall_face_8f_') + (((gx % 3) + 3) % 3);
  if (CF_FORGE_ENABLED && p && p.ctx && isCityFestivalForgeReady(wallKey)) {
    const wimg = CF_FORGE_SPRITES[wallKey];
    p.ctx.imageSmoothingEnabled = false;
    p.ctx.drawImage(wimg, left, top + 6);
    if (openW) {
      p('#140f0c', left, top + 6, 1, 26);
      p('#baa990', left + 1, top + 7, 1, 23);
    }
    if (openE) {
      p('#261d17', left + 30, top + 7, 1, 23);
      p('#140f0c', left + 31, top + 6, 1, 26);
    }
    return;
  }

  // Carved Shrine Sandstone & Cedar Rafter Eaves Coping Lip (rows 6-9)
  p('#14100d', left, top + 6, 32, 1);
  p('#baa990', left, top + 7, 32, 1);
  p('#857661', left, top + 8, 32, 1);
  for (let cx = 0; cx < 32; cx += 8) {
    p('#cab99f', left + cx + 1, top + 7, 6, 1);
    p('#4f4437', left + cx, top + 7, 1, 2);
  }
  // Tiny carved cedar rafter-end brackets under stone eaves
  for (let rx = 2; rx < 31; rx += 4) {
    p('#523d2d', left + rx, top + 8, 2, 1);
    p('#6b513d', left + rx, top + 8, 1, 1);
  }
  p('#261d17', left, top + 9, 32, 1);

  // Upper Weathered Lime-Ochre Shikkui Plaster Face (rows 10-22)
  const plasterBase = ruined
    ? ['#847762', '#7d705c', '#8a7c67', '#786b58']
    : ['#968770', '#8f806a', '#9d8d75', '#8a7b66'];
  const plasterHi = ruined ? '#998b74' : '#ae9e85';
  const plasterLo = ruined ? '#695e4d' : '#7a6d5a';
  p(plasterBase[v], left, top + 10, 32, 13);

  // Horizontal upper aged-cedar nageshi tie-beam & eaves cast shadow (rows 10-11)
  p('#594331', left, top + 10, 32, 1);
  p('#785c45', left + 2, top + 10, 28, 1);
  p(plasterLo, left, top + 11, 32, 1);
  p(plasterHi, left + 2, top + 12, 28, 1);

  // Broad hand-troweled weathered stucco patches + subtle aged plaster grain (zero flat digital slab!)
  const patchX = 4 + (h % 14);
  const patchW = 8 + ((h >> 4) % 7);
  p(plasterHi, left + patchX, top + 13 + ((h >> 7) & 3), Math.min(patchW, 29 - patchX), 3);
  const darkX = 3 + ((h >> 9) % 16);
  p(plasterLo, left + darkX, top + 16 + ((h >> 12) & 3), Math.min(9, 29 - darkX), 3);
  // Subtle damp aging gradient just above stone water-table ledge
  p(plasterLo, left + 2, top + 21, 28, 2);
  for (let si = 0; si < (ruined ? 5 : 3); si++) {
    const sh = festivalWallMix(gx * 7 + si, gy * 7 + v, seedHash ^ 419);
    const sx = 3 + (sh % 25);
    const sy = 12 + ((sh >> 5) % 9);
    p((sh & 1) ? plasterLo : plasterHi, left + sx, top + sy, 2, 1);
    if (ruined && (sh & 3) === 0) p('#524638', left + sx, top + sy + 1, 1, 1);
  }

  // Grained Traditional Vertical Aged-Cedar Timber Posts flanking each bay (x=0..2, x=30..31)
  p('#3b2b1e', left, top + 10, 1, 13);
  p('#634b38', left + 1, top + 10, 1, 13);
  p('#7d6149', left + 1, top + 11, 1, 11);
  p('#423123', left + 2, top + 10, 1, 13);
  p('#4f3b2b', left + 30, top + 10, 1, 13);
  p('#33251a', left + 31, top + 10, 1, 13);
  // Subtle wood-grain ticks & iron nail-cap pegs on cedar posts
  p('#261b13', left + 1, top + 12, 1, 1);
  p('#261b13', left + 1, top + 20, 1, 1);

  // Carved Stone Water-Table Ledge separating plaster from brick dado (rows 23-24)
  p('#33251c', left, top + 23, 32, 1);
  p(ruined ? '#8f816d' : '#a3937b', left, top + 24, 32, 1);
  for (let lx = 8; lx < 32; lx += 16) p('#574b3e', left + lx, top + 24, 1, 1);

  // Mottled 16-Bit Weathered Terracotta Brick Dado (rows 25-31)
  const bricks = ruined
    ? ['#6c3f32', '#61372c', '#734436', '#593228']
    : ['#7d493a', '#704032', '#864f3f', '#66392c'];
  const brickHi = ruined ? '#855343' : '#9c6350';
  const brickLo = ruined ? '#45251d' : '#4f2b21';
  const mortar = '#2d1a14';

  p(mortar, left, top + 25, 32, 6);
  // Course 1 bricks (rows 25-27)
  for (let bx = 0; bx < 32; bx += 8) {
    const bi = bx >> 3;
    const bh = festivalWallMix(gx * 4 + bi, gy * 2, seedHash ^ 521);
    const bv = (bi + v + (bh & 1)) & 3;
    p(bricks[bv], left + bx + 1, top + 25, 7, 2);
    p(brickHi, left + bx + 1, top + 25, 6, 1);
    p(brickLo, left + bx + 1, top + 26, 7, 1);
    if ((bh & 3) === 0) p(brickHi, left + bx + 2 + (bh % 4), top + 26, 1, 1);
    if ((bh & 3) === 2) p(brickLo, left + bx + 2 + ((bh >> 2) % 4), top + 25, 1, 1);
  }
  p(mortar, left, top + 27, 32, 1);
  // Course 2 staggered bricks (rows 28-30, offset by 4px)
  for (let bi = -1; bi < 4; bi++) {
    const bx0 = bi * 8 + 4;
    const xStart = Math.max(0, bx0 + 1);
    const xEnd = Math.min(32, bx0 + 8);
    if (xEnd <= xStart) continue;
    const bw = xEnd - xStart;
    const bh = festivalWallMix(gx * 4 + bi, gy * 2 + 1, seedHash ^ 631);
    const bv = (bi + v + 2 + (bh & 1)) & 3;
    p(bricks[bv], left + xStart, top + 28, bw, 3);
    p(brickHi, left + xStart, top + 28, Math.max(1, bw - 1), 1);
    p(brickLo, left + xStart, top + 30, bw, 1);
    if (bw > 3 && (bh & 3) === 1) p(brickLo, left + xStart + 1 + (bh % (bw - 2)), top + 29, 2, 1);
  }
  p('#140f0c', left, top + 31, 32, 1);

  if (openW) {
    p('#140f0c', left, top + 6, 1, 26);
    p('#baa990', left + 1, top + 7, 1, 23);
  }
  if (openE) {
    p('#261d17', left + 30, top + 7, 1, 23);
    p('#140f0c', left + 31, top + 6, 1, 26);
  }
}

function drawFestivalWallRoof(p, left, top, openN, openW, openE, diagNW, diagNE, capSouth) {
  const nearEdge = openN || openW || openE || capSouth || diagNW || diagNE;
  if (!nearEdge) return;

  // FULL SPRITE-FORGE MODE: zone-authentic 6.3 seamless Japanese kawara-tiled festival vertical wall!
  const gy = top >> 5;
  const vKey = 'wall_vert_' + (((gy % 3) + 3) % 3);
  if (CF_FORGE_ENABLED && p && p.ctx && isCityFestivalForgeReady(vKey)) {
    const vimg = CF_FORGE_SPRITES[vKey];
    p.ctx.imageSmoothingEnabled = false;
    if ((openW && openE) || capSouth) {
      p.ctx.drawImage(vimg, left, top);
    } else {
      if (openW) {
        p.ctx.drawImage(vimg, 0, 0, 10, 32, left, top, 10, 32);
        p('#140f0c', left + 10, top + (openN ? 4 : 0), 1, 32 - (openN ? 4 : 0));
      }
      if (openE) {
        p.ctx.drawImage(vimg, 22, 0, 10, 32, left + 22, top, 10, 32);
        p('#140f0c', left + 21, top + (openN ? 4 : 0), 1, 32 - (openN ? 4 : 0));
      }
    }
    if (openN) {
      p('#140f0c', left, top, 32, 1);
      p('#9c8a73', left, top + 1, 32, 1);
      p('#63554c', left, top + 2, 32, 1);
      p('#3d322b', left, top + 3, 32, 1);
      p('#140f0c', left, top + 4, 32, 1);
      for (let sx = 3; sx < 32; sx += 4) p('#2b231e', left + sx, top + 1, 1, 2);
    }
    if (capSouth) {
      p('#140f0c', left, top + 27, 32, 1);
      p('#8f7d68', left, top + 28, 32, 1);
      p('#5c4e45', left, top + 29, 32, 1);
      p('#382e28', left, top + 30, 32, 1);
      p('#140f0c', left, top + 31, 32, 1);
      for (let sx = 3; sx < 32; sx += 4) p('#261e1a', left + sx, top + 28, 1, 2);
    }
    if (!openN && !openW && diagNW) {
      p('#3d322b', left, top, 5, 5);
      p('#9c8a73', left + 1, top + 1, 3, 3);
      p('#140f0c', left, top, 1, 1);
    }
    if (!openN && !openE && diagNE) {
      p('#382e28', left + 27, top, 5, 5);
      p('#8f7d68', left + 28, top + 1, 3, 3);
      p('#140f0c', left + 31, top, 1, 1);
    }
    return;
  }

  // Narrow 1-tile stone roof pillars & D-1 vertical door caps get warm carved stone-slab roof joints
  if ((openW && openE) || capSouth) {
    p('#24201b', left, top, 32, 32);
    p('#2e2923', left + 4, top + 4, 24, 24);
    p('#1e1b17', left + 5, top + 5, 22, 22);
    p('#29241e', left + 6, top + 6, 20, 20);
    p('#362f27', left + 6, top + 15, 20, 1);
    p('#362f27', left + 15, top + 6, 1, 20);
  }

  if (openN) {
    p('#120f0d', left, top, 32, 1);
    p('#a89b87', left, top + 1, 32, 1);
    p('#7a6f5f', left, top + 2, 32, 1);
    p('#4e463b', left, top + 3, 32, 1);
    p('#120f0d', left, top + 4, 32, 1);
    for (let sx = 7; sx < 32; sx += 8) p('#3b342c', left + sx, top + 1, 1, 2);
  }
  if (capSouth) {
    // Approved D-1 4px segmented horizontal stone parapet cap directly above vertical timber door!
    p('#120f0d', left, top + 27, 32, 1);
    p('#948877', left, top + 28, 32, 1);
    p('#695f52', left, top + 29, 32, 1);
    p('#3b342c', left, top + 30, 32, 1);
    p('#120f0d', left, top + 31, 32, 1);
    for (let sx = 7; sx < 32; sx += 8) p('#332c25', left + sx, top + 28, 1, 2);
  }
  if (openW) {
    p('#120f0d', left, top, 1, 32);
    p('#a89b87', left + 1, top, 1, 32);
    p('#7a6f5f', left + 2, top, 1, 32);
    p('#4e463b', left + 3, top, 1, 32);
    p('#120f0d', left + 4, top + (openN ? 4 : 0), 1, 32 - (openN ? 4 : 0) - (capSouth ? 4 : 0));
    for (let sy = 7; sy < 32; sy += 8) p('#3b342c', left + 1, top + sy, 2, 1);
  }
  if (openE) {
    p('#120f0d', left + 27, top + (openN ? 4 : 0), 1, 32 - (openN ? 4 : 0) - (capSouth ? 4 : 0));
    p('#463f35', left + 28, top, 1, 32);
    p('#6b6154', left + 29, top, 1, 32);
    p('#948877', left + 30, top, 1, 32);
    p('#120f0d', left + 31, top, 1, 32);
    for (let sy = 7; sy < 32; sy += 8) p('#332c25', left + 29, top + sy, 2, 1);
  }
  if (!openN && !openW && diagNW) {
    p('#4e463b', left, top, 4, 4);
    p('#a89b87', left + 1, top + 1, 2, 2);
    p('#120f0d', left, top, 1, 1);
  }
  if (!openN && !openE && diagNE) {
    p('#463f35', left + 28, top, 4, 4);
    p('#948877', left + 29, top + 1, 2, 2);
    p('#120f0d', left + 31, top, 1, 1);
  }
}

// ---------- 2. CALM LARGE-SLAB 32x32 / 64x32 FESTIVAL FLAGSTONE FLOOR (16 non-repeating broad washes) ----------

let _festivalFloorVariants = null;
function getFestivalFloorVariants() {
  if (_festivalFloorVariants) return _festivalFloorVariants;
  const surfaces = [];
  for (let b = 0; b < 4; b++) {
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 32;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const p = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

    // Calm warm weathered shrine-plaza limestone base (zero busy 16px checkerboard, zero bright confetti!)
    const base = b === 0 ? '#49423a' : b === 1 ? '#4b443c' : b === 2 ? '#474038' : '#4a433b';
    p(base, 0, 0, 32, 32);

    // Broad low-contrast natural weathered stone washes (2-3 tonal steps from base)
    if (b === 0) {
      p('#433d35', 3, 4, 15, 11);
      p('#4f483f', 14, 16, 14, 12);
      p('#423c34', 5, 22, 9, 6);
    } else if (b === 1) {
      p('#514a41', 4, 3, 18, 9);
      p('#443e36', 12, 14, 16, 13);
      p('#4f483f', 3, 21, 11, 7);
    } else if (b === 2) {
      p('#4e473e', 11, 5, 17, 12);
      p('#413b33', 3, 14, 14, 13);
      p('#4c453c', 18, 22, 10, 6);
    } else {
      p('#433c35', 14, 3, 14, 14);
      p('#504940', 4, 12, 16, 14);
      p('#423b34', 15, 21, 12, 7);
    }
    surfaces.push(c);
  }

  const variants = [];
  for (let b = 0; b < 4; b++) {
    for (let rot = 0; rot < 4; rot++) {
      const c = document.createElement('canvas');
      c.width = 32;
      c.height = 32;
      const ctx = c.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.save();
      ctx.translate(16, 16);
      ctx.rotate((rot * Math.PI) / 2);
      ctx.drawImage(surfaces[b], -16, -16);
      ctx.restore();

      const p = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
      if ((b + rot) % 5 === 0) p('#3e3830', 26, 26, 4, 4);
      else if ((b + rot) % 7 === 0) p('#534b42', 3, 3, 6, 4);
      variants.push(c);
    }
  }
  _festivalFloorVariants = variants;
  return variants;
}

function drawFestivalFloorTile(pOrCtx, left, top, x, y, level, isPlaza, seedStr) {
  const seed = seedStr || 'festival';
  const idx = festivalCoordHash(seed, 'stone16', x, y) % 16;
  const tiles = getFestivalFloorVariants();

  // Calm large weathered temple-plaza flagstones (32x32 & merged 64x32 slabs — ZERO dizzy mini-grid!)
  const rowShift = (y & 1);
  const pairIndex = Math.floor((x + rowShift) / 2);
  const isRightHalfOfPair = ((x + rowShift) & 1) === 1;
  const mergeWithLeft = isRightHalfOfPair && (festivalCoordHash(seed, 'wide64', pairIndex, y) % 100) < 48;
  const subtleTint = festivalCoordHash(seed, 'slabTone', mergeWithLeft ? x - 1 : x, y) % 5;

  function paintSlabOnto(ctx) {
    ctx.drawImage(tiles[idx], left, top);
    if (subtleTint === 0) {
      ctx.fillStyle = 'rgba(22, 18, 14, 0.09)';
      ctx.fillRect(left, top, 32, 32);
    } else if (subtleTint === 1) {
      ctx.fillStyle = 'rgba(218, 198, 164, 0.05)';
      ctx.fillRect(left, top, 32, 32);
    }
    if (isPlaza) {
      ctx.fillStyle = 'rgba(222, 194, 146, 0.07)';
      ctx.fillRect(left, top, 32, 32);
    }
    // Calm weathered stone mortar seam & unified top-left bevel applied AFTER rotation
    ctx.fillStyle = '#332d27';
    ctx.fillRect(left, top, 32, 1);
    ctx.fillStyle = '#5a5248';
    ctx.fillRect(left + (mergeWithLeft ? 0 : 1), top + 1, mergeWithLeft ? 32 : 31, 1);
    if (!mergeWithLeft) {
      ctx.fillStyle = '#332d27';
      ctx.fillRect(left, top, 1, 32);
      ctx.fillStyle = 'rgba(214, 196, 168, 0.07)';
      ctx.fillRect(left + 1, top + 2, 1, 29);
    }
  }

  if (pOrCtx && typeof pOrCtx.drawImage === 'function') {
    paintSlabOnto(pOrCtx);
    return;
  }
  if (pOrCtx && pOrCtx.ctx && typeof pOrCtx.ctx.drawImage === 'function') {
    paintSlabOnto(pOrCtx.ctx);
    return;
  }
  const tmp = document.createElement('canvas');
  tmp.width = 32;
  tmp.height = 32;
  const tctx = tmp.getContext('2d');
  tctx.imageSmoothingEnabled = false;
  tctx.drawImage(tiles[idx], 0, 0);
  tctx.fillStyle = '#332d27';
  tctx.fillRect(0, 0, 32, 1);
  tctx.fillStyle = '#5a5248';
  tctx.fillRect(mergeWithLeft ? 0 : 1, 1, mergeWithLeft ? 32 : 31, 1);
  if (!mergeWithLeft) {
    tctx.fillStyle = '#332d27';
    tctx.fillRect(0, 0, 1, 32);
  }
  const data = tctx.getImageData(0, 0, 32, 32).data;
  for (let py = 0; py < 32; py++) {
    for (let px = 0; px < 32; px++) {
      const i = (py * 32 + px) * 4;
      pOrCtx(`rgb(${data[i]},${data[i + 1]},${data[i + 2]})`, left + px, top + py, 1, 1);
    }
  }
}

// ---------- 3. INDEPENDENT 360-DEG RANDOM-WALKER WALL & FLOOR WEAR + FLOOR OVERGROWTH ----------

function drawFestivalWallWear(ctx, map, level, isSolidFor) {
  const age = Math.max(0, Math.min(2, level - 8)); // 0=8F, 1=9F, 2=10F
  const { w, h, cells } = map;
  const W = w * 32;
  const H = h * 32;
  const seed = map.seed || 'festival';

  const frontMask = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (cells[y * w + x] === StreetGen.WALL && !isSolidFor(x, y, x, y + 1)) {
        frontMask[y * w + x] = 1;
      }
    }
  }

  function putWallPx(px, py, col, allowCoping) {
    const ix = Math.round(px);
    const iy = Math.round(py);
    if (ix < 0 || iy < 0 || ix >= W || iy >= H) return;
    const tx = ix >> 5;
    const ty = iy >> 5;
    if (!frontMask[ty * w + tx]) return;
    const ly = iy & 31;
    const lx = ix & 31;
    if (allowCoping) {
      if (ly < 7 || ly > 9 || lx <= 1 || lx >= 30) return;
    } else {
      if (ly < 10 || ly > 30) return;
    }
    ctx.fillStyle = col;
    ctx.fillRect(ix, iy, 1, 1);
  }

  function drawSeg(a, b, ink, edge, wide) {
    let x = Math.round(a[0]);
    let y = Math.round(a[1]);
    const ex = Math.round(b[0]);
    const ey = Math.round(b[1]);
    const dx = Math.abs(ex - x);
    const sx = x < ex ? 1 : -1;
    const dy = -Math.abs(ey - y);
    const sy = y < ey ? 1 : -1;
    let err = dx + dy;
    const nrm = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]) ? [0, 1] : [1, 0];
    for (;;) {
      if (edge) putWallPx(x + nrm[0], y + nrm[1], edge, false);
      putWallPx(x, y, ink, false);
      if (wide) putWallPx(x - nrm[0], y - nrm[1], ink, false);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }

  const density = [0.28, 0.56, 0.86][age];
  const growth = [0.46, 0.76, 1.0][age];

  for (let ty = 0; ty < h; ty++) {
    for (let tx = 0; tx < w; tx++) {
      if (!frontMask[ty * w + tx]) continue;
      const rng = festivalRng(`${seed}:fest-wall-wear:${tx},${ty}`);
      if (rng() > density) continue;

      const roll = rng();
      const kind = roll < 0.30 ? 'hairline' : roll < 0.62 ? 'wandering' : roll < 0.88 ? 'branching' : 'split';
      let pt = [tx * 32 + 3 + rng() * 26, ty * 32 + 11 + rng() * 14];
      let angle = rng() * Math.PI * 2;
      const segCount = (kind === 'hairline' ? 3 : kind === 'split' ? 7 : 5) + Math.floor(rng() * 4);
      const scale = 0.72 + rng() * 0.85;
      const points = [pt];
      const heads = [];
      const shade = Math.floor(rng() * 10);
      const ink = `rgb(${44 + shade},${34 + shade},${28 + shade})`;
      const edge = (kind === 'hairline' && rng() < 0.5) ? null : `rgb(${168 + shade},${154 + shade},${132 + shade})`;

      for (let j = 0; j < segCount; j++) {
        const step = (kind === 'hairline' ? 1.5 + rng() * 2.4 : 2.0 + rng() * 4.2) * scale;
        angle += (rng() - 0.5) * (kind === 'split' ? 0.75 : kind === 'wandering' ? 1.85 : 1.35);
        heads.push(angle);
        pt = [pt[0] + Math.cos(angle) * step, pt[1] + Math.sin(angle) * step];
        points.push(pt);
      }

      const branches = [];
      const bCount = kind === 'branching' ? 1 + Math.floor(rng() * 3) : (kind === 'wandering' && rng() < 0.35 ? 1 : 0);
      for (let k = 0; k < bCount; k++) {
        const at = 1 + Math.floor(rng() * Math.max(1, segCount - 2));
        const hand = rng() < 0.5 ? -1 : 1;
        let q = points[at];
        let ba = heads[at - 1] + hand * (0.55 + rng() * 1.5);
        const bPts = [q];
        for (let j = 0; j < 2 + Math.floor(rng() * 3); j++) {
          ba += (rng() - 0.5) * 1.1;
          q = [q[0] + Math.cos(ba) * (1.5 + rng() * 3.0) * scale, q[1] + Math.sin(ba) * (1.5 + rng() * 3.0) * scale];
          bPts.push(q);
        }
        branches.push({ at, points: bPts });
      }

      const steps = Math.max(2, Math.ceil(segCount * growth));
      for (let j = 1; j <= steps && j < points.length; j++) {
        drawSeg(points[j - 1], points[j], ink, edge, age === 2 && kind === 'split' && j > 1 && j < steps);
      }
      if (age >= 1) {
        for (const br of branches) {
          if (br.at >= steps) continue;
          const bn = Math.max(1, Math.ceil((br.points.length - 1) * growth));
          for (let j = 1; j <= bn && j < br.points.length; j++) {
            drawSeg(br.points[j - 1], br.points[j], ink, age >= 2 ? edge : null, false);
          }
        }
      }

      // Peeled plaster blotches exposing dark timber/clay lath underneath (especially 9-10F!)
      if (age >= 1 && rng() < (age === 1 ? 0.22 : 0.48)) {
        const px = tx * 32 + 4 + Math.floor(rng() * 18);
        const py = ty * 32 + 12 + Math.floor(rng() * 8);
        const pw = 4 + Math.floor(rng() * 7);
        const ph = 3 + Math.floor(rng() * 4);
        for (let dy = 0; dy < ph; dy++) {
          for (let dx = 0; dx < pw; dx++) {
            if ((dx === 0 || dx === pw - 1) && (dy === 0 || dy === ph - 1)) continue;
            putWallPx(px + dx, py + dy, dy % 2 === 0 ? '#5c4938' : '#4a392c', false);
          }
        }
        putWallPx(px + 1, py - 1, '#b5a58d', false);
      }

      // Coping chips & mossy damp brick plinth patches on 9-10F
      if (age >= 1 && rng() < (age === 1 ? 0.16 : 0.36)) {
        const cx = tx * 32 + 4 + Math.floor(rng() * 24);
        putWallPx(cx, ty * 32 + 7 + Math.floor(rng() * 2), '#453a2e', true);
        putWallPx(cx + 1, ty * 32 + 7 + Math.floor(rng() * 2), '#635443', true);
      }
      if (age >= 1 && rng() < (age === 1 ? 0.2 : 0.48)) {
        const mx = tx * 32 + 3 + Math.floor(rng() * 20);
        const mw = 4 + Math.floor(rng() * 9);
        for (let dx = 0; dx < mw; dx++) {
          if (rng() < 0.72) putWallPx(mx + dx, ty * 32 + 29, '#3a4a36', false);
          if (age === 2 && rng() < 0.55) putWallPx(mx + dx, ty * 32 + 28, '#536e46', false);
          if (age === 2 && rng() < 0.35) putWallPx(mx + dx, ty * 32 + 27, '#75915b', false);
        }
      }
    }
  }
}

function drawFestivalFloorWear(ctx, map, level, doors) {
  const age = Math.max(0, Math.min(2, level - 8));
  const { w, h, cells } = map;
  const W = w * 32;
  const H = h * 32;
  const seed = map.seed || 'festival';
  const doorSet = new Set(doors.map(d => d.y * w + d.x));

  function isWearFloor(tx, ty) {
    if (tx < 0 || ty < 0 || tx >= w || ty >= h) return false;
    const k = ty * w + tx;
    return cells[k] !== StreetGen.WALL && !doorSet.has(k);
  }
  function putFloorPx(px, py, col) {
    const ix = Math.round(px);
    const iy = Math.round(py);
    if (ix < 0 || iy < 0 || ix >= W || iy >= H) return;
    if (!isWearFloor(ix >> 5, iy >> 5)) return;
    ctx.fillStyle = col;
    ctx.fillRect(ix, iy, 1, 1);
  }
  function drawSeg(a, b, ink, hi) {
    let x = Math.round(a[0]);
    let y = Math.round(a[1]);
    const ex = Math.round(b[0]);
    const ey = Math.round(b[1]);
    const dx = Math.abs(ex - x);
    const sx = x < ex ? 1 : -1;
    const dy = -Math.abs(ey - y);
    const sy = y < ey ? 1 : -1;
    let err = dx + dy;
    const nrm = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]) ? [0, 1] : [1, 0];
    for (;;) {
      if (hi) putFloorPx(x + nrm[0], y + nrm[1], hi);
      putFloorPx(x, y, ink);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }

  // Independent 360-deg stone flagstone fractures (never repeating the same crack!)
  const density = [0.09, 0.24, 0.42][age];
  for (let gy = 0; gy < H; gy += 48) {
    for (let gx = 0; gx < W; gx += 48) {
      const rng = festivalRng(`${seed}:fest-floor-crack:${gx},${gy}`);
      if (rng() > density) continue;

      const roll = rng();
      const kind = roll < 0.34 ? 'hairline' : roll < 0.64 ? 'bent' : roll < 0.86 ? 'fork' : 'chip';
      let pt = [gx + 6 + rng() * 36, gy + 6 + rng() * 36];
      if (!isWearFloor(Math.floor(pt[0] / 32), Math.floor(pt[1] / 32))) continue;

      const shade = Math.floor(rng() * 8);
      const ink = `rgb(${36 + shade},${32 + shade},${27 + shade})`;
      const hi = rng() < 0.6 ? `rgb(${98 + shade},${90 + shade},${78 + shade})` : null;

      if (kind === 'chip') {
        const cw = 3 + Math.floor(rng() * 4);
        const ch = 2 + Math.floor(rng() * 3);
        const fx = rng() < 0.5 ? 1 : -1;
        const fy = rng() < 0.5 ? 1 : -1;
        for (let dy = 0; dy < ch; dy++) {
          for (let dx = 0; dx < cw - dy; dx++) putFloorPx(pt[0] + dx * fx, pt[1] + dy * fy, ink);
        }
        if (hi) putFloorPx(pt[0] - fx, pt[1], hi);
        continue;
      }

      let angle = rng() * Math.PI * 2;
      const segs = (kind === 'hairline' ? 2 : 4) + Math.floor(rng() * 3);
      const pts = [pt];
      const heads = [];
      for (let j = 0; j < segs; j++) {
        angle += (rng() - 0.5) * (kind === 'bent' ? 1.8 : 1.1);
        heads.push(angle);
        const step = kind === 'hairline' ? 2.2 + rng() * 3.0 : 2.8 + rng() * 4.8;
        pt = [pt[0] + Math.cos(angle) * step, pt[1] + Math.sin(angle) * step];
        pts.push(pt);
      }
      for (let j = 1; j < pts.length; j++) drawSeg(pts[j - 1], pts[j], ink, hi);
      if (kind === 'fork' && pts.length > 2) {
        const at = 1 + Math.floor(rng() * (pts.length - 2));
        const hand = rng() < 0.5 ? -1 : 1;
        let q = pts[at];
        let ba = heads[at - 1] + hand * (0.65 + rng() * 1.1);
        for (let j = 0; j < 2 + Math.floor(rng() * 2); j++) {
          const nq = [q[0] + Math.cos(ba) * (2.5 + rng() * 3.0), q[1] + Math.sin(ba) * (2.5 + rng() * 3.0)];
          drawSeg(q, nq, ink, null);
          q = nq;
          ba += (rng() - 0.5) * 0.9;
        }
      }
    }
  }

  // Non-repeating FloorOvergrowth stone sprouts (sparse on 9F, rich ruined shrine-festival overgrowth on 10F!)
  if (age >= 1 && typeof FloorOvergrowth !== 'undefined' && typeof FloorOvergrowth.draw === 'function') {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (!isWearFloor(x, y)) continue;
        if (age === 1 && (festivalCoordHash(seed, 'f9-sparse', x, y) & 1) === 1) continue;
        FloorOvergrowth.draw(ctx, 'stone', `${seed}:fest-f${level}`, x, y);
      }
    }
  }
}

// ---------- 4. APPROVED D-1 AGED FESTIVAL TIMBER ARCHED DOUBLE DOORS (28x32px IDENTICAL HORIZONTAL & VERTICAL) ----------

const FEST_DOOR_ARCH_TOP = col =>
  Math.round(10 * (1 - Math.sqrt(Math.max(0, 1 - Math.pow((col - 13.5) / 13.5, 2)))));
const FEST_DOOR_OPENING_TOP = col => FEST_DOOR_ARCH_TOP(col) + 3;
const _festDoorCache = new Map();

function getFestivalDoorSprite(open) {
  const key = open ? 'open' : 'closed';
  if (_festDoorCache.has(key)) return _festDoorCache.get(key);
  const c = document.createElement('canvas');
  c.width = 28;
  c.height = 32;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const paint = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

  // 28x32 DCSS Aged Cedar-Wood Festival Arched Double Door with Iron Studs & Brass Handles!
  for (let col = 0; col < 28; col++) {
    const t = FEST_DOOR_ARCH_TOP(col);
    const op = FEST_DOOR_OPENING_TOP(col);
    const edge = Math.min(col, 27 - col);
    paint('#120c09', col, t, 1, 1);
    if (edge === 0) {
      paint('#120c09', col, t, 1, 32 - t);
      continue;
    }
    // Weathered carved cedar arch frame
    paint(col < 14 ? '#ba9568' : '#8a6845', col, t + 1, 1, 1);
    paint(col < 14 ? '#785435' : '#523722', col, t + 2, 1, Math.max(1, op - t - 2));
    if (edge <= 2) {
      paint(col < 14 ? (edge === 1 ? '#997149' : '#5e3f27') : (edge === 1 ? '#614129' : '#3d2818'), col, op, 1, 32 - op);
    }
  }
  // Wrought-iron arch rivets & timber hinge bands
  for (const rx of [3, 8, 19, 24]) paint('#e3c898', rx, FEST_DOOR_ARCH_TOP(rx) + 1, 1, 1);
  for (const ry of [14, 25]) {
    paint('#3a332d', 1, ry, 2, 2);
    paint('#c9ad82', 1, ry, 1, 1);
    paint('#3a332d', 25, ry, 2, 2);
    paint('#a38a64', 26, ry, 1, 1);
  }

  ctx.save();
  ctx.beginPath();
  for (let col = 3; col <= 24; col++) {
    const y = FEST_DOOR_OPENING_TOP(col);
    ctx.rect(col, y, 1, 32 - y);
  }
  ctx.clip();

  if (!open) {
    // Rich vertical timber planks with multi-tone wood grain & iron crossbars
    paint('#5c3b24', 3, 0, 22, 32);
    paint('#734d30', 3, 3, 10, 28);
    paint('#4d301d', 15, 3, 10, 28);
    // Plank vertical grooves
    for (const px of [6, 10, 18, 22]) {
      paint('#362013', px, 4, 1, 27);
      paint('#8c613e', px + 1, 5, 1, 25);
    }
    // Crisp 2px center meeting seam
    paint('#170e09', 13, 2, 2, 29);
    // Upper & lower dark wrought-iron cross straps with brass rivets
    for (const sy of [11, 23]) {
      paint('#211a16', 3, sy, 22, 3);
      paint('#5c524a', 4, sy, 9, 1);
      paint('#453d37', 15, sy, 9, 1);
      for (const sx of [5, 10, 17, 22]) paint('#d9b673', sx, sy + 1, 1, 1);
    }
    // Traditional golden-brass drop-ring handles!
    paint('#170e09', 10, 16, 3, 5);
    paint('#e8be66', 11, 17, 1, 3);
    paint('#fff0b3', 11, 17, 1, 1);
    paint('#170e09', 15, 16, 3, 5);
    paint('#d4a650', 16, 17, 1, 3);
    paint('#ffe699', 16, 17, 1, 1);
    // Grounded bottom edge (closed state only)
    paint('#17110e', 3, 31, 22, 1);
  } else {
    // Folded open aged timber leaves tucked inside jambs!
    paint('#170e09', 3, 3, 4, 29);
    paint('#6e482c', 3, 4, 3, 27);
    paint('#9e724a', 3, 4, 1, 26);
    paint('#332b26', 4, 11, 2, 2);
    paint('#332b26', 4, 23, 2, 2);
    paint('#e8be66', 5, 17, 1, 3);

    paint('#170e09', 21, 3, 4, 29);
    paint('#593922', 22, 4, 3, 27);
    paint('#875e3b', 24, 4, 1, 26);
    paint('#332b26', 22, 11, 2, 2);
    paint('#332b26', 22, 23, 2, 2);
    paint('#d4a650', 22, 17, 1, 3);
  }
  ctx.restore();

  _festDoorCache.set(key, c);
  return c;
}

function drawFestivalDoorCore(ctx, x, y, open) {
  const key = open ? 'door_festival_open' : 'door_festival_closed';
  if (CF_FORGE_ENABLED && isCityFestivalForgeReady(key)) {
    const img = CF_FORGE_SPRITES[key];
    ctx.imageSmoothingEnabled = false;
    const dx = Math.floor((32 - img.naturalWidth) / 2);
    const dy = 32 - img.naturalHeight;
    ctx.drawImage(img, x + dx, y + dy);
    return;
  }
  const sp = getFestivalDoorSprite(open);
  ctx.drawImage(sp, x + 2, y);
}

const _festDoorSilCache = new WeakMap();
function getFestivalDoorSilhouette(img) {
  if (_festDoorSilCache.has(img)) return _festDoorSilCache.get(img);
  const w = img.naturalWidth, h = img.naturalHeight;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, w, h).data;
  const topY = new Int16Array(w);
  for (let x = 0; x < w; x++) {
    let ty = h;
    for (let y = 0; y < h; y++) {
      if (d[(y * w + x) * 4 + 3] > 128) { ty = y; break; }
    }
    topY[x] = ty;
  }
  const res = { w, h, topY };
  _festDoorSilCache.set(img, res);
  return res;
}

function drawFittedFestivalDoor(ctx, baseCanvas, door, open) {
  const x = door.x * 32;
  const y = door.y * 32;
  const dir = door.dir || 'horizontal';
  const doorKey = open ? 'door_festival_open' : 'door_festival_closed';
  const useForgeDoor = CF_FORGE_ENABLED && isCityFestivalForgeReady(doorKey);
  ctx.save();
  ctx.imageSmoothingEnabled = false;

  if (useForgeDoor) {
    const img = CF_FORGE_SPRITES[doorKey];
    const sil = getFestivalDoorSilhouette(img);
    const dx = Math.floor((32 - sil.w) / 2);
    const dy = 32 - sil.h;
    const rightStart = dx + sil.w;

    if (dir === 'horizontal') {
      const srcLeftX = Math.max(0, x - 4);
      const srcRightX = Math.min(baseCanvas.width - 1, x + 32 + 3);
      for (let cx = 0; cx < dx; cx++) ctx.drawImage(baseCanvas, srcLeftX, y, 1, 32, x + cx, y, 1, 32);
      for (let cx = rightStart; cx < 32; cx++) ctx.drawImage(baseCanvas, srcRightX, y, 1, 32, x + cx, y, 1, 32);
      const mid = sil.w >> 1;
      for (let col = 0; col < sil.w; col++) {
        const sh = Math.min(32, dy + sil.topY[col] + 1);
        if (sh > 0) ctx.drawImage(baseCanvas, col < mid ? srcLeftX : srcRightX, y, 1, sh, x + dx + col, y, 1, sh);
      }
      if (dx >= 1) {
        ctx.fillStyle = 'rgba(18, 12, 9, 0.35)';
        ctx.fillRect(x + dx - 1, y + 6, 1, 26);
      }
      if (rightStart < 32) {
        ctx.fillStyle = 'rgba(18, 12, 9, 0.35)';
        ctx.fillRect(x + rightStart, y + 6, 1, 26);
      }
    } else {
      ctx.fillStyle = 'rgba(12, 9, 7, 0.28)';
      ctx.fillRect(x - 2, y, 2, 32);
      ctx.fillStyle = 'rgba(12, 9, 7, 0.38)';
      ctx.fillRect(x + 32, y, 3, 32);
      const vKey = 'wall_vert_' + (((door.y % 3) + 3) % 3);
      if (isCityFestivalForgeReady(vKey)) {
        const vimg = CF_FORGE_SPRITES[vKey];
        if (dx > 0) ctx.drawImage(vimg, 0, 0, dx + 1, 32, x, y, dx + 1, 32);
        if (rightStart < 32) ctx.drawImage(vimg, rightStart - 1, 0, 32 - rightStart + 1, 32, x + rightStart - 1, y, 32 - rightStart + 1, 32);
        for (let col = 0; col < sil.w; col++) {
          const sh = Math.min(32, dy + sil.topY[col] + 1);
          if (sh > 0) ctx.drawImage(vimg, dx + col, 0, 1, sh, x + dx + col, y, 1, sh);
        }
      } else {
        ctx.fillStyle = '#50483e';
        if (dx > 0) ctx.fillRect(x, y, dx, 32);
        if (rightStart < 32) ctx.fillRect(x + rightStart, y, 32 - rightStart, 32);
        for (let col = 0; col < sil.w; col++) {
          const sh = Math.min(32, dy + sil.topY[col] + 1);
          if (sh > 0) ctx.fillRect(x + dx + col, y, 1, sh);
        }
      }
    }
    if (open) {
      for (let col = 4; col < sil.w - 4; col++) {
        const op = dy + sil.topY[col] + 3;
        if (op < 30) {
          ctx.fillStyle = 'rgba(12, 9, 7, 0.48)';
          ctx.fillRect(x + dx + col, y + op, 1, 2);
          ctx.fillStyle = 'rgba(12, 9, 7, 0.22)';
          ctx.fillRect(x + dx + col, y + op + 2, 1, 2);
        }
      }
    }
    ctx.drawImage(img, x + dx, y + dy);
    ctx.restore();
    return;
  }

  if (dir === 'horizontal') {
    const srcLeftX = Math.max(0, x - 4);
    const srcRightX = Math.min(baseCanvas.width - 1, x + 32 + 3);
    for (let dx = 0; dx < 2; dx++) {
      ctx.drawImage(baseCanvas, srcLeftX, y, 1, 32, x + dx, y, 1, 32);
      ctx.drawImage(baseCanvas, srcRightX, y, 1, 32, x + 30 + dx, y, 1, 32);
    }
    for (let col = 0; col < 14; col++) {
      const h = FEST_DOOR_ARCH_TOP(col);
      if (h > 0) ctx.drawImage(baseCanvas, srcLeftX, y, 1, h, x + 2 + col, y, 1, h);
    }
    for (let col = 14; col < 28; col++) {
      const h = FEST_DOOR_ARCH_TOP(col);
      if (h > 0) ctx.drawImage(baseCanvas, srcRightX, y, 1, h, x + 2 + col, y, 1, h);
    }
    ctx.fillStyle = 'rgba(18, 12, 9, 0.35)';
    ctx.fillRect(x + 1, y + 6, 1, 26);
    ctx.fillRect(x + 30, y + 6, 1, 26);
    if (open) {
      for (let col = 3; col <= 24; col++) {
        const op = FEST_DOOR_OPENING_TOP(col);
        ctx.fillStyle = 'rgba(12, 9, 7, 0.52)';
        ctx.fillRect(x + 2 + col, y + op, 1, 2);
        ctx.fillStyle = 'rgba(12, 9, 7, 0.24)';
        ctx.fillRect(x + 2 + col, y + op + 2, 1, 2);
      }
    }
    drawFestivalDoorCore(ctx, x, y, open);
  } else {
    // Approved D-1 Vertical Door (100% identical 28x32px timber arch + 2px stone parapet cheeks!)
    const p = (col, rx, ry, rw, rh) => { ctx.fillStyle = col; ctx.fillRect(x + rx, y + ry, rw, rh); };
    ctx.fillStyle = 'rgba(12, 9, 7, 0.28)';
    ctx.fillRect(x - 2, y, 2, 32);
    ctx.fillStyle = 'rgba(12, 9, 7, 0.38)';
    ctx.fillRect(x + 32, y, 3, 32);
    for (let col = 0; col < 28; col++) {
      const ah = FEST_DOOR_ARCH_TOP(col);
      if (ah > 0) {
        p('#50483e', 2 + col, 0, 1, ah);
        p('#332d26', 2 + col, ah - 1, 1, 1);
      }
    }
    p('#5c5347', 0, 0, 2, 32);
    p('#9c907e', 0, 0, 1, 32);
    p('#7d7263', 1, 0, 1, 32);
    p('#50483e', 30, 0, 2, 32);
    p('#6b6154', 30, 0, 1, 32);
    p('#8c8171', 31, 0, 1, 32);
    if (open) {
      for (let col = 3; col <= 24; col++) {
        const op = FEST_DOOR_OPENING_TOP(col);
        p('rgba(12, 9, 7, 0.52)', 2 + col, op, 1, 2);
        p('rgba(12, 9, 7, 0.24)', 2 + col, op + 2, 1, 2);
      }
    }
    drawFestivalDoorCore(ctx, x, y, open);
  }
  ctx.restore();
}

// ---------- 5. FESTIVAL WALL FIXTURES (5 types, 22px plaster facade alignment, 8F->10F progressive decay!) ----------

function renderFestivalWallFixtureSprite(id, seedInt, level) {
  const isWide = id !== 'wall-lantern';
  const w = isWide ? 64 : 32;
  const sprite = document.createElement('canvas');
  sprite.width = w;
  sprite.height = 32;
  const ctx = sprite.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const p = (c, x, y, ww, hh) => { ctx.fillStyle = c; ctx.fillRect(x, y, ww, hh); };
  const lit = level === 8;
  const dim = level === 9;
  const dead = level >= 10;

  // FULL SPRITE-FORGE MODE: draw 1x Astra+sprite-forge festival wall fixtures cleanly inside the 22px plaster face!
  if (CF_FORGE_ENABLED) {
    const mixVal = ((seedInt >>> 3) ^ (seedInt >>> 7) ^ (seedInt >>> 11)) & 3;
    let key = null;
    let glowMode = 0; // 0=none, 1=soft dusk, 2=warm 8F glow
    if (id === 'lantern-garland') {
      const useBroken = dead || (dim && mixVal === 0);
      key = useBroken ? 'wall_garland_broken' : 'wall_garland_lit';
      if (!useBroken) glowMode = lit ? 2 : 1;
    } else if (id === 'festival-crest-banner') {
      const useTorn = dead || (dim && mixVal === 0);
      key = useTorn ? 'wall_kohaku_torn' : 'wall_kohaku_intact';
    } else if (id === 'wooden-lattice') {
      const useBroken = dead || (dim && mixVal === 0);
      key = useBroken ? 'wall_lattice_broken' : 'wall_lattice_lit';
      if (!useBroken) glowMode = lit ? 2 : 1;
    } else if (id === 'festival-poster') {
      const useTorn = dead || (dim && mixVal === 0);
      key = useTorn ? 'wall_poster_torn' : 'wall_poster_intact';
    } else {
      const useUnlit = dead || (dim && (mixVal & 1) === 1);
      key = useUnlit ? 'wall_eaves_lantern_unlit' : 'wall_eaves_lantern_lit';
      if (!useUnlit) glowMode = lit ? 2 : 1;
    }

    if (key && isCityFestivalForgeReady(key)) {
      const img = CF_FORGE_SPRITES[key];
      const dx = Math.floor((w - img.naturalWidth) / 2);
      const dy = Math.min(31 - img.naturalHeight, Math.max(9, 30 - img.naturalHeight));
      if (glowMode > 0) {
        ctx.fillStyle = glowMode === 2 ? 'rgba(255, 195, 105, 0.20)' : 'rgba(255, 180, 95, 0.11)';
        ctx.fillRect(Math.max(1, dx - 2), Math.max(8, dy - 1), Math.min(w - 2, img.naturalWidth + 4), Math.min(23, img.naturalHeight + 2));
      }
      ctx.fillStyle = 'rgba(20, 13, 10, 0.34)';
      ctx.fillRect(dx + 1, dy + img.naturalHeight - 1, Math.max(2, img.naturalWidth - 2), 2);
      ctx.drawImage(img, dx, dy);
      return sprite;
    }
  }

  if (id === 'lantern-garland') {
    // 64x32 Festival Paper Chochin Lantern String draped across plaster wall (glows 8F -> dim 9F -> snapped/dead 10F!)
    const ys = [11, 13, 14, 13, 11];
    const xs = [6, 18, 30, 42, 54];
    // Hanging rope catenary curve (snapped on right end on 10F!)
    for (let rx = 2; rx < (dead ? 46 : 62); rx++) {
      const sag = Math.round(Math.sin((rx / 64) * Math.PI) * 3);
      p('#261d17', rx, 10 + sag, 1, 1);
      if (dead && rx > 42) p('#261d17', rx, 13 + (rx - 42), 1, 2);
    }
    for (let i = 0; i < 5; i++) {
      if (dead && (i === 3 || i === 4)) continue; // Missing broken lanterns on 10F!
      const lx = xs[i];
      const ly = ys[i];
      const isRed = i % 2 === 0;
      const isLitHere = lit || (dim && (i + seedInt) % 2 === 0);
      if (isLitHere) {
        p(isRed ? 'rgba(255,130,90,0.22)' : 'rgba(255,220,145,0.22)', lx - 3, ly - 1, 12, 12);
      }
      // 1px dark outline + lantern caps
      p('#140d0a', lx, ly, 6, 9);
      p('#36281f', lx + 1, ly, 4, 1);
      p('#36281f', lx + 1, ly + 8, 4, 1);
      if (dead) {
        // Dark, dirty, torn unlit paper lantern
        p(isRed ? '#6b3b3b' : '#7a7060', lx + 1, ly + 1, 4, 7);
        p(isRed ? '#4d2828' : '#574e42', lx + 3, ly + 3, 2, 4);
      } else if (isLitHere) {
        p(isRed ? '#d94c4c' : '#e8d5a8', lx + 1, ly + 1, 4, 7);
        p(isRed ? '#ff8773' : '#fff6d6', lx + 2, ly + 2, 2, 5);
        p('#ffffffcc', lx + 2, ly + 3, 1, 2);
      } else {
        p(isRed ? '#8c3d3d' : '#a8997d', lx + 1, ly + 1, 4, 7);
        p(isRed ? '#b35b56' : '#c7b89c', lx + 2, ly + 2, 2, 4);
      }
    }
  } else if (id === 'festival-crest-banner') {
    // 64x32 Traditional Japanese Red-and-White Kohaku-maku Pleated Festival Bunting!
    p('#140d0a55', 4, 24, 56, 3);
    p('#140d0a', 3, 10, 58, 15);
    for (let s = 0; s < 7; s++) {
      const sx = 4 + s * 8;
      const sw = s === 6 ? 8 : 8;
      const isRed = s % 2 === 0;
      const drop = (dead && (s === 2 || s === 5)) ? 4 : 0; // Torn missing shreds on 10F!
      const h = 13 - drop;
      const base = dead
        ? (isRed ? '#753335' : '#9c9282')
        : (isRed ? '#b8393e' : '#e8dec8');
      const hi = dead
        ? (isRed ? '#914648' : '#b5aa98')
        : (isRed ? '#de5b5b' : '#fff7e6');
      const sh = dead
        ? (isRed ? '#4d1f21' : '#6e6659')
        : (isRed ? '#7d2226' : '#b8ab93');
      p(base, sx, 11, sw, h);
      p(hi, sx + 1, 11, 2, Math.max(2, h - 2));
      p(sh, sx + sw - 2, 11, 2, h);
      if (dead && drop > 0) {
        p('#140d0a', sx + 2, 11 + h, 4, 1);
      }
    }
    // Top braided crimson-gold mounting rope
    p('#422a1c', 3, 10, 58, 2);
    p('#e6c26e', 6, 10, 4, 1);
    p('#e6c26e', 28, 10, 8, 1);
    p('#e6c26e', 52, 10, 4, 1);
  } else if (id === 'festival-poster') {
    // 64x32 Wooden Matsuri Noticeboard holding 3 festival flyers (fireworks, goldfish, idol night!)
    p('#140d0a66', 5, 28, 55, 3);
    p('#140d0a', 4, 9, 56, 20);
    // Cedar wood roofed bulletin frame
    p('#6e482b', 5, 10, 54, 18);
    p('#9c6e46', 6, 10, 52, 2);
    p('#382314', 6, 12, 52, 14);
    const flyers = [
      { x: 9, bg: '#263452', top: '#e85b5b', acc: '#ffe07d' },  // Fireworks Night
      { x: 26, bg: '#1e424d', top: '#4cc8ec', acc: '#ff8a5c' }, // Goldfish Matsuri
      { x: 43, bg: '#4a243b', top: '#f082b0', acc: '#fff2b8' }, // Summer Idol Live
    ];
    for (let i = 0; i < 3; i++) {
      const f = flyers[i];
      if (dead && i === 1) {
        // Torn-off middle poster leaving corner scrap & pin on 10F
        p('#c9bda3', f.x + 1, 14, 5, 4);
        p('#e65c5c', f.x + 2, 14, 1, 1);
        continue;
      }
      p('#140e0b', f.x, 13, 13, 12);
      p(dead ? '#595047' : f.bg, f.x + 1, 14, 11, 10);
      p(dead ? '#8a6258' : f.top, f.x + 1, 14, 11, 3);
      p(dead ? '#b5a890' : f.acc, f.x + 4, 18, 5, 3);
      p('#e8dec8', f.x + 2, 22, 9, 1);
    }
  } else if (id === 'wooden-lattice') {
    // 64x32 Traditional Japanese Wooden Koshi Lattice Festival Window (warm glowing shoji 8F -> dark broken 10F!)
    p('#140d0a66', 4, 28, 57, 3);
    p('#140d0a', 3, 9, 58, 19);
    p('#5c3d25', 4, 10, 56, 17);
    p('#8c613e', 5, 10, 54, 1);
    // Glowing warm amber shoji paper behind wooden lattice
    const glow = lit ? '#e3b868' : dim ? '#7a5d36' : '#1c1814';
    const glowHi = lit ? '#fff0b8' : dim ? '#a6824e' : '#29221c';
    p(glow, 6, 12, 52, 13);
    p(glowHi, 10, 14, 44, 7);
    // Crisp vertical wooden lattice slats
    for (let gx = 10; gx <= 54; gx += 4) {
      if (dead && (gx === 26 || gx === 30)) continue; // Snapped broken slats on 10F!
      p('#3b2516', gx, 11, 2, 15);
      p('#6e482b', gx, 12, 1, 13);
    }
    // Horizontal cross-rail
    p('#3b2516', 6, 18, 52, 2);
    p('#7a5132', 6, 18, 52, 1);
    if (dead) {
      // Dark broken hole in shoji paper on 10F
      p('#0f0c0a', 24, 13, 10, 11);
      p('#b8ab93', 24, 13, 2, 4);
      p('#b8ab93', 32, 19, 2, 5);
    }
  } else {
    // 32x32 'wall-lantern': Traditional wooden eaves bracket lantern
    p('#140d0a', 10, 10, 12, 3);
    p('#6e482b', 11, 11, 10, 1);
    if (lit || (dim && seedInt % 2 === 0)) {
      p('rgba(255,205,120,0.24)', 6, 12, 20, 16);
    }
    p('#140d0a', 11, 13, 10, 13);
    p('#422b1b', 12, 14, 8, 2);
    p('#422b1b', 12, 24, 8, 2);
    if (dead) {
      p('#3b322b', 12, 16, 8, 8);
      p('#17120f', 14, 17, 4, 6);
    } else if (lit || (dim && seedInt % 2 === 0)) {
      p('#e89948', 12, 16, 8, 8);
      p('#ffdf8a', 13, 17, 6, 6);
      p('#ffffff', 15, 18, 2, 3);
    } else {
      p('#916e48', 12, 16, 8, 8);
      p('#ba9668', 13, 17, 6, 5);
    }
  }
  return sprite;
}
