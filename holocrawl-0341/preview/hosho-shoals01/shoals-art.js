// Houshou Shipwreck Coast 16-bit Renderer (호쇼 난파 해변 1-3층 · DCSS 0.34.1 Shoals equivalent)
// Uses shared HoloWater (lagoon theme), seamless 128x128 coastal sand, weathered boardwalk planks,
// stratified coastal sea-stack rock cliffs, Unified 4-Way 6.3 Ship Hull Wall Coping, PixelCore 2D coastal lighting,
// authentic DCSS Low(-18)/High(+25) Tide toggle, and 29 pure-1x Astra 6.3 sprites.
(() => {
  const view = document.querySelector('canvas');
  const layer = document.createElement('canvas');
  const paint = layer.getContext('2d');
  const screen = view.getContext('2d');
  const tile = 32;
  const stairs = ['up', 'down'].map(dir => {
    const im = new Image();
    im.src = '../shared-gateways/stair_' + dir + '.png';
    return im;
  });

  let map = null;
  let level = 1;
  let tide = 'low';
  let crop = { x: 0, y: 0, scale: 1 };

  function shoalsForgeActive() {
    return (typeof window !== 'undefined' && window.SHOALS_FORGE_ENABLED !== false)
      && typeof window.getShoalsForge === 'function';
  }

  function box(ink, x, y, w, h) {
    paint.fillStyle = ink;
    paint.fillRect(x, y, w, h);
  }

  function hash2(x, y, salt = 0) {
    let h = (2166136261 ^ salt) >>> 0;
    h = Math.imul(h ^ (x | 0), 0x85ebca6b);
    h = Math.imul(h ^ (y | 0), 0xc2b2ae35);
    h ^= h >>> 16;
    h = Math.imul(h, 0x7feb352d);
    return ((h ^ (h >>> 15)) >>> 0);
  }

  // Seamless 128x128 (4x4 tile) matte low-contrast 16-bit coastal beach sand sheet (zero 32x32 grid seams!)
  const sandSheets = {};
  function getSandSheet(wet) {
    const key = wet ? 'wet' : 'dry';
    if (sandSheets[key]) return sandSheets[key];
    const S = 128;
    const c = document.createElement('canvas');
    c.width = S; c.height = S;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(S, S);
    const data = img.data;
    const ramp = wet
      ? [[169, 148, 111], [179, 158, 119], [190, 168, 128], [200, 178, 138]]
      : [[184, 161, 119], [195, 172, 129], [206, 183, 139], [216, 194, 150]];
    const TAU = Math.PI * 2;
    for (let y = 0; y < S; y++) {
      const ty = (y / S) * TAU;
      for (let x = 0; x < S; x++) {
        const tx = (x / S) * TAU;
        const dune = 0.55 * Math.sin(tx * 2 + ty * 1 + 0.6) + 0.45 * Math.cos(tx * 1 - ty * 2 + 1.2);
        const ripple = Math.sin(tx * 3 + ty * 10 + 0.6 * Math.sin(tx * 2 + ty * 2)) * 0.35;
        const grain = ((hash2(x, y, wet ? 41 : 17) & 255) / 255 - 0.5) * 0.24;
        const v = dune * 0.55 + ripple * 0.35 + grain;
        const idx = v > 0.36 ? 3 : v > 0.04 ? 2 : v > -0.28 ? 1 : 0;
        const rgb = ramp[idx];
        const o = (y * S + x) * 4;
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    sandSheets[key] = c;
    return c;
  }

  function effAt(x, y) {
    if (x < 0 || y < 0 || x >= map.w || y >= map.h) return HoshoShoals.DEEP;
    return HoshoShoals.tileAt(map, x, y, tide);
  }

  function waterNeighborKind(x, y) {
    const e = effAt(x, y);
    if (e === HoshoShoals.DEEP) return 'deep';
    if (e === HoshoShoals.SHALLOW) return 'shallow';
    if (e === HoshoShoals.ROCK || e === HoshoShoals.HULL) return 'wall';
    return 'land';
  }

  function isIntertidalSand(x, y) {
    if (tide !== 'low' || !map.intertidal) return false;
    if (x < 0 || y < 0 || x >= map.w || y >= map.h) return false;
    return effAt(x, y) === HoshoShoals.SAND && map.intertidal[y * map.w + x] === 1;
  }

  function drawSandTile(x, y, wet) {
    const px = x * tile, py = y * tile;
    const sheet = getSandSheet(wet);
    const sx = ((x & 3) * 32), sy = ((y & 3) * 32);
    paint.drawImage(sheet, sx, sy, 32, 32, px, py, 32, 32);

    // Soft organic 16-bit feathered edge where dry sand meets damp intertidal sand (ZERO hard 32px seams!)
    if (!wet && tide === 'low') {
      const feather = 'rgba(154, 132, 96, 0.24)';
      const feather2 = 'rgba(154, 132, 96, 0.12)';
      if (isIntertidalSand(x, y - 1)) {
        box(feather, px, py, 32, 2);
        box(feather2, px, py + 2, 32, 3);
      }
      if (isIntertidalSand(x, y + 1)) {
        box(feather, px, py + 30, 32, 2);
        box(feather2, px, py + 27, 32, 3);
      }
      if (isIntertidalSand(x - 1, y)) {
        box(feather, px, py, 2, 32);
        box(feather2, px + 2, py, 3, 32);
      }
      if (isIntertidalSand(x + 1, y)) {
        box(feather, px + 30, py, 2, 32);
        box(feather2, px + 27, py, 3, 32);
      }
    }

    // Subtle damp shoreline border where sand touches water
    const wn = effAt(x, y - 1) <= HoshoShoals.SHALLOW;
    const ws = effAt(x, y + 1) <= HoshoShoals.SHALLOW;
    const ww = effAt(x - 1, y) <= HoshoShoals.SHALLOW;
    const we = effAt(x + 1, y) <= HoshoShoals.SHALLOW;
    const damp = wet ? 'rgba(84, 76, 56, 0.26)' : 'rgba(122, 102, 72, 0.24)';
    if (wn) box(damp, px, py, 32, 3);
    if (ws) box(damp, px, py + 29, 32, 3);
    if (ww) box(damp, px, py, 3, 32);
    if (we) box(damp, px + 29, py, 3, 32);

    // Sparse delicate seashells & coastal pebbles
    const h = hash2(x, y, 307);
    if (h % 11 === 0) {
      const ox = 5 + ((h >>> 4) % 20), oy = 5 + ((h >>> 9) % 20);
      box(wet ? '#7d6e54' : '#9c8664', px + ox, py + oy + 1, 3, 2);
      box(wet ? '#d8ceb6' : '#f2e8d4', px + ox, py + oy, 2, 1);
    } else if (h % 19 === 1 && !wet) {
      const ox = 6 + ((h >>> 5) % 18), oy = 6 + ((h >>> 10) % 18);
      box('#a87066', px + ox, py + oy, 2, 2);
      box('#e8b8a8', px + ox, py + oy, 1, 1);
    }

    // 6px North & West cliff/ship-hull AO shadows
    const nSolid = effAt(x, y - 1) === HoshoShoals.ROCK || effAt(x, y - 1) === HoshoShoals.HULL;
    const wSolid = effAt(x - 1, y) === HoshoShoals.ROCK || effAt(x - 1, y) === HoshoShoals.HULL;
    if (nSolid) {
      box('rgba(24, 18, 14, 0.42)', px, py, 32, 3);
      box('rgba(24, 18, 14, 0.18)', px, py + 3, 32, 4);
    }
    if (wSolid) {
      box('rgba(24, 18, 14, 0.28)', px, py, 3, 32);
      box('rgba(24, 18, 14, 0.12)', px + 3, py, 3, 32);
    }
  }

  function drawDeckTile(x, y) {
    const px = x * tile, py = y * tile;
    const h = hash2(x, y, 521);
    // Warm weathered timber boardwalk / pirate ship planks (4 horizontal planks per 32px tile)
    const plankColors = ['#765338', '#6c4b32', '#7e5a3e', '#65452e'];
    for (let r = 0; r < 4; r++) {
      const cy = py + r * 8;
      const baseInk = plankColors[(r + (h & 3)) % 4];
      box(baseInk, px, cy, 32, 7);
      box('#8c6749', px, cy, 32, 1);
      box('#442d1d', px, cy + 7, 32, 1);
      // Staggered vertical plank seam & iron nailheads
      const seam = ((x * 13 + y * 7 + r * 11) % 24) + 4;
      box('#3d281a', px + seam, cy, 1, 7);
      box('#362519', px + seam - 2, cy + 2, 1, 1);
      box('#362519', px + seam - 2, cy + 5, 1, 1);
      if (seam + 2 < 31) {
        box('#362519', px + seam + 2, cy + 2, 1, 1);
        box('#362519', px + seam + 2, cy + 5, 1, 1);
      }
    }
    // Weathered timber pier edge stringers & corner bollards where deck meets water
    const wn = effAt(x, y - 1) <= HoshoShoals.SHALLOW;
    const ws = effAt(x, y + 1) <= HoshoShoals.SHALLOW;
    const ww = effAt(x - 1, y) <= HoshoShoals.SHALLOW;
    const we = effAt(x + 1, y) <= HoshoShoals.SHALLOW;
    if (wn) { box('#9e7858', px, py, 32, 2); box('#432d1e', px, py + 2, 32, 1); }
    if (ws) { box('#4c3322', px, py + 28, 32, 3); box('#2d1d12', px, py + 31, 32, 1); }
    if (ww) { box('#967152', px, py, 2, 32); box('#432d1e', px + 2, py, 1, 32); }
    if (we) { box('#5a3d28', px + 29, py, 2, 32); box('#362316', px + 31, py, 1, 32); }
    if (ws && (x % 2 === 0)) {
      // Pier support piling cap peeking at south edge
      box('#3b2618', px + 13, py + 27, 6, 5);
      box('#8c684a', px + 14, py + 27, 4, 2);
    }
    // 6px North & West cliff/ship-hull AO shadows
    const nSolid = effAt(x, y - 1) === HoshoShoals.ROCK || effAt(x, y - 1) === HoshoShoals.HULL;
    const wSolid = effAt(x - 1, y) === HoshoShoals.ROCK || effAt(x - 1, y) === HoshoShoals.HULL;
    if (nSolid) {
      box('rgba(18, 12, 10, 0.48)', px, py, 32, 3);
      box('rgba(18, 12, 10, 0.20)', px, py + 3, 32, 4);
    }
    if (wSolid) {
      box('rgba(18, 12, 10, 0.32)', px, py, 3, 32);
    }
  }

  function drawRockTile(x, y) {
    const px = x * tile, py = y * tile;
    const h = hash2(x, y, 709);
    const rN = effAt(x, y - 1) === HoshoShoals.ROCK;
    const rS = effAt(x, y + 1) === HoshoShoals.ROCK;
    const rW = effAt(x - 1, y) === HoshoShoals.ROCK;
    const rE = effAt(x + 1, y) === HoshoShoals.ROCK;

    // First paint underlying coastal ground/water so rounded rock corners blend organically!
    const touchesWater = effAt(x, y + 1) <= HoshoShoals.SHALLOW || effAt(x, y - 1) <= HoshoShoals.SHALLOW
      || effAt(x - 1, y) <= HoshoShoals.SHALLOW || effAt(x + 1, y) <= HoshoShoals.SHALLOW;
    if (touchesWater && typeof HoloWater !== 'undefined') {
      const neighbors = {
        n: waterNeighborKind(x, y - 1), s: waterNeighborKind(x, y + 1),
        e: waterNeighborKind(x + 1, y), w: waterNeighborKind(x - 1, y),
        nw: waterNeighborKind(x - 1, y - 1), ne: waterNeighborKind(x + 1, y - 1),
        sw: waterNeighborKind(x - 1, y + 1), se: waterNeighborKind(x + 1, y + 1),
      };
      HoloWater.drawTile(paint, 'shallow', x, y, neighbors, px, py, { theme: 'lagoon' });
    } else {
      drawSandTile(x, y, false);
    }

    // Organic craggy sunlit coastal limestone sea-stack silhouette (true stepped chamfered corners — ZERO boxy concrete!)
    const lIn = rW ? 0 : 3;
    const rIn = rE ? 0 : 3;
    const tIn = rN ? 0 : 3;
    const bIn = rS ? 0 : 2;
    const x0 = px + lIn;
    const y0 = py + tIn;
    const cw = 32 - lIn - rIn;
    const ch = 32 - tIn - bIn;

    // Stepped 16-bit boulder clipping mask so exposed outer corners are genuinely rounded over sand/water!
    paint.save();
    paint.beginPath();
    const cTL = (!rN && !rW) ? 4 : 0;
    const cTR = (!rN && !rE) ? 4 : 0;
    const cBR = (!rS && !rE) ? 4 : 0;
    const cBL = (!rS && !rW) ? 4 : 0;
    paint.moveTo(x0 + cTL, y0);
    paint.lineTo(x0 + cw - cTR, y0);
    if (cTR) { paint.lineTo(x0 + cw - cTR, y0 + 2); paint.lineTo(x0 + cw - 2, y0 + 2); paint.lineTo(x0 + cw - 2, y0 + cTR); paint.lineTo(x0 + cw, y0 + cTR); }
    paint.lineTo(x0 + cw, y0 + ch - cBR);
    if (cBR) { paint.lineTo(x0 + cw - 2, y0 + ch - cBR); paint.lineTo(x0 + cw - 2, y0 + ch - 2); paint.lineTo(x0 + cw - cBR, y0 + ch - 2); paint.lineTo(x0 + cw - cBR, y0 + ch); }
    paint.lineTo(x0 + cBL, y0 + ch);
    if (cBL) { paint.lineTo(x0 + cBL, y0 + ch - 2); paint.lineTo(x0 + 2, y0 + ch - 2); paint.lineTo(x0 + 2, y0 + ch - cBL); paint.lineTo(x0, y0 + ch - cBL); }
    paint.lineTo(x0, y0 + cTL);
    if (cTL) { paint.lineTo(x0 + 2, y0 + cTL); paint.lineTo(x0 + 2, y0 + 2); paint.lineTo(x0 + cTL, y0 + 2); }
    paint.closePath();
    paint.clip();

    // Warm sunlit coastal sea-stack limestone body
    box('#8f826a', x0, y0, cw, ch);

    if (rS) {
      // Craggy sunlit upper limestone plateau with layered sandstone facets & organic crevices
      box('#a09278', x0 + 1, y0 + 1, cw - 2, ch - 2);
      for (let i = 0; i < 5; i++) {
        const bx = lIn + 2 + ((h >>> (i * 4)) % Math.max(4, cw - 11));
        const by = tIn + 2 + ((h >>> (i * 4 + 3)) % Math.max(4, ch - 9));
        box(i % 2 === 0 ? '#b7a98d' : '#7b6f5a', px + bx, py + by, 9, 5);
        if (i % 2 === 0) box('#cec1a4', px + bx + 1, py + by, 6, 1);
      }
      // Subtle moss tuft on sheltered limestone plateau
      if ((h % 5) === 0) {
        const mx = lIn + 4 + ((h >>> 6) % Math.max(4, cw - 12));
        const my = tIn + 4 + ((h >>> 10) % Math.max(4, ch - 12));
        box('#476b54', px + mx, py + my, 6, 3);
        box('#69946e', px + mx + 1, py + my, 3, 1);
      }
      if (!rN) {
        box('#362d24', x0, y0, cw, 1);
        box('#d4c8ac', x0 + 1, y0 + 1, cw - 2, 2);
        box('#b8aa8e', x0 + 1, y0 + 3, cw - 2, 2);
      }
      if (!rW) {
        box('#362d24', x0, y0, 1, ch);
        box('#c4b79b', x0 + 1, y0 + 1, 2, ch - 2);
      }
      if (!rE) {
        box('#5e5343', x0 + cw - 3, y0 + 1, 2, ch - 2);
        box('#362d24', x0 + cw - 1, y0, 1, ch);
      }
      if (!rN && !rW) { box('#362d24', x0 + 2, y0 + 1, 2, 1); box('#362d24', x0 + 1, y0 + 2, 1, 2); }
      if (!rN && !rE) { box('#362d24', x0 + cw - 4, y0 + 1, 2, 1); box('#362d24', x0 + cw - 2, y0 + 2, 1, 2); }
      paint.restore();
      return;
    }

    // South-facing stratified sunlit coastal limestone sea-stack cliff face!
    box('#afa186', x0, y0, cw, 11 - tIn);
    if (!rN) {
      box('#362d24', x0, y0, cw, 1);
      box('#d6caae', x0 + 1, y0 + 1, cw - 2, 2);
      box('#bfb296', x0 + 1, y0 + 3, cw - 2, 2);
    } else {
      box('#c2b598', x0 + 1, y0 + 1, cw - 2, 2);
    }
    // Fractured layered limestone cliff strata
    box('#8c7f68', x0, py + 10, cw, 12);
    box('#a89a7f', x0 + 2, py + 11, Math.min(12, cw - 4), 4);
    box('#bfb295', x0 + 3, py + 11, Math.min(9, cw - 6), 1);
    box('#9c8e74', x0 + Math.floor(cw * 0.46), py + 12, Math.max(4, Math.floor(cw * 0.44)), 4);
    box('#615646', x0 + 1, py + 16, cw - 2, 2);
    box('#7c705b', x0 + 2, py + 18, Math.min(14, cw - 4), 4);
    box('#94876e', x0 + 3, py + 18, Math.min(10, cw - 6), 1);
    // Vertical geological fissure crack
    const crackX = lIn + 5 + (h % Math.max(6, cw - 10));
    box('#3d3429', px + crackX, py + 10, 1, 16);
    box('#c0b396', px + crackX + 1, py + 11, 1, 8);
    // Damp tidal sea-moss & weathered rock foot along waterline or sand
    const waterSouth = effAt(x, y + 1) <= HoshoShoals.SHALLOW;
    box(waterSouth ? '#3a5c4e' : '#655948', x0, py + 22, cw, 6);
    box(waterSouth ? '#274036' : '#4a4033', x0, py + 27, cw, 2);
    box('#302820', x0, y0 + ch - 1, cw, 1);
    if (waterSouth) {
      box('#5a866d', x0 + 3, py + 23, Math.max(4, Math.floor(cw * 0.42)), 2);
      box('rgba(202, 246, 250, 0.52)', x0 + 2, y0 + ch - 2, cw - 4, 1);
    }
    if (!rW) {
      box('#362d24', x0, y0, 1, ch);
      box('#c0b396', x0 + 1, y0 + 1, 2, 20 - tIn);
    }
    if (!rE) {
      box('#554b3c', x0 + cw - 3, y0 + 1, 2, 22 - tIn);
      box('#362d24', x0 + cw - 1, y0, 1, ch);
    }
    if (!rN && !rW) { box('#362d24', x0 + 2, y0 + 1, 2, 1); box('#362d24', x0 + 1, y0 + 2, 1, 2); }
    if (!rN && !rE) { box('#362d24', x0 + cw - 4, y0 + 1, 2, 1); box('#362d24', x0 + cw - 2, y0 + 2, 1, 2); }
    if (!rS && !rW) { box('#362d24', x0 + 1, y0 + ch - 4, 1, 2); box('#362d24', x0 + 2, y0 + ch - 2, 2, 1); }
    if (!rS && !rE) { box('#362d24', x0 + cw - 2, y0 + ch - 4, 1, 2); box('#362d24', x0 + cw - 4, y0 + ch - 2, 2, 1); }
    paint.restore();
  }

  // Unified 4-Way 6.3 Shipwreck Hull Coping Cache (sliced directly from wall_hull_vert_0..2!)
  const HULL_WALL_TOP = 6;
  const HULL_WALL_H = 26;
  let hullWallPartsCache = null;

  function getHullWallParts() {
    if (!shoalsForgeActive()) return null;
    if (hullWallPartsCache) return hullWallPartsCache;
    const wvs = [0, 1, 2].map(i => getShoalsForge(`wall_hull_vert_${i}`));
    if (!wvs[0]) return null;
    const edgeL = [], edgeR = [], edgeT = [], edgeB = [], deck = [];
    for (let i = 0; i < 3; i++) {
      const src = wvs[i] || wvs[0];
      const cL = document.createElement('canvas'); cL.width = 4; cL.height = 32;
      cL.getContext('2d').drawImage(src, 0, 0, 4, 32, 0, 0, 4, 32);
      edgeL.push(cL);

      const cR = document.createElement('canvas'); cR.width = 4; cR.height = 32;
      cR.getContext('2d').drawImage(src, 28, 0, 4, 32, 0, 0, 4, 32);
      edgeR.push(cR);

      const cT = document.createElement('canvas'); cT.width = 32; cT.height = 4;
      const ct = cT.getContext('2d'); ct.imageSmoothingEnabled = false;
      ct.translate(32, 0); ct.rotate(Math.PI / 2); ct.drawImage(cL, 0, 0);
      edgeT.push(cT);

      const cB = document.createElement('canvas'); cB.width = 32; cB.height = 4;
      const cb = cB.getContext('2d'); cb.imageSmoothingEnabled = false;
      cb.translate(32, 0); cb.rotate(Math.PI / 2); cb.drawImage(cR, 0, 0);
      edgeB.push(cB);
    }
    for (let k = 0; k < 6; k++) {
      const srcA = wvs[k % 3] || wvs[0];
      const srcB = wvs[(k + 1) % 3] || wvs[0];
      const dc = document.createElement('canvas'); dc.width = 32; dc.height = 32;
      const dctx = dc.getContext('2d'); dctx.imageSmoothingEnabled = false;
      const flipH = (k & 1) ? -1 : 1;
      const flipV = (k & 2) ? -1 : 1;
      dctx.save();
      dctx.translate(flipH < 0 ? 32 : 0, flipV < 0 ? 32 : 0);
      dctx.scale(flipH, flipV);
      const shiftY = (k * 11) % 32;
      dctx.drawImage(srcA, 6, 0, 20, 32, 0, shiftY, 20, 32);
      dctx.drawImage(srcA, 6, 0, 20, 32, 0, shiftY - 32, 20, 32);
      dctx.drawImage(srcB, 10, 0, 12, 32, 20, (shiftY + 13) % 32, 12, 32);
      dctx.drawImage(srcB, 10, 0, 12, 32, 20, ((shiftY + 13) % 32) - 32, 12, 32);
      dctx.restore();
      deck.push(dc);
    }
    hullWallPartsCache = { edgeL, edgeR, edgeT, edgeB, deck };
    return hullWallPartsCache;
  }

  function drawHullCornerCap(cx, cy, isOuterTL, isOuterTR, isOuterBL, isOuterBR) {
    box('#1a1214', cx, cy, 4, 4);
    box('#b88438', cx + 1, cy + 1, 2, 2);
    box('#f5d684',
      cx + (isOuterTR || isOuterBR ? 2 : 1),
      cy + (isOuterBL || isOuterBR ? 2 : 1),
      1, 1);
  }

  // 16-bit Houshou Pirate Galleon Broken Timber Hull Wall (6.3 seamless hull + Unified 4-Way Gunwale Coping!)
  function drawHullTile(x, y) {
    const px = x * tile, py = y * tile;
    const isHull = (nx, ny) => effAt(nx, ny) === HoshoShoals.HULL;
    const hN = isHull(x, y - 1);
    const hS = isHull(x, y + 1);
    const hW = isHull(x - 1, y);
    const hE = isHull(x + 1, y);

    const wp = getHullWallParts();
    if (wp) {
      const vidx = ((y % 3) + 3) % 3;
      const hidx = ((x % 3) + 3) % 3;
      const didx = hash2(x, y, 919) % 6;

      if (hS) {
        // Upper / vertical ship gunwale rail cap with 4-way crimson-gold rails & brass corner cleats
        paint.drawImage(wp.deck[didx], px, py);
        if (!hN) paint.drawImage(wp.edgeT[hidx], px, py);
        if (!hW) paint.drawImage(wp.edgeL[vidx], px, py);
        if (!hE) paint.drawImage(wp.edgeR[vidx], px + 28, py);
        if (!hN && !hW) drawHullCornerCap(px, py, true, false, false, false);
        if (!hN && !hE) drawHullCornerCap(px + 28, py, false, true, false, false);
        if (hN && hW && !isHull(x - 1, y - 1)) drawHullCornerCap(px, py, false, false, false, true);
        if (hN && hE && !isHull(x + 1, y - 1)) drawHullCornerCap(px + 28, py, false, false, true, false);
        if (hS && hW && !isHull(x - 1, y + 1)) drawHullCornerCap(px, py + 28, false, true, false, false);
        if (hS && hE && !isHull(x + 1, y + 1)) drawHullCornerCap(px + 28, py + 28, true, false, false, false);
        return;
      }

      // South-facing Houshou pirate ship hull wall: 6px gunwale roof + 26px seamless 6.3 porthole hull!
      paint.drawImage(wp.deck[didx], 0, 0, 32, HULL_WALL_TOP, px, py, 32, HULL_WALL_TOP);
      if (!hN) paint.drawImage(wp.edgeT[hidx], px, py);
      if (!hW) paint.drawImage(wp.edgeL[vidx], 0, 0, 4, HULL_WALL_TOP, px, py, 4, HULL_WALL_TOP);
      if (!hE) paint.drawImage(wp.edgeR[vidx], 0, 0, 4, HULL_WALL_TOP, px + 28, py, 4, HULL_WALL_TOP);
      if (!hN && !hW) drawHullCornerCap(px, py, true, false, false, false);
      if (!hN && !hE) drawHullCornerCap(px + 28, py, false, true, false, false);
      if (hN && hW && !isHull(x - 1, y - 1)) drawHullCornerCap(px, py, false, false, false, true);
      if (hN && hE && !isHull(x + 1, y - 1)) drawHullCornerCap(px + 28, py, false, false, true, false);

      const faceImg = getShoalsForge(`wall_hull_${hidx}`) || getShoalsForge('wall_hull_0');
      if (faceImg) {
        paint.drawImage(faceImg, px, py + HULL_WALL_TOP);
      } else {
        box('#5b3826', px, py + HULL_WALL_TOP, 32, HULL_WALL_H);
      }

      // Breached doorway splintered timber edge accents (or crisp 1px hull end outline)
      if (!hW && effAt(x - 1, y) === HoshoShoals.DECK) {
        box('#c49464', px, py + 7, 2, 5);
        box('#24150e', px, py + 12, 2, 3);
        box('#8c5c3a', px, py + 15, 2, 5);
        box('#24150e', px, py + 20, 2, 3);
        box('#c49464', px, py + 23, 2, 5);
      } else if (!hW) {
        box('#1a1214', px, py + HULL_WALL_TOP, 1, HULL_WALL_H);
      }
      if (!hE && effAt(x + 1, y) === HoshoShoals.DECK) {
        box('#c49464', px + 30, py + 8, 2, 5);
        box('#24150e', px + 30, py + 13, 2, 3);
        box('#8c5c3a', px + 30, py + 16, 2, 5);
        box('#24150e', px + 30, py + 21, 2, 3);
        box('#c49464', px + 30, py + 24, 2, 5);
      } else if (!hE) {
        box('#1a1214', px + 31, py + HULL_WALL_TOP, 1, HULL_WALL_H);
      }
      return;
    }

    if (hS) {
      // Upper gunwale timber rail cap (dark seasoned oak + crimson & gold side bevels)
      box('#2c1a12', px, py, 32, 32);
      box('#4c2e1f', px + 2, py + 2, 28, 28);
      // Horizontal plank grain on rail top
      box('#5d3926', px + 2, py + 7, 28, 3);
      box('#3a2317', px + 2, py + 15, 28, 2);
      box('#5d3926', px + 2, py + 22, 28, 3);
      if (!hN) {
        box('#a8784f', px, py, 32, 2);
        box('#7c5234', px, py + 2, 32, 2);
        box('#d8ac54', px, py + 4, 32, 1);
      }
      if (!hW) {
        box('#9c6e47', px, py, 2, 32);
        box('#d8ac54', px + 2, py, 1, 32);
      }
      if (!hE) {
        box('#3a2317', px + 30, py, 2, 32);
        box('#9e2c34', px + 28, py, 2, 32);
      }
      return;
    }

    // South-facing broken Houshou pirate ship hull wall!
    // 1. Thick seasoned oak top gunwale rail (y=0..8)
    box('#331e14', px, py, 32, 32);
    box('#a8784e', px, py, 32, 2);
    box('#7c5234', px, py + 2, 32, 5);
    box('#462b1c', px, py + 7, 32, 1);
    // Brass rail cleats / gold trim strip
    box('#d8ac54', px, py + 8, 32, 2);
    // 2. Iconic Houshou crimson-lacquer hull band with brass circular ship portholes (y=10..17)
    box('#8f242e', px, py + 10, 32, 7);
    box('#ad343e', px, py + 10, 32, 2);
    box('#63171f', px, py + 16, 32, 1);
    if ((x + y) % 2 === 0) {
      // Gleaming brass ship porthole
      box('#d8ac54', px + 11, py + 10, 10, 7);
      box('#f4d684', px + 12, py + 10, 8, 1);
      box('#201918', px + 13, py + 11, 6, 5);
      box('#4c6a78', px + 14, py + 12, 2, 2);
    } else {
      // Ornate gold rivet studs
      box('#e2b862', px + 6, py + 13, 2, 2);
      box('#e2b862', px + 24, py + 13, 2, 2);
    }
    // 3. Lower dark-oak clinker ship planks & heavy ribs (y=17..31)
    box('#5b3826', px, py + 17, 32, 5);
    box('#382116', px, py + 22, 32, 1);
    box('#4e3020', px, py + 23, 32, 5);
    box('#2e1b12', px, py + 28, 32, 1);
    box('#402619', px, py + 29, 32, 3);
    // Heavy oak vertical hull rib beams
    box('#6d4530', px + 2, py + 17, 3, 14);
    box('#301c13', px + 5, py + 17, 1, 14);
    box('#6d4530', px + 26, py + 17, 3, 14);
    box('#301c13', px + 25, py + 17, 1, 14);

    // 4. Splintered broken timber edge accents where hull meets a breached doorway!
    if (!hW && effAt(x - 1, y) === HoshoShoals.DECK) {
      box('#c49464', px, py + 2, 2, 6);
      box('#8c5c3a', px, py + 11, 2, 4);
      box('#c49464', px, py + 19, 2, 5);
      box('#24150e', px, py + 8, 2, 3);
      box('#24150e', px, py + 16, 2, 3);
    }
    if (!hE && effAt(x + 1, y) === HoshoShoals.DECK) {
      box('#c49464', px + 30, py + 4, 2, 5);
      box('#8c5c3a', px + 30, py + 13, 2, 4);
      box('#c49464', px + 30, py + 21, 2, 5);
      box('#24150e', px + 30, py + 9, 2, 3);
      box('#24150e', px + 30, py + 17, 2, 3);
    }
  }

  function drawGroundedShadow(cx, bottomY, imgW, segs, surface = 'sand') {
    const left = Math.round(cx - imgW / 2);
    const outer = surface === 'water'
      ? 'rgba(6, 26, 40, 0.36)'
      : surface === 'deck'
        ? 'rgba(14, 8, 5, 0.44)'
        : 'rgba(34, 24, 14, 0.34)';
    const inner = surface === 'water'
      ? 'rgba(4, 18, 30, 0.54)'
      : surface === 'deck'
        ? 'rgba(8, 4, 2, 0.72)'
        : 'rgba(24, 16, 10, 0.58)';
    for (const [x0, x1] of segs) {
      const fw = Math.max(4, x1 - x0 + 1);
      box(outer, left + x0 - 2, bottomY - 3, fw + 4, 6);
      box(inner, left + x0 - 1, bottomY - 2, fw + 2, 4);
    }
  }

  // Exact pixel-measured foot contact segments from install_all29.py (23 Pure-1x Astra 6.3 props!)
  const FORGE_SPECS = {
    marine_statue:     { key: 'shoals_marine_statue',     foot: [[3, 29]], by: 30, spanW: 1, glow: 'rgba(255, 214, 134, 0.24)', glowY: -26, glowR: 28 },
    pirate_ship_bow:   { key: 'shoals_pirate_ship_bow',   foot: [[0, 88]], by: 56, spanW: 3 },
    pirate_ship_stern: { key: 'shoals_pirate_ship_stern', foot: [[3, 102]], by: 58, spanW: 3, glow: 'rgba(255, 206, 118, 0.28)', glowY: -42, glowR: 46 },
    lighthouse:        { key: 'shoals_lighthouse',        foot: [[0, 37]], by: 30, spanW: 2, glow: 'rgba(255, 224, 132, 0.36)', glowY: -68, glowR: 50 },
    rune_shrine:       { key: 'shoals_rune_shrine',       foot: [[0, 81]], by: 30, spanW: 1, runeAura: true },
    palm_tree:         { key: 'shoals_palm_tree',         foot: [[18, 31]], by: 30, spanW: 2 },
    pirate_hut:        { key: 'shoals_pirate_hut',        foot: [[4, 68]], by: 56, spanW: 2, glow: 'rgba(255, 198, 108, 0.24)', glowY: -20, glowR: 28 },
    cannon:            { key: 'shoals_cannon',            foot: [[2, 11], [24, 48]], by: 30, spanW: 1 },
    treasure_chest:    { key: 'shoals_treasure_chest',    foot: [[1, 38]], by: 30, spanW: 1, glow: 'rgba(255, 218, 116, 0.22)', glowY: -16, glowR: 24 },
    anchor:            { key: 'shoals_anchor',            foot: [[14, 39]], by: 30, spanW: 1 },
    rum_barrels:       { key: 'shoals_rum_barrels',       foot: [[3, 41]], by: 30, spanW: 1 },
    parasol:           { key: 'shoals_parasol',           foot: [[13, 37]], by: 30, spanW: 1 },
    captain_flag:      { key: 'shoals_captain_flag',      foot: [[0, 12]], by: 30, spanW: 1 },
    marine_helm:       { key: 'shoals_marine_helm',       foot: [[4, 38]], by: 30, spanW: 1 },
    dokuro_statue:     { key: 'shoals_dokuro_statue',     foot: [[0, 26]], by: 30, spanW: 1 },
    marine_easel:      { key: 'shoals_marine_easel',      foot: [[1, 6], [14, 18], [26, 30], [36, 57]], by: 30, spanW: 1 },
    dokuro_sandcastle: { key: 'shoals_dokuro_sandcastle', foot: [[0, 67]], by: 30, spanW: 2 },
    coral_pink:        { key: 'shoals_coral_pink',        foot: [[0, 42]], by: 29, spanW: 1, waterRipple: true },
    coral_teal:        { key: 'shoals_coral_teal',        foot: [[0, 41]], by: 29, spanW: 1, waterRipple: true },
    rowboat:           { key: 'shoals_rowboat',           foot: [[9, 55]], by: 30, spanW: 2 },
    buoy:              { key: 'shoals_buoy',              foot: [[1, 34]], by: 30, spanW: 1, waterRipple: true, glow: 'rgba(255, 210, 120, 0.28)', glowY: -50, glowR: 26 },
    driftwood:         { key: 'shoals_driftwood',         foot: [[0, 51]], by: 30, spanW: 1 },
    lantern_post:      { key: 'shoals_lantern_post',      foot: [[1, 17]], by: 30, spanW: 1, glow: 'rgba(255, 212, 122, 0.34)', glowY: -26, glowR: 28 },
  };

  function drawCodeFallbackProp(p) {
    const x = p.x * tile, y = p.y * tile;
    const sw = (p.spanW || 1) * tile;
    if (p.kind === 'rune_shrine') {
      const cx = x + tile, cy = y + 16;
      if (typeof HoloPixelLight !== 'undefined') {
        HoloPixelLight.drawGlow(paint, cx, cy, 42, 42, ['rgba(118, 244, 250, 0.48)']);
      } else {
        const g = paint.createRadialGradient(cx, cy, 4, cx, cy, 42);
        g.addColorStop(0, 'rgba(118, 244, 250, 0.48)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        paint.fillStyle = g;
        paint.beginPath(); paint.arc(cx, cy, 42, 0, Math.PI * 2); paint.fill();
      }
      box('#d6b05c', cx - 18, y + 10, 36, 18);
      box('#5be4f0', cx - 8, y - 8, 16, 16);
      return;
    }
    if (p.kind === 'pirate_ship_bow' || p.kind === 'pirate_ship_stern') {
      box('#5a2622', x + 4, y + 8, sw - 8, 44);
      box('#d8a84e', x + 8, y + 12, sw - 16, 6);
      return;
    }
    if (p.kind === 'lighthouse') {
      box('#d8d2c6', x + 16, y - 24, 28, 52);
      box('#b83034', x + 16, y - 10, 28, 10);
      box('#b83034', x + 16, y + 10, 28, 10);
      box('#ffe28a', x + 22, y - 34, 16, 10);
      return;
    }
    if (p.kind === 'palm_tree') {
      box('#7a5534', x + 24, y - 10, 8, 38);
      box('#2c7a48', x + 8, y - 24, 40, 16);
      return;
    }
    if (p.kind === 'pirate_hut') {
      box('#8c6844', x + 6, y + 14, 52, 34);
      box('#c8a454', x + 2, y + 2, 60, 16);
      return;
    }
    if (p.kind === 'coral_pink' || p.kind === 'coral_teal') {
      box(p.kind === 'coral_pink' ? '#e07a88' : '#40b8b0', x + 6, y + 8, 20, 18);
      return;
    }
    if (p.kind === 'dokuro_sandcastle') {
      box('#d6b984', x + 6, y + 8, 52, 20);
      box('#f0ece0', x + 24, y + 4, 16, 12);
      box('#b82830', x + 30, y - 4, 8, 6);
      return;
    }
    if (p.kind === 'marine_statue') {
      box('#8e202c', x + 8, y - 28, 16, 52);
      box('#201c24', x + 4, y - 38, 24, 12);
      box('#e8bc58', x + 6, y + 18, 20, 10);
      return;
    }
    if (p.kind === 'marine_helm' || p.kind === 'dokuro_statue' || p.kind === 'marine_easel') {
      box('#7a242c', x + 6, y + 6, 20, 22);
      box('#e2b85c', x + 10, y + 4, 12, 8);
      return;
    }
    if (p.kind === 'buoy') {
      box('#c83c38', x + 8, y + 6, 16, 20);
      box('#ffe088', x + 13, y, 6, 6);
      return;
    }
    box('#7c5a3e', x + 6, y + 8, Math.min(sw - 12, 24), 20);
    box('#d6b05c', x + 8, y + 10, Math.min(sw - 16, 16), 4);
  }

  function drawProp(p, useComputedLight = false) {
    if (!shoalsForgeActive()) {
      drawCodeFallbackProp(p);
      return;
    }
    const spec = FORGE_SPECS[p.kind];
    if (!spec) {
      drawCodeFallbackProp(p);
      return;
    }
    const im = getShoalsForge(spec.key);
    if (!im) {
      drawCodeFallbackProp(p);
      return;
    }
    const spanW = p.spanW || spec.spanW || 1;
    const cx = p.x * tile + (spanW * tile) / 2;
    const by = p.y * tile + spec.by;
    const cellEff = effAt(p.x, p.y);
    const inWater = cellEff <= HoshoShoals.SHALLOW;

    // Subtle concentric sea-foam ring around reefs & buoys sitting in water
    if (spec.waterRipple && inWater) {
      paint.save();
      paint.strokeStyle = 'rgba(202, 246, 250, 0.42)';
      paint.lineWidth = 1;
      paint.beginPath();
      paint.ellipse(cx, by - 1, Math.round(im.naturalWidth * 0.46), 5, 0, 0, Math.PI * 2);
      paint.stroke();
      paint.restore();
    }

    // 3F Wave Rune Shrine (파도의 룬) celestial aqua-cyan + warm gold tidal aura behind sprite
    if (spec.runeAura) {
      if (typeof HoloPixelLight !== 'undefined') {
        HoloPixelLight.drawGlow(paint, cx, by - 40, 74, 74, [
          'rgba(176, 252, 255, 0.50)',
          'rgba(72, 212, 232, 0.26)',
          'rgba(246, 198, 108, 0.12)',
        ]);
      } else {
        const aura = paint.createRadialGradient(cx, by - 42, 4, cx, by - 40, 74);
        aura.addColorStop(0, 'rgba(176, 252, 255, 0.50)');
        aura.addColorStop(0.35, 'rgba(72, 212, 232, 0.26)');
        aura.addColorStop(0.70, 'rgba(246, 198, 108, 0.12)');
        aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
        paint.fillStyle = aura;
        paint.beginPath();
        paint.arc(cx, by - 40, 74, 0, Math.PI * 2);
        paint.fill();
      }
    }

    // Pixel-measured 2-layer grounded shadow (heavier contact occlusion on wood deck planks!)
    const footSegs = spec.foot || [[3, Math.max(4, im.naturalWidth - 4)]];
    const surface = inWater ? 'water' : (cellEff === HoshoShoals.DECK ? 'deck' : 'sand');
    drawGroundedShadow(cx, by, im.naturalWidth, footSegs, surface);

    // Draw pure-1x sprite!
    drawShoalsForgeGrounded(paint, spec.key, cx, by);

    // Legacy per-prop glow fallback when PixelCore 2D computed light map is unavailable
    if (spec.glow && !useComputedLight) {
      const gy = by + (spec.glowY || -24);
      const gr = spec.glowR || 26;
      if (typeof HoloPixelLight !== 'undefined') {
        HoloPixelLight.drawGlow(paint, cx, gy, gr, gr, [spec.glow]);
      } else {
        const rad = paint.createRadialGradient(cx, gy, 2, cx, gy, gr);
        rad.addColorStop(0, spec.glow);
        rad.addColorStop(1, 'rgba(0,0,0,0)');
        paint.fillStyle = rad;
        paint.beginPath();
        paint.arc(cx, gy, gr, 0, Math.PI * 2);
        paint.fill();
      }
    }
  }

  function render() {
    layer.width = map.w * tile;
    layer.height = map.h * tile;
    paint.imageSmoothingEnabled = false;

    // 1. Render base terrain (HoloWater lagoon deep/shallow + matte/intertidal sand + weathered deck + cliffs + 6.3 hulls)
    for (let y = 0; y < map.h; y++) {
      for (let x = 0; x < map.w; x++) {
        const idx = y * map.w + x;
        const eff = effAt(x, y);
        const px = x * tile, py = y * tile;
        if (eff === HoshoShoals.DEEP || eff === HoshoShoals.SHALLOW) {
          const neighbors = {
            n: waterNeighborKind(x, y - 1),
            s: waterNeighborKind(x, y + 1),
            e: waterNeighborKind(x + 1, y),
            w: waterNeighborKind(x - 1, y),
            nw: waterNeighborKind(x - 1, y - 1),
            ne: waterNeighborKind(x + 1, y - 1),
            sw: waterNeighborKind(x - 1, y + 1),
            se: waterNeighborKind(x + 1, y + 1),
          };
          if (typeof HoloWater !== 'undefined') {
            HoloWater.drawTile(paint, eff === HoshoShoals.SHALLOW ? 'shallow' : 'deep', x, y, neighbors, px, py, { theme: 'lagoon' });
          } else {
            box(eff === HoshoShoals.SHALLOW ? '#2e90ae' : '#0e2c4a', px, py, 32, 32);
          }
        } else if (eff === HoshoShoals.SAND) {
          const isIntertidal = tide === 'low' && map.intertidal && map.intertidal[idx] === 1;
          drawSandTile(x, y, isIntertidal);
        } else if (eff === HoshoShoals.DECK) {
          drawDeckTile(x, y);
        } else if (eff === HoshoShoals.ROCK) {
          drawRockTile(x, y);
        } else if (eff === HoshoShoals.HULL) {
          drawHullTile(x, y);
        }
      }
    }

    // 2. Draw stairs (upstairs on all floors; downstairs on 1-2F)
    paint.drawImage(stairs[0], map.upstairs.x * tile, map.upstairs.y * tile);
    if (level < 3) {
      paint.drawImage(stairs[1], map.exit.x * tile, map.exit.y * tile);
    }

    // 3. Y-sorted pure-1x 6.3 landmarks & coastal props
    const useComputedLight = typeof HoloPixelLight !== 'undefined'
      && typeof HoloPixelLight.applyComputedLightMap === 'function';
    const sorted = map.props.slice().sort((a, b) => {
      const ay = a.y + (a.kind === 'pirate_ship_bow' || a.kind === 'pirate_ship_stern' || a.kind === 'pirate_hut' ? 1 : 0);
      const by = b.y + (b.kind === 'pirate_ship_bow' || b.kind === 'pirate_ship_stern' || b.kind === 'pirate_hut' ? 1 : 0);
      return ay - by || a.x - b.x;
    });
    for (const p of sorted) drawProp(p, useComputedLight);

    // 4. PixelCore 2D Computed Coastal Light Map (bright tropical daylight / golden-hour Shoals lighting!)
    if (useComputedLight) {
      const w = map.w, h = map.h;
      const tileMask = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const eff = effAt(x, y);
          const isWall = eff === HoshoShoals.HULL || eff === HoshoShoals.ROCK;
          if (!isWall) {
            tileMask[y * w + x] = 2;
          } else {
            const sEff = effAt(x, y + 1);
            const sWall = sEff === HoshoShoals.HULL || sEff === HoshoShoals.ROCK;
            tileMask[y * w + x] = sWall ? 0 : 1;
          }
        }
      }

      const points = [];
      const additiveGlows = [];

      // Subtle warm coastal daylight accent on stairs
      points.push({
        x: (map.upstairs.x + 0.5) * tile,
        y: (map.upstairs.y + 0.5) * tile,
        rx: 76, ry: 64, color: [248, 224, 168], intensity: 0.28, soft: true,
      });
      if (level < 3) {
        points.push({
          x: (map.exit.x + 0.5) * tile,
          y: (map.exit.y + 0.5) * tile,
          rx: 82, ry: 68, color: [248, 212, 140], intensity: 0.32, soft: true,
        });
      }

      for (const p of sorted) {
        const spec = FORGE_SPECS[p.kind];
        const spanW = p.spanW || (spec && spec.spanW) || 1;
        const cx = p.x * tile + (spanW * tile) / 2;
        const by = p.y * tile + (spec ? spec.by : 30);

        if (p.kind === 'rune_shrine') {
          points.push({ x: cx, y: by - 22, rx: 160, ry: 136, color: [88, 236, 248], intensity: 0.72, soft: true });
          points.push({ x: cx, y: by - 14, rx: 108, ry: 90, color: [252, 210, 126], intensity: 0.44, soft: true });
          additiveGlows.push([cx, by - 44, 38, 34, ['rgba(196,254,255,0.34)', 'rgba(84,226,242,0.16)', 'rgba(250,206,118,0.08)']]);
        } else if (p.kind === 'marine_statue') {
          points.push({ x: cx, y: by - 18, rx: 80, ry: 68, color: [255, 216, 144], intensity: 0.40, soft: true });
        } else if (p.kind === 'lighthouse') {
          points.push({ x: cx, y: by - 56, rx: 142, ry: 118, color: [255, 224, 140], intensity: 0.58, soft: true });
          additiveGlows.push([cx, by - 68, 34, 30, ['rgba(255,238,168,0.34)', 'rgba(255,204,108,0.14)']]);
        } else if (p.kind === 'pirate_ship_stern') {
          points.push({ x: cx, y: by - 36, rx: 116, ry: 94, color: [255, 202, 114], intensity: 0.48, soft: true });
          additiveGlows.push([cx - 6, by - 44, 32, 22, ['rgba(255,216,128,0.26)', 'rgba(255,180,90,0.10)']]);
        } else if (p.kind === 'pirate_hut') {
          points.push({ x: cx + 8, y: by - 18, rx: 78, ry: 64, color: [255, 198, 110], intensity: 0.36, soft: true });
          additiveGlows.push([cx + 12, by - 20, 18, 16, ['rgba(255,212,126,0.24)', 'rgba(255,176,88,0.08)']]);
        } else if (p.kind === 'lantern_post') {
          points.push({ x: cx + 4, y: by - 24, rx: 86, ry: 72, color: [255, 212, 122], intensity: 0.46, soft: true });
          additiveGlows.push([cx + 5, by - 26, 20, 18, ['rgba(255,226,142,0.30)', 'rgba(255,190,98,0.10)']]);
        } else if (p.kind === 'buoy') {
          points.push({ x: cx, y: by - 48, rx: 84, ry: 70, color: [255, 212, 124], intensity: 0.44, soft: true });
          additiveGlows.push([cx, by - 50, 18, 16, ['rgba(255,228,144,0.30)', 'rgba(255,186,96,0.10)']]);
        } else if (p.kind === 'treasure_chest') {
          points.push({ x: cx, y: by - 14, rx: 58, ry: 48, color: [255, 218, 120], intensity: 0.28, soft: true });
        }
      }

      const ambient = level === 1
        ? [0.89, 0.91, 0.94]
        : level === 2
          ? [0.86, 0.89, 0.94]
          : [0.81, 0.85, 0.92];

      HoloPixelLight.applyComputedLightMap(paint, {
        bounds: { x: 0, y: 0, w: w * tile, h: h * tile },
        ambient,
        tileMask,
        tileCols: w,
        tileRows: h,
        tileSize: tile,
        wallLightGain: 0.72,
        bayerSteps: 5,
        landBloom: 0.14,
        maxAdd: 0.85,
        points,
      });

      for (const [gx, gy, grx, gry, stops] of additiveGlows) {
        HoloPixelLight.drawGlow(paint, gx, gy, grx, gry, stops, { blend: 'lighter' });
      }
    }

    window.SHOALS_FULL_CANVAS = layer;
    window.SHOALS_CURRENT_MAP = map;
  }

  function show(point) {
    if (point) {
      const tilesW = 18, tilesH = 12;
      const sw = tilesW * tile, sh = tilesH * tile;
      const sx = Math.max(0, Math.min(layer.width - sw, Math.round((point.x + 0.5) * tile - sw / 2)));
      const sy = Math.max(0, Math.min(layer.height - sh, Math.round((point.y + 0.5) * tile - sh / 2)));
      crop = { x: sx, y: sy, scale: 2 };
      view.width = sw * 2;
      view.height = sh * 2;
      screen.imageSmoothingEnabled = false;
      screen.drawImage(layer, sx, sy, sw, sh, 0, 0, view.width, view.height);
      view.dataset.zoom = 'detail';
    } else {
      crop = { x: 0, y: 0, scale: 1 };
      view.width = layer.width;
      view.height = layer.height;
      screen.imageSmoothingEnabled = false;
      screen.drawImage(layer, 0, 0);
      view.dataset.zoom = 'all';
    }
  }

  const seedInput = document.querySelector('#seed');
  const fortressBtn = document.querySelector('#fortress');
  const tideBtn = document.querySelector('#tideBtn');
  const statusEl = document.querySelector('#status');

  function updateStatus() {
    for (const btn of document.querySelectorAll('[data-floor]')) {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.floor) === level));
    }
    fortressBtn.hidden = level !== 3;
    tideBtn.dataset.tide = tide;
    tideBtn.textContent = tide === 'low'
      ? '조수: 썰물 (Low Tide -18 · 모래톱 드러남)'
      : '조수: 밀물 (High Tide +25 · 해안 모래 침수)';
    const forgeCnt = Object.keys(window.SHOALS_FORGE_LOADED_MAP || {}).length;
    const modeTag = window.SHOALS_FORGE_ENABLED === false
      ? '코드 폴백'
      : `Astra 6.3 순정 1× ${forgeCnt}/${(window.SHOALS_FORGE_NAMES || []).length}종`;
    const sub = [
      '1층 난파 해변 & 목재 부두 (Shoals:1–2)',
      '2층 산호초 암초대 & 등대 (Shoals:3)',
      '3층 난파선 구역 6곳 · 룬 난파선 탐색 (Shoals:4)',
    ][level - 1];
    const v = map.validation;
    const sandNow = tide === 'low' ? v.lowSandCount : v.highSandCount;
    const shallowNow = tide === 'low' ? v.lowShallowCount : v.highShallowCount;
    statusEl.textContent =
      `호쇼 난파 해변 (돌죽 0.34.1 여울 / Shoals 높이맵 대응) · ${sub} · ${tide === 'low' ? '썰물(-18)' : '밀물(+25)'} (모래 ${sandNow} · 얕은물 ${shallowNow} · 조간대 ${v.intertidalCount}칸) · ${modeTag} · 지도 클릭으로 2배 확대`;
  }

  function generate() {
    seedInput.value = seedInput.value.trim() || 'hosho-01';
    map = HoshoShoals.generate(seedInput.value, level);
    render();
    show(null);
    updateStatus();
  }

  async function init() {
    await Promise.all([
      ...stairs.map(im => im.decode()),
      typeof loadShoalsForgeSprites === 'function' ? loadShoalsForgeSprites() : Promise.resolve({}),
    ]);
    const q = new URLSearchParams(location.search);
    if (q.get('seed')) seedInput.value = q.get('seed').slice(0, seedInput.maxLength);
    if (q.get('floor')) level = Math.max(1, Math.min(3, Number(q.get('floor')) || 1));
    if (q.get('tide') === 'high' || q.get('tide') === 'low') tide = q.get('tide');

    window.SHOALS_PREVIEW_API = {
      renderFloor(targetSeed, targetLevel, targetTide = 'low') {
        const prevMap = map, prevLevel = level, prevTide = tide;
        level = Math.max(1, Math.min(3, Number(targetLevel) || 1));
        tide = targetTide === 'high' ? 'high' : 'low';
        map = HoshoShoals.generate(targetSeed, level);
        render();
        const snap = document.createElement('canvas');
        snap.width = layer.width;
        snap.height = layer.height;
        snap.getContext('2d').drawImage(layer, 0, 0);
        const built = map;
        map = prevMap; level = prevLevel; tide = prevTide;
        return { source: snap, map: built };
      },
      setFootSpecs(overrides) {
        for (const [k, segs] of Object.entries(overrides)) {
          if (FORGE_SPECS[k]) FORGE_SPECS[k].foot = segs;
        }
      },
    };

    generate();
    if (q.get('view') === 'fortress' && level === 3 && map.runePos) show(map.runePos);

    document.querySelector('form').onsubmit = e => { e.preventDefault(); generate(); };
    document.querySelector('#random').onclick = () => {
      seedInput.value = 'hosho-' + Math.floor(Math.random() * 1e9);
      generate();
    };
    for (const btn of document.querySelectorAll('[data-floor]')) {
      btn.onclick = () => { level = Number(btn.dataset.floor); generate(); };
    }
    tideBtn.onclick = () => {
      const wasDetail = view.dataset.zoom === 'detail';
      const oldCenter = wasDetail ? {
        x: Math.floor((crop.x + (view.width / crop.scale) / 2) / tile),
        y: Math.floor((crop.y + (view.height / crop.scale) / 2) / tile),
      } : null;
      tide = tide === 'low' ? 'high' : 'low';
      render();
      show(oldCenter);
      updateStatus();
    };
    document.querySelector('#overview').onclick = () => show(null);
    fortressBtn.onclick = () => { if (map.runePos) show(map.runePos); };
    view.onclick = e => {
      if (view.dataset.zoom === 'detail') { show(null); return; }
      const b = view.getBoundingClientRect();
      show({
        x: Math.floor((e.clientX - b.left) * map.w / b.width),
        y: Math.floor((e.clientY - b.top) * map.h / b.height),
      });
    };

    window.SHOALS_PREVIEW_READY = true;
  }

  init().catch(e => {
    statusEl.textContent = '해변 지도 생성 실패 · ' + e.message;
    console.error(e);
  });
})();
