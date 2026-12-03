// Gen 0 Face Mountain (0기생 페이스 마운틴) — Non-Rectangular Amphitheater Mountain Cove Layout (15x12)
// Organic faceted diamond/amphitheater cliff shape (zero plain rectangle!):
// - Broad northern rocky summit peak (11 wide) framing the monumental 7-tile Gen 0 carved cliff relief
// - Widest panoramic mid-mountain overlook & terraced retaining wall with TWO walkable stone stairways (tactical loop!)
// - Organically tapering rocky canyon narrowing to a protruding 7-tile timber-and-stone Park Gatehouse!

const MOUNTAIN_SHAPE = [
  '..WWWWWWWWWWW..', // 0  Northern mountain peak cliff crown (lx=2..12)
  '.WWIIIIIIIIIWW.', // 1  Monument ledge: 7-tile Gen 0 Face Monument (4..10) + flanking Alpine Pines (3, 11)
  'WWIIIIIIIIIIIWW', // 2  Upper Scenic Overlook Flagstone Promenade (wide open!)
  'WIIIIIIIIIIIIIW', // 3  Telescopes (2, 12) + Stone Lanterns (5, 9)
  'WIIIIIIIIIIIIIW', // 4  Upper retaining-wall walkway
  'WIIIIIIIIIIIIIW', // 5  Mid-terrace Retaining Cliff Ledges (1..3, 6..8, 11..13) + TWIN WALKABLE STONE STAIRS (4..5 & 9..10)!
  'WWIIIIIIIIIIIWW', // 6  Lower stair landing & meadow
  '.WIIIIIIIIIIIW.', // 7  Alpine Boulders (2, 12) tucked along canyon rim
  '.WIIIIIIIIIIIW.', // 8  Wooden Trail Guide Signboard (3..4) + Park Bench (10..11)
  '.WWIIIIIIIIIWW.', // 9  Lower Canyon Pines (3, 11)
  '..WWWIIIIIWWW..', // 10 Trailhead Stone Forecourt: Stone Lanterns (5, 9)
  '....WWWDWWW....', // 11 Protruding 7-tile Park Gatehouse + 3-tile Timber-Stone Arch Gate (door at lx=7)
];

const MOUNTAIN_W = MOUNTAIN_SHAPE[0].length; // 15
const MOUNTAIN_H = MOUNTAIN_SHAPE.length;    // 12

function mountainCell(lx, ly) {
  if (lx < 0 || ly < 0 || lx >= MOUNTAIN_W || ly >= MOUNTAIN_H) return '.';
  return MOUNTAIN_SHAPE[ly][lx];
}

function createMountainSpec(mx, my) {
  return {
    x: mx,
    y: my,
    w: MOUNTAIN_W,
    h: MOUNTAIN_H,
    shape: MOUNTAIN_SHAPE,
    entrance: { x: mx + 7, y: my + 11 },
    props: [
      // Summit Monument Row (ly=1): 7-tile Gen 0 Carved Cliff Faces + flanking 54px Alpine Pines
      { kind: 'alpine-pine', x: mx + 3, y: my + 1, span: 1 },
      { kind: 'face-monument', x: mx + 4, y: my + 1, span: 7 },
      { kind: 'alpine-pine', x: mx + 11, y: my + 1, span: 1 },

      // Upper Scenic Overlook Row (ly=3): Observation Telescopes & Stone Lanterns
      { kind: 'telescope', x: mx + 2, y: my + 3, span: 1 },
      { kind: 'stone-lantern', x: mx + 5, y: my + 3, span: 1 },
      { kind: 'stone-lantern', x: mx + 9, y: my + 3, span: 1 },
      { kind: 'telescope', x: mx + 12, y: my + 3, span: 1 },

      // Mid-Mountain Retaining Cliff Ledges (ly=5) with TWO 2-tile wide walkable stone stairways at (4..5) & (9..10)!
      { kind: 'retaining-ledge', x: mx + 1, y: my + 5, span: 3 },
      { kind: 'retaining-ledge', x: mx + 6, y: my + 5, span: 3 },
      { kind: 'retaining-ledge', x: mx + 11, y: my + 5, span: 3 },

      // Lower Meadow & Canyon Sides (ly=6..9 — clear 1-tile vertical breathing space above lower pines!)
      { kind: 'boulder', x: mx + 2, y: my + 6, span: 1 },
      { kind: 'boulder', x: mx + 12, y: my + 6, span: 1 },
      { kind: 'trail-sign', x: mx + 3, y: my + 7, span: 2 },
      { kind: 'park-bench', x: mx + 10, y: my + 7, span: 2 },
      { kind: 'alpine-pine', x: mx + 3, y: my + 9, span: 1 },
      { kind: 'alpine-pine', x: mx + 11, y: my + 9, span: 1 },

      // Trailhead Entry Lanterns (ly=10)
      { kind: 'stone-lantern', x: mx + 5, y: my + 10, span: 1 },
      { kind: 'stone-lantern', x: mx + 9, y: my + 10, span: 1 },
    ],
  };
}

