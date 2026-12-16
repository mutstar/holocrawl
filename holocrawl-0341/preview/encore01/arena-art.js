// =========================================================================
// Endless Encore 1-3F (DCSS Realm of Zot · Zot:1-5 Finale Arena)
// Full gpt-6.3-astra Pure-1x + Unified 4-Way 6.3 Wall Autotiler + PixelCore 2D Light
// =========================================================================
const view = document.querySelector('canvas'), layer = document.createElement('canvas');
const paint = layer.getContext('2d'), screen = view.getContext('2d');
const tile = 32, WALL_TOP = 6, WALL_H = 26;
const colors = ['#eeb2d4', '#88d5df', '#c2b2f3', '#e5c38f', '#9cbbe4'];
const stairs = ['up', 'down'].map(dir => { const im = new Image(); im.src = '../shared-gateways/stair_' + dir + '.png'; return im; });
let map, level = 1, crop = { x: 0, y: 0, scale: 1 }, glints = [], blink = 0;

function encoreForgeActive() {
  return (typeof window !== 'undefined' && window.ENCORE_FORGE_ENABLED !== false)
    && typeof window.getEncoreForge === 'function';
}

function hash2(x, y, salt = 0) {
  let h = (2166136261 ^ salt) >>> 0;
  h = Math.imul(h ^ (x | 0), 0x85ebca6b);
  h = Math.imul(h ^ (y | 0), 0xc2b2ae35);
  h ^= h >>> 16;
  h = Math.imul(h, 0x7feb352d);
  h ^= h >>> 15;
  h = Math.imul(h, 0x846ca68b);
  return (h ^ (h >>> 16)) >>> 0;
}

function box(ink, x, y, w, h) { paint.fillStyle = ink; paint.fillRect(x, y, w, h); }
function line(ink, x, y, ex, ey, size = 1) {
  const steps = Math.max(Math.abs(ex - x), Math.abs(ey - y), 1);
  for (let i = 0; i <= steps; i++) box(ink, Math.round(x + (ex - x) * i / steps), Math.round(y + (ey - y) * i / steps), size, size);
}
function disc(ink, x, y, r) {
  for (let dy = -r; dy <= r; dy++) { const dx = Math.floor(Math.sqrt(r * r - dy * dy)); box(ink, x - dx, y + dy, dx * 2 + 1, 1); }
}
function dust(x, y, v) {
  for (let i = 0; i < 6; i++) {
    const dx = (v + 7 * i) % 24, dy = (v * 3 + 11 * i) % 18;
    box(['#b28ea4', '#86adc2', '#d4b48a'][i % 3], x + dx, y + dy, 2 + i % 2, 1);
    if (i % 2 === 0) box('rgba(20, 18, 34, 0.55)', x + dx + 1, y + dy + 1, 2, 1);
  }
}

let deck;
function isRunway(x, y) {
  return x >= 0 && y >= 0 && x < map.w && y < map.h && deck.has(y * map.w + x);
}
function isFloorCell(x, y) {
  return x >= 0 && y >= 0 && x < map.w && y < map.h && map.cells[y * map.w + x] !== StreetGen.WALL;
}
function isWallCell(x, y) {
  return x < 0 || y < 0 || x >= map.w || y >= map.h || map.cells[y * map.w + x] === StreetGen.WALL;
}

const rims = [[122, 211, 220], [219, 152, 193], [225, 185, 128]];
function stripColor(x, y) {
  const pos = (x + y * .68) / 15, band = Math.floor(pos);
  const a = rims[band % 3], b = rims[(band + 1) % 3], t = Math.max(0, (pos - band - .7) / .3);
  return 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',') + ')';
}

function runwayArt(x, y, v) {
  const px = x * tile, py = y * tile;
  const sides = [!isRunway(x, y - 1), !isRunway(x + 1, y), !isRunway(x, y + 1), !isRunway(x - 1, y)];
  const exposed = [0, 1, 2, 3].filter(i => sides[i]);
  const wear = v % 100 < (level === 2 ? 20 : 15);
  const pattern = wear ? Math.floor(v / 100) % 3 : -1;
  const broken = pattern === 0 && exposed.length ? exposed[Math.floor(v / 300) % exposed.length] : -1;
  box('#242c3c', px, py, 32, 32);
  for (let j = 0; j < 32; j++) {
    const offset = (px + 2 * (py + j)) % 221;
    for (const [start, w, ink] of [[14, 12, '#293345'], [26, 6, '#2f3a4d'], [32, 17, '#273142']]) {
      const left = (start - offset + 221) % 221;
      if (left < 32) box(ink, px + left, py + j, Math.min(w, 32 - left), 1);
      const overlap = left + w - 221;
      if (overlap > 0) box(ink, px, py + j, Math.min(32, overlap), 1);
    }
  }
  if ((x + 3 * Math.floor(y / 2)) % 7 === 0) box('#202836', px + 16, py, 1, 32);
  const u = 5 + Math.floor(v / 47) % 7, w = 10 + v % 6;
  if (pattern === 1 || (pattern === 0 && broken === -1)) {
    const top = 7 + Math.floor(v / 23) % 7;
    box('#515361', px + u - 1, py + top - 1, w + 2, 10); box('#141925', px + u, py + top, w, 8);
    line('#4a4856', px + u + 1, py + top + 6, px + u + w - 3, py + top + 1);
    line('#9f7866', px + u + 2, py + top + 2, px + u + 6, py + top + 5);
    line('#665d72', px + u + 6, py + top + 5, px + u + w - 2, py + top + 3);
  } else if (pattern === 2) {
    const top = 6 + v % 7, dir = v % 2 ? 1 : -1, ax = px + (dir > 0 ? 6 : 25);
    line('#141a27', ax, py + top, ax + dir * u, py + top + 4);
    line('#151b28', ax + dir * u, py + top + 4, ax + dir * (u + 4), py + top + 11);
    box('#58606b', ax + dir * u, py + top + 5, 2, 1); dust(px + 2, py + 8, v);
  }
  const tint = stripColor(x, y);
  for (const side of exposed) {
    paint.save(); paint.translate(px + [0, 32, 32, 0][side], py + [0, 0, 32, 32][side]); paint.rotate(side * Math.PI / 2);
    const lip = side === 2 ? 5 : 3;
    box('#141824', 0, 0, 32, lip + 1); box('#444553', 0, 1, 32, lip - 1);
    box('#535d6a', 0, lip, 32, 1); box(tint, 0, lip - 1, 32, 1);
    if (side === broken) {
      const start = 6 + v % 9;
      box('#2a2c35', start, lip - 1, w, 1); box('#736968', start + 1, lip, 2, 1);
      box('#242632', start + 4, lip - 2, 3, 3);
    }
    if ((x + y + side) % 3 === 0) {
      box('#5b5d68', 2, lip + 1, 5, 2); box('#e3d9bf', 3, lip + 1, 3, 1);
    }
    paint.restore();
  }
}

