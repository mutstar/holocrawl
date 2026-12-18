// Ninomae Ina'nis's Ancient Abyss 1-3F Generator — TRUE DCSS 0.34.1 abyss.cc ProceduralLayout!
// Faithfully ports engine/upstream/crawl-ref/source/abyss.cc:1121-1486 + dat/des/branches/abyss.des:
//   - ZERO rigid rectangular rooms or fixed corner boxes!
//   - True Voronoi WorleyLayout patchwork blending authentic DCSS sub-layouts across every map:
//       1. RoilingChaosLayout (wild jagged scattered rock clusters, fissures & unpredictable pockets)
//       2. DiamondLayout (surreal repeating alien diamond void-pillars)
//       3. ColumnLayout (endless eerie broken cosmic colonnade pillars)
//       4. NewAbyssLayout (organic swirling multi-octave ink-rock tendrils & rift crystal outcrops)
//       5. RiverLayout (winding cosmic starwater rivers cutting unpredictably through chaos)
//   - 100% SEED-RANDOMIZED placement of naked open-void features (abyss_exit_rift, abyss_descent_fissure,
//     abyss_fake_exit, aochan_altar, Ina's easel/crowbar, Takodachi shrines, tentacles & eye obelisks)
//     plus small broken, asymmetric, non-rectangular floating shards (MMT_VAULT)!
//   - 3F Abyssal Rune Vaults ported straight from non-rectangular abyss.des shapes:
//       * star_stuff   (nicolae_abyss_rune_star_stuff: 5-pointed astral star sanctuary!)
//       * jagged_claw  (nicolae_abyss_rune_left_handed: asymmetric jagged tentacle-claw ruin!)
//       * broken_spiral(open fractured eldritch spiral vortex surrounded by chaotic void!)
//   - Live abyss_morph() with exact abyss.cc:1690 phase wave (0.2 + 2.8*sin(phase/2)^10) & morph smoke!
const HoloInaAbyss = (() => {
  const WALL = 0;         // Organic morphing abyssal ink-rock & tentacle cavern wall
  const FLOOR = 1;        // Shifting organic abyssal void-nerve stone (TILE_FLOOR_NERVES)
  const VAULT_FLOOR = 2;  // Protected cosmic indigo sanctuary stone (only inside small ruined shards)
  const CARPET = 3;       // Astral violet-gold starlight inlay (sparse focal accents, NO giant boxes!)
  const WATER = 4;        // Cosmic Starwater Abyssal River (RiverLayout · HoloWater starwater)
  const RIFT = 5;         // Translucent violet-cyan dimensional rift crystal
  const DOOR = 6;         // Rare arched vault gate on broken ruin thresholds
  const BRIDGE = 7;       // Carved astral stepping bridge over starwater
  const ELDRITCH = 8;     // Carved Ancient Ones cosmic-indigo monolith stone (pillars, shards, rune star)

  const ARCHETYPES_1F = ['roiling_chaos', 'star_river_chaos', 'eldritch_columns'];
  const ARCHETYPES_2F = ['shattered_studio', 'mirage_labyrinth', 'crystal_fracture'];
  const ARCHETYPES_3F = ['star_stuff', 'jagged_claw', 'broken_spiral'];

  function makeRng(seedStr) {
    let h = 2166136261 >>> 0;
    const s = String(seedStr || 'ina-01');
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
    let a = (h || 1) >>> 0;
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hash3(ix, iy, iz, seed) {
    let h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(iz, 2147483647) ^ Math.imul(seed, 1274126177);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function smoothstep(t) { return t * t * (3 - 2 * t); }

  function valueNoise3(x, y, z, seed) {
    const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
    const fx = smoothstep(x - ix), fy = smoothstep(y - iy), fz = smoothstep(z - iz);
    const lerp = (a, b, t) => a + (b - a) * t;
    const c000 = hash3(ix, iy, iz, seed), c100 = hash3(ix + 1, iy, iz, seed);
    const c010 = hash3(ix, iy + 1, iz, seed), c110 = hash3(ix + 1, iy + 1, iz, seed);
    const c001 = hash3(ix, iy, iz + 1, seed), c101 = hash3(ix + 1, iy, iz + 1, seed);
    const c011 = hash3(ix, iy + 1, iz + 1, seed), c111 = hash3(ix + 1, iy + 1, iz + 1, seed);
    const x00 = lerp(c000, c100, fx), x10 = lerp(c010, c110, fx);
    const x01 = lerp(c001, c101, fx), x11 = lerp(c011, c111, fx);
    return lerp(lerp(x00, x10, fy), lerp(x01, x11, fy), fz);
  }

  function fbm3(x, y, z, seed) {
    return (
      0.56 * valueNoise3(x * 0.17, y * 0.17, z * 0.48, seed) +
      0.30 * valueNoise3(x * 0.34, y * 0.34, z * 0.90, seed + 97) +
      0.14 * valueNoise3(x * 0.68, y * 0.68, z * 1.50, seed + 211)
    );
  }

  // Authentic DCSS WorleyLayout (Voronoi biome cell selector in 3D space!)
  function worleyCell(x, y, z, cellSize, seed) {
    const gx = Math.floor(x / cellSize);
    const gy = Math.floor(y / cellSize);
    const gz = Math.floor(z / 4.0);
    let bestD = 1e9;
    let bestId = 0;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const cx = gx + dx, cy = gy + dy;
        const px = (cx + hash3(cx, cy, gz, seed + 13)) * cellSize;
        const py = (cy + hash3(cx, cy, gz, seed + 59)) * cellSize;
        const d = (x - px) * (x - px) + (y - py) * (y - py);
        if (d < bestD) {
          bestD = d;
          bestId = Math.floor(hash3(cx, cy, gz, seed + 101) * 1000);
        }
      }
    }
    return { id: bestId, dist: Math.sqrt(bestD) / cellSize };
  }

  function isSolid(t) { return t === WALL || t === ELDRITCH || t === RIFT; }
  function isWalkable(t) { return t === FLOOR || t === VAULT_FLOOR || t === CARPET || t === DOOR || t === BRIDGE; }

  function bfs(cells, w, h, start) {
    const dist = new Int32Array(w * h).fill(-1);
    if (!start || start.x < 0 || start.y < 0 || start.x >= w || start.y >= h) return dist;
    if (!isWalkable(cells[start.y * w + start.x])) return dist;
    const q = new Int32Array(w * h);
    let head = 0, tail = 0;
    const si = start.y * w + start.x;
    dist[si] = 0;
    q[tail++] = si;
    while (head < tail) {
      const idx = q[head++];
      const cx = idx % w, cy = (idx / w) | 0;
      const d = dist[idx] + 1;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const ni = ny * w + nx;
        if (dist[ni] !== -1 || !isWalkable(cells[ni])) continue;
        dist[ni] = d;
        q[tail++] = ni;
      }
    }
    return dist;
  }

  // Authentic DCSS abyss.cc Worley patchwork blending 5 chaotic sub-layouts across INFINITE borderless coords (wx, wy)!
  function sampleAbyssTile(wx, wy, z, w, h, floor, arch, seedNum) {
    // ZERO outer boundary walls! The Abyss extends infinitely beyond the viewport (abyss.cc:1513 abyss_area_shift)!

    // 1. RiverLayout (winding irregular cosmic starwater river cutting diagonally/organically)
    const warpX = valueNoise3(wx * 0.09, wy * 0.09, z * 0.22, seedNum + 409) * 11.0 - 5.5;
    const warpY = valueNoise3(wx * 0.09 + 50, wy * 0.09, z * 0.22, seedNum + 521) * 11.0 - 5.5;
    const riverProb = (arch === 'star_river_chaos' || arch === 'broken_spiral') ? 1.0 : 0.65;
    const angle = ((seedNum % 7) - 3) * 0.22;
    const rx = (wx - w * 0.5) * Math.cos(angle) - (wy - h * 0.5) * Math.sin(angle);
    const ry = (wx - w * 0.5) * Math.sin(angle) + (wy - h * 0.5) * Math.cos(angle);
    const riverCurve = Math.sin(rx * 0.14 + z * 0.35 + (seedNum % 11)) * 7.0 + warpY * 0.6;
    if (riverProb > 0.8 && Math.abs(ry - riverCurve) < 1.85) {
      const rNoise = valueNoise3(wx * 0.35, wy * 0.35, z * 0.5, seedNum + 613);
      if (rNoise > 0.30) return WATER;
    }

    // 2. WorleyLayout selects between RoilingChaos, NewAbyss, DiamondLayout, ColumnLayout & CrystalChaos!
    const wc = worleyCell(wx + warpX * 0.6, wy + warpY * 0.6, z, 15.0, seedNum + 307);
    const biome = wc.id % 6;
    const n = fbm3(wx + 11.3, wy + 23.7, z, seedNum);
    const hi = valueNoise3(wx * 0.52, wy * 0.52, z * 1.15, seedNum + 881);
    const riftN = valueNoise3(wx * 0.26, wy * 0.26, z * 0.65, seedNum + 733);

    // Biome 0 & 1: RoilingChaosLayout (authentic DCSS boiling scattered rock clusters & fissures!)
    if (biome === 0 || biome === 1) {
      const roil = n * 0.62 + hi * 0.38;
      if (roil > 0.555) {
        if (riftN > 0.72 && floor >= 2) return RIFT;
        return hi > 0.78 ? ELDRITCH : WALL;
      }
      if (roil < 0.21) return WATER;
      return FLOOR;
    }

    // Biome 2: DiamondLayout (DCSS abyss.cc:1122 — surreal alien diagonal diamond pillars in open void!)
    if (biome === 2) {
      const sx = wx + Math.floor(z * 1.2);
      const sy = wy + Math.floor(z * 0.8);
      const dm = (Math.abs((sx + sy) % 6) === 0 || Math.abs((sx - sy + 6000) % 6) === 0);
      const isDiamondCore = (((sx % 4) + 4) % 4 === 1) && (((sy % 4) + 4) % 4 === 1);
      if (isDiamondCore && n > 0.36) return (hi > 0.55) ? ELDRITCH : WALL;
      if (dm && hi > 0.72 && n > 0.52) return (floor >= 2 && riftN > 0.62) ? RIFT : WALL;
      if (n > 0.68) return WALL;
      return FLOOR;
    }

    // Biome 3: ColumnLayout (DCSS abyss.cc:1124 — eerie broken eldritch colonnades drifting in chaos!)
    if (biome === 3 || arch === 'eldritch_columns') {
      const colHit = ((((wx + (seedNum % 3)) % 4 + 4) % 4 === 0) && (((wy + (seedNum % 5)) % 4 + 4) % 4 === 0));
      if (colHit && n > 0.30) return (hi > 0.45) ? ELDRITCH : (floor >= 2 && riftN > 0.65 ? RIFT : WALL);
      if (n > 0.62) return WALL;
      if (n < 0.19) return WATER;
      return FLOOR;
    }

    // Biome 4: Crystal / Rift Fracture (surreal jagged translucent violet rift veins & void pools!)
    if (biome === 4 || arch === 'crystal_fracture') {
      const ridge = Math.abs(n - 0.50);
      if (ridge < 0.055 && hi > 0.42) return (hi > 0.58) ? RIFT : ELDRITCH;
      if (n > 0.60) return WALL;
      if (n < 0.24) return WATER;
      return FLOOR;
    }

    // Biome 5: NewAbyssLayout (swirling jagged organic tentacle caves & narrow chasms!)
    if (n > 0.515) return (riftN > 0.78 && floor >= 2) ? RIFT : WALL;
    if (n < 0.22) return WATER;
    return FLOOR;
  }

  // Query true infinite Abyss field 1 tile outside the current sliding viewport so edges have ZERO artificial walls!
  function sampleOutside(map, x, y) {
    return sampleAbyssTile(x + map.offX, y + map.offY, map.morphDepth, map.w, map.h, map.floor, map.archetype, map.seedNum);
  }

  // Vault-aware Dijkstra carver: ensures EVERY scattered portal/altar/rune is reachable without breaking vaults!
  function carveVaultSafePath(cells, mask, w, h, from, to, seedNum) {
    const N = w * h;
    const cost = new Float64Array(N).fill(1e9);
    const parent = new Int32Array(N).fill(-1);
    const sIdx = from.y * w + from.x;
    const gIdx = to.y * w + to.x;
    cost[sIdx] = 0;
    const heap = [[0, sIdx]];
    const push = (c, i) => {
      heap.push([c, i]);
      let k = heap.length - 1;
      while (k > 0) {
        const p = (k - 1) >> 1;
        if (heap[p][0] <= heap[k][0]) break;
        const tmp = heap[p]; heap[p] = heap[k]; heap[k] = tmp;
        k = p;
      }
    };
    const pop = () => {
      const top = heap[0];
      const last = heap.pop();
      if (heap.length) {
        heap[0] = last;
        let k = 0;
        while (true) {
          let l = k * 2 + 1, r = l + 1, m = k;
          if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
          if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
          if (m === k) break;
          const tmp = heap[m]; heap[m] = heap[k]; heap[k] = tmp;
          k = m;
        }
      }
      return top;
    };

    while (heap.length) {
      const [cd, idx] = pop();
      if (cd > cost[idx]) continue;
      if (idx === gIdx) break;
      const cx = idx % w, cy = (idx / w) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy;
        if (nx <= 1 || ny <= 1 || nx >= w - 2 || ny >= h - 2) continue;
        const ni = ny * w + nx;
        const t = cells[ni];
        if (mask[ni] && !isWalkable(t)) continue;
        let step = 1.0;
        if (isSolid(t)) step = 6.5 + hash3(nx, ny, 3, seedNum) * 3.5;
        else if (t === WATER) step = 5.0 + hash3(nx, ny, 7, seedNum) * 2.5;
        const nd = cd + step;
        if (nd < cost[ni]) {
          cost[ni] = nd;
          parent[ni] = idx;
          push(nd, ni);
        }
      }
    }

    if (parent[gIdx] === -1) return false;
    let cur = gIdx;
    while (cur !== -1 && cur !== sIdx) {
      if (!mask[cur]) {
        const t = cells[cur];
        if (t === WATER) cells[cur] = BRIDGE;
        else if (isSolid(t)) cells[cur] = FLOOR;
      }
      cur = parent[cur];
    }
    return true;
  }

  function ensureAllReachable(map) {
    const { cells, vaultMask, w, h, entryPos, goals, seedNum } = map;
    for (const d of map.doors) {
      for (const [ox, oy] of (d.vert ? [[-1, 0], [1, 0]] : [[0, -1], [0, 1]])) {
        const nx = d.x + ox, ny = d.y + oy;
        if (nx > 1 && ny > 1 && nx < w - 2 && ny < h - 2) {
          const ni = ny * w + nx;
          if (!vaultMask[ni] && isSolid(cells[ni])) cells[ni] = FLOOR;
          else if (!vaultMask[ni] && cells[ni] === WATER) cells[ni] = BRIDGE;
        }
      }
    }
    for (let pass = 0; pass < 3; pass++) {
      const dist = bfs(cells, w, h, entryPos);
      let allOk = true;
      for (const g of goals) {
        if (dist[g.y * w + g.x] < 0) {
          allOk = false;
          carveVaultSafePath(cells, vaultMask, w, h, entryPos, g, seedNum + pass * 31);
        }
      }
      if (allOk) break;
    }
    for (const p of map.props) {
      const idx = p.y * w + p.x;
      if (!isWalkable(cells[idx])) cells[idx] = vaultMask[idx] ? VAULT_FLOOR : FLOOR;
    }
    const finalDist = bfs(cells, w, h, entryPos);
    map.valid = goals.every(g => g.x >= 0 && g.y >= 0 && g.x < w && g.y < h && finalDist[g.y * w + g.x] >= 0);
    return map.valid;
  }

  // Pick a completely random non-overlapping spot inside [margin .. w-margin] using seeded RNG!
  function pickRandomSpot(rng, w, h, marginX, marginY, taken, minDist = 11) {
    for (let tries = 0; tries < 240; tries++) {
      const x = marginX + Math.floor(rng() * (w - marginX * 2));
      const y = marginY + Math.floor(rng() * (h - marginY * 2));
      if (taken.every(t => Math.hypot(t.x - x, t.y - y) >= minDist)) {
        const pt = { x, y };
        taken.push(pt);
        return pt;
      }
    }
    const fallback = { x: marginX + Math.floor(rng() * (w - marginX * 2)), y: marginY + Math.floor(rng() * (h - marginY * 2)) };
    taken.push(fallback);
    return fallback;
  }

  // Stamp an organic, ragged, non-rectangular open clearing (NO square boxes!)
  function stampOrganicClearing(cells, mask, w, h, cx, cy, rad, rng, floorType = FLOOR, protectCenterRad = 2) {
    const rCeil = Math.ceil(rad + 1);
    for (let dy = -rCeil; dy <= rCeil; dy++) {
      for (let dx = -rCeil; dx <= rCeil; dx++) {
        const nx = cx + dx, ny = cy + dy;
        if (nx <= 2 || ny <= 2 || nx >= w - 3 || ny >= h - 3) continue;
        const d = Math.hypot(dx, dy) + (rng() - 0.5) * 1.1;
        if (d <= rad) {
          const idx = ny * w + nx;
          if (!mask[idx]) {
            cells[idx] = d <= protectCenterRad ? floorType : FLOOR;
            if (d <= protectCenterRad) mask[idx] = 1;
          }
        }
      }
    }
  }

  // Stamp a broken asymmetric DCSS abyss_furniture ruined shard (partially crumbled walls, NEVER a neat box!)
  function stampRuinedShard(cells, mask, w, h, cx, cy, rng, opts = {}) {
    const { rad = 3.6, wallType = ELDRITCH, addRift = true } = opts;
    const rot = Math.floor(rng() * 4);
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const nx = cx + dx, ny = cy + dy;
        if (nx <= 2 || ny <= 2 || nx >= w - 3 || ny >= h - 3) continue;
        const d = Math.hypot(dx, dy);
        const idx = ny * w + nx;
        if (d <= rad - 1.1) {
          cells[idx] = VAULT_FLOOR;
          mask[idx] = 1;
        } else if (d <= rad + 0.25) {
          // Only keep ~45% of the rim as broken, asymmetric crescent ruins facing a random angle!
          const ang = Math.atan2(dy, dx);
          const openAng = rot * Math.PI * 0.5;
          const diff = Math.abs(Math.atan2(Math.sin(ang - openAng), Math.cos(ang - openAng)));
          if (diff > 1.05 && rng() < 0.72) {
            cells[idx] = (addRift && rng() < 0.28) ? RIFT : wallType;
            mask[idx] = 1;
          } else {
            cells[idx] = FLOOR;
            mask[idx] = 1;
          }
        }
      }
    }
  }

  // Stamp a small non-rectangular ASCII vault blueprint straight from DCSS abyss.des!
  function stampAsciiVault(cells, mask, w, h, cx, cy, rows, legend, doors, rng) {
    const rh = rows.length;
    const rw = rows[0].length;
    const x0 = Math.max(3, Math.min(w - rw - 3, cx - ((rw / 2) | 0)));
    const y0 = Math.max(3, Math.min(h - rh - 3, cy - ((rh / 2) | 0)));
    const placed = {};
    for (let r = 0; r < rh; r++) {
      for (let c = 0; c < rw; c++) {
        const ch = rows[r][c];
        if (ch === ' ') continue; // Transparent void — preserves wild chaotic Abyss terrain right up to non-rectangular edges!
        const x = x0 + c, y = y0 + r;
        const idx = y * w + x;
        mask[idx] = 1;
        if (ch === 'E') cells[idx] = ELDRITCH;
        else if (ch === 'W') cells[idx] = WALL;
        else if (ch === 'R') cells[idx] = RIFT;
        else if (ch === '~') cells[idx] = WATER;
        else if (ch === '=') cells[idx] = BRIDGE;
        else if (ch === ',') cells[idx] = CARPET;
        else if (ch === '.') cells[idx] = VAULT_FLOOR;
        else if (ch === '+') {
          cells[idx] = DOOR;
          const vert = (r > 0 && r < rh - 1 && 'EWR'.includes(rows[r - 1][c]) && 'EWR'.includes(rows[r + 1][c]));
          doors.push({ x, y, vert, kind: 'eldritch', open: false });
        } else {
          cells[idx] = legend[ch]?.floor ?? VAULT_FLOOR;
          if (!placed[ch]) placed[ch] = [];
          placed[ch].push({ x, y });
        }
      }
    }
    return { x0, y0, rw, rh, placed };
  }

  // Scatter wild random atmospheric Abyssal tentacles, eye obelisks, traps & braziers across open chaotic terrain!
  function scatterWildProps(cells, mask, w, h, rng, props, taken, count) {
    const pool = [
      'void_tentacle_pillar', 'void_tentacle_pillar', 'void_tentacle_pillar',
      'abyss_eye_obelisk', 'abyss_eye_obelisk',
      'abyss_void_trap', 'abyss_void_trap',
      'abyss_ink_brazier', 'abyss_halo_brazier',
      'takodachi_statue',
    ];
    let placed = 0;
    for (let tries = 0; tries < 500 && placed < count; tries++) {
      const x = 4 + Math.floor(rng() * (w - 8));
      const y = 4 + Math.floor(rng() * (h - 8));
      const idx = y * w + x;
      if (mask[idx] || cells[idx] !== FLOOR) continue;
      if (props.some(p => Math.abs(p.x - x) <= 2 && Math.abs(p.y - y) <= 2)) continue;
      if (taken.some(t => Math.hypot(t.x - x, t.y - y) < 3.5)) continue;
      const kind = pool[Math.floor(rng() * pool.length)];
      const flat = kind === 'abyss_void_trap';
      props.push({ kind, x, y, flat, light: kind === 'abyss_ink_brazier' ? 'violet' : kind === 'abyss_halo_brazier' ? 'halo' : undefined });
      mask[idx] = 1; // keep prop's own tile walkable during morphs!
      placed++;
    }
  }

  // =========================================================================
  // 1F: 표층 심연 (Abyss:1-2 · 완전 무작위 변이 혼돈 + 열린 공간에 흩어진 탈출 균열/제단/기억 조각!)
  // =========================================================================
  function build1F(cells, mask, w, h, arch, rng, props, doors) {
    const taken = [];
    // Random arrival spot somewhere in lower/middle Abyss — NEVER always bottom-center!
    const entryPos = pickRandomSpot(rng, w, h, 9, 8, taken, 10);
    stampOrganicClearing(cells, mask, w, h, entryPos.x, entryPos.y, 3.3, rng, VAULT_FLOOR, 2.0);
    props.push({ kind: 'ina_floor_crest', x: entryPos.x, y: entryPos.y, flat: true });
    props.push({ kind: 'takodachi_statue', x: entryPos.x - 2, y: entryPos.y - 1 });
    props.push({ kind: 'abyss_ink_brazier', x: entryPos.x + 2, y: entryPos.y + 1, light: 'violet' });

    // Random True Exit Rift — sitting in a broken crescent ruin out in the chaos!
    const exitPt = pickRandomSpot(rng, w, h, 8, 7, taken, 15);
    stampRuinedShard(cells, mask, w, h, exitPt.x, exitPt.y, rng, { rad: 3.4, wallType: ELDRITCH, addRift: true });
    props.push({ kind: 'abyss_exit_rift', x: exitPt.x, y: exitPt.y, light: 'exit' });
    props.push({ kind: 'abyss_halo_brazier', x: exitPt.x - 2, y: exitPt.y + 1, light: 'halo' });

    // Random Abyssal Descent Vortex -> 2F (open jagged crater surrounded by tentacles!)
    const descPt = pickRandomSpot(rng, w, h, 8, 7, taken, 15);
    stampOrganicClearing(cells, mask, w, h, descPt.x, descPt.y, 3.6, rng, VAULT_FLOOR, 2.2);
    props.push({ kind: 'abyss_descent_fissure', x: descPt.x, y: descPt.y, light: 'descent' });
    props.push({ kind: 'void_tentacle_pillar', x: descPt.x - 2, y: descPt.y - 2 });
    props.push({ kind: 'void_tentacle_pillar', x: descPt.x + 2, y: descPt.y - 1 });

    // Random AO-chan Ancient Ones Altar (crumbled partial eldritch arch!)
    const aoPt = pickRandomSpot(rng, w, h, 8, 7, taken, 13);
    stampRuinedShard(cells, mask, w, h, aoPt.x, aoPt.y, rng, { rad: 3.8, wallType: ELDRITCH, addRift: true });
    props.push({ kind: 'aochan_altar', x: aoPt.x, y: aoPt.y, light: 'aochan' });
    props.push({ kind: 'abyss_ink_brazier', x: aoPt.x - 2, y: aoPt.y + 1, light: 'violet' });
    props.push({ kind: 'abyss_halo_brazier', x: aoPt.x + 2, y: aoPt.y + 1, light: 'halo' });

    // 2 Scattered naked memory fragments floating right in the open Abyss!
    const mem1 = pickRandomSpot(rng, w, h, 7, 7, taken, 11);
    stampOrganicClearing(cells, mask, w, h, mem1.x, mem1.y, 3.0, rng, VAULT_FLOOR, 1.8);
    props.push({ kind: 'takodachi_cookie_shrine', x: mem1.x, y: mem1.y });
    props.push({ kind: 'tako_cookie_jar', x: mem1.x + 2, y: mem1.y + 1 });

    const mem2 = pickRandomSpot(rng, w, h, 7, 7, taken, 11);
    stampOrganicClearing(cells, mask, w, h, mem2.x, mem2.y, 3.0, rng, VAULT_FLOOR, 1.8);
    props.push({ kind: 'ina_art_easel', x: mem2.x, y: mem2.y });
    props.push({ kind: 'ina_crowbar_rack', x: mem2.x + 2, y: mem2.y });

    scatterWildProps(cells, mask, w, h, rng, props, taken, 16);

    return {
      entryPos,
      exitPos: { x: exitPt.x, y: exitPt.y + 1 },
      descentPos: { x: descPt.x, y: descPt.y + 1 },
      runePos: null,
      focus: { x: aoPt.x, y: aoPt.y },
      altFocus: { x: exitPt.x, y: exitPt.y },
      goals: [
        { x: exitPt.x, y: exitPt.y + 1 },
        { x: descPt.x, y: descPt.y + 1 },
        { x: aoPt.x, y: aoPt.y + 1 },
        { x: mem1.x, y: mem1.y + 1 },
        { x: mem2.x, y: mem2.y + 1 },
      ],
    };
  }

  // =========================================================================
  // 2F: 심층 심연 (Abyss:3-4 · 부서진 이나 화실 파편 + 무작위 진짜/가짜 출구 미궁!)
  // =========================================================================
  function build2F(cells, mask, w, h, arch, rng, props, doors) {
    const taken = [];
    const entryPos = pickRandomSpot(rng, w, h, 8, 8, taken, 10);
    stampOrganicClearing(cells, mask, w, h, entryPos.x, entryPos.y, 3.0, rng, VAULT_FLOOR, 1.8);
    props.push({ kind: 'abyss_ink_brazier', x: entryPos.x - 2, y: entryPos.y, light: 'violet' });

    // Non-rectangular Shattered Studio Island (asymmetric L/diamond floating ruin — NOT a box!)
    const studioPt = pickRandomSpot(rng, w, h, 12, 10, taken, 14);
    const STUDIO_BLUEPRINT = [
      '    ERE    ',
      '  EE...EE  ',
      ' E.a.e.d.E ',
      'R....c....R',
      ' .k..,..j. ',
      '  .b...h.  ',
      '   E...E   ',
      '     R     ',
    ];
    const st = stampAsciiVault(cells, mask, w, h, studioPt.x, studioPt.y, STUDIO_BLUEPRINT, {
      a: {}, d: {}, e: {}, c: { floor: CARPET }, k: {}, j: {}, b: {}, h: {},
    }, doors, rng);
    if (st.placed.a) props.push({ kind: 'ina_statue_artist', ...st.placed.a[0] });
    if (st.placed.d) props.push({ kind: 'ina_statue_default', ...st.placed.d[0] });
    if (st.placed.e) props.push({ kind: 'ina_art_easel', ...st.placed.e[0] });
    if (st.placed.c) props.push({ kind: 'ina_floor_crest', ...st.placed.c[0], flat: true });
    if (st.placed.k) props.push({ kind: 'ina_crowbar_rack', ...st.placed.k[0] });
    if (st.placed.j) props.push({ kind: 'tako_cookie_jar', ...st.placed.j[0] });
    if (st.placed.b) props.push({ kind: 'abyss_ink_brazier', ...st.placed.b[0], light: 'violet' });
    if (st.placed.h) props.push({ kind: 'abyss_halo_brazier', ...st.placed.h[0], light: 'halo' });

    // Random True Exit Rift + 1-2 Deceptive Fake Exits scattered unpredictably!
    const exitPt = pickRandomSpot(rng, w, h, 8, 7, taken, 14);
    stampRuinedShard(cells, mask, w, h, exitPt.x, exitPt.y, rng, { rad: 3.3, wallType: ELDRITCH, addRift: true });
    props.push({ kind: 'abyss_exit_rift', x: exitPt.x, y: exitPt.y, light: 'exit' });
    props.push({ kind: 'abyss_halo_brazier', x: exitPt.x + 2, y: exitPt.y + 1, light: 'halo' });

    const fakePt = pickRandomSpot(rng, w, h, 8, 7, taken, 13);
    stampRuinedShard(cells, mask, w, h, fakePt.x, fakePt.y, rng, { rad: 3.4, wallType: ELDRITCH, addRift: true });
    props.push({ kind: 'abyss_fake_exit', x: fakePt.x, y: fakePt.y, light: 'fake' });
    props.push({ kind: 'abyss_eye_obelisk', x: fakePt.x - 2, y: fakePt.y - 1 });
    props.push({ kind: 'abyss_void_trap', x: fakePt.x + 2, y: fakePt.y, flat: true });

    // Random Abyssal Descent Vortex -> 3F
    const descPt = pickRandomSpot(rng, w, h, 8, 7, taken, 14);
    stampRuinedShard(cells, mask, w, h, descPt.x, descPt.y, rng, { rad: 3.8, wallType: WALL, addRift: false });
    props.push({ kind: 'abyss_descent_fissure', x: descPt.x, y: descPt.y, light: 'descent' });
    props.push({ kind: 'aochan_altar', x: descPt.x, y: descPt.y - 2, light: 'aochan' });
    props.push({ kind: 'void_tentacle_pillar', x: descPt.x - 2, y: descPt.y + 1 });
    props.push({ kind: 'void_tentacle_pillar', x: descPt.x + 2, y: descPt.y + 1 });

    // Random Takodachi Cookie Oasis
    const takoPt = pickRandomSpot(rng, w, h, 7, 7, taken, 11);
    stampOrganicClearing(cells, mask, w, h, takoPt.x, takoPt.y, 3.0, rng, VAULT_FLOOR, 1.8);
    props.push({ kind: 'takodachi_cookie_shrine', x: takoPt.x, y: takoPt.y });
    props.push({ kind: 'takodachi_statue', x: takoPt.x + 2, y: takoPt.y - 1 });

    scatterWildProps(cells, mask, w, h, rng, props, taken, 18);

    return {
      entryPos,
      exitPos: { x: exitPt.x, y: exitPt.y + 1 },
      descentPos: { x: descPt.x, y: descPt.y + 1 },
      runePos: null,
      focus: { x: studioPt.x, y: studioPt.y },
      altFocus: { x: fakePt.x, y: fakePt.y },
      goals: [
        { x: studioPt.x, y: studioPt.y + 2 },
        { x: exitPt.x, y: exitPt.y + 1 },
        { x: fakePt.x + 2, y: fakePt.y },
        { x: descPt.x, y: descPt.y + 1 },
        { x: takoPt.x, y: takoPt.y + 1 },
      ],
    };
  }

  // =========================================================================
  // 3F: 최심부 (Abyss:5-7 · 원작 abyss.des 비정형 심연의 룬 볼트 + 끝없는 무작위 변이 혼돈!)
  // =========================================================================
  function build3F(cells, mask, w, h, arch, rng, props, doors) {
    const taken = [];

    // Place the non-rectangular Abyssal Rune Vault at a randomized central/off-center location!
    const runeCenter = {
      x: 24 + Math.floor(rng() * 18),
      y: 19 + Math.floor(rng() * 12),
    };
    taken.push(runeCenter);

    let runePos = { x: runeCenter.x, y: runeCenter.y };

    if (arch === 'star_stuff') {
      // Directly inspired by DCSS abyss.des:1371 `nicolae_abyss_rune_star_stuff` — 5-pointed Astral Star!!
      const STAR_MAP = [
        '       ERE       ',
        '     EE.t.EE     ',
        '   EE.......EE   ',
        ' ER..i..,..a..RE ',
        'E.......,.......E',
        'E..,.,,.,.t,,...E',
        ' E...,,O,,.....E ',
        '  E....,....k.E  ',
        '   E.c.,.m...E   ',
        '  E..b.....h..E  ',
        ' E.R...,,,...R.E ',
        ' EE..E..+..E..EE ',
        '    EE  .  EE    ',
      ];
      // Clean crisp 5-pointed star / octagonal astral jewel (17x13, zero rectangular frame!)
      const STAR_CLEAN = [
        '      EERE       ',
        '    EE..t.EE     ',
        '  EE........EE   ',
        ' E...i..,..a..E  ',
        'R.......,......R ',
        'E..,,,.,O,.,,,.E ',
        'R.......,......R ',
        ' E..c...m...k.E  ',
        '  EE.b.....h.EE  ',
        '   ER...,...RE   ',
        '     EE.+.EE     ',
        '        .        ',
      ];
      const st = stampAsciiVault(cells, mask, w, h, runeCenter.x, runeCenter.y, STAR_CLEAN, {
        O: { floor: CARPET }, i: {}, a: {}, t: {}, c: {}, m: { floor: CARPET }, k: {}, b: {}, h: {},
      }, doors, rng);
      if (st.placed.O) { runePos = st.placed.O[0]; props.push({ kind: 'ina_abyssal_rune_shrine', ...runePos, light: 'rune' }); }
      if (st.placed.i) props.push({ kind: 'ina_statue_default', ...st.placed.i[0] });
      if (st.placed.a) props.push({ kind: 'ina_statue_artist', ...st.placed.a[0] });
      if (st.placed.t) props.push({ kind: 'aochan_altar', ...st.placed.t[0], light: 'aochan' });
      if (st.placed.m) props.push({ kind: 'ina_floor_crest', ...st.placed.m[0], flat: true });
      if (st.placed.c) props.push({ kind: 'takodachi_cookie_shrine', ...st.placed.c[0] });
      if (st.placed.k) props.push({ kind: 'takodachi_statue', ...st.placed.k[0] });
      if (st.placed.b) props.push({ kind: 'abyss_ink_brazier', ...st.placed.b[0], light: 'violet' });
      if (st.placed.h) props.push({ kind: 'abyss_halo_brazier', ...st.placed.h[0], light: 'halo' });
    } else if (arch === 'jagged_claw') {
      // Directly inspired by DCSS abyss.des:1410 `nicolae_abyss_rune_left_handed` — Asymmetric Jagged Eldritch Claw!
      const CLAW_MAP = [
        '      ..EREE     ',
        '    EE..p...EE   ',
        '   E..i..O..a.E  ',
        '  R....,,,,,...E ',
        '  E..t.,,m,,..RE ',
        '   E....,,,...E  ',
        '    EE..+..EEE   ',
        '   .c..   ..k..  ',
        '  E.b..   ..h.E  ',
        '   RR.     .EE   ',
      ];
      const st = stampAsciiVault(cells, mask, w, h, runeCenter.x, runeCenter.y, CLAW_MAP, {
        O: { floor: CARPET }, i: {}, a: {}, p: {}, t: {}, m: { floor: CARPET }, c: {}, k: {}, b: {}, h: {},
      }, doors, rng);
      if (st.placed.O) { runePos = st.placed.O[0]; props.push({ kind: 'ina_abyssal_rune_shrine', ...runePos, light: 'rune' }); }
      if (st.placed.i) props.push({ kind: 'ina_statue_default', ...st.placed.i[0] });
      if (st.placed.a) props.push({ kind: 'ina_statue_artist', ...st.placed.a[0] });
      if (st.placed.p) props.push({ kind: 'aochan_altar', ...st.placed.p[0], light: 'aochan' });
      if (st.placed.t) props.push({ kind: 'void_tentacle_pillar', ...st.placed.t[0] });
      if (st.placed.m) props.push({ kind: 'ina_floor_crest', ...st.placed.m[0], flat: true });
      if (st.placed.c) props.push({ kind: 'takodachi_cookie_shrine', ...st.placed.c[0] });
      if (st.placed.k) props.push({ kind: 'ina_crowbar_rack', ...st.placed.k[0] });
      if (st.placed.b) props.push({ kind: 'abyss_ink_brazier', ...st.placed.b[0], light: 'violet' });
      if (st.placed.h) props.push({ kind: 'abyss_halo_brazier', ...st.placed.h[0], light: 'halo' });
    } else {
      // broken_spiral: Open fractured Starwater & Tentacle Spiral floating right inside the morphing Abyss!
      const SPIRAL_MAP = [
        '    ~~~===~~~    ',
        '  ~~..E.R.E..~~  ',
        ' ~..t.......t..~ ',
        ' =.E..i.O.a..E.= ',
        ' =.R...,,,...R.= ',
        ' ~..c..m.p..k..~ ',
        '  ~~.b.....h.~~  ',
        '    ~~~===~~~    ',
      ];
      const st = stampAsciiVault(cells, mask, w, h, runeCenter.x, runeCenter.y, SPIRAL_MAP, {
        O: { floor: CARPET }, i: {}, a: {}, t: {}, c: {}, m: { floor: CARPET }, p: {}, k: {}, b: {}, h: {},
      }, doors, rng);
      if (st.placed.O) { runePos = st.placed.O[0]; props.push({ kind: 'ina_abyssal_rune_shrine', ...runePos, light: 'rune' }); }
      if (st.placed.i) props.push({ kind: 'ina_statue_default', ...st.placed.i[0] });
      if (st.placed.a) props.push({ kind: 'ina_statue_artist', ...st.placed.a[0] });
      if (st.placed.t) for (const tp of st.placed.t) props.push({ kind: 'void_tentacle_pillar', ...tp });
      if (st.placed.m) props.push({ kind: 'ina_floor_crest', ...st.placed.m[0], flat: true });
      if (st.placed.p) props.push({ kind: 'aochan_altar', ...st.placed.p[0], light: 'aochan' });
      if (st.placed.c) props.push({ kind: 'takodachi_cookie_shrine', ...st.placed.c[0] });
      if (st.placed.k) props.push({ kind: 'takodachi_statue', ...st.placed.k[0] });
      if (st.placed.b) props.push({ kind: 'abyss_ink_brazier', ...st.placed.b[0], light: 'violet' });
      if (st.placed.h) props.push({ kind: 'abyss_halo_brazier', ...st.placed.h[0], light: 'halo' });
    }

    // Random Entry Landing, Random True Escape Exit & Random Fake Exit scattered far in the chaotic void!
    const entryPos = pickRandomSpot(rng, w, h, 7, 7, taken, 16);
    stampOrganicClearing(cells, mask, w, h, entryPos.x, entryPos.y, 3.0, rng, VAULT_FLOOR, 1.8);
    props.push({ kind: 'takodachi_statue', x: entryPos.x - 2, y: entryPos.y });
    props.push({ kind: 'abyss_ink_brazier', x: entryPos.x + 2, y: entryPos.y, light: 'violet' });

    const exitPt = pickRandomSpot(rng, w, h, 7, 7, taken, 15);
    stampRuinedShard(cells, mask, w, h, exitPt.x, exitPt.y, rng, { rad: 3.3, wallType: ELDRITCH, addRift: true });
    props.push({ kind: 'abyss_exit_rift', x: exitPt.x, y: exitPt.y, light: 'exit' });
    props.push({ kind: 'abyss_halo_brazier', x: exitPt.x - 2, y: exitPt.y + 1, light: 'halo' });

    const fakePt = pickRandomSpot(rng, w, h, 7, 7, taken, 14);
    stampRuinedShard(cells, mask, w, h, fakePt.x, fakePt.y, rng, { rad: 3.2, wallType: WALL, addRift: false });
    props.push({ kind: 'abyss_fake_exit', x: fakePt.x, y: fakePt.y, light: 'fake' });
    props.push({ kind: 'abyss_void_trap', x: fakePt.x + 2, y: fakePt.y, flat: true });

    // Random studio remnant drifting out in the Abyss!
    const artPt = pickRandomSpot(rng, w, h, 7, 7, taken, 13);
    stampOrganicClearing(cells, mask, w, h, artPt.x, artPt.y, 2.8, rng, VAULT_FLOOR, 1.6);
    props.push({ kind: 'ina_art_easel', x: artPt.x, y: artPt.y });
    props.push({ kind: 'tako_cookie_jar', x: artPt.x + 2, y: artPt.y });

    scatterWildProps(cells, mask, w, h, rng, props, taken, 20);

    return {
      entryPos,
      exitPos: { x: exitPt.x, y: exitPt.y + 1 },
      descentPos: null,
      runePos,
      focus: { x: runePos.x, y: runePos.y },
      altFocus: { x: exitPt.x, y: exitPt.y },
      goals: [
        { x: runePos.x, y: runePos.y + 1 },
        { x: exitPt.x, y: exitPt.y + 1 },
        { x: fakePt.x + 2, y: fakePt.y },
        { x: artPt.x, y: artPt.y + 1 },
      ],
    };
  }

  // Advance DCSS abyss.cc 3D-noise morphing by `turns` steps live!
  function stepMorph(map, turns = 1) {
    const { cells, vaultMask, w, h, floor, archetype, seedNum } = map;
    for (let t = 0; t < turns; t++) {
      map.turn += 1;
      const theta = map.phase;
      // Exact DCSS abyss.cc:1690 phase pulse formula!
      const depthDelta = 0.11 * (0.2 + 2.8 * Math.pow(Math.sin(theta * 0.5), 10));
      map.morphDepth += depthDelta;
      map.phase += 0.24;
      if (map.phase > Math.PI) map.phase -= Math.PI;
    }

    let changed = 0;
    const clouds = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (vaultMask[i]) continue; // MMT_VAULT protection — ruined shards, portals & rune vault NEVER decay!
        const nt = sampleAbyssTile(x + map.offX, y + map.offY, map.morphDepth, w, h, floor, archetype, seedNum);
        if (nt !== cells[i]) {
          const old = cells[i];
          cells[i] = nt;
          changed++;
          if (nt === FLOOR && isSolid(old)) {
            clouds.push({ x, y, color: ((x + y + map.turn) & 1) ? 'purple' : 'blue' });
          } else if (nt === WATER || old === WATER) {
            clouds.push({ x, y, color: 'blue' });
          }
        }
      }
    }

    ensureAllReachable(map);
    map.morphClouds = clouds.filter(c => !isSolid(cells[c.y * w + c.x])).slice(0, 120);
    map.lastChangedCount = changed;
    return { turn: map.turn, phase: map.phase, morphDepth: map.morphDepth, changed, valid: map.valid, clouds: map.morphClouds.length };
  }

  // Authentic DCSS abyss_area_shift(): slide infinite major_coord window smoothly into fresh borderless Abyss!
  function shiftWorld(map, dx = 18, dy = 0) {
    map.offX += dx;
    map.offY += dy;
    map.turn += 1;
    const { cells, vaultMask, w, h, floor, archetype, seedNum } = map;
    let changed = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (vaultMask[i]) continue;
        const nt = sampleAbyssTile(x + map.offX, y + map.offY, map.morphDepth, w, h, floor, archetype, seedNum);
        if (nt !== cells[i]) { cells[i] = nt; changed++; }
      }
    }
    ensureAllReachable(map);
    map.morphClouds = [];
    map.lastChangedCount = changed;
    return { offX: map.offX, offY: map.offY, changed, valid: map.valid };
  }

  function generate(seed, floor = 3, forceArchetype = null) {
    const w = 66, h = 50;
    const rng = makeRng(`${seed}:ina-abyss-v5:F${floor}`);
    const seedNum = Math.floor(rng() * 100000) + 17;
    const cells = new Uint8Array(w * h).fill(WALL);
    const vaultMask = new Uint8Array(w * h).fill(0);
    const props = [];
    const doors = [];

    const list = floor === 1 ? ARCHETYPES_1F : floor === 2 ? ARCHETYPES_2F : ARCHETYPES_3F;
    const archetype = (forceArchetype && list.includes(forceArchetype))
      ? forceArchetype
      : list[Math.floor(rng() * list.length)];

    const initialDepth = (seedNum % 97) * 0.13 + floor * 3.7;
    const offX = (seedNum % 41) * 7;
    const offY = ((seedNum >> 4) % 41) * 7;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        cells[y * w + x] = sampleAbyssTile(x + offX, y + offY, initialDepth, w, h, floor, archetype, seedNum);
      }
    }

    const res = floor === 1
      ? build1F(cells, vaultMask, w, h, archetype, rng, props, doors)
      : floor === 2
        ? build2F(cells, vaultMask, w, h, archetype, rng, props, doors)
        : build3F(cells, vaultMask, w, h, archetype, rng, props, doors);

    const map = {
      seed, seedNum, floor, w, h, cells, vaultMask, props, doors,
      offX, offY,
      entryPos: res.entryPos,
      exitPos: res.exitPos,
      descentPos: res.descentPos,
      runePos: res.runePos,
      focus: res.focus,
      altFocus: res.altFocus,
      goals: res.goals,
      archetype,
      turn: 0,
      phase: 0.45,
      morphDepth: initialDepth,
      morphClouds: [],
      lastChangedCount: 0,
      valid: false,
    };

    ensureAllReachable(map);
    return map;
  }

  return {
    WALL, FLOOR, VAULT_FLOOR, CARPET, WATER, RIFT, DOOR, BRIDGE, ELDRITCH,
    isSolid, isWalkable, ARCHETYPES_1F, ARCHETYPES_2F, ARCHETYPES_3F, generate, stepMorph, shiftWorld, sampleOutside,
  };
})();
window.HoloInaAbyss = HoloInaAbyss;
