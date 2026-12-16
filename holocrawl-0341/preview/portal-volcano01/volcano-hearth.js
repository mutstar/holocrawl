// =========================================================================
// Takanashi Kiara's Phoenix Hearth (DCSS Volcano · Lair/Orc 600-800t Portal)
// 3 Radically Distinct, Asymmetric DCSS volcano.des Archetypes:
//   1. pools   — Organic 5-pocket volcanic cavern network (volcano_pools)
//   2. village — North Ocean x 3 Freestanding Coastal Huts x South Lava Surge (volcano_village)
//   3. crater  — Asymmetric Clockwise Mountain-Ridge Spiral & Lava Grotto (smoking_crater+grotto)
// + HoloWater ('lava' + 'lagoon') + HoloPortalDoorFit (0px Seal) + PixelCore 2D Lighting
// =========================================================================
(function () {
  const TILE = 32;
  const WALL_TOP = 6;
  const WALL_H = 26;

  // Tile kinds
  const T_VOID    = 0;
  const T_FLOOR   = 1;  // Dark volcanic basalt cavern flagstones
  const T_HEARTH  = 2;  // Warm terracotta KFP brick-oven / shrine tile
  const T_CARPET  = 3;  // Phoenix scarlet & ember-gold ceremonial runner (used sparingly!)
  const T_LAVA_D  = 4;  // Deep bubbling molten lava (HoloWater 'lava' deep)
  const T_LAVA_S  = 5;  // Cooling glowing magma shoal (HoloWater 'lava' shallow)
  const T_WALL    = 6;  // Hewn volcanic obsidian-basalt rock / masonry wall
  const T_GRATE   = 7;  // Forged obsidian-iron volcanic observation grate wall ('n')
  const T_DOOR_C  = 8;  // Closed D-1 Phoenix Hearth double door
  const T_DOOR_O  = 9;  // Open D-1 Phoenix Hearth double door
  const T_WATER_D = 10; // Cool deep coastal ocean water (HoloWater 'lagoon' deep)
  const T_WATER_S = 11; // Shallow volcanic beach water (HoloWater 'lagoon' shallow)
  const T_SAND    = 12; // Warm volcanic ash-sand coastal shore (for volcano_village!)

  const isSolid = t => t === T_VOID || t === T_WALL || t === T_GRATE;
  const isDoor = t => t === T_DOOR_C || t === T_DOOR_O;
  const isLava = t => t === T_LAVA_D || t === T_LAVA_S;
  const isWater = t => t === T_WATER_D || t === T_WATER_S;
  const isLiquid = t => isLava(t) || isWater(t);
  const isWalkable = t => t === T_FLOOR || t === T_HEARTH || t === T_CARPET || t === T_SAND || isDoor(t);

  function hash2(x, y, salt = 0) {
    let h = (2166136261 ^ salt) >>> 0;
    h = Math.imul(h ^ (x | 0), 0x85ebca6b);
    h = Math.imul(h ^ (y | 0), 0xc2b2ae35);
    h ^= h >>> 16;
    h = Math.imul(h, 0x7feb352d);
    h ^= h >>> 15;
    h = Math.imul(h, 0x846ca68b);
    return (h ^ (h >>> 16)) >>> 0;
  }

  function makeRng(seedStr) {
    let s = 2166136261 >>> 0;
    const str = String(seedStr || 'kiara-kfp-01');
    for (let i = 0; i < str.length; i++) {
      s = Math.imul(s ^ str.charCodeAt(i), 16777619) >>> 0;
    }
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // =========================================================================
  // 16-bit Pixel Floor Tile Sets (Basalt Cavern / Brick-Oven Hearth / Sand / Carpet)
  // =========================================================================
  let floorSetsCache = null;
  function buildFloorSets() {
    if (floorSetsCache) return floorSetsCache;

    const mkCanvas = () => {
      const c = document.createElement('canvas');
      c.width = TILE;
      c.height = TILE;
      return c;
    };

    // 1. Dark Volcanic Basalt Cavern Flagstones
    const basalt32 = [];
    for (let v = 0; v < 4; v++) {
      const c = mkCanvas();
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#241d22';
      ctx.fillRect(0, 0, TILE, TILE);
      ctx.fillStyle = '#181217';
      ctx.fillRect(0, 0, TILE, 1);
      ctx.fillRect(0, 0, 1, TILE);
      ctx.fillRect(0, 16, TILE, 1);
      ctx.fillRect(v & 1 ? 14 : 18, 0, 1, 16);
      ctx.fillRect(v & 1 ? 23 : 9, 16, 1, 16);
      ctx.fillStyle = '#31272e';
      ctx.fillRect(1, 1, TILE - 2, 1);
      ctx.fillRect(1, 17, TILE - 2, 1);
      for (let i = 0; i < 22; i++) {
        const h = hash2(i, v, 101);
        const rx = 2 + (h % 28);
        const ry = 2 + ((h >>> 6) % 28);
        ctx.fillStyle = (h & 3) === 0 ? '#1c151b' : (h & 3) === 1 ? '#372b32' : '#2b2228';
        ctx.fillRect(rx, ry, 2, 1);
      }
      if (v === 2) {
        ctx.fillStyle = '#5e281b';
        ctx.fillRect(10, 9, 4, 1);
        ctx.fillStyle = '#993e20';
        ctx.fillRect(11, 9, 2, 1);
      }
      basalt32.push(c);
    }

    // 2. Warm Terracotta Brick-Oven / Phoenix Temple Hearth Tiles
    const hearth32 = [];
    for (let v = 0; v < 4; v++) {
      const c = mkCanvas();
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#3a2220';
      ctx.fillRect(0, 0, TILE, TILE);
      ctx.fillStyle = '#261414';
      ctx.fillRect(0, 0, TILE, 1);
      ctx.fillRect(0, 0, 1, TILE);
      ctx.fillRect(16, 0, 1, TILE);
      ctx.fillRect(0, 16, TILE, 1);
      ctx.fillStyle = '#4a2c28';
      ctx.fillRect(2, 2, 13, 13);
      ctx.fillRect(18, 2, 13, 13);
      ctx.fillRect(2, 18, 13, 13);
      ctx.fillRect(18, 18, 13, 13);
      ctx.fillStyle = '#58352f';
      ctx.fillRect(2, 2, 13, 1);
      ctx.fillRect(18, 2, 13, 1);
      ctx.fillRect(2, 18, 13, 1);
      ctx.fillRect(18, 18, 13, 1);
      for (let i = 0; i < 14; i++) {
        const h = hash2(i, v, 307);
        const rx = 2 + (h % 28);
        const ry = 2 + ((h >>> 6) % 28);
        ctx.fillStyle = (h & 1) ? '#402522' : '#5e382e';
        ctx.fillRect(rx, ry, 2, 1);
      }
      hearth32.push(c);
    }

    // 3. Volcanic Coastal Ash-Sand Shore (volcano_village beach & outdoor lanes!)
    const sand32 = [];
    for (let v = 0; v < 4; v++) {
      const c = mkCanvas();
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#453632';
      ctx.fillRect(0, 0, TILE, TILE);
      for (let i = 0; i < 34; i++) {
        const h = hash2(i, v, 509);
        const rx = h % 30;
        const ry = (h >>> 6) % 30;
        ctx.fillStyle = (h & 3) === 0 ? '#382b29' : (h & 3) === 1 ? '#57453d' : '#4d3c36';
        ctx.fillRect(rx, ry, (h & 4) ? 3 : 2, 1);
      }
      // Occasional tiny volcanic pebble
      const ph = hash2(v, 19, 773);
      ctx.fillStyle = '#2b2226';
      ctx.fillRect(5 + (ph % 20), 6 + ((ph >>> 5) % 18), 2, 2);
      ctx.fillStyle = '#6b564a';
      ctx.fillRect(5 + (ph % 20), 6 + ((ph >>> 5) % 18), 1, 1);
      sand32.push(c);
    }

    // 4. Phoenix Scarlet & Ember-Gold Ceremonial Carpet (localized shrine rugs only!)
    const carpet32 = [];
    for (let v = 0; v < 3; v++) {
      const c = mkCanvas();
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#6c1b1d';
      ctx.fillRect(0, 0, TILE, TILE);
      ctx.fillStyle = '#7e2220';
      for (let y = 0; y < TILE; y += 4) ctx.fillRect(0, y, TILE, 1);
      ctx.fillStyle = '#581417';
      for (let y = 2; y < TILE; y += 4) ctx.fillRect(0, y, TILE, 1);
      ctx.fillStyle = '#d98934';
      ctx.fillRect(15, 7, 2, 2);
      ctx.fillRect(15, 23, 2, 2);
      ctx.fillRect(7, 15, 2, 2);
      ctx.fillRect(23, 15, 2, 2);
      if (v === 1) {
        ctx.fillStyle = '#4ad6ba';
        ctx.fillRect(15, 15, 2, 2);
      }
      carpet32.push(c);
    }

    floorSetsCache = { basalt32, hearth32, sand32, carpet32 };
    return floorSetsCache;
  }

  // =========================================================================
  // Organic Cavern & Architectural Carving Helpers
  // =========================================================================
  function createGrid(w, h, fill = T_VOID) {
    return Array.from({ length: h }, () => Array(w).fill(fill));
  }

  function fillRect(g, x0, y0, x1, y1, tile) {
    const h = g.length, w = g[0].length;
    for (let y = Math.max(1, y0); y <= Math.min(h - 2, y1); y++) {
      for (let x = Math.max(1, x0); x <= Math.min(w - 2, x1); x++) {
        g[y][x] = tile;
      }
    }
  }

  // Carve an organic irregular volcanic ellipse/blob with subtle deterministic craggy rim
  function carveEllipse(g, cx, cy, rx, ry, tile, salt = 0, crag = 0.14) {
    const h = g.length, w = g[0].length;
    for (let y = Math.max(1, Math.floor(cy - ry - 2)); y <= Math.min(h - 2, Math.ceil(cy + ry + 2)); y++) {
      for (let x = Math.max(1, Math.floor(cx - rx - 2)); x <= Math.min(w - 2, Math.ceil(cx + rx + 2)); x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const jitter = crag > 0 ? (((hash2(x, y, salt) & 255) / 255) - 0.5) * 2 * crag : 0;
        if (dx * dx + dy * dy <= 1.0 + jitter) {
          g[y][x] = tile;
        }
      }
    }
  }

  // Carve a winding natural volcanic tunnel along waypoints with radius r (1 = 3-wide, 1.4 = 3-4 wide)
  function carvePath(g, pts, radius, tile, salt = 0) {
    const h = g.length, w = g[0].length;
    const r2 = radius * radius;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[i + 1];
      const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const px = x0 + (x1 - x0) * t;
        const py = y0 + (y1 - y0) * t;
        for (let y = Math.max(2, Math.floor(py - radius - 1)); y <= Math.min(h - 3, Math.ceil(py + radius + 1)); y++) {
          for (let x = Math.max(2, Math.floor(px - radius - 1)); x <= Math.min(w - 3, Math.ceil(px + radius + 1)); x++) {
            const d2 = (x - px) * (x - px) + (y - py) * (y - py);
            const j = salt ? (((hash2(x, y, salt) & 15) / 15) - 0.5) * 0.35 : 0;
            if (d2 <= r2 + j) {
              g[y][x] = tile;
            }
          }
        }
      }
    }
  }

  // Build a freestanding stone/grate shack/building with solid outer perimeter & crisp doors
  function buildFreestandingHut(g, x0, y0, x1, y1, floorTile, opts = {}) {
    fillRect(g, x0, y0, x1, y1, T_WALL);
    fillRect(g, x0 + 1, y0 + 1, x1 - 1, y1 - 1, floorTile);
    if (opts.grateNorth) {
      for (let x = x0 + 2; x <= x1 - 2; x++) g[y0][x] = T_GRATE;
    }
    if (opts.grateSouth) {
      for (let x = x0 + 2; x <= x1 - 2; x++) g[y1][x] = T_GRATE;
    }
    if (opts.grateWest) {
      for (let y = y0 + 2; y <= y1 - 2; y++) g[y][x0] = T_GRATE;
    }
    if (opts.grateEast) {
      for (let y = y0 + 2; y <= y1 - 2; y++) g[y][x1] = T_GRATE;
    }
    for (const [dx, dy, open] of (opts.doors || [])) {
      g[dy][dx] = open ? T_DOOR_O : T_DOOR_C;
    }
  }

  function enclosePerimeter(g) {
    const h = g.length, w = g[0].length;
    const toWall = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (g[y][x] !== T_VOID) continue;
        let touches = false;
        for (let dy = -1; dy <= 1 && !touches; dy++) {
          for (let dx = -1; dx <= 1 && !touches; dx++) {
            const nx = x + dx, ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
            const nt = g[ny][nx];
            if (nt !== T_VOID && nt !== T_WALL && nt !== T_GRATE) touches = true;
          }
        }
        if (touches) toWall.push([x, y]);
      }
    }
    for (const [x, y] of toWall) g[y][x] = T_WALL;

    // Prune awkward 1-tile interior rock tooth protrusions (3+ non-solid neighbors, not touching void/door/grate)
    for (let pass = 0; pass < 2; pass++) {
      const prune = [];
      for (let y = 2; y < h - 2; y++) {
        for (let x = 2; x < w - 2; x++) {
          if (g[y][x] !== T_WALL) continue;
          const orth = [g[y - 1][x], g[y + 1][x], g[y][x - 1], g[y][x + 1]];
          if (orth.some(nt => nt === T_VOID || nt === T_GRATE || isDoor(nt))) continue;
          const diag = [g[y - 1][x - 1], g[y - 1][x + 1], g[y + 1][x - 1], g[y + 1][x + 1]];
          if (diag.some(nt => nt === T_VOID)) continue;
          const openList = orth.filter(nt => !isSolid(nt));
          if (openList.length >= 3) {
            prune.push([x, y, openList[0]]);
          }
        }
      }
      if (!prune.length) break;
      for (const [x, y, rep] of prune) g[y][x] = rep;
    }

    // Never allow T_GRATE directly against T_VOID
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (g[y][x] !== T_GRATE) continue;
        const adj = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]];
        if (adj.some(([nx, ny]) => nx < 0 || ny < 0 || nx >= w || ny >= h || g[ny][nx] === T_VOID)) {
          g[y][x] = T_WALL;
        }
      }
    }
  }

  function auditDoorSeals(g) {
    const h = g.length, w = g[0].length;
    let doorCount = 0;
    const unsealed = [];
    const bar = (x, y) => x >= 0 && y >= 0 && x < w && y < h && (g[y][x] === T_WALL || g[y][x] === T_GRATE || isDoor(g[y][x]));
    const open = (x, y) => x >= 0 && y >= 0 && x < w && y < h && isWalkable(g[y][x]) && !isDoor(g[y][x]);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (!isDoor(g[y][x])) continue;
        doorCount++;
        const hDoor = bar(x - 1, y) && bar(x + 1, y) && open(x, y - 1) && open(x, y + 1);
        const vDoor = bar(x, y - 1) && bar(x, y + 1) && open(x - 1, y) && open(x + 1, y);
        if (!hDoor && !vDoor) unsealed.push({ x, y });
      }
    }
    return { doorCount, unsealed };
  }

  function auditConnectivity(g, start, targets) {
    const h = g.length, w = g[0].length;
    const vis = new Uint8Array(w * h);
    const q = [[start.x, start.y]];
    vis[start.y * w + start.x] = 1;
    let reachableCount = 0;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (q.length) {
      const [cx, cy] = q.shift();
      reachableCount++;
      for (const [dx, dy] of dirs) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const idx = ny * w + nx;
        if (vis[idx] || !isWalkable(g[ny][nx])) continue;
        vis[idx] = 1;
        q.push([nx, ny]);
      }
    }
    const missed = targets.filter(t => !vis[t.y * w + t.x]);
    const doors = auditDoorSeals(g);
    return {
      reachableCount,
      allReached: missed.length === 0,
      missed,
      doorCount: doors.doorCount,
      unsealedDoors: doors.unsealed,
    };
  }

  // =========================================================================
  // 3 RADICALLY DISTINCT ASYMMETRIC DCSS VOLCANO ARCHETYPES (volcano.des)
  // =========================================================================

  // --- VARIANT 1: 5-POCKET ORGANIC VOLCANIC CAVERN (46x34 · DCSS volcano_pools) ---
  // Asymmetric jagged natural caves radiating from a central lava-crater hub — ZERO carpet cross!
  function buildPoolsVariant(rng) {
    const w = 46, h = 34;
    const g = createGrid(w, h, T_VOID);
    const s = Math.floor(rng() * 1000);

    // 1. Central Organic Volcanic Caldera Cavern wrapping an off-center Lava Pit
    carveEllipse(g, 20.5, 17.5, 8.6, 6.8, T_FLOOR, 11 + s, 0.16);

    // 2. Five Wildly Asymmetric Pocket Caverns (each backed by its own bubbling lava pocket!)
    // Pocket A (SW): Craggy Arrival Grotto
    carveEllipse(g, 7.2, 26.5, 4.6, 4.2, T_LAVA_D, 21, 0.14);
    carveEllipse(g, 8.8, 25.0, 4.2, 3.8, T_FLOOR, 22, 0.12);

    // Pocket B (NW): Flaming Armory Lava-Backed Cavern
    carveEllipse(g, 11.5, 5.2, 5.5, 3.6, T_LAVA_D, 31, 0.14);
    carveEllipse(g, 12.2, 7.6, 5.4, 3.6, T_FLOOR, 32, 0.12);

    // Pocket C (NE): KFP Hidden Lava-Oven Kitchen Grotto
    carveEllipse(g, 28.5, 5.0, 6.2, 3.6, T_LAVA_S, 41, 0.14);
    carveEllipse(g, 27.8, 7.8, 5.8, 3.8, T_HEARTH, 42, 0.10);

    // Pocket D (SE): Kotori & Ember Cauldron Lava Cove
    carveEllipse(g, 25.5, 29.2, 5.4, 3.4, T_LAVA_D, 51, 0.14);
    carveEllipse(g, 24.5, 26.8, 4.8, 3.4, T_FLOOR, 52, 0.12);

    // Pocket E (Far East): Phoenix Hearth Sanctuary Cavern (irregular rounded lava-framed chamber)
    carveEllipse(g, 39.0, 17.8, 5.4, 6.8, T_LAVA_D, 61, 0.10);
    fillRect(g, 33, 12, 41, 23, T_HEARTH);
    carveEllipse(g, 37.5, 17.8, 5.2, 5.6, T_HEARTH, 62, 0.08);
    // Localized crimson altar rug ONLY directly beneath the Phoenix Hearth Altar!
    fillRect(g, 36, 16, 39, 19, T_CARPET);

    // 3. Winding Narrow Volcanic Rock Tunnels connecting Hub <-> 5 Pockets (organic curved bends!)
    carvePath(g, [[10, 24], [13, 22], [15, 20]], 1.45, T_FLOOR, 71);          // SW Arrival -> Hub
    carvePath(g, [[13, 10], [14, 13], [16, 15]], 1.35, T_FLOOR, 72);         // NW Armory -> Hub
    carvePath(g, [[26, 10], [25, 13], [23, 15]], 1.35, T_FLOOR, 73);         // NE KFP -> Hub
    carvePath(g, [[23, 24], [22, 22], [21, 20]], 1.35, T_FLOOR, 74);         // SE Kotori -> Hub
    carvePath(g, [[26, 17], [30, 17], [34, 17]], 1.55, T_FLOOR, 0);          // Hub -> East Hearth Gate

    // 4. Jagged Central Magma Pool inside Hub (walkable basalt ring runs all the way around!)
    carveEllipse(g, 20.0, 17.5, 3.4, 2.5, T_LAVA_S, 81, 0.16);
    carveEllipse(g, 20.0, 17.5, 2.1, 1.5, T_LAVA_D, 82, 0.12);

    // 5. Forged Iron-Grate Gate Partition guarding the East Phoenix Hearth Sanctuary (x=32, y=14..20)
    for (let y = 13; y <= 21; y++) {
      if (g[y][32] !== T_VOID) g[y][32] = T_GRATE;
    }
    g[13][32] = T_WALL; g[14][32] = T_WALL; g[20][32] = T_WALL; g[21][32] = T_WALL;
    // Ensure clean 3-tile walkable vestibule on BOTH left (x=31) & right (x=33) of the gate
    fillRect(g, 30, 16, 31, 18, T_FLOOR);
    fillRect(g, 33, 16, 34, 18, T_HEARTH);
    g[17][32] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C; // Sealed V-door!

    // Also add a rocky forged-grate checkpoint choke into NW Armory (y=11, x=11..15)
    g[11][11] = T_WALL; g[11][12] = T_GRATE; g[11][13] = rng() < 0.5 ? T_DOOR_O : T_DOOR_C;
    g[11][14] = T_GRATE; g[11][15] = T_WALL;
    fillRect(g, 12, 10, 14, 10, T_FLOOR);
    fillRect(g, 12, 12, 14, 12, T_FLOOR);

    // Guarantee arrival & exit pockets are solidly walkable rock
    fillRect(g, 6, 23, 10, 26, T_FLOOR);
    fillRect(g, 35, 13, 41, 21, T_HEARTH);
    fillRect(g, 36, 16, 39, 19, T_CARPET);

    enclosePerimeter(g);

    const arrival = { x: 9, y: 25 };
    const exits = [
      { x: 7, y: 25, label: 'early' },
      { x: 41, y: 17, label: 'sanctuary' },
    ];
    const props = [];
    const wallProps = [];
    const floorPads = [];
    const lights = [];
    const lootTargets = [];

    // SW Arrival Cave
    props.push({ name: 'vlc_usual_room_sign', tx: 10.2, ty: 24.0, anchor: 'grounded' });
    lights.push({ kind: 'ember', x: 10.2 * TILE, y: 23.0 * TILE });
    props.push({ name: 'vlc_kfp_bucket_crate', tx: 8.2, ty: 27.2, anchor: 'grounded' });

    // Central Crater Cavern Rim (organic scattered hazards & gargoyle sentinels!)
    props.push({ name: 'vlc_lava_gargoyle_statue', tx: 15.2, ty: 17.5, anchor: 'grounded' });
    props.push({ name: 'vlc_ember_brazier', tx: 27.6, ty: 15.4, anchor: 'grounded' });
    lights.push({ kind: 'brazier', x: 27.6 * TILE, y: 14.3 * TILE, groundY: 15.4 * TILE });
    props.push({ name: 'vlc_ember_brazier', tx: 27.6, ty: 20.0, anchor: 'grounded' });
    lights.push({ kind: 'brazier', x: 27.6 * TILE, y: 18.9 * TILE, groundY: 20.0 * TILE });
    for (const [vx, vy] of [[19, 13], [23, 14], [17, 21], [25, 19]]) {
      if (isWalkable(g[vy][vx]) && !isDoor(g[vy][vx])) {
        floorPads.push({ x: vx, y: vy });
        lights.push({ kind: 'geyser', x: (vx + 0.5) * TILE, y: (vy + 0.5) * TILE });
      }
    }

    // NW Flaming Armory Pocket
    props.push({ name: 'vlc_flaming_weapon_rack', tx: 10.4, ty: 8.8, anchor: 'grounded' });
    lights.push({ kind: 'ember', x: 10.4 * TILE, y: 8.0 * TILE });
    props.push({ name: 'vlc_fire_armour_stand', tx: 14.6, ty: 9.0, anchor: 'grounded' });
    props.push({ name: 'vlc_phoenix_chest', tx: 12.6, ty: 6.8, anchor: 'grounded' });
    lootTargets.push({ x: 12, y: 9 });

    // NE KFP Lava-Oven Kitchen Grotto
    props.push({ name: 'vlc_kfp_dining_booth', tx: 26.8, ty: 8.2, anchor: 'grounded' });
    lights.push({ kind: 'ember', x: 26.8 * TILE, y: 7.2 * TILE });
    props.push({ name: 'vlc_kfp_employee_statue', tx: 30.8, ty: 8.6, anchor: 'grounded' });
    props.push({ name: 'vlc_obsidian_table', tx: 28.8, ty: 10.6, anchor: 'grounded' });
    lootTargets.push({ x: 27, y: 10 });

    // SE Kotori & Deep-Fryer Lava Cove
    props.push({ name: 'vlc_kotori_nest_statue', tx: 22.8, ty: 27.6, anchor: 'grounded' });
    lights.push({ kind: 'aqua', x: 22.8 * TILE, y: 26.8 * TILE });
    props.push({ name: 'vlc_magma_cauldron', tx: 26.2, ty: 27.4, anchor: 'grounded' });
    lights.push({ kind: 'ember', x: 26.2 * TILE, y: 26.6 * TILE });
    lootTargets.push({ x: 24, y: 26 });

    // Far East Phoenix Hearth Sanctuary Cavern
    props.push({ name: 'vlc_phoenix_hearth_altar', tx: 37.8, ty: 18.2, anchor: 'grounded' });
    lights.push({ kind: 'hero', x: 37.8 * TILE, y: 17.0 * TILE });
    props.push({ name: 'vlc_kiara_warrior_statue', tx: 34.8, ty: 15.6, anchor: 'grounded' });
    lights.push({ kind: 'aqua', x: 34.8 * TILE, y: 14.2 * TILE });
    props.push({ name: 'vlc_kiara_dress_statue', tx: 34.8, ty: 21.6, anchor: 'grounded' });
    lights.push({ kind: 'ember', x: 34.8 * TILE, y: 20.2 * TILE });
    props.push({ name: 'vlc_phoenix_chest', tx: 39.8, ty: 14.8, anchor: 'grounded' });
    props.push({ name: 'vlc_basalt_bench', tx: 39.4, ty: 21.4, anchor: 'grounded' });
    lootTargets.push({ x: 36, y: 18 });

    // Subtle wall ornaments where solid faces exist
    wallProps.push({ name: 'vlc_wall_phoenix_crest', tx: 38, ty: 12 });
    wallProps.push({ name: 'vlc_wall_kfp_menu', tx: 27, ty: 4 });

    return {
      variant: 'pools',
      title: '1. 불사조 5대 분화구 동굴 (46×34 · DCSS volcano_pools 비대칭 자연동굴·5갈래 용암 포켓)',
      w, h, grid: g, arrival, exits, props, wallProps, floorPads, lights,
      lootTargets,
      chamberCount: 5,
      focusHero: { x: 37.5, y: 17.5 },
      focusExhibit: { x: 21.0, y: 17.5 },
    };
  }

  // --- VARIANT 2: COASTAL VOLCANO KFP VILLAGE (46x31 · DCSS volcano_village!) ---
  // North cool turquoise ocean (HoloWater lagoon) x Middle open volcanic sand street with
  // 3 SEPARATE FREESTANDING HUTS (KFP Grill / Armory / Cliff Shrine) x South surging lava wall!
  function buildVillageVariant(rng) {
    const w = 46, h = 31;
    const g = createGrid(w, h, T_VOID);
    const s = Math.floor(rng() * 1000);

    // 1. Irregular Coastal Island Silhouette (wide open beach + ocean north + lava surge south)
    fillRect(g, 3, 2, 42, 28, T_SAND);
    // Clip outer corners slightly for non-rectangular volcanic island coastline
    fillRect(g, 1, 1, 5, 4, T_VOID);
    fillRect(g, 40, 1, 44, 4, T_VOID);
    fillRect(g, 1, 26, 4, 29, T_VOID);
    fillRect(g, 41, 26, 44, 29, T_VOID);

    // 2. NORTH SHORE: Cool Turquoise Volcanic Sea (HoloWater 'lagoon'!) with organic wavy beach!
    for (let x = 2; x <= w - 3; x++) {
      const wave = Math.round(Math.sin(x * 0.28 + 0.6) * 1.1 + Math.cos(x * 0.14) * 0.8);
      const deepEnd = Math.max(4, 6 + wave);
      const shalEnd = deepEnd + 2;
      for (let y = 2; y <= deepEnd; y++) {
        if (g[y][x] !== T_VOID) g[y][x] = T_WATER_D;
      }
      for (let y = deepEnd + 1; y <= shalEnd; y++) {
        if (g[y][x] !== T_VOID) g[y][x] = T_WATER_S;
      }
    }

    // 3. SOUTH SHORE: Massive Surging Molten Lava Wave (HoloWater 'lava'!) creeping up from the volcano!
    for (let x = 2; x <= w - 3; x++) {
      const surge = Math.round(Math.sin(x * 0.24 + 2.1) * 1.3 + Math.cos(x * 0.17) * 0.9);
      const lavaTop = Math.min(24, 22 + surge);
      for (let y = lavaTop; y <= h - 3; y++) {
        if (g[y][x] !== T_VOID) g[y][x] = (y <= lavaTop + 1) ? T_LAVA_S : T_LAVA_D;
      }
    }
    // Scorched dark basalt volcanic rocks bordering the southern lava shoreline
    for (let x = 3; x <= w - 4; x++) {
      for (let y = 18; y <= 23; y++) {
        if (g[y][x] === T_SAND && (isLava(g[y + 1][x]) || isLava(g[y + 2][x]))) {
          g[y][x] = T_FLOOR;
        }
      }
    }

    // 4. THREE SEPARATE FREESTANDING COASTAL BUILDINGS along the open volcanic street!
    // Building A (West, y=10..17, x=5..14): KFP Beachfront Grill Shack!
    buildFreestandingHut(g, 5, 10, 14, 17, T_HEARTH, {
      grateNorth: true,
      doors: [[10, 17, rng() < 0.5], [14, 14, rng() < 0.45]],
    });

    // Building B (Center, offset north y=9..16, x=18..26): Volcanic Armory & Blacksmith Hut!
    buildFreestandingHut(g, 18, 9, 26, 16, T_FLOOR, {
      grateSouth: true,
      doors: [[22, 16, rng() < 0.5], [18, 13, rng() < 0.45]],
    });

    // Building C (East, larger cliffside sanctuary y=9..19, x=30..42): Kiara's Cliffside Phoenix Shrine!
    buildFreestandingHut(g, 30, 9, 42, 19, T_HEARTH, {
      grateNorth: true,
      grateSouth: true,
      grateWest: true,
      doors: [[30, 14, false]], // Hero sealed V-door facing village square!
    });
    // Small ceremonial carpet patch inside the East Cliffside Shrine ONLY
    fillRect(g, 33, 12, 39, 16, T_CARPET);

    // Ensure open walking beach promenade north of buildings & open volcanic street south of buildings
    fillRect(g, 4, 18, 29, 20, T_SAND);
    fillRect(g, 15, 10, 17, 19, T_SAND);
    fillRect(g, 27, 10, 29, 19, T_SAND);
    // Keep west arrival shore safely dry & open
    fillRect(g, 3, 10, 4, 18, T_SAND);
    fillRect(g, 3, 18, 7, 20, T_SAND);

    enclosePerimeter(g);

    const arrival = { x: 4, y: 19 };
    const exits = [
      { x: 4, y: 14, label: 'early' },
      { x: 40, y: 14, label: 'sanctuary' },
    ];
    const props = [];
    const wallProps = [];
    const floorPads = [];
    const lights = [];
    const lootTargets = [];

    // Open Outdoor Village Street & Beachfront Details!
    props.push({ name: 'vlc_usual_room_sign', tx: 16.5, ty: 12.6, anchor: 'grounded' });
    lights.push({ kind: 'ember', x: 16.5 * TILE, y: 11.6 * TILE });
    props.push({ name: 'vlc_kfp_bucket_crate', tx: 16.5, ty: 18.8, anchor: 'grounded' });
    props.push({ name: 'vlc_kotori_nest_statue', tx: 28.5, ty: 12.4, anchor: 'grounded' });
    lights.push({ kind: 'aqua', x: 28.5 * TILE, y: 11.6 * TILE });
    props.push({ name: 'vlc_obsidian_table', tx: 10.5, ty: 20.0, anchor: 'grounded' });
    props.push({ name: 'vlc_basalt_bench', tx: 22.5, ty: 19.6, anchor: 'grounded' });
    // Obsidian Gargoyles guarding the southern encroaching lava beach!
    props.push({ name: 'vlc_lava_gargoyle_statue', tx: 14.5, ty: 21.0, anchor: 'grounded' });
    props.push({ name: 'vlc_lava_gargoyle_statue', tx: 28.5, ty: 20.8, anchor: 'grounded' });
    for (const [vx, vy] of [[7, 20], [18, 20], [25, 20]]) {
      if (isWalkable(g[vy][vx])) {
        floorPads.push({ x: vx, y: vy });
        lights.push({ kind: 'geyser', x: (vx + 0.5) * TILE, y: (vy + 0.5) * TILE });
      }
    }

    // Building A (West KFP Beachfront Grill Shack, x=6..13, y=11..16)
    props.push({ name: 'vlc_kfp_dining_booth', tx: 8.6, ty: 14.0, anchor: 'grounded' });
    lights.push({ kind: 'ember', x: 8.6 * TILE, y: 13.0 * TILE });
    props.push({ name: 'vlc_kfp_employee_statue', tx: 12.2, ty: 14.2, anchor: 'grounded' });
    props.push({ name: 'vlc_magma_cauldron', tx: 7.4, ty: 16.6, anchor: 'grounded' });
    lights.push({ kind: 'ember', x: 7.4 * TILE, y: 15.8 * TILE });
    lootTargets.push({ x: 10, y: 15 });

    // Building B (Center Volcanic Armory Shack, x=19..25, y=10..15)
    props.push({ name: 'vlc_flaming_weapon_rack', tx: 21.8, ty: 13.0, anchor: 'grounded' });
    lights.push({ kind: 'ember', x: 21.8 * TILE, y: 12.2 * TILE });
    props.push({ name: 'vlc_fire_armour_stand', tx: 24.8, ty: 13.4, anchor: 'grounded' });
    props.push({ name: 'vlc_phoenix_chest', tx: 20.4, ty: 15.4, anchor: 'grounded' });
    lootTargets.push({ x: 22, y: 14 });

    // Building C (East Cliffside Phoenix Shrine, x=31..41, y=10..18)
    props.push({ name: 'vlc_phoenix_hearth_altar', tx: 36.5, ty: 15.4, anchor: 'grounded' });
    lights.push({ kind: 'hero', x: 36.5 * TILE, y: 14.2 * TILE });
    props.push({ name: 'vlc_kiara_warrior_statue', tx: 32.2, ty: 14.2, anchor: 'grounded' });
    lights.push({ kind: 'aqua', x: 32.2 * TILE, y: 12.8 * TILE });
    props.push({ name: 'vlc_kiara_dress_statue', tx: 32.2, ty: 18.7, anchor: 'grounded' });
    lights.push({ kind: 'ember', x: 32.2 * TILE, y: 17.3 * TILE });
    props.push({ name: 'vlc_phoenix_chest', tx: 39.2, ty: 11.7, anchor: 'grounded' });
    props.push({ name: 'vlc_ember_brazier', tx: 39.6, ty: 18.4, anchor: 'grounded' });
    lights.push({ kind: 'brazier', x: 39.6 * TILE, y: 17.3 * TILE, groundY: 18.4 * TILE });
    lootTargets.push({ x: 35, y: 16 });

    wallProps.push({ name: 'vlc_wall_kfp_menu', tx: 6, ty: 10 });
    wallProps.push({ name: 'vlc_wall_phoenix_crest', tx: 22, ty: 9 });
    wallProps.push({ name: 'vlc_wall_torch_sconce', tx: 19, ty: 9 });
    wallProps.push({ name: 'vlc_wall_torch_sconce', tx: 25, ty: 9 });
    wallProps.push({ name: 'vlc_wall_torch_sconce', tx: 31, ty: 9 });
    wallProps.push({ name: 'vlc_wall_torch_sconce', tx: 41, ty: 9 });

    return {
      variant: 'village',
      title: '2. 용암 해안 KFP 휴양 마을 (46×31 · DCSS volcano_village 북쪽 바다 × 독립 오두막 3채 × 남쪽 용암 해일)',
      w, h, grid: g, arrival, exits, props, wallProps, floorPads, lights,
      lootTargets,
      chamberCount: 4,
      focusHero: { x: 36.0, y: 14.5 },
      focusExhibit: { x: 16.0, y: 14.5 },
    };
  }

  // --- VARIANT 3: ASYMMETRIC SPIRAL CRATER RIDGE & LAVA GROTTO (42x35 · DCSS smoking_crater + volcano_grotto) ---
  // Clockwise winding mountain trail wrapping an impassable central volcanic peak into a SE lava-ring grotto!
  function buildCraterVariant(rng) {
    const w = 42, h = 35;
    const g = createGrid(w, h, T_VOID);
    const s = Math.floor(rng() * 1000);

    // 1. Asymmetric Volcanic Mountain Ring Shell (organic craggy lava-edged caldera)
    carveEllipse(g, 20.5, 16.5, 18.2, 14.8, T_LAVA_D, 201 + s, 0.14);
    carveEllipse(g, 21.0, 17.0, 16.2, 12.8, T_FLOOR, 202, 0.14);

    // 2. Massive Impassable Jagged Central Obsidian Mountain Peak (forces a real clockwise ridge climb!)
    carveEllipse(g, 20.5, 16.5, 8.2, 6.2, T_WALL, 203, 0.18);
    carveEllipse(g, 19.0, 17.5, 6.4, 5.2, T_VOID, 204, 0.15);
    // Block the direct southern shortcut between SW Start and SE Sanctuary with a raging lava chasm!
    carveEllipse(g, 18.5, 27.2, 4.8, 4.4, T_LAVA_D, 205, 0.12);
    carveEllipse(g, 18.5, 26.8, 3.6, 3.2, T_LAVA_S, 206, 0.10);

    // 3. Carve Guaranteed Wide Scenic Clockwise Ridge Trail (SW -> W -> NW -> N -> NE -> E -> SE!)
    carvePath(g, [
      [8, 28], [6, 23], [6, 15], [9, 8], [17, 5], [27, 6], [34, 11], [35, 18], [32, 24]
    ], 2.35, T_FLOOR, 211);

    // 4. NW Armory Cliff Overlook Alcove & NE KFP Rest-Stop Camp along the ridge
    carveEllipse(g, 10.5, 7.5, 4.5, 3.2, T_FLOOR, 221, 0.10);
    carveEllipse(g, 27.5, 6.5, 5.2, 3.4, T_HEARTH, 222, 0.08);

    // 5. SW Arrival Base Ledge (clear flat rock pad)
    carveEllipse(g, 8.5, 28.0, 4.2, 3.4, T_FLOOR, 223, 0.08);
    fillRect(g, 6, 26, 11, 30, T_FLOOR);

    // 6. SE Sunken Lava-Ring Phoenix Grotto Sanctuary (x=24..37, y=20..31)
    fillRect(g, 24, 21, 37, 31, T_HEARTH);
    carveEllipse(g, 30.5, 26.0, 6.8, 5.2, T_HEARTH, 225, 0.06);
    // Curved glowing lava moat hugging the south-west rim inside the grotto
    carveEllipse(g, 26.0, 29.5, 3.0, 2.2, T_LAVA_S, 226, 0.10);
    // Localized scarlet altar rug right under the Phoenix Hearth Altar
    fillRect(g, 29, 24, 34, 28, T_CARPET);

    // 7. Forged Iron-Grate Sanctuary Gate sealing the SE Grotto entrance (y=20, x=26..36)
    for (let x = 25; x <= 37; x++) {
      if (g[20][x] !== T_VOID) g[20][x] = T_GRATE;
    }
    g[20][25] = T_WALL; g[20][29] = T_WALL; g[20][35] = T_WALL; g[20][37] = T_WALL;
    fillRect(g, 31, 18, 34, 19, T_FLOOR);
    fillRect(g, 31, 21, 34, 22, T_HEARTH);
    g[20][32] = T_DOOR_C; // Sealed Hero H-door into SE Sanctuary!

    // Also add an atmospheric grated check-gate sealing the northern ridge pass all the way to the central peak!
    fillRect(g, 17, 1, 21, 2, T_VOID);
    for (let y = 3; y <= 11; y++) {
      if (g[y][19] !== T_VOID) g[y][19] = T_GRATE;
    }
    g[3][19] = T_WALL; g[10][19] = T_WALL; g[11][19] = T_WALL;
    fillRect(g, 17, 5, 18, 7, T_FLOOR);
    fillRect(g, 20, 5, 21, 7, T_FLOOR);
    g[6][19] = rng() < 0.5 ? T_DOOR_O : T_DOOR_C; // Sealed V-door along ridge!

    // Keep SE sanctuary floor solidly walkable around exits & altar (and clean isolated NE lava speck)
    g[21][37] = T_WALL;
    fillRect(g, 28, 22, 36, 29, T_HEARTH);
    fillRect(g, 29, 24, 34, 28, T_CARPET);

    enclosePerimeter(g);

    const arrival = { x: 9, y: 28 };
    const exits = [
      { x: 7, y: 29, label: 'early' },
      { x: 35, y: 26, label: 'sanctuary' },
    ];
    const props = [];
    const wallProps = [];
    const floorPads = [];
    const lights = [];
    const lootTargets = [];

    // SW Arrival Camp
    props.push({ name: 'vlc_usual_room_sign', tx: 10.6, ty: 27.6, anchor: 'grounded' });
    lights.push({ kind: 'ember', x: 10.6 * TILE, y: 26.6 * TILE });
    props.push({ name: 'vlc_kfp_bucket_crate', tx: 7.4, ty: 27.4, anchor: 'grounded' });

    // West Cliff Climb (gargoyle ambush + braziers + flame vents!)
    props.push({ name: 'vlc_lava_gargoyle_statue', tx: 6.8, ty: 19.5, anchor: 'grounded' });
    props.push({ name: 'vlc_ember_brazier', tx: 8.6, ty: 15.0, anchor: 'grounded' });
    lights.push({ kind: 'brazier', x: 8.6 * TILE, y: 13.9 * TILE, groundY: 15.0 * TILE });

    // NW Armory Overlook (x=8..16, y=5..9)
    props.push({ name: 'vlc_flaming_weapon_rack', tx: 11.4, ty: 7.8, anchor: 'grounded' });
    lights.push({ kind: 'ember', x: 11.4 * TILE, y: 7.0 * TILE });
    props.push({ name: 'vlc_fire_armour_stand', tx: 15.2, ty: 7.6, anchor: 'grounded' });
    lootTargets.push({ x: 13, y: 8 });

    // NE KFP Mountain Rest-Stop (x=22..32, y=4..9)
    props.push({ name: 'vlc_kfp_dining_booth', tx: 25.5, ty: 7.0, anchor: 'grounded' });
    lights.push({ kind: 'ember', x: 25.5 * TILE, y: 6.0 * TILE });
    props.push({ name: 'vlc_kfp_employee_statue', tx: 29.2, ty: 7.4, anchor: 'grounded' });
    props.push({ name: 'vlc_obsidian_table', tx: 27.0, ty: 9.2, anchor: 'grounded' });
    lootTargets.push({ x: 26, y: 8 });

    // East Descent Ledge (Kotori nest + deep-fryer cauldron)
    props.push({ name: 'vlc_kotori_nest_statue', tx: 35.6, ty: 14.5, anchor: 'grounded' });
    lights.push({ kind: 'aqua', x: 35.6 * TILE, y: 13.7 * TILE });
    props.push({ name: 'vlc_magma_cauldron', tx: 33.2, ty: 17.5, anchor: 'grounded' });
    lights.push({ kind: 'ember', x: 33.2 * TILE, y: 16.7 * TILE });

    // Scattered Flame-Cloud Vents along the ridge trail
    for (const [vx, vy] of [[7, 22], [7, 12], [22, 6], [35, 16]]) {
      if (isWalkable(g[vy][vx]) && !isDoor(g[vy][vx])) {
        floorPads.push({ x: vx, y: vy });
        lights.push({ kind: 'geyser', x: (vx + 0.5) * TILE, y: (vy + 0.5) * TILE });
      }
    }

    // SE Sunken Lava-Ring Phoenix Grotto Sanctuary (x=25..36, y=21..30)
    props.push({ name: 'vlc_phoenix_hearth_altar', tx: 31.8, ty: 26.8, anchor: 'grounded' });
    lights.push({ kind: 'hero', x: 31.8 * TILE, y: 25.6 * TILE });
    props.push({ name: 'vlc_kiara_warrior_statue', tx: 27.8, ty: 26.2, anchor: 'grounded' });
    lights.push({ kind: 'aqua', x: 27.8 * TILE, y: 24.8 * TILE });
    props.push({ name: 'vlc_kiara_dress_statue', tx: 35.8, ty: 24.6, anchor: 'grounded' });
    lights.push({ kind: 'ember', x: 35.8 * TILE, y: 23.2 * TILE });
    props.push({ name: 'vlc_phoenix_chest', tx: 30.8, ty: 30.2, anchor: 'grounded' });
    props.push({ name: 'vlc_basalt_bench', tx: 34.4, ty: 30.0, anchor: 'grounded' });
    props.push({ name: 'vlc_ember_brazier', tx: 26.2, ty: 24.0, anchor: 'grounded' });
    lights.push({ kind: 'brazier', x: 26.2 * TILE, y: 22.9 * TILE, groundY: 24.0 * TILE });
    lootTargets.push({ x: 31, y: 28 });

    wallProps.push({ name: 'vlc_wall_phoenix_crest', tx: 29, ty: 20 });
    wallProps.push({ name: 'vlc_wall_torch_sconce', tx: 35, ty: 20 });

    return {
      variant: 'crater',
      title: '3. 나선 절벽 화산 분화구 (42×35 · DCSS smoking_crater+grotto 시계방향 등반로·용암 성소)',
      w, h, grid: g, arrival, exits, props, wallProps, floorPads, lights,
      lootTargets,
      chamberCount: 4,
      focusHero: { x: 31.5, y: 26.0 },
      focusExhibit: { x: 20.0, y: 12.0 },
    };
  }

  function buildMap(variant, seed) {
    const rng = makeRng(`${variant}::${seed}`);
    let m;
    if (variant === 'village') m = buildVillageVariant(rng);
    else if (variant === 'crater') m = buildCraterVariant(rng);
    else m = buildPoolsVariant(rng);

    const targets = [...m.exits, ...m.lootTargets];
    m.audit = auditConnectivity(m.grid, m.arrival, targets);
    m.seed = seed;
    return m;
  }

  // =========================================================================
  // 16-bit Pixel-Art + HoloWater ('lava' & 'lagoon') + HoloPortalDoorFit + PixelCore Renderer
  // =========================================================================
  function drawCodeFallbackProp(ctx, name, cx, bottomY) {
    ctx.fillStyle = '#402624';
    ctx.fillRect(Math.round(cx - 12), Math.round(bottomY - 22), 24, 20);
    ctx.strokeStyle = '#ff982e';
    ctx.strokeRect(Math.round(cx - 11.5), Math.round(bottomY - 21.5), 23, 19);
  }

  function drawGroundedShadow(ctx, cx, bottomY, rw) {
    const hw = Math.max(8, Math.round(rw * 0.44));
    ctx.fillStyle = 'rgba(14, 7, 10, 0.52)';
    ctx.fillRect(Math.round(cx - hw), Math.round(bottomY - 3), hw * 2, 4);
    ctx.fillStyle = 'rgba(14, 7, 10, 0.24)';
    ctx.fillRect(Math.round(cx - hw - 2), Math.round(bottomY - 1), (hw + 2) * 2, 3);
  }

  function drawDoorTile(ctx, baseCanvas, tx, ty, isOpen, isVert) {
    const px = tx * TILE, py = ty * TILE;
    const key = isOpen ? 'door_volcano_open' : 'door_volcano_closed';
    const img = window.getVolcanoForge ? window.getVolcanoForge(key) : null;
    const vwall = window.getVolcanoForge ? window.getVolcanoForge(`wall_vert_${(tx + ty) % 3}`) : null;

    if (img && typeof HoloPortalDoorFit !== 'undefined') {
      HoloPortalDoorFit.drawFittedDoor(ctx, baseCanvas, tx, ty, img, { isVert, isOpen, vimg: vwall });
      return;
    }
    if (img) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, px + Math.round((TILE - img.naturalWidth) / 2), py + (TILE - img.naturalHeight));
    } else {
      ctx.fillStyle = isOpen ? '#241418' : '#57281d';
      ctx.fillRect(px + 2, py + 1, 28, 30);
      ctx.fillStyle = '#42e5c2';
      ctx.fillRect(px + 13, py + 2, 6, 4);
    }
  }

  function renderMapToCanvas(map, doorsForcedOpen) {
    const { w, h, grid } = map;
    const c = document.createElement('canvas');
    c.width = w * TILE;
    c.height = h * TILE;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    const floors = buildFloorSets();
    const useForge = window.VOLCANO_FORGE_ENABLED !== false;

    // 1. Deep obsidian volcanic void
    ctx.fillStyle = '#10090b';
    ctx.fillRect(0, 0, c.width, c.height);

    // 2. Molten Lava ('lava'), Cool Ocean ('lagoon'), Basalt Cavern, Volcanic Sand, Brick Hearth & Carpet
    const liquidKindAt = (tx, ty, mode) => {
      if (tx < 0 || ty < 0 || tx >= w || ty >= h) return 'wall';
      const v = grid[ty][tx];
      if (mode === 'lava') {
        if (v === T_LAVA_D) return 'deep';
        if (v === T_LAVA_S) return 'shallow';
      } else {
        if (v === T_WATER_D) return 'deep';
        if (v === T_WATER_S) return 'shallow';
      }
      if (isSolid(v)) return 'wall';
      return 'land';
    };

    const lavaGlowPoints = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = grid[y][x];
        if (t === T_VOID || t === T_WALL || t === T_GRATE) continue;
        const px = x * TILE, py = y * TILE;
        if (isLava(t)) {
          if (typeof HoloWater !== 'undefined') {
            const nb = {
              n: liquidKindAt(x, y - 1, 'lava'), s: liquidKindAt(x, y + 1, 'lava'),
              w: liquidKindAt(x - 1, y, 'lava'), e: liquidKindAt(x + 1, y, 'lava'),
              nw: liquidKindAt(x - 1, y - 1, 'lava'), ne: liquidKindAt(x + 1, y - 1, 'lava'),
              sw: liquidKindAt(x - 1, y + 1, 'lava'), se: liquidKindAt(x + 1, y + 1, 'lava'),
            };
            HoloWater.drawTile(ctx, t === T_LAVA_D ? 'deep' : 'shallow', x, y, nb, px, py, { theme: 'lava' });
          } else {
            ctx.fillStyle = t === T_LAVA_D ? '#a82b14' : '#e4581c';
            ctx.fillRect(px, py, TILE, TILE);
          }
          if (((x + y) % 3 === 0) && (
            liquidKindAt(x, y - 1, 'lava') === 'land' || liquidKindAt(x, y + 1, 'lava') === 'land' ||
            liquidKindAt(x - 1, y, 'lava') === 'land' || liquidKindAt(x + 1, y, 'lava') === 'land'
          )) {
            lavaGlowPoints.push({ x: (x + 0.5) * TILE, y: (y + 0.5) * TILE });
          }
        } else if (isWater(t)) {
          if (typeof HoloWater !== 'undefined') {
            const nb = {
              n: liquidKindAt(x, y - 1, 'water'), s: liquidKindAt(x, y + 1, 'water'),
              w: liquidKindAt(x - 1, y, 'water'), e: liquidKindAt(x + 1, y, 'water'),
              nw: liquidKindAt(x - 1, y - 1, 'water'), ne: liquidKindAt(x + 1, y - 1, 'water'),
              sw: liquidKindAt(x - 1, y + 1, 'water'), se: liquidKindAt(x + 1, y + 1, 'water'),
            };
            HoloWater.drawTile(ctx, t === T_WATER_D ? 'deep' : 'shallow', x, y, nb, px, py, { theme: 'lagoon' });
          } else {
            ctx.fillStyle = t === T_WATER_D ? '#143b61' : '#2a84a8';
            ctx.fillRect(px, py, TILE, TILE);
          }
        } else if (t === T_FLOOR) {
          ctx.drawImage(floors.basalt32[hash2(x, y, 29) % floors.basalt32.length], px, py);
        } else if (t === T_SAND) {
          ctx.drawImage(floors.sand32[hash2(x, y, 41) % floors.sand32.length], px, py);
        } else if (isDoor(t)) {
          const carpetRun =
            (x > 0 && x + 1 < w && (grid[y][x - 1] === T_CARPET || grid[y][x + 1] === T_CARPET)) ||
            (y > 0 && y + 1 < h && (grid[y - 1][x] === T_CARPET || grid[y + 1][x] === T_CARPET));
          const hearthRun =
            (x > 0 && x + 1 < w && (grid[y][x - 1] === T_HEARTH || grid[y][x + 1] === T_HEARTH)) ||
            (y > 0 && y + 1 < h && (grid[y - 1][x] === T_HEARTH || grid[y + 1][x] === T_HEARTH));
          const arr = carpetRun ? floors.carpet32 : hearthRun ? floors.hearth32 : floors.basalt32;
          ctx.drawImage(arr[hash2(x, y, 37) % arr.length], px, py);
        } else if (t === T_HEARTH) {
          ctx.drawImage(floors.hearth32[hash2(x, y, 37) % floors.hearth32.length], px, py);
        } else if (t === T_CARPET) {
          ctx.drawImage(floors.carpet32[hash2(x, y, 53) % floors.carpet32.length], px, py);
          const gold = '#ffbe55';
          const aqua = '#42e5c2';
          const borderEdge = (nt) => nt !== T_CARPET && !isSolid(nt) && !isDoor(nt);
          if (y > 0 && borderEdge(grid[y - 1][x])) {
            ctx.fillStyle = gold; ctx.fillRect(px, py + 1, TILE, 1);
            ctx.fillStyle = aqua; ctx.fillRect(px, py + 2, TILE, 1);
          }
          if (y + 1 < h && borderEdge(grid[y + 1][x])) {
            ctx.fillStyle = aqua; ctx.fillRect(px, py + TILE - 3, TILE, 1);
            ctx.fillStyle = gold; ctx.fillRect(px, py + TILE - 2, TILE, 1);
          }
          if (x > 0 && borderEdge(grid[y][x - 1])) {
            ctx.fillStyle = gold; ctx.fillRect(px + 1, py, 1, TILE);
            ctx.fillStyle = aqua; ctx.fillRect(px + 2, py, 1, TILE);
          }
          if (x + 1 < w && borderEdge(grid[y][x + 1])) {
            ctx.fillStyle = aqua; ctx.fillRect(px + TILE - 3, py, 1, TILE);
            ctx.fillStyle = gold; ctx.fillRect(px + TILE - 2, py, 1, TILE);
          }
        }
      }
    }

    // 3. Floor AO shadows cast south & east from volcanic walls
    for (let y = 1; y < h; y++) {
      for (let x = 1; x < w; x++) {
        const t = grid[y][x];
        if (isSolid(t) || isLiquid(t)) continue;
        const px = x * TILE, py = y * TILE;
        if (isSolid(grid[y - 1][x])) {
          ctx.fillStyle = 'rgba(12, 6, 8, 0.44)';
          ctx.fillRect(px, py, TILE, 5);
          ctx.fillStyle = 'rgba(12, 6, 8, 0.20)';
          ctx.fillRect(px, py + 5, TILE, 3);
        }
        if (isSolid(grid[y][x - 1])) {
          ctx.fillStyle = 'rgba(12, 6, 8, 0.26)';
          ctx.fillRect(px, py, 4, TILE);
        }
      }
    }

    // 4. Flat Walkable DCSS Volcanic Flame-Cloud Geyser Floor Vents ('V'/'F')
    for (const fp of map.floorPads) {
      const px = fp.x * TILE, py = fp.y * TILE;
      const img = useForge && window.getVolcanoForge('vlc_flame_geyser_vent');
      if (img) {
        ctx.drawImage(img, px + Math.round((TILE - img.naturalWidth) / 2), py + Math.round((TILE - img.naturalHeight) / 2));
      } else {
        ctx.fillStyle = '#3d1c16';
        ctx.fillRect(px + 4, py + 4, 24, 24);
        ctx.fillStyle = '#ff982e';
        ctx.fillRect(px + 10, py + 10, 12, 12);
      }
    }

    // 5. Seamless 6.3 Volcanic Basalt Walls & Forged Obsidian Iron-Grates
    // Unified 4-way autotiler using wall_vert's ACTUAL 6.3 4px coping strips (ZERO flat fillRect yellow bars!)
    const drawRotatedHorizCap = (img, px, py) => {
      ctx.save();
      ctx.translate(px + TILE / 2, py + TILE / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.drawImage(img, -TILE / 2, -TILE / 2);
      ctx.restore();
    };

    const buildWallParts = () => {
      const wvs = [0, 1, 2].map(i => useForge && window.getVolcanoForge(`wall_vert_${i}`));
      if (!wvs[0]) return null;
      const edgeL = [], edgeR = [], edgeT = [], edgeB = [], deck = [];
      for (let i = 0; i < 3; i++) {
        const src = wvs[i] || wvs[0];
        const cL = document.createElement('canvas'); cL.width = 4; cL.height = TILE;
        cL.getContext('2d').drawImage(src, 0, 0, 4, TILE, 0, 0, 4, TILE);
        edgeL.push(cL);

        const cR = document.createElement('canvas'); cR.width = 4; cR.height = TILE;
        cR.getContext('2d').drawImage(src, TILE - 4, 0, 4, TILE, 0, 0, 4, TILE);
        edgeR.push(cR);

        // Rotate +90deg CW: edgeL u=0 (outer dark rim) -> y=0 TOP outer rim!
        const cT = document.createElement('canvas'); cT.width = TILE; cT.height = 4;
        const ct = cT.getContext('2d'); ct.imageSmoothingEnabled = false;
        ct.translate(TILE, 0); ct.rotate(Math.PI / 2); ct.drawImage(cL, 0, 0);
        edgeT.push(cT);

        // Rotate +90deg CW: edgeR u=3 (outer dark rim) -> y=3 BOTTOM outer rim!
        const cB = document.createElement('canvas'); cB.width = TILE; cB.height = 4;
        const cb = cB.getContext('2d'); cb.imageSmoothingEnabled = false;
        cb.translate(TILE, 0); cb.rotate(Math.PI / 2); cb.drawImage(cR, 0, 0);
        edgeB.push(cB);
      }
      // Build 6 varied dark-basalt roof deck tiles from wall_vert center (x=5..26) to avoid grid repeats
      for (let k = 0; k < 6; k++) {
        const srcA = wvs[k % 3] || wvs[0];
        const srcB = wvs[(k + 1) % 3] || wvs[0];
        const dc = document.createElement('canvas'); dc.width = TILE; dc.height = TILE;
        const dctx = dc.getContext('2d'); dctx.imageSmoothingEnabled = false;
        const flipH = (k & 1) ? -1 : 1;
        const flipV = (k & 2) ? -1 : 1;
        dctx.save();
        dctx.translate(flipH < 0 ? TILE : 0, flipV < 0 ? TILE : 0);
        dctx.scale(flipH, flipV);
        const shiftY = (k * 11) % TILE;
        // Seamless vertical wrap of 20px core from srcA + 12px core from srcB
        dctx.drawImage(srcA, 6, 0, 20, TILE, 0, shiftY, 20, TILE);
        dctx.drawImage(srcA, 6, 0, 20, TILE, 0, shiftY - TILE, 20, TILE);
        dctx.drawImage(srcB, 10, 0, 12, TILE, 20, (shiftY + 13) % TILE, 12, TILE);
        dctx.drawImage(srcB, 10, 0, 12, TILE, 20, ((shiftY + 13) % TILE) - TILE, 12, TILE);
        dctx.restore();
        deck.push(dc);
      }
      return { edgeL, edgeR, edgeT, edgeB, deck };
    };
    const wallParts = buildWallParts();

    const drawCornerCap = (cx, cy, isOuterTL, isOuterTR, isOuterBL, isOuterBR) => {
      // Crisp 4x4 mitered obsidian-gold corner rivet matching wall_vert's 4px coping rail
      ctx.fillStyle = '#140c0f';
      ctx.fillRect(cx, cy, 4, 4);
      ctx.fillStyle = '#d97626';
      ctx.fillRect(cx + 1, cy + 1, 2, 2);
      ctx.fillStyle = '#ffcf6b';
      if (isOuterTL) ctx.fillRect(cx + 1, cy + 1, 1, 1);
      else if (isOuterTR) ctx.fillRect(cx + 2, cy + 1, 1, 1);
      else if (isOuterBL) ctx.fillRect(cx + 1, cy + 2, 1, 1);
      else if (isOuterBR) ctx.fillRect(cx + 2, cy + 2, 1, 1);
      else ctx.fillRect(cx + 1, cy + 1, 1, 1);
    };

    const isWallLike = (tx, ty) => tx >= 0 && ty >= 0 && tx < w && ty < h && (grid[ty][tx] === T_WALL || grid[ty][tx] === T_GRATE);
    const isBarrier = (tx, ty) => tx >= 0 && ty >= 0 && tx < w && ty < h && (grid[ty][tx] === T_WALL || grid[ty][tx] === T_GRATE || isDoor(grid[ty][tx]));
    const isVertDoorAt = (tx, ty) => (
      tx >= 0 && ty >= 0 && tx < w && ty < h && isDoor(grid[ty][tx]) &&
      isBarrier(tx, ty - 1) && isBarrier(tx, ty + 1) && !isBarrier(tx - 1, ty) && !isBarrier(tx + 1, ty)
    );

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = grid[y][x];
        if (t !== T_WALL && t !== T_GRATE) continue;
        const px = x * TILE, py = y * TILE;
        const southOpen = y + 1 < h && !isSolid(grid[y + 1][x]);
        const southIsVertDoor = isVertDoorAt(x, y + 1);
        const northOpen = y > 0 && !isSolid(grid[y - 1][x]);
        const westOpen = x > 0 && !isSolid(grid[y][x - 1]);
        const eastOpen = x + 1 < w && !isSolid(grid[y][x + 1]);
        const leftWall = isWallLike(x - 1, y);
        const rightWall = isWallLike(x + 1, y);
        const upWall = isWallLike(x, y - 1);
        const downWall = isWallLike(x, y + 1);
        const leftBar = isBarrier(x - 1, y);
        const rightBar = isBarrier(x + 1, y);
        const upBar = isBarrier(x, y - 1);
        const downBar = isBarrier(x, y + 1);
        const verticalGrate = (t === T_GRATE) && (upBar || downBar) && !leftBar && !rightBar;
        const showFace = southOpen && !verticalGrate && !southIsVertDoor;
        const horizRun = (leftWall || rightWall) && !(upWall && downWall);
        const horizParapet = !showFace && !verticalGrate && !southIsVertDoor && (northOpen || horizRun) && !(westOpen || eastOpen);
        const vidx = hash2(x, y, 631) % 3;
        const didx = hash2(x, y, 919) % 6;

        if (showFace) {
          // Seamless 6px basalt roof lip above the 26px front face (matches adjacent wall_vert coping 100%!)
          if (wallParts) {
            ctx.drawImage(wallParts.deck[didx], 0, 0, TILE, WALL_TOP, px, py, TILE, WALL_TOP);
            if (!upBar) ctx.drawImage(wallParts.edgeT[vidx], px, py);
            if (!leftBar) ctx.drawImage(wallParts.edgeL[vidx], 0, 0, 4, WALL_TOP, px, py, 4, WALL_TOP);
            if (!rightBar) ctx.drawImage(wallParts.edgeR[vidx], 0, 0, 4, WALL_TOP, px + TILE - 4, py, 4, WALL_TOP);
            if (!upBar && !leftBar) drawCornerCap(px, py, true, false, false, false);
            if (!upBar && !rightBar) drawCornerCap(px + TILE - 4, py, false, true, false, false);
          } else {
            ctx.fillStyle = '#251a20';
            ctx.fillRect(px, py, TILE, WALL_TOP);
            if (!upBar) { ctx.fillStyle = '#d97626'; ctx.fillRect(px, py + 1, TILE, 2); }
          }

          if (t === T_GRATE) {
            const gf = useForge && window.getVolcanoForge(`wall_grate_face_${vidx}`);
            if (gf) ctx.drawImage(gf, px, py + WALL_TOP);
            else { ctx.fillStyle = '#3d1e1b'; ctx.fillRect(px, py + WALL_TOP, TILE, WALL_H); }
          } else {
            const wf = useForge && window.getVolcanoForge(`wall_volcano_${vidx}`);
            if (wf) ctx.drawImage(wf, px, py + WALL_TOP);
            else { ctx.fillStyle = '#33252a'; ctx.fillRect(px, py + WALL_TOP, TILE, WALL_H); }
          }
          // Clean 1px obsidian edge trim on exposed left/right side of front wall face
          ctx.fillStyle = '#140c0f';
          if (!leftBar) ctx.fillRect(px, py + WALL_TOP, 1, WALL_H);
          if (!rightBar) ctx.fillRect(px + TILE - 1, py + WALL_TOP, 1, WALL_H);
        } else {
          if (t === T_GRATE) {
            const gv = useForge && window.getVolcanoForge(`wall_grate_vert_${y % 3}`);
            if (gv) {
              if (horizParapet) drawRotatedHorizCap(gv, px, py);
              else ctx.drawImage(gv, px, py);
            } else { ctx.fillStyle = '#361a18'; ctx.fillRect(px, py, TILE, TILE); }
          } else {
            if (wallParts) {
              // Unified 4-way 6.3 autotiled roof cap — EVERY edge uses wall_vert's actual 4px 6.3 coping!
              ctx.drawImage(wallParts.deck[didx], px, py);
              if (!upBar) ctx.drawImage(wallParts.edgeT[vidx], px, py);
              if (!downBar && !southIsVertDoor) ctx.drawImage(wallParts.edgeB[vidx], px, py + TILE - 4);
              if (!leftBar) ctx.drawImage(wallParts.edgeL[vidx], px, py);
              if (!rightBar) ctx.drawImage(wallParts.edgeR[vidx], px + TILE - 4, py);

              // Outer convex 4x4 mitered corner rivets
              if (!upBar && !leftBar) drawCornerCap(px, py, true, false, false, false);
              if (!upBar && !rightBar) drawCornerCap(px + TILE - 4, py, false, true, false, false);
              if (!downBar && !southIsVertDoor && !leftBar) drawCornerCap(px, py + TILE - 4, false, false, true, false);
              if (!downBar && !southIsVertDoor && !rightBar) drawCornerCap(px + TILE - 4, py + TILE - 4, false, false, false, true);

              // Inner concave 4x4 mitered corner rivets where L-turns bend inward!
              if (upBar && leftBar && !isBarrier(x - 1, y - 1)) drawCornerCap(px, py, false, false, false, true);
              if (upBar && rightBar && !isBarrier(x + 1, y - 1)) drawCornerCap(px + TILE - 4, py, false, false, true, false);
              if (downBar && leftBar && !isBarrier(x - 1, y + 1)) drawCornerCap(px, py + TILE - 4, false, true, false, false);
              if (downBar && rightBar && !isBarrier(x + 1, y + 1)) drawCornerCap(px + TILE - 4, py + TILE - 4, true, false, false, false);
            } else {
              ctx.fillStyle = '#21171c';
              ctx.fillRect(px, py, TILE, TILE);
              ctx.fillStyle = '#d97626';
              if (!upBar) ctx.fillRect(px, py + 1, TILE, 2);
              if (!downBar && !southIsVertDoor) ctx.fillRect(px, py + TILE - 3, TILE, 2);
              if (!leftBar) ctx.fillRect(px + 1, py, 2, TILE);
              if (!rightBar) ctx.fillRect(px + TILE - 3, py, 2, TILE);
            }
          }
        }
      }
    }

    // 6. Wall-Mounted Phoenix Wing Crests, KFP Menu Boards & Volcanic Wall Torches
    const dynamicLights = [...map.lights];
    for (const wp of map.wallProps) {
      const isSpan = !Number.isInteger(wp.tx);
      const tx0 = Math.floor(wp.tx);
      const tx1 = isSpan ? tx0 + 1 : tx0;
      if (tx0 < 0 || wp.ty < 0 || tx1 >= w || wp.ty + 1 >= h) continue;
      if (grid[wp.ty][tx0] !== T_WALL || grid[wp.ty][tx1] !== T_WALL) continue;
      if (isSolid(grid[wp.ty + 1][tx0]) || isSolid(grid[wp.ty + 1][tx1])) continue;
      const centerX = isSpan ? (tx0 + 1) * TILE : (tx0 * TILE + TILE / 2);
      const py = wp.ty * TILE + WALL_TOP;
      const img = useForge && window.getVolcanoForge(wp.name);
      if (img) {
        ctx.drawImage(img, Math.round(centerX - img.naturalWidth / 2), py + Math.round((WALL_H - img.naturalHeight) / 2));
      }
      if (wp.name === 'vlc_wall_torch_sconce') {
        dynamicLights.push({ kind: 'sconce', x: centerX, y: py + 9 });
      }
    }

    // 7. D-1 Forged Volcanic Phoenix Hearth Double Doors (HoloPortalDoorFit 0px seal!)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = grid[y][x];
        if (!isDoor(t)) continue;
        const isOpen = doorsForcedOpen !== null ? doorsForcedOpen : (t === T_DOOR_O);
        const isVert = isVertDoorAt(x, y);
        drawDoorTile(ctx, c, x, y, isOpen, isVert);
      }
    }

    // 8. Volcano Escape Tunnels ONLY (`exit_volcano_holo` <) — ZERO duplicate entrance portal inside!
    for (const ex of map.exits) {
      const px = ex.x * TILE, py = ex.y * TILE;
      const img = useForge && window.getVolcanoForge('exit_volcano_holo');
      if (img) ctx.drawImage(img, px + Math.round((TILE - img.naturalWidth) / 2), py + Math.round((TILE - img.naturalHeight) / 2));
      else { ctx.fillStyle = '#ffbe55'; ctx.fillRect(px + 4, py + 4, 24, 24); }
    }

    // 9. Depth-sorted Kiara / KFP & DCSS Volcano Props
    const sortedProps = [...map.props].sort((a, b) => a.ty - b.ty);
    for (const p of sortedProps) {
      const cx = Math.round(p.tx * TILE);
      const by = Math.round(p.ty * TILE);
      const img = useForge && window.getVolcanoForge(p.name);
      drawGroundedShadow(ctx, cx, by, img ? img.naturalWidth : 28);
      if (img) ctx.drawImage(img, Math.round(cx - img.naturalWidth / 2), Math.round(by - img.naturalHeight));
      else drawCodeFallbackProp(ctx, p.name, cx, by);
    }

    // 10. PixelCore 2D Computed Volcanic Hearth Glow, Molten Lava Radiance & Coastal Daylight Balance
    if (typeof HoloPixelLight !== 'undefined') {
      const tileMask = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const t = grid[y][x];
          if (t === T_VOID || isLava(t)) tileMask[y * w + x] = 0; // Keep void dark & self-luminous lava crisp!
          else if (t === T_WALL || t === T_GRATE) tileMask[y * w + x] = 1;
          else tileMask[y * w + x] = 2;
        }
      }

      const points = [];
      const spots = [];

      for (const lg of lavaGlowPoints) {
        points.push({ x: lg.x, y: lg.y, rx: 72, ry: 60, color: [255, 118, 44], intensity: 0.42, soft: true });
      }
      for (const ex of map.exits) {
        points.push({ x: (ex.x + 0.5) * TILE, y: (ex.y + 0.5) * TILE, rx: 94, ry: 76, color: [255, 232, 162], intensity: 0.88, soft: true });
      }

      const seen = new Set();
      for (const l of dynamicLights) {
        const lk = `${l.kind}:${Math.round(l.x)},${Math.round(l.y)}`;
        if (seen.has(lk)) continue;
        seen.add(lk);
        if (l.kind === 'hero') {
          spots.push({
            sx: l.x, sy: l.y - 80, tx: l.x, ty: l.y + 26,
            rNear: 14, rFar: 82, color: [255, 174, 78], intensity: 0.94,
            coreWidth: 0.36, coreIntensity: 0.46, coreColor: [255, 240, 194],
          });
          points.push({ x: l.x, y: l.y + 8, rx: 156, ry: 120, color: [255, 138, 52], intensity: 0.82, soft: true });
        } else if (l.kind === 'brazier') {
          points.push({ x: l.x, y: l.groundY || (l.y + 32), rx: 112, ry: 88, color: [255, 152, 62], intensity: 0.82, soft: true });
        } else if (l.kind === 'ember') {
          points.push({ x: l.x, y: l.y + 8, rx: 98, ry: 78, color: [255, 132, 54], intensity: 0.68, soft: true });
        } else if (l.kind === 'aqua') {
          points.push({ x: l.x, y: l.y + 8, rx: 88, ry: 72, color: [92, 238, 206], intensity: 0.54, soft: true });
        } else if (l.kind === 'geyser') {
          points.push({ x: l.x, y: l.y, rx: 66, ry: 54, color: [255, 148, 48], intensity: 0.72, soft: true });
        } else if (l.kind === 'sconce') {
          points.push({ x: l.x, y: l.y + 16, rx: 86, ry: 68, color: [255, 166, 74], intensity: 0.74, soft: true });
        }
      }

      const ambient = map.variant === 'village' ? [0.66, 0.62, 0.64] : [0.58, 0.50, 0.52];
      HoloPixelLight.applyComputedLightMap(ctx, {
        bounds: { x: 0, y: 0, w: c.width, h: c.height },
        ambient,
        tileMask,
        tileCols: w,
        tileRows: h,
        tileSize: TILE,
        wallLightGain: 0.66,
        bayerSteps: 5,
        landBloom: 0.16,
        maxAdd: 0.96,
        points,
        spots,
      });

      for (const l of dynamicLights) {
        if (l.kind === 'brazier') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 19, 16, ['rgba(255,216,118,0.48)', 'rgba(248,118,40,0.18)'], { blend: 'lighter' });
        } else if (l.kind === 'sconce') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 15, 13, ['rgba(255,204,108,0.40)', 'rgba(242,106,36,0.15)'], { blend: 'lighter' });
        } else if (l.kind === 'geyser') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 17, 14, ['rgba(255,222,126,0.42)', 'rgba(255,108,32,0.16)'], { blend: 'lighter' });
        }
      }
      for (const ex of map.exits) {
        HoloPixelLight.drawGlow(ctx, (ex.x + 0.5) * TILE, (ex.y + 0.5) * TILE, 22, 18, ['rgba(255,240,180,0.40)', 'rgba(255,156,64,0.14)'], { blend: 'lighter' });
      }
    }

    return c;
  }

  // =========================================================================
  // Interactive Preview Controller
  // =========================================================================
  const canvas = document.querySelector('canvas');
  const statusEl = document.getElementById('status');
  const seedInput = document.getElementById('seed');
  const params = new URLSearchParams(location.search);

  let currentVariant = params.get('variant') || 'pools';
  if (!['pools', 'village', 'crater'].includes(currentVariant)) currentVariant = 'pools';
  let currentSeed = params.get('seed') || seedInput.value || 'kiara-kfp-01';
  seedInput.value = currentSeed;

  let viewMode = params.get('view') || 'overview';
  let detailCenter = null;
  let doorsForcedOpen = null;
  let currentMap = null;
  let renderedFull = null;

  function updateNavButtons() {
    document.querySelectorAll('nav button[data-variant]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.variant === currentVariant));
    });
  }

  function paintView() {
    if (!renderedFull || !currentMap) return;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    if (viewMode === 'overview') {
      canvas.width = renderedFull.width;
      canvas.height = renderedFull.height;
      canvas.dataset.zoom = 'overview';
      ctx.drawImage(renderedFull, 0, 0);
    } else {
      const scale = 2;
      const viewW = 18 * TILE;
      const viewH = 12 * TILE;
      let focus = detailCenter;
      if (viewMode === 'arrive') focus = { x: currentMap.arrival.x + 0.5, y: currentMap.arrival.y };
      else if (viewMode === 'hero') focus = currentMap.focusHero;
      else if (viewMode === 'exhibit') focus = currentMap.focusExhibit;
      if (!focus) focus = currentMap.focusHero;

      const sx = Math.max(0, Math.min(renderedFull.width - viewW, Math.round(focus.x * TILE - viewW / 2)));
      const sy = Math.max(0, Math.min(renderedFull.height - viewH, Math.round(focus.y * TILE - viewH / 2)));
      canvas.width = viewW * scale;
      canvas.height = viewH * scale;
      canvas.dataset.zoom = 'detail';
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(renderedFull, sx, sy, viewW, viewH, 0, 0, canvas.width, canvas.height);
    }

    const loadedCount = Object.keys(window.VOLCANO_FORGE_LOADED_MAP || {}).length;
    const totalCount = (window.VOLCANO_FORGE_NAMES || []).length;
    const a = currentMap.audit;
    const doorState = doorsForcedOpen === null ? '시드 기본' : (doorsForcedOpen ? '전부 열림' : '전부 닫힘');
    statusEl.textContent =
      `${currentMap.title} · 시드 "${currentMap.seed}" · ` +
      `스프라이트 ${loadedCount}/${totalCount} · 화덕 구획 ${currentMap.chamberCount}곳 · ` +
      `BFS ${a.allReached ? 'OK' : 'FAIL'} (${a.reachableCount}칸 · 문밀착 ${a.unsealedDoors.length === 0 ? 'OK' : 'FAIL'} [${a.doorCount}개]) · ` +
      `화덕문: ${doorState} · 보기: ${viewMode === 'overview' ? '전체 1×' : '확대 2×'}`;

    window.PORTAL_VOLCANO_FULL_CANVAS = renderedFull;
    window.PORTAL_VOLCANO_STATE = {
      ready: true,
      variant: currentVariant,
      seed: currentSeed,
      width: currentMap.w,
      height: currentMap.h,
      loadedCount,
      totalCount,
      chamberCount: currentMap.chamberCount,
      bfsAllReached: a.allReached,
      reachableCount: a.reachableCount,
      doorCount: a.doorCount,
      unsealedDoors: a.unsealedDoors,
      viewMode,
    };
  }

  function rebuild() {
    currentMap = buildMap(currentVariant, currentSeed);
    renderedFull = renderMapToCanvas(currentMap, doorsForcedOpen);
    updateNavButtons();
    paintView();
  }

  document.querySelectorAll('nav button[data-variant]').forEach(btn => {
    btn.addEventListener('click', () => {
      currentVariant = btn.dataset.variant;
      viewMode = 'overview';
      rebuild();
    });
  });
  document.querySelector('form').addEventListener('submit', e => {
    e.preventDefault();
    currentSeed = seedInput.value.trim() || 'kiara-kfp-01';
    rebuild();
  });
  document.getElementById('random').addEventListener('click', () => {
    currentSeed = `kiara-${Math.random().toString(36).slice(2, 8)}`;
    seedInput.value = currentSeed;
    rebuild();
  });
  document.getElementById('overview').addEventListener('click', () => { viewMode = 'overview'; paintView(); });
  document.getElementById('arrive').addEventListener('click', () => { viewMode = 'arrive'; paintView(); });
  document.getElementById('focus-hero').addEventListener('click', () => { viewMode = 'hero'; paintView(); });
  document.getElementById('focus-exhibit').addEventListener('click', () => { viewMode = 'exhibit'; paintView(); });
  document.getElementById('toggle-doors').addEventListener('click', () => {
    doorsForcedOpen = doorsForcedOpen === null ? true : !doorsForcedOpen;
    renderedFull = renderMapToCanvas(currentMap, doorsForcedOpen);
    paintView();
  });
  canvas.addEventListener('click', e => {
    if (viewMode !== 'overview') { viewMode = 'overview'; paintView(); return; }
    const rect = canvas.getBoundingClientRect();
    detailCenter = {
      x: ((e.clientX - rect.left) / rect.width) * currentMap.w,
      y: ((e.clientY - rect.top) / rect.height) * currentMap.h,
    };
    viewMode = 'detail';
    paintView();
  });

  window.verifyVolcanoBatch = function (seeds) {
    const variants = ['pools', 'village', 'crater'];
    let passed = 0, total = 0;
    const failures = [];
    for (const v of variants) {
      for (const s of seeds) {
        total++;
        const m = buildMap(v, s);
        if (m.audit.allReached && m.audit.unsealedDoors.length === 0) passed++;
        else failures.push({ variant: v, seed: s, missed: m.audit.missed, unsealedDoors: m.audit.unsealedDoors });
      }
    }
    return { passed, total, failures };
  };

  (window.loadVolcanoForgeSprites ? window.loadVolcanoForgeSprites() : Promise.resolve()).then(() => {
    rebuild();
  });
})();
