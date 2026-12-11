// HoloCrawl Shared 16-bit Pixel Lighting Renderer (Option C: 3-Step + 4x4 Ordered Bayer Pixel Dither)
// Replaces smooth radial/linear canvas gradients with crisp 1x integer-pixel stepped + Bayer-dithered lighting.
// Preserves multi-stop hue shifts, elliptical floor spills, volumetric spotlight beams, and swamp mist.
// Live toggle: append ?light=smooth to any preview URL to compare against legacy smooth gradients.
const HoloPixelLight = (() => {
  const BAYER4 = [
     0,  8,  2, 10,
    12,  4, 14,  6,
     3, 11,  1,  9,
    15,  7, 13,  5,
  ];

  const stampCache = new Map();
  const MAX_CACHE = 256;

  let forcedMode = null;
  const initialSmooth = (() => {
    try {
      return new URLSearchParams(window.location.search).get('light') === 'smooth';
    } catch (_) {
      return false;
    }
  })();

  function isSmoothMode() {
    if (forcedMode === 'smooth') return true;
    if (forcedMode === 'pixel') return false;
    try {
      const q = new URLSearchParams(window.location.search).get('light');
      if (q === 'smooth') return true;
      if (q === 'pixel') return false;
    } catch (_) {}
    return initialSmooth;
  }

  function setMode(mode) {
    forcedMode = (mode === 'smooth' || mode === 'pixel') ? mode : null;
  }

  function parseColor(str) {
    if (!str) return [255, 255, 255, 0];
    if (Array.isArray(str)) return str;
    const s = String(str).trim();
    const m = s.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i);
    if (m) {
      return [
        Math.max(0, Math.min(255, Math.round(parseFloat(m[1])))),
        Math.max(0, Math.min(255, Math.round(parseFloat(m[2])))),
        Math.max(0, Math.min(255, Math.round(parseFloat(m[3])))),
        m[4] !== undefined ? Math.max(0, Math.min(1, parseFloat(m[4]))) : 1,
      ];
    }
    if (s[0] === '#') {
      const hex = s.slice(1);
      if (hex.length === 6 || hex.length === 8) {
        const r = parseInt(hex.slice(0, 2), 16);
        const g = parseInt(hex.slice(2, 4), 16);
        const b = parseInt(hex.slice(4, 6), 16);
        const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
        return [r, g, b, a];
      }
    }
    return [255, 224, 150, 0.24];
  }

  function toRgbaString(c) {
    return `rgba(${c[0]},${c[1]},${c[2]},${Number(c[3].toFixed(4))})`;
  }

  // Convert 1, 2, or 3 CSS color stops into 3 discrete 16-bit lighting bands [core, mid, outer]
  function buildBands(stops) {
    const raw = (Array.isArray(stops) ? stops : [stops]).filter(Boolean).map(parseColor);
    if (raw.length === 0) {
      return [[255, 220, 140, 0.22], [255, 200, 120, 0.10], [255, 180, 100, 0.04]];
    }
    if (raw.length === 1) {
      const [r, g, b, a] = raw[0];
      return [
        [r, g, b, a * 0.94],
        [r, g, b, a * 0.46],
        [r, g, b, a * 0.17],
      ];
    }
    if (raw.length === 2) {
      const [r0, g0, b0, a0] = raw[0];
      const [r1, g1, b1, a1] = raw[1];
      const midA = Math.min(a0 * 0.72, Math.max(a1 * 1.02, a0 * 0.34));
      const outA = Math.min(midA * 0.48, Math.max(a1 * 0.42, a0 * 0.14));
      return [
        [r0, g0, b0, a0 * 0.94],
        [r1, g1, b1, midA],
        [r1, g1, b1, outA],
      ];
    }
    const [r0, g0, b0, a0] = raw[0];
    const [r1, g1, b1, a1] = raw[1];
    const [r2, g2, b2, a2] = raw[2];
    return [
      [r0, g0, b0, a0 * 0.95],
      [r1, g1, b1, a1 * 0.96],
      [r2, g2, b2, a2 * 0.96],
    ];
  }

  function cachePut(key, canvas) {
    if (stampCache.size >= MAX_CACHE) {
      const oldest = stampCache.keys().next().value;
      stampCache.delete(oldest);
    }
    stampCache.set(key, canvas);
  }

  // Build cached 1x offscreen stamp for circular or elliptical radial 3-step + 4x4 Bayer glow
  function buildRadialStamp(rx, ry, bands, style) {
    const irx = Math.max(2, Math.round(rx));
    const iry = Math.max(2, Math.round(ry));
    const key = `R:${style}:${irx}x${iry}:${bands.map(c => c.map(v => Math.round(v * 255)).join(',')).join('|')}`;
    const cached = stampCache.get(key);
    if (cached) return cached;

    const w = irx * 2 + 1;
    const h = iry * 2 + 1;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const gctx = canvas.getContext('2d');
    const img = gctx.createImageData(w, h);
    const data = img.data;

    const compact = Math.max(irx, iry) < 14 && style !== 'mist';
    const isMist = style === 'mist';
    const b0 = bands[0];
    const b1 = bands[1];
    const b2 = bands[2];
    const invRx = 1 / irx;
    const invRy = 1 / iry;

    for (let y = 0; y < h; y++) {
      const ny = (y - iry) * invRy;
      const ny2 = ny * ny;
      const byRow = (y & 3) << 2;
      for (let x = 0; x < w; x++) {
        const nx = (x - irx) * invRx;
        const d2 = nx * nx + ny2;
        if (d2 > 1) continue;
        const d = Math.sqrt(d2);
        const bayer = (BAYER4[byRow | (x & 3)] + 0.5) / 16;

        let chosen = null;
        if (isMist) {
          // Delicate 2-band Bayer mist for swamp fog pockets (no hard rings)
          if (d < 0.28) {
            chosen = b0;
          } else if (d < 0.62) {
            const t = (d - 0.28) / 0.34;
            chosen = bayer < t ? b1 : b0;
          } else {
            const t = (d - 0.62) / 0.38;
            chosen = bayer < t ? null : b1;
          }
        } else if (compact) {
          // Crisp 2-step Bayer halo for compact lamps/flares (r < 14)
          if (d < 0.28) {
            chosen = b0;
          } else if (d < 0.56) {
            const t = (d - 0.28) / 0.28;
            chosen = bayer < t ? b1 : b0;
          } else if (d < 0.72) {
            chosen = b1;
          } else {
            const t = (d - 0.72) / 0.28;
            chosen = bayer < t ? null : b1;
          }
        } else {
          // Signature Option C: 3-step discrete bands + 4x4 ordered Bayer pixel dither
          if (d < 0.22) {
            chosen = b0;
          } else if (d < 0.40) {
            const t = (d - 0.22) / 0.18;
            chosen = bayer < t ? b1 : b0;
          } else if (d < 0.56) {
            chosen = b1;
          } else if (d < 0.74) {
            const t = (d - 0.56) / 0.18;
            chosen = bayer < t ? b2 : b1;
          } else if (d < 0.84) {
            chosen = b2;
          } else {
            const t = (d - 0.84) / 0.16;
            chosen = bayer < t ? null : b2;
          }
        }

        if (chosen && chosen[3] > 0.004) {
          const off = (y * w + x) << 2;
          data[off] = chosen[0];
          data[off + 1] = chosen[1];
          data[off + 2] = chosen[2];
          data[off + 3] = Math.max(1, Math.min(255, Math.round(chosen[3] * 255)));
        }
      }
    }

    gctx.putImageData(img, 0, 0);
    cachePut(key, canvas);
    return canvas;
  }

  function drawSmoothRadial(ctx, cx, cy, rx, ry, stops, opts) {
    const raw = (Array.isArray(stops) ? stops : [stops]).filter(Boolean).map(parseColor);
    const clip = opts && opts.clipRect;
    ctx.save();
    if (clip) {
      ctx.beginPath();
      ctx.rect(clip[0], clip[1], clip[2], clip[3]);
      ctx.clip();
    }
    const rMax = Math.max(rx, ry);
    const scaleX = rx / rMax;
    const scaleY = ry / rMax;
    ctx.translate(cx, cy);
    ctx.scale(scaleX, scaleY);
    const g = ctx.createRadialGradient(0, 0, Math.min(4, rMax * 0.08), 0, 0, rMax);
    if (raw.length === 1) {
      g.addColorStop(0, toRgbaString(raw[0]));
      g.addColorStop(1, `rgba(${raw[0][0]},${raw[0][1]},${raw[0][2]},0)`);
    } else if (raw.length === 2) {
      g.addColorStop(0, toRgbaString(raw[0]));
      g.addColorStop(0.55, toRgbaString(raw[1]));
      g.addColorStop(1, `rgba(${raw[1][0]},${raw[1][1]},${raw[1][2]},0)`);
    } else {
      g.addColorStop(0, toRgbaString(raw[0]));
      g.addColorStop(0.36, toRgbaString(raw[1]));
      g.addColorStop(0.72, toRgbaString(raw[2]));
      g.addColorStop(1, `rgba(${raw[2][0]},${raw[2][1]},${raw[2][2]},0)`);
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rMax, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /**
   * Draw a crisp 1x 16-bit stepped + 4x4 Bayer dithered circular or elliptical light glow.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} cx - Center X in 1x canvas pixels
   * @param {number} cy - Center Y in 1x canvas pixels
   * @param {number} rx - Horizontal radius (pixels)
   * @param {number|null} ry - Vertical radius (pixels; defaults to rx for circular glow)
   * @param {string|string[]} stops - 1 to 3 CSS color strings [core, mid?, outer?]
   * @param {object} [opts] - { clipRect: [x,y,w,h], style: 'glow'|'mist' }
   */
  function drawGlow(ctx, cx, cy, rx, ry, stops, opts) {
    const rX = Math.max(2, rx || 0);
    const rY = Math.max(2, (ry !== null && ry !== undefined) ? ry : rX);
    if (isSmoothMode()) {
      drawSmoothRadial(ctx, cx, cy, rX, rY, stops, opts);
      return;
    }
    const style = (opts && opts.style) || 'glow';
    const bands = buildBands(stops);
    const stamp = buildRadialStamp(rX, rY, bands, style);
    const dx = Math.round(cx - Math.round(rX));
    const dy = Math.round(cy - Math.round(rY));
    const clip = opts && opts.clipRect;

    if (clip) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(clip[0], clip[1], clip[2], clip[3]);
      ctx.clip();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(stamp, dx, dy);
      ctx.restore();
    } else {
      const prevSmooth = ctx.imageSmoothingEnabled;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(stamp, dx, dy);
      ctx.imageSmoothingEnabled = prevSmooth;
    }
  }

  function drawMist(ctx, cx, cy, rx, ry, stops, opts) {
    drawGlow(ctx, cx, cy, rx, ry, stops, Object.assign({}, opts, { style: 'mist' }));
  }

  // Point-in-polygon check (even-odd rule) for volumetric spotlight/projector beam rasterization
  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      const intersect = ((yi > py) !== (yj > py)) &&
        (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  /**
   * Draw a 1x pixel-grid 3-step + 4x4 Bayer dithered volumetric polygon beam (projector / followspot).
   * @param {CanvasRenderingContext2D} ctx
   * @param {Array<[number, number]>} pts - Polygon vertices
   * @param {number} x0 - Gradient axis start X
   * @param {number} y0 - Gradient axis start Y
   * @param {number} x1 - Gradient axis end X
   * @param {number} y1 - Gradient axis end Y
   * @param {string[]} stops - 1 to 3 CSS color strings [near, mid?, far?]
   * @param {object} [opts] - { fadeToZero: boolean (default true) }
   */
  function drawBeam(ctx, pts, x0, y0, x1, y1, stops, opts) {
    if (!pts || pts.length < 3) return;
    const fadeToZero = !opts || opts.fadeToZero !== false;

    if (isSmoothMode()) {
      const raw = (Array.isArray(stops) ? stops : [stops]).filter(Boolean).map(parseColor);
      ctx.save();
      const grad = ctx.createLinearGradient(x0, y0, x1, y1);
      if (raw.length === 1) {
        grad.addColorStop(0, toRgbaString(raw[0]));
        grad.addColorStop(1, fadeToZero ? `rgba(${raw[0][0]},${raw[0][1]},${raw[0][2]},0)` : toRgbaString(raw[0]));
      } else if (raw.length === 2) {
        grad.addColorStop(0, toRgbaString(raw[0]));
        grad.addColorStop(0.55, toRgbaString(raw[1]));
        grad.addColorStop(1, fadeToZero ? `rgba(${raw[1][0]},${raw[1][1]},${raw[1][2]},0)` : toRgbaString(raw[1]));
      } else {
        grad.addColorStop(0, toRgbaString(raw[0]));
        grad.addColorStop(0.55, toRgbaString(raw[1]));
        grad.addColorStop(fadeToZero ? 0.84 : 1, toRgbaString(raw[2]));
        if (fadeToZero) grad.addColorStop(1, `rgba(${raw[2][0]},${raw[2][1]},${raw[2][2]},0)`);
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      return;
    }

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const [px, py] of pts) {
      if (px < minX) minX = px;
      if (py < minY) minY = py;
      if (px > maxX) maxX = px;
      if (py > maxY) maxY = py;
    }
    const ix0 = Math.floor(minX);
    const iy0 = Math.floor(minY);
    const w = Math.max(1, Math.ceil(maxX) - ix0 + 1);
    const h = Math.max(1, Math.ceil(maxY) - iy0 + 1);

    const bands = buildBands(stops);
    const b0 = bands[0], b1 = bands[1], b2 = bands[2];
    const vx = x1 - x0;
    const vy = y1 - y0;
    const len2 = Math.max(1, vx * vx + vy * vy);

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const gctx = canvas.getContext('2d');
    const img = gctx.createImageData(w, h);
    const data = img.data;

    for (let y = 0; y < h; y++) {
      const wy = iy0 + y + 0.5;
      const byRow = ((iy0 + y) & 3) << 2;
      for (let x = 0; x < w; x++) {
        const wx = ix0 + x + 0.5;
        if (!pointInPoly(wx, wy, pts)) continue;
        let t = ((wx - x0) * vx + (wy - y0) * vy) / len2;
        if (t < 0) t = 0;
        if (t > 1) t = 1;
        const bayer = (BAYER4[byRow | ((ix0 + x) & 3)] + 0.5) / 16;

        let chosen = null;
        if (fadeToZero) {
          if (t < 0.24) {
            chosen = b0;
          } else if (t < 0.44) {
            const u = (t - 0.24) / 0.20;
            chosen = bayer < u ? b1 : b0;
          } else if (t < 0.58) {
            chosen = b1;
          } else if (t < 0.74) {
            const u = (t - 0.58) / 0.16;
            chosen = bayer < u ? b2 : b1;
          } else if (t < 0.84) {
            chosen = b2;
          } else {
            const u = (t - 0.84) / 0.16;
            chosen = bayer < u ? null : b2;
          }
        } else {
          if (t < 0.26) {
            chosen = b0;
          } else if (t < 0.48) {
            const u = (t - 0.26) / 0.22;
            chosen = bayer < u ? b1 : b0;
          } else if (t < 0.68) {
            chosen = b1;
          } else if (t < 0.86) {
            const u = (t - 0.68) / 0.18;
            chosen = bayer < u ? b2 : b1;
          } else {
            chosen = b2;
          }
        }

        if (chosen && chosen[3] > 0.004) {
          const off = (y * w + x) << 2;
          data[off] = chosen[0];
          data[off + 1] = chosen[1];
          data[off + 2] = chosen[2];
          data[off + 3] = Math.max(1, Math.min(255, Math.round(chosen[3] * 255)));
        }
      }
    }

    gctx.putImageData(img, 0, 0);
    const prevSmooth = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(canvas, ix0, iy0);
    ctx.imageSmoothingEnabled = prevSmooth;
  }

  return {
    drawGlow,
    drawMist,
    drawBeam,
    isSmoothMode,
    setMode,
  };
})();
if (typeof window !== 'undefined') window.HoloPixelLight = HoloPixelLight;
