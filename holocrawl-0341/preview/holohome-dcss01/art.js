// HoloHome (Floor 1 Guaranteed 15x12 Fixed Facility) — Authentic DCSS 32x32 Pixel-Art Renderer
// Faithfully modeled after Hololive DREAMS (Holo-dori) HoloHome interior & exterior references:
// - Signature 3-tile classical ivory arch portico entrance (96x48px) with Holo-cyan triangle emblem,
//   navy-gold "HOLO HOME" pediment, paired mint-green arched windows & D-1 folding cedar double doors
// - 16-variant non-repeating warm cream-ivory veined marble lobby floor (RandomFloor 4x4 mixer + Wear110 scuffs)
// - Crimson-gold half-circle welcome rug directly inside the main entrance
// - Center lobby: Woven turquoise-teal carpet + facing sapphire sofas & wooden lounge table
// - North gallery: Tall arched windows, "なかよくしろ" green plaque, twin turquoise-carpeted grand stair wings
//   flanking the central alcove & dedicated Floor 2 descending stairwell
// - West wing: Twin mahogany bookcase, round white cafe table + yellow bench, and raised Japanese tatami
//   seating platform with Kotatsu / Shogi low table & cushions
// - East wing: Mint-framed Holomem sticky-note blackboard, round teal mat with widescreen Holo-TV +
//   Sakura-pink mini-fridge & microwave + facing sapphire TV sofa, brass umbrella stand & globe floor lamps

