// EN Pandemonium III — EN Justice: The Ivory & Scarlet Court (1-3F · FULL 80x70 · 1 Rune · 10/10 GRAND FINALE!)
// Organic, Flowing, Curved European Renaissance / Chase-Circuit / Baroque Royal Architecture:
//   ZERO boxy rectangular grids, ZERO cramped BSP cubicles, ZERO octagonal moat donuts, ZERO dark-purple floors, ZERO water-vs-lava splits!
//   - 1F Raora Panthera (Sunlit Florentine Marble Lagoon & Curved Galleries):
//       venetian_lagoon_archipelago — Organic curved Venetian azure lagoon with 8 rounded marble piazza islands & winding arched bridges
//       florentine_crescent_gallery — Twin sweeping semicircular amphitheater museum arcs wrapping a curved terraced fountain garden
//       god_eyes_stained_basilica   — Sweeping almond-eye curved cathedral with teardrop water bays & arched oval fresco nave
//   - 2F Gigi Murin (Warm Sandstone & Brass Organic Chase Circuits):
//       gremlin_figure8_circuit     — 100% pure flowing Figure-8 raceway loops, curved oval pit-stop pods & central circular overpass
//       gremlin_spiral_gauntlet     — Sweeping Nautilus spiral chase canyon weaving around a jagged winding magma river
//       gremlin_crater_pinball      — Organic curved pinball crater arena with rounded bumper pods, crescent lava hazards & corner bonus bubbles
//   - 3F EN Justice Pan:$ (Radiant White-Marble & Velvet-Crimson Curved Baroque Royal Palaces · 4 SD Statues + Justice Rune):
//       justice_baroque_cathedral   — Curved Baroque Trefoil Cathedral (3 rounded apse rotundas) & sweeping crescent sapphire reflecting pools
//       scarlet_rose_blossom        — True blooming 6-Petal Tudor Rose Palace (6 rounded floral chambers radiating around a circular Rose Sanctum)
//       thorn_winding_citadel       — Organic curved Briar-Wall & Winding Lava-Canyon Siege Fortress leading up to a curved Spearhead Sanctum
window.HoloEnJustice = (() => {
  const WALL = 0, FLOOR = 1, PLAZA = 2, WALK = 3, DIAMOND = 4, GLASS = 5, DOOR = 6, MOAT = 7, LAVA = 8, BRIDGE = 9;

  const FLOOR_ARCHETYPES = {
    1: [
      { id: 'venetian_lagoon_archipelago', label: '베네치아 석호 군도 & 8개 원형 대리석 섬 (80×70 · Lagoon Islands)' },
      { id: 'florentine_crescent_gallery', label: '피렌체 초승달 원형극장 화랑 & 곡선 분수정원 (80×70 · Crescent Arc)' },
      { id: 'god_eyes_stained_basilica', label: '신의 눈(God Eyes) 타원 홍채 대성당 & 눈물 석호 (80×70 · Eye Basilica)' },
    ],
    2: [
      { id: 'gremlin_figure8_circuit', label: '그렘린 순수 곡선 8자 고속 추격 서킷 (80×70 · Pure Figure-8)' },
      { id: 'gremlin_spiral_gauntlet', label: '그렘린 나우틸러스 나선 미궁 & 용암 협곡 (80×70 · Spiral Canyon)' },
      { id: 'gremlin_crater_pinball', label: '그렘린 원형 분화구 핀볼 아레나 & 범퍼 군도 (80×70 · Crater Pinball)' },
    ],
    3: [
      { id: 'justice_baroque_cathedral', label: '바로크 3엽 원형 백아 대성당 & 초승달 수로 (80×70 · Baroque Trefoil · 1룬)' },
      { id: 'scarlet_rose_blossom', label: '진홍 튜더 장미 만개 6화판 원형 궁전 (80×70 · Blooming Rose · 1룬)' },
      { id: 'thorn_winding_citadel', label: '가시넝쿨 곡선 용암협곡 요새 & 창끝 성소 (80×70 · Briar Citadel · 1룬)' },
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
    // Organic wobbly blob (smooth harmonic noise, zero straight box edges!)
    const fillOrganic = (cx0, cy0, rx, ry, t, amp = 0.14, freq = 5, phase = 0) => {
      for (let y = Math.floor(cy0 - ry * (1 + amp + 0.1)); y <= Math.ceil(cy0 + ry * (1 + amp + 0.1)); y++) {
        for (let x = Math.floor(cx0 - rx * (1 + amp + 0.1)); x <= Math.ceil(cx0 + rx * (1 + amp + 0.1)); x++) {
          if (!inB(x, y)) continue;
          const dx = (x - cx0) / rx, dy = (y - cy0) / ry;
          const ang = Math.atan2(dy, dx);
          const rad = Math.hypot(dx, dy);
          const limit = 1.0 + amp * Math.sin(ang * freq + phase) + (amp * 0.5) * Math.cos(ang * (freq - 2) - phase * 1.3);
          if (rad <= limit) set(x, y, t);
        }
      }
    };
    // Carve a sweeping curved ribbon/road/bridge along a polyline or curve!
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
    // Carve an arched elliptical pavilion with crisp stone rim & stained-glass alcoves!
    const carveRotunda = (rx0, ry0, radX, radY, floorTile = PLAZA, opts = {}) => {
      fillEllipse(rx0, ry0, radX + 1.4, radY + 1.4, WALL);
      fillEllipse(rx0, ry0, radX, radY, FLOOR);
      if (radX >= 5 && radY >= 5) fillEllipse(rx0, ry0, radX - 1.3, radY - 1.3, floorTile);
      else fillEllipse(rx0, ry0, radX, radY, floorTile);
      if (opts.glassRing) {
        for (const [gx, gy] of [[rx0 - 2, ry0 - radY], [rx0 + 2, ry0 - radY], [rx0 - 2, ry0 + radY], [rx0 + 2, ry0 + radY]]) {
          if (get(Math.round(gx), Math.round(gy)) === WALL) set(Math.round(gx), Math.round(gy), GLASS);
        }
      }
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

    // Place curved ring of stained-glass gallery windows along a rotunda's straight wall runs
    const decorateCurvedGlass = (x0, y0, x1, y1) => {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          if (get(x, y) !== WALL) continue;
          const hRun = get(x - 1, y) === WALL && get(x + 1, y) === WALL && !isBarrier(get(x, y - 1)) && !isBarrier(get(x, y + 1));
          const vRun = get(x, y - 1) === WALL && get(x, y + 1) === WALL && !isBarrier(get(x - 1, y)) && !isBarrier(get(x + 1, y));
          if ((hRun && ((x + y) % 3 === 0)) || (vRun && ((x + y) % 3 === 0))) {
            set(x, y, GLASS);
          }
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
    // FLOOR 1: RAORA PANTHERA — SUNLIT FLORENTINE MARBLE LAGOONS & CURVED ARCADES
    // =========================================================================
    if (fl === 1) {
      // -----------------------------------------------------------------------
      // 1F ARCHETYPE 1: venetian_lagoon_archipelago — SHIMMERING LAGOON & 8 ROUNDED MARBLE ISLANDS!
      // -----------------------------------------------------------------------
      if (arch === 'venetian_lagoon_archipelago') {
        const phase = rng() * Math.PI * 2;
        // Vast Organic Venetian Azure Lagoon filling a curving natural coastline (ZERO outer rectangle!)
        fillOrganic(cx, cy, 34, 29, MOAT, 0.10, 4, phase);

        // 7 Organic Rounded Marble Piazza Islands orbiting Raora's Central Grand Rotunda Island!
        const islands = [];
        const islandSpecs = [
          { ang: -Math.PI * 0.85, distX: 25, distY: 20, rx: 8.5, ry: 7.0, ft: PLAZA },
          { ang: -Math.PI * 0.50, distX: 24, distY: 21, rx: 9.0, ry: 6.5, ft: DIAMOND },
          { ang: -Math.PI * 0.15, distX: 25, distY: 20, rx: 8.5, ry: 7.0, ft: PLAZA },
          { ang:  Math.PI * 0.15, distX: 25, distY: 20, rx: 8.5, ry: 7.0, ft: PLAZA },
          { ang:  Math.PI * 0.50, distX: 24, distY: 21, rx: 9.0, ry: 6.5, ft: PLAZA },
          { ang:  Math.PI * 0.85, distX: 25, distY: 20, rx: 8.5, ry: 7.0, ft: DIAMOND },
          { ang:  Math.PI * 1.00, distX: 28, distY: 18, rx: 7.5, ry: 6.5, ft: PLAZA },
          { ang:  0.00,           distX: 28, distY: 18, rx: 7.5, ry: 6.5, ft: PLAZA },
        ];
        // Clean outer stone harbor ring & curved waterfront plazas
        islandSpecs.forEach((sp, idx) => {
          const jx = rInt(-1, 1), jy = rInt(-1, 1);
          const ix = Math.max(11, Math.min(w - 12, Math.round(cx + Math.cos(sp.ang) * sp.distX + jx)));
          const iy = Math.max(10, Math.min(h - 11, Math.round(cy + Math.sin(sp.ang) * sp.distY + jy)));
          fillOrganic(ix, iy, sp.rx, sp.ry, FLOOR, 0.12, 3, phase + idx);
          fillOrganic(ix, iy, sp.rx - 1.5, sp.ry - 1.4, sp.ft, 0.10, 3, phase + idx);
          // Graceful small arched marble pavilion wall arc on the far outer side of each island
          if (idx % 2 === 0) {
            fillEllipse(ix, iy, 3.2, 2.6, DIAMOND);
          }
          islands.push({ cx: ix, cy: iy, rx: sp.rx, ry: sp.ry });
        });

        // Winding Curved Ponte Vecchio Bridges looping around the Archipelago & radiating to Center!
        for (let i = 0; i < islands.length; i++) {
          const a = islands[i];
          const b = islands[(i + 1) % islands.length];
          const mx = (a.cx + b.cx) / 2 + (a.cx + b.cx - 2 * cx) * 0.08;
          const my = (a.cy + b.cy) / 2 + (a.cy + b.cy - 2 * cy) * 0.08;
          carveRibbon([[a.cx, a.cy], [mx, my], [b.cx, b.cy]], 1.4, null, true);
        }
        // 4 Grand Arched Bridges from Cardinal Islands straight into Raora's Central Palazzo Island!
        for (const idx of [1, 4, 6, 7]) {
          const isl = islands[idx];
          carveRibbon([[isl.cx, isl.cy], [cx, cy]], 1.7, WALK, true);
        }

        // Raora's Central Curved Marble Rotunda Island (True Smooth Oval, ZERO corners!)
        fillEllipse(cx, cy, 12.2, 10.2, WALL);
        fillEllipse(cx, cy, 10.8, 8.8, FLOOR);
        fillEllipse(cx, cy, 9.5, 7.6, DIAMOND);
        fillRect(cx - 1, cy - 8, cx + 1, cy + 8, WALK);
        fillRect(cx - 9, cy - 1, cx + 9, cy + 1, WALK);
        // Clean cardinal arched doorways on the Rotunda
        for (const [gx, gy, vert] of [[cx, cy - 10, false], [cx, cy + 10, false], [cx - 11, cy, true], [cx + 11, cy, true]]) {
          if (vert) {
            fillRect(gx - 2, gy - 1, gx + 2, gy + 1, WALK);
            placeVertGate(gx, gy, true, WALK);
          } else {
            fillRect(gx - 1, gy - 2, gx + 1, gy + 2, WALK);
            placeHorizGate(gx, gy, true, WALK);
          }
        }
        decorateCurvedGlass(cx - 12, cy - 10, cx + 12, cy + 10);

        // Raora Masterpiece Props inside Central Rotunda
        addProp('justice_floor_mosaic', cx, cy + 3, { flat: true });
        addProp('raora_statue', cx, cy - 2);
        addProp('chattini_easel_shrine', cx - 5, cy + 1);
        addProp('chattini_easel_shrine', cx + 5, cy + 1);
        addProp('raora_canvas_pillar', cx - 5, cy - 3);
        addProp('raora_canvas_pillar', cx + 5, cy - 3);
        addProp('raora_rose_brazier', cx - 3, cy + 4);
        addProp('raora_rose_brazier', cx + 3, cy + 4);

        // Populate the 8 Orbiting Marble Islands
        const rStart = islands[4]; // South Grand Harbor Island
        const rNext = islands[1];  // North Gallery Island
        addProp('pan_exit_portal', rStart.cx, rStart.cy);
        addProp('raora_rose_brazier', rStart.cx - 3, rStart.cy);
        addProp('raora_rose_brazier', rStart.cx + 3, rStart.cy);
        addProp('pan_transit_portal', rNext.cx, rNext.cy);
        addProp('raora_canvas_pillar', rNext.cx - 3, rNext.cy);
        addProp('raora_canvas_pillar', rNext.cx + 3, rNext.cy);

        islands.forEach((isl, i) => {
          goals.push({ x: isl.cx, y: isl.cy });
          if (isl === rStart || isl === rNext) return;
          if (i % 3 === 0) addProp('chattini_easel_shrine', isl.cx, isl.cy);
          else if (i % 3 === 1) addProp('raora_canvas_pillar', isl.cx, isl.cy);
          else addProp('justice_treasury_coffer', isl.cx, isl.cy);
          addProp('raora_rose_brazier', isl.cx - 3, isl.cy + 1);
          addProp('raora_rose_brazier', isl.cx + 3, isl.cy - 1);
        });

        roomCount = 10;
        spawn = { x: rStart.cx, y: rStart.cy + 2 };
        mainFocus = { x: cx, y: cy };
        altFocus = { x: rNext.cx, y: rNext.cy };
        goals.push({ x: cx, y: cy });
      }

      // -----------------------------------------------------------------------
      // 1F ARCHETYPE 2: florentine_crescent_gallery — SWEEPING AMPHITHEATER ARCS & FOUNTAIN GARDEN!
      // -----------------------------------------------------------------------
      else if (arch === 'florentine_crescent_gallery') {
        const arcCy = 44;
        // Giant Concentric Semicircular Renaissance Amphitheater Museum Arcs!
        for (let y = 5; y <= h - 6; y++) {
          for (let x = 5; x <= w - 6; x++) {
            const dx = (x - cx) / 34, dy = (y - arcCy) / 34;
            const r = Math.hypot(dx, dy);
            const ang = Math.atan2(y - arcCy, x - cx);
            // Upper symmetric 210-degree sweeping amphitheater fan!
            if (ang <= 0.26 || ang >= Math.PI - 0.26) {
              if (r <= 1.02 && r >= 0.76) set(x, y, PLAZA);       // Outer Grand Crescent Gallery
              else if (r < 0.76 && r >= 0.68) set(x, y, WALL);    // Curved Stained-Glass Arcade Wall
              else if (r < 0.68 && r >= 0.44) set(x, y, FLOOR);   // Inner Curved Promenade
              else if (r < 0.44 && r >= 0.24) set(x, y, MOAT);    // Sweeping Crescent Reflection Lagoon!
            }
          }
        }
        // Central Curved Semicircular Garden Stage facing the Amphitheater!
        fillEllipse(cx, arcCy + 4, 15, 11, FLOOR);
        fillEllipse(cx, arcCy + 4, 13, 9, DIAMOND);

        // 5 Radial Stained-Glass Exhibition Alcoves & Bridges slicing through the Amphitheater!
        const radAngles = [-Math.PI * 0.88, -Math.PI * 0.68, -Math.PI * 0.50, -Math.PI * 0.32, -Math.PI * 0.12];
        const alcovePts = [];
        for (const a of radAngles) {
          const ox = Math.round(cx + Math.cos(a) * 30);
          const oy = Math.round(arcCy + Math.sin(a) * 30);
          const ix = Math.round(cx + Math.cos(a) * 18);
          const iy = Math.round(arcCy + Math.sin(a) * 18);
          const tx = Math.round(cx + Math.cos(a) * 8);
          const ty = Math.round(arcCy + Math.sin(a) * 8);
          // Curved dome alcove on the outer rim
          fillEllipse(ox, oy, 5.5, 5.0, DIAMOND);
          carveRibbon([[ox, oy], [ix, iy], [tx, ty]], 1.5, WALK, true);
          alcovePts.push({ x: ox, y: oy });
          goals.push({ x: ox, y: oy }, { x: ix, y: iy });
        }
        // Smooth circular South Entrance Terrace
        fillEllipse(cx, h - 9, 10, 6, PLAZA);
        carveRibbon([[cx, h - 9], [cx, arcCy + 4]], 2.0, WALK, true);
        decorateCurvedGlass(8, 8, w - 9, h - 14);

        // Raora Grand Stage Props
        addProp('justice_floor_mosaic', cx, arcCy + 6, { flat: true });
        addProp('raora_statue', cx, arcCy + 1);
        addProp('chattini_easel_shrine', cx - 6, arcCy + 3);
        addProp('chattini_easel_shrine', cx + 6, arcCy + 3);
        addProp('raora_canvas_pillar', cx - 8, arcCy + 7);
        addProp('raora_canvas_pillar', cx + 8, arcCy + 7);
        addProp('raora_rose_brazier', cx - 4, arcCy + 8);
        addProp('raora_rose_brazier', cx + 4, arcCy + 8);

        addProp('pan_exit_portal', cx, h - 9);
        addProp('raora_rose_brazier', cx - 4, h - 9);
        addProp('raora_rose_brazier', cx + 4, h - 9);
        addProp('pan_transit_portal', alcovePts[2].x, alcovePts[2].y);
        alcovePts.forEach((pt, idx) => {
          if (idx === 2) return;
          addProp(idx % 2 === 0 ? 'chattini_easel_shrine' : 'justice_treasury_coffer', pt.x, pt.y);
          addProp('raora_canvas_pillar', pt.x - 2, pt.y + 1);
        });

        roomCount = 11;
        spawn = { x: cx, y: h - 7 };
        mainFocus = { x: cx, y: arcCy + 3 };
        altFocus = { x: alcovePts[2].x, y: alcovePts[2].y };
        goals.push({ x: cx, y: arcCy + 4 }, { x: cx, y: h - 9 });
      }

      // -----------------------------------------------------------------------
      // 1F ARCHETYPE 3: god_eyes_stained_basilica — ALMOND-EYE CATHEDRAL & TEARDROP LAGOONS!
      // -----------------------------------------------------------------------
      else {
        // True Curved Vesica Piscis (Almond Eye) Outer Cathedral Shell — ZERO straight walls!
        for (let y = 4; y <= h - 5; y++) {
          for (let x = 4; x <= w - 5; x++) {
            const topArc = Math.hypot((x - cx) / 37, (y - (cy + 15)) / 41) <= 1.0;
            const botArc = Math.hypot((x - cx) / 37, (y - (cy - 15)) / 41) <= 1.0;
            if (topArc && botArc) set(x, y, FLOOR);
            const topIn = Math.hypot((x - cx) / 34, (y - (cy + 15)) / 38) <= 1.0;
            const botIn = Math.hypot((x - cx) / 34, (y - (cy - 15)) / 38) <= 1.0;
            if (topIn && botIn) set(x, y, PLAZA);
          }
        }
        // Twin Curved Teardrop Sapphire Bays inside the West & East corners of the Eye!
        fillOrganic(19, cy, 7.5, 6.5, MOAT, 0.10, 3, 0.4);
        fillOrganic(w - 20, cy, 7.5, 6.5, MOAT, 0.10, 3, 2.5);
        // Sculpted Island Plinths inside both Teardrop Bays + Bridges
        for (const bx of [19, w - 20]) {
          fillEllipse(bx, cy, 3.0, 2.5, DIAMOND);
          carveRibbon([[bx - 9, cy], [bx + 9, cy]], 1.3, WALK, true);
          carveRibbon([[bx, cy - 8], [bx, cy + 8]], 1.2, null, true);
          addProp('chattini_easel_shrine', bx, cy);
          goals.push({ x: bx, y: cy });
        }

        // Smooth Circular Iris Canal & Pupil Rotunda (True Circles, NOT octagons!)
        fillEllipse(cx, cy, 15.2, 13.0, MOAT);
        fillEllipse(cx, cy, 11.4, 9.6, WALL);
        fillEllipse(cx, cy, 10.0, 8.2, DIAMOND);
        fillRect(cx - 1, cy - 16, cx + 1, cy + 16, WALK);
        fillRect(cx - 17, cy - 1, cx + 17, cy + 1, WALK);
        // Restore bridges cleanly over the circular iris canal
        for (let y = cy - 15; y <= cy + 15; y++) {
          for (let x = cx - 16; x <= cx + 16; x++) {
            const nr = Math.hypot((x - cx) / 15.2, (y - cy) / 13.0);
            const ir = Math.hypot((x - cx) / 11.4, (y - cy) / 9.6);
            if (nr <= 1.0 && ir > 1.0 && (Math.abs(x - cx) <= 1 || Math.abs(y - cy) <= 1)) {
              set(x, y, BRIDGE);
            }
          }
        }
        placeHorizGate(cx, cy - 9, true, WALK);
        placeHorizGate(cx, cy + 9, true, WALK);
        placeVertGate(cx - 11, cy, true, WALK);
        placeVertGate(cx + 11, cy, true, WALK);
        decorateCurvedGlass(cx - 12, cy - 10, cx + 12, cy + 10);

        // Curved North & South Eyelid Gallery Alcoves
        const nAlc = carveRotunda(cx, 12, 7.5, 4.5, DIAMOND);
        const sAlc = carveRotunda(cx, h - 13, 7.5, 4.5, DIAMOND);
        carveRibbon([[cx, 12], [cx, cy - 10]], 1.5, WALK, true);
        carveRibbon([[cx, h - 13], [cx, cy + 10]], 1.5, WALK, true);
        addProp('justice_treasury_coffer', nAlc.cx, nAlc.cy);
        addProp('raora_canvas_pillar', sAlc.cx, sAlc.cy);
        goals.push({ x: nAlc.cx, y: nAlc.cy }, { x: sAlc.cx, y: sAlc.cy });

        addProp('justice_floor_mosaic', cx, cy + 3, { flat: true });
        addProp('raora_statue', cx, cy - 2);
        addProp('chattini_easel_shrine', cx - 5, cy + 1);
        addProp('chattini_easel_shrine', cx + 5, cy + 1);
        addProp('raora_canvas_pillar', cx - 5, cy - 3);
        addProp('raora_canvas_pillar', cx + 5, cy - 3);
        addProp('raora_rose_brazier', cx - 3, cy + 4);
        addProp('raora_rose_brazier', cx + 3, cy + 4);

        addProp('pan_exit_portal', 10, cy);
        addProp('pan_transit_portal', w - 11, cy);
        addProp('raora_rose_brazier', 12, cy - 3);
        addProp('raora_rose_brazier', w - 13, cy - 3);

        roomCount = 9;
        spawn = { x: 11, y: cy + 1 };
        mainFocus = { x: cx, y: cy };
        altFocus = { x: w - 11, y: cy };
        goals.push({ x: cx, y: cy }, { x: 10, y: cy }, { x: w - 11, y: cy });
      }
    }

    // =========================================================================
    // FLOOR 2: GIGI MURIN — WARM SANDSTONE & BRASS ORGANIC CHASE CIRCUITS
    // =========================================================================
    else if (fl === 2) {
      // -----------------------------------------------------------------------
      // 2F ARCHETYPE 1: gremlin_figure8_circuit — 100% PURE FLOWING FIGURE-8 RACEWAY!
      // -----------------------------------------------------------------------
      if (arch === 'gremlin_figure8_circuit') {
        const wCx = 21, eCx = 59;
        // Two Giant Sweeping Oval Racing Loops forming a pure Figure-8 (ZERO square boxes!)
        fillEllipse(wCx, cy, 18.5, 26.5, FLOOR);
        fillEllipse(eCx, cy, 18.5, 26.5, FLOOR);
        fillEllipse(wCx, cy, 16.2, 23.5, PLAZA);
        fillEllipse(eCx, cy, 16.2, 23.5, PLAZA);

        // Sunken Curved Magma Infield Bowls inside Both Loops
        fillEllipse(wCx - 1, cy, 9.2, 14.2, LAVA);
        fillEllipse(eCx + 1, cy, 9.2, 14.2, LAVA);

        // Rounded Circular Pit-Stop Trophy Islands inside Both Magma Infields + Shortcut Bridges!
        for (const icx of [wCx - 1, eCx + 1]) {
          fillRect(icx - 1, cy - 15, icx + 1, cy + 15, BRIDGE);
          fillRect(icx - 10, cy - 1, icx + 10, cy + 1, BRIDGE);
          fillEllipse(icx, cy, 4.2, 4.0, DIAMOND);
          addProp('grem_gauntlet_shrine', icx, cy - 1);
          addProp('justice_treasury_coffer', icx, cy + 2);
          addProp('gigi_amber_brazier', icx - 2, cy);
          addProp('gigi_amber_brazier', icx + 2, cy);
          goals.push({ x: icx, y: cy });
        }

        // 4 Curved Oval Pit-Stop Pods tucked organically along the outer Figure-8 bends!
        const podPts = [
          [14, 10], [w - 15, 10], [14, h - 11], [w - 15, h - 11],
        ];
        podPts.forEach(([px, py], i) => {
          carveRotunda(px, py, 6.2, 4.8, DIAMOND);
          carveRibbon([[px, py], [px < cx ? wCx : eCx, py < cy ? 16 : h - 17]], 1.8, WALK, true);
          addProp(i % 2 === 0 ? 'gigi_chase_beacon' : 'justice_treasury_coffer', px, py);
          addProp('gigi_amber_brazier', px - 3, py);
          addProp('gigi_amber_brazier', px + 3, py);
          goals.push({ x: px, y: py });
        });

        // Curved Oval South Starting Grid & North Checkered Flag Paddock!
        const sGrid = carveRotunda(cx, h - 9, 9.0, 5.2, PLAZA);
        const nGrid = carveRotunda(cx, 8, 9.0, 5.2, DIAMOND);
        carveRibbon([[sGrid.cx - 7, sGrid.cy], [wCx, h - 13]], 2.0, WALK, true);
        carveRibbon([[sGrid.cx + 7, sGrid.cy], [eCx, h - 13]], 2.0, WALK, true);
        carveRibbon([[nGrid.cx - 7, nGrid.cy], [wCx, 12]], 2.0, WALK, true);
        carveRibbon([[nGrid.cx + 7, nGrid.cy], [eCx, 12]], 2.0, WALK, true);

        // Central Circular Overpass Winner's Arena (True Smooth Ellipse, ZERO boxy corners!)
        fillEllipse(cx, cy, 10.6, 9.6, WALL);
        fillEllipse(cx, cy, 9.2, 8.2, DIAMOND);
        fillRect(cx - 1, 13, cx + 1, h - 14, WALK);
        fillRect(cx - 10, cy - 1, cx + 10, cy + 1, WALK);
        placeHorizGate(cx, cy - 9, true, WALK);
        placeHorizGate(cx, cy + 9, true, WALK);
        placeVertGate(cx - 10, cy, true, WALK);
        placeVertGate(cx + 10, cy, true, WALK);
        decorateCurvedGlass(cx - 11, cy - 10, cx + 11, cy + 10);

        addProp('justice_floor_mosaic', cx, cy + 3, { flat: true });
        addProp('gigi_statue', cx, cy - 2);
        addProp('grem_gauntlet_shrine', cx - 5, cy + 1);
        addProp('grem_gauntlet_shrine', cx + 5, cy + 1);
        addProp('gigi_chase_beacon', cx - 5, cy - 3);
        addProp('gigi_chase_beacon', cx + 5, cy - 3);
        addProp('gigi_amber_brazier', cx - 3, cy + 4);
        addProp('gigi_amber_brazier', cx + 3, cy + 4);

        addProp('pan_exit_portal', sGrid.cx, sGrid.cy);
        addProp('gigi_amber_brazier', sGrid.cx - 4, sGrid.cy);
        addProp('gigi_amber_brazier', sGrid.cx + 4, sGrid.cy);
        addProp('pan_transit_portal', nGrid.cx, nGrid.cy);
        addProp('gigi_chase_beacon', nGrid.cx - 4, nGrid.cy);
        addProp('gigi_chase_beacon', nGrid.cx + 4, nGrid.cy);

        for (const pt of [[7, 26], [7, 44], [72, 26], [72, 44]]) {
          addProp('gigi_chase_beacon', pt[0], pt[1]);
        }

        roomCount = 10;
        spawn = { x: sGrid.cx, y: sGrid.cy + 2 };
        mainFocus = { x: cx, y: cy };
        altFocus = { x: nGrid.cx, y: nGrid.cy };
        goals.push({ x: cx, y: cy }, { x: sGrid.cx, y: sGrid.cy }, { x: nGrid.cx, y: nGrid.cy });
      }

      // -----------------------------------------------------------------------
      // 2F ARCHETYPE 2: gremlin_spiral_gauntlet — NAUTILUS SPIRAL CANYON & WINDING MAGMA RIVER!
      // -----------------------------------------------------------------------
      else if (arch === 'gremlin_spiral_gauntlet') {
        const dir = rng() < 0.5 ? 1 : -1;
        // Organic Outer Crater Canyon filled with Molten Lava Gorge!
        fillOrganic(cx, cy, 35, 30, LAVA, 0.08, 5, rng() * 6);

        // Carve a Giant Sweeping 2-Turn Nautilus Spiral Sandstone-Brass Road Winding from Outer Rim to Center!
        const spiralPts = [];
        const totalSteps = 120;
        for (let i = 0; i <= totalSteps; i++) {
          const t = i / totalSteps; // 0 = outer rim, 1 = center
          const ang = dir * (t * Math.PI * 3.7 + 0.4);
          const rx = 31 * (1 - t * 0.86);
          const ry = 26 * (1 - t * 0.86);
          spiralPts.push([cx + Math.cos(ang) * rx, cy + Math.sin(ang) * ry]);
        }
        // Wide Sandstone Canyon Track along the Nautilus Spiral!
        carveRibbon(spiralPts, 3.6, FLOOR, false);
        carveRibbon(spiralPts, 2.4, PLAZA, false);
        carveRibbon(spiralPts, 0.9, WALK, false);

        // 6 Rounded Ambush & Shortcut Waypoint Islands along the Spiral Curves!
        const wayIdxs = [6, 26, 48, 70, 92];
        const wayPts = [];
        wayIdxs.forEach((si, idx) => {
          const [wx, wy] = spiralPts[si];
          const ix = Math.round(wx), iy = Math.round(wy);
          fillEllipse(ix, iy, 5.2, 4.6, DIAMOND);
          wayPts.push({ x: ix, y: iy });
          goals.push({ x: ix, y: iy });
          if (idx > 0 && idx < wayIdxs.length - 1) {
            addProp(idx % 2 === 0 ? 'grem_gauntlet_shrine' : 'justice_treasury_coffer', ix, iy);
            addProp('gigi_amber_brazier', ix - 2, iy);
            addProp('gigi_amber_brazier', ix + 2, iy);
          }
        });

        // 4 Daring Radial Shortcut Jump-Bridges leaping straight across the Spiral Magma Gorge!
        for (const a of [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5]) {
          const ex = cx + Math.cos(a) * 29;
          const ey = cy + Math.sin(a) * 24;
          carveRibbon([[cx, cy], [ex, ey]], 1.1, null, true);
        }

        // Gigi's Central Circular Spiral Core Arena!
        fillEllipse(cx, cy, 10.2, 8.8, WALL);
        fillEllipse(cx, cy, 8.8, 7.5, DIAMOND);
        fillRect(cx - 1, cy - 8, cx + 1, cy + 8, WALK);
        fillRect(cx - 9, cy - 1, cx + 9, cy + 1, WALK);
        placeHorizGate(cx, cy - 8, true, WALK);
        placeHorizGate(cx, cy + 8, true, WALK);
        placeVertGate(cx - 9, cy, true, WALK);
        placeVertGate(cx + 9, cy, true, WALK);
        decorateCurvedGlass(cx - 10, cy - 9, cx + 10, cy + 9);

        addProp('justice_floor_mosaic', cx, cy + 3, { flat: true });
        addProp('gigi_statue', cx, cy - 2);
        addProp('grem_gauntlet_shrine', cx - 5, cy + 1);
        addProp('grem_gauntlet_shrine', cx + 5, cy + 1);
        addProp('gigi_chase_beacon', cx - 4, cy - 3);
        addProp('gigi_chase_beacon', cx + 4, cy - 3);
        addProp('gigi_amber_brazier', cx - 3, cy + 4);
        addProp('gigi_amber_brazier', cx + 3, cy + 4);

        const pStart = wayPts[0];
        const pNext = wayPts[wayPts.length - 1];
        addProp('pan_exit_portal', pStart.x, pStart.y);
        addProp('gigi_amber_brazier', pStart.x - 2, pStart.y);
        addProp('pan_transit_portal', pNext.x, pNext.y);
        addProp('gigi_chase_beacon', pNext.x - 2, pNext.y);

        roomCount = 9;
        spawn = { x: pStart.x, y: pStart.y + 1 };
        mainFocus = { x: cx, y: cy };
        altFocus = { x: pNext.x, y: pNext.y };
        goals.push({ x: cx, y: cy });
      }

      // -----------------------------------------------------------------------
      // 2F ARCHETYPE 3: gremlin_crater_pinball — CURVED PINBALL CRATER & ROUNDED BUMPER PODS!
      // -----------------------------------------------------------------------
      else {
        const phase = rng() * Math.PI * 2;
        // Vast Organic Curved Crater Pinball Bowl (ZERO square outer box!)
        fillOrganic(cx, cy, 35, 30, FLOOR, 0.06, 6, phase);
        fillOrganic(cx, cy, 32, 27, PLAZA, 0.06, 6, phase);

        // Twin Sweeping Crescent Magma Gutters curving along West & East Crater Walls!
        for (let y = 14; y <= h - 15; y++) {
          for (let x = 6; x <= w - 7; x++) {
            const dx = (x - cx) / 31, dy = (y - cy) / 26;
            const r = Math.hypot(dx, dy);
            if (r >= 0.78 && r <= 0.94 && Math.abs(x - cx) >= 18) set(x, y, LAVA);
          }
        }
        // Curved Flipper Launch Bridges leaping over both Magma Gutters!
        for (const fy of [24, 35, 46]) {
          carveRibbon([[8, fy], [19, fy]], 1.4, WALK, true);
          carveRibbon([[w - 20, fy], [w - 9, fy]], 1.4, WALK, true);
        }

        // 4 Rounded Bonus Jackpot Bubble Alcoves around the Crater Rim!
        const bonusPts = [[16, 13], [w - 17, 13], [16, h - 14], [w - 17, h - 14]];
        bonusPts.forEach(([bx, by], i) => {
          carveRotunda(bx, by, 5.8, 4.8, DIAMOND);
          carveRibbon([[bx, by], [cx + (bx < cx ? -10 : 10), cy + (by < cy ? -8 : 8)]], 1.7, WALK, true);
          addProp(i % 2 === 0 ? 'justice_treasury_coffer' : 'grem_gauntlet_shrine', bx, by);
          addProp('gigi_amber_brazier', bx - 2, by);
          addProp('gigi_amber_brazier', bx + 2, by);
          goals.push({ x: bx, y: by });
        });

        // 7 Rounded Circular Stone-and-Glass Pinball Bumper Pods scattered across the Arena!
        const jx = rInt(-1, 1);
        const bumperPods = [
          [26 + jx, 22, 2.8], [54 - jx, 22, 2.8],
          [22, 36, 3.0], [58, 36, 3.0],
          [29 + jx, 48, 2.6], [51 - jx, 48, 2.6],
          [40, 42, 3.2],
        ];
        for (const [bx, by, br] of bumperPods) {
          fillEllipse(bx, by, br, br, WALL);
          fillEllipse(bx, by, br - 1.2, br - 1.2, GLASS);
          addProp('gigi_chase_beacon', bx, Math.round(by - br - 2));
        }
        // Twin Curved Magma Bumper Pockets mid-arena
        fillEllipse(31, 33, 3.2, 2.6, LAVA);
        fillEllipse(49, 33, 3.2, 2.6, LAVA);
        carveRibbon([[27, 33], [35, 33]], 1.0, null, true);
        carveRibbon([[45, 33], [53, 33]], 1.0, null, true);

        // Raised Circular High-Score Stage in Upper Arena!
        fillEllipse(cx, 23, 8.5, 6.2, DIAMOND);
        carveRibbon([[cx, 11], [cx, 58]], 1.6, WALK, true);
        carveRibbon([[24, 23], [56, 23]], 1.3, WALK, true);
        addProp('justice_floor_mosaic', cx, 26, { flat: true });
        addProp('gigi_statue', cx, 21);
        addProp('grem_gauntlet_shrine', cx - 5, 23);
        addProp('grem_gauntlet_shrine', cx + 5, 23);
        addProp('gigi_chase_beacon', cx - 5, 19);
        addProp('gigi_chase_beacon', cx + 5, 19);
        addProp('gigi_amber_brazier', cx - 3, 27);
        addProp('gigi_amber_brazier', cx + 3, 27);

        addProp('pan_exit_portal', cx, 57);
        addProp('gigi_amber_brazier', cx - 4, 57);
        addProp('gigi_amber_brazier', cx + 4, 57);
        addProp('pan_transit_portal', cx, 11);
        addProp('gigi_chase_beacon', cx - 4, 11);
        addProp('gigi_chase_beacon', cx + 4, 11);

        roomCount = 10;
        spawn = { x: cx, y: 59 };
        mainFocus = { x: cx, y: 23 };
        altFocus = { x: cx, y: 54 };
        goals.push({ x: cx, y: 23 }, { x: cx, y: 11 }, { x: cx, y: 57 });
      }
    }

    // =========================================================================
    // FLOOR 3: EN JUSTICE PAN:$ — CURVED BAROQUE WHITE-MARBLE & CRIMSON ROYAL PALACES!
    //   ZERO boxy rectangles, ZERO octagons, ZERO dark-purple, ZERO water-vs-lava split!
    // =========================================================================
    else {
      // -----------------------------------------------------------------------
      // 3F ARCHETYPE 1: justice_baroque_cathedral — CURVED BAROQUE TREFOIL CATHEDRAL & CRESCENT MOATS!
      // -----------------------------------------------------------------------
      if (arch === 'justice_baroque_cathedral') {
        // Grand Curved Outer Baroque Palace Garden & Sweeping Crescent Sapphire Reflecting Pools!
        fillOrganic(cx, cy, 34, 29, FLOOR, 0.08, 4, 0.3);
        fillOrganic(cx, cy, 31, 26, PLAZA, 0.08, 4, 0.3);

        // Twin Sweeping Crescent Sapphire Reflecting Lakes framing the Cathedral Nave (MOAT ONLY!)
        for (let y = 16; y <= 54; y++) {
          for (let x = 18; x <= 62; x++) {
            const nr = Math.hypot((x - cx) / 21, (y - cy) / 18);
            if (nr >= 0.72 && nr <= 0.98 && Math.abs(x - cx) >= 10) set(x, y, MOAT);
          }
        }

        // West Curved Raora Rose-Marble Rotunda Wing & East Curved Gigi Brass Rotunda Wing!
        const wRot = carveRotunda(12, cy, 8.2, 11.5, PLAZA);
        const eRot = carveRotunda(w - 13, cy, 8.2, 11.5, PLAZA);
        const wSubN = carveRotunda(16, 17, 6.2, 5.2, DIAMOND);
        const wSubS = carveRotunda(16, h - 18, 6.2, 5.2, DIAMOND);
        const eSubN = carveRotunda(w - 17, 17, 6.2, 5.2, DIAMOND);
        const eSubS = carveRotunda(w - 17, h - 18, 6.2, 5.2, DIAMOND);
        carveRibbon([[wRot.cx, wRot.cy], [wSubN.cx, wSubN.cy]], 1.8, WALK, true);
        carveRibbon([[wRot.cx, wRot.cy], [wSubS.cx, wSubS.cy]], 1.8, WALK, true);
        carveRibbon([[eRot.cx, eRot.cy], [eSubN.cx, eSubN.cy]], 1.8, WALK, true);
        carveRibbon([[eRot.cx, eRot.cy], [eSubS.cx, eSubS.cy]], 1.8, WALK, true);

        // Sweeping Curved North Royal Promenade linking North Sub-Rotundas!
        const nDome = carveRotunda(cx, 11, 10.5, 5.8, DIAMOND);
        carveRibbon([[wSubN.cx, wSubN.cy], [nDome.cx, nDome.cy], [eSubN.cx, eSubN.cy]], 1.8, WALK, true);
        addProp('thorn_blade_monolith', nDome.cx, nDome.cy);
        addProp('elizabeth_blue_brazier', nDome.cx - 5, nDome.cy);
        addProp('elizabeth_blue_brazier', nDome.cx + 5, nDome.cy);
        goals.push({ x: nDome.cx, y: nDome.cy });

        for (const r of [wRot, wSubN, wSubS]) {
          addProp(r === wRot ? 'chattini_easel_shrine' : 'raora_canvas_pillar', r.cx, r.cy);
          addProp('raora_rose_brazier', r.cx - 3, r.cy);
          addProp('raora_rose_brazier', r.cx + 3, r.cy);
          goals.push({ x: r.cx, y: r.cy });
        }
        for (const r of [eRot, eSubN, eSubS]) {
          addProp(r === eRot ? 'grem_gauntlet_shrine' : 'gigi_chase_beacon', r.cx, r.cy);
          addProp('gigi_amber_brazier', r.cx - 3, r.cy);
          addProp('gigi_amber_brazier', r.cx + 3, r.cy);
          goals.push({ x: r.cx, y: r.cy });
        }

        // Central Baroque Trefoil White-Marble Cathedral (3 overlapping smooth rounded lobes — ZERO rectangles!)
        // Outer shell
        fillEllipse(cx, cy - 6, 12.2, 9.2, WALL);   // Rounded North Royal Apse
        fillEllipse(cx, cy + 5, 11.2, 9.5, WALL);   // Rounded South Nave Lobe
        fillEllipse(cx - 8, cy, 7.5, 6.5, WALL);    // West Transept Apse
        fillEllipse(cx + 8, cy, 7.5, 6.5, WALL);    // East Transept Apse
        // Unified luminous interior
        fillEllipse(cx, cy - 6, 10.8, 7.8, DIAMOND);
        fillEllipse(cx, cy + 5, 9.8, 8.1, PLAZA);
        fillEllipse(cx - 8, cy, 6.1, 5.1, PLAZA);
        fillEllipse(cx + 8, cy, 6.1, 5.1, PLAZA);

        // Sweeping Crimson Velvet Carpet Cross & Arched Bridges across the Crescent Lakes!
        carveRibbon([[wRot.cx, cy], [cx, cy], [eRot.cx, cy]], 1.6, WALK, true);
        carveRibbon([[cx, nDome.cy], [cx, h - 9]], 1.6, WALK, true);
        // Clean cathedral gates at the 4 cardinal apse thresholds
        placeHorizGate(cx, cy - 14, true, WALK);
        placeHorizGate(cx, cy + 14, true, WALK);
        placeVertGate(cx - 15, cy, true, WALK);
        placeVertGate(cx + 15, cy, true, WALK);
        decorateCurvedGlass(cx - 16, cy - 15, cx + 16, cy + 15);

        // Twin Baroque Choir Vaults inside the South Nave curve
        addProp('justice_treasury_coffer', cx - 6, cy + 7);
        addProp('justice_treasury_coffer', cx + 6, cy + 7);
        addProp('elizabeth_blue_brazier', cx - 4, cy + 10);
        addProp('elizabeth_blue_brazier', cx + 4, cy + 10);

        // 4-Member EN Justice Quartet in the Curved Baroque Apse (100% framed in 2x zoom!)
        addProp('justice_floor_mosaic', cx, cy + 2, { flat: true });
        addProp('justice_rune_shrine', cx, cy - 1);
        addProp('elizabeth_statue', cx - 2, cy - 5);
        addProp('cecilia_statue', cx + 2, cy - 5);
        addProp('raora_statue', cx - 5, cy - 1);
        addProp('gigi_statue', cx + 5, cy - 1);
        addProp('chattini_easel_shrine', cx - 7, cy + 2);
        addProp('grem_gauntlet_shrine', cx + 7, cy + 2);
        addProp('rose_flame_shrine', cx - 6, cy - 4);
        addProp('thorn_blade_monolith', cx + 6, cy - 4);
        addProp('elizabeth_blue_brazier', cx - 3, cy + 2);
        addProp('elizabeth_blue_brazier', cx + 3, cy + 2);

        // Curved Oval South Royal Portico Arrival Hall
        const sPort = carveRotunda(cx, h - 9, 8.2, 4.8, PLAZA);
        addProp('pan_exit_portal', sPort.cx, sPort.cy);
        addProp('elizabeth_blue_brazier', sPort.cx - 4, sPort.cy);
        addProp('elizabeth_blue_brazier', sPort.cx + 4, sPort.cy);

        roomCount = 13;
        spawn = { x: sPort.cx, y: sPort.cy + 2 };
        mainFocus = { x: cx, y: cy - 1 };
        altFocus = { x: sPort.cx, y: sPort.cy };
        goals.push({ x: cx, y: cy - 1 }, { x: sPort.cx, y: sPort.cy });
      }

      // -----------------------------------------------------------------------
      // 3F ARCHETYPE 2: scarlet_rose_blossom — TRUE BLOOMING 6-PETAL TUDOR ROSE PALACE!
      // -----------------------------------------------------------------------
      else if (arch === 'scarlet_rose_blossom') {
        // Serene Circular Reflecting Rose-Lake framing the Blooming 6-Petal Palace (100% MOAT ONLY!)
        fillEllipse(cx, cy, 31, 27, MOAT);

        // 6 TRUE ROUNDED ROSE-PETAL CHAMBERS radiating around the Central Circular Rose Sanctum!
        const petals = [];
        for (let i = 0; i < 6; i++) {
          const ang = -Math.PI / 2 + (i * Math.PI) / 3; // N, NE, SE, S, SW, NW
          const px = Math.round(cx + Math.cos(ang) * 23.5);
          const py = Math.round(cy + Math.sin(ang) * 20.5);
          const rx = Math.abs(Math.cos(ang)) > 0.5 ? 10.2 : 9.2;
          const ry = Math.abs(Math.sin(ang)) > 0.5 ? 8.2 : 9.0;
          fillEllipse(px, py, rx + 1.4, ry + 1.4, WALL);
          fillEllipse(px, py, rx, ry, PLAZA);
          fillEllipse(px, py, rx - 2.6, ry - 2.2, DIAMOND);
          petals.push({ cx: px, cy: py, ang, i });
        }

        // Outer Curved Rose-Garland Bridges linking all 6 Petals in a Circular Floral Ring!
        for (let i = 0; i < 6; i++) {
          const a = petals[i], b = petals[(i + 1) % 6];
          const midAng = (a.ang + ((i === 5 ? a.ang + Math.PI / 3 : b.ang))) / 2;
          const mx = cx + Math.cos(midAng) * 25.5;
          const my = cy + Math.sin(midAng) * 22.0;
          carveRibbon([[a.cx, a.cy], [mx, my], [b.cx, b.cy]], 1.5, null, true);
        }
        // 6 Radial Crimson-Carpet Bridges converging from Every Rose Petal into the Central Rose Heart!
        for (const pt of petals) {
          carveRibbon([[pt.cx, pt.cy], [cx, cy]], 1.5, WALK, true);
        }

        // Central Circular White-Marble Scarlet Rose Heart Sanctum (True Smooth Circle!)
        fillEllipse(cx, cy, 12.2, 10.6, WALL);
        fillEllipse(cx, cy, 10.8, 9.2, DIAMOND);
        fillRect(cx - 1, cy - 9, cx + 1, cy + 9, WALK);
        fillRect(cx - 10, cy - 1, cx + 10, cy + 1, WALK);
        placeHorizGate(cx, cy - 10, true, WALK);
        placeHorizGate(cx, cy + 10, true, WALK);
        placeVertGate(cx - 11, cy, true, WALK);
        placeVertGate(cx + 11, cy, true, WALK);
        decorateCurvedGlass(cx - 12, cy - 11, cx + 12, cy + 11);

        // Decorate the 6 Blooming Rose Petals (N=Throne Crest, S=Escape Gate, W=Raora, E=Gigi)
        petals.forEach((pt) => {
          goals.push({ x: pt.cx, y: pt.cy });
          if (pt.i === 3) {
            // South Petal = Arrival & Pandemonium Escape Gate
            addProp('pan_exit_portal', pt.cx, pt.cy);
            addProp('elizabeth_blue_brazier', pt.cx - 4, pt.cy);
            addProp('elizabeth_blue_brazier', pt.cx + 4, pt.cy);
          } else if (pt.i === 0) {
            // North Petal = Royal Rose Conservatory
            addProp('rose_flame_shrine', pt.cx, pt.cy - 1);
            addProp('justice_treasury_coffer', pt.cx - 4, pt.cy + 1);
            addProp('justice_treasury_coffer', pt.cx + 4, pt.cy + 1);
            addProp('elizabeth_blue_brazier', pt.cx, pt.cy + 3);
          } else if (pt.i === 4 || pt.i === 5) {
            // West Petals = Raora Rose-Marble Atelier Blossoms
            addProp(pt.i === 5 ? 'chattini_easel_shrine' : 'raora_canvas_pillar', pt.cx, pt.cy);
            addProp('raora_rose_brazier', pt.cx - 3, pt.cy - 2);
            addProp('raora_rose_brazier', pt.cx + 3, pt.cy + 2);
          } else {
            // East Petals = Gigi Brass Chaser Blossoms
            addProp(pt.i === 1 ? 'grem_gauntlet_shrine' : 'gigi_chase_beacon', pt.cx, pt.cy);
            addProp('gigi_amber_brazier', pt.cx - 3, pt.cy - 2);
            addProp('gigi_amber_brazier', pt.cx + 3, pt.cy + 2);
          }
        });

        // 4-Member EN Justice Quartet inside the Circular Rose Heart!
        addProp('justice_floor_mosaic', cx, cy + 3, { flat: true });
        addProp('justice_rune_shrine', cx, cy);
        addProp('elizabeth_statue', cx - 2, cy - 4);
        addProp('cecilia_statue', cx + 2, cy - 4);
        addProp('raora_statue', cx - 5, cy + 1);
        addProp('gigi_statue', cx + 5, cy + 1);
        addProp('rose_flame_shrine', cx - 6, cy - 3);
        addProp('thorn_blade_monolith', cx + 6, cy - 3);
        addProp('elizabeth_blue_brazier', cx - 4, cy + 4);
        addProp('elizabeth_blue_brazier', cx + 4, cy + 4);

        const sPetal = petals[3];
        roomCount = 11;
        spawn = { x: sPetal.cx, y: sPetal.cy + 2 };
        mainFocus = { x: cx, y: cy };
        altFocus = { x: sPetal.cx, y: sPetal.cy };
        goals.push({ x: cx, y: cy });
      }

      // -----------------------------------------------------------------------
      // 3F ARCHETYPE 3: thorn_winding_citadel — BRIAR-CURVE LAVA CANYON & SPEARHEAD SANCTUM!
      // -----------------------------------------------------------------------
      else {
        const wave = rng() < 0.5 ? 1 : -1;
        // Organic Sculpted Thorn-Briar Fortress Plateau (flowing spearhead + swept crescent crossguard!)
        fillOrganic(cx, 20, 17, 15, FLOOR, 0.08, 3, 0.0);    // Northern Spearhead Blade Plateau
        fillOrganic(cx, 37, 34, 12, FLOOR, 0.09, 4, 0.5);    // Sweeping Curved Crossguard Wings
        fillOrganic(cx, 54, 17, 12, FLOOR, 0.08, 3, 1.0);    // Southern Hilt & Pommel Approach

        fillOrganic(cx, 20, 14, 12, PLAZA, 0.07, 3, 0.0);
        fillOrganic(cx, 37, 31, 9.5, PLAZA, 0.08, 4, 0.5);
        fillOrganic(cx, 54, 14, 9.5, PLAZA, 0.07, 3, 1.0);

        // Winding S-Curve Molten Lava Siege Gorge slashing organically across the Southern Approach!
        const gorgePts = [];
        for (let x = 22; x <= 58; x += 2) {
          const gy = 48 + Math.round(Math.sin((x - cx) * 0.16 * wave) * 2.5);
          gorgePts.push([x, gy]);
        }
        carveRibbon(gorgePts, 2.3, LAVA, false);

        // Twin Sweeping Curved Lava Blade-Forges hugging the West & East Spearhead Flanks!
        const wForgePts = [[24, 28], [23, 21], [27, 14], [33, 9]];
        const eForgePts = [[56, 28], [57, 21], [53, 14], [47, 9]];
        carveRibbon(wForgePts, 2.2, LAVA, false);
        carveRibbon(eForgePts, 2.2, LAVA, false);

        // 3 Sweeping Curved Assault Bridges vaulting over the Winding Lava Siege Gorge!
        carveRibbon([[cx, 62], [cx, 17]], 1.8, WALK, true);
        carveRibbon([[31, 56], [30, 41]], 1.2, WALK, true);
        carveRibbon([[49, 56], [50, 41]], 1.2, WALK, true);

        // Sweeping Curved Crossguard War-Arc linking West Raora Crescent Keep & East Gigi Crescent Keep!
        const wKeep = carveRotunda(12, 37, 8.2, 8.5, DIAMOND);
        const eKeep = carveRotunda(w - 13, 37, 8.2, 8.5, DIAMOND);
        carveRibbon([[wKeep.cx, 37], [26, 35], [cx, 34], [54, 35], [eKeep.cx, 37]], 1.9, WALK, true);
        addProp('chattini_easel_shrine', wKeep.cx, wKeep.cy);
        addProp('raora_canvas_pillar', wKeep.cx - 3, wKeep.cy - 2);
        addProp('raora_rose_brazier', wKeep.cx + 3, wKeep.cy + 2);
        addProp('grem_gauntlet_shrine', eKeep.cx, eKeep.cy);
        addProp('gigi_chase_beacon', eKeep.cx + 3, eKeep.cy - 2);
        addProp('gigi_amber_brazier', eKeep.cx - 3, eKeep.cy + 2);
        goals.push({ x: wKeep.cx, y: wKeep.cy }, { x: eKeep.cx, y: eKeep.cy });

        // Twin Curved Siege Armory Pods tucked along the Crossguard Curves
        const swArm = carveRotunda(27, 41, 4.4, 3.8, PLAZA);
        const seArm = carveRotunda(53, 41, 4.4, 3.8, PLAZA);
        carveRibbon([[swArm.cx, swArm.cy], [cx - 4, 36]], 1.4, WALK, true);
        carveRibbon([[seArm.cx, seArm.cy], [cx + 4, 36]], 1.4, WALK, true);
        addProp('justice_treasury_coffer', swArm.cx, swArm.cy);
        addProp('justice_treasury_coffer', seArm.cx, seArm.cy);
        goals.push({ x: swArm.cx, y: swArm.cy }, { x: seArm.cx, y: seArm.cy });

        // Northern Curved Spearhead Blade-Tip Sanctum (Pointed Organic Tear-Drop Dome!)
        fillEllipse(cx, 20, 12.0, 9.2, WALL);
        fillEllipse(cx, 12, 6.8, 5.8, WALL);
        fillEllipse(cx, 20, 10.6, 7.8, DIAMOND);
        fillEllipse(cx, 12, 5.4, 4.5, DIAMOND);
        fillRect(cx - 1, 10, cx + 1, 29, WALK);
        fillRect(cx - 8, 19, cx + 8, 20, WALK);
        placeHorizGate(cx, 29, true, WALK);
        decorateCurvedGlass(cx - 12, 9, cx + 12, 29);

        // 4-Member EN Justice Quartet in the Curved Spearhead Sanctum (100% framed in 2x zoom!)
        addProp('justice_floor_mosaic', cx, 23, { flat: true });
        addProp('justice_rune_shrine', cx, 19);
        addProp('elizabeth_statue', cx - 2, 15);
        addProp('cecilia_statue', cx + 2, 15);
        addProp('raora_statue', cx - 5, 20);
        addProp('gigi_statue', cx + 5, 20);
        addProp('chattini_easel_shrine', cx - 7, 23);
        addProp('grem_gauntlet_shrine', cx + 7, 23);
        addProp('rose_flame_shrine', cx - 6, 17);
        addProp('thorn_blade_monolith', cx + 6, 17);
        addProp('elizabeth_blue_brazier', cx - 3, 23);
        addProp('elizabeth_blue_brazier', cx + 3, 23);
        addProp('elizabeth_blue_brazier', cx, 10);

        // Curved Oval Pommel Gatehouse
        const sPom = carveRotunda(cx, 60, 8.2, 4.8, PLAZA);
        addProp('pan_exit_portal', sPom.cx, sPom.cy);
        addProp('elizabeth_blue_brazier', sPom.cx - 4, sPom.cy);
        addProp('elizabeth_blue_brazier', sPom.cx + 4, sPom.cy);

        roomCount = 11;
        spawn = { x: sPom.cx, y: sPom.cy + 2 };
        mainFocus = { x: cx, y: 19 };
        altFocus = { x: cx, y: 46 };
        goals.push({ x: cx, y: 19 }, { x: cx, y: 35 }, { x: sPom.cx, y: sPom.cy });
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
