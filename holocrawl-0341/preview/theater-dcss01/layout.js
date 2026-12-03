// Gen 2 HOLO Cinemas (2기생 극장 · HOLOシネマズ) — Non-Rectangular Curved Auditorium & Arch Marquee Layout (17x13)
// Faithfully modeled after Hololive DREAMS (Harmony Garden) HOLO Cinemas exterior & interior:
// - Projecting 11-tile North Screen & Stage Apse (lx=3..13) with glowing 7-tile Cinema Screen & red-black striped curtains
// - Wide 17-tile Tiered Auditorium with rich red velvet carpet, gold floor trim lines, glowing gold LED aisle step strips,
//   and 3 authentic color-coded cinema seat tiers: Magenta (front), Mustard-Yellow (middle), Teal-Emerald + Popcorn (back)
// - Gen 2 Interior Showcase: Choco Bat-Wing Heart Vanity, Ayame Oni-Mask & Crossed Katanas + Floating Poyoyo,
//   Subarudo Duck in "S" Cap & 3D Glasses on Yellow-Green Gramophone Pedestal, Bamboo & Teal-Bronze Chest #15,
//   Teal-Gold Balcony Railing w/ Mini Subarudo Duck, and Glowing Blue-White Film Projector Booth
// - Projecting 9-tile South Ribbed Arch Entrance crowned by the iconic Giant Macho Subarudo Duck statue in Choco's
//   purple witch hat + Chocola, holding the "ちょこ刑事" & "余はつらいよ" movie banners above dark red double doors!

const THEATER_SHAPE = [
  '...WWWWWWWWWWW...', // 0  Projecting North Screen Apse Crown (lx=3..13)
  '.WWWIIIIIIIIIWWW.', // 1  Grand Cinema Screen(5..11) + Red-Black Striped Curtains(4 & 12)
  'WWIIIIIIIIIIIIIWW', // 2  Raised Warm-Wood Proscenium Stage Apron (100% open walkable lx=2..14!)
  'WIIIIIIIIIIIIIIIW', // 3  Stage Wing Showcases: Choco Vanity(1..2), Ayame+Poyoyo(4) | Subaru Gramophone(12..13), Bamboo+Chest(15)
  'WIIIIIIIIIIIIIIIW', // 4  Front Gold-Trimmed Red Carpet Promenade (100% open!)
  'WIIIIIIIIIIIIIIIW', // 5  Tier 1 Front Seats (Magenta): Left(3..5), Right(11..13) | Center LED Aisle(6..10)
  'WIIIIIIIIIIIIIIIW', // 6  Open Row Walkway
  'WIIIIIIIIIIIIIIIW', // 7  Tier 2 Mid Seats (Mustard-Yellow): Left(3..5), Right(11..13)
  'WIIIIIIIIIIIIIIIW', // 8  Open Row Walkway
  'WIIIIIIIIIIIIIIIW', // 9  Tier 3 Back Seats (Teal-Emerald + Popcorn!): Left(3..5), Right(11..13)
  'WWIIIIIIIIIIIIIWW', // 10 Back Concourse: Teal-Gold Duck Railing(3..4) | Blue-White Projector Booth(12..13)
  '.WWWWWIIIIIWWWWW.', // 11 Stepped Facade Walls(1..5, 11..15) + 5-tile Red Carpet Entry Vestibule(6..10)
  '....WWWWDWWWW....', // 12 Projecting 9-tile Ribbed Arch Entrance: Red Double Doors(8) + Macho Subarudo Duck & Movie Banners!
];

const THEATER_W = THEATER_SHAPE[0].length; // 17
const THEATER_H = THEATER_SHAPE.length;    // 13

function theaterCell(lx, ly) {
  if (lx < 0 || ly < 0 || lx >= THEATER_W || ly >= THEATER_H) return '.';
  return THEATER_SHAPE[ly][lx];
}