function hhHash(x, y, salt = 0) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(salt | 0, 2246822519)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function hhRng(seedInt) {
  let s = (seedInt >>> 0) || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 360-degree independent micro-wear fracture helper (Wear110 standard)
function drawHoloHomeCrack(p, rand, startX, startY, len, clipX, clipY, clipW, clipH, color, hiColor) {
  const angle = rand() * Math.PI * 2;
  let fx = startX;
  let fy = startY;
  let dx = Math.cos(angle);
  let dy = Math.sin(angle);
  for (let i = 0; i < len; i++) {
    const ix = Math.round(fx);
    const iy = Math.round(fy);
    if (ix >= clipX && ix < clipX + clipW && iy >= clipY && iy < clipY + clipH) {
      p(color, ix, iy, 1, 1);
      if (hiColor && i % 3 === 0 && iy + 1 < clipY + clipH) p(hiColor, ix, iy + 1, 1, 1);
    }
    if (rand() < 0.34) {
      const turn = (rand() - 0.5) * 1.1;
      const c = Math.cos(turn);
      const s = Math.sin(turn);
      const ndx = dx * c - dy * s;
      const ndy = dx * s + dy * c;
      dx = ndx;
      dy = ndy;
    }
    fx += dx;
    fy += dy;
  }
}

// 16-variant non-repeating warm cream-ivory veined marble lobby floor (4 base stone slabs x 4 rotations)
// Calm warm-grey-ivory value so furniture, rugs, monsters, and items pop cleanly!
const HOLOHOME_FLOOR_CACHE = [];
function getHoloHomeMarbleVariant(variantIdx) {
  if (HOLOHOME_FLOOR_CACHE[variantIdx]) return HOLOHOME_FLOOR_CACHE[variantIdx];
  const baseIdx = variantIdx & 3;
  const rot = (variantIdx >> 2) & 3;
  const baseCanvas = document.createElement('canvas');
  baseCanvas.width = 32;
  baseCanvas.height = 32;
  const ctx = baseCanvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

  // Soft muted warm-ivory limestone / marble lobby palette (DCSS readable mid-tone, not blinding white)
  const slabs = ['#beb8aa', '#b8b2a4', '#c4beb0', '#b3ada0'];
  p('#948e81', 0, 0, 32, 32);

  if (baseIdx === 0) {
    // 2x2 warm marble tiles with subtle veining
    const q = [
      [0, 0, 15, 15, slabs[0]],
      [16, 0, 15, 15, slabs[2]],
      [0, 16, 15, 15, slabs[1]],
      [16, 16, 15, 15, slabs[3]],
    ];
    for (const [x, y, w, h, col] of q) {
      p(col, x, y, w, h);
      p('#cfc9bb', x, y, w, 1);
      p('#cfc9bb', x, y, 1, h);
    }
    // Delicate low-contrast marble vein wisps
    p('#a8a294', 4, 5, 5, 1);
    p('#a8a294', 8, 6, 4, 1);
    p('#a8a294', 20, 22, 6, 1);
    p('#a8a294', 25, 23, 3, 1);
  } else if (baseIdx === 1) {
    // Large offset lobby slab + small border stone
    p(slabs[2], 0, 0, 21, 19);
    p('#d1cbbd', 0, 0, 21, 1);
    p(slabs[1], 22, 0, 9, 19);
    p('#ccc6b8', 22, 0, 9, 1);
    p(slabs[0], 0, 20, 11, 11);
    p('#ccc6b8', 0, 20, 11, 1);
    p(slabs[3], 12, 20, 19, 11);
    p('#c7c1b3', 12, 20, 19, 1);
    p('#a6a092', 6, 9, 7, 1);
    p('#a6a092', 12, 10, 5, 1);
    p('#a6a092', 17, 25, 6, 1);
  } else if (baseIdx === 2) {
    // Staggered horizontal marble blocks
    p(slabs[1], 0, 0, 13, 15);
    p(slabs[0], 14, 0, 17, 15);
    p(slabs[2], 0, 16, 22, 15);
    p(slabs[3], 23, 16, 8, 15);
    p('#cfc9bb', 0, 0, 13, 1);
    p('#cfc9bb', 14, 0, 17, 1);
    p('#d1cbbd', 0, 16, 22, 1);
    p('#c7c1b3', 23, 16, 8, 1);
    p('#a8a294', 18, 7, 6, 1);
    p('#a8a294', 5, 22, 8, 1);
    p('#a8a294', 12, 23, 4, 1);
  } else {
    // Wide foyer marble slab with subtle diagonal mineral vein
    p(slabs[0], 0, 0, 31, 15);
    p('#d1cbbd', 0, 0, 31, 1);
    p(slabs[2], 0, 16, 15, 15);
    p('#d1cbbd', 0, 16, 15, 1);
    p(slabs[1], 16, 16, 15, 15);
    p('#ccc6b8', 16, 16, 15, 1);
    p('#a6a092', 9, 6, 5, 1);
    p('#a6a092', 13, 7, 6, 1);
    p('#a6a092', 18, 8, 4, 1);
    p('#a6a092', 4, 24, 5, 1);
  }

  const out = document.createElement('canvas');
  out.width = 32;
  out.height = 32;
  const octx = out.getContext('2d');
  octx.imageSmoothingEnabled = false;
  octx.save();
  octx.translate(16, 16);
  octx.rotate((rot * Math.PI) / 2);
  octx.drawImage(baseCanvas, -16, -16);
  octx.restore();
  HOLOHOME_FLOOR_CACHE[variantIdx] = out;
  return out;
}

function drawHoloHomeInteriorFloor(ctx, gx, gy, lx, ly, home) {
  const left = gx * 32;
  const top = gy * 32;
  const v = hhHash(gx, gy, 41) & 15;
  ctx.drawImage(getHoloHomeMarbleVariant(v), left, top);

  // Subtle Wear110 hairline marble fracture / scuff
  const r = hhRng(hhHash(gx, gy, 97));
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  if (r() < 0.22) {
    drawHoloHomeCrack(p, r, 4 + Math.floor(r() * 24), 4 + Math.floor(r() * 24), 5 + Math.floor(r() * 6), 1, 1, 30, 30, '#78726688', '#e0dbd066');
  }
  // Dynamic wall-neighbor ambient drop shadows (works on ANY non-rectangular room silhouette!)
  const isW = (x, y) => {
    if (!home || !home.shape) return y === 0 || x === 0 || x === 14;
    if (x < 0 || y < 0 || x >= home.w || y >= home.h) return false;
    return home.shape[y][x] === 'W';
  };
  if (isW(lx, ly - 1)) {
    p('#0c111744', 0, 0, 32, 4);
    p('#0c11171e', 0, 4, 32, 3);
  }
  if (isW(lx - 1, ly)) p('#0c111724', 0, 0, 3, 32);
  if (isW(lx + 1, ly)) p('#0c111724', 29, 0, 3, 32);
}

// Real Hololive DREAMS Floor Zones:
// 1. Center Turquoise-Teal Lounge Carpet (lx=5..9, ly=4..8)
// 2. Crimson-Red & Gold Semicircular Entrance Welcome Rug (lx=6..8, ly=10)
// 3. West Raised Japanese Tatami Seating Platform (lx=1..3, ly=6..8, walkable!)
// 4. East Round Turquoise TV Lounge Rug (lx=11..13, ly=4..7)
// 5. North Alcove Teal Stair Landing Mat (lx=6..8, ly=1..2)
function drawHoloHomeZones(ctx, hx, hy) {
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

  // 1. North Central Alcove Teal Mat under "なかよくしろ" & Dedicated 2F Stairwell (lx=6..8, ly=1..2)
  const ax = (hx + 6) * 32 + 2;
  const ay = (hy + 1) * 32 + 2;
  const aw = 3 * 32 - 4;
  const ah = 2 * 32 - 4;
  p('#325457', ax, ay, aw, ah);
  p('#528587', ax + 1, ay + 1, aw - 2, ah - 2);
  p('#d6c696', ax + 3, ay + 3, aw - 6, 1);
  p('#d6c696', ax + 3, ay + ah - 4, aw - 6, 1);
  p('#d6c696', ax + 3, ay + 3, 1, ah - 6);
  p('#d6c696', ax + aw - 4, ay + 3, 1, ah - 6);

  // 2. Center Lobby Woven Turquoise-Teal Lounge Carpet (lx=5..9, ly=4..8 -> centered right in the middle of the hall!)
  const rx = (hx + 5) * 32 + 6;
  const ry = (hy + 4) * 32 - 2;
  const rw = 5 * 32 - 12;
  const rh = 5 * 32 + 4;
  p('#0c111738', rx + 1, ry + 2, rw, rh);
  p('#2b5254', rx, ry, rw, rh);
  p('#4c8788', rx + 1, ry + 1, rw - 2, rh - 2);
  // Cream-gold ornamental border frame (matching lobby.jpg turquoise rug!)
  p('#e6d9b3', rx + 4, ry + 4, rw - 8, 2);
  p('#e6d9b3', rx + 4, ry + rh - 6, rw - 8, 2);
  p('#e6d9b3', rx + 4, ry + 4, 2, rh - 8);
  p('#e6d9b3', rx + rw - 6, ry + 4, 2, rh - 8);
  p('#3a6e70', rx + 6, ry + 6, rw - 12, rh - 12);
  p('#5ba0a1', rx + 7, ry + 7, rw - 14, rh - 14);
  // Subtle woven diamond center medallion & textile lines
  for (let y = ry + 10; y < ry + rh - 10; y += 5) {
    p('#4c878877', rx + 10, y, rw - 20, 1);
  }
  // Delicate fringes on left & right edges
  for (let fy = ry + 3; fy < ry + rh - 3; fy += 3) {
    p('#ded3b6', rx - 2, fy, 2, 1);
    p('#ded3b6', rx + rw, fy, 2, 1);
  }

  // 3. West Raised Japanese Tatami Seating Platform (lx=1..3, ly=6..8 -> 96x96px walkable raised deck!)
  const tx = (hx + 1) * 32 + 1;
  const ty = (hy + 6) * 32 + 1;
  const tw = 3 * 32 - 2;
  const th = 3 * 32 - 2;
  // Wooden step drop shadow & raised cedar curb frame (matching lounge.jpg & opposite.jpg!)
  p('#0c111755', tx + 2, ty + th, tw, 4);
  p('#0c111744', tx + tw, ty + 2, 3, th);
  p('#0c1117', tx, ty, tw, th);
  // Warm raised cedar wood perimeter step border (3px top/sides, 5px stepped front lip!)
  p('#b58250', tx + 1, ty + 1, tw - 2, th - 2);
  p('#d6a46e', tx + 1, ty + 1, tw - 2, 2);
  p('#7a512c', tx + 1, ty + th - 5, tw - 2, 4);
  p('#5c3b1e', tx + 1, ty + th - 2, tw - 2, 1);
  // Woven sage-green tatami mats inside (3 classic tatami panels with dark-green heri cloth borders)
  const ix = tx + 4;
  const iy = ty + 4;
  const iw = tw - 8;
  const ih = th - 10;
  p('#3b543b', ix, iy, iw, ih);
  const mats = [
    [ix + 1, iy + 1, iw - 2, 26],
    [ix + 1, iy + 29, 41, ih - 30],
    [ix + 44, iy + 29, iw - 45, ih - 30],
  ];
  for (const [mx, my, mw, mh] of mats) {
    p('#6b8559', mx, my, mw, mh);
    p('#7c9968', mx, my, mw, 2);
    for (let ry2 = my + 3; ry2 < my + mh - 1; ry2 += 3) {
      p('#5e754d88', mx + 1, ry2, mw - 2, 1);
    }
  }
  // Cute tiny pair of pink slippers resting by the front wooden step (from lounge.jpg!)
  p('#0c1117', tx + tw - 18, ty + th + 1, 5, 3);
  p('#f08cb4', tx + tw - 17, ty + th + 1, 3, 2);
  p('#0c1117', tx + tw - 11, ty + th + 1, 5, 3);
  p('#f08cb4', tx + tw - 10, ty + th + 1, 3, 2);

  // 4. East Round Turquoise TV Corner Rug centered cleanly under tv-corner & tv-sofa (lx=12..13, ly=4..6)
  const cx = (hx + 12) * 32 + 25;
  const cy = (hy + 5) * 32 + 22;
  const radX = 39;
  const radY = 46;
  for (let dy = -radY; dy <= radY; dy++) {
    const t = 1 - (dy * dy) / (radY * radY);
    if (t < 0) continue;
    const dx = Math.floor(Math.sqrt(t) * radX);
    p('#2b5254', cx - dx, cy + dy, dx * 2 + 1, 1);
    if (dx > 2 && Math.abs(dy) < radY - 2) {
      p('#4c8788', cx - dx + 2, cy + dy, (dx - 2) * 2 + 1, 1);
    }
    if (dx > 5 && Math.abs(dy) < radY - 5) {
      p('#dfd2ab', cx - dx + 4, cy + dy, (dx - 4) * 2 + 1, 1);
    }
    if (dx > 7 && Math.abs(dy) < radY - 7) {
      p('#5da3a4', cx - dx + 6, cy + dy, (dx - 6) * 2 + 1, 1);
    }
  }

  // 5. Iconic Crimson-Red & Gold Semicircular Welcome Rug directly inside South Arch Entrance (lx=6..8, ly=10)!
  const wcx = (hx + 7) * 32 + 16;
  const wcy = (hy + 11) * 32 - 2;
  const wrX = 42;
  const wrY = 30;
  for (let dy = -wrY; dy <= 0; dy++) {
    const t = 1 - (dy * dy) / (wrY * wrY);
    if (t < 0) continue;
    const dx = Math.floor(Math.sqrt(t) * wrX);
    p('#4a141c', wcx - dx, wcy + dy, dx * 2 + 1, 1);
    if (dx > 2 && dy > -wrY + 2) {
      p('#d9b65b', wcx - dx + 1, wcy + dy, (dx - 1) * 2 + 1, 1);
    }
    if (dx > 5 && dy > -wrY + 4) {
      p('#992434', wcx - dx + 4, wcy + dy, (dx - 4) * 2 + 1, 1);
    }
    if (dx > 7 && dy > -wrY + 6) {
      p('#b53143', wcx - dx + 6, wcy + dy, (dx - 6) * 2 + 1, 1);
    }
  }
  // Golden star/triangle emblem peek on red welcome mat (matches lounge.jpg / tv-corner.jpg!)
  p('#f0cf73', wcx - 5, wcy - 12, 10, 2);
  p('#f0cf73', wcx - 3, wcy - 14, 6, 6);
  p('#ffe89c', wcx - 1, wcy - 15, 2, 8);
}

// Warm Ivory Limestone / Stucco HoloHome 22px Front Wall (with automatic parapet border edges for stepped corners!)
function drawHoloHomeWallFront(ctx, gx, gy, lx, ly, isInterior, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };
  const openN = !edges || edges.openN !== false;
  const openW = Boolean(edges && edges.openW);
  const openE = Boolean(edges && edges.openE);

  // Top 10px: Limestone parapet roof slab (y=0..9)
  p('#1b2229', 0, 0, 32, 10);
  p('#232c35', 0, 0, 32, 10);
  if (openN) {
    p('#0c1117', 0, 0, 32, 1);
    p('#b8c2c7', 0, 1, 32, 2);
    p('#6f7b82', 0, 3, 32, 1);
  }
  if (openW) {
    p('#0c1117', 0, 0, 1, 10);
    p('#b8c2c7', 1, 0, 2, 10);
    p('#6f7b82', 3, 0, 1, 10);
  }
  if (openE) {
    p('#6f7b82', 28, 0, 1, 10);
    p('#b8c2c7', 29, 0, 2, 10);
    p('#0c1117', 31, 0, 1, 10);
  }

  // Classical Ivory Cornice Molding (y=10..13)
  p('#0c1117', 0, 10, 32, 1);
  p('#f2efe4', 0, 11, 32, 1);
  p('#dcd6c5', 0, 12, 32, 1);
  p('#a8a08e', 0, 13, 32, 1);

  // Main Ivory Stucco Face (y=14..25)
  p('#e6e0d0', 0, 14, 32, 12);
  p('#efeae0', 0, 14, 32, 2);
  p('#cfc8b6', 2, 16, 28, 8);
  p('#e2dccb', 3, 17, 26, 6);
  p('#c4bda9', 15, 14, 1, 12);

  // Baseboard / Plinth (y=26..31)
  if (isInterior) {
    p('#8f8878', 0, 26, 32, 1);
    p('#cfc8b6', 0, 27, 32, 3);
    p('#f2efe4', 0, 27, 32, 1);
    p('#756e60', 0, 30, 32, 1);
    p('#0c1117', 0, 31, 32, 1);
  } else {
    p('#948d7e', 0, 26, 32, 1);
    p('#bfb8a8', 0, 27, 32, 3);
    p('#7d776a', 0, 30, 32, 1);
    p('#0c1117', 0, 31, 32, 1);
  }
  // Crisp outer edge border on exposed stepped corner ends
  if (openW) p('#0c1117', 0, 10, 1, 22);
  if (openE) p('#0c1117', 31, 10, 1, 22);

  const r = hhRng(hhHash(gx, gy, 311));
  if (r() < 0.28) {
    drawHoloHomeCrack(p, r, 4 + Math.floor(r() * 24), 15 + Math.floor(r() * 9), 4 + Math.floor(r() * 5), 1, 13, 30, 13, '#8a827299', '#f5f2e977');
  }
}

