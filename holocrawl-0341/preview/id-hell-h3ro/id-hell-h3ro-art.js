// ID Gen 3 holoh3ro Gehenna + Cocytus Hell (1-3F · 80x70 DCSS Scale) Renderer
// True Dual-Element 6.3 Pure-1x Renderer:
//   - 1F Gehenna: Kaela Volcanic Basalt Forge + bubbling HoloWater lava + molten-gold coping
//   - 2F Cocytus: Kobo Storm-Ice Glacier + Zeta Silver-Cyan Storm-Laser Glass killholes + HoloWater glacial
//   - 3F Hell:$:  True West Gehenna (Forge/Lava) vs East Cocytus (Glacier/Ice/Spy) split converging at the Elemental Citadel!
(() => {
  const tile = 32;
  const view = document.querySelector('canvas');
  const screen = view.getContext('2d');
  const layer = document.createElement('canvas');
  const paint = layer.getContext('2d');

  const G = window.HoloIdH3ro;
  let level = 1;
  let forceArch = '';
  let doorsOpen = false;
  let map = null;
  let crop = { x: 0, y: 0, scale: 1 };
  let forgeMap = {};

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
    if (x < 0 || y < 0 || x >= map.w || y >= map.h) return G.WALL;
    return map.cells[y * map.w + x];
  }

  function zoneAt(x) {
    if (map.floor === 1) return 'forge';
    if (map.floor === 2) return 'glacier';
    const mid = Math.floor(map.w / 2);
    if (x < mid) return 'forge';
    if (x > mid) return 'glacier';
    return 'neutral';
  }

  function isGlacierZone(x) {
    return zoneAt(x) === 'glacier';
  }

  function isBarrier(t) { return t === G.WALL || t === G.GLASS; }
  function isBuiltConn(t) { return t === G.WALL || t === G.GLASS || t === G.DOOR; }
  function isVertDoorAt(x, y) {
    if (cellAt(x, y) !== G.DOOR) return false;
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

  // 1F Gehenna Scorched Volcanic Basalt Forge Flagstones (128x128)
  const forgeStoneAtlas = makeAtlas(g => {
    g.fillStyle = '#332629';
    g.fillRect(0, 0, 128, 128);
    const tones = ['#3d2d30', '#332629', '#453437', '#2b2023'];
    for (let r = 0; r < 4; r++) {
      const off = (r & 1) ? 16 : 0;
      for (let c = -1; c < 5; c++) {
        const x0 = c * 32 + off, y0 = r * 32;
        const h = hash2(c + 11, r + 7, 41);
        g.fillStyle = tones[h % tones.length];
        g.fillRect(x0 + 1, y0 + 1, 30, 30);
        g.fillStyle = '#1e1517';
        g.fillRect(x0, y0, 32, 1);
        g.fillRect(x0, y0, 1, 32);
        g.fillStyle = '#5c464a';
        g.fillRect(x0 + 2, y0 + 1, 28, 1);
        if (h % 6 === 0) {
          g.fillStyle = '#b54a1d';
          g.fillRect(x0 + 11, y0 + 21, 5, 1);
        }
      }
    }
  });

  // 2F Cocytus Frosted Cobalt-Ice Stone Flagstones (128x128)
  const glacierStoneAtlas = makeAtlas(g => {
    g.fillStyle = '#253954';
    g.fillRect(0, 0, 128, 128);
    const tones = ['#2c4466', '#253954', '#334e75', '#20324a'];
    for (let r = 0; r < 4; r++) {
      const off = (r & 1) ? 16 : 0;
      for (let c = -1; c < 5; c++) {
        const x0 = c * 32 + off, y0 = r * 32;
        const h = hash2(c + 19, r + 13, 83);
        g.fillStyle = tones[h % tones.length];
        g.fillRect(x0 + 1, y0 + 1, 30, 30);
        g.fillStyle = '#152236';
        g.fillRect(x0, y0, 32, 1);
        g.fillRect(x0, y0, 1, 32);
        g.fillStyle = '#4e77ab';
        g.fillRect(x0 + 2, y0 + 1, 28, 1);
        if (h % 5 === 0) {
          g.fillStyle = '#8ad6ff';
          g.fillRect(x0 + 9, y0 + 14, 4, 1);
        }
      }
    }
  });

  // Kaela Gilded Forge Deck Plaza (128x128)
  const forgePlazaAtlas = makeAtlas(g => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x0 = c * 32, y0 = r * 32;
        const alt = ((r + c) & 1) === 0;
        g.fillStyle = alt ? '#4a373a' : '#3d2d30';
        g.fillRect(x0, y0, 32, 32);
        g.fillStyle = '#211719';
        g.fillRect(x0, y0, 32, 1);
        g.fillRect(x0, y0, 1, 32);
        g.fillStyle = alt ? '#75595e' : '#5e474b';
        g.fillRect(x0 + 1, y0 + 1, 30, 1);
        g.fillStyle = alt ? '#ffba42' : '#d63e45';
        g.fillRect(x0 + 15, y0 + 15, 2, 2);
      }
    }
  });

  // Kobo Frosted Storm-Ice Ceremonial Plaza (128x128)
  const glacierPlazaAtlas = makeAtlas(g => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x0 = c * 32, y0 = r * 32;
        const alt = ((r + c) & 1) === 0;
        g.fillStyle = alt ? '#365882' : '#2d4b70';
        g.fillRect(x0, y0, 32, 32);
        g.fillStyle = '#182b45';
        g.fillRect(x0, y0, 32, 1);
        g.fillRect(x0, y0, 1, 32);
        g.fillStyle = alt ? '#699ed6' : '#5382b8';
        g.fillRect(x0 + 1, y0 + 1, 30, 1);
        g.fillStyle = alt ? '#b8f0ff' : '#eb5960';
        g.fillRect(x0 + 15, y0 + 15, 2, 2);
      }
    }
  });

  // Zeta Sleek Secret-Agent Brushed-Silver & Obsidian Diamond Floor (128x128)
  const spyDiamondAtlas = makeAtlas(g => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x0 = c * 32, y0 = r * 32;
        const light = ((r + c) & 1) === 0;
        g.fillStyle = light ? '#4e596e' : '#283040';
        g.fillRect(x0, y0, 32, 32);
        g.fillStyle = '#171c26';
        g.fillRect(x0, y0, 32, 1);
        g.fillRect(x0, y0, 1, 32);
        g.fillStyle = light ? '#7888a6' : '#3d485e';
        g.fillRect(x0 + 1, y0 + 1, 30, 1);
        // Subtle sapphire spy diamond reticle
        g.fillStyle = light ? '#6ec8ff' : '#3b74b8';
        g.fillRect(x0 + 15, y0 + 14, 2, 4);
        g.fillRect(x0 + 14, y0 + 15, 4, 2);
      }
    }
  });

  function drawWallAO(x, y) {
    const px = x * tile, py = y * tile;
    const wN = isBarrier(cellAt(x, y - 1));
    const wW = isBarrier(cellAt(x - 1, y));
    const wNW = isBarrier(cellAt(x - 1, y - 1));
    const ao = 'rgba(10, 10, 18,';
    if (wN) { box(`${ao} 0.36)`, px, py, 32, 3); box(`${ao} 0.16)`, px, py + 3, 32, 3); }
    if (wW) { box(`${ao} 0.26)`, px, py, 3, 32); box(`${ao} 0.12)`, px + 3, py, 3, 32); }
    if (wNW && !wN && !wW) box(`${ao} 0.20)`, px, py, 4, 4);
  }

  function drawFloorTile(x, y, kind) {
    const px = x * tile, py = y * tile;
    const sx = (x * tile) & 127, sy = (y * tile) & 127;
    const z = zoneAt(x);
    const isIce = z === 'glacier';
    const isNeutral = z === 'neutral';
    let atlas;
    if (kind === G.DIAMOND || isNeutral) atlas = spyDiamondAtlas;
    else if (kind === G.PLAZA) atlas = isIce ? glacierPlazaAtlas : forgePlazaAtlas;
    else atlas = isIce ? glacierStoneAtlas : forgeStoneAtlas;
    paint.drawImage(atlas, sx, sy, 32, 32, px, py, 32, 32);

    if (kind === G.WALK) {
      const cN = cellAt(x, y - 1) === G.WALK;
      const cS = cellAt(x, y + 1) === G.WALK;
      const cW = cellAt(x - 1, y) === G.WALK;
      const cE = cellAt(x + 1, y) === G.WALK;
      const x0 = cW ? 0 : 3, x1 = cE ? 32 : 29;
      const y0 = cN ? 0 : 3, y1 = cS ? 32 : 29;
      const edgeDark = isNeutral ? '#181d29' : (isIce ? '#142338' : '#261414');
      const edgeMid = isNeutral ? '#7a8da8' : (isIce ? '#3d8ad4' : '#d96e26');
      const walkFill = isNeutral ? '#323a4d' : (isIce ? '#284569' : '#4a2926');
      const trim = isNeutral ? '#e4eefc' : (isIce ? '#a3e8ff' : '#ffd257');
      box(edgeDark, px + x0, py + y0, x1 - x0, y1 - y0);
      box(walkFill, px + x0 + (cW ? 0 : 1), py + y0 + (cN ? 0 : 1), (x1 - x0) - (cW ? 0 : 1) - (cE ? 0 : 1), (y1 - y0) - (cN ? 0 : 1) - (cS ? 0 : 1));
      if (!cW) { box(edgeMid, px + x0 + 1, py + y0 + (cN ? 0 : 1), 3, (y1 - y0) - (cN ? 0 : 1) - (cS ? 0 : 1)); box(trim, px + x0 + 4, py + y0 + (cN ? 0 : 4), 1, (y1 - y0) - (cN ? 0 : 4) - (cS ? 0 : 4)); }
      if (!cE) { box(edgeMid, px + x1 - 4, py + y0 + (cN ? 0 : 1), 3, (y1 - y0) - (cN ? 0 : 1) - (cS ? 0 : 1)); box(trim, px + x1 - 5, py + y0 + (cN ? 0 : 4), 1, (y1 - y0) - (cN ? 0 : 4) - (cS ? 0 : 4)); }
      if (!cN) { box(edgeMid, px + x0 + (cW ? 0 : 1), py + y0 + 1, (x1 - x0) - (cW ? 0 : 1) - (cE ? 0 : 1), 3); box(trim, px + x0 + (cW ? 0 : 4), py + y0 + 4, (x1 - x0) - (cW ? 0 : 4) - (cE ? 0 : 4), 1); }
      if (!cS) { box(edgeMid, px + x0 + (cW ? 0 : 1), py + y1 - 4, (x1 - x0) - (cW ? 0 : 1) - (cE ? 0 : 1), 3); box(trim, px + x0 + (cW ? 0 : 4), py + y1 - 5, (x1 - x0) - (cW ? 0 : 4) - (cE ? 0 : 4), 1); }
      box(edgeDark, px + 14, py + 14, 4, 4);
      box(trim, px + 15, py + 15, 2, 2);
    } else if (kind === G.BRIDGE) {
      const bW = cellAt(x - 1, y) === G.BRIDGE;
      const bE = cellAt(x + 1, y) === G.BRIDGE;
      const bN = cellAt(x, y - 1) === G.BRIDGE;
      const bS = cellAt(x, y + 1) === G.BRIDGE;
      box('#1c2029', px, py, 32, 32);
      for (let py2 = 0; py2 < 32; py2 += 8) {
        box(isNeutral ? '#4d5769' : (isIce ? '#4a627d' : '#594b4d'), px + 1, py + py2 + 1, 30, 6);
        box(isNeutral ? '#9aa9c2' : (isIce ? '#82a7cf' : '#8f777a'), px + 1, py + py2 + 1, 30, 1);
        box(isNeutral ? '#2e3542' : (isIce ? '#2d3d52' : '#382e30'), px + 1, py + py2 + 7, 30, 1);
      }
      const railCol = isNeutral ? '#c9daf0' : (isIce ? '#7fd8ff' : '#f29e38');
      if (!bW && G.isLiquid(cellAt(x - 1, y))) { box('#161820', px, py, 4, 32); box(railCol, px + 1, py, 2, 32); }
      if (!bE && G.isLiquid(cellAt(x + 1, y))) { box('#161820', px + 28, py, 4, 32); box(railCol, px + 29, py, 2, 32); }
      if (!bN && G.isLiquid(cellAt(x, y - 1))) { box('#161820', px, py, 32, 4); box(railCol, px, py + 1, 32, 2); }
      if (!bS && G.isLiquid(cellAt(x, y + 1))) { box('#161820', px, py + 28, 32, 4); box(railCol, px, py + 29, 32, 2); }
    }
    drawWallAO(x, y);
  }

  function drawBuiltBarrierTile(x, y, t) {
    const px = x * tile, py = y * tile;
    const isIce = isGlacierZone(x);
    const isGlass = t === G.GLASS;
    const facePrefix = isIce ? 'wall_glacier' : 'wall_forge';
    const vertPrefix = isIce ? 'wall_glacier_vert' : 'wall_forge_vert';
    const roofVoid = isIce ? '#152236' : '#1b1416';
    const rimOut = isIce ? '#0d1624' : '#140d0e';
    const rimHi = isGlass ? '#d9f4ff' : (isIce ? '#c9f2ff' : '#ffcf6e');
    const rimMid = isGlass ? '#6c8ab0' : (isIce ? '#4d93d6' : '#965e3a');
    const rimLo = isGlass ? '#354863' : (isIce ? '#234a7a' : '#4a312c');

    const nCell = cellAt(x, y - 1), sCell = cellAt(x, y + 1);
    const wCell = cellAt(x - 1, y), eCell = cellAt(x + 1, y);
    const bN = isBuiltConn(nCell), bS = isBuiltConn(sCell), bW = isBuiltConn(wCell), bE = isBuiltConn(eCell);
    const southIsVertDoor = isVertDoorAt(x, y + 1);
    const northIsVertDoor = isVertDoorAt(x, y - 1);
    const openS = !isBarrier(sCell) && !southIsVertDoor;
    const openN = !isBarrier(nCell) && !northIsVertDoor;
    const openW = !bW, openE = !bE;
    const openSW = !isBarrier(cellAt(x - 1, y + 1)) && !isVertDoorAt(x - 1, y + 1);
    const openSE = !isBarrier(cellAt(x + 1, y + 1)) && !isVertDoorAt(x + 1, y + 1);
    const openNW = !isBarrier(cellAt(x - 1, y - 1)) && !isVertDoorAt(x - 1, y - 1);
    const openNE = !isBarrier(cellAt(x + 1, y - 1)) && !isVertDoorAt(x + 1, y - 1);

    const tx = ((x % 3) + 3) % 3, ty = ((y % 3) + 3) % 3;
    const fImg = forgeMap[isGlass ? `wall_storm_glass_${tx}` : `${facePrefix}_${tx}`];
    const vImg = forgeMap[`${vertPrefix}_${ty}`];
    const gvImg = forgeMap[`wall_storm_glass_vert_${ty}`];

    const verticalGlass = isGlass && openW && openE && (bN || bS);
    const showFace = openS && !verticalGlass && !southIsVertDoor;

    const drawTopCoping6 = () => {
      box(rimOut, px, py, 32, 6);
      box(rimHi, px, py + 1, 32, 1);
      box(rimMid, px, py + 2, 32, 2);
      box(rimLo, px, py + 4, 32, 1);
    };

    if (showFace) {
      box(roofVoid, px, py, 32, 32);
      drawTopCoping6();
      if (fImg) {
        paint.drawImage(fImg, 0, 0, Math.min(32, fImg.naturalWidth), Math.min(26, fImg.naturalHeight), px, py + 6, 32, 26);
        if (isGlass) {
          const baseFace = forgeMap[`${facePrefix}_${tx}`];
          if (baseFace) {
            paint.drawImage(baseFace, 0, 0, 32, 4, px, py + 6, 32, 4);
            paint.drawImage(baseFace, 0, 23, 32, 3, px, py + 29, 32, 3);
          }
        }
      } else {
        box(isGlass ? '#4db8f0' : (isIce ? '#2c62b0' : '#4a363c'), px, py + 6, 32, 26);
      }
      box(rimOut, px, py + 31, 32, 1);
      if (openW) { box(rimOut, px, py, 1, 32); box(rimHi, px + 1, py + 1, 1, 29); }
      if (openE) { box(rimOut, px + 31, py, 1, 32); box(rimLo, px + 30, py + 1, 1, 29); }
      return;
    }

    if (isGlass) {
      if (gvImg) {
        paint.drawImage(gvImg, 0, 0, 32, 32, px, py, 32, 32);
        if (vImg) {
          paint.drawImage(vImg, 0, 0, 5, 32, px, py, 5, 32);
          paint.drawImage(vImg, 27, 0, 5, 32, px + 27, py, 5, 32);
        }
      } else {
        box('#4db8f0', px, py, 32, 32);
      }
      if (openN) { box(rimOut, px, py, 32, 1); box(rimHi, px + 1, py + 1, 30, 1); box(rimMid, px + 1, py + 2, 30, 2); }
      return;
    }

    box(roofVoid, px, py, 32, 32);
    if (openW && openE && vImg) {
      paint.drawImage(vImg, 0, 0, 32, 32, px, py, 32, 32);
      if (openN) { box(rimOut, px, py, 32, 1); box(rimHi, px + 1, py + 1, 30, 1); box(rimMid, px + 1, py + 2, 30, 2); }
      return;
    }

    const westShowsFace = isBarrier(wCell) && openSW;
    const eastShowsFace = isBarrier(eCell) && openSE;
    const isTBranch = bW && bE && bS && westShowsFace && eastShowsFace;
    const isNWBoxCorner = openN && openW && bE && bS && eastShowsFace;
    const isNEBoxCorner = openN && openE && bW && bS && westShowsFace;
    if ((isTBranch || isNWBoxCorner || isNEBoxCorner) && vImg) {
      drawTopCoping6();
      paint.drawImage(vImg, 0, 6, 32, 26, px, py + 6, 32, 26);
      box(rimOut, px + 5, py + 5, 22, 1);
      if (isNWBoxCorner) { box(rimOut, px, py, 1, 32); box(rimHi, px + 1, py + 1, 1, 5); }
      if (isNEBoxCorner) { box(rimOut, px + 31, py, 1, 32); box(rimLo, px + 30, py + 1, 1, 5); }
      return;
    }

    const isWestT = bN && bS && bW && openE && westShowsFace;
    const isEastT = bN && bS && bE && openW && eastShowsFace;
    if ((isWestT || isEastT) && vImg) {
      paint.drawImage(vImg, 0, 0, 32, 32, px, py, 32, 32);
      if (isWestT) { box(rimOut, px, py, 7, 6); box(rimHi, px, py + 1, 5, 1); box(rimMid, px, py + 2, 5, 2); box(rimLo, px, py + 4, 5, 1); }
      else { box(rimOut, px + 25, py, 7, 6); box(rimHi, px + 27, py + 1, 5, 1); box(rimMid, px + 27, py + 2, 5, 2); box(rimLo, px + 27, py + 4, 5, 1); }
      return;
    }

    const railW = 6;
    if (openW && vImg) { paint.drawImage(vImg, 0, 0, railW, 32, px, py, railW, 32); box(rimOut, px + railW, py, 1, 32); }
    if (openE && vImg) { paint.drawImage(vImg, 32 - railW, 0, railW, 32, px + (32 - railW), py, railW, 32); box(rimOut, px + (31 - railW), py, 1, 32); }
    if (!openW && openSW && westShowsFace && vImg) {
      paint.drawImage(vImg, 0, 6, railW, 26, px, py + 6, railW, 26);
      box(rimOut, px + railW, py + 6, 1, 26);
      box(rimOut, px, py, railW + 1, 6); box(rimHi, px, py + 1, railW - 1, 1); box(rimMid, px, py + 2, railW - 1, 2); box(rimLo, px, py + 4, railW - 1, 1);
    }
    if (!openE && openSE && eastShowsFace && vImg) {
      paint.drawImage(vImg, 32 - railW, 6, railW, 26, px + (32 - railW), py + 6, railW, 26);
      box(rimOut, px + (31 - railW), py + 6, 1, 26);
      box(rimOut, px + (31 - railW), py, railW + 1, 6); box(rimHi, px + (33 - railW), py + 1, railW - 1, 1); box(rimMid, px + (33 - railW), py + 2, railW - 1, 2); box(rimLo, px + (33 - railW), py + 4, railW - 1, 1);
    }
    if (openN) {
      box(rimOut, px, py, 32, 5);
      box(rimHi, px + (openW ? 1 : 0), py + 1, 32 - (openW ? 1 : 0) - (openE ? 1 : 0), 1);
      box(rimMid, px + (openW ? 1 : 0), py + 2, 32 - (openW ? 1 : 0) - (openE ? 1 : 0), 2);
      box(rimLo, px + (openW ? 1 : 0), py + 4, 32 - (openW ? 1 : 0) - (openE ? 1 : 0), 1);
    }

    const northIsVertGlass = nCell === G.GLASS && !isBuiltConn(cellAt(x - 1, y - 1)) && !isBuiltConn(cellAt(x + 1, y - 1));
    if (!openN && northIsVertGlass) {
      if (vImg) paint.drawImage(vImg, 5, 0, 22, 5, px + 5, py, 22, 5);
      box(rimOut, px + 4, py, 24, 1); box(rimHi, px + 5, py + 1, 22, 1); box(rimMid, px + 5, py + 2, 22, 2); box(rimOut, px + 4, py + 4, 24, 1);
    }
    if (!openN && !openW && openNW) {
      box(rimOut, px, py, 5, 5); box(rimHi, px, py + 1, 3, 1); box(rimMid, px, py + 2, 3, 2); box(rimLo, px, py + 4, 4, 1);
      box(rimHi, px + 1, py, 1, 3); box(rimMid, px + 2, py, 2, 3);
    }
    if (!openN && !openE && openNE) {
      box(rimOut, px + 27, py, 5, 5); box(rimHi, px + 29, py + 1, 3, 1); box(rimMid, px + 29, py + 2, 3, 2); box(rimLo, px + 28, py + 4, 4, 1);
      box(rimHi, px + 30, py, 1, 3); box(rimMid, px + 29, py, 2, 3);
    }
    if (!openN && !openW && !openE && !northIsVertGlass) {
      const h = hash2(x, y, 619);
      if (h % 4 === 0) {
        box(isIce ? '#1e324f' : '#291e21', px + 5, py + 15, 22, 1);
        box(isIce ? '#1e324f' : '#291e21', px + 15, py + 5, 1, 22);
      }
    }
  }

  function drawDoorTile(x, y) {
    drawFloorTile(x, y, G.WALK);
    const isIce = isGlacierZone(x);
    const doorName = isIce
      ? (doorsOpen ? 'glacier_door_open' : 'glacier_door_closed')
      : (doorsOpen ? 'forge_door_open' : 'forge_door_closed');
    const vertPrefix = isIce ? 'wall_glacier_vert' : 'wall_forge_vert';
    const ty = ((y % 3) + 3) % 3;
    const isVert = isVertDoorAt(x, y);
    const doorImg = forgeMap[doorName];
    if (typeof HoloPortalDoorFit !== 'undefined' && doorImg) {
      const northIsGlass = cellAt(x, y - 1) === G.GLASS;
      HoloPortalDoorFit.drawFittedDoor(paint, layer, x, y, doorImg, {
        isVert,
        isOpen: doorsOpen,
        vimg: northIsGlass ? forgeMap[`wall_storm_glass_vert_${ty}`] : forgeMap[`${vertPrefix}_${ty}`],
      });
    } else if (doorImg) {
      paint.drawImage(doorImg, x * tile + 2, y * tile + 1);
    }
  }

  function drawProp(p) {
    const img = forgeMap[p.kind];
    if (!img) return;
    const cx = p.x * tile + 16;
    if (p.flat) {
      paint.drawImage(img, Math.round(cx - img.naturalWidth / 2), Math.round(p.y * tile + 16 - img.naturalHeight / 2));
      return;
    }
    const bottomY = p.y * tile + 30;
    const dx = Math.round(cx - img.naturalWidth / 2);
    const dy = Math.round(bottomY - img.naturalHeight);
    const sw = Math.max(12, Math.min(img.naturalWidth - 4, 48));
    paint.fillStyle = 'rgba(10, 10, 18, 0.44)';
    paint.fillRect(Math.round(cx - sw / 2), bottomY - 3, sw, 5);
    paint.fillStyle = 'rgba(10, 10, 18, 0.24)';
    paint.fillRect(Math.round(cx - sw / 2 - 2), bottomY - 2, sw + 4, 3);
    paint.drawImage(img, dx, dy);
  }

  function render() {
    if (!map) return;
    layer.width = map.w * tile;
    layer.height = map.h * tile;
    paint.imageSmoothingEnabled = false;
    paint.fillStyle = map.floor === 1 ? '#171112' : '#111a29';
    paint.fillRect(0, 0, layer.width, layer.height);

    for (let y = 0; y < map.h; y++) {
      for (let x = 0; x < map.w; x++) {
        const t = map.cells[y * map.w + x];
        if (t === G.LAVA || t === G.GLACIAL) {
          const isLava = t === G.LAVA;
          if (typeof HoloWater !== 'undefined' && typeof HoloWater.drawTile === 'function') {
            const kAt = (nx, ny) => cellAt(nx, ny) === t ? 'shallow' : 'land';
            const nb = {
              n: kAt(x, y - 1), s: kAt(x, y + 1), w: kAt(x - 1, y), e: kAt(x + 1, y),
              nw: kAt(x - 1, y - 1), ne: kAt(x + 1, y - 1), sw: kAt(x - 1, y + 1), se: kAt(x + 1, y + 1),
            };
            HoloWater.drawTile(paint, 'shallow', x, y, nb, x * tile, y * tile, { theme: isLava ? 'lava' : 'glacial' });
          } else {
            box(isLava ? '#d9531e' : '#2b6699', x * tile, y * tile, 32, 32);
          }
          const wN = cellAt(x, y - 1) === t, wS = cellAt(x, y + 1) === t;
          const wW = cellAt(x - 1, y) === t, wE = cellAt(x + 1, y) === t;
          const rimO = isLava ? '#1c0f0d' : '#101d30';
          const rimS = isLava ? '#663a2a' : '#4a75a6';
          const rimT = isLava ? '#ff942e' : '#9ee8ff';
          if (!wN) { box(rimO, x * tile, y * tile, 32, 1); box(rimS, x * tile, y * tile + 1, 32, 1); box(rimT, x * tile, y * tile + 2, 32, 1); }
          if (!wS) { box(rimT, x * tile, y * tile + 29, 32, 1); box(rimS, x * tile, y * tile + 30, 32, 1); box(rimO, x * tile, y * tile + 31, 32, 1); }
          if (!wW) { box(rimO, x * tile, y * tile, 1, 32); box(rimS, x * tile + 1, y * tile, 1, 32); box(rimT, x * tile + 2, y * tile, 1, 32); }
          if (!wE) { box(rimT, x * tile + 29, y * tile, 1, 32); box(rimS, x * tile + 30, y * tile, 1, 32); box(rimO, x * tile + 31, y * tile, 1, 32); }
        } else if (t === G.WALL || t === G.GLASS) {
          drawBuiltBarrierTile(x, y, t);
        } else if (t !== G.DOOR) {
          drawFloorTile(x, y, t);
        }
      }
    }

    for (let y = 0; y < map.h; y++) {
      for (let x = 0; x < map.w; x++) {
        if (map.cells[y * map.w + x] === G.DOOR) drawDoorTile(x, y);
      }
    }

    for (const p of map.props) if (p.flat) drawProp(p);
    const standing = map.props.filter(p => !p.flat).sort((a, b) => a.y - b.y || a.x - b.x);
    for (const p of standing) drawProp(p);

    if (typeof HoloPixelLight !== 'undefined' && typeof HoloPixelLight.applyComputedLightMap === 'function') {
      const tileMask = new Uint8Array(map.w * map.h);
      for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) {
        tileMask[y * map.w + x] = isBarrier(map.cells[y * map.w + x]) ? 1 : 2;
      }
      const points = [];
      for (const p of map.props) {
        const lx = p.x * tile + 16, ly = p.y * tile + 12;
        if (p.kind === 'h3ro_rune_shrine') {
          points.push({ x: lx - 22, y: ly - 4, rx: 145, ry: 120, color: [1.0, 0.56, 0.22], intensity: 0.56, soft: true });
          points.push({ x: lx + 22, y: ly - 4, rx: 145, ry: 120, color: [0.32, 0.84, 1.0], intensity: 0.56, soft: true });
        } else if (p.kind === 'hell_return_vestibule') points.push({ x: lx, y: ly, rx: 125, ry: 105, color: [1.0, 0.48, 0.24], intensity: 0.52, soft: true });
        else if (p.kind === 'forge_lava_brazier') points.push({ x: lx, y: ly - 4, rx: 98, ry: 86, color: [1.0, 0.54, 0.20], intensity: 0.48, soft: true });
        else if (p.kind === 'kobo_storm_brazier') points.push({ x: lx, y: ly - 4, rx: 98, ry: 86, color: [0.36, 0.86, 1.0], intensity: 0.48, soft: true });
        else if (p.kind === 'kaela_anvil_altar' || p.kind === 'kaela_smelter_pot') points.push({ x: lx, y: ly, rx: 96, ry: 82, color: [1.0, 0.64, 0.24], intensity: 0.42, soft: true });
        else if (p.kind === 'kobo_rain_shrine' || p.kind === 'zeta_spy_terminal') points.push({ x: lx, y: ly, rx: 96, ry: 82, color: [0.42, 0.88, 1.0], intensity: 0.42, soft: true });
        else if (p.kind === 'forge_magma_pillar') points.push({ x: lx, y: ly, rx: 72, ry: 64, color: [1.0, 0.48, 0.18], intensity: 0.30, soft: true });
        else if (p.kind === 'glacier_storm_pillar') points.push({ x: lx, y: ly, rx: 72, ry: 64, color: [0.45, 0.88, 1.0], intensity: 0.30, soft: true });
        else if (p.kind === 'thermal_shock_trap') points.push({ x: lx, y: ly + 4, rx: 48, ry: 42, color: [0.95, 0.66, 0.92], intensity: 0.24, soft: true });
        else if (p.kind === 'kaela_statue') points.push({ x: lx, y: ly - 6, rx: 78, ry: 66, color: [1.0, 0.80, 0.48], intensity: 0.32, soft: true });
        else if (p.kind === 'kobo_statue') points.push({ x: lx, y: ly - 6, rx: 78, ry: 66, color: [0.56, 0.90, 1.0], intensity: 0.32, soft: true });
        else if (p.kind === 'zeta_statue') points.push({ x: lx, y: ly - 6, rx: 78, ry: 66, color: [0.84, 0.92, 1.0], intensity: 0.32, soft: true });
      }
      HoloPixelLight.applyComputedLightMap(paint, {
        bounds: { x: 0, y: 0, w: map.w * tile, h: map.h * tile },
        ambient: map.floor === 1 ? [0.86, 0.74, 0.70] : (map.floor === 2 ? [0.74, 0.84, 0.96] : [0.80, 0.82, 0.88]),
        tileMask,
        tileCols: map.w,
        tileRows: map.h,
        tileSize: tile,
        wallLightGain: 0.80,
        bayerSteps: 5,
        landBloom: 0.15,
        maxAdd: 0.86,
        points,
      });
    }

    present();
    updateStatus();
  }

  function present() {
    if (!map) return;
    if (crop.scale === 1) {
      view.width = layer.width;
      view.height = layer.height;
      view.dataset.zoom = 'overview';
      screen.imageSmoothingEnabled = false;
      screen.drawImage(layer, 0, 0);
    } else {
      const vw = 960, vh = 700;
      const cw = Math.round(vw / crop.scale), ch = Math.round(vh / crop.scale);
      const sx = Math.max(0, Math.min(layer.width - cw, Math.round(crop.x - cw / 2)));
      const sy = Math.max(0, Math.min(layer.height - ch, Math.round(crop.y - ch / 2)));
      view.width = vw;
      view.height = vh;
      view.dataset.zoom = 'detail';
      screen.imageSmoothingEnabled = false;
      screen.drawImage(layer, sx, sy, cw, ch, 0, 0, vw, vh);
    }
  }

  function updateStatus() {
    const flNames = ['', '1층 카엘라 용암 대장간 (Gehenna)', '2층 코보 폭우 빙하 & 제타 첩보 요새 (Cocytus)', '3층 holoh3ro 불과 얼음 대충돌 성전 최심부 (Hell:$ · 1룬)'];
    document.getElementById('status').textContent =
      `${flNames[map.floor]} · ${map.archetypeLabel} · 시드=${map.seed} · 크기=${map.w}×${map.h} · 문=${map.doors}개 · BFS=${map.valid ? 'PASS' : 'FAIL'} · 에셋=${Object.keys(forgeMap).length}/40`;
  }

  function syncArchBar() {
    const bar = document.getElementById('arch-bar');
    const list = G.FLOOR_ARCHETYPES[level] || [];
    bar.innerHTML = '';
    bar.hidden = list.length === 0;
    for (const a of list) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = a.label;
      b.setAttribute('aria-pressed', String(map && map.archetype === a.id));
      b.onclick = () => { forceArch = a.id; rebuild(document.getElementById('seed').value, level, forceArch, 1); };
      bar.append(b);
    }
    document.querySelectorAll('nav button[data-floor]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.floor) === level));
    });
  }

  function rebuild(seedVal, fl, arch, scale = 1) {
    level = (fl === 1 || fl === 2 || fl === 3) ? fl : 1;
    forceArch = arch || '';
    document.getElementById('seed').value = seedVal;
    map = G.generate(seedVal, level, forceArch);
    crop = { x: map.mainFocus.x * tile + 16, y: map.mainFocus.y * tile + 16, scale };
    syncArchBar();
    render();
    return { floor: map.floor, archetype: map.archetype, valid: map.valid, doors: map.doors };
  }

  function focusPoint(pt, scale = 2) {
    crop = { x: pt.x * tile + 16, y: pt.y * tile + 16, scale };
    present();
  }

  document.querySelectorAll('nav button[data-floor]').forEach(btn => {
    btn.onclick = () => rebuild(document.getElementById('seed').value, Number(btn.dataset.floor), '', 1);
  });
  document.querySelector('form').onsubmit = e => {
    e.preventDefault();
    rebuild(document.getElementById('seed').value.trim() || 'h3ro-01', level, forceArch, 1);
  };
  document.getElementById('random').onclick = () => {
    rebuild('h3ro-' + Math.floor(1000 + Math.random() * 9000), level, forceArch, 1);
  };
  document.getElementById('overview').onclick = () => { crop.scale = 1; present(); };
  document.getElementById('focus-main').onclick = () => focusPoint(map.mainFocus, 2);
  document.getElementById('focus-alt').onclick = () => focusPoint(map.altFocus, 2);
  document.getElementById('toggle-doors').onclick = () => {
    doorsOpen = !doorsOpen;
    document.getElementById('toggle-doors').textContent = doorsOpen ? '철문 닫기' : '철문 열기';
    render();
  };
  view.onclick = e => {
    if (crop.scale === 1) {
      const r = view.getBoundingClientRect();
      crop = { x: (e.clientX - r.left) * (view.width / r.width), y: (e.clientY - r.top) * (view.height / r.height), scale: 2 };
    } else {
      crop.scale = 1;
    }
    present();
  };

  window.ID_H3RO_PREVIEW_API = {
    getForgeCount: () => Object.keys(forgeMap).length,
    setFloor: (fl, arch = '', seed = null, scale = 1) => rebuild(seed || document.getElementById('seed').value, fl, arch, scale),
    focusMain: (scale = 2) => focusPoint(map.mainFocus, scale),
    focusAlt: (scale = 2) => focusPoint(map.altFocus, scale),
    setDoorsOpen: (open) => { doorsOpen = !!open; render(); },
    getMapInfo: () => ({ floor: map.floor, archetype: map.archetype, valid: map.valid, doors: map.doors, props: map.props.length }),
  };

  (async () => {
    forgeMap = await loadIdH3roForgeSprites();
    const qs = new URLSearchParams(location.search);
    const qSeed = qs.get('seed') || 'h3ro-01';
    const qFloor = qs.has('floor') ? Number(qs.get('floor')) : 1;
    const qArch = qs.get('arch') || '';
    rebuild(qSeed, qFloor, qArch, 1);
    window.ID_H3RO_PREVIEW_READY = true;
  })();
})();
