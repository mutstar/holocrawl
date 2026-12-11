// Gen 6 Secret Society holoX Hideout (6기생 비밀결사 holoX 아지트) — Pure-1x Astra 16-Bit Renderer
// 100% untouched pure-1x sprites (15/15) + 16-bit dark gunmetal armor deck, lavender circuit traces,
// octagonal obsidian & magenta-X command deck, Harmony Garden emerald lawn aprons,
// 8-direction auto-bitmask fortified dark-steel & neon-violet walls, and pixel-exact CAUTION blast shutter!

const HOLOX_FORGE_VERSION = '20261207-holox-v1';
const HOLOX_USE_FORGE = !/[?&]art=code\b/.test(location.search);

const HOLOX_FORGE_MANIFEST = {
  holox_base_dome:     'assets/forge/holox_base_dome.png',     // 130x110 (4-tile/3-tile center hero monument!)
  holox_gate_arch:     'assets/forge/holox_gate_arch.png',     // 108x72  (3-tile fortified bunker gate!)
  koyori_pup_pedestal: 'assets/forge/koyori_pup_pedestal.png', // 35x70
  plusmate_pedestal:   'assets/forge/plusmate_pedestal.png',   // 33x69
  pokobee_statue:      'assets/forge/pokobee_statue.png',      // 33x39
  steel_thruster_pod:  'assets/forge/steel_thruster_pod.png',  // 67x65
  pa_speaker_pole:     'assets/forge/pa_speaker_pole.png',     // 38x72
  crimson_hawk_flag:   'assets/forge/crimson_hawk_flag.png',   // 47x69
  holox_bollard_lamp:  'assets/forge/holox_bollard_lamp.png',  // 16x53
  laplus_throne:       'assets/forge/laplus_throne.png',       // 67x75
  lui_command_desk:    'assets/forge/lui_command_desk.png',    // 77x55
  koyori_lab_bench:    'assets/forge/koyori_lab_bench.png',    // 77x63
  chloe_orca_locker:   'assets/forge/chloe_orca_locker.png',   // 60x76
  iroha_katana_rack:   'assets/forge/iroha_katana_rack.png',   // 80x49
  holox_bench:         'assets/forge/holox_bench.png',         // 60x23 (compact human-scale!)
};

const HOLOX_FORGE_IMAGES = {};
const HOLOX_FORGE_FAILED = [];
let holoxForgeReadyPromise = null;

function resolveHoloxAssetUrl(relPath) {
  try {
    const scripts = document.getElementsByTagName('script');
    for (let i = scripts.length - 1; i >= 0; i--) {
      const src = scripts[i].src || '';
      if (/holox-dcss01\/art\.js/i.test(src)) {
        return new URL(relPath + '?v=' + HOLOX_FORGE_VERSION, src).href;
      }
    }
  } catch (e) { /* fallback */ }
  return relPath + '?v=' + HOLOX_FORGE_VERSION;
}

function whenHoloxAssetsReady(cb) {
  if (!HOLOX_USE_FORGE) {
    if (typeof cb === 'function') cb();
    return Promise.resolve();
  }
  if (!holoxForgeReadyPromise) {
    const entries = Object.entries(HOLOX_FORGE_MANIFEST);
    holoxForgeReadyPromise = Promise.all(entries.map(([key, rel]) => new Promise((resolve) => {
      const img = new Image();
      img.onload = () => { HOLOX_FORGE_IMAGES[key] = img; resolve(); };
      img.onerror = () => { HOLOX_FORGE_FAILED.push(rel); resolve(); };
      img.src = resolveHoloxAssetUrl(rel);
    })));
  }
  if (typeof cb === 'function') holoxForgeReadyPromise.then(cb);
  return holoxForgeReadyPromise;
}

function hxForgeImg(key) {
  if (!HOLOX_USE_FORGE) return null;
  const img = HOLOX_FORGE_IMAGES[key];
  return (img && img.complete && img.naturalWidth > 0) ? img : null;
}

function getHoloxForgeStats() {
  return {
    enabled: HOLOX_USE_FORGE,
    loaded: Object.keys(HOLOX_FORGE_IMAGES).length,
    total: Object.keys(HOLOX_FORGE_MANIFEST).length,
    failed: HOLOX_FORGE_FAILED.slice(),
  };
}

