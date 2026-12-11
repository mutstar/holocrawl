// hololive DEV_IS Choberiba (DEV_IS 쵸베리바 · 超VeryBad) — Pure-1x Astra 16-Bit Renderer (v2: 3-Building Complex + Right-Sized Scale!)
// 100% untouched pure-1x sprites (17/17) + Connected 3-Building 307px Livehouse Street Complex
// (dev_west_annex 90x90 + choberiba_livehouse 116x105 + dev_east_annex 107x94),
// properly human-scaled street props & ReGLOSS/FLOW GLOW fixtures, and clean low-slung backstreet gate arch (67x38)!

const DEV_FORGE_VERSION = '20261207-dev-v3';
const DEV_USE_FORGE = !/[?&]art=code\b/.test(location.search);

const DEV_FORGE_MANIFEST = {
  choberiba_livehouse:    'assets/forge/choberiba_livehouse.png',    // 123x108 (dead-straight frontal 超VeryBad!)
  choberiba_gate_arch:    'assets/forge/choberiba_gate_arch.png',    // 67x38   (clean low-slung street gate!)
  flowglow_shades_mascot: 'assets/forge/flowglow_shades_mascot.png', // 35x48
  street_traffic_signal:  'assets/forge/street_traffic_signal.png',  // 14x56
  graffiti_utility_box:   'assets/forge/graffiti_utility_box.png',   // 21x36
  livehouse_a_frame:      'assets/forge/livehouse_a_frame.png',      // 18x23
  urban_cable_pole:       'assets/forge/urban_cable_pole.png',       // 37x75
  street_steam_vent:      'assets/forge/street_steam_vent.png',      // 27x30
  kanade_synth_stage:     'assets/forge/kanade_synth_stage.png',     // 54x41
  raden_art_gallery:      'assets/forge/raden_art_gallery.png',      // 61x58
  ao_manga_easel:         'assets/forge/ao_manga_easel.png',         // 64x44
  ririka_ceo_desk:        'assets/forge/ririka_ceo_desk.png',        // 63x41
  hajime_boombox_rig:     'assets/forge/hajime_boombox_rig.png',     // 52x42
  flowglow_dj_booth:      'assets/forge/flowglow_dj_booth.png',      // 59x45
  dev_street_bench:       'assets/forge/dev_street_bench.png',       // 56x25
};

const DEV_FORGE_IMAGES = {};
const DEV_FORGE_FAILED = [];
let devForgeReadyPromise = null;

function resolveDevAssetUrl(relPath) {
  try {
    const scripts = document.getElementsByTagName('script');
    for (let i = scripts.length - 1; i >= 0; i--) {
      const src = scripts[i].src || '';
      if (/dev-dcss01\/art\.js/i.test(src)) {
        return new URL(relPath + '?v=' + DEV_FORGE_VERSION, src).href;
      }
    }
  } catch (e) { /* fallback */ }
  return relPath + '?v=' + DEV_FORGE_VERSION;
}

function whenDevAssetsReady(cb) {
  if (!DEV_USE_FORGE) {
    if (typeof cb === 'function') cb();
    return Promise.resolve();
  }
  if (!devForgeReadyPromise) {
    const entries = Object.entries(DEV_FORGE_MANIFEST);
    devForgeReadyPromise = Promise.all(entries.map(([key, rel]) => new Promise((resolve) => {
      const img = new Image();
      img.onload = () => { DEV_FORGE_IMAGES[key] = img; resolve(); };
      img.onerror = () => { DEV_FORGE_FAILED.push(rel); resolve(); };
      img.src = resolveDevAssetUrl(rel);
    })));
  }
  if (typeof cb === 'function') devForgeReadyPromise.then(cb);
  return devForgeReadyPromise;
}

function dvForgeImg(key) {
  if (!DEV_USE_FORGE) return null;
  const img = DEV_FORGE_IMAGES[key];
  return (img && img.complete && img.naturalWidth > 0) ? img : null;
}

