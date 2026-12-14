// Gen 6 Secret Society holoX Hideout (6기생 비밀결사 holoX 아지트) — Grand Asymmetric 25x19 Secret Fortress HQ
// Faithfully modeled after real hololive DREAMS (Harmony Garden) 「holoX アジト」 official screenshots:
// - Grand expanded 25x19 fortress silhouette (center lx=12, door D at 12,18):
//   Protruding North Dome Bastion + West Command Annex (Laplus/Lui/Chloe) + East Research & Guard Annex (Koyori/Iroha)
//   + 4 Diagonal Heavy Armored Searchlight Pods converging in a dramatic glowing "X" onto Laplus's central holoX Dome!
//   + South Fortified Gatehouse Court & Twin Harmony Garden Emerald Lawn Aprons

const HOLOX_SHAPE = [
  '.....WWWWWWWWWWWWWWW.....', // 0  Protruding North Dome Bastion (lx=5..19, centered on lx=12)
  '....WWGGGGGGGGGGGGGWWWWW.', // 1  North Rear Stealth Patrol Terrace + Stepped East Lab Roof
  '.WWWWGGGGGGGGGGGGGGGGGGWW', // 2  West Command Rampart Roof + Rear Bastion Loop + PA Pole(15)
  'WWGGGGGGGGGGGGGGGGGGGGGGW', // 3  NW Searchlight Pod(6..7) | NE Searchlight Pod(17..18)
  'WGGGGGGGGGGGGGGGGGGGGGGGW', // 4  West Crimson Flag(2) | Wide Rear Plaza around Dome
  'WGGGGGGGGGGGGGGGGGGGGGGGW', // 5  Dome Rear Footprint(11..13) | Dome Right Flag(15) | Koyori Lab Bench(21..22)
  'WGGGGGGGGGGGGGGGGGGGGGGGW', // 6  Laplus Throne(2..3) | GIANT HOLOX BASE DOME(11..13, 97x107!)
  'WGGGGGGGGGGGGGGGGGGGGGGGW', // 7  Koyori Pup Pedestal(9) | Pokobee(14) | Plusmate Pedestal(15)
  'WGGGGGGGGGGGGGGGGGGGGGGGW', // 8  Open Central Command Plaza
  'WGGGGGGGGGGGGGGGGGGGGGGGW', // 9  SW Searchlight Pod(6..7) | SE Searchlight Pod(17..18) | Iroha Katana Rack(21..22)
  'WGGGGGGGGGGGGGGGGGGGGGGGW', // 10 Lui Tactical Command Desk(2..3) | Wide Open Central Crossway
  'WGGGGGGGGGGGGGGGGGGGGGGGW', // 11 Open Tactical Crossway Buffer
  'WGGGGGGGGGGGGGGGGGGGGGGGW', // 12 North Bollard Lamps(10, 14) | East Flag(22) | Emerald Lawn Aprons Start
  'WGGGGGGGGGGGGGGGGGGGGGGWW', // 13 West Bench(6..7) | East Bench(17..18) | East Wing steps inward
  'WGGGGGGGGGGGGGGGGGGGGGWW.', // 14 Chloe Orca Equipment Locker(2..3) | South Emerald Lawn Aprons
  'WWWWWWGGGGGGGGGGGGGWWW...', // 15 West Wing closes | South Bollard Lamps(10, 14)
  '.....WWGGGGGGGGGGGWW.....', // 16 South Fortified Entry Forecourt (lx=7..17)
  '......WWWGGGGGGGWWW......', // 17 South Fortified Gatehouse Vestibule (lx=9..15)
  '........WWWWDWWWW........', // 18 HERO 3-TILE holoX Fortified Bunker Gate Arch (lx=11..13, D=12)
];

const HOLOX_W = HOLOX_SHAPE[0].length; // 25
const HOLOX_H = HOLOX_SHAPE.length;    // 19

function holoxCell(lx, ly) {
  if (lx < 0 || ly < 0 || lx >= HOLOX_W || ly >= HOLOX_H) return '.';
  return HOLOX_SHAPE[ly][lx];
}

