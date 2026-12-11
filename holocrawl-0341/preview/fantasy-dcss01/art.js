// Gen 3 Dotabata Ground (3기생 도타바타 그라운드 · HOLOLIVE FANTASY) — Authentic hololive DREAMS 16-Bit Renderer
// 100% faithfully rebuilt from official hololive DREAMS (Harmony Garden) ドタバタグラウンド & ホッピン・ロープ screenshots:
// - 15 untouched pure-1x Astra 16-bit sprites (32 colors, zero non-integer scaling; bouldering_wall mirrored at 1x for east flank)
// - Harmony Garden Park Hedge & Light-Stone Curb 8-direction bitmask walls (sampled directly from panel_pekora_noel & panel_marine_flare!)
// - Hero 7-Tile South Entrance Facade: Left Pekora/Noel Panels + Center Royal-Blue Climbing Arch w/ Giant Golden Bicep & Brick Steps + Right Marine/Flare Panels
// - Lush 16-bit mowed emerald grass turf + 3-lane reddish-terracotta oval running track w/ crisp white lines
//   + inner brown 2-rail wooden park fence + walkable Hoppin' Rope stretched glowing jump rope & 5 white player jump markers
// - Real PV interior equipment: Vaulting Box (뜀틀), Red Climbing-Net Jungle Gym, Blue Athletic Bar, Curved Blue Bouldering Walls,
//   Stacked Rubber Tires, Ground Spotlights, Blue/Yellow Cones + Hula Hoop, Giant Striped Gym Ball, Noel's Giant Gyudon Bowl,
//   Nousagi Mascot & Balls + wooden plaque, Harmony Garden Park Benches & Park Streetlamps

const FN_USE_FORGE = !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('art') === 'code');

const FN_ASSET_BASE = (() => {
  if (typeof document !== 'undefined' && document.currentScript && document.currentScript.src) {
    return new URL('./assets/forge/', document.currentScript.src).href;
  }
  return './assets/forge/';
})();

const FN_FORGE_FILES = {
  entrance_arch: 'entrance_arch.png',
  panel_pekora_noel: 'panel_pekora_noel.png',
  panel_marine_flare: 'panel_marine_flare.png',
  red_jungle_gym: 'red_jungle_gym.png',
  vaulting_box: 'vaulting_box.png',
  blue_athletic_bar: 'blue_athletic_bar.png',
  bouldering_wall: 'bouldering_wall.png',
  tire_stack: 'tire_stack.png',
  cones_hoop: 'cones_hoop.png',
  striped_gym_ball: 'striped_gym_ball.png',
  giant_gyudon: 'giant_gyudon.png',
  park_bench: 'park_bench.png',
  park_lamp: 'park_lamp.png',
  ground_spotlight: 'ground_spotlight.png',
  nousagi_props: 'nousagi_props.png',
};

const FN_SPRITES = {};
const FN_READY_CBS = [];
let fnAssetsReady = !FN_USE_FORGE;
const fnDebugState = {
  useForge: FN_USE_FORGE,
  total: Object.keys(FN_FORGE_FILES).length,
  loaded: 0,
  failed: [],
  sprites: FN_SPRITES,
};
if (typeof window !== 'undefined') window._FN_DEBUG = fnDebugState;

function fnFlushReady() {
  if (fnAssetsReady) return;
  fnAssetsReady = true;
  while (FN_READY_CBS.length) {
    const cb = FN_READY_CBS.shift();
    try { cb(); } catch (err) { console.error(err); }
  }
}

function whenFantasyAssetsReady(cb) {
  if (fnAssetsReady) cb();
  else FN_READY_CBS.push(cb);
}

if (FN_USE_FORGE && typeof Image !== 'undefined') {
  const entries = Object.entries(FN_FORGE_FILES);
  let settled = 0;
  const onOne = () => {
    settled++;
    if (settled >= entries.length) fnFlushReady();
  };
  for (const [key, file] of entries) {
    const img = new Image();
    img.onload = () => {
      FN_SPRITES[key] = img;
      fnDebugState.loaded++;
      onOne();
    };
    img.onerror = () => {
      fnDebugState.failed.push(key);
      onOne();
    };
    img.src = FN_ASSET_BASE + file + '?v=3';
  }
}

function fnForgeImg(key) {
  if (!FN_USE_FORGE) return null;
  const img = FN_SPRITES[key];
  return img && img.complete && img.naturalWidth > 0 ? img : null;
}

