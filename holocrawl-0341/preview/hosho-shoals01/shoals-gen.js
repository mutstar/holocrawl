// Houshou Shipwreck Coast (호쇼 난파 해변 1-3F · DCSS Shoals equivalent)
// Organic archipelago generator with real Low/High Tide sandbar mechanics,
// wooden boardwalk piers, coastal limestone sea-stacks, and 3F Houshou Shipwreck Fortress.
const HoshoShoals = (() => {
  const W = 80, H = 70;
  const DEEP = 0;        // Impassable open ocean
  const SHALLOW = 1;     // Walkable turquoise wading surf
  const TIDAL_SAND = 2;  // Dry wet sand at Low Tide -> Shallow surf at High Tide (always walkable)
  const TIDAL_SHOAL = 3; // Shallow wading shortcut at Low Tide -> Deep ocean at High Tide
  const SAND = 4;        // Dry warm coastal beach sand
  const DECK = 5;        // Weathered timber boardwalk piers & shipwreck plank decking
  const ROCK = 6;        // Impassable limestone coastal cliffs & sea-stacks
  const HULL = 7;        // Impassable broken pirate ship timber hull walls (3F Shoals:4 wreck enclosures!)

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
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function inBounds(x, y) {
    return x >= 0 && y >= 0 && x < W && y < H;
  }

  function effectiveTile(cell, tide) {
    if (tide === 'high') {
      if (cell === TIDAL_SAND) return SHALLOW;
      if (cell === TIDAL_SHOAL) return DEEP;
    } else {
      if (cell === TIDAL_SAND) return SAND;
      if (cell === TIDAL_SHOAL) return SHALLOW;
    }
    return cell;
  }

  function isWalkable(cell, tide) {
    const eff = effectiveTile(cell, tide);
    return eff === SAND || eff === DECK || eff === SHALLOW;
  }

  // Smooth multi-frequency value noise for natural curved island coastlines
  function buildNoiseField(rng) {
    const gw = 22, gh = 20;
    const grid = new Float32Array(gw * gh);
    for (let i = 0; i < grid.length; i++) grid[i] = rng();
    function sample(nx, ny) {
      const x = Math.max(0, Math.min(gw - 1.001, nx));
      const y = Math.max(0, Math.min(gh - 1.001, ny));
      const x0 = Math.floor(x), y0 = Math.floor(y);
      const fx = x - x0, fy = y - y0;
      const sx = fx * fx * (3 - 2 * fx);
      const sy = fy * fy * (3 - 2 * fy);
      const a = grid[y0 * gw + x0];
      const b = grid[y0 * gw + x0 + 1];
      const c = grid[(y0 + 1) * gw + x0];
      const d = grid[(y0 + 1) * gw + x0 + 1];
      return (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
    }
    return (x, y) => {
      const f1 = sample(x * 0.14, y * 0.14);
      const f2 = sample(x * 0.28 + 3.7, y * 0.28 + 2.1);
      return f1 * 0.68 + f2 * 0.32;
    };
  }

  function bfsPath(cells, blocked, start, goal, tide) {
    const prev = new Int32Array(W * H).fill(-1);
    const q = new Int32Array(W * H);
    let head = 0, tail = 0;
    const sIdx = start.y * W + start.x;
    const gIdx = goal.y * W + goal.x;
    if (!isWalkable(cells[sIdx], tide) || !isWalkable(cells[gIdx], tide)) return [];
    prev[sIdx] = sIdx;
    q[tail++] = sIdx;
    const dirs = [1, -1, W, -W];
    while (head < tail) {
      const cur = q[head++];
      if (cur === gIdx) {
        const path = [];
        let p = cur;
        while (p !== sIdx) {
          path.push({ x: p % W, y: Math.floor(p / W) });
          p = prev[p];
        }
        path.push({ x: start.x, y: start.y });
        path.reverse();
        return path;
      }
      const cx = cur % W, cy = Math.floor(cur / W);
      for (const d of dirs) {
        const nx = cx + (d === 1 ? 1 : d === -1 ? -1 : 0);
        const ny = cy + (d === W ? 1 : d === -W ? -1 : 0);
        if (nx < 1 || ny < 1 || nx >= W - 1 || ny >= H - 1) continue;
        const ni = cur + d;
        if (prev[ni] !== -1 || blocked[ni]) continue;
        if (!isWalkable(cells[ni], tide)) continue;
        prev[ni] = cur;
        q[tail++] = ni;
      }
    }
    return [];
  }

  function countReachable(cells, blocked, start, tide) {
    const seen = new Uint8Array(W * H);
    const q = new Int32Array(W * H);
    let head = 0, tail = 0;
    const sIdx = start.y * W + start.x;
    if (!isWalkable(cells[sIdx], tide) || blocked[sIdx]) return 0;
    seen[sIdx] = 1;
    q[tail++] = sIdx;
    while (head < tail) {
      const cur = q[head++];
      const cx = cur % W, cy = Math.floor(cur / W);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 1 || ny < 1 || nx >= W - 1 || ny >= H - 1) continue;
        const ni = ny * W + nx;
        if (seen[ni] || blocked[ni] || !isWalkable(cells[ni], tide)) continue;
        seen[ni] = 1;
        q[tail++] = ni;
      }
    }
    return tail;
  }

  function carveWalkway(cells, ax, ay, bx, by, type, width = 2, overwriteSand = false) {
    let x = ax, y = ay;
    const paintSpot = (px, py) => {
      for (let dy = 0; dy < width; dy++) {
        for (let dx = 0; dx < width; dx++) {
          const tx = px + dx, ty = py + dy;
          if (tx < 2 || ty < 2 || tx >= W - 2 || ty >= H - 2) continue;
          const k = ty * W + tx;
          if (cells[k] === DEEP || cells[k] === SHALLOW || cells[k] === TIDAL_SHOAL || cells[k] === TIDAL_SAND) {
            cells[k] = type;
          } else if (type === DECK && (cells[k] === ROCK || (overwriteSand && cells[k] === SAND))) {
            cells[k] = DECK;
          }
        }
      }
    };
    const steps = Math.max(Math.abs(bx - ax), Math.abs(by - ay)) * 2 + 1;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t);
      const cy = Math.round(ay + (by - ay) * t);
      paintSpot(cx, cy);
      if (cx !== x && cy !== y) paintSpot(cx, y);
      x = cx; y = cy;
    }
  }

  function carvePier(cells, ax, ay, bx, by, pierPosts) {
    // Straight or clean L-shaped weathered timber boardwalk pier spanning water between two island shores
    const dxTotal = Math.abs(bx - ax), dyTotal = Math.abs(by - ay);
    const drawSeg = (x0, y0, x1, y1) => {
      const sx = Math.sign(x1 - x0), sy = Math.sign(y1 - y0);
      let x = x0, y = y0;
      const horiz = Math.abs(x1 - x0) >= Math.abs(y1 - y0);
      let prevWater = false;
      while (true) {
        const centerCell = cells[y * W + x];
        const isWaterish = centerCell === DEEP || centerCell === SHALLOW || centerCell === TIDAL_SHOAL || centerCell === TIDAL_SAND;
        if (isWaterish) {
          for (let w = 0; w < 2; w++) {
            const tx = horiz ? x : x + w;
            const ty = horiz ? y + w : y;
            if (tx >= 2 && ty >= 2 && tx < W - 2 && ty < H - 2) {
              cells[ty * W + tx] = DECK;
            }
          }
          // Anchor 1 tile of pierhead onto dry sand when entering or leaving water
          if (!prevWater && pierPosts) {
            const px = horiz ? x - sx : x;
            const py = horiz ? y : y - sy;
            if (px >= 3 && py >= 3 && px < W - 3 && py < H - 3 && cells[py * W + px] === SAND) {
              pierPosts.push({ x: px, y: py });
            }
          }
        } else if (prevWater && pierPosts && centerCell === SAND) {
          pierPosts.push({ x, y });
        }
        prevWater = isWaterish;
        if (x === x1 && y === y1) break;
        if (x !== x1) x += sx; else y += sy;
      }
    };
    if (dxTotal >= dyTotal) {
      drawSeg(ax, ay, bx, ay);
      drawSeg(bx, ay, bx, by);
    } else {
      drawSeg(ax, ay, ax, by);
      drawSeg(ax, by, bx, by);
    }
  }

  function generate(seed, level = 1) {
    const rng = makeRng(`${seed}:shoals:${level}`);
    const noise = buildNoiseField(rng);
    const cells = new Uint8Array(W * H); // starts all DEEP
    const elev = new Float32Array(W * H);
    const islands = [];
    const subLobes = [];
    const pierPosts = [];
    let fortress = null;

    // 1. Place asymmetric, multi-lobe organic archipelago islands (ZERO uniform pancake grids!)
    // On 3F (Shoals:4 equivalent): 7-island archipelago where 1 island is the starting beach
    // and 6 islands each house an enclosed broken-shipwreck hull sector (1 holds the Wave Rune, 5 decoys!).
    const anchors = level === 3
      ? [
          { cx: 14 + Math.floor(rng() * 5), cy: 14 + Math.floor(rng() * 5), rx: 10.6, ry: 8.6, role: 'wreck' },
          { cx: 40 + Math.floor(rng() * 6) - 3, cy: 13 + Math.floor(rng() * 4), rx: 10.8, ry: 8.4, role: 'wreck' },
          { cx: 65 - Math.floor(rng() * 5), cy: 15 + Math.floor(rng() * 5), rx: 10.6, ry: 8.6, role: 'wreck' },
          { cx: 14 + Math.floor(rng() * 5), cy: 38 + Math.floor(rng() * 5) - 2, rx: 10.4, ry: 8.6, role: 'wreck' },
          { cx: 40 + Math.floor(rng() * 6) - 3, cy: 36 + Math.floor(rng() * 5) - 2, rx: 10.8, ry: 8.8, role: 'wreck' },
          { cx: 65 - Math.floor(rng() * 5), cy: 38 + Math.floor(rng() * 5) - 2, rx: 10.4, ry: 8.6, role: 'wreck' },
          { cx: 20 + Math.floor(rng() * 6), cy: 57 + Math.floor(rng() * 3), rx: 10.4, ry: 7.4, role: 'start' },
          { cx: 59 - Math.floor(rng() * 6), cy: 57 + Math.floor(rng() * 3), rx: 10.2, ry: 7.4, role: 'outpost' },
        ]
      : [
          // Asymmetric multi-scale islands: elongated peninsulas, wide main isle, rugged coral atolls
          { cx: 14 + Math.floor(rng() * 6), cy: 14 + Math.floor(rng() * 6), rx: level === 2 ? 9.5 : 11.4, ry: level === 2 ? 6.5 : 7.6, role: 'nw' },
          { cx: 41 + Math.floor(rng() * 8) - 4, cy: 13 + Math.floor(rng() * 5), rx: level === 2 ? 7.6 : 9.2, ry: level === 2 ? 6.8 : 7.4, role: 'n' },
          { cx: 64 + Math.floor(rng() * 5) - 2, cy: 17 + Math.floor(rng() * 6), rx: level === 2 ? 8.0 : 9.6, ry: level === 2 ? 8.6 : 9.8, role: 'ne' },
          { cx: 15 + Math.floor(rng() * 5), cy: 39 + Math.floor(rng() * 7) - 3, rx: level === 2 ? 7.4 : 8.8, ry: level === 2 ? 9.2 : 10.6, role: 'w' },
          { cx: 40 + Math.floor(rng() * 8) - 4, cy: 35 + Math.floor(rng() * 6) - 3, rx: level === 2 ? 10.8 : 13.0, ry: level === 2 ? 7.4 : 8.6, role: 'center' },
          { cx: 65 + Math.floor(rng() * 4) - 2, cy: 40 + Math.floor(rng() * 6) - 3, rx: level === 2 ? 8.8 : 10.2, ry: level === 2 ? 6.4 : 7.4, role: 'e' },
          { cx: 19 + Math.floor(rng() * 7), cy: 57 + Math.floor(rng() * 4), rx: level === 2 ? 10.4 : 11.8, ry: level === 2 ? 6.2 : 7.0, role: 'sw' },
          { cx: 58 + Math.floor(rng() * 6), cy: 56 + Math.floor(rng() * 4), rx: level === 2 ? 9.2 : 10.8, ry: level === 2 ? 7.4 : 8.2, role: 'se' },
        ];

    for (const a of anchors) {
      islands.push(a);
      // Attach 1-2 asymmetric coastal headland sub-lobes per island for genuine crescent/peninsula shapes!
      const lobeCount = level === 3 && a.role === 'wreck' ? 1 : 2;
      for (let l = 0; l < lobeCount; l++) {
        const ang = rng() * Math.PI * 2;
        const dist = 0.52 + rng() * 0.32;
        subLobes.push({
          cx: a.cx + Math.cos(ang) * a.rx * dist,
          cy: a.cy + Math.sin(ang) * a.ry * dist,
          rx: a.rx * (0.45 + rng() * 0.28),
          ry: a.ry * (0.45 + rng() * 0.28),
        });
      }
    }

    // 2. Evaluate organic multi-lobe metaball + rich FBM coastline elevation field
    const allBlobs = [...islands, ...subLobes];
    for (let y = 2; y < H - 2; y++) {
      for (let x = 2; x < W - 2; x++) {
        let best = 0;
        let second = 0;
        for (const isl of allBlobs) {
          const dx = (x - isl.cx) / isl.rx;
          const dy = (y - isl.cy) / isl.ry;
          const d = Math.hypot(dx, dy);
          const contrib = Math.max(0, 1.32 - d);
          if (contrib > best) { second = best; best = contrib; }
          else if (contrib > second) { second = contrib; }
        }
        // Smooth organic lobe fusion
        const hBase = best + second * 0.16;
        const n = (noise(x, y) - 0.5) * 0.64;
        const hVal = hBase + n;
        elev[y * W + x] = hVal;

        if (hVal >= 0.50) cells[y * W + x] = SAND;
        else if (hVal >= 0.37) cells[y * W + x] = TIDAL_SAND;
        else if (hVal >= 0.24) cells[y * W + x] = SHALLOW;
        else if (hVal >= 0.17 && level >= 2) cells[y * W + x] = TIDAL_SHOAL;
        else cells[y * W + x] = DEEP;
      }
    }

    // 3. Keep outer map perimeter pure open ocean (NO artificial straight rock walls!) & place natural sea-stack rock crags
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const edgeDist = Math.min(x, y, W - 1 - x, H - 1 - y);
        if (edgeDist <= 1) cells[y * W + x] = DEEP;
      }
    }
    // Place 4-5 scenic natural rocky sea-stack outcrops with varied irregular silhouettes (ZERO repeating '+' crosses!)
    const STACK_SHAPES = [
      [[0, 0], [1, 0], [0, 1], [1, 1]],
      [[-1, 0], [0, 0], [1, 0], [0, 1], [1, 1]],
      [[0, -1], [0, 0], [1, 0], [1, 1]],
      [[-1, 0], [0, 0], [0, 1], [1, 1]],
      [[0, 0], [1, 0], [2, 0], [1, 1]],
    ];
    const stackCount = level === 2 ? 6 : 4;
    for (let tries = 0, made = 0; tries < 220 && made < stackCount; tries++) {
      const sx = 6 + Math.floor(rng() * (W - 12));
      const sy = 6 + Math.floor(rng() * (H - 12));
      if (cells[sy * W + sx] !== DEEP) continue;
      let clear = true;
      for (let dy = -3; dy <= 3 && clear; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (cells[(sy + dy) * W + (sx + dx)] !== DEEP) { clear = false; break; }
        }
      }
      if (!clear) continue;
      const shape = STACK_SHAPES[(made + Math.floor(rng() * STACK_SHAPES.length)) % STACK_SHAPES.length];
      for (const [dx, dy] of shape) {
        const rx = sx + dx, ry = sy + dy;
        for (let wy = -1; wy <= 1; wy++) {
          for (let wx = -1; wx <= 1; wx++) {
            const k = (ry + wy) * W + (rx + wx);
            if (cells[k] === DEEP) cells[k] = SHALLOW;
          }
        }
      }
      for (const [dx, dy] of shape) cells[(sy + dy) * W + (sx + dx)] = ROCK;
      made++;
    }
    // Scenic inland coastal limestone crags with varied organic shapes (never covering island center!)
    const CRAG_SHAPES = [
      [[0, 0], [1, 0], [0, 1]],
      [[0, 0], [1, 0], [1, 1]],
      [[0, 0], [1, 0], [0, 1], [1, 1]],
      [[-1, 0], [0, 0], [1, 0]],
      [[0, 0], [0, 1], [1, 1]],
      [[0, 0], [1, 0]],
    ];
    for (const isl of islands) {
      const rockSpots = level === 2 ? 2 : 1;
      for (let r = 0; r < rockSpots; r++) {
        const ang = rng() * Math.PI * 2;
        const rx = Math.round(isl.cx + Math.cos(ang) * (isl.rx * 0.65));
        const ry = Math.round(isl.cy + Math.sin(ang) * (isl.ry * 0.65));
        const shape = CRAG_SHAPES[Math.floor(rng() * CRAG_SHAPES.length)];
        for (const [dx, dy] of shape) {
          const tx = rx + dx, ty = ry + dy;
          if (tx < 4 || ty < 4 || tx >= W - 4 || ty >= H - 4) continue;
          if (cells[ty * W + tx] === SAND || cells[ty * W + tx] === TIDAL_SAND) {
            cells[ty * W + tx] = ROCK;
          }
        }
      }
    }

    // 4. Sculpt 3F DCSS Shoals:4 Multi-Zone Broken Shipwreck Hulls!
    // 6 enclosed broken pirate galleon hull compartments scattered across 6 islands:
    // ONE randomly chosen hull per seed houses the Wave Rune Shrine (파도의 룬); the other 5 are look-alike decoy wrecks!
    let runePos = null;
    const wrecks = [];
    if (level === 3) {
      const wreckIslands = islands.filter(isl => isl.role === 'wreck');
      const runeIdx = Math.floor(rng() * wreckIslands.length);

      // Authentic broken pirate galleon hull blueprints (14x9: square stern + pointed prow!)
      // East-facing (stern W -> prow E) & West-facing (prow W <- stern E)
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
      const oxOff = Math.floor(hw / 2); // 7
      const oyOff = Math.floor(hh / 2); // 4

      for (let wi = 0; wi < wreckIslands.length; wi++) {
        const isl = wreckIslands[wi];
        const cx = Math.max(11, Math.min(W - 12, isl.cx));
        const cy = Math.max(8, Math.min(H - 12, isl.cy));
        const isRuneWreck = (wi === runeIdx);
        const faceWest = (wi % 2 === 1);
        const bp = faceWest ? HULL_WEST : HULL_EAST;

        // Ensure firm sandy beach apron around each stranded shipwreck hull
        for (let dy = -oyOff - 2; dy <= oyOff + 2; dy++) {
          for (let dx = -oxOff - 2; dx <= oxOff + 2; dx++) {
            const tx = cx + dx, ty = cy + dy;
            if (tx < 3 || ty < 3 || tx >= W - 3 || ty >= H - 3) continue;
            const d = Math.hypot(dx / (oxOff + 2.2), dy / (oyOff + 2.2));
            if (d <= 0.96) cells[ty * W + tx] = SAND;
            else if (d <= 1.12 && cells[ty * W + tx] === DEEP) cells[ty * W + tx] = SHALLOW;
          }
        }

        // Stamp enclosed broken pirate galleon hull walls & interior weathered plank deck
        for (let r = 0; r < hh; r++) {
          for (let c = 0; c < hw; c++) {
            const ch = bp[r][c];
            if (ch === ' ') continue;
            const tx = cx - oxOff + c;
            const ty = cy - oyOff + r;
            cells[ty * W + tx] = ch === '#' ? HULL : DECK;
          }
        }

        // Carve 2-3 wide shattered hull breaches (3-tile south breach + side/stern breach + optional north crack)
        const breaches = [];
        const sShift = faceWest ? 1 : -1;
        // 1. Wide 3-tile South hull breach
        for (let dx = -1; dx <= 1; dx++) cells[(cy + oyOff) * W + (cx + sShift + dx)] = DECK;
        breaches.push({ x: cx + sShift, y: cy + oyOff });
        // 2. Wide 3-tile Stern wall breach (broken open stern side!)
        const sternX = faceWest ? (cx - oxOff + hw - 1) : (cx - oxOff);
        for (let dy = -1; dy <= 1; dy++) cells[(cy + dy) * W + sternX] = DECK;
        breaches.push({ x: sternX, y: cy });
        // 3. Optional 2-tile North hull crack on central wrecks for flanking routes
        if (wi === 1 || wi === 4) {
          cells[(cy - oyOff) * W + (cx + sShift)] = DECK;
          cells[(cy - oyOff) * W + (cx + sShift + 1)] = DECK;
          breaches.push({ x: cx + sShift, y: cy - oyOff });
        }

        const wreck = {
          id: wi,
          cx: cx + sShift, // visual center of the wider cabin body!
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
    }

    // 5. Connect all islands with wooden boardwalk piers, permanent shallow sandbars, and tidal shortcuts
    if (level === 3) {
      // Connect the 8-island 3F archipelago (6 shipwreck islands + start island + outpost island)
      // Piers & permanent sandbars guarantee 100% High-Tide connectivity to ALL 6 shipwrecks!
      const mainLinks = [
        [6, 3, 'sandbar'], [6, 7, 'pier'], [7, 5, 'sandbar'],
        [3, 4, 'pier'], [4, 5, 'sandbar'], [6, 4, 'pier'],
        [3, 0, 'sandbar'], [0, 1, 'pier'], [1, 2, 'sandbar'], [2, 5, 'pier'], [1, 4, 'sandbar'],
      ];
      for (const [ia, ib, kind] of mainLinks) {
        const A = islands[ia], B = islands[ib];
        if (kind === 'pier') {
          carvePier(cells, A.cx, A.cy, B.cx, B.cy, pierPosts);
        } else {
          carveWalkway(cells, A.cx, A.cy, B.cx, B.cy, rng() < 0.55 ? TIDAL_SAND : SHALLOW, 2);
        }
      }
      // Express diagonal Low-Tide tidal-ford shortcuts between shipwreck bays (flood at High Tide!)
      const tideLinks = [[0, 4], [2, 4], [4, 7], [3, 1], [5, 1]];
      for (const [ia, ib] of tideLinks) {
        const A = islands[ia], B = islands[ib];
        const mx = Math.round((A.cx + B.cx) / 2);
        const my = Math.round((A.cy + B.cy) / 2);
        carveWalkway(cells, A.cx, A.cy, mx, my, TIDAL_SHOAL, 2);
        carveWalkway(cells, mx, my, B.cx, B.cy, TIDAL_SHOAL, 2);
      }
    } else {
      // 1F / 2F: Spanning network of wooden piers + shallow sandbars + tidal shortcuts
      const mainLinks = [
        [0, 1, 'sandbar'], [1, 2, 'pier'],
        [0, 3, 'pier'], [3, 4, 'sandbar'], [4, 5, 'pier'], [2, 5, 'sandbar'],
        [3, 6, 'sandbar'], [6, 7, 'pier'], [5, 7, 'sandbar'], [1, 4, 'pier'],
      ];
      for (const [ia, ib, kind] of mainLinks) {
        const A = islands[ia], B = islands[ib];
        if (kind === 'pier' && (level === 1 || rng() < 0.65)) {
          carvePier(cells, A.cx, A.cy, B.cx, B.cy, pierPosts);
        } else {
          carveWalkway(cells, A.cx, A.cy, B.cx, B.cy, rng() < 0.55 ? TIDAL_SAND : SHALLOW, 2);
        }
      }
      // Express diagonal Low-Tide tidal-ford shortcuts (visibly submerge at High Tide!)
      const tideLinks = [[0, 4], [2, 4], [4, 6], [4, 7]];
      for (const [ia, ib] of tideLinks) {
        const A = islands[ia], B = islands[ib];
        const mx = Math.round((A.cx + B.cx) / 2);
        const my = Math.round((A.cy + B.cy) / 2);
        carveWalkway(cells, A.cx, A.cy, mx, my, TIDAL_SHOAL, 2);
        carveWalkway(cells, mx, my, B.cx, B.cy, TIDAL_SHOAL, 2);
      }
    }

    // 6. Pick Upstairs & Downstairs / Rune positions (guaranteed dry SAND or DECK)
    function nearestDry(cx, cy) {
      for (let rad = 0; rad <= 8; rad++) {
        for (let dy = -rad; dy <= rad; dy++) {
          for (let dx = -rad; dx <= rad; dx++) {
            const x = cx + dx, y = cy + dy;
            if (x < 4 || y < 4 || x >= W - 4 || y >= H - 4) continue;
            const c = cells[y * W + x];
            if (c === SAND || c === DECK) return { x, y };
          }
        }
      }
      cells[cy * W + cx] = SAND;
      return { x: cx, y: cy };
    }

    const startIsl = level === 3 ? islands.find(i => i.role === 'start') : islands[0];
    const upstairs = nearestDry(startIsl.cx, startIsl.cy);
    const exit = level === 3
      ? { x: runePos.x, y: runePos.y }
      : nearestDry(islands[islands.length - 1].cx, islands[islands.length - 1].cy);

    // Ensure upstairs and exit stand on dry sand/deck
    if (cells[upstairs.y * W + upstairs.x] !== DECK) cells[upstairs.y * W + upstairs.x] = SAND;
    if (level < 3 && cells[exit.y * W + exit.x] !== DECK) cells[exit.y * W + exit.x] = SAND;

    // 7. Place Pure-1x Landmarks & Props with strict footprint & BFS safety!
    const blocked = new Uint8Array(W * H);
    const props = [];
    const reserved = [upstairs, exit];
    if (runePos) reserved.push(runePos);

    function nearReserved(x, y, dist) {
      return reserved.some(p => Math.abs(p.x - x) <= dist && Math.abs(p.y - y) <= dist);
    }

    function canPlaceFootprint(x, y, fw, fh, allowedTiles) {
      for (let dy = 0; dy < fh; dy++) {
        for (let dx = 0; dx < fw; dx++) {
          const tx = x + dx, ty = y + dy;
          if (tx < 3 || ty < 3 || tx >= W - 3 || ty >= H - 3) return false;
          const k = ty * W + tx;
          if (blocked[k]) return false;
          if (!allowedTiles.includes(cells[k])) return false;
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
        if (checkBfs && !bfsPath(cells, blocked, upstairs, exit, 'high').length) {
          for (const k of marks) blocked[k] = 0;
          return false;
        }
      }
      props.push(prop);
      return true;
    }

    // 7a. 3F Signature DCSS Shoals:4 Multi-Zone Broken Shipwreck Enclosures!
    if (level === 3) {
      for (const wr of wrecks) {
        const { cx, cy, isRune, id, faceWest } = wr;
        const deckClear = (tx, ty) =>
          cells[ty * W + tx] === DECK &&
          cells[(ty - 1) * W + tx] !== HULL &&
          cells[ty * W + (tx - 1)] !== HULL &&
          cells[ty * W + (tx + 1)] !== HULL;
        if (isRune) {
          // ONE chosen broken shipwreck holds the radiant Wave Rune Shrine (파도의 룬) inside!
          props.push({ x: cx, y: cy, kind: 'rune_shrine', spanW: 1 });
          // Flanked cleanly inside the cabin (ZERO overlap with hull walls!)
          for (const [dx, dy, kind] of [
            [-3, -1, 'treasure_chest'], [3, -1, 'treasure_chest'],
            [-3, 2, 'cannon'], [3, 2, 'cannon'],
            [-2, -2, 'captain_flag'], [2, -2, 'captain_flag'],
            [-2, 3, 'lantern_post'], [2, 3, 'lantern_post'],
          ]) {
            if (cells[(cy + dy) * W + (cx + dx)] === DECK) {
              commitProp({ x: cx + dx, y: cy + dy, kind, spanW: 1 }, 1, 1, true, true);
            }
          }
        } else {
          // 5 look-alike decoy broken shipwrecks — rich pirate cabin / gun-deck / cargo interiors!
          const centerKinds = ['treasure_chest', 'cannon', 'rum_barrels', 'anchor', 'driftwood'];
          commitProp({ x: cx, y: cy, kind: centerKinds[id % centerKinds.length], spanW: 1 }, 1, 1, true, true);
          const decoySet = [
            [-3, -2, 'cannon'], [3, -2, 'rum_barrels'],
            [-3, 2, 'captain_flag'], [3, 2, 'lantern_post'],
            [-4, 1, 'anchor'], [3, 0, 'treasure_chest'],
          ];
          for (let di = 0; di < decoySet.length; di++) {
            if ((di + id) % 3 === 2) continue;
            const [dx, dy, kind] = decoySet[di];
            if (deckClear(cx + dx, cy + dy)) {
              commitProp({ x: cx + dx, y: cy + dy, kind, spanW: 1 }, 1, 1, true, true);
            }
          }
        }
        // Iconic broken galleon bow / stern wreckage pieces stranded beside outer wreck coves!
        if (id === 0 || id === 2 || isRune) {
          const shipKind = faceWest ? 'shoals_bow_pick' : 'shoals_stern_pick';
          const realKind = shipKind === 'shoals_bow_pick' ? 'pirate_ship_bow' : 'pirate_ship_stern';
          const sx = cx + (faceWest ? 7 : -10);
          const sy = cy - 4;
          if (canPlaceFootprint(sx, sy, 3, 2, [SAND, TIDAL_SAND, SHALLOW])) {
            commitProp({ x: sx, y: sy, kind: realKind, spanW: 3 }, 3, 2, true, true);
          }
        }
      }
      // Guarantee both pirate_ship_bow and pirate_ship_stern + lighthouse appear on 3F!
      const startI = islands.find(i => i.role === 'start');
      const outI = islands.find(i => i.role === 'outpost');
      if (outI) {
        const pt = nearestDry(outI.cx, outI.cy);
        commitProp({ x: pt.x - 1, y: pt.y, kind: 'lighthouse', spanW: 2 }, 2, 1, true, true);
      }
      if (startI) {
        const pt = nearestDry(startI.cx + 4, startI.cy - 2);
        commitProp({ x: pt.x, y: pt.y, kind: 'pirate_hut', spanW: 2 }, 2, 2, true, true);
      }
    }

    // 7b. Place Island Landmarks across 1F, 2F, and 3F beaches (outside enclosed shipwreck hulls)
    const activeIslands = islands;
    const placedKinds = new Set(props.map(p => p.kind));

    function tryPlaceOnIsland(isl, kind, fw, fh, allowedTiles, minSep = 3) {
      for (let tries = 0; tries < 45; tries++) {
        const tx = Math.round(isl.cx + (rng() * 2 - 1) * (isl.rx * 0.78));
        const ty = Math.round(isl.cy + (rng() * 2 - 1) * (isl.ry * 0.78));
        if (!canPlaceFootprint(tx, ty, fw, fh, allowedTiles)) continue;
        if (props.some(p => Math.abs(p.x - tx) < minSep && Math.abs(p.y - ty) < minSep)) continue;
        if (commitProp({ x: tx, y: ty, kind, spanW: fw }, fw, fh, true, true)) {
          placedKinds.add(kind);
          return true;
        }
      }
      return false;
    }

    // Shipwreck hulls & Lighthouses on 1F, 2F, and 3F outer coasts
    if (level === 1) {
      tryPlaceOnIsland(islands[2], 'pirate_ship_bow', 3, 2, [SAND, TIDAL_SAND], 4);
      tryPlaceOnIsland(islands[4], 'pirate_hut', 2, 2, [SAND], 4);
      tryPlaceOnIsland(islands[6], 'pirate_hut', 2, 2, [SAND], 4);
      tryPlaceOnIsland(islands[1], 'lighthouse', 2, 1, [SAND], 4);
    } else if (level === 2) {
      tryPlaceOnIsland(islands[4], 'lighthouse', 2, 1, [SAND], 4);
      tryPlaceOnIsland(islands[2], 'lighthouse', 2, 1, [SAND], 4);
      tryPlaceOnIsland(islands[6], 'pirate_ship_stern', 3, 2, [SAND, TIDAL_SAND], 4);
      tryPlaceOnIsland(islands[1], 'pirate_hut', 2, 2, [SAND], 4);
      tryPlaceOnIsland(islands[5], 'pirate_hut', 2, 2, [SAND], 4);
    } else {
      if (!placedKinds.has('pirate_ship_bow')) tryPlaceOnIsland(islands[7], 'pirate_ship_bow', 3, 2, [SAND, TIDAL_SAND], 3);
      if (!placedKinds.has('pirate_ship_stern')) tryPlaceOnIsland(islands[6], 'pirate_ship_stern', 3, 2, [SAND, TIDAL_SAND], 3);
      if (!placedKinds.has('lighthouse')) tryPlaceOnIsland(islands[7], 'lighthouse', 2, 1, [SAND], 3);
      if (!placedKinds.has('pirate_hut')) tryPlaceOnIsland(islands[6], 'pirate_hut', 2, 2, [SAND], 3);
    }

    // Palm groves, beach camps, pirate artillery, rowboats & driftwoods across ALL islands
    const campPool = ['cannon', 'treasure_chest', 'anchor', 'rum_barrels', 'parasol', 'captain_flag', 'driftwood'];
    for (let i = 0; i < activeIslands.length; i++) {
      const isl = activeIslands[i];
      const isWreckIsl = level === 3 && isl.role === 'wreck';
      // 2-3 palm trees per island (on sandy perimeter outside hulls)
      const palms = isWreckIsl ? 2 : (level === 1 ? 3 : 2);
      for (let p = 0; p < palms; p++) {
        tryPlaceOnIsland(isl, 'palm_tree', 2, 1, [SAND], 3);
      }
      // 1 beached rowboat near sandy shoreline on alternate islands
      if (i % 2 === 1) {
        tryPlaceOnIsland(isl, 'rowboat', 2, 1, [SAND, TIDAL_SAND], 3);
      }
      // Pirate & summer beach camp props on sandy shores
      const campCount = isWreckIsl ? 2 : (level === 3 ? 4 : 4);
      for (let c = 0; c < campCount; c++) {
        const kind = campPool[(i * 3 + c + level) % campPool.length];
        tryPlaceOnIsland(isl, kind, 1, 1, isWreckIsl ? [SAND, TIDAL_SAND] : [SAND, TIDAL_SAND, DECK], 2);
      }
    }

    // Lantern posts grounded cleanly at sandy pierheads (NEVER standing out in water!)
    for (const pt of pierPosts) {
      if (props.some(p => Math.abs(p.x - pt.x) <= 4 && Math.abs(p.y - pt.y) <= 4)) continue;
      if (canPlaceFootprint(pt.x, pt.y, 1, 1, [SAND, DECK])) {
        commitProp({ x: pt.x, y: pt.y, kind: 'lantern_post', spanW: 1 }, 1, 1, true, true);
      }
    }

    // 7c. Coral Reefs in shallow tidepools & Navigation Buoys in ocean channels (all 4 quadrants!)
    const coralTarget = level === 2 ? 32 : 22;
    for (let tries = 0, placed = 0; tries < 700 && placed < coralTarget; tries++) {
      const tx = 3 + Math.floor(rng() * (W - 6));
      const ty = 3 + Math.floor(rng() * (H - 6));
      const k = ty * W + tx;
      if (cells[k] !== SHALLOW && cells[k] !== TIDAL_SHOAL) continue;
      if (blocked[k] || nearReserved(tx, ty, 3)) continue;
      if (props.some(p => Math.abs(p.x - tx) <= 3 && Math.abs(p.y - ty) <= 3)) continue;
      const kind = placed % 2 === 0 ? 'coral_pink' : 'coral_teal';
      if (commitProp({ x: tx, y: ty, kind, spanW: 1 }, 1, 1, true, true)) placed++;
    }

    const buoyTarget = level === 2 ? 12 : 8;
    for (let tries = 0, placed = 0; tries < 500 && placed < buoyTarget; tries++) {
      const tx = 4 + Math.floor(rng() * (W - 8));
      const ty = 4 + Math.floor(rng() * (H - 8));
      const k = ty * W + tx;
      if (cells[k] !== DEEP) continue;
      // Place buoys in visible coastal channels near shallow water
      let nearShallow = false;
      for (let dy = -3; dy <= 3 && !nearShallow; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const nk = (ty + dy) * W + (tx + dx);
          if (cells[nk] === SHALLOW || cells[nk] === TIDAL_SAND || cells[nk] === DECK) { nearShallow = true; break; }
        }
      }
      if (!nearShallow) continue;
      if (props.some(p => Math.abs(p.x - tx) <= 7 && Math.abs(p.y - ty) <= 7)) continue;
      props.push({ x: tx, y: ty, kind: 'buoy', spanW: 1 });
      placed++;
    }

    // 8. Final Dual-Tide BFS Connectivity Verification (including ALL 6 3F shipwreck interiors!)
    const lowPath = bfsPath(cells, blocked, upstairs, exit, 'low');
    const highPath = bfsPath(cells, blocked, upstairs, exit, 'high');
    const lowReach = countReachable(cells, blocked, upstairs, 'low');
    const highReach = countReachable(cells, blocked, upstairs, 'high');
    let allWrecksReachable = true;
    if (level === 3) {
      for (const wr of wrecks) {
        const target = { x: wr.cx, y: wr.cy + 1 }; // interior walkable deck right in front of center prop
        if (!bfsPath(cells, blocked, upstairs, target, 'high').length) {
          allWrecksReachable = false;
          break;
        }
      }
    }

    if (!lowPath.length || !highPath.length || !allWrecksReachable) {
      throw new Error(`호쇼 난파 해변 통행 검증 실패 (seed=${seed}, floor=${level}, low=${lowPath.length}, high=${highPath.length}, wrecks=${allWrecksReachable})`);
    }

    // Count tidal cells for telemetry
    let tidalSandCount = 0, tidalShoalCount = 0;
    for (let i = 0; i < cells.length; i++) {
      if (cells[i] === TIDAL_SAND) tidalSandCount++;
      else if (cells[i] === TIDAL_SHOAL) tidalShoalCount++;
    }

    return {
      w: W,
      h: H,
      seed,
      level,
      cells,
      blocked,
      islands,
      fortress,
      wrecks,
      upstairs,
      exit,
      runePos,
      props,
      validation: {
        ok: lowPath.length > 0 && highPath.length > 0 && allWrecksReachable,
        lowPathLen: lowPath.length,
        highPathLen: highPath.length,
        lowReach,
        highReach,
        tidalSandCount,
        tidalShoalCount,
        wreckCount: wrecks.length,
        runeWreckId: wrecks.find(w => w.isRune)?.id ?? -1,
      },
    };
  }

  return {
    W, H,
    DEEP, SHALLOW, TIDAL_SAND, TIDAL_SHOAL, SAND, DECK, ROCK, HULL,
    effectiveTile,
    isWalkable,
    generate,
  };
})();
