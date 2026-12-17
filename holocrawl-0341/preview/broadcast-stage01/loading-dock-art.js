function createLoadingDockArt(art, atlas, rects, planes, forgeMap = {}) {
  const floors = new Map();
  const walls = new Map();
  const endingBases = new Map();
  let slabBases = null;
  const useForge = Boolean(forgeMap.dock_freight_lift && forgeMap.dock_goods_shutter);

  function getSlabBases() {
    if (slabBases) return slabBases;
    const raw = [];
    for (let b = 0; b < 4; b++) {
      raw.push(art.sprite(32, 32, ctx => {
        const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
        const base = b === 0 ? '#48453f' : b === 1 ? '#4a4741' : b === 2 ? '#47443e' : '#494640';
        p(base, 0, 0, 32, 32);
        if (b === 0) {
          p('#44413b', 3, 4, 15, 12);
          p('#4d4943', 14, 16, 14, 11);
          p('#423f3a', 4, 22, 10, 6);
        } else if (b === 1) {
          p('#4d4a44', 4, 3, 17, 10);
          p('#44413c', 12, 14, 15, 13);
          p('#4c4842', 3, 21, 11, 7);
        } else if (b === 2) {
          p('#4c4842', 11, 4, 17, 12);
          p('#43403b', 3, 14, 13, 13);
          p('#4b4741', 18, 22, 10, 6);
        } else {
          p('#44413b', 14, 3, 14, 14);
          p('#4d4a44', 3, 12, 16, 13);
          p('#43403a', 15, 21, 12, 7);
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
            ctx.fillStyle = '#38342f';
            ctx.fillRect(8, 23, 8, 1);
            ctx.fillRect(15, 22, 4, 1);
          } else if ((b + rot) % 7 === 0) {
            ctx.fillStyle = '#57534b';
            ctx.fillRect(4, 4, 5, 3);
          }
        }));
      }
    }
    return slabBases;
  }

  function floorTile(x, y) {
    if (typeof STAGE_FORGE_ENABLED !== 'undefined' && !STAGE_FORGE_ENABLED) {
      const variant = Math.floor(StreetGen.random(`dock-tile:${x},${y}`)() * 24);
      const key = `code:${variant}`;
      if (!floors.has(key)) floors.set(key, art.sprite(32, 32, ctx => {
        const random = StreetGen.random(`dock-concrete:${variant}`);
        const image = ctx.createImageData(32, 32);
        const smudgeX = random() * 26 + 3;
        const smudgeY = random() * 26 + 3;
        const slab = variant % 5 - 2;
        for (let py = 0; py < 32; py++) for (let px = 0; px < 32; px++) {
          const distance = Math.abs(px - smudgeX) + Math.abs(py - smudgeY);
          const smudge = Math.max(0, 11 - distance) * (variant % 3 === 0 ? .8 : .4);
          const seam = px === 0 || py === 0 ? -9 : py === 1 ? 2 : 0;
          const tone = slab + Math.floor(random() * 7) - 3 + seam - smudge;
          image.data.set([76 + tone, 73 + tone, 68 + tone, 255], (py * 32 + px) * 4);
        }
        ctx.putImageData(image, 0, 0);
        if (variant % 6 === 0) {
          ctx.fillStyle = '#56504a';
          ctx.fillRect(7, 23, 8, 1);
          ctx.fillRect(14, 22, 4, 1);
          ctx.fillRect(17, 21, 3, 1);
        }
      }));
      return floors.get(key);
    }

    const idx = stageCoordHash('dock-slab', 'b16', x, y) % 16;
    const rowShift = y & 1;
    const pairIndex = Math.floor((x + rowShift) / 2);
    const isRightHalf = ((x + rowShift) & 1) === 1;
    const mergeWithLeft = isRightHalf && (stageCoordHash('dock-slab', 'wide64', pairIndex, y) % 100) < 52;
    const toneSlot = stageCoordHash('dock-slab', 'tone', mergeWithLeft ? x - 1 : x, y) % 5;
    const key = `slab:${idx}:${mergeWithLeft ? 1 : 0}:${toneSlot}`;
    if (!floors.has(key)) {
      const bases = getSlabBases();
      floors.set(key, art.sprite(32, 32, ctx => {
        ctx.drawImage(bases[idx], 0, 0);
        if (toneSlot === 0) {
          ctx.fillStyle = 'rgba(20, 18, 15, 0.10)';
          ctx.fillRect(0, 0, 32, 32);
        } else if (toneSlot === 1) {
          ctx.fillStyle = 'rgba(202, 194, 174, 0.05)';
          ctx.fillRect(0, 0, 32, 32);
        }
        ctx.fillStyle = '#302d28';
        ctx.fillRect(0, 0, 32, 1);
        ctx.fillStyle = '#5a564f';
        ctx.fillRect(mergeWithLeft ? 0 : 1, 1, mergeWithLeft ? 32 : 31, 1);
        if (!mergeWithLeft) {
          ctx.fillStyle = '#302d28';
          ctx.fillRect(0, 0, 1, 32);
          ctx.fillStyle = 'rgba(196, 188, 170, 0.06)';
          ctx.fillRect(1, 2, 1, 29);
        }
      }));
    }
    return floors.get(key);
  }

  // Preserves exact luminance baseline expected by ending-walls.js for all 14 5F reward vaults
  function endingBaseWallTile(mask, x, y) {
    const variant = (x * 11 + y * 7) % 5;
    const key = mask * 5 + variant;
    if (!endingBases.has(key)) endingBases.set(key, art.sprite(32, 32, ctx => {
      ctx.drawImage(atlas, ...rects[`${mask}:0`], 0, 0, 32, 32);
      const image = ctx.getImageData(0, 0, 32, 32);
      const front = planes[String(mask)];
      for (let i = 0; i < 1024; i++) {
        const offset = 4 * i;
        if (!image.data[offset + 3]) continue;
        const original = image.data[offset + 1];
        const row = Math.floor(i / 32);
        const rail = row === 20 ? 12 : row > 20 ? -19 : 0;
        const tone = front[i] === '1' ? 64 + original * .34 + rail + variant : 9 + original * .47;
        image.data.set(front[i] === '1' && row > 20
          ? [tone - 8, tone, tone + 2] : [tone + 4, tone, tone - 5], offset);
      }
      ctx.putImageData(image, 0, 0);
    }));
    return endingBases.get(key);
  }

  const hasForgeWalls = typeof stageHasForgeWalls === 'function'
    && stageHasForgeWalls(forgeMap, 'wall_dock', 'wall_dock_vert');

  function wallTile(mask, x, y, capSouth = false) {
    if (typeof STAGE_FORGE_ENABLED !== 'undefined' && !STAGE_FORGE_ENABLED) {
      return endingBaseWallTile(mask, x, y);
    }
    const openW = (mask & 64) === 0;
    const openE = (mask & 4) === 0;
    const tx = ((x % 3) + 3) % 3;
    const ty = ((y % 3) + 3) % 3;
    const variant = (x * 11 + y * 7) & 7;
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

      // 1) Heavy Reinforced Underground Dock Concrete Parapet Coping & Void
      for (let py = 0; py < 32; py++) for (let px = 0; px < 32; px++) {
        const i = (py * 32 + px) * 4;
        if (!image.data[i + 3] || front[py * 32 + px] === '1') continue;
        const lum = image.data[i] * 0.21 + image.data[i + 1] * 0.72 + image.data[i + 2] * 0.07;
        const joint = ((px & 7) === 7 && (py <= 3 || py >= 6)) || ((py & 7) === 7 && (px <= 3 || px >= 28));
        if (lum > 135) {
          if (joint) setRGB(i, 66, 62, 55);
          else setRGB(i, 162, 154, 140);
        } else if (lum > 95) {
          if (joint) setRGB(i, 52, 49, 44);
          else setRGB(i, 118, 111, 100);
        } else if (lum > 62) {
          if (joint) setRGB(i, 40, 38, 34);
          else setRGB(i, 82, 77, 69);
        } else if (lum > 30) {
          setRGB(i, 30, 28, 25);
        } else {
          const seam = (py === 15 || px === 15) && px >= 5 && px <= 26 && py >= 5 && py <= 26;
          setRGB(i, seam ? 34 : 24, seam ? 32 : 23, seam ? 28 : 20);
        }
      }

      // 1b) Full 6.3 Seamless Loading Dock Concrete + Bumper-Rail Wall & Parapet (5F endingBaseWallTile stays 100% untouched!)
      if (hasForgeWalls && stageApplyForgeWall(image, front, mask, x, y, forgeMap, 'wall_dock', 'wall_dock_vert', {
        capSouth,
        edgeRGB: [20, 21, 21],
        leftBevelRGB: [152, 148, 136],
        rightBevelRGB: [48, 49, 47],
        capHiRGB: [164, 159, 146],
        capMidRGB: [116, 113, 104],
        capLoRGB: [72, 71, 66],
        capJointRGB: [54, 52, 48],
      })) {
        ctx.putImageData(image, 0, 0);
        return;
      }

      // 2) Heavy Cast Concrete Dock Wall + Steel Bumper Rail + Blue-Slate Industrial Wainscot
      const blocks = [
        [102, 97, 88], [96, 91, 82], [108, 102, 92], [92, 87, 79],
      ];
      for (let py = 0; py < 32; py++) for (let px = 0; px < 32; px++) {
        if (front[py * 32 + px] !== '1') continue;
        const i = (py * 32 + px) * 4;
        const leftEdge = (px === 0 && openW) || (px > 0 && front[py * 32 + px - 1] !== '1');
        const rightEdge = (px === 31 && openE) || (px < 31 && front[py * 32 + px + 1] !== '1');
        const leftBevel = (px === 1 && openW) || (px > 1 && front[py * 32 + px - 1] === '1' && front[py * 32 + px - 2] !== '1');
        const rightBevel = (px === 30 && openE) || (px < 30 && front[py * 32 + px + 1] === '1' && front[py * 32 + px + 2] !== '1');

        if (py === 31 || leftEdge || rightEdge) {
          setRGB(i, 20, 21, 21);
          continue;
        }
        if (py === 10) {
          setRGB(i, (px & 7) === 0 ? 64 : 172, (px & 7) === 0 ? 60 : 164, (px & 7) === 0 ? 54 : 149);
          continue;
        }
        if (py === 11) {
          setRGB(i, (px & 7) === 0 ? 50 : 120, (px & 7) === 0 ? 48 : 114, (px & 7) === 0 ? 43 : 103);
          continue;
        }
        if (py === 12) {
          setRGB(i, 48, 46, 41);
          continue;
        }
        if (py === 20) {
          // Crisp galvanized dock rub-rail bar separating concrete upper & steel-slate lower dado
          setRGB(i, (px & 15) === 0 ? 48 : 148, (px & 15) === 0 ? 52 : 146, (px & 15) === 0 ? 52 : 134);
          continue;
        }
        if (py === 21) {
          setRGB(i, 36, 42, 46);
          continue;
        }
        if (py >= 22) {
          const seam = ((px + 8) & 15) === 0;
          if (seam) setRGB(i, 32, 40, 46);
          else if (py === 22) setRGB(i, 76, 92, 102);
          else if (py === 30) setRGB(i, 34, 42, 48);
          else if ((px & 15) === 4 && py === 25) setRGB(i, 86, 100, 108);
          else setRGB(i, 52, 65, 74);
          continue;
        }
        if (leftBevel) {
          setRGB(i, 146, 139, 126);
          continue;
        }
        if (rightBevel) {
          setRGB(i, 54, 51, 46);
          continue;
        }
        const localX = px & 15;
        const bi = (px >> 4) + v;
        const base = blocks[bi & 3];
        if (localX === 0 && px > 0) setRGB(i, 54, 51, 46);
        else if (localX === 1 && px > 1) setRGB(i, 132, 126, 114);
        else if (py === 13) setRGB(i, base[0] + 20, base[1] + 19, base[2] + 17);
        else if (py === 19) setRGB(i, 62, 59, 53);
        else if ((localX === 4 || localX === 12) && py === 16) setRGB(i, 64, 61, 55); // formwork tie holes
        else setRGB(i, base[0], base[1], base[2]);
      }
      ctx.putImageData(image, 0, 0);
    }));
    return walls.get(key);
  }

  function prop(width, height, draw) {
    return art.sprite(width, height, ctx => {
      const paint = (color, x, y, w, h) => {ctx.fillStyle = color; ctx.fillRect(x, y, w, h);};
      const caution = (x, y, width) => {
        paint('#292825', x, y, width, 3);
        for (let dx = 0; dx <= width - 5; dx += 9) {
          paint('#a88a50', x + dx, y, 5, 1);
          paint('#8d7345', x + dx + 1, y + 1, 5, 1);
        }
      };
      draw(paint, caution);
    });
  }

  const freightLift = useForge
    ? art.sprite(160, 60, ctx => {
        const img = forgeMap.dock_freight_lift;
        const dx = Math.round((160 - img.naturalWidth) / 2);
        const dy = 60 - img.naturalHeight; // bottom sill locked at exact wall-floor seam, roof housing rises onto wall top
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, dx, dy);
        paintStageRadialGlow(ctx, dx + img.naturalWidth - 6, 60 - 11, 13,
          'rgba(130, 212, 148, 0.16)', 'rgba(80, 160, 100, 0.04)');
      })
    : prop(160, 64, (p, caution) => {
        p('#282a2b', 3, 9, 154, 48);
        p('#61635f', 6, 8, 148, 39);
        p('#929083', 7, 8, 146, 2);
        p('#1d2226', 16, 15, 128, 35);
        p('#303940', 23, 19, 114, 25);
        for (const x of [10, 142]) {
          p('#545854', x, 13, 8, 37);
          p('#9a998e', x, 14, 2, 33);
        }
        for (const x of [28, 123]) {
          p('#66716e', x, 24, 5, 27);
          p('#a09b86', x + 1, 24, 1, 27);
        }
        p('#4d5458', 43, 21, 74, 7);
        p('#22282b', 43, 28, 74, 2);
        for (const x of [46, 109]) for (let y = 28; y < 44; y += 3) p('#858679', x, y, 2, 2);
        p('#383d3d', 18, 42, 124, 13);
        for (let y = 44; y < 54; y += 3) p('#4d5653', 21, y, 118, 1);
        caution(9, 54, 142);
        p('#313639', 147, 21, 9, 13);
        p('#93a68b', 150, 23, 3, 2);
        p('#a46350', 150, 28, 3, 2);
      });

  const warehouseShutter = useForge
    ? art.sprite(128, 52, ctx => {
        const img = forgeMap.dock_goods_shutter;
        const dx = Math.round((128 - img.naturalWidth) / 2);
        const dy = 52 - img.naturalHeight; // bottom sill locked at exact wall-floor seam, armored roller cap sits on wall top
        ctx.imageSmoothingEnabled = false;
        paintStageRadialGlow(ctx, 64, dy + 19, 24, 'rgba(226, 78, 62, 0.20)', 'rgba(170, 56, 48, 0.05)');
        ctx.drawImage(img, dx, dy);
      })
    : prop(128, 48, (p, caution) => {
        p('#242728', 3, 7, 122, 39);
        p('#535856', 6, 7, 116, 32);
        p('#7a8079', 6, 7, 116, 2);
        p('#343d42', 14, 15, 100, 24);
        for (let y = 17; y < 38; y += 4) {
          p('#252e32', 15, y, 98, 1);
          p('#596269', 15, y + 1, 98, 1);
        }
        for (const x of [8, 114]) {
          p('#414645', x, 12, 6, 28);
          p('#77776e', x + 1, 12, 1, 28);
        }
        p('#242529', 48, 10, 32, 7);
        p('#513837', 50, 11, 28, 4);
        p('#b2755f', 59, 12, 10, 2);
        p('#515451', 57, 30, 14, 7);
        p('#25292a', 60, 32, 8, 2);
        caution(9, 39, 110);
      });

  const hoistControls = useForge && forgeMap.dock_hoist_controls
    ? art.sprite(96, 32, ctx => { drawStageForgeCentered(ctx, forgeMap.dock_hoist_controls, 0, 0, 96, 32, 2); })
    : prop(96, 32, p => {
        p('#2b2b29', 9, 14, 79, 8);
        p('#797360', 10, 15, 76, 2);
        for (const x of [12, 73]) p('#545651', x, 14, 3, 8);
        p('#262a2b', 34, 7, 30, 23);
        p('#545c60', 36, 8, 26, 19);
        p('#89918b', 36, 8, 26, 1);
        p('#252b2c', 39, 11, 12, 6);
        p('#9eaf87', 41, 13, 7, 2);
        p('#573d31', 54, 11, 6, 6);
        p('#d18b70', 55, 12, 4, 4);
        for (const x of [40, 46, 52]) p('#a8a38d', x, 21, 3, 2);
      });

  const wallBumpers = useForge && forgeMap.dock_wall_bumpers
    ? art.sprite(96, 32, ctx => { drawStageForgeCentered(ctx, forgeMap.dock_wall_bumpers, 0, 0, 96, 32, 5); })
    : prop(96, 32, (p, caution) => {
        p('#252a2a', 6, 14, 84, 17);
        p('#454948', 8, 15, 80, 13);
        p('#676c63', 9, 15, 78, 1);
        for (const x of [11, 44, 77]) {
          p('#303434', x, 13, 8, 17);
          caution(x + 1, 19, 6);
          p('#8e8c7a', x + 3, 14, 2, 1);
        }
      });

  const rails = prop(128, 64, p => {
    for (const y of [14, 45]) {
      p('#2c2824', 0, y - 3, 128, 10);
      p('#544c44', 0, y - 2, 128, 8);
      p('#1f2325', 0, y, 128, 4);
      p('#9aa094', 0, y, 128, 1);
      p('#626964', 0, y + 2, 128, 1);
      for (let x = 5; x < 128; x += 16) {
        p('#242625', x - 1, y - 3, 6, 3);
        p('#817e72', x, y - 3, 4, 2);
        p('#242625', x - 1, y + 4, 6, 3);
        p('#817e72', x, y + 4, 4, 2);
      }
    }
  });

  const stagingMark = prop(96, 64, p => {
    for (const x of [7, 72]) for (const y of [7, 54]) {
      p('#2b2720', x - 1, y - 1, 19, 5);
      p('#c7a759', x, y, 17, 3);
      p('#e8cb7f', x, y, 17, 1);
      const vx = x + (x === 7 ? 0 : 14);
      const vy = y === 7 ? y : y - 12;
      p('#2b2720', vx - 1, vy - 1, 5, 17);
      p('#b4944d', vx, vy, 3, 15);
      p('#e2c374', vx, vy, 1, 14);
    }
  });

  // Strictly 96x64 for work-areas.js 3x2 tile footprint
  const sceneryPallet = useForge && forgeMap.dock_scenery_pallet
    ? art.sprite(96, 64, ctx => {
        ctx.fillStyle = 'rgba(20, 17, 14, 0.48)';
        ctx.fillRect(10, 58, 76, 5);
        drawStageForgeGrounded(ctx, forgeMap.dock_scenery_pallet, 48, 62);
      })
    : prop(96, 64, p => {
        p('#322d27', 10, 56, 78, 4);
        p('#4e3e30', 11, 42, 75, 9);
        for (let x = 13; x < 83; x += 10) {
          p('#96764e', x, 42, 8, 8);
          p('#a5875e', x, 44, 8, 1);
          p('#765d42', x + 1, 47, 4, 1);
        }
        for (const x of [13, 43, 73]) {
          p('#4e3c2d', x, 51, 10, 7);
          p('#76593b', x + 1, 52, 7, 5);
        }
        p('#73573c', 11, 50, 75, 4);
        p('#9a7a50', 12, 50, 73, 1);
        p('#49382c', 12, 57, 73, 2);
        p('#493c32', 22, 14, 41, 34);
        p('#63767b', 24, 14, 37, 29);
        p('#7b8b8b', 25, 14, 35, 1);
        p('#9bada8', 29, 23, 17, 3);
        p('#9bada8', 33, 21, 9, 2);
        p('#4f6669', 25, 34, 35, 9);
        p('#594a3a', 24, 43, 4, 5);
        p('#594a3a', 56, 43, 4, 5);
        p('#4b3b31', 43, 25, 34, 25);
        p('#96785b', 43, 25, 33, 20);
        p('#a98b69', 44, 25, 31, 1);
        p('#6d5747', 52, 33, 16, 12);
        p('#6d5747', 55, 30, 10, 4);
        p('#3d3b3b', 55, 34, 10, 11);
        p('#3d3b3b', 57, 32, 6, 2);
        p('#634b36', 44, 44, 4, 6);
        p('#634b36', 72, 44, 4, 6);
        p('#473b31', 18, 44, 7, 3);
      });

  // Strictly 64x32 for work-areas.js 2x1 tile footprint
  const cargoCrate = useForge && forgeMap.dock_cargo_crate
    ? art.sprite(64, 32, ctx => {
        ctx.fillStyle = 'rgba(20, 17, 14, 0.48)';
        ctx.fillRect(3, 26, 58, 5);
        drawStageForgeGrounded(ctx, forgeMap.dock_cargo_crate, 32, 31);
      })
    : prop(64, 32, p => {
        p('#342d26', 3, 24, 59, 6);
        p('#55432f', 5, 7, 53, 20);
        p('#8c7250', 6, 4, 51, 11);
        p('#a68a62', 7, 4, 49, 1);
        p('#6c553c', 8, 15, 46, 9);
        for (const x of [7, 52]) p('#9c7b54', x, 13, 4, 12);
        for (const x of [18, 43]) {
          p('#666a5c', x, 5, 3, 11);
          p('#434744', x, 15, 3, 11);
          p('#a59a78', x, 17, 3, 2);
        }
        p('#bab099', 27, 17, 10, 5);
        p('#6e695c', 29, 18, 6, 1);
      });

  const forklift = useForge && forgeMap.dock_forklift
    ? art.sprite(64, 48, ctx => {
        ctx.fillStyle = 'rgba(20, 17, 14, 0.48)';
        ctx.fillRect(4, 41, 56, 5);
        paintStageRadialGlow(ctx, 45, 9, 16, 'rgba(246, 182, 72, 0.24)', 'rgba(218, 142, 52, 0.06)');
        drawStageForgeGrounded(ctx, forgeMap.dock_forklift, 32, 45);
      })
    : prop(64, 32, p => {
        p('#302c28', 4, 26, 57, 4);
        p('#282b2c', 5, 18, 21, 4);
        p('#949689', 5, 18, 21, 1);
        p('#25282a', 2, 24, 24, 3);
        p('#888f86', 2, 24, 24, 1);
        p('#252c31', 23, 5, 7, 23);
        p('#818983', 24, 5, 2, 22);
        p('#424749', 28, 12, 2, 14);
        p('#694d2e', 29, 15, 31, 12);
        p('#a47b40', 31, 14, 28, 8);
        p('#c29a58', 47, 14, 11, 3);
        p('#504c45', 35, 11, 13, 6);
        p('#252a2f', 36, 10, 8, 7);
        p('#252b30', 33, 3, 17, 2);
        p('#6d736e', 34, 3, 15, 1);
        p('#383e40', 33, 5, 2, 13);
        p('#383e40', 48, 5, 2, 10);
        p('#c29452', 47, 1, 3, 3);
        for (const [x, width] of [[28, 12], [50, 9]]) {
          p('#23272a', x, 22, width, 7);
          p('#23272a', x + 1, 21, width - 2, 9);
          p('#474b4a', x + 3, 23, width - 6, 4);
        }
      });

  const railsTowardLift = art.sprite(64, 128, ctx => {
    ctx.translate(64, 0);
    ctx.rotate(Math.PI / 2);
    ctx.drawImage(rails, 0, 0);
  });

  const warehouseOpening = prop(96, 32, (p, caution) => {
    p('#242726', 0, 20, 96, 7);
    p('#7a7b6d', 0, 21, 96, 2);
    p('#4c524c', 0, 23, 96, 3);
    caution(0, 19, 14);
    caution(82, 19, 14);
  });

  // Strictly 96x32 (preview.js uses inspectionWindow.width / 32)
  const inspectionWindow = useForge && forgeMap.dock_inspection_window
    ? art.sprite(96, 32, ctx => { drawStageForgeCentered(ctx, forgeMap.dock_inspection_window, 0, 0, 96, 32, 1); })
    : prop(96, 32, p => {
        p('#242728', 5, 7, 86, 24);
        p('#686d66', 6, 7, 84, 21);
        p('#9b9a88', 7, 7, 82, 1);
        p('#242f34', 10, 10, 76, 15);
        p('#3f5053', 12, 11, 46, 9);
        p('#677c7d', 13, 11, 44, 1);
        p('#303e42', 37, 11, 2, 9);
        p('#758985', 16, 14, 17, 1);
        p('#567071', 14, 15, 9, 1);
        p('#363632', 17, 19, 25, 7);
        p('#75766b', 17, 20, 25, 1);
        p('#b6af96', 21, 19, 15, 4);
        p('#d2c5a5', 24, 18, 12, 3);
        for (const x of [26, 29, 31]) p('#7b7867', x, 19, 1, 2);
        p('#374247', 64, 15, 13, 5);
        p('#829093', 64, 15, 12, 1);
        p('#a46a54', 63, 17, 3, 2);
        p('#5d6969', 69, 19, 3, 5);
        p('#303638', 65, 23, 12, 2);
        p('#272d2e', 77, 10, 7, 5);
        p('#91a784', 79, 11, 3, 2);
        p('#7e7b6c', 7, 25, 82, 3);
        p('#a39a85', 7, 25, 82, 1);
        p('#454643', 8, 28, 80, 2);
      });

  const forkliftCharger = useForge && forgeMap.dock_forklift_charger
    ? art.sprite(64, 32, ctx => {
        drawStageForgeCentered(ctx, forgeMap.dock_forklift_charger, 0, 0, 64, 32, 1);
        paintStageRadialGlow(ctx, 22, 14, 14, 'rgba(130, 224, 146, 0.16)', 'rgba(80, 170, 96, 0.03)');
      })
    : prop(64, 32, p => {
        p('#292d2f', 8, 7, 25, 23);
        p('#58615d', 9, 7, 23, 19);
        p('#8a9385', 10, 7, 21, 1);
        p('#283336', 13, 10, 14, 6);
        p('#8aa986', 15, 12, 7, 2);
        p('#4b524b', 12, 19, 17, 5);
        p('#7f8574', 13, 19, 15, 1);
        p('#b59a61', 15, 21, 5, 1);
        p('#2d3535', 38, 9, 13, 3);
        p('#7c8376', 39, 9, 11, 1);
        p('#222729', 28, 22, 12, 3);
        p('#1a2023', 35, 15, 4, 10);
        p('#1a2023', 39, 12, 13, 3);
        p('#1a2023', 50, 15, 4, 11);
        p('#1a2023', 39, 25, 13, 3);
        p('#58615f', 39, 12, 12, 1);
        p('#535b59', 35, 16, 1, 7);
        p('#59615f', 50, 15, 1, 8);
        p('#444a47', 40, 25, 10, 1);
        p('#26292a', 48, 20, 11, 4);
        p('#b68352', 53, 19, 7, 5);
        p('#d8a36a', 54, 19, 5, 1);
        p('#72756e', 59, 20, 2, 3);
      });

  const strapRack = useForge && forgeMap.dock_strap_rack
    ? art.sprite(96, 32, ctx => { drawStageForgeCentered(ctx, forgeMap.dock_strap_rack, 0, 0, 96, 32, 1); })
    : prop(96, 32, p => {
        p('#2a2e2d', 13, 8, 70, 9);
        p('#626960', 14, 8, 68, 6);
        p('#9a998b', 15, 8, 66, 1);
        for (const [x, length] of [[23, 11], [43, 15], [64, 9]]) {
          p('#333633', x, 10, 9, length + 4);
          p('#94774d', x + 1, 11, 6, length);
          p('#bb9a60', x + 2, 12, 2, length - 2);
          p('#5a4e3c', x + 2, 15, 5, 2);
          p('#8f9890', x + 2, 10 + length, 5, 4);
          p('#4b5553', x + 3, 11 + length, 3, 2);
        }
      });

  // Strictly 64x64 walkable floor weigh-scale bay (no artificial corner box overlay)
  const palletScale = useForge && forgeMap.dock_pallet_scale
    ? art.sprite(64, 64, ctx => {
        ctx.fillStyle = 'rgba(18, 20, 18, 0.42)';
        ctx.fillRect(14, 49, 36, 4);
        drawStageForgeCentered(ctx, forgeMap.dock_pallet_scale, 0, 0, 64, 64, 0);
        paintStageRadialGlow(ctx, 32, 16, 12, 'rgba(130, 224, 146, 0.16)', 'rgba(80, 170, 96, 0.03)');
      })
    : prop(64, 64, (p, caution) => {
        p('#36342e', 8, 13, 48, 38);
        p('#525753', 10, 14, 44, 34);
        p('#818479', 12, 15, 40, 2);
        p('#656a62', 12, 18, 40, 27);
        for (const y of [21, 27, 33, 39]) {
          for (let x = 16; x < 50; x += 7) p('#85867a', x + (y % 2) * 2, y, 3, 1);
        }
        p('#414b48', 12, 44, 40, 3);
        caution(14, 44, 36);
        p('#273032', 24, 8, 16, 7);
        p('#56605b', 25, 8, 14, 6);
        p('#252f31', 27, 9, 10, 4);
        p('#9cba95', 29, 10, 6, 1);
      });

  return {
    floorTile, wallTile, endingBaseWallTile, freightLift, warehouseShutter, hoistControls, wallBumpers,
    railsTowardLift, stagingMark, sceneryPallet, cargoCrate, forklift, warehouseOpening, inspectionWindow, forkliftCharger,
    strapRack, palletScale,
  };
}
