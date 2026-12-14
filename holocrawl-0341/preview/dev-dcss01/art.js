// hololive DEV_IS Choberiba (DEV_IS 쵸베리바 · 超VeryBad) — Pure-1x gpt-6.3-astra 16-Bit Renderer
// 100% untouched pure-1x sprites (22/22: 6 seamless Shibuya livehouse walls + pixel-locked closed/open neon truss gate
// + dead-straight frontal "超VeryBad" twin livehouse + 6 official sidewalk props + 7 ReGLOSS/FLOW GLOW/bench props)
// + PixelCore 2D computed neon backstreet lighting & 16-bit Bayer additive neon blooms!

const DEV_FORGE_VERSION = '20261214-dev-63-v4';
const DEV_USE_FORGE = !/[?&]art=code\b/.test(location.search);

const DEV_FORGE_MANIFEST = {
  wall_face_0:              'assets/forge/wall_face_0.png',              // 32x22 seamless Shibuya livehouse wall
  wall_face_1:              'assets/forge/wall_face_1.png',
  wall_face_2:              'assets/forge/wall_face_2.png',
  wall_vert_0:              'assets/forge/wall_vert_0.png',              // 32x32 seamless concrete rooftop parapet
  wall_vert_1:              'assets/forge/wall_vert_1.png',
  wall_vert_2:              'assets/forge/wall_vert_2.png',
  choberiba_gate_arch:      'assets/forge/choberiba_gate_arch.png',      // 89x63 pixel-locked closed graffiti shutter gate
  choberiba_gate_arch_open: 'assets/forge/choberiba_gate_arch_open.png', // 89x63 pixel-locked open neon truss gate (outerDiffs=0)
  choberiba_livehouse:      'assets/forge/choberiba_livehouse.png',      // 111x105 dead-straight frontal 超VeryBad twin livehouse
  flowglow_shades_mascot:   'assets/forge/flowglow_shades_mascot.png',   // 32x39
  street_steam_vent:        'assets/forge/street_steam_vent.png',        // 32x35
  livehouse_a_frame:        'assets/forge/livehouse_a_frame.png',        // 24x30
  street_traffic_signal:    'assets/forge/street_traffic_signal.png',    // 12x68
  graffiti_utility_box:     'assets/forge/graffiti_utility_box.png',     // 25x47
  urban_cable_pole:         'assets/forge/urban_cable_pole.png',         // 41x76
  ao_manga_easel:           'assets/forge/ao_manga_easel.png',           // 69x37
  raden_art_gallery:        'assets/forge/raden_art_gallery.png',        // 55x56
  kanade_synth_stage:       'assets/forge/kanade_synth_stage.png',       // 67x35
  ririka_ceo_desk:          'assets/forge/ririka_ceo_desk.png',          // 78x42
  hajime_boombox_rig:       'assets/forge/hajime_boombox_rig.png',       // 67x62
  flowglow_dj_booth:        'assets/forge/flowglow_dj_booth.png',        // 68x37
  dev_street_bench:         'assets/forge/dev_street_bench.png',         // 68x29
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

function drawDevGlow(ctx, cx, cy, radius, innerCol, midCol, opts) {
  if (typeof HoloPixelLight !== 'undefined') {
    HoloPixelLight.drawGlow(ctx, cx, cy, radius, radius, [innerCol, midCol], opts);
    return;
  }
  ctx.save();
  if (opts && opts.blend) ctx.globalCompositeOperation = opts.blend;
  const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, radius);
  g.addColorStop(0, innerCol);
  g.addColorStop(0.55, midCol);
  g.addColorStop(1, 'rgba(228, 11, 158, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(Math.floor(cx - radius), Math.floor(cy - radius), Math.ceil(radius * 2), Math.ceil(radius * 2));
  ctx.restore();
}

function drawDevFootShadows(ctx, dx, baseY, segments, width = 0, mirror = false) {
  ctx.save();
  for (const [s0, s1] of segments) {
    const a = (mirror && width > 0) ? (width - 1 - s1) : s0;
    const b = (mirror && width > 0) ? (width - 1 - s0) : s1;
    const sw = Math.max(2, b - a + 1);
    const sx = Math.round(dx + a);
    ctx.fillStyle = 'rgba(8, 10, 18, 0.24)';
    ctx.fillRect(sx - 1, baseY - 1, sw + 2, 4);
    ctx.fillStyle = 'rgba(6, 8, 14, 0.44)';
    ctx.fillRect(sx, baseY, sw, 2);
  }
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

  // 2. North Livehouse Sidewalk Apron Directly Under & Fronting "超VeryBad" (x=204..468, y=134..224)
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

  // 3. Natural South Sidewalk Aprons Flanking the Promenade Below the Crosswalk (zero isolated bench boxes!)
  const drawSouthSidewalk = (x0, x1, y0, y1, tint) => {
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        const h = dvHash(x >> 1, y >> 1, 239);
        const pal = tint === 'pink'
          ? ['#443a4d', '#4b4054', '#3f3647', '#50455a']
          : ['#3b4552', '#424d5b', '#36404c', '#475361'];
        p(pal[h & 3], x, y);
      }
    }
    for (let x = x0 + 32; x < x1; x += 32) {
      p('#2c303c', x, y0, 1, y1 - y0);
      p('#5a6270', x + 1, y0, 1, y1 - y0);
    }
    for (let y = y0 + 32; y < y1; y += 32) {
      p('#2c303c', x0, y, x1 - x0, 1);
    }
    // Street-facing curbstone along north road edge (y0)
    p('#161b24', x0, y0 - 1, x1 - x0, 1);
    p('#8590a0', x0, y0, x1 - x0, 2);
    p(tint === 'pink' ? '#d9489f' : '#2ccde0', x0, y0 + 2, x1 - x0, 1);
  };
  drawSouthSidewalk(164, 306, 290, 360, 'pink');
  drawSouthSidewalk(366, 509, 290, 360, 'cyan');

  // 4. GLOWING MAGENTA-VIOLET LIVEHOUSE PROMENADE RUNNER aligned EXACTLY to choberiba_gate_arch's 53px doorway (x=310..362)!
  const avX0 = 310;
  const avX1 = 363;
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

  // 5. ICONIC BOLD YELLOW-AMBER PEDESTRIAN ZEBRA CROSSWALK & ROAD LINES (dev-choberiba-real.png!)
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

  // 6. Seated Member Accent Mats Directly UNDER Raden Vitrine (lx=2..3, ly=7) & FLOW GLOW DJ Booth (lx=17..18, ly=11)
  for (let y = 224; y <= 258; y++) {
    for (let x = 62; x <= 130; x++) {
      const border = (x <= 64 || x >= 128 || y <= 226 || y >= 256);
      const gold = (x === 66 || x === 126 || y === 228 || y === 254);
      if (border) p('#2b151e', x, y);
      else if (gold) p('#c79f44', x, y);
      else p(((x + y) & 3) === 0 ? '#6e2334' : '#5e1d2c', x, y);
    }
  }
  for (let y = 354; y <= 386; y++) {
    for (let x = 540; x <= 612; x++) {
      const outer = (x <= 541 || x >= 611 || y <= 355 || y >= 385);
      const neon = (x === 543 || x === 609 || y === 357 || y === 383);
      if (outer) p('#121a24', x, y);
      else if (neon) p(((x + y) & 8) ? '#2ce0f0' : '#e436a6', x, y);
      else p(((x >> 3) + (y >> 3)) & 1 ? '#222e3b' : '#293747', x, y);
    }
  }

  cachedDevOverlay = c;
  return c;
}

