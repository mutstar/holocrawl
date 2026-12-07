const glassStudioSize = {width: 8, height: 6};

function placeGlassStudio(map, avoid) {
  const {w, h, cells, seed} = map;
  const {width, height} = glassStudioSize;
  const isFloor = (x, y) => cells[y * w + x] === StreetGen.FLOOR;
  const random = StreetGen.random(seed + ':glass-studio');
  const candidates = [];
  const anchors = [map.start, map.upstairs, map.exit];
  for (let y = 2; y < h - height - 1; y++) for (let x = 2; x < w - width - 1; x++) {
    if (anchors.some(p => p.x >= x - 1 && p.x <= x + width && p.y >= y - 1 && p.y <= y + height)) continue;
    if (avoid.some(stage => x < stage.x + stage.width + 1 && x + width > stage.x - 1
        && y < stage.y + 5 && y + height > stage.y - 2)) continue;
    let clear = true;
    for (let dy = -1; dy <= height && clear; dy++) for (let dx = -1; dx <= width; dx++) {
      if (!isFloor(x + dx, y + dy)) { clear = false; break; }
    }
    if (clear) candidates.push({x, y, rank: random()});
  }
  candidates.sort((a, b) => a.rank - b.rank);
  const site = candidates[0];
  if (!site) return null;
  const door = {x: site.x + width - 1, y: site.y + Math.floor(height / 2)};
  const glass = [];
  for (let dy = 0; dy < height; dy++) for (let dx = 0; dx < width; dx++) {
    const x = site.x + dx;
    const y = site.y + dy;
    if (dx > 0 && dx < width - 1 && dy > 0 && dy < height - 1) continue;
    if (x !== door.x || y !== door.y) glass.push({x, y});
  }
  return {x: site.x, y: site.y, door, glass};
}