function fnHash(x, y, salt = 0) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(salt | 0, 2246822519)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function fnRng(seedInt) {
  let s = (seedInt >>> 0) || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawFantasyShadowEllipse(ctx, cx, cy, rx, ry, alpha = 0.28) {
  ctx.save();
  ctx.fillStyle = `rgba(12, 16, 12, ${alpha})`;
  for (let dy = -ry; dy <= ry; dy++) {
    const t = 1 - (dy * dy) / (ry * ry + 0.01);
    if (t < 0) continue;
    const dx = Math.round(Math.sqrt(t) * rx);
    ctx.fillRect(Math.round(cx - dx), Math.round(cy + dy), dx * 2 + 1, 1);
  }
  ctx.restore();
}

function drawFantasyWarmGlow(ctx, cx, cy, radius, innerCol, midCol) {
  if (typeof HoloPixelLight !== 'undefined') {
    HoloPixelLight.drawGlow(ctx, cx, cy, radius, radius, [innerCol, midCol]);
    return;
  }
  ctx.save();
  const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, radius);
  g.addColorStop(0, innerCol);
  g.addColorStop(0.55, midCol);
  g.addColorStop(1, 'rgba(255, 220, 120, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(Math.floor(cx - radius), Math.floor(cy - radius), Math.ceil(radius * 2), Math.ceil(radius * 2));
  ctx.restore();
}

// =========================================================================
// 1. 16-BIT HARMONY GARDEN PARK TURF + 3-LANE TERRACOTTA OVAL RUNNING TRACK
//    + WOODEN PARK FENCE + WALKABLE HOPPIN' ROPE JUMP-ROPE ARENA
// =========================================================================
const FANTASY_TURF_CACHE = [];
function getFantasyTurfVariant(variantIdx) {
  if (FANTASY_TURF_CACHE[variantIdx]) return FANTASY_TURF_CACHE[variantIdx];
  const r = fnRng(fnHash(variantIdx, 19, 607));
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const p = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

  // Authentic bright-balanced Harmony Garden park athletic turf (striped mowed lawn)
  const isStripe = (variantIdx & 1) === 0;
  const base = isStripe ? '#4e6c3f' : '#48653b';
  const hi = isStripe ? '#5d7e4b' : '#567546';
  const lo = isStripe ? '#405a33' : '#3c5430';
  p(base, 0, 0, 32, 32);

  for (let i = 0; i < 22; i++) {
    const gx = Math.floor(r() * 30);
    const gy = Math.floor(r() * 30);
    p(r() < 0.5 ? hi : lo, gx, gy, r() < 0.45 ? 2 : 1, 1);
  }
  for (let i = 0; i < 5; i++) {
    const gx = 2 + Math.floor(r() * 28);
    const gy = 2 + Math.floor(r() * 27);
    p(lo, gx, gy + 1, 1, 2);
    p(hi, gx + 1, gy, 1, 2);
  }
  if (r() < 0.22) {
    p('#7ea259', 4 + Math.floor(r() * 24), 4 + Math.floor(r() * 24), 2, 1);
  }

  FANTASY_TURF_CACHE[variantIdx] = c;
  return c;
}

function drawFantasyTurfTile(ctx, gx, gy) {
  const v = ((gx & 1) === 0 ? 0 : 1) + ((fnHash(gx, gy, 97) & 7) << 1);
  ctx.drawImage(getFantasyTurfVariant(v), gx * 32, gy * 32);
}

let cachedArenaOverlay = null;
function getFantasyArenaTrackCanvas() {
  if (cachedArenaOverlay) return cachedArenaOverlay;
  const W = 15 * 32; // 480
  const H = 12 * 32; // 384
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const p = (col, x, y, w = 1, h = 1) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

  // 1. Real hololive DREAMS 3-Lane Reddish-Terracotta Oval Running Track (cx=240, cy=176)
  //    Outer top=66, bottom=286, left=64 (lx=2), right=416 (lx=13) -> 36px wide = 3 crisp 12px lanes!
  const cx = 240;
  const cy = 176;
  const rx0 = 100;
  const ry0 = 34;
  const rIn = 40;
  const rOut = 76;

  const terra = ['#b36b4e', '#ab6448', '#bc7456', '#a45e43'];
  const terraDark = '#874b34';
  const curbCol = '#b8afa0';
  const curbShadow = '#696257';
  const chalk = '#ede7d8';
  const chalkWorn = '#d4cbb8';

  for (let y = 58; y < 296; y++) {
    for (let x = 56; x < 424; x++) {
      const dx = Math.max(0, Math.abs(x - cx) - rx0);
      const dy = Math.max(0, Math.abs(y - cy) - ry0);
      const d = Math.hypot(dx, dy);
      const h = fnHash(x >> 1, y >> 1, 211);

      if (d >= rIn - 1.4 && d <= rOut + 1.4) {
        if (d < rIn - 0.2 || d > rOut + 0.2) {
          // Crisp light stone track curb border seen in official PV!
          p(d > rOut + 0.8 || d < rIn - 0.8 ? curbShadow : curbCol, x, y);
        } else {
          let col = terra[h & 3];
          if (d < rIn + 1.2 || d > rOut - 1.2) col = terraDark;
          // 4 white athletic lane lines dividing the 36px track into 3 crisp lanes!
          else if (
            (d >= rIn + 1.8 && d < rIn + 3.0) ||
            (d > rOut - 3.0 && d <= rOut - 1.8) ||
            (d >= rIn + 11.4 && d < rIn + 12.6) ||
            (d >= rIn + 23.4 && d < rIn + 24.6)
          ) {
            col = (h % 11 === 0) ? terra[0] : ((h % 5 === 0) ? chalkWorn : chalk);
          }
          p(col, x, y);
        }
      } else if (d < rIn - 1.4) {
        // Subtle sunlit worn oval jump-rope practice zone in center grass (cx=240, cy=176)
        const jDist = Math.hypot((x - 240) * 0.42, (y - 176) * 1.15);
        if (jDist < 36 + (h % 5)) {
          if (jDist < 22 + (h % 4)) {
            p(['#5c7847', '#627f4b', '#567142', '#66834e'][h & 3], x, y);
          } else if ((h & 2) === 0) {
            p(['#557242', '#5b7846'][h & 1], x, y);
          }
        }
      }
    }
  }

  // 2. Five Crisp White Player Jump-Spot Rings along the central Hoppin' Rope jump line (5-player minigame!)
  for (const sx of [184, 212, 240, 268, 296]) {
    const sy = 171;
    p('rgba(235, 242, 224, 0.35)', sx - 5, sy - 2, 11, 5);
    p('rgba(245, 248, 236, 0.58)', sx - 3, sy - 1, 7, 3);
  }

  // 3. Walkable Hoppin' Rope Long Jump-Rope stretched across central green lawn (y=176..186)
  //    Glowing warm golden-cyan magic rope arc + subtle shadow + left/right rope-turner glow rings!
  for (const tx of [146, 334]) {
    p('rgba(165, 235, 255, 0.22)', tx - 9, 173, 19, 7);
    p('rgba(210, 248, 255, 0.42)', tx - 6, 174, 13, 5);
  }
  for (let rx = 152; rx <= 328; rx++) {
    const t = (rx - 240) / 88;
    const sag = Math.round((1 - t * t) * 9);
    const ry = 176 + sag;
    p('rgba(14, 20, 12, 0.38)', rx, ry + 3, 1, 2);
    p('rgba(255, 232, 136, 0.35)', rx, ry - 2, 1, 5);
    p('#6e5528', rx, ry - 1, 1, 3);
    p(((rx >> 1) & 1) ? '#fff7d4' : '#f2d06b', rx, ry, 1, 1);
  }
  for (const hx of [147, 328]) {
    p('#23180e', hx, 174, 6, 4);
    p('#c48446', hx + 1, 175, 4, 2);
    p('#f2bd77', hx + 1, 175, 3, 1);
  }

  // 4. Terracotta Brick Entrance Walkway connecting South Climbing Arch Steps (lx=7, ly=9..11) to South Track
  //    60px wide (+ 3px cream curbs) so curbs align pixel-exact with entrance_arch.png sloped stone curbs!
  {
    const wx0 = 7 * 32 - 14; // 210
    const ww = 60;
    for (let y = 286; y < 384; y++) {
      for (let x = wx0; x < wx0 + ww; x++) {
        const h = fnHash(x, y, 307);
        const col = ['#b36548', '#a85b3f', '#be6e50', '#9e5339'][h & 3];
        p(col, x, y);
      }
    }
    // Crisp cream-white stone curb borders matching entrance_arch curbs!
    p('#3b4046', wx0 - 4, 286, 1, 98);
    p('#c9b9a1', wx0 - 3, 286, 3, 98);
    p('#9b9082', wx0 - 1, 286, 1, 98);
    p('#9b9082', wx0 + ww, 286, 1, 98);
    p('#c9b9a1', wx0 + ww + 1, 286, 3, 98);
    p('#3b4046', wx0 + ww + 4, 286, 1, 98);
    // Neat staggered terracotta brick course lines
    for (let sy = 290; sy < 384; sy += 6) {
      p('#753d29', wx0, sy, ww, 1);
      p('#cf8263', wx0, sy + 1, ww, 1);
      const off = ((sy / 6) & 1) ? 0 : 6;
      for (let bx = wx0 + off; bx < wx0 + ww; bx += 12) {
        p('#753d29', bx, sy, 1, 6);
      }
    }
  }

  cachedArenaOverlay = c;
  return c;
}

// =========================================================================
// 2. 16-BIT HARMONY GARDEN PARK HEDGE & LIGHT-STONE RETAINING WALLS
//    (Sampled directly from panel_pekora_noel.png & panel_marine_flare.png!)
// =========================================================================
function drawParkHedgeCanopy(ctx, left, top, w, h, gx, gy) {
  const r = fnRng(fnHash(gx, gy, 541));
  const p = (c, x, y, ww, hh) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, ww, hh); };
  p('#1e4328', 0, 0, w, h);
  const cols = ['#26553f', '#2b5b30', '#356640', '#427433', '#4a7c3e', '#608935', '#7ba93b'];
  // Layered rounded organic 16-bit park bush clusters
  for (let by = 1; by < h - 2; by += 4) {
    for (let bx = 1; bx < w - 2; bx += 5) {
      const jx = bx + Math.floor(r() * 3) - 1;
      const jy = by + Math.floor(r() * 2);
      const cw = 4 + Math.floor(r() * 3);
      const ch = 3 + Math.floor(r() * 2);
      const ci = Math.min(cols.length - 1, Math.floor(r() * 4) + (jy < h / 2 ? 2 : 0));
      p(cols[ci], Math.max(0, jx), Math.max(0, jy), Math.min(cw, w - Math.max(0, jx)), Math.min(ch, h - Math.max(0, jy)));
      if (ci >= 3 && jy > 0) {
        p(cols[Math.min(cols.length - 1, ci + 1)], Math.max(0, jx + 1), Math.max(0, jy), Math.max(1, Math.min(cw - 2, w - Math.max(0, jx + 1))), 1);
      }
    }
  }
  // Occasional tiny Harmony Garden park flowerbud accents (warm cream / soft yellow / coral)
  if (r() < 0.42 && w >= 12 && h >= 8) {
    const flCol = ['#f2d98a', '#e87a68', '#f0ece1'][Math.floor(r() * 3)];
    const fx = 4 + Math.floor(r() * (w - 8));
    const fy = 2 + Math.floor(r() * (h - 5));
    p(flCol, fx, fy, 2, 1);
  }
}

