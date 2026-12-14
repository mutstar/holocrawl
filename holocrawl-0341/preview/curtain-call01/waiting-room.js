// Curtain Call (DCSS Depths equivalent, 5F: Part A 1-2F Backstage, Part B 3-5F Behind the Curtain).
const canvas = document.querySelector('canvas');
const layer = document.createElement('canvas');
const ctx = layer.getContext('2d');
const tile = 32;
let map;

function curtainForgeActive() {
  return (typeof window !== 'undefined' && window.CURTAIN_FORGE_ENABLED !== false)
    && typeof window.getCurtainForge === 'function';
}

function rect(color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function isFloor(x, y) {
  return x >= 0 && y >= 0 && x < map.w && y < map.h && map.cells[y * map.w + x] !== StreetGen.WALL;
}

function floor(x, y) {
  if (curtainForgeActive()) {
    // Rich matte 64x64 woven deep burgundy theater carpet (zero noisy 32x32 grid!)
    const slab = ((x >> 1) + (y >> 1)) % 2 === 0;
    rect(slab ? '#462533' : '#432330', 0, 0, 32, 32);
    if (y % 2 === 0) rect('rgba(32, 16, 24, 0.30)', 0, 0, 32, 1);
    if (x % 2 === 0) rect('rgba(32, 16, 24, 0.30)', 0, 0, 1, 32);
    // Subtle woven damask carpet micro-texture
    const h = Math.imul(x * 73856093 ^ y * 19349663, 0x27d4eb2d) >>> 0;
    for (let i = 0; i < 6; i++) {
      const u = 2 + ((h >> (i * 4)) & 27);
      const v = 2 + ((h >> (i * 4 + 2)) & 27);
      rect(i % 2 === 0 ? 'rgba(92, 50, 66, 0.24)' : 'rgba(34, 16, 26, 0.28)', u, v, 2 + (i % 2), 1);
    }
    // Muted antique-gold carpet runner border parallel to adjacent walls
    if (!isFloor(x - 1, y)) rect('rgba(148, 108, 78, 0.50)', 4, 0, 1, 32);
    if (!isFloor(x + 1, y)) rect('rgba(148, 108, 78, 0.38)', 27, 0, 1, 32);
    if (!isFloor(x, y - 1)) rect('rgba(148, 108, 78, 0.50)', 0, 5, 32, 1);
    if (!isFloor(x, y + 1)) rect('rgba(148, 108, 78, 0.38)', 0, 27, 32, 1);
    // 6px North & West wall ambient-occlusion drop shadows
    if (!isFloor(x, y - 1)) {
      rect('rgba(14, 8, 14, 0.44)', 0, 0, 32, 3);
      rect('rgba(14, 8, 14, 0.18)', 0, 3, 32, 4);
    }
    if (!isFloor(x - 1, y)) {
      rect('rgba(14, 8, 14, 0.28)', 0, 0, 3, 32);
      rect('rgba(14, 8, 14, 0.12)', 3, 0, 3, 32);
    }
    return;
  }
  rect((x + y) % 2 ? '#4c2b38' : '#4e2d39', 0, 0, 32, 32);
  if (!isFloor(x - 1, y)) rect('#91674f', 2, 0, 1, 32);
  if (!isFloor(x, y - 1)) rect('#91674f', 0, 2, 32, 1);
  for (let i = 0; i < 7; i++) {
    const u = (13 * x + 7 * y + 11 * i) % 29, v = (5 * x + 9 * y + 13 * i) % 30;
    rect(i % 3 ? '#583441' : '#472734', u, v, i % 3 + 1, 1);
  }
}

function wornCarpet(x, y) {
  const phase = (x * 7 + y * 13) % 23;
  if (phase > 6) return;
  for (let i = 0; i < 8; i++) {
    const dx = 3 + (phase * 3 + i * 7) % 16, dy = 7 + (y + i * 3) % 14;
    rect(i % 3 === 0 ? '#7e5f56' : '#654645', dx, dy, 4 + (i + phase) % 7, 1);
  }
}

function wall(x, y) {
  rect('#1c1821', 0, 0, 32, 32);
  if (curtainForgeActive()) {
    const fn = isFloor(x, y - 1);
    const fs = isFloor(x, y + 1);
    const fw = isFloor(x - 1, y);
    const fe = isFloor(x + 1, y);
    if (!fs) {
      // 1-tile vertical backstage wall partition: seamless 6.3 wall_vert_0..2!
      const vImg = getCurtainForge(`wall_vert_${((y % 3) + 3) % 3}`);
      if (!fn && fw && fe && vImg) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(vImg, 0, 0);
        return;
      }
      // Beveled dark-plum stone/wood cornice caps along exposed N/W/E edges
      if (fn) {
        rect('#2e2734', 0, 0, 32, 4);
        rect('#776878', 0, 0, 32, 1);
        rect('#4e4354', 0, 1, 32, 2);
        rect('#8a6c52', 0, 3, 32, 1);
      }
      if (fw) {
        rect('#2e2734', 0, 0, 4, 32);
        rect('#776878', 0, 0, 1, 32);
        rect('#4e4354', 1, 0, 2, 32);
        rect('#8a6c52', 3, 0, 1, 32);
      }
      if (fe) {
        rect('#2e2734', 28, 0, 4, 32);
        rect('#8a6c52', 28, 0, 1, 32);
        rect('#4e4354', 29, 0, 2, 32);
        rect('#776878', 31, 0, 1, 32);
      }
      return;
    }
    // Top 4px plum-stone cornice lip + Bottom 28px seamless 6.3 velvet wall (1F intact / 2F torn)!
    rect('#1f1824', 0, 0, 32, 4);
    if (fn) {
      rect('#776878', 0, 0, 32, 1);
      rect('#4e4354', 0, 1, 32, 2);
      rect('#8a6c52', 0, 3, 32, 1);
    }
    const wallPrefix = map.level === 2 ? 'wall_backstage_worn' : 'wall_backstage';
    const wImg = getCurtainForge(`${wallPrefix}_${((x % 3) + 3) % 3}`);
    if (wImg) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(wImg, 0, 4);
      return;
    }
    rect('#221922', 0, 3, 32, 29);
    rect('#9a7b5c', 0, 4, 32, 1);
    rect('#6d5444', 0, 5, 32, 2);
    rect('#2b1e28', 0, 7, 32, 21);
    if (map.level === 2) {
      for (let py = 10; py < 28; py += 5) rect('#362831', 0, py, 32, 1);
      for (let px = 4; px < 32; px += 8) rect('#261b23', px, 7, 1, 21);
    }
    const lengths = [19, 21, 20, 19];
    for (let i = 0; i < 4; i++) {
      const torn = map.level === 2 && ((x + y + i) % 3 !== 0);
      const h = lengths[(x + i) % 4] - (torn ? ((x + 3 * y + i * 5) % 9) + 2 : 0);
      const bx = i * 8;
      rect('#4b2535', bx, 7, 7, h);
      rect('#6b3446', bx + 1, 7, 4, h - 1);
      rect('#844256', bx + 2, 8, 2, Math.max(2, h - 4));
      rect('#391d2b', bx + 5, 7, 2, h + 1);
      if (torn) {
        rect('#8c4f5e', bx + 1, 7 + h, 1, 3);
        rect('#5d2e3d', bx + 4, 7 + h, 1, 5);
      }
    }
    rect('#523e42', 0, 28, 32, 1);
    rect('#3a2b31', 0, 29, 32, 2);
    rect('#1c141c', 0, 31, 32, 1);
    return;
  }
  rect('#211f25', 0, 0, 32, 32);
  if (isFloor(x - 1, y)) { rect('#686069', 0, 0, 2, 32); rect('#423c45', 2, 0, 3, 32); }
  if (isFloor(x + 1, y)) { rect('#5b525b', 29, 0, 2, 32); rect('#302b34', 31, 0, 1, 32); }
  if (isFloor(x, y - 1)) { rect('#736772', 0, 0, 32, 2); rect('#403944', 0, 2, 32, 2); }
  if (!isFloor(x, y + 1)) return;
  rect('#695956', 0, 5, 32, 2); rect('#30252e', 0, 7, 32, 23);
  const lengths = [19, 21, 20, 19];
  for (let i = 0; i < 4; i++) {
    const torn = map.level === 2 && (x + y + i) % 3 !== 0;
    const h = lengths[(x + i) % 4] - (torn ? (x + 3 * y + i * 5) % 9 + 2 : 0);
    rect('#572e3c', i * 8, 7, 7, h);
    rect('#703b49', i * 8 + 1, 7, 3, h - 1);
    rect('#804453', i * 8 + 2, 8, 1, h - 4);
    rect('#442935', i * 8 + 5, 7, 2, h + 1);
    if (torn) { rect('#8c5560', i * 8 + 1, 7 + h, 1, 3); rect('#633842', i * 8 + 4, 7 + h, 1, 5); }
  }
  rect('#55494a', 0, 29, 32, 2); rect('#30292f', 0, 31, 32, 1);
}

