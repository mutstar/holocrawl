function createStudioProps(forgeMap = {}) {
  function prop(name, width, height, draw, forgeKey, offsetY = 0) {
    const tile = document.createElement('canvas');
    tile.width = width * 32;
    tile.height = height * 32;
    const ctx = tile.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const img = forgeKey && forgeMap[forgeKey];
    if (img) {
      drawStageForgeCentered(ctx, img, 0, 0, tile.width, tile.height, offsetY);
      return {name, width, height, tile};
    }
    const paint = (color, x, y, w, h) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    };
    draw(paint);
    return {name, width, height, tile};
  }

  function recess(paint, width) {
    paint('#172028', 1, 5, width - 2, 26);
    paint('#63767d', 2, 5, width - 4, 2);
    paint('#34454e', 2, 7, 4, 22);
    paint('#34454e', width - 6, 7, 4, 22);
    paint('#59656b', 3, 29, width - 6, 2);
  }

  const wall = [
    prop('매립형 믹싱 콘솔', 4, 1, p => {
      recess(p, 128);
      p('#253039', 7, 8, 114, 20);
      p('#4a5960', 8, 8, 112, 18);
      p('#718084', 9, 8, 110, 1);
      p('#2b343a', 10, 11, 37, 14);
      p('#2b343a', 81, 11, 37, 14);
      for (const [x, slider, tint] of [
        [14, 19, '#90b9a4'], [23, 17, '#90b9a4'], [32, 21, '#c5a875'], [41, 18, '#90b9a4'],
        [85, 20, '#9aaebe'], [94, 16, '#9aaebe'], [103, 19, '#c5a875'], [112, 17, '#9aaebe'],
      ]) {
        p('#657074', x - 2, 12, 5, 2);
        p(tint, x, 12, 2, 1);
        p('#1a2429', x, 15, 2, 9);
        p('#738185', x + 3, 16, 1, 1);
        p('#738185', x + 3, 21, 1, 1);
        p('#283137', x - 2, slider + 1, 6, 3);
        p('#b4b9ae', x - 2, slider, 5, 2);
      }
      p('#232d34', 49, 9, 30, 13);
      p('#152229', 51, 10, 26, 10);
      for (const [y, width] of [[12, 19], [15, 23], [18, 13]]) {
        for (let x = 53; x < 53 + width; x += 3) {
          const color = x >= 74 ? '#c87965' : x >= 68 ? '#bfa05f' : '#82ac93';
          p(color, x, y, 2, 1);
        }
      }
      p('#a5a496', 60, 23, 8, 2);
      p('#263036', 8, 26, 112, 2);
      p('#667376', 10, 26, 108, 1);
    }, 'studio_mixing_console', 1),

    prop('패치 패널과 연결선', 3, 1, p => {
      recess(p, 96);
      p('#4d5b61', 8, 8, 80, 14);
      p('#788484', 9, 8, 78, 1);
      p('#28343a', 9, 21, 78, 6);
      p('#87908b', 10, 27, 76, 1);
      for (const x of [13, 22, 31, 40, 49, 58, 67, 76]) {
        for (const y of [11, 17]) {
          p('#69797c', x, y, 5, 4);
          p('#1c262c', x + 1, y, 3, 3);
          p('#a3aaa1', x + 1, y, 2, 1);
        }
      }
      for (const [from, to, bottom, color] of [
        [15, 33, 23, '#c38371'], [60, 42, 27, '#88b5b1'], [69, 78, 25, '#bda068'],
      ]) {
        const left = Math.min(from, to);
        const right = Math.max(from, to);
        for (const [x, y] of [[from, 12], [to, 18]]) {
          p('#273137', x - 1, y, 4, bottom - y);
          p(color, x, y + 2, 2, bottom - y - 2);
          p('#c1c2ac', x - 1, y, 4, 2);
        }
        p('#212930', left + 1, bottom, right - left, 3);
        p(color, left + 2, bottom, right - left - 1, 2);
        p(color, left + 1, bottom - 1, 2, 2);
        p(color, right - 1, bottom - 1, 2, 2);
      }
    }, 'studio_patch_panel', 2),

    prop('인이어·무선 마이크 충전 선반', 3, 1, p => {
      recess(p, 96);
      p('#28353d', 8, 8, 80, 19);
      p('#4c595d', 9, 8, 78, 1);
      p('#455257', 8, 24, 80, 4);
      p('#909387', 9, 26, 78, 1);
      p('#56666d', 56, 9, 2, 15);
      for (const [x, band] of [[12, '#738e99'], [26, '#a68473'], [40, '#79968b']]) {
        p('#1b2329', x, 18, 10, 7);
        p('#5b686e', x + 2, 22, 6, 2);
        p('#1c242a', x + 3, 12, 5, 9);
        p('#53616a', x + 3, 12, 2, 9);
        p(band, x + 3, 15, 4, 1);
        p('#718087', x + 1, 9, 8, 4);
        p('#b1b8b0', x + 2, 8, 6, 2);
        p('#46535b', x + 2, 11, 6, 1);
        p('#91b49a', x + 3, 24, 3, 1);
      }
      for (const [x, lamp] of [[62, '#8fb79f'], [75, '#ca9d64']]) {
        p('#737f81', x + 8, 9, 1, 6);
        p('#222b32', x, 13, 10, 12);
        p('#647276', x + 1, 13, 8, 1);
        p('#789b94', x + 2, 16, 6, 3);
        p('#303f45', x + 3, 17, 4, 1);
        p(lamp, x + 4, 23, 2, 1);
      }
    }, 'studio_charging_shelf', 2),

    prop('리허설 카운트다운 패널', 2, 1, p => {
      recess(p, 64);
      p('#362829', 9, 9, 46, 15);
      const segments = [[0,0,5,1],[4,1,1,4],[4,6,1,4],[0,10,5,1],[0,6,1,4],[0,1,1,4],[0,5,5,1]];
      for (const [i, digit] of [[0, '012345'], [1, '012345'], [2, '02356'], [3, '01346']]) {
        const x = 15 + i * 8 + (i >= 2 ? 4 : 0);
        for (const segment of digit) {
          const [dx, dy, w, h] = segments[Number(segment)];
          p('#d37e69', x + dx, 11 + dy, w, h);
        }
      }
      for (const y of [14, 18]) p('#d37e69', 31, y, 1, 1);
    }, 'studio_countdown_panel', 1),
  ];

  const ground = [
    prop('붐 마이크와 바닥 모니터', 2, 1, p => {
      p('#202529', 3, 27, 55, 3);
      p('#252b31', 8, 25, 19, 3);
      p('#778388', 17, 11, 2, 15);
      p('#a1a69d', 19, 9, 11, 2);
      p('#6a787d', 29, 7, 5, 2);
      p('#202831', 33, 6, 6, 4);
      p('#778287', 35, 6, 4, 1);
      p('#262d34', 39, 20, 19, 8);
      p('#505f67', 42, 17, 13, 3);
      p('#405059', 40, 20, 17, 4);
      p('#1c262d', 42, 21, 13, 2);
    }, 'studio_boom_mic_monitor', 1),

    prop('대본 보면대', 1, 1, p => {
      p('#22282c', 6, 28, 20, 2);
      p('#303941', 8, 26, 16, 2);
      p('#889195', 15, 14, 2, 13);
      p('#303c45', 6, 6, 21, 10);
      p('#b9b5a2', 9, 6, 15, 8);
      p('#918a79', 16, 7, 1, 6);
      for (const y of [8, 10, 12]) {
        p('#686d66', 10, y, 5, 1);
        p('#79796c', 18, y, 5, 1);
      }
      p('#77838a', 7, 15, 19, 1);
    }, 'studio_script_stand', 1),

    prop('보컬 흡음 파티션', 2, 1, p => {
      p('#25292e', 4, 26, 56, 3);
      for (const [x, y] of [[5, 6], [23, 3], [41, 6]]) {
        p('#29323b', x, y, 17, 20);
        p('#67657d', x + 1, y, 15, 2);
        p('#454459', x + 2, y + 3, 13, 14);
        for (let row = y + 5; row < y + 17; row += 3) p('#5c5970', x + 3, row, 11, 1);
        p('#777a80', x + 3, y + 18, 11, 1);
      }
    }, 'studio_vocal_partition', 1),

    prop('출연자 위치 테이프', 1, 1, p => {
      // Crisp 16-bit woven stage gaffer L-marks (amber + mint)
      p('#231d17', 7, 8, 9, 4);
      p('#231d17', 7, 8, 4, 9);
      p('#c8a264', 8, 9, 7, 2);
      p('#c8a264', 8, 9, 2, 7);
      p('#ebd29f', 8, 9, 6, 1);
      p('#1b2624', 18, 21, 9, 4);
      p('#1b2624', 23, 16, 4, 9);
      p('#86b5a5', 19, 22, 7, 2);
      p('#86b5a5', 24, 17, 2, 7);
      p('#c6e3d7', 20, 22, 5, 1);
    }),
  ];
  return {wall, ground};
}
