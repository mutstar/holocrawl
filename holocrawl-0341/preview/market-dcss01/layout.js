// Gen 5 NePoLaBo Mart (5기생 네포라보 마트 · HOLOLIVE GEN 5) — Grand Asymmetric 20x15 Carnival Bazaar & Plaza
// Faithfully modeled after real hololive DREAMS (Harmony Garden) 「ねぽらぼマート」 official screenshots:
// - Grand asymmetric 20x15 silhouette: West-Center Giant SSRB Dome Mascot Garden + Protruding East Retail Goods Arcade Wing
//   + Protruding South Carnival Bazaar Entrance Forecourt
// - Centerpiece Landmark: Giant Sleeping SSRB Dome Shop (116x105 pure 1x, centered at lx=6..8, ly=5) on a red-and-gold/blue
//   striped circular carnival stage deck, flanked by Zahouin & Cat-Paw Monument (4,4), White Nekko (4,6), Wooden Sword Barrel (5,6),
//   Orange Nekko (10,6), and brown paw-print stepping stones!
// - East Retail Goods Arcade (checkered warm cream-terracotta market paving): Lamy Yukiyozuki Snow-Sake Chiller (13..14,3),
//   Nene Beetle T-Shirt & Butter Sand/Peach Jelly Shelf (16..17,3), Glowing Rainbow Penlight & 5th Gen Headband Rack (13..14,6),
//   Botan White-Lion Cup-Ramen Stand (16..17,6), Mart Checkout & Holo-Medal Exchange Counter (14..15,9) & Souvenir Barrel (12,9)
// - West Carnival Courtyard: Polka Circus Popcorn Cart (2..3,8), Compact Park Benches (2..3,10 & 12..13,11), Park Shade Trees & Crown Banner Lamps
// - Hero South Entrance: 3-tile Crimson-and-Cream Carnival Bazaar Entrance Arch (lx=6..8, ly=14, D=7) w/ pixel-exact shutter gate

const MARKET_SHAPE = [
  '..WWWWWWWWWWWWW.....', // 0  North SSRB Dome Garden Wall (lx=2..14)
  '.WWGGGGGGGGGGGWWWWW.', // 1  North Rear Promenade behind SSRB Dome + Stepped East Arcade Roof
  'WWGGGGGGGGGGGGGGGGWW', // 2  NW Park Shade Tree(2) | Open Rear Loop | NE Crown Banner Lamp(11)
  'WGGGGGGGGGGGGGGGGGGW', // 3  East Retail Wing Top Row: Lamy Snow-Sake Chiller(13..14) & Nene Beetle Shelf(16..17)
  'WGGGGGGGGGGGGGGGGGGW', // 4  Zahouin & Cat-Paw Monument(4) left-rear of SSRB Dome | Open East Aisle
  'WGGGGGGGGGGGGGGGGGGW', // 5  GIANT SLEEPING SSRB DOME SHOP(6..8, 116x105!) on Circular Carnival Stage
  'WGGGGGGGGGGGGGGGGGGW', // 6  White Nekko(4), Sword Barrel(5), Orange Nekko(10) | East Penlight Rack(13..14) & Botan Ramen(16..17)
  'WGGGGGGGGGGGGGGGGGGW', // 7  Wide Open Central Bazaar Boulevard (lx=1..18 ALL OPEN!)
  'WGGGGGGGGGGGGGGGGGGW', // 8  West Polka Circus Popcorn Cart(2..3) | Wide Central Plaza
  'WGGGGGGGGGGGGGGGGGGW', // 9  East Checkout Wing: Sword Barrel(12), Checkout Counter(14..15), SE Park Shade Tree(17)
  'WWGGGGGGGGGGGGGGGGWW', // 10 West Compact Park Bench(2..3) | Open South Promenade
  '.WWGGGGGGGGGGGGGGWW.', // 11 Crown Banner Lamps(5, 9) flanking main walkway | East Compact Park Bench(12..13)
  '..WWGGGGGGGGWWWWWW..', // 12 Protruding South Bazaar Entrance Forecourt (lx=4..11)
  '...WWGGGGGGWW.......', // 13 South Entry Vestibule directly behind Carnival Arch (lx=5..10)
  '....WWWDWWWW........', // 14 HERO 3-TILE "NePoLaBo Mart" Carnival Entrance Arch (lx=6..8, D=7)
];

const MARKET_W = MARKET_SHAPE[0].length; // 20
const MARKET_H = MARKET_SHAPE.length;    // 15

function marketCell(lx, ly) {
  if (lx < 0 || ly < 0 || lx >= MARKET_W || ly >= MARKET_H) return '.';
  return MARKET_SHAPE[ly][lx];
}