function bench(x, y, count) {
  rect('#302e35', x + 3, y + 19, count * 17 + 1, 5);
  rect('#7e746c', x + 2, y + 15, count * 17 - 1, 3);
  for (const dx of [3, count * 17 - 4]) {
    rect('#333138', x + dx, y + 16, 3, 6); rect('#877b70', x + dx, y + 18, 1, 3);
  }
  for (let i = 0; i < count; i++) {
    const bx = x + i * 17;
    rect('#312c32', bx, y + 1, 15, 15); rect('#78515c', bx + 1, y, 13, 3);
    rect('#65434f', bx + 1, y + 3, 13, 7); rect('#8b6268', bx, y + 11, 15, 2);
    rect('#583b47', bx, y + 13, 15, 3);
  }
}

function waitingDoor() {
  const door = document.createElement('canvas');
  door.width = DoorFit159.frame.w; door.height = tile;
  const painter = door.getContext('2d');
  const p = (color, x, y, w, h) => { painter.fillStyle = color; painter.fillRect(x, y, w, h); };
  const { archTop, frame } = DoorFit159;
  for (let i = 0; i < frame.w; i++) {
    const top = archTop(i), edge = Math.min(i, frame.w - 1 - i);
    p('#30252c', i, top, 1, 32 - top);
    if (edge === 0) continue;
    const rim = edge === 1 ? 31 - top : Math.max(1, archTop(edge - 1) - top);
    p(i < 14 ? '#c6a47c' : '#9f7960', i, top + 1, 1, rim);
    if (edge < 3) continue;
    p('#80604f', i, top + rim + 1, 1, 1);
    const leafTop = top + rim + 3;
    p(i === 13 || i === 14 ? '#30232b' : i < 14 ? '#65434d' : '#593c47', i, leafTop, 1, 31 - leafTop);
  }
  p('#ab8462', 11, 1, 6, 2); p('#dfbe90', 12, 1, 4, 1);
  p('#977257', 12, 3, 4, 1); p('#795a4e', 13, 4, 2, 1);
  for (const x of [4, 16]) {
    p('#966e68', x, 8, 8, 9); p('#382e38', x, 8, 8, 8);
    p('#283039', x + 1, 9, 6, 6); p('#46505a', x + 2, 10, 5, 5);
    for (let i = 0; i < 3; i++) p('#929293', x + 2 + i, 13 - i, 2, 1);
    p('#676b75', x + 5, 12, 1, 2);
    p('#88636a', x, 21, 8, 7); p('#392b34', x, 21, 8, 6);
    p('#68454f', x + 1, 22, 6, 4); p('#77535a', x + 2, 23, 1, 3);
    p('#77565b', x + 4, 6, 1, 2); p('#503740', x + 6, 17, 1, 3);
    p('#543e38', x, 28, 8, 3); p('#aa8563', x, 28, 8, 1);
    p('#80604d', x + 1, 29, 6, 1); p('#d2ad7c', x + 1, 28, 1, 1);
  }
  for (const x of [2, 24]) for (const y of [12, 23]) {
    p('#413438', x, y, 2, 4); p('#b29473', x, y, 1, 3);
    p('#6d5249', x, y + 1, 2, 1);
  }
  for (const x of [10, 15]) {
    p('#32262d', x, 21, 3, 5);
    p('#937157', x, 21, 2, 4); p('#e1bd89', x, 21, 2, 1);
    p('#b99470', x, 22, 1, 2);
  }
  p('#57454a', 2, 31, 24, 1);
  return door;
}

