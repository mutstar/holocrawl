const warehouseZonesByFloor = {
  1: [
    {
      id: 'inspection',
      name: '분홍 시약 연구실',
      width: 13,
      height: 9,
      distance: 22,
      band: '#e06c9c',
      walled: true,
      portals: [
        { dx: 5, dy: 0, w: 2, h: 1, outX: 5, outY: -1, kind: 'open' },
        { dx: 6, dy: 8, w: 1, h: 1, outX: 6, outY: 9, kind: 'door', isVert: false, isOpen: false },
        { dx: 0, dy: 4, w: 1, h: 1, outX: -1, outY: 4, kind: 'door', isVert: true, isOpen: false },
        { dx: 12, dy: 4, w: 1, h: 1, outX: 13, outY: 4, kind: 'door', isVert: true, isOpen: true },
      ],
      dividers: [
        [1, 3], [2, 3],
        [10, 3], [11, 3],
      ],
      props: [
        ['scanner', 1, 1, 3],
        ['scanner', 8, 1, 3],
        ['cart', 1, 7, 2],
        ['joshukun', 4, 7, 1],
        ['crate', 8, 7, 2],
        ['drum', 11, 7, 1],
      ],
    },
    {
      id: 'quarantine',
      name: '슬라임 배양실',
      width: 15,
      height: 10,
      distance: 52,
      band: '#52c49e',
      walled: true,
      portals: [
        { dx: 6, dy: 0, w: 2, h: 1, outX: 6, outY: -1, kind: 'open' },
        { dx: 6, dy: 9, w: 1, h: 1, outX: 6, outY: 10, kind: 'door', isVert: false, isOpen: true },
        { dx: 0, dy: 4, w: 1, h: 1, outX: -1, outY: 4, kind: 'door', isVert: true, isOpen: true },
        { dx: 14, dy: 4, w: 1, h: 1, outX: 15, outY: 4, kind: 'door', isVert: true, isOpen: false },
      ],
      dividers: [
        [8, 1], [8, 2], [8, 3],
        [8, 6], [8, 7], [8, 8],
      ],
      props: [
        ['vat', 1, 1, 2],
        ['vat', 4, 1, 2],
        ['cage', 9, 1, 3],
        ['drum', 13, 1, 1],
        ['cage', 1, 8, 3],
        ['vat', 9, 8, 2],
        ['crate', 12, 8, 2],
      ],
    },
    {
      id: 'returns',
      name: '실패작 분류실',
      width: 13,
      height: 9,
      distance: 78,
      band: '#4cc4e6',
      walled: true,
      portals: [
        { dx: 5, dy: 0, w: 2, h: 1, outX: 5, outY: -1, kind: 'open' },
        { dx: 6, dy: 8, w: 1, h: 1, outX: 6, outY: 9, kind: 'door', isVert: false, isOpen: false },
        { dx: 0, dy: 3, w: 1, h: 1, outX: -1, outY: 3, kind: 'door', isVert: true, isOpen: true },
        { dx: 12, dy: 3, w: 1, h: 1, outX: 13, outY: 3, kind: 'door', isVert: true, isOpen: false },
      ],
      dividers: [
        [1, 5], [2, 5],
        [10, 5], [11, 5],
      ],
      props: [
        ['rack', 1, 1, 3],
        ['rack', 8, 1, 3],
        ['drum', 1, 7, 1],
        ['crate', 3, 7, 2],
        ['cart', 8, 7, 2],
        ['drum', 11, 7, 1],
      ],
    },
  ],
  2: [
    {
      id: 'breach',
      name: '배양조 파손 구역',
      width: 15,
      height: 10,
      distance: 32,
      band: '#e06c9c',
      walled: true,
      portals: [
        { dx: 6, dy: 0, w: 2, h: 1, outX: 6, outY: -1, kind: 'open' },
        { dx: 6, dy: 9, w: 1, h: 1, outX: 6, outY: 10, kind: 'door', isVert: false, isOpen: true },
        { dx: 0, dy: 4, w: 1, h: 1, outX: -1, outY: 4, kind: 'door', isVert: true, isOpen: false },
        { dx: 14, dy: 4, w: 1, h: 1, outX: 15, outY: 4, kind: 'door', isVert: true, isOpen: true },
      ],
      dividers: [
        [8, 1], [8, 2],
        [8, 6], [8, 7], [8, 8],
        [1, 6], [2, 6],
        [12, 6], [13, 6],
      ],
      props: [
        ['broken-vat', 1, 1, 2],
        ['broken-vat', 4, 1, 2],
        ['cage', 9, 1, 3],
        ['drum', 13, 1, 1],
        ['crate', 1, 8, 2],
        ['broken-vat', 4, 8, 2],
        ['broken-vat', 9, 8, 2],
        ['drum', 12, 8, 1],
      ],
    },
    {
      id: 'tankbay',
      name: '대형 촉매 배양실',
      width: 15,
      height: 10,
      distance: 68,
      band: '#52c49e',
      walled: true,
      portals: [
        { dx: 6, dy: 0, w: 2, h: 1, outX: 6, outY: -1, kind: 'open' },
        { dx: 6, dy: 9, w: 1, h: 1, outX: 6, outY: 10, kind: 'door', isVert: false, isOpen: false },
        { dx: 0, dy: 4, w: 1, h: 1, outX: -1, outY: 4, kind: 'door', isVert: true, isOpen: true },
        { dx: 14, dy: 4, w: 1, h: 1, outX: 15, outY: 4, kind: 'door', isVert: true, isOpen: false },
      ],
      dividers: [
        [3, 3], [4, 3],
        [10, 3], [11, 3],
        [3, 6], [4, 6],
        [10, 6], [11, 6],
      ],
      props: [
        ['vat', 1, 1, 2],
        ['broken-vat', 4, 1, 2],
        ['vat', 9, 1, 2],
        ['broken-vat', 12, 1, 2],
        ['rack', 1, 8, 3],
        ['drum', 5, 8, 1],
        ['crate', 9, 8, 2],
        ['cart', 12, 8, 2],
      ],
    },
  ],
};

