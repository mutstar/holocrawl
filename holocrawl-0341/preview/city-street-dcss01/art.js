// Residual City 1-3F (Concert Venue Approach Street) — DCSS 32x32 Full Sprite-Forge Renderer.
// Repeating concrete walls (22px front face), sidewalk paving, and D-1 arched glass doors in Canvas code;
// all 6 venue wall fixtures and 12 street prop variants rendered as crisp 1x agent-sprite-forge PNGs!

const CS_ASSET_BASE = (() => {
  const s = document.currentScript && document.currentScript.src;
  return s ? s.replace(/[^/]*$/, '') + 'assets/forge/' : 'assets/forge/';
})();
const CS_FORGE_ENABLED = new URLSearchParams(location.search).get('art') !== 'code';
const CS_FORGE_NAMES = [
  'lamp_cyan', 'lamp_pink', 'lamp_gold',
  'vending_wide', 'vending_twin', 'kiosk_sign',
  'queue_fence', 'street_bench', 'planter',
  'delivery_boxes', 'traffic_cones', 'trash_bin',
  'wall_live_poster', 'wall_ticket_window', 'wall_venue_monitor',
  'wall_ac_unit', 'wall_vent', 'wall_power_box',
  'wall_face_1f_0', 'wall_face_1f_1', 'wall_face_1f_2',
  'wall_face_3f_0', 'wall_face_3f_1', 'wall_face_3f_2',
  'wall_vert_0', 'wall_vert_1', 'wall_vert_2',
  'door_glass_closed', 'door_glass_open',
];
const CS_FORGE_SPRITES = {};
const CS_ASSET_LISTENERS = [];
const CS_WALL_CANVASES = [];

function isCityStreetForgeReady(name) {
  if (!CS_FORGE_ENABLED) return false;
  const img = CS_FORGE_SPRITES[name];
  return Boolean(img && img.complete && img.naturalWidth > 0);
}
function allCityStreetSpritesComplete() {
  if (!CS_FORGE_ENABLED) return true;
  for (const n of CS_FORGE_NAMES) {
    if (!CS_FORGE_SPRITES[n] || !CS_FORGE_SPRITES[n].complete) return false;
  }
  return true;
}
function paintWallSpriteCanvas(entry) {
  const key = entry.id.startsWith('wall-') ? entry.id.replace(/-/g, '_') : ('wall_' + entry.id.replace(/-/g, '_'));
  if (!isCityStreetForgeReady(key)) return false;
  const img = CS_FORGE_SPRITES[key];
  const ctx = entry.sprite.getContext('2d');
  ctx.clearRect(0, 0, entry.w, 32);
  ctx.imageSmoothingEnabled = false;
  const dx = Math.floor((entry.w - img.naturalWidth) / 2);
  const dy = Math.min(31 - img.naturalHeight, Math.max(8, 30 - img.naturalHeight));
  // Subtle wall drop shadow behind fixture
  ctx.fillStyle = 'rgba(12, 17, 23, 0.35)';
  ctx.fillRect(dx + 1, dy + img.naturalHeight - 1, img.naturalWidth - 2, 2);
  ctx.drawImage(img, dx, dy);
  return true;
}
function checkCityStreetAssets() {
  if (allCityStreetSpritesComplete()) {
    for (const entry of CS_WALL_CANVASES) paintWallSpriteCanvas(entry);
    for (const fn of CS_ASSET_LISTENERS.splice(0)) fn();
  }
}
if (CS_FORGE_ENABLED) {
  for (const n of CS_FORGE_NAMES) {
    const img = new Image();
    img.onload = img.onerror = checkCityStreetAssets;
    img.src = `${CS_ASSET_BASE}${n}.png?v=5`;
    CS_FORGE_SPRITES[n] = img;
  }
}
function whenCityStreetAssetsReady(fn) {
  if (allCityStreetSpritesComplete()) {
    for (const entry of CS_WALL_CANVASES) paintWallSpriteCanvas(entry);
    fn();
  } else {
    CS_ASSET_LISTENERS.push(fn);
  }
}

function createCityStreetWallArt() {
  const specs = [
    { id: 'live-poster', name: '3D 라이브 포스터 게시판', w: 64, weight: 5 },
    { id: 'ticket-window', name: '공연장 매표소 창구', w: 64, weight: 4 },
    { id: 'venue-monitor', name: '공연 안내 전광판', w: 64, weight: 4 },
    { id: 'ac-unit', name: '외벽 실외기', w: 32, weight: 4 },
    { id: 'wall-vent', name: '외벽 환기구', w: 32, weight: 4 },
    { id: 'power-box', name: '외벽 배전함', w: 32, weight: 3 },
  ];

  return specs.map(spec => {
    const sprite = document.createElement('canvas');
    sprite.width = spec.w;
    sprite.height = 32;
    const ctx = sprite.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const p = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

    if (spec.id === 'live-poster') {
      // 64x32 backlit aluminum concert poster showcase holding 3 crisp vivid live posters
      p('#0c111766', 4, 29, 57, 3);
      p('#0c1117', 3, 9, 58, 21);
      p('#6e818f', 4, 10, 56, 19);
      p('#aebfc9', 5, 10, 54, 1);
      p('#2c3842', 5, 28, 54, 1);
      p('#18222a', 5, 11, 54, 16);
      // 3 distinct crisp concert posters inside illuminated glass frames
      const posters = [
        { x: 7, bg: '#1e3554', top: '#42b8e6', acc: '#ffe07d', sil: '#eaf7ff' },  // Holo-Blue 3D Live
        { x: 25, bg: '#45203a', top: '#e8689e', acc: '#8ef0ff', sil: '#ffe6f0' }, // Sakura Idol Fest
        { x: 43, bg: '#2f264a', top: '#e6b24c', acc: '#f072a6', sil: '#fff6d6' }, // Golden Encore Tour
      ];
      for (const ps of posters) {
        p('#0d1218', ps.x, 12, 14, 15);
        p(ps.bg, ps.x + 1, 13, 12, 13);
        p(ps.top, ps.x + 1, 13, 12, 3);
        p('#ffffffaa', ps.x + 2, 14, 7, 1);
        // Spotlight & stage idol star silhouette
        p(ps.acc + '66', ps.x + 2, 16, 3, 7);
        p(ps.acc + '66', ps.x + 9, 16, 3, 7);
        p(ps.sil, ps.x + 5, 17, 4, 2);
        p(ps.top, ps.x + 4, 19, 6, 4);
        p('#eef4f8', ps.x + 2, 24, 10, 1);
        // Subtle diagonal glass highlight
        p('#ffffff44', ps.x + 2, 13, 2, 4);
      }
      // Faint cyan showcase under-glow
      p('#5ce6f244', 6, 27, 52, 1);
    } else if (spec.id === 'ticket-window') {
      // 64x32 venue box-office ticket booth window with glowing TICKET header & counter ledge
      p('#0c111766', 4, 29, 57, 3);
      p('#0c1117', 3, 8, 58, 22);
      p('#586a78', 4, 9, 56, 20);
      p('#9cb0bd', 5, 9, 54, 1);
      // Glowing cyan-blue TICKET header sign bar
      p('#152533', 6, 10, 52, 4);
      p('#36a6cc', 7, 11, 50, 2);
      p('#aaf0ff', 19, 11, 26, 1);
      // Recessed tinted booth glass + twin ticket speaking grilles
      p('#13212c', 6, 15, 52, 11);
      p('#224254', 7, 16, 23, 9);
      p('#224254', 34, 16, 23, 9);
      p('#3b738c', 8, 16, 14, 4);
      p('#3b738c', 35, 16, 14, 4);
      p('#9ce4f5aa', 9, 17, 3, 2);
      p('#9ce4f5aa', 36, 17, 3, 2);
      // Speaking holes & yellow-gold pass trays
      for (const gx of [16, 43]) {
        p('#0d161d', gx, 21, 5, 3);
        p('#7e96a3', gx + 1, 22, 3, 1);
      }
      // Protruding granite/steel ticket counter shelf
      p('#0c1117', 3, 26, 58, 4);
      p('#8ea2b0', 4, 27, 56, 2);
      p('#d6e4ec', 5, 27, 54, 1);
      p('#e6b24c', 14, 27, 9, 1);
      p('#e6b24c', 41, 27, 9, 1);
    } else if (spec.id === 'venue-monitor') {
      // 64x32 street-side digital venue timetable & live-status LED monitor
      p('#0c111766', 5, 28, 55, 3);
      p('#0c1117', 4, 9, 56, 20);
      p('#536573', 5, 10, 54, 18);
      p('#98adb8', 6, 10, 52, 1);
      p('#111b24', 7, 12, 50, 14);
      // Left glowing LIVE poster thumbnail + right vibrant cyan/pink/amber schedule bars
      p('#2a2852', 9, 13, 14, 12);
      p('#4cc8ec', 10, 14, 12, 3);
      p('#f272a6', 11, 18, 10, 4);
      p('#ffe08a', 13, 19, 6, 2);
      // Schedule rows
      p('#213647', 25, 13, 30, 3);
      p('#e85672', 26, 14, 6, 1);
      p('#aaf0ff', 34, 14, 18, 1);
      p('#5ce6f2', 26, 18, 5, 1);
      p('#d4e4ed', 33, 18, 20, 1);
      p('#ffe08a', 26, 21, 5, 1);
      p('#d4e4ed', 33, 21, 16, 1);
      p('#f272a6', 26, 24, 5, 1);
      p('#9cb2bf', 33, 24, 14, 1);
      // Status indicator LED on bezel
      p('#54e0a8', 54, 27, 3, 1);
    } else if (spec.id === 'ac-unit') {
      // 32x32 crisp DCSS wall-mounted AC condenser unit on steel brackets
      p('#0c1117', 6, 26, 4, 4);
      p('#0c1117', 22, 26, 4, 4);
      p('#7b8f9c', 7, 26, 2, 3);
      p('#7b8f9c', 23, 26, 2, 3);
      p('#0c1117', 3, 11, 26, 16);
      p('#899ba6', 4, 12, 24, 14);
      p('#c8d8e0', 5, 12, 22, 2);
      p('#546570', 4, 24, 24, 2);
      p('#3b4a54', 25, 13, 3, 13);
      // Dark circular fan grille on left + louvered panel & brand badge on right
      p('#141c24', 6, 14, 11, 10);
      p('#2c3a45', 7, 15, 9, 8);
      p('#5a6d7a', 10, 17, 3, 4);
      p('#141c24', 11, 18, 1, 2);
      for (let y = 15; y <= 22; y += 2) p('#18222b99', 7, y, 9, 1);
      p('#526470', 19, 15, 5, 3);
      p('#4cc8ec', 20, 16, 3, 1);
      p('#25313b', 19, 20, 5, 3);
    } else if (spec.id === 'wall-vent') {
      // 32x32 crisp riveted steel exhaust louver vent
      p('#0c1117', 6, 11, 20, 15);
      p('#6e828f', 7, 12, 18, 13);
      p('#b2c6d1', 8, 12, 16, 1);
      p('#35444f', 8, 24, 16, 1);
      p('#182129', 9, 14, 14, 9);
      for (let y = 15; y <= 21; y += 2) {
        p('#5f7380', 10, y, 12, 1);
        p('#9bb0bd', 10, y, 5, 1);
      }
      for (const [rx, ry] of [[8, 13], [23, 13], [8, 23], [23, 23]]) p('#dce8f0', rx, ry, 1, 1);
    } else {
      // 32x32 crisp urban utility power breaker box with yellow hazard bolt & conduits
      p('#0c1117', 10, 24, 4, 7);
      p('#0c1117', 18, 24, 4, 7);
      p('#5a6c78', 11, 25, 2, 6);
      p('#9ab0bd', 11, 25, 1, 5);
      p('#5a6c78', 19, 25, 2, 6);
      p('#9ab0bd', 19, 25, 1, 5);
      p('#0c1117', 7, 10, 18, 16);
      p('#6b7e8c', 8, 11, 16, 14);
      p('#aec2ce', 9, 11, 14, 1);
      p('#34424d', 9, 24, 14, 1);
      p('#475966', 10, 13, 12, 10);
      // Yellow lightning warning badge & chrome clasp
      p('#151b21', 12, 14, 7, 6);
      p('#e8b84a', 13, 15, 5, 4);
      p('#fff0a8', 15, 15, 2, 2);
      p('#151b21', 15, 16, 1, 2);
      p('#dce8f0', 21, 17, 2, 3);
    }
    const entry = { ...spec, sprite };
    CS_WALL_CANVASES.push(entry);
    paintWallSpriteCanvas(entry);
    return entry;
  });
}

