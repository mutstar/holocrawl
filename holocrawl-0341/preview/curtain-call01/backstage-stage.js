const BackstageStage = (() => {
  const tile = 32;
  const distance = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
  const euclid = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  function forgeActive() {
    return (typeof window !== 'undefined' && window.CURTAIN_FORGE_ENABLED !== false)
      && typeof window.getCurtainForge === 'function';
  }

  function generate(seed, level) {
    const stage = StreetGen.generate(seed + ':stage:' + level, 80, 70, level === 5 ? 'wall' : 'floor', {
      courts: 8, avenues: 3, extraLinks: 1, wideChance: .76, minRoomWidth: 7, minRoomHeight: 5, wallExitWidth: 3
    });
    stage.level = level;
    for (const p of stage.props) stage.cells[p.y * stage.w + p.x] = StreetGen.FLOOR;
    stage.props = [];
    const open = (x, y) => x >= 1 && y >= 1 && x < stage.w - 1 && y < stage.h - 1 && stage.cells[y * stage.w + x] === StreetGen.FLOOR;
    const isWall = (x, y) => x >= 0 && y >= 0 && x < stage.w && y < stage.h && stage.cells[y * stage.w + x] === StreetGen.WALL;
    const random = StreetGen.random(stage.seed + ':lighting');
    const reserved = [stage.upstairs, stage.start, stage.exit];
    if (stage.exitDoor) {
      const g = stage.exitDoor;
      for (let x = g.x - 1; x <= g.x + g.w; x++) {
        for (let y = g.y; y <= g.y + 3; y++) reserved.push({ x, y });
      }
    }

    // 1. Spread circular overhead spotlights evenly across ALL 4 quadrants via farthest-point sampling
    const centers = [];
    for (let y = 3; y < stage.h - 3; y++) for (let x = 3; x < stage.w - 3; x++) {
      if (!open(x, y) || reserved.some(p => distance(p, { x, y }) < 4)) continue;
      let clear = true;
      for (let dy = -2; dy <= 2 && clear; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (!open(x + dx, y + dy)) { clear = false; break; }
      }
      if (clear) centers.push({ x, y, rank: random() });
    }
    centers.sort((a, b) => a.rank - b.rank);
    stage.spots = [];
    const targetSpots = level === 4 ? 12 : level === 3 ? 9 : 10;
    if (centers.length) {
      stage.spots.push(centers[0]);
      while (stage.spots.length < targetSpots) {
        let best = null;
        let bestDist = -1;
        for (const c of centers) {
          let minD = Infinity;
          for (const s of stage.spots) {
            const d = euclid(s, c);
            if (d < minD) minD = d;
          }
          if (minD < 8.5) continue;
          const score = minD + c.rank * 3.5;
          if (score > bestDist) { bestDist = score; best = c; }
        }
        if (!best) break;
        stage.spots.push(best);
      }
    }

    // 2. Dress the perimeter of every spotlight with high-visibility backstage props (non-stacking corners)
    stage.fixtures = [];
    const occupied = [...reserved];
    for (const [i, p] of stage.spots.entries()) {
      const debris = level === 4 && i < 5;
      const dressing = debris
        ? ['concrete', 'lantern', 'monitor']
        : (i % 2 === 0 ? ['light_tree', 'cue_podium', 'case'] : ['parcan', 'light_tree', 'case']);
      for (const [j, kind] of dressing.entries()) {
        const offsets = [[2, -2], [-2, 1], [2, 2], [-2, -2], [1, 2]];
        for (let k = 0; k < offsets.length; k++) {
          const [dx, dy] = offsets[(k + j) % offsets.length];
          const x = p.x + dx, y = p.y + dy, cell = y * stage.w + x;
          if (!open(x, y) || reserved.some(q => distance(q, { x, y }) <= 1)) continue;
          stage.cells[cell] = StreetGen.BARRIER;
          if (StreetGen.validate(stage).ok) {
            stage.fixtures.push({ x, y, span: 1, kind });
            occupied.push({ x, y });
            break;
          }
          stage.cells[cell] = StreetGen.FLOOR;
        }
      }
    }

    // 3. Map-wide 2-tile setpieces (lighting truss carts & starry moon backdrop flat racks) across ALL rooms & wings!
    const nearSpotCenter = (x, y) => stage.spots.some(s => distance(s, { x, y }) <= 2);
    const wideCandidates = [];
    for (let y = 3; y < stage.h - 3; y++) {
      for (let x = 3; x < stage.w - 4; x++) {
        if (!open(x, y) || !open(x + 1, y) || !open(x, y + 1) || !open(x + 1, y + 1)) continue;
        if (nearSpotCenter(x, y) || nearSpotCenter(x + 1, y)) continue;
        if (occupied.some(q => distance(q, { x, y }) <= 2 || distance(q, { x: x + 1, y }) <= 2)) continue;
        const northWall = isWall(x, y - 1) && isWall(x + 1, y - 1);
        wideCandidates.push({ x, y, northWall, rank: random() });
      }
    }
    const widePlaced = [];
    const wideKinds = ['truss_rack', 'prop_flats'];
    const targetWide = 12;
    while (widePlaced.length < targetWide && wideCandidates.length) {
      let best = null;
      let bestScore = -1;
      for (const c of wideCandidates) {
        if (widePlaced.some(w => euclid(w, c) < 10)) continue;
        let minD = 99;
        for (const w of widePlaced) minD = Math.min(minD, euclid(w, c));
        const score = Math.min(minD, 24) + (c.northWall ? 7 : 0) + c.rank * 4;
        if (score > bestScore) { bestScore = score; best = c; }
      }
      if (!best) break;
      const idx = wideCandidates.indexOf(best);
      wideCandidates.splice(idx, 1);
      const { x, y } = best;
      if (!open(x, y) || !open(x + 1, y)) continue;
      stage.cells[y * stage.w + x] = StreetGen.BARRIER;
      stage.cells[y * stage.w + x + 1] = StreetGen.BARRIER;
      if (StreetGen.validate(stage).ok) {
        const kind = wideKinds[widePlaced.length % wideKinds.length];
        stage.fixtures.push({ x, y, span: 2, kind });
        widePlaced.push({ x, y });
        occupied.push({ x, y }, { x: x + 1, y });
      } else {
        stage.cells[y * stage.w + x] = StreetGen.FLOOR;
        stage.cells[y * stage.w + x + 1] = StreetGen.FLOOR;
      }
    }

    // 4. Map-wide 1-tile backstage props filling remaining quiet rooms & corridors evenly
    const soloCandidates = [];
    for (let y = 3; y < stage.h - 3; y++) {
      for (let x = 3; x < stage.w - 3; x++) {
        if (!open(x, y) || !open(x, y + 1)) continue;
        if (nearSpotCenter(x, y)) continue;
        if (occupied.some(q => distance(q, { x, y }) <= 2)) continue;
        const northWall = isWall(x, y - 1);
        soloCandidates.push({ x, y, northWall, rank: random() });
      }
    }
    const soloPool = level === 4
      ? ['flight_case', 'tour_trunk', 'light_tree', 'cue_podium', 'parcan', 'concrete', 'lantern', 'monitor']
      : ['flight_case', 'tour_trunk', 'light_tree', 'cue_podium', 'parcan'];
    const soloPlaced = [];
    const targetSolo = 20;
    while (soloPlaced.length < targetSolo && soloCandidates.length) {
      let best = null;
      let bestScore = -1;
      for (const c of soloCandidates) {
        if (soloPlaced.some(p => euclid(p, c) < 7.5)) continue;
        let minD = 99;
        for (const p of [...soloPlaced, ...widePlaced]) minD = Math.min(minD, euclid(p, c));
        const score = Math.min(minD, 22) + (c.northWall ? 5 : 0) + c.rank * 4;
        if (score > bestScore) { bestScore = score; best = c; }
      }
      if (!best) break;
      soloCandidates.splice(soloCandidates.indexOf(best), 1);
      const { x, y } = best;
      if (!open(x, y)) continue;
      stage.cells[y * stage.w + x] = StreetGen.BARRIER;
      if (StreetGen.validate(stage).ok) {
        const rawKind = soloPool[soloPlaced.length % soloPool.length];
        const kind = rawKind === 'flight_case' ? 'case' : rawKind;
        stage.fixtures.push({ x, y, span: 1, kind });
        soloPlaced.push({ x, y });
        occupied.push({ x, y });
      } else {
        stage.cells[y * stage.w + x] = StreetGen.FLOOR;
      }
    }

    // 5. Map-wide wall decorations (lighting dimmer switchboards, fly-rope pin rails, theater sconces) across ALL walls!
    stage.wallDecors = [];
    const wallCandidates = [];
    for (let y = 2; y < stage.h - 2; y++) {
      for (let x = 2; x < stage.w - 3; x++) {
        if (!isWall(x, y) || !open(x, y + 1)) continue;
        if (stage.exitDoor) {
          const g = stage.exitDoor;
          if (x >= g.x - 2 && x <= g.x + g.w + 1 && y >= g.y - 1 && y <= g.y + g.h + 1) continue;
        }
        // Require flanking wall on at least one side (or both for wide ropepin rail)
        const lw = isWall(x - 1, y) && open(x - 1, y + 1);
        const rw = isWall(x + 1, y) && open(x + 1, y + 1);
        if (!lw && !rw) continue;
        wallCandidates.push({ x, y, both: lw && rw, rank: random() });
      }
    }
    const wallCycle = ['switchboard', 'sconce', 'ropepin', 'sconce', 'switchboard'];
    const targetWallDecors = 36;
    while (stage.wallDecors.length < targetWallDecors && wallCandidates.length) {
      let best = null;
      let bestScore = -1;
      for (const c of wallCandidates) {
        if (stage.wallDecors.some(d => euclid(d, c) < 5.5)) continue;
        let minD = 99;
        for (const d of stage.wallDecors) minD = Math.min(minD, euclid(d, c));
        const score = Math.min(minD, 20) + (c.both ? 2 : 0) + c.rank * 3;
        if (score > bestScore) { bestScore = score; best = c; }
      }
      if (!best) break;
      wallCandidates.splice(wallCandidates.indexOf(best), 1);
      let kind = wallCycle[stage.wallDecors.length % wallCycle.length];
      if (kind === 'ropepin' && !best.both) kind = 'switchboard';
      stage.wallDecors.push({ x: best.x, y: best.y, kind });
    }

    stage.path = StreetGen.route(stage, stage.start, stage.exit);
    stage.validation = StreetGen.validate(stage);
    if (!stage.validation.ok) throw Error('Stage exit is unreachable');
    return stage;
  }

  // Pixel-measured 2-layer grounded shadows matching each pure-1x gpt-6.3-astra sprite's exact foot segments
  const STAGE_FORGE_SPECS = {
    light_tree: { key: 'curtain_light_tree', foot: [[3, 8], [15, 21], [27, 33]], by: 30, glowY: -36, glowR: 26 },
    cue_podium: { key: 'curtain_cue_podium', foot: [[1, 29]], by: 30, glowY: -28, glowR: 20 },
    case: { key: 'curtain_flight_case', foot: [[1, 5], [10, 14], [19, 22], [28, 31]], by: 30 },
    tour_trunk: { key: 'curtain_tour_trunk', foot: [[0, 37]], by: 30 },
    parcan: { key: 'curtain_stage_parcan', foot: [[2, 23]], by: 30, glowY: -12, glowR: 20 },
    concrete: { key: 'curtain_debris_concrete', foot: [[0, 35]], by: 29 },
    lantern: { key: 'curtain_debris_lantern', foot: [[0, 26]], by: 28, lanternGlow: true },
    monitor: { key: 'curtain_debris_monitor', foot: [[0, 43]], by: 29, cyanGlow: true },
    truss_rack: { key: 'curtain_truss_rack', foot: [[1, 6], [57, 62]], by: 30, glowY: -18, glowR: 32 },
    prop_flats: { key: 'curtain_prop_flats', foot: [[3, 9], [64, 70]], by: 30 },
  };

  function draw(ctx, stage) {
    const useForge = forgeActive();
    const isFloorCell = (x, y) => x >= 0 && y >= 0 && x < stage.w && y < stage.h && stage.cells[y * stage.w + x] !== StreetGen.WALL;

    function box(color, x, y, w, h) { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); }
    function poly(color, points) {
      const ys = points.map(p => p[1]);
      for (let y = Math.min(...ys); y < Math.max(...ys); y++) {
        const hits = [];
        for (let i = 0; i < points.length; i++) {
          const [ax, ay] = points[i], [bx, by] = points[(i + 1) % points.length];
          if ((ay <= y && by > y) || (by <= y && ay > y)) hits.push(ax + (y + .5 - ay) * (bx - ax) / (by - ay));
        }
        hits.sort((a, b) => a - b);
        for (let i = 0; i + 1 < hits.length; i += 2) box(color, Math.ceil(hits[i]), y, Math.ceil(hits[i + 1]) - Math.ceil(hits[i]), 1);
      }
    }
    function disk(color, cx, cy, r) {
      for (let y = -r; y <= r; y++) {
        const half = Math.floor(Math.sqrt(r * r - y * y));
        box(color, cx - half, cy + y, half * 2 + 1, 1);
      }
    }

    const wings = ['#9682cc', '#7bc4c8', '#d47eb0', '#9cc495'];
    const wingsGlow = ['rgba(150,130,204,0.22)', 'rgba(123,196,200,0.22)', 'rgba(212,126,176,0.22)', 'rgba(156,196,149,0.20)'];

    function wall(x, y) {
      box('#15111b', 0, 0, 32, 32);
      if (useForge) {
        const fn = isFloorCell(x, y - 1);
        const fs = isFloorCell(x, y + 1);
        const fw = isFloorCell(x - 1, y);
        const fe = isFloorCell(x + 1, y);
        if (!fs) {
          // 1-tile vertical theater wall partition: seamless 6.3 wall_vert_0..2!
          const vImg = getCurtainForge(`wall_vert_${((y % 3) + 3) % 3}`);
          if (!fn && fw && fe && vImg) {
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(vImg, 0, 0);
            return;
          }
          if (fn) {
            box('#282032', 0, 0, 32, 4);
            box('#75647c', 0, 0, 32, 1);
            box('#42364c', 0, 1, 32, 2);
            box('#8a6c52', 0, 3, 32, 1);
          }
          if (fw) {
            box('#282032', 0, 0, 4, 32);
            box('#75647c', 0, 0, 1, 32);
            box('#42364c', 1, 0, 2, 32);
            box('#8a6c52', 3, 0, 1, 32);
          }
          if (fe) {
            box('#282032', 28, 0, 4, 32);
            box('#8a6c52', 28, 0, 1, 32);
            box('#42364c', 29, 0, 2, 32);
            box('#75647c', 31, 0, 1, 32);
          }
          return;
        }
        // Top 4px plum-stone parapet lip + Bottom 28px seamless 6.3 stage blackout curtain wall (wall_stage_0..2)!
        box('#1c1624', 0, 0, 32, 4);
        if (fn) {
          box('#75647c', 0, 0, 32, 1);
          box('#42364c', 0, 1, 32, 2);
          box('#8a6c52', 0, 3, 32, 1);
        }
        const stImg = getCurtainForge(`wall_stage_${((x % 3) + 3) % 3}`);
        if (stImg) {
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(stImg, 0, 4);
          return;
        }
        box('#1b1521', 0, 0, 32, 32);
        box('#382d3e', 0, 2, 32, 3);
        box('#796574', 0, 2, 32, 1);
        for (let r = 3; r < 32; r += 8) box('#b3946c', r, 3, 2, 2);
        for (let i = 0; i < 4; i++) {
          const h = 21 + ((x * 5 + y * 3 + i) % 3);
          const bx = i * 8;
          box('#2c1727', bx, 5, 8, h);
          box('#4d2438', bx + 1, 5, 5, h);
          box('#683047', bx + 2, 5, 3, h - 1);
          box('#7d3c54', bx + 3, 6, 1, h - 3);
          box('#241220', bx + 6, 5, 2, h + 1);
          box('#8b6b4c', bx + 1, 4 + h, 5, 1);
        }
        box('#130e18', 0, 27, 32, 5);
        for (let i = 0; i < 3; i++) {
          const u = 2 + ((x * 11 + y * 13 + i * 9) % 26);
          const ci = (x + y + i) & 3;
          box(wingsGlow[ci], u - 2, 27, 6, 5);
          box(wings[ci], u, 28 + (i % 2), 2, 2);
          box('#efe6f5', u, 28 + (i % 2), 1, 1);
        }
        return;
      }
      if (stage.cells[(y + 1) * stage.w + x] === StreetGen.WALL || y === stage.h - 1) return;
      box('#5e4849', 0, 1, 32, 2);
      for (let i = 0; i < 4; i++) {
        const h = 21 + (x + i) % 3;
        box('#371f30', i * 8, 3, 8, h);
        box('#592c40', i * 8 + 1, 3, 5, h + 1);
        box('#70374b', i * 8 + 2, 3, 2, h);
        box('#321f2c', i * 8 + 6, 3, 2, h + 2);
      }
      for (let i = 0; i < 3; i++) {
        const u = (x * 11 + y * 13 + i * 9) % 29;
        box('#383044', u - 1, 28, 5, 2);
        box(wings[(x + y + i) % 4], u, 27 + (i % 2), 2, 2);
      }
    }

    function floor(x, y) {
      const side = !stage.roomCells[y * stage.w + x];
      if (useForge) {
        const slab = ((x >> 1) + (y >> 1)) % 2 === 0;
        const baseColor = side
          ? (slab ? '#221c28' : '#201a25')
          : (slab ? '#2b2331' : '#28202e');
        box(baseColor, 0, 0, 32, 32);
        if (y % 2 === 0) box('#1a141f', 0, 0, 32, 1);
        if (x % 2 === 0) box('#1a141f', 0, 0, 1, 32);
        const h = Math.imul(x * 73856093 ^ y * 19349663, 0x27d4eb2d) >>> 0;
        if (!side) {
          box('rgba(20, 14, 24, 0.28)', 0, 10, 32, 1);
          box('rgba(20, 14, 24, 0.28)', 0, 21, 32, 1);
          const g1 = 3 + (h & 15);
          const g2 = 6 + ((h >> 6) & 15);
          box('rgba(76, 62, 88, 0.20)', g1, 5, 9, 1);
          box('rgba(76, 62, 88, 0.18)', g2, 15, 7, 1);
        } else {
          for (let i = 0; i < 3; i++) {
            const gx = 3 + ((h >> (i * 5)) & 23);
            const gy = 3 + ((h >> (i * 5 + 3)) & 23);
            box(i % 2 === 0 ? 'rgba(18, 14, 22, 0.30)' : 'rgba(66, 54, 78, 0.16)', gx, gy, 2, 1);
          }
        }
        if (!isFloorCell(x, y - 1)) {
          box('rgba(8, 6, 12, 0.48)', 0, 0, 32, 3);
          box('rgba(8, 6, 12, 0.22)', 0, 3, 32, 4);
          const ci = (x + y) & 3;
          box(wingsGlow[ci], 4, 0, 24, 3);
        }
        if (!isFloorCell(x - 1, y)) {
          box('rgba(8, 6, 12, 0.30)', 0, 0, 3, 32);
          box('rgba(8, 6, 12, 0.14)', 3, 0, 3, 32);
        }
        return;
      }
      box(side ? '#241e2a' : (x + y) % 3 ? '#2b2330' : '#2e2633', 0, 0, 32, 32);
      box(side ? '#211b25' : '#29222d', 0, 31, 32, 1);
      const seam = (x * 3 + y) % 6;
      if (seam === 0) box('#39303d', 5, 9, 12, 1);
      if (seam === 3) box('#352e3a', 17, 24, 7, 1);
    }

    function drawStageWallDecor(d) {
      if (!useForge) return;
      const key =
        d.kind === 'switchboard' ? 'curtain_wall_switchboard'
          : d.kind === 'ropepin' ? 'curtain_wall_ropepin'
            : 'curtain_wall_sconce';
      const img = getCurtainForge(key);
      if (!img) return;
      const left = d.x * tile;
      const top = d.y * tile;
      drawCurtainForgeCentered(ctx, key, left, top + 6, 32, 22);
    }

    function drawStageSpotlight(i, px, py) {
      const cx = px * tile + 16;
      const cy = py * tile + 16;
      if (useForge) {
        // Subtle floating dust specks caught inside the spotlight pool (no '+' tape cross)
        for (const [mx, my] of [[-16, -12], [17, -8], [12, 15], [-10, 18]]) {
          box('rgba(255, 240, 214, 0.28)', cx + mx, cy + my, 1, 1);
        }
        return;
      }
      ctx.save();
      ctx.translate(px * tile, py * tile);
      const rOld = 51 + (i % 3) * 6;
      for (const [inset, c] of [[0, '#342b39'], [3, '#3a313e'], [7, '#413946'], [13, '#483f4b'], [21, '#4d4550']]) disk(c, 16, 16, rOld - inset);
      ctx.restore();
    }

    function fixture(p) {
      const { kind, x: gx, y: gy, span = 1 } = p;
      const spec = STAGE_FORGE_SPECS[kind];
      if (useForge && spec && getCurtainForge(spec.key)) {
        const img = getCurtainForge(spec.key);
        const cx = gx * tile + (span * tile) / 2;
        const bottomY = gy * tile + spec.by;
        const left = Math.round(cx - img.naturalWidth / 2);
        for (const [x0, x1] of spec.foot) {
          const fw = Math.max(4, x1 - x0 + 1);
          box('rgba(8, 6, 12, 0.28)', left + x0 - 1, bottomY - 2, fw + 2, 5);
          box('rgba(6, 4, 10, 0.48)', left + x0, bottomY - 1, fw, 3);
        }
        drawCurtainForgeGrounded(ctx, spec.key, cx, bottomY);
        return;
      }
      ctx.save();
      ctx.translate(gx * tile, gy * tile);
      box('#201b25', 3, 26, span * tile - 5, 3);
      if (kind === 'rig' || kind === 'light_tree' || kind === 'truss_rack') {
        box('#574955', 2, 3, span * tile - 4, 4); box('#a19088', 2, 3, span * tile - 4, 1);
        for (const x of [6, 21]) {
          box('#ceb58a', x - 3, 8, 1, 18); box('#866e60', x + 3, 8, 1, 20);
          disk('#302c37', x, 8, 5); disk('#a1846d', x, 8, 4); disk('#4b4149', x, 8, 2);
          box('#e0c69b', x, 7, 1, 2); box('#79615a', x - 4, 25, 4, 2);
        }
      } else if (kind === 'sacks' || kind === 'cue_podium' || kind === 'prop_flats') {
        for (const [x, y] of [[3, 3], [15, 6]]) {
          box('#aa9479', x + 6, 0, 1, y + 7); box('#ddbd8b', x + 3, y + 6, 7, 2);
          poly('#675242', [[x + 5, y + 8], [x + 9, y + 8], [x + 13, y + 17], [x + 12, y + 20], [x + 1, y + 20], [x, y + 17]]);
          box('#a78a64', x + 3, y + 13, 3, 6); box('#826b53', x + 7, y + 14, 2, 5);
        }
      } else if (kind === 'case' || kind === 'parcan' || kind === 'tour_trunk') {
        box('#756a75', 2, 9, 28, 16); box('#433e4b', 4, 11, 24, 12);
        box('#aca29b', 2, 13, 28, 1); box('#22212b', 11, 15, 10, 4); box('#99908c', 13, 16, 6, 1);
        for (const x of [3, 25]) { box('#ab9380', x, 9, 3, 3); box('#ab9380', x, 22, 3, 3); box('#211e28', x, 25, 3, 3); }
      } else if (kind === 'concrete' || kind === 'monitor') {
        poly('#55505b', [[2, 23], [7, 14], [19, 11], [27, 17], [24, 25], [9, 26]]);
        poly('#948c8d', [[2, 23], [7, 14], [19, 11], [23, 14], [14, 18], [11, 23]]);
        box('#64555c', 16, 14, 2, 3); box('#d1a389', 23, 13, 6, 1); box('#9d908b', 26, 26, 4, 2);
      } else {
        poly('#895d48', [[1, 25], [26, 4], [29, 6], [4, 28]]);
        box('#d3a876', 18, 9, 6, 2); box('#4e3636', 6, 13, 11, 2);
        poly('#bd5751', [[6, 15], [16, 15], [19, 18], [18, 23], [15, 25], [7, 25], [4, 21], [4, 18]]);
        box('#ec9a6a', 7, 16, 3, 7); box('#873e41', 5, 18, 13, 1); box('#873e41', 5, 22, 13, 1);
        box('#5a4142', 7, 25, 9, 2); box('#d3ac75', 10, 27, 2, 3);
      }
      ctx.restore();
    }

    function gate(gx, gy) {
      const width = stage.exitDoor.w * tile;
      const mid = width / 2;
      if (useForge && getCurtainForge('curtain_encore_gate')) {
        const cx = gx * tile + mid;
        const bottomY = gy * tile + 64;
        // Flush wall-recess background matching adjacent wall_stage tiles (top parapet + 28px recess)
        box('#15111b', Math.round(cx - 48), gy * tile + 32, 96, 32);
        box('#1c1624', Math.round(cx - 48), gy * tile + 32, 96, 4);
        box('rgba(8, 6, 12, 0.48)', cx - 47, bottomY - 2, 94, 4);
        drawCurtainForgeGrounded(ctx, 'curtain_encore_gate', cx, bottomY);
        return;
      }
      ctx.save();
      ctx.translate(gx * tile, gy * tile);
      box('#18141d', 0, 0, width, 64);
      box('#231b29', 6, 10, width - 12, 51);
      box('#302433', mid - 16, 16, 32, 45);
      box('#4c363e', mid - 14, 28, 28, 33);
      box('#7d5a4f', mid - 13, 40, 26, 21);
      box('#b98c66', mid - 12, 49, 24, 12);
      box('#e8c387', mid - 11, 55, 22, 6);
      box('#fff2c8', mid - 9, 58, 18, 3);
      for (let x = 4; x < width - 4; x++) {
        const dist = Math.abs(x - mid);
        const fold = (x - 4) % 7;
        const hem = 57 - Math.round(5 * Math.sin(Math.PI * x / width));
        let topOpen = hem;
        if (dist < 15) {
          const t = dist / 15;
          topOpen = Math.round(24 + t * t * (hem - 24));
        }
        const drawBottom = Math.min(hem, topOpen);
        if (drawBottom > 9) {
          const c = fold === 0 ? '#3b1d30' : fold < 3 ? '#773047' : fold < 5 ? '#914358' : '#54253b';
          box(c, x, 9, 1, drawBottom - 9);
          if (dist >= 11 && dist < 16 && drawBottom < hem) {
            box('#2e1625', x, Math.max(10, drawBottom - 4), 1, 4);
            box('#c79b6f', x, drawBottom, 1, 1);
          }
        }
      }
      for (const [y, w, c] of [[60, width - 12, '#c79a72'], [61, 44, '#f0ca92'], [62, width - 8, '#8c6b64'], [63, width - 4, '#5d4756']]) {
        box(c, (width - w) / 2, y, w, 1);
      }
      for (const x of [1, width - 7]) { box('#725446', x, 4, 6, 58); box('#c6a178', x + 2, 5, 2, 57); }
      box('#aa8667', 0, 3, width, 3); box('#5b4650', 3, 6, width - 6, 3);
      box('#2a212d', mid - 33, 2, 66, 20); box('#94745d', mid - 33, 2, 66, 2);
      for (const [i, ink] of ['#b4dbeb', '#e2b1d3', '#f3ce83'].entries()) {
        const cx = mid + (i - 1) * 20;
        disk('#5a4249', cx, 12, 9); disk('#bc9a73', cx, 12, 7); disk(ink, cx, 12, 5);
        if (i === 0) box('#594851', cx - 1, 9, 2, 6);
        if (i === 1) { box('#594851', cx - 2, 10, 1, 5); box('#594851', cx + 1, 10, 1, 5); }
        if (i === 2) { box('#694f40', cx - 3, 10, 7, 5); box('#f3ce83', cx - 2, 12, 5, 1); }
      }
      ctx.restore();
    }

    function applyStagePixelCoreLighting() {
      if (!useForge || typeof HoloPixelLight === 'undefined') return;
      const tileMask = new Uint8Array(stage.w * stage.h);
      for (let y = 0; y < stage.h; y++) {
        for (let x = 0; x < stage.w; x++) {
          if (isFloorCell(x, y)) tileMask[y * stage.w + x] = 2;
          else if (isFloorCell(x, y + 1)) tileMask[y * stage.w + x] = 1;
        }
      }
      if (stage.exitDoor) {
        const g = stage.exitDoor;
        for (let y = g.y; y <= g.y + 1; y++) {
          for (let x = g.x; x < g.x + g.w; x++) {
            if (x >= 0 && y >= 0 && x < stage.w && y < stage.h) tileMask[y * stage.w + x] = 1;
          }
        }
      }

      const spotlights = [];
      const points = [];

      // 1. Stage spotlights illuminating golden '+' marks:
      //    Cast grounded beams directly from nearby light_tree / parcan fixtures when present;
      //    otherwise cast a soft fly-tower overhead shaft (e.g. 4F memory-debris spotlights) with fadeFromStart.
      const spotBeams = [];
      for (const [i, p] of stage.spots.entries()) {
        const cx = p.x * tile + 16;
        const cy = p.y * tile + 16;
        const r = 64 + (i % 3) * 8;
        points.push({ x: cx, y: cy, rx: r, ry: Math.round(r * 0.86), color: [1.38, 1.18, 0.88], intensity: 0.96, soft: true });

        const nearLamps = stage.fixtures.filter(f =>
          (f.kind === 'light_tree' || f.kind === 'parcan') && distance(f, p) <= 3
        );
        if (nearLamps.length > 0) {
          const share = nearLamps.length > 1 ? 0.72 : 1.0;
          for (const f of nearLamps) {
            const sx = f.x * tile + 16;
            const sy = f.kind === 'light_tree' ? (f.y * tile - 4) : (f.y * tile + 16);
            spotlights.push({
              sx, sy, tx: cx, ty: cy,
              rNear: f.kind === 'light_tree' ? 9 : 6,
              rFar: 38, overshoot: 18,
              color: [1.36, 1.14, 0.78], intensity: 0.44 * share,
              coreColor: [1.48, 1.34, 1.02], coreIntensity: 0.24 * share, coreWidth: 0.38,
            });
            spotBeams.push({ sx, sy, tx: cx, ty: cy, rNear: f.kind === 'light_tree' ? 9 : 6, rFar: 36, fadeFromStart: 0, alpha: 0.18 * share });
          }
        } else {
          // Soft overhead fly-tower shaft (dissolves gently from ceiling air via fadeFromStart, never blunt cutoff)
          const sx = cx - 22;
          const sy = cy - 68;
          spotlights.push({
            sx, sy, tx: cx, ty: cy,
            rNear: 10, rFar: 40, overshoot: 16,
            color: [1.30, 1.12, 0.86], intensity: 0.40,
            coreColor: [1.44, 1.32, 1.08], coreIntensity: 0.22, coreWidth: 0.40,
          });
          spotBeams.push({ sx, sy, tx: cx, ty: cy, rNear: 9, rFar: 38, fadeFromStart: 0.34, alpha: 0.17 });
        }
      }

      // 2. Wall sconces & technical lighting switchboards
      for (const d of stage.wallDecors || []) {
        const cx = d.x * tile + 16;
        const cy = d.y * tile + 22;
        if (d.kind === 'sconce') {
          points.push({ x: cx, y: cy + 8, rx: 64, ry: 54, color: [1.38, 0.96, 0.44], intensity: 0.72, soft: true });
        } else if (d.kind === 'switchboard') {
          points.push({ x: cx, y: cy + 4, rx: 44, ry: 38, color: [0.56, 1.18, 1.34], intensity: 0.48, soft: true });
        }
      }

      // 3. Backstage lighting equipment & 4F glowing memory debris
      for (const p of stage.fixtures) {
        const cx = p.x * tile + ((p.span || 1) * tile) / 2;
        const cy = p.y * tile + 14;
        if (p.kind === 'light_tree') {
          points.push({ x: cx, y: cy - 16, rx: 62, ry: 58, color: [1.38, 1.04, 0.50], intensity: 0.72, soft: false });
        } else if (p.kind === 'cue_podium') {
          points.push({ x: cx, y: cy - 10, rx: 52, ry: 46, color: [1.34, 1.06, 0.56], intensity: 0.56, soft: true });
        } else if (p.kind === 'parcan') {
          points.push({ x: cx, y: cy - 2, rx: 52, ry: 44, color: [1.38, 0.98, 0.44], intensity: 0.64, soft: false });
        } else if (p.kind === 'truss_rack') {
          points.push({ x: cx, y: cy - 6, rx: 78, ry: 54, color: [1.14, 1.16, 1.24], intensity: 0.66, soft: true });
        } else if (p.kind === 'lantern') {
          points.push({ x: cx, y: cy + 4, rx: 48, ry: 40, color: [1.38, 0.58, 0.36], intensity: 0.64, soft: false });
        } else if (p.kind === 'monitor') {
          points.push({ x: cx, y: cy + 2, rx: 44, ry: 36, color: [0.52, 1.18, 1.34], intensity: 0.48, soft: true });
        }
      }

      // 4. 5F HERO ENDLESS ENCORE GATE — Blazing Radiant Golden-White Portal Spill!
      if (stage.exitDoor) {
        const cx = stage.exitDoor.x * tile + (stage.exitDoor.w * tile) / 2;
        const by = stage.exitDoor.y * tile + 64;
        points.push({ x: cx, y: by + 18, rx: 128, ry: 72, color: [1.46, 1.20, 0.66], intensity: 1.08, soft: true });
        points.push({ x: cx, y: by - 14, rx: 86, ry: 54, color: [1.48, 1.28, 0.78], intensity: 0.88, soft: true });
        spotlights.push({
          sx: cx, sy: by - 22, tx: cx, ty: by + 72,
          rNear: 18, rFar: 64, overshoot: 28,
          color: [1.46, 1.22, 0.68], intensity: 0.72,
          coreColor: [1.54, 1.44, 1.12], coreIntensity: 0.42, coreWidth: 0.46,
        });
      }

      if (typeof HoloPixelLight.applyComputedLightMap === 'function') {
        HoloPixelLight.applyComputedLightMap(ctx, { x: 0, y: 0, w: stage.w * tile, h: stage.h * tile }, {
          ambient: [0.60, 0.56, 0.68],
          bayerSteps: 5,
          landBloom: 0.15,
          maxAdd: 1.58,
          shoulderStart: 212,
          shoulderKnee: 100,
          tileMask,
          tileCols: stage.w,
          tileRows: stage.h,
          tileSize: tile,
          wallLightGain: 0.64,
          spotlights,
          points,
        });
      }

      // Additive 16-bit Bayer volumetric grounded lamp / fly-tower spotlight shafts + lamp flares + 5F Encore portal sun-spill!
      for (const b of spotBeams) {
        const vx = b.tx - b.sx, vy = b.ty - b.sy;
        const dist = Math.max(1, Math.hypot(vx, vy));
        const ux = vx / dist, uy = vy / dist;
        const px = -uy, py = ux;
        const ex = b.tx + ux * 16, ey = b.ty + uy * 16;
        const pts = [
          [b.sx + px * b.rNear, b.sy + py * b.rNear],
          [ex + px * b.rFar, ey + py * b.rFar],
          [ex - px * b.rFar, ey - py * b.rFar],
          [b.sx - px * b.rNear, b.sy - py * b.rNear],
        ];
        const a0 = b.alpha;
        const a1 = +(a0 * 0.64).toFixed(3);
        const a2 = +(a0 * 0.28).toFixed(3);
        HoloPixelLight.drawBeam(ctx, pts, b.sx, b.sy, ex, ey, [
          `rgba(255, 236, 188, ${a0.toFixed(3)})`,
          `rgba(232, 198, 146, ${a1})`,
          `rgba(188, 148, 118, ${a2})`,
        ], { fadeToZero: true, fadeFromStart: b.fadeFromStart, blend: 'lighter' });
      }
      for (const [i, p] of stage.spots.entries()) {
        const cx = p.x * tile + 16;
        const cy = p.y * tile + 16;
        HoloPixelLight.drawGlow(ctx, cx, cy, 44 + (i % 3) * 5, 36 + (i % 3) * 4, [
          'rgba(255, 240, 204, 0.21)',
          'rgba(222, 190, 148, 0.09)',
        ], { blend: 'lighter' });
      }

      for (const d of stage.wallDecors || []) {
        const cx = d.x * tile + 16;
        const cy = d.y * tile + 15;
        if (d.kind === 'sconce') {
          HoloPixelLight.drawGlow(ctx, cx, cy, 20, 20, ['rgba(255, 212, 126, 0.28)', 'rgba(224, 152, 68, 0.10)'], { blend: 'lighter' });
        } else if (d.kind === 'switchboard') {
          HoloPixelLight.drawGlow(ctx, cx, cy + 2, 14, 14, ['rgba(116, 224, 246, 0.22)', 'rgba(54, 162, 202, 0.08)'], { blend: 'lighter' });
        }
      }

      for (const p of stage.fixtures) {
        const cx = p.x * tile + ((p.span || 1) * tile) / 2;
        const bottomY = p.y * tile + 30;
        if (p.kind === 'light_tree') {
          HoloPixelLight.drawGlow(ctx, cx, bottomY - 34, 24, 18, ['rgba(255, 224, 134, 0.30)', 'rgba(235, 168, 68, 0.11)'], { blend: 'lighter' });
        } else if (p.kind === 'parcan') {
          HoloPixelLight.drawGlow(ctx, cx, bottomY - 12, 18, 16, ['rgba(255, 216, 118, 0.32)', 'rgba(228, 154, 58, 0.11)'], { blend: 'lighter' });
        } else if (p.kind === 'truss_rack') {
          HoloPixelLight.drawGlow(ctx, cx, bottomY - 18, 34, 16, ['rgba(228, 240, 255, 0.22)', 'rgba(136, 204, 246, 0.08)'], { blend: 'lighter' });
        } else if (p.kind === 'lantern') {
          HoloPixelLight.drawGlow(ctx, cx + 2, bottomY - 8, 16, 14, ['rgba(255, 134, 86, 0.28)', 'rgba(218, 72, 48, 0.10)'], { blend: 'lighter' });
        }
      }

      if (stage.exitDoor) {
        const cx = stage.exitDoor.x * tile + (stage.exitDoor.w * tile) / 2;
        const by = stage.exitDoor.y * tile + 64;
        const gPts = [
          [cx - 14, by - 16],
          [cx + 14, by - 16],
          [cx + 58, by + 64],
          [cx - 58, by + 64],
        ];
        HoloPixelLight.drawBeam(ctx, gPts, cx, by - 16, cx, by + 64, [
          'rgba(255, 244, 198, 0.32)',
          'rgba(248, 202, 112, 0.19)',
          'rgba(214, 138, 72, 0.08)',
        ], { fadeToZero: true, blend: 'lighter' });
        HoloPixelLight.drawGlow(ctx, cx, by - 6, 40, 26, [
          'rgba(255, 246, 204, 0.28)',
          'rgba(245, 196, 108, 0.11)',
        ], { blend: 'lighter' });
        // 3 Rune Cue Jewel additive blooms aligned to flush 96x29 lintel (cyan -30, pink 0, gold +30)
        const lampY = by - 26;
        for (const [dx, col] of [[-30, 'rgba(118, 232, 255, 0.22)'], [0, 'rgba(255, 138, 206, 0.22)'], [30, 'rgba(255, 224, 116, 0.22)']]) {
          HoloPixelLight.drawGlow(ctx, cx + dx, lampY, 6, 6, [col], { blend: 'lighter' });
        }
      }
    }

    function at(x, y, paint) {
      ctx.save(); ctx.translate(x * tile, y * tile); paint(); ctx.restore();
    }
    for (let y = 0; y < stage.h; y++) for (let x = 0; x < stage.w; x++) {
      at(x, y, () => stage.cells[y * stage.w + x] === StreetGen.WALL ? wall(x, y) : floor(x, y));
    }
    for (const d of stage.wallDecors || []) drawStageWallDecor(d);
    for (const [i, p] of stage.spots.entries()) drawStageSpotlight(i, p.x, p.y);
    const sortedFixtures = stage.fixtures.slice().sort((a, b) => a.y - b.y || a.x - b.x);
    for (const p of sortedFixtures) fixture(p);
    if (stage.exitDoor) gate(stage.exitDoor.x, stage.exitDoor.y);
    applyStagePixelCoreLighting();
  }
  return { generate, draw };
})();
