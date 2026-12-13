function createBroadcastPropArt(sprite, forgeMap) {
  // FULL SPRITE-FORGE MODE: wrap 1x Astra+sprite-forge PNGs cleanly into tile-aligned canvases with vertical scale overhang!
  if (forgeMap && Object.keys(forgeMap).length > 0) {
    function wallWrap(img, tilesW, glowRgba) {
      const w = tilesW * 32;
      const h = 32;
      return sprite(w, h, ctx => {
        const dx = Math.floor((w - img.naturalWidth) / 2);
        const dy = Math.max(7, Math.min(30 - img.naturalHeight, Math.round(19 - img.naturalHeight / 2)));
        if (glowRgba) {
          const cx = w / 2;
          const cy = dy + img.naturalHeight / 2;
          const rad = Math.max(14, Math.round(img.naturalWidth * 0.55));
          if (typeof HoloPixelLight !== 'undefined') {
            HoloPixelLight.drawGlow(ctx, cx, cy, rad, rad, [glowRgba], { clipRect: [0, 4, w, 26] });
          } else {
            const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, rad);
            g.addColorStop(0, glowRgba);
            g.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = g;
            ctx.fillRect(0, 4, w, 26);
          }
        }
        ctx.fillStyle = 'rgba(10, 14, 19, 0.34)';
        ctx.fillRect(dx + 1, dy + img.naturalHeight - 1, Math.max(2, img.naturalWidth - 2), 2);
        ctx.drawImage(img, dx, dy);
      });
    }

    function groundWrap(img, footW, footH, glowSpec) {
      const baseW = footW * 32;
      const baseH = footH * 32;
      const w = Math.max(baseW, img.naturalWidth + 2);
      const h = Math.max(baseH, img.naturalHeight + 4);
      const out = sprite(w, h, ctx => {
        const dx = Math.round((w - img.naturalWidth) / 2);
        const dy = h - 3 - img.naturalHeight;
        // Grounded cast shadow under base footprint
        const shH = footH >= 2 ? 9 : 4;
        const shW = Math.min(w - 4, Math.max(14, img.naturalWidth - 2));
        ctx.fillStyle = 'rgba(9, 13, 18, 0.52)';
        ctx.fillRect(Math.round((w - shW) / 2), h - shH - 1, shW, shH);
        if (glowSpec) {
          const cx = dx + Math.round(img.naturalWidth * glowSpec.rx);
          const cy = dy + Math.round(img.naturalHeight * glowSpec.ry);
          if (typeof HoloPixelLight !== 'undefined') {
            HoloPixelLight.drawGlow(ctx, cx, cy, glowSpec.r, glowSpec.r, [glowSpec.rgba]);
          } else {
            const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, glowSpec.r);
            g.addColorStop(0, glowSpec.rgba);
            g.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = g;
            ctx.fillRect(Math.max(0, cx - glowSpec.r), Math.max(0, cy - glowSpec.r), glowSpec.r * 2, glowSpec.r * 2);
          }
        }
        ctx.drawImage(img, dx, dy);
      });
      out.overhangX = Math.floor((w - baseW) / 2);
      out.overhangY = h - baseH;
      return out;
    }

    const haveAll = [
      'ob_van', 'tripod_camera', 'monitor_rack_live', 'monitor_rack_dead',
      'equipment_cases', 'coiled_cable', 'studio_light_lit', 'studio_light_off',
      'equipment_cart', 'satellite_dish', 'clapperboard', 'queue_barrier',
      'wall_speaker', 'wall_signal_box', 'wall_cctv', 'wall_station_emblem',
      'wall_schedule_lit', 'wall_schedule_glitch', 'wall_program_poster',
      'wall_conduit', 'wall_noise_screen_13f', 'wall_noise_screen_14f',
    ].every(k => Boolean(forgeMap[k]));

    if (haveAll) {
      return {
        noiseScreen: floor => wallWrap(
          floor === 14 ? forgeMap.wall_noise_screen_14f : forgeMap.wall_noise_screen_13f,
          2,
          floor === 14 ? 'rgba(180, 90, 150, 0.16)' : 'rgba(95, 220, 240, 0.22)'
        ),
        wall: {
          speaker: wallWrap(forgeMap.wall_speaker, 1, null),
          signalBox: wallWrap(forgeMap.wall_signal_box, 1, null),
          securityCamera: wallWrap(forgeMap.wall_cctv, 1, null),
          stationEmblem: wallWrap(forgeMap.wall_station_emblem, 1, 'rgba(90, 225, 245, 0.24)'),
          scheduleBoard: wallWrap(forgeMap.wall_schedule_lit, 1, 'rgba(110, 210, 240, 0.16)'),
          programPoster: wallWrap(forgeMap.wall_program_poster, 1, null),
          conduit: wallWrap(forgeMap.wall_conduit, 1, null),
        },
        wallAlt: {
          scheduleBoardGlitch: wallWrap(forgeMap.wall_schedule_glitch, 1, null),
        },
        ground: {
          van: groundWrap(forgeMap.ob_van, 3, 2, null),
          camera: groundWrap(forgeMap.tripod_camera, 1, 1, null),
          monitorRack: groundWrap(forgeMap.monitor_rack_live, 1, 1, null),
          equipmentCases: groundWrap(forgeMap.equipment_cases, 1, 1, null),
          cable: groundWrap(forgeMap.coiled_cable, 1, 1, null),
          studioLight: groundWrap(forgeMap.studio_light_lit, 1, 1, {rx: 0.5, ry: 0.34, r: 15, rgba: 'rgba(255, 224, 140, 0.30)'}),
          equipmentCart: groundWrap(forgeMap.equipment_cart, 1, 1, null),
          satelliteDish: groundWrap(forgeMap.satellite_dish, 1, 1, null),
          clapperboard: groundWrap(forgeMap.clapperboard, 1, 1, null),
          queueBarrier: groundWrap(forgeMap.queue_barrier, 2, 1, null),
        },
        groundAlt: {
          monitorRackDead: groundWrap(forgeMap.monitor_rack_dead, 1, 1, null),
          studioLightOff: groundWrap(forgeMap.studio_light_off, 1, 1, null),
        },
      };
    }
  }
  // Authentic DCSS 32x32 pixel-art palette: crisp #0d1218 1px outlines,
  // brushed studio steel highlights, vivid holo-cyan / crimson ON AIR / amber lighting accents.
  const ink = '#0d1218';
  const dark = '#242e38';
  const mid = '#475966';
  const steel = '#6b808f';
  const hi = '#a8bcc9';
  const spec = '#dce8f0';
  const glass = '#36788f';
  const glassHi = '#7ed9f0';
  const red = '#d93d48';
  const redHi = '#ff988a';
  const amber = '#e0a943';
  const amberHi = '#ffe794';
  const pink = '#e66c9e';

  const r = (ctx, color, x, y, w, h) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  const disc = (ctx, color, cx, cy, rad) => {
    ctx.fillStyle = color;
    for (let dy = -rad; dy <= rad; dy++) {
      const dx = Math.floor(Math.sqrt(rad * rad - dy * dy));
      ctx.fillRect(cx - dx, cy + dy, dx * 2 + 1, 1);
    }
  };
  const line = (ctx, color, x, y, ex, ey, sz = 1) => {
    ctx.fillStyle = color;
    const steps = Math.max(Math.abs(ex - x), Math.abs(ey - y), 1);
    for (let i = 0; i <= steps; i++) {
      ctx.fillRect(Math.round(x + (ex - x) * i / steps), Math.round(y + (ey - y) * i / steps), sz, sz);
    }
  };

  function wallSpeaker(ctx) {
    // 3/4 wall-mounted PA broadcast speaker with metallic grille & active red LED
    r(ctx, '#080c1066', 10, 24, 14, 3);
    r(ctx, ink, 9, 6, 15, 19);
    r(ctx, steel, 10, 7, 13, 17);
    r(ctx, hi, 10, 7, 12, 2);
    r(ctx, spec, 11, 7, 6, 1);
    r(ctx, dark, 21, 8, 2, 16);
    // Recessed acoustic mesh grille & dark cone silhouette
    r(ctx, '#161f26', 11, 10, 10, 12);
    disc(ctx, '#2b3945', 16, 16, 4);
    disc(ctx, '#131b22', 16, 16, 2);
    for (let y = 11; y < 22; y += 2) r(ctx, '#586d7a99', 12, y, 8, 1);
    // Status LEDs on top bezel
    r(ctx, red, 18, 8, 2, 1);
    r(ctx, redHi, 18, 8, 1, 1);
    r(ctx, glassHi, 12, 8, 2, 1);
  }

  function signalBox(ctx) {
    // Heavy steel broadcast signal junction cabinet with backlit waveform meter & dual conduits
    r(ctx, ink, 10, 23, 4, 6);
    r(ctx, ink, 19, 23, 4, 6);
    r(ctx, mid, 11, 24, 2, 5);
    r(ctx, hi, 11, 24, 1, 4);
    r(ctx, mid, 20, 24, 2, 5);
    r(ctx, hi, 20, 24, 1, 4);
    r(ctx, ink, 7, 8, 19, 17);
    r(ctx, steel, 8, 9, 17, 15);
    r(ctx, hi, 8, 9, 16, 2);
    r(ctx, spec, 9, 9, 8, 1);
    r(ctx, dark, 23, 10, 2, 14);
    r(ctx, dark, 8, 22, 17, 2);
    // Backlit oscilloscope window + red/amber status lights
    r(ctx, ink, 10, 12, 12, 6);
    r(ctx, '#152b36', 11, 13, 10, 4);
    r(ctx, '#54e0b8', 12, 15, 2, 1);
    r(ctx, '#8ef5d8', 14, 14, 2, 1);
    r(ctx, '#54e0b8', 16, 15, 2, 1);
    r(ctx, red, 19, 14, 2, 2);
    r(ctx, redHi, 19, 14, 1, 1);
    // Chrome toggle handle & caution label
    r(ctx, amber, 10, 20, 5, 2);
    r(ctx, spec, 18, 20, 4, 1);
  }

  function securityCamera(ctx) {
    // Crisp wall-mounted broadcast CCTV camera with glowing aqua lens & red tally dot
    r(ctx, ink, 4, 8, 6, 14);
    r(ctx, steel, 5, 9, 4, 12);
    r(ctx, hi, 5, 9, 2, 11);
    r(ctx, ink, 9, 13, 7, 5);
    r(ctx, mid, 9, 14, 6, 3);
    r(ctx, hi, 9, 14, 6, 1);
    // Sleek camera body & upper sun-visor hood
    r(ctx, ink, 12, 7, 15, 11);
    r(ctx, spec, 13, 8, 13, 2);
    r(ctx, hi, 13, 10, 12, 3);
    r(ctx, mid, 13, 13, 12, 4);
    r(ctx, dark, 13, 16, 12, 1);
    // Protruding optical lens barrel & aqua glass glint
    r(ctx, ink, 24, 10, 5, 8);
    r(ctx, dark, 25, 11, 3, 6);
    r(ctx, glass, 26, 11, 2, 6);
    r(ctx, glassHi, 27, 12, 1, 3);
    r(ctx, '#ffffff', 27, 12, 1, 1);
    // Bright crimson recording tally dot
    r(ctx, red, 15, 12, 2, 2);
    r(ctx, redHi, 15, 12, 1, 1);
  }

  function stationEmblem(ctx) {
    // Backlit Holo-Broadcast cyan prism / signal tower plaque on wall
    r(ctx, '#56d8f220', 6, 5, 20, 22);
    r(ctx, ink, 7, 6, 18, 20);
    r(ctx, steel, 8, 7, 16, 18);
    r(ctx, hi, 8, 7, 16, 1);
    r(ctx, '#162d3d', 9, 8, 14, 16);
    r(ctx, '#214961', 10, 9, 12, 14);
    // Crisp glowing cyan holo-prism & broadcast wave rings
    r(ctx, '#5ce6f5', 15, 11, 2, 9);
    r(ctx, '#c8f8ff', 15, 11, 1, 6);
    r(ctx, '#5ce6f5', 13, 20, 6, 2);
    r(ctx, '#8ef2ff', 13, 10, 6, 1);
    r(ctx, '#8ef2ff', 11, 12, 2, 3);
    r(ctx, '#8ef2ff', 19, 12, 2, 3);
    r(ctx, amberHi, 15, 10, 2, 2);
    // Gold bottom accent trim
    r(ctx, amber, 9, 23, 14, 1);
  }

  function scheduleBoard(ctx) {
    // Backlit broadcast schedule LED panel (content area 12..23, 14..20 matches wear.js)
    r(ctx, ink, 4, 7, 24, 18);
    r(ctx, steel, 5, 8, 22, 16);
    r(ctx, hi, 5, 8, 22, 1);
    r(ctx, dark, 5, 23, 22, 1);
    r(ctx, '#132029', 6, 9, 20, 13);
    // Header bar with crimson LIVE pill
    r(ctx, '#1f3340', 7, 10, 18, 3);
    r(ctx, red, 8, 11, 4, 1);
    r(ctx, glassHi, 14, 11, 9, 1);
    // Three colorful broadcast time-slot rows
    const rows = [
      [14, pink, 10],
      [17, '#5ce6f5', 12],
      [20, amberHi, 8],
    ];
    for (const [y, col, w] of rows) {
      r(ctx, col, 8, y, 2, 1);
      r(ctx, col, 12, y, w, 1);
    }
  }

  function noiseScreen(floor) {
    // 2-tile (64x32) outdoor jumbotron broadcast LED screen with glitching SMPTE color bars + static snow!
    const heavy = floor === 14;
    return sprite(64, 32, ctx => {
      r(ctx, ink, 3, 5, 58, 23);
      r(ctx, steel, 4, 6, 56, 20);
      r(ctx, hi, 5, 6, 54, 1);
      r(ctx, dark, 4, 24, 56, 3);
      // Corner mounting bolts
      for (const [bx, by] of [[5, 7], [58, 7], [5, 24], [58, 24]]) r(ctx, spec, bx, by, 1, 1);
      // Recessed deep screen bezel
      r(ctx, '#0f161c', 7, 8, 50, 15);
      // Faint corrupted SMPTE color-bar broadcast signal behind static
      const smpte = ['#52c4d6', '#d65c96', '#d6b654', '#4ec48a', '#6c5ce0', '#c9444c'];
      for (let b = 0; b < 6; b++) {
        r(ctx, smpte[b] + (heavy ? '28' : '48'), 8 + b * 8, 9, 8, 13);
      }
      const random = StreetGen.random('broadcast-noise-screen:' + floor);
      const snow = ['#243440', '#48606e', '#7b93a0', '#d2e2e8'];
      for (let y = 9; y < 22; y++) {
        for (let x = 8; x < 56; x++) {
          if (random() < (heavy ? .74 : .38)) {
            r(ctx, snow[Math.floor(random() * snow.length)], x, y, 1, 1);
          }
        }
      }
      // Horizontal VHS/signal-tear glitch bars
      const bands = heavy
        ? [[9, 11, 36, '#3c4a5e'], [20, 14, 35, '#8ea4b5'], [8, 17, 46, '#141c24'], [26, 19, 28, '#a64d7a']]
        : [[10, 11, 40, '#5ce6f599'], [20, 15, 34, '#f278a8aa'], [9, 19, 24, '#ffe08a88']];
      for (const [x, y, w, c] of bands) r(ctx, c, x, y, w, 1);
      // Glass diagonal glare + tally LED on lower frame
      r(ctx, '#ffffff22', 10, 9, 6, 2);
      r(ctx, '#ffffff22', 9, 11, 4, 2);
      r(ctx, heavy ? red : '#54e0a8', 52, 25, 4, 1);
      r(ctx, heavy ? redHi : '#b8ffe0', 52, 25, 2, 1);
    });
  }

  function programPoster(ctx) {
    // Glass-framed live broadcast concert poster with vivid magenta-cyan idol stage motif
    r(ctx, '#080c1066', 9, 27, 16, 2);
    r(ctx, ink, 8, 5, 17, 23);
    r(ctx, hi, 9, 6, 15, 21);
    r(ctx, mid, 23, 7, 1, 20);
    r(ctx, mid, 9, 26, 15, 1);
    // Poster interior: night-indigo live stage + neon spotlights + pink/cyan performer silhouette
    r(ctx, '#242342', 10, 7, 13, 18);
    r(ctx, '#3b2e5e', 10, 7, 13, 7);
    r(ctx, '#e66298', 10, 7, 13, 3);
    r(ctx, '#ffb8d6', 11, 8, 9, 1);
    // Spotlights & performer silhouette
    r(ctx, '#5ce6f588', 11, 11, 3, 8);
    r(ctx, '#ffe08a88', 19, 11, 3, 8);
    r(ctx, '#18142b', 15, 13, 3, 6);
    r(ctx, '#ffe4c4', 15, 12, 3, 2);
    r(ctx, '#f278a8', 14, 15, 5, 3);
    // Bottom white show title bar + glass corner shine
    r(ctx, '#eef4f8', 11, 21, 11, 2);
    r(ctx, '#389cc2', 12, 21, 5, 1);
    r(ctx, '#ffffff55', 11, 8, 2, 4);
  }

  function conduit(ctx) {
    // Armored 3/4 wall cable tray carrying vivid broadcast coax/power lines
    r(ctx, ink, 1, 11, 30, 11);
    r(ctx, dark, 2, 12, 28, 9);
    // Twin color-coded broadcast conduit pipes (amber + steel-cyan)
    r(ctx, amber, 3, 13, 26, 3);
    r(ctx, amberHi, 3, 13, 26, 1);
    r(ctx, '#7d561c', 3, 15, 26, 1);
    r(ctx, steel, 3, 17, 26, 3);
    r(ctx, spec, 3, 17, 26, 1);
    r(ctx, mid, 3, 19, 26, 1);
    // Riveted steel wall clamp collars
    for (const x of [4, 24]) {
      r(ctx, ink, x - 1, 10, 6, 13);
      r(ctx, steel, x, 11, 4, 11);
      r(ctx, spec, x + 1, 11, 2, 9);
      r(ctx, dark, x + 3, 11, 1, 11);
    }
  }

  function van(ctx) {
    // 96x64 (3x2 tiles) SHOWSTOPPER DCSS Outside Broadcast (OB) TV Van!
    // Soft multi-layer ground shadow
    r(ctx, '#0b101488', 4, 48, 88, 12);
    r(ctx, '#0b1014cc', 8, 51, 80, 7);

    // 1. Roof-mounted rotating parabolic satellite uplink dish & red aviation beacon
    r(ctx, ink, 31, 15, 19, 5);
    r(ctx, steel, 32, 16, 17, 3);
    r(ctx, hi, 33, 16, 15, 1);
    // Support mast
    r(ctx, ink, 38, 8, 5, 9);
    r(ctx, hi, 39, 9, 2, 7);
    r(ctx, dark, 41, 9, 1, 7);
    // Parabolic dish tilted upper-left with crisp specular rim
    r(ctx, ink, 27, 4, 18, 8);
    r(ctx, ink, 29, 2, 14, 3);
    r(ctx, spec, 29, 3, 12, 2);
    r(ctx, hi, 28, 5, 14, 3);
    r(ctx, steel, 30, 8, 12, 2);
    r(ctx, amberHi, 43, 3, 3, 2); // LNB feedhorn
    // Red rooftop broadcast beacon on rear roof
    r(ctx, ink, 15, 15, 5, 5);
    r(ctx, red, 16, 16, 3, 3);
    r(ctx, redHi, 16, 16, 2, 1);
    // Chrome roof equipment rail
    r(ctx, ink, 11, 17, 56, 3);
    r(ctx, hi, 12, 18, 54, 1);

    // 2. Bold 1px DCSS dark silhouette outline for full 3/4 OB van body
    r(ctx, ink, 6, 19, 68, 33);
    r(ctx, ink, 70, 22, 17, 30);
    r(ctx, ink, 84, 30, 8, 22);
    r(ctx, ink, 3, 30, 5, 22);

    // 3. Main studio box body (bright clean silver-white top, cool shaded lower panels)
    r(ctx, '#c6d2d9', 7, 20, 65, 6);
    r(ctx, '#ebf2f5', 9, 20, 61, 2);
    r(ctx, '#93a5b0', 7, 26, 65, 13);
    r(ctx, '#687b87', 7, 39, 65, 11);
    r(ctx, '#394852', 7, 48, 65, 3);

    // 4. Forward cab & sloped windshield hood
    r(ctx, '#b4c4cc', 72, 23, 13, 8);
    r(ctx, '#e2edf2', 73, 23, 10, 2);
    r(ctx, '#8b9ea8', 72, 31, 18, 19);
    r(ctx, '#5c707d', 72, 41, 18, 9);
    // Cab side window & front windshield (deep aqua glass + crisp diagonal shine)
    r(ctx, ink, 74, 25, 11, 11);
    r(ctx, '#1e3e4f', 75, 26, 9, 9);
    r(ctx, '#3a7a94', 75, 26, 8, 6);
    r(ctx, '#8ce4f8', 76, 27, 4, 2);
    r(ctx, '#dcf8ff', 76, 27, 2, 1);
    r(ctx, ink, 85, 31, 6, 7);
    r(ctx, '#3a7a94', 86, 32, 4, 5);
    r(ctx, '#9aeaff', 86, 32, 2, 2);

    // 5. Iconic vibrant Holo-Broadcast cyan/cobalt & pink livery stripe wrapping van!
    r(ctx, '#1c4d66', 5, 37, 85, 5);
    r(ctx, '#3caad1', 6, 38, 83, 3);
    r(ctx, '#80e6fa', 7, 38, 72, 1);
    r(ctx, pink, 9, 36, 20, 1);

    // 6. Recessed side equipment hatch & generator cooling louvers + glowing monitor rack peep!
    r(ctx, ink, 11, 27, 19, 9);
    r(ctx, '#18242e', 12, 28, 17, 7);
    r(ctx, '#5ce6f5', 14, 29, 4, 3);
    r(ctx, '#f26b9e', 20, 29, 4, 3);
    r(ctx, '#ffe08a', 25, 29, 2, 3);
    r(ctx, '#54e0a8', 14, 33, 12, 1);

    r(ctx, ink, 44, 26, 24, 11);
    r(ctx, '#354550', 45, 27, 22, 9);
    r(ctx, hi, 45, 27, 22, 1);
    for (let y = 29; y <= 34; y += 2) {
      r(ctx, '#1a232b', 47, y, 18, 1);
      r(ctx, '#7e93a0', 47, y + 1, 18, 1);
    }

    // 7. Heavy bumpers, glowing crimson taillight & warm ivory headlight
    r(ctx, ink, 3, 44, 7, 7);
    r(ctx, '#465661', 4, 45, 5, 5);
    r(ctx, red, 4, 40, 4, 4);
    r(ctx, redHi, 4, 40, 2, 2);
    r(ctx, ink, 85, 45, 7, 6);
    r(ctx, '#52636e', 86, 46, 5, 4);
    r(ctx, amber, 87, 41, 4, 4);
    r(ctx, '#fff8d4', 88, 41, 3, 2);

    // 8. Heavy treaded tires with gleaming circular alloy rims & wheel arches
    for (const wx of [15, 72]) {
      r(ctx, ink, wx - 1, 45, 14, 11);
      r(ctx, '#263038', wx, 46, 12, 5);
      disc(ctx, '#0c1014', wx + 6, 52, 6);
      disc(ctx, '#2a333b', wx + 6, 52, 5);
      disc(ctx, '#8aa0ad', wx + 6, 52, 3);
      disc(ctx, '#dce8f0', wx + 5, 51, 1);
      r(ctx, '#1c242b', wx + 6, 52, 1, 1);
    }
  }

  function camera(ctx) {
    // Professional broadcast tripod camera with matte-box hood, glowing LCD & red ON AIR tally!
    r(ctx, '#0b101488', 5, 26, 22, 4);
    // Tripod legs with crisp 1px dark outline & metallic sheen
    line(ctx, ink, 16, 16, 7, 27, 3);
    line(ctx, ink, 16, 16, 24, 27, 3);
    r(ctx, ink, 14, 16, 4, 12);
    line(ctx, steel, 16, 17, 8, 27, 1);
    line(ctx, steel, 16, 17, 24, 27, 1);
    r(ctx, hi, 15, 17, 2, 10);
    // Tripod head pan-bar
    r(ctx, ink, 11, 14, 9, 4);
    r(ctx, steel, 12, 15, 7, 2);
    // Broadcast camera main body
    r(ctx, ink, 7, 6, 16, 10);
    r(ctx, mid, 8, 7, 14, 8);
    r(ctx, hi, 9, 7, 12, 2);
    r(ctx, dark, 8, 13, 14, 2);
    // Top carry handle & glowing red ON AIR tally light!
    r(ctx, ink, 11, 3, 9, 4);
    r(ctx, steel, 12, 4, 7, 2);
    r(ctx, hi, 13, 4, 5, 1);
    r(ctx, red, 18, 4, 2, 2);
    r(ctx, redHi, 18, 4, 1, 1);
    // Side flip-out glowing cyan LCD monitor
    r(ctx, ink, 11, 9, 6, 5);
    r(ctx, glass, 12, 10, 4, 3);
    r(ctx, glassHi, 12, 10, 2, 2);
    // Pro matte-box lens hood + gleaming optical glass
    r(ctx, ink, 21, 7, 8, 8);
    r(ctx, dark, 22, 8, 6, 6);
    r(ctx, glass, 25, 9, 3, 4);
    r(ctx, glassHi, 26, 9, 2, 2);
    r(ctx, '#ffffff', 26, 9, 1, 1);
  }

  function monitor(ctx, x, y, broken) {
    r(ctx, ink, x, y, 18, 13);
    r(ctx, steel, x + 1, y + 1, 16, 11);
    r(ctx, hi, x + 1, y + 1, 16, 1);
    r(ctx, dark, x + 1, y + 11, 16, 1);
    r(ctx, '#121d26', x + 2, y + 2, 12, 9);
    if (broken) {
      r(ctx, '#47304f', x + 3, y + 3, 10, 7);
      r(ctx, '#945b8f', x + 4, y + 4, 8, 4);
      // Sharp diagonal glass crack + magenta glitch band
      r(ctx, '#f28cb6', x + 4, y + 5, 7, 1);
      r(ctx, '#12141c', x + 9, y + 3, 1, 2);
      r(ctx, '#12141c', x + 8, y + 5, 1, 2);
      r(ctx, '#12141c', x + 7, y + 7, 1, 3);
      r(ctx, '#e8d4f0', x + 10, y + 3, 1, 2);
    } else {
      r(ctx, '#1c4d61', x + 3, y + 3, 10, 7);
      r(ctx, '#3cb5cf', x + 4, y + 4, 8, 5);
      // Glowing live broadcast waveform bars
      r(ctx, '#aef7ff', x + 5, y + 6, 2, 2);
      r(ctx, '#54e0a8', x + 8, y + 5, 2, 3);
      r(ctx, '#ffe08a', x + 10, y + 6, 1, 2);
    }
    // Side rotary knobs + tally LED
    r(ctx, dark, x + 15, y + 3, 1, 2);
    r(ctx, dark, x + 15, y + 6, 1, 2);
    r(ctx, broken ? amber : red, x + 15, y + 9, 1, 1);
  }

  function monitorRack(ctx) {
    // Stacked rolling studio monitor rack (keeps screen alignment with wear.js)
    r(ctx, '#0b101499', 5, 27, 23, 4);
    r(ctx, ink, 5, 5, 23, 24);
    r(ctx, dark, 6, 6, 21, 21);
    r(ctx, steel, 6, 6, 2, 21);
    r(ctx, steel, 25, 6, 2, 21);
    r(ctx, hi, 6, 6, 1, 20);
    monitor(ctx, 8, 15, false);
    monitor(ctx, 7, 3, true);
    // Caster wheels
    for (const wx of [7, 23]) {
      r(ctx, ink, wx, 27, 4, 4);
      r(ctx, hi, wx + 1, 28, 2, 2);
    }
  }

  function equipmentCases(ctx) {
    // Two staggered 3/4 aluminum-trimmed broadcast flight cases with crisp DCSS outline
    r(ctx, '#0b101488', 2, 25, 28, 5);
    function flightBox(x, y, w, h, tagCol) {
      r(ctx, ink, x, y, w, h);
      // Bright top lid bevel
      r(ctx, steel, x + 1, y + 1, w - 2, 3);
      r(ctx, hi, x + 1, y + 1, w - 3, 1);
      // Dark ribbed front shell
      r(ctx, '#29333d', x + 1, y + 4, w - 2, h - 5);
      r(ctx, '#384654', x + 2, y + 5, w - 4, h - 7);
      // Aluminum split rail & corner protectors
      r(ctx, hi, x + 1, y + 4, w - 2, 1);
      for (const [cx, cy] of [[x + 1, y + 1], [x + w - 3, y + 1], [x + 1, y + h - 3], [x + w - 3, y + h - 3]]) {
        r(ctx, spec, cx, cy, 2, 2);
      }
      // Brass latch + colorful broadcast tag
      r(ctx, amber, x + Math.floor(w / 2) - 1, y + 4, 3, 3);
      r(ctx, amberHi, x + Math.floor(w / 2) - 1, y + 4, 2, 1);
      r(ctx, tagCol, x + w - 7, y + 6, 4, 2);
    }
    flightBox(8, 14, 22, 13, amber);
    flightBox(2, 6, 20, 12, pink);
  }

  function cable(ctx) {
    // Glossy thick coiled broadcast SDI/power cable with gaffer tape & chrome connector
    r(ctx, '#0b101477', 4, 15, 25, 11);
    const rows = [
      '..........########......',
      '........###......###....',
      '.......##..######..##...',
      '.......#..##....##..#...',
      '.......#..#..##..#..#...',
      '.......#..##.###.#..#...',
      '........#..####.##.##...',
      '........##......#.##....',
      '.###......###..###......',
      '.#.##.......####........',
      '##..##########..........',
    ];
    // 1px dark outline thickness
    rows.forEach((row, y) => Array.from(row).forEach((ch, x) => {
      if (ch === '#') r(ctx, ink, x + 3, y + 11, 3, 3);
    }));
    // Rubber cable body
    rows.forEach((row, y) => Array.from(row).forEach((ch, x) => {
      if (ch === '#') r(ctx, '#3c4a57', x + 4, y + 12, 1, 2);
    }));
    // Specular rubber top shine
    rows.forEach((row, y) => Array.from(row).forEach((ch, x) => {
      if (ch === '#' && y < 7) r(ctx, '#8aa1b0', x + 4, y + 12, 1, 1);
    }));
    // Yellow gaffer tape ties & metallic XLR plug at loose end
    r(ctx, amber, 18, 13, 3, 2);
    r(ctx, amberHi, 18, 13, 2, 1);
    r(ctx, ink, 2, 21, 6, 4);
    r(ctx, spec, 3, 22, 4, 2);
    r(ctx, amber, 6, 22, 1, 2);
  }

  function studioLight(ctx) {
    // 3/4 Fresnel studio light on C-stand with barn-doors & warm glowing diffuser (x:11..20, y:9..15 matches wear.js!)
    r(ctx, '#ffe29422', 6, 4, 20, 16);
    r(ctx, '#0b101488', 8, 26, 16, 4);
    // Weighted C-stand base & chrome riser mast
    r(ctx, ink, 9, 25, 14, 4);
    r(ctx, steel, 10, 26, 12, 2);
    r(ctx, spec, 11, 26, 8, 1);
    r(ctx, ink, 14, 16, 4, 11);
    r(ctx, hi, 15, 16, 2, 10);
    r(ctx, spec, 15, 16, 1, 9);
    // Articulated black barn-doors flanking lamp head
    r(ctx, ink, 5, 6, 5, 11);
    r(ctx, dark, 6, 7, 3, 9);
    r(ctx, steel, 6, 7, 1, 8);
    r(ctx, ink, 22, 6, 5, 11);
    r(ctx, dark, 23, 7, 3, 9);
    r(ctx, steel, 25, 7, 1, 8);
    // Main Fresnel housing + warm glowing tungsten-amber panel!
    r(ctx, ink, 9, 6, 14, 12);
    r(ctx, steel, 10, 7, 12, 10);
    r(ctx, hi, 10, 7, 12, 1);
    r(ctx, '#c98e3a', 11, 9, 9, 6);
    r(ctx, '#f2c86b', 11, 9, 9, 5);
    r(ctx, '#fff4cc', 12, 10, 7, 3);
    r(ctx, '#ffffff', 13, 10, 4, 2);
  }

  function equipmentCart(ctx) {
    // Two-tier brushed steel production utility cart loaded with broadcast gear
    r(ctx, '#0b101488', 5, 25, 24, 5);
    r(ctx, ink, 4, 9, 25, 17);
    // Chrome handle upright on left
    r(ctx, hi, 5, 10, 2, 15);
    r(ctx, spec, 5, 10, 1, 14);
    r(ctx, amber, 4, 10, 3, 2);
    // Upper & lower steel trays
    r(ctx, steel, 7, 18, 21, 3);
    r(ctx, spec, 7, 18, 20, 1);
    r(ctx, dark, 7, 21, 21, 4);
    r(ctx, mid, 8, 23, 19, 2);
    // Loaded broadcast gear: amber battery case + glowing cyan field recorder + mic case
    r(ctx, ink, 8, 11, 11, 8);
    r(ctx, '#b58438', 9, 12, 9, 6);
    r(ctx, amberHi, 9, 12, 8, 2);
    r(ctx, red, 15, 15, 2, 1);
    r(ctx, ink, 19, 13, 8, 6);
    r(ctx, mid, 20, 14, 6, 4);
    r(ctx, glassHi, 21, 15, 4, 2);
    // Rolling caster wheels
    for (const wx of [8, 23]) {
      r(ctx, ink, wx, 25, 5, 5);
      r(ctx, '#2a343d', wx + 1, 26, 3, 3);
      r(ctx, spec, wx + 2, 27, 1, 1);
    }
  }

  function satelliteDish(ctx) {
    // Portable broadcast parabolic uplink dish with crisp concave shading & glowing LNB arm
    r(ctx, '#0b101488', 6, 26, 20, 4);
    // Weighted steel base & mast
    r(ctx, ink, 7, 24, 18, 6);
    r(ctx, steel, 8, 25, 16, 4);
    r(ctx, hi, 9, 25, 14, 1);
    r(ctx, dark, 8, 28, 16, 1);
    r(ctx, ink, 13, 17, 6, 8);
    r(ctx, steel, 14, 18, 4, 7);
    r(ctx, spec, 15, 18, 1, 6);
    // Parabolic dish body tilted upper-right (1px black outline + curved 3D shading!)
    const dishRows = [
      [7, 7, 5], [8, 7, 7], [9, 7, 9], [10, 8, 10], [11, 8, 12],
      [12, 9, 13], [13, 10, 13], [14, 11, 13], [15, 12, 13], [16, 14, 11], [17, 16, 8],
    ];
    for (const [y, x, w] of dishRows) r(ctx, ink, x - 1, y - 1, w + 2, 3);
    for (const [y, x, w] of dishRows) {
      r(ctx, y < 13 ? '#cddae3' : '#7b919e', x, y, w, 1);
      if (y < 12) r(ctx, '#eef6fa', x, y, Math.max(2, Math.floor(w * 0.5)), 1);
      if (y >= 11 && y <= 15) r(ctx, '#4f6573', x + Math.floor(w * 0.5), y, Math.ceil(w * 0.4), 1);
    }
    // Feedhorn struts & glowing amber-cyan LNB head
    line(ctx, ink, 16, 13, 23, 7, 2);
    line(ctx, hi, 16, 13, 22, 8, 1);
    r(ctx, ink, 20, 5, 7, 5);
    r(ctx, amber, 21, 6, 5, 3);
    r(ctx, amberHi, 21, 6, 3, 1);
    r(ctx, glassHi, 24, 7, 1, 1);
  }

  function clapperboard(ctx) {
    // Classic film/broadcast director slate board with crisp white-black clapper bar
    r(ctx, '#0b101488', 5, 25, 22, 4);
    // Slate body
    r(ctx, ink, 6, 14, 20, 14);
    r(ctx, '#222b35', 7, 15, 18, 12);
    r(ctx, '#33404d', 8, 16, 16, 1);
    // Crisp white chalk grid & production text lines
    r(ctx, '#d4e0e8', 9, 18, 14, 1);
    r(ctx, '#8aa0ad', 9, 21, 6, 1);
    r(ctx, '#8aa0ad', 17, 21, 6, 1);
    r(ctx, '#d4e0e8', 9, 24, 10, 1);
    r(ctx, red, 20, 23, 3, 2);
    // Hinged angled clapper sticks (black & white diagonal stripes!)
    for (let i = 0; i < 6; i++) {
      const sx = 6 + i * 3;
      const sy = 12 - i;
      r(ctx, ink, sx, sy, 4, 4);
      r(ctx, i % 2 === 0 ? '#eef4f8' : '#26303b', sx + 1, sy + 1, 2, 2);
    }
    // Hinge bolt
    r(ctx, amberHi, 7, 14, 2, 2);
  }

  function queueBarrier(ctx) {
    // 64x32 (2 tiles) gleaming chrome stanchion posts + taut red-crimson velvet cordon belt!
    for (const x of [11, 50]) {
      r(ctx, '#0b101488', x - 5, 25, 12, 4);
      // Heavy circular base
      r(ctx, ink, x - 5, 23, 12, 5);
      r(ctx, steel, x - 4, 24, 10, 3);
      r(ctx, spec, x - 3, 24, 6, 1);
      // Gleaming chrome post
      r(ctx, ink, x - 1, 7, 5, 18);
      r(ctx, steel, x, 8, 3, 16);
      r(ctx, spec, x, 8, 1, 15);
      // Top rounded finial cap
      r(ctx, ink, x - 2, 6, 7, 4);
      r(ctx, hi, x - 1, 7, 5, 2);
      r(ctx, amberHi, x, 7, 3, 1);
    }
    // Taut crimson broadcast cordon strap with golden center clasp tag
    r(ctx, ink, 14, 9, 36, 6);
    r(ctx, '#7a1f2d', 15, 10, 34, 4);
    r(ctx, '#cf3a4c', 15, 10, 34, 2);
    r(ctx, '#ff8f99', 16, 10, 32, 1);
    // Golden STAFF ONLY center buckle badge
    r(ctx, ink, 27, 9, 10, 6);
    r(ctx, amber, 28, 10, 8, 4);
    r(ctx, amberHi, 29, 10, 6, 1);
    r(ctx, '#3b2514', 30, 12, 4, 1);
  }

  return {
    noiseScreen,
    wall: {
      speaker: sprite(32, 32, wallSpeaker),
      signalBox: sprite(32, 32, signalBox),
      securityCamera: sprite(32, 32, securityCamera),
      stationEmblem: sprite(32, 32, stationEmblem),
      scheduleBoard: sprite(32, 32, scheduleBoard),
      programPoster: sprite(32, 32, programPoster),
      conduit: sprite(32, 32, conduit),
    },
    ground: {
      van: sprite(96, 64, van),
      camera: sprite(32, 32, camera),
      monitorRack: sprite(32, 32, monitorRack),
      equipmentCases: sprite(32, 32, equipmentCases),
      cable: sprite(32, 32, cable),
      studioLight: sprite(32, 32, studioLight),
      equipmentCart: sprite(32, 32, equipmentCart),
      satelliteDish: sprite(32, 32, satelliteDish),
      clapperboard: sprite(32, 32, clapperboard),
      queueBarrier: sprite(64, 32, queueBarrier),
    },
  };
}
