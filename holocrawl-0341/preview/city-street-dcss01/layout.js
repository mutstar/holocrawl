// Residual City 1-3F (Concert Venue Approach Street) organic urban layout generator.
// Instead of robotic symmetric 2-row zone boxes, street props snap naturally to building walls
// and form realistic asymmetric urban vignettes:
//  - Wall-hugging Vending Nooks ([vending][trash-bin] flush against north wall + bench nearby)
//  - Corner Load-in Cargo Piles ([boxes][boxes] tucked into wall corners + cones)
//  - Continuous Queue Corrals (linked 2-tile fences + venue kiosk facing open plaza)
//  - Asymmetric Plaza Seating Islands (clustered [planter][bench][planter] + single corner lamp)

function buildCityStreet(seed, floor = 1) {
  const level = Math.max(1, Math.min(3, Number(floor) || 1));
  const profile = {
    courts: 8,
    wideChance: 0.72,
    extraLinks: 0.92,
    avenues: 2,
    minRoomWidth: 8,
    minRoomHeight: 6,
  };

  for (let attempt = 0; attempt < 20; attempt++) {
    const map = StreetGen.generate(`${seed}:city-street-f${level}:${attempt}`, 80, 70, 'floor', profile);
    map.level = level;
    for (const { x, y } of map.props) map.cells[y * map.w + x] = StreetGen.FLOOR;
    map.props = [];

    const extras = populateOrganicStreet(map, level);
    map.validation = StreetGen.validate(map);
    map.path = StreetGen.route(map, map.start, map.exit);
    if (map.validation.ok && map.path.length > 0 && extras.zones.length >= 2) {
      return { map, level, ...extras };
    }
  }
  throw Error(`Could not build Residual City street floor ${level}`);
}

