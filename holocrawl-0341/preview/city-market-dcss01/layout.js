// Residual City 4-7F (Goods Shopping Arcade) organic layout & progressive 4F->7F storefront generator.
// Preserves floor-distinct MarketProfiles geometry while applying approved Residual City standards:
// - Balanced horizontal & vertical D-1 doorways at real room entrances
// - Organic wall-hugging merch & logistics vignettes (zero robotic grids)
// - Progressive 4F->7F shutter transition & clean storefront placement avoiding tall overhanging props

const MARKET_FLOOR_PROFILES = {
  4: {
    name: '4층 · 상점가 초입',
    zone1Name: '메인 굿즈 아케이드 광장',
    zone2Name: '의류·배지 셀렉트 코너',
    gen: { courts: 5, wideChance: 0.72, extraLinks: 0.88, avenues: 3, minRoomWidth: 7, minRoomHeight: 6 },
    storefrontTarget: 26,
    closedRate: 0.08,
    halfRate: 0.12,
  },
  5: {
    name: '5층 · 진열 골목',
    zone1Name: '굿즈 진열 셀렉트 숍',
    zone2Name: '가챠·포스터 아케이드',
    gen: { courts: 4, wideChance: 0.45, extraLinks: 0.98, avenues: 2, minRoomWidth: 7, minRoomHeight: 6 },
    storefrontTarget: 30,
    closedRate: 0.14,
    halfRate: 0.2,
  },
  6: {
    name: '6층 · 배송 뒷골목',
    zone1Name: '굿즈 하역·적재 작업장',
    zone2Name: '뒷골목 물류 대기 구역',
    gen: { courts: 4, wideChance: 0.65, extraLinks: 0.78, avenues: 2, minRoomWidth: 7, minRoomHeight: 6 },
    storefrontTarget: 24,
    closedRate: 0.34,
    halfRate: 0.32,
  },
  7: {
    name: '7층 · 셔터 거리',
    zone1Name: '폐점 셔터 아케이드',
    zone2Name: '방치된 하역 통로',
    gen: { courts: 3, wideChance: 0.45, extraLinks: 1.05, avenues: 2, minRoomWidth: 7, minRoomHeight: 6 },
    storefrontTarget: 30,
    closedRate: 0.68,
    halfRate: 0.18,
  },
};

function buildCityMarket(seed, floor = 4) {
  const level = Math.max(4, Math.min(7, Number(floor) || 4));
  const prof = MARKET_FLOOR_PROFILES[level];

  for (let attempt = 0; attempt < 24; attempt++) {
    const map = StreetGen.generate(`${seed}:city-market-f${level}:${attempt}`, 80, 70, 'floor', prof.gen);
    map.level = level;
    for (const { x, y } of map.props) map.cells[y * map.w + x] = StreetGen.FLOOR;
    map.props = [];

    const extras = populateOrganicMarket(map, level, prof);
    map.validation = StreetGen.validate(map);
    map.path = StreetGen.route(map, map.start, map.exit);
    if (map.validation.ok && map.path.length > 0 && extras.zones.length >= 2) {
      return { map, level, profile: prof, ...extras };
    }
  }
  throw Error(`Could not build Residual City market floor ${level}`);
}