function floorArt(x, y, v) {
  const px = x * tile, py = y * tile;
  if (isRunway(x, y)) { runwayArt(x, y, v); return; }
  if (encoreForgeActive()) {
    const slab = ((x >> 1) + (y >> 1)) % 2 === 0;
    box(slab ? '#272438' : '#252235', px, py, 32, 32);
    if (y % 2 === 0) box('#1c1a2a', px, py, 32, 1);
    if (x % 2 === 0) box('#1c1a2a', px, py, 1, 32);
    const h = hash2(x, y, 173);
    for (let i = 0; i < 3; i++) {
      const gx = 3 + ((h >> (i * 5)) & 23);
      const gy = 3 + ((h >> (i * 5 + 3)) & 23);
      box(i % 2 === 0 ? 'rgba(20, 18, 32, 0.34)' : 'rgba(72, 66, 98, 0.16)', px + gx, py + gy, 2, 1);
    }
    if (v % 10 === 0) dust(px + 3, py + 9, v);
    else if (v % (level === 2 ? 12 : 26) === 1) {
      line('#151724', px + 2, py + 25, px + 13, py + 19, 2);
      line('#4c4158', px + 13, py + 19, px + 22, py + 22);
      box('#a88b79', px + 23, py + 21, 2, 1);
    }
    if (isRunway(x, y - 1)) { box('rgba(16, 17, 28, 0.52)', px, py, 32, 3); box('rgba(28, 26, 44, 0.25)', px, py + 3, 32, 2); }
    if (isRunway(x - 1, y)) { box('rgba(16, 17, 28, 0.38)', px, py, 2, 32); }
    if (!isFloorCell(x, y - 1)) {
      box('rgba(10, 9, 18, 0.44)', px, py, 32, 3);
      box('rgba(10, 9, 18, 0.18)', px, py + 3, 32, 4);
    }
    if (!isFloorCell(x - 1, y)) {
      box('rgba(10, 9, 18, 0.28)', px, py, 3, 32);
      box('rgba(10, 9, 18, 0.12)', px + 3, py, 3, 32);
    }
    return;
  }
  box(v % 2 ? '#2a273a' : '#2d293d', px, py, 32, 32);
  box('#302e41', px + 2, py + 30, 28, 1);
  if (v % 9 === 0) dust(px + 3, py + 9, v);
  else if (v % (level === 2 ? 12 : 26) === 1) {
    line('#171926', px + 2, py + 25, px + 13, py + 19, 2); line('#493e50', px + 13, py + 19, px + 22, py + 22);
    box('#a88b79', px + 23, py + 21, 2, 1);
  }
  if (isRunway(x, y - 1)) { box('#191a26', px, py, 32, 3); box('#23212f', px, py + 3, 32, 2); }
  if (isRunway(x - 1, y)) { box('#1e1e2b', px, py, 2, 32); }
}

// Unified 4-Way 6.3 Concert Dome Wall Coping Cache (sliced directly from wall_vert_0..2!)
let wallPartsCache = null;
function getWallParts() {
  if (!encoreForgeActive()) return null;
  if (wallPartsCache) return wallPartsCache;
  const wvs = [0, 1, 2].map(i => getEncoreForge(`wall_vert_${i}`));
  if (!wvs[0]) return null;
  const edgeL = [], edgeR = [], edgeT = [], edgeB = [], deck = [];
  for (let i = 0; i < 3; i++) {
    const src = wvs[i] || wvs[0];
    const cL = document.createElement('canvas'); cL.width = 4; cL.height = tile;
    cL.getContext('2d').drawImage(src, 0, 0, 4, tile, 0, 0, 4, tile);
    edgeL.push(cL);

    const cR = document.createElement('canvas'); cR.width = 4; cR.height = tile;
    cR.getContext('2d').drawImage(src, tile - 4, 0, 4, tile, 0, 0, 4, tile);
    edgeR.push(cR);

    const cT = document.createElement('canvas'); cT.width = tile; cT.height = 4;
    const ct = cT.getContext('2d'); ct.imageSmoothingEnabled = false;
    ct.translate(tile, 0); ct.rotate(Math.PI / 2); ct.drawImage(cL, 0, 0);
    edgeT.push(cT);

    const cB = document.createElement('canvas'); cB.width = tile; cB.height = 4;
    const cb = cB.getContext('2d'); cb.imageSmoothingEnabled = false;
    cb.translate(tile, 0); cb.rotate(Math.PI / 2); cb.drawImage(cR, 0, 0);
    edgeB.push(cB);
  }
  for (let k = 0; k < 6; k++) {
    const srcA = wvs[k % 3] || wvs[0];
    const srcB = wvs[(k + 1) % 3] || wvs[0];
    const dc = document.createElement('canvas'); dc.width = tile; dc.height = tile;
    const dctx = dc.getContext('2d'); dctx.imageSmoothingEnabled = false;
    const flipH = (k & 1) ? -1 : 1;
    const flipV = (k & 2) ? -1 : 1;
    dctx.save();
    dctx.translate(flipH < 0 ? tile : 0, flipV < 0 ? tile : 0);
    dctx.scale(flipH, flipV);
    const shiftY = (k * 11) % tile;
    dctx.drawImage(srcA, 6, 0, 20, tile, 0, shiftY, 20, tile);
    dctx.drawImage(srcA, 6, 0, 20, tile, 0, shiftY - tile, 20, tile);
    dctx.drawImage(srcB, 10, 0, 12, tile, 20, (shiftY + 13) % tile, 12, tile);
    dctx.drawImage(srcB, 10, 0, 12, tile, 20, ((shiftY + 13) % tile) - tile, 12, tile);
    dctx.restore();
    deck.push(dc);
  }
  wallPartsCache = { edgeL, edgeR, edgeT, edgeB, deck };
  return wallPartsCache;
}

