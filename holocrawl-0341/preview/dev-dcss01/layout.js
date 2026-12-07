// hololive DEV_IS Choberiba (DEV_IS 쵸베리바 · 超VeryBad) — Grand Asymmetric 21x15 Livehouse Street Block
// Faithfully modeled after real hololive DREAMS (Harmony Garden) 「超VeryBad」 official screenshots:
// - Dead-Straight Orthographic Frontal Hero Centerpiece: "超VeryBad" Twin Livehouse & Piano-Key Studio (123x108 pure 1x, lx=9..11, ly=5)
// - Right-Sized Real Exterior Sidewalk Props directly fronting the livehouse (ly=6):
//   FLOW GLOW Shades Mascot(7,6), Compact Steam Vent "もくもくマニア"(9,6), Knee-High LIVE A-Frame(11,6),
//   Yellow PLAY(▶) Pedestrian Traffic Signal(12,6), Waist-High Graffiti Utility Box & Chick(13,6), plus Backstreet Cable Poles(6,3 & 14,3)
// - West ReGLOSS Studio Wing: Right-sized Ao Manga Easel(2..3,4), Raden Art Gallery(2..3,7), Kanade Synth Stage(2..3,10)
// - East CEO & FLOW GLOW Club Wing: Right-sized Ririka CEO Desk(17..18,5), Hajime Boombox Rig(17..18,8), FLOW GLOW DJ Booth(17..18,11)
// - South Entry Crossing: Clean Low-Slung Backstreet Steel Neon Gate Arch (67x38, NO duplicate signage!) w/ graffiti roll-up shutter

const DEV_SHAPE = [
  '.....WWWWWWWWWWW.....', // 0  North Backstreet Livehouse Bastion (lx=5..15)
  '.WWWWWGGGGGGGGGWW....', // 1  North-Shifted West Studio Wing Roof + Rear Service Alley
  'WWGGGGGGGGGGGGGGWWWW.', // 2  Rear Alley Loop behind Livehouse + East Club Roof
  'WGGGGGGGGGGGGGGGGGGWW', // 3  Backstreet Cable Poles(6, 14) framing North Alley
  'WGGGGGGGGGGGGGGGGGGGW', // 4  Ao Manga Easel(2..3) | Livehouse Rear Footprint(9..11)
  'WGGGGGGGGGGGGGGGGGGGW', // 5  HERO STRAIGHT FRONTAL "超VeryBad" LIVEHOUSE(9..11, 123x108!) | Ririka CEO(17..18)
  'WGGGGGGGGGGGGGGGGGGGW', // 6  Shades Mascot(7) | Steam Vent(9) | LIVE A-Frame(11) | PLAY Signal(12) | Graffiti Box(13)
  'WGGGGGGGGGGGGGGGGGGGW', // 7  Raden Art Gallery(2..3) | Bold Yellow Zebra Crosswalk & Twilight Asphalt Street
  'WGGGGGGGGGGGGGGGGGGGW', // 8  Wide Open Backstreet Crossing | Hajime Boombox Rig(17..18)
  'WGGGGGGGGGGGGGGGGGGGW', // 9  Open Magenta-Lit Sidewalk Promenade
  'WGGGGGGGGGGGGGGGGGGGW', // 10 Kanade Synth Stage(2..3) | Compact Urban Street Benches(6..7, 13..14)
  'WWGGGGGGGGGGGGGGGGGGW', // 11 West Wing steps in | FLOW GLOW Graffiti DJ Booth(17..18)
  '.WWWWWGGGGGGGGGGGGGGW', // 12 West Wing closes | South Entry Court: PLAY Signal(8), LIVE A-Frame(12)
  '.....WWGGGGGGGWWWWWWW', // 13 South Gatehouse Vestibule(7..13) | East DJ Wing closes
  '......WWWWDWWWW......', // 14 Clean Low-Slung Backstreet Steel Neon Gate Arch (lx=10, D=10)
];

const DEV_W = DEV_SHAPE[0].length; // 21
const DEV_H = DEV_SHAPE.length;    // 15

function devCell(lx, ly) {
  if (lx < 0 || ly < 0 || lx >= DEV_W || ly >= DEV_H) return '.';
  return DEV_SHAPE[ly][lx];
}

