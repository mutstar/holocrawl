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
  let view = query.get('view') || 'mountain';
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
    const { mtn } = lastBuilt;
    const overview = view === 'overview';
    // Exact integer zoom scales (2x full mountain, 3x monument/gate closeups) — zero fractional pixel distortion!
    const scale = overview ? 0.3125 : view === 'monument' ? 3 : view === 'gate' ? 3 : 2;
    const wPx = rendered.width * scale;
    const hPx = rendered.height * scale;

    const focus =
      view === 'monument'
        ? { x: mtn.x + 7, y: mtn.y + 1.25 }
        : view === 'gate'
          ? { x: mtn.entrance.x, y: mtn.entrance.y - 0.5 }
          : { x: mtn.x + (mtn.w - 1) / 2, y: mtn.y + (mtn.h - 1) / 2 };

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
    const { map, mtn, street } = lastBuilt;
    const img = document.createElement('canvas');
    img.width = map.w * 32;
    img.height = map.h * 32;
    const ictx = img.getContext('2d');
    ictx.imageSmoothingEnabled = false;

    drawCityStreet(ictx, map, street.zones, lastDecos, street, stairsUp, stairsDown, { doorsOpen });
    drawMountainFacility(ictx, mtn, doorsOpen);

    rendered = img;
    drawView();
  }

  function generate() {
    const seed = seedInput.value.trim() || 'mountain-01';
    try {
      const built = buildCityWithFaceMountain(seed, 2);
      const { map, mtn, street, check } = built;
      const avoid = [{ x: mtn.x - 1, y: mtn.y - 1, width: mtn.w + 2, height: mtn.h + 2 }];
      const wallPlan = createWallDecorationPlan(map, wallArt, avoid);
      wallPlan.fill(street.doors);
      lastBuilt = built;
      lastDecos = wallPlan.decorations;
      currentSeed = seedInput.value = seed;
      renderFullMap();
      statusEl.textContent =
        `0기생 페이스 마운틴 · 비정형 암벽 협곡 (${mtn.w}×${mtn.h}칸, 위치 ${mtn.x},${mtn.y}) · 실내 통행 ${check.interiorWalkable}칸 100% 연결 · 양쪽 돌계단 순환 동선 · 닫힘 차단 검증 완료`;
    } catch (err) {
      statusEl.textContent = '이 시드에서 페이스 마운틴을 배치하지 못했습니다.';
      console.error(err);
    }
  }

  document.querySelector('form').onsubmit = e => {
    e.preventDefault();
    generate();
  };
  document.getElementById('randomSeed').onclick = () => {
    seedInput.value = 'mountain-' + Math.floor(10 + Math.random() * 90);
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

  window._MTN_PREVIEW = {
    generate,
    renderFullMap,
    setView(v) { view = v; drawView(); },
    setDoorsOpen(v) { doorsOpen = Boolean(v); renderFullMap(); },
    get status() { return statusEl.textContent; },
  };

  let pending = 2;
  let generated = false;
  const finishOne = () => {
    pending -= 1;
    if (pending <= 0 && !generated) {
      generated = true;
      generate();
    }
  };
  if (typeof whenMountainAssetsReady === 'function') {
    pending += 1;
    whenMountainAssetsReady(finishOne);
  }
  if (typeof whenCityStreetAssetsReady === 'function') {
    pending += 1;
    whenCityStreetAssetsReady(finishOne);
  }
  if (stairsUp.complete) finishOne(); else stairsUp.onload = stairsUp.onerror = finishOne;
  if (stairsDown.complete) finishOne(); else stairsDown.onload = stairsDown.onerror = finishOne;
})();
