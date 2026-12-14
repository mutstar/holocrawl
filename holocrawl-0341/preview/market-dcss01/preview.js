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
  let view = query.get('view') || 'market';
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
    const { market } = lastBuilt;
    const overview = view === 'overview';
    // Exact integer pixel-art zoom: 2x full 20x15 bazaar (1280x960 inside 1344x992), 3x closeups!
    const scale = overview ? 0.375 : (view === 'dome' || view === 'arcade' || view === 'gate') ? 3 : 2;
    const wPx = rendered.width * scale;
    const hPx = rendered.height * scale;

    const focus =
      view === 'dome'
        ? { x: market.x + 7.2, y: market.y + 5.2 }
        : view === 'arcade'
          ? { x: market.x + 14.5, y: market.y + 6.0 }
          : view === 'gate'
            ? { x: market.x + 7.5, y: market.y + 11.4 }
            : { x: market.x + (market.w - 1) / 2, y: market.y + (market.h - 1) / 2 };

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
    const nextParams = { seed: currentSeed, view, open: doorsOpen ? '1' : '0' };
    if (artMode) nextParams.art = artMode;
    if (lightMode) nextParams.light = lightMode;
    history.replaceState(null, '', '?' + new URLSearchParams(nextParams));
  }

  function renderFullMap() {
    if (!lastBuilt) return;
    const { map, market, street } = lastBuilt;
    const img = document.createElement('canvas');
    img.width = map.w * 32;
    img.height = map.h * 32;
    const ictx = img.getContext('2d');
    ictx.imageSmoothingEnabled = false;

    drawCityStreet(ictx, map, street.zones, lastDecos, street, stairsUp, stairsDown, { doorsOpen });
    drawNepolaboMartFacility(ictx, market, doorsOpen);

    rendered = img;
    drawView();
  }

  function generate() {
    const seed = seedInput.value.trim() || 'market-01';
    try {
      const built = buildCityWithNepolaboMart(seed, 2);
      const { map, market, street, check } = built;
      const avoid = [{ x: market.x - 1, y: market.y - 1, width: market.w + 2, height: market.h + 2 }];
      const wallPlan = createWallDecorationPlan(map, wallArt, avoid);
      wallPlan.fill(street.doors);
      lastBuilt = built;
      lastDecos = wallPlan.decorations;
      currentSeed = seedInput.value = seed;
      renderFullMap();
      const dbg = window._MK_DEBUG;
      const artTag = dbg && dbg.useForge ? `gpt-6.3-astra 순정 1× ${dbg.loaded}/${dbg.total}` : '코드 폴백';
      statusEl.textContent =
        `5기생 네포라보 마트 (NePoLaBo Mart) · 홀로도리 원작 고증 비정형 대형 바자르 (${market.w}×${market.h}칸, 위치 ${market.x},${market.y}) · 실내 통행 ${check.interiorWalkable}칸 100% 연결 · 닫힘 차단 검증 완료 · ${artTag}`;
    } catch (err) {
      statusEl.textContent = '이 시드에서 네포라보 마트를 배치하지 못했습니다.';
      console.error(err);
    }
  }

  window._MK_PREVIEW = {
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
    seedInput.value = 'market-' + Math.floor(10 + Math.random() * 90);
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
  let marketReady = false;
  let streetReady = typeof whenCityStreetAssetsReady !== 'function';
  let started = false;
  const maybeStart = () => {
    if (started || !stairsReady || !marketReady || !streetReady) return;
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

  if (typeof whenMarketAssetsReady === 'function') {
    whenMarketAssetsReady(() => {
      marketReady = true;
      maybeStart();
    });
  } else {
    marketReady = true;
  }

  if (typeof whenCityStreetAssetsReady === 'function') {
    whenCityStreetAssetsReady(() => {
      streetReady = true;
      maybeStart();
    });
  }

  maybeStart();
})();
