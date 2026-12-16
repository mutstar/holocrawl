// Koyori's Secret Laboratory 1-3F (Slime Pits equivalent) pixel-art renderer.
// Combines dark underground high-tech lab architecture, Koyori tri-reagent motifs
// (Pink Heat / Cyan Cool / Toxic Lime), Assistant-kun silhouettes, and readable
// floor green acid puddles that deal contact damage.

function createWarehouseWallArt() {
  const specs = [
    { id: 'beacon', name: '조수군 경보 모니터', weight: 4 },
    { id: 'board', name: '코요리 시약 공식 보드', weight: 4 },
    { id: 'pipe', name: '삼원 시약 순환 배관', weight: 4 },
    { id: 'chute', name: '폐시약 투입 해치', weight: 3 },
  ];
  return specs.map(spec => {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 32;
    const ctx = sprite.getContext('2d');
    const p = (c, x, y, w, h) => {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, w, h);
    };

    if (spec.id === 'beacon') {
      // Emergency pink-red rotating lab alarm + mini Assistant-kun telemetry screen
      p('#181f26', 4, 6, 24, 17);
      p('#5d6e7a', 5, 7, 22, 15);
      p('#8ca0ad', 5, 7, 22, 1);
      p('#232c34', 6, 9, 20, 12);
      // Pink-crimson rotating alarm dome on left
      p('#3b1c2a', 8, 10, 7, 9);
      p('#b83e68', 9, 10, 5, 7);
      p('#f0729e', 10, 11, 3, 5);
      p('#ffe0ec', 10, 11, 2, 2);
      p('#6e7f8a', 8, 18, 7, 2);
      // Mini dark-cyan telemetry display showing tiny round Assistant-kun icon!
      p('#15262b', 16, 10, 9, 10);
      p('#2a5560', 17, 11, 7, 8);
      // Round pink-white Assistant-kun silhouette with twin ears on screen
      p('#f2c8d8', 19, 13, 4, 4);
      p('#e87ca8', 19, 12, 1, 2);
      p('#e87ca8', 22, 12, 1, 2);
      p('#1d2830', 20, 14, 1, 1);
      p('#1d2830', 22, 14, 1, 1);
      p('#66e0a8', 17, 18, 7, 1);
      // Soft pink alarm glow halo
      p('#f0729e28', 6, 8, 11, 11);
    } else if (spec.id === 'board') {
      // Koyori's lab whiteboard with tri-reagent reaction diagram (Pink -> Cyan -> Green) & coyote doodle
      p('#1a2028', 2, 5, 28, 18);
      p('#6b7a85', 3, 6, 26, 16);
      p('#9cb0bc', 3, 6, 26, 1);
      // Clean lab whiteboard surface
      p('#dde6ea', 4, 7, 24, 13);
      p('#c1cfd6', 4, 19, 24, 1);
      // Tri-reagent cycle nodes: Pink (Heat) -> Cyan (Cool) -> Lime (Toxic)
      p('#de548a', 6, 9, 4, 4);
      p('#f7a8c8', 7, 10, 2, 2);
      p('#4c5c66', 10, 11, 3, 1);
      p('#3cb8dc', 13, 9, 4, 4);
      p('#9ce8fc', 14, 10, 2, 2);
      p('#4c5c66', 17, 11, 3, 1);
      p('#48ba88', 20, 9, 4, 4);
      p('#a6f288', 21, 10, 2, 2);
      // Formula scribble lines & tiny pink coyote-ear sticky note
      p('#54646e', 6, 15, 9, 1);
      p('#54646e', 6, 17, 7, 1);
      p('#f28db4', 18, 15, 6, 4);
      p('#e0588c', 18, 14, 2, 1);
      p('#e0588c', 22, 14, 2, 1);
      // Whiteboard marker tray
      p('#495863', 7, 20, 18, 2);
      p('#de548a', 9, 20, 3, 1);
      p('#3cb8dc', 14, 20, 3, 1);
      p('#48ba88', 19, 20, 3, 1);
    } else if (spec.id === 'pipe') {
      // Glass-jacketed tri-reagent laboratory circulation pipe (pink & cyan fluid + green toxic leak!)
      p('#1a2128', 0, 9, 32, 8);
      p('#5a6d78', 0, 10, 32, 6);
      p('#899fa8', 0, 10, 32, 1);
      // Glass viewing windows showing Koyori pink (left) and cyan (right) catalyst fluid
      p('#b84474', 2, 11, 9, 4);
      p('#f59ac0', 3, 11, 7, 2);
      p('#2c8eb0', 21, 11, 9, 4);
      p('#82e2fa', 22, 11, 7, 2);
      // Steel flanges
      for (const fx of [10, 19]) {
        p('#252f37', fx, 8, 3, 10);
        p('#92a8b2', fx + 1, 9, 1, 8);
      }
      // Central brass-pink mixing valve leaking mutated neon-green slime!
      p('#38232d', 12, 8, 8, 9);
      p('#d46c98', 13, 9, 6, 7);
      p('#f8b4d0', 14, 9, 4, 1);
      p('#252f37', 14, 11, 4, 3);
      p('#cfa046', 15, 10, 2, 5);
      // Mutated green reagent dripping from catalyst junction
      p('#267a6a', 14, 17, 4, 9);
      p('#54c99f', 15, 17, 2, 10);
      p('#a0ec82', 15, 22, 2, 3);
      p('#54c99f', 13, 27, 6, 2);
      p('#a8f48c', 14, 27, 4, 1);
    } else {
      // Bio-reagent disposal hatch with pink-black lab caution stripes & glowing green crack
      p('#181e25', 4, 6, 24, 19);
      for (let i = 0; i < 22; i += 4) {
        p('#d96896', 5 + i, 7, 2, 2);
        p('#23272e', 7 + i, 7, 2, 2);
      }
      p('#4b5b66', 5, 9, 22, 15);
      p('#738794', 6, 10, 20, 1);
      p('#2b353d', 7, 11, 18, 10);
      p('#5e717c', 8, 12, 16, 6);
      p('#b6c8d1', 12, 14, 8, 2);
      // Eerie lime-cyan mutagen glow leaking out of ajar lower gap
      p('#267a6a', 7, 19, 18, 4);
      p('#55ca9e', 9, 20, 14, 2);
      p('#a5ed80', 12, 20, 8, 1);
    }
    return { ...spec, sprite };
  });
}

function labForgeActive() {
  return (typeof window !== 'undefined' && window.LAB_FORGE_ENABLED !== false)
    && typeof window.getLabForge === 'function';
}

const LAB_WALL_TOP = 6;
const LAB_WALL_H = 26;
function labHash2(x, y, salt = 0) {
  let h = (2166136261 ^ salt) >>> 0;
  h = Math.imul(h ^ (x | 0), 0x85ebca6b);
  h = Math.imul(h ^ (y | 0), 0xc2b2ae35);
  h ^= h >>> 16;
  h = Math.imul(h, 0x7feb352d);
  h ^= h >>> 15;
  h = Math.imul(h, 0x846ca68b);
  return (h ^ (h >>> 16)) >>> 0;
}

// Unified 4-Way 6.3 Laboratory Bulkhead Coping Cache (sliced directly from wall_vert_0..2!)
let labWallPartsCache = null;
function getLabWallParts() {
  if (!labForgeActive()) return null;
  if (labWallPartsCache) return labWallPartsCache;
  const wvs = [0, 1, 2].map(i => getLabForge(`wall_vert_${i}`));
  if (!wvs[0]) return null;
  const edgeL = [], edgeR = [], edgeT = [], edgeB = [], deck = [];
  for (let i = 0; i < 3; i++) {
    const src = wvs[i] || wvs[0];
    const cL = document.createElement('canvas'); cL.width = 4; cL.height = 32;
    cL.getContext('2d').drawImage(src, 0, 0, 4, 32, 0, 0, 4, 32);
    edgeL.push(cL);

    const cR = document.createElement('canvas'); cR.width = 4; cR.height = 32;
    cR.getContext('2d').drawImage(src, 28, 0, 4, 32, 0, 0, 4, 32);
    edgeR.push(cR);

    const cT = document.createElement('canvas'); cT.width = 32; cT.height = 4;
    const ct = cT.getContext('2d'); ct.imageSmoothingEnabled = false;
    ct.translate(32, 0); ct.rotate(Math.PI / 2); ct.drawImage(cL, 0, 0);
    edgeT.push(cT);

    const cB = document.createElement('canvas'); cB.width = 32; cB.height = 4;
    const cb = cB.getContext('2d'); cb.imageSmoothingEnabled = false;
    cb.translate(32, 0); cb.rotate(Math.PI / 2); cb.drawImage(cR, 0, 0);
    edgeB.push(cB);
  }
  for (let k = 0; k < 6; k++) {
    const srcA = wvs[k % 3] || wvs[0];
    const srcB = wvs[(k + 1) % 3] || wvs[0];
    const dc = document.createElement('canvas'); dc.width = 32; dc.height = 32;
    const dctx = dc.getContext('2d'); dctx.imageSmoothingEnabled = false;
    const flipH = (k & 1) ? -1 : 1;
    const flipV = (k & 2) ? -1 : 1;
    dctx.save();
    dctx.translate(flipH < 0 ? 32 : 0, flipV < 0 ? 32 : 0);
    dctx.scale(flipH, flipV);
    const shiftY = (k * 11) % 32;
    dctx.drawImage(srcA, 6, 0, 20, 32, 0, shiftY, 20, 32);
    dctx.drawImage(srcA, 6, 0, 20, 32, 0, shiftY - 32, 20, 32);
    dctx.drawImage(srcB, 10, 0, 12, 32, 20, (shiftY + 13) % 32, 12, 32);
    dctx.drawImage(srcB, 10, 0, 12, 32, 20, ((shiftY + 13) % 32) - 32, 12, 32);
    dctx.restore();
    deck.push(dc);
  }
  labWallPartsCache = { edgeL, edgeR, edgeT, edgeB, deck };
  return labWallPartsCache;
}

function drawLabCornerCap(p, cx, cy, isOuterTL, isOuterTR, isOuterBL, isOuterBR) {
  p('#141a21', cx, cy, 4, 4);
  p('#7a8e9c', cx + 1, cy + 1, 2, 2);
  p('#e8b2c8',
    cx + (isOuterTR || isOuterBR ? 2 : 1),
    cy + (isOuterBL || isOuterBR ? 2 : 1),
    1, 1);
}

