function createStudioArt(atlas, rects, planes, forgeMap = {}) {
  const {sprite, doors} = createBroadcastArt(atlas, rects, planes);
  const paving = new Map();
  const walls = new Map();
  let concreteBases = null;

  function getConcreteBases() {
    if (concreteBases) return concreteBases;
    const raw = [];
    for (let b = 0; b < 4; b++) {
      raw.push(sprite(32, 32, ctx => {
        const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
        const base = b === 0 ? '#323840' : b === 1 ? '#333941' : b === 2 ? '#31373f' : '#323840';
        p(base, 0, 0, 32, 32);
        if (b === 0) {
          p('#2f353d', 3, 4, 15, 11);
          p('#363c45', 15, 16, 13, 12);
          p('#2e343c', 5, 22, 9, 6);
        } else if (b === 1) {
          p('#363d46', 4, 3, 17, 9);
          p('#2f353d', 12, 14, 15, 13);
          p('#353c44', 3, 21, 11, 7);
        } else if (b === 2) {
          p('#353c44', 11, 5, 17, 12);
          p('#2e343b', 3, 14, 14, 13);
          p('#343a43', 18, 22, 10, 6);
        } else {
          p('#2f353d', 14, 3, 14, 14);
          p('#363c45', 4, 12, 16, 14);
          p('#2e343c', 15, 21, 12, 7);
        }
      }));
    }
    concreteBases = [];
    for (let b = 0; b < 4; b++) {
      for (let rot = 0; rot < 4; rot++) {
        concreteBases.push(sprite(32, 32, ctx => {
          ctx.save();
          ctx.translate(16, 16);
          ctx.rotate((rot * Math.PI) / 2);
          ctx.drawImage(raw[b], -16, -16);
          ctx.restore();
          if ((b + rot) % 5 === 0) {
            ctx.fillStyle = '#292f36';
            ctx.fillRect(25, 25, 4, 4);
          } else if ((b + rot) % 7 === 0) {
            ctx.fillStyle = '#3b434d';
            ctx.fillRect(3, 3, 6, 4);
          }
        }));
      }
    }
    return concreteBases;
  }

  function floorTile(x, y, platform) {
    if (typeof STAGE_FORGE_ENABLED !== 'undefined' && !STAGE_FORGE_ENABLED) {
      const variant = (x * 13 + y * 19 + x * y * 7) % 13;
      const key = `code:${platform}:${variant}:${y % 3}`;
      if (!paving.has(key)) paving.set(key, sprite(32, 32, ctx => {
        const image = ctx.createImageData(32, 32);
        const random = StreetGen.random(`rehearsal-floor-${platform}:${variant}:${y % 3}`);
        const base = platform ? [99, 75, 56] : [48, 53, 58];
        for (let py = 0; py < 32; py++) for (let px = 0; px < 32; px++) {
          const row = py + (y % 3) * 32;
          const seam = platform ? row % 6 === 0 : px === 0 || py === 0;
          const plankTone = platform ? (Math.floor(row / 6) % 4) * 2 - 3 : 0;
          const grit = Math.floor(random() * 8) - 4;
          const tone = (variant % 5) - 2 + plankTone + grit - (seam ? 9 : 0);
          const index = (py * 32 + px) * 4;
          image.data.set([base[0] + tone, base[1] + tone, base[2] + tone, 255], index);
        }
        ctx.putImageData(image, 0, 0);
      }));
      return paving.get(key);
    }

    if (platform) {
      // Rich 16-bit warm sprung-maple rehearsal stage flooring (4 courses per 32px tile, staggered butt joints)
      const h = stageCoordHash('studio-wood', 'plank', x, y);
      const v = h & 7;
      const key = `wood:${v}:${y & 1}`;
      if (!paving.has(key)) paving.set(key, sprite(32, 32, ctx => {
        const p = (c, px, py, pw, ph) => { ctx.fillStyle = c; ctx.fillRect(px, py, pw, ph); };
        const tones = [
          ['#77573f', '#89664b', '#664934'],
          ['#6f5039', '#815e44', '#5f432f'],
          ['#7c5b42', '#8f6b4f', '#6b4d37'],
          ['#694b36', '#7b5941', '#583e2b'],
        ];
        for (let course = 0; course < 4; course++) {
          const cy = course * 8;
          const idx = (v + course + (y & 1) * 2) & 3;
          const [mid, hi, lo] = tones[idx];
          p('#3f2c1f', 0, cy, 32, 1);
          p(hi, 0, cy + 1, 32, 1);
          p(mid, 0, cy + 2, 32, 4);
          p(lo, 0, cy + 6, 32, 2);
          // Subtle wood-grain streaks
          const gx = ((v * 7 + course * 11) % 19) + 3;
          p(hi, gx, cy + 3, 7, 1);
          p(lo, (gx + 11) % 24 + 2, cy + 5, 6, 1);
          // Staggered plank butt-joint seam
          const buttX = ((course * 13 + v * 5 + (y & 1) * 9) % 26) + 3;
          if (((v + course) & 1) === 0) {
            p('#3b291d', buttX, cy + 1, 1, 7);
            p(hi, buttX + 1, cy + 2, 1, 4);
          }
        }
      }));
      return paving.get(key);
    }

    // Calm 16-bit dark broadcast-studio architectural concrete slab paving (64x32 wide slab merges)
    const idx = stageCoordHash('studio-slab', 'b16', x, y) % 16;
    const rowShift = y & 1;
    const pairIndex = Math.floor((x + rowShift) / 2);
    const isRightHalf = ((x + rowShift) & 1) === 1;
    const mergeWithLeft = isRightHalf && (stageCoordHash('studio-slab', 'wide64', pairIndex, y) % 100) < 52;
    const toneSlot = stageCoordHash('studio-slab', 'tone', mergeWithLeft ? x - 1 : x, y) % 5;
    const key = `slab:${idx}:${mergeWithLeft ? 1 : 0}:${toneSlot}`;
    if (!paving.has(key)) {
      const bases = getConcreteBases();
      paving.set(key, sprite(32, 32, ctx => {
        ctx.drawImage(bases[idx], 0, 0);
        if (toneSlot === 0) {
          ctx.fillStyle = 'rgba(12, 16, 22, 0.11)';
          ctx.fillRect(0, 0, 32, 32);
        } else if (toneSlot === 1) {
          ctx.fillStyle = 'rgba(148, 174, 198, 0.05)';
          ctx.fillRect(0, 0, 32, 32);
        }
        ctx.fillStyle = '#20262d';
        ctx.fillRect(0, 0, 32, 1);
        ctx.fillStyle = '#3f4751';
        ctx.fillRect(mergeWithLeft ? 0 : 1, 1, mergeWithLeft ? 32 : 31, 1);
        if (!mergeWithLeft) {
          ctx.fillStyle = '#20262d';
          ctx.fillRect(0, 0, 1, 32);
          ctx.fillStyle = 'rgba(148, 170, 192, 0.06)';
          ctx.fillRect(1, 2, 1, 29);
        }
      }));
    }
    return paving.get(key);
  }

  const hasForgeWalls = typeof stageHasForgeWalls === 'function'
    && stageHasForgeWalls(forgeMap, 'wall_studio', 'wall_studio_vert');

  function wallTile(mask, x, y, capSouth = false) {
    if (typeof STAGE_FORGE_ENABLED !== 'undefined' && !STAGE_FORGE_ENABLED) {
      const variant = (x * 5 + y * 7) % 6;
      const key = `code:${mask}:${variant}`;
      if (!walls.has(key)) walls.set(key, sprite(32, 32, ctx => {
        ctx.drawImage(atlas, ...rects[`${mask}:0`], 0, 0, 32, 32);
        const image = ctx.getImageData(0, 0, 32, 32);
        const front = planes[String(mask)];
        for (let py = 0; py < 32; py++) for (let px = 0; px < 32; px++) {
          const pixel = py * 32 + px;
          const index = pixel * 4;
          if (!image.data[index + 3]) continue;
          const original = image.data[index + 1];
          if (front[pixel] === '1') {
            const rail = py === 23 ? 16 : py > 23 ? -9 : 0;
            const groove = py < 23 && px % 8 === 0 ? -9 : 0;
            const tone = 57 + original * .27 + rail + groove + variant;
            image.data.set([tone - 7, tone + 1, tone + 4], index);
          } else {
            const tone = original * .48 + 6;
            image.data.set([tone - 4, tone, tone + 6], index);
          }
        }
        ctx.putImageData(image, 0, 0);
      }));
      return walls.get(key);
    }

    const openW = (mask & 64) === 0;
    const openE = (mask & 4) === 0;
    const tx = ((x % 3) + 3) % 3;
    const ty = ((y % 3) + 3) % 3;
    const variant = (x * 5 + y * 7) & 7;
    const key = hasForgeWalls
      ? `f:${mask}:${tx}:${(openW || openE || capSouth) ? ty : 0}:${capSouth ? 1 : 0}`
      : `c:${mask * 8 + variant}`;
    if (!walls.has(key)) walls.set(key, sprite(32, 32, ctx => {
      ctx.drawImage(atlas, ...rects[`${mask}:0`], 0, 0, 32, 32);
      const image = ctx.getImageData(0, 0, 32, 32);
      const front = planes[String(mask)];
      const setRGB = (i, r, g, b) => {
        image.data[i] = r;
        image.data[i + 1] = g;
        image.data[i + 2] = b;
      };

      // 1) Crisp 16-bit Studio Titanium Coping & Ceiling Void (preserving exact wall22.png bitmask)
      for (let py = 0; py < 32; py++) for (let px = 0; px < 32; px++) {
        const i = (py * 32 + px) * 4;
        if (!image.data[i + 3] || front[py * 32 + px] === '1') continue;
        const lum = image.data[i] * 0.21 + image.data[i + 1] * 0.72 + image.data[i + 2] * 0.07;
        const joint = ((px & 7) === 7 && (py <= 3 || py >= 6)) || ((py & 7) === 7 && (px <= 3 || px >= 28));
        if (lum > 135) {
          if (joint) setRGB(i, 48, 62, 74);
          else setRGB(i, 134, 155, 169);
        } else if (lum > 95) {
          if (joint) setRGB(i, 39, 51, 62);
          else setRGB(i, 92, 111, 125);
        } else if (lum > 62) {
          if (joint) setRGB(i, 30, 40, 49);
          else setRGB(i, 62, 77, 89);
        } else if (lum > 30) {
          setRGB(i, 21, 28, 36);
        } else {
          const seam = (py === 15 || px === 15) && px >= 5 && px <= 26 && py >= 5 && py <= 26;
          setRGB(i, seam ? 28 : 19, seam ? 35 : 24, seam ? 43 : 31);
        }
      }

      // 1b) Full 6.3 Seamless Studio Acoustic Wall & Parapet Composite
      if (hasForgeWalls && stageApplyForgeWall(image, front, mask, x, y, forgeMap, 'wall_studio', 'wall_studio_vert', {
        capSouth,
        edgeRGB: [15, 21, 27],
        leftBevelRGB: [128, 149, 164],
        rightBevelRGB: [32, 42, 51],
        capHiRGB: [144, 166, 181],
        capMidRGB: [92, 111, 125],
        capLoRGB: [56, 70, 82],
        capJointRGB: [44, 56, 68],
      })) {
        ctx.putImageData(image, 0, 0);
        return;
      }

      // 2) 16-bit Fluted Acoustic Studio Panel Wall + Anodized Dado Rail + Charcoal Baseboard
      const slatTones = [
        [63, 79, 91], [59, 74, 86], [67, 83, 96], [56, 70, 82],
      ];
      for (let py = 0; py < 32; py++) for (let px = 0; px < 32; px++) {
        if (front[py * 32 + px] !== '1') continue;
        const i = (py * 32 + px) * 4;
        const leftEdge = (px === 0 && openW) || (px > 0 && front[py * 32 + px - 1] !== '1');
        const rightEdge = (px === 31 && openE) || (px < 31 && front[py * 32 + px + 1] !== '1');
        const leftBevel = (px === 1 && openW) || (px > 1 && front[py * 32 + px - 1] === '1' && front[py * 32 + px - 2] !== '1');
        const rightBevel = (px === 30 && openE) || (px < 30 && front[py * 32 + px + 1] === '1' && front[py * 32 + px + 2] !== '1');

        if (py === 31 || leftEdge || rightEdge) {
          setRGB(i, 15, 21, 27);
          continue;
        }
        if (py === 10) {
          if ((px & 7) === 0) setRGB(i, 48, 62, 73);
          else if ((px & 7) <= 5) setRGB(i, 146, 168, 183);
          else setRGB(i, 122, 143, 157);
          continue;
        }
        if (py === 11) {
          setRGB(i, (px & 7) === 0 ? 38 : 82, (px & 7) === 0 ? 49 : 100, (px & 7) === 0 ? 59 : 114);
          continue;
        }
        if (py === 12) {
          setRGB(i, 31, 41, 50);
          continue;
        }
        if (py === 23) {
          // Brushed anodized aluminum acoustic dado rail
          setRGB(i, (px & 15) === 0 ? 52 : 142, (px & 15) === 0 ? 64 : 160, (px & 15) === 0 ? 74 : 171);
          continue;
        }
        if (py === 24) {
          setRGB(i, (px & 15) === 0 ? 38 : 96, (px & 15) === 0 ? 48 : 112, (px & 15) === 0 ? 56 : 124);
          continue;
        }
        if (py === 25) {
          setRGB(i, 24, 32, 40);
          continue;
        }
        if (py >= 26) {
          const seam = ((px + 8) & 15) === 0;
          if (seam) setRGB(i, 21, 28, 36);
          else if (py === 26) setRGB(i, 66, 79, 90);
          else if (py === 30) setRGB(i, 27, 35, 43);
          else setRGB(i, 40, 50, 60);
          continue;
        }

        // Fluted acoustic studio ribs (8px repeat with beveled catch-light and recessed shadow channel)
        if (leftBevel) {
          setRGB(i, 118, 138, 152);
          continue;
        }
        if (rightBevel) {
          setRGB(i, 33, 43, 52);
          continue;
        }
        const localX = px & 7;
        const ribIdx = ((px >> 3) + variant) & 3;
        const base = slatTones[ribIdx];
        if (localX === 0) {
          setRGB(i, 26, 35, 44); // recessed acoustic flute channel
        } else if (localX === 1) {
          setRGB(i, 96, 115, 130); // flute left catch-light highlight
        } else if (localX === 7) {
          setRGB(i, 42, 54, 65); // flute right shadow slope
        } else if (py === 13) {
          setRGB(i, base[0] + 18, base[1] + 20, base[2] + 21);
        } else if (py === 22) {
          setRGB(i, base[0] - 12, base[1] - 12, base[2] - 11);
        } else if ((py === 16 || py === 19) && (localX === 3 || localX === 5)) {
          // Subtle acoustic micro-perforation dots
          setRGB(i, base[0] - 14, base[1] - 15, base[2] - 14);
        } else {
          setRGB(i, base[0], base[1], base[2]);
        }
      }
      ctx.putImageData(image, 0, 0);
    }));
    return walls.get(key);
  }

  function wallBay(kind) {
    const forgeKey = kind === 'window' ? 'studio_wall_window'
      : kind === 'rack' ? 'studio_wall_rack' : 'studio_wall_shutter';
    const forgeImg = forgeMap[forgeKey];
    if (forgeImg) {
      return sprite(96, 32, ctx => {
        drawStageForgeCentered(ctx, forgeImg, 0, 0, 96, 32, 2);
      });
    }
    return sprite(96, 32, ctx => {
      const paint = (color, x, y, w, h) => {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, w, h);
      };
      paint('#28343c', 1, 5, 94, 26);
      paint('#6e8188', 2, 5, 92, 2);
      paint('#192127', 5, 8, 86, 20);
      paint('#52636c', 3, 9, 2, 19);
      paint('#44525c', 91, 9, 2, 19);
      paint('#7b8785', 5, 28, 86, 1);
      if (kind === 'window') {
        for (const x of [8, 36, 64]) {
          paint('#314954', x, 10, 24, 16);
          paint('#58757e', x, 10, 24, 2);
          paint('#42626a', x + 2, 13, 20, 10);
          paint('#739297', x + 3, 13, 9, 1);
          paint('#688991', x + 2, 14, 8, 1);
          paint('#243742', x + 2, 23, 20, 2);
        }
      } else if (kind === 'rack') {
        for (const x of [10, 36, 62]) {
          paint('#4d575d', x, 10, 24, 16);
          for (const y of [12, 17, 22]) {
            paint('#212a30', x + 1, y, 22, 3);
            paint(y === 17 ? '#c38555' : '#87baaa', x + 3, y + 1, 2, 1);
            paint('#839196', x + 9, y + 1, 10, 1);
          }
        }
      } else {
        paint('#434c55', 7, 9, 82, 18);
        for (let y = 11; y <= 25; y += 4) {
          paint('#252d35', 7, y, 82, 1);
          paint('#5d6973', 9, y + 1, 78, 1);
        }
        paint('#a6824b', 40, 23, 16, 3);
        paint('#23282a', 47, 23, 2, 3);
      }
    });
  }

  return {sprite, floorTile, wallTile, wallBay, doors};
}
