function endingTile(ending, x, y) {
  return ending.layout[y]?.[x] || ' ';
}

function endingWalkable(tile) {
  return '.=ersh'.includes(tile);
}

function pickStageEnding(seed, originalPool = false) {
  // Draw the expansion slots separately so an original slot keeps its original layout.
  const slot = Math.floor(StreetGen.random(`${seed}:large-ending:12`)() * stageEndings.length);
  if (!originalPool && slot >= 10) return stageEndings[slot];
  const random = StreetGen.random(`${seed}:stage-ending`);
  return stageEndings[Math.floor(random() * 10)];
}

function endingFootprint(ending) {
  const footprint = [];
  for (let y = 0; y < ending.depth; y++) for (let x = 0; x < ending.width; x++) {
    const tile = endingTile(ending, x, y);
    if (tile !== ' ') footprint.push({x, y, tile});
  }
  return footprint;
}

function placeStageEnding(map, ending, sites) {
  const {w, h, cells, start, upstairs, exit} = map;
  const random = StreetGen.random(`${map.seed}:ending-placement`);
  const {dist} = StreetGen.distances(map, start);
  const footprint = endingFootprint(ending);
  const candidates = [];
  for (let y = 2; y + ending.depth < h - 2; y++) for (let x = 2; x + ending.width < w - 2; x++) {
    const entryX = x + ending.entry.x;
    const entryY = y + ending.depth;
    if (dist[entryY * w + entryX] < 24) continue;
    if (cells[(entryY + 1) * w + entryX] !== StreetGen.FLOOR) continue;
    if ([start, upstairs, exit].some(p => p.x >= x - 2 && p.x < x + ending.width + 2
        && p.y >= y - 2 && p.y < entryY + 2)) continue;
    if (sites.some(p => x < p.x + p.width + 2 && x + ending.width + 2 > p.x
        && y < p.y + p.depth + 2 && entryY + 2 > p.y)) continue;
    let replaced = 0;
    for (const tile of footprint) {
      if (!endingWalkable(tile.tile) && cells[(y + tile.y) * w + x + tile.x] === StreetGen.FLOOR) replaced++;
    }
    const openFront = Number(cells[entryY * w + entryX - 1] === StreetGen.FLOOR)
      + Number(cells[entryY * w + entryX + 1] === StreetGen.FLOOR);
    const extraOpen = (ending.entries ?? [ending.entry]).slice(1).reduce((sum, e) => {
      const ox = e.dir === 'e' ? 1 : e.dir === 'w' ? -1 : 0;
      const oy = e.dir === 'n' ? -1 : e.dir === 's' || !e.dir ? 1 : 0;
      return sum + Number(cells[(y + e.y + oy) * w + (x + e.x + ox)] === StreetGen.FLOOR);
    }, 0);
    candidates.push({x, y, rank: replaced - openFront * 3 - extraOpen * 6 + random() * 16});
  }

  for (const {x, y} of candidates.sort((a, b) => a.rank - b.rank).slice(0, 64)) {
    map.cells = cells.slice();
    const vault = stampStageEnding(map, ending, footprint, x, y);
    if (!connectExtraEntrances(map, vault, footprint, sites)) continue;
    if (StreetGen.validate(map).ok) return vault;
    if (sealCutOffStageFloor(map, vault)) return vault;
  }
  map.cells = cells;
  return null;
}

function connectExtraEntrances(map, vault, footprint, sites) {
  const extras = (vault.entries ?? [vault.entry]).slice(1);
  if (!extras.length) return true;
  const {w, h, cells, start} = map;
  const inVault = new Set(footprint.map(({x: dx, y: dy}) => (vault.y + dy) * w + (vault.x + dx)));
  const blockedSite = (cx, cy) => sites.some(p =>
    cx >= p.x - 1 && cx < p.x + p.width + 1 && cy >= p.y - 1 && cy < p.y + p.depth + 1);
  // Compute TRUE exterior 5F floor cells reachable from map.start WITHOUT passing through the vault.
  const exterior = new Uint8Array(w * h);
  const sIdx = start.y * w + start.x;
  if (cells[sIdx] === StreetGen.FLOOR && !inVault.has(sIdx)) {
    exterior[sIdx] = 1;
    const eq = [start.x, start.y];
    for (let qi = 0; qi < eq.length; qi += 2) {
      const cx = eq[qi], cy = eq[qi + 1];
      for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 1 || ny < 1 || nx >= w - 1 || ny >= h - 1) continue;
        const ni = ny * w + nx;
        if (exterior[ni] || inVault.has(ni) || cells[ni] !== StreetGen.FLOOR) continue;
        exterior[ni] = 1;
        eq.push(nx, ny);
      }
    }
  }
  for (const ent of extras) {
    const ox = ent.dir === 'e' ? 1 : ent.dir === 'w' ? -1 : 0;
    const oy = ent.dir === 'n' ? -1 : ent.dir === 's' || !ent.dir ? 1 : 0;
    const sx = ent.x + ox, sy = ent.y + oy;
    if (sx < 2 || sy < 2 || sx >= w - 2 || sy >= h - 2) return false;
    if (inVault.has(sy * w + sx) || blockedSite(sx, sy)) return false;
    if (exterior[sy * w + sx]) continue;
    // Bounded BFS from (sx, sy) through exterior cells to reach a TRUE exterior 5F hallway cell.
    const startIdx = sy * w + sx;
    const prev = new Map([[startIdx, -1]]);
    const queue = [[sx, sy, 0]];
    let hit = -1;
    while (queue.length) {
      const [cx, cy, dist] = queue.shift();
      if (dist > 10) continue;
      for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 2 || ny < 2 || nx >= w - 2 || ny >= h - 2) continue;
        const nIdx = ny * w + nx;
        if (inVault.has(nIdx) || prev.has(nIdx) || blockedSite(nx, ny)) continue;
        if (exterior[nIdx]) {
          hit = cy * w + cx;
          break;
        }
        if ((cells[nIdx] === StreetGen.WALL || cells[nIdx] === StreetGen.FLOOR) && dist < 10) {
          prev.set(nIdx, cy * w + cx);
          queue.push([nx, ny, dist + 1]);
        }
      }
      if (hit >= 0) break;
    }
    if (hit < 0) return false;
    for (let cur = hit; cur >= 0; cur = prev.get(cur)) {
      cells[cur] = StreetGen.FLOOR;
      exterior[cur] = 1;
    }
  }
  return true;
}

