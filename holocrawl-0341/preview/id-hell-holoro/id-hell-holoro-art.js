// ID Gen 2 holoro Tartarus + Dis Hell (1-3F · 80x70 DCSS Scale) Renderer
// Dual-biome 6.3 Pure-1x Renderer:
//   - 1F Tartarus: Charcoal-crimson Gothic catacombs + Ollie black-white-crimson Chessboard halls
//   - 2-3F Dis:    Blackened riveted steel & antique-gold Kris fortress + translucent Reine Peacock Wind-Glass killholes
//   - Unified 4-Way 6.3 coping, 0px Peacock Glass vertical/horizontal splice, HoloPortalDoorFit 28x31 arched doors,
//     HoloWater moat, HoloPixelLight 2D dynamic crimson/teal/gold illumination, and 3 locked 50px SD holoro statues!
(() => {
  const tile = 32;
  const view = document.querySelector('canvas');
  const screen = view.getContext('2d');
  const layer = document.createElement('canvas');
  const paint = layer.getContext('2d');

  const G = window.HoloIdHoloro;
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

  // 1F Tartarus Weathered Gothic Charcoal-Wine Tomb Flagstones (128x128)
  const tarStoneAtlas = makeAtlas(g => {
    g.fillStyle = '#332836';
    g.fillRect(0, 0, 128, 128);
    const tones = ['#3b2f40', '#332836', '#423547', '#2e2430'];
    for (let r = 0; r < 4; r++) {
      const off = (r & 1) ? 16 : 0;
      for (let c = -1; c < 5; c++) {
        const x0 = c * 32 + off, y0 = r * 32;
        const h = hash2(c + 13, r + 9, 53);
        g.fillStyle = tones[h % tones.length];
        g.fillRect(x0 + 1, y0 + 1, 30, 30);
        g.fillStyle = '#1f1721';
        g.fillRect(x0, y0, 32, 1);
        g.fillRect(x0, y0, 1, 32);
        g.fillStyle = '#57475e';
        g.fillRect(x0 + 2, y0 + 1, 28, 1);
        if (h % 5 === 0) {
          g.fillStyle = '#8f243b';
          g.fillRect(x0 + 12, y0 + 21, 5, 1);
        }
      }
    }
  });

  // 2-3F Dis Blackened Forged-Steel & Antique-Gold Riveted Plates (128x128)
  const disSteelAtlas = makeAtlas(g => {
    g.fillStyle = '#2d3142';
    g.fillRect(0, 0, 128, 128);
    const tones = ['#33384d', '#2d3142', '#3a4057', '#282c3b'];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x0 = c * 32, y0 = r * 32;
        const h = hash2(c + 7, r + 17, 79);
        g.fillStyle = tones[h % tones.length];
        g.fillRect(x0 + 1, y0 + 1, 30, 30);
        g.fillStyle = '#1b1d29';
        g.fillRect(x0, y0, 32, 1);
        g.fillRect(x0, y0, 1, 32);
        g.fillStyle = '#525a78';
        g.fillRect(x0 + 2, y0 + 1, 28, 1);
        // Corner iron rivets
        g.fillStyle = '#7c87ab';
        g.fillRect(x0 + 3, y0 + 3, 1, 1);
        g.fillRect(x0 + 28, y0 + 3, 1, 1);
        g.fillRect(x0 + 3, y0 + 28, 1, 1);
        g.fillRect(x0 + 28, y0 + 28, 1, 1);
      }
    }
  });

  // Ceremonial Gilded Kris-Iron & Royal Peacock Plaza Slabs (128x128)
  const disPlazaAtlas = makeAtlas(g => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x0 = c * 32, y0 = r * 32;
        const alt = ((r + c) & 1) === 0;
        g.fillStyle = alt ? '#414761' : '#373d54';
        g.fillRect(x0, y0, 32, 32);
        g.fillStyle = '#212433';
        g.fillRect(x0, y0, 32, 1);
        g.fillRect(x0, y0, 1, 32);
        g.fillStyle = alt ? '#646e91' : '#555e7d';
        g.fillRect(x0 + 1, y0 + 1, 30, 1);
        g.fillStyle = alt ? '#e0b34c' : '#40d0c0';
        g.fillRect(x0 + 15, y0 + 15, 2, 2);
      }
    }
  });

  // Ollie's Iconic Gothic Checkered Marble Chessboard Floor (128x128)
  const chessAtlas = makeAtlas(g => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x0 = c * 32, y0 = r * 32;
        const light = ((r + c) & 1) === 0;
        g.fillStyle = light ? '#6b5e73' : '#2c2230';
        g.fillRect(x0, y0, 32, 32);
        g.fillStyle = '#1b131e';
        g.fillRect(x0, y0, 32, 1);
        g.fillRect(x0, y0, 1, 32);
        g.fillStyle = light ? '#8d7d96' : '#423347';
        g.fillRect(x0 + 1, y0 + 1, 30, 1);
        // Subtle crimson cross-stitch diamond center
        g.fillStyle = light ? '#b82a44' : '#7a2033';
        g.fillRect(x0 + 15, y0 + 15, 2, 2);
      }
    }
  });

  function drawWallAO(x, y) {
    const px = x * tile, py = y * tile;
    const wN = isBarrier(cellAt(x, y - 1));
    const wW = isBarrier(cellAt(x - 1, y));
    const wNW = isBarrier(cellAt(x - 1, y - 1));
    const ao = 'rgba(12, 8, 16,';
    if (wN) { box(`${ao} 0.36)`, px, py, 32, 3); box(`${ao} 0.16)`, px, py + 3, 32, 3); }
    if (wW) { box(`${ao} 0.26)`, px, py, 3, 32); box(`${ao} 0.12)`, px + 3, py, 3, 32); }
    if (wNW && !wN && !wW) box(`${ao} 0.20)`, px, py, 4, 4);
  }

  function drawFloorTile(x, y, kind) {
    const px = x * tile, py = y * tile;
    const sx = (x * tile) & 127, sy = (y * tile) & 127;
    const isDis = map.floor >= 2;
    let atlas;
    if (kind === G.CHESS) atlas = chessAtlas;
    else if (kind === G.PLAZA) atlas = disPlazaAtlas;
    else atlas = isDis ? disSteelAtlas : tarStoneAtlas;
    paint.drawImage(atlas, sx, sy, 32, 32, px, py, 32, 32);

    if (kind === G.WALK) {
      const cN = cellAt(x, y - 1) === G.WALK;
      const cS = cellAt(x, y + 1) === G.WALK;
      const cW = cellAt(x - 1, y) === G.WALK;
      const cE = cellAt(x + 1, y) === G.WALK;
      const x0 = cW ? 0 : 3, x1 = cE ? 32 : 29;
      const y0 = cN ? 0 : 3, y1 = cS ? 32 : 29;
      const edgeDark = '#291018';
      const edgeMid = isDis ? '#c99438' : '#b8243c';
      const walkFill = isDis ? '#473642' : '#522230';
      const trim = isDis ? '#48d6c4' : '#f0c458';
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
      box('#201c26', px, py, 32, 32);
      for (let py2 = 0; py2 < 32; py2 += 8) {
        box('#575266', px + 1, py + py2 + 1, 30, 6);
        box('#827b96', px + 1, py + py2 + 1, 30, 1);
        box('#383442', px + 1, py + py2 + 7, 30, 1);
      }
      if (!bW && cellAt(x - 1, y) === G.MOAT) { box('#1f1218', px, py, 4, 32); box('#d99d3c', px + 1, py, 2, 32); }
      if (!bE && cellAt(x + 1, y) === G.MOAT) { box('#1f1218', px + 28, py, 4, 32); box('#d99d3c', px + 29, py, 2, 32); }
      if (!bN && cellAt(x, y - 1) === G.MOAT) { box('#1f1218', px, py, 32, 4); box('#d99d3c', px, py + 1, 32, 2); }
      if (!bS && cellAt(x, y + 1) === G.MOAT) { box('#1f1218', px, py + 28, 32, 4); box('#d99d3c', px, py + 29, 32, 2); }
    }
    drawWallAO(x, y);
  }

  function drawBuiltBarrierTile(x, y, t) {
    const px = x * tile, py = y * tile;
    const isDis = map.floor >= 2;
    const isGlass = t === G.GLASS;
    const facePrefix = isDis ? 'wall_dis' : 'wall_tartarus';
    const vertPrefix = isDis ? 'wall_dis_vert' : 'wall_tartarus_vert';
    const roofVoid = isDis ? '#191b26' : '#1b151e';
    const rimOut = '#120d14';
    const rimHi = isDis ? '#f0cf7a' : '#cfc4d9';
    const rimMid = isDis ? '#828ba8' : '#736582';
    const rimLo = isDis ? '#434961' : '#3f354a';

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
    const fImg = forgeMap[isGlass ? `wall_peacock_glass_${tx}` : `${facePrefix}_${tx}`];
    const vImg = forgeMap[`${vertPrefix}_${ty}`];
    const gvImg = forgeMap[`wall_peacock_glass_vert_${ty}`];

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
        box(isGlass ? '#2ea8a8' : '#3d4257', px, py + 6, 32, 26);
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
        box('#2ea8a8', px, py, 32, 32);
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
        box(isDis ? '#242838' : '#291f2e', px + 5, py + 15, 22, 1);
        box(isDis ? '#242838' : '#291f2e', px + 15, py + 5, 1, 22);
      }
    }
  }

  function drawDoorTile(x, y) {
    drawFloorTile(x, y, G.WALK);
    const isDis = map.floor >= 2;
    const doorName = isDis
      ? (doorsOpen ? 'dis_door_open' : 'dis_door_closed')
      : (doorsOpen ? 'tartarus_door_open' : 'tartarus_door_closed');
    const vertPrefix = isDis ? 'wall_dis_vert' : 'wall_tartarus_vert';
    const ty = ((y % 3) + 3) % 3;
    const isVert = isVertDoorAt(x, y);
    const doorImg = forgeMap[doorName];
    if (typeof HoloPortalDoorFit !== 'undefined' && doorImg) {
      const northIsGlass = cellAt(x, y - 1) === G.GLASS;
      HoloPortalDoorFit.drawFittedDoor(paint, layer, x, y, doorImg, {
        isVert,
        isOpen: doorsOpen,
        vimg: northIsGlass ? forgeMap[`wall_peacock_glass_vert_${ty}`] : forgeMap[`${vertPrefix}_${ty}`],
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
    paint.fillStyle = 'rgba(10, 6, 14, 0.44)';
    paint.fillRect(Math.round(cx - sw / 2), bottomY - 3, sw, 5);
    paint.fillStyle = 'rgba(10, 6, 14, 0.24)';
    paint.fillRect(Math.round(cx - sw / 2 - 2), bottomY - 2, sw + 4, 3);
    paint.drawImage(img, dx, dy);
  }

  function render() {
    if (!map) return;
    layer.width = map.w * tile;
    layer.height = map.h * tile;
    paint.imageSmoothingEnabled = false;
    paint.fillStyle = map.floor >= 2 ? '#151721' : '#17111a';
    paint.fillRect(0, 0, layer.width, layer.height);

    for (let y = 0; y < map.h; y++) {
      for (let x = 0; x < map.w; x++) {
        const t = map.cells[y * map.w + x];
        if (t === G.MOAT) {
          if (typeof HoloWater !== 'undefined' && typeof HoloWater.drawTile === 'function') {
            const kAt = (nx, ny) => cellAt(nx, ny) === G.MOAT ? 'shallow' : 'land';
            const nb = {
              n: kAt(x, y - 1), s: kAt(x, y + 1), w: kAt(x - 1, y), e: kAt(x + 1, y),
              nw: kAt(x - 1, y - 1), ne: kAt(x + 1, y - 1), sw: kAt(x - 1, y + 1), se: kAt(x + 1, y + 1),
            };
            HoloWater.drawTile(paint, 'shallow', x, y, nb, x * tile, y * tile, { theme: 'moat' });
          } else {
            box('#1f2f3d', x * tile, y * tile, 32, 32);
          }
          const wN = cellAt(x, y - 1) === G.MOAT, wS = cellAt(x, y + 1) === G.MOAT;
          const wW = cellAt(x - 1, y) === G.MOAT, wE = cellAt(x + 1, y) === G.MOAT;
          const rimO = '#1a121c', rimS = '#5d546b', rimT = map.floor >= 2 ? '#34b5a8' : '#b82a44';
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
        if (p.kind === 'holoro_rune_shrine') points.push({ x: lx, y: ly - 4, rx: 165, ry: 135, color: [1.0, 0.42, 0.52], intensity: 0.58, soft: true });
        else if (p.kind === 'hell_return_vestibule') points.push({ x: lx, y: ly, rx: 125, ry: 105, color: [1.0, 0.48, 0.24], intensity: 0.50, soft: true });
        else if (p.kind === 'tartarus_crimson_brazier') points.push({ x: lx, y: ly - 4, rx: 94, ry: 82, color: [1.0, 0.34, 0.42], intensity: 0.44, soft: true });
        else if (p.kind === 'reine_teal_brazier') points.push({ x: lx, y: ly - 4, rx: 94, ry: 82, color: [0.34, 0.94, 0.86], intensity: 0.44, soft: true });
        else if (p.kind === 'reine_peacock_harpshrine') points.push({ x: lx, y: ly, rx: 100, ry: 86, color: [0.38, 0.92, 0.88], intensity: 0.42, soft: true });
        else if (p.kind === 'anya_kris_monolith') points.push({ x: lx, y: ly, rx: 96, ry: 82, color: [1.0, 0.80, 0.38], intensity: 0.40, soft: true });
        else if (p.kind === 'tartarus_soul_trap') points.push({ x: lx, y: ly + 4, rx: 46, ry: 40, color: [0.95, 0.28, 0.44], intensity: 0.24, soft: true });
        else if (p.kind === 'ollie_statue' || p.kind === 'anya_statue' || p.kind === 'reine_statue') {
          points.push({ x: lx, y: ly - 6, rx: 74, ry: 62, color: [0.96, 0.84, 0.90], intensity: 0.28, soft: true });
        }
      }
      HoloPixelLight.applyComputedLightMap(paint, {
        bounds: { x: 0, y: 0, w: map.w * tile, h: map.h * tile },
        ambient: map.floor === 1 ? [0.82, 0.74, 0.80] : [0.78, 0.82, 0.90],
        tileMask,
        tileCols: map.w,
        tileRows: map.h,
        tileSize: tile,
        wallLightGain: 0.80,
        bayerSteps: 5,
        landBloom: 0.14,
        maxAdd: 0.84,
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
    const flNames = ['', '1층 올리 진홍 묘지 & 체스 카타콤 (Tartarus)', '2층 안야·레이네 강철 칼날 도시 (Dis)', '3층 holoro 망자·칼날 대성전 최심부 (Hell:$ · 1룬)'];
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
    rebuild(document.getElementById('seed').value.trim() || 'holoro-01', level, forceArch, 1);
  };
  document.getElementById('random').onclick = () => {
    rebuild('holoro-' + Math.floor(1000 + Math.random() * 9000), level, forceArch, 1);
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

  window.ID_HOLORO_PREVIEW_API = {
    getForgeCount: () => Object.keys(forgeMap).length,
    setFloor: (fl, arch = '', seed = null, scale = 1) => rebuild(seed || document.getElementById('seed').value, fl, arch, scale),
    focusMain: (scale = 2) => focusPoint(map.mainFocus, scale),
    focusAlt: (scale = 2) => focusPoint(map.altFocus, scale),
    setDoorsOpen: (open) => { doorsOpen = !!open; render(); },
    getMapInfo: () => ({ floor: map.floor, archetype: map.archetype, valid: map.valid, doors: map.doors, props: map.props.length }),
  };

  (async () => {
    forgeMap = await loadIdHoloroForgeSprites();
    const qs = new URLSearchParams(location.search);
    const qSeed = qs.get('seed') || 'holoro-01';
    const qFloor = qs.has('floor') ? Number(qs.get('floor')) : 1;
    const qArch = qs.get('arch') || '';
    rebuild(qSeed, qFloor, qArch, 1);
    window.ID_HOLORO_PREVIEW_READY = true;
  })();
})();