function populateOrganicStreet(map, level) {
  const { w, h, cells, start, upstairs, exit } = map;
  const random = StreetGen.random(`${map.seed}:organic-street-f${level}`);
  const isFloor = (x, y) => x >= 0 && y >= 0 && x < w && y < h && cells[y * w + x] === StreetGen.FLOOR;
  const isWall = (x, y) => x >= 0 && y >= 0 && x < w && y < h && cells[y * w + x] === StreetGen.WALL;
  const nearAnchor = (x, y, r = 3) =>
    [start, upstairs, exit].some(p => Math.abs(p.x - x) <= r && Math.abs(p.y - y) <= r);

  // 1. Place arched urban glass double doors in BOTH horizontal & vertical real doorways!
  //    Prefer clean architectural wall entrances (with visible 22px front walls on horizontal doors,
  //    and clean vertical wall dividers on vertical doors) rather than mid-pipe floating doors.
  const hCandidates = [];
  const vCandidates = [];
  for (let y = 3; y < h - 3; y++) {
    for (let x = 3; x < w - 3; x++) {
      if (!isFloor(x, y) || nearAnchor(x, y, 3)) continue;
      if (isWall(x - 1, y) && isWall(x + 1, y) && isFloor(x, y - 1) && isFloor(x, y + 1)) {
        const bothFront = isFloor(x - 1, y + 1) && isFloor(x + 1, y + 1);
        const oneFront = isFloor(x - 1, y + 1) || isFloor(x + 1, y + 1);
        const bothBack = isFloor(x - 1, y - 1) && isFloor(x + 1, y - 1);
        if (bothFront || oneFront || bothBack) {
          const tier = bothFront ? 0 : oneFront ? 1 : 2;
          hCandidates.push({ x, y, dir: 'horizontal', tier, rank: random() });
        }
      } else if (isWall(x, y - 1) && isWall(x, y + 1) && isFloor(x - 1, y) && isFloor(x + 1, y)) {
        const bothTopSides = isFloor(x - 1, y - 1) && isFloor(x + 1, y - 1);
        const bothBotSides = isFloor(x - 1, y + 1) && isFloor(x + 1, y + 1);
        const anySide =
          isFloor(x - 1, y - 1) || isFloor(x + 1, y - 1) || isFloor(x - 1, y + 1) || isFloor(x + 1, y + 1);
        if (anySide) {
          const tier = bothTopSides && bothBotSides ? 0 : bothTopSides || bothBotSides ? 1 : 2;
          vCandidates.push({ x, y, dir: 'vertical', tier, rank: random() });
        }
      }
    }
  }
  const sortDoor = (a, b) => a.tier - b.tier || a.rank - b.rank;
  hCandidates.sort(sortDoor);
  vCandidates.sort(sortDoor);
  const doors = [];
  const canAddDoor = d => !doors.some(p => Math.max(Math.abs(p.x - d.x), Math.abs(p.y - d.y)) < 6);
  let hCount = 0;
  let vCount = 0;
  for (const d of hCandidates) {
    if (hCount >= 6) break;
    if (canAddDoor(d)) {
      doors.push({ x: d.x, y: d.y, dir: 'horizontal' });
      hCount++;
    }
  }
  for (const d of vCandidates) {
    if (vCount >= 6) break;
    if (canAddDoor(d)) {
      doors.push({ x: d.x, y: d.y, dir: 'vertical' });
      vCount++;
    }
  }
  const nearDoor = (x, y, r = 2) => doors.some(d => Math.abs(d.x - x) <= r && Math.abs(d.y - y) <= r);

  const looseProps = [];
  const zones = []; // Named focal points for preview camera navigation (no debug overlay!)
  const plazaTiles = new Set();

  // Helper: atomically place a cohesive cluster of props (keeps walkability 100% validated)
  function tryPlaceCluster(items, minDistFromClusters = 5) {
    for (const item of items) {
      for (let dx = 0; dx < item.span; dx++) {
        const px = item.x + dx;
        const py = item.y;
        if (!isFloor(px, py) || nearAnchor(px, py, 3) || nearDoor(px, py, 2)) return false;
        // Must have walkable space in front (south) so it never blocks a doorway or feels buried
        if (item.needFront !== false && !isFloor(px, py + 1)) return false;
      }
      if (
        minDistFromClusters > 0 &&
        looseProps.some(p => Math.abs(p.x - item.x) < minDistFromClusters && Math.abs(p.y - item.y) < minDistFromClusters)
      ) {
        return false;
      }
    }
    // Check internal overlap within the cluster itself
    const claimed = new Set();
    for (const item of items) {
      for (let dx = 0; dx < item.span; dx++) {
        const k = item.y * w + (item.x + dx);
        if (claimed.has(k)) return false;
        claimed.add(k);
      }
    }
    for (const k of claimed) cells[k] = StreetGen.BARRIER;
    if (StreetGen.validate(map).ok) {
      for (const item of items) looseProps.push({ kind: item.kind, x: item.x, y: item.y, span: item.span });
      return true;
    }
    for (const k of claimed) cells[k] = StreetGen.FLOOR;
    return false;
  }

  // Helper: find continuous straight north-wall floor runs (wall at y-1, floor at y and y+1)
  function findNorthWallRuns(minLen) {
    const runs = [];
    for (let y = 3; y < h - 4; y++) {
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

  // 2. Floor-specific signature urban vignette anchored strictly to REAL solid north walls (zero floating props!)
  const solidWallRuns = findNorthWallRuns(7);
  for (const run of solidWallRuns) {
    if (zones.length >= 1) break;
    // Check we have at least 6 tiles of open depth in front of this real wall run
    let openDepth = true;
    for (let dy = 0; dy < 6 && openDepth; dy++) {
      for (let dx = 0; dx < 7 && openDepth; dx++) {
        if (!isFloor(run.x + dx, run.y + dy) || nearAnchor(run.x + dx, run.y + dy, 2) || nearDoor(run.x + dx, run.y + dy, 1)) {
          openDepth = false;
        }
      }
    }
    if (!openDepth) continue;
    const rx = run.x;
    const ry = run.y;
    let cluster, zoneName;

    if (level === 1) {
      // 1F: Authentic Concert Venue Rest Plaza — big 2-tile vending + compact trash-bin on north wall + park bench island + tall streetlamp!
      zoneName = '공연장 입구 쉼터';
      cluster = [
        { kind: 'vending-machine', x: rx + 1, y: ry, span: 2 },
        { kind: 'trash-bin', x: rx + 3, y: ry, span: 1 },
        { kind: 'kiosk-sign', x: rx + 6, y: ry, span: 1 },
        { kind: 'planter', x: rx + 2, y: ry + 3, span: 1 },
        { kind: 'street-bench', x: rx + 3, y: ry + 3, span: 2 },
        { kind: 'planter', x: rx + 5, y: ry + 3, span: 1 },
        { kind: 'street-lamp', x: rx, y: ry + 3, span: 1 },
      ];
    } else if (level === 2) {
      // 2F: Real Staggered Concert Queue Gate — continuous 4-tile barricade + cones + tall kiosk + big 2-tile vending + tall lamp
      zoneName = '공연장 대기열 게이트';
      cluster = [
        { kind: 'street-lamp', x: rx, y: ry + 1, span: 1 },
        { kind: 'kiosk-sign', x: rx + 3, y: ry, span: 1 },
        { kind: 'vending-machine', x: rx + 5, y: ry, span: 2 },
        { kind: 'queue-fence', x: rx + 1, y: ry + 3, span: 2 },
        { kind: 'queue-fence', x: rx + 3, y: ry + 3, span: 2 },
        { kind: 'traffic-cones', x: rx + 5, y: ry + 3, span: 1 },
        { kind: 'street-bench', x: rx + 1, y: ry + 5, span: 2 },
      ];
    } else {
      // 3F: Pre-Market Goods Load-In Yard — corner cargo pile + safety cones + big 2-tile vending & bin + tall lamp
      zoneName = '굿즈 반입 작업장';
      cluster = [
        { kind: 'delivery-boxes', x: rx, y: ry, span: 1 },
        { kind: 'delivery-boxes', x: rx + 1, y: ry, span: 1 },
        { kind: 'delivery-boxes', x: rx, y: ry + 1, span: 1 },
        { kind: 'traffic-cones', x: rx + 2, y: ry + 1, span: 1 },
        { kind: 'vending-machine', x: rx + 4, y: ry, span: 2 },
        { kind: 'trash-bin', x: rx + 6, y: ry, span: 1 },
        { kind: 'street-lamp', x: rx + 4, y: ry + 4, span: 1 },
        { kind: 'queue-fence', x: rx + 1, y: ry + 4, span: 2 },
      ];
    }

    if (tryPlaceCluster(cluster, 0)) {
      zones.push({
        id: 'venue-plaza',
        name: zoneName,
        x: rx,
        y: ry,
        width: 7,
        height: 6,
      });
    }
  }

  // 3. Second distinct street vignette on a different wall run (so every floor has 2 totally different focal scenes!)
  const wallRuns = findNorthWallRuns(6);
  for (const run of wallRuns) {
    if (zones.length >= 2) break;
    if (zones.some(z => Math.abs(z.x - run.x) < 12 && Math.abs(z.y - run.y) < 10)) continue;
    const rx = run.x + 1;
    const ry = run.y;
    const cluster =
      level === 1
        ? [
            // 1F secondary: Queue fence pair + flower planter beside building facade
            { kind: 'street-lamp', x: rx, y: ry, span: 1 },
            { kind: 'street-bench', x: rx + 2, y: ry, span: 2 },
            { kind: 'planter', x: rx + 4, y: ry, span: 1 },
            { kind: 'queue-fence', x: rx + 1, y: ry + 3, span: 2 },
          ]
        : level === 2
          ? [
              // 2F secondary: Load-in delivery corner + cones + trash bin
              { kind: 'delivery-boxes', x: rx, y: ry, span: 1 },
              { kind: 'delivery-boxes', x: rx + 1, y: ry, span: 1 },
              { kind: 'traffic-cones', x: rx + 2, y: ry + 1, span: 1 },
              { kind: 'trash-bin', x: rx + 4, y: ry, span: 1 },
            ]
          : [
              // 3F secondary: Rest bench + kiosk + lamp along street side
              { kind: 'street-lamp', x: rx, y: ry, span: 1 },
              { kind: 'kiosk-sign', x: rx + 2, y: ry, span: 1 },
              { kind: 'street-bench', x: rx + 1, y: ry + 3, span: 2 },
              { kind: 'planter', x: rx + 3, y: ry + 3, span: 1 },
            ];
    if (tryPlaceCluster(cluster, 5)) {
      zones.push({
        id: 'queue-bay',
        name: level === 1 ? '공연장 대기 쉼터' : level === 2 ? '장비 반입 코너' : '상점가 진입 쉼터',
        x: rx - 1,
        y: ry,
        width: 7,
        height: 5,
      });
    }
  }

  // 4. Organic Wall-Hugging Street Micro-Vignettes scattered irregularly along building facades!
  //    (Real streets have vending pairs, bench+planter nooks, corner boxes, and spaced streetlamps!)
  const microRuns = findNorthWallRuns(3);
  const microTemplates = [
    // A. Big 2-tile vending machine + compact recycling bin immediately beside it!
    (x, y) => [
      { kind: 'vending-machine', x, y, span: 2 },
      { kind: 'trash-bin', x: x + 2, y, span: 1 },
    ],
    // B. Wall bench + potted planter right beside it
    (x, y) => [
      { kind: 'street-bench', x, y, span: 2 },
      { kind: 'planter', x: x + 2, y, span: 1 },
    ],
    // C. Corner delivery cartons + safety cone tucked near wall
    (x, y) => [
      { kind: 'delivery-boxes', x, y, span: 1 },
      ...(level >= 2 ? [{ kind: 'traffic-cones', x: x + 1, y, span: 1 }] : []),
    ],
    // D. Tall streetlamp + nearby planter
    (x, y) => [
      { kind: 'street-lamp', x, y: y + 1, span: 1 },
      ...(random() < 0.55 ? [{ kind: 'planter', x: x + 1, y, span: 1 }] : []),
    ],
    // E. Standing venue kiosk or big 2-tile vending machine against wall
    (x, y) =>
      random() < 0.5
        ? [{ kind: 'kiosk-sign', x, y, span: 1 }]
        : [{ kind: 'vending-machine', x, y, span: 2 }],
  ];

  let placedMicros = 0;
  const maxMicros = 13;
  for (const run of microRuns) {
    if (placedMicros >= maxMicros) break;
    // Pick an irregular offset along the wall run (left corner, right corner, or slightly offset)
    const offset = run.len >= 5 && random() < 0.5 ? run.len - 3 : Math.floor(random() * Math.min(2, run.len - 2));
    const tx = run.x + offset;
    const ty = run.y;
    const tpl = microTemplates[Math.floor(random() * microTemplates.length)];
    if (tryPlaceCluster(tpl(tx, ty), 5)) {
      placedMicros++;
    }
  }

  // 5. A few lone streetlamps & planters along south/side street corners for vertical rhythm
  const cornerSpots = [];
  for (let y = 4; y < h - 4; y++) {
    for (let x = 4; x < w - 4; x++) {
      if (!isFloor(x, y) || nearAnchor(x, y, 3) || nearDoor(x, y, 2)) continue;
      const sideWall = isWall(x - 1, y) || isWall(x + 1, y);
      const wide = isFloor(x, y - 1) && isFloor(x, y + 1) && (isFloor(x - 1, y) || isFloor(x + 1, y));
      if (sideWall && wide && !isWall(x, y - 1)) cornerSpots.push({ x, y, rank: random() });
    }
  }
  cornerSpots.sort((a, b) => a.rank - b.rank);
  let sideCount = 0;
  for (const s of cornerSpots) {
    if (sideCount >= 6) break;
    const kind = sideCount % 3 === 0 ? 'street-lamp' : sideCount % 3 === 1 ? 'planter' : 'trash-bin';
    if (tryPlaceCluster([{ kind, x: s.x, y: s.y, span: 1 }], 6)) {
      sideCount++;
    }
  }

  return { plazaTiles, looseProps, doors, zones };
}