function hxHash(x, y, salt = 0) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(salt | 0, 2246822519)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function hxRng(seedInt) {
  let s = (seedInt >>> 0) || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawHoloxShadowEllipse(ctx, cx, cy, rx, ry, alpha = 0.32) {
  ctx.save();
  ctx.fillStyle = `rgba(10, 8, 16, ${alpha})`;
  for (let dy = -ry; dy <= ry; dy++) {
    const t = 1 - (dy * dy) / (ry * ry + 0.01);
    if (t < 0) continue;
    const dx = Math.round(Math.sqrt(t) * rx);
    ctx.fillRect(Math.round(cx - dx), Math.round(cy + dy), dx * 2 + 1, 1);
  }
  ctx.restore();
}

function drawHoloxGlow(ctx, cx, cy, radius, innerCol, midCol) {
  if (typeof HoloPixelLight !== 'undefined') {
    HoloPixelLight.drawGlow(ctx, cx, cy, radius, radius, [innerCol, midCol]);
    return;
  }
  ctx.save();
  const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, radius);
  g.addColorStop(0, innerCol);
  g.addColorStop(0.55, midCol);
  g.addColorStop(1, 'rgba(180, 90, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(Math.floor(cx - radius), Math.floor(cy - radius), Math.ceil(radius * 2), Math.ceil(radius * 2));
  ctx.restore();
}

// =========================================================================
// 1. DARK GUNMETAL SECRET-BASE ARMOR DECK + HARMONY GARDEN EMERALD LAWN PANELS
//    + OCTAGONAL PURPLE-X COMMAND HELIPAD & FORTIFIED CAUTION APPROACH AVENUE
// =========================================================================
const HX_DECK_CACHE = [];
function getHoloxDeckTile(v) {
  if (HX_DECK_CACHE[v]) return HX_DECK_CACHE[v];
  const r = hxRng(hxHash(v, 53, 701));
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const p = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

  // Large 32x32 dark gunmetal-slate fortress floor slabs (harmonized with holox_gate_arch #322f39 / #3c4359)
  const bases = ['#353342', '#393747', '#32303e', '#3c3a4b'];
  const base = bases[v & 3];
  p('#23212d', 0, 0, 32, 32);
  p(base, 1, 1, 30, 30);
  // Subtle machined armor panel bevel & corner rivets
  p('#484659', 1, 1, 30, 1);
  p('#444254', 1, 1, 1, 30);
  p('#2a2836', 1, 30, 30, 1);
  p('#2a2836', 30, 1, 1, 30);
  // Corner hex bolts (subtle)
  p('#5a586d', 3, 3, 1, 1);
  p('#5a586d', 28, 3, 1, 1);
  p('#5a586d', 3, 28, 1, 1);
  p('#5a586d', 28, 28, 1, 1);
  // Subtle surface scuffing & brushed steel texture
  for (let i = 0; i < 10; i++) {
    p(r() < 0.5 ? '#434154' : '#2d2b39', 3 + Math.floor(r() * 26), 3 + Math.floor(r() * 26), r() < 0.4 ? 2 : 1, 1);
  }
  HX_DECK_CACHE[v] = c;
  return c;
}

const HX_WING_CACHE = [];
function getHoloxWingTile(v) {
  if (HX_WING_CACHE[v]) return HX_WING_CACHE[v];
  const r = hxRng(hxHash(v, 71, 829));
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const p = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

  // Slightly deeper plum-charcoal interior command/lab wing slabs (visually differentiates West/East wings from central plaza!)
  const bases = ['#2d2a3a', '#312d3e', '#2a2736', '#332f42'];
  p('#1e1b28', 0, 0, 32, 32);
  p(bases[v & 3], 1, 1, 30, 30);
  p('#3e394f', 1, 1, 30, 1);
  p('#252230', 1, 30, 30, 1);
  // Subtle recessed inner seam
  if ((v & 3) === 0) {
    p('#24212e', 16, 2, 1, 28);
    p('#393548', 17, 2, 1, 28);
  }
  for (let i = 0; i < 8; i++) {
    p(r() < 0.5 ? '#3c374c' : '#25222f', 3 + Math.floor(r() * 26), 3 + Math.floor(r() * 26), 1, 1);
  }
  HX_WING_CACHE[v] = c;
  return c;
}

const HX_GRASS_CACHE = [];
function getHoloxGrassTile(v) {
  if (HX_GRASS_CACHE[v]) return HX_GRASS_CACHE[v];
  const r = hxRng(hxHash(v, 37, 419));
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const p = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

  // Rich twilight Harmony Garden emerald grass (seen in official Dengeki preview-hideout.jpg!)
  const base = (v & 1) ? '#3e6239' : '#43683d';
  p(base, 0, 0, 32, 32);
  for (let i = 0; i < 18; i++) {
    p(r() < 0.5 ? '#517a49' : '#32512e', Math.floor(r() * 30), Math.floor(r() * 30), r() < 0.35 ? 2 : 1, 1);
  }
  for (let i = 0; i < 5; i++) {
    const gx = 2 + Math.floor(r() * 27);
    const gy = 2 + Math.floor(r() * 27);
    p('#32512e', gx, gy + 1, 1, 2);
    p('#598650', gx + 1, gy, 1, 2);
  }
  HX_GRASS_CACHE[v] = c;
  return c;
}

function isHoloxSouthLawn(lx, ly) {
  // Two crisp emerald Harmony Garden turf panels flanking the south entry avenue (preview-hideout.jpg!)
  if (ly >= 10 && ly <= 11 && lx >= 5 && lx <= 7) return true;
  if (ly >= 10 && ly <= 11 && lx >= 13 && lx <= 16) return true;
  if (ly === 12 && (lx === 6 || lx === 7 || lx === 13 || lx === 14 || lx === 15)) return true;
  return false;
}

function drawHoloxFloorTile(ctx, gx, gy, lx, ly) {
  if (isHoloxSouthLawn(lx, ly)) {
    ctx.drawImage(getHoloxGrassTile(hxHash(gx, gy, 91) & 15), gx * 32, gy * 32);
  } else if (lx <= 4 || lx >= 16) {
    ctx.drawImage(getHoloxWingTile(hxHash(gx, gy, 83) & 15), gx * 32, gy * 32);
  } else {
    ctx.drawImage(getHoloxDeckTile(hxHash(gx, gy, 73) & 15), gx * 32, gy * 32);
  }
}

let cachedHoloxOverlay = null;
function getHoloxOverlayCanvas() {
  if (cachedHoloxOverlay) return cachedHoloxOverlay;
  const W = 21 * 32; // 672
  const H = 15 * 32; // 480
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const p = (col, x, y, w = 1, h = 1) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

  // 1. Crisp Auto-Edged Dark Steel Planter Curbs Framing EVERY Floor-to-Lawn Seam of Both South Emerald Turf Panels
  for (let ly = 9; ly <= 13; ly++) {
    for (let lx = 4; lx <= 17; lx++) {
      if (!isHoloxSouthLawn(lx, ly)) continue;
      const x0 = lx * 32;
      const y0 = ly * 32;
      if (!isHoloxSouthLawn(lx, ly - 1)) {
        p('#16141e', x0, y0 - 1, 32, 1);
        p('#58566d', x0, y0, 32, 2);
        p('#293d26', x0, y0 + 2, 32, 1);
      }
      if (!isHoloxSouthLawn(lx, ly + 1)) {
        p('#293d26', x0, y0 + 29, 32, 1);
        p('#58566d', x0, y0 + 30, 32, 2);
        p('#16141e', x0, y0 + 32, 32, 1);
      }
      if (!isHoloxSouthLawn(lx - 1, ly)) {
        p('#16141e', x0 - 1, y0, 1, 32);
        p('#58566d', x0, y0, 2, 32);
        p('#293d26', x0 + 2, y0, 1, 32);
      }
      if (!isHoloxSouthLawn(lx + 1, ly)) {
        p('#293d26', x0 + 29, y0, 1, 32);
        p('#58566d', x0 + 30, y0, 2, 32);
        p('#16141e', x0 + 32, y0, 1, 32);
      }
    }
  }

  // 2. Wing Transition Circuit Strips separating Central Fortress Plaza (lx=5..15) from West Ops (lx<=4) & East Lab/Guard (lx>=16)
  for (let y = 3 * 32; y < 12 * 32; y++) {
    p('#1b1824', 158, y, 1, 1);
    p('#4e4b5e', 159, y, 2, 1);
    p(((y >> 3) & 1) ? '#7b49a8' : '#3d2c54', 161, y, 1, 1);
    p('#1b1824', 162, y, 1, 1);
  }
  for (let y = 2 * 32; y < 10 * 32; y++) {
    p('#1b1824', 510, y, 1, 1);
    p(((y >> 3) & 1) ? '#7b49a8' : '#3d2c54', 511, y, 1, 1);
    p('#4e4b5e', 512, y, 2, 1);
    p('#1b1824', 514, y, 1, 1);
  }

  // 3. Central Fortified Approach Boulevard leading from South Bunker Gate (lx=10, x=308..364) straight to the holoX Dome Command Deck
  const avX0 = 308;
  const avX1 = 364;
  const avY0 = 228;
  const avY1 = 480;
  for (let y = avY0; y < avY1; y++) {
    for (let x = avX0; x < avX1; x++) {
      const h = hxHash(x >> 1, y >> 1, 317);
      const col = ['#454354', '#403e4f', '#4a485b', '#3d3b4b'][h & 3];
      p(col, x, y);
    }
  }
  for (let sy = avY0 + 16; sy < avY1; sy += 16) {
    p('#2b2938', avX0, sy, avX1 - avX0, 1);
    p('#58566b', avX0, sy + 1, avX1 - avX0, 1);
  }
  //Glowing stepped lavender-purple neon circuit edge strips along the main boulevard!
  for (let y = avY0; y < avY1; y++) {
    p('#1b1826', avX0 - 4, y, 1, 1);
    p('#56546a', avX0 - 3, y, 2, 1);
    p(((y >> 4) & 3) === 0 ? '#d89bff' : '#8f47c9', avX0 - 1, y, 1, 1);
    p(((y >> 4) & 3) === 0 ? '#d89bff' : '#8f47c9', avX1, y, 1, 1);
    p('#56546a', avX1 + 1, y, 2, 1);
    p('#1b1826', avX1 + 3, y, 1, 1);
  }
  // Subtle yellow-black CAUTION warning threshold bar right in front of the south gatehouse (y=396..402)
  for (let y = 396; y <= 402; y++) {
    for (let x = avX0 + 2; x < avX1 - 2; x++) {
      if (y === 396 || y === 402) p('#1b1824', x, y);
      else p((((x + y) >> 3) & 1) ? '#cfa434' : '#26232e', x, y);
    }
  }

  // 4. Horizontal Tactical Cross-Corridor linking West Ops Wing <-> Central Plaza <-> East Lab/Guard Wing (y=226..256)
  for (let y = 228; y < 254; y++) {
    for (let x = 162; x < 510; x++) {
      if (x >= avX0 && x < avX1) continue;
      const h = hxHash(x >> 1, y >> 1, 409);
      p(['#424052', '#3d3b4c', '#474558', '#3a3848'][h & 3], x, y);
    }
  }
  for (let x = 162; x < 510; x++) {
    if (x >= avX0 - 4 && x <= avX1 + 3) continue;
    p('#24212f', x, 227, 1, 1);
    p(((x >> 4) & 3) === 0 ? '#b774eb' : '#653a91', x, 228, 1, 1);
    p(((x >> 4) & 3) === 0 ? '#b774eb' : '#653a91', x, 253, 1, 1);
    p('#24212f', x, 254, 1, 1);
  }

  // 5. ICONIC OCTAGONAL OBSIDIAN & NEON-VIOLET "X" COMMAND DECK under the Giant holoX Base Dome (cx=336, cy=178, rx=98, ry=52)
  const cx = 336;
  const cy = 178;
  for (let y = cy - 56; y <= cy + 56; y++) {
    for (let x = cx - 102; x <= cx + 102; x++) {
      const ex = (x - cx) / 96;
      const ey = (y - cy) / 50;
      // Smooth chamfered octagon norm (blend of L_inf and L_1)
      const oct = Math.max(Math.abs(ex), Math.abs(ey), (Math.abs(ex) + Math.abs(ey)) * 0.72);
      if (oct > 1.0) continue;
      const h = hxHash(x, y, 521);
      if (oct > 0.96) {
        p('#14111d', x, y);
      } else if (oct > 0.90) {
        // Metallic beveled gunmetal octagon rim with corner caution hazard ticks
        const isDiag = Math.abs(Math.abs(ex) - Math.abs(ey)) < 0.25;
        if (isDiag) p((((x + y) >> 2) & 1) ? '#caa032' : '#26232e', x, y);
        else p((h & 1) ? '#5a586d' : '#4a485c', x, y);
      } else if (oct > 0.85) {
        // Glowing neon-lavender circuit trace ring
        p((h & 3) === 0 ? '#ecc8ff' : '#a84fe8', x, y);
      } else if (oct > 0.82) {
        p('#211d2e', x, y);
      } else {
        // Dark obsidian command helipad plate + bold subtle violet "X" floor inlay radiating under the dome!
        const diagDist1 = Math.abs(ex - ey);
        const diagDist2 = Math.abs(ex + ey);
        const onX = (diagDist1 < 0.11 || diagDist2 < 0.11) && oct > 0.18 && oct < 0.78;
        const onRing = Math.abs(oct - 0.62) < 0.035;
        if (onX) {
          p((diagDist1 < 0.04 || diagDist2 < 0.04) ? '#9e4cd6' : '#582e7d', x, y);
        } else if (onRing) {
          p('#6f5c87', x, y);
        } else {
          p((h % 7 === 0) ? '#292636' : '#2f2c3d', x, y);
        }
      }
    }
  }

  // 6. Royal Sovereign Purple-and-Gold Carpet Runner Seated Under & In Front of Laplus's Command Throne (lx=2..3, ly=5)
  for (let y = 160; y <= 214; y++) {
    for (let x = 64; x <= 128; x++) {
      const border = (x <= 66 || x >= 126 || y <= 162 || y >= 212);
      const inner = (x === 68 || x === 124 || y === 164 || y === 210);
      if (border) p('#241230', x, y);
      else if (inner) p('#c49c48', x, y);
      else p(((x + y) & 3) === 0 ? '#572870' : '#4a2061', x, y);
    }
  }

  cachedHoloxOverlay = c;
  return c;
}

// =========================================================================
// 2. 16-BIT HOLOX FORTIFIED GUNMETAL & NEON-LAVENDER COMPOUND WALLS
//    (Sampled directly from holox_gate_arch.png: #322f39/#4c4b56 armor + #5c5e70 bevels + #a84fe8/#efd0fa neon!)
// =========================================================================
function drawHoloxWallFront(ctx, gx, gy, lx, ly, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  const openN = !edges || edges.openN !== false;
  const openW = Boolean(edges && edges.openW);
  const openE = Boolean(edges && edges.openE);
  const r = hxRng(hxHash(gx, gy, 613));

  // Top 10px: Matte Obsidian-Charcoal Armored Roof Deck + Segmented Gunmetal Coping
  p('#16141e', 0, 0, 32, 10);
  p('#262631', 0, 1, 32, 8);
  for (let rx = 0; rx < 32; rx += 8) {
    p('#322f39', rx + 1, 2, 6, 6);
    p('#14121c', rx, 2, 1, 7);
  }
  if (openN) {
    p('#0d0c14', 0, 0, 32, 1);
    p('#7e7c88', 0, 1, 32, 1);
    p('#5c5e70', 0, 2, 32, 1);
    p('#262631', 0, 3, 32, 1);
    for (let j = 8; j < 32; j += 8) p('#322f39', j, 1, 1, 2);
  }
  if (openW) { p('#0d0c14', 0, 0, 1, 10); p('#7e7c88', 1, 0, 2, 10); p('#262631', 3, 0, 1, 10); }
  if (openE) { p('#262631', 28, 0, 1, 10); p('#7e7c88', 29, 0, 2, 10); p('#0d0c14', 31, 0, 1, 10); }

  // Glowing Lavender-Violet Cyber Neon Molding Strip (y=10..12)
  p('#0d0c14', 0, 10, 32, 1);
  p('#6a3299', 0, 11, 32, 2);
  for (let sx = 2; sx < 30; sx += 8) {
    p('#c468ff', sx, 11, 5, 1);
    p('#efd0fa', sx + 1, 11, 2, 1);
  }

  // 2-Course Riveted Dark Gunmetal Fortress Armor Plates (y=13..25)
  const plates = ['#322f39', '#383645', '#2e2c38', '#3c4359'];
  const hiPlt = ['#5c5e70', '#646578', '#4c4b56', '#696e84'];
  p('#16141e', 0, 13, 32, 13);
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
      const bi = hxHash(gx * 7 + bx, gy * 5 + ci, 743) & 3;
      p(plates[bi], sx, y, ex - sx, h);
      p(hiPlt[bi], sx, y, ex - sx, 1);
      p('#1f1c29', sx, y + h - 1, ex - sx, 1);
      if (ex - sx >= 8) {
        p('#7e7c88', sx + 2, y + 2, 1, 1);
        p('#7e7c88', ex - 3, y + 2, 1, 1);
      }
    }
  }
  // Occasional subtle glowing magenta porthole indicator dot on upper armor course (echoing holoX bunker walls!)
  if (((gx + gy) & 3) === 1 && !openW && !openE) {
    p('#16141e', 13, 14, 6, 4);
    p('#7a1c9c', 14, 15, 4, 2);
    p('#ee18fd', 15, 15, 2, 2);
    p('#efd0fa', 15, 15, 1, 1);
  }
  for (let m = 0; m < 2; m++) {
    p(r() < 0.5 ? '#5c5e70' : '#211e2b', 3 + Math.floor(r() * 26), 14 + Math.floor(r() * 10), 2, 1);
  }

  // Heavy Reinforced Obsidian-Steel Base Plinth + Subtle Caution Accent (y=26..31)
  p('#16141e', 0, 26, 32, 5);
  for (let sx = 0; sx < 32; sx += 16) {
    p('#2a2835', sx, 27, 15, 3);
    p('#4c4b56', sx, 27, 15, 1);
    p('#1a1824', sx, 29, 15, 1);
    p('#0d0c14', sx + 15, 27, 1, 3);
  }
  p('#0a0910', 0, 31, 32, 1);

  if (openW) p('#0a0910', 0, 10, 1, 22);
  if (openE) p('#0a0910', 31, 10, 1, 22);
}

