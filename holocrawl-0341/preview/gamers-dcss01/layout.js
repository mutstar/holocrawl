// JP hololive GAMERS — Gamers Abandoned Station (게이머즈 폐역 · ゲーマーズステーション)
// Non-Rectangular Stepped Coastal Station & Open-Air Red-Brick Transit Plaza Layout (17x13)
// Faithfully merges real Hololive DREAMS (Harmony Garden) Gamers Station exterior + HoloCrawl Abandoned Station interior:
// - NW Sunken Abandoned Railway Tracks ('T', 9x2 impassable-transparent) w/ Vintage Blue-Cream Train Car Front & Fubuki White-Fox Signal
// - NE Warm-Wood Station Master's Office ('O', 4x5) w/ Mio Red-Lacquer Tarot Desk, Lime-Green Swivel Chair, holoWork Cabinet & "1000本ノック" Back Door
// - Central Platform Concourse ('I') w/ 16-variant Weathered Station Stone Tiles, Yellow Tactile Platform #1 Edge, Indoor Koronesuki Bench,
//   Okayu Purple Onigiri Vending Machine, Korone Retro Arcade & Yubi Bread Stand, Fubuki Sukonbu Info Booth & IC Ticket Gates
// - Projecting 5-tile Cream-Plaster & Cobalt-Blue Roof Ticket Kiosk ('D' at lx=8,ly=9) crowned by the Giant Hatotaurus + 2 Prisoner Onigirya statue
// - Open-Air Reddish-Brown Brick Waterfront Plaza ('P') w/ SW Clear Glass Transit Shelter (Sukonbu + Okayu-Cat roof mascots & 4 Koronesuki Benches),
//   Blue ▶ Signpost, SE 4-Head GAMERS Green Notice Board + Flower Planter, Treasure Chest #16 & Coastal Park Bench

const GAMERS_SHAPE = [
  '.WWWWWWWWWWWWWWW.', // 0  North Cobalt-Blue Station Roof Wall (lx=1..15) + Back Door "ミオ" (14,0)
  'WWTTTTTTTTTWOOOOW', // 1  NW Abandoned Tracks(2..10) | Partition(11) | Office(12..15): Mio Tarot Desk(12..13), Cabinet(15)
  'WWTTTTTTTTTWOOOOW', // 2  NW Tracks: Vintage Train Front(2..5), Fubuki Fox Signal(10) | Office(12..15)
  'WIIIIIIIIIIWOOOOW', // 3  Platform #1 Yellow Tactile Edge(1..10) | Partition(11) | Office: Lime Chair(14)
  'WIIIIIIIIIIIOOOOW', // 4  Main Concourse: Indoor Koronesuki Bench(3..4) | Wide Office Entrance(11..12)
  'WIIIIIIIIIIIOOOOW', // 5  Concourse: Okayu Onigiri Vending(10) | Open Office South
  'WIIIIIIIIIIIIIIIW', // 6  Ticket Concourse: Korone Arcade(1..2), Ticket Gates(5 & 11), Sukonbu Counter(14..15)
  '.WWWWWWIIIWWWWWW.', // 7  Stepped South Station Walls(1..6, 10..15) | Kiosk Entry Vestibule(7..9)
  '.PPPPPWIIIWPPPPP.', // 8  SW Plaza: Signpost(1), Glass Shelter+Mascots+Koronesuki(2..5) | Kiosk(6..10) | SE Plaza: Notice Board(12..13), Chest #16(14)
  '.PPPPPWWDWWPPPPP.', // 9  Open Brick Plaza(1..5, 11..15) | Projecting Kiosk Front Wall & Door 'D'(8,9) + Hatotaurus Roof Statue!
  '.PPPPPPPPPPPPPPP.', // 10 Full Red-Brick Waterfront Plaza Promenade(1..15) w/ Yellow Tactile Line
  '..PPPPPPPPPPPPP..', // 11 Stepped Brick Plaza(2..14) + Wooden Park Bench(12..13) & Coastal Bollards
  '....PPPPPPPPP....', // 12 Open Plaza Street Entrance(4..12)
];

