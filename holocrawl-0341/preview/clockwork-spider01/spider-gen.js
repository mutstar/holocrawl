// Clockwork Circus 1-3F Procedural Generator
// (Cecilia Immergreen x Omaru Polka · DCSS 0.34.1 Spider Nest equivalent)
// Authentic upstream DCSS 0.34.1 ports:
//  - Base layouts: layout_spider_delve (dgn-delve.cc exact delve()), layout_cave_pods, layout_chambers
//  - Signature Spider gimmick: Silver Puppet Wire Snares (web traps '^') + shallow/deep coolant pools
//  - 3F Spider:$ ending vaults (3 archetypes from spider.des):
//      1) arachne_ring (johnstein_spider_rune_arachne_lair — 6-alcove circular Clockwork Big-Top Ring)
//      2) four_boxes   (guppyfry_spider_rune — 4-chamber symmetrical Backstage Puppet Vault)
//      3) moat_tent    (grunt_spider_rune_island — coolant-moat encircled Mechanical Big-Top Island)
const ClockworkSpider = (() => {
  const W = 80;
  const H = 70;

  const ROCK = 0;           // Backstage antique walnut + clockwork ribbing wall (x)
  const TENT_WALL = 1;      // Crimson-and-cream striped circus big-top wall (c)
  const DEEP_WATER = 2;     // Deep verdigris clockwork coolant canal (w)
  const SHALLOW_WATER = 3;  // Shallow coolant pool (W, walkable)
  const FLOOR = 4;          // Aged backstage mahogany-slate workshop floor (.)
  const RING_FLOOR = 5;     // Circus ring & pavilion parquet floor
  const CARPET = 6;         // Royal crimson ringmaster velvet carpet
  const DOOR = 7;           // Circus brass-and-wood double doors (+)

  // 8-direction Compass ring matching DCSS dgn-delve.cc (N, NE, E, SE, S, SW, W, NW)
  const COMPASS_X = [0, 1, 1, 1, 0, -1, -1, -1];
  const COMPASS_Y = [-1, -1, 0, 1, 1, 1, 0, -1];

  function isWalkable(c) {
    return c === FLOOR || c === RING_FLOOR || c === CARPET || c === DOOR || c === SHALLOW_WATER;
  }

  function isWall(c) {
    return c === ROCK || c === TENT_WALL;
  }

  function hashStr(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function rint(rng, lo, hi) {
    return lo + Math.floor(rng() * (hi - lo + 1));
  }

  function pick(rng, arr) {
    return arr[Math.floor(rng() * arr.length)];
  }

  function shuffle(rng, arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = out[i]; out[i] = out[j]; out[j] = tmp;
    }
    return out;
  }

  // =========================================================================
  // 1. AUTHENTIC DCSS 0.34.1 dgn-delve.cc :: delve() PORT (layout_spider_delve)
  // =========================================================================
  function runDelve(grid, rng, ngbMin, ngbMax, connChance, cellnum, top, targetTile, diggableTile) {
    const inInner = (x, y) => x >= 3 && y >= 3 && x < W - 3 && y < H - 3;
    const isDiggable = (x, y) => inInner(x, y) && grid[y * W + x] === diggableTile;
    const isDug = (x, y) => x >= 0 && y >= 0 && x < W && y < H && grid[y * W + x] === targetTile;

    const ngbCount = (x, y) => {
      let cnt = 0;
      for (let d = 0; d < 8; d++) {
        if (isDug(x + COMPASS_X[d], y + COMPASS_Y[d])) cnt++;
      }
      return cnt;
    };

    const ngbGroups = (x, y) => {
      let prev2 = false;
      let prev = isDug(x + COMPASS_X[0], y + COMPASS_Y[0]);
      let cnt = 0;
      for (let d = 7; d >= 0; d--) {
        const cur = isDug(x + COMPASS_X[d], y + COMPASS_Y[d]);
        if (cur && !prev && ((d & 1) || !prev2)) cnt++;
        prev2 = prev;
        prev = cur;
      }
      if (prev && !cnt) return 1;
      return cnt;
    };

    const store = [];
    const makeSeed = () => {
      let sx = 0, sy = 0, cnt = 0;
      for (let y = 3; y < H - 3; y++) {
        for (let x = 3; x < W - 3; x++) {
          if (!isDiggable(x, y)) continue;
          let adjDug = false;
          for (let d = 0; d < 8; d++) {
            if (isDug(x + COMPASS_X[d], y + COMPASS_Y[d])) { adjDug = true; break; }
          }
          if (adjDug) store.push(y * W + x);
          sx += x; sy += y; cnt++;
        }
      }
      if (store.length > 0 || cnt === 0) return cnt;
      const cx = Math.floor(sx / cnt);
      const cy = Math.floor(sy / cnt);
      let best = -1, bdist = 1e9;
      for (let y = 3; y < H - 3; y++) {
        for (let x = 3; x < W - 3; x++) {
          if (!isDiggable(x, y)) continue;
          const dist = Math.abs(x - cx) + Math.abs(y - cy);
          if (dist < bdist) { bdist = dist; best = y * W + x; }
        }
      }
      if (best >= 0) store.push(best);
      return cnt;
    };

    const rndPull = (t) => {
      if (!store.length) return -1;
      const span = Math.min(t, store.length);
      const idx = store.length - 1 - Math.floor(rng() * span);
      const val = store[idx];
      store.splice(idx, 1);
      return val;
    };

    const digCell = (idx) => {
      const x = idx % W, y = (idx / W) | 0;
      if (!isDiggable(x, y)) return;
      grid[idx] = targetTile;
      const order = [0, 1, 2, 3, 4, 5, 6, 7];
      for (let d = 8; d > 0; d--) {
        const ornd = Math.floor(rng() * d);
        const dir = order[ornd];
        order[ornd] = order[d - 1];
        const nx = x + COMPASS_X[dir];
        const ny = y + COMPASS_Y[dir];
        if (isDiggable(nx, ny)) store.push(ny * W + nx);
      }
    };

    const world = makeSeed();
    if (world <= 0) return;

    const denom = [0, 0, 8, 7, 6, 5, 5, 4, 4, 4, 3, 3];
    const sumKey = Math.max(2, Math.min(11, ngbMin + ngbMax));
    const goal = cellnum < 0 ? Math.floor(world / denom[sumKey]) : Math.min(cellnum, world);

    let delved = 0;
    let retries = 0;
    while (delved < goal && retries < 35) {
      const center = rndPull(999999);
      if (center < 0) break;
      const cx0 = center % W, cy0 = (center / W) | 0;
      store.push(center);
      const minSeed = delved + 2 * ngbMin;
      while (delved < minSeed && delved < goal) {
        const c = rndPull(top);
        if (c < 0) break;
        const x = c % W, y = (c / W) | 0;
        if (!isDiggable(x, y)) continue;
        if (Math.abs(x - cx0) + Math.abs(y - cy0) > 2
          || ngbCount(x, y) > ngbMax
          || (ngbGroups(x, y) > 1 && rng() * 100 >= connChance)) {
          continue;
        }
        digCell(c);
        delved++;
      }
      while (delved < goal) {
        const c = rndPull(top);
        if (c < 0) break;
        const x = c % W, y = (c / W) | 0;
        if (!isDiggable(x, y)) continue;
        const nc = ngbCount(x, y);
        if (nc < ngbMin || nc > ngbMax
          || (ngbGroups(x, y) > 1 && rng() * 100 >= connChance)) {
          continue;
        }
        digCell(c);
        delved++;
      }
      if (delved < goal) {
        retries++;
        store.length = 0;
        makeSeed();
      }
    }
  }

  function generateSpiderDelve(cells, rng, level) {
    cells.fill(ROCK);
    let ngbMin = 2;
    let ngbMax = rint(rng, 3, 6);
    if (rng() < 0.20) ngbMax = rint(rng, 7, 8);
    if (rng() < 0.10) {
      ngbMin = 1;
      ngbMax = rint(rng, 5, 7);
    } else if (rng() < 0.06) {
      ngbMin = 3;
      ngbMax = 4;
    }
    const connChance = pick(rng, [0, 0, 5, 20, 50, 100]);
    let top = pick(rng, [1, 20, 125]);
    if (ngbMax < 7) {
      top = pick(rng, [top, top, top, 500, 999999]);
    }
    // Guarantee generous organic Spider cave volume (comparable to DCSS Spider:1-3)
    const minCells = level === 1 ? 1550 : 1750;
    const est = Math.max(minCells, Math.floor(((W - 6) * (H - 6)) / 3.4));
    runDelve(cells, rng, ngbMin, ngbMax, connChance, est, top, FLOOR, ROCK);

    // Faithful DCSS layout_spider_delve: ~35% chance of shallow coolant/oil water pools carved into rock edges!
    if (rng() < 0.35 || level === 2) {
      const tmp = new Uint8Array(cells);
      for (let i = 0; i < tmp.length; i++) if (tmp[i] === FLOOR) tmp[i] = 99;
      runDelve(tmp, rng, ngbMin, Math.min(6, ngbMax), 100, rint(rng, 90, 165), top, SHALLOW_WATER, ROCK);
      for (let i = 0; i < tmp.length; i++) {
        if (tmp[i] === SHALLOW_WATER && cells[i] === ROCK) cells[i] = SHALLOW_WATER;
      }
    }
  }

  // =========================================================================
  // 2. AUTHENTIC DCSS layout_cave_pods / layout_chambers (Worley-Diff Caves)
  // =========================================================================
  function worleyField(rng, scale) {
    const cols = Math.max(3, Math.round(W * scale));
    const rows = Math.max(3, Math.round(H * scale));
    const gw = cols + 3;
    const gh = rows + 3;
    const gxPts = new Float32Array(gw * gh);
    const gyPts = new Float32Array(gw * gh);
    for (let r = 0; r < gh; r++) {
      for (let c = 0; c < gw; c++) {
        gxPts[r * gw + c] = (c - 1 + 0.15 + rng() * 0.70) / scale;
        gyPts[r * gw + c] = (r - 1 + 0.15 + rng() * 0.70) / scale;
      }
    }
    return (x, y) => {
      const cc = Math.max(1, Math.min(gw - 2, Math.floor(x * scale) + 1));
      const rr = Math.max(1, Math.min(gh - 2, Math.floor(y * scale) + 1));
      let d1 = 1e9, d2 = 1e9;
      for (let dr = -1; dr <= 1; dr++) {
        const rowOff = (rr + dr) * gw;
        for (let dc = -1; dc <= 1; dc++) {
          const i = rowOff + (cc + dc);
          const dx = x - gxPts[i];
          const dy = y - gyPts[i];
          const d = dx * dx + dy * dy;
          if (d < d1) { d2 = d1; d1 = d; }
          else if (d < d2) { d2 = d; }
        }
      }
      return (Math.sqrt(d2) - Math.sqrt(d1)) * scale;
    };
  }

  function generateWorleySpider(cells, rng, variant) {
    cells.fill(ROCK);
    const isPods = variant === 'cave_pods';
    const fRooms = worleyField(rng, isPods ? 0.145 : 0.19);
    const fCorr = worleyField(rng, isPods ? 0.105 : 0.25);
    const phaseA = rng() * Math.PI * 2;
    const phaseB = rng() * Math.PI * 2;

    for (let y = 3; y < H - 3; y++) {
      for (let x = 3; x < W - 3; x++) {
        const bx = Math.min(x - 3, W - 4 - x);
        const by = Math.min(y - 3, H - 4 - y);
        const bDist = Math.min(bx, by);
        const borderPen = bDist < 5 ? (5 - bDist) * 0.12 : 0;

        // Damped domain distortion per layout_caves.des L306 (Spider / Snake signature!)
        const wx = x + Math.sin(y * 0.16 + phaseA) * (isPods ? 2.4 : 1.7);
        const wy = y + Math.cos(x * 0.14 + phaseB) * (isPods ? 2.4 : 1.7);

        const rv = fRooms(wx, wy) - borderPen;
        const cv = fCorr(wx, wy) + borderPen * 0.35;
        const open = isPods ? (cv < 0.095 || rv > 0.36) : (cv < 0.155 || rv > 0.30);
        if (open) cells[y * W + x] = FLOOR;
      }
    }
  }

  // =========================================================================
  // 3. CONNECTIVITY & ZONIFY HELPERS
  // =========================================================================
  function findComponents(cells) {
    const compId = new Int32Array(W * H).fill(-1);
    const comps = [];
    const q = new Int32Array(W * H);
    for (let i = 0; i < W * H; i++) {
      if (compId[i] !== -1 || !isWalkable(cells[i])) continue;
      const id = comps.length;
      const tiles = [];
      let head = 0, tail = 0;
      q[tail++] = i;
      compId[i] = id;
      while (head < tail) {
        const cur = q[head++];
        tiles.push(cur);
        const cx = cur % W, cy = (cur / W) | 0;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = cx + dx, ny = cy + dy;
          if (nx < 1 || ny < 1 || nx >= W - 1 || ny >= H - 1) continue;
          const ni = ny * W + nx;
          if (compId[ni] === -1 && isWalkable(cells[ni])) {
            compId[ni] = id;
            q[tail++] = ni;
          }
        }
      }
      comps.push({ id, tiles });
    }
    return { comps, compId };
  }

  function zonifyKeepMain(cells, vaultMask) {
    const { comps } = findComponents(cells);
    if (!comps.length) return [];
    comps.sort((a, b) => b.tiles.length - a.tiles.length);
    const main = comps[0];
    for (let k = 1; k < comps.length; k++) {
      for (const idx of comps[k].tiles) {
        if (!vaultMask[idx]) cells[idx] = ROCK;
      }
    }
    return main.tiles;
  }

  function connectComponentsExterior(cells, vaultMask) {
    for (let pass = 0; pass < 18; pass++) {
      const { comps, compId } = findComponents(cells);
      if (comps.length <= 1) return;
      comps.sort((a, b) => b.tiles.length - a.tiles.length);
      const mainId = comps[0].id;
      const small = comps[1];
      // Pick an exterior-adjacent tile in `small`
      let startIdx = small.tiles[0];
      for (const idx of small.tiles) {
        if (!vaultMask[idx]) { startIdx = idx; break; }
      }

      const dist = new Int32Array(W * H).fill(1e9);
      const prev = new Int32Array(W * H).fill(-1);
      const dq = new Int32Array(W * H * 4);
      let head = W * H * 2, tail = head;
      dist[startIdx] = 0;
      prev[startIdx] = startIdx;
      dq[tail++] = startIdx;
      let goalIdx = -1;

      while (head < tail) {
        const cur = dq[head++];
        if (compId[cur] === mainId) { goalIdx = cur; break; }
        const cd = dist[cur];
        const cx = cur % W, cy = (cur / W) | 0;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = cx + dx, ny = cy + dy;
          if (nx < 3 || ny < 3 || nx >= W - 3 || ny >= H - 3) continue;
          const ni = ny * W + nx;
          const walk = isWalkable(cells[ni]);
          if (vaultMask[ni] && !walk) continue;
          if (cells[ni] === DEEP_WATER) continue;
          const cost = walk ? 0 : 1;
          const nd = cd + cost;
          if (nd < dist[ni]) {
            dist[ni] = nd;
            prev[ni] = cur;
            if (cost === 0) dq[--head] = ni;
            else dq[tail++] = ni;
          }
        }
      }
      if (goalIdx < 0) break;
      let p = goalIdx;
      while (p !== startIdx && p !== -1) {
        if (!vaultMask[p] && !isWalkable(cells[p])) {
          cells[p] = FLOOR;
          const px = p % W, py = (p / W) | 0;
          // Widen newly carved connector to 2 tiles where safe for organic Spider tunnels
          if (px + 1 < W - 3 && !vaultMask[py * W + px + 1] && cells[py * W + px + 1] === ROCK) {
            cells[py * W + px + 1] = FLOOR;
          }
        }
        p = prev[p];
      }
    }
  }

  // =========================================================================
  // 4. BACKSTAGE CIRCUS / CLOCKWORK SIDE PAVILIONS (1F-3F)
  // =========================================================================
  function stampSidePavilions(cells, webs, vaultMask, rng, count, level) {
    const pavilions = [];
    let attempts = 0;
    while (pavilions.length < count && attempts < 220) {
      attempts++;
      const pw = rint(rng, 7, 10);
      const ph = rint(rng, 6, 8);
      const x0 = rint(rng, 6, W - pw - 6);
      const y0 = rint(rng, 6, H - ph - 6);

      // Avoid vaultMask & existing pavilions
      let bad = false;
      for (let y = y0 - 2; y <= y0 + ph + 1 && !bad; y++) {
        for (let x = x0 - 2; x <= x0 + pw + 1; x++) {
          if (vaultMask[y * W + x]) { bad = true; break; }
        }
      }
      for (const pv of pavilions) {
        if (x0 < pv.x0 + pv.w + 3 && x0 + pw + 3 > pv.x0 && y0 < pv.y0 + pv.h + 3 && y0 + ph + 3 > pv.y0) {
          bad = true; break;
        }
      }
      if (bad) continue;

      // Require at least some adjacent walkable floor so pavilion connects cleanly
      let floorHits = 0;
      for (let y = y0 - 1; y <= y0 + ph; y++) {
        for (let x = x0 - 1; x <= x0 + pw; x++) {
          if (isWalkable(cells[y * W + x])) floorHits++;
        }
      }
      if (floorHits < 8) continue;

      const theme = (pavilions.length % 2 === 0) ? 'circus' : 'clockwork';
      const wallType = theme === 'circus' ? TENT_WALL : ROCK;
      for (let y = y0; y < y0 + ph; y++) {
        for (let x = x0; x < x0 + pw; x++) {
          const border = (x === x0 || x === x0 + pw - 1 || y === y0 || y === y0 + ph - 1);
          cells[y * W + x] = border ? wallType : RING_FLOOR;
          vaultMask[y * W + x] = 1;
          webs[y * W + x] = 0;
        }
      }
      // Carve 2 opposite entrances with circus doors
      const cx = x0 + Math.floor(pw / 2);
      const cy = y0 + Math.floor(ph / 2);
      const entries = [];
      if (rng() < 0.55) {
        cells[(y0 + ph - 1) * W + cx] = DOOR;
        cells[(y0 + ph) * W + cx] = FLOOR;
        entries.push({ x: cx, y: y0 + ph });
        cells[y0 * W + cx] = DOOR;
        cells[(y0 - 1) * W + cx] = FLOOR;
        entries.push({ x: cx, y: y0 - 1 });
      } else {
        cells[cy * W + x0] = DOOR;
        cells[cy * W + (x0 - 1)] = FLOOR;
        entries.push({ x: x0 - 1, y: cy });
        cells[cy * W + (x0 + pw - 1)] = DOOR;
        cells[cy * W + (x0 + pw)] = FLOOR;
        entries.push({ x: x0 + pw, y: cy });
      }
      // Subtle crimson carpet accent in circus booths
      if (theme === 'circus' && pw >= 8 && ph >= 7) {
        for (let y = y0 + 2; y < y0 + ph - 2; y++) {
          cells[y * W + cx] = CARPET;
        }
      }
      pavilions.push({ x0, y0, w: pw, h: ph, cx, cy, theme, entries });
    }
    return pavilions;
  }

  // =========================================================================
  // 5. AUTHENTIC DCSS 0.34.1 Spider:$ 3F ENDING VAULT ARCHETYPES (3 TYPES!)
  // =========================================================================

  // Archetype A: arachne_ring (from johnstein_spider_rune_arachne_lair, spider.des L2484)
  // Grand circular 6-alcove Clockwork Big-Top Ring with N/S double-door entrances & silver-wire center stage!
  const ARACHNE_RING_MAP = [
    '.........===.........',
    '....ccccc...ccccc....',
    '...cc.Acc+++ccB.cc...',
    '..cc..c.......c..cc..',
    '.cc...c..^^^..c...cc.',
    'cc..cc.^^:::^^.cc..cc',
    'c..cc.^:::::::^.cc..c',
    'c..c..^:::*:::^..c..c',
    'cC.c..^:::*:::^..c.Dc',
    'c..c..^:::*:::^..c..c',
    'c..cc.^:::::::^.cc..c',
    'cc..cc.^^:::^^.cc..cc',
    '.cc...c..^^^..c...cc.',
    '..cc..c.......c..cc..',
    '...cc.Ecc+++ccF.cc...',
    '....ccccc...ccccc....',
    '.........===.........',
  ];

  // Archetype B: four_boxes (from guppyfry_spider_rune, spider.des L2324)
  // 4 symmetrical corner clockwork/circus chambers (A/B/C/D) around a wire-laced circus cross-hall!
  const FOUR_BOXES_MAP = [
    '.........===.........',
    'cccccccc.....cccccccc',
    'c......c..^..c......c',
    'c..A...+.:::+.B.....c',
    'c......c..^..c......c',
    'cccc+ccc..:..ccc+cccc',
    'c..^......:......^..c',
    'c..^..^^:::::^^..^..c',
    'c.....^:::M:::^.....c',
    'c..^..^^:::::^^..^..c',
    'c..^......:......^..c',
    'cccc+ccc..:..ccc+cccc',
    'c......c..^..c......c',
    'c..C...+:::+..D.....c',
    'c......c..^..c......c',
    'cccccccc.....cccccccc',
    '.........===.........',
  ];

  // Archetype C: moat_tent (from grunt_spider_rune_island, spider.des L2427)
  // Mechanical Big-Top Pavilion encircled by emerald coolant moat (HoloWater), crossed via west wire drawbridge!
  const MOAT_TENT_MAP = [
    '.........wwwwwww.........',
    '......wwwWWWWWWWwww......',
    '....wwWWwwwwwwwwwWWww....',
    '...wWWwwcccccccccwwWWw...',
    '..wWWwwcc.......ccwwWWw..',
    '.wWWwwcc..^^:^^..ccwwWWw.',
    '.wWwwcc..^:::::^..ccwwWw.',
    '===^^+...:::::::...ccwwWw',
    '===^^+...:::R:::...ccwwWw',
    '===^^+...:::::::...ccwwWw',
    '.wWwwcc..^:::::^..ccwwWw.',
    '.wWWwwcc..^^:^^..ccwwWWw.',
    '..wWWwwcc.......ccwwWWw..',
    '...wWWwwcccccccccwwWWw...',
    '....wwWWwwwwwwwwwWWww....',
    '......wwwWWWWWWWwww......',
    '.........wwwwwww.........',
  ];

  function stampEndingVault(cells, webs, vaultMask, rng) {
    const archetypes = ['arachne_ring', 'four_boxes', 'moat_tent'];
    const archetype = pick(rng, archetypes);
    const tpl = archetype === 'arachne_ring'
      ? ARACHNE_RING_MAP
      : archetype === 'four_boxes'
        ? FOUR_BOXES_MAP
        : MOAT_TENT_MAP;

    const vh = tpl.length;
    const vw = tpl[0].length;
    // Place vault near center or slight offset so cavern surrounds it richly
    const x0 = rint(rng, Math.floor((W - vw) / 2) - 8, Math.floor((W - vw) / 2) + 8);
    const y0 = rint(rng, Math.floor((H - vh) / 2) - 6, Math.floor((H - vh) / 2) + 6);

    // Clear 2-tile outer perimeter ring around vault for breathing room
    for (let y = y0 - 2; y < y0 + vh + 2; y++) {
      for (let x = x0 - 2; x < x0 + vw + 2; x++) {
        if (x >= 3 && y >= 3 && x < W - 3 && y < H - 3) {
          webs[y * W + x] = 0;
        }
      }
    }

    const chambers = [];
    const entries = [];
    const centerSpots = [];
    const doorSpots = [];
    const runeSlots = new Map();

    for (let ry = 0; ry < vh; ry++) {
      const row = tpl[ry];
      for (let rx = 0; rx < vw; rx++) {
        const ch = row[rx];
        const gx = x0 + rx;
        const gy = y0 + ry;
        const idx = gy * W + gx;
        vaultMask[idx] = 1;
        webs[idx] = 0;

        if (ch === 'c') {
          cells[idx] = TENT_WALL;
        } else if (ch === 'w') {
          cells[idx] = DEEP_WATER;
        } else if (ch === 'W') {
          cells[idx] = SHALLOW_WATER;
        } else if (ch === '+') {
          cells[idx] = DOOR;
          doorSpots.push({ x: gx, y: gy });
        } else if (ch === ':') {
          cells[idx] = CARPET;
        } else if (ch === '^') {
          cells[idx] = RING_FLOOR;
          webs[idx] = 1;
        } else if (ch === '=') {
          cells[idx] = FLOOR;
          entries.push({ x: gx, y: gy });
          vaultMask[idx] = 0; // Let exterior connector attach freely
        } else if (ch === '*' || ch === 'M') {
          cells[idx] = CARPET;
          centerSpots.push({ x: gx, y: gy });
        } else if ('ABCDEF'.includes(ch)) {
          cells[idx] = RING_FLOOR;
          runeSlots.set(ch, { x: gx, y: gy, label: ch });
        } else if (ch === 'R') {
          cells[idx] = CARPET;
          runeSlots.set('R', { x: gx, y: gy, label: 'R' });
        } else {
          cells[idx] = RING_FLOOR;
        }
      }
    }

    // Ensure doorways into outer alcoves of arachne_ring are open!
    if (archetype === 'arachne_ring') {
      // Open clean 1-tile passages from outer gallery into all 6 alcoves A..F
      const cuts = [
        [4, 3], [16, 3], // A, B
        [2, 7], [18, 7], // C, D (north side)
        [2, 9], [18, 9], // C, D (south side)
        [4, 13], [16, 13], // E, F
        // Connect outer ring cleanly to inner center stage on all 4 cardinal sides
        [10, 3], [10, 13], [5, 8], [15, 8],
        // Also open N/S vestibule passage into outer gallery
        [7, 2], [13, 2], [7, 14], [13, 14],
      ];
      for (const [rx, ry] of cuts) {
        const gx = x0 + rx, gy = y0 + ry;
        if (cells[gy * W + gx] === TENT_WALL) cells[gy * W + gx] = RING_FLOOR;
      }
      // Make sure A..F rooms themselves are cleanly hollowed & reachable from the gallery
      for (const [rx, ry] of [[5, 2], [15, 2], [2, 8], [18, 8], [5, 14], [15, 14]]) {
        const gx = x0 + rx, gy = y0 + ry;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nx = gx + dx, ny = gy + dy;
            if (nx > x0 + 1 && nx < x0 + vw - 2 && ny > y0 + 1 && ny < y0 + vh - 2) {
              if (cells[ny * W + nx] === TENT_WALL && (Math.abs(dx) + Math.abs(dy) === 1)) {
                // Keep outer shell walls intact; only open inward side
                const inward = (nx - (x0 + 10)) * dx + (ny - (y0 + 8)) * dy < 0;
                if (inward) cells[ny * W + nx] = RING_FLOOR;
              }
            }
          }
        }
      }
      // Carve clean radial aisles from N/S doors & W/E gallery into the central stage
      for (let ry = 1; ry <= 15; ry++) {
        const gx = x0 + 10, gy = y0 + ry;
        if (cells[gy * W + gx] === TENT_WALL) cells[gy * W + gx] = CARPET;
      }
      for (let rx = 2; rx <= 18; rx++) {
        const gx = x0 + rx, gy = y0 + 8;
        if (cells[gy * W + gx] === TENT_WALL) cells[gy * W + gx] = RING_FLOOR;
      }
      // Open A, B, E, F inner door walls toward the horizontal/vertical aisles
      for (const [rx, ry] of [[6, 2], [14, 2], [6, 14], [14, 14]]) {
        cells[(y0 + ry) * W + (x0 + rx)] = DOOR;
      }
    }

    // Ensure four_boxes has crisp exterior perimeter clearance
    if (archetype === 'four_boxes') {
      // Connect west/east corridors inside cross-hall seamlessly
      for (let ry = 1; ry <= 15; ry++) {
        const idx = (y0 + ry) * W + (x0 + 10);
        if (cells[idx] === TENT_WALL) cells[idx] = CARPET;
      }
    }

    // Ensure moat_tent bridge has walkable west approach!
    if (archetype === 'moat_tent') {
      for (let rx = 0; rx <= 7; rx++) {
        const idx = (y0 + 8) * W + (x0 + rx);
        if (cells[idx] === DEEP_WATER || cells[idx] === TENT_WALL) {
          cells[idx] = rx === 5 ? DOOR : CARPET;
        }
      }
      // Make sure entry outside bridge is open floor
      for (let dy = -1; dy <= 1; dy++) {
        const gy = y0 + 8 + dy;
        for (let dx = -3; dx <= -1; dx++) {
          const gx = x0 + dx;
          if (gx >= 3 && gy >= 3 && gy < H - 3) {
            cells[gy * W + gx] = FLOOR;
            vaultMask[gy * W + gx] = 0;
          }
        }
      }
    }

    for (const [, slot] of runeSlots) chambers.push(slot);
    const winIdx = chambers.length > 0 ? Math.floor(rng() * chambers.length) : 0;
    const runePos = chambers[winIdx] || { x: x0 + Math.floor(vw / 2), y: y0 + Math.floor(vh / 2) };

    const labels = {
      arachne_ring: '6알코브 태엽 대서커스 링 (johnstein_spider_rune_arachne_lair)',
      four_boxes: '4실 대칭 꼭두각시 백스테이지 볼트 (guppyfry_spider_rune)',
      moat_tent: '냉각수 해자 기계 천막 성소 (grunt_spider_rune_island)',
    };

    return {
      archetype,
      label: labels[archetype],
      x0, y0, w: vw, h: vh,
      cx: x0 + Math.floor(vw / 2),
      cy: y0 + Math.floor(vh / 2),
      entries,
      chambers,
      winIdx,
      runePos,
      centerSpots,
      doorSpots,
    };
  }

  // =========================================================================
  // 6. SILVER PUPPET WIRE SNARES (DCSS Spider Web Traps '^')
  // =========================================================================
  function placePuppetWires(cells, webs, vaultMask, rng, level, upstairs, exit) {
    const target = level === 1 ? 58 : level === 2 ? 76 : 64;
    let placed = 0;
    const nearKey = (x, y) =>
      Math.hypot(x - upstairs.x, y - upstairs.y) < 3 ||
      (exit && Math.hypot(x - exit.x, y - exit.y) < 3);

    // Prefer chokepoints (2 walls on opposite sides) & cluster centers like real DCSS Spider Nest!
    const candidates = [];
    for (let y = 4; y < H - 4; y++) {
      for (let x = 4; x < W - 4; x++) {
        const idx = y * W + x;
        if (vaultMask[idx] || webs[idx]) continue;
        if (cells[idx] !== FLOOR && cells[idx] !== RING_FLOOR) continue;
        if (nearKey(x, y)) continue;
        const hPinch = isWall(cells[idx - 1]) && isWall(cells[idx + 1]);
        const vPinch = isWall(cells[idx - W]) && isWall(cells[idx + W]);
        const wAdj = (isWall(cells[idx - 1]) ? 1 : 0) + (isWall(cells[idx + 1]) ? 1 : 0) +
                     (isWall(cells[idx - W]) ? 1 : 0) + (isWall(cells[idx + W]) ? 1 : 0);
        if (hPinch || vPinch) candidates.push({ x, y, weight: 3 });
        else if (wAdj >= 2) candidates.push({ x, y, weight: 2 });
        else if (wAdj === 1 && rng() < 0.25) candidates.push({ x, y, weight: 1 });
      }
    }
    const order = shuffle(rng, candidates);
    for (const c of order) {
      if (placed >= target) break;
      const idx = c.y * W + c.x;
      if (webs[idx]) continue;
      webs[idx] = 1;
      placed++;
      // Occasionally spin a tiny 2-3 tile connected wire snare cluster!
      if (rng() < 0.42 && placed < target) {
        for (const [dx, dy] of shuffle(rng, [[1, 0], [-1, 0], [0, 1], [0, -1]])) {
          const nx = c.x + dx, ny = c.y + dy;
          const ni = ny * W + nx;
          if (!vaultMask[ni] && !webs[ni] && cells[ni] === FLOOR && !nearKey(nx, ny)) {
            webs[ni] = 1;
            placed++;
            break;
          }
        }
      }
    }
  }

  // =========================================================================
  // 7. BFS REACHABILITY CHECKS
  // =========================================================================
  function bfsFrom(cells, blocked, start) {
    const dist = new Int32Array(W * H).fill(-1);
    const prev = new Int32Array(W * H).fill(-1);
    const q = new Int32Array(W * H);
    let head = 0, tail = 0;
    const sIdx = start.y * W + start.x;
    dist[sIdx] = 0;
    q[tail++] = sIdx;
    while (head < tail) {
      const cur = q[head++];
      const cd = dist[cur];
      const cx = cur % W, cy = (cur / W) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 1 || ny < 1 || nx >= W - 1 || ny >= H - 1) continue;
        const ni = ny * W + nx;
        if (dist[ni] !== -1) continue;
        if (!isWalkable(cells[ni]) || blocked[ni]) continue;
        dist[ni] = cd + 1;
        prev[ni] = cur;
        q[tail++] = ni;
      }
    }
    return { dist, prev };
  }

  function allTargetsReachable(cells, blocked, start, targets) {
    const { dist } = bfsFrom(cells, blocked, start);
    for (const t of targets) {
      if (!t) continue;
      const ti = t.y * W + t.x;
      if (dist[ti] !== -1) continue;
      // Allow reaching adjacent tile if target itself is a solid landmark (like rune altar)
      let adjOk = false;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const ni = (t.y + dy) * W + (t.x + dx);
        if (dist[ni] !== -1) { adjOk = true; break; }
      }
      if (!adjOk) return false;
    }
    return true;
  }

  // =========================================================================
  // 8. CURATED PROP PLACEMENT (ALL 22 CC x POLKA SPRITE KINDS!)
  // =========================================================================
  function placeProps(cells, webs, vaultMask, blocked, pavilions, vault, upstairs, exit, rng, level) {
    const props = [];
    const used = new Set();
    const keyOf = (x, y) => `${x},${y}`;
    used.add(keyOf(upstairs.x, upstairs.y));
    if (exit) used.add(keyOf(exit.x, exit.y));

    const requiredTargets = [];
    if (exit) requiredTargets.push(exit);
    if (vault) {
      requiredTargets.push(vault.runePos);
      for (const ch of vault.chambers) requiredTargets.push(ch);
    }
    for (const pv of pavilions) requiredTargets.push({ x: pv.cx, y: pv.cy });

    const isLocallySafe = (x, y) => {
      // Fast 4-connected ring check: if all walkable cardinal neighbors can reach each other within the 3x3 ring,
      // blocking (x,y) is mathematically guaranteed not to disconnect any global path!
      const walk = (dx, dy) => {
        const nx = x + dx, ny = y + dy;
        const ni = ny * W + nx;
        return isWalkable(cells[ni]) && !blocked[ni];
      };
      const ring = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
      let transitions = 0;
      let prev = walk(ring[7][0], ring[7][1]);
      for (let i = 0; i < 8; i++) {
        const cur = walk(ring[i][0], ring[i][1]);
        if (cur && !prev) transitions++;
        prev = cur;
      }
      return transitions <= 1;
    };

    const canBlockSafely = (x, y, solid) => {
      if (used.has(keyOf(x, y))) return false;
      const idx = y * W + x;
      if (!isWalkable(cells[idx]) || cells[idx] === DOOR || cells[idx] === SHALLOW_WATER) return false;
      if (!solid) return true;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (cells[(y + dy) * W + (x + dx)] === DOOR) return false;
      }
      blocked[idx] = 1;
      if (isLocallySafe(x, y)) return true;
      const ok = allTargetsReachable(cells, blocked, upstairs, requiredTargets);
      if (!ok) blocked[idx] = 0;
      return ok;
    };

    const addProp = (kind, x, y, opts = {}) => {
      const solid = opts.solid !== false;
      const force = Boolean(opts.force);
      if (used.has(keyOf(x, y))) return false;
      if (!force && !canBlockSafely(x, y, solid)) return false;
      if (force && solid) blocked[y * W + x] = 1;
      used.add(keyOf(x, y));
      webs[y * W + x] = 0;
      props.push({
        kind, x, y,
        flipX: Boolean(opts.flipX),
        solid,
      });
      return true;
    };

    // A. 3F Ending Vault signature centerpiece & chamber choreography
    if (vault) {
      const rp = vault.runePos;
      addProp('rune_altar', rp.x, rp.y, { solid: true, force: true });

      // Flank rune altar with at most 2 airy symmetrical emerald clockwork braziers (spaced 2 tiles away!)
      let brazCount = 0;
      for (const [dx, dy] of [[-2, -1], [2, -1], [-2, 0], [2, 0]]) {
        if (brazCount >= 2) break;
        const bx = rp.x + dx, by = rp.y + dy;
        if (cells[by * W + bx] === RING_FLOOR || cells[by * W + bx] === CARPET) {
          if (addProp('brass_brazier', bx, by, { solid: true })) brazCount++;
        }
      }

      if (vault.archetype === 'arachne_ring') {
        // Grand Central Stage: Marionette Frame + Polka Ringmaster Podium + CC Ballet & Violin Automatons + Zain-kun & Otomo!
        addProp('marionette_stage', vault.cx, vault.cy - 2, { solid: true });
        addProp('ringmaster_podium', vault.cx, vault.cy + 1, { solid: true });
        addProp('cc_ballet', vault.cx - 3, vault.cy - 1, { solid: true });
        addProp('cc_automaton', vault.cx + 3, vault.cy - 1, { solid: true, flipX: true });
        addProp('zain_statue', vault.cx - 2, vault.cy + 2, { solid: true });
        addProp('otomo_statue', vault.cx + 2, vault.cy + 2, { solid: true });
        addProp('otomo_stack', vault.cx - 3, vault.cy + 1, { solid: true });
        addProp('zain_statue', vault.cx + 3, vault.cy + 1, { solid: true, flipX: true });
        // North & South grand circus entrance arches (walk-through!)
        addProp('polka_tent_arch', vault.cx, vault.y0 + 1, { solid: false });
        addProp('polka_tent_arch', vault.cx, vault.y0 + vault.h - 2, { solid: false });

        // Decorate the 5 non-rune alcoves with distinct CC x Polka rewards/monuments
        const decoyKinds = ['cc_curtsy', 'giant_gear_wheel', 'clockwork_violin_stand', 'circus_cannon', 'jack_in_box'];
        let di = 0;
        for (let i = 0; i < vault.chambers.length; i++) {
          if (i === vault.winIdx) continue;
          const ch = vault.chambers[i];
          addProp(decoyKinds[di++ % decoyKinds.length], ch.x, ch.y, { solid: true });
        }
      } else if (vault.archetype === 'four_boxes') {
        // Center cross-arena centerpiece
        addProp('polka_tent_arch', vault.cx, vault.y0 + 1, { solid: false });
        addProp('ringmaster_podium', vault.cx, vault.cy, { solid: true });
        addProp('zain_statue', vault.cx - 2, vault.cy, { solid: true });
        addProp('otomo_statue', vault.cx + 2, vault.cy, { solid: true });
        addProp('marquee_lamp', vault.cx - 4, vault.cy - 2, { solid: true });
        addProp('marquee_lamp', vault.cx + 4, vault.cy - 2, { solid: true });
        addProp('circus_banner', vault.cx - 4, vault.cy + 2, { solid: true });
        addProp('circus_banner', vault.cx + 4, vault.cy + 2, { solid: true });

        // Decorate the 3 non-rune corner chambers (airy single monument + corner brazier)
        const decoyKinds = ['cc_ballet', 'cc_curtsy', 'giant_gear_wheel'];
        let di = 0;
        for (let i = 0; i < vault.chambers.length; i++) {
          if (i === vault.winIdx) continue;
          const ch = vault.chambers[i];
          addProp(decoyKinds[di++ % decoyKinds.length], ch.x, ch.y, { solid: true });
          addProp('brass_brazier', ch.x + (ch.x < vault.cx ? 2 : -2), ch.y, { solid: true });
        }
      } else if (vault.archetype === 'moat_tent') {
        // West drawbridge circus archway (walk-through!)
        addProp('polka_tent_arch', vault.x0 + 4, vault.cy, { solid: false });
        addProp('cc_ballet', vault.cx - 3, vault.cy - 2, { solid: true });
        addProp('cc_curtsy', vault.cx + 3, vault.cy - 2, { solid: true, flipX: true });
        addProp('zain_statue', vault.cx - 2, vault.cy + 2, { solid: true });
        addProp('otomo_statue', vault.cx + 2, vault.cy + 2, { solid: true });
        addProp('marionette_stage', vault.cx, vault.cy - 3, { solid: true });
        addProp('otomo_stack', vault.cx + 4, vault.cy, { solid: true });
        addProp('jack_in_box', vault.cx, vault.cy + 3, { solid: true });
      }
    }

    // B. Backstage Circus & Clockwork Pavilions (airy single hero centerpiece + corner lamp, zero crowding!)
    const circusPool = ['ringmaster_podium', 'zain_statue', 'circus_cannon', 'juggling_rack', 'striped_drum', 'ticket_booth', 'circus_banner', 'doll_crate'];
    const clockPool = ['cc_ballet', 'cc_automaton', 'cc_curtsy', 'otomo_statue', 'otomo_stack', 'giant_gear_wheel', 'gear_workbench', 'clockwork_violin_stand', 'pendulum_pillar', 'wire_winch', 'jack_in_box'];

    for (let i = 0; i < pavilions.length; i++) {
      const pv = pavilions[i];
      const pool = pv.theme === 'circus' ? circusPool : clockPool;
      const k1 = pool[i % pool.length];
      addProp(k1, pv.cx, pv.cy, { solid: true, flipX: rng() < 0.35 });
      if (pv.w >= 9) {
        const k2 = pool[(i + 3) % pool.length];
        addProp(k2, pv.x0 + pv.w - 2, pv.y0 + pv.h - 2, { solid: true });
      }
      addProp(pv.theme === 'circus' ? 'marquee_lamp' : 'brass_brazier', pv.x0 + 1, pv.y0 + 2, { solid: true });
    }

    // C. Guaranteed Signature Variety Pass across cavern floor (so every single 1 of the 26 sprites shines naturally!)
    const cavernPool = [
      'cc_automaton', 'cc_ballet', 'cc_curtsy',
      'zain_statue', 'otomo_statue', 'otomo_stack',
      'giant_gear_wheel', 'marionette_stage', 'ringmaster_podium', 'clockwork_violin_stand',
      'circus_cannon', 'marquee_lamp', 'juggling_rack', 'striped_drum',
      'jack_in_box', 'circus_banner', 'ticket_booth', 'wire_winch',
      'gear_workbench', 'pendulum_pillar', 'doll_crate', 'brass_brazier',
      'broken_automaton', 'circus_barrier', 'polka_tent_arch',
    ];

    // Collect spacious cavern floor spots (at least 5 walkable 8-neighbors) well spaced apart
    const openSpots = [];
    for (let y = 5; y < H - 5; y++) {
      for (let x = 5; x < W - 5; x++) {
        const idx = y * W + x;
        if (vaultMask[idx] || cells[idx] !== FLOOR) continue;
        if (Math.hypot(x - upstairs.x, y - upstairs.y) < 3) continue;
        if (exit && Math.hypot(x - exit.x, y - exit.y) < 3) continue;
        let openN = 0;
        for (let d = 0; d < 8; d++) {
          if (isWalkable(cells[(y + COMPASS_Y[d]) * W + (x + COMPASS_X[d])])) openN++;
        }
        if (openN >= 6) openSpots.push({ x, y });
      }
    }

    const shuffledSpots = shuffle(rng, openSpots);
    const targetTotal = level === 1 ? 30 : level === 2 ? 36 : 38;
    const placedKinds = new Set(props.map(p => p.kind));

    // Prioritize missing sprite kinds first (so every floor feels rich and varied), then fill up to targetTotal!
    const missing = shuffle(rng, cavernPool.filter(k => !placedKinds.has(k)));
    const extra = shuffle(rng, [
      'cc_ballet', 'cc_curtsy', 'cc_automaton',
      'zain_statue', 'otomo_statue', 'otomo_stack',
      'marquee_lamp', 'brass_brazier', 'wire_winch', 'broken_automaton', 'striped_drum',
      'circus_banner', 'doll_crate', 'circus_barrier',
      'juggling_rack', 'pendulum_pillar', 'clockwork_violin_stand', 'jack_in_box',
    ]);
    const queue = [...missing, ...extra];

    let qi = 0;
    for (const sp of shuffledSpots) {
      if (props.length >= targetTotal || qi >= queue.length) break;
      // Enforce comfortable spacing (min dist 4.5 tiles between cavern props)
      let tooClose = false;
      for (const p of props) {
        if (Math.hypot(p.x - sp.x, p.y - sp.y) < 4.5) { tooClose = true; break; }
      }
      if (tooClose) continue;
      const kind = queue[qi];
      const solid = kind !== 'polka_tent_arch';
      if (addProp(kind, sp.x, sp.y, { solid, flipX: (kind === 'cc_automaton' || kind === 'cc_ballet' || kind === 'cc_curtsy' || kind === 'zain_statue' || kind === 'circus_cannon') && rng() < 0.45 })) {
        qi++;
      }
    }

    return props;
  }

  // =========================================================================
  // 9. MAIN GENERATOR ENTRYPOINT
  // =========================================================================
  function generate(seed, level = 1) {
    const lv = Math.max(1, Math.min(3, Number(level) || 1));
    const rng = mulberry32(hashStr(`clockwork-spider:${seed}:f${lv}`));

    const cells = new Uint8Array(W * H);
    const webs = new Uint8Array(W * H);
    const vaultMask = new Uint8Array(W * H);
    const blocked = new Uint8Array(W * H);

    // 1. Choose authentic DCSS 0.34.1 Spider Nest base layout
    let baseLayout = 'spider_delve';
    if (lv === 1) {
      baseLayout = rng() < 0.70 ? 'spider_delve' : 'cave_pods';
    } else if (lv === 2) {
      baseLayout = rng() < 0.55 ? 'spider_delve' : 'chambers';
    } else {
      baseLayout = rng() < 0.50 ? 'spider_delve' : 'chambers';
    }

    if (baseLayout === 'spider_delve') {
      generateSpiderDelve(cells, rng, lv);
    } else {
      generateWorleySpider(cells, rng, baseLayout);
    }

    // 2. Stamp 3F Ending Vault FIRST so side pavilions respect its footprint
    const vault = lv === 3 ? stampEndingVault(cells, webs, vaultMask, rng) : null;

    // 3. Stamp Circus / Clockwork Side Pavilions
    const pavTarget = lv === 1 ? 3 : lv === 2 ? 6 : 3;
    const pavilions = stampSidePavilions(cells, webs, vaultMask, rng, pavTarget, lv);

    // 4. Connect all disconnected cavern pockets, pavilions, and vault entrances via exterior 0-1 BFS
    connectComponentsExterior(cells, vaultMask);
    const mainTiles = zonifyKeepMain(cells, vaultMask);

    // 5. Pick well-separated Upstairs & Downstairs (outside vault!)
    const extFloor = mainTiles.filter(idx => !vaultMask[idx] && cells[idx] === FLOOR);
    const pickFarFrom = (ref, list) => {
      let best = list[0], bestD = -1;
      for (const idx of list) {
        const x = idx % W, y = (idx / W) | 0;
        const d = Math.hypot(x - ref.x, y - ref.y);
        if (d > bestD) { bestD = d; best = idx; }
      }
      return { x: best % W, y: (best / W) | 0 };
    };

    const upStart = vault
      ? pickFarFrom({ x: vault.cx, y: vault.cy }, extFloor)
      : (() => {
          const idx = extFloor[Math.floor(rng() * extFloor.length)] || mainTiles[0];
          return { x: idx % W, y: (idx / W) | 0 };
        })();
    const upstairs = upStart;

    let exit = null;
    if (lv < 3) {
      const { dist } = bfsFrom(cells, blocked, upstairs);
      let farIdx = extFloor[0], farD = -1;
      for (const idx of extFloor) {
        if (dist[idx] > farD) { farD = dist[idx]; farIdx = idx; }
      }
      exit = { x: farIdx % W, y: (farIdx / W) | 0 };
    }

    // 6. Place Silver Puppet Wire Snares (DCSS Spider Web Traps '^')
    placePuppetWires(cells, webs, vaultMask, rng, lv, upstairs, exit);

    // 7. Place curated CC x Polka landmarks & props (verifying non-blocking connectivity!)
    const props = placeProps(cells, webs, vaultMask, blocked, pavilions, vault, upstairs, exit, rng, lv);
    const runePos = vault ? vault.runePos : null;

    // 8. Final strict connectivity validation
    const { dist } = bfsFrom(cells, blocked, upstairs);
    let reachableCount = 0;
    for (let i = 0; i < W * H; i++) if (dist[i] >= 0) reachableCount++;
    const requiredTargets = [];
    if (exit) requiredTargets.push(exit);
    if (vault) {
      requiredTargets.push(vault.runePos);
      for (const ch of vault.chambers) requiredTargets.push(ch);
    }
    const allOk = allTargetsReachable(cells, blocked, upstairs, requiredTargets);
    const mainPathLen = exit ? dist[exit.y * W + exit.x] : (runePos ? (() => {
      let best = -1;
      for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const d = dist[(runePos.y + dy) * W + (runePos.x + dx)];
        if (d >= 0 && (best < 0 || d < best)) best = d;
      }
      return best;
    })() : 0);

    if (!allOk || mainPathLen <= 0) {
      throw new Error(`태엽 서커스 통행 검증 실패 (seed=${seed}, floor=${lv}, layout=${baseLayout}, path=${mainPathLen}, allOk=${allOk})`);
    }

    let floorCount = 0, ringCount = 0, carpetCount = 0, waterCount = 0, webCount = 0, doorCount = 0;
    for (let i = 0; i < W * H; i++) {
      const c = cells[i];
      if (c === FLOOR) floorCount++;
      else if (c === RING_FLOOR) ringCount++;
      else if (c === CARPET) carpetCount++;
      else if (c === DEEP_WATER || c === SHALLOW_WATER) waterCount++;
      else if (c === DOOR) doorCount++;
      if (webs[i]) webCount++;
    }

    return {
      w: W, h: H,
      seed, level: lv, baseLayout,
      cells, webs, blocked,
      pavilions, vault,
      upstairs, exit, runePos,
      props,
      validation: {
        ok: allOk && mainPathLen > 0,
        baseLayout,
        pathLen: mainPathLen,
        reachableCount,
        floorCount,
        ringCount,
        carpetCount,
        waterCount,
        webCount,
        doorCount,
        pavilionCount: pavilions.length,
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
    ROCK, TENT_WALL, DEEP_WATER, SHALLOW_WATER, FLOOR, RING_FLOOR, CARPET, DOOR,
    isWalkable,
    isWall,
    generate,
  };
})();
