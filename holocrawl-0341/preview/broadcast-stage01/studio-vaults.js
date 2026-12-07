const contestantPodiums = [
  {column: 2, front: '#3f626c', trim: '#83a7ae', key: 'studio_quiz_podium_teal'},
  {column: 4, front: '#574869', trim: '#a592b5', key: 'studio_quiz_podium_violet'},
  {column: 6, front: '#725239', trim: '#bf9b69', key: 'studio_quiz_podium_amber'},
];

const studioVaults = {
  rehearsal: {
    width: 8, height: 6,
    wall: (x, y) => y === 0 || (y < 5 && (x === 0 || x === 7)),
    equipment: [[1, 3], ...contestantPodiums.map(({column}) => [column, 2])],
  },
  storage: {
    width: 6, height: 6,
    wall: (x, y) => y === 0 || x === 0 || x === 5 || (y === 5 && (x === 1 || x === 4)),
    equipment: [[1, 1], [4, 1], [1, 2], [4, 2], [1, 3], [4, 3], [4, 4]],
  },
};

function placeStudioVault(map, kind, avoid) {
  const {w, h, cells, seed} = map;
  const {width, height, wall, equipment} = studioVaults[kind];
  const random = StreetGen.random(`${seed}:${kind}-vault`);
  const anchors = [map.start, map.upstairs, map.exit];
  let site = null;
  for (let y = 2; y < h - height - 1; y++) for (let x = 2; x < w - width - 1; x++) {
    if (anchors.some(p => p.x >= x - 1 && p.x <= x + width && p.y >= y - 1 && p.y <= y + height)) continue;
    if (avoid.some(p => x <= p.x + p.width && x + width >= p.x && y <= p.y + p.height && y + height >= p.y)) continue;
    let clear = true;
    for (let dy = -1; dy <= height && clear; dy++) for (let dx = -1; dx <= width; dx++) {
      if (cells[(y + dy) * w + x + dx] !== StreetGen.FLOOR) { clear = false; break; }
    }
    if (!clear) continue;
    const rank = random();
    if (!site || rank < site.rank) site = {x, y, width, height, rank};
  }
  if (!site) return null;

  const blocked = equipment.map(([x, y]) => ({x: site.x + x, y: site.y + y, tile: StreetGen.BARRIER}));
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if (wall(x, y)) blocked.push({x: site.x + x, y: site.y + y, tile: StreetGen.WALL});
  }
  return {...site, blocked};
}