function cityWallMix(a, b, c) {
  let h = (Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 2246822519)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function drawCityWallTile(p, left, top, level, seedHash, edges) {
  // 16-bit DCSS Weathered Precast Concrete & Carved Urban Granite 22px Wall (matching 1-3F Astra+Neon sprites!)
  const { openN, openW, openE } = edges || {};
  const gx = left >> 5;
  const gy = top >> 5;
  const h = cityWallMix(gx, gy, seedHash ^ (level * 97));
  const v = h & 3;
  const aged = level >= 2 ? 1 : 0;

  p('#14191f', left, top, 32, 32);

  // North roof coping lip when floor sits immediately above this wall (1-tile-thick horizontal walls)
  if (openN) {
    p('#0d1218', left, top, 32, 1);
    p('#8fa3b0', left, top + 1, 32, 1);
    p('#60727e', left, top + 2, 32, 1);
    p('#38454e', left, top + 3, 32, 1);
    p('#0d1218', left, top + 4, 32, 1);
    for (let sx = 7; sx < 32; sx += 8) p('#2b363e', left + sx, top + 1, 1, 2);
  }
  // Upper side roof coping edges (rows 0-5)
  if (openW) {
    p('#0d1218', left, top, 1, 6);
    p('#8fa3b0', left + 1, top, 1, 6);
    p('#60727e', left + 2, top, 1, 6);
    p('#38454e', left + 3, top, 1, 6);
  }
  if (openE) {
    p('#38454e', left + 28, top, 1, 6);
    p('#5a6b76', left + 29, top, 1, 6);
    p('#7b8e9a', left + 30, top, 1, 6);
    p('#0d1218', left + 31, top, 1, 6);
  }

  // FULL SPRITE-FORGE MODE: seamless 3-tile gpt-6.3-astra pure-1x precast concrete masonry (rows 6-31)!
  const wallKey = (level >= 3 ? 'wall_face_3f_' : 'wall_face_1f_') + (((gx % 3) + 3) % 3);
  if (CS_FORGE_ENABLED && p && p.ctx && isCityStreetForgeReady(wallKey)) {
    const wimg = CS_FORGE_SPRITES[wallKey];
    p.ctx.imageSmoothingEnabled = false;
    p.ctx.drawImage(wimg, left, top + 6);
    if (openW) {
      p('#0f141a', left, top + 6, 1, 26);
      p('#8fa3b0', left + 1, top + 7, 1, 23);
    }
    if (openE) {
      p('#202830', left + 30, top + 7, 1, 23);
      p('#0f141a', left + 31, top + 6, 1, 26);
    }
    return;
  }

  // Carved Precast Concrete Cornice Cap with segmented coping joints (rows 6-9)
  p('#10151b', left, top + 6, 32, 1);
  p('#9bb0bc', left, top + 7, 32, 1);
  p('#6c7e8a', left, top + 8, 32, 1);
  for (let cx = 0; cx < 32; cx += 8) {
    p('#aec2ce', left + cx + 1, top + 7, 6, 1);
    p('#425059', left + cx, top + 7, 1, 2);
    if (cx + 1 < 32) p('#8599a6', left + cx + 1, top + 8, 2, 1);
  }
  p('#263038', left, top + 9, 32, 1);

  // 3 Staggered Courses of Weathered 16-bit DCSS Architectural Precast Concrete Ashlar Blocks (rows 10-26)
  const tones = aged
    ? ['#4c5a63', '#46545d', '#51606a', '#435059']
    : ['#516069', '#4b5a63', '#566670', '#48565f'];
  const hiTones = aged
    ? ['#687985', '#61717d', '#6d7f8b', '#5d6d78']
    : ['#6e808c', '#677884', '#748794', '#637480'];
  const courses = [
    { y: 10, h: 5, off: 0 },
    { y: 15, h: 6, off: 8 },
    { y: 21, h: 6, off: 0 },
  ];
  for (let ci = 0; ci < courses.length; ci++) {
    const { y: cy, h: ch, off } = courses[ci];
    // Horizontal recessed mortar / panel seam below course
    p('#2b363e', left, top + cy + ch - 1, 32, 1);
    for (let bi = -1; bi < 3; bi++) {
      const bx0 = bi * 16 + off;
      const xStart = Math.max(0, bx0);
      const xEnd = Math.min(32, bx0 + 16);
      if (xEnd <= xStart) continue;
      const bw = xEnd - xStart;
      const bh = cityWallMix(gx * 5 + bi, gy * 5 + ci, seedHash ^ 131);
      const bv = (v + ci * 3 + bi + 4) & 3;
      const baseCol = ci === 2 ? (bv & 1 ? '#45535c' : '#4a5861') : tones[bv];
      p(baseCol, left + xStart, top + cy, bw, ch - 1);
      // Top bevel catch-light on each carved concrete block
      p(ci === 2 ? '#5d6e79' : hiTones[bv], left + xStart, top + cy, bw, 1);
      // Subtle lower weathering bevel above mortar joint
      p('#3a464f', left + xStart, top + cy + ch - 2, bw, 1);
      // Recessed vertical joint seam + bright left catch-edge
      if (bx0 > 0 && bx0 < 32) {
        p('#273139', left + bx0, top + cy, 1, ch);
        if (bx0 + 1 < 32) p('#6b7d89', left + bx0 + 1, top + cy, 1, ch - 2);
      }
      // Subtle recessed architectural form-tie anchor dimples on full-width blocks
      if (bw >= 12 && (ci === 0 || ci === 2)) {
        const px1 = xStart + 3;
        const px2 = xEnd - 5;
        for (const px of [px1, px2]) {
          p('#252f37', left + px, top + cy + 2, 2, 2);
          p('#738694', left + px, top + cy + 2, 1, 1);
        }
      }
      // Controlled 16-bit concrete mineral aggregate & subtle vertical rain-stain speckles
      if (bw > 6) {
        const sx = xStart + 2 + (bh % (bw - 4));
        const sy = cy + 1 + ((bh >> 5) % Math.max(1, ch - 2));
        p('#39454e', left + sx, top + sy, 2, 1);
        if ((bh & 3) === 0) {
          p('#657783', left + xStart + 1 + ((bh >> 8) % (bw - 2)), top + cy + 1, 2, 1);
        }
        if (aged && (bh & 7) < 4) {
          p('#313c44', left + sx, top + sy + 1, 1, Math.min(2, cy + ch - 2 - sy));
        }
      }
    }
  }
  // Subtle tile-edge vertical architectural seam
  p('#29333b99', left, top + 10, 1, 17);
  p('#29333b99', left + 31, top + 10, 1, 17);

  // Carved Dark Urban Granite Plinth Skirting Blocks (rows 27-31)
  p('#1c242b', left, top + 27, 32, 1);
  p('#5a6b77', left, top + 28, 32, 1);
  for (let bx = 0; bx < 32; bx += 16) {
    const gv = ((bx >> 4) + v) & 1;
    p(gv ? '#323e47' : '#2c3740', left + bx, top + 29, 16, 2);
    p('#4e5f6b', left + bx + 1, top + 28, 14, 1);
    p('#1a2229', left + bx, top + 28, 1, 3);
    p('#212a32', left + bx, top + 30, 16, 1);
    if ((h >> (bx >> 3)) & 1) p('#414f5a', left + bx + 5, top + 29, 3, 1);
  }
  p('#0f141a', left, top + 31, 32, 1);

  // Crisp outer edge outline & carved stone bevel when wall terminates next to floor on west/east
  if (openW) {
    p('#0f141a', left, top + 6, 1, 26);
    p('#8fa3b0', left + 1, top + 7, 1, 23);
  }
  if (openE) {
    p('#202830', left + 30, top + 7, 1, 23);
    p('#0f141a', left + 31, top + 6, 1, 26);
  }
}

function drawCityWallRoof(p, left, top, openN, openW, openE, diagNW, diagNE, capSouth) {
  // Architectural carved concrete roof parapet with 8px segmented coping stone joints & crisp outlines
  const nearEdge = openN || openW || openE || capSouth || diagNW || diagNE;
  if (!nearEdge) return;

  // FULL SPRITE-FORGE MODE: zone-authentic 6.3 seamless precast concrete vertical wall & roof edges!
  const gy = top >> 5;
  const vKey = 'wall_vert_' + (((gy % 3) + 3) % 3);
  if (CS_FORGE_ENABLED && p && p.ctx && isCityStreetForgeReady(vKey)) {
    const vimg = CS_FORGE_SPRITES[vKey];
    p.ctx.imageSmoothingEnabled = false;
    if ((openW && openE) || capSouth) {
      p.ctx.drawImage(vimg, left, top);
    } else {
      if (openW) {
        p.ctx.drawImage(vimg, 0, 0, 7, 32, left, top, 7, 32);
        p('#11161c', left + 7, top + (openN ? 4 : 0), 1, 32 - (openN ? 4 : 0));
      }
      if (openE) {
        p.ctx.drawImage(vimg, 25, 0, 7, 32, left + 25, top, 7, 32);
        p('#11161c', left + 24, top + (openN ? 4 : 0), 1, 32 - (openN ? 4 : 0));
      }
    }
    if (openN) {
      p('#0d1218', left, top, 32, 1);
      p('#8ea2af', left, top + 1, 32, 1);
      p('#5e707c', left, top + 2, 32, 1);
      p('#3b4852', left, top + 3, 32, 1);
      p('#11161c', left, top + 4, 32, 1);
      for (let sx = 7; sx < 32; sx += 8) p('#2c3740', left + sx, top + 1, 1, 2);
    }
    if (capSouth) {
      p('#11161c', left, top + 27, 32, 1);
      p('#7b8e9a', left, top + 28, 32, 1);
      p('#52626e', left, top + 29, 32, 1);
      p('#323e47', left, top + 30, 32, 1);
      p('#0d1218', left, top + 31, 32, 1);
      for (let sx = 7; sx < 32; sx += 8) p('#2c3740', left + sx, top + 28, 1, 2);
    }
    if (!openN && !openW && diagNW) {
      p('#3b4852', left, top, 5, 5);
      p('#8ea2af', left + 1, top + 1, 3, 3);
      p('#0d1218', left, top, 1, 1);
    }
    if (!openN && !openE && diagNE) {
      p('#36424b', left + 27, top, 5, 5);
      p('#7b8e9a', left + 28, top + 1, 3, 3);
      p('#0d1218', left + 31, top, 1, 1);
    }
    return;
  }

  // Narrow 1-tile concrete roof pillars & D-1 door caps get subtle concrete roof slab joints (never a flat void!)
  if ((openW && openE) || capSouth) {
    p('#1b222a', left, top, 32, 32);
    p('#232c35', left + 4, top + 4, 24, 24);
    p('#192027', left + 5, top + 5, 22, 22);
    p('#202932', left + 6, top + 6, 20, 20);
    p('#2a343f', left + 6, top + 15, 20, 1);
    p('#2a343f', left + 15, top + 6, 1, 20);
  }

  if (openN) {
    p('#0d1218', left, top, 32, 1);
    p('#8ea2af', left, top + 1, 32, 1);
    p('#5e707c', left, top + 2, 32, 1);
    p('#3b4852', left, top + 3, 32, 1);
    p('#11161c', left, top + 4, 32, 1);
    for (let sx = 7; sx < 32; sx += 8) p('#2c3740', left + sx, top + 1, 1, 2);
  }
  if (capSouth) {
    // D-1 crisp 4px segmented horizontal parapet cap directly above a vertical doorway
    p('#11161c', left, top + 27, 32, 1);
    p('#7b8e9a', left, top + 28, 32, 1);
    p('#52626e', left, top + 29, 32, 1);
    p('#323e47', left, top + 30, 32, 1);
    p('#0d1218', left, top + 31, 32, 1);
    for (let sx = 7; sx < 32; sx += 8) p('#2c3740', left + sx, top + 28, 1, 2);
  }
  if (openW) {
    p('#0d1218', left, top, 1, 32);
    p('#8ea2af', left + 1, top, 1, 32);
    p('#5e707c', left + 2, top, 1, 32);
    p('#3b4852', left + 3, top, 1, 32);
    p('#11161c', left + 4, top + (openN ? 4 : 0), 1, 32 - (openN ? 4 : 0) - (capSouth ? 4 : 0));
    for (let sy = 7; sy < 32; sy += 8) p('#2c3740', left + 1, top + sy, 2, 1);
  }
  if (openE) {
    p('#11161c', left + 27, top + (openN ? 4 : 0), 1, 32 - (openN ? 4 : 0) - (capSouth ? 4 : 0));
    p('#36424b', left + 28, top, 1, 32);
    p('#546570', left + 29, top, 1, 32);
    p('#7b8e9a', left + 30, top, 1, 32);
    p('#0d1218', left + 31, top, 1, 32);
    for (let sy = 7; sy < 32; sy += 8) p('#28323a', left + 29, top + sy, 2, 1);
  }
  // Inner concave roof corners so 4px parapet borders never break at 90-degree turns
  if (!openN && !openW && diagNW) {
    p('#3b4852', left, top, 4, 4);
    p('#8ea2af', left + 1, top + 1, 2, 2);
    p('#0d1218', left, top, 1, 1);
  }
  if (!openN && !openE && diagNE) {
    p('#36424b', left + 28, top, 4, 4);
    p('#7b8e9a', left + 29, top + 1, 2, 2);
    p('#0d1218', left + 31, top, 1, 1);
  }
}

// ---------- 16-VARIANT NON-REPEATING URBAN SIDEWALK MIXER (RandomFloor 4 bases x 4 rotations) ----------

function cityCoordHash(seedStr, salt, x, y) {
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

function cityRng(seedStr) {
  let n = 2166136261;
  for (let i = 0; i < seedStr.length; i++) n = Math.imul(n ^ seedStr.charCodeAt(i), 16777619);
  return () => {
    n = (n + 0x6d2b79f5) | 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let _cityFloorVariants = null;
function getCityFloorVariants() {
  if (_cityFloorVariants) return _cityFloorVariants;
  // Calm large-slab (32x32 full flagstone) urban concert-approach paving:
  // 4 broad organic granite surface washes x 4 rotations = 16 subtle non-repeating stone faces!
  // Outer grout & bevel are applied AFTER rotation so lighting stays unified top-left and zero tiny sub-blocks cause eye fatigue!
  const surfaces = [];
  for (let b = 0; b < 4; b++) {
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 32;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const p = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

    const baseCol = b === 0 ? '#313842' : b === 1 ? '#333a44' : b === 2 ? '#2f3640' : '#343b45';
    p(baseCol, 0, 0, 32, 32);

    // Broad calm natural granite clouding (low contrast, 2-3 steps from base — ZERO tiny sub-grid cuts, ZERO bright specks!)
    if (b === 0) {
      p('#2e343e', 3, 4, 15, 11);
      p('#353c47', 14, 16, 14, 12);
      p('#2c323b', 5, 22, 9, 6);
    } else if (b === 1) {
      p('#373f4a', 4, 3, 18, 9);
      p('#2f353f', 12, 14, 16, 13);
      p('#38404b', 3, 21, 11, 7);
    } else if (b === 2) {
      p('#343b46', 11, 5, 17, 12);
      p('#2c323c', 3, 14, 14, 13);
      p('#333a44', 18, 22, 10, 6);
    } else {
      p('#2e353f', 14, 3, 14, 14);
      p('#363e49', 4, 12, 16, 14);
      p('#2d333d', 15, 21, 12, 7);
    }
    surfaces.push(c);
  }

  const variants = [];
  for (let b = 0; b < 4; b++) {
    for (let rot = 0; rot < 4; rot++) {
      const c = document.createElement('canvas');
      c.width = 32;
      c.height = 32;
      const ctx = c.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.save();
      ctx.translate(16, 16);
      ctx.rotate((rot * Math.PI) / 2);
      ctx.drawImage(surfaces[b], -16, -16);
      ctx.restore();

      // Gentle single-slab subtle corner tone variation (keeps every 32x32 slab unified, calm & readable)
      const p = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
      if ((b + rot) % 5 === 0) {
        p('#2a3039', 26, 26, 4, 4);
      } else if ((b + rot) % 7 === 0) {
        p('#39414d', 3, 3, 6, 4);
      }
      variants.push(c);
    }
  }
  _cityFloorVariants = variants;
  return variants;
}

function drawCityFloorTile(pOrCtx, left, top, x, y, level, isPlaza, seedStr) {
  const seed = seedStr || 'city-street';
  const idx = cityCoordHash(seed, 'floor16', x, y) % 16;
  const tiles = getCityFloorVariants();

  // Calm architectural large-flagstone joints:
  // Full 32x32 horizontal courses with occasional 64x32 double-wide slabs (never tiny 14px patchwork!)
  // A tile omits its left vertical seam when the pair (x-1, x) forms a unified 64x32 double flagstone.
  const rowShift = (y & 1);
  const pairIndex = Math.floor((x + rowShift) / 2);
  const isRightHalfOfPair = ((x + rowShift) & 1) === 1;
  const mergeWithLeft = isRightHalfOfPair && (cityCoordHash(seed, 'wide64', pairIndex, y) % 100) < 52;
  const subtleTint = (cityCoordHash(seed, 'slabTone', mergeWithLeft ? x - 1 : x, y) % 5);

  function paintSlabOnto(ctx) {
    ctx.drawImage(tiles[idx], left, top);
    // Gentle unified macro-slab tint so wide 64x32 slabs read as one peaceful large stone!
    if (subtleTint === 0) {
      ctx.fillStyle = 'rgba(18, 22, 28, 0.10)';
      ctx.fillRect(left, top, 32, 32);
    } else if (subtleTint === 1) {
      ctx.fillStyle = 'rgba(155, 175, 198, 0.05)';
      ctx.fillRect(left, top, 32, 32);
    }
    if (isPlaza) {
      ctx.fillStyle = 'rgba(130, 152, 176, 0.08)';
      ctx.fillRect(left, top, 32, 32);
    }
    // Soft low-contrast horizontal course seam & subtle top edge bevel (calm, zero harsh grid flicker!)
    ctx.fillStyle = '#242a33';
    ctx.fillRect(left, top, 32, 1);
    ctx.fillStyle = '#3b4350';
    ctx.fillRect(left + (mergeWithLeft ? 0 : 1), top + 1, mergeWithLeft ? 32 : 31, 1);
    // Soft vertical flagstone seam (omitted on merged 64x32 large slabs!)
    if (!mergeWithLeft) {
      ctx.fillStyle = '#242a33';
      ctx.fillRect(left, top, 1, 32);
      ctx.fillStyle = 'rgba(145, 165, 190, 0.08)';
      ctx.fillRect(left + 1, top + 2, 1, 29);
    }
  }

  if (pOrCtx && typeof pOrCtx.drawImage === 'function') {
    paintSlabOnto(pOrCtx);
    return;
  }
  if (pOrCtx && pOrCtx.ctx && typeof pOrCtx.ctx.drawImage === 'function') {
    paintSlabOnto(pOrCtx.ctx);
    return;
  }
  // Fallback paint-fn path (for downstream callers passing raw paint closure)
  const tmp = document.createElement('canvas');
  tmp.width = 32;
  tmp.height = 32;
  const tctx = tmp.getContext('2d');
  tctx.imageSmoothingEnabled = false;
  const origLeft = left, origTop = top;
  // Render onto temp 32x32 canvas at (0,0)
  tctx.drawImage(tiles[idx], 0, 0);
  tctx.fillStyle = '#242a33';
  tctx.fillRect(0, 0, 32, 1);
  tctx.fillStyle = '#3b4350';
  tctx.fillRect(mergeWithLeft ? 0 : 1, 1, mergeWithLeft ? 32 : 31, 1);
  if (!mergeWithLeft) {
    tctx.fillStyle = '#242a33';
    tctx.fillRect(0, 0, 1, 32);
  }
  const data = tctx.getImageData(0, 0, 32, 32).data;
  for (let py = 0; py < 32; py++) {
    for (let px = 0; px < 32; px++) {
      const i = (py * 32 + px) * 4;
      pOrCtx(`rgb(${data[i]},${data[i + 1]},${data[i + 2]})`, origLeft + px, origTop + py, 1, 1);
    }
  }
}

// ---------- INDEPENDENT 360-DEG RANDOM-WALKER WALL & FLOOR WEAR (Wear110 + FloorOvergrowth) ----------

function drawCityWallWear(ctx, map, level, isSolidFor) {
  const age = Math.max(0, Math.min(2, (Number(level) || 1) - 1));
  if (age === 0) return; // 1F pristine concert entrance!
  const { w, h, cells } = map;
  const W = w * 32;
  const H = h * 32;
  const seed = map.seed || 'city-street';

  const frontMask = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (cells[y * w + x] === StreetGen.WALL && !isSolidFor(x, y, x, y + 1)) {
        frontMask[y * w + x] = 1;
      }
    }
  }

  function putWallPx(px, py, col, allowCoping) {
    const ix = Math.round(px);
    const iy = Math.round(py);
    if (ix < 0 || iy < 0 || ix >= W || iy >= H) return;
    if (!frontMask[(iy >> 5) * w + (ix >> 5)]) return;
    const ly = iy & 31;
    const lx = ix & 31;
    if (allowCoping) {
      if (ly < 7 || ly > 9 || lx <= 1 || lx >= 30) return;
    } else if (ly < 10 || ly > 30) {
      return;
    }
    ctx.fillStyle = col;
    ctx.fillRect(ix, iy, 1, 1);
  }

  function drawCrackSeg(a, b, ink, edge) {
    let x = Math.round(a[0]);
    let y = Math.round(a[1]);
    const ex = Math.round(b[0]);
    const ey = Math.round(b[1]);
    const dx = Math.abs(ex - x);
    const sx = x < ex ? 1 : -1;
    const dy = -Math.abs(ey - y);
    const sy = y < ey ? 1 : -1;
    let err = dx + dy;
    const nrm = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]) ? [0, 1] : [1, 0];
    for (;;) {
      if (edge) putWallPx(x + nrm[0], y + nrm[1], edge, false);
      putWallPx(x, y, ink, false);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }

  const density = [0, 0.22, 0.46][age];
  const growth = [0, 0.48, 0.85][age];
  for (let ty = 0; ty < h; ty++) {
    for (let tx = 0; tx < w; tx++) {
      if (!frontMask[ty * w + tx]) continue;
      const rng = cityRng(`${seed}:wall-wear110:${tx},${ty}`);
      if (rng() > density) continue;

      const roll = rng();
      const kind = roll < 0.35 ? 'hairline' : roll < 0.72 ? 'wandering' : 'branching';
      let pt = [tx * 32 + 3 + rng() * 26, ty * 32 + 11 + rng() * 17];
      let angle = rng() * Math.PI * 2;
      const segCount = (kind === 'hairline' ? 3 : 5) + Math.floor(rng() * 3);
      const scale = 0.7 + rng() * 0.8;
      const points = [pt];
      const heads = [];
      const shade = Math.floor(rng() * 10);
      const ink = `rgb(${22 + shade},${28 + shade},${34 + shade})`;
      const edge = rng() < 0.55 ? `rgb(${100 + shade},${116 + shade},${128 + shade})` : null;

      for (let j = 0; j < segCount; j++) {
        const step = (kind === 'hairline' ? 1.5 + rng() * 2.2 : 2.0 + rng() * 3.8) * scale;
        angle += (rng() - 0.5) * (kind === 'wandering' ? 1.8 : 1.2);
        heads.push(angle);
        pt = [pt[0] + Math.cos(angle) * step, pt[1] + Math.sin(angle) * step];
        points.push(pt);
      }

      const steps = Math.max(2, Math.ceil(segCount * growth));
      for (let j = 1; j <= steps && j < points.length; j++) {
        drawCrackSeg(points[j - 1], points[j], ink, edge);
      }

      if (age >= 2 && kind === 'branching' && points.length > 3) {
        const at = 1 + Math.floor(rng() * Math.max(1, steps - 2));
        let q = points[at];
        let ba = heads[at - 1] + (rng() < 0.5 ? -1 : 1) * (0.6 + rng() * 1.4);
        for (let j = 0; j < 2 + Math.floor(rng() * 2); j++) {
          const nq = [q[0] + Math.cos(ba) * (1.8 + rng() * 2.6), q[1] + Math.sin(ba) * (1.8 + rng() * 2.6)];
          drawCrackSeg(q, nq, ink, null);
          q = nq;
          ba += (rng() - 0.5) * 1.0;
        }
      }

      // Subtle 3F plinth dampness / coping chip (never identical!)
      if (age >= 2 && rng() < 0.16) {
        const cx = tx * 32 + 4 + Math.floor(rng() * 24);
        putWallPx(cx, ty * 32 + 7 + Math.floor(rng() * 2), '#33404a', true);
      }
      if (age >= 2 && rng() < 0.24) {
        const mx = tx * 32 + 4 + Math.floor(rng() * 18);
        const mw = 4 + Math.floor(rng() * 8);
        for (let dx = 0; dx < mw; dx++) {
          if (rng() < 0.72) putWallPx(mx + dx, ty * 32 + 29, '#344741', false);
          if (rng() < 0.45) putWallPx(mx + dx, ty * 32 + 28, '#3d544c', false);
        }
      }
    }
  }
}

function drawCityFloorWear(ctx, map, level, doors) {
  const age = Math.max(0, Math.min(2, (Number(level) || 1) - 1));
  if (age === 0) return; // 1F pristine concert plaza!
  const { w, h, cells } = map;
  const W = w * 32;
  const H = h * 32;
  const seed = map.seed || 'city-street';
  const doorSet = new Set((doors || []).map(d => d.y * w + d.x));

  function isWearFloor(tx, ty) {
    if (tx < 0 || ty < 0 || tx >= w || ty >= h) return false;
    const k = ty * w + tx;
    return cells[k] !== StreetGen.WALL && !doorSet.has(k);
  }
  function putFloorPx(px, py, col) {
    const ix = Math.round(px);
    const iy = Math.round(py);
    if (ix < 0 || iy < 0 || ix >= W || iy >= H) return;
    if (!isWearFloor(ix >> 5, iy >> 5)) return;
    ctx.fillStyle = col;
    ctx.fillRect(ix, iy, 1, 1);
  }
  function drawFloorSeg(a, b, ink, hi) {
    let x = Math.round(a[0]);
    let y = Math.round(a[1]);
    const ex = Math.round(b[0]);
    const ey = Math.round(b[1]);
    const dx = Math.abs(ex - x);
    const sx = x < ex ? 1 : -1;
    const dy = -Math.abs(ey - y);
    const sy = y < ey ? 1 : -1;
    let err = dx + dy;
    const nrm = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]) ? [0, 1] : [1, 0];
    for (;;) {
      if (hi) putFloorPx(x + nrm[0], y + nrm[1], hi);
      putFloorPx(x, y, ink);
      if (x === ex && y === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }

  // Independent 360-deg floor fracture walkers across 48px jittered grid (ZERO repeated stencils!)
  const density = [0, 0.11, 0.24][age];
  for (let gy = 0; gy < H; gy += 48) {
    for (let gx = 0; gx < W; gx += 48) {
      const rng = cityRng(`${seed}:floor-crack:${gx},${gy}`);
      if (rng() > density) continue;

      const roll = rng();
      const kind = roll < 0.42 ? 'hairline' : roll < 0.72 ? 'bent' : roll < 0.88 ? 'fork' : 'chip';
      let pt = [gx + 6 + rng() * 36, gy + 6 + rng() * 36];
      if (!isWearFloor(Math.floor(pt[0] / 32), Math.floor(pt[1] / 32))) continue;

      const shade = Math.floor(rng() * 8);
      const ink = `rgb(${22 + shade},${27 + shade},${34 + shade})`;
      const hi = rng() < 0.55 ? `rgb(${70 + shade},${80 + shade},${92 + shade})` : null;

      if (kind === 'chip') {
        const cw = 3 + Math.floor(rng() * 3);
        const ch = 2 + Math.floor(rng() * 3);
        const fx = rng() < 0.5 ? 1 : -1;
        const fy = rng() < 0.5 ? 1 : -1;
        for (let dy = 0; dy < ch; dy++) {
          for (let dx = 0; dx < cw - dy; dx++) putFloorPx(pt[0] + dx * fx, pt[1] + dy * fy, ink);
        }
        if (hi) putFloorPx(pt[0] - fx, pt[1], hi);
        continue;
      }

      let angle = rng() * Math.PI * 2;
      const segs = (kind === 'hairline' ? 2 : 3) + Math.floor(rng() * 3);
      const pts = [pt];
      const heads = [];
      for (let j = 0; j < segs; j++) {
        const step = kind === 'hairline' ? 2.0 + rng() * 2.8 : 2.5 + rng() * 4.2;
        angle += (rng() - 0.5) * (kind === 'bent' ? 1.7 : 1.0);
        heads.push(angle);
        pt = [pt[0] + Math.cos(angle) * step, pt[1] + Math.sin(angle) * step];
        pts.push(pt);
      }
      for (let j = 1; j < pts.length; j++) drawFloorSeg(pts[j - 1], pts[j], ink, hi);
      if (kind === 'fork' && pts.length > 2) {
        const at = 1 + Math.floor(rng() * (pts.length - 2));
        let q = pts[at];
        let ba = heads[at - 1] + (rng() < 0.5 ? -1 : 1) * (0.6 + rng() * 1.1);
        for (let j = 0; j < 2; j++) {
          const nq = [q[0] + Math.cos(ba) * (2.2 + rng() * 2.6), q[1] + Math.sin(ba) * (2.2 + rng() * 2.6)];
          drawFloorSeg(q, nq, ink, null);
          q = nq;
          ba += (rng() - 0.5) * 0.9;
        }
      }
    }
  }

  // On 3F (approaching older street), layer FloorOvergrowth (20 non-repeating sprout shapes, never adjacent!)
  if (age >= 2 && typeof FloorOvergrowth !== 'undefined' && typeof FloorOvergrowth.draw === 'function') {
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        if (!isWearFloor(x, y)) continue;
        // Lighter sprout density on 3F (~45% of 7F density) using deterministic gate
        if ((cityCoordHash(seed, 'f3-sprout', x, y) % 100) < 48) {
          FloorOvergrowth.draw(ctx, 'tile', `${seed}:f3`, x, y);
        }
      }
    }
  }
}