function drawWallTile(p, left, top, hasOoze, seedHash, tx, ty, floorFn) {
  const wp = labForgeActive() && p.ctx ? getLabWallParts() : null;
  if (wp) {
    const ctx = p.ctx;
    const x = typeof tx === 'number' ? tx : Math.floor(left / 32);
    const y = typeof ty === 'number' ? ty : Math.floor(top / 32);
    const isWall = (nx, ny) => (floorFn ? !floorFn(nx, ny) : true);
    const upWall = isWall(x, y - 1);
    const leftWall = isWall(x - 1, y);
    const rightWall = isWall(x + 1, y);
    const vidx = labHash2(x, y, 541) % 3;
    const didx = labHash2(x, y, 919) % 6;

    // 6px brushed steel laboratory parapet roof + 26px seamless 6.3 Koyori bulkhead face!
    ctx.drawImage(wp.deck[didx], 0, 0, 32, LAB_WALL_TOP, left, top, 32, LAB_WALL_TOP);
    if (!upWall) ctx.drawImage(wp.edgeT[vidx], left, top);
    if (!leftWall) ctx.drawImage(wp.edgeL[vidx], 0, 0, 4, LAB_WALL_TOP, left, top, 4, LAB_WALL_TOP);
    if (!rightWall) ctx.drawImage(wp.edgeR[vidx], 0, 0, 4, LAB_WALL_TOP, left + 28, top, 4, LAB_WALL_TOP);
    if (!upWall && !leftWall) drawLabCornerCap(p, left, top, true, false, false, false);
    if (!upWall && !rightWall) drawLabCornerCap(p, left + 28, top, false, true, false, false);
    if (floorFn && upWall && leftWall && floorFn(x - 1, y - 1)) drawLabCornerCap(p, left, top, false, false, false, true);
    if (floorFn && upWall && rightWall && floorFn(x + 1, y - 1)) drawLabCornerCap(p, left + 28, top, false, false, true, false);

    const faceKey = (hasOoze ? 'wall_lab_ooze_' : 'wall_lab_') + vidx;
    const faceImg = getLabForge(faceKey) || getLabForge('wall_lab_0');
    if (faceImg) {
      ctx.drawImage(faceImg, left, top + LAB_WALL_TOP);
    } else {
      p('#2c3a46', left, top + LAB_WALL_TOP, 32, LAB_WALL_H);
    }
    if (!leftWall) p('#141a21', left, top + LAB_WALL_TOP, 1, LAB_WALL_H);
    if (!rightWall) p('#141a21', left + 31, top + LAB_WALL_TOP, 1, LAB_WALL_H);
    return;
  }
  if (labForgeActive()) {
    // 16-bit underground Koyori laboratory bulkhead: multi-panel riveted gunmetal steel,
    // brushed white-silver top coping, rose-pink & burnished-gold containment baseboard.
    p('#151b22', left, top + 3, 32, 29);
    // Crisp brushed lab-coat silver-white cornice cap (y=4..6)
    p('#9fb3be', left, top + 4, 32, 1);
    p('#6f8591', left, top + 5, 32, 1);
    p('#243039', left, top + 6, 32, 1);
    // Recessed 2-bay modular bulkhead steel body (y=7..22)
    p('#32414d', left, top + 7, 32, 16);
    p('#222d36', left, top + 7, 1, 16);
    p('#222d36', left + 31, top + 7, 1, 16);
    p('#445765', left + 2, top + 8, 28, 13);
    p('#566c7c', left + 3, top + 8, 26, 2);
    p('#384955', left + 3, top + 19, 26, 2);
    // Vertical center expansion rib on alternating tiles for non-repetitive rhythm
    if ((seedHash & 1) === 0) {
      p('#26333d', left + 15, top + 8, 2, 13);
      p('#627a8a', left + 17, top + 8, 1, 13);
    } else {
      // Subtle horizontal Koyori rose-pink sector hairline & dark vent slits
      p('#cf5d8e80', left + 5, top + 14, 22, 1);
      p('#27333d', left + 5, top + 15, 22, 1);
    }
    // 4 machined corner hex rivets
    for (const bx of [3, 27]) {
      for (const by of [9, 18]) {
        p('#1d262e', left + bx, top + by, 2, 2);
        p('#92a9b5', left + bx, top + by, 1, 1);
      }
    }
    // Containment baseboard: charcoal dado rail + alternating Koyori coral-pink & brushed-gold bars (y=23..29)
    p('#1c232a', left, top + 23, 32, 7);
    p('#556875', left, top + 23, 32, 1);
    for (let i = 0; i < 32; i += 8) {
      const pinkBar = ((i / 8) % 2) === 0;
      p(pinkBar ? '#b84c7a' : '#b88e3e', left + i, top + 25, 4, 3);
      p(pinkBar ? '#ea82ad' : '#e4be6c', left + i, top + 25, 4, 1);
      p('#181d23', left + i + 4, top + 25, 4, 3);
    }
    // Dark grounded plinth base
    p('#12171d', left, top + 29, 32, 3);
    p('#2c3842', left, top + 29, 32, 1);

    // Rich 16-bit mutagenic green slime oozing down laboratory walls (purely visual!)
    if (hasOoze) {
      const sx = 5 + (seedHash % 10);
      const sw = 9 + (seedHash % 6);
      p('#134640', left + sx - 1, top + 4, sw + 2, 6);
      p('#25826d', left + sx, top + 5, sw, 5);
      p('#54ca9c', left + sx + 1, top + 5, sw - 2, 3);
      p('#9af084', left + sx + 2, top + 6, Math.max(2, sw - 5), 1);
      p('#175049', left + sx, top + 10, sw - 1, 10);
      p('#2e8f77', left + sx + 1, top + 10, sw - 3, 10);
      p('#5ed2a0', left + sx + 2, top + 10, Math.max(2, sw - 6), 7);
      const d1 = sx + 1;
      const d2 = sx + sw - 4;
      p('#164b45', left + d1 - 1, top + 19, 5, 11);
      p('#31977d', left + d1, top + 19, 3, 11);
      p('#7ee482', left + d1 + 1, top + 20, 1, 7);
      p('#c2ff9e', left + d1 + 1, top + 27, 1, 2);
      p('#164b45', left + d2, top + 19, 4, 8);
      p('#31977d', left + d2 + 1, top + 19, 2, 8);
      p('#8ef082', left + d2 + 1, top + 22, 1, 3);
      p('#1f6b5dcc', left + sx - 2, top + 29, sw + 4, 3);
      p('#5fd49f', left + sx, top + 30, sw, 1);
    }
    return;
  }
  // High-tech underground Koyori laboratory bulkhead: cool lab-slate steel,
  // crisp white-silver upper coping, and subtle pink/gold lab containment baseboard.
  p('#181f26', left, top + 4, 32, 28);
  p('#32404b', left, top + 6, 32, 17);
  // Crisp lab-coat silver-white upper bevel strip
  p('#6c828f', left, top + 5, 32, 2);
  p('#a8bcc7', left + 1, top + 5, 30, 1);
  // Recessed modular lab panel seam & fasteners
  p('#243038', left + 1, top + 7, 1, 15);
  p('#485b68', left + 2, top + 8, 1, 13);
  p('#243038', left + 30, top + 7, 1, 15);
  p('#3c4d59', left + 3, top + 8, 26, 13);
  p('#4e6270', left + 4, top + 9, 24, 2);
  // Subtle horizontal pink lab-sector hairline on alternating panels
  if ((seedHash & 3) === 0) {
    p('#c75c8966', left + 5, top + 14, 22, 1);
  }
  for (const bx of [4, 27]) {
    p('#1f2930', left + bx, top + 10, 2, 2);
    p('#8aa1ad', left + bx, top + 10, 1, 1);
    p('#1f2930', left + bx, top + 19, 2, 2);
    p('#8aa1ad', left + bx, top + 19, 1, 1);
  }
  // Containment lab baseboard (dark charcoal with alternating Koyori magenta-pink & amber caution bars)
  p('#21272e', left, top + 23, 32, 7);
  for (let i = 0; i < 32; i += 8) {
    const pinkBar = ((i / 8) % 2) === 0;
    p(pinkBar ? '#b8507c' : '#bf9440', left + i, top + 24, 4, 3);
    p(pinkBar ? '#e67ea9' : '#e0b862', left + i, top + 24, 3, 1);
    p('#1c2026', left + i + 4, top + 24, 4, 3);
  }
  p('#161b21', left, top + 29, 32, 3);

  // Visual mutagenic green slime oozing down laboratory walls (purely visual — floor puddles deal damage!)
  if (hasOoze) {
    const sx = 5 + (seedHash % 11);
    const sw = 9 + (seedHash % 6);
    p('#1a554c', left + sx - 1, top + 5, sw + 2, 5);
    p('#32957c', left + sx, top + 6, sw, 4);
    p('#66d6a4', left + sx + 1, top + 6, sw - 2, 2);
    p('#1e5c52', left + sx, top + 10, sw - 1, 10);
    p('#389c82', left + sx + 1, top + 10, sw - 3, 10);
    p('#66d6a4', left + sx + 2, top + 10, Math.max(2, sw - 6), 7);
    const d1 = sx + 1;
    const d2 = sx + sw - 4;
    p('#1e5c52', left + d1 - 1, top + 19, 5, 10);
    p('#389c82', left + d1, top + 19, 3, 10);
    p('#8de67a', left + d1 + 1, top + 21, 1, 6);
    p('#a8f48c', left + d1 + 1, top + 27, 1, 2);
    p('#1e5c52', left + d2, top + 19, 4, 7);
    p('#389c82', left + d2 + 1, top + 19, 2, 7);
    p('#8de67a', left + d2 + 1, top + 22, 1, 3);
    p('#277b6acc', left + sx - 2, top + 29, sw + 3, 3);
    p('#66d6a4', left + sx, top + 30, sw - 1, 1);
  }
}