function createTheaterSpec(tx, ty) {
  return {
    x: tx,
    y: ty,
    w: THEATER_W,
    h: THEATER_H,
    shape: THEATER_SHAPE,
    entrance: { x: tx + 8, y: ty + 12 },
    props: [
      // North Screen Apse (ly=1): Striped Proscenium Curtains + 7-tile Glowing Cinema Screen
      { kind: 'curtain-left', x: tx + 4, y: ty + 1, span: 1 },
      { kind: 'cinema-screen', x: tx + 5, y: ty + 1, span: 7 },
      { kind: 'curtain-right', x: tx + 12, y: ty + 1, span: 1 },

      // Front Auditorium Gen 2 Stage Wing Showcases (ly=3)
      { kind: 'choco-vanity', x: tx + 1, y: ty + 3, span: 2 },
      { kind: 'ayame-oni-stand', x: tx + 4, y: ty + 3, span: 1 },
      { kind: 'subaru-gramophone', x: tx + 12, y: ty + 3, span: 2 },
      { kind: 'bamboo-chest', x: tx + 15, y: ty + 3, span: 1 },

      // Three Authentic Hololive DREAMS Color-Coded Tiered Cinema Seat Banks (ly=5, 7, 9)
      { kind: 'seats-magenta', x: tx + 3, y: ty + 5, span: 3 },
      { kind: 'seats-magenta', x: tx + 11, y: ty + 5, span: 3 },
      { kind: 'seats-yellow', x: tx + 3, y: ty + 7, span: 3 },
      { kind: 'seats-yellow', x: tx + 11, y: ty + 7, span: 3 },
      { kind: 'seats-teal', x: tx + 3, y: ty + 9, span: 3 },
      { kind: 'seats-teal-popcorn', x: tx + 11, y: ty + 9, span: 3 },

      // Back Auditorium Concourse (ly=10): Teal-Gold Railing w/ Subarudo Duck & Film Projector Console
      { kind: 'duck-railing', x: tx + 3, y: ty + 10, span: 2 },
      { kind: 'projector-booth', x: tx + 12, y: ty + 10, span: 2 },
    ],
  };
}

