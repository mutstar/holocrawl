// ID Hell Vestibule (0F) + ID Gen 1 AREA 15 Lunar Eclipse & Alien Rift Hell (1-2F · 1 Rune) Renderer
// Dual-biome 6.3 Pure-1x Renderer:
//   - Vestibule (0F): Volcanic dark iron-basalt fortress + glowing lava trenches + 3 thematic ID subvault wings
//   - AREA 15 (1-2F): Lunar silver-indigo moonstone temple + translucent alien prism glass + cosmic starwater canyons
//   - Unified 4-Way 6.3 coping, 0px Alien Glass vertical/horizontal splice, HoloPortalDoorFit 28x31 arched doors,
//     HoloWater (lava + starwater), HoloPixelLight 2D dynamic lighting, and 3 locked 50px SD ID Gen 1 statues!
(() => {
  const tile = 32;
  const view = document.querySelector('canvas');
  const screen = view.getContext('2d');
  const layer = document.createElement('canvas');
  const paint = layer.getContext('2d');

  const G = window.HoloIdArea15;
  let level = 0;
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

  function themeAt(x, y) {
    if (x < 0 || y < 0 || x >= map.w || y >= map.h) return map.floor === 0 ? G.THEME_VEST : G.THEME_AREA15;
    return map.themes[y * map.w + x];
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

  // 0F Vestibule Volcanic Dark Basalt Iron Flagstones (128x128)
  const vestStoneAtlas = makeAtlas(g => {
    g.fillStyle = '#332930';
    g.fillRect(0, 0, 128, 128);
    const tones = ['#3a2e36', '#332930', '#41343d', '#2e242b'];
    for (let r = 0; r < 4; r++) {
      const off = (r & 1) ? 16 : 0;
      for (let c = -1; c < 5; c++) {
        const x0 = c * 32 + off, y0 = r * 32;
        const h = hash2(c + 13, r + 7, 41);
        g.fillStyle = tones[h % tones.length];
        g.fillRect(x0 + 1, y0 + 1, 30, 30);
        g.fillStyle = '#1f181d';
        g.fillRect(x0, y0, 32, 1);
        g.fillRect(x0, y0, 1, 32);
        g.fillStyle = '#574650';
        g.fillRect(x0 + 2, y0 + 1, 28, 1);
        if (h % 5 === 0) {
          g.fillStyle = '#9c3a20';
          g.fillRect(x0 + 10, y0 + 22, 6, 1);
          g.fillStyle = '#e87830';
          g.fillRect(x0 + 12, y0 + 22, 2, 1);
        }
      }
    }
  });

  // 0F Vestibule Ceremonial Basalt-Bronze Plaza Slabs (128x128)
  const vestPlazaAtlas = makeAtlas(g => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x0 = c * 32, y0 = r * 32;
        const alt = ((r + c) & 1) === 0;
        g.fillStyle = alt ? '#473a42' : '#3d3138';
        g.fillRect(x0, y0, 32, 32);
        g.fillStyle = '#241b21';
        g.fillRect(x0, y0, 32, 1);
        g.fillRect(x0, y0, 1, 32);
        g.fillStyle = alt ? '#66535f' : '#574650';
        g.fillRect(x0 + 1, y0 + 1, 30, 1);
        g.fillStyle = '#c46a2c';
        g.fillRect(x0 + 15, y0 + 15, 2, 2);
      }
    }
  });

  // 0F Vestibule West Wing (holoro Crimson-Iron Preview Slabs)
  const holoroStoneAtlas = makeAtlas(g => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x0 = c * 32, y0 = r * 32;
        const alt = ((r + c) & 1) === 0;
        g.fillStyle = alt ? '#4d2733' : '#401f2a';
        g.fillRect(x0, y0, 32, 32);
        g.fillStyle = '#261018';
        g.fillRect(x0, y0, 32, 1);
        g.fillRect(x0, y0, 1, 32);
        g.fillStyle = alt ? '#6e3a4a' : '#5e2f3e';
        g.fillRect(x0 + 1, y0 + 1, 30, 1);
        g.fillStyle = '#d9485e';
        g.fillRect(x0 + 15, y0 + 15, 2, 2);
      }
    }
  });

  // 0F Vestibule East Wing (holoh3ro Forge & Storm Slate)
  const h3roStoneAtlas = makeAtlas(g => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x0 = c * 32, y0 = r * 32;
        const alt = ((r + c) & 1) === 0;
        g.fillStyle = alt ? '#303c4f' : '#3a3342';
        g.fillRect(x0, y0, 32, 32);
        g.fillStyle = '#1b212e';
        g.fillRect(x0, y0, 32, 1);
        g.fillRect(x0, y0, 1, 32);
        g.fillStyle = alt ? '#4e6380' : '#5e4c5c';
        g.fillRect(x0 + 1, y0 + 1, 30, 1);
        g.fillStyle = alt ? '#5ad4f0' : '#f08a32';
        g.fillRect(x0 + 15, y0 + 15, 2, 2);
      }
    }
  });

  // 1-2F AREA 15 Lunar Silver-Blue Moonstone Flagstones (128x128)
  const eclipseStoneAtlas = makeAtlas(g => {
    g.fillStyle = '#334060';
    g.fillRect(0, 0, 128, 128);
    const tones = ['#3a486b', '#334060', '#415075', '#2e3957'];
    for (let r = 0; r < 4; r++) {
      const off = (r & 1) ? 16 : 0;
      for (let c = -1; c < 5; c++) {
        const x0 = c * 32 + off, y0 = r * 32;
        const h = hash2(c + 19, r + 23, 73);
        g.fillStyle = tones[h % tones.length];
        g.fillRect(x0 + 1, y0 + 1, 30, 30);
        g.fillStyle = '#1f2840';
        g.fillRect(x0, y0, 32, 1);
        g.fillRect(x0, y0, 1, 32);
        g.fillStyle = '#5c709e';
        g.fillRect(x0 + 2, y0 + 1, 28, 1);
        // Subtle stardust / lunar speck
        if (h % 4 === 0) {
          g.fillStyle = '#7cd8f0';
          g.fillRect(x0 + 6 + (h % 16), y0 + 10 + ((h >> 3) % 12), 1, 1);
        } else if (h % 7 === 0) {
          g.fillStyle = '#e8b954';
          g.fillRect(x0 + 14, y0 + 14, 2, 1);
        }
      }
    }
  });

  // 1-2F AREA 15 Ceremonial Pale Lunar Silver-Slate Sanctum Court (128x128)
  const eclipsePlazaAtlas = makeAtlas(g => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x0 = c * 32, y0 = r * 32;
        const alt = ((r + c) & 1) === 0;
        g.fillStyle = alt ? '#4b5b82' : '#404f73';
        g.fillRect(x0, y0, 32, 32);
        g.fillStyle = '#27314a';
        g.fillRect(x0, y0, 32, 1);
        g.fillRect(x0, y0, 1, 32);
        g.fillStyle = alt ? '#7589b8' : '#6376a3';
        g.fillRect(x0 + 1, y0 + 1, 30, 1);
        // Tiny lunar gold & cyan star stud
        g.fillStyle = alt ? '#e8bc52' : '#7ae2ff';
        g.fillRect(x0 + 15, y0 + 15, 2, 2);
      }
    }
  });

  function drawWallAO(x, y) {
    const px = x * tile, py = y * tile;
    const wN = isBarrier(cellAt(x, y - 1));
    const wW = isBarrier(cellAt(x - 1, y));
    const wNW = isBarrier(cellAt(x - 1, y - 1));
    const ao = 'rgba(10, 12, 24,';
    if (wN) {
      box(`${ao} 0.36)`, px, py, 32, 3);
      box(`${ao} 0.16)`, px, py + 3, 32, 3);
    }
    if (wW) {
      box(`${ao} 0.26)`, px, py, 3, 32);
      box(`${ao} 0.12)`, px + 3, py, 3, 32);
    }
    if (wNW && !wN && !wW) box(`${ao} 0.20)`, px, py, 4, 4);
  }

  function drawFloorTile(x, y, kind) {
    const px = x * tile, py = y * tile;
    const sx = (x * tile) & 127, sy = (y * tile) & 127;
    const th = themeAt(x, y);
    let atlas;
    if (th === G.THEME_AREA15) {
      atlas = kind === G.PLAZA ? eclipsePlazaAtlas : eclipseStoneAtlas;
    } else if (th === G.THEME_HOLORO) {
      atlas = holoroStoneAtlas;
    } else if (th === G.THEME_H3RO) {
      atlas = h3roStoneAtlas;
    } else {
      atlas = kind === G.PLAZA ? vestPlazaAtlas : vestStoneAtlas;
    }
    paint.drawImage(atlas, sx, sy, 32, 32, px, py, 32, 32);

    if (kind === G.WALK) {
      const cN = cellAt(x, y - 1) === G.WALK;
      const cS = cellAt(x, y + 1) === G.WALK;
      const cW = cellAt(x - 1, y) === G.WALK;
      const cE = cellAt(x + 1, y) === G.WALK;
      const x0 = cW ? 0 : 3, x1 = cE ? 32 : 29;
      const y0 = cN ? 0 : 3, y1 = cS ? 32 : 29;
      const isLunar = th === G.THEME_AREA15;
      const isCrimson = th === G.THEME_HOLORO;
      const edgeDark = isLunar ? '#233152' : (isCrimson ? '#4a1420' : '#3a1f1b');
      const edgeMid = isLunar ? '#8fa8d6' : (isCrimson ? '#b82e44' : '#c95c2c');
      const walkFill = isLunar ? '#5c6f9c' : (isCrimson ? '#592532' : '#523b3b');
      const goldTrim = isLunar ? '#f0c456' : '#e69840';
      box(edgeDark, px + x0, py + y0, x1 - x0, y1 - y0);
      box(walkFill, px + x0 + (cW ? 0 : 1), py + y0 + (cN ? 0 : 1), (x1 - x0) - (cW ? 0 : 1) - (cE ? 0 : 1), (y1 - y0) - (cN ? 0 : 1) - (cS ? 0 : 1));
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
      box(edgeDark, px + 14, py + 14, 4, 4);
      box(isLunar ? '#9be8ff' : '#ffb84d', px + 15, py + 15, 2, 2);
    } else if (kind === G.BRIDGE) {
      const isLunar = th === G.THEME_AREA15;
      const bW = cellAt(x - 1, y) === G.BRIDGE;
      const bE = cellAt(x + 1, y) === G.BRIDGE;
      const bN = cellAt(x, y - 1) === G.BRIDGE;
      const bS = cellAt(x, y + 1) === G.BRIDGE;
      const brBase = isLunar ? '#273554' : '#2e2226';
      const brSlab = isLunar ? '#6b7fa8' : '#57464e';
      const brHi = isLunar ? '#a6bce6' : '#856e78';
      const brLo = isLunar ? '#425378' : '#3a2d33';
      const railDark = isLunar ? '#1c2640' : '#1f1519';
      const railTrim = isLunar ? '#f0c456' : '#e07a32';
      box(brBase, px, py, 32, 32);
      for (let py2 = 0; py2 < 32; py2 += 8) {
        box(brSlab, px + 1, py + py2 + 1, 30, 6);
        box(brHi, px + 1, py + py2 + 1, 30, 1);
        box(brLo, px + 1, py + py2 + 7, 30, 1);
      }
      const isLiq = t => t === G.STARWATER || t === G.LAVA;
      if (!bW && isLiq(cellAt(x - 1, y))) { box(railDark, px, py, 4, 32); box(railTrim, px + 1, py, 2, 32); }
      if (!bE && isLiq(cellAt(x + 1, y))) { box(railDark, px + 28, py, 4, 32); box(railTrim, px + 29, py, 2, 32); }
      if (!bN && isLiq(cellAt(x, y - 1))) { box(railDark, px, py, 32, 4); box(railTrim, px, py + 1, 32, 2); }
      if (!bS && isLiq(cellAt(x, y + 1))) { box(railDark, px, py + 28, 32, 4); box(railTrim, px, py + 29, 32, 2); }
    }
    drawWallAO(x, y);
  }

  // Unified 4-Way 6.3 Seamless Wall + Translucent Alien Prism Glass Autotiler!
  function drawBuiltBarrierTile(x, y, t) {
    const px = x * tile, py = y * tile;
    const th = themeAt(x, y);
    const isLunar = map.floor > 0 || th === G.THEME_AREA15;
    const isGlass = t === G.GLASS;
    const facePrefix = isLunar ? 'wall_eclipse' : 'wall_vestibule';
    const vertPrefix = isLunar ? 'wall_eclipse_vert' : 'wall_vestibule_vert';
    const roofVoid = isLunar ? '#1a2238' : '#1c161b';
    const rimOut = isLunar ? '#111629' : '#140e12';
    const rimHi = isLunar ? '#d0e0ff' : '#9c838d';
    const rimMid = isLunar ? '#7e94c4' : '#634f59';
    const rimLo = isLunar ? '#435378' : '#3b2d34';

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
    const fImg = forgeMap[isGlass ? `wall_alien_glass_${tx}` : `${facePrefix}_${tx}`];
    const vImg = forgeMap[`${vertPrefix}_${ty}`];
    const gvImg = forgeMap[`wall_alien_glass_vert_${ty}`];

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
        box(isGlass ? '#4ad0e8' : '#3a486b', px, py + 6, 32, 26);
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

    if (isGlass) {
      if (gvImg) {
        paint.drawImage(gvImg, 0, 0, 32, 32, px, py, 32, 32);
        if (vImg) {
          paint.drawImage(vImg, 0, 0, 5, 32, px, py, 5, 32);
          paint.drawImage(vImg, 27, 0, 5, 32, px + 27, py, 5, 32);
        }
      } else {
        box('#4ad0e8', px, py, 32, 32);
      }
      if (openN) {
        box(rimOut, px, py, 32, 1);
        box(rimHi, px + 1, py + 1, 30, 1);
        box(rimMid, px + 1, py + 2, 30, 2);
      }
      return;
    }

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
      if (isNWBoxCorner) { box(rimOut, px, py, 1, 32); box(rimHi, px + 1, py + 1, 1, 5); }
      if (isNEBoxCorner) { box(rimOut, px + 31, py, 1, 32); box(rimLo, px + 30, py + 1, 1, 5); }
      return;
    }

    const isWestT = bN && bS && bW && openE && westShowsFace;
    const isEastT = bN && bS && bE && openW && eastShowsFace;
    if ((isWestT || isEastT) && vImg) {
      paint.drawImage(vImg, 0, 0, 32, 32, px, py, 32, 32);
      if (isWestT) {
        box(rimOut, px, py, 7, 6); box(rimHi, px, py + 1, 5, 1); box(rimMid, px, py + 2, 5, 2); box(rimLo, px, py + 4, 5, 1);
      } else {
        box(rimOut, px + 25, py, 7, 6); box(rimHi, px + 27, py + 1, 5, 1); box(rimMid, px + 27, py + 2, 5, 2); box(rimLo, px + 27, py + 4, 5, 1);
      }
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
        box(isLunar ? '#273354' : '#2e2229', px + 5, py + 15, 22, 1);
        box(isLunar ? '#273354' : '#2e2229', px + 15, py + 5, 1, 22);
      }
    }
  }

  function drawDoorTile(x, y) {
    drawFloorTile(x, y, G.WALK);
    const th = themeAt(x, y);
    const isLunar = map.floor > 0 || th === G.THEME_AREA15;
    const doorName = isLunar
      ? (doorsOpen ? 'eclipse_door_open' : 'eclipse_door_closed')
      : (doorsOpen ? 'vestibule_door_open' : 'vestibule_door_closed');
    const vertPrefix = isLunar ? 'wall_eclipse_vert' : 'wall_vestibule_vert';
    const ty = ((y % 3) + 3) % 3;
    const isVert = isVertDoorAt(x, y);
    const doorImg = forgeMap[doorName];
    if (typeof HoloPortalDoorFit !== 'undefined' && doorImg) {
      const northIsGlass = cellAt(x, y - 1) === G.GLASS;
      HoloPortalDoorFit.drawFittedDoor(paint, layer, x, y, doorImg, {
        isVert,
        isOpen: doorsOpen,
        vimg: northIsGlass ? forgeMap[`wall_alien_glass_vert_${ty}`] : forgeMap[`${vertPrefix}_${ty}`],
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
    // Grounded contact shadow ellipse
    const sw = Math.max(12, Math.min(img.naturalWidth - 4, 48));
    paint.fillStyle = 'rgba(8, 10, 22, 0.42)';
    paint.fillRect(Math.round(cx - sw / 2), bottomY - 3, sw, 5);
    paint.fillStyle = 'rgba(8, 10, 22, 0.24)';
    paint.fillRect(Math.round(cx - sw / 2 - 2), bottomY - 2, sw + 4, 3);
    paint.drawImage(img, dx, dy);
  }

  function render() {
    if (!map) return;
    layer.width = map.w * tile;
    layer.height = map.h * tile;
    paint.imageSmoothingEnabled = false;
    paint.fillStyle = map.floor === 0 ? '#161116' : '#12182b';
    paint.fillRect(0, 0, layer.width, layer.height);

    // 1. Base Floors, HoloWater (Starwater & Volcanic Lava), Walls & Alien Prism Glass
    for (let y = 0; y < map.h; y++) {
      for (let x = 0; x < map.w; x++) {
        const t = map.cells[y * map.w + x];
        if (t === G.STARWATER || t === G.LAVA) {
          const isLava = t === G.LAVA;
          if (typeof HoloWater !== 'undefined' && typeof HoloWater.drawTile === 'function') {
            const kAt = (nx, ny) => cellAt(nx, ny) === t ? 'shallow' : 'land';
            const nb = {
              n: kAt(x, y - 1), s: kAt(x, y + 1), w: kAt(x - 1, y), e: kAt(x + 1, y),
              nw: kAt(x - 1, y - 1), ne: kAt(x + 1, y - 1), sw: kAt(x - 1, y + 1), se: kAt(x + 1, y + 1),
            };
            HoloWater.drawTile(paint, 'shallow', x, y, nb, x * tile, y * tile, { theme: isLava ? 'lava' : 'starwater' });
          } else {
            box(isLava ? '#d95420' : '#1b2b59', x * tile, y * tile, 32, 32);
          }
          const wN = cellAt(x, y - 1) === t;
          const wS = cellAt(x, y + 1) === t;
          const wW = cellAt(x - 1, y) === t;
          const wE = cellAt(x + 1, y) === t;
          const rimOuter = isLava ? '#241418' : '#16203b';
          const rimStone = isLava ? '#664a50' : '#7086b8';
          const rimTrim = isLava ? '#d95826' : '#58c8e8';
          if (!wN) { box(rimOuter, x * tile, y * tile, 32, 1); box(rimStone, x * tile, y * tile + 1, 32, 1); box(rimTrim, x * tile, y * tile + 2, 32, 1); }
          if (!wS) { box(rimTrim, x * tile, y * tile + 29, 32, 1); box(rimStone, x * tile, y * tile + 30, 32, 1); box(rimOuter, x * tile, y * tile + 31, 32, 1); }
          if (!wW) { box(rimOuter, x * tile, y * tile, 1, 32); box(rimStone, x * tile + 1, y * tile, 1, 32); box(rimTrim, x * tile + 2, y * tile, 1, 32); }
          if (!wE) { box(rimTrim, x * tile + 29, y * tile, 1, 32); box(rimStone, x * tile + 30, y * tile, 1, 32); box(rimOuter, x * tile + 31, y * tile, 1, 32); }
        } else if (t === G.WALL || t === G.GLASS) {
          drawBuiltBarrierTile(x, y, t);
        } else if (t !== G.DOOR) {
          drawFloorTile(x, y, t);
        }
      }
    }

    // 2. Fitted Arched 6.3 Doors (0px spandrel seal after walls are drawn!)
    for (let y = 0; y < map.h; y++) {
      for (let x = 0; x < map.w; x++) {
        if (map.cells[y * map.w + x] === G.DOOR) drawDoorTile(x, y);
      }
    }

    // 3. Flat floor decals (traps & floor mosaic)
    for (const p of map.props) if (p.flat) drawProp(p);

    // 4. Standing props & 50px SD statues sorted by Y
    const standing = map.props.filter(p => !p.flat).sort((a, b) => a.y - b.y || a.x - b.x);
    for (const p of standing) drawProp(p);

    // 5. PixelCore 2D Computed Lighting (HoloPixelLight)
    if (typeof HoloPixelLight !== 'undefined' && typeof HoloPixelLight.applyComputedLightMap === 'function') {
      const tileMask = new Uint8Array(map.w * map.h);
      for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) {
        tileMask[y * map.w + x] = isBarrier(map.cells[y * map.w + x]) ? 1 : 2;
      }
      const points = [];
      for (const p of map.props) {
        const lx = p.x * tile + 16, ly = p.y * tile + 12;
        if (p.kind === 'area15_eclipse_rune_shrine') points.push({ x: lx, y: ly - 4, rx: 165, ry: 135, color: [1.0, 0.84, 0.42], intensity: 0.56, soft: true });
        else if (p.kind === 'geryon_horn_altar') points.push({ x: lx, y: ly - 4, rx: 160, ry: 130, color: [1.0, 0.56, 0.28], intensity: 0.54, soft: true });
        else if (p.kind === 'hell_gate_area15') points.push({ x: lx, y: ly, rx: 120, ry: 100, color: [0.46, 0.86, 1.0], intensity: 0.48, soft: true });
        else if (p.kind === 'hell_gate_holoro') points.push({ x: lx, y: ly, rx: 120, ry: 100, color: [1.0, 0.30, 0.40], intensity: 0.48, soft: true });
        else if (p.kind === 'hell_gate_h3ro') points.push({ x: lx, y: ly, rx: 120, ry: 100, color: [0.58, 0.84, 1.0], intensity: 0.46, soft: true });
        else if (p.kind === 'hell_exit_portal') points.push({ x: lx, y: ly, rx: 125, ry: 105, color: [1.0, 0.94, 0.72], intensity: 0.50, soft: true });
        else if (p.kind === 'hell_return_vestibule') points.push({ x: lx, y: ly, rx: 125, ry: 105, color: [1.0, 0.48, 0.24], intensity: 0.50, soft: true });
        else if (p.kind === 'risu_acorn_brazier') points.push({ x: lx, y: ly - 4, rx: 92, ry: 80, color: [1.0, 0.58, 0.24], intensity: 0.42, soft: true });
        else if (p.kind === 'moona_eclipse_brazier') points.push({ x: lx, y: ly - 4, rx: 92, ry: 80, color: [0.48, 0.90, 1.0], intensity: 0.42, soft: true });
        else if (p.kind === 'iofi_ufo_beacon') points.push({ x: lx, y: ly - 2, rx: 96, ry: 82, color: [0.46, 0.96, 0.80], intensity: 0.40, soft: true });
        else if (p.kind === 'eclipse_curse_trap') points.push({ x: lx, y: ly + 4, rx: 46, ry: 40, color: [0.98, 0.48, 0.26], intensity: 0.24, soft: true });
        else if (p.kind === 'moona_statue' || p.kind === 'risu_statue' || p.kind === 'iofi_statue') {
          points.push({ x: lx, y: ly - 6, rx: 72, ry: 60, color: [0.76, 0.88, 1.0], intensity: 0.28, soft: true });
        }
      }
      HoloPixelLight.applyComputedLightMap(paint, {
        bounds: { x: 0, y: 0, w: map.w * tile, h: map.h * tile },
        ambient: map.floor === 0 ? [0.84, 0.76, 0.78] : [0.78, 0.84, 0.94],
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
    const flNames = [
      '전실 (Vestibule of ID Hell)',
      '1층 AREA 15 월식·차원 외곽',
      '2층 AREA 15 심층 프리즘 미궁',
      '3층 AREA 15 개기월식 최심부 (Hell:$ · 월식의 룬)',
    ];
    const st = document.getElementById('status');
    st.textContent = `${flNames[map.floor]} · ${map.archetypeLabel} · 시드=${map.seed} · 크기=${map.w}×${map.h} · 문=${map.doors}개 · BFS=${map.valid ? 'PASS' : 'FAIL'} · 에셋=${Object.keys(forgeMap).length}/41`;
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
      b.onclick = () => {
        forceArch = a.id;
        rebuild(document.getElementById('seed').value, level, forceArch, 1);
      };
      bar.append(b);
    }
    document.querySelectorAll('nav button[data-floor]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.floor) === level));
    });
  }

  function rebuild(seedVal, fl, arch, scale = 1) {
    level = (fl === 0 || fl === 1 || fl === 2 || fl === 3) ? fl : 0;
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

  // UI Wiring
  document.querySelectorAll('nav button[data-floor]').forEach(btn => {
    btn.onclick = () => rebuild(document.getElementById('seed').value, Number(btn.dataset.floor), '', 1);
  });
  document.querySelector('form').onsubmit = e => {
    e.preventDefault();
    rebuild(document.getElementById('seed').value.trim() || 'area15-01', level, forceArch, 1);
  };
  document.getElementById('random').onclick = () => {
    const s = 'area15-' + Math.floor(1000 + Math.random() * 9000);
    rebuild(s, level, forceArch, 1);
  };
  document.getElementById('overview').onclick = () => { crop.scale = 1; present(); };
  document.getElementById('focus-main').onclick = () => focusPoint(map.mainFocus, 2);
  document.getElementById('focus-alt').onclick = () => focusPoint(map.altFocus, 2);
  document.getElementById('toggle-doors').onclick = () => {
    doorsOpen = !doorsOpen;
    document.getElementById('toggle-doors').textContent = doorsOpen ? '석문 닫기' : '석문 열기';
    render();
  };
  view.onclick = e => {
    if (crop.scale === 1) {
      const r = view.getBoundingClientRect();
      const lx = (e.clientX - r.left) * (view.width / r.width);
      const ly = (e.clientY - r.top) * (view.height / r.height);
      crop = { x: lx, y: ly, scale: 2 };
    } else {
      crop.scale = 1;
    }
    present();
  };

  window.ID_AREA15_PREVIEW_API = {
    getForgeCount: () => Object.keys(forgeMap).length,
    setFloor: (fl, arch = '', seed = null, scale = 1) => rebuild(seed || document.getElementById('seed').value, fl, arch, scale),
    focusMain: (scale = 2) => focusPoint(map.mainFocus, scale),
    focusAlt: (scale = 2) => focusPoint(map.altFocus, scale),
    setDoorsOpen: (open) => { doorsOpen = !!open; render(); },
    getMapInfo: () => ({ floor: map.floor, archetype: map.archetype, valid: map.valid, doors: map.doors, props: map.props.length }),
  };

  (async () => {
    forgeMap = await loadIdArea15ForgeSprites();
    const qs = new URLSearchParams(location.search);
    const qSeed = qs.get('seed') || 'area15-01';
    const qFloor = qs.has('floor') ? Number(qs.get('floor')) : 0;
    const qArch = qs.get('arch') || '';
    rebuild(qSeed, qFloor, qArch, 1);
    window.ID_AREA15_PREVIEW_READY = true;
  })();
})();
