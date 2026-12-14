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
  let view = query.get('view') || 'dev';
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
    const { dev } = lastBuilt;
    const overview = view === 'overview';
    // Exact integer pixel-art zoom: 2x full 21x15 livehouse street block (1344x960 inside 1408x992), 3x closeups!
    const scale = overview ? 0.375 : (view === 'livehouse' || view === 'west' || view === 'east' || view === 'gate') ? 3 : 2;
    const wPx = rendered.width * scale;
    const hPx = rendered.height * scale;

    const focus =
      view === 'livehouse'
        ? { x: dev.x + 10.2, y: dev.y + 5.2 }
        : view === 'west'
          ? { x: dev.x + 4.8, y: dev.y + 6.4 }
          : view === 'east'
            ? { x: dev.x + 15.2, y: dev.y + 7.4 }
            : view === 'gate'
              ? { x: dev.x + 10.0, y: dev.y + 11.4 }
              : { x: dev.x + (dev.w - 1) / 2, y: dev.y + (dev.h - 1) / 2 };

    const offset = (coord, screen, extent) =>
      overview
        ? Math.floor((screen - extent) / 2)
        : -Math.max(0, Math.min(extent - screen, Math.floor((coord + 0.5) * 32 * scale - screen / 2)));

    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#0c1016';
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
    const { map, dev, street } = lastBuilt;
    const img = document.createElement('canvas');
    img.width = map.w * 32;
    img.height = map.h * 32;
    const ictx = img.getContext('2d');
    ictx.imageSmoothingEnabled = false;

    drawCityStreet(ictx, map, street.zones, lastDecos, street, stairsUp, stairsDown, { doorsOpen });
    drawDevChoberibaFacility(ictx, dev, doorsOpen);

    rendered = img;
    drawView();
  }

  function generate() {
    const seed = seedInput.value.trim() || 'dev-01';
    try {
      const built = buildCityWithDevChoberiba(seed, 2);
      const { map, dev, street, check } = built;
      const avoid = [{ x: dev.x - 1, y: dev.y - 1, width: dev.w + 2, height: dev.h + 2 }];
      const wallPlan = createWallDecorationPlan(map, wallArt, avoid);
      wallPlan.fill(street.doors);
      lastBuilt = built;
      lastDecos = wallPlan.decorations;
      currentSeed = seedInput.value = seed;
      renderFullMap();
      const dbg = window._DV_DEBUG;
      const artTag = dbg && dbg.useForge ? `gpt-6.3-astra 순정 1× ${dbg.loaded}/${dbg.total}` : '코드 폴백';
      statusEl.textContent =
        `DEV_IS 쵸베리바 (超VeryBad) · 홀로도리 원작 고증 비정형 대형 라이브하우스 블록 (${dev.w}×${dev.h}칸, 위치 ${dev.x},${dev.y}) · 실내 통행 ${check.interiorWalkable}칸 100% 연결 · 닫힘 차단 검증 완료 · ${artTag}`;
    } catch (err) {
      statusEl.textContent = '이 시드에서 DEV_IS 쵸베리바를 배치하지 못했습니다.';
      console.error(err);
    }
  }

  window._DV_PREVIEW = {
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
    seedInput.value = 'dev-' + Math.floor(10 + Math.random() * 90);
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
  let devReady = false;
  let streetReady = typeof whenCityStreetAssetsReady !== 'function';
  let started = false;
  const maybeStart = () => {
    if (started || !stairsReady || !devReady || !streetReady) return;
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

  if (typeof whenDevAssetsReady === 'function') {
    whenDevAssetsReady(() => {
      devReady = true;
      maybeStart();
    });
  } else {
    devReady = true;
  }

  if (typeof whenCityStreetAssetsReady === 'function') {
    whenCityStreetAssetsReady(() => {
      streetReady = true;
      maybeStart();
    });
  }

  maybeStart();
})();
