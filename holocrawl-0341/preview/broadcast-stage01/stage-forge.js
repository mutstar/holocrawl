const STAGE_ASSET_BASE = (() => {
  const s = document.currentScript && document.currentScript.src;
  return s ? s.replace(/[^/]*$/, '') + 'assets/forge/' : 'assets/forge/';
})();

const STAGE_FORGE_ENABLED = new URLSearchParams(location.search).get('art') !== 'code';

const STAGE_FORGE_GROUPS = {
  arch: [
    'wall_studio_0',
    'wall_studio_1',
    'wall_studio_2',
    'wall_studio_vert_0',
    'wall_studio_vert_1',
    'wall_studio_vert_2',
    'stage_door_studio',
    'wall_equip_0',
    'wall_equip_1',
    'wall_equip_2',
    'wall_equip_vert_0',
    'wall_equip_vert_1',
    'wall_equip_vert_2',
    'stage_door_equip',
    'wall_dock_0',
    'wall_dock_1',
    'wall_dock_2',
    'wall_dock_vert_0',
    'wall_dock_vert_1',
    'wall_dock_vert_2',
    'stage_door_dock',
  ],
  studioWall: [
    'studio_wall_window',
    'studio_wall_rack',
    'studio_wall_shutter',
    'studio_patch_panel',
    'studio_charging_shelf',
    'studio_mixing_console',
    'studio_monitor_trio',
    'studio_countdown_panel',
  ],
  studioStage: [
    'studio_boom_mic_monitor',
    'studio_script_stand',
    'studio_vocal_partition',
    'studio_quiz_podium_teal',
    'studio_quiz_podium_violet',
    'studio_quiz_podium_amber',
    'studio_dolly_camera',
    'studio_backdrop_rack',
    'studio_flight_case',
    'studio_cloth_stack',
    'studio_portable_lamp',
    'studio_wood_crate',
    'studio_color_bins',
    'studio_cable_reel',
  ],
  equipment: [
    'equip_lighting_rack',
    'equip_lighting_desk',
    'equip_cable_junction',
    'equip_stage_lift',
    'equip_truss_cart',
    'equip_wall_fan',
    'equip_curtain_roll',
    'equip_power_lever',
    'equip_wall_ladder',
    'equip_spotlight_workbench',
    'work_flight_case_pair',
    'work_cable_spool',
    'work_stage_lamp',
  ],
  dock: [
    'dock_freight_lift',
    'dock_goods_shutter',
    'dock_hoist_controls',
    'dock_forklift_charger',
    'dock_inspection_window',
    'dock_wall_bumpers',
    'dock_strap_rack',
    'dock_forklift',
    'dock_scenery_pallet',
    'dock_cargo_crate',
    'dock_pallet_scale',
  ],
};

const STAGE_FORGE_NAMES = [
  ...STAGE_FORGE_GROUPS.arch,
  ...STAGE_FORGE_GROUPS.studioWall,
  ...STAGE_FORGE_GROUPS.studioStage,
  ...STAGE_FORGE_GROUPS.equipment,
  ...STAGE_FORGE_GROUPS.dock,
];

window.STAGE_FORGE_NAMES = STAGE_FORGE_NAMES;
window.STAGE_FORGE_GROUPS = STAGE_FORGE_GROUPS;
window.STAGE_FORGE_ENABLED = STAGE_FORGE_ENABLED;

async function loadStageForgeSprites() {
  if (!STAGE_FORGE_ENABLED) {
    window.STAGE_FORGE_LOADED_MAP = {};
    return {};
  }
  const entries = await Promise.all(STAGE_FORGE_NAMES.map(name => new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve([name, img.naturalWidth > 0 ? img : null]);
    img.onerror = () => resolve([name, null]);
    img.src = `${STAGE_ASSET_BASE}${name}.png?v=stage63v1`;
  })));
  const map = {};
  for (const [k, v] of entries) if (v) map[k] = v;
  window.STAGE_FORGE_LOADED_MAP = map;
  return map;
}

const _stagePixelCache = new WeakMap();
const _stageDoorSilCache = new WeakMap();

function stageGetForgePixels(img) {
  if (!img || !img.naturalWidth) return null;
  let cached = _stagePixelCache.get(img);
  if (cached) return cached;
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.drawImage(img, 0, 0);
  cached = { w: c.width, h: c.height, data: g.getImageData(0, 0, c.width, c.height).data };
  _stagePixelCache.set(img, cached);
  return cached;
}

function stageHasForgeWalls(forgeMap, facePrefix, vertPrefix) {
  if (!forgeMap) return false;
  return Boolean(
    forgeMap[`${facePrefix}_0`] && forgeMap[`${facePrefix}_1`] && forgeMap[`${facePrefix}_2`]
    && forgeMap[`${vertPrefix}_0`] && forgeMap[`${vertPrefix}_1`] && forgeMap[`${vertPrefix}_2`]
  );
}