function drawFantasyWallFront(ctx, gx, gy, lx, ly, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  const openN = !edges || edges.openN !== false;
  const openW = Boolean(edges && edges.openW);
  const openE = Boolean(edges && edges.openE);
  const r = fnRng(fnHash(gx, gy, 409));

  // Top 11px: Lush Manicured Park Hedge & Topiary Canopy framed by Cream-Stone Coping
  drawParkHedgeCanopy(ctx, left, top, 32, 11, gx, gy);
  if (openN) {
    p('#1a1f1c', 0, 0, 32, 1);
    p('#c9b9a1', 0, 1, 32, 2);
    p('#9b9082', 0, 2, 32, 1);
    p('#4c524b', 0, 3, 32, 1);
    for (let j = 8; j < 32; j += 8) p('#6e685f', j, 1, 1, 2);
  }
  if (openW) {
    p('#1a1f1c', 0, 0, 1, 11);
    p('#c9b9a1', 1, 0, 2, 11);
    p('#6e685f', 3, 0, 1, 11);
  }
  if (openE) {
    p('#6e685f', 28, 0, 1, 11);
    p('#c9b9a1', 29, 0, 2, 11);
    p('#1a1f1c', 31, 0, 1, 11);
  }

  // Cream-White Stone Garden Retaining Wall Ledge (y=11..13, matching panel_marine_flare & panel_pekora_noel!)
  p('#1b3022', 0, 10, 32, 1);
  p('#dcd1bf', 0, 11, 32, 1);
  p('#b0a28d', 0, 12, 32, 1);
  p('#6e685f', 0, 13, 32, 1);
  for (let d = 8; d < 32; d += 8) p('#7d756b', d, 11, 1, 2);

  // Clean 2-Course Harmony Garden Light-Stone Retaining Wall Masonry (y=14..25)
  const blocks = ['#9b9082', '#a89d8e', '#91877b', '#b0a494'];
  const hiBlk = ['#c2b6a4', '#cbc0ae', '#b8ac9b', '#d1c6b4'];
  p('#59534c', 0, 14, 32, 12);
  const courses = [
    { y: 14, h: 5, w: 16, off: 0 },
    { y: 20, h: 5, w: 16, off: 8 },
  ];
  for (let ci = 0; ci < courses.length; ci++) {
    const { y, h, w: bw, off } = courses[ci];
    for (let bx = -off; bx < 32; bx += bw) {
      const sx = Math.max(0, bx);
      const ex = Math.min(32, bx + bw - 1);
      if (ex <= sx) continue;
      const bi = fnHash(gx * 7 + bx, gy * 5 + ci, 733) & 3;
      p(blocks[bi], sx, y, ex - sx, h);
      p(hiBlk[bi], sx, y, ex - sx, 1);
      p('#787066', sx, y + h - 1, ex - sx, 1);
    }
  }
  // Tiny subtle park hedge leaf overhangs draping 1-2px onto the top stone ledge!
  for (let m = 0; m < 4; m++) {
    const mx = 2 + Math.floor(r() * 26);
    p(r() < 0.5 ? '#356640' : '#4a7c3e', mx, 11, 3, 2);
  }

  // Dark Slate-Charcoal Park Plinth Curb (y=26..31)
  p('#202635', 0, 26, 32, 5);
  for (let sx = 0; sx < 32; sx += 16) {
    p('#424a59', sx, 27, 15, 3);
    p('#606875', sx, 27, 15, 1);
    p('#2d3340', sx, 29, 15, 1);
    p('#1a1f2b', sx + 15, 27, 1, 3);
  }
  p('#141720', 0, 31, 32, 1);

  if (openW) p('#141720', 0, 11, 1, 21);
  if (openE) p('#141720', 31, 11, 1, 21);
}

