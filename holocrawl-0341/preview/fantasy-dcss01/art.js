// Gen 3 Dotabata Ground (3기생 도타바타 그라운드 · HOLOLIVE FANTASY) — Authentic hololive DREAMS 16-Bit Renderer
// 100% faithfully rebuilt on gpt-6.3-astra from official hololive DREAMS (Harmony Garden) ドタバタグラウンド & ホッピン・ロープ screenshots:
// - 22 untouched pure-1x gpt-6.3-astra 16-bit sprites (<=32 colors, 0 semi, 0 fringe, zero non-integer scaling)
// - Seamless 6.3 Harmony Garden Park Retaining Walls (wall_face_0..2, 32x22) & Vertical Manicured Hedge Walls (wall_vert_0..2, 32x32)
// - Pixel-Locked Closed/Open 3-Tile Climbing Arch Pair (entrance_arch / entrance_arch_open, 102x86, outerDiffs=0, centerA(open)=0)
// - Hero 7-Tile South Entrance Facade: Left Pekora/Noel Panels + Center Climbing Arch w/ Golden Bicep & Brick Steps + Right Marine/Flare Panels
// - Lush 16-bit mowed emerald grass turf + 3-lane reddish-terracotta oval running track w/ crisp white lines
//   + inner brown 2-rail wooden park fence + walkable Hoppin' Rope stretched glowing jump rope & 5 white player jump markers
// - Real PV interior equipment with pixel-measured multi-segment contact shadows + 16-bit Bayer lighting (HoloPixelLight)

const FN_USE_FORGE = !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('art') === 'code');

const FN_ASSET_BASE = (() => {
  if (typeof document !== 'undefined' && document.currentScript && document.currentScript.src) {
    return new URL('./assets/forge/', document.currentScript.src).href;
  }
  return './assets/forge/';
})();

