// Gen 1 Tarafuku Journey (1기생 타라후쿠 저니) — Non-Rectangular Stepped Bistro & SW Apple-Tree Terrace Layout (16x12)
// Faithfully modeled after Hololive DREAMS (Harmony Garden) Tarafuku Journey exterior & interior:
// - Projecting North Open-Kitchen Crown (12 wide) with warm cream-beige checkerboard kitchen floor ('K')
// - Protruding East Dining Wing with navy-slate & cream checkerboard dining floor ('I'), red bistro wall, & 5-seat green apple table
// - Carved SW Open-Air Bistro Terrace Courtyard ('T') under deep royal-blue & gold scalloped awning (Ebifrion + Rosetai roof mascots)
//   flanked by the iconic Haaton + Tarantula Apple Tree, outdoor bistro table, A-frame chalkboard, & saguaro cactus planter
// - Projecting SE Bistro Entry Pavilion with Red Double Doors ('D'), Sukonbu-eared & pouring "Cheers" beer-mug entrance crest

const DINING_SHAPE = [
  '..WWWWWWWWWWWW..', // 0  Projecting North Kitchen Crown (lx=2..13)
  '.WWKKKKKKKKKKWW.', // 1  Back Kitchen: Sink(3..4), DeckOven(6..7), StickerFridge(9..10), AppleCrates(12)
  '.WKKKKKKKKKKKKWW', // 2  Open Kitchen Walkway (lx=2..13) + East Dining Wall steps out!
  '.WKKKKKKKKKKKIIW', // 3  Prep Island(5..6), Kitchen Barrel(11), Red-Wall Banquette(13..14)
  '.WIIIIIIIIIIIIIW', // 4  L-Shaped Serving Counter(2..8) w/ 4 Gen 1 displays + Wide 6-tile Kitchen Pass(9..14)
  '.WIIIIIIIIIIIIIW', // 5  Counter L-Return(8) + Walkable Stools & 3 Iconic Patterned Mats(2..7, 9)
  '.WIIIIIIIIIIIIIW', // 6  Dining Hall + Iconic 5-Seat Round Table w/ Green Apple Armchairs(11..13)
  '.WIIIIIIIIIIIIIW', // 7  West Cozy Wooden Ledge Table(2..3) + Full 360° Circulation Loop
  '.WWWWWWIIIIIIIWW', // 8  SW Terrace Wall (lx=1..6: Blue-Gold Awning + Ebifrion & Rosetai) | SE Foyer(7..13)
  '.TTTTTWIIIIIIIW.', // 9  SW Terrace: Bistro Table(4) | Inside Foyer: Open Shelf(7..8)
  '.TTTTTWIIIIIIIW.', // 10 SW Terrace: Giant Haaton+Tarantula Apple Tree(1..2), Chalkboard(5) | Foyer: Umbrella(12), Plant(13)
  '.TTTTTWWWWDWWWW.', // 11 SW Terrace: Cactus Planter(1) | SE Entry Pavilion: Red Double Doors(10)
];

const DINING_W = DINING_SHAPE[0].length; // 16
const DINING_H = DINING_SHAPE.length;    // 12

function diningCell(lx, ly) {
  if (lx < 0 || ly < 0 || lx >= DINING_W || ly >= DINING_H) return '.';
  return DINING_SHAPE[ly][lx];
}

function isDiningInterior(ch) {
  return ch === 'I' || ch === 'K';
}

