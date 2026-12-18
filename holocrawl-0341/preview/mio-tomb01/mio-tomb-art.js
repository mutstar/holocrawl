// Ookami Mio's Yomi Ancient Tomb 1-3F Renderer (DCSS 0.34.1 Crypt + Tomb Combined · 1 Rune)
// Dual 6.3 seamless tomb wall suites:
//   1-2F: MioFa Forest Pale Mossy Limestone Kofun Crypt + Shinto White-Gravel & Forest-Emerald Procession Walk
//   3F:   Authentic DCSS Tomb Sunlit Golden Sandstone + MioFa Emerald Magatama Inlay + Golden Rune Sanctum
// + Seamless Horizontal & Vertical Translucent MioFa Light-Green Ofuda Spirit Barriers (0px coping/rail fusion)
// + 28x31 Arched Limestone/Sandstone Gates, Locked 50px 2-Head SD Mio x2, Hatotaurus Sphinx, HoloWater shrine spring.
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
    if (x < 0 || y < 0 || x >= map.w || y >= map.h) return HoloMioTomb.WALL;
    return map.cells[y * map.w + x];
  }

  function isBarrier(t) { return t === HoloMioTomb.WALL || t === HoloMioTomb.SEAL; }
  function isBuiltConn(t) { return t === HoloMioTomb.WALL || t === HoloMioTomb.SEAL || t === HoloMioTomb.DOOR; }
  function isVertDoorAt(x, y) {
    if (cellAt(x, y) !== HoloMioTomb.DOOR) return false;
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

  // 1-2F MioFa Forest Pale Weathered Mossy Limestone Flagstones (128x128)
  const cryptStoneAtlas = makeAtlas(g => {
    g.fillStyle = '#858f80';
    g.fillRect(0, 0, 128, 128);
    const tones = ['#8f998a', '#858f80', '#96a090', '#7e887a'];
    for (let r = 0; r < 4; r++) {
      const off = (r & 1) ? 16 : 0;
      for (let c = -1; c < 5; c++) {
        const x0 = c * 32 + off, y0 = r * 32;
        const h = hash2(c + 11, r + 11, 53);
        g.fillStyle = tones[h % tones.length];
        g.fillRect(x0 + 1, y0 + 1, 30, 30);
        g.fillStyle = '#5c6658';
        g.fillRect(x0, y0, 32, 1);
        g.fillRect(x0, y0, 1, 32);
        g.fillStyle = '#b4beb0';
        g.fillRect(x0 + 2, y0 + 1, 28, 1);
        // Subtle MioFa forest-green moss tufts tucked in occasional limestone mortar corners
        if (h % 3 === 0) {
          g.fillStyle = '#3b8c50';
          g.fillRect(x0 + 1, y0 + 1, 4, 2);
          g.fillRect(x0 + 1, y0 + 3, 2, 2);
          g.fillStyle = '#62c470';
          g.fillRect(x0 + 2, y0 + 1, 2, 1);
        } else if (h % 5 === 1) {
          g.fillStyle = '#3b8c50';
          g.fillRect(x0 + 26, y0 + 28, 4, 2);
          g.fillStyle = '#62c470';
          g.fillRect(x0 + 27, y0 + 28, 2, 1);
        }
      }
    }
  });

  // 1-2F Inner Shrine Limestone & Sage-Jade Ceremonial Court Slabs (128x128)
  const cryptPlazaAtlas = makeAtlas(g => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x0 = c * 32, y0 = r * 32;
        const alt = ((r + c) & 1) === 0;
        g.fillStyle = alt ? '#a2ac9d' : '#919d8c';
        g.fillRect(x0, y0, 32, 32);
        g.fillStyle = '#687364';
        g.fillRect(x0, y0, 32, 1);
        g.fillRect(x0, y0, 1, 32);
        g.fillStyle = alt ? '#c2cbbd' : '#b2beb0';
        g.fillRect(x0 + 1, y0 + 1, 30, 1);
        // MioFa forest-emerald stone center stud
        g.fillStyle = '#348c50';
        g.fillRect(x0 + 15, y0 + 15, 2, 2);
      }
    }
  });

  // 3F Authentic DCSS Tomb Sunlit Golden Sandstone & MioFa Emerald Inlaid Slabs (128x128)
  const tombPlazaAtlas = makeAtlas(g => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x0 = c * 32, y0 = r * 32;
        const alt = ((r + c) & 1) === 0;
        g.fillStyle = alt ? '#cbb07e' : '#bc9f6c';
        g.fillRect(x0, y0, 32, 32);
        g.fillStyle = '#8a6f44';
        g.fillRect(x0, y0, 32, 1);
        g.fillRect(x0, y0, 1, 32);
        g.fillStyle = alt ? '#e8d2a4' : '#dac190';
        g.fillRect(x0 + 1, y0 + 1, 30, 1);
        // Luminous MioFa emerald-jade geometric inlaid stone dot
        g.fillStyle = '#2d9959';
        g.fillRect(x0 + 15, y0 + 15, 2, 2);
      }
    }
  });

  function drawWallAO(x, y) {
    const px = x * tile, py = y * tile;
    const wN = isBarrier(cellAt(x, y - 1));
    const wW = isBarrier(cellAt(x - 1, y));
    const wNW = isBarrier(cellAt(x - 1, y - 1));
    const aoCol = map.floor === 3 ? 'rgba(48, 34, 16,' : 'rgba(26, 38, 28,';
    if (wN) {
      box(`${aoCol} 0.32)`, px, py, 32, 3);
      box(`${aoCol} 0.14)`, px, py + 3, 32, 3);
    }
    if (wW) {
      box(`${aoCol} 0.24)`, px, py, 3, 32);
      box(`${aoCol} 0.10)`, px + 3, py, 3, 32);
    }
    if (wNW && !wN && !wW) {
      box(`${aoCol} 0.18)`, px, py, 4, 4);
    }
  }

  function drawFloorTile(x, y, kind) {
    const px = x * tile, py = y * tile;
    const sx = (x * tile) & 127, sy = (y * tile) & 127;
    const isTomb = map.floor === 3;
    const atlas = isTomb ? tombPlazaAtlas : (kind === HoloMioTomb.PLAZA ? cryptPlazaAtlas : cryptStoneAtlas);
    paint.drawImage(atlas, sx, sy, 32, 32, px, py, 32, 32);

    if (kind === HoloMioTomb.CARPET) {
      // Shinto Sacred Pale Stone & MioFa Forest-Green Jade Procession Walk (NO red vault carpet!)
      const cN = cellAt(x, y - 1) === HoloMioTomb.CARPET;
      const cS = cellAt(x, y + 1) === HoloMioTomb.CARPET;
      const cW = cellAt(x - 1, y) === HoloMioTomb.CARPET;
      const cE = cellAt(x + 1, y) === HoloMioTomb.CARPET;
      const x0 = cW ? 0 : 3, x1 = cE ? 32 : 29;
      const y0 = cN ? 0 : 3, y1 = cS ? 32 : 29;
      const edgeDark = isTomb ? '#1d693e' : '#215e38';
      const edgeMid = isTomb ? '#35a862' : '#3a9c58';
      const walkFill = isTomb ? '#e4d3ac' : '#cdd8c6';
      const walkHi = isTomb ? '#f2e4c2' : '#dee8d8';
      const goldTrim = isTomb ? '#e3b84d' : '#c9ab5c';
      box(edgeDark, px + x0, py + y0, x1 - x0, y1 - y0);
      box(walkFill, px + x0 + (cW ? 0 : 1), py + y0 + (cN ? 0 : 1), (x1 - x0) - (cW ? 0 : 1) - (cE ? 0 : 1), (y1 - y0) - (cN ? 0 : 1) - (cS ? 0 : 1));
      // Subtle shrine flagstone paving sheen
      box(walkHi, px + x0 + (cW ? 0 : 4), py + y0 + (cN ? 0 : 4), Math.max(0, (x1 - x0) - (cW ? 0 : 4) - (cE ? 0 : 4)), 1);
      if (!cW) {
        box(edgeMid, px + x0 + 1, py + y0 + (cN ? 0 : 1), 3, (y1 - y0) - (cN ? 0 : 1) - (cS ? 0 : 1));
        box(goldTrim, px + x0 + 4, py + y0 + (cN ? 0 : 4), 1, (y1 - y0) - (cN ? 0 : 4) - (cS ? 0 : 4));
      }
      if (!cE) {
        box(edgeMid, px + x1 - 4, py + y0 + (cN ? 0 : 1), 3, (y1 - y0) - (cN ? 0 : 1) - (cS ? 0 : 1));
        box(goldTrim, px + x1 - 5, py + y0 + (cN ? 0 : 4), 1, (y1 - y0) - (cN ? 0 : 4) - (cS ? 0 : 4));
      }
      if (!cN) {
        box(edgeMid, px + x0 + (cW ? 0 : 1), py + y0 + 1, (x1 - x0) - (cW ? 0 : 1) - (cE ? 0 : 1), 3);
        box(goldTrim, px + x0 + (cW ? 0 : 4), py + y0 + 4, (x1 - x0) - (cW ? 0 : 4) - (cE ? 0 : 4), 1);
      }
      if (!cS) {
        box(edgeMid, px + x0 + (cW ? 0 : 1), py + y1 - 4, (x1 - x0) - (cW ? 0 : 1) - (cE ? 0 : 1), 3);
        box(goldTrim, px + x0 + (cW ? 0 : 4), py + y1 - 5, (x1 - x0) - (cW ? 0 : 4) - (cE ? 0 : 4), 1);
      }
      // Crisp MioFa light-green jade center stepping ornament
      box(edgeDark, px + 14, py + 14, 4, 4);
      box('#7cf094', px + 15, py + 15, 2, 2);
    } else if (kind === HoloMioTomb.BRIDGE) {
      // Ancient weathered pale limestone / sandstone carved shrine bridge over forest spring!
      const bW = cellAt(x - 1, y) === HoloMioTomb.BRIDGE;
      const bE = cellAt(x + 1, y) === HoloMioTomb.BRIDGE;
      const bN = cellAt(x, y - 1) === HoloMioTomb.BRIDGE;
      const bS = cellAt(x, y + 1) === HoloMioTomb.BRIDGE;
      const brBase = isTomb ? '#8a6d40' : '#5f695b';
      const brSlab = isTomb ? '#cfb27c' : '#9ca696';
      const brHi = isTomb ? '#edd8aa' : '#c0cbb9';
      const brLo = isTomb ? '#a38452' : '#7a8576';
      box(brBase, px, py, 32, 32);
      for (let py2 = 0; py2 < 32; py2 += 8) {
        box(brSlab, px + 1, py + py2 + 1, 30, 6);
        box(brHi, px + 1, py + py2 + 1, 30, 1);
        box(brLo, px + 1, py + py2 + 7, 30, 1);
      }
      if (!bW && cellAt(x - 1, y) === HoloMioTomb.WATER) { box('#1d472c', px, py, 4, 32); box('#52c470', px + 1, py, 2, 32); }
      if (!bE && cellAt(x + 1, y) === HoloMioTomb.WATER) { box('#1d472c', px + 28, py, 4, 32); box('#52c470', px + 29, py, 2, 32); }
      if (!bN && cellAt(x, y - 1) === HoloMioTomb.WATER) { box('#1d472c', px, py, 32, 4); box('#52c470', px, py + 1, 32, 2); }
      if (!bS && cellAt(x, y + 1) === HoloMioTomb.WATER) { box('#1d472c', px, py + 28, 32, 4); box('#52c470', px, py + 29, 32, 2); }
    }
    drawWallAO(x, y);
  }

  // Unified 4-Way 6.3 Seamless Tomb Wall + Translucent Ofuda Spirit Seal + Door Autotiler!
  function drawBuiltBarrierTile(x, y, t) {
    const px = x * tile, py = y * tile;
    const isTomb = map.floor === 3;
    const isSeal = t === HoloMioTomb.SEAL;
    const facePrefix = isTomb ? 'wall_tomb' : 'wall_crypt';
    const vertPrefix = isTomb ? 'wall_tomb_vert' : 'wall_crypt_vert';
    const roofVoid = isTomb ? '#3d2f1e' : '#2a382e';
    const rimOut = isTomb ? '#261c10' : '#1b261e';
    const rimHi = isTomb ? '#f5de9c' : '#cad6c2';
    const rimMid = isTomb ? '#bf9550' : '#7b9478';
    const rimLo = isTomb ? '#735428' : '#3e5945';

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
    const fImg = forgeMap[isSeal ? `wall_seal_${tx}` : `${facePrefix}_${tx}`];
    const vImg = forgeMap[`${vertPrefix}_${ty}`];
    const svImg = forgeMap[`wall_seal_vert_${ty}`];

    const verticalSeal = isSeal && (bN || bS) && !bW && !bE;
    const showFace = openS && !verticalSeal && !southIsVertDoor;

    const drawTopCoping6 = () => {
      box(rimOut, px, py, 32, 6);
      box(rimHi, px, py + 1, 32, 1);
      box(rimMid, px, py + 2, 32, 2);
      box(rimLo, px, py + 4, 32, 1);
    };

    // 1. HORIZONTAL SOUTH-FACING WALL OR BACKLIT OFUDA SPIRIT BARRIER (0px flush!)
    if (showFace) {
      box(roofVoid, px, py, 32, 32);
      drawTopCoping6();
      if (fImg) {
        paint.drawImage(fImg, 0, 0, Math.min(32, fImg.naturalWidth), Math.min(26, fImg.naturalHeight), px, py + 6, 32, 26);
        // On 3F sunlit golden sandstone Tomb walls, match top 5px golden cornice & bottom 3px sandstone plinth seamlessly!
        if (isSeal && isTomb) {
          const tombFace = forgeMap[`wall_tomb_${tx}`];
          if (tombFace) {
            paint.drawImage(tombFace, 0, 0, 32, 5, px, py + 6, 32, 5);
            paint.drawImage(tombFace, 0, 23, 32, 3, px, py + 29, 32, 3);
          }
        }
      } else {
        box(isSeal ? '#2c827e' : (isTomb ? '#262336' : '#3a3f52'), px, py + 6, 32, 26);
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

    // 2. VERTICAL TRANSLUCENT OFUDA SPIRIT SEAL COLUMN
    if (isSeal) {
      if (svImg) {
        paint.drawImage(svImg, 0, 0, 32, 32, px, py, 32, 32);
        // On 3F obsidian-gold Tomb walls, splice the exact 6px gold-jade outer vertical rails from wall_tomb_vert!
        if (isTomb && vImg) {
          paint.drawImage(vImg, 0, 0, 6, 32, px, py, 6, 32);
          paint.drawImage(vImg, 26, 0, 6, 32, px + 26, py, 6, 32);
        }
      } else {
        box('#247875', px, py, 32, 32);
      }
      if (openN) {
        box(rimOut, px, py, 32, 1);
        box(rimHi, px + 1, py + 1, 30, 1);
        box(rimMid, px + 1, py + 2, 30, 2);
      }
      return;
    }

    // 3. SOLID ROOF / VERTICAL PARAPET / T-JUNCTION PIER / CONVEX CORNER / INNER CORNER
    box(roofVoid, px, py, 32, 32);

    if (openW && openE && vImg) {
      paint.drawImage(vImg, 0, 0, 32, 32, px, py, 32, 32);
      if (openN) {
        box(rimOut, px, py, 32, 1);
        box(rimHi, px + 1, py + 1, 30, 1);
        box(rimMid, px + 1, py + 2, 30, 2);
      }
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

    // Lateral T-junction where a horizontal wing divider joins a 1-tile vertical parapet cleanly!
    const isWestT = bN && bS && bW && openE && westShowsFace;
    const isEastT = bN && bS && bE && openW && eastShowsFace;
    if ((isWestT || isEastT) && vImg) {
      paint.drawImage(vImg, 0, 0, 32, 32, px, py, 32, 32);
      if (isWestT) {
        box(rimOut, px, py, 7, 6);
        box(rimHi, px, py + 1, 5, 1);
        box(rimMid, px, py + 2, 5, 2);
        box(rimLo, px, py + 4, 5, 1);
      } else {
        box(rimOut, px + 25, py, 7, 6);
        box(rimHi, px + 27, py + 1, 5, 1);
        box(rimMid, px + 27, py + 2, 5, 2);
        box(rimLo, px + 27, py + 4, 5, 1);
      }
      return;
    }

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

    if (openN) {
      box(rimOut, px, py, 32, 5);
      box(rimHi, px + (openW ? 1 : 0), py + 1, 32 - (openW ? 1 : 0) - (openE ? 1 : 0), 1);
      box(rimMid, px + (openW ? 1 : 0), py + 2, 32 - (openW ? 1 : 0) - (openE ? 1 : 0), 2);
      box(rimLo, px + (openW ? 1 : 0), py + 4, 32 - (openW ? 1 : 0) - (openE ? 1 : 0), 1);
    }

    if (!openN && nCell === HoloMioTomb.SEAL) {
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

    if (!openN && !openW && !openE && nCell !== HoloMioTomb.SEAL) {
      const h = hash2(x, y, 619);
      if (h % 4 === 0) {
        box(isTomb ? '#52402a' : '#384a3d', px + 5, py + 15, 22, 1);
        box(isTomb ? '#52402a' : '#384a3d', px + 15, py + 5, 1, 22);
      }
    }
  }

  function drawWallProp(wp) {
    const img = forgeMap[wp.kind];
    if (!img) return;
    const cx = wp.x * tile + 16;
    const cy = wp.y * tile + 17;
    const dx = Math.round(cx - img.naturalWidth / 2);
    const dy = Math.round(cy - img.naturalHeight / 2);
    paint.fillStyle = 'rgba(8, 8, 14, 0.36)';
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
    paint.fillStyle = 'rgba(8, 8, 14, 0.44)';
    paint.fillRect(Math.round(cx - sw / 2), bottomY - 2, sw, 4);
    paint.drawImage(img, dx, dy);
  }

  function render() {
    if (!map) return;
    const { w, h, cells } = map;
    layer.width = w * tile;
    layer.height = h * tile;
    paint.imageSmoothingEnabled = false;
    const isTomb = map.floor === 3;

    // 1. Base Floors, Sanzu Spirit River, Kofun Walls & Backlit Ofuda Spirit Barriers
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = cells[y * w + x];
        if (t === HoloMioTomb.WATER) {
          if (typeof HoloWater !== 'undefined' && typeof HoloWater.drawTile === 'function') {
            const kAt = (nx, ny) => cellAt(nx, ny) === HoloMioTomb.WATER ? 'shallow' : 'land';
            const nb = {
              n: kAt(x, y - 1), s: kAt(x, y + 1), w: kAt(x - 1, y), e: kAt(x + 1, y),
              nw: kAt(x - 1, y - 1), ne: kAt(x + 1, y - 1), sw: kAt(x - 1, y + 1), se: kAt(x + 1, y + 1),
            };
            HoloWater.drawTile(paint, 'shallow', x, y, nb, x * tile, y * tile, { theme: 'shrine' });
          } else {
            box('#297c74', x * tile, y * tile, 32, 32);
          }
          const wN = cellAt(x, y - 1) === HoloMioTomb.WATER;
          const wS = cellAt(x, y + 1) === HoloMioTomb.WATER;
          const wW = cellAt(x - 1, y) === HoloMioTomb.WATER;
          const wE = cellAt(x + 1, y) === HoloMioTomb.WATER;
          const rimOuter = isTomb ? '#5c4626' : '#384a3d';
          const rimStone = isTomb ? '#d9bc84' : '#a8b5a2';
          const rimTrim = isTomb ? '#49ba6c' : '#429e5a';
          if (!wN) { box(rimOuter, x * tile, y * tile, 32, 1); box(rimStone, x * tile, y * tile + 1, 32, 1); box(rimTrim, x * tile, y * tile + 2, 32, 1); }
          if (!wS) { box(rimTrim, x * tile, y * tile + 29, 32, 1); box(rimStone, x * tile, y * tile + 30, 32, 1); box(rimOuter, x * tile, y * tile + 31, 32, 1); }
          if (!wW) { box(rimOuter, x * tile, y * tile, 1, 32); box(rimStone, x * tile + 1, y * tile, 1, 32); box(rimTrim, x * tile + 2, y * tile, 1, 32); }
          if (!wE) { box(rimTrim, x * tile + 29, y * tile, 1, 32); box(rimStone, x * tile + 30, y * tile, 1, 32); box(rimOuter, x * tile + 31, y * tile, 1, 32); }
        } else if (t === HoloMioTomb.WALL || t === HoloMioTomb.SEAL) {
          drawBuiltBarrierTile(x, y, t);
        } else {
          drawFloorTile(x, y, t);
        }
      }
    }

    // 2. Fitted Arched 6.3 Crypt & Yomi Tomb Gates (0px spandrel seal!)
    const vertPrefix = isTomb ? 'wall_tomb_vert' : 'wall_crypt_vert';
    for (const d of map.doors) {
      const doorImg = d.kind === 'tomb'
        ? (doorsOpen ? forgeMap.tomb_door_open : forgeMap.tomb_door_closed)
        : (doorsOpen ? forgeMap.crypt_door_open : forgeMap.crypt_door_closed);
      if (typeof HoloPortalDoorFit !== 'undefined' && doorImg) {
        const ty = ((d.y % 3) + 3) % 3;
        const northIsSeal = cellAt(d.x, d.y - 1) === HoloMioTomb.SEAL;
        HoloPortalDoorFit.drawFittedDoor(paint, layer, d.x, d.y, doorImg, {
          isVert: d.vert,
          isOpen: doorsOpen,
          vimg: (northIsSeal && !isTomb) ? forgeMap[`wall_seal_vert_${ty}`] : forgeMap[`${vertPrefix}_${ty}`],
        });
      }
    }

    // 3. Wall-mounted Bronze Wolf-Crest & Ofuda Plaques
    for (const wp of map.wallProps) drawWallProp(wp);

    // 4. Flat Floor Mosaics & Curse Seal Traps (`mio_tarot_floor_crest`, `curse_seal_trap`)
    for (const p of map.props) if (p.flat) drawProp(p);

    // 5. Shared 6.3 Stairs (< escape / upstairs, > downstairs on 1-2F)
    if (stairs[0].complete && stairs[0].naturalWidth > 0) {
      for (const up of map.upstairs) paint.drawImage(stairs[0], up.x * tile, up.y * tile);
    }
    if (map.downstairs && stairs[1].complete && stairs[1].naturalWidth > 0) {
      paint.drawImage(stairs[1], map.downstairs.x * tile, map.downstairs.y * tile);
    }

    // 6. Y-sorted Standing 6.3 Props & Locked 50px SD Ookami Mio Statues
    const standing = map.props.filter(p => !p.flat).sort((a, b) => a.y - b.y || a.x - b.x);
    for (const p of standing) drawProp(p);

    // 7. PixelCore 2D Computed Lighting (Ghostly Jade Soul Fire + Crimson Shrine Fire + Golden Rune Radiance!)
    if (typeof HoloPixelLight !== 'undefined' && typeof HoloPixelLight.applyComputedLightMap === 'function') {
      const tileMask = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        tileMask[y * w + x] = isBarrier(cells[y * w + x]) ? 1 : 2;
      }
      const points = [];
      for (const p of map.props) {
        const cx = p.x * tile + 16, cy = p.y * tile + 12;
        if (p.kind === 'spirit_brazier_jade') {
          points.push({ x: cx, y: cy - 4, rx: 96, ry: 84, color: [0.42, 0.96, 0.58], intensity: 0.42, soft: true });
        } else if (p.kind === 'spirit_brazier_amber') {
          points.push({ x: cx, y: cy - 4, rx: 96, ry: 84, color: [1.0, 0.72, 0.36], intensity: 0.40, soft: true });
        } else if (p.kind === 'mio_golden_rune_shrine') {
          points.push({ x: cx, y: cy - 6, rx: 158, ry: 130, color: [1.0, 0.90, 0.52], intensity: 0.54, soft: true });
        } else if (p.kind === 'mio_tarot_altar') {
          points.push({ x: cx, y: cy, rx: 84, ry: 72, color: [0.58, 0.96, 0.68], intensity: 0.32, soft: true });
        } else if (p.kind === 'magatama_pedestal' || p.kind === 'yomi_sarcophagus_open') {
          points.push({ x: cx, y: cy, rx: 64, ry: 54, color: [0.44, 0.94, 0.64], intensity: 0.28, soft: true });
        } else if (p.kind === 'curse_seal_trap') {
          points.push({ x: cx, y: cy + 4, rx: 42, ry: 38, color: [0.96, 0.42, 0.36], intensity: 0.22, soft: true });
        } else if (p.kind === 'mio_statue_default' || p.kind === 'mio_statue_miko') {
          points.push({ x: cx, y: cy - 6, rx: 68, ry: 58, color: [0.82, 0.98, 0.78], intensity: 0.26, soft: true });
        }
      }
      for (const up of map.upstairs) {
        points.push({ x: up.x * tile + 16, y: up.y * tile + 16, rx: 78, ry: 66, color: [0.84, 0.98, 0.86], intensity: 0.28, soft: true });
      }
      if (map.downstairs) {
        points.push({ x: map.downstairs.x * tile + 16, y: map.downstairs.y * tile + 16, rx: 80, ry: 68, color: [1.0, 0.86, 0.50], intensity: 0.34, soft: true });
      }

      HoloPixelLight.applyComputedLightMap(paint, {
        bounds: { x: 0, y: 0, w: w * tile, h: h * tile },
        ambient: isTomb ? [0.92, 0.88, 0.78] : [0.84, 0.89, 0.82],
        tileMask,
        tileCols: w,
        tileRows: h,
        tileSize: tile,
        wallLightGain: 0.78,
        bayerSteps: 5,
        landBloom: 0.14,
        maxAdd: 0.82,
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
      screen.fillStyle = '#111118';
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
    crypt_procession: '1F 고분 석관 삼열 회랑 (Crypt Procession)',
    layered_kofun: '1F 삼도천 해자 고분 성소 (Layered Kofun)',
    catacomb_wings: '1F 납골당 6실 지하 회랑 (Catacomb Wings)',
    ambush_pillars: '2F 돌죽 Tomb:2 석비 매복실 (Ambush Pillars)',
    ambush_arcs: '2F 황천 이중 아치 매복실 (Ambush Arcs)',
    ambush_sanzu: '2F 삼도천 영혼섬 매복실 (Ambush Sanzu)',
    tomb_classic: '3F 돌죽 Tomb:$ 전방후원분 대묘실 (Classic Dome)',
    tomb_curves: '3F 황천 곡선 회랑 성소 (Curved Cloister)',
    tomb_layered: '3F 삼중 부적 결계 성소 (Layered Sanctum)',
  };

  function updateArchButtons() {
    const host = document.getElementById('arch-bar');
    if (!host) return;
    const list = level === 1 ? HoloMioTomb.ARCHETYPES_1F : level === 2 ? HoloMioTomb.ARCHETYPES_2F : HoloMioTomb.ARCHETYPES_3F;
    host.hidden = list.length === 0;
    host.innerHTML = '';
    const lbl = document.createElement('span');
    lbl.textContent = `${level}층 능묘 유형: `;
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
    const seed = (seedInput && seedInput.value.trim()) || 'mio-01';
    map = HoloMioTomb.generate(seed, level, forceArch || null);
    render();
    if (autoFocus && map.focus) focusAt(map.focus.x, map.focus.y, 2);
    else present();

    document.querySelectorAll('nav [data-floor]').forEach(b => {
      b.setAttribute('aria-pressed', String(Number(b.dataset.floor) === level));
    });
    const mainBtn = document.getElementById('focus-main');
    if (mainBtn) mainBtn.textContent = level === 3 ? '흑랑의 황금 룬 성소 2× 확대' : '핵심 석실 2× 확대';
    const southBtn = document.getElementById('focus-south');
    if (southBtn) {
      southBtn.hidden = level === 2;
      southBtn.textContent = level === 3 ? '남쪽 진입·보물익 2× 확대' : '남쪽 석관 행렬 2× 확대';
    }
    const doorBtn = document.getElementById('toggle-doors');
    if (doorBtn) doorBtn.textContent = doorsOpen ? '석문 닫기' : '석문 열기';
    updateArchButtons();

    const loaded = Object.keys(forgeMap).length;
    document.getElementById('status').textContent =
      `미오의 황천 고대 능묘 ${level}층 · ${ARCH_LABEL[map.archetype] || map.archetype} · ${map.w}×${map.h}칸 · 석문 ${map.doors.length}개 · BFS ${map.valid ? 'OK' : 'FAIL'} · 순정 1× ${loaded}/${MIO_TOMB_FORGE_NAMES.length}종`;

    const params = new URLSearchParams({ seed, floor: String(level) });
    if (forceArch) params.set('arch', forceArch);
    if (crop.scale > 1) params.set('view', 'detail');
    history.replaceState(null, '', `?${params}`);
  }

  window.MIO_TOMB_PREVIEW_API = {
    setFloor(fl, arch = '', seed = null, zoomScale = 1) {
      level = Number(fl) || 1;
      forceArch = arch || '';
      if (seed) document.getElementById('seed').value = seed;
      crop.scale = zoomScale;
      rebuild(zoomScale > 1);
      return { floor: level, archetype: map.archetype, valid: map.valid, doors: map.doors.length };
    },
    focusMain(scale = 2) { if (map && map.focus) focusAt(map.focus.x, map.focus.y, scale); },
    focusSouth(scale = 2) { if (map && map.southFocus) focusAt(map.southFocus.x, map.southFocus.y, scale); },
    setDoorsOpen(flag) { doorsOpen = Boolean(flag); render(); },
    getForgeCount() { return Object.keys(forgeMap).length; },
  };

  async function boot() {
    const q = new URLSearchParams(location.search);
    if (q.get('seed')) document.getElementById('seed').value = q.get('seed');
    if (q.get('floor')) level = Math.max(1, Math.min(3, Number(q.get('floor')) || 3));
    if (q.get('arch')) forceArch = q.get('arch');
    const wantDetail = q.get('view') === 'detail';

    forgeMap = await loadMioTombForgeSprites();
    await Promise.all(stairs.map(im => im.complete ? null : new Promise(r => { im.onload = r; im.onerror = r; })));

    document.querySelectorAll('nav [data-floor]').forEach(btn => {
      btn.onclick = () => { level = Number(btn.dataset.floor); forceArch = ''; crop.scale = 1; rebuild(false); };
    });
    document.querySelector('form').onsubmit = e => { e.preventDefault(); rebuild(crop.scale > 1); };
    document.getElementById('random').onclick = () => {
      document.getElementById('seed').value = 'mio-' + Math.floor(1000 + Math.random() * 9000);
      rebuild(crop.scale > 1);
    };
    document.getElementById('overview').onclick = () => { crop.scale = 1; present(); };
    document.getElementById('focus-main').onclick = () => { if (map && map.focus) focusAt(map.focus.x, map.focus.y, 2); };
    document.getElementById('focus-south').onclick = () => { if (map && map.southFocus) focusAt(map.southFocus.x, map.southFocus.y, 2); };
    document.getElementById('toggle-doors').onclick = () => {
      doorsOpen = !doorsOpen;
      render();
      document.getElementById('toggle-doors').textContent = doorsOpen ? '석문 닫기' : '석문 열기';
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
    window.MIO_TOMB_PREVIEW_READY = true;
  }

  boot();
})();
