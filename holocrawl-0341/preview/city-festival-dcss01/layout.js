// Residual City 8-10F (Endless Festival) organic matsuri plaza & progressive 8F->10F decay generator.
// - 8F: Intact central Yagura festival plaza + glowing lantern stalls & festive benches
// - 9F: Winding dusk night-market alleys + flickering lanterns + mixed stalls & early overgrowth
// - 10F: Ruined festival aftermath + collapsed central Yagura + smashed member stalls + overturned carts & debris

const FESTIVAL_FLOOR_PROFILES = {
  8: {
    name: '8층 · 낡은 축제장',
    zone1Name: '중앙 야구라 축제 광장',
    zone2Name: '홀로 야시장 포장마차 거리',
    gen: { courts: 6, wideChance: 0.72, extraLinks: 0.9, avenues: 2, minRoomWidth: 8, minRoomHeight: 7 },
    brokenStallRate: 0.0,
    wallDecoTarget: 26,
    stallTotal: 7,
  },
  9: {
    name: '9층 · 저무는 야시장',
    zone1Name: '황혼 야구라 무대 광장',
    zone2Name: '저무는 초롱 골목',
    gen: { courts: 5, wideChance: 0.56, extraLinks: 0.96, avenues: 2, minRoomWidth: 8, minRoomHeight: 7 },
    brokenStallRate: 0.25,
    wallDecoTarget: 24,
    stallTotal: 7,
  },
  10: {
    name: '10층 · 끝난 축제의 폐허',
    zone1Name: '무너진 야구라 폐허 광장',
    zone2Name: '부서진 포장마차 잔해 골목',
    gen: { courts: 5, wideChance: 0.62, extraLinks: 0.88, avenues: 2, minRoomWidth: 8, minRoomHeight: 7 },
    brokenStallRate: 1.0,
    wallDecoTarget: 22,
    stallTotal: 7,
  },
};

function buildCityFestival(seed, floor = 8) {
  const level = Math.max(8, Math.min(10, Number(floor) || 8));
  const prof = FESTIVAL_FLOOR_PROFILES[level];

  for (let attempt = 0; attempt < 28; attempt++) {
    const map = StreetGen.generate(`${seed}:city-festival-f${level}:${attempt}`, 80, 70, 'floor', prof.gen);
    map.level = level;
    for (const { x, y } of map.props) map.cells[y * map.w + x] = StreetGen.FLOOR;
    map.props = [];

    const extras = populateFestivalFloor(map, level, prof);
    map.validation = StreetGen.validate(map);
    map.path = StreetGen.route(map, map.start, map.exit);
    if (map.validation.ok && map.path.length > 0 && extras.yaguras.length >= 1 && extras.zones.length >= 2) {
      return { map, level, profile: prof, ...extras };
    }
  }
  throw Error(`Could not build Residual City festival floor ${level}`);
}

