(() => {
  'use strict';

  const TILE = 32;
  const WALL_H = 26;
  const WALL_TOP = TILE - WALL_H; // 6px coping ledge at top of horizontal wall

  // Tile constants
  const T_VOID = 0;
  const T_WALL = 1;
  const T_GLASS = 2;
  const T_PLAZA = 3;
  const T_TRACK = 4;
  const T_DECK = 5;
  const T_DEEP = 6;
  const T_SHALLOW = 7;
  const T_DOOR_C = 8;
  const T_DOOR_O = 9;
  const T_COASTER_BED = 10;

  function isSolid(t) {
    return t === T_VOID || t === T_WALL || t === T_GLASS;
  }
  function isWater(t) {
    return t === T_DEEP || t === T_SHALLOW;
  }
  function isDoor(t) {
    return t === T_DOOR_C || t === T_DOOR_O;
  }
  function isWalkable(t) {
    return t === T_PLAZA || t === T_TRACK || t === T_DECK || t === T_COASTER_BED || t === T_SHALLOW || t === T_DOOR_C || t === T_DOOR_O;
  }

  function hashStr(s) {
    let h = 2166136261 >>> 0;
    const str = String(s || 'park-sewer-01');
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
  // 16-bit Floor Tile Caches (Calm non-repeating park plaza, track, deck)
  // =========================================================================
  const floorCache = {};

  function buildFloorSets() {
    if (floorCache.ready) return floorCache;
    floorCache.plaza32 = [];
    floorCache.plaza64 = [];
    floorCache.deck32 = [];
    floorCache.track32 = [];

    const plazaBases = [
      ['#262c3f', '#2b3247', '#212638', '#333b52'],
      ['#242a3c', '#293044', '#1f2535', '#31394f'],
      ['#282e42', '#2d344b', '#22283a', '#353e56'],
      ['#252b3d', '#2a3146', '#202636', '#323a50'],
    ];
    for (let v = 0; v < 16; v++) {
      const c = document.createElement('canvas');
      c.width = TILE;
      c.height = TILE;
      const g = c.getContext('2d');
      const pal = plazaBases[v % 4];
      const rot = (v >> 2) & 3;
      g.fillStyle = pal[0];
      g.fillRect(0, 0, TILE, TILE);
      for (let i = 0; i < 14; i++) {
        const h = hash2(i, v, 101);
        let px = h % 24;
        let py = (h >>> 6) % 24;
        let pw = 4 + ((h >>> 12) % 6);
        let ph = 3 + ((h >>> 16) % 5);
        for (let r = 0; r < rot; r++) {
          const nx = py;
          const ny = TILE - px - pw;
          px = nx; py = ny;
          const tmp = pw; pw = ph; ph = tmp;
        }
        g.fillStyle = (i & 1) ? pal[1] : pal[2];
        g.fillRect(Math.max(1, px), Math.max(1, py), Math.min(pw, TILE - 2), Math.min(ph, TILE - 2));
      }
      g.fillStyle = pal[3];
      g.fillRect(1, 1, TILE - 2, 1);
      g.fillRect(1, 1, 1, TILE - 2);
      g.fillStyle = '#181d2b';
      g.fillRect(0, TILE - 1, TILE, 1);
      g.fillRect(TILE - 1, 0, 1, TILE);
      floorCache.plaza32.push(c);
    }

    for (let v = 0; v < 8; v++) {
      const c = document.createElement('canvas');
      c.width = TILE * 2;
      c.height = TILE;
      const g = c.getContext('2d');
      const pal = plazaBases[v % 4];
      g.fillStyle = pal[0];
      g.fillRect(0, 0, TILE * 2, TILE);
      for (let i = 0; i < 24; i++) {
        const h = hash2(i, v, 307);
        g.fillStyle = (i & 1) ? pal[1] : pal[2];
        g.fillRect(2 + (h % 54), 2 + ((h >>> 7) % 24), 5 + ((h >>> 13) % 8), 3 + ((h >>> 18) % 5));
      }
      g.fillStyle = pal[3];
      g.fillRect(1, 1, TILE * 2 - 2, 1);
      g.fillRect(1, 1, 1, TILE - 2);
      g.fillStyle = '#181d2b';
      g.fillRect(0, TILE - 1, TILE * 2, 1);
      g.fillRect(TILE * 2 - 1, 0, 1, TILE);
      floorCache.plaza64.push(c);
    }

    const deckBases = [
      ['#2d2844', '#342e4e', '#26213a', '#433c63'],
      ['#2b2641', '#312c4b', '#242038', '#3f395e'],
      ['#2f2a47', '#363052', '#28233d', '#463f68'],
      ['#2c2742', '#322d4c', '#252039', '#413a60'],
    ];
    for (let v = 0; v < 8; v++) {
      const c = document.createElement('canvas');
      c.width = TILE;
      c.height = TILE;
      const g = c.getContext('2d');
      const pal = deckBases[v % 4];
      g.fillStyle = pal[0];
      g.fillRect(0, 0, TILE, TILE);
      for (let i = 0; i < 12; i++) {
        const h = hash2(i, v, 509);
        g.fillStyle = (i & 1) ? pal[1] : pal[2];
        g.fillRect(2 + (h % 22), 2 + ((h >>> 6) % 22), 4 + ((h >>> 12) % 6), 3 + ((h >>> 16) % 4));
      }
      g.fillStyle = pal[3];
      g.fillRect(1, 1, TILE - 2, 1);
      g.fillRect(1, 1, 1, TILE - 2);
      g.fillStyle = '#1b172c';
      g.fillRect(0, TILE - 1, TILE, 1);
      g.fillRect(TILE - 1, 0, 1, TILE);
      floorCache.deck32.push(c);
    }

    for (let v = 0; v < 8; v++) {
      const c = document.createElement('canvas');
      c.width = TILE;
      c.height = TILE;
      const g = c.getContext('2d');
      g.fillStyle = '#242733';
      g.fillRect(0, 0, TILE, TILE);
      for (let i = 0; i < 18; i++) {
        const h = hash2(i, v, 701);
        g.fillStyle = (i % 3 === 0) ? '#2c303f' : '#1e212b';
        g.fillRect(h % 28, (h >>> 6) % 28, 2 + ((h >>> 12) % 4), 2 + ((h >>> 15) % 3));
      }
      floorCache.track32.push(c);
    }

    floorCache.ready = true;
    return floorCache;
  }

  // =========================================================================
  // Grid & Connectivity Helpers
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

  function strokeRect(g, x0, y0, x1, y1, tile) {
    for (let x = x0; x <= x1; x++) {
      g[y0][x] = tile;
      g[y1][x] = tile;
    }
    for (let y = y0; y <= y1; y++) {
      g[y][x0] = tile;
      g[y][x1] = tile;
    }
  }

  function fillEllipse(g, cx, cy, rx, ry, tile) {
    const h = g.length, w = g[0].length;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) g[y][x] = tile;
      }
    }
  }

  // Wrap every non-solid floor/water tile cleanly with 1-tile perimeter wall (preserves exact non-rectangular silhouette!)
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

  function auditConnectivity(g, start, targets) {
    const h = g.length, w = g[0].length;
    const vis = new Uint8Array(w * h);
    const q = [[start.x, start.y]];
    vis[start.y * w + start.x] = 1;
    let reachableCount = 0;
    while (q.length) {
      const [cx, cy] = q.shift();
      reachableCount++;
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (const [dx, dy] of dirs) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const idx = ny * w + nx;
        if (vis[idx]) continue;
        if (!isWalkable(g[ny][nx])) continue;
        vis[idx] = 1;
        q.push([nx, ny]);
      }
    }
    const missed = targets.filter(t => !vis[t.y * w + t.x]);
    return { reachableCount, allReached: missed.length === 0, missed };
  }

  // =========================================================================
  // 3 DISTINCT NON-RECTANGULAR DCSS SEWER PORTAL SILHOUETTES
  // =========================================================================

  // --- VARIANT 1: TRUE OVAL STADIUM + PROTRUDING SOUTH PIT LOBBY (46x30) ---
  // Inspired by DCSS sewer_hellmonk_circle_the_drain + sewer_frog_island_02
  function buildCircuitVariant(rng) {
    const w = 46, h = 30;
    const g = createGrid(w, h, T_VOID);

    const cx = 22.5, cy = 13.5;

    // 1. TRUE OVAL stadium hull (ZERO rectangular outer box — walls hug the oval directly!)
    fillEllipse(g, cx, cy, 19.6, 11.2, T_PLAZA);
    // Oval asphalt racing loop hugging the stadium interior
    for (let y = 3; y <= 23; y++) {
      for (let x = 3; x <= 42; x++) {
        const dx = (x - cx) / 18.2;
        const dy = (y - cy) / 9.8;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d <= 1.0 && d >= 0.68) g[y][x] = T_TRACK;
        else if (d < 0.68 && d >= 0.37) g[y][x] = T_DEEP;
        else if (d < 0.37) g[y][x] = T_DECK;
      }
    }

    // 2. Protruding SOUTH pit-gate entrance lobby sticking out below the oval!
    fillRect(g, 17, 22, 28, 27, T_PLAZA);
    // Keep racing track crossing cleanly across the neck at y=22..23
    fillRect(g, 18, 21, 27, 23, T_TRACK);

    // 3. Two small curved protruding NORTH-WEST & NORTH-EAST pit prize pods!
    fillRect(g, 7, 2, 13, 6, T_DECK);
    strokeRect(g, 6, 1, 14, 7, T_WALL);
    g[7][9] = T_GLASS; g[7][11] = T_GLASS;
    g[7][10] = rng() < 0.35 ? T_DOOR_O : T_DOOR_C;

    fillRect(g, 32, 2, 38, 6, T_DECK);
    strokeRect(g, 31, 1, 39, 7, T_WALL);
    g[7][34] = T_GLASS; g[7][36] = T_GLASS;
    g[7][35] = rng() < 0.35 ? T_DOOR_O : T_DOOR_C;

    // North central small curved ticket terrace bump
    fillRect(g, 19, 2, 26, 4, T_DECK);

    // 4. Organic shallow-water rim & 3 wading fords (West, East, North) into central island!
    for (let y = 6; y <= 20; y++) {
      for (let x = 9; x <= 36; x++) {
        if (g[y][x] !== T_DEEP) continue;
        const nearDeck = g[y - 1][x] === T_DECK || g[y + 1][x] === T_DECK || g[y][x - 1] === T_DECK || g[y][x + 1] === T_DECK;
        if (nearDeck && rng() < 0.5) g[y][x] = T_SHALLOW;
      }
    }
    fillRect(g, 10, 12, 17, 14, T_SHALLOW);
    fillRect(g, 28, 12, 35, 14, T_SHALLOW);
    fillRect(g, 21, 6, 24, 11, T_SHALLOW);

    enclosePerimeter(g);

    const arrival = { x: 21, y: 26 };
    const exits = [
      { x: 22, y: 26, kind: 'bailout', label: '남측 로비 즉탈출' },
      { x: 22, y: 13, kind: 'reward', label: '중앙 아일랜드 탈출' },
    ];

    const props = [];
    const wallProps = [];
    const lights = [];

    // Hero Start/Finish Gantry spanning the south oval straight!
    props.push({ name: 'park_start_gantry', tx: 22.5, ty: 23.0, anchor: 'grounded', passUnder: true });
    lights.push({ kind: 'gantry', x: 22.5 * TILE, y: 21.9 * TILE });

    // Ticket Kiosk at north pit bump
    props.push({ name: 'park_ticket_kiosk', tx: 22.5, ty: 4.5, anchor: 'grounded' });
    lights.push({ kind: 'kiosk', x: 22.5 * TILE, y: 4.5 * TILE });

    // Twin illuminated fountains inside open deep-water lagoon bays
    for (const [fx, fy] of [[15.2, 9.5], [30.2, 17.5]]) {
      props.push({ name: 'park_fountain_jet', tx: fx, ty: fy, anchor: 'center' });
      lights.push({ kind: 'fountain', x: fx * TILE, y: fy * TILE });
    }

    // Racing karts & bumper cars on the oval circuit
    props.push({ name: 'park_kart_cyan', tx: 14.5, ty: 21.6, anchor: 'grounded' });
    props.push({ name: 'park_kart_cyan', tx: 30.5, ty: 6.4, anchor: 'grounded' });
    props.push({ name: rng() < 0.5 ? 'park_bumper_pink' : 'park_bumper_gold', tx: 7.0, ty: 13.8, anchor: 'grounded' });
    props.push({ name: rng() < 0.5 ? 'park_bumper_gold' : 'park_bumper_pink', tx: 38.5, ty: 13.8, anchor: 'grounded' });

    // Chicane tire barriers
    for (const [tx, ty] of [[9.5, 9.2], [36.0, 9.2], [10.0, 18.8], [35.5, 18.8]]) {
      props.push({ name: 'park_tire_barrier', tx, ty, anchor: 'grounded' });
    }

    // Prize chests on central island + north pit pods
    const prizeCoords = [
      { x: 20, y: 12 }, { x: 25, y: 12 }, { x: 22, y: 15 },
      { x: 8, y: 4 }, { x: 37, y: 4 },
    ];
    for (const pc of prizeCoords) {
      props.push({ name: 'park_prize_chest', tx: pc.x + 0.5, ty: pc.y + 0.88, anchor: 'grounded' });
      lights.push({ kind: 'prize', x: (pc.x + 0.5) * TILE, y: (pc.y + 0.5) * TILE });
    }

    // Pod claw machines & lobby benches
    props.push({ name: 'park_claw_arcade', tx: 11.5, ty: 4.9, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 11.5 * TILE, y: 4.9 * TILE });
    props.push({ name: 'park_bumper_charger', tx: 34.0, ty: 4.9, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 34.0 * TILE, y: 4.9 * TILE });
    props.push({ name: 'park_bench', tx: 18.8, ty: 27.3, anchor: 'grounded' });
    props.push({ name: 'park_bench', tx: 26.8, ty: 27.3, anchor: 'grounded' });

    // Twin-globe park lamps
    const lamps = [
      [18.5, 25.0], [27.0, 25.0],
      [19.5, 4.4], [26.0, 4.4],
      [19.2, 11.8], [26.3, 11.8],
      [19.2, 15.8], [26.3, 15.8],
    ];
    for (const [lx, ly] of lamps) {
      props.push({ name: 'park_neon_lamp', tx: lx, ty: ly, anchor: 'grounded' });
      lights.push({ kind: 'lamp', x: lx * TILE, y: (ly - 1.52) * TILE, groundY: ly * TILE });
    }

    wallProps.push({ name: 'park_wall_sign_holo', tx: 20, ty: 1 });
    wallProps.push({ name: 'park_wall_sign_holo', tx: 25, ty: 1 });
    wallProps.push({ name: 'park_wall_poster_mascot', tx: 10, ty: 1 });
    wallProps.push({ name: 'park_wall_poster_mascot', tx: 35, ty: 1 });
    wallProps.push({ name: 'park_drain_grate', tx: 16, ty: 3 });
    wallProps.push({ name: 'park_drain_grate', tx: 29, ty: 3 });

    return {
      variant: 'circuit',
      title: '1. 타원형 메가서킷 아일랜드 (46×30 · DCSS circle_the_drain · frog_island 대응)',
      w, h, grid: g, arrival, exits, props, wallProps, lights,
      prizeTargets: prizeCoords,
      focusHero: { x: 22.5, y: 14.0 },
      focusPrize: { x: 22.5, y: 13.5 },
      coasterTrack: null,
    };
  }

  // --- VARIANT 2: LONG STAGGERED PANORAMA NEON-GLASS WATER-RIDE (56x26) ---
  // Inspired by DCSS sewer_co_cracked_pipes + kennysheep_pipe_town + sewer_sea (wide stepped diagonal cascade!)
  function buildMazeVariant(rng) {
    const w = 56, h = 26;
    const g = createGrid(w, h, T_VOID);

    // 1. Far-West Protruding Lower Entry Pier (x=2..11, y=15..22)
    fillRect(g, 2, 15, 11, 22, T_PLAZA);
    fillRect(g, 3, 16, 10, 20, T_DECK);

    // 2. Lower-Mid Flooded Canal & 3 Shuttered Midway Prize Booths hanging south (x=11..34, y=12..23)
    fillRect(g, 11, 13, 35, 16, T_PLAZA);
    // Main illuminated water-ride canal flowing diagonally/horizontally across mid-section (y=10..12)
    fillRect(g, 10, 10, 39, 13, T_SHALLOW);
    fillRect(g, 12, 11, 37, 12, T_DEEP);
    // Two dry/deck bridges spanning the central canal
    fillRect(g, 15, 10, 17, 13, T_DECK);
    fillRect(g, 30, 10, 32, 13, T_DECK);
    // 3 staggered hanging midway shuttered prize booths protruding southward!
    const prizeCoords = [];
    for (let bi = 0; bi < 3; bi++) {
      const bx0 = 14 + bi * 6;
      const bx1 = bx0 + 5;
      const by1 = 22 + (bi === 1 ? 1 : 0); // subtle stepped bottom silhouette!
      fillRect(g, bx0, 17, bx1, by1, T_DECK);
      strokeRect(g, bx0, 16, bx1, by1 + 1, T_WALL);
      g[16][bx0 + 1] = T_GLASS;
      g[16][bx1 - 1] = T_GLASS;
      g[16][bx0 + 2] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;
      if (bi === 0 || bi === 2) prizeCoords.push({ x: bx0 + 2, y: 20 });
    }

    // 3. Upper-Mid Stepped Translucent Neon Mirror-Glass Maze Wing (x=13..40, y=3..9 — shifted east vs entry!)
    fillRect(g, 13, 3, 40, 9, T_PLAZA);
    // Staggered glass maze dividers with randomized shallow splash lanes!
    for (let x = 15; x <= 38; x++) g[6][x] = T_GLASS;
    for (const ox of [18, 26, 35]) {
      g[6][ox] = T_PLAZA; g[6][ox + 1] = rng() < 0.5 ? T_SHALLOW : T_PLAZA;
    }
    for (const vx of [21, 31]) {
      g[3][vx] = T_GLASS; g[4][vx] = T_GLASS; g[5][vx] = T_PLAZA;
    }
    for (const vx of [24, 34]) {
      g[7][vx] = T_GLASS; g[8][vx] = T_GLASS; g[9][vx] = T_PLAZA;
    }
    // Splash pockets inside glass lanes
    for (let x = 16; x <= 37; x++) {
      if (g[8][x] === T_PLAZA && rng() < 0.35) g[8][x] = T_SHALLOW;
    }
    // Viewing glass edge along south rim of maze overlooking the canal
    for (let x = 18; x <= 29; x++) g[9][x] = T_GLASS;
    for (let x = 33; x <= 38; x++) g[9][x] = T_GLASS;

    // 4. Far-East Protruding Upper Neon-Glass Prize Sanctuary (x=41..53, y=2..14 — dramatic elevated east wing!)
    fillRect(g, 41, 2, 53, 13, T_DECK);
    strokeRect(g, 40, 1, 54, 14, T_GLASS);
    // Connect canal & upper maze cleanly into east sanctuary (door framed flush by solid glass walls!)
    fillRect(g, 38, 10, 39, 12, T_SHALLOW);
    g[11][41] = T_DECK;
    g[11][40] = T_DOOR_C;
    g[5][40] = rng() < 0.5 ? T_DOOR_O : T_DOOR_C;
    // Small deep-water reflecting pool inside east sanctuary south end
    fillRect(g, 44, 10, 51, 12, T_SHALLOW);
    fillRect(g, 45, 11, 50, 11, T_DEEP);

    prizeCoords.push({ x: 47, y: 4 }, { x: 50, y: 6 }, { x: 28, y: 4 });

    enclosePerimeter(g);

    const arrival = { x: 5, y: 18 };
    const exits = [
      { x: 5, y: 19, kind: 'bailout', label: '서남 부두 즉탈출' },
      { x: 50, y: 4, kind: 'reward', label: '동북 글래스 성소 탈출' },
    ];

    const props = [];
    const wallProps = [];
    const lights = [];

    // Gantry welcoming across West Bridge
    props.push({ name: 'park_start_gantry', tx: 16.5, ty: 10.0, anchor: 'grounded', passUnder: true });
    lights.push({ kind: 'gantry', x: 16.5 * TILE, y: 9.0 * TILE });

    // Sparkling fountains inside the long central canal + east pool
    for (const [fx, fy] of [[23.5, 11.8], [35.5, 11.8], [47.8, 11.4]]) {
      props.push({ name: 'park_fountain_jet', tx: fx, ty: fy, anchor: 'center' });
      lights.push({ kind: 'fountain', x: fx * TILE, y: fy * TILE });
    }

    // Entry pier kiosk & bench
    props.push({ name: 'park_ticket_kiosk', tx: 8.5, ty: 18.6, anchor: 'grounded' });
    lights.push({ kind: 'kiosk', x: 8.5 * TILE, y: 18.6 * TILE });
    props.push({ name: 'park_bench', tx: 8.5, ty: 21.4, anchor: 'grounded' });

    // Prize chests
    for (const pc of prizeCoords) {
      props.push({ name: 'park_prize_chest', tx: pc.x + 0.5, ty: pc.y + 0.88, anchor: 'grounded' });
      lights.push({ kind: 'prize', x: (pc.x + 0.5) * TILE, y: (pc.y + 0.5) * TILE });
    }

    // Booth props & maze vehicles
    props.push({ name: 'park_claw_arcade', tx: 17.5, ty: 19.2, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 17.5 * TILE, y: 19.2 * TILE });
    props.push({ name: 'park_bumper_pink', tx: 22.5, ty: 20.4, anchor: 'grounded' });
    props.push({ name: 'park_bumper_charger', tx: 24.0, ty: 18.8, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 24.0 * TILE, y: 18.8 * TILE });
    props.push({ name: 'park_claw_arcade', tx: 29.5, ty: 19.2, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 29.5 * TILE, y: 19.2 * TILE });

    props.push({ name: 'park_kart_cyan', tx: 17.0, ty: 5.0, anchor: 'grounded' });
    props.push({ name: 'park_locker_bank', tx: 36.0, ty: 4.5, anchor: 'grounded' });
    props.push({ name: 'park_bumper_gold', tx: 44.0, ty: 7.4, anchor: 'grounded' });

    // Park lamp posts along the diagonal flow
    const lamps = [
      [12.5, 14.8], [21.5, 14.8], [34.5, 14.8],
      [14.2, 9.6], [30.5, 9.6],
      [43.2, 4.6], [51.8, 8.6],
    ];
    for (const [lx, ly] of lamps) {
      props.push({ name: 'park_neon_lamp', tx: lx, ty: ly, anchor: 'grounded' });
      lights.push({ kind: 'lamp', x: lx * TILE, y: (ly - 1.52) * TILE, groundY: ly * TILE });
    }

    wallProps.push({ name: 'park_wall_sign_holo', tx: 16, ty: 2 });
    wallProps.push({ name: 'park_wall_sign_holo', tx: 36, ty: 2 });
    wallProps.push({ name: 'park_wall_poster_mascot', tx: 26, ty: 2 });
    wallProps.push({ name: 'park_wall_poster_mascot', tx: 5, ty: 14 });
    wallProps.push({ name: 'park_drain_grate', tx: 11, ty: 9 });
    wallProps.push({ name: 'park_drain_grate', tx: 37, ty: 9 });

    return {
      variant: 'maze',
      title: '2. 가로 파노라마 네온 글래스 수로 (56×26 · DCSS cracked_pipes · pipe_town 대응)',
      w, h, grid: g, arrival, exits, props, wallProps, lights,
      prizeTargets: prizeCoords,
      focusHero: { x: 25.0, y: 11.5 },
      focusPrize: { x: 47.0, y: 7.5 },
      coasterTrack: null,
    };
  }

  // --- VARIANT 3: TALL VERTICAL DUMBBELL / CROSS COASTER & BUMPER COMPOUND (32x44) ---
  // Inspired by DCSS sewer_the_crocodile + sewer_big_baddie + sewer_co_15_rooms (tall vertical non-rectangular!)
  function buildCoasterVariant(rng) {
    const w = 32, h = 44;
    const g = createGrid(w, h, T_VOID);

    // 1. SOUTH Protruding Entry Lobby & Ticket Plaza (x=9..22, y=35..41 — narrow southern foot!)
    fillRect(g, 9, 35, 22, 41, T_PLAZA);
    fillRect(g, 11, 36, 20, 40, T_DECK);

    // 2. SOUTH->CENTER Narrow Flooded Splash Bridge Neck (x=12..19, y=28..35 — VOID on both flanks!)
    fillRect(g, 12, 28, 19, 35, T_SHALLOW);
    fillRect(g, 14, 28, 17, 35, T_PLAZA);
    // Flanking glass guardrails along the narrow bridge neck
    for (let y = 30; y <= 33; y++) {
      g[y][12] = T_GLASS;
      g[y][19] = T_GLASS;
    }

    // 3. CENTER Cross-Axis: Central Fountain Moat Arena + West & East Protruding Bumper-Car Wings (x=2..29, y=16..27)
    // Central water moat basin (x=10..21, y=17..27)
    fillRect(g, 10, 17, 21, 27, T_DEEP);
    // Central elevated prize island (x=13..18, y=20..24)
    fillRect(g, 13, 20, 18, 24, T_DECK);
    // 4 Shallow splash causeways N/S/E/W crossing the central moat
    fillRect(g, 15, 17, 16, 27, T_SHALLOW);
    fillRect(g, 10, 21, 21, 23, T_SHALLOW);
    fillRect(g, 13, 20, 18, 24, T_DECK);

    // West Protruding Bumper-Car Charging Wing (x=2..9, y=18..26)
    fillRect(g, 2, 18, 9, 26, T_PLAZA);
    strokeRect(g, 1, 17, 10, 27, T_WALL);
    g[22][10] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C;
    g[20][10] = T_GLASS; g[21][10] = T_GLASS; g[23][10] = T_GLASS; g[24][10] = T_GLASS;

    // East Protruding Bumper-Car Charging Wing (x=22..29, y=18..26)
    fillRect(g, 22, 18, 29, 26, T_PLAZA);
    strokeRect(g, 21, 17, 30, 27, T_WALL);
    g[22][21] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C;
    g[20][21] = T_GLASS; g[21][21] = T_GLASS; g[23][21] = T_GLASS; g[24][21] = T_GLASS;

    // 4. CENTER->NORTH Narrow Boarding Concourse Neck (x=12..19, y=12..17 — VOID on both flanks!)
    fillRect(g, 12, 12, 19, 17, T_DECK);
    g[14][12] = T_SHALLOW; g[15][12] = T_SHALLOW;
    g[14][19] = T_SHALLOW; g[15][19] = T_SHALLOW;

    // 5. NORTH Wide Protruding Mega Coaster Summit Station (x=3..28, y=2..11 — wide T-head!)
    fillRect(g, 3, 2, 28, 11, T_DECK);
    // Dedicated dark steel coaster track bed (y=3..4)
    fillRect(g, 4, 3, 27, 4, T_COASTER_BED);
    // North-west & North-east subtle corner cutouts for sculpted roof silhouette
    g[2][3] = T_VOID; g[2][28] = T_VOID;
    g[11][3] = T_VOID; g[11][28] = T_VOID;

    enclosePerimeter(g);

    const arrival = { x: 15, y: 39 };
    const exits = [
      { x: 16, y: 39, kind: 'bailout', label: '남측 로비 즉탈출' },
      { x: 16, y: 7, kind: 'reward', label: '코스터 정상 승강장 탈출' },
    ];

    const props = [];
    const wallProps = [];
    const lights = [];

    // Twin 2-car Mega Coaster trains docked on the north summit station track!
    props.push({ name: 'park_coaster_car', tx: 10.5, ty: 4.55, anchor: 'grounded' });
    props.push({ name: 'park_coaster_car', tx: 21.5, ty: 4.55, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 10.5 * TILE, y: 4.4 * TILE });
    lights.push({ kind: 'cyan', x: 21.5 * TILE, y: 4.4 * TILE });

    // Queue stanchion ropes & lockers on coaster platform
    for (const sx of [9.5, 11.5, 20.5, 22.5]) {
      props.push({ name: 'park_stanchion_rope', tx: sx, ty: 8.8, anchor: 'grounded' });
    }
    props.push({ name: 'park_locker_bank', tx: 6.2, ty: 9.8, anchor: 'grounded' });
    props.push({ name: 'park_claw_arcade', tx: 26.2, ty: 9.8, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 26.2 * TILE, y: 9.8 * TILE });

    // Central moat fountains (pure deep-water NW & SE pockets, zero deck overlap!)
    for (const [fx, fy] of [[12.0, 19.0], [19.8, 25.4]]) {
      props.push({ name: 'park_fountain_jet', tx: fx, ty: fy, anchor: 'center' });
      lights.push({ kind: 'fountain', x: fx * TILE, y: fy * TILE });
    }

    // West & East Bumper-Car Charging Wings (zero prop overlap!)
    props.push({ name: 'park_bumper_pink', tx: 5.8, ty: 22.8, anchor: 'grounded' });
    props.push({ name: 'park_bumper_charger', tx: 3.4, ty: 20.6, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 3.4 * TILE, y: 20.6 * TILE });
    props.push({ name: 'park_tire_barrier', tx: 3.4, ty: 25.0, anchor: 'grounded' });

    props.push({ name: 'park_bumper_gold', tx: 26.0, ty: 22.8, anchor: 'grounded' });
    props.push({ name: 'park_bumper_charger', tx: 28.4, ty: 20.6, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 28.4 * TILE, y: 20.6 * TILE });
    props.push({ name: 'park_tire_barrier', tx: 28.4, ty: 25.0, anchor: 'grounded' });

    // South lobby ticket kiosk & benches
    props.push({ name: 'park_ticket_kiosk', tx: 16.0, ty: 37.3, anchor: 'grounded' });
    lights.push({ kind: 'kiosk', x: 16.0 * TILE, y: 37.3 * TILE });
    props.push({ name: 'park_bench', tx: 12.2, ty: 40.4, anchor: 'grounded' });
    props.push({ name: 'park_bench', tx: 19.8, ty: 40.4, anchor: 'grounded' });

    // Prize chests: central island + side wings + north coaster vault
    const prizeCoords = [
      { x: 15, y: 22 }, { x: 16, y: 22 },
      { x: 7, y: 20 }, { x: 24, y: 20 },
      { x: 14, y: 7 }, { x: 18, y: 7 },
    ];
    for (const pc of prizeCoords) {
      props.push({ name: 'park_prize_chest', tx: pc.x + 0.5, ty: pc.y + 0.88, anchor: 'grounded' });
      lights.push({ kind: 'prize', x: (pc.x + 0.5) * TILE, y: (pc.y + 0.5) * TILE });
    }

    // Lamp posts guiding the vertical spine
    const lamps = [
      [13.5, 34.4], [18.5, 34.4],
      [14.2, 20.8], [17.8, 23.8],
      [13.5, 14.8], [18.5, 14.8],
      [7.5, 6.8], [24.5, 6.8],
    ];
    for (const [lx, ly] of lamps) {
      props.push({ name: 'park_neon_lamp', tx: lx, ty: ly, anchor: 'grounded' });
      lights.push({ kind: 'lamp', x: lx * TILE, y: (ly - 1.52) * TILE, groundY: ly * TILE });
    }

    wallProps.push({ name: 'park_wall_sign_holo', tx: 10, ty: 1 });
    wallProps.push({ name: 'park_wall_sign_holo', tx: 16, ty: 1 });
    wallProps.push({ name: 'park_wall_sign_holo', tx: 22, ty: 1 });
    wallProps.push({ name: 'park_wall_poster_mascot', tx: 5, ty: 17 });
    wallProps.push({ name: 'park_wall_poster_mascot', tx: 26, ty: 17 });
    wallProps.push({ name: 'park_drain_grate', tx: 13, ty: 16 });
    wallProps.push({ name: 'park_drain_grate', tx: 18, ty: 16 });

    return {
      variant: 'coaster',
      title: '3. 세로 협곡형 코스터 · 범퍼카 복합동 (32×44 · DCSS crocodile · big_baddie 대응)',
      w, h, grid: g, arrival, exits, props, wallProps, lights,
      prizeTargets: prizeCoords,
      focusHero: { x: 16.0, y: 22.0 },
      focusPrize: { x: 16.0, y: 7.5 },
      coasterTrack: { x0: 4, x1: 27, y: 4.1 },
    };
  }

  function buildMap(variant, seed) {
    const rng = makeRng(`${variant}::${seed}`);
    let m;
    if (variant === 'maze') m = buildMazeVariant(rng);
    else if (variant === 'coaster') m = buildCoasterVariant(rng);
    else m = buildCircuitVariant(rng);

    const targets = [...m.exits, ...m.prizeTargets];
    m.audit = auditConnectivity(m.grid, m.arrival, targets);
    m.seed = seed;
    return m;
  }

  // =========================================================================
  // 16-bit Pixel-Art + PixelCore 2D Neon Lighting Renderer
  // =========================================================================
  function drawCodeFallbackProp(ctx, name, cx, bottomY) {
    ctx.fillStyle = '#5c7296';
    ctx.fillRect(Math.round(cx - 12), Math.round(bottomY - 22), 24, 20);
    ctx.strokeStyle = '#9be8ff';
    ctx.strokeRect(Math.round(cx - 11.5), Math.round(bottomY - 21.5), 23, 19);
  }

  function drawGroundedShadow(ctx, cx, bottomY, rw) {
    const hw = Math.max(8, Math.round(rw * 0.44));
    ctx.fillStyle = 'rgba(6, 9, 18, 0.46)';
    ctx.fillRect(Math.round(cx - hw), Math.round(bottomY - 3), hw * 2, 4);
    ctx.fillStyle = 'rgba(6, 9, 18, 0.24)';
    ctx.fillRect(Math.round(cx - hw - 2), Math.round(bottomY - 1), (hw + 2) * 2, 3);
  }

  function drawDoorTile(ctx, baseCanvas, tx, ty, isOpen, isVert) {
    const px = tx * TILE;
    const py = ty * TILE;
    const key = isOpen ? 'door_park_open' : 'door_park_closed';
    const img = window.getSewerForge ? window.getSewerForge(key) : null;
    const vwall = window.getSewerForge ? window.getSewerForge(`wall_vert_${(tx + ty) % 3}`) : null;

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
      const dx = px + Math.round((TILE - img.naturalWidth) / 2);
      const dy = py + (TILE - img.naturalHeight);
      ctx.drawImage(img, dx, dy);
    } else {
      ctx.fillStyle = isOpen ? '#1e3048' : '#4a6080';
      ctx.fillRect(px + 2, py + 1, 28, 30);
      ctx.fillStyle = '#5ee8ff';
      ctx.fillRect(px + 13, py + 2, 6, 2);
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
    const useForge = window.SEWER_FORGE_ENABLED !== false;

    // 1. Deep midnight void background (sculpts non-rectangular dungeon silhouettes!)
    ctx.fillStyle = '#0d101b';
    ctx.fillRect(0, 0, c.width, c.height);

    // 2. Floor pass
    const skipMerge = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = grid[y][x];
        if (t === T_VOID || t === T_WALL || t === T_GLASS) continue;
        const px = x * TILE;
        const py = y * TILE;
        if (t === T_PLAZA || isDoor(t)) {
          if (t === T_PLAZA && !skipMerge[y * w + x] && x + 1 < w && grid[y][x + 1] === T_PLAZA && (hash2(x, y, 911) % 100) < 46) {
            ctx.drawImage(floors.plaza64[hash2(x, y, 17) % floors.plaza64.length], px, py);
            skipMerge[y * w + x + 1] = 1;
          } else if (!skipMerge[y * w + x]) {
            ctx.drawImage(floors.plaza32[hash2(x, y, 23) % floors.plaza32.length], px, py);
          }
        } else if (t === T_DECK) {
          ctx.drawImage(floors.deck32[hash2(x, y, 31) % floors.deck32.length], px, py);
        } else if (t === T_COASTER_BED) {
          ctx.drawImage(floors.track32[hash2(x, y, 59) % floors.track32.length], px, py);
          ctx.fillStyle = 'rgba(18, 14, 32, 0.42)';
          ctx.fillRect(px, py, TILE, TILE);
          if (y + 1 < h && grid[y + 1][x] === T_DECK) {
            ctx.fillStyle = '#3b2c5c';
            ctx.fillRect(px, py + TILE - 4, TILE, 4);
            ctx.fillStyle = ((x & 1) === 0) ? '#e5b94c' : '#58447d';
            ctx.fillRect(px + 2, py + TILE - 3, TILE - 4, 2);
          }
          if (y > 0 && grid[y - 1][x] !== T_COASTER_BED) {
            ctx.fillStyle = '#3b2c5c';
            ctx.fillRect(px, py, TILE, 2);
          }
        } else if (t === T_TRACK) {
          ctx.drawImage(floors.track32[hash2(x, y, 47) % floors.track32.length], px, py);
          const stripe = ((x + y) & 1) === 0 ? '#d84552' : '#e6ebf5';
          const stripeAlt = ((x + y) & 1) === 0 ? '#e6ebf5' : '#d84552';
          if (y > 0 && grid[y - 1][x] !== T_TRACK) {
            ctx.fillStyle = stripe; ctx.fillRect(px, py, 16, 3);
            ctx.fillStyle = stripeAlt; ctx.fillRect(px + 16, py, 16, 3);
          }
          if (y + 1 < h && grid[y + 1][x] !== T_TRACK) {
            ctx.fillStyle = stripe; ctx.fillRect(px, py + TILE - 3, 16, 3);
            ctx.fillStyle = stripeAlt; ctx.fillRect(px + 16, py + TILE - 3, 16, 3);
          }
          if (x > 0 && grid[y][x - 1] !== T_TRACK) {
            ctx.fillStyle = stripe; ctx.fillRect(px, py, 3, 16);
            ctx.fillStyle = stripeAlt; ctx.fillRect(px, py + 16, 3, 16);
          }
          if (x + 1 < w && grid[y][x + 1] !== T_TRACK) {
            ctx.fillStyle = stripe; ctx.fillRect(px + TILE - 3, py, 3, 16);
            ctx.fillStyle = stripeAlt; ctx.fillRect(px + TILE - 3, py + 16, 3, 16);
          }
          if (y > 0 && y + 1 < h && grid[y - 1][x] === T_TRACK && grid[y + 1][x] === T_TRACK && (x & 1) === 0) {
            ctx.fillStyle = 'rgba(182, 206, 232, 0.34)';
            ctx.fillRect(px + 8, py + 15, 16, 2);
          }
        }
      }
    }

    // Elevated Mega Coaster violet-steel rail guide beam
    if (map.coasterTrack) {
      const ct = map.coasterTrack;
      const rx0 = ct.x0 * TILE;
      const rx1 = (ct.x1 + 1) * TILE;
      const ry = Math.round(ct.y * TILE);
      ctx.fillStyle = '#181426';
      ctx.fillRect(rx0, ry - 9, rx1 - rx0, 14);
      ctx.fillStyle = '#5c3c8a';
      ctx.fillRect(rx0, ry - 8, rx1 - rx0, 3);
      ctx.fillRect(rx0, ry + 1, rx1 - rx0, 3);
      ctx.fillStyle = '#8f62cc';
      ctx.fillRect(rx0, ry - 7, rx1 - rx0, 1);
      ctx.fillRect(rx0, ry + 1, rx1 - rx0, 1);
      for (let rx = rx0 + 4; rx < rx1 - 4; rx += 8) {
        ctx.fillStyle = '#3c2a5c';
        ctx.fillRect(rx, ry - 5, 3, 6);
      }
    }

    // 3. HoloWater 16-bit Midnight Illuminated Water-Ride Canal pass (`neonpool` theme!)
    const waterKindAt = (tx, ty) => {
      if (tx < 0 || ty < 0 || tx >= w || ty >= h) return 'wall';
      const t = grid[ty][tx];
      if (t === T_DEEP) return 'deep';
      if (t === T_SHALLOW) return 'shallow';
      if (isSolid(t)) return 'wall';
      return 'land';
    };
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = grid[y][x];
        if (t !== T_DEEP && t !== T_SHALLOW) continue;
        const px = x * TILE, py = y * TILE;
        if (t === T_SHALLOW) {
          ctx.drawImage(floors.plaza32[hash2(x, y, 23) % floors.plaza32.length], px, py);
        }
        if (typeof HoloWater !== 'undefined' && typeof HoloWater.drawTile === 'function') {
          const nb = {
            n: waterKindAt(x, y - 1),
            s: waterKindAt(x, y + 1),
            e: waterKindAt(x + 1, y),
            w: waterKindAt(x - 1, y),
            nw: waterKindAt(x - 1, y - 1),
            ne: waterKindAt(x + 1, y - 1),
            sw: waterKindAt(x - 1, y + 1),
            se: waterKindAt(x + 1, y + 1),
          };
          HoloWater.drawTile(
            ctx,
            t === T_DEEP ? 'deep' : 'shallow',
            x,
            y,
            nb,
            px,
            py,
            { theme: 'neonpool', overFloor: t === T_SHALLOW }
          );
        } else {
          ctx.fillStyle = t === T_DEEP ? '#102c4d' : '#257c96';
          ctx.fillRect(px, py, TILE, TILE);
        }
      }
    }

    // 4. Floor AO shadows cast south & east from adjacent solid walls
    for (let y = 1; y < h; y++) {
      for (let x = 1; x < w; x++) {
        const t = grid[y][x];
        if (isSolid(t) || isWater(t)) continue;
        const px = x * TILE, py = y * TILE;
        if (isSolid(grid[y - 1][x])) {
          ctx.fillStyle = 'rgba(6, 9, 18, 0.36)';
          ctx.fillRect(px, py, TILE, 5);
          ctx.fillStyle = 'rgba(6, 9, 18, 0.16)';
          ctx.fillRect(px, py + 5, TILE, 3);
        }
        if (isSolid(grid[y][x - 1])) {
          ctx.fillStyle = 'rgba(6, 9, 18, 0.24)';
          ctx.fillRect(px, py, 4, TILE);
        }
      }
    }

    // 5. Seamless 6.3 Park Walls & Translucent Neon Mirror-Glass Walls (clean non-rectangular corners!)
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

        if (t === T_GLASS) {
          if (showFace) {
            const gf = useForge && window.getSewerForge(`wall_glass_face_${vidx}`);
            const wv = useForge && window.getSewerForge(`wall_vert_${vidx}`);
            // Exact matching 6px horizontal roof coping cap (0px height mismatch with wall_park!)
            ctx.fillStyle = '#1b2030';
            ctx.fillRect(px, py, TILE, WALL_TOP);
            ctx.fillStyle = '#475570';
            ctx.fillRect(px, py + 1, TILE, 2);
            ctx.fillStyle = '#10141f';
            ctx.fillRect(px, py, TILE, 1);
            if (gf) {
              ctx.drawImage(gf, px, py + WALL_TOP);
            } else {
              ctx.fillStyle = '#245d72';
              ctx.fillRect(px, py + WALL_TOP, TILE, WALL_H);
              ctx.fillStyle = '#6cf0ff';
              ctx.fillRect(px, py + WALL_TOP + 2, TILE, 2);
              ctx.fillStyle = '#c47cf8';
              ctx.fillRect(px, py + TILE - 4, TILE, 2);
            }
          } else {
            const gv = useForge && window.getSewerForge(`wall_glass_vert_${vidx}`);
            if (gv) {
              if (horizParapet) drawRotatedHorizCap(gv, px, py);
              else ctx.drawImage(gv, px, py);
            } else {
              ctx.fillStyle = '#1e4e63';
              ctx.fillRect(px, py, TILE, TILE);
            }
          }
        } else {
          if (showFace) {
            const wf = useForge && window.getSewerForge(`wall_park_${vidx}`);
            // Clean horizontal 6px roof coping cap matching glass walls identically (zero vertical ticks!)
            ctx.fillStyle = '#1b2030';
            ctx.fillRect(px, py, TILE, WALL_TOP);
            ctx.fillStyle = '#475570';
            ctx.fillRect(px, py + 1, TILE, 2);
            ctx.fillStyle = '#10141f';
            ctx.fillRect(px, py, TILE, 1);
            if (wf) {
              ctx.drawImage(wf, px, py + WALL_TOP);
            } else {
              ctx.fillStyle = '#2d354a';
              ctx.fillRect(px, py + WALL_TOP, TILE, WALL_H);
              ctx.fillStyle = '#4ce4f6';
              ctx.fillRect(px, py + WALL_TOP + 2, TILE, 2);
            }
          } else {
            const wv = useForge && window.getSewerForge(`wall_vert_${vidx}`);
            if (wv) {
              if (horizParapet) drawRotatedHorizCap(wv, px, py);
              else ctx.drawImage(wv, px, py);
            } else {
              ctx.fillStyle = '#1e2436';
              ctx.fillRect(px, py, TILE, TILE);
            }
          }
        }
      }
    }

    // 6. Wall-mounted signage & drain grates (only on valid south-facing solid park walls!)
    for (const wp of map.wallProps) {
      if (wp.tx < 0 || wp.ty < 0 || wp.tx >= w || wp.ty >= h) continue;
      if (grid[wp.ty][wp.tx] !== T_WALL) continue;
      if (wp.ty + 1 >= h || isSolid(grid[wp.ty + 1][wp.tx])) continue;
      const px = wp.tx * TILE;
      const py = wp.ty * TILE + WALL_TOP;
      const img = useForge && window.getSewerForge(wp.name);
      if (img) {
        const dx = px + Math.round((TILE - img.naturalWidth) / 2);
        const dy = py + Math.round((WALL_H - img.naturalHeight) / 2);
        ctx.drawImage(img, dx, Math.max(wp.ty * TILE + 2, dy));
      }
      if (wp.name === 'park_wall_sign_holo') {
        map.lights.push({ kind: 'sign', x: px + 16, y: py + 12 });
      }
    }

    // 7. D-1 Park Double Doors
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = grid[y][x];
        if (!isDoor(t)) continue;
        const isOpen = doorsForcedOpen !== null ? doorsForcedOpen : (t === T_DOOR_O);
        const isVert = isVertDoorAt(x, y);
        drawDoorTile(ctx, c, x, y, isOpen, isVert);
      }
    }

    // 8. Portal Exits ONLY (`exit_sewer_holo` <) — per DCSS sewer.des, `enter_sewer` lives outside on D:3-6; inside arrival `A` is clean floor next to the golden bail-out exit!
    const drawGateway = (tx, ty, spriteName, fallbackColor) => {
      const px = tx * TILE, py = ty * TILE;
      const img = useForge && window.getSewerForge(spriteName);
      if (img) {
        ctx.drawImage(img, px + Math.round((TILE - img.naturalWidth) / 2), py + Math.round((TILE - img.naturalHeight) / 2));
      } else {
        ctx.fillStyle = fallbackColor;
        ctx.fillRect(px + 4, py + 4, 24, 24);
      }
    };
    for (const ex of map.exits) {
      drawGateway(ex.x, ex.y, 'exit_sewer_holo', '#f2bd48');
    }

    // 9. Depth-sorted Hero Attractions & Park Props
    const sortedProps = [...map.props].sort((a, b) => a.ty - b.ty);
    for (const p of sortedProps) {
      const cx = Math.round(p.tx * TILE);
      const img = useForge && window.getSewerForge(p.name);
      if (p.anchor === 'center') {
        const cy = Math.round(p.ty * TILE);
        if (img) ctx.drawImage(img, Math.round(cx - img.naturalWidth / 2), Math.round(cy - img.naturalHeight / 2));
        else drawCodeFallbackProp(ctx, p.name, cx, cy + 12);
      } else {
        const by = Math.round(p.ty * TILE);
        const rw = img ? img.naturalWidth : 28;
        if (!p.passUnder) drawGroundedShadow(ctx, cx, by, rw);
        if (img) ctx.drawImage(img, Math.round(cx - img.naturalWidth / 2), Math.round(by - img.naturalHeight));
        else drawCodeFallbackProp(ctx, p.name, cx, by);
      }
    }

    // 10. PixelCore 2D Computed Midnight Amusement-Park Lighting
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
        points.push({ x: (ex.x + 0.5) * TILE, y: (ex.y + 0.5) * TILE, rx: 84, ry: 70, color: [255, 208, 112], intensity: 0.94, soft: true });
      }

      const seen = new Set();
      for (const l of map.lights) {
        const lk = `${l.kind}:${Math.round(l.x)},${Math.round(l.y)}`;
        if (seen.has(lk)) continue;
        seen.add(lk);
        if (l.kind === 'lamp') {
          points.push({ x: l.x, y: l.groundY || (l.y + 38), rx: 122, ry: 98, color: [255, 214, 130], intensity: 0.90, soft: true });
        } else if (l.kind === 'fountain') {
          points.push({ x: l.x, y: l.y, rx: 118, ry: 94, color: [82, 238, 255], intensity: 0.84, soft: true });
        } else if (l.kind === 'kiosk') {
          points.push({ x: l.x, y: l.y + 12, rx: 120, ry: 92, color: [255, 204, 116], intensity: 0.88, soft: true });
        } else if (l.kind === 'cyan') {
          points.push({ x: l.x, y: l.y + 6, rx: 76, ry: 64, color: [96, 234, 255], intensity: 0.72, soft: true });
        } else if (l.kind === 'prize') {
          points.push({ x: l.x, y: l.y, rx: 62, ry: 52, color: [255, 220, 128], intensity: 0.68, soft: true });
        } else if (l.kind === 'sign') {
          points.push({ x: l.x, y: l.y + 16, rx: 78, ry: 60, color: [88, 226, 255], intensity: 0.72, soft: true });
        } else if (l.kind === 'gantry') {
          spots.push({
            sx: l.x - 24, sy: l.y - 2, tx: l.x - 14, ty: l.y + 84,
            rNear: 12, rFar: 44, color: [96, 236, 255], intensity: 0.78,
            coreWidth: 0.36, coreIntensity: 0.36, coreColor: [230, 252, 255],
          });
          spots.push({
            sx: l.x + 24, sy: l.y - 2, tx: l.x + 14, ty: l.y + 84,
            rNear: 12, rFar: 44, color: [210, 136, 255], intensity: 0.72,
            coreWidth: 0.36, coreIntensity: 0.32, coreColor: [248, 226, 255],
          });
        }
      }

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (grid[y][x] === T_GLASS && ((x + y) % 4 === 0)) {
            points.push({
              x: (x + 0.5) * TILE, y: (y + 0.5) * TILE,
              rx: 64, ry: 54,
              color: ((x + y) & 1) ? [104, 234, 255] : [202, 130, 254],
              intensity: 0.36, soft: true,
            });
          }
        }
      }

      HoloPixelLight.applyComputedLightMap(ctx, {
        bounds: { x: 0, y: 0, w: c.width, h: c.height },
        ambient: [0.54, 0.58, 0.72],
        tileMask,
        tileCols: w,
        tileRows: h,
        tileSize: TILE,
        wallLightGain: 0.58,
        bayerSteps: 5,
        landBloom: 0.16,
        maxAdd: 0.96,
        points,
        spots,
      });

      for (const l of map.lights) {
        if (l.kind === 'lamp') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 20, 15, ['rgba(255,244,196,0.40)', 'rgba(255,198,96,0.16)'], { blend: 'lighter' });
        } else if (l.kind === 'fountain') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 28, 22, ['rgba(128,248,255,0.26)', 'rgba(56,196,238,0.11)'], { blend: 'lighter' });
        } else if (l.kind === 'sign') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 20, 14, ['rgba(104,238,255,0.28)', 'rgba(72,186,240,0.11)'], { blend: 'lighter' });
        }
      }
      for (const ex of map.exits) {
        HoloPixelLight.drawGlow(ctx, (ex.x + 0.5) * TILE, (ex.y + 0.5) * TILE, 22, 18, ['rgba(255,232,148,0.28)', 'rgba(240,176,72,0.10)'], { blend: 'lighter' });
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

  let currentVariant = params.get('variant') || 'circuit';
  if (!['circuit', 'maze', 'coaster'].includes(currentVariant)) currentVariant = 'circuit';
  let currentSeed = params.get('seed') || seedInput.value || 'park-sewer-01';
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
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(renderedFull, 0, 0);
    } else {
      const scale = 2;
      const viewW = 18 * TILE;
      const viewH = 12 * TILE;
      let focus = detailCenter;
      if (viewMode === 'arrive') focus = { x: currentMap.arrival.x + 0.5, y: currentMap.arrival.y };
      else if (viewMode === 'hero') focus = currentMap.focusHero;
      else if (viewMode === 'prize') focus = currentMap.focusPrize;
      if (!focus) focus = currentMap.focusHero;

      const sx = Math.max(0, Math.min(renderedFull.width - viewW, Math.round(focus.x * TILE - viewW / 2)));
      const sy = Math.max(0, Math.min(renderedFull.height - viewH, Math.round(focus.y * TILE - viewH / 2)));
      canvas.width = viewW * scale;
      canvas.height = viewH * scale;
      canvas.dataset.zoom = 'detail';
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(renderedFull, sx, sy, viewW, viewH, 0, 0, canvas.width, canvas.height);
    }

    const loadedCount = Object.keys(window.SEWER_FORGE_LOADED_MAP || {}).length;
    const totalCount = (window.SEWER_FORGE_NAMES || []).length;
    const a = currentMap.audit;
    const doorState = doorsForcedOpen === null ? '시드 기본' : (doorsForcedOpen ? '전부 열림' : '전부 닫힘');
    statusEl.textContent =
      `${currentMap.title} · 시드 "${currentMap.seed}" · ` +
      `스프라이트 ${loadedCount}/${totalCount} · BFS 연결 ${a.allReached ? 'OK' : 'FAIL'} (${a.reachableCount}칸, 탈출구 ${currentMap.exits.length}·보상 ${currentMap.prizeTargets.length}) · ` +
      `문: ${doorState} · 보기: ${viewMode === 'overview' ? '전체 1×' : '확대 2×'}`;

    window.PORTAL_SEWER_STATE = {
      ready: true,
      variant: currentVariant,
      seed: currentSeed,
      width: currentMap.w,
      height: currentMap.h,
      loadedCount,
      totalCount,
      bfsAllReached: a.allReached,
      reachableCount: a.reachableCount,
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
    currentSeed = seedInput.value.trim() || 'park-sewer-01';
    rebuild();
  });

  document.getElementById('random').addEventListener('click', () => {
    currentSeed = `park-${Math.random().toString(36).slice(2, 8)}`;
    seedInput.value = currentSeed;
    rebuild();
  });

  document.getElementById('overview').addEventListener('click', () => { viewMode = 'overview'; paintView(); });
  document.getElementById('arrive').addEventListener('click', () => { viewMode = 'arrive'; paintView(); });
  document.getElementById('focus-hero').addEventListener('click', () => { viewMode = 'hero'; paintView(); });
  document.getElementById('focus-prize').addEventListener('click', () => { viewMode = 'prize'; paintView(); });
  document.getElementById('toggle-doors').addEventListener('click', () => {
    doorsForcedOpen = doorsForcedOpen === null ? true : !doorsForcedOpen;
    renderedFull = renderMapToCanvas(currentMap, doorsForcedOpen);
    paintView();
  });

  canvas.addEventListener('click', e => {
    if (viewMode !== 'overview') {
      viewMode = 'overview';
      paintView();
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width;
    const ry = (e.clientY - rect.top) / rect.height;
    detailCenter = { x: rx * currentMap.w, y: ry * currentMap.h };
    viewMode = 'detail';
    paintView();
  });

  window.verifySewerBatch = function (seeds) {
    const variants = ['circuit', 'maze', 'coaster'];
    let passed = 0, total = 0;
    const failures = [];
    for (const v of variants) {
      for (const s of seeds) {
        total++;
        const m = buildMap(v, s);
        if (m.audit.allReached) passed++;
        else failures.push({ variant: v, seed: s, missed: m.audit.missed });
      }
    }
    return { passed, total, failures };
  };

  (window.loadSewerForgeSprites ? window.loadSewerForgeSprites() : Promise.resolve()).then(() => {
    rebuild();
  });
})();
