(() => {
  'use strict';

  const TILE = 32;
  const WALL_H = 26;
  const WALL_TOP = TILE - WALL_H; // 6px unified Hololive SUPER EXPO white-cyan-gold cornice coping

  // Tile constants
  const T_VOID = 0;
  const T_WALL = 1;
  const T_GLASS = 2;    // EXPO boutique showcase glass (blocks movement, passes LOS)
  const T_HALL = 3;     // Polished midnight-sapphire & steel-azure EXPO plaza marble
  const T_BOOTH = 4;    // Brushed slate-champagne boutique alcove parquet
  const T_CARPET = 5;   // Signature Hololive cerulean-royal VIP runner carpet with champagne-gold trim
  const T_HALO = 6;     // DCSS bazaar.des yellow/gold floor_halo around active merchant booths!
  const T_WATER_D = 7;  // HoloWater lagoon deep ornamental basin
  const T_WATER_S = 8;  // HoloWater lagoon shallow fountain rim
  const T_DOOR_C = 9;
  const T_DOOR_O = 10;

  function isSolid(t) {
    return t === T_VOID || t === T_WALL || t === T_GLASS;
  }
  function isDoor(t) {
    return t === T_DOOR_C || t === T_DOOR_O;
  }
  function isWalkable(t) {
    return t === T_HALL || t === T_BOOTH || t === T_CARPET || t === T_HALO || t === T_DOOR_C || t === T_DOOR_O;
  }

  function hashStr(s) {
    let h = 2166136261 >>> 0;
    const str = String(s || 'holo-expo-01');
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

  function shuffleWith(rng, list) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // =========================================================================
  // 16-bit Hololive SUPER EXPO Pop-Up Floor Caches
  // =========================================================================
  const floorCache = {};

  function buildFloorSets() {
    if (floorCache.ready) return floorCache;
    floorCache.marbleDark = [];
    floorCache.marbleLight = [];
    floorCache.booth32 = [];
    floorCache.carpet32 = [];
    floorCache.halo32 = [];

    // Polished cool EXPO terrazzo marble (mid-navy & steel-azure so white/cyan/gold booths POP!)
    const darkBases = [
      ['#243552', '#2d4163', '#1c2a42', '#3d5680'],
      ['#22334f', '#2b3e5f', '#1a2840', '#3a537c'],
      ['#263755', '#2f4467', '#1e2c45', '#405a85'],
      ['#233450', '#2c4061', '#1b2941', '#3b547e'],
    ];
    const lightBases = [
      ['#334a6e', '#3e5882', '#293c5a', '#5373a3'],
      ['#31486b', '#3c557e', '#273a57', '#506f9e'],
      ['#354d72', '#405b86', '#2b3e5d', '#5676a8'],
      ['#32496d', '#3d5680', '#283b58', '#5271a0'],
    ];
    const makeMarble = (bases, salt, outArr) => {
      for (let v = 0; v < 8; v++) {
        const c = document.createElement('canvas');
        c.width = TILE; c.height = TILE;
        const g = c.getContext('2d');
        const pal = bases[v % 4];
        g.fillStyle = pal[0];
        g.fillRect(0, 0, TILE, TILE);
        // Subtle terrazzo mineral flecks & specular diagonals
        for (let i = 0; i < 12; i++) {
          const h = hash2(i, v, salt);
          g.fillStyle = (i & 1) ? pal[1] : pal[2];
          g.fillRect(2 + (h % 24), 2 + ((h >>> 6) % 24), 4 + ((h >>> 12) % 6), 2 + ((h >>> 16) % 4));
        }
        g.fillStyle = pal[3];
        g.fillRect(1, 1, TILE - 2, 1);
        g.fillRect(1, 1, 1, TILE - 2);
        // Faint corner EXPO star-dot
        g.fillStyle = '#5f87ba';
        g.fillRect(2, 2, 1, 1);
        g.fillStyle = '#141e30';
        g.fillRect(0, TILE - 1, TILE, 1);
        g.fillRect(TILE - 1, 0, 1, TILE);
        outArr.push(c);
      }
    };
    makeMarble(darkBases, 131, floorCache.marbleDark);
    makeMarble(lightBases, 257, floorCache.marbleLight);

    // Boutique showroom pearl-slate & champagne-inlaid exhibition wood/parquet
    const boothBases = [
      ['#2f3e59', '#394b6b', '#253248', '#4d648c'],
      ['#2d3c56', '#374867', '#233045', '#4a6087'],
      ['#31405c', '#3b4e6f', '#27344b', '#506790'],
      ['#2e3d57', '#384969', '#243146', '#4c628a'],
    ];
    for (let v = 0; v < 8; v++) {
      const c = document.createElement('canvas');
      c.width = TILE; c.height = TILE;
      const g = c.getContext('2d');
      const pal = boothBases[v % 4];
      g.fillStyle = pal[0];
      g.fillRect(0, 0, TILE, TILE);
      for (let px = 0; px < TILE; px += 8) {
        g.fillStyle = ((px / 8 + v) & 1) ? pal[1] : pal[0];
        g.fillRect(px, 0, 7, TILE);
        g.fillStyle = pal[2];
        g.fillRect(px + 7, 0, 1, TILE);
      }
      const jy = 10 + (hash2(v, 5, 521) % 12);
      g.fillStyle = pal[2];
      g.fillRect(0, jy, 16, 1);
      g.fillRect(16, (jy + 14) % 26 + 3, 16, 1);
      g.fillStyle = pal[3];
      g.fillRect(1, 1, TILE - 2, 1);
      g.fillStyle = '#182236';
      g.fillRect(0, TILE - 1, TILE, 1);
      g.fillRect(TILE - 1, 0, 1, TILE);
      floorCache.booth32.push(c);
    }

    // Hololive EXPO cerulean-royal velvet VIP runway carpet
    const carpetBases = [
      ['#1a4f86', '#215f9e', '#143f6d', '#337bc2'],
      ['#184c82', '#1f5c99', '#123c69', '#3076bc'],
      ['#1c528b', '#2363a4', '#164272', '#3680c8'],
      ['#194d84', '#205d9b', '#133d6b', '#3178bf'],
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
      // Subtle diagonal chevron weave glint
      g.fillStyle = pal[3];
      g.fillRect((v * 5) % 24 + 4, 8, 2, 1);
      g.fillRect((v * 7 + 10) % 24 + 4, 22, 2, 1);
      g.fillStyle = '#0f3054';
      g.fillRect(0, TILE - 1, TILE, 1);
      g.fillRect(TILE - 1, 0, 1, TILE);
      floorCache.carpet32.push(c);
    }

    // DCSS Bazaar active shop golden floor_halo tile (warm champagne-gold luminous terrazzo)
    const haloBases = [
      ['#7c6128', '#967632', '#614b1e', '#d6b050'],
      ['#785e26', '#917230', '#5e481c', '#d1aa4b'],
      ['#81652a', '#9c7b35', '#654e20', '#dbb555'],
      ['#7a6027', '#947431', '#604a1d', '#d4ad4d'],
    ];
    for (let v = 0; v < 8; v++) {
      const c = document.createElement('canvas');
      c.width = TILE; c.height = TILE;
      const g = c.getContext('2d');
      const pal = haloBases[v % 4];
      g.fillStyle = pal[0];
      g.fillRect(0, 0, TILE, TILE);
      for (let i = 0; i < 12; i++) {
        const h = hash2(i, v, 991);
        g.fillStyle = (i & 1) ? pal[1] : pal[2];
        g.fillRect(2 + (h % 24), 2 + ((h >>> 6) % 24), 4 + ((h >>> 12) % 5), 2 + ((h >>> 16) % 4));
      }
      // Warm inner gilded filigree highlight
      g.fillStyle = pal[3];
      g.fillRect(2, 2, TILE - 4, 1);
      g.fillRect(2, 2, 1, TILE - 4);
      // Tiny luminous sparkle pips
      g.fillStyle = '#ffec99';
      g.fillRect(6 + (v * 3) % 18, 6 + (v * 7) % 18, 2, 1);
      g.fillRect(10 + (v * 5) % 16, 18 + (v * 3) % 10, 1, 2);
      g.fillStyle = '#473614';
      g.fillRect(0, TILE - 1, TILE, 1);
      g.fillRect(TILE - 1, 0, 1, TILE);
      floorCache.halo32.push(c);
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

  function addShopPad(g, cx, cy, halfW, halfH, isSoldOut) {
    if (!isSoldOut) {
      fillRect(g, cx - halfW, cy - halfH, cx + halfW, cy + halfH, T_HALO);
    }
  }

  const ACTIVE_SHOPS = [
    'baz_shop_weapons',
    'baz_shop_armour',
    'baz_shop_jewellery',
    'baz_shop_books',
    'baz_shop_drinks',
  ];

  // =========================================================================
  // 3 DISTINCT NON-RECTANGULAR HOLOLIVE POP-UP BAZAAR SILHOUETTES (DCSS BAZAAR)
  // =========================================================================

  // --- VARIANT 1: LAKE OCTAGONAL POP-UP PAVILION (47x39 · DCSS bazaar_lake) ---
  function buildLakeVariant(rng) {
    const w = 47, h = 39;
    const g = createGrid(w, h, T_VOID);
    const cx = 23;

    // 1. 2-tile terraced octagonal main exhibition plaza (y=7..27)
    fillRect(g, 13, 7, 33, 8, T_HALL);
    fillRect(g, 9, 9, 37, 10, T_HALL);
    fillRect(g, 3, 11, 43, 22, T_HALL);
    fillRect(g, 9, 23, 37, 24, T_HALL);
    fillRect(g, 13, 25, 33, 27, T_HALL);

    // 2. Protruding North VIP Jewellery Showcase Pavilion (x=17..29, y=2..5)
    fillRect(g, 17, 2, 29, 5, T_BOOTH);
    // 3. Protruding South Arrival & Return Pavilion (x=15..31, y=29..36)
    fillRect(g, 15, 29, 31, 36, T_HALL);
    fillRect(g, 17, 30, 29, 35, T_BOOTH);

    // 4. West & East Enclosed Boutique Wings (inside octagonal mid-belt)
    fillRect(g, 3, 11, 11, 22, T_BOOTH);
    fillRect(g, 35, 11, 43, 22, T_BOOTH);

    // 5. VIP Cerulean-Gold Carpets along cardinal axes
    fillRect(g, 22, 7, 24, 35, T_CARPET);
    fillRect(g, 5, 16, 41, 18, T_CARPET);

    // 6. Central Lagoon Reflecting Lake + 4-Bridged Central Crystal Fountain Island!
    fillRect(g, 17, 12, 29, 22, T_WATER_D);
    fillRect(g, 15, 14, 31, 20, T_WATER_D);
    // Shallow shimmering rim
    fillRect(g, 17, 12, 29, 12, T_WATER_S);
    fillRect(g, 17, 22, 29, 22, T_WATER_S);
    fillRect(g, 15, 14, 15, 20, T_WATER_S);
    fillRect(g, 31, 14, 31, 20, T_WATER_S);
    // 4 Cardinal Bridges
    fillRect(g, 22, 11, 24, 14, T_CARPET);
    fillRect(g, 22, 20, 24, 23, T_CARPET);
    fillRect(g, 14, 16, 19, 18, T_CARPET);
    fillRect(g, 27, 16, 32, 18, T_CARPET);
    // Central Fountain Island (7x5 tiles = 224x160px)
    fillRect(g, 20, 15, 26, 19, T_HALL);
    fillRect(g, 21, 16, 25, 18, T_CARPET);

    // 7. Partition Walls, Showcase Glass & 4 Sealed Boutique Double Doors (2 Horiz + 2 Vert!)
    // North VIP Showcase Partition at y=6
    for (let x = 16; x <= 30; x++) g[6][x] = T_WALL;
    for (let x = 19; x <= 27; x++) g[6][x] = T_GLASS;
    g[6][cx] = T_DOOR_C;

    // South Reception Partition at y=28
    for (let x = 14; x <= 32; x++) g[28][x] = T_WALL;
    for (let x = 18; x <= 28; x++) g[28][x] = T_GLASS;
    g[28][cx] = rng() < 0.35 ? T_DOOR_O : T_DOOR_C;

    // West Wing Vertical Partition at x=12
    for (let y = 10; y <= 23; y++) g[y][12] = T_WALL;
    for (let y = 13; y <= 21; y++) g[y][12] = T_GLASS;
    g[17][12] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C;

    // East Wing Vertical Partition at x=34
    for (let y = 10; y <= 23; y++) g[y][34] = T_WALL;
    for (let y = 13; y <= 21; y++) g[y][34] = T_GLASS;
    g[17][34] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C;

    enclosePerimeter(g);

    const arrival = { x: cx, y: 34 };
    const exits = [
      { x: 28, y: 34, kind: 'return', label: '남측 안내 파빌리온 귀환 아치 (>)' },
    ];

    const props = [];
    const wallProps = [];
    const lights = [];
    const shopTargets = [];

    // Hero Centerpiece: Hololive ▶ Crystal Plaza Fountain on Lagoon Island
    props.push({ name: 'baz_expo_fountain', tx: cx + 0.5, ty: 18.0, anchor: 'grounded' });
    lights.push({ kind: 'fountain', x: (cx + 0.5) * TILE, y: 17.2 * TILE });

    // North VIP Pavilion: Jewellery Flagship Shop + Twin Expo Banner Flags
    addShopPad(g, cx, 4, 2, 1, false);
    props.push({ name: 'baz_shop_jewellery', tx: cx + 0.5, ty: 5.1, anchor: 'grounded' });
    lights.push({ kind: 'shop', x: (cx + 0.5) * TILE, y: 4.5 * TILE });
    shopTargets.push({ x: cx, y: 5 });
    props.push({ name: 'baz_banner_flag', tx: 18.6, ty: 4.8, anchor: 'grounded' });
    props.push({ name: 'baz_banner_flag', tx: 28.4, ty: 4.8, anchor: 'grounded' });

    // West Boutique Wing: Weapons Shop (North) + Armour/Apparel Shop (South)
    addShopPad(g, 7, 13, 2, 1, false);
    props.push({ name: 'baz_shop_weapons', tx: 7.5, ty: 14.1, anchor: 'grounded' });
    lights.push({ kind: 'shop', x: 7.5 * TILE, y: 13.5 * TILE });
    shopTargets.push({ x: 7, y: 15 });

    addShopPad(g, 7, 20, 2, 1, false);
    props.push({ name: 'baz_shop_armour', tx: 7.5, ty: 21.1, anchor: 'grounded' });
    lights.push({ kind: 'shop', x: 7.5 * TILE, y: 20.5 * TILE });
    shopTargets.push({ x: 7, y: 19 });
    props.push({ name: 'baz_goods_wagon', tx: 4.4, ty: 17.6, anchor: 'grounded' });

    // East Boutique Wing: Books/Doujinshi Shop (North) + Drinks/Collab Cafe (South)
    addShopPad(g, 39, 13, 2, 1, false);
    props.push({ name: 'baz_shop_books', tx: 39.5, ty: 14.1, anchor: 'grounded' });
    lights.push({ kind: 'shop', x: 39.5 * TILE, y: 13.5 * TILE });
    shopTargets.push({ x: 39, y: 15 });

    addShopPad(g, 39, 20, 2, 1, false);
    props.push({ name: 'baz_shop_drinks', tx: 39.5, ty: 21.1, anchor: 'grounded' });
    lights.push({ kind: 'shop', x: 39.5 * TILE, y: 20.5 * TILE });
    shopTargets.push({ x: 39, y: 19 });
    props.push({ name: 'baz_goods_wagon', tx: 42.6, ty: 17.6, anchor: 'grounded' });

    // North Promenade: Official Mascot Plush Booth (West) + Gacha Bank & Prize Wheel (East)
    addShopPad(g, 17, 10, 2, 1, false);
    props.push({ name: 'baz_plush_booth', tx: 17.5, ty: 10.7, anchor: 'grounded' });
    lights.push({ kind: 'plush', x: 17.5 * TILE, y: 10.0 * TILE });
    shopTargets.push({ x: 17, y: 11 });

    props.push({ name: 'baz_gacha_bank', tx: 27.6, ty: 10.8, anchor: 'grounded' });
    lights.push({ kind: 'plush', x: 27.6 * TILE, y: 10.0 * TILE });
    props.push({ name: 'baz_prize_wheel', tx: 31.2, ty: 10.8, anchor: 'grounded' });

    // South Promenade: Plaza Bench & Mascot Standee + Optional Soldout Shutter
    const showSoldout = rng() < 0.55;
    props.push({ name: 'baz_plaza_bench', tx: 17.5, ty: 26.2, anchor: 'grounded' });
    if (showSoldout) {
      props.push({ name: 'baz_shop_soldout', tx: 29.5, ty: 26.2, anchor: 'grounded' });
      lights.push({ kind: 'soldout', x: 29.5 * TILE, y: 25.5 * TILE });
    } else {
      props.push({ name: 'baz_plaza_bench', tx: 29.5, ty: 26.2, anchor: 'grounded' });
    }

    // South Reception & Return Pavilion: Info Counter, Velvet Queue, Mascot Standee, Banner Flags
    props.push({ name: 'baz_info_counter', tx: 18.6, ty: 33.4, anchor: 'grounded' });
    lights.push({ kind: 'plush', x: 18.6 * TILE, y: 32.8 * TILE });
    props.push({ name: 'baz_velvet_queue', tx: 18.6, ty: 35.3, anchor: 'grounded' });
    props.push({ name: 'baz_mascot_standee', tx: 28.4, ty: 32.2, anchor: 'grounded' });
    lights.push({ kind: 'plush', x: 28.4 * TILE, y: 31.4 * TILE });
    props.push({ name: 'baz_banner_flag', tx: 21.0, ty: 31.2, anchor: 'grounded' });
    props.push({ name: 'baz_banner_flag', tx: 26.0, ty: 31.2, anchor: 'grounded' });

    // Double-Globe Golden EXPO Streetlamps
    const lamps = [
      [14.0, 12.2], [33.0, 12.2],
      [14.0, 23.0], [33.0, 23.0],
      [21.0, 25.6], [26.0, 25.6],
      [16.2, 31.2], [30.8, 31.2],
    ];
    for (const [lx, ly] of lamps) {
      props.push({ name: 'baz_expo_lamp', tx: lx, ty: ly, anchor: 'grounded' });
      lights.push({ kind: 'lamp', x: lx * TILE, y: (ly - 1.25) * TILE, groundY: ly * TILE });
    }

    // Wall-mounted Signs, Official Mascot Posters (2-tile spans!) & Gold Sconces
    wallProps.push({ name: 'baz_wall_expo_sign', tx: cx, ty: 1 });
    wallProps.push({ name: 'baz_wall_poster', tx: 19.5, ty: 1 });
    wallProps.push({ name: 'baz_wall_poster', tx: 26.5, ty: 1 });
    wallProps.push({ name: 'baz_wall_sconce', tx: 17, ty: 6 });
    wallProps.push({ name: 'baz_wall_sconce', tx: 29, ty: 6 });
    wallProps.push({ name: 'baz_wall_expo_sign', tx: 7, ty: 10 });
    wallProps.push({ name: 'baz_wall_expo_sign', tx: 39, ty: 10 });
    wallProps.push({ name: 'baz_wall_sconce', tx: 5, ty: 10 });
    wallProps.push({ name: 'baz_wall_sconce', tx: 9, ty: 10 });
    wallProps.push({ name: 'baz_wall_sconce', tx: 37, ty: 10 });
    wallProps.push({ name: 'baz_wall_sconce', tx: 41, ty: 10 });
    wallProps.push({ name: 'baz_wall_sconce', tx: 16, ty: 28 });
    wallProps.push({ name: 'baz_wall_sconce', tx: 30, ty: 28 });

    return {
      variant: 'lake',
      title: '1. 호수 광장 팝업 파빌리온 (47×39 · DCSS bazaar_lake 8각 호수 광장)',
      w, h, grid: g, arrival, exits, props, wallProps, lights,
      shopTargets,
      shopCount: 6,
      soldoutCount: showSoldout ? 1 : 0,
      focusHero: { x: cx + 0.5, y: 17.5 },
      focusExhibit: { x: cx + 0.5, y: 28.0 },
    };
  }

  // --- VARIANT 2: ARCADE STREET 6-BOUTIQUE EXPO (57x29 · DCSS bazaar_long_row) ---
  function buildArcadeVariant(rng) {
    const w = 57, h = 29;
    const g = createGrid(w, h, T_VOID);
    const cy = 14;

    // 1. Central Grand EXPO Boulevard (x=10..46, y=12..16)
    fillRect(g, 10, 12, 46, 16, T_HALL);
    fillRect(g, 10, 13, 46, 15, T_CARPET);

    // 2. West Terraced Reception & Lagoon Lounge (x=2..8, y=7..21)
    fillRect(g, 4, 7, 8, 21, T_HALL);
    fillRect(g, 2, 9, 8, 19, T_HALL);
    fillRect(g, 3, 13, 8, 15, T_CARPET);
    // Decorative Lagoon Reflecting Pools (North & South edges of West Lounge)
    fillRect(g, 4, 7, 7, 8, T_WATER_D);
    fillRect(g, 4, 8, 7, 8, T_WATER_S);
    fillRect(g, 4, 20, 7, 21, T_WATER_D);
    fillRect(g, 4, 20, 7, 20, T_WATER_S);

    // 3. East Terraced Fountain & Return Lounge (x=48..54, y=7..21)
    fillRect(g, 48, 7, 52, 21, T_HALL);
    fillRect(g, 48, 9, 54, 19, T_HALL);
    fillRect(g, 48, 13, 53, 15, T_CARPET);
    fillRect(g, 49, 7, 52, 8, T_WATER_D);
    fillRect(g, 49, 8, 52, 8, T_WATER_S);
    fillRect(g, 49, 20, 52, 21, T_WATER_D);
    fillRect(g, 49, 20, 52, 20, T_WATER_S);

    // 4. Six Protruding Boutique Alcoves (3 North + 3 South) separated by DEEP T_VOID notches!
    const bayCols = [
      { x0: 11, x1: 19, cx: 15 },
      { x0: 24, x1: 32, cx: 28 },
      { x0: 37, x1: 45, cx: 41 },
    ];
    for (const b of bayCols) {
      fillRect(g, b.x0, 3, b.x1, 10, T_BOOTH);
      fillRect(g, b.x0, 18, b.x1, 25, T_BOOTH);
    }

    // 5. Partition Walls, Glass Showcases & 8 Sealed Boutique Doors (6 Horiz + 2 Vert!)
    for (let y = 11; y <= 17; y++) { g[y][9] = T_WALL; g[y][47] = T_WALL; }
    for (let y = 12; y <= 16; y++) { g[y][9] = T_GLASS; g[y][47] = T_GLASS; }
    g[cy][9] = T_DOOR_C;
    g[cy][47] = rng() < 0.45 ? T_DOOR_O : T_DOOR_C;

    for (const b of bayCols) {
      for (let x = b.x0 - 1; x <= b.x1 + 1; x++) {
        g[11][x] = T_WALL;
        g[17][x] = T_WALL;
      }
      for (let x = b.x0 + 1; x <= b.x1 - 1; x++) {
        g[11][x] = T_GLASS;
        g[17][x] = T_GLASS;
      }
      g[11][b.cx] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;
      g[17][b.cx] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;
    }

    enclosePerimeter(g);

    const arrival = { x: 4, y: cy };
    const exits = [
      { x: 52, y: 17, kind: 'return', label: '동측 분수 라운지 귀환 아치 (>)' },
    ];

    const props = [];
    const wallProps = [];
    const lights = [];
    const shopTargets = [];

    // 6 Alcoves host ALL 5 DCSS Active Shops + 1 Sold-Out Shutter (deterministically shuffled per seed!)
    const lineup = shuffleWith(rng, [...ACTIVE_SHOPS, 'baz_shop_soldout']);
    const slots = [
      { cx: 15, side: 'N', x0: 11, x1: 19 },
      { cx: 28, side: 'N', x0: 24, x1: 32 },
      { cx: 41, side: 'N', x0: 37, x1: 45 },
      { cx: 15, side: 'S', x0: 11, x1: 19 },
      { cx: 28, side: 'S', x0: 24, x1: 32 },
      { cx: 41, side: 'S', x0: 37, x1: 45 },
    ];
    let activeCnt = 0, soldCnt = 0;
    slots.forEach((slot, i) => {
      const sname = lineup[i];
      const isSold = sname === 'baz_shop_soldout';
      if (isSold) soldCnt++; else activeCnt++;
      const sy = slot.side === 'N' ? 6.6 : 22.8;
      const haloY = slot.side === 'N' ? 6 : 22;
      addShopPad(g, slot.cx, haloY, 2, 1, isSold);
      props.push({ name: sname, tx: slot.cx + 0.5, ty: sy, anchor: 'grounded' });
      lights.push({ kind: isSold ? 'soldout' : 'shop', x: (slot.cx + 0.5) * TILE, y: (sy - 0.6) * TILE });
      shopTargets.push({ x: slot.cx, y: slot.side === 'N' ? 9 : 20 });

      // Side accents inside each boutique bay
      if (isSold) {
        props.push({ name: 'baz_velvet_queue', tx: slot.cx + 0.5, ty: slot.side === 'N' ? 8.6 : 24.4, anchor: 'grounded' });
      } else {
        const flankY = slot.side === 'N' ? 8.4 : 23.6;
        props.push({ name: 'baz_banner_flag', tx: slot.x0 + 1.2, ty: flankY, anchor: 'grounded' });
        props.push({ name: (i & 1) ? 'baz_goods_wagon' : 'baz_prize_wheel', tx: slot.x1 - 0.2, ty: flankY, anchor: 'grounded' });
      }

      if (slot.side === 'N') {
        wallProps.push({ name: (i === 1) ? 'baz_wall_expo_sign' : 'baz_wall_poster', tx: (i === 1) ? slot.cx : slot.cx - 0.5, ty: 2 });
        wallProps.push({ name: 'baz_wall_sconce', tx: slot.x0 + 1, ty: 2 });
        wallProps.push({ name: 'baz_wall_sconce', tx: slot.x1 - 1, ty: 2 });
      }
    });

    // Boulevard Pop-Up Center Islands (between bay doors at x=21.5 and x=34.5 — wide clear aisle!)
    addShopPad(g, 21, 14, 1, 1, false);
    props.push({ name: 'baz_plush_booth', tx: 21.5, ty: 15.0, anchor: 'grounded' });
    lights.push({ kind: 'plush', x: 21.5 * TILE, y: 14.2 * TILE });

    props.push({ name: 'baz_gacha_bank', tx: 34.5, ty: 15.0, anchor: 'grounded' });
    lights.push({ kind: 'plush', x: 34.5 * TILE, y: 14.2 * TILE });

    // West Reception Lounge: Info Counter, Velvet Queue, Mascot Standee, Plaza Bench (zero overlap!)
    props.push({ name: 'baz_mascot_standee', tx: 3.6, ty: 11.6, anchor: 'grounded' });
    lights.push({ kind: 'plush', x: 3.6 * TILE, y: 10.8 * TILE });
    props.push({ name: 'baz_info_counter', tx: 6.7, ty: 11.4, anchor: 'grounded' });
    lights.push({ kind: 'plush', x: 6.7 * TILE, y: 10.8 * TILE });
    props.push({ name: 'baz_velvet_queue', tx: 6.7, ty: 12.6, anchor: 'grounded' });
    props.push({ name: 'baz_plaza_bench', tx: 5.4, ty: 18.2, anchor: 'grounded' });

    // East Fountain & Return Lounge: Hero Hololive ▶ Crystal Fountain + Plaza Bench + Exit
    props.push({ name: 'baz_expo_fountain', tx: 51.5, ty: 13.8, anchor: 'grounded' });
    lights.push({ kind: 'fountain', x: 51.5 * TILE, y: 13.0 * TILE });
    props.push({ name: 'baz_banner_flag', tx: 49.0, ty: 11.4, anchor: 'grounded' });
    props.push({ name: 'baz_banner_flag', tx: 53.8, ty: 11.4, anchor: 'grounded' });
    props.push({ name: 'baz_goods_wagon', tx: 49.2, ty: 18.2, anchor: 'grounded' });

    // Streetlamps lining the EXPO Boulevard (clean clearance below y=11 showcase glass!)
    const lamps = [
      [11.4, 13.6], [18.6, 13.6], [24.4, 13.6], [31.6, 13.6], [37.4, 13.6], [44.6, 13.6],
      [11.4, 16.65], [44.6, 16.65],
    ];
    for (const [lx, ly] of lamps) {
      props.push({ name: 'baz_expo_lamp', tx: lx, ty: ly, anchor: 'grounded' });
      lights.push({ kind: 'lamp', x: lx * TILE, y: (ly - 1.25) * TILE, groundY: ly * TILE });
    }

    wallProps.push({ name: 'baz_wall_expo_sign', tx: 21.5, ty: 11 });
    wallProps.push({ name: 'baz_wall_expo_sign', tx: 34.5, ty: 11 });

    return {
      variant: 'arcade',
      title: '2. 아케이드 스트리트 즉매회 (57×29 · DCSS bazaar_long_row 6연 돌출 부스)',
      w, h, grid: g, arrival, exits, props, wallProps, lights,
      shopTargets,
      shopCount: activeCnt,
      soldoutCount: soldCnt,
      focusHero: { x: 24.5, y: 14.0 },
      focusExhibit: { x: 12.5, y: 14.0 },
    };
  }

  // --- VARIANT 3: CLOVER 4-PAVILION PLAZA (43x41 · DCSS bazaar_jpeg_circle + cross) ---
  function buildCloverVariant(rng) {
    const w = 43, h = 41;
    const g = createGrid(w, h, T_VOID);
    const cx = 21, cy = 20;

    // 1. Central 2-tile terraced octagonal Fountain Rotunda (x=13..29, y=12..28)
    fillRect(g, 17, 12, 25, 13, T_HALL);
    fillRect(g, 15, 14, 27, 15, T_HALL);
    fillRect(g, 13, 16, 29, 24, T_HALL);
    fillRect(g, 15, 25, 27, 26, T_HALL);
    fillRect(g, 17, 27, 25, 28, T_HALL);

    // 2. North Clover Pavilion (x=14..28, y=2..10, terraced crown)
    fillRect(g, 16, 2, 26, 3, T_BOOTH);
    fillRect(g, 14, 4, 28, 10, T_BOOTH);

    // 3. South Clover Reception & Return Pavilion (x=14..28, y=30..38, terraced base)
    fillRect(g, 14, 30, 28, 36, T_BOOTH);
    fillRect(g, 16, 37, 26, 38, T_BOOTH);

    // 4. West Clover Pavilion (x=2..11, y=13..27, terraced west prow)
    fillRect(g, 4, 13, 11, 14, T_BOOTH);
    fillRect(g, 2, 15, 11, 25, T_BOOTH);
    fillRect(g, 4, 26, 11, 27, T_BOOTH);

    // 5. East Clover Pavilion (x=31..40, y=13..27, terraced east prow)
    fillRect(g, 31, 13, 38, 14, T_BOOTH);
    fillRect(g, 31, 15, 40, 25, T_BOOTH);
    fillRect(g, 31, 26, 38, 27, T_BOOTH);

    // 6. Cross VIP Carpets linking all 4 Clover Pavilions through central Rotunda
    fillRect(g, 20, 6, 22, 36, T_CARPET);
    fillRect(g, 6, 19, 36, 21, T_CARPET);
    fillRect(g, 18, 17, 24, 23, T_CARPET);

    // 7. Four Symmetrical Crystal Lagoon Corner Reflecting Basins inside the Rotunda
    const ponds = [
      [15, 14, 17, 16],
      [25, 14, 27, 16],
      [15, 24, 17, 26],
      [25, 24, 27, 26],
    ];
    for (const [x0, y0, x1, y1] of ponds) {
      fillRect(g, x0, y0, x1, y1, T_WATER_S);
    }

    // 8. Sealed Showcase Glass Partitions & 4 Cardinal Boutique Doors (2 Horiz + 2 Vert!)
    // North Partition at y=11
    for (let x = 16; x <= 26; x++) g[11][x] = T_WALL;
    for (let x = 18; x <= 24; x++) g[11][x] = T_GLASS;
    g[11][cx] = T_DOOR_C;

    // South Partition at y=29
    for (let x = 16; x <= 26; x++) g[29][x] = T_WALL;
    for (let x = 18; x <= 24; x++) g[29][x] = T_GLASS;
    g[29][cx] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;

    // West Partition at x=12
    for (let y = 15; y <= 25; y++) g[y][12] = T_WALL;
    for (let y = 17; y <= 23; y++) g[y][12] = T_GLASS;
    g[cy][12] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;

    // East Partition at x=30
    for (let y = 15; y <= 25; y++) g[y][30] = T_WALL;
    for (let y = 17; y <= 23; y++) g[y][30] = T_GLASS;
    g[cy][30] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;

    enclosePerimeter(g);

    const arrival = { x: cx, y: 35 };
    const exits = [
      { x: 25, y: 35, kind: 'return', label: '남측 클로버 접수관 귀환 아치 (>)' },
    ];

    const props = [];
    const wallProps = [];
    const lights = [];
    const shopTargets = [];

    // Center Rotunda: Hero Hololive ▶ Crystal Fountain + 4 Plaza Benches / Lamps
    props.push({ name: 'baz_expo_fountain', tx: cx + 0.5, ty: cy + 1.0, anchor: 'grounded' });
    lights.push({ kind: 'fountain', x: (cx + 0.5) * TILE, y: cy * TILE });
    props.push({ name: 'baz_plaza_bench', tx: 16.5, ty: 22.8, anchor: 'grounded' });
    props.push({ name: 'baz_plaza_bench', tx: 26.5, ty: 22.8, anchor: 'grounded' });

    // North Clover Pavilion: VIP Jewellery Flagship + Official Mascot Plush Booth
    addShopPad(g, 17, 6, 2, 1, false);
    props.push({ name: 'baz_shop_jewellery', tx: 17.5, ty: 7.1, anchor: 'grounded' });
    lights.push({ kind: 'shop', x: 17.5 * TILE, y: 6.4 * TILE });
    shopTargets.push({ x: 17, y: 9 });

    addShopPad(g, 25, 6, 2, 1, false);
    props.push({ name: 'baz_plush_booth', tx: 25.5, ty: 7.0, anchor: 'grounded' });
    lights.push({ kind: 'plush', x: 25.5 * TILE, y: 6.4 * TILE });
    shopTargets.push({ x: 25, y: 9 });
    props.push({ name: 'baz_banner_flag', tx: 15.2, ty: 9.6, anchor: 'grounded' });
    props.push({ name: 'baz_banner_flag', tx: 27.8, ty: 9.6, anchor: 'grounded' });

    // West Clover Pavilion: Weapons Shop (North) + Armour Shop (South) + Gacha Bank
    addShopPad(g, 7, 16, 2, 1, false);
    props.push({ name: 'baz_shop_weapons', tx: 7.5, ty: 17.2, anchor: 'grounded' });
    lights.push({ kind: 'shop', x: 7.5 * TILE, y: 16.6 * TILE });
    shopTargets.push({ x: 7, y: 19 });

    addShopPad(g, 7, 24, 2, 1, false);
    props.push({ name: 'baz_shop_armour', tx: 7.5, ty: 25.2, anchor: 'grounded' });
    lights.push({ kind: 'shop', x: 7.5 * TILE, y: 24.6 * TILE });
    shopTargets.push({ x: 7, y: 22 });
    props.push({ name: 'baz_gacha_bank', tx: 3.8, ty: 21.4, anchor: 'grounded' });
    lights.push({ kind: 'plush', x: 3.8 * TILE, y: 20.6 * TILE });

    // East Clover Pavilion: Books Shop (North) + Drinks Bar (South) + Prize Wheel
    addShopPad(g, 35, 16, 2, 1, false);
    props.push({ name: 'baz_shop_books', tx: 35.5, ty: 17.2, anchor: 'grounded' });
    lights.push({ kind: 'shop', x: 35.5 * TILE, y: 16.6 * TILE });
    shopTargets.push({ x: 35, y: 19 });

    addShopPad(g, 35, 24, 2, 1, false);
    props.push({ name: 'baz_shop_drinks', tx: 35.5, ty: 25.2, anchor: 'grounded' });
    lights.push({ kind: 'shop', x: 35.5 * TILE, y: 24.6 * TILE });
    shopTargets.push({ x: 35, y: 22 });
    props.push({ name: 'baz_prize_wheel', tx: 38.8, ty: 21.4, anchor: 'grounded' });

    // South Clover Reception Hub: Info Counter, Velvet Queue, Mascot Standee, Goods Wagon
    props.push({ name: 'baz_info_counter', tx: 17.4, ty: 34.0, anchor: 'grounded' });
    lights.push({ kind: 'plush', x: 17.4 * TILE, y: 33.4 * TILE });
    props.push({ name: 'baz_velvet_queue', tx: 17.4, ty: 35.8, anchor: 'grounded' });
    props.push({ name: 'baz_mascot_standee', tx: 25.6, ty: 33.0, anchor: 'grounded' });
    lights.push({ kind: 'plush', x: 25.6 * TILE, y: 32.2 * TILE });
    props.push({ name: 'baz_goods_wagon', tx: 15.2, ty: 31.8, anchor: 'grounded' });

    const lamps = [
      [19.0, 14.0], [24.0, 14.0],
      [19.0, 27.6], [24.0, 27.6],
      [14.2, 18.6], [28.8, 18.6],
      [19.0, 32.0], [24.0, 32.0],
    ];
    for (const [lx, ly] of lamps) {
      props.push({ name: 'baz_expo_lamp', tx: lx, ty: ly, anchor: 'grounded' });
      lights.push({ kind: 'lamp', x: lx * TILE, y: (ly - 1.25) * TILE, groundY: ly * TILE });
    }

    wallProps.push({ name: 'baz_wall_expo_sign', tx: cx, ty: 1 });
    wallProps.push({ name: 'baz_wall_poster', tx: 17.5, ty: 1 });
    wallProps.push({ name: 'baz_wall_poster', tx: 24.5, ty: 1 });
    wallProps.push({ name: 'baz_wall_sconce', tx: 17, ty: 11 });
    wallProps.push({ name: 'baz_wall_sconce', tx: 25, ty: 11 });
    wallProps.push({ name: 'baz_wall_sconce', tx: 17, ty: 29 });
    wallProps.push({ name: 'baz_wall_sconce', tx: 25, ty: 29 });
    wallProps.push({ name: 'baz_wall_expo_sign', tx: 7, ty: 12 });
    wallProps.push({ name: 'baz_wall_expo_sign', tx: 35, ty: 12 });

    return {
      variant: 'clover',
      title: '3. 클로버 4대 파빌리온 광장 (43×41 · DCSS bazaar_jpeg_circle 십자 파빌리온)',
      w, h, grid: g, arrival, exits, props, wallProps, lights,
      shopTargets,
      shopCount: 6,
      soldoutCount: 0,
      focusHero: { x: cx + 0.5, y: cy + 0.5 },
      focusExhibit: { x: 14.5, y: cy + 0.5 },
    };
  }

  function buildMap(variant, seed) {
    const rng = makeRng(`${variant}::${seed}`);
    let m;
    if (variant === 'arcade') m = buildArcadeVariant(rng);
    else if (variant === 'clover') m = buildCloverVariant(rng);
    else m = buildLakeVariant(rng);

    const targets = [...m.exits, ...m.shopTargets];
    m.audit = auditConnectivity(m.grid, m.arrival, targets);
    m.seed = seed;
    return m;
  }

  // =========================================================================
  // 16-bit Pixel-Art + HoloWater Lagoon + PixelCore 2D EXPO Showcase Renderer
  // =========================================================================
  function drawCodeFallbackProp(ctx, name, cx, bottomY) {
    const isShop = name.startsWith('baz_shop_');
    const bw = isShop ? 64 : 26;
    const bh = isShop ? 46 : 22;
    ctx.fillStyle = name === 'baz_shop_soldout' ? '#3d4c66' : '#2c558c';
    ctx.fillRect(Math.round(cx - bw / 2), Math.round(bottomY - bh), bw, bh);
    ctx.strokeStyle = name === 'baz_shop_soldout' ? '#95a8c4' : '#ffd86b';
    ctx.strokeRect(Math.round(cx - bw / 2) + 0.5, Math.round(bottomY - bh) + 0.5, bw - 1, bh - 1);
  }

  function drawGroundedShadow(ctx, cx, bottomY, rw) {
    const hw = Math.max(8, Math.round(rw * 0.44));
    ctx.fillStyle = 'rgba(8, 14, 28, 0.44)';
    ctx.fillRect(Math.round(cx - hw), Math.round(bottomY - 3), hw * 2, 4);
    ctx.fillStyle = 'rgba(8, 14, 28, 0.20)';
    ctx.fillRect(Math.round(cx - hw - 2), Math.round(bottomY - 1), (hw + 2) * 2, 3);
  }

  function drawDoorTile(ctx, baseCanvas, tx, ty, isOpen, isVert) {
    const px = tx * TILE, py = ty * TILE;
    const key = isOpen ? 'door_bazaar_open' : 'door_bazaar_closed';
    const img = window.getBazaarForge ? window.getBazaarForge(key) : null;
    const vwall = window.getBazaarForge ? window.getBazaarForge(`wall_vert_${(tx + ty) % 3}`) : null;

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
      ctx.fillStyle = isOpen ? '#1c2b47' : '#2a78b8';
      ctx.fillRect(px + 2, py + 1, 28, 30);
      ctx.fillStyle = '#ffd86b';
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
    const useForge = window.BAZAAR_FORGE_ENABLED !== false;

    // 1. Deep EXPO night-sky void
    ctx.fillStyle = '#0c1322';
    ctx.fillRect(0, 0, c.width, c.height);

    // 2. EXPO Marble, Boutique Parquet, VIP Cerulean Carpet, Golden Shop Halo & Lagoon Water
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
            HoloWater.drawTile(ctx, t === T_WATER_D ? 'deep' : 'shallow', x, y, nb, px, py, { theme: 'lagoon' });
          } else {
            ctx.fillStyle = t === T_WATER_D ? '#133a5f' : '#2e90ae';
            ctx.fillRect(px, py, TILE, TILE);
          }
        } else if (t === T_HALL) {
          const arr = ((x + y) & 1) ? floors.marbleLight : floors.marbleDark;
          ctx.drawImage(arr[hash2(x, y, 23) % arr.length], px, py);
        } else if (isDoor(t)) {
          const carpetRun =
            (x > 0 && x + 1 < w && (grid[y][x - 1] === T_CARPET || grid[y][x + 1] === T_CARPET)) ||
            (y > 0 && y + 1 < h && (grid[y - 1][x] === T_CARPET || grid[y + 1][x] === T_CARPET));
          const arr = carpetRun ? floors.carpet32 : floors.booth32;
          ctx.drawImage(arr[hash2(x, y, 31) % arr.length], px, py);
        } else if (t === T_BOOTH) {
          ctx.drawImage(floors.booth32[hash2(x, y, 31) % floors.booth32.length], px, py);
        } else if (t === T_HALO) {
          ctx.drawImage(floors.halo32[hash2(x, y, 89) % floors.halo32.length], px, py);
          // Radiant golden DCSS shop floor_halo border trim
          const gold = '#ffe074';
          const warm = '#f2b844';
          if (y > 0 && grid[y - 1][x] !== T_HALO && !isSolid(grid[y - 1][x])) {
            ctx.fillStyle = gold; ctx.fillRect(px, py, TILE, 1);
            ctx.fillStyle = warm; ctx.fillRect(px, py + 1, TILE, 1);
          }
          if (y + 1 < h && grid[y + 1][x] !== T_HALO && !isSolid(grid[y + 1][x])) {
            ctx.fillStyle = warm; ctx.fillRect(px, py + TILE - 2, TILE, 1);
            ctx.fillStyle = gold; ctx.fillRect(px, py + TILE - 1, TILE, 1);
          }
          if (x > 0 && grid[y][x - 1] !== T_HALO && !isSolid(grid[y][x - 1])) {
            ctx.fillStyle = gold; ctx.fillRect(px, py, 1, TILE);
            ctx.fillStyle = warm; ctx.fillRect(px + 1, py, 1, TILE);
          }
          if (x + 1 < w && grid[y][x + 1] !== T_HALO && !isSolid(grid[y][x + 1])) {
            ctx.fillStyle = warm; ctx.fillRect(px + TILE - 2, py, 1, TILE);
            ctx.fillStyle = gold; ctx.fillRect(px + TILE - 1, py, 1, TILE);
          }
        } else if (t === T_CARPET) {
          ctx.drawImage(floors.carpet32[hash2(x, y, 47) % floors.carpet32.length], px, py);
          // Hololive EXPO pearl-white + champagne-gold VIP carpet trim (continuous through doors!)
          const gold = '#ffd86b';
          const pearl = '#eaf6ff';
          const borderEdge = (nt) => nt !== T_CARPET && !isSolid(nt) && !isDoor(nt);
          if (y > 0 && borderEdge(grid[y - 1][x])) {
            ctx.fillStyle = gold; ctx.fillRect(px, py + 1, TILE, 1);
            ctx.fillStyle = pearl; ctx.fillRect(px, py + 2, TILE, 1);
          }
          if (y + 1 < h && borderEdge(grid[y + 1][x])) {
            ctx.fillStyle = pearl; ctx.fillRect(px, py + TILE - 3, TILE, 1);
            ctx.fillStyle = gold; ctx.fillRect(px, py + TILE - 2, TILE, 1);
          }
          if (x > 0 && borderEdge(grid[y][x - 1])) {
            ctx.fillStyle = gold; ctx.fillRect(px + 1, py, 1, TILE);
            ctx.fillStyle = pearl; ctx.fillRect(px + 2, py, 1, TILE);
          }
          if (x + 1 < w && borderEdge(grid[y][x + 1])) {
            ctx.fillStyle = pearl; ctx.fillRect(px + TILE - 3, py, 1, TILE);
            ctx.fillStyle = gold; ctx.fillRect(px + TILE - 2, py, 1, TILE);
          }
        }
      }
    }

    // 3. Soft Floor AO shadows cast south & east from solid walls
    for (let y = 1; y < h; y++) {
      for (let x = 1; x < w; x++) {
        if (isSolid(grid[y][x])) continue;
        const px = x * TILE, py = y * TILE;
        if (isSolid(grid[y - 1][x])) {
          ctx.fillStyle = 'rgba(8, 14, 28, 0.34)';
          ctx.fillRect(px, py, TILE, 4);
          ctx.fillStyle = 'rgba(8, 14, 28, 0.14)';
          ctx.fillRect(px, py + 4, TILE, 3);
        }
        if (isSolid(grid[y][x - 1])) {
          ctx.fillStyle = 'rgba(8, 14, 28, 0.20)';
          ctx.fillRect(px, py, 4, TILE);
        }
      }
    }

    // 4. Seamless 6.3 EXPO Exhibition Walls & Boutique Showcase Glass (0px flush 26px + unified 6px coping!)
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
          // Exact unified 6px Hololive EXPO White-Cyan-Gold roof coping (0px flush between wall & showcase glass!)
          ctx.fillStyle = '#0c1424';
          ctx.fillRect(px, py, TILE, 1);
          ctx.fillStyle = '#eef7ff';
          ctx.fillRect(px, py + 1, TILE, 1);
          ctx.fillStyle = '#52d8ff';
          ctx.fillRect(px, py + 2, TILE, 2);
          ctx.fillStyle = '#f2c95c';
          ctx.fillRect(px, py + 4, TILE, 1);
          ctx.fillStyle = '#182844';
          ctx.fillRect(px, py + 5, TILE, 1);

          if (t === T_GLASS) {
            const gf = useForge && window.getBazaarForge(`wall_glass_face_${vidx}`);
            if (gf) ctx.drawImage(gf, px, py + WALL_TOP);
            else { ctx.fillStyle = '#29b6f6'; ctx.fillRect(px, py + WALL_TOP, TILE, WALL_H); }
          } else {
            const wf = useForge && window.getBazaarForge(`wall_bazaar_${vidx}`);
            if (wf) ctx.drawImage(wf, px, py + WALL_TOP);
            else { ctx.fillStyle = '#dfe8f5'; ctx.fillRect(px, py + WALL_TOP, TILE, WALL_H); }
          }
        } else {
          if (t === T_GLASS) {
            const gv = useForge && window.getBazaarForge(`wall_glass_vert_${y % 3}`);
            if (gv) {
              if (horizParapet) drawRotatedHorizCap(gv, px, py);
              else ctx.drawImage(gv, px, py);
            } else { ctx.fillStyle = '#29b6f6'; ctx.fillRect(px, py, TILE, TILE); }
          } else {
            const wv = useForge && window.getBazaarForge(`wall_vert_${vidx}`);
            const isThickMass = ((leftWall || rightWall) && (upWall || downWall || southIsVertDoor)) || southIsVertDoor;
            if (wv && !isThickMass) {
              if (horizParapet) drawRotatedHorizCap(wv, px, py);
              else ctx.drawImage(wv, px, py);
            } else {
              // Connected monolithic EXPO steel-truss roof cap (pure 1:1 blits, white-cyan-gold coping ONLY on exposed edges!)
              if (wv) {
                ctx.drawImage(wv, 5, 0, 22, TILE, px, py, 22, TILE);
                ctx.drawImage(wv, 5, 0, 10, TILE, px + 22, py, 10, TILE);
              } else {
                ctx.fillStyle = '#1a2c4a';
                ctx.fillRect(px, py, TILE, TILE);
              }
              const dark = '#0c1424';
              const pearl = '#eef7ff';
              const cyan = '#52d8ff';
              const gold = '#f2c95c';
              if (!upWall) {
                ctx.fillStyle = dark; ctx.fillRect(px, py, TILE, 1);
                ctx.fillStyle = pearl; ctx.fillRect(px, py + 1, TILE, 1);
                ctx.fillStyle = cyan; ctx.fillRect(px, py + 2, TILE, 1);
                ctx.fillStyle = gold; ctx.fillRect(px, py + 3, TILE, 1);
              }
              if (!downWall && !southIsVertDoor) {
                ctx.fillStyle = gold; ctx.fillRect(px, py + TILE - 4, TILE, 1);
                ctx.fillStyle = cyan; ctx.fillRect(px, py + TILE - 3, TILE, 1);
                ctx.fillStyle = pearl; ctx.fillRect(px, py + TILE - 2, TILE, 1);
                ctx.fillStyle = dark; ctx.fillRect(px, py + TILE - 1, TILE, 1);
              }
              if (!leftWall) {
                ctx.fillStyle = dark; ctx.fillRect(px, py, 1, TILE);
                ctx.fillStyle = pearl; ctx.fillRect(px + 1, py, 1, TILE);
                ctx.fillStyle = cyan; ctx.fillRect(px + 2, py, 1, TILE);
                ctx.fillStyle = gold; ctx.fillRect(px + 3, py, 1, TILE);
              }
              if (!rightWall) {
                ctx.fillStyle = gold; ctx.fillRect(px + TILE - 4, py, 1, TILE);
                ctx.fillStyle = cyan; ctx.fillRect(px + TILE - 3, py, 1, TILE);
                ctx.fillStyle = pearl; ctx.fillRect(px + TILE - 2, py, 1, TILE);
                ctx.fillStyle = dark; ctx.fillRect(px + TILE - 1, py, 1, TILE);
              }
            }
          }
        }
      }
    }

    // 5. Wall-mounted Hololive ▶ Neon Signs, Official 2-Tile Mascot Posters & Gold Sconces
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
      const img = useForge && window.getBazaarForge(wp.name);
      if (img) {
        ctx.drawImage(img, Math.round(centerX - img.naturalWidth / 2), py + Math.round((WALL_H - img.naturalHeight) / 2));
      }
      if (wp.name === 'baz_wall_sconce') {
        dynamicLights.push({ kind: 'sconce', x: centerX, y: py + 9 });
      } else if (wp.name === 'baz_wall_expo_sign') {
        dynamicLights.push({ kind: 'sign', x: centerX, y: py + 13 });
      }
    }

    // 6. D-1 Pop-Up Boutique Arched Double Doors (HoloPortalDoorFit 0px silhouette spandrel seal!)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = grid[y][x];
        if (!isDoor(t)) continue;
        const isOpen = doorsForcedOpen !== null ? doorsForcedOpen : (t === T_DOOR_O);
        const isVert = isVertDoorAt(x, y);
        drawDoorTile(ctx, c, x, y, isOpen, isVert);
      }
    }

    // 7. Bazaar Return Arch ONLY (`exit_bazaar_holo` >) — ZERO duplicate entry portal inside!
    for (const ex of map.exits) {
      const px = ex.x * TILE, py = ex.y * TILE;
      const img = useForge && window.getBazaarForge('exit_bazaar_holo');
      if (img) ctx.drawImage(img, px + Math.round((TILE - img.naturalWidth) / 2), py + Math.round((TILE - img.naturalHeight) / 2));
      else { ctx.fillStyle = '#ffd86b'; ctx.fillRect(px + 4, py + 4, 24, 24); }
    }

    // 8. Depth-sorted Hololive SUPER EXPO Shops & Plaza Props
    const sortedProps = [...map.props].sort((a, b) => a.ty - b.ty);
    for (const p of sortedProps) {
      const cx = Math.round(p.tx * TILE);
      const by = Math.round(p.ty * TILE);
      const img = useForge && window.getBazaarForge(p.name);
      drawGroundedShadow(ctx, cx, by, img ? img.naturalWidth : 28);
      if (img) ctx.drawImage(img, Math.round(cx - img.naturalWidth / 2), Math.round(by - img.naturalHeight));
      else drawCodeFallbackProp(ctx, p.name, cx, by);
    }

    // 9. PixelCore 2D Computed EXPO Showcase Spotlights, Golden Shop Halos & Lagoon Shimmer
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
        points.push({ x: (ex.x + 0.5) * TILE, y: (ex.y + 0.5) * TILE, rx: 94, ry: 76, color: [255, 244, 186], intensity: 0.92, soft: true });
      }

      const seen = new Set();
      for (const l of dynamicLights) {
        const lk = `${l.kind}:${Math.round(l.x)},${Math.round(l.y)}`;
        if (seen.has(lk)) continue;
        seen.add(lk);
        if (l.kind === 'fountain') {
          spots.push({
            sx: l.x, sy: l.y - 78, tx: l.x, ty: l.y + 20,
            rNear: 14, rFar: 74, color: [152, 236, 255], intensity: 0.88,
            coreWidth: 0.36, coreIntensity: 0.38, coreColor: [244, 252, 255],
          });
          points.push({ x: l.x, y: l.y + 10, rx: 142, ry: 112, color: [110, 218, 255], intensity: 0.72, soft: true });
        } else if (l.kind === 'shop') {
          spots.push({
            sx: l.x, sy: l.y - 62, tx: l.x, ty: l.y + 24,
            rNear: 12, rFar: 60, color: [255, 224, 134], intensity: 0.80,
            coreWidth: 0.34, coreIntensity: 0.30, coreColor: [255, 250, 228],
          });
          points.push({ x: l.x, y: l.y + 12, rx: 112, ry: 88, color: [255, 212, 110], intensity: 0.72, soft: true });
        } else if (l.kind === 'plush') {
          points.push({ x: l.x, y: l.y + 8, rx: 98, ry: 78, color: [255, 214, 198], intensity: 0.64, soft: true });
        } else if (l.kind === 'soldout') {
          points.push({ x: l.x, y: l.y + 6, rx: 76, ry: 60, color: [120, 152, 196], intensity: 0.30, soft: true });
        } else if (l.kind === 'lamp') {
          points.push({ x: l.x, y: l.groundY || (l.y + 36), rx: 114, ry: 90, color: [255, 226, 152], intensity: 0.76, soft: true });
        } else if (l.kind === 'sconce') {
          points.push({ x: l.x, y: l.y + 16, rx: 84, ry: 68, color: [255, 220, 138], intensity: 0.66, soft: true });
        } else if (l.kind === 'sign') {
          points.push({ x: l.x, y: l.y + 14, rx: 78, ry: 62, color: [110, 222, 255], intensity: 0.60, soft: true });
        }
      }

      HoloPixelLight.applyComputedLightMap(ctx, {
        bounds: { x: 0, y: 0, w: c.width, h: c.height },
        ambient: [0.66, 0.70, 0.82],
        tileMask,
        tileCols: w,
        tileRows: h,
        tileSize: TILE,
        wallLightGain: 0.62,
        bayerSteps: 5,
        landBloom: 0.14,
        maxAdd: 0.88,
        points,
        spots,
      });

      for (const l of dynamicLights) {
        if (l.kind === 'lamp') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 19, 15, ['rgba(255,240,180,0.40)', 'rgba(255,196,92,0.16)'], { blend: 'lighter' });
        } else if (l.kind === 'sconce') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 15, 13, ['rgba(255,234,166,0.36)', 'rgba(255,184,78,0.14)'], { blend: 'lighter' });
        } else if (l.kind === 'sign') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 18, 13, ['rgba(128,236,255,0.34)', 'rgba(64,186,255,0.14)'], { blend: 'lighter' });
        }
      }
      for (const ex of map.exits) {
        HoloPixelLight.drawGlow(ctx, (ex.x + 0.5) * TILE, (ex.y + 0.5) * TILE, 22, 18, ['rgba(255,248,200,0.36)', 'rgba(118,228,255,0.16)'], { blend: 'lighter' });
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

  let currentVariant = params.get('variant') || 'lake';
  if (!['lake', 'arcade', 'clover'].includes(currentVariant)) currentVariant = 'lake';
  let currentSeed = params.get('seed') || seedInput.value || 'holo-expo-01';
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

    const loadedCount = Object.keys(window.BAZAAR_FORGE_LOADED_MAP || {}).length;
    const totalCount = (window.BAZAAR_FORGE_NAMES || []).length;
    const a = currentMap.audit;
    const doorState = doorsForcedOpen === null ? '시드 기본' : (doorsForcedOpen ? '전부 열림' : '전부 닫힘');
    statusEl.textContent =
      `${currentMap.title} · 시드 "${currentMap.seed}" · ` +
      `스프라이트 ${loadedCount}/${totalCount} · 상점 ${currentMap.shopCount}개${currentMap.soldoutCount ? ` (+완판 ${currentMap.soldoutCount})` : ''} · ` +
      `BFS ${a.allReached ? 'OK' : 'FAIL'} (${a.reachableCount}칸 · 문밀착 ${a.unsealedDoors.length === 0 ? 'OK' : 'FAIL'} [${a.doorCount}개]) · ` +
      `부티크문: ${doorState} · 보기: ${viewMode === 'overview' ? '전체 1×' : '확대 2×'}`;

    window.PORTAL_BAZAAR_FULL_CANVAS = renderedFull;
    window.PORTAL_BAZAAR_STATE = {
      ready: true,
      variant: currentVariant,
      seed: currentSeed,
      width: currentMap.w,
      height: currentMap.h,
      loadedCount,
      totalCount,
      shopCount: currentMap.shopCount,
      soldoutCount: currentMap.soldoutCount,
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
    currentSeed = seedInput.value.trim() || 'holo-expo-01';
    rebuild();
  });
  document.getElementById('random').addEventListener('click', () => {
    currentSeed = `expo-${Math.random().toString(36).slice(2, 8)}`;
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

  window.verifyBazaarBatch = function (seeds) {
    const variants = ['lake', 'arcade', 'clover'];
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

  (window.loadBazaarForgeSprites ? window.loadBazaarForgeSprites() : Promise.resolve()).then(() => {
    rebuild();
  });
})();
