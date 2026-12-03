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
  let view = query.get('view') || 'dining';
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
    const { dining } = lastBuilt;
    const overview = view === 'overview';
    const scale = overview ? 0.28125 : view === 'counter' || view === 'terrace' ? 2.25 : 1.5;
    const wPx = rendered.width * scale;
    const hPx = rendered.height * scale;

    const focus =
      view === 'counter'
        ? { x: dining.x + 7.2, y: dining.y + 3.6 }
        : view === 'terrace'
          ? { x: dining.x + 6.8, y: dining.y + 9.6 }
          : { x: dining.x + (dining.w - 1) / 2, y: dining.y + (dining.h - 1) / 2 };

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
    const { map, dining, street } = lastBuilt;
    const img = document.createElement('canvas');
    img.width = map.w * 32;
    img.height = map.h * 32;
    const ictx = img.getContext('2d');
    ictx.imageSmoothingEnabled = false;

    drawCityStreet(ictx, map, street.zones, lastDecos, street, stairsUp, stairsDown, { doorsOpen });
    drawTarafukuDiningFacility(ictx, dining, doorsOpen);

    rendered = img;
    drawView();
  }

  function generate() {
    const seed = seedInput.value.trim() || 'dining-01';
    try {
      const built = buildCityWithTarafukuDining(seed, 2);
      const { map, dining, street, check } = built;
      const avoid = [{ x: dining.x - 1, y: dining.y - 1, width: dining.w + 2, height: dining.h + 2 }];
      const wallPlan = createWallDecorationPlan(map, wallArt, avoid);
      wallPlan.fill(street.doors);
      lastBuilt = built;
      lastDecos = wallPlan.decorations;
      currentSeed = seedInput.value = seed;
      renderFullMap();
      statusEl.textContent =
        `1기생 타라후쿠 저니 · 비정형 비스트로 & 야외 테라스 (${dining.w}×${dining.h}칸, 위치 ${dining.x},${dining.y}) · 실내 통행 ${check.interiorWalkable}칸 + 테라스 ${check.terraceWalkable}칸 연결 · 닫힘 차단 검증 완료`;
    } catch (err) {
      statusEl.textContent = '이 시드에서 타라후쿠 저니를 배치하지 못했습니다.';
      console.error(err);
    }
  }

  document.querySelector('form').onsubmit = e => {
    e.preventDefault();
    generate();
  };
  document.getElementById('randomSeed').onclick = () => {
    seedInput.value = 'dining-' + Math.floor(10 + Math.random() * 90);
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

  let loaded = 0;
  const ready = () => { if (++loaded >= 2) generate(); };
  stairsUp.onload = stairsUp.onerror = ready;
  stairsDown.onload = stairsDown.onerror = ready;
  if (stairsUp.complete && stairsDown.complete) generate();
})();
