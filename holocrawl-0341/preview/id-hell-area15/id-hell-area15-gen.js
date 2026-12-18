// ID Hell Vestibule (0F · 76x64) + ID Gen 1 AREA 15 Lunar Eclipse & Alien Rift Hell (1-3F · FULL 80x70 DCSS SCALE!)
// Authentic DCSS 0.34.1 Hell scale & generators:
//   0F Vestibule (76x64): Multi-chamber hell.des vestibule_of_hell_subvaulted (Geryon Arena + 3 multi-room ID Gen wings)
//   1F AREA 15 (80x70):   layout_cocytus_water_paths / layout_cocytus_delve / layout_ice_bergs (14-18 islands, sprawling canyons)
//   2F AREA 15 (80x70):   layout_catacombs / layout_grid_maze / layout_gehenna_pools_triple (20+ interconnected fortress rooms, doors, glass killholes)
//   3F AREA 15 Hell:$ (80x70): Full 80x70 outer Hell labyrinth surrounding a monumental 40x30 Boss Citadel (Moona/Risu/Iofi SD + Lunar Eclipse Rune!)
window.HoloIdArea15 = (() => {
  const WALL = 0, FLOOR = 1, PLAZA = 2, WALK = 3, GLASS = 4, DOOR = 5, STARWATER = 6, LAVA = 7, BRIDGE = 8;
  const THEME_VEST = 0, THEME_AREA15 = 1, THEME_HOLORO = 2, THEME_H3RO = 3;

  const FLOOR_ARCHETYPES = {
    0: [
      { id: 'vestibule_subvault', label: '대형 다실 3대 기수 전실 (hell.des 풀 스케일)' },
      { id: 'vestibule_amphitheater', label: '게리온 화산 대원형극장 (Grand Amphitheater)' },
      { id: 'vestibule_fortress', label: '용암 해자 3대 관문 요새 (Tri-Bastion)' },
    ],
    1: [
      { id: 'cocytus_water_paths', label: '성수 협곡 대미로 (80×70 · layout_cocytus_water_paths)' },
      { id: 'cocytus_delve', label: '월식 단층 굴착 동굴 (80×70 · layout_cocytus_delve)' },
      { id: 'eclipse_icebergs', label: '부유 월식 군도 대양 (80×70 · layout_ice_bergs)' },
    ],
    2: [
      { id: 'eclipse_catacombs', label: '심층 월식 요새 회랑 (80×70 · layout_catacombs)' },
      { id: 'prism_grid_maze', label: '외계 프리즘 격자 미궁 (80×70 · layout_grid_maze)' },
      { id: 'caldera_pools', label: '용암·성수 대충돌 심층 (80×70 · layout_gehenna_pools)' },
    ],
    3: [
      { id: 'eclipse_citadel', label: '외곽 미로 + 개기월식 대성전 (80×70 · Hell:$)' },
      { id: 'tri_crescent', label: '외곽 군도 + 삼위일체 3돔 성소 (80×70 · Hell:$)' },
      { id: 'starbridge_bastion', label: '외곽 회랑 + 다이아몬드 성전 (80×70 · Hell:$)' },
    ],
  };

  function hashStr(str) {
    let h = 2166136261 >>> 0;
    const s = String(str || 'area15-01');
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
    return t === FLOOR || t === PLAZA || t === WALK || t === DOOR || t === BRIDGE;
  }

  function isBarrier(t) {
    return t === WALL || t === GLASS;
  }

  function generate(seedStr = 'area15-01', floor = 0, forceArch = '') {
    const fl = (floor === 0 || floor === 1 || floor === 2 || floor === 3) ? floor : 0;
    const baseSeed = hashStr(`${seedStr}|f${fl}`);
    const rng = makeRng(baseSeed);
    const rInt = (lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));

    const list = FLOOR_ARCHETYPES[fl];
    let archObj = list.find(a => a.id === forceArch);
    if (!archObj) archObj = list[Math.floor(rng() * list.length)];
    const arch = archObj.id;

    // FULL DCSS 0.34.1 DUNGEON SCALE: 76x64 Vestibule, 80x70 Hell 1-3F!
    const w = fl === 0 ? 76 : 80;
    const h = fl === 0 ? 64 : 70;
    const cells = new Uint8Array(w * h);
    const themes = new Uint8Array(w * h);
    themes.fill(fl === 0 ? THEME_VEST : THEME_AREA15);
    const props = [];
    const propOcc = new Set();

    const inB = (x, y) => x >= 2 && y >= 2 && x <= w - 3 && y <= h - 3;
    const get = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? WALL : cells[y * w + x];
    const set = (x, y, t, th = null) => {
      if (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) return;
      cells[y * w + x] = t;
      if (th !== null) themes[y * w + x] = th;
    };
    const setTheme = (x, y, th) => {
      if (x >= 0 && y >= 0 && x < w && y < h) themes[y * w + x] = th;
    };
    const fillRect = (x0, y0, x1, y1, t, th = null) => {
      for (let y = Math.round(y0); y <= Math.round(y1); y++) {
        for (let x = Math.round(x0); x <= Math.round(x1); x++) set(x, y, t, th);
      }
    };
    const fillOctagon = (cx, cy, rx, ry, t, th = null) => {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          if (!inB(x, y)) continue;
          const ax = Math.abs(x - cx) / rx, ay = Math.abs(y - cy) / ry;
          if (ax <= 1.0 && ay <= 1.0 && (ax + ay) <= 1.46) set(x, y, t, th);
        }
      }
    };
    const fillDiamond = (cx, cy, rx, ry, t, th = null) => {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          if (!inB(x, y)) continue;
          if (Math.abs(x - cx) / rx + Math.abs(y - cy) / ry <= 1.02) set(x, y, t, th);
        }
      }
    };
    const fillEllipse = (cx, cy, rx, ry, t, th = null) => {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          if (!inB(x, y)) continue;
          const dx = (x - cx) / rx, dy = (y - cy) / ry;
          if (dx * dx + dy * dy <= 1.0) set(x, y, t, th);
        }
      }
    };
    const applyBorderTheme = (x0, y0, x1, y1, th) => {
      for (let y = Math.max(1, y0); y <= Math.min(h - 2, y1); y++) {
        for (let x = Math.max(1, x0); x <= Math.min(w - 2, x1); x++) {
          if (get(x, y) === WALL) {
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1]]) {
              if (get(x + dx, y + dy) !== WALL && themes[(y + dy) * w + (x + dx)] === th) {
                setTheme(x, y, th);
                break;
              }
            }
          }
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

    const carveTunnel = (x0, y0, x1, y1, width = 2, walkTile = FLOOR, th = null) => {
      // L-shaped or organic winding tunnel converting water/lava to BRIDGE cleanly!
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
            if (cur === STARWATER || cur === LAVA) set(nx, ny, BRIDGE, th);
            else if (cur === WALL || cur === GLASS) set(nx, ny, walkTile, th);
          }
        }
      }
    };

    const carveOrthCorridor = (x0, y0, x1, y1, width = 2, walkTile = FLOOR, th = null, horizFirst = true) => {
      if (horizFirst) {
        carveTunnel(x0, y0, x1, y0, width, walkTile, th);
        carveTunnel(x1, y0, x1, y1, width, walkTile, th);
      } else {
        carveTunnel(x0, y0, x0, y1, width, walkTile, th);
        carveTunnel(x0, y1, x1, y1, width, walkTile, th);
      }
    };

    const placeCleanDoor = (x, y, th = null) => {
      const bN = isBarrier(get(x, y - 1)), bS = isBarrier(get(x, y + 1));
      const bW = isBarrier(get(x - 1, y)), bE = isBarrier(get(x + 1, y));
      const horizWall = bW && bE && !bN && !bS && isWalkable(get(x, y - 1)) && isWalkable(get(x, y + 1));
      const vertWall = bN && bS && !bW && !bE && isWalkable(get(x - 1, y)) && isWalkable(get(x + 1, y));
      if (horizWall || vertWall) set(x, y, DOOR, th);
      else set(x, y, WALK, th);
    };

    // Helper: generate sprawling DCSS multi-room catacomb / grid-maze dungeon across full 80x70!
    const buildSprawlingRooms = (opts) => {
      const { avoidBox, count, minR, maxR, liquid = STARWATER, liquidChance = 0.25, glassChance = 0.35, doorChance = 0.55 } = opts;
      const rooms = [];
      const overlaps = (a, b, pad = 2) =>
        !(a.x1 + pad < b.x0 || b.x1 + pad < a.x0 || a.y1 + pad < b.y0 || b.y1 + pad < a.y0);

      for (let attempt = 0; attempt < count * 14 && rooms.length < count; attempt++) {
        const rw = rInt(minR, maxR);
        const rh = rInt(minR, Math.max(minR, maxR - 2));
        const x0 = rInt(4, w - rw - 5);
        const y0 = rInt(4, h - rh - 5);
        const r = { x0, y0, x1: x0 + rw, y1: y0 + rh, cx: Math.floor(x0 + rw / 2), cy: Math.floor(y0 + rh / 2), rw, rh };
        if (avoidBox && overlaps(r, avoidBox, 2)) continue;
        if (rooms.some(o => overlaps(r, o, 2))) continue;
        rooms.push(r);

        // Carve varied non-boxy room geometry (octagons, pillared halls, split pools, cross chambers)
        const style = attempt % 4;
        if (style === 0) {
          fillOctagon(r.cx, r.cy, rw / 2, rh / 2, FLOOR, THEME_AREA15);
          fillOctagon(r.cx, r.cy, Math.max(2, rw / 2 - 2), Math.max(2, rh / 2 - 2), PLAZA, THEME_AREA15);
        } else {
          fillRect(r.x0, r.y0, r.x1, r.y1, FLOOR, THEME_AREA15);
          if (rw >= 8 && rh >= 7) fillRect(r.x0 + 2, r.y0 + 2, r.x1 - 2, r.y1 - 2, PLAZA, THEME_AREA15);
          // Bevel 4 room corners for sculpted Hell stonework
          if (rw >= 7 && rh >= 6) {
            set(r.x0, r.y0, WALL); set(r.x1, r.y0, WALL); set(r.x0, r.y1, WALL); set(r.x1, r.y1, WALL);
          }
        }
        // Optional internal liquid moat or decorative alien prism window!
        if (rw >= 9 && rh >= 8 && rng() < liquidChance) {
          fillRect(r.cx - 2, r.cy - 1, r.cx + 2, r.cy + 1, liquid, THEME_AREA15);
          set(r.cx, r.cy, PLAZA, THEME_AREA15);
        }
        if (rw >= 8 && rng() < glassChance) {
          for (let gx = r.cx - 2; gx <= r.cx + 2; gx++) {
            if (get(gx, r.y0 - 1) === WALL && get(gx, r.y0 - 2) !== WALL) set(gx, r.y0 - 1, GLASS, THEME_AREA15);
          }
        }
        // Corner pillars inside large halls
        if (rw >= 10 && rh >= 8) {
          for (const [px, py] of [[r.x0 + 2, r.y0 + 2], [r.x1 - 2, r.y0 + 2], [r.x0 + 2, r.y1 - 2], [r.x1 - 2, r.y1 - 2]]) {
            if (isWalkable(get(px, py))) set(px, py, WALL, THEME_AREA15);
          }
        }
      }

      // Connect rooms with MST + extra loops for authentic DCSS branching exploration!
      for (let i = 1; i < rooms.length; i++) {
        let bestJ = 0, bestD = 1e9;
        for (let j = 0; j < i; j++) {
          const d = Math.hypot(rooms[i].cx - rooms[j].cx, rooms[i].cy - rooms[j].cy);
          if (d < bestD) { bestD = d; bestJ = j; }
        }
        carveOrthCorridor(rooms[i].cx, rooms[i].cy, rooms[bestJ].cx, rooms[bestJ].cy, rng() < 0.45 ? 3 : 2, FLOOR, THEME_AREA15, rng() < 0.5);
        // Add secondary loop corridor to next nearest neighbor
        if (i >= 2 && rng() < 0.65) {
          let secJ = -1, secD = 1e9;
          for (let j = 0; j < i; j++) {
            if (j === bestJ) continue;
            const d = Math.hypot(rooms[i].cx - rooms[j].cx, rooms[i].cy - rooms[j].cy);
            if (d < secD) { secD = d; secJ = j; }
          }
          if (secJ >= 0 && secD < 28) {
            carveOrthCorridor(rooms[i].cx, rooms[i].cy, rooms[secJ].cx, rooms[secJ].cy, 2, FLOOR, THEME_AREA15, rng() < 0.5);
          }
        }
      }

      // Sprinkle clean arched doors on single-tile corridor mouths
      for (const r of rooms) {
        if (rng() > doorChance) continue;
        for (let x = r.x0 + 1; x <= r.x1 - 1; x++) {
          for (const y of [r.y0 - 1, r.y1 + 1]) {
            if (get(x, y) === FLOOR && isBarrier(get(x - 1, y)) && isBarrier(get(x + 1, y)) &&
                isWalkable(get(x, y - 1)) && isWalkable(get(x, y + 1)) &&
                get(x - 1, y) !== DOOR && get(x + 1, y) !== DOOR) {
              set(x, y, DOOR, THEME_AREA15);
              break;
            }
          }
        }
      }
      return rooms;
    };

    let spawn = { x: Math.floor(w / 2), y: h - 7 };
    let mainFocus = { x: Math.floor(w / 2), y: Math.floor(h / 2) };
    let altFocus = { x: Math.floor(w / 2), y: 12 };
    const goals = [];

    // =========================================================================
    // FLOOR 0: FULL-SCALE 76x64 VESTIBULE OF ID HELL (DCSS hell.des multi-chamber subvaulted!)
    // =========================================================================
    if (fl === 0) {
      const cx = 38, cy = 33;
      mainFocus = { x: cx, y: cy };
      altFocus = { x: cx, y: 10 };

      if (arch === 'vestibule_subvault' || arch === 'vestibule_fortress') {
        // Outer perimeter volcanic ring patrol corridor encircling the entire 76x64 Vestibule!
        fillRect(5, 5, w - 6, h - 6, FLOOR, THEME_VEST);
        fillRect(9, 9, w - 10, h - 10, WALL, THEME_VEST);
        // Sculpt irregular volcanic rock corners
        for (let y = 2; y < h - 2; y++) {
          for (let x = 2; x < w - 2; x++) {
            const dx = (x - cx) / 36, dy = (y - cy) / 29;
            if (Math.abs(dx) + Math.abs(dy) > 1.58) set(x, y, WALL, THEME_VEST);
          }
        }

        // Grand Central Geryon Horn Volcanic Fortress + Double Lava Moat Ring!
        fillOctagon(cx, cy, 17, 13, LAVA, THEME_VEST);
        fillOctagon(cx, cy, 13, 10, WALL, THEME_VEST);
        fillOctagon(cx, cy, 11, 8, FLOOR, THEME_VEST);
        fillOctagon(cx, cy, 8, 6, PLAZA, THEME_VEST);
        fillRect(cx - 1, cy - 8, cx + 1, cy + 8, WALK, THEME_VEST);
        fillRect(cx - 10, cy - 1, cx + 10, cy + 1, WALK, THEME_VEST);

        // NORTH SUBVAULT COMPLEX — ID 1기 AREA 15 Multi-Room Lunar Observatory!
        fillOctagon(cx, 11, 14, 7, STARWATER, THEME_AREA15);
        fillOctagon(cx, 11, 10, 5, PLAZA, THEME_AREA15);
        // Flanking twin lunar moonstone watch chambers (NW & NE)
        fillRect(cx - 17, 8, cx - 12, 14, FLOOR, THEME_AREA15);
        fillRect(cx + 12, 8, cx + 17, 14, FLOOR, THEME_AREA15);
        carveTunnel(cx - 14, 11, cx + 14, 11, 2, WALK, THEME_AREA15);
        carveTunnel(cx, 15, cx, 26, 3, WALK, THEME_AREA15);
        // Alien glass gallery along North gatehouse wall
        for (const gx of [cx - 4, cx - 3, cx + 3, cx + 4]) {
          if (get(gx, 18) === WALL) set(gx, 18, GLASS, THEME_AREA15);
        }
        set(cx - 2, cy - 9, WALL, THEME_VEST); set(cx - 1, cy - 9, WALL, THEME_VEST);
        set(cx + 1, cy - 9, WALL, THEME_VEST); set(cx + 2, cy - 9, WALL, THEME_VEST);
        placeCleanDoor(cx, cy - 9, THEME_VEST);
        applyBorderTheme(cx - 19, 2, cx + 19, 20, THEME_AREA15);

        // WEST SUBVAULT COMPLEX — ID 2기 holoro Multi-Chamber Crimson Crypt & Guardrooms!
        fillOctagon(12, cy, 9, 11, FLOOR, THEME_HOLORO);
        fillOctagon(12, cy, 6, 7, PLAZA, THEME_HOLORO);
        fillRect(8, cy - 15, 16, cy - 11, FLOOR, THEME_HOLORO);
        fillRect(8, cy + 11, 16, cy + 15, FLOOR, THEME_HOLORO);
        carveTunnel(12, cy - 13, 12, cy + 13, 2, WALK, THEME_HOLORO);
        carveTunnel(18, cy, cx - 10, cy, 3, WALK, THEME_HOLORO);
        set(cx - 12, cy - 2, WALL, THEME_VEST); set(cx - 12, cy - 1, WALL, THEME_VEST);
        set(cx - 12, cy + 1, WALL, THEME_VEST); set(cx - 12, cy + 2, WALL, THEME_VEST);
        placeCleanDoor(cx - 12, cy, THEME_VEST);
        applyBorderTheme(2, cy - 17, 23, cy + 17, THEME_HOLORO);

        // EAST SUBVAULT COMPLEX — ID 3기 holoh3ro Split Lava-Forge & Storm-Ice Citadel!
        fillOctagon(w - 13, cy, 9, 11, FLOOR, THEME_H3RO);
        // Split upper volcanic lava moat & lower cosmic icy starwater moat!
        fillRect(w - 19, cy - 10, w - 7, cy - 6, LAVA, THEME_H3RO);
        fillRect(w - 19, cy + 6, w - 7, cy + 10, STARWATER, THEME_H3RO);
        fillOctagon(w - 13, cy, 6, 5, PLAZA, THEME_H3RO);
        fillRect(w - 17, cy - 15, w - 9, cy - 12, FLOOR, THEME_H3RO);
        fillRect(w - 17, cy + 12, w - 9, cy + 15, FLOOR, THEME_H3RO);
        carveTunnel(w - 13, cy - 13, w - 13, cy + 13, 2, WALK, THEME_H3RO);
        carveTunnel(cx + 10, cy, w - 18, cy, 3, WALK, THEME_H3RO);
        set(cx + 12, cy - 2, WALL, THEME_VEST); set(cx + 12, cy - 1, WALL, THEME_VEST);
        set(cx + 12, cy + 1, WALL, THEME_VEST); set(cx + 12, cy + 2, WALL, THEME_VEST);
        placeCleanDoor(cx + 12, cy, THEME_VEST);
        applyBorderTheme(w - 24, cy - 17, w - 2, cy + 17, THEME_H3RO);

        // SOUTH ARRIVAL FORECOURT + Flanking Hell Barracks!
        fillOctagon(cx, h - 10, 11, 5, FLOOR, THEME_VEST);
        fillRect(cx - 6, h - 12, cx + 6, h - 8, PLAZA, THEME_VEST);
        carveTunnel(cx, cy + 8, cx, h - 10, 3, WALK, THEME_VEST);
        set(cx - 2, cy + 9, WALL, THEME_VEST); set(cx - 1, cy + 9, WALL, THEME_VEST);
        set(cx + 1, cy + 9, WALL, THEME_VEST); set(cx + 2, cy + 9, WALL, THEME_VEST);
        placeCleanDoor(cx, cy + 9, THEME_VEST);

        // Diagonal corner guard vaults linking the outer ring to the 3 Hell wings!
        for (const [vx, vy] of [[20, 15], [w - 21, 15], [20, h - 15], [w - 21, h - 15]]) {
          fillOctagon(vx, vy, 5, 4, PLAZA, THEME_VEST);
          carveOrthCorridor(vx, vy, vx < cx ? 12 : w - 13, cy, 2, FLOOR, THEME_VEST, false);
          carveOrthCorridor(vx, vy, cx, vy < cy ? 11 : h - 10, 2, FLOOR, THEME_VEST, true);
          addProp('risu_acorn_brazier', vx, vy);
        }

        // Central Geryon Horn Arena
        addProp('geryon_horn_altar', cx, cy);
        for (const [ox, oy] of [[-6, -4], [6, -4], [-6, 4], [6, 4]]) addProp('risu_acorn_brazier', cx + ox, cy + oy);
        for (const [ox, oy] of [[-8, -2], [8, -2], [-8, 2], [8, 2]]) addProp('lunar_crescent_pillar', cx + ox, cy + oy);

        // North AREA 15 Wing
        addProp('hell_gate_area15', cx, 10);
        addProp('moona_eclipse_brazier', cx - 5, 11);
        addProp('moona_eclipse_brazier', cx + 5, 11);
        addProp('lunar_crescent_pillar', cx - 7, 9);
        addProp('lunar_crescent_pillar', cx + 7, 9);
        addProp('moonabito_shrine', cx, 14);
        addProp('iofi_ufo_beacon', cx + 14, 11);
        addProp('eclipse_curse_trap', cx - 14, 11, { flat: true });

        // West holoro Wing
        addProp('hell_gate_holoro', 11, cy);
        addProp('risu_acorn_brazier', 11, cy - 5);
        addProp('risu_acorn_brazier', 11, cy + 5);
        addProp('eclipse_curse_trap', 15, cy - 2, { flat: true });
        addProp('eclipse_curse_trap', 15, cy + 2, { flat: true });

        // East holoh3ro Wing
        addProp('hell_gate_h3ro', w - 12, cy);
        addProp('risu_acorn_brazier', w - 13, cy - 3);
        addProp('moona_eclipse_brazier', w - 13, cy + 3);

        // South Exit Portal
        spawn = { x: cx, y: h - 9 };
        addProp('hell_exit_portal', cx, h - 10);
        addProp('risu_acorn_brazier', cx - 5, h - 10);
        addProp('risu_acorn_brazier', cx + 5, h - 10);
        goals.push({ x: cx, y: 10 }, { x: 11, y: cy }, { x: w - 12, y: cy }, { x: cx, y: h - 10 });
      } else {
        // vestibule_amphitheater: Huge 76x64 Colosseum ringed by outer chambers & lava canals!
        fillEllipse(cx, cy, 33, 27, FLOOR, THEME_VEST);
        fillEllipse(cx, cy, 24, 19, LAVA, THEME_VEST);
        fillEllipse(cx, cy, 16, 12, FLOOR, THEME_VEST);
        fillEllipse(cx, cy, 10, 7, PLAZA, THEME_VEST);
        // Sculpted colonnade pillars in the outer ring
        for (let a = 0; a < 12; a++) {
          const ang = (a / 12) * Math.PI * 2;
          const px = Math.round(cx + Math.cos(ang) * 28);
          const py = Math.round(cy + Math.sin(ang) * 22);
          fillRect(px - 1, py - 1, px + 1, py + 1, WALL, THEME_VEST);
        }
        // 3 Wing Sanctuaries
        fillOctagon(cx, 9, 10, 5, PLAZA, THEME_AREA15);
        applyBorderTheme(cx - 12, 2, cx + 12, 16, THEME_AREA15);
        carveTunnel(cx, 12, cx, cy - 8, 3, WALK, THEME_AREA15);

        fillOctagon(10, cy, 7, 7, PLAZA, THEME_HOLORO);
        applyBorderTheme(2, cy - 9, 18, cy + 9, THEME_HOLORO);
        carveTunnel(14, cy, cx - 10, cy, 3, WALK, THEME_HOLORO);

        fillOctagon(w - 11, cy, 7, 7, PLAZA, THEME_H3RO);
        applyBorderTheme(w - 19, cy - 9, w - 2, cy + 9, THEME_H3RO);
        carveTunnel(cx + 10, cy, w - 15, cy, 3, WALK, THEME_H3RO);

        fillOctagon(cx, h - 9, 9, 4, PLAZA, THEME_VEST);
        carveTunnel(cx, cy + 8, cx, h - 9, 3, WALK, THEME_VEST);

        addProp('geryon_horn_altar', cx, cy);
        for (const [ox, oy] of [[-7, -4], [7, -4], [-7, 4], [7, 4]]) addProp('risu_acorn_brazier', cx + ox, cy + oy);
        addProp('hell_gate_area15', cx, 8);
        addProp('moona_eclipse_brazier', cx - 5, 9);
        addProp('moona_eclipse_brazier', cx + 5, 9);
        addProp('hell_gate_holoro', 9, cy);
        addProp('risu_acorn_brazier', 9, cy - 4);
        addProp('hell_gate_h3ro', w - 10, cy);
        addProp('moona_eclipse_brazier', w - 10, cy + 4);
        addProp('hell_exit_portal', cx, h - 9);
        spawn = { x: cx, y: h - 8 };
        goals.push({ x: cx, y: 8 }, { x: 9, y: cy }, { x: w - 10, y: cy }, { x: cx, y: h - 9 });
      }
    }

    // =========================================================================
    // FLOOR 1: FULL 80x70 DCSS COCYTUS-STYLE COSMIC STARWATER LABYRINTH (NO ITEMS!)
    // =========================================================================
    else if (fl === 1) {
      if (arch === 'cocytus_water_paths' || arch === 'eclipse_icebergs') {
        // Edge-to-edge 80x70 organic cosmic STARWATER canyon + jagged lunar-slate rock walls + 16 archipelago islands!
        const openRatio = arch === 'eclipse_icebergs' ? 0.48 : 0.36;
        for (let y = 3; y < h - 3; y++) {
          for (let x = 3; x < w - 3; x++) {
            const n = fbm(x * 0.085, y * 0.085, baseSeed);
            const detail = fbm(x * 0.19 + 11.3, y * 0.19 - 5.7, baseSeed ^ 0x517cc1b7);
            const edge = Math.max(Math.abs(x - w / 2) / (w / 2 - 2), Math.abs(y - h / 2) / (h / 2 - 2));
            const v = n * 0.72 + detail * 0.28 - Math.max(0, edge - 0.84) * 1.4;
            if (v < openRatio) set(x, y, STARWATER, THEME_AREA15);
            else if (v < 0.61) set(x, y, FLOOR, THEME_AREA15);
            else set(x, y, WALL, THEME_AREA15);
          }
        }
        // Carve 15 distinct lunar sanctuary islands distributed across the ENTIRE 80x70 grid!
        const islands = [];
        const cols = 4, rows = 4;
        for (let ry = 0; ry < rows; ry++) {
          for (let rx = 0; rx < cols; rx++) {
            const ix = Math.round(10 + rx * 20 + (rng() - 0.5) * 6);
            const iy = Math.round(9 + ry * 17 + (rng() - 0.5) * 5);
            const radX = rInt(4, 7), radY = rInt(3, 5);
            fillOctagon(ix, iy, radX, radY, FLOOR, THEME_AREA15);
            fillOctagon(ix, iy, Math.max(2, radX - 2), Math.max(2, radY - 2), PLAZA, THEME_AREA15);
            islands.push({ x: ix, y: iy, rx: radX, ry: radY, gx: rx, gy: ry });
          }
        }
        // Connect grid neighbors with winding lunar causeway bridges & cavern tunnels (true multi-path Hell maze!)
        for (const a of islands) {
          for (const b of islands) {
            if ((b.gx === a.gx + 1 && b.gy === a.gy) || (b.gx === a.gx && b.gy === a.gy + 1)) {
              if (rng() < 0.82) carveTunnel(a.x, a.y, b.x, b.y, rng() < 0.4 ? 3 : 2, WALK, THEME_AREA15);
            }
          }
        }
        // Place focal shrines, alien glass lookouts, traps, 3 far-flung descent stairs & 1 exit!
        const centerIsl = islands[5]; // inner-mid island
        const centerIsl2 = islands[10];
        for (const gx of [centerIsl.x - 3, centerIsl.x - 2, centerIsl.x + 2, centerIsl.x + 3]) {
          set(gx, centerIsl.y - centerIsl.ry, GLASS, THEME_AREA15);
        }
        addProp('area15_floor_mosaic', centerIsl.x, centerIsl.y, { flat: true });
        addProp('moonabito_shrine', centerIsl.x - 2, centerIsl.y - 1);
        addProp('moona_eclipse_brazier', centerIsl.x + 2, centerIsl.y + 1);
        addProp('iofi_ufo_beacon', centerIsl2.x, centerIsl2.y);
        addProp('risu_acorn_brazier', centerIsl2.x - 3, centerIsl2.y);
        addProp('lunar_crescent_pillar', centerIsl2.x + 3, centerIsl2.y);

        // Scatter decorative pillars, braziers & cursed acorn traps across the vast 80x70 floor!
        for (let i = 0; i < islands.length; i++) {
          const isl = islands[i];
          if (i === 12 || i === 0 || i === 3 || i === 15 || i === 7) continue;
          if (i % 3 === 0) addProp('lunar_crescent_pillar', isl.x, isl.y - 1);
          if (i % 2 === 1) addProp(i % 4 === 1 ? 'moona_eclipse_brazier' : 'risu_acorn_brazier', isl.x + 2, isl.y);
          addProp('eclipse_curse_trap', isl.x - 2, isl.y + 1, { flat: true });
        }

        // Far-flung objectives (SW spawn -> NW, NE, E-mid descent stairs + SE Exit!)
        spawn = { x: islands[12].x, y: islands[12].y };
        addProp('risu_acorn_brazier', spawn.x - 2, spawn.y - 2);
        const d1 = islands[0], d2 = islands[3], d3 = islands[7], ex = islands[15];
        addProp('hell_descent_stair', d1.x, d1.y);
        addProp('risu_acorn_brazier', d1.x - 3, d1.y);
        addProp('hell_descent_stair', d2.x, d2.y);
        addProp('moona_eclipse_brazier', d2.x + 3, d2.y);
        addProp('hell_descent_stair', d3.x, d3.y);
        addProp('moona_eclipse_brazier', d3.x - 3, d3.y);
        addProp('hell_return_vestibule', ex.x, ex.y);
        addProp('moona_eclipse_brazier', ex.x - 3, ex.y);

        mainFocus = { x: centerIsl.x, y: centerIsl.y };
        altFocus = { x: d2.x, y: d2.y };
        goals.push({ x: d1.x, y: d1.y }, { x: d2.x, y: d2.y }, { x: d3.x, y: d3.y }, { x: ex.x, y: ex.y }, { x: centerIsl.x, y: centerIsl.y });
      } else {
        // cocytus_delve: Authentic DCSS 80x70 winding carved delve tunnels & flooded crescent caverns!
        const rooms = buildSprawlingRooms({ count: 22, minR: 6, maxR: 12, liquid: STARWATER, liquidChance: 0.50, glassChance: 0.40, doorChance: 0.25 });
        // Flood random wide pockets into cosmic starwater fissures
        for (let y = 4; y < h - 4; y++) {
          for (let x = 4; x < w - 4; x++) {
            if (get(x, y) === WALL && fbm(x * 0.10, y * 0.10, baseSeed ^ 0x2222) > 0.66) set(x, y, STARWATER, THEME_AREA15);
          }
        }
        rooms.sort((a, b) => (a.cx + a.cy) - (b.cx + b.cy));
        const rSpawn = rooms[rooms.length - 1];
        const rD1 = rooms[0], rD2 = rooms[Math.floor(rooms.length * 0.3)], rD3 = rooms[Math.floor(rooms.length * 0.65)];
        const rMid = rooms[Math.floor(rooms.length * 0.5)];
        const rExit = rooms[Math.floor(rooms.length * 0.82)];
        spawn = { x: rSpawn.cx, y: rSpawn.cy };
        addProp('hell_descent_stair', rD1.cx, rD1.cy);
        addProp('hell_descent_stair', rD2.cx, rD2.cy);
        addProp('hell_descent_stair', rD3.cx, rD3.cy);
        addProp('hell_return_vestibule', rExit.cx, rExit.cy);
        addProp('area15_floor_mosaic', rMid.cx, rMid.cy, { flat: true });
        addProp('moonabito_shrine', rMid.cx - 2, rMid.cy - 1);
        addProp('iofi_ufo_beacon', rMid.cx + 2, rMid.cy - 1);
        for (let i = 0; i < rooms.length; i++) {
          const r = rooms[i];
          if (i % 3 === 0) addProp(i % 2 === 0 ? 'moona_eclipse_brazier' : 'risu_acorn_brazier', r.cx + 2, r.cy + 1);
          if (i % 4 === 1) addProp('lunar_crescent_pillar', r.cx - 2, r.cy - 1);
          if (i % 3 === 2) addProp('eclipse_curse_trap', r.cx, r.cy + 2, { flat: true });
        }
        mainFocus = { x: rMid.cx, y: rMid.cy };
        altFocus = { x: rD1.cx, y: rD1.cy };
        goals.push({ x: rD1.cx, y: rD1.cy }, { x: rD2.cx, y: rD2.cy }, { x: rD3.cx, y: rD3.cy }, { x: rExit.cx, y: rExit.cy });
      }
    }

    // =========================================================================
    // FLOOR 2: FULL 80x70 DCSS CATACOMBS / GRID-MAZE / GEHENNA POOLS FORTRESS!
    // =========================================================================
    else if (fl === 2) {
      const cx = 40, cy = 35;
      if (arch === 'eclipse_catacombs' || arch === 'prism_grid_maze') {
        // Full 80x70 sprawling 22-room fortified Lunar Eclipse Prison + Central Prism Observatory Vault!
        const centerBox = { x0: cx - 12, y0: cy - 9, x1: cx + 12, y1: cy + 9 };
        // Build Central Fortified Prism Vault first
        fillOctagon(cx, cy, 12, 9, WALL, THEME_AREA15);
        fillOctagon(cx, cy, 10, 7, FLOOR, THEME_AREA15);
        fillOctagon(cx, cy, 7, 5, PLAZA, THEME_AREA15);
        for (const gx of [cx - 5, cx - 4, cx - 3, cx + 3, cx + 4, cx + 5]) {
          set(gx, cy - 8, GLASS, THEME_AREA15);
          set(gx, cy + 8, GLASS, THEME_AREA15);
        }
        // Build 22 surrounding fortress chambers across the entire 80x70 floor!
        const rooms = buildSprawlingRooms({
          avoidBox: centerBox,
          count: 22,
          minR: 6,
          maxR: 11,
          liquid: arch === 'prism_grid_maze' ? STARWATER : LAVA,
          liquidChance: 0.35,
          glassChance: 0.45,
          doorChance: 0.65,
        });
        // Connect 4 cardinal sides of Central Prism Vault into nearest outer fortress rooms with clean arched doors!
        for (const [dx, dy, tx, ty] of [
          [cx, cy - 8, cx, 10],
          [cx, cy + 8, cx, h - 10],
          [cx - 11, cy, 12, cy],
          [cx + 11, cy, w - 12, cy],
        ]) {
          carveTunnel(dx, dy, tx, ty, 2, WALK, THEME_AREA15);
          if (dx === cx) {
            set(dx - 1, dy, WALL, THEME_AREA15); set(dx + 1, dy, WALL, THEME_AREA15);
            set(dx, dy - 1, WALK, THEME_AREA15); set(dx, dy + 1, WALK, THEME_AREA15);
          } else {
            set(dx, dy - 1, WALL, THEME_AREA15); set(dx, dy + 1, WALL, THEME_AREA15);
            set(dx - 1, dy, WALK, THEME_AREA15); set(dx + 1, dy, WALK, THEME_AREA15);
          }
          placeCleanDoor(dx, dy, THEME_AREA15);
        }
        // Central Ambush Chamber
        addProp('area15_floor_mosaic', cx, cy, { flat: true });
        addProp('iofi_ufo_beacon', cx, cy - 3);
        addProp('moonabito_shrine', cx - 4, cy);
        addProp('lunar_crescent_pillar', cx + 4, cy);
        addProp('moona_eclipse_brazier', cx - 5, cy - 3);
        addProp('moona_eclipse_brazier', cx + 5, cy - 3);
        addProp('risu_acorn_brazier', cx - 5, cy + 3);
        addProp('risu_acorn_brazier', cx + 5, cy + 3);
        for (const [tx, ty] of [[cx - 2, cy], [cx + 2, cy], [cx, cy - 5], [cx, cy + 5]]) {
          addProp('eclipse_curse_trap', tx, ty, { flat: true });
        }

        // Pick extreme far-corner rooms across the 80x70 map for Spawn, 3 Descent Stairs, and Exit!
        const pickCorner = (tx, ty) => rooms.reduce((best, r) =>
          Math.hypot(r.cx - tx, r.cy - ty) < Math.hypot(best.cx - tx, best.cy - ty) ? r : best, rooms[0]);
        const rSpawn = pickCorner(6, h - 6);
        const rD1 = pickCorner(6, 6);
        const rD2 = pickCorner(w - 6, 6);
        const rD3 = pickCorner(cx, 6);
        const rExit = pickCorner(w - 6, h - 6);

        spawn = { x: rSpawn.cx, y: rSpawn.cy };
        addProp('hell_descent_stair', rD1.cx, rD1.cy);
        addProp('hell_descent_stair', rD2.cx, rD2.cy);
        if (rD3 !== rD1 && rD3 !== rD2) addProp('hell_descent_stair', rD3.cx, rD3.cy);
        addProp('hell_return_vestibule', rExit.cx, rExit.cy);

        for (let i = 0; i < rooms.length; i++) {
          const r = rooms[i];
          if (i % 2 === 0) addProp(i % 4 === 0 ? 'moona_eclipse_brazier' : 'risu_acorn_brazier', r.cx + 2, r.cy - 1);
          if (i % 3 === 1) addProp('lunar_crescent_pillar', r.cx - 2, r.cy);
          if (i % 3 === 0) addProp('eclipse_curse_trap', r.cx, r.cy + 2, { flat: true });
        }

        mainFocus = { x: cx, y: cy };
        altFocus = { x: rD2.cx, y: rD2.cy };
        goals.push({ x: cx, y: cy }, { x: rD1.cx, y: rD1.cy }, { x: rD2.cx, y: rD2.cy }, { x: rExit.cx, y: rExit.cy });
      } else {
        // caldera_pools: Full 80x70 DCSS layout_gehenna_pools_triple — sprawling volcanic LAVA vs lunar STARWATER clash!
        for (let y = 3; y < h - 3; y++) {
          for (let x = 3; x < w - 3; x++) {
            const n = fbm(x * 0.08, y * 0.08, baseSeed);
            const hot = (x - cx) * 0.65 + (y - cy) * 0.8 + (n - 0.5) * 28 > 0;
            if (n < 0.44) set(x, y, hot ? LAVA : STARWATER, THEME_AREA15);
            else if (n < 0.64) set(x, y, FLOOR, THEME_AREA15);
            else set(x, y, WALL, THEME_AREA15);
          }
        }
        // Carve 12 fortified obsidian-moonstone bastion islands linked across lava & starwater!
        const hubs = [];
        for (let gy = 0; gy < 3; gy++) {
          for (let gx = 0; gx < 4; gx++) {
            const hx = Math.round(11 + gx * 19 + (rng() - 0.5) * 5);
            const hy = Math.round(12 + gy * 23 + (rng() - 0.5) * 5);
            fillOctagon(hx, hy, 7, 5, FLOOR, THEME_AREA15);
            fillOctagon(hx, hy, 5, 3, PLAZA, THEME_AREA15);
            hubs.push({ x: hx, y: hy, gx, gy });
          }
        }
        for (const a of hubs) {
          for (const b of hubs) {
            if ((b.gx === a.gx + 1 && b.gy === a.gy) || (b.gx === a.gx && b.gy === a.gy + 1)) {
              carveTunnel(a.x, a.y, b.x, b.y, 3, WALK, THEME_AREA15);
            }
          }
        }
        spawn = { x: hubs[8].x, y: hubs[8].y };
        addProp('area15_floor_mosaic', hubs[5].x, hubs[5].y, { flat: true });
        addProp('moonabito_shrine', hubs[5].x - 3, hubs[5].y);
        addProp('iofi_ufo_beacon', hubs[6].x, hubs[6].y);
        addProp('hell_descent_stair', hubs[0].x, hubs[0].y);
        addProp('hell_descent_stair', hubs[3].x, hubs[3].y);
        addProp('hell_descent_stair', hubs[7].x, hubs[7].y);
        addProp('hell_return_vestibule', hubs[11].x, hubs[11].y);
        for (let i = 0; i < hubs.length; i++) {
          addProp(i % 2 === 0 ? 'moona_eclipse_brazier' : 'risu_acorn_brazier', hubs[i].x + 3, hubs[i].y - 2);
          addProp('eclipse_curse_trap', hubs[i].x - 3, hubs[i].y + 2, { flat: true });
        }
        mainFocus = { x: hubs[5].x, y: hubs[5].y };
        altFocus = { x: hubs[3].x, y: hubs[3].y };
        goals.push({ x: hubs[0].x, y: hubs[0].y }, { x: hubs[3].x, y: hubs[3].y }, { x: hubs[11].x, y: hubs[11].y });
      }
    }

    // =========================================================================
    // FLOOR 3: FULL 80x70 DCSS HELL:$ — OUTER LABYRINTH + MONUMENTAL BOSS CITADEL!
    // =========================================================================
    else {
      const cx = 40, cy = 34;
      mainFocus = { x: cx, y: cy - 1 };
      altFocus = { x: cx, y: h - 7 };

      // 1. Carve sprawling 80x70 OUTER HELL LABYRINTH (cosmic starwater canyons + 14 outer perimeter chambers!)
      const citadelBox = { x0: cx - 22, y0: cy - 17, x1: cx + 22, y1: cy + 17 };
      for (let y = 3; y < h - 3; y++) {
        for (let x = 3; x < w - 3; x++) {
          const n = fbm(x * 0.09, y * 0.09, baseSeed);
          if (n < 0.36) set(x, y, STARWATER, THEME_AREA15);
          else if (n < 0.56) set(x, y, FLOOR, THEME_AREA15);
          else set(x, y, WALL, THEME_AREA15);
        }
      }
      // Carve a grand cosmic starwater moat cleanly framing the central 42x32 Boss Citadel!
      fillOctagon(cx, cy, 24, 19, STARWATER, THEME_AREA15);

      // Build 12 outer perimeter ambush vaults & ruined watchtowers around the entire 80x70 border!
      const outerRooms = buildSprawlingRooms({
        avoidBox: citadelBox,
        count: 14,
        minR: 6,
        maxR: 10,
        liquid: STARWATER,
        liquidChance: 0.25,
        glassChance: 0.30,
        doorChance: 0.45,
      });
      // Outer ring road linking perimeter watchtowers around the Starwater sea!
      for (let i = 0; i < outerRooms.length; i++) {
        const r = outerRooms[i];
        if (i % 2 === 0) addProp(i % 4 === 0 ? 'moona_eclipse_brazier' : 'risu_acorn_brazier', r.cx + 2, r.cy);
        if (i % 3 === 0) addProp('lunar_crescent_pillar', r.cx - 2, r.cy - 1);
        if (i % 3 === 1) addProp('eclipse_curse_trap', r.cx, r.cy + 1, { flat: true });
      }

      // 2. Monumental Central AREA 15 Boss Citadel (3 distinct Hell:$ architectural variants!)
      if (arch === 'eclipse_citadel') {
        fillOctagon(cx, cy, 18, 14, WALL, THEME_AREA15);
        fillOctagon(cx, cy, 16, 12, FLOOR, THEME_AREA15);
        fillOctagon(cx, cy, 12, 9, PLAZA, THEME_AREA15);
        for (const gx of [cx - 8, cx - 7, cx - 6, cx + 6, cx + 7, cx + 8]) {
          if (get(gx, cy - 13) === WALL) set(gx, cy - 13, GLASS, THEME_AREA15);
          if (get(gx, cy + 13) === WALL) set(gx, cy + 13, GLASS, THEME_AREA15);
        }
        // West (Risu) & East (Iofi) Boss Treasury Wings
        fillOctagon(cx - 21, cy, 6, 6, WALL, THEME_AREA15);
        fillOctagon(cx - 21, cy, 4, 4, PLAZA, THEME_AREA15);
        fillOctagon(cx + 21, cy, 6, 6, WALL, THEME_AREA15);
        fillOctagon(cx + 21, cy, 4, 4, PLAZA, THEME_AREA15);

        // 4 Cardinal Approaches across the cosmic starwater moat into the Citadel!
        carveTunnel(cx, cy + 11, cx, h - 6, 3, WALK, THEME_AREA15);
        carveTunnel(cx, 6, cx, cy - 11, 3, WALK, THEME_AREA15);
        carveTunnel(6, cy, cx - 16, cy, 3, WALK, THEME_AREA15);
        carveTunnel(cx + 16, cy, w - 7, cy, 3, WALK, THEME_AREA15);

        // Clean flush arched doors on South, North, West & East fortress walls!
        for (const dy of [cy + 13, cy - 13]) {
          set(cx - 2, dy, WALL, THEME_AREA15); set(cx - 1, dy, WALL, THEME_AREA15);
          set(cx + 1, dy, WALL, THEME_AREA15); set(cx + 2, dy, WALL, THEME_AREA15);
          set(cx, dy - 1, WALK, THEME_AREA15); set(cx, dy + 1, WALK, THEME_AREA15);
          placeCleanDoor(cx, dy, THEME_AREA15);
        }
        for (const dx of [cx - 17, cx + 17]) {
          for (let wy = cy - 7; wy <= cy + 7; wy++) if (isWalkable(get(dx, wy))) set(dx, wy, WALL, THEME_AREA15);
          set(dx, cy - 3, GLASS, THEME_AREA15); set(dx, cy + 3, GLASS, THEME_AREA15);
          set(dx - 1, cy, WALK, THEME_AREA15); set(dx + 1, cy, WALK, THEME_AREA15);
          placeCleanDoor(dx, cy, THEME_AREA15);
        }

        // Ceremonial cross inside Citadel
        fillRect(cx - 1, cy - 9, cx + 1, cy + 10, WALK, THEME_AREA15);
        fillRect(cx - 13, cy - 1, cx + 13, cy + 1, WALK, THEME_AREA15);

        // Hero Sanctuary: Lunar Eclipse Rune + ALL 3 LOCKED 50PX SD ID GEN 1 STATUES!
        addProp('area15_floor_mosaic', cx, cy + 4, { flat: true });
        addProp('area15_eclipse_rune_shrine', cx, cy);
        addProp('moona_statue', cx, cy - 5);
        addProp('risu_statue', cx - 5, cy - 3);
        addProp('iofi_statue', cx + 5, cy - 3);

        addProp('moonabito_shrine', cx - 8, cy + 4);
        addProp('iofi_ufo_beacon', cx + 8, cy + 4);
        addProp('lunar_crescent_pillar', cx - 8, cy - 5);
        addProp('lunar_crescent_pillar', cx + 8, cy - 5);
        addProp('lunar_crescent_pillar', cx - 5, cy + 7);
        addProp('lunar_crescent_pillar', cx + 5, cy + 7);
        addProp('moona_eclipse_brazier', cx - 3, cy - 3);
        addProp('moona_eclipse_brazier', cx + 3, cy - 3);
        addProp('risu_acorn_brazier', cx - 3, cy + 3);
        addProp('risu_acorn_brazier', cx + 3, cy + 3);

        // Boss Treasury Hoard inside West & East sealed wings!
        addProp('hell_treasury_chest', cx - 22, cy - 2);
        addProp('hell_treasury_chest', cx - 22, cy + 2);
        addProp('hell_treasury_chest', cx + 22, cy - 2);
        addProp('hell_treasury_chest', cx + 22, cy + 2);
        goals.push({ x: cx, y: cy }, { x: cx - 21, y: cy }, { x: cx + 21, y: cy });
      } else if (arch === 'tri_crescent') {
        // Three sculpted circular sanctuaries inside the central cosmic starwater sea!
        fillOctagon(cx, cy - 9, 12, 8, WALL, THEME_AREA15);
        fillOctagon(cx, cy - 9, 10, 6, PLAZA, THEME_AREA15);
        for (const gx of [cx - 4, cx - 3, cx + 3, cx + 4]) set(gx, cy - 16, GLASS, THEME_AREA15);

        fillOctagon(cx - 14, cy + 7, 10, 7, WALL, THEME_AREA15);
        fillOctagon(cx - 14, cy + 7, 8, 5, PLAZA, THEME_AREA15);

        fillOctagon(cx + 14, cy + 7, 10, 7, WALL, THEME_AREA15);
        fillOctagon(cx + 14, cy + 7, 8, 5, PLAZA, THEME_AREA15);

        fillOctagon(cx, cy + 7, 6, 5, PLAZA, THEME_AREA15);
        carveTunnel(cx, 6, cx, h - 6, 3, WALK, THEME_AREA15);
        carveTunnel(6, cy + 7, w - 7, cy + 7, 3, WALK, THEME_AREA15);
        carveTunnel(cx - 14, cy + 2, cx - 6, cy - 5, 2, WALK, THEME_AREA15);
        carveTunnel(cx + 14, cy + 2, cx + 6, cy - 5, 2, WALK, THEME_AREA15);

        addProp('area15_eclipse_rune_shrine', cx, cy - 8);
        addProp('moona_statue', cx, cy - 12);
        addProp('lunar_crescent_pillar', cx - 6, cy - 10);
        addProp('lunar_crescent_pillar', cx + 6, cy - 10);
        addProp('moona_eclipse_brazier', cx - 4, cy - 6);
        addProp('moona_eclipse_brazier', cx + 4, cy - 6);

        addProp('risu_statue', cx - 14, cy + 5);
        addProp('hell_treasury_chest', cx - 18, cy + 7);
        addProp('hell_treasury_chest', cx - 14, cy + 10);
        addProp('risu_acorn_brazier', cx - 10, cy + 5);

        addProp('iofi_statue', cx + 14, cy + 5);
        addProp('iofi_ufo_beacon', cx + 14, cy + 10);
        addProp('hell_treasury_chest', cx + 18, cy + 7);
        addProp('hell_treasury_chest', cx + 10, cy + 7);

        addProp('area15_floor_mosaic', cx, cy + 7, { flat: true });
        addProp('moonabito_shrine', cx, cy + 5);
        mainFocus = { x: cx, y: cy - 8 };
        goals.push({ x: cx, y: cy - 8 }, { x: cx - 14, y: cy + 7 }, { x: cx + 14, y: cy + 7 });
      } else {
        // starbridge_bastion: Monumental Diamond-prowed Cathedral inside the 80x70 sea!
        fillDiamond(cx, cy, 22, 16, WALL, THEME_AREA15);
        fillDiamond(cx, cy, 19, 13, FLOOR, THEME_AREA15);
        fillDiamond(cx, cy, 14, 9, PLAZA, THEME_AREA15);
        carveTunnel(cx, 6, cx, h - 6, 3, WALK, THEME_AREA15);
        carveTunnel(6, cy, w - 7, cy, 3, WALK, THEME_AREA15);

        addProp('area15_eclipse_rune_shrine', cx, cy);
        addProp('area15_floor_mosaic', cx, cy + 4, { flat: true });
        addProp('moona_statue', cx, cy - 5);
        addProp('risu_statue', cx - 5, cy - 3);
        addProp('iofi_statue', cx + 5, cy - 3);
        addProp('moonabito_shrine', cx - 8, cy + 3);
        addProp('iofi_ufo_beacon', cx + 8, cy + 3);
        addProp('hell_treasury_chest', cx - 13, cy - 1);
        addProp('hell_treasury_chest', cx - 13, cy + 2);
        addProp('hell_treasury_chest', cx + 13, cy - 1);
        addProp('hell_treasury_chest', cx + 13, cy + 2);
        addProp('moona_eclipse_brazier', cx - 3, cy - 3);
        addProp('moona_eclipse_brazier', cx + 3, cy - 3);
        addProp('risu_acorn_brazier', cx - 3, cy + 3);
        addProp('risu_acorn_brazier', cx + 3, cy + 3);
        goals.push({ x: cx, y: cy }, { x: cx - 13, y: cy }, { x: cx + 13, y: cy });
      }

      // South Arrival Quay & Direct Exit Portal back to Vestibule on the outer southern rim!
      fillOctagon(cx, h - 7, 9, 4, PLAZA, THEME_AREA15);
      addProp('hell_return_vestibule', cx, h - 7);
      addProp('moona_eclipse_brazier', cx - 4, h - 7);
      addProp('risu_acorn_brazier', cx + 4, h - 7);
      addProp('eclipse_curse_trap', cx - 2, h - 12, { flat: true });
      addProp('eclipse_curse_trap', cx + 2, h - 12, { flat: true });
      spawn = { x: cx, y: h - 6 };
      goals.push({ x: cx, y: h - 7 });
      if (outerRooms.length) {
        goals.push({ x: outerRooms[0].cx, y: outerRooms[0].cy });
      }
    }

    // Ensure spawn & every goal tile is walkable & BFS-connected!
    const ensureOpen = (pt) => {
      if (!isWalkable(get(pt.x, pt.y))) set(pt.x, pt.y, PLAZA);
    };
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
        carveOrthCorridor(spawn.x, spawn.y, g.x, g.y, 2, WALK);
        vis = runBfs();
      }
    }
    const valid = goals.every(g => vis[g.y * w + g.x] === 1);

    // Seal any tiny unreachable walkable floor pockets (e.g. isolated noise corners) cleanly back to WALL!
    for (let y = 2; y < h - 2; y++) {
      for (let x = 2; x < w - 2; x++) {
        const idx = y * w + x;
        if (!vis[idx] && isWalkable(cells[idx])) {
          cells[idx] = WALL;
        }
      }
    }

    let doors = 0;
    for (let i = 0; i < cells.length; i++) if (cells[i] === DOOR) doors++;

    return {
      seed: String(seedStr || 'area15-01'),
      floor: fl,
      archetype: arch,
      archetypeLabel: archObj.label,
      w, h, cells, themes, props,
      spawn, mainFocus, altFocus, goals, doors, valid,
    };
  }

  return {
    WALL, FLOOR, PLAZA, WALK, GLASS, DOOR, STARWATER, LAVA, BRIDGE,
    THEME_VEST, THEME_AREA15, THEME_HOLORO, THEME_H3RO,
    FLOOR_ARCHETYPES, generate, isWalkable, isBarrier,
  };
})();
