(() => {
  const canvas = document.getElementById('map');
  const context = canvas.getContext('2d');
  const seedInput = document.getElementById('seed');
  const back = document.getElementById('return');
  const status = document.getElementById('status');
  const floorBtns = [...document.querySelectorAll('[data-floor]')];
  const viewBtns = [...document.querySelectorAll('[data-view]')];
  const wallArt = createWarehouseWallArt();
  const query = new URLSearchParams(location.search);
  seedInput.value = (query.get('seed') || seedInput.value).slice(0, seedInput.maxLength);
  let floor = Math.max(1, Math.min(3, Number(query.get('floor')) || 1));
  let view = query.get('view') || 'overview';
  let rendered, points, currentSeed;

  const stairsUp = new Image();
  const stairsReady = new Promise(resolve => {
    stairsUp.onload = resolve;
    stairsUp.onerror = resolve;
    stairsUp.src = '../shared-gateways/stair_up.png';
    if (stairsUp.complete) resolve();
  });

  function renderFloorOffscreen(seed, targetFloor) {
    const built = buildForbiddenWarehouse(seed, targetFloor);
    const { map, zones } = built;
    const image = document.createElement('canvas');
    image.width = map.w * 32;
    image.height = map.h * 32;
    const avoid = [];
    for (const z of zones) {
      if (z.walled) {
        for (const pt of z.openPortals || []) {
          avoid.push({ x: pt.x - 1, y: pt.y - 1, width: pt.w + 2, height: pt.h + 2 });
        }
      } else {
        avoid.push(z);
      }
    }
    if (map.exitDoor) avoid.push({ ...map.exitDoor, width: map.exitDoor.w, height: map.exitDoor.h });
    if (map.runeVault && map.runeVault.vault) avoid.push(map.runeVault.vault);
    const wallPlan = createWallDecorationPlan(map, wallArt, avoid);
    wallPlan.fill([]);
    drawWarehouse(image.getContext('2d'), map, zones, wallPlan.decorations, built, stairsUp);
    return { source: image, built, wallPlan };
  }

  window.LAB_PREVIEW_API = {
    renderFloor: renderFloorOffscreen,
  };

  function draw() {
    if (!rendered) return;
    const overview = view === 'overview';
    // Crisp integer 2x pixel magnification for all close-up views (zero fractional pixel distortion!)
    const scale = overview ? Math.min(canvas.width / rendered.width, canvas.height / rendered.height) : 2;
    const width = Math.round(rendered.width * scale);
    const height = Math.round(rendered.height * scale);
    const { x, y } = points[view] || points.arrival;
    const offset = (coordinate, screen, extent) =>
      overview
        ? Math.floor((screen - extent) / 2)
        : -Math.max(0, Math.min(extent - screen, Math.floor((coordinate + 0.5) * 32 * scale - screen / 2)));
    context.imageSmoothingEnabled = false;
    context.fillStyle = '#0f1418';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(rendered, offset(x, canvas.width, width), offset(y, canvas.height, height), width, height);
    for (const b of floorBtns) b.setAttribute('aria-pressed', String(Number(b.dataset.floor) === floor));
    for (const b of viewBtns) b.setAttribute('aria-pressed', String(b.dataset.view === view));
    const params = new URLSearchParams({ seed: currentSeed, floor, view });
    if (query.get('art')) params.set('art', query.get('art'));
    history.replaceState(null, '', '?' + params);
  }

  function generate() {
    const seed = seedInput.value.trim() || 'rehearsal-01';
    try {
      const { source, built, wallPlan } = renderFloorOffscreen(seed, floor);
      const { map, zones } = built;
      rendered = source;
      window.LAB_FULL_CANVAS = source;
      window.LAB_CURRENT_BUILT = built;
      points = {
        arrival: map.upstairs,
        shutter: map.exit,
        vault: map.runeVault ? map.runeVault.rune : map.exit,
        ring: { x: 20, y: 18 },
      };
      for (const { id, x, y, width, height } of zones) {
        points[id] = { x: x + (width - 1) / 2, y: y + (height - 1) / 2 };
      }
      currentSeed = seedInput.value = seed;
      back.href = '../broadcast-stage01/?' + new URLSearchParams({ floor: 5, view: 'goods-gate', seed });
      draw();
      const label =
        floor === 1
          ? '1층 시약 조제층 (절차적)'
          : floor === 2
            ? '2층 배양조 폭주층 (절차적)'
            : '3층 극비 핵심 실험실 (고정 팔각 사일로 · 룬)';
      const forgeCnt = Object.keys(window.LAB_FORGE_LOADED_MAP || {}).length;
      const modeTag = window.LAB_FORGE_ENABLED === false ? '코드 폴백' : `gpt-6.3-astra 순정 1× ${forgeCnt}/${(window.LAB_FORGE_NAMES || []).length}종`;
      status.textContent =
        `${label} · 80×70칸 · ${modeTag} · 벽 장식 ${wallPlan.decorations.length}개 · 바닥 점액 ${built.slimeTiles.size}칸(무피해 우회 확보) · 연구 설비 ${built.looseProps.length}개`;
    } catch (error) {
      status.textContent = '이 시드에서 연구소 지도를 만들지 못했어. 다른 시드를 입력해 줘.';
      console.error(error);
    }
  }

  document.querySelector('form').onsubmit = event => {
    event.preventDefault();
    generate();
  };
  for (const b of floorBtns) {
    b.onclick = () => {
      floor = Number(b.dataset.floor);
      view = 'overview';
      generate();
    };
  }
  for (const b of viewBtns) {
    b.onclick = () => {
      if (!rendered) return;
      view = b.dataset.view;
      draw();
    };
  }

  Promise.all([
    stairsReady,
    typeof loadLabForgeSprites === 'function' ? loadLabForgeSprites() : Promise.resolve({}),
  ]).then(() => {
    generate();
    window.LAB_PREVIEW_READY = true;
  });
})();
