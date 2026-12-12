// Clockwork Circus 1-3F Renderer
// (Cecilia Immergreen x Omaru Polka · DCSS 0.34.1 Spider Nest equivalent)
// Matte 128x128 backstage mahogany-slate & circus parquet floors, 16-bit clockwork walnut-bronze cavern walls (x),
// crimson-cream striped circus big-top vault walls (c), HoloWater (shrine) coolant pools/moats,
// 1x silver puppet wire snare traps ('^'), HoloPixelLight 3-step + 4x4 Bayer pixel lighting,
// north/west 6px wall AO, pure-1x Astra sprites, integer 2x detail zoom, zero artificial zone boxes, and ?art=code fallback.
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
    if (x < 0 || y < 0 || x >= map.w || y >= map.h) return ClockworkSpider.ROCK;
    return map.cells[y * map.w + x];
  }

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

  // 1. Matte 128x128 Backstage Aged Walnut-Slate Workshop Floor (low-contrast, zero busy noise!)
  function buildCavernFloorAtlas() {
    const cv = document.createElement('canvas');
    cv.width = 128; cv.height = 128;
    const g = cv.getContext('2d');
    g.fillStyle = '#3c3435';
    g.fillRect(0, 0, 128, 128);

    const tones = ['#3f3738', '#3a3233', '#433a3b', '#383031', '#403838'];
    for (let r = 0; r < 8; r++) {
      const y0 = r * 16;
      const off = (r & 1) ? 16 : 0;
      for (let c = -1; c < 5; c++) {
        const x0 = c * 32 + off;
        const h = hash2(c + 11, r + 17, 53);
        g.fillStyle = tones[h % tones.length];
        g.fillRect(x0 + 1, y0 + 1, 30, 14);
        // Soft dark wood/slate seam
        g.fillStyle = '#2d2627';
        g.fillRect(x0, y0, 32, 1);
        g.fillRect(x0, y0, 1, 16);
        // Subtle top bevel
        g.fillStyle = '#483f40';
        g.fillRect(x0 + 2, y0 + 1, 28, 1);
        // Occasional tiny recessed tarnished brass pin
        if ((h & 7) === 0) {
          g.fillStyle = '#6f5c41';
          g.fillRect(x0 + 3, y0 + 3, 1, 1);
          g.fillRect(x0 + 28, y0 + 12, 1, 1);
        }
      }
    }
    for (let y = 0; y < 128; y += 2) {
      for (let x = 0; x < 128; x += 2) {
        const n = periodicNoise(x, y, 64, 29);
        if (n > 0.70) {
          g.fillStyle = 'rgba(98, 86, 78, 0.12)';
          g.fillRect(x, y, 2, 2);
        } else if (n < 0.28) {
          g.fillStyle = 'rgba(22, 16, 18, 0.16)';
          g.fillRect(x, y, 2, 2);
        }
      }
    }
    return cv;
  }

  // 2. Matte 128x128 Circus Ring & Clockwork Pavilion Stage Parquet Floor
  function buildRingFloorAtlas() {
    const cv = document.createElement('canvas');
    cv.width = 128; cv.height = 128;
    const g = cv.getContext('2d');
    g.fillStyle = '#4c403a';
    g.fillRect(0, 0, 128, 128);

    const tones = ['#51443d', '#493d37', '#554840', '#463a35'];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x0 = c * 32, y0 = r * 32;
        const h = hash2(c, r, 89);
        g.fillStyle = tones[(r + c + (h & 1)) % tones.length];
        g.fillRect(x0 + 1, y0 + 1, 30, 30);
        // Subtle aged parquet border
        g.fillStyle = '#362d29';
        g.fillRect(x0, y0, 32, 1);
        g.fillRect(x0, y0, 1, 32);
        g.fillStyle = '#5f5047';
        g.fillRect(x0 + 2, y0 + 1, 28, 1);
        // Subtle antique brass & verdigris diamond inlay at center
        if ((r + c) % 2 === 0) {
          g.fillStyle = '#7e6a46';
          g.fillRect(x0 + 15, y0 + 14, 2, 4);
          g.fillRect(x0 + 14, y0 + 15, 4, 2);
          g.fillStyle = '#4e7c6c';
          g.fillRect(x0 + 15, y0 + 15, 2, 2);
        }
      }
    }
    return cv;
  }

  const cavernAtlas = buildCavernFloorAtlas();
  const ringAtlas = buildRingFloorAtlas();

  function applyWallAO(x, y) {
    const left = x * tile, top = y * tile;
    if (ClockworkSpider.isWall(cellAt(x, y - 1))) {
      box('rgba(12, 9, 12, 0.36)', left, top, tile, 3);
      box('rgba(12, 9, 12, 0.16)', left, top + 3, tile, 3);
    }
    if (ClockworkSpider.isWall(cellAt(x - 1, y))) {
      box('rgba(12, 9, 12, 0.24)', left, top, 3, tile);
      box('rgba(12, 9, 12, 0.10)', left + 3, top, 3, tile);
    }
  }

  function drawFloorTile(x, y) {
    const left = x * tile, top = y * tile;
    paint.drawImage(cavernAtlas, (x & 3) * 32, (y & 3) * 32, 32, 32, left, top, 32, 32);
    applyWallAO(x, y);
  }

  function drawRingFloorTile(x, y) {
    const left = x * tile, top = y * tile;
    paint.drawImage(ringAtlas, (x & 3) * 32, (y & 3) * 32, 32, 32, left, top, 32, 32);
    applyWallAO(x, y);
  }

  function drawCarpetTile(x, y) {
    const left = x * tile, top = y * tile;
    const h = hash2(x, y, 211);
    box('#6a1e2e', left, top, tile, tile);
    // Subtle woven crimson velvet grain
    for (let py = 2; py < 30; py += 4) {
      box((py & 4) ? '#732334' : '#611a29', left + 2, top + py, 28, 2);
    }
    // Gold circus fringe border wherever carpet meets non-carpet!
    const nN = cellAt(x, y - 1) !== ClockworkSpider.CARPET;
    const nS = cellAt(x, y + 1) !== ClockworkSpider.CARPET;
    const nW = cellAt(x - 1, y) !== ClockworkSpider.CARPET;
    const nE = cellAt(x + 1, y) !== ClockworkSpider.CARPET;
    if (nN) { box('#c99a4a', left, top, tile, 2); box('#8b6226', left, top + 2, tile, 1); }
    if (nS) { box('#c99a4a', left, top + 30, tile, 2); box('#8b6226', left, top + 29, tile, 1); }
    if (nW) { box('#c99a4a', left, top, 2, tile); box('#8b6226', left + 2, top, 1, tile); }
    if (nE) { box('#c99a4a', left + 30, top, 2, tile); box('#8b6226', left + 29, top, 1, tile); }
    // Tiny antique gold diamond card-suit pip on alternating tiles
    if (((x + y) & 1) === 0 && !nN && !nS) {
      box('#b5893e', left + 15, top + 14, 2, 4);
      box('#b5893e', left + 14, top + 15, 4, 2);
    } else if ((h & 7) === 0) {
      box('#8c2c3f', left + 14, top + 15, 4, 2);
    }
    applyWallAO(x, y);
  }

  // 3. Backstage Clockwork Walnut-Bronze Cavern Walls (ROCK = x)
  function drawRockWallTile(x, y) {
    const left = x * tile, top = y * tile;
    const southOpen = !ClockworkSpider.isWall(cellAt(x, y + 1));
    const northOpen = !ClockworkSpider.isWall(cellAt(x, y - 1));
    const westOpen = !ClockworkSpider.isWall(cellAt(x - 1, y));
    const eastOpen = !ClockworkSpider.isWall(cellAt(x + 1, y));
    const h = hash2(x, y, 71);

    // Deep dark antique mahogany roof slab
    box('#1d1719', left, top, tile, tile);

    if (southOpen) {
      // Exposed front wall elevation (DCSS 16-bit architectural wainscoting + clockwork brass trim!)
      // Top cornice cap (y = 0..8)
      box('#2c2224', left, top, tile, 9);
      box('#48393a', left, top + 7, tile, 2);
      box('#624f49', left, top + 8, tile, 1);
      // Recessed dark walnut paneled body (y = 9..26)
      box('#3a2c2b', left, top + 9, tile, 18);
      box('#302323', left + 2, top + 11, 12, 13);
      box('#302323', left + 17, top + 11, 13, 13);
      box('#4c3a37', left + 3, top + 12, 10, 1);
      box('#4c3a37', left + 18, top + 12, 11, 1);
      // Occasional recessed verdigris-bronze gear motif embedded in wall panel!
      if ((h % 5) === 0) {
        box('#38574f', left + 12, top + 13, 8, 8);
        box('#4f7b6e', left + 14, top + 15, 4, 4);
        box('#8d7344', left + 15, top + 16, 2, 2);
        box('#5e8e7e', left + 15, top + 12, 2, 1);
        box('#5e8e7e', left + 15, top + 21, 2, 1);
        box('#5e8e7e', left + 11, top + 16, 1, 2);
        box('#5e8e7e', left + 20, top + 16, 1, 2);
      } else if ((h % 5) === 2) {
        // Tarnished brass rivet trim
        box('#7c6540', left + 4, top + 14, 2, 2);
        box('#7c6540', left + 26, top + 14, 2, 2);
      }
      // Heavy bronze baseboard plinth (y = 27..31)
      box('#2a2324', left, top + 27, tile, 5);
      box('#5a4b3d', left, top + 27, tile, 1);
      box('#191416', left, top + 31, tile, 1);
    } else {
      // Interior wall roof with subtle dark timber beams & exposed edges
      box('#231b1d', left + 1, top + 1, 30, 30);
      if (northOpen) {
        box('#5a4946', left, top, tile, 2);
        box('#3e3131', left, top + 2, tile, 2);
      }
      if (westOpen) {
        box('#4e3e3d', left, top, 2, tile);
        box('#332829', left + 2, top, 2, tile);
      }
      if (eastOpen) {
        box('#3c3030', left + 30, top, 2, tile);
      }
      if ((h & 15) === 0 && !northOpen && !westOpen && !eastOpen) {
        // Tiny subtle verdigris roof hatch plate
        box('#2a2224', left + 8, top + 8, 16, 16);
        box('#382e30', left + 9, top + 9, 14, 1);
      }
    }
  }

  // 4. Crimson-and-Cream Striped Circus Big-Top Vault Walls (TENT_WALL = c)
  function drawTentWallTile(x, y) {
    const left = x * tile, top = y * tile;
    const southOpen = !ClockworkSpider.isWall(cellAt(x, y + 1));
    const northOpen = !ClockworkSpider.isWall(cellAt(x, y - 1));
    const westOpen = !ClockworkSpider.isWall(cellAt(x - 1, y));
    const eastOpen = !ClockworkSpider.isWall(cellAt(x + 1, y));

    box('#22161a', left, top, tile, tile);

    if (southOpen) {
      // Ornate gold-trimmed dark mahogany circus cornice (y = 0..8)
      box('#3b1f26', left, top, tile, 7);
      box('#c79647', left, top + 6, tile, 2);
      box('#f0cb78', left + 2, top + 6, tile - 4, 1);
      box('#4e291d', left, top + 8, tile, 1);

      // Vertical pleated Crimson & Warm-Cream Circus Tent Canvas Stripes (y = 9..26)
      for (let sx = 0; sx < 32; sx += 8) {
        const isCrimson = ((sx >> 3) + (x & 1)) % 2 === 0;
        if (isCrimson) {
          box('#7a2232', left + sx, top + 9, 8, 18);
          box('#942c3e', left + sx + 2, top + 9, 4, 18);
          box('#5b1825', left + sx, top + 9, 1, 18);
        } else {
          box('#c6b496', left + sx, top + 9, 8, 18);
          box('#ddd0b5', left + sx + 2, top + 9, 4, 18);
          box('#9d8b70', left + sx, top + 9, 1, 18);
        }
      }
      // Scalloped gold valance shadow along top of canvas
      box('rgba(28, 14, 18, 0.35)', left, top + 9, tile, 2);
      // Heavy mahogany & brass base rail (y = 27..31)
      box('#3a2722', left, top + 27, tile, 4);
      box('#8c6b3b', left, top + 27, tile, 1);
      box('#1c1315', left, top + 31, tile, 1);
    } else {
      // Striped crimson-burgundy tent canopy roof
      box('#311a21', left + 1, top + 1, 30, 30);
      for (let sx = 2; sx < 30; sx += 8) {
        box('#42222c', left + sx, top + 2, 4, 28);
      }
      if (northOpen) {
        box('#c79647', left, top, tile, 2);
        box('#732635', left, top + 2, tile, 2);
      }
      if (westOpen) {
        box('#b88940', left, top, 2, tile);
        box('#5e202d', left + 2, top, 2, tile);
      }
      if (eastOpen) {
        box('#9c7234', left + 30, top, 2, tile);
      }
    }
  }

  // 5. Circus Brass-and-Mahogany Double Doors (DOOR = +)
  function drawDoorTile(x, y) {
    drawRingFloorTile(x, y);
    const left = x * tile, top = y * tile;
    // Recessed 28x32 DCSS arched mahogany-and-brass circus double doors!
    box('#1d1416', left + 2, top + 1, 28, 30);
    box('#7e6036', left + 3, top + 2, 26, 28);
    box('#4e222a', left + 5, top + 4, 10, 24);
    box('#4e222a', left + 17, top + 4, 10, 24);
    box('#6b2e39', left + 6, top + 5, 8, 22);
    box('#6b2e39', left + 18, top + 5, 8, 22);
    // Gold diamond inlays & brass handles
    box('#d6a855', left + 9, top + 10, 2, 4);
    box('#d6a855', left + 21, top + 10, 2, 4);
    box('#f0cf7b', left + 13, top + 16, 2, 3);
    box('#f0cf7b', left + 17, top + 16, 2, 3);
    box('#28191b', left + 15, top + 3, 2, 26);
  }

  // 6. Clockwork Coolant Water via Shared HoloWater ('shrine' emerald-verdigris theme!)
  function waterKindAt(x, y) {
    const c = cellAt(x, y);
    if (c === ClockworkSpider.DEEP_WATER) return 'deep';
    if (c === ClockworkSpider.SHALLOW_WATER) return 'shallow';
    if (ClockworkSpider.isWall(c)) return 'wall';
    return 'land';
  }

  function drawWaterTile(x, y, isDeep) {
    const left = x * tile, top = y * tile;
    if (typeof HoloWater !== 'undefined' && typeof HoloWater.drawTile === 'function') {
      if (!isDeep) {
        paint.drawImage(cavernAtlas, (x & 3) * 32, (y & 3) * 32, 32, 32, left, top, 32, 32);
      }
      const neighbors = {
        n: waterKindAt(x, y - 1),
        s: waterKindAt(x, y + 1),
        w: waterKindAt(x - 1, y),
        e: waterKindAt(x + 1, y),
        nw: waterKindAt(x - 1, y - 1),
        ne: waterKindAt(x + 1, y - 1),
        sw: waterKindAt(x - 1, y + 1),
        se: waterKindAt(x + 1, y + 1),
      };
      HoloWater.drawTile(
        paint,
        isDeep ? 'deep' : 'shallow',
        x, y,
        neighbors,
        left, top,
        { theme: 'shrine', overFloor: !isDeep }
      );
    } else {
      box(isDeep ? '#0c2729' : '#1e5752', left, top, tile, tile);
      box(isDeep ? '#1b4749' : '#3d8e84', left + 4, top + 10, 12, 2);
      box(isDeep ? '#1b4749' : '#3d8e84', left + 14, top + 22, 10, 2);
    }
    applyWallAO(x, y);
  }

  // 7. Signature 1x Pixel Silver Puppet Wire Snare Trap (DCSS Spider Web Trap '^')
  function drawPixelLine(x0, y0, x1, y1, color) {
    paint.fillStyle = color;
    let ix0 = Math.round(x0), iy0 = Math.round(y0);
    const ix1 = Math.round(x1), iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0), dy = Math.abs(iy1 - iy0);
    const sx = ix0 < ix1 ? 1 : -1, sy = iy0 < iy1 ? 1 : -1;
    let err = dx - dy;
    while (true) {
      paint.fillRect(ix0, iy0, 1, 1);
      if (ix0 === ix1 && iy0 === iy1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; ix0 += sx; }
      if (e2 < dx) { err += dx; iy0 += sy; }
    }
  }

  function drawPuppetWireTile(x, y) {
    const left = x * tile, top = y * tile;
    const h = hash2(x, y, 409);
    const cx = left + 15 + ((h & 3) - 1);
    const cy = top + 15 + (((h >> 2) & 3) - 1);

    // Subtle dark floor tension shadow under center hub
    box('rgba(10, 8, 12, 0.25)', cx - 2, cy - 1, 5, 3);

    // Crisp 1x silver marionette guy-wires anchoring to corners/edges
    const wireDim = 'rgba(182, 198, 212, 0.56)';
    const wireBright = 'rgba(234, 244, 252, 0.82)';
    const anchors = [
      [left + 2, top + 3],
      [left + 29, top + 4],
      [left + 3, top + 28],
      [left + 28, top + 29],
    ];
    if (ClockworkSpider.isWall(cellAt(x, y - 1)) || map.webs[(y - 1) * map.w + x]) anchors.push([left + 16, top]);
    if (ClockworkSpider.isWall(cellAt(x, y + 1)) || map.webs[(y + 1) * map.w + x]) anchors.push([left + 16, top + 31]);
    if (ClockworkSpider.isWall(cellAt(x - 1, y)) || map.webs[y * map.w + x - 1]) anchors.push([left, top + 16]);
    if (ClockworkSpider.isWall(cellAt(x + 1, y)) || map.webs[y * map.w + x + 1]) anchors.push([left + 31, top + 16]);

    for (const [ax, ay] of anchors) {
      drawPixelLine(cx, cy, ax, ay, wireDim);
      // Brass anchor pin on corners
      box('#a88749', ax - 1, ay - 1, 2, 2);
    }
    // Inner octagonal silver-thread web ring
    const ring = [
      [cx - 7, cy - 3], [cx - 3, cy - 7], [cx + 3, cy - 7], [cx + 7, cy - 3],
      [cx + 7, cy + 3], [cx + 3, cy + 7], [cx - 3, cy + 7], [cx - 7, cy + 3],
    ];
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length];
      drawPixelLine(a[0], a[1], b[0], b[1], wireBright);
    }
    // Tiny gleaming silver-emerald tension knot at center
    box('#f2f8ff', cx, cy, 2, 2);
    box('#7ae0b4', cx, cy, 1, 1);
  }

  // 8. Pure-1x CC x Polka Prop Rendering + Permanent 16-bit Bayer Pixel Lighting (HoloPixelLight!)
  const PROP_SPECS = {
    rune_altar:              { key: 'cw_rune_altar',              by: 29, shadowW: 36, runeAura: true },
    cc_automaton:            { key: 'cw_cc_automaton',            by: 29, shadowW: 28 },
    cc_ballet:               { key: 'cw_cc_ballet',               by: 29, shadowW: 28 },
    cc_curtsy:               { key: 'cw_cc_curtsy',               by: 29, shadowW: 28 },
    polka_tent_arch:         { key: 'cw_polka_tent_arch',         by: 31, shadowW: 54, glow: 'rgba(255, 214, 128, 0.24)', glowY: -42, glowR: 28 },
    zain_statue:             { key: 'cw_zain_statue',             by: 29, shadowW: 24 },
    otomo_statue:            { key: 'cw_otomo_statue',            by: 29, shadowW: 24 },
    otomo_stack:             { key: 'cw_otomo_stack',             by: 29, shadowW: 24 },
    giant_gear_wheel:        { key: 'cw_giant_gear_wheel',        by: 30, shadowW: 48 },
    marionette_stage:        { key: 'cw_marionette_stage',        by: 30, shadowW: 52 },
    ringmaster_podium:       { key: 'cw_ringmaster_podium',       by: 29, shadowW: 38 },
    clockwork_violin_stand:  { key: 'cw_clockwork_violin_stand',  by: 29, shadowW: 26 },
    circus_cannon:           { key: 'cw_circus_cannon',           by: 29, shadowW: 40 },
    marquee_lamp:            { key: 'cw_marquee_lamp',            by: 30, shadowW: 18, glow: 'rgba(255, 212, 122, 0.34)', glowMid: 'rgba(240, 154, 72, 0.14)', glowY: -44, glowR: 34 },
    juggling_rack:           { key: 'cw_juggling_rack',           by: 29, shadowW: 32 },
    striped_drum:            { key: 'cw_striped_drum',            by: 28, shadowW: 24 },
    jack_in_box:             { key: 'cw_jack_in_box',             by: 29, shadowW: 28, glow: 'rgba(110, 232, 174, 0.22)', glowY: -14, glowR: 18 },
    circus_banner:           { key: 'cw_circus_banner',           by: 30, shadowW: 18 },
    ticket_booth:            { key: 'cw_ticket_booth',            by: 30, shadowW: 34, glow: 'rgba(255, 206, 118, 0.24)', glowY: -26, glowR: 24 },
    wire_winch:              { key: 'cw_wire_winch',              by: 28, shadowW: 26 },
    gear_workbench:          { key: 'cw_gear_workbench',          by: 29, shadowW: 44, glow: 'rgba(118, 236, 176, 0.26)', glowY: -24, glowR: 24 },
    pendulum_pillar:         { key: 'cw_pendulum_pillar',         by: 30, shadowW: 22, glow: 'rgba(146, 238, 198, 0.22)', glowY: -38, glowR: 20 },
    doll_crate:              { key: 'cw_doll_crate',              by: 29, shadowW: 34 },
    brass_brazier:           { key: 'cw_brass_brazier',           by: 29, shadowW: 24, glow: 'rgba(128, 246, 182, 0.36)', glowMid: 'rgba(244, 204, 102, 0.16)', glowY: -26, glowR: 32 },
    broken_automaton:        { key: 'cw_broken_automaton',        by: 27, shadowW: 38 },
    circus_barrier:          { key: 'cw_circus_barrier',          by: 28, shadowW: 38 },
  };

  function drawGroundedShadow(cx, by, sw) {
    const hw = Math.round(sw / 2);
    box('rgba(10, 7, 10, 0.44)', cx - hw, by - 3, sw, 5);
    box('rgba(10, 7, 10, 0.22)', cx - hw - 2, by - 2, sw + 4, 4);
  }

  function drawCodeFallbackProp(p) {
    const x = p.x * tile, y = p.y * tile;
    const cx = x + 16, cy = y + 14;
    if (p.kind === 'rune_altar') {
      if (typeof HoloPixelLight !== 'undefined') {
        HoloPixelLight.drawGlow(paint, cx, cy, 46, 46, ['rgba(122, 242, 182, 0.46)', 'rgba(246, 200, 96, 0.24)', 'rgba(224, 92, 118, 0.12)']);
      }
      box('#7a5b32', cx - 14, y + 6, 28, 22);
      box('#5be4a8', cx - 6, y - 6, 12, 12);
      return;
    }
    const colorMap = {
      cc_automaton: '#88d8b2', cc_ballet: '#88d8b2', cc_curtsy: '#88d8b2',
      polka_tent_arch: '#a82c40', zain_statue: '#efe2a8',
      otomo_statue: '#4ea86d', otomo_stack: '#4ea86d',
      giant_gear_wheel: '#c79a44', marionette_stage: '#6e4c36', ringmaster_podium: '#a0263a',
      marquee_lamp: '#f2c464', brass_brazier: '#66e0a2',
    };
    box('rgba(10,7,10,0.4)', x + 5, y + 24, 22, 5);
    box(colorMap[p.kind] || '#8e6d48', x + 7, y + 7, 18, 18);
  }

  function drawProp(p) {
    const spec = PROP_SPECS[p.kind];
    if (!spec) return;
    if (typeof clockworkForgeActive !== 'function' || !clockworkForgeActive() || !getClockworkForge(spec.key)) {
      drawCodeFallbackProp(p);
      return;
    }
    const cx = p.x * tile + 16;
    const by = p.y * tile + spec.by;

    // 3F Clockwork Rune Pedestal 3-stop Bayer Aura (Emerald -> Gold -> Circus Crimson)
    if (spec.runeAura) {
      if (typeof HoloPixelLight !== 'undefined') {
        HoloPixelLight.drawGlow(paint, cx, by - 28, 68, 68, [
          'rgba(128, 248, 188, 0.48)',
          'rgba(248, 204, 102, 0.26)',
          'rgba(218, 86, 112, 0.14)',
        ]);
      } else {
        const g = paint.createRadialGradient(cx, by - 28, 4, cx, by - 28, 68);
        g.addColorStop(0, 'rgba(128, 248, 188, 0.48)');
        g.addColorStop(0.42, 'rgba(248, 204, 102, 0.26)');
        g.addColorStop(0.76, 'rgba(218, 86, 112, 0.14)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        paint.fillStyle = g;
        paint.beginPath(); paint.arc(cx, by - 28, 68, 0, Math.PI * 2); paint.fill();
      }
    }

    drawGroundedShadow(cx, by, spec.shadowW);
    drawClockworkForgeGrounded(paint, spec.key, cx, by, p.flipX);

    // Local 16-bit Bayer lamp / brazier / rune-gem glow over the sprite's emission point
    if (spec.glow) {
      const gy = by + (spec.glowY || -24);
      const gr = spec.glowR || 26;
      const stops = spec.glowMid ? [spec.glow, spec.glowMid] : [spec.glow];
      if (typeof HoloPixelLight !== 'undefined') {
        HoloPixelLight.drawGlow(paint, cx, gy, gr, gr, stops);
      } else {
        const rad = paint.createRadialGradient(cx, gy, 2, cx, gy, gr);
        rad.addColorStop(0, spec.glow);
        rad.addColorStop(1, 'rgba(0,0,0,0)');
        paint.fillStyle = rad;
        paint.beginPath(); paint.arc(cx, gy, gr, 0, Math.PI * 2); paint.fill();
      }
    }
  }

  function render() {
    layer.width = map.w * tile;
    layer.height = map.h * tile;
    paint.imageSmoothingEnabled = false;

    // 1. Base Clockwork Circus terrain
    for (let y = 0; y < map.h; y++) {
      for (let x = 0; x < map.w; x++) {
        const c = map.cells[y * map.w + x];
        if (c === ClockworkSpider.ROCK) drawRockWallTile(x, y);
        else if (c === ClockworkSpider.TENT_WALL) drawTentWallTile(x, y);
        else if (c === ClockworkSpider.DEEP_WATER) drawWaterTile(x, y, true);
        else if (c === ClockworkSpider.SHALLOW_WATER) drawWaterTile(x, y, false);
        else if (c === ClockworkSpider.RING_FLOOR) drawRingFloorTile(x, y);
        else if (c === ClockworkSpider.CARPET) drawCarpetTile(x, y);
        else if (c === ClockworkSpider.DOOR) drawDoorTile(x, y);
        else drawFloorTile(x, y);
      }
    }

    // 2. Signature Silver Puppet Wire Snares ('^') layered cleanly over floors & under props!
    for (let y = 0; y < map.h; y++) {
      for (let x = 0; x < map.w; x++) {
        if (map.webs[y * map.w + x]) drawPuppetWireTile(x, y);
      }
    }

    // 3. Stairs
    paint.drawImage(stairs[0], map.upstairs.x * tile, map.upstairs.y * tile);
    if (level < 3 && map.exit) {
      paint.drawImage(stairs[1], map.exit.x * tile, map.exit.y * tile);
    }

    // 4. Y-sorted standing pure-1x CC x Polka landmarks & props
    const standing = map.props.slice().sort((a, b) => a.y - b.y || a.x - b.x);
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
  const runeBtn = document.querySelector('#rune');
  const statusEl = document.querySelector('#status');

  function updateStatus() {
    for (const btn of document.querySelectorAll('[data-floor]')) {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.floor) === level));
    }
    vaultBtn.hidden = level !== 3;
    runeBtn.hidden = level !== 3;
    const forgeCnt = Object.keys(window.CLOCKWORK_FORGE_LOADED_MAP || {}).length;
    const modeTag = window.CLOCKWORK_FORGE_ENABLED === false
      ? '코드 폴백'
      : `Astra 순정 1× ${forgeCnt}/${(window.CLOCKWORK_FORGE_NAMES || []).length}종`;
    const layoutTag = {
      spider_delve: 'layout_spider_delve (원본 굴착 미로)',
      cave_pods: 'layout_cave_pods (연결 포드 동굴)',
      chambers: 'layout_chambers (기계 회랑)',
    }[map.baseLayout] || map.baseLayout;
    const sub = level === 3 && map.vault
      ? `3층 ${map.vault.label} · 룬 초안 (Spider:$)`
      : level === 2
        ? `2층 태엽 기계실과 서커스 회랑 (Spider:3 · ${layoutTag})`
        : `1층 꼭두각시 백스테이지 미로 (Spider:1–2 · ${layoutTag})`;
    const v = map.validation;
    statusEl.textContent =
      `태엽 서커스 (CC × 폴카 · 돌죽 0.34.1 거미굴 대응) · ${sub} · 바닥 ${v.floorCount + v.ringCount + v.carpetCount} · 꼭두각시 와이어 ${v.webCount} · 부스 ${v.pavilionCount} · 냉각수 ${v.waterCount} · 소품 ${v.propsCount}개 · ${modeTag}`;
  }

  function generate() {
    seedInput.value = seedInput.value.trim() || 'circus-01';
    map = ClockworkSpider.generate(seedInput.value, level);
    render();
    show(null);
    updateStatus();
  }

  async function init() {
    await Promise.all([
      ...stairs.map(im => im.decode()),
      typeof loadClockworkForgeSprites === 'function' ? loadClockworkForgeSprites() : Promise.resolve({}),
    ]);
    const q = new URLSearchParams(location.search);
    if (q.get('seed')) seedInput.value = q.get('seed').slice(0, seedInput.maxLength);
    if (q.get('floor')) level = Math.max(1, Math.min(3, Number(q.get('floor')) || 1));

    window.CLOCKWORK_PREVIEW_API = {
      renderFloor(targetSeed, targetLevel) {
        const prevMap = map, prevLevel = level;
        level = Math.max(1, Math.min(3, Number(targetLevel) || 1));
        map = ClockworkSpider.generate(targetSeed, level);
        render();
        const snap = document.createElement('canvas');
        snap.width = layer.width;
        snap.height = layer.height;
        snap.getContext('2d').drawImage(layer, 0, 0);
        const built = map;
        map = prevMap; level = prevLevel;
        return { source: snap, map: built };
      },
      showPoint(pt) { show(pt); },
      getMap() { return map; },
    };

    generate();
    if (q.get('view') === 'vault' && level === 3 && map.vault) show({ x: map.vault.cx, y: map.vault.cy });
    else if (q.get('view') === 'rune' && level === 3 && map.runePos) show(map.runePos);

    document.querySelector('form').onsubmit = e => { e.preventDefault(); generate(); };
    document.querySelector('#random').onclick = () => {
      seedInput.value = 'circus-' + Math.floor(Math.random() * 1e9);
      generate();
    };
    for (const btn of document.querySelectorAll('[data-floor]')) {
      btn.onclick = () => { level = Number(btn.dataset.floor); generate(); };
    }
    document.querySelector('#overview').onclick = () => show(null);
    vaultBtn.onclick = () => { if (map.vault) show({ x: map.vault.cx, y: map.vault.cy }); };
    runeBtn.onclick = () => { if (map.runePos) show(map.runePos); };
    view.onclick = e => {
      if (view.dataset.zoom === 'detail') { show(null); return; }
      const b = view.getBoundingClientRect();
      const px = (e.clientX - b.left) * (view.width / b.width);
      const py = (e.clientY - b.top) * (view.height / b.height);
      show({ x: Math.floor(px / tile), y: Math.floor(py / tile) });
    };
  }

  init();
})();