function dvHash(x, y, salt = 0) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(salt | 0, 2246822519)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function dvRng(seedInt) {
  let s = (seedInt >>> 0) || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawDevShadowEllipse(ctx, cx, cy, rx, ry, alpha = 0.32) {
  ctx.save();
  ctx.fillStyle = `rgba(8, 12, 18, ${alpha})`;
  for (let dy = -ry; dy <= ry; dy++) {
    const t = 1 - (dy * dy) / (ry * ry + 0.01);
    if (t < 0) continue;
    const dx = Math.round(Math.sqrt(t) * rx);
    ctx.fillRect(Math.round(cx - dx), Math.round(cy + dy), dx * 2 + 1, 1);
  }
  ctx.restore();
}

function drawDevGlow(ctx, cx, cy, radius, innerCol, midCol) {
  if (typeof HoloPixelLight !== 'undefined') {
    HoloPixelLight.drawGlow(ctx, cx, cy, radius, radius, [innerCol, midCol]);
    return;
  }
  ctx.save();
  const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, radius);
  g.addColorStop(0, innerCol);
  g.addColorStop(0.55, midCol);
  g.addColorStop(1, 'rgba(228, 11, 158, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(Math.floor(cx - radius), Math.floor(cy - radius), Math.ceil(radius * 2), Math.ceil(radius * 2));
  ctx.restore();
}

// =========================================================================
// 1. TWILIGHT SHIBUYA URBAN ASPHALT, REGLOSS STUDIO DECK & FLOW GLOW CLUB TILES
// =========================================================================
const DV_ASPHALT_CACHE = [];
function getDevAsphaltTile(v) {
  if (DV_ASPHALT_CACHE[v]) return DV_ASPHALT_CACHE[v];
  const r = dvRng(dvHash(v, 41, 617));
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const p = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

  const bases = ['#2d333d', '#303641', '#2a303a', '#333a45'];
  p(bases[v & 3], 0, 0, 32, 32);
  for (let i = 0; i < 24; i++) {
    p(r() < 0.5 ? '#3b424f' : '#232831', Math.floor(r() * 31), Math.floor(r() * 31), r() < 0.35 ? 2 : 1, 1);
  }
  if ((v & 3) === 0) {
    p('#242933', 0, 15, 32, 1);
    p('#383f4d', 0, 16, 32, 1);
  }
  DV_ASPHALT_CACHE[v] = c;
  return c;
}

const DV_STUDIO_CACHE = [];
function getDevStudioTile(v) {
  if (DV_STUDIO_CACHE[v]) return DV_STUDIO_CACHE[v];
  const r = dvRng(dvHash(v, 67, 739));
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const p = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

  p('#262c36', 0, 0, 32, 32);
  const bases = ['#3c4352', '#404857', '#383f4d', '#434b5b'];
  p(bases[v & 3], 1, 1, 30, 30);
  p('#50596b', 1, 1, 30, 1);
  p('#2f3542', 1, 30, 30, 1);
  for (let i = 0; i < 9; i++) {
    p(r() < 0.3 ? '#657085' : (r() < 0.5 ? '#4c5566' : '#313745'), 3 + Math.floor(r() * 26), 3 + Math.floor(r() * 26), 1, 1);
  }
  DV_STUDIO_CACHE[v] = c;
  return c;
}

const DV_CLUB_CACHE = [];
function getDevClubTile(v) {
  if (DV_CLUB_CACHE[v]) return DV_CLUB_CACHE[v];
  const r = dvRng(dvHash(v, 89, 977));
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const p = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

  p('#1b2630', 0, 0, 32, 32);
  const bases = ['#293945', '#2d3e4b', '#263540', '#314350'];
  p(bases[v & 3], 1, 1, 30, 30);
  p('#3b5161', 1, 1, 30, 1);
  p('#1f2d38', 1, 30, 30, 1);
  for (let i = 0; i < 8; i++) {
    p(r() < 0.5 ? '#394e5d' : '#212f3a', 3 + Math.floor(r() * 26), 3 + Math.floor(r() * 26), 1, 1);
  }
  DV_CLUB_CACHE[v] = c;
  return c;
}

function drawDevFloorTile(ctx, gx, gy, lx, ly) {
  if (lx <= 4) {
    ctx.drawImage(getDevStudioTile(dvHash(gx, gy, 71) & 15), gx * 32, gy * 32);
  } else if (lx >= 16) {
    ctx.drawImage(getDevClubTile(dvHash(gx, gy, 83) & 15), gx * 32, gy * 32);
  } else {
    ctx.drawImage(getDevAsphaltTile(dvHash(gx, gy, 97) & 15), gx * 32, gy * 32);
  }
}

let cachedDevOverlay = null;
function getDevStreetOverlayCanvas() {
  if (cachedDevOverlay) return cachedDevOverlay;
  const W = 21 * 32; // 672
  const H = 15 * 32; // 480
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const p = (col, x, y, w = 1, h = 1) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

  // 1. Raised Urban Concrete Curbs Separating West Studio Wing (lx<=4) & East Club Wing (lx>=16)
  for (let y = 2 * 32; y < 12 * 32; y++) {
    p('#161c24', 158, y, 1, 1);
    p('#6f7b8a', 159, y, 2, 1);
    p(((y >> 4) & 1) ? '#d9489f' : '#4a5566', 161, y, 1, 1);
    p('#161c24', 162, y, 1, 1);
  }
  for (let y = 3 * 32; y < 13 * 32; y++) {
    p('#161c24', 510, y, 1, 1);
    p(((y >> 4) & 1) ? '#2ccde0' : '#3a4f5e', 511, y, 1, 1);
    p('#6f7b8a', 512, y, 2, 1);
    p('#161c24', 514, y, 1, 1);
  }

  // 2. Clean Urban Sidewalk Apron Directly Under & Fronting the Straight-On "超VeryBad" Livehouse (x=204..468, y=132..224)
  for (let y = 134; y < 224; y++) {
    for (let x = 204; x < 468; x++) {
      const h = dvHash(x >> 1, y >> 1, 211);
      const isPinkZone = x < 342;
      const pal = isPinkZone
        ? ['#5d4363', '#65496c', '#563e5c', '#6c5073']
        : ['#49525e', '#4f5866', '#444d59', '#545e6c'];
      p(pal[h & 3], x, y);
    }
  }
  for (let x = 224; x < 468; x += 32) {
    p('#383242', x, 134, 1, 90);
    p('#6e687a', x + 1, 134, 1, 90);
  }
  for (let y = 164; y < 224; y += 30) {
    p('#383242', 204, y, 264, 1);
  }
  p('#181d26', 203, 133, 266, 1);
  p('#8892a1', 204, 134, 264, 2);
  p('#8892a1', 204, 222, 264, 2);
  p('#181d26', 203, 224, 266, 2);
  p('#181d26', 203, 134, 1, 90);
  p('#8892a1', 204, 134, 2, 90);
  p('#8892a1', 466, 134, 2, 90);
  p('#181d26', 468, 134, 1, 90);
  p('#eb38ab', 206, 221, 136, 1);
  p('#2ce2f2', 342, 221, 124, 1);

  // 3. GLOWING MAGENTA-VIOLET LIVEHOUSE PROMENADE RUNNER aligned EXACTLY to choberiba_gate_arch v2's 36px doorway (x=318..354)!
  const avX0 = 318;
  const avX1 = 354;
  const avY0 = 286;
  const avY1 = 480;
  for (let y = avY0; y < avY1; y++) {
    for (let x = avX0; x < avX1; x++) {
      const h = dvHash(x >> 1, y >> 1, 313);
      p(['#624269', '#6a4871', '#5a3d61', '#704d78'][h & 3], x, y);
    }
  }
  for (let sy = avY0 + 16; sy < avY1; sy += 16) {
    p('#422a47', avX0, sy, avX1 - avX0, 1);
    p('#80598a', avX0, sy + 1, avX1 - avX0, 1);
  }
  for (let y = avY0; y < avY1; y++) {
    p('#161b24', avX0 - 4, y, 1, 1);
    p('#8590a0', avX0 - 3, y, 2, 1);
    p('#e436a6', avX0 - 1, y, 1, 1);
    p('#2ce0f0', avX1, y, 1, 1);
    p('#8590a0', avX1 + 1, y, 2, 1);
    p('#161b24', avX1 + 3, y, 1, 1);
  }

  // 4. ICONIC BOLD YELLOW-AMBER PEDESTRIAN ZEBRA CROSSWALK & ROAD LINES (dev-choberiba-real.png!)
  p('#b8c0cc', 166, 232, 340, 2);
  p('#b8c0cc', 166, 282, 340, 2);
  for (let y = 240; y <= 274; y += 11) {
    for (let x = 294; x < 378; x++) {
      const h = dvHash(x, y, 443);
      p('#1f242c', x, y - 1, 1, 1);
      p((h & 3) === 0 ? '#d4a62a' : '#e6bc3e', x, y, 1, 6);
      p('#f5d76e', x, y, 1, 1);
      p('#b8891f', x, y + 5, 1, 1);
      p('#1f242c', x, y + 6, 1, 1);
    }
  }
  for (let x = 176; x < 280; x += 26) {
    p('#c79c2e', x, 256, 16, 3);
    p('#e3bb4a', x, 256, 16, 1);
  }
  for (let x = 394; x < 498; x += 26) {
    p('#c79c2e', x, 256, 16, 3);
    p('#e3bb4a', x, 256, 16, 1);
  }

  // 5. Sidewalk Rest Bays Under the Two Compact Urban Street Benches
  const drawBenchPad = (x0, y0, ww, hh, accent) => {
    p('#161b24', x0 - 1, y0 - 1, ww + 2, hh + 2);
    p('#7a8494', x0, y0, ww, hh);
    p('#424a58', x0 + 2, y0 + 2, ww - 4, hh - 4);
    p(accent, x0 + 2, y0 + 2, ww - 4, 1);
  };
  drawBenchPad(6 * 32 - 4, 10 * 32 - 2, 72, 36, '#e436a6');
  drawBenchPad(13 * 32 - 4, 10 * 32 - 2, 72, 36, '#2ce0f0');

  // 6. Subtle Studio Floor Accent Mats in West ReGLOSS & East FLOW GLOW Wings
  for (let y = 230; y <= 258; y++) {
    for (let x = 62; x <= 130; x++) {
      const border = (x <= 64 || x >= 128 || y <= 232 || y >= 256);
      const gold = (x === 66 || x === 126 || y === 234 || y === 254);
      if (border) p('#2b151e', x, y);
      else if (gold) p('#c79f44', x, y);
      else p(((x + y) & 3) === 0 ? '#6e2334' : '#5e1d2c', x, y);
    }
  }
  for (let y = 384; y <= 410; y++) {
    for (let x = 544; x <= 608; x++) {
      const outer = (x <= 545 || x >= 607 || y <= 385 || y >= 409);
      const neon = (x === 547 || x === 605 || y === 387 || y === 407);
      if (outer) p('#121a24', x, y);
      else if (neon) p(((x + y) & 8) ? '#2ce0f0' : '#e436a6', x, y);
      else p(((x >> 3) + (y >> 3)) & 1 ? '#222e3b' : '#293747', x, y);
    }
  }

  cachedDevOverlay = c;
  return c;
}

// =========================================================================
// 2. 16-BIT URBAN LIVEHOUSE SLATE-TEAL STEEL & PINK/CYAN NEON COMPOUND WALLS
// =========================================================================
function drawDevWallFront(ctx, gx, gy, lx, ly, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  const openN = !edges || edges.openN !== false;
  const openW = Boolean(edges && edges.openW);
  const openE = Boolean(edges && edges.openE);
  const r = dvRng(dvHash(gx, gy, 541));

  p('#121922', 0, 0, 32, 10);
  p('#262436', 0, 1, 32, 8);
  for (let rx = 0; rx < 32; rx += 8) {
    p('#362948', rx + 1, 2, 6, 6);
    p('#151722', rx, 2, 1, 7);
  }
  if (openN) {
    p('#0b1018', 0, 0, 32, 1);
    p('#8b98a6', 0, 1, 32, 1);
    p('#687682', 0, 2, 32, 1);
    p('#1c2e3e', 0, 3, 32, 1);
    for (let j = 8; j < 32; j += 8) p('#263e4a', j, 1, 1, 2);
  }
  if (openW) { p('#0b1018', 0, 0, 1, 10); p('#8b98a6', 1, 0, 2, 10); p('#1c2e3e', 3, 0, 1, 10); }
  if (openE) { p('#1c2e3e', 28, 0, 1, 10); p('#8b98a6', 29, 0, 2, 10); p('#0b1018', 31, 0, 1, 10); }

  p('#0b1018', 0, 10, 32, 1);
  const isPink = ((gx + gy) & 1) === 0;
  p(isPink ? '#7d1c5e' : '#136b78', 0, 11, 32, 2);
  for (let sx = 2; sx < 30; sx += 10) {
    p(isPink ? '#e42ea6' : '#1ce0ee', sx, 11, 7, 1);
    p(isPink ? '#fdb4ec' : '#b2fcff', sx + 2, 11, 3, 1);
  }

  const panels = ['#263e4a', '#2c4654', '#1f3442', '#324d5a'];
  const hiPan = ['#4f6978', '#587482', '#425b6b', '#627d8c'];
  p('#0f1c27', 0, 13, 32, 13);
  const courses = [
    { y: 13, h: 6, w: 16, off: 0 },
    { y: 20, h: 5, w: 16, off: 8 },
  ];
  for (let ci = 0; ci < courses.length; ci++) {
    const { y, h, w: bw, off } = courses[ci];
    for (let bx = -off; bx < 32; bx += bw) {
      const sx = Math.max(0, bx);
      const ex = Math.min(32, bx + bw - 1);
      if (ex <= sx) continue;
      const bi = dvHash(gx * 7 + bx, gy * 5 + ci, 757) & 3;
      p(panels[bi], sx, y, ex - sx, h);
      p(hiPan[bi], sx, y, ex - sx, 1);
      p('#152430', sx, y + h - 1, ex - sx, 1);
    }
  }
  if (((gx * 3 + gy) % 5) === 0 && !openW && !openE) {
    const sc = (gx & 1) ? '#e436a6' : '#2ce0f0';
    p('#0f1620', 11, 14, 7, 6);
    p('#e6e5e3', 12, 15, 5, 4);
    p(sc, 13, 16, 3, 2);
  }
  for (let m = 0; m < 2; m++) {
    p(r() < 0.5 ? '#486070' : '#182834', 3 + Math.floor(r() * 26), 14 + Math.floor(r() * 10), 2, 1);
  }

  p('#101720', 0, 26, 32, 5);
  for (let sx = 0; sx < 32; sx += 16) {
    p('#24303c', sx, 27, 15, 3);
    p('#435463', sx, 27, 15, 1);
    p('#17212b', sx, 29, 15, 1);
    p('#0a1017', sx + 15, 27, 1, 3);
  }
  p('#080c12', 0, 31, 32, 1);

  if (openW) p('#080c12', 0, 10, 1, 22);
  if (openE) p('#080c12', 31, 10, 1, 22);
}

function drawDevWallRoofBitmask(ctx, gx, gy, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, ww, hh) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, ww, hh); };
  const { openN, openS, openW, openE, diagNW, diagNE, diagSW, diagSE } = edges;
  const r = dvRng(dvHash(gx, gy, 887));

  p('#171926', 0, 0, 32, 32);
  p('#242636', 2, 2, 28, 28);
  for (let sy = 4; sy < 28; sy += 12) {
    p('#121620', 2, sy, 28, 1);
    p('#34374a', 2, sy + 1, 28, 1);
  }
  for (let sx = 8; sx < 28; sx += 12) p('#121620', sx, 2, 1, 28);
  for (let m = 0; m < 3; m++) {
    p(r() < 0.5 ? '#3d4157' : '#181c28', 4 + Math.floor(r() * 24), 4 + Math.floor(r() * 24), 2, 1);
  }

  const trimCol = ((gx + gy) & 1) === 0 ? '#cc2d96' : '#1eb8c9';
  if (openN) {
    p('#0b1018', 0, 0, 32, 1); p('#8592a1', 0, 1, 32, 2); p('#687682', 0, 2, 32, 1); p(trimCol, 0, 3, 32, 1);
    for (let j = 8; j < 32; j += 8) p('#263e4a', j, 1, 1, 2);
  }
  if (openS) {
    p(trimCol, 0, 28, 32, 1); p('#8592a1', 0, 29, 32, 2); p('#687682', 0, 30, 32, 1); p('#0b1018', 0, 31, 32, 1);
    for (let j = 8; j < 32; j += 8) p('#263e4a', j, 29, 1, 2);
  }
  if (openW) {
    p('#0b1018', 0, 0, 1, 32); p('#8592a1', 1, 0, 2, 32); p(trimCol, 3, 0, 1, 32);
    for (let j = 8; j < 32; j += 8) p('#263e4a', 1, j, 2, 1);
  }
  if (openE) {
    p(trimCol, 28, 0, 1, 32); p('#8592a1', 29, 0, 2, 32); p('#0b1018', 31, 0, 1, 32);
    for (let j = 8; j < 32; j += 8) p('#263e4a', 29, j, 2, 1);
  }
  if (!openN && !openW && diagNW) { p('#8592a1', 0, 0, 3, 3); p('#0b1018', 0, 0, 1, 1); }
  if (!openN && !openE && diagNE) { p('#8592a1', 29, 0, 3, 3); p('#0b1018', 31, 0, 1, 1); }
  if (!openS && !openW && diagSW) { p('#8592a1', 0, 29, 3, 3); p('#0b1018', 0, 31, 1, 1); }
  if (!openS && !openE && diagSE) { p('#8592a1', 29, 29, 3, 3); p('#0b1018', 31, 31, 1, 1); }
}

