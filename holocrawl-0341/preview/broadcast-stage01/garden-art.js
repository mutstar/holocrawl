function drawGardenPath(p, ending, x, y) {
  // Calm 16-bit weathered botanical limestone/concrete studio pavers with mossy mortar seams
  const h = ((x * 73856093) ^ (y * 19349663)) >>> 0;
  const tones = ['#516658', '#4d6154', '#556a5c', '#4a5d51'];
  p(tones[h & 3], 0, 0, 32, 32);
  // Subtle merged 64x32 alternating slab rhythm so walkways stay calm and readable
  const leftSame = endingTile(ending, x - 1, y) === '=' && ((x + y) % 2 === 1);
  p('#37473e', 0, 0, 32, 1);
  p('#637969', 1, 1, 30, 1);
  p('#3f5146', 0, 31, 32, 1);
  if (!leftSame) {
    p('#37473e', 0, 0, 1, 32);
    p('#5f7465', 1, 2, 1, 28);
  }
  // Subtle weathered stone surface flecks & tiny corner moss hints
  if ((h & 3) === 0) {
    p('#5d7263', 5 + ((h >> 3) % 16), 6 + ((h >> 7) % 18), 5, 1);
  }
  if ((h & 7) === 2) {
    p('#445749', 4 + ((h >> 4) % 14), 10 + ((h >> 8) % 14), 4, 2);
  }
  // Soft mossy curb edge where paver path borders dark earth/concrete apron
  if (endingTile(ending, x, y - 1) === '.') { p('#2e3e34', 0, 0, 32, 1); p('#70856f', 1, 1, 30, 1); }
  if (endingTile(ending, x, y + 1) === '.') { p('#2b3930', 0, 30, 32, 2); p('#677b68', 1, 29, 30, 1); }
  if (endingTile(ending, x - 1, y) === '.') { p('#2e3e34', 0, 0, 1, 32); p('#6c806c', 1, 1, 1, 30); }
  if (endingTile(ending, x + 1, y) === '.') { p('#2b3930', 31, 0, 1, 32); p('#5e7260', 30, 1, 1, 30); }
}

function drawGardenTrack(p, track, x, y) {
  const col=x-track.x, row=y-track.y;
  if (col<0 || row<0 || col>=track.width || row>=track.depth) return;
  const rail=col===0?8:22;
  const forge = typeof STAGE_FORGE_ENABLED === 'undefined' || STAGE_FORGE_ENABLED;
  if (forge) {
    const top = row === 0 ? 5 : 0, bottom = row === track.depth - 1 ? 26 : 32;
    if (y === track.crossingY) {
      // Heavy riveted 16-bit steel cart-crossing apron level with the cinema dolly rail heads
      p('#262e29', 0, 0, 32, 32);
      p('#535d54', 0, 1, 32, 30);
      p('#6e786c', 0, 1, 32, 1);
      p('#3a433b', 0, 30, 32, 1);
      for (const seam of [10, 21]) {
        p('#39423a', 0, seam, 32, 1);
        p('#646f64', 0, seam + 1, 32, 1);
      }
      // Corner rivets & recessed rail wheel flange grooves
      for (const rv of [3, 27]) {
        const ru = col === 0 ? 2 : 27;
        p('#252d28', ru, rv, 2, 2);
        p('#929c8b', ru, rv, 1, 1);
      }
      p('#1f2622', rail - 1, 0, 6, 32);
    } else {
      // Weathered dark steel/timber dolly track cross-ties with cast shadows
      for (const ty of [6, 16, 26]) {
        if (ty + 3 < top || ty > bottom) continue;
        const tx0 = col === 0 ? 5 : 0;
        const tw = 27;
        p('#181f1b', tx0, ty + 3, tw, 2);
        p('#2a312c', tx0, ty, tw, 3);
        p('#4a5248', tx0 + 1, ty, tw - 2, 1);
      }
    }
    // Brushed cylindrical steel studio cinema dolly rail (dark outline, specular head, shadow)
    p('#151b18', rail + 4, top, 1, bottom - top);
    p('#1c231f', rail, top, 4, bottom - top);
    p('#b6bdae', rail + 1, top, 1, bottom - top);
    p('#6c766c', rail + 2, top, 1, bottom - top);
    p('#38413c', rail + 3, top, 1, bottom - top);
    // Bolted brass rail clamps on sleepers
    if (y !== track.crossingY) {
      for (const ty of [6, 16, 26]) {
        if (ty < top || ty + 2 > bottom) continue;
        p('#1e2520', rail - 1, ty, 6, 3);
        p('#b2a377', rail - 1, ty, 2, 2);
        p('#b2a377', rail + 3, ty, 2, 2);
      }
    }
    // Cushioned rubber-and-steel track end bumpers
    if (row === 0 || row === track.depth - 1) {
      const by = row === 0 ? 3 : 24;
      p('#1a201c', rail - 3, by, 10, 5);
      p('#9c7f5a', rail - 2, by + 1, 8, 3);
      p('#c7ab7c', rail - 2, by + 1, 8, 1);
      p('#343c37', rail - 1, by + 2, 6, 1);
    }
    return;
  }
  if (y===track.crossingY) {
    // Infill level with the rail heads lets the cart cross the camera track.
    p('#545c50',0,1,32,30);
    for (const seam of [10,21]) p('#424a40',0,seam,32,1);
    for (const end of [3,27]) p('#778071',col===0?2:27,end,3,1);
  } else {
    p('#393c35',col===0?6:0,17,26,4);
  }
  const top=row===0?6:0, bottom=row===track.depth-1?24:32;
  p('#343b37',rail,top,4,bottom-top);
  p('#969a86',rail,top,1,bottom-top);
  p('#676e64',rail+1,top,2,bottom-top);
  p('#a79b76',rail-1,17,2,2);
  if (row===0 || row===track.depth-1) p('#8d7759',rail-2,row===0?5:23,8,3);
}