function inZone(zones, x, y, pad = 0) {
  return zones.some(
    z => x >= z.x - pad && x < z.x + z.width + pad && y >= z.y - pad && y < z.y + z.height + pad
  );
}

// Strict BFS ensuring a 100% slime-free walkable path exists from start to target.
function hasSafePath(map, slimeTiles, target) {
  const { w, h, cells, start } = map;
  const end = target || map.exit;
  const startKey = start.y * w + start.x;
  const endKey = end.y * w + end.x;
  if (slimeTiles.has(startKey) || slimeTiles.has(endKey)) return false;
  const seen = new Uint8Array(w * h);
  const queue = [startKey];
  seen[startKey] = 1;
  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    if (cur === endKey) return true;
    const cx = cur % w;
    const cy = (cur - cx) / w;
    const neighbors = [
      cx > 0 ? cur - 1 : -1,
      cx + 1 < w ? cur + 1 : -1,
      cy > 0 ? cur - w : -1,
      cy + 1 < h ? cur + w : -1,
    ];
    for (const nk of neighbors) {
      if (nk < 0 || seen[nk]) continue;
      if (cells[nk] !== StreetGen.FLOOR) continue;
      if (slimeTiles.has(nk)) continue;
      seen[nk] = 1;
      queue.push(nk);
    }
  }
  return false;
}

function isNarrowCorridor(map, x, y) {
  const { w, h, cells } = map;
  const open = (nx, ny) => nx >= 0 && ny >= 0 && nx < w && ny < h && cells[ny * w + nx] === StreetGen.FLOOR;
  // Reject 1-tile-wide corridors so green acid puddles never force damage in chokepoints
  const lrBlocked = !open(x - 1, y) && !open(x + 1, y);
  const udBlocked = !open(x, y - 1) && !open(x, y + 1);
  return lrBlocked || udBlocked;
}

function buildForbiddenWarehouse(seed, floor = 1) {
  const level = Math.max(1, Math.min(3, Number(floor) || 1));
  if (level === 3) return buildFinalVaultFloor(seed);

  const profile = {
    courts: level === 2 ? 8 : 7,
    wideChance: level === 2 ? 0.74 : 0.68,
    extraLinks: 0.88,
    avenues: 2,
    minRoomWidth: 8,
    minRoomHeight: 6,
    wallExitWidth: 2,
  };
  const zoneDefs = warehouseZonesByFloor[level];
  for (let attempt = 0; attempt < 18; attempt++) {
    const map = StreetGen.generate(`${seed}:forbidden-warehouse-f${level}:${attempt}`, 80, 70, 'wall', profile);
    map.level = level;
    for (const { x, y } of map.props) map.cells[y * map.w + x] = StreetGen.FLOOR;
    map.props = [];
    const placed = [];
    for (const zone of zoneDefs) {
      const area = placeWarehouseZone(map, zone, placed);
      if (!area) break;
      placed.push(area);
    }
    if (placed.length === zoneDefs.length) {
      map.labDoors = [];
      for (const z of placed) {
        for (const pt of z.openPortals || []) {
          if (pt.kind === 'door') {
            map.labDoors.push({ x: pt.x, y: pt.y, isVert: Boolean(pt.isVert), isOpen: Boolean(pt.isOpen) });
          }
        }
      }
      const extras = populateWarehouseDetails(map, placed, level);
      map.validation = StreetGen.validate(map);
      map.path = StreetGen.route(map, map.start, map.exit);
      if (map.validation.ok && map.path.length > 0 && hasSafePath(map, extras.slimeTiles, map.exit)) {
        const allZonesReachable = placed.every(z => {
          const cx = z.x + Math.floor(z.width / 2);
          const cy = z.y + Math.floor(z.height / 2);
          if (map.cells[cy * map.w + cx] === StreetGen.FLOOR && !extras.slimeTiles.has(cy * map.w + cx)) {
            return hasSafePath(map, extras.slimeTiles, { x: cx, y: cy });
          }
          for (let dy = 2; dy < z.height - 2; dy++) {
            for (let dx = 2; dx < z.width - 2; dx++) {
              const tx = z.x + dx;
              const ty = z.y + dy;
              if (map.cells[ty * map.w + tx] === StreetGen.FLOOR && !extras.slimeTiles.has(ty * map.w + tx)) {
                return hasSafePath(map, extras.slimeTiles, { x: tx, y: ty });
              }
            }
          }
          return false;
        });
        if (allZonesReachable) return { map, zones: placed, level, ...extras };
      }
    }
  }
  throw Error(`Could not fit connected warehouse zones on floor ${level}`);
}