const FN_FORGE_FILES = {
  wall_face_0: 'wall_face_0.png',
  wall_face_1: 'wall_face_1.png',
  wall_face_2: 'wall_face_2.png',
  wall_vert_0: 'wall_vert_0.png',
  wall_vert_1: 'wall_vert_1.png',
  wall_vert_2: 'wall_vert_2.png',
  entrance_arch: 'entrance_arch.png',
  entrance_arch_open: 'entrance_arch_open.png',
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
    img.src = FN_ASSET_BASE + file + '?v=4';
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
  const W = 23 * 32; // 736
  const H = 17 * 32; // 544
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const p = (col, x, y, w = 1, h = 1) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

  // 1. Grand 23x17 hololive DREAMS 3-Lane Reddish-Terracotta Oval Running Track (cx=368, cy=248)
  //    Outer top=94 (ly=2.94), bottom=402 (ly=12.56), left=110 (lx=3.44), right=626 (lx=19.56) -> 40px wide = 3 crisp 13px lanes!
  const cx = 368;
  const cy = 248;
  const rx0 = 160;
  const ry0 = 56;
  const rIn = 58;
  const rOut = 98;

  const terra = ['#b36b4e', '#ab6448', '#bc7456', '#a45e43'];
  const terraDark = '#874b34';
  const curbCol = '#b8afa0';
  const curbShadow = '#696257';
  const chalk = '#ede7d8';
  const chalkWorn = '#d4cbb8';

  for (let y = 86; y < 410; y++) {
    for (let x = 102; x < 634; x++) {
      const dx = Math.max(0, Math.abs(x - cx) - rx0);
      const dy = Math.max(0, Math.abs(y - cy) - ry0);
      const d = Math.hypot(dx, dy);
      const h = fnHash(x >> 1, y >> 1, 211);

      if (d >= rIn - 1.5 && d <= rOut + 1.5) {
        if (d < rIn - 0.2 || d > rOut + 0.2) {
          // Crisp light stone track curb border seen in official PV!
          p(d > rOut + 0.9 || d < rIn - 0.9 ? curbShadow : curbCol, x, y);
        } else {
          let col = terra[h & 3];
          if (d < rIn + 1.2 || d > rOut - 1.2) col = terraDark;
          // 4 crisp white athletic lane lines dividing the 40px track into 3 wide lanes!
          else if (
            (d >= rIn + 1.8 && d < rIn + 3.0) ||
            (d > rOut - 3.0 && d <= rOut - 1.8) ||
            (d >= rIn + 12.8 && d < rIn + 14.0) ||
            (d >= rIn + 25.8 && d < rIn + 27.0)
          ) {
            col = (h % 11 === 0) ? terra[0] : ((h % 5 === 0) ? chalkWorn : chalk);
          }
          p(col, x, y);
        }
      } else if (d < rIn - 1.5) {
        // Subtle sunlit worn oval jump-rope practice zone in center grass (cx=368, cy=248)
        const jDist = Math.hypot((x - 368) * 0.34, (y - 248) * 0.95);
        if (jDist < 48 + (h % 6)) {
          if (jDist < 30 + (h % 5)) {
            p(['#5c7847', '#627f4b', '#567142', '#66834e'][h & 3], x, y);
          } else if ((h & 2) === 0) {
            p(['#557242', '#5b7846'][h & 1], x, y);
          }
        }
      }
    }
  }

  // 1B. Crisp Chalk Start / Finish Sprint Line on the South Straightaway aligned with entrance center (cx=368)
  for (let sy = 365; sy <= 398; sy++) {
    const chk = ((sy >> 1) & 1) === 0;
    p(chk ? '#ede7d8' : '#b8afa0', 367, sy, 2, 1);
    p(chk ? '#b8afa0' : '#ede7d8', 369, sy, 2, 1);
  }

  // 2. Five Crisp White Player Jump-Spot Rings along the central Hoppin' Rope jump line (5-player minigame!)
  for (const sx of [284, 326, 368, 410, 452]) {
    const sy = 240;
    p('rgba(235, 242, 224, 0.35)', sx - 6, sy - 2, 13, 5);
    p('rgba(245, 248, 236, 0.60)', sx - 4, sy - 1, 9, 3);
  }

  // 3. Walkable Grand Hoppin' Rope Long Jump-Rope stretched across central green lawn (x=244..492, y=246..258)
  for (const tx of [238, 498]) {
    p('rgba(165, 235, 255, 0.22)', tx - 10, 243, 21, 7);
    p('rgba(210, 248, 255, 0.42)', tx - 7, 244, 15, 5);
  }
  for (let rx = 244; rx <= 492; rx++) {
    const t = (rx - 368) / 124;
    const sag = Math.round((1 - t * t) * 11);
    const ry = 246 + sag;
    p('rgba(14, 20, 12, 0.38)', rx, ry + 3, 1, 2);
    p('rgba(255, 232, 136, 0.35)', rx, ry - 2, 1, 5);
    p('#6e5528', rx, ry - 1, 1, 3);
    p(((rx >> 1) & 1) ? '#fff7d4' : '#f2d06b', rx, ry, 1, 1);
  }
  for (const hx of [239, 492]) {
    p('#23180e', hx, 244, 6, 4);
    p('#c48446', hx + 1, 245, 4, 2);
    p('#f2bd77', hx + 1, 245, 3, 1);
  }

  // 4. Grand Terracotta Brick Entrance Avenue connecting South Climbing Arch Steps (lx=11, ly=12..16) to South Track
  //    60px wide (+ 3px cream curbs) so curbs align pixel-exact with entrance_arch.png sloped stone curbs (338..398)!
  {
    const wx0 = 11 * 32 - 14; // 338
    const ww = 60;
    const wy0 = 402;
    const wh = H - wy0; // 142px
    for (let y = wy0; y < H; y++) {
      for (let x = wx0; x < wx0 + ww; x++) {
        const h = fnHash(x, y, 307);
        const col = ['#b36548', '#a85b3f', '#be6e50', '#9e5339'][h & 3];
        p(col, x, y);
      }
    }
    p('#3b4046', wx0 - 4, wy0, 1, wh);
    p('#c9b9a1', wx0 - 3, wy0, 3, wh);
    p('#9b9082', wx0 - 1, wy0, 1, wh);
    p('#9b9082', wx0 + ww, wy0, 1, wh);
    p('#c9b9a1', wx0 + ww + 1, wy0, 3, wh);
    p('#3b4046', wx0 + ww + 4, wy0, 1, wh);
    for (let sy = wy0 + 4; sy < H; sy += 6) {
      p('#753d29', wx0, sy, ww, 1);
      p('#cf8263', wx0, sy + 1, ww, 1);
      const off = (((sy - wy0) / 6) & 1) ? 0 : 6;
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
//    (Astra 6.3 Seamless wall_face_0..2 & wall_vert_0..2 + Code Fallback)
// =========================================================================
const FN_HORIZ_HEDGE_CACHE = [];
function getFantasyHorizHedgeStrip(variantIdx) {
  const idx = ((variantIdx % 3) + 3) % 3;
  if (FN_HORIZ_HEDGE_CACHE[idx]) return FN_HORIZ_HEDGE_CACHE[idx];
  const vImg = fnForgeImg(`wall_vert_${idx}`);
  if (!vImg) return null;
  // Rotate the vertically seamless 24x32 lush hedge foliage center by 90 deg -> 32x24 horizontally seamless canopy!
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 24;
  const ictx = c.getContext('2d');
  ictx.imageSmoothingEnabled = false;
  ictx.translate(0, 24);
  ictx.rotate(-Math.PI / 2);
  ictx.drawImage(vImg, 4, 0, 24, 32, 0, 0, 24, 32);
  FN_HORIZ_HEDGE_CACHE[idx] = c;
  return c;
}

function drawParkHedgeCanopy(ctx, left, top, w, h, gx, gy) {
  // Prefer Astra 6.3 seamless foliage canopy when loaded
  if (h <= 12) {
    const hStrip = getFantasyHorizHedgeStrip(gx);
    if (hStrip) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(hStrip, 0, 6, Math.min(32, w), h, left, top, Math.min(32, w), h);
      return;
    }
  } else {
    const vImg = fnForgeImg(`wall_vert_${((gy % 3) + 3) % 3}`);
    if (vImg) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(vImg, 4, 0, 24, Math.min(32, h), left, top, 24, Math.min(32, h));
      if (w > 24) ctx.drawImage(vImg, 4, 0, Math.min(24, w - 24), Math.min(32, h), left + 24, top, Math.min(24, w - 24), Math.min(32, h));
      return;
    }
  }

  // Code fallback (?art=code)
  const r = fnRng(fnHash(gx, gy, 541));
  const p = (c, x, y, ww, hh) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, ww, hh); };
  p('#1e4328', 0, 0, w, h);
  const cols = ['#26553f', '#2b5b30', '#356640', '#427433', '#4a7c3e', '#608935', '#7ba93b'];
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

  // Top 10px: Lush 6.3 Manicured Park Hedge Canopy framed by Cream-Stone Coping
  drawParkHedgeCanopy(ctx, left, top, 32, 10, gx, gy);
  if (openN) {
    p('#1a1f1c', 0, 0, 32, 1);
    p('#d1c4b0', 0, 1, 32, 2);
    p('#9b9082', 0, 2, 32, 1);
    p('#243822', 0, 3, 32, 1);
    for (let j = 8; j < 32; j += 8) p('#6e685f', j, 1, 1, 2);
  }
  if (openW) {
    p('#1a1f1c', 0, 0, 1, 10);
    p('#c9b9a1', 1, 0, 2, 10);
    p('#6e685f', 3, 0, 1, 10);
  }
  if (openE) {
    p('#6e685f', 28, 0, 1, 10);
    p('#c9b9a1', 29, 0, 2, 10);
    p('#1a1f1c', 31, 0, 1, 10);
  }

  // Bottom 22px (y=10..31): Astra 6.3 Seamless Light-Stone Park Retaining Wall (wall_face_0..2)
  const faceImg = fnForgeImg(`wall_face_${((lx % 3) + 3) % 3}`);
  if (faceImg) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(faceImg, left, top + 10);
    if (openW) p('#141720', 0, 10, 1, 22);
    if (openE) p('#141720', 31, 10, 1, 22);
    return;
  }

  // Code fallback (?art=code)
  const r = fnRng(fnHash(gx, gy, 409));
  p('#1b3022', 0, 10, 32, 1);
  p('#dcd1bf', 0, 11, 32, 1);
  p('#b0a28d', 0, 12, 32, 1);
  p('#6e685f', 0, 13, 32, 1);
  for (let d = 8; d < 32; d += 8) p('#7d756b', d, 11, 1, 2);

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
  for (let m = 0; m < 4; m++) {
    const mx = 2 + Math.floor(r() * 26);
    p(r() < 0.5 ? '#356640' : '#4a7c3e', mx, 11, 3, 2);
  }
  p('#202635', 0, 26, 32, 5);
  for (let sx = 0; sx < 32; sx += 16) {
    p('#424a59', sx, 27, 15, 3);
    p('#606875', sx, 27, 15, 1);
    p('#2d3340', sx, 29, 15, 1);
    p('#1a1f2b', sx + 15, 27, 1, 3);
  }
  p('#141720', 0, 31, 32, 1);
  if (openW) p('#141720', 0, 10, 1, 22);
  if (openE) p('#141720', 31, 10, 1, 22);
}

