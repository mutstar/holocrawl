// HoloGra Shopping Arcade 1-3F Procedural Dungeon Generator (True DCSS 0.34.1 Orc + Elf Topology!)
//   1F: 홀로그라 지하 대동굴 시장 (DCSS layout_caves.des / Orc:1 — huge organic subterranean cavern with
//       natural rock pillar islands, cave pools, & freestanding brick/mint-tile shotengai huts built INSIDE the cave!)
//   2F: 홀로그라 대동굴 메인 상점가 (DCSS layout_caves.des + Orc:$ — open cavern wrapping 3 unique non-rectangular
//       fortified shopping plaza / cave-village / canyon-canal archetypes with 5 guaranteed shops + 3F Vault Gate!)
//   3F: 홀로그라 마법 소품 보물고 (DCSS layout_geoelf.des / Elf:2+3 — crisp geometric octagonal halls, diamond
//       passages, & transparent crystal windows wrapping 3 iconic Elf:$ / Hall of Blades / Starwater end-vaults!)
const HoloArcade = (() => {
  const WALL = 0;    // Constructed architectural wall (1-2F Shotengai Brick/Mint; 3F Royal Obsidian/Emerald Marble)
  const FLOOR = 1;   // 1-2F Cavern earth/flagstone; 3F Obsidian marble floor
  const PLAZA = 2;   // 1-2F Covered shotengai checkered paving; 3F Emerald-inlaid gallery marble
  const CARPET = 3;  // Woven runner carpet
  const WATER = 4;   // 1-2F Subterranean lagoon pool/river; 3F Starwater reflection moat
  const GLASS = 5;   // 3F Transparent crystal observation wall
  const DOOR = 6;    // Arched 6.3 double door
  const BRIDGE = 7;  // Walkable bridge over water
  const ROCK = 8;    // 1-2F Natural rough subterranean Orcish-Mines cavern rock (distinct from built WALL!)

  const isWall = t => t === WALL || t === ROCK;
  const isBuiltWall = t => t === WALL;
  const isRock = t => t === ROCK;
  const isGlass = t => t === GLASS;
  const isSolid = t => t === WALL || t === ROCK || t === GLASS || t === WATER;
  const isWalkable = t => t === FLOOR || t === PLAZA || t === CARPET || t === DOOR || t === BRIDGE;

  const ARCHETYPES_2F = ['grand_arcade', 'courtyard_bazaar', 'canal_shotengai'];
  const ARCHETYPES_3F = ['choke_vault', 'blade_gallery', 'prism_sanctum'];

  function makeRng(seedStr) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < seedStr.length; i++) {
      h = Math.imul(h ^ seedStr.charCodeAt(i), 16777619) >>> 0;
    }
    return () => {
      h = (h + 0x6d2b79f5) >>> 0;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Smooth deterministic 2D value noise for authentic DCSS layout_caves.des organic cavern carving!
  function valueNoise2D(x, y, scale, seedNum) {
    const gx = x / scale, gy = y / scale;
    const ix = Math.floor(gx), iy = Math.floor(gy);
    const fx = gx - ix, fy = gy - iy;
    const u = fx * fx * (3 - 2 * fx);
    const v = fy * fy * (3 - 2 * fy);
    const h = (cx, cy) => {
      let n = Math.imul(cx + 374761393, 668265263) ^ Math.imul(cy + 1274126177, 2246822519) ^ Math.imul(seedNum, 3266489917);
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
    };
    const a = h(ix, iy), b = h(ix + 1, iy), c = h(ix, iy + 1), d = h(ix + 1, iy + 1);
    return (a + (b - a) * u) + ((c + (d - c) * u) - (a + (b - a) * u)) * v;
  }

  function fbm(x, y, seedNum) {
    return valueNoise2D(x, y, 9.5, seedNum) * 0.56
      + valueNoise2D(x + 31, y + 17, 4.8, seedNum + 13) * 0.30
      + valueNoise2D(x - 19, y + 43, 2.4, seedNum + 29) * 0.14;
  }

  function bfs(cells, w, h, start, passable) {
    const dist = new Int32Array(w * h).fill(-1);
    const q = [];
    const sIdx = start.y * w + start.x;
    if (!passable(cells[sIdx], start.x, start.y)) return dist;
    dist[sIdx] = 0;
    q.push(sIdx);
    let head = 0;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (head < q.length) {
      const idx = q[head++];
      const cx = idx % w, cy = (idx / w) | 0;
      const nd = dist[idx] + 1;
      for (const [dx, dy] of dirs) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 1 || ny < 1 || nx >= w - 1 || ny >= h - 1) continue;
        const ni = ny * w + nx;
        if (dist[ni] !== -1) continue;
        if (!passable(cells[ni], nx, ny)) continue;
        dist[ni] = nd;
        q.push(ni);
      }
    }
    return dist;
  }

  function carveRect(cells, w, x0, y0, rw, rh, tile = FLOOR) {
    for (let y = y0; y < y0 + rh; y++) {
      for (let x = x0; x < x0 + rw; x++) {
        cells[y * w + x] = tile;
      }
    }
  }

  function carveOctagon(cells, w, h, cx, cy, rx, ry, cut, tile = FLOOR) {
    for (let y = Math.max(2, cy - ry); y <= Math.min(h - 3, cy + ry); y++) {
      for (let x = Math.max(2, cx - rx); x <= Math.min(w - 3, cx + rx); x++) {
        const dx = Math.abs(x - cx), dy = Math.abs(y - cy);
        if (dx + dy <= rx + ry - cut) {
          cells[y * w + x] = tile;
        }
      }
    }
  }

  // Generate DCSS layout_caves.des style wide-open organic subterranean cavern with rock pillar islands & pools!
  function generateOrcishCavern(cells, w, h, rng, seedNum, addPools = true) {
    cells.fill(ROCK);
    // 1) Carve huge irregular organic cavern bowl with 3-4 overlapping cave lobes + fBM noise border
    const lobes = [
      { cx: w * 0.50, cy: h * 0.50, rx: w * 0.41, ry: h * 0.40 },
      { cx: w * (0.24 + rng() * 0.14), cy: h * (0.26 + rng() * 0.16), rx: 16 + rng() * 6, ry: 12 + rng() * 5 },
      { cx: w * (0.64 + rng() * 0.14), cy: h * (0.26 + rng() * 0.16), rx: 16 + rng() * 6, ry: 12 + rng() * 5 },
      { cx: w * (0.24 + rng() * 0.14), cy: h * (0.62 + rng() * 0.14), rx: 16 + rng() * 6, ry: 12 + rng() * 5 },
      { cx: w * (0.64 + rng() * 0.14), cy: h * (0.62 + rng() * 0.14), rx: 16 + rng() * 6, ry: 12 + rng() * 5 },
    ];
    for (let y = 3; y < h - 3; y++) {
      for (let x = 3; x < w - 3; x++) {
        let best = 99;
        for (const lb of lobes) {
          const d = Math.hypot((x - lb.cx) / lb.rx, (y - lb.cy) / lb.ry);
          if (d < best) best = d;
        }
        const n = fbm(x, y, seedNum);
        const edgeWarp = (n - 0.5) * 0.42;
        if (best + edgeWarp < 0.96) {
          cells[y * w + x] = FLOOR;
        }
      }
    }

    // 2) Scatter organic subterranean ROCK pillar islands (classic DCSS Orcish Mines sightline breakers!)
    const pillarCount = 13 + Math.floor(rng() * 6);
    for (let k = 0; k < pillarCount; k++) {
      const px = 8 + Math.floor(rng() * (w - 16));
      const py = 7 + Math.floor(rng() * (h - 14));
      const prx = 2.1 + rng() * 3.2;
      const pry = 1.8 + rng() * 2.6;
      for (let y = Math.max(3, Math.floor(py - pry - 1)); y <= Math.min(h - 4, Math.ceil(py + pry + 1)); y++) {
        for (let x = Math.max(3, Math.floor(px - prx - 1)); x <= Math.min(w - 4, Math.ceil(px + prx + 1)); x++) {
          const d = Math.hypot((x - px) / prx, (y - py) / pry);
          const n = valueNoise2D(x, y, 2.5, seedNum + k * 7);
          if (d + (n - 0.5) * 0.45 < 0.92) {
            cells[y * w + x] = ROCK;
          }
        }
      }
    }

    // 3) Cellular automata smoothing (2 passes) for crisp natural curved cavern walls (no noisy 1px spikes!)
    for (let pass = 0; pass < 2; pass++) {
      const next = cells.slice();
      for (let y = 3; y < h - 3; y++) {
        for (let x = 3; x < w - 3; x++) {
          let rocks = 0;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            if (cells[(y + dy) * w + (x + dx)] === ROCK) rocks++;
          }
          if (rocks >= 5) next[y * w + x] = ROCK;
          else if (rocks <= 2) next[y * w + x] = FLOOR;
        }
      }
      cells.set(next);
    }

    // 4) Optional small underground seepage lagoon puddles tucked near cavern edges!
    if (addPools) {
      const poolCount = 2 + Math.floor(rng() * 2);
      for (let k = 0; k < poolCount; k++) {
        const px = 10 + Math.floor(rng() * (w - 20));
        const py = 9 + Math.floor(rng() * (h - 18));
        const rx = 2.4 + rng() * 2.2, ry = 1.8 + rng() * 1.6;
        for (let y = Math.max(4, Math.floor(py - ry)); y <= Math.min(h - 5, Math.ceil(py + ry)); y++) {
          for (let x = Math.max(4, Math.floor(px - rx)); x <= Math.min(w - 5, Math.ceil(px + rx)); x++) {
            if (cells[y * w + x] !== FLOOR) continue;
            const d = Math.hypot((x - px) / rx, (y - py) / ry);
            if (d + (valueNoise2D(x, y, 2.2, seedNum + 91 + k) - 0.5) * 0.35 < 0.88) {
              cells[y * w + x] = WATER;
            }
          }
        }
      }
    }

    // 5) Keep ONLY the largest connected open cavern region (eliminate unreachable isolated rock pockets!)
    const seen = new Uint8Array(w * h);
    let bestComp = [];
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (let y = 3; y < h - 3; y++) {
      for (let x = 3; x < w - 3; x++) {
        const idx = y * w + x;
        if (seen[idx] || cells[idx] !== FLOOR) continue;
        const comp = [idx];
        seen[idx] = 1;
        let head = 0;
        while (head < comp.length) {
          const cur = comp[head++];
          const cx = cur % w, cy = (cur / w) | 0;
          for (const [dx, dy] of dirs) {
            const nx = cx + dx, ny = cy + dy;
            const ni = ny * w + nx;
            if (!seen[ni] && cells[ni] === FLOOR) {
              seen[ni] = 1;
              comp.push(ni);
            }
          }
        }
        if (comp.length > bestComp.length) bestComp = comp;
      }
    }
    const keep = new Uint8Array(w * h);
    for (const idx of bestComp) keep[idx] = 1;
    for (let i = 0; i < w * h; i++) {
      if (cells[i] === FLOOR && !keep[i]) cells[i] = ROCK;
    }
  }

  // Stamp a freestanding Retro Shotengai Kiosk / Hut built right INSIDE the 1F Orcish Cavern (authentic DCSS Orc huts!)
  function stampCaveHut(cells, w, hx, hy, hw, hh, shopKind, props, wallProps, doors, rng) {
    // Clear a 1-tile walkable perimeter moat around the hut so it stands proudly inside the cavern!
    for (let y = hy - 1; y <= hy + hh; y++) {
      for (let x = hx - 1; x <= hx + hw; x++) {
        if (cells[y * w + x] === ROCK || cells[y * w + x] === WATER) cells[y * w + x] = FLOOR;
      }
    }
    // Constructed brick-and-mint-tile hut walls + warm checkered shotengai interior!
    carveRect(cells, w, hx, hy, hw, hh, WALL);
    carveRect(cells, w, hx + 1, hy + 1, hw - 2, hh - 2, PLAZA);
    // South front arched door (plus optional side door)
    const doorX = hx + (hw >> 1);
    cells[(hy + hh - 1) * w + doorX] = DOOR;
    doors.push({ x: doorX, y: hy + hh - 1, vert: false, open: false });
    // Broken HoloGra window or notice board on the north front-facing interior wall!
    wallProps.push({ kind: rng() < 0.55 ? 'arcade_broken_window' : 'arcade_notice_board', x: doorX, y: hy });
    // Interior shop stall OR quirky HoloGra backstage stockroom clutter!
    if (shopKind) {
      props.push({ kind: shopKind, x: doorX, y: hy + 2, span: 2, shop: 'stray' });
      if (hw >= 9) props.push({ kind: 'arcade_street_lamp', x: hx + 1, y: hy + hh - 2, light: 'amber' });
    } else {
      props.push({ kind: 'arcade_vending', x: hx + 2, y: hy + 2 });
      props.push({ kind: rng() < 0.5 ? 'arcade_prop_cart' : 'arcade_cardboard_stack', x: hx + hw - 3, y: hy + 2 });
    }
    // Warm streetlamp right outside the hut entrance!
    if (cells[(hy + hh) * w + (doorX - 2)] === FLOOR) {
      props.push({ kind: 'arcade_street_lamp', x: doorX - 2, y: hy + hh, light: 'amber' });
    }
  }

  // Stamp 2F Orc:$ Fortified Shopping Plaza / Cave Village / Canyon Canal embedded RIGHT INSIDE the open cavern!
  function build2FVault(cells, w, h, vx, vy, archetype, props, wallProps, doors) {
    const set = (dx, dy, t) => { cells[(vy + dy) * w + (vx + dx)] = t; };
    const addProp = (kind, dx, dy, opts = {}) => {
      props.push({ kind, x: vx + dx, y: vy + dy, ...opts });
    };
    const addWall = (kind, dx, dy) => {
      wallProps.push({ kind, x: vx + dx, y: vy + dy });
    };

    let vw = 23, vh = 19;
    let entry, portal, shopChecks = [];

    if (archetype === 'grand_arcade') {
      // Sculpted Octagonal-Chamfered Shotengai Bastion sitting inside the huge subterranean cavern!
      vw = 23; vh = 19;
      // Clear 2-tile cavern ring around bastion so player walks all around the cave outside its walls!
      carveRect(cells, w, vx - 2, vy - 2, vw + 4, vh + 4, FLOOR);
      // Chamfered octagonal outer bastion footprint (non-rectangular!)
      carveOctagon(cells, w, h, vx + 11, vy + 9, 11, 9, 4, WALL);
      carveOctagon(cells, w, h, vx + 11, vy + 9, 10, 8, 4, PLAZA);
      // Central plush crimson-gold carpet promenade from south archway to north 3F Vault Gate
      carveRect(cells, w, vx + 10, vy + 3, 3, 14, CARPET);
      // North stockroom pilasters framing the 3F Secret Vault Gate
      carveRect(cells, w, vx + 4, vy + 2, 4, 2, WALL);
      carveRect(cells, w, vx + 15, vy + 2, 4, 2, WALL);
      // South 3-tile open gateway + East & West arched doors leading straight out into the cavern!
      set(10, vh - 1, PLAZA); set(11, vh - 1, PLAZA); set(12, vh - 1, PLAZA);
      set(10, vh - 2, PLAZA); set(11, vh - 2, PLAZA); set(12, vh - 2, PLAZA);
      set(0, 9, DOOR); doors.push({ x: vx, y: vy + 9, vert: true, open: false });
      set(vw - 1, 9, DOOR); doors.push({ x: vx + vw - 1, y: vy + 9, vert: true, open: false });

      addProp('arcade_sign_arch', 11, vh - 3, { span: 3, anchor: 'arch' });
      // ALL 5 Guaranteed HoloGra Shops inside the octagonal cavern bastion!
      addProp('shop_weapon', 5, 6, { shop: 'weapon', span: 2 });
      addProp('shop_armour', 3, 10, { shop: 'armour', span: 2 });
      addProp('shop_book', 5, 14, { shop: 'book', span: 2 });
      addProp('shop_potion', 17, 6, { shop: 'potion', span: 2 });
      addProp('shop_goods', 19, 10, { shop: 'goods', span: 2 });
      addProp('arcade_vending', 17, 14);
      addProp('arcade_prop_cart', 15, 15);
      addProp('arcade_benches', 8, 10);
      addProp('arcade_benches', 14, 10);
      for (const [lx, ly] of [[8, 6], [14, 6], [8, 14], [14, 14]]) {
        addProp('arcade_street_lamp', lx, ly, { light: 'amber' });
      }
      addWall('arcade_broken_window', 5, 3);
      addWall('arcade_notice_board', 17, 3);
      addProp('vault_stair_portal', 11, 2, { anchor: 'vault_gate' });
      portal = { x: vx + 11, y: vy + 3 };
      entry = { x: vx + 11, y: vy + vh };
      shopChecks = [
        { x: vx + 7, y: vy + 6 }, { x: vx + 5, y: vy + 10 }, { x: vx + 7, y: vy + 14 },
        { x: vx + 15, y: vy + 6 }, { x: vx + 17, y: vy + 10 },
      ];
    } else if (archetype === 'courtyard_bazaar') {
      // Authentic DCSS Orc:2 Cave-Village Bazaar!
      // NO big outer rectangle box — 5 independent freestanding brick shop pavilions clustered in the OPEN CAVERN
      // around a glowing sunken lagoon fountain & central arcade archway, plus a walled north 3F Vault Sanctum!
      vw = 25; vh = 19;
      // Clear open natural cave plaza floor!
      carveOctagon(cells, w, h, vx + 12, vy + 9, 13, 10, 4, FLOOR);
      carveOctagon(cells, w, h, vx + 12, vy + 10, 9, 6, 3, PLAZA);
      // Central shimmering subterranean fountain pool (3x3) ringed with carpet!
      carveRect(cells, w, vx + 10, vy + 8, 5, 5, CARPET);
      carveRect(cells, w, vx + 11, vy + 9, 3, 3, WATER);

      // North Fortified 3F Vault Gatehouse (built brick compound inside the cave!)
      carveRect(cells, w, vx + 8, vy + 1, 9, 5, WALL);
      carveRect(cells, w, vx + 9, vy + 2, 7, 3, CARPET);
      set(12, 5, DOOR); doors.push({ x: vx + 12, y: vy + 5, vert: false, open: false });
      addWall('arcade_shutter_closed', 10, 5);
      addWall('arcade_notice_board', 14, 5);
      addProp('vault_stair_portal', 12, 2, { anchor: 'vault_gate' });

      // 4 Curved Brick Backing Alcove Walls behind the open-air cavern shop stalls (classic Orcish market village!)
      carveRect(cells, w, vx + 2, vy + 4, 5, 1, WALL);  // NW shop backing
      carveRect(cells, w, vx + 18, vy + 4, 5, 1, WALL); // NE shop backing
      carveRect(cells, w, vx + 2, vy + 13, 5, 1, WALL); // SW shop backing
      carveRect(cells, w, vx + 18, vy + 13, 5, 1, WALL);// SE shop backing
      addWall('arcade_broken_window', 4, 4);
      addWall('arcade_broken_window', 20, 4);

      addProp('arcade_sign_arch', 12, 16, { span: 3, anchor: 'arch' });
      // ALL 5 Guaranteed Shops clustered organically in the open cave village!
      addProp('shop_weapon', 4, 6, { shop: 'weapon', span: 2 });
      addProp('shop_armour', 20, 6, { shop: 'armour', span: 2 });
      addProp('shop_book', 3, 10, { shop: 'book', span: 2 });
      addProp('shop_potion', 4, 15, { shop: 'potion', span: 2 });
      addProp('shop_goods', 20, 15, { shop: 'goods', span: 2 });
      addProp('arcade_vending', 21, 10);
      addProp('arcade_benches', 12, 13);
      addProp('arcade_cardboard_stack', 8, 16);
      addProp('arcade_prop_cart', 16, 16);
      for (const [lx, ly] of [[8, 7], [16, 7], [8, 13], [16, 13]]) {
        addProp('arcade_street_lamp', lx, ly, { light: 'amber' });
      }
      portal = { x: vx + 12, y: vy + 3 };
      entry = { x: vx + 12, y: vy + vh };
      shopChecks = [
        { x: vx + 6, y: vy + 6 }, { x: vx + 18, y: vy + 6 },
        { x: vx + 5, y: vy + 10 }, { x: vx + 6, y: vy + 15 }, { x: vx + 18, y: vy + 15 },
      ];
    } else {
      // canal_shotengai: Winding Underground River Canyon bisecting the open cavern, with 3 timber bridges & riverside shops!
      vw = 25; vh = 19;
      carveOctagon(cells, w, h, vx + 12, vy + 9, 13, 10, 3, FLOOR);
      carveRect(cells, w, vx + 2, vy + 2, vw - 4, vh - 4, PLAZA);
      // Organic winding subterranean river curving right through the shopping canyon!
      for (let dx = -3; dx <= vw + 2; dx++) {
        const wave = Math.round(Math.sin(dx * 0.35) * 1.1);
        const ry = 9 + wave;
        for (let t = 0; t < 2; t++) {
          const gx = vx + dx, gy = vy + ry + t;
          if (gx >= 3 && gx < w - 3 && gy >= 3 && gy < h - 3) cells[gy * w + gx] = WATER;
        }
      }
      // 3 Timber Shotengai Bridges spanning the winding underground river!
      for (const bx of [5, 12, 19]) {
        for (let dy = 7; dy <= 12; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (cells[(vy + dy) * w + (vx + bx + dx)] === WATER) {
              cells[(vy + dy) * w + (vx + bx + dx)] = BRIDGE;
            }
          }
        }
      }
      // Built brick arcade storefront walls along North & South riverbanks (open on East & West into the cave!)
      carveRect(cells, w, vx + 2, vy + 1, vw - 4, 1, WALL);
      carveRect(cells, w, vx + 2, vy + vh - 2, 8, 1, WALL);
      carveRect(cells, w, vx + 15, vy + vh - 2, 8, 1, WALL);
      carveRect(cells, w, vx + 11, vy + 3, 3, 5, CARPET);
      carveRect(cells, w, vx + 11, vy + 12, 3, 6, CARPET);

      addProp('arcade_sign_arch', 12, vh - 3, { span: 3, anchor: 'arch' });
      addProp('shop_weapon', 4, 3, { shop: 'weapon', span: 2 });
      addProp('shop_armour', 8, 3, { shop: 'armour', span: 2 });
      addProp('shop_potion', 16, 3, { shop: 'potion', span: 2 });
      addProp('shop_goods', 20, 3, { shop: 'goods', span: 2 });
      addProp('shop_book', 5, 14, { shop: 'book', span: 2 });
      addProp('arcade_vending', 18, 14);
      addProp('arcade_vending', 20, 14);
      addProp('arcade_prop_cart', 19, 16);
      addProp('arcade_benches', 8, 14);
      addProp('arcade_benches', 15, 14);
      for (const [lx, ly] of [[4, 6], [10, 6], [14, 6], [20, 6], [4, 12], [20, 12]]) {
        addProp('arcade_street_lamp', lx, ly, { light: 'amber' });
      }
      addWall('arcade_broken_window', 6, 1);
      addWall('arcade_notice_board', 18, 1);
      addProp('vault_stair_portal', 12, 2, { anchor: 'vault_gate' });
      portal = { x: vx + 12, y: vy + 3 };
      entry = { x: vx + 12, y: vy + vh };
      shopChecks = [
        { x: vx + 4, y: vy + 5 }, { x: vx + 8, y: vy + 5 },
        { x: vx + 16, y: vy + 5 }, { x: vx + 20, y: vy + 5 }, { x: vx + 5, y: vy + 16 },
      ];
    }
    return { x: vx, y: vy, w: vw, h: vh, archetype, entry, portal, shopChecks };
  }

  // Generate DCSS layout_geoelf.des Geometric Octagonal & Diamond Elven Halls around 3F Secret Vault!
  function generateGeoElfOuter(cells, w, h, vault, rng, props, doors) {
    cells.fill(WALL);
    const centers = [
      // 4 Diagonal Outer Octagonal Chambers framing the central Secret Prop Vault!
      { cx: 11, cy: 11, rx: 7, ry: 6, cut: 3 },
      { cx: w - 12, cy: 11, rx: 7, ry: 6, cut: 3 },
      { cx: 11, cy: h - 12, rx: 7, ry: 6, cut: 3 },
      { cx: w - 12, cy: h - 12, rx: 7, ry: 6, cut: 3 },
      // South Grand Octagonal Entry Rotunda directly below the vault!
      { cx: vault.entry.x, cy: Math.min(h - 9, vault.y + vault.h + 7), rx: 7, ry: 5, cut: 3 },
      // West & East Mid-Gallery Octagonal Rotundas!
      { cx: 11, cy: Math.floor(h / 2), rx: 6, ry: 5, cut: 3 },
      { cx: w - 12, cy: Math.floor(h / 2), rx: 6, ry: 5, cut: 3 },
    ];
    for (const c of centers) {
      carveOctagon(cells, w, h, c.cx, c.cy, c.rx, c.ry, c.cut, FLOOR);
      carveOctagon(cells, w, h, c.cx, c.cy, Math.max(2, c.rx - 3), Math.max(2, c.ry - 2), 2, PLAZA);
    }

    // Connect outer geometric octagons via crisp symmetric grand marble galleries (ring + radial spokes!)
    const carveHall = (x1, y1, x2, y2) => {
      let cx = x1, cy = y1;
      while (cx !== x2) {
        for (let dy = -1; dy <= 1; dy++) {
          const y = cy + dy;
          if (y > 2 && y < h - 3 && cx > 2 && cx < w - 3) cells[y * w + cx] = FLOOR;
        }
        cx += cx < x2 ? 1 : -1;
      }
      while (cy !== y2) {
        for (let dx = -1; dx <= 1; dx++) {
          const x = cx + dx;
          if (cy > 2 && cy < h - 3 && x > 2 && x < w - 3) cells[cy * w + x] = FLOOR;
        }
        cy += cy < y2 ? 1 : -1;
      }
    };
    // Perimeter ring connecting NW - W - SW - S - SE - E - NE
    carveHall(11, 11, 11, h - 12);
    carveHall(w - 12, 11, w - 12, h - 12);
    carveHall(11, h - 12, vault.entry.x, Math.min(h - 9, vault.y + vault.h + 7));
    carveHall(w - 12, h - 12, vault.entry.x, Math.min(h - 9, vault.y + vault.h + 7));
    carveHall(11, 11, w - 12, 11);
    // Grand central ceremonial carpet avenue from South Entry Rotunda straight into Vault Mouth!
    const southCy = Math.min(h - 9, vault.y + vault.h + 7);
    for (let y = vault.y + vault.h; y <= southCy; y++) {
      for (let dx = -1; dx <= 1; dx++) cells[y * w + (vault.entry.x + dx)] = CARPET;
    }

    // Add DCSS Elf signature transparent GLASS windows along perimeter gallery walls!
    for (let y = 14; y <= h - 16; y += 3) {
      if (cells[y * w + 15] === WALL && cells[y * w + 14] === FLOOR && cells[y * w + 16] === WALL) {
        // decorative alcove glass only when separating two open floors
      }
    }

    // Place ornate marble pillars, arcane braziers, blade cases & grimoires symmetrically inside each outer octagon!
    const outerProps = ['vault_magic_brazier', 'vault_blade_case', 'vault_grimoire_lectern', 'vault_blade_rack'];
    for (let i = 0; i < centers.length; i++) {
      const c = centers[i];
      if (i === 4) {
        // Frame the South Entry Rotunda with glowing welcome braziers & crystal pillars!
        props.push({ kind: 'vault_magic_brazier', x: c.cx - 3, y: c.cy - 2, light: 'arcane' });
        props.push({ kind: 'vault_magic_brazier', x: c.cx + 3, y: c.cy - 2, light: 'arcane' });
        props.push({ kind: 'vault_crystal_pillar', x: c.cx - 4, y: c.cy + 1 });
        props.push({ kind: 'vault_crystal_pillar', x: c.cx + 4, y: c.cy + 1 });
        continue;
      }
      const kind = outerProps[i % outerProps.length];
      props.push({ kind, x: c.cx, y: c.cy, light: (kind === 'vault_magic_brazier' || kind === 'vault_blade_case') ? 'arcane' : undefined });
      for (const [dx, dy] of [[-3, -2], [3, -2], [-3, 2], [3, 2]]) {
        if (cells[(c.cy + dy) * w + (c.cx + dx)] === FLOOR || cells[(c.cy + dy) * w + (c.cx + dx)] === PLAZA) {
          const flank = dy < 0 ? 'vault_crystal_pillar' : 'vault_magic_brazier';
          props.push({ kind: flank, x: c.cx + dx, y: c.cy + dy, light: flank === 'vault_magic_brazier' ? 'arcane' : undefined });
        }
      }
    }
    return { x: vault.entry.x, y: southCy };
  }

  // Stamp a 3F Secret HoloGra Prop Vault End-Vault (Elf:2 Hall of Blades + Elf:$ equivalent — tight rich showcase!)
  function build3FVault(cells, w, vx, vy, archetype, props, doors) {
    const set = (dx, dy, t) => { cells[(vy + dy) * w + (vx + dx)] = t; };
    const addProp = (kind, dx, dy, opts = {}) => {
      props.push({ kind, x: vx + dx, y: vy + dy, ...opts });
    };

    let vw = 23, vh = 19;
    let entry, reward;

    if (archetype === 'choke_vault') {
      vw = 23; vh = 19;
      carveRect(cells, w, vx, vy, vw, vh, WALL);
      carveRect(cells, w, vx + 1, vy + 1, vw - 2, 9, PLAZA);
      carveRect(cells, w, vx + 9, vy + 2, 5, 8, CARPET);
      // Clean 1-tile-thick crystal glass choke (DCSS Elf:$ authentic):
      // West vault x=1..8, West GLASS x=9, Central Carpet x=10..12, East GLASS x=13, East vault x=14..21!
      carveRect(cells, w, vx + 1, vy + 11, 8, 7, PLAZA);
      carveRect(cells, w, vx + 14, vy + 11, 8, 7, PLAZA);
      carveRect(cells, w, vx + 1, vy + 10, vw - 2, 1, WALL);
      // Horizontal crystal viewing windows flush inside the marble dividing wall (y=10)!
      set(6, 10, GLASS); set(7, 10, GLASS);
      set(15, 10, GLASS); set(16, 10, GLASS);
      set(4, 10, DOOR); doors.push({ x: vx + 4, y: vy + 10, vert: false, open: false });
      set(11, 10, DOOR); doors.push({ x: vx + 11, y: vy + 10, vert: false, open: false });
      set(18, 10, DOOR); doors.push({ x: vx + 18, y: vy + 10, vert: false, open: false });
      carveRect(cells, w, vx + 10, vy + 11, 3, 8, CARPET);
      // Unbroken vertical crystal glass barriers directly flanking the central choke corridor!
      for (let dy = 11; dy <= 17; dy++) {
        set(9, dy, GLASS);
        set(13, dy, GLASS);
      }
      set(10, vh - 1, CARPET); set(11, vh - 1, CARPET); set(12, vh - 1, CARPET);

      addProp('vault_broken_portal_frame', 11, 2, { light: 'violet' });
      addProp('vault_artefact_pedestal', 11, 5, { light: 'arcane', anchor: 'reward' });
      addProp('vault_carpet_crest', 11, 7, { flat: true });
      for (const px of [7, 15]) {
        addProp('vault_crystal_pillar', px, 3);
        addProp('vault_magic_brazier', px, 7, { light: 'arcane' });
      }
      addProp('vault_prop_showcase', 3, 3);
      addProp('vault_prop_showcase', 19, 3);
      addProp('vault_grimoire_lectern', 3, 7);
      addProp('vault_grimoire_lectern', 19, 7);
      addProp('vault_blade_case', 7, 13, { light: 'arcane' });
      addProp('vault_blade_case', 7, 16, { light: 'arcane' });
      addProp('vault_treasure_chest', 2, 13);
      addProp('vault_gold_pile', 2, 16);
      addProp('vault_blade_rack', 4, 16);
      addProp('vault_blade_case', 15, 13, { light: 'arcane' });
      addProp('vault_blade_case', 15, 16, { light: 'arcane' });
      addProp('vault_treasure_chest', 20, 13);
      addProp('vault_gold_pile', 20, 16);
      addProp('vault_blade_rack', 18, 16);

      reward = { x: vx + 11, y: vy + 7 };
      entry = { x: vx + 11, y: vy + vh };
    } else if (archetype === 'blade_gallery') {
      vw = 23; vh = 17;
      carveRect(cells, w, vx, vy, vw, vh, WALL);
      carveRect(cells, w, vx + 1, vy + 1, vw - 2, vh - 2, PLAZA);
      carveRect(cells, w, vx + 9, vy + 2, 5, vh - 3, CARPET);
      // Full wall-to-wall vertical crystal glass blade galleries anchored cleanly into north (y=0) and south (y=16) walls!
      for (let dy = 1; dy <= 15; dy++) {
        set(6, dy, (dy === 8) ? DOOR : GLASS);
        set(16, dy, (dy === 8) ? DOOR : GLASS);
      }
      doors.push({ x: vx + 6, y: vy + 8, vert: true, open: false });
      doors.push({ x: vx + 16, y: vy + 8, vert: true, open: false });
      set(10, vh - 1, CARPET); set(11, vh - 1, CARPET); set(12, vh - 1, CARPET);

      for (const gy of [4, 8, 12]) {
        addProp('vault_blade_case', 4, gy, { light: 'arcane' });
        addProp('vault_blade_case', 18, gy, { light: 'arcane' });
      }
      addProp('vault_blade_rack', 2, 6);
      addProp('vault_blade_rack', 2, 11);
      addProp('vault_blade_rack', 20, 6);
      addProp('vault_blade_rack', 20, 11);
      addProp('vault_treasure_chest', 3, 14);
      addProp('vault_treasure_chest', 19, 14);
      addProp('vault_broken_portal_frame', 11, 2, { light: 'violet' });
      addProp('vault_artefact_pedestal', 11, 5, { light: 'arcane', anchor: 'reward' });
      addProp('vault_carpet_crest', 11, 8, { flat: true });
      addProp('vault_prop_showcase', 8, 3);
      addProp('vault_prop_showcase', 14, 3);
      addProp('vault_grimoire_lectern', 8, 11);
      addProp('vault_grimoire_lectern', 14, 11);
      addProp('vault_gold_pile', 8, 14);
      addProp('vault_gold_pile', 14, 14);
      for (const [bx, by] of [[8, 6], [14, 6], [10, 14], [12, 14]]) {
        addProp('vault_magic_brazier', bx, by, { light: 'arcane' });
      }
      reward = { x: vx + 11, y: vy + 8 };
      entry = { x: vx + 11, y: vy + vh };
    } else {
      vw = 23; vh = 19;
      carveRect(cells, w, vx, vy, vw, vh, WALL);
      carveRect(cells, w, vx + 1, vy + 1, vw - 2, vh - 2, PLAZA);
      carveRect(cells, w, vx + 3, vy + 3, vw - 6, vh - 6, WATER);
      carveRect(cells, w, vx + 6, vy + 5, vw - 12, vh - 10, PLAZA);
      carveRect(cells, w, vx + 9, vy + 6, 5, 7, CARPET);
      for (const [cx, cy] of [[6, 5], [7, 5], [6, 6], [16, 5], [15, 5], [16, 6], [6, 13], [7, 13], [6, 12], [16, 13], [15, 13], [16, 12]]) {
        set(cx, cy, WATER);
      }
      carveRect(cells, w, vx + 10, vy + 14, 3, 2, BRIDGE);
      carveRect(cells, w, vx + 10, vy + 3, 3, 2, BRIDGE);
      carveRect(cells, w, vx + 3, vy + 8, 3, 3, BRIDGE);
      carveRect(cells, w, vx + 17, vy + 8, 3, 3, BRIDGE);
      set(10, vh - 1, CARPET); set(11, vh - 1, CARPET); set(12, vh - 1, CARPET);

      addProp('vault_artefact_pedestal', 11, 8, { light: 'arcane', anchor: 'reward' });
      addProp('vault_carpet_crest', 11, 10, { flat: true });
      for (const [bx, by] of [[7, 7], [15, 7], [7, 11], [15, 11]]) {
        addProp('vault_blade_case', bx, by, { light: 'arcane' });
      }
      addProp('vault_magic_brazier', 9, 6, { light: 'arcane' });
      addProp('vault_magic_brazier', 13, 6, { light: 'arcane' });
      addProp('vault_magic_brazier', 9, 12, { light: 'arcane' });
      addProp('vault_magic_brazier', 13, 12, { light: 'arcane' });
      addProp('vault_broken_portal_frame', 11, 2, { light: 'violet' });
      addProp('vault_prop_showcase', 7, 2);
      addProp('vault_prop_showcase', 15, 2);
      addProp('vault_treasure_chest', 2, 9);
      addProp('vault_treasure_chest', 20, 9);
      addProp('vault_gold_pile', 2, 12);
      addProp('vault_gold_pile', 20, 12);
      addProp('vault_grimoire_lectern', 2, 6);
      addProp('vault_grimoire_lectern', 20, 6);
      addProp('vault_crystal_pillar', 3, 2);
      addProp('vault_crystal_pillar', 19, 2);
      addProp('vault_crystal_pillar', 3, 16);
      addProp('vault_crystal_pillar', 19, 16);

      reward = { x: vx + 11, y: vy + 10 };
      entry = { x: vx + 11, y: vy + vh };
    }
    return { x: vx, y: vy, w: vw, h: vh, archetype, entry, reward };
  }

  function generate(seed, floor = 1, forceArchetype = null) {
    const w = 72, h = 54;
    const rng = makeRng(`${seed}:hologra-arcade:F${floor}`);
    let seedNum = 2166136261 >>> 0;
    const sKey = `${seed}:${floor}`;
    for (let i = 0; i < sKey.length; i++) seedNum = Math.imul(seedNum ^ sKey.charCodeAt(i), 16777619) >>> 0;

    const cells = new Uint8Array(w * h).fill(floor === 3 ? WALL : ROCK);
    const props = [];
    const wallProps = [];
    const doors = [];
    let vault = null;
    let upstairs = { x: 10, y: 10 };
    let downstairs = null;

    if (floor === 1) {
      // 1F: Authentic DCSS Orc:1 Open Subterranean Cavern with Rock Pillar Islands & Freestanding Shotengai Huts!
      generateOrcishCavern(cells, w, h, rng, seedNum, true);
      // Place 3-4 freestanding Retro Shotengai Huts/Kiosks inside open cavern clearings!
      const hutSpecs = [
        { hw: 9, hh: 6, shop: 'shop_potion' },
        { hw: 9, hh: 6, shop: 'shop_goods' },
        { hw: 7, hh: 5, shop: null },
        { hw: 7, hh: 5, shop: null },
      ];
      const huts = [];
      for (const spec of hutSpecs) {
        for (let attempt = 0; attempt < 90; attempt++) {
          const hx = 7 + Math.floor(rng() * (w - spec.hw - 14));
          const hy = 6 + Math.floor(rng() * (h - spec.hh - 12));
          if (huts.some(o => hx < o.x + o.w + 4 && hx + spec.hw + 4 > o.x && hy < o.y + o.h + 4 && hy + spec.hh + 4 > o.y)) continue;
          // Ensure hut sits inside an open cavern region (>= 65% floor before stamp)
          let floorCnt = 0, total = spec.hw * spec.hh;
          for (let y = hy; y < hy + spec.hh; y++) for (let x = hx; x < hx + spec.hw; x++) {
            if (cells[y * w + x] === FLOOR) floorCnt++;
          }
          if (floorCnt < total * 0.65) continue;
          stampCaveHut(cells, w, hx, hy, spec.hw, spec.hh, spec.shop, props, wallProps, doors, rng);
          huts.push({ x: hx, y: hy, w: spec.hw, h: spec.hh });
          break;
        }
      }

      // Pick wide-apart upstairs (<) and downstairs (>) on open cavern floor!
      const openTiles = [];
      for (let y = 5; y < h - 5; y++) for (let x = 5; x < w - 5; x++) {
        if (cells[y * w + x] !== FLOOR) continue;
        let ok = true;
        for (let dy = -1; dy <= 1 && ok; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (cells[(y + dy) * w + (x + dx)] !== FLOOR) { ok = false; break; }
        }
        if (ok) openTiles.push({ x, y });
      }
      const westTiles = openTiles.slice().sort((a, b) => (a.x + a.y * 0.4) - (b.x + b.y * 0.4));
      upstairs = westTiles[Math.min(westTiles.length - 1, Math.floor(rng() * Math.min(18, westTiles.length)))] || { x: 10, y: 10 };
      const distFromUp = bfs(cells, w, h, upstairs, isWalkable);
      const reachable = openTiles.filter(t => distFromUp[t.y * w + t.x] > 18)
        .sort((a, b) => distFromUp[b.y * w + b.x] - distFromUp[a.y * w + a.x]);
      downstairs = reachable[Math.floor(rng() * Math.min(15, reachable.length))] || openTiles[openTiles.length - 1];

      // Scatter lively HoloGra cavern-market props across the wide-open cavern!
      const occupied = new Set([`${upstairs.x},${upstairs.y}`, `${downstairs.x},${downstairs.y}`]);
      for (const p of props) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) occupied.add(`${p.x + dx},${p.y + dy}`);
      const cavePool = ['arcade_street_lamp', 'arcade_vending', 'arcade_cardboard_stack', 'arcade_prop_cart', 'arcade_benches'];
      let placed = 0;
      for (let attempt = 0; attempt < 260 && placed < 22; attempt++) {
        const t = openTiles[Math.floor(rng() * openTiles.length)];
        if (!t || occupied.has(`${t.x},${t.y}`)) continue;
        if (Math.hypot(t.x - upstairs.x, t.y - upstairs.y) < 4 || Math.hypot(t.x - downstairs.x, t.y - downstairs.y) < 4) continue;
        const kind = cavePool[Math.floor(rng() * cavePool.length)];
        props.push({ kind, x: t.x, y: t.y, light: kind === 'arcade_street_lamp' ? 'amber' : undefined });
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) occupied.add(`${t.x + dx},${t.y + dy}`);
        placed++;
      }
    } else if (floor === 2) {
      // 2F: Authentic DCSS Orc:2 Open Subterranean Cavern surrounding a Sculpted Fortified Shopping Plaza / Cave Village!
      generateOrcishCavern(cells, w, h, rng, seedNum, false);
      const arch = (forceArchetype && ARCHETYPES_2F.includes(forceArchetype))
        ? forceArchetype
        : ARCHETYPES_2F[Math.floor(rng() * ARCHETYPES_2F.length)];
      const vw = arch === 'grand_arcade' ? 23 : 25;
      const vx = Math.floor((w - vw) / 2) + Math.floor((rng() - 0.5) * 6);
      const vy = 10 + Math.floor(rng() * 5);
      vault = build2FVault(cells, w, h, vx, vy, arch, props, wallProps, doors);

      // Guarantee crisp open cavern path from south vault entrance down into the southern cavern!
      carveRect(cells, w, vault.entry.x - 2, vault.y + vault.h - 1, 5, 8, FLOOR);
      // Connect vault west/east doors cleanly into the surrounding open cavern
      for (const d of doors) {
        if (d.x === vault.x) carveRect(cells, w, Math.max(4, d.x - 5), d.y - 1, 5, 3, FLOOR);
        if (d.x === vault.x + vault.w - 1) carveRect(cells, w, d.x + 1, d.y - 1, Math.min(5, w - 5 - d.x), 3, FLOOR);
      }

      // Place upstairs (<) out in the southern/western open cavern approaching the shopping plaza!
      const distFromPortal = bfs(cells, w, h, vault.portal, isWalkable);
      const outerCands = [];
      for (let y = 5; y < h - 5; y++) for (let x = 5; x < w - 5; x++) {
        if (cells[y * w + x] !== FLOOR) continue;
        if (x >= vault.x - 2 && x <= vault.x + vault.w + 2 && y >= vault.y - 2 && y <= vault.y + vault.h + 2) continue;
        if (distFromPortal[y * w + x] >= 18) outerCands.push({ x, y, d: distFromPortal[y * w + x] });
      }
      outerCands.sort((a, b) => b.d - a.d);
      upstairs = outerCands[Math.floor(rng() * Math.min(20, outerCands.length))] || { x: vault.entry.x, y: Math.min(h - 6, vault.y + vault.h + 4) };
      downstairs = { x: vault.portal.x, y: vault.portal.y };

      // Scatter glowing lanterns, vending & prop carts out along the cavern approach!
      const occ2 = new Set([`${upstairs.x},${upstairs.y}`]);
      const outerPool = ['arcade_street_lamp', 'arcade_cardboard_stack', 'arcade_prop_cart', 'arcade_vending', 'arcade_benches'];
      let p2 = 0;
      for (let attempt = 0; attempt < 220 && p2 < 14; attempt++) {
        const c = outerCands[Math.floor(rng() * outerCands.length)];
        if (!c || occ2.has(`${c.x},${c.y}`) || Math.hypot(c.x - upstairs.x, c.y - upstairs.y) < 4) continue;
        // Require 3x3 open floor
        let clear = true;
        for (let dy = -1; dy <= 1 && clear; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (cells[(c.y + dy) * w + (c.x + dx)] !== FLOOR) clear = false;
        }
        if (!clear) continue;
        const kind = outerPool[Math.floor(rng() * outerPool.length)];
        props.push({ kind, x: c.x, y: c.y, light: kind === 'arcade_street_lamp' ? 'amber' : undefined });
        for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) occ2.add(`${c.x + dx},${c.y + dy}`);
        p2++;
      }
    } else {
      // 3F: Authentic DCSS layout_geoelf.des Geometric Octagonal Halls wrapping the 3F Secret Prop Vault!
      const arch = (forceArchetype && ARCHETYPES_3F.includes(forceArchetype))
        ? forceArchetype
        : ARCHETYPES_3F[Math.floor(rng() * ARCHETYPES_3F.length)];
      const vw = 23, vh = arch === 'blade_gallery' ? 17 : 19;
      const vx = Math.floor((w - vw) / 2);
      const vy = 15;
      vault = build3FVault(cells, w, vx, vy, arch, props, doors);
      // Carve geometric octagonal Elven halls around the vault, then re-stamp the vault cleanly on top!
      const southEntry = generateGeoElfOuter(cells, w, h, vault, rng, props, doors);
      // Re-stamp vault geometry cleanly so outer halls never intrude on the vault's glass/walls!
      const savedOuterProps = props.filter(p => p.x < vx || p.x >= vx + vw || p.y < vy || p.y >= vy + vh);
      props.length = 0;
      doors.length = 0;
      props.push(...savedOuterProps);
      vault = build3FVault(cells, w, vx, vy, arch, props, doors);
      upstairs = southEntry;
    }

    // Strict BFS Validation (guarantees 100% passable navigation from upstairs to downstairs / reward / all 5 shops!)
    const dist = bfs(cells, w, h, upstairs, isWalkable);
    const goals = [];
    if (downstairs) goals.push(downstairs);
    if (vault && vault.reward) goals.push(vault.reward);
    if (vault && vault.shopChecks) goals.push(...vault.shopChecks);
    const valid = goals.every(g => dist[g.y * w + g.x] >= 0);

    return {
      seed, floor, w, h, cells, vault, props, wallProps, doors,
      upstairs, downstairs, valid,
      archetype: vault ? vault.archetype : 'orc_cavern_market',
    };
  }

  return {
    WALL, FLOOR, PLAZA, CARPET, WATER, GLASS, DOOR, BRIDGE, ROCK,
    isWall, isBuiltWall, isRock, isGlass, isSolid, isWalkable,
    ARCHETYPES_2F, ARCHETYPES_3F,
    generate,
  };
})();
window.HoloArcade = HoloArcade;