function drawCornerCap(cx, cy, isOuterTL, isOuterTR, isOuterBL, isOuterBR) {
  box('#141322', cx, cy, 4, 4);
  box('#7c7696', cx + 1, cy + 1, 2, 2);
  box('#b8e4ef',
    cx + (isOuterTR || isOuterBR ? 2 : 1),
    cy + (isOuterBL || isOuterBR ? 2 : 1),
    1, 1);
}

function wallArt(x, y, v, wallLights) {
  const px = x * tile, py = y * tile;
  const useForge = encoreForgeActive();
  const wp = useForge ? getWallParts() : null;
  const southOpen = y < map.h - 1 && isFloorCell(x, y + 1);
  const upWall = isWallCell(x, y - 1);
  const downWall = isWallCell(x, y + 1);
  const leftWall = isWallCell(x - 1, y);
  const rightWall = isWallCell(x + 1, y);
  const touchesAnyFloor =
    isFloorCell(x, y - 1) || isFloorCell(x, y + 1) ||
    isFloorCell(x - 1, y) || isFloorCell(x + 1, y) ||
    isFloorCell(x - 1, y - 1) || isFloorCell(x + 1, y - 1) ||
    isFloorCell(x - 1, y + 1) || isFloorCell(x + 1, y + 1);

  if (!southOpen) {
    box('#141322', px, py, 32, 32);
    if (!touchesAnyFloor) return;
    if (wp) {
      const vidx = hash2(x, y, 631) % 3;
      const didx = hash2(x, y, 919) % 6;
      paint.drawImage(wp.deck[didx], px, py);
      if (!upWall) paint.drawImage(wp.edgeT[vidx], px, py);
      if (!downWall) paint.drawImage(wp.edgeB[vidx], px, py + tile - 4);
      if (!leftWall) paint.drawImage(wp.edgeL[vidx], px, py);
      if (!rightWall) paint.drawImage(wp.edgeR[vidx], px + tile - 4, py);

      if (!upWall && !leftWall) drawCornerCap(px, py, true, false, false, false);
      if (!upWall && !rightWall) drawCornerCap(px + tile - 4, py, false, true, false, false);
      if (!downWall && !leftWall) drawCornerCap(px, py + tile - 4, false, false, true, false);
      if (!downWall && !rightWall) drawCornerCap(px + tile - 4, py + tile - 4, false, false, false, true);

      if (upWall && leftWall && isFloorCell(x - 1, y - 1)) drawCornerCap(px, py, false, false, false, true);
      if (upWall && rightWall && isFloorCell(x + 1, y - 1)) drawCornerCap(px + tile - 4, py, false, false, true, false);
      if (downWall && leftWall && isFloorCell(x - 1, y + 1)) drawCornerCap(px, py + tile - 4, false, true, false, false);
      if (downWall && rightWall && isFloorCell(x + 1, y + 1)) drawCornerCap(px + tile - 4, py + tile - 4, true, false, false, false);
    } else if (useForge) {
      if (!upWall) { box('#28253b', px, py, 32, 4); box('#676082', px, py, 32, 1); box('#433e5c', px, py + 1, 32, 2); }
      if (!leftWall) { box('#28253b', px, py, 4, 32); box('#676082', px, py, 1, 32); box('#433e5c', px + 1, py, 2, 32); }
      if (!rightWall) { box('#28253b', px + 28, py, 4, 32); box('#676082', px + 31, py, 1, 32); box('#433e5c', px + 29, py, 2, 32); }
    }
    return;
  }

  const decor = map.wallDecor.get(y * map.w + x);
  const vidx = hash2(x, y, 541) % 3;
  const didx = hash2(x, y, 919) % 6;

  if (wp) {
    // 6px catwalk steel parapet top + 26px seamless 6.3 Arena Audience-Tier & Penlight-Sea wall!
    paint.drawImage(wp.deck[didx], 0, 0, tile, WALL_TOP, px, py, tile, WALL_TOP);
    if (!upWall) paint.drawImage(wp.edgeT[vidx], px, py);
    if (!leftWall) paint.drawImage(wp.edgeL[vidx], 0, 0, 4, WALL_TOP, px, py, 4, WALL_TOP);
    if (!rightWall) paint.drawImage(wp.edgeR[vidx], 0, 0, 4, WALL_TOP, px + tile - 4, py, 4, WALL_TOP);
    if (!upWall && !leftWall) drawCornerCap(px, py, true, false, false, false);
    if (!upWall && !rightWall) drawCornerCap(px + tile - 4, py, false, true, false, false);
    if (upWall && leftWall && isFloorCell(x - 1, y - 1)) drawCornerCap(px, py, false, false, false, true);
    if (upWall && rightWall && isFloorCell(x + 1, y - 1)) drawCornerCap(px + tile - 4, py, false, false, true, false);

    const brokenRoll = level === 2 ? (hash2(x, y, 311) % 10 < 7) : (hash2(x, y, 311) % 10 < 2);
    const faceKey = (brokenRoll ? 'wall_arena_broken_' : 'wall_arena_') + vidx;
    const faceImg = getEncoreForge(faceKey) || getEncoreForge('wall_arena_0');
    if (faceImg) {
      paint.drawImage(faceImg, px, py + WALL_TOP);
    } else {
      box('#2b283c', px, py + WALL_TOP, tile, WALL_H);
    }
    box('#141322', px, py + WALL_TOP, leftWall ? 0 : 1, WALL_H);
    if (!rightWall) box('#141322', px + tile - 1, py + WALL_TOP, 1, WALL_H);
    // Subtle animated penlight twinkle glints over undamaged seating wall
    if (!decor && !brokenRoll && (hash2(x, y, 709) % 3 === 0)) {
      const gx = px + 5 + (hash2(x, y, 719) % 21);
      const gy = py + WALL_TOP + 4 + (hash2(x, y, 727) % 10);
      glints.push({ x: gx, y: gy, ink: colors[v % 5], phase: v % 5 });
    }
  } else {
    box('#141322', px, py, 32, 32);
    for (const row of [4, 12]) {
      box('#2b283c', px, py + row + 3, 32, 2);
      for (let i = 0; i < 4; i++) {
        const dx = i * 8 + 1;
        box('#333046', px + dx, py + row, 5, 3); box('#242333', px + dx + 1, py + row + 2, 4, 2);
        const ink = colors[(i + v + row) % 5], gx = px + dx + 2, gy = py + row - 2 - (i + v) % 2;
        box('#403851', gx - 1, gy, 4, 3); box(ink, gx, gy, 1, 3);
        if (!decor && (i + v) % 7 === 0) glints.push({ x: gx, y: gy, ink, phase: v % 5 });
      }
    }
    box('#726c84', px, py + 23, 32, 1);
    box('#524d66', px, py + 24, 32, 2);
    box('#2c293d', px, py + 26, 32, 6);
    box('#3c3950', px + 1, py + 25, 2, 7);
    box('#4d4860', px + 21, py + 25, 2, 7);
  }

  if (decor) {
    if (useForge) {
      const keyMap = {
        monitor: 'encore_wall_monitor',
        banner: 'encore_wall_banner',
        array: 'encore_wall_array',
        sign: 'encore_wall_sign',
      };
      const key = keyMap[decor];
      const img = key ? getEncoreForge(key) : null;
      if (img) {
        if (decor === 'sign') {
          wallLights.push({ kind: 'sign', x: px + 16, y: py + 18 });
        } else if (decor === 'monitor') {
          wallLights.push({ kind: 'monitor', x: px + 16, y: py + 18 });
        }
        drawEncoreForgeCentered(paint, key, px, py + WALL_TOP, tile, WALL_H);
        return;
      }
    }
    if (decor === 'monitor') {
      box('#676071', px + 1, py + 4, 30, 15); box('#222134', px + 2, py + 6, 28, 12);
      box('#48405d', px + 4, py + 8, 23, 2); box('#655569', px + 5, py + 12, 10, 1);
      line('#9a849c', px + 18, py + 5, px + 14, py + 10); line('#151523', px + 14, py + 10, px + 20, py + 16, 2);
    } else if (decor === 'banner') {
      const tint = colors[v % 3 === 2 ? 3 : v % 3];
      line('#92838a', px + 2, py + 3, px + 28, py + 6);
      for (let i = 0; i < 25; i++) {
        const top = 4 + Math.floor(i / 9), hem = 12 + (i * 7 + v) % 4 - (i > 16 ? (i % 5) * 2 : 0);
        box(['#474458', '#59485d', '#494658'][Math.floor(i / 4) % 3], px + 3 + i, py + top, 1, hem);
        box(tint, px + 3 + i, py + top + 3 + Math.abs(i % 12 - 6), 1, 2);
      }
    } else if (decor === 'array') {
      box('#8a7c82', px + 6, py + 1, 20, 2);
      for (let i = 0; i < 3; i++) {
        const bx = px + 7 + i, by = py + 3 + i * 5;
        box('#1b1c29', bx, by, 17, 6); box('#666574', bx + 1, by, 15, 1);
        for (let j = 0; j < 5; j++) box('#444654', bx + 2 + 3 * j, by + 2, 2, 2);
        box(i === v % 4 ? '#302a37' : '#9f94aa', bx + 14, by + 3, 2, 1);
      }
    } else if (decor === 'sign') {
      box('#252732', px + 3, py + 6, 26, 12); box('#767780', px + 4, py + 6, 24, 1);
      box('#375550', px + 5, py + 8, 22, 8); box('#91ba9d', px + 7, py + 9, 5, 6);
      box('#3a5854', px + 8, py + 10, 2, 5);
      line('#adc5a8', px + 15, py + 12, px + 23, py + 12);
      line('#adc5a8', px + 20, py + 9, px + 23, py + 12); line('#adc5a8', px + 23, py + 12, px + 20, py + 15);
    }
  }
}

