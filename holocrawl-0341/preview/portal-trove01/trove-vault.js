(() => {
  'use strict';

  const TILE = 32;
  const WALL_H = 26;
  const WALL_TOP = TILE - WALL_H; // 6px unified YAGOO Bank-Vault Titanium & Champagne-Gold roof coping

  // Tile constants
  const T_VOID = 0;
  const T_WALL = 1;
  const T_GLASS = 2;   // DCSS trove.des bulletproof armored observation glass (blocks movement, passes LOS!)
  const T_MARBLE = 3;  // Polished Swiss-bank dark slate & warm cream-veined marble gallery floor
  const T_VAULT = 4;   // Armored brushed-titanium & brass-inlaid inner vault chamber floor
  const T_CARPET = 5;  // Cover Corp executive deep-navy carpet piped with champagne gold & sky-cyan
  const T_WATER_D = 6; // HoloWater moat deep architectural reflecting pool
  const T_WATER_S = 7; // HoloWater moat shallow luxury museum water feature
  const T_DOOR_C = 8;
  const T_DOOR_O = 9;

  function isSolid(t) {
    return t === T_VOID || t === T_WALL || t === T_GLASS;
  }
  function isDoor(t) {
    return t === T_DOOR_C || t === T_DOOR_O;
  }
  function isWalkable(t) {
    return t === T_MARBLE || t === T_VAULT || t === T_CARPET || t === T_DOOR_C || t === T_DOOR_O;
  }

  function hashStr(s) {
    let h = 2166136261 >>> 0;
    const str = String(s || 'yagoo-dream-01');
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
  // 16-bit YAGOO Swiss Bank Vault & Executive Archive Floor Caches
  // =========================================================================
  const floorCache = {};

  function buildFloorSets() {
    if (floorCache.ready) return floorCache;
    floorCache.marbleDark = [];
    floorCache.marbleLight = [];
    floorCache.vault32 = [];
    floorCache.carpet32 = [];

    // Polished bank-hall dark obsidian-slate & subtle warm champagne-veined marble checkerboard
    const darkBases = [
      ['#202636', '#293145', '#171c29', '#45516e'],
      ['#1e2433', '#272f42', '#151a26', '#424e6b'],
      ['#222839', '#2b3348', '#191e2c', '#485472'],
      ['#1f2535', '#283043', '#161b28', '#43506c'],
    ];
    const lightBases = [
      ['#2d354a', '#374159', '#232a3b', '#637191'],
      ['#2b3347', '#353e56', '#212838', '#5f6d8c'],
      ['#2f384e', '#3a445e', '#252c3e', '#677596'],
      ['#2c3449', '#364058', '#22293a', '#616f8f'],
    ];
    const makeMarble = (bases, salt, outArr) => {
      for (let v = 0; v < 8; v++) {
        const c = document.createElement('canvas');
        c.width = TILE; c.height = TILE;
        const g = c.getContext('2d');
        const pal = bases[v % 4];
        g.fillStyle = pal[0];
        g.fillRect(0, 0, TILE, TILE);
        for (let i = 0; i < 10; i++) {
          const h = hash2(i, v, salt);
          g.fillStyle = (i & 1) ? pal[1] : pal[2];
          g.fillRect(2 + (h % 24), 2 + ((h >>> 6) % 24), 4 + ((h >>> 12) % 6), 2 + ((h >>> 16) % 4));
        }
        // Subtle champagne-gold marble veining glint
        const gh = hash2(v, 31, salt);
        g.fillStyle = '#998762';
        g.fillRect(4 + (gh % 18), 5 + ((gh >>> 5) % 18), 3, 1);
        g.fillRect(6 + (gh % 18), 6 + ((gh >>> 5) % 18), 2, 1);

        g.fillStyle = pal[3];
        g.fillRect(1, 1, TILE - 2, 1);
        g.fillRect(1, 1, 1, TILE - 2);
        g.fillStyle = '#121621';
        g.fillRect(0, TILE - 1, TILE, 1);
        g.fillRect(TILE - 1, 0, 1, TILE);
        outArr.push(c);
      }
    };
    makeMarble(darkBases, 149, floorCache.marbleDark);
    makeMarble(lightBases, 277, floorCache.marbleLight);

    // Armored warm-bronze & brushed-steel museum vault parquet slabs
    const vaultBases = [
      ['#36343d', '#43404b', '#292730', '#786e5a'],
      ['#34323b', '#403e48', '#27252d', '#736a56'],
      ['#393740', '#46434e', '#2c2a33', '#7d735e'],
      ['#35333c', '#413f49', '#28262e', '#756c58'],
    ];
    for (let v = 0; v < 8; v++) {
      const c = document.createElement('canvas');
      c.width = TILE; c.height = TILE;
      const g = c.getContext('2d');
      const pal = vaultBases[v % 4];
      g.fillStyle = pal[0];
      g.fillRect(0, 0, TILE, TILE);
      // Geometric Art-Deco museum tile border inset
      g.fillStyle = pal[1];
      g.fillRect(2, 2, TILE - 4, TILE - 4);
      g.fillStyle = pal[0];
      g.fillRect(5, 5, TILE - 10, TILE - 10);
      // Tiny subtle brass corner rivets
      g.fillStyle = pal[3];
      g.fillRect(3, 3, 1, 1);
      g.fillRect(TILE - 5, 3, 1, 1);
      g.fillRect(3, TILE - 5, 1, 1);
      g.fillRect(TILE - 5, TILE - 5, 1, 1);
      g.fillStyle = pal[2];
      g.fillRect(0, TILE - 1, TILE, 1);
      g.fillRect(TILE - 1, 0, 1, TILE);
      floorCache.vault32.push(c);
    }

    // Cover Corp executive royal-navy velvet carpet with subtle diamond-gold weave
    const carpetBases = [
      ['#1b2f59', '#233c70', '#142447', '#4a6ba8'],
      ['#192c54', '#21396b', '#122142', '#4666a1'],
      ['#1d325e', '#264075', '#16274c', '#4e70b0'],
      ['#1a2e57', '#223a6d', '#132245', '#4868a5'],
    ];
    for (let v = 0; v < 8; v++) {
      const c = document.createElement('canvas');
      c.width = TILE; c.height = TILE;
      const g = c.getContext('2d');
      const pal = carpetBases[v % 4];
      g.fillStyle = pal[0];
      g.fillRect(0, 0, TILE, TILE);
      for (let i = 0; i < 12; i++) {
        const h = hash2(i, v, 761);
        g.fillStyle = (i & 1) ? pal[1] : pal[2];
        g.fillRect(2 + (h % 26), 2 + ((h >>> 6) % 26), 3 + ((h >>> 12) % 4), 2 + ((h >>> 16) % 3));
      }
      // Subtle Art-Deco gold-and-cyan diamond thread pinpoints
      g.fillStyle = '#c49d45';
      g.fillRect(15, 7, 2, 1);
      g.fillRect(15, 23, 2, 1);
      g.fillRect(7, 15, 1, 2);
      g.fillRect(23, 15, 1, 2);
      g.fillStyle = '#0e1933';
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

  // Build an enclosed DCSS Treasure Trove bulletproof security glass chamber
  function buildGlassVault(g, x0, y0, x1, y1) {
    for (let x = x0; x <= x1; x++) { g[y0][x] = T_GLASS; g[y1][x] = T_GLASS; }
    for (let y = y0; y <= y1; y++) { g[y][x0] = T_GLASS; g[y][x1] = T_GLASS; }
    g[y0][x0] = T_WALL; g[y0][x1] = T_WALL;
    g[y1][x0] = T_WALL; g[y1][x1] = T_WALL;
    fillRect(g, x0 + 1, y0 + 1, x1 - 1, y1 - 1, T_VAULT);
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
  // 3 COMPACT AUTHENTIC DCSS TREASURE TROVE SILHOUETTES (trove.des 1:1 scale)
  // =========================================================================

  // --- VARIANT 1: COMPACT GOLDEN DOUBLE-WING VAULT (33x23 · DCSS erebora 31x20 & justicar 29x15) ---
  function buildWingsVariant(rng) {
    const w = 33, h = 23;
    const g = createGrid(w, h, T_VOID);
    const cx = 16, cy = 11;

    // 1. West Protruding Entry Airlock (terraced prow)
    fillRect(g, 2, 9, 3, 13, T_MARBLE);
    fillRect(g, 4, 8, 6, 14, T_MARBLE);

    // 2. Compact Central Marble Rotunda (x=8..23, y=7..15)
    fillRect(g, 8, 7, 23, 15, T_MARBLE);

    // 3. Compact North Offense & Trophy Wing (x=9..23, y=2..6, terraced top)
    fillRect(g, 11, 2, 21, 2, T_VAULT);
    fillRect(g, 9, 3, 23, 6, T_VAULT);

    // 4. Compact South Defense & Archive Wing (x=9..23, y=16..20, terraced bottom)
    fillRect(g, 9, 16, 23, 19, T_VAULT);
    fillRect(g, 11, 20, 21, 20, T_VAULT);

    // 5. East Protruding Bullion Sanctum Alcove (x=25..30, y=7..15, terraced nose)
    fillRect(g, 25, 7, 28, 15, T_VAULT);
    fillRect(g, 29, 9, 30, 13, T_VAULT);

    // 6. Bulletproof Security Glass Partitions & Sealed Armored Vault Doors (BOTH H & V!)
    // West Airlock Partition (x=7, y=8..14)
    for (let y = 8; y <= 14; y++) g[y][7] = T_GLASS;
    g[8][7] = T_WALL; g[14][7] = T_WALL;
    g[cy][7] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C; // V-door

    // North Wing Partition (y=7, x=9..23)
    for (let x = 9; x <= 23; x++) g[7][x] = T_GLASS;
    g[7][9] = T_WALL; g[7][13] = T_WALL; g[7][19] = T_WALL; g[7][23] = T_WALL;
    g[7][cx] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C; // H-door

    // South Wing Partition (y=15, x=9..23)
    for (let x = 9; x <= 23; x++) g[15][x] = T_GLASS;
    g[15][9] = T_WALL; g[15][13] = T_WALL; g[15][19] = T_WALL; g[15][23] = T_WALL;
    g[15][cx] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C; // H-door

    // East Bullion Sanctum Partition (x=24, y=7..15)
    for (let y = 7; y <= 15; y++) g[y][24] = T_GLASS;
    g[7][24] = T_WALL; g[15][24] = T_WALL;
    g[cy][24] = T_DOOR_C; // Hero V-door

    // 7. Continuous Executive Navy & Gold Cross Carpet
    fillRect(g, 4, 10, 29, 12, T_CARPET);
    fillRect(g, 15, 3, 17, 19, T_CARPET);
    fillRect(g, 13, 9, 19, 13, T_CARPET);
    // Restore glass/doors along carpet intersection
    g[cy][7] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C;
    g[cy][24] = T_DOOR_C;
    g[7][cx] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C;
    g[15][cx] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C;
    g[10][7] = T_GLASS; g[12][7] = T_GLASS;
    g[10][24] = T_GLASS; g[12][24] = T_GLASS;
    g[7][15] = T_GLASS; g[7][17] = T_GLASS;
    g[15][15] = T_GLASS; g[15][17] = T_GLASS;

    enclosePerimeter(g);

    const arrival = { x: 5, y: cy };
    const exits = [
      { x: 3, y: cy, label: 'early' },
      { x: 29, y: cy, label: 'vault' },
    ];
    const props = [];
    const wallProps = [];
    const floorPads = [];
    const lights = [];
    const lootTargets = [];

    // West Airlock Checkpoint
    props.push({ name: 'trv_toll_pedestal', tx: 5.5, ty: 9.8, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 5.5 * TILE, y: 9.0 * TILE });
    props.push({ name: 'trv_yagoo_bust_pedestal', tx: 5.5, ty: 14.0, anchor: 'grounded' });

    // Compact Central Rotunda: Hero Master Safe + Golden YAGOO + CEO Desk + Gold & Superchat Hoards!
    props.push({ name: 'trv_archive_monolith', tx: cx + 0.5, ty: 12.2, anchor: 'grounded' });
    lights.push({ kind: 'hero', x: (cx + 0.5) * TILE, y: 11.2 * TILE });
    props.push({ name: 'trv_yagoo_gold_statue', tx: 11.2, ty: 11.0, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 11.2 * TILE, y: 10.0 * TILE });
    props.push({ name: 'trv_ceo_desk', tx: 21.2, ty: 10.4, anchor: 'grounded' });
    lights.push({ kind: 'warm', x: 21.2 * TILE, y: 9.6 * TILE, groundY: 10.4 * TILE });
    props.push({ name: 'trv_gold_bullion', tx: 11.2, ty: 14.4, anchor: 'grounded' });
    props.push({ name: 'trv_superchat_hoard', tx: 21.2, ty: 14.4, anchor: 'grounded' });
    props.push({ name: 'trv_bank_lamp', tx: 8.8, ty: 9.65, anchor: 'grounded' });
    lights.push({ kind: 'warm', x: 8.8 * TILE, y: 8.45 * TILE, groundY: 9.65 * TILE });
    props.push({ name: 'trv_bank_lamp', tx: 23.2, ty: 9.65, anchor: 'grounded' });
    lights.push({ kind: 'warm', x: 23.2 * TILE, y: 8.45 * TILE, groundY: 9.65 * TILE });

    // North Offense & Trophy Wing (x=9..23, y=3..6)
    props.push({ name: 'trv_relic_weapon_case', tx: 11.2, ty: 5.6, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 11.2 * TILE, y: 4.8 * TILE });
    props.push({ name: 'trv_trophy_case', tx: 14.0, ty: 5.8, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 14.0 * TILE, y: 5.0 * TILE });
    props.push({ name: 'trv_archive_bookcase', tx: 19.0, ty: 5.6, anchor: 'grounded' });
    props.push({ name: 'trv_deposit_lockers', tx: 22.0, ty: 5.6, anchor: 'grounded' });
    lootTargets.push({ x: 12, y: 6 }, { x: 20, y: 6 });

    // South Defense & Jewellery Wing (x=9..23, y=16..20)
    props.push({ name: 'trv_relic_armour_case', tx: 11.2, ty: 19.0, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 11.2 * TILE, y: 18.2 * TILE });
    props.push({ name: 'trv_jewel_vitrine', tx: 14.0, ty: 19.0, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 14.0 * TILE, y: 18.2 * TILE });
    props.push({ name: 'trv_sovereign_chest', tx: 19.0, ty: 18.8, anchor: 'grounded' });
    props.push({ name: 'trv_archive_server', tx: 22.0, ty: 19.2, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 22.0 * TILE, y: 18.4 * TILE });
    lootTargets.push({ x: 12, y: 17 }, { x: 20, y: 17 });

    // East Bullion Sanctum Alcove (x=25..30, y=7..15)
    props.push({ name: 'trv_gold_bullion', tx: 26.8, ty: 9.6, anchor: 'grounded' });
    props.push({ name: 'trv_superchat_hoard', tx: 26.8, ty: 14.6, anchor: 'grounded' });
    props.push({ name: 'trv_sovereign_chest', tx: 26.8, ty: 12.2, anchor: 'grounded' });
    lootTargets.push({ x: 27, y: 11 });

    const scanners = [[9, cy], [cx, 8], [cx, 14], [22, cy]];
    for (const [sx, sy] of scanners) {
      floorPads.push({ x: sx, y: sy });
      lights.push({ kind: 'scan', x: (sx + 0.5) * TILE, y: (sy + 0.5) * TILE });
    }

    wallProps.push({ name: 'trv_wall_holo_plaque', tx: cx, ty: 1 });
    wallProps.push({ name: 'trv_wall_yagoo_frame', tx: 13, ty: 1 });
    wallProps.push({ name: 'trv_wall_yagoo_frame', tx: 19, ty: 1 });
    wallProps.push({ name: 'trv_wall_sconce', tx: 13, ty: 7 });
    wallProps.push({ name: 'trv_wall_sconce', tx: 19, ty: 7 });
    wallProps.push({ name: 'trv_wall_sconce', tx: 13, ty: 15 });
    wallProps.push({ name: 'trv_wall_sconce', tx: 19, ty: 15 });

    return {
      variant: 'wings',
      title: '1. 황금 쌍익 아카이브 금고 (33×23 · DCSS erebora+justicar 콤팩트 보물고 직계)',
      w, h, grid: g, arrival, exits, props, wallProps, floorPads, lights,
      lootTargets,
      chamberCount: 4,
      focusHero: { x: cx + 0.5, y: cy + 0.5 },
      focusExhibit: { x: 16.0, y: 7.5 },
    };
  }

  // --- VARIANT 2: COMPACT OCTAGONAL CENTRAL GLASS VAULT (27x29 · DCSS dread_knight 23x25) ---
  function buildOctaVaultVariant(rng) {
    const w = 27, h = 29;
    const g = createGrid(w, h, T_VOID);
    const cx = 13;

    // 1. North Protruding CEO Executive Study (terraced crown)
    fillRect(g, 10, 2, 16, 2, T_VAULT);
    fillRect(g, 8, 3, 18, 6, T_VAULT);

    // 2. Compact Octagonal Marble Promenade Ring (y=8..21)
    fillRect(g, 9, 8, 17, 9, T_MARBLE);
    fillRect(g, 7, 10, 19, 19, T_MARBLE);
    fillRect(g, 9, 20, 17, 21, T_MARBLE);

    // 3. Compact West & East Protruding Relic Safe Pods (x=2..5 & x=21..24, y=10..19)
    fillRect(g, 2, 12, 2, 17, T_VAULT);
    fillRect(g, 3, 10, 5, 19, T_VAULT);
    fillRect(g, 21, 10, 23, 19, T_VAULT);
    fillRect(g, 24, 12, 24, 17, T_VAULT);

    // 4. South Protruding Entry Airlock (terraced base)
    fillRect(g, 9, 23, 17, 25, T_MARBLE);
    fillRect(g, 11, 26, 15, 26, T_MARBLE);

    // 5. Central 360-Degree Bulletproof Glass Master Vault Cube (x=9..17, y=11..18)
    buildGlassVault(g, 9, 11, 17, 18);

    // 6. Outer Wing Security Glass Partitions & Sealed Armored Doors
    for (let x = 8; x <= 18; x++) g[7][x] = T_GLASS;
    g[7][8] = T_WALL; g[7][10] = T_WALL; g[7][16] = T_WALL; g[7][18] = T_WALL;

    for (let x = 9; x <= 17; x++) g[22][x] = T_GLASS;
    g[22][9] = T_WALL; g[22][11] = T_WALL; g[22][15] = T_WALL; g[22][17] = T_WALL;

    for (let y = 10; y <= 19; y++) { g[y][6] = T_GLASS; g[y][20] = T_GLASS; }
    g[10][6] = T_WALL; g[19][6] = T_WALL;
    g[10][20] = T_WALL; g[19][20] = T_WALL;

    // 7. Continuous Executive Navy & Gold Cross Carpet
    fillRect(g, 12, 3, 14, 25, T_CARPET);
    fillRect(g, 4, 14, 22, 16, T_CARPET);
    // Restore glass/doors along axes (4 cardinal central vault doors + 4 outer pod doors = 8 sealed doors!)
    for (const [dx, dy, tile] of [
      [12, 7, T_GLASS], [14, 7, T_GLASS], [cx, 7, rng() < 0.45 ? T_DOOR_O : T_DOOR_C],
      [12, 11, T_GLASS], [14, 11, T_GLASS], [cx, 11, rng() < 0.45 ? T_DOOR_O : T_DOOR_C],
      [12, 18, T_GLASS], [14, 18, T_GLASS], [cx, 18, T_DOOR_C],
      [12, 22, T_GLASS], [14, 22, T_GLASS], [cx, 22, rng() < 0.5 ? T_DOOR_O : T_DOOR_C],
      [6, 14, T_GLASS], [6, 16, T_GLASS], [6, 15, T_DOOR_C],
      [9, 14, T_GLASS], [9, 16, T_GLASS], [9, 15, rng() < 0.45 ? T_DOOR_O : T_DOOR_C],
      [17, 14, T_GLASS], [17, 16, T_GLASS], [17, 15, rng() < 0.45 ? T_DOOR_O : T_DOOR_C],
      [20, 14, T_GLASS], [20, 16, T_GLASS], [20, 15, rng() < 0.45 ? T_DOOR_O : T_DOOR_C],
    ]) {
      g[dy][dx] = tile;
    }

    enclosePerimeter(g);

    const arrival = { x: cx, y: 24 };
    const exits = [
      { x: cx, y: 26, label: 'early' },
      { x: cx, y: 3, label: 'vault' },
    ];
    const props = [];
    const wallProps = [];
    const floorPads = [];
    const lights = [];
    const lootTargets = [];

    // South Compact Entry Airlock
    props.push({ name: 'trv_toll_pedestal', tx: 10.6, ty: 25.0, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 10.6 * TILE, y: 24.2 * TILE });
    props.push({ name: 'trv_yagoo_bust_pedestal', tx: 16.4, ty: 25.0, anchor: 'grounded' });

    // Central 360-Degree Bulletproof Master Vault (x=10..16, y=12..17 — overflowing with gold!)
    props.push({ name: 'trv_archive_monolith', tx: cx + 0.5, ty: 15.6, anchor: 'grounded' });
    lights.push({ kind: 'hero', x: (cx + 0.5) * TILE, y: 14.6 * TILE });
    props.push({ name: 'trv_gold_bullion', tx: 11.4, ty: 13.6, anchor: 'grounded' });
    props.push({ name: 'trv_superchat_hoard', tx: 15.6, ty: 13.6, anchor: 'grounded' });
    props.push({ name: 'trv_sovereign_chest', tx: 11.2, ty: 17.6, anchor: 'grounded' });
    props.push({ name: 'trv_jewel_vitrine', tx: 15.8, ty: 17.6, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 15.8 * TILE, y: 16.8 * TILE });
    lootTargets.push({ x: 12, y: 16 }, { x: 15, y: 16 });

    // Octagonal Ring Corner Lamps
    for (const [lx, ly] of [[8.2, 11.75], [18.8, 11.75], [8.2, 19.6], [18.8, 19.6]]) {
      props.push({ name: 'trv_bank_lamp', tx: lx, ty: ly, anchor: 'grounded' });
      lights.push({ kind: 'warm', x: lx * TILE, y: (ly - 1.2) * TILE, groundY: ly * TILE });
    }

    // West Compact Relic Pod (x=3..5, y=10..19)
    props.push({ name: 'trv_relic_weapon_case', tx: 4.5, ty: 13.4, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 4.5 * TILE, y: 12.6 * TILE });
    props.push({ name: 'trv_relic_armour_case', tx: 4.5, ty: 18.6, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 4.5 * TILE, y: 17.8 * TILE });
    lootTargets.push({ x: 4, y: 15 });

    // East Compact Trophy Pod (x=21..23, y=10..19)
    props.push({ name: 'trv_trophy_case', tx: 22.5, ty: 13.4, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 22.5 * TILE, y: 12.6 * TILE });
    props.push({ name: 'trv_archive_bookcase', tx: 22.5, ty: 18.6, anchor: 'grounded' });
    lootTargets.push({ x: 22, y: 15 });

    // North CEO Executive Study (x=8..18, y=3..6)
    props.push({ name: 'trv_ceo_desk', tx: cx + 0.5, ty: 5.8, anchor: 'grounded' });
    lights.push({ kind: 'warm', x: (cx + 0.5) * TILE, y: 5.0 * TILE, groundY: 5.8 * TILE });
    props.push({ name: 'trv_yagoo_gold_statue', tx: 9.8, ty: 6.2, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 9.8 * TILE, y: 5.2 * TILE });
    props.push({ name: 'trv_archive_server', tx: 17.2, ty: 6.2, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 17.2 * TILE, y: 5.4 * TILE });
    lootTargets.push({ x: 11, y: 5 }, { x: 15, y: 5 });

    const scanners = [[cx, 9], [cx, 20], [7, 15], [19, 15]];
    for (const [sx, sy] of scanners) {
      floorPads.push({ x: sx, y: sy });
      lights.push({ kind: 'scan', x: (sx + 0.5) * TILE, y: (sy + 0.5) * TILE });
    }

    wallProps.push({ name: 'trv_wall_holo_plaque', tx: cx, ty: 1 });
    wallProps.push({ name: 'trv_wall_yagoo_frame', tx: 11, ty: 1 });
    wallProps.push({ name: 'trv_wall_yagoo_frame', tx: 15, ty: 1 });
    wallProps.push({ name: 'trv_wall_sconce', tx: 10, ty: 7 });
    wallProps.push({ name: 'trv_wall_sconce', tx: 16, ty: 7 });
    wallProps.push({ name: 'trv_wall_sconce', tx: 11, ty: 22 });
    wallProps.push({ name: 'trv_wall_sconce', tx: 15, ty: 22 });

    return {
      variant: 'octavault',
      title: '2. 팔각 로툰다 중앙 금고 (27×29 · DCSS dread_knight 360° 콤팩트 방탄 금고)',
      w, h, grid: g, arrival, exits, props, wallProps, floorPads, lights,
      lootTargets,
      chamberCount: 5,
      focusHero: { x: cx + 0.5, y: 15.0 },
      focusExhibit: { x: 13.0, y: 18.0 },
    };
  }

  // --- VARIANT 3: COMPACT HEXAGONAL JEWEL-BOX GALLERY (29x21 · DCSS ozocubu 15x19 & orange_crystal 29x13) ---
  function buildSpiralVariant(rng) {
    const w = 29, h = 21;
    const g = createGrid(w, h, T_VOID);
    const cy = 10;

    // 1. West Protruding Entry Airlock (terraced prow)
    fillRect(g, 2, 8, 3, 12, T_MARBLE);
    fillRect(g, 4, 7, 6, 13, T_MARBLE);

    // 2. Mid Scalloped Hexagonal Showcase Gallery (x=8..19, y=3..17, terraced N/S bays)
    fillRect(g, 10, 2, 17, 2, T_VAULT);
    fillRect(g, 8, 3, 18, 6, T_VAULT);
    fillRect(g, 8, 8, 18, 12, T_MARBLE);
    fillRect(g, 8, 14, 18, 17, T_VAULT);
    fillRect(g, 10, 18, 17, 18, T_VAULT);

    // 3. East Protruding High-Security CEO Sanctum (x=20..26, y=5..15, terraced nose)
    fillRect(g, 20, 5, 25, 15, T_VAULT);
    fillRect(g, 26, 8, 26, 12, T_VAULT);

    // 4. Bulletproof Security Glass Enclosures & Sealed Vault Doors (BOTH H & V!)
    for (let y = 7; y <= 13; y++) g[y][7] = T_GLASS;
    g[7][7] = T_WALL; g[13][7] = T_WALL;

    for (let x = 8; x <= 18; x++) { g[7][x] = T_GLASS; g[13][x] = T_GLASS; }
    g[7][8] = T_WALL; g[7][18] = T_WALL;
    g[13][8] = T_WALL; g[13][18] = T_WALL;

    for (let y = 5; y <= 15; y++) g[y][19] = T_GLASS;
    g[5][19] = T_WALL; g[6][19] = T_WALL; g[7][19] = T_WALL;
    g[13][19] = T_WALL; g[14][19] = T_WALL; g[15][19] = T_WALL;

    // 5. Executive Navy & Gold Cross Carpet
    fillRect(g, 4, 9, 26, 11, T_CARPET);
    fillRect(g, 12, 4, 14, 16, T_CARPET);
    fillRect(g, 21, 8, 24, 12, T_CARPET);
    // Restore glass/doors along carpet runs (4 clean sealed doors!)
    for (const [dx, dy, tile] of [
      [7, 9, T_GLASS], [7, 11, T_GLASS], [7, cy, rng() < 0.45 ? T_DOOR_O : T_DOOR_C],
      [19, 9, T_GLASS], [19, 11, T_GLASS], [19, cy, T_DOOR_C],
      [12, 7, T_GLASS], [14, 7, T_GLASS], [13, 7, rng() < 0.45 ? T_DOOR_O : T_DOOR_C],
      [12, 13, T_GLASS], [14, 13, T_GLASS], [13, 13, rng() < 0.45 ? T_DOOR_O : T_DOOR_C],
    ]) {
      g[dy][dx] = tile;
    }

    enclosePerimeter(g);

    const arrival = { x: 5, y: cy };
    const exits = [
      { x: 3, y: cy, label: 'early' },
      { x: 26, y: cy, label: 'vault' },
    ];
    const props = [];
    const wallProps = [];
    const floorPads = [];
    const lights = [];
    const lootTargets = [];

    // West Airlock Checkpoint
    props.push({ name: 'trv_toll_pedestal', tx: 5.4, ty: 8.8, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 5.4 * TILE, y: 8.0 * TILE });
    props.push({ name: 'trv_yagoo_bust_pedestal', tx: 5.4, ty: 13.0, anchor: 'grounded' });

    // North Glass Showcase Bay (x=8..18, y=3..6)
    props.push({ name: 'trv_relic_weapon_case', tx: 10.6, ty: 5.6, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 10.6 * TILE, y: 4.8 * TILE });
    props.push({ name: 'trv_trophy_case', tx: 16.4, ty: 5.8, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 16.4 * TILE, y: 5.0 * TILE });
    props.push({ name: 'trv_sovereign_chest', tx: 13.5, ty: 4.4, anchor: 'grounded' });
    lootTargets.push({ x: 11, y: 6 }, { x: 16, y: 6 });

    // South Glass Showcase Bay (x=8..18, y=14..17)
    props.push({ name: 'trv_relic_armour_case', tx: 10.6, ty: 17.0, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 10.6 * TILE, y: 16.2 * TILE });
    props.push({ name: 'trv_deposit_lockers', tx: 16.4, ty: 17.0, anchor: 'grounded' });
    props.push({ name: 'trv_jewel_vitrine', tx: 13.5, ty: 18.0, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 13.5 * TILE, y: 17.2 * TILE });
    lootTargets.push({ x: 11, y: 15 }, { x: 16, y: 15 });

    // Mid Promenade Accents
    props.push({ name: 'trv_bank_lamp', tx: 8.8, ty: 9.65, anchor: 'grounded' });
    lights.push({ kind: 'warm', x: 8.8 * TILE, y: 8.45 * TILE, groundY: 9.65 * TILE });
    props.push({ name: 'trv_bank_lamp', tx: 18.2, ty: 9.65, anchor: 'grounded' });
    lights.push({ kind: 'warm', x: 18.2 * TILE, y: 8.45 * TILE, groundY: 9.65 * TILE });
    props.push({ name: 'trv_leather_bench', tx: 10.4, ty: 12.6, anchor: 'grounded' });
    props.push({ name: 'trv_leather_bench', tx: 16.6, ty: 12.6, anchor: 'grounded' });

    // East High-Security CEO Sanctum (x=20..26, y=5..15)
    props.push({ name: 'trv_archive_monolith', tx: 22.8, ty: 11.4, anchor: 'grounded' });
    lights.push({ kind: 'hero', x: 22.8 * TILE, y: 10.4 * TILE });
    props.push({ name: 'trv_yagoo_gold_statue', tx: 21.0, ty: 7.8, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 21.0 * TILE, y: 6.8 * TILE });
    props.push({ name: 'trv_ceo_desk', tx: 24.0, ty: 7.6, anchor: 'grounded' });
    lights.push({ kind: 'warm', x: 24.0 * TILE, y: 6.8 * TILE, groundY: 7.6 * TILE });
    props.push({ name: 'trv_gold_bullion', tx: 21.4, ty: 14.8, anchor: 'grounded' });
    props.push({ name: 'trv_superchat_hoard', tx: 24.4, ty: 14.8, anchor: 'grounded' });
    lootTargets.push({ x: 22, y: 13 });

    const scanners = [[10, cy], [16, cy]];
    for (const [sx, sy] of scanners) {
      floorPads.push({ x: sx, y: sy });
      lights.push({ kind: 'scan', x: (sx + 0.5) * TILE, y: (sy + 0.5) * TILE });
    }

    wallProps.push({ name: 'trv_wall_holo_plaque', tx: 13, ty: 1 });
    wallProps.push({ name: 'trv_wall_yagoo_frame', tx: 11, ty: 1 });
    wallProps.push({ name: 'trv_wall_yagoo_frame', tx: 15, ty: 1 });
    wallProps.push({ name: 'trv_wall_holo_plaque', tx: 22, ty: 4 });
    wallProps.push({ name: 'trv_wall_sconce', tx: 20, ty: 4 });
    wallProps.push({ name: 'trv_wall_sconce', tx: 24, ty: 4 });

    return {
      variant: 'spiral',
      title: '3. 육각 보석함 시크릿 금고 (29×21 · DCSS ozocubu+orange_crystal 초압축 보물고)',
      w, h, grid: g, arrival, exits, props, wallProps, floorPads, lights,
      lootTargets,
      chamberCount: 4,
      focusHero: { x: 22.5, y: 10.5 },
      focusExhibit: { x: 13.5, y: 10.5 },
    };
  }

  function buildMap(variant, seed) {
    const rng = makeRng(`${variant}::${seed}`);
    let m;
    if (variant === 'octavault') m = buildOctaVaultVariant(rng);
    else if (variant === 'spiral') m = buildSpiralVariant(rng);
    else m = buildWingsVariant(rng);

    const targets = [...m.exits, ...m.lootTargets];
    m.audit = auditConnectivity(m.grid, m.arrival, targets);
    m.seed = seed;
    return m;
  }

  // =========================================================================
  // 16-bit Pixel-Art + HoloWater Moat + HoloPortalDoorFit + PixelCore Renderer
  // =========================================================================
  function drawCodeFallbackProp(ctx, name, cx, bottomY) {
    ctx.fillStyle = '#27324a';
    ctx.fillRect(Math.round(cx - 12), Math.round(bottomY - 22), 24, 20);
    ctx.strokeStyle = '#ffe27a';
    ctx.strokeRect(Math.round(cx - 11.5), Math.round(bottomY - 21.5), 23, 19);
  }

  function drawGroundedShadow(ctx, cx, bottomY, rw) {
    const hw = Math.max(8, Math.round(rw * 0.44));
    ctx.fillStyle = 'rgba(8, 11, 18, 0.48)';
    ctx.fillRect(Math.round(cx - hw), Math.round(bottomY - 3), hw * 2, 4);
    ctx.fillStyle = 'rgba(8, 11, 18, 0.22)';
    ctx.fillRect(Math.round(cx - hw - 2), Math.round(bottomY - 1), (hw + 2) * 2, 3);
  }

  function drawDoorTile(ctx, baseCanvas, tx, ty, isOpen, isVert) {
    const px = tx * TILE, py = ty * TILE;
    const key = isOpen ? 'door_vault_open' : 'door_vault_closed';
    const img = window.getTroveForge ? window.getTroveForge(key) : null;
    const vwall = window.getTroveForge ? window.getTroveForge(`wall_vert_${(tx + ty) % 3}`) : null;

    if (img && typeof HoloPortalDoorFit !== 'undefined') {
      HoloPortalDoorFit.drawFittedDoor(ctx, baseCanvas, tx, ty, img, { isVert, isOpen, vimg: vwall });
      return;
    }
    if (img) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, px + Math.round((TILE - img.naturalWidth) / 2), py + (TILE - img.naturalHeight));
    } else {
      ctx.fillStyle = isOpen ? '#172033' : '#3d4c6b';
      ctx.fillRect(px + 2, py + 1, 28, 30);
      ctx.fillStyle = '#ffe27a';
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
    const useForge = window.TROVE_FORGE_ENABLED !== false;

    // 1. Deep armored bank-vault void
    ctx.fillStyle = '#0b101b';
    ctx.fillRect(0, 0, c.width, c.height);

    // 2. Bank Marble, Armored Vault Floor, Executive Navy-Gold Carpet & Reflecting Pools
    const kindAt = (tx, ty) => {
      if (tx < 0 || ty < 0 || tx >= w || ty >= h) return 'solid';
      const v = grid[ty][tx];
      if (v === T_WATER_D) return 'deep';
      if (v === T_WATER_S) return 'shallow';
      if (isSolid(v)) return 'solid';
      return 'land';
    };

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = grid[y][x];
        if (t === T_VOID || t === T_WALL || t === T_GLASS) continue;
        const px = x * TILE, py = y * TILE;
        if (t === T_WATER_D || t === T_WATER_S) {
          if (typeof HoloWater !== 'undefined') {
            const nb = {
              n: kindAt(x, y - 1), s: kindAt(x, y + 1),
              w: kindAt(x - 1, y), e: kindAt(x + 1, y),
              nw: kindAt(x - 1, y - 1), ne: kindAt(x + 1, y - 1),
              sw: kindAt(x - 1, y + 1), se: kindAt(x + 1, y + 1),
            };
            HoloWater.drawTile(ctx, t === T_WATER_D ? 'deep' : 'shallow', x, y, nb, px, py, { theme: 'moat' });
          } else {
            ctx.fillStyle = t === T_WATER_D ? '#142947' : '#2a628a';
            ctx.fillRect(px, py, TILE, TILE);
          }
        } else if (t === T_MARBLE) {
          const arr = ((x + y) & 1) ? floors.marbleLight : floors.marbleDark;
          ctx.drawImage(arr[hash2(x, y, 29) % arr.length], px, py);
        } else if (isDoor(t)) {
          const carpetRun =
            (x > 0 && x + 1 < w && (grid[y][x - 1] === T_CARPET || grid[y][x + 1] === T_CARPET)) ||
            (y > 0 && y + 1 < h && (grid[y - 1][x] === T_CARPET || grid[y + 1][x] === T_CARPET));
          const arr = carpetRun ? floors.carpet32 : floors.vault32;
          ctx.drawImage(arr[hash2(x, y, 37) % arr.length], px, py);
        } else if (t === T_VAULT) {
          ctx.drawImage(floors.vault32[hash2(x, y, 37) % floors.vault32.length], px, py);
          const goldRim = '#d9b252';
          if (y > 0 && grid[y - 1][x] === T_GLASS) { ctx.fillStyle = goldRim; ctx.fillRect(px, py + 2, TILE, 1); }
          if (y + 1 < h && grid[y + 1][x] === T_GLASS) { ctx.fillStyle = goldRim; ctx.fillRect(px, py + TILE - 3, TILE, 1); }
          if (x > 0 && grid[y][x - 1] === T_GLASS) { ctx.fillStyle = goldRim; ctx.fillRect(px + 2, py, 1, TILE); }
          if (x + 1 < w && grid[y][x + 1] === T_GLASS) { ctx.fillStyle = goldRim; ctx.fillRect(px + TILE - 3, py, 1, TILE); }
        } else if (t === T_CARPET) {
          ctx.drawImage(floors.carpet32[hash2(x, y, 53) % floors.carpet32.length], px, py);
          const gold = '#ffe27a';
          const cyan = '#4dd9ff';
          const borderEdge = (nt) => nt !== T_CARPET && !isSolid(nt) && !isDoor(nt);
          if (y > 0 && borderEdge(grid[y - 1][x])) {
            ctx.fillStyle = gold; ctx.fillRect(px, py + 1, TILE, 1);
            ctx.fillStyle = cyan; ctx.fillRect(px, py + 2, TILE, 1);
          }
          if (y + 1 < h && borderEdge(grid[y + 1][x])) {
            ctx.fillStyle = cyan; ctx.fillRect(px, py + TILE - 3, TILE, 1);
            ctx.fillStyle = gold; ctx.fillRect(px, py + TILE - 2, TILE, 1);
          }
          if (x > 0 && borderEdge(grid[y][x - 1])) {
            ctx.fillStyle = gold; ctx.fillRect(px + 1, py, 1, TILE);
            ctx.fillStyle = cyan; ctx.fillRect(px + 2, py, 1, TILE);
          }
          if (x + 1 < w && borderEdge(grid[y][x + 1])) {
            ctx.fillStyle = cyan; ctx.fillRect(px + TILE - 3, py, 1, TILE);
            ctx.fillStyle = gold; ctx.fillRect(px + TILE - 2, py, 1, TILE);
          }
        }
      }
    }

    // 3. Floor AO shadows cast south & east from armored vault walls
    for (let y = 1; y < h; y++) {
      for (let x = 1; x < w; x++) {
        if (isSolid(grid[y][x])) continue;
        const px = x * TILE, py = y * TILE;
        if (isSolid(grid[y - 1][x])) {
          ctx.fillStyle = 'rgba(6, 9, 16, 0.40)';
          ctx.fillRect(px, py, TILE, 5);
          ctx.fillStyle = 'rgba(6, 9, 16, 0.18)';
          ctx.fillRect(px, py + 5, TILE, 3);
        }
        if (isSolid(grid[y][x - 1])) {
          ctx.fillStyle = 'rgba(6, 9, 16, 0.24)';
          ctx.fillRect(px, py, 4, TILE);
        }
      }
    }

    // 4. Flat Walkable Biometric Security Scanner Floor Pads
    for (const fp of map.floorPads) {
      const px = fp.x * TILE, py = fp.y * TILE;
      const img = useForge && window.getTroveForge('trv_security_scanner');
      if (img) {
        ctx.drawImage(img, px + Math.round((TILE - img.naturalWidth) / 2), py + Math.round((TILE - img.naturalHeight) / 2));
      } else {
        ctx.fillStyle = '#263859';
        ctx.fillRect(px + 4, py + 4, 24, 24);
        ctx.fillStyle = '#38d4ff';
        ctx.fillRect(px + 11, py + 11, 10, 10);
      }
    }

    // 5. Seamless 6.3 Armored Bank-Vault Walls & Bulletproof Security Glass (0px flush 26px + unified 6px gold-titanium coping!)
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
        const vidx = hash2(x, y, 631) % 3;

        if (showFace) {
          // Exact unified 6px Titanium-Champagne-Gold Bank Vault coping (0px flush between steel & glass!)
          ctx.fillStyle = '#0d121f';
          ctx.fillRect(px, py, TILE, 1);
          ctx.fillStyle = '#ffe996';
          ctx.fillRect(px, py + 1, TILE, 1);
          ctx.fillStyle = '#d4a438';
          ctx.fillRect(px, py + 2, TILE, 2);
          ctx.fillStyle = '#7c8ca8';
          ctx.fillRect(px, py + 4, TILE, 1);
          ctx.fillStyle = '#182033';
          ctx.fillRect(px, py + 5, TILE, 1);

          if (t === T_GLASS) {
            const gf = useForge && window.getTroveForge(`wall_glass_face_${vidx}`);
            if (gf) ctx.drawImage(gf, px, py + WALL_TOP);
            else { ctx.fillStyle = '#25506e'; ctx.fillRect(px, py + WALL_TOP, TILE, WALL_H); }
          } else {
            const wf = useForge && window.getTroveForge(`wall_vault_${vidx}`);
            if (wf) ctx.drawImage(wf, px, py + WALL_TOP);
            else { ctx.fillStyle = '#333e54'; ctx.fillRect(px, py + WALL_TOP, TILE, WALL_H); }
          }
        } else {
          if (t === T_GLASS) {
            const gv = useForge && window.getTroveForge(`wall_glass_vert_${y % 3}`);
            if (gv) {
              if (horizParapet) drawRotatedHorizCap(gv, px, py);
              else ctx.drawImage(gv, px, py);
            } else { ctx.fillStyle = '#1e3c57'; ctx.fillRect(px, py, TILE, TILE); }
          } else {
            const wv = useForge && window.getTroveForge(`wall_vert_${vidx}`);
            const isThickMass = ((leftWall || rightWall) && (upWall || downWall || southIsVertDoor)) || southIsVertDoor;
            if (wv && !isThickMass) {
              if (horizParapet) drawRotatedHorizCap(wv, px, py);
              else ctx.drawImage(wv, px, py);
            } else {
              // Connected monolithic bank-vault ceiling cap (pure 1:1 blits, gold coping ONLY on exposed edges!)
              if (wv) {
                ctx.drawImage(wv, 5, 0, 22, TILE, px, py, 22, TILE);
                ctx.drawImage(wv, 5, 0, 10, TILE, px + 22, py, 10, TILE);
              } else {
                ctx.fillStyle = '#182033';
                ctx.fillRect(px, py, TILE, TILE);
              }
              const dark = '#0d121f';
              const cream = '#ffe996';
              const gold = '#d4a438';
              const steel = '#7c8ca8';
              if (!upWall) {
                ctx.fillStyle = dark; ctx.fillRect(px, py, TILE, 1);
                ctx.fillStyle = cream; ctx.fillRect(px, py + 1, TILE, 1);
                ctx.fillStyle = gold; ctx.fillRect(px, py + 2, TILE, 1);
                ctx.fillStyle = steel; ctx.fillRect(px, py + 3, TILE, 1);
              }
              if (!downWall && !southIsVertDoor) {
                ctx.fillStyle = steel; ctx.fillRect(px, py + TILE - 4, TILE, 1);
                ctx.fillStyle = gold; ctx.fillRect(px, py + TILE - 3, TILE, 1);
                ctx.fillStyle = cream; ctx.fillRect(px, py + TILE - 2, TILE, 1);
                ctx.fillStyle = dark; ctx.fillRect(px, py + TILE - 1, TILE, 1);
              }
              if (!leftWall) {
                ctx.fillStyle = dark; ctx.fillRect(px, py, 1, TILE);
                ctx.fillStyle = cream; ctx.fillRect(px + 1, py, 1, TILE);
                ctx.fillStyle = gold; ctx.fillRect(px + 2, py, 1, TILE);
                ctx.fillStyle = steel; ctx.fillRect(px + 3, py, 1, TILE);
              }
              if (!rightWall) {
                ctx.fillStyle = steel; ctx.fillRect(px + TILE - 4, py, 1, TILE);
                ctx.fillStyle = gold; ctx.fillRect(px + TILE - 3, py, 1, TILE);
                ctx.fillStyle = cream; ctx.fillRect(px + TILE - 2, py, 1, TILE);
                ctx.fillStyle = dark; ctx.fillRect(px + TILE - 1, py, 1, TILE);
              }
            }
          }
        }
      }
    }

    // 6. Wall-Mounted Hololive Gold Plaques, YAGOO Framed Portraits & Art-Deco Sconces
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
      const img = useForge && window.getTroveForge(wp.name);
      if (img) {
        ctx.drawImage(img, Math.round(centerX - img.naturalWidth / 2), py + Math.round((WALL_H - img.naturalHeight) / 2));
      }
      if (wp.name === 'trv_wall_sconce') {
        dynamicLights.push({ kind: 'sconce', x: centerX, y: py + 9 });
      }
    }

    // 7. D-1 Armored Bank-Vault Double Doors (HoloPortalDoorFit 0px silhouette seal!)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = grid[y][x];
        if (!isDoor(t)) continue;
        const isOpen = doorsForcedOpen !== null ? doorsForcedOpen : (t === T_DOOR_O);
        const isVert = isVertDoorAt(x, y);
        drawDoorTile(ctx, c, x, y, isOpen, isVert);
      }
    }

    // 8. Treasure Trove Return Arches ONLY (`exit_trove_holo` <) — ZERO duplicate entry portal inside!
    for (const ex of map.exits) {
      const px = ex.x * TILE, py = ex.y * TILE;
      const img = useForge && window.getTroveForge('exit_trove_holo');
      if (img) ctx.drawImage(img, px + Math.round((TILE - img.naturalWidth) / 2), py + Math.round((TILE - img.naturalHeight) / 2));
      else { ctx.fillStyle = '#ffe27a'; ctx.fillRect(px + 4, py + 4, 24, 24); }
    }

    // 9. Depth-sorted YAGOO Secret Archive Museum Props, Statues & Treasures
    const sortedProps = [...map.props].sort((a, b) => a.ty - b.ty);
    for (const p of sortedProps) {
      const cx = Math.round(p.tx * TILE);
      const by = Math.round(p.ty * TILE);
      const img = useForge && window.getTroveForge(p.name);
      drawGroundedShadow(ctx, cx, by, img ? img.naturalWidth : 28);
      if (img) ctx.drawImage(img, Math.round(cx - img.naturalWidth / 2), Math.round(by - img.naturalHeight));
      else drawCodeFallbackProp(ctx, p.name, cx, by);
    }

    // 10. PixelCore 2D Computed Luxury Vault Museum Spotlights, Champagne Lamps & Cyan Scanner Glow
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
        points.push({ x: (ex.x + 0.5) * TILE, y: (ex.y + 0.5) * TILE, rx: 94, ry: 76, color: [255, 240, 182], intensity: 0.92, soft: true });
      }

      const seen = new Set();
      for (const l of dynamicLights) {
        const lk = `${l.kind}:${Math.round(l.x)},${Math.round(l.y)}`;
        if (seen.has(lk)) continue;
        seen.add(lk);
        if (l.kind === 'hero') {
          spots.push({
            sx: l.x, sy: l.y - 78, tx: l.x, ty: l.y + 24,
            rNear: 14, rFar: 78, color: [255, 232, 148], intensity: 0.92,
            coreWidth: 0.36, coreIntensity: 0.44, coreColor: [255, 250, 234],
          });
          points.push({ x: l.x, y: l.y + 8, rx: 148, ry: 114, color: [255, 212, 122], intensity: 0.74, soft: true });
        } else if (l.kind === 'warm') {
          points.push({ x: l.x, y: l.groundY || (l.y + 34), rx: 122, ry: 96, color: [255, 224, 148], intensity: 0.84, soft: true });
        } else if (l.kind === 'gold') {
          points.push({ x: l.x, y: l.y + 8, rx: 102, ry: 82, color: [255, 216, 120], intensity: 0.72, soft: true });
        } else if (l.kind === 'cyan') {
          points.push({ x: l.x, y: l.y + 8, rx: 96, ry: 78, color: [104, 224, 255], intensity: 0.68, soft: true });
        } else if (l.kind === 'scan') {
          points.push({ x: l.x, y: l.y, rx: 56, ry: 46, color: [92, 226, 255], intensity: 0.64, soft: true });
        } else if (l.kind === 'sconce') {
          points.push({ x: l.x, y: l.y + 16, rx: 86, ry: 68, color: [255, 218, 138], intensity: 0.74, soft: true });
        }
      }

      HoloPixelLight.applyComputedLightMap(ctx, {
        bounds: { x: 0, y: 0, w: c.width, h: c.height },
        ambient: [0.58, 0.60, 0.68],
        tileMask,
        tileCols: w,
        tileRows: h,
        tileSize: TILE,
        wallLightGain: 0.64,
        bayerSteps: 5,
        landBloom: 0.16,
        maxAdd: 0.94,
        points,
        spots,
      });

      for (const l of dynamicLights) {
        if (l.kind === 'warm') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 18, 15, ['rgba(255,232,160,0.44)', 'rgba(242,174,68,0.16)'], { blend: 'lighter' });
        } else if (l.kind === 'sconce') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 15, 13, ['rgba(255,226,148,0.38)', 'rgba(238,166,64,0.14)'], { blend: 'lighter' });
        } else if (l.kind === 'scan') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 16, 14, ['rgba(104,234,255,0.36)', 'rgba(54,168,242,0.14)'], { blend: 'lighter' });
        }
      }
      for (const ex of map.exits) {
        HoloPixelLight.drawGlow(ctx, (ex.x + 0.5) * TILE, (ex.y + 0.5) * TILE, 22, 18, ['rgba(255,244,186,0.40)', 'rgba(255,182,88,0.14)'], { blend: 'lighter' });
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

  let currentVariant = params.get('variant') || 'wings';
  if (!['wings', 'octavault', 'spiral'].includes(currentVariant)) currentVariant = 'wings';
  let currentSeed = params.get('seed') || seedInput.value || 'yagoo-dream-01';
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

    const loadedCount = Object.keys(window.TROVE_FORGE_LOADED_MAP || {}).length;
    const totalCount = (window.TROVE_FORGE_NAMES || []).length;
    const a = currentMap.audit;
    const doorState = doorsForcedOpen === null ? '시드 기본' : (doorsForcedOpen ? '전부 열림' : '전부 닫힘');
    statusEl.textContent =
      `${currentMap.title} · 시드 "${currentMap.seed}" · ` +
      `스프라이트 ${loadedCount}/${totalCount} · 금고 구획 ${currentMap.chamberCount}곳 · ` +
      `BFS ${a.allReached ? 'OK' : 'FAIL'} (${a.reachableCount}칸 · 문밀착 ${a.unsealedDoors.length === 0 ? 'OK' : 'FAIL'} [${a.doorCount}개]) · ` +
      `금고문: ${doorState} · 보기: ${viewMode === 'overview' ? '전체 1×' : '확대 2×'}`;

    window.PORTAL_TROVE_FULL_CANVAS = renderedFull;
    window.PORTAL_TROVE_STATE = {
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
    currentSeed = seedInput.value.trim() || 'yagoo-dream-01';
    rebuild();
  });
  document.getElementById('random').addEventListener('click', () => {
    currentSeed = `yagoo-${Math.random().toString(36).slice(2, 8)}`;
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

  window.verifyTroveBatch = function (seeds) {
    const variants = ['wings', 'octavault', 'spiral'];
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

  (window.loadTroveForgeSprites ? window.loadTroveForgeSprites() : Promise.resolve()).then(() => {
    rebuild();
  });
})();
