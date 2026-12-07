// Gen 4 Wheel of KISEKI (4기생 기적의 바퀴 · HOLOLIVE GEN 4) — Grand 19x15 Panoramic Amusement-Park Plaza
// Faithfully modeled after official hololive DREAMS (Harmony Garden) Wheel of KISEKI screenshots:
// - Grand non-rectangular 19x15 neoclassical cream-marble & mint-teal terrace plaza with protruding north overlook apse
//   & south entrance forecourt (upper large-setpiece tier of DCSS 13x11–19x15 vault scale!)
// - Centerpiece Landmark: Giant Wheel of KISEKI Ferris Wheel (121x106 pure 1x, centered at lx=8..10, ly=5)
//   over a large inlaid radial star-compass circular plaza w/ wide panoramic walkways all around
// - Hero South Entrance: 3-tile ornate dark-emerald wrought-iron "Wheel of KISEKI" scrollwork arch + fluted white marble
//   pillars + wide white stone steps (lx=8..10, ly=14, door=9) w/ pixel-exact open/closed wrought-iron gate
// - Authentic Harmony Garden Attractions: Mint-Striped Ticket Kiosk (12..13,11), Luna Crowned Princess Gondola (2..3,7),
//   4th Gen Mascot Guide Board (15..16,7), Sky-Blue & Pink Boarding Deck Railings (5..6,6 & 12..13,6),
//   Lantern Shade Trees (3,2 & 15,2), Tulip Flowerbeds, Operator Control Console (16,4), Balloon Stand (2,4),
//   Boarding Turnstile (7,7), Directional Signpost (11,7), Compact Viewing Benches (4..5,9 & 13..14,9) & Emerald Plaza Lamps

const WHEEL_SHAPE = [
  '....WWWWWWWWWWW....', // 0  Grand North Panoramic Overlook Apse Wall (lx=4..14)
  '..WWWPPPPPPPPPWWW..', // 1  North Rear Vista Promenade behind Wheel + Plaza Lamps(5, 13)
  '.WWPPPPPPPPPPPPPWW.', // 2  North Overlook Terrace: Lantern Trees(3, 15) & Tulip Flowerbeds(5..6, 12..13)
  'WWPPPPPPPPPPPPPPPWW', // 3  Wide Open Rear Viewing Promenade Loop around the Giant Ferris Wheel
  'WPPPPPPPPPPPPPPPPPW', // 4  West Balloon Stand(2) | Open Wheel Sightline | East Operator Control Console(16)
  'WPPPPPPPPPPPPPPPPPW', // 5  GIANT WHEEL OF KISEKI MONUMENT (lx=8..10, ly=5, 121x106 pure 1x!)
  'WPPPPPPPPPPPPPPPPPW', // 6  Boarding Deck Safety Railings(5..6 & 12..13) + Wide 5-Tile Open Boarding Dock(7..11)
  'WPPPPPPPPPPPPPPPPPW', // 7  Luna Crowned Gondola(2..3) | Turnstile(7) & Signpost(11) | 4th Gen Mascot Guide Board(15..16)
  'WPPPPPPPPPPPPPPPPPW', // 8  Grand Open Central Festival Square (lx=1..17 wide open!)
  'WWPPPPPPPPPPPPPPPWW', // 9  Viewing Lounge: Park Lamps(2, 16) + Compact Park Benches(4..5 & 13..14)
  '.WWPPPPPPPPPPPPPWW.', // 10 Wide Open South Festival Avenue (lx=3..15)
  '..WWPPPPPPPPPPPWW..', // 11 South Courtyard: Tulip Flowerbed(4..5) | Plaza Lamps(7, 11) | Mint-Striped Ticket Kiosk(12..13)
  '...WWPPPPPPPPPWW...', // 12 Protruding South Entrance Forecourt Vestibule (lx=5..13)
  '...WWPPPPPPPPPWW...', // 13 South Entry Plaza directly behind the "Wheel of KISEKI" Arch
  '....WWWWWDWWWWW....', // 14 HERO 3-TILE "Wheel of KISEKI" Wrought-Iron Arch & White Marble Steps (lx=8..10, D=9)
];