// =========================================================================
// 2. 16-BIT SHIBUYA LIVEHOUSE COMPOUND WALLS (gpt-6.3-astra Seamless 6 Tiles)
// =========================================================================
const DV_HORIZ_DECK_CACHE = [];
function getDevHorizDeckStrip(variantIdx) {
  const idx = ((variantIdx % 3) + 3) % 3;
  if (DV_HORIZ_DECK_CACHE[idx]) return DV_HORIZ_DECK_CACHE[idx];
  const vImg = dvForgeImg(`wall_vert_${idx}`);
  if (!vImg) return null;
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 22;
  const ictx = c.getContext('2d');
  ictx.imageSmoothingEnabled = false;
  ictx.translate(0, 22);
  ictx.rotate(-Math.PI / 2);
  ictx.drawImage(vImg, 5, 0, 22, 32, 0, 0, 22, 32);
  DV_HORIZ_DECK_CACHE[idx] = c;
  return c;
}

function drawDevParapetDeck(ctx, left, top, w, h, gx, gy) {
  if (h <= 12) {
    const hStrip = getDevHorizDeckStrip(gx);
    if (hStrip) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(hStrip, 0, 6, Math.min(32, w), h, left, top, Math.min(32, w), h);
      return true;
    }
  } else {
    const vImg = dvForgeImg(`wall_vert_${((gy % 3) + 3) % 3}`);
    if (vImg) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(vImg, 5, 0, 22, Math.min(32, h), left, top, 22, Math.min(32, h));
      if (w > 22) ctx.drawImage(vImg, 5, 0, Math.min(22, w - 22), Math.min(32, h), left + 22, top, Math.min(22, w - 22), Math.min(32, h));
      return true;
    }
  }
  return false;
}