function populateOrganicMarket(map, level, prof) {
  const { w, h, cells, start, upstairs, exit } = map;
  const random = StreetGen.random(`${map.seed}:organic-market-f${level}`);
  const isFloor = (x, y) => x >= 0 && y >= 0 && x < w && y < h && cells[y * w + x] === StreetGen.FLOOR;
  const isWall = (x, y) => x >= 0 && y >= 0 && x < w && y < h && cells[y * w + x] === StreetGen.WALL;
  const nearAnchor = (x, y, r = 3) =>
    [start, upstairs, exit].some(p => Math.abs(p.x - x) <= r && Math.abs(p.y - y) <= r);

  // 1. Place balanced horizontal & vertical D-1 doors at real architectural entrances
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
          hCandidates.push({ x, y, dir: 'horizontal', tier: bothFront ? 0 : oneFront ? 1 : 2, rank: random() });
        }
      } else if (isWall(x, y - 1) && isWall(x, y + 1) && isFloor(x - 1, y) && isFloor(x + 1, y)) {
        const bothTopSides = isFloor(x - 1, y - 1) && isFloor(x + 1, y - 1);
        const bothBotSides = isFloor(x - 1, y + 1) && isFloor(x + 1, y + 1);
        const anySide =
          isFloor(x - 1, y - 1) || isFloor(x + 1, y - 1) || isFloor(x - 1, y + 1) || isFloor(x + 1, y + 1);
        if (anySide) {
          vCandidates.push({
            x,
            y,
            dir: 'vertical',
            tier: bothTopSides && bothBotSides ? 0 : bothTopSides || bothBotSides ? 1 : 2,
            rank: random(),
          });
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
  const zones = [];
  const promenadeTiles = new Set();

  function tryPlaceCluster(items, minDistFromClusters = 5) {
    for (const item of items) {
      for (let dx = 0; dx < item.span; dx++) {
        const px = item.x + dx;
        const py = item.y;
        if (!isFloor(px, py) || nearAnchor(px, py, 3) || nearDoor(px, py, 2)) return false;
        if (item.needFront !== false && !isFloor(px, py + 1)) return false;
      }
      if (
        minDistFromClusters > 0 &&
        looseProps.some(p => Math.abs(p.x - item.x) < minDistFromClusters && Math.abs(p.y - item.y) < minDistFromClusters)
      ) {
        return false;
      }
    }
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

  // 2. Floor-specific signature shopping-arcade main vignette anchored strictly to REAL solid north walls!
  const solidRuns = findNorthWallRuns(7);
  for (const run of solidRuns) {
    if (zones.length >= 1) break;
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
    let cluster;

    if (level === 4) {
      // 4F Shopfront Approach: Gacha Bank + Bin, Acrylic Showcase, Tall Arcade Lamp, Plush Sale Wagon + Poster Bin!
      cluster = [
        { kind: 'gacha-bank', x: rx + 1, y: ry, span: 2 },
        { kind: 'trash-cluster', x: rx + 3, y: ry, span: 1 },
        { kind: 'acrylic-showcase', x: rx + 5, y: ry, span: 2 },
        { kind: 'arcade-lamp', x: rx, y: ry + 3, span: 1 },
        { kind: 'plush-wagon', x: rx + 2, y: ry + 3, span: 2 },
        { kind: 'poster-bin', x: rx + 4, y: ry + 3, span: 1 },
        { kind: 'shopping-bags', x: rx + 6, y: ry + 3, span: 1 },
      ];
    } else if (level === 5) {
      // 5F Display Alley: Apparel Rack + Badge Pegboard + Acrylic Showcase + Plush Wagon + Bags + Tall Arcade Lamp!
      cluster = [
        { kind: 'apparel-rack', x: rx + 1, y: ry, span: 2 },
        { kind: 'badge-pegboard', x: rx + 3, y: ry, span: 1 },
        { kind: 'acrylic-showcase', x: rx + 5, y: ry, span: 2 },
        { kind: 'arcade-lamp', x: rx, y: ry + 3, span: 1 },
        { kind: 'plush-wagon', x: rx + 2, y: ry + 3, span: 2 },
        { kind: 'shopping-bags', x: rx + 4, y: ry + 3, span: 1 },
        { kind: 'poster-bin', x: rx + 5, y: ry + 3, span: 1 },
      ];
    } else if (level === 6) {
      // 6F Delivery Back-Alley: Steel Cargo Rolltainer + Oricon Crates + L-Corner Cartons + Trash Cluster + Tall Lamp!
      cluster = [
        { kind: 'delivery-boxes', x: rx, y: ry, span: 1 },
        { kind: 'delivery-boxes', x: rx + 1, y: ry, span: 1 },
        { kind: 'delivery-boxes', x: rx, y: ry + 1, span: 1 },
        { kind: 'folding-crates', x: rx + 2, y: ry, span: 1 },
        { kind: 'cargo-rolltainer', x: rx + 4, y: ry, span: 2 },
        { kind: 'trash-cluster', x: rx + 6, y: ry, span: 1 },
        { kind: 'arcade-lamp', x: rx + 1, y: ry + 4, span: 1 },
        { kind: 'folding-crates', x: rx + 3, y: ry + 4, span: 1 },
        { kind: 'delivery-boxes', x: rx + 4, y: ry + 4, span: 1 },
      ];
    } else {
      // 7F Shuttered Arcade: Parked Rolltainer, Abandoned Half-Empty Apparel Rack, Stacked Crates, Trash Bags, Dim Lamp!
      cluster = [
        { kind: 'cargo-rolltainer', x: rx + 1, y: ry, span: 2 },
        { kind: 'trash-cluster', x: rx + 3, y: ry, span: 1 },
        { kind: 'folding-crates', x: rx + 5, y: ry, span: 1 },
        { kind: 'delivery-boxes', x: rx + 6, y: ry, span: 1 },
        { kind: 'arcade-lamp', x: rx, y: ry + 3, span: 1 },
        { kind: 'apparel-rack', x: rx + 2, y: ry + 3, span: 2 },
        { kind: 'shopping-bags', x: rx + 5, y: ry + 3, span: 1 },
      ];
    }

    if (tryPlaceCluster(cluster, 0)) {
      zones.push({ id: 'market-main', name: prof.zone1Name, x: rx, y: ry, width: 7, height: 6 });
    }
  }

  // 3. Second distinct arcade vignette on another wall run
  const wallRuns = findNorthWallRuns(6);
  for (const run of wallRuns) {
    if (zones.length >= 2) break;
    if (zones.some(z => Math.abs(z.x - run.x) < 12 && Math.abs(z.y - run.y) < 10)) continue;
    const rx = run.x + 1;
    const ry = run.y;
    const cluster =
      level === 4
        ? [
            { kind: 'apparel-rack', x: rx, y: ry, span: 2 },
            { kind: 'badge-pegboard', x: rx + 2, y: ry, span: 1 },
            { kind: 'shopping-bags', x: rx + 3, y: ry, span: 1 },
            { kind: 'arcade-lamp', x: rx, y: ry + 3, span: 1 },
          ]
        : level === 5
          ? [
              { kind: 'gacha-bank', x: rx, y: ry, span: 2 },
              { kind: 'poster-bin', x: rx + 2, y: ry, span: 1 },
              { kind: 'trash-cluster', x: rx + 3, y: ry, span: 1 },
              { kind: 'arcade-lamp', x: rx + 4, y: ry + 2, span: 1 },
            ]
          : level === 6
            ? [
                { kind: 'gacha-bank', x: rx, y: ry, span: 2 },
                { kind: 'folding-crates', x: rx + 2, y: ry, span: 1 },
                { kind: 'delivery-boxes', x: rx + 3, y: ry, span: 1 },
                { kind: 'trash-cluster', x: rx + 1, y: ry + 3, span: 1 },
              ]
            : [
                { kind: 'delivery-boxes', x: rx, y: ry, span: 1 },
                { kind: 'folding-crates', x: rx + 1, y: ry, span: 1 },
                { kind: 'trash-cluster', x: rx + 2, y: ry, span: 1 },
                { kind: 'gacha-bank', x: rx + 3, y: ry, span: 2 },
              ];
    if (tryPlaceCluster(cluster, 5)) {
      zones.push({ id: 'market-sub', name: prof.zone2Name, x: rx - 1, y: ry, width: 7, height: 5 });
    }
  }

  // 4. Irregular floor-appropriate wall-hugging micro-vignettes along arcade facades
  const microRuns = findNorthWallRuns(3);
  const microPool =
    level === 4
      ? [
          (x, y) => [{ kind: 'gacha-bank', x, y, span: 2 }, { kind: 'trash-cluster', x: x + 2, y, span: 1 }],
          (x, y) => [{ kind: 'acrylic-showcase', x, y, span: 2 }, { kind: 'poster-bin', x: x + 2, y, span: 1 }],
          (x, y) => [{ kind: 'apparel-rack', x, y, span: 2 }, { kind: 'shopping-bags', x: x + 2, y, span: 1 }],
          (x, y) => [{ kind: 'plush-wagon', x, y, span: 2 }],
          (x, y) => [{ kind: 'arcade-lamp', x, y: y + 1, span: 1 }, { kind: 'badge-pegboard', x: x + 1, y, span: 1 }],
        ]
      : level === 5
        ? [
            (x, y) => [{ kind: 'apparel-rack', x, y, span: 2 }, { kind: 'badge-pegboard', x: x + 2, y, span: 1 }],
            (x, y) => [{ kind: 'acrylic-showcase', x, y, span: 2 }, { kind: 'shopping-bags', x: x + 2, y, span: 1 }],
            (x, y) => [{ kind: 'plush-wagon', x, y, span: 2 }, { kind: 'poster-bin', x: x + 2, y, span: 1 }],
            (x, y) => [{ kind: 'gacha-bank', x, y, span: 2 }],
            (x, y) => [{ kind: 'delivery-boxes', x, y, span: 1 }, { kind: 'folding-crates', x: x + 1, y, span: 1 }],
          ]
        : level === 6
          ? [
              (x, y) => [{ kind: 'cargo-rolltainer', x, y, span: 2 }, { kind: 'folding-crates', x: x + 2, y, span: 1 }],
              (x, y) => [{ kind: 'delivery-boxes', x, y, span: 1 }, { kind: 'delivery-boxes', x: x + 1, y, span: 1 }, { kind: 'trash-cluster', x: x + 2, y, span: 1 }],
              (x, y) => [{ kind: 'folding-crates', x, y, span: 1 }, { kind: 'delivery-boxes', x: x + 1, y, span: 1 }],
              (x, y) => [{ kind: 'gacha-bank', x, y, span: 2 }, { kind: 'trash-cluster', x: x + 2, y, span: 1 }],
              (x, y) => [{ kind: 'arcade-lamp', x, y: y + 1, span: 1 }, { kind: 'folding-crates', x: x + 1, y, span: 1 }],
            ]
          : [
              (x, y) => [{ kind: 'cargo-rolltainer', x, y, span: 2 }],
              (x, y) => [{ kind: 'folding-crates', x, y, span: 1 }, { kind: 'trash-cluster', x: x + 1, y, span: 1 }],
              (x, y) => [{ kind: 'delivery-boxes', x, y, span: 1 }, { kind: 'shopping-bags', x: x + 1, y, span: 1 }],
              (x, y) => [{ kind: 'apparel-rack', x, y, span: 2 }],
              (x, y) => [{ kind: 'arcade-lamp', x, y: y + 1, span: 1 }, { kind: 'trash-cluster', x: x + 1, y, span: 1 }],
            ];

  let placedMicros = 0;
  for (const run of microRuns) {
    if (placedMicros >= 14) break;
    const offset = run.len >= 5 && random() < 0.5 ? run.len - 3 : Math.floor(random() * Math.min(2, run.len - 2));
    const tpl = microPool[Math.floor(random() * microPool.length)];
    if (tryPlaceCluster(tpl(run.x + offset, run.y), 5)) placedMicros++;
  }

  // 5. A few spaced arcade lamps, poster bins, or trash clusters along side corridors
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
    const kind =
      sideCount % 3 === 0
        ? 'arcade-lamp'
        : level <= 5
          ? (sideCount % 3 === 1 ? 'poster-bin' : 'shopping-bags')
          : (sideCount % 3 === 1 ? 'folding-crates' : 'trash-cluster');
    if (tryPlaceCluster([{ kind, x: s.x, y: s.y, span: 1 }], 6)) sideCount++;
  }

  return { promenadeTiles, looseProps, doors, zones };
}

// Smart storefront wall planner: avoids blocking behind tall overhanging props (gacha, showcase, rolltainer, apparel, pegboard)
// so EVERY storefront window & shutter reads cleanly along the shopping arcade!
function buildMarketWallDecorations(map, built, level, prof) {
  const { w, h, cells } = map;
  const random = StreetGen.random(`${map.seed}:market-storefronts-f${level}`);
  const isWall = (x, y) => x >= 0 && y >= 0 && x < w && y < h && cells[y * w + x] === StreetGen.WALL;
  const isRawFloor = (x, y) => x >= 0 && y >= 0 && x < w && y < h && cells[y * w + x] !== StreetGen.WALL;

  // Tall props that overhang upward into the north wall face (y - 1)
  const tallKinds = new Set(['gacha-bank', 'acrylic-showcase', 'cargo-rolltainer', 'apparel-rack', 'badge-pegboard', 'arcade-lamp']);
  const blockedWall = new Set();
  for (const d of built.doors) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) blockedWall.add((d.y + dy) * w + (d.x + dx));
    }
  }
  for (const p of built.looseProps) {
    if (!tallKinds.has(p.kind)) continue;
    for (let dx = 0; dx < p.span; dx++) {
      blockedWall.add((p.y - 1) * w + (p.x + dx));
    }
  }
  for (const pt of [map.upstairs, map.exit]) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) blockedWall.add((pt.y + dy) * w + (pt.x + dx));
    }
  }

  const nearZone = (x, y) =>
    built.zones.some(z => x >= z.x - 5 && x <= z.x + z.width + 5 && y >= z.y - 4 && y <= z.y + z.height + 4);
  const candidates = [];
  for (let y = 1; y < h - 2; y++) {
    for (let x = 1; x < w - 2; x++) {
      if (isWall(x, y) && isWall(x + 1, y) && isRawFloor(x, y + 1) && isRawFloor(x + 1, y + 1)) {
        if (!blockedWall.has(y * w + x) && !blockedWall.has(y * w + x + 1)) {
          candidates.push({ x, y, span: 2, tier: nearZone(x, y) ? 0 : 1, rank: random() });
        }
      }
    }
  }
  candidates.sort((a, b) => a.tier - b.tier || a.rank - b.rank);

  const used = new Set();
  const decos = [];
  const openTypes = ['acrylic-window', 'shirt-window', 'goods-awning', 'poster-wall'];

  for (const c of candidates) {
    if (decos.length >= prof.storefrontTarget) break;
    // Allow close shopping-arcade row rhythm (1-tile gap between neighboring storefronts, or 0 gap occasionally on 5F/7F!)
    const minGap = (level === 5 || level === 7) ? 0 : 1;
    let conflict = false;
    for (let dx = -minGap; dx < c.span + minGap; dx++) {
      if (used.has(c.y * w + (c.x + dx))) conflict = true;
    }
    if (conflict) continue;

    const roll = random();
    let id;
    if (roll < prof.closedRate) {
      id = 'closed-shutter';
    } else if (roll < prof.closedRate + prof.halfRate) {
      id = 'half-shutter';
    } else {
      id = openTypes[Math.floor(random() * openTypes.length)];
    }

    const seedInt = ((c.x * 73856093) ^ (c.y * 19349663) ^ (level * 83492791)) >>> 0;
    const sprite = typeof document !== 'undefined' ? renderMarketWallFixtureSprite(id, seedInt, level) : null;
    decos.push({ id, x: c.x, y: c.y, span: 2, sprite });
    used.add(c.y * w + c.x);
    used.add(c.y * w + c.x + 1);
  }

  // Add a few 1-tile arcade signs / shutter switch boxes in remaining clean gaps
  const signCandidates = [];
  for (let y = 1; y < h - 2; y++) {
    for (let x = 1; x < w - 1; x++) {
      if (isWall(x, y) && isRawFloor(x, y + 1) && !blockedWall.has(y * w + x) && !used.has(y * w + x)) {
        if (!used.has(y * w + x - 1) && !used.has(y * w + x + 1)) {
          signCandidates.push({ x, y, rank: random() });
        }
      }
    }
  }
  signCandidates.sort((a, b) => a.rank - b.rank);
  let signs = 0;
  for (const s of signCandidates) {
    if (signs >= 8) break;
    if (decos.some(d => d.id === 'arcade-sign' && Math.abs(d.x - s.x) < 6 && Math.abs(d.y - s.y) < 6)) continue;
    const seedInt = ((s.x * 2654435761) ^ (s.y * 2246822519) ^ (level * 3266489917)) >>> 0;
    const sprite = typeof document !== 'undefined' ? renderMarketWallFixtureSprite('arcade-sign', seedInt, level) : null;
    decos.push({ id: 'arcade-sign', x: s.x, y: s.y, span: 1, sprite });
    used.add(s.y * w + s.x);
    signs++;
  }

  return decos;
}
