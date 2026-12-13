const BS_ASSET_BASE = (() => {
  const s = document.currentScript && document.currentScript.src;
  return s ? s.replace(/[^/]*$/, '') + 'assets/forge/' : 'assets/forge/';
})();
const BS_FORGE_ENABLED = new URLSearchParams(location.search).get('art') !== 'code';
const BS_FORGE_NAMES = [
  'ob_van', 'curtain_entrance', 'stage_entrance',
  'tripod_camera', 'monitor_rack_live', 'monitor_rack_dead',
  'equipment_cases', 'coiled_cable', 'studio_light_lit', 'studio_light_off',
  'equipment_cart', 'satellite_dish', 'clapperboard', 'queue_barrier',
  'wall_on_air_lit', 'wall_on_air_off', 'wall_window_intact', 'wall_window_cracked',
  'wall_vent', 'wall_speaker', 'wall_signal_box', 'wall_cctv',
  'wall_station_emblem', 'wall_schedule_lit', 'wall_schedule_glitch',
  'wall_program_poster', 'wall_conduit',
  'wall_noise_screen_13f', 'wall_noise_screen_14f',
  'wall_face_11f_0', 'wall_face_11f_1', 'wall_face_11f_2',
  'wall_face_14f_0', 'wall_face_14f_1', 'wall_face_14f_2',
  'wall_vert_0', 'wall_vert_1', 'wall_vert_2',
  'door_studio_closed', 'door_studio_open',
];

async function loadBroadcastForgeSprites() {
  if (!BS_FORGE_ENABLED) return {};
  const entries = await Promise.all(BS_FORGE_NAMES.map(name => new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve([name, img.naturalWidth > 0 ? img : null]);
    img.onerror = () => resolve([name, null]);
    img.src = `${BS_ASSET_BASE}${name}.png?v=5`;
  })));
  const map = {};
  for (const [k, v] of entries) if (v) map[k] = v;
  window.BS_FORGE_LOADED_MAP = map;
  return map;
}

function broadcastCoordHash(seedStr, salt, x, y) {
  let h = 2166136261;
  const s = `${seedStr}:${salt}`;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  h = Math.imul(h ^ x, 0x85ebca6b);
  h = Math.imul(h ^ y, 0xc2b2ae35);
  h ^= h >>> 16;
  h = Math.imul(h, 0x7feb352d);
  h ^= h >>> 15;
  h = Math.imul(h, 0x846ca68b);
  return (h ^ (h >>> 16)) >>> 0;
}

