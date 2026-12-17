// HoloGra Shopping Arcade 1-3F Renderer (DCSS 0.34.1 Orcish Mines + Elven Halls Combined)
// Dual 6.3 seamless wall suites (1-2F Retro Shotengai Arcade + 3F Royal Emerald/Violet Secret Prop Vault),
// Unified 4-Way 6.3 Coping Autotiler, HoloPortalDoorFit (28x31 doors), HoloWater (lagoon / starwater),
// PixelCore 2D Computed Lighting (HoloPixelLight), 48/48 pure-1x Astra sprites, and 2x detail zoom.
(() => {
  const tile = 32;
  const view = document.querySelector('canvas');
  const screen = view.getContext('2d');
  const layer = document.createElement('canvas');
  const paint = layer.getContext('2d');

  let level = 2;
  let forceArch = '';
  let doorsOpen = false;
  let map = null;
  let crop = { x: 0, y: 0, scale: 1 };
  let forgeMap = {};

  const stairs = ['stair_up.png', 'stair_down.png'].map(name => {
    const im = new Image();
    im.src = `../shared-gateways/${name}`;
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
    if (x < 0 || y < 0 || x >= map.w || y >= map.h) return HoloArcade.WALL;
    return map.cells[y * map.w + x];
  }

  function isBarrier(t) {
    return t === HoloArcade.WALL || t === HoloArcade.GLASS || t === HoloArcade.ROCK;
  }

  function isBuiltWallOrGlass(t) {
    return t === HoloArcade.WALL || t === HoloArcade.GLASS;
  }

  function isBuiltConn(t) {
    return t === HoloArcade.WALL || t === HoloArcade.GLASS || t === HoloArcade.DOOR;
  }

  function isVertDoorAt(x, y) {
    if (cellAt(x, y) !== HoloArcade.DOOR) return false;
    return isBuiltConn(cellAt(x, y - 1)) && isBuiltConn(cellAt(x, y + 1)) &&
      !isBuiltConn(cellAt(x - 1, y)) && !isBuiltConn(cellAt(x + 1, y));
  }

  function makeAtlas(drawFn) {
    const cv = document.createElement('canvas');
    cv.width = 128; cv.height = 128;
    const g = cv.getContext('2d');
    g.imageSmoothingEnabled = false;
    drawFn(g);
    return cv;
  }

  // 1-2F Matte Warm Shotengai Alley Stone Paving (128x128)
  const arcadeFloorAtlas = makeAtlas(g => {
    g.fillStyle = '#4a4138';
    g.fillRect(0, 0, 128, 128);
    const tones = ['#51473d', '#494037', '#554b40', '#463d34', '#4e453b'];
    for (let r = 0; r < 8; r++) {
      const y0 = r * 16;
      const off = (r & 1) ? 16 : 0;
      for (let c = -1; c < 5; c++) {
        const x0 = c * 32 + off;
        const h = hash2(c + 12, r + 12, 31);
        g.fillStyle = tones[h % tones.length];
        g.fillRect(x0 + 1, y0 + 1, 30, 14);
        g.fillStyle = '#383029';
        g.fillRect(x0, y0, 32, 1);
        g.fillRect(x0, y0, 1, 16);
        g.fillStyle = '#5f5448';
        g.fillRect(x0 + 2, y0 + 1, 28, 1);
      }
    }
  });

  // 2F Covered Shotengai Arcade Checkered Terracotta & Cream Promenade (128x128)
  const arcadePlazaAtlas = makeAtlas(g => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x0 = c * 32, y0 = r * 32;
        const warm = ((r + c) & 1) === 0;
        g.fillStyle = warm ? '#6e5846' : '#584b40';
        g.fillRect(x0, y0, 32, 32);
        g.fillStyle = warm ? '#7b6450' : '#65574a';
        g.fillRect(x0 + 1, y0 + 1, 30, 2);
        g.fillStyle = '#42362d';
        g.fillRect(x0, y0, 32, 1);
        g.fillRect(x0, y0, 1, 32);
        // Subtle 16-bit tiled corner rosette dot
        g.fillStyle = warm ? '#8b7158' : '#736455';
        g.fillRect(x0 + 15, y0 + 15, 2, 2);
      }
    }
  });

  // 3F Dark Royal Obsidian-Violet Marble Hall Floor (128x128)
  const vaultFloorAtlas = makeAtlas(g => {
    g.fillStyle = '#282336';
    g.fillRect(0, 0, 128, 128);
    const tones = ['#2e283e', '#262133', '#322c44', '#2a2438'];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x0 = c * 32, y0 = r * 32;
        const h = hash2(c + 7, r + 7, 101);
        g.fillStyle = tones[h % tones.length];
        g.fillRect(x0 + 1, y0 + 1, 30, 30);
        g.fillStyle = '#1b1726';
        g.fillRect(x0, y0, 32, 1);
        g.fillRect(x0, y0, 1, 32);
        g.fillStyle = '#3c3452';
        g.fillRect(x0 + 2, y0 + 1, 28, 1);
      }
    }
  });

  // 3F Royal Emerald-Inlaid Obsidian Vault Sanctum Marble (128x128)
  const vaultPlazaAtlas = makeAtlas(g => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x0 = c * 32, y0 = r * 32;
        const alt = ((r + c) & 1) === 0;
        g.fillStyle = alt ? '#332a47' : '#26383a';
        g.fillRect(x0, y0, 32, 32);
        g.fillStyle = '#191424';
        g.fillRect(x0, y0, 32, 1);
        g.fillRect(x0, y0, 1, 32);
        g.fillStyle = alt ? '#453a5e' : '#354f52';
        g.fillRect(x0 + 1, y0 + 1, 30, 1);
        // Subtle antique-brass geometric corner inlay
        g.fillStyle = '#8b6f3b';
        g.fillRect(x0 + 15, y0 + 15, 2, 2);
      }
    }
  });

  function drawWallAO(x, y) {
    const px = x * tile, py = y * tile;
    const wN = isBarrier(cellAt(x, y - 1));
    const wW = isBarrier(cellAt(x - 1, y));
    const wNW = isBarrier(cellAt(x - 1, y - 1));
    if (wN) {
      box('rgba(10, 8, 12, 0.40)', px, py, 32, 3);
      box('rgba(10, 8, 12, 0.18)', px, py + 3, 32, 3);
    }
    if (wW) {
      box('rgba(10, 8, 12, 0.30)', px, py, 3, 32);
      box('rgba(10, 8, 12, 0.14)', px + 3, py, 3, 32);
    }
    if (wNW && !wN && !wW) {
      box('rgba(10, 8, 12, 0.22)', px, py, 4, 4);
    }
  }

  function drawFloorTile(x, y, kind) {
    const px = x * tile, py = y * tile;
    const sx = (x * tile) & 127, sy = (y * tile) & 127;
    const isVault = map.floor === 3;
    const atlas = kind === HoloArcade.PLAZA
      ? (isVault ? vaultPlazaAtlas : arcadePlazaAtlas)
      : (isVault ? vaultFloorAtlas : arcadeFloorAtlas);
    paint.drawImage(atlas, sx, sy, 32, 32, px, py, 32, 32);

    if (kind === HoloArcade.CARPET) {
      const cN = cellAt(x, y - 1) === HoloArcade.CARPET;
      const cS = cellAt(x, y + 1) === HoloArcade.CARPET;
      const cW = cellAt(x - 1, y) === HoloArcade.CARPET;
      const cE = cellAt(x + 1, y) === HoloArcade.CARPET;
      const x0 = cW ? 0 : 4, x1 = cE ? 32 : 28;
      const y0 = cN ? 0 : 4, y1 = cS ? 32 : 28;
      const outer = isVault ? '#1c423c' : '#612529';
      const inner = isVault ? '#285e54' : '#85353a';
      const trim = isVault ? '#d9af52' : '#d6a454';
      const motif = isVault ? '#52b89e' : '#b84c4c';
      box(outer, px + x0, py + y0, x1 - x0, y1 - y0);
      box(inner, px + x0 + (cW ? 0 : 1), py + y0 + (cN ? 0 : 1), (x1 - x0) - (cW ? 0 : 1) - (cE ? 0 : 1), (y1 - y0) - (cN ? 0 : 1) - (cS ? 0 : 1));
      if (!cW) box(trim, px + x0 + 2, py + y0 + (cN ? 0 : 2), 2, (y1 - y0) - (cN ? 0 : 2) - (cS ? 0 : 2));
      if (!cE) box(trim, px + x1 - 4, py + y0 + (cN ? 0 : 2), 2, (y1 - y0) - (cN ? 0 : 2) - (cS ? 0 : 2));
      if (!cN) box(trim, px + x0 + (cW ? 0 : 2), py + y0 + 2, (x1 - x0) - (cW ? 0 : 2) - (cE ? 0 : 2), 2);
      if (!cS) box(trim, px + x0 + (cW ? 0 : 2), py + y1 - 4, (x1 - x0) - (cW ? 0 : 2) - (cE ? 0 : 2), 2);
      box(motif, px + 14, py + 14, 4, 4);
      box(trim, px + 15, py + 15, 2, 2);
    } else if (kind === HoloArcade.BRIDGE) {
      // Crisp 16-bit bridge planks (warm shotengai timber on 2F, royal marble+brass on 3F!)
      const bW = cellAt(x - 1, y) === HoloArcade.BRIDGE;
      const bE = cellAt(x + 1, y) === HoloArcade.BRIDGE;
      const bN = cellAt(x, y - 1) === HoloArcade.BRIDGE;
      const bS = cellAt(x, y + 1) === HoloArcade.BRIDGE;
      if (isVault) {
        box('#241d34', px, py, 32, 32);
        box('#473b63', px + 1, py + 1, 30, 30);
        for (let py2 = 4; py2 < 30; py2 += 6) {
          box('#2e2542', px + 2, py + py2, 28, 1);
          box('#5a4b7a', px + 2, py + py2 + 1, 28, 1);
        }
        if (!bW && cellAt(x - 1, y) === HoloArcade.WATER) { box('#191424', px, py, 3, 32); box('#cfa44c', px + 1, py, 2, 32); }
        if (!bE && cellAt(x + 1, y) === HoloArcade.WATER) { box('#191424', px + 29, py, 3, 32); box('#cfa44c', px + 29, py, 2, 32); }
        if (!bN && cellAt(x, y - 1) === HoloArcade.WATER) { box('#191424', px, py, 32, 3); box('#cfa44c', px, py + 1, 32, 2); }
        if (!bS && cellAt(x, y + 1) === HoloArcade.WATER) { box('#191424', px, py + 29, 32, 3); box('#cfa44c', px, py + 29, 32, 2); }
      } else {
        box('#3d291d', px, py, 32, 32);
        for (let py2 = 0; py2 < 32; py2 += 6) {
          box('#7d5a3f', px + 1, py + py2 + 1, 30, 4);
          box('#967152', px + 1, py + py2 + 1, 30, 1);
          box('#473122', px + 1, py + py2 + 5, 30, 1);
        }
        if (!bW && cellAt(x - 1, y) === HoloArcade.WATER) { box('#211c1a', px, py, 3, 32); box('#919ba1', px + 1, py, 1, 32); }
        if (!bE && cellAt(x + 1, y) === HoloArcade.WATER) { box('#211c1a', px + 29, py, 3, 32); box('#919ba1', px + 30, py, 1, 32); }
      }
    }
    drawWallAO(x, y);
  }

  // 1-2F Natural Stratified Warm Terracotta-Ochre Orcish-Mines Subterranean Cavern Rock (ROCK)!
  // Visually distinct from built Shotengai brick/mint shop walls (WALL) so built huts & plazas pop inside the cave!
  function drawRockTile(x, y) {
    const px = x * tile, py = y * tile;
    const rN = cellAt(x, y - 1) === HoloArcade.ROCK;
    const rS = cellAt(x, y + 1) === HoloArcade.ROCK;
    const rW = cellAt(x - 1, y) === HoloArcade.ROCK;
    const rE = cellAt(x + 1, y) === HoloArcade.ROCK;
    const h = hash2(x, y, 709);

    // Deep dark subterranean stone ceiling interior
    box('#1d1613', px, py, 32, 32);

    if (!rS) {
      // Exposed South-facing natural cave cliff face (warm earthy ochre-terracotta rock strata!)
      const topHi = '#8c694f';
      const topMid = '#6b4d39';
      const strata = ['#5c4232', '#694b38', '#523a2c', '#74543e'];
      // Rough organic upper rock crown (y=0..7)
      box('#16100e', px, py, 32, 8);
      for (let bx = 0; bx < 32; bx += 4) {
        const j = ((hash2(x * 8 + (bx >> 2), y, 811) & 3) - 1);
        const yTop = Math.max(1, 2 + j);
        box(topHi, px + bx, py + yTop, 4, 2);
        box(topMid, px + bx, py + yTop + 2, 4, 4 - Math.min(2, yTop));
      }
      // Stratified rocky cliff body (y=8..30)
      for (let row = 0; row < 4; row++) {
        const sy = 8 + row * 6;
        const sh = row === 3 ? 5 : 6;
        const off = ((row + (h & 1)) & 1) ? 8 : 0;
        for (let bx = -8; bx < 32; bx += 16) {
          const sx = Math.max(0, bx + off);
          const ex = Math.min(32, bx + off + 16);
          if (ex <= sx) continue;
          const bh = hash2(x * 3 + (bx >> 3), y * 5 + row, 907);
          const col = strata[bh % strata.length];
          box(col, px + sx, py + sy, ex - sx, sh);
          // Upper rocky ledge highlight + jagged horizontal crack
          box('#85634b', px + sx + 1, py + sy, Math.max(1, ex - sx - 2), 1);
          box('#31231c', px + sx, py + sy + sh - 1, ex - sx, 1);
          if (sx > 0) box('#2c1f19', px + sx, py + sy, 1, sh);
        }
      }
      // Crisp 1px base shadow outline
      box('#150f0d', px, py + 31, 32, 1);
      // Organic chamfered left/right cliff corners if exposed
      if (!rW) {
        box('#150f0d', px, py, 2, 32);
        box('#947156', px + 2, py + 4, 1, 24);
      }
      if (!rE) {
        box('#150f0d', px + 30, py, 2, 32);
        box('#382820', px + 29, py + 4, 1, 24);
      }
      return;
    }

    // Top-down cavern rock ceiling/ridge surface (natural mottled rough ochre-umber rock, NOT a flat box!)
    box('#261d19', px, py, 32, 32);
    // Subtle organic mottled rock crown chunks
    const ch1 = (h & 7) + 4, ch2 = ((h >>> 4) & 7) + 12;
    box('#312620', px + ch1, py + ((h >>> 8) & 11) + 4, 10, 7);
    box('#1f1714', px + ch2, py + ((h >>> 12) & 11) + 12, 9, 6);

    // Organic raised rock rim bevel wherever cave ceiling borders open floor on N / W / E!
    if (!rN) {
      box('#150f0d', px, py, 32, 2);
      box('#85644b', px, py + 2, 32, 2);
      box('#5a4233', px, py + 4, 32, 3);
    }
    if (!rW) {
      box('#150f0d', px, py, 2, 32);
      box('#7d5d46', px + 2, py, 2, 32);
      box('#4e392c', px + 4, py, 3, 32);
    }
    if (!rE) {
      box('#150f0d', px + 30, py, 2, 32);
      box('#4a3529', px + 28, py, 2, 32);
      box('#3a2a21', px + 25, py, 3, 32);
    }
  }

  // Unified 4-Way 6.3 Seamless Wall & Crystal Glass Parapet Coping Autotiler!
  // Handles WALL <-> GLASS <-> DOOR flush horizontal fusion (0px coping step), seamless vertical crystal glass
  // columns matching wall_vault_vert's exact 5px/6px gold-emerald rails, sculpted T-junction piers, and 90-deg inner corners.
  function drawBuiltBarrierTile(x, y, t) {
    const px = x * tile, py = y * tile;
    const isVault = map.floor === 3;
    const isGlass = t === HoloArcade.GLASS;
    const facePrefix = isVault ? 'wall_vault' : 'wall_arcade';
    const vertPrefix = isVault ? 'wall_vault_vert' : 'wall_arcade_vert';
    const roofVoid = isVault ? '#151021' : '#1b1615';
    const rimOut = isVault ? '#120e1a' : '#181210';
    const rimHi = isVault ? '#e2bc62' : '#d6a47e';
    const rimMid = isVault ? '#9e7a34' : '#8f523e';
    const rimLo = isVault ? '#4f3d26' : '#4a2e26';

    const nCell = cellAt(x, y - 1);
    const sCell = cellAt(x, y + 1);
    const wCell = cellAt(x - 1, y);
    const eCell = cellAt(x + 1, y);

    const bN = isBuiltConn(nCell);
    const bS = isBuiltConn(sCell);
    const bW = isBuiltConn(wCell);
    const bE = isBuiltConn(eCell);

    const southIsVertDoor = isVertDoorAt(x, y + 1);
    const northIsVertDoor = isVertDoorAt(x, y - 1);
    const openS = !isBarrier(sCell) && !southIsVertDoor;
    const openN = !isBarrier(nCell) && !northIsVertDoor;
    const openW = !bW && wCell !== HoloArcade.ROCK;
    const openE = !bE && eCell !== HoloArcade.ROCK;

    const openSW = !isBarrier(cellAt(x - 1, y + 1)) && !isVertDoorAt(x - 1, y + 1);
    const openSE = !isBarrier(cellAt(x + 1, y + 1)) && !isVertDoorAt(x + 1, y + 1);
    const openNW = !isBarrier(cellAt(x - 1, y - 1)) && !isVertDoorAt(x - 1, y - 1);
    const openNE = !isBarrier(cellAt(x + 1, y - 1)) && !isVertDoorAt(x + 1, y - 1);

    const tx = ((x % 3) + 3) % 3;
    const ty = ((y % 3) + 3) % 3;
    const fImg = forgeMap[isGlass ? `wall_vault_glass_${tx}` : `${facePrefix}_${tx}`];
    const vImg = forgeMap[`${vertPrefix}_${ty}`];
    const gvImg = forgeMap[`wall_vault_glass_vert_${ty}`];

    const verticalGlass = isGlass && (bN || bS) && !bW && !bE;
    const showFace = openS && !verticalGlass && !southIsVertDoor;

    // Helper: unified 6px horizontal top coping (exact 0px flush alignment between solid marble WALL & crystal GLASS!)
    const drawTopCoping6 = () => {
      box(rimOut, px, py, 32, 6);
      box(rimHi, px, py + 1, 32, 1);
      box(rimMid, px, py + 2, 32, 2);
      box(rimLo, px, py + 4, 32, 1);
    };

    // 1. HORIZONTAL SOUTH-FACING WALL OR HORIZONTAL CRYSTAL OBSERVATION GLASS (showFace === true)
    if (showFace) {
      box(roofVoid, px, py, 32, 32);
      drawTopCoping6();
      if (fImg) {
        paint.drawImage(fImg, 0, 0, Math.min(32, fImg.naturalWidth), Math.min(26, fImg.naturalHeight), px, py + 6, 32, 26);
      } else {
        box(isGlass ? '#26738a' : (isVault ? '#3b2e57' : '#8c4e3b'), px, py + 6, 32, 26);
      }
      box(rimOut, px, py + 31, 32, 1);
      // Crisp outer edge bevels ONLY when adjacent tile is open floor (NEVER next to WALL, GLASS, or DOOR!)
      if (openW) {
        box(rimOut, px, py, 1, 32);
        box(rimHi, px + 1, py + 1, 1, 29);
      }
      if (openE) {
        box(rimOut, px + 31, py, 1, 32);
        box(rimLo, px + 30, py + 1, 1, 29);
      }
      return;
    }

    // 2. VERTICAL CRYSTAL GLASS WALL COLUMN (seamless 32x32 faceted crystal with exact 5px/6px brass-emerald rails!)
    if (isGlass) {
      if (gvImg) {
        paint.drawImage(gvImg, 0, 0, 32, 32, px, py, 32, 32);
      } else {
        box('#1c4e59', px, py, 32, 32);
      }
      if (openN) {
        box(rimOut, px, py, 32, 1);
        box(rimHi, px + 1, py + 1, 30, 1);
        box(rimMid, px + 1, py + 2, 30, 2);
        box(rimOut, px + 4, py + 4, 24, 1);
      }
      return;
    }

    // 3. SOLID WALL ROOF / VERTICAL SPINE / T-JUNCTION PIER / INNER CORNER
    box(roofVoid, px, py, 32, 32);

    // 3A. Freestanding 1-tile-wide vertical wall column (open on both W and E) -> full seamless 32x32 vertical parapet!
    if (openW && openE && vImg) {
      paint.drawImage(vImg, 0, 0, 32, 32, px, py, 32, 32);
      if (openN) {
        box(rimOut, px, py, 32, 1);
        box(rimHi, px + 1, py + 1, 30, 1);
        box(rimMid, px + 1, py + 2, 30, 2);
      }
      return;
    }

    // 3B. Sculpted South-Branching T-Junction Pier (BOTH W & E are horizontal south-facing walls AND S branches down into open rooms!)
    // Matches the 6px top gold coping of adjacent horizontal walls AND feeds the exact 5px/6px vertical marble/glass rails down!
    const westShowsFace = isBuiltWallOrGlass(wCell) && openSW;
    const eastShowsFace = isBuiltWallOrGlass(eCell) && openSE;
    if (bW && bE && bS && westShowsFace && eastShowsFace && vImg) {
      drawTopCoping6();
      // Center carved marble cap + vertical side rails matching wall_vault_vert / wall_vault_glass_vert pixel-for-pixel!
      paint.drawImage(vImg, 0, 6, 32, 26, px, py + 6, 32, 26);
      // Subtle brass cap joint separating top horizontal coping from vertical pier center
      box(rimOut, px + 5, py + 5, 21, 1);
      return;
    }

    // 3C. Exposed West or East edge of a solid wall block -> composite exact side rail strip cleanly!
    const railW = isVault ? 6 : 8;
    if (openW && vImg) {
      paint.drawImage(vImg, 0, 0, railW, 32, px, py, railW, 32);
      box(rimOut, px + railW, py, 1, 32);
    }
    if (openE && vImg) {
      paint.drawImage(vImg, 32 - railW, 0, railW, 32, px + (32 - railW), py, railW, 32);
      box(rimOut, px + (31 - railW), py, 1, 32);
    }
    // Outer wall vertical rail continuity past a horizontal T-wall or outer top corner (e.g. (0,10)/(22,10), (0,0)/(22,0))!
    if (!openW && openSW && westShowsFace && vImg) {
      // Right outer wall receiving a horizontal wall from the West: bridge only the 6px/8px inner left edge below y=6!
      paint.drawImage(vImg, 0, 6, railW, 26, px, py + 6, railW, 26);
      box(rimOut, px + railW, py + 6, 1, 26);
      // Top 6px corner elbow connecting West horizontal coping into the vertical edge!
      box(rimOut, px, py, railW + 1, 6);
      box(rimHi, px, py + 1, railW - 1, 1);
      box(rimMid, px, py + 2, railW - 1, 2);
      box(rimLo, px, py + 4, railW - 1, 1);
    }
    if (!openE && openSE && eastShowsFace && vImg) {
      // Left outer wall receiving a horizontal wall from the East: bridge only the 6px/8px inner right edge below y=6!
      paint.drawImage(vImg, 32 - railW, 6, railW, 26, px + (32 - railW), py + 6, railW, 26);
      box(rimOut, px + (31 - railW), py + 6, 1, 26);
      // Top 6px corner elbow connecting East horizontal coping into the vertical edge!
      box(rimOut, px + (31 - railW), py, railW + 1, 6);
      box(rimHi, px + (33 - railW), py + 1, railW - 1, 1);
      box(rimMid, px + (33 - railW), py + 2, railW - 1, 2);
      box(rimLo, px + (33 - railW), py + 4, railW - 1, 1);
    }

    // 3D. Exposed North edge of solid wall block -> crisp 5px horizontal top parapet rail!
    if (openN) {
      box(rimOut, px, py, 32, 5);
      box(rimHi, px + (openW ? 1 : 0), py + 1, 32 - (openW ? 1 : 0) - (openE ? 1 : 0), 1);
      box(rimMid, px + (openW ? 1 : 0), py + 2, 32 - (openW ? 1 : 0) - (openE ? 1 : 0), 2);
      box(rimLo, px + (openW ? 1 : 0), py + 4, 32 - (openW ? 1 : 0) - (openE ? 1 : 0), 1);
    }

    // 3E. Clean 90-degree Inner-Corner Elbows & Glass Base Sill (e.g. vertical GLASS/WALL meeting south outer WALL!)
    if (!openN && nCell === HoloArcade.GLASS) {
      // Crisp stone-and-brass receiving sill so vertical crystal glass seats cleanly into the south wall!
      if (vImg) {
        paint.drawImage(vImg, 5, 0, 21, 5, px + 5, py, 21, 5);
      }
      box(rimOut, px + 4, py, 23, 1);
      box(rimHi, px + 5, py + 1, 21, 1);
      box(rimMid, px + 5, py + 2, 21, 2);
      box(rimOut, px + 4, py + 4, 23, 1);
    }
    if (!openN && !openW && openNW) {
      // NW 90-degree inner-corner coping elbow linking West north-rail with North west-rail!
      box(rimOut, px, py, 5, 5);
      box(rimHi, px, py + 1, 3, 1);
      box(rimMid, px, py + 2, 3, 2);
      box(rimLo, px, py + 4, 4, 1);
      box(rimHi, px + 1, py, 1, 3);
      box(rimMid, px + 2, py, 2, 3);
      if (isVault) box('#20886a', px + 3, py, 1, 3);
    }
    if (!openN && !openE && openNE) {
      // NE 90-degree inner-corner coping elbow linking East north-rail with North east-rail!
      box(rimOut, px + 26, py, 6, 5);
      box(rimHi, px + 28, py + 1, 4, 1);
      box(rimMid, px + 28, py + 2, 4, 2);
      box(rimLo, px + 27, py + 4, 5, 1);
      box(rimHi, px + 29, py, 1, 3);
      box(rimMid, px + 28, py, 2, 3);
      if (isVault) box('#20886a', px + 27, py, 1, 3);
    }

    // 3F. Subtle interior roof masonry joint ticks so solid roof blocks feel architectural, not flat black
    if (!openN && !openW && !openE && nCell !== HoloArcade.GLASS) {
      const h = hash2(x, y, 601);
      if (h % 5 === 0) {
        box(isVault ? '#201930' : '#26201e', px + 6, py + 15, 20, 1);
        box(isVault ? '#201930' : '#26201e', px + 15, py + 6, 1, 20);
      }
    }
  }

  function drawWallProp(wp) {
    const img = forgeMap[wp.kind];
    if (!img) return;
    const cx = wp.x * tile + 16;
    const cy = wp.y * tile + 19;
    const dx = Math.round(cx - img.naturalWidth / 2);
    const dy = Math.round(cy - img.naturalHeight / 2);
    paint.fillStyle = 'rgba(12, 10, 10, 0.34)';
    paint.fillRect(dx + 1, dy + img.naturalHeight - 1, Math.max(2, img.naturalWidth - 2), 2);
    paint.drawImage(img, dx, dy);
  }

  function drawProp(p) {
    const img = forgeMap[p.kind];
    if (!img) return;
    const cx = p.x * tile + 16;
    if (p.flat) {
      // Flush floor mosaic medallion (centered on tile!)
      const dx = Math.round(cx - img.naturalWidth / 2);
      const dy = Math.round(p.y * tile + 16 - img.naturalHeight / 2);
      paint.drawImage(img, dx, dy);
      return;
    }
    // Grounded standing prop with subtle crisp contact shadow
    const bottomY = p.y * tile + 30;
    const dx = Math.round(cx - img.naturalWidth / 2);
    const dy = Math.round(bottomY - img.naturalHeight);
    const sw = Math.max(10, img.naturalWidth - 6);
    paint.fillStyle = 'rgba(10, 8, 12, 0.42)';
    paint.fillRect(Math.round(cx - sw / 2), bottomY - 2, sw, 4);
    paint.drawImage(img, dx, dy);
  }

  function render() {
    if (!map) return;
    const { w, h, cells } = map;
    layer.width = w * tile;
    layer.height = h * tile;
    paint.imageSmoothingEnabled = false;

    const isVault = map.floor === 3;

    // 1. Base Floor / Water / Wall / Glass pass
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = cells[y * w + x];
        if (t === HoloArcade.WATER) {
          if (typeof HoloWater !== 'undefined' && typeof HoloWater.drawTile === 'function') {
            const kAt = (nx, ny) => cellAt(nx, ny) === HoloArcade.WATER ? 'deep' : 'land';
            const nb = {
              n: kAt(x, y - 1), s: kAt(x, y + 1), w: kAt(x - 1, y), e: kAt(x + 1, y),
              nw: kAt(x - 1, y - 1), ne: kAt(x + 1, y - 1), sw: kAt(x - 1, y + 1), se: kAt(x + 1, y + 1),
            };
            HoloWater.drawTile(paint, 'deep', x, y, nb, x * tile, y * tile, {
              theme: isVault ? 'starwater' : 'lagoon',
            });
          } else {
            box(isVault ? '#1c3a54' : '#256078', x * tile, y * tile, 32, 32);
          }
          // Subtle shoreline stone/brass curb where water meets dry tile
          const wN = cellAt(x, y - 1) === HoloArcade.WATER;
          const wS = cellAt(x, y + 1) === HoloArcade.WATER;
          const wW = cellAt(x - 1, y) === HoloArcade.WATER;
          const wE = cellAt(x + 1, y) === HoloArcade.WATER;
          const rim = isVault ? '#2c233d' : '#3d332a';
          if (!wN) box(rim, x * tile, y * tile, 32, 2);
          if (!wS) box(rim, x * tile, y * tile + 30, 32, 2);
          if (!wW) box(rim, x * tile, y * tile, 2, 32);
          if (!wE) box(rim, x * tile + 30, y * tile, 2, 32);
        } else if (t === HoloArcade.ROCK) {
          drawRockTile(x, y);
        } else if (t === HoloArcade.WALL || t === HoloArcade.GLASS) {
          drawBuiltBarrierTile(x, y, t);
        } else {
          drawFloorTile(x, y, t);
        }
      }
    }

    // 2. Fitted Arched 6.3 Double Doors via HoloPortalDoorFit (0px spandrel seal!)
    const doorImg = isVault
      ? (doorsOpen ? forgeMap.vault_door_open : forgeMap.vault_door_closed)
      : (doorsOpen ? forgeMap.arcade_door_open : forgeMap.arcade_door_closed);
    const vertPrefix = isVault ? 'wall_vault_vert' : 'wall_arcade_vert';
    for (const d of map.doors) {
      if (typeof HoloPortalDoorFit !== 'undefined' && doorImg) {
        const ty = ((d.y % 3) + 3) % 3;
        const northIsGlass = cellAt(d.x, d.y - 1) === HoloArcade.GLASS;
        HoloPortalDoorFit.drawFittedDoor(paint, layer, d.x, d.y, doorImg, {
          isVert: d.vert,
          isOpen: doorsOpen,
          vimg: northIsGlass ? forgeMap[`wall_vault_glass_vert_${ty}`] : forgeMap[`${vertPrefix}_${ty}`],
        });
      }
    }

    // 3. Wall-mounted props (HoloGra broken windows, notice boards, shutters)
    for (const wp of map.wallProps) drawWallProp(wp);

    // 4. Flat floor mosaics (vault_carpet_crest)
    for (const p of map.props) if (p.flat) drawProp(p);

    // 5. Shared 6.3 Stairs (< up, > down on 1F; on 2F vault_stair_portal IS the dramatic 3F gateway!)
    if (stairs[0].complete && stairs[0].naturalWidth > 0) {
      paint.drawImage(stairs[0], map.upstairs.x * tile, map.upstairs.y * tile);
    }
    if (map.floor === 1 && map.downstairs && stairs[1].complete && stairs[1].naturalWidth > 0) {
      paint.drawImage(stairs[1], map.downstairs.x * tile, map.downstairs.y * tile);
    }

    // 6. Y-sorted standing 6.3 props (shops, lamps, vending, blade cases, chests, pedestals!)
    const standing = map.props.filter(p => !p.flat).sort((a, b) => a.y - b.y || a.x - b.x);
    for (const p of standing) drawProp(p);

    // 7. PixelCore 2D Computed Lighting Map (HoloPixelLight)!
    if (typeof HoloPixelLight !== 'undefined' && typeof HoloPixelLight.applyComputedLightMap === 'function') {
      const tileMask = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        tileMask[y * w + x] = isBarrier(cells[y * w + x]) ? 1 : 2;
      }
      const points = [];
      for (const p of map.props) {
        const cx = p.x * tile + 16, cy = p.y * tile + 12;
        if (p.kind.startsWith('shop_')) {
          points.push({ x: cx, y: cy + 10, rx: 92, ry: 74, color: [1.0, 0.87, 0.62], intensity: 0.44, soft: true });
        } else if (p.kind === 'arcade_street_lamp') {
          points.push({ x: cx, y: cy - 8, rx: 88, ry: 76, color: [1.0, 0.86, 0.56], intensity: 0.46, soft: true });
        } else if (p.kind === 'arcade_sign_arch') {
          points.push({ x: cx, y: cy, rx: 120, ry: 86, color: [1.0, 0.90, 0.68], intensity: 0.46, soft: true });
        } else if (p.kind === 'arcade_vending') {
          points.push({ x: cx, y: cy + 6, rx: 56, ry: 50, color: [0.78, 0.95, 1.0], intensity: 0.30, soft: true });
        } else if (p.kind === 'vault_stair_portal') {
          points.push({ x: cx, y: cy + 6, rx: 104, ry: 84, color: [0.46, 0.96, 0.84], intensity: 0.52, soft: true });
        } else if (p.kind === 'vault_artefact_pedestal') {
          points.push({ x: cx, y: cy, rx: 128, ry: 104, color: [0.58, 0.96, 1.0], intensity: 0.62, soft: true });
        } else if (p.kind === 'vault_blade_case') {
          points.push({ x: cx, y: cy, rx: 78, ry: 72, color: [0.48, 0.95, 0.88], intensity: 0.48, soft: true });
        } else if (p.kind === 'vault_magic_brazier') {
          points.push({ x: cx, y: cy - 4, rx: 84, ry: 74, color: [0.54, 0.94, 0.86], intensity: 0.50, soft: true });
        } else if (p.kind === 'vault_broken_portal_frame') {
          points.push({ x: cx, y: cy, rx: 94, ry: 76, color: [0.80, 0.58, 1.0], intensity: 0.50, soft: true });
        } else if (p.kind === 'vault_treasure_chest' || p.kind === 'vault_prop_showcase') {
          points.push({ x: cx, y: cy + 4, rx: 72, ry: 60, color: [1.0, 0.86, 0.52], intensity: 0.38, soft: true });
        }
      }
      // Subtle glow around stairs so player immediately spots entry/exit!
      points.push({
        x: map.upstairs.x * tile + 16, y: map.upstairs.y * tile + 16, rx: 74, ry: 66,
        color: isVault ? [0.76, 0.88, 1.0] : [1.0, 0.92, 0.78], intensity: 0.32, soft: true,
      });
      if (map.downstairs && map.floor === 1) {
        points.push({
          x: map.downstairs.x * tile + 16, y: map.downstairs.y * tile + 16, rx: 74, ry: 66,
          color: [1.0, 0.86, 0.58], intensity: 0.36, soft: true,
        });
      }

      HoloPixelLight.applyComputedLightMap(paint, {
        bounds: { x: 0, y: 0, w: w * tile, h: h * tile },
        ambient: isVault ? [0.68, 0.66, 0.76] : [0.78, 0.74, 0.71],
        tileMask,
        tileCols: w,
        tileRows: h,
        tileSize: tile,
        wallLightGain: 0.78,
        bayerSteps: 5,
        landBloom: 0.16,
        maxAdd: 0.88,
        points,
      });
    }

    present();
  }

  function present() {
    if (!map) return;
    const fullW = map.w * tile, fullH = map.h * tile;
    if (crop.scale === 1) {
      view.width = fullW;
      view.height = fullH;
      view.dataset.zoom = 'overview';
      screen.imageSmoothingEnabled = false;
      screen.drawImage(layer, 0, 0);
    } else {
      const vw = 1472, vh = 1088;
      view.width = vw;
      view.height = vh;
      view.dataset.zoom = 'detail';
      screen.imageSmoothingEnabled = false;
      screen.fillStyle = map.floor === 3 ? '#120e1b' : '#181312';
      screen.fillRect(0, 0, vw, vh);
      const sw = vw / crop.scale, sh = vh / crop.scale;
      const sx = Math.max(0, Math.min(fullW - sw, Math.round(crop.x - sw / 2)));
      const sy = Math.max(0, Math.min(fullH - sh, Math.round(crop.y - sh / 2)));
      screen.drawImage(layer, sx, sy, sw, sh, 0, 0, vw, vh);
    }
  }

  function focusVault(scale = 2) {
    if (!map) return;
    if (map.vault) {
      crop = {
        x: (map.vault.x + map.vault.w / 2) * tile,
        y: (map.vault.y + map.vault.h / 2) * tile,
        scale,
      };
    } else {
      crop = {
        x: (map.w / 2) * tile,
        y: (map.h / 2) * tile,
        scale,
      };
    }
    present();
  }

  const ARCH_LABEL = {
    orc_cavern_market: '지하 대동굴 시장 (Orc:1 · 동굴 오두막 점포)',
    grand_arcade: '대동굴 팔각 성채 아케이드 (상점 5종)',
    courtyard_bazaar: '동굴 요코초 분수 촌락 (개방형 상점 5종)',
    canal_shotengai: '지하 계곡 수로 아케이드 (곡선 운하 + 상점 5종)',
    choke_vault: '돌죽 Elf:$ 킬홀 전당 (팔각 회랑 + 수정 킬홀)',
    blade_gallery: '칼날의 전당 (팔각 회랑 + 춤추는 무기)',
    prism_sanctum: '성수(Starwater) 팔각 소품 전당',
  };

  function updateArchButtons() {
    const host = document.getElementById('arch-bar');
    if (!host) return;
    const list = level === 2 ? HoloArcade.ARCHETYPES_2F : level === 3 ? HoloArcade.ARCHETYPES_3F : [];
    host.hidden = list.length === 0;
    host.innerHTML = '';
    if (!list.length) return;
    const lbl = document.createElement('span');
    lbl.textContent = level === 2 ? '2층 상점가 유형: ' : '3층 소품 전당 유형: ';
    host.append(lbl);
    for (const a of list) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = ARCH_LABEL[a] || a;
      btn.setAttribute('aria-pressed', String(map && map.archetype === a));
      btn.onclick = () => { forceArch = a; rebuild(true); };
      host.append(btn);
    }
  }

  function rebuild(autoFocusVault = false) {
    const seedInput = document.getElementById('seed');
    const seed = (seedInput && seedInput.value.trim()) || 'hologra-01';
    map = HoloArcade.generate(seed, level, forceArch || null);
    render();
    if (autoFocusVault && map.vault) focusVault(2);
    else if (level === 1 && crop.scale > 1) focusVault(2);
    else present();

    document.querySelectorAll('nav [data-floor]').forEach(b => {
      b.setAttribute('aria-pressed', String(Number(b.dataset.floor) === level));
    });
    const vaultBtn = document.getElementById('vault');
    if (vaultBtn) {
      vaultBtn.hidden = !map.vault;
      vaultBtn.textContent = level === 2 ? '2층 메인 상점가 2× 확대' : '3층 소품 전당 2× 확대';
    }
    const doorBtn = document.getElementById('toggle-doors');
    if (doorBtn) doorBtn.textContent = doorsOpen ? '문 닫기' : '문 열기';
    updateArchButtons();

    const shops = map.props.filter(p => p.kind.startsWith('shop_')).length;
    const loaded = Object.keys(forgeMap).length;
    document.getElementById('status').textContent =
      `홀로그라 상점가 ${level}층 · ${ARCH_LABEL[map.archetype] || map.archetype} · ${map.w}×${map.h}칸 · 상점 ${shops}곳 · 문 ${map.doors.length}개 · BFS ${map.valid ? 'OK' : 'FAIL'} · 순정 1× ${loaded}/${ARCADE_FORGE_NAMES.length}종`;

    const params = new URLSearchParams({ seed, floor: String(level) });
    if (forceArch) params.set('vault', forceArch);
    history.replaceState(null, '', '?' + params);
  }

  // Click canvas to zoom 2x around clicked tile or zoom back out
  view.addEventListener('click', e => {
    if (!map) return;
    if (crop.scale === 1) {
      const rect = view.getBoundingClientRect();
      const rx = (e.clientX - rect.left) / rect.width;
      const ry = (e.clientY - rect.top) / rect.height;
      crop = { x: rx * map.w * tile, y: ry * map.h * tile, scale: 2 };
    } else {
      crop = { x: 0, y: 0, scale: 1 };
    }
    present();
  });

  document.querySelectorAll('nav [data-floor]').forEach(btn => {
    btn.onclick = () => {
      level = Number(btn.dataset.floor);
      forceArch = '';
      crop = { x: 0, y: 0, scale: 1 };
      rebuild(level >= 2);
    };
  });
  document.querySelector('form').onsubmit = e => { e.preventDefault(); rebuild(crop.scale > 1); };
  document.getElementById('random').onclick = () => {
    document.getElementById('seed').value = 'hologra-' + Math.floor(Math.random() * 1e6);
    forceArch = '';
    rebuild(crop.scale > 1);
  };
  document.getElementById('overview').onclick = () => { crop = { x: 0, y: 0, scale: 1 }; present(); };
  document.getElementById('vault').onclick = () => focusVault(2);
  document.getElementById('toggle-doors').onclick = () => {
    doorsOpen = !doorsOpen;
    render();
    document.getElementById('toggle-doors').textContent = doorsOpen ? '문 닫기' : '문 열기';
  };

  window.ARCADE_PREVIEW_API = {
    setFloor: (fl, arch = '', seed = null, zoom = 1) => {
      if (seed) document.getElementById('seed').value = seed;
      level = fl;
      forceArch = arch || '';
      crop = { x: 0, y: 0, scale: 1 };
      rebuild(zoom > 1);
      if (zoom > 1) focusVault(zoom);
      return { floor: level, archetype: map.archetype, valid: map.valid, doors: map.doors.length, shops: map.props.filter(p => p.kind.startsWith('shop_')).length };
    },
    setDoorsOpen: open => { doorsOpen = Boolean(open); render(); },
    getForgeCount: () => Object.keys(forgeMap).length,
    getMap: () => map,
  };

  (async () => {
    const q = new URLSearchParams(location.search);
    if (q.get('seed')) document.getElementById('seed').value = q.get('seed').slice(0, 64);
    if (['1', '2', '3'].includes(q.get('floor'))) level = Number(q.get('floor'));
    if (q.get('vault')) forceArch = q.get('vault');
    forgeMap = await loadArcadeForgeSprites();
    await Promise.all(stairs.map(im => im.decode().catch(() => {})));
    rebuild(q.get('view') === 'vault' || level >= 2);
    if (q.get('view') === 'overview') { crop = { x: 0, y: 0, scale: 1 }; present(); }
    window.ARCADE_PREVIEW_READY = true;
  })();
})();