function drawGroundedShadow(cx, bottomY, imgW) {
  const hw = Math.max(8, Math.round(imgW * 0.44));
  box('rgba(8, 8, 16, 0.30)', Math.round(cx - hw - 1), bottomY - 2, hw * 2 + 2, 5);
  box('rgba(6, 6, 14, 0.52)', Math.round(cx - hw), bottomY - 1, hw * 2, 3);
}

function seatsCode(x, y, v, count) {
  const margin = count % 2 ? 8 : 0;
  for (let i = 0; i < count; i++) {
    const bx = x + margin + 16 * i, by = y + 5, lean = i === 0 && v % 4 === 0 ? 3 : 0;
    for (const dx of [3, 11]) { box('#33323e', bx + dx, by + 15, 2, 8); box('#a398a0', bx + dx, by + 18, 1, 4); }
    for (let r = 0; r < 10; r++) {
      const shift = Math.round(lean * (1 - r / 9));
      box(r === 0 ? '#9f909e' : r === 9 ? '#352e3d' : v % 2 ? '#72556b' : '#50657a', bx + 2 + shift, by + r, 11, 1);
    }
    box('#8b788a', bx + 3 + lean, by + 2, 8, 1);
    box('#403544', bx + 2, by + 11, 12, 6); box('#907586', bx + 2, by + 12, 12, 3);
    box('#5f4e61', bx + 2, by + 15, 12, 2);
    for (const dx of [0, 13]) { box('#645e6a', bx + dx + 1, by + 10, 1, 6); box('#ada2a8', bx + dx, by + 10, 2, 1); }
  }
}

function barrierCode(x, y, v) {
  const bent = v % 3 === 0 ? 4 : 0;
  for (const dx of [3, 26]) {
    box('#252532', x + dx - 2, y + 25, 7, 2); box('#847b82', x + dx - 1, y + 24, 5, 1);
    box('#666775', x + dx, y + 10, 2, 15);
  }
  for (let dx = 5; dx < 27; dx += 3) {
    const dip = dx > 14 ? bent : 0;
    line('#595969', x + dx, y + 11 + dip, x + dx - 2, y + 20);
  }
  for (const [dy, ink] of [[9, '#b0a5a8'], [10, '#686775'], [21, '#766e79']]) {
    line(ink, x + 2, y + dy, x + 14, y + dy); line(ink, x + 14, y + dy, x + 28, y + dy + (dy === 21 ? 0 : bent));
  }
}