const WHEEL_W = WHEEL_SHAPE[0].length; // 19
const WHEEL_H = WHEEL_SHAPE.length;    // 15

function wheelCell(lx, ly) {
  if (lx < 0 || ly < 0 || lx >= WHEEL_W || ly >= WHEEL_H) return '.';
  return WHEEL_SHAPE[ly][lx];
}

function createWheelSpec(wx, wy) {
  return {
    x: wx,
    y: wy,
    w: WHEEL_W,
    h: WHEEL_H,
    shape: WHEEL_SHAPE,
    entrance: { x: wx + 9, y: wy + 14 },
    props: [
      // North Rear Vista Lamps (ly=1)
      { kind: 'plaza-lamp', x: wx + 5, y: wy + 1, span: 1 },
      { kind: 'plaza-lamp', x: wx + 13, y: wy + 1, span: 1 },

      // NW & NE Harmony Garden Lantern Shade Trees + North Tulip Planters (ly=2)
      { kind: 'park-lantern-tree', x: wx + 3, y: wy + 2, span: 1 },
      { kind: 'tulip-flowerbed', x: wx + 5, y: wy + 2, span: 2 },
      { kind: 'tulip-flowerbed', x: wx + 12, y: wy + 2, span: 2 },
      { kind: 'park-lantern-tree', x: wx + 15, y: wy + 2, span: 1 },

      // West Balloon Stand & East Ferris Wheel Control Console (ly=4)
      { kind: 'balloon-cart', x: wx + 2, y: wy + 4, span: 1 },
      { kind: 'control-console', x: wx + 16, y: wy + 4, span: 1 },

      // Centerpiece Hero Landmark: Giant Wheel of KISEKI Ferris Wheel (lx=8..10, ly=5)
      { kind: 'wheel-monument', x: wx + 8, y: wy + 5, span: 3 },

      // Authentic Sky-Blue & Pastel-Pink Boarding Deck Safety Railings (ly=6 — lx=7..11 wide open boarding dock!)
      { kind: 'deck-railing-seg', x: wx + 5, y: wy + 6, span: 2 },
      { kind: 'deck-railing-seg', x: wx + 12, y: wy + 6, span: 2 },

      // West Luna Gondola, Center Boarding Turnstile & Signpost, East 4th Gen Mascot Photo Board (ly=7)
      { kind: 'luna-gondola-display', x: wx + 2, y: wy + 7, span: 2 },
      { kind: 'boarding-turnstile', x: wx + 7, y: wy + 7, span: 1 },
      { kind: 'gondola-sign-post', x: wx + 11, y: wy + 7, span: 1 },
      { kind: 'mascot-photo-board', x: wx + 15, y: wy + 7, span: 2 },

      // Viewing Plaza Lounge: Corner Lamps & Compact Viewing Benches (ly=9)
      { kind: 'plaza-lamp', x: wx + 2, y: wy + 9, span: 1 },
      { kind: 'plaza-bench', x: wx + 4, y: wy + 9, span: 2 },
      { kind: 'plaza-bench', x: wx + 13, y: wy + 9, span: 2 },
      { kind: 'plaza-lamp', x: wx + 16, y: wy + 9, span: 1 },

      // South Courtyard: Tulip Planter, Walkway Lamps & Mint-Striped Ticket Kiosk (ly=11)
      { kind: 'tulip-flowerbed', x: wx + 4, y: wy + 11, span: 2 },
      { kind: 'plaza-lamp', x: wx + 7, y: wy + 11, span: 1 },
      { kind: 'plaza-lamp', x: wx + 11, y: wy + 11, span: 1 },
      { kind: 'ticket-kiosk', x: wx + 12, y: wy + 11, span: 2 },
    ],
  };
}

