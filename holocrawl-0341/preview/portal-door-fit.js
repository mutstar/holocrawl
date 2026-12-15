// HoloCrawl Shared Silhouette-Hugging Portal Door-Wall Spandrel Integrator
// Seamlessly embeds 28x31 D-1 arched doors into both horizontal (wall/glass/grate + 6px coping)
// and vertical (wall_vert / glass_vert / grate_vert / monolithic roof) barriers with 0px floor gaps.
const HoloPortalDoorFit = (() => {
  const silCache = new Map();

  function getSilhouette(img) {
    const key = img.currentSrc || img.src || `${img.naturalWidth}x${img.naturalHeight}`;
    if (silCache.has(key)) return silCache.get(key);
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    const data = g.getImageData(0, 0, w, h).data;
    const topY = new Int16Array(w);
    for (let x = 0; x < w; x++) {
      let ty = h;
      for (let y = 0; y < h; y++) {
        if (data[(y * w + x) * 4 + 3] > 20) {
          ty = y;
          break;
        }
      }
      topY[x] = ty;
    }
    const res = { w, h, topY };
    silCache.set(key, res);
    return res;
  }

  // Draw one fitted door tile at (tx, ty) directly into ctx (whose backing canvas already has floors + walls drawn).
  function drawFittedDoor(ctx, baseCanvas, tx, ty, img, opts = {}) {
    const TILE = opts.tileSize || 32;
    const isVert = Boolean(opts.isVert);
    const isOpen = Boolean(opts.isOpen);
    const px = tx * TILE;
    const py = ty * TILE;

    if (!img || !img.naturalWidth) return false;

    const sil = getSilhouette(img);
    const dx = Math.floor((TILE - sil.w) / 2);
    const dy = TILE - sil.h;
    const rightStart = dx + sil.w;

    ctx.save();
    ctx.imageSmoothingEnabled = false;

    if (!isVert) {
      // Horizontal wall/glass/grate door: pull exact adjacent wall/mullion columns + 6px roof coping
      // right across the 2px side jambs AND curved upper arch spandrels (0px floating floor gap!)
      const srcLeftX = Math.max(0, px - 2);
      const srcRightX = Math.min(baseCanvas.width - 1, px + TILE + 1);
      for (let cx = 0; cx < dx; cx++) {
        ctx.drawImage(baseCanvas, srcLeftX, py, 1, TILE, px + cx, py, 1, TILE);
      }
      for (let cx = rightStart; cx < TILE; cx++) {
        ctx.drawImage(baseCanvas, srcRightX, py, 1, TILE, px + cx, py, 1, TILE);
      }
      const mid = sil.w >> 1;
      for (let col = 0; col < sil.w; col++) {
        const sh = Math.min(TILE, dy + sil.topY[col] + 1);
        if (sh > 0) {
          ctx.drawImage(baseCanvas, col < mid ? srcLeftX : srcRightX, py, 1, sh, px + dx + col, py, 1, sh);
        }
      }
      // Subtle architectural recess shadow along left/right jamb seams
      if (dx >= 1) {
        ctx.fillStyle = 'rgba(8, 10, 16, 0.36)';
        ctx.fillRect(px + dx - 1, py + 6, 1, TILE - 6);
      }
      if (rightStart < TILE) {
        ctx.fillStyle = 'rgba(8, 10, 16, 0.36)';
        ctx.fillRect(px + rightStart, py + 6, 1, TILE - 6);
      }
    } else {
      // Vertical wall/glass/grate door: pull exact north rendered vertical tile (wall_vert, glass_vert,
      // grate_vert, OR connected monolithic masonry roof!) continuously into side rails AND curved arch spandrels!
      ctx.fillStyle = 'rgba(8, 10, 16, 0.28)';
      ctx.fillRect(px - 2, py, 2, TILE);
      ctx.fillStyle = 'rgba(8, 10, 16, 0.38)';
      ctx.fillRect(px + TILE, py, 3, TILE);

      const hasNorthCanvas = py >= TILE;
      const vimg = opts.vimg || null;
      if (hasNorthCanvas) {
        const ny = py - TILE;
        if (dx > 0) ctx.drawImage(baseCanvas, px, ny, dx + 1, TILE, px, py, dx + 1, TILE);
        if (rightStart < TILE) {
          ctx.drawImage(baseCanvas, px + rightStart - 1, ny, TILE - rightStart + 1, TILE, px + rightStart - 1, py, TILE - rightStart + 1, TILE);
        }
        for (let col = 0; col < sil.w; col++) {
          const sh = Math.min(TILE, dy + sil.topY[col] + 1);
          if (sh > 0) {
            ctx.drawImage(baseCanvas, px + dx + col, ny + TILE - sh, 1, sh, px + dx + col, py, 1, sh);
          }
        }
      } else if (vimg) {
        if (dx > 0) ctx.drawImage(vimg, 0, 0, dx + 1, TILE, px, py, dx + 1, TILE);
        if (rightStart < TILE) {
          ctx.drawImage(vimg, rightStart - 1, 0, TILE - rightStart + 1, TILE, px + rightStart - 1, py, TILE - rightStart + 1, TILE);
        }
        for (let col = 0; col < sil.w; col++) {
          const sh = Math.min(TILE, dy + sil.topY[col] + 1);
          if (sh > 0) ctx.drawImage(vimg, dx + col, 0, 1, sh, px + dx + col, py, 1, sh);
        }
      }
    }

    // Soft curved inner lintel shadow when the double door is open
    if (isOpen) {
      for (let col = 4; col < sil.w - 4; col++) {
        const op = dy + sil.topY[col] + 3;
        if (op < TILE - 2) {
          ctx.fillStyle = 'rgba(8, 10, 16, 0.44)';
          ctx.fillRect(px + dx + col, py + op, 1, 2);
          ctx.fillStyle = 'rgba(8, 10, 16, 0.20)';
          ctx.fillRect(px + dx + col, py + op + 2, 1, 2);
        }
      }
    }

    ctx.drawImage(img, px + dx, py + dy);
    ctx.restore();
    return true;
  }

  return { drawFittedDoor, getSilhouette };
})();

if (typeof window !== 'undefined') window.HoloPortalDoorFit = HoloPortalDoorFit;