function createBroadcastArt(atlas, rects, planes, forgeMap) {
  const size = 32;
  const walls = new Map();
  const floors = new Map();
  const forgePixelCache = new Map();
  const forgeDoorCache = new Map();
  const doorSilCache = new WeakMap();
  let slabBases = null;

  const hasForgeWalls = Boolean(
    forgeMap &&
    forgeMap.wall_face_11f_0 && forgeMap.wall_face_11f_1 && forgeMap.wall_face_11f_2 &&
    forgeMap.wall_face_14f_0 && forgeMap.wall_face_14f_1 && forgeMap.wall_face_14f_2 &&
    forgeMap.wall_vert_0 && forgeMap.wall_vert_1 && forgeMap.wall_vert_2
  );
  const hasForgeDoors = Boolean(
    forgeMap && forgeMap.door_studio_closed && forgeMap.door_studio_open
  );

  function getForgePixels(name) {
    if (!forgeMap || !forgeMap[name]) return null;
    if (forgePixelCache.has(name)) return forgePixelCache.get(name);
    const img = forgeMap[name];
    const w = img.naturalWidth, h = img.naturalHeight;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(img, 0, 0);
    const data = g.getImageData(0, 0, w, h).data;
    const res = { w, h, data };
    forgePixelCache.set(name, res);
    return res;
  }

  function sprite(width, height, paint) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    paint(ctx);
    return canvas;
  }

  function getSlabBases() {
    if (slabBases) return slabBases;
    const surfaces = [];
    for (let b = 0; b < 4; b++) {
      surfaces.push(sprite(size, size, ctx => {
        const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
        // Calm cool brushed slate-concrete base for 11-14F Broadcast Street (zero busy 16px stripes, zero noisy pixel static)
        const base = b === 0 ? '#393f46' : b === 1 ? '#3b4148' : b === 2 ? '#373d44' : '#3a4047';
        p(base, 0, 0, 32, 32);
        if (b === 0) {
          p('#343a40', 3, 4, 15, 11);
          p('#3f464e', 14, 16, 14, 12);
          p('#33393f', 5, 22, 9, 6);
        } else if (b === 1) {
          p('#40474f', 4, 3, 18, 9);
          p('#353b41', 12, 14, 16, 13);
          p('#3e454d', 3, 21, 11, 7);
        } else if (b === 2) {
          p('#3e444c', 11, 5, 17, 12);
          p('#32383e', 3, 14, 14, 13);
          p('#3c424a', 18, 22, 10, 6);
        } else {
          p('#343a41', 14, 3, 14, 14);
          p('#3f464e', 4, 12, 16, 14);
          p('#333940', 15, 21, 12, 7);
        }
      }));
    }
    slabBases = [];
    for (let b = 0; b < 4; b++) {
      for (let rot = 0; rot < 4; rot++) {
        slabBases.push(sprite(size, size, ctx => {
          ctx.save();
          ctx.translate(16, 16);
          ctx.rotate((rot * Math.PI) / 2);
          ctx.drawImage(surfaces[b], -16, -16);
          ctx.restore();
          if ((b + rot) % 5 === 0) {
            ctx.fillStyle = '#30363c';
            ctx.fillRect(26, 26, 4, 4);
          } else if ((b + rot) % 7 === 0) {
            ctx.fillStyle = '#424952';
            ctx.fillRect(3, 3, 6, 4);
          }
        }));
      }
    }
    return slabBases;
  }

  function floorTile(seed, worldX, worldY) {
    const s = String(seed || 'broadcast');
    const idx = broadcastCoordHash(s, 'slab16', worldX, worldY) % 16;
    const rowShift = worldY & 1;
    const pairIndex = Math.floor((worldX + rowShift) / 2);
    const isRightHalf = ((worldX + rowShift) & 1) === 1;
    const mergeWithLeft = isRightHalf && (broadcastCoordHash(s, 'wide64', pairIndex, worldY) % 100) < 48;
    const subtleTint = broadcastCoordHash(s, 'slabTone', mergeWithLeft ? worldX - 1 : worldX, worldY) % 5;
    const key = (idx << 4) | (mergeWithLeft ? 8 : 0) | subtleTint;
    if (!floors.has(key)) {
      const bases = getSlabBases();
      floors.set(key, sprite(size, size, ctx => {
        ctx.drawImage(bases[idx], 0, 0);
        if (subtleTint === 0) {
          ctx.fillStyle = 'rgba(14, 18, 24, 0.09)';
          ctx.fillRect(0, 0, 32, 32);
        } else if (subtleTint === 1) {
          ctx.fillStyle = 'rgba(150, 172, 194, 0.05)';
          ctx.fillRect(0, 0, 32, 32);
        }
        // Calm architectural concrete expansion joint & unified top-left bevel
        ctx.fillStyle = '#252b31';
        ctx.fillRect(0, 0, 32, 1);
        ctx.fillStyle = '#474f58';
        ctx.fillRect(mergeWithLeft ? 0 : 1, 1, mergeWithLeft ? 32 : 31, 1);
        if (!mergeWithLeft) {
          ctx.fillStyle = '#252b31';
          ctx.fillRect(0, 0, 1, 32);
          ctx.fillStyle = 'rgba(158, 178, 198, 0.07)';
          ctx.fillRect(1, 2, 1, 29);
        }
      }));
    }
    return floors.get(key);
  }

  function wallTile(mask, x, y, age = 0, capSouth = false) {
    const openN = (mask & 1) === 0;
    const openW = (mask & 64) === 0;
    const openE = (mask & 4) === 0;
    const aged = age >= 2 ? 1 : 0;
    const tx = ((x % 3) + 3) % 3;
    const ty = ((y % 3) + 3) % 3;
    const variant = (x * 7 + y * 11) & 7;
    const key = hasForgeWalls
      ? `f:${mask}:${tx}:${(openW || openE || capSouth) ? ty : 0}:${aged}:${capSouth ? 1 : 0}`
      : `c:${mask * 8 + variant}`;
    if (!walls.has(key)) walls.set(key, sprite(size, size, ctx => {
      ctx.drawImage(atlas, ...rects[`${mask}:0`], 0, 0, size, size);
      const image = ctx.getImageData(0, 0, size, size);
      const front = planes[String(mask)];
      const v = variant & 3;
      const setRGB = (i, r, g, b) => {
        image.data[i] = r;
        image.data[i + 1] = g;
        image.data[i + 2] = b;
      };
      const mix = (a, b, c) => {
        let h = (Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 2246822519)) >>> 0;
        h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
        return (h ^ (h >>> 16)) >>> 0;
      };

      // 1) Crisp 16-bit DCSS Brushed Steel-Slate Parapet Coping & Roof (preserving exact wall22.png bitmask!)
      for (let py = 0; py < size; py++) {
        for (let px = 0; px < size; px++) {
          const i = (py * size + px) * 4;
          if (!image.data[i + 3]) continue;
          if (front[py * size + px] === '1') continue;
          const lum = image.data[i] * 0.21 + image.data[i + 1] * 0.72 + image.data[i + 2] * 0.07;
          const isEdgeJoint = ((px & 7) === 7 && (py <= 3 || py >= 6)) || ((py & 7) === 7 && (px <= 3 || px >= 28));
          if (lum > 135) {
            if (isEdgeJoint) setRGB(i, 52, 65, 76);
            else setRGB(i, 138, 158, 171);
          } else if (lum > 95) {
            if (isEdgeJoint) setRGB(i, 44, 55, 65);
            else setRGB(i, 96, 114, 128);
          } else if (lum > 62) {
            if (isEdgeJoint) setRGB(i, 34, 43, 52);
            else setRGB(i, 66, 80, 92);
          } else if (lum > 30) {
            setRGB(i, 24, 31, 38);
          } else {
            const seam = (py === 15 || px === 15) && px >= 5 && px <= 26 && py >= 5 && py <= 26;
            setRGB(i, seam ? 32 : 22, seam ? 39 : 28, seam ? 47 : 34);
          }
        }
      }

      // 1b) FULL SPRITE-FORGE MODE: Zone-themed 6.3 Broadcast Studio Cable-Tray Vertical Wall & Parapet!
      if (hasForgeWalls && (openW || openE || capSouth)) {
        const vp = getForgePixels(`wall_vert_${ty}`);
        if (vp) {
          const fullVert = (openW && openE) || capSouth;
          const minY = openN ? 5 : 0;
          const maxY = capSouth ? 27 : size;
          for (let py = minY; py < maxY; py++) {
            for (let px = 0; px < size; px++) {
              if (front[py * size + px] === '1') continue;
              const i = (py * size + px) * 4;
              if (!image.data[i + 3]) continue;
              const takeVert = fullVert || (openW && px < 10) || (openE && px >= 22);
              if (takeVert) {
                const vi = (py * vp.w + px) * 4;
                setRGB(i, vp.data[vi], vp.data[vi + 1], vp.data[vi + 2]);
              } else if ((openW && !openE && px === 10) || (openE && !openW && px === 21)) {
                setRGB(i, 13, 18, 24);
              }
            }
          }
          if (capSouth) {
            // Crisp 5px brushed-steel south parapet cap directly above a vertical studio door!
            for (let py = 27; py < 32; py++) {
              for (let px = 0; px < size; px++) {
                if (front[py * size + px] === '1') continue;
                const i = (py * size + px) * 4;
                if (!image.data[i + 3]) continue;
                const joint = (px & 7) === 7;
                if (py === 27 || py === 31) setRGB(i, 13, 18, 24);
                else if (py === 28) setRGB(i, joint ? 52 : 142, joint ? 65 : 164, joint ? 76 : 178);
                else if (py === 29) setRGB(i, joint ? 42 : 94, joint ? 53 : 112, joint ? 63 : 126);
                else setRGB(i, joint ? 32 : 58, joint ? 41 : 72, joint ? 50 : 84);
              }
            }
          }
        }
      }

      // 2) Front Wall Plane (y=10..31, exact 22px): FULL SPRITE-FORGE 6.3 seamless acoustic-concrete wall OR code fallback!
      if (hasForgeWalls) {
        const fp = getForgePixels((aged ? 'wall_face_14f_' : 'wall_face_11f_') + tx);
        if (fp) {
          for (let py = 10; py < size; py++) {
            const fy = Math.min(fp.h - 1, py - 10);
            for (let px = 0; px < size; px++) {
              if (front[py * size + px] !== '1') continue;
              const i = (py * size + px) * 4;
              const leftEdge = (px === 0 && openW) || (px > 0 && front[py * size + px - 1] !== '1');
              const rightEdge = (px === 31 && openE) || (px < 31 && front[py * size + px + 1] !== '1');
              const leftBevel = (px === 1 && openW) || (px > 1 && front[py * size + px - 1] === '1' && front[py * size + px - 2] !== '1');
              const rightBevel = (px === 30 && openE) || (px < 30 && front[py * size + px + 1] === '1' && front[py * size + px + 2] !== '1');
              if (py === 31 || leftEdge || rightEdge) {
                setRGB(i, 16, 22, 28);
              } else if (leftBevel && py > 10 && py < 30) {
                setRGB(i, aged ? 114 : 132, aged ? 132 : 152, aged ? 145 : 166);
              } else if (rightBevel && py > 10 && py < 30) {
                setRGB(i, 32, 42, 51);
              } else {
                const fi = (fy * fp.w + px) * 4;
                setRGB(i, fp.data[fi], fp.data[fi + 1], fp.data[fi + 2]);
              }
            }
          }
          ctx.putImageData(image, 0, 0);
          return;
        }
      }

      // 2b) Code fallback: procedural 16-bit Broadcast Station Acoustic-Concrete Cladding & Basalt Plinth
      const panelTones = [
        [68, 83, 95], [63, 77, 89], [73, 89, 102], [60, 74, 85],
      ];
      const lowPanelTones = [
        [62, 76, 88], [58, 71, 83], [67, 82, 94], [55, 68, 79],
      ];
      for (let py = 0; py < size; py++) {
        for (let px = 0; px < size; px++) {
          if (front[py * size + px] !== '1') continue;
          const i = (py * size + px) * 4;
          const leftEdge = (px === 0 && openW) || (px > 0 && front[py * size + px - 1] !== '1');
          const rightEdge = (px === 31 && openE) || (px < 31 && front[py * size + px + 1] !== '1');
          const leftBevel = (px === 1 && openW) || (px > 1 && front[py * size + px - 1] === '1' && front[py * size + px - 2] !== '1');
          const rightBevel = (px === 30 && openE) || (px < 30 && front[py * size + px + 1] === '1' && front[py * size + px + 2] !== '1');

          if (py === 31 || leftEdge || rightEdge) {
            setRGB(i, 16, 22, 28); // crisp 1px DCSS dark outline
            continue;
          }
          if (py === 10) {
            // Brushed steel flashing cap with 8px bracket joints
            if ((px & 7) === 0) setRGB(i, 52, 65, 76);
            else if ((px & 7) <= 5) setRGB(i, 152, 173, 188);
            else setRGB(i, 128, 148, 162);
            continue;
          }
          if (py === 11) {
            if ((px & 7) === 0) setRGB(i, 42, 53, 63);
            else if ((px & 7) <= 2) setRGB(i, 110, 129, 143);
            else setRGB(i, 88, 105, 118);
            continue;
          }
          if (py === 12) {
            setRGB(i, 36, 46, 56); // deep under-cornice shadow groove
            continue;
          }
          if (py === 26) {
            setRGB(i, 28, 37, 45); // heavy plinth top shadow lip
            continue;
          }
          if (py === 27) {
            // Beveled dark-basalt plinth top catch-light with 16px block joints
            if ((px & 15) === 0) setRGB(i, 28, 37, 45);
            else setRGB(i, 90, 108, 122);
            continue;
          }
          if (py >= 28 && py <= 30) {
            // Staggered 16px reinforced dark basalt studio plinth blocks
            const bi = ((px + 8) >> 4) + v;
            const seam = ((px + 8) & 15) === 0;
            if (seam) {
              setRGB(i, 22, 30, 38);
            } else if (py === 30) {
              setRGB(i, 28, 37, 46);
            } else {
              const bh = mix(px >> 2, py, variant ^ 401);
              if ((bh & 7) === 0) setRGB(i, 58, 72, 84);
              else if (bi & 1) setRGB(i, 44, 56, 66);
              else setRGB(i, 38, 49, 58);
            }
            continue;
          }

          // Staggered Studio Acoustic-Concrete Cladding Courses: Course 1 (py=13..18), Course 2 (py=19..25)
          const isCourse1 = py <= 18;
          const cy = isCourse1 ? py - 13 : py - 19;
          const ch = isCourse1 ? 6 : 7;
          const off = isCourse1 ? 0 : 8;
          const sx = px + off;
          const bi = sx >> 4;
          const localX = sx & 15;
          const bv = (v + bi + (isCourse1 ? 0 : 2)) & 3;
          const base = isCourse1 ? panelTones[bv] : lowPanelTones[bv];
          const bh = mix(bi * 7 + variant, isCourse1 ? 1 : 2, 733);

          if (leftBevel) {
            setRGB(i, 124, 144, 158);
          } else if (rightBevel) {
            setRGB(i, 36, 46, 55);
          } else if (cy === ch - 1) {
            setRGB(i, 34, 44, 53); // crisp horizontal panel course joint
          } else if (localX === 0 && px > 0) {
            setRGB(i, 32, 42, 51); // crisp recessed vertical panel joint
          } else if (localX === 1 && px > 1 && cy < ch - 2) {
            setRGB(i, 104, 123, 138); // left vertical panel bevel catch-light
          } else if (cy === 0) {
            setRGB(i, isCourse1 ? 98 : 90, isCourse1 ? 117 : 108, isCourse1 ? 132 : 122); // top catch-light
          } else if (cy === ch - 2) {
            setRGB(i, 48, 60, 70); // lower weathering bevel
          } else if ((localX === 3 || localX === 12) && (cy === 2 || cy === 3)) {
            // Subtle recessed steel acoustic anchor rivets
            if (cy === 2) setRGB(i, 114, 134, 148);
            else setRGB(i, 34, 44, 53);
          } else {
            // Subtle deterministic 16-bit weathered studio concrete grain (zero messy static!)
            const spX = 4 + (bh % 8);
            const spY = 1 + ((bh >> 4) % (ch - 3));
            if (localX >= spX && localX <= spX + 1 && cy === spY) {
              setRGB(i, base[0] - 12, base[1] - 12, base[2] - 11);
            } else if (localX === (5 + ((bh >> 7) % 6)) && cy === 1 && (bh & 3) === 0) {
              setRGB(i, base[0] + 14, base[1] + 15, base[2] + 15);
            } else {
              setRGB(i, base[0], base[1], base[2]);
            }
          }
        }
      }
      ctx.putImageData(image, 0, 0);
    }));
    return walls.get(key);
  }

  function door(open) {
    const {frame, archTop, openingTop} = DoorFit159;
    const inset = (frame.canvasW - frame.w) / 2;
    const right = inset + frame.w;
    return sprite(frame.canvasW, frame.h, ctx => {
      const p = (color, x, y, width, height) => {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, width, height);
      };
      const jamb = 4;
      const panelLeft = inset + jamb;
      const panelRight = right - jamb;
      const seam = frame.canvasW / 2;

      for (let column = 0; column < frame.w; column++) {
        const x = inset + column;
        const top = archTop(column);
        const opening = openingTop(column);
        const isOuter = column === 0 || column === frame.w - 1;
        // Crisp 1px DCSS dark outline along arch silhouette
        p('#0d1218', x, top, 1, 1);
        if (isOuter) {
          p('#0d1218', x, top, 1, frame.h - top);
          continue;
        }
        // Multi-tone metallic acoustic arch surround (left-lit specular highlight)
        const archHi = column < frame.w / 2 ? '#a2b7c2' : '#768d99';
        const archMid = column < frame.w / 2 ? '#59717d' : '#40545e';
        p(archHi, x, top + 1, 1, 1);
        p(archMid, x, top + 2, 1, Math.max(0, opening - top - 2));
        p('#141c24', x, opening - 1, 1, 1);

        if (x < panelLeft || x >= panelRight) {
          const leftJamb = x < panelLeft;
          const col = leftJamb
            ? (x === inset + 1 ? '#8fa5b2' : x === inset + 2 ? '#566d78' : '#25323a')
            : (x === right - 2 ? '#6d828f' : x === right - 3 ? '#3b4d57' : '#1b262e');
          p(col, x, opening, 1, frame.h - opening);
        } else if (!open) {
          // Heavy insulated steel double soundproof leaves with central seam shadow
          const isSeam = x === seam - 1 || x === seam;
          const leftLeaf = x < seam;
          const col = isSeam
            ? '#121a21'
            : leftLeaf
              ? (x === panelLeft ? '#758c99' : x < panelLeft + 3 ? '#586f7c' : '#485d69')
              : (x === seam + 1 ? '#647b87' : x >= panelRight - 2 ? '#34454f' : '#415561');
          p(col, x, opening, 1, frame.h - opening);
        } else if (x < panelLeft + 2 || x >= panelRight - 2) {
          p(x < panelLeft + 2 ? '#455966' : '#2a3842', x, opening, 1, frame.h - opening);
        }
      }

      // Glowing crimson ON AIR transom indicator bar atop the arch
      p('#0d1218', 9, 1, 14, 6);
      p('#54242b', 10, 2, 12, 4);
      p('#c73a42', 11, 3, 10, 2);
      p('#ff9e8a', 12, 3, 8, 1);
      p('#fff0dc', 13, 3, 2, 1);

      if (!open) {
        // Recessed aqua-cyan soundproof studio windows with bright diagonal glass reflection
        for (const x of [7, 19]) {
          p('#111920', x, 9, 6, 12);
          p('#7d94a1', x + 1, 10, 4, 1);
          p('#1e3d4c', x + 1, 11, 4, 9);
          p('#3c788f', x + 1, 11, 3, 7);
          p('#6ec2d9', x + 1, 11, 2, 3);
          p('#cceef7', x + 1, 12, 1, 2);
          p('#8ad7eb', x + 2, 14, 1, 2);
        }
        // Brushed chrome panic push-bars & vertical pulls
        for (const x of [12, 18]) {
          p('#11181f', x, 21, 2, 5);
          p('#dce6ed', x, 22, 1, 3);
          p('#92a5b0', x + 1, 22, 1, 3);
        }
        // Heavy dark-steel lower acoustic kick-plates
        p('#162028', panelLeft, 27, 9, 4);
        p('#2d3e48', panelLeft + 1, 28, 7, 2);
        p('#526773', panelLeft + 1, 28, 7, 1);
        p('#162028', panelRight - 9, 27, 9, 4);
        p('#283842', panelRight - 8, 28, 7, 2);
        p('#465a66', panelRight - 8, 28, 7, 1);
      }

      // Metallic threshold sill & wall security badge reader on right jamb
      p('#11181f', panelLeft, frame.h - 2, panelRight - panelLeft, 2);
      p('#8ea3b0', panelLeft, frame.h - 1, panelRight - panelLeft, 1);
      p('#0d1218', 26, 16, 5, 8);
      p('#3b4a54', 27, 17, 3, 6);
      p('#d6e2e8', 27, 17, 2, 1);
      p('#54e0a8', 27, 19, 2, 1);
      p('#f2b65a', 27, 21, 2, 1);
    });
  }

  function wrapWallForge(img, glowRgba) {
    return sprite(size, size, ctx => {
      const dx = Math.floor((size - img.naturalWidth) / 2);
      const dy = Math.max(8, Math.min(30 - img.naturalHeight, Math.round(19 - img.naturalHeight / 2)));
      if (glowRgba) {
        if (typeof HoloPixelLight !== 'undefined') {
          HoloPixelLight.drawGlow(ctx, size / 2, dy + img.naturalHeight / 2, 16, 16, [glowRgba], { clipRect: [0, 4, size, 26] });
        } else {
          const g = ctx.createRadialGradient(size / 2, dy + img.naturalHeight / 2, 2, size / 2, dy + img.naturalHeight / 2, 16);
          g.addColorStop(0, glowRgba);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.fillRect(0, 4, size, 26);
        }
      }
      ctx.fillStyle = 'rgba(10, 14, 19, 0.34)';
      ctx.fillRect(dx + 1, dy + img.naturalHeight - 1, Math.max(2, img.naturalWidth - 2), 2);
      ctx.drawImage(img, dx, dy);
    });
  }

  function fixture(type) {
    if (forgeMap) {
      if (type === 'onAir' && forgeMap.wall_on_air_lit) return wrapWallForge(forgeMap.wall_on_air_lit, 'rgba(235, 65, 75, 0.32)');
      if (type === 'onAirOff' && forgeMap.wall_on_air_off) return wrapWallForge(forgeMap.wall_on_air_off, null);
      if (type === 'window' && forgeMap.wall_window_intact) return wrapWallForge(forgeMap.wall_window_intact, null);
      if (type === 'windowCracked' && forgeMap.wall_window_cracked) return wrapWallForge(forgeMap.wall_window_cracked, null);
      if (type === 'vent' && forgeMap.wall_vent) return wrapWallForge(forgeMap.wall_vent, null);
    }
    return sprite(size, size, ctx => {
      const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
      if (type === 'onAir') {
        // Soft red ambient spill on broadcast wall
        p('#e6424a24', 1, 10, 30, 16);
        // 1px DCSS dark outline & brushed metallic lightbox frame
        p('#0d1218', 2, 11, 28, 14);
        p('#6c7f8c', 3, 12, 26, 12);
        p('#a6bcc7', 4, 12, 24, 1);
        p('#28333b', 4, 23, 24, 1);
        // Glowing crimson backlit panel (exact region x:5..27, y:13..22 matches wear.js 14F dim)
        p('#5e1820', 5, 13, 22, 9);
        p('#b82832', 6, 14, 20, 7);
        p('#e34242', 7, 14, 18, 5);
        p('#ff7b6b', 8, 14, 16, 1);
        // Crisp ivory-warm ON AIR pixel lettering
        ctx.fillStyle = '#fff0d8';
        const lettering = [
          '111101101101111',
          '110111111111101',
          '010101111101101',
          '111010010010111',
          '110101110101101',
        ];
        lettering.forEach((glyph, index) => {
          const left = 6 + index * 4 + (index >= 2 ? 1 : 0);
          for (let i = 0; i < glyph.length; i++) {
            if (glyph[i] === '1') ctx.fillRect(left + i % 3, 15 + Math.floor(i / 3), 1, 1);
          }
        });
      } else if (type === 'window') {
        // Deep soundproof studio observation window (glass x:2..30, y:10..20 matches wear.js cracks)
        p('#0d1218', 0, 7, 32, 17);
        p('#607380', 0, 8, 32, 2);
        p('#9bb0bd', 0, 8, 32, 1);
        p('#162630', 1, 10, 30, 11);
        // Deep studio interior glass gradient + distant glowing studio console LEDs inside!
        p('#224254', 2, 10, 28, 10);
        p('#2d586e', 2, 10, 28, 5);
        p('#3e738c', 3, 10, 14, 3);
        // Faint studio booth glow silhouettes behind soundproof glass
        p('#182e3b', 4, 16, 24, 4);
        p('#4cc8e055', 7, 17, 5, 2);
        p('#f0689644', 18, 17, 4, 2);
        p('#f2c86644', 24, 18, 2, 1);
        // Crisp diagonal white-cyan studio glass reflections
        p('#92d8ed99', 5, 11, 4, 1);
        p('#92d8ed99', 4, 12, 4, 1);
        p('#cceef7aa', 4, 11, 2, 1);
        p('#7ac2d966', 20, 11, 3, 1);
        p('#7ac2d966', 19, 12, 3, 1);
        // Heavy sloped aluminum windowsill
        p('#465863', 0, 21, 32, 2);
        p('#8da3b0', 0, 21, 32, 1);
        p('#131a21', 0, 23, 32, 1);
      } else {
        // Riveted brushed-steel exhaust louver vent with crisp 1px DCSS outline
        p('#0d1218', 6, 9, 20, 16);
        p('#6c7f8c', 7, 10, 18, 14);
        p('#a4b8c4', 8, 10, 16, 1);
        p('#35444e', 8, 23, 16, 1);
        p('#1a232b', 9, 12, 14, 10);
        for (let y = 13; y <= 19; y += 2) {
          p('#5a6d7a', 10, y, 12, 1);
          p('#8da1ad', 10, y, 5, 1);
        }
        // Corner rivets
        for (const [rx, ry] of [[8, 11], [23, 11], [8, 22], [23, 22]]) p('#d0dde6', rx, ry, 1, 1);
      }
    });
  }

  function getStudioDoorSilhouette(img) {
    if (doorSilCache.has(img)) return doorSilCache.get(img);
    const w = img.naturalWidth, h = img.naturalHeight;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, w, h).data;
    const topY = new Int16Array(w);
    for (let x = 0; x < w; x++) {
      let ty = h;
      for (let y = 0; y < h; y++) {
        if (d[(y * w + x) * 4 + 3] > 128) { ty = y; break; }
      }
      topY[x] = ty;
    }
    const res = { w, h, topY };
    doorSilCache.set(img, res);
    return res;
  }

  function getForgeDoorSprite(open, age = 0) {
    const key = `${open ? 'o' : 'c'}:${age}`;
    if (forgeDoorCache.has(key)) return forgeDoorCache.get(key);
    const img = open ? forgeMap.door_studio_open : forgeMap.door_studio_closed;
    const out = sprite(img.naturalWidth, img.naturalHeight, ctx => {
      ctx.drawImage(img, 0, 0);
      if (age > 0) {
        ctx.globalCompositeOperation = 'source-atop';
        ctx.fillStyle = `rgba(18, 22, 26, ${age * 0.045})`;
        ctx.fillRect(0, 0, img.naturalWidth, img.naturalHeight);
      }
    });
    forgeDoorCache.set(key, out);
    return out;
  }

  function wrapDoorForgeSample(img) {
    return sprite(size, size, ctx => {
      const dx = Math.floor((size - img.naturalWidth) / 2);
      const dy = size - img.naturalHeight;
      ctx.drawImage(img, dx, dy);
    });
  }

  function drawFittedDoor(ctx, baseCanvas, door, open, age = 0) {
    if (!hasForgeDoors) return false;
    const x = door.x * size;
    const y = door.y * size;
    const img = open ? forgeMap.door_studio_open : forgeMap.door_studio_closed;
    const sil = getStudioDoorSilhouette(img);
    const dx = Math.floor((size - sil.w) / 2);
    const dy = size - sil.h;
    const rightStart = dx + sil.w;

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (door.horizontal) {
      const srcLeftX = Math.max(0, x - 4);
      const srcRightX = Math.min(baseCanvas.width - 1, x + size + 3);
      for (let cx = 0; cx < dx; cx++) ctx.drawImage(baseCanvas, srcLeftX, y, 1, size, x + cx, y, 1, size);
      for (let cx = rightStart; cx < size; cx++) ctx.drawImage(baseCanvas, srcRightX, y, 1, size, x + cx, y, 1, size);
      const mid = sil.w >> 1;
      for (let col = 0; col < sil.w; col++) {
        const sh = Math.min(size, dy + sil.topY[col] + 1);
        if (sh > 0) ctx.drawImage(baseCanvas, col < mid ? srcLeftX : srcRightX, y, 1, sh, x + dx + col, y, 1, sh);
      }
      if (dx >= 1) {
        ctx.fillStyle = 'rgba(13, 18, 24, 0.35)';
        ctx.fillRect(x + dx - 1, y + 10, 1, 22);
      }
      if (rightStart < size) {
        ctx.fillStyle = 'rgba(13, 18, 24, 0.35)';
        ctx.fillRect(x + rightStart, y + 10, 1, 22);
      }
    } else {
      ctx.fillStyle = 'rgba(13, 18, 24, 0.28)';
      ctx.fillRect(x - 2, y, 2, size);
      ctx.fillStyle = 'rgba(13, 18, 24, 0.38)';
      ctx.fillRect(x + size, y, 3, size);
      const vKey = `wall_vert_${((door.y % 3) + 3) % 3}`;
      const vimg = forgeMap && forgeMap[vKey];
      if (vimg) {
        if (dx > 0) ctx.drawImage(vimg, 0, 0, dx + 1, size, x, y, dx + 1, size);
        if (rightStart < size) ctx.drawImage(vimg, rightStart - 1, 0, size - rightStart + 1, size, x + rightStart - 1, y, size - rightStart + 1, size);
        for (let col = 0; col < sil.w; col++) {
          const sh = Math.min(size, dy + sil.topY[col] + 1);
          if (sh > 0) ctx.drawImage(vimg, dx + col, 0, 1, sh, x + dx + col, y, 1, sh);
        }
      } else {
        ctx.fillStyle = '#3b4a56';
        if (dx > 0) ctx.fillRect(x, y, dx, size);
        if (rightStart < size) ctx.fillRect(x + rightStart, y, size - rightStart, size);
        for (let col = 0; col < sil.w; col++) {
          const sh = Math.min(size, dy + sil.topY[col] + 1);
          if (sh > 0) ctx.fillRect(x + dx + col, y, 1, sh);
        }
      }
    }

    if (open) {
      for (let col = 4; col < sil.w - 4; col++) {
        const op = dy + sil.topY[col] + 3;
        if (op < 30) {
          ctx.fillStyle = 'rgba(10, 14, 19, 0.46)';
          ctx.fillRect(x + dx + col, y + op, 1, 2);
          ctx.fillStyle = 'rgba(10, 14, 19, 0.22)';
          ctx.fillRect(x + dx + col, y + op + 2, 1, 2);
        }
      }
    }

    const sp = getForgeDoorSprite(open, age);
    ctx.drawImage(sp, x + dx, y + dy);
    ctx.restore();
    return true;
  }

  return {
    floorTile, wallTile, sprite, drawFittedDoor, hasForgeWalls, hasForgeDoors,
    doors: hasForgeDoors
      ? [wrapDoorForgeSample(forgeMap.door_studio_closed), wrapDoorForgeSample(forgeMap.door_studio_open)]
      : [door(false), door(true)],
    fixtures: {onAir: fixture('onAir'), window: fixture('window'), vent: fixture('vent')},
    fixturesAlt: forgeMap ? {
      onAirOff: forgeMap.wall_on_air_off ? fixture('onAirOff') : null,
      windowCracked: forgeMap.wall_window_cracked ? fixture('windowCracked') : null,
    } : null,
  };
}