const alphabet = {
  '0': '75557', '1': '26227', '2': '71747', '3': '71717', '4': '55711',
  '5': '74717', '6': '74757', '7': '71111', '8': '75757', '9': '75717',
  S: '74617', T: '72222', A: '25755', N: '57775', D: '65556', B: '65656', Y: '55222'
};

function glyphs(word, x, y, ink, painter = ctx) {
  painter.fillStyle = ink;
  for (const letter of word) {
    [...alphabet[letter]].forEach((bits, row) => {
      for (let col = 0; col < 3; col++) if (Number(bits) & (4 >> col)) painter.fillRect(x + col, y + row, 1, 1);
    });
    x += 4;
  }
}

function drawCueLampAt(gx, gy, damaged, litCueList) {
  if (curtainForgeActive()) {
    // Only mount wall cue lamps on real south-facing walls so they never float in mid-air or over doors
    if (isFloor(gx, gy) || !isFloor(gx, gy + 1)) return;
    const key = damaged ? 'curtain_cue_dark' : 'curtain_cue_lit';
    const img = getCurtainForge(key);
    if (img) {
      const left = gx * tile;
      const top = gy * tile;
      const hasLeftWall = !isFloor(gx - 1, gy) && isFloor(gx - 1, gy + 1);
      const hasRightWall = !isFloor(gx + 1, gy) && isFloor(gx + 1, gy + 1);
      if (!hasLeftWall && !hasRightWall && img.naturalWidth > 36) return;
      const shiftX = (!hasLeftWall && hasRightWall) ? 2 : (hasLeftWall && !hasRightWall) ? -2 : 0;
      if (!damaged && litCueList) {
        litCueList.push({ cx: left + 16 + shiftX, cy: top + 16 });
      }
      ctx.save();
      if (img.naturalWidth > 32 && (!hasLeftWall || !hasRightWall)) {
        ctx.beginPath();
        ctx.rect(hasLeftWall ? left - 8 : left, top + 4, (hasLeftWall ? 8 : 0) + tile + (hasRightWall ? 8 : 0), 24);
        ctx.clip();
      }
      drawCurtainForgeCentered(ctx, key, left + shiftX, top + 9, 32, 14);
      ctx.restore();
      return;
    }
  }
  const x = gx * tile, y = gy * tile + 11;
  rect('#231c25', x, y + 1, 31, 12);
  rect('#896b55', x, y + 1, 31, 10); rect('#ceae83', x + 1, y, 29, 1);
  rect('#46363a', x + 1, y + 2, 29, 8); rect('#654c43', x + 1, y + 10, 29, 1);
  rect(damaged ? '#292831' : '#805235', x + 2, y + 2, 27, 7);
  rect(damaged ? '#35323a' : '#996342', x + 2, y + 4, 27, 4);
  rect(damaged ? '#67616a' : '#d1a77a', x + 3, y + 2, 12, 1);
  rect(damaged ? '#4f4a54' : '#ad805e', x + 17, y + 2, 9, 1);
  glyphs('STANDBY', x + 2, y + 3, damaged ? '#82757b' : '#ffe4ae');
  for (const dx of [0, 30]) {
    rect('#e0b98a', x + dx, y + 2, 1, 1); rect('#493a37', x + dx, y + 8, 1, 1);
  }
  if (damaged) {
    for (const [dx, dy] of [[21, 2], [20, 3], [20, 4], [19, 5], [18, 6], [19, 7], [19, 8], [17, 5], [16, 4]]) {
      rect('#24232a', x + dx, y + dy, 1, 1);
    }
    rect('#9b9092', x + 21, y + 3, 1, 2); rect('#796f78', x + 18, y + 7, 1, 1);
  }
}