function allVaultEntriesExteriorReachable(map, vault) {
  const entries = vault.entries ?? [vault.entry];
  if (entries.length <= 1) return true;
  const {w, h, cells, start} = map;
  const inVault = new Set(endingFootprint(vault.ending).map(({x: dx, y: dy}) => (vault.y + dy) * w + (vault.x + dx)));
  const vis = new Uint8Array(w * h);
  const sIdx = start.y * w + start.x;
  if (cells[sIdx] !== StreetGen.FLOOR || inVault.has(sIdx)) return false;
  vis[sIdx] = 1;
  const q = [start.x, start.y];
  for (let i = 0; i < q.length; i += 2) {
    const cx = q[i], cy = q[i + 1];
    for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
      const nx = cx + dx, ny = cy + dy;
      if (nx < 1 || ny < 1 || nx >= w - 1 || ny >= h - 1) continue;
      const ni = ny * w + nx;
      if (vis[ni] || inVault.has(ni) || cells[ni] !== StreetGen.FLOOR) continue;
      vis[ni] = 1;
      q.push(nx, ny);
    }
  }
  return entries.every(e => {
    const ox = e.dir === 'e' ? 1 : e.dir === 'w' ? -1 : 0;
    const oy = e.dir === 'n' ? -1 : e.dir === 's' || !e.dir ? 1 : 0;
    return vis[(e.y + oy) * w + (e.x + ox)] === 1;
  });
}

function sealCutOffStageFloor(map, vault) {
  const {w, cells, start, exit, upstairs} = map;
  const {dist} = StreetGen.distances(map, start);
  if ([exit, upstairs, vault.entry, vault.reward].some(p => dist[p.y * w + p.x] < 0)) return false;
  const pockets = [];
  for (let i = 0; i < cells.length; i++) {
    if (cells[i] === StreetGen.FLOOR && dist[i] < 0) pockets.push(i);
    if (pockets.length > 40) return false;
  }
  for (const i of pockets) cells[i] = StreetGen.WALL;
  return StreetGen.validate(map).ok;
}

function stampStageEnding(map, ending, footprint, x, y) {
  const {w, cells} = map;
  const entry = {x: x + ending.entry.x, y: y + ending.entry.y};
  const entries = (ending.entries ?? [ending.entry]).map(e => ({x: x + e.x, y: y + e.y, dir: e.dir || 's'}));
  let reward;
  let guard;
  let exitDoor;
  const wardDoors = [];
  for (const {x: dx, y: dy, tile} of footprint) {
    const point = {x: x + dx, y: y + dy};
    const index = point.y * w + point.x;
    cells[index] = endingWalkable(tile) ? StreetGen.FLOOR : '~opPvkbfd'.includes(tile) ? StreetGen.BARRIER : StreetGen.WALL;
    if (tile === 'r') reward = point;
    if (tile === 's') guard = point;
    if (tile === 'd') exitDoor = point;
    if (tile === 'h') wardDoors.push(point);
  }
  return {ending, x, y, entry, entries, reward, guard, exitDoor, wardDoors, width: ending.width, depth: ending.depth};
}

function endingFloorMaterial(ending, tile, path, x, y) {
  if (tile === '~') return 'deep';
  if (path && ['tower','rail','flood'].includes(ending.id)) return 'metal';
  if (ending.id === 'office' && y < 13 && (x >= 8 || y >= 10)) {
    return x >= 10 && x <= 17 && y >= 7 && y <= 10 ? 'carpet' : 'wood';
  }
  if (ending.liveShow) {
    const {stage, lobby} = ending.liveShow;
    const within = box => x >= box.x && x < box.x+box.width && y >= box.y && y < box.y+box.depth;
    if (within(stage)) return 'wood';
    if (within(lobby) && x>lobby.x && x<lobby.x+lobby.width-1) return 'carpet';
  }
  return ending.road ? 'stone' : 'tile';
}