// =========================================================================
// 3. CLEAN LOW-SLUNG BACKSTREET GATE ARCH (choberiba_gate_arch.png 67x38)
//    + PIXEL-EXACT OPEN / CLOSED GRAFFITI LIVEHOUSE ROLL-UP SHUTTER!
//    Sampled exact doorway opening: x=15..50 (w=36), y=10..37 (h=28)
// =========================================================================
function drawDevEntranceArch(ctx, gx, gy, doorsOpen) {
  const ox = gx * 32;
  const oy = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

  const gateImg = dvForgeImg('choberiba_gate_arch');
  const gx0 = gateImg ? Math.round(ox + (32 - gateImg.naturalWidth) / 2) : (ox - 17);
  const gy0 = gateImg ? (oy + 32 - gateImg.naturalHeight) : (oy - 6);

  // Exact doorway rectangle inside choberiba_gate_arch.png v2 (67x38): x=15..50 (w=36), y=10..37 (h=28)
  const dx0 = gx0 + 15;
  const dy0 = gy0 + 10;
  const dw = 36;
  const dh = 28;

  drawDevShadowEllipse(ctx, ox + 16, oy + 31, 33, 3, 0.34);

  // Clean pink-tinted urban livehouse sidewalk floor inside the open archway
  p('#63446a', dx0, dy0, dw, dh);
  for (let ty = 0; ty < dh; ty += 12) {
    p('#452c4a', dx0, dy0 + ty, dw, 1);
    p('#7c5985', dx0, dy0 + ty + 1, dw, 1);
  }
  for (let tx = 12; tx < dw; tx += 12) {
    p('#4f3554', dx0 + tx, dy0, 1, dh);
  }
  ctx.fillStyle = 'rgba(10, 14, 22, 0.34)';
  ctx.fillRect(dx0, dy0, dw, 4);

  if (!doorsOpen) {
    // CLOSED: Urban Corrugated Roll-Up Shutter w/ Crisp Cyan/Pink/Gold Street Graffiti Slashes!
    p('#0f1620', dx0, dy0, dw, dh);
    p('#3a4856', dx0 + 1, dy0 + 1, dw - 2, dh - 2);
    for (let sy = dy0 + 3; sy < dy0 + dh - 3; sy += 3) {
      p('#546575', dx0 + 2, sy, dw - 4, 1);
      p('#26323e', dx0 + 2, sy + 1, dw - 4, 1);
    }
    const sprayStroke = (xStart, yStart, len, slope, col, hiCol) => {
      for (let i = 0; i < len; i++) {
        const bx = xStart + i;
        const by = Math.round(yStart + i * slope);
        if (bx < dx0 + 3 || bx > dx0 + dw - 4 || by < dy0 + 4 || by > dy0 + dh - 6) continue;
        p('#141c26', bx, by - 1, 1, 4);
        p(col, bx, by, 1, 2);
        p(hiCol, bx, by, 1, 1);
      }
    };
    sprayStroke(dx0 + 5, dy0 + 16, 13, -0.55, '#12d8e8', '#b0fcff');
    sprayStroke(dx0 + 12, dy0 + 8, 15, 0.45, '#e41e9e', '#fdb4ec');
    sprayStroke(dx0 + 19, dy0 + 18, 12, -0.40, '#e6bd3c', '#fff0a8');
    p('#1c2630', dx0 + 1, dy0 + dh - 4, dw - 2, 3);
    p('#7a8896', dx0 + 11, dy0 + dh - 3, 14, 1);
    p('#e41e9e', dx0 + dw - 7, dy0 + dh - 3, 2, 1);
  } else {
    // OPEN: Rolled-up shutter lip + thin Pink/Cyan LED inner jamb rails
    p('#0f1620', dx0, dy0, 3, dh);
    p('#2c3c4a', dx0 + 1, dy0 + 1, 1, dh - 2);
    p('#e42ea6', dx0 + 2, dy0 + 4, 1, dh - 8);
    p('#0f1620', dx0 + dw - 3, dy0, 3, dh);
    p('#2c3c4a', dx0 + dw - 2, dy0 + 1, 1, dh - 2);
    p('#1ce0ee', dx0 + dw - 3, dy0 + 4, 1, dh - 8);
    p('#2a3846', dx0 + 3, dy0, dw - 6, 3);
    p('#546575', dx0 + 4, dy0 + 1, dw - 8, 1);
    p('#141c26', dx0 + 3, dy0 + 3, dw - 6, 1);
  }

  if (gateImg) {
    drawDevGlow(ctx, ox + 16, gy0 + 8, 22, 'rgba(30, 232, 245, 0.22)', 'rgba(228, 30, 158, 0.08)');
    ctx.drawImage(gateImg, gx0, gy0);
    return;
  }

  p('#263e4a', ox - 16, oy - 6, 64, 12);
  p('#04f8fc', ox + 4, oy - 2, 24, 2);
}