const gardenSpriteOrigins = {
  'glasshouse':[0,0], 'water-tank':[192,448],
  'dolly-camera':[160,192], 'potting-bench':[64,256],
  'plant-cart':[0,320], 'seed-drawers':[96,320], 'seed-cabinet':[0,384],
};

function drawPlantingRows16(layer, width, flowering) {
  const rect = (color, x, y, w, h) => {
    layer.fillStyle = color;
    layer.fillRect(x, y, w, h);
  };
  const span = width * 32;
  // Recessed damp mulch/gravel furrow bed uniting the 3 continuous raised timber rows
  rect('#29241e', 6, 4, span - 12, 88);
  rect('#3b3329', 8, 6, span - 16, 84);
  // Subtle gravel/mulch texture in aisles between ridges
  for (let gx = 12; gx < span - 12; gx += 9) {
    for (const gy of [31, 61]) {
      rect('#2e2821', gx, gy, 3, 2);
      rect('#4b4134', gx + 4, gy + 1, 2, 1);
    }
  }
  const leafy = typeof getEndingForge === 'function' ? getEndingForge('garden_crop_leafy') : null;
  const herbs = typeof getEndingForge === 'function' ? getEndingForge('garden_crop_herbs') : null;
  const blooms = typeof getEndingForge === 'function' ? getEndingForge('garden_crop_blooms') : null;
  const pool = flowering
    ? [blooms, leafy, blooms, herbs].filter(Boolean)
    : [leafy, herbs, leafy].filter(Boolean);

  for (let row = 0; row < 3; row++) {
    const y0 = 6 + row * 30;
    const x0 = [8, 6, 10][row];
    const rw = span - [16, 14, 18][row];
    const rh = 24;
    // Contact shadow below raised timber bed
    rect('rgba(15, 18, 15, 0.45)', x0 + 1, y0 + rh, rw, 3);
    // Heavy cedar landscape timber border frame (1px dark outline + lit top plank + shaded front plank)
    rect('#1f1914', x0, y0, rw, rh);
    rect('#9c7c58', x0 + 1, y0 + 1, rw - 2, 2);
    rect('#b6966e', x0 + 2, y0 + 1, rw - 4, 1);
    rect('#75593e', x0 + 1, y0 + rh - 4, rw - 2, 3);
    rect('#543f2c', x0 + 1, y0 + rh - 2, rw - 2, 1);
    rect('#7e6144', x0 + 1, y0 + 3, 2, rh - 7);
    rect('#5e4833', x0 + rw - 3, y0 + 3, 2, rh - 7);
    // Rich damp potting loam interior + organic 16-bit soil clods & black drip-irrigation line
    rect('#473527', x0 + 3, y0 + 3, rw - 6, rh - 7);
    rect('#3a2b1f', x0 + 3, y0 + 3, rw - 6, 2);
    rect('#56402f', x0 + 4, y0 + 7, rw - 8, rh - 12);
    // Subtle center drip-irrigation tube
    rect('#252a27', x0 + 5, y0 + 11, rw - 10, 2);
    rect('#3e4742', x0 + 5, y0 + 11, rw - 10, 1);
    // Timber support stakes along front edge & organic soil clods
    for (let sx = x0 + 16; sx < x0 + rw - 12; sx += 44) {
      rect('#221b15', sx, y0 + rh - 5, 4, 5);
      rect('#8f704e', sx + 1, y0 + rh - 4, 2, 3);
      rect('#bfa078', sx + 1, y0 + rh - 4, 2, 1);
    }
    for (let cx = x0 + 7; cx < x0 + rw - 10; cx += 11) {
      const h = ((cx * 37 + row * 19) ^ width) & 7;
      rect(h < 3 ? '#3b2c20' : '#634c38', cx, y0 + 5 + (h % 11), 3, 2);
    }

    // Plant pure-1x Astra botanical foliage & blossom clumps naturally down the raised row!
    if (pool.length) {
      let idx = 0;
      for (let px = x0 + 18; px < x0 + rw - 14; px += 27, idx++) {
        if ((idx + row * 3) % 8 === 5) {
          // Small wooden botanical plant-marker tag in an occasional bare loam spot
          rect('#221c16', px - 1, y0 + 7, 3, 7);
          rect('#d5ccb0', px - 2, y0 + 6, 5, 3);
          rect('#7a705d', px - 1, y0 + 7, 3, 1);
          continue;
        }
        const img = pool[(idx + row) % pool.length];
        const jx = ((idx * 13 + row * 7) % 5) - 2;
        const jy = ((idx * 17 + row * 11) % 3) - 1;
        const flip = ((idx + row) & 1) === 1;
        layer.save();
        layer.imageSmoothingEnabled = false;
        const drawX = Math.round(px + jx);
        const drawY = Math.round(y0 + 19 + jy);
        if (flip) {
          layer.translate(drawX, 0);
          layer.scale(-1, 1);
          layer.drawImage(img, -Math.round(img.naturalWidth / 2), drawY - img.naturalHeight);
        } else {
          layer.drawImage(img, drawX - Math.round(img.naturalWidth / 2), drawY - img.naturalHeight);
        }
        layer.restore();
      }
    }
  }
}