function drawStageEnding(layer, ending, originX, originY, deepWater, seed = ending.id, gardenSprites, archiveConcrete) {
  const {id, width, depth, palette: [floor, trim, , accent]} = ending;
  const plantedCracks = new Map((ending.floorCracks ?? []).map(crack => [crack.y * width + crack.x, crack]));
  const paint = (color, x, y, w, h) => {
    layer.fillStyle = color;
    layer.fillRect(x, y, w, h);
  };
  paint.ctx = layer;
  const hasGate = typeof hasEndingEntranceGate === 'function' && hasEndingEntranceGate(id);
  const allEntries = ending.entries ?? [ending.entry];
  for (let y = 0; y < depth; y++) for (let x = 0; x < width; x++) {
    const tile = endingTile(ending, x, y);
    if (tile === ' ') continue;
    const atEntrance = allEntries.some(e => y >= e.y - 2 && y <= e.y && Math.abs(x - e.x) <= 2);
    layer.save();
    layer.translate((originX + x) * 32, (originY + y) * 32);
    if (tile !== '#') {
      if (tile === '~') {
        const useNewWater = (typeof STAGE_FORGE_ENABLED === 'undefined' || STAGE_FORGE_ENABLED) && typeof HoloWater !== 'undefined';
        if (useNewWater) {
          const wKind = (tx, ty) => {
            const c = endingTile(ending, tx, ty);
            if (c === '~') return 'deep';
            if (c === '#' || c === ' ') return 'wall';
            return 'land';
          };
          const nb = {
            n: wKind(x, y - 1), s: wKind(x, y + 1), e: wKind(x + 1, y), w: wKind(x - 1, y),
            nw: wKind(x - 1, y - 1), ne: wKind(x + 1, y - 1), sw: wKind(x - 1, y + 1), se: wKind(x + 1, y + 1),
          };
          HoloWater.drawTile(layer, 'deep', originX + x, originY + y, nb, 0, 0, { theme: 'dungeon' });
        } else {
          const patch = Math.floor(StreetGen.random(`flood-water:${x}:${y}`)() * 16);
          layer.drawImage(deepWater, (patch % 4) * 32, Math.floor(patch / 4) * 32, 32, 32, 0, 0, 32, 32);
        }
      } else if (id === 'rail') {
        drawServerGround(layer, ending, x, y);
      } else if (!atEntrance || (hasGate && tile !== 'e')) {
        paint(`${floor}${y < depth - 4 ? '5c' : '29'}`, 0, 0, 32, 32);
        if (id === 'archive' && archiveConcrete) {
          layer.imageSmoothingEnabled = false;
          layer.globalAlpha = 0.86;
          layer.drawImage(archiveConcrete, (x%8)*16, (y%8)*16, 16, 16, 0, 0, 32, 32);
          layer.globalAlpha = 1;
          if (x%2 === 0) paint('#29272040',0,0,1,32);
          if (y%2 === 0) paint('#29272040',0,0,32,1);
        }
        if (id === 'fan-mail') {
          if (typeof drawFanMailFloor === 'function') drawFanMailFloor(paint, ending, x, y);
          drawScatteredMail(paint, x, y);
        }
        drawLargeEndingGround(paint, ending, x, y);
        if (id === 'office') drawOfficeFloor(paint, x, y);
        if (id === 'archive' && !archiveConcrete && typeof drawArchiveFloor === 'function') drawArchiveFloor(paint, ending, x, y);
        if (id === 'mirror' && typeof drawMirrorFloor === 'function') drawMirrorFloor(paint, ending, x, y);
        if (ending.road) drawStreetSetGround(paint, ending, x, y);
        if (ending.liveShow) drawLiveShowGround(paint, ending.liveShow, x, y);
      }
      if (atEntrance && !hasGate && id === 'okayu-garage' && y < ending.entry.y) drawGarageTreads(paint,x,y);
      const path = tile === '=' || (['flood','tower','rail','mirror'].includes(id) && ending.pathUnderMarks.has(y * width + x));
      if (path && (!atEntrance || id === 'tower' || hasGate)) drawEndingPath(paint, ending, trim, accent, x, y);
      if (ending.dollyTrack) drawGardenTrack(paint, ending.dollyTrack, x, y);
      const crack = tile === '.' && plantedCracks.get(y * width + x);
      if (crack) drawTowerFloorCrack(paint, crack);
      else if (id !== 'rail' && !(id === 'okayu-garage' && garageFloorIsClear(tile, x, y))
          && !(id === 'oozora-police' && policeFloorIsClear(tile, x, y))) {
        FloorOvergrowth.draw(layer, endingFloorMaterial(ending, tile, path, x, y), seed, originX+x, originY+y, 0, 0);
      }
      if (tile === 'o') drawEndingProp(paint, id, trim, accent, id === 'mirror' ? x % 3 : (x + y) % 2);
      if (id === 'flood' && 'vkb'.includes(tile)) drawFloodPlatformProp(paint, tile);
      if (tile === 'e') {
        if (!hasGate) {
          paint('#2e302e', 0, 28, 32, 2);
          paint('#777266', 0, 28, 32, 1);
          for (const x of [2, 25]) paint('#a18a53', x, 25, 5, 1);
        }
      }
      if (tile === 'e' && id === 'okayu-garage' && !hasGate) drawGarageShutter(paint);
      if (tile === 'r') drawEndingReward(paint);
      if (tile === 'r' && !hasGate && (id === 'okayu-garage' || id === 'oozora-police')) drawGarageRewardLid(paint);
    }
    layer.restore();
  }
  for (const {kind, x, y} of ending.floodedEquipment ?? []) {
    layer.save();
    layer.translate((originX + x) * 32, (originY + y) * 32);
    drawFloodedEquipment(paint, kind);
    layer.restore();
  }
  if (id === 'garden') {
    layer.save();
    layer.translate(originX*32,originY*32);
    drawGardenYard(layer,ending);
    layer.restore();
  }
  const drawScenery = {live: drawLiveShowScenery, street: drawStreetSetScenery, office: drawOfficeScenery, tower: drawTowerScenery, archive: drawFilmArchiveScenery, mirror: drawDressingRoomScenery, rail: drawModelRailScenery, 'fan-mail': drawMailScenery, 'family-bakery': drawBakeryScenery, 'oozora-police': drawPoliceScenery, 'okayu-garage': drawGarageScenery, 'fubuki-er': drawHospitalScenery}[id];
  if (id === 'rail') {
    layer.save();
    layer.translate(originX * 32, originY * 32);
    drawServerShadows(layer, ending.scenery);
    layer.restore();
  }
  for (const scenery of ending.scenery ?? []) {
    layer.save();
    layer.translate((originX + scenery.x) * 32, (originY + scenery.y) * 32);
    if (id === 'garden') drawGardenScenery(layer, gardenSprites, scenery);
    else if (drawScenery) drawScenery(paint, scenery);
    else drawLargeEndingScenery(paint, scenery);
    layer.restore();
  }
  for (const {x, y} of ending.wallFixtures) {
    layer.save();
    layer.translate((originX + x) * 32, (originY + y) * 32);
    drawEndingFixture(paint, id, 'wall', accent);
    layer.restore();
  }
  for (let y = 0; y < depth; y++) for (let x = 0; x < width; x++) {
    if (endingTile(ending, x, y) !== 'p') continue;
    layer.save();
    layer.translate((originX + x) * 32, (originY + y) * 32);
    drawEndingFixture(paint, id, 'floor', accent, x % 2 === 1);
    layer.restore();
  }
  if (typeof drawEndingEntranceGate === 'function') {
    drawEndingEntranceGate(layer, ending, originX, originY);
  }
}