function createStudioVaultArt(art, props, forgeMap = {}) {
  const useForge = Boolean(forgeMap.studio_dolly_camera && forgeMap.studio_backdrop_rack);

  function paintWith(ctx) {
    return (color, x, y, w, h) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    };
  }

  function flightCase(paint, x, y, width, wheels = false) {
    const handle = x + Math.floor(width / 2) - 3;
    paint('#121518', x + 1, y + 2, width + 1, 21);
    paint('#33383c', x, y, width, 7);
    paint('#191d21', x, y + 7, width, 13);
    paint('#a3aaa8', x + 1, y, width - 2, 1);
    paint('#828c8d', x, y + 1, 2, 18);
    paint('#667376', x + width - 2, y + 1, 2, 18);
    paint('#a4adae', x + 1, y + 7, width - 2, 1);
    paint('#606a6c', x + 1, y + 19, width - 2, 1);
    for (const corner of [x, x + width - 3]) {
      paint('#c2c7be', corner, y + 1, 3, 3);
      paint('#a4acac', corner, y + 17, 3, 3);
    }
    paint('#9a9e96', x + 4, y + 6, 3, 4);
    paint('#9a9e96', x + width - 7, y + 6, 3, 4);
    paint('#6a7375', handle, y + 12, 6, 4);
    paint('#111518', handle + 1, y + 13, 4, 2);
    if (wheels) {
      for (const axle of [x + 3, x + width - 7]) {
        paint('#181c20', axle, y + 20, 4, 4);
        paint('#697476', axle + 1, y + 21, 2, 1);
      }
    }
  }

  const rehearsal = art.sprite(256, 192, ctx => {
    const p = paintWith(ctx);
    for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) {
      ctx.drawImage(art.floorTile(x + 5, y + 4, true), x * 32, y * 32);
      FloorOvergrowth.draw(ctx, 'wood', 'studio-room-wood', x, y);
    }
    // 16-bit acoustic plum-slate studio set partition walls
    p('#14161d', 0, 0, 256, 32);
    p('#2b2c38', 0, 7, 256, 23);
    p('#6a6378', 1, 7, 254, 1);
    p('#161922', 0, 29, 256, 3);
    for (let x = 4; x < 252; x += 16) {
      p('#1f212c', x, 10, 14, 17);
      p('#3f3d4f', x + 1, 11, 12, 15);
      p('#5d566d', x + 1, 11, 12, 2);
      p('#4e495e', x + 2, 13, 2, 12);
      p('#2c2d3a', x + 11, 13, 2, 13);
    }
    for (const x of [0, 224]) {
      p('#14171f', x, 0, 32, 162);
      p('#343544', x + 2, 7, 28, 148);
      p('#6f657b', x + 2, 7, 28, 2);
      p('#4c4a5e', x + 3, 9, 2, 144);
      p('#242632', x + 28, 9, 2, 144);
      for (let y = 32; y < 152; y += 24) {
        p('#222430', x + 2, y, 28, 2);
        p('#524e63', x + 3, y + 2, 26, 1);
      }
      p('#12151d', x + 2, 154, 28, 7);
      p('#86738a', x + 3, 153, 26, 2);
    }

    // Framed velvet variety-show backdrop with crisp drapery pleats
    p('#161822', 62, 10, 132, 38);
    p('#54425c', 65, 12, 126, 34);
    p('#7b6383', 66, 12, 124, 2);
    for (let dx = 70; dx < 186; dx += 12) {
      p('#685271', dx, 15, 4, 28);
      p('#42344b', dx + 5, 15, 3, 28);
    }
    p('#32283a', 65, 43, 126, 3);
    p('#8f7a96', 65, 46, 126, 1);

    if (useForge && forgeMap.studio_countdown_panel) {
      paintStageRadialGlow(ctx, 128, 28, 42, 'rgba(232, 92, 76, 0.24)', 'rgba(180, 62, 58, 0.08)');
      drawStageForgeCentered(ctx, forgeMap.studio_countdown_panel, 92, 12, 72, 32, 0);
    } else {
      ctx.drawImage(props.wall[3].tile, 96, 12);
    }

    // Warm overhead stage spotlights onto the 3 contestant podiums
    if (useForge) {
      for (const {column} of contestantPodiums) {
        const cx = column * 32 + 16;
        paintStageRadialGlow(ctx, cx, 88, 30, 'rgba(255, 224, 154, 0.14)', 'rgba(220, 184, 118, 0.04)');
      }
    }

    // 3 Contestant quiz podiums (pure-1x Astra or fallback)
    for (const {column, front, trim, key} of contestantPodiums) {
      const cx = column * 32 + 16;
      const img = useForge && forgeMap[key];
      if (img) {
        p('rgba(24, 18, 14, 0.42)', cx - 12, 91, 24, 5);
        drawStageForgeGrounded(ctx, img, cx, 94);
      } else {
        const x = column * 32 + 3;
        p('#332821', x + 2, 90, 26, 5);
        p('#25252c', x + 2, 72, 22, 21);
        p(front, x + 4, 74, 18, 17);
        p(trim, x + 5, 75, 16, 1);
        p('#282d35', x + 7, 78, 12, 7);
        p(trim, x + 9, 80, 8, 3);
        p('#454149', x + 1, 66, 24, 7);
        p('#716773', x + 2, 66, 22, 2);
        p('#29282f', x, 72, 26, 2);
        p('#883f43', x + 9, 67, 8, 4);
        p('#d47868', x + 10, 66, 6, 2);
        p('#eeaa92', x + 11, 66, 4, 1);
      }
    }

    // Crisp 16-bit steel camera dolly tracks along column 1
    for (let y = 76; y < 146; y += 10) {
      p('#2c2522', 34, y, 26, 3);
      p('#544c47', 35, y, 24, 1);
    }
    for (const x of [36, 54]) {
      p('#1c2026', x - 1, 74, 5, 75);
      p('#58626b', x, 74, 3, 74);
      p('#a6b1b8', x, 74, 1, 73);
    }

    if (useForge && forgeMap.studio_dolly_camera) {
      p('rgba(20, 16, 14, 0.45)', 33, 120, 32, 6);
      drawStageForgeGrounded(ctx, forgeMap.studio_dolly_camera, 49, 124);
    } else {
      p('#22262c', 34, 115, 24, 7);
      p('#56616a', 36, 113, 20, 4);
      p('#252d34', 42, 100, 9, 15);
      p('#20262d', 37, 99, 19, 10);
      p('#6b7276', 38, 99, 17, 2);
      p('#2a333c', 44, 95, 9, 4);
      p('#7b969c', 46, 95, 5, 2);
      p('#303c48', 55, 101, 8, 6);
      p('#71919c', 61, 102, 2, 4);
      p('#c3735e', 38, 102, 2, 2);
    }

    // Brushed brass/steel stage lip threshold
    p('#241c18', 32, 156, 192, 5);
    p('#9d7d59', 33, 156, 190, 2);
    p('#c8a77b', 33, 156, 190, 1);
  });

  const storage = art.sprite(192, 192, ctx => {
    const p = paintWith(ctx);
    for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) {
      ctx.drawImage(art.floorTile(x + 8, y + 2, false), x * 32, y * 32);
      FloorOvergrowth.draw(ctx, 'tile', 'studio-room-tile', x, y);
    }
    // 16-bit reinforced studio storage room perimeter walls
    p('#141a20', 0, 0, 192, 32);
    p('#384248', 3, 7, 186, 22);
    p('#7a8990', 3, 7, 186, 2);
    p('#222a30', 3, 28, 186, 3);
    for (const x of [0, 160]) {
      p('#151c22', x, 0, 32, 192);
      p('#3a454b', x + 3, 7, 26, 178);
      p('#728088', x + 3, 7, 26, 2);
      p('#515f66', x + 4, 9, 2, 174);
      p('#252e34', x + 27, 9, 2, 174);
      for (let y = 34; y < 180; y += 28) {
        p('#252e34', x + 3, y, 26, 2);
        p('#5b6970', x + 4, y + 2, 24, 1);
      }
      p('#141a20', x, 185, 32, 7);
    }

    if (useForge) {
      // North wall painted set-flats storage rack (pure-1x)
      drawStageForgeCentered(ctx, forgeMap.studio_backdrop_rack, 40, 8, 112, 24, 2);

      // 16-bit bolted steel storage racks along west & east interior walls (36px deep, crisp 56px center aisle)
      for (const [rx, rh, shelves] of [[31, 96, [64, 96, 128]], [125, 92, [62, 92, 124]]]) {
        p('#182026', rx, 34, 36, rh);
        p('#2c363c', rx + 2, 36, 32, rh - 4);
        p('#64747b', rx, 35, 36, 2);
        p('#72828a', rx, 35, 2, rh - 1);
        p('#526068', rx + 34, 35, 2, rh - 1);
        for (const sy of shelves) {
          p('#182026', rx, sy, 36, 3);
          p('#6c7b82', rx, sy, 36, 1);
        }
      }

      // West rack: Flight case, Folded stage cloths, Portable Fresnel tripod lamp
      drawStageForgeGrounded(ctx, forgeMap.studio_flight_case, 49, 65);
      drawStageForgeGrounded(ctx, forgeMap.studio_cloth_stack, 49, 96);
      drawStageForgeGrounded(ctx, forgeMap.studio_portable_lamp, 49, 130);

      // East rack: Wooden prop crate, Stacked color bins, Cable reel + floor flight case at SE (clean 4px gap)
      drawStageForgeGrounded(ctx, forgeMap.studio_wood_crate, 143, 62);
      drawStageForgeGrounded(ctx, forgeMap.studio_color_bins, 143, 93);
      drawStageForgeGrounded(ctx, forgeMap.studio_cable_reel, 143, 125);
      p('rgba(14, 18, 22, 0.48)', 124, 159, 38, 4);
      drawStageForgeGrounded(ctx, forgeMap.studio_flight_case, 143, 162);
    } else {
      p('#232a31', 55, 11, 82, 23);
      p('#656e6c', 56, 11, 80, 2);
      for (const [x, color] of [[59, '#766453'], [77, '#536971'], [95, '#6d5a68'], [113, '#5e6959']]) {
        p(color, x, 16, 15, 13);
        p('#a0947c', x, 16, 15, 1);
        p('#292e33', x + 2, 27, 11, 2);
      }
      p('#4f5b5e', 55, 30, 82, 3);
      for (const [x, height, shelves] of [[33, 60, [61, 93]], [129, 92, [61, 93, 125]]]) {
        p('#272e33', x, 35, 30, height);
        p('#495458', x, 36, 30, 2);
        p('#4d585b', x, 36, 1, height - 1);
        p('#4d585b', x + 29, 36, 1, height - 1);
        for (const y of shelves) p('#495458', x, y, 30, 2);
      }
      flightCase(p, 35, 40, 25);
      flightCase(p, 130, 133, 28, true);
      p('#3d3e4d', 36, 82, 24, 10); p('#777084', 36, 83, 24, 5); p('#514b5b', 38, 89, 20, 1);
      p('#52605c', 39, 78, 20, 6); p('#7f9287', 39, 78, 20, 2); p('#8a7362', 41, 75, 16, 4);
      p('#20252b', 35, 122, 27, 3); p('#768183', 46, 107, 2, 15);
      p('#657174', 43, 115, 2, 6); p('#657174', 50, 115, 2, 6); p('#657174', 40, 121, 5, 2); p('#657174', 50, 121, 5, 2);
      p('#343c46', 39, 100, 18, 10); p('#7e888a', 40, 100, 16, 2); p('#c0ac84', 43, 103, 10, 4); p('#555963', 55, 102, 3, 6);
      p('#47392e', 132, 44, 25, 17); p('#84654b', 133, 44, 23, 13); p('#a18763', 134, 44, 21, 2);
      p('#5c4938', 135, 48, 19, 2); p('#5c4938', 135, 54, 19, 1); p('#b0936c', 134, 46, 2, 13); p('#9a7b56', 153, 46, 2, 13);
      p('#515b5d', 131, 82, 26, 10); p('#859f99', 132, 82, 24, 2); p('#344748', 133, 86, 22, 5);
      p('#7d5d43', 136, 74, 19, 8); p('#b08b65', 135, 74, 21, 2);
      p('#21272e', 136, 105, 16, 17); p('#737775', 139, 104, 10, 19); p('#737775', 135, 108, 18, 11);
      p('#2b3033', 138, 107, 12, 13); p('#96978c', 141, 110, 6, 6); p('#333a40', 143, 112, 2, 2);
      p('#555c5d', 150, 116, 2, 7); p('#555c5d', 151, 122, 6, 2);
    }

    // South doorway stub pillars & hazard threshold plate
    for (const x of [28, 128]) {
      p('#182026', x, 160, 36, 32);
      p('#434e54', x + 3, 163, 30, 24);
      p('#7c8a90', x + 3, 163, 30, 2);
      p('#141a20', x, 187, 36, 5);
    }
    for (const x of [64, 125]) for (let y = 165; y < 189; y += 6) {
      p('#1e2226', x, y, 3, 6);
      p('#c8a254', x, y, 3, 3);
    }
    p('#272e34', 67, 182, 58, 5);
    p('#667278', 67, 183, 58, 2);
    p('#95a3a8', 67, 183, 58, 1);
  });

  return {rehearsal, storage};
}