function drawFloorTile(p, left, top, x, y, hasGrate) {
  if (labForgeActive()) {
    // Matte low-contrast 64x64 anti-static underground lab epoxy slabs (no noisy 32x32 bright graph lines!)
    const slab = ((x >> 1) + (y >> 1)) % 2 === 0;
    p(slab ? '#2a333c' : '#273038', left, top, 32, 32);
    // Subtle dark expansion seam every 64px
    if (y % 2 === 0) p('#1e252c', left, top, 32, 1);
    if (x % 2 === 0) p('#1e252c', left, top, 1, 32);
    // Subtle concrete/epoxy micro-grain
    const h = Math.imul(x * 73856093 ^ y * 19349663, 0x27d4eb2d) >>> 0;
    for (let i = 0; i < 4; i++) {
      const gx = 3 + ((h >> (i * 5)) & 23);
      const gy = 3 + ((h >> (i * 5 + 3)) & 23);
      p(i % 2 === 0 ? '#1f262d66' : '#36424d55', left + gx, top + gy, 2, 1);
    }
    // Occasional hairline expansion scuff or rare dropped lab memo slip
    if ((x * 7 + y * 13) % 13 === 0) {
      p('#1d242b', left + 7, top + 20, 9, 1);
      p('#37434e80', left + 8, top + 19, 6, 1);
    }
    if ((x * 11 + y * 5) % 41 === 0 && !hasGrate) {
      p('#1a202780', left + 12, top + 15, 6, 5);
      p('#c7d2d9', left + 11, top + 14, 5, 4);
      p((x + y) % 2 === 0 ? '#d96294' : '#4cc4e6', left + 12, top + 15, 3, 1);
      p('#556570', left + 12, top + 17, 2, 1);
    }
    if (hasGrate) {
      // Flush, recessed walkable floor drainage grate (concave bevel + low-contrast slate so it never reads like a raised obstacle)
      p('#1d252c', left + 4, top + 5, 24, 22);
      p('#35414b', left + 5, top + 6, 22, 20);
      // Recessed concave rim: darker top/left lip, subtle catch-light along bottom edge only
      p('#182026', left + 5, top + 6, 22, 1);
      p('#182026', left + 5, top + 6, 1, 20);
      p('#42505c', left + 5, top + 25, 22, 1);
      // Dark sunken drain sump with faint muted coolant reflection far below
      p('#161e24', left + 7, top + 8, 18, 16);
      p('#1c3a39', left + 9, top + 11, 14, 10);
      p('#295c5266', left + 11, top + 13, 10, 6);
      // Flat flush slate steel grate bars
      for (let gy = 9; gy <= 21; gy += 4) {
        p('#252f37', left + 7, top + gy + 1, 18, 1);
        p('#3d4b56', left + 7, top + gy, 18, 1);
      }
      p('#35424c', left + 15, top + 8, 2, 16);
      p('#44535f', left + 15, top + 8, 1, 16);
    }
    return;
  }
  // Clean anti-static underground lab tile floor (dark slate so green puddles & pink reagents pop cleanly)
  const v = (x * 19 + y * 31 + x * y) & 7;
  p(v % 2 === 0 ? '#272f37' : '#2a333c', left, top, 32, 32);
  p('#1f262d', left, top, 32, 1);
  p('#1f262d', left, top, 1, 32);
  p('#333e48', left + 1, top + 1, 30, 1);
  // Subtle lab floor tile corner seam or fallen pink-white experiment memo note
  if ((x * 7 + y * 13) % 9 === 0) {
    p('#1e242b', left + 6, top + 19, 10, 1);
    p('#394550', left + 8, top + 18, 6, 1);
  }
  if ((x * 11 + y * 5) % 19 === 0) {
    // Fallen white research note with Koyori pink/cyan ink stamp
    p('#dde4e8', left + 11, top + 14, 5, 4);
    p((x + y) % 2 === 0 ? '#e06498' : '#4cc6e8', left + 12, top + 15, 3, 1);
    p('#566670', left + 12, top + 17, 2, 1);
  }
  if (hasGrate) {
    // Recessed stainless lab drainage grate with glowing mutagen below
    p('#161c22', left + 4, top + 5, 24, 22);
    p('#61737e', left + 5, top + 6, 22, 20);
    p('#182a2c', left + 7, top + 8, 18, 16);
    p('#2d6b61', left + 9, top + 11, 14, 10);
    p('#52c49e55', left + 11, top + 13, 10, 6);
    for (let gy = 9; gy <= 21; gy += 4) {
      p('#4e5f6a', left + 7, top + gy, 18, 2);
      p('#7e94a0', left + 7, top + gy, 18, 1);
    }
    p('#4e5f6a', left + 15, top + 8, 2, 16);
  }
}

function drawSlimeOverlay(p, x, y, slimeTiles, w) {
  const left = x * 32;
  const top = y * 32;
  const has = (nx, ny) => slimeTiles.has(ny * w + nx);
  const up = has(x, y - 1);
  const dn = has(x, y + 1);
  const lt = has(x - 1, y);
  const rt = has(x + 1, y);

  // Organic rounded pixel-art blob per tile so mutagenic acid puddles merge seamlessly
  function fillRounded(color, inset) {
    const l = lt ? 0 : inset;
    const r = rt ? 32 : 32 - inset;
    const t = up ? 0 : inset;
    const b = dn ? 32 : 32 - inset;
    const cw = r - l;
    const ch = b - t;
    if (cw <= 2 || ch <= 2) return;
    const cTL = !up && !lt ? 5 : 0;
    const cTR = !up && !rt ? 5 : 0;
    const cBL = !dn && !lt ? 5 : 0;
    const cBR = !dn && !rt ? 5 : 0;
    for (let row = 0; row < ch; row++) {
      let lx = l;
      let rx = r;
      if (row < cTL) lx = Math.max(lx, l + (cTL - row));
      if (row < cTR) rx = Math.min(rx, r - (cTR - row));
      if (row >= ch - cBL) lx = Math.max(lx, l + (row - (ch - cBL) + 1));
      if (row >= ch - cBR) rx = Math.min(rx, r - (row - (ch - cBR) + 1));
      if (rx > lx) p(color, left + lx, top + t + row, rx - lx, 1);
    }
  }

  if (labForgeActive()) {
    // 16-bit luminous bubbling mutagenic bio-slime pool with crisp organic shore meniscus
    const ul = has(x - 1, y - 1);
    const ur = has(x + 1, y - 1);
    const dl = has(x - 1, y + 1);
    const dr = has(x + 1, y + 1);
    fillRounded('#113b37d8', 1);
    fillRounded('#1d6a5de0', 3);
    fillRounded('#32a684e4', 5);
    fillRounded('#5cd49ac8', 8);
    // Subtle inner corner bridge fills for multi-tile acid lagoons
    if (up && lt && !ul) { p('#1d6a5d', left, top, 4, 4); p('#113b37', left, top, 2, 2); }
    if (up && rt && !ur) { p('#1d6a5d', left + 28, top, 4, 4); p('#113b37', left + 30, top, 2, 2); }
    if (dn && lt && !dl) { p('#1d6a5d', left, top + 28, 4, 4); p('#113b37', left, top + 30, 2, 2); }
    if (dn && rt && !dr) { p('#1d6a5d', left + 28, top + 28, 4, 4); p('#113b37', left + 30, top + 30, 2, 2); }
    // Subtle specular liquid swirl bands & rising mutagenic bubbles
    const h = (x * 29 + y * 17) & 63;
    const swx = 6 + (h % 9);
    const swy = 10 + ((h * 5) % 10);
    p('#7ee89878', left + swx, top + swy, 9, 2);
    p('#a8f68c55', left + swx + 2, top + swy, 5, 1);
    const bx = 8 + ((h * 3) % 12);
    const by = 7 + ((h * 7) % 12);
    p('#247a69', left + bx - 1, top + by + 2, 7, 3);
    p('#95f07ee0', left + bx, top + by, 5, 4);
    p('#95f07ee0', left + bx + 1, top + by - 1, 3, 6);
    p('#e6ffd0', left + bx + 1, top + by, 2, 2);
    if ((x + y) % 2 === 0) {
      const dx = 19 - (h % 8);
      const dy = 19 - ((h * 5) % 8);
      p('#aef88e', left + dx, top + dy, 3, 2);
      p('#f2ffe0', left + dx, top + dy, 1, 1);
    }
    if (!rt && h % 3 === 0) {
      p('#1d6a5dcc', left + 29, top + 11 + (h % 9), 3, 3);
      p('#8ef082', left + 30, top + 12 + (h % 9), 1, 1);
    }
    if (!dn && h % 4 === 1) {
      p('#1d6a5dcc', left + 10 + (h % 11), top + 29, 4, 3);
      p('#8ef082', left + 11 + (h % 11), top + 30, 2, 1);
    }
    return;
  }

  fillRounded('#194d47b0', 2);
  fillRounded('#277d6bd0', 4);
  fillRounded('#44ba95d8', 6);
  fillRounded('#6bd8a3b8', 9);

  const h = (x * 29 + y * 17) & 63;
  const bx = 8 + (h % 10);
  const by = 8 + ((h * 3) % 10);
  p('#92eb7cd0', left + bx, top + by, 6, 4);
  p('#92eb7cd0', left + bx + 1, top + by - 1, 4, 6);
  p('#e2ffc8', left + bx + 1, top + by, 2, 2);
  if ((x + y) % 2 === 0) {
    const dx = 18 - (h % 7);
    const dy = 18 - ((h * 5) % 7);
    p('#a8f48c', left + dx, top + dy, 3, 2);
    p('#ecffd8', left + dx, top + dy, 1, 1);
  }
  if (!rt && h % 3 === 0) {
    p('#389c82cc', left + 29, top + 12 + (h % 8), 3, 3);
    p('#92eb7c', left + 30, top + 13 + (h % 8), 1, 1);
  }
  if (!dn && h % 4 === 1) {
    p('#389c82cc', left + 10 + (h % 10), top + 29, 4, 3);
    p('#92eb7c', left + 11 + (h % 10), top + 30, 2, 1);
  }
}