function sideCurtain(x, y, worn) {
  rect('#30222b', x + 3, y + 28, 15, 3);
  rect('#785e48', x + 5, y + 2, 3, 27);
  rect('#c5a477', x + 3, y + 1, 24, 2);
  for (let row = 0; row < 24; row++) {
    const width = row < 14 ? 22 - Math.floor(row * 1.1) : 6 + Math.floor((row - 14) * .8);
    for (let col = 0; col < width; col++) {
      const fold = Math.floor(col * 12 / width) % 4;
      if (worn && row > 18 + (col * 7) % 6) continue;
      rect(['#312434', '#55384c', '#674559', '#402d40'][fold], x + 6 + col, y + 4 + row, 1, 1);
    }
  }
  rect('#ad855b', x + 5, y + 17, 9, 2);
  rect('#896745', x + 13, y + 18, 1, 5);
  rect('#aa8563', x + 12, y + 22, 3, 2);
}

function tourTrunk(x, y) {
  for (const dx of [5, 23]) rect('#251f27', x + dx, y + 24, 4, 4);
  rect('#28272e', x + 2, y + 9, 28, 16);
  rect('#625a60', x + 2, y + 7, 28, 5);
  rect('#797076', x + 3, y + 12, 26, 1);
  for (const dx of [4, 25]) rect('#a18d79', x + dx, y + 8, 2, 16);
  rect('#b29b78', x + 12, y + 13, 7, 3);
  rect('#302b34', x + 13, y + 14, 5, 1);
  rect('#d3bba2', x + 8, y + 18, 6, 3);
}

const PARTA_FORGE_SPECS = {
  chair: { key: 'curtain_velvet_chair', foot: [[3, 12], [16, 17], [21, 30]], by: 30 },
  vanity: { key: 'curtain_vanity_mirror', foot: [[2, 4], [27, 29]], by: 30, glow: true },
  rack: { key: 'curtain_costume_rack', foot: [[0, 5], [31, 36]], by: 30 },
  curtain: { key: 'curtain_drape_intact', foot: [[0, 26]], by: 30 },
  curtainWorn: { key: 'curtain_drape_worn', foot: [[6, 11], [17, 26]], by: 30 },
  trunk: { key: 'curtain_tour_trunk', foot: [[0, 37]], by: 30 },
  bouquet: { key: 'curtain_bouquet_stand', foot: [[3, 27]], by: 30 },
};

function drawPartAProp(gx, gy, specName) {
  const spec = PARTA_FORGE_SPECS[specName];
  if (curtainForgeActive() && spec && getCurtainForge(spec.key)) {
    const img = getCurtainForge(spec.key);
    const cx = gx * tile + 16;
    const bottomY = gy * tile + spec.by;
    const left = Math.round(cx - img.naturalWidth / 2);
    for (const [x0, x1] of spec.foot) {
      const fw = Math.max(4, x1 - x0 + 1);
      rect('rgba(12, 6, 12, 0.28)', left + x0 - 1, bottomY - 2, fw + 2, 5);
      rect('rgba(10, 4, 10, 0.48)', left + x0, bottomY - 1, fw, 3);
    }
    drawCurtainForgeGrounded(ctx, spec.key, cx, bottomY);
    return true;
  }
  return false;
}