function drawHoloxWallRoofBitmask(ctx, gx, gy, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, ww, hh) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, ww, hh); };
  const { openN, openS, openW, openE, diagNW, diagNE, diagSW, diagSE } = edges;
  const r = hxRng(hxHash(gx, gy, 881));

  // Matte Obsidian-Charcoal Armored Fortress Parapet Deck
  p('#1b1826', 0, 0, 32, 32);
  p('#262433', 2, 2, 28, 28);
  for (let sy = 4; sy < 28; sy += 12) {
    p('#16141e', 2, sy, 28, 1);
    p('#383647', 2, sy + 1, 28, 1);
  }
  for (let sx = 8; sx < 28; sx += 12) p('#16141e', sx, 2, 1, 28);
  for (let m = 0; m < 3; m++) {
    p(r() < 0.5 ? '#434154' : '#181622', 4 + Math.floor(r() * 24), 4 + Math.floor(r() * 24), 2, 1);
  }

  // 8px Segmented Steel Parapet Coping + Glowing Purple Inner Trim
  if (openN) {
    p('#0d0c14', 0, 0, 32, 1); p('#7e7c88', 0, 1, 32, 2); p('#5c5e70', 0, 2, 32, 1); p('#8f47c9', 0, 3, 32, 1);
    for (let j = 8; j < 32; j += 8) p('#322f39', j, 1, 1, 2);
  }
  if (openS) {
    p('#8f47c9', 0, 28, 32, 1); p('#7e7c88', 0, 29, 32, 2); p('#5c5e70', 0, 30, 32, 1); p('#0d0c14', 0, 31, 32, 1);
    for (let j = 8; j < 32; j += 8) p('#322f39', j, 29, 1, 2);
  }
  if (openW) {
    p('#0d0c14', 0, 0, 1, 32); p('#7e7c88', 1, 0, 2, 32); p('#8f47c9', 3, 0, 1, 32);
    for (let j = 8; j < 32; j += 8) p('#322f39', 1, j, 2, 1);
  }
  if (openE) {
    p('#8f47c9', 28, 0, 1, 32); p('#7e7c88', 29, 0, 2, 32); p('#0d0c14', 31, 0, 1, 32);
    for (let j = 8; j < 32; j += 8) p('#322f39', 29, j, 2, 1);
  }
  if (!openN && !openW && diagNW) { p('#7e7c88', 0, 0, 3, 3); p('#0d0c14', 0, 0, 1, 1); }
  if (!openN && !openE && diagNE) { p('#7e7c88', 29, 0, 3, 3); p('#0d0c14', 31, 0, 1, 1); }
  if (!openS && !openW && diagSW) { p('#7e7c88', 0, 29, 3, 3); p('#0d0c14', 0, 31, 1, 1); }
  if (!openS && !openE && diagSE) { p('#7e7c88', 29, 29, 3, 3); p('#0d0c14', 31, 31, 1, 1); }
}