const GAMERS_W = GAMERS_SHAPE[0].length; // 17
const GAMERS_H = GAMERS_SHAPE.length;    // 13

function gamersCell(lx, ly) {
  if (lx < 0 || ly < 0 || lx >= GAMERS_W || ly >= GAMERS_H) return '.';
  return GAMERS_SHAPE[ly][lx];
}

function isGamersInterior(ch) {
  return ch === 'I' || ch === 'O';
}

function createGamersSpec(gx, gy) {
  return {
    x: gx,
    y: gy,
    w: GAMERS_W,
    h: GAMERS_H,
    shape: GAMERS_SHAPE,
    entrance: { x: gx + 8, y: gy + 9 },
    props: [
      // NW Sunken Abandoned Railway Tracks ('T', impassable-transparent)
      { kind: 'abandoned-train', x: gx + 2, y: gy + 1, span: 4, zone: 'tracks' },
      { kind: 'fubuki-signal', x: gx + 10, y: gy + 2, span: 1, zone: 'tracks' },

      // NE Station Master's Office / holoWork Room ('O')
      { kind: 'mio-tarot-desk', x: gx + 12, y: gy + 1, span: 2, zone: 'interior' },
      { kind: 'holowork-cabinet', x: gx + 15, y: gy + 1, span: 1, zone: 'interior' },
      { kind: 'lime-office-chair', x: gx + 14, y: gy + 3, span: 1, zone: 'interior' },

      // Central Abandoned Station Concourse ('I')
      { kind: 'indoor-koronesuki-bench', x: gx + 5, y: gy + 4, span: 2, zone: 'interior' },
      { kind: 'korone-arcade', x: gx + 1, y: gy + 5, span: 2, zone: 'interior' },
      { kind: 'okayu-vending', x: gx + 10, y: gy + 5, span: 1, zone: 'interior' },
      { kind: 'ticket-gate', x: gx + 5, y: gy + 6, span: 1, zone: 'interior' },
      { kind: 'ticket-gate', x: gx + 11, y: gy + 6, span: 1, zone: 'interior' },
      { kind: 'sukonbu-counter', x: gx + 14, y: gy + 6, span: 2, zone: 'interior' },

      // Open-Air Red-Brick Waterfront Plaza ('P', accessible even when kiosk door is closed!)
      { kind: 'blue-signpost', x: gx + 1, y: gy + 8, span: 1, zone: 'plaza' },
      { kind: 'glass-shelter', x: gx + 2, y: gy + 8, span: 4, zone: 'plaza' },
      { kind: 'gamers-notice-board', x: gx + 12, y: gy + 8, span: 2, zone: 'plaza' },
      { kind: 'treasure-chest-16', x: gx + 14, y: gy + 8, span: 1, zone: 'plaza' },
      { kind: 'park-bench', x: gx + 12, y: gy + 11, span: 2, zone: 'plaza' },
    ],
  };
}