function drawWarehouseProp(paint, kind, left, top, width, band, variantOverride) {
  const p = (c, x, y, w, h) => paint(c, left + x, top + y, w, h);
  if (paint.ctx && labForgeActive() && typeof drawLabForgeGrounded === 'function') {
    const groundBox = (cx, by, span, bh = 5) => {
      const lx = Math.round(cx - span / 2);
      p('rgba(8, 12, 16, 0.34)', lx + 2, by - Math.floor(bh / 2) + 1, span + 2, bh + 2);
      p('rgba(6, 10, 14, 0.62)', lx, by - 2, span, 4);
    };
    const groundPoint = (px, py, fw = 10, fh = 3) => {
      const lx = Math.round(px - fw / 2);
      p('rgba(8, 12, 16, 0.32)', lx + 1, py - 1, fw + 2, fh + 2);
      p('rgba(6, 10, 14, 0.64)', lx, py - 1, fw, fh);
    };
    const cx = width / 2;
    const by = 30;
    if (kind === 'drum') {
      const tx = Math.floor(left / 32);
      const ty = Math.floor(top / 32);
      let h = Math.imul((tx + 19) ^ Math.imul(ty + 37, 0x9e3779b1), 0x85ebca6b);
      h = (h ^ (h >>> 13)) >>> 0;
      const variant = typeof variantOverride === 'number' ? variantOverride : h % 5;
      const keys = ['lab_drum_yellow', 'lab_drum_tipped', 'lab_drum_sealed', 'lab_drum_corroded', 'lab_drum_canisters'];
      const key = keys[variant % 5];
      if (getLabForge(key)) {
        if (variant === 1) {
          // Tipped sideways barrel: shadow beneath barrel body + slight slime spill right
          groundBox(cx - 2, by - 1, 26, 4);
          p('#287a6a66', Math.round(cx + 2), by - 3, 14, 5);
        } else {
          groundBox(cx, by, 22, 4);
        }
        drawLabForgeGrounded(paint.ctx, key, left + cx, top + by);
        return;
      }
    }
    if (kind === 'cart' && getLabForge('lab_reagent_cart')) {
      // Rolling stainless lab cart: cast underside shadow + exact caster wheel points (-20, +16)
      p('rgba(8, 12, 16, 0.28)', Math.round(cx - 24), by - 5, 48, 5);
      groundPoint(cx - 20, by, 10, 3);
      groundPoint(cx + 16, by, 10, 3);
      drawLabForgeGrounded(paint.ctx, 'lab_reagent_cart', left + cx, top + by);
      return;
    }
    const propMap = {
      scanner: ['lab_bench_scanner', 92],
      vat: ['lab_vat_intact', 64],
      'broken-vat': ['lab_vat_broken', 62],
      rack: ['lab_reagent_rack', 94],
      cage: width >= 90 ? ['lab_slime_cage', 92] : ['lab_slime_cage_sm', 64],
      crate: ['lab_holox_crate', 60],
      'koyori-statue': ['lab_koyori_statue', 30],
      joshukun: ['lab_joshukun_statue', 26],
    }[kind];
    if (propMap && getLabForge(propMap[0])) {
      groundBox(cx, by, propMap[1], 5);
      // Subtle ambient floor glow under glowing bio-vats and broken acid vats
      if (kind === 'vat') {
        p('#38b49228', Math.round(cx - 30), by - 4, 28, 8);
        p('#e874a424', Math.round(cx + 2), by - 4, 28, 8);
      } else if (kind === 'broken-vat') {
        p('#4cc89634', Math.round(cx - 28), by - 4, 56, 9);
      }
      drawLabForgeGrounded(paint.ctx, propMap[0], left + cx, top + by);
      return;
    }
  }
  // Ground contact shadow
  p('#10151b99', 2, 24, width - 4, 6);

  if (kind === 'koyori-statue' || kind === 'joshukun') {
    const pink = kind === 'koyori-statue';
    p('#171e26', 6, 20, 20, 8);
    p('#546875', 7, 21, 18, 6);
    p('#e06c9c', 9, 23, 14, 2);
    p(pink ? '#f4f8fa' : '#f4b8d0', 10, 8, 12, 13);
    p('#e87ca8', 10, 4, 4, 5);
    p('#e87ca8', 18, 4, 4, 5);
    p('#56d4f0', 13, 12, 2, 2);
    p('#56d4f0', 17, 12, 2, 2);
    return;
  }

  if (kind === 'vat' || kind === 'broken-vat') {
    // Koyori Experimental Slime/Assistant-kun Incubation Vat (intact or shattered!)
    const broken = kind === 'broken-vat';
    const tanks = width >= 64 ? [4, 34] : [3];
    for (let idx = 0; idx < tanks.length; idx++) {
      const tx = tanks[idx];
      // Clean steel lab pedestal with pink status stripe
      p('#1a2128', tx, 21, 26, 7);
      p('#556873', tx + 1, 22, 24, 5);
      p('#8aa1ad', tx + 2, 22, 22, 1);
      p('#de6898', tx + 4, 24, 7, 2);
      p(broken ? '#ff5550' : '#66e0a8', tx + 19, 24, 3, 2);
      if (broken) {
        // Shattered open glass culture vat — experimental slime escaped, acid pouring out!
        p('#152026', tx + 2, 5, 22, 17);
        p('#1f3038', tx + 3, 6, 20, 15);
        p('#72a8b4', tx + 3, 6, 3, 14);
        p('#a6dce2', tx + 4, 7, 2, 8);
        p('#72a8b4', tx + 20, 11, 3, 10);
        p('#a6dce2', tx + 20, 13, 1, 6);
        p('#267a6a', tx + 4, 15, 18, 6);
        p('#54c99f', tx + 6, 17, 14, 5);
        p('#9ce878', tx + 9, 19, 8, 3);
        p('#48bd97cc', tx + 5, 25, 16, 4);
        p('#9ce878', tx + 9, 26, 8, 2);
        // Cracked silver-pink lab cap
        p('#1b222a', tx, 2, 26, 5);
        p('#6c808c', tx + 1, 3, 14, 3);
        p('#4d5e69', tx + 16, 4, 9, 2);
        p('#f06896', tx + 11, 3, 3, 2);
      } else {
        // Intact glass incubation tank: left tank cyan-green mutagen, right tank subtle pink-cyan mix!
        const pinkMix = idx === 1;
        p('#18272e', tx + 2, 5, 22, 17);
        p(pinkMix ? '#5e2948' : '#216860', tx + 3, 6, 20, 15);
        p(pinkMix ? '#b54d84' : '#40b492', tx + 4, 7, 18, 13);
        p(pinkMix ? '#eb88b8' : '#74de9c', tx + 6, 8, 12, 10);
        // Floating experimental Assistant-kun / coyote-eared slime silhouette inside!
        p(pinkMix ? '#361529' : '#173032', tx + 9, 11, 8, 7);
        p(pinkMix ? '#361529' : '#173032', tx + 9, 8, 2, 4);
        p(pinkMix ? '#361529' : '#173032', tx + 15, 8, 2, 4);
        p('#fff0c8', tx + 11, 13, 1, 1);
        p('#fff0c8', tx + 14, 13, 1, 1);
        // Glass reflection & bubbles
        p('#e6fff8aa', tx + 5, 7, 2, 11);
        p('#ffffffcc', tx + 18, 9, 2, 2);
        // White-steel lab cap with Koyori pink badge
        p('#1b222a', tx, 2, 26, 5);
        p('#728692', tx + 1, 3, 24, 3);
        p('#b4c8d2', tx + 2, 3, 22, 1);
        p('#e87ca8', tx + 10, 4, 6, 1);
        p('#54c99fcc', tx + 14, 26, 8, 3);
        p('#a0ec82', tx + 16, 27, 4, 1);
      }
    }
  } else if (kind === 'drum') {
    // 5 distinct Koyori Lab reagent drum / canister variations chosen deterministically by tile coordinate
    const tx = Math.floor(left / 32);
    const ty = Math.floor(top / 32);
    let h = Math.imul((tx + 19) ^ Math.imul(ty + 37, 0x9e3779b1), 0x85ebca6b);
    h = (h ^ (h >>> 13)) >>> 0;
    const variant = typeof variantOverride === 'number' ? variantOverride : h % 5;

    if (variant === 0) {
      // 0. Upright hazard-yellow chemical reagent drum overflowing toxic green slime
      p('#1c2328', 6, 6, 18, 21);
      p('#b68934', 7, 7, 16, 19);
      p('#deb252', 8, 7, 7, 18);
      p('#7f5e24', 18, 7, 5, 19);
      for (const ry of [11, 19]) {
        p('#2a3238', 6, ry, 18, 2);
        p('#788991', 7, ry, 10, 1);
      }
      p('#23282e', 7, 14, 16, 4);
      p('#56cb9e', 12, 15, 6, 2);
      p('#4c5b63', 7, 5, 16, 3);
      p('#54c99f', 10, 6, 10, 2);
      p('#54c99f', 16, 8, 4, 16);
      p('#9de87b', 17, 10, 2, 12);
      p('#389c82cc', 12, 24, 16, 4);
      p('#8de67a', 15, 25, 9, 2);
    } else if (variant === 1) {
      // 1. Tipped sideways lab-steel drum pouring green mutagenic puddle out the open rim
      p('#11161a99', 1, 21, 29, 7);
      p('#192126', 3, 12, 20, 14);
      p('#445d68', 4, 13, 18, 12);
      p('#7092a0', 4, 13, 18, 3);
      p('#293a42', 4, 22, 18, 3);
      for (const rx of [8, 15]) {
        p('#232d33', rx, 12, 2, 14);
        p('#92b0bc', rx, 13, 1, 8);
      }
      // Koyori pink-magenta hazard band around cylinder
      p('#c85686', 10, 13, 5, 12);
      p('#f28cb6', 10, 13, 5, 3);
      p('#23282e', 11, 17, 3, 4);
      // Open dark rim pouring glowing green slime
      p('#1a2328', 20, 13, 4, 12);
      p('#267a6a', 21, 15, 3, 8);
      p('#48bd97', 22, 16, 4, 9);
      p('#9ce878', 23, 18, 3, 6);
      p('#2d8672cc', 19, 23, 11, 5);
      p('#54c99f', 21, 24, 8, 3);
      p('#a6f284', 23, 25, 5, 1);
    } else if (variant === 2) {
      // 2. Intact pressurized white-slate Koyori sealed drum with magenta holoX band & golden lock
      p('#192026', 6, 5, 20, 22);
      p('#485c69', 7, 6, 18, 20);
      p('#718a99', 8, 6, 8, 19);
      p('#2e3d47', 20, 6, 5, 20);
      for (const ry of [10, 19]) {
        p('#222a30', 6, ry, 20, 2);
        p('#9ab1bd', 7, ry, 12, 1);
      }
      // Koyori magenta-pink holoX band & crisp white X emblem
      p('#b84476', 7, 13, 18, 5);
      p('#eb78a8', 8, 13, 8, 2);
      p('#f4f6f8', 13, 14, 1, 1);
      p('#f4f6f8', 17, 14, 1, 1);
      p('#f4f6f8', 14, 15, 3, 1);
      p('#f4f6f8', 13, 16, 1, 1);
      p('#f4f6f8', 17, 16, 1, 1);
      // Clean white lab lid + golden safety clamp
      p('#768c99', 7, 4, 18, 3);
      p('#b2c6d1', 8, 4, 10, 1);
      p('#cfa046', 19, 5, 4, 3);
      p('#f5d57e', 20, 5, 2, 1);
    } else if (variant === 3) {
      // 3. Corroded berry-crimson waste reagent drum with acid-eaten mid seam bubbling green
      p('#1d1820', 7, 6, 18, 21);
      p('#823550', 8, 7, 16, 19);
      p('#b04d70', 9, 7, 7, 18);
      p('#542134', 19, 7, 5, 19);
      p('#cfa046', 8, 8, 16, 3);
      p('#f0ca72', 9, 8, 7, 1);
      p('#262c32', 7, 12, 18, 2);
      p('#262c32', 7, 20, 18, 2);
      p('#17322e', 9, 14, 7, 6);
      p('#2d8672', 10, 15, 6, 5);
      p('#62d69f', 10, 16, 4, 4);
      p('#a8f48c', 11, 17, 2, 2);
      p('#3ea888', 9, 20, 4, 6);
      p('#9ce878', 10, 21, 2, 4);
      p('#2c7d6dcc', 4, 24, 13, 4);
      p('#6bd8a3', 6, 25, 8, 2);
      p('#586873', 8, 5, 15, 3);
      p('#8ea3b0', 9, 5, 7, 1);
    } else {
      // 4. Twin compact reagent canisters: left pink Heat reagent tank, right popped toxic green tank!
      // Left taller Koyori-pink pressurized heat-reagent canister
      p('#191c24', 4, 7, 11, 20);
      p('#a64874', 5, 8, 9, 18);
      p('#de72a2', 6, 8, 4, 17);
      p('#6b2c4b', 11, 8, 3, 18);
      p('#dde6eb', 5, 13, 9, 3);
      p('#23292e', 7, 14, 5, 1);
      p('#8ca2ad', 7, 5, 5, 3);
      p('#cce0e8', 8, 5, 2, 1);
      // Right shorter ice-cyan canister with popped cap foaming toxic lime!
      p('#172026', 16, 11, 11, 16);
      p('#357c94', 17, 12, 9, 14);
      p('#5cb4d1', 18, 12, 4, 13);
      p('#225263', 23, 12, 3, 14);
      p('#262d33', 17, 17, 9, 3);
      p('#f0729e', 19, 18, 5, 1);
      p('#277d6b', 18, 8, 7, 4);
      p('#54c99f', 19, 9, 5, 3);
      p('#a8f48c', 20, 9, 3, 2);
      p('#48bd97', 20, 12, 2, 13);
      p('#9ce878', 21, 14, 1, 9);
      p('#389c82cc', 17, 25, 11, 3);
      p('#7b8f9c', 14, 16, 3, 2);
    }
  } else if (kind === 'crate') {
    // holoX Experimental Supply Case with glowing pink/cyan reagent vials & sneaky mayo bottle!
    const w = width - 6;
    p('#1a1d24', 3, 7, w, 19);
    p('#424e5a', 4, 8, w - 2, 17);
    p('#657685', 5, 8, w - 4, 3);
    p('#2c353f', 5, 21, w - 4, 4);
    // Reinforced metallic case ribs
    for (const sx of [5, Math.floor(w / 2), w - 6]) {
      p('#758796', sx, 9, 4, 15);
      p('#343f4a', sx + 3, 9, 1, 15);
    }
    // Pink holoX seal tape & gold hazard tag
    p('#d65a8e', 6, 14, Math.floor(w / 2) - 8, 3);
    p('#cfa046', Math.floor(w / 2) + 4, 14, Math.floor(w / 2) - 8, 3);
    // Open top showing bubbling green foam, neon-pink flask, cyan flask, and cream-yellow mayo bottle!
    p('#172328', 10, 5, w - 20, 5);
    p('#48bd97', 12, 6, w - 24, 4);
    p('#a0ec82', 15, 7, Math.max(6, w - 34), 2);
    p('#f072a6', 16, 3, 4, 5); // glowing pink reagent vial
    p('#ffd0e4', 17, 4, 2, 2);
    p('#56d4f0', w - 23, 4, 4, 4); // cyan cooling vial
    // Cheeky Koyori mayonnaise bottle (cream body + red cap!)
    p('#f5ecc8', Math.floor(w / 2) - 1, 3, 4, 5);
    p('#d94b54', Math.floor(w / 2), 2, 2, 2);
  } else if (kind === 'scanner') {
    // Koyori's Signature Pink Reagent Lab Bench (3 tiles wide!):
    // White-steel bench + bubbling pink Erlenmeyer flask + cyan distillation coil + green tubes + mayo bottle!
    const w = width - 4;
    p('#171e26', 2, 8, w, 18);
    // Clean white-silver lab countertop & dark steel cabinet underneath
    p('#475763', 3, 14, w - 2, 11);
    p('#2a343d', 4, 19, w - 4, 6);
    p('#c7d5dc', 3, 9, w - 2, 6);
    p('#e6f0f4', 4, 9, w - 4, 2);
    p('#94a8b3', 4, 14, w - 4, 1);
    // Pink Koyori lab stripe along cabinet drawers
    p('#d95e92', 6, 17, w - 12, 2);
    for (const dx of [10, 34, 62]) {
      if (dx + 14 < w) {
        p('#202830', dx, 20, 14, 4);
        p('#8fa3ae', dx + 4, 21, 6, 1);
      }
    }
    // Left: Glowing Pink Erlenmeyer Flask bubbling with pink vapor!
    p('#241824', 9, 4, 12, 9);
    p('#d64e88', 10, 7, 10, 5);
    p('#fa9ac2', 11, 8, 8, 3);
    p('#cce4ec', 13, 3, 4, 4);
    p('#ffb8d6', 14, 1, 3, 2);
    p('#ffe4f0', 12, 8, 2, 2);
    // Center: Tri-reagent Telemetry Monitor & Test-Tube Stand (Pink / Cyan / Toxic Green!)
    const mx = Math.floor(w / 2) - 12;
    p('#1c242c', mx, 2, 24, 12);
    p('#607482', mx + 1, 3, 22, 10);
    p('#15262c', mx + 3, 5, 18, 6);
    // Tri-reagent wave bars on screen
    p('#f072a6', mx + 5, 7, 4, 3);
    p('#56d4f0', mx + 10, 6, 4, 4);
    p('#7ce896', mx + 15, 7, 4, 3);
    p('#ffffff', mx + 6, 6, 2, 1);
    // Right: Cyan cooling spiral flask + mini green beaker + Koyori's mayonnaise bottle!
    const rx = w - 28;
    p('#1a2b34', rx, 4, 10, 9);
    p('#32a8cf', rx + 1, 6, 8, 6);
    p('#8ce8ff', rx + 2, 7, 5, 3);
    p('#48bd97', rx + 12, 6, 5, 7);
    p('#a8f48c', rx + 13, 7, 3, 3);
    // Tiny cream-yellow Mayo bottle with red cap sitting on right edge of Koyori's bench!
    p('#f5ecc8', rx + 19, 6, 4, 7);
    p('#e6d28e', rx + 20, 9, 2, 2);
    p('#d94b54', rx + 20, 4, 2, 2);
  } else if (kind === 'cage') {
    // High-security Experimental Slime Containment Enclosure (3 tiles wide)
    const w = width - 4;
    p('#171e25', 2, 3, w, 23);
    p('#556773', 3, 4, w - 2, 21);
    p('#1a282e', 5, 6, w - 6, 17);
    // Glowing slime specimens & sealed reagent jars inside bays
    const bays = Math.max(2, Math.floor((w - 10) / 22));
    for (let i = 0; i < bays; i++) {
      const bx = 7 + i * 22;
      // Glass containment dome with glowing slime creature inside (alternating green & pink!)
      const pink = i % 2 === 1;
      p('#263840', bx, 9, 18, 13);
      p(pink ? '#b84878' : '#2d8672', bx + 2, 12, 14, 9);
      p(pink ? '#f28cb6' : '#66d8a2', bx + 4, 13, 10, 6);
      p(pink ? '#ffe0ee' : '#d8ffba', bx + 6, 14, 2, 2);
      p('#1b242a', bx + 7, 16, 1, 1);
      p('#1b242a', bx + 11, 16, 1, 1);
    }
    // Reinforced steel mesh bars + pink/gold bio-lock
    for (let vx = 6; vx < w - 4; vx += 5) p('#94abb888', vx, 6, 1, 17);
    p('#d66294', 4, 22, w - 8, 2);
    p('#f0ca72', Math.floor(w / 2) - 2, 16, 5, 5);
    p('#23292e', Math.floor(w / 2) - 1, 18, 3, 2);
  } else if (kind === 'rack') {
    // Tall Laboratory Tri-Reagent Flask Shelf (Pink Heat / Cyan Cool / Toxic Green vials + white binders)
    const w = width - 4;
    p('#181f26', 2, 2, w, 24);
    p('#2d3a44', 4, 4, w - 4, 20);
    for (const px of [3, w - 3]) {
      p('#748996', px, 2, 3, 24);
      p('#a6bcc8', px, 2, 1, 22);
    }
    for (const sy of [12, 22]) {
      p('#627582', 4, sy, w - 4, 3);
      p('#9cb2be', 4, sy, w - 4, 1);
    }
    // Upper shelf: glowing pink flasks, cyan flasks, white lab binders, green vials
    p('#c84c82', 9, 5, 9, 7);
    p('#fa9ac2', 11, 6, 5, 4);
    p('#2e96bc', 21, 5, 9, 7);
    p('#86e4fc', 23, 6, 5, 4);
    p('#2b7d6d', 33, 5, 8, 7);
    p('#86eb9a', 35, 6, 4, 5);
    if (w > 64) {
      // White Koyori research binders with pink spines
      p('#d6e0e6', 46, 4, 5, 8);
      p('#e06498', 52, 4, 5, 8);
      p('#d6e0e6', 58, 4, 5, 8);
      // Extra glowing reagent bottles
      p('#c84c82', 67, 5, 8, 7);
      p('#fa9ac2', 69, 6, 4, 4);
      p('#2b7d6d', 77, 5, 8, 7);
      p('#86eb9a', 79, 6, 4, 4);
    }
    // Lower shelf: reagent crates & test-tube trays
    p('#566773', 10, 15, 20, 7);
    p('#e672a4', 13, 17, 14, 2);
    if (w > 64) {
      p('#445866', 36, 15, 18, 7);
      p('#56d4f0', 39, 17, 12, 2);
      p('#2b7d6d', 59, 15, 22, 7);
      p('#7ce896', 62, 17, 16, 3);
    }
  } else {
    // Stainless-steel Lab Reagent Trolley Cart loaded with pink & cyan flasks + clipboard
    const w = width - 6;
    p('#182026', 3, 15, w, 10);
    p('#7a8e9c', 4, 16, w - 2, 5);
    p('#b6cad4', 5, 16, w - 4, 1);
    // Chrome push handle
    p('#9cb2be', w - 4, 5, 3, 14);
    p('#e87ca8', w - 6, 5, 5, 2);
    // Loaded lab tray: pink Erlenmeyer flask, cyan beaker, green vial, white clipboard
    p('#c84c82', 8, 8, 9, 8);
    p('#fa9ac2', 10, 9, 5, 5);
    p('#2e96bc', 19, 9, 8, 7);
    p('#86e4fc', 21, 10, 4, 4);
    p('#48bd97', 29, 10, 6, 6);
    p('#a8f48c', 30, 11, 4, 3);
    if (w > 46) {
      p('#dde6ea', 38, 10, 9, 6);
      p('#e06498', 40, 11, 5, 1);
      p('#54646e', 40, 13, 5, 1);
    }
    // Caster wheels
    for (const wx of [7, w - 11]) {
      p('#1b2024', wx, 22, 6, 5);
      p('#7b8f9c', wx + 1, 23, 4, 3);
    }
  }
}