function createDevSpec(dx, dy) {
  return {
    x: dx,
    y: dy,
    w: DEV_W,
    h: DEV_H,
    shape: DEV_SHAPE,
    entrance: { x: dx + 10, y: dy + 14 },
    props: [
      // North Backstreet Twilight Utility Poles framing the Livehouse (ly=3)
      { kind: 'urban-cable-pole', x: dx + 6, y: dy + 3, span: 1 },
      { kind: 'urban-cable-pole', x: dx + 14, y: dy + 3, span: 1 },

      // West Studio Upper Row: Hiodoshi Ao Manga Easel & Drafting Desk (ly=4)
      { kind: 'ao-manga-easel', x: dx + 2, y: dy + 4, span: 2 },

      // Centerpiece Hero Landmark: Dead-Straight Frontal "超VeryBad" Twin Livehouse (lx=9..11, ly=5, blocks ly=4..5)
      { kind: 'choberiba-livehouse', x: dx + 9, y: dy + 5, span: 3, blockRows: 2 },

      // East Club Upper Row: Ichijou Ririka Neon CEO Desk (ly=5)
      { kind: 'ririka-ceo-desk', x: dx + 17, y: dy + 5, span: 2 },

      // Right-Sized Real Exterior Sidewalk Scene Directly Fronting "超VeryBad" (ly=6)
      { kind: 'flowglow-shades-mascot', x: dx + 7, y: dy + 6, span: 1 },
      { kind: 'street-steam-vent', x: dx + 9, y: dy + 6, span: 1 },
      { kind: 'livehouse-a-frame', x: dx + 11, y: dy + 6, span: 1 },
      { kind: 'street-traffic-signal', x: dx + 12, y: dy + 6, span: 1 },
      { kind: 'graffiti-utility-box', x: dx + 13, y: dy + 6, span: 1 },

      // West Studio Mid Row: Juufuutei Raden Traditional Art & Rakugo Vitrine (ly=7)
      { kind: 'raden-art-gallery', x: dx + 2, y: dy + 7, span: 2 },

      // East Club Mid Row: Todoroki Hajime (Banchou) Street-Dance Boombox Rig (ly=8)
      { kind: 'hajime-boombox-rig', x: dx + 17, y: dy + 8, span: 2 },

      // West Studio Lower Row: Otonose Kanade Synth Stage + Twin Compact Backstreet Benches (ly=10)
      { kind: 'kanade-synth-stage', x: dx + 2, y: dy + 10, span: 2 },
      { kind: 'dev-street-bench', x: dx + 6, y: dy + 10, span: 2 },
      { kind: 'dev-street-bench', x: dx + 13, y: dy + 10, span: 2 },

      // East Club Lower Alcove: FLOW GLOW Graffiti DJ Turntable Booth (ly=11)
      { kind: 'flowglow-dj-booth', x: dx + 17, y: dy + 11, span: 2 },

      // South Entry Gatehouse Court Flanking Street Props (ly=12)
      { kind: 'street-traffic-signal', x: dx + 8, y: dy + 12, span: 1 },
      { kind: 'livehouse-a-frame', x: dx + 12, y: dy + 12, span: 1 },
    ],
  };
}

