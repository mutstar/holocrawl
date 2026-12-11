// Pekoland Underground Fortress 1-3F Renderer (Usada Pekora · DCSS 0.34.1 Snake Pit equivalent)
// Matte 64x64 sandstone & royal slate-brass paving, 16-bit molten lava, stratified sandstone rock walls (x),
// Pekoland royal-blue/gold dressed fortress walls (c), north/west 6px wall AO, pure-1x Astra sprites,
// integer 2x detail zoom, zero artificial zone boxes, and full ?art=code fallback.
(() => {
  const tile = 32;
  const view = document.querySelector('canvas');
  const screen = view.getContext('2d');
  const layer = document.createElement('canvas');
  const paint = layer.getContext('2d');

  let level = 1;
  let map = null;
  let crop = { x: 0, y: 0, scale: 1 };

  const stairs = ['stone_stairs_up.png', 'stone_stairs_down.png'].map(name => {
    const im = new Image();
    im.src = `../../engine/upstream/crawl-ref/source/rltiles/dngn/gateways/${name}`;
    return im;
  });

  function box(color, x, y, w, h) {
    paint.fillStyle = color;
    paint.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function hash2(x, y, salt = 0) {
    let h = Math.imul(x + 374761393, 668265263) ^ Math.imul(y + 1274126177, 2246822519) ^ Math.imul(salt + 1, 3266489917);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }

  function cellAt(x, y) {
    if (x < 0 || y < 0 || x >= map.w || y >= map.h) return PekoSnake.ROCK;
    return map.cells[y * map.w + x];
  }

  // Smooth periodic 2D value noise for seamless 128x128 sandstone & molten lava textures
  function periodicNoise(px, py, period, salt) {
    const gx = (px / period) * 8;
    const gy = (py / period) * 8;
    const ix = Math.floor(gx), iy = Math.floor(gy);
    const fx = gx - ix, fy = gy - iy;
    const u = fx * fx * (3 - 2 * fx);
    const v = fy * fy * (3 - 2 * fy);
    const h = (cx, cy) => (hash2(((cx % 8) + 8) % 8, ((cy % 8) + 8) % 8, salt) & 1023) / 1023;
    const a = h(ix, iy), b = h(ix + 1, iy), c = h(ix, iy + 1), d = h(ix + 1, iy + 1);
    return (a + (b - a) * u) + ((c + (d - c) * u) - (a + (b - a) * u)) * v;
  }

  // Pre-rendered matte 64x64 subterranean sandstone cavern flagstones (zero harsh gridlines!)
  function buildSandstoneAtlas() {
    const cv = document.createElement('canvas');
    cv.width = 128; cv.height = 128;
    const g = cv.getContext('2d');
    g.fillStyle = '#4b4338';
    g.fillRect(0, 0, 128, 128);

    // Organic low-contrast sandstone blocks (staggered 32x16 / 32x32 matte slabs)
    const tones = ['#4e463a', '#484035', '#52493d', '#453e33', '#4f473c'];
    for (let r = 0; r < 8; r++) {
      const y0 = r * 16;
      const off = (r & 1) ? 16 : 0;
      for (let c = -1; c < 5; c++) {
        const x0 = c * 32 + off;
        const h = hash2(c + 10, r + 10, 41);
        g.fillStyle = tones[h % tones.length];
        g.fillRect(x0 + 1, y0 + 1, 30, 14);
        // Very subtle recessed matte mortar seam (low contrast!)
        g.fillStyle = '#3b342b';
        g.fillRect(x0, y0, 32, 1);
        g.fillRect(x0, y0, 1, 16);
        // Tiny warm sunlit sandstone bevel
        g.fillStyle = '#584f42';
        g.fillRect(x0 + 2, y0 + 1, 28, 1);
      }
    }
    // Fine matte mineral grain & subtle dust mottling
    for (let y = 0; y < 128; y += 2) {
      for (let x = 0; x < 128; x += 2) {
        const n = periodicNoise(x, y, 64, 17);
        if (n > 0.68) {
          g.fillStyle = 'rgba(116, 98, 72, 0.14)';
          g.fillRect(x, y, 2, 2);
        } else if (n < 0.30) {
          g.fillStyle = 'rgba(34, 28, 22, 0.16)';
          g.fillRect(x, y, 2, 2);
        }
      }
    }
    return cv;
  }

  // Pre-rendered matte 64x64 Dressed Warm Sandstone-Travertine Fortress Floor (harmonizes seamlessly with cavern sandstone!)
  function buildVaultFloorAtlas() {
    const cv = document.createElement('canvas');
    cv.width = 128; cv.height = 128;
    const g = cv.getContext('2d');
    g.fillStyle = '#534a3d';
    g.fillRect(0, 0, 128, 128);

    const tones = ['#574e40', '#51483b', '#5a5143', '#4e4539'];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x0 = c * 32, y0 = r * 32;
        const h = hash2(c, r, 97);
        g.fillStyle = tones[h % tones.length];
        g.fillRect(x0 + 1, y0 + 1, 30, 30);
        // Smooth dressed sandstone mortar & subtle sunlit bevel (matches cavern floor hue!)
        g.fillStyle = '#3d352a';
        g.fillRect(x0, y0, 32, 1);
        g.fillRect(x0, y0, 1, 32);
        g.fillStyle = '#64594a';
        g.fillRect(x0 + 2, y0 + 1, 28, 1);
        // Subtle inlaid antique-brass diamond pin on alternating dressed slabs
        if ((r + c) % 2 === 0) {
          g.fillStyle = '#8b744a';
          g.fillRect(x0 + 15, y0 + 15, 2, 2);
        }
      }
    }
    return cv;
  }

  // Pre-rendered 128x128 seamless molten subterranean lava magma texture
  function buildLavaAtlas() {
    const cv = document.createElement('canvas');
    cv.width = 128; cv.height = 128;
    const g = cv.getContext('2d');
    for (let y = 0; y < 128; y += 2) {
      for (let x = 0; x < 128; x += 2) {
        const n1 = periodicNoise(x, y, 64, 301);
        const n2 = periodicNoise(x + 19, y + 31, 32, 419);
        const v = n1 * 0.65 + n2 * 0.35;
        let col = '#8c2411';
        if (v > 0.72) col = '#f6bc42';
        else if (v > 0.60) col = '#e6781c';
        else if (v > 0.46) col = '#c24016';
        else if (v < 0.28) col = '#4a1710';
        g.fillStyle = col;
        g.fillRect(x, y, 2, 2);
      }
    }
    return cv;
  }

  const sandstoneAtlas = buildSandstoneAtlas();
  const vaultFloorAtlas = buildVaultFloorAtlas();
  const lavaAtlas = buildLavaAtlas();

  function drawWallAO(x, y) {
    const px = x * tile, py = y * tile;
    const wallN = PekoSnake.isWall(cellAt(x, y - 1));
    const wallW = PekoSnake.isWall(cellAt(x - 1, y));
    const wallNW = PekoSnake.isWall(cellAt(x - 1, y - 1));
    if (wallN) {
      box('rgba(10, 8, 6, 0.38)', px, py, 32, 3);
      box('rgba(10, 8, 6, 0.18)', px, py + 3, 32, 3);
    }
    if (wallW) {
      box('rgba(10, 8, 6, 0.30)', px, py, 3, 32);
      box('rgba(10, 8, 6, 0.14)', px + 3, py, 3, 32);
    }
    if (wallNW && !wallN && !wallW) {
      box('rgba(10, 8, 6, 0.24)', px, py, 4, 4);
    }
  }

  function drawLavaShoreGlow(x, y) {
    const px = x * tile, py = y * tile;
    const lN = cellAt(x, y - 1) === PekoSnake.LAVA;
    const lS = cellAt(x, y + 1) === PekoSnake.LAVA;
    const lW = cellAt(x - 1, y) === PekoSnake.LAVA;
    const lE = cellAt(x + 1, y) === PekoSnake.LAVA;
    if (lN) box('rgba(236, 118, 32, 0.16)', px, py, 32, 5);
    if (lS) box('rgba(236, 118, 32, 0.16)', px, py + 27, 32, 5);
    if (lW) box('rgba(236, 118, 32, 0.16)', px, py, 5, 32);
    if (lE) box('rgba(236, 118, 32, 0.16)', px + 27, py, 5, 32);
  }

  function drawFloorTile(x, y) {
    const px = x * tile, py = y * tile;
    const sx = (x * tile) & 127, sy = (y * tile) & 127;
    paint.drawImage(sandstoneAtlas, sx, sy, 32, 32, px, py, 32, 32);
    // Occasional tiny worn stone crack or scattered sandstone dust speck
    const h = hash2(x, y, 211);
    if (h % 9 === 0) {
      const cx = 6 + ((h >>> 4) % 18), cy = 6 + ((h >>> 9) % 18);
      box('#352f27', px + cx, py + cy, 4, 1);
      box('#352f27', px + cx + 3, py + cy + 1, 3, 1);
    }
    drawWallAO(x, y);
    drawLavaShoreGlow(x, y);
  }

  function drawVaultFloorTile(x, y) {
    const px = x * tile, py = y * tile;
    const sx = (x * tile) & 127, sy = (y * tile) & 127;
    paint.drawImage(vaultFloorAtlas, sx, sy, 32, 32, px, py, 32, 32);
    drawWallAO(x, y);
    drawLavaShoreGlow(x, y);
  }

  function drawCarpetTile(x, y) {
    drawVaultFloorTile(x, y);
    const px = x * tile, py = y * tile;
    const cN = cellAt(x, y - 1) === PekoSnake.CARPET;
    const cS = cellAt(x, y + 1) === PekoSnake.CARPET;
    const cW = cellAt(x - 1, y) === PekoSnake.CARPET;
    const cE = cellAt(x + 1, y) === PekoSnake.CARPET;

    const x0 = cW ? 0 : 4;
    const x1 = cE ? 32 : 28;
    const y0 = cN ? 0 : 4;
    const y1 = cS ? 32 : 28;
    // Woven Pekoland royal sky-blue carpet with antique-gold & carrot-orange border
    box('#1c3056', px + x0, py + y0, x1 - x0, y1 - y0);
    box('#2b4b84', px + x0 + (cW ? 0 : 1), py + y0 + (cN ? 0 : 1), (x1 - x0) - (cW ? 0 : 1) - (cE ? 0 : 1), (y1 - y0) - (cN ? 0 : 1) - (cS ? 0 : 1));
    // Gold woven inner border
    if (!cW) { box('#c69b4a', px + x0 + 2, py + y0 + (cN ? 0 : 2), 2, (y1 - y0) - (cN ? 0 : 2) - (cS ? 0 : 2)); }
    if (!cE) { box('#c69b4a', px + x1 - 4, py + y0 + (cN ? 0 : 2), 2, (y1 - y0) - (cN ? 0 : 2) - (cS ? 0 : 2)); }
    if (!cN) { box('#c69b4a', px + x0 + (cW ? 0 : 2), py + y0 + 2, (x1 - x0) - (cW ? 0 : 2) - (cE ? 0 : 2), 2); }
    if (!cS) { box('#c69b4a', px + x0 + (cW ? 0 : 2), py + y1 - 4, (x1 - x0) - (cW ? 0 : 2) - (cE ? 0 : 2), 2); }
    // Subtle woven diamond center motif
    box('#385da0', px + 14, py + 14, 4, 4);
    box('#d68438', px + 15, py + 15, 2, 2);
    drawWallAO(x, y);
  }

  function drawLavaTile(x, y) {
    const px = x * tile, py = y * tile;
    const sx = (x * tile) & 127, sy = (y * tile) & 127;
    paint.drawImage(lavaAtlas, sx, sy, 32, 32, px, py, 32, 32);
    // Cooled dark basalt shoreline rim wherever lava meets non-lava!
    const lN = cellAt(x, y - 1) === PekoSnake.LAVA;
    const lS = cellAt(x, y + 1) === PekoSnake.LAVA;
    const lW = cellAt(x - 1, y) === PekoSnake.LAVA;
    const lE = cellAt(x + 1, y) === PekoSnake.LAVA;
    if (!lN) { box('#241510', px, py, 32, 3); box('#5c1d10', px, py + 3, 32, 2); }
    if (!lS) { box('#241510', px, py + 29, 32, 3); box('#5c1d10', px, py + 27, 32, 2); }
    if (!lW) { box('#241510', px, py, 3, 32); box('#5c1d10', px + 3, py, 2, 32); }
    if (!lE) { box('#241510', px + 29, py, 3, 32); box('#5c1d10', px + 27, py, 2, 32); }
    // Occasional glowing magma bubble highlight
    const h = hash2(x, y, 733);
    if (h % 3 === 0) {
      const bx = 8 + ((h >>> 3) % 14), by = 8 + ((h >>> 8) % 14);
      box('#f8b63a', px + bx, py + by, 4, 3);
      box('#fff0a8', px + bx + 1, py + by + 1, 2, 1);
    }
  }

  // Natural Stratified Ochre-Sandstone Subterranean Cavern Rock Wall (x)
  function drawRockWallTile(x, y) {
    const px = x * tile, py = y * tile;
    const wN = PekoSnake.isWall(cellAt(x, y - 1));
    const wS = PekoSnake.isWall(cellAt(x, y + 1));
    const wW = PekoSnake.isWall(cellAt(x - 1, y));
    const wE = PekoSnake.isWall(cellAt(x + 1, y));
    const h = hash2(x, y, 509);

    if (wS) {
      // Seamless deep subterranean bedrock void/earth (ZERO repetitive 32x32 waffle borders!)
      const wNW = PekoSnake.isWall(cellAt(x - 1, y - 1));
      const wNE = PekoSnake.isWall(cellAt(x + 1, y - 1));
      const wSW = PekoSnake.isWall(cellAt(x - 1, y + 1));
      const wSE = PekoSnake.isWall(cellAt(x + 1, y + 1));
      const allSurrounded = wN && wW && wE && wNW && wNE && wSW && wSE;

      if (allSurrounded) {
        // Pure deep matte subterranean earth/rock mass with subtle organic strata flecks
        box('#18130f', px, py, 32, 32);
        if (h % 3 === 0) {
          box('#1f1914', px + (h % 18), py + ((h >>> 5) % 22), 10 + (h % 6), 4);
        }
        if (h % 5 === 0) {
          box('#130f0c', px + ((h >>> 8) % 20), py + ((h >>> 12) % 20), 8, 3);
        }
        return;
      }

      // Edge-adjacent subterranean rock cliff top cap (cleanly frames carved corridors & caverns!)
      box('#211b15', px, py, 32, 32);
      if (h % 2 === 0) {
        box('#2a221a', px + 4 + (h % 8), py + 6 + ((h >>> 4) % 10), 14, 8);
      }
      if (!wN) { box('#755f45', px, py, 32, 2); box('#544330', px, py + 2, 32, 3); box('#2d241b', px, py + 5, 32, 2); }
      if (!wW) { box('#64513b', px, py, 2, 32); box('#433526', px + 2, py, 2, 32); }
      if (!wE) { box('#130f0b', px + 30, py, 2, 32); box('#2f251c', px + 28, py, 2, 32); }
      return;
    }

    // Exposed south-facing carved ochre-sandstone cavern cliff wall
    box('#1d1712', px, py, 32, 32);
    // Top beveled sandstone rim (y=0..6)
    box('#8c7454', px, py, 32, 2);
    box('#6b563c', px, py + 2, 32, 4);
    box('#2b2219', px, py + 6, 32, 1);
    // Stratified ochre-sandstone masonry courses (y=7..31)
    box('#614d35', px, py + 7, 32, 25);
    // Upper stone course
    box('#7d6547', px + 1, py + 8, 13, 6);
    box('#735c40', px + 16, py + 8, 15, 6);
    box('#917755', px + 2, py + 8, 11, 2);
    box('#876e4e', px + 17, py + 8, 13, 2);
    box('#382b1e', px, py + 14, 32, 2);
    // Middle rock strata
    box('#755d41', px + 1, py + 16, 8, 6);
    box('#82694a', px + 11, py + 16, 13, 6);
    box('#6b543a', px + 26, py + 16, 5, 6);
    box('#35291c', px, py + 22, 32, 2);
    // Lower darker bedrock base
    box('#5b4730', px + 1, py + 24, 15, 7);
    box('#665037', px + 18, py + 24, 13, 7);
    box('#281f15', px + 14, py + 7, 2, 7);
    box('#281f15', px + 9, py + 16, 2, 6);
    box('#281f15', px + 24, py + 16, 2, 6);
    box('#281f15', px + 16, py + 24, 2, 8);
    // Occasional subtle warm sandstone fissure or gold-ore glint
    if (h % 7 === 0) {
      box('#d6a84f', px + 4 + (h % 20), py + 18, 2, 2);
    }
  }

  // Pekoland Dressed Sandstone & Antique-Bronze Fortress Wall (c / wall_stone_snake — unified with cavern sandstone!)
  function drawFortWallTile(x, y) {
    const px = x * tile, py = y * tile;
    const wN = PekoSnake.isWall(cellAt(x, y - 1));
    const wS = PekoSnake.isWall(cellAt(x, y + 1));
    const wW = PekoSnake.isWall(cellAt(x - 1, y));
    const wE = PekoSnake.isWall(cellAt(x + 1, y));

    if (wS) {
      // Warm dark bronze-sandstone dressed parapet top (NO cold navy contrast jump!)
      box('#231c15', px, py, 32, 32);
      box('#342a20', px + 2, py + 2, 28, 28);
      box('#413528', px + 4, py + 5, 24, 5);
      box('#292118', px + 4, py + 14, 24, 2);
      box('#413528', px + 4, py + 20, 24, 6);
      if (!wN) { box('#c6a054', px, py, 32, 2); box('#7a623f', px, py + 2, 32, 2); }
      if (!wW) { box('#b38f48', px, py, 2, 32); box('#6c5636', px + 2, py, 2, 32); }
      if (!wE) { box('#1d1711', px + 30, py, 2, 32); box('#524028', px + 28, py, 2, 32); }
      return;
    }

    // Exposed south-facing Dressed Pekoland Sandstone Fortress Masonry!
    box('#221b14', px, py, 32, 32);
    // 1. Gilded antique-brass & warm bronze cornice cap (y=0..6)
    box('#c8a254', px, py, 32, 2);
    box('#4f3f2d', px, py + 2, 32, 4);
    box('#281f16', px, py + 6, 32, 1);
    // 2. Refined bronze-ochre frieze band with subtle aged dusty-slate-blue inlay & golden carrot stud (y=7..12)
    box('#5c4a35', px, py + 7, 32, 5);
    box('#425673', px + 3, py + 8, 26, 3);
    box('#50688a', px + 4, py + 8, 24, 1);
    box('#2a2117', px, py + 12, 32, 1);
    // Brass vertical pilasters & carved golden-orange keystone diamond
    box('#ba9348', px + 1, py + 7, 2, 5);
    box('#ba9348', px + 29, py + 7, 2, 5);
    box('#de9136', px + 14, py + 8, 4, 3);
    box('#f5ca69', px + 15, py + 9, 2, 1);
    // 3. Smoothly dressed warm ochre-sandstone ashlar fortress blocks (same mineral family as cavern ROCK!)
    box('#766044', px, py + 13, 32, 19);
    box('#8c7454', px + 1, py + 14, 14, 8);
    box('#836b4d', px + 17, py + 14, 14, 8);
    box('#9d8360', px + 2, py + 14, 12, 2);
    box('#947b59', px + 18, py + 14, 12, 2);
    box('#3d3021', px, py + 22, 32, 2);
    box('#7e6749', px + 1, py + 24, 9, 7);
    box('#887051', px + 12, py + 24, 12, 7);
    box('#735d42', px + 26, py + 24, 5, 7);
    box('#3d3021', px + 15, py + 13, 2, 9);
    box('#3d3021', px + 10, py + 24, 2, 8);
    box('#3d3021', px + 24, py + 24, 2, 8);
  }

  // Flush 1-tile Warm Sandstone-Framed Antique-Bronze Fortress Double Door (+)
  function drawDoorTile(x, y) {
    drawVaultFloorTile(x, y);
    const px = x * tile, py = y * tile;
    // Carved warm sandstone outer doorjamb + weathered bronze-iron fortress double leaves (zero color clash!)
    box('#282017', px + 2, py + 2, 28, 29);
    box('#8a7252', px + 3, py + 3, 26, 27);
    box('#b89246', px + 4, py + 4, 24, 25);
    // Left & right weathered dark-bronze timber/iron leaves
    box('#4f3c29', px + 5, py + 5, 10, 23);
    box('#634c35', px + 6, py + 6, 8, 9);
    box('#4f3c29', px + 17, py + 5, 10, 23);
    box('#634c35', px + 18, py + 6, 8, 9);
    // Subtle dusty-blue enamel diamond plaques & brass reinforcement straps
    box('#3c557a', px + 8, py + 9, 4, 4);
    box('#3c557a', px + 20, py + 9, 4, 4);
    box('#9e7c3d', px + 5, py + 21, 10, 2);
    box('#9e7c3d', px + 17, py + 21, 10, 2);
    // Center seam & gleaming golden handles
    box('#221a13', px + 15, py + 5, 2, 23);
    box('#f0c25c', px + 12, py + 15, 2, 4);
    box('#f0c25c', px + 18, py + 15, 2, 4);
  }

  function drawGroundedShadow(cx, bottomY, imgW, segs) {
    const left = Math.round(cx - imgW / 2);
    for (const [x0, x1] of segs) {
      const fw = Math.max(4, x1 - x0 + 1);
      box('rgba(12, 10, 8, 0.36)', left + x0 - 2, bottomY - 3, fw + 4, 6);
      box('rgba(8, 6, 5, 0.62)', left + x0 - 1, bottomY - 2, fw + 2, 4);
    }
  }

  // Exact pixel-measured foot segments (22/22 pure-1x sprites!)
  const FORGE_SPECS = {
    rune_altar:        { key: 'peko_rune_altar',        foot: [[0, 46]], by: 30, spanW: 1, runeAura: true },
    golden_statue:     { key: 'peko_golden_statue',     foot: [[3, 43]], by: 30, spanW: 1 },
    pekora_bust:       { key: 'peko_pekora_bust',       foot: [[6, 37]], by: 30, spanW: 1 },
    megami_portrait:   { key: 'peko_megami_portrait',   foot: [], by: 27, spanW: 3, wallMount: true, glow: 'rgba(255, 224, 138, 0.24)', glowY: -29, glowR: 54 },
    throne:            { key: 'peko_throne',            foot: [[0, 52]], by: 30, spanW: 3 },
    fortress_gate:     { key: 'peko_fortress_gate',     foot: [[1, 13], [41, 54]], by: 30, spanW: 3 },
    tnt_cannon:        { key: 'peko_tnt_cannon',        foot: [[0, 19], [41, 49]], by: 30, spanW: 2 },
    nousagi_statue:    { key: 'peko_nousagi_statue',    foot: [[0, 38]], by: 30, spanW: 1 },
    nousagi_smug:      { key: 'peko_nousagi_smug',      foot: [[0, 32]], by: 30, spanW: 1 },
    nousagi_stack:     { key: 'peko_nousagi_stack',     foot: [[0, 25]], by: 30, spanW: 1 },
    tnt_crate:         { key: 'peko_tnt_crate',         foot: [[1, 41]], by: 30, spanW: 1 },
    carrot_brazier:    { key: 'peko_carrot_brazier',    foot: [[3, 7], [14, 18], [25, 29]], by: 30, spanW: 1, glow: 'rgba(255, 168, 64, 0.34)', glowY: -30, glowR: 34 },
    banner_stand:      { key: 'peko_banner_stand',      foot: [[4, 16]], by: 30, spanW: 1 },
    war_table:         { key: 'peko_war_table',         foot: [[2, 8], [15, 20], [35, 41], [48, 54]], by: 30, spanW: 2 },
    spear_rack:        { key: 'peko_spear_rack',        foot: [[0, 45]], by: 30, spanW: 2 },
    treasure_chest:    { key: 'peko_treasure_chest',    foot: [[1, 42]], by: 30, spanW: 1 },
    trap_plate:        { key: 'peko_trap_plate',        foot: [], by: 26, spanW: 1, flatFloor: true },
    poison_vat:        { key: 'peko_poison_vat',        foot: [[2, 10], [25, 33]], by: 30, spanW: 1, glow: 'rgba(92, 224, 130, 0.22)', glowY: -20, glowR: 24 },
    minecart:          { key: 'peko_minecart',          foot: [[5, 10], [13, 19], [22, 27], [31, 36]], by: 30, spanW: 2 },
    carrot_pillar:     { key: 'peko_carrot_pillar',     foot: [[0, 25]], by: 30, spanW: 1 },
    caution_barricade: { key: 'peko_caution_barricade', foot: [[0, 5], [11, 15], [34, 38], [43, 49]], by: 30, spanW: 2, glow: 'rgba(250, 198, 72, 0.24)', glowY: -22, glowR: 22 },
    rubble_pile:       { key: 'peko_rubble_pile',       foot: [[8, 46]], by: 30, spanW: 1 },
  };

  function drawCodeFallbackProp(p) {
    const x = p.x * tile, y = p.y * tile;
    const sw = (p.spanW || 1) * tile;
    if (p.kind === 'trap_plate') {
      box('#5a4230', x + 5, y + 6, 22, 18);
      box('#9e3428', x + 8, y + 9, 16, 12);
      return;
    }
    if (p.kind === 'fortress_gate') {
      box('#6b6356', x + 10, y - 18, 12, 48);
      box('#6b6356', x + sw - 22, y - 18, 12, 48);
      box('#3a65b0', x + 6, y - 20, sw - 12, 10);
      box('#e88a28', x + sw / 2 - 4, y - 18, 8, 6);
      return;
    }
    if (p.kind === 'rune_altar') {
      const cx = x + 16, cy = y + 12;
      if (typeof HoloPixelLight !== 'undefined') {
        HoloPixelLight.drawGlow(paint, cx, cy, 42, 42, ['rgba(130, 236, 150, 0.48)']);
      } else {
        const g = paint.createRadialGradient(cx, cy, 4, cx, cy, 42);
        g.addColorStop(0, 'rgba(130, 236, 150, 0.48)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        paint.fillStyle = g;
        paint.beginPath(); paint.arc(cx, cy, 42, 0, Math.PI * 2); paint.fill();
      }
      box('#c8a252', cx - 14, y + 6, 28, 22);
      box('#6ce284', cx - 6, y - 6, 12, 12);
      return;
    }
    if (p.kind === 'megami_portrait') {
      box('#c8a252', x + 16, y - 18, sw - 32, 40);
      box('#2a4882', x + 20, y - 14, sw - 40, 32);
      box('#a8d8ff', x + sw / 2 - 8, y - 8, 16, 18);
      return;
    }
    if (p.kind === 'throne') {
      box('#2e5394', x + sw / 2 - 18, y - 12, 36, 40);
      box('#d8aa4a', x + sw / 2 - 20, y - 16, 40, 6);
      return;
    }
    box('#7c6e58', x + 5, y + 6, Math.min(sw - 10, 26), 22);
    box('#3d6ec0', x + 7, y + 8, Math.min(sw - 14, 18), 5);
  }

  function drawProp(p) {
    if (!pekoForgeActive()) {
      drawCodeFallbackProp(p);
      return;
    }
    const spec = FORGE_SPECS[p.kind];
    if (!spec) {
      drawCodeFallbackProp(p);
      return;
    }
    const im = getPekoForge(spec.key);
    if (!im) {
      drawCodeFallbackProp(p);
      return;
    }
    const spanW = p.spanW || spec.spanW || 1;
    const cx = p.x * tile + (spanW * tile) / 2;
    const by = p.y * tile + spec.by;

    if (spec.runeAura) {
      if (typeof HoloPixelLight !== 'undefined') {
        HoloPixelLight.drawGlow(paint, cx, by - 28, 66, 66, [
          'rgba(146, 240, 158, 0.46)',
          'rgba(240, 194, 88, 0.24)',
          'rgba(84, 152, 240, 0.12)',
        ]);
      } else {
        const aura = paint.createRadialGradient(cx, by - 30, 4, cx, by - 28, 66);
        aura.addColorStop(0, 'rgba(146, 240, 158, 0.46)');
        aura.addColorStop(0.4, 'rgba(240, 194, 88, 0.24)');
        aura.addColorStop(0.75, 'rgba(84, 152, 240, 0.12)');
        aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
        paint.fillStyle = aura;
        paint.beginPath();
        paint.arc(cx, by - 28, 66, 0, Math.PI * 2);
        paint.fill();
      }
    }

    if (spec.wallMount) {
      // Flush royal wall-mounted portrait shadow (subtle 3px dark wall relief below & right of gilded frame!)
      const dx = Math.round(cx - im.naturalWidth / 2);
      const dy = Math.round(by - im.naturalHeight);
      box('rgba(10, 8, 6, 0.45)', dx + 2, dy + 3, im.naturalWidth, im.naturalHeight);
    } else if (!spec.flatFloor) {
      const footSegs = spec.foot && spec.foot.length ? spec.foot : [[3, Math.max(4, im.naturalWidth - 4)]];
      drawGroundedShadow(cx, by, im.naturalWidth, footSegs);
    }
    drawPekoForgeGrounded(paint, spec.key, cx, by, Boolean(p.flipX));

    if (spec.glow) {
      const gy = by + (spec.glowY || -24);
      const gr = spec.glowR || 28;
      if (typeof HoloPixelLight !== 'undefined') {
        HoloPixelLight.drawGlow(paint, cx, gy, gr, gr, [spec.glow]);
      } else {
        const rad = paint.createRadialGradient(cx, gy, 2, cx, gy, gr);
        rad.addColorStop(0, spec.glow);
        rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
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

    // 1. Base subterranean terrain
    for (let y = 0; y < map.h; y++) {
      for (let x = 0; x < map.w; x++) {
        const c = map.cells[y * map.w + x];
        if (c === PekoSnake.ROCK) drawRockWallTile(x, y);
        else if (c === PekoSnake.FORT_WALL) drawFortWallTile(x, y);
        else if (c === PekoSnake.LAVA) drawLavaTile(x, y);
        else if (c === PekoSnake.VAULT_FLOOR) drawVaultFloorTile(x, y);
        else if (c === PekoSnake.CARPET) drawCarpetTile(x, y);
        else if (c === PekoSnake.DOOR) drawDoorTile(x, y);
        else drawFloorTile(x, y);
      }
    }

    // 2. Flat walkable floor pressure-plate traps (under stairs & standing props!)
    for (const p of map.props) {
      if (p.kind === 'trap_plate') drawProp(p);
    }

    // 3. Stairs
    paint.drawImage(stairs[0], map.upstairs.x * tile, map.upstairs.y * tile);
    if (level < 3) {
      paint.drawImage(stairs[1], map.exit.x * tile, map.exit.y * tile);
    }

    // 4. Y-sorted standing pure-1x Pekoland Fortress landmarks & props
    const standing = map.props.filter(p => p.kind !== 'trap_plate').sort((a, b) => a.y - b.y || a.x - b.x);
    for (const p of standing) drawProp(p);
  }

  function show(point) {
    if (point) {
      const tilesW = 20, tilesH = 14;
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
  const vaultBtn = document.querySelector('#vault');
  const statusEl = document.querySelector('#status');

  function updateStatus() {
    for (const btn of document.querySelectorAll('[data-floor]')) {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.floor) === level));
    }
    vaultBtn.hidden = level !== 3;
    const forgeCnt = Object.keys(window.PEKO_FORGE_LOADED_MAP || {}).length;
    const modeTag = window.PEKO_FORGE_ENABLED === false
      ? '코드 폴백'
      : `Astra 순정 1× ${forgeCnt}/${(window.PEKO_FORGE_NAMES || []).length}종`;
    const layoutTag = {
      chambers: 'layout_chambers (S자 굴곡 회랑)',
      onion: 'layout_onion (동심원 굴곡 회랑)',
      cave_town: 'layout_cave_town (대형 지하 군영)',
    }[map.baseLayout] || map.baseLayout;
    const sub = level === 3 && map.vault
      ? `3층 ${map.vault.label} · 룬 초안 (Snake:$)`
      : level === 2
        ? `2층 지하 페코랜드 군영 (Snake:3 · ${layoutTag})`
        : `1층 구불구불한 우사다 갱도 (Snake:1–2 · ${layoutTag})`;
    const v = map.validation;
    statusEl.textContent =
      `페코랜드 지하 요새 (돌죽 0.34.1 뱀굴 / Snake Pit 대응) · ${sub} · 바닥 ${v.floorCount + v.vaultFloorCount + v.carpetCount} · 벙커 ${v.bunkerCount}채 · 용암 ${v.lavaCount} · 소품 ${v.propsCount}개 · ${modeTag}`;
  }

  function generate() {
    seedInput.value = seedInput.value.trim() || 'peko-01';
    map = PekoSnake.generate(seedInput.value, level);
    render();
    show(null);
    updateStatus();
  }

  async function init() {
    await Promise.all([
      ...stairs.map(im => im.decode()),
      typeof loadPekoForgeSprites === 'function' ? loadPekoForgeSprites() : Promise.resolve({}),
    ]);
    const q = new URLSearchParams(location.search);
    if (q.get('seed')) seedInput.value = q.get('seed').slice(0, seedInput.maxLength);
    if (q.get('floor')) level = Math.max(1, Math.min(3, Number(q.get('floor')) || 1));

    window.PEKO_PREVIEW_API = {
      renderFloor(targetSeed, targetLevel) {
        const prevMap = map, prevLevel = level;
        level = Math.max(1, Math.min(3, Number(targetLevel) || 1));
        map = PekoSnake.generate(targetSeed, level);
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
    if (q.get('view') === 'vault' && level === 3 && map.vault) show({ x: map.vault.cx, y: map.vault.cy });

    document.querySelector('form').onsubmit = e => { e.preventDefault(); generate(); };
    document.querySelector('#random').onclick = () => {
      seedInput.value = 'peko-' + Math.floor(Math.random() * 1e9);
      generate();
    };
    for (const btn of document.querySelectorAll('[data-floor]')) {
      btn.onclick = () => { level = Number(btn.dataset.floor); generate(); };
    }
    document.querySelector('#overview').onclick = () => show(null);
    vaultBtn.onclick = () => { if (map.vault) show({ x: map.vault.cx, y: map.vault.cy }); };
    view.onclick = e => {
      if (view.dataset.zoom === 'detail') { show(null); return; }
      const b = view.getBoundingClientRect();
      show({
        x: Math.floor((e.clientX - b.left) * map.w / b.width),
        y: Math.floor((e.clientY - b.top) * map.h / b.height),
      });
    };

    window.PEKO_PREVIEW_READY = true;
  }

  init().catch(e => {
    statusEl.textContent = '페코랜드 지하 요새 지도 생성 실패 · ' + e.message;
    console.error(e);
  });
})();