// Bitmask-driven Sleek Slate Parapet Roof Cap for ANY non-rectangular stepped manor wall silhouette!
function drawHoloHomeWallRoofBitmask(ctx, gx, gy, edges) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, ww, hh) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, ww, hh); };
  const { openN, openS, openW, openE, diagNW, diagNE, diagSW, diagSE } = edges;

  p('#1b2229', 0, 0, 32, 32);
  p('#232c35', 2, 2, 28, 28);
  p('#1e262e', 5, 5, 22, 22);
  // Subtle roof joint seam
  p('#2c3742', 4, 0, 24, 1);

  if (openN) {
    p('#0c1117', 0, 0, 32, 1);
    p('#cfd8dc', 0, 1, 32, 2);
    p('#6f7b82', 0, 3, 32, 1);
  }
  if (openS) {
    p('#6f7b82', 0, 28, 32, 1);
    p('#b8c2c7', 0, 29, 32, 2);
    p('#0c1117', 0, 31, 32, 1);
  }
  if (openW) {
    p('#0c1117', 0, 0, 1, 32);
    p('#b8c2c7', 1, 0, 2, 32);
    p('#6f7b82', 3, 0, 1, 32);
  }
  if (openE) {
    p('#6f7b82', 28, 0, 1, 32);
    p('#b8c2c7', 29, 0, 2, 32);
    p('#0c1117', 31, 0, 1, 32);
  }
  // Crisp inner-corner coping dots where stepped L-corners meet open space diagonally!
  if (!openN && !openW && diagNW) { p('#b8c2c7', 0, 0, 3, 3); p('#0c1117', 0, 0, 1, 1); }
  if (!openN && !openE && diagNE) { p('#b8c2c7', 29, 0, 3, 3); p('#0c1117', 31, 0, 1, 1); }
  if (!openS && !openW && diagSW) { p('#b8c2c7', 0, 29, 3, 3); p('#0c1117', 0, 31, 1, 1); }
  if (!openS && !openE && diagSE) { p('#b8c2c7', 29, 29, 3, 3); p('#0c1117', 31, 31, 1, 1); }
}

// Mint-framed sash window (bright arched-top hall windows matching exterior.png & lobby.jpg!)
function drawHoloHomeWindow(ctx, gx, gy, arched = false) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };

  p('#0c111744', 5, 27, 22, 2);
  if (arched) {
    p('#0c1117', 8, 9, 16, 3);
    p('#0c1117', 6, 11, 20, 2);
    p('#0c1117', 5, 12, 22, 15);
    p('#4c9e8d', 9, 10, 14, 2);
    p('#7fd4c2', 7, 11, 18, 2);
    p('#4c9e8d', 6, 13, 20, 13);
  } else {
    p('#0c1117', 5, 11, 22, 16);
    p('#4c9e8d', 6, 12, 20, 14);
    p('#7fd4c2', 6, 12, 19, 2);
  }
  p('#2d6b60', 6, 24, 20, 2);
  const panes = [[8, 14], [17, 14], [8, 20], [17, 20]];
  for (const [px, py] of panes) {
    p('#294f6b', px, py, 7, 4);
    p('#6ab5d9', px, py, 6, 3);
    p('#b5ecff', px + 1, py, 3, 2);
    p('#ffffff', px + 1, py, 1, 1);
  }
  p('#4c9e8d', 15, 14, 2, 10);
  p('#7fd4c2', 15, 14, 1, 10);
  p('#4c9e8d', 8, 18, 16, 2);
  p('#7fd4c2', 8, 18, 16, 1);
  p('#0c1117', 4, 26, 24, 3);
  p('#f2efe4', 5, 27, 22, 1);
  p('#b8b09e', 5, 28, 22, 1);
}

// Warm brass wall sconce lantern (twin-lamp bracket matching lounge.jpg & tv-corner.jpg!)
function drawHoloHomeWallSconce(ctx, gx, gy) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };

  p('#ffe08a24', 7, 11, 18, 15);
  p('#ffe08a38', 9, 13, 14, 11);
  p('#0c1117', 11, 13, 10, 12);
  p('#8a6830', 12, 14, 8, 10);
  p('#d4ad59', 12, 14, 7, 2);
  p('#f5bd4e', 13, 16, 6, 6);
  p('#ffe89c', 14, 17, 4, 4);
  p('#ffffff', 15, 17, 2, 2);
  p('#59421d', 14, 24, 4, 2);
}