function drawFantasyWallRoofBitmask(ctx, gx, gy, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, ww, hh) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, ww, hh); };
  const { openN, openS, openW, openE, diagNW, diagNE, diagSW, diagSE } = edges;

  // Lush Harmony Garden manicured park hedge & topiary canopy deck!
  drawParkHedgeCanopy(ctx, left, top, 32, 32, gx, gy);

  // Clean 8px Segmented Cream-Stone Garden Wall Coping along exposed boundaries
  if (openN) {
    p('#1a1f1c', 0, 0, 32, 1); p('#d1c4b0', 0, 1, 32, 2); p('#9b9082', 0, 2, 32, 1); p('#4a5449', 0, 3, 32, 1);
    for (let j = 8; j < 32; j += 8) p('#6e685f', j, 1, 1, 2);
  }
  if (openS) {
    p('#4a5449', 0, 28, 32, 1); p('#c9b9a1', 0, 29, 32, 2); p('#9b9082', 0, 30, 32, 1); p('#1a1f1c', 0, 31, 32, 1);
    for (let j = 8; j < 32; j += 8) p('#6e685f', j, 29, 1, 2);
  }
  if (openW) {
    p('#1a1f1c', 0, 0, 1, 32); p('#c9b9a1', 1, 0, 2, 32); p('#4a5449', 3, 0, 1, 32);
    for (let j = 8; j < 32; j += 8) p('#6e685f', 1, j, 2, 1);
  }
  if (openE) {
    p('#4a5449', 28, 0, 1, 32); p('#c9b9a1', 29, 0, 2, 32); p('#1a1f1c', 31, 0, 1, 32);
    for (let j = 8; j < 32; j += 8) p('#6e685f', 29, j, 2, 1);
  }
  if (!openN && !openW && diagNW) { p('#c9b9a1', 0, 0, 3, 3); p('#1a1f1c', 0, 0, 1, 1); }
  if (!openN && !openE && diagNE) { p('#c9b9a1', 29, 0, 3, 3); p('#1a1f1c', 31, 0, 1, 1); }
  if (!openS && !openW && diagSW) { p('#c9b9a1', 0, 29, 3, 3); p('#1a1f1c', 0, 31, 1, 1); }
  if (!openS && !openE && diagSE) { p('#c9b9a1', 29, 29, 3, 3); p('#1a1f1c', 31, 31, 1, 1); }
}

