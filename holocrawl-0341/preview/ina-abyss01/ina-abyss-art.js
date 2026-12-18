// Ninomae Ina'nis's Ancient Abyss 1-3F Renderer (DCSS 0.34.1 Abyss Equivalent · 1 Rune)
// Dual 6.3 seamless Abyss wall suites:
//   - Organic morphing Abyssal Ink-Rock & Purple Tentacles (wall_abyss_0..2, wall_abyss_vert_0..2)
//   - Protected Ancient Ones Cosmic Indigo & Golden-Halo Temple Monolith (wall_eldritch_0..2, wall_eldritch_vert_0..2)
// + Seamless Translucent Violet-Cyan Dimensional Rift Crystal Walls (wall_rift_0..2, wall_rift_vert_0..2 · 0px fusion)
// + Live DCSS abyss.cc Morphing + Purple/Blue Morph Smoke Clouds (CLOUD_PURPLE_SMOKE / CLOUD_BLUE_SMOKE)
// + Locked 50px 2-Head SD Ninomae Ina'nis x2, Official Takodachi, AO-chan Altar, HoloWater starwater, PixelCore 2D Light.
(() => {
  const tile = 32;
  const view = document.querySelector('canvas');
  const screen = view.getContext('2d');
  const layer = document.createElement('canvas');
  const paint = layer.getContext('2d');

  let level = 3;
  let forceArch = '';
  let doorsOpen = false;
  let autoTimer = null;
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
    if (x < 0 || y < 0 || x >= map.w || y >= map.h) return HoloInaAbyss.sampleOutside(map, x, y);
    return map.cells[y * map.w + x];
  }

  function isBarrier(t) { return t === HoloInaAbyss.WALL || t === HoloInaAbyss.ELDRITCH || t === HoloInaAbyss.RIFT; }
  function isBuiltConn(t) { return isBarrier(t) || t === HoloInaAbyss.DOOR; }
  function isVertDoorAt(x, y) {
    if (cellAt(x, y) !== HoloInaAbyss.DOOR) return false;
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

  // Organic Shifting Abyssal Void-Nerve Floor (authentic DCSS TILE_FLOOR_NERVES in cosmic indigo-violet!)
  const abyssNerveAtlas = makeAtlas(g => {
    g.fillStyle = '#241d3b';
    g.fillRect(0, 0, 128, 128);
    const tones = ['#282042', '#231b3a', '#2c234a', '#201936'];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const h = hash2(c + 7, r + 13, 31);
        g.fillStyle = tones[h % tones.length];
        g.fillRect(c * 16, r * 16, 16, 16);
        // Subtle organic void-ink & bioluminescent lavender nerve veins!
        if (h % 3 === 0) {
          g.fillStyle = '#3b2d66';
          g.fillRect(c * 16 + 2, r * 16 + 7, 10, 2);
          g.fillRect(c * 16 + 10, r * 16 + 5, 4, 2);
          g.fillStyle = '#5c4499';
          g.fillRect(c * 16 + 4, r * 16 + 7, 5, 1);
        } else if (h % 5 === 1) {
          g.fillStyle = '#18122b';
          g.fillRect(c * 16 + 5, r * 16 + 3, 2, 9);
          g.fillStyle = '#473678';
          g.fillRect(c * 16 + 7, r * 16 + 4, 1, 7);
        }
        // Tiny golden-star dust fleck
        if (h % 11 === 0) {
          g.fillStyle = '#b59246';
          g.fillRect(c * 16 + 11, r * 16 + 11, 2, 2);
        }
      }
    }
  });

  // Protected MMT_VAULT Ancient Ones Astral Indigo & Star-Gold Ceremonial Flagstones (128x128)
  const vaultStoneAtlas = makeAtlas(g => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x0 = c * 32, y0 = r * 32;
        const alt = ((r + c) & 1) === 0;
        g.fillStyle = alt ? '#312954' : '#29244a';
        g.fillRect(x0, y0, 32, 32);
        g.fillStyle = '#1a1530';
        g.fillRect(x0, y0, 32, 1);
        g.fillRect(x0, y0, 1, 32);
        g.fillStyle = alt ? '#453b73' : '#3a3266';
        g.fillRect(x0 + 1, y0 + 1, 30, 1);
        // Subtle celestial gold-cyan star stud
        g.fillStyle = alt ? '#a88438' : '#4a85b8';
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
      box('rgba(10, 6, 22, 0.44)', px, py, 32, 3);
      box('rgba(10, 6, 22, 0.18)', px, py + 3, 32, 3);
    }
    if (wW) {
      box('rgba(10, 6, 22, 0.30)', px, py, 3, 32);
      box('rgba(10, 6, 22, 0.14)', px + 3, py, 3, 32);
    }
    if (wNW && !wN && !wW) {
      box('rgba(10, 6, 22, 0.22)', px, py, 4, 4);
    }
  }

  function drawFloorTile(x, y, kind) {
    const px = x * tile, py = y * tile;
    const sx = (x * tile) & 127, sy = (y * tile) & 127;
    const atlas = (kind === HoloInaAbyss.VAULT_FLOOR || kind === HoloInaAbyss.CARPET) ? vaultStoneAtlas : abyssNerveAtlas;
    paint.drawImage(atlas, sx, sy, 32, 32, px, py, 32, 32);

    if (kind === HoloInaAbyss.CARPET) {
      // Astral Deep-Violet & Golden-Halo Occult Sanctuary Runner!
      const cN = cellAt(x, y - 1) === HoloInaAbyss.CARPET;
      const cS = cellAt(x, y + 1) === HoloInaAbyss.CARPET;
      const cW = cellAt(x - 1, y) === HoloInaAbyss.CARPET;
      const cE = cellAt(x + 1, y) === HoloInaAbyss.CARPET;
      const x0 = cW ? 0 : 4, x1 = cE ? 32 : 28;
      const y0 = cN ? 0 : 4, y1 = cS ? 32 : 28;
      box('#2a184d', px + x0, py + y0, x1 - x0, y1 - y0);
      box('#482a7d', px + x0 + (cW ? 0 : 1), py + y0 + (cN ? 0 : 1), (x1 - x0) - (cW ? 0 : 1) - (cE ? 0 : 1), (y1 - y0) - (cN ? 0 : 1) - (cS ? 0 : 1));
      if (!cW) box('#e8b84b', px + x0 + 2, py + y0 + (cN ? 0 : 2), 2, (y1 - y0) - (cN ? 0 : 2) - (cS ? 0 : 2));
      if (!cE) box('#e8b84b', px + x1 - 4, py + y0 + (cN ? 0 : 2), 2, (y1 - y0) - (cN ? 0 : 2) - (cS ? 0 : 2));
      if (!cN) box('#e8b84b', px + x0 + (cW ? 0 : 2), py + y0 + 2, (x1 - x0) - (cW ? 0 : 2) - (cE ? 0 : 2), 2);
      if (!cS) box('#e8b84b', px + x0 + (cW ? 0 : 2), py + y1 - 4, (x1 - x0) - (cW ? 0 : 2) - (cE ? 0 : 2), 2);
      box('#72d4ff', px + 14, py + 14, 4, 4);
      box('#ffe58c', px + 15, py + 15, 2, 2);
    } else if (kind === HoloInaAbyss.BRIDGE) {
      const bW = cellAt(x - 1, y) === HoloInaAbyss.BRIDGE;
      const bE = cellAt(x + 1, y) === HoloInaAbyss.BRIDGE;
      const bN = cellAt(x, y - 1) === HoloInaAbyss.BRIDGE;
      const bS = cellAt(x, y + 1) === HoloInaAbyss.BRIDGE;
      box('#1c1636', px, py, 32, 32);
      for (let py2 = 0; py2 < 32; py2 += 8) {
        box('#3d346b', px + 1, py + py2 + 1, 30, 6);
        box('#5b4f99', px + 1, py + py2 + 1, 30, 1);
        box('#282147', px + 1, py + py2 + 7, 30, 1);
      }
      if (!bW && cellAt(x - 1, y) === HoloInaAbyss.WATER) { box('#140f26', px, py, 4, 32); box('#e0ae48', px + 1, py, 2, 32); }
      if (!bE && cellAt(x + 1, y) === HoloInaAbyss.WATER) { box('#140f26', px + 28, py, 4, 32); box('#e0ae48', px + 29, py, 2, 32); }
      if (!bN && cellAt(x, y - 1) === HoloInaAbyss.WATER) { box('#140f26', px, py, 32, 4); box('#e0ae48', px, py + 1, 32, 2); }
      if (!bS && cellAt(x, y + 1) === HoloInaAbyss.WATER) { box('#140f26', px, py + 28, 32, 4); box('#e0ae48', px, py + 29, 32, 2); }
    }
    drawWallAO(x, y);
  }

  // Unified 4-Way 6.3 Seamless Abyssal Ink-Rock + Ancient Ones Temple + Rift Crystal Barrier Autotiler!
  function drawBuiltBarrierTile(x, y, t) {
    const px = x * tile, py = y * tile;
    const isRift = t === HoloInaAbyss.RIFT;
    const isEldritch = t === HoloInaAbyss.ELDRITCH || (isRift && map.vaultMask[y * map.w + x] === 1);
    const facePrefix = isEldritch ? 'wall_eldritch' : 'wall_abyss';
    const vertPrefix = isEldritch ? 'wall_eldritch_vert' : 'wall_abyss_vert';
    const roofVoid = isEldritch ? '#191533' : '#161129';
    const rimOut = '#0e0a1a';
    const rimHi = isEldritch ? '#f5cf6b' : '#b285f0';
    const rimMid = isEldritch ? '#a67b2e' : '#6c49a8';
    const rimLo = isEldritch ? '#4a3659' : '#332357';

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
    const fImg = forgeMap[isRift ? `wall_rift_${tx}` : `${facePrefix}_${tx}`];
    const vImg = forgeMap[`${vertPrefix}_${ty}`];
    const rvImg = forgeMap[`wall_rift_vert_${ty}`];

    const verticalRift = isRift && (bN || bS) && !bW && !bE;
    const showFace = openS && !verticalRift && !southIsVertDoor;

    const drawTopCoping6 = () => {
      box(rimOut, px, py, 32, 6);
      box(rimHi, px, py + 1, 32, 1);
      box(rimMid, px, py + 2, 32, 2);
      box(rimLo, px, py + 4, 32, 1);
    };

    // 1. HORIZONTAL SOUTH-FACING WALL OR TRANSLUCENT VOID-CRYSTAL RIFT BARRIER
    if (showFace) {
      box(roofVoid, px, py, 32, 32);
      drawTopCoping6();
      if (fImg) {
        paint.drawImage(fImg, 0, 0, Math.min(32, fImg.naturalWidth), Math.min(26, fImg.naturalHeight), px, py + 6, 32, 26);
      } else {
        box(isRift ? '#6a46b8' : (isEldritch ? '#352f66' : '#2d224f'), px, py + 6, 32, 26);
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

    // 2. VERTICAL TRANSLUCENT VOID-CRYSTAL RIFT COLUMN (ONLY when truly a free-standing vertical column!)
    if (isRift && openW && openE) {
      if (rvImg) {
        paint.drawImage(rvImg, 0, 0, 32, 32, px, py, 32, 32);
      } else {
        box('#744cc9', px, py, 32, 32);
      }
      if (openN) {
        box(rimOut, px, py, 32, 1);
        box(rimHi, px + 1, py + 1, 30, 1);
        box(rimMid, px + 1, py + 2, 30, 2);
      }
      return;
    }

    // 3. SOLID VOID ROOF / VERTICAL PARAPET / T-JUNCTIONS / CORNERS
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

    const northIsVertRift = nCell === HoloInaAbyss.RIFT && !isBuiltConn(cellAt(x - 1, y - 1)) && !isBuiltConn(cellAt(x + 1, y - 1));
    if (!openN && northIsVertRift) {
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

    // Organic ink-rock cavern void star-glints on deep solid ceiling blocks!
    if (!openN && !openW && !openE && nCell !== HoloInaAbyss.RIFT) {
      const h = hash2(x, y, 719);
      if (h % 5 === 0) {
        box('#2a204a', px + 8, py + 14, 14, 2);
        box('#3d2c6b', px + 14, py + 10, 2, 10);
      } else if (h % 9 === 0) {
        box('#6e4eb8', px + 15, py + 15, 2, 2);
      }
    }
  }

  // Organic 16-bit wispy pixel-art DCSS CLOUD_PURPLE_SMOKE / CLOUD_BLUE_SMOKE puffs on newly morphed tiles!
  function drawMorphCloud(c) {
    const px = c.x * tile, py = c.y * tile;
    const h = hash2(c.x, c.y, map.turn + 19);
    const isPurple = c.color === 'purple';
    const wisp = isPurple ? 'rgba(128, 78, 214, 0.30)' : 'rgba(84, 168, 232, 0.28)';
    const mid = isPurple ? 'rgba(176, 126, 250, 0.38)' : 'rgba(146, 216, 252, 0.36)';
    const mote = isPurple ? 'rgba(228, 198, 255, 0.65)' : 'rgba(210, 244, 255, 0.62)';
    const ox = (h % 5) - 2, oy = ((h >> 3) % 5) - 2;
    // Clustered organic pixel-art mist puffs (no boxy square orbs!)
    box(wisp, px + 5 + ox, py + 14 + oy, 16, 10);
    box(wisp, px + 11 + ox, py + 9 + oy, 14, 10);
    box(wisp, px + 7 + ox, py + 11 + oy, 18, 8);
    box(mid, px + 8 + ox, py + 13 + oy, 10, 6);
    box(mid, px + 14 + ox, py + 10 + oy, 8, 6);
    // Tiny drifting stardust/ink vapor motes
    box(mote, px + 10 + ox, py + 12 + oy, 2, 2);
    box(mote, px + 18 + ox, py + 16 + oy, 2, 2);
    box(mote, px + 14 + ox, py + 7 + oy, 2, 2);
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
    paint.fillStyle = 'rgba(10, 6, 24, 0.46)';
    paint.fillRect(Math.round(cx - sw / 2), bottomY - 2, sw, 4);
    paint.drawImage(img, dx, dy);
  }

  function render() {
    if (!map) return;
    const { w, h, cells } = map;
    layer.width = w * tile;
    layer.height = h * tile;
    paint.imageSmoothingEnabled = false;

    // 1. Base Abyss Nerve Floors, Cosmic Starwater Rivers, Organic Ink Walls & Ancient Ones Sanctums
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = cells[y * w + x];
        if (t === HoloInaAbyss.WATER) {
          if (typeof HoloWater !== 'undefined' && typeof HoloWater.drawTile === 'function') {
            const kAt = (nx, ny) => cellAt(nx, ny) === HoloInaAbyss.WATER ? 'deep' : 'land';
            const nb = {
              n: kAt(x, y - 1), s: kAt(x, y + 1), w: kAt(x - 1, y), e: kAt(x + 1, y),
              nw: kAt(x - 1, y - 1), ne: kAt(x + 1, y - 1), sw: kAt(x - 1, y + 1), se: kAt(x + 1, y + 1),
            };
            HoloWater.drawTile(paint, 'deep', x, y, nb, x * tile, y * tile, { theme: 'starwater' });
          } else {
            box('#121636', x * tile, y * tile, 32, 32);
          }
          const wN = cellAt(x, y - 1) === HoloInaAbyss.WATER;
          const wS = cellAt(x, y + 1) === HoloInaAbyss.WATER;
          const wW = cellAt(x - 1, y) === HoloInaAbyss.WATER;
          const wE = cellAt(x + 1, y) === HoloInaAbyss.WATER;
          if (!wN) { box('#130e26', x * tile, y * tile, 32, 1); box('#594494', x * tile, y * tile + 1, 32, 1); }
          if (!wS) { box('#594494', x * tile, y * tile + 30, 32, 1); box('#130e26', x * tile, y * tile + 31, 32, 1); }
          if (!wW) { box('#130e26', x * tile, y * tile, 1, 32); box('#594494', x * tile + 1, y * tile, 1, 32); }
          if (!wE) { box('#594494', x * tile + 30, y * tile, 1, 32); box('#130e26', x * tile + 31, y * tile, 1, 32); }
        } else if (isBarrier(t)) {
          drawBuiltBarrierTile(x, y, t);
        } else {
          drawFloorTile(x, y, t);
        }
      }
    }

    // 2. Fitted Arched 6.3 Abyssal & Ancient Ones Eldritch Vault Gates
    for (const d of map.doors) {
      const doorImg = d.kind === 'eldritch'
        ? (doorsOpen ? forgeMap.eldritch_door_open : forgeMap.eldritch_door_closed)
        : (doorsOpen ? forgeMap.abyss_door_open : forgeMap.abyss_door_closed);
      if (typeof HoloPortalDoorFit !== 'undefined' && doorImg) {
        const ty = ((d.y % 3) + 3) % 3;
        const northT = cellAt(d.x, d.y - 1);
        const vimg = northT === HoloInaAbyss.RIFT
          ? forgeMap[`wall_rift_vert_${ty}`]
          : (d.kind === 'eldritch' || northT === HoloInaAbyss.ELDRITCH)
            ? forgeMap[`wall_eldritch_vert_${ty}`]
            : forgeMap[`wall_abyss_vert_${ty}`];
        HoloPortalDoorFit.drawFittedDoor(paint, layer, d.x, d.y, doorImg, {
          isVert: d.vert,
          isOpen: doorsOpen,
          vimg,
        });
      }
    }

    // 3. Flat Floor Mosaics & Distortion Traps
    for (const p of map.props) if (p.flat) drawProp(p);

    // 4. Y-sorted Standing 6.3 Props, Portals, Takodachis, AO-chan & Locked 50px SD Ina Statues
    const standing = map.props.filter(p => !p.flat).sort((a, b) => a.y - b.y || a.x - b.x);
    for (const p of standing) drawProp(p);

    // 5. Morph Smoke Clouds (CLOUD_PURPLE_SMOKE / CLOUD_BLUE_SMOKE emitted when Abyss walls dissolve!)
    for (const c of map.morphClouds) drawMorphCloud(c);

    // 6. PixelCore 2D Computed Bioluminescent Cosmic Abyss Lighting!
    if (typeof HoloPixelLight !== 'undefined' && typeof HoloPixelLight.applyComputedLightMap === 'function') {
      const tileMask = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        tileMask[y * w + x] = isBarrier(cells[y * w + x]) ? 1 : 2;
      }
      const points = [];
      for (const p of map.props) {
        const cx = p.x * tile + 16, cy = p.y * tile + 12;
        if (p.kind === 'abyss_ink_brazier') {
          points.push({ x: cx, y: cy - 4, rx: 100, ry: 88, color: [0.68, 0.44, 1.0], intensity: 0.56, soft: true });
        } else if (p.kind === 'abyss_halo_brazier') {
          points.push({ x: cx, y: cy - 4, rx: 100, ry: 88, color: [1.0, 0.80, 0.40], intensity: 0.52, soft: true });
        } else if (p.kind === 'ina_abyssal_rune_shrine') {
          points.push({ x: cx, y: cy - 6, rx: 168, ry: 138, color: [0.76, 0.62, 1.0], intensity: 0.76, soft: true });
        } else if (p.kind === 'abyss_exit_rift') {
          points.push({ x: cx, y: cy - 4, rx: 130, ry: 112, color: [0.54, 0.92, 1.0], intensity: 0.66, soft: true });
        } else if (p.kind === 'abyss_descent_fissure') {
          points.push({ x: cx, y: cy, rx: 116, ry: 98, color: [0.62, 0.34, 1.0], intensity: 0.62, soft: true });
        } else if (p.kind === 'abyss_fake_exit') {
          points.push({ x: cx, y: cy - 4, rx: 112, ry: 96, color: [1.0, 0.30, 0.50], intensity: 0.56, soft: true });
        } else if (p.kind === 'aochan_altar') {
          points.push({ x: cx, y: cy - 6, rx: 118, ry: 100, color: [0.92, 0.52, 0.72], intensity: 0.54, soft: true });
        } else if (p.kind === 'ina_statue_default' || p.kind === 'ina_statue_artist') {
          points.push({ x: cx, y: cy - 6, rx: 78, ry: 66, color: [1.0, 0.86, 0.54], intensity: 0.36, soft: true });
        } else if (p.kind === 'abyss_void_trap') {
          points.push({ x: cx, y: cy + 4, rx: 52, ry: 44, color: [0.74, 0.50, 1.0], intensity: 0.32, soft: true });
        }
      }

      HoloPixelLight.applyComputedLightMap(paint, {
        bounds: { x: 0, y: 0, w: w * tile, h: h * tile },
        ambient: map.floor === 3 ? [0.64, 0.60, 0.78] : [0.68, 0.64, 0.80],
        tileMask,
        tileCols: w,
        tileRows: h,
        tileSize: tile,
        wallLightGain: 0.82,
        bayerSteps: 5,
        landBloom: 0.16,
        maxAdd: 0.92,
        points,
      });
    }

    // 7. Subtle infinite-Abyss edge mist fade (emphasizes borderless sliding window, ZERO outer wall!)
    const fw = w * tile, fh = h * tile, fade = 36;
    const gTop = paint.createLinearGradient(0, 0, 0, fade);
    gTop.addColorStop(0, 'rgba(14, 9, 28, 0.78)'); gTop.addColorStop(1, 'rgba(14, 9, 28, 0)');
    paint.fillStyle = gTop; paint.fillRect(0, 0, fw, fade);
    const gBot = paint.createLinearGradient(0, fh - fade, 0, fh);
    gBot.addColorStop(0, 'rgba(14, 9, 28, 0)'); gBot.addColorStop(1, 'rgba(14, 9, 28, 0.78)');
    paint.fillStyle = gBot; paint.fillRect(0, fh - fade, fw, fade);
    const gL = paint.createLinearGradient(0, 0, fade, 0);
    gL.addColorStop(0, 'rgba(14, 9, 28, 0.78)'); gL.addColorStop(1, 'rgba(14, 9, 28, 0)');
    paint.fillStyle = gL; paint.fillRect(0, 0, fade, fh);
    const gR = paint.createLinearGradient(fw - fade, 0, fw, 0);
    gR.addColorStop(0, 'rgba(14, 9, 28, 0)'); gR.addColorStop(1, 'rgba(14, 9, 28, 0.78)');
    paint.fillStyle = gR; paint.fillRect(fw - fade, 0, fade, fh);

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
      screen.fillStyle = '#120d22';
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
    roiling_chaos: '1F 요동치는 혼돈 심연 (Roiling Chaos)',
    star_river_chaos: '1F 별빛 심연 강변 혼돈 (River Chaos)',
    eldritch_columns: '1F 부서진 고대 열주 심연 (Column Chaos)',
    shattered_studio: '2F 파편화된 화실 잔해 (Shattered Studio)',
    mirage_labyrinth: '2F 거짓 출구 혼돈 미궁 (Mirage Labyrinth)',
    crystal_fracture: '2F 차원 수정 균열대 (Crystal Fracture)',
    star_stuff: '3F 별빛 5각 성좌 성소 (abyss.des Star Stuff)',
    jagged_claw: '3F 뒤틀린 촉수 발톱 폐허 (abyss.des Jagged Claw)',
    broken_spiral: '3F 부서진 별빛 나선 성소 (Broken Spiral)',
  };

  function updateStatus() {
    const loaded = Object.keys(forgeMap).length;
    const el = document.getElementById('status');
    if (!el || !map) return;
    el.textContent =
      `이나의 고대 심연 ${level}층 · ${ARCH_LABEL[map.archetype] || map.archetype} · 턴 ${map.turn} (변이 ${map.lastChangedCount}칸 · 연기 ${map.morphClouds.length}) · BFS ${map.valid ? 'OK' : 'FAIL'} · 순정 1× ${loaded}/${INA_ABYSS_FORGE_NAMES.length}종`;
  }

  function updateArchButtons() {
    const host = document.getElementById('arch-bar');
    if (!host) return;
    const list = level === 1 ? HoloInaAbyss.ARCHETYPES_1F : level === 2 ? HoloInaAbyss.ARCHETYPES_2F : HoloInaAbyss.ARCHETYPES_3F;
    host.hidden = list.length === 0;
    host.innerHTML = '';
    const lbl = document.createElement('span');
    lbl.textContent = `${level}층 심연 유형: `;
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

  function stopAuto() {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    const ab = document.getElementById('morph-auto');
    if (ab) { ab.textContent = '실시간 심연 변이 재생'; ab.setAttribute('aria-pressed', 'false'); }
  }

  function rebuild(autoFocus = false) {
    stopAuto();
    const seedInput = document.getElementById('seed');
    const seed = (seedInput && seedInput.value.trim()) || 'ina-01';
    map = HoloInaAbyss.generate(seed, level, forceArch || null);
    render();
    if (autoFocus && map.focus) focusAt(map.focus.x, map.focus.y, 2);
    else present();

    document.querySelectorAll('nav [data-floor]').forEach(b => {
      b.setAttribute('aria-pressed', String(Number(b.dataset.floor) === level));
    });
    const mainBtn = document.getElementById('focus-main');
    if (mainBtn) mainBtn.textContent = level === 3 ? '심연의 룬 성소 2× 확대' : level === 2 ? '뒤틀린 화실 볼트 2× 확대' : 'AO-chan 성소 2× 확대';
    const altBtn = document.getElementById('focus-alt');
    if (altBtn) altBtn.textContent = level === 2 ? '가짜 출구 함정 2× 확대' : '심연 탈출 균열 2× 확대';
    const doorBtn = document.getElementById('toggle-doors');
    if (doorBtn) doorBtn.textContent = doorsOpen ? '석문 닫기' : '석문 열기';
    updateArchButtons();
    updateStatus();

    const params = new URLSearchParams({ seed, floor: String(level) });
    if (forceArch) params.set('arch', forceArch);
    if (crop.scale > 1) params.set('view', 'detail');
    history.replaceState(null, '', `?${params}`);
  }

  function doMorph(turns) {
    if (!map) return null;
    const res = HoloInaAbyss.stepMorph(map, turns);
    render();
    updateStatus();
    return res;
  }

  window.INA_ABYSS_PREVIEW_API = {
    setFloor(fl, arch = '', seed = null, zoomScale = 1) {
      level = Number(fl) || 1;
      forceArch = arch || '';
      if (seed) document.getElementById('seed').value = seed;
      crop.scale = zoomScale;
      rebuild(zoomScale > 1);
      return { floor: level, archetype: map.archetype, valid: map.valid, doors: map.doors.length };
    },
    stepMorph(turns = 1) { return doMorph(turns); },
    shiftWorld(dx = 18, dy = 0) {
      if (!map) return null;
      const r = HoloInaAbyss.shiftWorld(map, dx, dy);
      render();
      updateStatus();
      return r;
    },
    focusMain(scale = 2) { if (map && map.focus) focusAt(map.focus.x, map.focus.y, scale); },
    focusAlt(scale = 2) { if (map && map.altFocus) focusAt(map.altFocus.x, map.altFocus.y, scale); },
    setDoorsOpen(flag) { doorsOpen = Boolean(flag); render(); },
    getForgeCount() { return Object.keys(forgeMap).length; },
  };

  async function boot() {
    const q = new URLSearchParams(location.search);
    if (q.get('seed')) document.getElementById('seed').value = q.get('seed');
    if (q.get('floor')) level = Math.max(1, Math.min(3, Number(q.get('floor')) || 3));
    if (q.get('arch')) forceArch = q.get('arch');
    const wantDetail = q.get('view') === 'detail';

    forgeMap = await loadInaAbyssForgeSprites();

    document.querySelectorAll('nav [data-floor]').forEach(btn => {
      btn.onclick = () => { level = Number(btn.dataset.floor); forceArch = ''; crop.scale = 1; rebuild(false); };
    });
    document.querySelector('form').onsubmit = e => { e.preventDefault(); rebuild(crop.scale > 1); };
    document.getElementById('random').onclick = () => {
      document.getElementById('seed').value = 'ina-' + Math.floor(1000 + Math.random() * 9000);
      rebuild(crop.scale > 1);
    };
    document.getElementById('overview').onclick = () => { crop.scale = 1; present(); };
    document.getElementById('focus-main').onclick = () => { if (map && map.focus) focusAt(map.focus.x, map.focus.y, 2); };
    document.getElementById('focus-alt').onclick = () => { if (map && map.altFocus) focusAt(map.altFocus.x, map.altFocus.y, 2); };
    document.getElementById('morph-1').onclick = () => doMorph(1);
    document.getElementById('morph-10').onclick = () => doMorph(10);
    const shiftBtn = document.getElementById('shift-world');
    if (shiftBtn) shiftBtn.onclick = () => {
      if (!map) return;
      HoloInaAbyss.shiftWorld(map, 16, 10);
      render();
      updateStatus();
    };
    document.getElementById('morph-auto').onclick = () => {
      if (autoTimer) { stopAuto(); return; }
      const ab = document.getElementById('morph-auto');
      ab.textContent = '심연 변이 일시정지';
      ab.setAttribute('aria-pressed', 'true');
      autoTimer = setInterval(() => doMorph(2), 450);
    };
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
    window.INA_ABYSS_PREVIEW_READY = true;
  }

  boot();
})();