function drawPlantingRows(layer, width, flowering) {
  if ((typeof STAGE_FORGE_ENABLED === 'undefined' || STAGE_FORGE_ENABLED)
      && typeof getEndingForge === 'function' && getEndingForge('garden_crop_leafy')) {
    drawPlantingRows16(layer, width, flowering);
    return;
  }
  const rect = (color,x,y,w,h) => {
    layer.fillStyle = color;
    layer.fillRect(x,y,w,h);
  };
  // Work in double pixels so the soil and leaves read at dungeon zoom.
  layer.scale(2,2);
  const span = width*16;
  // Connect the ridges with recessed earth, stepping the ends into the yard.
  rect('#494035',5,6,span-10,37);
  rect('#494035',3,10,span-6,29);
  rect('#494035',2,18,span-4,12);
  for (let row=0; row<3; row++) {
    const y = 4+row*15;
    const left = [4,2,5][row], right = span-[4,6,3][row];
    for (let x=left; x<right; x++) {
      const end = Math.min(x-left,right-1-x);
      const taper = Math.max(0,4-end);
      const rise = Math.floor((x+row*9)/17)%3===1 ? 1 : 0;
      const top = y+rise+taper;
      const foot = y+11-Math.floor(taper/2);
      rect('#463c32',x,top,1,foot-top+1);
      rect('#65503c',x,top,1,foot-top-1);
      if (end>1) rect('#796249',x,top,1,Math.min(4,foot-top-2));
    }
    for (let i=0, x=left+8; x<right-6; i++, x+=13) {
      const gap = (i+row*3)%7===4;
      if (gap) {
        rect('#584635',x,y+5,3,1);
        continue;
      }
      const stem = y+4;
      rect('#414834',x-1,stem,3,2);
      rect('#526344',x-3,stem-2,3,2);
      rect('#728051',x-4,stem-3,3,2);
      rect('#657649',x+1,stem-3,2,3);
      rect('#87915e',x+2,stem-4,2,2);
      if ((i+2*row)%3===0) {
        rect('#667b50',x-1,stem-5,2,4);
        rect('#8b976c',x-1,stem-6,1,2);
      }
      if (flowering && (i+row)%3===1) {
        rect(row===1?'#c0a575':'#ac8886',x,stem-5,2,2);
      }
    }
  }
}