function arrange(seed, level) {
  const next = StreetGen.generate(seed + ':curtain-' + level, 80, 70, 'floor', {
    courts: 1, avenues: 1, extraLinks: .95, wideChance: level === 1 ? .32 : .18, minRoomWidth: 5, minRoomHeight: 4,
  });
  next.level = level;
  for (const prop of next.props) next.cells[prop.y * next.w + prop.x] = StreetGen.FLOOR;
  next.props = [];
  next.doors = [];
  next.benches = [];
  const random = StreetGen.random(next.seed + ':waiting-room');
  const doors = [], benches = [];
  const clear = (x, y) => next.cells[y * next.w + x] === StreetGen.FLOOR;
  const near = (a, b, n) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) <= n;
  const protectedSites = [next.start, next.upstairs, next.exit];

  for (const room of next.rooms.filter(r => r.w >= 6 && r.h >= 5).slice(0, 4)) {
    const block = [];
    for (let y = room.y + 1; y < room.y + room.h - 1; y++) for (let x = room.x + 1; x < room.x + room.w - 1; x++) block.push({ x, y });
    if (block.some(p => protectedSites.some(site => near(site, p, 2)))) continue;
    for (const p of block) next.cells[p.y * next.w + p.x] = StreetGen.WALL;
    if (!StreetGen.validate(next).ok) for (const p of block) next.cells[p.y * next.w + p.x] = StreetGen.FLOOR;
  }
  for (let y = 2; y < next.h - 2; y++) for (let x = 2; x < next.w - 2; x++) {
    const p = { x, y, rank: random() };
    if (!clear(x, y) || protectedSites.some(s => near(s, p, 2))) continue;
    const l = clear(x - 1, y), r = clear(x + 1, y), u = clear(x, y - 1), d = clear(x, y + 1);
    if ((l && r && !u && !d) || (u && d && !l && !r)) doors.push(p);
    else if (!u && l && r && d && clear(x - 1, y + 1) && clear(x + 1, y + 1)) benches.push(p);
  }
  for (const p of doors.sort((a, b) => a.rank - b.rank)) {
    if (next.doors.every(d => !near(p, d, 4))) {
      // Pick adjacent south-facing wall beside the doorway for the STANDBY cue lamp
      const lamp = clear(p.x, p.y - 1) ? { x: p.x - 1, y: p.y } : { x: p.x, y: p.y - 1 };
      next.doors.push({ ...p, lamp });
    }
    if (next.doors.length >= 14) break;
  }
  const alcoveKinds = ['chair', 'vanity', 'rack'];
  const benchPool = benches.slice().sort((a, b) => a.rank - b.rank);
  while (next.benches.length < 20 && benchPool.length) {
    let best = null;
    let bestScore = -1;
    for (const p of benchPool) {
      if (next.doors.some(d => near(p, d, 2)) || next.benches.some(b => near(p, b, 4))) continue;
      let minD = 99;
      for (const b of next.benches) minD = Math.min(minD, Math.hypot(b.x - p.x, b.y - p.y));
      const score = Math.min(minD, 20) + p.rank * 3;
      if (score > bestScore) { bestScore = score; best = p; }
    }
    if (!best) break;
    benchPool.splice(benchPool.indexOf(best), 1);
    const i = best.y * next.w + best.x;
    next.cells[i] = StreetGen.BARRIER;
    if (StreetGen.validate(next).ok) {
      next.benches.push({ ...best, kind: alcoveKinds[next.benches.length % alcoveKinds.length] });
    } else next.cells[i] = StreetGen.FLOOR;
  }

  next.furnishings = [];
  const occupied = [...protectedSites, ...next.doors, ...next.benches];
  const candidates = benches.slice().sort((a, b) => {
    const distance = p => Math.min(...next.doors.map(d => Math.abs(d.x - p.x) + Math.abs(d.y - p.y)));
    return distance(a) - distance(b) || a.rank - b.rank;
  });
  const furnishCycle = ['curtain', 'trunk', 'curtain', 'bouquet', 'trunk'];
  for (const p of candidates) {
    if (occupied.some(site => near(site, p, 1)) || next.furnishings.some(site => near(site, p, 3))) continue;
    const index = p.y * next.w + p.x;
    next.cells[index] = StreetGen.BARRIER;
    if (!StreetGen.validate(next).ok) { next.cells[index] = StreetGen.FLOOR; continue; }
    next.furnishings.push({ ...p, kind: furnishCycle[next.furnishings.length % furnishCycle.length] });
    if (next.furnishings.length === 34) break;
  }

  // Map-wide theater wall sconces & framed vintage concert posters across all dressing rooms & hallways
  next.wallDecors = [];
  const lampBlocked = new Set();
  const blockLampRow = (lx, ly) => {
    for (let dx = -1; dx <= 1; dx++) {
      const nx = lx + dx;
      if (nx >= 0 && nx < next.w && ly >= 0 && ly < next.h) lampBlocked.add(ly * next.w + nx);
    }
  };
  for (const d of next.doors) blockLampRow(d.lamp.x, d.lamp.y);
  for (const b of next.benches) {
    if (b.kind !== 'vanity') blockLampRow(b.x, b.y - 1);
    else lampBlocked.add((b.y - 1) * next.w + b.x);
  }
  const wallPool = [];
  for (let y = 2; y < next.h - 2; y++) {
    for (let x = 2; x < next.w - 2; x++) {
      if (next.cells[y * next.w + x] !== StreetGen.WALL || !clear(x, y + 1)) continue;
      if (lampBlocked.has(y * next.w + x)) continue;
      if (next.doors.some(d => Math.abs(d.x - x) <= 1 && Math.abs(d.y - y) <= 1)) continue;
      wallPool.push({ x, y, rank: random() });
    }
  }
  while (next.wallDecors.length < 36 && wallPool.length) {
    let best = null;
    let bestScore = -1;
    for (const c of wallPool) {
      if (next.wallDecors.some(d => Math.hypot(d.x - c.x, d.y - c.y) < 5.2)) continue;
      let minD = 99;
      for (const d of next.wallDecors) minD = Math.min(minD, Math.hypot(d.x - c.x, d.y - c.y));
      const score = Math.min(minD, 18) + c.rank * 3;
      if (score > bestScore) { bestScore = score; best = c; }
    }
    if (!best) break;
    wallPool.splice(wallPool.indexOf(best), 1);
    next.wallDecors.push({ x: best.x, y: best.y, kind: next.wallDecors.length % 3 === 1 ? 'poster' : 'sconce' });
  }
  next.validation = StreetGen.validate(next);
  if (!next.validation.ok) throw new Error('백스테이지 통로 연결 실패');
  return next;
}