function mixerCode(x, y) {
  box('#585564', x + 3, y + 18, 2, 9); box('#555261', x + 26, y + 18, 2, 9);
  box('#222330', x + 1, y + 8, 30, 15); box('#716b79', x + 2, y + 8, 28, 1);
  box('#444252', x + 3, y + 10, 26, 11); box('#222633', x + 4, y + 10, 10, 5);
}

function cableCaseCode(x, y) {
  box('#363847', x + 2, y + 9, 19, 15); box('#646170', x + 2, y + 8, 19, 3);
  box('#969099', x + 2, y + 11, 19, 1); box('#292a37', x + 7, y + 14, 8, 4);
}

const ENCORE_FORGE_SPECS = {
  rail: { key: 'encore_barrier', by: 30 },
  console: { key: 'encore_mixer', by: 30, lightKind: 'mixer' },
  'cable-case': { key: 'encore_cable_case', by: 30 },
  speaker: { key: 'encore_speaker_stack', by: 30 },
  truss: { key: 'encore_truss_ruin', by: 30 },
  'light-tower': { key: 'encore_light_tower', by: 30, lightKind: 'tower' },
  confetti: { key: 'encore_confetti_cannon', by: 30 },
};

function drawForgeSeats(x, y, count) {
  const spanTiles = count >= 4 ? 3 : count >= 2 ? 2 : 1;
  const cx = x + (spanTiles * tile) / 2;
  const by = y + 30;
  if (count === 1 && getEncoreForge('encore_seat_single')) {
    const im = getEncoreForge('encore_seat_single');
    drawGroundedShadow(cx, by, im.naturalWidth);
    drawEncoreForgeGrounded(paint, 'encore_seat_single', cx, by);
    return true;
  }
  if (count === 2 && getEncoreForge('encore_seat_pair')) {
    const im = getEncoreForge('encore_seat_pair');
    drawGroundedShadow(cx, by, im.naturalWidth);
    drawEncoreForgeGrounded(paint, 'encore_seat_pair', cx, by);
    return true;
  }
  if (count === 3 && getEncoreForge('encore_seat_trio')) {
    const im = getEncoreForge('encore_seat_trio');
    drawGroundedShadow(cx, by, im.naturalWidth);
    drawEncoreForgeGrounded(paint, 'encore_seat_trio', cx, by);
    return true;
  }
  if (count === 4 && getEncoreForge('encore_seat_pair')) {
    const im = getEncoreForge('encore_seat_pair');
    for (const ox of [x + 24, x + 72]) {
      drawGroundedShadow(ox, by, im.naturalWidth);
      drawEncoreForgeGrounded(paint, 'encore_seat_pair', ox, by);
    }
    return true;
  }
  if (count >= 5 && getEncoreForge('encore_seat_trio') && getEncoreForge('encore_seat_pair')) {
    const im3 = getEncoreForge('encore_seat_trio');
    const im2 = getEncoreForge('encore_seat_pair');
    drawGroundedShadow(x + 32, by, im3.naturalWidth);
    drawEncoreForgeGrounded(paint, 'encore_seat_trio', x + 32, by);
    drawGroundedShadow(x + 88, by, im2.naturalWidth);
    drawEncoreForgeGrounded(paint, 'encore_seat_pair', x + 88, by);
    return true;
  }
  return false;
}

const arenaFurniture = { seats: seatsCode, rail: barrierCode, console: mixerCode, 'cable-case': cableCaseCode };
function fixture(p, propLights) {
  const x = p.x * tile, y = p.y * tile;
  if (encoreForgeActive()) {
    if (p.kind === 'seats' && drawForgeSeats(x, y, p.count || 1)) return;
    const spec = ENCORE_FORGE_SPECS[p.kind];
    if (spec && getEncoreForge(spec.key)) {
      const im = getEncoreForge(spec.key);
      const cx = x + 16;
      const by = y + spec.by;
      drawGroundedShadow(cx, by, im.naturalWidth);
      drawEncoreForgeGrounded(paint, spec.key, cx, by);
      if (spec.lightKind) {
        propLights.push({ kind: spec.lightKind, x: cx, y: by - (spec.lightKind === 'tower' ? im.naturalHeight - 10 : 14), groundY: by });
      }
      return;
    }
  }
  box('#222030', x + 1, y + 26, 30, 4);
  const draw = arenaFurniture[p.kind];
  if (draw) { draw(x, y, p.variant, p.count); return; }
  if (p.kind === 'speaker' || p.kind === 'light-tower') {
    for (let j = 0; j < 2; j++) {
      const dx = x + 6 + j * 2, dy = y + 15 - j * 13;
      box('#161b29', dx, dy, 18, 14); box('#636077', dx + 1, dy, 15, 2);
      box('#37384b', dx + 2, dy + 2, 14, 10); disc('#202533', dx + 9, dy + 7, 5);
    }
  } else {
    for (const shift of [0, 5]) {
      line('#777486', x + 1, y + 21 + shift, x + 15, y + 11 + shift, 2);
      line('#555265', x + 19, y + 13 + shift, x + 29, y + 19 + shift, 2);
    }
  }
}

