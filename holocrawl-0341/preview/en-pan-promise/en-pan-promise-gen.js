// EN Pandemonium I — EN Promise (1-3F · FULL 80x70 · 1 Rune · Organic Curved Celestial/Clockwork/Chaos Architecture!)
// ZERO boxy BSP grids, ZERO octagonal moat donuts, ZERO 8-way diagonal wall leaks (diagLeaks === 0)!
//   - 1F IRyS (Pearlescent Hope & Despair Nebula):
//       nephilim_seraph_wings   — Asymmetrical swept Hope & Despair Seraph Wings soaring over Starwater Nebula + Prism Rotunda
//       starwater_yinyang_halo  — Giant S-curve Yin-Yang Circular Island floating in Starwater with twin teardrop crystal bays
//       prism_aurora_arch       — Triple sweeping concentric Crescent Aurora Arches linked by radial prism bridges
//   - 2F Ouro Kronii (Royal Midnight-Sapphire & Brass Clockwork):
//       kronii_clockface_dial   — True giant 12-Hour Circular Clock Face with 12 rounded hour alcoves & sweeping clock-hand bridges!
//       ouroboros_hourglass_bulbs — Sweeping Hourglass Twin Bulbs pinched by twin crescent chrono-moats & pendulum arcs
//       interlocking_clockwork_gears — 3 giant interlocking circular clockwork cogwheels with sculpted gear teeth & hollow spoke rings
//   - 3F Pan:$ Hakos Baelz + EN Promise Trio (1 Rune):
//       promise_tri_orrery      — Tri-Orbital Celestial Orrery uniting West IRyS Halo, East Kronii Gear & Center Baelz Chaos Core
//       baelz_chaos_roulette    — Circular 6-Wedge Chaos Roulette Wheel & 6 outer rounded Dice-Pip Pods converging on Chaos Spindle
//       baelz_comet_maelstrom   — Twin interlocking Curved Spiral Galaxy Arms swirling around Starwater/Moat rifts into Singularity Arena
window.HoloEnPromise = (() => {
  const WALL = 0, FLOOR = 1, PLAZA = 2, WALK = 3, DIAMOND = 4, GLASS = 5, DOOR = 6, STARWATER = 7, MOAT = 8, BRIDGE = 9;

  const FLOOR_ARCHETYPES = {
    1: [
      { id: 'nephilim_seraph_wings', label: 'IRyS 네피림 쌍익(Seraph Wings) 성운 & 프리즘 로툰다 (80×70 · Seraph Wings)' },
      { id: 'starwater_yinyang_halo', label: '희망·절망 태극(Yin-Yang) 별빛 섬 & 쌍눈물 석호 (80×70 · Yin-Yang Halo)' },
      { id: 'prism_aurora_arch', label: '프리즘 오로라 삼중 초승달 회랑 & 성운 다리 (80×70 · Aurora Arches)' },
    ],
    2: [
      { id: 'kronii_clockface_dial', label: '크로니 12시 원형 시계 문자판 & 시침·분침 교량 (80×70 · 12-Hour Dial)' },
      { id: 'ouroboros_hourglass_bulbs', label: '우로보로스 곡선 모래시계 & 초승달 시공 수로 (80×70 · Hourglass Bulbs)' },
      { id: 'interlocking_clockwork_gears', label: '맞물린 3중 황금 톱니바퀴 원형 미궁 (80×70 · 3-Gear Clockwork)' },
    ],
    3: [
      { id: 'promise_tri_orrery', label: 'EN Promise 3대 궤도 천구의(Tri-Orrery) & 약속의 성소 (80×70 · Pan:$ · 1룬)' },
      { id: 'baelz_chaos_roulette', label: '벨즈 대혼돈 6분할 원형 룰렛 휠 & 주사위 포드 (80×70 · Chaos Roulette · 1룬)' },
      { id: 'baelz_comet_maelstrom', label: '쌍나선 혜성 은하 소용돌이 & 혼돈 코어 (80×70 · Comet Spiral · 1룬)' },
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
    const fillOrganic = (cx0, cy0, rx, ry, t, amp = 0.12, freq = 5, phase = 0) => {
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

    const decorateCurvedGlass = (x0, y0, x1, y1) => {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          if (get(x, y) !== WALL) continue;
          const hRun = get(x - 1, y) === WALL && get(x + 1, y) === WALL && !isBarrier(get(x, y - 1)) && !isBarrier(get(x, y + 1));
          const vRun = get(x, y - 1) === WALL && get(x, y + 1) === WALL && !isBarrier(get(x - 1, y)) && !isBarrier(get(x + 1, y));
          if ((hRun || vRun) && ((x + y) % 3 === 0)) set(x, y, GLASS);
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
    // FLOOR 1: IRyS — PEARLESCENT NEPHILIM SERAPH WINGS, YIN-YANG HALO & AURORA ARCHES
    // =========================================================================
    if (fl === 1) {
      // -----------------------------------------------------------------------
      // 1F ARCHETYPE 1: nephilim_seraph_wings — SWEPT HOPE & DESPAIR SERAPH WINGS OVER STARWATER!
      // -----------------------------------------------------------------------
      if (arch === 'nephilim_seraph_wings') {
        // Vast Starwater Nebula backdrop shaped like spread Seraph Wings!
        fillOrganic(cx, cy, 35, 28, STARWATER, 0.08, 4, 0.6);

        // Sweeping West Hope Wing & East Despair Wing (3 curved feathered pinion arcs per side!)
        const westPinions = [
          [[cx, cy - 2], [29, 24], [18, 15], [9, 11]],
          [[cx, cy + 1], [27, 31], [15, 29], [8, 28]],
          [[cx, cy + 4], [29, 41], [19, 45], [12, 49]],
        ];
        const eastPinions = [
          [[cx, cy - 2], [51, 24], [62, 15], [71, 11]],
          [[cx, cy + 1], [53, 31], [65, 29], [72, 28]],
          [[cx, cy + 4], [51, 41], [61, 45], [68, 49]],
        ];
        for (const pin of [...westPinions, ...eastPinions]) {
          carveRibbon(pin, 4.0, FLOOR, false);
          carveRibbon(pin, 2.8, PLAZA, false);
          carveRibbon(pin, 1.0, WALK, false);
        }
        // Feathered Tip Rotundas at the 6 Wingtips + Curved Cross-Bridges uniting the Pinions!
        const tips = [
          [11, 13], [9, 29], [14, 49],
          [69, 13], [71, 29], [66, 49],
        ];
        tips.forEach(([tx, ty], i) => {
          fillEllipse(tx, ty, 5.2, 4.6, DIAMOND);
          goals.push({ x: tx, y: ty });
          addProp(i % 2 === 0 ? 'bloom_gloom_shrine' : 'irys_crystal_pillar', tx, ty);
          addProp('nephilim_brazier', tx - 2, ty + 1);
          addProp('nephilim_brazier', tx + 2, ty - 1);
        });
        // Sweeping curved feather bridges linking upper -> mid -> lower pinions on each wing
        carveRibbon([[18, 16], [15, 29], [19, 45]], 1.4, null, true);
        carveRibbon([[62, 16], [65, 29], [61, 45]], 1.4, null, true);

        // North Crown Halo Dome & South Seraph Tail Arrival Terrace
        const nHalo = carveRotunda(cx, 11, 8.8, 5.0, DIAMOND);
        const sTail = carveRotunda(cx, h - 10, 8.8, 5.2, PLAZA);
        carveRibbon([[nHalo.cx, nHalo.cy], [cx, cy], [sTail.cx, sTail.cy]], 1.8, WALK, true);
        carveRibbon([[18, 15], [nHalo.cx, nHalo.cy], [62, 15]], 1.4, null, true);

        // Central Circular Nephilim Prism Halo Rotunda!
        fillEllipse(cx, cy, 11.4, 9.8, WALL);
        fillEllipse(cx, cy, 10.0, 8.4, DIAMOND);
        fillRect(cx - 1, cy - 8, cx + 1, cy + 8, WALK);
        fillRect(cx - 9, cy - 1, cx + 9, cy + 1, WALK);
        placeHorizGate(cx, cy - 9, true, WALK);
        placeHorizGate(cx, cy + 9, true, WALK);
        placeVertGate(cx - 10, cy, true, WALK);
        placeVertGate(cx + 10, cy, true, WALK);
        decorateCurvedGlass(cx - 12, cy - 10, cx + 12, cy + 10);

        addProp('promise_floor_mosaic', cx, cy + 3, { flat: true });
        addProp('irys_statue', cx, cy - 2);
        addProp('bloom_gloom_shrine', cx - 5, cy + 1);
        addProp('bloom_gloom_shrine', cx + 5, cy + 1);
        addProp('irys_crystal_pillar', cx - 5, cy - 3);
        addProp('irys_crystal_pillar', cx + 5, cy - 3);
        addProp('nephilim_brazier', cx - 3, cy + 4);
        addProp('nephilim_brazier', cx + 3, cy + 4);

        addProp('pan_exit_portal', sTail.cx, sTail.cy);
        addProp('nephilim_brazier', sTail.cx - 4, sTail.cy);
        addProp('nephilim_brazier', sTail.cx + 4, sTail.cy);
        addProp('pan_transit_portal', nHalo.cx, nHalo.cy);
        addProp('irys_crystal_pillar', nHalo.cx - 4, nHalo.cy);
        addProp('irys_crystal_pillar', nHalo.cx + 4, nHalo.cy);

        roomCount = 11;
        spawn = { x: sTail.cx, y: sTail.cy + 2 };
        mainFocus = { x: cx, y: cy };
        altFocus = { x: nHalo.cx, y: nHalo.cy };
        goals.push({ x: cx, y: cy }, { x: sTail.cx, y: sTail.cy }, { x: nHalo.cx, y: nHalo.cy });
      }

      // -----------------------------------------------------------------------
      // 1F ARCHETYPE 2: starwater_yinyang_halo — GIANT YIN-YANG HOPE & DESPAIR DISC!
      // -----------------------------------------------------------------------
      else if (arch === 'starwater_yinyang_halo') {
        // Outer Starwater Celestial Ring enclosing a Giant Circular Yin-Yang Disc!
        fillEllipse(cx, cy, 34, 29, STARWATER);
        fillEllipse(cx, cy, 30, 26, FLOOR);

        // Paint Hope (DIAMOND) & Despair (PLAZA) Hemispheres divided by a true S-Curve!
        for (let y = 9; y <= h - 10; y++) {
          for (let x = 10; x <= w - 11; x++) {
            if (Math.hypot((x - cx) / 29, (y - cy) / 25) > 1.0) continue;
            const dy = (y - cy) / 25;
            const sCurveX = cx + Math.sin(dy * Math.PI) * 11;
            set(x, y, x < sCurveX ? DIAMOND : PLAZA);
          }
        }
        // S-Curve Shimmering Starwater Dividing Ribbon slicing cleanly between Hope & Despair!
        const sPts = [];
        for (let y = 11; y <= h - 12; y += 2) {
          const dy = (y - cy) / 25;
          sPts.push([cx + Math.sin(dy * Math.PI) * 11, y]);
        }
        carveRibbon(sPts, 1.9, STARWATER, false);

        // Twin Opposite Yin-Yang "Eyes" (Upper-Left Despair Lagoon Island & Lower-Right Hope Lagoon Island!)
        const eyes = [
          { x: cx - 10, y: cy - 11, ft: PLAZA, shrine: 'bloom_gloom_shrine' },
          { x: cx + 10, y: cy + 11, ft: DIAMOND, shrine: 'promise_treasury_coffer' },
        ];
        for (const ey of eyes) {
          fillEllipse(ey.x, ey.y, 7.2, 6.2, STARWATER);
          fillEllipse(ey.x, ey.y, 4.4, 3.8, ey.ft);
          carveRibbon([[ey.x - 8, ey.y], [ey.x + 8, ey.y]], 1.2, null, true);
          carveRibbon([[ey.x, ey.y - 7], [ey.x, ey.y + 7]], 1.2, null, true);
          addProp(ey.shrine, ey.x, ey.y);
          addProp('nephilim_brazier', ey.x - 2, ey.y);
          goals.push({ x: ey.x, y: ey.y });
        }

        // 4 Outer Halo Portico Bubbles & Bridges across the S-River!
        const outerBubbles = [
          [11, cy], [w - 12, cy], [cx, 10], [cx, h - 11],
        ];
        outerBubbles.forEach(([bx, by], i) => {
          carveRotunda(bx, by, 5.4, 4.8, i % 2 === 0 ? DIAMOND : PLAZA);
          carveRibbon([[bx, by], [cx, cy]], 1.6, WALK, true);
          goals.push({ x: bx, y: by });
        });

        // Central Circular IRyS Halo Sanctum
        fillEllipse(cx, cy, 10.6, 9.0, WALL);
        fillEllipse(cx, cy, 9.2, 7.6, DIAMOND);
        fillRect(cx - 1, cy - 8, cx + 1, cy + 8, WALK);
        fillRect(cx - 9, cy - 1, cx + 9, cy + 1, WALK);
        placeHorizGate(cx, cy - 8, true, WALK);
        placeHorizGate(cx, cy + 8, true, WALK);
        placeVertGate(cx - 10, cy, true, WALK);
        placeVertGate(cx + 10, cy, true, WALK);
        decorateCurvedGlass(cx - 11, cy - 9, cx + 11, cy + 9);

        addProp('promise_floor_mosaic', cx, cy + 3, { flat: true });
        addProp('irys_statue', cx, cy - 2);
        addProp('bloom_gloom_shrine', cx - 5, cy + 1);
        addProp('bloom_gloom_shrine', cx + 5, cy + 1);
        addProp('irys_crystal_pillar', cx - 4, cy - 3);
        addProp('irys_crystal_pillar', cx + 4, cy - 3);
        addProp('nephilim_brazier', cx - 3, cy + 4);
        addProp('nephilim_brazier', cx + 3, cy + 4);

        addProp('pan_exit_portal', cx, h - 11);
        addProp('pan_transit_portal', cx, 10);
        addProp('irys_crystal_pillar', 11, cy);
        addProp('irys_crystal_pillar', w - 12, cy);

        roomCount = 10;
        spawn = { x: cx, y: h - 9 };
        mainFocus = { x: cx, y: cy };
        altFocus = { x: cx, y: 10 };
        goals.push({ x: cx, y: cy });
      }

      // -----------------------------------------------------------------------
      // 1F ARCHETYPE 3: prism_aurora_arch — TRIPLE CONCENTRIC AURORA CRESCENT ARCHES!
      // -----------------------------------------------------------------------
      else {
        const arcCy = 52;
        // Vast Starwater Celestial Sea beneath 3 Sweeping Parallel Aurora Rainbow Arches!
        fillOrganic(cx, cy, 35, 30, STARWATER, 0.06, 5, 0.4);

        for (let y = 6; y <= h - 6; y++) {
          for (let x = 5; x <= w - 6; x++) {
            const dx = (x - cx) / 36, dy = (y - arcCy) / 44;
            const r = Math.hypot(dx, dy);
            const ang = Math.atan2(y - arcCy, x - cx);
            if (ang <= 0.14 || ang >= Math.PI - 0.14) {
              if (r <= 1.02 && r >= 0.84) set(x, y, PLAZA);       // Outer Aurora Band
              else if (r <= 0.72 && r >= 0.56) set(x, y, DIAMOND); // Middle Prism Band
              else if (r <= 0.44 && r >= 0.28) set(x, y, PLAZA);   // Inner Halo Band
            }
          }
        }
        // 5 Radial Prism Bridges slicing across the Starwater Gaps between the 3 Aurora Arches!
        const radAngs = [-Math.PI * 0.88, -Math.PI * 0.69, -Math.PI * 0.50, -Math.PI * 0.31, -Math.PI * 0.12];
        const apexPts = [];
        for (const a of radAngs) {
          const x1 = cx + Math.cos(a) * 33, y1 = arcCy + Math.sin(a) * 40;
          const x2 = cx + Math.cos(a) * 14, y2 = arcCy + Math.sin(a) * 17;
          carveRibbon([[x1, y1], [x2, y2]], 1.4, WALK, true);
          fillEllipse(x1, y1, 4.4, 4.0, DIAMOND);
          apexPts.push({ x: Math.round(x1), y: Math.round(y1) });
          goals.push({ x: Math.round(x1), y: Math.round(y1) });
        }

        // Southern Horizon Sanctum Bowl uniting all 3 Aurora Ends!
        fillEllipse(cx, 54, 14, 10, WALL);
        fillEllipse(cx, 54, 12.6, 8.6, DIAMOND);
        fillRect(cx - 1, 46, cx + 1, 62, WALK);
        fillRect(cx - 11, 53, cx + 11, 55, WALK);
        placeHorizGate(cx, 45, true, WALK);
        placeVertGate(cx - 13, 54, true, WALK);
        placeVertGate(cx + 13, 54, true, WALK);
        decorateCurvedGlass(cx - 14, 44, cx + 14, 64);

        addProp('promise_floor_mosaic', cx, 57, { flat: true });
        addProp('irys_statue', cx, 52);
        addProp('bloom_gloom_shrine', cx - 6, 54);
        addProp('bloom_gloom_shrine', cx + 6, 54);
        addProp('irys_crystal_pillar', cx - 6, 50);
        addProp('irys_crystal_pillar', cx + 6, 50);
        addProp('nephilim_brazier', cx - 3, 58);
        addProp('nephilim_brazier', cx + 3, 58);

        addProp('pan_exit_portal', apexPts[0].x, apexPts[0].y);
        addProp('pan_transit_portal', apexPts[2].x, apexPts[2].y);
        apexPts.forEach((pt, idx) => {
          if (idx === 0 || idx === 2) return;
          addProp(idx % 2 === 1 ? 'bloom_gloom_shrine' : 'promise_treasury_coffer', pt.x, pt.y);
          addProp('nephilim_brazier', pt.x, pt.y + 2);
        });

        roomCount = 9;
        spawn = { x: apexPts[0].x, y: apexPts[0].y + 1 };
        mainFocus = { x: cx, y: 54 };
        altFocus = { x: apexPts[2].x, y: apexPts[2].y };
        goals.push({ x: cx, y: 54 });
      }
    }

    // =========================================================================
    // FLOOR 2: OURO KRONII — 12-HOUR CIRCULAR CLOCK FACE, HOURGLASS & 3 INTERLOCKING GEARS
    // =========================================================================
    else if (fl === 2) {
      // -----------------------------------------------------------------------
      // 2F ARCHETYPE 1: kronii_clockface_dial — GIANT 12-HOUR CIRCULAR CLOCK FACE!
      // -----------------------------------------------------------------------
      if (arch === 'kronii_clockface_dial') {
        // Giant Circular Clock Casing & Shimmering Sapphire Chrono-Moat Dial!
        fillEllipse(cx, cy, 34, 30, WALL);
        fillEllipse(cx, cy, 32, 28, PLAZA);
        fillEllipse(cx, cy, 24, 21, MOAT);

        // 12 Crisp Rounded Hour-Marker Dial Alcoves at 12, 1, 2, ..., 11 o'clock!
        const hours = [];
        for (let hr = 0; hr < 12; hr++) {
          const ang = -Math.PI / 2 + (hr * Math.PI) / 6;
          const hx = Math.round(cx + Math.cos(ang) * 27.5);
          const hy = Math.round(cy + Math.sin(ang) * 23.5);
          fillEllipse(hx, hy, 4.2, 3.6, hr % 3 === 0 ? DIAMOND : PLAZA);
          hours.push({ x: hx, y: hy, hr, ang });
          goals.push({ x: hx, y: hy });
        }

        // Sweeping Clock Hands slicing dramatically across the Circular Chrono-Moat!
        // Hour Hand (10 o'clock), Minute Hand (2 o'clock), Second-Counterweight (6 o'clock) + 12 o'clock Crown Bridge!
        const handHrs = [0, 2, 4, 6, 8, 10];
        for (const hi of handHrs) {
          const hPt = hours[hi];
          const rW = (hi === 0 || hi === 2 || hi === 6 || hi === 10) ? 1.8 : 1.2;
          carveRibbon([[cx, cy], [hPt.x, hPt.y]], rW, WALK, true);
        }

        // Central Circular Escapement Gear Core (Kronii's Throne of Time!)
        fillEllipse(cx, cy, 11.4, 9.8, WALL);
        fillEllipse(cx, cy, 10.0, 8.4, DIAMOND);
        fillRect(cx - 1, cy - 8, cx + 1, cy + 8, WALK);
        fillRect(cx - 9, cy - 1, cx + 9, cy + 1, WALK);
        placeHorizGate(cx, cy - 9, true, WALK);
        placeHorizGate(cx, cy + 9, true, WALK);
        placeVertGate(cx - 10, cy, true, WALK);
        placeVertGate(cx + 10, cy, true, WALK);
        decorateCurvedGlass(cx - 12, cy - 10, cx + 12, cy + 10);

        addProp('promise_floor_mosaic', cx, cy + 3, { flat: true });
        addProp('kronii_statue', cx, cy - 2);
        addProp('boros_clock_shrine', cx - 5, cy + 1);
        addProp('boros_clock_shrine', cx + 5, cy + 1);
        addProp('kronii_clock_monolith', cx - 5, cy - 3);
        addProp('kronii_clock_monolith', cx + 5, cy - 3);
        addProp('chrono_gear_brazier', cx - 3, cy + 4);
        addProp('chrono_gear_brazier', cx + 3, cy + 4);

        // Decorate all 12 Hour Markers
        addProp('pan_exit_portal', hours[6].x, hours[6].y);
        addProp('pan_transit_portal', hours[0].x, hours[0].y);
        hours.forEach((hp) => {
          if (hp.hr === 0 || hp.hr === 6) return;
          if (hp.hr % 3 === 0) addProp('boros_clock_shrine', hp.x, hp.y);
          else if (hp.hr % 2 === 0) addProp('kronii_clock_monolith', hp.x, hp.y);
          else addProp('chrono_gear_brazier', hp.x, hp.y);
        });

        roomCount = 13;
        spawn = { x: hours[6].x, y: hours[6].y + 1 };
        mainFocus = { x: cx, y: cy };
        altFocus = { x: hours[0].x, y: hours[0].y };
        goals.push({ x: cx, y: cy });
      }

      // -----------------------------------------------------------------------
      // 2F ARCHETYPE 2: ouroboros_hourglass_bulbs — GIANT CURVED HOURGLASS & PENDULUM ARCS!
      // -----------------------------------------------------------------------
      else if (arch === 'ouroboros_hourglass_bulbs') {
        // Giant Curved Twin-Bulb Hourglass Silhouette (North Bulb + Pinch Neck + South Bulb!)
        fillEllipse(cx, 17, 24, 13, FLOOR);
        fillEllipse(cx, h - 18, 24, 13, FLOOR);
        fillEllipse(cx, 17, 21, 11, DIAMOND);
        fillEllipse(cx, h - 18, 21, 11, PLAZA);

        // Twin Sweeping Crescent Chrono-Moat Bays pinching the Hourglass Waist on West & East!
        fillEllipse(17, cy, 13, 15, MOAT);
        fillEllipse(w - 18, cy, 13, 15, MOAT);

        // Twin Curved Pendulum Gallery Arcs looping around the outside of both Chrono-Moats!
        carveRibbon([[21, 15], [9, 25], [8, 35], [9, 45], [21, h - 16]], 3.2, PLAZA, false);
        carveRibbon([[w - 22, 15], [w - 10, 25], [w - 9, 35], [w - 10, 45], [w - 22, h - 16]], 3.2, PLAZA, false);
        // Pendulum Bob Rotundas at West & East Extremes + Bridges across both Moats!
        const wBob = carveRotunda(10, cy, 5.4, 5.4, DIAMOND);
        const eBob = carveRotunda(w - 11, cy, 5.4, 5.4, DIAMOND);
        carveRibbon([[wBob.cx, cy], [cx, cy], [eBob.cx, cy]], 1.7, WALK, true);
        addProp('boros_clock_shrine', wBob.cx, wBob.cy);
        addProp('promise_treasury_coffer', eBob.cx, eBob.cy);
        goals.push({ x: wBob.cx, y: wBob.cy }, { x: eBob.cx, y: eBob.cy });

        // Central Hourglass Waist Rotunda (Time-Choke Core!)
        fillEllipse(cx, cy, 11.4, 9.2, WALL);
        fillEllipse(cx, cy, 10.0, 7.8, DIAMOND);
        fillRect(cx - 1, 14, cx + 1, h - 15, WALK);
        fillRect(cx - 10, cy - 1, cx + 10, cy + 1, WALK);
        placeHorizGate(cx, cy - 8, true, WALK);
        placeHorizGate(cx, cy + 8, true, WALK);
        placeVertGate(cx - 10, cy, true, WALK);
        placeVertGate(cx + 10, cy, true, WALK);
        decorateCurvedGlass(cx - 12, cy - 9, cx + 12, cy + 9);

        // Inner Sand-Dune Lagoon Pools inside North & South Hourglass Bulbs
        fillEllipse(cx - 12, 17, 4.2, 3.2, MOAT);
        fillEllipse(cx + 12, 17, 4.2, 3.2, MOAT);
        fillEllipse(cx - 12, h - 18, 4.2, 3.2, MOAT);
        fillEllipse(cx + 12, h - 18, 4.2, 3.2, MOAT);
        carveRibbon([[cx - 18, 17], [cx + 18, 17]], 1.2, null, true);
        carveRibbon([[cx - 18, h - 18], [cx + 18, h - 18]], 1.2, null, true);

        addProp('promise_floor_mosaic', cx, cy + 3, { flat: true });
        addProp('kronii_statue', cx, cy - 2);
        addProp('boros_clock_shrine', cx - 5, cy + 1);
        addProp('boros_clock_shrine', cx + 5, cy + 1);
        addProp('kronii_clock_monolith', cx - 5, cy - 3);
        addProp('kronii_clock_monolith', cx + 5, cy - 3);
        addProp('chrono_gear_brazier', cx - 3, cy + 4);
        addProp('chrono_gear_brazier', cx + 3, cy + 4);

        addProp('pan_exit_portal', cx, h - 14);
        addProp('chrono_gear_brazier', cx - 4, h - 14);
        addProp('chrono_gear_brazier', cx + 4, h - 14);
        addProp('pan_transit_portal', cx, 13);
        addProp('kronii_clock_monolith', cx - 4, 13);
        addProp('kronii_clock_monolith', cx + 4, 13);

        roomCount = 10;
        spawn = { x: cx, y: h - 12 };
        mainFocus = { x: cx, y: cy };
        altFocus = { x: cx, y: 13 };
        goals.push({ x: cx, y: cy }, { x: cx, y: h - 14 }, { x: cx, y: 13 });
      }

      // -----------------------------------------------------------------------
      // 2F ARCHETYPE 3: interlocking_clockwork_gears — 3 GIANT INTERLOCKING COGWHEELS!
      // -----------------------------------------------------------------------
      else {
        const gears = [
          { gx: 22, gy: 43, r: 16.5, teeth: 8, ft: PLAZA },
          { gx: 58, gy: 43, r: 16.5, teeth: 8, ft: PLAZA },
          { gx: 40, gy: 21, r: 16.5, teeth: 8, ft: DIAMOND },
        ];
        // Sculpt 3 Meshing Circular Clockwork Cogwheels with genuine radial teeth & hollow moat spokes!
        for (const gr of gears) {
          for (let y = Math.floor(gr.gy - gr.r - 4); y <= Math.ceil(gr.gy + gr.r + 4); y++) {
            for (let x = Math.floor(gr.gx - gr.r - 4); x <= Math.ceil(gr.gx + gr.r + 4); x++) {
              if (!inB(x, y)) continue;
              const dx = x - gr.gx, dy = y - gr.gy;
              const dist = Math.hypot(dx, dy);
              const ang = Math.atan2(dy, dx);
              const toothOut = Math.cos(ang * gr.teeth) > 0.25 ? gr.r + 2.6 : gr.r - 0.5;
              if (dist <= toothOut) set(x, y, FLOOR);
              if (dist <= gr.r - 1.5) set(x, y, gr.ft);
              if (dist <= gr.r - 5.2 && dist >= 5.5) set(x, y, MOAT);
            }
          }
          // 4 Spoke Bridges radiating out from each Gear Hub!
          for (let s = 0; s < 4; s++) {
            const a = (s * Math.PI) / 2 + Math.PI / 4;
            carveRibbon([[gr.gx, gr.gy], [gr.gx + Math.cos(a) * (gr.r - 2), gr.gy + Math.sin(a) * (gr.r - 2)]], 1.4, WALK, true);
          }
          fillEllipse(gr.gx, gr.gy, 5.4, 5.0, DIAMOND);
          goals.push({ x: gr.gx, y: gr.gy });
        }

        // Central Drive-Axle Rotunda uniting all 3 Interlocking Cogwheels!
        carveRibbon([[22, 43], [cx, 35], [58, 43]], 2.0, WALK, true);
        carveRibbon([[40, 21], [cx, 35]], 2.0, WALK, true);
        fillEllipse(cx, 35, 10.4, 8.8, WALL);
        fillEllipse(cx, 35, 9.0, 7.4, DIAMOND);
        fillRect(cx - 1, 28, cx + 1, 42, WALK);
        fillRect(cx - 8, 34, cx + 8, 36, WALK);
        placeHorizGate(cx, 27, true, WALK);
        placeHorizGate(cx, 43, true, WALK);
        placeVertGate(cx - 9, 35, true, WALK);
        placeVertGate(cx + 9, 35, true, WALK);
        decorateCurvedGlass(cx - 11, 26, cx + 11, 44);

        addProp('promise_floor_mosaic', cx, 38, { flat: true });
        addProp('kronii_statue', cx, 33);
        addProp('boros_clock_shrine', cx - 5, 36);
        addProp('boros_clock_shrine', cx + 5, 36);
        addProp('kronii_clock_monolith', cx - 4, 31);
        addProp('kronii_clock_monolith', cx + 4, 31);
        addProp('chrono_gear_brazier', cx - 3, 39);
        addProp('chrono_gear_brazier', cx + 3, 39);

        addProp('pan_exit_portal', 22, 43);
        addProp('chrono_gear_brazier', 19, 43);
        addProp('pan_transit_portal', 40, 21);
        addProp('kronii_clock_monolith', 37, 21);
        addProp('boros_clock_shrine', 58, 43);
        addProp('promise_treasury_coffer', 58, 46);

        roomCount = 10;
        spawn = { x: 22, y: 45 };
        mainFocus = { x: cx, y: 35 };
        altFocus = { x: 40, y: 21 };
        goals.push({ x: cx, y: 35 });
      }
    }

    // =========================================================================
    // FLOOR 3: EN PROMISE PAN:$ — TRI-ORBITAL ORRERY, 6-WEDGE CHAOS ROULETTE & COMET SPIRAL!
    // =========================================================================
    else {
      // -----------------------------------------------------------------------
      // 3F ARCHETYPE 1: promise_tri_orrery — 3 ORBITING CELESTIAL RINGS & PLANETARY ROTUNDAS!
      // -----------------------------------------------------------------------
      if (arch === 'promise_tri_orrery') {
        // Cosmic Starwater (West) & Chrono-Moat (East) Orrery Backdrop — cleanly separated by orbital rings!
        fillEllipse(18, cy, 16, 20, STARWATER);
        fillEllipse(w - 19, cy, 16, 20, MOAT);

        // Sweeping Grand Orbital Ring uniting West IRyS Halo, North Crown, East Kronii Gear & South Gate!
        for (let y = 5; y <= h - 6; y++) {
          for (let x = 5; x <= w - 6; x++) {
            const r = Math.hypot((x - cx) / 33, (y - cy) / 27);
            if (r >= 0.78 && r <= 0.98) set(x, y, PLAZA);
          }
        }

        // West IRyS Nephilim Halo Rotunda & East Kronii Clockwork Rotunda!
        const wOrb = carveRotunda(16, cy, 9.2, 10.4, DIAMOND);
        const eOrb = carveRotunda(w - 17, cy, 9.2, 10.4, DIAMOND);
        const nOrb = carveRotunda(cx, 11, 9.0, 5.2, PLAZA);
        const sOrb = carveRotunda(cx, h - 10, 9.0, 5.2, PLAZA);

        carveRibbon([[wOrb.cx, cy], [cx, cy], [eOrb.cx, cy]], 1.8, WALK, true);
        carveRibbon([[cx, nOrb.cy], [cx, cy], [cx, sOrb.cy]], 1.8, WALK, true);
        // Diagonal orbital bridges
        carveRibbon([[wOrb.cx, cy - 8], [cx - 8, cy - 8]], 1.4, null, true);
        carveRibbon([[eOrb.cx, cy - 8], [cx + 8, cy - 8]], 1.4, null, true);
        carveRibbon([[wOrb.cx, cy + 8], [cx - 8, cy + 8]], 1.4, null, true);
        carveRibbon([[eOrb.cx, cy + 8], [cx + 8, cy + 8]], 1.4, null, true);

        // Central Circular Baelz Chaos & Promise Trio Core Sanctum!
        fillEllipse(cx, cy, 12.6, 10.8, WALL);
        fillEllipse(cx, cy, 11.2, 9.4, DIAMOND);
        fillRect(cx - 1, cy - 9, cx + 1, cy + 9, WALK);
        fillRect(cx - 10, cy - 1, cx + 10, cy + 1, WALK);
        placeHorizGate(cx, cy - 10, true, WALK);
        placeHorizGate(cx, cy + 10, true, WALK);
        placeVertGate(cx - 12, cy, true, WALK);
        placeVertGate(cx + 12, cy, true, WALK);
        decorateCurvedGlass(cx - 13, cy - 11, cx + 13, cy + 11);

        // West IRyS Pavilion Props & East Kronii Pavilion Props
        addProp('bloom_gloom_shrine', wOrb.cx, wOrb.cy - 2);
        addProp('irys_crystal_pillar', wOrb.cx - 4, wOrb.cy + 2);
        addProp('nephilim_brazier', wOrb.cx + 4, wOrb.cy + 2);
        addProp('boros_clock_shrine', eOrb.cx, eOrb.cy - 2);
        addProp('kronii_clock_monolith', eOrb.cx + 4, eOrb.cy + 2);
        addProp('chrono_gear_brazier', eOrb.cx - 4, eOrb.cy + 2);
        addProp('baelz_dice_altar', nOrb.cx, nOrb.cy);
        addProp('promise_treasury_coffer', nOrb.cx - 4, nOrb.cy);
        addProp('promise_treasury_coffer', nOrb.cx + 4, nOrb.cy);

        // 3-Member EN Promise Trio + Promise Rune Shrine in Center Sanctum!
        addProp('promise_floor_mosaic', cx, cy + 3, { flat: true });
        addProp('promise_rune_shrine', cx, cy);
        addProp('baelz_statue', cx, cy - 4);
        addProp('irys_statue', cx - 5, cy - 1);
        addProp('kronii_statue', cx + 5, cy - 1);
        addProp('baelz_dice_altar', cx - 6, cy + 3);
        addProp('baelz_dice_altar', cx + 6, cy + 3);
        addProp('baelz_chaos_brazier', cx - 4, cy - 5);
        addProp('baelz_chaos_brazier', cx + 4, cy - 5);
        addProp('baelz_chaos_brazier', cx - 3, cy + 4);
        addProp('baelz_chaos_brazier', cx + 3, cy + 4);

        addProp('pan_exit_portal', sOrb.cx, sOrb.cy);
        addProp('baelz_chaos_brazier', sOrb.cx - 4, sOrb.cy);
        addProp('baelz_chaos_brazier', sOrb.cx + 4, sOrb.cy);

        roomCount = 11;
        spawn = { x: sOrb.cx, y: sOrb.cy + 2 };
        mainFocus = { x: cx, y: cy };
        altFocus = { x: sOrb.cx, y: sOrb.cy };
        goals.push({ x: cx, y: cy }, { x: wOrb.cx, y: wOrb.cy }, { x: eOrb.cx, y: eOrb.cy }, { x: nOrb.cx, y: nOrb.cy }, { x: sOrb.cx, y: sOrb.cy });
      }

      // -----------------------------------------------------------------------
      // 3F ARCHETYPE 2: baelz_chaos_roulette — 6-WEDGE CIRCULAR ROULETTE WHEEL & 6 DICE PODS!
      // -----------------------------------------------------------------------
      else if (arch === 'baelz_chaos_roulette') {
        // Giant Circular Roulette Wheel Chassis
        fillEllipse(cx, cy, 31, 27, FLOOR);
        fillEllipse(cx, cy, 29, 25, PLAZA);
        // 6 Curved Wedge Moat Pockets around the Wheel Rim!
        for (let y = 10; y <= h - 11; y++) {
          for (let x = 10; x <= w - 11; x++) {
            const dx = (x - cx) / 28, dy = (y - cy) / 24;
            const r = Math.hypot(dx, dy);
            const ang = Math.atan2(dy, dx);
            if (r >= 0.56 && r <= 0.86) {
              const sector = Math.cos(ang * 6);
              if (sector < 0.25) set(x, y, x < cx ? STARWATER : MOAT);
            }
          }
        }
        // Clean barrier seam where West STARWATER meets East MOAT near x = cx
        for (let y = 8; y <= h - 9; y++) {
          if (get(cx - 1, y) === STARWATER && get(cx, y) === MOAT) set(cx, y, WALL);
        }

        // 6 Outer Rounded Dice-Pip Pods at the 6 Roulette Wheel Tips!
        const pods = [];
        for (let i = 0; i < 6; i++) {
          const ang = -Math.PI / 2 + (i * Math.PI) / 3;
          const px = Math.round(cx + Math.cos(ang) * 26);
          const py = Math.round(cy + Math.sin(ang) * 22);
          carveRotunda(px, py, 6.2, 5.2, DIAMOND);
          carveRibbon([[px, py], [cx, cy]], 1.6, WALK, true);
          pods.push({ cx: px, cy: py, i });
          goals.push({ x: px, y: py });
        }

        // Central Circular Chaos Roulette Spindle Sanctum!
        fillEllipse(cx, cy, 12.4, 10.6, WALL);
        fillEllipse(cx, cy, 11.0, 9.2, DIAMOND);
        fillRect(cx - 1, cy - 9, cx + 1, cy + 9, WALK);
        fillRect(cx - 10, cy - 1, cx + 10, cy + 1, WALK);
        placeHorizGate(cx, cy - 10, true, WALK);
        placeHorizGate(cx, cy + 10, true, WALK);
        placeVertGate(cx - 11, cy, true, WALK);
        placeVertGate(cx + 11, cy, true, WALK);
        decorateCurvedGlass(cx - 13, cy - 11, cx + 13, cy + 11);

        pods.forEach((pd) => {
          if (pd.i === 3) {
            addProp('pan_exit_portal', pd.cx, pd.cy);
            addProp('baelz_chaos_brazier', pd.cx - 3, pd.cy);
            addProp('baelz_chaos_brazier', pd.cx + 3, pd.cy);
          } else if (pd.i === 0) {
            addProp('baelz_dice_altar', pd.cx, pd.cy);
            addProp('promise_treasury_coffer', pd.cx - 3, pd.cy);
            addProp('promise_treasury_coffer', pd.cx + 3, pd.cy);
          } else if (pd.i === 4 || pd.i === 5) {
            addProp(pd.i === 5 ? 'bloom_gloom_shrine' : 'irys_crystal_pillar', pd.cx, pd.cy);
            addProp('nephilim_brazier', pd.cx - 2, pd.cy + 1);
          } else {
            addProp(pd.i === 1 ? 'boros_clock_shrine' : 'kronii_clock_monolith', pd.cx, pd.cy);
            addProp('chrono_gear_brazier', pd.cx + 2, pd.cy + 1);
          }
        });

        addProp('promise_floor_mosaic', cx, cy + 3, { flat: true });
        addProp('promise_rune_shrine', cx, cy);
        addProp('baelz_statue', cx, cy - 4);
        addProp('irys_statue', cx - 5, cy - 1);
        addProp('kronii_statue', cx + 5, cy - 1);
        addProp('baelz_dice_altar', cx - 6, cy + 3);
        addProp('baelz_dice_altar', cx + 6, cy + 3);
        addProp('baelz_chaos_brazier', cx - 4, cy - 4);
        addProp('baelz_chaos_brazier', cx + 4, cy - 4);
        addProp('baelz_chaos_brazier', cx - 3, cy + 4);
        addProp('baelz_chaos_brazier', cx + 3, cy + 4);

        const sPod = pods[3];
        roomCount = 11;
        spawn = { x: sPod.cx, y: sPod.cy + 2 };
        mainFocus = { x: cx, y: cy };
        altFocus = { x: sPod.cx, y: sPod.cy };
        goals.push({ x: cx, y: cy });
      }

      // -----------------------------------------------------------------------
      // 3F ARCHETYPE 3: baelz_comet_maelstrom — TWIN SPIRAL GALAXY ARMS INTO CHAOS SINGULARITY!
      // -----------------------------------------------------------------------
      else {
        // Swirling Cosmic Starwater (West) & Chrono-Moat (East) Vortex Backdrop!
        fillOrganic(cx, cy, 35, 30, MOAT, 0.08, 4, 0.5);
        for (let y = 5; y <= h - 6; y++) {
          for (let x = 5; x < cx; x++) {
            if (get(x, y) === MOAT) set(x, y, STARWATER);
          }
        }

        // Twin Grand Interlocking Spiral Galaxy Arms spiraling inward from West/East to Center!
        const armA = [], armB = [];
        for (let i = 0; i <= 70; i++) {
          const t = i / 70;
          const a1 = Math.PI + t * Math.PI * 2.1;
          const a2 = t * Math.PI * 2.1;
          const rx = 31 * (1 - t * 0.72), ry = 26 * (1 - t * 0.72);
          armA.push([cx + Math.cos(a1) * rx, cy + Math.sin(a1) * ry]);
          armB.push([cx + Math.cos(a2) * rx, cy + Math.sin(a2) * ry]);
        }
        carveRibbon(armA, 4.2, FLOOR, false);
        carveRibbon(armB, 4.2, FLOOR, false);
        carveRibbon(armA, 3.0, PLAZA, false);
        carveRibbon(armB, 3.0, PLAZA, false);
        carveRibbon(armA, 1.0, WALK, false);
        carveRibbon(armB, 1.0, WALK, false);

        // 4 Star-Cluster Waypoint Rotundas along the Twin Galaxy Arms + Radial Shortcut Bridges!
        const wayNodes = [armA[4], armA[26], armB[4], armB[26]];
        wayNodes.forEach(([wx, wy], i) => {
          const ix = Math.round(wx), iy = Math.round(wy);
          fillEllipse(ix, iy, 5.5, 4.8, DIAMOND);
          carveRibbon([[ix, iy], [cx, cy]], 1.2, null, true);
          goals.push({ x: ix, y: iy });
          if (i < 2) {
            addProp(i === 0 ? 'bloom_gloom_shrine' : 'irys_crystal_pillar', ix, iy);
            addProp('nephilim_brazier', ix - 2, iy);
          } else {
            addProp(i === 2 ? 'boros_clock_shrine' : 'kronii_clock_monolith', ix, iy);
            addProp('chrono_gear_brazier', ix + 2, iy);
          }
        });

        // South Comet Tail Entry Gatehouse
        const sGate = carveRotunda(cx, h - 9, 8.2, 4.8, PLAZA);
        carveRibbon([[sGate.cx, sGate.cy], [cx, cy]], 1.8, WALK, true);
        addProp('pan_exit_portal', sGate.cx, sGate.cy);
        addProp('baelz_chaos_brazier', sGate.cx - 4, sGate.cy);
        addProp('baelz_chaos_brazier', sGate.cx + 4, sGate.cy);

        // Central Circular Singularity Chaos Sanctum!
        fillEllipse(cx, cy, 12.2, 10.4, WALL);
        fillEllipse(cx, cy, 10.8, 9.0, DIAMOND);
        fillRect(cx - 1, cy - 9, cx + 1, cy + 9, WALK);
        fillRect(cx - 10, cy - 1, cx + 10, cy + 1, WALK);
        placeHorizGate(cx, cy - 10, true, WALK);
        placeHorizGate(cx, cy + 10, true, WALK);
        placeVertGate(cx - 11, cy, true, WALK);
        placeVertGate(cx + 11, cy, true, WALK);
        decorateCurvedGlass(cx - 13, cy - 11, cx + 13, cy + 11);

        addProp('promise_floor_mosaic', cx, cy + 3, { flat: true });
        addProp('promise_rune_shrine', cx, cy);
        addProp('baelz_statue', cx, cy - 4);
        addProp('irys_statue', cx - 5, cy - 1);
        addProp('kronii_statue', cx + 5, cy - 1);
        addProp('baelz_dice_altar', cx - 6, cy + 3);
        addProp('baelz_dice_altar', cx + 6, cy + 3);
        addProp('baelz_chaos_brazier', cx - 4, cy - 4);
        addProp('baelz_chaos_brazier', cx + 4, cy - 4);
        addProp('baelz_chaos_brazier', cx - 3, cy + 4);
        addProp('baelz_chaos_brazier', cx + 3, cy + 4);

        roomCount = 10;
        spawn = { x: sGate.cx, y: sGate.cy + 2 };
        mainFocus = { x: cx, y: cy };
        altFocus = { x: sGate.cx, y: sGate.cy };
        goals.push({ x: cx, y: cy }, { x: sGate.cx, y: sGate.cy });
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
