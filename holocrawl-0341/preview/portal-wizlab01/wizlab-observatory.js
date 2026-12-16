// =========================================================================
// Dr. Sorashina Sopia's Cosmic Wizard Laboratory (DCSS WizLab · Depths/Elf/Vaults)
// 3 Radically Diverse DCSS wizlab.des Cosmic/Arcane Observatory Archetypes:
//   1. moonbase — Organic lunar-cavern crater complex + central crystal Big Bang dome (wizlab_lehudib)
//   2. tower    — Shimmering starwater moat + octagonal double-ring astral observatory (wizlab_iskenderun)
//   3. station  — 5 asymmetric floating orbital experiment pods & skybridges over starwater (wizlab_golubria)
// + HoloWater 'starwater' + Unified 4-Way 6.3 Wall Autotiler + HoloPortalDoorFit + PixelCore 2D Starlight
// =========================================================================
(function () {
  const TILE = 32;
  const WALL_TOP = 6;
  const WALL_H = 26;

  // Tile kinds
  const T_VOID      = 0; // Deep starry lunar bedrock (moonbase)
  const T_STARWATER = 1; // Cosmic nebula starwater sea/pool (HoloWater 'starwater')
  const T_LUNAR     = 2; // Walkable cratered lunar slate / open star-deck paving
  const T_LAB       = 3; // Walkable cosmic-navy & periwinkle observatory lab floor
  const T_CARPET    = 4; // Localized Sopia periwinkle & brass-cyan ceremonial altar rug
  const T_WALL      = 5; // Cosmic observatory carved lunar-stone & titanium wall
  const T_CRYSTAL   = 6; // Translucent cyan-periwinkle cosmic crystal observation wall ('J'/'n')
  const T_DOOR_C    = 7; // Closed D-1 Brass & Cosmic-Navy airlock double door
  const T_DOOR_O    = 8; // Open D-1 Brass & Cosmic-Navy airlock double door

  const isSolid = t => t === T_VOID || t === T_WALL || t === T_CRYSTAL;
  const isDoor = t => t === T_DOOR_C || t === T_DOOR_O;
  const isWalkable = t => t === T_LUNAR || t === T_LAB || t === T_CARPET || isDoor(t);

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
    const str = String(seedStr || 'sopia-lab-01');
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
  // 16-bit Torus-Seamless Deep Lunar Void + Silky Lunar Slate + Cosmic Lab Floor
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

    // 1. Torus-seamless 256x256 Deep Starry Lunar Regolith Crust (for moonbase outer void)
    const S = 256;
    const lunarVoidSheet = mkCanvas(S, S);
    const lctx = lunarVoidSheet.getContext('2d');
    const img = lctx.createImageData(S, S);
    const data = img.data;
    const ramp = [
      [11, 13, 29],
      [16, 19, 41],
      [22, 26, 54],
      [29, 34, 68],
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
        const wv =
          0.50 * Math.sin(tx * 2 + ty) +
          0.30 * Math.cos(tx - ty * 2 + 0.6) +
          0.20 * Math.sin(tx * 3 + ty * 3);
        const norm = Math.max(0, Math.min(1, (wv + 1.0) * 0.5));
        const sc = norm * (ramp.length - 1);
        const bi = Math.floor(sc);
        const fr = sc - bi;
        const th = (bayer4[y & 3][x & 3] + 0.5) / 16;
        const rgb = ramp[Math.min(ramp.length - 1, bi + (fr > th ? 1 : 0))];
        const o = (y * S + x) * 4;
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    lctx.putImageData(img, 0, 0);
    // Subtle crater rings & distant twinkling cosmic dust
    for (let i = 0; i < 18; i++) {
      const h = hash2(i, 71, 911);
      const cx = 14 + (h % (S - 28)), cy = 14 + ((h >>> 8) % (S - 28));
      const r = 5 + (h % 7);
      lctx.strokeStyle = 'rgba(10, 12, 26, 0.55)';
      lctx.beginPath(); lctx.arc(cx, cy, r, 0, TAU); lctx.stroke();
      lctx.strokeStyle = 'rgba(72, 82, 146, 0.30)';
      lctx.beginPath(); lctx.arc(cx + 1, cy + 1, r - 1, 0.6, 2.7); lctx.stroke();
    }
    for (let i = 0; i < 95; i++) {
      const h = hash2(i, 19, 443);
      const sx = h & 255, sy = (h >>> 8) & 255;
      lctx.fillStyle = (h & 3) === 0 ? '#7b85ff' : (h & 3) === 1 ? '#62e9ff' : '#d7defa';
      lctx.fillRect(sx, sy, 1, 1);
    }

    // 2. Walkable Cratered Lunar Slate / Star-Deck Paving (12 seamless variants sharing exact #293059 base!)
    const lunar32 = [];
    for (let v = 0; v < 12; v++) {
      const c = mkCanvas();
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#293059';
      ctx.fillRect(0, 0, TILE, TILE);
      // Soft lunar mineral grain kept inside tile body (ZERO 32x32 square seam!)
      for (let i = 0; i < 30; i++) {
        const h = hash2(i, v, 211);
        const rx = 1 + (h % 27), ry = 1 + ((h >>> 6) % 29);
        const rw = 2 + ((h >>> 12) % 3);
        ctx.fillStyle = (h & 3) === 0 ? '#22284c' : (h & 3) === 1 ? '#323a69' : (h & 3) === 2 ? '#394378' : '#252c52';
        ctx.fillRect(rx, ry, Math.min(rw, TILE - 1 - rx), 1);
      }
      // Occasional tiny lunar micro-crater or fissure (on 5 of 12 variants only!)
      if (v === 1 || v === 5 || v === 9) {
        const ch = hash2(v, 33, 617);
        const cx = 7 + (ch % 16), cy = 7 + ((ch >>> 5) % 16);
        ctx.fillStyle = '#1d2242'; ctx.fillRect(cx, cy, 5, 3);
        ctx.fillStyle = '#3b4680'; ctx.fillRect(cx + 1, cy + 3, 4, 1);
      } else if (v === 3 || v === 8) {
        ctx.fillStyle = '#1e2445';
        ctx.fillRect(6, 13, 8, 1); ctx.fillRect(14, 14, 1, 5);
      }
      // Faint periwinkle/cyan stardust mineral sparkles
      for (let s = 0; s < 2; s++) {
        const sh = hash2(v, 83 + s * 17, 353);
        ctx.fillStyle = s === 0 ? '#6570d9' : '#53c8e6';
        ctx.fillRect(3 + (sh % 26), 3 + ((sh >>> 5) % 26), 1, 1);
      }
      lunar32.push(c);
    }

    // 3. Cosmic-Navy & Periwinkle Observatory Laboratory Stone Slabs (6 crisp variants)
    const lab32 = [];
    for (let v = 0; v < 6; v++) {
      const c = mkCanvas();
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#1d2346';
      ctx.fillRect(0, 0, TILE, TILE);
      ctx.fillStyle = '#131733';
      ctx.fillRect(0, 0, TILE, 1);
      ctx.fillRect(0, 0, 1, TILE);
      ctx.fillRect(0, 16, TILE, 1);
      ctx.fillRect(v & 1 ? 15 : 17, 0, 1, 16);
      ctx.fillRect(v & 1 ? 24 : 8, 16, 1, 16);
      ctx.fillStyle = '#272f5c';
      ctx.fillRect(1, 1, TILE - 2, 1);
      ctx.fillRect(1, 17, TILE - 2, 1);
      for (let i = 0; i < 16; i++) {
        const h = hash2(i, v, 577);
        const rx = 2 + (h % 28), ry = 2 + ((h >>> 6) % 28);
        ctx.fillStyle = (h & 3) === 0 ? '#171c3a' : (h & 3) === 1 ? '#2d376b' : '#414d8f';
        ctx.fillRect(rx, ry, 2, 1);
      }
      // Subtle brass/periwinkle constellation corner stud on alternating observatory tiles
      if (v === 0 || v === 3) {
        ctx.fillStyle = '#6370d6';
        ctx.fillRect(15, 15, 2, 2);
      } else if (v === 2) {
        ctx.fillStyle = '#4bb8d9';
        ctx.fillRect(7, 7, 1, 1);
        ctx.fillRect(23, 23, 1, 1);
      }
      lab32.push(c);
    }

    // 4. Sorashina Sopia Periwinkle-Violet & Brass-Gold Ceremonial Observatory Rug
    const carpet32 = [];
    for (let v = 0; v < 3; v++) {
      const c = mkCanvas();
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#363d94';
      ctx.fillRect(0, 0, TILE, TILE);
      ctx.fillStyle = '#424ab0';
      for (let y = 0; y < TILE; y += 4) ctx.fillRect(0, y, TILE, 1);
      ctx.fillStyle = '#2a307a';
      for (let y = 2; y < TILE; y += 4) ctx.fillRect(0, y, TILE, 1);
      ctx.fillStyle = '#f0c654';
      ctx.fillRect(15, 7, 2, 2);
      ctx.fillRect(15, 23, 2, 2);
      ctx.fillRect(7, 15, 2, 2);
      ctx.fillRect(23, 15, 2, 2);
      if (v === 1) {
        ctx.fillStyle = '#69eeff';
        ctx.fillRect(15, 15, 2, 2);
      }
      carpet32.push(c);
    }

    floorSetsCache = { lunarVoidSheet, lunar32, lab32, carpet32 };
    return floorSetsCache;
  }

  // =========================================================================
  // Grid Carving, Architectural Helpers & Connectivity / Door-Seal Auditors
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

  function carveEllipse(g, cx, cy, rx, ry, tile, salt = 0, crag = 0.12) {
    const h = g.length, w = g[0].length;
    for (let y = Math.max(2, Math.floor(cy - ry - 2)); y <= Math.min(h - 3, Math.ceil(cy + ry + 2)); y++) {
      for (let x = Math.max(2, Math.floor(cx - rx - 2)); x <= Math.min(w - 3, Math.ceil(cx + rx + 2)); x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const jitter = crag > 0 ? (((hash2(x, y, salt) & 255) / 255) - 0.5) * 2 * crag : 0;
        if (dx * dx + dy * dy <= 1.0 + jitter) g[y][x] = tile;
      }
    }
  }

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
            const j = salt ? (((hash2(x, y, salt) & 15) / 15) - 0.5) * 0.25 : 0;
            if (d2 <= r2 + j) g[y][x] = tile;
          }
        }
      }
    }
  }

  // Build an octagonal/chamfered lab pod with 100% ORTHOGONALLY SEALED stepped corners (ZERO diagonal holes!)
  function buildChamferPod(g, x0, y0, x1, y1, floorTile, opts = {}) {
    const cut = opts.cut || 0;
    const h = g.length, w = g[0].length;
    const isInterior = (x, y) => {
      if (x <= x0 || x >= x1 || y <= y0 || y >= y1) return false;
      const dL = x - x0, dR = x1 - x, dT = y - y0, dB = y1 - y;
      return cut <= 0 || (dL + dT > cut + 1 && dR + dT > cut + 1 && dL + dB > cut + 1 && dR + dB > cut + 1);
    };
    // Pass 1: Fill interior floor
    for (let y = y0 + 1; y <= y1 - 1; y++) {
      for (let x = x0 + 1; x <= x1 - 1; x++) {
        if (isInterior(x, y)) g[y][x] = floorTile;
      }
    }
    // Pass 2: 8-connected Moore boundary shell around interior floor -> 100% orthogonally sealed stepped corners!
    for (let y = Math.max(1, y0); y <= Math.min(h - 2, y1); y++) {
      for (let x = Math.max(1, x0); x <= Math.min(w - 2, x1); x++) {
        if (isInterior(x, y)) continue;
        let touches = false;
        for (let dy = -1; dy <= 1 && !touches; dy++) {
          for (let dx = -1; dx <= 1 && !touches; dx++) {
            if (isInterior(x + dx, y + dy)) touches = true;
          }
        }
        if (touches) g[y][x] = T_WALL;
      }
    }
    const pad = Math.max(2, cut + 2);
    if (opts.crystalNorth) for (let x = x0 + pad; x <= x1 - pad; x++) if (g[y0][x] === T_WALL) g[y0][x] = T_CRYSTAL;
    if (opts.crystalSouth) for (let x = x0 + pad; x <= x1 - pad; x++) if (g[y1][x] === T_WALL) g[y1][x] = T_CRYSTAL;
    if (opts.crystalWest)  for (let y = y0 + pad; y <= y1 - pad; y++) if (g[y][x0] === T_WALL) g[y][x0] = T_CRYSTAL;
    if (opts.crystalEast)  for (let y = y0 + pad; y <= y1 - pad; y++) if (g[y][x1] === T_WALL) g[y][x1] = T_CRYSTAL;
    for (const [dx, dy, open] of (opts.doors || [])) {
      g[dy][dx] = open ? T_DOOR_O : T_DOOR_C;
    }
  }

  function encloseLunarPerimeter(g) {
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
            if (nt !== T_VOID && nt !== T_WALL && nt !== T_CRYSTAL) touches = true;
          }
        }
        if (touches) toWall.push([x, y]);
      }
    }
    for (const [x, y] of toWall) g[y][x] = T_WALL;

    // Prune stray 1-tile interior wall teeth (never touching void, crystal, or door!)
    for (let pass = 0; pass < 2; pass++) {
      const prune = [];
      for (let y = 2; y < h - 2; y++) {
        for (let x = 2; x < w - 2; x++) {
          if (g[y][x] !== T_WALL) continue;
          const orth = [g[y - 1][x], g[y + 1][x], g[y][x - 1], g[y][x + 1]];
          if (orth.some(nt => nt === T_VOID || nt === T_CRYSTAL || isDoor(nt))) continue;
          const diag = [g[y - 1][x - 1], g[y - 1][x + 1], g[y + 1][x - 1], g[y + 1][x + 1]];
          if (diag.some(nt => nt === T_VOID)) continue;
          if (orth.filter(nt => isWalkable(nt) || nt === T_STARWATER).length >= 3) prune.push([x, y]);
        }
      }
      for (const [x, y] of prune) g[y][x] = T_LUNAR;
    }
    // Fill isolated 1x1 T_VOID donut holes completely surrounded by T_WALL into solid rock pillars!
    for (let y = 2; y < h - 2; y++) {
      for (let x = 2; x < w - 2; x++) {
        if (g[y][x] !== T_VOID) continue;
        if (g[y - 1][x] === T_WALL && g[y + 1][x] === T_WALL && g[y][x - 1] === T_WALL && g[y][x + 1] === T_WALL) {
          g[y][x] = T_WALL;
        }
      }
    }
  }

  function cleanCrystalWalls(g) {
    const h = g.length, w = g[0].length;
    // Never allow T_CRYSTAL directly touching T_VOID or at T-junctions/corners
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        if (g[y][x] !== T_CRYSTAL) continue;
        const n = g[y - 1][x], s = g[y + 1][x], l = g[y][x - 1], r = g[y][x + 1];
        if (n === T_VOID || s === T_VOID || l === T_VOID || r === T_VOID) {
          g[y][x] = T_WALL;
          continue;
        }
        const bar = nt => nt === T_WALL || nt === T_CRYSTAL || isDoor(nt);
        const horiz = bar(l) && bar(r) && !bar(n) && !bar(s);
        const vert  = bar(n) && bar(s) && !bar(l) && !bar(r);
        if (!horiz && !vert) g[y][x] = T_WALL;
      }
    }
  }

  function auditDoorSeals(g) {
    const h = g.length, w = g[0].length;
    let doorCount = 0;
    const unsealed = [];
    const bar = (x, y) => x >= 0 && y >= 0 && x < w && y < h && (g[y][x] === T_WALL || g[y][x] === T_CRYSTAL || isDoor(g[y][x]));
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
  // 3 RADICALLY DIVERSE DCSS wizlab.des COSMIC OBSERVATORY ARCHETYPES
  // =========================================================================

  // --- VARIANT 1: LEHUDIB'S LUNAR GRAVITY BASE (48x38 · DCSS wizlab_lehudib) ---
  function buildMoonbaseVariant(rng) {
    const w = 48, h = 38;
    const g = createGrid(w, h, T_VOID);
    const s = Math.floor(rng() * 900);

    // 1. Organic Lunar Caverns & Curving Asteroid Corridors
    carveEllipse(g, 9.5, 9.5, 6.2, 5.2, T_LUNAR, 11 + s, 0.14);   // NW Lunar Crater Arrival Bay
    carveEllipse(g, 37.5, 9.5, 6.8, 5.5, T_LUNAR, 19 + s, 0.14);  // NE Physics & Grimoire Cavern
    carveEllipse(g, 10.0, 28.0, 6.5, 5.4, T_LUNAR, 23 + s, 0.14); // SW Starwater Crater Observatory
    carveEllipse(g, 37.5, 28.5, 6.4, 5.2, T_LUNAR, 31 + s, 0.14); // SE Lunar Crystal Vault Grotto
    carveEllipse(g, 24.0, 19.0, 11.5, 9.5, T_LUNAR, 41, 0.10);    // Central Lunar Crater Ring

    // Winding tunnels connecting all 4 outer caverns around the central ring
    carvePath(g, [[10, 10], [16, 10], [23, 8], [32, 9], [37, 10]], 1.9, T_LUNAR, 47);
    carvePath(g, [[9, 12], [8, 19], [10, 27]], 1.8, T_LUNAR, 53);
    carvePath(g, [[38, 12], [40, 19], [38, 27]], 1.8, T_LUNAR, 59);
    carvePath(g, [[12, 29], [23, 31], [35, 29]], 1.9, T_LUNAR, 61);
    carvePath(g, [[12, 19], [17, 19]], 1.5, T_LUNAR, 0);
    carvePath(g, [[30, 19], [36, 19]], 1.5, T_LUNAR, 0);

    // Shimmering cosmic starwater pool inside SW crater grotto (leaving wide walkable rim!)
    carveEllipse(g, 7.5, 29.2, 2.3, 1.8, T_STARWATER, 71, 0.08);
    // Small cosmic crystal fissure pool in NE corner
    carveEllipse(g, 41.2, 7.2, 1.8, 1.4, T_STARWATER, 73, 0.05);

    // Enclose lunar outer caverns FIRST so central crystal dome's stepped corners stay 100% intact!
    encloseLunarPerimeter(g);

    // 2. Central Octagonal Translucent Crystal Big Bang Gravity Dome (x=17..30, y=13..25)!
    buildChamferPod(g, 17, 13, 30, 25, T_LAB, {
      cut: 2,
      crystalNorth: true,
      crystalSouth: true,
      crystalWest: true,
      crystalEast: true,
      doors: [
        [17, 19, rng() < 0.45], // West Dome Airlock V-door
        [24, 13, false],        // North Dome Airlock H-door
        [30, 19, rng() < 0.45], // East Dome Airlock V-door
      ],
    });
    // Localized Sopia periwinkle & gold altar rug ONLY beneath the Big Bang Orrery
    fillRect(g, 21, 16, 26, 20, T_CARPET);

    cleanCrystalWalls(g);

    const arrival = { x: 8, y: 10 };
    const exits = [
      { x: 6, y: 9, label: 'early' },
      { x: 24, y: 23, label: 'sanctuary' },
    ];
    const props = [];
    const wallProps = [];
    const floorPads = [];
    const lights = [];
    const lootTargets = [];

    // NW Lunar Arrival Bay
    props.push({ name: 'wiz_radar_dish_array', tx: 10.8, ty: 8.6, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 10.8 * TILE, y: 7.4 * TILE });
    props.push({ name: 'wiz_meteorite_display', tx: 12.6, ty: 11.4, anchor: 'grounded' });
    props.push({ name: 'wiz_arcane_lamp_post', tx: 7.6, ty: 12.4, anchor: 'grounded' });
    lights.push({ kind: 'lamp', x: 7.6 * TILE, y: 10.8 * TILE, groundY: 12.4 * TILE });
    floorPads.push({ name: 'wiz_transporter_pad', x: 10, y: 12 });
    lights.push({ kind: 'warp', x: 10.5 * TILE, y: 12.5 * TILE });

    // NE Physics & Grimoire Research Cavern (x=33..41, y=7..13)
    props.push({ name: 'wiz_blackboard_physics', tx: 36.4, ty: 8.6, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 36.4 * TILE, y: 7.6 * TILE });
    props.push({ name: 'wiz_arcane_bookcase', tx: 33.4, ty: 11.8, anchor: 'grounded' });
    props.push({ name: 'wiz_spellbook_pedestal', tx: 38.6, ty: 11.6, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 38.6 * TILE, y: 10.4 * TILE });
    props.push({ name: 'wiz_sopicrew_bot', tx: 40.6, ty: 11.8, anchor: 'grounded' });
    lootTargets.push({ x: 36, y: 11 });

    // SW Starwater Crater Observatory (x=6..14, y=25..31)
    props.push({ name: 'wiz_telescope_dome', tx: 12.2, ty: 27.6, anchor: 'grounded' });
    props.push({ name: 'wiz_alchemy_console', tx: 12.6, ty: 31.4, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 12.6 * TILE, y: 30.4 * TILE });
    props.push({ name: 'wiz_lunar_crystal_statue', tx: 7.4, ty: 26.2, anchor: 'grounded' });
    lights.push({ kind: 'magenta', x: 7.4 * TILE, y: 25.0 * TILE });
    lootTargets.push({ x: 11, y: 29 });

    // SE Lunar Crystal Vault Grotto (x=34..41, y=26..31)
    props.push({ name: 'wiz_gravity_dynamo', tx: 36.2, ty: 28.4, anchor: 'grounded' });
    lights.push({ kind: 'magenta', x: 36.2 * TILE, y: 27.2 * TILE });
    props.push({ name: 'wiz_lunar_crystal_statue', tx: 40.4, ty: 27.6, anchor: 'grounded' });
    props.push({ name: 'wiz_starlight_chest', tx: 38.4, ty: 31.4, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 38.4 * TILE, y: 30.6 * TILE });
    floorPads.push({ name: 'wiz_transporter_pad', x: 34, y: 30 });
    lights.push({ kind: 'warp', x: 34.5 * TILE, y: 30.5 * TILE });
    lootTargets.push({ x: 38, y: 29 });

    // Outer Crater Ring Landmarks (N & S approaches)
    props.push({ name: 'wiz_arcane_lamp_post', tx: 21.0, ty: 9.8, anchor: 'grounded' });
    lights.push({ kind: 'lamp', x: 21.0 * TILE, y: 8.2 * TILE, groundY: 9.8 * TILE });
    props.push({ name: 'wiz_arcane_lamp_post', tx: 27.0, ty: 9.8, anchor: 'grounded' });
    lights.push({ kind: 'lamp', x: 27.0 * TILE, y: 8.2 * TILE, groundY: 9.8 * TILE });
    props.push({ name: 'wiz_lab_stool_bench', tx: 24.0, ty: 31.2, anchor: 'grounded' });

    // Central Crystal Big Bang Singularity Dome (x=18..29, y=14..24)
    props.push({ name: 'wiz_bigbang_orrery_altar', tx: 24.0, ty: 19.6, anchor: 'grounded' });
    lights.push({ kind: 'hero', x: 24.0 * TILE, y: 18.2 * TILE });
    props.push({ name: 'wiz_sopia_default_statue', tx: 19.8, ty: 18.4, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 19.8 * TILE, y: 17.0 * TILE });
    props.push({ name: 'wiz_sopia_eureka_statue', tx: 28.2, ty: 18.4, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 28.2 * TILE, y: 17.0 * TILE });
    props.push({ name: 'wiz_starlight_chest', tx: 20.4, ty: 23.4, anchor: 'grounded' });
    props.push({ name: 'wiz_gravity_dynamo', tx: 27.6, ty: 23.4, anchor: 'grounded' });
    lights.push({ kind: 'magenta', x: 27.6 * TILE, y: 21.8 * TILE });
    lootTargets.push({ x: 24, y: 22 });

    // Wall Crests & Sconces on solid north-facing lunar cave walls
    for (const [wx, wy, nm] of [[9, 4, 'wiz_wall_holo_crest'], [24, 5, 'wiz_wall_star_sconce'], [37, 4, 'wiz_wall_holo_crest']]) {
      wallProps.push({ name: nm, tx: wx, ty: wy });
    }

    return {
      variant: 'moonbase',
      title: '1. 달 기지 중력 실험실 (48×38 · DCSS wizlab_lehudib 자연 월면 동굴 + 중앙 수정 빅뱅 돔)',
      w, h, grid: g, arrival, exits, props, wallProps, floorPads, lights,
      lootTargets,
      chamberCount: 5,
      focusHero: { x: 24.0, y: 19.0 },
      focusExhibit: { x: 37.0, y: 10.5 },
    };
  }

  // --- VARIANT 2: ASTRAL STARLIGHT OBSERVATORY TOWER (44x40 · DCSS wizlab_iskenderun) ---
  function buildTowerVariant(rng) {
    const w = 44, h = 40;
    const g = createGrid(w, h, T_STARWATER);

    // 1. Wide Octagonal Starlight Terrace Floating in Shimmering Cosmic Starwater!
    for (let y = 5; y <= 34; y++) {
      for (let x = 6; x <= 37; x++) {
        const dL = x - 6, dR = 37 - x, dT = y - 5, dB = 34 - y;
        if (dL + dT < 6 || dR + dT < 6 || dL + dB < 6 || dR + dB < 6) continue;
        g[y][x] = T_LUNAR;
      }
    }
    // South-West Floating Arrival Star-Dock + Causeway
    fillRect(g, 3, 29, 9, 36, T_LUNAR);
    fillRect(g, 8, 30, 12, 33, T_LUNAR);
    // North Star-Gazing Telescope Promontory over Starwater
    fillRect(g, 18, 2, 25, 6, T_LUNAR);

    // 2. Sculpted Octagonal Inner Arcane Observatory Tower (x=12..31, y=11..29)!
    buildChamferPod(g, 12, 11, 31, 29, T_LAB, {
      cut: 3,
      crystalNorth: true,
      crystalSouth: true,
      crystalWest: true,
      crystalEast: true,
      doors: [
        [21, 11, false],        // North Tower Airlock H-door
        [21, 29, rng() < 0.45], // South Tower Airlock H-door
        [12, 20, false],        // West Tower Airlock V-door
        [31, 20, rng() < 0.45], // East Tower Airlock V-door
      ],
    });

    // Asymmetric Inner Crystal Study Partitions (NW Grimoire Study + SE Alchemy Lab — NOT symmetric!)
    fillRect(g, 13, 16, 17, 16, T_WALL);
    g[16][14] = T_CRYSTAL; g[16][15] = T_CRYSTAL;
    fillRect(g, 26, 24, 30, 24, T_WALL);
    g[24][28] = T_CRYSTAL; g[24][29] = T_CRYSTAL;

    // Localized Sopia Periwinkle Altar Rug centered in Tower Core (x=18..24, y=17..23)
    fillRect(g, 18, 17, 24, 23, T_CARPET);

    cleanCrystalWalls(g);

    const arrival = { x: 6, y: 33 };
    const exits = [
      { x: 4, y: 34, label: 'early' },
      { x: 21, y: 26, label: 'sanctuary' },
    ];
    const props = [];
    const wallProps = [];
    const floorPads = [];
    const lights = [];
    const lootTargets = [];

    // SW Arrival Star-Dock & Outer Starlight Terrace
    props.push({ name: 'wiz_radar_dish_array', tx: 6.4, ty: 31.4, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 6.4 * TILE, y: 30.2 * TILE });
    props.push({ name: 'wiz_arcane_lamp_post', tx: 9.2, ty: 33.4, anchor: 'grounded' });
    lights.push({ kind: 'lamp', x: 9.2 * TILE, y: 31.8 * TILE, groundY: 33.4 * TILE });

    // North Open-Air Star-Gazing Promontory (x=18..25, y=2..6)
    props.push({ name: 'wiz_telescope_dome', tx: 21.8, ty: 5.6, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 21.8 * TILE, y: 4.4 * TILE });
    props.push({ name: 'wiz_arcane_lamp_post', tx: 19.0, ty: 5.8, anchor: 'grounded' });
    props.push({ name: 'wiz_arcane_lamp_post', tx: 24.6, ty: 5.8, anchor: 'grounded' });
    lights.push({ kind: 'lamp', x: 19.0 * TILE, y: 4.2 * TILE, groundY: 5.8 * TILE });
    lights.push({ kind: 'lamp', x: 24.6 * TILE, y: 4.2 * TILE, groundY: 5.8 * TILE });
    lootTargets.push({ x: 21, y: 7 });

    // Outer Terrace Arcane Conduits & Crystal Statues (4 quadrants around tower!)
    props.push({ name: 'wiz_gravity_dynamo', tx: 9.4, ty: 15.6, anchor: 'grounded' });
    lights.push({ kind: 'magenta', x: 9.4 * TILE, y: 14.4 * TILE });
    props.push({ name: 'wiz_gravity_dynamo', tx: 34.6, ty: 15.6, anchor: 'grounded' });
    lights.push({ kind: 'magenta', x: 34.6 * TILE, y: 14.4 * TILE });
    props.push({ name: 'wiz_lunar_crystal_statue', tx: 34.6, ty: 26.2, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 34.6 * TILE, y: 25.0 * TILE });
    props.push({ name: 'wiz_meteorite_display', tx: 9.4, ty: 26.4, anchor: 'grounded' });
    props.push({ name: 'wiz_lab_stool_bench', tx: 21.5, ty: 32.8, anchor: 'grounded' });
    props.push({ name: 'wiz_sopicrew_bot', tx: 15.2, ty: 32.6, anchor: 'grounded' });
    floorPads.push({ name: 'wiz_transporter_pad', x: 14, y: 8 });
    floorPads.push({ name: 'wiz_transporter_pad', x: 30, y: 31 });
    lights.push({ kind: 'warp', x: 14.5 * TILE, y: 8.5 * TILE });
    lights.push({ kind: 'warp', x: 30.5 * TILE, y: 31.5 * TILE });
    lootTargets.push({ x: 34, y: 20 });

    // Inner Tower: NW Grimoire Alcove + NE Chalkboard + SW Alchemy + SE Vault
    props.push({ name: 'wiz_arcane_bookcase', tx: 16.4, ty: 14.4, anchor: 'grounded' });
    props.push({ name: 'wiz_blackboard_physics', tx: 26.8, ty: 14.4, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 26.8 * TILE, y: 13.4 * TILE });
    props.push({ name: 'wiz_alchemy_console', tx: 15.8, ty: 26.6, anchor: 'grounded' });
    props.push({ name: 'wiz_spellbook_pedestal', tx: 28.2, ty: 21.2, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 28.2 * TILE, y: 20.0 * TILE });
    props.push({ name: 'wiz_starlight_chest', tx: 27.6, ty: 27.4, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 27.6 * TILE, y: 26.6 * TILE });

    // Inner Tower Core: Big Bang Orrery & Twin 1:1 Sorashina Sopia Statues!
    props.push({ name: 'wiz_bigbang_orrery_altar', tx: 21.5, ty: 20.8, anchor: 'grounded' });
    lights.push({ kind: 'hero', x: 21.5 * TILE, y: 19.4 * TILE });
    props.push({ name: 'wiz_sopia_default_statue', tx: 16.4, ty: 20.4, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 16.4 * TILE, y: 19.0 * TILE });
    props.push({ name: 'wiz_sopia_eureka_statue', tx: 26.4, ty: 19.8, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 26.4 * TILE, y: 18.4 * TILE });
    lootTargets.push({ x: 21, y: 24 });

    wallProps.push({ name: 'wiz_wall_holo_crest', tx: 16, ty: 11 });
    wallProps.push({ name: 'wiz_wall_star_sconce', tx: 17, ty: 16 });
    wallProps.push({ name: 'wiz_wall_star_sconce', tx: 26, ty: 24 });

    return {
      variant: 'tower',
      title: '2. 아스트랄 별빛 관측탑 (44×40 · DCSS wizlab_iskenderun 성수 해자 + 팔각 이중 고리 관측탑)',
      w, h, grid: g, arrival, exits, props, wallProps, floorPads, lights,
      lootTargets,
      chamberCount: 5,
      focusHero: { x: 21.5, y: 20.0 },
      focusExhibit: { x: 21.5, y: 6.5 },
    };
  }

  // --- VARIANT 3: BIG BANG ORBITAL MULTI-POD STATION (50x34 · DCSS wizlab_golubria + maxwell) ---
  function buildStationVariant(rng) {
    const w = 50, h = 34;
    const g = createGrid(w, h, T_STARWATER);

    // 1. Staggered Starlight Skybridges linking 5 Floating Orbital Experiment Pods over Starwater!
    fillRect(g, 11, 15, 22, 17, T_LUNAR); // Central W->Mid Skybridge Spine
    fillRect(g, 19, 11, 21, 16, T_LUNAR); // Branch N to Pod 2 (Physics Lecture Pod)
    fillRect(g, 20, 17, 22, 22, T_LUNAR); // Branch S to Pod 3 (Gravity Lab Pod)
    fillRect(g, 22, 17, 34, 19, T_LUNAR); // Mid->East Collider Bridge
    fillRect(g, 38, 8, 40, 13, T_LUNAR);  // Collider->NE Telescope Deck Bridge
    fillRect(g, 27, 6, 33, 8, T_LUNAR);   // Upper Skywalk linking Pod 2 -> NE Telescope Deck

    // 2. Pod 1 (Far-West Arrival Airlock Pod, x=3..11, y=12..20)
    buildChamferPod(g, 3, 12, 11, 20, T_LAB, {
      cut: 2,
      crystalNorth: true,
      crystalSouth: true,
      doors: [[11, 16, false]],
    });

    // 3. Pod 2 (North-Mid Physics & Grimoire Lecture Pod, x=14..27, y=3..12)
    buildChamferPod(g, 14, 3, 27, 12, T_LAB, {
      cut: 2,
      crystalSouth: true,
      doors: [
        [20, 12, rng() < 0.45],
        [27, 7, false],
      ],
    });

    // 4. Pod 3 (South-Mid Gravity Field & Quantum Lab Pod, x=15..28, y=21..30)
    buildChamferPod(g, 15, 21, 28, 30, T_LAB, {
      cut: 2,
      crystalNorth: true,
      crystalSouth: true,
      doors: [[21, 21, rng() < 0.45]],
    });

    // 5. Pod 4 (North-East Open-Air Telescope Star-Deck, x=32..43, y=3..9 — NO ROOF/WALLS!)
    fillRect(g, 32, 3, 43, 9, T_LUNAR);

    // 6. Pod 5 (Far-East Big Bang Collider Core Dome, x=33..46, y=12..26)
    buildChamferPod(g, 33, 12, 46, 26, T_LAB, {
      cut: 2,
      crystalNorth: true,
      crystalSouth: true,
      crystalWest: true,
      crystalEast: true,
      doors: [
        [33, 18, false],
        [39, 12, rng() < 0.45],
      ],
    });
    fillRect(g, 37, 16, 42, 21, T_CARPET);

    cleanCrystalWalls(g);

    const arrival = { x: 7, y: 16 };
    const exits = [
      { x: 5, y: 16, label: 'early' },
      { x: 44, y: 19, label: 'sanctuary' },
    ];
    const props = [];
    const wallProps = [];
    const floorPads = [];
    const lights = [];
    const lootTargets = [];

    // Pod 1: Far-West Arrival Airlock Pod
    props.push({ name: 'wiz_radar_dish_array', tx: 8.6, ty: 15.2, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 8.6 * TILE, y: 14.0 * TILE });
    props.push({ name: 'wiz_sopicrew_bot', tx: 8.4, ty: 18.8, anchor: 'grounded' });
    floorPads.push({ name: 'wiz_transporter_pad', x: 6, y: 18 });
    lights.push({ kind: 'warp', x: 6.5 * TILE, y: 18.5 * TILE });

    // Pod 2: North-Mid Physics & Grimoire Lecture Pod (x=15..26, y=4..11)
    props.push({ name: 'wiz_blackboard_physics', tx: 20.5, ty: 6.4, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 20.5 * TILE, y: 5.4 * TILE });
    props.push({ name: 'wiz_arcane_bookcase', tx: 16.6, ty: 8.8, anchor: 'grounded' });
    props.push({ name: 'wiz_spellbook_pedestal', tx: 24.4, ty: 8.8, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 24.4 * TILE, y: 7.6 * TILE });
    props.push({ name: 'wiz_lab_stool_bench', tx: 20.5, ty: 10.6, anchor: 'grounded' });
    lootTargets.push({ x: 20, y: 9 });

    // Pod 3: South-Mid Gravity Field & Quantum Lab Pod (x=16..27, y=22..29)
    props.push({ name: 'wiz_alchemy_console', tx: 19.2, ty: 24.8, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 19.2 * TILE, y: 23.8 * TILE });
    props.push({ name: 'wiz_meteorite_display', tx: 24.8, ty: 24.6, anchor: 'grounded' });
    props.push({ name: 'wiz_gravity_dynamo', tx: 25.4, ty: 28.4, anchor: 'grounded' });
    lights.push({ kind: 'magenta', x: 25.4 * TILE, y: 27.2 * TILE });
    props.push({ name: 'wiz_starlight_chest', tx: 18.8, ty: 28.6, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 18.8 * TILE, y: 27.8 * TILE });
    floorPads.push({ name: 'wiz_transporter_pad', x: 21, y: 26 });
    lights.push({ kind: 'warp', x: 21.5 * TILE, y: 26.5 * TILE });
    lootTargets.push({ x: 22, y: 26 });

    // Pod 4: North-East Open-Air Telescope Star-Deck (x=32..43, y=3..9)
    props.push({ name: 'wiz_telescope_dome', tx: 36.4, ty: 6.4, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 36.4 * TILE, y: 5.2 * TILE });
    props.push({ name: 'wiz_lunar_crystal_statue', tx: 41.2, ty: 6.4, anchor: 'grounded' });
    lights.push({ kind: 'magenta', x: 41.2 * TILE, y: 5.2 * TILE });
    props.push({ name: 'wiz_arcane_lamp_post', tx: 33.4, ty: 6.6, anchor: 'grounded' });
    lights.push({ kind: 'lamp', x: 33.4 * TILE, y: 5.0 * TILE, groundY: 6.6 * TILE });
    floorPads.push({ name: 'wiz_transporter_pad', x: 41, y: 8 });
    lights.push({ kind: 'warp', x: 41.5 * TILE, y: 8.5 * TILE });
    lootTargets.push({ x: 38, y: 7 });

    // Skybridge Orbital Lanterns
    props.push({ name: 'wiz_arcane_lamp_post', tx: 16.0, ty: 16.4, anchor: 'grounded' });
    lights.push({ kind: 'lamp', x: 16.0 * TILE, y: 14.8 * TILE, groundY: 16.4 * TILE });
    props.push({ name: 'wiz_arcane_lamp_post', tx: 29.0, ty: 18.4, anchor: 'grounded' });
    lights.push({ kind: 'lamp', x: 29.0 * TILE, y: 16.8 * TILE, groundY: 18.4 * TILE });

    // Pod 5: Far-East Big Bang Collider Core Dome (x=34..45, y=13..25)
    props.push({ name: 'wiz_bigbang_orrery_altar', tx: 40.0, ty: 19.6, anchor: 'grounded' });
    lights.push({ kind: 'hero', x: 40.0 * TILE, y: 18.2 * TILE });
    props.push({ name: 'wiz_sopia_default_statue', tx: 35.6, ty: 17.6, anchor: 'grounded' });
    lights.push({ kind: 'cyan', x: 35.6 * TILE, y: 16.2 * TILE });
    props.push({ name: 'wiz_sopia_eureka_statue', tx: 35.6, ty: 23.6, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 35.6 * TILE, y: 22.2 * TILE });
    props.push({ name: 'wiz_gravity_dynamo', tx: 43.8, ty: 15.8, anchor: 'grounded' });
    lights.push({ kind: 'magenta', x: 43.8 * TILE, y: 14.6 * TILE });
    props.push({ name: 'wiz_starlight_chest', tx: 40.6, ty: 24.2, anchor: 'grounded' });
    lights.push({ kind: 'gold', x: 40.6 * TILE, y: 23.4 * TILE });
    lootTargets.push({ x: 40, y: 22 });

    wallProps.push({ name: 'wiz_wall_holo_crest', tx: 20, ty: 3 });
    wallProps.push({ name: 'wiz_wall_star_sconce', tx: 17, ty: 3 });
    wallProps.push({ name: 'wiz_wall_star_sconce', tx: 24, ty: 3 });

    return {
      variant: 'station',
      title: '3. 빅뱅 가설 궤도 정거장 (50×34 · DCSS wizlab_golubria 성수 위 5대 비대칭 부유 실험 포드)',
      w, h, grid: g, arrival, exits, props, wallProps, floorPads, lights,
      lootTargets,
      chamberCount: 5,
      focusHero: { x: 40.0, y: 19.0 },
      focusExhibit: { x: 21.0, y: 16.0 },
    };
  }

  function buildMap(variant, seed) {
    const rng = makeRng(`${variant}::${seed}`);
    let m;
    if (variant === 'tower') m = buildTowerVariant(rng);
    else if (variant === 'station') m = buildStationVariant(rng);
    else m = buildMoonbaseVariant(rng);

    const targets = [...m.exits, ...m.lootTargets];
    m.audit = auditConnectivity(m.grid, m.arrival, targets);
    m.seed = seed;
    return m;
  }

  // =========================================================================
  // HoloWater 'starwater' + Unified 4-Way 6.3 Wall Autotiler + PixelCore Light
  // =========================================================================
  function drawCodeFallbackProp(ctx, name, cx, bottomY) {
    ctx.fillStyle = '#242b58';
    ctx.fillRect(Math.round(cx - 12), Math.round(bottomY - 22), 24, 20);
    ctx.strokeStyle = '#78eaff';
    ctx.strokeRect(Math.round(cx - 11.5), Math.round(bottomY - 21.5), 23, 19);
  }

  function drawGroundedShadow(ctx, cx, bottomY, rw) {
    const hw = Math.max(8, Math.round(rw * 0.44));
    ctx.fillStyle = 'rgba(7, 9, 22, 0.48)';
    ctx.fillRect(Math.round(cx - hw), Math.round(bottomY - 3), hw * 2, 4);
    ctx.fillStyle = 'rgba(7, 9, 22, 0.24)';
    ctx.fillRect(Math.round(cx - hw - 2), Math.round(bottomY - 1), (hw + 2) * 2, 3);
  }

  function drawDoorTile(ctx, baseCanvas, tx, ty, isOpen, isVert) {
    const px = tx * TILE, py = ty * TILE;
    const key = isOpen ? 'door_wizlab_open' : 'door_wizlab_closed';
    const img = window.getWizLabForge ? window.getWizLabForge(key) : null;
    const vwall = window.getWizLabForge ? window.getWizLabForge(`wall_vert_${(tx + ty) % 3}`) : null;

    if (img && typeof HoloPortalDoorFit !== 'undefined') {
      HoloPortalDoorFit.drawFittedDoor(ctx, baseCanvas, tx, ty, img, { isVert, isOpen, vimg: vwall });
      return;
    }
    if (img) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, px + Math.round((TILE - img.naturalWidth) / 2), py + (TILE - img.naturalHeight));
    } else {
      ctx.fillStyle = isOpen ? '#181e3f' : '#354087';
      ctx.fillRect(px + 2, py + 1, 28, 30);
      ctx.fillStyle = '#78eaff';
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
    const useForge = window.WIZLAB_FORGE_ENABLED !== false;

    // 1. Deep Lunar Void + Shimmering Cosmic Starwater (HoloWater 'starwater') + Silky Lunar Slate + Lab Floor
    const isShallowStar = (tx, ty) => {
      if (tx < 0 || ty < 0 || tx >= w || ty >= h || grid[ty][tx] !== T_STARWATER) return false;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = tx + dx, ny = ty + dy;
        if (nx >= 0 && ny >= 0 && nx < w && ny < h && grid[ny][nx] !== T_STARWATER) return true;
      }
      return false;
    };
    const starKindAt = (tx, ty) => {
      if (tx < 0 || ty < 0 || tx >= w || ty >= h) return 'deep';
      const v = grid[ty][tx];
      if (v === T_STARWATER) return isShallowStar(tx, ty) ? 'shallow' : 'deep';
      if (isSolid(v)) return 'solid';
      return 'land';
    };

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = grid[y][x];
        const px = x * TILE, py = y * TILE;
        if (t === T_VOID) {
          const sx = (x & 7) * TILE, sy = (y & 7) * TILE;
          ctx.drawImage(floors.lunarVoidSheet, sx, sy, TILE, TILE, px, py, TILE, TILE);
        } else if (t === T_STARWATER) {
          if (typeof HoloWater !== 'undefined' && typeof HoloWater.drawTile === 'function') {
            const nb = {
              n: starKindAt(x, y - 1), s: starKindAt(x, y + 1),
              w: starKindAt(x - 1, y), e: starKindAt(x + 1, y),
              nw: starKindAt(x - 1, y - 1), ne: starKindAt(x + 1, y - 1),
              sw: starKindAt(x - 1, y + 1), se: starKindAt(x + 1, y + 1),
            };
            HoloWater.drawTile(ctx, isShallowStar(x, y) ? 'shallow' : 'deep', x, y, nb, px, py, { theme: 'starwater' });
          } else {
            ctx.fillStyle = '#0d1330';
            ctx.fillRect(px, py, TILE, TILE);
          }
        } else if (t === T_LUNAR) {
          ctx.drawImage(floors.lunar32[hash2(x, y, 29) % floors.lunar32.length], px, py);
          // Crisp observatory brass-slate deck lip where walkable lunar deck overlooks starwater!
          if (y + 1 < h && grid[y + 1][x] === T_STARWATER) {
            ctx.fillStyle = '#5864b8'; ctx.fillRect(px, py + TILE - 3, TILE, 1);
            ctx.fillStyle = '#181d3d'; ctx.fillRect(px, py + TILE - 2, TILE, 2);
          }
          if (y > 0 && grid[y - 1][x] === T_STARWATER) {
            ctx.fillStyle = '#6f7ee0'; ctx.fillRect(px, py, TILE, 1);
          }
          if (x > 0 && grid[y][x - 1] === T_STARWATER) {
            ctx.fillStyle = '#5c69c2'; ctx.fillRect(px, py, 1, TILE);
          }
          if (x + 1 < w && grid[y][x + 1] === T_STARWATER) {
            ctx.fillStyle = '#20264f'; ctx.fillRect(px + TILE - 2, py, 2, TILE);
          }
        } else if (t === T_LAB || t === T_WALL || t === T_CRYSTAL) {
          ctx.drawImage(floors.lab32[hash2(x, y, 37) % floors.lab32.length], px, py);
        } else if (isDoor(t)) {
          const carpetRun =
            (x > 0 && x + 1 < w && (grid[y][x - 1] === T_CARPET || grid[y][x + 1] === T_CARPET)) ||
            (y > 0 && y + 1 < h && (grid[y - 1][x] === T_CARPET || grid[y + 1][x] === T_CARPET));
          const arr = carpetRun ? floors.carpet32 : floors.lab32;
          ctx.drawImage(arr[hash2(x, y, 37) % arr.length], px, py);
        } else if (t === T_CARPET) {
          ctx.drawImage(floors.carpet32[hash2(x, y, 53) % floors.carpet32.length], px, py);
          const gold = '#f0c654';
          const cyan = '#69eeff';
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

    // 2. Floor AO shadows cast south & east from observatory walls
    for (let y = 1; y < h; y++) {
      for (let x = 1; x < w; x++) {
        const t = grid[y][x];
        if (isSolid(t) || t === T_STARWATER) continue;
        const px = x * TILE, py = y * TILE;
        const upWall = grid[y - 1][x] === T_WALL || grid[y - 1][x] === T_CRYSTAL;
        const leftWall = grid[y][x - 1] === T_WALL || grid[y][x - 1] === T_CRYSTAL;
        if (upWall) {
          ctx.fillStyle = 'rgba(8, 10, 26, 0.42)'; ctx.fillRect(px, py, TILE, 5);
          ctx.fillStyle = 'rgba(8, 10, 26, 0.20)'; ctx.fillRect(px, py + 5, TILE, 3);
        }
        if (leftWall) {
          ctx.fillStyle = 'rgba(8, 10, 26, 0.24)'; ctx.fillRect(px, py, 4, TILE);
        }
      }
    }

    // 3. Flat Walkable DCSS WizLab Arcane Transporter Floor Pads ('Transporter')
    for (const fp of map.floorPads) {
      const px = fp.x * TILE, py = fp.y * TILE;
      const img = useForge && window.getWizLabForge(fp.name);
      if (img) {
        ctx.drawImage(img, px + Math.round((TILE - img.naturalWidth) / 2), py + Math.round((TILE - img.naturalHeight) / 2));
      } else {
        ctx.fillStyle = '#ff6ec7';
        ctx.fillRect(px + 5, py + 5, 22, 22);
      }
    }

    // 4. Unified 4-Way 6.3 Cosmic Observatory Wall Autotiler (with ALL convex + concave corners!)
    const drawRotatedHorizCap = (img, px, py) => {
      ctx.save();
      ctx.translate(px + TILE / 2, py + TILE / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.drawImage(img, -TILE / 2, -TILE / 2);
      ctx.restore();
    };

    const buildWallParts = () => {
      const wvs = [0, 1, 2].map(i => useForge && window.getWizLabForge(`wall_vert_${i}`));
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
      ctx.fillStyle = '#12152b';
      ctx.fillRect(cx, cy, 4, 4);
      ctx.fillStyle = '#c49831';
      ctx.fillRect(cx + 1, cy + 1, 2, 2);
      ctx.fillStyle = '#ffe585';
      if (isOuterTL) ctx.fillRect(cx + 1, cy + 1, 1, 1);
      else if (isOuterTR) ctx.fillRect(cx + 2, cy + 1, 1, 1);
      else if (isOuterBL) ctx.fillRect(cx + 1, cy + 2, 1, 1);
      else if (isOuterBR) ctx.fillRect(cx + 2, cy + 2, 1, 1);
      else ctx.fillRect(cx + 1, cy + 1, 1, 1);
    };

    const isWallLike = (tx, ty) => tx >= 0 && ty >= 0 && tx < w && ty < h && (grid[ty][tx] === T_WALL || grid[ty][tx] === T_CRYSTAL);
    const isBarrier = (tx, ty) => tx >= 0 && ty >= 0 && tx < w && ty < h && (grid[ty][tx] === T_WALL || grid[ty][tx] === T_CRYSTAL || isDoor(grid[ty][tx]));
    const isVertDoorAt = (tx, ty) => (
      tx >= 0 && ty >= 0 && tx < w && ty < h && isDoor(grid[ty][tx]) &&
      isBarrier(tx, ty - 1) && isBarrier(tx, ty + 1) && !isBarrier(tx - 1, ty) && !isBarrier(tx + 1, ty)
    );

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = grid[y][x];
        if (t !== T_WALL && t !== T_CRYSTAL) continue;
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
        const verticalCrystal = (t === T_CRYSTAL) && (upBar || downBar) && !leftBar && !rightBar;
        const showFace = southOpen && !verticalCrystal && !southIsVertDoor;
        const horizRun = (leftWall || rightWall) && !(upWall && downWall);
        const horizParapet = !showFace && !verticalCrystal && !southIsVertDoor && (northOpen || horizRun) && !(westOpen || eastOpen);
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
            if (upBar && leftBar && !isBarrier(x - 1, y - 1)) drawCornerCap(px, py, false, false, false, true);
            if (upBar && rightBar && !isBarrier(x + 1, y - 1)) drawCornerCap(px + TILE - 4, py, false, false, true, false);
          } else {
            ctx.fillStyle = '#1d2346'; ctx.fillRect(px, py, TILE, WALL_TOP);
          }

          if (t === T_CRYSTAL) {
            const cf = useForge && window.getWizLabForge(`wall_crystal_face_${vidx}`);
            if (cf) ctx.drawImage(cf, px, py + WALL_TOP);
            else { ctx.fillStyle = '#4c7ad9'; ctx.fillRect(px, py + WALL_TOP, TILE, WALL_H); }
          } else {
            const wf = useForge && window.getWizLabForge(`wall_wizlab_${vidx}`);
            if (wf) ctx.drawImage(wf, px, py + WALL_TOP);
            else { ctx.fillStyle = '#252d5c'; ctx.fillRect(px, py + WALL_TOP, TILE, WALL_H); }
          }
          ctx.fillStyle = '#12152b';
          if (!leftBar) ctx.fillRect(px, py + WALL_TOP, 1, WALL_H);
          if (!rightBar) ctx.fillRect(px + TILE - 1, py + WALL_TOP, 1, WALL_H);
        } else {
          if (t === T_CRYSTAL) {
            const cv = useForge && window.getWizLabForge(`wall_crystal_vert_${y % 3}`);
            if (cv) {
              if (horizParapet) drawRotatedHorizCap(cv, px, py);
              else ctx.drawImage(cv, px, py);
            } else { ctx.fillStyle = '#4468bd'; ctx.fillRect(px, py, TILE, TILE); }
          } else if (wallParts) {
            ctx.drawImage(wallParts.deck[didx], px, py);
            if (!upBar) ctx.drawImage(wallParts.edgeT[vidx], px, py);
            if (!downBar && !southIsVertDoor) ctx.drawImage(wallParts.edgeB[vidx], px, py + TILE - 4);
            if (!leftBar) ctx.drawImage(wallParts.edgeL[vidx], px, py);
            if (!rightBar) ctx.drawImage(wallParts.edgeR[vidx], px + TILE - 4, py);

            if (!upBar && !leftBar) drawCornerCap(px, py, true, false, false, false);
            if (!upBar && !rightBar) drawCornerCap(px + TILE - 4, py, false, true, false, false);
            if (!downBar && !southIsVertDoor && !leftBar) drawCornerCap(px, py + TILE - 4, false, false, true, false);
            if (!downBar && !southIsVertDoor && !rightBar) drawCornerCap(px + TILE - 4, py + TILE - 4, false, false, false, true);

            if (upBar && leftBar && !isBarrier(x - 1, y - 1)) drawCornerCap(px, py, false, false, false, true);
            if (upBar && rightBar && !isBarrier(x + 1, y - 1)) drawCornerCap(px + TILE - 4, py, false, false, true, false);
            if (downBar && leftBar && !isBarrier(x - 1, y + 1)) drawCornerCap(px, py + TILE - 4, false, true, false, false);
            if (downBar && rightBar && !isBarrier(x + 1, y + 1)) drawCornerCap(px + TILE - 4, py + TILE - 4, true, false, false, false);
          } else {
            ctx.fillStyle = '#1b2042'; ctx.fillRect(px, py, TILE, TILE);
          }
        }
      }
    }

    // 5. Wall-Mounted Brass Saturn Hololive ▶ Crests & Starlight Orb Sconces
    const dynamicLights = [...map.lights];
    for (const wp of map.wallProps) {
      const tx0 = Math.floor(wp.tx);
      if (tx0 < 0 || wp.ty < 0 || tx0 >= w || wp.ty + 1 >= h) continue;
      if (grid[wp.ty][tx0] !== T_WALL || isSolid(grid[wp.ty + 1][tx0])) continue;
      const centerX = tx0 * TILE + TILE / 2;
      const py = wp.ty * TILE + WALL_TOP;
      const img = useForge && window.getWizLabForge(wp.name);
      if (img) {
        ctx.drawImage(img, Math.round(centerX - img.naturalWidth / 2), py + Math.round((WALL_H - img.naturalHeight) / 2));
      }
      if (wp.name === 'wiz_wall_star_sconce') {
        dynamicLights.push({ kind: 'sconce', x: centerX, y: py + 10 });
      }
    }

    // 6. D-1 Brass & Cosmic-Navy Airlock Double Doors (HoloPortalDoorFit 0px seal!)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = grid[y][x];
        if (!isDoor(t)) continue;
        const isOpen = doorsForcedOpen !== null ? doorsForcedOpen : (t === T_DOOR_O);
        const isVert = isVertDoorAt(x, y);
        drawDoorTile(ctx, c, x, y, isOpen, isVert);
      }
    }

    // 7. Cosmic Observatory Return Archways ONLY (`exit_wizlab_holo` <) — ZERO duplicate entry portal inside!
    for (const ex of map.exits) {
      const px = ex.x * TILE, py = ex.y * TILE;
      const img = useForge && window.getWizLabForge('exit_wizlab_holo');
      if (img) ctx.drawImage(img, px + Math.round((TILE - img.naturalWidth) / 2), py + Math.round((TILE - img.naturalHeight) / 2));
      else { ctx.fillStyle = '#f0c654'; ctx.fillRect(px + 4, py + 4, 24, 24); }
    }

    // 8. Depth-sorted Dr. Sorashina Sopia / SopiCrew / Gravity Lab & Big Bang Props
    const sortedProps = [...map.props].sort((a, b) => a.ty - b.ty);
    for (const p of sortedProps) {
      const cx = Math.round(p.tx * TILE);
      const by = Math.round(p.ty * TILE);
      const img = useForge && window.getWizLabForge(p.name);
      drawGroundedShadow(ctx, cx, by, img ? img.naturalWidth : 28);
      if (img) ctx.drawImage(img, Math.round(cx - img.naturalWidth / 2), Math.round(by - img.naturalHeight));
      else drawCodeFallbackProp(ctx, p.name, cx, by);
    }

    // 9. PixelCore 2D Computed Cosmic Starlight + Big Bang Cyan/Periwinkle/Gold Lighting
    if (typeof HoloPixelLight !== 'undefined') {
      const tileMask = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const t = grid[y][x];
          if (t === T_VOID || t === T_STARWATER) tileMask[y * w + x] = 0; // Keep cosmic starwater & lunar stars crisp!
          else if (t === T_WALL || t === T_CRYSTAL) tileMask[y * w + x] = 1;
          else tileMask[y * w + x] = 2;
        }
      }

      const points = [];
      const spots = [];

      for (const ex of map.exits) {
        points.push({ x: (ex.x + 0.5) * TILE, y: (ex.y + 0.5) * TILE, rx: 98, ry: 82, color: [255, 242, 198], intensity: 0.78, soft: true });
      }

      const seen = new Set();
      for (const l of dynamicLights) {
        const lk = `${l.kind}:${Math.round(l.x)},${Math.round(l.y)}`;
        if (seen.has(lk)) continue;
        seen.add(lk);
        if (l.kind === 'hero') {
          spots.push({
            sx: l.x, sy: l.y - 84, tx: l.x, ty: l.y + 26,
            rNear: 15, rFar: 88, color: [130, 218, 255], intensity: 0.94,
            coreWidth: 0.36, coreIntensity: 0.46, coreColor: [255, 214, 246],
          });
          points.push({ x: l.x, y: l.y + 8, rx: 162, ry: 128, color: [148, 162, 255], intensity: 0.78, soft: true });
        } else if (l.kind === 'cyan') {
          points.push({ x: l.x, y: l.groundY || (l.y + 18), rx: 108, ry: 86, color: [108, 232, 255], intensity: 0.68, soft: true });
        } else if (l.kind === 'magenta') {
          points.push({ x: l.x, y: l.y + 14, rx: 102, ry: 82, color: [236, 126, 255], intensity: 0.64, soft: true });
        } else if (l.kind === 'gold') {
          points.push({ x: l.x, y: l.y + 10, rx: 96, ry: 78, color: [255, 218, 128], intensity: 0.66, soft: true });
        } else if (l.kind === 'lamp') {
          points.push({ x: l.x, y: l.groundY || l.y, rx: 112, ry: 90, color: [168, 236, 255], intensity: 0.70, soft: true });
        } else if (l.kind === 'gravity') {
          points.push({ x: l.x, y: l.y, rx: 74, ry: 60, color: [132, 152, 255], intensity: 0.56, soft: true });
        } else if (l.kind === 'warp') {
          points.push({ x: l.x, y: l.y, rx: 78, ry: 64, color: [255, 134, 224], intensity: 0.62, soft: true });
        } else if (l.kind === 'sconce') {
          points.push({ x: l.x, y: l.y + 16, rx: 90, ry: 72, color: [142, 230, 255], intensity: 0.70, soft: true });
        }
      }

      HoloPixelLight.applyComputedLightMap(ctx, {
        bounds: { x: 0, y: 0, w: c.width, h: c.height },
        ambient: [0.64, 0.66, 0.80],
        tileMask,
        tileCols: w,
        tileRows: h,
        tileSize: TILE,
        wallLightGain: 0.72,
        bayerSteps: 5,
        landBloom: 0.16,
        maxAdd: 0.94,
        points,
        spots,
      });

      for (const l of dynamicLights) {
        if (l.kind === 'lamp') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 18, 15, ['rgba(148,242,255,0.46)', 'rgba(123,133,255,0.16)'], { blend: 'lighter' });
        } else if (l.kind === 'sconce') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 15, 13, ['rgba(164,244,255,0.40)', 'rgba(123,133,255,0.14)'], { blend: 'lighter' });
        } else if (l.kind === 'gravity') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 19, 15, ['rgba(128,148,255,0.34)', 'rgba(84,228,255,0.12)'], { blend: 'lighter' });
        } else if (l.kind === 'warp') {
          HoloPixelLight.drawGlow(ctx, l.x, l.y, 19, 15, ['rgba(255,146,230,0.38)', 'rgba(122,226,255,0.14)'], { blend: 'lighter' });
        }
      }
      for (const ex of map.exits) {
        HoloPixelLight.drawGlow(ctx, (ex.x + 0.5) * TILE, (ex.y + 0.5) * TILE, 22, 18, ['rgba(255,246,204,0.38)', 'rgba(154,232,255,0.14)'], { blend: 'lighter' });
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

  let currentVariant = params.get('variant') || 'moonbase';
  if (!['moonbase', 'tower', 'station'].includes(currentVariant)) currentVariant = 'moonbase';
  let currentSeed = params.get('seed') || seedInput.value || 'sopia-lab-01';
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

    const loadedCount = Object.keys(window.WIZLAB_FORGE_LOADED_MAP || {}).length;
    const totalCount = (window.WIZLAB_FORGE_NAMES || []).length;
    const a = currentMap.audit;
    const doorState = doorsForcedOpen === null ? '시드 기본' : (doorsForcedOpen ? '전부 열림' : '전부 닫힘');
    statusEl.textContent =
      `${currentMap.title} · 시드 "${currentMap.seed}" · ` +
      `스프라이트 ${loadedCount}/${totalCount} · 연구실 구획 ${currentMap.chamberCount}곳 · ` +
      `BFS ${a.allReached ? 'OK' : 'FAIL'} (${a.reachableCount}칸 · 문밀착 ${a.unsealedDoors.length === 0 ? 'OK' : 'FAIL'} [${a.doorCount}개]) · ` +
      `에어록문: ${doorState} · 보기: ${viewMode === 'overview' ? '전체 1×' : '확대 2×'}`;

    window.PORTAL_WIZLAB_FULL_CANVAS = renderedFull;
    window.PORTAL_WIZLAB_STATE = {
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
    currentSeed = seedInput.value.trim() || 'sopia-lab-01';
    rebuild();
  });
  document.getElementById('random').addEventListener('click', () => {
    currentSeed = `sopia-${Math.random().toString(36).slice(2, 8)}`;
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

  window.verifyWizLabBatch = function (seeds) {
    const variants = ['moonbase', 'tower', 'station'];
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

  (window.loadWizLabForgeSprites ? window.loadWizLabForgeSprites() : Promise.resolve()).then(() => {
    rebuild();
  });
})();
