// =========================================================================
// Mori Calliope's Underworld Salt Wastes (DCSS Desolation of Salt · Elf/Vaults)
// 3 Radically Distinct Open-Desert DCSS desolation.des Archetypes:
//   1. wastes     — Open pale salt desert + 4 scattered asymmetric mini-ruins (desolation_of_salt)
//   2. pilgrimage — Long W->E desert trek across 3 staggered landmarks (nicolae_desolation_pilgrimage)
//   3. sanctum    — Half-collapsed asymmetric cathedral + colonnade + petrified grove (nicolae_desolation_temple)
// + Endless Salt Dune Sheet + Unified 4-Way 6.3 Wall Autotiler + HoloPortalDoorFit + PixelCore 2D Light
// =========================================================================
(function () {
  const TILE = 32;
  const WALL_TOP = 6;
  const WALL_H = 26;

  // Tile kinds
  const T_ENDLESS = 0; // Impassable wind-carved endless crystalline salt dunes (DCSS endless_salt 'P')
  const T_SALT    = 1; // Walkable bleached lilac-ash cracked salt flat (DCSS FLOOR_SALT)
  const T_CRYPT   = 2; // Dark weathered obsidian-plum gothic ruin/cathedral stone floor
  const T_CARPET  = 3; // Mori Calliope wine-crimson & antique-gold altar rug (localized!)
  const T_WALL    = 4; // Salt-dusted dark obsidian gothic ruin wall
  const T_GRATE   = 5; // Gothic wrought-iron underworld crypt grate wall ('!')
  const T_DOOR_C  = 6; // Closed D-1 Gothic Reaper double door
  const T_DOOR_O  = 7; // Open D-1 Gothic Reaper double door

  const isSolid = t => t === T_ENDLESS || t === T_WALL || t === T_GRATE;
  const isDoor = t => t === T_DOOR_C || t === T_DOOR_O;
  const isWalkable = t => t === T_SALT || t === T_CRYPT || t === T_CARPET || isDoor(t);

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
    const str = String(seedStr || 'calli-salt-01');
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
  // 16-bit Torus-Seamless Endless Salt Dunes + Cracked Salt Flats + Crypt Floor
  // =========================================================================
  let floorSetsCache = null;
  function buildFloorSets() {
    if (floorSetsCache) return floorSetsCache;

    const mkCanvas = (w = TILE, h = TILE) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      return c;
    };

    // 1. Torus-seamless 256x256 Impassable Sweeping Wind-Carved Crystalline Salt Dunes (DCSS endless_salt!)
    const S = 256;
    const duneSheet = mkCanvas(S, S);
    const dctx = duneSheet.getContext('2d');
    const img = dctx.createImageData(S, S);
    const data = img.data;
    const duneRamp = [
      [194, 185, 206], // soft wind-trough shadow
      [212, 205, 223], // pale lavender-salt drift
      [228, 222, 237], // mid crystalline slope
      [241, 237, 247], // bright sunlit salt ridge
      [251, 249, 254], // gleaming bone-white salt crest
    ];
    const bayer4 = [
      [0, 8, 2, 10],
      [12, 4, 14, 6],
      [3, 11, 1, 9],
      [15, 7, 13, 5],
    ];
    const TAU = Math.PI * 2;
    for (let y = 0; y < S; y++) {
      const ty = (y / S) * TAU;
      for (let x = 0; x < S; x++) {
        const tx = (x / S) * TAU;
        // Broad sweeping diagonal desert dune swells (low frequency, zero noisy polka-dots!)
        const drift = 0.42 * Math.sin(tx + ty) + 0.28 * Math.cos(tx * 2 - ty);
        const swell =
          0.56 * Math.sin(tx + ty * 2 + drift * 1.15) +
          0.26 * Math.sin(tx * 2 + ty * 3 - drift * 0.65) +
          0.18 * Math.cos(ty * 4 + tx - 0.7);
        const norm = Math.max(0, Math.min(1, (swell + 1.0) * 0.5));
        const scaled = norm * (duneRamp.length - 1);
        const baseIdx = Math.floor(scaled);
        const frac = scaled - baseIdx;
        const thresh = (bayer4[y & 3][x & 3] + 0.5) / 16;
        const idx = Math.min(duneRamp.length - 1, baseIdx + (frac > thresh ? 1 : 0));
        const rgb = duneRamp[idx];
        const o = (y * S + x) * 4;
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    // Delicate wind-swept salt glint streaks
    for (let i = 0; i < 140; i++) {
      const h = hash2(i, 41, 881);
      const sx = h & 255, sy = (h >>> 8) & 255;
      const len = 1 + (h % 3);
      for (let k = 0; k < len; k++) {
        const o = (sy * S + ((sx + k) & 255)) * 4;
        data[o] = 254; data[o + 1] = 252; data[o + 2] = 255; data[o + 3] = 255;
      }
    }
    dctx.putImageData(img, 0, 0);

    // 2. Walkable Cracked Dusty-Lilac Salt Flat (12 seamless variants sharing exact #988da3 base -> ZERO 32x32 tile seams!)
    const salt32 = [];
    for (let v = 0; v < 12; v++) {
      const c = mkCanvas();
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#988da3';
      ctx.fillRect(0, 0, TILE, TILE);
      // Soft diagonal wind-blown salt streaks (kept inside tile body for silky seamless flow)
      for (let i = 0; i < 34; i++) {
        const h = hash2(i, v, 211);
        const rx = 1 + (h % 27), ry = 1 + ((h >>> 6) % 29);
        const rw = 2 + ((h >>> 12) % 3);
        ctx.fillStyle = (h & 3) === 0 ? '#8e8399' : (h & 3) === 1 ? '#a398ae' : (h & 3) === 2 ? '#ada2b8' : '#93889e';
        ctx.fillRect(rx, ry, Math.min(rw, TILE - 1 - rx), 1);
      }
      // Subtle organic varied salt-pan drying cracks (ONLY on 5 of 12 variants so zero grid forms!)
      ctx.fillStyle = '#7e738a';
      if (v === 0) {
        ctx.fillRect(5, 11, 7, 1); ctx.fillRect(12, 12, 1, 5); ctx.fillRect(13, 17, 6, 1);
      } else if (v === 3) {
        ctx.fillRect(19, 6, 1, 6); ctx.fillRect(14, 12, 6, 1);
      } else if (v === 6) {
        ctx.fillRect(7, 23, 9, 1); ctx.fillRect(16, 19, 1, 4);
      } else if (v === 9) {
        ctx.fillRect(11, 8, 6, 1); ctx.fillRect(17, 9, 1, 4); ctx.fillRect(18, 13, 5, 1);
      } else if (v === 11) {
        ctx.fillRect(21, 18, 1, 7); ctx.fillRect(15, 25, 6, 1);
      }
      // Delicate crystalline salt sparkle specks + rare dried rose petal fleck
      for (let s = 0; s < 3; s++) {
        const sh = hash2(v, 97 + s * 13, 353);
        ctx.fillStyle = s === 0 ? '#c9bfd4' : '#b4a9bf';
        ctx.fillRect(2 + (sh % 27), 2 + ((sh >>> 5) % 27), (sh & 1) ? 2 : 1, 1);
      }
      if (v === 4 || v === 10) {
        const ph = hash2(v, 19, 709);
        ctx.fillStyle = '#a85170';
        ctx.fillRect(6 + (ph % 20), 6 + ((ph >>> 5) % 20), 2, 1);
      }
      salt32.push(c);
    }

    // 3. Weathered Obsidian-Plum Mausoleum / Cathedral Crypt Floor
    const crypt32 = [];
    for (let v = 0; v < 4; v++) {
      const c = mkCanvas();
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#292131';
      ctx.fillRect(0, 0, TILE, TILE);
      ctx.fillStyle = '#1b1521';
      ctx.fillRect(0, 0, TILE, 1);
      ctx.fillRect(0, 0, 1, TILE);
      ctx.fillRect(0, 16, TILE, 1);
      ctx.fillRect(v & 1 ? 15 : 17, 0, 1, 16);
      ctx.fillRect(v & 1 ? 24 : 8, 16, 1, 16);
      ctx.fillStyle = '#362c40';
      ctx.fillRect(1, 1, TILE - 2, 1);
      ctx.fillRect(1, 17, TILE - 2, 1);
      for (let i = 0; i < 18; i++) {
        const h = hash2(i, v, 577);
        const rx = 2 + (h % 28), ry = 2 + ((h >>> 6) % 28);
        ctx.fillStyle = (h & 3) === 0 ? '#201927' : (h & 3) === 1 ? '#3c3147' : '#584c63';
        ctx.fillRect(rx, ry, 2, 1);
      }
      // Subtle drifted salt dust flecks in mortar corners
      if ((v & 1) === 0) {
        ctx.fillStyle = '#8b7f96';
        ctx.fillRect(2, 14, 3, 1);
        ctx.fillRect(22, 2, 2, 1);
      }
      crypt32.push(c);
    }

    // 4. Mori Calliope Wine-Crimson & Antique-Gold Ceremonial Altar Rug
    const carpet32 = [];
    for (let v = 0; v < 3; v++) {
      const c = mkCanvas();
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#5e142d';
      ctx.fillRect(0, 0, TILE, TILE);
      ctx.fillStyle = '#701937';
      for (let y = 0; y < TILE; y += 4) ctx.fillRect(0, y, TILE, 1);
      ctx.fillStyle = '#4a0f24';
      for (let y = 2; y < TILE; y += 4) ctx.fillRect(0, y, TILE, 1);
      ctx.fillStyle = '#d9ac52';
      ctx.fillRect(15, 7, 2, 2);
      ctx.fillRect(15, 23, 2, 2);
      ctx.fillRect(7, 15, 2, 2);
      ctx.fillRect(23, 15, 2, 2);
      if (v === 1) {
        ctx.fillStyle = '#ff80ab';
        ctx.fillRect(15, 15, 2, 2);
      }
      carpet32.push(c);
    }

    floorSetsCache = { duneSheet, salt32, crypt32, carpet32 };
    return floorSetsCache;
  }

  // =========================================================================
  // Grid Carving, Ruin Placement & Connectivity / Door-Seal Auditors
  // =========================================================================
  function createGrid(w, h, fill = T_ENDLESS) {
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

  function carveEllipse(g, cx, cy, rx, ry, tile, salt = 0, crag = 0.14) {
    const h = g.length, w = g[0].length;
    for (let y = Math.max(2, Math.floor(cy - ry - 2)); y <= Math.min(h - 3, Math.ceil(cy + ry + 2)); y++) {
      for (let x = Math.max(2, Math.floor(cx - rx - 2)); x <= Math.min(w - 3, Math.ceil(cx + rx + 2)); x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const jitter = crag > 0 ? (((hash2(x, y, salt) & 255) / 255) - 0.5) * 2 * crag : 0;
        if (dx * dx + dy * dy <= 1.0 + jitter) {
          g[y][x] = tile;
        }
      }
    }
  }

  function buildFreestandingChapel(g, x0, y0, x1, y1, floorTile, opts = {}) {
    fillRect(g, x0, y0, x1, y1, T_WALL);
    fillRect(g, x0 + 1, y0 + 1, x1 - 1, y1 - 1, floorTile);
    if (opts.grateNorth) for (let x = x0 + 2; x <= x1 - 2; x++) g[y0][x] = T_GRATE;
    if (opts.grateSouth) for (let x = x0 + 2; x <= x1 - 2; x++) g[y1][x] = T_GRATE;
    if (opts.grateWest)  for (let y = y0 + 2; y <= y1 - 2; y++) g[y][x0] = T_GRATE;
    if (opts.grateEast)  for (let y = y0 + 2; y <= y1 - 2; y++) g[y][x1] = T_GRATE;
    for (const [dx, dy, open] of (opts.doors || [])) {
      g[dy][dx] = open ? T_DOOR_O : T_DOOR_C;
    }
  }

  // Smooth stray 1-tile salt dune teeth & 1-tile wall spikes while preserving all doors & grates
  function cleanDesolationTerrain(g) {
    const h = g.length, w = g[0].length;
    for (let pass = 0; pass < 2; pass++) {
      const fixSalt = [];
      for (let y = 2; y < h - 2; y++) {
        for (let x = 2; x < w - 2; x++) {
          if (g[y][x] !== T_ENDLESS) continue;
          const orth = [g[y - 1][x], g[y + 1][x], g[y][x - 1], g[y][x + 1]];
          if (orth.filter(nt => nt === T_SALT).length >= 3) fixSalt.push([x, y]);
        }
      }
      for (const [x, y] of fixSalt) g[y][x] = T_SALT;
    }
    // Never allow T_GRATE touching T_ENDLESS directly
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (g[y][x] !== T_GRATE) continue;
        const adj = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]];
        if (adj.some(([nx, ny]) => nx < 0 || ny < 0 || nx >= w || ny >= h || g[ny][nx] === T_ENDLESS)) {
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
  // 3 RADICALLY DIVERSE OPEN-DESERT DCSS DESOLATION OF SALT ARCHETYPES
  // =========================================================================

  // --- VARIANT 1: OPEN SALT WASTES & 4 SCATTERED MINI-RUINS (48x38 · DCSS desolation_of_salt) ---
  function buildWastesVariant(rng) {
    const w = 48, h = 38;
    const g = createGrid(w, h, T_ENDLESS);
    const s = Math.floor(rng() * 1000);

    // 1. Wide Organic Bleached Salt Flat surrounded by wind-carved Endless Salt Dunes!
    carveEllipse(g, 24.0, 19.0, 21.5, 16.5, T_SALT, 17 + s, 0.14);
    carveEllipse(g, 14.0, 12.0, 10.5, 8.5, T_SALT, 23, 0.12);
    carveEllipse(g, 34.0, 26.0, 11.5, 9.2, T_SALT, 29, 0.12);
    carveEllipse(g, 33.0, 11.0, 10.2, 7.8, T_SALT, 31, 0.12);
    carveEllipse(g, 14.0, 27.0, 10.0, 8.0, T_SALT, 37, 0.12);

    // 2. Ruin A (NW, x=6..15, y=5..12): Half-Collapsed Obsidian Diamond Armory Ruin (open breached walls!)
    fillRect(g, 7, 6, 14, 11, T_CRYPT);
    fillRect(g, 6, 5, 13, 5, T_WALL); // Broken north wall
    fillRect(g, 6, 5, 6, 10, T_WALL); // Broken west wall
    fillRect(g, 15, 7, 15, 12, T_WALL); // Broken east wall
    fillRect(g, 8, 12, 15, 12, T_WALL); // Broken south wall (open breach at SW & NE!)

    // 3. Ruin B (NE, x=28..40, y=5..14): Open-Air Petrified Bone-Tree Grove (NO walls — pure petrified desert!)
    // Scattered salt-crusted crypt paving remnants beneath Death-sensei shrine
    carveEllipse(g, 34.5, 9.5, 4.2, 3.0, T_SALT, 43, 0.1);

    // 4. Ruin C (SW, x=6..17, y=24..32): Shattered Twin-Wall Underworld Rapper Outpost!
    fillRect(g, 7, 25, 16, 31, T_CRYPT);
    fillRect(g, 6, 24, 10, 24, T_WALL);
    fillRect(g, 6, 24, 6, 31, T_WALL);
    fillRect(g, 13, 32, 17, 32, T_WALL);
    fillRect(g, 17, 26, 17, 32, T_WALL);

    // 5. Ruin D (SE, x=29..42, y=20..32): Intact Reaper Sanctuary Chapel (grated walls + 2 sealed doors!)
    buildFreestandingChapel(g, 29, 20, 42, 32, T_CRYPT, {
      grateNorth: true,
      grateWest: true,
      doors: [[35, 20, rng() < 0.45], [29, 26, false]],
    });
    // Localized crimson wine altar rug ONLY under the Scythe Throne Altar
    fillRect(g, 33, 24, 38, 28, T_CARPET);

    // Open central windswept salt arrival clearing (x=14..24, y=15..22)
    fillRect(g, 14, 15, 24, 22, T_SALT);

    cleanDesolationTerrain(g);

    const arrival = { x: 19, y: 18 };
    const exits = [
      { x: 17, y: 18, label: 'early' },
      { x: 40, y: 26, label: 'sanctuary' },
    ];
    const props = [];
    const wallProps = [];
    const floorPads = [];
    const lights = [];
    const lootTargets = [];

    // Open-Air Central Salt Desert Arrival (signature desolation_of_salt open start!)
    props.push({ name: 'dsl_salt_pillar_figure', tx: 15.2, ty: 16.8, anchor: 'grounded' });
    props.push({ name: 'dsl_salt_pillar_figure', tx: 22.8, ty: 17.0, anchor: 'grounded' });
    props.push({ name: 'dsl_bone_ribcage_ruin', tx: 22.2, ty: 22.6, anchor: 'grounded' });
    props.push({ name: 'dsl_petrified_rose_patch', tx: 16.5, ty: 21.0, anchor: 'grounded' });
    props.push({ name: 'dsl_soul_lantern_post', tx: 19.5, ty: 16.2, anchor: 'grounded' });
    lights.push({ kind: 'rose', x: 19.5 * TILE, y: 15.0 * TILE, groundY: 16.2 * TILE });

    // Swirling DCSS Salt-Cloud Mist Vents across open desert
    for (const [vx, vy] of [[24, 13], [24, 20], [21, 28], [26, 26]]) {
      floorPads.push({ x: vx, y: vy });
      lights.push({ kind: 'mist', x: (vx + 0.5) * TILE, y: (vy + 0.5) * TILE });
    }

    // Ruin A (NW Breached Diamond Armory, x=7..14, y=6..11)
    props.push({ name: 'dsl_scythe_weapon_rack', tx: 9.8, ty: 8.8, anchor: 'grounded' });
    lights.push({ kind: 'rose', x: 9.8 * TILE, y: 8.0 * TILE });
    props.push({ name: 'dsl_reaper_coffin_chest', tx: 13.2, ty: 8.8, anchor: 'grounded' });
    props.push({ name: 'dsl_gargoyle_perch', tx: 12.6, ty: 11.4, anchor: 'grounded' });
    props.push({ name: 'dsl_petrified_rose_patch', tx: 15.2, ty: 6.4, anchor: 'grounded' });
    props.push({ name: 'dsl_crumbled_column', tx: 16.8, ty: 10.6, anchor: 'grounded' });
    lootTargets.push({ x: 11, y: 10 });

    // Ruin B (NE Open-Air Petrified Bone-Tree Forest & Death-sensei Shrine!)
    props.push({ name: 'dsl_petrified_tree', tx: 29.8, ty: 8.8, anchor: 'grounded' });
    props.push({ name: 'dsl_petrified_tree', tx: 38.4, ty: 9.4, anchor: 'grounded' });
    props.push({ name: 'dsl_petrified_tree', tx: 31.6, ty: 13.8, anchor: 'grounded' });
    props.push({ name: 'dsl_deathsensei_statue', tx: 34.4, ty: 10.6, anchor: 'grounded' });
    lights.push({ kind: 'rose', x: 34.4 * TILE, y: 9.6 * TILE });
    props.push({ name: 'dsl_petrified_rose_patch', tx: 35.8, ty: 13.0, anchor: 'grounded' });
    props.push({ name: 'dsl_salt_pillar_figure', tx: 39.8, ty: 13.6, anchor: 'grounded' });
    lootTargets.push({ x: 34, y: 12 });

    // Ruin C (SW Shattered Underworld Rapper & Wine Outpost, x=7..16, y=25..31)
    props.push({ name: 'dsl_deadbeat_dj_booth', tx: 10.4, ty: 27.6, anchor: 'grounded' });
    lights.push({ kind: 'rose', x: 10.4 * TILE, y: 26.6 * TILE });
    props.push({ name: 'dsl_deadbeat_skeleton', tx: 14.4, ty: 27.8, anchor: 'grounded' });
    props.push({ name: 'dsl_wine_chalice_table', tx: 11.4, ty: 31.0, anchor: 'grounded' });
    props.push({ name: 'dsl_crumbled_column', tx: 12.6, ty: 24.4, anchor: 'grounded' });
    props.push({ name: 'dsl_crumbled_column', tx: 19.2, ty: 29.8, anchor: 'grounded' });
    props.push({ name: 'dsl_petrified_rose_patch', tx: 26.4, ty: 31.6, anchor: 'grounded' });
    lootTargets.push({ x: 12, y: 29 });

    // Ruin D (SE Intact Reaper Sanctuary Chapel, x=30..41, y=21..31)
    props.push({ name: 'dsl_scythe_throne_altar', tx: 36.0, ty: 27.2, anchor: 'grounded' });
    lights.push({ kind: 'hero', x: 36.0 * TILE, y: 25.8 * TILE });
    props.push({ name: 'dsl_calli_reaper_statue', tx: 31.6, ty: 25.6, anchor: 'grounded' });
    lights.push({ kind: 'rose', x: 31.6 * TILE, y: 24.2 * TILE });
    props.push({ name: 'dsl_calli_gown_statue', tx: 31.6, ty: 30.8, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 31.6 * TILE, y: 29.4 * TILE });
    props.push({ name: 'dsl_reaper_coffin_chest', tx: 39.2, ty: 23.6, anchor: 'grounded' });
    props.push({ name: 'dsl_obsidian_pew', tx: 37.0, ty: 31.0, anchor: 'grounded' });
    props.push({ name: 'dsl_soul_lantern_post', tx: 40.6, ty: 30.8, anchor: 'grounded' });
    lights.push({ kind: 'rose', x: 40.6 * TILE, y: 29.6 * TILE, groundY: 30.8 * TILE });
    lootTargets.push({ x: 35, y: 29 });

    wallProps.push({ name: 'dsl_wall_skull_crest', tx: 10, ty: 5 });
    wallProps.push({ name: 'dsl_wall_rose_sconce', tx: 30, ty: 20 });
    wallProps.push({ name: 'dsl_wall_rose_sconce', tx: 41, ty: 20 });

    return {
      variant: 'wastes',
      title: '1. 백골 소금 폐허 황무지 (48×38 · DCSS desolation_of_salt 개방 사막 + 4대 산개 미니 폐허)',
      w, h, grid: g, arrival, exits, props, wallProps, floorPads, lights,
      lootTargets,
      chamberCount: 4,
      focusHero: { x: 36.0, y: 26.5 },
      focusExhibit: { x: 34.0, y: 11.0 },
    };
  }

  // --- VARIANT 2: LONG W->E DESERT PILGRIMAGE (56x26 · DCSS nicolae_desolation_pilgrimage) ---
  function buildPilgrimageVariant(rng) {
    const w = 56, h = 26;
    const g = createGrid(w, h, T_ENDLESS);

    // 1. Long Windswept East-West Salt Corridor framed north & south by wavy Endless Salt Dunes!
    for (let x = 3; x <= w - 4; x++) {
      const wTop = Math.round(Math.sin(x * 0.22 + 0.4) * 1.4 + Math.cos(x * 0.11) * 0.9);
      const wBot = Math.round(Math.cos(x * 0.19 + 1.2) * 1.3 + Math.sin(x * 0.13) * 0.8);
      const y0 = Math.max(2, 4 + wTop);
      const y1 = Math.min(h - 3, 21 + wBot);
      for (let y = y0; y <= y1; y++) g[y][x] = T_SALT;
    }
    // Widen East Citadel plateau cleanly so it sits surrounded by open salt flats
    fillRect(g, 38, 4, 52, 21, T_SALT);

    // 2. Landmark 1 (West-Mid, x=12..22, y=7..18): Open-Air Half-Broken Dead Beats Amphitheater Ruin!
    fillRect(g, 13, 8, 21, 17, T_CRYPT);
    fillRect(g, 12, 7, 22, 7, T_WALL);   // Intact North stage backdrop wall
    fillRect(g, 12, 7, 12, 11, T_WALL);  // Broken NW wing wall
    fillRect(g, 22, 7, 22, 11, T_WALL);  // Broken NE wing wall
    fillRect(g, 12, 16, 15, 18, T_WALL); // Broken SW corner bastion
    fillRect(g, 19, 18, 22, 18, T_WALL); // Broken SE corner wall (wide open south/west/east desert access!)

    // 3. Landmark 2 (Center-East, x=25..36, y=5..20): Pure Open-Air Petrified Forest & Salt-Pillar Maze!
    // ZERO walls — only gnarled petrified trees, crumbled columns, Death-sensei, gargoyle, & salt vents!

    // 4. Landmark 3 (Far East, x=39..51, y=6..19): Staggered Shattered Reaper Citadel (2 sealed doors!)
    buildFreestandingChapel(g, 39, 6, 51, 19, T_CRYPT, {
      grateNorth: true,
      grateSouth: true,
      grateWest: true,
      doors: [[39, 13, false], [45, 6, rng() < 0.45]],
    });
    fillRect(g, 43, 10, 48, 15, T_CARPET);

    cleanDesolationTerrain(g);

    const arrival = { x: 6, y: 13 };
    const exits = [
      { x: 4, y: 13, label: 'early' },
      { x: 50, y: 13, label: 'sanctuary' },
    ];
    const props = [];
    const wallProps = [];
    const floorPads = [];
    const lights = [];
    const lootTargets = [];

    // West Open Salt Arrival Flats
    props.push({ name: 'dsl_salt_pillar_figure', tx: 6.4, ty: 9.8, anchor: 'grounded' });
    props.push({ name: 'dsl_bone_ribcage_ruin', tx: 7.4, ty: 18.2, anchor: 'grounded' });
    props.push({ name: 'dsl_soul_lantern_post', tx: 9.6, ty: 12.8, anchor: 'grounded' });
    lights.push({ kind: 'rose', x: 9.6 * TILE, y: 11.6 * TILE, groundY: 12.8 * TILE });

    // Landmark 1: Open-Air Dead Beats Amphitheater Ruin (x=13..21, y=8..17)
    props.push({ name: 'dsl_deadbeat_dj_booth', tx: 17.5, ty: 11.2, anchor: 'grounded' });
    lights.push({ kind: 'rose', x: 17.5 * TILE, y: 10.2 * TILE });
    props.push({ name: 'dsl_deadbeat_skeleton', tx: 14.4, ty: 14.2, anchor: 'grounded' });
    props.push({ name: 'dsl_deadbeat_skeleton', tx: 20.6, ty: 14.2, anchor: 'grounded' });
    props.push({ name: 'dsl_wine_chalice_table', tx: 17.5, ty: 16.4, anchor: 'grounded' });
    props.push({ name: 'dsl_petrified_rose_patch', tx: 14.2, ty: 11.0, anchor: 'grounded' });
    lootTargets.push({ x: 17, y: 14 });

    // Landmark 2: Open-Air Petrified Forest & Salt-Pillar Field (x=25..36, y=5..20)
    props.push({ name: 'dsl_petrified_tree', tx: 27.6, ty: 9.2, anchor: 'grounded' });
    props.push({ name: 'dsl_petrified_tree', tx: 34.4, ty: 8.8, anchor: 'grounded' });
    props.push({ name: 'dsl_petrified_tree', tx: 28.0, ty: 18.8, anchor: 'grounded' });
    props.push({ name: 'dsl_petrified_tree', tx: 35.2, ty: 18.4, anchor: 'grounded' });
    props.push({ name: 'dsl_deathsensei_statue', tx: 31.4, ty: 11.6, anchor: 'grounded' });
    lights.push({ kind: 'rose', x: 31.4 * TILE, y: 10.6 * TILE });
    props.push({ name: 'dsl_gargoyle_perch', tx: 31.4, ty: 17.4, anchor: 'grounded' });
    props.push({ name: 'dsl_crumbled_column', tx: 25.4, ty: 14.0, anchor: 'grounded' });
    props.push({ name: 'dsl_crumbled_column', tx: 36.6, ty: 14.0, anchor: 'grounded' });
    props.push({ name: 'dsl_petrified_rose_patch', tx: 33.4, ty: 14.2, anchor: 'grounded' });
    for (const [vx, vy] of [[10, 16], [24, 10], [29, 14], [36, 10], [36, 17]]) {
      if (isWalkable(g[vy][vx])) {
        floorPads.push({ x: vx, y: vy });
        lights.push({ kind: 'mist', x: (vx + 0.5) * TILE, y: (vy + 0.5) * TILE });
      }
    }
    lootTargets.push({ x: 31, y: 14 });

    // Landmark 3: Far East Shattered Reaper Citadel (x=40..50, y=7..18)
    props.push({ name: 'dsl_scythe_throne_altar', tx: 46.0, ty: 13.6, anchor: 'grounded' });
    lights.push({ kind: 'hero', x: 46.0 * TILE, y: 12.2 * TILE });
    props.push({ name: 'dsl_calli_reaper_statue', tx: 41.6, ty: 11.4, anchor: 'grounded' });
    lights.push({ kind: 'rose', x: 41.6 * TILE, y: 10.0 * TILE });
    props.push({ name: 'dsl_calli_gown_statue', tx: 41.6, ty: 17.8, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 41.6 * TILE, y: 16.4 * TILE });
    props.push({ name: 'dsl_scythe_weapon_rack', tx: 48.2, ty: 9.6, anchor: 'grounded' });
    props.push({ name: 'dsl_reaper_coffin_chest', tx: 45.2, ty: 18.0, anchor: 'grounded' });
    props.push({ name: 'dsl_soul_lantern_post', tx: 49.4, ty: 17.8, anchor: 'grounded' });
    lights.push({ kind: 'rose', x: 49.4 * TILE, y: 16.6 * TILE, groundY: 17.8 * TILE });
    lootTargets.push({ x: 46, y: 16 });

    wallProps.push({ name: 'dsl_wall_skull_crest', tx: 17, ty: 7 });
    wallProps.push({ name: 'dsl_wall_rose_sconce', tx: 14, ty: 7 });
    wallProps.push({ name: 'dsl_wall_rose_sconce', tx: 20, ty: 7 });
    wallProps.push({ name: 'dsl_wall_rose_sconce', tx: 40, ty: 6 });
    wallProps.push({ name: 'dsl_wall_rose_sconce', tx: 50, ty: 6 });

    return {
      variant: 'pilgrimage',
      title: '2. 사신의 소금 순례길 (56×26 · DCSS nicolae_desolation_pilgrimage 서→동 3대 폐허 순례 사막)',
      w, h, grid: g, arrival, exits, props, wallProps, floorPads, lights,
      lootTargets,
      chamberCount: 4,
      focusHero: { x: 46.0, y: 13.0 },
      focusExhibit: { x: 24.0, y: 13.0 },
    };
  }

  // --- VARIANT 3: HALF-COLLAPSED GREAT CATHEDRAL & PETRIFIED GROVE (46x40 · DCSS nicolae_desolation_temple) ---
  function buildSanctumVariant(rng) {
    const w = 46, h = 40;
    const g = createGrid(w, h, T_ENDLESS);
    const s = Math.floor(rng() * 1000);

    // 1. Irregular Diamond-Oval Endless Salt Basin framing the Ruined Cathedral Complex
    carveEllipse(g, 23.0, 20.0, 20.5, 17.8, T_SALT, 301 + s, 0.12);
    carveEllipse(g, 13.0, 10.0, 9.5, 7.2, T_SALT, 307, 0.10);
    carveEllipse(g, 34.0, 10.0, 9.5, 7.2, T_SALT, 311, 0.10);
    carveEllipse(g, 23.0, 29.0, 17.5, 9.5, T_SALT, 313, 0.10);
    carveEllipse(g, 34.5, 31.5, 8.8, 6.2, T_SALT, 319, 0.08); // Clean walkable salt buffer around SE cathedral corner!

    // 2. North-Central Sculpted Ruined Colonnade Arch Piers (asymmetric broken temple forecourt!)
    fillRect(g, 15, 6, 17, 6, T_WALL); // Broken NW L-arch lintel
    fillRect(g, 15, 6, 15, 8, T_WALL);
    fillRect(g, 24, 6, 26, 6, T_WALL); // Broken NE L-arch lintel
    fillRect(g, 26, 6, 26, 8, T_WALL);
    fillRect(g, 16, 12, 17, 12, T_WALL); // Low weathered forecourt plinth W
    fillRect(g, 24, 12, 25, 12, T_WALL); // Low weathered forecourt plinth E

    // 3. South Asymmetric Half-Collapsed Underworld Great Cathedral (x=7..38, y=17..35)
    // West Transept (x=7..16, y=18..30): WRECKED & half-buried in drifting white salt!
    fillRect(g, 8, 19, 16, 29, T_CRYPT);
    carveEllipse(g, 10.5, 25.5, 4.5, 3.8, T_SALT, 331, 0.14); // Salt drift pouring through shattered west wall!
    fillRect(g, 7, 18, 14, 18, T_WALL); // Broken north nave wall
    fillRect(g, 7, 18, 7, 22, T_WALL);  // Broken NW wall stub
    fillRect(g, 7, 28, 7, 30, T_WALL);  // Broken SW wall stub (wide breach at west!)
    fillRect(g, 7, 30, 15, 30, T_WALL); // South wrecked nave wall

    // Central & East Intact Cathedral Nave + South Apse (x=17..37, y=17..34): INTACT obsidian + gothic grates!
    buildFreestandingChapel(g, 17, 17, 37, 34, T_CRYPT, {
      grateNorth: true,
      grateEast: true,
      grateSouth: true,
      doors: [
        [20, 17, rng() < 0.45], // North Nave Grand Entrance H-door
        [17, 24, rng() < 0.5],  // West Breached Transept V-door
      ],
    });
    // Inner gothic crypt grate dividing East Armory Side-Chapel (x=30..36, y=18..33) with clean obsidian T-junctions!
    for (let y = 18; y <= 33; y++) g[y][29] = T_GRATE;
    g[17][29] = T_WALL; g[18][29] = T_WALL; g[22][29] = T_WALL;
    g[28][29] = T_WALL; g[33][29] = T_WALL; g[34][29] = T_WALL;
    g[25][29] = T_DOOR_C; // Sealed V-door into East Scythe Side-Chapel!

    // Localized Calliope Crimson Altar Rug centered cleanly in Central Nave Sanctuary (x=20..26, y=23..29)
    fillRect(g, 20, 23, 26, 29, T_CARPET);

    cleanDesolationTerrain(g);

    const arrival = { x: 10, y: 10 };
    const exits = [
      { x: 8, y: 9, label: 'early' },
      { x: 23, y: 32, label: 'sanctuary' },
    ];
    const props = [];
    const wallProps = [];
    const floorPads = [];
    const lights = [];
    const lootTargets = [];

    // NW Salt Dunes Arrival & Colonnade Approach
    props.push({ name: 'dsl_salt_pillar_figure', tx: 12.6, ty: 8.6, anchor: 'grounded' });
    props.push({ name: 'dsl_bone_ribcage_ruin', tx: 9.8, ty: 14.2, anchor: 'grounded' });
    props.push({ name: 'dsl_crumbled_column', tx: 18.6, ty: 10.0, anchor: 'grounded' });
    props.push({ name: 'dsl_crumbled_column', tx: 22.8, ty: 10.0, anchor: 'grounded' });
    props.push({ name: 'dsl_soul_lantern_post', tx: 20.5, ty: 15.6, anchor: 'grounded' });
    lights.push({ kind: 'rose', x: 20.5 * TILE, y: 14.4 * TILE, groundY: 15.6 * TILE });

    // NE Petrified Forest Grove (homage to nicolae_desolation_temple NE tree garden!)
    props.push({ name: 'dsl_petrified_tree', tx: 30.8, ty: 9.2, anchor: 'grounded' });
    props.push({ name: 'dsl_petrified_tree', tx: 38.2, ty: 10.2, anchor: 'grounded' });
    props.push({ name: 'dsl_petrified_tree', tx: 33.4, ty: 14.6, anchor: 'grounded' });
    props.push({ name: 'dsl_deathsensei_statue', tx: 34.8, ty: 10.6, anchor: 'grounded' });
    lights.push({ kind: 'rose', x: 34.8 * TILE, y: 9.6 * TILE });
    props.push({ name: 'dsl_petrified_rose_patch', tx: 30.2, ty: 13.8, anchor: 'grounded' });
    props.push({ name: 'dsl_petrified_rose_patch', tx: 37.6, ty: 14.4, anchor: 'grounded' });
    lootTargets.push({ x: 34, y: 12 });

    // West Wrecked & Salt-Buried Transept (x=8..16, y=19..29)
    props.push({ name: 'dsl_deadbeat_dj_booth', tx: 11.4, ty: 22.0, anchor: 'grounded' });
    lights.push({ kind: 'rose', x: 11.4 * TILE, y: 21.0 * TILE });
    props.push({ name: 'dsl_deadbeat_skeleton', tx: 15.2, ty: 22.2, anchor: 'grounded' });
    props.push({ name: 'dsl_wine_chalice_table', tx: 12.2, ty: 29.0, anchor: 'grounded' });
    props.push({ name: 'dsl_petrified_tree', tx: 9.2, ty: 27.6, anchor: 'grounded' });
    lootTargets.push({ x: 13, y: 25 });

    // Central Intact Cathedral Sanctuary (x=18..28, y=18..33) — 100% symmetric Calliope twin shrine!
    props.push({ name: 'dsl_scythe_throne_altar', tx: 23.5, ty: 26.8, anchor: 'grounded' });
    lights.push({ kind: 'hero', x: 23.5 * TILE, y: 25.4 * TILE });
    props.push({ name: 'dsl_calli_reaper_statue', tx: 19.1, ty: 24.6, anchor: 'grounded' });
    lights.push({ kind: 'rose', x: 19.1 * TILE, y: 23.2 * TILE });
    props.push({ name: 'dsl_calli_gown_statue', tx: 27.9, ty: 24.6, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 27.9 * TILE, y: 23.2 * TILE });
    props.push({ name: 'dsl_obsidian_pew', tx: 20.6, ty: 20.6, anchor: 'grounded' });
    props.push({ name: 'dsl_obsidian_pew', tx: 26.4, ty: 20.6, anchor: 'grounded' });
    props.push({ name: 'dsl_reaper_coffin_chest', tx: 19.6, ty: 32.0, anchor: 'grounded' });
    props.push({ name: 'dsl_soul_lantern_post', tx: 27.4, ty: 32.0, anchor: 'grounded' });
    lights.push({ kind: 'rose', x: 27.4 * TILE, y: 30.8 * TILE, groundY: 32.0 * TILE });
    lootTargets.push({ x: 23, y: 30 });

    // East Intact Scythe & Gargoyle Side-Chapel (x=30..36, y=18..33)
    props.push({ name: 'dsl_scythe_weapon_rack', tx: 33.4, ty: 21.8, anchor: 'grounded' });
    lights.push({ kind: 'rose', x: 33.4 * TILE, y: 21.0 * TILE });
    props.push({ name: 'dsl_gargoyle_perch', tx: 33.4, ty: 27.4, anchor: 'grounded' });
    props.push({ name: 'dsl_reaper_coffin_chest', tx: 33.4, ty: 32.0, anchor: 'grounded' });
    lootTargets.push({ x: 33, y: 29 });

    // Swirling Salt-Cloud Vents
    for (const [vx, vy] of [[20, 10], [27, 13], [14, 26], [23, 22]]) {
      if (isWalkable(g[vy][vx]) && !isDoor(g[vy][vx])) {
        floorPads.push({ x: vx, y: vy });
        lights.push({ kind: 'mist', x: (vx + 0.5) * TILE, y: (vy + 0.5) * TILE });
      }
    }

    wallProps.push({ name: 'dsl_wall_skull_crest', tx: 11, ty: 18 });
    wallProps.push({ name: 'dsl_wall_rose_sconce', tx: 18, ty: 17 });
    wallProps.push({ name: 'dsl_wall_rose_sconce', tx: 36, ty: 17 });

    return {
      variant: 'sanctum',
      title: '3. 무너진 명계 대성당 폐허 (46×40 · DCSS nicolae_desolation_temple 반파 대성당 + 석화 숲)',
      w, h, grid: g, arrival, exits, props, wallProps, floorPads, lights,
      lootTargets,
      chamberCount: 4,
      focusHero: { x: 24.0, y: 26.5 },
      focusExhibit: { x: 33.0, y: 12.0 },
    };
  }

  function buildMap(variant, seed) {
    const rng = makeRng(`${variant}::${seed}`);
    let m;
    if (variant === 'pilgrimage') m = buildPilgrimageVariant(rng);
    else if (variant === 'sanctum') m = buildSanctumVariant(rng);
    else m = buildWastesVariant(rng);

    const targets = [...m.exits, ...m.lootTargets];
    m.audit = auditConnectivity(m.grid, m.arrival, targets);
    m.seed = seed;
    return m;
  }

  // =========================================================================
  // 16-bit Endless Salt Dunes + Unified 4-Way 6.3 Wall Autotiler + PixelCore Light
  // =========================================================================
  function drawCodeFallbackProp(ctx, name, cx, bottomY) {
    ctx.fillStyle = '#362c40';
    ctx.fillRect(Math.round(cx - 12), Math.round(bottomY - 22), 24, 20);
    ctx.strokeStyle = '#ff88b0';
    ctx.strokeRect(Math.round(cx - 11.5), Math.round(bottomY - 21.5), 23, 19);
  }

  function drawGroundedShadow(ctx, cx, bottomY, rw) {
    const hw = Math.max(8, Math.round(rw * 0.44));
    ctx.fillStyle = 'rgba(20, 14, 28, 0.42)';
    ctx.fillRect(Math.round(cx - hw), Math.round(bottomY - 3), hw * 2, 4);
    ctx.fillStyle = 'rgba(20, 14, 28, 0.20)';
    ctx.fillRect(Math.round(cx - hw - 2), Math.round(bottomY - 1), (hw + 2) * 2, 3);
  }

  function drawDoorTile(ctx, baseCanvas, tx, ty, isOpen, isVert) {
    const px = tx * TILE, py = ty * TILE;
    const key = isOpen ? 'door_reaper_open' : 'door_reaper_closed';
    const img = window.getDesolationForge ? window.getDesolationForge(key) : null;
    const vwall = window.getDesolationForge ? window.getDesolationForge(`wall_vert_${(tx + ty) % 3}`) : null;

    if (img && typeof HoloPortalDoorFit !== 'undefined') {
      HoloPortalDoorFit.drawFittedDoor(ctx, baseCanvas, tx, ty, img, { isVert, isOpen, vimg: vwall });
      return;
    }
    if (img) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, px + Math.round((TILE - img.naturalWidth) / 2), py + (TILE - img.naturalHeight));
    } else {
      ctx.fillStyle = isOpen ? '#231b2e' : '#4a2640';
      ctx.fillRect(px + 2, py + 1, 28, 30);
      ctx.fillStyle = '#ff88b0';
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
    const useForge = window.DESOLATION_FORGE_ENABLED !== false;

    // 1. Endless Wind-Carved Crystalline Salt Dunes + Walkable Salt Flats + Ruined Crypt Stone
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = grid[y][x];
        const px = x * TILE, py = y * TILE;
        if (t === T_ENDLESS) {
          const sx = (x & 7) * TILE, sy = (y & 7) * TILE;
          ctx.drawImage(floors.duneSheet, sx, sy, TILE, TILE, px, py, TILE, TILE);
          // Organic wind-sculpted dune slope where Endless Salt meets walkable salt!
          const openS = y + 1 < h && grid[y + 1][x] !== T_ENDLESS;
          const openN = y > 0 && grid[y - 1][x] !== T_ENDLESS;
          const openW = x > 0 && grid[y][x - 1] !== T_ENDLESS;
          const openE = x + 1 < w && grid[y][x + 1] !== T_ENDLESS;
          if (openS) {
            for (let i = 0; i < TILE; i += 2) {
              const d = 4 + ((hash2(x * 16 + i, y, 401) & 3));
              ctx.fillStyle = '#c8bed4'; ctx.fillRect(px + i, py + TILE - d, 2, 2);
              ctx.fillStyle = '#a69ab4'; ctx.fillRect(px + i, py + TILE - d + 2, 2, Math.max(1, d - 3));
              ctx.fillStyle = '#857994'; ctx.fillRect(px + i, py + TILE - 1, 2, 1);
            }
          }
          if (openN) {
            for (let i = 0; i < TILE; i += 2) {
              const d = 2 + (hash2(x * 16 + i, y, 409) & 1);
              ctx.fillStyle = '#f5f1fa'; ctx.fillRect(px + i, py, 2, d);
              ctx.fillStyle = '#cfc6db'; ctx.fillRect(px + i, py + d, 2, 1);
            }
          }
          if (openW) {
            for (let j = 0; j < TILE; j += 2) {
              const d = 2 + (hash2(x, y * 16 + j, 419) & 1);
              ctx.fillStyle = '#ede7f5'; ctx.fillRect(px, py + j, d, 2);
              ctx.fillStyle = '#bab0c7'; ctx.fillRect(px + d, py + j, 1, 2);
            }
          }
          if (openE) {
            for (let j = 0; j < TILE; j += 2) {
              const d = 3 + (hash2(x, y * 16 + j, 421) & 2);
              ctx.fillStyle = '#b4a8c2'; ctx.fillRect(px + TILE - d, py + j, d - 1, 2);
              ctx.fillStyle = '#8b7f9a'; ctx.fillRect(px + TILE - 1, py + j, 1, 2);
            }
          }
        } else if (t === T_SALT) {
          ctx.drawImage(floors.salt32[hash2(x, y, 29) % floors.salt32.length], px, py);
          // Delicate pixel-dithered diagonal wind-blown salt wisps (ZERO 32x32 square boundary steps!)
          const panWave = Math.sin(x * 0.27 + y * 0.21) + Math.cos(x * 0.15 - y * 0.25);
          if (panWave > 0.65) {
            ctx.fillStyle = 'rgba(232, 226, 242, 0.22)';
            for (let wi = 0; wi < 4; wi++) {
              const wh = hash2(x * 7 + wi, y * 13 + wi, 733);
              ctx.fillRect(px + 2 + (wh % 22), py + 3 + ((wh >>> 5) % 25), 5 + (wh & 3), 1);
            }
          }
          // Scalloped wind-blown pale salt drifts spilling naturally from adjacent Endless Salt Dunes!
          const endN = y > 0 && grid[y - 1][x] === T_ENDLESS;
          const endS = y + 1 < h && grid[y + 1][x] === T_ENDLESS;
          const endW = x > 0 && grid[y][x - 1] === T_ENDLESS;
          const endE = x + 1 < w && grid[y][x + 1] === T_ENDLESS;
          if (endN) {
            for (let i = 0; i < TILE; i += 2) {
              const drift = 4 + (hash2(x * 16 + i, y, 503) % 6);
              ctx.fillStyle = 'rgba(236, 230, 245, 0.44)'; ctx.fillRect(px + i, py, 2, Math.max(2, drift - 2));
              ctx.fillStyle = 'rgba(222, 214, 234, 0.22)'; ctx.fillRect(px + i, py + Math.max(2, drift - 2), 2, 2);
            }
          }
          if (endS) {
            for (let i = 0; i < TILE; i += 2) {
              const drift = 3 + (hash2(x * 16 + i, y, 509) % 4);
              ctx.fillStyle = 'rgba(232, 226, 242, 0.34)'; ctx.fillRect(px + i, py + TILE - drift, 2, drift);
            }
          }
          if (endW) {
            for (let j = 0; j < TILE; j += 2) {
              const drift = 3 + (hash2(x, y * 16 + j, 521) % 5);
              ctx.fillStyle = 'rgba(232, 226, 242, 0.36)'; ctx.fillRect(px, py + j, drift, 2);
            }
          }
          if (endE) {
            for (let j = 0; j < TILE; j += 2) {
              const drift = 3 + (hash2(x, y * 16 + j, 523) % 5);
              ctx.fillStyle = 'rgba(224, 216, 236, 0.30)'; ctx.fillRect(px + TILE - drift, py + j, drift, 2);
            }
          }
        } else if (t === T_CRYPT || t === T_WALL || t === T_GRATE) {
          ctx.drawImage(floors.crypt32[hash2(x, y, 37) % floors.crypt32.length], px, py);
          // Organic wind-blown salt dust lapping across breached ruin edges where T_CRYPT meets open T_SALT!
          if (t === T_CRYPT) {
            const saltN = y > 0 && grid[y - 1][x] === T_SALT;
            const saltS = y + 1 < h && grid[y + 1][x] === T_SALT;
            const saltW = x > 0 && grid[y][x - 1] === T_SALT;
            const saltE = x + 1 < w && grid[y][x + 1] === T_SALT;
            if (saltN) {
              for (let i = 0; i < TILE; i += 2) {
                const d = 2 + (hash2(x * 16 + i, y, 601) % 5);
                ctx.fillStyle = 'rgba(164, 152, 178, 0.56)'; ctx.fillRect(px + i, py, 2, d);
              }
            }
            if (saltS) {
              for (let i = 0; i < TILE; i += 2) {
                const d = 2 + (hash2(x * 16 + i, y, 607) % 5);
                ctx.fillStyle = 'rgba(164, 152, 178, 0.50)'; ctx.fillRect(px + i, py + TILE - d, 2, d);
              }
            }
            if (saltW) {
              for (let j = 0; j < TILE; j += 2) {
                const d = 2 + (hash2(x, y * 16 + j, 613) % 5);
                ctx.fillStyle = 'rgba(164, 152, 178, 0.54)'; ctx.fillRect(px, py + j, d, 2);
              }
            }
            if (saltE) {
              for (let j = 0; j < TILE; j += 2) {
                const d = 2 + (hash2(x, y * 16 + j, 617) % 5);
                ctx.fillStyle = 'rgba(164, 152, 178, 0.50)'; ctx.fillRect(px + TILE - d, py + j, d, 2);
              }
            }
          }
        } else if (isDoor(t)) {
          const carpetRun =
            (x > 0 && x + 1 < w && (grid[y][x - 1] === T_CARPET || grid[y][x + 1] === T_CARPET)) ||
            (y > 0 && y + 1 < h && (grid[y - 1][x] === T_CARPET || grid[y + 1][x] === T_CARPET));
          const arr = carpetRun ? floors.carpet32 : floors.crypt32;
          ctx.drawImage(arr[hash2(x, y, 37) % arr.length], px, py);
        } else if (t === T_CARPET) {
          ctx.drawImage(floors.carpet32[hash2(x, y, 53) % floors.carpet32.length], px, py);
          const gold = '#f0c665';
          const rose = '#ff80ab';
          const borderEdge = (nt) => nt !== T_CARPET && !isSolid(nt) && !isDoor(nt);
          if (y > 0 && borderEdge(grid[y - 1][x])) {
            ctx.fillStyle = gold; ctx.fillRect(px, py + 1, TILE, 1);
            ctx.fillStyle = rose; ctx.fillRect(px, py + 2, TILE, 1);
          }
          if (y + 1 < h && borderEdge(grid[y + 1][x])) {
            ctx.fillStyle = rose; ctx.fillRect(px, py + TILE - 3, TILE, 1);
            ctx.fillStyle = gold; ctx.fillRect(px, py + TILE - 2, TILE, 1);
          }
          if (x > 0 && borderEdge(grid[y][x - 1])) {
            ctx.fillStyle = gold; ctx.fillRect(px + 1, py, 1, TILE);
            ctx.fillStyle = rose; ctx.fillRect(px + 2, py, 1, TILE);
          }
          if (x + 1 < w && borderEdge(grid[y][x + 1])) {
            ctx.fillStyle = rose; ctx.fillRect(px + TILE - 3, py, 1, TILE);
            ctx.fillStyle = gold; ctx.fillRect(px + TILE - 2, py, 1, TILE);
          }
        }
      }
    }

    // 2. Floor AO shadows cast south & east from dark gothic walls
    for (let y = 1; y < h; y++) {
      for (let x = 1; x < w; x++) {
        const t = grid[y][x];
        if (isSolid(t)) continue;
        const px = x * TILE, py = y * TILE;
        const upWall = grid[y - 1][x] === T_WALL || grid[y - 1][x] === T_GRATE;
        const leftWall = grid[y][x - 1] === T_WALL || grid[y][x - 1] === T_GRATE;
        if (upWall) {
          ctx.fillStyle = 'rgba(20, 14, 28, 0.36)'; ctx.fillRect(px, py, TILE, 5);
          ctx.fillStyle = 'rgba(20, 14, 28, 0.16)'; ctx.fillRect(px, py + 5, TILE, 3);
        }
        if (leftWall) {
          ctx.fillStyle = 'rgba(20, 14, 28, 0.22)'; ctx.fillRect(px, py, 4, TILE);
        }
      }
    }

    // 3. Flat Walkable DCSS Salt-Cloud Mist Fissure Vents ('cloud_type=salt')
    for (const fp of map.floorPads) {
      const px = fp.x * TILE, py = fp.y * TILE;
      const img = useForge && window.getDesolationForge('dsl_salt_mist_vent');
      if (img) {
        ctx.drawImage(img, px + Math.round((TILE - img.naturalWidth) / 2), py + Math.round((TILE - img.naturalHeight) / 2));
      } else {
        ctx.fillStyle = '#d4c8d8'; ctx.fillRect(px + 5, py + 5, 22, 22);
        ctx.fillStyle = '#ff80ab'; ctx.fillRect(px + 12, py + 12, 8, 8);
      }
    }

    // 4. Unified 4-Way 6.3 Gothic Salt-Ruin Wall Autotiler (ZERO flat yellow bars, ZERO double cornice!)
    const drawRotatedHorizCap = (img, px, py) => {
      ctx.save();
      ctx.translate(px + TILE / 2, py + TILE / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.drawImage(img, -TILE / 2, -TILE / 2);
      ctx.restore();
    };

    const buildWallParts = () => {
      const wvs = [0, 1, 2].map(i => useForge && window.getDesolationForge(`wall_vert_${i}`));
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

        const cT = document.createElement('canvas'); cT.width = TILE; cT.height = 4;
        const ct = cT.getContext('2d'); ct.imageSmoothingEnabled = false;
        ct.translate(TILE, 0); ct.rotate(Math.PI / 2); ct.drawImage(cL, 0, 0);
        edgeT.push(cT);

        const cB = document.createElement('canvas'); cB.width = TILE; cB.height = 4;
        const cb = cB.getContext('2d'); cb.imageSmoothingEnabled = false;
        cb.translate(TILE, 0); cb.rotate(Math.PI / 2); cb.drawImage(cR, 0, 0);
        edgeB.push(cB);
      }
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
      ctx.fillStyle = '#181320';
      ctx.fillRect(cx, cy, 4, 4);
      ctx.fillStyle = '#b5842a';
      ctx.fillRect(cx + 1, cy + 1, 2, 2);
      ctx.fillStyle = '#f0c665';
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
          if (wallParts) {
            ctx.drawImage(wallParts.deck[didx], 0, 0, TILE, WALL_TOP, px, py, TILE, WALL_TOP);
            if (!upBar) ctx.drawImage(wallParts.edgeT[vidx], px, py);
            if (!leftBar) ctx.drawImage(wallParts.edgeL[vidx], 0, 0, 4, WALL_TOP, px, py, 4, WALL_TOP);
            if (!rightBar) ctx.drawImage(wallParts.edgeR[vidx], 0, 0, 4, WALL_TOP, px + TILE - 4, py, 4, WALL_TOP);
            if (!upBar && !leftBar) drawCornerCap(px, py, true, false, false, false);
            if (!upBar && !rightBar) drawCornerCap(px + TILE - 4, py, false, true, false, false);
            // Seal inner concave SW/SE corners where vertical walls meet horizontal south front walls!
            if (upBar && leftBar && !isBarrier(x - 1, y - 1)) drawCornerCap(px, py, false, false, false, true);
            if (upBar && rightBar && !isBarrier(x + 1, y - 1)) drawCornerCap(px + TILE - 4, py, false, false, true, false);
          } else {
            ctx.fillStyle = '#292131'; ctx.fillRect(px, py, TILE, WALL_TOP);
          }

          if (t === T_GRATE) {
            const gf = useForge && window.getDesolationForge(`wall_grate_face_${vidx}`);
            if (gf) ctx.drawImage(gf, px, py + WALL_TOP);
            else { ctx.fillStyle = '#3b2b42'; ctx.fillRect(px, py + WALL_TOP, TILE, WALL_H); }
          } else {
            const wf = useForge && window.getDesolationForge(`wall_salt_ruin_${vidx}`);
            if (wf) ctx.drawImage(wf, px, py + WALL_TOP);
            else { ctx.fillStyle = '#32283c'; ctx.fillRect(px, py + WALL_TOP, TILE, WALL_H); }
          }
          ctx.fillStyle = '#181320';
          if (!leftBar) ctx.fillRect(px, py + WALL_TOP, 1, WALL_H);
          if (!rightBar) ctx.fillRect(px + TILE - 1, py + WALL_TOP, 1, WALL_H);
        } else {
          if (t === T_GRATE) {
            const gv = useForge && window.getDesolationForge(`wall_grate_vert_${y % 3}`);
            if (gv) {
              if (horizParapet) drawRotatedHorizCap(gv, px, py);
              else ctx.drawImage(gv, px, py);
            } else { ctx.fillStyle = '#33243b'; ctx.fillRect(px, py, TILE, TILE); }
          } else if (wallParts) {
            ctx.drawImage(wallParts.deck[didx], px, py);
            if (!upBar) ctx.drawImage(wallParts.edgeT[vidx], px, py);
            if (!downBar && !southIsVertDoor) ctx.drawImage(wallParts.edgeB[vidx], px, py + TILE - 4);
            if (!leftBar) ctx.drawImage(wallParts.edgeL[vidx], px, py);
            if (!rightBar) ctx.drawImage(wallParts.edgeR[vidx], px + TILE - 4, py);

            if (!upBar && !leftBar) drawCornerCap(px, py, true, false, false, false);
            if (!upBar && !rightBar) drawCornerCap(px + TILE - 4, py, false, true, false, false);
            // Seal inner concave SW/SE corners where vertical walls meet horizontal south front walls!
            if (upBar && leftBar && !isBarrier(x - 1, y - 1)) drawCornerCap(px, py, false, false, false, true);
            if (upBar && rightBar && !isBarrier(x + 1, y - 1)) drawCornerCap(px + TILE - 4, py, false, false, true, false);
            if (!downBar && !southIsVertDoor && !leftBar) drawCornerCap(px, py + TILE - 4, false, false, true, false);
            if (!downBar && !southIsVertDoor && !rightBar) drawCornerCap(px + TILE - 4, py + TILE - 4, false, false, false, true);

            if (upBar && leftBar && !isBarrier(x - 1, y - 1)) drawCornerCap(px, py, false, false, false, true);
            if (upBar && rightBar && !isBarrier(x + 1, y - 1)) drawCornerCap(px + TILE - 4, py, false, false, true, false);
            if (downBar && leftBar && !isBarrier(x - 1, y + 1)) drawCornerCap(px, py + TILE - 4, false, true, false, false);
            if (downBar && rightBar && !isBarrier(x + 1, y + 1)) drawCornerCap(px + TILE - 4, py + TILE - 4, true, false, false, false);
          } else {
            ctx.fillStyle = '#251e2e'; ctx.fillRect(px, py, TILE, TILE);
          }
        }
      }
    }

    // 5. Wall-Mounted Skull Crowns & Rose Candle Sconces
    const dynamicLights = [...map.lights];
    for (const wp of map.wallProps) {
      const tx0 = Math.floor(wp.tx);
      if (tx0 < 0 || wp.ty < 0 || tx0 >= w || wp.ty + 1 >= h) continue;
      if (grid[wp.ty][tx0] !== T_WALL || isSolid(grid[wp.ty + 1][tx0])) continue;
      const centerX = tx0 * TILE + TILE / 2;
      const py = wp.ty * TILE + WALL_TOP;
      const img = useForge && window.getDesolationForge(wp.name);
      if (img) {
        ctx.drawImage(img, Math.round(centerX - img.naturalWidth / 2), py + Math.round((WALL_H - img.naturalHeight) / 2));
      }
      if (wp.name === 'dsl_wall_rose_sconce') {
        dynamicLights.push({ kind: 'sconce', x: centerX, y: py + 9 });
      }
    }

    // 6. D-1 Gothic Reaper Double Doors (HoloPortalDoorFit 0px seal!)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = grid[y][x];
        if (!isDoor(t)) continue;
        const isOpen = doorsForcedOpen !== null ? doorsForcedOpen : (t === T_DOOR_O);
        const isVert = isVertDoorAt(x, y);
        drawDoorTile(ctx, c, x, y, isOpen, isVert);
      }
    }

    // 7. Desolation Return Stone Arches ONLY (`exit_desolation_holo` <) — ZERO duplicate entry portal inside!
    for (const ex of map.exits) {
      const px = ex.x * TILE, py = ex.y * TILE;
      const img = useForge && window.getDesolationForge('exit_desolation_holo');
      if (img) ctx.drawImage(img, px + Math.round((TILE - img.naturalWidth) / 2), py + Math.round((TILE - img.naturalHeight) / 2));
      else { ctx.fillStyle = '#f0c665'; ctx.fillRect(px + 4, py + 4, 24, 24); }
    }

    // 8. Depth-sorted Mori Calliope / Death-sensei / Dead Beats & Desolation Props
    const sortedProps = [...map.props].sort((a, b) => a.ty - b.ty);
    for (const p of sortedProps) {
      const cx = Math.round(p.tx * TILE);
      const by = Math.round(p.ty * TILE);
      const img = useForge && window.getDesolationForge(p.name);
      drawGroundedShadow(ctx, cx, by, img ? img.naturalWidth : 28);
      if (img) ctx.drawImage(img, Math.round(cx - img.naturalWidth / 2), Math.round(by - img.naturalHeight));
      else drawCodeFallbackProp(ctx, p.name, cx, by);
    }

    // 9. PixelCore 2D Computed Pale Twilight Salt-Desert Atmosphere + Rose-Crimson Underworld Lanterns
    if (typeof HoloPixelLight !== 'undefined') {
      const tileMask = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const t = grid[y][x];
          if (t === T_ENDLESS) tileMask[y * w + x] = 0; // Keep endless pale crystalline salt luminous!
          else if (t === T_WALL || t === T_GRATE) tileMask[y * w + x] = 1;
          else tileMask[y * w + x] = 2;
        }
      }

      const points = [];
      const spots = [];

      for (const ex of map.exits) {
        points.push({ x: (ex.x + 0.5) * TILE, y: (ex.y + 0.5) * TILE, rx: 96, ry: 78, color: [255, 236, 186], intensity: 0.72, soft: true });
      }

      const seen = new Set();
      for (const l of dynamicLights) {
        const lk = `${l.kind}:${Math.round(l.x)},${Math.round(l.y)}`;
        if (seen.has(lk)) continue;
        seen.add(lk);
        if (l.kind === 'hero') {
          spots.push({
            sx: l.x, sy: l.y - 80, tx: l.x, ty: l.y + 26,
            rNear: 14, rFar: 82, color: [255, 134, 184], intensity: 0.88,
            coreWidth: 0.36, coreIntensity: 0.42, coreColor: [255, 232, 242],
          });
          points.push({ x: l.x, y: l.y + 8, rx: 152, ry: 118, color: [242, 102, 156], intensity: 0.72, soft: true });
        } else if (l.kind === 'rose') {
          points.push({ x: l.x, y: l.groundY || (l.y + 20), rx: 108, ry: 84, color: [255, 124, 174], intensity: 0.64, soft: true });
        } else if (l.kind === 'gold') {
          points.push({ x: l.x, y: l.y + 8, rx: 94, ry: 76, color: [252, 206, 122], intensity: 0.62, soft: true });
        } else if (l.kind === 'mist') {
          points.push({ x: l.x, y: l.y, rx: 66, ry: 54, color: [232, 214, 246], intensity: 0.46, soft: true });
        } else if (l.kind === 'sconce') {
          points.push({ x: l.x, y: l.y + 16, rx: 86, ry: 68, color: [255, 146, 176], intensity: 0.68, soft: true });
        }
      }

      HoloPixelLight.applyComputedLightMap(ctx, {
        bounds: { x: 0, y: 0, w: c.width, h: c.height },
        ambient: [0.69, 0.64, 0.75],
        tileMask,
        tileCols: w,
        tileRows: h,
        tileSize: TILE,
        wallLightGain: 0.68,
        bayerSteps: 5,
        landBloom: 0.16,
        maxAdd: 0.92,
        points,
        spots,
      });

      for (const l of dynamicLights) {
        if (l.kind === 'rose' && l.groundY) {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 18, 15, ['rgba(255,152,196,0.44)', 'rgba(224,58,110,0.16)'], { blend: 'lighter' });
        } else if (l.kind === 'sconce') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 15, 13, ['rgba(255,168,196,0.38)', 'rgba(224,74,122,0.14)'], { blend: 'lighter' });
        } else if (l.kind === 'mist') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 18, 15, ['rgba(246,238,255,0.34)', 'rgba(210,180,235,0.12)'], { blend: 'lighter' });
        }
      }
      for (const ex of map.exits) {
        HoloPixelLight.drawGlow(ctx, (ex.x + 0.5) * TILE, (ex.y + 0.5) * TILE, 22, 18, ['rgba(255,244,200,0.36)', 'rgba(240,188,108,0.12)'], { blend: 'lighter' });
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

  let currentVariant = params.get('variant') || 'wastes';
  if (!['wastes', 'pilgrimage', 'sanctum'].includes(currentVariant)) currentVariant = 'wastes';
  let currentSeed = params.get('seed') || seedInput.value || 'calli-salt-01';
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

    const loadedCount = Object.keys(window.DESOLATION_FORGE_LOADED_MAP || {}).length;
    const totalCount = (window.DESOLATION_FORGE_NAMES || []).length;
    const a = currentMap.audit;
    const doorState = doorsForcedOpen === null ? '시드 기본' : (doorsForcedOpen ? '전부 열림' : '전부 닫힘');
    statusEl.textContent =
      `${currentMap.title} · 시드 "${currentMap.seed}" · ` +
      `스프라이트 ${loadedCount}/${totalCount} · 황무지 구획 ${currentMap.chamberCount}곳 · ` +
      `BFS ${a.allReached ? 'OK' : 'FAIL'} (${a.reachableCount}칸 · 문밀착 ${a.unsealedDoors.length === 0 ? 'OK' : 'FAIL'} [${a.doorCount}개]) · ` +
      `성당문: ${doorState} · 보기: ${viewMode === 'overview' ? '전체 1×' : '확대 2×'}`;

    window.PORTAL_DESOLATION_FULL_CANVAS = renderedFull;
    window.PORTAL_DESOLATION_STATE = {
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
    currentSeed = seedInput.value.trim() || 'calli-salt-01';
    rebuild();
  });
  document.getElementById('random').addEventListener('click', () => {
    currentSeed = `calli-${Math.random().toString(36).slice(2, 8)}`;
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

  window.verifyDesolationBatch = function (seeds) {
    const variants = ['wastes', 'pilgrimage', 'sanctum'];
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

  (window.loadDesolationForgeSprites ? window.loadDesolationForgeSprites() : Promise.resolve()).then(() => {
    rebuild();
  });
})();
