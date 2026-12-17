// Submerged Shrine 16-bit Renderer (수몰 신사 1-3층 · 사쿠라 미코 · DCSS 0.34.1 Swamp equivalent)
// Uses shared HoloWater (swamp theme), seamless 128x128 murky-sakura canopy & mossy mud sheets,
// Unified 4-Way 6.3 Moss-Vined Shrine Wall Coping, PixelCore 2D twilight marsh lighting,
// damp cedar footbridges, subtle marsh mist, and 31 pure-1x Astra 6.3 sprites (incl. 50px SD Sakura Miko).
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
  let crop = { x: 0, y: 0, scale: 1 };

  function swampForgeActive() {
    return (typeof window !== 'undefined' && window.SWAMP_FORGE_ENABLED !== false)
      && typeof window.getSwampForge === 'function';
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

  function cellAt(x, y) {
    if (x < 0 || y < 0 || x >= map.w || y >= map.h) return MikoSwamp.TREE;
    return map.cells[y * map.w + x];
  }

  function waterNeighborKind(x, y) {
    const c = cellAt(x, y);
    if (c === MikoSwamp.DEEP) return 'deep';
    if (c === MikoSwamp.SHALLOW) return 'shallow';
    if (c === MikoSwamp.TREE || c === MikoSwamp.SHRINE_WALL) return 'wall';
    return 'land';
  }

  // Seamless 128x128 (4x4 tile) matte low-contrast damp mossy swamp earth sheet
  // Uses periodic multi-octave value noise (ZERO regular sine polka-dots!)
  let mudSheet = null;
  function getMudSheet() {
    if (mudSheet) return mudSheet;
    const S = 128;
    const c = document.createElement('canvas');
    c.width = S; c.height = S;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(S, S);
    const data = img.data;

    function periodicNoise(x, y, period, salt) {
      const gx = (x / S) * period;
      const gy = (y / S) * period;
      const x0 = Math.floor(gx), y0 = Math.floor(gy);
      const fx = gx - x0, fy = gy - y0;
      const sx = fx * fx * (3 - 2 * fx);
      const sy = fy * fy * (3 - 2 * fy);
      const v00 = (hash2(((x0 % period) + period) % period, ((y0 % period) + period) % period, salt) & 1023) / 1023;
      const v10 = (hash2((((x0 + 1) % period) + period) % period, ((y0 % period) + period) % period, salt) & 1023) / 1023;
      const v01 = (hash2(((x0 % period) + period) % period, (((y0 + 1) % period) + period) % period, salt) & 1023) / 1023;
      const v11 = (hash2((((x0 + 1) % period) + period) % period, (((y0 + 1) % period) + period) % period, salt) & 1023) / 1023;
      return (v00 + (v10 - v00) * sx) * (1 - sy) + (v01 + (v11 - v01) * sx) * sy;
    }

    const earthRamp = [[66, 63, 50], [74, 71, 57], [82, 78, 63], [90, 86, 70]];
    const mossRamp  = [[58, 68, 50], [66, 78, 56]];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const f1 = periodicNoise(x, y, 4, 101);
        const f2 = periodicNoise(x, y, 8, 211);
        const f3 = periodicNoise(x, y, 16, 307);
        const earth = f1 * 0.55 + f2 * 0.30 + f3 * 0.15;
        const m1 = periodicNoise(x, y, 5, 419);
        const m2 = periodicNoise(x, y, 12, 523);
        const grain = ((hash2(x, y, 73) & 255) / 255 - 0.5) * 0.10;
        const moss = m1 * 0.60 + m2 * 0.40 + grain;
        let rgb;
        if (moss > 0.66) {
          rgb = moss > 0.77 ? mossRamp[1] : mossRamp[0];
        } else {
          const v = earth + grain;
          const idx = v > 0.64 ? 3 : v > 0.50 ? 2 : v > 0.36 ? 1 : 0;
          rgb = earthRamp[idx];
        }
        const o = (y * S + x) * 4;
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    mudSheet = c;
    return c;
  }

  // Seamless 128x128 (4x4 tile) dense murky weeping sakura forest canopy sheets!
  // Two depth tiers:
  //   - 'deep': shadowy twilight forest interior so impassable woods recede naturally behind the swamp!
  //   - 'edge': richer misty muted dusty ash-rose weeping sakura blossoms framing the marsh shore!
  const canopySheets = {};
  function getSakuraCanopySheet(tier = 'edge') {
    if (canopySheets[tier]) return canopySheets[tier];
    const S = 128;
    const c = document.createElement('canvas');
    c.width = S; c.height = S;
    const ctx = c.getContext('2d');
    const isDeep = tier === 'deep';

    ctx.fillStyle = isDeep ? '#191519' : '#2a2226';
    ctx.fillRect(0, 0, S, S);

    // Organic jagged weeping-sakura foliage clusters (irregular drooping pixel tufts — ZERO smooth circles!)
    const layers = isDeep
      ? [
          { count: 72, wMin: 9, wMax: 16, hMin: 11, hMax: 18, fill: '#251e22', hi: '#31272c', moss: '#1f2820', salt: 11 },
          { count: 76, wMin: 6, wMax: 12, hMin: 8,  hMax: 14, fill: '#362b30', hi: '#44353b', moss: '#283328', salt: 29 },
          { count: 68, wMin: 4, wMax: 8,  hMin: 5,  hMax: 10, fill: '#4c3b42', hi: '#5d4850', moss: null,      salt: 53 },
          { count: 40, wMin: 2, wMax: 4,  hMin: 3,  hMax: 6,  fill: '#665058', hi: '#755d65', moss: null,      salt: 89 },
        ]
      : [
          { count: 78, wMin: 10, wMax: 17, hMin: 12, hMax: 19, fill: '#3a2e33', hi: '#4b3b41', moss: '#2d3b2c', salt: 11 },
          { count: 80, wMin: 6,  wMax: 12, hMin: 8,  hMax: 15, fill: '#554148', hi: '#685058', moss: '#3c4e3a', salt: 29 },
          { count: 74, wMin: 4,  wMax: 9,  hMin: 6,  hMax: 11, fill: '#755b62', hi: '#8b6d75', moss: null,      salt: 53 },
          { count: 48, wMin: 2,  wMax: 5,  hMin: 4,  hMax: 7,  fill: '#94777e', hi: '#a98c93', moss: null,      salt: 89 },
        ];

    function stampWeepingTuft(cx, cy, rw, rh, col, seedSalt) {
      ctx.fillStyle = col;
      // Draw drooping jagged weeping-willow/sakura silhouette (wider near top, feathered drooping tips at bottom)
      for (let dy = -rh; dy <= rh; dy++) {
        const t = (dy + rh) / (2 * rh + 1); // 0 top -> 1 bottom
        const halfW = Math.max(1, Math.round(rw * (t < 0.4 ? (0.55 + t * 1.1) : (1.0 - (t - 0.4) * 0.72))));
        for (let dx = -halfW; dx <= halfW; dx++) {
          const n = hash2(cx + dx, cy + dy, seedSalt) & 7;
          if (Math.abs(dx) === halfW && n < 3) continue;
          if (dy >= rh - 1 && n < 4) continue;
          const wx = ((cx + dx) % S + S) % S;
          const wy = ((cy + dy) % S + S) % S;
          ctx.fillRect(wx, wy, 1, 1);
        }
      }
    }

    for (const ly of layers) {
      for (let i = 0; i < ly.count; i++) {
        const h = hash2(i * 7 + 3, ly.salt, 911);
        const cx = h % S;
        const cy = (h >>> 8) % S;
        const rw = ly.wMin + ((h >>> 16) % (ly.wMax - ly.wMin + 1));
        const rh = ly.hMin + ((h >>> 20) % (ly.hMax - ly.hMin + 1));
        const isMoss = ly.moss && (i % 5 === 0);
        stampWeepingTuft(cx, cy, rw >> 1, rh >> 1, isMoss ? ly.moss : ly.fill, ly.salt + i);
        if (!isMoss && rw >= 5) {
          stampWeepingTuft(cx - 1, cy - 2, Math.max(1, (rw >> 1) - 2), Math.max(1, (rh >> 1) - 2), ly.hi, ly.salt + i + 71);
        }
      }
    }

    // Subtle dark twisted branch lines & soft drooping blossom wisps
    for (let i = 0; i < 140; i++) {
      const h = hash2(i, 409, isDeep ? 31 : 77);
      const px = h % S, py = (h >>> 8) % S;
      ctx.fillStyle = (i % 3 === 0)
        ? (isDeep ? '#191416' : '#261e1c')
        : (i % 3 === 1 ? (isDeep ? '#6d575f' : '#9c8086') : (isDeep ? '#252f24' : '#3d4d3a'));
      ctx.fillRect(px, py, 1, 2 + (i & 1));
    }

    canopySheets[tier] = c;
    return c;
  }

  function drawMudTile(x, y) {
    const px = x * tile, py = y * tile;
    const sheet = getMudSheet();
    paint.drawImage(sheet, (x & 3) * 32, (y & 3) * 32, 32, 32, px, py, 32, 32);

    // Subtle dark wet-mud rim where mud borders water
    const wn = cellAt(x, y - 1) === MikoSwamp.SHALLOW || cellAt(x, y - 1) === MikoSwamp.DEEP;
    const ws = cellAt(x, y + 1) === MikoSwamp.SHALLOW || cellAt(x, y + 1) === MikoSwamp.DEEP;
    const ww = cellAt(x - 1, y) === MikoSwamp.SHALLOW || cellAt(x - 1, y) === MikoSwamp.DEEP;
    const we = cellAt(x + 1, y) === MikoSwamp.SHALLOW || cellAt(x + 1, y) === MikoSwamp.DEEP;
    const damp = 'rgba(26, 32, 24, 0.34)';
    if (wn) box(damp, px, py, 32, 3);
    if (ws) box(damp, px, py + 29, 32, 3);
    if (ww) box(damp, px, py, 3, 32);
    if (we) box(damp, px + 29, py, 3, 32);

    // Fallen faded dusty-rose sakura petals & tiny moss tufts
    const h = hash2(x, y, 211);
    if (h % 5 === 0) {
      const ox = 5 + ((h >>> 4) % 20), oy = 5 + ((h >>> 9) % 20);
      box('#9a7b80', px + ox, py + oy, 2, 1);
      box('#b8989e', px + ox, py + oy, 1, 1);
      if (h % 10 === 0) {
        const ox2 = 4 + ((h >>> 12) % 22), oy2 = 4 + ((h >>> 16) % 22);
        box('#a8878d', px + ox2, py + oy2, 2, 1);
      }
    } else if (h % 13 === 1) {
      const ox = 6 + ((h >>> 5) % 18), oy = 6 + ((h >>> 10) % 18);
      box('#3a4e36', px + ox, py + oy, 3, 2);
      box('#526b4b', px + ox, py + oy, 2, 1);
    }

    // 6px North & West forest/shrine-wall AO shadows
    const nSolid = cellAt(x, y - 1) === MikoSwamp.TREE || cellAt(x, y - 1) === MikoSwamp.SHRINE_WALL;
    const wSolid = cellAt(x - 1, y) === MikoSwamp.TREE || cellAt(x - 1, y) === MikoSwamp.SHRINE_WALL;
    if (nSolid) {
      box('rgba(14, 18, 15, 0.44)', px, py, 32, 3);
      box('rgba(14, 18, 15, 0.20)', px, py + 3, 32, 4);
    }
    if (wSolid) {
      box('rgba(14, 18, 15, 0.30)', px, py, 3, 32);
      box('rgba(14, 18, 15, 0.14)', px + 3, py, 3, 32);
    }
  }

  function drawStoneTile(x, y) {
    const px = x * tile, py = y * tile;
    const h = hash2(x, y, 389);
    // Weathered mossy temple paving flagstones (2 staggered ashlar slabs per 32x32 tile)
    box('#4e524a', px, py, 32, 32);
    const tonesA = ['#64675e', '#5e6259', '#696b62', '#5b6057'];
    const tonesB = ['#696c62', '#60645b', '#65685f', '#5d6158'];
    const toneA = tonesA[h & 3];
    const toneB = tonesB[(h >>> 2) & 3];
    box(toneA, px + 1, py + 1, 30, 14);
    box('#76796f', px + 1, py + 1, 30, 1);
    box('#53564e', px + 1, py + 14, 30, 1);
    box(toneB, px + 1, py + 17, 30, 14);
    box('#76796f', px + 1, py + 17, 30, 1);
    box('#53564e', px + 1, py + 30, 30, 1);
    // Subtle dark mortar seams
    box('#383b35', px, py + 15, 32, 2);
    box('#383b35', px, py + 31, 32, 1);
    const vSeam1 = ((x + y) % 2 === 0) ? 15 : 9;
    const vSeam2 = ((x + y) % 2 === 0) ? 24 : 18;
    box('#383b35', px + vSeam1, py, 1, 15);
    box('#75786e', px + vSeam1 + 1, py + 1, 1, 13);
    box('#383b35', px + vSeam2, py + 16, 1, 16);
    box('#75786e', px + vSeam2 + 1, py + 17, 1, 13);

    // Subtle weathered granite speckles & creeping swamp moss inside stone crevices
    if ((h % 2) === 0) {
      const mx = 3 + ((h >>> 4) % 18);
      const my = (h & 8) ? 14 : 30;
      box('#354b32', px + mx, py + my, 7, 2);
      box('#4c6846', px + mx + 1, py + my, 4, 1);
    }
    if ((h % 7) === 0) {
      const sx = 4 + ((h >>> 7) % 20), sy = 3 + ((h >>> 12) % 22);
      box('#494d46', px + sx, py + sy, 3, 2);
      box('#7a7d73', px + sx + 1, py + sy, 2, 1);
    }
    if (h % 5 === 2) {
      const ox = 5 + ((h >>> 6) % 20), oy = 4 + ((h >>> 11) % 22);
      box('#a08186', px + ox, py + oy, 2, 1);
    }

    const nSolid = cellAt(x, y - 1) === MikoSwamp.TREE || cellAt(x, y - 1) === MikoSwamp.SHRINE_WALL;
    const wSolid = cellAt(x - 1, y) === MikoSwamp.TREE || cellAt(x - 1, y) === MikoSwamp.SHRINE_WALL;
    if (nSolid) {
      box('rgba(12, 16, 14, 0.48)', px, py, 32, 3);
      box('rgba(12, 16, 14, 0.22)', px, py + 3, 32, 4);
    }
    if (wSolid) {
      box('rgba(12, 16, 14, 0.32)', px, py, 3, 32);
    }
  }

  function drawBridgeTile(x, y) {
    const px = x * tile, py = y * tile;
    const h = hash2(x, y, 541);
    const planks = ['#574133', '#4e3a2d', '#604838', '#493529'];
    for (let r = 0; r < 4; r++) {
      const cy = py + r * 8;
      box(planks[(r + (h & 3)) % 4], px, cy, 32, 7);
      box('#6e5543', px, cy, 32, 1);
      box('#32231a', px, cy + 7, 32, 1);
      const seam = ((x * 11 + y * 5 + r * 9) % 22) + 5;
      box('#2d1f17', px + seam, cy, 1, 7);
    }
    // Weathered faded-vermilion shrine rail trim where bridge overlooks water
    const wn = cellAt(x, y - 1) <= MikoSwamp.SHALLOW;
    const ws = cellAt(x, y + 1) <= MikoSwamp.SHALLOW;
    const ww = cellAt(x - 1, y) <= MikoSwamp.SHALLOW;
    const we = cellAt(x + 1, y) <= MikoSwamp.SHALLOW;
    if (wn) { box('#783a36', px, py, 32, 2); box('#321d1a', px, py + 2, 32, 1); }
    if (ws) { box('#68322f', px, py + 28, 32, 3); box('#241612', px, py + 31, 32, 1); }
    if (ww) { box('#783a36', px, py, 2, 32); box('#321d1a', px + 2, py, 1, 32); }
    if (we) { box('#5e2d2a', px + 29, py, 2, 32); box('#241612', px + 31, py, 1, 32); }
    // Subtle damp moss corner speck
    if (h % 3 === 0) {
      box('#445c3e', px + 2, py + 25, 5, 3);
      box('#587350', px + 3, py + 26, 3, 1);
    }
  }

  // Hand-crafted 32x32 16-bit standalone/corner weeping murky sakura mangrove tree!
  // Used on single/corner TREE tiles so there are NEVER harsh rectangular cutout boxes at 2x zoom!
  function drawOrganicSakuraTree(px, py, h, touchesWater, tN, tW, tE) {
    const ox = (h % 3) - 1;
    // Soft ground/water shadow
    box('rgba(10, 14, 12, 0.48)', px + 4, py + 24, 24, 6);

    // Gnarled curved dark-wood trunk + splayed wetland roots (y=15..29)
    box('#1b1613', px + 11 + ox, py + 15, 10, 14);
    box('#3a2e25', px + 12 + ox, py + 16, 8, 12);
    box('#4f3f33', px + 13 + ox, py + 17, 3, 10);
    // Splayed swamp roots
    box('#1b1613', px + 7 + ox, py + 25, 6, 4);
    box('#382b23', px + 8 + ox, py + 26, 5, 2);
    box('#1b1613', px + 19 + ox, py + 25, 6, 4);
    box('#332720', px + 19 + ox, py + 26, 5, 2);
    // Moss clinging to trunk base
    box('#3b5137', px + 12 + ox, py + 23, 5, 4);
    box('#526e4b', px + 13 + ox, py + 24, 3, 2);
    if (touchesWater) {
      box('rgba(136, 174, 152, 0.38)', px + 7 + ox, py + 29, 18, 1);
    }

    // Rounded organic 16-bit weeping murky-sakura crown with drooping blossom boughs (ZERO straight box edges!)
    const lobes = [
      // Outer dark silhouette outline
      { x: 5,  y: 4,  w: 22, h: 14, col: '#1c1719' },
      { x: 2,  y: 7,  w: 28, h: 12, col: '#1c1719' },
      { x: 3,  y: 14, w: 7,  h: 7,  col: '#1c1719' },
      { x: 11, y: 15, w: 10, h: 7,  col: '#1c1719' },
      { x: 22, y: 14, w: 7,  h: 7,  col: '#1c1719' },
      // Deep shadow foliage base
      { x: 6,  y: 5,  w: 20, h: 12, col: '#3d2f35' },
      { x: 3,  y: 8,  w: 26, h: 10, col: '#4a383f' },
      // Mossy bark under-bough hints
      { x: 8,  y: 14, w: 5,  h: 3,  col: '#354834' },
      { x: 19, y: 13, w: 4,  h: 3,  col: '#354834' },
      // Mid muted dusty ash-rose weeping sprays
      { x: 7,  y: 4,  w: 18, h: 8,  col: '#6f555c' },
      { x: 4,  y: 8,  w: 8,  h: 11, col: '#695057' },
      { x: 12, y: 7,  w: 9,  h: 13, col: '#785c64' },
      { x: 21, y: 8,  w: 7,  h: 11, col: '#674f56' },
      // Soft misty muted blossom highlights on upper & drooping clusters
      { x: 9,  y: 5,  w: 13, h: 4,  col: '#91737b' },
      { x: 5,  y: 9,  w: 5,  h: 8,  col: '#896c74' },
      { x: 13, y: 8,  w: 6,  h: 9,  col: '#9a7c83' },
      { x: 22, y: 9,  w: 4,  h: 7,  col: '#856870' },
      { x: 11, y: 5,  w: 8,  h: 2,  col: '#aa8d94' },
      { x: 14, y: 11, w: 3,  h: 4,  col: '#a88a91' },
    ];
    for (const lb of lobes) {
      box(lb.col, px + lb.x, py + lb.y, lb.w, lb.h);
    }
    // Seamless canopy bridges if connected on N/W/E
    if (tN) {
      box('#4a383f', px + 4, py, 24, 5);
      box('#745960', px + 6, py, 19, 4);
      box('#92747c', px + 9, py, 12, 2);
    }
    if (tW) {
      box('#4a383f', px, py + 5, 6, 13);
      box('#745960', px, py + 7, 5, 9);
    }
    if (tE) {
      box('#4a383f', px + 26, py + 5, 6, 13);
      box('#6b5259', px + 27, py + 7, 5, 9);
    }
  }

  const SAKURA_BLOOM = ['swamp_tree_a', 'swamp_tree_b', 'swamp_tree_c'];

  // Organic spatial grove picker across 8 distinct pure-1x forest trees (x2 mirror = 16 silhouettes!)
  // Rich dusty-sakura majority (~55% muted & ash-grey sakura) naturally broken up by mossy shrine cedars, snags & thickets!
  function pickForestTreeKey(x, y, h) {
    const phase = (hash2(map.level, 17, 991) & 255) * 0.025;
    const grove =
      0.55 * Math.sin(x * 0.21 + y * 0.14 + phase) +
      0.45 * Math.cos(x * 0.13 - y * 0.25 + phase * 1.7);
    const roll = (h >>> 12) % 100;
    if (grove > 0.20) {
      // Lush murky sakura grove (~62% dusty weeping sakura, ~16% pale withered sakura, ~22% mossy accents)
      if (roll < 62) return SAKURA_BLOOM[h % 3];
      if (roll < 78) return 'swamp_tree_g';
      if (roll < 90) return 'swamp_tree_e';
      return roll < 95 ? 'swamp_tree_d' : 'swamp_tree_f';
    }
    if (grove > -0.28) {
      // Mixed sakura shrine woods (~46% dusty weeping sakura, ~16% pale withered sakura, ~38% olive/cedar/snags)
      if (roll < 46) return SAKURA_BLOOM[h % 3];
      if (roll < 62) return 'swamp_tree_g';
      if (roll < 76) return 'swamp_tree_e';
      if (roll < 88) return 'swamp_tree_f';
      return roll < 94 ? 'swamp_tree_d' : 'swamp_tree_h';
    }
    // Deep mossy shrine cedar & sakura pocket (~42% dusty/pale sakura woven with cedars, snags & root thickets)
    if (roll < 24) return SAKURA_BLOOM[h % 3];
    if (roll < 42) return 'swamp_tree_g';
    if (roll < 62) return 'swamp_tree_f';
    if (roll < 78) return 'swamp_tree_e';
    return roll < 90 ? 'swamp_tree_d' : 'swamp_tree_h';
  }

  // Pass 1a: underlying wetland ground/water beneath TREE tiles (NO flat black stripes!)
  function drawTreeGround(x, y) {
    const px = x * tile, py = y * tile;
    const tN = cellAt(x, y - 1) === MikoSwamp.TREE;
    const tS = cellAt(x, y + 1) === MikoSwamp.TREE;
    const tW = cellAt(x - 1, y) === MikoSwamp.TREE;
    const tE = cellAt(x + 1, y) === MikoSwamp.TREE;
    const isDeep = tN && tS && tW && tE
      && cellAt(x - 1, y - 1) === MikoSwamp.TREE && cellAt(x + 1, y - 1) === MikoSwamp.TREE
      && cellAt(x - 1, y + 1) === MikoSwamp.TREE && cellAt(x + 1, y + 1) === MikoSwamp.TREE;
    if (isDeep) {
      // Textured shadowed forest floor undergrowth (zero solid black stripes between rows!)
      const sheet = getMudSheet();
      paint.drawImage(sheet, (x & 3) * 32, (y & 3) * 32, 32, 32, px, py, 32, 32);
      box('rgba(14, 18, 15, 0.66)', px, py, 32, 32);
      return;
    }
    const nearWater = cellAt(x, y + 1) === MikoSwamp.SHALLOW || cellAt(x, y + 1) === MikoSwamp.DEEP
      || cellAt(x, y - 1) === MikoSwamp.SHALLOW || cellAt(x - 1, y) === MikoSwamp.SHALLOW || cellAt(x + 1, y) === MikoSwamp.SHALLOW;
    if (nearWater && typeof HoloWater !== 'undefined') {
      const neighbors = {
        n: waterNeighborKind(x, y - 1), s: waterNeighborKind(x, y + 1),
        e: waterNeighborKind(x + 1, y), w: waterNeighborKind(x - 1, y),
        nw: waterNeighborKind(x - 1, y - 1), ne: waterNeighborKind(x + 1, y - 1),
        sw: waterNeighborKind(x - 1, y + 1), se: waterNeighborKind(x + 1, y + 1),
      };
      HoloWater.drawTile(paint, 'shallow', x, y, neighbors, px, py, { theme: 'swamp' });
    } else {
      drawMudTile(x, y);
    }
  }

  // Pass 1b: Pure-1x Astra 8-variant staggered murky sakura & mossy cedar forest canopy pass!
  function drawTreeCanopy(x, y) {
    if (!swampForgeActive()) {
      drawTreeTile(x, y);
      return;
    }
    const h = hash2(x, y, 733);
    const key = pickForestTreeKey(x, y, h);
    const im = getSwampForge(key) || getSwampForge('swamp_tree_a');
    if (!im) {
      drawTreeTile(x, y);
      return;
    }
    const px = x * tile, py = y * tile;
    const tN = cellAt(x, y - 1) === MikoSwamp.TREE;
    const tS = cellAt(x, y + 1) === MikoSwamp.TREE;
    const tW = cellAt(x - 1, y) === MikoSwamp.TREE;
    const tE = cellAt(x + 1, y) === MikoSwamp.TREE;
    const isDeep = tN && tS && tW && tE
      && cellAt(x - 1, y - 1) === MikoSwamp.TREE && cellAt(x + 1, y - 1) === MikoSwamp.TREE
      && cellAt(x - 1, y + 1) === MikoSwamp.TREE && cellAt(x + 1, y + 1) === MikoSwamp.TREE;
    const flip = (hash2(x, y, 739) & 1) === 1;
    // Natural organic X/Y stagger breaks grid alignment completely!
    const jitterX = ((h >>> 4) % 7) - 3; // -3..+3px
    const jitterY = isDeep ? (((h >>> 8) % 6) - 3) : (((h >>> 8) % 3) - 1);
    const cx = px + 16 + jitterX;
    const by = py + 31 + jitterY;

    // Grounded shadow beneath roots
    box('rgba(8, 12, 10, 0.40)', cx - 12, by - 5, 24, 5);
    paint.save();
    paint.imageSmoothingEnabled = false;
    if (flip) {
      paint.translate(cx, 0);
      paint.scale(-1, 1);
      drawSwampForgeGrounded(paint, key, 0, by);
    } else {
      drawSwampForgeGrounded(paint, key, cx, by);
    }
    paint.restore();

    // Moody twilight forest depth shading for deep interior impassable woods so marsh glades pop cleanly!
    if (isDeep) {
      box('rgba(13, 15, 16, 0.38)', px, py, 32, 32);
    }
  }
  function drawTreeTile(x, y) {
    const px = x * tile, py = y * tile;
    const tN = cellAt(x, y - 1) === MikoSwamp.TREE;
    const tS = cellAt(x, y + 1) === MikoSwamp.TREE;
    const tW = cellAt(x - 1, y) === MikoSwamp.TREE;
    const tE = cellAt(x + 1, y) === MikoSwamp.TREE;
    const isDeepForest = tN && tS && tW && tE
      && cellAt(x - 1, y - 1) === MikoSwamp.TREE && cellAt(x + 1, y - 1) === MikoSwamp.TREE
      && cellAt(x - 1, y + 1) === MikoSwamp.TREE && cellAt(x + 1, y + 1) === MikoSwamp.TREE;

    const canopy = getSakuraCanopySheet(isDeepForest ? 'deep' : 'edge');
    const sx = (x & 3) * 32, sy = (y & 3) * 32;
    const h = hash2(x, y, 733);

    if (tS) {
      // Interior dense murky sakura canopy: twilight shadow deep inside, rounded feathered silhouette on exposed edges!
      if (!tW || !tE || !tN) {
        const nearWater = cellAt(x - 1, y) === MikoSwamp.SHALLOW || cellAt(x + 1, y) === MikoSwamp.SHALLOW
          || cellAt(x, y - 1) === MikoSwamp.SHALLOW;
        if (nearWater && typeof HoloWater !== 'undefined') {
          const neighbors = {
            n: waterNeighborKind(x, y - 1), s: waterNeighborKind(x, y + 1),
            e: waterNeighborKind(x + 1, y), w: waterNeighborKind(x - 1, y),
            nw: waterNeighborKind(x - 1, y - 1), ne: waterNeighborKind(x + 1, y - 1),
            sw: waterNeighborKind(x - 1, y + 1), se: waterNeighborKind(x + 1, y + 1),
          };
          HoloWater.drawTile(paint, 'shallow', x, y, neighbors, px, py, { theme: 'swamp' });
        } else {
          drawMudTile(x, y);
        }
        // Clip slightly scalloped organic canopy edge (inset corners 3-4px instead of sharp straight 32px box!)
        const lIn = tW ? 0 : 2;
        const rIn = tE ? 0 : 2;
        const topIn = tN ? 0 : 3;
        paint.drawImage(canopy, sx + lIn, sy + topIn, 32 - lIn - rIn, 32 - topIn, px + lIn, py + topIn, 32 - lIn - rIn, 32 - topIn);
        // Round off exposed top-left / top-right corners organically with ground restore + scalloped foliage clusters
        if (!tN && !tW) {
          box('#1c1719', px + 3, py + 2, 4, 2);
          box('#6b5259', px + 4, py + 3, 6, 3);
        }
        if (!tN && !tE) {
          box('#1c1719', px + 25, py + 2, 4, 2);
          box('#634b52', px + 22, py + 3, 6, 3);
        }
        if (!tN) {
          // Scalloped blossom crown ridge along north exposure
          box('#1c1719', px + lIn + 2, py + topIn - 1, 10, 2);
          box('#1c1719', px + 14, py + topIn - 2, 12 - rIn, 2);
          box('#856870', px + lIn + 3, py + topIn, 8, 2);
          box('#94777e', px + 15, py + topIn - 1, 10 - rIn, 2);
        }
        if (!tW) {
          box('#1c1719', px + 1, py + topIn + 3, 2, 10);
          box('#1c1719', px + 2, py + 17, 2, 12);
          box('#6c535a', px + 2, py + topIn + 4, 3, 8);
        }
        if (!tE) {
          box('#181416', px + 29, py + topIn + 3, 2, 10);
          box('#181416', px + 28, py + 17, 2, 12);
          box('#5a434a', px + 27, py + topIn + 4, 3, 8);
        }
      } else {
        paint.drawImage(canopy, sx, sy, 32, 32, px, py, 32, 32);
      }
      return;
    }

    // South-facing forest edge: draw underlying ground/water first
    const touchesWater = cellAt(x, y + 1) === MikoSwamp.SHALLOW || cellAt(x, y + 1) === MikoSwamp.DEEP;
    if (touchesWater && typeof HoloWater !== 'undefined') {
      const neighbors = {
        n: waterNeighborKind(x, y - 1), s: waterNeighborKind(x, y + 1),
        e: waterNeighborKind(x + 1, y), w: waterNeighborKind(x - 1, y),
        nw: waterNeighborKind(x - 1, y - 1), ne: waterNeighborKind(x + 1, y - 1),
        sw: waterNeighborKind(x - 1, y + 1), se: waterNeighborKind(x + 1, y + 1),
      };
      HoloWater.drawTile(paint, 'shallow', x, y, neighbors, px, py, { theme: 'swamp' });
    } else {
      drawMudTile(x, y);
    }

    // Use crisp rounded 16-bit weeping sakura tree silhouette on standalone, corner, or narrow peninsula tiles!
    if (!tW || !tE || !tN) {
      drawOrganicSakuraTree(px, py, h, touchesWater, tN, tW, tE);
      return;
    }

    // Continuous wide south forest wall (tN && tW && tE && !tS): gnarly trunks & drooping weeping canopy!
    const trunkX = 11 + (h % 5) - 2;
    box('rgba(12, 16, 14, 0.46)', px + 3, py + 24, 26, 6);
    box('#1c1714', px + trunkX - 1, py + 15, 11, 15);
    box('#382c24', px + trunkX, py + 16, 9, 13);
    box('#4b3c31', px + trunkX + 1, py + 17, 4, 11);
    box('#1c1714', px + trunkX - 4, py + 25, 5, 5);
    box('#382c24', px + trunkX - 3, py + 26, 4, 3);
    box('#1c1714', px + trunkX + 8, py + 25, 5, 5);
    box('#332820', px + trunkX + 8, py + 26, 4, 3);
    box('#3a4f36', px + trunkX + 1, py + 23, 5, 4);
    box('#4e6847', px + trunkX + 2, py + 24, 3, 2);
    if (touchesWater) {
      box('rgba(136, 174, 152, 0.36)', px + trunkX - 3, py + 30, 16, 1);
    }

    paint.drawImage(canopy, sx, sy, 32, 19, px, py, 32, 19);
    const dipL = 19 + (h & 3);
    const dipM = 20 + ((h >>> 2) & 3);
    const dipR = 19 + ((h >>> 4) & 3);
    box('#5b454b', px + 1, py + 17, 9, dipL - 16);
    box('#82656d', px + 2, py + 17, 6, dipL - 17);
    box('#6b5158', px + 11, py + 17, 10, dipM - 16);
    box('#967880', px + 13, py + 17, 6, dipM - 17);
    box('#574248', px + 22, py + 17, 9, dipR - 16);
    box('#7e626a', px + 23, py + 17, 6, dipR - 17);
    box('#191416', px + 1, py + dipL + 1, 9, 1);
    box('#191416', px + 11, py + dipM + 1, 10, 1);
    box('#191416', px + 22, py + dipR + 1, 9, 1);
  }

  // Unified 4-Way 6.3 Moss-Vined Weathered Shrine Wall Coping Cache (sliced directly from wall_shrine_vert_0..2!)
  const SHRINE_WALL_TOP = 6;
  const SHRINE_WALL_H = 26;
  let shrineWallPartsCache = null;

  function getShrineWallParts() {
    if (!swampForgeActive()) return null;
    if (shrineWallPartsCache) return shrineWallPartsCache;
    const wvs = [0, 1, 2].map(i => getSwampForge(`wall_shrine_vert_${i}`));
    if (!wvs[0]) return null;
    const edgeL = [], edgeR = [], edgeT = [], edgeB = [], roof = [];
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
      const rc = document.createElement('canvas'); rc.width = 32; rc.height = 32;
      const rctx = rc.getContext('2d'); rctx.imageSmoothingEnabled = false;
      const flipH = (k & 1) ? -1 : 1;
      const flipV = (k & 2) ? -1 : 1;
      rctx.save();
      rctx.translate(flipH < 0 ? 32 : 0, flipV < 0 ? 32 : 0);
      rctx.scale(flipH, flipV);
      const shiftY = (k * 11) % 32;
      rctx.drawImage(srcA, 6, 0, 20, 32, 0, shiftY, 20, 32);
      rctx.drawImage(srcA, 6, 0, 20, 32, 0, shiftY - 32, 20, 32);
      rctx.drawImage(srcB, 10, 0, 12, 32, 20, (shiftY + 13) % 32, 12, 32);
      rctx.drawImage(srcB, 10, 0, 12, 32, 20, ((shiftY + 13) % 32) - 32, 12, 32);
      rctx.restore();
      roof.push(rc);
    }
    shrineWallPartsCache = { edgeL, edgeR, edgeT, edgeB, roof };
    return shrineWallPartsCache;
  }

  function drawShrineCornerCap(cx, cy, isOuterTL, isOuterTR, isOuterBL, isOuterBR) {
    box('#161918', cx, cy, 4, 4);
    box('#7e3637', cx + 1, cy + 1, 2, 2);
    box('#a85958',
      cx + (isOuterTR || isOuterBR ? 2 : 1),
      cy + (isOuterBL || isOuterBR ? 2 : 1),
      1, 1);
  }

  // Ancient Moss-Vined Weathered Shrine Masonry Wall (6.3 seamless wall + Unified 4-Way Shrine Coping!)
  function drawShrineWallTile(x, y) {
    const px = x * tile, py = y * tile;
    const isWall = (nx, ny) => cellAt(nx, ny) === MikoSwamp.SHRINE_WALL;
    const wN = isWall(x, y - 1);
    const wS = isWall(x, y + 1);
    const wW = isWall(x - 1, y);
    const wE = isWall(x + 1, y);
    const h = hash2(x, y, 829);

    const wp = getShrineWallParts();
    if (wp) {
      const vidx = ((y % 3) + 3) % 3;
      const hidx = ((x % 3) + 3) % 3;
      const ridx = hash2(x, y, 863) % 6;

      if (wS) {
        paint.drawImage(wp.roof[ridx], px, py);
        if (!wN) paint.drawImage(wp.edgeT[hidx], px, py);
        if (!wW) paint.drawImage(wp.edgeL[vidx], px, py);
        if (!wE) paint.drawImage(wp.edgeR[vidx], px + 28, py);
        if (!wN && !wW) drawShrineCornerCap(px, py, true, false, false, false);
        if (!wN && !wE) drawShrineCornerCap(px + 28, py, false, true, false, false);
        if (wN && wW && !isWall(x - 1, y - 1)) drawShrineCornerCap(px, py, false, false, false, true);
        if (wN && wE && !isWall(x + 1, y - 1)) drawShrineCornerCap(px + 28, py, false, false, true, false);
        if (wS && wW && !isWall(x - 1, y + 1)) drawShrineCornerCap(px, py + 28, false, true, false, false);
        if (wS && wE && !isWall(x + 1, y + 1)) drawShrineCornerCap(px + 28, py + 28, true, false, false, false);
        return;
      }

      // South-facing moss-vined shrine wall: 6px mossy kawara parapet coping + 26px seamless 6.3 shrine masonry!
      paint.drawImage(wp.roof[ridx], 0, 0, 32, SHRINE_WALL_TOP, px, py, 32, SHRINE_WALL_TOP);
      if (!wN) paint.drawImage(wp.edgeT[hidx], px, py);
      if (!wW) paint.drawImage(wp.edgeL[vidx], 0, 0, 4, SHRINE_WALL_TOP, px, py, 4, SHRINE_WALL_TOP);
      if (!wE) paint.drawImage(wp.edgeR[vidx], 0, 0, 4, SHRINE_WALL_TOP, px + 28, py, 4, SHRINE_WALL_TOP);
      if (!wN && !wW) drawShrineCornerCap(px, py, true, false, false, false);
      if (!wN && !wE) drawShrineCornerCap(px + 28, py, false, true, false, false);
      if (wN && wW && !isWall(x - 1, y - 1)) drawShrineCornerCap(px, py, false, false, false, true);
      if (wN && wE && !isWall(x + 1, y - 1)) drawShrineCornerCap(px + 28, py, false, false, true, false);

      const faceImg = getSwampForge(`wall_shrine_${hidx}`) || getSwampForge('wall_shrine_0');
      if (faceImg) {
        paint.drawImage(faceImg, px, py + SHRINE_WALL_TOP);
      } else {
        box('#585a52', px, py + SHRINE_WALL_TOP, 32, SHRINE_WALL_H);
      }

      // Crisp 1px weathered end-post outline where shrine wall opens into passage or marsh
      if (!wW) box('#161918', px, py + SHRINE_WALL_TOP, 1, SHRINE_WALL_H);
      if (!wE) box('#161918', px + 31, py + SHRINE_WALL_TOP, 1, SHRINE_WALL_H);
      return;
    }

    if (wS) {
      // Dark mossy weathered shrine roof-cap / parapet top
      box('#232522', px, py, 32, 32);
      box('#3a3e38', px + 2, py + 2, 28, 28);
      box('#484d45', px + 3, py + 6, 26, 4);
      box('#2f332e', px + 3, py + 15, 26, 2);
      box('#484d45', px + 3, py + 22, 26, 4);
      if (h % 2 === 0) {
        box('#3d543a', px + 5 + (h % 14), py + 8, 7, 5);
        box('#526e4d', px + 6 + (h % 14), py + 9, 4, 2);
      }
      if (!wN) { box('#686d63', px, py, 32, 2); box('#7a3b37', px, py + 2, 32, 2); }
      if (!wW) { box('#62675d', px, py, 2, 32); box('#7a3b37', px + 2, py, 1, 32); }
      if (!wE) { box('#282b27', px + 30, py, 2, 32); box('#5e2d2a', px + 28, py, 2, 32); }
      return;
    }

    // South-facing weathered moss-vined shrine wall!
    // 1. Dark weathered roof tile eaves cap (y=0..7)
    box('#222421', px, py, 32, 32);
    box('#5b6057', px, py, 32, 2);
    box('#40443d', px, py + 2, 32, 5);
    box('#242723', px, py + 7, 32, 1);
    // 2. Faded damp vermilion-ochre temple frieze beam with dark timber pillars (y=8..14)
    box('#783734', px, py + 8, 32, 6);
    box('#8f4743', px, py + 8, 32, 2);
    box('#522422', px, py + 13, 32, 1);
    // Dark cedar timber wall posts
    box('#382920', px + 2, py + 8, 3, 7);
    box('#382920', px + 27, py + 8, 3, 7);
    // 3. Heavy cracked mossy shrine foundation stone blocks (y=15..31)
    box('#585a52', px, py + 15, 32, 17);
    box('#6a6c63', px + 1, py + 16, 14, 6);
    box('#63655d', px + 17, py + 16, 14, 6);
    box('#383a34', px, py + 22, 32, 2);
    box('#61635b', px + 1, py + 24, 9, 7);
    box('#6b6d64', px + 12, py + 24, 13, 7);
    box('#55574f', px + 27, py + 24, 4, 7);
    box('#383a34', px + 15, py + 15, 2, 7);
    box('#383a34', px + 10, py + 24, 2, 8);
    box('#383a34', px + 25, py + 24, 2, 8);
    // 4. Hanging swamp moss & creeping ivy vines draping over eaves & stones!
    const vineX = 4 + (h % 18);
    box('#374d34', px + vineX, py + 5, 5, 11);
    box('#4f6b49', px + vineX + 1, py + 6, 3, 7);
    box('#374d34', px + vineX + 2, py + 16, 2, 6);
    if (h % 3 !== 0) {
      const vx2 = (vineX + 13) % 24 + 2;
      box('#3a5237', px + vx2, py + 22, 6, 7);
      box('#506d4a', px + vx2 + 1, py + 23, 3, 3);
    }
  }

  function drawGroundedShadow(cx, bottomY, imgW, segs, surface = 'mud') {
    const left = Math.round(cx - imgW / 2);
    const outer = surface === 'water'
      ? 'rgba(6, 18, 16, 0.36)'
      : 'rgba(14, 16, 12, 0.38)';
    const inner = surface === 'water'
      ? 'rgba(4, 12, 10, 0.56)'
      : 'rgba(8, 10, 8, 0.64)';
    for (const [x0, x1] of segs) {
      const fw = Math.max(4, x1 - x0 + 1);
      box(outer, left + x0 - 2, bottomY - 3, fw + 4, 6);
      box(inner, left + x0 - 1, bottomY - 2, fw + 2, 4);
    }
  }

  // Exact pixel-measured foot segments from install_all31.py (17 pure-1x 6.3 props + 50px SD Sakura Miko!)
  const FORGE_SPECS = {
    miko_statue:    { key: 'swamp_miko_statue',    foot: [[3, 31]], by: 30, spanW: 1 },
    torii_gate:     { key: 'swamp_torii_gate',     foot: [[8, 25], [60, 77]], by: 30, spanW: 3, waterRipple: true },
    rune_shrine:    { key: 'swamp_rune_shrine',    foot: [[0, 66]], by: 30, spanW: 1, runeAura: true },
    sakura_gnarled: { key: 'swamp_sakura_gnarled', foot: [[2, 69]], by: 30, spanW: 2, waterRipple: true },
    '35p_statue':   { key: 'swamp_35p_statue',     foot: [[1, 29]], by: 30, spanW: 1 },
    bell_stand:     { key: 'swamp_bell_stand',     foot: [[2, 14], [18, 22], [26, 38]], by: 30, spanW: 1 },
    ema_board:      { key: 'swamp_ema_board',      foot: [[4, 9], [46, 51]], by: 30, spanW: 2 },
    omikuji_box:    { key: 'swamp_omikuji_box',    foot: [[2, 9], [43, 50]], by: 30, spanW: 1 },
    chozuya:        { key: 'swamp_chozuya',        foot: [[1, 59]], by: 30, spanW: 2 },
    stone_lantern:  { key: 'swamp_stone_lantern',  foot: [[1, 26]], by: 30, spanW: 1, glow: 'rgba(248, 206, 126, 0.34)', glowY: -28, glowR: 30 },
    broken_lantern: { key: 'swamp_broken_lantern', foot: [[2, 32]], by: 30, spanW: 1 },
    offertory_box:  { key: 'swamp_offertory_box',  foot: [[1, 11], [50, 59]], by: 30, spanW: 2 },
    komainu:        { key: 'swamp_komainu',        foot: [[1, 30]], by: 30, spanW: 1 },
    sunken_boat:    { key: 'swamp_sunken_boat',    foot: [[1, 63]], by: 29, spanW: 2, waterRipple: true, glow: 'rgba(244, 188, 114, 0.24)', glowY: -15, glowR: 22 },
    reeds_lotus:    { key: 'swamp_reeds_lotus',    foot: [[0, 35]], by: 29, spanW: 1, waterRipple: true },
    mossy_stump:    { key: 'swamp_mossy_stump',    foot: [[0, 48]], by: 30, spanW: 1 },
    shrine_banner:  { key: 'swamp_shrine_banner',  foot: [[0, 8], [15, 15]], by: 30, spanW: 1 },
  };

  function drawCodeFallbackProp(p) {
    const x = p.x * tile, y = p.y * tile;
    const sw = (p.spanW || 1) * tile;
    if (p.kind === 'torii_gate') {
      box('#7c3430', x + 12, y - 24, 10, 54);
      box('#7c3430', x + sw - 22, y - 24, 10, 54);
      box('#8c3e38', x + 4, y - 26, sw - 8, 9);
      box('#4c5c44', x + 6, y - 28, sw - 12, 3);
      return;
    }
    if (p.kind === 'rune_shrine') {
      const cx = x + 16, cy = y + 12;
      if (typeof HoloPixelLight !== 'undefined') {
        HoloPixelLight.drawGlow(paint, cx, cy, 40, 40, ['rgba(148, 224, 186, 0.45)']);
      } else {
        const g = paint.createRadialGradient(cx, cy, 4, cx, cy, 40);
        g.addColorStop(0, 'rgba(148, 224, 186, 0.45)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        paint.fillStyle = g;
        paint.beginPath(); paint.arc(cx, cy, 40, 0, Math.PI * 2); paint.fill();
      }
      box('#6e7068', cx - 16, y + 6, 32, 20);
      box('#88d8b0', cx - 6, y - 6, 12, 12);
      return;
    }
    if (p.kind === 'sakura_gnarled') {
      box('#3a2e26', x + 26, y - 8, 10, 38);
      box('#886a70', x + 8, y - 26, 48, 22);
      return;
    }
    if (p.kind === 'reeds_lotus') {
      box('#446042', x + 8, y + 6, 16, 20);
      box('#a8848a', x + 12, y + 12, 6, 5);
      return;
    }
    box('#6a6c64', x + 6, y + 8, Math.min(sw - 12, 24), 20);
    box('#8c403c', x + 8, y + 10, Math.min(sw - 16, 16), 4);
  }

  function drawProp(p, useComputedLight = false) {
    if (!swampForgeActive()) {
      drawCodeFallbackProp(p);
      return;
    }
    const spec = FORGE_SPECS[p.kind];
    if (!spec) {
      drawCodeFallbackProp(p);
      return;
    }
    const im = getSwampForge(spec.key);
    if (!im) {
      drawCodeFallbackProp(p);
      return;
    }
    const spanW = p.spanW || spec.spanW || 1;
    const cx = p.x * tile + (spanW * tile) / 2;
    const by = p.y * tile + spec.by;
    const cHere = cellAt(p.x, p.y);
    const inWater = cHere === MikoSwamp.SHALLOW || cHere === MikoSwamp.DEEP;

    if (spec.waterRipple && inWater) {
      paint.save();
      paint.strokeStyle = 'rgba(142, 182, 160, 0.36)';
      paint.lineWidth = 1;
      paint.beginPath();
      paint.ellipse(cx, by - 1, Math.round(im.naturalWidth * 0.44), 5, 0, 0, Math.PI * 2);
      paint.stroke();
      paint.restore();
    }

    // 3F Submerged Shrine Rune Pedestal misty pale-jade & muted sakura-gold aura (fallback when computed light is off)
    if (spec.runeAura && !useComputedLight) {
      if (typeof HoloPixelLight !== 'undefined') {
        HoloPixelLight.drawGlow(paint, cx, by - 36, 68, 68, [
          'rgba(166, 232, 198, 0.46)',
          'rgba(124, 184, 158, 0.24)',
          'rgba(196, 154, 162, 0.12)',
        ]);
      } else {
        const aura = paint.createRadialGradient(cx, by - 36, 4, cx, by - 36, 68);
        aura.addColorStop(0, 'rgba(166, 232, 198, 0.46)');
        aura.addColorStop(0.38, 'rgba(124, 184, 158, 0.24)');
        aura.addColorStop(0.72, 'rgba(196, 154, 162, 0.12)');
        aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
        paint.fillStyle = aura;
        paint.beginPath();
        paint.arc(cx, by - 36, 68, 0, Math.PI * 2);
        paint.fill();
      }
    }

    const footSegs = spec.foot || [[3, Math.max(4, im.naturalWidth - 4)]];
    drawGroundedShadow(cx, by, im.naturalWidth, footSegs, inWater ? 'water' : 'mud');
    drawSwampForgeGrounded(paint, spec.key, cx, by);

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

    // 1. Base swamp terrain (HoloWater swamp deep/shallow + mossy mud/stone/bridges + shrine walls + tree ground)
    for (let y = 0; y < map.h; y++) {
      for (let x = 0; x < map.w; x++) {
        const c = map.cells[y * map.w + x];
        const px = x * tile, py = y * tile;
        if (c === MikoSwamp.DEEP || c === MikoSwamp.SHALLOW) {
          const neighbors = {
            n: waterNeighborKind(x, y - 1), s: waterNeighborKind(x, y + 1),
            e: waterNeighborKind(x + 1, y), w: waterNeighborKind(x - 1, y),
            nw: waterNeighborKind(x - 1, y - 1), ne: waterNeighborKind(x + 1, y - 1),
            sw: waterNeighborKind(x - 1, y + 1), se: waterNeighborKind(x + 1, y + 1),
          };
          if (typeof HoloWater !== 'undefined') {
            HoloWater.drawTile(paint, c === MikoSwamp.SHALLOW ? 'shallow' : 'deep', x, y, neighbors, px, py, { theme: 'swamp' });
          } else {
            box(c === MikoSwamp.SHALLOW ? '#2d5246' : '#10221f', px, py, 32, 32);
          }
          // Drifting faded dusty-rose sakura petals on calm shallow marsh water
          if (c === MikoSwamp.SHALLOW) {
            const h = hash2(x, y, 619);
            if (h % 4 === 0) {
              const ox = 5 + ((h >>> 4) % 20), oy = 5 + ((h >>> 9) % 20);
              box('#9e7d84', px + ox, py + oy, 2, 1);
              box('#ba9ba1', px + ox, py + oy, 1, 1);
              if (h % 8 === 0) {
                const ox2 = 4 + ((h >>> 13) % 22), oy2 = 4 + ((h >>> 17) % 22);
                box('#a8878e', px + ox2, py + oy2, 2, 1);
              }
            }
          }
        } else if (c === MikoSwamp.MUD) {
          drawMudTile(x, y);
        } else if (c === MikoSwamp.STONE) {
          drawStoneTile(x, y);
        } else if (c === MikoSwamp.BRIDGE) {
          drawBridgeTile(x, y);
        } else if (c === MikoSwamp.TREE) {
          drawTreeGround(x, y);
        } else if (c === MikoSwamp.SHRINE_WALL) {
          drawShrineWallTile(x, y);
        }
      }
    }

    // 1b. Pure-1x murky weeping sakura forest canopy pass (top-to-bottom row overlap like DCSS mangrove!)
    for (let y = 0; y < map.h; y++) {
      for (let x = 0; x < map.w; x++) {
        if (map.cells[y * map.w + x] === MikoSwamp.TREE) {
          drawTreeCanopy(x, y);
        }
      }
    }

    // 2. Stairs (upstairs on all floors; downstairs on 1-2F)
    paint.drawImage(stairs[0], map.upstairs.x * tile, map.upstairs.y * tile);
    if (level < 3) {
      paint.drawImage(stairs[1], map.exit.x * tile, map.exit.y * tile);
    }

    // 3. Y-sorted pure-1x 6.3 landmarks & shrine marsh props
    const useComputedLight = typeof HoloPixelLight !== 'undefined'
      && typeof HoloPixelLight.applyComputedLightMap === 'function';
    const sorted = map.props.slice().sort((a, b) => a.y - b.y || a.x - b.x);
    for (const p of sorted) drawProp(p, useComputedLight);

    // 4. PixelCore 2D Computed Misty Twilight Shrine-Marsh Lighting!
    if (useComputedLight) {
      const w = map.w, h = map.h;
      const tileMask = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const c = map.cells[y * w + x];
          if (c !== MikoSwamp.SHRINE_WALL) {
            tileMask[y * w + x] = 2;
          } else {
            const sWall = cellAt(x, y + 1) === MikoSwamp.SHRINE_WALL;
            tileMask[y * w + x] = sWall ? 0 : 1;
          }
        }
      }

      const points = [];
      const additiveGlows = [];

      // Subtle misty shrine-lamp marker on stairs
      points.push({
        x: (map.upstairs.x + 0.5) * tile,
        y: (map.upstairs.y + 0.5) * tile,
        rx: 78, ry: 64, color: [232, 224, 186], intensity: 0.30, soft: true,
      });
      if (level < 3) {
        points.push({
          x: (map.exit.x + 0.5) * tile,
          y: (map.exit.y + 0.5) * tile,
          rx: 82, ry: 68, color: [176, 226, 200], intensity: 0.34, soft: true,
        });
      }

      for (const p of sorted) {
        const spec = FORGE_SPECS[p.kind];
        const spanW = p.spanW || (spec && spec.spanW) || 1;
        const cx = p.x * tile + (spanW * tile) / 2;
        const by = p.y * tile + (spec ? spec.by : 30);

        if (p.kind === 'rune_shrine') {
          points.push({ x: cx, y: by - 26, rx: 162, ry: 138, color: [104, 232, 188], intensity: 0.76, soft: true });
          points.push({ x: cx, y: by - 16, rx: 106, ry: 88, color: [242, 184, 198], intensity: 0.42, soft: true });
          additiveGlows.push([cx, by - 36, 40, 36, ['rgba(202,255,232,0.34)', 'rgba(112,226,184,0.16)', 'rgba(232,174,188,0.08)']]);
        } else if (p.kind === 'miko_statue') {
          points.push({ x: cx, y: by - 22, rx: 86, ry: 72, color: [252, 208, 186], intensity: 0.44, soft: true });
        } else if (p.kind === '35p_statue') {
          points.push({ x: cx, y: by - 16, rx: 64, ry: 54, color: [244, 218, 178], intensity: 0.28, soft: true });
        } else if (p.kind === 'stone_lantern') {
          points.push({ x: cx, y: by - 26, rx: 98, ry: 84, color: [255, 206, 120], intensity: 0.56, soft: true });
          additiveGlows.push([cx, by - 28, 22, 20, ['rgba(255,232,158,0.32)', 'rgba(255,192,98,0.12)']]);
        } else if (p.kind === 'sunken_boat') {
          points.push({ x: cx + 22, y: by - 14, rx: 78, ry: 64, color: [255, 186, 116], intensity: 0.40, soft: true });
          additiveGlows.push([cx + 22, by - 16, 16, 14, ['rgba(255,214,136,0.28)', 'rgba(244,162,92,0.10)']]);
        } else if (p.kind === 'torii_gate') {
          points.push({ x: cx, y: by - 24, rx: 94, ry: 76, color: [216, 224, 214], intensity: 0.22, soft: true });
        }
      }

      const ambient = level === 1
        ? [0.79, 0.84, 0.82]
        : level === 2
          ? [0.74, 0.80, 0.80]
          : [0.69, 0.76, 0.78];

      HoloPixelLight.applyComputedLightMap(paint, {
        bounds: { x: 0, y: 0, w: w * tile, h: h * tile },
        ambient,
        tileMask,
        tileCols: w,
        tileRows: h,
        tileSize: tile,
        wallLightGain: 0.76,
        bayerSteps: 5,
        landBloom: 0.14,
        maxAdd: 0.84,
        points,
      });

      for (const [gx, gy, grx, gry, stops] of additiveGlows) {
        HoloPixelLight.drawGlow(paint, gx, gy, grx, gry, stops, { blend: 'lighter' });
      }
    }

    // 5. Ultra-subtle atmospheric swamp mist drifts (DCSS swamp.des fog_machine ambiance)
    for (const m of (map.mistPockets || [])) {
      const mx = (m.x + 0.5) * tile;
      const my = (m.y + 0.5) * tile;
      const mr = m.r * tile;
      if (typeof HoloPixelLight !== 'undefined') {
        HoloPixelLight.drawMist(paint, mx, my, mr, mr, [
          'rgba(186, 204, 196, 0.11)',
          'rgba(174, 192, 186, 0.05)',
        ]);
      } else {
        const grad = paint.createRadialGradient(mx, my, mr * 0.1, mx, my, mr);
        grad.addColorStop(0, 'rgba(186, 204, 196, 0.11)');
        grad.addColorStop(0.55, 'rgba(174, 192, 186, 0.05)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        paint.fillStyle = grad;
        paint.beginPath();
        paint.arc(mx, my, mr, 0, Math.PI * 2);
        paint.fill();
      }
    }

    window.SWAMP_FULL_CANVAS = layer;
    window.SWAMP_CURRENT_MAP = map;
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
  const sanctuaryBtn = document.querySelector('#sanctuary');
  const statusEl = document.querySelector('#status');

  function updateStatus() {
    for (const btn of document.querySelectorAll('[data-floor]')) {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.floor) === level));
    }
    sanctuaryBtn.hidden = level !== 3;
    const forgeCnt = Object.keys(window.SWAMP_FORGE_LOADED_MAP || {}).length;
    const modeTag = window.SWAMP_FORGE_ENABLED === false
      ? '코드 폴백'
      : `Astra 6.3 순정 1× ${forgeCnt}/${(window.SWAMP_FORGE_NAMES || []).length}종`;
    const sub = level === 3 && map.sanctuary
      ? `3층 ${map.sanctuary.label} · 룬 초안 (Swamp:$)`
      : [
          '1층 안개 낀 수몰 참배길 (Swamp:1–2)',
          '2층 잠긴 벚꽃 연못 숲 (Swamp:3)',
          '3층 수몰 본전 성역 · 룬 초안 (Swamp:$)',
        ][level - 1];
    const v = map.validation;
    statusEl.textContent =
      `수몰 신사 (돌죽 0.34.1 늪지대 / Swamp 높이맵 대응) · ${sub} · 늪땅 ${v.mudCount + v.stoneCount} · 얕은물 ${v.shallowCount} · 깊은연못 ${v.deepCount} · 탁한 벚나무숲 ${v.treeCount} · 소품 ${v.propsCount}개 · ${modeTag}`;
  }

  function generate() {
    seedInput.value = seedInput.value.trim() || 'miko-01';
    map = MikoSwamp.generate(seedInput.value, level);
    render();
    show(null);
    updateStatus();
  }

  async function init() {
    await Promise.all([
      ...stairs.map(im => im.decode()),
      typeof loadSwampForgeSprites === 'function' ? loadSwampForgeSprites() : Promise.resolve({}),
    ]);
    const q = new URLSearchParams(location.search);
    if (q.get('seed')) seedInput.value = q.get('seed').slice(0, seedInput.maxLength);
    if (q.get('floor')) level = Math.max(1, Math.min(3, Number(q.get('floor')) || 1));

    window.SWAMP_PREVIEW_API = {
      renderFloor(targetSeed, targetLevel) {
        const prevMap = map, prevLevel = level;
        level = Math.max(1, Math.min(3, Number(targetLevel) || 1));
        map = MikoSwamp.generate(targetSeed, level);
        render();
        const snap = document.createElement('canvas');
        snap.width = layer.width;
        snap.height = layer.height;
        snap.getContext('2d').drawImage(layer, 0, 0);
        const built = map;
        map = prevMap; level = prevLevel;
        return { source: snap, map: built };
      },
    };

    generate();
    if (q.get('view') === 'sanctuary' && level === 3 && map.sanctuary) show({ x: map.sanctuary.cx, y: map.sanctuary.cy });

    document.querySelector('form').onsubmit = e => { e.preventDefault(); generate(); };
    document.querySelector('#random').onclick = () => {
      seedInput.value = 'miko-' + Math.floor(Math.random() * 1e9);
      generate();
    };
    for (const btn of document.querySelectorAll('[data-floor]')) {
      btn.onclick = () => { level = Number(btn.dataset.floor); generate(); };
    }
    document.querySelector('#overview').onclick = () => show(null);
    sanctuaryBtn.onclick = () => { if (map.sanctuary) show({ x: map.sanctuary.cx, y: map.sanctuary.cy }); };
    view.onclick = e => {
      if (view.dataset.zoom === 'detail') { show(null); return; }
      const b = view.getBoundingClientRect();
      show({
        x: Math.floor((e.clientX - b.left) * map.w / b.width),
        y: Math.floor((e.clientY - b.top) * map.h / b.height),
      });
    };

    window.SWAMP_PREVIEW_READY = true;
  }

  init().catch(e => {
    statusEl.textContent = '수몰 신사 지도 생성 실패 · ' + e.message;
    console.error(e);
  });
})();
