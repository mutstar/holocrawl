// EN Pandemonium I — EN Promise (1-3F · 80x70 DCSS Pandemonium Scale) Renderer
// Tri-Realm 6.3 Pure-1x Renderer (45/45):
//   - 1F IRyS:   Pearlescent Ivory & Plum-Amethyst Nephilim Cathedral + HoloWater starwater
//   - 2F Kronii: Royal Midnight-Navy & Brass Clockwork Labyrinth + HoloWater moat
//   - 3F Pan:$:  True Tri-Realm Split (West IRyS Nephilim · Center Baelz Crimson Chaos · East Kronii Clockwork)
//                with shared translucent Promise Prism-Glass observation walls + 0px HoloPortalDoorFit!
(() => {
  const tile = 32;
  const view = document.querySelector('canvas');
  const screen = view.getContext('2d');
  const layer = document.createElement('canvas');
  const paint = layer.getContext('2d');

  const G = window.HoloEnPromise;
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

  function zoneAt(x, y = 35) {
    if (map.floor === 1) return 'nephilim';
    if (map.floor === 2) return 'chrono';
    if (Math.hypot((x - 40) / 14.2, (y - 35) / 12.2) <= 1.0) return 'chaos';
    if (map.archetype === 'baelz_comet_maelstrom') {
      if (y >= 54 && Math.abs(x - 40) <= 11) return 'chaos';
      return x < 40 ? 'nephilim' : 'chrono';
    }
    if (x < 28 && y >= 15 && y <= 55) return 'nephilim';
    if (x > 52 && y >= 15 && y <= 55) return 'chrono';
    return 'chaos';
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

  // 1F IRyS Pearlescent-Plum Cathedral Marble Flagstones (128x128)
  const nephilimStoneAtlas = makeAtlas(g => {
    g.fillStyle = '#332438';
    g.fillRect(0, 0, 128, 128);
    const tones = ['#3c2b42', '#332438', '#44314a', '#2b1e30'];
    for (let r = 0; r < 4; r++) {
      const off = (r & 1) ? 16 : 0;
      for (let c = -1; c < 5; c++) {
        const x0 = c * 32 + off, y0 = r * 32;
        const h = hash2(c + 13, r + 5, 41);
        g.fillStyle = tones[h % tones.length];
        g.fillRect(x0 + 1, y0 + 1, 30, 30);
        g.fillStyle = '#1e1424';
        g.fillRect(x0, y0, 32, 1); g.fillRect(x0, y0, 1, 32);
        g.fillStyle = '#5e4566';
        g.fillRect(x0 + 2, y0 + 1, 28, 1);
        if (h % 6 === 0) {
          g.fillStyle = '#d96ba4';
          g.fillRect(x0 + 14, y0 + 15, 3, 2);
        }
      }
    }
  });

  // 2F Kronii Royal Midnight-Navy Clockwork Slate Flagstones (128x128)
  const chronoStoneAtlas = makeAtlas(g => {
    g.fillStyle = '#1f2e4d';
    g.fillRect(0, 0, 128, 128);
    const tones = ['#25375c', '#1f2e4d', '#2c416b', '#192640'];
    for (let r = 0; r < 4; r++) {
      const off = (r & 1) ? 16 : 0;
      for (let c = -1; c < 5; c++) {
        const x0 = c * 32 + off, y0 = r * 32;
        const h = hash2(c + 19, r + 11, 83);
        g.fillStyle = tones[h % tones.length];
        g.fillRect(x0 + 1, y0 + 1, 30, 30);
        g.fillStyle = '#121b30';
        g.fillRect(x0, y0, 32, 1); g.fillRect(x0, y0, 1, 32);
        g.fillStyle = '#3f5b8f';
        g.fillRect(x0 + 2, y0 + 1, 28, 1);
        if (h % 5 === 0) {
          g.fillStyle = '#cca049';
          g.fillRect(x0 + 14, y0 + 15, 4, 1);
        }
      }
    }
  });

  // 3F Baelz Volcanic Obsidian & Crimson-Tinted Chaos Steel Floor (128x128)
  const chaosStoneAtlas = makeAtlas(g => {
    g.fillStyle = '#291f26';
    g.fillRect(0, 0, 128, 128);
    const tones = ['#33252e', '#291f26', '#3b2b34', '#22181f'];
    for (let r = 0; r < 4; r++) {
      const off = (r & 1) ? 16 : 0;
      for (let c = -1; c < 5; c++) {
        const x0 = c * 32 + off, y0 = r * 32;
        const h = hash2(c + 29, r + 17, 131);
        g.fillStyle = tones[h % tones.length];
        g.fillRect(x0 + 1, y0 + 1, 30, 30);
        g.fillStyle = '#171016';
        g.fillRect(x0, y0, 32, 1); g.fillRect(x0, y0, 1, 32);
        g.fillStyle = '#573c4a';
        g.fillRect(x0 + 2, y0 + 1, 28, 1);
        if (h % 6 === 0) {
          g.fillStyle = '#d93848';
          g.fillRect(x0 + 12, y0 + 18, 4, 1);
        }
      }
    }
  });

  // IRyS Pearlescent Marble & Plum Checkered Sanctuary Plaza (128x128)
  const nephilimPlazaAtlas = makeAtlas(g => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x0 = c * 32, y0 = r * 32;
        const alt = ((r + c) & 1) === 0;
        g.fillStyle = alt ? '#5e4b66' : '#3d2c45';
        g.fillRect(x0, y0, 32, 32);
        g.fillStyle = '#211626';
        g.fillRect(x0, y0, 32, 1); g.fillRect(x0, y0, 1, 32);
        g.fillStyle = alt ? '#947aa1' : '#5e466b';
        g.fillRect(x0 + 1, y0 + 1, 30, 1);
        g.fillStyle = alt ? '#ff85bf' : '#7ae8ff';
        g.fillRect(x0 + 15, y0 + 15, 2, 2);
      }
    }
  });

  // Kronii Royal-Navy & Clockwork Brass Plaza (128x128)
  const chronoPlazaAtlas = makeAtlas(g => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x0 = c * 32, y0 = r * 32;
        const alt = ((r + c) & 1) === 0;
        g.fillStyle = alt ? '#2d4573' : '#213357';
        g.fillRect(x0, y0, 32, 32);
        g.fillStyle = '#131e36';
        g.fillRect(x0, y0, 32, 1); g.fillRect(x0, y0, 1, 32);
        g.fillStyle = alt ? '#4e73b5' : '#39558c';
        g.fillRect(x0 + 1, y0 + 1, 30, 1);
        g.fillStyle = alt ? '#f5d47a' : '#73dcff';
        g.fillRect(x0 + 15, y0 + 15, 2, 2);
      }
    }
  });

  // Baelz Crimson-Obsidian & Neon-Gold Chaos Plaza (128x128)
  const chaosPlazaAtlas = makeAtlas(g => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x0 = c * 32, y0 = r * 32;
        const alt = ((r + c) & 1) === 0;
        g.fillStyle = alt ? '#4d2631' : '#331c24';
        g.fillRect(x0, y0, 32, 32);
        g.fillStyle = '#1c0f14';
        g.fillRect(x0, y0, 32, 1); g.fillRect(x0, y0, 1, 32);
        g.fillStyle = alt ? '#853d50' : '#572e3b';
        g.fillRect(x0 + 1, y0 + 1, 30, 1);
        g.fillStyle = alt ? '#ffd24c' : '#57ede5';
        g.fillRect(x0 + 15, y0 + 15, 2, 2);
      }
    }
  });

  // Promise Celestial Star-Diamond Sanctum Floor (128x128)
  const diamondAtlas = makeAtlas(g => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x0 = c * 32, y0 = r * 32;
        const light = ((r + c) & 1) === 0;
        g.fillStyle = light ? '#463f63' : '#29243d';
        g.fillRect(x0, y0, 32, 32);
        g.fillStyle = '#161324';
        g.fillRect(x0, y0, 32, 1); g.fillRect(x0, y0, 1, 32);
        g.fillStyle = light ? '#746aa1' : '#403961';
        g.fillRect(x0 + 1, y0 + 1, 30, 1);
        g.fillStyle = light ? '#f5dc8c' : '#7ae8ff';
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
    const z = zoneAt(x, y);
    let atlas;
    if (kind === G.DIAMOND) atlas = diamondAtlas;
    else if (kind === G.PLAZA) atlas = z === 'nephilim' ? nephilimPlazaAtlas : (z === 'chrono' ? chronoPlazaAtlas : chaosPlazaAtlas);
    else atlas = z === 'nephilim' ? nephilimStoneAtlas : (z === 'chrono' ? chronoStoneAtlas : chaosStoneAtlas);
    paint.drawImage(atlas, sx, sy, 32, 32, px, py, 32, 32);

    if (kind === G.WALK) {
      const isWalkConn = (t) => t === G.WALK || t === G.DOOR;
      const cN = isWalkConn(cellAt(x, y - 1));
      const cS = isWalkConn(cellAt(x, y + 1));
      const cW = isWalkConn(cellAt(x - 1, y));
      const cE = isWalkConn(cellAt(x + 1, y));
      const x0 = cW ? 0 : 4, x1 = cE ? 32 : 28;
      const y0 = cN ? 0 : 4, y1 = cS ? 32 : 28;
      const edgeDark = z === 'nephilim' ? '#241429' : (z === 'chrono' ? '#121d36' : '#261117');
      const edgeMid = z === 'nephilim' ? '#9e4c7f' : (z === 'chrono' ? '#ad8532' : '#ad2232');
      const walkFill = z === 'nephilim' ? '#452b4a' : (z === 'chrono' ? '#233863' : '#471b26');
      const trim = z === 'nephilim' ? '#e8c4e0' : (z === 'chrono' ? '#ebd283' : '#f2c446');
      box(edgeDark, px + x0, py + y0, x1 - x0, y1 - y0);
      box(walkFill, px + x0 + (cW ? 0 : 1), py + y0 + (cN ? 0 : 1), (x1 - x0) - (cW ? 0 : 1) - (cE ? 0 : 1), (y1 - y0) - (cN ? 0 : 1) - (cS ? 0 : 1));
      if (!cW) { box(edgeMid, px + x0 + 1, py + y0 + (cN ? 0 : 1), 2, (y1 - y0) - (cN ? 0 : 1) - (cS ? 0 : 1)); box(trim, px + x0 + 3, py + y0 + (cN ? 0 : 3), 1, (y1 - y0) - (cN ? 0 : 3) - (cS ? 0 : 3)); }
      if (!cE) { box(edgeMid, px + x1 - 3, py + y0 + (cN ? 0 : 1), 2, (y1 - y0) - (cN ? 0 : 1) - (cS ? 0 : 1)); box(trim, px + x1 - 4, py + y0 + (cN ? 0 : 3), 1, (y1 - y0) - (cN ? 0 : 3) - (cS ? 0 : 3)); }
      if (!cN) { box(edgeMid, px + x0 + (cW ? 0 : 1), py + y0 + 1, (x1 - x0) - (cW ? 0 : 1) - (cE ? 0 : 1), 2); box(trim, px + x0 + (cW ? 0 : 3), py + y0 + 3, (x1 - x0) - (cW ? 0 : 3) - (cE ? 0 : 3), 1); }
      if (!cS) { box(edgeMid, px + x0 + (cW ? 0 : 1), py + y1 - 3, (x1 - x0) - (cW ? 0 : 1) - (cE ? 0 : 1), 2); box(trim, px + x0 + (cW ? 0 : 3), py + y1 - 4, (x1 - x0) - (cW ? 0 : 3) - (cE ? 0 : 3), 1); }
      if (((x + y) & 1) === 0) {
        box(trim, px + 15, py + 15, 2, 2);
      }
    } else if (kind === G.BRIDGE) {
      const bW = cellAt(x - 1, y) === G.BRIDGE;
      const bE = cellAt(x + 1, y) === G.BRIDGE;
      const bN = cellAt(x, y - 1) === G.BRIDGE;
      const bS = cellAt(x, y + 1) === G.BRIDGE;
      box('#191a26', px, py, 32, 32);
      for (let py2 = 0; py2 < 32; py2 += 8) {
        box(z === 'nephilim' ? '#5c4b66' : (z === 'chrono' ? '#445980' : '#573b44'), px + 1, py + py2 + 1, 30, 6);
        box(z === 'nephilim' ? '#a68fb5' : (z === 'chrono' ? '#85a6db' : '#966b78'), px + 1, py + py2 + 1, 30, 1);
        box('#242233', px + 1, py + py2 + 7, 30, 1);
      }
      const railCol = z === 'nephilim' ? '#f0c4e8' : (z === 'chrono' ? '#f5dc8c' : '#ff6b78');
      if (!bW && G.isLiquid(cellAt(x - 1, y))) { box('#141420', px, py, 4, 32); box(railCol, px + 1, py, 2, 32); }
      if (!bE && G.isLiquid(cellAt(x + 1, y))) { box('#141420', px + 28, py, 4, 32); box(railCol, px + 29, py, 2, 32); }
      if (!bN && G.isLiquid(cellAt(x, y - 1))) { box('#141420', px, py, 32, 4); box(railCol, px, py + 1, 32, 2); }
      if (!bS && G.isLiquid(cellAt(x, y + 1))) { box('#141420', px, py + 28, 32, 4); box(railCol, px, py + 29, 32, 2); }
    }
    drawWallAO(x, y);
  }

  function drawBuiltBarrierTile(x, y, t) {
    const px = x * tile, py = y * tile;
    const z = zoneAt(x, y);
    const isGlass = t === G.GLASS;
    const facePrefix = `wall_${z}`;
    const vertPrefix = `wall_${z}_vert`;
    const roofVoid = map.floor === 3
      ? '#15111f'
      : (z === 'nephilim' ? '#1c1221' : (z === 'chrono' ? '#121c33' : '#1a1219'));
    const rimOut = '#0c0e14';
    const rimHi = isGlass ? '#dcf8ff' : (z === 'nephilim' ? '#f2e8f7' : (z === 'chrono' ? '#f7e199' : '#ff6b78'));
    const rimMid = isGlass ? '#73a8d9' : (z === 'nephilim' ? '#a67eb8' : (z === 'chrono' ? '#c29438' : '#ba2435'));
    const rimLo = isGlass ? '#3f5a80' : (z === 'nephilim' ? '#543561' : (z === 'chrono' ? '#634817' : '#5c141d'));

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
    const fImg = forgeMap[isGlass ? `wall_prism_glass_${tx}` : `${facePrefix}_${tx}`];
    const vImg = forgeMap[`${vertPrefix}_${ty}`];
    const gvImg = forgeMap[`wall_prism_glass_vert_${ty}`];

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
        box(isGlass ? '#6bd8ff' : (z === 'nephilim' ? '#52345c' : (z === 'chrono' ? '#253d6e' : '#57202b')), px, py + 6, 32, 26);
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
        box('#6bd8ff', px, py, 32, 32);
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
          ? '#241c33'
          : (z === 'nephilim' ? '#2c1d33' : (z === 'chrono' ? '#1c2b4a' : '#2e1c28'));
        box(lineC, px + 5, py + 15, 22, 1);
        box(lineC, px + 15, py + 5, 1, 22);
      }
    }
  }

  function drawDoorTile(x, y) {
    drawFloorTile(x, y, G.WALK);
    const z = zoneAt(x, y);
    const isChaos = z === 'chaos';
    const doorName = isChaos
      ? (doorsOpen ? 'chaos_door_open' : 'chaos_door_closed')
      : (doorsOpen ? 'promise_door_open' : 'promise_door_closed');
    const vertPrefix = `wall_${z}_vert`;
    const ty = ((y % 3) + 3) % 3;
    const isVert = isVertDoorAt(x, y);
    const doorImg = forgeMap[doorName];
    if (typeof HoloPortalDoorFit !== 'undefined' && doorImg) {
      const northIsGlass = cellAt(x, y - 1) === G.GLASS;
      HoloPortalDoorFit.drawFittedDoor(paint, layer, x, y, doorImg, {
        isVert,
        isOpen: doorsOpen,
        vimg: northIsGlass ? forgeMap[`wall_prism_glass_vert_${ty}`] : forgeMap[`${vertPrefix}_${ty}`],
      });
    } else if (doorImg) {
      paint.drawImage(doorImg, x * tile + 2, y * tile + 1);
    } else {
      // Pure code fallback (?art=code)
      box('#0c0e14', x * tile + 2, y * tile + 1, 28, 31);
      box(doorsOpen ? '#3b334a' : (isChaos ? '#9e1f2d' : '#243c70'), x * tile + 4, y * tile + 3, 24, 27);
    }
  }

  function drawProp(p) {
    const img = forgeMap[p.kind];
    const cx = p.x * tile + 16;
    if (!img) {
      if (!p.flat) {
        box('#0c0e14', cx - 8, p.y * tile + 8, 16, 20);
        box('#7ae8ff', cx - 6, p.y * tile + 10, 12, 16);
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
    paint.fillStyle = map.floor === 1 ? '#17101c' : (map.floor === 2 ? '#10182b' : '#161018');
    paint.fillRect(0, 0, layer.width, layer.height);

    for (let y = 0; y < map.h; y++) {
      for (let x = 0; x < map.w; x++) {
        const t = map.cells[y * map.w + x];
        if (t === G.STARWATER || t === G.MOAT) {
          const isStar = t === G.STARWATER;
          if (typeof HoloWater !== 'undefined' && typeof HoloWater.drawTile === 'function') {
            const kAt = (nx, ny) => cellAt(nx, ny) === t ? 'shallow' : 'land';
            const nb = {
              n: kAt(x, y - 1), s: kAt(x, y + 1), w: kAt(x - 1, y), e: kAt(x + 1, y),
              nw: kAt(x - 1, y - 1), ne: kAt(x + 1, y - 1), sw: kAt(x - 1, y + 1), se: kAt(x + 1, y + 1),
            };
            HoloWater.drawTile(paint, 'shallow', x, y, nb, x * tile, y * tile, { theme: isStar ? 'starwater' : 'moat' });
          } else {
            box(isStar ? '#1e224d' : '#1b4770', x * tile, y * tile, 32, 32);
          }
          const wN = cellAt(x, y - 1) === t, wS = cellAt(x, y + 1) === t;
          const wW = cellAt(x - 1, y) === t, wE = cellAt(x + 1, y) === t;
          const rimO = isStar ? '#100c1f' : '#0c182c';
          const rimS = isStar ? '#6b4d82' : '#4a6da6';
          const rimT = isStar ? '#f0a6db' : '#9ee2ff';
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
        if (p.kind === 'promise_rune_shrine') {
          points.push({ x: lx - 22, y: ly - 6, rx: 148, ry: 124, color: [0.98, 0.44, 0.78], intensity: 0.54, soft: true });
          points.push({ x: lx + 22, y: ly - 6, rx: 148, ry: 124, color: [0.36, 0.86, 1.0], intensity: 0.56, soft: true });
          points.push({ x: lx, y: ly + 10, rx: 120, ry: 100, color: [1.0, 0.72, 0.28], intensity: 0.42, soft: true });
        } else if (p.kind === 'pan_exit_portal') points.push({ x: lx, y: ly, rx: 128, ry: 108, color: [0.44, 0.92, 1.0], intensity: 0.54, soft: true });
        else if (p.kind === 'pan_transit_portal') points.push({ x: lx, y: ly, rx: 128, ry: 108, color: [0.94, 0.34, 0.88], intensity: 0.54, soft: true });
        else if (p.kind === 'nephilim_brazier') points.push({ x: lx, y: ly - 4, rx: 98, ry: 86, color: [0.96, 0.48, 0.82], intensity: 0.48, soft: true });
        else if (p.kind === 'chrono_gear_brazier') points.push({ x: lx, y: ly - 4, rx: 98, ry: 86, color: [0.44, 0.86, 1.0], intensity: 0.48, soft: true });
        else if (p.kind === 'baelz_chaos_brazier') points.push({ x: lx, y: ly - 4, rx: 98, ry: 86, color: [1.0, 0.42, 0.28], intensity: 0.50, soft: true });
        else if (p.kind === 'bloom_gloom_shrine') points.push({ x: lx, y: ly, rx: 92, ry: 80, color: [0.96, 0.62, 0.88], intensity: 0.38, soft: true });
        else if (p.kind === 'boros_clock_shrine' || p.kind === 'kronii_clock_monolith') points.push({ x: lx, y: ly, rx: 94, ry: 82, color: [0.56, 0.88, 1.0], intensity: 0.38, soft: true });
        else if (p.kind === 'baelz_dice_altar') points.push({ x: lx, y: ly, rx: 104, ry: 88, color: [1.0, 0.52, 0.30], intensity: 0.44, soft: true });
        else if (p.kind === 'irys_crystal_pillar') points.push({ x: lx, y: ly - 6, rx: 74, ry: 66, color: [0.92, 0.54, 0.90], intensity: 0.32, soft: true });
        else if (p.kind === 'chaos_warp_trap') points.push({ x: lx, y: ly + 4, rx: 52, ry: 44, color: [0.92, 0.46, 0.96], intensity: 0.26, soft: true });
        else if (p.kind === 'irys_statue') points.push({ x: lx, y: ly - 6, rx: 80, ry: 68, color: [1.0, 0.58, 0.86], intensity: 0.34, soft: true });
        else if (p.kind === 'kronii_statue') points.push({ x: lx, y: ly - 6, rx: 80, ry: 68, color: [0.52, 0.88, 1.0], intensity: 0.34, soft: true });
        else if (p.kind === 'baelz_statue') points.push({ x: lx, y: ly - 6, rx: 80, ry: 68, color: [1.0, 0.52, 0.36], intensity: 0.34, soft: true });
      }
      HoloPixelLight.applyComputedLightMap(paint, {
        bounds: { x: 0, y: 0, w: map.w * tile, h: map.h * tile },
        ambient: map.floor === 1 ? [0.84, 0.78, 0.90] : (map.floor === 2 ? [0.76, 0.84, 0.96] : [0.82, 0.76, 0.86]),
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
      '1층 IRyS 희망·절망 네피림 대성당 (Pan)',
      '2층 크로니 영원 시계탑 미궁 (Pan)',
      '3층 벨즈 혼돈 대극장 & Promise 삼위일체 최심부 (Pan:$ · 1룬)',
    ];
    document.getElementById('status').textContent =
      `${flNames[map.floor]} · ${map.archetypeLabel} · 시드=${map.seed} · 크기=${map.w}×${map.h} · 방=${map.rooms || 0}실 · 문=${map.doors}개 · BFS=${map.valid ? 'PASS' : 'FAIL'} · 에셋=${Object.keys(forgeMap).length}/45`;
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
    rebuild(document.getElementById('seed').value.trim() || 'promise-01', level, forceArch, 1);
  };
  document.getElementById('random').onclick = () => {
    rebuild('promise-' + Math.floor(1000 + Math.random() * 9000), level, forceArch, 1);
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

  window.EN_PROMISE_PREVIEW_API = {
    getForgeCount: () => Object.keys(forgeMap).length,
    setFloor: (fl, arch = '', seed = null, scale = 1) => rebuild(seed || document.getElementById('seed').value, fl, arch, scale),
    focusMain: (scale = 2) => focusPoint(map.mainFocus, scale),
    focusAlt: (scale = 2) => focusPoint(map.altFocus, scale),
    setDoorsOpen: (open) => { doorsOpen = !!open; render(); },
    getMapInfo: () => ({ floor: map.floor, archetype: map.archetype, valid: map.valid, doors: map.doors, props: map.props.length }),
  };

  (async () => {
    forgeMap = await loadEnPromiseForgeSprites();
    const qs = new URLSearchParams(location.search);
    const qSeed = qs.get('seed') || 'promise-01';
    const qFloor = qs.has('floor') ? Number(qs.get('floor')) : 1;
    const qArch = qs.get('arch') || '';
    rebuild(qSeed, qFloor, qArch, 1);
    window.EN_PROMISE_PREVIEW_READY = true;
  })();
})();