function mainStageBase() {
  const cx = Encore.core.x * tile + 16, cy = Encore.core.y * tile + 16;
  const useForge = encoreForgeActive();
  // Monumental concentric circular concert finale platform (Zot:5 hall_of_Zot!)
  for (const [r, c] of [[277, '#544663'], [271, '#262338'], [256, '#433852'], [250, '#312c42'], [175, '#52425e'], [171, '#363046']]) disc(c, cx, cy, r);
  for (let i = 0; i < 84; i++) {
    const a = i * Math.PI / 42, dx = Math.cos(a), dy = Math.sin(a);
    box(i % 9 < 2 ? '#5c536a' : colors[i % 5], cx + Math.round(dx * 265), cy + Math.round(dy * 265), 4, 2);
    if (i % 7 === 0) line('#4c4159', cx + Math.round(dx * 242), cy + Math.round(dy * 242), cx + Math.round(dx * 172), cy + Math.round(dy * 172), 2);
  }
  for (const side of [-1, 1]) {
    const lampX = cx + side * 126, lampY = cy - 104;
    const fkey = side < 0 ? 'encore_followspot_l' : 'encore_followspot_r';
    const fim = useForge && getEncoreForge(fkey);
    if (fim) {
      drawGroundedShadow(lampX, lampY + 14, fim.naturalWidth);
      drawEncoreForgeGrounded(paint, fkey, lampX, lampY + 14);
    } else {
      box('#242434', lampX - 6, lampY - 5, 13, 8); box(side < 0 ? colors[1] : colors[0], lampX - 4, lampY + 2, 9, 2);
    }
    for (let i = 0; i < 27; i++) {
      const a = (i + 2) * Math.PI / 31, dx = Math.round(Math.cos(a) * 76), dy = Math.round(Math.sin(a) * 26);
      box(i % 8 < 2 ? '#554c64' : colors[(i >> 2) % 5], cx + dx, cy + 25 + side * dy, 3, 1);
    }
  }

  if (useForge && getEncoreForge('encore_arch_pylon') && getEncoreForge('encore_finale_orb')) {
    const archIm = getEncoreForge('encore_arch_pylon');
    const archY = cy - 18;
    drawGroundedShadow(cx, archY, archIm.naturalWidth);
    drawEncoreForgeGrounded(paint, 'encore_arch_pylon', cx, archY);

    const orbIm = getEncoreForge('encore_finale_orb');
    const orbBottomY = cy + 34;
    drawGroundedShadow(cx, orbBottomY, Math.round(orbIm.naturalWidth * 0.65));
    drawEncoreForgeGrounded(paint, 'encore_finale_orb', cx, orbBottomY);
    return;
  }

  for (let i = 0; i <= 68; i++) {
    const a = Math.PI + i * Math.PI / 68, dx = Math.round(Math.cos(a) * 108), dy = Math.round(Math.sin(a) * 60);
    if (i >= 42 && i <= 46) continue;
    box('#242431', cx + dx - 3, cy + dy - 16, 8, 13); box('#746781', cx + dx - 2, cy + dy - 17, 7, 2);
    box(i % 11 === 0 ? '#4f455b' : colors[Math.floor(i / 5) % 5], cx + dx - 1, cy + dy - 13, 4, 5);
  }
  for (const [r, c] of [[42, '#514356'], [34, '#64526b'], [26, '#796784'], [20, '#a589a1'], [15, '#d0acbc']]) disc(c, cx, cy, r);
  disc('#665b85', cx, cy, 12); disc('#9c9acc', cx, cy - 1, 10); disc('#c4d5e4', cx - 2, cy - 3, 7);
  disc('#fff0d4', cx - 3, cy - 5, 3);
}

function domeStands() {
  const { x, y } = Encore.core, cx = (x + .5) * tile, cy = (y + .5) * tile;
  const inner = 10 * tile, depth = 39, outer = inner + 4 * depth, turn = 2 * Math.PI;
  const walls = new Path2D();
  function backing(tx, ty) {
    const k = ty * map.w + tx;
    return map.cells[k] === StreetGen.WALL && map.cells[k + map.w] === StreetGen.WALL;
  }
  for (let ty = y - 15; ty <= y + 15; ty++) for (let tx = x - 15; tx <= x + 15; tx++) {
    if (backing(tx, ty)) walls.rect(tx * tile, ty * tile, tile, tile);
  }
  paint.save(); paint.clip(walls); paint.translate(cx, cy);
  const treads = ['#363043', '#302b3d', '#292638', '#211f30'];
  const lips = ['#615269', '#51475d', '#423a51', '#332e41'];
  const backs = ['#766279', '#66586f', '#51475f', '#393347'];
  const cushions = ['#534556', '#493e51', '#393246', '#2b2739'];
  const rng = StreetGen.random(map.seed + ':dome-seats');
  function arc(r, ink, w, start = 0, end = turn) {
    paint.beginPath(); paint.arc(0, 0, r, start, end); paint.strokeStyle = ink; paint.lineWidth = w; paint.stroke();
  }
  for (let tier = 0; tier < 4; tier++) {
    const base = inner + tier * depth;
    arc(base + depth / 2, treads[tier], depth);
    arc(base + 2, '#1a1726', 4); arc(base + 5, lips[tier], 2);
    for (let row = 0; row < 2; row++) {
      const r = base + 14 + row * 15, count = Math.round(turn * r / 16);
      for (let i = 0; i < count; i++) {
        const a = turn * (i + .5 * row) / count, aisle = Math.abs(Math.sin((a + .22) * 3)) * r / 3;
        if (aisle < 13) continue;
        const ruined = (tier === 1 && a > 3.93 && a < 4.14) || (tier >= 2 && a > .92 && a < 1.21);
        if (ruined && i % 3 !== 0) continue;
        const sx = Math.round(Math.cos(a) * r), sy = Math.round(Math.sin(a) * r);
        paint.save(); paint.translate(sx, sy); paint.rotate(a + Math.PI / 2 + (ruined ? .18 : 0));
        box('#1c1928', -6, -5, 13, 10);
        box(ruined ? '#37313f' : backs[tier], -6, -5, 12, 3);
        box(cushions[tier], -5, -2, 10, 4); box(ruined ? '#2c2835' : backs[tier], -5, 2, 10, 1);
        box('#282434', -7, -1, 2, 5); box('#282434', 5, -1, 2, 5); paint.restore();
        if (!ruined && rng() < .055) {
          const gx = cx + sx, gy = cy + sy - 1;
          if (!backing(Math.floor(gx / tile), Math.floor(gy / tile)) ||
            !backing(Math.floor(gx / tile), Math.floor((gy + 2) / tile))) continue;
          const ink = ['#b19ab7', '#89abb3', '#baa38a', '#93859e'][i % 4];
          box(ink, sx, sy - 1, 1, 3);
          glints.push({ x: gx, y: gy, ink, phase: i % 5 });
        }
      }
    }
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 - .22;
      for (let step = 0; step < 4; step++) {
        const r = base + step * 9 + 5;
        arc(r, lips[tier], 1, a - 9 / r, a + 9 / r);
      }
    }
  }
  const fade = paint.createRadialGradient(0, 0, outer - 34, 0, 0, outer + 1);
  fade.addColorStop(0, 'rgba(20,19,34,0)'); fade.addColorStop(1, '#141322');
  arc(outer - 16, fade, 34);
  paint.restore();
}