// =========================================================================
// 3. HERO 3-TILE FORTIFIED HOLOX BUNKER GATE ARCH (holox_gate_arch.png 108x72)
//    + PIXEL-EXACT OPEN / CLOSED CORRUGATED STEEL "CAUTION" BLAST SHUTTER!
//    Sampled exact doorway opening: x=26..81 (w=56), y=34..71 (h=38)
// =========================================================================
function drawHoloxEntranceArch(ctx, gx, gy, doorsOpen) {
  const ox = gx * 32;
  const oy = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

  const gateImg = hxForgeImg('holox_gate_arch');
  const gx0 = gateImg ? Math.round(ox + (32 - gateImg.naturalWidth) / 2) : (ox - 38); // ox - 38
  const gy0 = gateImg ? (oy + 32 - gateImg.naturalHeight) : (oy - 40);                // oy - 40

  // Exact doorway rectangle inside holox_gate_arch.png (108x72): x=26..81 (w=56), y=34..71 (h=38)
  const dx0 = gx0 + 26;
  const dy0 = gy0 + 34;
  const dw = 56;
  const dh = 38;

  // Ground shadow under gate pylons
  drawHoloxShadowEllipse(ctx, ox + 16, oy + 31, 52, 4, 0.34);

  // Clean fortified stone/steel entry passage floor inside the open archway
  p('#434154', dx0, dy0, dw, dh);
  for (let ty = 0; ty < dh; ty += 12) {
    p('#2b2938', dx0, dy0 + ty, dw, 1);
    p('#56546b', dx0, dy0 + ty + 1, dw, 1);
  }
  for (let tx = 14; tx < dw; tx += 14) {
    p('#323040', dx0 + tx, dy0, 1, dh);
  }
  // Ambient overhead lintel shadow cast onto open floor
  ctx.fillStyle = 'rgba(12, 10, 20, 0.34)';
  ctx.fillRect(dx0, dy0, dw, 5);

  if (!doorsOpen) {
    // CLOSED: Heavy Corrugated Gunmetal Blast Shutter Plastered with Diagonal Yellow "CAUTION" Hazard Tape!
    p('#16141e', dx0, dy0, dw, dh);
    p('#4e4d5c', dx0 + 1, dy0 + 1, dw - 2, dh - 2);
    // Horizontal corrugated steel ribs every 4px
    for (let sy = dy0 + 3; sy < dy0 + dh - 3; sy += 4) {
      p('#6b6a7a', dx0 + 2, sy, dw - 4, 1);
      p('#343240', dx0 + 2, sy + 2, dw - 4, 1);
    }
    // Center vertical blast-door seam & purple lock core
    p('#1c1a26', dx0 + (dw >> 1) - 1, dy0 + 1, 2, dh - 2);
    // Diagonal Yellow-Black "CAUTION" Hazard Tape Strips (straight from holox-exterior-real.png!)
    const drawCautionBand = (xStart, yStart, len, slope) => {
      for (let i = 0; i < len; i++) {
        const bx = xStart + i;
        const by = Math.round(yStart + i * slope);
        if (bx < dx0 + 2 || bx > dx0 + dw - 3) continue;
        if (by < dy0 + 3 || by > dy0 + dh - 6) continue;
        p('#1c1816', bx, by, 1, 5);
        p((((i >> 2) & 1) === 0) ? '#e0b83c' : '#2a2420', bx, by + 1, 1, 3);
        if ((i & 3) === 1) p('#f4d872', bx, by + 1, 1, 1);
      }
    };
    drawCautionBand(dx0 + 4, dy0 + 12, 28, -0.22);
    drawCautionBand(dx0 + 18, dy0 + 22, 32, 0.25);
    drawCautionBand(dx0 + 34, dy0 + 10, 18, 0.18);
    // Glowing purple central blast-lock seal
    p('#16141e', dx0 + 24, dy0 + 15, 8, 8);
    p('#9c2ed6', dx0 + 25, dy0 + 16, 6, 6);
    p('#ee18fd', dx0 + 26, dy0 + 17, 4, 4);
    p('#efd0fa', dx0 + 27, dy0 + 18, 2, 2);
    // Heavy bottom armored sill
    p('#262431', dx0 + 1, dy0 + dh - 3, dw - 2, 2);
    p('#12101a', dx0, dy0 + dh - 1, dw, 1);
  } else {
    // OPEN: Retracted blast shutter pocket edge & glowing lavender threshold guides on inner jambs!
    p('#16141e', dx0, dy0, 4, dh);
    p('#4c4b5c', dx0 + 1, dy0 + 1, 2, dh - 2);
    p('#c468ff', dx0 + 2, dy0 + 4, 1, dh - 8);
    p('#16141e', dx0 + dw - 4, dy0, 4, dh);
    p('#4c4b5c', dx0 + dw - 3, dy0 + 1, 2, dh - 2);
    p('#c468ff', dx0 + dw - 3, dy0 + 4, 1, dh - 8);
    // Subtle retracted corrugated shutter lip peeking 3px under the lintel
    p('#322f3c', dx0 + 4, dy0, dw - 8, 3);
    p('#d6ad3a', dx0 + 8, dy0 + 1, 12, 1);
    p('#d6ad3a', dx0 + dw - 20, dy0 + 1, 12, 1);
  }

  if (gateImg) {
    // Soft glowing magenta aura around the 5 portholes, X crest & twin upper beacons
    drawHoloxGlow(ctx, ox + 16, gy0 + 18, 24, 'rgba(230, 72, 255, 0.24)', 'rgba(155, 45, 230, 0.06)');
    drawHoloxGlow(ctx, gx0 + 26, gy0 + 14, 14, 'rgba(220, 95, 255, 0.24)', 'rgba(145, 50, 225, 0.05)');
    drawHoloxGlow(ctx, gx0 + 82, gy0 + 14, 14, 'rgba(220, 95, 255, 0.24)', 'rgba(145, 50, 225, 0.05)');
    ctx.drawImage(gateImg, gx0, gy0);
    return;
  }

  // Clean code fallback (?art=code)
  p('#322f39', ox - 36, oy - 34, 104, 24);
  p('#ee18fd', ox + 10, oy - 28, 12, 12);
}

