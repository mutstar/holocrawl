function placeBroadcastProps(map, station, wallSites, doors, inEntrance, stageSite) {
  const {w, h, cells, seed, floor} = map;
  const stairs = [map.upstairs, map.exit];
  const distance = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
  const location = (x, y) => y * w + x;
  const random = StreetGen.random(`${seed}:broadcast-props-f${floor}`);
  const wallProps = [{...station, type: 'onAir'}];
  const windowOffsets = [-2, -1, 1, 2];
  const stationWalls = wallSites.filter(({x, y}) => !inEntrance(x, y));
  const wallKeys = new Set(stationWalls.map(({x, y}) => `${x},${y}`));
  const wallObstacles = [...stairs, ...doors];
  const occupiedWall = new Set([location(station.x, station.y)]);
  const addWallProp = prop => {
    wallProps.push(prop);
    const fw = prop.footW || 1;
    for (let dx = 0; dx < fw; dx++) occupiedWall.add(location(prop.x + dx, prop.y));
  };

  // 1. Main broadcast station facade (hero landmark)
  for (const dx of windowOffsets) {
    const x = station.x + dx;
    if (wallKeys.has(`${x},${station.y}`) && !occupiedWall.has(location(x, station.y))) {
      addWallProp({x, y: station.y, type: 'window'});
    }
  }
  const frontFixtures = [
    {type: 'stationEmblem', dx: -3}, {type: 'scheduleBoard', dx: 3},
    {type: 'speaker', dx: -5}, {type: 'securityCamera', dx: 5},
  ];
  for (const {type, dx} of frontFixtures) {
    const x = station.x + dx;
    if (wallKeys.has(`${x},${station.y}`) && !occupiedWall.has(location(x, station.y)) &&
        wallObstacles.every(f => distance({x, y: station.y}, f) >= 2)) {
      addWallProp({x, y: station.y, type});
    }
  }
  if (floor >= 13) {
    const bays = stationWalls.filter(({x, y}) =>
      wallKeys.has(`${x + 1},${y}`) &&
      !occupiedWall.has(location(x, y)) && !occupiedWall.has(location(x + 1, y)) &&
      wallObstacles.every(f => distance({x, y}, f) >= 2 && distance({x: x + 1, y}, f) >= 2));
    const screen = bays.sort((a, b) => distance(a, station) - distance(b, station))[0];
    if (screen) {
      addWallProp({...screen, type: 'noiseScreen', footW: 2});
    } else if (windowOffsets.slice(0, 2).every(dx => wallKeys.has(`${station.x + dx},${station.y}`))) {
      wallProps.splice(1, 2, {x: station.x - 2, y: station.y, type: 'noiseScreen', footW: 2});
    }
  }

  // 2. Secondary studio bay facades spread across distant rooms (2-3 themed wall clusters)
  const bayCenters = [station];
  const wallRuns = [];
  for (const site of stationWalls) {
    if (wallKeys.has(`${site.x - 1},${site.y}`)) continue;
    let len = 0;
    while (wallKeys.has(`${site.x + len},${site.y}`)) len++;
    if (len >= 5) wallRuns.push({x: site.x, y: site.y, len, rank: random()});
  }
  wallRuns.sort((a, b) => a.rank - b.rank);
  const secondaryPatterns = [
    cx => [
      {x: cx - 1, type: 'window'},
      {x: cx, type: 'onAir'},
      {x: cx + 1, type: 'window'},
      {x: cx + 2, type: 'speaker'},
    ],
    cx => (floor >= 13
      ? [
          {x: cx - 1, type: 'noiseScreen', footW: 2},
          {x: cx + 1, type: 'scheduleBoard'},
          {x: cx - 2, type: 'securityCamera'},
        ]
      : [
          {x: cx - 1, type: 'window'},
          {x: cx, type: 'window'},
          {x: cx + 1, type: 'stationEmblem'},
          {x: cx - 2, type: 'scheduleBoard'},
        ]),
    cx => [
      {x: cx - 1, type: 'window'},
      {x: cx, type: 'window'},
      {x: cx + 1, type: 'programPoster'},
      {x: cx - 2, type: 'signalBox'},
    ],
  ];
  let secondaryCount = 0;
  for (const run of wallRuns) {
    if (secondaryCount >= 3) break;
    const cx = run.x + Math.floor(run.len / 2);
    const center = {x: cx, y: run.y};
    if (bayCenters.some(b => distance(b, center) < 12)) continue;
    const items = secondaryPatterns[secondaryCount % secondaryPatterns.length](cx).map(it => ({...it, y: run.y}));
    const valid = items.every(it => {
      const fw = it.footW || 1;
      for (let dx = 0; dx < fw; dx++) {
        const px = it.x + dx;
        if (!wallKeys.has(`${px},${it.y}`) || occupiedWall.has(location(px, it.y))) return false;
        if (wallObstacles.some(f => distance({x: px, y: it.y}, f) < 2)) return false;
      }
      return true;
    });
    if (!valid) continue;
    for (const it of items) addWallProp(it);
    bayCenters.push(center);
    secondaryCount++;
  }

  // 3. Proportional broadcast wall fixtures (~14% of exposed north walls, DCSS readable density)
  const wallOrder = stationWalls.map(site => ({site, rank: random()})).sort((a, b) => a.rank - b.rank);
  const equipmentPool = [
    'speaker', 'securityCamera', 'signalBox', 'programPoster',
    'conduit', 'vent', 'scheduleBoard', 'stationEmblem',
    'speaker', 'programPoster', 'conduit', 'vent',
  ];
  const targetWallTiles = Math.max(32, Math.min(52, Math.round(stationWalls.length * 0.145)));
  const wallTileCount = () => wallProps.reduce((sum, p) => sum + (p.footW || 1), 0);
  let eqIdx = 0;
  for (const {site} of wallOrder) {
    if (wallTileCount() >= targetWallTiles) break;
    if (occupiedWall.has(location(site.x, site.y))) continue;
    if (wallObstacles.some(f => distance(site, f) < 2)) continue;
    const tooClose = wallProps.some(prop =>
      distance(site, prop) < 3 || (prop.footW === 2 && distance(site, {x: prop.x + 1, y: prop.y}) < 3));
    if (tooClose) continue;
    const type = equipmentPool[eqIdx++ % equipmentPool.length];
    addWallProp({...site, type});
  }

  // 4. Safe floor prop placement via Passage124 (hero forecourt + distant crew hubs + spaced accents -> ~1.6%-2.1% floor)
  const open = Uint8Array.from(cells, cell => Number(cell === StreetGen.FLOOR));
  const front = {x: station.x, y: station.y + 2};
  const safety = Passage124.create({
    w, h, open, seed: `${seed}:f${floor}`,
    specials: [
      ...stairs.map(stair => ({...stair, radius: 2})),
      ...doors.map(door => ({...door, radius: 1})),
      ...(stageSite ? [{...stageSite, radius: 1}] : []),
      {...front, radius: 1},
    ],
  });
  const sites = [];
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
    const i = location(x, y);
    if (open[i] && !safety.protectedCells[i]) sites.push({x, y, rank: random()});
  }
  const canFit = (x, y, footW = 1, footH = 1) => {
    for (let py = y; py < y + footH; py++) for (let px = x; px < x + footW; px++) {
      if (px < 1 || py < 1 || px >= w - 1 || py >= h - 1) return false;
      const i = location(px, py);
      if (!open[i] || safety.protectedCells[i]) return false;
    }
    return true;
  };
  const requested = [];
  const reservedReq = [];
  const nearRequested = (x, y, minDist = 2) =>
    reservedReq.some(r => Math.abs(r.x - x) < minDist && Math.abs(r.y - y) < minDist);

  function addNearest(target, spec, minDist = 2, maxSearch = 14) {
    const {type, footW = 1, footH = 1} = spec;
    const footFree = (x, y) => {
      for (let dy = 0; dy < footH; dy++) {
        for (let dx = 0; dx < footW; dx++) {
          if (nearRequested(x + dx, y + dy, minDist)) return false;
        }
      }
      return true;
    };
    const candidates = sites
      .filter(({x, y}) =>
        distance({x, y}, target) <= maxSearch &&
        canFit(x, y, footW, footH) &&
        footFree(x, y))
      .sort((a, b) => distance(a, target) - distance(b, target) || a.rank - b.rank);
    if (!candidates.length) return null;
    const picked = candidates[0];
    requested.push({x: picked.x, y: picked.y, footW, footH, type});
    for (let dy = 0; dy < footH; dy++) {
      for (let dx = 0; dx < footW; dx++) reservedReq.push({x: picked.x + dx, y: picked.y + dy});
    }
    return picked;
  }

  // 4a. Hero Broadcast Station Forecourt (classic OB van + camera/light crew)
  const heroSpecs = [
    {type: 'van', footW: 3, footH: 2, dx: -8, dy: 3, maxSearch: 999},
    {type: 'queueBarrier', footW: 2, dx: 3, dy: 2},
    {type: 'camera', dx: -3, dy: 3},
    {type: 'studioLight', dx: 2, dy: 4},
    {type: 'equipmentCases', dx: -7, dy: 0},
    {type: 'cable', dx: -4, dy: 5},
    {type: 'clapperboard', dx: 5, dy: 5},
    {type: 'monitorRack', dx: 7, dy: 1},
  ];
  for (const spec of heroSpecs) {
    addNearest({x: front.x + spec.dx, y: front.y + spec.dy}, spec, 2, spec.maxSearch || 18);
  }

  // 4b. Distant Broadcast Crew Vignette Hubs (4-5 spatially separated rooms across the 80x70 map)
  const hubAnchors = [front];
  const shuffledSites = [...sites].sort((a, b) => a.rank - b.rank);
  for (let hIdx = 0; hIdx < 5; hIdx++) {
    // Farthest-point selection among safe floor sites so hubs spread evenly across empty rooms
    let best = null;
    let bestScore = -1;
    for (const s of shuffledSites) {
      const minD = Math.min(...hubAnchors.map(a => distance(s, a)));
      if (minD < 13) continue;
      if (minD > bestScore) {
        bestScore = minD;
        best = s;
      }
    }
    if (!best) break;
    hubAnchors.push(best);
  }

  const hubTemplates = [
    // Field Camera Crew
    [
      {type: 'camera', dx: 0, dy: 0},
      {type: 'studioLight', dx: 2, dy: 0},
      {type: 'cable', dx: -2, dy: 1},
      {type: 'clapperboard', dx: 1, dy: 2},
      {type: 'equipmentCases', dx: -2, dy: -1},
    ],
    // Satellite Uplink Relay Corner
    [
      {type: 'satelliteDish', dx: 0, dy: 0},
      {type: 'monitorRack', dx: 2, dy: 0},
      {type: 'equipmentCases', dx: -2, dy: 1},
      {type: 'cable', dx: 0, dy: 2},
      {type: 'studioLight', dx: 3, dy: 2},
    ],
    // Crowd Control & Equipment Load-in Bay
    [
      {type: 'queueBarrier', footW: 2, dx: 0, dy: 0},
      {type: 'equipmentCart', dx: -2, dy: 1},
      {type: 'equipmentCases', dx: 3, dy: 0},
      {type: 'studioLight', dx: 0, dy: 2},
    ],
    // Mobile Monitor & Production Desk
    [
      {type: 'monitorRack', dx: 0, dy: 0},
      {type: 'equipmentCart', dx: 2, dy: 0},
      {type: 'camera', dx: -2, dy: 1},
      {type: 'cable', dx: 1, dy: 2},
      {type: 'clapperboard', dx: -1, dy: -2},
    ],
    // Back-Alley Relay & Barriers
    [
      {type: 'queueBarrier', footW: 2, dx: 0, dy: 0},
      {type: 'satelliteDish', dx: -2, dy: 0},
      {type: 'equipmentCases', dx: 3, dy: 1},
      {type: 'cable', dx: 0, dy: 2},
    ],
  ];

  for (let i = 1; i < hubAnchors.length; i++) {
    const anchor = hubAnchors[i];
    const tpl = hubTemplates[(i - 1) % hubTemplates.length];
    for (const spec of tpl) {
      addNearest({x: anchor.x + spec.dx, y: anchor.y + spec.dy}, spec, 2, 10);
    }
  }

  // 4c. Spaced Corridor / Room-Edge Studio Gear (fills large sterile rooms while keeping >= 98% open floor)
  const accentTypes = [
    'equipmentCases', 'equipmentCart', 'studioLight', 'cable',
    'monitorRack', 'camera', 'satelliteDish', 'clapperboard',
  ];
  const targetProps = 42;
  let accentIdx = 0;
  for (const s of shuffledSites) {
    if (requested.length >= targetProps) break;
    if (nearRequested(s.x, s.y, 6)) continue;
    // Prefer wall-adjacent tiles for natural street/studio rhythm
    const touchesWall = !open[location(s.x, s.y - 1)] || !open[location(s.x - 1, s.y)] || !open[location(s.x + 1, s.y)];
    if (!touchesWall) continue;
    const type = accentTypes[accentIdx++ % accentTypes.length];
    requested.push({x: s.x, y: s.y, footW: 1, footH: 1, type});
    reservedReq.push({x: s.x, y: s.y});
  }

  const ground = safety.place(requested);
  return {front, wallProps, groundProps: ground.placed, blocked: ground.blocked};
}
