(() => {
  'use strict';

  const TILE = 32;
  const WALL_H = 26;
  const WALL_TOP = TILE - WALL_H; // 6px unified Lamy Glacial Silver-Ice roof coping

  // Tile constants
  const T_VOID = 0;
  const T_WALL = 1;
  const T_ICEGLASS = 2; // DCSS icecave.des 'b'/'n' translucent glacial crystal observation wall (blocks movement, passes LOS!)
  const T_ICE = 3;      // Glacial frost-slate & pale ice-blue cavern floor
  const T_CELLAR = 4;   // Frost-rimmed pale cedar & sapphire sake cellar floor
  const T_CARPET = 5;   // Lamy winter sapphire & frost-white plaid runner carpet
  const T_WATER_D = 6;  // HoloWater glacial deep arctic meltwater moat
  const T_WATER_S = 7;  // HoloWater glacial shallow frost basin
  const T_DOOR_C = 8;
  const T_DOOR_O = 9;

  function isSolid(t) {
    return t === T_VOID || t === T_WALL || t === T_ICEGLASS;
  }
  function isDoor(t) {
    return t === T_DOOR_C || t === T_DOOR_O;
  }
  function isWalkable(t) {
    return t === T_ICE || t === T_CELLAR || t === T_CARPET || t === T_DOOR_C || t === T_DOOR_O;
  }

  function hashStr(s) {
    let h = 2166136261 >>> 0;
    const str = String(s || 'lamy-snow-01');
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
  // 16-bit Lamy Glacial Ice Cave & Yukiyozuki Sake Cellar Floor Caches
  // =========================================================================
  const floorCache = {};

  function buildFloorSets() {
    if (floorCache.ready) return floorCache;
    floorCache.iceDark = [];
    floorCache.iceLight = [];
    floorCache.cellar32 = [];
    floorCache.carpet32 = [];

    // Crisp glacial sapphire-slate & pale frost-blue cavern flagstones
    const darkBases = [
      ['#1d3150', '#253d63', '#152540', '#3f6291'],
      ['#1b2f4d', '#233b60', '#13233d', '#3c5e8c'],
      ['#1f3454', '#284169', '#172844', '#436799'],
      ['#1c304f', '#243c61', '#14243e', '#3e608e'],
    ];
    const lightBases = [
      ['#274166', '#31507a', '#1e3454', '#5680b5'],
      ['#253e62', '#2f4d76', '#1c3150', '#527cb0'],
      ['#29446b', '#33537f', '#203759', '#5a85ba'],
      ['#264064', '#304f78', '#1d3352', '#547eb2'],
    ];
    const makeIceStone = (bases, salt, outArr) => {
      for (let v = 0; v < 8; v++) {
        const c = document.createElement('canvas');
        c.width = TILE; c.height = TILE;
        const g = c.getContext('2d');
        const pal = bases[v % 4];
        g.fillStyle = pal[0];
        g.fillRect(0, 0, TILE, TILE);
        for (let i = 0; i < 12; i++) {
          const h = hash2(i, v, salt);
          g.fillStyle = (i & 1) ? pal[1] : pal[2];
          g.fillRect(2 + (h % 24), 2 + ((h >>> 6) % 24), 4 + ((h >>> 12) % 6), 2 + ((h >>> 16) % 4));
        }
        // Subtle diagonal glacial specular ice glints
        const gh = hash2(v, 19, salt);
        g.fillStyle = '#7bb8eb';
        g.fillRect(4 + (gh % 16), 5 + ((gh >>> 5) % 16), 3, 1);
        g.fillRect(5 + (gh % 16), 4 + ((gh >>> 5) % 16), 2, 1);

        g.fillStyle = pal[3];
        g.fillRect(1, 1, TILE - 2, 1);
        g.fillRect(1, 1, 1, TILE - 2);
        g.fillStyle = '#111e36';
        g.fillRect(0, TILE - 1, TILE, 1);
        g.fillRect(TILE - 1, 0, 1, TILE);
        outArr.push(c);
      }
    };
    makeIceStone(darkBases, 137, floorCache.iceDark);
    makeIceStone(lightBases, 263, floorCache.iceLight);

    // Frost-dusted pale glacier-blue & silver-ash sake vault parquet tiles
    const cellarBases = [
      ['#304b70', '#3b5b85', '#253c5c', '#6994c7'],
      ['#2d486c', '#385780', '#233958', '#648ec2'],
      ['#334f75', '#3e5f8a', '#284061', '#6e9acc'],
      ['#2f4a6e', '#3a5982', '#243b5a', '#6791c4'],
    ];
    for (let v = 0; v < 8; v++) {
      const c = document.createElement('canvas');
      c.width = TILE; c.height = TILE;
      const g = c.getContext('2d');
      const pal = cellarBases[v % 4];
      g.fillStyle = pal[0];
      g.fillRect(0, 0, TILE, TILE);
      for (let py = 0; py < TILE; py += 8) {
        g.fillStyle = ((py / 8 + v) & 1) ? pal[1] : pal[0];
        g.fillRect(0, py, TILE, 7);
        g.fillStyle = pal[2];
        g.fillRect(0, py + 7, TILE, 1);
      }
      for (let i = 0; i < 6; i++) {
        const h = hash2(i, v, 541);
        g.fillStyle = (i & 1) ? pal[3] : pal[2];
        g.fillRect(2 + (h % 26), 2 + ((h >>> 6) % 26), 3, 1);
      }
      g.fillStyle = '#192a45';
      g.fillRect(0, TILE - 1, TILE, 1);
      g.fillRect(TILE - 1, 0, 1, TILE);
      floorCache.cellar32.push(c);
    }

    // Lamy signature sapphire-periwinkle & frost-plaid winter runner carpet
    const carpetBases = [
      ['#2c5594', '#3969b0', '#214278', '#6da9e6'],
      ['#29518e', '#3665aa', '#1f3e72', '#68a4e0'],
      ['#2f599a', '#3d6eb6', '#24467e', '#73afec'],
      ['#2b5391', '#3867ad', '#204075', '#6aa6e3'],
    ];
    for (let v = 0; v < 8; v++) {
      const c = document.createElement('canvas');
      c.width = TILE; c.height = TILE;
      const g = c.getContext('2d');
      const pal = carpetBases[v % 4];
      g.fillStyle = pal[0];
      g.fillRect(0, 0, TILE, TILE);
      // Soft blue tartan / plaid weave motif (Lamy & Yukimin signature!)
      g.fillStyle = pal[1];
      g.fillRect(0, 8, TILE, 4);
      g.fillRect(0, 22, TILE, 4);
      g.fillRect(8, 0, 4, TILE);
      g.fillRect(22, 0, 4, TILE);
      g.fillStyle = pal[3];
      g.fillRect(0, 10, TILE, 1);
      g.fillRect(10, 0, 1, TILE);
      g.fillStyle = pal[2];
      g.fillRect(0, 20, TILE, 1);
      g.fillRect(20, 0, 1, TILE);
      // Tiny subtle frost-white cross weave intersection glint
      g.fillStyle = '#c8e9ff';
      g.fillRect(10, 10, 1, 1);
      g.fillRect(24, 24, 1, 1);
      g.fillStyle = '#173059';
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

  // Build an enclosed DCSS Ice Cave crystal viewing chamber (T_ICEGLASS perimeter + T_WALL corner pillars + T_CELLAR interior)
  function buildCrystalChamber(g, x0, y0, x1, y1) {
    for (let x = x0; x <= x1; x++) { g[y0][x] = T_ICEGLASS; g[y1][x] = T_ICEGLASS; }
    for (let y = y0; y <= y1; y++) { g[y][x0] = T_ICEGLASS; g[y][x1] = T_ICEGLASS; }
    g[y0][x0] = T_WALL; g[y0][x1] = T_WALL;
    g[y1][x0] = T_WALL; g[y1][x1] = T_WALL;
    fillRect(g, x0 + 1, y0 + 1, x1 - 1, y1 - 1, T_CELLAR);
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
            if (nt !== T_VOID && nt !== T_WALL && nt !== T_ICEGLASS) {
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
    const bar = (x, y) => x >= 0 && y >= 0 && x < w && y < h && (g[y][x] === T_WALL || g[y][x] === T_ICEGLASS || isDoor(g[y][x]));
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
  // 3 DISTINCT NON-RECTANGULAR LAMY ICE CAVE SILHOUETTES (DCSS icecave.des)
  // =========================================================================

  // --- VARIANT 1: SNOWFLAKE CRYSTAL STATUE GARDEN (51x43 · DCSS snowflake + statue_garden_transporter) ---
  function buildSnowflakeVariant(rng) {
    const w = 51, h = 43;
    const g = createGrid(w, h, T_VOID);
    const cx = 25;

    // 1. North Protruding Snowflake Crown Arrival Grotto (terraced crystal apex)
    fillRect(g, 19, 2, 31, 3, T_ICE);
    fillRect(g, 16, 4, 34, 8, T_ICE);

    // 2. Upper Snowflake Diagonal Wings (NW & NE terraced tips)
    fillRect(g, 7, 9, 43, 17, T_ICE);
    fillRect(g, 4, 11, 6, 15, T_ICE);
    fillRect(g, 44, 11, 46, 15, T_ICE);

    // 3. Widest Equatorial Snowflake Belt (x=2..48, y=18..28) with glacial fjords
    fillRect(g, 7, 18, 43, 28, T_ICE);
    fillRect(g, 2, 19, 5, 27, T_WATER_D);
    fillRect(g, 5, 19, 6, 27, T_WATER_S);
    fillRect(g, 45, 19, 48, 27, T_WATER_D);
    fillRect(g, 44, 19, 45, 27, T_WATER_S);

    // 4. Lower Snowflake Wings (SW & SE terraced alcoves)
    fillRect(g, 6, 29, 44, 34, T_ICE);
    fillRect(g, 13, 35, 37, 35, T_ICE);

    // 5. Protruding South Grand Yukiyozuki Master Sake Shrine (terraced crystal base)
    fillRect(g, 16, 35, 34, 38, T_CELLAR);
    fillRect(g, 18, 39, 32, 40, T_CELLAR);

    // 6. Lamy Winter-Plaid Sapphire Runner Carpets
    fillRect(g, 24, 3, 26, 39, T_CARPET);
    fillRect(g, 8, 22, 42, 24, T_CARPET);
    fillRect(g, 21, 36, 29, 39, T_CARPET);

    // 7. Central Octagonal Glacial Reflecting Pools framing the Statue Island (x=22..28, y=21..25)
    fillRect(g, 16, 19, 20, 21, T_WATER_S);
    fillRect(g, 30, 19, 34, 21, T_WATER_S);
    fillRect(g, 16, 25, 20, 27, T_WATER_S);
    fillRect(g, 30, 25, 34, 27, T_WATER_S);
    fillRect(g, 22, 21, 28, 25, T_CELLAR);

    // 8. Four Enclosed Translucent-Crystal Sake Vault Chambers (with BOTH H-doors & V-doors!)
    // NW Sake Vault (x=8..20, y=10..17)
    buildCrystalChamber(g, 8, 10, 20, 17);
    g[10][14] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C; // H-door north
    g[14][20] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C; // V-door east

    // NE Sake Vault (x=30..42, y=10..17)
    buildCrystalChamber(g, 30, 10, 42, 17);
    g[10][36] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C; // H-door north
    g[14][30] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C; // V-door west

    // SW Cryo-Storage Vault (x=8..19, y=29..34)
    buildCrystalChamber(g, 8, 29, 19, 34);
    g[29][13] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C; // H-door north
    g[32][19] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C; // V-door east

    // SE Cryo-Storage Vault (x=31..42, y=29..34)
    buildCrystalChamber(g, 31, 29, 42, 34);
    g[29][37] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C; // H-door north
    g[32][31] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C; // V-door west

    // South Yukiyozuki Master Shrine Crystal Front Wall & Grand Arched Door (y=34)
    for (let x = 16; x <= 34; x++) g[34][x] = T_ICEGLASS;
    g[34][16] = T_WALL; g[34][19] = T_WALL; g[34][22] = T_WALL;
    g[34][28] = T_WALL; g[34][31] = T_WALL; g[34][34] = T_WALL;
    g[34][cx] = T_DOOR_C; // Hero closed cellar door (can toggle!)

    enclosePerimeter(g);

    const arrival = { x: cx, y: 5 };
    const exits = [
      { x: cx, y: 3, label: 'early' },
      { x: cx, y: 40, label: 'vault' },
    ];
    const props = [];
    const wallProps = [];
    const floorPads = [];
    const lights = [];
    const lootTargets = [];

    // North Arrival Grotto: Official Lamy + Daifuku + Yukimin + Snow Benches
    props.push({ name: 'ice_lamy_default_statue', tx: 19.4, ty: 6.4, anchor: 'grounded' });
    lights.push({ kind: 'ice', x: 19.4 * TILE, y: 5.4 * TILE });
    props.push({ name: 'ice_daifuku_statue', tx: 31.6, ty: 6.4, anchor: 'grounded' });
    lights.push({ kind: 'ice', x: 31.6 * TILE, y: 5.4 * TILE });
    props.push({ name: 'ice_snow_bench', tx: 19.6, ty: 8.6, anchor: 'grounded' });
    props.push({ name: 'ice_snow_bench', tx: 31.4, ty: 8.6, anchor: 'grounded' });
    props.push({ name: 'ice_snowflake_lamp', tx: 22.2, ty: 4.8, anchor: 'grounded' });
    lights.push({ kind: 'warm', x: 22.2 * TILE, y: 3.6 * TILE, groundY: 4.8 * TILE });
    props.push({ name: 'ice_snowflake_lamp', tx: 28.8, ty: 4.8, anchor: 'grounded' });
    lights.push({ kind: 'warm', x: 28.8 * TILE, y: 3.6 * TILE, groundY: 4.8 * TILE });

    // NW Crystal Sake Vault (x=9..19, y=11..16): Cedar Barrel Rack + Yukimin Trio + Ice Crystal Statue + Frost Chest
    props.push({ name: 'ice_sake_barrel_rack', tx: 12.2, ty: 13.6, anchor: 'grounded' });
    props.push({ name: 'ice_crystal_statue', tx: 17.8, ty: 13.6, anchor: 'grounded' });
    lights.push({ kind: 'ice', x: 17.8 * TILE, y: 12.6 * TILE });
    props.push({ name: 'ice_yukimin_trio', tx: 12.4, ty: 16.4, anchor: 'grounded' });
    props.push({ name: 'ice_frost_chest', tx: 17.4, ty: 16.4, anchor: 'grounded' });
    lootTargets.push({ x: 16, y: 15 });

    // NE Crystal Sake Vault (x=31..41, y=11..16): Sake Chiller + Tasting Bar + Yukimin Statue + Frost Chest
    props.push({ name: 'ice_sake_chiller', tx: 33.8, ty: 13.6, anchor: 'grounded' });
    lights.push({ kind: 'chiller', x: 33.8 * TILE, y: 12.8 * TILE });
    props.push({ name: 'ice_tasting_bar', tx: 38.8, ty: 13.6, anchor: 'grounded' });
    lights.push({ kind: 'warm', x: 38.8 * TILE, y: 12.8 * TILE, groundY: 13.6 * TILE });
    props.push({ name: 'ice_yukimin_statue', tx: 38.6, ty: 16.4, anchor: 'grounded' });
    props.push({ name: 'ice_frost_chest', tx: 33.4, ty: 16.4, anchor: 'grounded' });
    lootTargets.push({ x: 35, y: 15 });

    // Outer West & East Snowflake Wing Tips
    props.push({ name: 'ice_sake_crate', tx: 5.5, ty: 13.4, anchor: 'grounded' });
    props.push({ name: 'ice_sake_crate', tx: 45.5, ty: 13.4, anchor: 'grounded' });

    // Central Octagonal Statue Island (x=22..28, y=21..25): DCSS Orange Crystal Statue + Twin Glacial Ice Statues!
    props.push({ name: 'ice_orange_crystal_statue', tx: cx + 0.5, ty: 23.6, anchor: 'grounded' });
    lights.push({ kind: 'amber', x: (cx + 0.5) * TILE, y: 22.6 * TILE });
    props.push({ name: 'ice_crystal_statue', tx: 22.8, ty: 22.8, anchor: 'grounded' });
    lights.push({ kind: 'ice', x: 22.8 * TILE, y: 21.8 * TILE });
    props.push({ name: 'ice_crystal_statue', tx: 28.2, ty: 22.8, anchor: 'grounded' });
    lights.push({ kind: 'ice', x: 28.2 * TILE, y: 21.8 * TILE });

    // West & East Lakeside Promenades (x=9..14 & x=36..41)
    props.push({ name: 'ice_tasting_bar', tx: 10.6, ty: 21.2, anchor: 'grounded' });
    lights.push({ kind: 'warm', x: 10.6 * TILE, y: 20.4 * TILE, groundY: 21.2 * TILE });
    props.push({ name: 'ice_sake_barrel_rack', tx: 40.4, ty: 21.2, anchor: 'grounded' });
    props.push({ name: 'ice_yukimin_statue', tx: 10.6, ty: 26.8, anchor: 'grounded' });
    props.push({ name: 'ice_daifuku_statue', tx: 40.4, ty: 26.8, anchor: 'grounded' });

    // SW & SE Cryo-Storage Vaults (x=9..18 & x=32..41, y=30..33)
    props.push({ name: 'ice_sake_barrel_rack', tx: 12.0, ty: 32.8, anchor: 'grounded' });
    props.push({ name: 'ice_frost_chest', tx: 16.8, ty: 33.2, anchor: 'grounded' });
    props.push({ name: 'ice_sake_crate', tx: 16.8, ty: 31.4, anchor: 'grounded' });
    lootTargets.push({ x: 15, y: 32 });

    props.push({ name: 'ice_sake_chiller', tx: 38.8, ty: 32.8, anchor: 'grounded' });
    lights.push({ kind: 'chiller', x: 38.8 * TILE, y: 32.0 * TILE });
    props.push({ name: 'ice_frost_chest', tx: 34.2, ty: 33.2, anchor: 'grounded' });
    props.push({ name: 'ice_sake_crate', tx: 34.2, ty: 31.4, anchor: 'grounded' });
    lootTargets.push({ x: 36, y: 32 });

    // South Protruding Yukiyozuki Master Shrine (x=17..33, y=35..40)
    props.push({ name: 'ice_yukiyozuki_altar', tx: cx + 0.5, ty: 37.8, anchor: 'grounded' });
    lights.push({ kind: 'hero', x: (cx + 0.5) * TILE, y: 37.0 * TILE });
    props.push({ name: 'ice_lamy_default_statue', tx: 19.2, ty: 37.6, anchor: 'grounded' });
    lights.push({ kind: 'ice', x: 19.2 * TILE, y: 36.6 * TILE });
    props.push({ name: 'ice_lamy_kimono_statue', tx: 31.8, ty: 37.6, anchor: 'grounded' });
    lights.push({ kind: 'warm', x: 31.8 * TILE, y: 36.6 * TILE, groundY: 37.6 * TILE });
    props.push({ name: 'ice_daifuku_statue', tx: 22.0, ty: 39.8, anchor: 'grounded' });
    props.push({ name: 'ice_yukimin_statue', tx: 29.0, ty: 39.8, anchor: 'grounded' });
    props.push({ name: 'ice_frost_chest', tx: 18.8, ty: 39.8, anchor: 'grounded' });
    props.push({ name: 'ice_frost_chest', tx: 32.2, ty: 39.8, anchor: 'grounded' });
    lootTargets.push({ x: 20, y: 39 }, { x: 30, y: 39 });

    // DCSS Glacial Transporter Pads & Freezing Vapour Vents (kept strictly clear of tall props!)
    const warpCoords = [[22, 14], [28, 14], [23, 25], [27, 25]];
    for (const [wx, wy] of warpCoords) {
      floorPads.push({ kind: 'warp', x: wx, y: wy });
      lights.push({ kind: 'warp', x: (wx + 0.5) * TILE, y: (wy + 0.5) * TILE });
    }
    const vapourCoords = [[14, 23], [36, 23], [22, 31], [28, 31], [25, 17]];
    for (const [vx, vy] of vapourCoords) {
      floorPads.push({ kind: 'vapour', x: vx, y: vy });
      lights.push({ kind: 'vapour', x: (vx + 0.5) * TILE, y: (vy + 0.5) * TILE });
    }

    // Glacial Cold-Flame Braziers & Warm Snowflake Lamps
    const braziers = [[15.0, 19.6], [36.0, 19.6], [15.0, 27.6], [36.0, 27.6]];
    for (const [bx, by] of braziers) {
      props.push({ name: 'ice_icicle_brazier', tx: bx, ty: by, anchor: 'grounded' });
      lights.push({ kind: 'frostfire', x: bx * TILE, y: (by - 1.1) * TILE, groundY: by * TILE });
    }
    const lamps = [[22.4, 30.2], [28.6, 30.2], [17.4, 36.6], [33.6, 36.6]];
    for (const [lx, ly] of lamps) {
      props.push({ name: 'ice_snowflake_lamp', tx: lx, ty: ly, anchor: 'grounded' });
      lights.push({ kind: 'warm', x: lx * TILE, y: (ly - 1.2) * TILE, groundY: ly * TILE });
    }

    // Wall-mounted Hololive Snowflake Crests & Warm Crystal Sconces (strictly on T_WALL above walkable floor!)
    wallProps.push({ name: 'ice_wall_holo_crest', tx: cx, ty: 1 });
    wallProps.push({ name: 'ice_wall_sconce', tx: 20, ty: 1 });
    wallProps.push({ name: 'ice_wall_sconce', tx: 30, ty: 1 });
    wallProps.push({ name: 'ice_wall_sconce', tx: 19, ty: 34 });
    wallProps.push({ name: 'ice_wall_sconce', tx: 31, ty: 34 });
    wallProps.push({ name: 'ice_wall_holo_crest', tx: 22, ty: 34 });
    wallProps.push({ name: 'ice_wall_holo_crest', tx: 28, ty: 34 });

    return {
      variant: 'snowflake',
      title: '1. 눈꽃 결정 석상 정원 (51×43 · DCSS snowflake + statue_garden 6방향 눈꽃 빙주 회랑)',
      w, h, grid: g, arrival, exits, props, wallProps, floorPads, lights,
      lootTargets,
      vaultCount: 5,
      focusHero: { x: cx + 0.5, y: 37.5 },
      focusExhibit: { x: 25.0, y: 15.0 },
    };
  }

  // --- VARIANT 2: LONG HORIZONTAL WINDING GLACIAL CAVERNS (66x27 · DCSS ice_cave_caverns_01/02) ---
  function buildCavernVariant(rng) {
    const w = 66, h = 27;
    const g = createGrid(w, h, T_VOID);

    // 1. West Tight Glacial Entry Cleft (terraced western apex)
    fillRect(g, 4, 3, 8, 3, T_ICE);
    fillRect(g, 2, 4, 9, 10, T_ICE);

    // 2. Upper Winding 2-3 Tile Glacial Tunnel (West -> North Fjord -> Mid Crystal Alcove -> East)
    fillRect(g, 9, 6, 17, 8, T_ICE);
    fillRect(g, 15, 3, 27, 5, T_ICE);
    fillRect(g, 25, 4, 34, 6, T_ICE);
    // Glacial meltwater fjord separating upper & mid tunnels
    fillRect(g, 21, 7, 32, 9, T_WATER_D);
    fillRect(g, 21, 7, 32, 7, T_WATER_S);

    // 3. Narrow Central Vertical Rift Connector (x=18..19, y=6..17 — tight ice chimney shortcut!)
    fillRect(g, 18, 6, 19, 17, T_ICE);

    // 4. Lower Winding 3-Tile Glacial Tunnel (South Throat -> SW Underground Pool -> Tasting Cove -> Statue Rift)
    fillRect(g, 5, 10, 7, 17, T_ICE);
    fillRect(g, 5, 17, 17, 20, T_ICE);
    // SW Glacial Pool Cove
    fillRect(g, 7, 21, 14, 24, T_WATER_D);
    fillRect(g, 7, 21, 14, 21, T_WATER_S);
    fillRect(g, 14, 21, 14, 24, T_WATER_S);
    // Cozy Lakeside Tasting Pocket
    fillRect(g, 15, 17, 26, 23, T_ICE);
    // Narrow Mid-South Choke into Ice Statue Pocket
    fillRect(g, 26, 17, 30, 19, T_ICE);
    fillRect(g, 29, 13, 38, 20, T_ICE);
    // Lower-East Narrow Tunnel curving around Glacial Pool into East Vault
    fillRect(g, 36, 19, 49, 22, T_ICE);
    fillRect(g, 41, 15, 48, 18, T_WATER_D);
    fillRect(g, 41, 15, 48, 15, T_WATER_S);
    fillRect(g, 41, 18, 48, 18, T_WATER_S);

    // 5. Mid-North Enclosed Crystal Sake-Stash Alcove (x=34..45, y=2..10) + Upper-East Tunnel
    fillRect(g, 34, 2, 45, 10, T_CELLAR);
    fillRect(g, 38, 11, 52, 13, T_ICE);
    fillRect(g, 48, 13, 52, 22, T_ICE);

    // 6. East Protruding Deep Yukiyozuki Frost Sanctum (x=52..63, y=6..21 + terraced nose x=64, y=10..17)
    fillRect(g, 52, 6, 63, 21, T_CELLAR);
    fillRect(g, 62, 10, 64, 17, T_CELLAR);

    // 7. Continuous Narrow Lamy Winter-Plaid Tunnel Trail
    fillRect(g, 4, 6, 16, 7, T_CARPET);
    fillRect(g, 16, 4, 33, 5, T_CARPET);
    fillRect(g, 40, 11, 51, 12, T_CARPET);
    fillRect(g, 53, 11, 64, 14, T_CARPET);
    fillRect(g, 57, 9, 59, 19, T_CARPET);

    // 8. Translucent Crystal Enclosures (BOTH H-doors & V-doors cleanly sealed!)
    buildCrystalChamber(g, 34, 2, 45, 10);
    // Solid exterior wall on north roof of Mid-North alcove
    for (let x = 34; x <= 45; x++) g[2][x] = T_WALL;
    for (let y = 2; y <= 10; y++) g[y][45] = T_WALL;
    g[5][34] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C;  // V-door west from upper tunnel
    g[10][40] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C; // H-door south into upper-east tunnel

    // East Sanctum Crystal Partition Wall (x=52, solid stone facing void y=6..10, crystal facing tunnel y=11..21!)
    for (let y = 6; y <= 10; y++) g[y][52] = T_WALL;
    for (let y = 11; y <= 21; y++) g[y][52] = T_ICEGLASS;
    g[15][52] = T_WALL; g[21][52] = T_WALL;
    g[12][52] = T_DOOR_C;                           // Hero V-door from upper tunnel
    g[19][52] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C; // V-door from lower tunnel

    enclosePerimeter(g);

    const arrival = { x: 5, y: 7 };
    const exits = [
      { x: 4, y: 4, label: 'early' },
      { x: 63, y: 13, label: 'vault' },
    ];
    const props = [];
    const wallProps = [];
    const floorPads = [];
    const lights = [];
    const lootTargets = [];

    // West Entry Cleft
    props.push({ name: 'ice_daifuku_statue', tx: 8.0, ty: 6.4, anchor: 'grounded' });
    lights.push({ kind: 'ice', x: 8.0 * TILE, y: 5.4 * TILE });
    props.push({ name: 'ice_snowflake_lamp', tx: 3.4, ty: 6.8, anchor: 'grounded' });
    lights.push({ kind: 'warm', x: 3.4 * TILE, y: 5.6 * TILE, groundY: 6.8 * TILE });
    props.push({ name: 'ice_sake_crate', tx: 8.2, ty: 9.8, anchor: 'grounded' });

    // Upper Fjord Tunnel Rim
    props.push({ name: 'ice_icicle_brazier', tx: 22.0, ty: 4.8, anchor: 'grounded' });
    lights.push({ kind: 'frostfire', x: 22.0 * TILE, y: 3.7 * TILE, groundY: 4.8 * TILE });
    props.push({ name: 'ice_icicle_brazier', tx: 30.6, ty: 5.4, anchor: 'grounded' });
    lights.push({ kind: 'frostfire', x: 30.6 * TILE, y: 4.3 * TILE, groundY: 5.4 * TILE });

    // Mid-North Crystal Sake Cache (x=35..44, y=3..9)
    props.push({ name: 'ice_sake_barrel_rack', tx: 38.0, ty: 5.8, anchor: 'grounded' });
    props.push({ name: 'ice_sake_chiller', tx: 42.8, ty: 6.0, anchor: 'grounded' });
    lights.push({ kind: 'chiller', x: 42.8 * TILE, y: 5.2 * TILE });
    props.push({ name: 'ice_yukimin_trio', tx: 38.4, ty: 9.2, anchor: 'grounded' });
    props.push({ name: 'ice_frost_chest', tx: 43.2, ty: 9.2, anchor: 'grounded' });
    lootTargets.push({ x: 40, y: 8 });

    // SW Lakeside Tasting Cove (x=15..26, y=17..23)
    props.push({ name: 'ice_tasting_bar', tx: 21.6, ty: 20.4, anchor: 'grounded' });
    lights.push({ kind: 'warm', x: 21.6 * TILE, y: 19.6 * TILE, groundY: 20.4 * TILE });
    props.push({ name: 'ice_snow_bench', tx: 21.6, ty: 23.2, anchor: 'grounded' });
    props.push({ name: 'ice_yukimin_statue', tx: 16.8, ty: 20.4, anchor: 'grounded' });
    props.push({ name: 'ice_frost_chest', tx: 16.6, ty: 23.0, anchor: 'grounded' });
    props.push({ name: 'ice_snowflake_lamp', tx: 25.0, ty: 19.4, anchor: 'grounded' });
    lights.push({ kind: 'warm', x: 25.0 * TILE, y: 18.2 * TILE, groundY: 19.4 * TILE });
    lootTargets.push({ x: 18, y: 22 });

    // Mid-South Ice Statue Rift (x=29..38, y=13..20)
    props.push({ name: 'ice_orange_crystal_statue', tx: 33.8, ty: 17.6, anchor: 'grounded' });
    lights.push({ kind: 'amber', x: 33.8 * TILE, y: 16.6 * TILE });
    props.push({ name: 'ice_crystal_statue', tx: 30.8, ty: 16.8, anchor: 'grounded' });
    lights.push({ kind: 'ice', x: 30.8 * TILE, y: 15.8 * TILE });
    props.push({ name: 'ice_crystal_statue', tx: 36.8, ty: 16.8, anchor: 'grounded' });
    lights.push({ kind: 'ice', x: 36.8 * TILE, y: 15.8 * TILE });

    // Lower-East Approach Sake Stash
    props.push({ name: 'ice_sake_crate', tx: 42.5, ty: 21.6, anchor: 'grounded' });
    props.push({ name: 'ice_icicle_brazier', tx: 49.5, ty: 15.8, anchor: 'grounded' });
    lights.push({ kind: 'frostfire', x: 49.5 * TILE, y: 14.7 * TILE, groundY: 15.8 * TILE });

    // East Protruding Deep Yukiyozuki Frost Sanctum (x=53..63, y=7..20)
    props.push({ name: 'ice_yukiyozuki_altar', tx: 58.5, ty: 14.2, anchor: 'grounded' });
    lights.push({ kind: 'hero', x: 58.5 * TILE, y: 13.4 * TILE });
    props.push({ name: 'ice_lamy_default_statue', tx: 55.2, ty: 11.4, anchor: 'grounded' });
    lights.push({ kind: 'ice', x: 55.2 * TILE, y: 10.4 * TILE });
    props.push({ name: 'ice_lamy_kimono_statue', tx: 61.8, ty: 11.4, anchor: 'grounded' });
    lights.push({ kind: 'warm', x: 61.8 * TILE, y: 10.4 * TILE, groundY: 11.4 * TILE });
    props.push({ name: 'ice_daifuku_statue', tx: 55.2, ty: 17.6, anchor: 'grounded' });
    props.push({ name: 'ice_yukimin_statue', tx: 61.8, ty: 17.6, anchor: 'grounded' });
    props.push({ name: 'ice_frost_chest', tx: 55.0, ty: 20.6, anchor: 'grounded' });
    props.push({ name: 'ice_frost_chest', tx: 61.8, ty: 20.6, anchor: 'grounded' });
    props.push({ name: 'ice_snowflake_lamp', tx: 54.4, ty: 8.6, anchor: 'grounded' });
    lights.push({ kind: 'warm', x: 54.4 * TILE, y: 7.4 * TILE, groundY: 8.6 * TILE });
    props.push({ name: 'ice_snowflake_lamp', tx: 62.4, ty: 8.6, anchor: 'grounded' });
    lights.push({ kind: 'warm', x: 62.4 * TILE, y: 7.4 * TILE, groundY: 8.6 * TILE });
    lootTargets.push({ x: 56, y: 19 }, { x: 60, y: 19 });

    // Tight Tunnel Freezing Vapour Bottlenecks & Transporter Shortcuts
    const warpCoords = [[12, 7], [49, 12]];
    for (const [wx, wy] of warpCoords) {
      floorPads.push({ kind: 'warp', x: wx, y: wy });
      lights.push({ kind: 'warp', x: (wx + 0.5) * TILE, y: (wy + 0.5) * TILE });
    }
    const vapourCoords = [[18, 11], [6, 14], [27, 18], [45, 12], [46, 20]];
    for (const [vx, vy] of vapourCoords) {
      floorPads.push({ kind: 'vapour', x: vx, y: vy });
      lights.push({ kind: 'vapour', x: (vx + 0.5) * TILE, y: (vy + 0.5) * TILE });
    }

    wallProps.push({ name: 'ice_wall_holo_crest', tx: 6, ty: 2 });
    wallProps.push({ name: 'ice_wall_holo_crest', tx: 39, ty: 2 });
    wallProps.push({ name: 'ice_wall_sconce', tx: 36, ty: 2 });
    wallProps.push({ name: 'ice_wall_sconce', tx: 42, ty: 2 });
    wallProps.push({ name: 'ice_wall_holo_crest', tx: 58, ty: 5 });
    wallProps.push({ name: 'ice_wall_sconce', tx: 55, ty: 5 });
    wallProps.push({ name: 'ice_wall_sconce', tx: 61, ty: 5 });

    return {
      variant: 'cavern',
      title: '2. 만년설 빙하 협곡 동굴 (66×27 · DCSS ice_cave_caverns 좁고 긴 가로 빙하 터널 + 심층 설야월 성소)',
      w, h, grid: g, arrival, exits, props, wallProps, floorPads, lights,
      lootTargets,
      vaultCount: 4,
      focusHero: { x: 58.0, y: 14.0 },
      focusExhibit: { x: 39.5, y: 7.0 },
    };
  }

  // --- VARIANT 3: TALL NARROW VERTICAL YUKIYOZUKI CRYO-CRYPT (29x55 · DCSS ice_cave_tombish) ---
  function buildCellarVariant(rng) {
    const w = 29, h = 55;
    const g = createGrid(w, h, T_VOID);
    const cx = 14;

    // 1. Narrow Protruding North Arrival Pocket (terraced top)
    fillRect(g, 11, 2, 17, 3, T_ICE);
    fillRect(g, 9, 4, 19, 8, T_ICE);

    // 2. Tight 3-Tile Glacial Crevasse Throat (y=10..15 — authentic ice_cave_tombish bottleneck!)
    fillRect(g, 13, 10, 15, 15, T_ICE);

    // 3. Mid-Upper Compact Octagonal Ice-Statue Hall (y=16..24)
    fillRect(g, 9, 16, 19, 16, T_ICE);
    fillRect(g, 6, 17, 22, 23, T_ICE);
    fillRect(g, 9, 24, 19, 24, T_ICE);

    // 4. Long Narrow Twin-Alcove Sake-Aging Crypt Nave (x=12..16, y=25..43 + 4 crystal cells x=4..11 & x=17..24)
    fillRect(g, 12, 25, 16, 43, T_ICE);
    fillRect(g, 4, 26, 11, 41, T_CELLAR);
    fillRect(g, 17, 26, 24, 41, T_CELLAR);

    // 5. Protruding South Royal Yukiyozuki Master Vault (y=45..52, terraced crystal base)
    fillRect(g, 6, 45, 22, 50, T_CELLAR);
    fillRect(g, 9, 51, 19, 52, T_CELLAR);

    // 6. Continuous Narrow Vertical Sapphire-Plaid Spine Carpet
    fillRect(g, 13, 3, 15, 51, T_CARPET);
    fillRect(g, 11, 47, 17, 50, T_CARPET);

    // 7. North Arrival Crystal Threshold & H-Door (y=9)
    for (let x = 9; x <= 19; x++) g[9][x] = T_ICEGLASS;
    g[9][9] = T_WALL; g[9][12] = T_WALL; g[9][16] = T_WALL; g[9][19] = T_WALL;
    g[9][cx] = rng() < 0.5 ? T_DOOR_O : T_DOOR_C;

    // 8. Pure Shallow Glacial Reflecting Basins inside Octagonal Hall
    fillRect(g, 7, 18, 9, 22, T_WATER_S);
    fillRect(g, 19, 18, 21, 22, T_WATER_S);

    // 9. Four Symmetrical Narrow Locked Crystal Sake-Aging Crypt Cells (H-doors & V-doors!)
    // NW & SW West Wing Cells sharing divider y=33
    buildCrystalChamber(g, 4, 26, 11, 33);
    buildCrystalChamber(g, 4, 33, 11, 41);
    for (let y = 26; y <= 41; y++) g[y][4] = T_WALL;
    for (let x = 4; x <= 11; x++) { g[26][x] = T_WALL; g[41][x] = T_WALL; }
    g[29][11] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C; // V-door east NW
    g[37][11] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C; // V-door east SW
    g[33][8] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C;  // H-door between NW & SW cells

    // NE & SE East Wing Cells sharing divider y=33
    buildCrystalChamber(g, 17, 26, 24, 33);
    buildCrystalChamber(g, 17, 33, 24, 41);
    for (let y = 26; y <= 41; y++) g[y][24] = T_WALL;
    for (let x = 17; x <= 24; x++) { g[26][x] = T_WALL; g[41][x] = T_WALL; }
    g[29][17] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C; // V-door west NE
    g[37][17] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C; // V-door west SE
    g[33][20] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C; // H-door between NE & SE cells

    // 10. South Royal Vault Crystal Front Wall & Grand H-Door (y=44)
    for (let x = 6; x <= 22; x++) g[44][x] = T_ICEGLASS;
    g[44][6] = T_WALL; g[44][10] = T_WALL; g[44][18] = T_WALL; g[44][22] = T_WALL;
    g[44][cx] = T_DOOR_C;

    enclosePerimeter(g);

    const arrival = { x: cx, y: 5 };
    const exits = [
      { x: cx, y: 3, label: 'early' },
      { x: cx, y: 52, label: 'vault' },
    ];
    const props = [];
    const wallProps = [];
    const floorPads = [];
    const lights = [];
    const lootTargets = [];

    // North Arrival Pocket
    props.push({ name: 'ice_daifuku_statue', tx: 10.6, ty: 6.4, anchor: 'grounded' });
    props.push({ name: 'ice_yukimin_statue', tx: 18.4, ty: 6.4, anchor: 'grounded' });
    props.push({ name: 'ice_snowflake_lamp', tx: 11.8, ty: 4.8, anchor: 'grounded' });
    lights.push({ kind: 'warm', x: 11.8 * TILE, y: 3.6 * TILE, groundY: 4.8 * TILE });
    props.push({ name: 'ice_snowflake_lamp', tx: 17.2, ty: 4.8, anchor: 'grounded' });
    lights.push({ kind: 'warm', x: 17.2 * TILE, y: 3.6 * TILE, groundY: 4.8 * TILE });

    // Mid-Upper Compact Octagonal Ice-Statue Hall
    props.push({ name: 'ice_orange_crystal_statue', tx: cx + 0.5, ty: 20.8, anchor: 'grounded' });
    lights.push({ kind: 'amber', x: (cx + 0.5) * TILE, y: 19.8 * TILE });
    props.push({ name: 'ice_crystal_statue', tx: 11.4, ty: 19.8, anchor: 'grounded' });
    lights.push({ kind: 'ice', x: 11.4 * TILE, y: 18.8 * TILE });
    props.push({ name: 'ice_crystal_statue', tx: 17.6, ty: 19.8, anchor: 'grounded' });
    lights.push({ kind: 'ice', x: 17.6 * TILE, y: 18.8 * TILE });
    props.push({ name: 'ice_icicle_brazier', tx: 10.2, ty: 24.0, anchor: 'grounded' });
    lights.push({ kind: 'frostfire', x: 10.2 * TILE, y: 22.9 * TILE, groundY: 24.0 * TILE });
    props.push({ name: 'ice_icicle_brazier', tx: 18.8, ty: 24.0, anchor: 'grounded' });
    lights.push({ kind: 'frostfire', x: 18.8 * TILE, y: 22.9 * TILE, groundY: 24.0 * TILE });

    // NW Sake Barrel Cell (x=5..10, y=27..32)
    props.push({ name: 'ice_sake_barrel_rack', tx: 7.6, ty: 29.6, anchor: 'grounded' });
    props.push({ name: 'ice_frost_chest', tx: 6.4, ty: 32.4, anchor: 'grounded' });
    props.push({ name: 'ice_sake_crate', tx: 9.4, ty: 32.4, anchor: 'grounded' });
    lootTargets.push({ x: 8, y: 31 });

    // NE Crystal Sake Chiller Cell (x=18..23, y=27..32)
    props.push({ name: 'ice_sake_chiller', tx: 21.0, ty: 29.6, anchor: 'grounded' });
    lights.push({ kind: 'chiller', x: 21.0 * TILE, y: 28.8 * TILE });
    props.push({ name: 'ice_frost_chest', tx: 22.2, ty: 32.4, anchor: 'grounded' });
    props.push({ name: 'ice_sake_crate', tx: 19.2, ty: 32.4, anchor: 'grounded' });
    lootTargets.push({ x: 20, y: 31 });

    // SW Tasting Alcove Cell (x=5..10, y=34..40)
    props.push({ name: 'ice_tasting_bar', tx: 7.8, ty: 37.2, anchor: 'grounded' });
    lights.push({ kind: 'warm', x: 7.8 * TILE, y: 36.4 * TILE, groundY: 37.2 * TILE });
    props.push({ name: 'ice_snow_bench', tx: 7.8, ty: 40.2, anchor: 'grounded' });
    lootTargets.push({ x: 8, y: 38 });

    // SE Yukimin Sake Cell (x=18..23, y=34..40)
    props.push({ name: 'ice_sake_barrel_rack', tx: 21.0, ty: 37.0, anchor: 'grounded' });
    props.push({ name: 'ice_yukimin_trio', tx: 21.0, ty: 40.4, anchor: 'grounded' });
    lootTargets.push({ x: 20, y: 38 });

    // South Protruding Royal Yukiyozuki Master Vault (x=6..22, y=45..52)
    props.push({ name: 'ice_yukiyozuki_altar', tx: cx + 0.5, ty: 48.8, anchor: 'grounded' });
    lights.push({ kind: 'hero', x: (cx + 0.5) * TILE, y: 48.0 * TILE });
    props.push({ name: 'ice_lamy_kimono_statue', tx: 8.6, ty: 48.6, anchor: 'grounded' });
    lights.push({ kind: 'warm', x: 8.6 * TILE, y: 47.6 * TILE, groundY: 48.6 * TILE });
    props.push({ name: 'ice_lamy_default_statue', tx: 20.4, ty: 48.6, anchor: 'grounded' });
    lights.push({ kind: 'ice', x: 20.4 * TILE, y: 47.6 * TILE });
    props.push({ name: 'ice_daifuku_statue', tx: 11.0, ty: 51.4, anchor: 'grounded' });
    props.push({ name: 'ice_yukimin_statue', tx: 18.0, ty: 51.4, anchor: 'grounded' });
    props.push({ name: 'ice_frost_chest', tx: 8.0, ty: 51.4, anchor: 'grounded' });
    props.push({ name: 'ice_frost_chest', tx: 21.0, ty: 51.4, anchor: 'grounded' });
    props.push({ name: 'ice_snowflake_lamp', tx: 7.0, ty: 47.0, anchor: 'grounded' });
    lights.push({ kind: 'warm', x: 7.0 * TILE, y: 45.8 * TILE, groundY: 47.0 * TILE });
    props.push({ name: 'ice_snowflake_lamp', tx: 22.0, ty: 47.0, anchor: 'grounded' });
    lights.push({ kind: 'warm', x: 22.0 * TILE, y: 45.8 * TILE, groundY: 47.0 * TILE });
    lootTargets.push({ x: 10, y: 50 }, { x: 18, y: 50 });

    // Narrow Spine Freezing Vapour Vents & Transporter Pads
    const warpCoords = [[11, 22], [17, 22]];
    for (const [wx, wy] of warpCoords) {
      floorPads.push({ kind: 'warp', x: wx, y: wy });
      lights.push({ kind: 'warp', x: (wx + 0.5) * TILE, y: (wy + 0.5) * TILE });
    }
    const vapourCoords = [[14, 12], [14, 29], [14, 37], [14, 42]];
    for (const [vx, vy] of vapourCoords) {
      floorPads.push({ kind: 'vapour', x: vx, y: vy });
      lights.push({ kind: 'vapour', x: (vx + 0.5) * TILE, y: (vy + 0.5) * TILE });
    }

    wallProps.push({ name: 'ice_wall_holo_crest', tx: cx, ty: 1 });
    wallProps.push({ name: 'ice_wall_sconce', tx: 11, ty: 1 });
    wallProps.push({ name: 'ice_wall_sconce', tx: 17, ty: 1 });
    wallProps.push({ name: 'ice_wall_sconce', tx: 10, ty: 44 });
    wallProps.push({ name: 'ice_wall_sconce', tx: 18, ty: 44 });

    return {
      variant: 'cellar',
      title: '3. 설야월 숙성 고빙실 (29×55 · DCSS ice_cave_tombish 좁고 긴 세로 빙하 회랑 + 대칭 빙주 석실)',
      w, h, grid: g, arrival, exits, props, wallProps, floorPads, lights,
      lootTargets,
      vaultCount: 5,
      focusHero: { x: cx + 0.5, y: 48.5 },
      focusExhibit: { x: cx + 0.5, y: 33.5 },
    };
  }

  function buildMap(variant, seed) {
    const rng = makeRng(`${variant}::${seed}`);
    let m;
    if (variant === 'cavern') m = buildCavernVariant(rng);
    else if (variant === 'cellar') m = buildCellarVariant(rng);
    else m = buildSnowflakeVariant(rng);

    const targets = [...m.exits, ...m.lootTargets];
    m.audit = auditConnectivity(m.grid, m.arrival, targets);
    m.seed = seed;
    return m;
  }

  // =========================================================================
  // 16-bit Pixel-Art + HoloWater Glacial + HoloPortalDoorFit + PixelCore Renderer
  // =========================================================================
  function drawCodeFallbackProp(ctx, name, cx, bottomY) {
    ctx.fillStyle = '#254a7d';
    ctx.fillRect(Math.round(cx - 12), Math.round(bottomY - 22), 24, 20);
    ctx.strokeStyle = '#bce3ff';
    ctx.strokeRect(Math.round(cx - 11.5), Math.round(bottomY - 21.5), 23, 19);
  }

  function drawGroundedShadow(ctx, cx, bottomY, rw) {
    const hw = Math.max(8, Math.round(rw * 0.44));
    ctx.fillStyle = 'rgba(7, 15, 32, 0.46)';
    ctx.fillRect(Math.round(cx - hw), Math.round(bottomY - 3), hw * 2, 4);
    ctx.fillStyle = 'rgba(7, 15, 32, 0.22)';
    ctx.fillRect(Math.round(cx - hw - 2), Math.round(bottomY - 1), (hw + 2) * 2, 3);
  }

  function drawDoorTile(ctx, baseCanvas, tx, ty, isOpen, isVert) {
    const px = tx * TILE, py = ty * TILE;
    const key = isOpen ? 'door_ice_open' : 'door_ice_closed';
    const img = window.getIceCaveForge ? window.getIceCaveForge(key) : null;
    const vwall = window.getIceCaveForge ? window.getIceCaveForge(`wall_vert_${(tx + ty) % 3}`) : null;

    if (img && typeof HoloPortalDoorFit !== 'undefined') {
      HoloPortalDoorFit.drawFittedDoor(ctx, baseCanvas, tx, ty, img, { isVert, isOpen, vimg: vwall });
      return;
    }
    if (img) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, px + Math.round((TILE - img.naturalWidth) / 2), py + (TILE - img.naturalHeight));
    } else {
      ctx.fillStyle = isOpen ? '#162847' : '#3a6bb0';
      ctx.fillRect(px + 2, py + 1, 28, 30);
      ctx.fillStyle = '#ecf7ff';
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
    const useForge = window.ICECAVE_FORGE_ENABLED !== false;

    // 1. Deep arctic glacial cavern void
    ctx.fillStyle = '#091120';
    ctx.fillRect(0, 0, c.width, c.height);

    // 2. Glacial Ice Slate, Sake Vault Parquet, Sapphire-Plaid Runner & Glacial Water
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
        if (t === T_VOID || t === T_WALL || t === T_ICEGLASS) continue;
        const px = x * TILE, py = y * TILE;
        if (t === T_WATER_D || t === T_WATER_S) {
          if (typeof HoloWater !== 'undefined') {
            const nb = {
              n: kindAt(x, y - 1), s: kindAt(x, y + 1),
              w: kindAt(x - 1, y), e: kindAt(x + 1, y),
              nw: kindAt(x - 1, y - 1), ne: kindAt(x + 1, y - 1),
              sw: kindAt(x - 1, y + 1), se: kindAt(x + 1, y + 1),
            };
            HoloWater.drawTile(ctx, t === T_WATER_D ? 'deep' : 'shallow', x, y, nb, px, py, { theme: 'glacial' });
          } else {
            ctx.fillStyle = t === T_WATER_D ? '#153261' : '#3b82b8';
            ctx.fillRect(px, py, TILE, TILE);
          }
        } else if (t === T_ICE) {
          const arr = ((x + y) & 1) ? floors.iceLight : floors.iceDark;
          ctx.drawImage(arr[hash2(x, y, 29) % arr.length], px, py);
        } else if (isDoor(t)) {
          const carpetRun =
            (x > 0 && x + 1 < w && (grid[y][x - 1] === T_CARPET || grid[y][x + 1] === T_CARPET)) ||
            (y > 0 && y + 1 < h && (grid[y - 1][x] === T_CARPET || grid[y + 1][x] === T_CARPET));
          const arr = carpetRun ? floors.carpet32 : floors.cellar32;
          ctx.drawImage(arr[hash2(x, y, 37) % arr.length], px, py);
        } else if (t === T_CELLAR) {
          ctx.drawImage(floors.cellar32[hash2(x, y, 37) % floors.cellar32.length], px, py);
          const frostRim = '#9ed8ff';
          if (y > 0 && grid[y - 1][x] === T_ICEGLASS) { ctx.fillStyle = frostRim; ctx.fillRect(px, py + 2, TILE, 1); }
          if (y + 1 < h && grid[y + 1][x] === T_ICEGLASS) { ctx.fillStyle = frostRim; ctx.fillRect(px, py + TILE - 3, TILE, 1); }
          if (x > 0 && grid[y][x - 1] === T_ICEGLASS) { ctx.fillStyle = frostRim; ctx.fillRect(px + 2, py, 1, TILE); }
          if (x + 1 < w && grid[y][x + 1] === T_ICEGLASS) { ctx.fillStyle = frostRim; ctx.fillRect(px + TILE - 3, py, 1, TILE); }
        } else if (t === T_CARPET) {
          ctx.drawImage(floors.carpet32[hash2(x, y, 53) % floors.carpet32.length], px, py);
          const frost = '#edf7ff';
          const sky = '#82ceff';
          const borderEdge = (nt) => nt !== T_CARPET && !isSolid(nt) && !isDoor(nt);
          if (y > 0 && borderEdge(grid[y - 1][x])) {
            ctx.fillStyle = frost; ctx.fillRect(px, py + 1, TILE, 1);
            ctx.fillStyle = sky; ctx.fillRect(px, py + 2, TILE, 1);
          }
          if (y + 1 < h && borderEdge(grid[y + 1][x])) {
            ctx.fillStyle = sky; ctx.fillRect(px, py + TILE - 3, TILE, 1);
            ctx.fillStyle = frost; ctx.fillRect(px, py + TILE - 2, TILE, 1);
          }
          if (x > 0 && borderEdge(grid[y][x - 1])) {
            ctx.fillStyle = frost; ctx.fillRect(px + 1, py, 1, TILE);
            ctx.fillStyle = sky; ctx.fillRect(px + 2, py, 1, TILE);
          }
          if (x + 1 < w && borderEdge(grid[y][x + 1])) {
            ctx.fillStyle = sky; ctx.fillRect(px + TILE - 3, py, 1, TILE);
            ctx.fillStyle = frost; ctx.fillRect(px + TILE - 2, py, 1, TILE);
          }
        }
      }
    }

    // 3. Floor AO shadows cast south & east from solid glacial walls
    for (let y = 1; y < h; y++) {
      for (let x = 1; x < w; x++) {
        if (isSolid(grid[y][x])) continue;
        const px = x * TILE, py = y * TILE;
        if (isSolid(grid[y - 1][x])) {
          ctx.fillStyle = 'rgba(7, 16, 36, 0.36)';
          ctx.fillRect(px, py, TILE, 5);
          ctx.fillStyle = 'rgba(7, 16, 36, 0.16)';
          ctx.fillRect(px, py + 5, TILE, 3);
        }
        if (isSolid(grid[y][x - 1])) {
          ctx.fillStyle = 'rgba(7, 16, 36, 0.22)';
          ctx.fillRect(px, py, 4, TILE);
        }
      }
    }

    // 4. Flat Walkable DCSS Ice Cave Freezing Vapour Vents & Glacial Transporter Pads
    for (const fp of map.floorPads) {
      const px = fp.x * TILE, py = fp.y * TILE;
      const key = fp.kind === 'warp' ? 'ice_transporter_pad' : 'ice_vapour_vent';
      const img = useForge && window.getIceCaveForge(key);
      if (img) {
        ctx.drawImage(img, px + Math.round((TILE - img.naturalWidth) / 2), py + Math.round((TILE - img.naturalHeight) / 2));
      } else {
        ctx.fillStyle = fp.kind === 'warp' ? '#6db6f2' : '#9ed8ff';
        ctx.fillRect(px + 5, py + 5, 22, 22);
        ctx.fillStyle = '#ecf7ff';
        ctx.fillRect(px + 12, py + 12, 8, 8);
      }
    }

    // 5. Seamless 6.3 Glacial Ice Walls & Translucent Crystal Observation Walls (0px flush 26px + unified 6px frost coping!)
    const drawRotatedHorizCap = (img, px, py) => {
      ctx.save();
      ctx.translate(px + TILE / 2, py + TILE / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.drawImage(img, -TILE / 2, -TILE / 2);
      ctx.restore();
    };
    const isWallLike = (tx, ty) => tx >= 0 && ty >= 0 && tx < w && ty < h && (grid[ty][tx] === T_WALL || grid[ty][tx] === T_ICEGLASS);
    const isBarrier = (tx, ty) => tx >= 0 && ty >= 0 && tx < w && ty < h && (grid[ty][tx] === T_WALL || grid[ty][tx] === T_ICEGLASS || isDoor(grid[ty][tx]));
    const isVertDoorAt = (tx, ty) => (
      tx >= 0 && ty >= 0 && tx < w && ty < h && isDoor(grid[ty][tx]) &&
      isBarrier(tx, ty - 1) && isBarrier(tx, ty + 1) && !isBarrier(tx - 1, ty) && !isBarrier(tx + 1, ty)
    );

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = grid[y][x];
        if (t !== T_WALL && t !== T_ICEGLASS) continue;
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
        const verticalGlass = (t === T_ICEGLASS) && (upBar || downBar) && !leftBar && !rightBar;
        const showFace = southOpen && !verticalGlass && !southIsVertDoor;
        const horizRun = (leftWall || rightWall) && !(upWall && downWall);
        const horizParapet = !showFace && !verticalGlass && !southIsVertDoor && (northOpen || horizRun) && !(westOpen || eastOpen);
        const vidx = hash2(x, y, 619) % 3;

        if (showFace) {
          // Exact unified 6px Glacial Frost-Silver & Ice-Blue coping (0px flush between stone & crystal wall!)
          ctx.fillStyle = '#0b1426';
          ctx.fillRect(px, py, TILE, 1);
          ctx.fillStyle = '#edf7ff';
          ctx.fillRect(px, py + 1, TILE, 1);
          ctx.fillStyle = '#89cef9';
          ctx.fillRect(px, py + 2, TILE, 2);
          ctx.fillStyle = '#4e8fd6';
          ctx.fillRect(px, py + 4, TILE, 1);
          ctx.fillStyle = '#182b4d';
          ctx.fillRect(px, py + 5, TILE, 1);

          if (t === T_ICEGLASS) {
            const gf = useForge && window.getIceCaveForge(`wall_crystal_face_${vidx}`);
            if (gf) ctx.drawImage(gf, px, py + WALL_TOP);
            else { ctx.fillStyle = '#4d8bc7'; ctx.fillRect(px, py + WALL_TOP, TILE, WALL_H); }
          } else {
            const wf = useForge && window.getIceCaveForge(`wall_ice_${vidx}`);
            if (wf) ctx.drawImage(wf, px, py + WALL_TOP);
            else { ctx.fillStyle = '#335887'; ctx.fillRect(px, py + WALL_TOP, TILE, WALL_H); }
          }
        } else {
          if (t === T_ICEGLASS) {
            const gv = useForge && window.getIceCaveForge(`wall_crystal_vert_${y % 3}`);
            if (gv) {
              if (horizParapet) drawRotatedHorizCap(gv, px, py);
              else ctx.drawImage(gv, px, py);
            } else { ctx.fillStyle = '#3d74ad'; ctx.fillRect(px, py, TILE, TILE); }
          } else {
            const wv = useForge && window.getIceCaveForge(`wall_vert_${vidx}`);
            const isThickMass = ((leftWall || rightWall) && (upWall || downWall || southIsVertDoor)) || southIsVertDoor;
            if (wv && !isThickMass) {
              if (horizParapet) drawRotatedHorizCap(wv, px, py);
              else ctx.drawImage(wv, px, py);
            } else {
              // Connected monolithic glacier roof cap (pure 1:1 blits, frost-silver coping ONLY on exposed edges!)
              if (wv) {
                ctx.drawImage(wv, 5, 0, 22, TILE, px, py, 22, TILE);
                ctx.drawImage(wv, 5, 0, 10, TILE, px + 22, py, 10, TILE);
              } else {
                ctx.fillStyle = '#142442';
                ctx.fillRect(px, py, TILE, TILE);
              }
              const dark = '#0b1426';
              const frost = '#edf7ff';
              const ice = '#89cef9';
              const sapph = '#4e8fd6';
              if (!upWall) {
                ctx.fillStyle = dark; ctx.fillRect(px, py, TILE, 1);
                ctx.fillStyle = frost; ctx.fillRect(px, py + 1, TILE, 1);
                ctx.fillStyle = ice; ctx.fillRect(px, py + 2, TILE, 1);
                ctx.fillStyle = sapph; ctx.fillRect(px, py + 3, TILE, 1);
              }
              if (!downWall && !southIsVertDoor) {
                ctx.fillStyle = sapph; ctx.fillRect(px, py + TILE - 4, TILE, 1);
                ctx.fillStyle = ice; ctx.fillRect(px, py + TILE - 3, TILE, 1);
                ctx.fillStyle = frost; ctx.fillRect(px, py + TILE - 2, TILE, 1);
                ctx.fillStyle = dark; ctx.fillRect(px, py + TILE - 1, TILE, 1);
              }
              if (!leftWall) {
                ctx.fillStyle = dark; ctx.fillRect(px, py, 1, TILE);
                ctx.fillStyle = frost; ctx.fillRect(px + 1, py, 1, TILE);
                ctx.fillStyle = ice; ctx.fillRect(px + 2, py, 1, TILE);
                ctx.fillStyle = sapph; ctx.fillRect(px + 3, py, 1, TILE);
              }
              if (!rightWall) {
                ctx.fillStyle = sapph; ctx.fillRect(px + TILE - 4, py, 1, TILE);
                ctx.fillStyle = ice; ctx.fillRect(px + TILE - 3, py, 1, TILE);
                ctx.fillStyle = frost; ctx.fillRect(px + TILE - 2, py, 1, TILE);
                ctx.fillStyle = dark; ctx.fillRect(px + TILE - 1, py, 1, TILE);
              }
            }
          }
        }
      }
    }

    // 6. Wall-Mounted Hololive Snowflake Crests & Warm Crystal Cellar Sconces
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
      const img = useForge && window.getIceCaveForge(wp.name);
      if (img) {
        ctx.drawImage(img, Math.round(centerX - img.naturalWidth / 2), py + Math.round((WALL_H - img.naturalHeight) / 2));
      }
      if (wp.name === 'ice_wall_sconce') {
        dynamicLights.push({ kind: 'sconce', x: centerX, y: py + 9 });
      }
    }

    // 7. D-1 Snowflake-Crested Glacial Cellar Double Doors (HoloPortalDoorFit 0px silhouette seal!)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = grid[y][x];
        if (!isDoor(t)) continue;
        const isOpen = doorsForcedOpen !== null ? doorsForcedOpen : (t === T_DOOR_O);
        const isVert = isVertDoorAt(x, y);
        drawDoorTile(ctx, c, x, y, isOpen, isVert);
      }
    }

    // 8. Ice Cave Return Arches ONLY (`exit_ice_cave_holo` <) — ZERO duplicate entry portal inside!
    for (const ex of map.exits) {
      const px = ex.x * TILE, py = ex.y * TILE;
      const img = useForge && window.getIceCaveForge('exit_ice_cave_holo');
      if (img) ctx.drawImage(img, px + Math.round((TILE - img.naturalWidth) / 2), py + Math.round((TILE - img.naturalHeight) / 2));
      else { ctx.fillStyle = '#ffe4a0'; ctx.fillRect(px + 4, py + 4, 24, 24); }
    }

    // 9. Depth-sorted Lamy Glacial Sake Cellar Props, Statues & Mascots
    const sortedProps = [...map.props].sort((a, b) => a.ty - b.ty);
    for (const p of sortedProps) {
      const cx = Math.round(p.tx * TILE);
      const by = Math.round(p.ty * TILE);
      const img = useForge && window.getIceCaveForge(p.name);
      drawGroundedShadow(ctx, cx, by, img ? img.naturalWidth : 28);
      if (img) ctx.drawImage(img, Math.round(cx - img.naturalWidth / 2), Math.round(by - img.naturalHeight));
      else drawCodeFallbackProp(ctx, p.name, cx, by);
    }

    // 10. PixelCore 2D Computed Glacial Crystal Aura & Cozy Warm Sake-Lantern Lighting
    if (typeof HoloPixelLight !== 'undefined') {
      const tileMask = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const t = grid[y][x];
          if (t === T_VOID) tileMask[y * w + x] = 0;
          else if (t === T_WALL || t === T_ICEGLASS) tileMask[y * w + x] = 1;
          else tileMask[y * w + x] = 2;
        }
      }

      const points = [];
      const spots = [];

      for (const ex of map.exits) {
        points.push({ x: (ex.x + 0.5) * TILE, y: (ex.y + 0.5) * TILE, rx: 94, ry: 76, color: [255, 242, 186], intensity: 0.92, soft: true });
      }

      const seen = new Set();
      for (const l of dynamicLights) {
        const lk = `${l.kind}:${Math.round(l.x)},${Math.round(l.y)}`;
        if (seen.has(lk)) continue;
        seen.add(lk);
        if (l.kind === 'hero') {
          spots.push({
            sx: l.x, sy: l.y - 78, tx: l.x, ty: l.y + 24,
            rNear: 14, rFar: 78, color: [190, 232, 255], intensity: 0.90,
            coreWidth: 0.36, coreIntensity: 0.44, coreColor: [248, 252, 255],
          });
          points.push({ x: l.x, y: l.y + 8, rx: 148, ry: 114, color: [164, 214, 255], intensity: 0.72, soft: true });
        } else if (l.kind === 'warm') {
          points.push({ x: l.x, y: l.groundY || (l.y + 34), rx: 122, ry: 96, color: [255, 224, 152], intensity: 0.84, soft: true });
        } else if (l.kind === 'frostfire') {
          points.push({ x: l.x, y: l.groundY || (l.y + 30), rx: 112, ry: 90, color: [130, 224, 255], intensity: 0.80, soft: true });
        } else if (l.kind === 'ice') {
          points.push({ x: l.x, y: l.y + 8, rx: 96, ry: 78, color: [148, 212, 255], intensity: 0.68, soft: true });
        } else if (l.kind === 'chiller') {
          points.push({ x: l.x, y: l.y + 10, rx: 102, ry: 80, color: [134, 228, 255], intensity: 0.72, soft: true });
        } else if (l.kind === 'amber') {
          points.push({ x: l.x, y: l.y + 8, rx: 108, ry: 86, color: [255, 192, 102], intensity: 0.78, soft: true });
        } else if (l.kind === 'warp') {
          points.push({ x: l.x, y: l.y, rx: 58, ry: 48, color: [158, 214, 255], intensity: 0.68, soft: true });
        } else if (l.kind === 'vapour') {
          points.push({ x: l.x, y: l.y, rx: 50, ry: 42, color: [174, 236, 255], intensity: 0.56, soft: true });
        } else if (l.kind === 'sconce') {
          points.push({ x: l.x, y: l.y + 16, rx: 86, ry: 68, color: [255, 224, 154], intensity: 0.72, soft: true });
        }
      }

      HoloPixelLight.applyComputedLightMap(ctx, {
        bounds: { x: 0, y: 0, w: c.width, h: c.height },
        ambient: [0.58, 0.64, 0.74],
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
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 18, 15, ['rgba(255,234,168,0.44)', 'rgba(246,174,78,0.16)'], { blend: 'lighter' });
        } else if (l.kind === 'frostfire') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 19, 15, ['rgba(176,240,255,0.44)', 'rgba(92,174,255,0.18)'], { blend: 'lighter' });
        } else if (l.kind === 'amber') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 20, 16, ['rgba(255,212,124,0.40)', 'rgba(248,142,58,0.16)'], { blend: 'lighter' });
        } else if (l.kind === 'sconce') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 15, 13, ['rgba(255,232,164,0.38)', 'rgba(242,168,74,0.14)'], { blend: 'lighter' });
        } else if (l.kind === 'warp') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 16, 14, ['rgba(172,226,255,0.36)', 'rgba(182,160,255,0.16)'], { blend: 'lighter' });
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

  let currentVariant = params.get('variant') || 'snowflake';
  if (!['snowflake', 'cavern', 'cellar'].includes(currentVariant)) currentVariant = 'snowflake';
  let currentSeed = params.get('seed') || seedInput.value || 'lamy-snow-01';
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

    const loadedCount = Object.keys(window.ICECAVE_FORGE_LOADED_MAP || {}).length;
    const totalCount = (window.ICECAVE_FORGE_NAMES || []).length;
    const a = currentMap.audit;
    const doorState = doorsForcedOpen === null ? '시드 기본' : (doorsForcedOpen ? '전부 열림' : '전부 닫힘');
    statusEl.textContent =
      `${currentMap.title} · 시드 "${currentMap.seed}" · ` +
      `스프라이트 ${loadedCount}/${totalCount} · 빙주 구획 ${currentMap.vaultCount}곳 · ` +
      `BFS ${a.allReached ? 'OK' : 'FAIL'} (${a.reachableCount}칸 · 문밀착 ${a.unsealedDoors.length === 0 ? 'OK' : 'FAIL'} [${a.doorCount}개]) · ` +
      `저장고문: ${doorState} · 보기: ${viewMode === 'overview' ? '전체 1×' : '확대 2×'}`;

    window.PORTAL_ICECAVE_FULL_CANVAS = renderedFull;
    window.PORTAL_ICECAVE_STATE = {
      ready: true,
      variant: currentVariant,
      seed: currentSeed,
      width: currentMap.w,
      height: currentMap.h,
      loadedCount,
      totalCount,
      vaultCount: currentMap.vaultCount,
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
    currentSeed = seedInput.value.trim() || 'lamy-snow-01';
    rebuild();
  });
  document.getElementById('random').addEventListener('click', () => {
    currentSeed = `lamy-${Math.random().toString(36).slice(2, 8)}`;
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

  window.verifyIceCaveBatch = function (seeds) {
    const variants = ['snowflake', 'cavern', 'cellar'];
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

  (window.loadIceCaveForgeSprites ? window.loadIceCaveForgeSprites() : Promise.resolve()).then(() => {
    rebuild();
  });
})();
