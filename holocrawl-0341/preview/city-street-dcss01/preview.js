(() => {
  const canvas = document.getElementById('map');
  const context = canvas.getContext('2d');
  const seedInput = document.getElementById('seed');
  const status = document.getElementById('status');
  const floorBtns = [...document.querySelectorAll('[data-floor]')];
  const viewBtns = [...document.querySelectorAll('[data-view]')];
  const toggleDoorsBtn = document.getElementById('toggleDoors');
  const wallArt = createCityStreetWallArt();
  const query = new URLSearchParams(location.search);
  seedInput.value = (query.get('seed') || seedInput.value).slice(0, seedInput.maxLength);
  let floor = Math.max(1, Math.min(3, Number(query.get('floor')) || 1));
  let view = query.get('view') || 'overview';
  let doorsOpen = query.get('open') === '1';
  let rendered, points, currentSeed, lastBuilt, lastDecos;

  const stairsUp = new Image();
  const stairsDown = new Image();
  stairsUp.src = '../city-random15/assets/crawl-stairs-up-mirrored32.png';
  stairsDown.src = '../city-random15/assets/crawl-stairs-down-mirrored32.png';

  function draw() {
    if (!rendered) return;
    const overview = view === 'overview';
    const scale = overview ? 0.28125 : 1.5;
    const width = rendered.width * scale;
    const height = rendered.height * scale;
    const { x, y } = points[view] || points.arrival;
    const offset = (coordinate, screen, extent) =>
      overview
        ? Math.floor((screen - extent) / 2)
        : -Math.max(0, Math.min(extent - screen, Math.floor((coordinate + 0.5) * 32 * scale - screen / 2)));
    context.imageSmoothingEnabled = false;
    context.fillStyle = '#0e1318';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(rendered, offset(x, canvas.width, width), offset(y, canvas.height, height), width, height);
    for (const b of floorBtns) b.setAttribute('aria-pressed', String(Number(b.dataset.floor) === floor));
    for (const b of viewBtns) b.setAttribute('aria-pressed', String(b.dataset.view === view));
    if (toggleDoorsBtn) {
      toggleDoorsBtn.setAttribute('aria-pressed', String(doorsOpen));
      toggleDoorsBtn.textContent = doorsOpen ? '문 닫기' : '문 열기';
    }
    history.replaceState(null, '', '?' + new URLSearchParams({ seed: currentSeed, floor, view, open: doorsOpen ? '1' : '0' }));
  }

  function renderMap() {
    if (!lastBuilt) return;
    const { map, zones } = lastBuilt;
    const image = document.createElement('canvas');
    image.width = map.w * 32;
    image.height = map.h * 32;
    drawCityStreet(image.getContext('2d'), map, zones, lastDecos, lastBuilt, stairsUp, stairsDown, { doorsOpen });
    rendered = image;
    draw();
  }

  function generate() {
    const seed = seedInput.value.trim() || 'city-01';
    try {
      const built = buildCityStreet(seed, floor);
      const { map, zones } = built;
      const avoid = [];
      const wallPlan = createWallDecorationPlan(map, wallArt, avoid);
      wallPlan.fill(built.doors);
      lastBuilt = built;
      lastDecos = wallPlan.decorations;
      const hDoor = built.doors.find(d => d.dir === 'horizontal');
      const vDoor = built.doors.find(d => d.dir === 'vertical');
      points = {
        arrival: map.upstairs,
        exit: map.exit,
        plaza: zones[0] ? { x: zones[0].x + (zones[0].width - 1) / 2, y: zones[0].y + (zones[0].height - 1) / 2 } : map.start,
        zone2: zones[1] ? { x: zones[1].x + (zones[1].width - 1) / 2, y: zones[1].y + (zones[1].height - 1) / 2 } : map.exit,
        doorH: hDoor || map.start,
        doorV: vDoor || map.start,
      };
      for (const z of zones) {
        points[z.id] = { x: z.x + (z.width - 1) / 2, y: z.y + (z.height - 1) / 2 };
      }
      currentSeed = seedInput.value = seed;
      renderMap();
      const label =
        floor === 1
          ? '1층 공연장 입구 광장'
          : floor === 2
            ? '2층 공연장 대기 대로'
            : '3층 상점가 진입 앞길';
      const hCnt = built.doors.filter(d => d.dir === 'horizontal').length;
      const vCnt = built.doors.filter(d => d.dir === 'vertical').length;
      status.textContent =
        `${label} · 80×70칸 · 벽 장식 ${wallPlan.decorations.length}개 · 가로문 ${hCnt} · 세로문 ${vCnt} · 거리 소품 ${built.looseProps.length}개`;
    } catch (error) {
      status.textContent = '이 시드에서 거리 지도를 만들지 못했어. 다른 시드를 입력해 줘.';
      console.error(error);
    }
  }

  document.querySelector('form').onsubmit = event => {
    event.preventDefault();
    generate();
  };
  if (toggleDoorsBtn) {
    toggleDoorsBtn.onclick = () => {
      doorsOpen = !doorsOpen;
      renderMap();
    };
  }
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
  let started = false;
  let loaded = 0;
  const checkReady = () => {
    if (!started && loaded >= 3) {
      started = true;
      generate();
    }
  };
  const onAsset = () => { loaded++; checkReady(); };
  if (stairsUp.complete) loaded++; else stairsUp.onload = stairsUp.onerror = onAsset;
  if (stairsDown.complete) loaded++; else stairsDown.onload = stairsDown.onerror = onAsset;
  whenCityStreetAssetsReady(onAsset);
  checkReady();
})();
