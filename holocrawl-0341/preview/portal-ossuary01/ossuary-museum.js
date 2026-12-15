(() => {
  'use strict';

  const TILE = 32;
  const WALL_H = 26;
  const WALL_TOP = TILE - WALL_H; // 6px unified emerald-lacquer roof coping

  // Tile constants
  const T_VOID = 0;
  const T_WALL = 1;
  const T_GLASS = 2;    // Translucent museum display partition (blocks movement, passes LOS!)
  const T_STONE = 3;    // Deep slate-moss museum limestone flagstones (64x32 merged + 32x32)
  const T_ARGYLE = 4;   // Raden's official diamond harlequin argyle gallery marble (dark slate & pearl)
  const T_CARPET = 5;   // Raden's official #1C5E4F deep emerald-jade exhibition carpet w/ vermilion & gold trim
  const T_DOOR_C = 6;
  const T_DOOR_O = 7;

  function isSolid(t) {
    return t === T_VOID || t === T_WALL || t === T_GLASS;
  }
  function isDoor(t) {
    return t === T_DOOR_C || t === T_DOOR_O;
  }
  function isWalkable(t) {
    return t === T_STONE || t === T_ARGYLE || t === T_CARPET || t === T_DOOR_C || t === T_DOOR_O;
  }

  function hashStr(s) {
    let h = 2166136261 >>> 0;
    const str = String(s || 'raden-oss-01');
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
  // 16-bit Raden Personal-Color Museum Floor Caches
  // (#1C5E4F Deep Emerald-Jade / Urushi Slate Stone / Raden Diamond Argyle ◇)
  // =========================================================================
  const floorCache = {};

  function buildFloorSets() {
    if (floorCache.ready) return floorCache;
    floorCache.stone32 = [];
    floorCache.stone64 = [];
    floorCache.argyle32 = [];
    floorCache.carpet32 = [];

    // 16-variant deep slate-jade museum stone flagstones (4 washes x 4 rotations, bevel post-rotation!)
    const stoneBases = [
      ['#242f2c', '#2b3835', '#1d2624', '#374743'],
      ['#222c2a', '#293532', '#1b2422', '#344440'],
      ['#26312e', '#2e3b38', '#1f2826', '#3a4a46'],
      ['#232d2b', '#2a3734', '#1c2523', '#364541'],
    ];
    for (let v = 0; v < 16; v++) {
      const c = document.createElement('canvas');
      c.width = TILE; c.height = TILE;
      const g = c.getContext('2d');
      const pal = stoneBases[v % 4];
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
      g.fillStyle = '#121817';
      g.fillRect(0, TILE - 1, TILE, 1);
      g.fillRect(TILE - 1, 0, 1, TILE);
      floorCache.stone32.push(c);
    }

    for (let v = 0; v < 8; v++) {
      const c = document.createElement('canvas');
      c.width = TILE * 2; c.height = TILE;
      const g = c.getContext('2d');
      const pal = stoneBases[v % 4];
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
      g.fillStyle = '#121817';
      g.fillRect(0, TILE - 1, TILE * 2, 1);
      g.fillRect(TILE * 2 - 1, 0, 1, TILE);
      floorCache.stone64.push(c);
    }

    // Raden signature subtle diamond harlequin argyle marble (inspired directly by Raden's official dress skirt ◇!)
    const argyleBases = [
      ['#202127', '#2b2c35', '#1a1b20', '#383a46'],
      ['#1e1f25', '#292a33', '#18191e', '#363844'],
      ['#222329', '#2d2e37', '#1c1d22', '#3a3c48'],
      ['#1f2026', '#2a2b34', '#191a1f', '#373945'],
    ];
    for (let v = 0; v < 8; v++) {
      const c = document.createElement('canvas');
      c.width = TILE; c.height = TILE;
      const g = c.getContext('2d');
      const pal = argyleBases[v % 4];
      g.fillStyle = pal[0];
      g.fillRect(0, 0, TILE, TILE);
      // Subtle 16x16 pixel-crisp harlequin diamond tile motif (low contrast so sprites pop cleanly!)
      for (let py = 0; py < TILE; py++) {
        for (let px = 0; px < TILE; px++) {
          const lx = (px % 16) - 7.5;
          const ly = (py % 16) - 7.5;
          const d = Math.abs(lx) + Math.abs(ly);
          if (d < 7.2) {
            g.fillStyle = pal[1];
            g.fillRect(px, py, 1, 1);
          }
        }
      }
      for (let i = 0; i < 8; i++) {
        const h = hash2(i, v, 521);
        g.fillStyle = (i & 1) ? pal[2] : pal[3];
        g.fillRect(2 + (h % 24), 2 + ((h >>> 6) % 24), 3, 2);
      }
      g.fillStyle = '#131419';
      g.fillRect(0, TILE - 1, TILE, 1);
      g.fillRect(TILE - 1, 0, 1, TILE);
      floorCache.argyle32.push(c);
    }

    // Raden's official #1C5E4F deep emerald-jade museum exhibition velvet carpet!
    const carpetBases = [
      ['#1b4c40', '#225d4f', '#153d33', '#2e7463'],
      ['#19483d', '#20594b', '#143930', '#2b6f5e'],
      ['#1d5144', '#246253', '#174137', '#317968'],
      ['#1a4a3e', '#215b4d', '#153b31', '#2d7261'],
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
      g.fillStyle = '#0f2c25';
      g.fillRect(0, TILE - 1, TILE, 1);
      g.fillRect(TILE - 1, 0, 1, TILE);
      floorCache.carpet32.push(c);
    }

    floorCache.ready = true;
    return floorCache;
  }

  // =========================================================================
  // Grid, Connectivity & Door-Wall Seal Audit Helpers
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
  // 3 DISTINCT NON-RECTANGULAR SILHOUETTES — RADEN'S NOH-MASK MUSEUM
  // =========================================================================

  // --- VARIANT 1: TRUE 2-TILE STEPPED PYRAMID NOH-MASK SPECIAL EXHIBITION (54x31) ---
  function buildPyramidVariant(rng) {
    const w = 54, h = 31;
    const g = createGrid(w, h, T_VOID);
    const mid = 26;

    // 1. TRUE 2-tile-wide terraced Step Pyramid body (apex y=2..3, flat base y=24..26)
    for (let y = 2; y <= 26; y++) {
      const tier = Math.floor((y - 2) / 2);
      const half = Math.min(23, 3 + tier * 2);
      const x0 = Math.max(2, mid - half);
      const x1 = Math.min(w - 3, mid + half);
      for (let x = x0; x <= x1; x++) {
        g[y][x] = T_STONE;
      }
    }

    // 2. Sculpt inner terraced pyramid wall shell (chunky 2-tile-wide exposed faces + 3-wide overlap!)
    for (let y = 8; y <= 23; y++) {
      if (y === 8) {
        for (let x = mid - 5; x <= mid + 5; x++) g[y][x] = T_WALL;
      } else if (y === 23) {
        for (let x = mid - 17; x <= mid + 17; x++) g[y][x] = T_WALL;
      } else {
        const tier = Math.floor((y - 8) / 2);
        const half = Math.min(15, 3 + tier * 2);
        const x0 = mid - half;
        const x1 = mid + half;
        for (let x = x0 + 1; x <= x1 - 1; x++) g[y][x] = T_ARGYLE;
        for (let dx = 0; dx <= 2; dx++) {
          g[y][x0 - dx] = T_WALL;
          g[y][x1 + dx] = T_WALL;
        }
      }
    }
    // Raden's official #1C5E4F deep emerald-jade exhibition carpet dais (y=13..21)
    fillRect(g, mid - 6, 13, mid + 6, 21, T_CARPET);

    // Viewing museum glass windows + arched double doors piercing the inner pyramid south wall (y=23)
    g[23][mid - 1] = T_GLASS; g[23][mid + 1] = T_GLASS;
    g[23][mid] = T_DOOR_C;
    g[23][mid - 5] = T_GLASS; g[23][mid - 4] = T_GLASS;
    g[23][mid + 4] = T_GLASS; g[23][mid + 5] = T_GLASS;

    // 100% SEALED vertical side doorways at x = mid-13 & mid+13, y = 17!
    // Directly NORTH (y=16) is solid T_WALL AND directly SOUTH (y=18) is solid T_WALL -> ZERO floating doors!
    g[17][mid - 13] = rng() < 0.5 ? T_DOOR_O : T_DOOR_C;
    g[17][mid - 12] = T_ARGYLE;
    g[17][mid - 11] = T_ARGYLE;
    g[17][mid + 13] = rng() < 0.5 ? T_DOOR_O : T_DOOR_C;
    g[17][mid + 12] = T_ARGYLE;
    g[17][mid + 11] = T_ARGYLE;

    // 3. Protruding south-east curator entrance vestibule
    fillRect(g, 37, 26, 46, 29, T_ARGYLE);
    fillRect(g, 39, 26, 44, 28, T_CARPET);
    g[26][40] = T_ARGYLE; g[26][41] = T_ARGYLE; g[26][42] = T_ARGYLE;

    // North apex alcove argyle dais
    fillRect(g, mid - 3, 4, mid + 3, 7, T_ARGYLE);

    enclosePerimeter(g);

    const arrival = { x: 41, y: 28 };
    const exits = [
      { x: 43, y: 28, kind: 'bailout', label: '남동 로비 즉탈출' },
      { x: mid, y: 19, kind: 'reward', label: '대 노멘 제단실 탈출' },
    ];

    const props = [];
    const wallProps = [];
    const floorTraps = [];
    const lights = [];

    // HERO CENTERPIECE: Raden's Mother-of-Pearl Royal Noh-Mask Altar!
    props.push({ name: 'oss_nomen_altar', tx: mid + 0.5, ty: 16.0, anchor: 'grounded' });
    lights.push({ kind: 'royal', x: (mid + 0.5) * TILE, y: 15.3 * TILE });

    // Flanking Official Raden Statues (Normal Curator Pose + Debut Noh-Mask Pose!) + Jade Stanchions
    props.push({ name: 'oss_raden_statue', tx: mid - 4.5, ty: 16.2, anchor: 'grounded' });
    props.push({ name: 'oss_raden_mask_statue', tx: mid + 5.5, ty: 16.2, anchor: 'grounded' });
    lights.push({ kind: 'exhibit', x: (mid - 4.5) * TILE, y: 15.6 * TILE });
    lights.push({ kind: 'exhibit', x: (mid + 5.5) * TILE, y: 15.6 * TILE });
    props.push({ name: 'oss_velvet_stanchion', tx: mid - 2.0, ty: 17.5, anchor: 'grounded' });
    props.push({ name: 'oss_velvet_stanchion', tx: mid + 3.0, ty: 17.5, anchor: 'grounded' });

    // Upper Noh-Mask Gallery: Gold Byobu + Twin Koomote Noh-Mask Vitrines + Inkwell Vitrines + Maitake Displays
    props.push({ name: 'oss_gold_byobu', tx: mid + 0.5, ty: 10.9, anchor: 'grounded' });
    lights.push({ kind: 'exhibit', x: (mid + 0.5) * TILE, y: 10.6 * TILE });
    props.push({ name: 'oss_nomen_vitrine', tx: mid - 4.5, ty: 12.6, anchor: 'grounded' });
    props.push({ name: 'oss_nomen_vitrine', tx: mid + 5.5, ty: 12.6, anchor: 'grounded' });
    lights.push({ kind: 'exhibit', x: (mid - 4.5) * TILE, y: 12.2 * TILE });
    lights.push({ kind: 'exhibit', x: (mid + 5.5) * TILE, y: 12.2 * TILE });

    props.push({ name: 'oss_glass_vitrine', tx: mid - 7.5, ty: 20.6, anchor: 'grounded' });
    props.push({ name: 'oss_glass_vitrine', tx: mid + 8.5, ty: 20.6, anchor: 'grounded' });
    lights.push({ kind: 'exhibit', x: (mid - 7.5) * TILE, y: 20.4 * TILE });
    lights.push({ kind: 'exhibit', x: (mid + 8.5) * TILE, y: 20.4 * TILE });
    props.push({ name: 'oss_maitake_display', tx: mid - 11.2, ty: 21.4, anchor: 'grounded' });
    props.push({ name: 'oss_maitake_display', tx: mid + 12.2, ty: 21.4, anchor: 'grounded' });

    // Outer base gallery: 3-Mask Noh Rack, Rakugo Koza Stage, Jade Bench, Raden Desk, Dendoshi Haniwa Guardians!
    props.push({ name: 'oss_nomen_rack', tx: 10.5, ty: 25.4, anchor: 'grounded' });
    props.push({ name: 'oss_rakugo_koza', tx: 20.0, ty: 25.4, anchor: 'grounded' });
    lights.push({ kind: 'exhibit', x: 10.5 * TILE, y: 25.0 * TILE });
    lights.push({ kind: 'exhibit', x: 20.0 * TILE, y: 25.0 * TILE });
    props.push({ name: 'oss_gallery_bench', tx: 31.5, ty: 25.5, anchor: 'grounded' });
    props.push({ name: 'oss_curator_desk', tx: 38.8, ty: 27.8, anchor: 'grounded' });
    lights.push({ kind: 'exhibit', x: 38.8 * TILE, y: 27.6 * TILE });
    props.push({ name: 'oss_dendoshi_haniwa', tx: 6.5, ty: 25.4, anchor: 'grounded' });
    props.push({ name: 'oss_dendoshi_haniwa', tx: 46.5, ty: 25.4, anchor: 'grounded' });

    // Mother-of-pearl Raden treasure boxes
    const prizeCoords = [
      { x: mid - 2, y: 19 }, { x: mid + 2, y: 19 },
      { x: mid, y: 5 },
      { x: 14, y: 25 },
    ];
    for (const pc of prizeCoords) {
      props.push({ name: 'oss_treasure_reliquary', tx: pc.x + 0.5, ty: pc.y + 0.88, anchor: 'grounded' });
      lights.push({ kind: 'prize', x: (pc.x + 0.5) * TILE, y: (pc.y + 0.5) * TILE });
    }

    // DCSS Ossuary Signature: Museum Security Alarm Floor Plates
    const trapCoords = [
      [mid, 22], [mid - 1, 24], [mid + 1, 24],
      [mid - 10, 17], [mid + 10, 17],
      [mid, 25],
    ];
    for (const [tx, ty] of trapCoords) {
      floorTraps.push({ x: tx, y: ty });
      lights.push({ kind: 'alarm', x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE });
    }

    // Museum standing gallery lamps
    const lamps = [
      [mid - 4.5, 20.6], [mid + 5.5, 20.6],
      [mid - 3.0, 11.4], [mid + 4.0, 11.4],
      [mid - 2.5, 25.4], [mid + 3.5, 25.4],
      [12.5, 15.6], [40.5, 15.6],
      [44.5, 27.8],
    ];
    for (const [lx, ly] of lamps) {
      props.push({ name: 'oss_brazier_lamp', tx: lx, ty: ly, anchor: 'grounded' });
      lights.push({ kind: 'brazier', x: lx * TILE, y: (ly - 0.78) * TILE, groundY: ly * TILE });
    }

    // Wall Noh mask plaques, frames & sconces on flat south-facing walls
    wallProps.push({ name: 'oss_wall_holo_emblem', tx: mid, ty: 8 });
    wallProps.push({ name: 'oss_wall_mask_plaque', tx: mid - 3, ty: 23 });
    wallProps.push({ name: 'oss_wall_mask_plaque', tx: mid + 3, ty: 23 });
    wallProps.push({ name: 'oss_wall_frame_art', tx: mid - 7, ty: 23 });
    wallProps.push({ name: 'oss_wall_frame_art', tx: mid + 7, ty: 23 });
    wallProps.push({ name: 'oss_wall_sconce', tx: mid - 2, ty: 23 });
    wallProps.push({ name: 'oss_wall_sconce', tx: mid + 2, ty: 23 });

    return {
      variant: 'pyramid',
      title: '1. 피라미드 노멘 특별전 (54×31 · DCSS ossuary_due_pyramid 2칸 계단형 삼각 피라미드)',
      w, h, grid: g, arrival, exits, props, wallProps, floorTraps, lights,
      prizeTargets: prizeCoords,
      focusHero: { x: mid + 0.5, y: 15.5 },
      focusExhibit: { x: mid + 0.5, y: 23.0 },
      focusSideDoor: { x: mid - 12.5, y: 17.0 },
    };
  }

  // --- VARIANT 2: FOUR-WING CROSS ROTUNDA NOH-MASK MUSEUM (39x39) ---
  function buildRotundaVariant(rng) {
    const w = 39, h = 39;
    const g = createGrid(w, h, T_VOID);
    const cx = 19, cy = 19;

    // 1. Central Grand Octagonal Rotunda (r=7 -> 12..26)
    fillOctagon(g, cx, cy, 7, T_ARGYLE);
    fillOctagon(g, cx, cy, 4, T_CARPET);

    // 2. Four mathematically symmetric octagonal wing pavilions (each exactly 13 tiles from center!)
    fillOctagon(g, cx, 6, 5, T_ARGYLE);
    fillRect(g, cx - 3, 4, cx + 3, 8, T_CARPET);
    fillOctagon(g, cx, 32, 5, T_ARGYLE);
    fillRect(g, cx - 2, 30, cx + 2, 34, T_CARPET);
    fillOctagon(g, 6, cy, 5, T_STONE);
    fillOctagon(g, 32, cy, 5, T_STONE);

    // Narrow sealed 5-tile neck partitions connecting all 4 wings to the central rotunda
    fillRect(g, cx - 2, 11, cx + 2, 12, T_ARGYLE);
    fillRect(g, cx - 1, 11, cx + 1, 12, T_CARPET);
    g[11][cx - 2] = T_WALL; g[11][cx + 2] = T_WALL;
    g[11][cx - 1] = T_GLASS; g[11][cx + 1] = T_GLASS; g[11][cx] = T_DOOR_C;

    fillRect(g, cx - 2, 26, cx + 2, 27, T_ARGYLE);
    fillRect(g, cx - 1, 26, cx + 1, 27, T_CARPET);
    g[27][cx - 2] = T_WALL; g[27][cx + 2] = T_WALL;
    g[27][cx - 1] = T_GLASS; g[27][cx + 1] = T_GLASS; g[27][cx] = T_DOOR_O;

    fillRect(g, 11, cy - 2, 12, cy + 2, T_STONE);
    g[cy - 2][11] = T_WALL; g[cy + 2][11] = T_WALL;
    g[cy - 1][11] = T_GLASS; g[cy + 1][11] = T_GLASS; g[cy][11] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;

    fillRect(g, 26, cy - 2, 27, cy + 2, T_STONE);
    g[cy - 2][27] = T_WALL; g[cy + 2][27] = T_WALL;
    g[cy - 1][27] = T_GLASS; g[cy + 1][27] = T_GLASS; g[cy][27] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;

    enclosePerimeter(g);

    const arrival = { x: cx - 1, y: 34 };
    const exits = [
      { x: cx, y: 34, kind: 'bailout', label: '남관 로비 즉탈출' },
      { x: cx, y: 8, kind: 'reward', label: '북관 대 노멘실 탈출' },
    ];

    const props = [];
    const wallProps = [];
    const floorTraps = [];
    const lights = [];

    // North Wing: Royal Mother-of-Pearl Noh-Mask Altar + Twin Official Raden Statues + Velvet Ropes
    props.push({ name: 'oss_nomen_altar', tx: cx + 0.5, ty: 5.2, anchor: 'grounded' });
    lights.push({ kind: 'royal', x: (cx + 0.5) * TILE, y: 4.8 * TILE });
    props.push({ name: 'oss_raden_statue', tx: cx - 3.6, ty: 6.0, anchor: 'grounded' });
    props.push({ name: 'oss_raden_mask_statue', tx: cx + 4.6, ty: 6.0, anchor: 'grounded' });
    props.push({ name: 'oss_velvet_stanchion', tx: cx - 1.5, ty: 6.8, anchor: 'grounded' });
    props.push({ name: 'oss_velvet_stanchion', tx: cx + 2.5, ty: 6.8, anchor: 'grounded' });

    // Central Rotunda: Gold Byobu Screen + Glowing White Noh-Mask Vitrine + Emerald Benches
    props.push({ name: 'oss_gold_byobu', tx: cx + 0.5, ty: cy - 1.2, anchor: 'grounded' });
    lights.push({ kind: 'exhibit', x: (cx + 0.5) * TILE, y: (cy - 1.4) * TILE });
    props.push({ name: 'oss_nomen_vitrine', tx: cx + 0.5, ty: cy + 1.9, anchor: 'grounded' });
    lights.push({ kind: 'exhibit', x: (cx + 0.5) * TILE, y: (cy + 1.5) * TILE });
    props.push({ name: 'oss_gallery_bench', tx: cx - 2.5, ty: cy + 0.8, anchor: 'grounded' });
    props.push({ name: 'oss_gallery_bench', tx: cx + 3.5, ty: cy + 0.8, anchor: 'grounded' });

    // West Wing: 3-Mask Noh Display Rack + Maitake & Sake Display + Dendoshi Haniwa + Inkwell Vitrine
    props.push({ name: 'oss_nomen_rack', tx: 6.5, ty: cy - 1.0, anchor: 'grounded' });
    props.push({ name: 'oss_glass_vitrine', tx: 3.5, ty: cy + 1.8, anchor: 'grounded' });
    props.push({ name: 'oss_maitake_display', tx: 6.8, ty: cy + 2.8, anchor: 'grounded' });
    props.push({ name: 'oss_dendoshi_haniwa', tx: 9.2, ty: cy - 2.6, anchor: 'grounded' });

    // East Wing: Raden Rakugo Koza Stage + Noh-Mask Vitrine + Maitake Display + Dendoshi Haniwa
    props.push({ name: 'oss_nomen_vitrine', tx: 32.5, ty: cy - 1.2, anchor: 'grounded' });
    lights.push({ kind: 'exhibit', x: 32.5 * TILE, y: (cy - 1.4) * TILE });
    props.push({ name: 'oss_maitake_display', tx: 35.2, ty: cy + 1.5, anchor: 'grounded' });
    props.push({ name: 'oss_rakugo_koza', tx: 32.0, ty: cy + 2.8, anchor: 'grounded' });
    props.push({ name: 'oss_dendoshi_haniwa', tx: 29.5, ty: cy - 2.6, anchor: 'grounded' });

    // South Lobby: Raden Emerald Curator Desk + Twin Dendoshi Haniwa Guardians
    props.push({ name: 'oss_curator_desk', tx: cx + 0.5, ty: 31.2, anchor: 'grounded' });
    lights.push({ kind: 'exhibit', x: (cx + 0.5) * TILE, y: 31.0 * TILE });
    props.push({ name: 'oss_dendoshi_haniwa', tx: cx - 3.5, ty: 32.5, anchor: 'grounded' });
    props.push({ name: 'oss_dendoshi_haniwa', tx: cx + 4.5, ty: 32.5, anchor: 'grounded' });

    const prizeCoords = [
      { x: cx - 2, y: 8 }, { x: cx + 2, y: 8 },
      { x: 4, y: cy - 2 }, { x: 34, y: cy - 2 },
    ];
    for (const pc of prizeCoords) {
      props.push({ name: 'oss_treasure_reliquary', tx: pc.x + 0.5, ty: pc.y + 0.88, anchor: 'grounded' });
      lights.push({ kind: 'prize', x: (pc.x + 0.5) * TILE, y: (pc.y + 0.5) * TILE });
    }

    const trapCoords = [
      [cx, 13], [cx, 25], [13, cy], [25, cy],
    ];
    for (const [tx, ty] of trapCoords) {
      floorTraps.push({ x: tx, y: ty });
      lights.push({ kind: 'alarm', x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE });
    }

    const lamps = [
      [cx - 3.0, cy - 3.0], [cx + 4.0, cy - 3.0],
      [cx - 3.0, cy + 4.0], [cx + 4.0, cy + 4.0],
      [cx - 2.5, 9.4], [cx + 3.5, 9.4],
      [cx - 2.5, 33.8], [cx + 3.5, 33.8],
      [6.5, cy - 3.0], [32.5, cy - 3.0],
    ];
    for (const [lx, ly] of lamps) {
      props.push({ name: 'oss_brazier_lamp', tx: lx, ty: ly, anchor: 'grounded' });
      lights.push({ kind: 'brazier', x: lx * TILE, y: (ly - 0.78) * TILE, groundY: ly * TILE });
    }

    wallProps.push({ name: 'oss_wall_holo_emblem', tx: cx, ty: 0 });
    wallProps.push({ name: 'oss_wall_mask_plaque', tx: cx - 2, ty: 0 });
    wallProps.push({ name: 'oss_wall_frame_art', tx: cx + 2, ty: 0 });
    wallProps.push({ name: 'oss_wall_mask_plaque', tx: 6, ty: 13 });
    wallProps.push({ name: 'oss_wall_mask_plaque', tx: 32, ty: 13 });
    wallProps.push({ name: 'oss_wall_sconce', tx: cx - 2, ty: 26 });
    wallProps.push({ name: 'oss_wall_sconce', tx: cx + 2, ty: 26 });

    return {
      variant: 'rotunda',
      title: '2. 십자 로툰다 · 4대 가면관 (39×39 · DCSS four_chambers · crypta 대칭 십자 꽃잎형)',
      w, h, grid: g, arrival, exits, props, wallProps, floorTraps, lights,
      prizeTargets: prizeCoords,
      focusHero: { x: cx + 0.5, y: cy + 0.5 },
      focusExhibit: { x: cx + 0.5, y: 6.5 },
    };
  }

  // --- VARIANT 3: HOLLOW-COURTYARD U/C-SHAPED NIGHT NOH-MASK GALLERY (46x32) ---
  function buildCorridorVariant(rng) {
    const w = 46, h = 32;
    const g = createGrid(w, h, T_VOID);

    fillRect(g, 2, 22, 11, 29, T_ARGYLE);
    fillRect(g, 4, 24, 9, 27, T_CARPET);

    fillRect(g, 11, 23, 42, 28, T_STONE);
    for (const nx0 of [16, 28]) {
      fillRect(g, nx0, 28, nx0 + 5, 30, T_ARGYLE);
    }

    fillRect(g, 34, 5, 42, 28, T_STONE);
    fillRect(g, 37, 8, 40, 25, T_ARGYLE);
    fillRect(g, 41, 13, 44, 19, T_ARGYLE);

    fillRect(g, 13, 4, 35, 10, T_STONE);
    fillRect(g, 22, 2, 28, 4, T_ARGYLE);

    fillRect(g, 2, 2, 12, 11, T_ARGYLE);
    fillRect(g, 4, 4, 10, 9, T_CARPET);
    for (let y = 4; y <= 10; y++) g[y][13] = T_WALL;
    g[5][13] = T_GLASS; g[6][13] = T_GLASS; g[8][13] = T_GLASS; g[9][13] = T_GLASS;
    g[7][13] = T_DOOR_C;

    for (let y = 22; y <= 29; y++) g[y][11] = T_WALL;
    g[24][11] = T_GLASS; g[25][11] = T_DOOR_O; g[26][11] = T_GLASS; g[27][11] = T_GLASS;

    for (let x = 34; x <= 42; x++) g[11][x] = T_WALL;
    g[11][36] = T_GLASS; g[11][37] = T_GLASS; g[11][40] = T_GLASS; g[11][41] = T_GLASS;
    g[11][38] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;
    g[11][39] = rng() < 0.4 ? T_DOOR_O : T_DOOR_C;

    enclosePerimeter(g);

    const arrival = { x: 6, y: 26 };
    const exits = [
      { x: 5, y: 26, kind: 'bailout', label: '서남 로비 즉탈출' },
      { x: 7, y: 9, kind: 'reward', label: '북서 대 노멘실 탈출' },
    ];

    const props = [];
    const wallProps = [];
    const floorTraps = [];
    const lights = [];

    // NW Royal Noh-Mask Treasury: Mother-of-Pearl Altar + Twin Official Raden Statues + Velvet Ropes
    props.push({ name: 'oss_nomen_altar', tx: 7.5, ty: 5.8, anchor: 'grounded' });
    lights.push({ kind: 'royal', x: 7.5 * TILE, y: 5.4 * TILE });
    props.push({ name: 'oss_raden_statue', tx: 3.6, ty: 6.0, anchor: 'grounded' });
    props.push({ name: 'oss_raden_mask_statue', tx: 11.4, ty: 6.0, anchor: 'grounded' });
    props.push({ name: 'oss_velvet_stanchion', tx: 5.8, ty: 7.3, anchor: 'grounded' });
    props.push({ name: 'oss_velvet_stanchion', tx: 9.2, ty: 7.3, anchor: 'grounded' });

    // North Gallery: Gold Byobu + Noh-Mask Vitrine + Maitake Display
    props.push({ name: 'oss_gold_byobu', tx: 25.5, ty: 4.5, anchor: 'grounded' });
    lights.push({ kind: 'exhibit', x: 25.5 * TILE, y: 4.3 * TILE });
    props.push({ name: 'oss_nomen_vitrine', tx: 18.0, ty: 6.4, anchor: 'grounded' });
    lights.push({ kind: 'exhibit', x: 18.0 * TILE, y: 6.2 * TILE });
    props.push({ name: 'oss_maitake_display', tx: 31.5, ty: 6.4, anchor: 'grounded' });

    // East Colonnade Wing: Twin Dendoshi Haniwa + Inkwell Vitrine in East Bay + Emerald Bench + Noh-Mask Vitrines
    props.push({ name: 'oss_dendoshi_haniwa', tx: 35.8, ty: 15.2, anchor: 'grounded' });
    props.push({ name: 'oss_dendoshi_haniwa', tx: 35.8, ty: 20.6, anchor: 'grounded' });
    props.push({ name: 'oss_glass_vitrine', tx: 42.8, ty: 16.8, anchor: 'grounded' });
    lights.push({ kind: 'exhibit', x: 42.8 * TILE, y: 16.6 * TILE });
    props.push({ name: 'oss_gallery_bench', tx: 39.0, ty: 24.4, anchor: 'grounded' });
    props.push({ name: 'oss_nomen_vitrine', tx: 42.0, ty: 13.8, anchor: 'grounded' });
    props.push({ name: 'oss_nomen_vitrine', tx: 42.0, ty: 20.0, anchor: 'grounded' });

    // South Gallery & 2 Protruding Southern Niches: 3-Mask Noh Rack + Raden Rakugo Koza + Maitake Pedestal
    props.push({ name: 'oss_nomen_rack', tx: 19.0, ty: 29.8, anchor: 'grounded' });
    props.push({ name: 'oss_rakugo_koza', tx: 31.0, ty: 29.8, anchor: 'grounded' });
    props.push({ name: 'oss_maitake_display', tx: 25.0, ty: 24.8, anchor: 'grounded' });

    // SW Entry Lobby: Raden Emerald Curator Desk + Emerald Gallery Bench
    props.push({ name: 'oss_curator_desk', tx: 6.5, ty: 24.2, anchor: 'grounded' });
    lights.push({ kind: 'exhibit', x: 6.5 * TILE, y: 24.0 * TILE });
    props.push({ name: 'oss_gallery_bench', tx: 6.5, ty: 28.8, anchor: 'grounded' });

    const prizeCoords = [
      { x: 5, y: 9 }, { x: 9, y: 9 },
      { x: 25, y: 5 }, { x: 43, y: 18 },
    ];
    for (const pc of prizeCoords) {
      props.push({ name: 'oss_treasure_reliquary', tx: pc.x + 0.5, ty: pc.y + 0.88, anchor: 'grounded' });
      lights.push({ kind: 'prize', x: (pc.x + 0.5) * TILE, y: (pc.y + 0.5) * TILE });
    }

    const trapCoords = [
      [15, 25], [27, 26], [38, 17], [38, 12], [15, 7],
    ];
    for (const [tx, ty] of trapCoords) {
      floorTraps.push({ x: tx, y: ty });
      lights.push({ kind: 'alarm', x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE });
    }

    const lamps = [
      [9.5, 23.8], [14.0, 24.4], [24.5, 27.6], [34.5, 24.4],
      [35.8, 12.8], [41.5, 22.8],
      [35.5, 7.6], [21.5, 8.6], [11.2, 10.2], [3.8, 10.2],
    ];
    for (const [lx, ly] of lamps) {
      props.push({ name: 'oss_brazier_lamp', tx: lx, ty: ly, anchor: 'grounded' });
      lights.push({ kind: 'brazier', x: lx * TILE, y: (ly - 0.78) * TILE, groundY: ly * TILE });
    }

    wallProps.push({ name: 'oss_wall_holo_emblem', tx: 7, ty: 1 });
    wallProps.push({ name: 'oss_wall_mask_plaque', tx: 4, ty: 1 });
    wallProps.push({ name: 'oss_wall_frame_art', tx: 10, ty: 1 });
    wallProps.push({ name: 'oss_wall_holo_emblem', tx: 25, ty: 1 });
    wallProps.push({ name: 'oss_wall_mask_plaque', tx: 6, ty: 21 });
    wallProps.push({ name: 'oss_wall_mask_plaque', tx: 19, ty: 22 });
    wallProps.push({ name: 'oss_wall_frame_art', tx: 31, ty: 22 });
    wallProps.push({ name: 'oss_wall_sconce', tx: 16, ty: 22 });
    wallProps.push({ name: 'oss_wall_sconce', tx: 28, ty: 22 });

    return {
      variant: 'corridor',
      title: '3. U자형 심야 노멘 회랑 (46×32 · DCSS minmay_chase · due_cavern 중정 개방 ㄷ자형)',
      w, h, grid: g, arrival, exits, props, wallProps, floorTraps, lights,
      prizeTargets: prizeCoords,
      focusHero: { x: 8.5, y: 6.5 },
      focusExhibit: { x: 38.5, y: 17.0 },
    };
  }

  function buildMap(variant, seed) {
    const rng = makeRng(`${variant}::${seed}`);
    let m;
    if (variant === 'rotunda') m = buildRotundaVariant(rng);
    else if (variant === 'corridor') m = buildCorridorVariant(rng);
    else m = buildPyramidVariant(rng);

    const targets = [...m.exits, ...m.prizeTargets];
    m.audit = auditConnectivity(m.grid, m.arrival, targets);
    m.seed = seed;
    return m;
  }

  // =========================================================================
  // 16-bit Pixel-Art + PixelCore 2D Raden Noh-Mask Museum Renderer
  // =========================================================================
  function drawCodeFallbackProp(ctx, name, cx, bottomY) {
    ctx.fillStyle = '#1c5e4f';
    ctx.fillRect(Math.round(cx - 12), Math.round(bottomY - 22), 24, 20);
    ctx.strokeStyle = '#e2c26a';
    ctx.strokeRect(Math.round(cx - 11.5), Math.round(bottomY - 21.5), 23, 19);
  }

  function drawGroundedShadow(ctx, cx, bottomY, rw) {
    const hw = Math.max(8, Math.round(rw * 0.44));
    ctx.fillStyle = 'rgba(6, 12, 10, 0.46)';
    ctx.fillRect(Math.round(cx - hw), Math.round(bottomY - 3), hw * 2, 4);
    ctx.fillStyle = 'rgba(6, 12, 10, 0.24)';
    ctx.fillRect(Math.round(cx - hw - 2), Math.round(bottomY - 1), (hw + 2) * 2, 3);
  }

  function drawDoorTile(ctx, baseCanvas, tx, ty, isOpen, isVert) {
    const px = tx * TILE, py = ty * TILE;
    const key = isOpen ? 'door_museum_open' : 'door_museum_closed';
    const img = window.getOssuaryForge ? window.getOssuaryForge(key) : null;
    const vwall = window.getOssuaryForge ? window.getOssuaryForge(`wall_vert_${(tx + ty) % 3}`) : null;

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
      ctx.fillStyle = isOpen ? '#16201d' : '#1c5e4f';
      ctx.fillRect(px + 2, py + 1, 28, 30);
      ctx.fillStyle = '#eae6ec';
      ctx.fillRect(px + 14, py + 2, 4, 4);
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
    const useForge = window.OSSUARY_FORGE_ENABLED !== false;

    // 1. Deep serene midnight jade-black void
    ctx.fillStyle = '#0c1311';
    ctx.fillRect(0, 0, c.width, c.height);

    // 2. Floor pass (Slate-Jade Stone / Raden Argyle Marble / #1C5E4F Emerald Carpet w/ Vermilion+Gold trim!)
    const skipMerge = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = grid[y][x];
        if (t === T_VOID || t === T_WALL || t === T_GLASS) continue;
        const px = x * TILE, py = y * TILE;
        if (t === T_STONE) {
          if (!skipMerge[y * w + x] && x + 1 < w && grid[y][x + 1] === T_STONE && (hash2(x, y, 911) % 100) < 46) {
            ctx.drawImage(floors.stone64[hash2(x, y, 17) % floors.stone64.length], px, py);
            skipMerge[y * w + x + 1] = 1;
          } else if (!skipMerge[y * w + x]) {
            ctx.drawImage(floors.stone32[hash2(x, y, 23) % floors.stone32.length], px, py);
          }
        } else if (t === T_ARGYLE || isDoor(t)) {
          ctx.drawImage(floors.argyle32[hash2(x, y, 31) % floors.argyle32.length], px, py);
        } else if (t === T_CARPET) {
          ctx.drawImage(floors.carpet32[hash2(x, y, 47) % floors.carpet32.length], px, py);
          // Raden signature vermilion-orange + antique-gold braided emerald carpet border!
          const gold = '#d8ba68';
          const verm = '#b84e2b';
          if (y > 0 && grid[y - 1][x] !== T_CARPET && !isSolid(grid[y - 1][x])) {
            ctx.fillStyle = gold; ctx.fillRect(px, py + 1, TILE, 1);
            ctx.fillStyle = verm; ctx.fillRect(px, py + 2, TILE, 1);
          }
          if (y + 1 < h && grid[y + 1][x] !== T_CARPET && !isSolid(grid[y + 1][x])) {
            ctx.fillStyle = verm; ctx.fillRect(px, py + TILE - 3, TILE, 1);
            ctx.fillStyle = gold; ctx.fillRect(px, py + TILE - 2, TILE, 1);
          }
          if (x > 0 && grid[y][x - 1] !== T_CARPET && !isSolid(grid[y][x - 1])) {
            ctx.fillStyle = gold; ctx.fillRect(px + 1, py, 1, TILE);
            ctx.fillStyle = verm; ctx.fillRect(px + 2, py, 1, TILE);
          }
          if (x + 1 < w && grid[y][x + 1] !== T_CARPET && !isSolid(grid[y][x + 1])) {
            ctx.fillStyle = verm; ctx.fillRect(px + TILE - 3, py, 1, TILE);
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
          ctx.fillStyle = 'rgba(6, 12, 10, 0.38)';
          ctx.fillRect(px, py, TILE, 5);
          ctx.fillStyle = 'rgba(6, 12, 10, 0.16)';
          ctx.fillRect(px, py + 5, TILE, 3);
        }
        if (isSolid(grid[y][x - 1])) {
          ctx.fillStyle = 'rgba(6, 12, 10, 0.24)';
          ctx.fillRect(px, py, 4, TILE);
        }
      }
    }

    // 4. Flat walkable Museum Security Alarm Floor Plates (DCSS Ossuary T/^ traps!)
    for (const tr of map.floorTraps) {
      const px = tr.x * TILE, py = tr.y * TILE;
      const img = useForge && window.getOssuaryForge('oss_alarm_plate');
      if (img) {
        ctx.drawImage(img, px + Math.round((TILE - img.naturalWidth) / 2), py + Math.round((TILE - img.naturalHeight) / 2));
      } else {
        ctx.fillStyle = '#2d4b42';
        ctx.fillRect(px + 6, py + 6, 20, 20);
        ctx.fillStyle = '#ff3850';
        ctx.fillRect(px + 13, py + 13, 6, 6);
      }
    }

    // 5. Seamless 6.3 Raden Emerald-Jade & Display-Glass Walls (0px flush 26px height + unified 6px coping!)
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
          // Exact unified 6px Raden jade-lacquer horizontal roof cap (0px mismatch between wall & glass!)
          ctx.fillStyle = '#151e1c';
          ctx.fillRect(px, py, TILE, WALL_TOP);
          ctx.fillStyle = '#3c7c71';
          ctx.fillRect(px, py + 1, TILE, 2);
          ctx.fillStyle = '#cfb264';
          ctx.fillRect(px, py + 3, TILE, 1);
          ctx.fillStyle = '#0c1210';
          ctx.fillRect(px, py, TILE, 1);

          if (t === T_GLASS) {
            const gf = useForge && window.getOssuaryForge(`wall_glass_face_${vidx}`);
            if (gf) ctx.drawImage(gf, px, py + WALL_TOP);
            else { ctx.fillStyle = '#2d524c'; ctx.fillRect(px, py + WALL_TOP, TILE, WALL_H); }
          } else {
            const wf = useForge && window.getOssuaryForge(`wall_raden_${vidx}`);
            if (wf) ctx.drawImage(wf, px, py + WALL_TOP);
            else { ctx.fillStyle = '#1c5e4f'; ctx.fillRect(px, py + WALL_TOP, TILE, WALL_H); }
          }
        } else {
          if (t === T_GLASS) {
            const gv = useForge && window.getOssuaryForge(`wall_glass_vert_${vidx}`);
            if (gv) {
              if (horizParapet) drawRotatedHorizCap(gv, px, py);
              else ctx.drawImage(gv, px, py);
            } else { ctx.fillStyle = '#284742'; ctx.fillRect(px, py, TILE, TILE); }
          } else {
            const wv = useForge && window.getOssuaryForge(`wall_vert_${vidx}`);
            const isThickMass = ((leftWall || rightWall) && (upWall || downWall || southIsVertDoor)) || southIsVertDoor;
            if (wv && !isThickMass) {
              if (horizParapet) drawRotatedHorizCap(wv, px, py);
              else ctx.drawImage(wv, px, py);
            } else {
              // Connected monolithic lacquer-jade masonry roof cap (pure 1:1 blits, gold+jade coping ONLY on exposed borders!)
              if (wv) {
                ctx.drawImage(wv, 5, 0, 22, TILE, px, py, 22, TILE);
                ctx.drawImage(wv, 5, 0, 10, TILE, px + 22, py, 10, TILE);
              } else {
                ctx.fillStyle = '#18211f';
                ctx.fillRect(px, py, TILE, TILE);
              }
              const jade = '#3c7c71';
              const gold = '#cfb264';
              const dark = '#0c1210';
              if (!upWall) {
                ctx.fillStyle = dark; ctx.fillRect(px, py, TILE, 1);
                ctx.fillStyle = jade; ctx.fillRect(px, py + 1, TILE, 2);
                ctx.fillStyle = gold; ctx.fillRect(px, py + 3, TILE, 1);
              }
              if (!downWall && !southIsVertDoor) {
                ctx.fillStyle = gold; ctx.fillRect(px, py + TILE - 4, TILE, 1);
                ctx.fillStyle = jade; ctx.fillRect(px, py + TILE - 3, TILE, 2);
                ctx.fillStyle = dark; ctx.fillRect(px, py + TILE - 1, TILE, 1);
              }
              if (!leftWall) {
                ctx.fillStyle = dark; ctx.fillRect(px, py, 1, TILE);
                ctx.fillStyle = jade; ctx.fillRect(px + 1, py, 2, TILE);
                ctx.fillStyle = gold; ctx.fillRect(px + 3, py, 1, TILE);
              }
              if (!rightWall) {
                ctx.fillStyle = gold; ctx.fillRect(px + TILE - 4, py, 1, TILE);
                ctx.fillStyle = jade; ctx.fillRect(px + TILE - 3, py, 2, TILE);
                ctx.fillStyle = dark; ctx.fillRect(px + TILE - 1, py, 1, TILE);
              }
            }
          }
        }
      }
    }

    // 6. Wall-mounted genuine Koomote Noh mask plaques, frames, Hololive ▶ emblems & brass sconces
    for (const wp of map.wallProps) {
      if (wp.tx < 0 || wp.ty < 0 || wp.tx >= w || wp.ty >= h) continue;
      if (grid[wp.ty][wp.tx] !== T_WALL) continue;
      if (wp.ty + 1 >= h || isSolid(grid[wp.ty + 1][wp.tx])) continue;
      const px = wp.tx * TILE;
      const py = wp.ty * TILE + WALL_TOP;
      const img = useForge && window.getOssuaryForge(wp.name);
      if (img) {
        ctx.drawImage(img, px + Math.round((TILE - img.naturalWidth) / 2), py + Math.round((WALL_H - img.naturalHeight) / 2));
      }
      if (wp.name === 'oss_wall_sconce') {
        map.lights.push({ kind: 'sconce', x: px + 16, y: py + 11 });
      }
    }

    // 7. D-1 Raden Emerald-Jade & Black-Lacquer Double Doors
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = grid[y][x];
        if (!isDoor(t)) continue;
        const isOpen = doorsForcedOpen !== null ? doorsForcedOpen : (t === T_DOOR_O);
        const isVert = isVertDoorAt(x, y);
        drawDoorTile(ctx, c, x, y, isOpen, isVert);
      }
    }

    // 8. Portal Exits ONLY (`exit_ossuary_holo` <) — ZERO duplicate entry portal inside!
    for (const ex of map.exits) {
      const px = ex.x * TILE, py = ex.y * TILE;
      const img = useForge && window.getOssuaryForge('exit_ossuary_holo');
      if (img) ctx.drawImage(img, px + Math.round((TILE - img.naturalWidth) / 2), py + Math.round((TILE - img.naturalHeight) / 2));
      else { ctx.fillStyle = '#e2c26a'; ctx.fillRect(px + 4, py + 4, 24, 24); }
    }

    // 9. Depth-sorted Raden Noh-Mask Centerpieces, Official Statues, Haniwa, Rakugo Stage & Museum Props
    const sortedProps = [...map.props].sort((a, b) => a.ty - b.ty);
    for (const p of sortedProps) {
      const cx = Math.round(p.tx * TILE);
      const by = Math.round(p.ty * TILE);
      const img = useForge && window.getOssuaryForge(p.name);
      drawGroundedShadow(ctx, cx, by, img ? img.naturalWidth : 28);
      if (img) ctx.drawImage(img, Math.round(cx - img.naturalWidth / 2), Math.round(by - img.naturalHeight));
      else drawCodeFallbackProp(ctx, p.name, cx, by);
    }

    // 10. PixelCore 2D Computed Raden Midnight Noh-Mask Museum Gallery Lighting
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
        points.push({ x: (ex.x + 0.5) * TILE, y: (ex.y + 0.5) * TILE, rx: 88, ry: 72, color: [252, 232, 168], intensity: 0.94, soft: true });
      }

      const seen = new Set();
      for (const l of map.lights) {
        const lk = `${l.kind}:${Math.round(l.x)},${Math.round(l.y)}`;
        if (seen.has(lk)) continue;
        seen.add(lk);
        if (l.kind === 'brazier') {
          points.push({ x: l.x, y: l.groundY || (l.y + 32), rx: 124, ry: 100, color: [255, 224, 152], intensity: 0.88, soft: true });
        } else if (l.kind === 'royal') {
          spots.push({
            sx: l.x, sy: l.y - 64, tx: l.x, ty: l.y + 22,
            rNear: 12, rFar: 60, color: [236, 255, 244], intensity: 0.84,
            coreWidth: 0.36, coreIntensity: 0.36, coreColor: [255, 252, 236],
          });
          points.push({ x: l.x, y: l.y + 6, rx: 118, ry: 92, color: [164, 242, 218], intensity: 0.66, soft: true });
        } else if (l.kind === 'exhibit') {
          points.push({ x: l.x, y: l.y + 10, rx: 94, ry: 76, color: [244, 238, 206], intensity: 0.72, soft: true });
        } else if (l.kind === 'prize') {
          points.push({ x: l.x, y: l.y, rx: 60, ry: 50, color: [148, 238, 214], intensity: 0.64, soft: true });
        } else if (l.kind === 'alarm') {
          points.push({ x: l.x, y: l.y, rx: 44, ry: 36, color: [248, 76, 90], intensity: 0.56, soft: true });
        } else if (l.kind === 'sconce') {
          points.push({ x: l.x, y: l.y + 18, rx: 80, ry: 64, color: [255, 214, 134], intensity: 0.72, soft: true });
        }
      }

      HoloPixelLight.applyComputedLightMap(ctx, {
        bounds: { x: 0, y: 0, w: c.width, h: c.height },
        ambient: [0.54, 0.62, 0.59],
        tileMask,
        tileCols: w,
        tileRows: h,
        tileSize: TILE,
        wallLightGain: 0.60,
        bayerSteps: 5,
        landBloom: 0.16,
        maxAdd: 0.94,
        points,
        spots,
      });

      for (const l of map.lights) {
        if (l.kind === 'brazier') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 20, 16, ['rgba(255,248,208,0.40)', 'rgba(248,198,98,0.16)'], { blend: 'lighter' });
        } else if (l.kind === 'sconce') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 16, 12, ['rgba(255,242,192,0.34)', 'rgba(242,184,84,0.13)'], { blend: 'lighter' });
        } else if (l.kind === 'alarm') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 13, 10, ['rgba(255,82,102,0.30)', 'rgba(210,36,56,0.12)'], { blend: 'lighter' });
        }
      }
      for (const ex of map.exits) {
        HoloPixelLight.drawGlow(ctx, (ex.x + 0.5) * TILE, (ex.y + 0.5) * TILE, 22, 18, ['rgba(255,246,198,0.28)', 'rgba(130,224,198,0.12)'], { blend: 'lighter' });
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

  let currentVariant = params.get('variant') || 'pyramid';
  if (!['pyramid', 'rotunda', 'corridor'].includes(currentVariant)) currentVariant = 'pyramid';
  let currentSeed = params.get('seed') || seedInput.value || 'raden-oss-01';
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
      else if (viewMode === 'sidedoor') focus = currentMap.focusSideDoor || currentMap.focusExhibit;
      if (!focus) focus = currentMap.focusHero;

      const sx = Math.max(0, Math.min(renderedFull.width - viewW, Math.round(focus.x * TILE - viewW / 2)));
      const sy = Math.max(0, Math.min(renderedFull.height - viewH, Math.round(focus.y * TILE - viewH / 2)));
      canvas.width = viewW * scale;
      canvas.height = viewH * scale;
      canvas.dataset.zoom = 'detail';
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(renderedFull, sx, sy, viewW, viewH, 0, 0, canvas.width, canvas.height);
    }

    const loadedCount = Object.keys(window.OSSUARY_FORGE_LOADED_MAP || {}).length;
    const totalCount = (window.OSSUARY_FORGE_NAMES || []).length;
    const a = currentMap.audit;
    const doorState = doorsForcedOpen === null ? '시드 기본' : (doorsForcedOpen ? '전부 열림' : '전부 닫힘');
    statusEl.textContent =
      `${currentMap.title} · 시드 "${currentMap.seed}" · ` +
      `스프라이트 ${loadedCount}/${totalCount} · BFS ${a.allReached ? 'OK' : 'FAIL'} (${a.reachableCount}칸 · 문밀착 ${a.unsealedDoors.length === 0 ? 'OK' : 'FAIL'} [${a.doorCount}개]) · ` +
      `문: ${doorState} · 보기: ${viewMode === 'overview' ? '전체 1×' : '확대 2×'}`;

    window.PORTAL_OSSUARY_STATE = {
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
    currentSeed = seedInput.value.trim() || 'raden-oss-01';
    rebuild();
  });
  document.getElementById('random').addEventListener('click', () => {
    currentSeed = `raden-${Math.random().toString(36).slice(2, 8)}`;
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

  window.verifyOssuaryBatch = function (seeds) {
    const variants = ['pyramid', 'rotunda', 'corridor'];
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

  (window.loadOssuaryForgeSprites ? window.loadOssuaryForgeSprites() : Promise.resolve()).then(() => {
    rebuild();
  });
})();
