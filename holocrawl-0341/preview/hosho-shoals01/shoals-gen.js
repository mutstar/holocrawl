// Houshou Shipwreck Coast (호쇼 난파 해변 1-3F · DCSS 0.34.1 Shoals equivalent)
// Authentic port of upstream DCSS 0.34.1 dgn-shoals.cc + dgn-height.cc:
//   - 2D integer heightmap initialized to SHT_SHALLOW_WATER - 3 (-33)
//   - dgn_island_plan::build(20 - depth*2) with 10% hollow lagoon atolls & 0..3 aux lobes
//   - _shoals_cliffs() linear coastal limestone ridges (0..6 ridges, length 6..15)
//   - dgn_smooth_heights() center-outward weighted smoothing + _shoals_deepen_water() + _shoals_smooth_water()
//   - Authentic _shoals_apply_tide() BFS tide propagation from map corners (LOW_TIDE -18 <-> HIGH_TIDE +25)
//     strictly shifting SAND <-> SHALLOW only (never spawning DEEP water or walls!)
//   - Organic dgn_shoals_connect_point() sandbar connections + weathered pirate harbor boardwalk piers
//   - 1-2F breached half-hull shipwreck ruins & 3F 6 scattered broken pirate galleon shipwrecks (1 Wave Rune + 5 decoys)
const HoshoShoals = (() => {
  const W = 80, H = 70;
  const DEEP = 0;        // Impassable open ocean (DNGN_DEEP_WATER)
  const SHALLOW = 1;     // Walkable turquoise wading surf (DNGN_SHALLOW_WATER)
  const TIDAL_SAND = 2;  // Legacy constant kept for compatibility
  const TIDAL_SHOAL = 3; // Legacy constant kept for compatibility
  const SAND = 4;        // Dry coastal beach sand (DNGN_FLOOR)
  const DECK = 5;        // Weathered timber boardwalk piers & shipwreck plank decking (tide-immune)
  const ROCK = 6;        // Impassable coastal limestone cliffs & sea-stacks (DNGN_ROCK_WALL / STONE)
  const HULL = 7;        // Impassable broken pirate ship timber hull walls (tide-immune)

  // Exact upstream DCSS 0.34.1 dgn-shoals.cc constants
  const SHOALS_MARGIN = 6;
  const SHOALS_ISLAND_COLLIDE_DIST2 = 5 * 5;
  const SHT_STONE = 400;
  const SHT_ROCK = 135;
  const SHT_FLOOR = 0;
  const SHT_SHALLOW_WATER = -30;
  const LOW_TIDE = -18;
  const HIGH_TIDE = 25;
  const DGN_UNDEFINED_HEIGHT = -10000;

  function hashStr(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function makeRng(seed) {
    let s = hashStr(String(seed)) || 1;
    const next = () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    next.random2 = n => (n <= 1 ? 0 : Math.floor(next() * n));
    next.range = (lo, hi, nrolls = 1) => {
      if (hi <= lo) return lo;
      let sum = 0;
      const span = hi - lo + 1;
      for (let i = 0; i < nrolls; i++) sum += lo + Math.floor(next() * span);
      return Math.floor(sum / nrolls);
    };
    next.xChanceInY = (x, y) => next() * y < x;
    return next;
  }

  function inBounds(x, y) {
    return x >= 0 && y >= 0 && x < W && y < H;
  }

  function inMargin(x, y, margin) {
    return x >= margin && y >= margin && x < W - margin && y < H - margin;
  }

  function featureByHeight(h) {
    if (h >= SHT_ROCK) return ROCK;
    if (h >= SHT_FLOOR) return SAND;
    if (h >= SHT_SHALLOW_WATER) return SHALLOW;
    return DEEP;
  }

  function effectiveTile(cell, tide) {
    // Legacy compatibility helper for direct cell checks
    if (tide === 'high') {
      if (cell === TIDAL_SAND) return SHALLOW;
      if (cell === TIDAL_SHOAL) return DEEP;
    } else {
      if (cell === TIDAL_SAND) return SAND;
      if (cell === TIDAL_SHOAL) return SHALLOW;
    }
    return cell;
  }

  function isWalkableCell(cell) {
    return cell === SAND || cell === DECK || cell === SHALLOW;
  }

  function isWalkable(cell, tide) {
    return isWalkableCell(effectiveTile(cell, tide));
  }

  function tileAt(map, x, y, tide = 'low') {
    if (x < 0 || y < 0 || x >= map.w || y >= map.h) return DEEP;
    const grid = (map.tideCells && map.tideCells[tide]) || map.cells;
    return grid[y * map.w + x];
  }

  // ---- Upstream DCSS 0.34.1 dgn-height.cc routines ----

  function dgnRandomPointInMargin(rng, margin) {
    return {
      x: rng.range(margin, W - 1 - margin),
      y: rng.range(margin, H - 1 - margin),
    };
  }

  function dgnRandomPointFrom(rng, cx, cy, radius, margin) {
    for (let attempts = 0; attempts < 70; attempts++) {
      const angle = (rng.random2(360) * Math.PI) / 180;
      const rx = cx + Math.trunc(radius * Math.cos(angle));
      const ry = cy + Math.trunc(radius * Math.sin(angle));
      if (inMargin(rx, ry, margin)) return { x: rx, y: ry };
    }
    return null;
  }

  function dgnIslandCentredAt(hm, rng, cx, cy, nPoints, radius, incLo, incHi, borderMargin, makeAtoll = false) {
    if (makeAtoll) {
      // Exact DCSS hollow-lagoon atoll: carve center depression first, then raise outer ring (radius + 3)
      dgnIslandCentredAt(hm, rng, cx, cy, nPoints, radius, -incHi, -incLo, borderMargin, false);
      radius += 3;
    }
    for (let i = 0; i < nPoints; i++) {
      const thisRad = rng.random2(1 + radius);
      const p = dgnRandomPointFrom(rng, cx, cy, thisRad, borderMargin);
      if (p) hm[p.y * W + p.x] += rng.range(incLo, incHi);
    }
  }

  function dgnSmoothHeightAt(hm, cx, cy, radius = 1, maxHeight = DGN_UNDEFINED_HEIGHT) {
    if (!inBounds(cx, cy)) return;
    const idx = cy * W + cx;
    const h = hm[idx];
    if (maxHeight !== DGN_UNDEFINED_HEIGHT && h > maxHeight) return;

    const maxDelta = radius * radius * 2 + 2;
    let divisor = 0;
    let total = 0;
    for (let y = cy - radius; y <= cy + radius; y++) {
      if (y < 0 || y >= H) continue;
      for (let x = cx - radius; x <= cx + radius; x++) {
        if (x < 0 || x >= W) continue;
        const nh = hm[y * W + x];
        if (maxHeight !== DGN_UNDEFINED_HEIGHT && nh > maxHeight) continue;
        const dx = cx - x, dy = cy - y;
        const weight = maxDelta - (dx * dx + dy * dy);
        divisor += weight;
        total += nh * weight;
      }
    }
    if (divisor) hm[idx] = Math.trunc(total / divisor);
  }

  function dgnSmoothHeights(hm, radius = 1, npasses = 1) {
    const xspan = W >> 1;
    const yspan = H >> 1;
    for (let pass = 0; pass < npasses; pass++) {
      for (let y = yspan - 1; y >= 0; y--) {
        for (let x = xspan - 1; x >= 0; x--) {
          dgnSmoothHeightAt(hm, x, y, radius);
          dgnSmoothHeightAt(hm, 2 * xspan - x - 1, y, radius);
          dgnSmoothHeightAt(hm, x, 2 * yspan - y - 1, radius);
          dgnSmoothHeightAt(hm, 2 * xspan - x - 1, 2 * yspan - y - 1, radius);
        }
      }
    }
  }

  // ---- Upstream DCSS 0.34.1 dgn-shoals.cc island plan, cliffs & water deepening ----

  function buildShoalsIslands(hm, rng, nislands) {
    const centres = [];
    let atollCount = 0;
    for (let i = 0; i < nislands; i++) {
      let c = null;
      for (let tries = 0; tries < 15; tries++) {
        c = dgnRandomPointInMargin(rng, SHOALS_MARGIN * 2);
        let collides = false;
        for (const other of centres) {
          const dx = other.x - c.x, dy = other.y - c.y;
          if (dx * dx + dy * dy < SHOALS_ISLAND_COLLIDE_DIST2) {
            collides = true;
            break;
          }
        }
        if (!collides) break;
      }
      centres.push(c);

      const npoints = rng.range(50, 60);
      const radius = rng.range(3, 10);
      const isAtoll = rng.xChanceInY(10, 100);
      if (isAtoll) atollCount++;
      dgnIslandCentredAt(hm, rng, c.x, c.y, npoints, radius, 80, 110, SHOALS_MARGIN, isAtoll);

      const nAux = rng.range(0, 3);
      for (let a = 0; a < nAux; a++) {
        const offset = rng.range(2, 10);
        const aux = dgnRandomPointFrom(rng, c.x, c.y, offset, SHOALS_MARGIN);
        if (aux) {
          const auxAtoll = rng.xChanceInY(10, 100);
          if (auxAtoll) atollCount++;
          dgnIslandCentredAt(
            hm, rng, aux.x, aux.y,
            rng.range(25, 45), rng.range(2, 7),
            50, 65, SHOALS_MARGIN, auxAtoll
          );
        }
      }
    }
    return { centres, atollCount };
  }

  function buildShoalsCliffs(hm, rng) {
    const ncliffs = rng.range(0, 6, 2);
    for (let ci = 0; ci < ncliffs; ci++) {
      const cliffc = dgnRandomPointInMargin(rng, SHOALS_MARGIN * 2);
      const length = rng.range(6, 15);
      const angle = (rng.random2(360) * Math.PI) / 180;
      for (let i = 0; i < length; i += 3) {
        const dist = i - Math.trunc(length / 2);
        const px = cliffc.x + Math.trunc(dist * Math.cos(angle)) + rng.range(-2, 2);
        const py = cliffc.y + Math.trunc(dist * Math.sin(angle)) + rng.range(-2, 2);
        dgnIslandCentredAt(hm, rng, px, py, rng.range(40, 60), 3, 100, 130, SHOALS_MARGIN, false);
      }
    }
    return ncliffs;
  }

  function applyHeightmapToCells(hm, cells, vaultMask) {
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const idx = y * W + x;
        if (vaultMask && vaultMask[idx]) continue;
        cells[idx] = featureByHeight(hm[idx]);
      }
    }
    // Perimeter always open deep ocean
    for (let x = 0; x < W; x++) {
      cells[x] = DEEP;
      cells[(H - 1) * W + x] = DEEP;
    }
    for (let y = 0; y < H; y++) {
      cells[y * W] = DEEP;
      cells[y * W + (W - 1)] = DEEP;
    }
  }

  function deepenWater(hm, cells) {
    // Exact DCSS _shoals_deepen_water(): BFS outward in 4-cardinal steps from DEEP adjacent to SHALLOW
    const seen = new Uint8Array(W * H);
    let cpage = [];
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const idx = y * W + x;
        if (cells[idx] !== DEEP) continue;
        let adjShallow = false;
        for (let dy = -1; dy <= 1 && !adjShallow; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            if (cells[(y + dy) * W + (x + dx)] === SHALLOW) { adjShallow = true; break; }
          }
        }
        if (adjShallow) {
          seen[idx] = 1;
          cpage.push(idx);
        }
      }
    }
    let dist = 0;
    while (cpage.length) {
      const npage = [];
      for (const idx of cpage) {
        if (dist > 0) hm[idx] -= dist * 7;
        const cx = idx % W, cy = (idx / W) | 0;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = cx + dx, ny = cy + dy;
          if (nx < 1 || ny < 1 || nx >= W - 1 || ny >= H - 1) continue;
          const ni = ny * W + nx;
          if (!seen[ni] && cells[ni] === DEEP) {
            seen[ni] = 1;
            npage.push(ni);
          }
        }
      }
      cpage = npage;
      dist++;
    }
  }

  function deepenEdges(hm) {
    // Exact DCSS _shoals_deepen_edges(): outer ring too deep to ever emerge at Low Tide
    const deepenBy = 1000;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x <= 1; x++) {
        hm[y * W + x] -= deepenBy;
        hm[y * W + (W - 1 - x)] -= deepenBy;
      }
    }
    for (let x = 0; x < W; x++) {
      for (let y = 0; y <= 1; y++) {
        hm[y * W + x] -= deepenBy;
        hm[(H - 1 - y) * W + x] -= deepenBy;
      }
    }
  }

  function smoothWater(hm) {
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        dgnSmoothHeightAt(hm, x, y, 1, SHT_SHALLOW_WATER - 1);
      }
    }
  }

  // ---- Authentic DCSS 0.34.1 _shoals_apply_tide() BFS tide propagation ----
  // Strictly shifts SAND <-> SHALLOW ONLY (never creating DEEP water or new ROCK walls!)
  function computeTideGrid(baseCells, hm, noTide, tideValue) {
    const grid = new Uint8Array(baseCells);
    if (tideValue === 0) return grid;

    const rising = tideValue > 0;
    const seen = new Uint8Array(W * H);
    let cpage = [];

    // Seed BFS from all 4 ocean corners (exact DCSS dgn-shoals.cc:913-917)
    const corners = [
      1 * W + 1,
      1 * W + (W - 2),
      (H - 2) * W + 1,
      (H - 2) * W + (W - 2),
    ];
    for (const idx of corners) {
      if (!seen[idx]) {
        seen[idx] = 1;
        cpage.push(idx);
      }
    }

    while (cpage.length) {
      const npage = [];
      for (const idx of cpage) {
        const cur = grid[idx];
        const wasWet = cur === DEEP || cur === SHALLOW;

        if (!noTide[idx] && (cur === SAND || cur === SHALLOW)) {
          const effH = hm[idx] - tideValue;
          let nf = featureByHeight(effH);
          // Exact DCSS rule (dgn-shoals.cc:873-877): never sprout new walls or deep water!
          if (nf === ROCK) nf = SAND;
          if (nf === DEEP) nf = SHALLOW;
          if (rising && cur === SAND && nf === SHALLOW) {
            grid[idx] = SHALLOW;
          } else if (!rising && cur === SHALLOW && nf === SAND) {
            grid[idx] = SAND;
          }
        }

        const isWetNow = grid[idx] === DEEP || grid[idx] === SHALLOW;
        // Rising tide propagates through wet tiles (including newly flooded coastal sand!);
        // Falling tide propagates through ocean-connected water that was wet at neutral tide.
        const canPropagate = rising ? isWetNow : wasWet;
        if (!canPropagate) continue;

        const cx = idx % W, cy = (idx / W) | 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            const nx = cx + dx, ny = cy + dy;
            if (nx < 1 || ny < 1 || nx >= W - 1 || ny >= H - 1) continue;
            const ni = ny * W + nx;
            if (seen[ni]) continue;
            const nf = grid[ni];
            if (nf === DEEP || nf === SHALLOW || nf === SAND) {
              seen[ni] = 1;
              npage.push(ni);
            }
          }
        }
      }
      cpage = npage;
    }
    return grid;
  }

  // ---- Connectivity & Pathfinding helpers ----

  function bfsPathGrid(grid, blocked, start, goal) {
    const prev = new Int32Array(W * H).fill(-1);
    const q = new Int32Array(W * H);
    let head = 0, tail = 0;
    const sIdx = start.y * W + start.x;
    const gIdx = goal.y * W + goal.x;
    if (!isWalkableCell(grid[sIdx]) || !isWalkableCell(grid[gIdx])) return [];
    if (blocked && (blocked[sIdx] || blocked[gIdx])) return [];
    prev[sIdx] = sIdx;
    q[tail++] = sIdx;
    const dirs = [1, -1, W, -W];
    while (head < tail) {
      const cur = q[head++];
      if (cur === gIdx) {
        const path = [];
        let p = cur;
        while (p !== sIdx) {
          path.push({ x: p % W, y: (p / W) | 0 });
          p = prev[p];
        }
        path.push({ x: start.x, y: start.y });
        path.reverse();
        return path;
      }
      const cx = cur % W, cy = (cur / W) | 0;
      for (const d of dirs) {
        const nx = cx + (d === 1 ? 1 : d === -1 ? -1 : 0);
        const ny = cy + (d === W ? 1 : d === -W ? -1 : 0);
        if (nx < 1 || ny < 1 || nx >= W - 1 || ny >= H - 1) continue;
        const ni = cur + d;
        if (prev[ni] !== -1 || (blocked && blocked[ni])) continue;
        if (!isWalkableCell(grid[ni])) continue;
        prev[ni] = cur;
        q[tail++] = ni;
      }
    }
    return [];
  }

  function countReachableGrid(grid, blocked, start) {
    const seen = new Uint8Array(W * H);
    const q = new Int32Array(W * H);
    let head = 0, tail = 0;
    const sIdx = start.y * W + start.x;
    if (!isWalkableCell(grid[sIdx]) || (blocked && blocked[sIdx])) return 0;
    seen[sIdx] = 1;
    q[tail++] = sIdx;
    while (head < tail) {
      const cur = q[head++];
      const cx = cur % W, cy = (cur / W) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 1 || ny < 1 || nx >= W - 1 || ny >= H - 1) continue;
        const ni = ny * W + nx;
        if (seen[ni] || (blocked && blocked[ni]) || !isWalkableCell(grid[ni])) continue;
        seen[ni] = 1;
        q[tail++] = ni;
      }
    }
    return tail;
  }

  function findWalkableComponents(grid) {
    const compId = new Int32Array(W * H).fill(-1);
    const comps = [];
    const q = new Int32Array(W * H);
    for (let y = 2; y < H - 2; y++) {
      for (let x = 2; x < W - 2; x++) {
        const start = y * W + x;
        if (compId[start] !== -1 || !isWalkableCell(grid[start])) continue;
        const cid = comps.length;
        let head = 0, tail = 0;
        compId[start] = cid;
        q[tail++] = start;
        const tiles = [];
        while (head < tail) {
          const cur = q[head++];
          tiles.push(cur);
          const cx = cur % W, cy = (cur / W) | 0;
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nx = cx + dx, ny = cy + dy;
            if (nx < 1 || ny < 1 || nx >= W - 1 || ny >= H - 1) continue;
            const ni = ny * W + nx;
            if (compId[ni] !== -1 || !isWalkableCell(grid[ni])) continue;
            compId[ni] = cid;
            q[tail++] = ni;
          }
        }
        comps.push({ id: cid, tiles });
      }
    }
    return { comps, compId };
  }

  // Organic DCSS dgn_shoals_connect_point() sandbar / shallow ford raiser!
  function connectViaOrganicShoal(hm, cells, vaultMask, rng, ax, ay, bx, by) {
    const steps = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
    const track = [];
    for (let i = 0; i <= steps; i++) {
      const t = steps === 0 ? 0 : i / steps;
      const wobble = Math.sin(t * Math.PI) * (rng() - 0.5) * 3.0;
      const dx = bx - ax, dy = by - ay;
      const len = Math.hypot(dx, dy) || 1;
      const px = Math.max(3, Math.min(W - 4, Math.round(ax + dx * t + (-dy / len) * wobble)));
      const py = Math.max(3, Math.min(H - 4, Math.round(ay + dy * t + (dx / len) * wobble)));
      if (!track.length || track[track.length - 1].x !== px || track[track.length - 1].y !== py) {
        track.push({ x: px, y: py });
      }
    }
    const radius = 3;
    const nPoints = 14;
    for (const tc of track) {
      // Raise organic sandbar & shallow rim around track point
      let sum = 0, cnt = 0;
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          if (dx * dx + dy * dy > radius * radius) continue;
          const tx = tc.x + dx, ty = tc.y + dy;
          if (tx < 3 || ty < 3 || tx >= W - 3 || ty >= H - 3) continue;
          sum += hm[ty * W + tx];
          cnt++;
        }
      }
      const avg = cnt ? sum / cnt : -33;
      if (avg < SHT_FLOOR) {
        const delta = Math.max(8, Math.round((SHT_FLOOR - avg) / 3));
        dgnIslandCentredAt(hm, rng, tc.x, tc.y, nPoints, radius, delta, delta + 18, 3, false);
      }
    }
    // Smooth and clamp along track (exact DCSS _shoals_connecting_point_smooth & clamp!)
    const minH = Math.trunc((SHT_SHALLOW_WATER + SHT_FLOOR) / 2); // -15 (shallow -> emerges at low tide!)
    for (let i = 0; i < track.length; i++) {
      const p = track[i];
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const tx = p.x + dx, ty = p.y + dy;
          if (tx < 3 || ty < 3 || tx >= W - 3 || ty >= H - 3) continue;
          if (vaultMask[ty * W + tx]) continue;
          dgnSmoothHeightAt(hm, tx, ty, 1);
          if (hm[ty * W + tx] > SHT_ROCK - 1) hm[ty * W + tx] = SHT_ROCK - 1;
        }
      }
      // Guarantee cardinal 2-tile wide traversable shallow/sandbar spine
      for (let dy = 0; dy <= 1; dy++) {
        for (let dx = 0; dx <= 1; dx++) {
          const tx = p.x + dx, ty = p.y + dy;
          if (tx < 3 || ty < 3 || tx >= W - 3 || ty >= H - 3) continue;
          const k = ty * W + tx;
          if (vaultMask[k]) continue;
          if (hm[k] < minH) hm[k] = minH + rng.range(0, 12);
          if (hm[k] >= SHT_ROCK) hm[k] = SHT_ROCK - 15;
        }
      }
      // Also connect diagonal step if x and y both changed
      if (i > 0 && track[i - 1].x !== p.x && track[i - 1].y !== p.y) {
        const k = track[i - 1].y * W + p.x;
        if (!vaultMask[k]) {
          if (hm[k] < minH) hm[k] = minH + 4;
          if (hm[k] >= SHT_ROCK) hm[k] = SHT_ROCK - 15;
        }
      }
    }
    applyHeightmapToCells(hm, cells, vaultMask);
  }

  function carveHarborPier(cells, hm, vaultMask, noTide, ax, ay, bx, by, pierPosts) {
    // Clean L-shaped weathered timber boardwalk pier spanning open water between two island shores
    const drawSeg = (x0, y0, x1, y1) => {
      const sx = Math.sign(x1 - x0), sy = Math.sign(y1 - y0);
      let x = x0, y = y0;
      const horiz = Math.abs(x1 - x0) >= Math.abs(y1 - y0);
      let prevWater = false;
      while (true) {
        const idx = y * W + x;
        const c = cells[idx];
        const isWater = c === DEEP || c === SHALLOW;
        if (isWater) {
          for (let w = 0; w < 2; w++) {
            const tx = horiz ? x : x + w;
            const ty = horiz ? y + w : y;
            if (tx < 3 || ty < 3 || tx >= W - 3 || ty >= H - 3) continue;
            const k = ty * W + tx;
            if (vaultMask[k] && cells[k] === HULL) continue;
            cells[k] = DECK;
            vaultMask[k] = 1;
            noTide[k] = 1;
            if (hm[k] < 10) hm[k] = 10;
          }
          if (!prevWater && pierPosts) {
            const px = horiz ? x - sx : x;
            const py = horiz ? y : y - sy;
            if (px >= 3 && py >= 3 && px < W - 3 && py < H - 3 && cells[py * W + px] === SAND) {
              pierPosts.push({ x: px, y: py });
            }
          }
        } else if (prevWater && pierPosts && c === SAND) {
          pierPosts.push({ x, y });
        }
        prevWater = isWater;
        if (x === x1 && y === y1) break;
        if (x !== x1) x += sx; else y += sy;
      }
    };
    if (Math.abs(bx - ax) >= Math.abs(by - ay)) {
      drawSeg(ax, ay, bx, ay);
      drawSeg(bx, ay, bx, by);
    } else {
      drawSeg(ax, ay, ax, by);
      drawSeg(ax, by, bx, by);
    }
  }

  function generate(seed, level = 1) {
    const rng = makeRng(`${seed}:shoals-dcss0341:${level}`);
    const hm = new Int32Array(W * H).fill(SHT_SHALLOW_WATER - 3); // -33 (exact DCSS)
    const cells = new Uint8Array(W * H);
    const vaultMask = new Uint8Array(W * H);
    const noTide = new Uint8Array(W * H);
    const pierPosts = [];

    // 1. Exact DCSS 0.34.1 dgn_build_shoals_level() heightmap pipeline!
    const shoalsDepth = level - 1; // 1F:0 -> 20 islands, 2F:1 -> 18 islands, 3F:2 -> 16 islands
    const nislands = 20 - shoalsDepth * 2;
    const { centres: rawCentres, atollCount } = buildShoalsIslands(hm, rng, nislands);
    const cliffCount = buildShoalsCliffs(hm, rng);
    dgnSmoothHeights(hm, 1, 1);
    applyHeightmapToCells(hm, cells, null);
    deepenWater(hm, cells);
    deepenEdges(hm);
    smoothWater(hm);
    applyHeightmapToCells(hm, cells, null);

    // Smooth isolated 1x1 rock specks into high coastal sand dunes while keeping all multi-tile DCSS cliff ridges intact
    for (let y = 2; y < H - 2; y++) {
      for (let x = 2; x < W - 2; x++) {
        const idx = y * W + x;
        if (cells[idx] !== ROCK) continue;
        const nRock =
          (cells[idx - 1] === ROCK ? 1 : 0) +
          (cells[idx + 1] === ROCK ? 1 : 0) +
          (cells[idx - W] === ROCK ? 1 : 0) +
          (cells[idx + W] === ROCK ? 1 : 0);
        if (nRock === 0) {
          hm[idx] = 95;
          cells[idx] = SAND;
        }
      }
    }

    // 2. Sculpt Floor-Specific Shipwreck Vaults directly onto the organic heightmap!
    //    - 3F (Shoals:4): 6 scattered broken pirate galleon hulls (14x9, 1 Wave Rune + 5 decoys)
    //    - 1F-2F: 2 (1F) or 3 (2F) breached half-hull shipwreck ruins (9x6)
    let runePos = null;
    let fortress = null;
    const wrecks = [];
    const ruins = [];

    if (level === 3) {
      const HULL_EAST = [
        '#########     ',
        '#.......###   ',
        '#.........##  ',
        '#..........## ',
        '#...........# ',
        '#..........## ',
        '#.........##  ',
        '#.......###   ',
        '#########     ',
      ];
      const HULL_WEST = HULL_EAST.map(row => row.split('').reverse().join(''));
      const hw = HULL_EAST[0].length; // 14
      const hh = HULL_EAST.length;    // 9
      const oxOff = hw >> 1;          // 7
      const oyOff = hh >> 1;          // 4

      // Score candidate wreck centers across the organic heightmap & pick 6 via farthest-point sampling!
      const candidates = [];
      for (let cy = 8; cy <= H - 9; cy += 2) {
        for (let cx = 11; cx <= W - 12; cx += 2) {
          let landScore = 0;
          for (let dy = -oyOff; dy <= oyOff; dy += 2) {
            for (let dx = -oxOff; dx <= oxOff; dx += 2) {
              const c = cells[(cy + dy) * W + (cx + dx)];
              if (c === SAND) landScore += 3;
              else if (c === SHALLOW) landScore += 2;
              else if (c === ROCK) landScore -= 1;
            }
          }
          candidates.push({ cx, cy, score: landScore + rng() * 6 });
        }
      }
      candidates.sort((a, b) => b.score - a.score);

      const chosenSpots = [];
      // Pick first spot from top 15 natural island candidates for seed-to-seed variety
      const firstPick = candidates[rng.random2(Math.min(18, candidates.length))];
      chosenSpots.push({ cx: firstPick.cx, cy: firstPick.cy });

      while (chosenSpots.length < 6) {
        let bestCand = null;
        let bestVal = -1e9;
        for (const cand of candidates) {
          let minEllip = 1e9;
          let overlaps = false;
          for (const s of chosenSpots) {
            const dx = Math.abs(cand.cx - s.cx);
            const dy = Math.abs(cand.cy - s.cy);
            if (dx < 16 && dy < 11) { overlaps = true; break; }
            const ed = Math.hypot(dx / 17, dy / 12);
            if (ed < minEllip) minEllip = ed;
          }
          if (overlaps) continue;
          // Blend generous spread with natural coastal island affinity
          const val = Math.min(minEllip, 2.2) * 28 + cand.score * 0.45;
          if (val > bestVal) { bestVal = val; bestCand = cand; }
        }
        if (!bestCand) {
          // Relaxed fallback if a seed has unusually tight spacing
          for (const cand of candidates) {
            if (chosenSpots.every(s => Math.abs(cand.cx - s.cx) >= 15 || Math.abs(cand.cy - s.cy) >= 10)) {
              bestCand = cand;
              break;
            }
          }
        }
        if (!bestCand) break;
        chosenSpots.push({ cx: bestCand.cx, cy: bestCand.cy });
      }

      const runeIdx = rng.random2(chosenSpots.length);
      for (let wi = 0; wi < chosenSpots.length; wi++) {
        const { cx, cy } = chosenSpots[wi];
        const isRuneWreck = (wi === runeIdx);
        const faceWest = ((wi + rng.random2(2)) % 2 === 1);
        const bp = faceWest ? HULL_WEST : HULL_EAST;

        // Gently beach each shipwreck onto an organic sand/shallow shoal apron (without destroying nearby natural cliffs outside)
        for (let dy = -oyOff - 2; dy <= oyOff + 2; dy++) {
          for (let dx = -oxOff - 2; dx <= oxOff + 2; dx++) {
            const tx = cx + dx, ty = cy + dy;
            if (tx < 3 || ty < 3 || tx >= W - 3 || ty >= H - 3) continue;
            const k = ty * W + tx;
            const d = Math.hypot(dx / (oxOff + 2.1), dy / (oyOff + 2.1));
            if (d <= 0.96) {
              if (!vaultMask[k]) {
                cells[k] = SAND;
                hm[k] = Math.max(hm[k], 14 + rng.range(0, 18));
                if (hm[k] >= SHT_ROCK) hm[k] = 60;
              }
            } else if (d <= 1.15 && cells[k] === DEEP) {
              cells[k] = SHALLOW;
              hm[k] = Math.max(hm[k], -18 + rng.range(0, 12));
            }
          }
        }

        // Stamp enclosed broken pirate galleon hull walls & tide-immune interior plank deck
        for (let r = 0; r < hh; r++) {
          for (let c = 0; c < hw; c++) {
            const ch = bp[r][c];
            if (ch === ' ') continue;
            const tx = cx - oxOff + c;
            const ty = cy - oyOff + r;
            const k = ty * W + tx;
            cells[k] = ch === '#' ? HULL : DECK;
            vaultMask[k] = 1;
            noTide[k] = 1;
            hm[k] = ch === '#' ? SHT_ROCK : 32;
          }
        }

        // Carve 2-3 wide shattered hull breaches (south breach + stern breach + occasional north crack)
        const breaches = [];
        const sShift = faceWest ? 1 : -1;
        for (let dx = -1; dx <= 1; dx++) {
          const bx = cx + sShift + dx, by = cy + oyOff;
          const k = by * W + bx;
          cells[k] = DECK; vaultMask[k] = 1; noTide[k] = 1; hm[k] = 28;
          // Clear immediate exterior step so breaches never face solid rock
          const ek = (by + 1) * W + bx;
          if (!vaultMask[ek] && cells[ek] === ROCK) { cells[ek] = SAND; hm[ek] = 24; }
        }
        breaches.push({ x: cx + sShift, y: cy + oyOff });

        const sternX = faceWest ? (cx - oxOff + hw - 1) : (cx - oxOff);
        const sternOut = faceWest ? 1 : -1;
        for (let dy = -1; dy <= 1; dy++) {
          const by = cy + dy;
          const k = by * W + sternX;
          cells[k] = DECK; vaultMask[k] = 1; noTide[k] = 1; hm[k] = 28;
          const ek = by * W + (sternX + sternOut);
          if (!vaultMask[ek] && cells[ek] === ROCK) { cells[ek] = SAND; hm[ek] = 24; }
        }
        breaches.push({ x: sternX, y: cy });

        if (wi % 3 === 1) {
          for (let dx = 0; dx <= 1; dx++) {
            const bx = cx + sShift + dx, by = cy - oyOff;
            const k = by * W + bx;
            cells[k] = DECK; vaultMask[k] = 1; noTide[k] = 1; hm[k] = 28;
            const ek = (by - 1) * W + bx;
            if (!vaultMask[ek] && cells[ek] === ROCK) { cells[ek] = SAND; hm[ek] = 24; }
          }
          breaches.push({ x: cx + sShift, y: cy - oyOff });
        }

        const wreck = {
          id: wi,
          cx: cx + sShift,
          cy,
          faceWest,
          x0: cx - oxOff, y0: cy - oyOff,
          w: hw, h: hh,
          isRune: isRuneWreck,
          breaches,
        };
        wrecks.push(wreck);
        if (isRuneWreck) {
          runePos = { x: wreck.cx, y: wreck.cy };
          fortress = { cx: wreck.cx, cy: wreck.cy, rx: oxOff + 2, ry: oyOff + 2 };
        }
      }
    } else {
      // 1F-2F Breached Half-Hull Shipwreck Ruins (2 on 1F, 3 on 2F) placed organically on real heightmap islands!
      const RUIN_BLUEPRINTS = [
        [
          '#######  ',
          '#.....## ',
          '#....... ',
          '#....... ',
          '#.....## ',
          '###..##  ',
        ],
        [
          '  #######',
          ' ##.....#',
          ' .......#',
          ' .......#',
          ' ##.....#',
          '  ##..###',
        ],
        [
          '##...### ',
          '#......# ',
          '#.......#',
          '#.......#',
          '#......# ',
          '####..## ',
        ],
      ];
      const ruinTarget = level === 1 ? 2 : 3;
      const rw = 9, rh = 6;
      const cands = [];
      for (let oy = 8; oy <= H - rh - 8; oy += 2) {
        for (let ox = 8; ox <= W - rw - 8; ox += 2) {
          let sc = 0;
          for (let r = 0; r < rh; r++) {
            for (let c = 0; c < rw; c++) {
              const cell = cells[(oy + r) * W + (ox + c)];
              if (cell === SAND) sc += 3;
              else if (cell === SHALLOW) sc += 1;
              else if (cell === ROCK) sc -= 3;
              else sc -= 2;
            }
          }
          if (sc > 10) cands.push({ ox, oy, cx: ox + 4, cy: oy + 3, sc: sc + rng() * 8 });
        }
      }
      cands.sort((a, b) => b.sc - a.sc);
      for (let ri = 0; ri < ruinTarget && cands.length; ri++) {
        let pick = null;
        for (const c of cands) {
          if (ruins.every(rn => Math.hypot(c.cx - rn.cx, c.cy - rn.cy) >= 18)) {
            pick = c;
            break;
          }
        }
        if (!pick) pick = cands[0];
        const bp = RUIN_BLUEPRINTS[(ri + level + rng.random2(3)) % RUIN_BLUEPRINTS.length];
        for (let dy = -1; dy <= rh; dy++) {
          for (let dx = -1; dx <= rw; dx++) {
            const tx = pick.ox + dx, ty = pick.oy + dy;
            const k = ty * W + tx;
            if (!vaultMask[k]) {
              cells[k] = SAND;
              hm[k] = Math.max(hm[k], 16 + rng.range(0, 14));
              if (hm[k] >= SHT_ROCK) hm[k] = 55;
            }
          }
        }
        for (let r = 0; r < rh; r++) {
          for (let c = 0; c < rw; c++) {
            const ch = bp[r][c];
            if (ch === ' ') continue;
            const k = (pick.oy + r) * W + (pick.ox + c);
            cells[k] = ch === '#' ? HULL : DECK;
            vaultMask[k] = 1;
            noTide[k] = 1;
            hm[k] = ch === '#' ? SHT_ROCK : 30;
          }
        }
        ruins.push({ cx: pick.cx, cy: pick.cy, x0: pick.ox, y0: pick.oy, w: rw, h: rh, idx: ri });
      }
    }

    // 3. Connect ALL walkable components (exact DCSS dgn_shoals_connect_point organic sandbars + 1-3 short harbor piers!)
    let piersBuilt = 0;
    const maxPiers = level === 2 ? 2 : 3;
    for (let iter = 0; iter < 30; iter++) {
      const { comps } = findWalkableComponents(cells);
      if (comps.length <= 1) break;
      comps.sort((a, b) => b.tiles.length - a.tiles.length);
      const main = comps[0];
      // Connect any significant island (size >= 4) or any component holding a deck/ruin/wreck
      const targetComp = comps.slice(1).find(c =>
        c.tiles.length >= 4 || c.tiles.some(idx => cells[idx] === DECK)
      );
      if (!targetComp) break;

      // Find closest tile pair between main archipelago and targetComp
      let bestDist2 = 1e9;
      let bestA = main.tiles[0], bestB = targetComp.tiles[0];
      const stepA = Math.max(1, Math.floor(main.tiles.length / 260));
      const stepB = Math.max(1, Math.floor(targetComp.tiles.length / 120));
      for (let i = 0; i < main.tiles.length; i += stepA) {
        const a = main.tiles[i];
        const ax = a % W, ay = (a / W) | 0;
        for (let j = 0; j < targetComp.tiles.length; j += stepB) {
          const b = targetComp.tiles[j];
          const bx = b % W, by = (b / W) | 0;
          const d2 = (ax - bx) * (ax - bx) + (ay - by) * (ay - by);
          if (d2 < bestDist2) { bestDist2 = d2; bestA = a; bestB = b; }
        }
      }
      const ax = bestA % W, ay = (bestA / W) | 0;
      const bx = bestB % W, by = (bestB / W) | 0;
      const dist = Math.hypot(bx - ax, by - ay);
      const bothDrySand = cells[bestA] === SAND && cells[bestB] === SAND && !vaultMask[bestA] && !vaultMask[bestB];
      const usePier = bothDrySand && piersBuilt < maxPiers && dist >= 4 && dist <= 12 && rng() < 0.50;
      if (usePier) {
        carveHarborPier(cells, hm, vaultMask, noTide, ax, ay, bx, by, pierPosts);
        piersBuilt++;
      } else {
        connectViaOrganicShoal(hm, cells, vaultMask, rng, ax, ay, bx, by);
      }
    }

    // Add 1-2 scenic pirate-harbor boardwalk piers spanning cleanly between two dry sandy shores!
    if (piersBuilt < 2) {
      for (let tries = 0; tries < 280 && piersBuilt < 2; tries++) {
        const horiz = rng() < 0.5;
        const sx = 10 + rng.random2(W - 20);
        const sy = 10 + rng.random2(H - 20);
        if (cells[sy * W + sx] !== SAND || vaultMask[sy * W + sx]) continue;
        // Require 2-tile wide sandy landing at start shore
        const perpX = horiz ? 0 : 1, perpY = horiz ? 1 : 0;
        if (cells[(sy + perpY) * W + (sx + perpX)] !== SAND || vaultMask[(sy + perpY) * W + (sx + perpX)]) continue;
        const dx = horiz ? (rng() < 0.5 ? 1 : -1) : 0;
        const dy = horiz ? 0 : (rng() < 0.5 ? 1 : -1);
        let waterRun = 0, ex = sx, ey = sy, hitLand = false;
        for (let step = 1; step <= 11; step++) {
          const tx = sx + dx * step, ty = sy + dy * step;
          if (tx < 6 || ty < 6 || tx >= W - 6 || ty >= H - 6) break;
          const c0 = cells[ty * W + tx];
          const c1 = cells[(ty + perpY) * W + (tx + perpX)];
          if ((c0 === DEEP || c0 === SHALLOW) && (c1 === DEEP || c1 === SHALLOW)) {
            waterRun++;
          } else if (
            c0 === SAND && c1 === SAND &&
            !vaultMask[ty * W + tx] && !vaultMask[(ty + perpY) * W + (tx + perpX)] &&
            waterRun >= 4
          ) {
            ex = tx; ey = ty; hitLand = true; break;
          } else {
            break;
          }
        }
        if (hitLand && pierPosts.every(p => Math.hypot(p.x - sx, p.y - sy) >= 14)) {
          carveHarborPier(cells, hm, vaultMask, noTide, sx, sy, ex, ey, pierPosts);
          piersBuilt++;
        }
      }
    }

    // Guarantee every 3F shipwreck interior is connected to the largest walkable archipelago component
    if (level === 3) {
      const { comps: wComps, compId: wCompId } = findWalkableComponents(cells);
      wComps.sort((a, b) => b.tiles.length - a.tiles.length);
      const mainCid = wComps[0].id;
      for (const wr of wrecks) {
        const idx = (wr.cy + 1) * W + wr.cx;
        if (wCompId[idx] !== mainCid) {
          const anchor = wComps[0].tiles[0];
          const b = wr.breaches[0];
          connectViaOrganicShoal(hm, cells, vaultMask, rng, anchor % W, (anchor / W) | 0, b.x, b.y + 1);
        }
      }
    }

    // 4. Precompute Authentic DCSS 0.34.1 Low (-18) & High (+25) Tide Grids!
    let lowCells = computeTideGrid(cells, hm, noTide, LOW_TIDE);
    let highCells = computeTideGrid(cells, hm, noTide, HIGH_TIDE);

    // 5. Pick Upstairs & Downstairs / Rune positions (strictly on high dry SAND/DECK in the main component!)
    const { comps: mainComps } = findWalkableComponents(cells);
    mainComps.sort((a, b) => b.tiles.length - a.tiles.length);
    const mainSet = new Set(mainComps[0].tiles);

    const dryMainSand = mainComps[0].tiles.filter(idx =>
      highCells[idx] === SAND && !vaultMask[idx]
    );
    const fallbackMainSand = dryMainSand.length ? dryMainSand : mainComps[0].tiles.filter(idx =>
      cells[idx] === SAND && !vaultMask[idx]
    );

    function pickBestDryTile(scoreFn) {
      let bestIdx = fallbackMainSand[0];
      let bestScore = -1e9;
      for (const idx of fallbackMainSand) {
        const x = idx % W, y = (idx / W) | 0;
        if (x < 5 || y < 5 || x >= W - 5 || y >= H - 5) continue;
        // Prefer open sand with 3+ walkable neighbors
        let openN = 0;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          if (isWalkableCell(cells[(y + dy) * W + (x + dx)])) openN++;
        }
        if (openN < 3) continue;
        const sc = scoreFn(x, y, idx);
        if (sc > bestScore) { bestScore = sc; bestIdx = idx; }
      }
      const rx = bestIdx % W, ry = (bestIdx / W) | 0;
      noTide[bestIdx] = 1;
      if (hm[bestIdx] < 30) hm[bestIdx] = 30;
      return { x: rx, y: ry };
    }

    let upstairs, exit;
    if (level === 3) {
      // Place upstairs on dry open beach well away from all 6 shipwreck hulls & farthest from the Wave Rune!
      upstairs = pickBestDryTile((x, y) => {
        const minWreckDist = Math.min(...wrecks.map(wr => Math.hypot(x - wr.cx, y - wr.cy)));
        const runeDist = Math.hypot(x - runePos.x, y - runePos.y);
        return Math.min(minWreckDist, 14) * 3.0 + runeDist * 0.7;
      });
      exit = { x: runePos.x, y: runePos.y };
    } else {
      // 1F-2F: Upstairs near one side of the archipelago, Downstairs at the far end!
      const startCorner = rng.random2(4);
      const tx0 = (startCorner & 1) ? W - 8 : 8;
      const ty0 = (startCorner & 2) ? H - 8 : 8;
      upstairs = pickBestDryTile((x, y) => -Math.hypot(x - tx0, y - ty0));
      exit = pickBestDryTile((x, y) => Math.hypot(x - upstairs.x, y - upstairs.y));
    }

    // Recompute tide grids cleanly after marking stair noTide squares
    lowCells = computeTideGrid(cells, hm, noTide, LOW_TIDE);
    highCells = computeTideGrid(cells, hm, noTide, HIGH_TIDE);

    // Build intertidal flag mask (1 = dry wet sand at Low Tide, floods to shallow surf at High Tide!)
    const intertidal = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) {
      if (lowCells[i] === SAND && highCells[i] === SHALLOW) intertidal[i] = 1;
    }

    // 6. Build list of distinct organic dry island lobes for balanced prop distribution across the map!
    const islands = [];
    const seenSand = new Uint8Array(W * H);
    for (const c of rawCentres) {
      // Snap each DCSS island center to nearby dry SAND if it formed land
      let sx = c.x, sy = c.y, found = false;
      for (let rad = 0; rad <= 5 && !found; rad++) {
        for (let dy = -rad; dy <= rad && !found; dy++) {
          for (let dx = -rad; dx <= rad; dx++) {
            const nx = c.x + dx, ny = c.y + dy;
            if (!inMargin(nx, ny, 4)) continue;
            const k = ny * W + nx;
            if (cells[k] === SAND && mainSet.has(k)) { sx = nx; sy = ny; found = true; break; }
          }
        }
      }
      if (!found) continue;
      if (islands.some(isl => Math.hypot(isl.cx - sx, isl.cy - sy) < 8)) continue;
      islands.push({ cx: sx, cy: sy, rx: 7, ry: 6, role: 'island' });
    }
    // Supplement with any large uncovered dry-sand areas
    for (let y = 8; y < H - 8; y += 6) {
      for (let x = 8; x < W - 8; x += 6) {
        const k = y * W + x;
        if (cells[k] !== SAND || !mainSet.has(k) || seenSand[k]) continue;
        if (islands.every(isl => Math.hypot(isl.cx - x, isl.cy - y) >= 11)) {
          islands.push({ cx: x, cy: y, rx: 6, ry: 5, role: 'island' });
        }
        seenSand[k] = 1;
      }
    }

    // 7. Place ALL 22 Pure-1x Landmarks & Coastal Props with strict footprint & BFS safety!
    const blocked = new Uint8Array(W * H);
    const props = [];
    const reserved = [upstairs, exit];
    if (runePos) reserved.push(runePos);
    const breachClearList = [];
    for (const wr of wrecks) {
      for (const b of wr.breaches) breachClearList.push(b);
    }

    const requiredTargets = [exit];
    if (level === 3) {
      for (const wr of wrecks) requiredTargets.push({ x: wr.cx, y: wr.cy + 1 });
    }

    function allTargetsReachable(grid, blk, start, targets) {
      const sIdx = start.y * W + start.x;
      if (!isWalkableCell(grid[sIdx]) || blk[sIdx]) return false;
      const need = new Set();
      for (const t of targets) {
        const ti = t.y * W + t.x;
        if (!isWalkableCell(grid[ti]) || blk[ti]) return false;
        if (ti !== sIdx) need.add(ti);
      }
      if (!need.size) return true;
      const seen = new Uint8Array(W * H);
      const q = new Int32Array(W * H);
      let head = 0, tail = 0;
      seen[sIdx] = 1;
      q[tail++] = sIdx;
      while (head < tail) {
        const cur = q[head++];
        const cx = cur % W, cy = (cur / W) | 0;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = cx + dx, ny = cy + dy;
          if (nx < 1 || ny < 1 || nx >= W - 1 || ny >= H - 1) continue;
          const ni = ny * W + nx;
          if (seen[ni] || blk[ni] || !isWalkableCell(grid[ni])) continue;
          seen[ni] = 1;
          if (need.has(ni)) {
            need.delete(ni);
            if (!need.size) return true;
          }
          q[tail++] = ni;
        }
      }
      return false;
    }

    function nearReserved(x, y, dist) {
      if (reserved.some(p => Math.abs(p.x - x) <= dist && Math.abs(p.y - y) <= dist)) return true;
      if (breachClearList.some(b => Math.abs(b.x - x) <= 2 && Math.abs(b.y - y) <= 2)) return true;
      return false;
    }

    function nearHullWall(x, y, fw = 1, fh = 1, pad = 2) {
      for (let dy = -pad; dy < fh + pad; dy++) {
        for (let dx = -pad; dx < fw + pad; dx++) {
          const tx = x + dx, ty = y + dy;
          if (!inBounds(tx, ty)) continue;
          if (cells[ty * W + tx] === HULL) return true;
        }
      }
      return false;
    }

    function canPlaceFootprint(x, y, fw, fh, allowedTiles, gridRef = cells) {
      for (let dy = 0; dy < fh; dy++) {
        for (let dx = 0; dx < fw; dx++) {
          const tx = x + dx, ty = y + dy;
          if (tx < 3 || ty < 3 || tx >= W - 3 || ty >= H - 3) return false;
          const k = ty * W + tx;
          if (blocked[k]) return false;
          if (!allowedTiles.includes(gridRef[k])) return false;
          if (nearReserved(tx, ty, 2)) return false;
        }
      }
      return true;
    }

    function commitProp(prop, fw = 1, fh = 1, checkBfs = true, solid = true) {
      const marks = [];
      if (solid) {
        for (let dy = 0; dy < fh; dy++) {
          for (let dx = 0; dx < fw; dx++) {
            const k = (prop.y + dy) * W + (prop.x + dx);
            blocked[k] = 1;
            marks.push(k);
          }
        }
        if (checkBfs && !allTargetsReachable(highCells, blocked, upstairs, requiredTargets)) {
          for (const k of marks) blocked[k] = 0;
          return false;
        }
      }
      props.push(prop);
      return true;
    }

    // 7a. 3F Signature DCSS Shoals:4 Multi-Zone Broken Shipwreck Enclosures (clean, uncluttered composition!)
    if (level === 3) {
      for (const wr of wrecks) {
        const { cx, cy, isRune, id, faceWest } = wr;
        const deckClear = (tx, ty) =>
          cells[ty * W + tx] === DECK &&
          cells[(ty - 1) * W + tx] !== HULL &&
          cells[ty * W + (tx - 1)] !== HULL &&
          cells[ty * W + (tx + 1)] !== HULL;
        if (isRune) {
          // Ceremonial Wave Rune Shrine centerpiece flanked by official Captain Marine & Dokuro-kun statues + cannons
          props.push({ x: cx, y: cy, kind: 'rune_shrine', spanW: 1 });
          for (const [dx, dy, kind] of [
            [-3, 0, 'marine_statue'], [3, 0, 'dokuro_statue'],
            [-3, 2, 'cannon'], [3, 2, 'cannon'],
          ]) {
            if (cells[(cy + dy) * W + (cx + dx)] === DECK) {
              commitProp({ x: cx + dx, y: cy + dy, kind, spanW: 1 }, 1, 1, true, true);
            }
          }
        } else {
          // 5 look-alike decoy broken shipwrecks — crisp 2-prop layout (1 focal centerpiece + 1 corner accent)
          const centerKinds = ['marine_helm', 'dokuro_statue', 'treasure_chest', 'marine_easel', 'cannon'];
          const accentPairs = [
            [-3, -2, 'captain_flag'],
            [3, -2, 'rum_barrels'],
            [-3, 2, 'lantern_post'],
            [3, 2, 'treasure_chest'],
            [-3, -2, 'cannon'],
          ];
          commitProp({ x: cx, y: cy, kind: centerKinds[id % centerKinds.length], spanW: 1 }, 1, 1, true, true);
          const [adx, ady, akind] = accentPairs[id % accentPairs.length];
          if (deckClear(cx + adx, cy + ady)) {
            commitProp({ x: cx + adx, y: cy + ady, kind: akind, spanW: 1 }, 1, 1, true, true);
          }
        }
        // Single stranded broken galleon piece near one outer wreck cove (spaced cleanly away from hull)
        if (id === 0) {
          const realKind = faceWest ? 'pirate_ship_bow' : 'pirate_ship_stern';
          const sx = cx + (faceWest ? 8 : -11);
          const sy = cy - 4;
          if (canPlaceFootprint(sx, sy, 3, 2, [SAND, SHALLOW], lowCells) && !nearHullWall(sx, sy, 3, 2, 1)) {
            commitProp({ x: sx, y: sy, kind: realKind, spanW: 3 }, 3, 2, true, true);
          }
        }
      }
    }

    // 7a-2. Furnish 1F-2F Breached Half-Hull Shipwreck Ruins (clean 2-prop layout with open deck space!)
    if (level < 3) {
      const ruinSets = [
        [[0, 1, 'marine_statue'], [-2, 1, 'treasure_chest']],
        [[-1, 0, 'marine_helm'], [2, 1, 'cannon']],
        [[0, 0, 'dokuro_statue'], [2, -1, 'rum_barrels']],
      ];
      for (const rn of ruins) {
        const items = ruinSets[rn.idx % ruinSets.length];
        for (const [dx, dy, kind] of items) {
          const tx = rn.cx + dx, ty = rn.cy + dy;
          if (cells[ty * W + tx] === DECK && !blocked[ty * W + tx] && !nearReserved(tx, ty, 1)) {
            commitProp({ x: tx, y: ty, kind, spanW: 1 }, 1, 1, true, true);
          }
        }
      }
    }

    // 7b. Spacious, Uncluttered Landmark & Coastal Prop Placement across real heightmap islands!
    const placedKinds = new Set(props.map(p => p.kind));

    function tryPlaceGlobally(kind, fw, fh, allowedTiles, minSep = 6, gridRef = highCells, preferNear = null) {
      for (let tries = 0; tries < 280; tries++) {
        let tx, ty;
        if (preferNear && tries < 80) {
          tx = Math.round(preferNear.cx + (rng() * 2 - 1) * 7);
          ty = Math.round(preferNear.cy + (rng() * 2 - 1) * 6);
        } else {
          tx = 4 + rng.random2(W - 8 - fw);
          ty = 4 + rng.random2(H - 8 - fh);
        }
        if (!canPlaceFootprint(tx, ty, fw, fh, allowedTiles, gridRef)) continue;
        // Keep outdoor props cleanly outside wreck/ruin decks and at least 2 tiles away from hull walls!
        if (cells[ty * W + tx] === DECK) continue;
        if (nearHullWall(tx, ty, fw, fh, 2)) continue;
        if (props.some(p => Math.abs(p.x - tx) < minSep && Math.abs(p.y - ty) < minSep)) continue;
        if (commitProp({ x: tx, y: ty, kind, spanW: fw }, fw, fh, true, true)) {
          placedKinds.add(kind);
          return true;
        }
      }
      return false;
    }

    // Curated floor landmarks (spaciously spaced focal sights!)
    if (level === 1) {
      tryPlaceGlobally('pirate_ship_bow', 3, 2, [SAND], 8, lowCells);
      tryPlaceGlobally('pirate_hut', 2, 2, [SAND], 8, highCells);
      tryPlaceGlobally('lighthouse', 2, 1, [SAND], 8, highCells);
      tryPlaceGlobally('dokuro_sandcastle', 2, 1, [SAND], 7, lowCells);
    } else if (level === 2) {
      tryPlaceGlobally('lighthouse', 2, 1, [SAND], 9, highCells);
      tryPlaceGlobally('pirate_ship_stern', 3, 2, [SAND], 8, lowCells);
      tryPlaceGlobally('pirate_hut', 2, 2, [SAND], 8, highCells);
      tryPlaceGlobally('dokuro_sandcastle', 2, 1, [SAND], 7, lowCells);
    } else {
      if (!placedKinds.has('pirate_ship_bow')) tryPlaceGlobally('pirate_ship_bow', 3, 2, [SAND, SHALLOW], 7, lowCells);
      if (!placedKinds.has('pirate_ship_stern')) tryPlaceGlobally('pirate_ship_stern', 3, 2, [SAND, SHALLOW], 7, lowCells);
      tryPlaceGlobally('lighthouse', 2, 1, [SAND], 8, highCells);
      tryPlaceGlobally('pirate_hut', 2, 2, [SAND], 8, highCells);
      tryPlaceGlobally('dokuro_sandcastle', 2, 1, [SAND], 7, lowCells);
    }

    // Breezy palm accents, shoreline rowboats & sparse Senchou beach sights (wide minSep for open sightlines!)
    const campPool = [
      'dokuro_statue', 'marine_helm', 'marine_easel', 'cannon',
      'treasure_chest', 'anchor', 'rum_barrels', 'parasol', 'captain_flag', 'driftwood',
    ];
    const palmTarget = level === 1 ? 9 : level === 2 ? 8 : 6;
    for (let p = 0; p < palmTarget; p++) {
      const isl = islands.length ? islands[(p * 2) % islands.length] : null;
      tryPlaceGlobally('palm_tree', 2, 1, [SAND], 7, highCells, isl);
    }
    const rowboatTarget = 2;
    for (let r = 0; r < rowboatTarget; r++) {
      const isl = islands.length ? islands[(r * 3 + 1) % islands.length] : null;
      tryPlaceGlobally('rowboat', 2, 1, [SAND], 10, lowCells, isl);
    }
    const campTarget = level === 3 ? 6 : 8;
    const campOffset = rng.random2(campPool.length);
    const coastalKinds = new Set(['anchor', 'driftwood']);
    for (let c = 0; c < campTarget; c++) {
      const kind = campPool[(campOffset + c) % campPool.length];
      const isl = islands.length ? islands[c % islands.length] : null;
      const ok = tryPlaceGlobally(kind, 1, 1, [SAND], 7, highCells, isl);
      if (!ok && coastalKinds.has(kind)) {
        tryPlaceGlobally(kind, 1, 1, [SAND], 6, lowCells, isl);
      }
    }

    // At most 2 lantern posts cleanly grounded at sandy pierheads
    let pierLanterns = 0;
    for (const pt of pierPosts) {
      if (pierLanterns >= 2) break;
      if (nearHullWall(pt.x, pt.y, 1, 1, 2)) continue;
      if (props.some(p => Math.abs(p.x - pt.x) <= 7 && Math.abs(p.y - pt.y) <= 7)) continue;
      if (canPlaceFootprint(pt.x, pt.y, 1, 1, [SAND, DECK], highCells)) {
        if (commitProp({ x: pt.x, y: pt.y, kind: 'lantern_post', spanW: 1 }, 1, 1, true, true)) {
          placedKinds.add('lantern_post');
          pierLanterns++;
        }
      }
    }
    if (!placedKinds.has('lantern_post')) {
      tryPlaceGlobally('lantern_post', 1, 1, [SAND], 7, highCells);
    }

    // 7c. Sparse Coral Reefs in turquoise shallow lagoons & Navigation Buoys in deep channels!
    const coralTarget = level === 2 ? 14 : 10;
    for (let tries = 0, placed = 0; tries < 600 && placed < coralTarget; tries++) {
      const tx = 3 + rng.random2(W - 6);
      const ty = 3 + rng.random2(H - 6);
      const k = ty * W + tx;
      if (lowCells[k] !== SHALLOW) continue;
      if (blocked[k] || nearReserved(tx, ty, 3) || nearHullWall(tx, ty, 1, 1, 2)) continue;
      if (props.some(p => Math.abs(p.x - tx) <= 7 && Math.abs(p.y - ty) <= 7)) continue;
      const kind = placed % 2 === 0 ? 'coral_pink' : 'coral_teal';
      if (commitProp({ x: tx, y: ty, kind, spanW: 1 }, 1, 1, true, true)) placed++;
    }

    const buoyTarget = level === 2 ? 5 : 4;
    for (let tries = 0, placed = 0; tries < 500 && placed < buoyTarget; tries++) {
      const tx = 4 + rng.random2(W - 8);
      const ty = 4 + rng.random2(H - 8);
      const k = ty * W + tx;
      if (cells[k] !== DEEP) continue;
      let nearShallow = false;
      for (let dy = -3; dy <= 3 && !nearShallow; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const nk = (ty + dy) * W + (tx + dx);
          if (cells[nk] === SHALLOW || cells[nk] === DECK) { nearShallow = true; break; }
        }
      }
      if (!nearShallow) continue;
      if (props.some(p => Math.abs(p.x - tx) <= 13 && Math.abs(p.y - ty) <= 13)) continue;
      props.push({ x: tx, y: ty, kind: 'buoy', spanW: 1 });
      placed++;
    }

    // 8. Final Dual-Tide BFS Connectivity & Authentic DCSS Tide Invariant Verification!
    const lowPath = bfsPathGrid(lowCells, blocked, upstairs, exit);
    const highPath = bfsPathGrid(highCells, blocked, upstairs, exit);
    const lowReach = countReachableGrid(lowCells, blocked, upstairs);
    const highReach = countReachableGrid(highCells, blocked, upstairs);

    let allWrecksReachable = true;
    if (level === 3) {
      for (const wr of wrecks) {
        const target = { x: wr.cx, y: wr.cy + 1 };
        if (!bfsPathGrid(highCells, blocked, upstairs, target).length) {
          allWrecksReachable = false;
          break;
        }
      }
    }

    if (!lowPath.length || !highPath.length || !allWrecksReachable) {
      throw new Error(`호쇼 난파 해변 통행 검증 실패 (seed=${seed}, floor=${level}, low=${lowPath.length}, high=${highPath.length}, wrecks=${allWrecksReachable})`);
    }

    // Telemetry counts proving authentic DCSS 0.34.1 SAND <-> SHALLOW tide physics
    let lowSandCount = 0, highSandCount = 0;
    let lowShallowCount = 0, highShallowCount = 0;
    let lowDeepCount = 0, highDeepCount = 0;
    let intertidalCount = 0, rockCount = 0, hullCount = 0, deckCount = 0;
    for (let i = 0; i < W * H; i++) {
      if (lowCells[i] === SAND) lowSandCount++;
      else if (lowCells[i] === SHALLOW) lowShallowCount++;
      else if (lowCells[i] === DEEP) lowDeepCount++;

      if (highCells[i] === SAND) highSandCount++;
      else if (highCells[i] === SHALLOW) highShallowCount++;
      else if (highCells[i] === DEEP) highDeepCount++;

      if (intertidal[i]) intertidalCount++;
      if (cells[i] === ROCK) rockCount++;
      else if (cells[i] === HULL) hullCount++;
      else if (cells[i] === DECK) deckCount++;
    }

    return {
      w: W,
      h: H,
      seed,
      level,
      cells,
      heightmap: hm,
      noTide,
      intertidal,
      tideCells: {
        low: lowCells,
        neutral: cells,
        high: highCells,
      },
      blocked,
      islands,
      fortress,
      wrecks,
      ruins,
      upstairs,
      exit,
      runePos,
      props,
      validation: {
        ok: lowPath.length > 0 && highPath.length > 0 && allWrecksReachable && lowDeepCount === highDeepCount,
        lowPathLen: lowPath.length,
        highPathLen: highPath.length,
        lowReach,
        highReach,
        lowSandCount,
        highSandCount,
        lowShallowCount,
        highShallowCount,
        lowDeepCount,
        highDeepCount,
        intertidalCount,
        rockCount,
        hullCount,
        deckCount,
        atollCount,
        cliffCount,
        piersBuilt,
        wreckCount: wrecks.length,
        ruinCount: ruins.length,
        runeWreckId: wrecks.find(w => w.isRune)?.id ?? -1,
      },
    };
  }

  return {
    W, H,
    DEEP, SHALLOW, TIDAL_SAND, TIDAL_SHOAL, SAND, DECK, ROCK, HULL,
    LOW_TIDE, HIGH_TIDE,
    effectiveTile,
    tileAt,
    isWalkable,
    generate,
  };
})();
