// Gen 6 Secret Society holoX Hideout (6기생 비밀결사 holoX 아지트) — Grand Asymmetric 21x15 Secret Fortress Compound
// Faithfully modeled after real hololive DREAMS (Harmony Garden) 「holoX アジト」 official screenshots:
// - Grand asymmetric 21x15 fortress silhouette: Protruding North Dome Bastion + Asymmetric West Command Annex (Laplus/Lui/Chloe)
//   + Asymmetric North-Shifted East Research & Guard Annex (Koyori/Iroha) + South Fortified Gatehouse Court
// - Centerpiece Landmark: Giant holoX Hideout Dome Tower (130x110 pure 1x, centered at lx=9..11, ly=5, axis x=336)
//   atop an octagonal obsidian & neon-violet X command deck, flanked in exact real-photo composition by:
//   Koyori Pink Coyote Pup Neon Pedestal(7,6), Pokobee Tanuki(12,6), Plusmate X-Mask Neon Pedestal(13,6),
//   Crimson Winged-Hawk War Flag(13,4), Heavy Dark Rocket Thruster Pod(5..6,3), and PA Megaphone Speaker Pole(15,3)!
// - West Command & Operations Wing: Crimson Hawk Banner(2,3), Laplus Cyber-Gothic Throne(2..3,5),
//   Takane Lui Triple-Hologram Tactical Desk(2..3,8), Sakamata Chloe Orca Equipment Locker(2..3,11)
// - East Research & Guard Wing: Hakui Koyori Pink/Cyan Reagent Lab Bench(17..18,4),
//   Kazama Iroha Samurai Katana Rack & Teal Guard Pennant(17..18,7)
// - South Fortified Gatehouse & Harmony Garden Lawn Aprons: 4 Purple Fluted Bollard Lamps(8/12, 9/12),
//   2 Compact Steel Plaza Benches(5..6,10 & 15..16,10), Hero 3-tile holoX Fortified Bunker Gate Arch(lx=9..11, ly=14, D=10)
//   w/ pixel-exact open/closed corrugated steel CAUTION blast shutter!

const HOLOX_SHAPE = [
  '.....WWWWWWWWWWW.....', // 0  Protruding North Dome Bastion (lx=5..15, centered on lx=10)
  '....WWGGGGGGGGGWWWWW.', // 1  North Rear Stealth Patrol Terrace + Stepped East Lab Roof
  '.WWWWGGGGGGGGGGGGGGWW', // 2  West Command Rampart Roof + Rear Bastion Loop + East Lab Roof
  'WWGGGGGGGGGGGGGGGGGGW', // 3  Crimson Flag(2) | Steel Thruster Pod(5..6) | PA Speaker Pole(15)
  'WGGGGGGGGGGGGGGGGGGGW', // 4  Dome Rear Footprint(9..11) | Crimson Flag(13) | Koyori Lab Bench(17..18)
  'WGGGGGGGGGGGGGGGGGGGW', // 5  Laplus Throne(2..3) | GIANT HOLOX BASE DOME(9..11, 130x110!)
  'WGGGGGGGGGGGGGGGGGGGW', // 6  Koyori Pup Pedestal(7) | Pokobee(12) | Plusmate Pedestal(13)
  'WGGGGGGGGGGGGGGGGGGGW', // 7  Wide Open Central Command Crossway | Iroha Katana Rack(17..18)
  'WGGGGGGGGGGGGGGGGGGGW', // 8  Lui Tactical Command Desk(2..3) | Open Center & East Approach
  'WGGGGGGGGGGGGGGGGGGGW', // 9  Purple Bollard Lamps(8, 12) flanking Central Fortified Boulevard
  'WGGGGGGGGGGGGGGGGGGWW', // 10 West Bench(5..6) | East Bench(15..16) | East Wing steps inward
  'WGGGGGGGGGGGGGGGGGWW.', // 11 Chloe Orca Equipment Locker(2..3) | Open South Apron
  'WWWWWWGGGGGGGGGGWWW..', // 12 West Wing closes | South Entry Court + Bollard Lamps(8, 12)
  '.....WWGGGGGGGWW.....', // 13 South Fortified Gatehouse Vestibule (lx=7..13)
  '......WWWWDWWWW......', // 14 HERO 3-TILE holoX Fortified Bunker Gate Arch (lx=9..11, D=10)
];