// DoorFit159-aligned arch geometry & vertical 26px fit (preserves sharp 1px pixels at all zooms)
const CITY_DOOR_ARCH_TOP = col =>
  Math.round(10 * (1 - Math.sqrt(Math.max(0, 1 - Math.pow((col - 13.5) / 13.5, 2)))));
const CITY_DOOR_OPENING_TOP = col => CITY_DOOR_ARCH_TOP(col) + 3;
const CITY_DOOR_VERTICAL_INSET = 3;
const CITY_DOOR_VERTICAL_BANDS = [[0, 8], [9, 10], [20, 8]];
const CITY_DOOR_VERTICAL_COLS = CITY_DOOR_VERTICAL_BANDS.flatMap(([s, w]) =>
  Array.from({ length: w }, (_, i) => s + i)
);
const _cityDoorSpriteCache = new Map();

function getCityGlassDoorSprite(open) {
  const key = open ? 'open' : 'closed';
  if (_cityDoorSpriteCache.has(key)) return _cityDoorSpriteCache.get(key);
  const c = document.createElement('canvas');
  c.width = 28;
  c.height = 32;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const paint = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

  // 28x32 DCSS arched steel-and-glass double door (openBottom: true — aligns flush to floor or lower wall line)
  for (let col = 0; col < 28; col++) {
    const t = CITY_DOOR_ARCH_TOP(col);
    const op = CITY_DOOR_OPENING_TOP(col);
    const edge = Math.min(col, 27 - col);
    // Outer 1px crisp DCSS dark outline & outer arch silhouette
    paint('#0c1117', col, t, 1, 1);
    if (edge === 0) {
      paint('#0c1117', col, t, 1, 32 - t);
      continue;
    }
    // Brushed steel arched header rim (top-left key lit)
    paint(col < 14 ? '#c4d4de' : '#8ea2b0', col, t + 1, 1, 1);
    paint(col < 14 ? '#6e8391' : '#4a5d6b', col, t + 2, 1, Math.max(1, op - t - 2));
    // Vertical steel outer jamb columns (col 1..2 and col 25..26)
    if (edge <= 2) {
      paint(col < 14 ? (edge === 1 ? '#9eb3c2' : '#586d7a') : (edge === 1 ? '#5f7380' : '#3a4b57'), col, op, 1, 32 - op);
    }
  }
  // Subtle steel arch rivets matching DoorFit159 readability
  for (const rx of [3, 8, 19, 24]) paint('#e6f0f5', rx, CITY_DOOR_ARCH_TOP(rx) + 1, 1, 1);
  for (const ry of [15, 26]) {
    paint('#dce8f0', 1, ry, 1, 1);
    paint('#9eb3c2', 26, ry, 1, 1);
  }

  // Clipped inner arch opening (col 3..24)
  ctx.save();
  ctx.beginPath();
  for (let col = 3; col <= 24; col++) {
    const y = CITY_DOOR_OPENING_TOP(col);
    ctx.rect(col, y, 1, 32 - y);
  }
  ctx.clip();

  if (!open) {
    // Closed urban glass double doors
    paint('#334552', 3, 0, 22, 32);
    paint('#4b606e', 3, 3, 10, 29);
    paint('#2c3c47', 15, 3, 10, 29);
    // Crisp 2px center meeting seal
    paint('#0e151c', 13, 2, 2, 30);
    // Twin tall illuminated aqua-cyan venue glass panels with crisp diagonal shine
    for (const gx of [4, 16]) {
      paint('#101a22', gx, 6, 8, 20);
      paint('#1f485c', gx + 1, 7, 6, 18);
      paint('#367e99', gx + 1, 7, 5, 13);
      paint('#72d4ed', gx + 2, 8, 2, 6);
      paint('#e0faff', gx + 2, 8, 1, 3);
      paint('#72d4ed88', gx + 4, 15, 2, 4);
      // Lower brushed-steel kickplate
      paint('#19242e', gx, 26, 8, 5);
      paint('#687d8a', gx + 1, 27, 6, 3);
      paint('#9eb3c2', gx + 1, 27, 6, 1);
    }
    // Crisp chrome vertical door handles
    paint('#10171f', 10, 16, 3, 6);
    paint('#eef6fa', 11, 17, 1, 4);
    paint('#10171f', 15, 16, 3, 6);
    paint('#eef6fa', 16, 17, 1, 4);
    // Crisp 1px grounded bottom edge matching adjacent concrete plinth (closed state only)
    paint('#141a20', 3, 31, 22, 1);
  } else {
    // Open urban glass double doors — clear open center + folded 4px leaves tucked inside both jambs!
    // Left folded leaf (col 3..6)
    paint('#0f171f', 3, 3, 4, 29);
    paint('#526775', 3, 4, 3, 27);
    paint('#8fa4b3', 3, 4, 1, 26);
    paint('#3c89a6', 4, 8, 2, 16);
    paint('#9eeeff', 4, 9, 1, 6);
    paint('#eef6fa', 5, 18, 1, 3);
    // Right folded leaf (col 21..24)
    paint('#0f171f', 21, 3, 4, 29);
    paint('#435663', 22, 4, 3, 27);
    paint('#7c919e', 24, 4, 1, 26);
    paint('#317691', 22, 8, 2, 16);
    paint('#8ae4fa', 23, 9, 1, 6);
    paint('#eef6fa', 22, 18, 1, 3);
  }
  ctx.restore();

  _cityDoorSpriteCache.set(key, c);
  return c;
}