function wheelBfs(w, h, passableFn, start) {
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

function validateWheelMap(map, wheel, looseProps) {
  const { w, h, cells, upstairs, exit } = map;
  const blocked = new Set();
  for (const p of looseProps) {
    for (let dx = 0; dx < p.span; dx++) blocked.add(p.y * w + (p.x + dx));
  }
  for (const p of wheel.props) {
    for (let dx = 0; dx < p.span; dx++) {
      const lx = p.x + dx - wheel.x;
      const ly = p.y - wheel.y;
      if (wheelCell(lx, ly) !== 'P') return { ok: false, reason: `prop-outside(${p.kind}@${lx},${ly})` };
      const k = p.y * w + (p.x + dx);
      if (blocked.has(k)) return { ok: false, reason: `prop-overlap(${p.kind})` };
      blocked.add(k);
    }
  }
  const entKey = wheel.entrance.y * w + wheel.entrance.x;
  if (blocked.has(entKey)) return { ok: false, reason: 'door-blocked' };

  const passOpen = (x, y) => cells[y * w + x] === StreetGen.FLOOR && !blocked.has(y * w + x);
  const dOpen = wheelBfs(w, h, passOpen, upstairs);
  if (dOpen[exit.y * w + exit.x] < 0) return { ok: false, reason: 'exit-unreachable' };

  let interiorWalkable = 0;
  let interiorReachable = 0;
  for (let ly = 0; ly < wheel.h; ly++) {
    for (let lx = 0; lx < wheel.w; lx++) {
      if (wheelCell(lx, ly) !== 'P') continue;
      const gx = wheel.x + lx;
      const gy = wheel.y + ly;
      if (passOpen(gx, gy)) {
        interiorWalkable++;
        if (dOpen[gy * w + gx] >= 0) interiorReachable++;
      }
    }
  }
  if (interiorWalkable !== interiorReachable) {
    return { ok: false, reason: `interior-isolated(${interiorReachable}/${interiorWalkable})` };
  }

  // Verify boarding dock front (9,6) & north rear overlook loop (9,1) are reachable when open
  const frontKey = (wheel.y + 6) * w + (wheel.x + 9);
  const rearKey = (wheel.y + 1) * w + (wheel.x + 9);
  if (dOpen[frontKey] < 0 || dOpen[rearKey] < 0) {
    return { ok: false, reason: 'plaza-anchor-unreachable' };
  }

  // Verify CLOSED Wheel of KISEKI gate seals ALL interior plaza tiles cleanly while keeping street exit open!
  const passClosed = (x, y) => (y * w + x) !== entKey && passOpen(x, y);
  const dClosed = wheelBfs(w, h, passClosed, upstairs);
  if (dClosed[exit.y * w + exit.x] < 0) return { ok: false, reason: 'exit-blocked-when-closed' };
  if (dClosed[frontKey] >= 0 || dClosed[rearKey] >= 0) {
    return { ok: false, reason: 'interior-not-sealed-when-closed' };
  }

  return {
    ok: true,
    interiorWalkable,
    stepsToWheel: dOpen[frontKey],
  };
}

// Embed Grand 19x15 Gen 4 Wheel of KISEKI organically into a real 80x70 Residual City street floor (1-3F)!
function buildCityWithWheelPlaza(seed, floor = 2) {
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
    const map = StreetGen.generate(`${seed}:wheel-f${level}:${attempt}`, 80, 70, 'floor', profile);
    map.level = level;
    for (const { x, y } of map.props) map.cells[y * map.w + x] = StreetGen.FLOOR;
    map.props = [];

    const { w, h, cells, upstairs, exit, start } = map;
    const rng = StreetGen.random(`${map.seed}:wheel-slot`);
    const anchors = [start, upstairs, exit];

    const candidates = [];
    for (let wy = 4; wy < h - WHEEL_H - 5; wy++) {
      for (let wx = 4; wx < w - WHEEL_W - 4; wx++) {
        const nearAnchor = anchors.some(
          a => a.x >= wx - 2 && a.x <= wx + WHEEL_W + 1 && a.y >= wy - 2 && a.y <= wy + WHEEL_H + 2
        );
        if (nearAnchor) continue;
        let frontOpen = 0;
        for (let oy = 0; oy < 2; oy++) {
          for (let ox = 4; ox <= 14; ox++) {
            if (cells[(wy + WHEEL_H + oy) * w + (wx + ox)] === StreetGen.FLOOR) frontOpen++;
          }
        }
        if (frontOpen < 9) continue;
        let openScore = 0;
        for (let oy = 0; oy < WHEEL_H; oy++) {
          for (let ox = 0; ox < WHEEL_W; ox++) {
            if (cells[(wy + oy) * w + (wx + ox)] === StreetGen.FLOOR) openScore++;
          }
        }
        if (openScore < 52) continue;
        const centerDist = Math.hypot(wx + WHEEL_W / 2 - w / 2, wy + WHEEL_H / 2 - h / 2);
        candidates.push({ wx, wy, score: openScore - centerDist * 1.4 + rng() * 18 });
      }
    }
    candidates.sort((a, b) => b.score - a.score);

    for (const c of candidates.slice(0, 16)) {
      const saved = cells.slice();
      const wheel = createWheelSpec(c.wx, c.wy);

      for (let y = wheel.y - 1; y <= wheel.y + wheel.h + 1; y++) {
        for (let x = wheel.x - 1; x <= wheel.x + wheel.w; x++) {
          if (x > 1 && y > 1 && x < w - 2 && y < h - 2) cells[y * w + x] = StreetGen.FLOOR;
        }
      }
      for (let ly = 0; ly < wheel.h; ly++) {
        for (let lx = 0; lx < wheel.w; lx++) {
          cells[(wheel.y + ly) * w + (wheel.x + lx)] =
            wheelCell(lx, ly) === 'W' ? StreetGen.WALL : StreetGen.FLOOR;
        }
      }

      const inBox = (x, y, pad = 0) =>
        x >= wheel.x - pad && x < wheel.x + wheel.w + pad && y >= wheel.y - pad && y < wheel.y + wheel.h + pad;

      const streetExtras = populateOrganicStreet(map, level);
      streetExtras.doors = streetExtras.doors.filter(d => !inBox(d.x, d.y, 2));
      streetExtras.looseProps = streetExtras.looseProps.filter(p => {
        for (let ox = 0; ox < p.span; ox++) {
          if (
            inBox(p.x + ox, p.y, 1) ||
            (p.y >= wheel.y + wheel.h && p.y <= wheel.y + wheel.h + 2 && p.x + ox >= wheel.x && p.x + ox <= wheel.x + wheel.w)
          ) {
            cells[p.y * w + (p.x + ox)] = StreetGen.FLOOR;
            return false;
          }
        }
        return true;
      });

      for (let ly = 0; ly < wheel.h; ly++) {
        for (let lx = 0; lx < wheel.w; lx++) {
          if (wheelCell(lx, ly) !== 'W') cells[(wheel.y + ly) * w + (wheel.x + lx)] = StreetGen.FLOOR;
        }
      }
      for (let i = 0; i < cells.length; i++) {
        if (cells[i] === StreetGen.BARRIER) cells[i] = StreetGen.FLOOR;
      }

      const check = validateWheelMap(map, wheel, streetExtras.looseProps);
      if (check.ok) {
        return { map, wheel, check, level, street: streetExtras };
      }
      cells.set(saved);
    }
  }
  throw Error(`Could not embed Gen 4 Wheel of KISEKI for seed ${seed}`);
}