function buildFinalVaultFloor(seed) {
  // Floor 3 (Slime:5 equivalent): bespoke monumental octagonal containment silo
  // wrapping the beloved central square Boss Arena (28x24) & Forbidden Rune Vault (10x8).
  const w = 80;
  const h = 70;
  const cx = 39.5;
  const cy = 34.5;
  const cells = new Uint8Array(w * h); // Starts solid WALL
  const random = StreetGen.random(`${seed}:forbidden-silo-f3`);

  const setFloor = (x, y) => {
    if (x > 1 && y > 2 && x < w - 2 && y < h - 2) cells[y * w + x] = StreetGen.FLOOR;
  };
  const fillRect = (x0, y0, rw, rh, val) => {
    for (let y = y0; y < y0 + rh; y++) {
      for (let x = x0; x < x0 + rw; x++) {
        if (x > 1 && y > 2 && x < w - 2 && y < h - 2) cells[y * w + x] = val;
      }
    }
  };

  // 1. Carve monumental chamfered octagonal mega-silo (rx=33.5, ry=27.5, 2-tile terraced bevels)
  const rx = 33.5;
  const ry = 27.5;
  for (let y = 7; y <= 62; y++) {
    for (let x = 6; x <= 73; x++) {
      const dx = Math.abs(x - cx);
      const dy = Math.abs(y - cy);
      const qx = Math.floor(dx / 2) * 2 + 1;
      const qy = Math.floor(dy / 2) * 2 + 1;
      if (dx <= rx && dy <= ry && qx / rx + qy / ry <= 1.44) {
        setFloor(x, y);
      }
    }
  }

  // 2. Carve 4 symmetrical protruding outer cardinal containment bays (N, S, W, E)
  fillRect(34, 3, 12, 5, StreetGen.FLOOR);  // North bay (y: 3..7)
  fillRect(34, 62, 12, 5, StreetGen.FLOOR); // South bay (y: 62..66)
  fillRect(2, 29, 5, 12, StreetGen.FLOOR);  // West bay  (x: 2..6)
  fillRect(73, 29, 5, 12, StreetGen.FLOOR); // East bay  (x: 73..77)

  // 3. Place 8 symmetrical radial containment bulkhead pillars (3x2) framing the 4 cardinal avenues
  const pillars = [
    { x: 32, y: 13, w: 3, h: 2 },
    { x: 45, y: 13, w: 3, h: 2 },
    { x: 32, y: 55, w: 3, h: 2 },
    { x: 45, y: 55, w: 3, h: 2 },
    { x: 14, y: 27, w: 3, h: 2 },
    { x: 14, y: 41, w: 3, h: 2 },
    { x: 63, y: 27, w: 3, h: 2 },
    { x: 63, y: 41, w: 3, h: 2 },
  ];
  for (const pl of pillars) fillRect(pl.x, pl.y, pl.w, pl.h, StreetGen.WALL);

  // 4. Carve the signature central square Boss Containment Arena (28x24) with 4 cardinal 2-tile portals
  const ax = 26;
  const ay = 23;
  const aw = 28;
  const ah = 24;
  for (let y = ay - 1; y <= ay + ah; y++) {
    for (let x = ax - 1; x <= ax + aw; x++) {
      const onBorder = x === ax - 1 || x === ax + aw || y === ay - 1 || y === ay + ah;
      cells[y * w + x] = onBorder ? StreetGen.WALL : StreetGen.FLOOR;
    }
  }
  const portals = [
    { x: 39, y: ay - 1, w: 2, h: 1, dir: 'N' },
    { x: 39, y: ay + ah, w: 2, h: 1, dir: 'S' },
    { x: ax - 1, y: 34, w: 1, h: 2, dir: 'W' },
    { x: ax + aw, y: 34, w: 1, h: 2, dir: 'E' },
  ];
  for (const pt of portals) fillRect(pt.x, pt.y, pt.w, pt.h, StreetGen.FLOOR);

  // 5. Inner central Forbidden Goods Rune Vault (10x8) inside the boss square, south golden blast gate
  const vx = 35;
  const vy = 31;
  const vw = 10;
  const vh = 8;
  for (let y = vy; y < vy + vh; y++) {
    for (let x = vx; x < vx + vw; x++) {
      const border = x === vx || x === vx + vw - 1 || y === vy || y === vy + vh - 1;
      cells[y * w + x] = border ? StreetGen.WALL : StreetGen.FLOOR;
    }
  }
  cells[(vy + vh - 1) * w + 39] = StreetGen.FLOOR;
  cells[(vy + vh - 1) * w + 40] = StreetGen.FLOOR;

  // 6. Pick arrival bay cleanly (rehearsal-01 lands in North Airlock Bay; other seeds rotate N/W/E)
  const bayOptions = ['north', 'west', 'east'];
  const arrivalBay = seed === 'rehearsal-01' ? 'north' : bayOptions[Math.floor(random() * bayOptions.length)];
  let upstairs, start;
  if (arrivalBay === 'north') {
    upstairs = { x: 39, y: 4 };
    start = { x: 39, y: 5 };
  } else if (arrivalBay === 'west') {
    upstairs = { x: 3, y: 34 };
    start = { x: 4, y: 34 };
  } else {
    upstairs = { x: 76, y: 34 };
    start = { x: 75, y: 34 };
  }

  const map = {
    seed: String(seed),
    w,
    h,
    cells,
    level: 3,
    prefab: { x: vx, y: vy, w: vw, h: vh },
    rooms: [],
    props: [],
    enemies: [],
    items: [],
    upstairs,
    start,
    exit: { x: 39, y: 35 },
    exitDoor: null,
    runeVault: {
      arena: { x: ax, y: ay, width: aw, height: ah },
      vault: { x: vx, y: vy, width: vw, height: vh },
      door: { x: 39, y: vy + vh - 1, w: 2 },
      rune: { x: 39.5, y: 34 },
    },
    siloRing: {
      cx,
      cy,
      portals,
      pillars,
      arrivalBay,
    },
  };

  // 7. Central zones (kept identical to approved Boss Square & Rune Vault!)
  const zones = [
    {
      id: 'boss-arena',
      name: '핵심 실험 아레나',
      x: ax,
      y: ay,
      width: aw,
      height: ah,
      band: '#52c49e',
      props: [
        ['broken-vat', 2, 2, 2],
        ['broken-vat', aw - 4, 2, 2],
        ['broken-vat', 2, ah - 3, 2],
        ['broken-vat', aw - 4, ah - 3, 2],
        ['drum', 4, 2, 1],
        ['drum', aw - 5, ah - 3, 1],
        ['cage', 2, Math.floor(ah / 2) - 2, 3],
        ['cage', aw - 5, Math.floor(ah / 2) - 2, 3],
      ],
    },
    {
      id: 'rune-vault',
      name: '극비 코요리 룬 보관고',
      x: vx + 1,
      y: vy + 1,
      width: vw - 2,
      height: vh - 2,
      band: '#e06c9c',
      props: [
        ['broken-vat', Math.floor((vw - 2) / 2) - 1, 0, 2],
        ['koyori-statue', 1, 1, 1],
        ['joshukun', vw - 4, 1, 1],
        ['crate', 0, vh - 3, 2],
        ['crate', vw - 4, vh - 3, 2],
      ],
    },
  ];
  for (const z of zones) {
    for (const [, dx, dy, span] of z.props) {
      const idx = (z.y + dy) * w + (z.x + dx);
      cells.fill(StreetGen.BARRIER, idx, idx + span);
    }
  }

  // 8. Curated outer silo bay & radial ring props (environmental storytelling around the 4 bays & lagoons)
  const looseProps = [];
  const tryPlaceProp = (kind, x, y, span, band) => {
    for (let dx = 0; dx < span; dx++) {
      const px = x + dx;
      if (px <= 1 || px >= w - 2 || y <= 2 || y >= h - 2) return false;
      if (cells[y * w + px] !== StreetGen.FLOOR) return false;
      if (Math.abs(px - upstairs.x) <= 2 && Math.abs(y - upstairs.y) <= 2) return false;
    }
    const idx = y * w + x;
    cells.fill(StreetGen.BARRIER, idx, idx + span);
    if (StreetGen.validate(map).ok) {
      looseProps.push({ kind, x, y, span, band });
      return true;
    }
    cells.fill(StreetGen.FLOOR, idx, idx + span);
    return false;
  };

  // North Bay props (airlock inspection or decontamination tanks)
  if (arrivalBay === 'north') {
    tryPlaceProp('scanner', 34, 3, 3, '#4fb093');
    tryPlaceProp('scanner', 43, 3, 3, '#4fb093');
    tryPlaceProp('drum', 35, 6, 1, '#87da6a');
    tryPlaceProp('drum', 44, 6, 1, '#87da6a');
  } else {
    tryPlaceProp('vat', 35, 3, 2, '#53c7a0');
    tryPlaceProp('broken-vat', 39, 3, 2, '#53c7a0');
    tryPlaceProp('vat', 43, 3, 2, '#53c7a0');
    tryPlaceProp('drum', 37, 5, 1, '#87da6a');
  }

  // South Bay props (emergency disposal & recall racks facing South portal)
  tryPlaceProp('rack', 35, 65, 3, '#b8687f');
  tryPlaceProp('broken-vat', 39, 65, 2, '#53c7a0');
  tryPlaceProp('rack', 42, 65, 3, '#b8687f');
  tryPlaceProp('crate', 35, 63, 2, '#c9934c');
  tryPlaceProp('drum', 43, 63, 1, '#87da6a');

  // West Bay props (specimen containment tanks or airlock)
  if (arrivalBay === 'west') {
    tryPlaceProp('cart', 3, 30, 2, '#6c9c92');
    tryPlaceProp('crate', 3, 38, 2, '#c9934c');
    tryPlaceProp('drum', 5, 31, 1, '#87da6a');
    tryPlaceProp('drum', 5, 38, 1, '#87da6a');
  } else {
    tryPlaceProp('vat', 3, 30, 2, '#53c7a0');
    tryPlaceProp('broken-vat', 3, 33, 2, '#53c7a0');
    tryPlaceProp('broken-vat', 3, 36, 2, '#53c7a0');
    tryPlaceProp('vat', 3, 39, 2, '#53c7a0');
  }

  // East Bay props (quarantined steel cages & recall cargo or airlock)
  if (arrivalBay === 'east') {
    tryPlaceProp('cart', 74, 30, 2, '#6c9c92');
    tryPlaceProp('crate', 74, 38, 2, '#c9934c');
    tryPlaceProp('drum', 73, 31, 1, '#87da6a');
    tryPlaceProp('drum', 73, 38, 1, '#87da6a');
  } else {
    tryPlaceProp('cage', 74, 30, 2, '#d4a24c');
    tryPlaceProp('crate', 74, 33, 2, '#c9934c');
    tryPlaceProp('crate', 74, 36, 2, '#c9934c');
    tryPlaceProp('cage', 74, 39, 2, '#d4a24c');
  }

  // Radial ruptured specimen clusters tucked neatly beside the 4 diagonal lagoons & pillar faces
  const diagonalProps = [
    ['broken-vat', 26, 9, 2, '#53c7a0'],
    ['broken-vat', 52, 9, 2, '#53c7a0'],
    ['broken-vat', 26, 59, 2, '#53c7a0'],
    ['broken-vat', 52, 59, 2, '#53c7a0'],
    ['drum', 29, 10, 1, '#87da6a'],
    ['drum', 50, 10, 1, '#87da6a'],
    ['drum', 29, 59, 1, '#87da6a'],
    ['drum', 50, 59, 1, '#87da6a'],
    ['broken-vat', 9, 23, 2, '#53c7a0'],
    ['broken-vat', 69, 23, 2, '#53c7a0'],
    ['broken-vat', 9, 46, 2, '#53c7a0'],
    ['broken-vat', 69, 46, 2, '#53c7a0'],
    ['crate', 19, 24, 2, '#c9934c'],
    ['crate', 59, 24, 2, '#c9934c'],
    ['crate', 19, 45, 2, '#c9934c'],
    ['crate', 59, 45, 2, '#c9934c'],
  ];
  for (const [kind, px, py, span, band] of diagonalProps) {
    tryPlaceProp(kind, px, py, span, band);
  }

  // 9. Damaging green acid puddles:
  //    (a) 4 iconic corner puddle islands inside the Central Boss Square
  //    (b) 4 sweeping crescent diagonal acid lagoons orbiting the central square in the outer silo ring!
  const slimeTiles = new Set();
  const isFloor = (x, y) => x >= 0 && y >= 0 && x < w && y < h && cells[y * w + x] === StreetGen.FLOOR;
  const nearAnchor = (x, y, r = 2) => {
    if (Math.abs(x - upstairs.x) <= r && Math.abs(y - upstairs.y) <= r) return true;
    if (Math.abs(x - start.x) <= r && Math.abs(y - start.y) <= r) return true;
    if (x >= vx - 1 && x <= vx + vw && y >= vy - 1 && y <= vy + vh + 1) return true;
    // Keep the 4 cardinal approach lanes and portals 100% clean and dry!
    if (x >= 36 && x <= 43) return true;
    if (y >= 31 && y <= 38) return true;
    return false;
  };
  const tryAddSlime = (x, y) => {
    const k = y * w + x;
    if (!isFloor(x, y) || slimeTiles.has(k) || nearAnchor(x, y, 2)) return false;
    if (isNarrowCorridor(map, x, y)) return false;
    slimeTiles.add(k);
    if (!hasSafePath(map, slimeTiles, map.exit)) {
      slimeTiles.delete(k);
      return false;
    }
    return true;
  };

  // (a) Central Boss Square expanded acid sea wrapping tightly around the 10x8 Rune Vault
  //     with 4 crisp 2-tile dry cardinal causeways (N/S/W/E), dry vault-door apron, and 2-tile outer promenade!
  const isBossCausewayOrSafe = (x, y) => {
    // Keep 2-tile outer arena perimeter ring dry for tactical kiting
    if (x < ax + 2 || x > ax + aw - 3 || y < ay + 2 || y > ay + ah - 3) return true;
    // Keep Rune Vault interior & walls untouched
    if (x >= vx && x < vx + vw && y >= vy && y < vy + vh) return true;
    // Keep all 4 cardinal 2-tile causeway bridges 100% dry
    if (x === 39 || x === 40) return true;
    if (y === 34 || y === 35) return true;
    // Keep 4x2 dry staging apron right outside the South Golden Vault Door (x=38..41, y=39..40)
    if (x >= 38 && x <= 41 && y >= 39 && y <= 40) return true;
    // Keep immediate approach around West/East specimen cages clear
    if ((x <= ax + 5 || x >= ax + aw - 6) && y >= 32 && y <= 33) return true;
    return false;
  };
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const wx = (random() - 0.5) * 0.7;
      const wy = (random() - 0.5) * 0.7;
      // 3 overlapping organic lobes hugging each Rune Vault corner & flank, swelling into the Boss Arena quadrant
      const arenaLobes = [
        { ox: cx + sx * 5.8, oy: cy + sy * 5.2, rx: 3.6, ry: 2.8 },
        { ox: cx + sx * 8.4 + wx, oy: cy + sy * 6.4 + wy, rx: 3.4, ry: 3.1 },
        { ox: cx + sx * 6.6 + wx, oy: cy + sy * 7.8 + wy, rx: 3.2, ry: 2.6 },
      ];
      for (let y = ay + 2; y <= ay + ah - 3; y++) {
        for (let x = ax + 2; x <= ax + aw - 3; x++) {
          if (isBossCausewayOrSafe(x, y)) continue;
          const k = y * w + x;
          if (!isFloor(x, y) || slimeTiles.has(k)) continue;
          const inLobe = arenaLobes.some(l => {
            const nx = (x - l.ox) / l.rx;
            const ny = (y - l.oy) / l.ry;
            return nx * nx + ny * ny <= 1.0 + (random() - 0.5) * 0.14;
          });
          // Also guarantee the tight acid moat directly along the Rune Vault outer N/W/E/S flanks
          const onInnerMoat =
            ((y === vy - 1 || y === vy - 2) && Math.abs(x - cx) >= 1.5 && Math.abs(x - cx) <= 7.5) ||
            ((y === vy + vh || y === vy + vh + 1) && Math.abs(x - cx) >= 2.5 && Math.abs(x - cx) <= 7.5) ||
            ((x === vx - 1 || x === vx - 2 || x === vx + vw || x === vx + vw + 1) && Math.abs(y - cy) >= 1.5 && Math.abs(y - cy) <= 5.5);
          if (inLobe || onInnerMoat) {
            slimeTiles.add(k);
            if (!hasSafePath(map, slimeTiles, map.exit)) slimeTiles.delete(k);
          }
        }
      }
    }
  }

  // (b) 4 sweeping crescent diagonal acid spill lagoons in the outer silo ring (with organic seed variance)
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const wobbleX = (random() - 0.5) * 1.4;
      const wobbleY = (random() - 0.5) * 1.4;
      const lobes = [
        { ox: cx + sx * 19.5 + wobbleX, oy: cy + sy * 16.5 + wobbleY, r: 2.85 },
        { ox: cx + sx * 23.0 + wobbleX, oy: cy + sy * 12.8 + wobbleY, r: 2.35 },
        { ox: cx + sx * 15.2 + wobbleX, oy: cy + sy * 19.2 + wobbleY, r: 2.35 },
      ];
      for (let y = 9; y <= 60; y++) {
        for (let x = 8; x <= 71; x++) {
          // Stay strictly outside the central boss square (with 2-tile dry inner promenade)
          if (x >= ax - 3 && x <= ax + aw + 2 && y >= ay - 3 && y <= ay + ah + 2) continue;
          // Stay 3 tiles away from outer silo walls for a wide continuous outer promenade
          const ddx = Math.abs(x - cx);
          const ddy = Math.abs(y - cy);
          const qx = Math.floor(ddx / 2) * 2 + 1;
          const qy = Math.floor(ddy / 2) * 2 + 1;
          if (ddx > rx - 3 || ddy > ry - 3 || qx / (rx - 2.5) + qy / (ry - 2.5) > 1.42) continue;
          const inside = lobes.some(l => {
            const dist = Math.hypot(x - l.ox, y - l.oy);
            return dist <= l.r + (random() - 0.5) * 0.45;
          });
          if (inside) tryAddSlime(x, y);
        }
      }
    }
  }

  // Small organic leak trails beneath ruptured outer vats/drums
  for (const p of looseProps) {
    if ((p.kind === 'broken-vat' || p.kind === 'drum') && random() < 0.72) {
      tryAddSlime(p.x, p.y + 1);
      if (p.span >= 2 && random() < 0.6) tryAddSlime(p.x + 1, p.y + 1);
    }
  }

  // 10. Architectural floor drainage grates flanking portals, pillars, inner bridges, and acid lagoons
  const grates = new Set();
  const grateSpots = [
    [37, 20], [42, 20], [37, 49], [42, 49],
    [23, 32], [23, 37], [56, 32], [56, 37],
    [37, 11], [42, 11], [37, 58], [42, 58],
    [11, 32], [11, 37], [68, 32], [68, 37],
    [27, 17], [52, 17], [27, 52], [52, 52],
    [17, 23], [62, 23], [17, 46], [62, 46],
    [39, 26], [40, 26], [39, 43], [40, 43],
    [30, 34], [30, 35], [49, 34], [49, 35],
  ];
  for (const [gx, gy] of grateSpots) {
    const k = gy * w + gx;
    if (isFloor(gx, gy) && !slimeTiles.has(k)) grates.add(k);
  }

  // 11. Oozing containment bulkhead walls (visual atmosphere — higher concentration in 3F!)
  const oozeWalls = new Set();
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      if (cells[y * w + x] !== StreetGen.WALL) continue;
      if (cells[(y + 1) * w + x] !== StreetGen.FLOOR) continue;
      const belowSlime = slimeTiles.has((y + 1) * w + x);
      const onVault = x >= vx && x < vx + vw && (y === vy || y === vy + vh - 1);
      if (belowSlime || (onVault && random() < 0.55) || random() < 0.42) oozeWalls.add(y * w + x);
    }
  }

  map.validation = StreetGen.validate(map);
  map.path = StreetGen.route(map, map.start, map.exit);
  if (!map.validation.ok || map.path.length === 0 || !hasSafePath(map, slimeTiles, map.exit)) {
    throw Error('Could not validate 3F Monumental Containment Silo');
  }
  return { map, zones, level: 3, slimeTiles, grates, looseProps, oozeWalls };
}