function drawDownShutter(p, left, top) {
  if (p.ctx && labForgeActive() && getLabForge('lab_down_shutter')) {
    // 2-tile wall-flush underground laboratory blast airlock shutter + oozing threshold shadow
    p('#12171d', left, top + 3, 64, 29);
    p('#243039', left, top + 4, 64, 28);
    p('#38a88540', left + 8, top + 29, 48, 5);
    drawLabForgeGrounded(p.ctx, 'lab_down_shutter', left + 32, top + 31);
    return;
  }
  // Underground Lab Blast Airlock Shutter to next lab level, pink-gold hazard bar + glowing green leak!
  p('#151b21', left - 2, top, 68, 32);
  p('#627582', left, top + 2, 64, 28);
  p('#9bb0bc', left + 1, top + 2, 62, 2);
  // Top Koyori-lab status header bar + twin pink-red beacons
  p('#232b33', left + 4, top + 3, 56, 5);
  for (const bx of [8, 52]) {
    p('#d64e88', left + bx, top + 4, 4, 3);
    p('#ffd0e4', left + bx + 1, top + 4, 2, 1);
  }
  p('#e67aa8', left + 20, top + 4, 24, 3);
  p('#232930', left + 24, top + 5, 16, 1);
  // Reinforced stainless shutter slats
  p('#32404a', left + 5, top + 9, 54, 19);
  for (let sy = 11; sy <= 25; sy += 4) {
    p('#516470', left + 6, top + sy, 52, 2);
    p('#212a32', left + 6, top + sy + 2, 52, 1);
  }
  // Alternating Koyori pink & amber lab hazard band
  for (let i = 0; i < 48; i += 8) {
    p(i % 16 === 0 ? '#d96294' : '#cfa046', left + 8 + i, top + 16, 4, 4);
    p('#1d2228', left + 12 + i, top + 16, 4, 4);
  }
  // Glowing green mutagen seeping out underneath the sealed lab airlock!
  p('#267a6a', left + 6, top + 27, 52, 4);
  p('#52c49e', left + 10, top + 28, 44, 3);
  p('#a2ef80', left + 18, top + 29, 28, 2);
}