function createMarketSpec(mx, my) {
  return {
    x: mx,
    y: my,
    w: MARKET_W,
    h: MARKET_H,
    shape: MARKET_SHAPE,
    entrance: { x: mx + 7, y: my + 14 },
    props: [
      // NW Park Tree & North Crown Banner Lamp (ly=2)
      { kind: 'mart-park-tree', x: mx + 2, y: my + 2, span: 1 },
      { kind: 'crown-banner-lamp', x: mx + 11, y: my + 2, span: 1 },

      // East Retail Goods Arcade — Upper Row: Lamy Snow-Sake Chiller & Nene Beetle/Snack Shelf (ly=3)
      { kind: 'lamy-sake-chiller', x: mx + 13, y: my + 3, span: 2 },
      { kind: 'nene-beetle-shelf', x: mx + 16, y: my + 3, span: 2 },

      // Left-Rear of SSRB Dome: Zahouin & Giant Cat-Paw Monument (ly=4)
      { kind: 'zahouin-paw-statue', x: mx + 4, y: my + 4, span: 1 },

      // Centerpiece Hero Landmark: Giant Sleeping SSRB Dome Shop (lx=6..8, ly=5)
      { kind: 'ssrb-dome-shop', x: mx + 6, y: my + 5, span: 3 },

      // Dome Stage Front Mascots (White Nekko, Wooden Sword Barrel, Orange Nekko) + East Mid Merch Row (ly=6)
      { kind: 'nekko-white', x: mx + 4, y: my + 6, span: 1 },
      { kind: 'wooden-sword-barrel', x: mx + 5, y: my + 6, span: 1 },
      { kind: 'nekko-orange', x: mx + 10, y: my + 6, span: 1 },
      { kind: 'penlight-happi-rack', x: mx + 13, y: my + 6, span: 2 },
      { kind: 'botan-ramen-stand', x: mx + 16, y: my + 6, span: 2 },

      // West Carnival Snack Plaza: Polka Circus Popcorn Cart (ly=8)
      { kind: 'polka-popcorn-cart', x: mx + 2, y: my + 8, span: 2 },

      // East Checkout & Prize Exchange Wing (ly=9)
      { kind: 'wooden-sword-barrel', x: mx + 12, y: my + 9, span: 1 },
      { kind: 'mart-checkout-counter', x: mx + 14, y: my + 9, span: 2 },
      { kind: 'mart-park-tree', x: mx + 17, y: my + 9, span: 1 },

      // West Compact Resting Bench (ly=10)
      { kind: 'mart-park-bench', x: mx + 2, y: my + 10, span: 2 },

      // South Entry Promenade Crown Banner Lamps + East Compact Resting Bench (ly=11)
      { kind: 'crown-banner-lamp', x: mx + 5, y: my + 11, span: 1 },
      { kind: 'crown-banner-lamp', x: mx + 9, y: my + 11, span: 1 },
      { kind: 'mart-park-bench', x: mx + 12, y: my + 11, span: 2 },
    ],
  };
}

