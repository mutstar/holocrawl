// EN Pandemonium II — EN Advent: The Cell (1-3F · FULL 80x70 · 1 Rune · Organic Curved Geode / Raven / Circular Panopticon Architecture!)
// ZERO boxy BSP grids, ZERO octagonal moat donuts, ZERO 8-way diagonal wall leaks (diagLeaks === 0)!
// Preserves ALL 54/54 pure-1x sprites + abundant see-through forged iron prison bars (BARS) across ALL 3F variations!
//   - 1F Koseki Bijou (Faceted Amethyst Geode Caverns & Starwater Lagoons):
//       bijou_geode_cavern     — Cracked-open Amethyst Geode mineral crust enclosing a shimmering Starwater lagoon & 6 crystal-shard islands
//       pebble_crescent_atoll  — Sweeping amethyst crescent atoll hugging an eastern crystal lagoon + rounded Pebble islets
//       prism_crystal_bloom    — 5 elongated quartz crystal-cluster lobes bursting radially over Starwater pools
//   - 2F Nerissa Ravencroft (Sweeping Gothic Raven Wings & Acoustic Soundwaves):
//       nerissa_raven_wings    — Dramatic swept-back curved Raven Wings with 6 feathered pinions over a Cobalt acoustic moat
//       soundwave_ripples_hall — 3 sweeping concentric Acoustic Soundwave Ripple Galleries alternating with curved Cobalt sound channels
//       tuning_fork_crescent   — Giant curved U-shaped Tuning-Fork Peninsula enclosing a central Cobalt Resonance Fjord
//   - 3F Pan:$ The Cell (FuwaMoco + Shiori + Bijou + Nerissa · 5 SD Statues + Abundant See-Through Iron BARS!):
//       advent_circular_panopticon — True Jeremy Bentham Circular Panopticon Prison with 8 radial iron-barred wedge cells & central watchtower!
//       twin_kennel_rings          — Interlocking Twin Circular Kennel Containment Rings (Fuwawa/Mococo ∞) lined with iron prison bars
//       shattered_chain_vortex     — 3 giant interlocking Shattered Chain-Link Oval Enclosures with breached iron-bar containment bulkheads
window.HoloEnAdvent = (() => {
  const WALL = 0, FLOOR = 1, PLAZA = 2, WALK = 3, DIAMOND = 4, GLASS = 5, DOOR = 6, STARWATER = 7, MOAT = 8, BRIDGE = 9, BARS = 10;

  const FLOOR_ARCHETYPES = {
    1: [
      { id: 'bijou_geode_cavern', label: '비쥬 자수정 정동(Geode) 천연 동굴 & 6결정 섬 (80×70 · Geode Cavern)' },
      { id: 'pebble_crescent_atoll', label: '페블 초승달 수정 환초 & 동쪽 자수정 석호 (80×70 · Crescent Atoll)' },
      { id: 'prism_crystal_bloom', label: '만개 자수정 결정 클러스터 & 방사형 교량 (80×70 · Crystal Bloom)' },
    ],
    2: [
      { id: 'nerissa_raven_wings', label: '네리사 거대 까마귀 쌍익 곡선 대성당 (80×70 · Swept Raven Wings)' },
      { id: 'soundwave_ripples_hall', label: '공명 음파 3중 동심원 회랑 & 코발트 음로 (80×70 · Soundwave Ripples)' },
      { id: 'tuning_fork_crescent', label: '거대 곡선 음차(Tuning Fork) 공명 만 & 협곡교 (80×70 · Tuning Fork)' },
    ],
    3: [
      { id: 'advent_circular_panopticon', label: '더 셀 원형 파놉티콘 감옥 & 8방 철창 독방 (80×70 · Circular Panopticon · 1룬)' },
      { id: 'twin_kennel_rings', label: '후와모코 쌍둥이 원형 견사(∞) 철창 요새 (80×70 · Twin Kennel Rings · 1룬)' },
      { id: 'shattered_chain_vortex', label: '끊어진 쇠사슬 3연 타원 탈옥 감옥 (80×70 · Shattered Chains · 1룬)' },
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
    const fillEllipse = (cx0, cy0, rx, ry, t, onlyIf = null) => {
      for (let y = Math.floor(cy0 - ry); y <= Math.ceil(cy0 + ry); y++) {
        for (let x = Math.floor(cx0 - rx); x <= Math.ceil(cx0 + rx); x++) {
          if (!inB(x, y)) continue;
          const nx = (x - cx0) / rx, ny = (y - cy0) / ry;
          if (nx * nx + ny * ny <= 1.0) {
            if (!onlyIf || onlyIf(get(x, y), x, y)) set(x, y, t);
          }
        }
      }
    };
    const fillOrganic = (cx0, cy0, rx, ry, t, amp = 0.13, freq = 5, phase = 0) => {
      for (let y = Math.floor(cy0 - ry * (1 + amp + 0.1)); y <= Math.ceil(cy0 + ry * (1 + amp + 0.1)); y++) {
        for (let x = Math.floor(cx0 - rx * (1 + amp + 0.1)); x <= Math.ceil(cx0 + rx * (1 + amp + 0.1)); x++) {
          if (!inB(x, y)) continue;
          const dx = (x - cx0) / rx, dy = (y - cy0) / ry;
          const ang = Math.atan2(dy, dx);
          const rad = Math.hypot(dx, dy);
          const limit = 1.0 + amp * Math.sin(ang * freq + phase) + (amp * 0.5) * Math.cos(ang * (freq - 2) - phase * 1.2);
          if (rad <= limit) set(x, y, t);
        }
      }
    };
    const carveRibbon = (pts, radius, tile, bridgeLiquid = true) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
        const steps = Math.max(Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2.5), 1);
        for (let s = 0; s <= steps; s++) {
          const px = x0 + (x1 - x0) * (s / steps);
          const py = y0 + (y1 - y0) * (s / steps);
          for (let y = Math.floor(py - radius); y <= Math.ceil(py + radius); y++) {
            for (let x = Math.floor(px - radius); x <= Math.ceil(px + radius); x++) {
              if (!inB(x, y)) continue;
              if (Math.hypot(x - px, y - py) <= radius + 0.2) {
                const cur = get(x, y);
                if (bridgeLiquid && isLiquid(cur)) set(x, y, BRIDGE);
                else if (tile !== null) set(x, y, tile);
              }
            }
          }
        }
      }
    };
    const carveRotunda = (rx0, ry0, radX, radY, floorTile = PLAZA) => {
      fillEllipse(rx0, ry0, radX + 1.4, radY + 1.4, WALL);
      fillEllipse(rx0, ry0, radX, radY, FLOOR);
      if (radX >= 5 && radY >= 5) fillEllipse(rx0, ry0, radX - 1.3, radY - 1.3, floorTile);
      else fillEllipse(rx0, ry0, radX, radY, floorTile);
      return { cx: Math.round(rx0), cy: Math.round(ry0), rx: radX, ry: radY };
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

    // Convert straight thin interior wall spans cleanly into GLASS or forged iron BARS!
    const decorateCurvedOpenings = (x0, y0, x1, y1, openTile = GLASS, stride = 3) => {
      for (let y = Math.max(3, y0); y <= Math.min(h - 4, y1); y++) {
        for (let x = Math.max(3, x0); x <= Math.min(w - 4, x1); x++) {
          if (get(x, y) !== WALL) continue;
          const nearDoor = get(x - 1, y) === DOOR || get(x + 1, y) === DOOR || get(x, y - 1) === DOOR || get(x, y + 1) === DOOR;
          if (nearDoor) continue;
          const hRun = isBarrier(get(x - 1, y)) && isBarrier(get(x + 1, y)) && !isBarrier(get(x, y - 1)) && !isBarrier(get(x, y + 1));
          const vRun = isBarrier(get(x, y - 1)) && isBarrier(get(x, y + 1)) && !isBarrier(get(x - 1, y)) && !isBarrier(get(x + 1, y));
          if ((hRun || vRun) && (stride <= 1 || ((x + y) % stride !== 0))) {
            set(x, y, openTile);
          }
        }
      }
    };

    // Place a dramatic curved wall ring of forged iron prison BARS around a circular cellblock!
    const placePrisonBarFence = (bx0, by0, bx1, by1, isHoriz) => {
      if (isHoriz) {
        for (let x = bx0; x <= bx1; x++) {
          if (get(x, by0) !== DOOR && isWalkable(get(x, by0 - 1)) && isWalkable(get(x, by0 + 1))) set(x, by0, BARS);
        }
      } else {
        for (let y = by0; y <= by1; y++) {
          if (get(bx0, y) !== DOOR && isWalkable(get(bx0 - 1, y)) && isWalkable(get(bx0 + 1, y))) set(bx0, y, BARS);
        }
      }
    };

    const cx = 40, cy = 35;
    let spawn = { x: cx, y: h - 7 };
    let mainFocus = { x: cx, y: cy };
    let altFocus = { x: 18, y: 18 };
    const goals = [];
    let roomCount = 0;

    // =========================================================================
    // FLOOR 1: KOSEKI BIJOU — AMETHYST GEODE CAVERNS, CRESCENT ATOLL & CRYSTAL BLOOM
    // =========================================================================
    if (fl === 1) {
      // -----------------------------------------------------------------------
      // 1F ARCHETYPE 1: bijou_geode_cavern — CRACKED AMETHYST GEODE & 6 CRYSTAL ISLANDS!
      // -----------------------------------------------------------------------
      if (arch === 'bijou_geode_cavern') {
        const phase = rng() * Math.PI * 2;
        // Organic Geode Mineral Crust enclosing a Glowing Starwater Crystal Lagoon!
        fillOrganic(cx, cy, 35, 30, FLOOR, 0.11, 6, phase);
        fillOrganic(cx, cy, 31, 26, STARWATER, 0.11, 6, phase);

        // 6 Jagged-Curved Crystal-Shard Islands jutting inward around the Geode Rim!
        const shards = [];
        for (let i = 0; i < 6; i++) {
          const ang = -Math.PI / 2 + (i * Math.PI) / 3 + (rng() - 0.5) * 0.08;
          const sx = Math.round(cx + Math.cos(ang) * 23.5);
          const sy = Math.round(cy + Math.sin(ang) * 20.0);
          fillOrganic(sx, sy, 8.2, 6.8, PLAZA, 0.16, 4, phase + i);
          fillEllipse(sx, sy, 4.8, 4.0, DIAMOND);
          shards.push({ cx: sx, cy: sy, ang, i });
          goals.push({ x: sx, y: sy });
        }
        // Outer Geode Rim Walkways & Radial Crystal Bridges into Center!
        for (let i = 0; i < 6; i++) {
          const a = shards[i], b = shards[(i + 1) % 6];
          const midAng = (a.ang + (i === 5 ? a.ang + Math.PI / 3 : b.ang)) / 2;
          const mx = cx + Math.cos(midAng) * 28.5;
          const my = cy + Math.sin(midAng) * 24.0;
          carveRibbon([[a.cx, a.cy], [mx, my], [b.cx, b.cy]], 1.6, null, true);
          carveRibbon([[a.cx, a.cy], [cx, cy]], 1.5, WALK, true);
        }

        // Bijou's Central Circular Crystal Geode Heart Rotunda!
        fillEllipse(cx, cy, 11.4, 9.6, WALL);
        fillEllipse(cx, cy, 10.0, 8.2, DIAMOND);
        fillRect(cx - 1, cy - 8, cx + 1, cy + 8, WALK);
        fillRect(cx - 9, cy - 1, cx + 9, cy + 1, WALK);
        placeHorizGate(cx, cy - 9, true, WALK);
        placeHorizGate(cx, cy + 9, true, WALK);
        placeVertGate(cx - 10, cy, true, WALK);
        placeVertGate(cx + 10, cy, true, WALK);
        decorateCurvedOpenings(cx - 12, cy - 10, cx + 12, cy + 10, GLASS, 2);

        addProp('advent_floor_mosaic', cx, cy + 3, { flat: true });
        addProp('bijou_statue', cx, cy - 2);
        addProp('pebble_crystal_shrine', cx - 5, cy + 1);
        addProp('pebble_crystal_shrine', cx + 5, cy + 1);
        addProp('bijou_crystal_blade', cx - 5, cy - 3);
        addProp('bijou_crystal_blade', cx + 5, cy - 3);
        addProp('bijou_gem_brazier', cx - 3, cy + 4);
        addProp('bijou_gem_brazier', cx + 3, cy + 4);

        addProp('pan_exit_portal', shards[3].cx, shards[3].cy);
        addProp('bijou_gem_brazier', shards[3].cx - 3, shards[3].cy);
        addProp('pan_transit_portal', shards[0].cx, shards[0].cy);
        addProp('bijou_crystal_blade', shards[0].cx - 3, shards[0].cy);
        shards.forEach((sh) => {
          if (sh.i === 0 || sh.i === 3) return;
          addProp(sh.i % 2 === 1 ? 'pebble_crystal_shrine' : 'advent_treasury_coffer', sh.cx, sh.cy);
          addProp('bijou_gem_brazier', sh.cx + 2, sh.cy + 1);
        });

        roomCount = 10;
        spawn = { x: shards[3].cx, y: shards[3].cy + 2 };
        mainFocus = { x: cx, y: cy };
        altFocus = { x: shards[0].cx, y: shards[0].cy };
        goals.push({ x: cx, y: cy });
      }

      // -----------------------------------------------------------------------
      // 1F ARCHETYPE 2: pebble_crescent_atoll — SWEEPING AMETHYST CRESCENT & PEBBLE ISLETS!
      // -----------------------------------------------------------------------
      else if (arch === 'pebble_crescent_atoll') {
        // Vast Shimmering Eastern Crystal Lagoon framed by a Sweeping West Amethyst Crescent Atoll!
        fillOrganic(cx + 4, cy, 33, 28, STARWATER, 0.08, 4, 0.3);

        for (let y = 5; y <= h - 6; y++) {
          for (let x = 5; x <= w - 6; x++) {
            const outerIn = Math.hypot((x - 38) / 34, (y - cy) / 29) <= 1.0;
            const innerCut = Math.hypot((x - 53) / 25, (y - cy) / 21) <= 1.0;
            if (outerIn && !innerCut) set(x, y, FLOOR);
            const outerP = Math.hypot((x - 38) / 31.5, (y - cy) / 26.5) <= 1.0;
            const innerP = Math.hypot((x - 53) / 27, (y - cy) / 23) <= 1.0;
            if (outerP && !innerP) set(x, y, PLAZA);
          }
        }
        // 4 Rounded Pebble Islets stepping gracefully across the Eastern Crystal Lagoon!
        const islets = [[44, 17], [58, 26], [58, 44], [44, 53]];
        islets.forEach(([ix, iy], i) => {
          fillOrganic(ix, iy, 6.2, 5.2, DIAMOND, 0.12, 4, i);
          goals.push({ x: ix, y: iy });
          addProp(i % 2 === 0 ? 'pebble_crystal_shrine' : 'advent_treasury_coffer', ix, iy);
          addProp('bijou_gem_brazier', ix - 2, iy);
        });
        // Curved Stepping Bridges connecting Crescent Tips -> Pebble Islets -> Bijou Lagoon Sanctum!
        carveRibbon([[30, 12], [44, 17], [58, 26], [58, 44], [44, 53], [30, h - 13]], 1.6, WALK, true);
        carveRibbon([[14, cy], [26, cy], [44, cy], [58, 26]], 1.6, WALK, true);
        carveRibbon([[44, cy], [58, 44]], 1.5, WALK, true);
        carveRibbon([[44, 17], [44, cy], [44, 53]], 1.5, WALK, true);

        // Bijou's Circular Lagoon Gem Sanctum anchored at (44, cy)!
        const bcx = 44;
        fillEllipse(bcx, cy, 10.6, 9.0, WALL);
        fillEllipse(bcx, cy, 9.2, 7.6, DIAMOND);
        fillRect(bcx - 1, cy - 8, bcx + 1, cy + 8, WALK);
        fillRect(bcx - 9, cy - 1, bcx + 9, cy + 1, WALK);
        placeHorizGate(bcx, cy - 8, true, WALK);
        placeHorizGate(bcx, cy + 8, true, WALK);
        placeVertGate(bcx - 10, cy, true, WALK);
        placeVertGate(bcx + 10, cy, true, WALK);
        decorateCurvedOpenings(bcx - 11, cy - 9, bcx + 11, cy + 9, GLASS, 2);

        addProp('advent_floor_mosaic', bcx, cy + 3, { flat: true });
        addProp('bijou_statue', bcx, cy - 2);
        addProp('pebble_crystal_shrine', bcx - 5, cy + 1);
        addProp('pebble_crystal_shrine', bcx + 5, cy + 1);
        addProp('bijou_crystal_blade', bcx - 4, cy - 3);
        addProp('bijou_crystal_blade', bcx + 4, cy - 3);
        addProp('bijou_gem_brazier', bcx - 3, cy + 4);
        addProp('bijou_gem_brazier', bcx + 3, cy + 4);

        addProp('pan_exit_portal', 14, cy + 12);
        addProp('bijou_gem_brazier', 14, cy + 9);
        addProp('pan_transit_portal', 14, cy - 12);
        addProp('bijou_crystal_blade', 14, cy - 9);
        addProp('pebble_crystal_shrine', 14, cy);

        roomCount = 10;
        spawn = { x: 15, y: cy + 13 };
        mainFocus = { x: bcx, y: cy };
        altFocus = { x: 14, y: cy - 12 };
        goals.push({ x: bcx, y: cy }, { x: 14, y: cy + 12 }, { x: 14, y: cy - 12 }, { x: 14, y: cy });
      }

      // -----------------------------------------------------------------------
      // 1F ARCHETYPE 3: prism_crystal_bloom — 5 RADIAL QUARTZ CRYSTAL CLUSTER LOBES!
      // -----------------------------------------------------------------------
      else {
        fillOrganic(cx, cy, 34, 28, STARWATER, 0.12, 5, 0.2);

        // 5 Elongated Pointed-Oval Crystal Cluster Lobes bursting outward like a real Quartz Cluster!
        const lobeTips = [];
        for (let i = 0; i < 5; i++) {
          const ang = -Math.PI / 2 + (i * Math.PI * 2) / 5;
          const tx = Math.round(cx + Math.cos(ang) * 26);
          const ty = Math.round(cy + Math.sin(ang) * 22);
          const mx = cx + Math.cos(ang) * 15, my = cy + Math.sin(ang) * 13;
          carveRibbon([[cx, cy], [mx, my], [tx, ty]], 5.4, FLOOR, false);
          carveRibbon([[cx, cy], [mx, my], [tx, ty]], 3.8, PLAZA, false);
          fillEllipse(tx, ty, 6.2, 5.4, DIAMOND);
          carveRibbon([[cx, cy], [tx, ty]], 1.3, WALK, true);
          lobeTips.push({ cx: tx, cy: ty, ang, i });
          goals.push({ x: tx, y: ty });
        }
        // Curved Starwater Bridges linking adjacent Crystal Cluster Tips
        for (let i = 0; i < 5; i++) {
          const a = lobeTips[i], b = lobeTips[(i + 1) % 5];
          carveRibbon([[a.cx, a.cy], [b.cx, b.cy]], 1.4, null, true);
        }

        // Central Circular Quartz Core
        fillEllipse(cx, cy, 11.0, 9.4, WALL);
        fillEllipse(cx, cy, 9.6, 8.0, DIAMOND);
        fillRect(cx - 1, cy - 8, cx + 1, cy + 8, WALK);
        fillRect(cx - 9, cy - 1, cx + 9, cy + 1, WALK);
        placeHorizGate(cx, cy - 8, true, WALK);
        placeHorizGate(cx, cy + 8, true, WALK);
        placeVertGate(cx - 10, cy, true, WALK);
        placeVertGate(cx + 10, cy, true, WALK);
        decorateCurvedOpenings(cx - 11, cy - 9, cx + 11, cy + 9, GLASS, 2);

        addProp('advent_floor_mosaic', cx, cy + 3, { flat: true });
        addProp('bijou_statue', cx, cy - 2);
        addProp('pebble_crystal_shrine', cx - 5, cy + 1);
        addProp('pebble_crystal_shrine', cx + 5, cy + 1);
        addProp('bijou_crystal_blade', cx - 5, cy - 3);
        addProp('bijou_crystal_blade', cx + 5, cy - 3);
        addProp('bijou_gem_brazier', cx - 3, cy + 4);
        addProp('bijou_gem_brazier', cx + 3, cy + 4);

        addProp('pan_exit_portal', lobeTips[2].cx, lobeTips[2].cy);
        addProp('pan_transit_portal', lobeTips[0].cx, lobeTips[0].cy);
        lobeTips.forEach((lt) => {
          if (lt.i === 0 || lt.i === 2) return;
          addProp(lt.i % 2 === 1 ? 'pebble_crystal_shrine' : 'advent_treasury_coffer', lt.cx, lt.cy);
          addProp('bijou_gem_brazier', lt.cx - 2, lt.cy);
        });

        roomCount = 9;
        spawn = { x: lobeTips[2].cx, y: lobeTips[2].cy + 2 };
        mainFocus = { x: cx, y: cy };
        altFocus = { x: lobeTips[0].cx, y: lobeTips[0].cy };
        goals.push({ x: cx, y: cy });
      }
    }

    // =========================================================================
    // FLOOR 2: NERISSA RAVENCROFT — SWEPT RAVEN WINGS, SOUNDWAVE RIPPLES & TUNING FORK
    // =========================================================================
    else if (fl === 2) {
      // -----------------------------------------------------------------------
      // 2F ARCHETYPE 1: nerissa_raven_wings — DRAMATIC SWEPT RAVEN WINGS OVER COBALT MOAT!
      // -----------------------------------------------------------------------
      if (arch === 'nerissa_raven_wings') {
        fillOrganic(cx, cy, 35, 28, MOAT, 0.10, 4, 0.2);

        // Swept Gothic Raven Wing Pinions fanning dramatically outward & upward!
        const wFeathers = [
          [[cx, cy - 4], [28, 22], [16, 13], [8, 10]],
          [[cx, cy],     [26, 30], [14, 27], [7, 26]],
          [[cx, cy + 4], [28, 41], [18, 46], [11, 51]],
        ];
        const eFeathers = [
          [[cx, cy - 4], [52, 22], [64, 13], [72, 10]],
          [[cx, cy],     [54, 30], [66, 27], [73, 26]],
          [[cx, cy + 4], [52, 41], [62, 46], [69, 51]],
        ];
        for (const f of [...wFeathers, ...eFeathers]) {
          carveRibbon(f, 3.8, FLOOR, false);
          carveRibbon(f, 2.7, PLAZA, false);
          carveRibbon(f, 0.9, WALK, false);
        }
        // Feathered Tip Belfry Alcoves + Curved Wing-Arch Bridges
        const tipPts = [[10, 12], [9, 27], [13, 50], [70, 12], [71, 27], [67, 50]];
        tipPts.forEach(([tx, ty], i) => {
          fillEllipse(tx, ty, 5.0, 4.4, DIAMOND);
          goals.push({ x: tx, y: ty });
          addProp(i % 2 === 0 ? 'jailbird_organ_shrine' : 'nerissa_tuning_pillar', tx, ty);
          addProp('nerissa_sound_brazier', tx - 2, ty + 1);
        });
        carveRibbon([[18, 16], [15, 28], [19, 45]], 1.4, null, true);
        carveRibbon([[62, 16], [65, 28], [61, 45]], 1.4, null, true);

        // Northern Raven Crest Dome & Southern Tail Belfry!
        const nCrest = carveRotunda(cx, 10, 8.2, 4.8, DIAMOND);
        const sTail = carveRotunda(cx, h - 10, 8.2, 4.8, PLAZA);
        carveRibbon([[cx, nCrest.cy], [cx, cy], [cx, sTail.cy]], 1.8, WALK, true);

        // Central Circular Pipe-Organ Belfry Rotunda!
        fillEllipse(cx, cy, 11.4, 9.6, WALL);
        fillEllipse(cx, cy, 10.0, 8.2, DIAMOND);
        fillRect(cx - 1, cy - 8, cx + 1, cy + 8, WALK);
        fillRect(cx - 9, cy - 1, cx + 9, cy + 1, WALK);
        placeHorizGate(cx, cy - 9, true, WALK);
        placeHorizGate(cx, cy + 9, true, WALK);
        placeVertGate(cx - 10, cy, true, WALK);
        placeVertGate(cx + 10, cy, true, WALK);
        decorateCurvedOpenings(cx - 12, cy - 10, cx + 12, cy + 10, GLASS, 2);

        addProp('advent_floor_mosaic', cx, cy + 3, { flat: true });
        addProp('nerissa_statue', cx, cy - 2);
        addProp('jailbird_organ_shrine', cx - 5, cy + 1);
        addProp('jailbird_organ_shrine', cx + 5, cy + 1);
        addProp('nerissa_tuning_pillar', cx - 5, cy - 3);
        addProp('nerissa_tuning_pillar', cx + 5, cy - 3);
        addProp('nerissa_sound_brazier', cx - 3, cy + 4);
        addProp('nerissa_sound_brazier', cx + 3, cy + 4);

        addProp('pan_exit_portal', sTail.cx, sTail.cy);
        addProp('nerissa_sound_brazier', sTail.cx - 4, sTail.cy);
        addProp('pan_transit_portal', nCrest.cx, nCrest.cy);
        addProp('nerissa_tuning_pillar', nCrest.cx - 4, nCrest.cy);

        roomCount = 11;
        spawn = { x: sTail.cx, y: sTail.cy + 2 };
        mainFocus = { x: cx, y: cy };
        altFocus = { x: nCrest.cx, y: nCrest.cy };
        goals.push({ x: cx, y: cy }, { x: sTail.cx, y: sTail.cy }, { x: nCrest.cx, y: nCrest.cy });
      }

      // -----------------------------------------------------------------------
      // 2F ARCHETYPE 2: soundwave_ripples_hall — 3 CONCENTRIC ACOUSTIC SOUNDWAVE RINGS!
      // -----------------------------------------------------------------------
      else if (arch === 'soundwave_ripples_hall') {
        // Giant Concentric Soundwave Ripple Gallery Rings alternating with Curved Cobalt Sound-Channels!
        fillEllipse(cx, cy, 35, 30, PLAZA);
        fillEllipse(cx, cy, 29, 24.5, MOAT);
        fillEllipse(cx, cy, 24.5, 20.5, FLOOR);
        fillEllipse(cx, cy, 23, 19, PLAZA);
        fillEllipse(cx, cy, 17, 14, MOAT);

        // 4 Cardinal Organ Balcony Rotundas anchored along the Outer Soundwave Ring!
        const balcs = [
          carveRotunda(cx, 8, 7.2, 4.4, DIAMOND),
          carveRotunda(cx, h - 9, 7.2, 4.4, PLAZA),
          carveRotunda(9, cy, 5.2, 6.8, DIAMOND),
          carveRotunda(w - 10, cy, 5.2, 6.8, DIAMOND),
        ];
        // 4 Cardinal Acoustic Staff Bridges + 4 Diagonal Harmonic Bridges linking all 3 Soundwave Rings!
        carveRibbon([[cx, 8], [cx, h - 9]], 1.8, WALK, true);
        carveRibbon([[9, cy], [w - 10, cy]], 1.8, WALK, true);
        for (const a of [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75]) {
          carveRibbon([[cx + Math.cos(a) * 14, cy + Math.sin(a) * 12], [cx + Math.cos(a) * 32, cy + Math.sin(a) * 27]], 1.4, null, true);
          const bx = Math.round(cx + Math.cos(a) * 20), by = Math.round(cy + Math.sin(a) * 17);
          addProp('nerissa_tuning_pillar', bx, by);
          goals.push({ x: bx, y: by });
        }

        // Central Circular Harmonic Resonator Dome!
        fillEllipse(cx, cy, 11.4, 9.6, WALL);
        fillEllipse(cx, cy, 10.0, 8.2, DIAMOND);
        fillRect(cx - 1, cy - 8, cx + 1, cy + 8, WALK);
        fillRect(cx - 9, cy - 1, cx + 9, cy + 1, WALK);
        placeHorizGate(cx, cy - 9, true, WALK);
        placeHorizGate(cx, cy + 9, true, WALK);
        placeVertGate(cx - 10, cy, true, WALK);
        placeVertGate(cx + 10, cy, true, WALK);
        decorateCurvedOpenings(cx - 12, cy - 10, cx + 12, cy + 10, GLASS, 2);

        addProp('advent_floor_mosaic', cx, cy + 3, { flat: true });
        addProp('nerissa_statue', cx, cy - 2);
        addProp('jailbird_organ_shrine', cx - 5, cy + 1);
        addProp('jailbird_organ_shrine', cx + 5, cy + 1);
        addProp('nerissa_tuning_pillar', cx - 5, cy - 3);
        addProp('nerissa_tuning_pillar', cx + 5, cy - 3);
        addProp('nerissa_sound_brazier', cx - 3, cy + 4);
        addProp('nerissa_sound_brazier', cx + 3, cy + 4);

        addProp('pan_transit_portal', balcs[0].cx, balcs[0].cy);
        addProp('pan_exit_portal', balcs[1].cx, balcs[1].cy);
        addProp('jailbird_organ_shrine', balcs[2].cx, balcs[2].cy);
        addProp('advent_treasury_coffer', balcs[3].cx, balcs[3].cy);
        for (const b of balcs) goals.push({ x: b.cx, y: b.cy });

        roomCount = 10;
        spawn = { x: balcs[1].cx, y: balcs[1].cy + 2 };
        mainFocus = { x: cx, y: cy };
        altFocus = { x: balcs[0].cx, y: balcs[0].cy };
        goals.push({ x: cx, y: cy });
      }

      // -----------------------------------------------------------------------
      // 2F ARCHETYPE 3: tuning_fork_crescent — CURVED U-TUNING FORK & COBALT FJORD!
      // -----------------------------------------------------------------------
      else {
        // Giant Curved U-Shaped Tuning-Fork Peninsula enclosing a Central Cobalt Resonance Fjord!
        fillEllipse(cx, 30, 15, 22, MOAT);
        // Sweeping West Prong & East Prong curving gracefully into a Rounded Southern Base!
        const westProng = [[14, 10], [12, 24], [14, 38], [24, 49], [cx, 52]];
        const eastProng = [[66, 10], [68, 24], [66, 38], [56, 49], [cx, 52]];
        carveRibbon(westProng, 7.2, FLOOR, false);
        carveRibbon(eastProng, 7.2, FLOOR, false);
        carveRibbon(westProng, 5.5, PLAZA, false);
        carveRibbon(eastProng, 5.5, PLAZA, false);
        carveRibbon(westProng, 1.4, WALK, false);
        carveRibbon(eastProng, 1.4, WALK, false);

        // 3 Sweeping Harmonic Bridges resonating across the Central Cobalt Fjord!
        for (const by of [14, 26, 38]) {
          carveRibbon([[14, by], [cx, by + (by === 26 ? -2 : 0)], [66, by]], 1.6, WALK, true);
        }
        // Central Fjord Island Resonator in middle of the Tuning Fork!
        fillEllipse(cx, 25, 7.4, 6.2, DIAMOND);
        addProp('jailbird_organ_shrine', cx, 25);
        addProp('nerissa_sound_brazier', cx - 3, 25);
        addProp('nerissa_sound_brazier', cx + 3, 25);
        goals.push({ x: cx, y: 25 });

        // North Prong Tip Rotundas
        const wTip = carveRotunda(15, 11, 6.4, 5.2, DIAMOND);
        const eTip = carveRotunda(65, 11, 6.4, 5.2, DIAMOND);
        addProp('pan_transit_portal', wTip.cx, wTip.cy);
        addProp('advent_treasury_coffer', eTip.cx, eTip.cy);
        goals.push({ x: wTip.cx, y: wTip.cy }, { x: eTip.cx, y: eTip.cy });

        // Southern Resonance Stem Rotunda (Nerissa's Cathedral Sanctuary!)
        const scy = 51;
        fillEllipse(cx, scy, 12.2, 9.6, WALL);
        fillEllipse(cx, scy, 10.8, 8.2, DIAMOND);
        fillRect(cx - 1, scy - 8, cx + 1, scy + 10, WALK);
        fillRect(cx - 10, scy - 1, cx + 10, scy + 1, WALK);
        placeHorizGate(cx, scy - 9, true, WALK);
        placeVertGate(cx - 11, scy, true, WALK);
        placeVertGate(cx + 11, scy, true, WALK);
        decorateCurvedOpenings(cx - 13, scy - 10, cx + 13, scy + 10, GLASS, 2);

        // Southern Stem Handle Arrival Pod
        const sHandle = carveRotunda(cx, h - 6, 7.0, 3.8, PLAZA);
        carveRibbon([[cx, scy + 6], [cx, sHandle.cy]], 1.6, WALK, true);
        addProp('pan_exit_portal', sHandle.cx, sHandle.cy);

        addProp('advent_floor_mosaic', cx, scy + 3, { flat: true });
        addProp('nerissa_statue', cx, scy - 2);
        addProp('jailbird_organ_shrine', cx - 5, scy + 1);
        addProp('jailbird_organ_shrine', cx + 5, scy + 1);
        addProp('nerissa_tuning_pillar', cx - 5, scy - 3);
        addProp('nerissa_tuning_pillar', cx + 5, scy - 3);
        addProp('nerissa_sound_brazier', cx - 3, scy + 4);
        addProp('nerissa_sound_brazier', cx + 3, scy + 4);

        roomCount = 9;
        spawn = { x: sHandle.cx, y: sHandle.cy + 1 };
        mainFocus = { x: cx, y: scy };
        altFocus = { x: wTip.cx, y: wTip.cy };
        goals.push({ x: cx, y: scy }, { x: sHandle.cx, y: sHandle.cy });
      }
    }

    // =========================================================================
    // FLOOR 3: EN ADVENT PAN:$ "THE CELL" — 3 CURVED HIGH-SECURITY PRISON CITADELS
    //   WITH ABUNDANT SEE-THROUGH FORGED IRON PRISON BARS (BARS) & ALL 5 SD STATUES!
    // =========================================================================
    else {
      // Shared helper to place the 5-Member Advent Escape Quartet + Shiori cleanly inside a circular sanctum!
      const placeAdvent5Cast = (scx, scy) => {
        addProp('advent_floor_mosaic', scx, scy + 3, { flat: true });
        addProp('advent_rune_shrine', scx, scy + 1);
        addProp('shiori_statue', scx, scy - 4);
        addProp('fuwawa_statue', scx - 4, scy - 3);
        addProp('mococo_statue', scx + 4, scy - 3);
        addProp('bijou_statue', scx - 6, scy + 1);
        addProp('nerissa_statue', scx + 6, scy + 1);
        addProp('pero_ruffian_shrine', scx - 5, scy + 4);
        addProp('fuwamoco_cell_shackle', scx + 5, scy + 4);
        addProp('fuwamoco_twin_brazier', scx - 3, scy + 3);
        addProp('fuwamoco_twin_brazier', scx + 3, scy + 3);
      };

      // -----------------------------------------------------------------------
      // 3F ARCHETYPE 1: advent_circular_panopticon — REAL CIRCULAR PANOPTICON W/ 8 IRON-BARRED CELLS!
      // -----------------------------------------------------------------------
      if (arch === 'advent_circular_panopticon') {
        // Giant Circular Panopticon Prison Drum (Outer Cell Ring -> Circular Yard & Moat -> Central Watchtower!)
        fillEllipse(cx, cy, 35, 30, WALL);
        fillEllipse(cx, cy, 33, 28, PLAZA);
        // Inner Iron-Barred Cell Partition Ring separating Outer 8 Curved Cells from the Circular Yard!
        fillEllipse(cx, cy, 24.5, 20.5, WALL);
        fillEllipse(cx, cy, 23.0, 19.0, FLOOR);
        // Circular Containment Moat encircling the Central Panopticon Watchtower!
        fillEllipse(cx, cy, 19.2, 15.8, MOAT);
        for (let y = 14; y <= h - 15; y++) {
          for (let x = 14; x < cx; x++) {
            if (get(x, y) === MOAT) set(x, y, STARWATER);
          }
        }
        // Clean stone divider where STARWATER meets MOAT
        for (let y = 14; y <= h - 15; y++) {
          if (get(cx - 1, y) === STARWATER && get(cx, y) === MOAT) set(cx, y, WALL);
        }

        // Partition the Outer Circular Cellblock Ring into 8 Radial Wedge Cells (using straight radial walls + BARS!)
        const cellAngles = [];
        for (let i = 0; i < 8; i++) {
          const wallAng = (i * Math.PI) / 4 + Math.PI / 8;
          const x1 = cx + Math.cos(wallAng) * 23.8, y1 = cy + Math.sin(wallAng) * 19.8;
          const x2 = cx + Math.cos(wallAng) * 33.5, y2 = cy + Math.sin(wallAng) * 28.5;
          carveRibbon([[x1, y1], [x2, y2]], 0.7, WALL, false);
          const midAng = (i * Math.PI) / 4;
          const mx = Math.round(cx + Math.cos(midAng) * 28.5);
          const my = Math.round(cy + Math.sin(midAng) * 24.0);
          cellAngles.push({ cx: mx, cy: my, ang: midAng, i });
          goals.push({ x: mx, y: my });
        }

        // 4 Cardinal Bridges + 4 Diagonal Cellblock Entrances punching into the Panopticon Courtyard!
        for (const ca of cellAngles) {
          const isCard = ca.i % 2 === 0;
          const targetX = cx + Math.cos(ca.ang) * (isCard ? 0 : 20);
          const targetY = cy + Math.sin(ca.ang) * (isCard ? 0 : 17);
          carveRibbon([[ca.cx, ca.cy], [targetX, targetY]], isCard ? 1.8 : 1.3, WALK, true);
        }

        // Convert ALL thin curved cell-front & inner-yard wall runs into SEE-THROUGH IRON PRISON BARS!
        decorateCurvedOpenings(6, 6, w - 7, h - 7, BARS, 1);

        // Central Circular Maximum-Security Panopticon Watchtower Sanctum (BARS perimeter + 4 Iron Gates!)
        fillEllipse(cx, cy, 13.4, 11.2, WALL);
        fillEllipse(cx, cy, 12.0, 9.8, DIAMOND);
        fillRect(cx - 1, cy - 9, cx + 1, cy + 9, WALK);
        fillRect(cx - 11, cy - 1, cx + 11, cy + 1, WALK);
        placeHorizGate(cx, cy - 10, true, WALK, BARS);
        placeHorizGate(cx, cy + 10, true, WALK, BARS);
        placeVertGate(cx - 12, cy, true, WALK, BARS);
        placeVertGate(cx + 12, cy, true, WALK, BARS);
        decorateCurvedOpenings(cx - 14, cy - 12, cx + 14, cy + 12, BARS, 1);

        // Straight inner iron-bar security bulkheads flanking the 5-Member Escape Sanctum!
        placePrisonBarFence(cx - 9, cy - 5, cx - 6, cy - 5, true);
        placePrisonBarFence(cx + 6, cy - 5, cx + 9, cy - 5, true);
        placePrisonBarFence(cx - 9, cy + 5, cx - 6, cy + 5, true);
        placePrisonBarFence(cx + 6, cy + 5, cx + 9, cy + 5, true);

        placeAdvent5Cast(cx, cy);

        // Populate the 8 Circular Panopticon Wedge Cells (South = Escape Portal!)
        cellAngles.forEach((ca) => {
          if (ca.i === 2) {
            // South Cell (ang = PI/2) = Arrival & Escape Portal
            addProp('pan_exit_portal', ca.cx, ca.cy);
            addProp('fuwamoco_twin_brazier', ca.cx - 3, ca.cy);
            addProp('fuwamoco_twin_brazier', ca.cx + 3, ca.cy);
          } else if (ca.i === 6) {
            // North Cell = Warden Armory
            addProp('advent_treasury_coffer', ca.cx, ca.cy);
            addProp('fuwamoco_cell_shackle', ca.cx - 3, ca.cy);
            addProp('fuwamoco_cell_shackle', ca.cx + 3, ca.cy);
          } else if (ca.cx < cx - 8) {
            addProp(ca.i % 2 === 0 ? 'pebble_crystal_shrine' : 'bijou_crystal_blade', ca.cx, ca.cy);
            addProp('bijou_gem_brazier', ca.cx, ca.cy + 2);
          } else {
            addProp(ca.i % 2 === 0 ? 'jailbird_organ_shrine' : 'nerissa_tuning_pillar', ca.cx, ca.cy);
            addProp('nerissa_sound_brazier', ca.cx, ca.cy + 2);
          }
        });

        const sCell = cellAngles[2];
        roomCount = 13;
        spawn = { x: sCell.cx, y: sCell.cy + 2 };
        mainFocus = { x: cx, y: cy };
        altFocus = { x: sCell.cx, y: sCell.cy };
        goals.push({ x: cx, y: cy });
      }

      // -----------------------------------------------------------------------
      // 3F ARCHETYPE 2: twin_kennel_rings — TWIN INTERLOCKING CIRCULAR KENNEL RINGS (∞) W/ BARS!
      // -----------------------------------------------------------------------
      else if (arch === 'twin_kennel_rings') {
        const wCx = 21, eCx = 59;
        // Two Giant Interlocking Circular Containment Rings (West Bijou/Fuwawa Ring + East Nerissa/Mococo Ring!)
        fillEllipse(wCx, cy, 18.5, 25.5, WALL);
        fillEllipse(eCx, cy, 18.5, 25.5, WALL);
        fillEllipse(wCx, cy, 16.8, 23.5, PLAZA);
        fillEllipse(eCx, cy, 16.8, 23.5, PLAZA);

        // Twin Circular Security Moats inside Both Kennel Rings (West Starwater, East Cobalt Moat — ZERO clash!)
        fillEllipse(wCx - 1, cy, 9.8, 13.8, STARWATER);
        fillEllipse(eCx + 1, cy, 9.8, 13.8, MOAT);

        // Circular Iron-Barred Detention Islands inside both Kennel Rings!
        for (const [icx, isWest] of [[wCx - 1, true], [eCx + 1, false]]) {
          carveRibbon([[icx, cy - 15], [icx, cy + 15]], 1.5, WALK, true);
          carveRibbon([[icx - 11, cy], [icx + 11, cy]], 1.5, WALK, true);
          fillEllipse(icx, cy, 6.2, 5.4, WALL);
          fillEllipse(icx, cy, 4.8, 4.2, DIAMOND);
          placeHorizGate(icx, cy - 5, true, WALK, BARS);
          placeHorizGate(icx, cy + 5, true, WALK, BARS);
          placeVertGate(icx - 6, cy, true, WALK, BARS);
          placeVertGate(icx + 6, cy, true, WALK, BARS);
          decorateCurvedOpenings(icx - 7, cy - 6, icx + 7, cy + 6, BARS, 1);
          addProp(isWest ? 'pebble_crystal_shrine' : 'jailbird_organ_shrine', icx, cy - 1);
          addProp('advent_treasury_coffer', icx, cy + 2);
          goals.push({ x: icx, y: cy });
        }

        // North & South Iron-Barred Guardhouse Rotundas linking Both Kennel Rings!
        const nGuard = carveRotunda(cx, 10, 8.8, 5.0, DIAMOND);
        const sGuard = carveRotunda(cx, h - 10, 8.8, 5.0, PLAZA);
        carveRibbon([[nGuard.cx - 6, nGuard.cy], [wCx, 14]], 1.8, WALK, true);
        carveRibbon([[nGuard.cx + 6, nGuard.cy], [eCx, 14]], 1.8, WALK, true);
        carveRibbon([[sGuard.cx - 6, sGuard.cy], [wCx, h - 15]], 1.8, WALK, true);
        carveRibbon([[sGuard.cx + 6, sGuard.cy], [eCx, h - 15]], 1.8, WALK, true);
        carveRibbon([[cx, nGuard.cy], [cx, sGuard.cy]], 1.8, WALK, true);

        // Central Oval 5-Member Escape Hub fusing Both Kennel Rings — Ringed with Forged Iron BARS!
        fillEllipse(cx, cy, 13.2, 11.4, WALL);
        fillEllipse(cx, cy, 11.8, 10.0, DIAMOND);
        fillRect(cx - 1, cy - 9, cx + 1, cy + 9, WALK);
        fillRect(cx - 11, cy - 1, cx + 11, cy + 1, WALK);
        placeHorizGate(cx, cy - 11, true, WALK, BARS);
        placeHorizGate(cx, cy + 11, true, WALK, BARS);
        placeVertGate(cx - 12, cy, true, WALK, BARS);
        placeVertGate(cx + 12, cy, true, WALK, BARS);
        decorateCurvedOpenings(cx - 14, cy - 12, cx + 14, cy + 12, BARS, 1);

        // Horizontal & vertical forged iron cage-bar galleries inside the Kennel Rings!
        placePrisonBarFence(cx - 8, cy - 6, cx - 4, cy - 6, true);
        placePrisonBarFence(cx + 4, cy - 6, cx + 8, cy - 6, true);
        placePrisonBarFence(cx - 8, cy + 6, cx - 4, cy + 6, true);
        placePrisonBarFence(cx + 4, cy + 6, cx + 8, cy + 6, true);
        placePrisonBarFence(wCx - 14, cy - 6, wCx - 14, cy + 6, false);
        placePrisonBarFence(eCx + 14, cy - 6, eCx + 14, cy + 6, false);

        placeAdvent5Cast(cx, cy);
        addProp('pan_exit_portal', sGuard.cx, sGuard.cy);
        addProp('fuwamoco_twin_brazier', sGuard.cx - 4, sGuard.cy);
        addProp('fuwamoco_twin_brazier', sGuard.cx + 4, sGuard.cy);
        addProp('fuwamoco_cell_shackle', nGuard.cx, nGuard.cy);
        addProp('advent_treasury_coffer', nGuard.cx - 4, nGuard.cy);
        addProp('advent_treasury_coffer', nGuard.cx + 4, nGuard.cy);

        roomCount = 11;
        spawn = { x: sGuard.cx, y: sGuard.cy + 2 };
        mainFocus = { x: cx, y: cy };
        altFocus = { x: sGuard.cx, y: sGuard.cy };
        goals.push({ x: cx, y: cy }, { x: nGuard.cx, y: nGuard.cy }, { x: sGuard.cx, y: sGuard.cy });
      }

      // -----------------------------------------------------------------------
      // 3F ARCHETYPE 3: shattered_chain_vortex — 3 INTERLOCKING SHATTERED CHAIN-LINK OVALS W/ BARS!
      // -----------------------------------------------------------------------
      else {
        // 3 Giant Diagonal/Stepped Interlocking Chain-Link Oval Enclosures floating over Starwater/Moat!
        fillEllipse(18, 22, 14, 15, STARWATER);
        fillEllipse(62, 48, 14, 15, MOAT);
        fillEllipse(18, 49, 13, 12, STARWATER);
        fillEllipse(62, 21, 13, 12, MOAT);

        // Link 1 (West-North Bijou Crystal Chain-Link), Link 2 (Center Maximum-Security Cell Link), Link 3 (East-South Nerissa Chain-Link)
        const links = [
          { lx: 18, ly: 25, rx: 12.2, ry: 15.0, isWest: true },
          { lx: 62, ly: 45, rx: 12.2, ry: 15.0, isWest: false },
          { lx: 18, ly: 50, rx: 10.2, ry: 9.8, isWest: true },
          { lx: 62, ly: 20, rx: 10.2, ry: 9.8, isWest: false },
        ];
        for (const lk of links) {
          fillEllipse(lk.lx, lk.ly, lk.rx + 1.4, lk.ry + 1.4, WALL);
          fillEllipse(lk.lx, lk.ly, lk.rx, lk.ry, PLAZA);
          fillEllipse(lk.lx, lk.ly, lk.rx - 4.2, lk.ry - 4.2, DIAMOND);
          goals.push({ x: lk.lx, y: lk.ly });
        }

        // Sweeping Broken Chain-Bridge Corridors linking all 4 Chain-Link Ovals into the Central Cell!
        carveRibbon([[18, 25], [cx, cy], [62, 45]], 2.2, WALK, true);
        carveRibbon([[18, 50], [cx, cy], [62, 20]], 2.2, WALK, true);
        carveRibbon([[18, 25], [18, 50]], 1.8, WALK, true);
        carveRibbon([[62, 20], [62, 45]], 1.8, WALK, true);

        // Convert Link Perimeter Walls into SEE-THROUGH IRON BARS!
        decorateCurvedOpenings(5, 8, w - 6, h - 9, BARS, 2);

        // Central Maximum-Security Oval Cell Link (5-Member Breakout Sanctum ringed with Iron BARS!)
        fillEllipse(cx, cy, 13.6, 11.4, WALL);
        fillEllipse(cx, cy, 12.2, 10.0, DIAMOND);
        fillRect(cx - 1, cy - 9, cx + 1, cy + 9, WALK);
        fillRect(cx - 11, cy - 1, cx + 11, cy + 1, WALK);
        placeHorizGate(cx, cy - 10, true, WALK, BARS);
        placeHorizGate(cx, cy + 10, true, WALK, BARS);
        placeVertGate(cx - 13, cy, true, WALK, BARS);
        placeVertGate(cx + 13, cy, true, WALK, BARS);
        decorateCurvedOpenings(cx - 15, cy - 12, cx + 15, cy + 12, BARS, 1);

        // Double Iron-Bar Containment Bulkheads inside the Central Cell & Side Links
        placePrisonBarFence(cx - 8, cy - 6, cx - 4, cy - 6, true);
        placePrisonBarFence(cx + 4, cy - 6, cx + 8, cy - 6, true);
        placePrisonBarFence(cx - 8, cy + 6, cx - 4, cy + 6, true);
        placePrisonBarFence(cx + 4, cy + 6, cx + 8, cy + 6, true);
        placePrisonBarFence(14, 25, 22, 25, true);
        placePrisonBarFence(58, 45, 66, 45, true);

        // South Breakout Escape Rotunda
        const sEsc = carveRotunda(cx, h - 8, 8.2, 4.6, PLAZA);
        carveRibbon([[cx, cy + 9], [cx, sEsc.cy]], 1.8, WALK, true);
        addProp('pan_exit_portal', sEsc.cx, sEsc.cy);
        addProp('fuwamoco_twin_brazier', sEsc.cx - 4, sEsc.cy);
        addProp('fuwamoco_twin_brazier', sEsc.cx + 4, sEsc.cy);

        placeAdvent5Cast(cx, cy);
        addProp('pebble_crystal_shrine', 18, 22);
        addProp('bijou_crystal_blade', 18, 28);
        addProp('advent_treasury_coffer', 18, 50);
        addProp('jailbird_organ_shrine', 62, 42);
        addProp('nerissa_tuning_pillar', 62, 48);
        addProp('advent_treasury_coffer', 62, 20);

        roomCount = 11;
        spawn = { x: sEsc.cx, y: sEsc.cy + 2 };
        mainFocus = { x: cx, y: cy };
        altFocus = { x: sEsc.cx, y: sEsc.cy };
        goals.push({ x: cx, y: cy }, { x: sEsc.cx, y: sEsc.cy });
      }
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
      for (let pass = 0; pass < 12; pass++) {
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