function placeWarehouseZone(map, zone, placed) {
  const { w, h, cells, start, upstairs, exit, exitDoor } = map;
  const { width, height, distance, walled, portals = [], dividers = [] } = zone;
  const random = StreetGen.random(`${map.seed}:${zone.id}`);
  const { dist } = StreetGen.distances(map, start);
  const anchors = [start, upstairs, exit];
  const candidates = [];

  const isOpenRect = (rx, ry, rw, rh) => {
    for (let y = ry; y < ry + rh; y++) {
      if (y < 1 || y >= h - 1) return false;
      for (let x = rx; x < rx + rw; x++) {
        if (x < 1 || x >= w - 1) return false;
        if (cells[y * w + x] !== StreetGen.FLOOR) return false;
      }
    }
    return true;
  };

  for (let y = 2; y + height < h - 2; y++) {
    for (let x = 2; x + width < w - 2; x++) {
      if (anchors.some(p => p.x >= x - 2 && p.x < x + width + 2 && p.y >= y - 2 && p.y < y + height + 2)) continue;
      if (
        exitDoor &&
        x < exitDoor.x + exitDoor.w + 2 &&
        x + width + 2 > exitDoor.x &&
        y < exitDoor.y + exitDoor.h + 2 &&
        y + height + 2 > exitDoor.y
      ) {
        continue;
      }
      if (placed.some(p => x < p.x + p.width + 2 && x + width + 2 > p.x && y < p.y + p.height + 2 && y + height + 2 > p.y)) {
        continue;
      }

      // Require the entire interior to be open FLOOR (for walled rooms, perimeter wall ring may fuse with existing WALL!)
      const ix0 = walled ? x + 1 : x;
      const iy0 = walled ? y + 1 : y;
      const iw = walled ? width - 2 : width;
      const ih = walled ? height - 2 : height;
      if (!isOpenRect(ix0, iy0, iw, ih)) continue;

      let openPortals = [];
      if (walled) {
        for (const pt of portals) {
          const doorClear = isOpenRect(x + pt.dx, y + pt.dy, pt.w, pt.h);
          const outClear = isOpenRect(x + pt.outX, y + pt.outY, pt.w, pt.h);
          if (doorClear && outClear) {
            openPortals.push({
              x: x + pt.dx,
              y: y + pt.dy,
              w: pt.w,
              h: pt.h,
              dx: pt.dx,
              dy: pt.dy,
              kind: pt.kind || 'open',
              isVert: Boolean(pt.isVert),
              isOpen: Boolean(pt.isOpen),
            });
          }
        }
        // Every walled lab room must have at least 2 exterior entrances so it never forms a dead-end trap
        if (openPortals.length < 2) continue;
      }

      const center = (y + Math.floor(height / 2)) * w + x + Math.floor(width / 2);
      const portalBonus = walled ? (4 - openPortals.length) * 6 : 0;
      candidates.push({ x, y, openPortals, priority: Math.abs(dist[center] - distance) + portalBonus + random() * 12 });
    }
  }

  candidates.sort((a, b) => a.priority - b.priority);
  for (const { x, y, openPortals } of candidates) {
    // Save exact tile snapshot over bounding box before mutating so rollback is lossless
    const saved = new Uint8Array(width * height);
    for (let dy = 0; dy < height; dy++) {
      for (let dx = 0; dx < width; dx++) {
        saved[dy * width + dx] = cells[(y + dy) * w + (x + dx)];
      }
    }

    if (walled) {
      const portalSet = new Set();
      for (const pt of openPortals) {
        for (let py = pt.dy; py < pt.dy + pt.h; py++) {
          for (let px = pt.dx; px < pt.dx + pt.w; px++) {
            portalSet.add(py * width + px);
          }
        }
      }
      // Build real lab bulkhead perimeter walls (leaving open 2-tile doorways!)
      for (let dy = 0; dy < height; dy++) {
        for (let dx = 0; dx < width; dx++) {
          const onBorder = dx === 0 || dx === width - 1 || dy === 0 || dy === height - 1;
          if (!onBorder) continue;
          cells[(y + dy) * w + (x + dx)] = portalSet.has(dy * width + dx) ? StreetGen.FLOOR : StreetGen.WALL;
        }
      }
      // Build interior lab bulkhead divider walls
      for (const [dx, dy] of dividers) {
        cells[(y + dy) * w + (x + dx)] = StreetGen.WALL;
      }
    }

    for (const [, dx, dy, span] of zone.props) {
      const index = (y + dy) * w + x + dx;
      cells.fill(StreetGen.BARRIER, index, index + span);
    }

    if (StreetGen.validate(map).ok) {
      return { ...zone, x, y, openPortals };
    }

    for (let dy = 0; dy < height; dy++) {
      for (let dx = 0; dx < width; dx++) {
        cells[(y + dy) * w + (x + dx)] = saved[dy * width + dx];
      }
    }
  }
  return null;
}