function drawFantasyWallRoofBitmask(ctx, gx, gy, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, ww, hh) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, ww, hh); };
  const { openN, openS, openW, openE, diagNW, diagNE, diagSW, diagSE } = edges;
  const vImg = fnForgeImg(`wall_vert_${((gy % 3) + 3) % 3}`);

  // Direct 1-tile vertical park hedge wall segment (left & right exposed): draw full seamless 6.3 wall_vert_0..2!
  if (!openN && !openS && openW && openE && vImg) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(vImg, left, top);
    return;
  }

  // Thick corners / L-junctions: fill lush 6.3 foliage deck + segmented cream-stone coping strictly on exposed edges
  drawParkHedgeCanopy(ctx, left, top, 32, 32, gx, gy);

  if (openN) {
    p('#1a1f1c', 0, 0, 32, 1); p('#d1c4b0', 0, 1, 32, 2); p('#9b9082', 0, 2, 32, 1); p('#243822', 0, 3, 32, 1);
    for (let j = 8; j < 32; j += 8) p('#6e685f', j, 1, 1, 2);
  }
  if (openS) {
    p('#243822', 0, 28, 32, 1); p('#c9b9a1', 0, 29, 32, 2); p('#9b9082', 0, 30, 32, 1); p('#1a1f1c', 0, 31, 32, 1);
    for (let j = 8; j < 32; j += 8) p('#6e685f', j, 29, 1, 2);
  }
  if (openW) {
    p('#1a1f1c', 0, 0, 1, 32); p('#c9b9a1', 1, 0, 2, 32); p('#243822', 3, 0, 1, 32);
    for (let j = 8; j < 32; j += 8) p('#6e685f', 1, j, 2, 1);
  }
  if (openE) {
    p('#243822', 28, 0, 1, 32); p('#c9b9a1', 29, 0, 2, 32); p('#1a1f1c', 31, 0, 1, 32);
    for (let j = 8; j < 32; j += 8) p('#6e685f', 29, j, 2, 1);
  }
  if (!openN && !openW && diagNW) { p('#c9b9a1', 0, 0, 3, 3); p('#1a1f1c', 0, 0, 1, 1); }
  if (!openN && !openE && diagNE) { p('#c9b9a1', 29, 0, 3, 3); p('#1a1f1c', 31, 0, 1, 1); }
  if (!openS && !openW && diagSW) { p('#c9b9a1', 0, 29, 3, 3); p('#1a1f1c', 0, 31, 1, 1); }
  if (!openS && !openE && diagSE) { p('#c9b9a1', 29, 29, 3, 3); p('#1a1f1c', 31, 31, 1, 1); }
}