function drawCityDoorCore(ctx, x, y, open) {
  const key = open ? 'door_glass_open' : 'door_glass_closed';
  if (CS_FORGE_ENABLED && isCityStreetForgeReady(key)) {
    const img = CS_FORGE_SPRITES[key];
    ctx.imageSmoothingEnabled = false;
    const dx = Math.floor((32 - img.naturalWidth) / 2);
    const dy = 32 - img.naturalHeight;
    ctx.drawImage(img, x + dx, y + dy);
    return;
  }
  const sp = getCityGlassDoorSprite(open);
  ctx.drawImage(sp, x + 2, y);
}

function drawCityGlassDoor(p, left, top, open) {
  // Standalone preview helper (draws centered 1x door sprite onto a canvas context or paint fn)
  if (p && typeof p.drawImage === 'function') {
    drawCityDoorCore(p, left, top, open);
  } else if (p && p.ctx) {
    drawCityDoorCore(p.ctx, left, top, open);
  } else {
    const sp = getCityGlassDoorSprite(open);
    const tmp = sp.getContext('2d').getImageData(0, 0, 28, 32).data;
    for (let y = 0; y < 32; y++) {
      for (let x = 0; x < 28; x++) {
        const i = (y * 28 + x) * 4;
        if (tmp[i + 3] > 0) {
          p(`rgba(${tmp[i]},${tmp[i + 1]},${tmp[i + 2]},${tmp[i + 3] / 255})`, left + 2 + x, top + y, 1, 1);
        }
      }
    }
  }
}

