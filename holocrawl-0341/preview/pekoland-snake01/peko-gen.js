// Pekoland Underground Fortress (페코랜드 지하 요새 1-3F · Usada Pekora · DCSS 0.34.1 Snake Pit equivalent)
// Authentic port of upstream DCSS 0.34.1 Snake Pit layouts & ending vaults:
//   - 1F (Snake:1-2): layout_chambers / layout_layer_cave (65% Worley-diff winding S-corridors + carved ambush rooms)
//                     OR layout_onion (35% domain-distorted concentric fortress rings) + fortified guardposts
//   - 2F (Snake:3):   layout_cave_town (layout_caves.des:366 — huge organic subterranean cavern filled with
//                     8-10 freestanding Usada Fortress bunkers & winding cavern streets!)
//   - 3F (Snake:$):   layout_cave_town outer cavern + 3 authentic DCSS snake.des ending vaults:
//                     1) 'spirals' (40% · grunt_snake_rune_spirals · 43x21 twin coiled spirals, 1 random core rune + 1 decoy)
//                     2) 'throne'  (35% · grunt_snake_rune_serpentine_throne · 23x33 S-tunnel + colonnaded royal throne hall + back rune chamber)
//                     3) 'scales'  (25% · johnstein_snake_rune_scales · 35x23 diamond fortress expanding into 4 back alcoves, 1 random rune + 3 decoys)
//   - 0-1 BFS outside-vault routing guarantees 100% reachability to ALL vaults, bunkers, and candidate chambers!
const PekoSnake = (() => {
  const W = 80, H = 70;
  const ROCK = 0;         // Impassable subterranean sandstone rock wall (x)
  const FORT_WALL = 1;    // Impassable Pekoland carved sandstone-blue-gold fortress wall (c / wall_stone_snake)
  const LAVA = 2;         // Impassable glowing subterranean molten lava trench/pool (l)
  const FLOOR = 3;        // Walkable matte subterranean sandstone flagstones (.)
  const VAULT_FLOOR = 4;  // Walkable royal slate-blue & brass inlaid fortress floor (,)
  const CARPET = 5;       // Walkable royal blue-and-gold Pekoland runner carpet (=)
  const DOOR = 6;         // Walkable fortified iron-and-brass fortress door (+)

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
    next.range = (lo, hi) => (hi <= lo ? lo : lo + Math.floor(next() * (hi - lo + 1)));
    return next;
  }

  function inBounds(x, y) {
    return x >= 0 && y >= 0 && x < W && y < H;
  }

  function inMargin(x, y, m) {
    return x >= m && y >= m && x < W - m && y < H - m;
  }

  function isWalkable(c) {
    return c === FLOOR || c === VAULT_FLOOR || c === CARPET || c === DOOR;
  }

  function isWall(c) {
    return c === ROCK || c === FORT_WALL;
  }

  // Smooth deterministic 2D value noise for organic cavern walls & DCSS damped domain distortion
  function makeNoise(rng) {
    const perm = new Uint8Array(512);
    for (let i = 0; i < 256; i++) perm[i] = i;
    for (let i = 255; i > 0; i--) {
      const j = rng.random2(i + 1);
      const tmp = perm[i]; perm[i] = perm[j]; perm[j] = tmp;
    }
    for (let i = 0; i < 256; i++) perm[i + 256] = perm[i];
    const hash = (ix, iy) => perm[(perm[ix & 255] + (iy & 255)) & 255] / 255;
    const smooth = t => t * t * (3 - 2 * t);
    return (x, y) => {
      const ix = Math.floor(x), iy = Math.floor(y);
      const fx = smooth(x - ix), fy = smooth(y - iy);
      const a = hash(ix, iy), b = hash(ix + 1, iy);
      const c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
      return (a + (b - a) * fx) + ((c + (d - c) * fx) - (a + (b - a) * fx)) * fy;
    };
  }

  function findWalkableComponents(cells) {
    const compId = new Int32Array(W * H).fill(-1);
    const comps = [];
    const q = new Int32Array(W * H);
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const start = y * W + x;
        if (compId[start] !== -1 || !isWalkable(cells[start])) continue;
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
            if (compId[ni] !== -1 || !isWalkable(cells[ni])) continue;
            compId[ni] = cid;
            q[tail++] = ni;
          }
        }
        comps.push({ id: cid, tiles });
      }
    }
    return { comps, compId };
  }

  // Exact DCSS zonify.map_fill_zones(1, 'x')
  function zonifyFillRock(cells, vaultMask = null) {
    const { comps } = findWalkableComponents(cells);
    if (!comps.length) return [];
    comps.sort((a, b) => b.tiles.length - a.tiles.length);
    for (let i = 1; i < comps.length; i++) {
      for (const idx of comps[i].tiles) {
        if (vaultMask && vaultMask[idx]) continue;
        cells[idx] = ROCK;
      }
    }
    return comps[0].tiles;
  }

  function bfsPath(cells, blocked, start, goal) {
    const prev = new Int32Array(W * H).fill(-1);
    const q = new Int32Array(W * H);
    let head = 0, tail = 0;
    const sIdx = start.y * W + start.x;
    const gIdx = goal.y * W + goal.x;
    if (!isWalkable(cells[sIdx]) || !isWalkable(cells[gIdx])) return [];
    if (blocked && (blocked[sIdx] || blocked[gIdx])) return [];
    prev[sIdx] = sIdx;
    q[tail++] = sIdx;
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
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 1 || ny < 1 || nx >= W - 1 || ny >= H - 1) continue;
        const ni = ny * W + nx;
        if (prev[ni] !== -1 || (blocked && blocked[ni]) || !isWalkable(cells[ni])) continue;
        prev[ni] = cur;
        q[tail++] = ni;
      }
    }
    return [];
  }

  function bfsDistances(cells, blocked, start) {
    const dist = new Int32Array(W * H).fill(-1);
    const q = new Int32Array(W * H);
    let head = 0, tail = 0;
    const sIdx = start.y * W + start.x;
    if (!isWalkable(cells[sIdx]) || (blocked && blocked[sIdx])) return { dist, count: 0 };
    dist[sIdx] = 0;
    q[tail++] = sIdx;
    while (head < tail) {
      const cur = q[head++];
      const d0 = dist[cur] + 1;
      const cx = cur % W, cy = (cur / W) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 1 || ny < 1 || nx >= W - 1 || ny >= H - 1) continue;
        const ni = ny * W + nx;
        if (dist[ni] !== -1 || (blocked && blocked[ni]) || !isWalkable(cells[ni])) continue;
        dist[ni] = d0;
        q[tail++] = ni;
      }
    }
    return { dist, count: tail };
  }

  function allTargetsReachable(cells, blocked, start, targets) {
    const sIdx = start.y * W + start.x;
    if (!isWalkable(cells[sIdx]) || (blocked && blocked[sIdx])) return false;
    const need = new Set();
    for (const t of targets) {
      const ti = t.y * W + t.x;
      if (!isWalkable(cells[ti]) || (blocked && blocked[ti])) return false;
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
        if (seen[ni] || (blocked && blocked[ni]) || !isWalkable(cells[ni])) continue;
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

  // ---- Authentic DCSS 0.34.1 Snake Pit Base Layouts ----

  // 1a. layout_chambers + layout_layer_cave (layout_caves.des:20 & 330)
  // Worley-diff sinuous S-corridors weaving between rounded carved ambush rooms!
  function buildChambersLayout(cells, rng) {
    cells.fill(ROCK);
    const noise = makeNoise(rng);
    // Jittered Worley grid for winding corridors
    const cellSp = 11;
    const pts = [];
    for (let gy = 0; gy <= Math.ceil(H / cellSp); gy++) {
      for (let gx = 0; gx <= Math.ceil(W / cellSp); gx++) {
        pts.push({
          x: gx * cellSp + (rng() - 0.5) * cellSp * 0.78,
          y: gy * cellSp + (rng() - 0.5) * cellSp * 0.78,
        });
      }
    }
    // Separate coarse room centers for organic ambush halls
    const rooms = [];
    for (let i = 0; i < 16; i++) {
      rooms.push({
        x: 9 + rng() * (W - 18),
        y: 9 + rng() * (H - 18),
        rx: 3.4 + rng() * 3.1,
        ry: 2.9 + rng() * 2.7,
      });
    }

    for (let y = 4; y < H - 4; y++) {
      for (let x = 4; x < W - 4; x++) {
        // DCSS Snake damped domain distortion!
        const wx = x + (noise(x * 0.08 + 11, y * 0.08 + 3) - 0.5) * 4.4;
        const wy = y + (noise(x * 0.08 + 37, y * 0.08 + 19) - 0.5) * 4.4;
        let d1 = 1e9, d2 = 1e9;
        for (let i = 0; i < pts.length; i++) {
          const dx = wx - pts[i].x, dy = wy - pts[i].y;
          const d = Math.hypot(dx, dy);
          if (d < d1) { d2 = d1; d1 = d; }
          else if (d < d2) { d2 = d; }
        }
        const worleyDiff = (d2 - d1) / cellSp;
        // Border push so outer rock remains thick & organic
        const bx = Math.min(x - 4, W - 5 - x) / 6;
        const by = Math.min(y - 4, H - 5 - y) / 6;
        const edgePen = Math.max(0, 1 - Math.min(bx, by)) * 0.14;

        let open = worleyDiff + edgePen < 0.23;
        if (!open) {
          for (let i = 0; i < rooms.length; i++) {
            const rm = rooms[i];
            const nd = Math.hypot((wx - rm.x) / rm.rx, (wy - rm.y) / rm.ry);
            if (nd < 1.0 - edgePen * 1.4) { open = true; break; }
          }
        }
        if (open) cells[y * W + x] = FLOOR;
      }
    }
    return zonifyFillRock(cells);
  }

  // 1b. layout_onion (layout_halls.des:234)
  // Crisp concentric domain-distorted fortress rings breached by staggered per-ring gaps!
  function buildOnionLayout(cells, rng) {
    cells.fill(ROCK);
    const noise = makeNoise(rng);
    const cx = W / 2 + (rng() - 0.5) * 3;
    const cy = H / 2 + (rng() - 0.5) * 2.5;
    const rxMax = W / 2 - 5;
    const ryMax = H / 2 - 5;
    const numRings = 4;
    const useDiamond = rng() < 0.3;

    for (let y = 4; y < H - 4; y++) {
      for (let x = 4; x < W - 4; x++) {
        const wx = x + (noise(x * 0.065 + 5, y * 0.065 + 13) - 0.5) * 4.2;
        const wy = y + (noise(x * 0.065 + 29, y * 0.065 + 41) - 0.5) * 4.2;
        const nx = (wx - cx) / rxMax;
        const ny = (wy - cy) / ryMax;
        const r = useDiamond ? (Math.abs(nx) * 0.72 + Math.abs(ny) * 0.72 + Math.hypot(nx, ny) * 0.36) : Math.hypot(nx, ny);
        if (r > 1.0) continue;
        // Central chamber + crisp concentric winding rings (thick rock walls between rings!)
        if (r < 0.16) {
          cells[y * W + x] = FLOOR;
          continue;
        }
        const phase = (r * numRings) % 1;
        if (phase > 0.45) cells[y * W + x] = FLOOR;
      }
    }

    // Staggered per-ring doorways (2-3 breaches per ring wall at offset angles -> true coiling Snake onion!)
    for (let ring = 0; ring < numRings; ring++) {
      const rMid = (ring + 0.25) / numRings;
      const rLo = Math.max(0.08, rMid - 0.13);
      const rHi = Math.min(0.95, rMid + 0.16);
      const breachCount = ring === 0 ? 3 : 4;
      const baseOff = rng() * Math.PI * 2;
      for (let b = 0; b < breachCount; b++) {
        const ang = baseOff + (b / breachCount) * Math.PI * 2 + (rng() - 0.5) * 0.35;
        for (let t = rLo; t <= rHi; t += 0.015) {
          const px = Math.round(cx + Math.cos(ang) * t * rxMax);
          const py = Math.round(cy + Math.sin(ang) * t * ryMax);
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              const tx = px + dx, ty = py + dy;
              if (inMargin(tx, ty, 5)) cells[ty * W + tx] = FLOOR;
            }
          }
        }
      }
    }
    return zonifyFillRock(cells);
  }

  // 2. layout_cave_town (layout_caves.des:366 — "great distinguishing feature for Snake!")
  // Large organic subterranean cavern containing freestanding Usada Fortress bunkers & winding cavern streets!
  function buildCaveTownBase(cells, rng, pillarCount = 5) {
    cells.fill(ROCK);
    const noise = makeNoise(rng);
    const cx = W / 2, cy = H / 2;
    const rx = W / 2 - 6.5, ry = H / 2 - 6.0;

    for (let y = 4; y < H - 4; y++) {
      for (let x = 4; x < W - 4; x++) {
        const n1 = noise(x * 0.08 + 7, y * 0.08 + 19) - 0.5;
        const n2 = noise(x * 0.17 + 43, y * 0.17 + 11) - 0.5;
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const d = Math.hypot(dx, dy) + n1 * 0.24 + n2 * 0.11;
        if (d < 0.96) cells[y * W + x] = FLOOR;
      }
    }

    // Add a few organic rock stalagmite islands/ribs to break huge cavern sightlines like DCSS hyper.caves
    for (let i = 0; i < pillarCount; i++) {
      const px = 14 + rng.random2(W - 28);
      const py = 12 + rng.random2(H - 24);
      const prx = 2.0 + rng() * 2.2;
      const pry = 1.8 + rng() * 1.8;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const tx = px + dx, ty = py + dy;
          if (!inMargin(tx, ty, 7)) continue;
          const n = noise(tx * 0.28 + i * 7, ty * 0.28 + 3) - 0.5;
          if (Math.hypot(dx / prx, dy / pry) + n * 0.35 < 1.0) {
            cells[ty * W + tx] = ROCK;
          }
        }
      }
    }
    return zonifyFillRock(cells);
  }

  // Stamp freestanding Usada Fortress bunkers inside layout_cave_town (or 1F mini guardposts)
  function placeFortressBunkers(cells, vaultMask, rng, targetCount, forbiddenBox = null) {
    const bunkers = [];
    const sizes = [
      { w: 12, h: 8 }, { w: 11, h: 8 }, // Command halls (Rooms1)
      { w: 9, h: 7 }, { w: 9, h: 6 }, { w: 8, h: 7 }, { w: 8, h: 6 }, { w: 7, h: 6 }, // Guardhouses (Rooms2)
    ];

    for (let attempt = 0; attempt < 420 && bunkers.length < targetCount; attempt++) {
      const spec = bunkers.length < 2
        ? sizes[rng.random2(2)]
        : sizes[2 + rng.random2(sizes.length - 2)];
      const bw = spec.w, bh = spec.h;
      const ox = 8 + rng.random2(W - 16 - bw);
      const oy = 8 + rng.random2(H - 16 - bh);

      if (forbiddenBox) {
        if (ox + bw + 3 > forbiddenBox.ox && ox - 3 < forbiddenBox.ox + forbiddenBox.w &&
            oy + bh + 3 > forbiddenBox.oy && oy - 3 < forbiddenBox.oy + forbiddenBox.h) {
          continue;
        }
      }

      // Require clear 3-tile cavern street buffer around every freestanding bunker!
      let clear = true;
      let floorHits = 0;
      for (let r = -3; r < bh + 3 && clear; r++) {
        for (let c = -3; c < bw + 3; c++) {
          const tx = ox + c, ty = oy + r;
          if (!inMargin(tx, ty, 5)) { clear = false; break; }
          const k = ty * W + tx;
          if (vaultMask[k]) { clear = false; break; }
          if (r >= 0 && r < bh && c >= 0 && c < bw && cells[k] === FLOOR) floorHits++;
        }
      }
      if (!clear || floorHits < bw * bh * 0.58) continue;

      // Carve fortified Usada bunker (FORT_WALL perimeter + VAULT_FLOOR interior + 1-tile open apron)
      const chamfer = rng() < 0.45;
      for (let r = -1; r <= bh; r++) {
        for (let c = -1; c <= bw; c++) {
          const tx = ox + c, ty = oy + r;
          const k = ty * W + tx;
          if (r < 0 || r >= bh || c < 0 || c >= bw) {
            if (cells[k] === ROCK) cells[k] = FLOOR;
            continue;
          }
          vaultMask[k] = 1;
          const isCorner = (r === 0 || r === bh - 1) && (c === 0 || c === bw - 1);
          const isEdge = r === 0 || r === bh - 1 || c === 0 || c === bw - 1;
          if (chamfer && isCorner) {
            cells[k] = FLOOR;
            vaultMask[k] = 0;
          } else if (isEdge || (chamfer && ((r === 1 || r === bh - 2) && (c === 1 || c === bw - 2)))) {
            cells[k] = FORT_WALL;
          } else {
            cells[k] = VAULT_FLOOR;
          }
        }
      }

      // Punch 2-3 crisp entrances (doors or open 2-tile thresholds) on distinct sides!
      const cx = ox + (bw >> 1), cy = oy + (bh >> 1);
      const sides = [
        { x: cx, y: oy, dx: 0, dy: -1 },
        { x: cx, y: oy + bh - 1, dx: 0, dy: 1 },
        { x: ox, y: cy, dx: -1, dy: 0 },
        { x: ox + bw - 1, y: cy, dx: 1, dy: 0 },
      ];
      // Shuffle sides
      for (let i = sides.length - 1; i > 0; i--) {
        const j = rng.random2(i + 1);
        const tmp = sides[i]; sides[i] = sides[j]; sides[j] = tmp;
      }
      const doorCount = bw >= 10 ? 3 : 2;
      const entries = [];
      for (let d = 0; d < doorCount; d++) {
        const sd = sides[d];
        const useDoor = d === 0 || rng() < 0.55;
        cells[sd.y * W + sd.x] = useDoor ? DOOR : VAULT_FLOOR;
        const ex = sd.x + sd.dx, ey = sd.y + sd.dy;
        if (inMargin(ex, ey, 4) && !vaultMask[ey * W + ex]) cells[ey * W + ex] = FLOOR;
        entries.push({ x: ex, y: ey });
      }

      bunkers.push({ ox, oy, w: bw, h: bh, cx, cy, entries, idx: bunkers.length });
    }
    return bunkers;
  }

  // ---- 3 Authentic DCSS 0.34.1 Snake:$ Ending Vaults (ported directly from snake.des!) ----

  function buildSpiralsVault(rng) {
    // Ported from grunt_snake_rune_spirals (snake.des:3058 · 43x21, ORIENT: centre)
    // Two symmetrical coiled spiral fortresses flanking a central fortified N-S corridor!
    // 1 random spiral core holds the Rune Altar; the other holds a Pekora decoy treasure/TNT stash!
    const vw = 43, vh = 21;
    const grid = Array.from({ length: vh }, () => Array(vw).fill(' '));

    // Draw one 19x21 coiled spiral into columns [x0..x0+18], facing center on side `openRight`
    const paintSpiral = (x0, openRight) => {
      const setL = (lx, ly, ch) => {
        const gx = openRight ? (x0 + lx) : (x0 + 18 - lx);
        grid[ly][gx] = ch;
      };
      // Fill interior with VAULT_FLOOR
      for (let y = 0; y < vh; y++) {
        for (let x = 0; x < 19; x++) setL(x, y, ',');
      }
      // Outer fortress wall (c)
      for (let x = 0; x < 19; x++) { setL(x, 0, 'c'); setL(x, vh - 1, 'c'); }
      for (let y = 0; y < vh; y++) { setL(0, y, 'c'); setL(18, y, 'c'); }
      // Chamfer outer corners for iconic rounded DCSS spiral silhouette!
      for (const [cx, cy] of [
        [0, 0], [1, 0], [0, 1], [18, 0], [17, 0], [18, 1],
        [0, 20], [1, 20], [0, 19], [18, 20], [17, 20], [18, 19],
      ]) setL(cx, cy, ' ');
      for (const [cx, cy] of [
        [1, 1], [2, 1], [1, 2], [17, 1], [16, 1], [17, 2],
        [1, 19], [2, 19], [1, 18], [17, 19], [16, 19], [17, 18],
      ]) setL(cx, cy, 'c');

      // Mid wall ring (r=3..17, c=3..15)
      for (let x = 3; x <= 15; x++) { setL(x, 3, 'c'); setL(x, 17, 'c'); }
      for (let y = 3; y <= 17; y++) { setL(3, y, 'c'); setL(15, y, 'c'); }
      // Innermost core wall (r=6..14, c=6..12)
      for (let x = 6; x <= 12; x++) { setL(x, 6, 'c'); setL(x, 14, 'c'); }
      for (let y = 6; y <= 14; y++) { setL(6, y, 'c'); setL(12, y, 'c'); }

      // Coiled spiral passages (each 3 tiles tall so zero 1-tile bottleneck!):
      // 1) Outer entrance from central corridor (lx=18, rows 9..11)
      for (let y = 9; y <= 11; y++) setL(18, y, ',');
      // 2) Far-side breach into middle ring (lx=3, rows 9..11) — forces full loop around outer ring!
      for (let y = 9; y <= 11; y++) setL(3, y, ',');
      // 3) Inner-side breach into core sanctuary (lx=12, rows 9..11) — forces full reverse loop!
      for (let y = 9; y <= 11; y++) setL(12, y, ',');

      // Glowing molten lava pools recessed into spiral corner pockets (non-blocking DCSS Snake fire flair!)
      for (const [lx, ly] of [[15, 4], [15, 5], [14, 4], [15, 16], [15, 15], [14, 16], [3, 4], [3, 16]]) {
        setL(lx, ly, 'l');
      }
    };

    paintSpiral(0, true);
    paintSpiral(24, false);

    // Central spine (cols 19..23, rows 0..20) with recessed glowing lava moats along spine flanks!
    for (let y = 0; y < vh; y++) {
      grid[y][19] = (y >= 9 && y <= 11) ? ',' : ((y >= 4 && y <= 6) || (y >= 14 && y <= 16)) ? 'l' : 'c';
      grid[y][20] = ',';
      grid[y][21] = '=';
      grid[y][22] = ',';
      grid[y][23] = (y >= 9 && y <= 11) ? ',' : ((y >= 4 && y <= 6) || (y >= 14 && y <= 16)) ? 'l' : 'c';
    }
    // Central spine decorative carpet cross into both spiral entrances
    for (let x = 18; x <= 24; x++) grid[10][x] = '=';

    return {
      archetype: 'spirals',
      label: '쌍둥이 소용돌이 요새 (grunt_snake_rune_spirals 식 · 좌/우 소용돌이 중 1곳 룬)',
      rawBp: grid.map(r => r.join('')),
      vw, vh,
      anchorMode: 'centre',
      center: { x: 21, y: 10 },
      chambers: [
        { x: 9, y: 10, name: '서쪽 소용돌이 핵' },
        { x: 33, y: 10, name: '동쪽 소용돌이 핵' },
      ],
      entries: [
        { x: 21, y: -1 },
        { x: 21, y: vh },
      ],
      gates: [
        { x: 20, y: 1, spanW: 3 },
        { x: 20, y: vh - 2, spanW: 3 },
      ],
      fixedProps: [
        { x: 8, y: 8, kind: 'carrot_brazier', spanW: 1 },
        { x: 10, y: 8, kind: 'carrot_brazier', spanW: 1 },
        { x: 32, y: 8, kind: 'carrot_brazier', spanW: 1 },
        { x: 34, y: 8, kind: 'carrot_brazier', spanW: 1 },
        { x: 2, y: 10, kind: 'trap_plate', spanW: 1, walkable: true },
        { x: 40, y: 10, kind: 'trap_plate', spanW: 1, walkable: true },
        { x: 14, y: 10, kind: 'trap_plate', spanW: 1, walkable: true },
        { x: 28, y: 10, kind: 'trap_plate', spanW: 1, walkable: true },
      ],
    };
  }

  function buildThroneVault() {
    // Ported from grunt_snake_rune_serpentine_throne (snake.des:3167 · 23x31, ORIENT: north)
    // Winding S-shaped subterranean ambush tunnel -> grand oval pillared Pekoland Empress Throne Hall -> back Rune Vault!
    const rawBp = [
      '  xxxxxxxxxxxxxxxxxxx  ',
      '  xxcccccccccccccccxx  ',
      '  xxcccccccccccccccxx  ',
      '  xxcccccccccccccccxx  ',
      '  xc,,,,,,,,,,,,,,,cx  ',
      ' xcc,,,,,,,,,,,,,,,ccx ',
      ' xc,,,,,,,,,,,,,,,,,cx ',
      ' xc,,,,,,,,,,,,,,,,,cx ',
      'xc,,,,,,,=====,,,,,,,cx',
      'xc,,,,,,,=====,,,,,,,cx',
      'xcll,,,,,,,=,,,,,,,llcx',
      'xcll,,,,,,,=,,,,,,,llcx',
      'xcll,,,,,,,=,,,,,,,llcx',
      'xcll,,,,,,,=,,,,,,,llcx',
      'xcll,,,,,,,=,,,,,,,llcx',
      'xcll,,,,,,,=,,,,,,,llcx',
      'xcll,,,,,,,=,,,,,,,llcx',
      'xcc,,,,,,,,=,,,,,,,,ccx',
      ' xcc,,,,,,,=,,,,,,,ccx ',
      '  xcc,,,,,,=,,,,,,ccx  ',
      '   xccc,,,,=,,,,cccx   ',
      '    xxxcc,,=,,ccxxx    ',
      '      xxc,,,,,cxx      ',
      '      x,,,,,,,,,xx     ',
      '      x,,x,,,xxxx      ',
      '      xx,,,,,,,,xx     ',
      '       xxxx,,,,xx      ',
      '     xxx,,,,,,,,,x     ',
      '    xx,,,xx,,,xxx      ',
      '    xx,,,,,,,,xxx      ',
      '     xxxx,,,,,xxx      ',
    ];
    return {
      archetype: 'throne',
      label: '사행(蛇行) 페코랜드 알현실 (grunt_snake_rune_serpentine_throne 식 · S자 갱도 너머 옥좌·룬)',
      rawBp,
      vw: 23, vh: 31,
      anchorMode: 'north',
      center: { x: 11, y: 13 },
      chambers: [
        { x: 11, y: 5, name: '옥좌 뒤 룬 보관실' },
      ],
      entries: [
        { x: 11, y: 31 },
      ],
      gates: [
        { x: 10, y: 21, spanW: 3 },
      ],
      fixedProps: [
        // Framed "Usagi the MEGAMI!!" royal portraits hung flush on the straightened NORTH outer back wall flanking the Rune Altar!
        { x: 5, y: 3, kind: 'megami_portrait', spanW: 3, wallMount: true },
        { x: 15, y: 3, kind: 'megami_portrait', spanW: 3, wallMount: true },
        // Royal Empress Throne centered cleanly on the raised dais, flanked by BOTH 50px SD Pekora statues aligned beneath the north portraits!
        { x: 10, y: 9, kind: 'throne', spanW: 3 },
        { x: 6, y: 9, kind: 'golden_statue', spanW: 1 },
        { x: 16, y: 9, kind: 'pekora_bust', spanW: 1 },
        // Symmetrical grand throne hall colonnade (varied armless Nousagi guards + braziers + banners!)
        { x: 6, y: 12, kind: 'nousagi_statue', spanW: 1 },
        { x: 16, y: 12, kind: 'nousagi_smug', spanW: 1, flipX: true },
        { x: 6, y: 15, kind: 'carrot_brazier', spanW: 1 },
        { x: 16, y: 15, kind: 'carrot_brazier', spanW: 1 },
        { x: 7, y: 18, kind: 'banner_stand', spanW: 1 },
        { x: 15, y: 18, kind: 'banner_stand', spanW: 1 },
        // North rune sanctum twin flanking braziers
        { x: 9, y: 5, kind: 'carrot_brazier', spanW: 1 },
        { x: 13, y: 5, kind: 'carrot_brazier', spanW: 1 },
        // Floor pressure-plate traps tucked along the winding S-approach tunnel!
        { x: 11, y: 25, kind: 'trap_plate', spanW: 1, walkable: true },
        { x: 11, y: 28, kind: 'trap_plate', spanW: 1, walkable: true },
      ],
    };
  }

  function buildScalesVault() {
    // Ported from johnstein_snake_rune_scales (snake.des:3224 · 35x23, ORIENT: north)
    // Fortified double-door diamond fortress expanding upward through chevron scale baffles into 4 back-wall alcoves!
    // 1 random alcove out of 4 holds the Rune Altar; the other 3 hold decoy Pekora vault treasures!
    const rawBp = [
      'ccccccccccccccccccccccccccccccccccc',
      'c,,,,,c,,,,,cc,,,,,cc,,,,,c,,,,,cc ',
      'c,,,,,c,,,,,cc,,,,,cc,,,,,c,,,,,c  ',
      'c,,,,,c,,,,,cc,,,,,cc,,,,,c,,,,,c  ',
      'c,,,,cc,,,,,cc,,,,,cc,,,,,cc,,,,c  ',
      'cc,,,cc,,,,cc,,,,,,,cc,,,,cc,,,cc  ',
      ' cc,,,,,,ccc,,,,,,,,,ccc,,,,,,cc   ',
      '  cc,,,,cc,,,cc,,,cc,,,cc,,,,cc    ',
      '   cc,,,,,,cc,,lll,,cc,,,,,,cc     ',
      '    cc,,,,cc,,,lll,,,cc,,,,cc      ',
      '     cc,,,,,,cc,,,cc,,,,,,cc       ',
      '      cc,,,,cc,,,,,cc,,,,cc        ',
      '       cc,,,,,cc,cc,,,,,cc         ',
      '        cc,,,,,===,,,,,cc          ',
      '         cc,,,c===c,,,cc           ',
      '          cc,,c===c,,cc            ',
      '           cc,,===,,cc             ',
      '            cc,===,cc              ',
      '             cc===cc               ',
      '              c===c                ',
      '              c+++c                ',
      '              ,,=,,                ',
      '              ,,=,,                ',
    ];
    // Ensure every single line is exact length 35 and symmetric cleanly!
    const bp35 = [
      'ccccccccccccccccccccccccccccccccccc',
      'c,,,,,,cc,,,,,,cc,cc,,,,,,cc,,,,,,c',
      'c,,,,,,cc,,,,,,cc,cc,,,,,,cc,,,,,,c',
      'c,,,,,,cc,,,,,,cc,cc,,,,,,cc,,,,,,c',
      'c,,,,,,cc,,,,,,cc,cc,,,,,,cc,,,,,,c',
      'cc,,,,cc,,,,,,,cc,cc,,,,,,,cc,,,,cc',
      ' cc,,,,,,,ccc,,,,,,,,,ccc,,,,,,,cc ',
      '  cc,,,,,cc,,,cc,,,cc,,,cc,,,,,cc  ',
      '   cc,,,,,,,cc,,lll,,cc,,,,,,,cc   ',
      '    cc,,ll,cc,,lllll,,cc,ll,,cc    ',
      '     cc,ll,,,cc,lll,cc,,,ll,cc     ',
      '      cc,,,,cc,,,,,,,cc,,,,cc      ',
      '       cc,,,,,,cc,cc,,,,,,cc       ',
      '        cc,,,,,,===,,,,,,cc        ',
      '         cc,,,,c===c,,,,cc         ',
      '          cc,,,c===c,,,cc          ',
      '           cc,,,===,,,cc           ',
      '            cc,,===,,cc            ',
      '             cc,===,cc             ',
      '              cc===cc              ',
      '              cc+++cc              ',
      '               ,,,,,               ',
      '               ,,,,,               ',
    ];
    return {
      archetype: 'scales',
      label: '비늘 요새 사방(四房) 금고 (johnstein_snake_rune_scales 식 · 북벽 4금고 중 1곳 룬)',
      rawBp: bp35,
      vw: 35, vh: 23,
      anchorMode: 'north',
      center: { x: 17, y: 11 },
      chambers: [
        { x: 4, y: 3, name: '서북 1금고' },
        { x: 12, y: 3, name: '중서 2금고' },
        { x: 22, y: 3, name: '중동 3금고' },
        { x: 30, y: 3, name: '동북 4금고' },
      ],
      entries: [
        { x: 17, y: 23 },
      ],
      gates: [
        { x: 16, y: 19, spanW: 3 },
      ],
      fixedProps: [
        { x: 13, y: 13, kind: 'nousagi_stack', spanW: 1 },
        { x: 21, y: 13, kind: 'nousagi_smug', spanW: 1, flipX: true },
        { x: 14, y: 17, kind: 'carrot_brazier', spanW: 1 },
        { x: 20, y: 17, kind: 'carrot_brazier', spanW: 1 },
        { x: 17, y: 11, kind: 'trap_plate', spanW: 1, walkable: true },
        { x: 9, y: 7, kind: 'trap_plate', spanW: 1, walkable: true },
        { x: 25, y: 7, kind: 'trap_plate', spanW: 1, walkable: true },
      ],
    };
  }

  function generate(seed, level = 1) {
    const rng = makeRng(`${seed}:pekoland-snake-dcss0341:${level}`);
    let cells = new Uint8Array(W * H);
    let baseLayout = '';

    // 1. Build authentic DCSS 0.34.1 Snake Pit base layout per floor!
    if (level === 1) {
      if (rng() < 0.65) {
        baseLayout = 'chambers';
        buildChambersLayout(cells, rng);
      } else {
        baseLayout = 'onion';
        buildOnionLayout(cells, rng);
      }
    } else if (level === 2) {
      baseLayout = 'cave_town';
      buildCaveTownBase(cells, rng, 5);
    } else {
      // 3F (Snake:$): layout_cave_town dominates DCSS Snake:4 (WEIGHT 50)!
      baseLayout = 'cave_town';
      buildCaveTownBase(cells, rng, 3);
    }

    const vaultMask = new Uint8Array(W * H);
    let vault = null;
    let runePos = null;
    const gateSpots = [];

    // 2. Sculpt 3F authentic DCSS Snake:$ ending vault OR 1F-2F Usada Fortress bunkers!
    let forbiddenForBunkers = null;
    if (level === 3) {
      const roll = rng();
      const spec = roll < 0.40 ? buildSpiralsVault(rng)
        : roll < 0.75 ? buildThroneVault()
        : buildScalesVault();
      const hmirror = rng() < 0.5;
      const vw = spec.vw, vh = spec.vh;
      const bp = hmirror ? spec.rawBp.map(row => row.split('').reverse().join('')) : spec.rawBp;
      const mapX = (lx, span = 1) => (hmirror ? (vw - span - lx) : lx);

      let ox, oy;
      if (spec.anchorMode === 'centre') {
        ox = Math.floor((W - vw) / 2) + rng.range(-3, 3);
        oy = Math.floor((H - vh) / 2) + rng.range(-3, 3);
      } else {
        // ORIENT: north (snug in upper subterranean cavern, slight X jitter per seed)
        ox = Math.floor((W - vw) / 2) + rng.range(-7, 7);
        oy = 5;
      }
      ox = Math.max(5, Math.min(W - vw - 5, ox));
      oy = Math.max(5, Math.min(H - vh - 5, oy));
      forbiddenForBunkers = { ox, oy, w: vw, h: vh };

      // Clear a 2-tile walkable cavern ring outside vault entrances
      for (let r = 0; r < vh; r++) {
        for (let c = 0; c < vw; c++) {
          const ch = bp[r][c];
          if (ch === ' ') continue;
          const tx = ox + c, ty = oy + r;
          const k = ty * W + tx;
          vaultMask[k] = 1;
          if (ch === 'x') cells[k] = ROCK;
          else if (ch === 'c') cells[k] = FORT_WALL;
          else if (ch === 'l') cells[k] = LAVA;
          else if (ch === ',') cells[k] = VAULT_FLOOR;
          else if (ch === '=') cells[k] = CARPET;
          else if (ch === '+') cells[k] = DOOR;
          else cells[k] = FLOOR;
        }
      }

      const worldChambers = spec.chambers.map(ch => ({
        x: ox + mapX(ch.x, 1),
        y: oy + ch.y,
        name: ch.name,
      }));
      const winIdx = rng.random2(worldChambers.length);
      runePos = { x: worldChambers[winIdx].x, y: worldChambers[winIdx].y };

      const entries = spec.entries.map(ep => {
        const wx = Math.max(5, Math.min(W - 6, ox + mapX(ep.x, 1)));
        const wy = Math.max(5, Math.min(H - 6, oy + ep.y));
        if (!isWalkable(cells[wy * W + wx])) cells[wy * W + wx] = FLOOR;
        return { x: wx, y: wy };
      });

      for (const gt of spec.gates) {
        gateSpots.push({
          x: ox + mapX(gt.x, gt.spanW || 3),
          y: oy + gt.y,
          spanW: gt.spanW || 3,
        });
      }

      const fixedProps = spec.fixedProps.map(fp => ({
        x: ox + mapX(fp.x, fp.spanW || 1),
        y: oy + fp.y,
        kind: fp.kind,
        spanW: fp.spanW || 1,
        walkable: Boolean(fp.walkable),
        wallMount: Boolean(fp.wallMount),
        flipX: Boolean(fp.flipX) !== hmirror && (fp.kind.startsWith('nousagi_')),
      }));

      vault = {
        archetype: spec.archetype,
        label: spec.label,
        hmirror,
        ox, oy, w: vw, h: vh,
        cx: ox + mapX(spec.center.x, 1),
        cy: oy + spec.center.y,
        entries,
        chambers: worldChambers,
        winIdx,
        fixedProps,
      };
    }

    // Place freestanding Usada Fortress bunkers (1F: 2-3 guardposts, 2F: 8-10 cave_town buildings, 3F: 3-4 outer outposts!)
    const bunkerTarget = level === 1 ? 3 : level === 2 ? 9 : 4;
    const bunkers = placeFortressBunkers(cells, vaultMask, rng, bunkerTarget, forbiddenForBunkers);

    // Carve rich organic jagged molten lava pools & magma fissures across the cavern (homage to DCSS Snake salamander lava & Pekora traps!)
    const lavaPoolTarget = level === 1 ? 6 : level === 2 ? 9 : 8;
    const minPoolTiles = level === 1 ? 8 : 12;
    const maxPoolTiles = level === 1 ? 18 : 28;
    const lavaReserved = [];
    if (vault) for (const ep of vault.entries) lavaReserved.push(ep);
    for (const bk of bunkers) for (const ep of bk.entries) lavaReserved.push(ep);

    const nearLavaForbidden = (x, y) => {
      if (!inMargin(x, y, 6)) return true;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const k = (y + dy) * W + (x + dx);
          if (vaultMask[k]) return true;
          if (cells[k] === DOOR) return true;
        }
      }
      return lavaReserved.some(p => Math.abs(p.x - x) <= 3 && Math.abs(p.y - y) <= 3);
    };

    let lavaPoolsPlaced = 0;
    const lavaCenters = [];
    for (let tries = 0; tries < 360 && lavaPoolsPlaced < lavaPoolTarget; tries++) {
      const sx = 8 + rng.random2(W - 16);
      const sy = 8 + rng.random2(H - 16);
      if (cells[sy * W + sx] !== FLOOR || nearLavaForbidden(sx, sy)) continue;
      if (lavaCenters.some(p => Math.hypot(p.x - sx, p.y - sy) < 10)) continue;

      // Grow an organic jagged magma pond or winding fissure via random frontier expansion
      const targetSz = rng.range(minPoolTiles, maxPoolTiles);
      const biasX = rng() < 0.5 ? 1.5 : 0.7;
      const picked = new Set([sy * W + sx]);
      const frontier = [[sx, sy]];
      const orig = new Map([[sy * W + sx, cells[sy * W + sx]]]);

      for (let step = 0; step < targetSz * 5 && picked.size < targetSz && frontier.length; step++) {
        const fi = rng.random2(frontier.length);
        const [fx, fy] = frontier[fi];
        const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        const [dx, dy] = dirs[rng.random2(4)];
        if (dx !== 0 && rng() > biasX) continue;
        const nx = fx + dx, ny = fy + dy;
        const nk = ny * W + nx;
        if (picked.has(nk) || nearLavaForbidden(nx, ny)) continue;
        if (cells[nk] !== FLOOR && cells[nk] !== ROCK) continue;
        // Keep lava pool organically compact so it never snakes across the entire map
        if (Math.hypot((nx - sx) / 5.5, (ny - sy) / 4.8) > 1.15) continue;
        picked.add(nk);
        orig.set(nk, cells[nk]);
        frontier.push([nx, ny]);
      }

      if (picked.size < Math.max(6, minPoolTiles - 2)) continue;
      // Tentatively apply lava and verify we did NOT split the main cavern into disconnected halves!
      const beforeComps = findWalkableComponents(cells).comps.length;
      for (const k of picked) cells[k] = LAVA;
      const afterComps = findWalkableComponents(cells).comps.length;
      if (afterComps > beforeComps) {
        for (const [k, prevC] of orig) cells[k] = prevC;
        continue;
      }
      lavaCenters.push({ x: sx, y: sy });
      lavaPoolsPlaced++;
    }

    // 3. Connect 3F vault & all bunkers to the largest non-vault cavern component via 0-1 BFS outside vaultMask!
    const { comps: rawComps, compId: rawCompId } = findWalkableComponents(cells);
    rawComps.sort((a, b) => b.tiles.length - a.tiles.length);
    let mainComp = rawComps[0];
    // Prefer a component that has generous non-vault cavern floor
    for (const cp of rawComps) {
      let ext = 0;
      for (const idx of cp.tiles) if (!vaultMask[idx]) ext++;
      if (ext > 400) { mainComp = cp; break; }
    }
    const mainCompId = mainComp.id;

    const connectToMain = (pt, entryPt) => {
      if (rawCompId[pt.y * W + pt.x] === mainCompId && rawCompId[entryPt.y * W + entryPt.x] === mainCompId) return;
      const dist = new Int32Array(W * H).fill(1e9);
      const prev = new Int32Array(W * H).fill(-1);
      const dq = new Int32Array(W * H * 4);
      let head = W * H * 2, tail = head;
      const sIdx = entryPt.y * W + entryPt.x;
      dist[sIdx] = 0;
      prev[sIdx] = sIdx;
      dq[tail++] = sIdx;
      let goalIdx = -1;

      while (head < tail) {
        const cur = dq[head++];
        if (rawCompId[cur] === mainCompId && !vaultMask[cur]) {
          goalIdx = cur;
          break;
        }
        const cd = dist[cur];
        const cx = cur % W, cy = (cur / W) | 0;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = cx + dx, ny = cy + dy;
          if (nx < 4 || ny < 4 || nx >= W - 4 || ny >= H - 4) continue;
          const ni = ny * W + nx;
          const walk = isWalkable(cells[ni]);
          if (vaultMask[ni] && !walk) continue;
          const stepCost = walk ? 0 : (cells[ni] === LAVA ? 4 : 1);
          const nd = cd + stepCost;
          if (nd < dist[ni]) {
            dist[ni] = nd;
            prev[ni] = cur;
            if (stepCost === 0) dq[--head] = ni;
            else dq[tail++] = ni;
          }
        }
      }

      if (goalIdx !== -1) {
        let p = goalIdx;
        while (p !== sIdx && p !== -1) {
          const px = p % W, py = (p / W) | 0;
          if (!vaultMask[p] && !isWalkable(cells[p])) {
            cells[p] = FLOOR;
            for (const [dx, dy] of [[1, 0], [0, 1]]) {
              const nx = px + dx, ny = py + dy;
              if (nx < 4 || ny < 4 || nx >= W - 4 || ny >= H - 4) continue;
              const ni = ny * W + nx;
              if (!vaultMask[ni] && cells[ni] === ROCK) {
                cells[ni] = FLOOR;
                break;
              }
            }
          }
          p = prev[p];
        }
      }
    };

    if (vault) {
      for (const ep of vault.entries) connectToMain(runePos, ep);
    }
    for (const bk of bunkers) {
      if (bk.entries.length) connectToMain({ x: bk.cx, y: bk.cy }, bk.entries[0]);
    }
    const finalMain = zonifyFillRock(cells, vaultMask);

    // 4. Pick Upstairs & Downstairs / Rune well separated across the subterranean fortress!
    const stairPool = finalMain.filter(idx => {
      if (cells[idx] !== FLOOR || vaultMask[idx]) return false;
      const x = idx % W, y = (idx / W) | 0;
      if (!inMargin(x, y, 6)) return false;
      let open = 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (isWalkable(cells[(y + dy) * W + (x + dx)])) open++;
      }
      return open >= 3;
    });

    function pickBestTile(scoreFn) {
      const pool = stairPool.length ? stairPool : finalMain;
      let bestIdx = pool[0], bestSc = -1e9;
      for (const idx of pool) {
        const x = idx % W, y = (idx / W) | 0;
        const sc = scoreFn(x, y, idx);
        if (sc > bestSc) { bestSc = sc; bestIdx = idx; }
      }
      return { x: bestIdx % W, y: (bestIdx / W) | 0 };
    }

    let upstairs, exit;
    if (level === 3) {
      upstairs = pickBestTile((x, y) => Math.hypot(x - vault.cx, y - vault.cy));
      exit = { x: runePos.x, y: runePos.y };
    } else {
      const corner = rng.random2(4);
      const tx0 = (corner & 1) ? W - 10 : 10;
      const ty0 = (corner & 2) ? H - 10 : 10;
      upstairs = pickBestTile((x, y) => -Math.hypot(x - tx0, y - ty0));
      const { dist } = bfsDistances(cells, null, upstairs);
      exit = pickBestTile((x, y, idx) => dist[idx] > 0 ? dist[idx] : -1e6);
    }

    // 5. Place Clean, Uncluttered Pure-1x Pekoland Fortress Props (~26-36 props/floor!)
    const blocked = new Uint8Array(W * H);
    const props = [];
    const reserved = [upstairs, exit];
    if (runePos) reserved.push(runePos);
    if (vault) {
      for (const ep of vault.entries) reserved.push(ep);
      for (const ch of vault.chambers) reserved.push(ch);
    }
    for (const bk of bunkers) {
      for (const ep of bk.entries) reserved.push(ep);
    }

    const requiredTargets = [exit];
    if (vault) {
      for (const ch of vault.chambers) {
        // Ensure tile adjacent to each chamber center stays 100% reachable
        const adj = isWalkable(cells[(ch.y + 1) * W + ch.x]) ? { x: ch.x, y: ch.y + 1 } : { x: ch.x, y: ch.y - 1 };
        requiredTargets.push(adj);
      }
    }
    for (const bk of bunkers) requiredTargets.push({ x: bk.cx, y: bk.cy });

    function nearReserved(x, y, dist) {
      return reserved.some(p => Math.abs(p.x - x) <= dist && Math.abs(p.y - y) <= dist);
    }

    function nearWall(x, y, fw = 1, fh = 1, pad = 1) {
      for (let dy = -pad; dy < fh + pad; dy++) {
        for (let dx = -pad; dx < fw + pad; dx++) {
          const tx = x + dx, ty = y + dy;
          if (!inBounds(tx, ty)) continue;
          const c = cells[ty * W + tx];
          if (c === ROCK || c === FORT_WALL || c === DOOR || c === LAVA) return true;
        }
      }
      return false;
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
        if (checkBfs && !allTargetsReachable(cells, blocked, upstairs, requiredTargets)) {
          for (const k of marks) blocked[k] = 0;
          return false;
        }
      }
      props.push(prop);
      return true;
    }

    // 5a. 3F Ending Vault Interior (Rune Altar + Decoy Chambers + Fixed Landmarks + Walkable Fortress Gates!)
    if (level === 3 && vault) {
      const decoyRelics = ['treasure_chest', 'golden_statue', 'tnt_crate', 'poison_vat'];
      const dStart = rng.random2(decoyRelics.length);
      let dIdx = 0;

      for (let i = 0; i < vault.chambers.length; i++) {
        const ch = vault.chambers[i];
        if (i === vault.winIdx) {
          props.push({ x: ch.x, y: ch.y, kind: 'rune_altar', spanW: 1 });
        } else {
          const kind = decoyRelics[(dStart + dIdx++) % decoyRelics.length];
          commitProp({ x: ch.x, y: ch.y, kind, spanW: 1 }, 1, 1, true, true);
        }
      }

      for (const fp of vault.fixedProps) {
        if (fp.wallMount) {
          props.push({ x: fp.x, y: fp.y, kind: fp.kind, spanW: fp.spanW || 3, wallMount: true });
        } else if (fp.walkable) {
          if (isWalkable(cells[fp.y * W + fp.x])) {
            props.push({ x: fp.x, y: fp.y, kind: fp.kind, spanW: fp.spanW || 1, walkable: true });
          }
        } else {
          const fw = fp.spanW === 3 ? 1 : (fp.spanW || 1);
          const bx = fp.spanW === 3 ? fp.x + 1 : fp.x;
          if (isWalkable(cells[fp.y * W + bx]) && !blocked[fp.y * W + bx]) {
            const solid = fp.kind !== 'throne'; // Throne centerpiece sits cleanly on dais without blocking side flanks
            commitProp({ x: fp.x, y: fp.y, kind: fp.kind, spanW: fp.spanW || 1, flipX: fp.flipX }, fw, 1, true, solid);
          }
        }
      }

      for (const gt of gateSpots) {
        props.push({ x: gt.x, y: gt.y, kind: 'fortress_gate', spanW: gt.spanW || 3, walkableArch: true });
      }
    }

    // 5b. Freestanding Usada Fortress Bunker Interiors (1-2 clean purposeful props per bunker!)
    const bunkerDecorSets = [
      [[-1, -1, 'war_table', 2], [2, 1, 'banner_stand', 1]],
      [[-2, -1, 'tnt_crate', 1], [1, -1, 'spear_rack', 2]],
      [[-2, 0, 'pekora_bust', 1], [2, 0, 'carrot_brazier', 1]],
      [[-1, -1, 'tnt_cannon', 2], [2, 1, 'tnt_crate', 1]],
      [[-2, -1, 'nousagi_statue', 1], [2, -1, 'treasure_chest', 1]],
      [[-2, 0, 'poison_vat', 1], [2, 0, 'nousagi_smug', 1]],
      [[-1, 0, 'minecart', 2], [2, -1, 'caution_barricade', 2]],
      [[-2, -1, 'golden_statue', 1], [2, -1, 'nousagi_stack', 1]],
    ];
    for (const bk of bunkers) {
      const set = bunkerDecorSets[(bk.idx + level * 2) % bunkerDecorSets.length];
      let placedInBk = 0;
      for (const [dx, dy, kind, spanW] of set) {
        const tx = bk.cx + dx, ty = bk.cy + dy;
        const fw = Math.min(spanW, 2);
        let ok = true;
        for (let i = 0; i < fw; i++) {
          const cx = tx + i;
          if (!inMargin(cx, ty, 6) || cells[ty * W + cx] !== VAULT_FLOOR || blocked[ty * W + cx]) { ok = false; break; }
          if (nearReserved(cx, ty, 1)) { ok = false; break; }
        }
        const flipX = kind.startsWith('nousagi_') && rng() < 0.5;
        if (ok && commitProp({ x: tx, y: ty, kind, spanW: fw, flipX }, fw, 1, true, true)) {
          placedInBk++;
          if (placedInBk >= 2) break;
        }
      }
    }

    // 5c. Outdoor Cavern & Corridor Landmarks + Floor Traps (wide spacing -> crisp uncluttered silhouette!)
    function tryPlaceOutdoor(kind, fw, allowedTiles, minSep = 8, walkable = false, allowNearWall = false) {
      for (let tries = 0; tries < 280; tries++) {
        const tx = 7 + rng.random2(W - 14 - fw);
        const ty = 7 + rng.random2(H - 14);
        let ok = true;
        for (let i = 0; i < fw; i++) {
          const cx = tx + i;
          const k = ty * W + cx;
          if (!inMargin(cx, ty, 6) || blocked[k] || vaultMask[k]) { ok = false; break; }
          if (!allowedTiles.includes(cells[k])) { ok = false; break; }
          if (nearReserved(cx, ty, 2)) { ok = false; break; }
        }
        if (!ok) continue;
        if (!allowNearWall && nearWall(tx, ty, fw, 1, 1)) continue;
        if (props.some(p => Math.abs(p.x - tx) < minSep && Math.abs(p.y - ty) < minSep)) continue;
        if (walkable) {
          props.push({ x: tx, y: ty, kind, spanW: fw, walkable: true });
          return true;
        }
        const flipX = kind.startsWith('nousagi_') && rng() < 0.5;
        if (commitProp({ x: tx, y: ty, kind, spanW: fw, flipX }, fw, 1, true, true)) return true;
      }
      return false;
    }

    // Guaranteed signature Usada Pekoland pieces on every floor (so every sprite shines!)
    const guaranteed = [
      ['golden_statue', 1, 10],
      ['pekora_bust', 1, 9],
      ['nousagi_statue', 1, 8],
      ['nousagi_smug', 1, 8],
      ['nousagi_stack', 1, 8],
      ['tnt_cannon', 2, 10],
      ['war_table', 2, 10],
      ['minecart', 2, 10],
      ['caution_barricade', 2, 9],
      ['spear_rack', 2, 9],
      ['poison_vat', 1, 9],
      ['treasure_chest', 1, 9],
    ];
    for (const [kind, fw, sep] of guaranteed) {
      if (!props.some(p => p.kind === kind)) {
        tryPlaceOutdoor(kind, fw, [FLOOR], sep, false, false);
      }
    }

    // Extra Pekora monuments & varied chubby Nousagi statues scattered proudly around every floor!
    tryPlaceOutdoor('pekora_bust', 1, [FLOOR], 10, false, false);
    if (level < 3) tryPlaceOutdoor('golden_statue', 1, [FLOOR], 12, false, false);
    const nousagiKinds = ['nousagi_statue', 'nousagi_smug', 'nousagi_stack'];
    for (let i = 0; i < 2; i++) {
      tryPlaceOutdoor(nousagiKinds[(level + i + rng.random2(3)) % 3], 1, [FLOOR], 9, false, false);
    }

    // Walkable corridor archway gate on 1-2F (and 3F already has vault gates!)
    if (level < 3) {
      for (let tries = 0; tries < 240; tries++) {
        const tx = 10 + rng.random2(W - 23);
        const ty = 10 + rng.random2(H - 20);
        if (cells[ty * W + tx] !== FLOOR || cells[ty * W + tx + 1] !== FLOOR || cells[ty * W + tx + 2] !== FLOOR) continue;
        if (vaultMask[ty * W + tx] || vaultMask[ty * W + tx + 1] || vaultMask[ty * W + tx + 2]) continue;
        if (!isWalkable(cells[(ty - 1) * W + tx + 1]) || !isWalkable(cells[(ty + 1) * W + tx + 1])) continue;
        if (nearReserved(tx + 1, ty, 4)) continue;
        if (props.some(p => Math.abs(p.x - tx) < 12 && Math.abs(p.y - ty) < 12)) continue;
        props.push({ x: tx, y: ty, kind: 'fortress_gate', spanW: 3, walkableArch: true });
        break;
      }
    }

    // Curated sparse dungeon props (wide 8-tile spacing!)
    const outdoorPool = [
      ['nousagi_smug', 1], ['pekora_bust', 1], ['carrot_brazier', 1], ['banner_stand', 1],
      ['tnt_crate', 1], ['carrot_pillar', 1], ['rubble_pile', 1],
      ['poison_vat', 1], ['carrot_brazier', 1], ['nousagi_stack', 1],
    ];
    const pOff = rng.random2(outdoorPool.length);
    const propTarget = level === 3 ? 6 : level === 2 ? 7 : 9;
    for (let i = 0; i < propTarget; i++) {
      const [kind, fw] = outdoorPool[(pOff + i) % outdoorPool.length];
      tryPlaceOutdoor(kind, fw, [FLOOR], 8, false, false);
    }

    // Walkable subterranean pressure-plate ambush traps (3-5 per floor, flush with corridor floor!)
    const trapTarget = level === 1 ? 5 : 4;
    for (let i = 0; i < trapTarget; i++) {
      tryPlaceOutdoor('trap_plate', 1, [FLOOR], 8, true, true);
    }

    // 6. Final BFS Verification & Telemetry
    const mainPath = bfsPath(cells, blocked, upstairs, exit);
    const { count: reachableCount } = bfsDistances(cells, blocked, upstairs);
    const allOk = allTargetsReachable(cells, blocked, upstairs, requiredTargets);
    if (!mainPath.length || !allOk) {
      throw new Error(`페코랜드 지하 요새 통행 검증 실패 (seed=${seed}, floor=${level}, layout=${baseLayout}, path=${mainPath.length}, allOk=${allOk})`);
    }

    let rockCount = 0, fortWallCount = 0, lavaCount = 0, floorCount = 0, vaultFloorCount = 0, carpetCount = 0, doorCount = 0;
    for (let i = 0; i < W * H; i++) {
      const c = cells[i];
      if (c === ROCK) rockCount++;
      else if (c === FORT_WALL) fortWallCount++;
      else if (c === LAVA) lavaCount++;
      else if (c === FLOOR) floorCount++;
      else if (c === VAULT_FLOOR) vaultFloorCount++;
      else if (c === CARPET) carpetCount++;
      else if (c === DOOR) doorCount++;
    }

    return {
      w: W, h: H,
      seed, level, baseLayout,
      cells, blocked,
      bunkers, vault,
      upstairs, exit, runePos,
      props,
      validation: {
        ok: mainPath.length > 0 && allOk,
        baseLayout,
        pathLen: mainPath.length,
        reachableCount,
        rockCount,
        fortWallCount,
        lavaCount,
        floorCount,
        vaultFloorCount,
        carpetCount,
        doorCount,
        bunkerCount: bunkers.length,
        hasVault: Boolean(vault),
        vaultArchetype: vault ? vault.archetype : null,
        chamberCount: vault ? vault.chambers.length : 0,
        winIdx: vault ? vault.winIdx : -1,
        propsCount: props.length,
      },
    };
  }

  return {
    W, H,
    ROCK, FORT_WALL, LAVA, FLOOR, VAULT_FLOOR, CARPET, DOOR,
    isWalkable,
    isWall,
    generate,
  };
})();