function marketBfs(w, h, passableFn, start) {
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

function validateMarketMap(map, market, looseProps) {
  const { w, h, cells, upstairs, exit } = map;
  const blocked = new Set();
  for (const p of looseProps) {
    for (let dx = 0; dx < p.span; dx++) blocked.add(p.y * w + (p.x + dx));
  }
  for (const p of market.props) {
    for (let dx = 0; dx < p.span; dx++) {
      const lx = p.x + dx - market.x;
      const ly = p.y - market.y;
      if (marketCell(lx, ly) !== 'G') return { ok: false, reason: `prop-outside(${p.kind}@${lx},${ly})` };
      const k = p.y * w + (p.x + dx);
      if (blocked.has(k)) return { ok: false, reason: `prop-overlap(${p.kind})` };
      blocked.add(k);
    }
  }
  const entKey = market.entrance.y * w + market.entrance.x;
  if (blocked.has(entKey)) return { ok: false, reason: 'door-blocked' };

  const passOpen = (x, y) => cells[y * w + x] === StreetGen.FLOOR && !blocked.has(y * w + x);
  const dOpen = marketBfs(w, h, passOpen, upstairs);
  if (dOpen[exit.y * w + exit.x] < 0) return { ok: false, reason: 'exit-unreachable' };

  let interiorWalkable = 0;
  let interiorReachable = 0;
  for (let ly = 0; ly < market.h; ly++) {
    for (let lx = 0; lx < market.w; lx++) {
      if (marketCell(lx, ly) !== 'G') continue;
      const gx = market.x + lx;
      const gy = market.y + ly;
      if (passOpen(gx, gy)) {
        interiorWalkable++;
        if (dOpen[gy * w + gx] >= 0) interiorReachable++;
      }
    }
  }
  if (interiorWalkable !== interiorReachable) {
    return { ok: false, reason: `interior-isolated(${interiorReachable}/${interiorWalkable})` };
  }

  // Verify SSRB dome stage front (7,6) & east goods arcade (15,7) are reachable when open
  const domeFrontKey = (market.y + 6) * w + (market.x + 7);
  const arcadeKey = (market.y + 7) * w + (market.x + 15);
  if (dOpen[domeFrontKey] < 0 || dOpen[arcadeKey] < 0) {
    return { ok: false, reason: 'market-anchor-unreachable' };
  }

  // Verify CLOSED bazaar gate seals ALL interior tiles cleanly while keeping street exit open!
  const passClosed = (x, y) => (y * w + x) !== entKey && passOpen(x, y);
  const dClosed = marketBfs(w, h, passClosed, upstairs);
  if (dClosed[exit.y * w + exit.x] < 0) return { ok: false, reason: 'exit-blocked-when-closed' };
  if (dClosed[domeFrontKey] >= 0 || dClosed[arcadeKey] >= 0) {
    return { ok: false, reason: 'interior-not-sealed-when-closed' };
  }

  return {
    ok: true,
    interiorWalkable,
    stepsToDome: dOpen[domeFrontKey],
  };
}

// Embed Grand 20x15 Gen 5 NePoLaBo Mart organically into a real 80x70 Residual City street floor (1-3F)!
function buildCityWithNepolaboMart(seed, floor = 2) {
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
    const map = StreetGen.generate(`${seed}:market-f${level}:${attempt}`, 80, 70, 'floor', profile);
    map.level = level;
    for (const { x, y } of map.props) map.cells[y * map.w + x] = StreetGen.FLOOR;
    map.props = [];

    const { w, h, cells, upstairs, exit, start } = map;
    const rng = StreetGen.random(`${map.seed}:market-slot`);
    const anchors = [start, upstairs, exit];

    const candidates = [];
    for (let my = 4; my < h - MARKET_H - 5; my++) {
      for (let mx = 4; mx < w - MARKET_W - 4; mx++) {
        const nearAnchor = anchors.some(
          a => a.x >= mx - 2 && a.x <= mx + MARKET_W + 1 && a.y >= my - 2 && a.y <= my + MARKET_H + 2
        );
        if (nearAnchor) continue;
        let frontOpen = 0;
        for (let oy = 0; oy < 2; oy++) {
          for (let ox = 4; ox <= 11; ox++) {
            if (cells[(my + MARKET_H + oy) * w + (mx + ox)] === StreetGen.FLOOR) frontOpen++;
          }
        }
        if (frontOpen < 7) continue;
        let openScore = 0;
        for (let oy = 0; oy < MARKET_H; oy++) {
          for (let ox = 0; ox < MARKET_W; ox++) {
            if (cells[(my + oy) * w + (mx + ox)] === StreetGen.FLOOR) openScore++;
          }
        }
        if (openScore < 52) continue;
        const centerDist = Math.hypot(mx + MARKET_W / 2 - w / 2, my + MARKET_H / 2 - h / 2);
        candidates.push({ mx, my, score: openScore - centerDist * 1.4 + rng() * 18 });
      }
    }
    candidates.sort((a, b) => b.score - a.score);

    for (const c of candidates.slice(0, 16)) {
      const saved = cells.slice();
      const market = createMarketSpec(c.mx, c.my);

      for (let y = market.y - 1; y <= market.y + market.h + 1; y++) {
        for (let x = market.x - 1; x <= market.x + market.w; x++) {
          if (x > 1 && y > 1 && x < w - 2 && y < h - 2) cells[y * w + x] = StreetGen.FLOOR;
        }
      }
      for (let ly = 0; ly < market.h; ly++) {
        for (let lx = 0; lx < market.w; lx++) {
          cells[(market.y + ly) * w + (market.x + lx)] =
            marketCell(lx, ly) === 'W' ? StreetGen.WALL : StreetGen.FLOOR;
        }
      }

      const inBox = (x, y, pad = 0) =>
        x >= market.x - pad && x < market.x + market.w + pad && y >= market.y - pad && y < market.y + market.h + pad;

      const streetExtras = populateOrganicStreet(map, level);
      streetExtras.doors = streetExtras.doors.filter(d => !inBox(d.x, d.y, 2));
      streetExtras.looseProps = streetExtras.looseProps.filter(p => {
        for (let ox = 0; ox < p.span; ox++) {
          if (
            inBox(p.x + ox, p.y, 1) ||
            (p.y >= market.y + market.h && p.y <= market.y + market.h + 2 && p.x + ox >= market.x && p.x + ox <= market.x + market.w)
          ) {
            cells[p.y * w + (p.x + ox)] = StreetGen.FLOOR;
            return false;
          }
        }
        return true;
      });

      for (let ly = 0; ly < market.h; ly++) {
        for (let lx = 0; lx < market.w; lx++) {
          if (marketCell(lx, ly) !== 'W') cells[(market.y + ly) * w + (market.x + lx)] = StreetGen.FLOOR;
        }
      }
      for (let i = 0; i < cells.length; i++) {
        if (cells[i] === StreetGen.BARRIER) cells[i] = StreetGen.FLOOR;
      }

      const check = validateMarketMap(map, market, streetExtras.looseProps);
      if (check.ok) {
        return { map, market, check, level, street: streetExtras };
      }
      cells.set(saved);
    }
  }
  throw Error(`Could not embed Gen 5 NePoLaBo Mart for seed ${seed}`);
}