// =========================================================================
// 3. HERO 7-TILE HOLOLIVE DREAMS SOUTH ENTRANCE FACADE
//    Left Pekora/Noel Panels + Center Royal-Blue Climbing Arch & Brick Steps + Right Marine/Flare Panels!
// =========================================================================
function drawFantasyEntranceFacade(ctx, doorGx, doorGy, open) {
  const centerLeft = (doorGx - 1) * 32; // lx=6
  const top = doorGy * 32;              // ly=11
  const archImg = fnForgeImg('entrance_arch');
  const leftPanel = fnForgeImg('panel_pekora_noel');
  const rightPanel = fnForgeImg('panel_marine_flare');

  // 1. Left & Right 2-Tile Wing Panels (aligned flush with bottom stone plinth at top+32!)
  if (leftPanel) {
    const lLeft = (doorGx - 3) * 32; // lx=4..5
    const ldx = Math.round(lLeft + (64 - leftPanel.naturalWidth) / 2) - 1;
    const ldy = Math.round(top + 32 - leftPanel.naturalHeight);
    ctx.drawImage(leftPanel, ldx, ldy);
    // Subtle stadium floodlight glow at top-left 6-bulb bank
    drawFantasyWarmGlow(ctx, ldx + 22, ldy + 12, 18, 'rgba(255, 248, 200, 0.22)', 'rgba(255, 232, 150, 0.07)');
  }
  if (rightPanel) {
    const rLeft = (doorGx + 2) * 32; // lx=9..10
    const rdx = Math.round(rLeft + (64 - rightPanel.naturalWidth) / 2) + 1;
    const rdy = Math.round(top + 32 - rightPanel.naturalHeight);
    ctx.drawImage(rightPanel, rdx, rdy);
    // Subtle stadium floodlight glow at top-right 6-bulb bank
    drawFantasyWarmGlow(ctx, rdx + rightPanel.naturalWidth - 20, rdy + 12, 18, 'rgba(255, 248, 200, 0.22)', 'rgba(255, 232, 150, 0.07)');
  }

  // 2. Center 3-Tile Hero Royal-Blue Climbing Arch + Terracotta Brick Steps + Giant Golden Flexing Bicep Emblem!
  if (archImg) {
    const dx = Math.round(centerLeft + (96 - archImg.naturalWidth) / 2); // centerLeft - 3
    const dy = Math.round(top + 32 - archImg.naturalHeight);             // top - 44
    ctx.drawImage(archImg, dx, dy);

    if (!open) {
      // CLOSED state: Crisp 16-bit brown-timber & brass double athletic park barrier gate spanning x=20..81, y=49..67
      // across the terracotta staircase opening (clearly communicates blocked entry in DCSS while keeping arch & stairs visible!)
      const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(dx + x, dy + y, w, h); };
      // Subtle cast shadow onto lower steps
      p('rgba(16, 12, 10, 0.36)', 20, 67, 62, 3);
      // Left & Right sturdy iron-capped timber gate posts tucked inside the cream stair curbs
      for (const px of [19, 79]) {
        p('#1c120b', px, 47, 5, 21);
        p('#7d4f2b', px + 1, 48, 3, 19);
        p('#b57c4b', px + 1, 48, 2, 2);
        p('#d9b24c', px + 1, 46, 3, 2);
      }
      // Double wooden park barrier gates meeting at center x=50..51
      // Top & bottom horizontal rails
      p('#1c120b', 24, 49, 55, 4);
      p('#9c6538', 24, 50, 55, 2);
      p('#c78d56', 24, 50, 55, 1);
      p('#1c120b', 24, 62, 55, 4);
      p('#85532c', 24, 63, 55, 2);
      // Center vertical meeting stiles + decorative vertical slats
      for (let sx = 28; sx <= 74; sx += 6) {
        if (sx === 52) continue;
        p('#1c120b', sx, 52, 4, 11);
        p('#8f5b32', sx + 1, 53, 2, 9);
        p('#b87e4c', sx + 1, 53, 1, 9);
      }
      // Center double-gate seam + bright athletic blue/gold warning bar & brass padlock
      p('#1c120b', 48, 49, 6, 17);
      p('#7a4d29', 49, 50, 2, 15);
      p('#7a4d29', 51, 50, 2, 15);
      p('#1c120b', 50, 50, 1, 15);
      // Crisp royal-blue & yellow diagonal athletic barrier band across the middle
      p('#1c120b', 24, 55, 55, 5);
      for (let bx = 25; bx < 78; bx += 6) {
        const isBlue = ((bx - 25) / 6) % 2 === 0;
        p(isBlue ? '#2f5ec4' : '#edc447', bx, 56, Math.min(6, 78 - bx), 3);
        p(isBlue ? '#5688eb' : '#fff099', bx, 56, Math.min(6, 78 - bx), 1);
      }
      // Center golden brass padlock clasp
      p('#1c120b', 48, 55, 6, 6);
      p('#e8bc43', 49, 56, 4, 4);
      p('#fff099', 49, 56, 3, 1);
      p('#8a6518', 50, 58, 2, 1);
    }
    return;
  }

  // Minimal clean code fallback (?art=code)
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(centerLeft + x, top + y, w, h); };
  p('#2f5ec4', 10, -10, 76, 16);
  p('#b36548', 24, 6, 48, 26);
  if (!open) p('#8f5b32', 24, 14, 48, 8);
}

