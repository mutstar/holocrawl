// EN Pandemonium III — EN Justice: The Scarlet Court (1-3F · 80x70 DCSS Pandemonium Scale) Renderer
// Tri-Wing 6.3 Pure-1x Renderer (47/47):
//   - 1F Raora:     Florentine Rose-Marble Art Gallery + HoloWater Venetian moat
//   - 2F Gigi:      Charcoal-Iron & Tangerine-Amber Gremlin Chase Arena + HoloWater lava
//   - 3F Pan:$:     True Tri-Wing Split (West Raora Atelier · Center Elizabeth+Cecilia Scarlet Court · East Gigi Gremlin)
//                   with shared translucent Stained Rose-Cobalt Glass + 0px HoloPortalDoorFit!
(() => {
  const tile = 32;
  const view = document.querySelector('canvas');
  const screen = view.getContext('2d');
  const layer = document.createElement('canvas');
  const paint = layer.getContext('2d');

  const G = window.HoloEnJustice;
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
    if (map.floor === 1) return 'atelier';
    if (map.floor === 2) return 'gremlin';
    if (x < 23) return 'atelier';
    if (x > 56) return 'gremlin';
    return 'scarlet';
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

  // 1F Raora Florentine Warm Rose-Alabaster Gallery Flagstones (128x128)
  const atelierStoneAtlas = makeAtlas(g => {
    g.fillStyle = '#402939';
    g.fillRect(0, 0, 128, 128);
    const tones = ['#4a3042', '#402939', '#54364b', '#36212f'];
    for (let r = 0; r < 4; r++) {
      const off = (r & 1) ? 16 : 0;
      for (let c = -1; c < 5; c++) {
        const x0 = c * 32 + off, y0 = r * 32;
        const h = hash2(c + 13, r + 5, 41);
        g.fillStyle = tones[h % tones.length];
        g.fillRect(x0 + 1, y0 + 1, 30, 30);
        g.fillStyle = '#241620';
        g.fillRect(x0, y0, 32, 1); g.fillRect(x0, y0, 1, 32);
        g.fillStyle = '#754e69';
        g.fillRect(x0 + 2, y0 + 1, 28, 1);
        if (h % 5 === 0) {
          g.fillStyle = (h & 1) ? '#ff9ec4' : '#7acbff';
          g.fillRect(x0 + 15, y0 + 15, 2, 2);
        }
      }
    }
  });

  // 2F Gigi Industrial Charcoal-Iron & Amber-Rivet Chase Floor (128x128)
  const gremlinStoneAtlas = makeAtlas(g => {
    g.fillStyle = '#2b2426';
    g.fillRect(0, 0, 128, 128);
    const tones = ['#332a2d', '#2b2426', '#3b3134', '#221c1e'];
    for (let r = 0; r < 4; r++) {
      const off = (r & 1) ? 16 : 0;
      for (let c = -1; c < 5; c++) {
        const x0 = c * 32 + off, y0 = r * 32;
        const h = hash2(c + 19, r + 11, 83);
        g.fillStyle = tones[h % tones.length];
        g.fillRect(x0 + 1, y0 + 1, 30, 30);
        g.fillStyle = '#171214';
        g.fillRect(x0, y0, 32, 1); g.fillRect(x0, y0, 1, 32);
        g.fillStyle = '#54464b';
        g.fillRect(x0 + 2, y0 + 1, 28, 1);
        if (h % 5 === 0) {
          g.fillStyle = '#f5952a';
          g.fillRect(x0 + 14, y0 + 15, 4, 1);
        }
      }
    }
  });

  // 3F Elizabeth Royal Obsidian-Slate & Silver Filigree Citadel Floor (128x128)
  const scarletStoneAtlas = makeAtlas(g => {
    g.fillStyle = '#252938';
    g.fillRect(0, 0, 128, 128);
    const tones = ['#2c3145', '#252938', '#333952', '#1e212e'];
    for (let r = 0; r < 4; r++) {
      const off = (r & 1) ? 16 : 0;
      for (let c = -1; c < 5; c++) {
        const x0 = c * 32 + off, y0 = r * 32;
        const h = hash2(c + 29, r + 17, 131);
        g.fillStyle = tones[h % tones.length];
        g.fillRect(x0 + 1, y0 + 1, 30, 30);
        g.fillStyle = '#131621';
        g.fillRect(x0, y0, 32, 1); g.fillRect(x0, y0, 1, 32);
        g.fillStyle = '#4e5678';
        g.fillRect(x0 + 2, y0 + 1, 28, 1);
        if (h % 6 === 0) {
          g.fillStyle = (h & 1) ? '#4cb2ff' : '#eb465c';
          g.fillRect(x0 + 15, y0 + 15, 2, 2);
        }
      }
    }
  });

  // 1F Raora Alabaster-Cream & Berry-Rose Florentine Gallery Plaza (128x128)
  const atelierPlazaAtlas = makeAtlas(g => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x0 = c * 32, y0 = r * 32;
        const alt = ((r + c) & 1) === 0;
        g.fillStyle = alt ? '#6e455c' : '#4a2e40';
        g.fillRect(x0, y0, 32, 32);
        g.fillStyle = '#261721';
        g.fillRect(x0, y0, 32, 1); g.fillRect(x0, y0, 1, 32);
        g.fillStyle = alt ? '#ab7695' : '#734963';
        g.fillRect(x0 + 1, y0 + 1, 30, 1);
        g.fillStyle = alt ? '#ffe6a3' : '#7dd6ff';
        g.fillRect(x0 + 15, y0 + 15, 2, 2);
      }
    }
  });

  // 2F Gigi Industrial Steel & Amber-Gold Arena Plaza (128x128)
  const gremlinPlazaAtlas = makeAtlas(g => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x0 = c * 32, y0 = r * 32;
        const alt = ((r + c) & 1) === 0;
        g.fillStyle = alt ? '#4d3726' : '#332520';
        g.fillRect(x0, y0, 32, 32);
        g.fillStyle = '#1a1210';
        g.fillRect(x0, y0, 32, 1); g.fillRect(x0, y0, 1, 32);
        g.fillStyle = alt ? '#855c3c' : '#573d31';
        g.fillRect(x0 + 1, y0 + 1, 30, 1);
        g.fillStyle = alt ? '#ffd147' : '#ff7b29';
        g.fillRect(x0 + 15, y0 + 15, 2, 2);
      }
    }
  });

  // 3F Elizabeth Royal Crimson-Alabaster Court Plaza (128x128)
  const scarletPlazaAtlas = makeAtlas(g => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x0 = c * 32, y0 = r * 32;
        const alt = ((r + c) & 1) === 0;
        g.fillStyle = alt ? '#4d2635' : '#2e2b42';
        g.fillRect(x0, y0, 32, 32);
        g.fillStyle = '#171421';
        g.fillRect(x0, y0, 32, 1); g.fillRect(x0, y0, 1, 32);
        g.fillStyle = alt ? '#8c445c' : '#4f4a70';
        g.fillRect(x0 + 1, y0 + 1, 30, 1);
        g.fillStyle = alt ? '#ffe082' : '#59c5ff';
        g.fillRect(x0 + 15, y0 + 15, 2, 2);
      }
    }
  });

  // Justice Royal Alabaster-Cobalt Sanctum Diamond Floor (128x128)
  const diamondAtlas = makeAtlas(g => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x0 = c * 32, y0 = r * 32;
        const light = ((r + c) & 1) === 0;
        g.fillStyle = light ? '#4a3d5c' : '#2c263d';
        g.fillRect(x0, y0, 32, 32);
        g.fillStyle = '#161321';
        g.fillRect(x0, y0, 32, 1); g.fillRect(x0, y0, 1, 32);
        g.fillStyle = light ? '#826da1' : '#4a4069';
        g.fillRect(x0 + 1, y0 + 1, 30, 1);
        g.fillStyle = light ? '#75d6ff' : '#ffd978';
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
    const ao = 'rgba(8, 8, 18,';
    if (wN) { box(`${ao} 0.36)`, px, py, 32, 3); box(`${ao} 0.16)`, px, py + 3, 32, 3); }
    if (wW) { box(`${ao} 0.26)`, px, py, 3, 32); box(`${ao} 0.12)`, px + 3, py, 3, 32); }
    if (wNW && !wN && !wW) box(`${ao} 0.20)`, px, py, 4, 4);
  }

  function drawFloorTile(x, y, kind) {
    const px = x * tile, py = y * tile;
    const sx = (x * tile) & 127, sy = (y * tile) & 127;
    const z = zoneAt(x);
    let atlas;
    if (kind === G.DIAMOND) atlas = diamondAtlas;
    else if (kind === G.PLAZA) atlas = z === 'atelier' ? atelierPlazaAtlas : (z === 'gremlin' ? gremlinPlazaAtlas : scarletPlazaAtlas);
    else atlas = z === 'atelier' ? atelierStoneAtlas : (z === 'gremlin' ? gremlinStoneAtlas : scarletStoneAtlas);
    paint.drawImage(atlas, sx, sy, 32, 32, px, py, 32, 32);

    if (kind === G.WALK) {
      const isWalkConn = (t) => t === G.WALK || t === G.DOOR;
      const cN = isWalkConn(cellAt(x, y - 1));
      const cS = isWalkConn(cellAt(x, y + 1));
      const cW = isWalkConn(cellAt(x - 1, y));
      const cE = isWalkConn(cellAt(x + 1, y));
      const x0 = cW ? 0 : 4, x1 = cE ? 32 : 28;
      const y0 = cN ? 0 : 4, y1 = cS ? 32 : 28;
      const edgeDark = z === 'atelier' ? '#291522' : (z === 'gremlin' ? '#241610' : '#241118');
      const edgeMid = z === 'atelier' ? '#b84074' : (z === 'gremlin' ? '#d96e1c' : '#b81d34');
      const walkFill = z === 'atelier' ? '#5c2842' : (z === 'gremlin' ? '#4a2b18' : '#5e1828');
      const trim = z === 'atelier' ? '#ffe099' : (z === 'gremlin' ? '#ffd24c' : '#70d2ff');
      box(edgeDark, px + x0, py + y0, x1 - x0, y1 - y0);
      box(walkFill, px + x0 + (cW ? 0 : 1), py + y0 + (cN ? 0 : 1), (x1 - x0) - (cW ? 0 : 1) - (cE ? 0 : 1), (y1 - y0) - (cN ? 0 : 1) - (cS ? 0 : 1));
      if (!cW) { box(edgeMid, px + x0 + 1, py + y0 + (cN ? 0 : 1), 2, (y1 - y0) - (cN ? 0 : 1) - (cS ? 0 : 1)); box(trim, px + x0 + 3, py + y0 + (cN ? 0 : 3), 1, (y1 - y0) - (cN ? 0 : 3) - (cS ? 0 : 3)); }
      if (!cE) { box(edgeMid, px + x1 - 3, py + y0 + (cN ? 0 : 1), 2, (y1 - y0) - (cN ? 0 : 1) - (cS ? 0 : 1)); box(trim, px + x1 - 4, py + y0 + (cN ? 0 : 3), 1, (y1 - y0) - (cN ? 0 : 3) - (cS ? 0 : 3)); }
      if (!cN) { box(edgeMid, px + x0 + (cW ? 0 : 1), py + y0 + 1, (x1 - x0) - (cW ? 0 : 1) - (cE ? 0 : 1), 2); box(trim, px + x0 + (cW ? 0 : 3), py + y0 + 3, (x1 - x0) - (cW ? 0 : 3) - (cE ? 0 : 3), 1); }
      if (!cS) { box(edgeMid, px + x0 + (cW ? 0 : 1), py + y1 - 3, (x1 - x0) - (cW ? 0 : 1) - (cE ? 0 : 1), 2); box(trim, px + x0 + (cW ? 0 : 3), py + y1 - 4, (x1 - x0) - (cW ? 0 : 3) - (cE ? 0 : 3), 1); }
      if (((x + y) & 1) === 0) box(trim, px + 15, py + 15, 2, 2);
    } else if (kind === G.BRIDGE) {
      const bW = cellAt(x - 1, y) === G.BRIDGE;
      const bE = cellAt(x + 1, y) === G.BRIDGE;
      const bN = cellAt(x, y - 1) === G.BRIDGE;
      const bS = cellAt(x, y + 1) === G.BRIDGE;
      box('#191721', px, py, 32, 32);
      for (let py2 = 0; py2 < 32; py2 += 8) {
        box(z === 'atelier' ? '#7a576c' : (z === 'gremlin' ? '#5c463b' : '#5c5f78'), px + 1, py + py2 + 1, 30, 6);
        box(z === 'atelier' ? '#d4b2c5' : (z === 'gremlin' ? '#ab8267' : '#b2bad6'), px + 1, py + py2 + 1, 30, 1);
        box('#241f2b', px + 1, py + py2 + 7, 30, 1);
      }
      const railCol = z === 'atelier' ? '#ffe099' : (z === 'gremlin' ? '#ffa63b' : '#75d6ff');
      if (!bW && G.isLiquid(cellAt(x - 1, y))) { box('#12131f', px, py, 4, 32); box(railCol, px + 1, py, 2, 32); }
      if (!bE && G.isLiquid(cellAt(x + 1, y))) { box('#12131f', px + 28, py, 4, 32); box(railCol, px + 29, py, 2, 32); }
      if (!bN && G.isLiquid(cellAt(x, y - 1))) { box('#12131f', px, py, 32, 4); box(railCol, px, py + 1, 32, 2); }
      if (!bS && G.isLiquid(cellAt(x, y + 1))) { box('#12131f', px, py + 28, 32, 4); box(railCol, px, py + 29, 32, 2); }
    }
    drawWallAO(x, y);
  }

  function drawBuiltBarrierTile(x, y, t) {
    const px = x * tile, py = y * tile;
    const z = zoneAt(x);
    const isGlass = t === G.GLASS;
    const facePrefix = `wall_${z}`;
    const vertPrefix = `wall_${z}_vert`;
    const roofVoid = map.floor === 3
      ? '#161724'
      : (z === 'atelier' ? '#21141d' : '#1a1414');
    const rimOut = '#0d0d14';
    const rimHi = isGlass ? '#e3f5ff' : (z === 'atelier' ? '#f7e6f0' : (z === 'gremlin' ? '#ffd261' : '#eef4ff'));
    const rimMid = isGlass ? '#73a8eb' : (z === 'atelier' ? '#cc88a6' : (z === 'gremlin' ? '#de6e1d' : '#cc334a'));
    const rimLo = isGlass ? '#3f5a91' : (z === 'atelier' ? '#6b3650' : (z === 'gremlin' ? '#6e3410' : '#631724'));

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
    const fImg = forgeMap[isGlass ? `wall_justice_glass_${tx}` : `${facePrefix}_${tx}`];
    const vImg = forgeMap[`${vertPrefix}_${ty}`];
    const gvImg = forgeMap[`wall_justice_glass_vert_${ty}`];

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
        box(isGlass ? '#75c4ff' : (z === 'atelier' ? '#703d57' : (z === 'gremlin' ? '#573d2e' : '#5c2636')), px, py + 6, 32, 26);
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
        box('#75c4ff', px, py, 32, 32);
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
        const lineC = map.floor === 3
          ? '#242538'
          : (z === 'atelier' ? '#331e2c' : '#29201e');
        box(lineC, px + 5, py + 15, 22, 1);
        box(lineC, px + 15, py + 5, 1, 22);
      }
    }
  }

  function drawDoorTile(x, y) {
    drawFloorTile(x, y, G.WALK);
    const z = zoneAt(x);
    const isGremlin = z === 'gremlin';
    const doorName = isGremlin
      ? (doorsOpen ? 'gremlin_door_open' : 'gremlin_door_closed')
      : (doorsOpen ? 'justice_door_open' : 'justice_door_closed');
    const vertPrefix = `wall_${z}_vert`;
    const ty = ((y % 3) + 3) % 3;
    const isVert = isVertDoorAt(x, y);
    const doorImg = forgeMap[doorName];
    if (typeof HoloPortalDoorFit !== 'undefined' && doorImg) {
      const northIsGlass = cellAt(x, y - 1) === G.GLASS;
      HoloPortalDoorFit.drawFittedDoor(paint, layer, x, y, doorImg, {
        isVert,
        isOpen: doorsOpen,
        vimg: northIsGlass ? forgeMap[`wall_justice_glass_vert_${ty}`] : forgeMap[`${vertPrefix}_${ty}`],
      });
    } else if (doorImg) {
      paint.drawImage(doorImg, x * tile + 2, y * tile + 1);
    } else {
      box('#0d0d14', x * tile + 2, y * tile + 1, 28, 31);
      box(doorsOpen ? '#3a2b3d' : (isGremlin ? '#b85a1c' : '#8c1c31'), x * tile + 4, y * tile + 3, 24, 27);
    }
  }

  function drawProp(p) {
    const img = forgeMap[p.kind];
    const cx = p.x * tile + 16;
    if (!img) {
      if (!p.flat) {
        box('#0d0d14', cx - 8, p.y * tile + 8, 16, 20);
        box('#59c5ff', cx - 6, p.y * tile + 10, 12, 16);
      }
      return;
    }
    if (p.flat) {
      paint.drawImage(img, Math.round(cx - img.naturalWidth / 2), Math.round(p.y * tile + 16 - img.naturalHeight / 2));
      return;
    }
    const bottomY = p.y * tile + 30;
    const dx = Math.round(cx - img.naturalWidth / 2);
    const dy = Math.round(bottomY - img.naturalHeight);
    const sw = Math.max(12, Math.min(img.naturalWidth - 4, 48));
    paint.fillStyle = 'rgba(8, 8, 18, 0.44)';
    paint.fillRect(Math.round(cx - sw / 2), bottomY - 3, sw, 5);
    paint.fillStyle = 'rgba(8, 8, 18, 0.24)';
    paint.fillRect(Math.round(cx - sw / 2 - 2), bottomY - 2, sw + 4, 3);
    paint.drawImage(img, dx, dy);
  }

  function render() {
    if (!map) return;
    layer.width = map.w * tile;
    layer.height = map.h * tile;
    paint.imageSmoothingEnabled = false;
    paint.fillStyle = map.floor === 1 ? '#1a1118' : (map.floor === 2 ? '#171110' : '#14141f');
    paint.fillRect(0, 0, layer.width, layer.height);

    for (let y = 0; y < map.h; y++) {
      for (let x = 0; x < map.w; x++) {
        const t = map.cells[y * map.w + x];
        if (t === G.MOAT || t === G.LAVA) {
          const isLava = t === G.LAVA;
          if (typeof HoloWater !== 'undefined' && typeof HoloWater.drawTile === 'function') {
            const kAt = (nx, ny) => cellAt(nx, ny) === t ? 'shallow' : 'land';
            const nb = {
              n: kAt(x, y - 1), s: kAt(x, y + 1), w: kAt(x - 1, y), e: kAt(x + 1, y),
              nw: kAt(x - 1, y - 1), ne: kAt(x + 1, y - 1), sw: kAt(x - 1, y + 1), se: kAt(x + 1, y + 1),
            };
            HoloWater.drawTile(paint, 'shallow', x, y, nb, x * tile, y * tile, { theme: isLava ? 'lava' : 'moat' });
          } else {
            box(isLava ? '#c44b14' : '#1b4a78', x * tile, y * tile, 32, 32);
          }
          const wN = cellAt(x, y - 1) === t, wS = cellAt(x, y + 1) === t;
          const wW = cellAt(x - 1, y) === t, wE = cellAt(x + 1, y) === t;
          const rimO = isLava ? '#1f0e08' : '#0c182c';
          const rimS = isLava ? '#8c3b14' : '#4a6da6';
          const rimT = isLava ? '#ffb347' : '#9ee2ff';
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
        if (p.kind === 'justice_rune_shrine') {
          points.push({ x: lx, y: ly - 6, rx: 158, ry: 132, color: [0.34, 0.80, 1.0], intensity: 0.56, soft: true });
          points.push({ x: lx - 24, y: ly + 4, rx: 130, ry: 108, color: [1.0, 0.44, 0.68], intensity: 0.44, soft: true });
          points.push({ x: lx + 24, y: ly + 4, rx: 130, ry: 108, color: [1.0, 0.66, 0.24], intensity: 0.44, soft: true });
        } else if (p.kind === 'pan_exit_portal') points.push({ x: lx, y: ly, rx: 128, ry: 108, color: [0.44, 0.92, 1.0], intensity: 0.54, soft: true });
        else if (p.kind === 'pan_transit_portal') points.push({ x: lx, y: ly, rx: 128, ry: 108, color: [0.94, 0.34, 0.88], intensity: 0.54, soft: true });
        else if (p.kind === 'raora_rose_brazier') points.push({ x: lx, y: ly - 4, rx: 98, ry: 86, color: [1.0, 0.60, 0.82], intensity: 0.48, soft: true });
        else if (p.kind === 'gigi_amber_brazier') points.push({ x: lx, y: ly - 4, rx: 98, ry: 86, color: [1.0, 0.62, 0.22], intensity: 0.50, soft: true });
        else if (p.kind === 'elizabeth_blue_brazier') points.push({ x: lx, y: ly - 4, rx: 104, ry: 90, color: [0.32, 0.80, 1.0], intensity: 0.52, soft: true });
        else if (p.kind === 'chattini_easel_shrine' || p.kind === 'raora_canvas_pillar') points.push({ x: lx, y: ly, rx: 86, ry: 74, color: [1.0, 0.68, 0.86], intensity: 0.36, soft: true });
        else if (p.kind === 'grem_gauntlet_shrine' || p.kind === 'gigi_chase_beacon') points.push({ x: lx, y: ly, rx: 88, ry: 76, color: [1.0, 0.68, 0.28], intensity: 0.38, soft: true });
        else if (p.kind === 'rose_flame_shrine' || p.kind === 'thorn_blade_monolith') points.push({ x: lx, y: ly, rx: 96, ry: 82, color: [0.38, 0.84, 1.0], intensity: 0.44, soft: true });
        else if (p.kind === 'justice_seal_trap') points.push({ x: lx, y: ly + 4, rx: 52, ry: 44, color: [0.46, 0.84, 1.0], intensity: 0.26, soft: true });
        else if (p.kind === 'elizabeth_statue') points.push({ x: lx, y: ly - 6, rx: 82, ry: 70, color: [0.44, 0.84, 1.0], intensity: 0.38, soft: true });
        else if (p.kind === 'cecilia_statue') points.push({ x: lx, y: ly - 6, rx: 80, ry: 68, color: [0.46, 0.92, 0.78], intensity: 0.36, soft: true });
        else if (p.kind === 'raora_statue') points.push({ x: lx, y: ly - 6, rx: 80, ry: 68, color: [1.0, 0.66, 0.86], intensity: 0.36, soft: true });
        else if (p.kind === 'gigi_statue') points.push({ x: lx, y: ly - 6, rx: 80, ry: 68, color: [1.0, 0.68, 0.28], intensity: 0.36, soft: true });
      }
      HoloPixelLight.applyComputedLightMap(paint, {
        bounds: { x: 0, y: 0, w: map.w * tile, h: map.h * tile },
        ambient: map.floor === 1 ? [0.90, 0.82, 0.88] : (map.floor === 2 ? [0.88, 0.80, 0.74] : [0.82, 0.82, 0.92]),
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
    const flNames = [
      '',
      '1층 라오라 피렌체 아틀리에 대갤러리 (Pan)',
      '2층 지지 그렘린 앰버 추격 미궁 (Pan)',
      '3층 진홍의 대심판궁 · EN Justice 4인 최심부 (Pan:$ · 1룬)',
    ];
    document.getElementById('status').textContent =
      `${flNames[map.floor]} · ${map.archetypeLabel} · 시드=${map.seed} · 크기=${map.w}×${map.h} · 방=${map.rooms || 0}실 · 문=${map.doors}개 · BFS=${map.valid ? 'PASS' : 'FAIL'} · 에셋=${Object.keys(forgeMap).length}/47`;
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
    return { floor: map.floor, archetype: map.archetype, valid: map.valid, doors: map.doors, rooms: map.rooms };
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
    rebuild(document.getElementById('seed').value.trim() || 'justice-01', level, forceArch, 1);
  };
  document.getElementById('random').onclick = () => {
    rebuild('justice-' + Math.floor(1000 + Math.random() * 9000), level, forceArch, 1);
  };
  document.getElementById('overview').onclick = () => { crop.scale = 1; present(); };
  document.getElementById('focus-main').onclick = () => focusPoint(map.mainFocus, 2);
  document.getElementById('focus-alt').onclick = () => focusPoint(map.altFocus, 2);
  document.getElementById('toggle-doors').onclick = () => {
    doorsOpen = !doorsOpen;
    document.getElementById('toggle-doors').textContent = doorsOpen ? '성문 닫기' : '성문 열기';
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

  window.EN_JUSTICE_PREVIEW_API = {
    getForgeCount: () => Object.keys(forgeMap).length,
    setFloor: (fl, arch = '', seed = null, scale = 1) => rebuild(seed || document.getElementById('seed').value, fl, arch, scale),
    focusMain: (scale = 2) => focusPoint(map.mainFocus, scale),
    focusAlt: (scale = 2) => focusPoint(map.altFocus, scale),
    focusPoint: (x, y, scale = 2) => focusPoint({ x, y }, scale),
    setDoorsOpen: (open) => { doorsOpen = !!open; render(); },
    getMapInfo: () => ({ floor: map.floor, archetype: map.archetype, valid: map.valid, doors: map.doors, rooms: map.rooms, props: map.props.length }),
  };

  (async () => {
    forgeMap = await loadEnJusticeForgeSprites();
    const qs = new URLSearchParams(location.search);
    const qSeed = qs.get('seed') || 'justice-01';
    const qFloor = qs.has('floor') ? Number(qs.get('floor')) : 1;
    const qArch = qs.get('arch') || '';
    rebuild(qSeed, qFloor, qArch, 1);
    window.EN_JUSTICE_PREVIEW_READY = true;
  })();
})();