const _cityDoorSilCache = new WeakMap();
function getCityDoorSilhouette(img) {
  if (_cityDoorSilCache.has(img)) return _cityDoorSilCache.get(img);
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
  _cityDoorSilCache.set(img, res);
  return res;
}

function drawFittedCityDoor(ctx, baseCanvas, map, door, open) {
  const x = door.x * 32;
  const y = door.y * 32;
  const dir = door.dir || 'horizontal';
  const doorKey = open ? 'door_glass_open' : 'door_glass_closed';
  const useForgeDoor = CS_FORGE_ENABLED && isCityStreetForgeReady(doorKey);
  ctx.save();
  ctx.imageSmoothingEnabled = false;

  if (useForgeDoor) {
    const img = CS_FORGE_SPRITES[doorKey];
    const sil = getCityDoorSilhouette(img);
    const dx = Math.floor((32 - sil.w) / 2);
    const dy = 32 - sil.h;
    const rightStart = dx + sil.w;

    if (dir === 'horizontal') {
      const srcLeftX = Math.max(0, x - 4);
      const srcRightX = Math.min(baseCanvas.width - 1, x + 32 + 3);
      for (let cx = 0; cx < dx; cx++) ctx.drawImage(baseCanvas, srcLeftX, y, 1, 32, x + cx, y, 1, 32);
      for (let cx = rightStart; cx < 32; cx++) ctx.drawImage(baseCanvas, srcRightX, y, 1, 32, x + cx, y, 1, 32);
      const mid = sil.w >> 1;
      for (let col = 0; col < sil.w; col++) {
        const sh = Math.min(32, dy + sil.topY[col] + 1);
        if (sh > 0) ctx.drawImage(baseCanvas, col < mid ? srcLeftX : srcRightX, y, 1, sh, x + dx + col, y, 1, sh);
      }
      if (dx >= 1) {
        ctx.fillStyle = 'rgba(10, 14, 20, 0.35)';
        ctx.fillRect(x + dx - 1, y + 6, 1, 26);
      }
      if (rightStart < 32) {
        ctx.fillStyle = 'rgba(10, 14, 20, 0.35)';
        ctx.fillRect(x + rightStart, y + 6, 1, 26);
      }
    } else {
      ctx.fillStyle = 'rgba(8, 12, 18, 0.28)';
      ctx.fillRect(x - 2, y, 2, 32);
      ctx.fillStyle = 'rgba(8, 12, 18, 0.38)';
      ctx.fillRect(x + 32, y, 3, 32);
      const vKey = 'wall_vert_' + (((door.y % 3) + 3) % 3);
      if (isCityStreetForgeReady(vKey)) {
        const vimg = CS_FORGE_SPRITES[vKey];
        if (dx > 0) ctx.drawImage(vimg, 0, 0, dx + 1, 32, x, y, dx + 1, 32);
        if (rightStart < 32) ctx.drawImage(vimg, rightStart - 1, 0, 32 - rightStart + 1, 32, x + rightStart - 1, y, 32 - rightStart + 1, 32);
        for (let col = 0; col < sil.w; col++) {
          const sh = Math.min(32, dy + sil.topY[col] + 1);
          if (sh > 0) ctx.drawImage(vimg, dx + col, 0, 1, sh, x + dx + col, y, 1, sh);
        }
      } else {
        ctx.fillStyle = '#3b4852';
        if (dx > 0) ctx.fillRect(x, y, dx, 32);
        if (rightStart < 32) ctx.fillRect(x + rightStart, y, 32 - rightStart, 32);
        for (let col = 0; col < sil.w; col++) {
          const sh = Math.min(32, dy + sil.topY[col] + 1);
          if (sh > 0) ctx.fillRect(x + dx + col, y, 1, sh);
        }
      }
    }
    if (open) {
      for (let col = 4; col < sil.w - 4; col++) {
        const op = dy + sil.topY[col] + 3;
        if (op < 30) {
          ctx.fillStyle = 'rgba(8, 12, 18, 0.45)';
          ctx.fillRect(x + dx + col, y + op, 1, 2);
          ctx.fillStyle = 'rgba(8, 12, 18, 0.20)';
          ctx.fillRect(x + dx + col, y + op + 2, 1, 2);
        }
      }
    }
    ctx.drawImage(img, x + dx, y + dy);
    ctx.restore();
    return;
  }

  if (dir === 'horizontal') {
    // Protruding concrete wall cheeks (2px on left & right + curved arch shoulders) sampled cleanly from adjacent walls!
    const srcLeftX = Math.max(0, x - 4);
    const srcRightX = Math.min(baseCanvas.width - 1, x + 32 + 3);
    // Left 2px protruding wall cheek (full 32px height)
    for (let dx = 0; dx < 2; dx++) {
      ctx.drawImage(baseCanvas, srcLeftX, y, 1, 32, x + dx, y, 1, 32);
    }
    // Right 2px protruding wall cheek (full 32px height)
    for (let dx = 0; dx < 2; dx++) {
      ctx.drawImage(baseCanvas, srcRightX, y, 1, 32, x + 30 + dx, y, 1, 32);
    }
    // Curved arch shoulder returns (fill top-left & top-right corners above arch rim seamlessly with wall face/roof)
    for (let col = 0; col < 14; col++) {
      const h = CITY_DOOR_ARCH_TOP(col);
      if (h > 0) ctx.drawImage(baseCanvas, srcLeftX, y, 1, h, x + 2 + col, y, 1, h);
    }
    for (let col = 14; col < 28; col++) {
      const h = CITY_DOOR_ARCH_TOP(col);
      if (h > 0) ctx.drawImage(baseCanvas, srcRightX, y, 1, h, x + 2 + col, y, 1, h);
    }
    // Subtle 1px dark architectural reveal bevel where protruding wall cheeks embrace the door frame
    ctx.fillStyle = 'rgba(10, 14, 20, 0.35)';
    ctx.fillRect(x + 1, y + 6, 1, 26);
    ctx.fillRect(x + 30, y + 6, 1, 26);
    // Subtle recessed arch ceiling shadow when open
    if (open) {
      for (let col = 3; col <= 24; col++) {
        const op = CITY_DOOR_OPENING_TOP(col);
        ctx.fillStyle = 'rgba(8, 12, 18, 0.5)';
        ctx.fillRect(x + 2 + col, y + op, 1, 2);
        ctx.fillStyle = 'rgba(8, 12, 18, 0.22)';
        ctx.fillRect(x + 2 + col, y + op + 2, 1, 2);
      }
    }
    // Crisp pure-1x arched glass door centered between the protruding wall cheeks
    drawCityDoorCore(ctx, x, y, open);
  } else {
    // Vertical door (Approved D-1 Concrete Parapet Arch — IDENTICAL door size as Horizontal Door!):
    // Framed cleanly between upper wall's 4px parapet cap (y-1) and lower wall's 4px parapet cap (y+1),
    // with 2px protruding concrete parapet cheeks on BOTH left & right + seamless concrete arch spandrels!
    const p = (col, rx, ry, rw, rh) => { ctx.fillStyle = col; ctx.fillRect(x + rx, y + ry, rw, rh); };
    // Soft sidewalk shadows left & right
    ctx.fillStyle = 'rgba(8, 12, 18, 0.28)';
    ctx.fillRect(x - 2, y, 2, 32);
    ctx.fillStyle = 'rgba(8, 12, 18, 0.38)';
    ctx.fillRect(x + 32, y, 3, 32);

    // Seamless concrete arch spandrel shoulders matching the 4px parapet cap right above
    for (let col = 0; col < 28; col++) {
      const ah = CITY_DOOR_ARCH_TOP(col);
      if (ah > 0) {
        p('#45535d', 2 + col, 0, 1, ah);
        p('#2c3740', 2 + col, ah - 1, 1, 1);
      }
    }
    // Protruding 2px concrete parapet cheeks on left (x=0..1) and right (x=30..31) flowing into upper/lower parapets
    p('#4e5d68', 0, 0, 2, 32);
    p('#8598a4', 0, 0, 1, 32);
    p('#677985', 1, 0, 1, 32);

    p('#45535d', 30, 0, 2, 32);
    p('#5a6b76', 30, 0, 1, 32);
    p('#7b8e9a', 31, 0, 1, 32);

    // Subtle recessed arch ceiling shadow when open
    if (open) {
      for (let col = 3; col <= 24; col++) {
        const op = CITY_DOOR_OPENING_TOP(col);
        p('rgba(8, 12, 18, 0.5)', 2 + col, op, 1, 2);
        p('rgba(8, 12, 18, 0.22)', 2 + col, op + 2, 1, 2);
      }
    }
    // EXACT same arched glass double door sprite as horizontal doors (100% identical width & height!)
    drawCityDoorCore(ctx, x, y, open);
  }
  ctx.restore();
}