function createDiningSpec(dx, dy) {
  return {
    x: dx,
    y: dy,
    w: DINING_W,
    h: DINING_H,
    shape: DINING_SHAPE,
    entrance: { x: dx + 10, y: dy + 11 },
    props: [
      // North Open Kitchen Back Row (ly=1)
      { kind: 'kitchen-sink', x: dx + 3, y: dy + 1, span: 2, zone: 'interior' },
      { kind: 'deck-oven', x: dx + 6, y: dy + 1, span: 2, zone: 'interior' },
      { kind: 'sticker-fridge', x: dx + 9, y: dy + 1, span: 2, zone: 'interior' },
      { kind: 'apple-crates', x: dx + 12, y: dy + 1, span: 1, zone: 'interior' },

      // Kitchen Prep Island, Barrel & East Red-Wall Banquette (ly=3)
      { kind: 'prep-island', x: dx + 5, y: dy + 3, span: 2, zone: 'interior' },
      { kind: 'kitchen-barrel', x: dx + 11, y: dy + 3, span: 1, zone: 'interior' },
      { kind: 'wall-banquette', x: dx + 13, y: dy + 3, span: 2, zone: 'interior' },

      // L-Shaped Olive-Green Serving Counter with ALL 4 Gen 1 Member Displays (ly=4..5)
      { kind: 'counter-fubuki', x: dx + 2, y: dy + 4, span: 2, zone: 'interior' },  // Glass Donut Case + Sukonbu
      { kind: 'counter-haachama', x: dx + 4, y: dy + 4, span: 2, zone: 'interior' }, // Tarantula Ramen + Haaton
      { kind: 'counter-matsuri', x: dx + 6, y: dy + 4, span: 1, zone: 'interior' },  // Ebifrion Shrimp Plate
      { kind: 'counter-aki', x: dx + 7, y: dy + 4, span: 2, zone: 'interior' },      // Rosetai + Cheers Beer Mug & Bread
      { kind: 'counter-return', x: dx + 8, y: dy + 5, span: 1, zone: 'interior' },   // L-Counter Fruit Tart Return

      // Dining Hall: Iconic 5-Seat Green Apple Table (ly=6) & West Wall Ledge Table (ly=7)
      { kind: 'apple-table-5seat', x: dx + 11, y: dy + 6, span: 3, zone: 'interior' },
      { kind: 'west-ledge-table', x: dx + 2, y: dy + 7, span: 2, zone: 'interior' },

      // SE Entry Foyer Props (ly=9..10)
      { kind: 'open-shelf', x: dx + 7, y: dy + 9, span: 2, zone: 'interior' },
      { kind: 'umbrella-stand', x: dx + 12, y: dy + 10, span: 1, zone: 'interior' },
      { kind: 'potted-plant', x: dx + 13, y: dy + 10, span: 1, zone: 'interior' },

      // SW Covered Bistro Terrace Props (ly=9..11, outside locked doors on terrace 'T')
      { kind: 'bistro-table', x: dx + 4, y: dy + 9, span: 1, zone: 'terrace' },
      { kind: 'apple-tree', x: dx + 1, y: dy + 10, span: 2, zone: 'terrace' },
      { kind: 'cactus-planter', x: dx + 1, y: dy + 11, span: 1, zone: 'terrace' },
      { kind: 'chalkboard', x: dx + 5, y: dy + 11, span: 1, zone: 'terrace' },
    ],
  };
}

function diningBfs(w, h, passableFn, start) {
  const dist = new Int32Array(w * h).fill(-1);
  const sIdx = start.y * w + start.x;
  if (!passableFn(start.x, start.y)) return dist;
  const q = new Int32Array(w * h);
  let head = 0;
  let tail = 0;
  dist[sIdx] = 0;
  q[tail++] = sIdx;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (head < tail) {
    const cur = q[head++];
    const cx = cur % w;
    const cy = (cur / w) | 0;
    const nd = dist[cur] + 1;
    for (const [dx, dy] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const ni = ny * w + nx;
      if (dist[ni] >= 0 || !passableFn(nx, ny)) continue;
      dist[ni] = nd;
      q[tail++] = ni;
    }
  }
  return dist;
}