function drawWarehouseZoneFloor(paint, zone) {
  // Permanent in-game art rule: NEVER draw artificial tinted zone boxes or dark shutter-like slabs on open doorways!
  // Open 2-tile portals keep continuous lab epoxy floor flowing straight through, with only subtle 2px flush guide ticks along the side jambs.
  if (labForgeActive()) {
    if (zone.openPortals && zone.openPortals.length) {
      for (const pt of zone.openPortals) {
        if (pt.kind === 'door') continue; // Real 1-tile D-1 sliding doors are rendered by HoloPortalDoorFit!
        const tx = pt.x * 32;
        const ty = pt.y * 32;
        const tw = pt.w * 32;
        const th = pt.h * 32;
        if (pt.w > pt.h) {
          // Horizontal open passage (walking North <-> South): crisp flush vertical curb ticks on left & right wall ends only!
          paint('#1a222966', tx, ty, 3, th);
          paint('#1a222966', tx + tw - 3, ty, 3, th);
          paint('#e06c9c78', tx + 3, ty + 4, 2, 8);
          paint('#cfa04678', tx + 3, ty + th - 12, 2, 8);
          paint('#e06c9c78', tx + tw - 5, ty + 4, 2, 8);
          paint('#cfa04678', tx + tw - 5, ty + th - 12, 2, 8);
        } else {
          // Vertical open passage (walking West <-> East): flush horizontal curb ticks on top & bottom wall ends only!
          paint('#1a222966', tx, ty, tw, 3);
          paint('#1a222966', tx, ty + th - 3, tw, 3);
          paint('#e06c9c78', tx + 4, ty + 3, 8, 2);
          paint('#cfa04678', tx + tw - 12, ty + 3, 8, 2);
          paint('#e06c9c78', tx + 4, ty + th - 5, 8, 2);
          paint('#cfa04678', tx + tw - 12, ty + th - 5, 8, 2);
        }
      }
    }
    return;
  }
  const inset = zone.walled ? 1 : 0;
  const x = zone.x + inset;
  const y = zone.y + inset;
  const width = zone.width - inset * 2;
  const height = zone.height - inset * 2;
  const { band } = zone;
  const left = x * 32;
  const top = y * 32;
  paint(`${band}24`, left + 2, top + 2, width * 32 - 4, height * 32 - 4);
  for (let t = 0; t < width; t++) {
    paint(`${band}b0`, left + t * 32 + 5, top + 4, 22, 2);
    paint(`${band}b0`, left + t * 32 + 5, top + height * 32 - 6, 22, 2);
  }
  for (let t = 0; t < height; t++) {
    paint(`${band}80`, left + 4, top + t * 32 + 6, 2, 20);
    paint(`${band}80`, left + width * 32 - 6, top + t * 32 + 6, 2, 20);
  }
}

function drawWarehouseZoneProps(paint, zone) {
  const { x, y, band, props } = zone;
  const left = x * 32;
  const top = y * 32;
  for (const [kind, dx, dy, span] of props) {
    drawWarehouseProp(paint, kind, left + dx * 32, top + dy * 32, span * 32, band);
  }
}

function drawWarehouseZone(paint, zone) {
  drawWarehouseZoneFloor(paint, zone);
  drawWarehouseZoneProps(paint, zone);
}

function drawRunePedestal(paint, cx, cy) {
  const left = cx * 32;
  const top = cy * 32;
  const p = (c, x, y, w, h) => paint(c, left + x, top + y, w, h);
  if (paint.ctx && labForgeActive() && getLabForge('lab_rune_pedestal')) {
    const ctx = paint.ctx;
    // Soft luminous radial tri-reagent floor aura beneath Koyori's Reagent Rune
    const gx = left + 16;
    const gy = top + 18;
    if (typeof HoloPixelLight !== 'undefined') {
      HoloPixelLight.drawGlow(ctx, gx, gy, 54, 54, ['rgba(116, 236, 176, 0.34)', 'rgba(232, 124, 168, 0.22)']);
    } else {
      const rad = ctx.createRadialGradient(gx, gy, 4, gx, gy, 54);
      rad.addColorStop(0, 'rgba(116, 236, 176, 0.34)');
      rad.addColorStop(0.45, 'rgba(232, 124, 168, 0.22)');
      rad.addColorStop(1, 'rgba(232, 124, 168, 0)');
      ctx.fillStyle = rad;
      ctx.fillRect(left - 44, top - 40, 120, 116);
    }
    // Crisp recessed octagonal brass-ring floor seal & grounded base shadow
    p('#171e25', -6, -2, 44, 38);
    p('#323d48', -4, 0, 40, 34);
    p('#c8a25078', -2, 2, 36, 1);
    p('#c8a25078', -2, 31, 36, 1);
    p('#e06c9c78', -2, 2, 1, 30);
    p('#e06c9c78', 33, 2, 1, 30);
    p('rgba(6, 10, 14, 0.45)', 0, 24, 34, 8);
    p('rgba(4, 8, 12, 0.68)', 2, 26, 28, 5);
    drawLabForgeGrounded(ctx, 'lab_rune_pedestal', left + 16, top + 30);
    return;
  }
  // Radiant tri-reagent floor halo under Koyori's Reagent Rune
  p('#e87ca828', -14, -10, 60, 52);
  p('#52c49e30', -6, -4, 44, 40);
  // Stepped steel-and-gold lab containment plinth
  p('#161d24', 2, 20, 28, 10);
  p('#566873', 4, 21, 24, 7);
  p('#92a8b4', 5, 21, 22, 2);
  p('#cfa046', 6, 25, 20, 2);
  // Glowing Koyori Reagent Rune: golden frame with tiny coyote-ear crest + tri-reagent pink/cyan/lime core!
  p('#3b2430', 9, 4, 14, 17);
  p('#d6a449', 10, 5, 12, 15);
  p('#f8dc8c', 11, 5, 10, 2);
  // Tiny pink-gold coyote ear tips crowning the rune emblem
  p('#e87ca8', 10, 3, 3, 2);
  p('#e87ca8', 19, 3, 3, 2);
  p('#ffd0e4', 11, 3, 1, 1);
  p('#ffd0e4', 20, 3, 1, 1);
  // Luminous tri-reagent crystal core (Pink top -> Cyan mid -> Toxic Lime base)
  p('#de548a', 12, 7, 8, 4);
  p('#fa9ac2', 13, 8, 6, 2);
  p('#3cb8dc', 12, 11, 8, 3);
  p('#8ce8ff', 13, 11, 6, 2);
  p('#48ba88', 12, 14, 8, 4);
  p('#a6f288', 14, 14, 4, 3);
  p('#ffffff', 15, 10, 2, 2);
  // Sparkles
  p('#ffd0e4', 6, 6, 2, 2);
  p('#9ce878', 24, 8, 2, 2);
  p('#8ce8ff', 23, 18, 2, 1);
}

