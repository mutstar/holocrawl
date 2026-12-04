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
];

async function loadBroadcastForgeSprites() {
  if (!BS_FORGE_ENABLED) return {};
  const entries = await Promise.all(BS_FORGE_NAMES.map(name => new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve([name, img.naturalWidth > 0 ? img : null]);
    img.onerror = () => resolve([name, null]);
    img.src = `${BS_ASSET_BASE}${name}.png?v=1`;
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
  let slabBases = null;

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

  function wallTile(mask, x, y) {
    const variant = (x * 7 + y * 11) % 8;
    const key = mask * 8 + variant;
    if (!walls.has(key)) walls.set(key, sprite(size, size, ctx => {
      ctx.drawImage(atlas, ...rects[`${mask}:0`], 0, 0, size, size);
      const image = ctx.getImageData(0, 0, size, size);
      const front = planes[String(mask)];
      const noise = StreetGen.random(`broadcast-facade-${variant}`);
      for (let py = 0; py < size; py++) for (let px = 0; px < size; px++) {
        const i = (py * size + px) * 4;
        const grain = Math.floor(noise() * 7) - 3;
        if (!image.data[i + 3]) continue;
        const original = image.data[i] * .21 + image.data[i + 1] * .72 + image.data[i + 2] * .07;
        let tone = original * .47 + 9;
        if (front[py * size + px] === '1') {
          const seam = px === 1 || px === 30;
          const topLip = py === 10 || py === 11;
          const skirt = py >= 26 ? -16 : py === 25 ? 10 : topLip ? 9 : 0;
          tone = 78 + original * .17 + skirt + (seam ? -11 : 0) + variant % 4 + grain;
          image.data.set([
            Math.max(0, Math.min(255, tone - 12)),
            Math.max(0, Math.min(255, tone + 1)),
            Math.max(0, Math.min(255, tone + 11)),
          ], i);
        } else {
          image.data.set([
            Math.max(0, Math.min(255, tone - 4)),
            Math.max(0, Math.min(255, tone + 1)),
            Math.max(0, Math.min(255, tone + 6)),
          ], i);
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
        const g = ctx.createRadialGradient(size / 2, dy + img.naturalHeight / 2, 2, size / 2, dy + img.naturalHeight / 2, 16);
        g.addColorStop(0, glowRgba);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 4, size, 26);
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

  return {
    floorTile, wallTile, sprite,
    doors: [door(false), door(true)],
    fixtures: {onAir: fixture('onAir'), window: fixture('window'), vent: fixture('vent')},
    fixturesAlt: forgeMap ? {
      onAirOff: forgeMap.wall_on_air_off ? fixture('onAirOff') : null,
      windowCracked: forgeMap.wall_window_cracked ? fixture('windowCracked') : null,
    } : null,
  };
}
