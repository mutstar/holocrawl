// HoloCrawl Shared 16-bit DCSS Water Renderer (Deep / Shallow / Shorelines / Depth Transitions)
// Torus-seamless 128x128 (4x4 tile) 16-bit pixel-art water surfaces with flowing horizontal ripples,
// zero 32x32 grid seams, subtle organic bank shadows, and smooth shallow-to-deep drop-offs.
const HoloWater = (() => {
  const THEMES = {
    dungeon: {
      deep:        ['#081b27', '#0b2333', '#0f2d40', '#14394f', '#1c4860', '#397791'],
      shallow:     ['#1b4b59', '#225e6e', '#2b7284', '#388799', '#4f9fae', '#8dd0d6'],
      shelf:       ['#103446', '#16475a', '#1e5a6d'],
      foamDeep:    'rgba(78, 146, 168, 0.34)',
      foamShallow: 'rgba(156, 224, 230, 0.44)',
      rimDeep:     'rgba(3, 10, 17, 0.78)',
      rimShallow:  'rgba(10, 36, 46, 0.56)',
    },
    shrine: {
      deep:        ['#071c1e', '#0a2528', '#0f3235', '#154144', '#1e5354', '#3f8a84'],
      shallow:     ['#18524e', '#206660', '#297c74', '#38948a', '#52aea0', '#96dcd0'],
      shelf:       ['#0f3b3c', '#164f4d', '#1e635f'],
      foamDeep:    'rgba(86, 166, 156, 0.34)',
      foamShallow: 'rgba(164, 232, 220, 0.44)',
      rimDeep:     'rgba(3, 12, 13, 0.78)',
      rimShallow:  'rgba(10, 40, 38, 0.56)',
    },
    lagoon: {
      deep:        ['#092038', '#0e2c4a', '#133a5f', '#1a4b76', '#246090', '#509cc4'],
      shallow:     ['#1b627d', '#247896', '#2e90ae', '#40a8c2', '#5dc1d4', '#a8ebf0'],
      shelf:       ['#134466', '#1b5a7f', '#247096'],
      foamDeep:    'rgba(106, 186, 218, 0.38)',
      foamShallow: 'rgba(182, 240, 246, 0.48)',
      rimDeep:     'rgba(5, 16, 30, 0.72)',
      rimShallow:  'rgba(14, 48, 66, 0.50)',
    },
    swamp: {
      deep:        ['#0b1817', '#10221f', '#162d29', '#1d3a33', '#26493f', '#3d695a'],
      shallow:     ['#1e3830', '#27463b', '#325648', '#3f6856', '#527c68', '#7ea690'],
      shelf:       ['#152b26', '#1c3730', '#24443b'],
      foamDeep:    'rgba(78, 114, 98, 0.28)',
      foamShallow: 'rgba(136, 174, 152, 0.34)',
      rimDeep:     'rgba(5, 12, 11, 0.80)',
      rimShallow:  'rgba(14, 28, 24, 0.58)',
    },
    neonpool: {
      deep:        ['#081629', '#0d223d', '#133154', '#1a426e', '#24588a', '#4fa3c7'],
      shallow:     ['#16536b', '#1e6b85', '#27859f', '#39a2b9', '#56c2d6', '#9ff3fa'],
      shelf:       ['#103759', '#174c73', '#20638c'],
      foamDeep:    'rgba(96, 188, 224, 0.40)',
      foamShallow: 'rgba(176, 246, 252, 0.52)',
      rimDeep:     'rgba(4, 10, 22, 0.78)',
      rimShallow:  'rgba(12, 42, 60, 0.52)',
    },
    moat: {
      deep:        ['#0b1a2d', '#112540', '#183457', '#204570', '#2c5a8c', '#6398c4'],
      shallow:     ['#1e4e72', '#28648e', '#347ca9', '#4897c2', '#6ab4d8', '#b8e4f5'],
      shelf:       ['#14375a', '#1d4c77', '#276392'],
      foamDeep:    'rgba(124, 178, 218, 0.36)',
      foamShallow: 'rgba(198, 232, 248, 0.48)',
      rimDeep:     'rgba(6, 14, 26, 0.76)',
      rimShallow:  'rgba(16, 42, 64, 0.52)',
    },
    starwater: {
      deep:        ['#070816', '#0c0f26', '#121636', '#1b224c', '#293368', '#a8dcff'],
      shallow:     ['#171c3d', '#212854', '#2d366e', '#3e4a8c', '#5868b0', '#d8f4ff'],
      shelf:       ['#111532', '#19204a', '#242f66'],
      foamDeep:    'rgba(148, 198, 255, 0.36)',
      foamShallow: 'rgba(212, 238, 255, 0.50)',
      rimDeep:     'rgba(4, 5, 14, 0.84)',
      rimShallow:  'rgba(14, 17, 40, 0.58)',
      stars:       true,
    },
    glacial: {
      deep:        ['#091730', '#0e2347', '#153261', '#1e447d', '#2d5c9e', '#88cdf7'],
      shallow:     ['#1f4d7a', '#2b6699', '#3b82b8', '#56a1d6', '#7ec2eb', '#dcf4ff'],
      shelf:       ['#13315c', '#1c4478', '#275996'],
      foamDeep:    'rgba(156, 214, 250, 0.44)',
      foamShallow: 'rgba(222, 246, 255, 0.62)',
      rimDeep:     'rgba(5, 13, 28, 0.78)',
      rimShallow:  'rgba(18, 46, 76, 0.50)',
    },
    lava: {
      deep:        ['#3a0c0c', '#641710', '#a82b14', '#e4581c', '#ff982e', '#fff098'],
      shallow:     ['#541712', '#882716', '#ca491a', '#f67f28', '#ffc24a', '#fff8c4'],
      shelf:       ['#762014', '#b43a18', '#e66722'],
      foamDeep:    'rgba(255, 198, 86, 0.54)',
      foamShallow: 'rgba(255, 238, 156, 0.66)',
      rimDeep:     'rgba(26, 8, 8, 0.86)',
      rimShallow:  'rgba(48, 14, 10, 0.68)',
      bankRgbDeep:    '28,8,6',
      bankRgbShallow: '54,16,10',
      embers:      true,
    },
  };

  const sheetCache = new Map();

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

  function hexToRgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  // Exact torus-periodic 128x128 16-bit pixel-art water surface.
  // Emphasizes calm horizontal flowing ripples (4:1 horizontal stretch) over broad depth basins.
  function buildSheet(themeName, kind) {
    const cacheKey = `${themeName}:${kind}`;
    if (sheetCache.has(cacheKey)) return sheetCache.get(cacheKey);
    const theme = THEMES[themeName] || THEMES.dungeon;
    const ramp = (kind === 'shallow' ? theme.shallow : theme.deep).map(hexToRgb);
    const S = 128;
    const TAU = Math.PI * 2;
    const canvas = document.createElement('canvas');
    canvas.width = S;
    canvas.height = S;
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(S, S);
    const data = img.data;
    const isShallow = kind === 'shallow';

    const field = new Float32Array(S * S);
    const crest = new Float32Array(S * S);
    for (let y = 0; y < S; y++) {
      const ty = (y / S) * TAU;
      for (let x = 0; x < S; x++) {
        const tx = (x / S) * TAU;
        // Gentle horizontal-biased phase warp (integer periodic on 128x128 torus)
        const wy = 0.72 * Math.sin(tx * 2 + ty * 1 + 0.5) + 0.36 * Math.cos(tx * 3 - ty * 2 + 1.4);
        const wx = 0.35 * Math.cos(tx * 1 + ty * 2 + 0.9);

        // Very broad, calm depth basins
        const swell =
          0.52 * Math.sin(tx * 1 + ty * 2 + wx) +
          0.48 * Math.cos(tx * 2 - ty * 1 + wy * 0.45);

        // Silky horizontal 16-bit pixel wave bands (strong horizontal continuity, gentle vertical wave)
        const r1 = Math.sin(tx * 2 + ty * 9 + wy * 1.15);
        const r2 = Math.sin(-tx * 3 + ty * 12 + wy * 0.95 + 2.1);
        const r3 = Math.cos(tx * 1 + ty * 6 - wy * 0.8 + 0.7);
        const ripple = 0.44 * r1 + 0.28 * r2 + 0.28 * r3;

        // Soft caustic ribbon highlight for shallow water
        const caustic = 1 - Math.abs(Math.sin(tx * 2 + ty * 7 + wy * 0.9) + 0.5 * Math.cos(-tx * 2 + ty * 5)) * 0.65;

        const v = isShallow
          ? 0.40 * swell + 0.42 * ripple + 0.26 * (caustic - 0.5)
          : 0.48 * swell + 0.52 * ripple;
        field[y * S + x] = v;
        crest[y * S + x] = ripple * 0.70 + (caustic - 0.45) * 0.35 + swell * 0.20;
      }
    }

    // Quantize cleanly into 5 calm 16-bit bands
    const thresholds = isShallow
      ? [-0.50, -0.18, 0.16, 0.48]
      : [-0.52, -0.18, 0.16, 0.49];
    const bands = new Uint8Array(S * S);
    for (let i = 0; i < S * S; i++) {
      const v = field[i];
      let b = 0;
      if (v > thresholds[3]) b = 4;
      else if (v > thresholds[2]) b = 3;
      else if (v > thresholds[1]) b = 2;
      else if (v > thresholds[0]) b = 1;
      bands[i] = b;
    }

    // Two-pass 5x1 horizontal pixel smoothing -> sleek horizontal 16-bit water ribbons (zero blobby specks)
    const smooth1 = new Uint8Array(S * S);
    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const a = bands[row + ((x - 2) & 127)];
        const b = bands[row + ((x - 1) & 127)];
        const c = bands[row + x];
        const d = bands[row + ((x + 1) & 127)];
        const e = bands[row + ((x + 2) & 127)];
        if (b === d) smooth1[row + x] = b;
        else if (a === e && (a === b || a === d)) smooth1[row + x] = a;
        else smooth1[row + x] = c;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const rgb = ramp[smooth1[i]];
      const o = i * 4;
      data[o] = rgb[0];
      data[o + 1] = rgb[1];
      data[o + 2] = rgb[2];
      data[o + 3] = 255;
    }

    // Sparse, delicate curved horizontal 16-bit wave crest glints (5-10px wide, 1px tall)
    const glintRgb = ramp[5];
    const placed = [];
    const targetGlints = isShallow ? 22 : 14;
    for (let attempt = 0; attempt < 500 && placed.length < targetGlints; attempt++) {
      const h = hash2(attempt, isShallow ? 73 : 29, 913);
      const gx = h & 127;
      const gy = (h >>> 7) & 127;
      if (crest[gy * S + gx] < (isShallow ? 0.44 : 0.48)) continue;
      let tooClose = false;
      for (const [px, py] of placed) {
        let dx = Math.abs(gx - px); if (dx > 64) dx = 128 - dx;
        let dy = Math.abs(gy - py); if (dy > 64) dy = 128 - dy;
        if (dx < 20 && dy < 12) { tooClose = true; break; }
      }
      if (tooClose) continue;
      placed.push([gx, gy]);

      const len = 5 + ((h >>> 15) % 6); // 5..10px smooth horizontal glint
      const bow = (h >>> 19) & 1;
      const putPx = (px, py, rgb) => {
        const o = (((py & 127) * S) + (px & 127)) * 4;
        data[o] = rgb[0];
        data[o + 1] = rgb[1];
        data[o + 2] = rgb[2];
        data[o + 3] = 255;
      };
      for (let i = 0; i < len; i++) {
        const tip = (i === 0 || i === len - 1);
        const dy = tip && bow ? 1 : 0;
        putPx(gx + i, gy + dy, tip ? ramp[4] : glintRgb);
        if (!tip && i % 2 === 1) putPx(gx + i, gy + dy + 1, isShallow ? ramp[2] : ramp[1]);
      }
    }

    // Optional DCSS dngn_starwater twinkling astral star specks (torus-periodic 128x128)
    if (theme.stars) {
      const starCols = [
        [234, 246, 255],
        [136, 232, 255],
        [204, 174, 255],
      ];
      const putStar = (px, py, rgb) => {
        const o = (((py & 127) * S) + (px & 127)) * 4;
        data[o] = rgb[0];
        data[o + 1] = rgb[1];
        data[o + 2] = rgb[2];
        data[o + 3] = 255;
      };
      const starCount = isShallow ? 34 : 52;
      for (let i = 0; i < starCount; i++) {
        const h = hash2(i, isShallow ? 401 : 197, 1307);
        const sx = h & 127;
        const sy = (h >>> 7) & 127;
        const col = starCols[(h >>> 14) % starCols.length];
        putStar(sx, sy, col);
        if ((h >>> 18) % 5 === 0) {
          const halo = isShallow ? ramp[4] : ramp[3];
          putStar(sx - 1, sy, halo);
          putStar(sx + 1, sy, halo);
          putStar(sx, sy - 1, halo);
          putStar(sx, sy + 1, halo);
        }
      }
    }

    // Optional volcanic molten magma ember sparks & hot crust bubbles (torus-periodic 128x128)
    if (theme.embers) {
      const emberCols = [
        [255, 244, 168],
        [255, 186, 64],
        [255, 114, 34],
      ];
      const putEmber = (px, py, rgb) => {
        const o = (((py & 127) * S) + (px & 127)) * 4;
        data[o] = rgb[0];
        data[o + 1] = rgb[1];
        data[o + 2] = rgb[2];
        data[o + 3] = 255;
      };
      const emberCount = isShallow ? 30 : 40;
      for (let i = 0; i < emberCount; i++) {
        const h = hash2(i, isShallow ? 613 : 331, 2029);
        const ex = h & 127;
        const ey = (h >>> 7) & 127;
        if (smooth1[ey * S + ex] < 2) continue;
        const col = emberCols[(h >>> 14) % emberCols.length];
        putEmber(ex, ey, col);
        if ((h >>> 18) % 3 === 0) {
          putEmber(ex + 1, ey, ramp[4]);
          putEmber(ex, ey + 1, ramp[3]);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    sheetCache.set(cacheKey, canvas);
    return canvas;
  }

  function shoreWave(coord) {
    const a = Math.sin(coord * 0.19) + 0.55 * Math.cos(coord * 0.37 + 1.1);
    return a > 0.55 ? 2 : a > -0.35 ? 1 : 0;
  }

  // Organic irregular shoreline sheen signal (long calm gaps, soft 5-10px curls — NEVER mechanical dashed lines)
  function organicFoam(coord, salt) {
    const v = Math.sin(coord * 0.17 + salt) + 0.7 * Math.cos(coord * 0.29 - salt * 1.7) + 0.45 * Math.sin(coord * 0.07 + 2.3);
    return v > 1.08;
  }

  function isSolid(t) {
    return t === 'wall' || t === 'land';
  }

  // Draw one 32x32 water tile at (dx, dy) in `ctx` with seamless coordinates and 8-neighbor borders.
  function drawTile(ctx, kind, mapX, mapY, neighbors = {}, dx = 0, dy = 0, opts = {}) {
    const themeName = opts.theme || 'dungeon';
    const theme = THEMES[themeName] || THEMES.dungeon;
    const isShallow = kind === 'shallow';
    const sheet = buildSheet(themeName, kind);
    const sx = (((mapX | 0) % 4) + 4) % 4 * 32;
    const sy = (((mapY | 0) % 4) + 4) % 4 * 32;

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (isShallow && opts.translucent !== false && opts.alpha !== undefined) {
      ctx.globalAlpha = opts.alpha;
    } else if (isShallow && opts.overFloor) {
      ctx.globalAlpha = 0.86;
    }
    ctx.drawImage(sheet, sx, sy, 32, 32, dx, dy, 32, 32);
    ctx.restore();

    const p = (color, x, y, w, h) => {
      ctx.fillStyle = color;
      ctx.fillRect(dx + x, dy + y, w, h);
    };

    const { n, s, e, w, nw, ne, sw, se } = neighbors;
    const wx0 = (mapX | 0) * 32;
    const wy0 = (mapY | 0) * 32;
    const foam = isShallow ? theme.foamShallow : theme.foamDeep;
    const rim = isShallow ? theme.rimShallow : theme.rimDeep;

    // 1. Smooth 16-bit stepped shelf transition where DEEP borders SHALLOW
    if (!isShallow) {
      const [sh0, sh1, sh2] = theme.shelf;
      if (n === 'shallow') {
        for (let x = 0; x < 32; x++) {
          const d = 4 + shoreWave(wx0 + x);
          p(sh2, x, 0, 1, Math.max(1, d - 3));
          p(sh1, x, Math.max(1, d - 3), 1, 2);
          p(sh0, x, Math.max(2, d - 1), 1, 2);
        }
      }
      if (s === 'shallow') {
        for (let x = 0; x < 32; x++) {
          const d = 4 + shoreWave(wx0 + x + 17);
          p(sh2, x, 32 - Math.max(1, d - 3), 1, Math.max(1, d - 3));
          p(sh1, x, 32 - Math.max(2, d - 1), 1, 2);
          p(sh0, x, 32 - d - 1, 1, 2);
        }
      }
      if (w === 'shallow') {
        for (let y = 0; y < 32; y++) {
          const d = 4 + shoreWave(wy0 + y + 9);
          p(sh2, 0, y, Math.max(1, d - 3), 1);
          p(sh1, Math.max(1, d - 3), y, 2, 1);
          p(sh0, Math.max(2, d - 1), y, 2, 1);
        }
      }
      if (e === 'shallow') {
        for (let y = 0; y < 32; y++) {
          const d = 4 + shoreWave(wy0 + y + 23);
          p(sh2, 32 - Math.max(1, d - 3), y, Math.max(1, d - 3), 1);
          p(sh1, 32 - Math.max(2, d - 1), y, 2, 1);
          p(sh0, 32 - d - 1, y, 2, 1);
        }
      }
      const drawShallowCorner = (cx, cy, sxDir, syDir) => {
        for (let iy = 0; iy < 5; iy++) for (let ix = 0; ix < 5; ix++) {
          const dist = ix + iy;
          if (dist > 4) continue;
          p(dist <= 1 ? sh2 : dist <= 2 ? sh1 : sh0, cx + sxDir * ix, cy + syDir * iy, 1, 1);
        }
      };
      if (nw === 'shallow' && n !== 'shallow' && w !== 'shallow') drawShallowCorner(0, 0, 1, 1);
      if (ne === 'shallow' && n !== 'shallow' && e !== 'shallow') drawShallowCorner(31, 0, -1, 1);
      if (sw === 'shallow' && s !== 'shallow' && w !== 'shallow') drawShallowCorner(0, 31, 1, -1);
      if (se === 'shallow' && s !== 'shallow' && e !== 'shallow') drawShallowCorner(31, 31, -1, -1);
    }

    // 2. Soft 16-bit Shoreline Overhang Shadows & Organic Lapping Sheen against Walls / Floors
    const bDeep = theme.bankRgbDeep || '4,14,22';
    const bShal = theme.bankRgbShallow || '12,44,56';
    if (isSolid(n)) {
      const wallExtra = n === 'wall' ? 2 : 0;
      for (let x = 0; x < 32; x++) {
        const wv = shoreWave(wx0 + x);
        p(rim, x, 0, 1, 1 + (wallExtra ? 1 : 0));
        p(isShallow ? `rgba(${bShal},0.34)` : `rgba(${bDeep},0.48)`, x, 1 + (wallExtra ? 1 : 0), 1, 2 + Math.min(1, wv));
        p(isShallow ? `rgba(${bShal},0.16)` : `rgba(${bDeep},0.22)`, x, 3 + wallExtra + Math.min(1, wv), 1, 2);
        if (organicFoam(wx0 + x, 0.7)) {
          p(foam, x, 2 + wallExtra + (wv > 1 ? 1 : 0), 1, 1);
        }
      }
    }
    if (isSolid(w)) {
      const wallExtra = w === 'wall' ? 1 : 0;
      for (let y = 0; y < 32; y++) {
        const wv = shoreWave(wy0 + y + 5);
        p(rim, 0, y, 1 + wallExtra, 1);
        p(isShallow ? `rgba(${bShal},0.24)` : `rgba(${bDeep},0.34)`, 1 + wallExtra, y, 1 + (wv > 0 ? 1 : 0), 1);
      }
    }
    if (isSolid(e)) {
      const wallExtra = e === 'wall' ? 1 : 0;
      for (let y = 0; y < 32; y++) {
        const wv = shoreWave(wy0 + y + 19);
        p(rim, 31 - wallExtra, y, 1 + wallExtra, 1);
        p(isShallow ? `rgba(${bShal},0.20)` : `rgba(${bDeep},0.30)`, 29 - wallExtra - (wv > 1 ? 1 : 0), y, 2, 1);
      }
    }
    if (isSolid(s)) {
      for (let x = 0; x < 32; x++) {
        const wv = shoreWave(wx0 + x + 13);
        p(rim, x, 31, 1, 1);
        p(isShallow ? `rgba(${bShal},0.22)` : `rgba(${bDeep},0.30)`, x, 30, 1, 1);
        if (organicFoam(wx0 + x, 2.9)) {
          p(foam, x, 29 - (wv > 1 ? 1 : 0), 1, 1);
        }
      }
    }

    // 3. Concave inner bank corners
    const drawCornerShadow = (cx, cy, sxDir, syDir, heavy) => {
      for (let iy = 0; iy < 4; iy++) for (let ix = 0; ix < 4; ix++) {
        const d = ix + iy;
        if (d > (heavy ? 3 : 2)) continue;
        const a = d === 0 ? 0.64 : d === 1 ? 0.36 : 0.18;
        p(isShallow ? `rgba(${bShal},${a})` : `rgba(${bDeep},${a})`, cx + sxDir * ix, cy + syDir * iy, 1, 1);
      }
    };
    if (isSolid(nw) && !isSolid(n) && !isSolid(w)) drawCornerShadow(0, 0, 1, 1, true);
    if (isSolid(ne) && !isSolid(n) && !isSolid(e)) drawCornerShadow(31, 0, -1, 1, true);
    if (isSolid(sw) && !isSolid(s) && !isSolid(w)) drawCornerShadow(0, 31, 1, -1, false);
    if (isSolid(se) && !isSolid(s) && !isSolid(e)) drawCornerShadow(31, 31, -1, -1, false);
  }

  return {
    THEMES,
    getSheet: buildSheet,
    drawTile,
  };
})();

if (typeof window !== 'undefined') window.HoloWater = HoloWater;
