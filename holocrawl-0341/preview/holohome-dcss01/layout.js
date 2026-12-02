// HoloHome (Floor 1 Guaranteed Fixed Facility) — Non-Rectangular Stepped Grand Manor Layout (15x12)
// Silhouette: Projecting 9-tile North Gallery Apse + 15-tile Wide Main Manor Wings + Projecting 9-tile South Portico Pavilion!
// Cell mask codes: '.' = outside 1F street, 'W' = HoloHome ivory manor wall, 'I' = interior marble floor, 'D' = arch portico entrance

const HOLOHOME_MASK = [
  '...WWWWWWWWW...', // ly=0  Projecting North Gallery Apse (lx=3..11)
  'WWWWIIIIIIIWWWW', // ly=1  Stepped NW/NE shoulders + Grand Stair alcove (lx=4..10)
  'WIIIIIIIIIIIIIW', // ly=2  Bookcase (1..2), Downstair (7), Blackboard (12..13)
  'WIIIIIIIIIIIIIW', // ly=3
  'WIIIIIIIIIIIIIW', // ly=4  Cafe (1..2), Sofa-S (6..8), TV+Fridge (12..13)
  'WIIIIIIIIIIIIIW', // ly=5
  'WIIIIIIIIIIIIIW', // ly=6  Tatami (1..3, 6..8), Coffee Table (6..8), TV-Sofa (12..13)
  'WIIIIIIIIIIIIIW', // ly=7  Kotatsu (1..2)
  'WIIIIIIIIIIIIIW', // ly=8  Sofa-N (6..8)
  'WIIIIIIIIIIIIIW', // ly=9  SW/SE indoor planters (1..2, 12..13) tucked into stepped wing corners
  'WWWWIIIIIIIWWWW', // ly=10 Stepped SW/SE wing facades + South Foyer Vestibule (lx=4..10)
  '...WWWW DWWWW..'.replace(' ', ''), // safety normalized below
];

// Normalize exact 15-char rows cleanly
const HOLOHOME_SHAPE = [
  '...WWWWWWWWW...', // 0
  'WWWWIIIIIIIWWWW', // 1
  'WIIIIIIIIIIIIIW', // 2
  'WIIIIIIIIIIIIIW', // 3
  'WIIIIIIIIIIIIIW', // 4
  'WIIIIIIIIIIIIIW', // 5
  'WIIIIIIIIIIIIIW', // 6
  'WIIIIIIIIIIIIIW', // 7
  'WIIIIIIIIIIIIIW', // 8
  'WIIIIIIIIIIIIIW', // 9
  'WWWWIIIIIIIWWWW', // 10
  '...WWWWDWWWW...', // 11
];

const HOLOHOME_W = HOLOHOME_SHAPE[0].length; // 15
const HOLOHOME_H = HOLOHOME_SHAPE.length;    // 12

function holoHomeCell(lx, ly) {
  if (lx < 0 || ly < 0 || lx >= HOLOHOME_W || ly >= HOLOHOME_H) return '.';
  return HOLOHOME_SHAPE[ly][lx];
}

function createHoloHomeSpec(hx, hy) {
  return {
    x: hx,
    y: hy,
    w: HOLOHOME_W,
    h: HOLOHOME_H,
    shape: HOLOHOME_SHAPE,
    entrance: { x: hx + 7, y: hy + 11 },
    stair: { x: hx + 7, y: hy + 2 },
    props: [
      // North projecting gallery alcove (ly=1)
      { kind: 'grand-stair-left', x: hx + 4, y: hy + 1, span: 2 },
      { kind: 'grand-stair-right', x: hx + 9, y: hy + 1, span: 2 },

      // Stepped north wing corners (ly=2, flush under stepped NW & NE walls!)
      { kind: 'bookcase', x: hx + 1, y: hy + 2, span: 2 },
      { kind: 'blackboard', x: hx + 12, y: hy + 2, span: 2 },

      // Mid-upper row (ly=4): West cafe table | Center north sofa | East TV & pink mini-fridge
      { kind: 'cafe-table', x: hx + 1, y: hy + 4, span: 2 },
      { kind: 'sofa-south', x: hx + 6, y: hy + 4, span: 3 },
      { kind: 'tv-corner', x: hx + 12, y: hy + 4, span: 2 },

      // Center row (ly=6): Center walnut lounge table | East TV sofa facing TV
      { kind: 'coffee-table', x: hx + 6, y: hy + 6, span: 3 },
      { kind: 'tv-sofa', x: hx + 12, y: hy + 6, span: 2 },

      // West walkable raised Tatami platform (lx=1..3, ly=6..8) + Kotatsu/Shogi table (1..2, 7)
      { kind: 'kotatsu', x: hx + 1, y: hy + 7, span: 2 },

      // Lower lounge row (ly=8): Center south sofa facing north
      { kind: 'sofa-north', x: hx + 6, y: hy + 8, span: 3 },

      // Stepped SW & SE wing corners (ly=9): Ivory indoor planters tucked cleanly behind stepped wing walls!
      { kind: 'planter', x: hx + 1, y: hy + 9, span: 2 },
      { kind: 'planter', x: hx + 12, y: hy + 9, span: 2 },

      // Projecting South Foyer Vestibule (ly=10, lx=4..10 flanking red welcome rug at lx=6..8)
      { kind: 'floor-lamp', x: hx + 4, y: hy + 10, span: 1 },
      { kind: 'umbrella-stand', x: hx + 9, y: hy + 10, span: 1 },
      { kind: 'floor-lamp', x: hx + 10, y: hy + 10, span: 1 },
    ],
  };
}