function applyConcertLighting(wallLights, propLights) {
  if (typeof HoloPixelLight === 'undefined') return;
  const tileMask = new Uint8Array(map.w * map.h);
  for (let y = 0; y < map.h; y++) {
    for (let x = 0; x < map.w; x++) {
      const k = y * map.w + x;
      if (map.cells[k] === StreetGen.WALL) {
        const southOpen = y < map.h - 1 && isFloorCell(x, y + 1);
        tileMask[k] = southOpen ? 1 : 0; // Keep deep dome stands & backdrop un-darkened!
      } else {
        tileMask[k] = 2;
      }
    }
  }

  const points = [];
  const spots = [];

  for (const wl of wallLights) {
    if (wl.kind === 'sign') {
      points.push({ x: wl.x, y: wl.y + 10, rx: 58, ry: 46, color: [110, 232, 170], intensity: 0.44, soft: true });
    } else if (wl.kind === 'monitor') {
      points.push({ x: wl.x, y: wl.y + 12, rx: 78, ry: 62, color: [136, 220, 240], intensity: 0.52, soft: true });
    }
  }
  for (const pl of propLights) {
    if (pl.kind === 'tower') {
      points.push({ x: pl.x, y: pl.groundY - 4, rx: 108, ry: 86, color: [148, 224, 246], intensity: 0.66, soft: true });
    } else if (pl.kind === 'mixer') {
      points.push({ x: pl.x, y: pl.groundY - 6, rx: 88, ry: 72, color: [232, 152, 214], intensity: 0.58, soft: true });
    }
  }

  // Subtle stair beacons
  points.push({ x: (map.upstairs.x + 0.5) * tile, y: (map.upstairs.y + 0.5) * tile, rx: 84, ry: 70, color: [176, 222, 255], intensity: 0.55, soft: true });
  if (level < 3) {
    points.push({ x: (map.exit.x + 0.5) * tile, y: (map.exit.y + 0.5) * tile, rx: 88, ry: 72, color: [238, 168, 222], intensity: 0.58, soft: true });
  }

  // 3F Finale Main Stage (Zot:5) crossing cyan & magenta followspots + celestial Finale Orb bloom!
  const cx = Encore.core.x * tile + 16, cy = Encore.core.y * tile + 16;
  if (level === 3) {
    spots.push({
      sx: cx - 120, sy: cy - 108, tx: cx + 6, ty: cy + 28,
      rNear: 12, rFar: 92, color: [132, 222, 246], intensity: 0.88,
      coreWidth: 0.34, coreIntensity: 0.42, coreColor: [234, 252, 255],
    });
    spots.push({
      sx: cx + 120, sy: cy - 108, tx: cx - 6, ty: cy + 28,
      rNear: 12, rFar: 92, color: [242, 148, 218], intensity: 0.88,
      coreWidth: 0.34, coreIntensity: 0.42, coreColor: [255, 236, 250],
    });
    points.push({ x: cx, y: cy + 4, rx: 210, ry: 170, color: [255, 232, 198], intensity: 0.86, soft: true });
    points.push({ x: cx, y: cy - 34, rx: 140, ry: 110, color: [152, 224, 248], intensity: 0.66, soft: true });
  }

  HoloPixelLight.applyComputedLightMap(paint, {
    bounds: { x: 0, y: 0, w: layer.width, h: layer.height },
    ambient: level === 2 ? [0.62, 0.59, 0.74] : [0.68, 0.66, 0.80],
    tileMask,
    tileCols: map.w,
    tileRows: map.h,
    tileSize: tile,
    wallLightGain: 0.68,
    bayerSteps: 5,
    landBloom: 0.14,
    maxAdd: 0.92,
    points,
    spots,
  });

  // Additive lens glints & 3F volumetric followspot beams!
  for (const wl of wallLights) {
    if (wl.kind === 'sign') {
      HoloPixelLight.drawGlow(paint, wl.x, wl.y, 12, 9, ['rgba(104,236,170,0.28)', 'rgba(56,184,128,0.10)'], { blend: 'lighter' });
    } else if (wl.kind === 'monitor') {
      HoloPixelLight.drawGlow(paint, wl.x, wl.y, 18, 14, ['rgba(136,224,244,0.28)', 'rgba(232,148,208,0.10)'], { blend: 'lighter' });
    }
  }
  for (const pl of propLights) {
    if (pl.kind === 'tower') {
      HoloPixelLight.drawGlow(paint, pl.x, pl.y, 18, 15, ['rgba(148,236,255,0.42)', 'rgba(232,148,214,0.14)'], { blend: 'lighter' });
    } else if (pl.kind === 'mixer') {
      HoloPixelLight.drawGlow(paint, pl.x, pl.y, 16, 12, ['rgba(148,236,220,0.30)', 'rgba(232,148,214,0.12)'], { blend: 'lighter' });
    }
  }
  if (level === 3) {
    for (const [side, rgb] of [[-1, '135,216,242'], [1, '238,148,216']]) {
      const lampX = cx + side * 126, lampY = cy - 104;
      const lensX = lampX - side * 8, lensY = lampY - 5;
      HoloPixelLight.drawBeam(
        paint,
        [
          [lensX - 5, lensY - 2],
          [lensX + 5, lensY + 2],
          [cx + (side < 0 ? 64 : 52), cy + (side < 0 ? 46 : 58)],
          [cx - (side < 0 ? 52 : 64), cy + (side < 0 ? 58 : 46)],
        ],
        0, lensY, 0, cy + 52,
        ['rgba(' + rgb + ',.26)', 'rgba(' + rgb + ',.12)', 'rgba(' + rgb + ',.03)', 'rgba(' + rgb + ',0)'],
        { fadeToZero: true, blend: 'lighter' }
      );
      HoloPixelLight.drawGlow(paint, lensX, lensY, 15, 14, ['rgba(' + rgb + ',.48)'], { blend: 'lighter' });
    }
    HoloPixelLight.drawGlow(paint, cx, cy + 28, 72, 26, [
      'rgba(182,226,252,0.20)',
      'rgba(236,158,220,0.10)',
    ], { blend: 'lighter' });
    HoloPixelLight.drawGlow(paint, cx, cy - 4, 48, 44, [
      'rgba(255,248,224,0.44)',
      'rgba(146,228,250,0.22)',
      'rgba(236,154,218,0.10)',
    ], { blend: 'lighter' });
  }
}