function stageApplyForgeWall(image, front, mask, x, y, forgeMap, facePrefix, vertPrefix, opts = {}) {
  if (!stageHasForgeWalls(forgeMap, facePrefix, vertPrefix)) return false;
  const openN = (mask & 1) === 0;
  const openW = (mask & 64) === 0;
  const openE = (mask & 4) === 0;
  const capSouth = Boolean(opts.capSouth);
  const tx = ((x % 3) + 3) % 3;
  const ty = ((y % 3) + 3) % 3;
  const edge = opts.edgeRGB || [16, 22, 28];
  const lBevel = opts.leftBevelRGB || [130, 148, 162];
  const rBevel = opts.rightBevelRGB || [34, 43, 52];
  const capHi = opts.capHiRGB || [142, 164, 178];
  const capMid = opts.capMidRGB || [94, 112, 126];
  const capLo = opts.capLoRGB || [58, 72, 84];
  const capJoint = opts.capJointRGB || [44, 55, 65];
  const setRGB = (i, r, g, b) => {
    image.data[i] = r;
    image.data[i + 1] = g;
    image.data[i + 2] = b;
  };

  // 1) Seamless 6.3 vertical parapet coping on exposed E/W walls (and 5px south cap only on true 1-tile vertical columns)
  const useSouthCap = capSouth && openW && openE;
  if (openW || openE) {
    const vp = stageGetForgePixels(forgeMap[`${vertPrefix}_${ty}`]);
    if (vp) {
      const fullVert = openW && openE;
      const minY = openN ? 5 : 0;
      const maxY = useSouthCap ? 27 : 32;
      for (let py = minY; py < maxY; py++) {
        const vy = Math.min(vp.h - 1, py);
        for (let px = 0; px < 32; px++) {
          if (front[py * 32 + px] === '1') continue;
          const i = (py * 32 + px) * 4;
          if (!image.data[i + 3]) continue;
          const takeVert = fullVert || (openW && px < 10) || (openE && px >= 22);
          if (takeVert) {
            const vi = (vy * vp.w + Math.min(vp.w - 1, px)) * 4;
            setRGB(i, vp.data[vi], vp.data[vi + 1], vp.data[vi + 2]);
          } else if ((openW && !openE && px === 10) || (openE && !openW && px === 21)) {
            setRGB(i, edge[0], edge[1], edge[2]);
          }
        }
      }
      if (useSouthCap) {
        for (let py = 27; py < 32; py++) {
          for (let px = 0; px < 32; px++) {
            if (front[py * 32 + px] === '1') continue;
            const i = (py * 32 + px) * 4;
            if (!image.data[i + 3]) continue;
            const joint = (px & 7) === 7;
            if (py === 27 || py === 31) setRGB(i, edge[0], edge[1], edge[2]);
            else if (py === 28) setRGB(i, joint ? capJoint[0] : capHi[0], joint ? capJoint[1] : capHi[1], joint ? capJoint[2] : capHi[2]);
            else if (py === 29) setRGB(i, joint ? capJoint[0] : capMid[0], joint ? capJoint[1] : capMid[1], joint ? capJoint[2] : capMid[2]);
            else setRGB(i, joint ? edge[0] + 10 : capLo[0], joint ? edge[1] + 10 : capLo[1], joint ? edge[2] + 10 : capLo[2]);
          }
        }
      }
    }
  }

  // 2) Seamless 6.3 horizontal front face (y=10..31, exact 22px matching wall22.png)
  const fp = stageGetForgePixels(forgeMap[`${facePrefix}_${tx}`]);
  if (!fp) return false;
  for (let py = 10; py < 32; py++) {
    const fy = Math.min(fp.h - 1, py - 10);
    for (let px = 0; px < 32; px++) {
      if (front[py * 32 + px] !== '1') continue;
      const i = (py * 32 + px) * 4;
      const leftEdge = (px === 0 && openW) || (px > 0 && front[py * 32 + px - 1] !== '1');
      const rightEdge = (px === 31 && openE) || (px < 31 && front[py * 32 + px + 1] !== '1');
      const leftBevel = (px === 1 && openW) || (px > 1 && front[py * 32 + px - 1] === '1' && front[py * 32 + px - 2] !== '1');
      const rightBevel = (px === 30 && openE) || (px < 30 && front[py * 32 + px + 1] === '1' && front[py * 32 + px + 2] !== '1');
      if (py === 31 || leftEdge || rightEdge) {
        setRGB(i, edge[0], edge[1], edge[2]);
      } else if (leftBevel && py > 10 && py < 30) {
        setRGB(i, lBevel[0], lBevel[1], lBevel[2]);
      } else if (rightBevel && py > 10 && py < 30) {
        setRGB(i, rBevel[0], rBevel[1], rBevel[2]);
      } else {
        const fi = (fy * fp.w + Math.min(fp.w - 1, px)) * 4;
        setRGB(i, fp.data[fi], fp.data[fi + 1], fp.data[fi + 2]);
      }
    }
  }
  return true;
}