// =========================================================================
// 4. PURE-1x DEV_IS 3-BUILDING COMPLEX, STREET & MEMBER RENDERER (16 PROPS)
// =========================================================================
function drawDevProp(ctx, kind, gx, gy, span = 1, dxExtra = 0) {
  const ox = gx * 32;
  const oy = gy * 32;
  const wPx = span * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(ox + x, oy + y, w, h); };

  const MAP = {
    // Dead-Straight Frontal Hero Centerpiece "超VeryBad" Twin Livehouse (123x108)
    'choberiba-livehouse':    { key: 'choberiba_livehouse',    baseOff: 31, dxOff: 0,  shadow: { rx: 60, ry: 7 }, livehouseGlow: true },

    // Right-Sized Real Exterior Sidewalk Props
    'flowglow-shades-mascot': { key: 'flowglow_shades_mascot', baseOff: 30, dxOff: 0,  shadow: { rx: 14, ry: 4 }, rubyGlow: true },
    'street-traffic-signal':  { key: 'street_traffic_signal',  baseOff: 30, dxOff: 8,  shadow: { rx: 7,  ry: 3 }, signalGlow: true },
    'graffiti-utility-box':   { key: 'graffiti_utility_box',   baseOff: 30, dxOff: 4,  shadow: { rx: 10, ry: 3 } },
    'livehouse-a-frame':      { key: 'livehouse_a_frame',      baseOff: 30, dxOff: 0,  shadow: { rx: 9,  ry: 3 }, cyanGlow: true },
    'urban-cable-pole':       { key: 'urban_cable_pole',       baseOff: 30, dxOff: 0,  shadow: { rx: 12, ry: 4 }, starGlow: true },
    'street-steam-vent':      { key: 'street_steam_vent',      baseOff: 30, dxOff: 0,  shadow: { rx: 11, ry: 3 }, mistGlow: true },

    // Right-Sized Human-Scale ReGLOSS 5 & FLOW GLOW Fixtures + Compact Bench
    'kanade-synth-stage':     { key: 'kanade_synth_stage',     baseOff: 30, dxOff: 0,  shadow: { rx: 25, ry: 4 }, goldGlow: true },
    'raden-art-gallery':      { key: 'raden_art_gallery',      baseOff: 30, dxOff: 0,  shadow: { rx: 27, ry: 4 }, warmGlow: true },
    'ao-manga-easel':         { key: 'ao_manga_easel',         baseOff: 30, dxOff: 0,  shadow: { rx: 28, ry: 4 }, blueGlow: true },
    'ririka-ceo-desk':        { key: 'ririka_ceo_desk',        baseOff: 30, dxOff: 0,  shadow: { rx: 28, ry: 4 }, pinkGlow: true },
    'hajime-boombox-rig':     { key: 'hajime_boombox_rig',     baseOff: 30, dxOff: 0,  shadow: { rx: 24, ry: 4 }, violetGlow: true },
    'flowglow-dj-booth':      { key: 'flowglow_dj_booth',      baseOff: 30, dxOff: 0,  shadow: { rx: 27, ry: 4 }, djGlow: true },
    'dev-street-bench':       { key: 'dev_street_bench',       baseOff: 28, dxOff: 0,  shadow: { rx: 27, ry: 3 } },
  };

  const spec = MAP[kind];
  if (!spec) return;
  const img = dvForgeImg(spec.key);
  if (img) {
    const dx = Math.round(ox + (wPx - img.naturalWidth) / 2) + (spec.dxOff || 0) + dxExtra;
    const dy = Math.round(oy + spec.baseOff - img.naturalHeight);
    const shCx = ox + wPx / 2 + (spec.dxOff || 0) + dxExtra;

    if (spec.shadow) {
      const isBldg = kind === 'choberiba-livehouse' || kind === 'dev-west-annex' || kind === 'dev-east-annex';
      drawDevShadowEllipse(ctx, shCx, oy + 29, spec.shadow.rx, spec.shadow.ry, isBldg ? 0.36 : 0.26);
    }
    if (spec.westAnnexGlow) {
      drawDevGlow(ctx, shCx - 6, dy + 46, 30, 'rgba(245, 165, 115, 0.20)', 'rgba(228, 48, 165, 0.06)');
    }
    if (spec.livehouseGlow) {
      drawDevGlow(ctx, shCx - 20, dy + 54, 42, 'rgba(235, 38, 168, 0.28)', 'rgba(175, 25, 130, 0.08)');
      drawDevGlow(ctx, shCx + 28, dy + 58, 34, 'rgba(25, 232, 248, 0.24)', 'rgba(18, 165, 210, 0.06)');
    }
    if (spec.eastAnnexGlow) {
      drawDevGlow(ctx, shCx + 4, dy + 46, 32, 'rgba(28, 224, 242, 0.22)', 'rgba(240, 195, 70, 0.06)');
    }
    if (spec.rubyGlow) {
      drawDevGlow(ctx, shCx + 6, dy + 22, 18, 'rgba(230, 32, 118, 0.24)', 'rgba(165, 18, 82, 0.06)');
    }
    if (spec.signalGlow) {
      drawDevGlow(ctx, shCx, dy + 12, 15, 'rgba(40, 232, 248, 0.28)', 'rgba(240, 190, 60, 0.08)');
    }
    if (spec.cyanGlow) {
      drawDevGlow(ctx, shCx, dy + 12, 12, 'rgba(30, 230, 245, 0.18)', 'rgba(230, 40, 165, 0.05)');
    }
    if (spec.starGlow) {
      drawDevGlow(ctx, dx + img.naturalWidth - 6, dy + 36, 18, 'rgba(238, 52, 195, 0.28)', 'rgba(165, 40, 185, 0.07)');
    }
    if (spec.mistGlow) {
      drawDevGlow(ctx, shCx, dy + 12, 15, 'rgba(225, 232, 255, 0.20)', 'rgba(190, 196, 235, 0.06)');
    }
    if (spec.goldGlow) {
      drawDevGlow(ctx, shCx, dy + 18, 20, 'rgba(255, 226, 112, 0.20)', 'rgba(240, 188, 65, 0.05)');
    }
    if (spec.warmGlow) {
      drawDevGlow(ctx, shCx, dy + 26, 22, 'rgba(255, 206, 118, 0.18)', 'rgba(200, 130, 55, 0.05)');
    }
    if (spec.blueGlow) {
      drawDevGlow(ctx, dx + 12, dy + 12, 18, 'rgba(145, 220, 255, 0.22)', 'rgba(85, 165, 245, 0.06)');
    }
    if (spec.pinkGlow) {
      drawDevGlow(ctx, shCx, dy + 18, 24, 'rgba(245, 82, 190, 0.24)', 'rgba(180, 48, 160, 0.06)');
    }
    if (spec.violetGlow) {
      drawDevGlow(ctx, shCx, dy + 22, 20, 'rgba(185, 95, 255, 0.22)', 'rgba(130, 55, 210, 0.06)');
    }
    if (spec.djGlow) {
      drawDevGlow(ctx, shCx, dy + 20, 24, 'rgba(28, 230, 245, 0.24)', 'rgba(235, 38, 168, 0.08)');
    }

    ctx.drawImage(img, dx, dy);
    return;
  }

  p('#263e4a', 2, 4, wPx - 4, 24);
  p('#e40b9e', 6, 8, wPx - 12, 16);
}

