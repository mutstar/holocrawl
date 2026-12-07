// Gen 3 Dotabata Ground (3기생 도타바타 그라운드 · HOLOLIVE FANTASY) — Authentic hololive DREAMS Layout (15x12)
// Faithfully modeled after real hololive DREAMS (Harmony Garden) ドタバタグラウンド & ホッピン・ロープ official screenshots:
// - Non-rectangular chamfered octagonal 15x12 Harmony Garden park hedge & light-stone curb enclosure
// - Hero 7-Tile South Park Entrance Facade (ly=11):
//   * Left Wing (lx=4..5): Usada Pekora & Shirogane Noel chibi cutout panels + 6-bulb stadium floodlight tower
//   * Center Arch (lx=6..8, door=7): Wide terracotta brick stairs + giant royal-blue climbing arch + huge golden flexing bicep emblem + green bollards
//   * Right Wing (lx=9..10): Houshou Marine & Shiranui Flare chibi cutout panels + 6-bulb stadium floodlight tower
// - Interior Arena (ly=1..10):
//   * Lush green Hoppin' Rope jump-rope grass field + 3-lane reddish-terracotta oval running track w/ crisp white lane lines
//   * Center walkable Hoppin' Rope stretched glowing jump rope & 5 white player jump spots
//   * North park promenade behind wooden post-and-rail fence: Vaulting Box (3..4,1), Red Climbing-Net Jungle Gym (6..8,1), Blue Athletic Bar (10..11,1)
//   * East/West park margins: Symmetrical Curved Blue Bouldering Walls (1,4 & 13,4), Giant Striped Gym Ball (1,6), Noel's Giant Gyudon Bowl (13,6), Stacked Rubber Tires (1,8 & 13,8)
//   * Inner turf training corners: Ground Spotlights (4,4 & 10,4), Cones & Hula Hoop (4,7), Nousagi Mascot & Gym Balls w/ wood plaque (10,7)
//   * South park promenade: Wooden Park Benches (2..3,9 & 11..12,9) & Classic Park Streetlamps (2,2 / 12,2 / 5,9 / 9,9)

const FANTASY_SHAPE = [
  '..WWWWWWWWWWW..', // 0  North Park Hedge & Stone Curb Wall
  '.WWGGGGGGGGGWW.', // 1  North Athletic Equipment Lawn: Vaulting Box(3..4), Red Jungle Gym(6..8), Blue Athletic Bar(10..11)
  'WWGGGGGGGGGGGWW', // 2  North 3-Lane Terracotta Track Curve + NW/NE Park Lamps(2, 12)
  'WGGGGGGGGGGGGGW', // 3  Upper Oval Track & Open Green Lawn
  'WGGGGGGGGGGGGGW', // 4  West Bouldering Wall(1) | Ground Spotlights(4, 10) | East Bouldering Wall(13)
  'WGGGGGGGGGGGGGW', // 5  Wide Open Central Hoppin' Rope Jump-Rope Field (5 player jump spots + stretched rope!)
  'WGGGGGGGGGGGGGW', // 6  West Giant Striped Gym Ball(1) | East Noel Giant Gyudon Bowl(13)
  'WGGGGGGGGGGGGGW', // 7  Inner Turf Corners: Cones & Hula Hoop(4) | Nousagi Mascot & Balls(10)
  'WGGGGGGGGGGGGGW', // 8  South Track Curve + Stacked Black Rubber Tires(1, 13)
  'WWGGGGGGGGGGGWW', // 9  South Promenade: Park Benches(2..3, 11..12) | Park Lamps(5, 9) flanking brick walkway(7)
  '.WWGGGGGGGGGWW.', // 10 Wide Open South Entrance Apron inside the Climbing Arch
  '..WWWWWDWWWWW..', // 11 HERO SOUTH ENTRANCE: Pekora/Noel Panels(4..5) + Blue Climbing Arch(6..8, D=7) + Marine/Flare Panels(9..10)
];

const FANTASY_W = FANTASY_SHAPE[0].length; // 15
const FANTASY_H = FANTASY_SHAPE.length;    // 12

function fantasyCell(lx, ly) {
  if (lx < 0 || ly < 0 || lx >= FANTASY_W || ly >= FANTASY_H) return '.';
  return FANTASY_SHAPE[ly][lx];
}