function drawGardenTools(layer) {
  const palette = {
    k:'#30312e', s:'#4e5552', m:'#808c86', h:'#b2b4a0',
    g:'#6a847b', l:'#95a499', d:'#4e6663',
    w:'#85654a', b:'#b5946d', t:'#624b3a', e:'#916d4e',
  };
  const stamp = (x,y,rows) => {
    rows.forEach((row,dy) => Array.from(row).forEach((pixel,dx) => {
      if (pixel==='.') return;
      layer.fillStyle=palette[pixel];
      layer.fillRect((x+dx)*2,(y+dy)*2,2,2);
    }));
  };
  // Lay the spade diagonally behind the barrow, with floor showing between them.
  stamp(2,0,[
    '.............hhh','............ms.s','............m..s',
    '............bms','...........bw','..........bw','.........bw',
    '........bw','....hh.bw','...hmmbw','..hmmmms','..hmmms',
    '..mmms','..ms',
  ]);
  // Far handle, stand, and the single wheel sit behind the metal tray.
  stamp(17,10,[
    '.........bbb','.......bbwww','.....bbww','...bbww','.bbww','bww',
  ]);
  stamp(16,21,['m...s','sm..s','.m..s','.ms.s','..mss','..sss']);
  stamp(1,23,[
    '..kkkk','.ksssskk','kssmmmsk','ksmhhmsk',
    'ksmhbmsk','kssmmssk','.kssssk','..kkkk',
  ]);
  stamp(5,21,['......mm','....mms','...mms','..mms','.mms','ms']);
  stamp(4,12,[
    '.........eee','......eeettttee','....metttttetttmm',
    '..hmttttttttttttml','hhllllllllllllllll',
    'mgggggggggggggggds','.mgggggggggggggds',
    '..mgggggggggggdds','...mgggggggggdds',
    '....mgggggggddk','.....sddddddsk','......ssssssk',
  ]);
  stamp(16,15,[
    '............bbb','..........bbwww','........bbwww',
    '......bbww','....bbww','..bbww','mmww','ss',
  ]);
}

function drawGardenScenery(layer, atlas, {kind,width,depth,flowering}) {
  if (typeof STAGE_FORGE_ENABLED === 'undefined' || STAGE_FORGE_ENABLED) {
    if (kind === 'glasshouse' && typeof getEndingForge === 'function'
        && getEndingForge('garden_glasshouse')) {
      // Unified 8x3 botanical glasshouse (single continuous 252x95 pure-1x conservatory)
      const w = width * 32, h = depth * 32;
      layer.save();
      layer.fillStyle = 'rgba(12, 18, 16, 0.34)';
      layer.fillRect(4, h - 5, w - 8, 5);
      layer.restore();
      drawEndingForgeGrounded(layer, 'garden_glasshouse', Math.round(w / 2), h - 1, 0, 0);
      return;
    }
    const forgeMap = {
      'water-tank':       ['garden_water_tank',       32, 62, 24, 5],
      'dolly-camera':     ['garden_dolly_camera',     32, 61, 22, 5],
      'potting-bench':    ['garden_potting_bench',    64, 62, 56, 5],
      'plant-cart':       ['garden_plant_cart',       48, 62, 40, 5],
      'wheelbarrow-spade':['garden_wheelbarrow_spade',32, 61, 24, 5],
      'seed-drawers':     ['garden_seed_drawers',     64, 62, 56, 5],
      'seed-cabinet':     ['garden_seed_cabinet',     48, 62, 42, 5],
    }[kind];
    if (forgeMap && typeof drawEndingForgeGrounded === 'function'
        && drawEndingForgeGrounded(layer, forgeMap[0], forgeMap[1], forgeMap[2], forgeMap[3], forgeMap[4])) {
      return;
    }
  }
  if (kind==='wheelbarrow-spade') {
    drawGardenTools(layer);
    return;
  }
  if (kind==='planting-rows') {
    drawPlantingRows(layer,width,flowering);
    return;
  }
  const [sx,sy]=gardenSpriteOrigins[kind];
  const w=width*32, h=depth*32;
  layer.drawImage(atlas,sx,sy,w,h,0,0,w,h);
}

