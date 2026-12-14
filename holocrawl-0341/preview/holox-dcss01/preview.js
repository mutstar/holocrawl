(() => {
  const canvas = document.getElementById('map');
  const ctx = canvas.getContext('2d');
  const seedInput = document.getElementById('seed');
  const statusEl = document.getElementById('status');
  const viewBtns = [...document.querySelectorAll('[data-view]')];
  const toggleDoorBtn = document.getElementById('toggleDoors');
  const wallArt = createCityStreetWallArt();

  const query = new URLSearchParams(location.search);
  const artMode = query.get('art') || '';
  const lightMode = query.get('light') || '';
  seedInput.value = (query.get('seed') || seedInput.value).slice(0, seedInput.maxLength);
  let view = query.get('view') || 'holox';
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
    const { holox } = lastBuilt;
    const overview = view === 'overview';
    // Exact integer pixel-art zoom: 2x full 25x19 fortress HQ (1600x1216 inside 1664x1280), 3x closeups!
    const scale = overview ? 0.5 : (view === 'dome' || view === 'west' || view === 'east' || view === 'gate') ? 3 : 2;
    const wPx = rendered.width * scale;
    const hPx = rendered.height * scale;

    const focus =
      view === 'dome'
        ? { x: holox.x + 12.0, y: holox.y + 6.0 }
        : view === 'west'
          ? { x: holox.x + 5.2, y: holox.y + 9.2 }
          : view === 'east'
            ? { x: holox.x + 18.8, y: holox.y + 8.0 }
            : view === 'gate'
              ? { x: holox.x + 12.0, y: holox.y + 14.5 }
              : { x: holox.x + (holox.w - 1) / 2, y: holox.y + (holox.h - 1) / 2 };

    const offset = (coord, screen, extent) =>
      overview
        ? Math.floor((screen - extent) / 2)
        : -Math.max(0, Math.min(extent - screen, Math.floor((coord + 0.5) * 32 * scale - screen / 2)));

    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#0d0c16';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(rendered, offset(focus.x, canvas.width, wPx), offset(focus.y, canvas.height, hPx), wPx, hPx);

    for (const b of viewBtns) b.setAttribute('aria-pressed', String(b.dataset.view === view));
    if (toggleDoorBtn) {
      toggleDoorBtn.setAttribute('aria-pressed', String(doorsOpen));
      toggleDoorBtn.textContent = doorsOpen ? '입구 닫기' : '입구 열기';
    }
    const nextParams = { seed: currentSeed, view, open: doorsOpen ? '1' : '0' };
    if (artMode) nextParams.art = artMode;
    if (lightMode) nextParams.light = lightMode;
    history.replaceState(null, '', '?' + new URLSearchParams(nextParams));
  }

  function renderFullMap() {
    if (!lastBuilt) return;
    const { map, holox, street } = lastBuilt;
    const img = document.createElement('canvas');
    img.width = map.w * 32;
    img.height = map.h * 32;
    const ictx = img.getContext('2d');
    ictx.imageSmoothingEnabled = false;

    drawCityStreet(ictx, map, street.zones, lastDecos, street, stairsUp, stairsDown, { doorsOpen });
    drawHoloxHideoutFacility(ictx, holox, doorsOpen);

    rendered = img;
    drawView();
  }

  function generate() {
    const seed = seedInput.value.trim() || 'holox-01';
    try {
      const built = buildCityWithHoloxHideout(seed, 2);
      const { map, holox, street, check } = built;
      const avoid = [{ x: holox.x - 1, y: holox.y - 1, width: holox.w + 2, height: holox.h + 2 }];
      const wallPlan = createWallDecorationPlan(map, wallArt, avoid);
      wallPlan.fill(street.doors);
      lastBuilt = built;
      lastDecos = wallPlan.decorations;
      currentSeed = seedInput.value = seed;
      renderFullMap();
      const dbg = window._HX_DEBUG;
      const artTag = dbg && dbg.useForge ? `gpt-6.3-astra 순정 1× ${dbg.loaded}/${dbg.total}` : '코드 폴백';
      statusEl.textContent =
        `6기생 비밀결사 holoX 아지트 (holoX Hideout) · 홀로도리 원작 고증 비정형 대형 비밀기지 (${holox.w}×${holox.h}칸, 위치 ${holox.x},${holox.y}) · 실내 통행 ${check.interiorWalkable}칸 100% 연결 · 닫힘 차단 검증 완료 · ${artTag}`;
    } catch (err) {
      statusEl.textContent = '이 시드에서 holoX 아지트를 배치하지 못했습니다.';
      console.error(err);
    }
  }

  window._HX_PREVIEW = {
    generate,
    renderFullMap,
    drawView,
    setView(v) { view = v; drawView(); },
    setDoors(open) { doorsOpen = Boolean(open); renderFullMap(); },
    getState: () => ({ seed: currentSeed, view, doorsOpen, ready: Boolean(rendered), built: lastBuilt }),
  };

  document.querySelector('form').onsubmit = e => {
    e.preventDefault();
    generate();
  };
  document.getElementById('randomSeed').onclick = () => {
    seedInput.value = 'holox-' + Math.floor(10 + Math.random() * 90);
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

  let stairsReady = stairsUp.complete && stairsDown.complete;
  let holoxReady = false;
  let streetReady = typeof whenCityStreetAssetsReady !== 'function';
  let started = false;
  const maybeStart = () => {
    if (started || !stairsReady || !holoxReady || !streetReady) return;
    started = true;
    generate();
  };

  if (!stairsReady) {
    let loaded = (stairsUp.complete ? 1 : 0) + (stairsDown.complete ? 1 : 0);
    const onStair = () => {
      if (++loaded >= 2) {
        stairsReady = true;
        maybeStart();
      }
    };
    if (!stairsUp.complete) stairsUp.onload = stairsUp.onerror = onStair;
    if (!stairsDown.complete) stairsDown.onload = stairsDown.onerror = onStair;
  }

  if (typeof whenHoloxAssetsReady === 'function') {
    whenHoloxAssetsReady(() => {
      holoxReady = true;
      maybeStart();
    });
  } else {
    holoxReady = true;
  }

  if (typeof whenCityStreetAssetsReady === 'function') {
    whenCityStreetAssetsReady(() => {
      streetReady = true;
      maybeStart();
    });
  }

  maybeStart();
})();