function createFantasySpec(fx, fy) {
  return {
    x: fx,
    y: fy,
    w: FANTASY_W,
    h: FANTASY_H,
    shape: FANTASY_SHAPE,
    entrance: { x: fx + 7, y: fy + 11 },
    props: [
      // North Park Athletic Equipment Promenade (ly=1, behind the brown wooden park fence!)
      { kind: 'vaulting-box', x: fx + 3, y: fy + 1, span: 2 },
      { kind: 'red-jungle-gym', x: fx + 6, y: fy + 1, span: 3 },
      { kind: 'blue-athletic-bar', x: fx + 10, y: fy + 1, span: 2 },

      // North-West & North-East Park Streetlamps (ly=2)
      { kind: 'park-lamp', x: fx + 2, y: fy + 2, span: 1 },
      { kind: 'park-lamp', x: fx + 12, y: fy + 2, span: 1 },

      // Curved Blue Bouldering Walls & Turf Ground Spotlights (ly=4)
      { kind: 'bouldering-wall-l', x: fx + 1, y: fy + 4, span: 1 },
      { kind: 'ground-spotlight', x: fx + 4, y: fy + 4, span: 1 },
      { kind: 'ground-spotlight', x: fx + 10, y: fy + 4, span: 1 },
      { kind: 'bouldering-wall-r', x: fx + 13, y: fy + 4, span: 1 },

      // West Striped Gym Ball & East Noel Giant Gyudon Bowl Gimmick (ly=6)
      { kind: 'striped-gym-ball', x: fx + 1, y: fy + 6, span: 1 },
      { kind: 'giant-gyudon', x: fx + 13, y: fy + 6, span: 1 },

      // Inner Turf Hoppin' Rope Props: Cones+Hula Hoop & Nousagi+Gym Balls (ly=7)
      { kind: 'cones-hoop', x: fx + 4, y: fy + 7, span: 1 },
      { kind: 'nousagi-props', x: fx + 10, y: fy + 7, span: 1 },

      // South-West & South-East Stacked Black Rubber Athletic Tires (ly=8)
      { kind: 'tire-stack', x: fx + 1, y: fy + 8, span: 1 },
      { kind: 'tire-stack', x: fx + 13, y: fy + 8, span: 1 },

      // South Park Promenade: Wooden Park Benches & Entry Park Lamps (ly=9)
      { kind: 'park-bench', x: fx + 2, y: fy + 9, span: 2 },
      { kind: 'park-lamp', x: fx + 5, y: fy + 9, span: 1 },
      { kind: 'park-lamp', x: fx + 9, y: fy + 9, span: 1 },
      { kind: 'park-bench', x: fx + 11, y: fy + 9, span: 2 },
    ],
  };
}