// =========================================================================
// 4. PURE-1x HOLOX LANDMARK, MASCOT & MEMBER INSTALLATION RENDERER (14 PROPS)
// =========================================================================
function drawHoloxProp(ctx, kind, gx, gy, span = 1, dxExtra = 0) {
  const ox = gx * 32;
  const oy = gy * 32;
  const wPx = span * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(ox + x, oy + y, w, h); };

  const MAP = {
    'holox-base-dome':     { key: 'holox_base_dome',     baseOff: 31, dxOff: 0,  shadow: { rx: 60, ry: 9 }, domeGlow: true },
    'koyori-pup-pedestal': { key: 'koyori_pup_pedestal', baseOff: 30, dxOff: 6,  shadow: { rx: 16, ry: 4 }, neonGlow: true },
    'plusmate-pedestal':   { key: 'plusmate_pedestal',   baseOff: 30, dxOff: 4,  shadow: { rx: 16, ry: 4 }, neonGlow: true },
    'pokobee-statue':      { key: 'pokobee_statue',      baseOff: 30, dxOff: -4, shadow: { rx: 14, ry: 4 } },
    'steel-thruster-pod':  { key: 'steel_thruster_pod',  baseOff: 30, dxOff: 0,  shadow: { rx: 32, ry: 5 } },
    'pa-speaker-pole':     { key: 'pa_speaker_pole',     baseOff: 30, dxOff: 0,  shadow: { rx: 15, ry: 4 } },
    'crimson-hawk-flag':   { key: 'crimson_hawk_flag',   baseOff: 30, dxOff: -2, shadow: { rx: 15, ry: 4 } },
    'holox-bollard-lamp':  { key: 'holox_bollard_lamp',  baseOff: 30, dxOff: 0,  shadow: { rx: 8,  ry: 3 }, amberGlow: true },
    'laplus-throne':       { key: 'laplus_throne',       baseOff: 30, dxOff: 0,  shadow: { rx: 30, ry: 5 }, throneGlow: true },
    'lui-command-desk':    { key: 'lui_command_desk',    baseOff: 30, dxOff: 0,  shadow: { rx: 34, ry: 5 }, holoGlow: true },
    'koyori-lab-bench':    { key: 'koyori_lab_bench',    baseOff: 30, dxOff: 0,  shadow: { rx: 34, ry: 5 }, labGlow: true },
    'chloe-orca-locker':   { key: 'chloe_orca_locker',   baseOff: 30, dxOff: 0,  shadow: { rx: 28, ry: 5 } },
    'iroha-katana-rack':   { key: 'iroha_katana_rack',   baseOff: 30, dxOff: 0,  shadow: { rx: 34, ry: 4 }, lanternGlow: true },
    'holox-bench':         { key: 'holox_bench',         baseOff: 28, dxOff: 0,  shadow: { rx: 28, ry: 3 } },
  };

  const spec = MAP[kind];
  if (!spec) return;
  const img = hxForgeImg(spec.key);
  if (img) {
    const dx = Math.round(ox + (wPx - img.naturalWidth) / 2) + (spec.dxOff || 0) + dxExtra;
    const dy = Math.round(oy + spec.baseOff - img.naturalHeight);
    const shCx = ox + wPx / 2 + (spec.dxOff || 0) + dxExtra;

    if (spec.shadow) {
      drawHoloxShadowEllipse(ctx, shCx, oy + 29, spec.shadow.rx, spec.shadow.ry, kind === 'holox-base-dome' ? 0.40 : 0.30);
    }
    if (spec.domeGlow) {
      // Glowing cobalt-violet glass dome aura + magenta X glow
      drawHoloxGlow(ctx, shCx, dy + 62, 54, 'rgba(130, 88, 255, 0.28)', 'rgba(170, 50, 240, 0.08)');
      drawHoloxGlow(ctx, shCx, dy + 28, 26, 'rgba(238, 45, 255, 0.24)', 'rgba(165, 40, 235, 0.06)');
    }
    if (spec.neonGlow) {
      drawHoloxGlow(ctx, shCx, dy + 48, 18, 'rgba(215, 130, 255, 0.22)', 'rgba(155, 70, 235, 0.05)');
    }
    if (spec.amberGlow) {
      drawHoloxGlow(ctx, shCx, dy + 9, 22, 'rgba(255, 212, 118, 0.34)', 'rgba(245, 170, 75, 0.10)');
    }
    if (spec.throneGlow) {
      drawHoloxGlow(ctx, shCx, dy + 22, 22, 'rgba(218, 82, 255, 0.22)', 'rgba(145, 45, 220, 0.06)');
    }
    if (spec.holoGlow) {
      drawHoloxGlow(ctx, shCx, dy + 16, 30, 'rgba(235, 78, 240, 0.24)', 'rgba(165, 50, 220, 0.06)');
    }
    if (spec.labGlow) {
      drawHoloxGlow(ctx, shCx, dy + 24, 28, 'rgba(255, 135, 218, 0.22)', 'rgba(110, 220, 255, 0.07)');
    }
    if (spec.lanternGlow) {
      drawHoloxGlow(ctx, dx + 12, dy + 22, 16, 'rgba(255, 215, 128, 0.30)', 'rgba(240, 170, 72, 0.08)');
    }

    ctx.drawImage(img, dx, dy);
    return;
  }

  // Minimal clean code fallback (?art=code)
  p('#322f39', 2, 4, wPx - 4, 24);
  p('#8f47c9', 6, 8, wPx - 12, 16);
}