function createGlassStudioArt(art, mixer, microphone, forgeMap = {}) {
  const {width, height} = glassStudioSize;
  const useForge = Boolean(forgeMap.studio_mixing_console);

  if (!useForge) {
    const panel = '#45545c';
    const mullion = '#647982';
    const highlight = '#a1bac2';
    return art.sprite(width * 32, height * 32, ctx => {
      const paint = (color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
      const left = 15, right = width * 32 - 17, top = 17, bottom = height * 32 - 16;
      const doorCenter = Math.floor(height / 2) * 32 + 16;
      const doorTop = doorCenter - 12, doorBottom = doorCenter + 12, span = right - left;
      paint('#171e2380', left + 2, bottom + 3, span + 4, 4);
      paint('#39464d', left, top, span, bottom - top);
      for (let y = top + 16; y < bottom; y += 16) paint('#343f46', left + 4, y, span - 8, 1);
      paint('#505653', 53, 91, 145, 58);
      paint('#4a504f', 55, 93, 141, 54);
      paint('#686c5d', 54, 91, 143, 1);
      paint('#22292f', 60, 38, 128, 36);
      paint('#697577', 61, 37, 126, 2);
      paint('#4a5457', 61, 39, 126, 30);
      ctx.drawImage(mixer.tile, 60, 38);
      for (const x of [74, 108, 142]) {
        paint('#161e25', x, 23, 27, 19);
        paint('#36535e', x + 2, 25, 23, 12);
        paint('#597e83', x + 3, 26, 20, 1);
        paint('#8fbda9', x + 5, 29, 4, 1);
        paint('#8fbda9', x + 9, 30, 4, 1);
        paint('#8fbda9', x + 13, 28, 5, 1);
        paint('#be8b58', x + 21, 38, 2, 1);
        paint('#252e34', x + 10, 42, 8, 3);
      }
      paint('#1e272e', 112, 80, 22, 18);
      paint('#585f65', 115, 83, 16, 9);
      paint('#363d46', 114, 93, 18, 5);
      ctx.drawImage(microphone.tile, 136, 113);
      const glassFront = bottom - 27, paneColor = '#a2d5df1a', reflection = '#d5edf184', shadow = '#232f36', sideDepth = 8;
      function sidePane(edge, inner, start, end) {
        paint(paneColor, Math.min(edge, inner), start, sideDepth, end - start);
        paint(panel, edge, start, 2, end - start);
        paint('#8ba6af', inner, start, 1, end - start);
        for (let y = start + 30; y < end - 7; y += 32) paint(mullion, Math.min(edge, inner), y, sideDepth + 1, 1);
      }
      sidePane(left, left + sideDepth, top + 4, bottom);
      sidePane(right, right - sideDepth, top + 4, doorTop);
      sidePane(right, right - sideDepth, doorBottom, bottom);
      paint(panel, left, top, span + 2, 4);
      paint('#81939b', left + 1, top, span, 1);
      paint(shadow, left + 2, top + 3, span - 2, 1);
      paint(paneColor, left + 2, glassFront + 2, span - 2, bottom - glassFront - 2);
      paint(panel, left, glassFront, span + 2, 2);
      paint(highlight, left + 1, glassFront, span, 1);
      paint(shadow, left, bottom - 2, span + 2, 5);
      paint('#7c9099', left + 1, bottom - 2, span, 1);
      for (let x = left; x <= right; x += 32) paint(mullion, x, glassFront + 1, 2, bottom - glassFront - 2);
      for (const x of [left + 10, left + 105, right - 25]) {
        for (let step = 0; step < 7; step++) paint(reflection, x + step * 2, glassFront + 13 - step, 2, 1);
        for (let step = 0; step < 3; step++) paint('#b3d4db55', x + 10 + step * 2, glassFront + 14 - step, 2, 1);
      }
      paint('#515c5d', right - 6, doorTop, 14, doorBottom - doorTop);
      paint(highlight, right - 5, doorTop, 8, 2);
      paint(highlight, right - 5, doorBottom - 2, 8, 2);
      paint('#8b7752', right + 6, doorTop + 2, 1, doorBottom - doorTop - 4);
      paint('#d5a963', right, doorTop - 1, 3, 1);
      paint('#d5a963', right, doorBottom, 3, 1);
    });
  }

  return art.sprite(width * 32, height * 32, ctx => {
    const p = (color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
    const left = 14, right = width * 32 - 16, top = 16, bottom = height * 32 - 16;
    const doorCenter = Math.floor(height / 2) * 32 + 16;
    const doorTop = doorCenter - 14, doorBottom = doorCenter + 14;
    const span = right - left;

    // Grounded perimeter contact shadow
    p('rgba(10, 14, 18, 0.52)', left + 2, bottom + 3, span + 4, 5);
    p('rgba(10, 14, 18, 0.34)', right + 2, top + 6, 4, bottom - top);

    // 16-bit acoustic studio rubber deck tiles inside booth
    p('#2d373f', left, top, span, bottom - top);
    for (let y = top + 16; y < bottom; y += 16) {
      p('#263038', left + 4, y, span - 8, 1);
      p('#344049', left + 4, y + 1, span - 8, 1);
    }
    for (let x = left + 32; x < right; x += 32) {
      p('#263038', x, top + 4, 1, bottom - top - 8);
    }

    // Woven studio sound-damping rug with stitched warm-ochre border
    p('#20262b', 49, 87, 154, 62);
    p('#565c58', 50, 88, 152, 60);
    p('#7b8072', 51, 89, 150, 1);
    p('#3f4645', 52, 91, 148, 54);
    for (let ry = 94; ry < 144; ry += 4) p('#454c4b', 54, ry, 144, 1);
    p('#8f846b', 51, 146, 150, 1);

    // Producer console desk surface with beveled timber/steel trim
    p('#161d23', 56, 36, 140, 40);
    p('#7c8c94', 57, 36, 138, 2);
    p('#424e56', 57, 38, 138, 34);
    p('#283239', 57, 72, 138, 4);
    p('#8b6f4e', 58, 70, 136, 2);

    // Pure-1x Astra Studio Monitor Trio + Mixing Console + Boom Mic & Floor Monitor
    const mon = forgeMap.studio_monitor_trio;
    const mix = forgeMap.studio_mixing_console;
    const mic = forgeMap.studio_boom_mic_monitor;

    if (mon) drawStageForgeGrounded(ctx, mon, 126, 44);
    if (mix) drawStageForgeGrounded(ctx, mix, 126, 70);

    // Soft teal & warm amber monitor/VU console radial illumination
    paintStageRadialGlow(ctx, 126, 42, 54, 'rgba(98, 214, 198, 0.16)', 'rgba(72, 168, 178, 0.06)');
    paintStageRadialGlow(ctx, 126, 62, 42, 'rgba(240, 186, 98, 0.11)', 'rgba(180, 140, 80, 0.03)');

    // 16-bit broadcast engineer swivel chair (empty — pure furniture!)
    p('#141a20', 112, 79, 28, 20);
    p('#252e36', 114, 80, 24, 16);
    p('#4c5963', 115, 81, 22, 10);
    p('#7b8a94', 116, 81, 20, 2);
    p('#313c45', 116, 92, 20, 4);
    p('#141a20', 110, 85, 3, 9);
    p('#141a20', 139, 85, 3, 9);
    p('#6b7a84', 111, 85, 1, 7);
    p('#6b7a84', 140, 85, 1, 7);

    // Ground shadow & pure-1x boom mic + floor monitor inside vocal rug
    if (mic) {
      p('rgba(16, 20, 24, 0.45)', Math.round(164 - mic.naturalWidth / 2) - 1, 137, mic.naturalWidth + 2, 4);
      drawStageForgeGrounded(ctx, mic, 164, 140);
    } else {
      ctx.drawImage(microphone.tile, 136, 113);
    }

    // 16-bit gunmetal aluminum soundproof glass enclosure & mullions
    const glassFront = bottom - 28;
    const frameDark = '#182128';
    const frameMid = '#465863';
    const frameHi = '#9bb5c2';
    const mullion = '#607784';
    const paneFill = 'rgba(148, 216, 232, 0.14)';
    const glint = 'rgba(222, 245, 250, 0.56)';
    const sideDepth = 8;

    function sidePane(edge, inner, start, end) {
      const minX = Math.min(edge, inner);
      p(paneFill, minX, start, sideDepth, end - start);
      p(frameDark, edge - (edge === left ? 1 : 0), start, 3, end - start);
      p(frameMid, edge, start, 2, end - start);
      p(frameHi, inner, start, 1, end - start);
      for (let y = start + 30; y < end - 7; y += 32) {
        p(frameDark, minX, y - 1, sideDepth + 1, 3);
        p(mullion, minX, y, sideDepth + 1, 1);
      }
    }
    sidePane(left, left + sideDepth, top + 4, bottom);
    sidePane(right, right - sideDepth, top + 4, doorTop);
    sidePane(right, right - sideDepth, doorBottom, bottom);

    // Top lintel rail
    p(frameDark, left - 1, top - 1, span + 4, 6);
    p(frameMid, left, top, span + 2, 4);
    p(frameHi, left + 1, top, span, 1);

    // Front soundproof observation glass wall
    p(paneFill, left + 2, glassFront + 2, span - 2, bottom - glassFront - 2);
    p(frameDark, left - 1, glassFront - 1, span + 4, 4);
    p(frameMid, left, glassFront, span + 2, 2);
    p(frameHi, left + 1, glassFront, span, 1);
    p(frameDark, left - 1, bottom - 2, span + 4, 6);
    p(frameMid, left, bottom - 1, span + 2, 3);
    p('#849ca8', left + 1, bottom - 1, span, 1);

    for (let x = left; x <= right; x += 32) {
      p(frameDark, x - 1, glassFront + 1, 4, bottom - glassFront - 2);
      p(mullion, x, glassFront + 1, 2, bottom - glassFront - 2);
      p(frameHi, x, glassFront + 1, 1, bottom - glassFront - 3);
    }
    for (const x of [left + 10, left + 74, left + 138, right - 26]) {
      for (let step = 0; step < 8; step++) p(glint, x + step * 2, glassFront + 15 - step, 2, 1);
      for (let step = 0; step < 4; step++) p('rgba(178, 224, 236, 0.34)', x + 10 + step * 2, glassFront + 16 - step, 2, 1);
    }

    // East sliding acoustic glass studio door + ON-AIR brass jamb latch
    p(frameDark, right - 7, doorTop - 1, 16, doorBottom - doorTop + 2);
    p('#4e5d64', right - 6, doorTop, 14, doorBottom - doorTop);
    p(frameHi, right - 5, doorTop, 10, 2);
    p(frameHi, right - 5, doorBottom - 2, 10, 2);
    p('#9c8456', right + 6, doorTop + 2, 1, doorBottom - doorTop - 4);
    p('#dfb36a', right, doorTop - 1, 4, 2);
    p('#dfb36a', right, doorBottom - 1, 4, 2);
  });
}