// =========================================================================
// 5. FULL DEV_IS 쵸베리바 (超VeryBad) FACILITY RENDERER (Asymmetric Grand 21x15)
// =========================================================================
function drawDevChoberibaFacility(ctx, dev, doorsOpen = false) {
  const { x: dx, y: dy, w, h, shape, props, entrance } = dev;
  const cellAt = (lx, ly) => (lx < 0 || ly < 0 || lx >= w || ly >= h) ? '.' : shape[ly][lx];
  const isW = (lx, ly) => cellAt(lx, ly) === 'W';

  // PASS 1: Twilight Asphalt Street + West ReGLOSS Terrazzo Studio Deck + East FLOW GLOW Street-Club Concrete
  for (let ly = 0; ly < h; ly++) {
    for (let lx = 0; lx < w; lx++) {
      const ch = cellAt(lx, ly);
      if (ch !== 'G' && ch !== 'D') continue;
      drawDevFloorTile(ctx, dx + lx, dy + ly, lx, ly);
    }
  }

  // PASS 2: Cached 10-Tile Livehouse Sidewalk Block, Magenta Entry Runner, Yellow Crosswalk & Accent Mats
  ctx.drawImage(getDevStreetOverlayCanvas(), dx * 32, dy * 32);

  // PASS 2B: Soft Dynamic Drop Shadows from adjacent urban livehouse walls onto floor
  for (let ly = 0; ly < h; ly++) {
    for (let lx = 0; lx < w; lx++) {
      if (cellAt(lx, ly) !== 'G') continue;
      const left = (dx + lx) * 32;
      const top = (dy + ly) * 32;
      if (isW(lx, ly - 1)) {
        ctx.fillStyle = 'rgba(8, 12, 18, 0.34)';
        ctx.fillRect(left, top, 32, 4);
        ctx.fillStyle = 'rgba(8, 12, 18, 0.14)';
        ctx.fillRect(left, top + 4, 32, 3);
      }
      if (isW(lx - 1, ly)) {
        ctx.fillStyle = 'rgba(8, 12, 18, 0.22)';
        ctx.fillRect(left, top, 3, 32);
      }
      if (isW(lx + 1, ly)) {
        ctx.fillStyle = 'rgba(8, 12, 18, 0.22)';
        ctx.fillRect(left + 29, top, 3, 32);
      }
    }
  }

  // PASS 3: 8-Direction Auto-Bitmask Urban Slate-Teal & Neon-Tube Livehouse Compound Walls
  for (let ly = 0; ly < h; ly++) {
    for (let lx = 0; lx < w; lx++) {
      if (!isW(lx, ly)) continue;
      const gx = dx + lx;
      const gy = dy + ly;
      const wallBelow = isW(lx, ly + 1);
      const edges = {
        openN: !isW(lx, ly - 1),
        openS: !wallBelow,
        openW: !isW(lx - 1, ly),
        openE: !isW(lx + 1, ly),
        diagNW: !isW(lx - 1, ly - 1),
        diagNE: !isW(lx + 1, ly - 1),
        diagSW: !isW(lx - 1, ly + 1),
        diagSE: !isW(lx + 1, ly + 1),
      };
      if (wallBelow) drawDevWallRoofBitmask(ctx, gx, gy, edges);
      else drawDevWallFront(ctx, gx, gy, lx, ly, edges);
    }
  }

  // PASS 4: Y-Sorted 3-Building Complex (center choberiba_livehouse on top of annex seams!), Street Props & Member Fixtures
  const sorted = props.slice().sort((a, b) => (a.y - b.y) || ((a.zTie || 0) - (b.zTie || 0)) || (a.x - b.x));
  for (const pr of sorted) {
    drawDevProp(ctx, pr.kind, pr.x, pr.y, pr.span || 1);
  }

  // PASS 5: Clean Low-Slung Backstreet Steel Neon Gate Arch + Pixel-Exact Graffiti Roll-Up Shutter
  drawDevEntranceArch(ctx, entrance.x, entrance.y, doorsOpen);
}

window._DV_DEBUG = {
  get useForge() { return DEV_USE_FORGE; },
  get loaded() { return Object.keys(DEV_FORGE_IMAGES).length; },
  get total() { return Object.keys(DEV_FORGE_MANIFEST).length; },
  get failed() { return DEV_FORGE_FAILED.slice(); },
};
window.DEV_FORGE_MANIFEST = DEV_FORGE_MANIFEST;
window.whenDevAssetsReady = whenDevAssetsReady;
window.drawDevFloorTile = drawDevFloorTile;
window.drawDevWallFront = drawDevWallFront;
window.drawDevWallRoofBitmask = drawDevWallRoofBitmask;
window.drawDevEntranceArch = drawDevEntranceArch;
window.drawDevProp = drawDevProp;
window.drawDevChoberibaFacility = drawDevChoberibaFacility;
