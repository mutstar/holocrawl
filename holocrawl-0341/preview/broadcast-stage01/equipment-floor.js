function placeEquipmentFloorBays(map) {
  const {w, h, cells, seed, start, upstairs, exit} = map;
  const random = StreetGen.random(`${seed}:equipment-bays`);
  const anchors = [start, upstairs, exit];
  const bays = {};
  const specs = [['lighting', 6, 4], ['cable', 6, 4], ['loading', 8, 5], ['service', 6, 4]];
  for (const [kind, width, depth] of specs) {
    const reserved = Object.values(bays);
    let best;
    for (let y = 3; y < h - depth - 1; y++) for (let x = 2; x < w - width - 1; x++) {
      if (anchors.some(p => p.x >= x - 1 && p.x <= x + width && p.y >= y - 1 && p.y <= y + depth)) continue;
      if (reserved.some(p => x < p.x + p.width + 2 && x + width + 2 > p.x
          && y < p.y + p.depth + 2 && y + depth + 2 > p.y)) continue;
      let clear = true;
      for (let dx = 0; dx < width && clear; dx++) {
        if (cells[(y - 1) * w + x + dx] !== StreetGen.WALL) { clear = false; break; }
        for (let dy = 0; dy < depth; dy++) {
          if (cells[(y + dy) * w + x + dx] !== StreetGen.FLOOR) { clear = false; break; }
        }
      }
      if (!clear) continue;
      const rank = random();
      if (!best || rank < best.rank) best = {x, y, width, depth, rank};
    }
    if (best) bays[kind] = best;
  }
  if (bays.loading) bays.loading.cartColumn = random() < .5 ? 1 : 5;
  return bays;
}

function blockEquipmentFloorBays(map, bays) {
  const occupied = {
    lighting: [[1, 0], [2, 0], [3, 0], [4, 0]],
    loading: [[1, 0], [2, 0], [3, 0], [4, 0]],
    service: [[2, 1], [3, 1], [4, 1]],
  };
  for (const [kind, tiles] of Object.entries(occupied)) {
    const bay = bays[kind];
    if (!bay) continue;
    for (const [dx, dy] of tiles) map.cells[(bay.y + dy) * map.w + bay.x + dx] = StreetGen.BARRIER;
  }
  if (bays.loading) {
    const {x, y, cartColumn} = bays.loading;
    const leftWheelTile = (y + 2) * map.w + x + cartColumn;
    map.cells.fill(StreetGen.BARRIER, leftWheelTile, leftWheelTile + 2);
  }
}

