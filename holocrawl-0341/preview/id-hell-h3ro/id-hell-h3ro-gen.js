// ID Gen 3 holoh3ro Gehenna + Cocytus Hell (1-3F · FULL 80x70 DCSS HELL SCALE · 1 Rune)
//   1F Gehenna (80x70):  Kaela's Volcanic Blacksmith Foundry & Lava Caves (layout_gehenna_lava_caves / layout_gehenna_pools_triple / obsidian_foundry_grid)
//   2F Cocytus (80x70):  Kobo's Storm-Ice Glacier & Zeta's Secret-Agent Glass Bastion (layout_cocytus_water_paths / layout_ice_bergs / glacier_spy_bastion)
//   3F Hell:$ (80x70):   Full 80x70 TRUE DUAL-ELEMENT Split (West Gehenna Lava vs East Cocytus Glacial) encircling a monumental 44x32 Elemental Convergence Boss Citadel
//                        (All 3 locked 50px SD statues: Kaela, Kobo, Zeta + Gehenna-Cocytus Rune + Twin Boss Treasuries!)
window.HoloIdH3ro = (() => {
  const WALL = 0, FLOOR = 1, PLAZA = 2, WALK = 3, DIAMOND = 4, GLASS = 5, DOOR = 6, LAVA = 7, GLACIAL = 8, BRIDGE = 9;

  const FLOOR_ARCHETYPES = {
    1: [
      { id: 'gehenna_lava_caves', label: '카엘라 용암 대장간 동굴 (80×70 · layout_gehenna_lava_caves)' },
      { id: 'gehenna_pools_triple', label: '삼중 칼데라 용광로 (80×70 · layout_gehenna_pools_triple)' },
      { id: 'obsidian_foundry_grid', label: '흑요석 대장간 미궁 (80×70 · layout_catacombs)' },
    ],
    2: [
      { id: 'cocytus_water_paths', label: '코보 폭우 빙하 수로 & 제타 유리 초소 (80×70 · layout_cocytus_water_paths)' },
      { id: 'ice_bergs_spy', label: '표류 빙산 첩보 기지 (80×70 · layout_ice_bergs)' },
      { id: 'glacier_spy_bastion', label: '폭풍 레이저 킬홀 빙하 요새 (80×70 · layout_subdivisions)' },
    ],
    3: [
      { id: 'convergence_citadel', label: '불·얼음 대충돌 외곽 미로 + 삼위일체 대성전 (80×70 · Hell:$)' },
      { id: 'forge_glacier_clash', label: '용암·빙하 X-격돌 대장간 성채 (80×70 · Hell:$)' },
      { id: 'spy_command_core', label: '제타 다이아몬드 첩보 중추 성전 (80×70 · Hell:$)' },
    ],
  };

  function hashStr(str) {
    let h = 2166136261 >>> 0;
    const s = String(str || 'h3ro-01');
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
    return t === LAVA || t === GLACIAL;
  }

  function isBarrier(t) {
    return t === WALL || t === GLASS;
  }

  function generate(seedStr = 'h3ro-01', floor = 1, forceArch = '') {
    const fl = (floor === 1 || floor === 2 || floor === 3) ? floor : 1;
    const baseSeed = hashStr(`${seedStr}|f${fl}`);
    const rng = makeRng(baseSeed);
    const rInt = (lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));

    const list = FLOOR_ARCHETYPES[fl];
    let archObj = list.find(a => a.id === forceArch);
    if (!archObj) archObj = list[Math.floor(rng() * list.length)];
    const arch = archObj.id;

    // FULL 80x70 DCSS HELL DUNGEON SCALE!
    const w = 80, h = 70;
    const cells = new Uint8Array(w * h);
    const props = [];
    const propOcc = new Set();

    const inB = (x, y) => x >= 2 && y >= 2 && x <= w - 3 && y <= h - 3;
    const get = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? WALL : cells[y * w + x];
    const set = (x, y, t) => {
      if (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) return;
      cells[y * w + x] = t;
    };
    const fillRect = (x0, y0, x1, y1, t) => {
      for (let y = Math.round(y0); y <= Math.round(y1); y++) {
        for (let x = Math.round(x0); x <= Math.round(x1); x++) set(x, y, t);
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
        const cx = Math.round(x0 + (x1 - x0) * (s / steps));
        const cy = Math.round(y0 + (y1 - y0) * (s / steps));
        for (let dy = -hw; dy <= width - 1 - hw; dy++) {
          for (let dx = -hw; dx <= width - 1 - hw; dx++) {
            const nx = cx + dx, ny = cy + dy;
            if (!inB(nx, ny)) continue;
            const cur = get(nx, ny);
            if (isLiquid(cur)) set(nx, ny, BRIDGE);
            else if (cur === WALL || cur === GLASS) set(nx, ny, walkTile);
          }
        }
      }
    };

    const carveOrth = (x0, y0, x1, y1, width = 2, walkTile = FLOOR, horizFirst = true) => {
      if (horizFirst) {
        carveTunnel(x0, y0, x1, y0, width, walkTile);
        carveTunnel(x1, y0, x1, y1, width, walkTile);
      } else {
        carveTunnel(x0, y0, x0, y1, width, walkTile);
        carveTunnel(x0, y1, x1, y1, width, walkTile);
      }
    };

    const placeCleanDoor = (x, y) => {
      const bN = isBarrier(get(x, y - 1)), bS = isBarrier(get(x, y + 1));
      const bW = isBarrier(get(x - 1, y)), bE = isBarrier(get(x + 1, y));
      const horizWall = bW && bE && !bN && !bS && isWalkable(get(x, y - 1)) && isWalkable(get(x, y + 1));
      const vertWall = bN && bS && !bW && !bE && isWalkable(get(x - 1, y)) && isWalkable(get(x + 1, y));
      if (horizWall || vertWall) set(x, y, DOOR);
      else set(x, y, WALK);
    };

    const buildMultiRooms = (opts) => {
      const {
        avoidBox, count, minR, maxR,
        liquidTile = LAVA,
        diamondChance = 0.25,
        liquidChance = 0.28,
        glassChance = 0.20,
        doorChance = 0.55,
        cornerPillars = true,
      } = opts;
      const rooms = [];
      const overlaps = (a, b, pad = 2) =>
        !(a.x1 + pad < b.x0 || b.x1 + pad < a.x0 || a.y1 + pad < b.y0 || b.y1 + pad < a.y0);

      for (let att = 0; att < count * 16 && rooms.length < count; att++) {
        const rw = rInt(minR, maxR);
        const rh = rInt(minR, Math.max(minR, maxR - 2));
        const x0 = rInt(4, w - rw - 5);
        const y0 = rInt(4, h - rh - 5);
        const r = { x0, y0, x1: x0 + rw, y1: y0 + rh, cx: Math.floor(x0 + rw / 2), cy: Math.floor(y0 + rh / 2), rw, rh };
        if (avoidBox && overlaps(r, avoidBox, 2)) continue;
        if (rooms.some(o => overlaps(r, o, 2))) continue;
        rooms.push(r);

        const innerTile = rng() < diamondChance ? DIAMOND : PLAZA;
        if (att % 3 === 0) {
          fillOctagon(r.cx, r.cy, rw / 2, rh / 2, FLOOR);
          fillOctagon(r.cx, r.cy, Math.max(2, rw / 2 - 2), Math.max(2, rh / 2 - 2), innerTile);
        } else {
          fillRect(r.x0, r.y0, r.x1, r.y1, FLOOR);
          if (rw >= 7 && rh >= 6) fillRect(r.x0 + 2, r.y0 + 2, r.x1 - 2, r.y1 - 2, innerTile);
          if (cornerPillars && rw >= 7 && rh >= 6) {
            set(r.x0, r.y0, WALL); set(r.x1, r.y0, WALL); set(r.x0, r.y1, WALL); set(r.x1, r.y1, WALL);
          }
        }
        if (rw >= 9 && rh >= 8 && rng() < liquidChance) {
          const lt = typeof liquidTile === 'function' ? liquidTile(r.cx, r.cy) : liquidTile;
          fillRect(r.cx - 2, r.cy - 1, r.cx + 2, r.cy + 1, lt);
          set(r.cx, r.cy, PLAZA);
        }
        if (rw >= 8 && rng() < glassChance) {
          for (let gx = r.cx - 2; gx <= r.cx + 2; gx++) {
            if (get(gx, r.y0 - 1) === WALL && get(gx, r.y0 - 2) !== WALL) set(gx, r.y0 - 1, GLASS);
          }
        }
      }

      for (let i = 1; i < rooms.length; i++) {
        let bestJ = 0, bestD = 1e9;
        for (let j = 0; j < i; j++) {
          const d = Math.hypot(rooms[i].cx - rooms[j].cx, rooms[i].cy - rooms[j].cy);
          if (d < bestD) { bestD = d; bestJ = j; }
        }
        carveOrth(rooms[i].cx, rooms[i].cy, rooms[bestJ].cx, rooms[bestJ].cy, rng() < 0.45 ? 3 : 2, FLOOR, rng() < 0.5);
        if (i >= 2 && rng() < 0.65) {
          let secJ = -1, secD = 1e9;
          for (let j = 0; j < i; j++) {
            if (j === bestJ) continue;
            const d = Math.hypot(rooms[i].cx - rooms[j].cx, rooms[i].cy - rooms[j].cy);
            if (d < secD) { secD = d; secJ = j; }
          }
          if (secJ >= 0 && secD < 28) carveOrth(rooms[i].cx, rooms[i].cy, rooms[secJ].cx, rooms[secJ].cy, 2, FLOOR, rng() < 0.5);
        }
      }

      for (const r of rooms) {
        if (rng() > doorChance) continue;
        for (let x = r.x0 + 1; x <= r.x1 - 1; x++) {
          for (const y of [r.y0 - 1, r.y1 + 1]) {
            if (get(x, y) === FLOOR && isBarrier(get(x - 1, y)) && isBarrier(get(x + 1, y)) &&
                isWalkable(get(x, y - 1)) && isWalkable(get(x, y + 1)) &&
                get(x - 1, y) !== DOOR && get(x + 1, y) !== DOOR) {
              set(x, y, DOOR);
              break;
            }
          }
        }
      }
      return rooms;
    };

    const cx = 40, cy = 35;
    let spawn = { x: 12, y: h - 10 };
    let mainFocus = { x: cx, y: cy };
    let altFocus = { x: cx, y: 12 };
    const goals = [];

    // =========================================================================
    // FLOOR 1: 80x70 DCSS GEHENNA — KAELA'S VOLCANIC BLACKSMITH FOUNDRY & LAVA CAVES!
    // =========================================================================
    if (fl === 1) {
      if (arch === 'gehenna_lava_caves') {
        // Authentic DCSS layout_gehenna_lava_caves: organic volcanic lava rivers & magma caverns across 80x70
        // surrounding Kaela's Grand Central Blacksmith Foundry Hall!
        for (let y = 3; y < h - 3; y++) {
          for (let x = 3; x < w - 3; x++) {
            const n = fbm(x * 0.085, y * 0.085, baseSeed);
            const river = Math.abs(fbm(x * 0.06 + 4.2, y * 0.06 - 2.1, baseSeed ^ 0x51a7) - 0.5);
            if (river < 0.075 || n < 0.30) set(x, y, LAVA);
            else if (n < 0.62) set(x, y, FLOOR);
            else set(x, y, WALL);
          }
        }
        // Central Kaela Obsidian Blacksmith Foundry Citadel encircled by a lava moat!
        fillOctagon(cx, cy, 14, 11, LAVA);
        fillOctagon(cx, cy, 11, 9, WALL);
        fillOctagon(cx, cy, 10, 8, FLOOR);
        fillOctagon(cx, cy, 7, 5, PLAZA);

        const rooms = buildMultiRooms({
          avoidBox: { x0: cx - 15, y0: cy - 12, x1: cx + 15, y1: cy + 12 },
          count: 18,
          minR: 6,
          maxR: 11,
          liquidTile: LAVA,
          diamondChance: 0.0,
          liquidChance: 0.35,
          glassChance: 0.0,
          doorChance: 0.55,
          cornerPillars: false,
        });

        // Cardinal bridged forge gates linking the Grand Foundry to all 4 quadrants!
        for (const [dx, dy, tx, ty] of [
          [cx, cy - 9, cx, 8],
          [cx, cy + 9, cx, h - 8],
          [cx - 11, cy, 10, cy],
          [cx + 11, cy, w - 10, cy],
        ]) {
          carveTunnel(dx, dy, tx, ty, 3, WALK);
          if (dx === cx) {
            set(dx - 1, dy, WALL); set(dx + 1, dy, WALL);
            set(dx, dy - 1, isLiquid(get(dx, dy - 1)) ? BRIDGE : WALK);
            set(dx, dy + 1, isLiquid(get(dx, dy + 1)) ? BRIDGE : WALK);
          } else {
            set(dx, dy - 1, WALL); set(dx, dy + 1, WALL);
            set(dx - 1, dy, isLiquid(get(dx - 1, dy)) ? BRIDGE : WALK);
            set(dx + 1, dy, isLiquid(get(dx + 1, dy)) ? BRIDGE : WALK);
          }
          placeCleanDoor(dx, dy);
        }

        // Central Kaela Blacksmith Foundry landmarks
        addProp('kaela_anvil_altar', cx, cy - 1);
        addProp('h3ro_floor_mosaic', cx, cy + 3, { flat: true });
        addProp('kaela_smelter_pot', cx - 5, cy - 2);
        addProp('kaela_smelter_pot', cx + 5, cy - 2);
        addProp('forge_magma_pillar', cx - 5, cy + 3);
        addProp('forge_magma_pillar', cx + 5, cy + 3);
        addProp('forge_lava_brazier', cx - 3, cy - 5);
        addProp('forge_lava_brazier', cx + 3, cy - 5);
        addProp('forge_lava_brazier', cx - 3, cy + 5);
        addProp('forge_lava_brazier', cx + 3, cy + 5);
        for (const [tx, ty] of [[cx - 3, cy], [cx + 3, cy]]) addProp('thermal_shock_trap', tx, ty, { flat: true });

        const pickCorner = (tx, ty) => rooms.reduce((b, r) =>
          Math.hypot(r.cx - tx, r.cy - ty) < Math.hypot(b.cx - tx, b.cy - ty) ? r : b, rooms[0]);
        const rSpawn = pickCorner(7, h - 7);
        const rD1 = pickCorner(7, 7);
        const rD2 = pickCorner(w - 7, 7);
        const rD3 = pickCorner(w - 7, cy);
        const rExit = pickCorner(w - 7, h - 7);

        spawn = { x: rSpawn.cx, y: rSpawn.cy };
        addProp('h3ro_descent_stair', rD1.cx, rD1.cy);
        addProp('h3ro_descent_stair', rD2.cx, rD2.cy);
        if (rD3 !== rD1 && rD3 !== rD2) addProp('h3ro_descent_stair', rD3.cx, rD3.cy);
        addProp('hell_return_vestibule', rExit.cx, rExit.cy);

        for (let i = 0; i < rooms.length; i++) {
          const r = rooms[i];
          if (i % 3 === 0) addProp('kaela_smelter_pot', r.cx - 2, r.cy - 1);
          else if (i % 3 === 1) addProp('forge_magma_pillar', r.cx + 2, r.cy - 1);
          if (i % 2 === 0) addProp('forge_lava_brazier', r.cx + 2, r.cy + 1);
          if (i % 4 === 2) addProp('thermal_shock_trap', r.cx, r.cy + 2, { flat: true });
        }

        mainFocus = { x: cx, y: cy };
        altFocus = { x: rD1.cx, y: rD1.cy };
        goals.push({ x: cx, y: cy }, { x: rD1.cx, y: rD1.cy }, { x: rD2.cx, y: rD2.cy }, { x: rExit.cx, y: rExit.cy });
      } else if (arch === 'gehenna_pools_triple') {
        // DCSS layout_gehenna_pools_triple: 3 colossal volcanic lava calderas with blacksmith islands across 80x70!
        fillRect(4, 4, w - 5, h - 5, FLOOR);
        for (let y = 4; y < h - 4; y++) {
          for (let x = 4; x < w - 4; x++) {
            const n = fbm(x * 0.11, y * 0.11, baseSeed);
            if (n > 0.64) set(x, y, WALL);
          }
        }
        const calderas = [
          { x: 22, y: 21, rx: 14, ry: 12, role: 'nw' },
          { x: 58, y: 21, rx: 14, ry: 12, role: 'ne' },
          { x: 40, y: 47, rx: 16, ry: 12, role: 'south' },
        ];
        for (const c of calderas) {
          fillEllipse(c.x, c.y, c.rx, c.ry, LAVA);
          fillOctagon(c.x, c.y, 7, 6, WALL);
          fillOctagon(c.x, c.y, 6, 5, PLAZA);
        }
        carveTunnel(22, 21, 58, 21, 3, WALK);
        carveTunnel(22, 21, 40, 47, 3, WALK);
        carveTunnel(58, 21, 40, 47, 3, WALK);
        carveTunnel(10, h - 8, 22, 21, 3, WALK);
        carveTunnel(w - 10, h - 8, 58, 21, 3, WALK);
        carveTunnel(40, 47, 40, h - 7, 3, WALK);

        for (const c of calderas) {
          for (const [dx, dy] of [[c.x, c.y - 6], [c.x, c.y + 6], [c.x - 7, c.y], [c.x + 7, c.y]]) {
            if (isWalkable(get(dx, dy))) placeCleanDoor(dx, dy);
          }
          addProp('forge_lava_brazier', c.x - 3, c.y - 2);
          addProp('forge_lava_brazier', c.x + 3, c.y - 2);
          addProp('forge_magma_pillar', c.x - 3, c.y + 2);
          addProp('forge_magma_pillar', c.x + 3, c.y + 2);
        }

        addProp('kaela_anvil_altar', 40, 46);
        addProp('h3ro_floor_mosaic', 40, 49, { flat: true });
        addProp('kaela_smelter_pot', 22, 20);
        addProp('h3ro_descent_stair', 22, 23);
        addProp('h3ro_descent_stair', 58, 21);
        addProp('h3ro_descent_stair', 40, 9);
        fillOctagon(40, 9, 5, 4, PLAZA);
        carveTunnel(40, 9, 40, 21, 2, WALK);

        fillOctagon(10, h - 8, 5, 4, PLAZA);
        fillOctagon(w - 10, h - 8, 5, 4, PLAZA);
        spawn = { x: 10, y: h - 8 };
        addProp('hell_return_vestibule', w - 10, h - 8);
        addProp('forge_lava_brazier', w - 13, h - 8);

        mainFocus = { x: 40, y: 47 };
        altFocus = { x: 22, y: 21 };
        goals.push({ x: 22, y: 23 }, { x: 58, y: 21 }, { x: 40, y: 9 }, { x: 40, y: 47 }, { x: w - 10, y: h - 8 });
      } else {
        // obsidian_foundry_grid: dense volcanic forge catacombs across 80x70!
        const rooms = buildMultiRooms({ count: 24, minR: 7, maxR: 12, liquidTile: LAVA, diamondChance: 0.0, liquidChance: 0.35, glassChance: 0.0, doorChance: 0.65 });
        rooms.sort((a, b) => (a.cx + a.cy) - (b.cx + b.cy));
        const rSpawn = rooms[rooms.length - 1], rD1 = rooms[0], rD2 = rooms[Math.floor(rooms.length * 0.3)];
        const rMid = rooms[Math.floor(rooms.length * 0.5)], rExit = rooms[Math.floor(rooms.length * 0.85)];
        spawn = { x: rSpawn.cx, y: rSpawn.cy };
        addProp('h3ro_descent_stair', rD1.cx, rD1.cy);
        addProp('h3ro_descent_stair', rD2.cx, rD2.cy);
        addProp('hell_return_vestibule', rExit.cx, rExit.cy);
        addProp('kaela_anvil_altar', rMid.cx, rMid.cy - 1);
        addProp('h3ro_floor_mosaic', rMid.cx, rMid.cy + 2, { flat: true });
        for (let i = 0; i < rooms.length; i++) {
          const r = rooms[i];
          if (i % 3 === 0) addProp('kaela_smelter_pot', r.cx - 2, r.cy);
          if (i % 3 === 1) addProp('forge_magma_pillar', r.cx + 2, r.cy - 1);
          if (i % 2 === 0) addProp('forge_lava_brazier', r.cx, r.cy - 2);
          if (i % 3 === 2) addProp('thermal_shock_trap', r.cx, r.cy + 2, { flat: true });
        }
        mainFocus = { x: rMid.cx, y: rMid.cy };
        altFocus = { x: rD1.cx, y: rD1.cy };
        goals.push({ x: rD1.cx, y: rD1.cy }, { x: rD2.cx, y: rD2.cy }, { x: rMid.cx, y: rMid.cy }, { x: rExit.cx, y: rExit.cy });
      }
    }

    // =========================================================================
    // FLOOR 2: 80x70 DCSS COCYTUS + ZETA SPY BASTION — KOBO STORM GLACIER & LASER-GLASS KILLHOLES!
    // =========================================================================
    else if (fl === 2) {
      if (arch === 'cocytus_water_paths' || arch === 'glacier_spy_bastion') {
        // Freezing Cocytus glacial storm ocean crisscrossed by raised glacial causeways +
        // 10 varied asymmetric 1-tile-wall Kobo Rain-Shaman Sanctums & Zeta Secret-Agent Glass Killhole Wards!
        const baseBg = arch === 'cocytus_water_paths' ? GLACIAL : FLOOR;
        fillRect(3, 3, w - 4, h - 4, baseBg);
        for (let y = 3; y < h - 3; y++) {
          for (let x = 3; x < w - 3; x++) {
            const dx = Math.abs(x - cx) / 38, dy = Math.abs(y - cy) / 33;
            if (dx + dy > 1.78) set(x, y, WALL);
            else if (arch === 'cocytus_water_paths') {
              const n = fbm(x * 0.09, y * 0.09, baseSeed);
              if (n > 0.63) set(x, y, FLOOR);
            }
          }
        }

        const wards = [
          { x0: 7,  y0: 7,  x1: 23, y1: 21, shape: 'oct',  floor: PLAZA,   role: 'd1' },
          { x0: 27, y0: 6,  x1: 49, y1: 18, shape: 'rect', floor: DIAMOND, role: 'north_spy' },
          { x0: 53, y0: 7,  x1: 72, y1: 22, shape: 'oct',  floor: PLAZA,   role: 'd2' },
          { x0: 6,  y0: 25, x1: 20, y1: 45, shape: 'rect', floor: DIAMOND, role: 'west_radar' },
          { x0: 24, y0: 23, x1: 42, y1: 42, shape: 'oct',  floor: PLAZA,   role: 'kobo_hall' },
          { x0: 46, y0: 23, x1: 63, y1: 43, shape: 'oct',  floor: DIAMOND, role: 'zeta_hall' },
          { x0: 66, y0: 26, x1: 74, y1: 44, shape: 'rect', floor: PLAZA,   role: 'd3' },
          { x0: 7,  y0: 49, x1: 24, y1: 62, shape: 'oct',  floor: FLOOR,   role: 'spawn' },
          { x0: 28, y0: 47, x1: 52, y1: 63, shape: 'rect', floor: DIAMOND, role: 'south_deck' },
          { x0: 56, y0: 48, x1: 72, y1: 62, shape: 'oct',  floor: PLAZA,   role: 'exit' },
        ];

        if (arch === 'glacier_spy_bastion') {
          fillRect(21, 20, 23, 45, GLACIAL);
          fillRect(43, 20, 45, 45, GLACIAL);
          fillRect(24, 19, 63, 21, GLACIAL);
          fillRect(24, 44, 63, 46, GLACIAL);
        }

        for (const wd of wards) {
          const bCx = Math.floor((wd.x0 + wd.x1) / 2);
          const bCy = Math.floor((wd.y0 + wd.y1) / 2);
          const rx = Math.floor((wd.x1 - wd.x0) / 2);
          const ry = Math.floor((wd.y1 - wd.y0) / 2);
          wd.cx = bCx; wd.cy = bCy;

          // Clean 1-TILE THICK glacial & storm-glass walls so doors and glass killholes sit 100% FLUSH!
          if (wd.shape === 'oct') {
            fillOctagon(bCx, bCy, rx, ry, WALL);
            fillOctagon(bCx, bCy, rx - 1, ry - 1, FLOOR);
            fillOctagon(bCx, bCy, Math.max(2, rx - 3), Math.max(2, ry - 3), wd.floor);
          } else {
            fillRect(wd.x0, wd.y0, wd.x1, wd.y1, WALL);
            fillRect(wd.x0 + 1, wd.y0 + 1, wd.x1 - 1, wd.y1 - 1, FLOOR);
            if (rx >= 4 && ry >= 4) fillRect(wd.x0 + 3, wd.y0 + 3, wd.x1 - 3, wd.y1 - 3, wd.floor);
          }

          // Translucent Zeta Storm-Laser Observation Glass killholes on 1-tile North & South faces!
          for (const gx of [bCx - 3, bCx - 2, bCx + 2, bCx + 3]) {
            if (get(gx, wd.y0) === WALL && isWalkable(get(gx, wd.y0 + 1))) set(gx, wd.y0, GLASS);
            if (get(gx, wd.y1) === WALL && isWalkable(get(gx, wd.y1 - 1))) set(gx, wd.y1, GLASS);
          }
        }

        // Grand glacial ice causeways & bridged storm-water walkways linking all 10 wards!
        carveTunnel(7, 23, 72, 23, 2, WALK);
        carveTunnel(7, 46, 72, 46, 2, WALK);
        carveTunnel(25, 7, 25, 62, 2, WALK);
        carveTunnel(51, 7, 51, 62, 2, WALK);
        carveTunnel(33, 17, 33, 49, 3, WALK);
        carveTunnel(54, 17, 54, 49, 3, WALK);
        carveTunnel(18, 33, 68, 33, 3, WALK);

        // Flush arched Glacier-Spy security doors ONLY on sides opening onto real causeways/walkways (zero ocean dead-end stubs!)
        const hasPathBeyond = (sx, sy, vx, vy) => {
          for (let step = 1; step <= 4; step++) {
            const tx = sx + vx * step, ty = sy + vy * step;
            const tt = get(tx, ty);
            if (isWalkable(tt)) return true;
            if (isBarrier(tt)) return false;
          }
          return false;
        };
        for (const wd of wards) {
          const bCx = wd.cx, bCy = wd.cy;
          for (const [dy, outDir] of [[wd.y0, -1], [wd.y1, 1]]) {
            if ((get(bCx, dy) === WALL || get(bCx, dy) === WALK || get(bCx, dy) === FLOOR) && hasPathBeyond(bCx, dy, 0, outDir)) {
              set(bCx - 1, dy, WALL); set(bCx + 1, dy, WALL);
              for (let s = 1; s <= 4; s++) {
                const ty = dy + outDir * s;
                if (isWalkable(get(bCx, ty))) break;
                if (isLiquid(get(bCx, ty))) set(bCx, ty, BRIDGE);
              }
              if (!isWalkable(get(bCx, dy - outDir))) set(bCx, dy - outDir, WALK);
              placeCleanDoor(bCx, dy);
            }
          }
          for (const [dx, outDir] of [[wd.x0, -1], [wd.x1, 1]]) {
            if ((get(dx, bCy) === WALL || get(dx, bCy) === WALK || get(dx, bCy) === FLOOR) && hasPathBeyond(dx, bCy, outDir, 0)) {
              set(dx, bCy - 1, WALL); set(dx, bCy + 1, WALL);
              for (let s = 1; s <= 4; s++) {
                const tx = dx + outDir * s;
                if (isWalkable(get(tx, bCy))) break;
                if (isLiquid(get(tx, bCy))) set(tx, bCy, BRIDGE);
              }
              if (!isWalkable(get(dx - outDir, bCy))) set(dx - outDir, bCy, WALK);
              placeCleanDoor(dx, bCy);
            }
          }
        }

        const byRole = r => wards.find(w => w.role === r);
        const wKobo = byRole('kobo_hall'), wZeta = byRole('zeta_hall');
        const wD1 = byRole('d1'), wD2 = byRole('d2'), wD3 = byRole('d3');
        const wSpawn = byRole('spawn'), wExit = byRole('exit');

        // Kobo Storm-Shaman Glacier Sanctum
        addProp('kobo_rain_shrine', wKobo.cx, wKobo.cy - 1);
        addProp('glacier_storm_pillar', wKobo.cx - 4, wKobo.cy + 2);
        addProp('glacier_storm_pillar', wKobo.cx + 4, wKobo.cy + 2);
        addProp('kobo_storm_brazier', wKobo.cx - 4, wKobo.cy - 3);
        addProp('kobo_storm_brazier', wKobo.cx + 4, wKobo.cy - 3);
        addProp('thermal_shock_trap', wKobo.cx, wKobo.cy + 4, { flat: true });

        // Zeta Secret-Agent Observation Hub
        addProp('zeta_spy_terminal', wZeta.cx, wZeta.cy - 2);
        addProp('h3ro_floor_mosaic', wZeta.cx, wZeta.cy + 2, { flat: true });
        addProp('zeta_agent_case', wZeta.cx - 4, wZeta.cy + 2);
        addProp('zeta_agent_case', wZeta.cx + 4, wZeta.cy + 2);
        addProp('kobo_storm_brazier', wZeta.cx - 4, wZeta.cy - 3);
        addProp('kobo_storm_brazier', wZeta.cx + 4, wZeta.cy - 3);

        for (const wd of [byRole('north_spy'), byRole('west_radar'), byRole('south_deck')]) {
          addProp('zeta_spy_terminal', wd.cx - 3, wd.cy - 1);
          addProp('glacier_storm_pillar', wd.cx + 3, wd.cy - 1);
          addProp('kobo_storm_brazier', wd.cx, wd.cy - 2);
          addProp('thermal_shock_trap', wd.cx, wd.cy + 2, { flat: true });
        }

        spawn = { x: wSpawn.cx, y: wSpawn.cy };
        addProp('h3ro_descent_stair', wD1.cx, wD1.cy);
        addProp('kobo_storm_brazier', wD1.cx - 3, wD1.cy);
        addProp('h3ro_descent_stair', wD2.cx, wD2.cy);
        addProp('kobo_storm_brazier', wD2.cx + 3, wD2.cy);
        addProp('h3ro_descent_stair', wD3.cx, wD3.cy);
        addProp('hell_return_vestibule', wExit.cx, wExit.cy);
        addProp('kobo_storm_brazier', wExit.cx - 3, wExit.cy);

        mainFocus = { x: wZeta.cx, y: wZeta.cy };
        altFocus = { x: wKobo.cx, y: wKobo.cy };
        goals.push(
          { x: wD1.cx, y: wD1.cy }, { x: wD2.cx, y: wD2.cy }, { x: wD3.cx, y: wD3.cy },
          { x: wExit.cx, y: wExit.cy }, { x: wKobo.cx, y: wKobo.cy }, { x: wZeta.cx, y: wZeta.cy }
        );
      } else {
        // ice_bergs_spy: DCSS layout_ice_bergs — 15 glacial spy icebergs adrift across an 80x70 Cocytus storm ocean!
        fillRect(3, 3, w - 4, h - 4, GLACIAL);
        const bergs = [];
        for (let gy = 0; gy < 3; gy++) {
          for (let gx = 0; gx < 5; gx++) {
            const px = Math.round(10 + gx * 15);
            const py = Math.round(13 + gy * 22 + ((gx & 1) ? 4 : -4));
            fillOctagon(px, py, 6, 5, FLOOR);
            fillOctagon(px, py, 4, 3, ((gx + gy) & 1) ? DIAMOND : PLAZA);
            bergs.push({ x: px, y: py, gx, gy });
          }
        }
        for (const a of bergs) {
          for (const b of bergs) {
            if ((b.gx === a.gx + 1 && b.gy === a.gy) || (b.gx === a.gx && b.gy === a.gy + 1)) {
              carveTunnel(a.x, a.y, b.x, b.y, 2, WALK);
            }
          }
        }
        spawn = { x: bergs[10].x, y: bergs[10].y };
        addProp('kobo_rain_shrine', bergs[7].x, bergs[7].y - 2);
        addProp('h3ro_floor_mosaic', bergs[7].x, bergs[7].y + 1, { flat: true });
        addProp('h3ro_descent_stair', bergs[0].x, bergs[0].y);
        addProp('h3ro_descent_stair', bergs[4].x, bergs[4].y);
        addProp('h3ro_descent_stair', bergs[9].x, bergs[9].y);
        addProp('hell_return_vestibule', bergs[14].x, bergs[14].y);
        for (let i = 0; i < bergs.length; i++) {
          if (i % 2 === 0) addProp('zeta_spy_terminal', bergs[i].x - 3, bergs[i].y);
          else addProp('glacier_storm_pillar', bergs[i].x - 3, bergs[i].y);
          addProp('kobo_storm_brazier', bergs[i].x + 3, bergs[i].y - 1);
          addProp('thermal_shock_trap', bergs[i].x, bergs[i].y + 2, { flat: true });
        }
        mainFocus = { x: bergs[7].x, y: bergs[7].y };
        altFocus = { x: bergs[4].x, y: bergs[4].y };
        goals.push({ x: bergs[0].x, y: bergs[0].y }, { x: bergs[4].x, y: bergs[4].y }, { x: bergs[14].x, y: bergs[14].y });
      }
    }

    // =========================================================================
    // FLOOR 3: FULL 80x70 DCSS HELL:$ — WEST GEHENNA LAVA vs EAST COCYTUS GLACIAL CLASH!
    // =========================================================================
    else {
      mainFocus = { x: cx, y: cy - 0.75 };
      altFocus = { x: cx, y: h - 7 };

      // 1. TRUE DUAL-ELEMENT OUTER LABYRINTH & MOAT (West x < cx = Gehenna LAVA, East x >= cx = Cocytus GLACIAL!)
      const citadelBox = { x0: cx - 23, y0: cy - 17, x1: cx + 23, y1: cy + 17 };
      for (let y = 3; y < h - 3; y++) {
        for (let x = 3; x < w - 3; x++) {
          const n = fbm(x * 0.09, y * 0.09, baseSeed);
          if (n < 0.35) set(x, y, x < cx ? LAVA : GLACIAL);
          else if (n < 0.58) set(x, y, FLOOR);
          else set(x, y, WALL);
        }
      }
      // Elemental Moat Ring around the Central Convergence Citadel!
      for (let y = cy - 19; y <= cy + 19; y++) {
        for (let x = cx - 24; x <= cx + 24; x++) {
          if (!inB(x, y)) continue;
          const ax = Math.abs(x - cx) / 24, ay = Math.abs(y - cy) / 19;
          if (ax <= 1.0 && ay <= 1.0 && (ax + ay) <= 1.46) {
            set(x, y, x < cx ? LAVA : GLACIAL);
          }
        }
      }

      const outerRooms = buildMultiRooms({
        avoidBox: citadelBox,
        count: 14,
        minR: 6,
        maxR: 10,
        liquidTile: (rx) => rx < cx ? LAVA : GLACIAL,
        diamondChance: 0.35,
        liquidChance: 0.25,
        glassChance: 0.30,
        doorChance: 0.50,
      });

      for (let i = 0; i < outerRooms.length; i++) {
        const r = outerRooms[i];
        if (r.cx < cx) {
          addProp(i % 2 === 0 ? 'kaela_smelter_pot' : 'forge_magma_pillar', r.cx - 2, r.cy - 1);
          addProp('forge_lava_brazier', r.cx + 2, r.cy + 1);
        } else {
          addProp(i % 2 === 0 ? 'zeta_spy_terminal' : 'glacier_storm_pillar', r.cx + 2, r.cy - 1);
          addProp('kobo_storm_brazier', r.cx - 2, r.cy + 1);
        }
        addProp('thermal_shock_trap', r.cx, r.cy + 2, { flat: true });
      }

      // 2. Monumental Central holoh3ro Elemental Convergence Boss Citadel (3 Hell:$ variants!)
      if (arch === 'convergence_citadel') {
        fillOctagon(cx, cy, 18, 14, WALL);
        fillOctagon(cx, cy, 16, 12, FLOOR);
        fillOctagon(cx, cy, 12, 9, DIAMOND);
        // Translucent Zeta Storm-Laser Glass observation seam along North/South Citadel walls!
        for (const gx of [cx - 8, cx - 7, cx - 6, cx + 6, cx + 7, cx + 8]) {
          if (get(gx, cy - 13) === WALL) set(gx, cy - 13, GLASS);
          if (get(gx, cy + 13) === WALL) set(gx, cy + 13, GLASS);
        }
        // West Kaela Forge Treasury Wing & East Kobo/Zeta Glacial Spy Treasury Wing!
        fillOctagon(cx - 21, cy, 6, 6, WALL);
        fillOctagon(cx - 21, cy, 4, 4, PLAZA);
        fillOctagon(cx + 21, cy, 6, 6, WALL);
        fillOctagon(cx + 21, cy, 4, 4, DIAMOND);

        carveTunnel(cx, cy + 11, cx, h - 6, 3, WALK);
        carveTunnel(cx, 6, cx, cy - 11, 3, WALK);
        carveTunnel(6, cy, cx - 16, cy, 3, WALK);
        carveTunnel(cx + 16, cy, w - 7, cy, 3, WALK);

        // Flush arched gates on all 4 cardinal walls!
        for (const dy of [cy + 13, cy - 13]) {
          set(cx - 2, dy, GLASS); set(cx - 1, dy, WALL); set(cx + 1, dy, WALL); set(cx + 2, dy, GLASS);
          set(cx, dy - 1, WALK); set(cx, dy + 1, WALK);
          placeCleanDoor(cx, dy);
        }
        for (const dx of [cx - 17, cx + 17]) {
          for (let wy = cy - 7; wy <= cy + 7; wy++) if (isWalkable(get(dx, wy))) set(dx, wy, WALL);
          set(dx, cy - 3, GLASS); set(dx, cy + 3, GLASS);
          set(dx - 1, cy, WALK); set(dx + 1, cy, WALK);
          placeCleanDoor(dx, cy);
        }

        fillRect(cx - 1, cy - 9, cx + 1, cy + 10, WALK);
        fillRect(cx - 13, cy - 1, cx + 13, cy + 1, WALK);

        // HERO SANCTUARY: Gehenna-Cocytus Rune + ALL 3 LOCKED 50PX SD ID GEN 3 STATUES!
        addProp('h3ro_floor_mosaic', cx, cy + 4, { flat: true });
        addProp('h3ro_rune_shrine', cx, cy);
        addProp('zeta_statue', cx, cy - 5);          // Vestia Zeta — North Center Spy Overseer!
        addProp('kaela_statue', cx - 5, cy - 3);     // Kaela Kovalskia — West Volcanic Forge!
        addProp('kobo_statue', cx + 5, cy - 3);      // Kobo Kanaeru — East Storm Glacier!

        addProp('kaela_anvil_altar', cx - 8, cy + 4);
        addProp('kobo_rain_shrine', cx + 8, cy + 4);
        addProp('kaela_smelter_pot', cx - 9, cy - 5);
        addProp('zeta_spy_terminal', cx + 9, cy - 5);
        addProp('forge_magma_pillar', cx - 5, cy + 7);
        addProp('glacier_storm_pillar', cx + 5, cy + 7);
        addProp('forge_lava_brazier', cx - 3, cy - 3);
        addProp('kobo_storm_brazier', cx + 3, cy - 3);
        addProp('forge_lava_brazier', cx - 3, cy + 3);
        addProp('kobo_storm_brazier', cx + 3, cy + 3);

        // West Forge Boss Treasury & East Glacial Spy Boss Treasury!
        addProp('h3ro_treasury_coffer', cx - 22, cy - 2);
        addProp('h3ro_treasury_coffer', cx - 22, cy + 2);
        addProp('kaela_smelter_pot', cx - 19, cy - 3);
        addProp('h3ro_treasury_coffer', cx + 22, cy - 2);
        addProp('h3ro_treasury_coffer', cx + 22, cy + 2);
        addProp('zeta_agent_case', cx + 19, cy - 3);
        goals.push({ x: cx, y: cy }, { x: cx - 21, y: cy }, { x: cx + 21, y: cy });
      } else if (arch === 'forge_glacier_clash') {
        // Monumental Split X-Fortress with 4 corner glass killholes!
        fillRect(cx - 17, cy - 13, cx + 17, cy + 13, WALL);
        fillRect(cx - 15, cy - 11, cx + 15, cy + 11, FLOOR);
        fillRect(cx - 9, cy - 7, cx + 9, cy + 7, PLAZA);
        for (const [px, py] of [[cx - 11, cy - 8], [cx + 11, cy - 8], [cx - 11, cy + 8], [cx + 11, cy + 8]]) {
          fillRect(px - 2, py - 2, px + 2, py + 2, WALL);
          set(px, py - 2, GLASS); set(px, py + 2, GLASS);
        }
        carveTunnel(cx, 6, cx, h - 6, 3, WALK);
        carveTunnel(6, cy, w - 7, cy, 3, WALK);
        for (const dy of [cy - 13, cy + 13]) {
          set(cx - 2, dy, GLASS); set(cx - 1, dy, WALL); set(cx + 1, dy, WALL); set(cx + 2, dy, GLASS);
          set(cx, dy - 1, WALK); set(cx, dy + 1, WALK);
          placeCleanDoor(cx, dy);
        }
        for (const dx of [cx - 17, cx + 17]) {
          set(dx, cy - 2, GLASS); set(dx, cy - 1, WALL); set(dx, cy + 1, WALL); set(dx, cy + 2, GLASS);
          set(dx - 1, cy, WALK); set(dx + 1, cy, WALK);
          placeCleanDoor(dx, cy);
        }

        addProp('h3ro_rune_shrine', cx, cy);
        addProp('h3ro_floor_mosaic', cx, cy + 4, { flat: true });
        addProp('kaela_statue', cx, cy - 5);
        addProp('zeta_statue', cx - 5, cy - 3);
        addProp('kobo_statue', cx + 5, cy - 3);
        addProp('kaela_anvil_altar', cx - 7, cy + 3);
        addProp('kobo_rain_shrine', cx + 7, cy + 3);
        addProp('h3ro_treasury_coffer', cx - 13, cy - 3);
        addProp('h3ro_treasury_coffer', cx - 13, cy + 3);
        addProp('h3ro_treasury_coffer', cx + 13, cy - 3);
        addProp('h3ro_treasury_coffer', cx + 13, cy + 3);
        addProp('forge_lava_brazier', cx - 3, cy - 3);
        addProp('kobo_storm_brazier', cx + 3, cy - 3);
        addProp('forge_lava_brazier', cx - 3, cy + 3);
        addProp('kobo_storm_brazier', cx + 3, cy + 3);
        goals.push({ x: cx, y: cy }, { x: cx - 13, y: cy }, { x: cx + 13, y: cy });
      } else {
        // spy_command_core: Monumental Diamond Secret-Agent Core suspended between Lava & Glacial Sea!
        fillDiamond(cx, cy, 22, 16, WALL);
        fillDiamond(cx, cy, 19, 13, FLOOR);
        fillDiamond(cx, cy, 14, 9, DIAMOND);
        carveTunnel(cx, 6, cx, h - 6, 3, WALK);
        carveTunnel(6, cy, w - 7, cy, 3, WALK);

        addProp('h3ro_rune_shrine', cx, cy);
        addProp('h3ro_floor_mosaic', cx, cy + 4, { flat: true });
        addProp('kobo_statue', cx, cy - 5);
        addProp('kaela_statue', cx - 5, cy - 3);
        addProp('zeta_statue', cx + 5, cy - 3);
        addProp('zeta_spy_terminal', cx - 8, cy + 3);
        addProp('zeta_agent_case', cx + 8, cy + 3);
        addProp('h3ro_treasury_coffer', cx - 13, cy - 1);
        addProp('h3ro_treasury_coffer', cx - 13, cy + 2);
        addProp('h3ro_treasury_coffer', cx + 13, cy - 1);
        addProp('h3ro_treasury_coffer', cx + 13, cy + 2);
        addProp('forge_lava_brazier', cx - 3, cy - 3);
        addProp('kobo_storm_brazier', cx + 3, cy - 3);
        addProp('forge_lava_brazier', cx - 3, cy + 3);
        addProp('kobo_storm_brazier', cx + 3, cy + 3);
        goals.push({ x: cx, y: cy }, { x: cx - 13, y: cy }, { x: cx + 13, y: cy });
      }

      // Clean Obsidian Thermal Seam where West LAVA directly touches East GLACIAL along x = cx!
      for (let y = 3; y < h - 3; y++) {
        const l = get(cx - 1, y), r = get(cx, y);
        if (l === LAVA && r === GLACIAL) set(cx, y, WALL);
      }

      // South Arrival Quay & Direct Exit Portal back to Vestibule
      fillOctagon(cx, h - 7, 9, 4, PLAZA);
      addProp('hell_return_vestibule', cx, h - 7);
      addProp('forge_lava_brazier', cx - 4, h - 7);
      addProp('kobo_storm_brazier', cx + 4, h - 7);
      addProp('thermal_shock_trap', cx - 2, h - 12, { flat: true });
      addProp('thermal_shock_trap', cx + 2, h - 12, { flat: true });
      spawn = { x: cx, y: h - 6 };
      goals.push({ x: cx, y: h - 7 });
      if (outerRooms.length) goals.push({ x: outerRooms[0].cx, y: outerRooms[0].cy });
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
        carveOrth(spawn.x, spawn.y, g.x, g.y, 2, WALK);
        vis = runBfs();
      }
    }
    const valid = goals.every(g => vis[g.y * w + g.x] === 1);

    // Seal any disconnected tiny walkable floor pockets back to WALL!
    for (let y = 2; y < h - 2; y++) {
      for (let x = 2; x < w - 2; x++) {
        const idx = y * w + x;
        if (!vis[idx] && isWalkable(cells[idx])) cells[idx] = WALL;
      }
    }

    let doors = 0;
    for (let i = 0; i < cells.length; i++) if (cells[i] === DOOR) doors++;

    return {
      seed: String(seedStr || 'h3ro-01'),
      floor: fl,
      archetype: arch,
      archetypeLabel: archObj.label,
      w, h, cells, props,
      spawn, mainFocus, altFocus, goals, doors, valid,
    };
  }

  return {
    WALL, FLOOR, PLAZA, WALK, DIAMOND, GLASS, DOOR, LAVA, GLACIAL, BRIDGE,
    FLOOR_ARCHETYPES, generate, isWalkable, isLiquid, isBarrier,
  };
})();