function theaterBfs(w, h, passableFn, start) {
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

function validateTheaterMap(map, theater, looseProps) {
  const { w, h, cells, upstairs, exit } = map;
  const blocked = new Set();
  for (const p of looseProps) {
    for (let dx = 0; dx < p.span; dx++) blocked.add(p.y * w + (p.x + dx));
  }
  for (const p of theater.props) {
    for (let dx = 0; dx < p.span; dx++) {
      const lx = p.x + dx - theater.x;
      const ly = p.y - theater.y;
      if (theaterCell(lx, ly) !== 'I') return { ok: false, reason: `prop-outside(${p.kind}@${lx},${ly})` };
      const k = p.y * w + (p.x + dx);
      if (blocked.has(k)) return { ok: false, reason: `prop-overlap(${p.kind})` };
      blocked.add(k);
    }
  }
  const entKey = theater.entrance.y * w + theater.entrance.x;
  if (blocked.has(entKey)) return { ok: false, reason: 'door-blocked' };

  const passOpen = (x, y) => cells[y * w + x] === StreetGen.FLOOR && !blocked.has(y * w + x);
  const dOpen = theaterBfs(w, h, passOpen, upstairs);
  if (dOpen[exit.y * w + exit.x] < 0) return { ok: false, reason: 'exit-unreachable' };

  let interiorWalkable = 0;
  let interiorReachable = 0;
  for (let ly = 0; ly < theater.h; ly++) {
    for (let lx = 0; lx < theater.w; lx++) {
      if (theaterCell(lx, ly) !== 'I') continue;
      const gx = theater.x + lx;
      const gy = theater.y + ly;
      if (passOpen(gx, gy)) {
        interiorWalkable++;
        if (dOpen[gy * w + gx] >= 0) interiorReachable++;
      }
    }
  }
  if (interiorWalkable !== interiorReachable) {
    return { ok: false, reason: `interior-isolated(${interiorReachable}/${interiorWalkable})` };
  }

  // Verify stage apron center (lx=8, ly=2) is reachable when doors are open
  const stageKey = (theater.y + 2) * w + (theater.x + 8);
  if (dOpen[stageKey] < 0) return { ok: false, reason: 'stage-unreachable' };

  // Verify CLOSED door seals ALL interior tiles completely while exterior street stays connected!
  const passClosed = (x, y) => (y * w + x) !== entKey && passOpen(x, y);
  const dClosed = theaterBfs(w, h, passClosed, upstairs);
  if (dClosed[exit.y * w + exit.x] < 0) return { ok: false, reason: 'exit-blocked-when-closed' };
  if (dClosed[stageKey] >= 0) return { ok: false, reason: 'theater-not-sealed-when-closed' };

  return {
    ok: true,
    interiorWalkable,
    stepsToStage: dOpen[stageKey],
  };
}

// Embed Gen 2 HOLO Cinemas organically into a real 80x70 Residual City street floor (1-3F)!
function buildCityWithGen2Theater(seed, floor = 2) {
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
    const map = StreetGen.generate(`${seed}:theater-f${level}:${attempt}`, 80, 70, 'floor', profile);
    map.level = level;
    for (const { x, y } of map.props) map.cells[y * map.w + x] = StreetGen.FLOOR;
    map.props = [];

    const { w, h, cells, upstairs, exit, start } = map;
    const rng = StreetGen.random(`${map.seed}:theater-slot`);
    const anchors = [start, upstairs, exit];

    const candidates = [];
    for (let ty = 4; ty < h - THEATER_H - 5; ty++) {
      for (let tx = 4; tx < w - THEATER_W - 4; tx++) {
        const nearAnchor = anchors.some(
          a => a.x >= tx - 2 && a.x <= tx + THEATER_W + 1 && a.y >= ty - 2 && a.y <= ty + THEATER_H + 2
        );
        if (nearAnchor) continue;
        let frontOpen = 0;
        for (let oy = 0; oy < 2; oy++) {
          for (let ox = 4; ox <= 12; ox++) {
            if (cells[(ty + THEATER_H + oy) * w + (tx + ox)] === StreetGen.FLOOR) frontOpen++;
          }
        }
        if (frontOpen < 9) continue;
        let openScore = 0;
        for (let oy = 0; oy < THEATER_H; oy++) {
          for (let ox = 0; ox < THEATER_W; ox++) {
            if (cells[(ty + oy) * w + (tx + ox)] === StreetGen.FLOOR) openScore++;
          }
        }
        if (openScore < 52) continue;
        const centerDist = Math.hypot(tx + THEATER_W / 2 - w / 2, ty + THEATER_H / 2 - h / 2);
        candidates.push({ tx, ty, score: openScore - centerDist * 1.4 + rng() * 18 });
      }
    }
    candidates.sort((a, b) => b.score - a.score);

    for (const c of candidates.slice(0, 14)) {
      const saved = cells.slice();
      const theater = createTheaterSpec(c.tx, c.ty);

      for (let y = theater.y - 1; y <= theater.y + theater.h + 1; y++) {
        for (let x = theater.x - 1; x <= theater.x + theater.w; x++) {
          if (x > 1 && y > 1 && x < w - 2 && y < h - 2) cells[y * w + x] = StreetGen.FLOOR;
        }
      }
      for (let ly = 0; ly < theater.h; ly++) {
        for (let lx = 0; lx < theater.w; lx++) {
          cells[(theater.y + ly) * w + (theater.x + lx)] =
            theaterCell(lx, ly) === 'W' ? StreetGen.WALL : StreetGen.FLOOR;
        }
      }

      const inBox = (x, y, pad = 0) =>
        x >= theater.x - pad && x < theater.x + theater.w + pad && y >= theater.y - pad && y < theater.y + theater.h + pad;

      const streetExtras = populateOrganicStreet(map, level);
      streetExtras.doors = streetExtras.doors.filter(d => !inBox(d.x, d.y, 2));
      streetExtras.looseProps = streetExtras.looseProps.filter(p => {
        for (let ox = 0; ox < p.span; ox++) {
          if (
            inBox(p.x + ox, p.y, 1) ||
            (p.y >= theater.y + theater.h && p.y <= theater.y + theater.h + 2 && p.x + ox >= theater.x + 2 && p.x + ox <= theater.x + theater.w - 3)
          ) {
            cells[p.y * w + (p.x + ox)] = StreetGen.FLOOR;
            return false;
          }
        }
        return true;
      });

      for (let ly = 0; ly < theater.h; ly++) {
        for (let lx = 0; lx < theater.w; lx++) {
          if (theaterCell(lx, ly) !== 'W') cells[(theater.y + ly) * w + (theater.x + lx)] = StreetGen.FLOOR;
        }
      }
      for (let i = 0; i < cells.length; i++) {
        if (cells[i] === StreetGen.BARRIER) cells[i] = StreetGen.FLOOR;
      }

      const check = validateTheaterMap(map, theater, streetExtras.looseProps);
      if (check.ok) {
        return { map, theater, check, level, street: streetExtras };
      }
      cells.set(saved);
    }
  }
  throw Error(`Could not embed Gen 2 HOLO Cinemas for seed ${seed}`);
}