function mtnBfs(w, h, passableFn, start) {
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

function validateMountainMap(map, mtn, looseProps) {
  const { w, h, cells, upstairs, exit } = map;
  const blocked = new Set();
  for (const p of looseProps) {
    for (let dx = 0; dx < p.span; dx++) blocked.add(p.y * w + (p.x + dx));
  }
  for (const p of mtn.props) {
    for (let dx = 0; dx < p.span; dx++) {
      const lx = p.x + dx - mtn.x;
      const ly = p.y - mtn.y;
      if (mountainCell(lx, ly) !== 'I') return { ok: false, reason: `prop-outside(${p.kind})` };
      const k = p.y * w + (p.x + dx);
      if (blocked.has(k)) return { ok: false, reason: 'prop-overlap' };
      blocked.add(k);
    }
  }
  const entKey = mtn.entrance.y * w + mtn.entrance.x;
  if (blocked.has(entKey)) return { ok: false, reason: 'gate-blocked' };

  const passOpen = (x, y) => cells[y * w + x] === StreetGen.FLOOR && !blocked.has(y * w + x);
  const dOpen = mtnBfs(w, h, passOpen, upstairs);
  if (dOpen[exit.y * w + exit.x] < 0) return { ok: false, reason: 'exit-unreachable' };

  let interiorWalkable = 0;
  let interiorReachable = 0;
  for (let ly = 0; ly < mtn.h; ly++) {
    for (let lx = 0; lx < mtn.w; lx++) {
      if (mountainCell(lx, ly) !== 'I') continue;
      const gx = mtn.x + lx;
      const gy = mtn.y + ly;
      if (passOpen(gx, gy)) {
        interiorWalkable++;
        if (dOpen[gy * w + gx] >= 0) interiorReachable++;
      }
    }
  }
  if (interiorWalkable !== interiorReachable) {
    return { ok: false, reason: `interior-isolated(${interiorReachable}/${interiorWalkable})` };
  }
  // Verify monument overlook terrace (mx+7, my+2) is reachable!
  const overlookKey = (mtn.y + 2) * w + (mtn.x + 7);
  if (dOpen[overlookKey] < 0) return { ok: false, reason: 'overlook-unreachable' };

  // Verify CLOSED gate seals the park completely while keeping exterior upstairs -> exit connected!
  const passClosed = (x, y) => (y * w + x) !== entKey && passOpen(x, y);
  const dClosed = mtnBfs(w, h, passClosed, upstairs);
  if (dClosed[exit.y * w + exit.x] < 0) return { ok: false, reason: 'exit-blocked-when-closed' };
  if (dClosed[overlookKey] >= 0) return { ok: false, reason: 'park-not-sealed-when-closed' };

  return {
    ok: true,
    interiorWalkable,
    stepsToOverlook: dOpen[overlookKey],
  };
}

// Embed Gen 0 Face Mountain organically into a real 80x70 Residual City street floor!
function buildCityWithFaceMountain(seed, floor = 2) {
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
    const map = StreetGen.generate(`${seed}:mountain-f${level}:${attempt}`, 80, 70, 'floor', profile);
    map.level = level;
    for (const { x, y } of map.props) map.cells[y * map.w + x] = StreetGen.FLOOR;
    map.props = [];

    const { w, h, cells, upstairs, exit, start } = map;
    const rng = StreetGen.random(`${map.seed}:mtn-slot`);
    const anchors = [start, upstairs, exit];

    const candidates = [];
    for (let my = 4; my < h - MOUNTAIN_H - 5; my++) {
      for (let mx = 4; mx < w - MOUNTAIN_W - 4; mx++) {
        const nearAnchor = anchors.some(
          a => a.x >= mx - 2 && a.x <= mx + MOUNTAIN_W + 1 && a.y >= my - 2 && a.y <= my + MOUNTAIN_H + 2
        );
        if (nearAnchor) continue;
        let frontOpen = 0;
        for (let dy = 0; dy < 2; dy++) {
          for (let dx = 5; dx <= 9; dx++) {
            if (cells[(my + MOUNTAIN_H + dy) * w + (mx + dx)] === StreetGen.FLOOR) frontOpen++;
          }
        }
        if (frontOpen < 8) continue;
        let openScore = 0;
        for (let dy = 0; dy < MOUNTAIN_H; dy++) {
          for (let dx = 0; dx < MOUNTAIN_W; dx++) {
            if (cells[(my + dy) * w + (mx + dx)] === StreetGen.FLOOR) openScore++;
          }
        }
        if (openScore < 48) continue;
        const centerDist = Math.hypot(mx + 7 - w / 2, my + 6 - h / 2);
        candidates.push({ mx, my, score: openScore - centerDist * 1.4 + rng() * 18 });
      }
    }
    candidates.sort((a, b) => b.score - a.score);

    for (const c of candidates.slice(0, 12)) {
      const saved = cells.slice();
      const mtn = createMountainSpec(c.mx, c.my);

      for (let y = mtn.y - 1; y <= mtn.y + mtn.h + 1; y++) {
        for (let x = mtn.x - 1; x <= mtn.x + mtn.w; x++) {
          if (x > 1 && y > 1 && x < w - 2 && y < h - 2) cells[y * w + x] = StreetGen.FLOOR;
        }
      }
      for (let ly = 0; ly < mtn.h; ly++) {
        for (let lx = 0; lx < mtn.w; lx++) {
          cells[(mtn.y + ly) * w + (mtn.x + lx)] = mountainCell(lx, ly) === 'W' ? StreetGen.WALL : StreetGen.FLOOR;
        }
      }

      const inMtnBox = (x, y, pad = 0) =>
        x >= mtn.x - pad && x < mtn.x + mtn.w + pad && y >= mtn.y - pad && y < mtn.y + mtn.h + pad;

      const streetExtras = populateOrganicStreet(map, level);
      streetExtras.doors = streetExtras.doors.filter(d => !inMtnBox(d.x, d.y, 2));
      streetExtras.looseProps = streetExtras.looseProps.filter(p => {
        for (let dx = 0; dx < p.span; dx++) {
          if (inMtnBox(p.x + dx, p.y, 1) || (p.y >= mtn.y + mtn.h && p.y <= mtn.y + mtn.h + 2 && p.x + dx >= mtn.x + 4 && p.x + dx <= mtn.x + 10)) {
            cells[p.y * w + (p.x + dx)] = StreetGen.FLOOR;
            return false;
          }
        }
        return true;
      });

      for (let ly = 0; ly < mtn.h; ly++) {
        for (let lx = 0; lx < mtn.w; lx++) {
          if (mountainCell(lx, ly) !== 'W') cells[(mtn.y + ly) * w + (mtn.x + lx)] = StreetGen.FLOOR;
        }
      }
      for (let i = 0; i < cells.length; i++) {
        if (cells[i] === StreetGen.BARRIER) cells[i] = StreetGen.FLOOR;
      }

      const check = validateMountainMap(map, mtn, streetExtras.looseProps);
      if (check.ok) {
        return { map, mtn, check, level, street: streetExtras };
      }
      cells.set(saved);
    }
  }
  throw Error(`Could not embed Gen 0 Face Mountain for seed ${seed}`);
}
