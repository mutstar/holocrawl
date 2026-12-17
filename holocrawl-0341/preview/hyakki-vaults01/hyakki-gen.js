// Nakiri Ayame's Hyakki Castle 1-3F Generator (DCSS 0.34.1 Vaults Equivalent · 1 Rune · Sengoku Fortress)
//   1F: 백귀성 니노마루 외성 (DCSS layout_vaults.des: Ring / Omnicross / Omnigrid + castle moat & vermilion bridges)
//   2F: 백귀성 혼마루 어전 (DCSS layout_vaults.des + tatami audience hall with 50px SD Ayame statues + sealed Tomb gate)
//   3F: 백귀성 천수각 최상층 (Authentic DCSS Vaults:$ / vaults_vault 66x54: central 3-stair drop ambush + 4 corner quadrants + Hyakki Silver Rune!)
const HoloHyakki = (() => {
  const WALL = 0;
  const FLOOR = 1;   // Ishigaki castle courtyard stone
  const PLAZA = 2;   // Polished Hinoki cedar corridor boards
  const TATAMI = 3;  // Traditional Sengoku woven tatami mat hall
  const CARPET = 4;  // Royal samurai crimson aisle runner
  const WATER = 5;   // Deep castle moat (HoloWater lagoon)
  const SHOJI = 6;   // Seamless translucent backlit kumiko shoji observation wall
  const DOOR = 7;    // Iron-studded castle gate or gold-leaf fusuma sliding door
  const BRIDGE = 8;  // Vermilion-lacquer Sengoku castle bridge over moat

  const ARCHETYPES_12F = ['vaults_ring', 'vaults_omnicross', 'vaults_omnigrid'];
  const ARCHETYPES_3F = ['mixed', 'classical_cross', 'classical_diamond', 'moat_citadel'];

  function makeRng(seedStr) {
    let h = 2166136261 >>> 0;
    const s = String(seedStr || 'ayame-01');
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
    let a = (h || 1) >>> 0;
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function isSolid(t) { return t === WALL || t === SHOJI; }
  function isWalkable(t) { return t === FLOOR || t === PLAZA || t === TATAMI || t === CARPET || t === DOOR || t === BRIDGE; }

  function fillRect(cells, w, x0, y0, rw, rh, val) {
    for (let y = y0; y < y0 + rh; y++) {
      for (let x = x0; x < x0 + rw; x++) {
        cells[y * w + x] = val;
      }
    }
  }

  function bfs(cells, w, h, start) {
    const dist = new Int32Array(w * h).fill(-1);
    if (!start || start.x < 0 || start.y < 0 || start.x >= w || start.y >= h) return dist;
    if (!isWalkable(cells[start.y * w + start.x])) return dist;
    const q = new Int32Array(w * h);
    let head = 0, tail = 0;
    const si = start.y * w + start.x;
    dist[si] = 0;
    q[tail++] = si;
    while (head < tail) {
      const idx = q[head++];
      const cx = idx % w, cy = (idx / w) | 0;
      const d = dist[idx] + 1;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const ni = ny * w + nx;
        if (dist[ni] !== -1 || !isWalkable(cells[ni])) continue;
        dist[ni] = d;
        q[tail++] = ni;
      }
    }
    return dist;
  }

  function addDoorUnique(cells, w, doors, x, y, vert, kind = 'castle') {
    cells[y * w + x] = DOOR;
    if (!doors.some(d => d.x === x && d.y === y)) {
      doors.push({ x, y, vert, kind, open: false });
    }
  }

  // =========================================================================
  // 1F & 2F: Authentic DCSS layout_vaults.des (Ring / Omnicross / Omnigrid)
  // =========================================================================
  function build12F(cells, w, h, floor, arch, rng, props, wallProps, doors) {
    cells.fill(WALL);
    const is2F = floor === 2;
    const doorKind = is2F ? 'fusuma' : 'castle';
    let focus = { x: Math.floor(w / 2), y: Math.floor(h / 2), w: 22, h: 18 };
    let upstairs = { x: 8, y: Math.floor(h / 2) };
    let downstairs = { x: w - 9, y: Math.floor(h / 2) };
    let tombGate = null;

    if (arch === 'vaults_ring') {
      // DCSS layout_vaults_ring: Grand rectangular castle ring boulevard wrapping a moat-ringed central Honmaru Keep + 8 perimeter guardrooms!
      fillRect(cells, w, 3, 3, w - 6, h - 6, FLOOR);
      // Inner perimeter ring stone boulevard (x=10..w-11, y=9..h-10)
      // Carve 8 symmetric perimeter Sengoku garrison chambers around the ring (1-tile-thick shared wall on y=11, y=h-12, x=12, x=w-13!)
      fillRect(cells, w, 3, 3, w - 6, 9, WALL);
      fillRect(cells, w, 3, h - 12, w - 6, 9, WALL);
      fillRect(cells, w, 3, 12, 10, h - 24, WALL);
      fillRect(cells, w, w - 13, 12, 10, h - 24, WALL);
      // Clean wide 4-tile perimeter ring corridor (x=13..w-14, y=12..h-13)
      fillRect(cells, w, 13, 12, w - 26, h - 24, FLOOR);
      fillRect(cells, w, 14, 13, w - 28, h - 26, PLAZA);

      const perimRooms = [
        { x: 4, y: 4, rw: 17, rh: 7, fl: TATAMI, side: 'S', dx: 17, wy: 11 },
        { x: 25, y: 4, rw: 18, rh: 7, fl: PLAZA, side: 'S', dx: 34, wy: 11 },
        { x: 47, y: 4, rw: 17, rh: 7, fl: TATAMI, side: 'S', dx: 51, wy: 11 },
        { x: 4, y: h - 11, rw: 17, rh: 7, fl: PLAZA, side: 'N', dx: 17, wy: h - 12 },
        { x: 25, y: h - 11, rw: 18, rh: 7, fl: TATAMI, side: 'N', dx: 34, wy: h - 12 },
        { x: 47, y: h - 11, rw: 17, rh: 7, fl: PLAZA, side: 'N', dx: 51, wy: h - 12 },
        { x: 4, y: 15, rw: 8, rh: 22, fl: PLAZA, side: 'E', wx: 12, dy: 26 },
        { x: w - 12, y: 15, rw: 8, rh: 22, fl: PLAZA, side: 'W', wx: w - 13, dy: 26 },
      ];
      for (const r of perimRooms) {
        fillRect(cells, w, r.x, r.y, r.rw, r.rh, r.fl);
        if (r.side === 'S' || r.side === 'N') {
          addDoorUnique(cells, w, doors, r.dx, r.wy, false, doorKind);
          // Only place shoji windows where BOTH north and south sides of the wall are open floor!
          for (const ox of [-3, -2, 2, 3]) {
            const sx = r.dx + ox;
            if (sx >= 14 && sx <= w - 15 && sx >= r.x + 1 && sx < r.x + r.rw - 1) {
              cells[r.wy * w + sx] = SHOJI;
            }
          }
        } else if (r.side === 'E' || r.side === 'W') {
          addDoorUnique(cells, w, doors, r.wx, r.dy, true, 'castle');
          for (const oy of [-4, -3, 3, 4]) {
            cells[(r.dy + oy) * w + r.wx] = SHOJI;
          }
        }
      }

      // Central Moat-Surrounded Honmaru Fortress Island (x=18..49, y=16..35)!
      const cx = Math.floor(w / 2), cy = Math.floor(h / 2);
      fillRect(cells, w, cx - 15, cy - 10, 30, 20, WATER);
      // 4 Cardinal Vermilion Taiko Castle Bridges spanning the defensive moat!
      fillRect(cells, w, cx - 1, cy - 10, 3, 20, BRIDGE);
      fillRect(cells, w, cx - 15, cy - 1, 30, 3, BRIDGE);
      // Fortified Honmaru Keep inside the moat (22x14)
      const kx = cx - 11, ky = cy - 7, kw = 22, kh = 14;
      fillRect(cells, w, kx, ky, kw, kh, WALL);
      fillRect(cells, w, kx + 1, ky + 1, kw - 2, kh - 2, TATAMI);
      fillRect(cells, w, cx - 2, ky + 1, 5, kh - 2, CARPET);
      fillRect(cells, w, kx + 1, cy - 1, kw - 2, 3, CARPET);
      // 4 Cardinal Castle Gates + Flanking Backlit Shoji Observation Screens!
      addDoorUnique(cells, w, doors, cx, ky, false, 'castle');
      addDoorUnique(cells, w, doors, cx, ky + kh - 1, false, 'castle');
      addDoorUnique(cells, w, doors, kx, cy, true, 'castle');
      addDoorUnique(cells, w, doors, kx + kw - 1, cy, true, 'castle');
      for (const sx of [kx + 4, kx + 5, kx + kw - 6, kx + kw - 5]) {
        cells[ky * w + sx] = SHOJI;
        cells[(ky + kh - 1) * w + sx] = SHOJI;
      }
      for (const sy of [ky + 3, ky + 4, ky + kh - 5, ky + kh - 4]) {
        cells[sy * w + kx] = SHOJI;
        cells[sy * w + (kx + kw - 1)] = SHOJI;
      }

      // Rich central Honmaru showcase props!
      props.push({ kind: 'shogun_floor_crest', x: cx, y: cy, flat: true });
      if (is2F) {
        props.push({ kind: 'ayame_statue_default', x: cx - 4, y: cy - 3 });
        props.push({ kind: 'ayame_statue_kimono', x: cx + 4, y: cy - 3 });
        props.push({ kind: 'ayame_sword_stand', x: cx, y: cy - 4 });
        props.push({ kind: 'gold_byobu_screen', x: cx - 7, y: cy - 4 });
        props.push({ kind: 'gold_byobu_screen', x: cx + 7, y: cy - 4 });
      } else {
        props.push({ kind: 'war_drum_taiko', x: cx, y: cy - 4 });
        props.push({ kind: 'sengoku_armor_stand', x: cx - 5, y: cy - 3 });
        props.push({ kind: 'sengoku_armor_stand', x: cx + 5, y: cy - 3 });
        props.push({ kind: 'samurai_weapon_rack', x: cx - 8, y: cy + 3 });
        props.push({ kind: 'samurai_weapon_rack', x: cx + 8, y: cy + 3 });
      }
      props.push({ kind: 'onibi_brazier_karma', x: cx - 3, y: cy + 3, light: 'karma' });
      props.push({ kind: 'onibi_brazier_shiranui', x: cx + 3, y: cy + 3, light: 'shiranui' });
      props.push({ kind: 'poyoyo_lantern_statue', x: cx - 8, y: cy - 3 });
      props.push({ kind: 'poyoyo_lantern_statue', x: cx + 8, y: cy - 3 });
      props.push({ kind: 'hyakki_nobori_banner', x: cx - 3, y: cy - 5 });
      props.push({ kind: 'hyakki_nobori_banner', x: cx + 3, y: cy - 5 });
      wallProps.push({ kind: 'oni_mask_wall', x: cx - 2, y: ky });
      wallProps.push({ kind: 'oni_mask_wall', x: cx + 2, y: ky });

      // Decorate perimeter garrison rooms + ring lanterns
      const roomDecor = [
        ['sengoku_armor_stand', 8, 6], ['samurai_weapon_rack', 16, 6],
        ['gold_byobu_screen', 34, 5], ['ayame_sword_stand', 34, 8],
        ['lacquer_treasure_chest', 52, 6], ['castle_bonsai_pine', 60, 6],
        ['war_drum_taiko', 10, h - 7], ['lacquer_treasure_chest', 16, h - 7],
        ['poyoyo_lantern_statue', 30, h - 7], ['poyoyo_lantern_statue', 38, h - 7],
        ['sengoku_armor_stand', 52, h - 7], ['samurai_weapon_rack', 60, h - 7],
      ];
      for (const [k, px, py] of roomDecor) props.push({ kind: k, x: px, y: py });
      for (const [lx, ly] of [[15, 14], [52, 14], [15, h - 15], [52, h - 15]]) {
        props.push({ kind: 'castle_lantern_stone', x: lx, y: ly, light: 'amber' });
      }

      upstairs = { x: 7, y: cy };
      downstairs = { x: w - 8, y: cy };
      if (is2F) {
        tombGate = { x: 34, y: 5 };
        props.push({ kind: 'tomb_crypt_gate', x: 34, y: 5, light: 'shiranui' });
      }
      focus = { x: cx, y: cy, w: 26, h: 18 };
    } else if (arch === 'vaults_omnicross') {
      // DCSS layout_vaults_omnicross: Massive cardinal grand cross boulevards + 4 corner garrison compounds sharing exact 1-tile walls!
      const cx = Math.floor(w / 2), cy = Math.floor(h / 2); // 34, 26
      fillRect(cells, w, 3, cy - 3, w - 6, 7, FLOOR);       // E-W grand boulevard y=23..29
      fillRect(cells, w, cx - 3, 3, 7, h - 6, FLOOR);       // N-S grand boulevard x=31..37
      fillRect(cells, w, 4, cy - 1, w - 8, 3, CARPET);
      fillRect(cells, w, cx - 1, 4, 3, h - 8, CARPET);

      // 4 Corner Sengoku Fortress Quadrants sharing exact 1-tile walls (x=30, x=38, y=22, y=30) with the grand cross!
      const quads = [
        { qx: 4, qy: 4, qw: 26, qh: 18, dxE: 30, dyE: 12, dxS: 17, dyS: 22 },
        { qx: 39, qy: 4, qw: 25, qh: 18, dxW: 38, dyW: 12, dxS: 51, dyS: 22 },
        { qx: 4, qy: 31, qw: 26, qh: 17, dxE: 30, dyE: 39, dxN: 17, dyN: 30 },
        { qx: 39, qy: 31, qw: 25, qh: 17, dxW: 38, dyW: 39, dxN: 51, dyN: 30 },
      ];
      quads.forEach((q, qi) => {
        fillRect(cells, w, q.qx, q.qy, q.qw, q.qh, PLAZA);
        fillRect(cells, w, q.qx + 4, q.qy + 3, q.qw - 8, q.qh - 6, TATAMI);
        // Decorative koi-moat pond in outer corner of NW/SE
        if (qi === 0 || qi === 3) {
          const px = qi === 0 ? q.qx + 1 : q.qx + q.qw - 7;
          const py = qi === 0 ? q.qy + 1 : q.qy + q.qh - 6;
          fillRect(cells, w, px, py, 6, 5, WATER);
          props.push({ kind: 'castle_bonsai_pine', x: qi === 0 ? px + 7 : px - 2, y: py + 2 });
        }
        // Doors + backlit shoji windows right on the 1-tile shared cross wall!
        if (q.dxE) {
          addDoorUnique(cells, w, doors, q.dxE, q.dyE, true, doorKind);
          cells[(q.dyE - 3) * w + q.dxE] = SHOJI; cells[(q.dyE - 2) * w + q.dxE] = SHOJI;
          cells[(q.dyE + 2) * w + q.dxE] = SHOJI; cells[(q.dyE + 3) * w + q.dxE] = SHOJI;
        }
        if (q.dxW) {
          addDoorUnique(cells, w, doors, q.dxW, q.dyW, true, doorKind);
          cells[(q.dyW - 3) * w + q.dxW] = SHOJI; cells[(q.dyW - 2) * w + q.dxW] = SHOJI;
          cells[(q.dyW + 2) * w + q.dxW] = SHOJI; cells[(q.dyW + 3) * w + q.dxW] = SHOJI;
        }
        if (q.dxS) {
          addDoorUnique(cells, w, doors, q.dxS, q.dyS, false, 'castle');
          cells[q.dyS * w + (q.dxS - 3)] = SHOJI; cells[q.dyS * w + (q.dxS - 2)] = SHOJI;
          cells[q.dyS * w + (q.dxS + 2)] = SHOJI; cells[q.dyS * w + (q.dxS + 3)] = SHOJI;
        }
        if (q.dxN) {
          addDoorUnique(cells, w, doors, q.dxN, q.dyN, false, 'castle');
          cells[q.dyN * w + (q.dxN - 3)] = SHOJI; cells[q.dyN * w + (q.dxN - 2)] = SHOJI;
          cells[q.dyN * w + (q.dxN + 2)] = SHOJI; cells[q.dyN * w + (q.dxN + 3)] = SHOJI;
        }
        const mcx = q.qx + Math.floor(q.qw / 2), mcy = q.qy + Math.floor(q.qh / 2);
        if (qi === 0) {
          props.push({ kind: 'sengoku_armor_stand', x: mcx - 3, y: mcy });
          props.push({ kind: 'samurai_weapon_rack', x: mcx + 3, y: mcy });
          props.push({ kind: 'onibi_brazier_karma', x: mcx, y: mcy + 3, light: 'karma' });
        } else if (qi === 1) {
          props.push({ kind: 'gold_byobu_screen', x: mcx, y: mcy - 3 });
          props.push({ kind: 'ayame_sword_stand', x: mcx, y: mcy + 1 });
          props.push({ kind: 'onibi_brazier_shiranui', x: mcx - 4, y: mcy + 2, light: 'shiranui' });
        } else if (qi === 2) {
          props.push({ kind: 'war_drum_taiko', x: mcx, y: mcy });
          props.push({ kind: 'hyakki_nobori_banner', x: mcx - 4, y: mcy - 2 });
          props.push({ kind: 'hyakki_nobori_banner', x: mcx + 4, y: mcy - 2 });
        } else {
          props.push({ kind: 'lacquer_treasure_chest', x: mcx - 3, y: mcy - 1 });
          props.push({ kind: 'lacquer_treasure_chest', x: mcx + 3, y: mcy - 1 });
          props.push({ kind: 'poyoyo_lantern_statue', x: mcx, y: mcy + 2 });
        }
      });

      // Clean Tatami Ceremonial Cross Plaza right inside the 7x7 intersection!
      fillRect(cells, w, cx - 3, cy - 3, 7, 7, TATAMI);
      fillRect(cells, w, cx - 1, cy - 3, 3, 7, CARPET);
      fillRect(cells, w, cx - 3, cy - 1, 7, 3, CARPET);

      // Central Cross Warlord Dais!
      props.push({ kind: 'shogun_floor_crest', x: cx, y: cy, flat: true });
      for (const [bx, by, k] of [[-3, -3, 'karma'], [3, -3, 'shiranui'], [-3, 3, 'shiranui'], [3, 3, 'karma']]) {
        props.push({ kind: `onibi_brazier_${k}`, x: cx + bx, y: cy + by, light: k });
      }
      if (is2F) {
        props.push({ kind: 'ayame_statue_default', x: cx - 5, y: cy - 2 });
        props.push({ kind: 'ayame_statue_kimono', x: cx + 5, y: cy - 2 });
        tombGate = { x: cx, y: 6 };
        props.push({ kind: 'tomb_crypt_gate', x: cx, y: 6, light: 'shiranui' });
      } else {
        props.push({ kind: 'poyoyo_lantern_statue', x: cx - 5, y: cy - 2 });
        props.push({ kind: 'poyoyo_lantern_statue', x: cx + 5, y: cy - 2 });
      }
      props.push({ kind: 'castle_lantern_stone', x: 10, y: cy - 2, light: 'amber' });
      props.push({ kind: 'castle_lantern_stone', x: w - 11, y: cy - 2, light: 'amber' });

      upstairs = { x: 6, y: cy };
      downstairs = { x: w - 7, y: cy };
      focus = { x: cx, y: cy, w: 24, h: 18 };
    } else {
      // DCSS layout_vaults_omnigrid: Authentic 3x3 symmetrical Sengoku Castle District Grid (9 grand interconnected halls!)
      const colW = 19, rowH = 14;
      const ox = 4, oy = 3;
      const rooms = [];
      for (let gy = 0; gy < 3; gy++) {
        for (let gx = 0; gx < 3; gx++) {
          const rx = ox + gx * (colW + 1);
          const ry = oy + gy * (rowH + 1);
          const isCenter = gx === 1 && gy === 1;
          const isCorner = (gx !== 1 && gy !== 1);
          const fl = isCenter ? TATAMI : (isCorner ? PLAZA : FLOOR);
          fillRect(cells, w, rx, ry, colW, rowH, fl);
          if (isCenter) {
            fillRect(cells, w, rx + 2, ry + 2, colW - 4, rowH - 4, TATAMI);
            fillRect(cells, w, rx + Math.floor(colW / 2) - 1, ry, 3, rowH, CARPET);
            fillRect(cells, w, rx, ry + Math.floor(rowH / 2) - 1, colW, 3, CARPET);
          } else if (gx === 1 || gy === 1) {
            fillRect(cells, w, rx + 3, ry + 2, colW - 6, rowH - 4, TATAMI);
          }
          rooms.push({ gx, gy, rx, ry, rw: colW, rh: rowH, cx: rx + Math.floor(colW / 2), cy: ry + Math.floor(rowH / 2) });
        }
      }
      // Connect adjacent grid rooms via castle/fusuma doors + flanking seamless backlit shoji viewing panels!
      for (let gy = 0; gy < 3; gy++) {
        for (let gx = 0; gx < 3; gx++) {
          const rx = ox + gx * (colW + 1);
          const ry = oy + gy * (rowH + 1);
          if (gx < 2) {
            const wx = rx + colW;
            const my = ry + Math.floor(rowH / 2);
            addDoorUnique(cells, w, doors, wx, my, true, (gx === 0 && gy === 1) || (gx === 1 && gy === 1) ? 'castle' : doorKind);
            cells[(my - 3) * w + wx] = SHOJI; cells[(my - 2) * w + wx] = SHOJI;
            cells[(my + 2) * w + wx] = SHOJI; cells[(my + 3) * w + wx] = SHOJI;
          }
          if (gy < 2) {
            const wy = ry + rowH;
            const mx = rx + Math.floor(colW / 2);
            addDoorUnique(cells, w, doors, mx, wy, false, (gy === 0 && gx === 1) || (gy === 1 && gx === 1) ? 'castle' : doorKind);
            cells[wy * w + (mx - 3)] = SHOJI; cells[wy * w + (mx - 2)] = SHOJI;
            cells[wy * w + (mx + 2)] = SHOJI; cells[wy * w + (mx + 3)] = SHOJI;
          }
        }
      }

      // Furnish all 9 Sengoku castle chambers with distinct thematic identity!
      for (const rm of rooms) {
        const { gx, gy, cx, cy } = rm;
        if (gx === 1 && gy === 1) {
          // Center Grand Honmaru Shogunate Audience Hall!
          props.push({ kind: 'shogun_floor_crest', x: cx, y: cy, flat: true });
          props.push({ kind: 'ayame_statue_default', x: cx - 4, y: cy - 3 });
          props.push({ kind: 'ayame_statue_kimono', x: cx + 4, y: cy - 3 });
          props.push({ kind: 'ayame_sword_stand', x: cx, y: cy - 4 });
          props.push({ kind: 'onibi_brazier_karma', x: cx - 5, y: cy + 3, light: 'karma' });
          props.push({ kind: 'onibi_brazier_shiranui', x: cx + 5, y: cy + 3, light: 'shiranui' });
          props.push({ kind: 'hyakki_nobori_banner', x: cx - 7, y: cy - 4 });
          props.push({ kind: 'hyakki_nobori_banner', x: cx + 7, y: cy - 4 });
        } else if (gx === 0 && gy === 0) {
          // NW Koi-Moat Garden Courtyard
          fillRect(cells, w, rm.rx + 2, rm.ry + 2, 6, 5, WATER);
          props.push({ kind: 'castle_bonsai_pine', x: cx + 3, y: cy - 2 });
          props.push({ kind: 'castle_lantern_stone', x: cx + 4, y: cy + 3, light: 'amber' });
        } else if (gx === 2 && gy === 0) {
          // NE Gold Byobu Diplomatic Chamber
          props.push({ kind: 'gold_byobu_screen', x: cx, y: cy - 3 });
          props.push({ kind: 'lacquer_treasure_chest', x: cx - 4, y: cy + 2 });
          props.push({ kind: 'poyoyo_lantern_statue', x: cx + 4, y: cy + 2 });
        } else if (gx === 0 && gy === 2) {
          // SW Samurai Armory
          props.push({ kind: 'sengoku_armor_stand', x: cx - 4, y: cy - 2 });
          props.push({ kind: 'sengoku_armor_stand', x: cx + 4, y: cy - 2 });
          props.push({ kind: 'samurai_weapon_rack', x: cx, y: cy + 2 });
        } else if (gx === 2 && gy === 2) {
          // SE War Drum Garrison
          props.push({ kind: 'war_drum_taiko', x: cx, y: cy });
          props.push({ kind: 'hyakki_nobori_banner', x: cx - 5, y: cy - 2 });
          props.push({ kind: 'hyakki_nobori_banner', x: cx + 5, y: cy - 2 });
        } else if (gx === 1 && gy === 0) {
          // North Gatehouse / 2F Tomb Descent Chamber!
          if (is2F) {
            tombGate = { x: cx, y: rm.ry + 3 };
            props.push({ kind: 'tomb_crypt_gate', x: cx, y: rm.ry + 3, light: 'shiranui' });
          } else {
            props.push({ kind: 'gold_byobu_screen', x: cx, y: rm.ry + 3 });
          }
          props.push({ kind: 'onibi_brazier_karma', x: cx - 5, y: cy + 1, light: 'karma' });
          props.push({ kind: 'onibi_brazier_shiranui', x: cx + 5, y: cy + 1, light: 'shiranui' });
        } else {
          // West, East, South Barracks
          props.push({ kind: 'samurai_weapon_rack', x: cx - 4, y: cy - 2 });
          props.push({ kind: 'lacquer_treasure_chest', x: cx + 4, y: cy + 2 });
          props.push({ kind: 'castle_lantern_stone', x: cx, y: cy + 3, light: 'amber' });
        }
      }

      upstairs = { x: rooms[3].cx, y: rooms[3].cy };
      downstairs = { x: rooms[5].cx, y: rooms[5].cy };
      focus = { x: rooms[4].cx, y: rooms[4].cy, w: 22, h: 16 };
    }

    return { upstairs: [upstairs], downstairs, tombGate, focus, runePos: null, runeQuad: -1 };
  }

  // =========================================================================
  // 3F: Authentic DCSS Vaults:$ (vaults_vault 66x54 — Central Drop + 4 Quadrants!)
  // =========================================================================
  function stamp3FQuadrant(cells, w, qx, qy, qw, qh, style, isRuneQuad, props, wallProps, doors) {
    const cx = qx + Math.floor(qw / 2);
    const cy = qy + Math.floor(qh / 2);

    if (style === 'classical_cross') {
      // Authentic DCSS vaults_end_classical_cross: Concentric Tenshukaku Castle Keep + 4 cardinal doors + shoji observation bays!
      fillRect(cells, w, qx, qy, qw, qh, WALL);
      fillRect(cells, w, qx + 1, qy + 1, qw - 2, qh - 2, PLAZA);
      // 4 outer cardinal entrances with gold-leaf fusuma doors + flanking seamless shoji windows!
      addDoorUnique(cells, w, doors, cx, qy, false, 'fusuma');
      addDoorUnique(cells, w, doors, cx, qy + qh - 1, false, 'fusuma');
      addDoorUnique(cells, w, doors, qx, cy, true, 'fusuma');
      addDoorUnique(cells, w, doors, qx + qw - 1, cy, true, 'fusuma');
      for (const dx of [-5, -4, 4, 5]) {
        cells[qy * w + (cx + dx)] = SHOJI;
        cells[(qy + qh - 1) * w + (cx + dx)] = SHOJI;
      }
      for (const dy of [-4, -3, 3, 4]) {
        cells[(cy + dy) * w + qx] = SHOJI;
        cells[(cy + dy) * w + (qx + qw - 1)] = SHOJI;
      }
      // Inner fortified sanctum box (15x11)
      const ix = cx - 7, iy = cy - 5, iw = 15, ih = 11;
      fillRect(cells, w, ix, iy, iw, ih, WALL);
      fillRect(cells, w, ix + 1, iy + 1, iw - 2, ih - 2, TATAMI);
      fillRect(cells, w, cx - 1, iy + 1, 3, ih - 2, CARPET);
      fillRect(cells, w, ix + 1, cy - 1, iw - 2, 3, CARPET);
      addDoorUnique(cells, w, doors, cx, iy, false, 'castle');
      addDoorUnique(cells, w, doors, cx, iy + ih - 1, false, 'castle');
      addDoorUnique(cells, w, doors, ix, cy, true, 'castle');
      addDoorUnique(cells, w, doors, ix + iw - 1, cy, true, 'castle');
      // Seamless backlit shoji windows on inner sanctum too!
      cells[iy * w + (cx - 3)] = SHOJI; cells[iy * w + (cx + 3)] = SHOJI;
      cells[(iy + ih - 1) * w + (cx - 3)] = SHOJI; cells[(iy + ih - 1) * w + (cx + 3)] = SHOJI;
      // Outer corner garrison banners & armor
      props.push({ kind: 'sengoku_armor_stand', x: qx + 2, y: qy + 2 });
      props.push({ kind: 'sengoku_armor_stand', x: qx + qw - 3, y: qy + 2 });
      props.push({ kind: 'samurai_weapon_rack', x: qx + 2, y: qy + qh - 3 });
      props.push({ kind: 'samurai_weapon_rack', x: qx + qw - 3, y: qy + qh - 3 });
      wallProps.push({ kind: 'oni_mask_wall', x: cx - 2, y: qy });
      wallProps.push({ kind: 'oni_mask_wall', x: cx + 2, y: qy });
    } else if (style === 'classical_diamond') {
      // Authentic DCSS vaults_end_classical_diamond: Sengoku fortress grid-pillar labyrinth surrounding a Tatami central keep!
      fillRect(cells, w, qx, qy, qw, qh, PLAZA);
      // Outer diamond-frame fortress perimeter with wide cardinal gates
      for (let x = qx + 2; x < qx + qw - 2; x++) {
        if (Math.abs(x - cx) > 1) {
          cells[qy * w + x] = (Math.abs(x - cx) === 4 || Math.abs(x - cx) === 5) ? SHOJI : WALL;
          cells[(qy + qh - 1) * w + x] = (Math.abs(x - cx) === 4 || Math.abs(x - cx) === 5) ? SHOJI : WALL;
        }
      }
      for (let y = qy + 2; y < qy + qh - 2; y++) {
        if (Math.abs(y - cy) > 1) {
          cells[y * w + qx] = (Math.abs(y - cy) === 3 || Math.abs(y - cy) === 4) ? SHOJI : WALL;
          cells[y * w + (qx + qw - 1)] = (Math.abs(y - cy) === 3 || Math.abs(y - cy) === 4) ? SHOJI : WALL;
        }
      }
      // Checkerboard defensive castle pillars (authentic Vaults:5 classical_diamond chokepoint grid!)
      for (let py = qy + 3; py <= qy + qh - 4; py += 3) {
        for (let px = qx + 3; px <= qx + qw - 4; px += 4) {
          if (Math.abs(px - cx) <= 5 && Math.abs(py - cy) <= 3) continue;
          cells[py * w + px] = WALL;
        }
      }
      // Central tatami sanctum platform
      fillRect(cells, w, cx - 5, cy - 3, 11, 7, TATAMI);
      fillRect(cells, w, cx - 1, cy - 3, 3, 7, CARPET);
      fillRect(cells, w, cx - 5, cy - 1, 11, 3, CARPET);
      props.push({ kind: 'hyakki_nobori_banner', x: cx - 6, y: cy - 4 });
      props.push({ kind: 'hyakki_nobori_banner', x: cx + 6, y: cy - 4 });
      props.push({ kind: 'castle_lantern_stone', x: cx - 6, y: cy + 4, light: 'amber' });
      props.push({ kind: 'castle_lantern_stone', x: cx + 6, y: cy + 4, light: 'amber' });
    } else {
      // moat_citadel: Sengoku Inner Castle Moat Island Keep crossed by 4 vermilion taiko bridges!
      fillRect(cells, w, qx, qy, qw, qh, FLOOR);
      fillRect(cells, w, qx + 1, qy + 1, qw - 2, qh - 2, WATER);
      // 4 cardinal vermilion bridges crossing the quadrant moat!
      fillRect(cells, w, cx - 1, qy + 1, 3, qh - 2, BRIDGE);
      fillRect(cells, w, qx + 1, cy - 1, qw - 2, 3, BRIDGE);
      // Fortified island Tenshukaku shrine keep (17x11)
      const ix = cx - 8, iy = cy - 5, iw = 17, ih = 11;
      fillRect(cells, w, ix, iy, iw, ih, WALL);
      fillRect(cells, w, ix + 1, iy + 1, iw - 2, ih - 2, TATAMI);
      fillRect(cells, w, cx - 1, iy + 1, 3, ih - 2, CARPET);
      fillRect(cells, w, ix + 1, cy - 1, iw - 2, 3, CARPET);
      addDoorUnique(cells, w, doors, cx, iy, false, 'fusuma');
      addDoorUnique(cells, w, doors, cx, iy + ih - 1, false, 'fusuma');
      addDoorUnique(cells, w, doors, ix, cy, true, 'fusuma');
      addDoorUnique(cells, w, doors, ix + iw - 1, cy, true, 'fusuma');
      for (const dx of [-4, -3, 3, 4]) {
        cells[iy * w + (cx + dx)] = SHOJI;
        cells[(iy + ih - 1) * w + (cx + dx)] = SHOJI;
      }
      // Dry Ishigaki stone corner garden piers protruding into the 4 moat corners so pines & lanterns sit on solid stone!
      fillRect(cells, w, qx + 1, qy + 1, 2, 2, FLOOR);
      fillRect(cells, w, qx + qw - 3, qy + 1, 2, 2, FLOOR);
      fillRect(cells, w, qx + 1, qy + qh - 3, 2, 2, FLOOR);
      fillRect(cells, w, qx + qw - 3, qy + qh - 3, 2, 2, FLOOR);
      props.push({ kind: 'castle_bonsai_pine', x: qx + 1, y: qy + 1 });
      props.push({ kind: 'castle_bonsai_pine', x: qx + qw - 2, y: qy + 1 });
      props.push({ kind: 'castle_lantern_stone', x: qx + 1, y: qy + qh - 2, light: 'amber' });
      props.push({ kind: 'castle_lantern_stone', x: qx + qw - 2, y: qy + qh - 2, light: 'amber' });
    }

    // Center Sanctum Focal Props: RUNE QUADRANT vs WARLORD TREASURY/ARMORY QUADRANTS!
    if (isRuneQuad) {
      props.push({ kind: 'hyakki_rune_shrine', x: cx, y: cy, light: 'rune', anchor: 'rune' });
      props.push({ kind: 'ayame_statue_default', x: cx - 3, y: cy });
      props.push({ kind: 'ayame_statue_kimono', x: cx + 3, y: cy });
      props.push({ kind: 'ayame_sword_stand', x: cx, y: cy - 3 });
      props.push({ kind: 'poyoyo_lantern_statue', x: cx - 4, y: cy + 3 });
      props.push({ kind: 'poyoyo_lantern_statue', x: cx + 4, y: cy + 3 });
      props.push({ kind: 'onibi_brazier_karma', x: cx - 3, y: cy - 3, light: 'karma' });
      props.push({ kind: 'onibi_brazier_shiranui', x: cx + 3, y: cy - 3, light: 'shiranui' });
      props.push({ kind: 'gold_byobu_screen', x: cx, y: cy + 3 });
    } else {
      props.push({ kind: 'lacquer_treasure_chest', x: cx, y: cy });
      props.push({ kind: 'sengoku_armor_stand', x: cx - 3, y: cy - 2 });
      props.push({ kind: 'sengoku_armor_stand', x: cx + 3, y: cy - 2 });
      props.push({ kind: 'war_drum_taiko', x: cx, y: cy - 3 });
      props.push({ kind: 'lacquer_treasure_chest', x: cx - 3, y: cy + 2 });
      props.push({ kind: 'lacquer_treasure_chest', x: cx + 3, y: cy + 2 });
      props.push({ kind: 'onibi_brazier_karma', x: cx - 5, y: cy, light: 'karma' });
      props.push({ kind: 'onibi_brazier_shiranui', x: cx + 5, y: cy, light: 'shiranui' });
    }
    return { cx, cy };
  }

  function build3FVaultsEnd(cells, w, h, arch, rng, props, wallProps, doors) {
    // 66x54 Authentic DCSS Vaults:$ (vaults.des:472-569)!
    cells.fill(WALL);
    // Open interior patrol perimeter + grand cross avenues (2-tile outer fortress border wall!)
    fillRect(cells, w, 2, 2, w - 4, h - 4, FLOOR);
    // Grand N-S and E-W ceremonial royal crimson carpet cross boulevards!
    const midX = 33, midY = 27;
    fillRect(cells, w, midX - 2, 3, 4, h - 6, CARPET);
    fillRect(cells, w, 3, midY - 2, w - 6, 4, CARPET);

    // 4 Colossal Corner Fortress Quadrants (25x19 each, symmetric around central ambush plaza!)
    const quadSpecs = [
      { id: 'NW', qx: 4, qy: 4, qw: 25, qh: 19 },
      { id: 'NE', qx: 37, qy: 4, qw: 25, qh: 19 },
      { id: 'SW', qx: 4, qy: 31, qw: 25, qh: 19 },
      { id: 'SE', qx: 37, qy: 31, qw: 25, qh: 19 },
    ];
    const runeQuad = Math.floor(rng() * 4);
    const pool = ['classical_cross', 'classical_diamond', 'moat_citadel'];
    const quadCenters = [];

    quadSpecs.forEach((qs, idx) => {
      const qStyle = arch === 'mixed'
        ? (idx === runeQuad ? 'classical_cross' : pool[(idx + Math.floor(rng() * 3)) % pool.length])
        : arch;
      const c = stamp3FQuadrant(cells, w, qs.qx, qs.qy, qs.qw, qs.qh, qStyle, idx === runeQuad, props, wallProps, doors);
      quadCenters.push({ ...c, id: qs.id, style: qStyle, isRune: idx === runeQuad });
    });

    // DEAD CENTER WELCOME-PARTY DROP PLAZA (DCSS Vaults:5 iconic 3-stair central siege!)
    fillRect(cells, w, midX - 5, midY - 4, 10, 8, TATAMI);
    fillRect(cells, w, midX - 3, midY - 3, 6, 6, CARPET);
    // 4 Vault-Warden ambush gate pillars flanking the 4 corners of the drop plaza!
    for (const [px, py] of [[midX - 5, midY - 4], [midX + 4, midY - 4], [midX - 5, midY + 3], [midX + 4, midY + 3]]) {
      cells[py * w + px] = WALL;
    }
    props.push({ kind: 'shogun_floor_crest', x: midX, y: midY, flat: true });
    props.push({ kind: 'onibi_brazier_karma', x: midX - 4, y: midY - 3, light: 'karma' });
    props.push({ kind: 'onibi_brazier_shiranui', x: midX + 3, y: midY - 3, light: 'shiranui' });
    props.push({ kind: 'onibi_brazier_shiranui', x: midX - 4, y: midY + 2, light: 'shiranui' });
    props.push({ kind: 'onibi_brazier_karma', x: midX + 3, y: midY + 2, light: 'karma' });
    props.push({ kind: 'poyoyo_lantern_statue', x: midX - 6, y: midY - 2 });
    props.push({ kind: 'poyoyo_lantern_statue', x: midX + 5, y: midY - 2 });
    props.push({ kind: 'hyakki_nobori_banner', x: midX - 6, y: midY + 2 });
    props.push({ kind: 'hyakki_nobori_banner', x: midX + 5, y: midY + 2 });
    props.push({ kind: 'war_drum_taiko', x: midX, y: midY - 6 });
    props.push({ kind: 'war_drum_taiko', x: midX, y: midY + 5 });

    // Outer perimeter avenue castle lanterns (marking the 4 cardinal approach sightlines!)
    for (const [lx, ly] of [[3, 3], [w - 4, 3], [3, h - 4], [w - 4, h - 4], [midX - 3, 3], [midX + 2, h - 4]]) {
      props.push({ kind: 'castle_lantern_stone', x: lx, y: ly, light: 'amber' });
    }

    // Authentic DCSS Vaults:5 triple escape staircases at the exact central drop point!
    const upstairs = [
      { x: midX - 1, y: midY - 1 },
      { x: midX + 1, y: midY - 1 },
      { x: midX, y: midY + 1 },
    ];
    const runeCenter = quadCenters[runeQuad];
    return {
      upstairs,
      downstairs: null,
      tombGate: null,
      focus: { x: midX, y: midY, w: 22, h: 18 },
      runePos: { x: runeCenter.cx, y: runeCenter.cy },
      runeQuad,
      quadCenters,
    };
  }

  function generate(seed, floor = 1, forceArchetype = null) {
    const is3F = floor === 3;
    const w = is3F ? 66 : 68;
    const h = is3F ? 54 : 52;
    const rng = makeRng(`${seed}:hyakki-vaults:F${floor}`);
    const cells = new Uint8Array(w * h).fill(WALL);
    const props = [];
    const wallProps = [];
    const doors = [];

    const archList = is3F ? ARCHETYPES_3F : ARCHETYPES_12F;
    const archetype = (forceArchetype && archList.includes(forceArchetype))
      ? forceArchetype
      : (is3F ? 'mixed' : archList[Math.floor(rng() * archList.length)]);

    const res = is3F
      ? build3FVaultsEnd(cells, w, h, archetype, rng, props, wallProps, doors)
      : build12F(cells, w, h, floor, archetype, rng, props, wallProps, doors);

    // Strict BFS reachability check from primary upstairs (<) to all critical objectives!
    const dist = bfs(cells, w, h, res.upstairs[0]);
    const goals = [];
    if (res.downstairs) goals.push(res.downstairs);
    if (res.tombGate) goals.push({ x: res.tombGate.x, y: res.tombGate.y + 1 });
    if (res.runePos) goals.push({ x: res.runePos.x, y: res.runePos.y + 1 });
    if (res.quadCenters) {
      for (const qc of res.quadCenters) goals.push({ x: qc.cx, y: qc.cy + 1 });
    }
    const valid = goals.every(g => g.x >= 0 && g.y >= 0 && g.x < w && g.y < h && dist[g.y * w + g.x] >= 0);

    return {
      seed, floor, w, h, cells, props, wallProps, doors,
      upstairs: res.upstairs,
      downstairs: res.downstairs,
      tombGate: res.tombGate,
      focus: res.focus,
      runePos: res.runePos,
      runeQuad: res.runeQuad,
      quadCenters: res.quadCenters || [],
      archetype,
      valid,
    };
  }

  return {
    WALL, FLOOR, PLAZA, TATAMI, CARPET, WATER, SHOJI, DOOR, BRIDGE,
    isSolid, isWalkable, ARCHETYPES_12F, ARCHETYPES_3F, generate,
  };
})();
window.HoloHyakki = HoloHyakki;
