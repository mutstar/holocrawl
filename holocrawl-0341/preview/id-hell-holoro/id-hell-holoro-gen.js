// ID Gen 2 holoro Tartarus + Dis Hell (1-3F · FULL 80x70 DCSS HELL SCALE · 1 Rune)
//   1F Tartarus (80x70): Ollie's Crimson Zombie Catacombs & Checkered Chessboard Crypts (layout_catacombs / layout_grid_maze / layout_honeycomb)
//   2F Dis (80x70):      Anya & Reine's Iron City of Dis & Peacock-Glass Killhole Subdivisions (layout_regular_city / layout_subdivisions / layout_overlapping_boxes)
//   3F Hell:$ (80x70):   Full 80x70 outer Tartarus-Dis labyrinth + necrotic moat surrounding a monumental 42x32 holoro Boss Citadel
//                        (All 3 locked 50px SD statues: Ollie, Anya, Reine + Tartarus-Dis Rune + Boss Treasury!)
window.HoloIdHoloro = (() => {
  const WALL = 0, FLOOR = 1, PLAZA = 2, WALK = 3, CHESS = 4, GLASS = 5, DOOR = 6, MOAT = 7, BRIDGE = 8;

  const FLOOR_ARCHETYPES = {
    1: [
      { id: 'tartarus_catacombs', label: '올리 진홍 묘지 카타콤 (80×70 · layout_catacombs)' },
      { id: 'chess_grid_maze', label: '좀비 체스 격자 미궁 (80×70 · layout_grid_maze)' },
      { id: 'bone_honeycomb', label: '타르타로스 육각 묘실 (80×70 · layout_honeycomb)' },
    ],
    2: [
      { id: 'dis_iron_city', label: '디스 강철·크리스 구획 도시 (80×70 · layout_regular_city)' },
      { id: 'dis_subdivisions', label: '공작 수정 킬홀 요새 구획 (80×70 · layout_subdivisions)' },
      { id: 'blade_vault_boxes', label: '중첩 강철 무기고 미궁 (80×70 · layout_overlapping_boxes)' },
    ],
    3: [
      { id: 'ollie_grand_citadel', label: '외곽 미로 + 진홍 체스·칼날 대성전 (80×70 · Hell:$)' },
      { id: 'anya_iron_bastion', label: '외곽 미로 + 안야 디스 강철 X-요새 (80×70 · Hell:$)' },
      { id: 'reine_peacock_cathedral', label: '외곽 미로 + 레이네 공작 삼위일체 성당 (80×70 · Hell:$)' },
    ],
  };

  function hashStr(str) {
    let h = 2166136261 >>> 0;
    const s = String(str || 'holoro-01');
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
    return t === FLOOR || t === PLAZA || t === WALK || t === CHESS || t === DOOR || t === BRIDGE;
  }

  function isBarrier(t) {
    return t === WALL || t === GLASS;
  }

  function generate(seedStr = 'holoro-01', floor = 1, forceArch = '') {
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
            if (cur === MOAT) set(nx, ny, BRIDGE);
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
      const { avoidBox, count, minR, maxR, chessChance = 0.25, moatChance = 0.2, glassChance = 0.35, doorChance = 0.6 } = opts;
      const rooms = [];
      const overlaps = (a, b, pad = 2) =>
        !(a.x1 + pad < b.x0 || b.x1 + pad < a.x0 || a.y1 + pad < b.y0 || b.y1 + pad < a.y0);

      for (let att = 0; att < count * 15 && rooms.length < count; att++) {
        const rw = rInt(minR, maxR);
        const rh = rInt(minR, Math.max(minR, maxR - 2));
        const x0 = rInt(4, w - rw - 5);
        const y0 = rInt(4, h - rh - 5);
        const r = { x0, y0, x1: x0 + rw, y1: y0 + rh, cx: Math.floor(x0 + rw / 2), cy: Math.floor(y0 + rh / 2), rw, rh };
        if (avoidBox && overlaps(r, avoidBox, 2)) continue;
        if (rooms.some(o => overlaps(r, o, 2))) continue;
        rooms.push(r);

        const isChess = rng() < chessChance;
        const innerTile = isChess ? CHESS : PLAZA;
        if (att % 4 === 0) {
          fillOctagon(r.cx, r.cy, rw / 2, rh / 2, FLOOR);
          fillOctagon(r.cx, r.cy, Math.max(2, rw / 2 - 2), Math.max(2, rh / 2 - 2), innerTile);
        } else {
          fillRect(r.x0, r.y0, r.x1, r.y1, FLOOR);
          if (rw >= 7 && rh >= 6) fillRect(r.x0 + 2, r.y0 + 2, r.x1 - 2, r.y1 - 2, innerTile);
          if (rw >= 7 && rh >= 6) {
            set(r.x0, r.y0, WALL); set(r.x1, r.y0, WALL); set(r.x0, r.y1, WALL); set(r.x1, r.y1, WALL);
          }
        }
        if (rw >= 9 && rh >= 8 && rng() < moatChance) {
          fillRect(r.cx - 2, r.cy - 1, r.cx + 2, r.cy + 1, MOAT);
          set(r.cx, r.cy, PLAZA);
        }
        if (rw >= 8 && rng() < glassChance) {
          for (let gx = r.cx - 2; gx <= r.cx + 2; gx++) {
            if (get(gx, r.y0 - 1) === WALL && get(gx, r.y0 - 2) !== WALL) set(gx, r.y0 - 1, GLASS);
          }
        }
        if (rw >= 10 && rh >= 8) {
          for (const [px, py] of [[r.x0 + 2, r.y0 + 2], [r.x1 - 2, r.y0 + 2], [r.x0 + 2, r.y1 - 2], [r.x1 - 2, r.y1 - 2]]) {
            if (isWalkable(get(px, py))) set(px, py, WALL);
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
    // FLOOR 1: 80x70 DCSS TARTARUS — OLLIE'S CRIMSON ZOMBIE CATACOMBS & CHESSBOARD CRYPTS!
    // =========================================================================
    if (fl === 1) {
      if (arch === 'tartarus_catacombs' || arch === 'chess_grid_maze') {
        // Central Gothic Chessboard Necropolis Hall + 24 surrounding Tartarus catacomb chambers!
        const centerBox = { x0: cx - 12, y0: cy - 10, x1: cx + 12, y1: cy + 10 };
        fillOctagon(cx, cy, 12, 10, WALL);
        fillOctagon(cx, cy, 10, 8, CHESS);
        // Necrotic moats flanking north/south edges of the chess hall
        fillRect(cx - 8, cy - 8, cx - 5, cy - 7, MOAT);
        fillRect(cx + 5, cy - 8, cx + 8, cy - 7, MOAT);

        const rooms = buildMultiRooms({
          avoidBox: centerBox,
          count: 24,
          minR: 6,
          maxR: 11,
          chessChance: arch === 'chess_grid_maze' ? 0.55 : 0.30,
          moatChance: 0.25,
          glassChance: 0.25,
          doorChance: 0.65,
        });

        for (const [dx, dy, tx, ty] of [
          [cx, cy - 9, cx, 10],
          [cx, cy + 9, cx, h - 10],
          [cx - 11, cy, 12, cy],
          [cx + 11, cy, w - 12, cy],
        ]) {
          carveTunnel(dx, dy, tx, ty, 2, WALK);
          if (dx === cx) {
            set(dx - 1, dy, WALL); set(dx + 1, dy, WALL);
            set(dx, dy - 1, WALK); set(dx, dy + 1, WALK);
          } else {
            set(dx, dy - 1, WALL); set(dx, dy + 1, WALL);
            set(dx - 1, dy, WALK); set(dx + 1, dy, WALK);
          }
          placeCleanDoor(dx, dy);
        }

        // Central Ollie Chessboard Hall props
        addProp('holoro_floor_mosaic', cx, cy, { flat: true });
        addProp('udin_zombie_shrine', cx, cy - 4);
        addProp('ollie_chess_pedestal', cx - 5, cy - 2);
        addProp('ollie_chess_pedestal', cx + 5, cy - 2);
        addProp('ollie_sword_gravestone', cx - 5, cy + 3);
        addProp('ollie_sword_gravestone', cx + 5, cy + 3);
        addProp('tartarus_crimson_brazier', cx - 3, cy - 5);
        addProp('tartarus_crimson_brazier', cx + 3, cy - 5);
        addProp('tartarus_crimson_brazier', cx - 3, cy + 5);
        addProp('tartarus_crimson_brazier', cx + 3, cy + 5);
        for (const [tx, ty] of [[cx - 3, cy], [cx + 3, cy], [cx, cy + 4]]) addProp('tartarus_soul_trap', tx, ty, { flat: true });

        const pickCorner = (tx, ty) => rooms.reduce((b, r) =>
          Math.hypot(r.cx - tx, r.cy - ty) < Math.hypot(b.cx - tx, b.cy - ty) ? r : b, rooms[0]);
        const rSpawn = pickCorner(6, h - 6);
        const rD1 = pickCorner(6, 6);
        const rD2 = pickCorner(w - 6, 6);
        const rD3 = pickCorner(w - 6, cy);
        const rExit = pickCorner(w - 6, h - 6);

        spawn = { x: rSpawn.cx, y: rSpawn.cy };
        addProp('holoro_descent_stair', rD1.cx, rD1.cy);
        addProp('holoro_descent_stair', rD2.cx, rD2.cy);
        if (rD3 !== rD1 && rD3 !== rD2) addProp('holoro_descent_stair', rD3.cx, rD3.cy);
        addProp('hell_return_vestibule', rExit.cx, rExit.cy);

        for (let i = 0; i < rooms.length; i++) {
          const r = rooms[i];
          if (i % 3 === 0) addProp('ollie_sword_gravestone', r.cx - 2, r.cy - 1);
          if (i % 4 === 1) addProp('ollie_chess_pedestal', r.cx + 2, r.cy);
          if (i % 2 === 0) addProp('tartarus_crimson_brazier', r.cx + 2, r.cy - 2);
          if (i % 3 === 1) addProp('tartarus_soul_trap', r.cx, r.cy + 2, { flat: true });
        }

        mainFocus = { x: cx, y: cy };
        altFocus = { x: rD1.cx, y: rD1.cy };
        goals.push({ x: cx, y: cy }, { x: rD1.cx, y: rD1.cy }, { x: rD2.cx, y: rD2.cy }, { x: rExit.cx, y: rExit.cy });
      } else {
        // bone_honeycomb: DCSS layout_honeycomb — 15 interlocking octagonal/hexagonal crypt chambers across 80x70!
        const pods = [];
        for (let gy = 0; gy < 3; gy++) {
          for (let gx = 0; gx < 5; gx++) {
            const px = Math.round(10 + gx * 15);
            const py = Math.round(13 + gy * 22 + ((gx & 1) ? 4 : -4));
            fillOctagon(px, py, 7, 6, FLOOR);
            fillOctagon(px, py, 5, 4, ((gx + gy) & 1) ? CHESS : PLAZA);
            pods.push({ x: px, y: py, gx, gy });
          }
        }
        for (const a of pods) {
          for (const b of pods) {
            if ((b.gx === a.gx + 1 && b.gy === a.gy) || (b.gx === a.gx && b.gy === a.gy + 1)) {
              carveTunnel(a.x, a.y, b.x, b.y, 2, WALK);
            }
          }
        }
        spawn = { x: pods[10].x, y: pods[10].y };
        addProp('holoro_floor_mosaic', pods[7].x, pods[7].y, { flat: true });
        addProp('udin_zombie_shrine', pods[7].x, pods[7].y - 3);
        addProp('holoro_descent_stair', pods[0].x, pods[0].y);
        addProp('holoro_descent_stair', pods[4].x, pods[4].y);
        addProp('holoro_descent_stair', pods[9].x, pods[9].y);
        addProp('hell_return_vestibule', pods[14].x, pods[14].y);
        for (let i = 0; i < pods.length; i++) {
          addProp(i % 2 === 0 ? 'ollie_sword_gravestone' : 'ollie_chess_pedestal', pods[i].x - 3, pods[i].y);
          addProp('tartarus_crimson_brazier', pods[i].x + 3, pods[i].y - 2);
          addProp('tartarus_soul_trap', pods[i].x, pods[i].y + 3, { flat: true });
        }
        mainFocus = { x: pods[7].x, y: pods[7].y };
        altFocus = { x: pods[4].x, y: pods[4].y };
        goals.push({ x: pods[0].x, y: pods[0].y }, { x: pods[4].x, y: pods[4].y }, { x: pods[14].x, y: pods[14].y });
      }
    }

    // =========================================================================
    // FLOOR 2: 80x70 DCSS IRON CITY OF DIS — ANYA KRIS FORTRESS & REINE PEACOCK GLASS KILLHOLES!
    // =========================================================================
    else if (fl === 2) {
      if (arch === 'dis_iron_city' || arch === 'dis_subdivisions') {
        // Authentic DCSS Iron City of Dis: varied asymmetric steel fortress wards, 1-tile flush walls,
        // translucent Peacock Glass observation killholes, necrotic iron canals, & grand staggered avenues!
        fillRect(4, 4, w - 5, h - 5, FLOOR);
        // Sculpted outer bastion walls + irregular beveled corners
        for (let y = 4; y < h - 4; y++) {
          for (let x = 4; x < w - 4; x++) {
            const dx = Math.abs(x - cx) / 37, dy = Math.abs(y - cy) / 32;
            if (dx + dy > 1.78) set(x, y, WALL);
          }
        }
        // Asymmetric varied Dis fortress wards (NO uniform 4x3 cookie-cutter rectangles!)
        const wards = [
          { x0: 7,  y0: 7,  x1: 23, y1: 21, shape: 'oct',  floor: CHESS, role: 'd1' },
          { x0: 27, y0: 6,  x1: 49, y1: 18, shape: 'rect', floor: PLAZA, role: 'north_hall' },
          { x0: 53, y0: 7,  x1: 72, y1: 22, shape: 'oct',  floor: FLOOR, role: 'd2' },
          { x0: 6,  y0: 25, x1: 20, y1: 45, shape: 'rect', floor: FLOOR, role: 'west_armory' },
          { x0: 24, y0: 23, x1: 42, y1: 42, shape: 'oct',  floor: PLAZA, role: 'anya_hall' },
          { x0: 46, y0: 23, x1: 63, y1: 43, shape: 'oct',  floor: CHESS, role: 'reine_hall' },
          { x0: 66, y0: 26, x1: 74, y1: 44, shape: 'rect', floor: PLAZA, role: 'd3' },
          { x0: 7,  y0: 49, x1: 24, y1: 62, shape: 'oct',  floor: FLOOR, role: 'spawn' },
          { x0: 28, y0: 47, x1: 52, y1: 63, shape: 'rect', floor: CHESS, role: 'south_barracks' },
          { x0: 56, y0: 48, x1: 72, y1: 62, shape: 'oct',  floor: PLAZA, role: 'exit' },
        ];

        // Sunken necrotic iron moat basins framing the central Anya & Reine Citadels!
        fillRect(21, 20, 23, 45, MOAT);
        fillRect(43, 20, 45, 45, MOAT);
        fillRect(24, 19, 63, 21, MOAT);
        fillRect(24, 44, 63, 46, MOAT);

        for (const wd of wards) {
          const bCx = Math.floor((wd.x0 + wd.x1) / 2);
          const bCy = Math.floor((wd.y0 + wd.y1) / 2);
          const rx = Math.floor((wd.x1 - wd.x0) / 2);
          const ry = Math.floor((wd.y1 - wd.y0) / 2);
          wd.cx = bCx; wd.cy = bCy;

          // Clean 1-TILE THICK fortress walls so Peacock Glass & Doors sit 100% FLUSH!
          if (wd.shape === 'oct') {
            fillOctagon(bCx, bCy, rx, ry, WALL);
            fillOctagon(bCx, bCy, rx - 1, ry - 1, FLOOR);
            fillOctagon(bCx, bCy, Math.max(2, rx - 3), Math.max(2, ry - 3), wd.floor);
          } else {
            fillRect(wd.x0, wd.y0, wd.x1, wd.y1, WALL);
            fillRect(wd.x0 + 1, wd.y0 + 1, wd.x1 - 1, wd.y1 - 1, FLOOR);
            if (rx >= 4 && ry >= 4) fillRect(wd.x0 + 3, wd.y0 + 3, wd.x1 - 3, wd.y1 - 3, wd.floor);
          }

          // Translucent Peacock Glass killholes along clean 1-tile North & South walls!
          for (const gx of [bCx - 3, bCx - 2, bCx + 2, bCx + 3]) {
            if (get(gx, wd.y0) === WALL && isWalkable(get(gx, wd.y0 + 1))) set(gx, wd.y0, GLASS);
            if (get(gx, wd.y1) === WALL && isWalkable(get(gx, wd.y1 - 1))) set(gx, wd.y1, GLASS);
          }
        }

        // Carve grand bridged avenues & staggered Dis iron streets linking all 10 wards!
        carveTunnel(7, 23, 72, 23, 2, WALK);
        carveTunnel(7, 46, 72, 46, 2, WALK);
        carveTunnel(25, 7, 25, 62, 2, WALK);
        carveTunnel(51, 7, 51, 62, 2, WALK);
        carveTunnel(33, 17, 33, 49, 3, WALK);
        carveTunnel(54, 17, 54, 49, 3, WALK);
        carveTunnel(18, 33, 68, 33, 3, WALK);

        // Place clean 1-tile flush arched Dis doors at every ward entrance!
        for (const wd of wards) {
          const bCx = wd.cx, bCy = wd.cy;
          for (const dy of [wd.y0, wd.y1]) {
            if (get(bCx, dy) === WALL || get(bCx, dy) === WALK || get(bCx, dy) === FLOOR) {
              set(bCx - 1, dy, WALL); set(bCx + 1, dy, WALL);
              if (get(bCx, dy - 1) === MOAT) set(bCx, dy - 1, BRIDGE);
              else if (!isWalkable(get(bCx, dy - 1))) set(bCx, dy - 1, WALK);
              if (get(bCx, dy + 1) === MOAT) set(bCx, dy + 1, BRIDGE);
              else if (!isWalkable(get(bCx, dy + 1))) set(bCx, dy + 1, WALK);
              placeCleanDoor(bCx, dy);
            }
          }
          for (const dx of [wd.x0, wd.x1]) {
            if (get(dx, bCy) === WALL || get(dx, bCy) === WALK || get(dx, bCy) === FLOOR) {
              set(dx, bCy - 1, WALL); set(dx, bCy + 1, WALL);
              if (get(dx - 1, bCy) === MOAT) set(dx - 1, bCy, BRIDGE);
              else if (!isWalkable(get(dx - 1, bCy))) set(dx - 1, bCy, WALK);
              if (get(dx + 1, bCy) === MOAT) set(dx + 1, bCy, BRIDGE);
              else if (!isWalkable(get(dx + 1, bCy))) set(dx + 1, bCy, WALK);
              placeCleanDoor(dx, bCy);
            }
          }
        }

        const byRole = r => wards.find(w => w.role === r);
        const wAnya = byRole('anya_hall'), wReine = byRole('reine_hall');
        const wD1 = byRole('d1'), wD2 = byRole('d2'), wD3 = byRole('d3');
        const wSpawn = byRole('spawn'), wExit = byRole('exit');

        // Anya Kris Armory Citadel
        addProp('anya_kris_monolith', wAnya.cx, wAnya.cy - 1);
        addProp('dis_blade_rack', wAnya.cx - 4, wAnya.cy + 2);
        addProp('dis_blade_rack', wAnya.cx + 4, wAnya.cy + 2);
        addProp('tartarus_crimson_brazier', wAnya.cx - 4, wAnya.cy - 3);
        addProp('tartarus_crimson_brazier', wAnya.cx + 4, wAnya.cy - 3);
        addProp('tartarus_soul_trap', wAnya.cx, wAnya.cy + 4, { flat: true });

        // Reine Peacock Wind Hall
        addProp('reine_peacock_harpshrine', wReine.cx, wReine.cy - 2);
        addProp('holoro_floor_mosaic', wReine.cx, wReine.cy + 2, { flat: true });
        addProp('reine_teal_brazier', wReine.cx - 4, wReine.cy - 3);
        addProp('reine_teal_brazier', wReine.cx + 4, wReine.cy - 3);
        addProp('ollie_chess_pedestal', wReine.cx - 4, wReine.cy + 3);
        addProp('ollie_chess_pedestal', wReine.cx + 4, wReine.cy + 3);

        for (const wd of [byRole('north_hall'), byRole('west_armory'), byRole('south_barracks')]) {
          addProp('dis_iron_blade_pillar', wd.cx - 3, wd.cy - 1);
          addProp('dis_blade_rack', wd.cx + 3, wd.cy - 1);
          addProp('tartarus_crimson_brazier', wd.cx, wd.cy - 2);
          addProp('tartarus_soul_trap', wd.cx, wd.cy + 2, { flat: true });
        }

        spawn = { x: wSpawn.cx, y: wSpawn.cy };
        addProp('holoro_descent_stair', wD1.cx, wD1.cy);
        addProp('tartarus_crimson_brazier', wD1.cx - 3, wD1.cy);
        addProp('holoro_descent_stair', wD2.cx, wD2.cy);
        addProp('reine_teal_brazier', wD2.cx + 3, wD2.cy);
        addProp('holoro_descent_stair', wD3.cx, wD3.cy);
        addProp('hell_return_vestibule', wExit.cx, wExit.cy);
        addProp('reine_teal_brazier', wExit.cx - 3, wExit.cy);

        mainFocus = { x: wAnya.cx, y: wAnya.cy };
        altFocus = { x: wReine.cx, y: wReine.cy };
        goals.push(
          { x: wD1.cx, y: wD1.cy }, { x: wD2.cx, y: wD2.cy }, { x: wD3.cx, y: wD3.cy },
          { x: wExit.cx, y: wExit.cy }, { x: wAnya.cx, y: wAnya.cy }, { x: wReine.cx, y: wReine.cy }
        );
      } else {
        // blade_vault_boxes: DCSS layout_overlapping_boxes across 80x70 with Kris blade halls & moat channels!
        const rooms = buildMultiRooms({ count: 24, minR: 7, maxR: 13, chessChance: 0.20, moatChance: 0.30, glassChance: 0.55, doorChance: 0.70 });
        rooms.sort((a, b) => (a.cx + a.cy) - (b.cx + b.cy));
        const rSpawn = rooms[rooms.length - 1], rD1 = rooms[0], rD2 = rooms[Math.floor(rooms.length * 0.35)];
        const rMid = rooms[Math.floor(rooms.length * 0.5)], rExit = rooms[Math.floor(rooms.length * 0.8)];
        spawn = { x: rSpawn.cx, y: rSpawn.cy };
        addProp('holoro_descent_stair', rD1.cx, rD1.cy);
        addProp('holoro_descent_stair', rD2.cx, rD2.cy);
        addProp('hell_return_vestibule', rExit.cx, rExit.cy);
        addProp('anya_kris_monolith', rMid.cx - 2, rMid.cy);
        addProp('reine_peacock_harpshrine', rMid.cx + 2, rMid.cy);
        for (let i = 0; i < rooms.length; i++) {
          const r = rooms[i];
          if (i % 3 === 0) addProp('dis_blade_rack', r.cx - 2, r.cy - 1);
          if (i % 3 === 1) addProp('dis_iron_blade_pillar', r.cx + 2, r.cy);
          if (i % 2 === 0) addProp(i % 4 === 0 ? 'reine_teal_brazier' : 'tartarus_crimson_brazier', r.cx, r.cy - 2);
          if (i % 3 === 2) addProp('tartarus_soul_trap', r.cx, r.cy + 2, { flat: true });
        }
        mainFocus = { x: rMid.cx, y: rMid.cy };
        altFocus = { x: rD1.cx, y: rD1.cy };
        goals.push({ x: rD1.cx, y: rD1.cy }, { x: rD2.cx, y: rD2.cy }, { x: rExit.cx, y: rExit.cy });
      }
    }

    // =========================================================================
    // FLOOR 3: FULL 80x70 DCSS HELL:$ — OUTER TARTARUS/DIS LABYRINTH + MONUMENTAL HOLORO BOSS CITADEL!
    // =========================================================================
    else {
      mainFocus = { x: cx, y: cy - 1 };
      altFocus = { x: cx, y: h - 7 };

      // 1. Carve sprawling 80x70 outer Tartarus-Dis labyrinth + necrotic moat encircling central Boss Citadel!
      const citadelBox = { x0: cx - 22, y0: cy - 17, x1: cx + 22, y1: cy + 17 };
      for (let y = 3; y < h - 3; y++) {
        for (let x = 3; x < w - 3; x++) {
          const n = fbm(x * 0.09, y * 0.09, baseSeed);
          if (n < 0.34) set(x, y, MOAT);
          else if (n < 0.56) set(x, y, FLOOR);
          else set(x, y, WALL);
        }
      }
      fillOctagon(cx, cy, 24, 19, MOAT);

      const outerRooms = buildMultiRooms({
        avoidBox: citadelBox,
        count: 14,
        minR: 6,
        maxR: 10,
        chessChance: 0.35,
        moatChance: 0.20,
        glassChance: 0.35,
        doorChance: 0.50,
      });
      for (let i = 0; i < outerRooms.length; i++) {
        const r = outerRooms[i];
        if (i % 3 === 0) addProp('ollie_sword_gravestone', r.cx - 2, r.cy - 1);
        else if (i % 3 === 1) addProp('dis_iron_blade_pillar', r.cx + 2, r.cy - 1);
        if (i % 2 === 0) addProp(i % 4 === 0 ? 'tartarus_crimson_brazier' : 'reine_teal_brazier', r.cx + 2, r.cy + 1);
        addProp('tartarus_soul_trap', r.cx, r.cy + 2, { flat: true });
      }

      // 2. Monumental Central holoro Boss Citadel (3 distinct Hell:$ architectural variants!)
      if (arch === 'ollie_grand_citadel') {
        fillOctagon(cx, cy, 18, 14, WALL);
        fillOctagon(cx, cy, 16, 12, FLOOR);
        fillOctagon(cx, cy, 12, 9, CHESS); // Iconic giant Gothic Checkered Boss Arena!
        for (const gx of [cx - 8, cx - 7, cx - 6, cx + 6, cx + 7, cx + 8]) {
          if (get(gx, cy - 13) === WALL) set(gx, cy - 13, GLASS);
          if (get(gx, cy + 13) === WALL) set(gx, cy + 13, GLASS);
        }
        // West (Anya) & East (Reine) Boss Treasury Wings!
        fillOctagon(cx - 21, cy, 6, 6, WALL);
        fillOctagon(cx - 21, cy, 4, 4, PLAZA);
        fillOctagon(cx + 21, cy, 6, 6, WALL);
        fillOctagon(cx + 21, cy, 4, 4, PLAZA);

        carveTunnel(cx, cy + 11, cx, h - 6, 3, WALK);
        carveTunnel(cx, 6, cx, cy - 11, 3, WALK);
        carveTunnel(6, cy, cx - 16, cy, 3, WALK);
        carveTunnel(cx + 16, cy, w - 7, cy, 3, WALK);

        // Flush arched fortress doors on all 4 cardinal walls!
        for (const dy of [cy + 13, cy - 13]) {
          set(cx - 2, dy, WALL); set(cx - 1, dy, WALL); set(cx + 1, dy, WALL); set(cx + 2, dy, WALL);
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

        // HERO SANCTUARY: Tartarus-Dis Rune + ALL 3 LOCKED 50PX SD HOLORO STATUES!
        addProp('holoro_floor_mosaic', cx, cy + 4, { flat: true });
        addProp('holoro_rune_shrine', cx, cy);
        addProp('ollie_statue', cx, cy - 5);        // Kureiji Ollie — North Center Apex!
        addProp('anya_statue', cx - 5, cy - 3);     // Anya Melfissa — West Kris Pedestal!
        addProp('reine_statue', cx + 5, cy - 3);    // Pavolia Reine — East Peacock Pedestal!

        addProp('udin_zombie_shrine', cx - 8, cy + 4);
        addProp('reine_peacock_harpshrine', cx + 8, cy + 4);
        addProp('anya_kris_monolith', cx - 9, cy - 5);
        addProp('ollie_chess_pedestal', cx + 9, cy - 5);
        addProp('dis_iron_blade_pillar', cx - 5, cy + 7);
        addProp('dis_iron_blade_pillar', cx + 5, cy + 7);
        addProp('reine_teal_brazier', cx - 3, cy - 3);
        addProp('reine_teal_brazier', cx + 3, cy - 3);
        addProp('tartarus_crimson_brazier', cx - 3, cy + 3);
        addProp('tartarus_crimson_brazier', cx + 3, cy + 3);

        // Concentrated Boss Vault Treasury Coffers in West & East Wings!
        addProp('holoro_treasury_coffer', cx - 22, cy - 2);
        addProp('holoro_treasury_coffer', cx - 22, cy + 2);
        addProp('dis_blade_rack', cx - 19, cy - 3);
        addProp('holoro_treasury_coffer', cx + 22, cy - 2);
        addProp('holoro_treasury_coffer', cx + 22, cy + 2);
        addProp('ollie_sword_gravestone', cx + 19, cy - 3);
        goals.push({ x: cx, y: cy }, { x: cx - 21, y: cy }, { x: cx + 21, y: cy });
      } else if (arch === 'anya_iron_bastion') {
        // DCSS nicolae_dis_big_iron_x — Monumental Dis X-Fortress with 4 corner iron armories!
        fillRect(cx - 17, cy - 13, cx + 17, cy + 13, WALL);
        fillRect(cx - 15, cy - 11, cx + 15, cy + 11, FLOOR);
        fillRect(cx - 9, cy - 7, cx + 9, cy + 7, PLAZA);
        // 4 internal steel corner pillars with Peacock Glass observation windows!
        for (const [px, py] of [[cx - 11, cy - 8], [cx + 11, cy - 8], [cx - 11, cy + 8], [cx + 11, cy + 8]]) {
          fillRect(px - 2, py - 2, px + 2, py + 2, WALL);
          set(px, py - 2, GLASS); set(px, py + 2, GLASS);
        }
        carveTunnel(cx, 6, cx, h - 6, 3, WALK);
        carveTunnel(6, cy, w - 7, cy, 3, WALK);
        for (const dy of [cy - 13, cy + 13]) placeCleanDoor(cx, dy);
        for (const dx of [cx - 17, cx + 17]) placeCleanDoor(dx, cy);

        addProp('holoro_rune_shrine', cx, cy);
        addProp('holoro_floor_mosaic', cx, cy + 4, { flat: true });
        addProp('anya_statue', cx, cy - 5);
        addProp('ollie_statue', cx - 5, cy - 3);
        addProp('reine_statue', cx + 5, cy - 3);
        addProp('anya_kris_monolith', cx - 7, cy + 3);
        addProp('reine_peacock_harpshrine', cx + 7, cy + 3);
        addProp('holoro_treasury_coffer', cx - 13, cy - 3);
        addProp('holoro_treasury_coffer', cx - 13, cy + 3);
        addProp('holoro_treasury_coffer', cx + 13, cy - 3);
        addProp('holoro_treasury_coffer', cx + 13, cy + 3);
        addProp('reine_teal_brazier', cx - 3, cy - 3);
        addProp('reine_teal_brazier', cx + 3, cy - 3);
        addProp('tartarus_crimson_brazier', cx - 3, cy + 3);
        addProp('tartarus_crimson_brazier', cx + 3, cy + 3);
        goals.push({ x: cx, y: cy }, { x: cx - 13, y: cy }, { x: cx + 13, y: cy });
      } else {
        // reine_peacock_cathedral: Monumental Diamond Peacock Cathedral in 80x70 necrotic moat!
        fillDiamond(cx, cy, 22, 16, WALL);
        fillDiamond(cx, cy, 19, 13, FLOOR);
        fillDiamond(cx, cy, 14, 9, CHESS);
        carveTunnel(cx, 6, cx, h - 6, 3, WALK);
        carveTunnel(6, cy, w - 7, cy, 3, WALK);

        addProp('holoro_rune_shrine', cx, cy);
        addProp('holoro_floor_mosaic', cx, cy + 4, { flat: true });
        addProp('reine_statue', cx, cy - 5);
        addProp('ollie_statue', cx - 5, cy - 3);
        addProp('anya_statue', cx + 5, cy - 3);
        addProp('reine_peacock_harpshrine', cx - 8, cy + 3);
        addProp('udin_zombie_shrine', cx + 8, cy + 3);
        addProp('holoro_treasury_coffer', cx - 13, cy - 1);
        addProp('holoro_treasury_coffer', cx - 13, cy + 2);
        addProp('holoro_treasury_coffer', cx + 13, cy - 1);
        addProp('holoro_treasury_coffer', cx + 13, cy + 2);
        addProp('reine_teal_brazier', cx - 3, cy - 3);
        addProp('reine_teal_brazier', cx + 3, cy - 3);
        addProp('tartarus_crimson_brazier', cx - 3, cy + 3);
        addProp('tartarus_crimson_brazier', cx + 3, cy + 3);
        goals.push({ x: cx, y: cy }, { x: cx - 13, y: cy }, { x: cx + 13, y: cy });
      }

      // South Arrival Quay & Direct Exit Portal back to Vestibule
      fillOctagon(cx, h - 7, 9, 4, PLAZA);
      addProp('hell_return_vestibule', cx, h - 7);
      addProp('tartarus_crimson_brazier', cx - 4, h - 7);
      addProp('reine_teal_brazier', cx + 4, h - 7);
      addProp('tartarus_soul_trap', cx - 2, h - 12, { flat: true });
      addProp('tartarus_soul_trap', cx + 2, h - 12, { flat: true });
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
      seed: String(seedStr || 'holoro-01'),
      floor: fl,
      archetype: arch,
      archetypeLabel: archObj.label,
      w, h, cells, props,
      spawn, mainFocus, altFocus, goals, doors, valid,
    };
  }

  return {
    WALL, FLOOR, PLAZA, WALK, CHESS, GLASS, DOOR, MOAT, BRIDGE,
    FLOOR_ARCHETYPES, generate, isWalkable, isBarrier,
  };
})();