// Iconic "なかよくしろ" Balcony Crest Plaque centered on North Wall above the central alcove (3-tile span x=6..8, y=0)
function drawHoloHomeNakayokuPlaque(ctx, gx, gy) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };

  // Ivory classical balcony rail trim across all 3 tiles
  p('#0c1117', 2, 10, 92, 19);
  p('#ebe6d8', 3, 11, 90, 17);
  p('#f7f4eb', 4, 11, 88, 2);
  p('#cfc8b6', 3, 25, 90, 3);

  // Cute Holomem mascot stickers flanking the plaque (orange bear left, pink sakura right — matching lobby.jpg!)
  p('#0c1117', 8, 14, 10, 10);
  p('#e89448', 9, 15, 8, 8);
  p('#ffd68a', 11, 17, 4, 4);
  p('#0c1117', 78, 14, 10, 10);
  p('#e878a8', 79, 15, 8, 8);
  p('#ffd0e4', 81, 17, 4, 4);

  // Central iconic dark-green wood framed "なかよくしろ" plaque (x=22..73, y=13..25)
  p('#0c1117', 21, 12, 54, 14);
  p('#7a5334', 22, 13, 52, 12);
  p('#b58250', 23, 13, 50, 1);
  p('#26473b', 24, 15, 48, 8);
  p('#325c4c', 25, 16, 46, 6);
  // Crisp golden-cream pixel calligraphy strokes evoking "なかよくしろ"
  const strokes = [
    [28, 17, 5, 1], [30, 16, 1, 5], [29, 20, 3, 1],
    [36, 17, 4, 1], [38, 16, 1, 5], [41, 18, 1, 3],
    [45, 17, 4, 1], [46, 16, 1, 5], [45, 20, 4, 1],
    [52, 16, 2, 2], [51, 18, 2, 2], [52, 20, 2, 1],
    [57, 16, 1, 5], [58, 20, 3, 1],
    [64, 17, 4, 1], [67, 18, 1, 2], [64, 20, 3, 1],
  ];
  for (const [sx, sy, sw, sh] of strokes) p('#f5eed8', sx, sy, sw, sh);
}

// SIGNATURE 3-TILE CLASSICAL IVORY ARCH PORTICO ENTRANCE (96x48px, anchored at (hx+6, hy+11))
function drawHoloHomePortico(ctx, gx, gy, doorsOpen) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };

  p('#0c111766', 1, 31, 94, 3);

  // Main raised classical ivory facade body
  p('#0c1117', 1, -9, 94, 41);
  p('#ebe6d8', 2, -8, 92, 39);
  p('#f7f4eb', 3, -8, 90, 3);
  p('#d6cfc0', 2, 25, 92, 5);
  p('#9e9788', 2, 29, 92, 2);

  // Stepped classical cornice molding
  p('#0c1117', 0, -12, 96, 5);
  p('#f7f4eb', 1, -11, 94, 2);
  p('#cfc8b8', 1, -9, 94, 1);

  // Elevated central pediment crown
  p('#0c1117', 26, -15, 44, 5);
  p('#f7f4eb', 27, -14, 42, 3);
  p('#d6cfc0', 27, -11, 42, 1);

  // Iconic glowing Holo-Cyan Play Triangle Emblem at crown center!
  p('#4cc8ec33', 41, -19, 14, 12);
  p('#0c1117', 44, -17, 2, 9);
  p('#0c1117', 46, -16, 2, 7);
  p('#0c1117', 48, -15, 2, 5);
  p('#0c1117', 50, -14, 2, 3);
  p('#38b5e0', 45, -16, 1, 7);
  p('#5ce6f5', 46, -15, 2, 5);
  p('#b8f7ff', 48, -14, 2, 3);
  p('#ffffff', 46, -14, 1, 2);

  for (const wy of [-3, 21]) {
    p('#cfc8b8', 3, wy, 26, 1);
    p('#cfc8b8', 67, wy, 26, 1);
  }

  // Paired Arched Mint-Green Sash Windows
  for (const wx of [7, 71]) {
    p('#0c1117', wx + 3, -3, 12, 2);
    p('#0c1117', wx + 1, -1, 16, 2);
    p('#0c1117', wx, 1, 18, 17);
    p('#4c9e8d', wx + 4, -2, 10, 2);
    p('#7fd4c2', wx + 2, 0, 14, 2);
    p('#4c9e8d', wx + 1, 2, 16, 15);
    p('#2b5270', wx + 3, 2, 5, 6);
    p('#5fa3c7', wx + 3, 2, 4, 5);
    p('#a8e8fa', wx + 4, 2, 2, 2);
    p('#2b5270', wx + 10, 2, 5, 6);
    p('#5fa3c7', wx + 10, 2, 4, 5);
    p('#a8e8fa', wx + 11, 2, 2, 2);
    p('#2b5270', wx + 3, 10, 5, 5);
    p('#5fa3c7', wx + 3, 10, 4, 4);
    p('#2b5270', wx + 10, 10, 5, 5);
    p('#5fa3c7', wx + 10, 10, 4, 4);
    p('#7fd4c2', wx + 8, 1, 2, 15);
    p('#7fd4c2', wx + 2, 8, 14, 2);
    p('#0c1117', wx - 1, 18, 20, 3);
    p('#f7f4eb', wx, 19, 18, 1);
  }

  // Classical Fluted Pilasters
  for (const px of [28, 61]) {
    p('#0c1117', px, -5, 7, 36);
    p('#f2efe4', px + 1, -4, 5, 34);
    p('#cfc8b8', px + 2, -2, 1, 28);
    p('#cfc8b8', px + 4, -2, 1, 28);
    p('#0c1117', px - 1, -6, 9, 3);
    p('#f7f4eb', px, -5, 7, 1);
    p('#0c1117', px - 1, 27, 9, 4);
    p('#d6cfc0', px, 28, 7, 2);
  }

  // Arched Navy-Blue & Gold "HOLO HOME" Transom Plaque
  p('#0c1117', 34, -9, 28, 2);
  p('#0c1117', 31, -7, 34, 9);
  p('#d4b468', 35, -8, 26, 2);
  p('#d4b468', 32, -6, 32, 7);
  p('#1e3154', 36, -7, 24, 2);
  p('#27406e', 33, -5, 30, 5);
  p('#f5dc93', 38, -4, 2, 3);
  p('#f5dc93', 41, -4, 3, 1);
  p('#f5dc93', 41, -2, 3, 1);
  p('#f5dc93', 45, -4, 2, 3);
  p('#5ce6f5', 48, -4, 2, 3);
  p('#f5dc93', 51, -4, 2, 3);
  p('#f5dc93', 54, -4, 3, 1);
  p('#f5dc93', 54, -2, 3, 1);
  p('#f5dc93', 58, -4, 2, 3);

  // Central Arched Door Opening
  if (!doorsOpen) {
    p('#0c1117', 35, 2, 26, 29);
    for (const lx of [36, 49]) {
      p('#6e482b', lx, 3, 11, 27);
      p('#8f5f3a', lx + 1, 4, 9, 25);
      p('#b07a4d', lx + 1, 4, 8, 2);
      p('#4f321c', lx + 2, 7, 7, 9);
      p('#7a5030', lx + 3, 8, 5, 7);
      p('#d4b468', lx + 3, 8, 5, 1);
      p('#4f321c', lx + 2, 18, 7, 9);
      p('#7a5030', lx + 3, 19, 5, 7);
    }
    p('#1a120c', 47, 3, 2, 27);
    p('#f0ca6e', 45, 16, 2, 3);
    p('#f0ca6e', 49, 16, 2, 3);
    p('#b8b09e', 35, 30, 26, 1);
  } else {
    // OPEN: Red welcome rug & warm marble threshold peeking out + D-1 ceiling shadow & folded cedar leaves!
    p('#b53143', 35, 2, 26, 24);
    p('#d9b65b', 35, 26, 26, 2);
    p('#beb8aa', 35, 28, 26, 4);
    p('#0c1117dd', 35, 2, 26, 3);
    p('#0c111777', 35, 5, 26, 3);
    p('#0c1117', 35, 2, 5, 29);
    p('#8f5f3a', 36, 3, 3, 27);
    p('#b07a4d', 36, 3, 1, 27);
    p('#f0ca6e', 38, 16, 1, 2);
    p('#0c1117', 56, 2, 5, 29);
    p('#8f5f3a', 57, 3, 3, 27);
    p('#593820', 59, 3, 1, 27);
    p('#f0ca6e', 57, 16, 1, 2);
  }
}