function populateFestivalFloor(map, level, prof) {
  const { w, h, cells, start, upstairs, exit } = map;
  const random = StreetGen.random(`${map.seed}:festival-layout-f${level}`);
  const isFloor = (x, y) => x >= 0 && y >= 0 && x < w && y < h && cells[y * w + x] === StreetGen.FLOOR;
  const isWall = (x, y) => x >= 0 && y >= 0 && x < w && y < h && cells[y * w + x] === StreetGen.WALL;
  const nearAnchor = (x, y, r = 3) =>
    [start, upstairs, exit].some(p => Math.abs(p.x - x) <= r && Math.abs(p.y - y) <= r);

  // 1. Place balanced horizontal & vertical D-1 aged timber doors
  const hCand = [];
  const vCand = [];
  for (let y = 3; y < h - 3; y++) {
    for (let x = 3; x < w - 3; x++) {
      if (!isFloor(x, y) || nearAnchor(x, y, 3)) continue;
      if (isWall(x - 1, y) && isWall(x + 1, y) && isFloor(x, y - 1) && isFloor(x, y + 1)) {
        const bothFront = isFloor(x - 1, y + 1) && isFloor(x + 1, y + 1);
        const oneFront = isFloor(x - 1, y + 1) || isFloor(x + 1, y + 1);
        const bothBack = isFloor(x - 1, y - 1) && isFloor(x + 1, y - 1);
        if (bothFront || oneFront || bothBack) {
          hCand.push({ x, y, dir: 'horizontal', tier: bothFront ? 0 : oneFront ? 1 : 2, rank: random() });
        }
      } else if (isWall(x, y - 1) && isWall(x, y + 1) && isFloor(x - 1, y) && isFloor(x + 1, y)) {
        const bothTop = isFloor(x - 1, y - 1) && isFloor(x + 1, y - 1);
        const bothBot = isFloor(x - 1, y + 1) && isFloor(x + 1, y + 1);
        const anySide =
          isFloor(x - 1, y - 1) || isFloor(x + 1, y - 1) || isFloor(x - 1, y + 1) || isFloor(x + 1, y + 1);
        if (anySide) {
          vCand.push({ x, y, dir: 'vertical', tier: bothTop && bothBot ? 0 : bothTop || bothBot ? 1 : 2, rank: random() });
        }
      }
    }
  }
  const sortDoor = (a, b) => a.tier - b.tier || a.rank - b.rank;
  hCand.sort(sortDoor);
  vCand.sort(sortDoor);
  const doors = [];
  const canAddDoor = d => !doors.some(p => Math.max(Math.abs(p.x - d.x), Math.abs(p.y - d.y)) < 6);
  let hc = 0;
  let vc = 0;
  for (const d of hCand) {
    if (hc >= 6) break;
    if (canAddDoor(d)) { doors.push({ x: d.x, y: d.y, dir: 'horizontal' }); hc++; }
  }
  for (const d of vCand) {
    if (vc >= 6) break;
    if (canAddDoor(d)) { doors.push({ x: d.x, y: d.y, dir: 'vertical' }); vc++; }
  }
  const nearDoor = (x, y, r = 2) => doors.some(d => Math.abs(d.x - x) <= r && Math.abs(d.y - y) <= r);

  // Shuffle all 10 Hololive member stalls so every seed gets rich non-repeating member variety!
  const stallDeck = [...FESTIVAL_STALL_SPECS].sort(() => random() - 0.5);
  let stallIdx = 0;
  const nextStallSpec = () => stallDeck[stallIdx++ % stallDeck.length];

  const yaguras = [];
  const stalls = [];
  const looseProps = [];
  const zones = [];
  const plazaTiles = new Set();

  // Helper: atomically claim footprint cells (rects = [{x, y, w, h}]), validate walkability, then commit callback
  function tryClaim(rects, minDistFromObjects, onCommit) {
    const claimed = new Set();
    for (const r of rects) {
      for (let dy = 0; dy < r.h; dy++) {
        for (let dx = 0; dx < r.w; dx++) {
          const px = r.x + dx;
          const py = r.y + dy;
          if (!isFloor(px, py) || nearAnchor(px, py, 3) || nearDoor(px, py, 2)) return false;
          if (r.needFront !== false && dy === r.h - 1 && !isFloor(px, py + 1)) return false;
          const k = py * w + px;
          if (claimed.has(k)) return false;
          claimed.add(k);
        }
      }
      if (minDistFromObjects > 0) {
        const all = [
          ...yaguras.map(o => ({ x: o.x + 1, y: o.y + 1 })),
          ...stalls.map(o => ({ x: o.x + 1, y: o.y })),
          ...looseProps.map(o => ({ x: o.x, y: o.y })),
        ];
        if (all.some(o => Math.abs(o.x - r.x) < minDistFromObjects && Math.abs(o.y - r.y) < minDistFromObjects)) {
          return false;
        }
      }
    }
    for (const k of claimed) cells[k] = StreetGen.BARRIER;
    if (StreetGen.validate(map).ok) {
      onCommit();
      return true;
    }
    for (const k of claimed) cells[k] = StreetGen.FLOOR;
    return false;
  }

  function findNorthWallRuns(minLen) {
    const runs = [];
    for (let y = 3; y < h - 5; y++) {
      let x = 3;
      while (x < w - 3) {
        if (isWall(x, y - 1) && isFloor(x, y) && isFloor(x, y + 1) && !nearAnchor(x, y, 3) && !nearDoor(x, y, 2)) {
          const sx = x;
          while (
            x < w - 3 &&
            isWall(x, y - 1) &&
            isFloor(x, y) &&
            isFloor(x, y + 1) &&
            !nearAnchor(x, y, 3) &&
            !nearDoor(x, y, 2)
          ) {
            x++;
          }
          if (x - sx >= minLen) runs.push({ x: sx, y, len: x - sx, rank: random() });
        } else {
          x++;
        }
      }
    }
    runs.sort((a, b) => a.rank - b.rank);
    return runs;
  }

  // 2. GRAND CENTRAL YAGURA PLAZA (zone[0]): 3x2 Yagura Tower + 1-2 Member Stalls along north wall + Lanterns & Benches!
  const bigRuns = findNorthWallRuns(8);
  for (const run of bigRuns) {
    if (yaguras.length >= 1) break;
    // Check an 8x7 open plaza pocket in front of this real north wall
    let openPlaza = true;
    for (let dy = 0; dy < 7 && openPlaza; dy++) {
      for (let dx = 0; dx < 8 && openPlaza; dx++) {
        if (!isFloor(run.x + dx, run.y + dy) || nearAnchor(run.x + dx, run.y + dy, 2) || nearDoor(run.x + dx, run.y + dy, 1)) {
          openPlaza = false;
        }
      }
    }
    if (!openPlaza) continue;
    const rx = run.x;
    const ry = run.y;
    const isBroken = level === 10;
    const st1 = nextStallSpec();
    const st2 = nextStallSpec();

    const rects = [
      // Two member Yatai stalls flush on the north wall flanking the plaza (3x1 each, 1-tile gap between!)
      { x: rx, y: ry, w: 3, h: 1 },
      { x: rx + 5, y: ry, w: 3, h: 1 },
      // Central 3x2 Yagura Drum Tower standing proudly in the plaza center (y = ry + 3 .. ry + 4)!
      { x: rx + 2, y: ry + 3, w: 3, h: 2 },
      // Flanking tall lantern pole & nobori flag + red bench / debris!
      { x: rx, y: ry + 4, w: 1, h: 1 },
      { x: rx + 6, y: ry + 4, w: 1, h: 1 },
      { x: rx + 6, y: ry + 2, w: 1, h: 1 },
    ];
    if (tryClaim(rects, 0, () => {
      stalls.push({ x: rx, y: ry, span: 3, spec: st1, broken: isBroken || random() < prof.brokenStallRate });
      stalls.push({ x: rx + 5, y: ry, span: 3, spec: st2, broken: isBroken || random() < prof.brokenStallRate });
      yaguras.push({ x: rx + 2, y: ry + 3, collapsed: isBroken });
      looseProps.push({ kind: 'festival-lantern-pole', x: rx, y: ry + 4, span: 1 });
      looseProps.push({ kind: 'nobori-banner', x: rx + 6, y: ry + 4, span: 1 });
      looseProps.push({ kind: isBroken ? 'lantern-debris' : 'sakadaru-barrel', x: rx + 6, y: ry + 2, span: 1 });
      zones.push({ id: 'yagura-plaza', name: prof.zone1Name, x: rx, y: ry, width: 8, height: 7 });
      for (let py = ry; py < ry + 7; py++) {
        for (let px = rx; px < rx + 8; px++) plazaTiles.add(py * w + px);
      }
    })) {
      break;
    }
  }

  // Fallback Yagura placement if no 8x7 wall-anchored plaza existed in this seed
  if (yaguras.length === 0) {
    for (let y = 5; y < h - 8 && yaguras.length === 0; y++) {
      for (let x = 5; x < w - 8 && yaguras.length === 0; x++) {
        let okArea = true;
        for (let dy = -1; dy <= 3 && okArea; dy++) {
          for (let dx = -1; dx <= 4 && okArea; dx++) {
            if (!isFloor(x + dx, y + dy) || nearAnchor(x + dx, y + dy, 2) || nearDoor(x + dx, y + dy, 2)) okArea = false;
          }
        }
        if (!okArea) continue;
        const isBroken = level === 10;
        tryClaim([{ x, y, w: 3, h: 2 }], 0, () => {
          yaguras.push({ x, y, collapsed: isBroken });
          zones.push({ id: 'yagura-plaza', name: prof.zone1Name, x: x - 1, y: y - 1, width: 6, height: 5 });
        });
      }
    }
  }

  // 3. SECONDARY MATSURI STALL STREET (zone[1]): 2 more Hololive Member Stalls + Mask Rack / Cart / Bench!
  const streetRuns = findNorthWallRuns(7);
  for (const run of streetRuns) {
    if (zones.length >= 2) break;
    if (zones.some(z => Math.abs(z.x - run.x) < 13 && Math.abs(z.y - run.y) < 11)) continue;
    let openDepth = true;
    for (let dy = 0; dy < 5 && openDepth; dy++) {
      for (let dx = 0; dx < 7 && openDepth; dx++) {
        if (!isFloor(run.x + dx, run.y + dy) || nearAnchor(run.x + dx, run.y + dy, 2) || nearDoor(run.x + dx, run.y + dy, 1)) {
          openDepth = false;
        }
      }
    }
    if (!openDepth) continue;
    const rx = run.x;
    const ry = run.y;
    const isBroken = level === 10;
    const stA = nextStallSpec();
    const stB = nextStallSpec();
    const rects = [
      { x: rx, y: ry, w: 3, h: 1 },
      { x: rx + 4, y: ry, w: 3, h: 1 },
      { x: rx + 1, y: ry + 3, w: 2, h: 1 },
      { x: rx + 4, y: ry + 3, w: 2, h: 1 },
      { x: rx, y: ry + 3, w: 1, h: 1 },
    ];
    tryClaim(rects, 5, () => {
      stalls.push({ x: rx, y: ry, span: 3, spec: stA, broken: isBroken || random() < prof.brokenStallRate });
      stalls.push({ x: rx + 4, y: ry, span: 3, spec: stB, broken: isBroken || random() < prof.brokenStallRate });
      looseProps.push({ kind: level === 8 ? 'mask-rack' : 'festival-cart', x: rx + 1, y: ry + 3, span: 2 });
      looseProps.push({ kind: 'festival-bench', x: rx + 4, y: ry + 3, span: 2 });
      looseProps.push({ kind: level === 10 ? 'lantern-debris' : 'festival-lantern-pole', x: rx, y: ry + 3, span: 1 });
      zones.push({ id: 'stall-alley', name: prof.zone2Name, x: rx, y: ry, width: 7, height: 5 });
    });
  }

  // 4. Additional Member Yatai Stalls along remaining north wall runs (target 7 total stalls per floor!)
  const stallRuns = findNorthWallRuns(4);
  for (const run of stallRuns) {
    if (stalls.length >= prof.stallTotal) break;
    const sx = run.x + (run.len >= 5 && random() < 0.5 ? run.len - 4 : 0);
    const sy = run.y;
    const sp = nextStallSpec();
    const broken = level === 10 || random() < prof.brokenStallRate;
    const hasSideProp = isFloor(sx + 3, sy) && isFloor(sx + 3, sy + 1) && !nearDoor(sx + 3, sy, 2);
    const rects = hasSideProp
      ? [{ x: sx, y: sy, w: 3, h: 1 }, { x: sx + 3, y: sy, w: 1, h: 1 }]
      : [{ x: sx, y: sy, w: 3, h: 1 }];
    tryClaim(rects, 6, () => {
      stalls.push({ x: sx, y: sy, span: 3, spec: sp, broken });
      if (hasSideProp) {
        const sideKind = broken
          ? 'lantern-debris'
          : (random() < 0.5 ? 'sakadaru-barrel' : 'nobori-banner');
        looseProps.push({ kind: sideKind, x: sx + 3, y: sy, span: 1 });
      }
    });
  }

  // 5. Wall-hugging festival micro-vignettes (mask racks, handcarts, red benches, stone lanterns, drums, 10F debris)
  const microRuns = findNorthWallRuns(3);
  const microPool =
    level === 8
      ? [
          (x, y) => [{ kind: 'mask-rack', x, y, span: 2 }, { kind: 'festival-lantern-pole', x: x + 2, y, span: 1 }],
          (x, y) => [{ kind: 'festival-bench', x, y, span: 2 }, { kind: 'toro-stone-lantern', x: x + 2, y, span: 1 }],
          (x, y) => [{ kind: 'festival-cart', x, y, span: 2 }, { kind: 'sakadaru-barrel', x: x + 2, y, span: 1 }],
          (x, y) => [{ kind: 'taiko-drum', x, y, span: 1 }, { kind: 'nobori-banner', x: x + 1, y, span: 1 }],
        ]
      : level === 9
        ? [
            (x, y) => [{ kind: 'mask-rack', x, y, span: 2 }, { kind: 'lantern-debris', x: x + 2, y, span: 1 }],
            (x, y) => [{ kind: 'festival-bench', x, y, span: 2 }, { kind: 'toro-stone-lantern', x: x + 2, y, span: 1 }],
            (x, y) => [{ kind: 'festival-cart', x, y, span: 2 }, { kind: 'nobori-banner', x: x + 2, y, span: 1 }],
            (x, y) => [{ kind: 'sakadaru-barrel', x, y, span: 1 }, { kind: 'taiko-drum', x: x + 1, y, span: 1 }],
          ]
        : [
            (x, y) => [{ kind: 'festival-cart', x, y, span: 2 }, { kind: 'lantern-debris', x: x + 2, y, span: 1 }],
            (x, y) => [{ kind: 'mask-rack', x, y, span: 2 }, { kind: 'lantern-debris', x: x + 2, y, span: 1 }],
            (x, y) => [{ kind: 'festival-bench', x, y, span: 2 }, { kind: 'toro-stone-lantern', x: x + 2, y, span: 1 }],
            (x, y) => [{ kind: 'lantern-debris', x, y, span: 1 }, { kind: 'sakadaru-barrel', x: x + 1, y, span: 1 }],
          ];

  let placedMicros = 0;
  for (const run of microRuns) {
    if (placedMicros >= 11) break;
    const offset = run.len >= 5 && random() < 0.5 ? run.len - 3 : 0;
    const tpl = microPool[Math.floor(random() * microPool.length)];
    const items = tpl(run.x + offset, run.y);
    const rects = items.map(it => ({ x: it.x, y: it.y, w: it.span, h: 1 }));
    if (tryClaim(rects, 5, () => {
      for (const it of items) looseProps.push(it);
    })) {
      placedMicros++;
    }
  }

  // 6. Side corridor lanterns, nobori flags & 10F scattered lantern debris for atmospheric rhythm
  const sideSpots = [];
  for (let y = 4; y < h - 4; y++) {
    for (let x = 4; x < w - 4; x++) {
      if (!isFloor(x, y) || nearAnchor(x, y, 3) || nearDoor(x, y, 2)) continue;
      const sideWall = isWall(x - 1, y) || isWall(x + 1, y);
      const wide = isFloor(x, y - 1) && isFloor(x, y + 1) && (isFloor(x - 1, y) || isFloor(x + 1, y));
      if (sideWall && wide && !isWall(x, y - 1)) sideSpots.push({ x, y, rank: random() });
    }
  }
  sideSpots.sort((a, b) => a.rank - b.rank);
  let sideCount = 0;
  for (const s of sideSpots) {
    if (sideCount >= 7) break;
    const kind =
      sideCount % 3 === 0
        ? 'festival-lantern-pole'
        : sideCount % 3 === 1
          ? (level === 10 ? 'lantern-debris' : 'nobori-banner')
          : 'toro-stone-lantern';
    if (tryClaim([{ x: s.x, y: s.y, w: 1, h: 1 }], 6, () => {
      looseProps.push({ kind, x: s.x, y: s.y, span: 1 });
    })) {
      sideCount++;
    }
  }

  return { plazaTiles, yaguras, stalls, looseProps, doors, zones };
}