// =========================================================================
// 4. ALL 12 PURE-1X INTERIOR ATHLETIC & HOPPIN' ROPE PROPS
// =========================================================================
function drawFantasyProp(ctx, kind, gx, gy, span = 1, dxExtra = 0) {
  const ox = gx * 32;
  const oy = gy * 32;
  const wPx = span * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(ox + x, oy + y, w, h); };

  const MAP = {
    'vaulting-box':      { key: 'vaulting_box',      baseOff: 27, dxOff: 0,  shadow: { rx: 32, ry: 4 } },
    'red-jungle-gym':    { key: 'red_jungle_gym',    baseOff: 27, dxOff: 0,  shadow: { rx: 32, ry: 4 } },
    'blue-athletic-bar': { key: 'blue_athletic_bar', baseOff: 28, dxOff: 0,  shadow: { rx: 32, ry: 4 } },
    'bouldering-wall-l': { key: 'bouldering_wall',   baseOff: 31, dxOff: 6,  mirror: false, shadow: { rx: 16, ry: 4 } },
    'bouldering-wall-r': { key: 'bouldering_wall',   baseOff: 31, dxOff: -6, mirror: true,  shadow: { rx: 16, ry: 4 } },
    'striped-gym-ball':  { key: 'striped_gym_ball',  baseOff: 30, dxOff: 2,  shadow: { rx: 16, ry: 4 } },
    'giant-gyudon':      { key: 'giant_gyudon',      baseOff: 30, dxOff: -2, shadow: { rx: 18, ry: 4 } },
    'cones-hoop':        { key: 'cones_hoop',        baseOff: 30, dxOff: 0,  shadow: { rx: 17, ry: 3 } },
    'nousagi-props':     { key: 'nousagi_props',     baseOff: 30, dxOff: 0,  shadow: { rx: 20, ry: 4 } },
    'tire-stack':        { key: 'tire_stack',        baseOff: 30, dxOff: 0,  shadow: { rx: 17, ry: 4 } },
    'park-bench':        { key: 'park_bench',        baseOff: 30, dxOff: 0,  shadow: { rx: 31, ry: 4 } },
    'park-lamp':         { key: 'park_lamp',         baseOff: 30, dxOff: 0,  shadow: { rx: 8,  ry: 3 }, lampGlow: true },
    'ground-spotlight':  { key: 'ground_spotlight',  baseOff: 29, dxOff: 0,  shadow: { rx: 11, ry: 3 }, spotGlow: true },
  };

  const spec = MAP[kind];
  if (!spec) return;
  const img = fnForgeImg(spec.key);
  if (img) {
    const dx = Math.round(ox + (wPx - img.naturalWidth) / 2) + (spec.dxOff || 0) + dxExtra;
    const dy = Math.round(oy + spec.baseOff - img.naturalHeight);
    const shCx = ox + wPx / 2 + (spec.dxOff || 0) + dxExtra;

    if (spec.shadow) {
      drawFantasyShadowEllipse(ctx, shCx, oy + 29, spec.shadow.rx, spec.shadow.ry, 0.28);
    }
    if (spec.lampGlow) {
      drawFantasyWarmGlow(ctx, shCx, dy + 8, 22, 'rgba(255, 236, 165, 0.30)', 'rgba(255, 208, 110, 0.10)');
    }
    if (spec.spotGlow) {
      drawFantasyWarmGlow(ctx, shCx, dy + 10, 20, 'rgba(255, 245, 196, 0.24)', 'rgba(255, 230, 145, 0.08)');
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
  p('#2f5ec4', 2, 4, wPx - 4, 24);
  p('#c9b9a1', 6, 8, wPx - 12, 16);
}

function drawNorthWoodenParkFence(ctx, fx, fy) {
  const ox = fx * 32;
  const oy = fy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(ox + x, oy + y, w, h); };
  const fenceSegs = [
    [94, 158],   // lx=3..4 in front of vaulting box
    [194, 286],  // lx=6..8 in front of red jungle gym
    [322, 386],  // lx=10..11 in front of blue athletic bar
  ];
  for (const [fx0, fx1] of fenceSegs) {
    p('rgba(14, 20, 12, 0.28)', fx0, 64, fx1 - fx0, 2);
    p('#382314', fx0, 57, fx1 - fx0, 3);
    p('#8f5d38', fx0, 58, fx1 - fx0, 1);
    p('#382314', fx0, 61, fx1 - fx0, 3);
    p('#8f5d38', fx0, 62, fx1 - fx0, 1);
    for (let px = fx0; px <= fx1 - 4; px += 16) {
      p('#26170c', px, 54, 4, 11);
      p('#754a2a', px + 1, 55, 2, 9);
      p('#b07a4e', px + 1, 55, 2, 1);
    }
    const pxEnd = fx1 - 4;
    p('#26170c', pxEnd, 54, 4, 11);
    p('#754a2a', pxEnd + 1, 55, 2, 9);
    p('#b07a4e', pxEnd + 1, 55, 2, 1);
  }
}