// Dedicated Floor 2 Downstairs Stairwell inside HoloHome (walkable 32x32 architectural descending stair)
function drawHoloHomeDownstair(ctx, gx, gy) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };

  p('#0c111788', 1, 3, 30, 29);
  p('#0c1117', 2, 2, 28, 28);
  p('#ebe6d8', 3, 3, 26, 26);
  p('#f7f4eb', 3, 3, 25, 2);
  p('#9e9788', 3, 27, 26, 2);
  for (const [bx, by] of [[3, 3], [26, 3], [3, 26], [26, 26]]) {
    p('#d4ad59', bx, by, 3, 3);
    p('#ffe794', bx, by, 2, 1);
  }
  p('#0c1117', 6, 6, 20, 20);
  p('#111824', 7, 7, 18, 18);
  const steps = [
    { y: 7, x: 7, w: 18, h: 3, hi: '#a3b5c4', mid: '#6e8294' },
    { y: 11, x: 9, w: 16, h: 3, hi: '#879bab', mid: '#56697a' },
    { y: 15, x: 11, w: 14, h: 3, hi: '#6a7f91', mid: '#3f5161' },
    { y: 19, x: 13, w: 12, h: 3, hi: '#4c6073', mid: '#2b3947' },
    { y: 23, x: 15, w: 10, h: 2, hi: '#344557', mid: '#1c2633' },
  ];
  for (const s of steps) {
    p(s.hi, s.x, s.y, s.w, 1);
    p(s.mid, s.x, s.y + 1, s.w, s.h - 1);
    p('#0c1117', s.x, s.y + s.h, s.w, 1);
  }
  p('#5ce6f5', 14, 4, 4, 1);
}

