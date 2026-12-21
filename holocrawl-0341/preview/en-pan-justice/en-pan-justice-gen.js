// EN Pandemonium III — EN Justice: The Scarlet Court (1-3F · FULL 80x70 DCSS PANDEMONIUM HIGH-DENSITY SCALE · 1 Rune · 10/10 FINAL!)
// Authentic DCSS 0.34.1 Pandemonium dense 1-tile-walled multi-chamber architecture (30-56 rooms/floor, 0 diagonal wall leaks):
//   - 1F Raora Panthera (80x70):  raora_palette_gallery (artist's curved palette + thumb-hole sapphire canal)
//                                 / florentine_bridge_canals (Ponte Vecchio twin-canal gallery)
//                                 / god_eyes_oculus (Vesica Piscis almond-eye iris cathedral)
//   - 2F Gigi Murin (80x70):      gigi_gauntlet_maze (5-knuckle oversized gremlin gauntlet chase-arena)
//                                 / gremlin_pinball_track (asymmetric S-curve chase circuit)
//                                 / chaser_gear_clover (4-tooth industrial cogwheel arena)
//   - 3F Pan:$ Scarlet Court:     TRUE TRI-WING SPLIT (West Raora Atelier · Center Elizabeth+Cecilia Scarlet Court · East Gigi Gremlin)
//                                 justice_scales_citadel (Scales of Justice balanced twin-pan T-citadel)
//                                 / scarlet_rose_keep (6-petal heraldic Tudor rose fortress)
//                                 / thorn_sword_bastion (Thorn greatsword crossguard bastion)
window.HoloEnJustice = (() => {
  const WALL = 0, FLOOR = 1, PLAZA = 2, WALK = 3, DIAMOND = 4, GLASS = 5, DOOR = 6, MOAT = 7, LAVA = 8, BRIDGE = 9;

  const FLOOR_ARCHETYPES = {
    1: [
      { id: 'raora_palette_gallery', label: '라오라 화가 팔레트 대갤러리 & 베네치아 수로 (80×70 · Palette Curve)' },
      { id: 'florentine_bridge_canals', label: '피렌체 쌍운하 아틀리에 대교 (80×70 · Ponte Vecchio)' },
      { id: 'god_eyes_oculus', label: '신의 눈(God Eyes) 아몬드 홍채 대성당 (80×70 · Oculus Cathedral)' },
    ],
    2: [
      { id: 'gigi_gauntlet_maze', label: '지지 5관절 거대 건틀릿 추격 미궁 (80×70 · Gremlin Gauntlet)' },
      { id: 'gremlin_pinball_track', label: '그렘린 S자 추격 레이스 회로 (80×70 · Chase Circuit)' },
      { id: 'chaser_gear_clover', label: '추격자 4엽 톱니바퀴 용암 아레나 (80×70 · 4-Tooth Cogwheel)' },
    ],
    3: [
      { id: 'justice_scales_citadel', label: '정의의 천칭(Scales of Justice) 대성채 & 4인 대심판궁 (80×70 · Pan:$ · 1룬)' },
      { id: 'scarlet_rose_keep', label: '진홍 장미 성관(Rose Keep) 6화판 요새 (80×70 · Tudor Rose)' },
      { id: 'thorn_sword_bastion', label: '가시 대검(Thorn) 십자 대성채 (80×70 · Thorn Bastion · 1룬)' },
    ],
  };

  function hashStr(str) {
    let h = 2166136261 >>> 0;
    const s = String(str || 'justice-01');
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
    return t === MOAT || t === LAVA;
  }

  function isBarrier(t) {
    return t === WALL || t === GLASS;
  }

  function generate(seedStr = 'justice-01', floor = 1, forceArch = '') {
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

    // High-Density 1-Tile-Walled BSP Multi-Chamber Subdivider
    const carveBspRegion = (bx0, by0, bx1, by1, opts = {}) => {
      const {
        minLeafW = 7,
        minLeafH = 7,
        maxLeafW = 11,
        maxLeafH = 10,
        avoidBoxes = [],
        leafFilter = null,
        liquidTile = () => MOAT,
        liquidChance = 0.16,
        glassChance = 0.50,
        doorChance = 0.78,
        pillarChance = 0.28,
        diamondChance = 0.26,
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
                for (let by = oy0; by <= oy1; by++) {
                  if (Math.abs(by - dy) >= 2 && get(wallX, by) === WALL) set(wallX, by, GLASS);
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
                for (let bx = ox0; bx <= ox1; bx++) {
                  if (Math.abs(bx - dx) >= 2 && get(bx, wallY) === WALL) set(bx, wallY, GLASS);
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
    // FLOOR 1: RAORA PANTHERA'S FLORENTINE ATELIER GALLERY (80x70 · wall_atelier)
    // =========================================================================
    if (fl === 1) {
      if (arch === 'raora_palette_gallery') {
        // Sculpted Artist's Curved Palette Silhouette with a Thumb-Hole Sapphire Fountain Court!
        const paletteMask = (x, y) => {
          const mainOval = Math.hypot((x - 41) / 36, (y - cy) / 31) <= 1.0;
          const thumbNotch = Math.hypot((x - 16) / 14, (y - (cy + 16)) / 13) <= 0.88;
          const northEar = Math.hypot((x - 24) / 14, (y - 14) / 11) <= 1.0;
          return (mainOval && !thumbNotch) || northEar;
        };
        const rooms = carveBspRegion(3, 3, w - 4, h - 4, {
          minLeafW: 7, minLeafH: 7, maxLeafW: 11, maxLeafH: 10,
          leafFilter: paletteMask,
          liquidTile: () => MOAT,
          liquidChance: 0.16,
          glassChance: 0.56,
          doorChance: 0.80,
          diamondChance: 0.30,
        });
        const validOuter = rooms.filter(r => Math.hypot((r.cx - 44) / 15, (r.cy - (cy - 2)) / 12) > 1.0);
        roomCount += validOuter.length + 3;

        // Luminous Palette Thumb-Hole Venetian Canal Court (SW) & Central Raora Atelier Rotunda!
        const scx = 44, scy = cy - 2;
        fillOctagon(scx, scy, 15, 12, FLOOR);
        fillOctagon(scx, scy, 13, 10, MOAT);
        fillOctagon(scx, scy, 11, 8, WALL);
        fillOctagon(scx, scy, 10, 7, PLAZA);
        fillOctagon(scx, scy, 6, 4, DIAMOND);

        for (const gx of [scx - 4, scx - 3, scx + 3, scx + 4]) {
          if (get(gx, scy - 8) === WALL) set(gx, scy - 8, GLASS);
          if (get(gx, scy + 8) === WALL) set(gx, scy + 8, GLASS);
        }
        carveTunnel(scx, scy - 15, scx, scy + 15, 1, WALK);
        carveTunnel(scx - 17, scy, scx + 17, scy, 1, WALK);
        for (const dy of [scy - 10, scy - 9, scy + 9, scy + 10]) {
          set(scx - 1, dy, BRIDGE); set(scx, dy, BRIDGE); set(scx + 1, dy, BRIDGE);
        }
        for (const dx of [scx - 13, scx - 12, scx + 12, scx + 13]) {
          set(dx, scy - 1, BRIDGE); set(dx, scy, BRIDGE); set(dx, scy + 1, BRIDGE);
        }
        placeHorizGate(scx, scy - 8, true, WALK);
        placeHorizGate(scx, scy + 8, true, WALK);
        placeVertGate(scx - 11, scy, true, WALK);
        placeVertGate(scx + 11, scy, true, WALK);

        addProp('justice_floor_mosaic', scx, scy + 2, { flat: true });
        addProp('raora_statue', scx, scy - 2);
        addProp('chattini_easel_shrine', scx - 5, scy + 1);
        addProp('chattini_easel_shrine', scx + 5, scy + 1);
        addProp('raora_canvas_pillar', scx - 5, scy - 3);
        addProp('raora_canvas_pillar', scx + 5, scy - 3);
        addProp('raora_rose_brazier', scx - 3, scy + 4);
        addProp('raora_rose_brazier', scx + 3, scy + 4);
        addProp('justice_seal_trap', scx, scy + 5, { flat: true });

        const rStart = validOuter.reduce((a, b) => (Math.hypot(b.cx - 32, b.cy - (h - 10)) < Math.hypot(a.cx - 32, a.cy - (h - 10)) ? b : a), validOuter[0] || { cx: 34, cy: h - 10 });
        const rNext = validOuter.reduce((a, b) => (Math.hypot(b.cx - 22, b.cy - 12) < Math.hypot(a.cx - 22, a.cy - 12) ? b : a), validOuter[0] || { cx: 22, cy: 12 });
        fillRect(rStart.x0, rStart.y0, rStart.x1, rStart.y1, PLAZA);
        fillRect(rNext.x0, rNext.y0, rNext.x1, rNext.y1, DIAMOND);
        addProp('pan_exit_portal', rStart.cx, rStart.cy);
        addProp('raora_rose_brazier', rStart.cx - 2, rStart.cy);
        addProp('pan_transit_portal', rNext.cx, rNext.cy);
        addProp('raora_canvas_pillar', rNext.cx - 2, rNext.cy);

        decorateBspRooms(validOuter, (r, i) => {
          goals.push({ x: r.cx, y: r.cy });
          if (i % 4 === 0) addProp('raora_canvas_pillar', r.cx, r.cy);
          else if (i % 4 === 1) addProp('raora_rose_brazier', r.cx, r.cy);
          else if (i % 4 === 2) addProp('chattini_easel_shrine', r.cx, r.cy);
          else addProp('justice_seal_trap', r.cx, r.cy, { flat: true });
        }, new Set([validOuter.indexOf(rStart), validOuter.indexOf(rNext)]));

        spawn = { x: rStart.cx, y: Math.min(rStart.y1, rStart.cy + 1) };
        mainFocus = { x: scx, y: scy };
        altFocus = { x: rNext.cx, y: rNext.cy };
        goals.push({ x: scx, y: scy }, { x: rStart.cx, y: rStart.cy }, { x: rNext.cx, y: rNext.cy });
      } else if (arch === 'florentine_bridge_canals') {
        // Ponte Vecchio Florentine Gallery spanning twin shimmering Venetian azure canals!
        const bridgeMask = (x, y) => {
          const northBank = y >= 4 && y <= 23 && Math.abs(x - cx) <= 35;
          const southBank = y >= h - 24 && y <= h - 5 && Math.abs(x - cx) <= 35;
          const grandSpan = y >= 21 && y <= h - 22 && Math.abs(x - cx) <= 22;
          return northBank || southBank || grandSpan;
        };
        const rooms = carveBspRegion(3, 3, w - 4, h - 4, {
          minLeafW: 7, minLeafH: 7, maxLeafW: 11, maxLeafH: 10,
          leafFilter: bridgeMask,
          liquidTile: () => MOAT,
          liquidChance: 0.14,
          glassChance: 0.62,
          doorChance: 0.80,
          diamondChance: 0.30,
        });
        const validOuter = rooms.filter(r => Math.abs(r.cx - cx) > 12 || Math.abs(r.cy - cy) > 9);
        roomCount += validOuter.length + 1;

        // Flanking Venetian Canals east & west of the Ponte Vecchio Gallery!
        fillRect(6, 25, 17, h - 26, MOAT);
        fillRect(w - 18, 25, w - 7, h - 26, MOAT);
        fillOctagon(cx, cy, 11, 8, WALL);
        fillOctagon(cx, cy, 10, 7, DIAMOND);
        carveTunnel(cx, 10, cx, h - 11, 2, WALK);
        carveTunnel(20, cy, w - 21, cy, 2, WALK);
        placeHorizGate(cx, cy - 8, true, WALK);
        placeHorizGate(cx, cy + 8, true, WALK);
        placeVertGate(cx - 11, cy, true, WALK);
        placeVertGate(cx + 11, cy, true, WALK);

        addProp('justice_floor_mosaic', cx, cy + 2, { flat: true });
        addProp('raora_statue', cx, cy - 2);
        addProp('chattini_easel_shrine', cx - 5, cy + 1);
        addProp('chattini_easel_shrine', cx + 5, cy + 1);
        addProp('raora_canvas_pillar', cx - 5, cy - 3);
        addProp('raora_canvas_pillar', cx + 5, cy - 3);
        addProp('raora_rose_brazier', cx - 3, cy + 3);
        addProp('raora_rose_brazier', cx + 3, cy + 3);

        const rStart = validOuter.reduce((a, b) => (b.cy > a.cy ? b : a), validOuter[0] || { cx, cy: h - 10 });
        const rNext = validOuter.reduce((a, b) => (b.cy < a.cy ? b : a), validOuter[0] || { cx, cy: 10 });
        addProp('pan_exit_portal', rStart.cx, rStart.cy);
        addProp('pan_transit_portal', rNext.cx, rNext.cy);
        decorateBspRooms(validOuter, (r, i) => {
          goals.push({ x: r.cx, y: r.cy });
          if (i % 3 === 0) addProp('raora_canvas_pillar', r.cx, r.cy);
          else if (i % 3 === 1) addProp('raora_rose_brazier', r.cx, r.cy);
          else addProp('justice_treasury_coffer', r.cx, r.cy);
        }, new Set([validOuter.indexOf(rStart), validOuter.indexOf(rNext)]));

        spawn = { x: rStart.cx, y: rStart.cy };
        mainFocus = { x: cx, y: cy };
        altFocus = { x: rNext.cx, y: rNext.cy };
        goals.push({ x: cx, y: cy }, { x: rStart.cx, y: rStart.cy }, { x: rNext.cx, y: rNext.cy });
      } else {
        // god_eyes_oculus: Almond-Shaped Vesica Piscis Eye Cathedral pointing East-West!
        const eyeMask = (x, y) => {
          const upperArc = Math.hypot((x - cx) / 38, (y - (cy + 14)) / 42) <= 1.0;
          const lowerArc = Math.hypot((x - cx) / 38, (y - (cy - 14)) / 42) <= 1.0;
          return upperArc && lowerArc;
        };
        const rooms = carveBspRegion(3, 3, w - 4, h - 4, {
          minLeafW: 7, minLeafH: 7, maxLeafW: 11, maxLeafH: 10,
          leafFilter: eyeMask,
          liquidTile: () => MOAT,
          liquidChance: 0.16,
          glassChance: 0.62,
          doorChance: 0.80,
          diamondChance: 0.32,
        });
        const validOuter = rooms.filter(r => Math.hypot((r.cx - cx) / 14, (r.cy - cy) / 11) > 1.0);
        roomCount += validOuter.length + 2;

        // Concentric Iris Moat & Pupil Sanctum
        fillOctagon(cx, cy, 14, 11, FLOOR);
        fillOctagon(cx, cy, 12, 9, MOAT);
        fillOctagon(cx, cy, 10, 7, WALL);
        fillOctagon(cx, cy, 9, 6, DIAMOND);
        carveTunnel(cx - 17, cy, cx + 17, cy, 2, WALK);
        carveTunnel(cx, cy - 14, cx, cy + 14, 2, WALK);
        placeHorizGate(cx, cy - 7, true, WALK);
        placeHorizGate(cx, cy + 7, true, WALK);
        placeVertGate(cx - 10, cy, true, WALK);
        placeVertGate(cx + 10, cy, true, WALK);

        addProp('justice_floor_mosaic', cx, cy + 2, { flat: true });
        addProp('raora_statue', cx, cy - 2);
        addProp('chattini_easel_shrine', cx - 4, cy + 1);
        addProp('chattini_easel_shrine', cx + 4, cy + 1);
        addProp('raora_canvas_pillar', cx - 4, cy - 3);
        addProp('raora_canvas_pillar', cx + 4, cy - 3);

        const rStart = validOuter.reduce((a, b) => (b.cx < a.cx ? b : a), validOuter[0] || { cx: 12, cy });
        const rNext = validOuter.reduce((a, b) => (b.cx > a.cx ? b : a), validOuter[0] || { cx: w - 13, cy });
        addProp('pan_exit_portal', rStart.cx, rStart.cy);
        addProp('pan_transit_portal', rNext.cx, rNext.cy);
        decorateBspRooms(validOuter, (r, i) => {
          goals.push({ x: r.cx, y: r.cy });
          if (i % 3 === 0) addProp('raora_canvas_pillar', r.cx, r.cy);
          else if (i % 3 === 1) addProp('raora_rose_brazier', r.cx, r.cy);
          else addProp('justice_seal_trap', r.cx, r.cy, { flat: true });
        }, new Set([validOuter.indexOf(rStart), validOuter.indexOf(rNext)]));

        spawn = { x: rStart.cx, y: rStart.cy };
        mainFocus = { x: cx, y: cy };
        altFocus = { x: rNext.cx, y: rNext.cy };
        goals.push({ x: cx, y: cy }, { x: rStart.cx, y: rStart.cy }, { x: rNext.cx, y: rNext.cy });
      }
    }

    // =========================================================================
    // FLOOR 2: GIGI MURIN'S GREMLIN CHASE-ARENA & GAUNTLET LABYRINTH (80x70 · wall_gremlin)
    // =========================================================================
    else if (fl === 2) {
      if (arch === 'gigi_gauntlet_maze') {
        // Iconic 5-Knuckle Oversized Gremlin Gauntlet / Paw-Fist Silhouette!
        const gauntletMask = (x, y) => {
          // Dense armored palm & wrist base
          const inPalm = Math.hypot((x - 42) / 26, (y - 44) / 21) <= 1.0;
          const inWrist = y >= 52 && y <= h - 4 && Math.abs(x - 42) <= 18;
          // 4 projecting upper armored finger/knuckle towers + 1 jutting west thumb tower!
          const f1 = Math.abs(x - 21) <= 7 && y >= 10 && y <= 38;
          const f2 = Math.abs(x - 35) <= 7 && y >= 4 && y <= 34;
          const f3 = Math.abs(x - 49) <= 7 && y >= 5 && y <= 34;
          const f4 = Math.abs(x - 63) <= 7 && y >= 11 && y <= 38;
          const thumb = Math.hypot((x - 11) / 9, (y - 44) / 11) <= 1.0;
          return inPalm || inWrist || f1 || f2 || f3 || f4 || thumb;
        };
        const rooms = carveBspRegion(3, 3, w - 4, h - 4, {
          minLeafW: 7, minLeafH: 7, maxLeafW: 11, maxLeafH: 10,
          leafFilter: gauntletMask,
          liquidTile: () => LAVA,
          liquidChance: 0.16,
          glassChance: 0.50,
          doorChance: 0.80,
          diamondChance: 0.28,
        });
        const scx = 42, scy = 43;
        const validOuter = rooms.filter(r => Math.abs(r.cx - scx) > 13 || Math.abs(r.cy - scy) > 11);
        roomCount += validOuter.length + 4;

        // Central Palm Chase-Pit Arena with glowing Lava Ring & Gigi Throne!
        fillOctagon(scx, scy, 14, 11, FLOOR);
        fillOctagon(scx, scy, 12, 9, LAVA);
        fillOctagon(scx, scy, 10, 7, WALL);
        fillOctagon(scx, scy, 9, 6, PLAZA);
        fillOctagon(scx, scy, 6, 4, DIAMOND);

        for (const gx of [scx - 4, scx - 3, scx + 3, scx + 4]) {
          if (get(gx, scy - 7) === WALL) set(gx, scy - 7, GLASS);
          if (get(gx, scy + 7) === WALL) set(gx, scy + 7, GLASS);
        }
        carveTunnel(scx, scy - 14, scx, scy + 14, 1, WALK);
        carveTunnel(scx - 16, scy, scx + 16, scy, 1, WALK);
        for (const dy of [scy - 9, scy - 8, scy + 8, scy + 9]) {
          set(scx - 1, dy, BRIDGE); set(scx, dy, BRIDGE); set(scx + 1, dy, BRIDGE);
        }
        for (const dx of [scx - 12, scx - 11, scx + 11, scx + 12]) {
          set(dx, scy - 1, BRIDGE); set(dx, scy, BRIDGE); set(dx, scy + 1, BRIDGE);
        }
        placeHorizGate(scx, scy - 7, true, WALK);
        placeHorizGate(scx, scy + 7, true, WALK);
        placeVertGate(scx - 10, scy, true, WALK);
        placeVertGate(scx + 10, scy, true, WALK);

        addProp('justice_floor_mosaic', scx, scy + 2, { flat: true });
        addProp('gigi_statue', scx, scy - 2);
        addProp('grem_gauntlet_shrine', scx - 5, scy + 1);
        addProp('grem_gauntlet_shrine', scx + 5, scy + 1);
        addProp('gigi_chase_beacon', scx - 5, scy - 3);
        addProp('gigi_chase_beacon', scx + 5, scy - 3);
        addProp('gigi_amber_brazier', scx - 3, scy + 3);
        addProp('gigi_amber_brazier', scx + 3, scy + 3);

        const rStart = validOuter.reduce((a, b) => (b.cy > a.cy ? b : a), validOuter[0] || { cx: scx, cy: h - 9 });
        const rNext = validOuter.reduce((a, b) => (b.cy < a.cy ? b : a), validOuter[0] || { cx: 35, cy: 9 });
        fillRect(rStart.x0, rStart.y0, rStart.x1, rStart.y1, PLAZA);
        fillRect(rNext.x0, rNext.y0, rNext.x1, rNext.y1, DIAMOND);
        addProp('pan_exit_portal', rStart.cx, rStart.cy);
        addProp('gigi_amber_brazier', rStart.cx - 2, rStart.cy);
        addProp('pan_transit_portal', rNext.cx, rNext.cy);
        addProp('gigi_chase_beacon', rNext.cx - 2, rNext.cy);

        decorateBspRooms(validOuter, (r, i) => {
          goals.push({ x: r.cx, y: r.cy });
          if (i % 4 === 0) addProp('gigi_chase_beacon', r.cx, r.cy);
          else if (i % 4 === 1) addProp('gigi_amber_brazier', r.cx, r.cy);
          else if (i % 4 === 2) addProp('grem_gauntlet_shrine', r.cx, r.cy);
          else addProp('justice_seal_trap', r.cx, r.cy, { flat: true });
        }, new Set([validOuter.indexOf(rStart), validOuter.indexOf(rNext)]));

        spawn = { x: rStart.cx, y: Math.min(rStart.y1, rStart.cy + 1) };
        mainFocus = { x: scx, y: scy };
        altFocus = { x: rNext.cx, y: rNext.cy };
        goals.push({ x: scx, y: scy }, { x: rStart.cx, y: rStart.cy }, { x: rNext.cx, y: rNext.cy });
      } else if (arch === 'gremlin_pinball_track') {
        // Asymmetric S-Curve Chase Circuit!
        const sCurveMask = (x, y) => {
          const topBar = y >= 5 && y <= 25 && x >= 10 && x <= w - 6;
          const midBar = y >= 24 && y <= 46 && x >= 6 && x <= w - 7;
          const botBar = y >= 45 && y <= h - 6 && x >= 5 && x <= w - 11;
          const cutLeft = y >= 4 && y <= 23 && x <= 20;
          const cutRight = y >= 47 && y <= h - 5 && x >= w - 21;
          return (topBar || midBar || botBar) && !cutLeft && !cutRight;
        };
        const rooms = carveBspRegion(3, 3, w - 4, h - 4, {
          minLeafW: 7, minLeafH: 7, maxLeafW: 11, maxLeafH: 10,
          leafFilter: sCurveMask,
          liquidTile: () => LAVA,
          liquidChance: 0.16,
          glassChance: 0.50,
          doorChance: 0.80,
        });
        const validOuter = rooms.filter(r => Math.abs(r.cx - cx) > 12 || Math.abs(r.cy - cy) > 9);
        roomCount += validOuter.length + 1;

        fillOctagon(cx, cy, 12, 9, LAVA);
        fillOctagon(cx, cy, 10, 7, WALL);
        fillOctagon(cx, cy, 9, 6, DIAMOND);
        carveTunnel(cx - 17, cy, cx + 17, cy, 2, WALK);
        carveTunnel(cx, cy - 14, cx, cy + 14, 2, WALK);
        placeHorizGate(cx, cy - 7, true, WALK);
        placeHorizGate(cx, cy + 7, true, WALK);
        placeVertGate(cx - 10, cy, true, WALK);
        placeVertGate(cx + 10, cy, true, WALK);

        addProp('justice_floor_mosaic', cx, cy + 2, { flat: true });
        addProp('gigi_statue', cx, cy - 2);
        addProp('grem_gauntlet_shrine', cx - 4, cy + 1);
        addProp('grem_gauntlet_shrine', cx + 4, cy + 1);
        addProp('gigi_chase_beacon', cx - 4, cy - 3);
        addProp('gigi_chase_beacon', cx + 4, cy - 3);

        const rStart = validOuter.reduce((a, b) => (Math.hypot(b.cx - 14, b.cy - (h - 10)) < Math.hypot(a.cx - 14, a.cy - (h - 10)) ? b : a), validOuter[0] || { cx: 14, cy: h - 10 });
        const rNext = validOuter.reduce((a, b) => (Math.hypot(b.cx - (w - 14), b.cy - 10) < Math.hypot(a.cx - (w - 14), a.cy - 10) ? b : a), validOuter[0] || { cx: w - 14, cy: 10 });
        addProp('pan_exit_portal', rStart.cx, rStart.cy);
        addProp('pan_transit_portal', rNext.cx, rNext.cy);
        decorateBspRooms(validOuter, (r, i) => {
          goals.push({ x: r.cx, y: r.cy });
          if (i % 3 === 0) addProp('gigi_chase_beacon', r.cx, r.cy);
          else if (i % 3 === 1) addProp('gigi_amber_brazier', r.cx, r.cy);
          else addProp('justice_treasury_coffer', r.cx, r.cy);
        }, new Set([validOuter.indexOf(rStart), validOuter.indexOf(rNext)]));

        spawn = { x: rStart.cx, y: rStart.cy };
        mainFocus = { x: cx, y: cy };
        altFocus = { x: rNext.cx, y: rNext.cy };
        goals.push({ x: cx, y: cy }, { x: rStart.cx, y: rStart.cy }, { x: rNext.cx, y: rNext.cy });
      } else {
        // chaser_gear_clover: Sculpted 4-Tooth Industrial Cogwheel Arena!
        const gearMask = (x, y) => {
          const ang = Math.atan2((y - cy) / 31, (x - cx) / 36);
          const rad = Math.hypot((x - cx) / 36, (y - cy) / 31);
          const tooth = Math.cos(ang * 4) > 0.22 ? 0.98 : 0.72;
          return rad <= tooth;
        };
        const rooms = carveBspRegion(3, 3, w - 4, h - 4, {
          minLeafW: 7, minLeafH: 7, maxLeafW: 11, maxLeafH: 10,
          leafFilter: gearMask,
          liquidTile: () => LAVA,
          liquidChance: 0.16,
          glassChance: 0.52,
          doorChance: 0.80,
        });
        const validOuter = rooms.filter(r => Math.hypot((r.cx - cx) / 14, (r.cy - cy) / 11) > 1.0);
        roomCount += validOuter.length + 2;

        fillOctagon(cx, cy, 14, 11, FLOOR);
        fillOctagon(cx, cy, 12, 9, LAVA);
        fillOctagon(cx, cy, 10, 7, WALL);
        fillOctagon(cx, cy, 9, 6, DIAMOND);
        carveTunnel(cx - 17, cy, cx + 17, cy, 2, WALK);
        carveTunnel(cx, cy - 14, cx, cy + 14, 2, WALK);
        placeHorizGate(cx, cy - 7, true, WALK);
        placeHorizGate(cx, cy + 7, true, WALK);
        placeVertGate(cx - 10, cy, true, WALK);
        placeVertGate(cx + 10, cy, true, WALK);

        addProp('justice_floor_mosaic', cx, cy + 2, { flat: true });
        addProp('gigi_statue', cx, cy - 2);
        addProp('grem_gauntlet_shrine', cx - 4, cy + 1);
        addProp('grem_gauntlet_shrine', cx + 4, cy + 1);
        addProp('gigi_chase_beacon', cx - 4, cy - 3);
        addProp('gigi_chase_beacon', cx + 4, cy - 3);

        const rStart = validOuter.reduce((a, b) => (b.cy > a.cy ? b : a), validOuter[0] || { cx, cy: h - 10 });
        const rNext = validOuter.reduce((a, b) => (b.cy < a.cy ? b : a), validOuter[0] || { cx, cy: 10 });
        addProp('pan_exit_portal', rStart.cx, rStart.cy);
        addProp('pan_transit_portal', rNext.cx, rNext.cy);
        decorateBspRooms(validOuter, (r, i) => {
          goals.push({ x: r.cx, y: r.cy });
          if (i % 3 === 0) addProp('gigi_chase_beacon', r.cx, r.cy);
          else if (i % 3 === 1) addProp('gigi_amber_brazier', r.cx, r.cy);
          else addProp('justice_seal_trap', r.cx, r.cy, { flat: true });
        }, new Set([validOuter.indexOf(rStart), validOuter.indexOf(rNext)]));

        spawn = { x: rStart.cx, y: rStart.cy };
        mainFocus = { x: cx, y: cy };
        altFocus = { x: rNext.cx, y: rNext.cy };
        goals.push({ x: cx, y: cy }, { x: rStart.cx, y: rStart.cy }, { x: rNext.cx, y: rNext.cy });
      }
    }

    // =========================================================================
    // FLOOR 3: EN JUSTICE PAN:$ — "THE SCARLET COURT" TRI-WING & 4-MEMBER GRAND FINALE!
    //   West (x < 23) = Raora Atelier | Center = Elizabeth+Cecilia Scarlet Court | East (x > 56) = Gigi Gremlin
    // =========================================================================
    else {
      mainFocus = { x: cx, y: cy };
      altFocus = { x: cx, y: h - 7 };

      const f3Mask = arch === 'scarlet_rose_keep'
        ? (x, y) => {
          // 6-Petal Heraldic Tudor Rose Fortress!
          const ang = Math.atan2((y - cy) / 31, (x - cx) / 37);
          const rad = Math.hypot((x - cx) / 37, (y - cy) / 32);
          const southGate = Math.abs(x - cx) <= 10 && y >= cy;
          return rad <= 0.84 + 0.17 * Math.cos(ang * 6) || southGate;
        }
        : (arch === 'thorn_sword_bastion'
          ? (x, y) => {
            // Dramatic Thorn Greatsword Crossguard Bastion!
            const dx = Math.abs(x - cx);
            const bladeSpire = dx <= 15 && y >= 4 && y <= 24;
            const crossguard = y >= 22 && y <= 46 && dx <= 37;
            const hiltPommel = dx <= 17 && y >= 44 && y <= h - 4;
            return bladeSpire || crossguard || hiltPommel;
          }
          : (x, y) => {
            // Monumental Balanced Scales of Justice Silhouette (West Raora Scale-Pan + East Gigi Scale-Pan + Royal T-Beam & Pillar!)
            const dx = Math.abs(x - cx);
            const topBeam = y >= 6 && y <= 21 && dx <= 36;
            const westPan = Math.hypot((x - 13) / 11, (y - 43) / 16) <= 1.05;
            const eastPan = Math.hypot((x - (w - 14)) / 11, (y - 43) / 16) <= 1.05;
            const centerPillar = dx <= 21 && y >= 15 && y <= h - 4;
            return topBeam || westPan || eastPan || centerPillar;
          });

      const wRooms = carveBspRegion(3, 3, 21, h - 4, {
        minLeafW: 7, minLeafH: 7, maxLeafW: 11, maxLeafH: 10,
        leafFilter: f3Mask,
        liquidTile: () => MOAT,
        liquidChance: 0.18,
        glassChance: 0.60,
        doorChance: 0.82,
        pillarChance: 0.28,
      });
      const eRooms = carveBspRegion(59, 3, w - 4, h - 4, {
        minLeafW: 7, minLeafH: 7, maxLeafW: 11, maxLeafH: 10,
        leafFilter: f3Mask,
        liquidTile: () => LAVA,
        liquidChance: 0.18,
        glassChance: 0.60,
        doorChance: 0.82,
        pillarChance: 0.28,
      });
      const nRooms = carveBspRegion(21, 3, 59, cy - 15, {
        minLeafW: 7, minLeafH: 7, maxLeafW: 11, maxLeafH: 10,
        leafFilter: f3Mask,
        liquidTile: (rx) => rx < cx ? MOAT : LAVA,
        liquidChance: 0.14,
        glassChance: 0.56,
        doorChance: 0.80,
      });
      const sRooms = carveBspRegion(21, cy + 15, 59, h - 4, {
        minLeafW: 7, minLeafH: 7, maxLeafW: 11, maxLeafH: 10,
        leafFilter: f3Mask,
        liquidTile: (rx) => rx < cx ? MOAT : LAVA,
        liquidChance: 0.14,
        glassChance: 0.56,
        doorChance: 0.80,
      });
      roomCount += wRooms.length + eRooms.length + nRooms.length + sRooms.length;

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

      decorateBspRooms(wRooms, (r, i) => {
        goals.push({ x: r.cx, y: r.cy });
        if (i % 4 === 0) addProp('chattini_easel_shrine', r.cx, r.cy);
        else if (i % 4 === 1) addProp('raora_canvas_pillar', r.cx, r.cy);
        else if (i % 4 === 2) addProp('raora_rose_brazier', r.cx, r.cy);
        else addProp('justice_seal_trap', r.cx, r.cy, { flat: true });
      });
      decorateBspRooms(eRooms, (r, i) => {
        goals.push({ x: r.cx, y: r.cy });
        if (i % 4 === 0) addProp('grem_gauntlet_shrine', r.cx, r.cy);
        else if (i % 4 === 1) addProp('gigi_chase_beacon', r.cx, r.cy);
        else if (i % 4 === 2) addProp('gigi_amber_brazier', r.cx, r.cy);
        else addProp('justice_seal_trap', r.cx, r.cy, { flat: true });
      });
      decorateBspRooms([...nRooms, ...sRooms], (r, i) => {
        if (Math.abs(r.cx - cx) <= 8 && r.cy >= h - 12) return;
        goals.push({ x: r.cx, y: r.cy });
        if (i % 4 === 0) addProp('thorn_blade_monolith', r.cx, r.cy);
        else if (i % 4 === 1) addProp('elizabeth_blue_brazier', r.cx, r.cy);
        else if (i % 4 === 2) addProp('justice_treasury_coffer', r.cx, r.cy);
        else addProp('justice_seal_trap', r.cx, r.cy, { flat: true });
      });

      // OCTAGONAL Royal Promenade + Tight Split Venetian-Moat (West) & Gremlin-Lava (East) Canal!
      fillOctagon(cx, cy, 21, 16, FLOOR);
      for (let y = cy - 15; y <= cy + 15; y++) {
        for (let x = cx - 19; x <= cx + 19; x++) {
          if (!inB(x, y)) continue;
          const ax = Math.abs(x - cx) / 19, ay = Math.abs(y - cy) / 15;
          if (ax <= 1.0 && ay <= 1.0 && (ax + ay) <= 1.46) {
            set(x, y, x < cx ? MOAT : LAVA);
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

      // Multi-Layered Scarlet Court Octagonal Citadel + 4 Royal Evidence Vaults!
      fillOctagon(cx, cy, 17, 13, WALL);
      fillOctagon(cx, cy, 16, 12, FLOOR);
      fillOctagon(cx, cy, 11, 8, WALL);
      fillOctagon(cx, cy, 10, 7, arch === 'scarlet_rose_keep' ? PLAZA : DIAMOND);
      fillRect(cx - 1, cy - 6, cx + 1, cy + 6, WALK);
      fillRect(cx - 9, cy - 1, cx + 9, cy + 1, WALK);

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
        addProp('justice_treasury_coffer', vcx, vcy - 1);
        addProp('thorn_blade_monolith', vcx, vcy + 1);
        placeHorizGate(v.door[0], v.door[1], false, FLOOR);
        goals.push({ x: vcx, y: vcy });
      }

      // Stained-Glass Cathedral Observation Windows along Inner Scarlet Court & Outer Citadel
      for (const gx of [cx - 5, cx - 4, cx - 3, cx + 3, cx + 4, cx + 5]) {
        if (get(gx, cy - 8) === WALL) set(gx, cy - 8, GLASS);
        if (get(gx, cy + 8) === WALL) set(gx, cy + 8, GLASS);
        if (get(gx, cy - 13) === WALL) set(gx, cy - 13, GLASS);
        if (get(gx, cy + 13) === WALL) set(gx, cy + 13, GLASS);
      }
      for (const gy of [cy - 3, cy + 3]) {
        if (get(cx - 11, gy) === WALL) set(cx - 11, gy, GLASS);
        if (get(cx + 11, gy) === WALL) set(cx + 11, gy, GLASS);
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

      // Symmetrical 4-Member EN Justice Royal Quartet Sanctum (ZERO overlap at 2x zoom!)
      addProp('justice_floor_mosaic', cx, cy + 3, { flat: true });
      addProp('justice_rune_shrine', cx, cy + 1);
      addProp('elizabeth_statue', cx - 2, cy - 4);
      addProp('cecilia_statue', cx + 2, cy - 4);
      addProp('raora_statue', cx - 6, cy - 1);
      addProp('gigi_statue', cx + 6, cy - 1);
      addProp('chattini_easel_shrine', cx - 6, cy + 2);
      addProp('grem_gauntlet_shrine', cx + 6, cy + 2);
      addProp('rose_flame_shrine', cx - 4, cy + 4);
      addProp('thorn_blade_monolith', cx + 4, cy + 4);
      addProp('raora_rose_brazier', cx - 5, cy - 4);
      addProp('gigi_amber_brazier', cx + 5, cy - 4);
      addProp('elizabeth_blue_brazier', cx - 3, cy + 2);
      addProp('elizabeth_blue_brazier', cx + 3, cy + 2);
      goals.push({ x: cx, y: cy });

      // Clean Barrier Seam where West MOAT meets East LAVA at x = cx!
      for (let y = 3; y < h - 3; y++) {
        if (get(cx - 1, y) === MOAT && get(cx, y) === LAVA) set(cx, y, WALL);
      }

      // South Octagonal Arrival & Direct Pandemonium Escape Gatehouse (< exit_pandemonium)
      fillOctagon(cx, h - 7, 7, 4, WALL);
      fillOctagon(cx, h - 7, 6, 3, PLAZA);
      carveTunnel(cx, cy + 14, cx, h - 8, 1, WALK);
      placeHorizGate(cx, h - 11, true, WALK);
      addProp('pan_exit_portal', cx, h - 7);
      addProp('elizabeth_blue_brazier', cx - 3, h - 7);
      addProp('elizabeth_blue_brazier', cx + 3, h - 7);
      spawn = { x: cx, y: h - 6 };
      goals.push({ x: cx, y: h - 7 });
      roomCount += 1;
    }

    const ensureOpen = (pt) => { if (!isWalkable(get(pt.x, pt.y))) set(pt.x, pt.y, PLAZA); };
    ensureOpen(spawn);
    for (const g of goals) ensureOpen(g);

    // Permanent 4-connected diagonal wall leak sealer (diagLeaks=0 for 8-way DCSS movement!)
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
      seed: String(seedStr || 'justice-01'),
      floor: fl,
      archetype: arch,
      archetypeLabel: archObj.label,
      w, h, cells, props: cleanProps,
      spawn, mainFocus, altFocus, goals, doors, rooms: roomCount, valid,
    };
  }

  return {
    WALL, FLOOR, PLAZA, WALK, DIAMOND, GLASS, DOOR, MOAT, LAVA, BRIDGE,
    FLOOR_ARCHETYPES, generate, isWalkable, isLiquid, isBarrier,
  };
})();