function drawFloodPlatformProp(paint, tile) {
  if (paint.ctx && typeof drawEndingForgeGrounded === 'function') {
    const key = tile === 'v' ? 'flood_valve_v' : tile === 'k' ? 'flood_cable_k' : 'flood_breaker_b';
    if (drawEndingForgeGrounded(paint.ctx, key, 16, 29, 11, 3)) return;
  }
  paint('#20252ac0', 4, 22, 24, 6);
  if (tile === 'v') {
    paint('#343938', 6, 19, 21, 8);
    paint('#73776a', 7, 20, 19, 2);
    paint('#344748', 12, 10, 9, 12);
    paint('#687978', 13, 11, 2, 9);
    paint('#513d35', 10, 5, 13, 12);
    paint('#ab785b', 11, 6, 11, 10);
    paint('#503e36', 14, 8, 5, 6);
    paint('#cf9b72', 11, 6, 11, 2);
    paint('#9b7457', 16, 7, 1, 8);
    paint('#9b7457', 12, 10, 9, 1);
    paint('#c6a972', 8, 24, 4, 1);
    paint('#c6a972', 21, 24, 4, 1);
  } else if (tile === 'k') {
    paint('#292e30', 9, 8, 13, 17);
    paint('#705844', 10, 9, 11, 14);
    paint('#957c5d', 11, 9, 9, 2);
    for (const x of [9, 21]) {
      paint('#424b4a', x - 2, 10, 4, 14);
      paint('#7a8377', x - 2, 10, 1, 12);
    }
    for (const y of [12, 15, 18]) paint('#353b3b', 11, y, 9, 2);
    paint('#353b3b', 18, 21, 2, 5);
    paint('#353b3b', 19, 25, 9, 2);
    paint('#9b8055', 26, 25, 3, 2);
  } else {
    paint('#303b40', 4, 9, 24, 15);
    paint('#56666a', 5, 9, 22, 12);
    paint('#87908a', 6, 9, 20, 1);
    paint('#405158', 6, 16, 20, 6);
    paint('#616962', 6, 22, 20, 2);
    for (const x of [8, 22]) paint('#a9936e', x, 15, 2, 5);
    paint('#252d32', 12, 12, 8, 2);
  }
}