function bfsReachable(w, h, passableFn, start) {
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

function validateHoloHomeMap(map, home, looseProps) {
  const { w, h, cells, upstairs, exit } = map;
  const blockedProp = new Set();
  for (const p of looseProps) {
    for (let dx = 0; dx < p.span; dx++) blockedProp.add(p.y * w + (p.x + dx));
  }
  for (const p of home.props) {
    for (let dx = 0; dx < p.span; dx++) {
      const lx = p.x + dx - home.x;
      const ly = p.y - home.y;
      if (holoHomeCell(lx, ly) !== 'I') return { ok: false, reason: `prop-outside-interior(${p.kind})` };
      const k = p.y * w + (p.x + dx);
      if (blockedProp.has(k)) return { ok: false, reason: 'prop-overlap' };
      blockedProp.add(k);
    }
  }
  const entKey = home.entrance.y * w + home.entrance.x;
  const stairKey = home.stair.y * w + home.stair.x;
  if (blockedProp.has(entKey) || blockedProp.has(stairKey)) return { ok: false, reason: 'anchor-blocked' };

  const passOpen = (x, y) => {
    const k = y * w + x;
    return cells[k] === StreetGen.FLOOR && !blockedProp.has(k);
  };
  const dOpen = bfsReachable(w, h, passOpen, upstairs);
  if (dOpen[exit.y * w + exit.x] < 0) return { ok: false, reason: 'exit-unreachable-open' };
  if (dOpen[stairKey] < 0) return { ok: false, reason: 'home-stair-unreachable' };

  let interiorWalkable = 0;
  let interiorReachableOpen = 0;
  for (let ly = 0; ly < home.h; ly++) {
    for (let lx = 0; lx < home.w; lx++) {
      if (holoHomeCell(lx, ly) !== 'I') continue;
      const gx = home.x + lx;
      const gy = home.y + ly;
      if (passOpen(gx, gy)) {
        interiorWalkable++;
        if (dOpen[gy * w + gx] >= 0) interiorReachableOpen++;
      }
    }
  }
  if (interiorWalkable !== interiorReachableOpen) {
    return { ok: false, reason: `interior-isolated(${interiorReachableOpen}/${interiorWalkable})` };
  }

  const passClosed = (x, y) => {
    const k = y * w + x;
    return k !== entKey && passOpen(x, y);
  };
  const dClosed = bfsReachable(w, h, passClosed, upstairs);
  if (dClosed[exit.y * w + exit.x] < 0) return { ok: false, reason: 'exit-blocked-when-home-closed' };
  if (dClosed[stairKey] >= 0) return { ok: false, reason: 'home-not-sealed-when-closed' };

  return {
    ok: true,
    interiorWalkable,
    stairStepsFromUpstairs: dOpen[stairKey],
    exitStepsFromUpstairs: dOpen[exit.y * w + exit.x],
  };
}

function buildFloor1WithHoloHome(seed) {
  const profile = {
    courts: 8,
    wideChance: 0.72,
    extraLinks: 0.92,
    avenues: 2,
    minRoomWidth: 8,
    minRoomHeight: 6,
  };

  for (let attempt = 0; attempt < 30; attempt++) {
    const map = StreetGen.generate(`${seed}:holohome-f1:${attempt}`, 80, 70, 'floor', profile);
    map.level = 1;
    for (const { x, y } of map.props) map.cells[y * map.w + x] = StreetGen.FLOOR;
    map.props = [];

    const { w, h, cells, upstairs, exit, start } = map;
    const rng = StreetGen.random(`${map.seed}:home-slot`);
    const anchors = [start, upstairs, exit];

    const candidates = [];
    for (let hy = 4; hy < h - HOLOHOME_H - 5; hy++) {
      for (let hx = 4; hx < w - HOLOHOME_W - 4; hx++) {
        const nearAnchor = anchors.some(
          a => a.x >= hx - 2 && a.x <= hx + HOLOHOME_W + 1 && a.y >= hy - 2 && a.y <= hy + HOLOHOME_H + 2
        );
        if (nearAnchor) continue;
        let streetFront = 0;
        for (let dy = 0; dy < 2; dy++) {
          for (let dx = 5; dx <= 9; dx++) {
            if (cells[(hy + HOLOHOME_H + dy) * w + (hx + dx)] === StreetGen.FLOOR) streetFront++;
          }
        }
        if (streetFront < 8) continue;
        let openScore = 0;
        for (let dy = 0; dy < HOLOHOME_H; dy++) {
          for (let dx = 0; dx < HOLOHOME_W; dx++) {
            if (cells[(hy + dy) * w + (hx + dx)] === StreetGen.FLOOR) openScore++;
          }
        }
        if (openScore < 50) continue;
        const centerDist = Math.hypot(hx + 7 - w / 2, hy + 6 - h / 2);
        candidates.push({ hx, hy, score: openScore - centerDist * 1.4 + rng() * 18 });
      }
    }
    candidates.sort((a, b) => b.score - a.score);

    for (const c of candidates.slice(0, 12)) {
      const saved = cells.slice();
      const home = createHoloHomeSpec(c.hx, c.hy);

      // Clear clean street apron around the stepped manor (including the 4 carved corner plazas!)
      for (let y = home.y - 1; y <= home.y + home.h + 1; y++) {
        for (let x = home.x - 1; x <= home.x + home.w; x++) {
          if (x > 1 && y > 1 && x < w - 2 && y < h - 2) {
            cells[y * w + x] = StreetGen.FLOOR;
          }
        }
      }
      // Stamp non-rectangular Stepped Grand Manor wall mask!
      for (let ly = 0; ly < home.h; ly++) {
        for (let lx = 0; lx < home.w; lx++) {
          const ch = holoHomeCell(lx, ly);
          cells[(home.y + ly) * w + (home.x + lx)] = ch === 'W' ? StreetGen.WALL : StreetGen.FLOOR;
        }
      }

      const inHomeBox = (x, y, pad = 0) =>
        x >= home.x - pad && x < home.x + home.w + pad && y >= home.y - pad && y < home.y + home.h + pad;

      const streetExtras = populateOrganicStreet(map, 1);
      streetExtras.doors = streetExtras.doors.filter(d => !inHomeBox(d.x, d.y, 2));
      streetExtras.looseProps = streetExtras.looseProps.filter(p => {
        for (let dx = 0; dx < p.span; dx++) {
          if (inHomeBox(p.x + dx, p.y, 1) || (p.y >= home.y + home.h && p.y <= home.y + home.h + 2 && p.x + dx >= home.x + 4 && p.x + dx <= home.x + 10)) {
            cells[p.y * w + (p.x + dx)] = StreetGen.FLOOR;
            return false;
          }
        }
        return true;
      });

      // Restore interior & stepped exterior street floor cleanly
      for (let ly = 0; ly < home.h; ly++) {
        for (let lx = 0; lx < home.w; lx++) {
          const ch = holoHomeCell(lx, ly);
          if (ch !== 'W') cells[(home.y + ly) * w + (home.x + lx)] = StreetGen.FLOOR;
        }
      }
      for (let i = 0; i < cells.length; i++) {
        if (cells[i] === StreetGen.BARRIER) cells[i] = StreetGen.FLOOR;
      }

      const check = validateHoloHomeMap(map, home, streetExtras.looseProps);
      if (check.ok) {
        return {
          map,
          home,
          check,
          street: streetExtras,
        };
      }
      cells.set(saved);
    }
  }
  throw Error(`Could not embed Stepped Manor HoloHome into Floor 1 for seed ${seed}`);
}