function gamersBfs(w, h, passableFn, start) {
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

function validateGamersMap(map, station, looseProps) {
  const { w, h, cells, upstairs, exit } = map;
  const blocked = new Set();
  for (const p of looseProps) {
    for (let dx = 0; dx < p.span; dx++) blocked.add(p.y * w + (p.x + dx));
  }
  // Mark sunken track tiles ('T') impassable for walking (visually transparent)
  for (let ly = 0; ly < station.h; ly++) {
    for (let lx = 0; lx < station.w; lx++) {
      if (gamersCell(lx, ly) === 'T') blocked.add((station.y + ly) * w + (station.x + lx));
    }
  }
  for (const p of station.props) {
    if (p.zone === 'tracks') continue;
    for (let dx = 0; dx < p.span; dx++) {
      const lx = p.x + dx - station.x;
      const ly = p.y - station.y;
      const ch = gamersCell(lx, ly);
      const expectedOk = p.zone === 'plaza' ? ch === 'P' : isGamersInterior(ch);
      if (!expectedOk) return { ok: false, reason: `prop-outside(${p.kind}@${lx},${ly})` };
      const k = p.y * w + (p.x + dx);
      if (blocked.has(k)) return { ok: false, reason: `prop-overlap(${p.kind})` };
      blocked.add(k);
    }
  }
  const entKey = station.entrance.y * w + station.entrance.x;
  if (blocked.has(entKey)) return { ok: false, reason: 'door-blocked' };

  const passOpen = (x, y) => cells[y * w + x] === StreetGen.FLOOR && !blocked.has(y * w + x);
  const dOpen = gamersBfs(w, h, passOpen, upstairs);
  if (dOpen[exit.y * w + exit.x] < 0) return { ok: false, reason: 'exit-unreachable' };

  let interiorWalkable = 0;
  let interiorReachable = 0;
  let plazaWalkable = 0;
  let plazaReachable = 0;
  for (let ly = 0; ly < station.h; ly++) {
    for (let lx = 0; lx < station.w; lx++) {
      const ch = gamersCell(lx, ly);
      const gx = station.x + lx;
      const gy = station.y + ly;
      if (isGamersInterior(ch) && passOpen(gx, gy)) {
        interiorWalkable++;
        if (dOpen[gy * w + gx] >= 0) interiorReachable++;
      } else if (ch === 'P' && passOpen(gx, gy)) {
        plazaWalkable++;
        if (dOpen[gy * w + gx] >= 0) plazaReachable++;
      }
    }
  }
  if (interiorWalkable !== interiorReachable) {
    return { ok: false, reason: `interior-isolated(${interiorReachable}/${interiorWalkable})` };
  }
  if (plazaWalkable !== plazaReachable) {
    return { ok: false, reason: `plaza-isolated(${plazaReachable}/${plazaWalkable})` };
  }

  // Verify key interior anchors (Platform #1 & Mio's Station Office) are reachable when open
  const platformKey = (station.y + 3) * w + (station.x + 6);
  const officeKey = (station.y + 2) * w + (station.x + 13);
  if (dOpen[platformKey] < 0 || dOpen[officeKey] < 0) {
    return { ok: false, reason: 'interior-anchor-unreachable' };
  }

  // Verify CLOSED door seals ALL interior tiles completely while keeping street + brick plaza 100% open!
  const passClosed = (x, y) => (y * w + x) !== entKey && passOpen(x, y);
  const dClosed = gamersBfs(w, h, passClosed, upstairs);
  if (dClosed[exit.y * w + exit.x] < 0) return { ok: false, reason: 'exit-blocked-when-closed' };
  if (dClosed[platformKey] >= 0 || dClosed[officeKey] >= 0) {
    return { ok: false, reason: 'interior-not-sealed-when-closed' };
  }
  const plazaShelterKey = (station.y + 9) * w + (station.x + 3);
  const plazaChestKey = (station.y + 9) * w + (station.x + 14);
  if (dClosed[plazaShelterKey] < 0 || dClosed[plazaChestKey] < 0) {
    return { ok: false, reason: 'plaza-unreachable-when-closed' };
  }

  return {
    ok: true,
    interiorWalkable,
    plazaWalkable,
    stepsToPlatform: dOpen[platformKey],
  };
}

// Embed Gamers Abandoned Station organically into a real 80x70 Residual City street floor (1-3F)!
function buildCityWithGamersStation(seed, floor = 2) {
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
    const map = StreetGen.generate(`${seed}:gamers-f${level}:${attempt}`, 80, 70, 'floor', profile);
    map.level = level;
    for (const { x, y } of map.props) map.cells[y * map.w + x] = StreetGen.FLOOR;
    map.props = [];

    const { w, h, cells, upstairs, exit, start } = map;
    const rng = StreetGen.random(`${map.seed}:gamers-slot`);
    const anchors = [start, upstairs, exit];

    const candidates = [];
    for (let sy = 4; sy < h - GAMERS_H - 5; sy++) {
      for (let sx = 4; sx < w - GAMERS_W - 4; sx++) {
        const nearAnchor = anchors.some(
          a => a.x >= sx - 2 && a.x <= sx + GAMERS_W + 1 && a.y >= sy - 2 && a.y <= sy + GAMERS_H + 2
        );
        if (nearAnchor) continue;
        let frontOpen = 0;
        for (let oy = 0; oy < 2; oy++) {
          for (let ox = 3; ox <= 13; ox++) {
            if (cells[(sy + GAMERS_H + oy) * w + (sx + ox)] === StreetGen.FLOOR) frontOpen++;
          }
        }
        if (frontOpen < 10) continue;
        let openScore = 0;
        for (let oy = 0; oy < GAMERS_H; oy++) {
          for (let ox = 0; ox < GAMERS_W; ox++) {
            if (cells[(sy + oy) * w + (sx + ox)] === StreetGen.FLOOR) openScore++;
          }
        }
        if (openScore < 52) continue;
        const centerDist = Math.hypot(sx + GAMERS_W / 2 - w / 2, sy + GAMERS_H / 2 - h / 2);
        candidates.push({ sx, sy, score: openScore - centerDist * 1.4 + rng() * 18 });
      }
    }
    candidates.sort((a, b) => b.score - a.score);

    for (const c of candidates.slice(0, 14)) {
      const saved = cells.slice();
      const station = createGamersSpec(c.sx, c.sy);

      for (let y = station.y - 1; y <= station.y + station.h + 1; y++) {
        for (let x = station.x - 1; x <= station.x + station.w; x++) {
          if (x > 1 && y > 1 && x < w - 2 && y < h - 2) cells[y * w + x] = StreetGen.FLOOR;
        }
      }
      for (let ly = 0; ly < station.h; ly++) {
        for (let lx = 0; lx < station.w; lx++) {
          cells[(station.y + ly) * w + (station.x + lx)] =
            gamersCell(lx, ly) === 'W' ? StreetGen.WALL : StreetGen.FLOOR;
        }
      }

      const inStationBox = (x, y, pad = 0) =>
        x >= station.x - pad && x < station.x + station.w + pad && y >= station.y - pad && y < station.y + station.h + pad;

      const streetExtras = populateOrganicStreet(map, level);
      streetExtras.doors = streetExtras.doors.filter(d => !inStationBox(d.x, d.y, 2));
      streetExtras.looseProps = streetExtras.looseProps.filter(p => {
        for (let ox = 0; ox < p.span; ox++) {
          if (
            inStationBox(p.x + ox, p.y, 1) ||
            (p.y >= station.y + station.h && p.y <= station.y + station.h + 2 && p.x + ox >= station.x && p.x + ox <= station.x + station.w)
          ) {
            cells[p.y * w + (p.x + ox)] = StreetGen.FLOOR;
            return false;
          }
        }
        return true;
      });

      for (let ly = 0; ly < station.h; ly++) {
        for (let lx = 0; lx < station.w; lx++) {
          if (gamersCell(lx, ly) !== 'W') cells[(station.y + ly) * w + (station.x + lx)] = StreetGen.FLOOR;
        }
      }
      for (let i = 0; i < cells.length; i++) {
        if (cells[i] === StreetGen.BARRIER) cells[i] = StreetGen.FLOOR;
      }

      const check = validateGamersMap(map, station, streetExtras.looseProps);
      if (check.ok) {
        return { map, station, check, level, street: streetExtras };
      }
      cells.set(saved);
    }
  }
  throw Error(`Could not embed Gamers Station for seed ${seed}`);
}