function buildFestivalWallDecorations(map, built, level, prof) {
  const { w, h, cells } = map;
  const random = StreetGen.random(`${map.seed}:festival-wall-decos-f${level}`);
  const isWall = (x, y) => x >= 0 && y >= 0 && x < w && y < h && cells[y * w + x] === StreetGen.WALL;
  const isRawFloor = (x, y) => x >= 0 && y >= 0 && x < w && y < h && cells[y * w + x] !== StreetGen.WALL;

  // Avoid placing wall fixtures directly behind tall overhanging stalls, yaguras, lantern poles, nobori, mask racks!
  const tallKinds = new Set(['festival-lantern-pole', 'nobori-banner', 'mask-rack', 'toro-stone-lantern', 'festival-cart']);
  const blocked = new Set();
  for (const d of built.doors) {
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) blocked.add((d.y + dy) * w + (d.x + dx));
  }
  for (const st of built.stalls) {
    for (let dx = 0; dx < st.span; dx++) blocked.add((st.y - 1) * w + (st.x + dx));
  }
  for (const yg of built.yaguras) {
    for (let dx = 0; dx < 3; dx++) blocked.add((yg.y - 1) * w + (yg.x + dx));
  }
  for (const p of built.looseProps) {
    if (!tallKinds.has(p.kind)) continue;
    for (let dx = 0; dx < p.span; dx++) blocked.add((p.y - 1) * w + (p.x + dx));
  }
  for (const pt of [map.upstairs, map.exit]) {
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) blocked.add((pt.y + dy) * w + (pt.x + dx));
  }

  const nearZone = (x, y) =>
    built.zones.some(z => x >= z.x - 5 && x <= z.x + z.width + 5 && y >= z.y - 4 && y <= z.y + z.height + 4);

  const candidates = [];
  for (let y = 1; y < h - 2; y++) {
    for (let x = 1; x < w - 2; x++) {
      if (isWall(x, y) && isWall(x + 1, y) && isRawFloor(x, y + 1) && isRawFloor(x + 1, y + 1)) {
        if (!blocked.has(y * w + x) && !blocked.has(y * w + x + 1)) {
          candidates.push({ x, y, span: 2, tier: nearZone(x, y) ? 0 : 1, rank: random() });
        }
      }
    }
  }
  candidates.sort((a, b) => a.tier - b.tier || a.rank - b.rank);

  const used = new Set();
  const decos = [];
  const wideTypes = ['lantern-garland', 'festival-crest-banner', 'wooden-lattice', 'festival-poster'];

  for (const c of candidates) {
    if (decos.length >= prof.wallDecoTarget) break;
    let conflict = false;
    for (let dx = -1; dx <= c.span; dx++) {
      if (used.has(c.y * w + (c.x + dx))) conflict = true;
    }
    if (conflict) continue;
    const id = wideTypes[Math.floor(random() * wideTypes.length)];
    const seedInt = ((c.x * 73856093) ^ (c.y * 19349663) ^ (level * 83492791)) >>> 0;
    const sprite = typeof document !== 'undefined' ? renderFestivalWallFixtureSprite(id, seedInt, level) : null;
    decos.push({ id, x: c.x, y: c.y, span: 2, sprite });
    used.add(c.y * w + c.x);
    used.add(c.y * w + c.x + 1);
  }

  // Add a few 1-tile hanging wall lanterns in remaining gaps
  const lCand = [];
  for (let y = 1; y < h - 2; y++) {
    for (let x = 1; x < w - 1; x++) {
      if (isWall(x, y) && isRawFloor(x, y + 1) && !blocked.has(y * w + x) && !used.has(y * w + x)) {
        if (!used.has(y * w + x - 1) && !used.has(y * w + x + 1)) {
          lCand.push({ x, y, tier: nearZone(x, y) ? 0 : 1, rank: random() });
        }
      }
    }
  }
  lCand.sort((a, b) => a.tier - b.tier || a.rank - b.rank);
  let lCount = 0;
  for (const s of lCand) {
    if (lCount >= 10) break;
    if (decos.some(d => d.id === 'wall-lantern' && Math.abs(d.x - s.x) < 6 && Math.abs(d.y - s.y) < 6)) continue;
    const seedInt = ((s.x * 2654435761) ^ (s.y * 2246822519) ^ (level * 3266489917)) >>> 0;
    const sprite = typeof document !== 'undefined' ? renderFestivalWallFixtureSprite('wall-lantern', seedInt, level) : null;
    decos.push({ id: 'wall-lantern', x: s.x, y: s.y, span: 1, sprite });
    used.add(s.y * w + s.x);
    lCount++;
  }

  return decos;
}
