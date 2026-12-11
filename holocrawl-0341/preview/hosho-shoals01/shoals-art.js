// Houshou Shipwreck Coast 16-bit Renderer (호쇼 난파 해변 1-3층 · DCSS 0.34.1 Shoals equivalent)
// Uses shared HoloWater (lagoon theme), seamless 128x128 coastal sand, weathered boardwalk planks,
// stratified coastal sea-stack rock cliffs, authentic DCSS Low(-18)/High(+25) Tide toggle, and 22 pure-1x Astra sprites.
(() => {
  const view = document.querySelector('canvas');
  const layer = document.createElement('canvas');
  const paint = layer.getContext('2d');
  const screen = view.getContext('2d');
  const tile = 32;
  const stairs = ['up', 'down'].map(dir => {
    const im = new Image();
    im.src = '../city-random15/assets/crawl-stairs-' + dir + '-mirrored32.png';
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

    // Organic craggy warm coastal limestone boulder silhouette (inset exposed corners 4-5px — ZERO square concrete!)
    const lIn = rW ? 0 : 3;
    const rIn = rE ? 0 : 3;
    const tIn = rN ? 0 : 3;
    const bIn = rS ? 0 : 2;
    const cw = 32 - lIn - rIn;
    const ch = 32 - tIn - bIn;

    // Dark outline & warm weathered coastal limestone body
    box('#383129', px + lIn - (rW ? 0 : 1), py + tIn, cw + (rW ? 0 : 1) + (rE ? 0 : 1), ch);
    box('#7d7260', px + lIn, py + tIn, cw, ch);
    if (!rN && !rW) { box('rgba(0,0,0,0)', px, py, 1, 1); box('#5a5143', px + lIn, py + tIn, 2, 2); }

    if (rS) {
      // Craggy upper rock plateau with sunlit coastal sandstone facets
      box('#8c806c', px + lIn + 1, py + tIn + 1, cw - 2, ch - 2);
      for (let i = 0; i < 4; i++) {
        const bx = lIn + 2 + ((h >>> (i * 4)) % Math.max(4, cw - 11));
        const by = tIn + 2 + ((h >>> (i * 4 + 3)) % Math.max(4, ch - 9));
        box(i % 2 === 0 ? '#a2957f' : '#6c6252', px + bx, py + by, 8, 5);
        if (i % 2 === 0) box('#b6a992', px + bx + 1, py + by, 5, 1);
      }
      if (!rN) {
        box('#b8ac95', px + lIn + 2, py + tIn, cw - 4, 2);
        box('#9c907b', px + lIn + 1, py + tIn + 2, cw - 2, 2);
      }
      if (!rW) box('#a89c86', px + lIn, py + tIn + 2, 2, ch - 4);
      if (!rE) box('#544c3f', px + 32 - rIn - 2, py + tIn + 2, 2, ch - 4);
      return;
    }

    // South-facing stratified coastal limestone sea-stack cliff face!
    // Crown plateau
    box('#9c907a', px + lIn + 1, py + tIn + 1, cw - 2, 10 - tIn);
    box('#bab09a', px + lIn + 2, py + tIn + 1, cw - 4, 2);
    // Craggy fractured middle strata (warm weathered limestone boulders)
    box('#7e7360', px + lIn, py + 10, cw, 12);
    box('#958974', px + lIn + 2, py + 11, Math.min(11, cw - 4), 4);
    box('#8a7e6a', px + lIn + Math.floor(cw * 0.48), py + 12, Math.max(4, Math.floor(cw * 0.44)), 4);
    box('#5b5244', px + lIn + 1, py + 16, cw - 2, 2);
    box('#706554', px + lIn + 2, py + 18, Math.min(13, cw - 4), 4);
    // Organic vertical fissure crack
    const crackX = lIn + 5 + (h % Math.max(6, cw - 10));
    box('#40382e', px + crackX, py + 10, 1, 16);
    box('#a89b84', px + crackX + 1, py + 11, 1, 8);
    // Damp tidal sea-moss & weathered rock foot along waterline or sand
    const waterSouth = effAt(x, y + 1) <= HoshoShoals.SHALLOW;
    box(waterSouth ? '#3a5448' : '#584e40', px + lIn + 1, py + 22, cw - 2, 6);
    box(waterSouth ? '#283d35' : '#40382e', px + lIn + 2, py + 28, cw - 4, 2);
    if (waterSouth) {
      box('#567a64', px + lIn + 3, py + 23, Math.max(4, Math.floor(cw * 0.38)), 2);
      box('rgba(196, 242, 246, 0.42)', px + lIn + 2, py + 29, cw - 4, 1);
    }
    if (!rW) box('#a89c86', px + lIn, py + tIn + 2, 2, 20 - tIn);
    if (!rE) box('#4c4438', px + 32 - rIn - 2, py + tIn + 2, 2, 22 - tIn);
  }

  // 16-bit Houshou Pirate Galleon Broken Timber Hull Wall (3F Shoals:4 Shipwreck Enclosures!)
  function drawHullTile(x, y) {
    const px = x * tile, py = y * tile;
    const hN = effAt(x, y - 1) === HoshoShoals.HULL;
    const hS = effAt(x, y + 1) === HoshoShoals.HULL;
    const hW = effAt(x - 1, y) === HoshoShoals.HULL;
    const hE = effAt(x + 1, y) === HoshoShoals.HULL;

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

  // Exact pixel-measured foot contact segments from cast_shoals_forge.py (22 sprites!)
  const FORGE_SPECS = {
    pirate_ship_bow:   { key: 'shoals_pirate_ship_bow',   foot: [[8, 64]], by: 56, spanW: 3 },
    pirate_ship_stern: { key: 'shoals_pirate_ship_stern', foot: [[16, 62]], by: 58, spanW: 3, glow: 'rgba(255, 206, 118, 0.26)', glowY: -40, glowR: 44 },
    lighthouse:        { key: 'shoals_lighthouse',        foot: [[1, 34]], by: 30, spanW: 2, glow: 'rgba(255, 224, 132, 0.36)', glowY: -64, glowR: 48 },
    rune_shrine:       { key: 'shoals_rune_shrine',       foot: [[2, 63]], by: 30, spanW: 1, runeAura: true },
    palm_tree:         { key: 'shoals_palm_tree',         foot: [[18, 34]], by: 30, spanW: 2 },
    pirate_hut:        { key: 'shoals_pirate_hut',        foot: [[5, 52]], by: 54, spanW: 2, glow: 'rgba(255, 198, 108, 0.24)', glowY: -18, glowR: 26 },
    cannon:            { key: 'shoals_cannon',            foot: [[5, 12], [27, 34], [38, 47]], by: 30, spanW: 1 },
    treasure_chest:    { key: 'shoals_treasure_chest',    foot: [[1, 37]], by: 30, spanW: 1, glow: 'rgba(255, 218, 116, 0.22)', glowY: -16, glowR: 24 },
    anchor:            { key: 'shoals_anchor',            foot: [[12, 31]], by: 30, spanW: 1 },
    rum_barrels:       { key: 'shoals_rum_barrels',       foot: [[3, 36]], by: 30, spanW: 1 },
    parasol:           { key: 'shoals_parasol',           foot: [[17, 32]], by: 30, spanW: 1 },
    captain_flag:      { key: 'shoals_captain_flag',      foot: [[0, 11]], by: 30, spanW: 1 },
    marine_helm:       { key: 'shoals_marine_helm',       foot: [[5, 29]], by: 30, spanW: 1 },
    dokuro_statue:     { key: 'shoals_dokuro_statue',     foot: [[0, 33]], by: 30, spanW: 1 },
    marine_easel:      { key: 'shoals_marine_easel',      foot: [[0, 5], [13, 17], [23, 50]], by: 30, spanW: 1 },
    dokuro_sandcastle: { key: 'shoals_dokuro_sandcastle', foot: [[0, 58]], by: 30, spanW: 2 },
    coral_pink:        { key: 'shoals_coral_pink',        foot: [[6, 27]], by: 29, spanW: 1, waterRipple: true },
    coral_teal:        { key: 'shoals_coral_teal',        foot: [[2, 28]], by: 29, spanW: 1, waterRipple: true },
    rowboat:           { key: 'shoals_rowboat',           foot: [[8, 42]], by: 30, spanW: 2 },
    buoy:              { key: 'shoals_buoy',              foot: [[5, 28]], by: 30, spanW: 1, waterRipple: true, glow: 'rgba(255, 210, 120, 0.28)', glowY: -50, glowR: 26 },
    driftwood:         { key: 'shoals_driftwood',         foot: [[4, 38]], by: 30, spanW: 1 },
    lantern_post:      { key: 'shoals_lantern_post',      foot: [[2, 21]], by: 30, spanW: 1, glow: 'rgba(255, 212, 122, 0.34)', glowY: -24, glowR: 28 },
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

  function drawProp(p) {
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
      paint.ellipse(cx, by - 1, Math.round(im.naturalWidth * 0.48), 5, 0, 0, Math.PI * 2);
      paint.stroke();
      paint.restore();
    }

    // 3F Wave Rune Shrine (파도의 룬) celestial aqua-cyan + warm gold tidal aura!
    if (spec.runeAura) {
      if (typeof HoloPixelLight !== 'undefined') {
        HoloPixelLight.drawGlow(paint, cx, by - 38, 72, 72, [
          'rgba(176, 252, 255, 0.56)',
          'rgba(72, 212, 232, 0.30)',
          'rgba(246, 198, 108, 0.14)',
        ]);
      } else {
        const aura = paint.createRadialGradient(cx, by - 42, 4, cx, by - 38, 72);
        aura.addColorStop(0, 'rgba(176, 252, 255, 0.56)');
        aura.addColorStop(0.35, 'rgba(72, 212, 232, 0.30)');
        aura.addColorStop(0.70, 'rgba(246, 198, 108, 0.14)');
        aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
        paint.fillStyle = aura;
        paint.beginPath();
        paint.arc(cx, by - 38, 72, 0, Math.PI * 2);
        paint.fill();
      }
    }

    // Pixel-measured 2-layer grounded shadow (heavier contact occlusion on wood deck planks!)
    const footSegs = spec.foot || [[3, Math.max(4, im.naturalWidth - 4)]];
    const surface = inWater ? 'water' : (cellEff === HoshoShoals.DECK ? 'deck' : 'sand');
    drawGroundedShadow(cx, by, im.naturalWidth, footSegs, surface);

    // Draw pure-1x sprite!
    drawShoalsForgeGrounded(paint, spec.key, cx, by);

    // Warm lantern / lighthouse beacon glow overlay
    if (spec.glow) {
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

    // 1. Render base terrain (HoloWater lagoon deep/shallow + matte/intertidal sand + weathered deck + cliffs + hulls)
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

    // 3. Y-sorted pure-1x landmarks & coastal props
    const sorted = map.props.slice().sort((a, b) => {
      const ay = a.y + (a.kind === 'pirate_ship_bow' || a.kind === 'pirate_ship_stern' || a.kind === 'pirate_hut' ? 1 : 0);
      const by = b.y + (b.kind === 'pirate_ship_bow' || b.kind === 'pirate_ship_stern' || b.kind === 'pirate_hut' ? 1 : 0);
      return ay - by || a.x - b.x;
    });
    for (const p of sorted) drawProp(p);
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
      : `Astra 순정 1× ${forgeCnt}/${(window.SHOALS_FORGE_NAMES || []).length}종`;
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