// Unified Hand-Coded DCSS 32x32 Interior Furniture Props (matching real Hololive DREAMS HoloHome!)
function drawHoloHomeProp(ctx, kind, gx, gy, spanW = 1) {
  const left = gx * 32;
  const top = gy * 32;
  const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + x, top + y, w, h); };

  if (kind === 'grand-stair-left' || kind === 'grand-stair-right') {
    // 2x1 footprint (64px wide x 38px tall): Crisp DCSS decorative grand staircase wing sweeping up cleanly to north balcony!
    const flip = kind === 'grand-stair-right';
    const px = (c, x, y, w, h) => p(c, flip ? 64 - x - w : x, y, w, h);

    px('#0c111755', 2, 27, 60, 4);
    // Stepped ivory staircase base rising neatly to the balcony plinth (y=-6..29, zero window overlap!)
    px('#0c1117', 2, 10, 60, 20);
    px('#0c1117', 16, 3, 46, 9);
    px('#0c1117', 34, -4, 28, 9);
    px('#0c1117', 46, -7, 16, 5);

    px('#e6e0d0', 3, 11, 58, 18);
    px('#d6cfc0', 3, 25, 58, 4);
    px('#e6e0d0', 17, 4, 44, 10);
    px('#e6e0d0', 35, -3, 26, 9);

    // 5 crisp ascending turquoise-teal carpeted steps
    const stepCoords = [
      { x: 5, y: 23, w: 18, h: 5 },
      { x: 14, y: 18, w: 20, h: 5 },
      { x: 24, y: 13, w: 20, h: 5 },
      { x: 34, y: 8, w: 20, h: 5 },
      { x: 44, y: 3, w: 16, h: 5 },
    ];
    for (const s of stepCoords) {
      px('#f7f4eb', s.x, s.y, s.w, 2);
      px('#4c8788', s.x + 2, s.y + 1, s.w - 4, 3);
      px('#7fd4c2', s.x + 2, s.y + 1, s.w - 4, 1);
      px('#2b5254', s.x + 2, s.y + 4, s.w - 4, 1);
    }

    // Sweeping golden-wood handrail & ivory balusters
    for (let i = 0; i < 6; i++) {
      const bx = 6 + i * 9;
      const by = 16 - i * 3;
      px('#0c1117', bx, by, 4, 8);
      px('#f2efe4', bx + 1, by + 1, 2, 6);
      px('#0c1117', bx - 2, by - 3, 12, 4);
      px('#9c6838', bx - 1, by - 2, 10, 2);
      px('#e6be6a', bx, by - 2, 8, 1);
    }
    // Golden orb newel post at foot of stairs
    px('#0c1117', 2, 14, 8, 16);
    px('#ebe6d8', 3, 17, 6, 12);
    px('#d4ad59', 3, 15, 6, 4);
    px('#ffe89c', 4, 15, 3, 2);
  } else if (kind === 'blackboard') {
    // 2x1 footprint (64px wide x 46px tall): Iconic Mint-Green Framed Holomem Sticky-Note Blackboard (lobby.jpg right-back!)
    p('#0c111755', 4, 27, 56, 4);
    // Wooden easel stand legs
    for (const lx of [10, 49]) {
      p('#0c1117', lx, 22, 5, 8);
      p('#8f5f3a', lx + 1, 23, 3, 6);
    }
    // Mint-teal rounded-corner frame with tiny Holo-triangle crest on top!
    p('#0c1117', 28, -16, 8, 5);
    p('#5ce6f5', 30, -15, 4, 3);
    p('#0c1117', 5, -12, 54, 36);
    p('#4c9e8d', 6, -11, 52, 34);
    p('#7fd4c2', 7, -11, 50, 2);
    p('#2d6b60', 6, 20, 52, 3);
    // Deep slate chalkboard surface
    p('#0c1117', 9, -8, 46, 26);
    p('#1b2b2c', 10, -7, 44, 24);
    p('#233839', 11, -6, 42, 22);
    // Colorful Holomem sticky notes pinned all over the board (matching lobby.jpg!)
    const notes = [
      [13, -4, 5, 6, '#f56c9e'], [20, -3, 6, 5, '#ffe066'], [28, -5, 5, 7, '#5ce6f5'],
      [36, -3, 6, 5, '#84e07c'], [44, -4, 6, 6, '#ff9852'],
      [15, 5, 6, 6, '#ffe066'], [23, 4, 5, 7, '#b28cff'], [31, 6, 6, 5, '#f56c9e'],
      [40, 4, 5, 6, '#5ce6f5'], [47, 7, 4, 5, '#ffffff'],
    ];
    for (const [nx, ny, nw, nh, col] of notes) {
      p('#0c111799', nx + 1, ny + 1, nw, nh);
      p(col, nx, ny, nw, nh);
      p('#ffffff66', nx, ny, nw, 1);
    }
    // Chalk tray & chalk sticks along bottom rim
    p('#d6cfc0', 14, 19, 36, 2);
    p('#ffffff', 18, 18, 4, 1);
    p('#f58cb8', 25, 18, 4, 1);
  } else if (kind === 'bookcase') {
    // 2x1 footprint (64px wide x 44px tall): Tall Mahogany Twin Bookcase (lounge.jpg & tv-corner.jpg!)
    p('#0c111766', 2, 27, 60, 4);
    p('#0c1117', 3, -14, 58, 44);
    p('#6b3f24', 4, -13, 56, 42);
    p('#9c623b', 4, -13, 55, 3);
    p('#bf8052', 5, -13, 46, 1);
    p('#472714', 57, -11, 3, 40);
    for (const bx of [6, 33]) {
      p('#26150c', bx, -8, 23, 24);
      const bookCols = ['#4cc8ec', '#e8689e', '#f0c446', '#66d18a', '#9c78f0', '#e85858', '#f2ede0'];
      for (let shelf = 0; shelf < 3; shelf++) {
        const sy = -7 + shelf * 8;
        p('#7d4c2c', bx, sy + 6, 23, 2);
        p('#a66a41', bx, sy + 6, 23, 1);
        for (let b = 0; b < 7; b++) {
          const bh = 4 + ((b * 3 + shelf + bx) % 3);
          const col = bookCols[(b + shelf * 2 + (bx > 10 ? 3 : 0)) % bookCols.length];
          p(col, bx + 1 + b * 3, sy + 6 - bh, 2, bh);
          p('#ffffff55', bx + 1 + b * 3, sy + 6 - bh, 1, 1);
        }
      }
      p('#4f2d18', bx, 18, 23, 10);
      p('#7d4c2c', bx + 1, 19, 10, 8);
      p('#7d4c2c', bx + 12, 19, 10, 8);
      p('#a66a41', bx + 2, 19, 8, 1);
      p('#a66a41', bx + 13, 19, 8, 1);
      p('#f0ca6e', bx + 9, 22, 1, 2);
      p('#f0ca6e', bx + 13, 22, 1, 2);
    }
    p('#7d4c2c', 29, -8, 4, 36);
    p('#a66a41', 30, -8, 1, 35);
  } else if (kind === 'cafe-table') {
    // 2x1 footprint (64px wide x 28px tall): Round White Cafe Table + Potted Plant + Yellow Bench Stool (lobby.jpg & lounge.jpg left!)
    p('#0c111755', 4, 24, 32, 5);
    // Pedestal legs
    p('#0c1117', 16, 17, 6, 10);
    p('#2b343d', 17, 18, 4, 8);
    // Round cream-white tabletop (x=4..35, y=4..20)
    p('#0c1117', 8, 4, 22, 17);
    p('#0c1117', 5, 6, 28, 13);
    p('#0c1117', 4, 8, 30, 9);
    p('#ebe6d8', 9, 5, 20, 14);
    p('#ebe6d8', 6, 7, 26, 10);
    p('#f7f4eb', 9, 5, 20, 5);
    p('#cfc8b6', 6, 16, 26, 2);
    // Small lush dark-pot tabletop plant (matching lounge.jpg & opposite.jpg!)
    p('#0c1117', 15, 0, 8, 10);
    p('#2d383d', 16, 5, 6, 4);
    p('#327d49', 16, 1, 6, 4);
    p('#7bd46e', 17, 1, 3, 2);
    // Book & cup on table
    p('#4cc8ec', 9, 11, 5, 3);
    p('#f2ede0', 25, 11, 3, 3);
    // Yellow-cushioned low bench right beside the round table (matching lobby.jpg left!)
    p('#0c111755', 38, 24, 22, 4);
    p('#0c1117', 40, 18, 3, 8);
    p('#0c1117', 55, 18, 3, 8);
    p('#cfc8b6', 41, 19, 1, 6);
    p('#cfc8b6', 56, 19, 1, 6);
    p('#0c1117', 38, 11, 22, 9);
    p('#e6a832', 39, 12, 20, 7);
    p('#ffd466', 40, 12, 18, 3);
    p('#b57c1c', 39, 17, 20, 2);
  } else if (kind === 'kotatsu') {
    // 2x1 footprint sitting cleanly inside the raised Tatami platform border (x=6..62)
    p('#0c111755', 14, 24, 38, 5);
    // Left & right green zabuton floor cushions tucked neatly inside the tatami mat frame
    for (const zx of [6, 52]) {
      p('#0c1117', zx, 13, 10, 11);
      p('#366b4c', zx + 1, 14, 8, 9);
      p('#54996e', zx + 2, 14, 6, 4);
      p('#234732', zx + 4, 17, 2, 2);
    }
    // Draped warm teal-green kotatsu futon blanket skirt
    p('#0c1117', 15, 9, 38, 18);
    p('#2b5c5e', 16, 11, 36, 15);
    p('#448587', 17, 11, 34, 11);
    p('#1e4244', 21, 16, 2, 9);
    p('#1e4244', 33, 17, 2, 8);
    p('#1e4244', 45, 16, 2, 9);
    // Warm square golden-oak tabletop (Shogi board + tea cup + mandarin bowl!)
    p('#0c1117', 19, 4, 30, 14);
    p('#c78d4e', 20, 5, 28, 11);
    p('#e6b373', 21, 5, 26, 4);
    p('#8f5d2c', 20, 15, 28, 2);
    p('#3b2414', 24, 8, 6, 4);
    p('#f2ede0', 33, 8, 3, 2);
    p('#1a1f24', 37, 9, 3, 2);
    p('#f59438', 42, 8, 3, 3);
  } else if (kind === 'tv-corner') {
    // 2x1 footprint (64px wide x 46px tall): Widescreen Holo-TV Console + Iconic Sakura-Pink Mini-Fridge & Black Microwave!
    p('#0c111766', 2, 27, 60, 4);
    p('#0c1117', 3, 9, 33, 21);
    p('#855632', 4, 10, 31, 19);
    p('#b57c4e', 4, 10, 30, 3);
    p('#d69c6b', 5, 10, 24, 1);
    p('#52321b', 4, 27, 31, 2);
    for (const dx of [6, 20]) {
      p('#472a16', dx, 15, 12, 10);
      p('#754a2a', dx + 1, 16, 10, 8);
      p('#a36c42', dx + 1, 16, 10, 1);
      p('#f0ca6e', dx + 4, 19, 4, 2);
    }
    // Widescreen Glowing Holo-Blue TV Monitor (matching lobby.jpg & tv-corner.jpg!)
    p('#0c1117', 16, 7, 8, 4);
    p('#475966', 17, 8, 6, 2);
    p('#0c1117', 5, -9, 30, 18);
    p('#24303b', 6, -8, 28, 16);
    p('#526675', 6, -8, 27, 1);
    p('#113554', 8, -6, 24, 12);
    p('#2874b5', 9, -5, 22, 10);
    p('#5ce6f5', 16, -3, 6, 6);
    p('#d6fbff', 18, -2, 3, 4);
    p('#7ed9f055', 9, 1, 22, 1);
    p('#54e0a8', 31, 6, 2, 1);

    // Sakura-Pink Mini-Fridge with pinned memo + Black Microwave on top!
    p('#0c1117', 37, -5, 24, 35);
    p('#e884a8', 38, -4, 22, 33);
    p('#ffbdd4', 39, -4, 16, 2);
    p('#ffbdd4', 38, -4, 2, 31);
    p('#b85478', 57, -3, 3, 32);
    p('#8f3b5b', 38, 27, 22, 2);
    p('#9c4466', 39, 5, 19, 1);
    p('#f2f7fa', 41, 8, 2, 10);
    p('#7a8f9c', 43, 8, 1, 10);
    p('#5e3244', 47, 8, 8, 9);
    p('#fff2b2', 48, 9, 6, 7);
    p('#d6b86b', 49, 12, 4, 1);
    p('#d6b86b', 49, 14, 3, 1);
    p('#4cc8ec', 50, 8, 2, 2);
    p('#0c1117', 39, -16, 20, 12);
    p('#384652', 40, -15, 18, 10);
    p('#6e8291', 40, -15, 17, 2);
    p('#121a21', 42, -12, 10, 6);
    p('#243847', 43, -11, 8, 4);
    p('#54e0a8', 54, -12, 3, 2);
    p('#c4d4de', 54, -9, 2, 2);
  } else if (kind === 'tv-sofa') {
    // 2x1 footprint (64px wide x 32px tall): Sapphire 2-seater sofa facing NORTH toward the TV (matching tv-corner.jpg!)
    p('#0c111766', 3, 25, 58, 5);
    for (const lx of [7, 53]) {
      p('#0c1117', lx, 24, 4, 5);
      p('#6e4427', lx + 1, 25, 2, 3);
    }
    p('#0c1117', 3, 2, 58, 24);
    p('#3859ad', 9, 3, 46, 6);
    p('#5c86de', 11, 3, 42, 3);
    p('#85acf5', 14, 4, 14, 1);
    p('#85acf5', 36, 4, 14, 1);
    p('#1c2f61', 31, 3, 2, 6);
    p('#243b78', 9, 9, 46, 14);
    p('#2d4991', 11, 10, 42, 11);
    p('#6e482b', 8, 23, 48, 2);
    for (const ax of [4, 51]) {
      p('#264082', ax + 1, 5, 7, 19);
      p('#4e75cc', ax + 2, 5, 5, 3);
    }
  } else if (kind === 'sofa-south') {
    // 3x1 footprint (96px wide x 34px tall): Front-facing deep sapphire plush tufted 3-seater sofa!
    p('#0c111766', 3, 26, 90, 5);
    for (const lx of [7, 85]) {
      p('#0c1117', lx, 25, 5, 5);
      p('#6e4427', lx + 1, 26, 3, 3);
    }
    p('#0c1117', 8, -2, 80, 16);
    p('#0c1117', 3, 6, 90, 21);
    p('#223873', 9, -1, 78, 15);
    p('#3354a3', 10, 0, 76, 11);
    p('#4f77cf', 12, 0, 72, 3);
    p('#759ce8', 15, 1, 20, 1);
    p('#759ce8', 41, 1, 14, 1);
    p('#759ce8', 61, 1, 20, 1);
    for (const bx of [35, 60]) p('#182854', bx, 0, 2, 13);
    for (const tx of [22, 47, 73]) {
      p('#142247', tx, 6, 2, 2);
      p('#6b93e0', tx, 5, 2, 1);
    }
    p('#1c2f61', 12, 13, 72, 10);
    for (let i = 0; i < 3; i++) {
      const cx = 13 + i * 24;
      p('#3b5eb5', cx, 14, 22, 8);
      p('#5b84db', cx + 1, 14, 20, 2);
      p('#264082', cx, 21, 22, 1);
    }
    p('#1b2b57', 8, 22, 80, 4);
    p('#2b4587', 10, 22, 76, 2);
    for (const ax of [4, 83]) {
      p('#0c1117', ax, 6, 10, 19);
      p('#2c498f', ax + 1, 7, 8, 17);
      p('#527ad1', ax + 2, 7, 6, 4);
      p('#7ba2ed', ax + 3, 8, 4, 1);
      p('#1b2e5e', ax + 1, 21, 8, 3);
    }
    p('#0c1117', 14, 8, 10, 9);
    p('#e6c97a', 15, 9, 8, 7);
    p('#fff0ba', 16, 9, 6, 2);
    p('#5ce6f5', 18, 12, 2, 2);
  } else if (kind === 'sofa-north') {
    // 3x1 footprint (96px wide x 32px tall): TRUE 3/4 BACK-VIEW tufted sofa!
    p('#0c111766', 3, 26, 90, 5);
    for (const lx of [7, 85]) {
      p('#0c1117', lx, 25, 5, 5);
      p('#6e4427', lx + 1, 26, 3, 3);
    }
    p('#0c1117', 3, 2, 90, 25);
    p('#3859ad', 10, 3, 76, 6);
    p('#5c86de', 12, 3, 72, 3);
    p('#85acf5', 16, 4, 18, 1);
    p('#85acf5', 42, 4, 12, 1);
    p('#85acf5', 62, 4, 18, 1);
    p('#1c2f61', 35, 3, 2, 6);
    p('#1c2f61', 60, 3, 2, 6);
    p('#243b78', 9, 9, 78, 15);
    p('#2d4991', 11, 10, 74, 12);
    p('#1c2e5e', 11, 22, 74, 2);
    p('#6e482b', 8, 24, 80, 2);
    p('#9c6b43', 10, 24, 76, 1);
    for (const ax of [4, 83]) {
      p('#264082', ax + 1, 5, 8, 20);
      p('#4e75cc', ax + 2, 5, 6, 3);
      p('#1b2e5e', ax + 1, 22, 8, 3);
    }
  } else if (kind === 'coffee-table') {
    // 3x1 footprint (centered 74px wide x 24px tall warm walnut lounge table matching lobby.jpg!)
    const ox = spanW >= 3 ? 11 : 6;
    const tw = spanW >= 3 ? 74 : 52;
    p('#0c111766', ox - 1, 22, tw + 2, 5);
    for (const lx of [ox + 4, ox + tw - 8]) {
      p('#0c1117', lx, 18, 4, 8);
      p('#6e4427', lx + 1, 19, 2, 6);
    }
    p('#0c1117', ox, 7, tw, 14);
    p('#8f5e38', ox + 1, 8, tw - 2, 9);
    p('#b88052', ox + 2, 8, tw - 4, 3);
    p('#663e22', ox + 1, 17, tw - 2, 3);
    p('#4a2c16', ox + 1, 19, tw - 2, 1);
    // Small potted succulent + live flyer + twin Holo-mugs
    p('#0c1117', ox + 7, 3, 9, 9);
    p('#e6e0d0', ox + 8, 7, 7, 4);
    p('#429452', ox + 8, 3, 7, 4);
    p('#84d97c', ox + 9, 4, 4, 2);
    const midX = ox + Math.floor(tw / 2) - 6;
    p('#24303d', midX, 10, 12, 5);
    p('#f2f6fa', midX + 1, 11, 10, 3);
    p('#4cc8ec', midX + 2, 11, 4, 2);
    p('#e8689e', midX + 7, 12, 3, 1);
    const mugX = ox + tw - 17;
    p('#0c1117', mugX, 6, 8, 7);
    p('#f2efe6', mugX + 1, 7, 5, 5);
    p('#6e482b', mugX + 2, 7, 3, 2);
    p('#d6cfc0', mugX + 6, 8, 1, 3);
  } else if (kind === 'umbrella-stand') {
    // 1x1 footprint (32px wide x 34px tall): Brass Umbrella Stand with colorful Holomem umbrellas (tv-corner.jpg right!)
    p('#0c111755', 4, 25, 24, 4);
    // Umbrellas sticking up above brass rack (red, cyan, cream, pink!)
    const umbs = [
      { x: 7, h: 24, c: '#e04f5f', hi: '#ff96a1' },
      { x: 12, h: 26, c: '#4cc8ec', hi: '#b5f4ff' },
      { x: 17, h: 23, c: '#f2ede0', hi: '#ffffff' },
      { x: 22, h: 25, c: '#f078b0', hi: '#ffc4df' },
    ];
    for (const u of umbs) {
      // Curved handle at top
      p('#0c1117', u.x, 26 - u.h, 4, 3);
      p('#8f5f3a', u.x + 1, 27 - u.h, 2, 2);
      // Folded canopy shaft
      p('#0c1117', u.x - 1, 29 - u.h, 5, u.h - 4);
      p(u.c, u.x, 30 - u.h, 3, u.h - 6);
      p(u.hi, u.x, 30 - u.h, 1, u.h - 8);
    }
    // Golden brass outer stand frame & drip tray
    p('#0c1117', 4, 13, 24, 3);
    p('#d4ad59', 5, 14, 22, 1);
    p('#0c1117', 4, 14, 3, 14);
    p('#0c1117', 25, 14, 3, 14);
    p('#d4ad59', 5, 14, 1, 13);
    p('#d4ad59', 26, 14, 1, 13);
    p('#0c1117', 4, 24, 24, 4);
    p('#9c7736', 5, 25, 22, 2);
    p('#e6be6a', 6, 25, 20, 1);
  } else if (kind === 'planter') {
    // 2x1 footprint (64px wide x 28px tall): Ivory architectural planter trough with lush foliage
    p('#0c111766', 3, 25, 58, 5);
    p('#0c1117', 4, 13, 56, 15);
    p('#e6e0d0', 5, 14, 54, 13);
    p('#f7f4eb', 5, 14, 54, 3);
    p('#b5ae9c', 5, 24, 54, 3);
    for (const px of [9, 34]) {
      p('#cfc8b6', px, 18, 21, 5);
      p('#e8e2d3', px + 1, 19, 19, 3);
    }
    p('#0d1a12', 4, 4, 56, 12);
    p('#0d1a12', 8, 1, 48, 4);
    p('#215433', 5, 6, 54, 9);
    p('#327d49', 7, 4, 50, 9);
    p('#4fa65b', 9, 3, 46, 7);
    for (let i = 0; i < 6; i++) {
      const fx = 10 + i * 8;
      p('#84d474', fx, 3 + (i % 2), 6, 4);
      p('#b8f09c', fx + 1, 3 + (i % 2), 3, 2);
    }
    p('#fff2b2', 16, 8, 2, 2);
    p('#9ce8f5', 32, 7, 2, 2);
    p('#f5a6c7', 48, 8, 2, 2);
  } else if (kind === 'floor-lamp') {
    // 1x1 footprint (32px wide x 52px tall): Tall Brass Globe Floor Lamp (matching lounge.jpg & tv-corner.jpg!)
    p('#0c111766', 9, 25, 14, 4);
    p('#ffe49926', 2, -24, 28, 22);
    p('#ffe49940', 6, -21, 20, 16);
    p('#0c1117', 10, 23, 12, 5);
    p('#9c7736', 11, 24, 10, 3);
    p('#e6be6a', 12, 24, 6, 1);
    p('#0c1117', 14, -8, 4, 32);
    p('#a8803b', 15, -7, 2, 30);
    p('#f0cf7d', 15, -7, 1, 29);
    // Warm glowing round glass globe shade (matching real HoloHome globe lamps!)
    p('#0c1117', 11, -22, 10, 2);
    p('#0c1117', 9, -20, 14, 10);
    p('#0c1117', 11, -10, 10, 2);
    p('#f5cc6e', 10, -19, 12, 8);
    p('#fff2c7', 11, -20, 10, 8);
    p('#ffffff', 12, -19, 5, 4);
  }
}

