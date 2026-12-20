// EN Pandemonium I — EN Promise (1-3F · FULL 80x70 DCSS PANDEMONIUM HIGH-DENSITY SCALE · 1 Rune)
// Authentic DCSS 0.34.1 Pandemonium dense multi-chamber architecture (24-36 tight rooms per floor, no empty hollow slabs):
//   - 1F IRyS (80x70):    layout_pan_divisions_a (4 BSP dense quadrants + layered central octagon)
//                         / mnoleg_prism_citadel (dense outer labyrinth + double-ring prism vault)
//                         / nephilim_split_nave (starwater grand canal + dense twin cloister wings)
//   - 2F Kronii (80x70):  kronii_clockface_ring (12 walled hour chambers + 4 outer corner gear districts + inner core)
//                         / pan_chrono_city (authentic layout_stronghold / layout_city dense 25+ ward stronghold)
//                         / hourglass_sanctum (subdivided twin-bulb chambers + flanking multi-room gear vaults)
//   - 3F Pan:$ (80x70):   TRUE TRI-REALM SPLIT (West IRyS Nephilim · Center Baelz Chaos · East Kronii Clockwork)
//                         with 22+ tight outer BSP chambers encircling a Cerebov-style multi-layered Boss Citadel
//                         (outer ring corridor + 4 corner treasury vaults + double gates + compact pillared 19x13 Rune Sanctum)!
window.HoloEnPromise = (() => {
  const WALL = 0, FLOOR = 1, PLAZA = 2, WALK = 3, DIAMOND = 4, GLASS = 5, DOOR = 6, STARWATER = 7, MOAT = 8, BRIDGE = 9;

  const FLOOR_ARCHETYPES = {
    1: [
      { id: 'pan_divisions_cathedral', label: 'IRyS 4분면 30실 네피림 대미궁 (80×70 · layout_pan_divisions_a)' },
      { id: 'mnoleg_prism_citadel', label: '글로잉 프리즘 이중 성채 & 외곽 미궁 (80×70 · pan.des Mnoleg)' },
      { id: 'nephilim_split_nave', label: '희망·절망 쌍익 회랑 & 별빛 수로 (80×70 · Twin Cloisters)' },
    ],
    2: [
      { id: 'kronii_clockface_ring', label: '크로니 12시 독립 시계실 & 외곽 톱니 구역 (80×70 · 12-Chamber Dial)' },
      { id: 'pan_chrono_city', label: '영원 시계탑 고밀도 구획 도시 (80×70 · layout_stronghold)' },
      { id: 'hourglass_sanctum', label: '모래시계 다실 회랑 & 유리 협곡 (80×70 · Hourglass Labyrinth)' },
    ],
    3: [
      { id: 'promise_tri_citadel', label: 'EN Promise 삼위일체 24+실 & 다층 대성채 (80×70 · Pan:$ · 1룬)' },
      { id: 'cerebov_chaos_arena', label: '벨즈 체레보브풍 이중 성벽 요새 (80×70 · pan.des Cerebov)' },
      { id: 'pan_clockwork_nexus', label: '시공·혼돈 팔각 다층 넥서스 요새 (80×70 · Pan:$ · 1룬)' },
    ],
  };

  function hashStr(str) {
    let h = 2166136261 >>> 0;
    const s = String(str || 'promise-01');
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

  function valueNoise2D(x, y, seed) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const h2 = (ix, iy) => {
      let h = Math.imul(ix + 374761393, 668265263) ^ Math.imul(iy + 1274126177, 2246822519) ^ Math.imul(seed, 3266489917);
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    };
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return (a + (b - a) * u) + ((c + (d - c) * u) - (a + (b - a) * u)) * v;
  }

  function fbm(x, y, seed) {
    return 0.58 * valueNoise2D(x, y, seed)
      + 0.28 * valueNoise2D(x * 2.07 + 7.1, y * 2.07 - 3.4, seed ^ 0x9e3779b9)
      + 0.14 * valueNoise2D(x * 4.13 - 2.2, y * 4.13 + 9.5, seed ^ 0x85ebca6b);
  }

  function isWalkable(t) {
    return t === FLOOR || t === PLAZA || t === WALK || t === DIAMOND || t === DOOR || t === BRIDGE;
  }

  function isLiquid(t) {
    return t === STARWATER || t === MOAT;
  }

  function isBarrier(t) {
    return t === WALL || t === GLASS;
  }

  function generate(seedStr = 'promise-01', floor = 1, forceArch = '') {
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
            else if (cur === WALL || cur === GLASS) set(nx, ny, walkTile);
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
    // perpendicular cells are walkable, horizontal doors have front-facing walls on BOTH left & right,
    // and vertical doors have clean 1-tile vertical piers on top & bottom!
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

    const placeHorizGate = (x, y, glassFlank = false, floorTile = WALK) => {
      set(x - 1, y, WALL); set(x + 1, y, WALL);
      if (glassFlank) { set(x - 2, y, GLASS); set(x + 2, y, GLASS); }
      for (const fx of [x - 1, x, x + 1]) {
        if (isBarrier(get(fx, y - 1))) set(fx, y - 1, FLOOR);
        if (isBarrier(get(fx, y + 1))) set(fx, y + 1, FLOOR);
      }
      set(x, y - 1, floorTile); set(x, y + 1, floorTile);
      return placeCleanDoor(x, y);
    };

    const placeVertGate = (x, y, glassFlank = false, floorTile = WALK) => {
      set(x, y - 1, WALL); set(x, y + 1, WALL);
      if (glassFlank) { set(x, y - 2, GLASS); set(x, y + 2, GLASS); }
      for (const fy of [y - 1, y, y + 1]) {
        if (isBarrier(get(x - 1, fy))) set(x - 1, fy, FLOOR);
        if (isBarrier(get(x + 1, fy))) set(x + 1, fy, FLOOR);
      }
      set(x - 1, y, floorTile); set(x + 1, y, floorTile);
      return placeCleanDoor(x, y);
    };

    // =========================================================================
    // DCSS OMNIGRID / BSP HIGH-DENSITY TIGHT-CHAMBER SUBDIVIDER!
    // Packs any rectangular zone with cozy 5x5..11x9 rooms separated by crisp
    // 1-tile walls, prism-glass sightlines, mini pools, pillars & clean doors!
    // =========================================================================
    const carveBspRegion = (bx0, by0, bx1, by1, opts = {}) => {
      const {
        minLeafW = 8,
        minLeafH = 7,
        maxLeafW = 13,
        maxLeafH = 11,
        avoidBoxes = [],
        leafFilter = null,
        liquidTile = () => STARWATER,
        liquidChance = 0.20,
        glassChance = 0.42,
        doorChance = 0.72,
        pillarChance = 0.30,
        diamondChance = 0.25,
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
        if (!mustSplit && rng() < 0.22) {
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
          splitNode(sx, y0, x1, y1, depth + 1); // shared 1-tile wall at sx!
        } else {
          const sy = rInt(y0 + minLeafH - 1, y1 - minLeafH + 1);
          splitNode(x0, y0, x1, sy, depth + 1);
          splitNode(x0, sy, x1, y1, depth + 1); // shared 1-tile wall at sy!
        }
      };

      splitNode(bx0, by0, bx1, by1, 0);

      const rooms = [];
      for (const lf of leaves) {
        // Interior floor bounds inside the shared 1-tile wall shell
        const ix0 = lf.x0 + 1, iy0 = lf.y0 + 1, ix1 = lf.x1 - 1, iy1 = lf.y1 - 1;
        const rw = ix1 - ix0 + 1, rh = iy1 - iy0 + 1;
        if (rw < 4 || rh < 4) continue;
        if (overlapsAny(lf.x0, lf.y0, lf.x1, lf.y1, 1)) continue;

        const rcx = Math.floor((ix0 + ix1) / 2);
        const rcy = Math.floor((iy0 + iy1) / 2);
        if (leafFilter && !leafFilter(rcx, rcy, lf)) continue;
        const fRoll = rng();
        const floorType = fRoll < diamondChance ? DIAMOND : (fRoll < diamondChance + plazaChance ? PLAZA : FLOOR);

        // Keep 1-tile solid shell, carve cozy room interior
        fillRect(lf.x0, lf.y0, lf.x1, lf.y1, WALL);
        fillRect(ix0, iy0, ix1, iy1, FLOOR);
        if (rw >= 6 && rh >= 5) {
          fillRect(ix0 + 1, iy0 + 1, ix1 - 1, iy1 - 1, floorType);
        } else {
          fillRect(ix0, iy0, ix1, iy1, floorType);
        }

        // Occasional chamfered corner walls (cozy octagonal room feel) or interior pillars
        if (rw >= 7 && rh >= 6 && rng() < pillarChance) {
          if (rng() < 0.5) {
            set(ix0, iy0, WALL); set(ix1, iy0, WALL);
            set(ix0, iy1, WALL); set(ix1, iy1, WALL);
          } else if (rw >= 8 && rh >= 7) {
            set(ix0 + 1, iy0 + 1, WALL); set(ix1 - 1, iy0 + 1, WALL);
            set(ix0 + 1, iy1 - 1, WALL); set(ix1 - 1, iy1 - 1, WALL);
          }
        }

        // Occasional compact 2x2 or 3x2 reflecting water basin with stepping stone
        if (rw >= 7 && rh >= 6 && rng() < liquidChance) {
          const lt = typeof liquidTile === 'function' ? liquidTile(rcx, rcy) : liquidTile;
          fillRect(rcx - 1, rcy - 1, rcx + 1, rcy + 1, lt);
          set(rcx, rcy, BRIDGE);
        }

        rooms.push({ x0: ix0, y0: iy0, x1: ix1, y1: iy1, wx0: lf.x0, wy0: lf.y0, wx1: lf.x1, wy1: lf.y1, cx: rcx, cy: rcy, rw, rh });
      }

      // Connect adjacent rooms directly through shared 1-tile walls with clean arched doors + prism glass!
      for (let i = 0; i < rooms.length; i++) {
        for (let j = i + 1; j < rooms.length; j++) {
          const a = rooms[i], b = rooms[j];
          // Shared vertical wall (a is west of b, a.wx1 === b.wx0)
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
              if (rng() < glassChance && oy1 - oy0 >= 4) {
                if (get(wallX, oy0) === WALL && get(wallX, oy0) !== DOOR) set(wallX, oy0, GLASS);
                if (get(wallX, oy1) === WALL && get(wallX, oy1) !== DOOR) set(wallX, oy1, GLASS);
              }
            }
          }
          // Shared horizontal wall (a is north of b, a.wy1 === b.wy0)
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
              if (rng() < glassChance && ox1 - ox0 >= 4) {
                if (get(ox0, wallY) === WALL && get(ox0, wallY) !== DOOR) set(ox0, wallY, GLASS);
                if (get(ox1, wallY) === WALL && get(ox1, wallY) !== DOOR) set(ox1, wallY, GLASS);
              }
            }
          }
        }
      }

      // Guarantee region connectivity between all carved rooms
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

    // Populate cozy props inside BSP rooms without crowding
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
    // FLOOR 1: IRyS's NEPHILIM HOPE & DESPAIR CATHEDRAL (80x70 · 28-36 ROOMS!)
    // =========================================================================
    if (fl === 1) {
      if (arch === 'pan_divisions_cathedral') {
        // Authentic DCSS layout_pan_divisions_a with NON-RECTANGULAR Gothic Star-Cross Cathedral Silhouette!
        // Recessed diagonal corners + proud N/S/W/E transepts + exact 1-tile walls + central octagonal moat!
        const cathedralMask = (x, y) => {
          const nx = Math.abs(x - cx) / 36, ny = Math.abs(y - cy) / 31;
          return (nx + ny <= 1.32) || (nx <= 0.44 && ny <= 1.0) || (ny <= 0.42 && nx <= 1.0);
        };
        const quadBounds = [
          { x0: 3, y0: 3, x1: cx, y1: cy },         // NW (shares exact 1-tile wall at cx & cy)
          { x0: cx, y0: 3, x1: w - 4, y1: cy },     // NE
          { x0: 3, y0: cy, x1: cx, y1: h - 4 },     // SW
          { x0: cx, y0: cy, x1: w - 4, y1: h - 4 }, // SE
        ];

        const quadRooms = [];
        for (let qi = 0; qi < quadBounds.length; qi++) {
          const qb = quadBounds[qi];
          const qrs = carveBspRegion(qb.x0, qb.y0, qb.x1, qb.y1, {
            minLeafW: 8, minLeafH: 7, maxLeafW: 11, maxLeafH: 10,
            avoidBoxes: [],
            leafFilter: cathedralMask,
            liquidTile: () => STARWATER,
            liquidChance: 0.22,
            glassChance: 0.45,
            doorChance: 0.78,
            pillarChance: 0.35,
            diamondChance: qi % 2 === 1 ? 0.35 : 0.18,
            plazaChance: 0.40,
          });
          quadRooms.push(qrs);
          roomCount += qrs.length;

          // Feature room cleanly placed inside each sculpted quadrant wing (well clear of central cathedral!)
          const targetX = qi % 2 === 0 ? 20 : w - 21;
          const targetY = qi < 2 ? 16 : h - 17;
          let featIdx = 0, bestD = 1e9;
          for (let i = 0; i < qrs.length; i++) {
            if (Math.abs(qrs[i].cx - cx) <= 14 && Math.abs(qrs[i].cy - cy) <= 11) continue;
            const d = Math.hypot(qrs[i].cx - targetX, qrs[i].cy - targetY);
            if (d < bestD) { bestD = d; featIdx = i; }
          }
          const fr = qrs[featIdx];
          if (fr) {
            fillRect(fr.x0, fr.y0, fr.x1, fr.y1, qi % 2 === 0 ? PLAZA : DIAMOND);
            goals.push({ x: fr.cx, y: fr.cy });
            if (qi === 0) {
              addProp('bloom_gloom_shrine', fr.cx, fr.cy);
              addProp('nephilim_brazier', fr.cx - 2, fr.cy - 1);
              addProp('nephilim_brazier', fr.cx + 2, fr.cy - 1);
              altFocus = { x: fr.cx, y: fr.cy };
            } else if (qi === 1) {
              addProp('pan_transit_portal', fr.cx, fr.cy);
              addProp('irys_crystal_pillar', fr.cx - 2, fr.cy - 1);
              addProp('irys_crystal_pillar', fr.cx + 2, fr.cy - 1);
            } else if (qi === 2) {
              addProp('pan_exit_portal', fr.cx, fr.cy);
              addProp('nephilim_brazier', fr.cx - 2, fr.cy + 1);
              addProp('nephilim_brazier', fr.cx + 2, fr.cy + 1);
              spawn = { x: fr.cx, y: Math.min(fr.y1, fr.cy + 1) };
            } else {
              addProp('promise_treasury_coffer', fr.cx - 1, fr.cy);
              addProp('promise_treasury_coffer', fr.cx + 1, fr.cy);
              addProp('chaos_warp_trap', fr.cx, fr.cy + 2, { flat: true });
            }
          }

          decorateBspRooms(qrs, (r, idx) => {
            if (Math.abs(r.cx - cx) <= 15 && Math.abs(r.cy - cy) <= 12) return;
            goals.push({ x: r.cx, y: r.cy });
            if (idx % 3 === 0) addProp('irys_crystal_pillar', r.cx, r.cy);
            else if (idx % 3 === 1) addProp('nephilim_brazier', r.cx, r.cy);
            else if (r.rw >= 6 && r.rh >= 5) addProp('chaos_warp_trap', r.cx, r.cy, { flat: true });
          }, new Set([featIdx]));
        }

        // Exact 1-tile dividing walls between quadrants with clean gated doorways!
        for (let y = 3; y <= h - 4; y++) if (Math.abs(y - cy) > 12) set(cx, y, WALL);
        for (let x = 3; x <= w - 4; x++) if (Math.abs(x - cx) > 15) set(x, cy, WALL);
        for (const gy of [9, 17, h - 18, h - 10]) {
          if (isWalkable(get(cx - 2, gy)) && isWalkable(get(cx + 2, gy))) {
            set(cx - 1, gy, FLOOR); set(cx + 1, gy, FLOOR);
            placeVertGate(cx, gy, false, WALK);
          }
        }
        for (const gx of [10, 19, w - 20, w - 11]) {
          if (isWalkable(get(gx, cy - 2)) && isWalkable(get(gx, cy + 2))) {
            set(gx, cy - 1, FLOOR); set(gx, cy + 1, FLOOR);
            placeHorizGate(gx, cy, false, WALK);
          }
        }

        // Continuous 2-tile Outer Cloister Promenade hugging the Central Starwater Moat (ZERO thick black wall gap!)
        fillOctagon(cx, cy, 15, 12, FLOOR);
        fillOctagon(cx, cy, 13, 10, STARWATER);
        fillOctagon(cx, cy, 11, 8, WALL);
        fillOctagon(cx, cy, 10, 7, PLAZA);
        fillOctagon(cx, cy, 6, 4, DIAMOND);
        roomCount += 1;

        // 4 Gothic Corner Buttresses inside the Cathedral creating cozy alcoves!
        for (const [bx, by] of [[cx - 7, cy - 4], [cx + 7, cy - 4], [cx - 7, cy + 4], [cx + 7, cy + 4]]) {
          set(bx, by, WALL);
        }
        for (const gx of [cx - 4, cx - 3, cx + 3, cx + 4]) {
          if (get(gx, cy - 8) === WALL) set(gx, cy - 8, GLASS);
          if (get(gx, cy + 8) === WALL) set(gx, cy + 8, GLASS);
        }
        // 4 Cardinal Starwater Drawbridges linking directly onto the Outer Promenade & surrounding rooms!
        for (const dy of [cy - 11, cy - 10, cy - 9, cy + 9, cy + 10, cy + 11]) {
          for (const bx of [cx - 1, cx, cx + 1]) {
            if (isLiquid(get(bx, dy))) set(bx, dy, BRIDGE);
            else if (bx === cx) set(bx, dy, WALK);
          }
        }
        for (const dx of [cx - 14, cx - 13, cx - 12, cx + 12, cx + 13, cx + 14]) {
          for (const by of [cy - 1, cy, cy + 1]) {
            if (isLiquid(get(dx, by))) set(dx, by, BRIDGE);
            else if (by === cy) set(dx, by, WALK);
          }
        }
        // Clean doorway connections straight from Promenade into North/South/West/East quadrant halls!
        set(cx, cy - 12, WALK); set(cx, cy + 12, WALK);
        set(cx - 15, cy, WALK); set(cx + 15, cy, WALK);
        placeHorizGate(cx, cy - 8, true, WALK);
        placeHorizGate(cx, cy + 8, true, WALK);
        placeVertGate(cx - 11, cy, true, WALK);
        placeVertGate(cx + 11, cy, true, WALK);

        addProp('promise_floor_mosaic', cx, cy + 2, { flat: true });
        addProp('irys_statue', cx, cy - 2);
        addProp('bloom_gloom_shrine', cx - 5, cy);
        addProp('bloom_gloom_shrine', cx + 5, cy);
        addProp('irys_crystal_pillar', cx - 5, cy - 3);
        addProp('irys_crystal_pillar', cx + 5, cy - 3);
        addProp('nephilim_brazier', cx - 3, cy + 3);
        addProp('nephilim_brazier', cx + 3, cy + 3);
        addProp('chaos_warp_trap', cx, cy + 5, { flat: true });
        mainFocus = { x: cx, y: cy };
        goals.push({ x: cx, y: cy });
      } else if (arch === 'mnoleg_prism_citadel') {
        // Authentic pan.des Mnoleg Glowing Prism Labyrinth — Non-Rectangular 5-Lobe Crystal Star Silhouette!
        const starMask = (x, y) => {
          const ang = Math.atan2((y - cy) / 30, (x - cx) / 35);
          const rad = Math.hypot((x - cx) / 36, (y - cy) / 31);
          return rad <= 0.84 + 0.18 * Math.cos(ang * 5 + 0.35);
        };
        const outerRooms = carveBspRegion(3, 3, w - 4, h - 4, {
          minLeafW: 8, minLeafH: 7, maxLeafW: 11, maxLeafH: 10,
          avoidBoxes: [],
          leafFilter: starMask,
          liquidTile: () => STARWATER,
          liquidChance: 0.24,
          glassChance: 0.55,
          doorChance: 0.72,
          pillarChance: 0.35,
          diamondChance: 0.30,
        });
        const validOuter = outerRooms.filter(r => Math.abs(r.cx - cx) > 15 || Math.abs(r.cy - cy) > 12);
        roomCount += validOuter.length;

        // Octagonal Outer Promenade + Tight Starwater Moat + Octagonal Double-Walled Prism Citadel!
        fillOctagon(cx, cy, 16, 13, FLOOR);
        fillOctagon(cx, cy, 14, 11, STARWATER);
        fillOctagon(cx, cy, 12, 9, WALL);
        fillOctagon(cx, cy, 11, 8, FLOOR);
        fillOctagon(cx, cy, 7, 5, WALL);
        fillOctagon(cx, cy, 6, 4, DIAMOND);
        roomCount += 5;

        for (const [kx, ky] of [[cx - 8, cy - 5], [cx + 8, cy - 5], [cx - 8, cy + 5], [cx + 8, cy + 5]]) {
          addProp('irys_crystal_pillar', kx, ky);
        }
        for (const gx of [cx - 4, cx - 3, cx + 3, cx + 4]) {
          if (get(gx, cy - 5) === WALL) set(gx, cy - 5, GLASS);
          if (get(gx, cy + 5) === WALL) set(gx, cy + 5, GLASS);
          if (get(gx, cy - 9) === WALL) set(gx, cy - 9, GLASS);
          if (get(gx, cy + 9) === WALL) set(gx, cy + 9, GLASS);
        }
        carveTunnel(cx, cy - 16, cx, cy + 16, 1, WALK);
        carveTunnel(cx - 19, cy, cx + 19, cy, 1, WALK);
        for (const dy of [cy - 11, cy - 10, cy + 10, cy + 11]) {
          set(cx - 1, dy, BRIDGE); set(cx, dy, BRIDGE); set(cx + 1, dy, BRIDGE);
        }
        for (const dx of [cx - 14, cx - 13, cx + 13, cx + 14]) {
          set(dx, cy - 1, BRIDGE); set(dx, cy, BRIDGE); set(dx, cy + 1, BRIDGE);
        }
        for (const dy of [cy - 9, cy - 5, cy + 5, cy + 9]) placeHorizGate(cx, dy, false, WALK);
        for (const dx of [cx - 12, cx - 7, cx + 7, cx + 12]) placeVertGate(dx, cy, false, WALK);

        addProp('promise_floor_mosaic', cx, cy + 1, { flat: true });
        addProp('irys_statue', cx, cy - 2);
        addProp('bloom_gloom_shrine', cx - 4, cy);
        addProp('bloom_gloom_shrine', cx + 4, cy);
        addProp('nephilim_brazier', cx - 3, cy + 3);
        addProp('nephilim_brazier', cx + 3, cy + 3);

        const rStart = validOuter[0] || { cx: 10, cy: h - 10 };
        const rNext = validOuter[validOuter.length - 1] || { cx: w - 11, cy: 10 };
        addProp('pan_exit_portal', rStart.cx, rStart.cy);
        addProp('pan_transit_portal', rNext.cx, rNext.cy);
        decorateBspRooms(validOuter, (r, i) => {
          goals.push({ x: r.cx, y: r.cy });
          if (i % 3 === 0) addProp('irys_crystal_pillar', r.cx, r.cy);
          else if (i % 3 === 1) addProp('nephilim_brazier', r.cx, r.cy);
          else addProp('chaos_warp_trap', r.cx, r.cy, { flat: true });
        }, new Set([0, validOuter.length - 1]));

        spawn = { x: rStart.cx, y: rStart.cy + 1 };
        mainFocus = { x: cx, y: cy };
        altFocus = { x: rNext.cx, y: rNext.cy };
        goals.push({ x: cx, y: cy }, { x: rStart.cx, y: rStart.cy }, { x: rNext.cx, y: rNext.cy });
      } else {
        // nephilim_split_nave: IRyS Asymmetric Dual-Wing Cathedral Silhouette across Starwater Grand Canal!
        const westWingMask = (x, y) => {
          const ny = (y - cy) / 31;
          const minX = 4 + Math.round(ny * ny * 16) + (y > cy + 8 ? 5 : 0);
          return x >= minX;
        };
        const eastWingMask = (x, y) => {
          const ny = (y - cy) / 31;
          const maxX = (w - 5) - Math.round(ny * ny * 16) - (y < cy - 8 ? 5 : 0);
          return x <= maxX;
        };
        fillRect(cx - 3, 6, cx + 3, h - 7, STARWATER);
        const wRooms = carveBspRegion(3, 3, cx - 4, h - 4, {
          minLeafW: 8, minLeafH: 7, maxLeafW: 11, maxLeafH: 10,
          leafFilter: westWingMask,
          liquidTile: () => STARWATER, liquidChance: 0.16, glassChance: 0.50, doorChance: 0.78,
        });
        const eRooms = carveBspRegion(cx + 4, 3, w - 4, h - 4, {
          minLeafW: 8, minLeafH: 7, maxLeafW: 11, maxLeafH: 10,
          leafFilter: eastWingMask,
          liquidTile: () => STARWATER, liquidChance: 0.16, glassChance: 0.50, doorChance: 0.78,
          diamondChance: 0.40,
        });
        roomCount += wRooms.length + eRooms.length + 1;

        for (const by of [10, 22, h - 23, h - 11]) {
          carveTunnel(cx - 8, by, cx + 8, by, 2, WALK);
        }
        // Compact Central Starwater Island Chapel
        fillOctagon(cx, cy, 9, 7, WALL);
        fillOctagon(cx, cy, 8, 6, PLAZA);
        fillOctagon(cx, cy, 5, 3, DIAMOND);
        carveTunnel(cx - 12, cy, cx + 12, cy, 1, WALK);
        placeVertGate(cx - 9, cy, true, WALK);
        placeVertGate(cx + 9, cy, true, WALK);
        addProp('promise_floor_mosaic', cx, cy + 2, { flat: true });
        addProp('irys_statue', cx, cy - 2);
        addProp('bloom_gloom_shrine', cx - 4, cy);
        addProp('bloom_gloom_shrine', cx + 4, cy);
        addProp('nephilim_brazier', cx - 3, cy - 3);
        addProp('nephilim_brazier', cx + 3, cy - 3);

        const rStart = wRooms[wRooms.length - 1] || { cx: 12, cy: h - 12 };
        const rNext = eRooms[0] || { cx: w - 13, cy: 12 };
        addProp('pan_exit_portal', rStart.cx, rStart.cy);
        addProp('pan_transit_portal', rNext.cx, rNext.cy);
        decorateBspRooms(wRooms, (r, i) => {
          goals.push({ x: r.cx, y: r.cy });
          addProp(i % 2 === 0 ? 'irys_crystal_pillar' : 'nephilim_brazier', r.cx, r.cy);
        }, new Set([wRooms.length - 1]));
        decorateBspRooms(eRooms, (r, i) => {
          goals.push({ x: r.cx, y: r.cy });
          addProp(i % 2 === 0 ? 'nephilim_brazier' : 'irys_crystal_pillar', r.cx, r.cy);
        }, new Set([0]));

        spawn = { x: rStart.cx, y: rStart.cy };
        mainFocus = { x: cx, y: cy };
        altFocus = { x: rNext.cx, y: rNext.cy };
        goals.push({ x: cx, y: cy }, { x: rStart.cx, y: rStart.cy }, { x: rNext.cx, y: rNext.cy });
      }
    }

    // =========================================================================
    // FLOOR 2: OURO KRONII'S ETERNAL CLOCKWORK LABYRINTH (80x70 · 24-32 ROOMS!)
    // =========================================================================
    else if (fl === 2) {
      if (arch === 'kronii_clockface_ring') {
        // ZERO wasted half-map ocean & ZERO thick dead-wall corners!
        // 4 Dense Outer Corner Gear Districts hugging right up to the Clockface Moat + 12 Walled Hour Chambers + Compact Core!
        const cornerZones = [
          { x0: 3, y0: 3, x1: 26, y1: 24 },
          { x0: w - 27, y0: 3, x1: w - 4, y1: 24 },
          { x0: 3, y0: h - 25, x1: 26, y1: h - 4 },
          { x0: w - 27, y0: h - 25, x1: w - 4, y1: h - 4 },
        ];
        const cornerRooms = [];
        for (const cz of cornerZones) {
          const crs = carveBspRegion(cz.x0, cz.y0, cz.x1, cz.y1, {
            minLeafW: 7, minLeafH: 7, maxLeafW: 11, maxLeafH: 10,
            avoidBoxes: [],
            liquidTile: () => MOAT,
            liquidChance: 0.16,
            glassChance: 0.45,
            doorChance: 0.78,
            pillarChance: 0.30,
          });
          cornerRooms.push(...crs);
        }
        roomCount += cornerRooms.length;

        // Compact Sapphire Clockwork Moat + Outer Dial Ring + Inner Horological Sanctum
        fillEllipse(cx, cy, 31, 27, MOAT);
        fillEllipse(cx, cy, 29, 25, WALL);
        fillEllipse(cx, cy, 27, 23, FLOOR);
        // Inner Sapphire Moat Ring (tight 2-tile canal!)
        fillEllipse(cx, cy, 16, 13, MOAT);
        // Inner Kronii Core (compact, architectural!)
        fillEllipse(cx, cy, 13, 10, WALL);
        fillEllipse(cx, cy, 11, 8, PLAZA);
        fillEllipse(cx, cy, 7, 5, DIAMOND);
        roomCount += 13; // 12 hour chambers + 1 inner core

        // Partition the Outer Dial Ring into 12 DISTINCT WALLED HOUR CHAMBERS with radial walls & doorways!
        for (let hr = 0; hr < 12; hr++) {
          const splitAng = ((hr + 0.5) / 12) * Math.PI * 2 - Math.PI / 2;
          for (let rad = 16; rad <= 28; rad += 0.5) {
            const wx = Math.round(cx + Math.cos(splitAng) * rad * 1.05);
            const wy = Math.round(cy + Math.sin(splitAng) * rad * 0.88);
            if (inB(wx, wy) && get(wx, wy) !== MOAT) set(wx, wy, WALL);
          }
        }
        // Carve each of the 12 Hour Chambers cleanly & link neighboring hour rooms clockwise!
        const hourCenters = [];
        for (let hr = 0; hr < 12; hr++) {
          const ang = (hr / 12) * Math.PI * 2 - Math.PI / 2;
          const hx = Math.round(cx + Math.cos(ang) * 22.5);
          const hy = Math.round(cy + Math.sin(ang) * 18.8);
          hourCenters.push({ x: hx, y: hy, hr });
          fillOctagon(hx, hy, 4, 3, hr % 3 === 0 ? DIAMOND : PLAZA);
          goals.push({ x: hx, y: hy });
        }
        for (let hr = 0; hr < 12; hr++) {
          const a = hourCenters[hr], b = hourCenters[(hr + 1) % 12];
          carveTunnel(a.x, a.y, b.x, b.y, 2, FLOOR);
          // Place a clean arched door midway along each hour partition where walls align orthogonally
          const mx = Math.round((a.x + b.x) / 2), my = Math.round((a.y + b.y) / 2);
          placeCleanDoor(mx, my);
        }
        // Connect 4 outer corner districts into diagonal hours (1:30, 4:30, 7:30, 10:30)!
        for (const [crIdx, hrIdx] of [[0, 10], [1, 1], [2, 7], [3, 4]]) {
          const hrPt = hourCenters[hrIdx];
          const cz = cornerZones[crIdx];
          const near = cornerRooms.filter(r => r.cx >= cz.x0 && r.cx <= cz.x1 && r.cy >= cz.y0 && r.cy <= cz.y1);
          if (near.length) {
            near.sort((a, b) => Math.hypot(a.cx - hrPt.x, a.cy - hrPt.y) - Math.hypot(b.cx - hrPt.x, b.cy - hrPt.y));
            carveOrth(near[0].cx, near[0].cy, hrPt.x, hrPt.y, 2, WALK);
          }
        }
        // 4 Cardinal Gated Bridges from 12/3/6/9 o'clock into Central Kronii Core!
        for (const hrIdx of [0, 3, 6, 9]) {
          const pt = hourCenters[hrIdx];
          carveTunnel(pt.x, pt.y, cx, cy, 1, WALK);
        }
        for (const dy of [cy - 12, cy - 11, cy + 11, cy + 12]) {
          set(cx - 1, dy, BRIDGE); set(cx, dy, BRIDGE); set(cx + 1, dy, BRIDGE);
        }
        for (const dx of [cx - 15, cx - 14, cx + 14, cx + 15]) {
          set(dx, cy - 1, BRIDGE); set(dx, cy, BRIDGE); set(dx, cy + 1, BRIDGE);
        }
        for (const gx of [cx - 4, cx - 3, cx + 3, cx + 4]) {
          if (get(gx, cy - 9) === WALL) set(gx, cy - 9, GLASS);
          if (get(gx, cy + 9) === WALL) set(gx, cy + 9, GLASS);
        }
        placeHorizGate(cx, cy - 9, true, WALK);
        placeHorizGate(cx, cy + 9, true, WALK);
        placeVertGate(cx - 12, cy, true, WALK);
        placeVertGate(cx + 12, cy, true, WALK);

        // 4 Interior Gear Buttresses inside Kronii Core
        for (const [bx, by] of [[cx - 7, cy - 5], [cx + 7, cy - 5], [cx - 7, cy + 5], [cx + 7, cy + 5]]) {
          set(bx, by, WALL);
        }
        // Decorate Hour Chambers & Corner Rooms
        for (const hc of hourCenters) {
          if (hc.hr === 0) addProp('pan_transit_portal', hc.x, hc.y);
          else if (hc.hr === 6) { addProp('pan_exit_portal', hc.x, hc.y); spawn = { x: hc.x, y: hc.y - 1 }; }
          else if (hc.hr % 3 === 0) addProp('boros_clock_shrine', hc.x, hc.y);
          else if (hc.hr % 2 === 0) addProp('kronii_clock_monolith', hc.x, hc.y);
          else addProp('chrono_gear_brazier', hc.x, hc.y);
        }
        decorateBspRooms(cornerRooms, (r, i) => {
          const nx = (r.cx - cx) / 32, ny = (r.cy - cy) / 28;
          if (nx * nx + ny * ny <= 1.0) return;
          goals.push({ x: r.cx, y: r.cy });
          if (i % 4 === 0) addProp('promise_treasury_coffer', r.cx, r.cy);
          else if (i % 4 === 1) addProp('kronii_clock_monolith', r.cx, r.cy);
          else if (i % 4 === 2) addProp('chrono_gear_brazier', r.cx, r.cy);
          else addProp('chaos_warp_trap', r.cx, r.cy, { flat: true });
        });

        // Central Kronii Horological Throne (tight, jewel-box 2x composition!)
        addProp('promise_floor_mosaic', cx, cy + 2, { flat: true });
        addProp('kronii_statue', cx, cy - 2);
        addProp('boros_clock_shrine', cx - 5, cy + 1);
        addProp('boros_clock_shrine', cx + 5, cy + 1);
        addProp('kronii_clock_monolith', cx - 5, cy - 3);
        addProp('kronii_clock_monolith', cx + 5, cy - 3);
        addProp('chrono_gear_brazier', cx - 3, cy + 4);
        addProp('chrono_gear_brazier', cx + 3, cy + 4);
        addProp('chaos_warp_trap', cx, cy + 5, { flat: true });

        mainFocus = { x: cx, y: cy };
        altFocus = { x: hourCenters[0].x, y: hourCenters[0].y };
        goals.push({ x: cx, y: cy });
      } else if (arch === 'pan_chrono_city') {
        // Authentic DCSS layout_stronghold / layout_city — Beveled Octagonal Horological Citadel (NO square box!)
        const octCityMask = (x, y) => (Math.abs(x - cx) / 37 + Math.abs(y - cy) / 31) <= 1.38;
        const cityRooms = carveBspRegion(3, 3, w - 4, h - 4, {
          minLeafW: 7, minLeafH: 7, maxLeafW: 11, maxLeafH: 10,
          avoidBoxes: [],
          leafFilter: octCityMask,
          liquidTile: () => MOAT,
          liquidChance: 0.16,
          glassChance: 0.55,
          doorChance: 0.80,
          pillarChance: 0.35,
        });
        const validCity = cityRooms.filter(r => Math.abs(r.cx - cx) > 13 || Math.abs(r.cy - cy) > 11);
        roomCount += validCity.length + 1;

        // Continuous Outer Promenade + Tight Sapphire Canal + Central Clocktower Plaza
        fillOctagon(cx, cy, 13, 11, FLOOR);
        fillOctagon(cx, cy, 11, 9, MOAT);
        fillOctagon(cx, cy, 9, 7, WALL);
        fillOctagon(cx, cy, 8, 6, DIAMOND);
        for (const dy of [cy - 10, cy - 9, cy - 8, cy + 8, cy + 9, cy + 10]) {
          for (const bx of [cx - 1, cx, cx + 1]) {
            if (isLiquid(get(bx, dy))) set(bx, dy, BRIDGE);
            else if (bx === cx) set(bx, dy, WALK);
          }
        }
        for (const dx of [cx - 11, cx - 10, cx + 10, cx + 11]) {
          for (const by of [cy - 1, cy, cy + 1]) {
            if (isLiquid(get(dx, by))) set(dx, by, BRIDGE);
            else if (by === cy) set(dx, by, WALK);
          }
        }
        placeHorizGate(cx, cy - 7, true, WALK);
        placeHorizGate(cx, cy + 7, true, WALK);
        placeVertGate(cx - 9, cy, true, WALK);
        placeVertGate(cx + 9, cy, true, WALK);

        addProp('promise_floor_mosaic', cx, cy + 2, { flat: true });
        addProp('kronii_statue', cx, cy - 2);
        addProp('boros_clock_shrine', cx - 4, cy + 1);
        addProp('boros_clock_shrine', cx + 4, cy + 1);
        addProp('kronii_clock_monolith', cx - 4, cy - 3);
        addProp('kronii_clock_monolith', cx + 4, cy - 3);
        addProp('chrono_gear_brazier', cx - 3, cy + 3);
        addProp('chrono_gear_brazier', cx + 3, cy + 3);

        const rStart = validCity[0] || { cx: 10, cy: h - 10 };
        const rNext = validCity[validCity.length - 1] || { cx: w - 11, cy: 10 };
        addProp('pan_exit_portal', rStart.cx, rStart.cy);
        addProp('pan_transit_portal', rNext.cx, rNext.cy);
        decorateBspRooms(validCity, (r, i) => {
          goals.push({ x: r.cx, y: r.cy });
          if (i % 4 === 0) addProp('kronii_clock_monolith', r.cx, r.cy);
          else if (i % 4 === 1) addProp('chrono_gear_brazier', r.cx, r.cy);
          else if (i % 4 === 2) addProp('boros_clock_shrine', r.cx, r.cy);
          else addProp('chaos_warp_trap', r.cx, r.cy, { flat: true });
        }, new Set([0, validCity.length - 1]));

        spawn = { x: rStart.cx, y: rStart.cy + 1 };
        mainFocus = { x: cx, y: cy };
        altFocus = { x: rNext.cx, y: rNext.cy };
        goals.push({ x: cx, y: cy }, { x: rStart.cx, y: rStart.cy }, { x: rNext.cx, y: rNext.cy });
      } else {
        // hourglass_sanctum: Subdivided Twin-Bulb Horological Chambers + Dense Flanking Gear Vaults (ZERO thick voids)!
        const nRooms = carveBspRegion(3, 3, w - 4, cy - 5, {
          minLeafW: 8, minLeafH: 7, maxLeafW: 12, maxLeafH: 10,
          avoidBoxes: [],
          liquidTile: () => MOAT, liquidChance: 0.16, glassChance: 0.45, doorChance: 0.78,
        });
        const sRooms = carveBspRegion(3, cy + 5, w - 4, h - 4, {
          minLeafW: 8, minLeafH: 7, maxLeafW: 12, maxLeafH: 10,
          avoidBoxes: [],
          liquidTile: () => MOAT, liquidChance: 0.16, glassChance: 0.45, doorChance: 0.78,
          diamondChance: 0.35,
        });
        // Pinched Central Prism-Glass Waist flanked by Sapphire Chrono Moat & West/East Vault Cells
        fillRect(16, cy - 4, w - 17, cy + 4, MOAT);
        const wSide = carveBspRegion(3, cy - 5, 16, cy + 5, { minLeafW: 6, minLeafH: 6, maxLeafW: 10, maxLeafH: 9, liquidChance: 0, doorChance: 0.75 });
        const eSide = carveBspRegion(w - 17, cy - 5, w - 4, cy + 5, { minLeafW: 6, minLeafH: 6, maxLeafW: 10, maxLeafH: 9, liquidChance: 0, doorChance: 0.75 });
        roomCount += nRooms.length + sRooms.length + wSide.length + eSide.length + 2;

        // Upper & Lower Compact Hourglass Sanctum Bulbs with 1-tile outer promenade!
        fillOctagon(cx, 17, 11, 7, FLOOR);
        fillOctagon(cx, 17, 9, 6, WALL);
        fillOctagon(cx, 17, 8, 5, PLAZA);
        fillOctagon(cx, h - 18, 11, 7, FLOOR);
        fillOctagon(cx, h - 18, 9, 6, WALL);
        fillOctagon(cx, h - 18, 8, 5, DIAMOND);

        // Pinched Prism-Glass Corridor connecting Upper & Lower Hourglass
        fillRect(cx - 4, cy - 6, cx + 4, cy + 6, WALL);
        fillRect(cx - 2, cy - 6, cx + 2, cy + 6, WALK);
        for (let gy = cy - 4; gy <= cy + 4; gy++) {
          set(cx - 3, gy, GLASS); set(cx + 3, gy, GLASS);
        }
        carveTunnel(cx, 8, cx, h - 9, 1, WALK);
        carveTunnel(10, cy, w - 11, cy, 2, WALK);
        placeHorizGate(cx, 23, true, WALK);
        placeHorizGate(cx, h - 24, true, WALK);
        placeVertGate(cx - 3, cy, false, WALK);
        placeVertGate(cx + 3, cy, false, WALK);

        addProp('kronii_statue', cx, 15);
        addProp('boros_clock_shrine', cx - 5, 18);
        addProp('boros_clock_shrine', cx + 5, 18);
        addProp('kronii_clock_monolith', cx - 5, 14);
        addProp('kronii_clock_monolith', cx + 5, 14);
        addProp('pan_transit_portal', cx, 19);
        addProp('promise_floor_mosaic', cx, h - 18, { flat: true });
        addProp('kronii_clock_monolith', cx - 5, h - 18);
        addProp('kronii_clock_monolith', cx + 5, h - 18);
        addProp('pan_exit_portal', cx, h - 14);

        const allSide = [...nRooms, ...sRooms, ...wSide, ...eSide].filter(r =>
          !(Math.abs(r.cx - cx) <= 10 && Math.abs(r.cy - 17) <= 7) &&
          !(Math.abs(r.cx - cx) <= 10 && Math.abs(r.cy - (h - 18)) <= 7)
        );
        decorateBspRooms(allSide, (r, i) => {
          goals.push({ x: r.cx, y: r.cy });
          if (i % 4 === 0) addProp('promise_treasury_coffer', r.cx, r.cy);
          else if (i % 4 === 1) addProp('kronii_clock_monolith', r.cx, r.cy);
          else addProp('chrono_gear_brazier', r.cx, r.cy);
        });

        spawn = { x: cx, y: h - 16 };
        mainFocus = { x: cx, y: 17 };
        altFocus = { x: cx, y: cy };
        goals.push({ x: cx, y: 17 }, { x: cx, y: h - 18 }, { x: cx, y: cy });
      }
    }

    // =========================================================================
    // FLOOR 3: FULL 80x70 DCSS PAN:$ — NON-RECTANGULAR TRI-REALM STAR-FORTRESS & OCTAGONAL CITADEL!
    //   West (x < 23) = IRyS Nephilim | Center = Baelz Chaos | East (x > 56) = Kronii Clockwork
    // =========================================================================
    else {
      mainFocus = { x: cx, y: cy };
      altFocus = { x: cx, y: h - 7 };

      // Theme-specific Non-Rectangular Macro-Silhouette Mask (ZERO boxy outer rectangle!)
      const f3Mask = arch === 'cerebov_chaos_arena'
        ? (x, y) => {
          // Dramatic Diagonal X-Bastion Star-Fortress (4 bold angled corner wings + recessed cardinal bays!)
          const dx = Math.abs(x - cx), dy = Math.abs(y - cy);
          const onDiag = Math.abs(dx - dy * 1.15) <= 15;
          const inCore = Math.hypot(dx / 28, dy / 23) <= 1.05;
          const southEntry = dx <= 10 && y >= cy;
          return onDiag || inCore || southEntry;
        }
        : (arch === 'pan_clockwork_nexus'
          ? (x, y) => {
            // Monumental Cosmic Diamond Compass-Rose
            const nx = Math.abs(x - cx) / 37, ny = Math.abs(y - cy) / 32;
            return (nx + ny <= 1.16) || (nx <= 0.30 && ny <= 1.0) || (ny <= 0.30 && nx <= 1.0);
          }
          : (x, y) => {
            // Monumental Tri-Realm Crowned Star-Cross (recessed diagonal corners + projecting W/E/N/S royal wings!)
            const nx = Math.abs(x - cx) / 37, ny = Math.abs(y - cy) / 32;
            return (nx + ny <= 1.26) || (nx <= 0.40 && ny <= 1.0) || (ny <= 0.42 && nx <= 1.0);
          });

      // Dense Tri-Realm Outer Labyrinth sculpted cleanly by f3Mask (exact 1-tile borders, ZERO thick dead slabs!)
      const wRooms = carveBspRegion(3, 3, 21, h - 4, {
        minLeafW: 7, minLeafH: 7, maxLeafW: 11, maxLeafH: 10,
        avoidBoxes: [],
        leafFilter: f3Mask,
        liquidTile: () => STARWATER,
        liquidChance: 0.22,
        glassChance: 0.48,
        doorChance: 0.78,
        pillarChance: 0.30,
      });
      const eRooms = carveBspRegion(59, 3, w - 4, h - 4, {
        minLeafW: 7, minLeafH: 7, maxLeafW: 11, maxLeafH: 10,
        avoidBoxes: [],
        leafFilter: f3Mask,
        liquidTile: () => MOAT,
        liquidChance: 0.22,
        glassChance: 0.48,
        doorChance: 0.78,
        pillarChance: 0.30,
      });
      const nRooms = carveBspRegion(21, 3, 59, cy - 15, {
        minLeafW: 7, minLeafH: 7, maxLeafW: 11, maxLeafH: 10,
        leafFilter: f3Mask,
        liquidTile: (rx) => rx < cx ? STARWATER : MOAT,
        liquidChance: 0.16,
        glassChance: 0.45,
        doorChance: 0.76,
      });
      const sRooms = carveBspRegion(21, cy + 15, 59, h - 4, {
        minLeafW: 7, minLeafH: 7, maxLeafW: 11, maxLeafH: 10,
        avoidBoxes: [],
        leafFilter: f3Mask,
        liquidTile: (rx) => rx < cx ? STARWATER : MOAT,
        liquidChance: 0.14,
        glassChance: 0.45,
        doorChance: 0.76,
      });
      roomCount += wRooms.length + eRooms.length + nRooms.length + sRooms.length;

      // Clean 1-tile wall doorways connecting West/East/North/South districts wherever both sides exist!
      for (const gy of [10, 16, h - 17, h - 11]) {
        if (isWalkable(get(19, gy)) && isWalkable(get(23, gy))) {
          set(20, gy, FLOOR); set(22, gy, FLOOR);
          placeVertGate(21, gy, false, FLOOR);
        }
        if (isWalkable(get(57, gy)) && isWalkable(get(61, gy))) {
          set(58, gy, FLOOR); set(60, gy, FLOOR);
          placeVertGate(59, gy, false, FLOOR);
        }
      }

      // Decorate all 3 realm outer districts with authentic member motifs!
      decorateBspRooms(wRooms, (r, i) => {
        goals.push({ x: r.cx, y: r.cy });
        if (i % 4 === 0) addProp('bloom_gloom_shrine', r.cx, r.cy);
        else if (i % 4 === 1) addProp('irys_crystal_pillar', r.cx, r.cy);
        else if (i % 4 === 2) addProp('nephilim_brazier', r.cx, r.cy);
        else addProp('chaos_warp_trap', r.cx, r.cy, { flat: true });
      });
      decorateBspRooms(eRooms, (r, i) => {
        goals.push({ x: r.cx, y: r.cy });
        if (i % 4 === 0) addProp('boros_clock_shrine', r.cx, r.cy);
        else if (i % 4 === 1) addProp('kronii_clock_monolith', r.cx, r.cy);
        else if (i % 4 === 2) addProp('chrono_gear_brazier', r.cx, r.cy);
        else addProp('chaos_warp_trap', r.cx, r.cy, { flat: true });
      });
      decorateBspRooms([...nRooms, ...sRooms], (r, i) => {
        if (Math.abs(r.cx - cx) <= 7 && r.cy >= h - 11) return;
        goals.push({ x: r.cx, y: r.cy });
        if (i % 3 === 0) addProp('baelz_chaos_brazier', r.cx, r.cy);
        else if (i % 3 === 1) addProp('promise_treasury_coffer', r.cx, r.cy);
        else addProp('chaos_warp_trap', r.cx, r.cy, { flat: true });
      });

      // OCTAGONAL Perimeter Promenade + Tight 2-tile OCTAGONAL Split Cosmic Moat (NO boxy central square!)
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
      // Open crisp gateways straight from West/East districts onto the Octagonal Promenade!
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

      // Helper to populate the tight Inner Hero Sanctum (guaranteed zero clipping at 2x zoom!)
      const populateInnerBossSanctum = (topStatue, leftStatue, rightStatue) => {
        addProp('promise_floor_mosaic', cx, cy + 3, { flat: true });
        addProp('promise_rune_shrine', cx, cy + 1);
        addProp(topStatue, cx, cy - 3);
        addProp(leftStatue, cx - 4, cy - 2);
        addProp(rightStatue, cx + 4, cy - 2);
        addProp('baelz_dice_altar', cx - 6, cy);
        addProp('baelz_dice_altar', cx + 6, cy);
        addProp('bloom_gloom_shrine', cx - 6, cy + 3);
        addProp('boros_clock_shrine', cx + 6, cy + 3);
        addProp('nephilim_brazier', cx - 3, cy - 3);
        addProp('chrono_gear_brazier', cx + 3, cy - 3);
        addProp('baelz_chaos_brazier', cx - 3, cy + 3);
        addProp('baelz_chaos_brazier', cx + 3, cy + 3);
      };

      if (arch === 'promise_tri_citadel') {
        // Monumental OCTAGONAL MULTI-LAYERED BOSS CITADEL (zero nested rectangles!):
        // Outer Octagonal Fortress Wall -> Ring Gallery + 4 Flanking Treasury Alcoves -> Double Gates -> Octagonal Inner Sanctum!
        fillOctagon(cx, cy, 17, 13, WALL);
        fillOctagon(cx, cy, 16, 12, FLOOR);

        // Octagonal Inner Sanctum Citadel (cx±10, cy±7 interior)
        fillOctagon(cx, cy, 11, 8, WALL);
        fillOctagon(cx, cy, 10, 7, DIAMOND);
        fillRect(cx - 1, cy - 6, cx + 1, cy + 6, WALK);
        fillRect(cx - 9, cy - 1, cx + 9, cy + 1, WALK);

        // 4 Angled Wing Treasury Vaults tucked along the beveled octagonal ring!
        const vaults = [
          { x0: cx - 14, y0: cy - 6, x1: cx - 12, y1: cy - 3, door: [cx - 13, cy - 2] },
          { x0: cx + 12, y0: cy - 6, x1: cx + 14, y1: cy - 3, door: [cx + 13, cy - 2] },
          { x0: cx - 14, y0: cy + 3, x1: cx - 12, y1: cy + 6, door: [cx - 13, cy + 2] },
          { x0: cx + 12, y0: cy + 3, x1: cx + 14, y1: cy + 6, door: [cx + 13, cy + 2] },
        ];
        roomCount += 5;
        for (const v of vaults) {
          fillRect(v.x0 - 1, v.y0 - 1, v.x1 + 1, v.y1 + 1, WALL);
          fillRect(v.x0, v.y0, v.x1, v.y1, PLAZA);
          const vcx = Math.floor((v.x0 + v.x1) / 2), vcy = Math.floor((v.y0 + v.y1) / 2);
          addProp('promise_treasury_coffer', vcx, vcy - 1);
          addProp('promise_treasury_coffer', vcx, vcy + 1);
          placeHorizGate(v.door[0], v.door[1], false, FLOOR);
          goals.push({ x: vcx, y: vcy });
        }

        // Prism-glass observation bays along octagonal inner sanctum & outer fortress walls!
        for (const gx of [cx - 5, cx - 4, cx + 4, cx + 5]) {
          if (get(gx, cy - 8) === WALL) set(gx, cy - 8, GLASS);
          if (get(gx, cy + 8) === WALL) set(gx, cy + 8, GLASS);
          if (get(gx, cy - 13) === WALL) set(gx, cy - 13, GLASS);
          if (get(gx, cy + 13) === WALL) set(gx, cy + 13, GLASS);
        }
        for (const gy of [cy - 3, cy + 3]) {
          if (get(cx - 11, gy) === WALL) set(cx - 11, gy, GLASS);
          if (get(cx + 11, gy) === WALL) set(cx + 11, gy, GLASS);
        }

        // 4 Cardinal Drawbridges + Double Arched Gates!
        carveTunnel(cx, cy - 16, cx, cy + 16, 1, WALK);
        carveTunnel(cx - 21, cy, cx + 21, cy, 1, WALK);
        for (const dy of [cy - 15, cy - 14, cy + 14, cy + 15]) {
          set(cx - 1, dy, BRIDGE); set(cx, dy, BRIDGE); set(cx + 1, dy, BRIDGE);
        }
        for (const dx of [cx - 19, cx - 18, cx + 18, cx + 19]) {
          set(dx, cy - 1, BRIDGE); set(dx, cy, BRIDGE); set(dx, cy + 1, BRIDGE);
        }
        for (const dy of [cy - 13, cy - 8, cy + 8, cy + 13]) placeHorizGate(cx, dy, true, WALK);
        for (const dx of [cx - 17, cx - 11, cx + 11, cx + 17]) placeVertGate(dx, cy, true, WALK);

        populateInnerBossSanctum('baelz_statue', 'irys_statue', 'kronii_statue');
        goals.push({ x: cx, y: cy });
      } else if (arch === 'cerebov_chaos_arena') {
        // Diagonal X-Bastion Cerebov Octagonal Steel Double-Fortress!
        fillOctagon(cx, cy, 17, 13, WALL);
        fillOctagon(cx, cy, 16, 12, FLOOR);
        fillOctagon(cx, cy, 11, 8, WALL);
        fillOctagon(cx, cy, 10, 7, PLAZA);
        roomCount += 5;

        // 4 Angled Steel Guard Bastions with coffers & doors
        for (const [bx0, by0, bx1, by1, dx, dy] of [
          [cx - 14, cy - 6, cx - 12, cy - 3, cx - 13, cy - 2],
          [cx + 12, cy - 6, cx + 14, cy - 3, cx + 13, cy - 2],
          [cx - 14, cy + 3, cx - 12, cy + 6, cx - 13, cy + 2],
          [cx + 12, cy + 3, cx + 14, cy + 6, cx + 13, cy + 2],
        ]) {
          fillRect(bx0 - 1, by0 - 1, bx1 + 1, by1 + 1, WALL);
          fillRect(bx0, by0, bx1, by1, DIAMOND);
          const bcx = Math.floor((bx0 + bx1) / 2), bcy = Math.floor((by0 + by1) / 2);
          addProp('promise_treasury_coffer', bcx, bcy);
          placeHorizGate(dx, dy, false, FLOOR);
          goals.push({ x: bcx, y: bcy });
        }
        for (const [px, py] of [[cx - 7, cy - 4], [cx + 7, cy - 4], [cx - 7, cy + 4], [cx + 7, cy + 4]]) {
          set(px, py, WALL);
        }
        for (const gx of [cx - 5, cx - 4, cx + 4, cx + 5]) {
          if (get(gx, cy - 8) === WALL) set(gx, cy - 8, GLASS);
          if (get(gx, cy + 8) === WALL) set(gx, cy + 8, GLASS);
          if (get(gx, cy - 13) === WALL) set(gx, cy - 13, GLASS);
          if (get(gx, cy + 13) === WALL) set(gx, cy + 13, GLASS);
        }
        carveTunnel(cx, cy - 16, cx, cy + 16, 1, WALK);
        carveTunnel(cx - 21, cy, cx + 21, cy, 1, WALK);
        for (const dy of [cy - 15, cy - 14, cy + 14, cy + 15]) {
          set(cx - 1, dy, BRIDGE); set(cx, dy, BRIDGE); set(cx + 1, dy, BRIDGE);
        }
        for (const dx of [cx - 19, cx - 18, cx + 18, cx + 19]) {
          set(dx, cy - 1, BRIDGE); set(dx, cy, BRIDGE); set(dx, cy + 1, BRIDGE);
        }
        for (const dy of [cy - 13, cy - 8, cy + 8, cy + 13]) placeHorizGate(cx, dy, true, WALK);
        for (const dx of [cx - 17, cx - 11, cx + 11, cx + 17]) placeVertGate(dx, cy, true, WALK);

        populateInnerBossSanctum('baelz_statue', 'irys_statue', 'kronii_statue');
        goals.push({ x: cx, y: cy });
      } else {
        // pan_clockwork_nexus: Layered Octagonal Cosmic Nexus with Inner & Outer Ring Chambers!
        fillOctagon(cx, cy, 17, 13, WALL);
        fillOctagon(cx, cy, 15, 11, FLOOR);
        fillOctagon(cx, cy, 11, 8, WALL);
        fillOctagon(cx, cy, 10, 7, DIAMOND);
        roomCount += 5;

        for (const [wx, wy] of [[cx - 12, cy - 7], [cx + 12, cy - 7], [cx - 12, cy + 7], [cx + 12, cy + 7]]) {
          fillRect(wx - 1, wy - 1, wx + 1, wy + 1, WALL);
        }
        for (const gx of [cx - 4, cx - 3, cx + 3, cx + 4]) {
          if (get(gx, cy - 8) === WALL) set(gx, cy - 8, GLASS);
          if (get(gx, cy + 8) === WALL) set(gx, cy + 8, GLASS);
        }
        carveTunnel(cx, cy - 16, cx, cy + 16, 1, WALK);
        carveTunnel(cx - 21, cy, cx + 21, cy, 1, WALK);
        for (const dy of [cy - 15, cy - 14, cy + 14, cy + 15]) {
          set(cx - 1, dy, BRIDGE); set(cx, dy, BRIDGE); set(cx + 1, dy, BRIDGE);
        }
        for (const dx of [cx - 19, cx - 18, cx + 18, cx + 19]) {
          set(dx, cy - 1, BRIDGE); set(dx, cy, BRIDGE); set(dx, cy + 1, BRIDGE);
        }
        for (const dy of [cy - 13, cy - 8, cy + 8, cy + 13]) placeHorizGate(cx, dy, false, WALK);
        for (const dx of [cx - 17, cx - 11, cx + 11, cx + 17]) placeVertGate(dx, cy, false, WALK);

        addProp('promise_treasury_coffer', cx - 13, cy - 3);
        addProp('promise_treasury_coffer', cx - 13, cy + 3);
        addProp('promise_treasury_coffer', cx + 13, cy - 3);
        addProp('promise_treasury_coffer', cx + 13, cy + 3);
        populateInnerBossSanctum('kronii_statue', 'irys_statue', 'baelz_statue');
        goals.push({ x: cx, y: cy }, { x: cx - 13, y: cy }, { x: cx + 13, y: cy });
      }

      // Clean Barrier Seam where West STARWATER meets East MOAT at x = cx!
      for (let y = 3; y < h - 3; y++) {
        if (get(cx - 1, y) === STARWATER && get(cx, y) === MOAT) set(cx, y, WALL);
      }

      // South Octagonal Arrival & Direct Pandemonium Escape Apse (< exit_pandemonium)!
      fillOctagon(cx, h - 7, 7, 4, WALL);
      fillOctagon(cx, h - 7, 6, 3, PLAZA);
      carveTunnel(cx, cy + 14, cx, h - 8, 1, WALK);
      placeHorizGate(cx, h - 11, true, WALK);
      addProp('pan_exit_portal', cx, h - 7);
      addProp('nephilim_brazier', cx - 3, h - 7);
      addProp('chrono_gear_brazier', cx + 3, h - 7);
      spawn = { x: cx, y: h - 6 };
      goals.push({ x: cx, y: h - 7 });
      roomCount += 1;
    }

    const ensureOpen = (pt) => { if (!isWalkable(get(pt.x, pt.y))) set(pt.x, pt.y, PLAZA); };
    ensureOpen(spawn);
    for (const g of goals) ensureOpen(g);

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
    const valid = goals.every(g => vis[g.y * w + g.x] === 1);

    // Seal any disconnected walkable pockets back to WALL & prune props in sealed pockets!
    for (let y = 2; y < h - 2; y++) {
      for (let x = 2; x < w - 2; x++) {
        const idx = y * w + x;
        if (!vis[idx] && isWalkable(cells[idx])) cells[idx] = WALL;
      }
    }
    const cleanProps = props.filter(p => p.allowOnWall || isWalkable(get(p.x, p.y)));

    // Strictly audit EVERY door: horizontal doors MUST have front-facing walls on left & right,
    // vertical doors MUST have clean 1-tile vertical piers on top & bottom!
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
      seed: String(seedStr || 'promise-01'),
      floor: fl,
      archetype: arch,
      archetypeLabel: archObj.label,
      w, h, cells, props: cleanProps,
      spawn, mainFocus, altFocus, goals, doors, rooms: roomCount, valid,
    };
  }

  return {
    WALL, FLOOR, PLAZA, WALK, DIAMOND, GLASS, DOOR, STARWATER, MOAT, BRIDGE,
    FLOOR_ARCHETYPES, generate, isWalkable, isLiquid, isBarrier,
  };
})();