function drawGardenYard(layer, ending) {
  const fill=(color,x,y,w,h)=>{
    layer.fillStyle=color;
    layer.fillRect(x,y,w,h);
  };
  const forge = typeof STAGE_FORGE_ENABLED === 'undefined' || STAGE_FORGE_ENABLED;
  layer.save();
  layer.translate(6*32,10*32);
  if (forge) {
    // 16-bit cylindrical galvanized-steel greenhouse irrigation trunk & brass T-junction valves
    const pipe = (x1, y1, x2, y2) => {
      const x = Math.min(x1, x2), y = Math.min(y1, y2);
      const horiz = Math.abs(x2 - x1) >= Math.abs(y2 - y1);
      if (horiz) {
        const w = Math.abs(x2 - x1) + 5;
        fill('rgba(12, 18, 15, 0.48)', x, y + 5, w, 2);
        fill('#17201c', x, y, w, 6);
        fill('#9cb0a1', x + 1, y + 1, w - 2, 1);
        fill('#5f7a6d', x + 1, y + 2, w - 2, 2);
        fill('#354940', x + 1, y + 4, w - 2, 1);
      } else {
        const h = Math.abs(y2 - y1) + 5;
        fill('rgba(12, 18, 15, 0.45)', x + 5, y + 1, 2, h);
        fill('#17201c', x, y, 6, h);
        fill('#9cb0a1', x + 1, y + 1, 1, h - 2);
        fill('#5f7a6d', x + 2, y + 1, 2, h - 2);
        fill('#354940', x + 4, y + 1, 1, h - 2);
      }
    };
    const elbow = (cx, cy) => {
      fill('#17201c', cx - 1, cy - 1, 8, 8);
      fill('#7a9082', cx, cy, 6, 6);
      fill('#b4c4b4', cx, cy, 5, 1);
      fill('#b4c4b4', cx, cy, 1, 5);
      fill('#3f544a', cx + 1, cy + 4, 5, 2);
    };
    pipe(274, 52, 295, 52);
    pipe(274, 52, 274, 104);
    pipe(274, 104, 326, 104);
    pipe(326, 104, 326, 308);
    elbow(274, 52); elbow(274, 104); elbow(326, 104);
    for (const house of ending.scenery.filter(s => s.kind === 'glasshouse')) {
      const inlet = (house.x + house.width - 6) * 32 - 10, row = (house.y - 10) * 32 + 48;
      const trunk = row < 104 ? 274 : 326;
      pipe(inlet, row + 4, trunk, row + 4);
      // Brass shutoff T-valve coupling at each glasshouse branch
      fill('#191f1b', trunk - 1, row + 2, 8, 9);
      fill('#b09562', trunk, row + 3, 6, 7);
      fill('#ddc48a', trunk + 1, row + 3, 4, 2);
      fill('#6a583b', trunk + 1, row + 8, 4, 2);
    }
    layer.restore();
    return;
  }
  // Keep the shared supply on the door side and the passages between houses clear.
  const pipe=(x1,y1,x2,y2)=>{
    const x=Math.min(x1,x2),y=Math.min(y1,y2),w=Math.abs(x2-x1),h=Math.abs(y2-y1);
    fill('#303a34',x,y+1,w+4,h+4);
    fill('#546c60',x,y,w+3,h+3);
    fill('#819182',x,y,w+1,h+1);
  };
  pipe(274,52,295,52);pipe(274,52,274,104);pipe(274,104,326,104);
  pipe(326,104,326,308);
  for (const house of ending.scenery.filter(s=>s.kind==='glasshouse')) {
    const inlet=(house.x+house.width-6)*32-12, row=(house.y-10)*32+48;
    const trunk=row<104?274:326;
    pipe(inlet,row+4,trunk,row+4);
    fill('#918469',trunk,row+3,3,4);
  }
  layer.restore();
}