function drawDevWallFront(ctx, gx, gy, lx, ly, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  const openN = !edges || edges.openN !== false;
  const openW = Boolean(edges && edges.openW);
  const openE = Boolean(edges && edges.openE);

  // Top 10px: 6.3 Rotated Seamless Rooftop Parapet Deck + Brushed Steel Coping
  if (!drawDevParapetDeck(ctx, left, top, 32, 10, gx, gy)) {
    p('#121922', 0, 0, 32, 10);
    p('#262436', 0, 1, 32, 8);
    for (let rx = 0; rx < 32; rx += 8) {
      p('#362948', rx + 1, 2, 6, 6);
      p('#151722', rx, 2, 1, 7);
    }
  }
  const trimCol = ((gx + gy) & 1) === 0 ? '#cc2d96' : '#1eb8c9';
  if (openN) {
    p('#0b1018', 0, 0, 32, 1);
    p('#8b98a6', 0, 1, 32, 1);
    p('#687682', 0, 2, 32, 1);
    p(trimCol, 0, 3, 32, 1);
    for (let j = 8; j < 32; j += 8) p('#263e4a', j, 1, 1, 2);
  }
  if (openW) { p('#0b1018', 0, 0, 1, 10); p('#8b98a6', 1, 0, 2, 10); p(trimCol, 3, 0, 1, 10); }
  if (openE) { p(trimCol, 28, 0, 1, 10); p('#8b98a6', 29, 0, 2, 10); p('#0b1018', 31, 0, 1, 10); }

  // Bottom 22px (y=10..31): Astra 6.3 Seamless Shibuya Livehouse Wall (wall_face_0..2)
  const faceImg = dvForgeImg(`wall_face_${((lx % 3) + 3) % 3}`);
  if (faceImg) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(faceImg, left, top + 10);
    if (openW) p('#080c12', 0, 10, 1, 22);
    if (openE) p('#080c12', 31, 10, 1, 22);
    return;
  }

  // Code fallback (?art=code)
  const r = dvRng(dvHash(gx, gy, 541));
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
  const courses = [{ y: 13, h: 6, w: 16, off: 0 }, { y: 20, h: 5, w: 16, off: 8 }];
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
  const vImg = dvForgeImg(`wall_vert_${((gy % 3) + 3) % 3}`);

  // Direct 1-tile vertical parapet wall: draw full seamless 6.3 wall_vert_0..2!
  if (!openN && !openS && openW && openE && vImg) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(vImg, left, top);
    return;
  }

  // Corners & L-junctions: 6.3 rooftop parapet deck + brushed steel coping & pink/cyan neon inner trim
  if (!drawDevParapetDeck(ctx, left, top, 32, 32, gx, gy)) {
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
// 3. PIXEL-LOCKED SHIBUYA BACKSTREET NEON TRUSS GATE ARCH (89x63 pure 1x)
//    Closed graffiti roll-up shutter / Open walkthrough (outerDiffs=0, centerA(open)=0!)
// =========================================================================
function drawDevEntranceArch(ctx, gx, gy, doorsOpen) {
  const ox = gx * 32;
  const oy = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

  const gateImg = dvForgeImg(doorsOpen ? 'choberiba_gate_arch_open' : 'choberiba_gate_arch');
  if (gateImg) {
    const gx0 = Math.round(ox + (32 - gateImg.naturalWidth) / 2); // ox - 28 (localX = 292)
    const gy0 = Math.round(oy + 32 - gateImg.naturalHeight);      // oy - 31 (localY = 417)

    // Seamless magenta promenade floor directly inside the 53px open doorway (x=18..70 -> localX=310..362)
    for (let y = 18; y < 63; y++) {
      const localY = 448 + (gy0 + y - oy);
      for (let x = 18; x < 71; x++) {
        const localX = 292 + x;
        const h = dvHash(localX >> 1, localY >> 1, 313);
        p(['#624269', '#6a4871', '#5a3d61', '#704d78'][h & 3], gx0 + x, gy0 + y, 1, 1);
      }
      if ((localY - 286) % 16 === 0) {
        p('#422a47', gx0 + 18, gy0 + y, 53, 1);
      } else if ((localY - 286) % 16 === 1) {
        p('#80598a', gx0 + 18, gy0 + y, 53, 1);
      }
      p('#e436a6', gx0 + 18, gy0 + y, 1, 1);
      p('#2ce0f0', gx0 + 70, gy0 + y, 1, 1);
    }

    drawDevFootShadows(ctx, gx0, oy + 31, doorsOpen ? [[0, 17], [71, 88]] : [[0, 88]]);
    ctx.drawImage(gateImg, gx0, gy0);
    return;
  }

  // Minimal clean code fallback (?art=code)
  p('#263e4a', ox - 24, oy - 24, 80, 14);
  p('#e42ea6', ox - 20, oy - 20, 36, 3);
  p('#1ce0ee', ox + 16, oy - 20, 36, 3);
  p('#2c3c4a', ox - 24, oy - 10, 14, 42);
  p('#2c3c4a', ox + 42, oy - 10, 14, 42);
  if (!doorsOpen) p('#435463', ox - 10, oy - 10, 52, 42);
}

// =========================================================================
// 4. PURE-1x DEV_IS CHOBERIBA LIVEHOUSE, STREET & MEMBER RENDERER (14 PROPS)
//    (Pixel-Measured 2-Tier Multi-Segment Grounded Contact Shadows!)
// =========================================================================
function drawDevProp(ctx, kind, gx, gy, span = 1, dxExtra = 0, mirror = false) {
  const ox = gx * 32;
  const oy = gy * 32;
  const wPx = span * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(ox + x, oy + y, w, h); };

  const MAP = {
    'choberiba-livehouse':    { key: 'choberiba_livehouse',    baseOff: 31, dxOff: 0, foot: [[0, 109]] },
    'flowglow-shades-mascot': { key: 'flowglow_shades_mascot', baseOff: 30, dxOff: 0, foot: [[0, 31]] },
    'street-steam-vent':      { key: 'street_steam_vent',      baseOff: 30, dxOff: 0, foot: [[0, 28]] },
    'livehouse-a-frame':      { key: 'livehouse_a_frame',      baseOff: 30, dxOff: 0, foot: [[0, 23]] },
    'street-traffic-signal':  { key: 'street_traffic_signal',  baseOff: 30, dxOff: 6, foot: [[2, 9]] },
    'graffiti-utility-box':   { key: 'graffiti_utility_box',   baseOff: 30, dxOff: 2, foot: [[0, 24]] },
    'urban-cable-pole':       { key: 'urban_cable_pole',       baseOff: 30, dxOff: 0, foot: [[10, 29]] },
    'ao-manga-easel':         { key: 'ao_manga_easel',         baseOff: 30, dxOff: 0, foot: [[1, 16], [35, 45], [53, 56], [64, 68]] },
    'raden-art-gallery':      { key: 'raden_art_gallery',      baseOff: 30, dxOff: 0, foot: [[1, 7], [46, 52]] },
    'kanade-synth-stage':     { key: 'kanade_synth_stage',     baseOff: 30, dxOff: 0, foot: [[5, 13], [31, 40], [47, 66]] },
    'ririka-ceo-desk':        { key: 'ririka_ceo_desk',        baseOff: 30, dxOff: 0, foot: [[6, 71]] },
    'hajime-boombox-rig':     { key: 'hajime_boombox_rig',     baseOff: 30, dxOff: 0, foot: [[0, 66]] },
    'flowglow-dj-booth':      { key: 'flowglow_dj_booth',      baseOff: 30, dxOff: 0, foot: [[0, 67]] },
    'dev-street-bench':       { key: 'dev_street_bench',       baseOff: 28, dxOff: 0, foot: [[0, 12], [55, 67]] },
  };

  const spec = MAP[kind];
  if (!spec) return;
  const img = dvForgeImg(spec.key);
  if (img) {
    const dx = Math.round(ox + (wPx - img.naturalWidth) / 2) + (spec.dxOff || 0) + dxExtra;
    const dy = Math.round(oy + spec.baseOff - img.naturalHeight);
    if (spec.foot) {
      drawDevFootShadows(ctx, dx, oy + spec.baseOff, spec.foot, img.naturalWidth, mirror);
    }
    if (mirror) {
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

  p('#263e4a', 2, 4, wPx - 4, 24);
  p('#e40b9e', 6, 8, wPx - 12, 16);
}

// =========================================================================
// 5. PIXELCORE 2D COMPUTED SHIBUYA NEON LIVEHOUSE LIGHTING + ADDITIVE BLOOMS
// =========================================================================
function applyDevPixelCoreLighting(ctx, dev, doorsOpen) {
  if (typeof HoloPixelLight === 'undefined' || typeof HoloPixelLight.applyComputedLightMap !== 'function') {
    return;
  }
  const { x: hx, y: hy, w, h, shape, props, entrance } = dev;

  // Strict shape tile mask: 0=outside street (untouched), 1=wall (bounce only), 2=interior floor/props
  const tileMask = new Uint8Array(w * h);
  for (let ly = 0; ly < h; ly++) {
    for (let lx = 0; lx < w; lx++) {
      const ch = shape[ly][lx];
      tileMask[ly * w + lx] = (ch === 'G' || ch === 'D') ? 2 : (ch === 'W' ? 1 : 0);
    }
  }

  const spotlights = [];
  const points = [];

  for (const pr of props) {
    const cx = pr.x * 32 + ((pr.span || 1) * 32) / 2;
    const cy = pr.y * 32;

    if (pr.kind === 'choberiba-livehouse') {
      // Hero "超VeryBad" Left Hot-Pink Neon Sign + Right Electric-Cyan Piano LED Balcony!
      points.push({ x: cx - 22, y: cy - 30, rx: 102, ry: 84, color: [1.44, 0.48, 1.16], intensity: 0.92, soft: true });
      points.push({ x: cx + 28, y: cy - 22, rx: 92, ry: 78, color: [0.42, 1.32, 1.48], intensity: 0.88, soft: true });
      // Bright sidewalk stage landing pool across the entire livehouse front apron & mascot row
      points.push({ x: cx, y: cy + 26, rx: 132, ry: 60, color: [1.14, 0.92, 1.32], intensity: 0.56, soft: true });
      // Downward neon wash cones from the pink "超VeryBad" marquee & cyan piano balcony onto the sidewalk
      spotlights.push({
        sx: cx - 22, sy: cy - 26, tx: cx - 32, ty: cy + 44,
        rNear: 14, rFar: 46, overshoot: 18,
        color: [1.38, 0.44, 1.12], intensity: 0.58,
        coreColor: [1.48, 0.96, 1.36], coreIntensity: 0.28, coreWidth: 0.42,
      });
      spotlights.push({
        sx: cx + 26, sy: cy - 18, tx: cx + 32, ty: cy + 44,
        rNear: 14, rFar: 44, overshoot: 18,
        color: [0.38, 1.28, 1.44], intensity: 0.56,
        coreColor: [0.96, 1.44, 1.52], coreIntensity: 0.26, coreWidth: 0.42,
      });
    } else if (pr.kind === 'urban-cable-pole') {
      // Symmetrical blazing magenta diamond star streetlamps shooting concert beams onto "超VeryBad"!
      const isEast = pr.x > hx + 10;
      const sx = cx + (isEast ? -12 : 12);
      const sy = cy - 4;
      points.push({ x: sx, y: sy, rx: 52, ry: 52, color: [1.42, 0.54, 1.30], intensity: 0.92, soft: false });
      const liveCx = (hx + 10) * 32 + 16 + (isEast ? 18 : -18);
      const liveCy = (hy + 5) * 32 - 22;
      spotlights.push({
        sx, sy, tx: liveCx, ty: liveCy,
        rNear: 8, rFar: 44, overshoot: 24,
        color: isEast ? [0.68, 1.06, 1.46] : [1.34, 0.54, 1.32], intensity: 0.78,
        coreColor: [1.40, 1.24, 1.50], coreIntensity: 0.44, coreWidth: 0.42,
      });
    } else if (pr.kind === 'flowglow-shades-mascot') {
      points.push({ x: cx + 8, y: cy + 4, rx: 54, ry: 48, color: [1.44, 0.38, 0.68], intensity: 0.78, soft: false });
    } else if (pr.kind === 'street-traffic-signal') {
      // Iconic yellow PLAY(▶) pedestrian crossing signal casting amber + cyan pool without bleaching the ▶ arrow!
      points.push({ x: cx + 6, y: cy - 26, rx: 48, ry: 48, color: [1.26, 1.02, 0.48], intensity: 0.54, soft: true });
      points.push({ x: cx + 6, y: cy + 24, rx: 72, ry: 46, color: [1.14, 1.08, 0.74], intensity: 0.52, soft: true });
    } else if (pr.kind === 'livehouse-a-frame') {
      points.push({ x: cx, y: cy + 12, rx: 42, ry: 34, color: [0.46, 1.26, 1.42], intensity: 0.56, soft: true });
    } else if (pr.kind === 'ao-manga-easel') {
      points.push({ x: cx - 10, y: cy + 2, rx: 68, ry: 52, color: [1.04, 1.14, 1.32], intensity: 0.56, soft: true });
    } else if (pr.kind === 'raden-art-gallery') {
      points.push({ x: cx, y: cy - 4, rx: 72, ry: 60, color: [1.38, 1.04, 0.50], intensity: 0.86, soft: true });
    } else if (pr.kind === 'kanade-synth-stage') {
      points.push({ x: cx, y: cy + 4, rx: 72, ry: 54, color: [1.38, 1.20, 0.52], intensity: 0.80, soft: true });
    } else if (pr.kind === 'ririka-ceo-desk') {
      points.push({ x: cx, y: cy + 4, rx: 72, ry: 54, color: [1.32, 0.52, 1.14], intensity: 0.48, soft: true });
    } else if (pr.kind === 'hajime-boombox-rig') {
      points.push({ x: cx, y: cy - 4, rx: 74, ry: 62, color: [1.16, 0.70, 1.48], intensity: 0.80, soft: true });
    } else if (pr.kind === 'flowglow-dj-booth') {
      points.push({ x: cx - 16, y: cy + 4, rx: 64, ry: 52, color: [1.40, 0.48, 1.18], intensity: 0.72, soft: true });
      points.push({ x: cx + 16, y: cy + 4, rx: 64, ry: 52, color: [0.42, 1.32, 1.46], intensity: 0.72, soft: true });
    }
  }

  // South Neon Truss Gate Arch: left hot-pink neon pillar + right electric-cyan pillar + 3 overhead stage beams!
  if (entrance) {
    const gx = entrance.x * 32 + 16;
    const gy = entrance.y * 32;
    points.push({ x: gx - 30, y: gy + 4, rx: 58, ry: 50, color: [1.42, 0.46, 1.14], intensity: 0.82, soft: false });
    points.push({ x: gx + 30, y: gy + 4, rx: 58, ry: 50, color: [0.40, 1.32, 1.46], intensity: 0.82, soft: false });
    points.push({ x: gx, y: gy - 12, rx: 74, ry: 48, color: [1.18, 0.94, 1.32], intensity: doorsOpen ? 0.68 : 0.54, soft: true });
    // Overhead gate truss mini-spotlights washing down into the entrance doorway
    spotlights.push({
      sx: gx - 16, sy: gy - 16, tx: gx - 12, ty: gy + 28,
      rNear: 5, rFar: 20, overshoot: 8,
      color: [1.38, 0.50, 1.18], intensity: 0.54,
      coreColor: [1.46, 1.12, 1.42], coreIntensity: 0.28, coreWidth: 0.40,
    });
    spotlights.push({
      sx: gx + 16, sy: gy - 16, tx: gx + 12, ty: gy + 28,
      rNear: 5, rFar: 20, overshoot: 8,
      color: [0.42, 1.30, 1.46], intensity: 0.54,
      coreColor: [1.12, 1.46, 1.52], coreIntensity: 0.28, coreWidth: 0.40,
    });
  }

  const interiorRects = entrance ? [{
    x0: (entrance.x - hx) * 32 - 10,
    y0: (entrance.y - hy) * 32 - 13,
    x1: (entrance.x - hx) * 32 + 43,
    y1: (entrance.y - hy) * 32 + 32,
  }] : null;

  HoloPixelLight.applyComputedLightMap(ctx, { x: hx * 32, y: hy * 32, w: w * 32, h: h * 32 }, {
    ambient: [0.64, 0.68, 0.78],
    bayerSteps: 5,
    landBloom: 0.15,
    maxAdd: 1.55,
    shoulderStart: 210,
    shoulderKnee: 102,
    tileMask,
    tileCols: w,
    tileRows: h,
    tileSize: 32,
    wallLightGain: 0.62,
    interiorRects,
    spotlights,
    points,
  });
}

function drawDevVolumetricBeam(ctx, sx, sy, tx, ty, rNear, rFar, overshoot, outerStops, coreStops) {
  const vx = tx - sx;
  const vy = ty - sy;
  const dist = Math.max(1, Math.hypot(vx, vy));
  const ux = vx / dist;
  const uy = vy / dist;
  const px = -uy;
  const py = ux;

  const exO = tx + ux * overshoot;
  const eyO = ty + uy * overshoot;
  const ptsOuter = [
    [sx + px * rNear, sy + py * rNear],
    [exO + px * rFar, eyO + py * rFar],
    [exO - px * rFar, eyO - py * rFar],
    [sx - px * rNear, sy - py * rNear],
  ];
  HoloPixelLight.drawBeam(ctx, ptsOuter, sx, sy, exO, eyO, outerStops, { fadeToZero: true, blend: 'lighter' });

  if (coreStops) {
    const exC = tx + ux * Math.round(overshoot * 0.45);
    const eyC = ty + uy * Math.round(overshoot * 0.45);
    const ptsCore = [
      [sx + px * (rNear * 0.48), sy + py * (rNear * 0.48)],
      [exC + px * (rFar * 0.40), eyC + py * (rFar * 0.40)],
      [exC - px * (rFar * 0.40), eyC - py * (rFar * 0.40)],
      [sx - px * (rNear * 0.48), sy - py * (rNear * 0.48)],
    ];
    HoloPixelLight.drawBeam(ctx, ptsCore, sx, sy, exC, eyC, coreStops, { fadeToZero: true, blend: 'lighter' });
  }
}

function drawDevNeonBlooms(ctx, dev) {
  if (typeof HoloPixelLight === 'undefined') return;
  const { x: hx, y: hy, props, entrance } = dev;

  for (const pr of props) {
    const cx = pr.x * 32 + ((pr.span || 1) * 32) / 2;
    const cy = pr.y * 32;
    if (pr.kind === 'choberiba-livehouse') {
      // Crisp 16-bit Bayer additive neon sign halo (keeps "超VeryBad" lettering sharp!) + downward marquee light wash
      HoloPixelLight.drawGlow(ctx, cx - 20, cy - 28, 42, 20, [
        'rgba(255, 86, 208, 0.21)',
        'rgba(218, 36, 164, 0.11)',
        'rgba(162, 22, 126, 0.04)',
      ], { blend: 'lighter' });
      HoloPixelLight.drawGlow(ctx, cx + 28, cy - 22, 36, 18, [
        'rgba(78, 246, 255, 0.22)',
        'rgba(28, 192, 226, 0.11)',
        'rgba(18, 134, 180, 0.04)',
      ], { blend: 'lighter' });
      // Subtle downward neon marquee spill onto sidewalk
      drawDevVolumetricBeam(
        ctx, cx - 20, cy - 16, cx - 26, cy + 36, 12, 34, 12,
        ['rgba(248, 72, 196, 0.18)', 'rgba(202, 36, 156, 0.10)', 'rgba(148, 22, 120, 0.04)'],
        null
      );
      drawDevVolumetricBeam(
        ctx, cx + 26, cy - 12, cx + 30, cy + 36, 11, 32, 12,
        ['rgba(52, 238, 252, 0.17)', 'rgba(26, 178, 214, 0.09)', 'rgba(16, 122, 168, 0.04)'],
        null
      );
    } else if (pr.kind === 'urban-cable-pole') {
      // Blazing twin volumetric concert beams centered directly on each magenta diamond star lantern!
      const isEast = pr.x > hx + 10;
      const sx = cx + (isEast ? -12 : 12);
      const sy = cy - 4;
      const tx = (hx + 10) * 32 + 16 + (isEast ? 22 : -22);
      const ty = (hy + 5) * 32 - 22;

      const outerStops = isEast
        ? ['rgba(94, 226, 255, 0.30)', 'rgba(136, 112, 250, 0.19)', 'rgba(84, 58, 210, 0.08)']
        : ['rgba(255, 110, 224, 0.32)', 'rgba(210, 60, 214, 0.20)', 'rgba(148, 32, 182, 0.08)'];
      const coreStops = isEast
        ? ['rgba(242, 252, 255, 0.42)', 'rgba(182, 230, 255, 0.22)', 'rgba(138, 168, 255, 0.07)']
        : ['rgba(255, 240, 255, 0.42)', 'rgba(252, 174, 240, 0.22)', 'rgba(218, 102, 226, 0.07)'];

      drawDevVolumetricBeam(ctx, sx, sy, tx, ty, 6.5, 32, 18, outerStops, coreStops);

      // Blazing 2-tier additive magenta star lamp core + crisp 1x cross-glint centered on the diamond star
      drawDevGlow(ctx, sx, sy, 22, 'rgba(255, 120, 228, 0.40)', 'rgba(212, 38, 188, 0.13)', { blend: 'lighter' });
      drawDevGlow(ctx, sx, sy, 9, 'rgba(255, 248, 255, 0.66)', 'rgba(250, 174, 240, 0.24)', { blend: 'lighter' });
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255, 250, 255, 0.74)';
      ctx.fillRect(Math.round(sx) - 3, Math.round(sy), 7, 1);
      ctx.fillRect(Math.round(sx), Math.round(sy) - 3, 1, 7);
      ctx.restore();
    } else if (pr.kind === 'street-traffic-signal') {
      // Crisp amber-cyan halo keeping the yellow housing & cyan PLAY(▶) triangle razor-sharp!
      drawDevGlow(ctx, cx + 6, cy - 25, 18, 'rgba(110, 244, 255, 0.20)', 'rgba(255, 204, 72, 0.09)', { blend: 'lighter' });
    } else if (pr.kind === 'flowglow-shades-mascot') {
      drawDevGlow(ctx, cx + 10, cy + 4, 20, 'rgba(255, 72, 138, 0.34)', 'rgba(205, 24, 86, 0.12)', { blend: 'lighter' });
    } else if (pr.kind === 'ao-manga-easel') {
      // Warm-blue articulated drafting lamp cone shining down onto Ao's manga pages (preserves ink lines!)
      drawDevVolumetricBeam(
        ctx, cx - 23, cy, cx - 12, cy + 20, 2.5, 12, 4,
        ['rgba(232, 246, 255, 0.18)', 'rgba(148, 204, 255, 0.10)', 'rgba(92, 152, 240, 0.04)'],
        null
      );
      drawDevGlow(ctx, cx - 23, cy - 1, 8, 'rgba(255, 250, 232, 0.30)', 'rgba(168, 216, 255, 0.10)', { blend: 'lighter' });
    } else if (pr.kind === 'raden-art-gallery') {
      drawDevGlow(ctx, cx, cy - 6, 26, 'rgba(255, 214, 118, 0.24)', 'rgba(224, 148, 52, 0.08)', { blend: 'lighter' });
    } else if (pr.kind === 'kanade-synth-stage') {
      drawDevGlow(ctx, cx, cy + 6, 24, 'rgba(255, 232, 122, 0.24)', 'rgba(238, 178, 56, 0.08)', { blend: 'lighter' });
    } else if (pr.kind === 'hajime-boombox-rig') {
      drawDevGlow(ctx, cx, cy - 4, 26, 'rgba(196, 118, 255, 0.26)', 'rgba(138, 56, 232, 0.09)', { blend: 'lighter' });
    } else if (pr.kind === 'flowglow-dj-booth') {
      // Crossing mini pink & cyan street-club uplight beams behind FLOW GLOW DJ turntables!
      drawDevVolumetricBeam(
        ctx, cx - 22, cy + 12, cx + 12, cy - 22, 4, 16, 8,
        ['rgba(255, 76, 200, 0.28)', 'rgba(212, 36, 164, 0.14)', 'rgba(155, 22, 128, 0.05)'],
        ['rgba(255, 232, 250, 0.32)', 'rgba(246, 142, 220, 0.14)', 'rgba(196, 68, 176, 0.04)']
      );
      drawDevVolumetricBeam(
        ctx, cx + 22, cy + 12, cx - 12, cy - 22, 4, 16, 8,
        ['rgba(58, 244, 255, 0.28)', 'rgba(26, 186, 224, 0.14)', 'rgba(16, 128, 178, 0.05)'],
        ['rgba(232, 254, 255, 0.32)', 'rgba(146, 242, 255, 0.14)', 'rgba(64, 198, 232, 0.04)']
      );
      drawDevGlow(ctx, cx - 18, cy + 10, 16, 'rgba(255, 84, 202, 0.30)', 'rgba(205, 32, 152, 0.10)', { blend: 'lighter' });
      drawDevGlow(ctx, cx + 18, cy + 10, 16, 'rgba(68, 244, 255, 0.30)', 'rgba(26, 184, 222, 0.10)', { blend: 'lighter' });
    }
  }

  // South Gate Arch: blazing pink/cyan truss pillar blooms + 3 overhead mini-stage spotlight beams!
  if (entrance) {
    const gx = entrance.x * 32 + 16;
    const gy = entrance.y * 32;
    drawDevVolumetricBeam(
      ctx, gx - 18, gy - 15, gx - 12, gy + 24, 3.5, 15, 6,
      ['rgba(255, 88, 204, 0.28)', 'rgba(218, 42, 168, 0.14)', 'rgba(154, 24, 128, 0.05)'],
      ['rgba(255, 238, 252, 0.30)', 'rgba(246, 154, 224, 0.14)', 'rgba(196, 72, 178, 0.04)']
    );
    drawDevVolumetricBeam(
      ctx, gx, gy - 15, gx, gy + 24, 3.5, 14, 6,
      ['rgba(248, 228, 255, 0.26)', 'rgba(196, 152, 255, 0.13)', 'rgba(136, 92, 224, 0.04)'],
      null
    );
    drawDevVolumetricBeam(
      ctx, gx + 18, gy - 15, gx + 12, gy + 24, 3.5, 15, 6,
      ['rgba(68, 244, 255, 0.28)', 'rgba(28, 188, 228, 0.14)', 'rgba(18, 128, 182, 0.05)'],
      ['rgba(236, 254, 255, 0.30)', 'rgba(148, 242, 255, 0.14)', 'rgba(68, 202, 236, 0.04)']
    );
    drawDevGlow(ctx, gx - 31, gy + 4, 18, 'rgba(255, 90, 204, 0.40)', 'rgba(218, 34, 160, 0.13)', { blend: 'lighter' });
    drawDevGlow(ctx, gx + 31, gy + 4, 18, 'rgba(76, 246, 255, 0.40)', 'rgba(28, 190, 228, 0.13)', { blend: 'lighter' });
  }
}

// =========================================================================
// 6. FULL DEV_IS 쵸베리바 (超VeryBad) FACILITY RENDERER (Asymmetric Grand 21x15)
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

  // PASS 2: Cached Livehouse North/South Sidewalks, 53px Magenta Promenade, Yellow Crosswalk & Seated Member Mats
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

  // PASS 3: 8-Direction Auto-Bitmask 6.3 Seamless Urban Slate-Teal & Neon-Tube Livehouse Compound Walls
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

  // PASS 4: Y-Sorted Livehouse Centerpiece, Official Sidewalk Props & ReGLOSS/FLOW GLOW Member Installations
  const sorted = props.slice().sort((a, b) => (a.y - b.y) || ((a.zTie || 0) - (b.zTie || 0)) || (a.x - b.x));
  for (const pr of sorted) {
    const mirror = pr.kind === 'urban-cable-pole' && pr.x > dx + 10;
    drawDevProp(ctx, pr.kind, pr.x, pr.y, pr.span || 1, 0, mirror);
  }

  // PASS 5: Pixel-Locked Backstreet Neon Truss Gate Arch (Closed Graffiti Shutter / Open Promenade Walkthrough)
  drawDevEntranceArch(ctx, entrance.x, entrance.y, doorsOpen);

  // PASS 6: PixelCore 2D Computed Shibuya Neon Livehouse Lighting (lit = albedo * (ambient + sum lights) + bloom.land)
  applyDevPixelCoreLighting(ctx, dev, doorsOpen);

  // PASS 7: Additive 16-Bit Bayer Neon Blooms on Livehouse Signs, Star Lamps, Signals & Gate Pillars
  drawDevNeonBlooms(ctx, dev);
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