function drawVaultDoor(paint, x, y) {
  const left = x * 32;
  const top = y * 32;
  const p = (c, ox, oy, w, h) => paint(c, left + ox, top + oy, w, h);
  if (paint.ctx && labForgeActive() && getLabForge('lab_vault_door')) {
    p('#12171d', 0, 0, 64, 32);
    // Soft warm-gold & emerald threshold glow on floor directly south of 3F Rune Vault blast gate
    p('rgba(214, 174, 84, 0.18)', 4, 30, 56, 7);
    p('rgba(82, 196, 158, 0.24)', 14, 31, 36, 4);
    drawLabForgeGrounded(paint.ctx, 'lab_vault_door', left + 32, top + 32);
    return;
  }
  // 2-tile golden & Koyori-pink reinforced blast gate leading into the 3F Core Rune Vault
  p('#171e24', 0, 2, 64, 28);
  p('#cfa046', 1, 3, 62, 3);
  p('#f5d57e', 2, 3, 60, 1);
  // Twin reinforced steel vault jambs with Koyori-pink containment lock bars
  for (const jx of [2, 52]) {
    p('#566873', jx, 6, 10, 22);
    p('#8fa5b2', jx + 1, 7, 8, 2);
    p('#e06498', jx + 2, 13, 6, 3);
    p('#cfa046', jx + 2, 18, 6, 2);
  }
  p('#28333b', 12, 6, 40, 22);
  for (let i = 0; i < 36; i += 8) {
    p(i % 16 === 0 ? '#e06498cc' : '#cfa046cc', 14 + i, 24, 4, 3);
    p('#1c2228', 18 + i, 24, 4, 3);
  }
  p('#52c49e66', 24, 12, 16, 4);
}

function drawFinalSiloFloor(paint, map) {
  const { siloRing, runeVault } = map;
  if (!siloRing || !runeVault) return;
  const { arena } = runeVault;
  const { portals } = siloRing;

  // 1. Recessed cardinal lab approach lanes (Koyori pink-teal guide rails + golden center dashes)
  const lanes = [
    { x: 38, y: 7, w: 4, h: arena.y - 8, vert: true },
    { x: 38, y: arena.y + arena.height + 1, w: 4, h: 62 - (arena.y + arena.height + 1), vert: true },
    { x: 6, y: 33, w: arena.x - 7, h: 4, vert: false },
    { x: arena.x + arena.width + 1, y: 33, w: 73 - (arena.x + arena.width + 1), h: 4, vert: false },
  ];
  for (const lane of lanes) {
    const lx = lane.x * 32;
    const ly = lane.y * 32;
    const lw = lane.w * 32;
    const lh = lane.h * 32;
    paint('#1d273088', lx, ly, lw, lh);
    if (lane.vert) {
      paint('#e06c9c88', lx + 3, ly, 2, lh);
      paint('#e06c9c88', lx + lw - 5, ly, 2, lh);
      for (let ty = 0; ty < lane.h; ty++) {
        paint('#cfa04688', lx + lw / 2 - 2, ly + ty * 32 + 9, 4, 14);
      }
    } else {
      paint('#e06c9c88', lx, ly + 3, lw, 2);
      paint('#e06c9c88', lx, ly + lh - 5, lw, 2);
      for (let tx = 0; tx < lane.w; tx++) {
        paint('#cfa04688', lx + tx * 32 + 9, ly + lh / 2 - 2, 14, 4);
      }
    }
  }

  // 2. Skip artificial floating outer promenade box in forge mode (keep clean continuous 3F silo concrete)
  if (!labForgeActive()) {
    const px = (arena.x - 3) * 32;
    const py = (arena.y - 3) * 32;
    const pw = (arena.width + 6) * 32;
    const ph = (arena.height + 6) * 32;
    paint('#e06c9c3a', px, py, pw, 2);
    paint('#e06c9c3a', px, py + ph - 2, pw, 2);
    paint('#e06c9c3a', px, py, 2, ph);
    paint('#e06c9c3a', px + pw - 2, py, 2, ph);
  }

  // 3. Unmistakably OPEN cardinal passage markers into the Central Core Arena (continuous floor straight through!)
  for (const pt of portals) {
    const tx = pt.x * 32;
    const ty = pt.y * 32;
    const tw = pt.w * 32;
    const th = pt.h * 32;
    if (pt.w > pt.h) {
      paint('#1d273088', tx, ty, tw, th);
      paint('#e06c9c90', tx + 2, ty + 2, 2, th - 4);
      paint('#e06c9c90', tx + tw - 4, ty + 2, 2, th - 4);
      paint('#cfa04690', tx + tw / 2 - 2, ty + 9, 4, 14);
    } else {
      paint('#1d273088', tx, ty, tw, th);
      paint('#e06c9c90', tx + 2, ty + 2, tw - 4, 2);
      paint('#e06c9c90', tx + 2, ty + th - 4, tw - 4, 2);
      paint('#cfa04690', tx + 9, ty + th / 2 - 2, 14, 4);
    }
  }
}

function pBar(paint, x, y, w, h, pink) {
  paint(pink ? '#e06c9ccc' : '#cfa046cc', x, y, w, h);
}