function render() {
  layer.width = map.w * tile; layer.height = map.h * tile; glints = []; deck = map.deck;
  paint.imageSmoothingEnabled = false;
  const random = StreetGen.random(map.seed + ':wear:' + level);
  const wallLights = [];
  const propLights = [];
  for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) {
    const k = y * map.w + x, v = Math.floor(random() * 100000);
    if (map.cells[k] === StreetGen.WALL) wallArt(x, y, v, wallLights); else floorArt(x, y, v);
  }
  if (level === 3) domeStands();
  if (level === 3) mainStageBase();
  const sortedFixtures = map.fixtures.slice().sort((a, b) => a.y - b.y || a.x - b.x);
  sortedFixtures.forEach(p => fixture(p, propLights));
  paint.drawImage(stairs[0], map.upstairs.x * tile, map.upstairs.y * tile);
  if (level < 3) paint.drawImage(stairs[1], map.exit.x * tile, map.exit.y * tile);
  applyConcertLighting(wallLights, propLights);
  window.ENCORE_FULL_CANVAS = layer;
  window.ENCORE_CURRENT_MAP = map;
}

function show(point) {
  if (point) {
    const tilesW = 18, tilesH = 12;
    const sw = tilesW * tile, sh = tilesH * tile;
    const sx = Math.max(0, Math.min(layer.width - sw, Math.round((point.x + .5) * tile - sw / 2)));
    const sy = Math.max(0, Math.min(layer.height - sh, Math.round((point.y + .5) * tile - sh / 2)));
    crop = { x: sx, y: sy, scale: 2 };
    view.width = sw * 2; view.height = sh * 2;
    screen.imageSmoothingEnabled = false;
    screen.drawImage(layer, sx, sy, sw, sh, 0, 0, view.width, view.height);
    view.dataset.zoom = 'detail';
  } else {
    crop = { x: 0, y: 0, scale: 1 };
    view.width = layer.width; view.height = layer.height;
    screen.imageSmoothingEnabled = false;
    screen.drawImage(layer, 0, 0);
    view.dataset.zoom = 'all';
  }
}

const seed = document.querySelector('#seed'), stageButton = document.querySelector('#stage');
function generate() {
  seed.value = seed.value.trim() || 'encore-01';
  map = Encore.generate(seed.value, level);
  render();
  show(null);
  for (const btn of document.querySelectorAll('[data-floor]')) btn.setAttribute('aria-pressed', String(Number(btn.dataset.floor) === level));
  stageButton.hidden = level !== 3;
  const forgeCnt = Object.keys(window.ENCORE_FORGE_LOADED_MAP || {}).length;
  const modeTag = window.ENCORE_FORGE_ENABLED === false
    ? '코드 폴백'
    : `gpt-6.3-astra 순정 1× ${forgeCnt}/${(window.ENCORE_FORGE_NAMES || []).length}종`;
  const sub = [
    '1층 부서진 앙코르 아레나 · LED 런웨이',
    '2층 부서진 앙코르 아레나 · 노출된 배선과 신호 왜곡',
    '3층 피날레 메인 스테이지 (Zot:5 대응) · 양날개 런웨이 & 피날레 오브',
  ][level - 1];
  document.querySelector('#status').textContent =
    `끝나지 않는 앙코르 (돌죽 조트 왕국 / Zot 대응) · ${sub} · ${modeTag} · 지도 클릭으로 2배 확대`;
}

async function init() {
  await Promise.all([
    ...stairs.map(im => im.decode()),
    typeof loadEncoreForgeSprites === 'function' ? loadEncoreForgeSprites() : Promise.resolve({}),
  ]);
  const query = new URLSearchParams(location.search);
  if (query.get('seed')) seed.value = query.get('seed').slice(0, seed.maxLength);
  if (query.get('floor')) level = Math.max(1, Math.min(3, Number(query.get('floor')) || 1));

  window.ENCORE_PREVIEW_API = {
    renderFloor(targetSeed, targetLevel) {
      const prevMap = map, prevLevel = level;
      level = Math.max(1, Math.min(3, Number(targetLevel) || 1));
      map = Encore.generate(targetSeed, level);
      render();
      const snap = document.createElement('canvas');
      snap.width = layer.width; snap.height = layer.height;
      snap.getContext('2d').drawImage(layer, 0, 0);
      const built = map;
      map = prevMap; level = prevLevel;
      return { source: snap, map: built };
    },
  };

  generate();
  if (query.get('view') === 'stage' && level === 3) show(Encore.core);

  document.querySelector('form').onsubmit = e => { e.preventDefault(); generate(); };
  document.querySelector('#random').onclick = () => { seed.value = 'encore-' + Math.floor(Math.random() * 1e9); generate(); };
  for (const btn of document.querySelectorAll('[data-floor]')) btn.onclick = () => { level = Number(btn.dataset.floor); generate(); };
  document.querySelector('#overview').onclick = () => show(null);
  stageButton.onclick = () => show(Encore.core);
  view.onclick = e => {
    if (view.dataset.zoom === 'detail') { show(null); return; }
    const b = view.getBoundingClientRect();
    show({ x: Math.floor((e.clientX - b.left) * map.w / b.width), y: Math.floor((e.clientY - b.top) * map.h / b.height) });
  };
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => {
    if (document.hidden) return;
    blink = (blink + 1) % 5;
    const sc = crop.scale || 1;
    for (const g of glints) {
      const x = (g.x - crop.x) * sc, y = (g.y - crop.y) * sc;
      if (x < 0 || y < 0 || x >= view.width || y >= view.height) continue;
      screen.fillStyle = g.phase === blink ? '#605970' : g.ink;
      screen.fillRect(x, y, sc, 3 * sc);
    }
  }, 850);
  window.ENCORE_PREVIEW_READY = true;
}

init().catch(e => { document.querySelector('#status').textContent = '지도 생성 실패 · ' + e.message; console.error(e); });
