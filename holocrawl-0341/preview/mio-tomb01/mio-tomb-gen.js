// Ookami Mio's Yomi Ancient Tomb 1-3F Generator (DCSS 0.34.1 Crypt + Tomb Combined · 1 Rune · Golden Rune)
//   1F: 황천 고분 외곽 납골당 (Authentic DCSS Tomb:1 + Crypt: monumental Kofun tumulus, south sarcophagus procession, 5-gate entry)
//   2F: 봉인된 황천 매복 석실 (Authentic DCSS Tomb:2 + Crypt:$: 10 perimeter crypt burial vaults encircling central ambush sanctum)
//   3F: 황천 대고분 최심부 (Authentic DCSS Tomb:3 / Tomb:$ 58x48: keyhole Kofun dome + twin stepped diagonal treasure wings + Golden Rune!)
const HoloMioTomb = (() => {
  const WALL = 0;
  const FLOOR = 1;   // Ancient weathered blue-slate basalt burial flagstones
  const PLAZA = 2;   // Carved dark obsidian-bronze ceremonial stone slabs
  const CARPET = 3;  // Sacred Shinto crimson-gold ritual runner
  const WATER = 4;   // Underworld Sanzu Spirit River (HoloWater starwater)
  const SEAL = 5;    // Seamless backlit ghostly jade-ofuda spirit barrier wall
  const DOOR = 6;    // Ancient bronze-banded crypt gate or obsidian-gold tomb gate
  const BRIDGE = 7;  // Weathered Kofun stone bridge over Sanzu River

  const ARCHETYPES_1F = ['crypt_procession', 'layered_kofun', 'catacomb_wings'];
  const ARCHETYPES_2F = ['ambush_pillars', 'ambush_arcs', 'ambush_sanzu'];
  const ARCHETYPES_3F = ['tomb_classic', 'tomb_curves', 'tomb_layered'];

  function makeRng(seedStr) {
    let h = 2166136261 >>> 0;
    const s = String(seedStr || 'mio-01');
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
    let a = (h || 1) >>> 0;
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function isSolid(t) { return t === WALL || t === SEAL; }
  function isWalkable(t) { return t === FLOOR || t === PLAZA || t === CARPET || t === DOOR || t === BRIDGE; }

  function fillRect(cells, w, x0, y0, rw, rh, val) {
    for (let y = y0; y < y0 + rh; y++) {
      for (let x = x0; x < x0 + rw; x++) {
        cells[y * w + x] = val;
      }
    }
  }

  function addDoor(cells, w, doors, x, y, vert, kind = 'crypt') {
    cells[y * w + x] = DOOR;
    if (!doors.some(d => d.x === x && d.y === y)) {
      doors.push({ x, y, vert, kind, open: false });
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

  // =========================================================================
  // 1F: Authentic DCSS Tomb:1 + Crypt (66x52) — Kofun Enclosure & Sarcophagus Procession!
  // =========================================================================
  function build1F(cells, w, h, arch, rng, props, wallProps, doors) {
    cells.fill(WALL);
    const cx = 33; // symmetric center x

    // Outer ancient Kofun courtyard (x=3..62, y=3..48)
    fillRect(cells, w, 3, 3, w - 6, h - 6, FLOOR);

    // Monumental Central Kofun Tumulus Enclosure (x=11..55, y=8..34 -> outer wall at x=11,55 and y=8,34!)
    const ex = 11, ey = 8, ew = 45, eh = 27;
    fillRect(cells, w, ex, ey, ew, eh, WALL);
    fillRect(cells, w, ex + 1, ey + 1, ew - 2, eh - 2, PLAZA);

    // Iconic DCSS Tomb:1 South Sarcophagus Procession Hall (x=28..38, y=35..44) leading straight to the gated Kofun entrance!
    fillRect(cells, w, cx - 5, 35, 11, 10, WALL);
    fillRect(cells, w, cx - 4, 35, 9, 10, PLAZA);
    fillRect(cells, w, cx - 1, 34, 3, 13, CARPET);
    // Flanking translucent spirit-ofuda observation walls on procession hall side walls!
    for (const sy of [37, 38, 41, 42]) {
      cells[sy * w + (cx - 5)] = SEAL;
      cells[sy * w + (cx + 5)] = SEAL;
    }

    // Iconic DCSS Tomb:1 5-Gate Sealed Entrance (y=34 -> 3 grand crypt gates + 2 backlit ofuda seals between!)
    addDoor(cells, w, doors, cx - 2, 34, false, 'crypt');
    addDoor(cells, w, doors, cx, 34, false, 'crypt');
    addDoor(cells, w, doors, cx + 2, 34, false, 'crypt');
    cells[34 * w + (cx - 3)] = SEAL;
    cells[34 * w + (cx + 3)] = SEAL;
    // Also add symmetrical flanking Kofun side inspection seal windows on the outer enclosure south wall
    for (const sx of [16, 17, 22, 23, 43, 44, 49, 50]) {
      cells[34 * w + sx] = SEAL;
    }
    wallProps.push({ kind: 'yomi_wall_talisman', x: cx - 1, y: 34 });
    wallProps.push({ kind: 'yomi_wall_talisman', x: cx + 1, y: 34 });

    // South Forecourt & Sarcophagus Procession Props!
    props.push({ kind: 'ancient_torii_marker', x: cx, y: 44 });
    props.push({ kind: 'hatotaurus_sphinx', x: cx - 3, y: 43 });
    props.push({ kind: 'hatotaurus_sphinx', x: cx + 3, y: 43 });
    props.push({ kind: 'yomi_sarcophagus', x: cx - 3, y: 37 });
    props.push({ kind: 'yomi_sarcophagus_open', x: cx + 3, y: 37 });
    props.push({ kind: 'yomi_sarcophagus_open', x: cx - 3, y: 40 });
    props.push({ kind: 'yomi_sarcophagus', x: cx + 3, y: 40 });
    props.push({ kind: 'spirit_brazier_jade', x: cx - 2, y: 35, light: 'jade' });
    props.push({ kind: 'spirit_brazier_amber', x: cx + 2, y: 35, light: 'amber' });
    props.push({ kind: 'curse_seal_trap', x: cx, y: 38, flat: true });
    props.push({ kind: 'curse_seal_trap', x: cx, y: 41, flat: true });

    // Outer courtyard withered sacred trees, sealing monoliths & stone crypt coffins!
    for (const [tx, ty] of [[6, 6], [59, 6], [6, 45], [59, 45]]) {
      props.push({ kind: 'withered_shrine_tree', x: tx, y: ty });
    }
    for (const [px, py] of [[7, 21], [58, 21], [20, 44], [46, 44]]) {
      props.push({ kind: 'ofuda_talisman_pillar', x: px, y: py });
    }
    props.push({ kind: 'spirit_brazier_jade', x: 24, y: 45, light: 'jade' });
    props.push({ kind: 'spirit_brazier_amber', x: 42, y: 45, light: 'amber' });

    // Inner Kofun Sanctum (x=12..54, y=9..33) — 3 authentic DCSS Tomb:1 / Crypt center archetypes!
    const icx = cx, icy = 21;
    let downstairs = { x: cx, y: 12 };
    const extraGoals = [{ x: icx, y: icy }];

    if (arch === 'crypt_procession') {
      // Symmetrical triple-aisle Crypt sarcophagus gallery + central Mio Tarot Sanctum!
      fillRect(cells, w, cx - 2, 10, 5, 24, CARPET);
      fillRect(cells, w, 14, icy - 1, 39, 3, CARPET);
      // Two colonnade burial wing walls with 1-tile doorways & glowing ofuda observation screens!
      for (const wx of [22, 44]) {
        for (let y = 11; y <= 31; y++) {
          if (y === 15 || y === icy || y === 27) {
            addDoor(cells, w, doors, wx, y, true, 'crypt');
          } else if (y === 13 || y === 17 || y === 25 || y === 29) {
            cells[y * w + wx] = SEAL;
          } else {
            cells[y * w + wx] = WALL;
          }
        }
      }
      props.push({ kind: 'mio_tarot_floor_crest', x: icx, y: icy, flat: true });
      props.push({ kind: 'mio_tarot_altar', x: icx, y: icy - 4 });
      props.push({ kind: 'miofa_spirit_statue', x: icx - 4, y: icy - 4 });
      props.push({ kind: 'miofa_spirit_statue', x: icx + 4, y: icy - 4 });
      props.push({ kind: 'spirit_brazier_jade', x: icx - 4, y: icy + 3, light: 'jade' });
      props.push({ kind: 'spirit_brazier_amber', x: icx + 4, y: icy + 3, light: 'amber' });
      props.push({ kind: 'hatotaurus_sphinx', x: icx - 4, y: 12 });
      props.push({ kind: 'hatotaurus_sphinx', x: icx + 4, y: 12 });
      props.push({ kind: 'curse_seal_trap', x: icx - 3, y: icy, flat: true });
      props.push({ kind: 'curse_seal_trap', x: icx + 3, y: icy, flat: true });
      for (const sx of [16, 50]) {
        props.push({ kind: 'yomi_sarcophagus', x: sx, y: 14 });
        props.push({ kind: 'yomi_sarcophagus_open', x: sx, y: 21 });
        props.push({ kind: 'yomi_sarcophagus', x: sx, y: 28 });
        props.push({ kind: 'magatama_pedestal', x: sx, y: 10 });
        props.push({ kind: 'yomi_gold_coffer', x: sx, y: 31 });
        extraGoals.push({ x: sx, y: 16 });
      }
    } else if (arch === 'layered_kofun') {
      // Concentric Kofun island ringed by ghostly underground Sanzu Spirit River + 4 stone bridges!
      fillRect(cells, w, 15, 11, 37, 21, WATER);
      // 4 cardinal ancient stone bridges spanning the Sanzu River
      fillRect(cells, w, icx - 1, 11, 3, 21, BRIDGE);
      fillRect(cells, w, 15, icy - 1, 37, 3, BRIDGE);
      // Dry corner stone piers in the 4 moat corners so trees/pillars sit cleanly on stone!
      for (const [px, py] of [[15, 11], [50, 11], [15, 30], [50, 30]]) {
        fillRect(cells, w, px, py, 2, 2, FLOOR);
      }
      props.push({ kind: 'withered_shrine_tree', x: 15, y: 11 });
      props.push({ kind: 'withered_shrine_tree', x: 51, y: 11 });
      props.push({ kind: 'ofuda_talisman_pillar', x: 15, y: 31 });
      props.push({ kind: 'ofuda_talisman_pillar', x: 51, y: 31 });

      // Inner Fortified Kofun Island Sanctum (x=21..45, y=14..28)
      fillRect(cells, w, 21, 14, 25, 15, WALL);
      fillRect(cells, w, 22, 15, 23, 13, PLAZA);
      fillRect(cells, w, icx - 1, 15, 3, 13, CARPET);
      fillRect(cells, w, 22, icy - 1, 23, 3, CARPET);
      addDoor(cells, w, doors, icx, 14, false, 'crypt');
      addDoor(cells, w, doors, icx, 28, false, 'crypt');
      addDoor(cells, w, doors, 21, icy, true, 'crypt');
      addDoor(cells, w, doors, 45, icy, true, 'crypt');
      for (const ox of [-5, -4, 4, 5]) {
        cells[14 * w + (icx + ox)] = SEAL;
        cells[28 * w + (icx + ox)] = SEAL;
      }
      props.push({ kind: 'mio_tarot_floor_crest', x: icx, y: icy, flat: true });
      props.push({ kind: 'mio_tarot_altar', x: icx, y: icy - 4 });
      props.push({ kind: 'hatotaurus_sphinx', x: icx - 6, y: icy - 3 });
      props.push({ kind: 'hatotaurus_sphinx', x: icx + 6, y: icy - 3 });
      props.push({ kind: 'yomi_sarcophagus', x: icx - 7, y: icy + 3 });
      props.push({ kind: 'yomi_sarcophagus_open', x: icx + 7, y: icy + 3 });
      props.push({ kind: 'spirit_brazier_jade', x: icx - 3, y: icy + 3, light: 'jade' });
      props.push({ kind: 'spirit_brazier_amber', x: icx + 3, y: icy + 3, light: 'amber' });
      downstairs = { x: icx, y: 10 };
    } else {
      // catacomb_wings: 6 vaulted Crypt burial chambers flanking central red-carpeted ritual spine!
      fillRect(cells, w, icx - 2, 10, 5, 24, CARPET);
      const wingX = [12, 39];
      const wingY = [10, 18, 26];
      for (const wx of wingX) {
        const isWest = wx === 12;
        const wallX = isWest ? 27 : 39;
        for (const wy of wingY) {
          fillRect(cells, w, wx, wy, 16, 7, WALL);
          fillRect(cells, w, wx + 1, wy + 1, 14, 5, PLAZA);
          const dy = wy + 3;
          addDoor(cells, w, doors, wallX, dy, true, 'crypt');
          cells[(dy - 1) * w + wallX] = SEAL;
          cells[(dy + 1) * w + wallX] = SEAL;
          const rcx = wx + 8;
          props.push({ kind: wy === 18 ? 'yomi_sarcophagus_open' : 'yomi_sarcophagus', x: rcx, y: dy });
          props.push({ kind: isWest ? 'spirit_brazier_jade' : 'spirit_brazier_amber', x: rcx + (isWest ? -4 : 4), y: dy, light: isWest ? 'jade' : 'amber' });
          extraGoals.push({ x: rcx + (isWest ? 3 : -3), y: dy });
        }
      }
      props.push({ kind: 'mio_tarot_floor_crest', x: icx, y: icy, flat: true });
      props.push({ kind: 'mio_tarot_altar', x: icx, y: 14 });
      props.push({ kind: 'curse_seal_trap', x: icx, y: 26, flat: true });
      downstairs = { x: icx, y: 11 };
    }

    const upstairs = [{ x: cx, y: 46 }];
    return { upstairs, downstairs, focus: { x: icx, y: 26 }, southFocus: { x: cx, y: 39 }, runePos: null, extraGoals };
  }

  // =========================================================================
  // 2F: Authentic DCSS Tomb:2 + Crypt:$ (62x50) — Perimeter Crypt Ring + Central Ambush Sanctum!
  // =========================================================================
  function build2F(cells, w, h, arch, rng, props, wallProps, doors) {
    cells.fill(WALL);
    const cx = 31, cy = 25;

    // 10 Interconnected Perimeter Crypt Burial Chambers sharing exact 1-tile walls!
    // Outer ring bounds: x=3..58, y=3..46
    // Top corridor rooms (y=3..10, south wall at y=11), Bottom rooms (y=39..46, north wall at y=38)
    // West wing (x=3..11, east wall at x=12), East wing (x=50..58, west wall at x=49)
    // Central Ambush Chamber occupies x=13..48, y=12..37 (36x26)!
    fillRect(cells, w, 3, 3, 56, 8, FLOOR);    // North perimeter crypt band
    fillRect(cells, w, 3, 39, 56, 8, FLOOR);   // South perimeter crypt band
    fillRect(cells, w, 3, 11, 9, 28, FLOOR);   // West perimeter crypt wing
    fillRect(cells, w, 50, 11, 9, 28, FLOOR);  // East perimeter crypt wing

    // Partition North & South perimeter crypt bands into 4 distinct burial chambers each (1-tile dividing walls with doors!)
    for (const dx of [16, 31, 45]) {
      for (let y = 3; y <= 10; y++) cells[y * w + dx] = WALL;
      addDoor(cells, w, doors, dx, 7, true, 'crypt');
      for (let y = 39; y <= 46; y++) cells[y * w + dx] = WALL;
      addDoor(cells, w, doors, dx, 42, true, 'crypt');
    }
    // Partition West & East wings horizontally at y=25 with 1-tile gate wall!
    for (let x = 3; x <= 11; x++) cells[25 * w + x] = WALL;
    addDoor(cells, w, doors, 7, 25, false, 'crypt');
    for (let x = 50; x <= 58; x++) cells[25 * w + x] = WALL;
    addDoor(cells, w, doors, 54, 25, false, 'crypt');

    // Central Sealed Ambush Crypt (x=13..48, y=12..37) — 1-tile-thick perimeter wall at y=11, y=38, x=12, x=49!
    fillRect(cells, w, 13, 12, 36, 26, PLAZA);

    // 4 Cardinal Sealed Doors + Flanking Translucent Ofuda Spirit Barriers into Central Ambush Chamber!
    addDoor(cells, w, doors, 23, 11, false, 'crypt');
    addDoor(cells, w, doors, 38, 11, false, 'crypt');
    addDoor(cells, w, doors, 23, 38, false, 'crypt');
    addDoor(cells, w, doors, 38, 38, false, 'crypt');
    addDoor(cells, w, doors, 12, 18, true, 'crypt');
    addDoor(cells, w, doors, 12, 31, true, 'crypt');
    addDoor(cells, w, doors, 49, 18, true, 'crypt');
    addDoor(cells, w, doors, 49, 31, true, 'crypt');

    for (const sx of [19, 20, 26, 27, 34, 35, 41, 42]) {
      cells[11 * w + sx] = SEAL;
      cells[38 * w + sx] = SEAL;
    }
    for (const sy of [15, 16, 21, 22, 28, 29, 34, 35]) {
      cells[sy * w + 12] = SEAL;
      cells[sy * w + 49] = SEAL;
    }

    // Decorate perimeter burial vaults with sarcophagi, curse traps & spirit braziers
    for (const bx of [9, 23, 38, 52]) {
      if (bx === 38) {
        // North-East Descent Vault to 3F: keep stairs centered & flanked by twin spirit braziers!
        props.push({ kind: 'spirit_brazier_jade', x: 35, y: 6, light: 'jade' });
        props.push({ kind: 'spirit_brazier_amber', x: 41, y: 6, light: 'amber' });
      } else {
        props.push({ kind: bx % 2 ? 'yomi_sarcophagus' : 'yomi_sarcophagus_open', x: bx, y: 6 });
      }
      props.push({ kind: bx % 2 ? 'yomi_sarcophagus_open' : 'yomi_sarcophagus', x: bx, y: 43 });
      props.push({ kind: 'curse_seal_trap', x: bx, y: 9, flat: true });
      props.push({ kind: 'curse_seal_trap', x: bx, y: 40, flat: true });
    }
    props.push({ kind: 'spirit_brazier_jade', x: 7, y: 17, light: 'jade' });
    props.push({ kind: 'spirit_brazier_amber', x: 7, y: 32, light: 'amber' });
    props.push({ kind: 'spirit_brazier_amber', x: 54, y: 17, light: 'amber' });
    props.push({ kind: 'spirit_brazier_jade', x: 54, y: 32, light: 'jade' });
    props.push({ kind: 'yomi_gold_coffer', x: 5, y: 14 });
    props.push({ kind: 'yomi_gold_coffer', x: 56, y: 35 });

    // Central Ambush Chamber Interior (3 authentic DCSS Tomb:2 ambush patterns!)
    if (arch === 'ambush_pillars') {
      fillRect(cells, w, cx - 2, 13, 5, 24, CARPET);
      fillRect(cells, w, 14, cy - 1, 34, 3, CARPET);
      // Symmetrical monolith ambush pillars
      for (const [px, py] of [[19, 16], [25, 16], [37, 16], [43, 16], [19, 33], [25, 33], [37, 33], [43, 33], [19, 22], [43, 22], [19, 28], [43, 28]]) {
        cells[py * w + px] = WALL;
      }
      props.push({ kind: 'mio_tarot_floor_crest', x: cx, y: cy, flat: true });
      props.push({ kind: 'mio_statue_default', x: cx - 4, y: cy - 3 });
      props.push({ kind: 'mio_statue_miko', x: cx + 4, y: cy - 3 });
      props.push({ kind: 'mio_tarot_altar', x: cx, y: cy - 4 });
      props.push({ kind: 'hatotaurus_sphinx', x: cx - 7, y: cy });
      props.push({ kind: 'hatotaurus_sphinx', x: cx + 7, y: cy });
      props.push({ kind: 'yomi_sarcophagus_open', x: cx - 5, y: cy + 4 });
      props.push({ kind: 'yomi_sarcophagus_open', x: cx + 5, y: cy + 4 });
      props.push({ kind: 'spirit_brazier_jade', x: cx - 3, y: cy + 3, light: 'jade' });
      props.push({ kind: 'spirit_brazier_amber', x: cx + 3, y: cy + 3, light: 'amber' });
      for (const [tx, ty] of [[cx - 5, cy - 6], [cx + 5, cy - 6], [cx, cy + 5]]) {
        props.push({ kind: 'curse_seal_trap', x: tx, y: ty, flat: true });
      }
    } else if (arch === 'ambush_arcs') {
      // Sweeping curved concentric burial arcs guarding the central Tarot Sanctum!
      fillRect(cells, w, cx - 2, 13, 5, 24, CARPET);
      fillRect(cells, w, 14, cy - 1, 34, 3, CARPET);
      for (let x = 20; x <= 42; x++) {
        if (Math.abs(x - cx) > 2) {
          cells[17 * w + x] = (Math.abs(x - cx) === 5 || Math.abs(x - cx) === 6) ? SEAL : WALL;
          cells[33 * w + x] = (Math.abs(x - cx) === 5 || Math.abs(x - cx) === 6) ? SEAL : WALL;
        }
      }
      for (let y = 18; y <= 32; y++) {
        if (Math.abs(y - cy) > 2) {
          cells[y * w + 20] = WALL;
          cells[y * w + 42] = WALL;
        }
      }
      props.push({ kind: 'mio_tarot_floor_crest', x: cx, y: cy, flat: true });
      props.push({ kind: 'mio_statue_default', x: cx - 5, y: cy - 3 });
      props.push({ kind: 'mio_statue_miko', x: cx + 5, y: cy - 3 });
      props.push({ kind: 'mio_tarot_altar', x: cx, y: cy - 4 });
      props.push({ kind: 'miofa_spirit_statue', x: cx - 5, y: cy + 3 });
      props.push({ kind: 'miofa_spirit_statue', x: cx + 5, y: cy + 3 });
      props.push({ kind: 'spirit_brazier_jade', x: cx - 8, y: cy - 4, light: 'jade' });
      props.push({ kind: 'spirit_brazier_amber', x: cx + 8, y: cy - 4, light: 'amber' });
      props.push({ kind: 'yomi_sarcophagus', x: 16, y: 15 });
      props.push({ kind: 'yomi_sarcophagus_open', x: 46, y: 15 });
      props.push({ kind: 'yomi_sarcophagus_open', x: 16, y: 35 });
      props.push({ kind: 'yomi_sarcophagus', x: 46, y: 35 });
    } else {
      // ambush_sanzu: Underground Sanzu Spirit River moat around a central ambush island platform!
      fillRect(cells, w, 16, 15, 30, 20, WATER);
      fillRect(cells, w, cx - 1, 15, 3, 20, BRIDGE);
      fillRect(cells, w, 16, cy - 1, 30, 3, BRIDGE);
      // Dry stone corner piers for withered shrine trees & monoliths!
      for (const [px, py] of [[16, 15], [44, 15], [16, 33], [44, 33]]) {
        fillRect(cells, w, px, py, 2, 2, FLOOR);
      }
      props.push({ kind: 'withered_shrine_tree', x: 16, y: 15 });
      props.push({ kind: 'withered_shrine_tree', x: 45, y: 15 });
      props.push({ kind: 'ofuda_talisman_pillar', x: 16, y: 34 });
      props.push({ kind: 'ofuda_talisman_pillar', x: 45, y: 34 });
      // Central ambush island sanctum (x=22..40, y=19..31)
      fillRect(cells, w, 22, 19, 19, 13, PLAZA);
      fillRect(cells, w, cx - 1, 19, 3, 13, CARPET);
      fillRect(cells, w, 22, cy - 1, 19, 3, CARPET);
      props.push({ kind: 'mio_tarot_floor_crest', x: cx, y: cy, flat: true });
      props.push({ kind: 'mio_statue_default', x: cx - 4, y: cy - 3 });
      props.push({ kind: 'mio_statue_miko', x: cx + 4, y: cy - 3 });
      props.push({ kind: 'mio_tarot_altar', x: cx, y: cy - 4 });
      props.push({ kind: 'spirit_brazier_jade', x: cx - 5, y: cy + 3, light: 'jade' });
      props.push({ kind: 'spirit_brazier_amber', x: cx + 5, y: cy + 3, light: 'amber' });
      props.push({ kind: 'curse_seal_trap', x: cx, y: cy + 4, flat: true });
    }

    const upstairs = [{ x: 23, y: 45 }];
    const downstairs = { x: 38, y: 6 };
    return {
      upstairs, downstairs,
      focus: { x: cx, y: cy },
      southFocus: { x: 23, y: 42 },
      runePos: null,
      extraGoals: [{ x: cx, y: cy }, { x: 9, y: 7 }, { x: 52, y: 7 }, { x: 7, y: 18 }, { x: 54, y: 32 }],
    };
  }

  // =========================================================================
  // 3F: Authentic DCSS Tomb:3 / Tomb:$ (58x48) — Keyhole Kofun Dome + Twin Stepped Treasury Wings!
  // =========================================================================
  function build3F(cells, w, h, arch, rng, props, wallProps, doors) {
    cells.fill(WALL);
    const cx = 29; // center axis of 58-wide keyhole Kofun!

    // 1. SOUTH HALF (y=26..44): Exact DCSS Tomb:3 central arrival bottleneck + twin stepped diagonal treasury wings!
    // Central Arrival Vestibule (x=25..33, y=25..44)
    fillRect(cells, w, 25, 25, 9, 20, PLAZA);
    fillRect(cells, w, 28, 25, 3, 19, CARPET);

    // West & East Stepped Diagonal Treasury Wings (tomb.des:1122-1137 signature pyramid/keyhole wing contour!)
    // Separated cleanly from the central vestibule by exact 1-tile walls at x=24 and x=34!
    for (let row = 0; row < 18; row++) {
      const y = 27 + row;
      // Wide near top (y=28..35), tapering smoothly into classic diagonal Tomb:3 steps toward south (y=36..44)!
      const outerInset = row < 2 ? (3 - row) : row <= 7 ? 3 : Math.min(18, 3 + (row - 7) * 1.4 | 0);
      const xW0 = Math.max(3, outerInset);
      const xE1 = Math.min(w - 4, w - 1 - outerInset);
      if (xW0 <= 23) fillRect(cells, w, xW0, y, 24 - xW0, 1, FLOOR);
      if (xE1 >= 35) fillRect(cells, w, 35, y, xE1 - 34, 1, FLOOR);
    }
    // 1-tile-thick grand obsidian tomb gates + glowing ofuda seals connecting vestibule <-> treasury wings!
    addDoor(cells, w, doors, 24, 34, true, 'tomb');
    addDoor(cells, w, doors, 34, 34, true, 'tomb');
    for (const sy of [30, 31, 37, 38]) {
      cells[sy * w + 24] = SEAL;
      cells[sy * w + 34] = SEAL;
    }
    // Connect North Dome <-> South Treasury Wings via flanking passage gates at y=26 (exact tomb.des:1168 `+` side gates!)
    addDoor(cells, w, doors, 14, 26, false, 'tomb');
    addDoor(cells, w, doors, 44, 26, false, 'tomb');
    // Connect South Vestibule -> North Kofun Dome seamlessly at y=25..26!
    fillRect(cells, w, 25, 24, 9, 3, PLAZA);
    fillRect(cells, w, 28, 24, 3, 3, CARPET);

    // South Arrival Vestibule & Twin Stepped Treasury Wing Props!
    props.push({ kind: 'mio_tarot_floor_crest', x: cx, y: 38, flat: true });
    props.push({ kind: 'ancient_torii_marker', x: cx, y: 29 });
    props.push({ kind: 'hatotaurus_sphinx', x: 26, y: 31 });
    props.push({ kind: 'hatotaurus_sphinx', x: 32, y: 31 });
    props.push({ kind: 'spirit_brazier_jade', x: 26, y: 41, light: 'jade' });
    props.push({ kind: 'spirit_brazier_amber', x: 32, y: 41, light: 'amber' });
    props.push({ kind: 'curse_seal_trap', x: cx, y: 34, flat: true });

    // Rich West & East Treasury Wing burial hoards (`$`/`|` in tomb.des:1126-1137!)
    for (const side of [-1, 1]) {
      const gx = (off) => side < 0 ? (24 - off) : (34 + off);
      props.push({ kind: 'yomi_gold_coffer', x: gx(5), y: 31 });
      props.push({ kind: 'yomi_gold_coffer', x: gx(11), y: 31 });
      props.push({ kind: 'yomi_gold_coffer', x: gx(16), y: 32 });
      props.push({ kind: 'yomi_gold_coffer', x: gx(7), y: 36 });
      props.push({ kind: 'yomi_gold_coffer', x: gx(12), y: 36 });
      props.push({ kind: 'magatama_pedestal', x: gx(4), y: 29 });
      props.push({ kind: 'magatama_pedestal', x: gx(4), y: 39 });
      props.push({ kind: 'yomi_sarcophagus', x: gx(15), y: 29 });
      props.push({ kind: 'ofuda_talisman_pillar', x: gx(8), y: 40 });
      props.push({ kind: side < 0 ? 'spirit_brazier_jade' : 'spirit_brazier_amber', x: gx(9), y: 33, light: side < 0 ? 'jade' : 'amber' });
      props.push({ kind: 'curse_seal_trap', x: gx(4), y: 34, flat: true });
    }

    // 2. NORTH HALF (y=3..25, x=4..54): Colossal Curved Octagonal Kofun Dome Sanctum!
    for (let y = 3; y <= 25; y++) {
      const dy = Math.abs(y - 14);
      const inset = dy <= 7 ? 4 : Math.min(13, 4 + (dy - 7) * 2);
      fillRect(cells, w, inset, y, w - inset * 2, 1, PLAZA);
    }

    let runePos = { x: cx, y: 9 };
    if (arch === 'tomb_classic') {
      // Authentic DCSS tomb_3_rune_old: Grand open Kofun dome + recessed northern Imperial Golden Rune Apse!
      fillRect(cells, w, cx - 2, 7, 5, 19, CARPET);
      fillRect(cells, w, 16, 15, 27, 3, CARPET);
      // Recessed curved obsidian shrine apse framing the Golden Rune (`tomb.des:1152-1158`)!
      fillRect(cells, w, cx - 8, 5, 17, 1, WALL);
      for (let y = 6; y <= 11; y++) {
        cells[y * w + (cx - 8)] = (y === 8 || y === 9) ? SEAL : WALL;
        cells[y * w + (cx + 8)] = (y === 8 || y === 9) ? SEAL : WALL;
      }
      wallProps.push({ kind: 'yomi_wall_talisman', x: cx - 4, y: 5 });
      wallProps.push({ kind: 'yomi_wall_talisman', x: cx + 4, y: 5 });
      // Flanking ancient Sanzu Spirit River reflection pools (with dry stone corners!)
      fillRect(cells, w, 9, 12, 5, 7, WATER);
      fillRect(cells, w, 44, 12, 5, 7, WATER);
      props.push({ kind: 'withered_shrine_tree', x: 8, y: 10 });
      props.push({ kind: 'withered_shrine_tree', x: 50, y: 10 });

      // Focal Golden Rune Sanctum with BOTH 50px SD Ookami Mio Statues + Hatotaurus + Miofa + Tarot!
      runePos = { x: cx, y: 9 };
      props.push({ kind: 'mio_golden_rune_shrine', x: cx, y: 9, light: 'rune', anchor: 'rune' });
      props.push({ kind: 'mio_statue_default', x: cx - 4, y: 9 });
      props.push({ kind: 'mio_statue_miko', x: cx + 4, y: 9 });
      props.push({ kind: 'mio_tarot_altar', x: cx, y: 14 });
      props.push({ kind: 'mio_tarot_floor_crest', x: cx, y: 18, flat: true });
      props.push({ kind: 'hatotaurus_sphinx', x: cx - 6, y: 14 });
      props.push({ kind: 'hatotaurus_sphinx', x: cx + 6, y: 14 });
      props.push({ kind: 'miofa_spirit_statue', x: cx - 5, y: 19 });
      props.push({ kind: 'miofa_spirit_statue', x: cx + 5, y: 19 });
      props.push({ kind: 'spirit_brazier_jade', x: cx - 6, y: 7, light: 'jade' });
      props.push({ kind: 'spirit_brazier_amber', x: cx + 6, y: 7, light: 'amber' });
      props.push({ kind: 'spirit_brazier_amber', x: cx - 9, y: 21, light: 'amber' });
      props.push({ kind: 'spirit_brazier_jade', x: cx + 9, y: 21, light: 'jade' });
      props.push({ kind: 'yomi_sarcophagus_open', x: 18, y: 11 });
      props.push({ kind: 'yomi_sarcophagus_open', x: 40, y: 11 });
      props.push({ kind: 'yomi_sarcophagus', x: 18, y: 21 });
      props.push({ kind: 'yomi_sarcophagus', x: 40, y: 21 });
      props.push({ kind: 'curse_seal_trap', x: cx - 3, y: 16, flat: true });
      props.push({ kind: 'curse_seal_trap', x: cx + 3, y: 16, flat: true });
    } else if (arch === 'tomb_curves') {
      // Authentic DCSS tomb_3_rune_grunt_curves: Sweeping symmetrical obsidian-seal arcs funneling into central Golden Rune!
      fillRect(cells, w, cx - 2, 6, 5, 20, CARPET);
      fillRect(cells, w, 12, 13, 35, 3, CARPET);
      for (const side of [-1, 1]) {
        const bx = (off) => cx + side * off;
        for (let y = 7; y <= 19; y++) {
          if (y !== 14 && y !== 15) {
            cells[y * w + bx(10)] = (y === 10 || y === 11 || y === 17) ? SEAL : WALL;
          }
        }
        for (let x = 4; x <= 10; x++) {
          cells[7 * w + bx(x)] = WALL;
          cells[19 * w + bx(x)] = WALL;
        }
      }
      runePos = { x: cx, y: 12 };
      props.push({ kind: 'mio_golden_rune_shrine', x: cx, y: 12, light: 'rune', anchor: 'rune' });
      props.push({ kind: 'mio_statue_default', x: cx - 4, y: 12 });
      props.push({ kind: 'mio_statue_miko', x: cx + 4, y: 12 });
      props.push({ kind: 'mio_tarot_altar', x: cx, y: 17 });
      props.push({ kind: 'hatotaurus_sphinx', x: cx - 6, y: 16 });
      props.push({ kind: 'hatotaurus_sphinx', x: cx + 6, y: 16 });
      props.push({ kind: 'miofa_spirit_statue', x: cx - 6, y: 9 });
      props.push({ kind: 'miofa_spirit_statue', x: cx + 6, y: 9 });
      props.push({ kind: 'spirit_brazier_jade', x: cx - 14, y: 14, light: 'jade' });
      props.push({ kind: 'spirit_brazier_amber', x: cx + 14, y: 14, light: 'amber' });
      props.push({ kind: 'yomi_sarcophagus_open', x: 11, y: 10 });
      props.push({ kind: 'yomi_sarcophagus_open', x: 47, y: 10 });
      props.push({ kind: 'ofuda_talisman_pillar', x: 11, y: 19 });
      props.push({ kind: 'ofuda_talisman_pillar', x: 47, y: 19 });
    } else {
      // Authentic DCSS tomb_3_rune_grunt_layered: Concentric fortified obsidian walls & glowing ofuda barriers around Golden Rune!
      fillRect(cells, w, cx - 2, 7, 5, 19, CARPET);
      // Outer fortified ring (x=13..45, y=6..22)
      fillRect(cells, w, 13, 6, 33, 1, WALL);
      fillRect(cells, w, 13, 22, 33, 1, WALL);
      for (let y = 6; y <= 22; y++) { cells[y * w + 13] = WALL; cells[y * w + 45] = WALL; }
      addDoor(cells, w, doors, cx, 6, false, 'tomb');
      addDoor(cells, w, doors, cx, 22, false, 'tomb');
      addDoor(cells, w, doors, 13, 14, true, 'tomb');
      addDoor(cells, w, doors, 45, 14, true, 'tomb');
      for (const ox of [-6, -5, 5, 6]) {
        cells[6 * w + (cx + ox)] = SEAL;
        cells[22 * w + (cx + ox)] = SEAL;
      }
      // Inner fortified sanctum box (x=21..37, y=10..18)
      fillRect(cells, w, 21, 10, 17, 1, WALL);
      fillRect(cells, w, 21, 18, 17, 1, WALL);
      for (let y = 10; y <= 18; y++) { cells[y * w + 21] = WALL; cells[y * w + 37] = WALL; }
      addDoor(cells, w, doors, cx, 18, false, 'tomb');
      addDoor(cells, w, doors, 21, 14, true, 'tomb');
      addDoor(cells, w, doors, 37, 14, true, 'tomb');
      for (const ox of [-4, -3, 3, 4]) {
        cells[10 * w + (cx + ox)] = SEAL;
        cells[18 * w + (cx + ox)] = SEAL;
      }

      runePos = { x: cx, y: 14 };
      props.push({ kind: 'mio_golden_rune_shrine', x: cx, y: 14, light: 'rune', anchor: 'rune' });
      props.push({ kind: 'mio_statue_default', x: cx - 4, y: 14 });
      props.push({ kind: 'mio_statue_miko', x: cx + 4, y: 14 });
      props.push({ kind: 'spirit_brazier_jade', x: cx - 6, y: 12, light: 'jade' });
      props.push({ kind: 'spirit_brazier_amber', x: cx + 6, y: 12, light: 'amber' });
      props.push({ kind: 'hatotaurus_sphinx', x: 17, y: 10 });
      props.push({ kind: 'hatotaurus_sphinx', x: 41, y: 10 });
      props.push({ kind: 'miofa_spirit_statue', x: 17, y: 18 });
      props.push({ kind: 'miofa_spirit_statue', x: 41, y: 18 });
      props.push({ kind: 'mio_tarot_altar', x: cx, y: 8 });
      props.push({ kind: 'yomi_sarcophagus_open', x: 8, y: 14 });
      props.push({ kind: 'yomi_sarcophagus_open', x: 50, y: 14 });
    }

    // Authentic DCSS Tomb:3 twin escape staircases at the southern arrival mouth (`D..E` / `F..H`)!
    const upstairs = [{ x: 27, y: 42 }, { x: 31, y: 42 }];
    return {
      upstairs, downstairs: null,
      focus: { x: cx, y: 14 },
      southFocus: { x: cx, y: 35 },
      runePos,
      extraGoals: [{ x: runePos.x, y: runePos.y + 1 }, { x: 16, y: 34 }, { x: 42, y: 34 }],
    };
  }

  function generate(seed, floor = 3, forceArchetype = null) {
    const w = floor === 1 ? 66 : floor === 2 ? 62 : 58;
    const h = floor === 1 ? 52 : floor === 2 ? 50 : 48;
    const rng = makeRng(`${seed}:mio-tomb:F${floor}`);
    const cells = new Uint8Array(w * h).fill(WALL);
    const props = [];
    const wallProps = [];
    const doors = [];

    const list = floor === 1 ? ARCHETYPES_1F : floor === 2 ? ARCHETYPES_2F : ARCHETYPES_3F;
    const archetype = (forceArchetype && list.includes(forceArchetype))
      ? forceArchetype
      : list[Math.floor(rng() * list.length)];

    const res = floor === 1
      ? build1F(cells, w, h, archetype, rng, props, wallProps, doors)
      : floor === 2
        ? build2F(cells, w, h, archetype, rng, props, wallProps, doors)
        : build3F(cells, w, h, archetype, rng, props, wallProps, doors);

    const dist = bfs(cells, w, h, res.upstairs[0]);
    const goals = [...(res.extraGoals || [])];
    if (res.downstairs) goals.push(res.downstairs);
    if (res.runePos) goals.push({ x: res.runePos.x, y: res.runePos.y + 1 });
    const valid = goals.every(g => g.x >= 0 && g.y >= 0 && g.x < w && g.y < h && dist[g.y * w + g.x] >= 0);

    return {
      seed, floor, w, h, cells, props, wallProps, doors,
      upstairs: res.upstairs,
      downstairs: res.downstairs,
      focus: res.focus,
      southFocus: res.southFocus,
      runePos: res.runePos,
      archetype,
      valid,
    };
  }

  return {
    WALL, FLOOR, PLAZA, CARPET, WATER, SEAL, DOOR, BRIDGE,
    isSolid, isWalkable, ARCHETYPES_1F, ARCHETYPES_2F, ARCHETYPES_3F, generate,
  };
})();
window.HoloMioTomb = HoloMioTomb;