function validateDiningMap(map, dining, looseProps) {
  const { w, h, cells, upstairs, exit } = map;
  const blocked = new Set();
  for (const p of looseProps) {
    for (let dx = 0; dx < p.span; dx++) blocked.add(p.y * w + (p.x + dx));
  }
  for (const p of dining.props) {
    for (let dx = 0; dx < p.span; dx++) {
      const lx = p.x + dx - dining.x;
      const ly = p.y - dining.y;
      const ch = diningCell(lx, ly);
      const expectedOk = p.zone === 'terrace' ? ch === 'T' : isDiningInterior(ch);
      if (!expectedOk) return { ok: false, reason: `prop-outside(${p.kind}@${lx},${ly})` };
      const k = p.y * w + (p.x + dx);
      if (blocked.has(k)) return { ok: false, reason: `prop-overlap(${p.kind})` };
      blocked.add(k);
    }
  }
  const entKey = dining.entrance.y * w + dining.entrance.x;
  if (blocked.has(entKey)) return { ok: false, reason: 'door-blocked' };

  const passOpen = (x, y) => cells[y * w + x] === StreetGen.FLOOR && !blocked.has(y * w + x);
  const dOpen = diningBfs(w, h, passOpen, upstairs);
  if (dOpen[exit.y * w + exit.x] < 0) return { ok: false, reason: 'exit-unreachable' };

  let interiorWalkable = 0;
  let interiorReachable = 0;
  let terraceWalkable = 0;
  let terraceReachable = 0;
  for (let ly = 0; ly < dining.h; ly++) {
    for (let lx = 0; lx < dining.w; lx++) {
      const ch = diningCell(lx, ly);
      const gx = dining.x + lx;
      const gy = dining.y + ly;
      if (isDiningInterior(ch) && passOpen(gx, gy)) {
        interiorWalkable++;
        if (dOpen[gy * w + gx] >= 0) interiorReachable++;
      } else if (ch === 'T' && passOpen(gx, gy)) {
        terraceWalkable++;
        if (dOpen[gy * w + gx] >= 0) terraceReachable++;
      }
    }
  }
  if (interiorWalkable !== interiorReachable) {
    return { ok: false, reason: `interior-isolated(${interiorReachable}/${interiorWalkable})` };
  }
  if (terraceWalkable !== terraceReachable) {
    return { ok: false, reason: `terrace-isolated(${terraceReachable}/${terraceWalkable})` };
  }

  // Verify key interior anchors (counter stools & open kitchen center) are reachable when open
  const counterSeatKey = (dining.y + 5) * w + (dining.x + 5);
  const kitchenKey = (dining.y + 2) * w + (dining.x + 6);
  if (dOpen[counterSeatKey] < 0 || dOpen[kitchenKey] < 0) {
    return { ok: false, reason: 'interior-anchor-unreachable' };
  }

  // Verify CLOSED door seals ALL interior tiles completely while keeping exterior + SW terrace 100% open!
  const passClosed = (x, y) => (y * w + x) !== entKey && passOpen(x, y);
  const dClosed = diningBfs(w, h, passClosed, upstairs);
  if (dClosed[exit.y * w + exit.x] < 0) return { ok: false, reason: 'exit-blocked-when-closed' };
  if (dClosed[counterSeatKey] >= 0 || dClosed[kitchenKey] >= 0) {
    return { ok: false, reason: 'interior-not-sealed-when-closed' };
  }
  const terraceCheckKey = (dining.y + 10) * w + (dining.x + 3);
  if (dClosed[terraceCheckKey] < 0) return { ok: false, reason: 'terrace-unreachable-when-closed' };

  return {
    ok: true,
    interiorWalkable,
    terraceWalkable,
    stepsToCounter: dOpen[counterSeatKey],
  };
}

