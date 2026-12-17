// Submerged Shrine (수몰 신사 1-3F · Sakura Miko · DCSS 0.34.1 Swamp equivalent)
// Authentic port of upstream DCSS 0.34.1 dgn-swamp.cc + layout_cc.des + swamp.des:
//   - 80x70 integer heightmap initialized to -19
//   - _swamp_slushy_patches(swamp_depth * 3): 4x4 grid inside margin=15, fuzz=9,
//     center radial weighting depth_offset = ((1600 - dist2) * 10) / 1600
//   - dgn_smooth_heights(1, 1) center-outward weighted smoothing
//   - _swamp_feature_for_height():
//       height > (8 - depth*2) -> SHALLOW_WATER (central flooded marsh basins, deeper floors flood more!)
//       height > -8            -> MUD (mossy damp wetland glades & winding paths)
//       height > -10           -> SHALLOW_WATER (bog rim)
//       height <= -10          -> TREE (dense murky weeping sakura forest = DNGN_MANGROVE!)
//   - Exact zonify.grid_fill_water_zones(1, "tree"): seals disconnected closets back into forest
//   - Natural deep-water pond cores inside broad shallow marsh lakes
//   - 1-2F sunken moss-vined shrine ruin alcoves (swamp_ruins) & 3F Submerged Main Shrine Sanctuary (Swamp:$)
//   - Clean, breathable prop density (~28-36 props per floor) with wide open sightlines!
const MikoSwamp = (() => {
  const W = 80, H = 70;
  const TREE = 0;         // Impassable murky weeping sakura forest (DNGN_MANGROVE)
  const DEEP = 1;         // Impassable dark murky shrine pond (DNGN_DEEP_WATER)
  const SHALLOW = 2;      // Walkable murky olive-jade marsh water (DNGN_SHALLOW_WATER)
  const MUD = 3;          // Walkable damp mossy swamp earth (DNGN_FLOOR)
  const STONE = 4;        // Walkable cracked mossy temple paving flagstones
  const BRIDGE = 5;       // Walkable damp mossy dark-cedar wooden shrine footbridge
  const SHRINE_WALL = 6;  // Impassable moss-vined weathered shrine masonry wall (wall_brick_vines)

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
    return next;
  }

  function inBounds(x, y) {
    return x >= 0 && y >= 0 && x < W && y < H;
  }

  function inMargin(x, y, margin) {
    return x >= margin && y >= margin && x < W - margin && y < H - margin;
  }

  function isWalkable(cell) {
    return cell === SHALLOW || cell === MUD || cell === STONE || cell === BRIDGE;
  }

  function isDryFloor(cell) {
    return cell === MUD || cell === STONE || cell === BRIDGE;
  }

  // ---- Upstream DCSS 0.34.1 dgn-height.cc & dgn-swamp.cc routines ----

  function dgnRandomPointFrom(rng, cx, cy, radius, margin) {
    for (let attempts = 0; attempts < 70; attempts++) {
      const angle = (rng.random2(360) * Math.PI) / 180;
      const rx = cx + Math.trunc(radius * Math.cos(angle));
      const ry = cy + Math.trunc(radius * Math.sin(angle));
      if (inMargin(rx, ry, margin)) return { x: rx, y: ry };
    }
    return { x: Math.max(margin, Math.min(W - 1 - margin, cx)), y: Math.max(margin, Math.min(H - 1 - margin, cy)) };
  }

  function dgnIslandCentredAt(hm, rng, cx, cy, nPoints, radius, incLo, incHi, borderMargin) {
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

  // Exact DCSS 0.34.1 dgn-swamp.cc:9-33 _swamp_slushy_patches()
  // (Adapted margin 15 -> 10 to use the full 80x70 visual canvas while preserving DCSS's dense outer forest border & radial weighting!)
  function swampSlushyPatches(hm, rng, depthMultiplier) {
    const margin = 10;
    const yInterval = 4;
    const xInterval = 4;
    const fuzz = 9;
    const grdcX = W >> 1; // 40
    const grdcY = H >> 1; // 35

    for (let y = margin; y < H - margin - 1; y += yInterval) {
      for (let x = margin; x < W - margin - 1; x += xInterval) {
        const c = dgnRandomPointFrom(rng, x, y, fuzz, margin);
        const dx = grdcX - c.x;
        const dy = grdcY - c.y;
        const depth = 1900 - (dx * dx + dy * dy);
        const depthOffset = Math.trunc((depth * 10) / 1900);
        const nPoints = rng.range(6, 25 - Math.trunc(depthMultiplier / 2));
        const radius = rng.range(2, 6);
        dgnIslandCentredAt(hm, rng, c.x, c.y, nPoints, radius, 8 + depthOffset, 17 + depthOffset, margin);
      }
    }
  }

  // Exact DCSS 0.34.1 dgn-swamp.cc:35-41 _swamp_feature_for_height()
  function swampFeatureForHeight(h, depth) {
    if (h > 8 - depth * 2) return SHALLOW;
    if (h > -8) return MUD;
    if (h > -10) return SHALLOW;
    return TREE;
  }

  function applySwampFeatures(hm, cells, depth, margin = 6) {
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const idx = y * W + x;
        if (x < margin || y < margin || x >= W - margin || y >= H - margin) {
          cells[idx] = TREE;
        } else {
          cells[idx] = swampFeatureForHeight(hm[idx], depth);
        }
      }
    }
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

  // Exact DCSS layout_cc.des:97 zonify.grid_fill_water_zones(1, "tree")
  // Keeps only the single largest connected walkable wetland & seals all isolated pockets with TREE!
  function zonifyFillSwamp(cells, vaultMask = null) {
    const { comps, compId } = findWalkableComponents(cells);
    if (!comps.length) return [];
    comps.sort((a, b) => b.tiles.length - a.tiles.length);
    const mainCid = comps[0].id;
    for (let i = 1; i < comps.length; i++) {
      for (const idx of comps[i].tiles) {
        if (vaultMask && vaultMask[idx]) continue;
        cells[idx] = TREE;
      }
    }
    // Second pass (dungeon.cc:4777): seal any DEEP pond tiles not adjacent to the main walkable swamp
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const idx = y * W + x;
        if (cells[idx] !== DEEP || (vaultMask && vaultMask[idx])) continue;
        let touchesMain = false;
        for (let dy = -2; dy <= 2 && !touchesMain; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const nx = x + dx, ny = y + dy;
            if (!inBounds(nx, ny)) continue;
            if (compId[ny * W + nx] === mainCid) { touchesMain = true; break; }
          }
        }
        if (!touchesMain) cells[idx] = TREE;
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
        if (!isWalkable(cells[ni])) continue;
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

  function carveMarshPath(cells, vaultMask, rng, ax, ay, bx, by, floorType = null) {
    let x = ax, y = ay;
    while (x !== bx || y !== by) {
      for (let dy = 0; dy <= 1; dy++) {
        for (let dx = 0; dx <= 1; dx++) {
          const tx = x + dx, ty = y + dy;
          if (tx < 4 || ty < 4 || tx >= W - 4 || ty >= H - 4) continue;
          const k = ty * W + tx;
          if (vaultMask && vaultMask[k] && cells[k] === SHRINE_WALL) continue;
          if (!isWalkable(cells[k])) {
            // Exact DCSS dungeon.cc:6599 spotty swamp connector (1/3 shallow, 2/3 mud)
            cells[k] = floorType !== null ? floorType : (rng.random2(3) === 0 ? SHALLOW : MUD);
          }
        }
      }
      if (x !== bx && (y === by || rng() < 0.55)) x += Math.sign(bx - x);
      else if (y !== by) y += Math.sign(by - y);
    }
  }

  function generate(seed, level = 1) {
    const rng = makeRng(`${seed}:miko-swamp-dcss0341:${level}`);
    let hm = null;
    let cells = null;
    let mainTiles = [];

    // 1. Exact DCSS 0.34.1 dgn_build_swamp_level() heightmap + zonify (retry if tiny freak map)
    for (let attempt = 0; attempt < 6; attempt++) {
      hm = new Int32Array(W * H).fill(-19);
      cells = new Uint8Array(W * H);
      const swampDepth = level - 1; // 1F:0, 2F:1, 3F:2
      swampSlushyPatches(hm, rng, swampDepth * 3);
      dgnSmoothHeights(hm, 1, 1);
      applySwampFeatures(hm, cells, level, 6);

      // Carve natural murky DEEP water pond basins inside broad shallow lakes (8-surrounded by water)
      const deepThresh = level === 1 ? 26 : level === 2 ? 22 : 18;
      const toDeep = [];
      for (let y = 9; y < H - 9; y++) {
        for (let x = 9; x < W - 9; x++) {
          const idx = y * W + x;
          if (cells[idx] !== SHALLOW || hm[idx] < deepThresh) continue;
          let allWater = true;
          for (let dy = -1; dy <= 1 && allWater; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              const nc = cells[(y + dy) * W + (x + dx)];
              if (nc !== SHALLOW && nc !== DEEP) { allWater = false; break; }
            }
          }
          if (allWater) toDeep.push(idx);
        }
      }
      for (const idx of toDeep) cells[idx] = DEEP;

      mainTiles = zonifyFillSwamp(cells);
      if (mainTiles.length >= 1350) break;
    }

    const vaultMask = new Uint8Array(W * H);
    const ruins = [];
    let sanctuary = null;
    let runePos = null;
    const toriiSpots = [];

    // 2. Sculpt Floor-Specific Flooded Shrine Vaults (authentic DCSS 0.34.1 swamp.des!)
    if (level === 3) {
      // Authentic DCSS 0.34.1 Swamp:$ ending vault pool (swamp.des:3178-3524):
      //   1) 'johnstein'  (40%, float)  — swamp_basic_johnstein: thick sakura+stone compound with 3 inner shrine chambers (1 random rune, 2 relics)
      //   2) 'castle'     (30%, float)  — grunt_swamp_rune_castle: 4-corner-tower mossy shrine fortress (1 collapsed flooded corner, 3 towers -> 1 random rune)
      //   3) 'old_school' (30%, corner) — swamp + swamp_old_school: corner-anchored deep marsh lagoon + bridges leading to narrow-mouthed curved inner sanctum
      const roll = rng();
      const archetype = roll < 0.40 ? 'johnstein' : roll < 0.70 ? 'castle' : 'old_school';
      const hmirror = rng() < 0.5;

      let rawBp, vw, vh, anchorMode, vaultLabel;
      let chambers = []; // candidate rooms [{x, y, role}]
      let localEntries = [];
      let localTorii = [];
      let localFixedProps = []; // extra symmetrical props inside vault (e.g., courtyard lanterns, rubble)
      let vaultCenterLocal = null;

      if (archetype === 'johnstein') {
        vaultLabel = '삼원 수몰 별채 둥지 (swamp_basic_johnstein 식 · 3별채 중 1곳 룬)';
        rawBp = [
          '     ttttttttttttttttt     ',
          '    ttt#############ttt    ',
          '   ttt##W..WWWWW..W##ttt   ',
          '  tttt##W..W...W..W##tttt  ',
          ' tt####W.##.....##.W####tt ',
          ' tt#W....#.......#....W#tt ',
          '  t#W.W..#.......#..W.W#t  ',
          ' tt#W..W.#.......#.W..W#tt ',
          ' tt#..W..###...###..W..#tt ',
          ' tt#W..##W..W.W..W##..W#tt ',
          '  t#W..##W..tWt..W##..W#t  ',
          ' tt#W..###..WWW..###..W#tt ',
          ' t###.###W.......W###.###t ',
          ' t#.....#W..W.W..W#.....#t ',
          ' t#.....W.........W.....#t ',
          ' t#.....W.........W.....#t ',
          ' t#.....#WW.....WW#.....#t ',
          ' tt#######WW...WW#######tt ',
          ' ttt#####ttt...ttt#####ttt ',
          '   ttttttttt...ttttttttt   ',
          '    tt  tt  W.W  tt  tt    ',
        ];
        vw = 27; vh = 21;
        anchorMode = 'float';
        vaultCenterLocal = { x: 13, y: 11 };
        chambers = [
          { x: 13, y: 6, name: '북별채' },
          { x: 4, y: 14, name: '서남별채' },
          { x: 22, y: 14, name: '동남별채' },
        ];
        localEntries = [{ x: 13, y: vh }];
        localTorii = [{ x: 12, y: 19, spanW: 3 }];
        localFixedProps = [
          { x: 11, y: 13, kind: 'stone_lantern', spanW: 1 },
          { x: 15, y: 13, kind: 'stone_lantern', spanW: 1 },
          { x: 13, y: 14, kind: 'miko_statue', spanW: 1 },
        ];
      } else if (archetype === 'castle') {
        vaultLabel = '수몰 사각 신사 성채 (grunt_swamp_rune_castle 식 · 3탑 중 1곳 룬)';
        rawBp = [
          ' #####WWW.....WWW##### ',
          '##...###W#===#W###...##',
          '#.....#..W...W..#.....#',
          '#.....#.........#.....#',
          '#.....#....#....#.....#',
          '##...##....#....##...##',
          'W##..##...###...##..##W',
          'W#.......W.#.W.......#W',
          'W#..W......#......W..#W',
          'W#...W.....#.....W...#W',
          'W#...W....###....W...#W',
          '==....###W###W###....==',
          'W#...W....###....W...#W',
          'W#...W.....#.....W...#W',
          'W#..W......#......W..#W',
          'W#.......W.#.W.......#W',
          'W##..##...###...##W###W',
          '##...##....#....W..W.W#',
          '#.....#....#....WW.W..W',
          '#.....#.........W.WW..W',
          '#.....#..W...W..W..W.W#',
          '##...###W#...#W##W.W.##',
          ' #####WWW.....WWW#W#W# ',
        ];
        vw = 23; vh = 23;
        anchorMode = 'float';
        vaultCenterLocal = { x: 11, y: 11 };
        chambers = [
          { x: 3, y: 3, name: '서북탑' },
          { x: 19, y: 3, name: '동북탑' },
          { x: 3, y: 19, name: '서남탑' },
        ];
        localEntries = [
          { x: 11, y: vh },
          { x: 11, y: -1 },
          { x: -1, y: 11 },
          { x: vw, y: 11 },
          { x: 19, y: vh },
        ];
        localTorii = [{ x: 10, y: 22, spanW: 3 }];
        localFixedProps = [
          { x: 9, y: 19, kind: 'stone_lantern', spanW: 1 },
          { x: 11, y: 19, kind: 'miko_statue', spanW: 1 },
          { x: 13, y: 19, kind: 'stone_lantern', spanW: 1 },
          { x: 18, y: 19, kind: 'broken_lantern', spanW: 1 },
        ];
      } else {
        vaultLabel = '구석 수몰 호수·벚나무 둥지 (swamp_old_school 식 · 깊은 연못 너머 성소)';
        rawBp = [
          '  ,,W  tt   tt    tttttttt ',
          '  ,,, tttttttttttttttttttt ',
          '  ,,Wttt#################t ',
          '  W,,tt###wwWWWWWWWww###tt ',
          '  ,,,==WWWWW..WWW..WWww#tt ',
          '  W,,##wwW..wwWWWww..Ww##t ',
          '  ,,W#wwW.wwwWWWWWwww.Ww#t ',
          ' ,,W,#wW..wW=====Ww..Ww#tt ',
          ' ,,,==W...W.......W..Ww#tt ',
          '  W,,#wW..wW.....Ww..Ww#tt ',
          '  ,,W#wwW.wW.....Ww.Www#tt ',
          '   W,##wwWW##...##WWww##tt ',
          '   ,tt###wW#.....#Ww###ttt ',
          '   ttt##WW#.......#WW##ttt ',
          '   tttt##W#.......#W##tttt ',
          '   tttt###.........###tttt ',
          '    ttt###.........###tttt ',
          '     ttt###.......###ttttt ',
          '      ttt###########tttttt ',
          '       ttttttttttttttttttt ',
          '        tttttttttttttttttt ',
        ];
        vw = 27; vh = 21;
        anchorMode = 'corner';
        vaultCenterLocal = { x: 14, y: 12 };
        chambers = [
          { x: 14, y: 15, name: '호수 안쪽 성소' },
        ];
        localEntries = [
          { x: 2, y: 8 },
          { x: 2, y: 4 },
        ];
        localTorii = [{ x: 13, y: 8, spanW: 3 }];
        localFixedProps = [
          { x: 11, y: 15, kind: 'miko_statue', spanW: 1 },
          { x: 17, y: 15, kind: '35p_statue', spanW: 1 },
          { x: 12, y: 13, kind: 'stone_lantern', spanW: 1 },
          { x: 16, y: 13, kind: 'stone_lantern', spanW: 1 },
        ];
      }

      // Apply horizontal mirror cleanly for per-seed variety!
      const bp = hmirror ? rawBp.map(row => row.split('').reverse().join('')) : rawBp;
      const mapX = (lx, span = 1) => (hmirror ? (vw - span - lx) : lx);

      let ox, oy;
      if (anchorMode === 'corner') {
        // Authentic DCSS ORIENT: southeast / southwest corner placement snug against dense sakura border!
        ox = hmirror ? 6 : (W - vw - 6);
        oy = H - vh - 6;
      } else {
        // Authentic DCSS ORIENT: float in randomized quadrant with good marsh overlap
        const quad = rng.random2(4);
        const qx = (quad & 1) ? W - 22 : 22;
        const qy = (quad & 2) ? H - 20 : 20;
        let bestOx = 14, bestOy = 14, bestSc = -1e9;
        for (let ty = 8; ty <= H - vh - 8; ty += 2) {
          for (let tx = 8; tx <= W - vw - 8; tx += 2) {
            let openCnt = 0;
            for (let r = 0; r < vh; r += 3) {
              for (let c = 0; c < vw; c += 3) {
                if (isWalkable(cells[(ty + r) * W + (tx + c)])) openCnt++;
              }
            }
            const tcx = tx + (vw >> 1), tcy = ty + (vh >> 1);
            const qDist = Math.hypot(tcx - qx, tcy - qy);
            const sc = openCnt * 1.8 - qDist * 1.15 + rng() * 10;
            if (sc > bestSc) { bestSc = sc; bestOx = tx; bestOy = ty; }
          }
        }
        ox = bestOx; oy = bestOy;
      }

      // Soft marsh rim outside float vaults so approaches blend naturally into surrounding trees/water
      if (anchorMode === 'float') {
        for (let r = -1; r <= vh; r++) {
          for (let c = -1; c <= vw; c++) {
            const tx = ox + c, ty = oy + r;
            if (!inMargin(tx, ty, 5)) continue;
            if (r < 0 || r >= vh || c < 0 || c >= vw) {
              const k = ty * W + tx;
              if (cells[k] === TREE && rng() < 0.35) cells[k] = SHALLOW;
            }
          }
        }
      }

      for (let r = 0; r < vh; r++) {
        for (let c = 0; c < vw; c++) {
          const ch = bp[r][c];
          if (ch === ' ') continue;
          const tx = ox + c, ty = oy + r;
          const k = ty * W + tx;
          vaultMask[k] = 1;
          if (ch === '#') cells[k] = SHRINE_WALL;
          else if (ch === 't') cells[k] = TREE;
          else if (ch === 'w') cells[k] = DEEP;
          else if (ch === 'W') cells[k] = SHALLOW;
          else if (ch === '=') cells[k] = BRIDGE;
          else if (ch === ',') cells[k] = MUD;
          else cells[k] = STONE;
        }
      }

      // Convert local coordinates to world coordinates
      const worldChambers = chambers.map(ch => ({
        x: ox + mapX(ch.x, 1),
        y: oy + ch.y,
        name: ch.name,
      }));
      const winIdx = rng.random2(worldChambers.length);
      runePos = { x: worldChambers[winIdx].x, y: worldChambers[winIdx].y };

      const entries = localEntries.map(ep => {
        const wx = ox + mapX(ep.x, 1);
        const wy = oy + ep.y;
        const clampedX = Math.max(5, Math.min(W - 6, wx));
        const clampedY = Math.max(5, Math.min(H - 6, wy));
        if (!isWalkable(cells[clampedY * W + clampedX])) {
          cells[clampedY * W + clampedX] = SHALLOW;
        }
        return { x: clampedX, y: clampedY };
      });

      const fixedProps = localFixedProps.map(fp => ({
        x: ox + mapX(fp.x, fp.spanW || 1),
        y: oy + fp.y,
        kind: fp.kind,
        spanW: fp.spanW || 1,
      }));

      for (const tg of localTorii) {
        toriiSpots.push({
          x: ox + mapX(tg.x, tg.spanW || 3),
          y: oy + tg.y,
          spanW: tg.spanW || 3,
          isSanctuaryGate: true,
        });
      }

      sanctuary = {
        archetype,
        label: vaultLabel,
        hmirror,
        ox, oy, w: vw, h: vh,
        cx: ox + mapX(vaultCenterLocal.x, 1),
        cy: oy + vaultCenterLocal.y,
        entries,
        chambers: worldChambers,
        winIdx,
        fixedProps,
      };
    } else {
      // 1F (2) & 2F (3) Half-Collapsed Mossy Sunken Shrine Ruin Pavilions (swamp_ruins equivalent!)
      const RUIN_BPS = [
        [
          '##...### ',
          '#.....W##',
          '#.......#',
          'W.......W',
          '#.......#',
          '##W...###',
        ],
        [
          ' ###...##',
          '##W.....#',
          '#.......#',
          'W.......W',
          '#.......#',
          '###...W##',
        ],
        [
          '###W..###',
          '#.......#',
          'W.......W',
          '#.......#',
          '#W.....W#',
          '##...####',
        ],
      ];
      const ruinTarget = level === 1 ? 2 : 3;
      const rw = 9, rh = 6;
      const cands = [];
      for (let oy = 9; oy <= H - rh - 9; oy += 2) {
        for (let ox = 9; ox <= W - rw - 9; ox += 2) {
          let sc = 0;
          for (let r = 0; r < rh; r++) {
            for (let c = 0; c < rw; c++) {
              const cell = cells[(oy + r) * W + (ox + c)];
              if (cell === MUD) sc += 3;
              else if (cell === SHALLOW) sc += 2;
              else if (cell === DEEP) sc -= 2;
              else sc -= 2;
            }
          }
          if (sc > 16) cands.push({ ox, oy, cx: ox + 4, cy: oy + 3, sc: sc + rng() * 12 });
        }
      }
      cands.sort((a, b) => b.sc - a.sc);
      for (let ri = 0; ri < ruinTarget && cands.length; ri++) {
        let pick = null;
        for (const c of cands) {
          if (ruins.every(rn => Math.hypot(c.cx - rn.cx, c.cy - rn.cy) >= 20)) {
            pick = c;
            break;
          }
        }
        if (!pick) break;
        const bp = RUIN_BPS[(ri + level + rng.random2(3)) % RUIN_BPS.length];
        for (let r = 0; r < rh; r++) {
          for (let c = 0; c < rw; c++) {
            const ch = bp[r][c];
            if (ch === ' ') continue;
            const k = (pick.oy + r) * W + (pick.ox + c);
            vaultMask[k] = 1;
            cells[k] = ch === '#' ? SHRINE_WALL : ch === 'W' ? SHALLOW : STONE;
          }
        }
        // Soft damp approach steps outside north/south openings
        for (const [bx, by] of [[pick.cx, pick.oy - 1], [pick.cx, pick.oy + rh], [pick.ox - 1, pick.cy], [pick.ox + rw, pick.cy]]) {
          if (inMargin(bx, by, 5) && !isWalkable(cells[by * W + bx])) cells[by * W + bx] = SHALLOW;
        }
        ruins.push({ cx: pick.cx, cy: pick.cy, x0: pick.ox, y0: pick.oy, w: rw, h: rh, idx: ri });
      }
    }

    // 3. Add 1-2 scenic weathered cedar shrine bridges spanning narrow deep ponds if present
    let bridgesBuilt = 0;
    for (let tries = 0; tries < 260 && bridgesBuilt < 2; tries++) {
      const horiz = rng() < 0.5;
      const sx = 10 + rng.random2(W - 20);
      const sy = 10 + rng.random2(H - 20);
      const sk = sy * W + sx;
      if (cells[sk] !== MUD || vaultMask[sk]) continue;
      const dx = horiz ? (rng() < 0.5 ? 1 : -1) : 0;
      const dy = horiz ? 0 : (rng() < 0.5 ? 1 : -1);
      let waterRun = 0, hasDeep = false, ex = sx, ey = sy, hitLand = false;
      for (let step = 1; step <= 8; step++) {
        const tx = sx + dx * step, ty = sy + dy * step;
        if (!inMargin(tx, ty, 7)) break;
        const tk = ty * W + tx;
        if (vaultMask[tk]) break;
        const c = cells[tk];
        if (c === DEEP || c === SHALLOW) {
          waterRun++;
          if (c === DEEP) hasDeep = true;
        } else if (c === MUD && waterRun >= 3 && hasDeep) {
          ex = tx; ey = ty; hitLand = true; break;
        } else {
          break;
        }
      }
      if (hitLand) {
        let x = sx + dx, y = sy + dy;
        while (x !== ex || y !== ey) {
          cells[y * W + x] = BRIDGE;
          vaultMask[y * W + x] = 1;
          x += dx; y += dy;
        }
        bridgesBuilt++;
      }
    }

    // 4. Connect sanctuary & all shrine ruins to the largest non-vault swamp component BEFORE zonify!
    // Uses 0-1 BFS routing strictly around impassable vault walls/trees/deep water so entries NEVER stall behind a wall!
    const { comps: rawComps, compId: rawCompId } = findWalkableComponents(cells);
    rawComps.sort((a, b) => b.tiles.length - a.tiles.length);
    const mainMarsh = rawComps[0];
    const mainMarshId = mainMarsh.id;

    const connectToMain = (pt, entryPt) => {
      if (rawCompId[pt.y * W + pt.x] === mainMarshId && rawCompId[entryPt.y * W + entryPt.x] === mainMarshId) return;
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
        if (rawCompId[cur] === mainMarshId && !vaultMask[cur]) {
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
          if (vaultMask[ni] && !walk) continue; // Never break vault walls, vault trees, or vault deep ponds!
          const stepCost = walk ? 0 : 1;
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
            cells[p] = rng.random2(3) === 0 ? SHALLOW : MUD;
            // Natural 2-tile organic swamp channel width outside the vault
            for (const [dx, dy] of [[1, 0], [0, 1]]) {
              const nx = px + dx, ny = py + dy;
              if (nx < 4 || ny < 4 || nx >= W - 4 || ny >= H - 4) continue;
              const ni = ny * W + nx;
              if (!vaultMask[ni] && !isWalkable(cells[ni])) {
                cells[ni] = rng.random2(3) === 0 ? SHALLOW : MUD;
                break;
              }
            }
          }
          p = prev[p];
        }
      }
    };

    if (sanctuary) {
      for (const ep of sanctuary.entries) {
        connectToMain(runePos, ep);
      }
    }
    for (const rn of ruins) {
      connectToMain({ x: rn.cx, y: rn.cy }, { x: rn.cx, y: rn.y0 + rn.h });
    }
    // Now run DCSS zonify (preserving vault tiles!) to seal any stray isolated tree pockets
    const finalMain = zonifyFillSwamp(cells, vaultMask);

    // 5. Pick Upstairs & Downstairs / Rune (dry MUD or STONE well separated across the swamp!)
    const dryCandidates = finalMain.filter(idx => {
      const c = cells[idx];
      if (c !== MUD && c !== STONE) return false;
      if (vaultMask[idx]) return false;
      const x = idx % W, y = (idx / W) | 0;
      if (!inMargin(x, y, 7)) return false;
      let open = 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (isWalkable(cells[(y + dy) * W + (x + dx)])) open++;
      }
      return open >= 3;
    });

    function pickBestDry(scoreFn) {
      let bestIdx = dryCandidates.length ? dryCandidates[0] : finalMain[0];
      let bestSc = -1e9;
      const pool = dryCandidates.length ? dryCandidates : finalMain;
      for (const idx of pool) {
        const x = idx % W, y = (idx / W) | 0;
        const sc = scoreFn(x, y, idx);
        if (sc > bestSc) { bestSc = sc; bestIdx = idx; }
      }
      return { x: bestIdx % W, y: (bestIdx / W) | 0 };
    }

    let upstairs, exit;
    if (level === 3) {
      // Upstairs far from the Submerged Main Shrine Sanctuary so player traverses the murky sakura swamp!
      upstairs = pickBestDry((x, y) => Math.hypot(x - sanctuary.cx, y - sanctuary.cy));
      exit = { x: runePos.x, y: runePos.y };
      // Ensure sanctuary rune tile is reachable from upstairs
      if (!bfsPath(cells, null, upstairs, exit).length && sanctuary.entries.length) {
        carveMarshPath(cells, vaultMask, rng, upstairs.x, upstairs.y, sanctuary.entries[0].x, sanctuary.entries[0].y);
      }
    } else {
      const corner = rng.random2(4);
      const tx0 = (corner & 1) ? W - 10 : 10;
      const ty0 = (corner & 2) ? H - 10 : 10;
      upstairs = pickBestDry((x, y) => -Math.hypot(x - tx0, y - ty0));
      const { dist } = bfsDistances(cells, null, upstairs);
      exit = pickBestDry((x, y, idx) => dist[idx] > 0 ? dist[idx] : -1e6);
    }

    // Ensure upstairs and downstairs sit on firm dry MUD/STONE
    if (!isDryFloor(cells[upstairs.y * W + upstairs.x])) cells[upstairs.y * W + upstairs.x] = MUD;
    if (level < 3 && !isDryFloor(cells[exit.y * W + exit.x])) cells[exit.y * W + exit.x] = MUD;

    // 6. Place Clean, Uncluttered Pure-1x Landmarks & Shrine Marsh Props (~26-36 props per floor!)
    const blocked = new Uint8Array(W * H);
    const props = [];
    const reserved = [upstairs, exit];
    if (runePos) reserved.push(runePos);
    if (sanctuary) {
      for (const ep of sanctuary.entries) reserved.push(ep);
      for (const ch of sanctuary.chambers) reserved.push(ch);
    }

    const requiredTargets = [exit];
    for (const rn of ruins) requiredTargets.push({ x: rn.cx, y: rn.cy });
    if (sanctuary) {
      for (const ch of sanctuary.chambers) {
        requiredTargets.push({ x: ch.x, y: ch.y + 1 });
      }
    }

    function nearReserved(x, y, dist) {
      return reserved.some(p => Math.abs(p.x - x) <= dist && Math.abs(p.y - y) <= dist);
    }

    function nearShrineWall(x, y, fw = 1, fh = 1, pad = 2) {
      for (let dy = -pad; dy < fh + pad; dy++) {
        for (let dx = -pad; dx < fw + pad; dx++) {
          const tx = x + dx, ty = y + dy;
          if (!inBounds(tx, ty)) continue;
          if (cells[ty * W + tx] === SHRINE_WALL) return true;
        }
      }
      return false;
    }

    function canPlaceFootprint(x, y, fw, fh, allowedTiles, allowNearWall = false) {
      for (let dy = 0; dy < fh; dy++) {
        for (let dx = 0; dx < fw; dx++) {
          const tx = x + dx, ty = y + dy;
          if (!inMargin(tx, ty, 6)) return false;
          const k = ty * W + tx;
          if (blocked[k]) return false;
          if (!allowedTiles.includes(cells[k])) return false;
          if (nearReserved(tx, ty, 2)) return false;
        }
      }
      if (!allowNearWall && nearShrineWall(x, y, fw, fh, 2)) return false;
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
        if (checkBfs && !allTargetsReachable(cells, blocked, upstairs, requiredTargets)) {
          for (const k of marks) blocked[k] = 0;
          return false;
        }
      }
      props.push(prop);
      return true;
    }

    // 6a. 3F Authentic DCSS Swamp:$ Ending Vault Interior (rune chamber + decoy shrine chambers + Torii gate!)
    if (level === 3 && sanctuary) {
      const decoyPool = ['35p_statue', 'bell_stand', 'komainu', 'omikuji_box'];
      const decoyStart = rng.random2(decoyPool.length);
      let decoyIdx = 0;

      for (let i = 0; i < sanctuary.chambers.length; i++) {
        const ch = sanctuary.chambers[i];
        if (i === sanctuary.winIdx) {
          // Non-blocking centerpiece shrine rune altar (draft rune placeholder!)
          props.push({ x: ch.x, y: ch.y, kind: 'rune_shrine', spanW: 1 });
        } else {
          // Clean single decoy shrine relic centered in the empty candidate chamber
          const kind = decoyPool[(decoyStart + decoyIdx++) % decoyPool.length];
          commitProp({ x: ch.x, y: ch.y, kind, spanW: 1 }, 1, 1, true, true);
        }
      }

      // Symmetrical accent lanterns / sanctuary guardian statues / collapsed rubble
      for (const fp of sanctuary.fixedProps) {
        if (isWalkable(cells[fp.y * W + fp.x]) && !blocked[fp.y * W + fp.x]) {
          commitProp({ x: fp.x, y: fp.y, kind: fp.kind, spanW: fp.spanW || 1 }, 1, 1, true, true);
        }
      }

      // Grand Walkable Torii Gate arching cleanly over the vault entrance/islet approach!
      for (const tg of toriiSpots) {
        props.push({ x: tg.x, y: tg.y, kind: 'torii_gate', spanW: 3, walkableArch: true });
      }
    }

    // 6b. 1F-2F Sunken Shrine Ruin Pavilions (clean 2-prop layout with breathing space!)
    if (level < 3) {
      const ruinLayouts = [
        [[-2, 0, 'miko_statue'], [2, 0, '35p_statue']],
        [[-1, 0, 'chozuya'], [2, 1, 'stone_lantern']],
        [[-1, 0, 'offertory_box'], [2, 0, 'bell_stand']],
      ];
      for (const rn of ruins) {
        const items = ruinLayouts[rn.idx % ruinLayouts.length];
        for (const [dx, dy, kind] of items) {
          const tx = rn.cx + dx, ty = rn.cy + dy;
          if (cells[ty * W + tx] === STONE && !blocked[ty * W + tx] && !nearReserved(tx, ty, 1)) {
            const fw = (kind === 'chozuya' || kind === 'offertory_box') ? 2 : 1;
            commitProp({ x: tx, y: ty, kind, spanW: fw }, 1, 1, true, true);
          }
        }
      }
    }

    // 6c. Outdoor Walkable Weathered Torii Gates framing scenic marsh paths (1-2 on 1F-2F, 1 extra on 3F)
    const extraTorii = level === 3 ? 1 : 2;
    for (let tries = 0, placed = 0; tries < 280 && placed < extraTorii; tries++) {
      const tx = 10 + rng.random2(W - 23);
      const ty = 10 + rng.random2(H - 20);
      // Require 3-tile wide open shallow/mud horizontal span so player walks cleanly under the arch!
      if (![SHALLOW, MUD].includes(cells[ty * W + tx])) continue;
      if (![SHALLOW, MUD].includes(cells[ty * W + tx + 1])) continue;
      if (![SHALLOW, MUD].includes(cells[ty * W + tx + 2])) continue;
      if (!isWalkable(cells[(ty - 1) * W + tx + 1]) || !isWalkable(cells[(ty + 1) * W + tx + 1])) continue;
      if (nearShrineWall(tx, ty, 3, 1, 3) || nearReserved(tx + 1, ty, 4)) continue;
      if (props.some(p => Math.abs(p.x - tx) < 16 && Math.abs(p.y - ty) < 14)) continue;
      props.push({ x: tx, y: ty, kind: 'torii_gate', spanW: 3, walkableArch: true });
      placed++;
    }

    // 6d. Spacious Outdoor Shrine Relics & Solitary Murky Weeping Sakura Trees
    const placedKinds = new Set(props.map(p => p.kind));

    function tryPlace(kind, fw, fh, allowedTiles, minSep = 8) {
      for (let tries = 0; tries < 300; tries++) {
        const tx = 7 + rng.random2(W - 14 - fw);
        const ty = 7 + rng.random2(H - 14 - fh);
        if (!canPlaceFootprint(tx, ty, fw, fh, allowedTiles, false)) continue;
        if (vaultMask[ty * W + tx]) continue;
        if (props.some(p => Math.abs(p.x - tx) < minSep && Math.abs(p.y - ty) < minSep)) continue;
        if (commitProp({ x: tx, y: ty, kind, spanW: fw }, fw, fh, true, true)) {
          placedKinds.add(kind);
          return true;
        }
      }
      return false;
    }

    // Guaranteed signature shrine landmarks (wide spacing -> crisp uncluttered silhouette!)
    tryPlace('ema_board', 2, 1, [MUD], 9);
    tryPlace('chozuya', 2, 1, [MUD, SHALLOW], 9);
    tryPlace('offertory_box', 2, 1, [MUD], 9);
    tryPlace('sunken_boat', 2, 1, [SHALLOW], 10);
    if (level === 2) tryPlace('sunken_boat', 2, 1, [SHALLOW], 12);

    // Solitary weeping gnarled murky sakura trees standing inside open marsh clearings!
    const sakuraCount = level === 1 ? 6 : level === 2 ? 6 : 5;
    for (let i = 0; i < sakuraCount; i++) {
      tryPlace('sakura_gnarled', 2, 1, [MUD, SHALLOW], 9);
    }

    // Curated sparse Sakura Miko shrine props (wide 8-tile spacing!)
    const shrinePool = [
      'miko_statue', '35p_statue', 'bell_stand', 'omikuji_box', 'stone_lantern',
      'broken_lantern', 'komainu', 'shrine_banner', 'mossy_stump',
    ];
    const poolOff = rng.random2(shrinePool.length);
    const shrineTarget = level === 3 ? 8 : 10;
    for (let i = 0; i < shrineTarget; i++) {
      const kind = shrinePool[(poolOff + i) % shrinePool.length];
      const allowed = (kind === 'broken_lantern' || kind === 'mossy_stump') ? [MUD, SHALLOW] : [MUD];
      tryPlace(kind, 1, 1, allowed, 8);
    }

    // Sparse murky cattail reeds & faded lotus clusters in shallow wading water
    const reedTarget = level === 2 ? 7 : 5;
    for (let i = 0; i < reedTarget; i++) {
      tryPlace('reeds_lotus', 1, 1, [SHALLOW], 6);
    }

    // 7. Subtle marsh mist anchors (swamp.des fog_machine ambiance over deep ponds & wet clearings)
    const mistPockets = [];
    for (let tries = 0; tries < 220 && mistPockets.length < 9; tries++) {
      const mx = 8 + rng.random2(W - 16);
      const my = 8 + rng.random2(H - 16);
      const c = cells[my * W + mx];
      if (c !== DEEP && c !== SHALLOW) continue;
      if (mistPockets.some(m => Math.hypot(m.x - mx, m.y - my) < 11)) continue;
      mistPockets.push({ x: mx, y: my, r: 3.2 + rng() * 2.2 });
    }

    // 8. Final BFS Verification & Telemetry
    const mainPath = bfsPath(cells, blocked, upstairs, exit);
    const { count: reachableCount } = bfsDistances(cells, blocked, upstairs);
    const allOk = allTargetsReachable(cells, blocked, upstairs, requiredTargets);
    if (!mainPath.length || !allOk) {
      throw new Error(`수몰 신사 통행 검증 실패 (seed=${seed}, floor=${level}, path=${mainPath.length}, allOk=${allOk})`);
    }

    let treeCount = 0, deepCount = 0, shallowCount = 0, mudCount = 0, stoneCount = 0, bridgeCount = 0, wallCount = 0;
    for (let i = 0; i < W * H; i++) {
      const c = cells[i];
      if (c === TREE) treeCount++;
      else if (c === DEEP) deepCount++;
      else if (c === SHALLOW) shallowCount++;
      else if (c === MUD) mudCount++;
      else if (c === STONE) stoneCount++;
      else if (c === BRIDGE) bridgeCount++;
      else if (c === SHRINE_WALL) wallCount++;
    }

    return {
      w: W,
      h: H,
      seed,
      level,
      cells,
      heightmap: hm,
      blocked,
      ruins,
      sanctuary,
      upstairs,
      exit,
      runePos,
      props,
      mistPockets,
      validation: {
        ok: mainPath.length > 0 && allOk,
        pathLen: mainPath.length,
        reachableCount,
        treeCount,
        deepCount,
        shallowCount,
        mudCount,
        stoneCount,
        bridgeCount,
        wallCount,
        ruinCount: ruins.length,
        hasSanctuary: Boolean(sanctuary),
        vaultArchetype: sanctuary ? sanctuary.archetype : null,
        chamberCount: sanctuary ? sanctuary.chambers.length : 0,
        winIdx: sanctuary ? sanctuary.winIdx : -1,
        propsCount: props.length,
      },
    };
  }

  return {
    W, H,
    TREE, DEEP, SHALLOW, MUD, STONE, BRIDGE, SHRINE_WALL,
    isWalkable,
    isDryFloor,
    generate,
  };
})();