function drawFloodedEquipment(paint, kind) {
  if (paint.ctx && typeof drawEndingForgeGrounded === 'function') {
    const spec = {
      rack: ['flood_submerged_rack', 64, 48, 128],
      pump: ['flood_submerged_pump', 32, 48, 64],
      footing: ['flood_submerged_footing', 32, 26, 64],
      pipe: ['flood_submerged_pipe', 64, 48, 128],
    }[kind];
    if (spec) {
      const [key, cx, bottomY, span] = spec;
      const img = typeof getEndingForge === 'function' ? getEndingForge(key) : null;
      if (img) {
        // Dark submerged reflection shadow & waterline ripples beneath the pure-1x sprite
        const w = Math.min(span - 8, img.naturalWidth + 6);
        paint('#041c27a8', Math.round(cx - w / 2), bottomY - 6, w, 11);
        drawEndingForgeGrounded(paint.ctx, key, cx, bottomY, 0, 0);
        // Crisp 1px surface water ripples lapping over bottom waterline
        paint('#0d3845b8', Math.round(cx - img.naturalWidth / 2) + 2, bottomY - 3, img.naturalWidth - 4, 3);
        paint('#5e8f9290', Math.round(cx - img.naturalWidth / 2) - 2, bottomY - 1, Math.round(img.naturalWidth * 0.34), 1);
        paint('#6ca0a180', Math.round(cx + img.naturalWidth * 0.08), bottomY + 1, Math.round(img.naturalWidth * 0.36), 1);
        paint('#3d6f7980', Math.round(cx - img.naturalWidth * 0.22), bottomY + 3, Math.round(img.naturalWidth * 0.44), 1);
        return;
      }
    }
  }
  if (kind === 'rack') {
    paint('#041d27c0', 7, 25, 112, 27);
    paint('#203a40', 11, 15, 106, 27);
    paint('#334950', 10, 12, 108, 23);
    paint('#62736d', 13, 12, 102, 2);
    paint('#26383d', 13, 16, 102, 16);
    for (const x of [14, 47, 80]) {
      paint('#495a5d', x, 17, 29, 13);
      paint('#687872', x, 17, 29, 1);
      paint('#253841', x + 3, 20, 18, 7);
      paint('#396067', x + 4, 21, 16, 4);
      paint(x === 47 ? '#a98459' : '#699a92', x + 24, 21, 2, 2);
      paint('#253841', x + 24, 25, 2, 2);
    }
    for (const x of [15, 51, 105]) {
      paint('#40534e', x, 35, 5, 9);
      paint('#51706b', x, 36, 2, 4);
      paint('#476b6e8f', x - 3, 43, 12, 1);
    }
    paint('#0c3440a3', 11, 38, 106, 6);
    paint('#65919080', 6, 38, 16, 1);
    paint('#65919080', 74, 40, 24, 1);
    paint('#3b656b90', 108, 47, 15, 1);
  } else if (kind === 'pump') {
    paint('#051e29bd', 8, 16, 48, 35);
    paint('#273d3d', 9, 30, 45, 17);
    paint('#4f625c', 10, 31, 43, 2);
    paint('#354a4c', 15, 13, 28, 28);
    paint('#63766e', 16, 13, 26, 2);
    paint('#485e60', 17, 16, 24, 18);
    paint('#2f474b', 19, 18, 7, 12);
    for (const y of [19, 23, 27]) paint('#29393b', 29, y, 9, 2);
    paint('#624d3b', 41, 21, 11, 10);
    paint('#8f7356', 41, 21, 10, 2);
    paint('#493c34', 46, 26, 7, 12);
    paint('#507476a6', 7, 39, 24, 1);
    paint('#32808a70', 35, 43, 23, 1);
  } else if (kind === 'footing') {
    paint('#071e29ac', 4, 14, 51, 12);
    for (const [x, y, w] of [[7, 9, 22], [29, 13, 15], [46, 16, 8]]) {
      paint('#37484a', x, y, w, 9);
      paint('#59615a', x, y, w, 3);
      paint('#71776a', x, y, 7, 1);
    }
    paint('#786a50', 13, 5, 2, 6);
    paint('#566863', 35, 9, 2, 6);
    paint('#2c64727d', 7, 19, 24, 2);
    paint('#76908b63', 28, 21, 16, 1);
  } else {
    paint('#041e29ae', 6, 18, 111, 12);
    paint('#041e29ae', 98, 21, 20, 28);
    paint('#384e50', 11, 14, 99, 9);
    paint('#384e50', 102, 19, 9, 26);
    paint('#6b7362', 12, 14, 96, 2);
    paint('#526560', 102, 20, 2, 23);
    for (const x of [19, 48, 79]) {
      paint('#31413e', x, 12, 7, 13);
      paint('#748076', x, 12, 3, 9);
    }
    paint('#162f37', 101, 39, 12, 8);
    paint('#5e77776c', 95, 44, 23, 1);
  }
}