function stageGetDoorSilhouette(img) {
  let res = _stageDoorSilCache.get(img);
  if (res) return res;
  const w = img.naturalWidth, h = img.naturalHeight;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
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
  res = { w, h, topY };
  _stageDoorSilCache.set(img, res);
  return res;
}

function stageDrawFittedForgeDoor(ctx, baseCanvas, door, doorImg, forgeMap, vertPrefix) {
  if (!doorImg || !doorImg.naturalWidth) return false;
  const size = 32;
  const x = door.x * size;
  const y = door.y * size;
  const sil = stageGetDoorSilhouette(doorImg);
  const dx = Math.floor((size - sil.w) / 2);
  const dy = size - sil.h;
  const rightStart = dx + sil.w;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (door.horizontal) {
    const srcLeftX = Math.max(0, x - 4);
    const srcRightX = Math.min(baseCanvas.width - 1, x + size + 3);
    for (let cx = 0; cx < dx; cx++) ctx.drawImage(baseCanvas, srcLeftX, y, 1, size, x + cx, y, 1, size);
    for (let cx = rightStart; cx < size; cx++) ctx.drawImage(baseCanvas, srcRightX, y, 1, size, x + cx, y, 1, size);
    const mid = sil.w >> 1;
    for (let col = 0; col < sil.w; col++) {
      const sh = Math.min(size, dy + sil.topY[col] + 1);
      if (sh > 0) ctx.drawImage(baseCanvas, col < mid ? srcLeftX : srcRightX, y, 1, sh, x + dx + col, y, 1, sh);
    }
    if (dx >= 1) {
      ctx.fillStyle = 'rgba(13, 18, 24, 0.36)';
      ctx.fillRect(x + dx - 1, y + 10, 1, 22);
    }
    if (rightStart < size) {
      ctx.fillStyle = 'rgba(13, 18, 24, 0.36)';
      ctx.fillRect(x + rightStart, y + 10, 1, 22);
    }
  } else {
    ctx.fillStyle = 'rgba(13, 18, 24, 0.28)';
    ctx.fillRect(x - 2, y, 2, size);
    ctx.fillStyle = 'rgba(13, 18, 24, 0.38)';
    ctx.fillRect(x + size, y, 3, size);
    const ty = ((door.y % 3) + 3) % 3;
    const vimg = forgeMap && forgeMap[`${vertPrefix}_${ty}`];
    if (vimg) {
      if (dx > 0) ctx.drawImage(vimg, 0, 0, dx + 1, size, x, y, dx + 1, size);
      if (rightStart < size) ctx.drawImage(vimg, rightStart - 1, 0, size - rightStart + 1, size, x + rightStart - 1, y, size - rightStart + 1, size);
      for (let col = 0; col < sil.w; col++) {
        const sh = Math.min(size, dy + sil.topY[col] + 1);
        if (sh > 0) ctx.drawImage(vimg, dx + col, 0, 1, sh, x + dx + col, y, 1, sh);
      }
    }
  }
  ctx.drawImage(doorImg, x + dx, y + dy);
  ctx.restore();
  return true;
}

function drawStageForgeCentered(ctx, img, x, y, w, h, offsetY = 0) {
  if (!img) return false;
  ctx.imageSmoothingEnabled = false;
  const dx = Math.round(x + (w - img.naturalWidth) / 2);
  const dy = Math.round(y + (h - img.naturalHeight) / 2 + offsetY);
  ctx.drawImage(img, dx, dy);
  return true;
}

function drawStageForgeGrounded(ctx, img, cx, bottomY) {
  if (!img) return false;
  ctx.imageSmoothingEnabled = false;
  const dx = Math.round(cx - img.naturalWidth / 2);
  const dy = Math.round(bottomY - img.naturalHeight);
  ctx.drawImage(img, dx, dy);
  return true;
}

function paintStageRadialGlow(ctx, cx, cy, radius, innerRgba, midRgba) {
  if (typeof HoloPixelLight !== 'undefined') {
    HoloPixelLight.drawGlow(ctx, cx, cy, radius, radius, midRgba ? [innerRgba, midRgba] : [innerRgba]);
    return;
  }
  ctx.save();
  const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, radius);
  g.addColorStop(0, innerRgba);
  if (midRgba) g.addColorStop(0.5, midRgba);
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(Math.floor(cx - radius), Math.floor(cy - radius), Math.ceil(radius * 2), Math.ceil(radius * 2));
  ctx.restore();
}

function stageCoordHash(seedStr, salt, x, y) {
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
