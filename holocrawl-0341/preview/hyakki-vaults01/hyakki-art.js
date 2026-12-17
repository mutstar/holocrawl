// Nakiri Ayame's Hyakki Castle 1-3F Renderer (DCSS 0.34.1 Vaults Equivalent · Sengoku Fortress)
// Dual 6.3 seamless castle wall suites (1-2F Shikkui White Plaster & Kawara + 3F Tenshukaku Black-Lacquer Iron Keep)
// + Seamless Horizontal & Vertical Backlit Shoji Lattice Walls (0px coping/rail fusion, T-junction piers, 90-deg inner corners)
// + 28x31 Arched Castle & Gold-Leaf Fusuma Doors (HoloPortalDoorFit), Locked 50px 2-Head SD Nakiri Ayame Statues,
// HoloWater (lagoon castle moat), PixelCore 2D Lighting (Karma Crimson + Shiranui Cyan Onibi + Silver Rune Glow).
(() => {
  const tile = 32;
  const view = document.querySelector('canvas');
  const screen = view.getContext('2d');
  const layer = document.createElement('canvas');
  const paint = layer.getContext('2d');

  let level = 3;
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
    if (x < 0 || y < 0 || x >= map.w || y >= map.h) return HoloHyakki.WALL;
    return map.cells[y * map.w + x];
  }

  function isBarrier(t) { return t === HoloHyakki.WALL || t === HoloHyakki.SHOJI; }
  function isBuiltConn(t) { return t === HoloHyakki.WALL || t === HoloHyakki.SHOJI || t === HoloHyakki.DOOR; }
  function isVertDoorAt(x, y) {
    if (cellAt(x, y) !== HoloHyakki.DOOR) return false;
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

  // Ishigaki Castle Courtyard Cut Stone Flagstones (128x128)
  const stoneAtlas = makeAtlas(g => {
    g.fillStyle = '#3b3e47';
    g.fillRect(0, 0, 128, 128);
    const tones = ['#424650', '#3a3d46', '#464a54', '#383b44'];
    for (let r = 0; r < 4; r++) {
      const off = (r & 1) ? 16 : 0;
      for (let c = -1; c < 5; c++) {
        const x0 = c * 32 + off, y0 = r * 32;
        const h = hash2(c + 9, r + 9, 41);
        g.fillStyle = tones[h % tones.length];
        g.fillRect(x0 + 1, y0 + 1, 30, 30);
        g.fillStyle = '#282a32';
        g.fillRect(x0, y0, 32, 1);
        g.fillRect(x0, y0, 1, 32);
        g.fillStyle = '#525763';
        g.fillRect(x0 + 2, y0 + 1, 28, 1);
      }
    }
  });

  // 3F Dark Slate-Obsidian Tenshukaku Castle Courtyard Stone (128x128)
  const keepStoneAtlas = makeAtlas(g => {
    g.fillStyle = '#2b2833';
    g.fillRect(0, 0, 128, 128);
    const tones = ['#312d3a', '#292631', '#353140', '#27242e'];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x0 = c * 32, y0 = r * 32;
        const h = hash2(c + 5, r + 5, 113);
        g.fillStyle = tones[h % tones.length];
        g.fillRect(x0 + 1, y0 + 1, 30, 30);
        g.fillStyle = '#1b1822';
        g.fillRect(x0, y0, 32, 1);
        g.fillRect(x0, y0, 1, 32);
        g.fillStyle = '#403b4c';
        g.fillRect(x0 + 2, y0 + 1, 28, 1);
      }
    }
  });

  // Polished Hinoki Cedar Castle Corridor Planks (128x128)
  const cedarAtlas = makeAtlas(g => {
    g.fillStyle = '#573e2d';
    g.fillRect(0, 0, 128, 128);
    const tones = ['#5e4432', '#553d2c', '#634836', '#513929'];
    for (let r = 0; r < 8; r++) {
      const y0 = r * 16;
      const off = (r & 1) ? 32 : 0;
      for (let c = -1; c < 3; c++) {
        const x0 = c * 64 + off;
        const h = hash2(c + 7, r + 7, 73);
        g.fillStyle = tones[h % tones.length];
        g.fillRect(x0 + 1, y0 + 1, 62, 14);
        g.fillStyle = '#38261b';
        g.fillRect(x0, y0, 64, 1);
        g.fillRect(x0, y0, 1, 16);
        g.fillStyle = '#735641';
        g.fillRect(x0 + 2, y0 + 1, 60, 1);
      }
    }
  });

  // Traditional Sengoku Woven Rush Tatami Mats with Crimson-Gold Brocade Borders (128x128)
  const tatamiAtlas = makeAtlas(g => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x0 = c * 32, y0 = r * 32;
        const alt = ((r + c) & 1) === 0;
        g.fillStyle = alt ? '#565d44' : '#4d543e';
        g.fillRect(x0, y0, 32, 32);
        // Subtle woven rush grain lines
        g.fillStyle = alt ? '#60684c' : '#565e46';
        for (let i = 4; i < 28; i += 4) {
          if (alt) g.fillRect(x0 + 3, y0 + i, 26, 1);
          else g.fillRect(x0 + i, y0 + 3, 1, 26);
        }
        // Dark crimson-brocade tatami border (`heri`) with delicate gold corner stitch
        g.fillStyle = '#301a1e';
        g.fillRect(x0, y0, 32, 2);
        g.fillRect(x0, y0 + 30, 32, 2);
        g.fillRect(x0, y0, 2, 32);
        g.fillRect(x0 + 30, y0, 2, 32);
        g.fillStyle = '#70242c';
        g.fillRect(x0 + 1, y0 + 1, 30, 1);
        g.fillRect(x0 + 1, y0 + 1, 1, 30);
        g.fillStyle = '#b58d3c';
        g.fillRect(x0 + 1, y0 + 1, 2, 2);
      }
    }
  });

  function drawWallAO(x, y) {
    const px = x * tile, py = y * tile;
    const wN = isBarrier(cellAt(x, y - 1));
    const wW = isBarrier(cellAt(x - 1, y));
    const wNW = isBarrier(cellAt(x - 1, y - 1));
    if (wN) {
      box('rgba(10, 8, 12, 0.42)', px, py, 32, 3);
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
    const isKeep = map.floor === 3;
    const atlas = kind === HoloHyakki.TATAMI
      ? tatamiAtlas
      : kind === HoloHyakki.PLAZA
        ? cedarAtlas
        : (isKeep ? keepStoneAtlas : stoneAtlas);
    paint.drawImage(atlas, sx, sy, 32, 32, px, py, 32, 32);

    if (kind === HoloHyakki.CARPET) {
      const cN = cellAt(x, y - 1) === HoloHyakki.CARPET;
      const cS = cellAt(x, y + 1) === HoloHyakki.CARPET;
      const cW = cellAt(x - 1, y) === HoloHyakki.CARPET;
      const cE = cellAt(x + 1, y) === HoloHyakki.CARPET;
      const x0 = cW ? 0 : 4, x1 = cE ? 32 : 28;
      const y0 = cN ? 0 : 4, y1 = cS ? 32 : 28;
      box('#54161e', px + x0, py + y0, x1 - x0, y1 - y0);
      box('#7a202b', px + x0 + (cW ? 0 : 1), py + y0 + (cN ? 0 : 1), (x1 - x0) - (cW ? 0 : 1) - (cE ? 0 : 1), (y1 - y0) - (cN ? 0 : 1) - (cS ? 0 : 1));
      if (!cW) box('#d9a844', px + x0 + 2, py + y0 + (cN ? 0 : 2), 2, (y1 - y0) - (cN ? 0 : 2) - (cS ? 0 : 2));
      if (!cE) box('#d9a844', px + x1 - 4, py + y0 + (cN ? 0 : 2), 2, (y1 - y0) - (cN ? 0 : 2) - (cS ? 0 : 2));
      if (!cN) box('#d9a844', px + x0 + (cW ? 0 : 2), py + y0 + 2, (x1 - x0) - (cW ? 0 : 2) - (cE ? 0 : 2), 2);
      if (!cS) box('#d9a844', px + x0 + (cW ? 0 : 2), py + y1 - 4, (x1 - x0) - (cW ? 0 : 2) - (cE ? 0 : 2), 2);
      box('#a82e3b', px + 14, py + 14, 4, 4);
      box('#e5be62', px + 15, py + 15, 2, 2);
    } else if (kind === HoloHyakki.BRIDGE) {
      // Vermilion-lacquer Sengoku Taiko Castle Bridge!
      const bW = cellAt(x - 1, y) === HoloHyakki.BRIDGE;
      const bE = cellAt(x + 1, y) === HoloHyakki.BRIDGE;
      const bN = cellAt(x, y - 1) === HoloHyakki.BRIDGE;
      const bS = cellAt(x, y + 1) === HoloHyakki.BRIDGE;
      box('#3a261a', px, py, 32, 32);
      for (let py2 = 0; py2 < 32; py2 += 6) {
        box('#734d34', px + 1, py + py2 + 1, 30, 4);
        box('#8a6044', px + 1, py + py2 + 1, 30, 1);
        box('#472e1f', px + 1, py + py2 + 5, 30, 1);
      }
      // Iconic vermilion-lacquer & gold giboshi castle bridge rails along moat edges!
      if (!bW && cellAt(x - 1, y) === HoloHyakki.WATER) {
        box('#1c1214', px, py, 4, 32);
        box('#b82832', px + 1, py, 2, 32);
        box('#e5b950', px + 1, py + 14, 2, 4);
      }
      if (!bE && cellAt(x + 1, y) === HoloHyakki.WATER) {
        box('#1c1214', px + 28, py, 4, 32);
        box('#b82832', px + 29, py, 2, 32);
        box('#e5b950', px + 29, py + 14, 2, 4);
      }
      if (!bN && cellAt(x, y - 1) === HoloHyakki.WATER) {
        box('#1c1214', px, py, 32, 4);
        box('#b82832', px, py + 1, 32, 2);
        box('#e5b950', px + 14, py + 1, 4, 2);
      }
      if (!bS && cellAt(x, y + 1) === HoloHyakki.WATER) {
        box('#1c1214', px, py + 28, 32, 4);
        box('#b82832', px, py + 29, 32, 2);
        box('#e5b950', px + 14, py + 29, 4, 2);
      }
    }
    drawWallAO(x, y);
  }

  // Unified 4-Way 6.3 Seamless Castle Wall + Backlit Shoji Lattice + Door Autotiler!
  function drawBuiltBarrierTile(x, y, t) {
    const px = x * tile, py = y * tile;
    const isKeep = map.floor === 3;
    const isShoji = t === HoloHyakki.SHOJI;
    const facePrefix = isKeep ? 'wall_keep' : 'wall_castle';
    const vertPrefix = isKeep ? 'wall_keep_vert' : 'wall_castle_vert';
    const roofVoid = isKeep ? '#14111a' : '#1b1c26';
    const rimOut = '#110e15';
    const rimHi = isKeep ? '#efc45e' : '#df575c';
    const rimMid = isKeep ? '#a82c36' : '#8f242c';
    const rimLo = isKeep ? '#4a1c24' : '#3a222b';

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
    const openW = !bW;
    const openE = !bE;

    const openSW = !isBarrier(cellAt(x - 1, y + 1)) && !isVertDoorAt(x - 1, y + 1);
    const openSE = !isBarrier(cellAt(x + 1, y + 1)) && !isVertDoorAt(x + 1, y + 1);
    const openNW = !isBarrier(cellAt(x - 1, y - 1)) && !isVertDoorAt(x - 1, y - 1);
    const openNE = !isBarrier(cellAt(x + 1, y - 1)) && !isVertDoorAt(x + 1, y - 1);

    const tx = ((x % 3) + 3) % 3;
    const ty = ((y % 3) + 3) % 3;
    const fImg = forgeMap[isShoji ? `wall_shoji_${tx}` : `${facePrefix}_${tx}`];
    const vImg = forgeMap[`${vertPrefix}_${ty}`];
    const svImg = forgeMap[`wall_shoji_vert_${ty}`];

    const verticalShoji = isShoji && (bN || bS) && !bW && !bE;
    const showFace = openS && !verticalShoji && !southIsVertDoor;

    const drawTopCoping6 = () => {
      box(rimOut, px, py, 32, 6);
      box(rimHi, px, py + 1, 32, 1);
      box(rimMid, px, py + 2, 32, 2);
      box(rimLo, px, py + 4, 32, 1);
    };

    // 1. HORIZONTAL SOUTH-FACING WALL OR BACKLIT SHOJI SCREEN (0px coping step!)
    if (showFace) {
      box(roofVoid, px, py, 32, 32);
      drawTopCoping6();
      if (fImg) {
        paint.drawImage(fImg, 0, 0, Math.min(32, fImg.naturalWidth), Math.min(26, fImg.naturalHeight), px, py + 6, 32, 26);
      } else {
        box(isShoji ? '#d9bc7a' : (isKeep ? '#282230' : '#d6cfc2'), px, py + 6, 32, 26);
      }
      box(rimOut, px, py + 31, 32, 1);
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

    // 2. VERTICAL BACKLIT SHOJI LATTICE COLUMN
    if (isShoji) {
      if (svImg) {
        paint.drawImage(svImg, 0, 0, 32, 32, px, py, 32, 32);
      } else {
        box('#c9a864', px, py, 32, 32);
      }
      if (openN) {
        box(rimOut, px, py, 32, 1);
        box(rimHi, px + 1, py + 1, 30, 1);
        box(rimMid, px + 1, py + 2, 30, 2);
      }
      return;
    }

    // 3. SOLID WALL ROOF / VERTICAL PARAPET / T-JUNCTION PIER / INNER CORNER
    box(roofVoid, px, py, 32, 32);

    // 3A. Freestanding 1-tile-wide vertical wall column
    if (openW && openE && vImg) {
      paint.drawImage(vImg, 0, 0, 32, 32, px, py, 32, 32);
      if (openN) {
        box(rimOut, px, py, 32, 1);
        box(rimHi, px + 1, py + 1, 30, 1);
        box(rimMid, px + 1, py + 2, 30, 2);
      }
      return;
    }

    // 3B. Sculpted South-Branching T-Junction Pier & 1-Tile Convex NW/NE Castle Box Corners!
    // Matches the 6px top coping of adjacent horizontal walls AND feeds the exact 32x26 vertical Kawara/iron parapet straight down!
    const westShowsFace = isBarrier(wCell) && openSW;
    const eastShowsFace = isBarrier(eCell) && openSE;
    const isTBranch = bW && bE && bS && westShowsFace && eastShowsFace;
    const isNWBoxCorner = openN && openW && bE && bS && eastShowsFace;
    const isNEBoxCorner = openN && openE && bW && bS && westShowsFace;
    if ((isTBranch || isNWBoxCorner || isNEBoxCorner) && vImg) {
      drawTopCoping6();
      paint.drawImage(vImg, 0, 6, 32, 26, px, py + 6, 32, 26);
      box(rimOut, px + 5, py + 5, 22, 1);
      if (isNWBoxCorner) {
        box(rimOut, px, py, 1, 32);
        box(rimHi, px + 1, py + 1, 1, 5);
      }
      if (isNEBoxCorner) {
        box(rimOut, px + 31, py, 1, 32);
        box(rimLo, px + 30, py + 1, 1, 5);
      }
      return;
    }

    // 3C. Exposed West or East edge of a wider solid wall block
    const railW = 6;
    if (openW && vImg) {
      paint.drawImage(vImg, 0, 0, railW, 32, px, py, railW, 32);
      box(rimOut, px + railW, py, 1, 32);
    }
    if (openE && vImg) {
      paint.drawImage(vImg, 32 - railW, 0, railW, 32, px + (32 - railW), py, railW, 32);
      box(rimOut, px + (31 - railW), py, 1, 32);
    }
    if (!openW && openSW && westShowsFace && vImg) {
      paint.drawImage(vImg, 0, 6, railW, 26, px, py + 6, railW, 26);
      box(rimOut, px + railW, py + 6, 1, 26);
      box(rimOut, px, py, railW + 1, 6);
      box(rimHi, px, py + 1, railW - 1, 1);
      box(rimMid, px, py + 2, railW - 1, 2);
      box(rimLo, px, py + 4, railW - 1, 1);
    }
    if (!openE && openSE && eastShowsFace && vImg) {
      paint.drawImage(vImg, 32 - railW, 6, railW, 26, px + (32 - railW), py + 6, railW, 26);
      box(rimOut, px + (31 - railW), py + 6, 1, 26);
      box(rimOut, px + (31 - railW), py, railW + 1, 6);
      box(rimHi, px + (33 - railW), py + 1, railW - 1, 1);
      box(rimMid, px + (33 - railW), py + 2, railW - 1, 2);
      box(rimLo, px + (33 - railW), py + 4, railW - 1, 1);
    }

    // 3D. Exposed North edge of solid wall block
    if (openN) {
      box(rimOut, px, py, 32, 5);
      box(rimHi, px + (openW ? 1 : 0), py + 1, 32 - (openW ? 1 : 0) - (openE ? 1 : 0), 1);
      box(rimMid, px + (openW ? 1 : 0), py + 2, 32 - (openW ? 1 : 0) - (openE ? 1 : 0), 2);
      box(rimLo, px + (openW ? 1 : 0), py + 4, 32 - (openW ? 1 : 0) - (openE ? 1 : 0), 1);
    }

    // 3E. Clean 90-degree Inner-Corner Elbows & Shoji Receiving Sill
    if (!openN && nCell === HoloHyakki.SHOJI) {
      if (vImg) paint.drawImage(vImg, 5, 0, 22, 5, px + 5, py, 22, 5);
      box(rimOut, px + 4, py, 24, 1);
      box(rimHi, px + 5, py + 1, 22, 1);
      box(rimMid, px + 5, py + 2, 22, 2);
      box(rimOut, px + 4, py + 4, 24, 1);
    }
    if (!openN && !openW && openNW) {
      box(rimOut, px, py, 5, 5);
      box(rimHi, px, py + 1, 3, 1);
      box(rimMid, px, py + 2, 3, 2);
      box(rimLo, px, py + 4, 4, 1);
      box(rimHi, px + 1, py, 1, 3);
      box(rimMid, px + 2, py, 2, 3);
    }
    if (!openN && !openE && openNE) {
      box(rimOut, px + 27, py, 5, 5);
      box(rimHi, px + 29, py + 1, 3, 1);
      box(rimMid, px + 29, py + 2, 3, 2);
      box(rimLo, px + 28, py + 4, 4, 1);
      box(rimHi, px + 30, py, 1, 3);
      box(rimMid, px + 29, py, 2, 3);
    }

    // 3F. Subtle Kawara roof tile ridge tick inside thick castle roof blocks
    if (!openN && !openW && !openE && nCell !== HoloHyakki.SHOJI) {
      const h = hash2(x, y, 607);
      if (h % 4 === 0) {
        box(isKeep ? '#211c2b' : '#262836', px + 4, py + 15, 24, 1);
        box(isKeep ? '#211c2b' : '#262836', px + 15, py + 4, 1, 24);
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
    paint.fillStyle = 'rgba(10, 8, 12, 0.36)';
    paint.fillRect(dx + 1, dy + img.naturalHeight - 1, Math.max(2, img.naturalWidth - 2), 2);
    paint.drawImage(img, dx, dy);
  }

  function drawProp(p) {
    const img = forgeMap[p.kind];
    if (!img) return;
    const cx = p.x * tile + 16;
    if (p.flat) {
      const dx = Math.round(cx - img.naturalWidth / 2);
      const dy = Math.round(p.y * tile + 16 - img.naturalHeight / 2);
      paint.drawImage(img, dx, dy);
      return;
    }
    const bottomY = p.y * tile + 30;
    const dx = Math.round(cx - img.naturalWidth / 2);
    const dy = Math.round(bottomY - img.naturalHeight);
    const sw = Math.max(10, img.naturalWidth - 6);
    paint.fillStyle = 'rgba(10, 8, 12, 0.44)';
    paint.fillRect(Math.round(cx - sw / 2), bottomY - 2, sw, 4);
    paint.drawImage(img, dx, dy);
  }

  function render() {
    if (!map) return;
    const { w, h, cells } = map;
    layer.width = w * tile;
    layer.height = h * tile;
    paint.imageSmoothingEnabled = false;
    const isKeep = map.floor === 3;

    // 1. Base Floor / Moat Water / Castle Wall / Backlit Shoji pass
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = cells[y * w + x];
        if (t === HoloHyakki.WATER) {
          if (typeof HoloWater !== 'undefined' && typeof HoloWater.drawTile === 'function') {
            const kAt = (nx, ny) => cellAt(nx, ny) === HoloHyakki.WATER ? 'deep' : 'land';
            const nb = {
              n: kAt(x, y - 1), s: kAt(x, y + 1), w: kAt(x - 1, y), e: kAt(x + 1, y),
              nw: kAt(x - 1, y - 1), ne: kAt(x + 1, y - 1), sw: kAt(x - 1, y + 1), se: kAt(x + 1, y + 1),
            };
            HoloWater.drawTile(paint, 'deep', x, y, nb, x * tile, y * tile, { theme: 'lagoon' });
          } else {
            box('#1f4c63', x * tile, y * tile, 32, 32);
          }
          // Stone Ishigaki moat curb along dry edges
          const wN = cellAt(x, y - 1) === HoloHyakki.WATER;
          const wS = cellAt(x, y + 1) === HoloHyakki.WATER;
          const wW = cellAt(x - 1, y) === HoloHyakki.WATER;
          const wE = cellAt(x + 1, y) === HoloHyakki.WATER;
          if (!wN) box('#2c2f38', x * tile, y * tile, 32, 2);
          if (!wS) box('#2c2f38', x * tile, y * tile + 30, 32, 2);
          if (!wW) box('#2c2f38', x * tile, y * tile, 2, 32);
          if (!wE) box('#2c2f38', x * tile + 30, y * tile, 2, 32);
        } else if (t === HoloHyakki.WALL || t === HoloHyakki.SHOJI) {
          drawBuiltBarrierTile(x, y, t);
        } else {
          drawFloorTile(x, y, t);
        }
      }
    }

    // 2. Fitted Arched 6.3 Castle Gates & Gold-Leaf Fusuma Doors (0px spandrel seal!)
    const vertPrefix = isKeep ? 'wall_keep_vert' : 'wall_castle_vert';
    for (const d of map.doors) {
      const doorImg = d.kind === 'fusuma'
        ? (doorsOpen ? forgeMap.fusuma_door_open : forgeMap.fusuma_door_closed)
        : (doorsOpen ? forgeMap.castle_door_open : forgeMap.castle_door_closed);
      if (typeof HoloPortalDoorFit !== 'undefined' && doorImg) {
        const ty = ((d.y % 3) + 3) % 3;
        const northIsShoji = cellAt(d.x, d.y - 1) === HoloHyakki.SHOJI;
        HoloPortalDoorFit.drawFittedDoor(paint, layer, d.x, d.y, doorImg, {
          isVert: d.vert,
          isOpen: doorsOpen,
          vimg: northIsShoji ? forgeMap[`wall_shoji_vert_${ty}`] : forgeMap[`${vertPrefix}_${ty}`],
        });
      }
    }

    // 3. Wall-mounted Oni War Masks
    for (const wp of map.wallProps) drawWallProp(wp);

    // 4. Flat Floor Crest Medallions (`shogun_floor_crest`)
    for (const p of map.props) if (p.flat) drawProp(p);

    // 5. Shared 6.3 Stairs (< upstairs x3 on 3F Vaults:5, > downstairs on 1-2F!)
    if (stairs[0].complete && stairs[0].naturalWidth > 0) {
      for (const up of map.upstairs) paint.drawImage(stairs[0], up.x * tile, up.y * tile);
    }
    if (map.downstairs && stairs[1].complete && stairs[1].naturalWidth > 0) {
      paint.drawImage(stairs[1], map.downstairs.x * tile, map.downstairs.y * tile);
    }

    // 6. Y-sorted Standing 6.3 Props & Locked 50px SD Nakiri Ayame Statues
    const standing = map.props.filter(p => !p.flat).sort((a, b) => a.y - b.y || a.x - b.x);
    for (const p of standing) drawProp(p);

    // 7. PixelCore 2D Computed Lighting (Karma Crimson + Shiranui Cyan Onibi + Silver Rune + Lanterns!)
    if (typeof HoloPixelLight !== 'undefined' && typeof HoloPixelLight.applyComputedLightMap === 'function') {
      const tileMask = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        tileMask[y * w + x] = isBarrier(cells[y * w + x]) ? 1 : 2;
      }
      const points = [];
      for (const p of map.props) {
        const cx = p.x * tile + 16, cy = p.y * tile + 12;
        if (p.kind === 'onibi_brazier_karma') {
          points.push({ x: cx, y: cy - 4, rx: 96, ry: 84, color: [1.0, 0.36, 0.30], intensity: 0.54, soft: true });
        } else if (p.kind === 'onibi_brazier_shiranui') {
          points.push({ x: cx, y: cy - 4, rx: 96, ry: 84, color: [0.36, 0.88, 1.0], intensity: 0.54, soft: true });
        } else if (p.kind === 'hyakki_rune_shrine') {
          points.push({ x: cx, y: cy - 6, rx: 148, ry: 122, color: [0.84, 0.96, 1.0], intensity: 0.68, soft: true });
        } else if (p.kind === 'castle_lantern_stone' || p.kind === 'poyoyo_lantern_statue') {
          points.push({ x: cx, y: cy - 4, rx: 82, ry: 72, color: [1.0, 0.84, 0.54], intensity: 0.42, soft: true });
        } else if (p.kind === 'tomb_crypt_gate') {
          points.push({ x: cx, y: cy, rx: 92, ry: 76, color: [0.44, 0.78, 1.0], intensity: 0.48, soft: true });
        } else if (p.kind === 'ayame_statue_default' || p.kind === 'ayame_statue_kimono') {
          points.push({ x: cx, y: cy - 6, rx: 68, ry: 60, color: [1.0, 0.86, 0.76], intensity: 0.30, soft: true });
        }
      }
      for (const up of map.upstairs) {
        points.push({ x: up.x * tile + 16, y: up.y * tile + 16, rx: 88, ry: 76, color: [1.0, 0.90, 0.74], intensity: 0.38, soft: true });
      }
      if (map.downstairs) {
        points.push({ x: map.downstairs.x * tile + 16, y: map.downstairs.y * tile + 16, rx: 80, ry: 72, color: [1.0, 0.76, 0.48], intensity: 0.40, soft: true });
      }

      HoloPixelLight.applyComputedLightMap(paint, {
        bounds: { x: 0, y: 0, w: w * tile, h: h * tile },
        ambient: isKeep ? [0.66, 0.63, 0.70] : [0.76, 0.73, 0.72],
        tileMask,
        tileCols: w,
        tileRows: h,
        tileSize: tile,
        wallLightGain: 0.80,
        bayerSteps: 5,
        landBloom: 0.16,
        maxAdd: 0.90,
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
      screen.fillStyle = '#120f16';
      screen.fillRect(0, 0, vw, vh);
      const sw = vw / crop.scale, sh = vh / crop.scale;
      const sx = Math.max(0, Math.min(fullW - sw, Math.round(crop.x - sw / 2)));
      const sy = Math.max(0, Math.min(fullH - sh, Math.round(crop.y - sh / 2)));
      screen.drawImage(layer, sx, sy, sw, sh, 0, 0, vw, vh);
    }
  }

  function focusAt(tx, ty, scale = 2) {
    crop = { x: (tx + 0.5) * tile, y: (ty + 0.5) * tile, scale };
    present();
  }

  const ARCH_LABEL = {
    vaults_ring: '돌죽 Vaults 외성 순환 회랑 + 해자 본성 (Ring)',
    vaults_omnicross: '돌죽 Vaults 대십자 회랑 + 사방 병영 (Omnicross)',
    vaults_omnigrid: '돌죽 Vaults 3×3 대칭 9방 성곽 (Omnigrid)',
    mixed: '천수각 사방 포위전 · 4분면 혼합 (DCSS Vaults:$ 정통)',
    classical_cross: '4분면 통일 · 이중 성곽 천수각 (Classical Cross)',
    classical_diamond: '4분면 통일 · 무사 기둥 미궁 (Classical Diamond)',
    moat_citadel: '4분면 통일 · 해자 천수각 섬 요새 (Moat Citadel)',
  };

  function updateArchButtons() {
    const host = document.getElementById('arch-bar');
    if (!host) return;
    const list = level === 3 ? HoloHyakki.ARCHETYPES_3F : HoloHyakki.ARCHETYPES_12F;
    host.hidden = list.length === 0;
    host.innerHTML = '';
    const lbl = document.createElement('span');
    lbl.textContent = level === 3 ? '3층 4분면 유형: ' : `${level}층 성곽 유형: `;
    host.append(lbl);
    for (const a of list) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = ARCH_LABEL[a] || a;
      btn.setAttribute('aria-pressed', String(map && map.archetype === a));
      btn.onclick = () => { forceArch = a; rebuild(crop.scale > 1); };
      host.append(btn);
    }
  }

  function rebuild(autoFocus = false) {
    const seedInput = document.getElementById('seed');
    const seed = (seedInput && seedInput.value.trim()) || 'ayame-01';
    map = HoloHyakki.generate(seed, level, forceArch || null);
    render();
    if (autoFocus && map.focus) focusAt(map.focus.x, map.focus.y, 2);
    else present();

    document.querySelectorAll('nav [data-floor]').forEach(b => {
      b.setAttribute('aria-pressed', String(Number(b.dataset.floor) === level));
    });
    const mainBtn = document.getElementById('focus-main');
    if (mainBtn) {
      mainBtn.textContent = level === 3 ? '중앙 강하 포위전 2× 확대' : '핵심 성곽 2× 확대';
    }
    const runeBtn = document.getElementById('focus-rune');
    if (runeBtn) runeBtn.hidden = !map.runePos;
    const doorBtn = document.getElementById('toggle-doors');
    if (doorBtn) doorBtn.textContent = doorsOpen ? '성문·후스마 닫기' : '성문·후스마 열기';
    updateArchButtons();

    const loaded = Object.keys(forgeMap).length;
    const runeTag = map.runePos ? ` · 은빛 룬 위치: ${['NW', 'NE', 'SW', 'SE'][map.runeQuad]} 분면` : '';
    document.getElementById('status').textContent =
      `백귀성 ${level}층 · ${ARCH_LABEL[map.archetype] || map.archetype} · ${map.w}×${map.h}칸 · 문 ${map.doors.length}개${runeTag} · BFS ${map.valid ? 'OK' : 'FAIL'} · 순정 1× ${loaded}/${HYAKKI_FORGE_NAMES.length}종`;

    const params = new URLSearchParams({ seed, floor: String(level) });
    if (forceArch) params.set('arch', forceArch);
    if (crop.scale > 1) params.set('view', 'detail');
    history.replaceState(null, '', `?${params}`);
  }

  window.HYAKKI_PREVIEW_API = {
    setFloor(fl, arch = '', seed = null, zoomScale = 1) {
      level = Number(fl) || 1;
      forceArch = arch || '';
      if (seed) document.getElementById('seed').value = seed;
      crop.scale = zoomScale;
      rebuild(zoomScale > 1);
      return {
        floor: level,
        archetype: map.archetype,
        valid: map.valid,
        doors: map.doors.length,
        runeQuad: map.runeQuad,
      };
    },
    focusRune(scale = 2) {
      if (map && map.runePos) focusAt(map.runePos.x, map.runePos.y, scale);
    },
    focusCenter(scale = 2) {
      if (map && map.focus) focusAt(map.focus.x, map.focus.y, scale);
    },
    setDoorsOpen(flag) {
      doorsOpen = Boolean(flag);
      render();
    },
    getForgeCount() {
      return Object.keys(forgeMap).length;
    },
  };

  async function boot() {
    const q = new URLSearchParams(location.search);
    if (q.get('seed')) document.getElementById('seed').value = q.get('seed');
    if (q.get('floor')) level = Math.max(1, Math.min(3, Number(q.get('floor')) || 3));
    if (q.get('arch')) forceArch = q.get('arch');
    const wantDetail = q.get('view') === 'detail';

    forgeMap = await loadHyakkiForgeSprites();
    await Promise.all(stairs.map(im => im.complete ? null : new Promise(r => { im.onload = r; im.onerror = r; })));

    document.querySelectorAll('nav [data-floor]').forEach(btn => {
      btn.onclick = () => { level = Number(btn.dataset.floor); forceArch = ''; crop.scale = 1; rebuild(false); };
    });
    document.querySelector('form').onsubmit = e => { e.preventDefault(); rebuild(crop.scale > 1); };
    document.getElementById('random').onclick = () => {
      document.getElementById('seed').value = 'ayame-' + Math.floor(1000 + Math.random() * 9000);
      rebuild(crop.scale > 1);
    };
    document.getElementById('overview').onclick = () => { crop.scale = 1; present(); };
    document.getElementById('focus-main').onclick = () => { if (map && map.focus) focusAt(map.focus.x, map.focus.y, 2); };
    document.getElementById('focus-rune').onclick = () => { if (map && map.runePos) focusAt(map.runePos.x, map.runePos.y, 2); };
    document.getElementById('toggle-doors').onclick = () => {
      doorsOpen = !doorsOpen;
      render();
      document.getElementById('toggle-doors').textContent = doorsOpen ? '성문·후스마 닫기' : '성문·후스마 열기';
    };
    view.onclick = e => {
      if (crop.scale > 1) { crop.scale = 1; present(); return; }
      const rect = view.getBoundingClientRect();
      const rx = (e.clientX - rect.left) / rect.width;
      const ry = (e.clientY - rect.top) / rect.height;
      crop = { x: rx * map.w * tile, y: ry * map.h * tile, scale: 2 };
      present();
    };

    crop.scale = wantDetail ? 2 : 1;
    rebuild(wantDetail);
    window.HYAKKI_PREVIEW_READY = true;
  }

  boot();
})();