function drawWarehouse(context, map, zones, wallDecorations, extras, stairsUp) {
  const size = 32;
  const { w, h, cells } = map;
  const { slimeTiles, grates, looseProps, oozeWalls } = extras;
  const floor = (x, y) => x >= 0 && y >= 0 && x < w && y < h && cells[y * w + x] !== StreetGen.WALL;
  const paint = (color, x, y, width, height) => {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  };
  paint.ctx = context;
  const useForge = labForgeActive();
  context.imageSmoothingEnabled = false;
  paint('#12171d', 0, 0, w * size, h * size);

  const wallDecorKeys = new Set(wallDecorations.map(d => d.y * w + d.x));
  const vertDoorKeys = new Set((map.labDoors || []).filter(d => d.isVert).map(d => d.y * w + d.x));
  const horizDoorKeys = new Set((map.labDoors || []).filter(d => !d.isVert).map(d => d.y * w + d.x));
  const isWallOrVertDoor = (nx, ny) => !floor(nx, ny) || vertDoorKeys.has(ny * w + nx);
  const isWallOrHorizDoor = (nx, ny) => !floor(nx, ny) || horizDoorKeys.has(ny * w + nx);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const left = x * size;
      const top = y * size;
      const k = y * w + x;
      if (floor(x, y)) {
        drawFloorTile(paint, left, top, x, y, grates.has(k));
        if (useForge) {
          // 6px North & West wall ambient-occlusion drop shadows grounding every room & corridor
          if (!floor(x, y - 1)) {
            paint('rgba(8, 12, 16, 0.42)', left, top, 32, 3);
            paint('rgba(8, 12, 16, 0.18)', left, top + 3, 32, 4);
          }
          if (!floor(x - 1, y)) {
            paint('rgba(8, 12, 16, 0.28)', left, top, 3, 32);
            paint('rgba(8, 12, 16, 0.12)', left + 3, top, 3, 32);
          }
        }
      } else if (floor(x, y + 1) && !vertDoorKeys.has((y + 1) * w + x)) {
        // Treat horizontally adjacent H-doors as connected wall so the 6px roof coping runs uninterrupted across H-door jambs!
        const horizWallFloor = (nx, ny) => floor(nx, ny) && !horizDoorKeys.has(ny * w + nx);
        drawWallTile(paint, left, top, oozeWalls.has(k) && !(useForge && wallDecorKeys.has(k)), (x * 37 + y * 17) & 255, x, y, horizWallFloor);
      } else if (useForge) {
        const wp = getLabWallParts();
        const fn = !isWallOrVertDoor(x, y - 1);
        const fs = !isWallOrVertDoor(x, y + 1);
        const fw = !isWallOrHorizDoor(x - 1, y);
        const fe = !isWallOrHorizDoor(x + 1, y);
        const touchesAnyFloor = fn || fs || fw || fe ||
          floor(x - 1, y - 1) || floor(x + 1, y - 1) ||
          floor(x - 1, y + 1) || floor(x + 1, y + 1);
        if (wp && touchesAnyFloor) {
          const vidx = labHash2(x, y, 631) % 3;
          const didx = labHash2(x, y, 919) % 6;
          context.drawImage(wp.deck[didx], left, top);
          if (fn) context.drawImage(wp.edgeT[vidx], left, top);
          if (fs) context.drawImage(wp.edgeB[vidx], left, top + 28);
          if (fw) context.drawImage(wp.edgeL[vidx], left, top);
          if (fe) context.drawImage(wp.edgeR[vidx], left + 28, top);

          if (fn && fw) drawLabCornerCap(paint, left, top, true, false, false, false);
          if (fn && fe) drawLabCornerCap(paint, left + 28, top, false, true, false, false);
          if (fs && fw) drawLabCornerCap(paint, left, top + 28, false, false, true, false);
          if (fs && fe) drawLabCornerCap(paint, left + 28, top + 28, false, false, false, true);

          if (!fn && !fw && floor(x - 1, y - 1)) drawLabCornerCap(paint, left, top, false, false, false, true);
          if (!fn && !fe && floor(x + 1, y - 1)) drawLabCornerCap(paint, left + 28, top, false, false, true, false);
          if (!fs && !fw && floor(x - 1, y + 1)) drawLabCornerCap(paint, left, top + 28, false, true, false, false);
          if (!fs && !fe && floor(x + 1, y + 1)) drawLabCornerCap(paint, left + 28, top + 28, true, false, false, false);
        } else if (fn || fw || fe) {
          if (fn) {
            paint('#2a3640', left, top, size, 4);
            paint('#748996', left, top, size, 1);
            paint('#495c68', left, top + 1, size, 2);
          }
          if (fw) {
            paint('#2a3640', left, top, 4, size);
            paint('#748996', left, top, 1, size);
            paint('#495c68', left + 1, top, 2, size);
          }
          if (fe) {
            paint('#2a3640', left + 28, top, 4, size);
            paint('#748996', left + 31, top, 1, size);
            paint('#495c68', left + 29, top, 2, size);
          }
        }
      } else if (floor(x - 1, y) || floor(x + 1, y)) {
        if (floor(x - 1, y)) {
          paint('#3a4852', left, top, 3, size);
          paint('#667b87', left, top, 1, size);
        }
        if (floor(x + 1, y)) {
          paint('#3a4852', left + 29, top, 3, size);
          paint('#667b87', left + 31, top, 1, size);
        }
      }
    }
  }

  if (map.siloRing) drawFinalSiloFloor(paint, map);
  // Draw grounded zone work-bay mats BEFORE acid puddles so toxic slime glows identically bright everywhere!
  for (const zone of zones) drawWarehouseZoneFloor(paint, zone);

  // Real 6.3 D-1 Koyori Lab Automatic Sliding Doors (closed/open, horizontal & vertical, 0px wall-fitted!)
  if (map.labDoors && map.labDoors.length) {
    const baseSnap = document.createElement('canvas');
    baseSnap.width = context.canvas.width;
    baseSnap.height = context.canvas.height;
    baseSnap.getContext('2d').drawImage(context.canvas, 0, 0);
    const vimg = getLabForge('wall_vert_0');
    for (const d of map.labDoors) {
      const key = d.isOpen ? 'door_lab_open' : 'door_lab_closed';
      const img = useForge ? getLabForge(key) : null;
      if (img && typeof HoloPortalDoorFit !== 'undefined') {
        HoloPortalDoorFit.drawFittedDoor(context, baseSnap, d.x, d.y, img, {
          isVert: d.isVert,
          isOpen: d.isOpen,
          vimg,
        });
      } else {
        // Crisp ?art=code fallback door
        const px = d.x * 32, py = d.y * 32;
        paint('#556b7a', px + 2, py + 2, 28, 4);
        paint('#e06c9c', px + 8, py + 3, 16, 2);
        if (!d.isOpen) {
          paint('#263a47', px + 4, py + 6, 24, 24);
          paint('#68d4ee', px + 6, py + 8, 8, 10);
          paint('#68d4ee', px + 18, py + 8, 8, 10);
          paint('#cfa046', px + 15, py + 6, 2, 24);
        } else {
          paint('#465c6a', px + 2, py + 6, 5, 24);
          paint('#465c6a', px + 25, py + 6, 5, 24);
        }
      }
    }
  }

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const k = y * w + x;
      if (floor(x, y) && slimeTiles.has(k)) drawSlimeOverlay(paint, x, y, slimeTiles, w);
    }
  }

  for (const { id, sprite, x, y } of wallDecorations) {
    const forgeKey = `lab_wall_${id}`;
    if (useForge && getLabForge(forgeKey)) {
      const img = getLabForge(forgeKey);
      const hasLeftWall = !floor(x - 1, y) && floor(x - 1, y + 1);
      const hasRightWall = !floor(x + 1, y) && floor(x + 1, y + 1);
      if (img.naturalWidth > 32 && (!hasLeftWall || !hasRightWall)) {
        // Clip wide wall pipe cleanly to the wall face when perched on an outer corner
        context.save();
        context.beginPath();
        context.rect(hasLeftWall ? x * size - 6 : x * size, y * size + 4, (hasLeftWall ? 6 : 0) + size + (hasRightWall ? 6 : 0), 28);
        context.clip();
        drawLabForgeCentered(context, forgeKey, x * size, y * size + 5, 32, 22);
        context.restore();
      } else {
        drawLabForgeCentered(context, forgeKey, x * size, y * size + 5, 32, 22);
      }
    } else {
      context.drawImage(sprite, x * size, y * size);
    }
  }
  for (const zone of zones) drawWarehouseZoneProps(paint, zone);
  for (const prop of looseProps) {
    drawWarehouseProp(paint, prop.kind, prop.x * size, prop.y * size, prop.span * size, prop.band);
  }

  // Upward entrance stairs + pink-gold decontamination lab entry mat
  const { upstairs, start, exitDoor, runeVault } = map;
  paint('#252f38', upstairs.x * 32 - 2, upstairs.y * 32 - 2, 36, 36);
  paint('#e06c9c', upstairs.x * 32 - 2, upstairs.y * 32 - 2, 36, 2);
  paint('#cfa046', upstairs.x * 32 - 2, upstairs.y * 32 + 32, 36, 2);
  if (stairsUp && stairsUp.complete && stairsUp.naturalWidth > 0) {
    context.drawImage(stairsUp, upstairs.x * 32, upstairs.y * 32, 32, 32);
  } else {
    paint('#28272a', upstairs.x * 32 + 2, upstairs.y * 32 + 3, 28, 26);
    paint('#84786a', upstairs.x * 32 + 4, upstairs.y * 32 + 5, 24, 20);
  }
  paint('#e06c9caa', start.x * 32 + 4, start.y * 32 + 2, 24, 2);

  if (exitDoor) {
    drawDownShutter(paint, (exitDoor.x + 1) * 32, (exitDoor.y + 1) * 32);
  }
  if (runeVault) {
    drawVaultDoor(paint, runeVault.door.x, runeVault.door.y);
    drawRunePedestal(paint, runeVault.rune.x, runeVault.rune.y);
  }

  // PixelCore 2D Computed Light Map for Koyori's Secret Laboratory (1-3F)
  if (typeof HoloPixelLight !== 'undefined' && typeof HoloPixelLight.applyComputedLightMap === 'function') {
    const tileMask = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const k = y * w + x;
        if (floor(x, y)) tileMask[k] = 2;
        else tileMask[k] = floor(x, y + 1) ? 1 : 0;
      }
    }
    const points = [];
    const additiveGlows = [];

    // Subsampled mutagenic bio-lime glow from floor acid pools (1 light per 2x2 slime cell)
    const seenSlime = new Set();
    for (const k of slimeTiles) {
      const sx = k % w;
      const sy = (k - sx) / w;
      const ck = ((sy >> 1) << 8) | (sx >> 1);
      if (seenSlime.has(ck)) continue;
      seenSlime.add(ck);
      points.push({ x: (sx + 0.5) * 32, y: (sy + 0.5) * 32, rx: 68, ry: 56, color: [88, 224, 152], intensity: 0.36, soft: true });
    }

    // Wall alarm beacons, glowing reagent pipes & bio-waste chutes
    for (const d of wallDecorations) {
      const wx = d.x * 32 + 16;
      const wy = d.y * 32 + 18;
      if (d.id === 'beacon') {
        points.push({ x: wx, y: wy + 12, rx: 72, ry: 58, color: [242, 128, 178], intensity: 0.50, soft: true });
        additiveGlows.push([wx - 5, wy - 1, 13, 10, ['rgba(244,120,174,0.34)', 'rgba(244,120,174,0.10)']]);
      } else if (d.id === 'chute') {
        points.push({ x: wx, y: wy + 12, rx: 60, ry: 48, color: [96, 232, 158], intensity: 0.42, soft: true });
        additiveGlows.push([wx, wy + 5, 13, 8, ['rgba(120,242,164,0.28)', 'rgba(54,196,136,0.08)']]);
      } else if (d.id === 'pipe') {
        points.push({ x: wx, y: wy + 12, rx: 64, ry: 50, color: [110, 212, 236], intensity: 0.38, soft: true });
      }
    }

    // Laboratory vats, benches, cages & official Koyori/Joshu-kun statues
    const allProps = [];
    for (const z of zones) {
      for (const [kind, dx, dy, span] of z.props) allProps.push({ kind, x: z.x + dx, y: z.y + dy, span });
    }
    for (const p of looseProps) allProps.push(p);
    for (const pr of allProps) {
      const px = (pr.x + pr.span * 0.5) * 32;
      const py = pr.y * 32 + 16;
      if (pr.kind === 'vat') {
        points.push({ x: px, y: py, rx: 92, ry: 76, color: [112, 224, 188], intensity: 0.52, soft: true });
        additiveGlows.push([px - 14, py - 10, 18, 16, ['rgba(96,238,166,0.26)', 'rgba(52,188,144,0.08)']]);
        additiveGlows.push([px + 14, py - 10, 18, 16, ['rgba(246,136,188,0.26)', 'rgba(220,96,154,0.08)']]);
      } else if (pr.kind === 'broken-vat') {
        points.push({ x: px, y: py + 4, rx: 84, ry: 68, color: [98, 228, 152], intensity: 0.44, soft: true });
      } else if (pr.kind === 'scanner') {
        points.push({ x: px, y: py, rx: 100, ry: 78, color: [242, 146, 198], intensity: 0.48, soft: true });
        additiveGlows.push([px, py - 8, 20, 12, ['rgba(120,224,248,0.22)', 'rgba(242,140,192,0.10)']]);
      } else if (pr.kind === 'koyori-statue' || pr.kind === 'joshukun') {
        points.push({ x: px, y: py - 6, rx: 78, ry: 68, color: [248, 174, 214], intensity: 0.54, soft: true });
      }
    }

    // Subtle cyan/pink biometric indicator glow on automatic sliding lab doors
    for (const d of map.labDoors || []) {
      const dx = (d.x + 0.5) * 32;
      const dy = (d.y + 0.5) * 32;
      points.push({
        x: dx, y: dy, rx: 56, ry: 48,
        color: d.isOpen ? [112, 232, 198] : [236, 138, 186],
        intensity: 0.34, soft: true,
      });
    }

    // Upward stairs decontamination light, airlock shutter & 3F Core Rune Vault climax lighting
    points.push({ x: (upstairs.x + 0.5) * 32, y: (upstairs.y + 0.5) * 32, rx: 92, ry: 76, color: [242, 166, 204], intensity: 0.56, soft: true });
    if (exitDoor) {
      const ex = (exitDoor.x + 2) * 32;
      const ey = (exitDoor.y + 2) * 32;
      points.push({ x: ex, y: ey, rx: 108, ry: 86, color: [238, 182, 118], intensity: 0.62, soft: true });
      additiveGlows.push([ex, ey - 10, 26, 12, ['rgba(244,132,184,0.26)', 'rgba(104,234,162,0.12)']]);
    }
    if (runeVault) {
      const dx = (runeVault.door.x + 1) * 32;
      const dy = (runeVault.door.y + 0.6) * 32;
      points.push({ x: dx, y: dy, rx: 112, ry: 88, color: [246, 202, 116], intensity: 0.66, soft: true });
      const rx = runeVault.rune.x * 32 + 16;
      const ry = runeVault.rune.y * 32 + 16;
      points.push({ x: rx, y: ry, rx: 158, ry: 132, color: [246, 152, 202], intensity: 0.72, soft: true });
      points.push({ x: rx, y: ry - 10, rx: 96, ry: 82, color: [118, 236, 208], intensity: 0.64, soft: true });
      additiveGlows.push([rx, ry - 4, 34, 30, ['rgba(255,232,244,0.34)', 'rgba(116,238,204,0.18)', 'rgba(242,138,194,0.08)']]);
    }

    HoloPixelLight.applyComputedLightMap(context, {
      bounds: { x: 0, y: 0, w: w * size, h: h * size },
      ambient: map.level === 2 ? [0.64, 0.69, 0.75] : [0.68, 0.73, 0.79],
      tileMask,
      tileCols: w,
      tileRows: h,
      tileSize: size,
      wallLightGain: 0.68,
      bayerSteps: 5,
      landBloom: 0.14,
      maxAdd: 0.90,
      points,
    });

    for (const [gx, gy, grx, gry, stops] of additiveGlows) {
      HoloPixelLight.drawGlow(context, gx, gy, grx, gry, stops, { blend: 'lighter' });
    }
  }
}