// Embed Gen 1 Tarafuku Journey organically into a real 80x70 Residual City street floor (1-3F)!
function buildCityWithTarafukuDining(seed, floor = 2) {
  const level = Math.max(1, Math.min(3, Number(floor) || 2));
  const profile = {
    courts: 8,
    wideChance: 0.72,
    extraLinks: 0.92,
    avenues: 2,
    minRoomWidth: 8,
    minRoomHeight: 6,
  };

  for (let attempt = 0; attempt < 30; attempt++) {
    const map = StreetGen.generate(`${seed}:dining-f${level}:${attempt}`, 80, 70, 'floor', profile);
    map.level = level;
    for (const { x, y } of map.props) map.cells[y * map.w + x] = StreetGen.FLOOR;
    map.props = [];

    const { w, h, cells, upstairs, exit, start } = map;
    const rng = StreetGen.random(`${map.seed}:dining-slot`);
    const anchors = [start, upstairs, exit];

    const candidates = [];
    for (let dy = 4; dy < h - DINING_H - 5; dy++) {
      for (let dx = 4; dx < w - DINING_W - 4; dx++) {
        const nearAnchor = anchors.some(
          a => a.x >= dx - 2 && a.x <= dx + DINING_W + 1 && a.y >= dy - 2 && a.y <= dy + DINING_H + 2
        );
        if (nearAnchor) continue;
        let frontOpen = 0;
        for (let oy = 0; oy < 2; oy++) {
          for (let ox = 2; ox <= 13; ox++) {
            if (cells[(dy + DINING_H + oy) * w + (dx + ox)] === StreetGen.FLOOR) frontOpen++;
          }
        }
        if (frontOpen < 10) continue;
        let openScore = 0;
        for (let oy = 0; oy < DINING_H; oy++) {
          for (let ox = 0; ox < DINING_W; ox++) {
            if (cells[(dy + oy) * w + (dx + ox)] === StreetGen.FLOOR) openScore++;
          }
        }
        if (openScore < 48) continue;
        const centerDist = Math.hypot(dx + DINING_W / 2 - w / 2, dy + DINING_H / 2 - h / 2);
        candidates.push({ dx, dy, score: openScore - centerDist * 1.4 + rng() * 18 });
      }
    }
    candidates.sort((a, b) => b.score - a.score);

    for (const c of candidates.slice(0, 14)) {
      const saved = cells.slice();
      const dining = createDiningSpec(c.dx, c.dy);

      for (let y = dining.y - 1; y <= dining.y + dining.h + 1; y++) {
        for (let x = dining.x - 1; x <= dining.x + dining.w; x++) {
          if (x > 1 && y > 1 && x < w - 2 && y < h - 2) cells[y * w + x] = StreetGen.FLOOR;
        }
      }
      for (let ly = 0; ly < dining.h; ly++) {
        for (let lx = 0; lx < dining.w; lx++) {
          cells[(dining.y + ly) * w + (dining.x + lx)] =
            diningCell(lx, ly) === 'W' ? StreetGen.WALL : StreetGen.FLOOR;
        }
      }

      const inDiningBox = (x, y, pad = 0) =>
        x >= dining.x - pad && x < dining.x + dining.w + pad && y >= dining.y - pad && y < dining.y + dining.h + pad;

      const streetExtras = populateOrganicStreet(map, level);
      streetExtras.doors = streetExtras.doors.filter(d => !inDiningBox(d.x, d.y, 2));
      streetExtras.looseProps = streetExtras.looseProps.filter(p => {
        for (let ox = 0; ox < p.span; ox++) {
          if (
            inDiningBox(p.x + ox, p.y, 1) ||
            (p.y >= dining.y + dining.h && p.y <= dining.y + dining.h + 2 && p.x + ox >= dining.x && p.x + ox <= dining.x + dining.w)
          ) {
            cells[p.y * w + (p.x + ox)] = StreetGen.FLOOR;
            return false;
          }
        }
        return true;
      });

      for (let ly = 0; ly < dining.h; ly++) {
        for (let lx = 0; lx < dining.w; lx++) {
          if (diningCell(lx, ly) !== 'W') cells[(dining.y + ly) * w + (dining.x + lx)] = StreetGen.FLOOR;
        }
      }
      for (let i = 0; i < cells.length; i++) {
        if (cells[i] === StreetGen.BARRIER) cells[i] = StreetGen.FLOOR;
      }

      const check = validateDiningMap(map, dining, streetExtras.looseProps);
      if (check.ok) {
        return { map, dining, check, level, street: streetExtras };
      }
      cells.set(saved);
    }
  }
  throw Error(`Could not embed Gen 1 Tarafuku Journey for seed ${seed}`);
}