function drawWaitingRoom() {
  for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) {
    ctx.save(); ctx.translate(x * tile, y * tile);
    if (isFloor(x, y)) { floor(x, y); if (map.level === 2) wornCarpet(x, y); } else wall(x, y);
    ctx.restore();
  }
  const base = document.createElement('canvas');
  base.width = layer.width; base.height = layer.height;
  base.getContext('2d').drawImage(layer, 0, 0);

  const litCues = [];
  const litSconces = [];
  const litPosters = [];

  const useForgeDoor = curtainForgeActive() && getCurtainForge('curtain_waiting_door');
  for (const [i, p] of map.doors.entries()) {
    if (useForgeDoor) {
      DoorFit159.prepareDoorway(ctx, map, p, base);
      // Warm subtle brass threshold strip grounding the ornate backstage double door
      rect('rgba(16, 10, 14, 0.44)', p.x * tile + 2, p.y * tile + 29, 28, 4);
      rect('rgba(196, 156, 104, 0.45)', p.x * tile + 4, p.y * tile + 31, 24, 1);
      drawCurtainForgeGrounded(ctx, 'curtain_waiting_door', p.x * tile + 16, p.y * tile + 32);
    } else {
      DoorFit159.drawFitted(ctx, map, p, waitingDoor(i + 1), base, 0);
    }
    drawCueLampAt(p.lamp.x, p.lamp.y, map.level === 2 && i % 3 !== 1, litCues);
  }

  for (const d of map.wallDecors || []) {
    if (!curtainForgeActive()) continue;
    const key = d.kind === 'poster' ? 'curtain_wall_poster' : 'curtain_wall_sconce';
    if (!getCurtainForge(key)) continue;
    const left = d.x * tile;
    const top = d.y * tile;
    if (d.kind === 'sconce') {
      const lit = map.level === 1 || ((d.x + d.y) % 3 !== 0);
      if (lit) litSconces.push({ cx: left + 16, cy: top + 16 });
    } else {
      litPosters.push({ cx: left + 16, cy: top + 16 });
    }
    drawCurtainForgeCentered(ctx, key, left, top + 5, 32, 24);
  }

  for (const [i, p] of map.benches.entries()) {
    // Draw wall cue lamp above chairs/racks (skip directly behind tall Hollywood vanity mirror so lights don't collide!)
    if (p.kind !== 'vanity') {
      drawCueLampAt(p.x, p.y - 1, map.level === 2 && i % 2 === 0, litCues);
    }
    if (!drawPartAProp(p.x, p.y, p.kind || 'chair')) {
      bench(p.x * tile, p.y * tile + 2, 1);
    }
  }

  const sortedFurn = map.furnishings.slice().sort((a, b) => a.y - b.y || a.x - b.x);
  for (const p of sortedFurn) {
    const specKey = p.kind === 'curtain' ? (map.level === 2 ? 'curtainWorn' : 'curtain') : p.kind;
    if (!drawPartAProp(p.x, p.y, specKey)) {
      if (p.kind === 'curtain') sideCurtain(p.x * tile, p.y * tile, map.level === 2);
      else tourTrunk(p.x * tile, p.y * tile);
    }
  }

  // PixelCore 2D Computed Backstage Theater Lighting + Additive 16-Bit Bayer Warm Candle/Cue/Vanity Blooms
  if (curtainForgeActive() && typeof HoloPixelLight !== 'undefined') {
    const tileMask = new Uint8Array(map.w * map.h);
    for (let y = 0; y < map.h; y++) {
      for (let x = 0; x < map.w; x++) {
        if (isFloor(x, y)) tileMask[y * map.w + x] = 2;
        else if (isFloor(x, y + 1)) tileMask[y * map.w + x] = 1;
      }
    }
    const points = [];
    for (const c of litCues) {
      points.push({ x: c.cx, y: c.cy + 14, rx: 66, ry: 54, color: [1.38, 1.00, 0.42], intensity: 0.72, soft: true });
    }
    for (const s of litSconces) {
      points.push({ x: s.cx, y: s.cy + 14, rx: 64, ry: 56, color: [1.40, 0.96, 0.42], intensity: 0.76, soft: true });
    }
    for (const po of litPosters) {
      points.push({ x: po.cx, y: po.cy + 10, rx: 44, ry: 38, color: [1.22, 0.72, 1.18], intensity: 0.44, soft: true });
    }
    for (const p of map.benches) {
      if (p.kind === 'vanity') {
        const cx = p.x * tile + 16;
        const cy = p.y * tile + 16;
        points.push({ x: cx, y: cy, rx: 64, ry: 54, color: [1.38, 1.12, 0.64], intensity: 0.64, soft: true });
      }
    }
    if (typeof HoloPixelLight.applyComputedLightMap === 'function') {
      HoloPixelLight.applyComputedLightMap(ctx, { x: 0, y: 0, w: map.w * tile, h: map.h * tile }, {
        ambient: map.level === 2 ? [0.60, 0.56, 0.66] : [0.74, 0.70, 0.78],
        bayerSteps: 5,
        landBloom: 0.14,
        maxAdd: 1.52,
        shoulderStart: 212,
        shoulderKnee: 100,
        tileMask,
        tileCols: map.w,
        tileRows: map.h,
        tileSize: tile,
        wallLightGain: 0.66,
        points,
      });
    }
    for (const c of litCues) {
      HoloPixelLight.drawGlow(ctx, c.cx, c.cy, 24, 14, ['rgba(255, 214, 118, 0.28)', 'rgba(226, 152, 64, 0.10)'], { blend: 'lighter' });
    }
    for (const s of litSconces) {
      HoloPixelLight.drawGlow(ctx, s.cx, s.cy, 22, 20, ['rgba(255, 216, 128, 0.30)', 'rgba(226, 150, 66, 0.11)'], { blend: 'lighter' });
    }
    for (const p of map.benches) {
      if (p.kind === 'vanity') {
        HoloPixelLight.drawGlow(ctx, p.x * tile + 16, p.y * tile + 8, 18, 18, ['rgba(255, 232, 168, 0.17)', 'rgba(232, 178, 94, 0.06)'], { blend: 'lighter' });
      }
    }
  }
}

