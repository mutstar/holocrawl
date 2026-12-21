// EN Pandemonium II — EN Advent: The Cell (1-3F · FULL 80x70 DCSS PANDEMONIUM HIGH-DENSITY SCALE · 1 Rune)
// Authentic DCSS 0.34.1 Pandemonium dense 1-tile-walled multi-chamber architecture (34-52 tight rooms/floor):
//   - 1F Koseki Bijou (80x70):  bijou_crystal_star (6-pointed amethyst crystal star + layered Geode Sanctum)
//                               / geode_crescent_labyrinth (swept amethyst crescent hugging eastern crystal lagoon)
//                               / prism_fracture_divisions (faceted rhombus split by crystalline starwater fault-line)
//   - 2F Nerissa (80x70):       nerissa_raven_wings (swept raven-wing gothic sound cathedral + pipe-organ belfry)
//                               / soundwave_cathedral_cross (double-transept Lorraine Cross organ sanctuary)
//                               / tuning_fork_citadel (U-shaped twin-prong resonance fortress around cobalt canal)
//   - 3F Pan:$ The Cell (80x70): TRUE TRI-CELLBLOCK SPLIT (West Bijou Crystal · Center FuwaMoco/Shiori Iron Cell · East Nerissa Raven)
//                               advent_cell_panopticon (8-spur panopticon prison + 5-Member Escape Sanctum)
//                               / twin_kennel_bastion (H-shaped twin sky-blue/sakura-pink kennel fortress)
//                               / shattered_x_penitentiary (diagonal X-wing breakout penitentiary)
window.HoloEnAdvent = (() => {
  const WALL = 0, FLOOR = 1, PLAZA = 2, WALK = 3, DIAMOND = 4, GLASS = 5, DOOR = 6, STARWATER = 7, MOAT = 8, BRIDGE = 9, BARS = 10;

  const FLOOR_ARCHETYPES = {
    1: [
      { id: 'bijou_crystal_star', label: '비쥬 6각 자수정 별형 미궁 (80×70 · 6-Point Geode Star)' },
      { id: 'geode_crescent_labyrinth', label: '초승달 자수정 정동 회랑 & 수정 석호 (80×70 · Crescent Geode)' },
      { id: 'prism_fracture_divisions', label: '파쇄 수정 단층 마름모 대감옥 (80×70 · Prism Fracture)' },
    ],
    2: [
      { id: 'nerissa_raven_wings', label: '네리사 쌍익 까마귀 종탑 대성당 (80×70 · Swept Raven Wings)' },
      { id: 'soundwave_cathedral_cross', label: '이중 익랑 파이프오르간 대성당 (80×70 · Double-Transept Cross)' },
      { id: 'tuning_fork_citadel', label: '음차(Tuning Fork) 쌍각 공명 요새 (80×70 · Twin-Prong Citadel)' },
    ],
    3: [
      { id: 'advent_cell_panopticon', label: '더 셀(The Cell) 8방 파놉티콘 & 5인 탈옥 성소 (80×70 · Pan:$ · 1룬)' },
      { id: 'twin_kennel_bastion', label: '후와모코 쌍둥이 견사(Kennel) H형 요새 (80×70 · Twin Bastion)' },
      { id: 'shattered_x_penitentiary', label: '파쇄된 X자 탈옥 대감옥 (80×70 · Shattered X-Wing · 1룬)' },
    ],
  };

  function hashStr(str) {
    let h = 2166136261 >>> 0;
    const s = String(str || 'advent-01');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h || 1;
  }

  function makeRng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function isWalkable(t) {
    return t === FLOOR || t === PLAZA || t === WALK || t === DIAMOND || t === DOOR || t === BRIDGE;
  }

  function isLiquid(t) {
    return t === STARWATER || t === MOAT;
  }

  function isBarrier(t) {
    return t === WALL || t === GLASS || t === BARS;
  }

  function generate(seedStr = 'advent-01', floor = 1, forceArch = '') {
    const fl = (floor === 1 || floor === 2 || floor === 3) ? floor : 1;
    const baseSeed = hashStr(`${seedStr}|f${fl}`);
    const rng = makeRng(baseSeed);
    const rInt = (lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));

    const list = FLOOR_ARCHETYPES[fl];
    let archObj = list.find(a => a.id === forceArch);
    if (!archObj) archObj = list[Math.floor(rng() * list.length)];
    const arch = archObj.id;

    const w = 80, h = 70;
    const cells = new Uint8Array(w * h); // 0 = WALL
    const props = [];
    const propOcc = new Set();

    const inB = (x, y) => x >= 2 && y >= 2 && x <= w - 3 && y <= h - 3;
    const get = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? WALL : cells[y * w + x];
    const set = (x, y, t) => {
      if (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) return;
      cells[y * w + x] = t;
    };
    const fillRect = (x0, y0, x1, y1, t) => {
      const lx = Math.round(x0), rx = Math.round(x1), ty = Math.round(y0), by = Math.round(y1);
      for (let y = ty; y <= by; y++) {
        for (let x = lx; x <= rx; x++) set(x, y, t);
      }
    };
    const fillEllipse = (cx, cy, rx, ry, t) => {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          if (!inB(x, y)) continue;
          const nx = (x - cx) / rx, ny = (y - cy) / ry;
          if (nx * nx + ny * ny <= 1.0) set(x, y, t);
        }
      }
    };
    const fillOctagon = (cx, cy, rx, ry, t) => {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          if (!inB(x, y)) continue;
          const ax = Math.abs(x - cx) / rx, ay = Math.abs(y - cy) / ry;
          if (ax <= 1.0 && ay <= 1.0 && (ax + ay) <= 1.46) set(x, y, t);
        }
      }
    };
    const fillDiamond = (cx, cy, rx, ry, t) => {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          if (!inB(x, y)) continue;
          if (Math.abs(x - cx) / rx + Math.abs(y - cy) / ry <= 1.02) set(x, y, t);
        }
      }
    };

    const addProp = (kind, x, y, opts = {}) => {
      const ix = Math.round(x), iy = Math.round(y);
      const key = `${ix},${iy}`;
      if (!opts.allowOverlap && propOcc.has(key)) return false;
      if (!opts.flat && !opts.allowOnWall && !isWalkable(get(ix, iy))) return false;
      propOcc.add(key);
      props.push({ kind, x: ix, y: iy, ...opts });
      return true;
    };

    const carveTunnel = (x0, y0, x1, y1, width = 2, walkTile = FLOOR) => {
      const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 2;
      const hw = Math.floor(width / 2);
      for (let s = 0; s <= steps; s++) {
        const px = Math.round(x0 + (x1 - x0) * (s / steps));
        const py = Math.round(y0 + (y1 - y0) * (s / steps));
        for (let dy = -hw; dy <= width - 1 - hw; dy++) {
          for (let dx = -hw; dx <= width - 1 - hw; dx++) {
            const nx = px + dx, ny = py + dy;
            if (!inB(nx, ny)) continue;
            const cur = get(nx, ny);
            if (isLiquid(cur)) set(nx, ny, BRIDGE);
            else if (cur === WALL || cur === GLASS || cur === BARS) set(nx, ny, walkTile);
          }
        }
      }
    };

    const carveOrth = (x0, y0, x1, y1, width = 1, walkTile = FLOOR) => {
      if (rng() < 0.5) {
        carveTunnel(x0, y0, x1, y0, width, walkTile);
        carveTunnel(x1, y0, x1, y1, width, walkTile);
      } else {
        carveTunnel(x0, y0, x0, y1, width, walkTile);
        carveTunnel(x0, y1, x1, y1, width, walkTile);
      }
    };

    // Guaranteed 0px-sealed D-1 arched door ONLY where straight opposite jambs are WALL/GLASS,
    // horizontal doors have front-facing walls on BOTH left & right, and vertical doors have clean 1-tile piers!
    const placeCleanDoor = (x, y) => {
      if (!inB(x, y)) return false;
      const nB = isBarrier(get(x, y - 1)), sB = isBarrier(get(x, y + 1));
      const wB = isBarrier(get(x - 1, y)), eB = isBarrier(get(x + 1, y));
      const nW = isWalkable(get(x, y - 1)), sW = isWalkable(get(x, y + 1));
      const wW = isWalkable(get(x - 1, y)), eW = isWalkable(get(x + 1, y));
      const horizFront = wB && eB && nW && sW && !isBarrier(get(x - 1, y + 1)) && !isBarrier(get(x + 1, y + 1));
      const vertClean = nB && sB && wW && eW
        && !isBarrier(get(x - 1, y - 1)) && !isBarrier(get(x + 1, y - 1))
        && !isBarrier(get(x - 1, y + 1)) && !isBarrier(get(x + 1, y + 1));
      if (horizFront || vertClean) {
        set(x, y, DOOR);
        return true;
      }
      return false;
    };

    const placeHorizGate = (x, y, glassFlank = false, floorTile = WALK, flankTile = GLASS) => {
      set(x - 1, y, WALL); set(x + 1, y, WALL);
      if (glassFlank) { set(x - 2, y, flankTile); set(x + 2, y, flankTile); }
      for (const fx of [x - 1, x, x + 1]) {
        if (isBarrier(get(fx, y - 1))) set(fx, y - 1, FLOOR);
        if (isBarrier(get(fx, y + 1))) set(fx, y + 1, FLOOR);
      }
      set(x, y - 1, floorTile); set(x, y + 1, floorTile);
      return placeCleanDoor(x, y);
    };

    const placeVertGate = (x, y, glassFlank = false, floorTile = WALK, flankTile = GLASS) => {
      set(x, y - 1, WALL); set(x, y + 1, WALL);
      if (glassFlank) { set(x, y - 2, flankTile); set(x, y + 2, flankTile); }
      for (const fy of [y - 1, y, y + 1]) {
        if (isBarrier(get(x - 1, fy))) set(x - 1, fy, FLOOR);
        if (isBarrier(get(x + 1, fy))) set(x + 1, fy, FLOOR);
      }
      set(x - 1, y, floorTile); set(x + 1, y, floorTile);
      return placeCleanDoor(x, y);
    };

    // High-Density 1-Tile-Walled BSP Chamber & Cellblock Subdivider
    const carveBspRegion = (bx0, by0, bx1, by1, opts = {}) => {
      const {
        minLeafW = 7,
        minLeafH = 7,
        maxLeafW = 11,
        maxLeafH = 10,
        avoidBoxes = [],
        leafFilter = null,
        liquidTile = () => STARWATER,
        liquidChance = 0.18,
        glassChance = 0.48,
        windowTile = GLASS,
        doorChance = 0.78,
        pillarChance = 0.30,
        diamondChance = 0.24,
        plazaChance = 0.40,
      } = opts;

      const overlapsAny = (x0, y0, x1, y1, pad = 1) =>
        avoidBoxes.some(b => !(x1 + pad < b.x0 || x0 - pad > b.x1 || y1 + pad < b.y0 || y0 - pad > b.y1));

      const leaves = [];
      const splitNode = (x0, y0, x1, y1, depth = 0) => {
        const bw = x1 - x0 + 1;
        const bh = y1 - y0 + 1;
        if (bw < minLeafW || bh < minLeafH) return;
        const canSplitV = bw >= minLeafW * 2 - 1;
        const canSplitH = bh >= minLeafH * 2 - 1;
        const mustSplit = bw > maxLeafW || bh > maxLeafH || (depth < 2 && (canSplitV || canSplitH));
        if (!mustSplit && rng() < 0.20) {
          leaves.push({ x0, y0, x1, y1 });
          return;
        }
        if (!canSplitV && !canSplitH) {
          leaves.push({ x0, y0, x1, y1 });
          return;
        }
        let splitV = canSplitV;
        if (canSplitV && canSplitH) {
          if (bw > bh * 1.25) splitV = true;
          else if (bh > bw * 1.25) splitV = false;
          else splitV = rng() < 0.5;
        }
        if (splitV) {
          const sx = rInt(x0 + minLeafW - 1, x1 - minLeafW + 1);
          splitNode(x0, y0, sx, y1, depth + 1);
          splitNode(sx, y0, x1, y1, depth + 1);
        } else {
          const sy = rInt(y0 + minLeafH - 1, y1 - minLeafH + 1);
          splitNode(x0, y0, x1, sy, depth + 1);
          splitNode(x0, sy, x1, y1, depth + 1);
        }
      };

      splitNode(bx0, by0, bx1, by1, 0);

      const rooms = [];
      for (const lf of leaves) {
        const ix0 = lf.x0 + 1, iy0 = lf.y0 + 1, ix1 = lf.x1 - 1, iy1 = lf.y1 - 1;
        const rw = ix1 - ix0 + 1, rh = iy1 - iy0 + 1;
        if (rw < 4 || rh < 4) continue;
        if (overlapsAny(lf.x0, lf.y0, lf.x1, lf.y1, 1)) continue;

        const rcx = Math.floor((ix0 + ix1) / 2);
        const rcy = Math.floor((iy0 + iy1) / 2);
        if (leafFilter && !leafFilter(rcx, rcy, lf)) continue;
        const fRoll = rng();
        const floorType = fRoll < diamondChance ? DIAMOND : (fRoll < diamondChance + plazaChance ? PLAZA : FLOOR);

        fillRect(lf.x0, lf.y0, lf.x1, lf.y1, WALL);
        fillRect(ix0, iy0, ix1, iy1, FLOOR);
        if (rw >= 6 && rh >= 5) fillRect(ix0 + 1, iy0 + 1, ix1 - 1, iy1 - 1, floorType);
        else fillRect(ix0, iy0, ix1, iy1, floorType);

        if (rw >= 7 && rh >= 6 && rng() < pillarChance) {
          if (rng() < 0.5) {
            set(ix0, iy0, WALL); set(ix1, iy0, WALL);
            set(ix0, iy1, WALL); set(ix1, iy1, WALL);
          } else if (rw >= 8 && rh >= 7) {
            set(ix0 + 1, iy0 + 1, WALL); set(ix1 - 1, iy0 + 1, WALL);
            set(ix0 + 1, iy1 - 1, WALL); set(ix1 - 1, iy1 - 1, WALL);
          }
        }

        if (rw >= 7 && rh >= 6 && rng() < liquidChance) {
          const lt = typeof liquidTile === 'function' ? liquidTile(rcx, rcy) : liquidTile;
          fillRect(rcx - 1, rcy - 1, rcx + 1, rcy + 1, lt);
          set(rcx, rcy, BRIDGE);
        }

        rooms.push({ x0: ix0, y0: iy0, x1: ix1, y1: iy1, wx0: lf.x0, wy0: lf.y0, wx1: lf.x1, wy1: lf.y1, cx: rcx, cy: rcy, rw, rh });
      }

      for (let i = 0; i < rooms.length; i++) {
        for (let j = i + 1; j < rooms.length; j++) {
          const a = rooms[i], b = rooms[j];
          if (a.wx1 === b.wx0 || b.wx1 === a.wx0) {
            const wallX = a.wx1 === b.wx0 ? a.wx1 : b.wx1;
            const oy0 = Math.max(a.y0 + 1, b.y0 + 1);
            const oy1 = Math.min(a.y1 - 1, b.y1 - 1);
            if (oy1 >= oy0 + 1) {
              const dy = Math.floor((oy0 + oy1) / 2);
              if (rng() < doorChance) {
                set(wallX - 1, dy, FLOOR); set(wallX + 1, dy, FLOOR);
                if (!placeVertGate(wallX, dy, false, FLOOR)) set(wallX, dy, FLOOR);
              } else {
                set(wallX, dy, FLOOR);
                if (oy1 - oy0 >= 2) set(wallX, dy + 1, FLOOR);
              }
              if (rng() < glassChance && oy1 - oy0 >= 3) {
                const wt = typeof windowTile === 'function' ? windowTile(wallX, oy0) : windowTile;
                for (let by = oy0; by <= oy1; by++) {
                  if (Math.abs(by - dy) >= 2 && get(wallX, by) === WALL) set(wallX, by, wt);
                }
              }
            }
          }
          if (a.wy1 === b.wy0 || b.wy1 === a.wy0) {
            const wallY = a.wy1 === b.wy0 ? a.wy1 : b.wy1;
            const ox0 = Math.max(a.x0 + 1, b.x0 + 1);
            const ox1 = Math.min(a.x1 - 1, b.x1 - 1);
            if (ox1 >= ox0 + 1) {
              const dx = Math.floor((ox0 + ox1) / 2);
              if (rng() < doorChance) {
                set(dx, wallY - 1, FLOOR); set(dx, wallY + 1, FLOOR);
                if (!placeHorizGate(dx, wallY, false, FLOOR)) set(dx, wallY, FLOOR);
              } else {
                set(dx, wallY, FLOOR);
                if (ox1 - ox0 >= 2) set(dx + 1, wallY, FLOOR);
              }
              if (rng() < glassChance && ox1 - ox0 >= 3) {
                const wt = typeof windowTile === 'function' ? windowTile(ox0, wallY) : windowTile;
                for (let bx = ox0; bx <= ox1; bx++) {
                  if (Math.abs(bx - dx) >= 2 && get(bx, wallY) === WALL) set(bx, wallY, wt);
                }
              }
            }
          }
        }
      }

      if (rooms.length > 1) {
        rooms.sort((a, b) => (a.cx + a.cy * 0.4) - (b.cx + b.cy * 0.4));
        for (let i = 1; i < rooms.length; i++) {
          const a = rooms[i - 1], b = rooms[i];
          if (Math.hypot(a.cx - b.cx, a.cy - b.cy) > 15) {
            carveOrth(a.cx, a.cy, b.cx, b.cy, 2, FLOOR);
          }
        }
      }
      return rooms;
    };

    const decorateBspRooms = (rooms, decorFn, skipSet = new Set()) => {
      for (let i = 0; i < rooms.length; i++) {
        if (skipSet.has(i)) continue;
        decorFn(rooms[i], i);
      }
    };

    const cx = 40, cy = 35;
    let spawn = { x: cx, y: h - 7 };
    let mainFocus = { x: cx, y: cy };
    let altFocus = { x: 18, y: 18 };
    const goals = [];
    let roomCount = 0;

    // =========================================================================
    // FLOOR 1: KOSEKI BIJOU'S AMETHYST GEODE PRISON (80x70 · wall_crystal)
    // =========================================================================
    if (fl === 1) {
      if (arch === 'bijou_crystal_star') {
        // 6-Pointed Amethyst Crystal Star Silhouette packed with dense 1-tile-walled Geode Vaults!
        const hexStarMask = (x, y) => {
          const ang = Math.atan2((y - cy) / 31, (x - cx) / 36);
          const rad = Math.hypot((x - cx) / 36, (y - cy) / 31);
          return rad <= 0.80 + 0.21 * Math.cos(ang * 6);
        };
        const outerRooms = carveBspRegion(3, 3, w - 4, h - 4, {
          minLeafW: 7, minLeafH: 7, maxLeafW: 11, maxLeafH: 10,
          leafFilter: hexStarMask,
          liquidTile: () => STARWATER,
          liquidChance: 0.20,
          glassChance: 0.54,
          doorChance: 0.78,
          pillarChance: 0.34,
          diamondChance: 0.32,
        });
        const validOuter = outerRooms.filter(r => Math.hypot((r.cx - cx) / 16, (r.cy - cy) / 13) > 1.0);
        roomCount += validOuter.length + 5;

        // Faceted Diamond-Octagon Crystal Promenade + Shimmering Starwater Geode Moat + Double-Faceted Jewel Core!
        fillOctagon(cx, cy, 16, 13, FLOOR);
        fillOctagon(cx, cy, 14, 11, STARWATER);
        fillOctagon(cx, cy, 12, 9, WALL);
        fillOctagon(cx, cy, 11, 8, PLAZA);
        fillDiamond(cx, cy, 7, 5, DIAMOND);

        // 4 Faceted Crystal Observation Spurs inside the outer gem ring
        for (const [bx, by] of [[cx - 7, cy - 4], [cx + 7, cy - 4], [cx - 7, cy + 4], [cx + 7, cy + 4]]) {
          set(bx, by, WALL);
        }
        for (const gx of [cx - 4, cx - 3, cx + 3, cx + 4]) {
          if (get(gx, cy - 9) === WALL) set(gx, cy - 9, GLASS);
          if (get(gx, cy + 9) === WALL) set(gx, cy + 9, GLASS);
        }
        for (const gy of [cy - 3, cy + 3]) {
          if (get(cx - 12, gy) === WALL) set(cx - 12, gy, GLASS);
          if (get(cx + 12, gy) === WALL) set(cx + 12, gy, GLASS);
        }

        // 4 Cardinal Crystal Bridges + Clean Arched Crystal Gates
        carveTunnel(cx, cy - 16, cx, cy + 16, 1, WALK);
        carveTunnel(cx - 18, cy, cx + 18, cy, 1, WALK);
        for (const dy of [cy - 11, cy - 10, cy + 10, cy + 11]) {
          set(cx - 1, dy, BRIDGE); set(cx, dy, BRIDGE); set(cx + 1, dy, BRIDGE);
        }
        for (const dx of [cx - 14, cx - 13, cx + 13, cx + 14]) {
          set(dx, cy - 1, BRIDGE); set(dx, cy, BRIDGE); set(dx, cy + 1, BRIDGE);
        }
        placeHorizGate(cx, cy - 9, true, WALK);
        placeHorizGate(cx, cy + 9, true, WALK);
        placeVertGate(cx - 12, cy, true, WALK);
        placeVertGate(cx + 12, cy, true, WALK);

        // Central Bijou Amethyst Throne (tight, jewel-box 2x composition!)
        addProp('advent_floor_mosaic', cx, cy + 2, { flat: true });
        addProp('bijou_statue', cx, cy - 2);
        addProp('pebble_crystal_shrine', cx - 5, cy + 1);
        addProp('pebble_crystal_shrine', cx + 5, cy + 1);
        addProp('bijou_crystal_blade', cx - 5, cy - 3);
        addProp('bijou_crystal_blade', cx + 5, cy - 3);
        addProp('bijou_gem_brazier', cx - 3, cy + 4);
        addProp('bijou_gem_brazier', cx + 3, cy + 4);
        addProp('advent_chain_trap', cx, cy + 5, { flat: true });

        // Pick South-West entry lobe and North-East transit lobe
        let rStart = validOuter[0] || { cx: 14, cy: h - 12 };
        let rNext = validOuter[validOuter.length - 1] || { cx: w - 15, cy: 12 };
        let bestS = 1e9, bestN = 1e9;
        for (const r of validOuter) {
          const ds = Math.hypot(r.cx - 18, r.cy - (h - 14));
          const dn = Math.hypot(r.cx - (w - 19), r.cy - 14);
          if (ds < bestS) { bestS = ds; rStart = r; }
          if (dn < bestN) { bestN = dn; rNext = r; }
        }
        fillRect(rStart.x0, rStart.y0, rStart.x1, rStart.y1, PLAZA);
        fillRect(rNext.x0, rNext.y0, rNext.x1, rNext.y1, DIAMOND);
        addProp('pan_exit_portal', rStart.cx, rStart.cy);
        addProp('bijou_gem_brazier', rStart.cx - 2, rStart.cy);
        addProp('pan_transit_portal', rNext.cx, rNext.cy);
        addProp('bijou_crystal_blade', rNext.cx - 2, rNext.cy);

        const skip = new Set([validOuter.indexOf(rStart), validOuter.indexOf(rNext)]);
        decorateBspRooms(validOuter, (r, i) => {
          goals.push({ x: r.cx, y: r.cy });
          if (i % 4 === 0) addProp('bijou_crystal_blade', r.cx, r.cy);
          else if (i % 4 === 1) addProp('bijou_gem_brazier', r.cx, r.cy);
          else if (i % 4 === 2) addProp('advent_treasury_coffer', r.cx, r.cy);
          else addProp('advent_chain_trap', r.cx, r.cy, { flat: true });
        }, skip);

        spawn = { x: rStart.cx, y: Math.min(rStart.y1, rStart.cy + 1) };
        mainFocus = { x: cx, y: cy };
        altFocus = { x: rNext.cx, y: rNext.cy };
        goals.push({ x: cx, y: cy }, { x: rStart.cx, y: rStart.cy }, { x: rNext.cx, y: rNext.cy });
      } else if (arch === 'geode_crescent_labyrinth') {
        // Sculpted Sweeping Amethyst Crescent Geode hugging a shimmering Eastern Crystal Lagoon!
        const crescentMask = (x, y) => {
          const outerR = Math.hypot((x - 36) / 36, (y - cy) / 31);
          const biteR = Math.hypot((x - 56) / 21, (y - cy) / 18);
          return outerR <= 1.0 && biteR >= 0.92;
        };
        const arcRooms = carveBspRegion(3, 3, w - 4, h - 4, {
          minLeafW: 7, minLeafH: 7, maxLeafW: 11, maxLeafH: 10,
          leafFilter: crescentMask,
          liquidTile: () => STARWATER,
          liquidChance: 0.16,
          glassChance: 0.56,
          doorChance: 0.78,
          diamondChance: 0.34,
        });
        roomCount += arcRooms.length + 2;

        // Shimmering Eastern Crystal Geode Lagoon + Island Geode Sanctum jutting into the cove!
        fillEllipse(56, cy, 19, 16, STARWATER);
        fillOctagon(54, cy, 11, 8, WALL);
        fillOctagon(54, cy, 10, 7, DIAMOND);
        fillDiamond(54, cy, 6, 4, PLAZA);
        for (const gx of [50, 51, 57, 58]) {
          if (get(gx, cy - 8) === WALL) set(gx, cy - 8, GLASS);
          if (get(gx, cy + 8) === WALL) set(gx, cy + 8, GLASS);
        }
        // 3 Grand Crystal Bridges linking the Crescent Arc straight into the Lagoon Sanctum!
        carveTunnel(30, cy, 54, cy, 2, WALK);
        carveTunnel(54, 14, 54, cy, 2, WALK);
        carveTunnel(54, h - 15, 54, cy, 2, WALK);
        placeVertGate(43, cy, true, WALK);
        placeHorizGate(54, cy - 8, true, WALK);
        placeHorizGate(54, cy + 8, true, WALK);

        addProp('advent_floor_mosaic', 54, cy + 2, { flat: true });
        addProp('bijou_statue', 54, cy - 2);
        addProp('pebble_crystal_shrine', 49, cy + 1);
        addProp('pebble_crystal_shrine', 59, cy + 1);
        addProp('bijou_crystal_blade', 49, cy - 3);
        addProp('bijou_crystal_blade', 59, cy - 3);
        addProp('bijou_gem_brazier', 51, cy + 3);
        addProp('bijou_gem_brazier', 57, cy + 3);

        const rStart = arcRooms.reduce((a, b) => (b.cy > a.cy ? b : a), arcRooms[0] || { cx: 18, cy: h - 12 });
        const rNext = arcRooms.reduce((a, b) => (b.cy < a.cy ? b : a), arcRooms[0] || { cx: 18, cy: 12 });
        addProp('pan_exit_portal', rStart.cx, rStart.cy);
        addProp('pan_transit_portal', rNext.cx, rNext.cy);
        decorateBspRooms(arcRooms, (r, i) => {
          goals.push({ x: r.cx, y: r.cy });
          if (i % 3 === 0) addProp('bijou_crystal_blade', r.cx, r.cy);
          else if (i % 3 === 1) addProp('bijou_gem_brazier', r.cx, r.cy);
          else addProp('advent_chain_trap', r.cx, r.cy, { flat: true });
        }, new Set([arcRooms.indexOf(rStart), arcRooms.indexOf(rNext)]));

        spawn = { x: rStart.cx, y: rStart.cy };
        mainFocus = { x: 54, y: cy };
        altFocus = { x: rNext.cx, y: rNext.cy };
        goals.push({ x: 54, y: cy }, { x: rStart.cx, y: rStart.cy }, { x: rNext.cx, y: rNext.cy });
      } else {
        // prism_fracture_divisions: Bold Faceted Rhombus split by a Diagonal Crystalline Starwater Rift!
        const rhombusMask = (x, y) => {
          const ax = Math.abs(x - cx) / 37, ay = Math.abs(y - cy) / 32;
          return (ax + ay <= 1.24) && !(Math.abs(x - cx) < 4 && Math.abs(y - cy) > 28);
        };
        const rooms = carveBspRegion(3, 3, w - 4, h - 4, {
          minLeafW: 7, minLeafH: 7, maxLeafW: 11, maxLeafH: 10,
          leafFilter: rhombusMask,
          liquidTile: () => STARWATER,
          liquidChance: 0.14,
          glassChance: 0.56,
          doorChance: 0.78,
          diamondChance: 0.36,
        });
        roomCount += rooms.length + 1;

        // Diagonal Starwater Crystal Fault-Line cutting SW-to-NE across the rhombus
        for (let t = -28; t <= 28; t++) {
          const fx = Math.round(cx + t * 0.92);
          const fy = Math.round(cy - t * 0.76);
          for (let dy = -2; dy <= 2; dy++) {
            for (let dx = -2; dx <= 2; dx++) {
              if (inB(fx + dx, fy + dy) && rhombusMask(fx + dx, fy + dy)) {
                set(fx + dx, fy + dy, STARWATER);
              }
            }
          }
        }
        // Central Diamond Jewel Vault straddling the fault-line!
        fillOctagon(cx, cy, 11, 8, WALL);
        fillOctagon(cx, cy, 10, 7, DIAMOND);
        for (const [bx, by] of [[24, 48], [56, 22]]) {
          carveTunnel(bx - 5, by - 4, bx + 5, by + 4, 2, WALK);
        }
        carveTunnel(cx - 17, cy, cx + 17, cy, 2, WALK);
        carveTunnel(cx, cy - 14, cx, cy + 14, 2, WALK);
        placeHorizGate(cx, cy - 8, true, WALK);
        placeHorizGate(cx, cy + 8, true, WALK);
        placeVertGate(cx - 11, cy, true, WALK);
        placeVertGate(cx + 11, cy, true, WALK);

        addProp('advent_floor_mosaic', cx, cy + 2, { flat: true });
        addProp('bijou_statue', cx, cy - 2);
        addProp('pebble_crystal_shrine', cx - 5, cy);
        addProp('pebble_crystal_shrine', cx + 5, cy);
        addProp('bijou_crystal_blade', cx - 4, cy - 3);
        addProp('bijou_crystal_blade', cx + 4, cy - 3);
        addProp('bijou_gem_brazier', cx - 3, cy + 3);
        addProp('bijou_gem_brazier', cx + 3, cy + 3);

        const valid = rooms.filter(r => Math.abs(r.cx - cx) > 12 || Math.abs(r.cy - cy) > 9);
        const rStart = valid[0] || { cx: 14, cy: cy };
        const rNext = valid[valid.length - 1] || { cx: w - 15, cy: cy };
        addProp('pan_exit_portal', rStart.cx, rStart.cy);
        addProp('pan_transit_portal', rNext.cx, rNext.cy);
        decorateBspRooms(valid, (r, i) => {
          goals.push({ x: r.cx, y: r.cy });
          if (i % 3 === 0) addProp('bijou_crystal_blade', r.cx, r.cy);
          else if (i % 3 === 1) addProp('bijou_gem_brazier', r.cx, r.cy);
          else addProp('advent_treasury_coffer', r.cx, r.cy);
        }, new Set([0, valid.length - 1]));

        spawn = { x: rStart.cx, y: rStart.cy };
        mainFocus = { x: cx, y: cy };
        altFocus = { x: rNext.cx, y: rNext.cy };
        goals.push({ x: cx, y: cy }, { x: rStart.cx, y: rStart.cy }, { x: rNext.cx, y: rNext.cy });
      }
    }

    // =========================================================================
    // FLOOR 2: NERISSA RAVENCROFT'S OBSIDIAN PIPE-ORGAN CATHEDRAL (80x70 · wall_raven)
    // =========================================================================
    else if (fl === 2) {
      if (arch === 'nerissa_raven_wings') {
        // Dramatic Swept Raven-Wing Gothic Cathedral Silhouette!
        // Tall gothic central spine + sweeping arched raven wings flaring wide across upper/mid map + tapering tail!
        const ravenWingMask = (x, y) => {
          const dx = Math.abs(x - cx);
          const ny = (y - cy) / 31;
          const spine = dx <= 15 && Math.abs(ny) <= 0.96;
          // Sweeping wing curve arching highest at dx ~ 24, sweeping gently downward at tips
          const wingCenterY = cy - 9 + Math.pow(dx / 36, 1.5) * 14;
          const wingHalfH = Math.max(0, 17 - dx * 0.25);
          const inWing = dx <= 37 && Math.abs(y - wingCenterY) <= wingHalfH;
          // Southern gothic tail fan
          const tailFan = y >= cy + 10 && dx <= Math.max(6, 22 - (y - (cy + 10)) * 0.72) && y <= h - 4;
          return spine || inWing || tailFan;
        };
        const wingRooms = carveBspRegion(3, 3, w - 4, h - 4, {
          minLeafW: 7, minLeafH: 7, maxLeafW: 11, maxLeafH: 10,
          leafFilter: ravenWingMask,
          liquidTile: () => MOAT,
          liquidChance: 0.18,
          glassChance: 0.52,
          doorChance: 0.80,
          pillarChance: 0.34,
          diamondChance: 0.28,
        });
        const validOuter = wingRooms.filter(r => Math.abs(r.cx - cx) > 15 || Math.abs(r.cy - (cy - 4)) > 12);
        roomCount += validOuter.length + 5;

        // Central Acoustic Belfry Sanctum perched at the heart of the Raven Wings (cx, cy - 4)
        const scy = cy - 4;
        fillOctagon(cx, scy, 15, 12, FLOOR);
        fillOctagon(cx, scy, 13, 10, MOAT);
        fillOctagon(cx, scy, 11, 8, WALL);
        fillOctagon(cx, scy, 10, 7, PLAZA);
        fillOctagon(cx, scy, 6, 4, DIAMOND);

        for (const [bx, by] of [[cx - 7, scy - 4], [cx + 7, scy - 4], [cx - 7, scy + 4], [cx + 7, scy + 4]]) {
          set(bx, by, WALL);
        }
        for (const gx of [cx - 4, cx - 3, cx + 3, cx + 4]) {
          if (get(gx, scy - 8) === WALL) set(gx, scy - 8, GLASS);
          if (get(gx, scy + 8) === WALL) set(gx, scy + 8, GLASS);
        }
        carveTunnel(cx, scy - 15, cx, scy + 15, 1, WALK);
        carveTunnel(cx - 17, scy, cx + 17, scy, 1, WALK);
        for (const dy of [scy - 10, scy - 9, scy + 9, scy + 10]) {
          set(cx - 1, dy, BRIDGE); set(cx, dy, BRIDGE); set(cx + 1, dy, BRIDGE);
        }
        for (const dx of [cx - 13, cx - 12, cx + 12, cx + 13]) {
          set(dx, scy - 1, BRIDGE); set(dx, scy, BRIDGE); set(dx, scy + 1, BRIDGE);
        }
        placeHorizGate(cx, scy - 8, true, WALK);
        placeHorizGate(cx, scy + 8, true, WALK);
        placeVertGate(cx - 11, scy, true, WALK);
        placeVertGate(cx + 11, scy, true, WALK);

        addProp('advent_floor_mosaic', cx, scy + 2, { flat: true });
        addProp('nerissa_statue', cx, scy - 2);
        addProp('jailbird_organ_shrine', cx - 5, scy + 1);
        addProp('jailbird_organ_shrine', cx + 5, scy + 1);
        addProp('nerissa_tuning_pillar', cx - 5, scy - 3);
        addProp('nerissa_tuning_pillar', cx + 5, scy - 3);
        addProp('nerissa_sound_brazier', cx - 3, scy + 4);
        addProp('nerissa_sound_brazier', cx + 3, scy + 4);
        addProp('advent_chain_trap', cx, scy + 5, { flat: true });

        // South Tail arrival hall & North-East Wingtip transit chapel
        let rStart = validOuter.reduce((a, b) => (b.cy > a.cy ? b : a), validOuter[0] || { cx, cy: h - 10 });
        let rNext = validOuter.reduce((a, b) => (b.cx > a.cx ? b : a), validOuter[0] || { cx: w - 10, cy: 20 });
        fillRect(rStart.x0, rStart.y0, rStart.x1, rStart.y1, PLAZA);
        fillRect(rNext.x0, rNext.y0, rNext.x1, rNext.y1, DIAMOND);
        addProp('pan_exit_portal', rStart.cx, rStart.cy);
        addProp('nerissa_sound_brazier', rStart.cx - 2, rStart.cy);
        addProp('pan_transit_portal', rNext.cx, rNext.cy);
        addProp('nerissa_tuning_pillar', rNext.cx - 2, rNext.cy);

        decorateBspRooms(validOuter, (r, i) => {
          goals.push({ x: r.cx, y: r.cy });
          if (i % 4 === 0) addProp('nerissa_tuning_pillar', r.cx, r.cy);
          else if (i % 4 === 1) addProp('nerissa_sound_brazier', r.cx, r.cy);
          else if (i % 4 === 2) addProp('jailbird_organ_shrine', r.cx, r.cy);
          else addProp('advent_chain_trap', r.cx, r.cy, { flat: true });
        }, new Set([validOuter.indexOf(rStart), validOuter.indexOf(rNext)]));

        spawn = { x: rStart.cx, y: Math.min(rStart.y1, rStart.cy + 1) };
        mainFocus = { x: cx, y: scy };
        altFocus = { x: rNext.cx, y: rNext.cy };
        goals.push({ x: cx, y: scy }, { x: rStart.cx, y: rStart.cy }, { x: rNext.cx, y: rNext.cy });
      } else if (arch === 'soundwave_cathedral_cross') {
        // Double-Transept Gothic Pipe-Organ Cathedral (Lorraine Cross Silhouette!)
        const lorraineMask = (x, y) => {
          const dx = Math.abs(x - cx);
          const inNave = dx <= 15 && y >= 4 && y <= h - 5;
          const inNorthTransept = y >= 13 && y <= 29 && dx <= 36;
          const inSouthTransept = y >= 41 && y <= 57 && dx <= 31;
          return inNave || inNorthTransept || inSouthTransept;
        };
        const crossRooms = carveBspRegion(3, 3, w - 4, h - 4, {
          minLeafW: 7, minLeafH: 7, maxLeafW: 11, maxLeafH: 10,
          leafFilter: lorraineMask,
          liquidTile: () => MOAT,
          liquidChance: 0.18,
          glassChance: 0.56,
          doorChance: 0.80,
          diamondChance: 0.30,
        });
        const validCross = crossRooms.filter(r => Math.abs(r.cx - cx) > 12 || Math.abs(r.cy - 21) > 9);
        roomCount += validCross.length + 2;

        // Upper Choir Crossing Sanctum at (cx, 21)
        const ncy = 21;
        fillOctagon(cx, ncy, 12, 9, MOAT);
        fillOctagon(cx, ncy, 10, 7, WALL);
        fillOctagon(cx, ncy, 9, 6, DIAMOND);
        carveTunnel(cx, 7, cx, h - 8, 2, WALK);
        carveTunnel(10, ncy, w - 11, ncy, 2, WALK);
        carveTunnel(14, 49, w - 15, 49, 2, WALK);
        placeHorizGate(cx, ncy - 7, true, WALK);
        placeHorizGate(cx, ncy + 7, true, WALK);
        placeVertGate(cx - 10, ncy, true, WALK);
        placeVertGate(cx + 10, ncy, true, WALK);

        addProp('advent_floor_mosaic', cx, ncy + 2, { flat: true });
        addProp('nerissa_statue', cx, ncy - 2);
        addProp('jailbird_organ_shrine', cx - 4, ncy + 1);
        addProp('jailbird_organ_shrine', cx + 4, ncy + 1);
        addProp('nerissa_tuning_pillar', cx - 4, ncy - 3);
        addProp('nerissa_tuning_pillar', cx + 4, ncy - 3);
        addProp('nerissa_sound_brazier', cx - 3, ncy + 3);
        addProp('nerissa_sound_brazier', cx + 3, ncy + 3);

        // Lower Crossing Portal Hub at (cx, 49)
        fillOctagon(cx, 49, 8, 5, PLAZA);
        addProp('pan_exit_portal', cx, 50);
        addProp('nerissa_sound_brazier', cx - 4, 49);
        addProp('nerissa_sound_brazier', cx + 4, 49);

        const rNext = validCross.reduce((a, b) => (b.cx > a.cx ? b : a), validCross[0] || { cx: w - 12, cy: ncy });
        addProp('pan_transit_portal', rNext.cx, rNext.cy);
        decorateBspRooms(validCross, (r, i) => {
          if (Math.abs(r.cx - cx) <= 8 && Math.abs(r.cy - 49) <= 5) return;
          goals.push({ x: r.cx, y: r.cy });
          if (i % 3 === 0) addProp('nerissa_tuning_pillar', r.cx, r.cy);
          else if (i % 3 === 1) addProp('nerissa_sound_brazier', r.cx, r.cy);
          else addProp('advent_treasury_coffer', r.cx, r.cy);
        }, new Set([validCross.indexOf(rNext)]));

        spawn = { x: cx, y: 52 };
        mainFocus = { x: cx, y: ncy };
        altFocus = { x: rNext.cx, y: rNext.cy };
        goals.push({ x: cx, y: ncy }, { x: cx, y: 49 }, { x: rNext.cx, y: rNext.cy });
      } else {
        // tuning_fork_citadel: Iconic U-Shaped Twin-Prong Tuning Fork Silhouette around a Deep Cobalt Acoustic Canal!
        const forkMask = (x, y) => {
          const dx = Math.abs(x - cx);
          const inProngs = dx >= 12 && dx <= 36 && y >= 5 && y <= 54;
          const inBase = y >= 42 && y <= h - 5 && dx <= 35;
          const inStem = dx <= 12 && y >= 52 && y <= h - 4;
          return inProngs || inBase || inStem;
        };
        const forkRooms = carveBspRegion(3, 3, w - 4, h - 4, {
          minLeafW: 7, minLeafH: 7, maxLeafW: 11, maxLeafH: 10,
          leafFilter: forkMask,
          liquidTile: () => MOAT,
          liquidChance: 0.14,
          glassChance: 0.56,
          doorChance: 0.78,
          diamondChance: 0.30,
        });
        roomCount += forkRooms.length + 2;

        // Deep Cobalt Resonance Canal between the two prongs + Floating Sound-Bridge Sanctum!
        fillRect(cx - 11, 8, cx + 11, 41, MOAT);
        fillOctagon(cx, 25, 10, 7, WALL);
        fillOctagon(cx, 25, 9, 6, DIAMOND);
        carveTunnel(cx - 18, 25, cx + 18, 25, 2, WALK);
        carveTunnel(cx - 16, 13, cx + 16, 13, 2, WALK);
        carveTunnel(cx, 25, cx, 50, 2, WALK);
        placeVertGate(cx - 10, 25, true, WALK);
        placeVertGate(cx + 10, 25, true, WALK);
        placeHorizGate(cx, 32, true, WALK);

        addProp('advent_floor_mosaic', cx, 27, { flat: true });
        addProp('nerissa_statue', cx, 23);
        addProp('jailbird_organ_shrine', cx - 4, 25);
        addProp('jailbird_organ_shrine', cx + 4, 25);
        addProp('nerissa_tuning_pillar', cx - 4, 22);
        addProp('nerissa_tuning_pillar', cx + 4, 22);
        addProp('nerissa_sound_brazier', cx - 3, 28);
        addProp('nerissa_sound_brazier', cx + 3, 28);

        // Southern Fork Stem Arrival & Northern East Prongtip Transit
        const rStart = forkRooms.reduce((a, b) => (Math.hypot(b.cx - cx, b.cy - (h - 9)) < Math.hypot(a.cx - cx, a.cy - (h - 9)) ? b : a), forkRooms[0] || { cx, cy: h - 9 });
        const rNext = forkRooms.reduce((a, b) => (Math.hypot(b.cx - (w - 14), b.cy - 10) < Math.hypot(a.cx - (w - 14), a.cy - 10) ? b : a), forkRooms[0] || { cx: w - 14, cy: 10 });
        addProp('pan_exit_portal', rStart.cx, rStart.cy);
        addProp('pan_transit_portal', rNext.cx, rNext.cy);
        decorateBspRooms(forkRooms, (r, i) => {
          goals.push({ x: r.cx, y: r.cy });
          if (i % 3 === 0) addProp('nerissa_tuning_pillar', r.cx, r.cy);
          else if (i % 3 === 1) addProp('nerissa_sound_brazier', r.cx, r.cy);
          else addProp('advent_chain_trap', r.cx, r.cy, { flat: true });
        }, new Set([forkRooms.indexOf(rStart), forkRooms.indexOf(rNext)]));

        spawn = { x: rStart.cx, y: rStart.cy };
        mainFocus = { x: cx, y: 25 };
        altFocus = { x: rNext.cx, y: rNext.cy };
        goals.push({ x: cx, y: 25 }, { x: rStart.cx, y: rStart.cy }, { x: rNext.cx, y: rNext.cy });
      }
    }

    // =========================================================================
    // FLOOR 3: EN ADVENT PAN:$ — "THE CELL" TRI-CELLBLOCK & 5-MEMBER ESCAPE SANCTUM!
    //   West (x < 23) = Bijou Crystal Block | Center = FuwaMoco/Shiori Iron Cell | East (x > 56) = Nerissa Raven Block
    // =========================================================================
    else {
      mainFocus = { x: cx, y: cy };
      altFocus = { x: cx, y: h - 7 };

      const f3Mask = arch === 'twin_kennel_bastion'
        ? (x, y) => {
          // Iconic H-Shaped Twin Kennel Fortress (massive West Sky-Prison & East Pink-Prison towers + mid Escape Bridge!)
          const dx = Math.abs(x - cx), dy = Math.abs(y - cy);
          const inTowers = dx >= 14 && dx <= 37 && dy <= 31;
          const inBridge = dy <= 18 && dx <= 37;
          const southGate = dx <= 10 && y >= cy;
          return inTowers || inBridge || southGate;
        }
        : (arch === 'shattered_x_penitentiary'
          ? (x, y) => {
            // Bold Broken-Chain X-Wing Penitentiary (4 angled high-security wings radiating from Breakout Core!)
            const dx = Math.abs(x - cx), dy = Math.abs(y - cy);
            const onWing = Math.abs(dx - dy * 1.12) <= 14;
            const inCore = Math.hypot(dx / 26, dy / 21) <= 1.04;
            const southGate = dx <= 10 && y >= cy;
            return onWing || inCore || southGate;
          }
          : (x, y) => {
            // Monumental 8-Spur Star-Panopticon Prison (8 projecting watchtower cellblock spurs!)
            const ang = Math.atan2((y - cy) / 31, (x - cx) / 37);
            const rad = Math.hypot((x - cx) / 37, (y - cy) / 32);
            const southGate = Math.abs(x - cx) <= 10 && y >= cy;
            return rad <= 0.85 + 0.16 * Math.cos(ang * 8) || southGate;
          });

      // Dense 1-tile-walled Tri-Cellblock Outer Districts sculpted cleanly by f3Mask — ALL 3F variations use Prison Iron Bars (BARS)!
      const wRooms = carveBspRegion(3, 3, 21, h - 4, {
        minLeafW: 7, minLeafH: 7, maxLeafW: 11, maxLeafH: 10,
        leafFilter: f3Mask,
        liquidTile: () => STARWATER,
        liquidChance: 0.18,
        glassChance: 0.78,
        windowTile: () => (rng() < 0.72 ? BARS : GLASS),
        doorChance: 0.82,
        pillarChance: 0.28,
      });
      const eRooms = carveBspRegion(59, 3, w - 4, h - 4, {
        minLeafW: 7, minLeafH: 7, maxLeafW: 11, maxLeafH: 10,
        leafFilter: f3Mask,
        liquidTile: () => MOAT,
        liquidChance: 0.18,
        glassChance: 0.78,
        windowTile: () => (rng() < 0.72 ? BARS : GLASS),
        doorChance: 0.82,
        pillarChance: 0.28,
      });
      const nRooms = arch === 'twin_kennel_bastion' ? [] : carveBspRegion(21, 3, 59, cy - 15, {
        minLeafW: 7, minLeafH: 7, maxLeafW: 11, maxLeafH: 10,
        leafFilter: f3Mask,
        liquidTile: (rx) => rx < cx ? STARWATER : MOAT,
        liquidChance: 0.14,
        glassChance: 0.90,
        windowTile: BARS,
        doorChance: 0.82,
      });
      const sRooms = carveBspRegion(21, cy + 15, 59, h - 4, {
        minLeafW: 7, minLeafH: 7, maxLeafW: 11, maxLeafH: 10,
        leafFilter: f3Mask,
        liquidTile: (rx) => rx < cx ? STARWATER : MOAT,
        liquidChance: 0.14,
        glassChance: 0.90,
        windowTile: BARS,
        doorChance: 0.82,
      });
      roomCount += wRooms.length + eRooms.length + nRooms.length + sRooms.length;

      // Crisp 1-tile cellblock gates joining West/East/North/South blocks!
      for (const gy of [10, 17, h - 18, h - 11]) {
        if (isWalkable(get(19, gy)) && isWalkable(get(23, gy))) {
          set(20, gy, FLOOR); set(22, gy, FLOOR);
          placeVertGate(21, gy, false, FLOOR);
        }
        if (isWalkable(get(57, gy)) && isWalkable(get(61, gy))) {
          set(58, gy, FLOOR); set(60, gy, FLOOR);
          placeVertGate(59, gy, false, FLOOR);
        }
      }

      // Decorate all 3 Cellblocks with authentic member props!
      decorateBspRooms(wRooms, (r, i) => {
        goals.push({ x: r.cx, y: r.cy });
        if (i % 4 === 0) addProp('pebble_crystal_shrine', r.cx, r.cy);
        else if (i % 4 === 1) addProp('bijou_crystal_blade', r.cx, r.cy);
        else if (i % 4 === 2) addProp('bijou_gem_brazier', r.cx, r.cy);
        else addProp('advent_chain_trap', r.cx, r.cy, { flat: true });
      });
      decorateBspRooms(eRooms, (r, i) => {
        goals.push({ x: r.cx, y: r.cy });
        if (i % 4 === 0) addProp('jailbird_organ_shrine', r.cx, r.cy);
        else if (i % 4 === 1) addProp('nerissa_tuning_pillar', r.cx, r.cy);
        else if (i % 4 === 2) addProp('nerissa_sound_brazier', r.cx, r.cy);
        else addProp('advent_chain_trap', r.cx, r.cy, { flat: true });
      });
      decorateBspRooms([...nRooms, ...sRooms], (r, i) => {
        if (Math.abs(r.cx - cx) <= 8 && r.cy >= h - 12) return;
        goals.push({ x: r.cx, y: r.cy });
        if (i % 4 === 0) addProp('fuwamoco_cell_shackle', r.cx, r.cy);
        else if (i % 4 === 1) addProp('fuwamoco_twin_brazier', r.cx, r.cy);
        else if (i % 4 === 2) addProp('advent_treasury_coffer', r.cx, r.cy);
        else addProp('advent_chain_trap', r.cx, r.cy, { flat: true });
      });

      // OCTAGONAL Guard Promenade + Tight 2-Tile Split Abyssal Moat (West Starwater / East Cobalt Moat)
      fillOctagon(cx, cy, 21, 16, FLOOR);
      for (let y = cy - 15; y <= cy + 15; y++) {
        for (let x = cx - 19; x <= cx + 19; x++) {
          if (!inB(x, y)) continue;
          const ax = Math.abs(x - cx) / 19, ay = Math.abs(y - cy) / 15;
          if (ax <= 1.0 && ay <= 1.0 && (ax + ay) <= 1.46) {
            set(x, y, x < cx ? STARWATER : MOAT);
          }
        }
      }
      for (const gy of [cy - 8, cy, cy + 8]) {
        if (isWalkable(get(19, gy))) {
          set(20, gy, FLOOR); set(22, gy, FLOOR);
          if (gy === cy) set(21, gy, WALK);
          else placeVertGate(21, gy, false, FLOOR);
        }
        if (isWalkable(get(61, gy))) {
          set(58, gy, FLOOR); set(60, gy, FLOOR);
          if (gy === cy) set(59, gy, WALK);
          else placeVertGate(59, gy, false, FLOOR);
        }
      }

      // Helper: Populate the Tight 5-Member Advent Breakout Sanctum (ALL 5 50px SD Statues + Rune Shrine, ZERO clipping!)
      const populateFiveMemberSanctum = () => {
        addProp('advent_floor_mosaic', cx, cy + 3, { flat: true });
        addProp('advent_rune_shrine', cx, cy + 1);
        // Royal Semicircle of ALL 5 EN Advent 50px SD Statues!
        addProp('shiori_statue', cx, cy - 4);
        addProp('fuwawa_statue', cx - 3, cy - 3);
        addProp('mococo_statue', cx + 3, cy - 3);
        addProp('bijou_statue', cx - 6, cy - 1);
        addProp('nerissa_statue', cx + 6, cy - 1);
        // Mascot Shrines & Twin Shackles/Braziers (framed cleanly inside 2x closeup!)
        addProp('pebble_crystal_shrine', cx - 6, cy + 2);
        addProp('jailbird_organ_shrine', cx + 6, cy + 2);
        addProp('pero_ruffian_shrine', cx - 4, cy + 4);
        addProp('fuwamoco_cell_shackle', cx + 4, cy + 4);
        addProp('bijou_gem_brazier', cx - 5, cy - 4);
        addProp('nerissa_sound_brazier', cx + 5, cy - 4);
        addProp('fuwamoco_twin_brazier', cx - 3, cy + 2);
        addProp('fuwamoco_twin_brazier', cx + 3, cy + 2);
      };

      // Multi-Layered High-Security Octagonal Breakout Core + 4 Contraband Lockup Cells!
      fillOctagon(cx, cy, 17, 13, WALL);
      fillOctagon(cx, cy, 16, 12, FLOOR);
      fillOctagon(cx, cy, 11, 8, WALL);
      fillOctagon(cx, cy, 10, 7, arch === 'twin_kennel_bastion' ? PLAZA : DIAMOND);
      fillRect(cx - 1, cy - 6, cx + 1, cy + 6, WALK);
      fillRect(cx - 9, cy - 1, cx + 9, cy + 1, WALK);

      const lockups = [
        { x0: cx - 14, y0: cy - 6, x1: cx - 12, y1: cy - 3, door: [cx - 13, cy - 2] },
        { x0: cx + 12, y0: cy - 6, x1: cx + 14, y1: cy - 3, door: [cx + 13, cy - 2] },
        { x0: cx - 14, y0: cy + 3, x1: cx - 12, y1: cy + 6, door: [cx - 13, cy + 2] },
        { x0: cx + 12, y0: cy + 3, x1: cx + 14, y1: cy + 6, door: [cx + 13, cy + 2] },
      ];
      roomCount += 5;
      for (const v of lockups) {
        fillRect(v.x0 - 1, v.y0 - 1, v.x1 + 1, v.y1 + 1, WALL);
        fillRect(v.x0, v.y0, v.x1, v.y1, PLAZA);
        // Iron prison cell bars along the corridor-facing side of EVERY contraband lockup cell!
        const barY = v.door[1];
        for (let bx = v.x0; bx <= v.x1; bx++) {
          if (bx !== v.door[0]) set(bx, barY, BARS);
        }
        const barSideX = v.x0 < cx ? v.x1 + 1 : v.x0 - 1;
        for (let by = v.y0 + 1; by <= v.y1 - 1; by++) {
          if (get(barSideX, by) === WALL) set(barSideX, by, BARS);
        }
        const vcx = Math.floor((v.x0 + v.x1) / 2), vcy = Math.floor((v.y0 + v.y1) / 2);
        addProp('advent_treasury_coffer', vcx, vcy - 1);
        addProp('fuwamoco_cell_shackle', vcx, vcy + 1);
        placeHorizGate(v.door[0], v.door[1], false, FLOOR);
        goals.push({ x: vcx, y: vcy });
      }

      // Heavy Iron Prison Bar Bays (감옥 창살) wrapping Inner 5-Member Escape Sanctum & Outer Watch Wall across ALL 3F variations!
      for (const gx of [cx - 6, cx - 5, cx - 4, cx - 3, cx + 3, cx + 4, cx + 5, cx + 6]) {
        if (get(gx, cy - 8) === WALL) set(gx, cy - 8, BARS);
        if (get(gx, cy + 8) === WALL) set(gx, cy + 8, BARS);
        if (get(gx, cy - 13) === WALL) set(gx, cy - 13, BARS);
        if (get(gx, cy + 13) === WALL) set(gx, cy + 13, BARS);
      }
      for (const gy of [cy - 4, cy - 3, cy + 3, cy + 4]) {
        if (get(cx - 11, gy) === WALL) set(cx - 11, gy, BARS);
        if (get(cx + 11, gy) === WALL) set(cx + 11, gy, BARS);
      }
      for (const gy of [cy - 6, cy - 5, cy + 5, cy + 6]) {
        if (get(cx - 17, gy) === WALL) set(cx - 17, gy, BARS);
        if (get(cx + 17, gy) === WALL) set(cx + 17, gy, BARS);
      }

      // 4 Cardinal Prison Drawbridges + Double Reinforced Cell Gates flanked by Iron Prison Bars!
      carveTunnel(cx, cy - 16, cx, cy + 16, 1, WALK);
      carveTunnel(cx - 21, cy, cx + 21, cy, 1, WALK);
      for (const dy of [cy - 15, cy - 14, cy + 14, cy + 15]) {
        set(cx - 1, dy, BRIDGE); set(cx, dy, BRIDGE); set(cx + 1, dy, BRIDGE);
      }
      for (const dx of [cx - 19, cx - 18, cx + 18, cx + 19]) {
        set(dx, cy - 1, BRIDGE); set(dx, cy, BRIDGE); set(dx, cy + 1, BRIDGE);
      }
      for (const dy of [cy - 13, cy - 8, cy + 8, cy + 13]) placeHorizGate(cx, dy, true, WALK, BARS);
      for (const dx of [cx - 17, cx - 11, cx + 11, cx + 17]) placeVertGate(dx, cy, true, WALK, BARS);

      populateFiveMemberSanctum();
      goals.push({ x: cx, y: cy });

      // Clean Barrier Seam where West STARWATER meets East MOAT at x = cx!
      for (let y = 3; y < h - 3; y++) {
        if (get(cx - 1, y) === STARWATER && get(cx, y) === MOAT) set(cx, y, WALL);
      }

      // South Octagonal Arrival & Direct Pandemonium Escape Watchhouse (< exit_pandemonium)
      fillOctagon(cx, h - 7, 7, 4, WALL);
      fillOctagon(cx, h - 7, 6, 3, PLAZA);
      carveTunnel(cx, cy + 14, cx, h - 8, 1, WALK);
      placeHorizGate(cx, h - 11, true, WALK, BARS);
      addProp('pan_exit_portal', cx, h - 7);
      addProp('fuwamoco_twin_brazier', cx - 3, h - 7);
      addProp('fuwamoco_twin_brazier', cx + 3, h - 7);
      spawn = { x: cx, y: h - 6 };
      goals.push({ x: cx, y: h - 7 });
      roomCount += 1;
    }

    const ensureOpen = (pt) => { if (!isWalkable(get(pt.x, pt.y))) set(pt.x, pt.y, PLAZA); };
    ensureOpen(spawn);
    for (const g of goals) ensureOpen(g);

    // Strictly eliminate ALL 8-way roguelike diagonal wall leaks ([B, !B / !B, B]) so every wall/glass/bars
    // seam is strictly 4-connected (impossible to diagonally squeeze past prison walls or octagon bevels!).
    const sealDiagonalWallLeaks = () => {
      const protectedSet = new Set([`${spawn.x},${spawn.y}`]);
      for (const g of goals) protectedSet.add(`${g.x},${g.y}`);
      for (const p of props) protectedSet.add(`${p.x},${p.y}`);
      const nearDoor = (x, y) => (
        get(x - 1, y) === DOOR || get(x + 1, y) === DOOR ||
        get(x, y - 1) === DOOR || get(x, y + 1) === DOOR ||
        get(x - 1, y - 1) === DOOR || get(x + 1, y - 1) === DOOR ||
        get(x - 1, y + 1) === DOOR || get(x + 1, y + 1) === DOOR
      );
      const wallScore = (x, y) => {
        const t = get(x, y);
        let s = 0;
        if (protectedSet.has(`${x},${y}`)) s -= 1000;
        if (t === DOOR || t === BRIDGE) s -= 800;
        if (nearDoor(x, y)) s -= 400;
        if (t === WALK) s -= 200;
        if (t === DIAMOND) s -= 60;
        if (t === PLAZA) s -= 30;
        if (isLiquid(t)) s += 20;
        s += Math.hypot(x - cx, y - cy) * 0.5;
        return s;
      };
      for (let pass = 0; pass < 10; pass++) {
        let changed = 0;
        for (let y = 2; y < h - 3; y++) {
          for (let x = 2; x < w - 3; x++) {
            const b00 = isBarrier(get(x, y));
            const b10 = isBarrier(get(x + 1, y));
            const b01 = isBarrier(get(x, y + 1));
            const b11 = isBarrier(get(x + 1, y + 1));
            let c1 = null, c2 = null;
            if (b00 && b11 && !b10 && !b01) { c1 = [x + 1, y]; c2 = [x, y + 1]; }
            else if (b10 && b01 && !b00 && !b11) { c1 = [x, y]; c2 = [x + 1, y + 1]; }
            if (c1 && c2) {
              const s1 = wallScore(c1[0], c1[1]);
              const s2 = wallScore(c2[0], c2[1]);
              const [fx, fy] = s1 >= s2 ? c1 : c2;
              if (get(fx, fy) !== DOOR) {
                set(fx, fy, WALL);
                changed++;
              }
            }
          }
        }
        if (!changed) break;
      }
    };

    sealDiagonalWallLeaks();

    const runBfs = () => {
      const vis = new Uint8Array(w * h);
      const q = [spawn.x, spawn.y];
      vis[spawn.y * w + spawn.x] = 1;
      for (let qi = 0; qi < q.length; qi += 2) {
        const x = q[qi], y = q[qi + 1];
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx, ny = y + dy;
          if (nx < 2 || ny < 2 || nx >= w - 2 || ny >= h - 2) continue;
          const idx = ny * w + nx;
          if (!vis[idx] && isWalkable(cells[idx])) {
            vis[idx] = 1;
            q.push(nx, ny);
          }
        }
      }
      return vis;
    };

    let vis = runBfs();
    for (const g of goals) {
      if (!vis[g.y * w + g.x]) {
        carveOrth(spawn.x, spawn.y, g.x, g.y, 1, FLOOR);
        vis = runBfs();
      }
    }
    // Re-seal any diagonal wall corner created by emergency tunnel or pocket sealing, then re-verify BFS!
    for (let y = 2; y < h - 2; y++) {
      for (let x = 2; x < w - 2; x++) {
        const idx = y * w + x;
        if (!vis[idx] && isWalkable(cells[idx])) cells[idx] = WALL;
      }
    }
    sealDiagonalWallLeaks();
    vis = runBfs();
    for (let y = 2; y < h - 2; y++) {
      for (let x = 2; x < w - 2; x++) {
        const idx = y * w + x;
        if (!vis[idx] && isWalkable(cells[idx])) cells[idx] = WALL;
      }
    }
    sealDiagonalWallLeaks();
    vis = runBfs();
    const valid = goals.every(g => vis[g.y * w + g.x] === 1);
    const cleanProps = props.filter(p => p.allowOnWall || isWalkable(get(p.x, p.y)));

    // Strictly audit EVERY door for 0px-sealed wall jambs!
    let doors = 0;
    for (let y = 2; y < h - 2; y++) {
      for (let x = 2; x < w - 2; x++) {
        if (cells[y * w + x] === DOOR) {
          const nB = isBarrier(get(x, y - 1)), sB = isBarrier(get(x, y + 1));
          const wB = isBarrier(get(x - 1, y)), eB = isBarrier(get(x + 1, y));
          const nW = isWalkable(get(x, y - 1)), sW = isWalkable(get(x, y + 1));
          const wW = isWalkable(get(x - 1, y)), eW = isWalkable(get(x + 1, y));
          const horizFront = wB && eB && nW && sW && !isBarrier(get(x - 1, y + 1)) && !isBarrier(get(x + 1, y + 1));
          const vertClean = nB && sB && wW && eW
            && !isBarrier(get(x - 1, y - 1)) && !isBarrier(get(x + 1, y - 1))
            && !isBarrier(get(x - 1, y + 1)) && !isBarrier(get(x + 1, y + 1));
          if (horizFront || vertClean) {
            doors++;
          } else {
            cells[y * w + x] = FLOOR;
          }
        }
      }
    }

    return {
      seed: String(seedStr || 'advent-01'),
      floor: fl,
      archetype: arch,
      archetypeLabel: archObj.label,
      w, h, cells, props: cleanProps,
      spawn, mainFocus, altFocus, goals, doors, rooms: roomCount, valid,
    };
  }

  return {
    WALL, FLOOR, PLAZA, WALK, DIAMOND, GLASS, DOOR, STARWATER, MOAT, BRIDGE, BARS,
    FLOOR_ARCHETYPES, generate, isWalkable, isLiquid, isBarrier,
  };
})();