function populateWarehouseDetails(map, zones, level) {
  const { w, h, cells, start, upstairs, exit, exitDoor, runeVault } = map;
  const random = StreetGen.random(`${map.seed}:slime-details-f${level}`);
  const isFloor = (x, y) => x >= 0 && y >= 0 && x < w && y < h && cells[y * w + x] === StreetGen.FLOOR;
  const nearAnchor = (x, y, r = 2) => {
    const pts = [start, upstairs, exit];
    if (pts.some(p => Math.abs(p.x - x) <= r && Math.abs(p.y - y) <= r)) return true;
    if (map.labDoors && map.labDoors.some(d => Math.abs(d.x - x) <= 1 && Math.abs(d.y - y) <= 1)) return true;
    if (
      exitDoor &&
      x >= exitDoor.x - 1 &&
      x <= exitDoor.x + exitDoor.w + 2 &&
      y >= exitDoor.y - 1 &&
      y <= exitDoor.y + exitDoor.h + 2
    ) {
      return true;
    }
    if (runeVault) {
      const rv = runeVault.vault;
      if (x >= rv.x - 1 && x <= rv.x + rv.width && y >= rv.y - 1 && y <= rv.y + rv.height + 1) return true;
    }
    for (const z of zones) {
      if (!z.openPortals) continue;
      for (const pt of z.openPortals) {
        if (x >= pt.x - 1 && x <= pt.x + pt.w && y >= pt.y - 1 && y <= pt.y + pt.h) return true;
      }
    }
    return false;
  };

  // 1. Scattered loose props first so we know exact walkability before placing damaging slime
  const looseProps = [];
  const propKinds =
    level === 1
      ? [
          { kind: 'vat', span: 2, weight: 4, band: '#53c7a0' },
          { kind: 'drum', span: 1, weight: 5, band: '#87da6a' },
          { kind: 'crate', span: 2, weight: 4, band: '#c9934c' },
          { kind: 'cage', span: 2, weight: 2, band: '#d4a24c' },
          { kind: 'cart', span: 2, weight: 2, band: '#6c9c92' },
          { kind: 'rack', span: 3, weight: 2, band: '#9b6e86' },
        ]
      : [
          { kind: 'broken-vat', span: 2, weight: 6, band: '#53c7a0' },
          { kind: 'drum', span: 1, weight: 6, band: '#87da6a' },
          { kind: 'vat', span: 2, weight: 3, band: '#53c7a0' },
          { kind: 'crate', span: 2, weight: 4, band: '#c9934c' },
          { kind: 'cage', span: 2, weight: 2, band: '#d4a24c' },
          { kind: 'rack', span: 3, weight: 2, band: '#b8687f' },
        ];
  const pool = [];
  for (const item of propKinds) for (let i = 0; i < item.weight; i++) pool.push(item);

  const candidates = [];
  for (let y = 3; y < h - 3; y++) {
    for (let x = 3; x < w - 5; x++) {
      if (!isFloor(x, y) || inZone(zones, x, y, 1) || nearAnchor(x, y, 3)) continue;
      if (!isFloor(x, y + 1)) continue;
      const northWall = cells[(y - 1) * w + x] === StreetGen.WALL;
      candidates.push({ x, y, rank: (northWall ? 0 : 0.4) + random() });
    }
  }
  candidates.sort((a, b) => a.rank - b.rank);

  const maxProps = level === 3 ? 22 : level === 2 ? 30 : 26;
  for (const cand of candidates) {
    if (looseProps.length >= maxProps) break;
    const spec = pool[Math.floor(random() * pool.length)];
    const { x, y } = cand;
    const { kind, span, band } = spec;
    if (looseProps.some(p => Math.abs(p.x - x) < p.span + 2 && Math.abs(p.y - y) < 3)) continue;
    let canPlace = true;
    for (let dx = 0; dx < span; dx++) {
      const cx = x + dx;
      if (!isFloor(cx, y) || inZone(zones, cx, y, 1) || nearAnchor(cx, y, 2) || !isFloor(cx, y + 1)) {
        canPlace = false;
        break;
      }
    }
    if (!canPlace) continue;
    const idx = y * w + x;
    cells.fill(StreetGen.BARRIER, idx, idx + span);
    if (StreetGen.validate(map).ok) {
      looseProps.push({ kind, x, y, span, band });
    } else {
      cells.fill(StreetGen.FLOOR, idx, idx + span);
    }
  }

  // 2. Damaging green slime puddles — NEVER block a safe slime-free path or 1-tile corridor!
  const slimeTiles = new Set();
  const tryAddSlime = (x, y) => {
    const k = y * w + x;
    if (!isFloor(x, y) || slimeTiles.has(k) || nearAnchor(x, y, 1)) return false;
    if (isNarrowCorridor(map, x, y)) return false;
    slimeTiles.add(k);
    if (!hasSafePath(map, slimeTiles, map.exit)) {
      slimeTiles.delete(k);
      return false;
    }
    return true;
  };

  const slimeSeeds = [];
  // Seed leaks in front of breached vats/drums inside walled quarantine/breach/tankbay chambers
  for (const z of zones) {
    if (z.id === 'quarantine' || z.id === 'breach' || z.id === 'tankbay') {
      slimeSeeds.push({ x: z.x + 2, y: z.y + 2, size: level === 2 ? 9 : 6 });
      slimeSeeds.push({ x: z.x + 10, y: z.y + 2, size: level === 2 ? 8 : 5 });
      if (z.id === 'breach') {
        slimeSeeds.push({ x: z.x + 4, y: z.y + 7, size: 7 });
      }
    }
  }
  for (const p of looseProps) {
    if ((p.kind === 'broken-vat' || p.kind === 'drum' || p.kind === 'vat') && random() < (level === 1 ? 0.5 : 0.78)) {
      slimeSeeds.push({ x: p.x, y: p.y + 1, size: level === 1 ? 2 : 5 });
    }
  }
  const extraCount = level === 1 ? 18 : level === 2 ? 32 : 24;
  for (let i = 0; i < extraCount; i++) {
    const x = 3 + Math.floor(random() * (w - 6));
    const y = 3 + Math.floor(random() * (h - 6));
    if (!isFloor(x, y) || nearAnchor(x, y, 2) || (level === 3 && inZone(zones, x, y, 0))) continue;
    slimeSeeds.push({ x, y, size: (level === 2 ? 6 : 4) + Math.floor(random() * (level === 2 ? 9 : 6)) });
  }

  for (const seedPt of slimeSeeds) {
    if (!tryAddSlime(seedPt.x, seedPt.y)) continue;
    const cluster = [{ x: seedPt.x, y: seedPt.y }];
    for (let step = 0; step < seedPt.size; step++) {
      const base = cluster[Math.floor(random() * cluster.length)];
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      const [dx, dy] = dirs[Math.floor(random() * dirs.length)];
      if (tryAddSlime(base.x + dx, base.y + dy)) {
        cluster.push({ x: base.x + dx, y: base.y + dy });
      }
    }
  }

  // 3. Floor drainage grates
  const grates = new Set();
  for (let y = 3; y < h - 3; y++) {
    for (let x = 3; x < w - 3; x++) {
      if (!isFloor(x, y) || nearAnchor(x, y, 2) || slimeTiles.has(y * w + x)) continue;
      const k = y * w + x;
      const nearSlime =
        slimeTiles.has(k - 1) || slimeTiles.has(k + 1) || slimeTiles.has(k - w) || slimeTiles.has(k + w);
      if ((nearSlime && random() < 0.08) || (!inZone(zones, x, y, 0) && x % 9 === 4 && y % 8 === 4 && random() < 0.42)) {
        grates.add(k);
      }
    }
  }

  // 4. Visual oozing walls (purely visual — damage comes from green floor puddles!)
  const oozeWalls = new Set();
  const wallRate = level === 1 ? 0.16 : level === 2 ? 0.34 : 0.42;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      if (cells[y * w + x] !== StreetGen.WALL) continue;
      if (cells[(y + 1) * w + x] !== StreetGen.FLOOR) continue;
      const belowSlime = slimeTiles.has((y + 1) * w + x);
      if (belowSlime || random() < wallRate) oozeWalls.add(y * w + x);
    }
  }

  return { slimeTiles, grates, looseProps, oozeWalls };
}