function drawMap(stairs) {
  layer.width = map.w * tile; layer.height = map.h * tile;
  ctx.imageSmoothingEnabled = false;
  if (map.level < 3) drawWaitingRoom();
  else BackstageStage.draw(ctx, map);
  const landings = map.exitDoor ? [map.upstairs] : [map.upstairs, map.exit];
  for (const [i, p] of landings.entries()) {
    // Subtle dark carpet/deck stair landing frame grounding the dungeon stairs cleanly
    rect('rgba(14, 10, 18, 0.55)', p.x * tile - 1, p.y * tile - 1, tile + 2, tile + 2);
    ctx.drawImage(stairs[i], p.x * tile, p.y * tile, tile, tile);
  }
}

const seedInput = document.querySelector('#seed');
const overview = document.querySelector('#overview');
const view = canvas.getContext('2d');

function show(point) {
  if (point) {
    // Crisp integer 2x pixel magnification for all close-up views (zero fractional distortion)
    const tilesW = 18, tilesH = 12;
    const sw = tilesW * tile, sh = tilesH * tile;
    const sx = Math.min(layer.width - sw, Math.max(0, Math.round((point.x - tilesW / 2) * tile)));
    const sy = Math.min(layer.height - sh, Math.max(0, Math.round((point.y - tilesH / 2) * tile)));
    canvas.width = sw * 2;
    canvas.height = sh * 2;
    view.imageSmoothingEnabled = false;
    view.drawImage(layer, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    canvas.dataset.zoom = 'detail';
  } else {
    canvas.width = layer.width;
    canvas.height = layer.height;
    view.imageSmoothingEnabled = false;
    view.drawImage(layer, 0, 0);
    canvas.dataset.zoom = 'all';
  }
}

async function init() {
  const [stairs] = await Promise.all([
    Promise.all(['up', 'down'].map(direction => {
      const image = new Image();
      image.src = '../shared-gateways/stair_' + direction + '.png';
      return image.decode().then(() => image);
    })),
    typeof loadCurtainForgeSprites === 'function' ? loadCurtainForgeSprites() : Promise.resolve({}),
  ]);

  const query = new URLSearchParams(location.search);
  if (query.get('seed')) seedInput.value = query.get('seed').slice(0, seedInput.maxLength);
  let level = Math.max(1, Math.min(5, Number(query.get('floor')) || 1));

  const floorButtons = document.querySelectorAll('[data-floor]');
  const gateButton = document.querySelector('#encore');
  const encoreLink = document.querySelector('#encore-link');
  const focusButton = document.querySelector('#focus-feature');
  const descriptions = [
    '출연 대기 · 벨벳 복도와 대기실',
    '호출등 소등 · 암막과 카펫 손상',
    '플라이 타워와 원형 스포트라이트',
    '겹쳐진 조명과 이전 구역 파편',
    '끝나지 않는 앙코르 (조트 왕국) 대문',
  ];

  window.CURTAIN_PREVIEW_API = {
    renderFloor(seed, targetLevel) {
      const savedMap = map;
      const lv = Math.max(1, Math.min(5, Number(targetLevel) || 1));
      map = lv < 3 ? arrange(seed, lv) : BackstageStage.generate(seed, lv);
      drawMap(stairs);
      const snap = document.createElement('canvas');
      snap.width = layer.width;
      snap.height = layer.height;
      snap.getContext('2d').drawImage(layer, 0, 0);
      const built = map;
      map = savedMap;
      return { source: snap, map: built };
    },
  };

  function generate() {
    const seed = seedInput.value.trim() || 'curtain-01';
    seedInput.value = seed;
    map = level < 3 ? arrange(seed, level) : BackstageStage.generate(seed, level);
    drawMap(stairs);
    show(null);
    for (const button of floorButtons) button.setAttribute('aria-pressed', String(Number(button.dataset.floor) === level));
    gateButton.hidden = !map.exitDoor;
    if (encoreLink) encoreLink.hidden = !map.exitDoor;
    if (focusButton) {
      focusButton.textContent = level < 3 ? '대기실·소품 확대' : (level === 4 ? '4층 파편·조명 확대' : '스포트라이트 확대');
    }
    const part = level < 3 ? '파트 A · 백스테이지' : '파트 B · 막 뒤 무대';
    const forgeCnt = Object.keys(window.CURTAIN_FORGE_LOADED_MAP || {}).length;
    const modeTag = window.CURTAIN_FORGE_ENABLED === false
      ? '코드 폴백'
      : `gpt-6.3-astra 순정 1× ${forgeCnt}/${(window.CURTAIN_FORGE_NAMES || []).length}종`;
    canvas.setAttribute('aria-label', `${part} ${level}층 지도`);
    document.querySelector('#status').textContent =
      `커튼콜 (돌죽 뎁스 / Depths 대응) ${level}층 · ${part} · ${modeTag} · ${descriptions[level - 1]} · 지도를 누르면 2배 확대합니다.`;
  }

  document.querySelector('form').onsubmit = e => { e.preventDefault(); generate(); };
  document.querySelector('#random').onclick = () => {
    seedInput.value = 'curtain-' + Math.floor(Math.random() * 1e9);
    generate();
  };
  for (const button of floorButtons) button.onclick = () => {
    level = Number(button.dataset.floor);
    generate();
  };
  gateButton.onclick = () => show(map.exitDoor ? { x: map.exitDoor.x + 1.5, y: map.exitDoor.y + 1.5 } : map.exit);
  overview.onclick = () => show(null);
  document.querySelector('#arrive').onclick = () => show(map.upstairs);
  if (focusButton) {
    focusButton.onclick = () => {
      if (level < 3) {
        const pt = map.benches[0] || map.doors[0] || map.upstairs;
        show(pt);
      } else {
        const pt = map.spots[0] || map.upstairs;
        show(pt);
      }
    };
  }
  canvas.onclick = e => {
    if (canvas.dataset.zoom === 'detail') { show(null); return; }
    const box = canvas.getBoundingClientRect();
    show({ x: Math.floor((e.clientX - box.left) * map.w / box.width), y: Math.floor((e.clientY - box.top) * map.h / box.height) });
  };
  generate();
  if (query.get('view') === 'encore' && map.exitDoor) {
    show({ x: map.exitDoor.x + 1.5, y: map.exitDoor.y + 1.5 });
  } else if (query.get('view') === 'feature') {
    focusButton.click();
  }
  window.CURTAIN_PREVIEW_READY = true;
}

init().catch(e => {
  document.querySelector('#status').textContent = '맵 생성 실패 · ' + e.message;
  console.error(e);
});