function drawCityStreetProp(paint, kind, left, top, width, variantOverride) {
  const p = (c, x, y, w, h) => paint(c, left + x, top + y, w, h);
  const tx = Math.floor(left / 32);
  const ty = Math.floor(top / 32);
  let h = Math.imul((tx + 23) ^ Math.imul(ty + 41, 0x9e3779b1), 0x85ebca6b);
  h = (h ^ (h >>> 13)) >>> 0;
  const v = typeof variantOverride === 'number' ? variantOverride : h % 3;

  // FULL SPRITE-FORGE MODE: draw 1x DCSS forged PNG directly onto canvas context!
  if (CS_FORGE_ENABLED && paint && paint.ctx) {
    let key = null;
    if (kind === 'street-lamp') key = ['lamp_cyan', 'lamp_pink', 'lamp_gold'][v % 3];
    else if (kind === 'vending-machine') key = (v % 2 === 1) ? 'vending_twin' : 'vending_wide';
    else if (kind === 'kiosk-sign') key = 'kiosk_sign';
    else if (kind === 'queue-fence') key = 'queue_fence';
    else if (kind === 'street-bench') key = 'street_bench';
    else if (kind === 'planter') key = 'planter';
    else if (kind === 'delivery-boxes') key = 'delivery_boxes';
    else if (kind === 'traffic-cones') key = 'traffic_cones';
    else key = 'trash_bin';

    if (key && isCityStreetForgeReady(key)) {
      const img = CS_FORGE_SPRITES[key];
      const ctx = paint.ctx;
      ctx.imageSmoothingEnabled = false;
      // Preserve warm translucent halo glow behind tall streetlamp heads!
      if (kind === 'street-lamp') {
        p('#ffe49922', 0, -34, 32, 18);
        p('#ffe49914', -4, -30, 40, 22);
      }
      const shadowW = Math.min(width - 2, img.naturalWidth - 2);
      p('#0b101688', Math.floor((width - shadowW) / 2), 26, shadowW, 4);
      const dx = Math.floor((width - img.naturalWidth) / 2);
      const dy = 29 - img.naturalHeight;
      ctx.drawImage(img, left + dx, top + dy);
      return;
    }
  }

  // Soft ground cast shadow (anchored to base tile row `top`)
  p('#0b101688', 2, 25, width - 4, 5);

  if (kind === 'street-lamp') {
    // TALL 60px (1x2 vertical overhang) Concert Venue Streetlamp with large 3D LIVE banner & warm top glow!
    // Base sits cleanly on (left, top), while slender post, tall vertical banner & glowing lamp head rise into top - 30!
    p('#ffe49924', 2, -32, 28, 18);
    p('#ffe49918', -2, -28, 36, 20);
    p('#0c111799', 7, 25, 18, 5);
    // Heavy tiered cast-iron octagonal lamp base
    p('#0c1117', 8, 22, 16, 8);
    p('#3b4a56', 9, 23, 14, 6);
    p('#7b8f9c', 10, 23, 12, 2);
    p('#c4d4de', 11, 23, 6, 1);
    p('#0c1117', 10, 17, 12, 6);
    p('#4e616e', 11, 18, 10, 4);
    p('#9db3c2', 11, 18, 3, 4);
    // Tall slender dark-steel streetlamp pole rising 46px upward!
    p('#0c1117', 13, -24, 6, 43);
    p('#475966', 14, -23, 4, 41);
    p('#9eb3c2', 14, -23, 2, 40);
    p('#dce8f0', 14, -22, 1, 34);
    // Sleek overhanging lamp arm & wide glowing modern venue luminaire head at y = -30
    p('#0c1117', 7, -30, 18, 8);
    p('#667a87', 8, -29, 16, 3);
    p('#c8d8e0', 9, -29, 12, 1);
    p('#f0bd54', 8, -26, 16, 3);
    p('#fff5cc', 9, -26, 14, 2);
    p('#ffffff', 11, -26, 8, 1);
    // Large eye-catching vertical 3D LIVE pennant banner hanging high on the pole (3 color variants!)
    const banners = [
      ['#1e769c', '#4cc8ec', '#aef7ff', '#fff2b8'],
      ['#a63868', '#f078ab', '#ffd0e4', '#fff2b8'],
      ['#b57a22', '#f2c45a', '#fff0a8', '#ffffff'],
    ];
    const [bDark, bMid, bHi, bStar] = banners[v % 3];
    // Top & bottom chrome banner mounting arms
    p('#0c1117', 18, -19, 13, 3);
    p('#b8cad4', 19, -18, 11, 1);
    p('#0c1117', 18, 6, 13, 3);
    p('#b8cad4', 19, 7, 11, 1);
    // Tall 11x24 vivid vertical banner flag
    p('#0c1117', 19, -17, 12, 24);
    p(bDark, 20, -16, 10, 22);
    p(bMid, 21, -16, 8, 21);
    p(bHi, 21, -15, 2, 19);
    // Crisp idol-star emblem & live title stripes on banner
    p(bStar, 24, -12, 3, 3);
    p('#ffffff', 25, -13, 1, 5);
    p('#ffffff', 23, -11, 5, 1);
    p('#ffffff', 22, -4, 6, 1);
    p('#ffffff', 22, -1, 5, 1);
    p('#ffffff', 22, 2, 6, 1);
  } else if (kind === 'vending-machine') {
    // LARGE & TALL (2-tile wide x 46px tall, vertical overhang top - 16..top + 29!)
    // Two authentic Japanese venue vending machine styles:
    //  v % 2 === 0: Wide Commercial Holo-Drink & Merch Vending Machine (50x46)
    //  v % 2 === 1: Iconic Japanese Twin Vending Machine Bank (Cyan + Sakura-Pink side-by-side, 58x46!)
    const twin = v % 2 === 1;
    p('#0c111799', 2, 26, width - 4, 5);

    if (!twin) {
      // Single BIG wide commercial venue vending machine (48x46 centered in 64px)
      const ox = 8;
      p('#0c1117', ox, -16, 48, 46);
      // Clean pearl-white steel housing with right-side depth bevel
      p('#d6e2ea', ox + 1, -15, 46, 44);
      p('#f2f8fc', ox + 2, -15, 36, 3);
      p('#93a7b5', ox + 42, -14, 5, 43);
      p('#475866', ox + 1, 27, 46, 2);
      // Bold Holo-Cyan top illuminated marquee header
      p('#1c6a8f', ox + 2, -14, 40, 7);
      p('#4cc8ec', ox + 3, -13, 38, 5);
      p('#b8f4ff', ox + 5, -12, 26, 2);
      p('#ffe08a', ox + 34, -12, 5, 2);
      // Huge bright 3-shelf illuminated beverage & bottle display showcase!
      p('#0d1620', ox + 3, -5, 38, 20);
      p('#1a3040', ox + 4, -4, 36, 18);
      p('#26475c', ox + 4, -4, 36, 6);
      const drinks = ['#4cc8ec', '#f26b9e', '#ffe066', '#66de96', '#a884f5', '#ff8c52'];
      for (let row = 0; row < 3; row++) {
        // White shelf rail
        p('#9db3c2', ox + 5, 1 + row * 6, 34, 1);
        for (let i = 0; i < 8; i++) {
          const cx = ox + 6 + i * 4;
          const cy = -3 + row * 6;
          p(drinks[(i + row * 3) % drinks.length], cx, cy, 3, 4);
          p('#ffffffaa', cx, cy, 1, 2);
        }
      }
      // Illuminated COLD (blue) / HOT (red) selection button strip
      p('#1f2c36', ox + 3, 16, 38, 3);
      p('#5ce6f5', ox + 5, 17, 16, 1);
      p('#ff6b78', ox + 24, 17, 13, 1);
      // Large bottom pickup flap + right coin/IC-card reader panel
      p('#0d141c', ox + 4, 21, 26, 7);
      p('#263440', ox + 5, 22, 24, 5);
      p('#566a78', ox + 6, 22, 22, 1);
      p('#1a232b', ox + 32, 20, 8, 7);
      p('#ffe08a', ox + 34, 21, 4, 2);
      p('#54e0a8', ox + 34, 24, 4, 2);
    } else {
      // Iconic Japanese Twin Vending Machine Pair (Left: Holo-Cyan Drinks, Right: Sakura-Pink Live Drinks!)
      const units = [
        { ox: 3, body: '#d8e4ec', shade: '#8fa3b0', hdr: '#247ba3', hdrHi: '#62daf5' },
        { ox: 33, body: '#ecdce5', shade: '#ad8e9f', hdr: '#b54678', hdrHi: '#f588b8' },
      ];
      for (const u of units) {
        p('#0c1117', u.ox, -15, 28, 45);
        p(u.body, u.ox + 1, -14, 26, 43);
        p('#ffffff', u.ox + 2, -14, 18, 2);
        p(u.shade, u.ox + 23, -13, 4, 42);
        p('#3c4a56', u.ox + 1, 27, 26, 2);
        // Illuminated header band
        p(u.hdr, u.ox + 2, -13, 21, 6);
        p(u.hdrHi, u.ox + 3, -12, 19, 3);
        p('#ffffffcc', u.ox + 5, -11, 11, 1);
        // Tall 3-row lit beverage window
        p('#0d1620', u.ox + 2, -5, 21, 19);
        p('#1a3040', u.ox + 3, -4, 19, 17);
        const drinks = ['#4cc8ec', '#f26b9e', '#ffe066', '#66de96', '#a884f5'];
        for (let row = 0; row < 3; row++) {
          p('#9db3c2', u.ox + 4, 1 + row * 6, 17, 1);
          for (let i = 0; i < 4; i++) {
            p(drinks[(i + row * 2 + (u.ox > 20 ? 1 : 0)) % drinks.length], u.ox + 4 + i * 4, -3 + row * 6, 3, 4);
            p('#ffffffaa', u.ox + 4 + i * 4, -3 + row * 6, 1, 2);
          }
        }
        // Button bar + pickup flap + IC-card pad
        p('#1f2c36', u.ox + 2, 15, 21, 3);
        p('#5ce6f5', u.ox + 4, 16, 8, 1);
        p('#ff6b78', u.ox + 14, 16, 7, 1);
        p('#0d141c', u.ox + 3, 20, 14, 7);
        p('#2a3945', u.ox + 4, 21, 12, 5);
        p('#ffe08a', u.ox + 19, 20, 3, 3);
        p('#54e0a8', u.ox + 19, 24, 3, 2);
      }
    }
  } else if (kind === 'kiosk-sign') {
    // Human-height (38px tall, top - 10..top + 29) sleek backlit Concert Venue Map & Direction Totem!
    p('#0c111788', 6, 26, 20, 4);
    p('#0c1117', 6, 24, 20, 5);
    p('#586a78', 7, 25, 18, 3);
    p('#a8bcc9', 8, 25, 14, 1);
    // Tall brushed-steel standing totem monolith
    p('#0c1117', 7, -8, 18, 33);
    p('#475966', 8, -7, 16, 31);
    p('#a8bcc9', 8, -7, 15, 2);
    p('#dce8f0', 9, -7, 9, 1);
    p('#28343d', 22, -6, 2, 30);
    // Tall glowing aqua-blue venue map & LIVE HALL directional display!
    p('#0f1f2b', 9, -4, 13, 24);
    p('#1d4861', 10, -3, 11, 22);
    // Pink LIVE HALL header pill
    p('#e65c96', 10, -3, 11, 4);
    p('#ffd0e4', 11, -2, 8, 2);
    // Crisp glowing directional arrow & map zones
    p('#66e0f5', 11, 4, 8, 2);
    p('#ffffff', 17, 3, 2, 4);
    p('#aaf7ff', 11, 9, 6, 5);
    p('#ffe08a', 18, 10, 2, 4);
    p('#54e0a8', 11, 16, 9, 2);
  } else if (kind === 'queue-fence') {
    // 64x32 metallic concert crowd-control barricade fence with caution sleeves & WAIT LINE placard
    p('#0c111788', 3, 25, 58, 5);
    // Stanchion feet & heavy tubular frame
    for (const fx of [5, 55]) {
      p('#0c1117', fx - 2, 23, 8, 5);
      p('#7b8f9c', fx - 1, 24, 6, 3);
      p('#dce8f0', fx, 24, 3, 1);
    }
    p('#0c1117', 5, 8, 54, 17);
    p('#1f2830', 7, 10, 50, 13);
    // Clear open floor peeking between vertical steel bars!
    for (let bx = 9; bx <= 53; bx += 4) {
      p('#8ea3b0', bx, 10, 2, 13);
      p('#dce8f0', bx, 10, 1, 12);
    }
    // Top & bottom tubular chrome rails
    p('#9db3c2', 6, 9, 52, 2);
    p('#eef6fa', 7, 9, 48, 1);
    p('#6e828f', 6, 22, 52, 2);
    // Yellow-black caution bumpers on corners + crisp Holo-blue WAIT LINE placard in center!
    for (const sx of [6, 52]) {
      p('#e8b84a', sx, 9, 6, 2);
      p('#151a20', sx + 2, 9, 2, 2);
    }
    p('#0c1117', 21, 11, 22, 10);
    p('#246b8f', 22, 12, 20, 8);
    p('#5ce6f5', 23, 13, 18, 2);
    p('#eef6fa', 25, 16, 14, 1);
    p('#ffe08a', 27, 18, 10, 1);
  } else if (kind === 'street-bench') {
    // 64x32 warm wooden-slat & cast-iron urban plaza bench with dropped concert flyer
    p('#0c111788', 4, 24, 56, 5);
    // Cast-iron side legs & armrests
    for (const lx of [6, 54]) {
      p('#0c1117', lx, 10, 5, 18);
      p('#475966', lx + 1, 11, 3, 16);
      p('#8ea3b0', lx + 1, 11, 1, 14);
    }
    // Warm cedar wood backrest slats (3-tone wood shading + 1px dark gaps)
    p('#0c1117', 8, 6, 48, 11);
    for (const sy of [7, 11, 14]) {
      p('#8f5934', 9, sy, 46, 3);
      p('#c7874e', 10, sy, 44, 1);
      p('#5c361f', 9, sy + 2, 46, 1);
    }
    // Bench seat deck (bright top-lit wood)
    p('#0c1117', 6, 17, 52, 7);
    p('#b87842', 7, 18, 50, 4);
    p('#e0a462', 8, 18, 48, 2);
    p('#6e4124', 7, 22, 50, 1);
    // Forgotten live-concert flyer resting on right half of bench!
    p('#161b22', 40, 17, 8, 5);
    p('#f2ede0', 41, 18, 6, 3);
    p('#e8689e', 42, 18, 4, 1);
    p('#4cc8ec', 42, 20, 3, 1);
  } else if (kind === 'planter') {
    // 32x32 pale-stone urban plaza planter box with lush multi-tone green shrub & plaza flowers
    p('#0c111788', 2, 25, 28, 5);
    // Stone planter box with crisp 1px dark outline
    p('#0c1117', 3, 14, 26, 14);
    p('#8f9ba3', 4, 15, 24, 12);
    p('#d0dbe0', 4, 15, 24, 3);
    p('#eef4f7', 5, 15, 20, 1);
    p('#5a6770', 4, 24, 24, 3);
    p('#6c7a82', 6, 19, 20, 4);
    p('#47535c', 7, 20, 18, 2);
    // Lush layered pixel foliage crown popping above the planter!
    p('#0d1712', 4, 4, 24, 13);
    p('#0d1712', 7, 2, 18, 3);
    p('#215235', 5, 6, 22, 10);
    p('#327a48', 6, 5, 20, 9);
    p('#4fa65b', 7, 4, 16, 7);
    p('#84d474', 9, 4, 10, 4);
    p('#b8f09c', 10, 5, 5, 2);
    // Tiny colorful plaza blossoms (pink, cyan, gold)
    p('#f58cb8', 8, 9, 2, 2);
    p('#ffe07d', 15, 7, 2, 2);
    p('#7ce6f5', 21, 10, 2, 2);
  } else if (kind === 'delivery-boxes') {
    // 32x32 crisp stacked cardboard concert-merch delivery cartons with colored packing tape & labels!
    p('#0c111788', 2, 25, 28, 5);
    function carton(x, y, w, h, tapeCol) {
      p('#0c1117', x, y, w, h);
      p('#b5844e', x + 1, y + 1, w - 2, 4);
      p('#deb073', x + 2, y + 1, w - 4, 2);
      p('#8f6236', x + 1, y + 5, w - 2, h - 6);
      p('#634122', x + w - 4, y + 5, 3, h - 6);
      // Colored live-goods packing tape across seam & white barcode label
      p(tapeCol, x + 2, y + 3, w - 4, 2);
      p('#eef4f7', x + 3, y + 7, 5, 3);
      p('#34424d', x + 4, y + 8, 3, 1);
    }
    carton(3, 14, 14, 13, '#4cc8ec');
    carton(15, 13, 14, 14, '#e8689e');
    carton(8, 4, 15, 11, '#e8b84a');
  } else if (kind === 'traffic-cones') {
    // 32x32 pair of bright Japanese orange reflective safety cones linked by black-yellow bar
    p('#0c111788', 2, 25, 28, 4);
    // Connecting black-yellow safety pole
    p('#0c1117', 7, 12, 18, 4);
    for (let i = 0; i < 16; i += 4) {
      p(i % 8 === 0 ? '#f0c446' : '#1b2026', 8 + i, 13, 4, 2);
    }
    for (const cx of [7, 23]) {
      p('#0c1117', cx - 5, 23, 11, 5);
      p('#a83228', cx - 4, 24, 9, 3);
      p('#e85335', cx - 3, 24, 6, 1);
      // Tapered cone silhouette
      p('#0c1117', cx - 3, 17, 7, 7);
      p('#0c1117', cx - 2, 11, 5, 7);
      p('#0c1117', cx - 1, 9, 3, 3);
      p('#d9442b', cx - 2, 17, 5, 6);
      p('#f56d42', cx - 2, 17, 3, 6);
      p('#d9442b', cx - 1, 11, 3, 6);
      p('#ff9466', cx - 1, 11, 1, 5);
      // Crisp white reflective bands
      p('#eef6fa', cx - 1, 14, 3, 2);
      p('#eef6fa', cx - 2, 20, 5, 2);
    }
  } else {
    // 32x32 compact waist-height Japanese urban twin recycling bin (20px tall so vending machines tower over it!)
    p('#0c111788', 4, 25, 24, 4);
    p('#0c1117', 5, 10, 22, 18);
    p('#7b8f9c', 6, 11, 20, 16);
    p('#c4d4de', 7, 11, 16, 2);
    p('#42525e', 6, 24, 20, 3);
    p('#161e26', 15, 11, 2, 16);
    // Left blue PET/CAN hood & dark slot
    p('#247ea6', 7, 12, 8, 5);
    p('#66d8f5', 8, 12, 6, 2);
    p('#121a21', 8, 14, 6, 2);
    p('#4cc8ec', 9, 19, 4, 3);
    p('#eef6fa', 10, 20, 2, 1);
    // Right amber BURNABLE hood & dark slot
    p('#b87c24', 17, 12, 8, 5);
    p('#f5cb64', 18, 12, 6, 2);
    p('#121a21', 18, 14, 6, 2);
    p('#e8b84a', 19, 19, 4, 3);
    p('#eef6fa', 20, 20, 2, 1);
  }
}