// Render non-rectangular Stepped Grand Manor Hololive DREAMS HoloHome (15x12) onto map context
function drawHoloHomeBuilding(ctx, home, doorsOpen) {
  const { x: hx, y: hy, w: hw, h: hh, props, stair, shape } = home;
  const cell = (lx, ly) => (lx >= 0 && ly >= 0 && lx < hw && ly < hh ? shape[ly][lx] : '.');
  const isSolid = (lx, ly) => {
    const ch = cell(lx, ly);
    return ch === 'W' || ch === 'D';
  };
  const getEdges = (lx, ly) => ({
    openN: !isSolid(lx, ly - 1),
    openS: !isSolid(lx, ly + 1),
    openW: !isSolid(lx - 1, ly),
    openE: !isSolid(lx + 1, ly),
    diagNW: !isSolid(lx - 1, ly - 1),
    diagNE: !isSolid(lx + 1, ly - 1),
    diagSW: !isSolid(lx - 1, ly + 1),
    diagSE: !isSolid(lx + 1, ly + 1),
  });

  // 1. Interior 16-variant cream-ivory veined marble lobby floor (strictly inside 'I' mask cells!)
  for (let ly = 0; ly < hh; ly++) {
    for (let lx = 0; lx < hw; lx++) {
      if (cell(lx, ly) === 'I') {
        drawHoloHomeInteriorFloor(ctx, hx + lx, hy + ly, lx, ly, home);
      }
    }
  }

  // 2. Authentic Hololive DREAMS floor zones (center turquoise carpet, crimson welcome rug, west tatami deck, east round TV rug)
  drawHoloHomeZones(ctx, hx, hy);

  // 3. Dedicated Floor 2 Downstairs Stairwell (walkable, centered under "なかよくしろ" alcove!)
  drawHoloHomeDownstair(ctx, stair.x, stair.y);

  // 4. Upper & Side Manor Walls (ly = 0..9) rendered with automatic bitmask coping & 22px ivory facades!
  for (let ly = 0; ly <= 9; ly++) {
    for (let lx = 0; lx < hw; lx++) {
      if (cell(lx, ly) !== 'W') continue;
      const edges = getEdges(lx, ly);
      const southCell = cell(lx, ly + 1);
      if (southCell === 'I' || southCell === '.') {
        drawHoloHomeWallFront(ctx, hx + lx, hy + ly, lx, ly, southCell === 'I', edges);
      } else {
        drawHoloHomeWallRoofBitmask(ctx, hx + lx, hy + ly, edges);
      }
    }
  }
  // North projecting apse gallery windows, sconces & iconic "なかよくしろ" plaque (ly=0, lx=4..10)
  drawHoloHomeWindow(ctx, hx + 4, hy, true);
  drawHoloHomeWallSconce(ctx, hx + 5, hy);
  drawHoloHomeNakayokuPlaque(ctx, hx + 6, hy);
  drawHoloHomeWallSconce(ctx, hx + 9, hy);
  drawHoloHomeWindow(ctx, hx + 10, hy, true);
  // Subtle sconces on the stepped NW & NE wing walls (ly=1)
  drawHoloHomeWallSconce(ctx, hx + 3, hy + 1);
  drawHoloHomeWallSconce(ctx, hx + 11, hy + 1);

  // 5. Interior Furniture sorted top-to-bottom (true 3/4 vertical layering!)
  const sortedProps = [...props].sort((a, b) => a.y - b.y || a.x - b.x);
  for (const pr of sortedProps) {
    drawHoloHomeProp(ctx, pr.kind, pr.x, pr.y, pr.span);
  }

  // 6. Stepped South Manor Walls (ly = 10..11) drawn AFTER interior props so SW/SE planters tuck neatly behind stepped wing walls!
  for (let ly = 10; ly < hh; ly++) {
    for (let lx = 0; lx < hw; lx++) {
      if (cell(lx, ly) !== 'W' && cell(lx, ly) !== 'D') continue;
      const edges = getEdges(lx, ly);
      const southCell = cell(lx, ly + 1);
      if (southCell === '.' || southCell === 'I') {
        drawHoloHomeWallFront(ctx, hx + lx, hy + ly, lx, ly, southCell === 'I', edges);
      } else {
        drawHoloHomeWallRoofBitmask(ctx, hx + lx, hy + ly, edges);
      }
    }
  }
  // Exterior arched mint windows on the stepped SW & SE wing facades (ly=10, lx=1 & lx=13)!
  drawHoloHomeWindow(ctx, hx + 1, hy + 10, true);
  drawHoloHomeWindow(ctx, hx + 13, hy + 10, true);
  // Exterior flanking arched mint windows & brass sconces on the projecting South Entrance Pavilion (ly=11)!
  drawHoloHomeWindow(ctx, hx + 4, hy + 11, true);
  drawHoloHomeWallSconce(ctx, hx + 5, hy + 11);
  drawHoloHomeWallSconce(ctx, hx + 9, hy + 11);
  drawHoloHomeWindow(ctx, hx + 10, hy + 11, true);

  // 7. Signature 3-Tile Classical Ivory Arch Portico Entrance (centered on projecting south bay lx=6..8, ly=11)
  drawHoloHomePortico(ctx, hx + 6, hy + 11, doorsOpen);
}