// =========================================================================
// 3. HERO 7-TILE HOLOLIVE DREAMS SOUTH ENTRANCE FACADE
//    Left Pekora/Noel Panels + Pixel-Locked Closed/Open Climbing Arch + Right Marine/Flare Panels!
// =========================================================================
function drawFantasyEntranceFacade(ctx, doorGx, doorGy, open) {
  const centerLeft = (doorGx - 1) * 32; // lx=6
  const top = doorGy * 32;              // ly=11
  const archImg = fnForgeImg(open ? 'entrance_arch_open' : 'entrance_arch') || fnForgeImg('entrance_arch');
  const leftPanel = fnForgeImg('panel_pekora_noel');
  const rightPanel = fnForgeImg('panel_marine_flare');

  const archW = archImg ? archImg.naturalWidth : 102;
  const archDx = Math.round(centerLeft + (96 - archW) / 2); // 189

  // 1. Left & Right 2-Tile Wing Panels tucked flush against the arch bollards (zero overlap!)
  if (leftPanel) {
    const ldx = archDx - leftPanel.naturalWidth; // 189 - 69 = 120
    const ldy = Math.round(top + 32 - leftPanel.naturalHeight);
    ctx.drawImage(leftPanel, ldx, ldy);
    // 16-bit Bayer warm stadium floodlight glow on the 6-bulb bank
    drawFantasyWarmGlow(ctx, ldx + 22, ldy + 12, 18, 'rgba(255, 248, 200, 0.22)', 'rgba(255, 232, 150, 0.07)');
  }
  if (rightPanel) {
    const rdx = archDx + archW; // 189 + 102 = 291
    const rdy = Math.round(top + 32 - rightPanel.naturalHeight);
    ctx.drawImage(rightPanel, rdx, rdy);
    // 16-bit Bayer warm stadium floodlight glow on the 6-bulb bank
    drawFantasyWarmGlow(ctx, rdx + rightPanel.naturalWidth - 20, rdy + 12, 18, 'rgba(255, 248, 200, 0.22)', 'rgba(255, 232, 150, 0.07)');
  }

  // 2. Center 3-Tile Pixel-Locked Closed/Open Royal-Blue Climbing Arch (102x86, outerDiffs=0!)
  if (archImg) {
    const dy = Math.round(top + 32 - archImg.naturalHeight); // top - 54
    ctx.drawImage(archImg, archDx, dy);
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
//    (Pixel-Measured 2-Tier Multi-Segment Grounded Contact Shadows!)
// =========================================================================
function drawFantasyFootShadows(ctx, dx, baseY, width, segments, mirror = false) {
  ctx.save();
  for (const [s0, s1] of segments) {
    const a = mirror ? (width - 1 - s1) : s0;
    const b = mirror ? (width - 1 - s0) : s1;
    const sw = Math.max(2, b - a + 1);
    const sx = Math.round(dx + a);
    // Outer soft ground ambient pad
    ctx.fillStyle = 'rgba(10, 16, 10, 0.20)';
    ctx.fillRect(sx - 1, baseY - 1, sw + 2, 4);
    // Inner crisp contact core directly under pixel base
    ctx.fillStyle = 'rgba(8, 13, 8, 0.36)';
    ctx.fillRect(sx, baseY, sw, 2);
  }
  ctx.restore();
}

function drawFantasyProp(ctx, kind, gx, gy, span = 1, dxExtra = 0) {
  const ox = gx * 32;
  const oy = gy * 32;
  const wPx = span * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(ox + x, oy + y, w, h); };

  const MAP = {
    'vaulting-box':      { key: 'vaulting_box',      baseOff: 27, dxOff: 0,  foot: [[0, 80]] },
    'red-jungle-gym':    { key: 'red_jungle_gym',    baseOff: 27, dxOff: 0,  foot: [[0, 10], [70, 80]] },
    'blue-athletic-bar': { key: 'blue_athletic_bar', baseOff: 27, dxOff: 0,  foot: [[0, 12], [15, 26], [52, 63], [66, 78]] },
    'bouldering-wall-l': { key: 'bouldering_wall',   baseOff: 31, dxOff: 6,  mirror: false, foot: [[0, 34]] },
    'bouldering-wall-r': { key: 'bouldering_wall',   baseOff: 31, dxOff: -6, mirror: true,  foot: [[0, 34]] },
    'striped-gym-ball':  { key: 'striped_gym_ball',  baseOff: 30, dxOff: 2,  foot: [[1, 28]] },
    'giant-gyudon':      { key: 'giant_gyudon',      baseOff: 30, dxOff: -2, foot: [[10, 24]] },
    'cones-hoop':        { key: 'cones_hoop',        baseOff: 30, dxOff: 0,  foot: [[0, 25], [29, 48]] },
    'nousagi-props':     { key: 'nousagi_props',     baseOff: 30, dxOff: 0,  foot: [[2, 22], [25, 52]] },
    'tire-stack':        { key: 'tire_stack',        baseOff: 30, dxOff: 0,  foot: [[2, 44]] },
    'park-bench':        { key: 'park_bench',        baseOff: 30, dxOff: 0,  foot: [[3, 8], [52, 57]] },
    'park-lamp':         { key: 'park_lamp',         baseOff: 30, dxOff: 0,  foot: [[0, 14]], lampGlow: true },
    'ground-spotlight':  { key: 'ground_spotlight',  baseOff: 29, dxOff: 0,  foot: [[4, 31]], spotGlow: true },
  };

  const spec = MAP[kind];
  if (!spec) return;
  const img = fnForgeImg(spec.key);
  if (img) {
    const dx = Math.round(ox + (wPx - img.naturalWidth) / 2) + (spec.dxOff || 0) + dxExtra;
    const dy = Math.round(oy + spec.baseOff - img.naturalHeight);
    const shCx = ox + wPx / 2 + (spec.dxOff || 0) + dxExtra;

    if (spec.foot) {
      drawFantasyFootShadows(ctx, dx, oy + spec.baseOff, img.naturalWidth, spec.foot, Boolean(spec.mirror));
    }
    if (spec.lampGlow) {
      drawFantasyWarmGlow(ctx, shCx, dy + 8, 22, 'rgba(255, 236, 165, 0.30)', 'rgba(255, 208, 110, 0.10)');
    }
    if (spec.spotGlow) {
      drawFantasyWarmGlow(ctx, shCx, dy + 11, 20, 'rgba(255, 245, 196, 0.24)', 'rgba(255, 230, 145, 0.08)');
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
    [148, 236],  // lx=5..6 in front of vaulting box (81px)
    [322, 414],  // lx=10..12 in front of red jungle gym (81px)
    [500, 588],  // lx=16..17 in front of blue athletic bar (79px)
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
    const lx = prop.x - fx;
    const dxExtra = prop.kind === 'park-bench'
      ? (lx < 11 ? 2 : -2)
      : prop.kind === 'tire-stack'
        ? (lx <= 2 ? 7 : lx >= 20 ? -7 : 0)
        : 0;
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
