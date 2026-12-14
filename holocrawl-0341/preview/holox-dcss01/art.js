// Gen 6 Secret Society holoX Hideout (6기생 비밀결사 holoX 아지트) — Pure-1x gpt-6.3-astra 16-Bit Renderer
// 100% untouched pure-1x sprites (22/22: 6 seamless bunker walls + pixel-locked closed/open CAUTION bunker gate
// + 14 landmark, mascot & 5-member installations) + 16-bit dark gunmetal armor deck, lavender circuit traces,
// octagonal obsidian & magenta-X command deck, Harmony Garden emerald lawn aprons, and pixel-measured 2-tier contact shadows!

const HOLOX_FORGE_VERSION = '20261214-holox-63-v4';
const HOLOX_USE_FORGE = !/[?&]art=code\b/.test(location.search);

const HOLOX_FORGE_MANIFEST = {
  wall_face_0:         'assets/forge/wall_face_0.png',         // 32x22 seamless horizontal bunker wall
  wall_face_1:         'assets/forge/wall_face_1.png',
  wall_face_2:         'assets/forge/wall_face_2.png',
  wall_vert_0:         'assets/forge/wall_vert_0.png',         // 32x32 seamless vertical armored parapet
  wall_vert_1:         'assets/forge/wall_vert_1.png',
  wall_vert_2:         'assets/forge/wall_vert_2.png',
  holox_gate_arch:     'assets/forge/holox_gate_arch.png',     // 114x92 pixel-locked closed CAUTION bunker gate
  holox_gate_arch_open:'assets/forge/holox_gate_arch_open.png',// 114x92 pixel-locked open bunker gate (outerDiffs=0)
  holox_base_dome:     'assets/forge/holox_base_dome.png',     // 97x107 centerpiece holoX dome tower
  koyori_pup_pedestal: 'assets/forge/koyori_pup_pedestal.png', // 24x53
  plusmate_pedestal:   'assets/forge/plusmate_pedestal.png',   // 24x55
  pokobee_statue:      'assets/forge/pokobee_statue.png',      // 36x40
  steel_thruster_pod:      'assets/forge/steel_thruster_pod.png',      // 57x59 searchlight aiming NE (mirrored NW)
  steel_thruster_pod_down: 'assets/forge/steel_thruster_pod_down.png', // compact searchlight aiming SE (mirrored SW)
  pa_speaker_pole:     'assets/forge/pa_speaker_pole.png',     // 36x70
  crimson_hawk_flag:   'assets/forge/crimson_hawk_flag.png',   // 52x75
  holox_bollard_lamp:  'assets/forge/holox_bollard_lamp.png',  // 17x52
  laplus_throne:       'assets/forge/laplus_throne.png',       // 69x76
  lui_command_desk:    'assets/forge/lui_command_desk.png',    // 76x52
  koyori_lab_bench:    'assets/forge/koyori_lab_bench.png',    // 71x57
  chloe_orca_locker:   'assets/forge/chloe_orca_locker.png',   // 60x78
  iroha_katana_rack:   'assets/forge/iroha_katana_rack.png',   // 91x49
  holox_bench:         'assets/forge/holox_bench.png',         // 56x21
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

function drawHoloxGlow(ctx, cx, cy, radius, innerCol, midCol, opts) {
  if (typeof HoloPixelLight !== 'undefined') {
    HoloPixelLight.drawGlow(ctx, cx, cy, radius, radius, [innerCol, midCol], opts);
    return;
  }
  ctx.save();
  if (opts && opts.blend) ctx.globalCompositeOperation = opts.blend;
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
  // Two crisp emerald Harmony Garden turf panels flanking the south entry avenue in Grand 25x19 HQ!
  if (ly >= 12 && ly <= 14 && lx >= 6 && lx <= 9) return true;
  if (ly >= 12 && ly <= 14 && lx >= 15 && lx <= 18) return true;
  if (ly === 15 && ((lx >= 7 && lx <= 9) || (lx >= 15 && lx <= 17))) return true;
  return false;
}

function drawHoloxFloorTile(ctx, gx, gy, lx, ly) {
  if (isHoloxSouthLawn(lx, ly)) {
    ctx.drawImage(getHoloxGrassTile(hxHash(gx, gy, 91) & 15), gx * 32, gy * 32);
  } else if (lx <= 4 || lx >= 20) {
    ctx.drawImage(getHoloxWingTile(hxHash(gx, gy, 83) & 15), gx * 32, gy * 32);
  } else {
    ctx.drawImage(getHoloxDeckTile(hxHash(gx, gy, 73) & 15), gx * 32, gy * 32);
  }
}

let cachedHoloxOverlay = null;
function getHoloxOverlayCanvas() {
  if (cachedHoloxOverlay) return cachedHoloxOverlay;
  const W = 25 * 32; // 800
  const H = 19 * 32; // 608
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const p = (col, x, y, w = 1, h = 1) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

  // 1. Crisp Auto-Edged Dark Steel Planter Curbs Framing EVERY Floor-to-Lawn Seam of Both South Emerald Turf Panels
  for (let ly = 11; ly <= 16; ly++) {
    for (let lx = 5; lx <= 19; lx++) {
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

  // 2. Wing Transition Circuit Strips separating Central Fortress Plaza (lx=5..19) from West Ops (lx<=4) & East Lab/Guard (lx>=20)
  for (let y = 3 * 32; y < 15 * 32; y++) {
    p('#1b1824', 158, y, 1, 1);
    p('#4e4b5e', 159, y, 2, 1);
    p(((y >> 3) & 1) ? '#7b49a8' : '#3d2c54', 161, y, 1, 1);
    p('#1b1824', 162, y, 1, 1);
  }
  for (let y = 2 * 32; y < 13 * 32; y++) {
    p('#1b1824', 638, y, 1, 1);
    p(((y >> 3) & 1) ? '#7b49a8' : '#3d2c54', 639, y, 1, 1);
    p('#4e4b5e', 640, y, 2, 1);
    p('#1b1824', 642, y, 1, 1);
  }

  // 3. Central Fortified Approach Boulevard leading from South Bunker Gate (lx=12, x=372..428, cx=400) straight to the holoX Dome Deck
  const avX0 = 372;
  const avX1 = 428;
  const avY0 = 260;
  const avY1 = 608;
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
  // Glowing stepped lavender-purple neon circuit edge strips along the main boulevard!
  for (let y = avY0; y < avY1; y++) {
    p('#1b1826', avX0 - 4, y, 1, 1);
    p('#56546a', avX0 - 3, y, 2, 1);
    p(((y >> 4) & 3) === 0 ? '#d89bff' : '#8f47c9', avX0 - 1, y, 1, 1);
    p(((y >> 4) & 3) === 0 ? '#d89bff' : '#8f47c9', avX1, y, 1, 1);
    p('#56546a', avX1 + 1, y, 2, 1);
    p('#1b1826', avX1 + 3, y, 1, 1);
  }
  // Subtle yellow-black CAUTION warning threshold bar right in front of the tall 92px south gatehouse (y=504..510)
  for (let y = 504; y <= 510; y++) {
    for (let x = avX0 + 2; x < avX1 - 2; x++) {
      if (y === 504 || y === 510) p('#1b1824', x, y);
      else p((((x + y) >> 3) & 1) ? '#cfa434' : '#26232e', x, y);
    }
  }

  // 4. Wide Horizontal Tactical Cross-Corridor linking West Ops Wing <-> Central Plaza <-> East Lab/Guard Wing (y=324..350, ly=10)
  for (let y = 324; y < 350; y++) {
    for (let x = 162; x < 638; x++) {
      if (x >= avX0 && x < avX1) continue;
      const h = hxHash(x >> 1, y >> 1, 409);
      p(['#424052', '#3d3b4c', '#474558', '#3a3848'][h & 3], x, y);
    }
  }
  for (let x = 162; x < 638; x++) {
    if (x >= avX0 - 4 && x <= avX1 + 3) continue;
    p('#24212f', x, 323, 1, 1);
    p(((x >> 4) & 3) === 0 ? '#b774eb' : '#653a91', x, 324, 1, 1);
    p(((x >> 4) & 3) === 0 ? '#b774eb' : '#653a91', x, 349, 1, 1);
    p('#24212f', x, 350, 1, 1);
  }

  // 5. GRAND OCTAGONAL OBSIDIAN & NEON-VIOLET "X" COMMAND DECK under the Giant holoX Base Dome (cx=400, cy=204, rx=116, ry=62)
  const cx = 400;
  const cy = 204;
  for (let y = cy - 66; y <= cy + 66; y++) {
    for (let x = cx - 122; x <= cx + 122; x++) {
      const ex = (x - cx) / 116;
      const ey = (y - cy) / 62;
      const oct = Math.max(Math.abs(ex), Math.abs(ey), (Math.abs(ex) + Math.abs(ey)) * 0.72);
      if (oct > 1.0) continue;
      const h = hxHash(x, y, 521);
      if (oct > 0.96) {
        p('#14111d', x, y);
      } else if (oct > 0.90) {
        const isDiag = Math.abs(Math.abs(ex) - Math.abs(ey)) < 0.25;
        if (isDiag) p((((x + y) >> 2) & 1) ? '#caa032' : '#26232e', x, y);
        else p((h & 1) ? '#5a586d' : '#4a485c', x, y);
      } else if (oct > 0.85) {
        p((h & 3) === 0 ? '#ecc8ff' : '#a84fe8', x, y);
      } else if (oct > 0.82) {
        p('#211d2e', x, y);
      } else {
        const diagDist1 = Math.abs(ex - ey);
        const diagDist2 = Math.abs(ex + ey);
        const onX = (diagDist1 < 0.10 || diagDist2 < 0.10) && oct > 0.16 && oct < 0.78;
        const onRing = Math.abs(oct - 0.62) < 0.032;
        if (onX) {
          p((diagDist1 < 0.038 || diagDist2 < 0.038) ? '#9e4cd6' : '#582e7d', x, y);
        } else if (onRing) {
          p('#6f5c87', x, y);
        } else {
          p((h % 7 === 0) ? '#292636' : '#2f2c3d', x, y);
        }
      }
    }
  }

  // 6. Royal Sovereign Purple-and-Gold Carpet Runner Seated Under & In Front of Laplus's Command Throne (lx=2..3, ly=6)
  for (let y = 192; y <= 246; y++) {
    for (let x = 64; x <= 128; x++) {
      const border = (x <= 66 || x >= 126 || y <= 194 || y >= 244);
      const inner = (x === 68 || x === 124 || y === 196 || y === 242);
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
//    (Astra 6.3 Seamless wall_face_0..2 & wall_vert_0..2 + Code Fallback)
// =========================================================================
const HX_HORIZ_DECK_CACHE = [];
function getHoloxHorizDeckStrip(variantIdx) {
  const idx = ((variantIdx % 3) + 3) % 3;
  if (HX_HORIZ_DECK_CACHE[idx]) return HX_HORIZ_DECK_CACHE[idx];
  const vImg = hxForgeImg(`wall_vert_${idx}`);
  if (!vImg) return null;
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 22;
  const ictx = c.getContext('2d');
  ictx.imageSmoothingEnabled = false;
  ictx.translate(0, 22);
  ictx.rotate(-Math.PI / 2);
  ictx.drawImage(vImg, 5, 0, 22, 32, 0, 0, 22, 32);
  HX_HORIZ_DECK_CACHE[idx] = c;
  return c;
}

function drawHoloxParapetDeck(ctx, left, top, w, h, gx, gy) {
  if (h <= 12) {
    const hStrip = getHoloxHorizDeckStrip(gx);
    if (hStrip) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(hStrip, 0, 6, Math.min(32, w), h, left, top, Math.min(32, w), h);
      return true;
    }
  } else {
    const vImg = hxForgeImg(`wall_vert_${((gy % 3) + 3) % 3}`);
    if (vImg) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(vImg, 5, 0, 22, Math.min(32, h), left, top, 22, Math.min(32, h));
      if (w > 22) ctx.drawImage(vImg, 5, 0, Math.min(22, w - 22), Math.min(32, h), left + 22, top, Math.min(22, w - 22), Math.min(32, h));
      return true;
    }
  }
  return false;
}

function drawHoloxWallFront(ctx, gx, gy, lx, ly, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  const openN = !edges || edges.openN !== false;
  const openW = Boolean(edges && edges.openW);
  const openE = Boolean(edges && edges.openE);

  // Top 10px: Matte Obsidian-Charcoal Armored Roof Deck (6.3 90-deg seamless cap + brushed steel coping)
  if (!drawHoloxParapetDeck(ctx, left, top, 32, 10, gx, gy)) {
    p('#16141e', 0, 0, 32, 10);
    p('#262631', 0, 1, 32, 8);
    for (let rx = 0; rx < 32; rx += 8) {
      p('#322f39', rx + 1, 2, 6, 6);
      p('#14121c', rx, 2, 1, 7);
    }
  }
  if (openN) {
    p('#0d0c14', 0, 0, 32, 1);
    p('#7e7c88', 0, 1, 32, 1);
    p('#5c5e70', 0, 2, 32, 1);
    p('#8f47c9', 0, 3, 32, 1);
    for (let j = 8; j < 32; j += 8) p('#322f39', j, 1, 1, 2);
  }
  if (openW) { p('#0d0c14', 0, 0, 1, 10); p('#7e7c88', 1, 0, 2, 10); p('#8f47c9', 3, 0, 1, 10); }
  if (openE) { p('#8f47c9', 28, 0, 1, 10); p('#7e7c88', 29, 0, 2, 10); p('#0d0c14', 31, 0, 1, 10); }

  // Bottom 22px (y=10..31): Astra 6.3 Seamless Fortified Gunmetal & Neon-Lavender Wall (wall_face_0..2)
  const faceImg = hxForgeImg(`wall_face_${((lx % 3) + 3) % 3}`);
  if (faceImg) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(faceImg, left, top + 10);
    if (openW) p('#0a0910', 0, 10, 1, 22);
    if (openE) p('#0a0910', 31, 10, 1, 22);
    return;
  }

  // Code fallback (?art=code)
  const r = hxRng(hxHash(gx, gy, 613));
  p('#0d0c14', 0, 10, 32, 1);
  p('#6a3299', 0, 11, 32, 2);
  for (let sx = 2; sx < 30; sx += 8) {
    p('#c468ff', sx, 11, 5, 1);
    p('#efd0fa', sx + 1, 11, 2, 1);
  }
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
  if (((gx + gy) & 3) === 1 && !openW && !openE) {
    p('#16141e', 13, 14, 6, 4);
    p('#7a1c9c', 14, 15, 4, 2);
    p('#ee18fd', 15, 15, 2, 2);
    p('#efd0fa', 15, 15, 1, 1);
  }
  for (let m = 0; m < 2; m++) {
    p(r() < 0.5 ? '#5c5e70' : '#211e2b', 3 + Math.floor(r() * 26), 14 + Math.floor(r() * 10), 2, 1);
  }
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
  const vImg = hxForgeImg(`wall_vert_${((gy % 3) + 3) % 3}`);

  // Direct 1-tile vertical bunker parapet wall: draw full seamless 6.3 wall_vert_0..2!
  if (!openN && !openS && openW && openE && vImg) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(vImg, left, top);
    return;
  }

  // Thick corners / L-junctions: sculpted 6.3 armored roof deck + brushed steel coping & violet inner trim
  if (!drawHoloxParapetDeck(ctx, left, top, 32, 32, gx, gy)) {
    const r = hxRng(hxHash(gx, gy, 881));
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
  }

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
// 3. HERO 3-TILE FORTIFIED HOLOX BUNKER GATE ARCH (114x92 pure 1x)
//    Pixel-Locked Closed/Open Pair (outerDiffs=0, centerA(open)=0, ZERO fake JS doors!)
// =========================================================================
function drawHoloxEntranceArch(ctx, gx, gy, doorsOpen) {
  const ox = gx * 32;
  const oy = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

  const gateImg = hxForgeImg(doorsOpen ? 'holox_gate_arch_open' : 'holox_gate_arch');
  if (gateImg) {
    const gx0 = Math.round(ox + (32 - gateImg.naturalWidth) / 2); // ox - 41 (localX = 279)
    const gy0 = Math.round(oy + 32 - gateImg.naturalHeight);      // oy - 60 (localY = 388)

    // Seamless fortified boulevard entry floor directly inside open doorway (localX=371..428, localY=556..607)
    for (let y = 40; y < 92; y++) {
      const localY = 576 + (gy0 + y - oy);
      for (let x = 29; x < 85; x++) {
        const localX = 343 + x;
        const h = hxHash(localX >> 1, localY >> 1, 317);
        p(['#454354', '#403e4f', '#4a485b', '#3d3b4b'][h & 3], gx0 + x, gy0 + y, 1, 1);
      }
      if ((localY - 260) % 16 === 0) {
        p('#2b2938', gx0 + 29, gy0 + y, 56, 1);
      } else if ((localY - 260) % 16 === 1) {
        p('#58566b', gx0 + 29, gy0 + y, 56, 1);
      }
      // Matching glowing stepped lavender neon boulevard edge strips!
      const neonCol = (((localY >> 4) & 3) === 0) ? '#d89bff' : '#8f47c9';
      p(neonCol, gx0 + 28, gy0 + y, 1, 1);
      p(neonCol, gx0 + 85, gy0 + y, 1, 1);
    }

    // Subtle 16-bit Bayer orchid glow around the top X crest (56,13) & twin beacons (36,10 / 77,10)
    drawHoloxGlow(ctx, gx0 + 56, gy0 + 13, 22, 'rgba(230, 72, 255, 0.24)', 'rgba(155, 45, 230, 0.06)');
    drawHoloxGlow(ctx, gx0 + 36, gy0 + 10, 13, 'rgba(220, 95, 255, 0.24)', 'rgba(145, 50, 225, 0.05)');
    drawHoloxGlow(ctx, gx0 + 77, gy0 + 10, 13, 'rgba(220, 95, 255, 0.24)', 'rgba(145, 50, 225, 0.05)');
    ctx.drawImage(gateImg, gx0, gy0);
    return;
  }

  // Minimal clean code fallback (?art=code)
  p('#322f39', ox - 36, oy - 34, 104, 24);
  p('#ee18fd', ox + 10, oy - 28, 12, 12);
  p('#434154', ox - 12, oy - 10, 56, 42);
  if (!doorsOpen) p('#cfa434', ox - 10, oy + 6, 52, 8);
}

// =========================================================================
// 4. PURE-1x HOLOX LANDMARK, MASCOT & MEMBER INSTALLATION RENDERER (14 PROPS)
//    (Pixel-Measured 2-Tier Multi-Segment Grounded Contact Shadows!)
// =========================================================================
function drawHoloxFootShadows(ctx, dx, baseY, width, segments, mirror = false) {
  ctx.save();
  for (const [s0, s1] of segments) {
    const a = mirror ? (width - 1 - s1) : s0;
    const b = mirror ? (width - 1 - s0) : s1;
    const sw = Math.max(2, b - a + 1);
    const sx = Math.round(dx + a);
    ctx.fillStyle = 'rgba(10, 8, 18, 0.24)';
    ctx.fillRect(sx - 1, baseY - 1, sw + 2, 4);
    ctx.fillStyle = 'rgba(8, 6, 14, 0.42)';
    ctx.fillRect(sx, baseY, sw, 2);
  }
  ctx.restore();
}

const HOLOX_SEARCHLIGHT_LENS = {
  up:   { x: 44, y: 12 },
  down: { x: 51, y: 32 },
};

function collectHoloxSearchlightSpecs(holox) {
  const { x: hx, y: hy, props } = holox;
  const tx = (hx + 12) * 32 + 16; // Central holoX Dome X (localX = 400)
  const ty = (hy + 6) * 32 - 22;  // Central holoX Dome glossy observatory & X crest (localY = 170)
  const list = [];

  for (const pr of props) {
    const isNW = pr.kind === 'steel-thruster-nw';
    const isNE = pr.kind === 'steel-thruster-ne';
    const isSW = pr.kind === 'steel-thruster-sw';
    const isSE = pr.kind === 'steel-thruster-se';
    if (!isNW && !isNE && !isSW && !isSE) continue;

    const isDown = isNW || isNE;
    const mirror = isNE || isSE;
    const img = hxForgeImg(isDown ? 'steel_thruster_pod_down' : 'steel_thruster_pod');
    const ox = pr.x * 32;
    const oy = pr.y * 32;
    const wPx = (pr.span || 2) * 32;
    const nw = img ? img.naturalWidth : (isDown ? 63 : 57);
    const nh = img ? img.naturalHeight : 59;
    const dx = Math.round(ox + (wPx - nw) / 2);
    const dy = Math.round(oy + 30 - nh);

    const lens = isDown ? HOLOX_SEARCHLIGHT_LENS.down : HOLOX_SEARCHLIGHT_LENS.up;
    const lxOff = mirror ? (nw - 1 - lens.x) : lens.x;
    const sx = dx + lxOff;
    const sy = dy + lens.y;
    list.push({ sx, sy, tx, ty, isDown, mirror });
  }
  return { tx, ty, list };
}

function applyHoloxPixelCoreLighting(ctx, holox) {
  if (typeof HoloPixelLight === 'undefined' || typeof HoloPixelLight.applyComputedLightMap !== 'function') {
    return;
  }
  const { x: hx, y: hy, w, h, shape, props, entrance } = holox;
  const { tx, ty, list: beams } = collectHoloxSearchlightSpecs(holox);

  // Strict shape tile mask: 0=outside street (untouched), 1=fortress wall (bounce only), 2=interior floor/props
  const tileMask = new Uint8Array(w * h);
  for (let ly = 0; ly < h; ly++) {
    for (let lx = 0; lx < w; lx++) {
      const ch = shape[ly][lx];
      tileMask[ly * w + lx] = (ch === 'G' || ch === 'D') ? 2 : (ch === 'W' ? 1 : 0);
    }
  }

  const spotlights = beams.map(b => ({
    sx: b.sx,
    sy: b.sy,
    tx: b.tx,
    ty: b.ty,
    rNear: 8.5,
    rFar: 36,
    overshoot: 22,
    color: [1.06, 0.78, 1.40],
    intensity: 0.72,
    coreColor: [1.32, 1.20, 1.46],
    coreIntensity: 0.44,
    coreWidth: 0.42,
  }));

  const points = [];
  // Intense lens emitter bounce right on each searchlight housing rim
  for (const b of beams) {
    points.push({
      x: b.sx,
      y: b.sy,
      rx: 28,
      ry: 28,
      color: [1.30, 1.06, 1.54],
      intensity: 0.88,
      soft: false,
    });
  }

  // PixelCore §7 coreless landing pools where all 4 searchlights converge on Laplus's holoX Dome & X-Deck
  if (beams.length > 0) {
    points.push({
      x: tx,
      y: (hy + 6) * 32 + 12, // Octagonal X-deck center (localY = 204)
      rx: 120,
      ry: 66,
      color: [1.02, 0.74, 1.34],
      intensity: 0.46,
      soft: true,
    });
    points.push({
      x: tx,
      y: ty + 2, // Laplus Dome glass observatory & X crest
      rx: 64,
      ry: 58,
      color: [1.20, 1.02, 1.40],
      intensity: 0.42,
      soft: true,
    });
  }

  // Local fixture lights across the 25x19 fortress HQ (bollard lanterns, 5-member desks/thrones, neon pedestals, gate)
  for (const pr of props) {
    const cx = pr.x * 32 + ((pr.span || 1) * 32) / 2;
    const cy = pr.y * 32;
    if (pr.kind === 'holox-bollard-lamp') {
      points.push({ x: cx, y: cy - 12, rx: 46, ry: 40, color: [1.26, 0.90, 0.42], intensity: 0.74, soft: false });
      points.push({ x: cx, y: cy + 16, rx: 56, ry: 32, color: [1.18, 0.84, 0.40], intensity: 0.36, soft: true });
    } else if (pr.kind === 'laplus-throne') {
      points.push({ x: cx, y: cy - 16, rx: 58, ry: 54, color: [1.08, 0.56, 1.38], intensity: 0.54, soft: true });
    } else if (pr.kind === 'lui-command-desk') {
      points.push({ x: cx, y: cy - 6, rx: 66, ry: 48, color: [1.20, 0.54, 1.42], intensity: 0.66, soft: true });
    } else if (pr.kind === 'koyori-lab-bench') {
      points.push({ x: cx, y: cy - 4, rx: 64, ry: 48, color: [1.10, 0.76, 1.18], intensity: 0.40, soft: true });
    } else if (pr.kind === 'iroha-katana-rack' || pr.kind === 'iroha_katana_rack') {
      points.push({ x: pr.x * 32 + 12, y: cy + 2, rx: 52, ry: 44, color: [1.26, 0.88, 0.44], intensity: 0.70, soft: false });
    } else if (pr.kind === 'koyori-pup-pedestal' || pr.kind === 'plusmate-pedestal') {
      points.push({ x: cx + 5, y: cy - 4, rx: 30, ry: 30, color: [1.00, 0.66, 1.28], intensity: 0.22, soft: true });
    }
  }
  if (entrance) {
    points.push({
      x: entrance.x * 32 + 16,
      y: entrance.y * 32 - 36,
      rx: 70,
      ry: 48,
      color: [1.14, 0.56, 1.40],
      intensity: 0.60,
      soft: true,
    });
  }

  HoloPixelLight.applyComputedLightMap(ctx, { x: hx * 32, y: hy * 32, w: w * 32, h: h * 32 }, {
    ambient: [0.74, 0.72, 0.80],
    bayerSteps: 5,
    landBloom: 0.14,
    maxAdd: 1.55,
    shoulderStart: 210,
    shoulderKnee: 105,
    tileMask,
    tileCols: w,
    tileRows: h,
    tileSize: 32,
    wallLightGain: 0.58,
    spotlights,
    points,
  });
}

function drawHoloxSearchlightBeams(ctx, holox) {
  const { tx, ty, list: beams } = collectHoloxSearchlightSpecs(holox);
  if (beams.length === 0) return;

  // Additive 16-bit Bayer volumetric air beams (PixelCore §7 blend: 'add') — bright shafts without bleaching the dome!
  const outerStops = [
    'rgba(212, 130, 255, 0.30)',
    'rgba(160, 76, 245, 0.19)',
    'rgba(112, 42, 210, 0.08)',
  ];
  const coreStops = [
    'rgba(255, 244, 255, 0.40)',
    'rgba(228, 178, 255, 0.22)',
    'rgba(176, 102, 255, 0.07)',
  ];

  for (const b of beams) {
    const { sx, sy } = b;
    const vx = tx - sx;
    const vy = ty - sy;
    const dist = Math.max(1, Math.hypot(vx, vy));
    const ux = vx / dist;
    const uy = vy / dist;
    const px = -uy;
    const py = ux;

    const exOuter = tx + ux * 16;
    const eyOuter = ty + uy * 16;
    const ptsOuter = [
      [sx + px * 8.0,  sy + py * 8.0],
      [exOuter + px * 33, eyOuter + py * 33],
      [exOuter - px * 33, eyOuter - py * 33],
      [sx - px * 8.0,  sy - py * 8.0],
    ];

    const exCore = tx + ux * 6;
    const eyCore = ty + uy * 6;
    const ptsCore = [
      [sx + px * 4.0, sy + py * 4.0],
      [exCore + px * 13, eyCore + py * 13],
      [exCore - px * 13, eyCore - py * 13],
      [sx - px * 4.0, sy - py * 4.0],
    ];

    if (typeof HoloPixelLight !== 'undefined') {
      HoloPixelLight.drawBeam(ctx, ptsOuter, sx, sy, exOuter, eyOuter, outerStops, { fadeToZero: true, blend: 'lighter' });
      HoloPixelLight.drawBeam(ctx, ptsCore, sx, sy, exCore, eyCore, coreStops, { fadeToZero: true, blend: 'lighter' });
    } else {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const grad = ctx.createLinearGradient(sx, sy, exOuter, eyOuter);
      grad.addColorStop(0, outerStops[0]);
      grad.addColorStop(0.55, outerStops[1]);
      grad.addColorStop(1, 'rgba(112, 42, 210, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(ptsOuter[0][0], ptsOuter[0][1]);
      for (let i = 1; i < ptsOuter.length; i++) ctx.lineTo(ptsOuter[i][0], ptsOuter[i][1]);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Blazing 2-tier additive lens bloom + crisp 1x pixel glint right on each searchlight emitter
    drawHoloxGlow(ctx, sx, sy, 23, 'rgba(218, 134, 255, 0.40)', 'rgba(150, 56, 242, 0.13)', { blend: 'lighter' });
    drawHoloxGlow(ctx, sx, sy, 10, 'rgba(255, 250, 255, 0.68)', 'rgba(236, 184, 255, 0.26)', { blend: 'lighter' });
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(255, 250, 255, 0.68)';
    ctx.fillRect(Math.round(sx) - 2, Math.round(sy), 5, 1);
    ctx.fillRect(Math.round(sx), Math.round(sy) - 2, 1, 5);
    ctx.restore();
  }

  // Balanced radiant convergence bloom over the central Laplus holoX Dome observatory & X crest
  if (typeof HoloPixelLight !== 'undefined') {
    HoloPixelLight.drawGlow(ctx, tx, ty + 4, 52, 46, [
      'rgba(224, 174, 255, 0.20)',
      'rgba(164, 76, 248, 0.10)',
      'rgba(118, 44, 214, 0.04)',
    ], { blend: 'lighter' });
    HoloPixelLight.drawGlow(ctx, tx, ty - 6, 20, 18, [
      'rgba(250, 228, 255, 0.18)',
      'rgba(202, 114, 255, 0.08)',
    ], { blend: 'lighter' });
  }
}

function drawHoloxProp(ctx, kind, gx, gy, span = 1, dxExtra = 0) {
  const ox = gx * 32;
  const oy = gy * 32;
  const wPx = span * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(ox + x, oy + y, w, h); };

  const MAP = {
    'holox-base-dome':     { key: 'holox_base_dome',         baseOff: 31, dxOff: 0,  foot: [[12, 82]],            domeGlow: true },
    'koyori-pup-pedestal': { key: 'koyori_pup_pedestal',     baseOff: 30, dxOff: 6,  foot: [[0, 19]],             neonGlow: true },
    'plusmate-pedestal':   { key: 'plusmate_pedestal',       baseOff: 30, dxOff: 4,  foot: [[5, 22]],             neonGlow: true },
    'pokobee-statue':      { key: 'pokobee_statue',          baseOff: 30, dxOff: -4, foot: [[4, 30]] },
    'steel-thruster-pod':  { key: 'steel_thruster_pod',      baseOff: 30, dxOff: 0,  foot: [[0, 54]] },
    'steel-thruster-sw':   { key: 'steel_thruster_pod',      baseOff: 30, dxOff: 0,  foot: [[0, 54]], mirror: false },
    'steel-thruster-se':   { key: 'steel_thruster_pod',      baseOff: 30, dxOff: 0,  foot: [[0, 54]], mirror: true },
    'steel-thruster-nw':   { key: 'steel_thruster_pod_down', baseOff: 30, dxOff: 0,  foot: [[0, 62]], mirror: false },
    'steel-thruster-ne':   { key: 'steel_thruster_pod_down', baseOff: 30, dxOff: 0,  foot: [[0, 62]], mirror: true },
    'pa-speaker-pole':     { key: 'pa_speaker_pole',         baseOff: 30, dxOff: 0,  foot: [[8, 27]] },
    'crimson-hawk-flag':   { key: 'crimson_hawk_flag',       baseOff: 30, dxOff: 8,  foot: [[0, 13]] },
    'holox-bollard-lamp':  { key: 'holox_bollard_lamp',      baseOff: 30, dxOff: 0,  foot: [[0, 16]],             amberGlow: true },
    'laplus-throne':       { key: 'laplus_throne',           baseOff: 30, dxOff: 0,  foot: [[0, 68]],             throneGlow: true },
    'lui-command-desk':    { key: 'lui_command_desk',        baseOff: 30, dxOff: 0,  foot: [[0, 75]],             holoGlow: true },
    'koyori-lab-bench':    { key: 'koyori_lab_bench',        baseOff: 30, dxOff: 0,  foot: [[1, 68]],             labGlow: true },
    'chloe-orca-locker':   { key: 'chloe_orca_locker',       baseOff: 30, dxOff: 0,  foot: [[0, 59]] },
    'iroha_katana_rack':   { key: 'iroha_katana_rack',       baseOff: 30, dxOff: 0,  foot: [[3, 74]],             lanternGlow: true },
    'iroha-katana-rack':   { key: 'iroha_katana_rack',       baseOff: 30, dxOff: 0,  foot: [[3, 74]],             lanternGlow: true },
    'holox-bench':         { key: 'holox_bench',             baseOff: 28, dxOff: 0,  foot: [[1, 10], [45, 54]] },
  };

  const spec = MAP[kind];
  if (!spec) return;
  const img = hxForgeImg(spec.key);
  if (img) {
    const dx = Math.round(ox + (wPx - img.naturalWidth) / 2) + (spec.dxOff || 0) + dxExtra;
    const dy = Math.round(oy + spec.baseOff - img.naturalHeight);
    const shCx = ox + wPx / 2 + (spec.dxOff || 0) + dxExtra;

    if (spec.foot) {
      drawHoloxFootShadows(ctx, dx, oy + spec.baseOff, img.naturalWidth, spec.foot, Boolean(spec.mirror));
    }
    if (spec.domeGlow) {
      drawHoloxGlow(ctx, shCx, dy + 62, 50, 'rgba(130, 88, 255, 0.28)', 'rgba(170, 50, 240, 0.08)');
      drawHoloxGlow(ctx, shCx, dy + 28, 26, 'rgba(238, 45, 255, 0.24)', 'rgba(165, 40, 235, 0.06)');
    }
    if (spec.neonGlow) {
      drawHoloxGlow(ctx, shCx, dy + 36, 16, 'rgba(215, 130, 255, 0.22)', 'rgba(155, 70, 235, 0.05)');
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
      drawHoloxGlow(ctx, dx + 13, dy + 25, 16, 'rgba(255, 215, 128, 0.30)', 'rgba(240, 170, 72, 0.08)');
    }

    if (spec.mirror) {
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

  // PASS 6: PixelCore 2D Computed Surface Lighting & Emissive Lightmap (lit = albedo * (ambient + sum lights) + bloom.land)
  applyHoloxPixelCoreLighting(ctx, holox);

  // PASS 7: Additive 16-Bit Bayer Volumetric Searchlight Air Shafts, Blazing Lens Flares & Central Dome Bloom
  drawHoloxSearchlightBeams(ctx, holox);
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