function devBfs(w, h, passableFn, start) {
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

function validateDevMap(map, dev, looseProps) {
  const { w, h, cells, upstairs, exit } = map;
  const blocked = new Set();
  for (const p of looseProps) {
    if (!p.walkable) {
      for (let ox = 0; ox < (p.span || 1); ox++) blocked.add(p.y * w + (p.x + ox));
    }
  }
  for (const p of dev.props) {
    const rows = p.blockRows || 1;
    for (let dy = 0; dy < rows; dy++) {
      for (let ox = 0; ox < (p.span || 1); ox++) {
        blocked.add((p.y - dy) * w + (p.x + ox));
      }
    }
  }

  const entKey = dev.entrance.y * w + dev.entrance.x;
  const passOpen = (x, y) => {
    const idx = y * w + x;
    return cells[idx] === StreetGen.FLOOR && !blocked.has(idx);
  };

  const dOpen = devBfs(w, h, passOpen, upstairs);
  if (dOpen[exit.y * w + exit.x] < 0) return { ok: false, reason: 'exit-unreachable' };
  const frontKey = (dev.entrance.y + 1) * w + dev.entrance.x;
  if (dOpen[frontKey] < 0 || dOpen[entKey] < 0) return { ok: false, reason: 'entrance-unreachable' };

  let interiorWalkable = 0;
  for (let ly = 0; ly < dev.h; ly++) {
    for (let lx = 0; lx < dev.w; lx++) {
      if (dev.shape[ly][lx] !== 'G') continue;
      const gx = dev.x + lx;
      const gy = dev.y + ly;
      const idx = gy * w + gx;
      if (blocked.has(idx)) continue;
      interiorWalkable++;
      if (dOpen[idx] < 0) return { ok: false, reason: 'interior-isolated@' + lx + ',' + ly };
    }
  }

  const livehouseFrontKey = (dev.y + 7) * w + (dev.x + 10);
  const rearAlleyKey = (dev.y + 2) * w + (dev.x + 10);
  const westStudioKey = (dev.y + 6) * w + (dev.x + 3);
  const eastClubKey = (dev.y + 7) * w + (dev.x + 17);
  if (dOpen[livehouseFrontKey] < 0 || dOpen[rearAlleyKey] < 0 || dOpen[westStudioKey] < 0 || dOpen[eastClubKey] < 0) {
    return { ok: false, reason: 'dev-anchor-unreachable' };
  }

  const passClosed = (x, y) => (y * w + x) !== entKey && passOpen(x, y);
  const dClosed = devBfs(w, h, passClosed, upstairs);
  if (dClosed[exit.y * w + exit.x] < 0) return { ok: false, reason: 'exit-blocked-when-closed' };
  if (dClosed[livehouseFrontKey] >= 0 || dClosed[westStudioKey] >= 0 || dClosed[eastClubKey] >= 0) {
    return { ok: false, reason: 'interior-not-sealed-when-closed' };
  }

  return {
    ok: true,
    interiorWalkable,
    stepsToLivehouse: dOpen[livehouseFrontKey],
  };
}

// Embed Grand 21x15 DEV_IS Choberiba organically into a real 80x70 Residual City street floor (1-3F)!
function buildCityWithDevChoberiba(seed, floor = 2) {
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
    const map = StreetGen.generate(`${seed}:dev-f${level}:${attempt}`, 80, 70, 'floor', profile);
    map.level = level;
    for (const { x, y } of map.props) map.cells[y * map.w + x] = StreetGen.FLOOR;
    map.props = [];

    const { w, h, cells, upstairs, exit, start } = map;
    const rng = StreetGen.random(`${map.seed}:dev-slot`);
    const anchors = [start, upstairs, exit];

    const candidates = [];
    for (let dy = 4; dy < h - DEV_H - 5; dy++) {
      for (let dx = 4; dx < w - DEV_W - 4; dx++) {
        const nearAnchor = anchors.some(
          a => a.x >= dx - 2 && a.x <= dx + DEV_W + 1 && a.y >= dy - 2 && a.y <= dy + DEV_H + 2
        );
        if (nearAnchor) continue;
        let frontOpen = 0;
        for (let oy = 0; oy < 2; oy++) {
          for (let ox = 6; ox <= 14; ox++) {
            if (cells[(dy + DEV_H + oy) * w + (dx + ox)] === StreetGen.FLOOR) frontOpen++;
          }
        }
        if (frontOpen < 7) continue;
        let openScore = 0;
        for (let oy = 0; oy < DEV_H; oy++) {
          for (let ox = 0; ox < DEV_W; ox++) {
            if (cells[(dy + oy) * w + (dx + ox)] === StreetGen.FLOOR) openScore++;
          }
        }
        if (openScore < 54) continue;
        const centerDist = Math.hypot(dx + DEV_W / 2 - w / 2, dy + DEV_H / 2 - h / 2);
        candidates.push({ dx, dy, score: openScore - centerDist * 1.4 + rng() * 18 });
      }
    }
    candidates.sort((a, b) => b.score - a.score);

    for (const c of candidates.slice(0, 16)) {
      const saved = cells.slice();
      const dev = createDevSpec(c.dx, c.dy);

      for (let y = dev.y - 1; y <= dev.y + dev.h + 1; y++) {
        for (let x = dev.x - 1; x <= dev.x + dev.w; x++) {
          if (x > 1 && y > 1 && x < w - 2 && y < h - 2) cells[y * w + x] = StreetGen.FLOOR;
        }
      }
      for (let ly = 0; ly < dev.h; ly++) {
        for (let lx = 0; lx < dev.w; lx++) {
          cells[(dev.y + ly) * w + (dev.x + lx)] =
            devCell(lx, ly) === 'W' ? StreetGen.WALL : StreetGen.FLOOR;
        }
      }

      const inBox = (x, y, pad = 0) =>
        x >= dev.x - pad && x < dev.x + dev.w + pad && y >= dev.y - pad && y < dev.y + dev.h + pad;

      const streetExtras = populateOrganicStreet(map, level);
      streetExtras.doors = streetExtras.doors.filter(d => !inBox(d.x, d.y, 2));
      streetExtras.looseProps = streetExtras.looseProps.filter(p => {
        for (let ox = 0; ox < p.span; ox++) {
          if (
            inBox(p.x + ox, p.y, 1) ||
            (p.y >= dev.y + dev.h && p.y <= dev.y + dev.h + 2 && p.x + ox >= dev.x && p.x + ox <= dev.x + dev.w)
          ) {
            cells[p.y * w + (p.x + ox)] = StreetGen.FLOOR;
            return false;
          }
        }
        return true;
      });

      for (let ly = 0; ly < dev.h; ly++) {
        for (let lx = 0; lx < dev.w; lx++) {
          if (devCell(lx, ly) !== 'W') cells[(dev.y + ly) * w + (dev.x + lx)] = StreetGen.FLOOR;
        }
      }
      for (let i = 0; i < cells.length; i++) {
        if (cells[i] === StreetGen.BARRIER) cells[i] = StreetGen.FLOOR;
      }

      const check = validateDevMap(map, dev, streetExtras.looseProps);
      if (check.ok) {
        return { map, dev, check, level, street: streetExtras };
      }
      cells.set(saved);
    }
  }
  throw Error(`Could not embed DEV_IS Choberiba for seed ${seed}`);
}

window.DEV_SHAPE = DEV_SHAPE;
window.DEV_W = DEV_W;
window.DEV_H = DEV_H;
window.devCell = devCell;
window.createDevSpec = createDevSpec;
window.validateDevMap = validateDevMap;
window.buildCityWithDevChoberiba = buildCityWithDevChoberiba;