const HOLOX_W = HOLOX_SHAPE[0].length; // 21
const HOLOX_H = HOLOX_SHAPE.length;    // 15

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
    entrance: { x: hx + 10, y: hy + 14 },
    props: [
      // North Bastion Industrial Hardware & West War Banner (ly=3)
      { kind: 'crimson-hawk-flag', x: hx + 2, y: hy + 3, span: 1 },
      { kind: 'steel-thruster-pod', x: hx + 5, y: hy + 3, span: 2 },
      { kind: 'pa-speaker-pole', x: hx + 15, y: hy + 3, span: 1 },

      // Right-Rear Dome War Flag & East Research Lab Bench (ly=4)
      { kind: 'crimson-hawk-flag', x: hx + 13, y: hy + 4, span: 1 },
      { kind: 'koyori-lab-bench', x: hx + 17, y: hy + 4, span: 2 },

      // West Command Sovereign Throne & Centerpiece Giant holoX Base Dome (ly=5, dome blocks 2 rows ly=4..5!)
      { kind: 'laplus-throne', x: hx + 2, y: hy + 5, span: 2 },
      { kind: 'holox-base-dome', x: hx + 9, y: hy + 5, span: 3, blockRows: 2 },

      // Real Exterior Dome Front Mascots: Koyori Pink Pup Pedestal, Pokobee, Plusmate Pedestal (ly=6)
      { kind: 'koyori-pup-pedestal', x: hx + 7, y: hy + 6, span: 1 },
      { kind: 'pokobee-statue', x: hx + 12, y: hy + 6, span: 1 },
      { kind: 'plusmate-pedestal', x: hx + 13, y: hy + 6, span: 1 },

      // East Bodyguard Station: Kazama Iroha Double Katana Rack & Teal Sashimono Pennant (ly=7)
      { kind: 'iroha-katana-rack', x: hx + 17, y: hy + 7, span: 2 },

      // West Executive Ops Station: Takane Lui Tactical Hologram Desk (ly=8)
      { kind: 'lui-command-desk', x: hx + 2, y: hy + 8, span: 2 },

      // Central Boulevard Purple Fluted Bollard Lamps (ly=9)
      { kind: 'holox-bollard-lamp', x: hx + 8, y: hy + 9, span: 1 },
      { kind: 'holox-bollard-lamp', x: hx + 12, y: hy + 9, span: 1 },

      // Compact Human-Scale Tactical Plaza Benches (ly=10)
      { kind: 'holox-bench', x: hx + 5, y: hy + 10, span: 2 },
      { kind: 'holox-bench', x: hx + 15, y: hy + 10, span: 2 },

      // SW Cleaner Supply Alcove: Sakamata Chloe Orca Gear Locker (ly=11)
      { kind: 'chloe-orca-locker', x: hx + 2, y: hy + 11, span: 2 },

      // South Entry Forecourt Purple Fluted Bollard Lamps (ly=12)
      { kind: 'holox-bollard-lamp', x: hx + 8, y: hy + 12, span: 1 },
      { kind: 'holox-bollard-lamp', x: hx + 12, y: hy + 12, span: 1 },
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

  const domeFrontKey = (holox.y + 7) * w + (holox.x + 10);
  const westWingKey = (holox.y + 7) * w + (holox.x + 3);
  const eastWingKey = (holox.y + 6) * w + (holox.x + 17);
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
          for (let ox = 6; ox <= 14; ox++) {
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
        if (openScore < 54) continue;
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