function fantasyBfs(w, h, passableFn, start) {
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

function validateFantasyMap(map, fantasy, looseProps) {
  const { w, h, cells, upstairs, exit } = map;
  const blocked = new Set();
  for (const p of looseProps) {
    for (let dx = 0; dx < p.span; dx++) blocked.add(p.y * w + (p.x + dx));
  }
  for (const p of fantasy.props) {
    for (let dx = 0; dx < p.span; dx++) {
      const lx = p.x + dx - fantasy.x;
      const ly = p.y - fantasy.y;
      if (fantasyCell(lx, ly) !== 'G') return { ok: false, reason: `prop-outside(${p.kind}@${lx},${ly})` };
      const k = p.y * w + (p.x + dx);
      if (blocked.has(k)) return { ok: false, reason: `prop-overlap(${p.kind})` };
      blocked.add(k);
    }
  }
  const entKey = fantasy.entrance.y * w + fantasy.entrance.x;
  if (blocked.has(entKey)) return { ok: false, reason: 'door-blocked' };

  const passOpen = (x, y) => cells[y * w + x] === StreetGen.FLOOR && !blocked.has(y * w + x);
  const dOpen = fantasyBfs(w, h, passOpen, upstairs);
  if (dOpen[exit.y * w + exit.x] < 0) return { ok: false, reason: 'exit-unreachable' };

  let interiorWalkable = 0;
  let interiorReachable = 0;
  for (let ly = 0; ly < fantasy.h; ly++) {
    for (let lx = 0; lx < fantasy.w; lx++) {
      if (fantasyCell(lx, ly) !== 'G') continue;
      const gx = fantasy.x + lx;
      const gy = fantasy.y + ly;
      if (passOpen(gx, gy)) {
        interiorWalkable++;
        if (dOpen[gy * w + gx] >= 0) interiorReachable++;
      }
    }
  }
  if (interiorWalkable !== interiorReachable) {
    return { ok: false, reason: `interior-isolated(${interiorReachable}/${interiorWalkable})` };
  }

  // Verify Hoppin' Rope center (7,5) & north promenade walkway (5,1) are reachable when open
  const ropeKey = (fantasy.y + 5) * w + (fantasy.x + 7);
  const northWalkKey = (fantasy.y + 1) * w + (fantasy.x + 5);
  if (dOpen[ropeKey] < 0 || dOpen[northWalkKey] < 0) {
    return { ok: false, reason: 'arena-anchor-unreachable' };
  }

  // Verify CLOSED entrance barrier seals ALL interior arena tiles cleanly while keeping street exit open!
  const passClosed = (x, y) => (y * w + x) !== entKey && passOpen(x, y);
  const dClosed = fantasyBfs(w, h, passClosed, upstairs);
  if (dClosed[exit.y * w + exit.x] < 0) return { ok: false, reason: 'exit-blocked-when-closed' };
  if (dClosed[ropeKey] >= 0 || dClosed[northWalkKey] >= 0) {
    return { ok: false, reason: 'interior-not-sealed-when-closed' };
  }

  return {
    ok: true,
    interiorWalkable,
    stepsToRope: dOpen[ropeKey],
  };
}

// Embed Gen 3 Dotabata Ground organically into a real 80x70 Residual City street floor (1-3F)!
function buildCityWithFantasyGround(seed, floor = 2) {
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
    const map = StreetGen.generate(`${seed}:fantasy-f${level}:${attempt}`, 80, 70, 'floor', profile);
    map.level = level;
    for (const { x, y } of map.props) map.cells[y * map.w + x] = StreetGen.FLOOR;
    map.props = [];

    const { w, h, cells, upstairs, exit, start } = map;
    const rng = StreetGen.random(`${map.seed}:fantasy-slot`);
    const anchors = [start, upstairs, exit];

    const candidates = [];
    for (let fy = 4; fy < h - FANTASY_H - 5; fy++) {
      for (let fx = 4; fx < w - FANTASY_W - 4; fx++) {
        const nearAnchor = anchors.some(
          a => a.x >= fx - 2 && a.x <= fx + FANTASY_W + 1 && a.y >= fy - 2 && a.y <= fy + FANTASY_H + 2
        );
        if (nearAnchor) continue;
        let frontOpen = 0;
        for (let oy = 0; oy < 2; oy++) {
          for (let ox = 2; ox <= 12; ox++) {
            if (cells[(fy + FANTASY_H + oy) * w + (fx + ox)] === StreetGen.FLOOR) frontOpen++;
          }
        }
        if (frontOpen < 10) continue;
        let openScore = 0;
        for (let oy = 0; oy < FANTASY_H; oy++) {
          for (let ox = 0; ox < FANTASY_W; ox++) {
            if (cells[(fy + oy) * w + (fx + ox)] === StreetGen.FLOOR) openScore++;
          }
        }
        if (openScore < 44) continue;
        const centerDist = Math.hypot(fx + FANTASY_W / 2 - w / 2, fy + FANTASY_H / 2 - h / 2);
        candidates.push({ fx, fy, score: openScore - centerDist * 1.4 + rng() * 18 });
      }
    }
    candidates.sort((a, b) => b.score - a.score);

    for (const c of candidates.slice(0, 14)) {
      const saved = cells.slice();
      const fantasy = createFantasySpec(c.fx, c.fy);

      for (let y = fantasy.y - 1; y <= fantasy.y + fantasy.h + 1; y++) {
        for (let x = fantasy.x - 1; x <= fantasy.x + fantasy.w; x++) {
          if (x > 1 && y > 1 && x < w - 2 && y < h - 2) cells[y * w + x] = StreetGen.FLOOR;
        }
      }
      for (let ly = 0; ly < fantasy.h; ly++) {
        for (let lx = 0; lx < fantasy.w; lx++) {
          cells[(fantasy.y + ly) * w + (fantasy.x + lx)] =
            fantasyCell(lx, ly) === 'W' ? StreetGen.WALL : StreetGen.FLOOR;
        }
      }

      const inBox = (x, y, pad = 0) =>
        x >= fantasy.x - pad && x < fantasy.x + fantasy.w + pad && y >= fantasy.y - pad && y < fantasy.y + fantasy.h + pad;

      const streetExtras = populateOrganicStreet(map, level);
      streetExtras.doors = streetExtras.doors.filter(d => !inBox(d.x, d.y, 2));
      streetExtras.looseProps = streetExtras.looseProps.filter(p => {
        for (let ox = 0; ox < p.span; ox++) {
          if (
            inBox(p.x + ox, p.y, 1) ||
            (p.y >= fantasy.y + fantasy.h && p.y <= fantasy.y + fantasy.h + 2 && p.x + ox >= fantasy.x && p.x + ox <= fantasy.x + fantasy.w)
          ) {
            cells[p.y * w + (p.x + ox)] = StreetGen.FLOOR;
            return false;
          }
        }
        return true;
      });

      for (let ly = 0; ly < fantasy.h; ly++) {
        for (let lx = 0; lx < fantasy.w; lx++) {
          if (fantasyCell(lx, ly) !== 'W') cells[(fantasy.y + ly) * w + (fantasy.x + lx)] = StreetGen.FLOOR;
        }
      }
      for (let i = 0; i < cells.length; i++) {
        if (cells[i] === StreetGen.BARRIER) cells[i] = StreetGen.FLOOR;
      }

      const check = validateFantasyMap(map, fantasy, streetExtras.looseProps);
      if (check.ok) {
        return { map, fantasy, check, level, street: streetExtras };
      }
      cells.set(saved);
    }
  }
  throw Error(`Could not embed Gen 3 Dotabata Ground for seed ${seed}`);
}