function drawCityStreet(context, map, zones, wallDecorations, extras, stairsUp, stairsDown, options) {
  const size = 32;
  const { w, h, cells, level } = map;
  const { plazaTiles, looseProps, doors } = extras;
  const doorsOpen = Boolean(options && options.doorsOpen);

  // DoorFit159 structural wall masks:
  // - All doors count as solid walls for adjacent wall masking (so wall above a vertical door stays roof, not 22px front face!)
  // - Exception: the wall tile immediately BELOW a vertical door treats the door as open floor so its crisp top wall line seals the bottom!
  const doorAt = new Map();
  const aboveVertDoor = new Set();
  const belowVertDoor = new Set();
  for (const d of doors) {
    const dk = d.y * w + d.x;
    doorAt.set(dk, d);
    if (d.dir === 'vertical') {
      if (d.y > 0) aboveVertDoor.add((d.y - 1) * w + d.x);
      if (d.y + 1 < h) belowVertDoor.add((d.y + 1) * w + d.x);
    }
  }
  const isRawFloor = (x, y) => x >= 0 && y >= 0 && x < w && y < h && cells[y * w + x] !== StreetGen.WALL;
  const isSolidFor = (ownerX, ownerY, nx, ny) => {
    if (nx < 0 || ny < 0 || nx >= w || ny >= h) return true;
    const nk = ny * w + nx;
    if (cells[nk] === StreetGen.WALL) return true;
    const d = doorAt.get(nk);
    if (!d) return false;
    if (d.dir === 'vertical' && belowVertDoor.has(ownerY * w + ownerX) && nx === ownerX && ny === ownerY - 1) {
      return false;
    }
    return true;
  };

  // Render pure floor + walls onto baseCanvas first so DoorFit159 wall returns sample clean wall pixels
  const baseCanvas = document.createElement('canvas');
  baseCanvas.width = w * size;
  baseCanvas.height = h * size;
  const bctx = baseCanvas.getContext('2d');
  bctx.imageSmoothingEnabled = false;
  const bpaint = (color, x, y, width, height) => {
    bctx.fillStyle = color;
    bctx.fillRect(x, y, width, height);
  };
  bpaint.ctx = bctx;
  bpaint('#14191f', 0, 0, w * size, h * size);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const left = x * size;
      const top = y * size;
      const k = y * w + x;
      if (isRawFloor(x, y)) {
        drawCityFloorTile(bctx, left, top, x, y, level, plazaTiles.has(k), map.seed || 'city-street');
      } else {
        const openS = !isSolidFor(x, y, x, y + 1);
        const openN = !isSolidFor(x, y, x, y - 1);
        const openW = !isSolidFor(x, y, x - 1, y);
        const openE = !isSolidFor(x, y, x + 1, y);
        if (openS) {
          drawCityWallTile(bpaint, left, top, level, (x * 37 + y * 19) & 255, { openN, openW, openE });
        } else {
          const diagNW = !isSolidFor(x, y, x - 1, y - 1);
          const diagNE = !isSolidFor(x, y, x + 1, y - 1);
          drawCityWallRoof(bpaint, left, top, openN, openW, openE, diagNW, diagNE, aboveVertDoor.has(k));
        }
      }
    }
  }

  // Map-wide 360-deg independent random-walker wall/floor wear + 3F FloorOvergrowth BEFORE fixtures & doors!
  drawCityWallWear(bctx, map, level, isSolidFor);
  drawCityFloorWear(bctx, map, level, doors);

  context.imageSmoothingEnabled = false;
  context.drawImage(baseCanvas, 0, 0);
  const paint = (color, x, y, width, height) => {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  };
  paint.ctx = context;

  // Wall fixtures (placed on clean 22px concrete walls)
  for (const { sprite, x, y } of wallDecorations) {
    context.drawImage(sprite, x * size, y * size);
  }

  // DoorFit159-aligned arched urban glass double doors (both horizontal & vertical with protruding wall cheeks!)
  for (const d of doors) {
    drawFittedCityDoor(context, baseCanvas, map, d, doorsOpen);
  }

  // Draw street props sorted top-to-bottom (true 3/4 vertical layering for tall lamps & vending machines!)
  const sortedProps = [...looseProps].sort((a, b) => a.y - b.y || a.x - b.x);
  for (const prop of sortedProps) {
    drawCityStreetProp(paint, prop.kind, prop.x * size, prop.y * size, prop.span * size);
  }

  // Upstairs & Downstairs
  const { upstairs, exit } = map;
  paint('#28333d', upstairs.x * 32 - 2, upstairs.y * 32 - 2, 36, 36);
  paint('#5ce6f5', upstairs.x * 32 - 2, upstairs.y * 32 - 2, 36, 2);
  if (stairsUp && stairsUp.complete && stairsUp.naturalWidth > 0) {
    context.drawImage(stairsUp, upstairs.x * 32, upstairs.y * 32, 32, 32);
  }
  paint('#28333d', exit.x * 32 - 2, exit.y * 32 - 2, 36, 36);
  paint('#e8b84a', exit.x * 32 - 2, exit.y * 32 - 2, 36, 2);
  if (stairsDown && stairsDown.complete && stairsDown.naturalWidth > 0) {
    context.drawImage(stairsDown, exit.x * 32, exit.y * 32, 32, 32);
  }
}
