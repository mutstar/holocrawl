(() => {
  'use strict';

  const TILE = 32;
  const WALL_H = 26;
  const WALL_TOP = TILE - WALL_H; // 6px unified silver-navy-gold battlement coping

  // Tile constants
  const T_VOID = 0;
  const T_WALL = 1;
  const T_GRATE = 2;    // DCSS bailey iron_grate (blocks movement, passes LOS!)
  const T_COBBLE = 3;   // Pale silver-granite castle courtyard cobblestones (64x32 + 32x32)
  const T_KEEP = 4;     // Polished ivory-slate keep interior flagstone
  const T_CARPET = 5;   // Noel's official royal knight navy-blue ceremonial carpet w/ silver & gold braid
  const T_BRIDGE = 6;   // Riveted oak timber drawbridge planks crossing castle moat
  const T_WATER_D = 7;  // Deep castle moat water (impassable, HoloWater moat theme)
  const T_WATER_S = 8;  // Shallow castle moat ford (walkable, HoloWater moat theme)
  const T_DOOR_C = 9;
  const T_DOOR_O = 10;

  function isSolid(t) {
    return t === T_VOID || t === T_WALL || t === T_GRATE;
  }
  function isDoor(t) {
    return t === T_DOOR_C || t === T_DOOR_O;
  }
  function isWater(t) {
    return t === T_WATER_D || t === T_WATER_S;
  }
  function isWalkable(t) {
    return (
      t === T_COBBLE || t === T_KEEP || t === T_CARPET ||
      t === T_BRIDGE || t === T_WATER_S || t === T_DOOR_C || t === T_DOOR_O
    );
  }

  function hashStr(s) {
    let h = 2166136261 >>> 0;
    const str = String(s || 'noel-bai-01');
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
  // 16-bit Shirogane Noel Silver-Knight Castle Floor Caches
  // =========================================================================
  const floorCache = {};

  function buildFloorSets() {
    if (floorCache.ready) return floorCache;
    floorCache.cobble32 = [];
    floorCache.cobble64 = [];
    floorCache.keep32 = [];
    floorCache.carpet32 = [];
    floorCache.bridge32 = [];

    // 16-variant pale silver-granite courtyard cobblestones
    const cobbleBases = [
      ['#3c4552', '#475261', '#313945', '#5a6678'],
      ['#39424f', '#444e5d', '#2e3642', '#566274'],
      ['#3f4856', '#4a5565', '#343c48', '#5e6b7d'],
      ['#3b4451', '#465060', '#303844', '#586476'],
    ];
    for (let v = 0; v < 16; v++) {
      const c = document.createElement('canvas');
      c.width = TILE; c.height = TILE;
      const g = c.getContext('2d');
      const pal = cobbleBases[v % 4];
      const rot = (v >> 2) & 3;
      g.fillStyle = pal[0];
      g.fillRect(0, 0, TILE, TILE);
      for (let i = 0; i < 14; i++) {
        const h = hash2(i, v, 113);
        let px = h % 24, py = (h >>> 6) % 24;
        let pw = 4 + ((h >>> 12) % 6), ph = 3 + ((h >>> 16) % 5);
        for (let r = 0; r < rot; r++) {
          const nx = py, ny = TILE - px - pw;
          px = nx; py = ny;
          const tmp = pw; pw = ph; ph = tmp;
        }
        g.fillStyle = (i & 1) ? pal[1] : pal[2];
        g.fillRect(Math.max(1, px), Math.max(1, py), Math.min(pw, TILE - 2), Math.min(ph, TILE - 2));
      }
      g.fillStyle = pal[3];
      g.fillRect(1, 1, TILE - 2, 1);
      g.fillRect(1, 1, 1, TILE - 2);
      g.fillStyle = '#202630';
      g.fillRect(0, TILE - 1, TILE, 1);
      g.fillRect(TILE - 1, 0, 1, TILE);
      floorCache.cobble32.push(c);
    }

    for (let v = 0; v < 8; v++) {
      const c = document.createElement('canvas');
      c.width = TILE * 2; c.height = TILE;
      const g = c.getContext('2d');
      const pal = cobbleBases[v % 4];
      g.fillStyle = pal[0];
      g.fillRect(0, 0, TILE * 2, TILE);
      for (let i = 0; i < 24; i++) {
        const h = hash2(i, v, 317);
        g.fillStyle = (i & 1) ? pal[1] : pal[2];
        g.fillRect(2 + (h % 54), 2 + ((h >>> 7) % 24), 5 + ((h >>> 13) % 8), 3 + ((h >>> 18) % 5));
      }
      g.fillStyle = pal[3];
      g.fillRect(1, 1, TILE * 2 - 2, 1);
      g.fillRect(1, 1, 1, TILE - 2);
      g.fillStyle = '#202630';
      g.fillRect(0, TILE - 1, TILE * 2, 1);
      g.fillRect(TILE * 2 - 1, 0, 1, TILE);
      floorCache.cobble64.push(c);
    }

    // Polished pale silver-ivory keep interior flagstone
    const keepBases = [
      ['#4b5360', '#56606f', '#3f4753', '#6c7788'],
      ['#48505d', '#535d6c', '#3d4450', '#697485'],
      ['#4e5764', '#596373', '#424a56', '#707b8c'],
      ['#4a525f', '#555f6e', '#3e4652', '#6b7687'],
    ];
    for (let v = 0; v < 8; v++) {
      const c = document.createElement('canvas');
      c.width = TILE; c.height = TILE;
      const g = c.getContext('2d');
      const pal = keepBases[v % 4];
      g.fillStyle = pal[0];
      g.fillRect(0, 0, TILE, TILE);
      // Subtle heraldic silver diamond center inlay
      g.fillStyle = pal[1];
      g.fillRect(4, 4, 24, 24);
      g.fillStyle = pal[0];
      g.fillRect(6, 6, 20, 20);
      for (let i = 0; i < 10; i++) {
        const h = hash2(i, v, 521);
        g.fillStyle = (i & 1) ? pal[1] : pal[2];
        g.fillRect(2 + (h % 24), 2 + ((h >>> 6) % 24), 4, 3);
      }
      g.fillStyle = pal[3];
      g.fillRect(1, 1, TILE - 2, 1);
      g.fillRect(1, 1, 1, TILE - 2);
      g.fillStyle = '#272d37';
      g.fillRect(0, TILE - 1, TILE, 1);
      g.fillRect(TILE - 1, 0, 1, TILE);
      floorCache.keep32.push(c);
    }

    // Noel's official Royal Knight Navy-Blue ceremonial carpet (#233B5C)
    const carpetBases = [
      ['#233b5c', '#2b476e', '#1c304c', '#395a87'],
      ['#213857', '#294469', '#1a2d47', '#365682'],
      ['#253e61', '#2d4b74', '#1e3351', '#3c5e8c'],
      ['#223a5a', '#2a466c', '#1b2f4a', '#385885'],
    ];
    for (let v = 0; v < 8; v++) {
      const c = document.createElement('canvas');
      c.width = TILE; c.height = TILE;
      const g = c.getContext('2d');
      const pal = carpetBases[v % 4];
      g.fillStyle = pal[0];
      g.fillRect(0, 0, TILE, TILE);
      for (let i = 0; i < 16; i++) {
        const h = hash2(i, v, 733);
        g.fillStyle = (i & 1) ? pal[1] : pal[2];
        g.fillRect(1 + (h % 26), 1 + ((h >>> 6) % 26), 3 + ((h >>> 12) % 4), 2 + ((h >>> 16) % 4));
      }
      g.fillStyle = '#132238';
      g.fillRect(0, TILE - 1, TILE, 1);
      g.fillRect(TILE - 1, 0, 1, TILE);
      floorCache.carpet32.push(c);
    }

    // Oak & iron-riveted castle drawbridge planks
    for (let v = 0; v < 4; v++) {
      const c = document.createElement('canvas');
      c.width = TILE; c.height = TILE;
      const g = c.getContext('2d');
      g.fillStyle = '#5c3f28';
      g.fillRect(0, 0, TILE, TILE);
      for (let py = 0; py < TILE; py += 8) {
        const shade = ((py / 8 + v) & 1) ? '#68482f' : '#533823';
        g.fillStyle = shade;
        g.fillRect(0, py, TILE, 7);
        g.fillStyle = '#7c593c';
        g.fillRect(0, py, TILE, 1);
        g.fillStyle = '#2d1d11';
        g.fillRect(0, py + 7, TILE, 1);
        // Iron rivets
        g.fillStyle = '#9aa8b8';
        g.fillRect(3, py + 3, 2, 2);
        g.fillRect(TILE - 5, py + 3, 2, 2);
      }
      floorCache.bridge32.push(c);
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

  function fillOctagon(g, cx, cy, r, tile) {
    const h = g.length, w = g[0].length;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const dx = Math.abs(x - cx);
        const dy = Math.abs(y - cy);
        if (dx <= r && dy <= r && dx + dy <= Math.floor(r * 1.48)) {
          g[y][x] = tile;
        }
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
  // 3 DISTINCT NON-RECTANGULAR DCSS BAILEY SILHOUETTES (NOEL SILVER KNIGHT ORDER)
  // =========================================================================

  // --- VARIANT 1: HEXAGONAL MOAT KEEP & BARBICAN (45x41) ---
  // Directly inspired by DCSS bailey_axe_minmay_hex_keep (2-row stepped hex + south drawbridge barbican!)
  function buildHexKeepVariant(rng) {
    const w = 45, h = 41;
    const g = createGrid(w, h, T_VOID);
    const cx = 22, cy = 17;

    // 1. TRUE 2-row-terraced hexagonal castle body (y=3..31, zero 1-tile corner steps!)
    for (let y = 3; y <= 31; y++) {
      const dy = Math.abs(y - cy);
      let half = 19;
      if (dy > 6) {
        const tier = Math.floor((dy - 5) / 2);
        half = Math.max(7, 19 - tier * 3);
      }
      for (let x = cx - half; x <= cx + half; x++) {
        g[y][x] = T_COBBLE;
      }
    }

    // 2. Protruding Southern Drawbridge Barbican sticking cleanly out below the hex fortress!
    fillRect(g, cx - 5, 31, cx + 5, 38, T_COBBLE);
    fillRect(g, cx - 3, 34, cx + 3, 37, T_KEEP);
    // Barbican moat trench (y=32..33) crossed by 3-tile timber drawbridge!
    fillRect(g, cx - 5, 32, cx + 5, 33, T_WATER_D);
    g[32][cx - 2] = T_WATER_S; g[33][cx - 2] = T_WATER_S;
    g[32][cx + 2] = T_WATER_S; g[33][cx + 2] = T_WATER_S;
    fillRect(g, cx - 1, 32, cx + 1, 33, T_BRIDGE);
    // Sealed barbican gatehouse wall at y=31
    for (let x = cx - 5; x <= cx + 5; x++) g[31][x] = T_WALL;
    g[31][cx - 1] = T_GRATE; g[31][cx + 1] = T_GRATE; g[31][cx] = T_DOOR_O;

    // 3. Inner Moat Ring encircling the Silver Knight Keep (x=12..32, y=9..25)
    fillRect(g, 12, 9, 32, 25, T_WATER_D);
    // Shallow wading edges at corners for tactical DCSS bailey play!
    for (const [sx, sy] of [[12, 9], [32, 9], [12, 25], [32, 25], [13, 10], [31, 10], [13, 24], [31, 24]]) {
      g[sy][sx] = T_WATER_S;
    }
    // 4 Timber Drawbridges crossing the inner moat (N, S, W, E)
    fillRect(g, cx - 1, 9, cx + 1, 10, T_BRIDGE);
    fillRect(g, cx - 1, 24, cx + 1, 25, T_BRIDGE);
    fillRect(g, 12, cy - 1, 13, cy + 1, T_BRIDGE);
    fillRect(g, 31, cy - 1, 32, cy + 1, T_BRIDGE);

    // 4. Central Silver Knight Keep Sanctuary (x=14..30, y=11..23)
    fillRect(g, 14, 11, 30, 23, T_KEEP);
    fillRect(g, 17, 13, 27, 21, T_CARPET);
    // Solid castle keep curtain walls + 4 sealed iron-grate gatehouses!
    for (let x = 14; x <= 30; x++) { g[11][x] = T_WALL; g[23][x] = T_WALL; }
    for (let y = 11; y <= 23; y++) { g[y][14] = T_WALL; g[y][30] = T_WALL; }
    // South keep main gate
    g[23][cx - 2] = T_GRATE; g[23][cx - 1] = T_GRATE; g[23][cx] = T_DOOR_C; g[23][cx + 1] = T_GRATE; g[23][cx + 2] = T_GRATE;
    // North keep rear gate
    g[11][cx - 1] = T_GRATE; g[11][cx] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C; g[11][cx + 1] = T_GRATE;
    // West & East keep armory/banquet sally ports
    g[cy - 1][14] = T_GRATE; g[cy][14] = rng() < 0.5 ? T_DOOR_O : T_DOOR_C; g[cy + 1][14] = T_GRATE;
    g[cy - 1][30] = T_GRATE; g[cy][30] = rng() < 0.5 ? T_DOOR_O : T_DOOR_C; g[cy + 1][30] = T_GRATE;

    // Polished armory & banquet court floor strips on the West & East bailey wings
    fillRect(g, 5, 13, 10, 21, T_KEEP);
    fillRect(g, 34, 13, 39, 21, T_KEEP);

    enclosePerimeter(g);

    const arrival = { x: cx - 1, y: 36 };
    const exits = [
      { x: cx + 1, y: 36, kind: 'bailout', label: '남측 성문 즉탈출' },
      { x: cx, y: 20, kind: 'reward', label: '백은 본성 탈출' },
    ];

    const props = [];
    const wallProps = [];
    const floorTraps = [];
    const lights = [];

    // HERO CENTERPIECE: Noel's Grand Silver Flanged Mace Altar inside the Keep!
    props.push({ name: 'bai_noel_mace_altar', tx: cx + 0.5, ty: 16.0, anchor: 'grounded' });
    lights.push({ kind: 'royal', x: (cx + 0.5) * TILE, y: 15.2 * TILE });

    // Flanking Official Shirogane Noel Statues (Battle Pose + Ceremonial Guard Pose) + Order Banners!
    props.push({ name: 'bai_noel_statue', tx: cx - 3.6, ty: 16.4, anchor: 'grounded' });
    props.push({ name: 'bai_noel_guard_statue', tx: cx + 4.6, ty: 16.4, anchor: 'grounded' });
    lights.push({ kind: 'exhibit', x: (cx - 3.6) * TILE, y: 15.6 * TILE });
    lights.push({ kind: 'exhibit', x: (cx + 4.6) * TILE, y: 15.6 * TILE });
    props.push({ name: 'bai_knight_banner', tx: cx - 5.8, ty: 13.4, anchor: 'grounded' });
    props.push({ name: 'bai_knight_banner', tx: cx + 6.8, ty: 13.4, anchor: 'grounded' });
    props.push({ name: 'bai_armor_stand', tx: cx - 5.8, ty: 20.6, anchor: 'grounded' });
    props.push({ name: 'bai_armor_stand', tx: cx + 6.8, ty: 20.6, anchor: 'grounded' });

    // North Outer Bailey Courtyard: War Council Table + Weapon Rack + Muscle Danin-san!
    props.push({ name: 'bai_war_table', tx: cx + 0.5, ty: 6.4, anchor: 'grounded' });
    lights.push({ kind: 'exhibit', x: (cx + 0.5) * TILE, y: 6.0 * TILE });
    props.push({ name: 'bai_danin_muscle', tx: cx - 4.5, ty: 6.6, anchor: 'grounded' });
    props.push({ name: 'bai_danin_muscle', tx: cx + 5.5, ty: 6.6, anchor: 'grounded' });

    // West Outer Armory Wing: Weapon Rack + Armor Stand + Training Dummy + Shield Barrel
    props.push({ name: 'bai_weapon_rack', tx: 7.5, ty: 14.4, anchor: 'grounded' });
    props.push({ name: 'bai_training_dummy', tx: 6.5, ty: 18.6, anchor: 'grounded' });
    props.push({ name: 'bai_shield_barrel', tx: 9.2, ty: 20.6, anchor: 'grounded' });
    props.push({ name: 'bai_danin_knight', tx: 9.2, ty: 12.6, anchor: 'grounded' });

    // East Outer Gyudon Banquet Wing: Giant Gyudon Cauldron + Banquet Table + Danin-san Knight!
    props.push({ name: 'bai_banquet_table', tx: 37.0, ty: 15.2, anchor: 'grounded' });
    props.push({ name: 'bai_gyudon_cauldron', tx: 36.8, ty: 19.6, anchor: 'grounded' });
    lights.push({ kind: 'exhibit', x: 36.8 * TILE, y: 19.2 * TILE });
    props.push({ name: 'bai_danin_knight', tx: 35.2, ty: 12.6, anchor: 'grounded' });
    props.push({ name: 'bai_shield_barrel', tx: 38.8, ty: 21.0, anchor: 'grounded' });

    // South Courtyard & Barbican Arrival: Twin Danin-san Honor Guard + Banners + Training Dummy
    props.push({ name: 'bai_danin_knight', tx: cx - 3.6, ty: 35.6, anchor: 'grounded' });
    props.push({ name: 'bai_danin_knight', tx: cx + 4.6, ty: 35.6, anchor: 'grounded' });
    props.push({ name: 'bai_weapon_rack', tx: cx - 6.5, ty: 28.4, anchor: 'grounded' });
    props.push({ name: 'bai_gyudon_cauldron', tx: cx + 6.5, ty: 28.6, anchor: 'grounded' });

    // Armory Treasure Chests
    const prizeCoords = [
      { x: cx - 2, y: 20 }, { x: cx + 2, y: 20 },
      { x: cx, y: 4 },
      { x: 6, y: 20 },
    ];
    for (const pc of prizeCoords) {
      props.push({ name: 'bai_chest_armory', tx: pc.x + 0.5, ty: pc.y + 0.88, anchor: 'grounded' });
      lights.push({ kind: 'prize', x: (pc.x + 0.5) * TILE, y: (pc.y + 0.5) * TILE });
    }

    // DCSS Bailey Signature: Tyrant / Alarm Floor Traps guarding the drawbridge gates!
    const trapCoords = [
      [cx, 22], [cx, 26], [cx, 12], [15, cy], [29, cy],
    ];
    for (const [tx, ty] of trapCoords) {
      floorTraps.push({ x: tx, y: ty });
      lights.push({ kind: 'trap', x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE });
    }

    // Blazing Castle Iron Braziers
    const lamps = [
      [cx - 3.5, 20.6], [cx + 4.5, 20.6],
      [cx - 3.5, 13.6], [cx + 4.5, 13.6],
      [cx - 2.5, 27.6], [cx + 3.5, 27.6],
      [cx - 3.5, 37.6], [cx + 4.5, 37.6],
      [10.2, 15.8], [34.8, 15.8],
    ];
    for (const [lx, ly] of lamps) {
      props.push({ name: 'bai_iron_brazier', tx: lx, ty: ly, anchor: 'grounded' });
      lights.push({ kind: 'brazier', x: lx * TILE, y: (ly - 1.08) * TILE, groundY: ly * TILE });
    }

    wallProps.push({ name: 'bai_wall_holo_emblem', tx: cx, ty: 2 });
    wallProps.push({ name: 'bai_wall_crest_shield', tx: cx - 3, ty: 2 });
    wallProps.push({ name: 'bai_wall_tapestry', tx: cx + 3, ty: 2 });
    wallProps.push({ name: 'bai_wall_holo_emblem', tx: cx, ty: 11 });
    wallProps.push({ name: 'bai_wall_crest_shield', tx: cx - 4, ty: 11 });
    wallProps.push({ name: 'bai_wall_crest_shield', tx: cx + 4, ty: 11 });
    wallProps.push({ name: 'bai_wall_tapestry', tx: cx - 4, ty: 23 });
    wallProps.push({ name: 'bai_wall_tapestry', tx: cx + 4, ty: 23 });
    wallProps.push({ name: 'bai_wall_torch', tx: cx - 3, ty: 23 });
    wallProps.push({ name: 'bai_wall_torch', tx: cx + 3, ty: 23 });
    wallProps.push({ name: 'bai_wall_torch', tx: cx - 2, ty: 31 });
    wallProps.push({ name: 'bai_wall_torch', tx: cx + 2, ty: 31 });

    return {
      variant: 'hexkeep',
      title: '1. 육각 해자 본성 (45×41 · DCSS bailey_axe_minmay_hex_keep 육각 성채 + 남측 도개교)',
      w, h, grid: g, arrival, exits, props, wallProps, floorTraps, lights,
      prizeTargets: prizeCoords,
      focusHero: { x: cx + 0.5, y: 17.0 },
      focusExhibit: { x: cx + 0.5, y: 23.5 },
    };
  }

  // --- VARIANT 2: ASYMMETRIC RIVER-MOAT TWIN BASTION FORTRESS (54x30) ---
  // Directly inspired by DCSS bailey_axe_4 ("River") — sweeping diagonal river moat & crowned NW Keep!
  function buildRiverFortVariant(rng) {
    const w = 54, h = 30;
    const g = createGrid(w, h, T_VOID);

    // 1. South-East Landing Peninsula (x=28..50, y=21..27) — huge VOID at SW (x=0..26, y=17..29)!
    fillRect(g, 28, 21, 50, 27, T_COBBLE);
    fillRect(g, 38, 23, 47, 26, T_KEEP);

    // 2. Sweeping Deep Castle River Moat (x=24..50, y=17..20)
    fillRect(g, 24, 17, 50, 20, T_WATER_D);
    // Shallow river ford on far east flank + wide main timber drawbridge!
    fillRect(g, 45, 17, 46, 20, T_WATER_S);
    fillRect(g, 34, 17, 36, 20, T_BRIDGE);

    // 3. East Gyudon Banquet & Armory Bastion (x=24..50, y=8..16)
    fillRect(g, 24, 8, 50, 16, T_COBBLE);
    fillRect(g, 26, 9, 36, 14, T_KEEP);
    fillRect(g, 39, 9, 48, 14, T_KEEP);
    // South bridgehead curtain wall along the river (y=16) with iron grates & sealed main gate!
    for (let x = 24; x <= 50; x++) g[16][x] = T_WALL;
    g[16][33] = T_GRATE; g[16][34] = T_GRATE; g[16][35] = T_DOOR_O; g[16][36] = T_GRATE; g[16][37] = T_GRATE;
    g[16][45] = T_DOOR_C; g[16][44] = T_GRATE; g[16][46] = T_GRATE;

    // 4. Narrow Moat Causeway Neck bridging East Bastion to NW Crowned Keep (x=18..23, y=9..14)
    fillRect(g, 18, 9, 23, 14, T_WATER_D);
    fillRect(g, 18, 11, 23, 12, T_BRIDGE);
    // Sealed gatehouse wall at x=24 separating East Bastion from bridge causeway
    for (let y = 8; y <= 15; y++) g[y][24] = T_WALL;
    g[10][24] = T_GRATE; g[11][24] = rng() < 0.5 ? T_DOOR_O : T_DOOR_C; g[12][24] = T_GRATE;

    // 5. North-West Crowned Commander's Keep (x=3..18, y=2..15) — huge VOID at NE (x=20..53, y=0..6)!
    fillRect(g, 3, 2, 18, 15, T_KEEP);
    fillRect(g, 6, 4, 15, 13, T_CARPET);
    // Sealed eastern Keep gatehouse wall at x=18 (y=9..14)
    for (let y = 8; y <= 15; y++) g[y][18] = T_WALL;
    g[10][18] = T_GRATE; g[11][18] = T_DOOR_C; g[12][18] = T_GRATE;

    // North protruding watchtower niche on East Bastion (x=32..41, y=5..8)
    fillRect(g, 32, 5, 41, 8, T_KEEP);

    enclosePerimeter(g);

    const arrival = { x: 41, y: 25 };
    const exits = [
      { x: 45, y: 25, kind: 'bailout', label: '강변 나루터 즉탈출' },
      { x: 10, y: 12, kind: 'reward', label: '북서 사령관 본성 탈출' },
    ];

    const props = [];
    const wallProps = [];
    const floorTraps = [];
    const lights = [];

    // NW Commander's Keep: Noel Mace Altar + Twin Official Noel Statues + Banners + Armor Stands!
    props.push({ name: 'bai_noel_mace_altar', tx: 10.5, ty: 7.4, anchor: 'grounded' });
    lights.push({ kind: 'royal', x: 10.5 * TILE, y: 6.6 * TILE });
    props.push({ name: 'bai_noel_statue', tx: 6.6, ty: 7.8, anchor: 'grounded' });
    props.push({ name: 'bai_noel_guard_statue', tx: 14.4, ty: 7.8, anchor: 'grounded' });
    lights.push({ kind: 'exhibit', x: 6.6 * TILE, y: 7.0 * TILE });
    lights.push({ kind: 'exhibit', x: 14.4 * TILE, y: 7.0 * TILE });
    props.push({ name: 'bai_knight_banner', tx: 4.5, ty: 5.0, anchor: 'grounded' });
    props.push({ name: 'bai_knight_banner', tx: 16.5, ty: 5.0, anchor: 'grounded' });
    props.push({ name: 'bai_armor_stand', tx: 4.5, ty: 12.6, anchor: 'grounded' });
    props.push({ name: 'bai_armor_stand', tx: 16.5, ty: 12.6, anchor: 'grounded' });

    // East Bastion — West Armory + North Command Niche + East Gyudon Banquet Hall
    props.push({ name: 'bai_war_table', tx: 36.8, ty: 7.6, anchor: 'grounded' });
    lights.push({ kind: 'exhibit', x: 36.8 * TILE, y: 7.2 * TILE });
    props.push({ name: 'bai_weapon_rack', tx: 29.0, ty: 10.6, anchor: 'grounded' });
    props.push({ name: 'bai_training_dummy', tx: 27.6, ty: 14.0, anchor: 'grounded' });
    props.push({ name: 'bai_danin_muscle', tx: 31.5, ty: 14.2, anchor: 'grounded' });

    props.push({ name: 'bai_banquet_table', tx: 43.8, ty: 11.4, anchor: 'grounded' });
    props.push({ name: 'bai_gyudon_cauldron', tx: 41.2, ty: 14.2, anchor: 'grounded' });
    lights.push({ kind: 'exhibit', x: 41.2 * TILE, y: 13.8 * TILE });
    props.push({ name: 'bai_danin_knight', tx: 48.2, ty: 11.2, anchor: 'grounded' });
    props.push({ name: 'bai_shield_barrel', tx: 48.2, ty: 14.4, anchor: 'grounded' });

    // SE River Landing Peninsula: Danin-san Welcome Guard + Shield Barrel + Training Dummy + Banner
    props.push({ name: 'bai_danin_knight', tx: 32.0, ty: 24.0, anchor: 'grounded' });
    props.push({ name: 'bai_training_dummy', tx: 30.0, ty: 26.2, anchor: 'grounded' });
    props.push({ name: 'bai_shield_barrel', tx: 48.6, ty: 23.6, anchor: 'grounded' });
    props.push({ name: 'bai_knight_banner', tx: 38.6, ty: 24.0, anchor: 'grounded' });

    const prizeCoords = [
      { x: 8, y: 12 }, { x: 12, y: 12 },
      { x: 33, y: 6 }, { x: 47, y: 9 },
    ];
    for (const pc of prizeCoords) {
      props.push({ name: 'bai_chest_armory', tx: pc.x + 0.5, ty: pc.y + 0.88, anchor: 'grounded' });
      lights.push({ kind: 'prize', x: (pc.x + 0.5) * TILE, y: (pc.y + 0.5) * TILE });
    }

    const trapCoords = [
      [35, 15], [35, 22], [25, 11], [17, 11], [45, 15],
    ];
    for (const [tx, ty] of trapCoords) {
      floorTraps.push({ x: tx, y: ty });
      lights.push({ kind: 'trap', x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE });
    }

    const lamps = [
      [6.8, 12.6], [14.2, 12.6],
      [26.2, 10.6], [33.0, 15.0], [38.0, 15.0], [43.5, 15.0],
      [33.2, 22.6], [37.8, 22.6], [47.2, 26.2],
    ];
    for (const [lx, ly] of lamps) {
      props.push({ name: 'bai_iron_brazier', tx: lx, ty: ly, anchor: 'grounded' });
      lights.push({ kind: 'brazier', x: lx * TILE, y: (ly - 1.08) * TILE, groundY: ly * TILE });
    }

    wallProps.push({ name: 'bai_wall_holo_emblem', tx: 10, ty: 1 });
    wallProps.push({ name: 'bai_wall_crest_shield', tx: 7, ty: 1 });
    wallProps.push({ name: 'bai_wall_tapestry', tx: 13, ty: 1 });
    wallProps.push({ name: 'bai_wall_holo_emblem', tx: 36, ty: 4 });
    wallProps.push({ name: 'bai_wall_crest_shield', tx: 28, ty: 7 });
    wallProps.push({ name: 'bai_wall_tapestry', tx: 44, ty: 7 });
    wallProps.push({ name: 'bai_wall_torch', tx: 32, ty: 16 });
    wallProps.push({ name: 'bai_wall_torch', tx: 38, ty: 16 });
    wallProps.push({ name: 'bai_wall_crest_shield', tx: 41, ty: 16 });

    return {
      variant: 'riverfort',
      title: '2. 쌍성탑 도개교 강변 (54×30 · DCSS bailey_axe_4 River 대각 강변 성채)',
      w, h, grid: g, arrival, exits, props, wallProps, floorTraps, lights,
      prizeTargets: prizeCoords,
      focusHero: { x: 10.5, y: 8.5 },
      focusExhibit: { x: 35.5, y: 16.5 },
    };
  }

  // --- VARIANT 3: FOUR-CORNER STAR WATCHTOWERS & ISLAND DONJON (43x41) ---
  // Directly inspired by DCSS bailey_polearm_2 ("Donjon") + bailey_polearm_1 (4 corner bastions + central moat island!)
  function buildDonjonVariant(rng) {
    const w = 43, h = 41;
    const g = createGrid(w, h, T_VOID);
    const cx = 21, cy = 20;

    // 1. Four protruding octagonal corner watchtowers (huge VOID notches on N/S/W/E outer sides!)
    fillOctagon(g, 8, 8, 5, T_COBBLE);
    fillOctagon(g, 34, 8, 5, T_COBBLE);
    fillOctagon(g, 8, 32, 5, T_COBBLE);
    fillOctagon(g, 34, 32, 5, T_COBBLE);

    // 2. Narrow outer rampart walkways connecting the 4 corner watchtowers (leaves deep VOID cutouts outside!)
    fillRect(g, 11, 7, 31, 10, T_COBBLE);
    fillRect(g, 11, 30, 31, 33, T_COBBLE);
    fillRect(g, 7, 11, 10, 29, T_COBBLE);
    fillRect(g, 32, 11, 35, 29, T_COBBLE);

    // 3. Wide Castle Moat encircling the central Silver Knight Donjon island (x=11..31, y=11..29)
    fillRect(g, 11, 11, 31, 29, T_WATER_D);
    // Shallow moat ledges along the corners
    for (const [sx, sy] of [[11, 11], [31, 11], [11, 29], [31, 29], [12, 12], [30, 12], [12, 28], [30, 28]]) {
      g[sy][sx] = T_WATER_S;
    }

    // 4 Cardinal Timber Drawbridges crossing the moat to the Central Donjon!
    fillRect(g, cx - 1, 11, cx + 1, 13, T_BRIDGE);
    fillRect(g, cx - 1, 27, cx + 1, 29, T_BRIDGE);
    fillRect(g, 11, cy - 1, 13, cy + 1, T_BRIDGE);
    fillRect(g, 29, cy - 1, 31, cy + 1, T_BRIDGE);

    // 4. Central Silver Knight Island Donjon (x=14..28, y=14..26)
    fillRect(g, 14, 14, 28, 26, T_KEEP);
    fillRect(g, 16, 16, 26, 24, T_CARPET);
    // Sealed Donjon walls + iron portcullis grates + 4 cardinal double doors!
    for (let x = 14; x <= 28; x++) { g[14][x] = T_WALL; g[26][x] = T_WALL; }
    for (let y = 14; y <= 26; y++) { g[y][14] = T_WALL; g[y][28] = T_WALL; }
    g[14][cx - 1] = T_GRATE; g[14][cx] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C; g[14][cx + 1] = T_GRATE;
    g[26][cx - 1] = T_GRATE; g[26][cx] = T_DOOR_C; g[26][cx + 1] = T_GRATE;
    g[cy - 1][14] = T_GRATE; g[cy][14] = T_DOOR_O; g[cy + 1][14] = T_GRATE;
    g[cy - 1][28] = T_GRATE; g[cy][28] = rng() < 0.5 ? T_DOOR_O : T_DOOR_C; g[cy + 1][28] = T_GRATE;

    // Polished keep floor inside the 4 corner watchtowers
    fillRect(g, 6, 6, 10, 10, T_KEEP);
    fillRect(g, 32, 6, 36, 10, T_KEEP);
    fillRect(g, 6, 30, 10, 34, T_KEEP);
    fillRect(g, 32, 30, 36, 34, T_KEEP);

    enclosePerimeter(g);

    const arrival = { x: 8, y: 33 };
    const exits = [
      { x: 10, y: 33, kind: 'bailout', label: '남서 망루 즉탈출' },
      { x: cx, y: 23, kind: 'reward', label: '중앙 천수각 탈출' },
    ];

    const props = [];
    const wallProps = [];
    const floorTraps = [];
    const lights = [];

    // Central Island Donjon: Noel's Grand Mace Altar + Twin Official Noel Statues + Banners!
    props.push({ name: 'bai_noel_mace_altar', tx: cx + 0.5, ty: 19.2, anchor: 'grounded' });
    lights.push({ kind: 'royal', x: (cx + 0.5) * TILE, y: 18.4 * TILE });
    props.push({ name: 'bai_noel_statue', tx: cx - 3.6, ty: 19.6, anchor: 'grounded' });
    props.push({ name: 'bai_noel_guard_statue', tx: cx + 4.6, ty: 19.6, anchor: 'grounded' });
    lights.push({ kind: 'exhibit', x: (cx - 3.6) * TILE, y: 18.8 * TILE });
    lights.push({ kind: 'exhibit', x: (cx + 4.6) * TILE, y: 18.8 * TILE });
    props.push({ name: 'bai_knight_banner', tx: cx - 5.2, ty: 16.8, anchor: 'grounded' });
    props.push({ name: 'bai_knight_banner', tx: cx + 6.2, ty: 16.8, anchor: 'grounded' });

    // NW Corner Watchtower: Armory Weapon Rack + Armor Stand + Danin-san Knight
    props.push({ name: 'bai_weapon_rack', tx: 8.5, ty: 7.6, anchor: 'grounded' });
    props.push({ name: 'bai_armor_stand', tx: 5.5, ty: 9.8, anchor: 'grounded' });
    props.push({ name: 'bai_danin_knight', tx: 10.6, ty: 9.6, anchor: 'grounded' });

    // NE Corner Watchtower: Gyudon Banquet Table + Giant Gyudon Cauldron + Danin-san Knight
    props.push({ name: 'bai_banquet_table', tx: 34.5, ty: 7.8, anchor: 'grounded' });
    props.push({ name: 'bai_gyudon_cauldron', tx: 36.4, ty: 10.4, anchor: 'grounded' });
    lights.push({ kind: 'exhibit', x: 36.4 * TILE, y: 10.0 * TILE });
    props.push({ name: 'bai_danin_knight', tx: 32.0, ty: 9.8, anchor: 'grounded' });

    // SW Corner Watchtower (Arrival): War Table + Shield Barrel + Danin-san Honor Guard
    props.push({ name: 'bai_war_table', tx: 8.5, ty: 31.4, anchor: 'grounded' });
    lights.push({ kind: 'exhibit', x: 8.5 * TILE, y: 31.0 * TILE });
    props.push({ name: 'bai_shield_barrel', tx: 5.5, ty: 33.4, anchor: 'grounded' });
    props.push({ name: 'bai_danin_knight', tx: 11.4, ty: 31.6, anchor: 'grounded' });

    // SE Corner Watchtower: Muscle Danin-san Training Yard + Training Dummy + Weapon Rack
    props.push({ name: 'bai_danin_muscle', tx: 34.5, ty: 31.4, anchor: 'grounded' });
    props.push({ name: 'bai_training_dummy', tx: 31.8, ty: 33.2, anchor: 'grounded' });
    props.push({ name: 'bai_training_dummy', tx: 36.8, ty: 33.2, anchor: 'grounded' });

    // Rampart guards (N/S/W/E)
    props.push({ name: 'bai_armor_stand', tx: 17.0, ty: 9.0, anchor: 'grounded' });
    props.push({ name: 'bai_armor_stand', tx: 26.0, ty: 9.0, anchor: 'grounded' });
    props.push({ name: 'bai_shield_barrel', tx: 17.0, ty: 32.2, anchor: 'grounded' });
    props.push({ name: 'bai_gyudon_cauldron', tx: 26.0, ty: 32.2, anchor: 'grounded' });

    const prizeCoords = [
      { x: cx - 2, y: 23 }, { x: cx + 2, y: 23 },
      { x: 8, y: 5 }, { x: 34, y: 5 },
    ];
    for (const pc of prizeCoords) {
      props.push({ name: 'bai_chest_armory', tx: pc.x + 0.5, ty: pc.y + 0.88, anchor: 'grounded' });
      lights.push({ kind: 'prize', x: (pc.x + 0.5) * TILE, y: (pc.y + 0.5) * TILE });
    }

    const trapCoords = [
      [cx, 10], [cx, 30], [10, cy], [32, cy], [cx, 25],
    ];
    for (const [tx, ty] of trapCoords) {
      floorTraps.push({ x: tx, y: ty });
      lights.push({ kind: 'trap', x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE });
    }

    const lamps = [
      [cx - 3.6, 23.6], [cx + 4.6, 23.6],
      [cx - 3.6, 17.0], [cx + 4.6, 17.0],
      [8.5, 11.0], [34.5, 11.0], [8.5, 29.6], [34.5, 29.6],
      [19.2, 9.4], [23.8, 9.4], [19.2, 31.6], [23.8, 31.6],
    ];
    for (const [lx, ly] of lamps) {
      props.push({ name: 'bai_iron_brazier', tx: lx, ty: ly, anchor: 'grounded' });
      lights.push({ kind: 'brazier', x: lx * TILE, y: (ly - 1.08) * TILE, groundY: ly * TILE });
    }

    wallProps.push({ name: 'bai_wall_holo_emblem', tx: cx, ty: 6 });
    wallProps.push({ name: 'bai_wall_crest_shield', tx: 8, ty: 2 });
    wallProps.push({ name: 'bai_wall_tapestry', tx: 34, ty: 2 });
    wallProps.push({ name: 'bai_wall_holo_emblem', tx: cx, ty: 14 });
    wallProps.push({ name: 'bai_wall_crest_shield', tx: cx - 3, ty: 14 });
    wallProps.push({ name: 'bai_wall_crest_shield', tx: cx + 3, ty: 14 });
    wallProps.push({ name: 'bai_wall_torch', tx: cx - 3, ty: 26 });
    wallProps.push({ name: 'bai_wall_torch', tx: cx + 3, ty: 26 });

    return {
      variant: 'donjon',
      title: '3. 사방 망루 십자 천수각 (43×41 · DCSS bailey_polearm_2 Donjon 4방 성망루)',
      w, h, grid: g, arrival, exits, props, wallProps, floorTraps, lights,
      prizeTargets: prizeCoords,
      focusHero: { x: cx + 0.5, y: 20.0 },
      focusExhibit: { x: cx + 0.5, y: 26.0 },
    };
  }

  function buildMap(variant, seed) {
    const rng = makeRng(`${variant}::${seed}`);
    let m;
    if (variant === 'riverfort') m = buildRiverFortVariant(rng);
    else if (variant === 'donjon') m = buildDonjonVariant(rng);
    else m = buildHexKeepVariant(rng);

    const targets = [...m.exits, ...m.prizeTargets];
    m.audit = auditConnectivity(m.grid, m.arrival, targets);
    m.seed = seed;
    return m;
  }

  // =========================================================================
  // 16-bit Pixel-Art + HoloWater Moat + PixelCore 2D Fortress Renderer
  // =========================================================================
  function drawCodeFallbackProp(ctx, name, cx, bottomY) {
    ctx.fillStyle = '#264166';
    ctx.fillRect(Math.round(cx - 12), Math.round(bottomY - 22), 24, 20);
    ctx.strokeStyle = '#e2be62';
    ctx.strokeRect(Math.round(cx - 11.5), Math.round(bottomY - 21.5), 23, 19);
  }

  function drawGroundedShadow(ctx, cx, bottomY, rw) {
    const hw = Math.max(8, Math.round(rw * 0.44));
    ctx.fillStyle = 'rgba(10, 14, 22, 0.44)';
    ctx.fillRect(Math.round(cx - hw), Math.round(bottomY - 3), hw * 2, 4);
    ctx.fillStyle = 'rgba(10, 14, 22, 0.22)';
    ctx.fillRect(Math.round(cx - hw - 2), Math.round(bottomY - 1), (hw + 2) * 2, 3);
  }

  function drawDoorTile(ctx, baseCanvas, tx, ty, isOpen, isVert) {
    const px = tx * TILE, py = ty * TILE;
    const key = isOpen ? 'door_bailey_open' : 'door_bailey_closed';
    const img = window.getBaileyForge ? window.getBaileyForge(key) : null;
    const vwall = window.getBaileyForge ? window.getBaileyForge(`wall_vert_${(tx + ty) % 3}`) : null;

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
      ctx.fillStyle = isOpen ? '#243042' : '#5e442c';
      ctx.fillRect(px + 2, py + 1, 28, 30);
      ctx.fillStyle = '#e2be62';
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
    const useForge = window.BAILEY_FORGE_ENABLED !== false;

    // 1. Deep royal steel-night void
    ctx.fillStyle = '#0d131b';
    ctx.fillRect(0, 0, c.width, c.height);

    // 2. Floor & Castle Moat Water pass
    const skipMerge = new Uint8Array(w * h);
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
            ctx.fillStyle = t === T_WATER_D ? '#142c49' : '#2b6b94';
            ctx.fillRect(px, py, TILE, TILE);
          }
        } else if (t === T_COBBLE) {
          if (!skipMerge[y * w + x] && x + 1 < w && grid[y][x + 1] === T_COBBLE && (hash2(x, y, 911) % 100) < 46) {
            ctx.drawImage(floors.cobble64[hash2(x, y, 17) % floors.cobble64.length], px, py);
            skipMerge[y * w + x + 1] = 1;
          } else if (!skipMerge[y * w + x]) {
            ctx.drawImage(floors.cobble32[hash2(x, y, 23) % floors.cobble32.length], px, py);
          }
        } else if (t === T_KEEP || isDoor(t)) {
          ctx.drawImage(floors.keep32[hash2(x, y, 31) % floors.keep32.length], px, py);
        } else if (t === T_BRIDGE) {
          ctx.drawImage(floors.bridge32[hash2(x, y, 61) % floors.bridge32.length], px, py);
          // Timber side guardrails where bridge meets moat water!
          const rail = '#3c2716', trim = '#9aa8b8';
          if (x > 0 && isWater(grid[y][x - 1])) { ctx.fillStyle = rail; ctx.fillRect(px, py, 3, TILE); ctx.fillStyle = trim; ctx.fillRect(px + 1, py, 1, TILE); }
          if (x + 1 < w && isWater(grid[y][x + 1])) { ctx.fillStyle = rail; ctx.fillRect(px + TILE - 3, py, 3, TILE); ctx.fillStyle = trim; ctx.fillRect(px + TILE - 2, py, 1, TILE); }
          if (y > 0 && isWater(grid[y - 1][x])) { ctx.fillStyle = rail; ctx.fillRect(px, py, TILE, 3); ctx.fillStyle = trim; ctx.fillRect(px, py + 1, TILE, 1); }
          if (y + 1 < h && isWater(grid[y + 1][x])) { ctx.fillStyle = rail; ctx.fillRect(px, py + TILE - 3, TILE, 3); ctx.fillStyle = trim; ctx.fillRect(px, py + TILE - 2, TILE, 1); }
        } else if (t === T_CARPET) {
          ctx.drawImage(floors.carpet32[hash2(x, y, 47) % floors.carpet32.length], px, py);
          // Noel's signature Silver + Antique-Gold braided Royal Navy ceremonial carpet border!
          const gold = '#e2be62';
          const silver = '#d0dae6';
          if (y > 0 && grid[y - 1][x] !== T_CARPET && !isSolid(grid[y - 1][x])) {
            ctx.fillStyle = gold; ctx.fillRect(px, py + 1, TILE, 1);
            ctx.fillStyle = silver; ctx.fillRect(px, py + 2, TILE, 1);
          }
          if (y + 1 < h && grid[y + 1][x] !== T_CARPET && !isSolid(grid[y + 1][x])) {
            ctx.fillStyle = silver; ctx.fillRect(px, py + TILE - 3, TILE, 1);
            ctx.fillStyle = gold; ctx.fillRect(px, py + TILE - 2, TILE, 1);
          }
          if (x > 0 && grid[y][x - 1] !== T_CARPET && !isSolid(grid[y][x - 1])) {
            ctx.fillStyle = gold; ctx.fillRect(px + 1, py, 1, TILE);
            ctx.fillStyle = silver; ctx.fillRect(px + 2, py, 1, TILE);
          }
          if (x + 1 < w && grid[y][x + 1] !== T_CARPET && !isSolid(grid[y][x + 1])) {
            ctx.fillStyle = silver; ctx.fillRect(px + TILE - 3, py, 1, TILE);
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
          ctx.fillStyle = 'rgba(10, 14, 22, 0.34)';
          ctx.fillRect(px, py, TILE, 5);
          ctx.fillStyle = 'rgba(10, 14, 22, 0.14)';
          ctx.fillRect(px, py + 5, TILE, 3);
        }
        if (isSolid(grid[y][x - 1])) {
          ctx.fillStyle = 'rgba(10, 14, 22, 0.22)';
          ctx.fillRect(px, py, 4, TILE);
        }
      }
    }

    // 4. Flat walkable DCSS Bailey Tyrant/Alarm Trap Plates
    for (const tr of map.floorTraps) {
      const px = tr.x * TILE, py = tr.y * TILE;
      const img = useForge && window.getBaileyForge('bai_tyrant_trap');
      if (img) {
        ctx.drawImage(img, px + Math.round((TILE - img.naturalWidth) / 2), py + Math.round((TILE - img.naturalHeight) / 2));
      } else {
        ctx.fillStyle = '#384658';
        ctx.fillRect(px + 6, py + 6, 20, 20);
        ctx.fillStyle = '#ff6a38';
        ctx.fillRect(px + 13, py + 13, 6, 6);
      }
    }

    // 5. Seamless 6.3 Silver-Knight Castle Walls & Iron Grates (0px flush 26px height + unified 6px coping!)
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
          // Exact unified 6px Silver-Navy-Gold fortress roof cap (0px mismatch between castle stone & iron grate!)
          ctx.fillStyle = '#263140';
          ctx.fillRect(px, py, TILE, WALL_TOP);
          ctx.fillStyle = '#a4b4c6';
          ctx.fillRect(px, py + 1, TILE, 2);
          ctx.fillStyle = '#d8ba68';
          ctx.fillRect(px, py + 3, TILE, 1);
          ctx.fillStyle = '#141b25';
          ctx.fillRect(px, py, TILE, 1);

          if (t === T_GRATE) {
            const gf = useForge && window.getBaileyForge(`wall_grate_face_${vidx}`);
            if (gf) ctx.drawImage(gf, px, py + WALL_TOP);
            else { ctx.fillStyle = '#243040'; ctx.fillRect(px, py + WALL_TOP, TILE, WALL_H); }
          } else {
            const wf = useForge && window.getBaileyForge(`wall_castle_${vidx}`);
            if (wf) ctx.drawImage(wf, px, py + WALL_TOP);
            else { ctx.fillStyle = '#8b99ab'; ctx.fillRect(px, py + WALL_TOP, TILE, WALL_H); }
          }
        } else {
          if (t === T_GRATE) {
            const gv = useForge && window.getBaileyForge(`wall_grate_vert_${vidx}`);
            if (gv) {
              if (horizParapet) drawRotatedHorizCap(gv, px, py);
              else ctx.drawImage(gv, px, py);
            } else { ctx.fillStyle = '#222d3d'; ctx.fillRect(px, py, TILE, TILE); }
          } else {
            const wv = useForge && window.getBaileyForge(`wall_vert_${vidx}`);
            const isThickMass = ((leftWall || rightWall) && (upWall || downWall || southIsVertDoor)) || southIsVertDoor;
            if (wv && !isThickMass) {
              if (horizParapet) drawRotatedHorizCap(wv, px, py);
              else ctx.drawImage(wv, px, py);
            } else {
              // Connected monolithic silver-stone battlement roof cap (pure 1:1 blits, silver+gold coping ONLY on exposed borders!)
              if (wv) {
                ctx.drawImage(wv, 5, 0, 22, TILE, px, py, 22, TILE);
                ctx.drawImage(wv, 5, 0, 10, TILE, px + 22, py, 10, TILE);
              } else {
                ctx.fillStyle = '#283342';
                ctx.fillRect(px, py, TILE, TILE);
              }
              const silver = '#a4b4c6';
              const gold = '#d8ba68';
              const dark = '#141b25';
              if (!upWall) {
                ctx.fillStyle = dark; ctx.fillRect(px, py, TILE, 1);
                ctx.fillStyle = silver; ctx.fillRect(px, py + 1, TILE, 2);
                ctx.fillStyle = gold; ctx.fillRect(px, py + 3, TILE, 1);
              }
              if (!downWall && !southIsVertDoor) {
                ctx.fillStyle = gold; ctx.fillRect(px, py + TILE - 4, TILE, 1);
                ctx.fillStyle = silver; ctx.fillRect(px, py + TILE - 3, TILE, 2);
                ctx.fillStyle = dark; ctx.fillRect(px, py + TILE - 1, TILE, 1);
              }
              if (!leftWall) {
                ctx.fillStyle = dark; ctx.fillRect(px, py, 1, TILE);
                ctx.fillStyle = silver; ctx.fillRect(px + 1, py, 2, TILE);
                ctx.fillStyle = gold; ctx.fillRect(px + 3, py, 1, TILE);
              }
              if (!rightWall) {
                ctx.fillStyle = gold; ctx.fillRect(px + TILE - 4, py, 1, TILE);
                ctx.fillStyle = silver; ctx.fillRect(px + TILE - 3, py, 2, TILE);
                ctx.fillStyle = dark; ctx.fillRect(px + TILE - 1, py, 1, TILE);
              }
            }
          }
        }
      }
    }

    // 6. Wall-mounted heraldic shields, tapestries, Hololive ▶ plaques & blazing castle torches
    for (const wp of map.wallProps) {
      if (wp.tx < 0 || wp.ty < 0 || wp.tx >= w || wp.ty >= h) continue;
      if (grid[wp.ty][wp.tx] !== T_WALL) continue;
      if (wp.ty + 1 >= h || isSolid(grid[wp.ty + 1][wp.tx])) continue;
      const px = wp.tx * TILE;
      const py = wp.ty * TILE + WALL_TOP;
      const img = useForge && window.getBaileyForge(wp.name);
      if (img) {
        ctx.drawImage(img, px + Math.round((TILE - img.naturalWidth) / 2), py + Math.round((WALL_H - img.naturalHeight) / 2));
      }
      if (wp.name === 'bai_wall_torch') {
        map.lights.push({ kind: 'torch', x: px + 16, y: py + 8 });
      }
    }

    // 7. D-1 Silver-Knight Castle Double Doors
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = grid[y][x];
        if (!isDoor(t)) continue;
        const isOpen = doorsForcedOpen !== null ? doorsForcedOpen : (t === T_DOOR_O);
        const isVert = isVertDoorAt(x, y);
        drawDoorTile(ctx, c, x, y, isOpen, isVert);
      }
    }

    // 8. Portal Exits ONLY (`exit_bailey_holo` <) — ZERO duplicate entry portal inside!
    for (const ex of map.exits) {
      const px = ex.x * TILE, py = ex.y * TILE;
      const img = useForge && window.getBaileyForge('exit_bailey_holo');
      if (img) ctx.drawImage(img, px + Math.round((TILE - img.naturalWidth) / 2), py + Math.round((TILE - img.naturalHeight) / 2));
      else { ctx.fillStyle = '#e2be62'; ctx.fillRect(px + 4, py + 4, 24, 24); }
    }

    // 9. Depth-sorted Noel Knight Order & Bailey Armory Props
    const sortedProps = [...map.props].sort((a, b) => a.ty - b.ty);
    for (const p of sortedProps) {
      const cx = Math.round(p.tx * TILE);
      const by = Math.round(p.ty * TILE);
      const img = useForge && window.getBaileyForge(p.name);
      drawGroundedShadow(ctx, cx, by, img ? img.naturalWidth : 28);
      if (img) ctx.drawImage(img, Math.round(cx - img.naturalWidth / 2), Math.round(by - img.naturalHeight));
      else drawCodeFallbackProp(ctx, p.name, cx, by);
    }

    // 10. PixelCore 2D Computed Silver-Moonlight + Torchlight Castle Illumination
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
        points.push({ x: (ex.x + 0.5) * TILE, y: (ex.y + 0.5) * TILE, rx: 88, ry: 72, color: [255, 236, 174], intensity: 0.92, soft: true });
      }

      const seen = new Set();
      for (const l of map.lights) {
        const lk = `${l.kind}:${Math.round(l.x)},${Math.round(l.y)}`;
        if (seen.has(lk)) continue;
        seen.add(lk);
        if (l.kind === 'brazier') {
          points.push({ x: l.x, y: l.groundY || (l.y + 32), rx: 126, ry: 102, color: [255, 198, 108], intensity: 0.90, soft: true });
        } else if (l.kind === 'royal') {
          spots.push({
            sx: l.x, sy: l.y - 68, tx: l.x, ty: l.y + 24,
            rNear: 12, rFar: 62, color: [224, 244, 255], intensity: 0.84,
            coreWidth: 0.36, coreIntensity: 0.36, coreColor: [255, 252, 240],
          });
          points.push({ x: l.x, y: l.y + 6, rx: 118, ry: 92, color: [174, 218, 255], intensity: 0.64, soft: true });
        } else if (l.kind === 'exhibit') {
          points.push({ x: l.x, y: l.y + 10, rx: 92, ry: 74, color: [232, 238, 250], intensity: 0.66, soft: true });
        } else if (l.kind === 'prize') {
          points.push({ x: l.x, y: l.y, rx: 60, ry: 50, color: [164, 224, 255], intensity: 0.60, soft: true });
        } else if (l.kind === 'trap') {
          points.push({ x: l.x, y: l.y, rx: 44, ry: 36, color: [255, 96, 62], intensity: 0.56, soft: true });
        } else if (l.kind === 'torch') {
          points.push({ x: l.x, y: l.y + 18, rx: 84, ry: 66, color: [255, 192, 98], intensity: 0.76, soft: true });
        }
      }

      HoloPixelLight.applyComputedLightMap(ctx, {
        bounds: { x: 0, y: 0, w: c.width, h: c.height },
        ambient: [0.60, 0.65, 0.74],
        tileMask,
        tileCols: w,
        tileRows: h,
        tileSize: TILE,
        wallLightGain: 0.62,
        bayerSteps: 5,
        landBloom: 0.16,
        maxAdd: 0.94,
        points,
        spots,
      });

      for (const l of map.lights) {
        if (l.kind === 'brazier') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 22, 18, ['rgba(255,232,168,0.42)', 'rgba(255,156,64,0.18)'], { blend: 'lighter' });
        } else if (l.kind === 'torch') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 16, 14, ['rgba(255,226,154,0.38)', 'rgba(250,148,58,0.15)'], { blend: 'lighter' });
        } else if (l.kind === 'trap') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 13, 10, ['rgba(255,112,72,0.32)', 'rgba(220,52,36,0.12)'], { blend: 'lighter' });
        }
      }
      for (const ex of map.exits) {
        HoloPixelLight.drawGlow(ctx, (ex.x + 0.5) * TILE, (ex.y + 0.5) * TILE, 22, 18, ['rgba(255,246,200,0.28)', 'rgba(154,212,255,0.12)'], { blend: 'lighter' });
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

  let currentVariant = params.get('variant') || 'hexkeep';
  if (!['hexkeep', 'riverfort', 'donjon'].includes(currentVariant)) currentVariant = 'hexkeep';
  let currentSeed = params.get('seed') || seedInput.value || 'noel-bai-01';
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

    const loadedCount = Object.keys(window.BAILEY_FORGE_LOADED_MAP || {}).length;
    const totalCount = (window.BAILEY_FORGE_NAMES || []).length;
    const a = currentMap.audit;
    const doorState = doorsForcedOpen === null ? '시드 기본' : (doorsForcedOpen ? '전부 열림' : '전부 닫힘');
    statusEl.textContent =
      `${currentMap.title} · 시드 "${currentMap.seed}" · ` +
      `스프라이트 ${loadedCount}/${totalCount} · BFS ${a.allReached ? 'OK' : 'FAIL'} (${a.reachableCount}칸 · 문밀착 ${a.unsealedDoors.length === 0 ? 'OK' : 'FAIL'} [${a.doorCount}개]) · ` +
      `성문: ${doorState} · 보기: ${viewMode === 'overview' ? '전체 1×' : '확대 2×'}`;

    window.PORTAL_BAILEY_STATE = {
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
    currentSeed = seedInput.value.trim() || 'noel-bai-01';
    rebuild();
  });
  document.getElementById('random').addEventListener('click', () => {
    currentSeed = `noel-${Math.random().toString(36).slice(2, 8)}`;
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

  window.verifyBaileyBatch = function (seeds) {
    const variants = ['hexkeep', 'riverfort', 'donjon'];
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

  (window.loadBaileyForgeSprites ? window.loadBaileyForgeSprites() : Promise.resolve()).then(() => {
    rebuild();
  });
})();
