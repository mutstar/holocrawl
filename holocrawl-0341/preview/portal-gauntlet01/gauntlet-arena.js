(() => {
  'use strict';

  const TILE = 32;
  const WALL_H = 26;
  const WALL_TOP = TILE - WALL_H; // 6px unified Korone Colosseum ivory-crimson-gold cornice coping

  // Tile constants
  const T_VOID = 0;
  const T_WALL = 1;
  const T_GRATE = 2;    // DCSS gauntlet.des 'n' transparent arena scouting cage grate (blocks movement, passes LOS!)
  const T_HALL = 3;     // Warm colosseum sandstone-charcoal stadium promenade floor
  const T_RING = 4;     // Combat cage / boxing ring warm canvas-sand fighting mat floor
  const T_CARPET = 5;   // Championship boxing-crimson velvet fighter runway with gold-ivory piping
  const T_WATER_D = 6;  // HoloWater moat deep colosseum cooling trench
  const T_WATER_S = 7;  // HoloWater moat shallow colosseum basin
  const T_DOOR_C = 8;
  const T_DOOR_O = 9;

  function isSolid(t) {
    return t === T_VOID || t === T_WALL || t === T_GRATE;
  }
  function isDoor(t) {
    return t === T_DOOR_C || t === T_DOOR_O;
  }
  function isWalkable(t) {
    return t === T_HALL || t === T_RING || t === T_CARPET || t === T_DOOR_C || t === T_DOOR_O;
  }

  function hashStr(s) {
    let h = 2166136261 >>> 0;
    const str = String(s || 'korone-24h-01');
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
  // 16-bit Korone 24-Hour Endurance Colosseum Floor Caches
  // =========================================================================
  const floorCache = {};

  function buildFloorSets() {
    if (floorCache.ready) return floorCache;
    floorCache.stoneDark = [];
    floorCache.stoneLight = [];
    floorCache.ring32 = [];
    floorCache.carpet32 = [];

    // Warm dark colosseum sandstone-charcoal checkered promenade tiles
    const darkBases = [
      ['#2d2326', '#372b2f', '#221a1d', '#4c3c40'],
      ['#2b2124', '#35292d', '#20181b', '#49393d'],
      ['#2f2528', '#392d31', '#241c1f', '#4f3f43'],
      ['#2c2225', '#362a2e', '#21191c', '#4b3b3f'],
    ];
    const lightBases = [
      ['#3d3033', '#493a3d', '#312629', '#614e51'],
      ['#3b2e31', '#47383b', '#2f2427', '#5e4b4e'],
      ['#3f3235', '#4b3c3f', '#33282b', '#645154'],
      ['#3c2f32', '#48393c', '#302528', '#604d50'],
    ];
    const makeStone = (bases, salt, outArr) => {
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
        g.fillStyle = pal[3];
        g.fillRect(1, 1, TILE - 2, 1);
        g.fillRect(1, 1, 1, TILE - 2);
        g.fillStyle = '#181114';
        g.fillRect(0, TILE - 1, TILE, 1);
        g.fillRect(TILE - 1, 0, 1, TILE);
        outArr.push(c);
      }
    };
    makeStone(darkBases, 131, floorCache.stoneDark);
    makeStone(lightBases, 257, floorCache.stoneLight);

    // Warm antique boxing-ring canvas / colosseum combat arena mat floor
    const ringBases = [
      ['#564339', '#654f43', '#46362e', '#7e6354'],
      ['#534137', '#624c41', '#43342c', '#7a6051'],
      ['#59453b', '#685246', '#493830', '#826657'],
      ['#554238', '#644e42', '#45352d', '#7c6253'],
    ];
    for (let v = 0; v < 8; v++) {
      const c = document.createElement('canvas');
      c.width = TILE; c.height = TILE;
      const g = c.getContext('2d');
      const pal = ringBases[v % 4];
      g.fillStyle = pal[0];
      g.fillRect(0, 0, TILE, TILE);
      // Woven boxing canvas texture + subtle arena dust flecks
      for (let py = 0; py < TILE; py += 4) {
        g.fillStyle = ((py / 4 + v) & 1) ? pal[1] : pal[0];
        g.fillRect(0, py, TILE, 3);
      }
      for (let i = 0; i < 8; i++) {
        const h = hash2(i, v, 521);
        g.fillStyle = (i & 1) ? pal[2] : pal[3];
        g.fillRect(2 + (h % 26), 2 + ((h >>> 6) % 26), 3, 2);
      }
      g.fillStyle = '#33251f';
      g.fillRect(0, TILE - 1, TILE, 1);
      g.fillRect(TILE - 1, 0, 1, TILE);
      floorCache.ring32.push(c);
    }

    // Championship boxing-crimson velvet fighter runway carpet
    const carpetBases = [
      ['#7c202c', '#922634', '#631822', '#b83848'],
      ['#781e2a', '#8e2432', '#5f1620', '#b33545'],
      ['#80222e', '#962836', '#671a24', '#bd3b4b'],
      ['#7a1f2b', '#902533', '#611721', '#b63747'],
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
      g.fillStyle = pal[3];
      g.fillRect((v * 5) % 24 + 4, 10, 2, 1);
      g.fillRect((v * 7 + 8) % 24 + 4, 22, 2, 1);
      g.fillStyle = '#471018';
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

  // Build an enclosed DCSS Gauntlet scouting cage (T_GRATE perimeter with T_WALL corner posts + T_RING interior)
  function buildCage(g, x0, y0, x1, y1) {
    for (let x = x0; x <= x1; x++) { g[y0][x] = T_GRATE; g[y1][x] = T_GRATE; }
    for (let y = y0; y <= y1; y++) { g[y][x0] = T_GRATE; g[y][x1] = T_GRATE; }
    g[y0][x0] = T_WALL; g[y0][x1] = T_WALL;
    g[y1][x0] = T_WALL; g[y1][x1] = T_WALL;
    fillRect(g, x0 + 1, y0 + 1, x1 - 1, y1 - 1, T_RING);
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
            if (nt !== T_VOID && nt !== T_WALL && nt !== T_GRATE) {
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
    const bar = (x, y) => x >= 0 && y >= 0 && x < w && y < h && (g[y][x] === T_WALL || g[y][x] === T_GRATE || isDoor(g[y][x]));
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
  // 3 DISTINCT NON-RECTANGULAR KORONE 24H GAUNTLET SILHOUETTES (DCSS GAUNTLET)
  // =========================================================================

  // --- VARIANT 1: BRANCHING 4-GATE DIAMOND ARENA (51x43 · DCSS gauntlet_branching) ---
  function buildBranchVariant(rng) {
    const w = 51, h = 43;
    const g = createGrid(w, h, T_VOID);
    const cx = 25;

    // 1. North Protruding 24H Broadcast & Entry Lobby (terraced crown)
    fillRect(g, 16, 2, 34, 3, T_HALL);
    fillRect(g, 14, 4, 36, 8, T_HALL);

    // 2. Tier-1 Choice Belt (x=7..43, y=9..18)
    fillRect(g, 10, 9, 40, 10, T_HALL);
    fillRect(g, 7, 11, 43, 18, T_HALL);

    // 3. Widest Mid-Tier 4-Gate Belt (x=2..48, y=19..28) with flanking sapphire cooling moats
    fillRect(g, 6, 19, 44, 28, T_HALL);
    fillRect(g, 2, 20, 5, 27, T_WATER_D);
    fillRect(g, 5, 20, 5, 27, T_WATER_S);
    fillRect(g, 45, 20, 48, 27, T_WATER_D);
    fillRect(g, 45, 20, 45, 27, T_WATER_S);

    // 4. South Convergence Vestibule (x=13..37, y=29..31)
    fillRect(g, 13, 29, 37, 31, T_HALL);

    // 5. Protruding South DOOG Champion Boss Colosseum (x=16..34, y=33..40, terraced base)
    fillRect(g, 16, 33, 34, 38, T_RING);
    fillRect(g, 18, 39, 32, 40, T_RING);

    // 6. Championship Crimson Fighter Runways
    fillRect(g, 24, 3, 26, 39, T_CARPET);
    fillRect(g, 14, 8, 36, 9, T_CARPET);
    fillRect(g, 10, 19, 40, 19, T_CARPET);
    fillRect(g, 15, 30, 35, 30, T_CARPET);
    fillRect(g, 21, 35, 29, 38, T_CARPET);

    // 7. Central Sapphire Reflecting Basin in lower spine (pure luminous shallow moat; walkways on x=22..23 & x=27..28!)
    fillRect(g, 24, 22, 26, 25, T_WATER_S);

    // 8. Four Enclosed Transparent-Cage Combat Rings (2 Tier-1 + 2 Tier-2)
    // Arena A (NW Tier-1): x=10..22, y=10..18
    buildCage(g, 10, 10, 22, 18);
    g[10][16] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;
    g[18][16] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;

    // Arena B (NE Tier-1): x=28..40, y=10..18
    buildCage(g, 28, 10, 40, 18);
    g[10][34] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;
    g[18][34] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;

    // Arena C (SW Tier-2): x=8..21, y=20..28 (with BOTH H-door & V-door!)
    buildCage(g, 8, 20, 21, 28);
    g[20][15] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;
    g[24][21] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C;

    // Arena D (SE Tier-2): x=29..42, y=20..28 (with BOTH H-door & V-door!)
    buildCage(g, 29, 20, 42, 28);
    g[20][35] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;
    g[24][29] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C;

    // 9. Grand Boss Colosseum Partition at y=32
    for (let x = 15; x <= 35; x++) g[32][x] = T_WALL;
    for (let x = 19; x <= 31; x++) g[32][x] = T_GRATE;
    g[32][cx] = T_DOOR_C;

    enclosePerimeter(g);

    const arrival = { x: cx, y: 6 };
    const exits = [
      { x: cx, y: 3, kind: 'bailout', label: '북측 조기 철수 아치 (<)' },
      { x: cx, y: 39, kind: 'champion', label: '남측 DOOG 챔피언 우승 아치 (<)' },
    ];

    const props = [];
    const wallProps = [];
    const floorPads = [];
    const lights = [];
    const lootTargets = [];

    // North 24H Broadcast Lobby: Arcade Rig, Cornet Bakery Cart, Default Korone & Koronesuki!
    props.push({ name: 'gnt_arcade_marathon_rig', tx: 17.6, ty: 6.2, anchor: 'grounded' });
    lights.push({ kind: 'crt', x: 17.6 * TILE, y: 5.2 * TILE });
    props.push({ name: 'gnt_cornet_bakery_cart', tx: 33.4, ty: 6.2, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 33.4 * TILE, y: 5.4 * TILE });
    props.push({ name: 'gnt_korone_default_statue', tx: 22.0, ty: 5.8, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 22.0 * TILE, y: 4.8 * TILE });
    props.push({ name: 'gnt_koronesuki_statue', tx: 29.0, ty: 5.8, anchor: 'grounded' });
    props.push({ name: 'gnt_spectator_bench', tx: 17.6, ty: 8.2, anchor: 'grounded' });
    props.push({ name: 'gnt_spectator_bench', tx: 33.4, ty: 8.2, anchor: 'grounded' });

    // Central Spine Hero Jumbotron Scoreboard between Tier-1 Arenas!
    props.push({ name: 'gnt_arena_scoreboard', tx: cx + 0.5, ty: 15.0, anchor: 'grounded' });
    lights.push({ kind: 'crt', x: (cx + 0.5) * TILE, y: 14.0 * TILE });

    // Arena A (NW Tier-1): Weapon Rack, Punching Bag, Koronesuki, Chest
    props.push({ name: 'gnt_weapon_rack', tx: 13.0, ty: 14.2, anchor: 'grounded' });
    props.push({ name: 'gnt_punching_bag', tx: 19.6, ty: 14.4, anchor: 'grounded' });
    props.push({ name: 'gnt_koronesuki_statue', tx: 12.6, ty: 17.4, anchor: 'grounded' });
    props.push({ name: 'gnt_prize_chest', tx: 19.2, ty: 17.4, anchor: 'grounded' });
    lootTargets.push({ x: 19, y: 16 });

    // Arena B (NE Tier-1): Boxing Corner Post, Trophy Case, Koronesuki, Chest
    props.push({ name: 'gnt_boxing_corner_post', tx: 31.4, ty: 14.2, anchor: 'grounded' });
    props.push({ name: 'gnt_yubi_trophy_case', tx: 37.8, ty: 14.4, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 37.8 * TILE, y: 13.6 * TILE });
    props.push({ name: 'gnt_koronesuki_statue', tx: 38.4, ty: 17.4, anchor: 'grounded' });
    props.push({ name: 'gnt_prize_chest', tx: 31.8, ty: 17.4, anchor: 'grounded' });
    lootTargets.push({ x: 32, y: 16 });

    // Outer Mid-Tier Observation Corridors: Koronesuki Cornerman Stools!
    props.push({ name: 'gnt_koronesuki_corner_stool', tx: 8.6, ty: 17.8, anchor: 'grounded' });
    props.push({ name: 'gnt_koronesuki_corner_stool', tx: 42.4, ty: 17.8, anchor: 'grounded' });

    // Arena C (SW Tier-2): Viking Korone Gladiator Statue, Boxing Post, Koronesuki Cornerman, Chest
    props.push({ name: 'gnt_korone_viking_statue', tx: 12.2, ty: 24.4, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 12.2 * TILE, y: 23.4 * TILE });
    props.push({ name: 'gnt_boxing_corner_post', tx: 18.4, ty: 23.4, anchor: 'grounded' });
    props.push({ name: 'gnt_koronesuki_corner_stool', tx: 19.0, ty: 27.4, anchor: 'grounded' });
    props.push({ name: 'gnt_prize_chest', tx: 11.4, ty: 27.4, anchor: 'grounded' });
    lootTargets.push({ x: 11, y: 26 });

    // Arena D (SE Tier-2): Viking Korone Statue, Weapon Rack, Koronesuki Cornerman, Chest
    props.push({ name: 'gnt_korone_viking_statue', tx: 38.8, ty: 24.4, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 38.8 * TILE, y: 23.4 * TILE });
    props.push({ name: 'gnt_weapon_rack', tx: 33.4, ty: 23.4, anchor: 'grounded' });
    props.push({ name: 'gnt_koronesuki_corner_stool', tx: 32.0, ty: 27.4, anchor: 'grounded' });
    props.push({ name: 'gnt_prize_chest', tx: 39.6, ty: 27.4, anchor: 'grounded' });
    lootTargets.push({ x: 39, y: 26 });

    // South Convergence Promenade: Twin Koronesuki Cheering Squads!
    props.push({ name: 'gnt_koronesuki_cheer_trio', tx: 17.0, ty: 31.4, anchor: 'grounded' });
    props.push({ name: 'gnt_koronesuki_cheer_trio', tx: 34.0, ty: 31.4, anchor: 'grounded' });

    // South DOOG Champion Boss Colosseum: Hero Altar + DOOG Chainsaw Korone + Viking Korone + Cheering Koronesuki + Twin Chests!
    props.push({ name: 'gnt_korone_champion_altar', tx: cx + 0.5, ty: 37.3, anchor: 'grounded' });
    lights.push({ kind: 'hero', x: (cx + 0.5) * TILE, y: 36.4 * TILE });
    props.push({ name: 'gnt_korone_doog_statue', tx: 20.2, ty: 37.0, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 20.2 * TILE, y: 36.0 * TILE });
    props.push({ name: 'gnt_korone_viking_statue', tx: 30.8, ty: 37.0, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 30.8 * TILE, y: 36.0 * TILE });
    props.push({ name: 'gnt_boxing_corner_post', tx: 17.6, ty: 35.0, anchor: 'grounded' });
    props.push({ name: 'gnt_boxing_corner_post', tx: 33.4, ty: 35.0, anchor: 'grounded' });
    props.push({ name: 'gnt_koronesuki_statue', tx: 22.8, ty: 39.6, anchor: 'grounded' });
    props.push({ name: 'gnt_koronesuki_statue', tx: 28.2, ty: 39.6, anchor: 'grounded' });
    props.push({ name: 'gnt_prize_chest', tx: 20.2, ty: 39.6, anchor: 'grounded' });
    props.push({ name: 'gnt_prize_chest', tx: 30.8, ty: 39.6, anchor: 'grounded' });
    lootTargets.push({ x: 20, y: 38 }, { x: 30, y: 38 });

    // DCSS Gauntlet One-Way Transporter Pads & Dispersal Traps (zero prop overlap!)
    const warpCoords = [
      [16, 9], [16, 12], [16, 17],
      [34, 9], [34, 12], [34, 17],
      [15, 22], [19, 24],
      [35, 22], [31, 24],
      [cx, 31], [cx, 33],
    ];
    for (const [wx, wy] of warpCoords) {
      floorPads.push({ kind: 'warp', x: wx, y: wy });
      lights.push({ kind: 'warp', x: (wx + 0.5) * TILE, y: (wy + 0.5) * TILE });
    }
    const trapCoords = [
      [16, 14], [34, 14], [15, 25], [35, 25], [22, 34], [28, 34],
    ];
    for (const [tx, ty] of trapCoords) {
      floorPads.push({ kind: 'trap', x: tx, y: ty });
      lights.push({ kind: 'trap', x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE });
    }

    // Colosseum Blazing Braziers
    const braziers = [
      [23.2, 4.4], [27.8, 4.4],
      [8.6, 14.6], [42.4, 14.6],
      [23.0, 19.6], [28.0, 19.6],
      [22.4, 31.4], [28.6, 31.4],
      [18.2, 38.6], [32.8, 38.6],
    ];
    for (const [bx, by] of braziers) {
      props.push({ name: 'gnt_arena_brazier', tx: bx, ty: by, anchor: 'grounded' });
      lights.push({ kind: 'fire', x: bx * TILE, y: (by - 1.2) * TILE, groundY: by * TILE });
    }

    // Wall-Mounted Plaques, Hololive ▶ Arena Marquee & Torch Sconces
    wallProps.push({ name: 'gnt_wall_korone_banner', tx: cx, ty: 1 });
    wallProps.push({ name: 'gnt_wall_bone_crest', tx: 21, ty: 1 });
    wallProps.push({ name: 'gnt_wall_bone_crest', tx: 29, ty: 1 });
    wallProps.push({ name: 'gnt_wall_sconce', tx: 18, ty: 1 });
    wallProps.push({ name: 'gnt_wall_sconce', tx: 32, ty: 1 });
    wallProps.push({ name: 'gnt_wall_sconce', tx: 17, ty: 32 });
    wallProps.push({ name: 'gnt_wall_sconce', tx: 33, ty: 32 });
    wallProps.push({ name: 'gnt_wall_bone_crest', tx: 18, ty: 32 });
    wallProps.push({ name: 'gnt_wall_bone_crest', tx: 32, ty: 32 });

    return {
      variant: 'branch',
      title: '1. 갈래 선택 4관문 투기장 (51×43 · DCSS gauntlet_branching 다이아 분기 + 보스 링)',
      w, h, grid: g, arrival, exits, props, wallProps, floorPads, lights,
      lootTargets,
      arenaCount: 4,
      focusHero: { x: cx + 0.5, y: 36.2 },
      focusExhibit: { x: 21.5, y: 24.0 },
    };
  }

  // --- VARIANT 2: PYRAMID 3-TIER TOURNAMENT TREE (53x41 · DCSS gauntlet_77_tree) ---
  function buildTreeVariant(rng) {
    const w = 53, h = 41;
    const g = createGrid(w, h, T_VOID);
    const cx = 26;

    // 1. Narrow Crown Entry & Tier-1 Qualifier (x=17..35, y=2..12)
    fillRect(g, 19, 2, 33, 5, T_HALL);
    fillRect(g, 17, 6, 35, 12, T_HALL);

    // 2. Mid-Tier Semifinal Bracket (x=9..43, y=13..20)
    fillRect(g, 9, 13, 43, 20, T_HALL);

    // 3. Widest 3rd-Tier Endurance Base (x=2..50, y=21..31) + flanking sapphire moats
    fillRect(g, 5, 21, 47, 31, T_HALL);
    fillRect(g, 2, 22, 4, 29, T_WATER_D);
    fillRect(g, 4, 22, 4, 29, T_WATER_S);
    fillRect(g, 48, 22, 50, 29, T_WATER_D);
    fillRect(g, 48, 22, 48, 29, T_WATER_S);

    // 4. Protruding South DOOG Champion Boss Colosseum (x=17..35, y=33..38, terraced base)
    fillRect(g, 17, 33, 35, 37, T_RING);
    fillRect(g, 19, 38, 33, 38, T_RING);

    // 5. Championship Crimson Runways
    fillRect(g, 25, 3, 27, 37, T_CARPET);
    fillRect(g, 12, 13, 40, 13, T_CARPET);
    fillRect(g, 8, 21, 44, 21, T_CARPET);
    fillRect(g, 10, 30, 42, 30, T_CARPET);

    // 6. Central Sapphire Cooling Pool between Tier-2 Semifinal Cages (pure luminous shallow basin)
    fillRect(g, 25, 15, 27, 18, T_WATER_S);

    // 7. Six Tournament Cages (1 Qualifier + 2 Semifinals + 3 Endurance Quarterfinals)
    // Tier-1 Qualifier Cage (x=20..32, y=6..12)
    buildCage(g, 20, 6, 32, 12);
    g[6][cx] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;
    g[12][cx] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;

    // Tier-2 West Semifinal Cage (x=11..22, y=14..20) with H-door + V-door!
    buildCage(g, 11, 14, 22, 20);
    g[14][16] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;
    g[17][22] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C;

    // Tier-2 East Semifinal Cage (x=30..41, y=14..20) with H-door + V-door!
    buildCage(g, 30, 14, 41, 20);
    g[14][36] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;
    g[17][30] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C;

    // Tier-3 Three Endurance Cages (y=22..29)
    buildCage(g, 7, 22, 18, 29);
    g[22][12] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;
    g[29][12] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;

    buildCage(g, 20, 22, 32, 29);
    g[22][cx] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;
    g[29][cx] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;

    buildCage(g, 34, 22, 45, 29);
    g[22][40] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;
    g[29][40] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;

    // 8. South Champion Colosseum Partition at y=32
    for (let x = 16; x <= 36; x++) g[32][x] = T_WALL;
    for (let x = 20; x <= 32; x++) g[32][x] = T_GRATE;
    g[32][cx] = T_DOOR_C;

    enclosePerimeter(g);

    const arrival = { x: cx, y: 4 };
    const exits = [
      { x: 22, y: 4, kind: 'bailout', label: '북측 토너먼트 조기 철수 아치 (<)' },
      { x: cx, y: 37, kind: 'champion', label: '남측 우승 보스 링 귀환 아치 (<)' },
    ];

    const props = [];
    const wallProps = [];
    const floorPads = [];
    const lights = [];
    const lootTargets = [];

    // North Crown Entry
    props.push({ name: 'gnt_korone_default_statue', tx: 30.8, ty: 4.8, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 30.8 * TILE, y: 4.0 * TILE });
    props.push({ name: 'gnt_koronesuki_statue', tx: 20.4, ty: 5.0, anchor: 'grounded' });

    // Tier-1 Qualifier Cage & Outer Wings
    props.push({ name: 'gnt_boxing_corner_post', tx: 22.4, ty: 9.6, anchor: 'grounded' });
    props.push({ name: 'gnt_punching_bag', tx: 30.6, ty: 9.8, anchor: 'grounded' });
    props.push({ name: 'gnt_koronesuki_corner_stool', tx: 18.4, ty: 12.2, anchor: 'grounded' });
    props.push({ name: 'gnt_koronesuki_corner_stool', tx: 34.6, ty: 12.2, anchor: 'grounded' });
    props.push({ name: 'gnt_prize_chest', tx: 29.6, ty: 11.4, anchor: 'grounded' });
    lootTargets.push({ x: 29, y: 10 });

    // Tier-2 Semifinals with Cheering Koronesuki!
    props.push({ name: 'gnt_weapon_rack', tx: 14.2, ty: 17.6, anchor: 'grounded' });
    props.push({ name: 'gnt_koronesuki_statue', tx: 19.6, ty: 16.4, anchor: 'grounded' });
    props.push({ name: 'gnt_prize_chest', tx: 19.6, ty: 19.4, anchor: 'grounded' });
    lootTargets.push({ x: 19, y: 18 });
    props.push({ name: 'gnt_yubi_trophy_case', tx: 38.6, ty: 17.6, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 38.6 * TILE, y: 16.8 * TILE });
    props.push({ name: 'gnt_koronesuki_statue', tx: 33.4, ty: 16.4, anchor: 'grounded' });
    props.push({ name: 'gnt_prize_chest', tx: 33.4, ty: 19.4, anchor: 'grounded' });
    lootTargets.push({ x: 33, y: 18 });

    // Tier-3 Three Endurance Cages (West Arcade + Center Scoreboard & Koronesuki Cheering Squads + East Cornet Bakery!)
    props.push({ name: 'gnt_arcade_marathon_rig', tx: 12.6, ty: 27.1, anchor: 'grounded' });
    lights.push({ kind: 'crt', x: 12.6 * TILE, y: 26.1 * TILE });
    props.push({ name: 'gnt_koronesuki_corner_stool', tx: 9.2, ty: 24.4, anchor: 'grounded' });
    props.push({ name: 'gnt_prize_chest', tx: 16.4, ty: 28.5, anchor: 'grounded' });
    lootTargets.push({ x: 16, y: 27 });

    props.push({ name: 'gnt_arena_scoreboard', tx: cx + 0.5, ty: 27.0, anchor: 'grounded' });
    lights.push({ kind: 'crt', x: (cx + 0.5) * TILE, y: 26.0 * TILE });
    props.push({ name: 'gnt_koronesuki_cheer_trio', tx: 22.8, ty: 28.5, anchor: 'grounded' });
    props.push({ name: 'gnt_koronesuki_cheer_trio', tx: 30.2, ty: 28.5, anchor: 'grounded' });

    props.push({ name: 'gnt_cornet_bakery_cart', tx: 40.4, ty: 27.1, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 40.4 * TILE, y: 26.1 * TILE });
    props.push({ name: 'gnt_koronesuki_corner_stool', tx: 43.8, ty: 24.4, anchor: 'grounded' });
    props.push({ name: 'gnt_prize_chest', tx: 36.4, ty: 28.5, anchor: 'grounded' });
    lootTargets.push({ x: 37, y: 27 });

    // South Collector Promenade: Flanking Koronesuki Cheering Squads!
    props.push({ name: 'gnt_koronesuki_cheer_trio', tx: 16.2, ty: 31.4, anchor: 'grounded' });
    props.push({ name: 'gnt_koronesuki_cheer_trio', tx: 36.8, ty: 31.4, anchor: 'grounded' });

    // South Champion Boss Colosseum
    props.push({ name: 'gnt_korone_champion_altar', tx: cx + 0.5, ty: 35.8, anchor: 'grounded' });
    lights.push({ kind: 'hero', x: (cx + 0.5) * TILE, y: 35.0 * TILE });
    props.push({ name: 'gnt_korone_doog_statue', tx: 21.0, ty: 35.8, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 21.0 * TILE, y: 34.8 * TILE });
    props.push({ name: 'gnt_korone_viking_statue', tx: 32.0, ty: 35.8, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 32.0 * TILE, y: 34.8 * TILE });
    props.push({ name: 'gnt_koronesuki_statue', tx: 23.8, ty: 37.8, anchor: 'grounded' });
    props.push({ name: 'gnt_koronesuki_statue', tx: 29.2, ty: 37.8, anchor: 'grounded' });
    props.push({ name: 'gnt_prize_chest', tx: 21.2, ty: 37.8, anchor: 'grounded' });
    props.push({ name: 'gnt_prize_chest', tx: 31.8, ty: 37.8, anchor: 'grounded' });
    lootTargets.push({ x: 21, y: 36 }, { x: 31, y: 36 });

    const warpCoords = [
      [cx, 8], [16, 16], [36, 16],
      [12, 23], [cx, 23], [40, 23], [cx, 31],
    ];
    for (const [wx, wy] of warpCoords) {
      floorPads.push({ kind: 'warp', x: wx, y: wy });
      lights.push({ kind: 'warp', x: (wx + 0.5) * TILE, y: (wy + 0.5) * TILE });
    }
    const trapCoords = [
      [cx, 10], [16, 18], [36, 18], [9, 27], [43, 27],
    ];
    for (const [tx, ty] of trapCoords) {
      floorPads.push({ kind: 'trap', x: tx, y: ty });
      lights.push({ kind: 'trap', x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE });
    }

    const braziers = [
      [18.4, 9.6], [34.6, 9.6],
      [10.2, 17.6], [42.8, 17.6],
      [23.4, 31.2], [29.6, 31.2],
      [18.6, 36.2], [34.4, 36.2],
    ];
    for (const [bx, by] of braziers) {
      props.push({ name: 'gnt_arena_brazier', tx: bx, ty: by, anchor: 'grounded' });
      lights.push({ kind: 'fire', x: bx * TILE, y: (by - 1.2) * TILE, groundY: by * TILE });
    }

    wallProps.push({ name: 'gnt_wall_korone_banner', tx: cx, ty: 1 });
    wallProps.push({ name: 'gnt_wall_bone_crest', tx: 22, ty: 1 });
    wallProps.push({ name: 'gnt_wall_bone_crest', tx: 30, ty: 1 });
    wallProps.push({ name: 'gnt_wall_sconce', tx: 18, ty: 32 });
    wallProps.push({ name: 'gnt_wall_sconce', tx: 34, ty: 32 });
    wallProps.push({ name: 'gnt_wall_bone_crest', tx: 19, ty: 32 });
    wallProps.push({ name: 'gnt_wall_bone_crest', tx: 33, ty: 32 });

    return {
      variant: 'tree',
      title: '2. 피라미드 3단 내구 토너먼트 (53×41 · DCSS gauntlet_77_tree 3단 계단형 대진표)',
      w, h, grid: g, arrival, exits, props, wallProps, floorPads, lights,
      lootTargets,
      arenaCount: 6,
      focusHero: { x: cx + 0.5, y: 35.4 },
      focusExhibit: { x: 22.5, y: 17.0 },
    };
  }

  // --- VARIANT 3: HOURGLASS CHOKE-POINT CENTRAL RING (47x43 · DCSS gauntlet_mixed_choke_point) ---
  function buildChokeVariant(rng) {
    const w = 47, h = 43;
    const g = createGrid(w, h, T_VOID);
    const cx = 23;

    // 1. Wide North Triple-Choice Arena Deck (x=2..44, y=2..14)
    fillRect(g, 6, 2, 40, 5, T_HALL);
    fillRect(g, 2, 6, 44, 13, T_HALL);
    fillRect(g, 6, 14, 40, 14, T_HALL);

    // 2. Narrow Hourglass Waist Central Mega-Ring (x=13..33, y=16..24 — HUGE deep West/East T_VOID notches!)
    fillRect(g, 13, 16, 33, 24, T_RING);
    fillRect(g, 13, 17, 15, 23, T_WATER_D);
    fillRect(g, 15, 17, 15, 23, T_WATER_S);
    fillRect(g, 31, 17, 33, 23, T_WATER_D);
    fillRect(g, 31, 17, 31, 23, T_WATER_S);

    // 3. Wide South Twin Endurance Arenas (x=4..42, y=26..33)
    fillRect(g, 6, 26, 40, 26, T_HALL);
    fillRect(g, 4, 27, 42, 33, T_HALL);

    // 4. Protruding South DOOG Boss Colosseum (x=14..32, y=35..40)
    fillRect(g, 14, 35, 32, 39, T_RING);
    fillRect(g, 16, 40, 30, 40, T_RING);

    // 5. Championship Crimson Runways
    fillRect(g, 22, 3, 24, 39, T_CARPET);
    fillRect(g, 8, 5, 38, 5, T_CARPET);
    fillRect(g, 8, 14, 38, 14, T_CARPET);
    fillRect(g, 8, 26, 38, 26, T_CARPET);
    fillRect(g, 19, 18, 27, 22, T_CARPET);

    // 6. North 3 Choice Cages (y=6..13)
    buildCage(g, 4, 6, 14, 13);
    g[6][9] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;
    g[13][9] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;

    buildCage(g, 17, 6, 29, 13);
    g[6][cx] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;
    g[13][cx] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;

    buildCage(g, 32, 6, 42, 13);
    g[6][37] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;
    g[13][37] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;

    // 7. Hourglass Waist North/South Sealed Grate Gates (y=15 & y=25)
    for (let x = 13; x <= 33; x++) { g[15][x] = T_WALL; g[25][x] = T_WALL; }
    for (let x = 17; x <= 29; x++) { g[15][x] = T_GRATE; g[25][x] = T_GRATE; }
    g[15][cx] = T_DOOR_C;
    g[25][cx] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;

    // 8. South Twin Tier-2 Cages (with BOTH H-door & V-door!)
    buildCage(g, 6, 27, 20, 33);
    g[27][13] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;
    g[30][20] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C;

    buildCage(g, 26, 27, 40, 33);
    g[27][33] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;
    g[30][26] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C;

    // 9. Protruding Boss Colosseum Gate at y=34
    for (let x = 14; x <= 32; x++) g[34][x] = T_WALL;
    for (let x = 18; x <= 28; x++) g[34][x] = T_GRATE;
    g[34][cx] = T_DOOR_C;

    enclosePerimeter(g);

    const arrival = { x: cx, y: 4 };
    const exits = [
      { x: 19, y: 4, kind: 'bailout', label: '북측 모래시계 조기 철수 아치 (<)' },
      { x: cx, y: 39, kind: 'champion', label: '남측 DOOG 챔피언 우승 아치 (<)' },
    ];

    const props = [];
    const wallProps = [];
    const floorPads = [];
    const lights = [];
    const lootTargets = [];

    // North Entry Promenade
    props.push({ name: 'gnt_koronesuki_statue', tx: 8.2, ty: 4.8, anchor: 'grounded' });
    props.push({ name: 'gnt_cornet_bakery_cart', tx: 11.8, ty: 4.8, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 11.8 * TILE, y: 4.0 * TILE });
    props.push({ name: 'gnt_arcade_marathon_rig', tx: 35.2, ty: 4.8, anchor: 'grounded' });
    lights.push({ kind: 'crt', x: 35.2 * TILE, y: 4.0 * TILE });
    props.push({ name: 'gnt_koronesuki_statue', tx: 39.2, ty: 4.8, anchor: 'grounded' });
    props.push({ name: 'gnt_korone_default_statue', tx: 27.6, ty: 4.8, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 27.6 * TILE, y: 3.8 * TILE });

    // North 3 Tier-1 Cages with Koronesuki Mascots!
    props.push({ name: 'gnt_punching_bag', tx: 7.4, ty: 10.2, anchor: 'grounded' });
    props.push({ name: 'gnt_koronesuki_corner_stool', tx: 12.2, ty: 9.4, anchor: 'grounded' });
    props.push({ name: 'gnt_prize_chest', tx: 12.2, ty: 12.2, anchor: 'grounded' });
    lootTargets.push({ x: 12, y: 11 });

    props.push({ name: 'gnt_weapon_rack', tx: 20.6, ty: 10.2, anchor: 'grounded' });
    props.push({ name: 'gnt_yubi_trophy_case', tx: 26.8, ty: 10.2, anchor: 'grounded' });
    props.push({ name: 'gnt_koronesuki_cheer_trio', tx: cx + 0.5, ty: 12.4, anchor: 'grounded' });
    lootTargets.push({ x: cx, y: 11 });

    props.push({ name: 'gnt_boxing_corner_post', tx: 39.4, ty: 10.2, anchor: 'grounded' });
    props.push({ name: 'gnt_koronesuki_corner_stool', tx: 34.8, ty: 9.4, anchor: 'grounded' });
    props.push({ name: 'gnt_prize_chest', tx: 34.8, ty: 12.2, anchor: 'grounded' });
    lootTargets.push({ x: 35, y: 11 });

    // Hourglass Waist Central Mega-Ring: 24H Jumbotron + Viking Korone + Koronesuki Cheering Trio & Cornerman!
    props.push({ name: 'gnt_arena_scoreboard', tx: cx + 0.5, ty: 20.2, anchor: 'grounded' });
    lights.push({ kind: 'crt', x: (cx + 0.5) * TILE, y: 19.2 * TILE });
    props.push({ name: 'gnt_koronesuki_cheer_trio', tx: cx + 0.5, ty: 22.8, anchor: 'grounded' });
    props.push({ name: 'gnt_korone_viking_statue', tx: 18.2, ty: 20.8, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 18.2 * TILE, y: 19.8 * TILE });
    props.push({ name: 'gnt_koronesuki_statue', tx: 28.8, ty: 20.8, anchor: 'grounded' });
    props.push({ name: 'gnt_boxing_corner_post', tx: 18.2, ty: 24.0, anchor: 'grounded' });
    props.push({ name: 'gnt_boxing_corner_post', tx: 28.8, ty: 24.0, anchor: 'grounded' });

    // South Twin Tier-2 Cages with Cheering Koronesuki!
    props.push({ name: 'gnt_weapon_rack', tx: 10.6, ty: 30.4, anchor: 'grounded' });
    props.push({ name: 'gnt_koronesuki_cheer_trio', tx: 10.6, ty: 32.6, anchor: 'grounded' });
    props.push({ name: 'gnt_prize_chest', tx: 17.6, ty: 32.4, anchor: 'grounded' });
    lootTargets.push({ x: 17, y: 31 });

    props.push({ name: 'gnt_yubi_trophy_case', tx: 36.6, ty: 30.4, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 36.6 * TILE, y: 29.6 * TILE });
    props.push({ name: 'gnt_koronesuki_cheer_trio', tx: 36.4, ty: 32.6, anchor: 'grounded' });
    props.push({ name: 'gnt_prize_chest', tx: 29.4, ty: 32.4, anchor: 'grounded' });
    lootTargets.push({ x: 29, y: 31 });

    // Protruding South DOOG Boss Colosseum
    props.push({ name: 'gnt_korone_champion_altar', tx: cx + 0.5, ty: 37.8, anchor: 'grounded' });
    lights.push({ kind: 'hero', x: (cx + 0.5) * TILE, y: 37.0 * TILE });
    props.push({ name: 'gnt_korone_doog_statue', tx: 18.0, ty: 37.8, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 18.0 * TILE, y: 36.8 * TILE });
    props.push({ name: 'gnt_korone_viking_statue', tx: 29.0, ty: 37.8, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 29.0 * TILE, y: 36.8 * TILE });
    props.push({ name: 'gnt_koronesuki_statue', tx: 20.6, ty: 39.8, anchor: 'grounded' });
    props.push({ name: 'gnt_koronesuki_statue', tx: 26.4, ty: 39.8, anchor: 'grounded' });
    props.push({ name: 'gnt_prize_chest', tx: 18.2, ty: 39.8, anchor: 'grounded' });
    props.push({ name: 'gnt_prize_chest', tx: 28.8, ty: 39.8, anchor: 'grounded' });
    lootTargets.push({ x: 18, y: 38 }, { x: 28, y: 38 });

    const warpCoords = [
      [9, 8], [cx, 8], [37, 8],
      [cx, 16], [cx, 24],
      [13, 29], [33, 29], [cx, 33],
    ];
    for (const [wx, wy] of warpCoords) {
      floorPads.push({ kind: 'warp', x: wx, y: wy });
      lights.push({ kind: 'warp', x: (wx + 0.5) * TILE, y: (wy + 0.5) * TILE });
    }
    const trapCoords = [
      [9, 11], [37, 11], [20, 22], [26, 22], [13, 31], [33, 31],
    ];
    for (const [tx, ty] of trapCoords) {
      floorPads.push({ kind: 'trap', x: tx, y: ty });
      lights.push({ kind: 'trap', x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE });
    }

    const braziers = [
      [16.0, 4.4], [31.0, 4.4],
      [18.2, 17.6], [28.8, 17.6],
      [21.6, 29.2], [25.4, 29.2],
      [16.2, 36.6], [30.8, 36.6],
    ];
    for (const [bx, by] of braziers) {
      props.push({ name: 'gnt_arena_brazier', tx: bx, ty: by, anchor: 'grounded' });
      lights.push({ kind: 'fire', x: bx * TILE, y: (by - 1.2) * TILE, groundY: by * TILE });
    }

    wallProps.push({ name: 'gnt_wall_korone_banner', tx: cx, ty: 1 });
    wallProps.push({ name: 'gnt_wall_bone_crest', tx: 17, ty: 1 });
    wallProps.push({ name: 'gnt_wall_bone_crest', tx: 29, ty: 1 });
    wallProps.push({ name: 'gnt_wall_sconce', tx: 16, ty: 34 });
    wallProps.push({ name: 'gnt_wall_sconce', tx: 30, ty: 34 });
    wallProps.push({ name: 'gnt_wall_bone_crest', tx: 17, ty: 34 });
    wallProps.push({ name: 'gnt_wall_bone_crest', tx: 29, ty: 34 });

    return {
      variant: 'choke',
      title: '3. 모래시계 협곡 · 중앙 링 결전 (47×43 · DCSS gauntlet_mixed_choke_point 모래시계 결전)',
      w, h, grid: g, arrival, exits, props, wallProps, floorPads, lights,
      lootTargets,
      arenaCount: 6,
      focusHero: { x: cx + 0.5, y: 20.5 },
      focusExhibit: { x: 23.0, y: 31.0 },
    };
  }

  function buildMap(variant, seed) {
    const rng = makeRng(`${variant}::${seed}`);
    let m;
    if (variant === 'tree') m = buildTreeVariant(rng);
    else if (variant === 'choke') m = buildChokeVariant(rng);
    else m = buildBranchVariant(rng);

    const targets = [...m.exits, ...m.lootTargets];
    m.audit = auditConnectivity(m.grid, m.arrival, targets);
    m.seed = seed;
    return m;
  }

  // =========================================================================
  // 16-bit Pixel-Art + HoloWater Moat + HoloPortalDoorFit + PixelCore Renderer
  // =========================================================================
  function drawCodeFallbackProp(ctx, name, cx, bottomY) {
    ctx.fillStyle = '#5c222a';
    ctx.fillRect(Math.round(cx - 12), Math.round(bottomY - 22), 24, 20);
    ctx.strokeStyle = '#ffd659';
    ctx.strokeRect(Math.round(cx - 11.5), Math.round(bottomY - 21.5), 23, 19);
  }

  function drawGroundedShadow(ctx, cx, bottomY, rw) {
    const hw = Math.max(8, Math.round(rw * 0.44));
    ctx.fillStyle = 'rgba(12, 6, 8, 0.48)';
    ctx.fillRect(Math.round(cx - hw), Math.round(bottomY - 3), hw * 2, 4);
    ctx.fillStyle = 'rgba(12, 6, 8, 0.22)';
    ctx.fillRect(Math.round(cx - hw - 2), Math.round(bottomY - 1), (hw + 2) * 2, 3);
  }

  function drawDoorTile(ctx, baseCanvas, tx, ty, isOpen, isVert) {
    const px = tx * TILE, py = ty * TILE;
    const key = isOpen ? 'door_arena_open' : 'door_arena_closed';
    const img = window.getGauntletForge ? window.getGauntletForge(key) : null;
    const vwall = window.getGauntletForge ? window.getGauntletForge(`wall_vert_${(tx + ty) % 3}`) : null;

    if (img && typeof HoloPortalDoorFit !== 'undefined') {
      HoloPortalDoorFit.drawFittedDoor(ctx, baseCanvas, tx, ty, img, { isVert, isOpen, vimg: vwall });
      return;
    }
    if (img) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, px + Math.round((TILE - img.naturalWidth) / 2), py + (TILE - img.naturalHeight));
    } else {
      ctx.fillStyle = isOpen ? '#24181c' : '#8a2330';
      ctx.fillRect(px + 2, py + 1, 28, 30);
      ctx.fillStyle = '#ffd659';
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
    const useForge = window.GAUNTLET_FORGE_ENABLED !== false;

    // 1. Deep colosseum void
    ctx.fillStyle = '#120d10';
    ctx.fillRect(0, 0, c.width, c.height);

    // 2. Colosseum Flagstone, Boxing-Ring Canvas, Crimson Velvet Runway & Sapphire Moat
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
        if (t === T_VOID || t === T_WALL || t === T_GRATE) continue;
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
            ctx.fillStyle = t === T_WATER_D ? '#183457' : '#347ca9';
            ctx.fillRect(px, py, TILE, TILE);
          }
        } else if (t === T_HALL) {
          const arr = ((x + y) & 1) ? floors.stoneLight : floors.stoneDark;
          ctx.drawImage(arr[hash2(x, y, 23) % arr.length], px, py);
        } else if (isDoor(t)) {
          const carpetRun =
            (x > 0 && x + 1 < w && (grid[y][x - 1] === T_CARPET || grid[y][x + 1] === T_CARPET)) ||
            (y > 0 && y + 1 < h && (grid[y - 1][x] === T_CARPET || grid[y + 1][x] === T_CARPET));
          const arr = carpetRun ? floors.carpet32 : floors.ring32;
          ctx.drawImage(arr[hash2(x, y, 31) % arr.length], px, py);
        } else if (t === T_RING) {
          ctx.drawImage(floors.ring32[hash2(x, y, 31) % floors.ring32.length], px, py);
          // Subtle boxing-ring gold-and-crimson boundary tape where T_RING borders grates/walls
          const tape = '#d9a441';
          if (y > 0 && grid[y - 1][x] === T_GRATE) { ctx.fillStyle = tape; ctx.fillRect(px, py + 2, TILE, 1); }
          if (y + 1 < h && grid[y + 1][x] === T_GRATE) { ctx.fillStyle = tape; ctx.fillRect(px, py + TILE - 3, TILE, 1); }
          if (x > 0 && grid[y][x - 1] === T_GRATE) { ctx.fillStyle = tape; ctx.fillRect(px + 2, py, 1, TILE); }
          if (x + 1 < w && grid[y][x + 1] === T_GRATE) { ctx.fillStyle = tape; ctx.fillRect(px + TILE - 3, py, 1, TILE); }
        } else if (t === T_CARPET) {
          ctx.drawImage(floors.carpet32[hash2(x, y, 47) % floors.carpet32.length], px, py);
          const gold = '#ffd659';
          const ivory = '#f5efe2';
          const borderEdge = (nt) => nt !== T_CARPET && !isSolid(nt) && !isDoor(nt);
          if (y > 0 && borderEdge(grid[y - 1][x])) {
            ctx.fillStyle = gold; ctx.fillRect(px, py + 1, TILE, 1);
            ctx.fillStyle = ivory; ctx.fillRect(px, py + 2, TILE, 1);
          }
          if (y + 1 < h && borderEdge(grid[y + 1][x])) {
            ctx.fillStyle = ivory; ctx.fillRect(px, py + TILE - 3, TILE, 1);
            ctx.fillStyle = gold; ctx.fillRect(px, py + TILE - 2, TILE, 1);
          }
          if (x > 0 && borderEdge(grid[y][x - 1])) {
            ctx.fillStyle = gold; ctx.fillRect(px + 1, py, 1, TILE);
            ctx.fillStyle = ivory; ctx.fillRect(px + 2, py, 1, TILE);
          }
          if (x + 1 < w && borderEdge(grid[y][x + 1])) {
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
          ctx.fillStyle = 'rgba(10, 5, 7, 0.38)';
          ctx.fillRect(px, py, TILE, 5);
          ctx.fillStyle = 'rgba(10, 5, 7, 0.16)';
          ctx.fillRect(px, py + 5, TILE, 3);
        }
        if (isSolid(grid[y][x - 1])) {
          ctx.fillStyle = 'rgba(10, 5, 7, 0.22)';
          ctx.fillRect(px, py, 4, TILE);
        }
      }
    }

    // 4. Flat Walkable DCSS Gauntlet Transporter Warp Pads & Dispersal Traps
    for (const fp of map.floorPads) {
      const px = fp.x * TILE, py = fp.y * TILE;
      const key = fp.kind === 'warp' ? 'gnt_transporter_pad' : 'gnt_dispersal_trap';
      const img = useForge && window.getGauntletForge(key);
      if (img) {
        ctx.drawImage(img, px + Math.round((TILE - img.naturalWidth) / 2), py + Math.round((TILE - img.naturalHeight) / 2));
      } else {
        ctx.fillStyle = fp.kind === 'warp' ? '#2cb8e6' : '#c94040';
        ctx.fillRect(px + 5, py + 5, 22, 22);
        ctx.fillStyle = '#ffd659';
        ctx.fillRect(px + 12, py + 12, 8, 8);
      }
    }

    // 5. Seamless 6.3 Colosseum Walls & Transparent Arena Cage Grates (0px flush 26px + unified 6px coping!)
    const drawRotatedHorizCap = (img, px, py) => {
      ctx.save();
      ctx.translate(px + TILE / 2, py + TILE / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.drawImage(img, -TILE / 2, -TILE / 2);
      ctx.restore();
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
        const vidx = hash2(x, y, 613) % 3;

        if (showFace) {
          // Exact unified 6px Korone Colosseum Ivory-Crimson-Gold roof coping (0px flush between brick wall & cage grate!)
          ctx.fillStyle = '#140d10';
          ctx.fillRect(px, py, TILE, 1);
          ctx.fillStyle = '#f5efe2';
          ctx.fillRect(px, py + 1, TILE, 1);
          ctx.fillStyle = '#d93848';
          ctx.fillRect(px, py + 2, TILE, 2);
          ctx.fillStyle = '#f7ca48';
          ctx.fillRect(px, py + 4, TILE, 1);
          ctx.fillStyle = '#291a1c';
          ctx.fillRect(px, py + 5, TILE, 1);

          if (t === T_GRATE) {
            const gf = useForge && window.getGauntletForge(`wall_grate_face_${vidx}`);
            if (gf) ctx.drawImage(gf, px, py + WALL_TOP);
            else { ctx.fillStyle = '#332d38'; ctx.fillRect(px, py + WALL_TOP, TILE, WALL_H); }
          } else {
            const wf = useForge && window.getGauntletForge(`wall_arena_${vidx}`);
            if (wf) ctx.drawImage(wf, px, py + WALL_TOP);
            else { ctx.fillStyle = '#734936'; ctx.fillRect(px, py + WALL_TOP, TILE, WALL_H); }
          }
        } else {
          if (t === T_GRATE) {
            const gv = useForge && window.getGauntletForge(`wall_grate_vert_${y % 3}`);
            if (gv) {
              if (horizParapet) drawRotatedHorizCap(gv, px, py);
              else ctx.drawImage(gv, px, py);
            } else { ctx.fillStyle = '#2f2933'; ctx.fillRect(px, py, TILE, TILE); }
          } else {
            const wv = useForge && window.getGauntletForge(`wall_vert_${vidx}`);
            const isThickMass = ((leftWall || rightWall) && (upWall || downWall || southIsVertDoor)) || southIsVertDoor;
            if (wv && !isThickMass) {
              if (horizParapet) drawRotatedHorizCap(wv, px, py);
              else ctx.drawImage(wv, px, py);
            } else {
              // Connected monolithic colosseum roof cap (pure 1:1 blits, crimson-gold coping ONLY on exposed edges!)
              if (wv) {
                ctx.drawImage(wv, 5, 0, 22, TILE, px, py, 22, TILE);
                ctx.drawImage(wv, 5, 0, 10, TILE, px + 22, py, 10, TILE);
              } else {
                ctx.fillStyle = '#261b1e';
                ctx.fillRect(px, py, TILE, TILE);
              }
              const dark = '#140d10';
              const ivory = '#f5efe2';
              const crimson = '#d93848';
              const gold = '#f7ca48';
              if (!upWall) {
                ctx.fillStyle = dark; ctx.fillRect(px, py, TILE, 1);
                ctx.fillStyle = ivory; ctx.fillRect(px, py + 1, TILE, 1);
                ctx.fillStyle = crimson; ctx.fillRect(px, py + 2, TILE, 1);
                ctx.fillStyle = gold; ctx.fillRect(px, py + 3, TILE, 1);
              }
              if (!downWall && !southIsVertDoor) {
                ctx.fillStyle = gold; ctx.fillRect(px, py + TILE - 4, TILE, 1);
                ctx.fillStyle = crimson; ctx.fillRect(px, py + TILE - 3, TILE, 1);
                ctx.fillStyle = ivory; ctx.fillRect(px, py + TILE - 2, TILE, 1);
                ctx.fillStyle = dark; ctx.fillRect(px, py + TILE - 1, TILE, 1);
              }
              if (!leftWall) {
                ctx.fillStyle = dark; ctx.fillRect(px, py, 1, TILE);
                ctx.fillStyle = ivory; ctx.fillRect(px + 1, py, 1, TILE);
                ctx.fillStyle = crimson; ctx.fillRect(px + 2, py, 1, TILE);
                ctx.fillStyle = gold; ctx.fillRect(px + 3, py, 1, TILE);
              }
              if (!rightWall) {
                ctx.fillStyle = gold; ctx.fillRect(px + TILE - 4, py, 1, TILE);
                ctx.fillStyle = crimson; ctx.fillRect(px + TILE - 3, py, 1, TILE);
                ctx.fillStyle = ivory; ctx.fillRect(px + TILE - 2, py, 1, TILE);
                ctx.fillStyle = dark; ctx.fillRect(px + TILE - 1, py, 1, TILE);
              }
            }
          }
        }
      }
    }

    // 6. Wall-Mounted Hololive ▶ Arena Signs, Crossed-Bone Shields & Colosseum Sconces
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
      const img = useForge && window.getGauntletForge(wp.name);
      if (img) {
        ctx.drawImage(img, Math.round(centerX - img.naturalWidth / 2), py + Math.round((WALL_H - img.naturalHeight) / 2));
      }
      if (wp.name === 'gnt_wall_sconce') {
        dynamicLights.push({ kind: 'sconce', x: centerX, y: py + 9 });
      }
    }

    // 7. D-1 Bone-Crested Arena Gate Double Doors (HoloPortalDoorFit 0px silhouette seal!)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = grid[y][x];
        if (!isDoor(t)) continue;
        const isOpen = doorsForcedOpen !== null ? doorsForcedOpen : (t === T_DOOR_O);
        const isVert = isVertDoorAt(x, y);
        drawDoorTile(ctx, c, x, y, isOpen, isVert);
      }
    }

    // 8. Gauntlet Return Arches ONLY (`exit_gauntlet_holo` <) — ZERO duplicate entry portal inside!
    for (const ex of map.exits) {
      const px = ex.x * TILE, py = ex.y * TILE;
      const img = useForge && window.getGauntletForge('exit_gauntlet_holo');
      if (img) ctx.drawImage(img, px + Math.round((TILE - img.naturalWidth) / 2), py + Math.round((TILE - img.naturalHeight) / 2));
      else { ctx.fillStyle = '#ffd659'; ctx.fillRect(px + 4, py + 4, 24, 24); }
    }

    // 9. Depth-sorted Korone 24H Endurance Colosseum Props & Statues
    const sortedProps = [...map.props].sort((a, b) => a.ty - b.ty);
    for (const p of sortedProps) {
      const cx = Math.round(p.tx * TILE);
      const by = Math.round(p.ty * TILE);
      const img = useForge && window.getGauntletForge(p.name);
      drawGroundedShadow(ctx, cx, by, img ? img.naturalWidth : 28);
      if (img) ctx.drawImage(img, Math.round(cx - img.naturalWidth / 2), Math.round(by - img.naturalHeight));
      else drawCodeFallbackProp(ctx, p.name, cx, by);
    }

    // 10. PixelCore 2D Computed Colosseum Stadium Spotlights, Brazier Fire & Warp Pad Glow
    if (typeof HoloPixelLight !== 'undefined') {
      const tileMask = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const t = grid[y][x];
          if (t === T_VOID) tileMask[y * w + x] = 0;
          else if (t === T_WALL || t === T_GRATE) tileMask[y * w + x] = 1;
          else tileMask[y * w + x] = 2;
        }
      }

      const points = [];
      const spots = [];

      for (const ex of map.exits) {
        points.push({ x: (ex.x + 0.5) * TILE, y: (ex.y + 0.5) * TILE, rx: 94, ry: 76, color: [255, 240, 178], intensity: 0.92, soft: true });
      }

      const seen = new Set();
      for (const l of dynamicLights) {
        const lk = `${l.kind}:${Math.round(l.x)},${Math.round(l.y)}`;
        if (seen.has(lk)) continue;
        seen.add(lk);
        if (l.kind === 'hero') {
          spots.push({
            sx: l.x, sy: l.y - 78, tx: l.x, ty: l.y + 24,
            rNear: 14, rFar: 74, color: [255, 224, 134], intensity: 0.92,
            coreWidth: 0.36, coreIntensity: 0.42, coreColor: [255, 250, 232],
          });
          points.push({ x: l.x, y: l.y + 8, rx: 144, ry: 112, color: [255, 198, 108], intensity: 0.74, soft: true });
        } else if (l.kind === 'fire') {
          points.push({ x: l.x, y: l.groundY || (l.y + 34), rx: 122, ry: 96, color: [255, 188, 96], intensity: 0.86, soft: true });
        } else if (l.kind === 'crt') {
          points.push({ x: l.x, y: l.y + 10, rx: 108, ry: 84, color: [110, 224, 255], intensity: 0.72, soft: true });
        } else if (l.kind === 'gold') {
          points.push({ x: l.x, y: l.y + 8, rx: 96, ry: 78, color: [255, 214, 118], intensity: 0.70, soft: true });
        } else if (l.kind === 'warp') {
          points.push({ x: l.x, y: l.y, rx: 58, ry: 48, color: [92, 222, 255], intensity: 0.66, soft: true });
        } else if (l.kind === 'trap') {
          points.push({ x: l.x, y: l.y, rx: 46, ry: 38, color: [255, 130, 120], intensity: 0.50, soft: true });
        } else if (l.kind === 'sconce') {
          points.push({ x: l.x, y: l.y + 16, rx: 86, ry: 68, color: [255, 196, 104], intensity: 0.74, soft: true });
        }
      }

      HoloPixelLight.applyComputedLightMap(ctx, {
        bounds: { x: 0, y: 0, w: c.width, h: c.height },
        ambient: [0.60, 0.56, 0.62],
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
        if (l.kind === 'fire') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 20, 16, ['rgba(255,224,132,0.46)', 'rgba(255,126,56,0.18)'], { blend: 'lighter' });
        } else if (l.kind === 'sconce') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 16, 14, ['rgba(255,216,124,0.40)', 'rgba(246,122,52,0.16)'], { blend: 'lighter' });
        } else if (l.kind === 'warp') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 16, 14, ['rgba(128,240,255,0.34)', 'rgba(255,218,110,0.14)'], { blend: 'lighter' });
        }
      }
      for (const ex of map.exits) {
        HoloPixelLight.drawGlow(ctx, (ex.x + 0.5) * TILE, (ex.y + 0.5) * TILE, 22, 18, ['rgba(255,244,186,0.38)', 'rgba(255,176,82,0.14)'], { blend: 'lighter' });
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

  let currentVariant = params.get('variant') || 'branch';
  if (!['branch', 'tree', 'choke'].includes(currentVariant)) currentVariant = 'branch';
  let currentSeed = params.get('seed') || seedInput.value || 'korone-24h-01';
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

    const loadedCount = Object.keys(window.GAUNTLET_FORGE_LOADED_MAP || {}).length;
    const totalCount = (window.GAUNTLET_FORGE_NAMES || []).length;
    const a = currentMap.audit;
    const doorState = doorsForcedOpen === null ? '시드 기본' : (doorsForcedOpen ? '전부 열림' : '전부 닫힘');
    statusEl.textContent =
      `${currentMap.title} · 시드 "${currentMap.seed}" · ` +
      `스프라이트 ${loadedCount}/${totalCount} · 투기장 ${currentMap.arenaCount}관문 · ` +
      `BFS ${a.allReached ? 'OK' : 'FAIL'} (${a.reachableCount}칸 · 문밀착 ${a.unsealedDoors.length === 0 ? 'OK' : 'FAIL'} [${a.doorCount}개]) · ` +
      `투기장문: ${doorState} · 보기: ${viewMode === 'overview' ? '전체 1×' : '확대 2×'}`;

    window.PORTAL_GAUNTLET_FULL_CANVAS = renderedFull;
    window.PORTAL_GAUNTLET_STATE = {
      ready: true,
      variant: currentVariant,
      seed: currentSeed,
      width: currentMap.w,
      height: currentMap.h,
      loadedCount,
      totalCount,
      arenaCount: currentMap.arenaCount,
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
    currentSeed = seedInput.value.trim() || 'korone-24h-01';
    rebuild();
  });
  document.getElementById('random').addEventListener('click', () => {
    currentSeed = `korone-${Math.random().toString(36).slice(2, 8)}`;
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

  window.verifyGauntletBatch = function (seeds) {
    const variants = ['branch', 'tree', 'choke'];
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

  (window.loadGauntletForgeSprites ? window.loadGauntletForgeSprites() : Promise.resolve()).then(() => {
    rebuild();
  });
})();
