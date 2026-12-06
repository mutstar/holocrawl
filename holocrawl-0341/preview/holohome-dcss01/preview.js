(() => {
  const canvas = document.getElementById('map');
  const ctx = canvas.getContext('2d');
  const seedInput = document.getElementById('seed');
  const statusEl = document.getElementById('status');
  const viewBtns = [...document.querySelectorAll('[data-view]')];
  const toggleDoorBtn = document.getElementById('toggleDoors');
  const wallArt = createCityStreetWallArt();

  const query = new URLSearchParams(location.search);
  seedInput.value = (query.get('seed') || seedInput.value).slice(0, seedInput.maxLength);
  let view = query.get('view') || 'home';
  let doorsOpen = query.get('open') === '1';
  let currentSeed = seedInput.value;
  let lastBuilt = null;
  let lastDecos = [];
  let rendered = null;

  const stairsUp = new Image();
  const stairsDown = new Image();
  stairsUp.src = '../city-random15/assets/crawl-stairs-up-mirrored32.png';
  stairsDown.src = '../city-random15/assets/crawl-stairs-down-mirrored32.png';

  function drawView() {
    if (!rendered || !lastBuilt) return;
    const { home } = lastBuilt;
    const overview = view === 'overview';
    const scale = overview ? 0.3125 : view === 'portico' ? 3 : 2;
    const wPx = rendered.width * scale;
    const hPx = rendered.height * scale;

    const focus =
      view === 'portico'
        ? { x: home.entrance.x, y: home.entrance.y - 0.3 }
        : { x: home.x + (home.w - 1) / 2, y: home.y + (home.h - 1) / 2 };

    const offset = (coord, screen, extent) =>
      overview
        ? Math.floor((screen - extent) / 2)
        : -Math.max(0, Math.min(extent - screen, Math.floor((coord + 0.5) * 32 * scale - screen / 2)));

    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#0e1318';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(rendered, offset(focus.x, canvas.width, wPx), offset(focus.y, canvas.height, hPx), wPx, hPx);

    for (const b of viewBtns) b.setAttribute('aria-pressed', String(b.dataset.view === view));
    if (toggleDoorBtn) {
      toggleDoorBtn.setAttribute('aria-pressed', String(doorsOpen));
      toggleDoorBtn.textContent = doorsOpen ? '입구 닫기' : '입구 열기';
    }
    history.replaceState(null, '', '?' + new URLSearchParams({ seed: currentSeed, view, open: doorsOpen ? '1' : '0' }));
  }

  function renderFullMap() {
    if (!lastBuilt) return;
    const { map, home, street } = lastBuilt;
    const img = document.createElement('canvas');
    img.width = map.w * 32;
    img.height = map.h * 32;
    const ictx = img.getContext('2d');
    ictx.imageSmoothingEnabled = false;

    // 1. Render surrounding Floor 1 Concert Venue Street (city-street-dcss01)
    drawCityStreet(ictx, map, street.zones, lastDecos, street, stairsUp, stairsDown, { doorsOpen });

    // 2. Render DCSS 32x32 HoloHome landmark seamlessly inside the street
    drawHoloHomeBuilding(ictx, home, doorsOpen);

    rendered = img;
    drawView();
  }

  function generate() {
    const seed = seedInput.value.trim() || 'holohome-01';
    try {
      const built = buildFloor1WithHoloHome(seed);
      const { map, home, street, check } = built;
      const avoid = [{ x: home.x - 1, y: home.y - 1, width: home.w + 2, height: home.h + 2 }];
      const wallPlan = createWallDecorationPlan(map, wallArt, avoid);
      wallPlan.fill(street.doors);
      lastBuilt = built;
      lastDecos = wallPlan.decorations;
      currentSeed = seedInput.value = seed;
      renderFullMap();
      statusEl.textContent =
        `1층 확정 고정지형 홀로홈 (${home.w}×${home.h}칸, 위치 ${home.x},${home.y}) · 실내 통행 ${check.interiorWalkable}칸 연결 · 전용 2층 계단 (${home.stair.x},${home.stair.y}) · 입구에서 ${check.stairStepsFromUpstairs}보 · 닫힘 차단 검증 완료`;
    } catch (err) {
      statusEl.textContent = '이 시드에서 홀로홈을 배치하지 못했습니다. 다른 시드를 입력해 주세요.';
      console.error(err);
    }
  }

  document.querySelector('form').onsubmit = e => {
    e.preventDefault();
    generate();
  };
  document.getElementById('randomSeed').onclick = () => {
    seedInput.value = 'holohome-' + Math.floor(10 + Math.random() * 90);
    generate();
  };
  if (toggleDoorBtn) {
    toggleDoorBtn.onclick = () => {
      doorsOpen = !doorsOpen;
      renderFullMap();
    };
  }
  for (const b of viewBtns) {
    b.onclick = () => {
      view = b.dataset.view;
      drawView();
    };
  }

  window._HH_PREVIEW = {
    generate,
    renderFullMap,
    getLastBuilt: () => lastBuilt,
    setDoorsOpen: open => { doorsOpen = Boolean(open); renderFullMap(); },
    setView: v => { view = v; drawView(); },
  };

  let started = false;
  let loaded = 0;
  const checkReady = () => {
    if (!started && loaded >= 4) {
      started = true;
      generate();
    }
  };
  const onAsset = () => { loaded++; checkReady(); };
  if (stairsUp.complete) loaded++; else stairsUp.onload = stairsUp.onerror = onAsset;
  if (stairsDown.complete) loaded++; else stairsDown.onload = stairsDown.onerror = onAsset;
  if (typeof whenHoloHomeAssetsReady === 'function') whenHoloHomeAssetsReady(onAsset); else loaded++;
  if (typeof whenCityStreetAssetsReady === 'function') whenCityStreetAssetsReady(onAsset); else loaded++;
  checkReady();
})();