// =========================================================================
// 5. FULL 6기생 비밀결사 holoX 아지트 FACILITY RENDERER (Asymmetric Grand 21x15)
// =========================================================================
function drawHoloxHideoutFacility(ctx, holox, doorsOpen = false) {
  const { x: hx, y: hy, w, h, shape, props, entrance } = holox;
  const cellAt = (lx, ly) => (lx < 0 || ly < 0 || lx >= w || ly >= h) ? '.' : shape[ly][lx];
  const isW = (lx, ly) => cellAt(lx, ly) === 'W';

  // PASS 1: Dark Gunmetal Armor Deck + Deeper Plum-Charcoal Wing Floors + South Harmony Garden Emerald Turf Panels
  for (let ly = 0; ly < h; ly++) {
    for (let lx = 0; lx < w; lx++) {
      const ch = cellAt(lx, ly);
      if (ch !== 'G' && ch !== 'D') continue;
      drawHoloxFloorTile(ctx, hx + lx, hy + ly, lx, ly);
    }
  }

  // PASS 2: Cached Octagonal Purple-X Command Deck, Fortified Boulevard, Wing Circuit Dividers & Laplus Carpet
  ctx.drawImage(getHoloxOverlayCanvas(), hx * 32, hy * 32);

  // PASS 2B: Soft Dynamic Drop Shadows from adjacent fortress walls onto floor
  for (let ly = 0; ly < h; ly++) {
    for (let lx = 0; lx < w; lx++) {
      if (cellAt(lx, ly) !== 'G') continue;
      const left = (hx + lx) * 32;
      const top = (hy + ly) * 32;
      if (isW(lx, ly - 1)) {
        ctx.fillStyle = 'rgba(10, 8, 16, 0.34)';
        ctx.fillRect(left, top, 32, 4);
        ctx.fillStyle = 'rgba(10, 8, 16, 0.14)';
        ctx.fillRect(left, top + 4, 32, 3);
      }
      if (isW(lx - 1, ly)) {
        ctx.fillStyle = 'rgba(10, 8, 16, 0.22)';
        ctx.fillRect(left, top, 3, 32);
      }
      if (isW(lx + 1, ly)) {
        ctx.fillStyle = 'rgba(10, 8, 16, 0.22)';
        ctx.fillRect(left + 29, top, 3, 32);
      }
    }
  }

  // PASS 3: 8-Direction Auto-Bitmask holoX Fortified Gunmetal & Neon-Lavender Walls
  for (let ly = 0; ly < h; ly++) {
    for (let lx = 0; lx < w; lx++) {
      if (!isW(lx, ly)) continue;
      const gx = hx + lx;
      const gy = hy + ly;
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
      if (wallBelow) drawHoloxWallRoofBitmask(ctx, gx, gy, edges);
      else drawHoloxWallFront(ctx, gx, gy, lx, ly, edges);
    }
  }

  // PASS 4: Y-Sorted Interior Landmarks, Real Exterior Mascots & 5-Member Installations (Strictly Pure 1x!)
  const sorted = props.slice().sort((a, b) => (a.y - b.y) || (a.x - b.x));
  for (const pr of sorted) {
    drawHoloxProp(ctx, pr.kind, pr.x, pr.y, pr.span || 1);
  }

  // PASS 5: Hero 3-Tile Fortified holoX Bunker Entrance Arch + Pixel-Exact CAUTION Blast Shutter
  drawHoloxEntranceArch(ctx, entrance.x, entrance.y, doorsOpen);
}

window._HX_DEBUG = {
  get useForge() { return HOLOX_USE_FORGE; },
  get loaded() { return Object.keys(HOLOX_FORGE_IMAGES).length; },
  get total() { return Object.keys(HOLOX_FORGE_MANIFEST).length; },
  get failed() { return HOLOX_FORGE_FAILED.slice(); },
};
window.HOLOX_FORGE_MANIFEST = HOLOX_FORGE_MANIFEST;
window.whenHoloxAssetsReady = whenHoloxAssetsReady;
window.getHoloxForgeStats = getHoloxForgeStats;
window.drawHoloxFloorTile = drawHoloxFloorTile;
window.drawHoloxWallFront = drawHoloxWallFront;
window.drawHoloxWallRoofBitmask = drawHoloxWallRoofBitmask;
window.drawHoloxEntranceArch = drawHoloxEntranceArch;
window.drawHoloxProp = drawHoloxProp;
window.drawHoloxHideoutFacility = drawHoloxHideoutFacility;