function createHoloxSpec(hx, hy) {
  return {
    x: hx,
    y: hy,
    w: HOLOX_W,
    h: HOLOX_H,
    shape: HOLOX_SHAPE,
    entrance: { x: hx + 12, y: hy + 18 },
    props: [
      // North Bastion PA Broadcast Pole (ly=2)
      { kind: 'pa-speaker-pole', x: hx + 15, y: hy + 2, span: 1 },

      // Top 2 Diagonal Heavy Armored Searchlight Pods (NW aiming SE, NE aiming SW -> converge on Dome!) (ly=3)
      { kind: 'steel-thruster-nw', x: hx + 6, y: hy + 3, span: 2 },
      { kind: 'steel-thruster-ne', x: hx + 17, y: hy + 3, span: 2 },

      // West Command War Banner (ly=4)
      { kind: 'crimson-hawk-flag', x: hx + 2, y: hy + 4, span: 1 },

      // Dome Right War Banner & East Research Lab Bench (ly=5)
      { kind: 'crimson-hawk-flag', x: hx + 15, y: hy + 5, span: 1 },
      { kind: 'koyori-lab-bench', x: hx + 21, y: hy + 5, span: 2 },

      // West Sovereign Throne & Centerpiece Giant holoX Base Dome (ly=6, dome blocks 2 rows ly=5..6!)
      { kind: 'laplus-throne', x: hx + 2, y: hy + 6, span: 2 },
      { kind: 'holox-base-dome', x: hx + 11, y: hy + 6, span: 3, blockRows: 2 },

      // Dome Front Mascots: Koyori Pink Pup Pedestal, Pokobee, Plusmate Pedestal (ly=7)
      { kind: 'koyori-pup-pedestal', x: hx + 9, y: hy + 7, span: 1 },
      { kind: 'pokobee-statue', x: hx + 14, y: hy + 7, span: 1 },
      { kind: 'plusmate-pedestal', x: hx + 15, y: hy + 7, span: 1 },

      // Bottom 2 Diagonal Heavy Armored Searchlight Pods (SW aiming NE, SE aiming NW -> converge on Dome!) + Iroha Katana Rack (ly=9)
      { kind: 'steel-thruster-sw', x: hx + 6, y: hy + 9, span: 2 },
      { kind: 'steel-thruster-se', x: hx + 17, y: hy + 9, span: 2 },
      { kind: 'iroha-katana-rack', x: hx + 21, y: hy + 9, span: 2 },

      // West Executive Ops Station: Takane Lui Tactical Hologram Desk (ly=10)
      { kind: 'lui-command-desk', x: hx + 2, y: hy + 10, span: 2 },

      // Central Boulevard Purple Fluted Bollard Lamps + East Wing Flag (ly=12)
      { kind: 'holox-bollard-lamp', x: hx + 10, y: hy + 12, span: 1 },
      { kind: 'holox-bollard-lamp', x: hx + 14, y: hy + 12, span: 1 },
      { kind: 'crimson-hawk-flag', x: hx + 22, y: hy + 12, span: 1 },

      // Compact Human-Scale Tactical Plaza Benches on Twin Emerald Turf Panels (ly=13)
      { kind: 'holox-bench', x: hx + 6, y: hy + 13, span: 2 },
      { kind: 'holox-bench', x: hx + 17, y: hy + 13, span: 2 },

      // SW Cleaner Supply Alcove: Sakamata Chloe Orca Gear Locker (ly=14)
      { kind: 'chloe-orca-locker', x: hx + 2, y: hy + 14, span: 2 },

      // South Entry Forecourt Purple Fluted Bollard Lamps (ly=15)
      { kind: 'holox-bollard-lamp', x: hx + 10, y: hy + 15, span: 1 },
      { kind: 'holox-bollard-lamp', x: hx + 14, y: hy + 15, span: 1 },
    ],
  };
}

