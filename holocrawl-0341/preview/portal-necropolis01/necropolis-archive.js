(() => {
  'use strict';

  const TILE = 32;
  const WALL_H = 26;
  const WALL_TOP = TILE - WALL_H; // 6px unified parchment-ivory & antique-gold library coping

  // Tile constants
  const T_VOID = 0;
  const T_WALL = 1;
  const T_GLASS = 2;       // DCSS necropolis leaded gothic library observation glass (blocks movement, passes LOS!)
  const T_HALL = 3;        // Shiori monochrome gothic library obsidian & pewter checkered marble floor
  const T_BOOTH = 4;       // Dark carved mahogany & ivory-inlaid sealed reading room parquet floor
  const T_CARPET = 5;      // Deep twilight-plum velvet library runner carpet edged with ivory & antique gold
  const T_STARWATER_D = 6; // DCSS dngn_starwater deep cosmic starry ink-water sea (HoloWater starwater)
  const T_STARWATER_S = 7; // DCSS dngn_starwater shimmering astral shore shallows (HoloWater starwater)
  const T_DOOR_C = 8;
  const T_DOOR_O = 9;

  function isSolid(t) {
    return t === T_VOID || t === T_WALL || t === T_GLASS;
  }
  function isDoor(t) {
    return t === T_DOOR_C || t === T_DOOR_O;
  }
  function isWalkable(t) {
    return t === T_HALL || t === T_BOOTH || t === T_CARPET || t === T_DOOR_C || t === T_DOOR_O;
  }

  function hashStr(s) {
    let h = 2166136261 >>> 0;
    const str = String(s || 'shiori-lib-01');
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function makeRng(seedStr) {
    let a = hashStr(seedStr) || 1;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash2(x, y, salt = 0) {
    let h = (2166136261 ^ salt) >>> 0;
    h = Math.imul(h ^ (x | 0), 0x85ebca6b);
    h = Math.imul(h ^ (y | 0), 0xc2b2ae35);
    h ^= h >>> 16;
    h = Math.imul(h, 0x7feb352d);
    h ^= h >>> 15;
    return (h ^ (h >>> 16)) >>> 0;
  }

  // =========================================================================
  // 16-bit Shiori Novella Monochrome Gothic Library Floor Caches
  // =========================================================================
  const floorCache = {};

  function buildFloorSets() {
    if (floorCache.ready) return floorCache;
    floorCache.marbleDark = [];
    floorCache.marbleLight = [];
    floorCache.booth32 = [];
    floorCache.carpet32 = [];

    // Subtle monochrome gothic marble checker (obsidian slate vs calm pewter-ivory)
    const darkBases = [
      ['#1d1b28', '#252233', '#16141f', '#343046'],
      ['#1b1926', '#232030', '#14121d', '#312d42'],
      ['#1f1d2b', '#272436', '#181621', '#363249'],
      ['#1c1a27', '#242131', '#15131e', '#322e44'],
    ];
    const lightBases = [
      ['#302c3e', '#3a364b', '#272434', '#4d4862'],
      ['#2e2a3c', '#383448', '#252232', '#4a455f'],
      ['#322e41', '#3c384e', '#292636', '#504b66'],
      ['#2f2b3d', '#393549', '#262333', '#4b4660'],
    ];
    const makeMarble = (bases, salt, outArr) => {
      for (let v = 0; v < 8; v++) {
        const c = document.createElement('canvas');
        c.width = TILE; c.height = TILE;
        const g = c.getContext('2d');
        const pal = bases[v % 4];
        g.fillStyle = pal[0];
        g.fillRect(0, 0, TILE, TILE);
        // Subtle gothic diamond corner inlay + marble veins
        for (let i = 0; i < 12; i++) {
          const h = hash2(i, v, salt);
          g.fillStyle = (i & 1) ? pal[1] : pal[2];
          g.fillRect(2 + (h % 24), 2 + ((h >>> 6) % 24), 4 + ((h >>> 12) % 6), 2 + ((h >>> 16) % 4));
        }
        g.fillStyle = pal[3];
        g.fillRect(1, 1, TILE - 2, 1);
        g.fillRect(1, 1, 1, TILE - 2);
        g.fillStyle = '#0f0d16';
        g.fillRect(0, TILE - 1, TILE, 1);
        g.fillRect(TILE - 1, 0, 1, TILE);
        outArr.push(c);
      }
    };
    makeMarble(darkBases, 131, floorCache.marbleDark);
    makeMarble(lightBases, 257, floorCache.marbleLight);

    // Dark mahogany & subtle ivory-gold inlaid library parquet inside sealed reading booths
    const woodBases = [
      ['#2a2232', '#342a3e', '#211b28', '#443852'],
      ['#282030', '#32283c', '#1f1926', '#42364f'],
      ['#2c2435', '#362c41', '#231d2a', '#463a55'],
      ['#292131', '#33293d', '#201a27', '#433750'],
    ];
    for (let v = 0; v < 8; v++) {
      const c = document.createElement('canvas');
      c.width = TILE; c.height = TILE;
      const g = c.getContext('2d');
      const pal = woodBases[v % 4];
      g.fillStyle = pal[0];
      g.fillRect(0, 0, TILE, TILE);
      // Warm vertical gothic library parquet planks
      for (let px = 0; px < TILE; px += 8) {
        g.fillStyle = ((px / 8 + v) & 1) ? pal[1] : pal[0];
        g.fillRect(px, 0, 7, TILE);
        g.fillStyle = pal[2];
        g.fillRect(px + 7, 0, 1, TILE);
      }
      // Cross plank joints & subtle brass nail pips
      const jy = 10 + (hash2(v, 3, 521) % 12);
      g.fillStyle = pal[2];
      g.fillRect(0, jy, 16, 1);
      g.fillRect(16, (jy + 15) % 28 + 2, 16, 1);
      g.fillStyle = '#14101a';
      g.fillRect(0, TILE - 1, TILE, 1);
      g.fillRect(TILE - 1, 0, 1, TILE);
      floorCache.booth32.push(c);
    }

    // Deep Shiori twilight-plum velvet library runner carpet (#32264d)
    const carpetBases = [
      ['#32264d', '#3d2f5e', '#281e3f', '#51407a'],
      ['#30244a', '#3b2d5a', '#261c3c', '#4e3d76'],
      ['#342850', '#3f3161', '#2a2042', '#54437e'],
      ['#31254b', '#3c2e5c', '#271d3d', '#4f3e78'],
    ];
    for (let v = 0; v < 8; v++) {
      const c = document.createElement('canvas');
      c.width = TILE; c.height = TILE;
      const g = c.getContext('2d');
      const pal = carpetBases[v % 4];
      g.fillStyle = pal[0];
      g.fillRect(0, 0, TILE, TILE);
      for (let i = 0; i < 14; i++) {
        const h = hash2(i, v, 757);
        g.fillStyle = (i & 1) ? pal[1] : pal[2];
        g.fillRect(1 + (h % 26), 1 + ((h >>> 6) % 26), 3 + ((h >>> 12) % 4), 2 + ((h >>> 16) % 4));
      }
      g.fillStyle = '#1b142c';
      g.fillRect(0, TILE - 1, TILE, 1);
      g.fillRect(TILE - 1, 0, 1, TILE);
      floorCache.carpet32.push(c);
    }

    floorCache.ready = true;
    return floorCache;
  }

  // =========================================================================
  // Grid, Connectivity & Automated Door-Wall Seal Audit Helpers
  // =========================================================================
  function createGrid(w, h, fill = T_VOID) {
    const g = [];
    for (let y = 0; y < h; y++) g.push(new Uint8Array(w).fill(fill));
    return g;
  }

  function fillRect(g, x0, y0, x1, y1, tile) {
    const h = g.length, w = g[0].length;
    for (let y = Math.max(0, y0); y <= Math.min(h - 1, y1); y++) {
      for (let x = Math.max(0, x0); x <= Math.min(w - 1, x1); x++) {
        g[y][x] = tile;
      }
    }
  }

  function enclosePerimeter(g) {
    const h = g.length, w = g[0].length;
    const add = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (g[y][x] !== T_VOID) continue;
        let touches = false;
        for (let dy = -1; dy <= 1 && !touches; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nx = x + dx, ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
            const nt = g[ny][nx];
            if (nt !== T_VOID && nt !== T_WALL && nt !== T_GLASS) {
              touches = true;
              break;
            }
          }
        }
        if (touches) add.push([x, y]);
      }
    }
    for (const [x, y] of add) g[y][x] = T_WALL;
  }

  function auditDoorSeals(g) {
    const h = g.length, w = g[0].length;
    const bar = (x, y) => x >= 0 && y >= 0 && x < w && y < h && (g[y][x] === T_WALL || g[y][x] === T_GLASS || isDoor(g[y][x]));
    const unsealed = [];
    let doorCount = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (!isDoor(g[y][x])) continue;
        doorCount++;
        const horizSealed = bar(x - 1, y) && bar(x + 1, y) && !bar(x, y - 1) && !bar(x, y + 1);
        const vertSealed = bar(x, y - 1) && bar(x, y + 1) && !bar(x - 1, y) && !bar(x + 1, y);
        if (!horizSealed && !vertSealed) unsealed.push({ x, y });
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
    while (q.length) {
      const [cx, cy] = q.shift();
      reachableCount++;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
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
  // 3 DISTINCT NON-RECTANGULAR SHIORI NOVELLA LIBRARY SILHOUETTES (DCSS NECROPOLIS)
  // =========================================================================

  // --- VARIANT 1: TRINE INVERTED-Y 3-READING-BOOTH LIBRARY (49x43) ---
  function buildTrineVariant(rng) {
    const w = 49, h = 43;
    const g = createGrid(w, h, T_VOID);
    const cx = 24;

    // 1. NW Archiver Typewriter Study X (x=4..17, y=4..14)
    fillRect(g, 4, 4, 17, 14, T_BOOTH);
    fillRect(g, 6, 6, 15, 12, T_CARPET);

    // 2. NE Chained Grimoire Wing Y (x=31..44, y=4..14)
    fillRect(g, 31, 4, 44, 14, T_BOOTH);
    fillRect(g, 33, 6, 42, 12, T_CARPET);

    // 3. North Starwater Ink-Starlight Observation Bay (x=19..29, y=5..14)
    fillRect(g, 19, 5, 29, 14, T_STARWATER_D);
    fillRect(g, 20, 13, 28, 14, T_STARWATER_S);

    // 4. Central Monochrome Library Atrium (x=12..36, y=16..27)
    fillRect(g, 12, 16, 36, 27, T_HALL);
    fillRect(g, 21, 17, 27, 26, T_CARPET);
    fillRect(g, 13, 20, 35, 22, T_CARPET);

    // 5. Protruding South Master Grimoire Sanctuary Z (x=16..32, y=29..39)
    fillRect(g, 16, 29, 32, 39, T_BOOTH);
    fillRect(g, 18, 31, 30, 37, T_CARPET);

    // 6. Partition Walls, Leaded Observation Glass & 3 Sealed Doors (X, Y, Z)
    for (let x = 3; x <= 45; x++) g[15][x] = T_WALL;
    for (let y = 4; y <= 15; y++) { g[y][18] = T_WALL; g[y][30] = T_WALL; }
    for (let y = 7; y <= 12; y++) { g[y][18] = T_GLASS; g[y][30] = T_GLASS; }
    for (let x = 12; x <= 17; x++) g[15][x] = T_GLASS;
    g[15][14] = rng() < 0.35 ? T_DOOR_O : T_DOOR_C;
    for (let x = 20; x <= 28; x++) g[15][x] = T_GLASS;
    for (let x = 31; x <= 36; x++) g[15][x] = T_GLASS;
    g[15][34] = rng() < 0.35 ? T_DOOR_O : T_DOOR_C;

    for (let x = 15; x <= 33; x++) g[28][x] = T_WALL;
    for (let x = 19; x <= 29; x++) g[28][x] = T_GLASS;
    g[28][cx] = T_DOOR_C;

    enclosePerimeter(g);

    const arrival = { x: cx - 2, y: 21 };
    const exits = [
      { x: cx + 2, y: 21, kind: 'return', label: '중앙 도서관 열람 홀 귀환 아치 (<)' },
    ];

    const props = [];
    const wallProps = [];
    const floorTraps = [];
    const lights = [];

    // Central Monochrome Library Atrium: Novelites Shrine, Mourning Roses, Twin Woe Trees, Steles, Checkered Benches
    props.push({ name: 'lib_novelite_shrine', tx: cx + 0.5, ty: 18.2, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: (cx + 0.5) * TILE, y: 17.8 * TILE });
    props.push({ name: 'lib_flower_urn', tx: cx - 3.6, ty: 18.0, anchor: 'grounded' });
    props.push({ name: 'lib_flower_urn', tx: cx + 4.6, ty: 18.0, anchor: 'grounded' });
    props.push({ name: 'lib_woe_tree', tx: 17.6, ty: 20.6, anchor: 'grounded' });
    props.push({ name: 'lib_woe_tree', tx: 31.4, ty: 20.6, anchor: 'grounded' });
    lights.push({ kind: 'lavender', x: 17.6 * TILE, y: 19.6 * TILE });
    lights.push({ kind: 'lavender', x: 31.4 * TILE, y: 19.6 * TILE });
    props.push({ name: 'lib_memorial_stele', tx: 14.2, ty: 19.2, anchor: 'grounded' });
    props.push({ name: 'lib_memorial_stele', tx: 34.8, ty: 19.2, anchor: 'grounded' });
    props.push({ name: 'lib_library_bench', tx: 17.6, ty: 25.6, anchor: 'grounded' });
    props.push({ name: 'lib_library_bench', tx: 31.4, ty: 25.6, anchor: 'grounded' });

    // Booth X (NW): Shiori's Typewriter Desk + Chained Bookcase + Yorick Statue + Specimen Cabinet + Book Stack
    props.push({ name: 'lib_typewriter_desk', tx: 10.6, ty: 8.4, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 10.6 * TILE, y: 7.8 * TILE });
    props.push({ name: 'lib_specimen_cabinet', tx: 6.2, ty: 8.0, anchor: 'grounded' });
    props.push({ name: 'lib_yorick_statue', tx: 15.2, ty: 8.2, anchor: 'grounded' });
    props.push({ name: 'lib_gothic_bookcase', tx: 10.4, ty: 12.8, anchor: 'grounded' });
    props.push({ name: 'lib_book_stack_crate', tx: 6.2, ty: 12.8, anchor: 'grounded' });

    // Booth Y (NE): Towering Chained Bookcase + Study Reading Table + Twin Specimen/Yorick + Novelites Shrine
    props.push({ name: 'lib_gothic_bookcase', tx: 38.0, ty: 7.8, anchor: 'grounded' });
    lights.push({ kind: 'lavender', x: 38.0 * TILE, y: 7.4 * TILE });
    props.push({ name: 'lib_specimen_cabinet', tx: 33.2, ty: 8.0, anchor: 'grounded' });
    props.push({ name: 'lib_yorick_statue', tx: 42.6, ty: 8.2, anchor: 'grounded' });
    props.push({ name: 'lib_reading_table', tx: 38.0, ty: 11.8, anchor: 'grounded' });
    props.push({ name: 'lib_book_stack_crate', tx: 33.2, ty: 12.8, anchor: 'grounded' });
    props.push({ name: 'lib_book_stack_crate', tx: 42.6, ty: 12.8, anchor: 'grounded' });

    // Booth Z (South Protruding Master Sanctuary): HERO Shiori Grimoire Altar + Twin Official Shiori Statues!
    props.push({ name: 'lib_shiori_altar', tx: cx + 0.5, ty: 34.4, anchor: 'grounded' });
    lights.push({ kind: 'hero', x: (cx + 0.5) * TILE, y: 33.6 * TILE });
    props.push({ name: 'lib_shiori_statue', tx: 19.6, ty: 34.6, anchor: 'grounded' });
    props.push({ name: 'lib_shiori_brush_statue', tx: 29.4, ty: 34.6, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 19.6 * TILE, y: 33.6 * TILE });
    lights.push({ kind: 'gold', x: 29.4 * TILE, y: 33.6 * TILE });
    props.push({ name: 'lib_specimen_cabinet', tx: 18.0, ty: 38.2, anchor: 'grounded' });
    props.push({ name: 'lib_yorick_statue', tx: 31.0, ty: 38.2, anchor: 'grounded' });

    const prizeCoords = [
      { x: 15, y: 12 }, { x: 38, y: 13 },
      { x: cx - 3, y: 37 }, { x: cx + 3, y: 37 },
    ];
    for (const pc of prizeCoords) {
      props.push({ name: 'lib_chest_grimoire', tx: pc.x + 0.5, ty: pc.y + 0.88, anchor: 'grounded' });
      lights.push({ kind: 'prize', x: (pc.x + 0.5) * TILE, y: (pc.y + 0.5) * TILE });
    }

    const trapCoords = [
      [14, 16], [34, 16], [cx, 27], [cx, 30],
    ];
    for (const [tx, ty] of trapCoords) {
      floorTraps.push({ x: tx, y: ty });
      lights.push({ kind: 'trap', x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE });
    }

    const lamps = [
      [21.4, 25.8], [27.6, 25.8],
      [13.4, 25.6], [35.6, 25.6],
      [5.4, 10.4], [43.6, 10.4],
      [20.6, 31.2], [28.4, 31.2],
    ];
    for (const [lx, ly] of lamps) {
      props.push({ name: 'lib_candelabra', tx: lx, ty: ly, anchor: 'grounded' });
      lights.push({ kind: 'candle', x: lx * TILE, y: (ly - 1.15) * TILE, groundY: ly * TILE });
    }

    wallProps.push({ name: 'lib_wall_holo_emblem', tx: 10, ty: 3 });
    wallProps.push({ name: 'lib_wall_scissors_frame', tx: 7, ty: 3 });
    wallProps.push({ name: 'lib_wall_sconce', tx: 14, ty: 3 });
    wallProps.push({ name: 'lib_wall_holo_emblem', tx: 38, ty: 3 });
    wallProps.push({ name: 'lib_wall_sconce', tx: 34, ty: 3 });
    wallProps.push({ name: 'lib_wall_scissors_frame', tx: 41, ty: 3 });
    wallProps.push({ name: 'lib_wall_sconce', tx: 19, ty: 15 });
    wallProps.push({ name: 'lib_wall_sconce', tx: 29, ty: 15 });
    wallProps.push({ name: 'lib_wall_scissors_frame', tx: 17, ty: 28 });
    wallProps.push({ name: 'lib_wall_scissors_frame', tx: 31, ty: 28 });
    wallProps.push({ name: 'lib_wall_sconce', tx: 18, ty: 28 });
    wallProps.push({ name: 'lib_wall_sconce', tx: 30, ty: 28 });

    return {
      variant: 'trine',
      title: '1. 삼위 봉인 서고 (49×43 · DCSS necropolis_trine 역Y자 3열람실 + 북측 성수 관측만)',
      w, h, grid: g, arrival, exits, props, wallProps, floorTraps, lights,
      prizeTargets: prizeCoords,
      focusHero: { x: cx + 0.5, y: 34.4 },
      focusExhibit: { x: cx + 0.5, y: 27.6 },
    };
  }

  // --- VARIANT 2: WINGS STARWATER READING GALLERY (55x35) ---
  function buildWingsVariant(rng) {
    const w = 55, h = 35;
    const g = createGrid(w, h, T_VOID);
    const cx = 27;

    // 1. North Crowned Master Grimoire Sanctuary Y (x=20..34, y=3..12)
    fillRect(g, 20, 3, 34, 12, T_BOOTH);
    fillRect(g, 22, 5, 32, 10, T_CARPET);

    // 2. West Wing Typewriter Study X (x=3..14, y=12..22)
    fillRect(g, 3, 12, 14, 22, T_BOOTH);
    fillRect(g, 5, 14, 12, 20, T_CARPET);

    // 3. East Wing Chained Bookcase Gallery Z (x=40..51, y=12..22)
    fillRect(g, 40, 12, 51, 22, T_BOOTH);
    fillRect(g, 42, 14, 49, 20, T_CARPET);

    // 4. Central Reading Atrium (x=16..38, y=14..22) + South Protruding Arrival Pier (x=23..31, y=23..31)
    fillRect(g, 16, 14, 38, 22, T_HALL);
    fillRect(g, 23, 23, 31, 31, T_HALL);
    fillRect(g, 25, 15, 29, 30, T_CARPET);
    fillRect(g, 17, 17, 37, 19, T_CARPET);

    // 5. Twin Flanking South Starwater Observation Pools
    fillRect(g, 14, 24, 21, 29, T_STARWATER_D);
    fillRect(g, 15, 24, 21, 25, T_STARWATER_S);
    fillRect(g, 33, 24, 40, 29, T_STARWATER_D);
    fillRect(g, 33, 24, 39, 25, T_STARWATER_S);

    // 6. Sealed Leaded Glass & Library Partitions
    for (let x = 19; x <= 35; x++) g[13][x] = T_WALL;
    for (let x = 22; x <= 32; x++) g[13][x] = T_GLASS;
    g[13][cx] = T_DOOR_C;

    for (let y = 12; y <= 22; y++) g[y][15] = T_WALL;
    for (let y = 14; y <= 20; y++) g[y][15] = T_GLASS;
    g[17][15] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;

    for (let y = 12; y <= 22; y++) g[y][39] = T_WALL;
    for (let y = 14; y <= 20; y++) g[y][39] = T_GLASS;
    g[17][39] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;

    for (let x = 14; x <= 22; x++) g[23][x] = T_WALL;
    for (let x = 16; x <= 21; x++) g[23][x] = T_GLASS;
    for (let x = 32; x <= 40; x++) g[23][x] = T_WALL;
    for (let x = 33; x <= 38; x++) g[23][x] = T_GLASS;
    for (let y = 24; y <= 29; y++) { g[y][22] = T_WALL; g[y][32] = T_WALL; }
    for (let y = 25; y <= 28; y++) { g[y][22] = T_GLASS; g[y][32] = T_GLASS; }

    enclosePerimeter(g);

    const arrival = { x: cx - 1, y: 28 };
    const exits = [
      { x: cx + 1, y: 28, kind: 'return', label: '남측 성수 열람 부두 귀환 아치 (<)' },
    ];

    const props = [];
    const wallProps = [];
    const floorTraps = [];
    const lights = [];

    // North Crowned Master Sanctuary Y: HERO Shiori Grimoire Altar + Twin Official Shiori Statues!
    props.push({ name: 'lib_shiori_altar', tx: cx + 0.5, ty: 8.2, anchor: 'grounded' });
    lights.push({ kind: 'hero', x: (cx + 0.5) * TILE, y: 7.4 * TILE });
    props.push({ name: 'lib_shiori_statue', tx: 22.8, ty: 8.2, anchor: 'grounded' });
    props.push({ name: 'lib_shiori_brush_statue', tx: 32.2, ty: 8.2, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 22.8 * TILE, y: 7.4 * TILE });
    lights.push({ kind: 'gold', x: 32.2 * TILE, y: 7.4 * TILE });
    props.push({ name: 'lib_book_stack_crate', tx: 21.4, ty: 11.4, anchor: 'grounded' });
    props.push({ name: 'lib_book_stack_crate', tx: 33.6, ty: 11.4, anchor: 'grounded' });

    // West Wing Typewriter Study X
    props.push({ name: 'lib_typewriter_desk', tx: 8.8, ty: 15.6, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 8.8 * TILE, y: 15.0 * TILE });
    props.push({ name: 'lib_specimen_cabinet', tx: 4.8, ty: 15.6, anchor: 'grounded' });
    props.push({ name: 'lib_yorick_statue', tx: 10.6, ty: 20.2, anchor: 'grounded' });
    props.push({ name: 'lib_gothic_bookcase', tx: 6.4, ty: 20.8, anchor: 'grounded' });

    // East Wing Chained Bookcase Gallery Z
    props.push({ name: 'lib_gothic_bookcase', tx: 46.0, ty: 15.6, anchor: 'grounded' });
    lights.push({ kind: 'lavender', x: 46.0 * TILE, y: 15.0 * TILE });
    props.push({ name: 'lib_specimen_cabinet', tx: 50.0, ty: 15.6, anchor: 'grounded' });
    props.push({ name: 'lib_reading_table', tx: 45.6, ty: 20.0, anchor: 'grounded' });
    props.push({ name: 'lib_yorick_statue', tx: 49.8, ty: 20.8, anchor: 'grounded' });

    // Central Atrium & South Memorial Pier
    props.push({ name: 'lib_woe_tree', tx: 20.6, ty: 16.4, anchor: 'grounded' });
    props.push({ name: 'lib_woe_tree', tx: 34.4, ty: 16.4, anchor: 'grounded' });
    lights.push({ kind: 'lavender', x: 20.6 * TILE, y: 15.4 * TILE });
    lights.push({ kind: 'lavender', x: 34.4 * TILE, y: 15.4 * TILE });
    props.push({ name: 'lib_memorial_stele', tx: 17.6, ty: 15.4, anchor: 'grounded' });
    props.push({ name: 'lib_memorial_stele', tx: 37.4, ty: 15.4, anchor: 'grounded' });
    props.push({ name: 'lib_library_bench', tx: 20.4, ty: 21.6, anchor: 'grounded' });
    props.push({ name: 'lib_library_bench', tx: 34.6, ty: 21.6, anchor: 'grounded' });
    props.push({ name: 'lib_novelite_shrine', tx: cx + 0.5, ty: 25.0, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: (cx + 0.5) * TILE, y: 24.6 * TILE });
    props.push({ name: 'lib_flower_urn', tx: 24.4, ty: 25.4, anchor: 'grounded' });
    props.push({ name: 'lib_flower_urn', tx: 30.6, ty: 25.4, anchor: 'grounded' });
    props.push({ name: 'lib_memorial_stele', tx: 24.4, ty: 30.2, anchor: 'grounded' });
    props.push({ name: 'lib_memorial_stele', tx: 30.6, ty: 30.2, anchor: 'grounded' });

    const prizeCoords = [
      { x: cx - 3, y: 11 }, { x: cx + 3, y: 11 },
      { x: 13, y: 21 }, { x: 41, y: 21 },
    ];
    for (const pc of prizeCoords) {
      props.push({ name: 'lib_chest_grimoire', tx: pc.x + 0.5, ty: pc.y + 0.88, anchor: 'grounded' });
      lights.push({ kind: 'prize', x: (pc.x + 0.5) * TILE, y: (pc.y + 0.5) * TILE });
    }

    const trapCoords = [
      [cx, 14], [16, 17], [38, 17], [cx, 22],
    ];
    for (const [tx, ty] of trapCoords) {
      floorTraps.push({ x: tx, y: ty });
      lights.push({ kind: 'trap', x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE });
    }

    const lamps = [
      [23.8, 16.4], [31.2, 16.4],
      [24.0, 22.0], [31.0, 22.0],
      [13.4, 14.2], [41.6, 14.2],
      [23.6, 10.6], [31.4, 10.6],
    ];
    for (const [lx, ly] of lamps) {
      props.push({ name: 'lib_candelabra', tx: lx, ty: ly, anchor: 'grounded' });
      lights.push({ kind: 'candle', x: lx * TILE, y: (ly - 1.15) * TILE, groundY: ly * TILE });
    }

    wallProps.push({ name: 'lib_wall_holo_emblem', tx: cx, ty: 2 });
    wallProps.push({ name: 'lib_wall_scissors_frame', tx: cx - 4, ty: 2 });
    wallProps.push({ name: 'lib_wall_scissors_frame', tx: cx + 4, ty: 2 });
    wallProps.push({ name: 'lib_wall_sconce', tx: 21, ty: 13 });
    wallProps.push({ name: 'lib_wall_sconce', tx: 33, ty: 13 });
    wallProps.push({ name: 'lib_wall_holo_emblem', tx: 8, ty: 11 });
    wallProps.push({ name: 'lib_wall_scissors_frame', tx: 12, ty: 11 });
    wallProps.push({ name: 'lib_wall_holo_emblem', tx: 46, ty: 11 });
    wallProps.push({ name: 'lib_wall_scissors_frame', tx: 42, ty: 11 });

    return {
      variant: 'wings',
      title: '2. 쌍익 성수 열람관 (55×35 · DCSS necropolis_wings 날개형 3열람실 + 쌍둥이 성수 관측지)',
      w, h, grid: g, arrival, exits, props, wallProps, floorTraps, lights,
      prizeTargets: prizeCoords,
      focusHero: { x: cx + 0.5, y: 8.0 },
      focusExhibit: { x: cx + 0.5, y: 14.0 },
    };
  }

  // --- VARIANT 3: ARK STARWATER GRAND LIBRARY (53x37) ---
  function buildArkVariant(rng) {
    const w = 53, h = 37;
    const g = createGrid(w, h, T_VOID);
    const cy = 18;

    // 1. West 2-Row Terraced Prow Master Sanctuary X (x=4..15, y=11..25)
    fillRect(g, 4, 15, 15, 21, T_BOOTH);
    fillRect(g, 6, 13, 15, 23, T_BOOTH);
    fillRect(g, 8, 11, 15, 25, T_BOOTH);
    fillRect(g, 8, 15, 13, 21, T_CARPET);

    // 2. Central Memorial Reading Deck (x=17..35, y=9..27)
    fillRect(g, 17, 9, 35, 27, T_HALL);
    fillRect(g, 19, 16, 33, 20, T_CARPET);
    fillRect(g, 24, 11, 28, 25, T_CARPET);

    // 3. North, South & East Stern-Notch Starwater Sea
    fillRect(g, 18, 4, 34, 7, T_STARWATER_D);
    fillRect(g, 19, 7, 33, 7, T_STARWATER_S);
    fillRect(g, 18, 29, 34, 32, T_STARWATER_D);
    fillRect(g, 19, 29, 33, 29, T_STARWATER_S);
    fillRect(g, 37, 17, 46, 19, T_STARWATER_D);
    fillRect(g, 37, 17, 38, 19, T_STARWATER_S);

    // 4. NE Twin Archive Wing Y (x=37..49, y=5..15)
    fillRect(g, 37, 5, 49, 15, T_BOOTH);
    fillRect(g, 39, 7, 47, 13, T_CARPET);

    // 5. SE Twin Archive Wing Z (x=37..49, y=21..31)
    fillRect(g, 37, 21, 49, 31, T_BOOTH);
    fillRect(g, 39, 23, 47, 29, T_CARPET);

    // 6. Sealed Leaded Glass & Library Partitions
    for (let y = 10; y <= 26; y++) g[y][16] = T_WALL;
    for (let y = 14; y <= 22; y++) g[y][16] = T_GLASS;
    g[cy][16] = T_DOOR_C;

    for (let x = 17; x <= 35; x++) { g[8][x] = T_WALL; g[28][x] = T_WALL; }
    for (let x = 20; x <= 32; x++) { g[8][x] = T_GLASS; g[28][x] = T_GLASS; }

    for (let y = 5; y <= 31; y++) g[y][36] = T_WALL;
    for (let y = 10; y <= 14; y++) g[y][36] = T_GLASS;
    g[12][36] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;
    for (let y = 17; y <= 19; y++) g[y][36] = T_GLASS;
    for (let y = 22; y <= 26; y++) g[y][36] = T_GLASS;
    g[24][36] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;

    enclosePerimeter(g);

    const arrival = { x: 25, y: cy };
    const exits = [
      { x: 28, y: cy, kind: 'return', label: '중앙 방주 대도서관 귀환 아치 (<)' },
    ];

    const props = [];
    const wallProps = [];
    const floorTraps = [];
    const lights = [];

    // West Stepped Prow Master Sanctuary X: HERO Shiori Grimoire Altar + Twin Official Shiori Statues!
    props.push({ name: 'lib_shiori_altar', tx: 10.6, ty: 18.4, anchor: 'grounded' });
    lights.push({ kind: 'hero', x: 10.6 * TILE, y: 17.6 * TILE });
    props.push({ name: 'lib_shiori_statue', tx: 10.2, ty: 14.0, anchor: 'grounded' });
    props.push({ name: 'lib_shiori_brush_statue', tx: 10.2, ty: 23.6, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 10.2 * TILE, y: 13.2 * TILE });
    lights.push({ kind: 'gold', x: 10.2 * TILE, y: 22.8 * TILE });
    props.push({ name: 'lib_yorick_statue', tx: 5.8, ty: 19.6, anchor: 'grounded' });

    // Central Memorial Reading Deck
    props.push({ name: 'lib_woe_tree', tx: 21.4, ty: 13.4, anchor: 'grounded' });
    props.push({ name: 'lib_woe_tree', tx: 21.4, ty: 24.4, anchor: 'grounded' });
    lights.push({ kind: 'lavender', x: 21.4 * TILE, y: 12.4 * TILE });
    lights.push({ kind: 'lavender', x: 21.4 * TILE, y: 23.4 * TILE });
    props.push({ name: 'lib_novelite_shrine', tx: 26.5, ty: 11.2, anchor: 'grounded' });
    props.push({ name: 'lib_novelite_shrine', tx: 26.5, ty: 25.8, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 26.5 * TILE, y: 10.8 * TILE });
    lights.push({ kind: 'gold', x: 26.5 * TILE, y: 25.4 * TILE });
    props.push({ name: 'lib_flower_urn', tx: 23.8, ty: 11.2, anchor: 'grounded' });
    props.push({ name: 'lib_flower_urn', tx: 29.2, ty: 11.2, anchor: 'grounded' });
    props.push({ name: 'lib_library_bench', tx: 31.6, ty: 13.6, anchor: 'grounded' });
    props.push({ name: 'lib_library_bench', tx: 31.6, ty: 23.6, anchor: 'grounded' });
    props.push({ name: 'lib_memorial_stele', tx: 32.8, ty: 18.6, anchor: 'grounded' });

    // NE Stern Wing Y: Shiori's Typewriter Desk + Specimen Cabinet + Yorick + Book Stack
    props.push({ name: 'lib_typewriter_desk', tx: 43.4, ty: 9.2, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 43.4 * TILE, y: 8.6 * TILE });
    props.push({ name: 'lib_specimen_cabinet', tx: 39.2, ty: 8.8, anchor: 'grounded' });
    props.push({ name: 'lib_yorick_statue', tx: 47.4, ty: 9.6, anchor: 'grounded' });
    props.push({ name: 'lib_book_stack_crate', tx: 47.6, ty: 14.0, anchor: 'grounded' });

    // SE Stern Wing Z: Chained Bookcase + Study Reading Table + Specimen Cabinet + Book Stack
    props.push({ name: 'lib_gothic_bookcase', tx: 43.4, ty: 24.6, anchor: 'grounded' });
    lights.push({ kind: 'lavender', x: 43.4 * TILE, y: 24.2 * TILE });
    props.push({ name: 'lib_specimen_cabinet', tx: 39.2, ty: 24.8, anchor: 'grounded' });
    props.push({ name: 'lib_reading_table', tx: 43.6, ty: 28.4, anchor: 'grounded' });
    props.push({ name: 'lib_book_stack_crate', tx: 47.8, ty: 24.8, anchor: 'grounded' });

    const prizeCoords = [
      { x: 14, y: 12 }, { x: 14, y: 24 },
      { x: 42, y: 13 }, { x: 47, y: 29 },
    ];
    for (const pc of prizeCoords) {
      props.push({ name: 'lib_chest_grimoire', tx: pc.x + 0.5, ty: pc.y + 0.88, anchor: 'grounded' });
      lights.push({ kind: 'prize', x: (pc.x + 0.5) * TILE, y: (pc.y + 0.5) * TILE });
    }

    const trapCoords = [
      [17, cy], [35, 12], [35, 24], [15, cy],
    ];
    for (const [tx, ty] of trapCoords) {
      floorTraps.push({ x: tx, y: ty });
      lights.push({ kind: 'trap', x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE });
    }

    const lamps = [
      [18.8, 15.2], [18.8, 22.0],
      [34.0, 15.4], [34.0, 21.8],
      [13.4, 15.4], [13.4, 21.6],
      [38.8, 14.0], [38.8, 29.8],
    ];
    for (const [lx, ly] of lamps) {
      props.push({ name: 'lib_candelabra', tx: lx, ty: ly, anchor: 'grounded' });
      lights.push({ kind: 'candle', x: lx * TILE, y: (ly - 1.15) * TILE, groundY: ly * TILE });
    }

    wallProps.push({ name: 'lib_wall_holo_emblem', tx: 11, ty: 10 });
    wallProps.push({ name: 'lib_wall_sconce', tx: 19, ty: 8 });
    wallProps.push({ name: 'lib_wall_sconce', tx: 33, ty: 8 });
    wallProps.push({ name: 'lib_wall_holo_emblem', tx: 43, ty: 4 });
    wallProps.push({ name: 'lib_wall_scissors_frame', tx: 40, ty: 4 });
    wallProps.push({ name: 'lib_wall_sconce', tx: 46, ty: 4 });
    wallProps.push({ name: 'lib_wall_holo_emblem', tx: 43, ty: 20 });
    wallProps.push({ name: 'lib_wall_sconce', tx: 40, ty: 20 });
    wallProps.push({ name: 'lib_wall_scissors_frame', tx: 46, ty: 20 });

    return {
      variant: 'ark',
      title: '3. 성수(星水) 방주 대도서관 (53×37 · DCSS necropolis_ark 비대칭 방주 3열람실 + 성수 수로)',
      w, h, grid: g, arrival, exits, props, wallProps, floorTraps, lights,
      prizeTargets: prizeCoords,
      focusHero: { x: 11.4, y: 18.4 },
      focusExhibit: { x: 35.5, y: 18.4 },
    };
  }

  function buildMap(variant, seed) {
    const rng = makeRng(`${variant}::${seed}`);
    let m;
    if (variant === 'wings') m = buildWingsVariant(rng);
    else if (variant === 'ark') m = buildArkVariant(rng);
    else m = buildTrineVariant(rng);

    const targets = [...m.exits, ...m.prizeTargets];
    m.audit = auditConnectivity(m.grid, m.arrival, targets);
    m.seed = seed;
    return m;
  }

  // =========================================================================
  // 16-bit Pixel-Art + HoloWater Starwater + PixelCore 2D Gothic Candle Renderer
  // =========================================================================
  function drawCodeFallbackProp(ctx, name, cx, bottomY) {
    ctx.fillStyle = '#2d2444';
    ctx.fillRect(Math.round(cx - 12), Math.round(bottomY - 22), 24, 20);
    ctx.strokeStyle = '#ebb548';
    ctx.strokeRect(Math.round(cx - 11.5), Math.round(bottomY - 21.5), 23, 19);
  }

  function drawGroundedShadow(ctx, cx, bottomY, rw) {
    const hw = Math.max(8, Math.round(rw * 0.44));
    ctx.fillStyle = 'rgba(8, 6, 14, 0.50)';
    ctx.fillRect(Math.round(cx - hw), Math.round(bottomY - 3), hw * 2, 4);
    ctx.fillStyle = 'rgba(8, 6, 14, 0.24)';
    ctx.fillRect(Math.round(cx - hw - 2), Math.round(bottomY - 1), (hw + 2) * 2, 3);
  }

  function drawDoorTile(ctx, baseCanvas, tx, ty, isOpen, isVert) {
    const px = tx * TILE, py = ty * TILE;
    const key = isOpen ? 'door_archive_open' : 'door_archive_closed';
    const img = window.getNecroForge ? window.getNecroForge(key) : null;
    const vwall = window.getNecroForge ? window.getNecroForge(`wall_vert_${(tx + ty) % 3}`) : null;

    if (img && typeof HoloPortalDoorFit !== 'undefined') {
      HoloPortalDoorFit.drawFittedDoor(ctx, baseCanvas, tx, ty, img, { isVert, isOpen, vimg: vwall });
      return;
    }
    if (isVert && vwall) {
      ctx.drawImage(vwall, 0, 0, 2, TILE, px, py, 2, TILE);
      ctx.drawImage(vwall, 30, 0, 2, TILE, px + 30, py, 2, TILE);
    }
    if (img) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, px + Math.round((TILE - img.naturalWidth) / 2), py + (TILE - img.naturalHeight));
    } else {
      ctx.fillStyle = isOpen ? '#1c1828' : '#3a304d';
      ctx.fillRect(px + 2, py + 1, 28, 30);
      ctx.fillStyle = '#ebb548';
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
    const useForge = window.NECRO_FORGE_ENABLED !== false;

    // 1. Deep ink-obsidian gothic void
    ctx.fillStyle = '#09080f';
    ctx.fillRect(0, 0, c.width, c.height);

    // 2. Monochrome Gothic Marble, Mahogany Parquet, Twilight Carpet & DCSS Starwater
    const kindAt = (tx, ty) => {
      if (tx < 0 || ty < 0 || tx >= w || ty >= h) return 'solid';
      const v = grid[ty][tx];
      if (v === T_STARWATER_D) return 'deep';
      if (v === T_STARWATER_S) return 'shallow';
      if (isSolid(v)) return 'solid';
      return 'land';
    };

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = grid[y][x];
        if (t === T_VOID || t === T_WALL || t === T_GLASS) continue;
        const px = x * TILE, py = y * TILE;
        if (t === T_STARWATER_D || t === T_STARWATER_S) {
          if (typeof HoloWater !== 'undefined') {
            const nb = {
              n: kindAt(x, y - 1), s: kindAt(x, y + 1),
              w: kindAt(x - 1, y), e: kindAt(x + 1, y),
              nw: kindAt(x - 1, y - 1), ne: kindAt(x + 1, y - 1),
              sw: kindAt(x - 1, y + 1), se: kindAt(x + 1, y + 1),
            };
            HoloWater.drawTile(ctx, t === T_STARWATER_D ? 'deep' : 'shallow', x, y, nb, px, py, { theme: 'starwater' });
          } else {
            ctx.fillStyle = t === T_STARWATER_D ? '#0b0e24' : '#212854';
            ctx.fillRect(px, py, TILE, TILE);
          }
        } else if (t === T_HALL) {
          // Subtle Shiori monochrome checkered marble floor!
          const arr = ((x + y) & 1) ? floors.marbleLight : floors.marbleDark;
          ctx.drawImage(arr[hash2(x, y, 23) % arr.length], px, py);
        } else if (t === T_BOOTH || isDoor(t)) {
          ctx.drawImage(floors.booth32[hash2(x, y, 31) % floors.booth32.length], px, py);
        } else if (t === T_CARPET) {
          ctx.drawImage(floors.carpet32[hash2(x, y, 47) % floors.carpet32.length], px, py);
          // Parchment-ivory + antique-gold Shiori gothic library runner trim
          const gold = '#ebb548';
          const ivory = '#e5e1ee';
          if (y > 0 && grid[y - 1][x] !== T_CARPET && !isSolid(grid[y - 1][x])) {
            ctx.fillStyle = gold; ctx.fillRect(px, py + 1, TILE, 1);
            ctx.fillStyle = ivory; ctx.fillRect(px, py + 2, TILE, 1);
          }
          if (y + 1 < h && grid[y + 1][x] !== T_CARPET && !isSolid(grid[y + 1][x])) {
            ctx.fillStyle = ivory; ctx.fillRect(px, py + TILE - 3, TILE, 1);
            ctx.fillStyle = gold; ctx.fillRect(px, py + TILE - 2, TILE, 1);
          }
          if (x > 0 && grid[y][x - 1] !== T_CARPET && !isSolid(grid[y][x - 1])) {
            ctx.fillStyle = gold; ctx.fillRect(px + 1, py, 1, TILE);
            ctx.fillStyle = ivory; ctx.fillRect(px + 2, py, 1, TILE);
          }
          if (x + 1 < w && grid[y][x + 1] !== T_CARPET && !isSolid(grid[y][x + 1])) {
            ctx.fillStyle = ivory; ctx.fillRect(px + TILE - 3, py, 1, TILE);
            ctx.fillStyle = gold; ctx.fillRect(px + TILE - 2, py, 1, TILE);
          }
        }
      }
    }

    // 3. Floor AO shadows cast south & east from solid walls
    for (let y = 1; y < h; y++) {
      for (let x = 1; x < w; x++) {
        if (isSolid(grid[y][x])) continue;
        const px = x * TILE, py = y * TILE;
        if (isSolid(grid[y - 1][x])) {
          ctx.fillStyle = 'rgba(6, 5, 12, 0.40)';
          ctx.fillRect(px, py, TILE, 5);
          ctx.fillStyle = 'rgba(6, 5, 12, 0.18)';
          ctx.fillRect(px, py + 5, TILE, 3);
        }
        if (isSolid(grid[y][x - 1])) {
          ctx.fillStyle = 'rgba(6, 5, 12, 0.24)';
          ctx.fillRect(px, py, 4, TILE);
        }
      }
    }

    // 4. Flat walkable Ink-Eye Seal Trap Plates
    for (const tr of map.floorTraps) {
      const px = tr.x * TILE, py = tr.y * TILE;
      const img = useForge && window.getNecroForge('lib_ink_trap');
      if (img) {
        ctx.drawImage(img, px + Math.round((TILE - img.naturalWidth) / 2), py + Math.round((TILE - img.naturalHeight) / 2));
      } else {
        ctx.fillStyle = '#252136';
        ctx.fillRect(px + 6, py + 6, 20, 20);
        ctx.fillStyle = '#ebb548';
        ctx.fillRect(px + 13, py + 13, 6, 6);
      }
    }

    // 5. Seamless 6.3 Gothic Library Bookshelf Walls & Leaded Viewing Glass (0px flush 26px + unified 6px coping!)
    const drawRotatedHorizCap = (img, px, py) => {
      ctx.save();
      ctx.translate(px + TILE / 2, py + TILE / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.drawImage(img, -TILE / 2, -TILE / 2);
      ctx.restore();
    };
    const isWallLike = (tx, ty) => tx >= 0 && ty >= 0 && tx < w && ty < h && (grid[ty][tx] === T_WALL || grid[ty][tx] === T_GLASS);
    const isBarrier = (tx, ty) => tx >= 0 && ty >= 0 && tx < w && ty < h && (grid[ty][tx] === T_WALL || grid[ty][tx] === T_GLASS || isDoor(grid[ty][tx]));
    const isVertDoorAt = (tx, ty) => (
      tx >= 0 && ty >= 0 && tx < w && ty < h && isDoor(grid[ty][tx]) &&
      isBarrier(tx, ty - 1) && isBarrier(tx, ty + 1) && !isBarrier(tx - 1, ty) && !isBarrier(tx + 1, ty)
    );

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = grid[y][x];
        if (t !== T_WALL && t !== T_GLASS) continue;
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
        const verticalGlass = (t === T_GLASS) && (upBar || downBar) && !leftBar && !rightBar;
        const showFace = southOpen && !verticalGlass && !southIsVertDoor;
        const horizRun = (leftWall || rightWall) && !(upWall && downWall);
        const horizParapet = !showFace && !verticalGlass && !southIsVertDoor && (northOpen || horizRun) && !(westOpen || eastOpen);
        const vidx = hash2(x, y, 613) % 3;

        if (showFace) {
          // Exact unified 6px Obsidian-Ivory-Gold library roof coping (0px flush between bookshelf wall & leaded glass!)
          ctx.fillStyle = '#181524';
          ctx.fillRect(px, py, TILE, WALL_TOP);
          ctx.fillStyle = '#d8d5e4';
          ctx.fillRect(px, py + 1, TILE, 2);
          ctx.fillStyle = '#d6a442';
          ctx.fillRect(px, py + 3, TILE, 1);
          ctx.fillStyle = '#0e0c16';
          ctx.fillRect(px, py, TILE, 1);

          if (t === T_GLASS) {
            const gf = useForge && window.getNecroForge(`wall_glass_face_${vidx}`);
            if (gf) ctx.drawImage(gf, px, py + WALL_TOP);
            else { ctx.fillStyle = '#2d2648'; ctx.fillRect(px, py + WALL_TOP, TILE, WALL_H); }
          } else {
            const wf = useForge && window.getNecroForge(`wall_archive_${vidx}`);
            if (wf) ctx.drawImage(wf, px, py + WALL_TOP);
            else { ctx.fillStyle = '#332b42'; ctx.fillRect(px, py + WALL_TOP, TILE, WALL_H); }
          }
        } else {
          if (t === T_GLASS) {
            const gv = useForge && window.getNecroForge(`wall_glass_vert_${vidx}`);
            if (gv) {
              if (horizParapet) drawRotatedHorizCap(gv, px, py);
              else ctx.drawImage(gv, px, py);
            } else { ctx.fillStyle = '#27203f'; ctx.fillRect(px, py, TILE, TILE); }
          } else {
            const wv = useForge && window.getNecroForge(`wall_vert_${vidx}`);
            const isThickMass = ((leftWall || rightWall) && (upWall || downWall || southIsVertDoor)) || southIsVertDoor;
            if (wv && !isThickMass) {
              if (horizParapet) drawRotatedHorizCap(wv, px, py);
              else ctx.drawImage(wv, px, py);
            } else {
              // Connected monolithic obsidian gothic library roof cap (pure 1:1 blits, ivory+gold coping ONLY on exposed edges!)
              if (wv) {
                ctx.drawImage(wv, 5, 0, 22, TILE, px, py, 22, TILE);
                ctx.drawImage(wv, 5, 0, 10, TILE, px + 22, py, 10, TILE);
              } else {
                ctx.fillStyle = '#181524';
                ctx.fillRect(px, py, TILE, TILE);
              }
              const ivory = '#d8d5e4';
              const gold = '#d6a442';
              const dark = '#0e0c16';
              if (!upWall) {
                ctx.fillStyle = dark; ctx.fillRect(px, py, TILE, 1);
                ctx.fillStyle = ivory; ctx.fillRect(px, py + 1, TILE, 2);
                ctx.fillStyle = gold; ctx.fillRect(px, py + 3, TILE, 1);
              }
              if (!downWall && !southIsVertDoor) {
                ctx.fillStyle = gold; ctx.fillRect(px, py + TILE - 4, TILE, 1);
                ctx.fillStyle = ivory; ctx.fillRect(px, py + TILE - 3, TILE, 2);
                ctx.fillStyle = dark; ctx.fillRect(px, py + TILE - 1, TILE, 1);
              }
              if (!leftWall) {
                ctx.fillStyle = dark; ctx.fillRect(px, py, 1, TILE);
                ctx.fillStyle = ivory; ctx.fillRect(px + 1, py, 2, TILE);
                ctx.fillStyle = gold; ctx.fillRect(px + 3, py, 1, TILE);
              }
              if (!rightWall) {
                ctx.fillStyle = gold; ctx.fillRect(px + TILE - 4, py, 1, TILE);
                ctx.fillStyle = ivory; ctx.fillRect(px + TILE - 3, py, 2, TILE);
                ctx.fillStyle = dark; ctx.fillRect(px + TILE - 1, py, 1, TILE);
              }
            }
          }
        }
      }
    }

    // 6. Wall-mounted Gothic Scissors Plaques, Hololive ▶ Library Crests & Twin-Candle Sconces
    for (const wp of map.wallProps) {
      if (wp.tx < 0 || wp.ty < 0 || wp.tx >= w || wp.ty >= h) continue;
      if (grid[wp.ty][wp.tx] !== T_WALL) continue;
      if (wp.ty + 1 >= h || isSolid(grid[wp.ty + 1][wp.tx])) continue;
      const px = wp.tx * TILE;
      const py = wp.ty * TILE + WALL_TOP;
      const img = useForge && window.getNecroForge(wp.name);
      if (img) {
        ctx.drawImage(img, px + Math.round((TILE - img.naturalWidth) / 2), py + Math.round((WALL_H - img.naturalHeight) / 2));
      }
      if (wp.name === 'lib_wall_sconce') {
        map.lights.push({ kind: 'sconce', x: px + 16, y: py + 8 });
      }
    }

    // 7. D-1 Golden-Eye Gothic Library Double Doors
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = grid[y][x];
        if (!isDoor(t)) continue;
        const isOpen = doorsForcedOpen !== null ? doorsForcedOpen : (t === T_DOOR_O);
        const isVert = isVertDoorAt(x, y);
        drawDoorTile(ctx, c, x, y, isOpen, isVert);
      }
    }

    // 8. Portal Exit ONLY (`exit_necropolis_holo` <) — ZERO duplicate entry portal inside!
    for (const ex of map.exits) {
      const px = ex.x * TILE, py = ex.y * TILE;
      const img = useForge && window.getNecroForge('exit_necropolis_holo');
      if (img) ctx.drawImage(img, px + Math.round((TILE - img.naturalWidth) / 2), py + Math.round((TILE - img.naturalHeight) / 2));
      else { ctx.fillStyle = '#ebb548'; ctx.fillRect(px + 4, py + 4, 24, 24); }
    }

    // 9. Depth-sorted Shiori Novella Gothic Library Props
    const sortedProps = [...map.props].sort((a, b) => a.ty - b.ty);
    for (const p of sortedProps) {
      const cx = Math.round(p.tx * TILE);
      const by = Math.round(p.ty * TILE);
      const img = useForge && window.getNecroForge(p.name);
      drawGroundedShadow(ctx, cx, by, img ? img.naturalWidth : 28);
      if (img) ctx.drawImage(img, Math.round(cx - img.naturalWidth / 2), Math.round(by - img.naturalHeight));
      else drawCodeFallbackProp(ctx, p.name, cx, by);
    }

    // 10. PixelCore 2D Computed Gothic Candlelight + Twilight Starwater Illumination
    if (typeof HoloPixelLight !== 'undefined') {
      const tileMask = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const t = grid[y][x];
          if (t === T_VOID) tileMask[y * w + x] = 0;
          else if (t === T_WALL || t === T_GLASS) tileMask[y * w + x] = 1;
          else tileMask[y * w + x] = 2;
        }
      }

      const points = [];
      const spots = [];

      for (const ex of map.exits) {
        points.push({ x: (ex.x + 0.5) * TILE, y: (ex.y + 0.5) * TILE, rx: 96, ry: 78, color: [255, 236, 178], intensity: 0.94, soft: true });
      }

      const seen = new Set();
      for (const l of map.lights) {
        const lk = `${l.kind}:${Math.round(l.x)},${Math.round(l.y)}`;
        if (seen.has(lk)) continue;
        seen.add(lk);
        if (l.kind === 'candle') {
          points.push({ x: l.x, y: l.groundY || (l.y + 34), rx: 122, ry: 98, color: [255, 210, 122], intensity: 0.88, soft: true });
        } else if (l.kind === 'hero') {
          spots.push({
            sx: l.x, sy: l.y - 70, tx: l.x, ty: l.y + 24,
            rNear: 12, rFar: 64, color: [255, 224, 146], intensity: 0.90,
            coreWidth: 0.36, coreIntensity: 0.40, coreColor: [255, 250, 234],
          });
          points.push({ x: l.x, y: l.y + 6, rx: 128, ry: 100, color: [188, 158, 246], intensity: 0.68, soft: true });
        } else if (l.kind === 'gold') {
          points.push({ x: l.x, y: l.y + 8, rx: 98, ry: 80, color: [252, 214, 132], intensity: 0.72, soft: true });
        } else if (l.kind === 'lavender') {
          points.push({ x: l.x, y: l.y + 8, rx: 104, ry: 84, color: [194, 168, 252], intensity: 0.72, soft: true });
        } else if (l.kind === 'prize') {
          points.push({ x: l.x, y: l.y, rx: 60, ry: 48, color: [252, 212, 118], intensity: 0.66, soft: true });
        } else if (l.kind === 'trap') {
          points.push({ x: l.x, y: l.y, rx: 46, ry: 38, color: [224, 154, 255], intensity: 0.56, soft: true });
        } else if (l.kind === 'sconce') {
          points.push({ x: l.x, y: l.y + 18, rx: 88, ry: 70, color: [255, 206, 118], intensity: 0.78, soft: true });
        }
      }

      HoloPixelLight.applyComputedLightMap(ctx, {
        bounds: { x: 0, y: 0, w: c.width, h: c.height },
        ambient: [0.56, 0.54, 0.68],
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

      for (const l of map.lights) {
        if (l.kind === 'candle') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 20, 16, ['rgba(255,232,162,0.44)', 'rgba(246,162,68,0.18)'], { blend: 'lighter' });
        } else if (l.kind === 'sconce') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 16, 14, ['rgba(255,226,150,0.40)', 'rgba(244,154,60,0.16)'], { blend: 'lighter' });
        } else if (l.kind === 'trap') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 13, 10, ['rgba(244,202,102,0.32)', 'rgba(176,112,244,0.14)'], { blend: 'lighter' });
        }
      }
      for (const ex of map.exits) {
        HoloPixelLight.drawGlow(ctx, (ex.x + 0.5) * TILE, (ex.y + 0.5) * TILE, 22, 18, ['rgba(255,244,196,0.34)', 'rgba(182,158,244,0.14)'], { blend: 'lighter' });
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

  let currentVariant = params.get('variant') || 'trine';
  if (!['trine', 'wings', 'ark'].includes(currentVariant)) currentVariant = 'trine';
  let currentSeed = params.get('seed') || seedInput.value || 'shiori-lib-01';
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

    const loadedCount = Object.keys(window.NECRO_FORGE_LOADED_MAP || {}).length;
    const totalCount = (window.NECRO_FORGE_NAMES || []).length;
    const a = currentMap.audit;
    const doorState = doorsForcedOpen === null ? '시드 기본' : (doorsForcedOpen ? '전부 열림' : '전부 닫힘');
    statusEl.textContent =
      `${currentMap.title} · 시드 "${currentMap.seed}" · ` +
      `스프라이트 ${loadedCount}/${totalCount} · BFS ${a.allReached ? 'OK' : 'FAIL'} (${a.reachableCount}칸 · 문밀착 ${a.unsealedDoors.length === 0 ? 'OK' : 'FAIL'} [${a.doorCount}개]) · ` +
      `서고문: ${doorState} · 보기: ${viewMode === 'overview' ? '전체 1×' : '확대 2×'}`;

    window.PORTAL_NECRO_STATE = {
      ready: true,
      variant: currentVariant,
      seed: currentSeed,
      width: currentMap.w,
      height: currentMap.h,
      loadedCount,
      totalCount,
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
    currentSeed = seedInput.value.trim() || 'shiori-lib-01';
    rebuild();
  });
  document.getElementById('random').addEventListener('click', () => {
    currentSeed = `shiori-${Math.random().toString(36).slice(2, 8)}`;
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

  window.verifyNecroBatch = function (seeds) {
    const variants = ['trine', 'wings', 'ark'];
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

  (window.loadNecroForgeSprites ? window.loadNecroForgeSprites() : Promise.resolve()).then(() => {
    rebuild();
  });
})();