function drawEndingPath(paint, ending, trim, accent, x, y) {
  const {id} = ending;
  if (id === 'flood') {
    const bridge=floodServiceBridge;
    if (x===bridge.x && y>=bridge.y && y<bridge.y+bridge.length) {
      // A continuous span with open seams and flush end plates on the landings.
      paint('#454843',0,0,32,32);
      paint('#848372',0,0,3,32);
      paint('#62665e',29,0,3,32);
      for (let row=1; row<32; row+=4) {
        paint('#858579',4,row,24,2);
        paint('#60655d',4,row+2,24,1);
      }
      if (y===bridge.y || y===bridge.y+bridge.length-1) {
        const at=y===bridge.y?0:28;
        paint('#695f46',0,at,32,4);
        for (const col of [2,8,21,27]) paint('#baa276',col,at+1,3,2);
      }
      return;
    }
    const forge = typeof STAGE_FORGE_ENABLED === 'undefined' || STAGE_FORGE_ENABLED;
    if (forge) {
      const h = ((x * 73856093) ^ (y * 19349663)) >>> 0;
      const baseTone = ['#6d6c65', '#737168', '#686862', '#706e66'][h & 3];
      paint(baseTone, 0, 0, 32, 32);
      // Merge alternating horizontal catwalk plates into calmer 64x32 bolted steel decks
      const leftSame = endingTile(ending, x - 1, y) === '=' && ((x + y) % 2 === 1);
      paint('#4c4b45', 0, 0, 32, 1);
      paint('#838076', 1, 1, 30, 1);
      if (!leftSame) {
        paint('#4c4b45', 0, 0, 1, 32);
        paint('#7f7c73', 1, 2, 1, 28);
      }
      // Subtle low-contrast non-slip deck ribs & corner bolts
      for (const row of [9, 19]) {
        paint('#616059', 4, row, 24, 1);
        paint('#7a786f', 4, row + 1, 24, 1);
      }
      paint('#4b4a44', 3, 3, 2, 2); paint('#949085', 3, 3, 1, 1);
      paint('#4b4a44', 27, 26, 2, 2); paint('#949085', 27, 26, 1, 1);
      if ((h & 7) === 0) paint('#5d584f', 7 + (h % 12), 12 + ((h >> 4) % 9), 7, 2);
    } else {
      paint((x * 5 + y * 3) % 4 === 0 ? '#77736a' : '#706d64', 0, 0, 32, 32);
      paint('#504e47', 0, 0, 32, 1);
      paint('#504e47', 0, 0, 1, 32);
      for (const row of [6, 13, 20, 27]) {
        paint('#58564e', 3, row, 26, 2);
        paint('#878278', 3, row + 2, 26, 1);
      }
    }
    if (endingTile(ending, x, y - 1) === '~') paint('#aaa18d', 1, 0, 31, 2);
    if (endingTile(ending, x - 1, y) === '~') paint('#a49b89', 0, 1, 2, 30);
    if (endingTile(ending, x + 1, y) === '~') paint('#a49b89', 30, 1, 2, 30);
    if (endingTile(ending, x, y + 1) === '~') {
      paint('#978d77', 0, 27, 32, 2);
      paint('#3e3c35', 0, 29, 32, 3);
    }
    if (endingTile(ending, x, y - 1) === '.') {
      paint('#4b4841', 0, 0, 32, 2);
      paint('#766f60', 0, 2, 32, 4);
      paint('#928878', 0, 3, 32, 1);
      paint('#5b574e', 0, 6, 32, 1);
    }
  } else if (id === 'rail') {
    const trackAt = (col, row) => endingTile(ending, col, row) === '=' || ending.pathUnderMarks.has(row * ending.width + col);
    const west = trackAt(x - 1, y);
    const east = trackAt(x + 1, y);
    const north = trackAt(x, y - 1);
    const south = trackAt(x, y + 1);
    const forge = typeof STAGE_FORGE_ENABLED === 'undefined' || STAGE_FORGE_ENABLED;
    if (west !== east && north !== south) {
      drawModelTrackBend(paint, east, north);
      return;
    }
    const horizontal = west || east;
    const vertical = north || south;
    const hLeft = horizontal && vertical && !west ? 8 : 0;
    const hRight = horizontal && vertical && !east ? 24 : 32;
    const vTop = horizontal && vertical && !north ? 8 : 0;
    const vBot = horizontal && vertical && !south ? 24 : 32;
    if (forge) {
      // 16-bit ballasted gravel bed, beveled oak sleepers, brushed-steel twin rails & brass tie plates
      if (horizontal) {
        paint('#25221d', hLeft, 4, hRight - hLeft, 24);
        paint('#443c34', hLeft, 5, hRight - hLeft, 22);
        for (const slot of [2, 10, 18, 26]) {
          if (slot < hLeft || slot + 3 > hRight) continue;
          paint('#2b2119', slot - 1, 5, 4, 22);
          paint('#7d6348', slot, 5, 3, 22);
          paint('#9f8362', slot, 5, 1, 22);
          paint('#5a4633', slot + 2, 6, 1, 20);
        }
      }
      if (vertical) {
        paint('#25221d', 4, vTop, 24, vBot - vTop);
        paint('#443c34', 5, vTop, 22, vBot - vTop);
        for (const slot of [2, 10, 18, 26]) {
          if (slot < vTop || slot + 3 > vBot) continue;
          paint('#2b2119', 5, slot - 1, 22, 4);
          paint('#7d6348', 5, slot, 22, 3);
          paint('#9f8362', 5, slot, 22, 1);
          paint('#5a4633', 6, slot + 2, 20, 1);
        }
      }
      const isCrossing = (y === 22 && ((x >= 20 && x <= 22) || (x >= 32 && x <= 33)))
        || (y === 4 && x >= 20 && x <= 22);
      const powered = !isCrossing && !(horizontal && vertical) && (((x + y) % 7) === 0);
      const railHi = powered ? '#f0cf65' : '#cfd2c4';
      const railMid = powered ? '#c79238' : '#87908a';
      const railLo = powered ? '#7a5220' : '#464e4d';
      for (const rail of [9, 21]) {
        if (horizontal) {
          paint('#1c2122', hLeft, rail - 1, hRight - hLeft, 4);
          paint(railHi, hLeft, rail, hRight - hLeft, 1);
          paint(railMid, hLeft, rail + 1, hRight - hLeft, 1);
          paint(railLo, hLeft, rail + 2, hRight - hLeft, 1);
          for (const slot of [2, 10, 18, 26]) {
            if (slot >= hLeft && slot + 2 <= hRight) paint('#baa370', slot, rail - 1, 2, 1);
          }
        }
        if (vertical) {
          paint('#1c2122', rail - 1, vTop, 4, vBot - vTop);
          paint(railHi, rail, vTop, 1, vBot - vTop);
          paint(railMid, rail + 1, vTop, 1, vBot - vTop);
          paint(railLo, rail + 2, vTop, 1, vBot - vTop);
          for (const slot of [2, 10, 18, 26]) {
            if (slot >= vTop && slot + 2 <= vBot) paint('#baa370', rail - 1, slot, 1, 2);
          }
        }
      }
      if (powered) {
        // Subtle glowing redstone powered-rail strip down the center (Sora Train booster)
        if (horizontal) {
          paint('#7d201c', 4, 15, 24, 2);
          paint('#e04838', 6, 15, 20, 1);
        } else if (vertical) {
          paint('#7d201c', 15, 4, 2, 24);
          paint('#e04838', 15, 6, 1, 20);
        }
      }
      if (isCrossing) {
        // Planked oak pedestrian level crossing over Sora Train track
        for (const row of [3, 12, 17, 25]) {
          paint('#33281e', 0, row - 1, 32, 5);
          paint('#8e7355', 0, row, 32, 3);
          paint('#b89b74', 0, row, 32, 1);
          paint('#6a543d', 0, row + 2, 32, 1);
        }
      }
      return;
    }
    if (horizontal) {
      paint('#362e27', 0, 5, 32, 22);
      for (const slot of [2, 11, 21, 29]) paint('#74624d', slot, 5, 2, 22);
    }
    if (vertical) {
      paint('#362e27', 5, 0, 22, 32);
      for (const slot of [2, 11, 21, 29]) paint('#74624d', 5, slot, 22, 2);
    }
    for (const rail of [9, 22]) {
      if (horizontal) {
        paint('#272d2c', 0, rail, 32, 3);
        paint('#b0a493', 0, rail, 32, 1);
      }
      if (vertical) {
        paint('#272d2c', rail, 0, 3, 32);
        paint('#b0a493', rail, 0, 1, 32);
      }
    }
    if (y === 22 && ((x >= 20 && x <= 22) || (x >= 31 && x <= 32))) {
      for (const row of [3, 12, 17, 25]) {
        paint('#847464', 0, row, 32, 4);
        paint('#a38f76', 0, row, 32, 1);
      }
    }
  } else if (id === 'tower') {
    drawTowerWalkway(paint, ending, x, y);
  } else if (id === 'garden' && typeof drawGardenPath === 'function' && (typeof STAGE_FORGE_ENABLED === 'undefined' || STAGE_FORGE_ENABLED)) {
    drawGardenPath(paint, ending, x, y);
  } else if (id === 'archive' && typeof drawArchiveIntakePath === 'function' && (typeof STAGE_FORGE_ENABLED === 'undefined' || STAGE_FORGE_ENABLED)) {
    drawArchiveIntakePath(paint, ending, x, y);
  } else if (id === 'mirror' && typeof drawMirrorPath === 'function' && (typeof STAGE_FORGE_ENABLED === 'undefined' || STAGE_FORGE_ENABLED)) {
    drawMirrorPath(paint, ending, x, y);
  } else {
    paint(`${trim}50`, 1, 1, 30, 30);
    if ((x + y) % 3 === 0) paint(`${accent}8c`, 4 + (x * 3 + y * 7) % 9, 5, 8, 1);
    paint('#11192339', 2, 28, 28, 2);
  }
}