// =========================================================================
// 5. FULL 3기생 도타바타 그라운드 FACILITY RENDERER (Non-Rectangular Park 15x12)
// =========================================================================
function drawFantasyGroundFacility(ctx, fantasy, doorsOpen = false) {
  const { x: fx, y: fy, w, h, shape, props, entrance } = fantasy;
  const cellAt = (lx, ly) => (lx < 0 || ly < 0 || lx >= w || ly >= h) ? '.' : shape[ly][lx];
  const isW = (lx, ly) => cellAt(lx, ly) === 'W';

  // PASS 1: Bright-Balanced 16-Bit Harmony Garden Park Turf on all interior 'G' and doorway 'D' tiles
  for (let ly = 0; ly < h; ly++) {
    for (let lx = 0; lx < w; lx++) {
      const ch = cellAt(lx, ly);
      if (ch === 'G' || ch === 'D') drawFantasyTurfTile(ctx, fx + lx, fy + ly);
    }
  }

  // PASS 2: Cached 3-Lane Reddish-Terracotta Oval Track + Wooden Park Fence + Hoppin' Rope + Brick Walkway
  ctx.drawImage(getFantasyArenaTrackCanvas(), fx * 32, fy * 32);

  // PASS 2B: Soft Dynamic Drop Shadows from adjacent park hedge walls onto turf
  for (let ly = 0; ly < h; ly++) {
    for (let lx = 0; lx < w; lx++) {
      if (cellAt(lx, ly) !== 'G') continue;
      const left = (fx + lx) * 32;
      const top = (fy + ly) * 32;
      if (isW(lx, ly - 1)) {
        ctx.fillStyle = 'rgba(12, 18, 12, 0.28)';
        ctx.fillRect(left, top, 32, 4);
        ctx.fillStyle = 'rgba(12, 18, 12, 0.12)';
        ctx.fillRect(left, top + 4, 32, 3);
      }
      if (isW(lx - 1, ly)) {
        ctx.fillStyle = 'rgba(12, 18, 12, 0.18)';
        ctx.fillRect(left, top, 3, 32);
      }
      if (isW(lx + 1, ly)) {
        ctx.fillStyle = 'rgba(12, 18, 12, 0.18)';
        ctx.fillRect(left + 29, top, 3, 32);
      }
    }
  }

  // PASS 3: 8-Direction Auto-Bitmask Harmony Garden Park Hedge & Light-Stone Retaining Walls
  for (let ly = 0; ly < h; ly++) {
    for (let lx = 0; lx < w; lx++) {
      if (!isW(lx, ly)) continue;
      const gx = fx + lx;
      const gy = fy + ly;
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
        drawFantasyWallFront(ctx, gx, gy, lx, ly, edges);
      } else {
        drawFantasyWallRoofBitmask(ctx, gx, gy, edges);
      }
    }
  }

  // PASS 4: Y-Sorted Interior Athletic Props + Low North Wooden Park Fence + Hero 7-Tile South Entrance Facade
  const renderQueue = [];
  for (const prop of props) {
    const dxExtra = prop.kind === 'park-bench' ? (prop.x - fx < 7 ? 3 : -3) : 0;
    renderQueue.push({ sortY: prop.y, order: 1, draw: () => drawFantasyProp(ctx, prop.kind, prop.x, prop.y, prop.span, dxExtra) });
  }
  renderQueue.push({
    sortY: fy + 1.5,
    order: 1,
    draw: () => drawNorthWoodenParkFence(ctx, fx, fy),
  });
  renderQueue.push({
    sortY: entrance.y,
    order: 2,
    draw: () => drawFantasyEntranceFacade(ctx, entrance.x, entrance.y, doorsOpen),
  });

  renderQueue.sort((a, b) => (a.sortY - b.sortY) || (a.order - b.order));
  for (const item of renderQueue) item.draw();
}