function holoxBfs(w, h, passableFn, start) {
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

function validateHoloxMap(map, holox, looseProps) {
  const { w, h, cells, upstairs, exit } = map;
  const blocked = new Set();
  for (const p of looseProps) {
    if (!p.walkable) {
      for (let ox = 0; ox < (p.span || 1); ox++) blocked.add(p.y * w + (p.x + ox));
    }
  }
  for (const p of holox.props) {
    const rows = p.blockRows || 1;
    for (let dy = 0; dy < rows; dy++) {
      for (let ox = 0; ox < (p.span || 1); ox++) {
        blocked.add((p.y - dy) * w + (p.x + ox));
      }
    }
  }

  const entKey = holox.entrance.y * w + holox.entrance.x;
  const passOpen = (x, y) => {
    const idx = y * w + x;
    return cells[idx] === StreetGen.FLOOR && !blocked.has(idx);
  };

  // Verify OPEN bunker gate connects upstairs -> exit + ALL interior walkable compound tiles!
  const dOpen = holoxBfs(w, h, passOpen, upstairs);
  if (dOpen[exit.y * w + exit.x] < 0) return { ok: false, reason: 'exit-unreachable' };
  const frontKey = (holox.entrance.y + 1) * w + holox.entrance.x;
  if (dOpen[frontKey] < 0 || dOpen[entKey] < 0) return { ok: false, reason: 'entrance-unreachable' };

  let interiorWalkable = 0;
  for (let ly = 0; ly < holox.h; ly++) {
    for (let lx = 0; lx < holox.w; lx++) {
      if (holox.shape[ly][lx] !== 'G') continue;
      const gx = holox.x + lx;
      const gy = holox.y + ly;
      const idx = gy * w + gx;
      if (blocked.has(idx)) continue;
      interiorWalkable++;
      if (dOpen[idx] < 0) return { ok: false, reason: 'interior-isolated@' + lx + ',' + ly };
    }
  }

  const domeFrontKey = (holox.y + 8) * w + (holox.x + 12);
  const westWingKey = (holox.y + 8) * w + (holox.x + 3);
  const eastWingKey = (holox.y + 7) * w + (holox.x + 21);
  if (dOpen[domeFrontKey] < 0 || dOpen[westWingKey] < 0 || dOpen[eastWingKey] < 0) {
    return { ok: false, reason: 'holox-anchor-unreachable' };
  }

  // Verify CLOSED CAUTION blast shutter seals ALL interior tiles cleanly while keeping street exit open!
  const passClosed = (x, y) => (y * w + x) !== entKey && passOpen(x, y);
  const dClosed = holoxBfs(w, h, passClosed, upstairs);
  if (dClosed[exit.y * w + exit.x] < 0) return { ok: false, reason: 'exit-blocked-when-closed' };
  if (dClosed[domeFrontKey] >= 0 || dClosed[westWingKey] >= 0 || dClosed[eastWingKey] >= 0) {
    return { ok: false, reason: 'interior-not-sealed-when-closed' };
  }

  return {
    ok: true,
    interiorWalkable,
    stepsToDome: dOpen[domeFrontKey],
  };
}

// Embed Grand 21x15 Gen 6 Secret Society holoX Hideout organically into a real 80x70 Residual City street floor (1-3F)!
function buildCityWithHoloxHideout(seed, floor = 2) {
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
    const map = StreetGen.generate(`${seed}:holox-f${level}:${attempt}`, 80, 70, 'floor', profile);
    map.level = level;
    for (const { x, y } of map.props) map.cells[y * map.w + x] = StreetGen.FLOOR;
    map.props = [];

    const { w, h, cells, upstairs, exit, start } = map;
    const rng = StreetGen.random(`${map.seed}:holox-slot`);
    const anchors = [start, upstairs, exit];

    const candidates = [];
    for (let hy = 4; hy < h - HOLOX_H - 5; hy++) {
      for (let hx = 4; hx < w - HOLOX_W - 4; hx++) {
        const nearAnchor = anchors.some(
          a => a.x >= hx - 2 && a.x <= hx + HOLOX_W + 1 && a.y >= hy - 2 && a.y <= hy + HOLOX_H + 2
        );
        if (nearAnchor) continue;
        let frontOpen = 0;
        for (let oy = 0; oy < 2; oy++) {
          for (let ox = 8; ox <= 16; ox++) {
            if (cells[(hy + HOLOX_H + oy) * w + (hx + ox)] === StreetGen.FLOOR) frontOpen++;
          }
        }
        if (frontOpen < 7) continue;
        let openScore = 0;
        for (let oy = 0; oy < HOLOX_H; oy++) {
          for (let ox = 0; ox < HOLOX_W; ox++) {
            if (cells[(hy + oy) * w + (hx + ox)] === StreetGen.FLOOR) openScore++;
          }
        }
        if (openScore < 68) continue;
        const centerDist = Math.hypot(hx + HOLOX_W / 2 - w / 2, hy + HOLOX_H / 2 - h / 2);
        candidates.push({ hx, hy, score: openScore - centerDist * 1.4 + rng() * 18 });
      }
    }
    candidates.sort((a, b) => b.score - a.score);

    for (const c of candidates.slice(0, 16)) {
      const saved = cells.slice();
      const holox = createHoloxSpec(c.hx, c.hy);

      for (let y = holox.y - 1; y <= holox.y + holox.h + 1; y++) {
        for (let x = holox.x - 1; x <= holox.x + holox.w; x++) {
          if (x > 1 && y > 1 && x < w - 2 && y < h - 2) cells[y * w + x] = StreetGen.FLOOR;
        }
      }
      for (let ly = 0; ly < holox.h; ly++) {
        for (let lx = 0; lx < holox.w; lx++) {
          cells[(holox.y + ly) * w + (holox.x + lx)] =
            holoxCell(lx, ly) === 'W' ? StreetGen.WALL : StreetGen.FLOOR;
        }
      }

      const inBox = (x, y, pad = 0) =>
        x >= holox.x - pad && x < holox.x + holox.w + pad && y >= holox.y - pad && y < holox.y + holox.h + pad;

      const streetExtras = populateOrganicStreet(map, level);
      streetExtras.doors = streetExtras.doors.filter(d => !inBox(d.x, d.y, 2));
      streetExtras.looseProps = streetExtras.looseProps.filter(p => {
        for (let ox = 0; ox < p.span; ox++) {
          if (
            inBox(p.x + ox, p.y, 1) ||
            (p.y >= holox.y + holox.h && p.y <= holox.y + holox.h + 2 && p.x + ox >= holox.x && p.x + ox <= holox.x + holox.w)
          ) {
            cells[p.y * w + (p.x + ox)] = StreetGen.FLOOR;
            return false;
          }
        }
        return true;
      });

      for (let ly = 0; ly < holox.h; ly++) {
        for (let lx = 0; lx < holox.w; lx++) {
          if (holoxCell(lx, ly) !== 'W') cells[(holox.y + ly) * w + (holox.x + lx)] = StreetGen.FLOOR;
        }
      }
      for (let i = 0; i < cells.length; i++) {
        if (cells[i] === StreetGen.BARRIER) cells[i] = StreetGen.FLOOR;
      }

      const check = validateHoloxMap(map, holox, streetExtras.looseProps);
      if (check.ok) {
        return { map, holox, check, level, street: streetExtras };
      }
      cells.set(saved);
    }
  }
  throw Error(`Could not embed Gen 6 Secret Society holoX Hideout for seed ${seed}`);
}

window.HOLOX_SHAPE = HOLOX_SHAPE;
window.HOLOX_W = HOLOX_W;
window.HOLOX_H = HOLOX_H;
window.holoxCell = holoxCell;
window.createHoloxSpec = createHoloxSpec;
window.validateHoloxMap = validateHoloxMap;
window.buildCityWithHoloxHideout = buildCityWithHoloxHideout;