function createEquipmentFloorArt(art, atlas, rects, planes, forgeMap = {}) {
  const floors = new Map();
  const walls = new Map();
  let slabBases = null;
  const useForge = Boolean(forgeMap.equip_stage_lift && forgeMap.equip_lighting_rack);

  function getSlabBases() {
    if (slabBases) return slabBases;
    const raw = [];
    for (let b = 0; b < 4; b++) {
      raw.push(art.sprite(32, 32, ctx => {
        const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
        const base = b === 0 ? '#3e413c' : b === 1 ? '#40433e' : b === 2 ? '#3d403b' : '#3f423d';
        p(base, 0, 0, 32, 32);
        if (b === 0) {
          p('#3a3d38', 4, 3, 15, 11);
          p('#434640', 14, 16, 14, 11);
          p('#393c37', 5, 22, 9, 6);
        } else if (b === 1) {
          p('#434641', 3, 4, 17, 10);
          p('#3a3d38', 12, 15, 15, 12);
          p('#42453f', 4, 21, 10, 7);
        } else if (b === 2) {
          p('#424540', 10, 4, 18, 12);
          p('#393c38', 3, 14, 13, 13);
          p('#41443e', 18, 22, 10, 6);
        } else {
          p('#3a3d38', 14, 3, 14, 14);
          p('#434640', 3, 12, 16, 13);
          p('#393c37', 15, 21, 12, 7);
        }
      }));
    }
    slabBases = [];
    for (let b = 0; b < 4; b++) {
      for (let rot = 0; rot < 4; rot++) {
        slabBases.push(art.sprite(32, 32, ctx => {
          ctx.save();
          ctx.translate(16, 16);
          ctx.rotate((rot * Math.PI) / 2);
          ctx.drawImage(raw[b], -16, -16);
          ctx.restore();
          if ((b + rot) % 6 === 0) {
            ctx.fillStyle = '#31332f';
            ctx.fillRect(10, 22, 7, 1);
            ctx.fillRect(16, 21, 5, 1);
          } else if ((b + rot) % 7 === 0) {
            ctx.fillStyle = '#4c4f48';
            ctx.fillRect(4, 4, 5, 3);
          }
        }));
      }
    }
    return slabBases;
  }

  function floorTile(x, y) {
    if (typeof STAGE_FORGE_ENABLED !== 'undefined' && !STAGE_FORGE_ENABLED) {
      const variant = Math.floor(StreetGen.random(`equipment-tile:${x},${y}`)() * 19);
      const key = `code:${variant}`;
      if (!floors.has(key)) floors.set(key, art.sprite(32, 32, ctx => {
        const random = StreetGen.random(`equipment-concrete:${variant}`);
        const stains = Array.from({length: 4}, () => ({x: random() * 32, y: random() * 32, r: 3 + random() * 11}));
        const base = [65, 66, 62];
        const pixels = ctx.createImageData(32, 32);
        for (let py = 0; py < 32; py++) for (let px = 0; px < 32; px++) {
          const blotch = stains.reduce((tone, stain) => {
            const distance = Math.abs(px - stain.x) + Math.abs(py - stain.y);
            return tone + Math.max(0, 1 - distance / stain.r) * 7;
          }, 0);
          const seam = (px === 0 || py === 0) ? 6 : 0;
          const tone = Math.floor(random() * 7) - 3 - blotch - seam;
          pixels.data.set([base[0] + tone, base[1] + tone, base[2] + tone, 255], (py * 32 + px) * 4);
        }
        ctx.putImageData(pixels, 0, 0);
        if (variant % 4 === 0) {
          ctx.fillStyle = '#4d4841';
          ctx.fillRect(10, 22, 8, 1);
          ctx.fillRect(17, 21, 5, 1);
          ctx.fillRect(21, 20, 3, 1);
        }
      }));
      return floors.get(key);
    }

    const idx = stageCoordHash('equip-slab', 'b16', x, y) % 16;
    const rowShift = y & 1;
    const pairIndex = Math.floor((x + rowShift) / 2);
    const isRightHalf = ((x + rowShift) & 1) === 1;
    const mergeWithLeft = isRightHalf && (stageCoordHash('equip-slab', 'wide64', pairIndex, y) % 100) < 50;
    const toneSlot = stageCoordHash('equip-slab', 'tone', mergeWithLeft ? x - 1 : x, y) % 5;
    const key = `slab:${idx}:${mergeWithLeft ? 1 : 0}:${toneSlot}`;
    if (!floors.has(key)) {
      const bases = getSlabBases();
      floors.set(key, art.sprite(32, 32, ctx => {
        ctx.drawImage(bases[idx], 0, 0);
        if (toneSlot === 0) {
          ctx.fillStyle = 'rgba(18, 19, 16, 0.11)';
          ctx.fillRect(0, 0, 32, 32);
        } else if (toneSlot === 1) {
          ctx.fillStyle = 'rgba(185, 182, 164, 0.05)';
          ctx.fillRect(0, 0, 32, 32);
        }
        ctx.fillStyle = '#292c27';
        ctx.fillRect(0, 0, 32, 1);
        ctx.fillStyle = '#4e524b';
        ctx.fillRect(mergeWithLeft ? 0 : 1, 1, mergeWithLeft ? 32 : 31, 1);
        if (!mergeWithLeft) {
          ctx.fillStyle = '#292c27';
          ctx.fillRect(0, 0, 1, 32);
          ctx.fillStyle = 'rgba(176, 178, 166, 0.06)';
          ctx.fillRect(1, 2, 1, 29);
        }
      }));
    }
    return floors.get(key);
  }

  const hasForgeWalls = typeof stageHasForgeWalls === 'function'
    && stageHasForgeWalls(forgeMap, 'wall_equip', 'wall_equip_vert');

  function wallTile(mask, x, y, capSouth = false) {
    if (typeof STAGE_FORGE_ENABLED !== 'undefined' && !STAGE_FORGE_ENABLED) {
      const variant = (x * 3 + y * 5) % 7;
      const key = `code:${mask}:${variant}`;
      if (!walls.has(key)) walls.set(key, art.sprite(32, 32, ctx => {
        ctx.drawImage(atlas, ...rects[`${mask}:0`], 0, 0, 32, 32);
        const pixels = ctx.getImageData(0, 0, 32, 32);
        const front = planes[String(mask)];
        for (let i = 0; i < 1024; i++) {
          const offset = 4 * i;
          if (!pixels.data[offset + 3]) continue;
          const original = pixels.data[offset + 1];
          const row = Math.floor(i / 32);
          const facing = front[i] === '1';
          const lip = row === 6 ? 14 : row >= 25 ? -12 : 0;
          const tone = facing ? 66 + original * .3 + lip + variant : 12 + original * .5;
          pixels.data.set([tone, tone - 4, tone - 8], offset);
        }
        ctx.putImageData(pixels, 0, 0);
      }));
      return walls.get(key);
    }

    const openW = (mask & 64) === 0;
    const openE = (mask & 4) === 0;
    const tx = ((x % 3) + 3) % 3;
    const ty = ((y % 3) + 3) % 3;
    const variant = (x * 3 + y * 5) & 7;
    const key = hasForgeWalls
      ? `f:${mask}:${tx}:${(openW || openE || capSouth) ? ty : 0}:${capSouth ? 1 : 0}`
      : `c:${mask * 8 + variant}`;
    if (!walls.has(key)) walls.set(key, art.sprite(32, 32, ctx => {
      ctx.drawImage(atlas, ...rects[`${mask}:0`], 0, 0, 32, 32);
      const image = ctx.getImageData(0, 0, 32, 32);
      const front = planes[String(mask)];
      const v = variant & 3;
      const setRGB = (i, r, g, b) => {
        image.data[i] = r;
        image.data[i + 1] = g;
        image.data[i + 2] = b;
      };

      // 1) 16-bit Weathered Industrial Iron Coping & Dark Mechanical Void
      for (let py = 0; py < 32; py++) for (let px = 0; px < 32; px++) {
        const i = (py * 32 + px) * 4;
        if (!image.data[i + 3] || front[py * 32 + px] === '1') continue;
        const lum = image.data[i] * 0.21 + image.data[i + 1] * 0.72 + image.data[i + 2] * 0.07;
        const joint = ((px & 7) === 7 && (py <= 3 || py >= 6)) || ((py & 7) === 7 && (px <= 3 || px >= 28));
        if (lum > 135) {
          if (joint) setRGB(i, 62, 58, 52);
          else setRGB(i, 154, 147, 134);
        } else if (lum > 95) {
          if (joint) setRGB(i, 50, 47, 42);
          else setRGB(i, 110, 104, 94);
        } else if (lum > 62) {
          if (joint) setRGB(i, 39, 36, 32);
          else setRGB(i, 76, 72, 65);
        } else if (lum > 30) {
          setRGB(i, 29, 27, 24);
        } else {
          const seam = (py === 15 || px === 15) && px >= 5 && px <= 26 && py >= 5 && py <= 26;
          setRGB(i, seam ? 35 : 26, seam ? 33 : 24, seam ? 29 : 21);
        }
      }

      // 1b) Full 6.3 Seamless Stage Equipment Riveted Steel Bulkhead Wall & Parapet
      if (hasForgeWalls && stageApplyForgeWall(image, front, mask, x, y, forgeMap, 'wall_equip', 'wall_equip_vert', {
        capSouth,
        edgeRGB: [20, 19, 17],
        leftBevelRGB: [142, 136, 122],
        rightBevelRGB: [44, 42, 37],
        capHiRGB: [154, 147, 134],
        capMidRGB: [108, 102, 92],
        capLoRGB: [68, 64, 58],
        capJointRGB: [52, 49, 44],
      })) {
        ctx.putImageData(image, 0, 0);
        return;
      }

      // 2) 16-bit Riveted Industrial Backstage Bulkhead Steel Plates + Heavy Dark Kickplate
      const plates = [
        [92, 88, 80], [86, 82, 74], [97, 93, 85], [82, 78, 71],
      ];
      for (let py = 0; py < 32; py++) for (let px = 0; px < 32; px++) {
        if (front[py * 32 + px] !== '1') continue;
        const i = (py * 32 + px) * 4;
        const leftEdge = (px === 0 && openW) || (px > 0 && front[py * 32 + px - 1] !== '1');
        const rightEdge = (px === 31 && openE) || (px < 31 && front[py * 32 + px + 1] !== '1');
        const leftBevel = (px === 1 && openW) || (px > 1 && front[py * 32 + px - 1] === '1' && front[py * 32 + px - 2] !== '1');
        const rightBevel = (px === 30 && openE) || (px < 30 && front[py * 32 + px + 1] === '1' && front[py * 32 + px + 2] !== '1');

        if (py === 31 || leftEdge || rightEdge) {
          setRGB(i, 20, 19, 17);
          continue;
        }
        if (py === 10) {
          setRGB(i, (px & 7) === 0 ? 58 : 162, (px & 7) === 0 ? 55 : 155, (px & 7) === 0 ? 49 : 141);
          continue;
        }
        if (py === 11) {
          setRGB(i, (px & 7) === 0 ? 46 : 108, (px & 7) === 0 ? 44 : 103, (px & 7) === 0 ? 39 : 93);
          continue;
        }
        if (py === 12) {
          setRGB(i, 42, 40, 36);
          continue;
        }
        if (py === 25) {
          setRGB(i, 36, 35, 31);
          continue;
        }
        if (py === 26) {
          setRGB(i, (px & 15) === 0 ? 36 : 114, (px & 15) === 0 ? 35 : 110, (px & 15) === 0 ? 31 : 100);
          continue;
        }
        if (py >= 27) {
          const seam = ((px + 8) & 15) === 0;
          if (seam) setRGB(i, 28, 27, 24);
          else if (py === 30) setRGB(i, 34, 33, 30);
          else setRGB(i, 56, 54, 49);
          continue;
        }
        if (leftBevel) {
          setRGB(i, 140, 134, 122);
          continue;
        }
        if (rightBevel) {
          setRGB(i, 48, 46, 41);
          continue;
        }
        const isTopCourse = py <= 18;
        const cy = isTopCourse ? py - 13 : py - 19;
        const ch = isTopCourse ? 6 : 6;
        const off = isTopCourse ? 0 : 8;
        const sx = px + off;
        const bi = sx >> 4;
        const localX = sx & 15;
        const base = plates[(v + bi + (isTopCourse ? 0 : 2)) & 3];
        if (cy === ch - 1) setRGB(i, 45, 43, 38);
        else if (localX === 0 && px > 0) setRGB(i, 42, 40, 36);
        else if (localX === 1 && px > 1 && cy < ch - 1) setRGB(i, 124, 119, 108);
        else if (cy === 0) setRGB(i, base[0] + 24, base[1] + 23, base[2] + 21);
        else if ((localX === 3 || localX === 13) && (cy === 2 || cy === 3)) {
          // Recessed steel plate rivets
          if (cy === 2) setRGB(i, 132, 127, 115);
          else setRGB(i, 44, 42, 37);
        } else {
          setRGB(i, base[0], base[1], base[2]);
        }
      }
      ctx.putImageData(image, 0, 0);
    }));
    return walls.get(key);
  }

  function baySprite(kind) {
    return art.sprite(192, 96, ctx => {
      const paint = (color, x, y, w, h) => {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, w, h);
      };

      if (kind === 'lighting') {
        if (useForge) {
          // 16-bit recessed steel cable grate floor pit underneath lighting desk
          paint('#1c2020', 30, 58, 132, 26);
          paint('#5b615b', 32, 59, 128, 2);
          paint('#262b2a', 32, 61, 128, 21);
          for (let x = 35; x < 157; x += 6) {
            paint('#181c1c', x, 62, 2, 18);
            paint('#525853', x + 2, 62, 2, 18);
            paint('#787e75', x + 2, 62, 1, 16);
          }
          paint('#171a1a', 32, 80, 128, 2);

          // Pure-1x Astra wall lighting monitor rack (wall row y=0..32) + DMX dimmer desk (floor row y=32..64)
          paint('rgba(16, 18, 18, 0.45)', 44, 57, 104, 5);
          drawStageForgeCentered(ctx, forgeMap.equip_lighting_rack, 0, 0, 192, 32, 3);
          drawStageForgeGrounded(ctx, forgeMap.equip_lighting_desk, 96, 61);
          paintStageRadialGlow(ctx, 82, 22, 46, 'rgba(136, 210, 150, 0.14)', 'rgba(120, 176, 130, 0.04)');
          paintStageRadialGlow(ctx, 96, 48, 42, 'rgba(232, 190, 104, 0.11)', 'rgba(180, 148, 86, 0.03)');
          return;
        }
        paint('#202629', 14, 9, 164, 22);
        paint('#828986', 15, 8, 162, 2);
        paint('#536163', 15, 10, 162, 2);
        for (let x = 20; x < 171; x += 33) {
          paint('#424c50', x, 13, 24, 15);
          paint('#252d31', x + 3, 16, 18, 8);
          paint('#5c7171', x + 4, 17, 16, 1);
          if (x < 110) {
            paint('#8bae90', x + 5, 20, 5, 2);
            paint('#b59561', x + 12, 21, 2, 1);
          }
          paint('#30363b', x + 18, 25, 3, 1);
        }
        paint('#333b3c', 37, 32, 119, 17);
        paint('#50595a', 39, 33, 114, 8);
        paint('#92918a', 39, 33, 114, 1);
        for (let x = 46; x < 147; x += 7) {
          paint('#272e32', x, 35, 2, 5);
          paint('#b8b19b', x - 1, 36 + x % 3, 4, 1);
        }
        for (const x of [38, 150]) paint('#242c2e', x, 48, 4, 8);
        paint('#333837', 32, 60, 128, 23);
        paint('#626661', 34, 61, 124, 1);
        paint('#252a29', 34, 80, 124, 2);
        for (let x = 37; x < 157; x += 5) {
          paint('#474d48', x, 64, 1, 14);
          paint('#444840', x, 77, 3, 1);
        }
      } else {
        // 16-bit armored copper-bronze wall power conduits leading into pure-1x cable junction box
        paint('#1a1e1e', 4, 15, 184, 14);
        for (const y of [17, 23]) {
          paint('#b39c76', 6, y, 180, 1);
          paint('#8b7758', 6, y + 1, 180, 2);
          paint('#4d4337', 6, y + 3, 180, 1);
        }
        for (const x of [12, 42, 146, 176]) {
          paint('#1c2122', x - 1, 14, 6, 16);
          paint('#6a7472', x, 15, 4, 14);
          paint('#a6ada6', x, 15, 1, 13);
        }

        if (useForge && forgeMap.equip_cable_junction) {
          drawStageForgeCentered(ctx, forgeMap.equip_cable_junction, 60, 0, 72, 32, 3);
        } else {
          paint('#252d30', 68, 7, 55, 23);
          paint('#636e70', 69, 7, 53, 2);
          paint('#444f50', 70, 9, 51, 18);
          paint('#9c8559', 75, 13, 10, 4);
          paint('#232d2e', 74, 20, 13, 3);
          for (let x = 91; x < 117; x += 5) paint('#232929', x, 13, 2, 10);
        }

        // Flush recessed 16-bit steel cable trench with yellow-black safety stripes & exposed power lines
        const channelX = 80;
        paint('#1e1f1c', channelX, 31, 32, 65);
        paint('#4d5554', channelX + 3, 31, 26, 65);
        paint('#6b7370', channelX + 4, 31, 1, 65);
        for (let y = 34; y < 95; y += 5) {
          paint('#232829', channelX + 6, y, 20, 2);
          paint('#7f867e', channelX + 6, y + 2, 20, 1);
          paint('#3a4242', channelX + 6, y + 3, 20, 1);
        }
        for (const x of [channelX, channelX + 29]) {
          paint('#24221d', x, 31, 3, 65);
          for (let y = 35; y < 94; y += 8) {
            paint('#cca95c', x, y, 3, 4);
            paint('#ead08b', x, y, 2, 1);
          }
        }
        // Exposed recessed inspection section showing thick bundled high-voltage red/amber/teal stage cables
        paint('#151a1d', channelX + 6, 56, 20, 22);
        paint('#656d6b', channelX + 6, 55, 20, 1);
        paint('#656d6b', channelX + 6, 78, 20, 1);
        paint('#a84d3e', channelX + 9, 56, 3, 22);
        paint('#d47d64', channelX + 9, 56, 1, 22);
        paint('#b89748', channelX + 14, 56, 3, 22);
        paint('#e2c678', channelX + 14, 56, 1, 22);
        paint('#4a7f86', channelX + 19, 56, 3, 22);
        paint('#7db8bd', channelX + 19, 56, 1, 22);
      }
    });
  }

  const loading = art.sprite(256, 64, ctx => {
    if (useForge && forgeMap.equip_stage_lift) {
      drawStageForgeGrounded(ctx, forgeMap.equip_stage_lift, 96, 32);
      paintStageRadialGlow(ctx, 138, 22, 14, 'rgba(130, 212, 148, 0.16)', 'rgba(80, 160, 100, 0.04)');
      return;
    }
    const p = (color, x, y, w, h) => {ctx.fillStyle = color; ctx.fillRect(x, y, w, h);};
    p('#22282b', 40, 8, 112, 56);
    p('#605951', 43, 9, 106, 52);
    p('#191d21', 48, 11, 96, 47);
    p('#343c40', 53, 27, 86, 29);
    for (const x of [53, 135]) {
      p('#848983', x, 22, 4, 35);
      p('#454c4d', x + 1, 22, 2, 35);
    }
    for (const y of [38, 46, 55]) p('#252d30', 57, y, 78, 1);
    for (const x of [72, 117]) for (let y = 26; y < 51; y += 4) p('#96907c', x, y, 2, 2);
    p('#576066', 48, 12, 96, 19);
    p('#8b8f88', 48, 12, 96, 2);
    for (let y = 16; y < 30; y += 4) {
      p('#353d41', 50, y, 92, 1);
      p('#656d70', 50, y + 1, 92, 1);
    }
    p('#252c2e', 49, 30, 94, 3);
    p('#575c57', 56, 55, 80, 3);
    p('#221f1c', 43, 58, 106, 4);
    for (let x = 46; x < 144; x += 10) p('#a18755', x, 58, 5, 2);
    p('#212729', 155, 15, 10, 15);
    p('#829473', 158, 18, 4, 3);
    p('#9b6651', 159, 24, 2, 2);
  });

  // Keep strict 64x32 canvas so work-areas.js collision stays exact 2x1 tiles
  const cart = art.sprite(64, 32, ctx => {
    if (useForge && forgeMap.equip_truss_cart) {
      ctx.fillStyle = 'rgba(18, 20, 18, 0.45)';
      ctx.fillRect(6, 27, 52, 4);
      const img = forgeMap.equip_truss_cart;
      const dx = Math.round((64 - img.naturalWidth) / 2);
      ctx.drawImage(img, dx, Math.min(0, 32 - img.naturalHeight));
      return;
    }
    const p = (color, x, y, w, h) => {ctx.fillStyle = color; ctx.fillRect(x, y, w, h);};
    p('#302d2b', 0, 23, 64, 7);
    p('#242a2e', 6, 18, 55, 8);
    p('#777e7a', 7, 18, 53, 2);
    for (const x of [8, 50]) {
      p('#262a2d', x, 24, 8, 6);
      p('#5c625f', x + 2, 25, 4, 3);
    }
    p('#777a70', 4, 12, 2, 8);
    p('#888b80', 1, 11, 5, 2);
    p('#5d6567', 7, 8, 51, 11);
    p('#343e42', 8, 10, 49, 7);
    for (let x = 8; x + 11 < 58; x += 12) {
      for (let step = 0; step < 6; step++) {
        p('#999d95', x + step, 16 - step, 1, 1);
        p('#757f81', x + step + 6, 11 + step, 1, 1);
      }
    }
    p('#a2a49c', 7, 8, 51, 1);
    p('#87908e', 7, 17, 51, 1);
    for (const x of [17, 41]) {
      p('#262e36', x, 1, 12, 9);
      p('#626d71', x + 1, 1, 10, 2);
      p('#38464d', x + 2, 4, 10, 5);
      p('#ae9e7b', x + 10, 3, 2, 5);
    }
  });

  const fan = art.sprite(64, 32, ctx => {
    if (useForge && forgeMap.equip_wall_fan) {
      drawStageForgeCentered(ctx, forgeMap.equip_wall_fan, 0, 0, 64, 32, 2);
      return;
    }
    const p = (color, x, y, w, h) => {ctx.fillStyle = color; ctx.fillRect(x, y, w, h);};
    const disk = (color, cx, cy, radius) => {
      for (let y = -radius; y <= radius; y++) {
        const half = Math.floor(Math.sqrt(radius * radius - y * y));
        p(color, cx - half, cy + y, half * 2 + 1, 1);
      }
    };
    p('#242b2e', 8, 4, 48, 25);
    p('#59625f', 9, 4, 46, 23);
    p('#93998f', 10, 4, 44, 1);
    p('#373f3e', 11, 6, 42, 20);
    p('#787c70', 12, 26, 40, 1);
    for (const x of [13, 49]) for (const y of [9, 23]) p('#aaa28f', x, y, 2, 1);
    for (const x of [16, 44]) for (const y of [13, 16, 19]) {
      p('#283232', x, y, 4, 1);
      p('#5d6660', x, y + 1, 4, 1);
    }
    disk('#1b2428', 32, 16, 9);
    disk('#87958f', 32, 16, 8);
    disk('#182225', 32, 16, 7);
    ctx.save();
    ctx.translate(32, 16);
    for (let blade = 0; blade < 4; blade++) {
      p('#758b84', 1, -1, 4, 2);
      p('#a7bbb1', 2, -2, 5, 2);
      p('#b5c4b7', 3, -3, 4, 1);
      p('#ced7c9', 4, -4, 2, 1);
      ctx.rotate(Math.PI / 2);
    }
    ctx.restore();
    disk('#293a3c', 32, 16, 2);
    disk('#a7ac9d', 32, 16, 1);
    p('#57534a', 22, 29, 8, 1);
    p('#4d4b43', 29, 30, 7, 1);
  });

  const curtainRoll = art.sprite(96, 32, ctx => {
    if (useForge && forgeMap.equip_curtain_roll) {
      drawStageForgeCentered(ctx, forgeMap.equip_curtain_roll, 0, 0, 96, 32, 2);
      return;
    }
    const p = (color, x, y, w, h) => {ctx.fillStyle = color; ctx.fillRect(x, y, w, h);};
    p('#2b2729', 10, 8, 76, 20);
    p('#5f5e56', 10, 7, 76, 5);
    p('#909184', 12, 7, 72, 1);
    for (const x of [12, 80]) {
      p('#79766e', x, 9, 4, 17);
      p('#454746', x + 3, 10, 2, 16);
    }
    p('#553540', 17, 10, 62, 14);
    p('#79505a', 18, 11, 60, 8);
    p('#a16b73', 19, 11, 58, 1);
    p('#50313a', 18, 20, 60, 3);
    p('#65404b', 20, 24, 56, 5);
    for (const x of [24, 34, 45, 55, 67]) {
      p('#8a5760', x, 24, 2, 4);
      p('#4b303b', x + 3, 25, 2, 4);
    }
    p('#9c7171', 21, 28, 54, 1);
    for (const x of [31, 64]) {
      p('#897557', x, 10, 3, 14);
      p('#b09a74', x, 11, 1, 12);
      p('#4a3b3a', x - 1, 22, 5, 3);
      p('#a89471', x, 22, 3, 1);
    }
  });

  const powerLever = art.sprite(64, 32, ctx => {
    if (useForge && forgeMap.equip_power_lever) {
      drawStageForgeCentered(ctx, forgeMap.equip_power_lever, 0, 0, 64, 32, 2);
      return;
    }
    const p = (color, x, y, w, h) => {ctx.fillStyle = color; ctx.fillRect(x, y, w, h);};
    p('#272a2b', 13, 6, 30, 24);
    p('#666960', 14, 6, 28, 22);
    p('#a09e8d', 15, 6, 26, 1);
    p('#3c4141', 18, 9, 20, 16);
    p('#6b6a59', 19, 10, 18, 14);
    p('#292f30', 26, 11, 5, 12);
    p('#a6a28e', 27, 15, 2, 7);
    p('#442e30', 22, 13, 13, 6);
    p('#a85f50', 22, 12, 13, 5);
    p('#cb8874', 23, 12, 11, 1);
    p('#292825', 18, 25, 20, 3);
    for (const x of [19, 25, 31]) p('#b3975e', x, 25, 3, 1);
    p('#313839', 42, 13, 11, 7);
    p('#69716a', 44, 13, 8, 1);
    p('#a38b62', 47, 15, 3, 2);
  });

  const service = art.sprite(192, 96, ctx => {
    if (useForge && forgeMap.equip_wall_ladder && forgeMap.equip_spotlight_workbench) {
      drawStageForgeCentered(ctx, forgeMap.equip_wall_ladder, 10, 0, 66, 32, 2);
      ctx.fillStyle = 'rgba(18, 20, 18, 0.48)';
      ctx.fillRect(66, 86, 90, 5);
      paintStageRadialGlow(ctx, 110, 74, 46, 'rgba(245, 208, 126, 0.13)', 'rgba(195, 160, 96, 0.04)');
      drawStageForgeGrounded(ctx, forgeMap.equip_spotlight_workbench, 111, 92);
      return;
    }
    const p = (color, x, y, w, h) => {ctx.fillStyle = color; ctx.fillRect(x, y, w, h);};
    p('#2b2d2c', 16, 7, 53, 24);
    p('#464b49', 17, 8, 51, 20);
    for (const x of [25, 56]) {
      p('#333637', x, 7, 6, 22);
      p('#a19477', x + 1, 7, 4, 20);
      p('#b9ac8d', x + 1, 7, 1, 20);
      p('#5a5c52', x, 28, 6, 2);
    }
    for (const y of [9, 14, 19, 24]) {
      p('#656e69', 31, y, 25, 2);
      p('#a1a497', 31, y, 25, 1);
    }
    for (const x of [21, 59]) {
      p('#353c3c', x, 14, 5, 5);
      p('#bc9e67', x + 1, 14, 4, 2);
    }
    p('#32302c', 65, 86, 93, 5);
    for (const x of [68, 150]) {
      p('#2a3234', x, 73, 6, 15);
      p('#73756b', x, 73, 2, 14);
    }
    p('#3d4748', 73, 82, 77, 3);
    p('#2d3335', 65, 66, 92, 12);
    p('#626765', 65, 66, 92, 9);
    p('#97978b', 66, 67, 90, 1);
    p('#4d5656', 66, 73, 90, 3);
    p('#2b3338', 73, 64, 24, 8);
    p('#6c7777', 75, 64, 17, 4);
    p('#9f8b64', 92, 65, 5, 6);
    p('#c5b286', 93, 65, 4, 1);
    p('#343d3d', 101, 64, 10, 8);
    p('#8b9b91', 103, 65, 6, 6);
    p('#566b68', 104, 66, 4, 4);
    p('#363d3e', 118, 65, 15, 7);
    p('#a8aaa0', 119, 66, 9, 2);
    p('#a58060', 127, 69, 6, 2);
    p('#3c4341', 138, 65, 13, 8);
    p('#8b7b62', 140, 66, 9, 6);
    p('#3c4341', 142, 67, 5, 3);
  });

  return {
    floorTile, wallTile, bays: {lighting: baySprite('lighting'), cable: baySprite('cable'), loading, service}, cart,
    fixtures: {fan, 'curtain-roll': curtainRoll, 'power-lever': powerLever},
  };
}