function drawModelTrackBend(paint, east, north) {
  const forge = typeof STAGE_FORGE_ENABLED === 'undefined' || STAGE_FORGE_ENABLED;
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const dx = east ? 31-x : x;
    const dy = north ? y : 31-y;
    const radius = Math.round(Math.hypot(dx, dy));
    if (radius < 4 || radius > 27) continue;
    let color = forge ? '#443c34' : '#362e27';
    if (forge && (radius === 4 || radius === 27)) color = '#25221d';
    else if (Math.cos(12 * Math.atan2(dy, dx)) > 0.80) color = forge ? '#8a6f52' : '#74624d';
    if ((radius >= 8 && radius < 12) || (radius >= 20 && radius < 24)) color = forge ? '#1c2122' : '#272d2c';
    if (radius === 9 || radius === 21) color = forge ? '#cfd2c4' : '#b0a493';
    else if (forge && (radius === 10 || radius === 22)) color = '#87908a';
    paint(color, x, y, 1, 1);
  }
}

function drawEndingProp(p, id, trim, accent, alternate) {
  if (p.ctx && typeof drawEndingForgeGrounded === 'function') {
    if (id === 'flood' && drawEndingForgeGrounded(p.ctx, 'flood_console_o', 16, 29, 11, 3)) return;
    if (id === 'street') {
      const key = alternate ? 'street_prop_barrier' : 'street_prop_crate_flat';
      if (drawEndingForgeGrounded(p.ctx, key, 16, 29, 11, 3)) return;
    }
    if (id === 'mirror') {
      const key = ['mirror_prop_oval', 'mirror_prop_tall', 'mirror_prop_wide'][alternate % 3];
      if (drawEndingForgeGrounded(p.ctx, key, 16, 30, 10, 3)) return;
    }
    if (id === 'rail' && drawEndingForgeGrounded(p.ctx, 'rail_prop_chest_o', 16, 30, 11, 3)) return;
  }
  if (id !== 'mirror') p('#10131aa0', 3, 23, 27, 6);
  if (id === 'flood') {
    p('#202f3a', 4, 5, 24, 20);
    p('#526c79', 5, 5, 22, 9);
    p('#2d3f4b', 7, 8, 19, 15);
    p('#1e2b35', 8, 10, 13, 8);
    p('#539b9f', 9, 11, 11, 5);
    p('#79b5b1', 10, alternate ? 12 : 14, 8, 1);
    p(accent, 23, 11, 2, 2);
    for (const x of [7, 24]) p(trim, x, 23, 2, 5);
  } else if (id === 'street') {
    if (alternate) {
      p('#3d352d', 5, 4, 22, 20);
      p('#846a50', 6, 5, 20, 17);
      p('#ab8761', 8, 7, 16, 2);
      p('#594b3b', 8, 10, 16, 9);
      for (const x of [8, 24]) {
        p('#656f6a', x, 19, 2, 9);
        p('#90988a', x - 2, 27, 6, 1);
      }
    } else {
      p('#3a2e28', 2, 18, 28, 8);
      p('#725943', 4, 12, 26, 9);
      p('#4a6b68', 6, 5, 20, 12);
      p('#7d9794', 8, 5, 16, 2);
      for (const x of [6, 25]) p(accent, x, 25, 3, 2);
    }
  } else if (id === 'tower') {
    p('#343e53', 7, 23, 19, 4);
    p('#8391a3', 15, 4, 3, 22);
    p('#a1a9b5', 10, 8, 14, 2);
    p('#66788e', 7, 13, 19, 2);
    p('#66788e', 10, 18, 14, 1);
    for (const x of [8, 22]) p('#536478', x, 11, 2, 12);
    p(accent, 15, 3, 3, 3);
  } else if (id === 'garden') {
    p('#473b32', 2, 14, 28, 13);
    p('#927657', 4, 15, 24, 3);
    p('#69543a', 4, 22, 24, 4);
    p('#304f3b', 6, 9, 20, 12);
    p('#46765a', 9, 6, 15, 12);
    p('#608866', 6, 10, 21, 5);
    p('#6e9a72', 12, 5, 9, 5);
    p(alternate ? '#d49783' : '#cbbe77', 11, 8, 3, 3);
    p('#9daf67', 20, 11, 3, 3);
  } else if (id === 'archive') {
    p('#3b3835', 4, 4, 24, 22);
    p('#82715a', 5, 4, 22, 2);
    p('#5a5246', 6, 6, 20, 17);
    for (const y of [7, 16]) {
      p('#292e34', 7, y, 18, 7);
      for (const x of [8, 13, 19]) {
        p('#819089', x, y + 1, 4, 3);
        p(accent, x, y + 4, 2, 1);
      }
    }
  } else if (id === 'mirror') {
    const [width, height] = [[14, 18], [14, 26], [22, 21]][alternate];
    const left = Math.floor((32 - width) / 2);
    p('#28272b70', left - 1, 27, width + 3, 2);
    for (const leg of [left + 1, left + width - 3]) {
      p('#8e7f75', leg, 24, 2, 4);
      p('#5b5053', leg - 1, 27, 4, 1);
    }
    drawSmallDressingMirror(p, left, 26 - height, width, height);
  } else if (id === 'rail') {
    p('#4a4537', 4, 12, 24, 12);
    p('#a18d65', 6, 11, 20, 5);
    p('#49352b', 5, 3, 22, 10);
    p('#9e6f4f', 8, 3, 16, 7);
    p('#bd8865', 11, 2, 10, 2);
    p('#30373a', 10, 14, 12, 7);
    p('#6b8983', 11, 15, 10, 5);

  }
}

function drawEndingReward(paint) {
  if (paint.ctx && typeof drawEndingForgeGrounded === 'function') {
    if (drawEndingForgeGrounded(paint.ctx, 'ending_reward_chest', 16, 29, 12, 3)) {
      if (typeof paintStageRadialGlow === 'function') {
        paintStageRadialGlow(paint.ctx, 16, 17, 16, 'rgba(255, 214, 128, 0.20)', 'rgba(220, 170, 82, 0.06)');
      }
      return;
    }
  }
  paint('#252b30', 3, 9, 26, 19);
  paint('#77755e', 4, 10, 24, 16);
  paint('#c5af73', 5, 10, 22, 2);
  paint('#343b3a', 6, 13, 20, 8);
  paint('#a5a58d', 6, 22, 20, 2);
  for (const clasp of [9, 21]) paint('#e3c888', clasp, 19, 2, 5);
}
