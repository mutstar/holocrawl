// Residual City 8-10F (Endless Festival) — 10 Hololive Member Yatai Stalls (intact & 10F ruined),
// Central Yagura Drum Tower (intact & 10F collapsed), 9 Festival Props with true vertical scale hierarchy,
// and full drawCityFestival() Y-sorted renderer.

const FESTIVAL_STALL_SPECS = [
  { id: 'matsuri-takoyaki', name: '마츠리 · 타코야키', main: '#d97634', stripe: '#345482', hi: '#f5a962', dark: '#8c4419', apron: '#c76428' },
  { id: 'subaru-yakisoba', name: '스바루 · 야키소바', main: '#d9b53b', stripe: '#3f7349', hi: '#f7de79', dark: '#8c6f1b', apron: '#b8942a' },
  { id: 'aki-ringoame', name: '아키로제 · 링고아메', main: '#d96c91', stripe: '#f2e2d8', hi: '#faa4c0', dark: '#8f3a58', apron: '#bd5579' },
  { id: 'gura-goldfish', name: '구라 · 금붕어 잡기', main: '#3c7eb8', stripe: '#e8f4fa', hi: '#78baf0', dark: '#214d75', apron: '#2f6599' },
  { id: 'tsuzuri-shooting', name: '츠즈리 · 사격 놀이', main: '#b83c48', stripe: '#ebd8c8', hi: '#e36b75', dark: '#731e27', apron: '#942c36' },
  { id: 'lamy-shaved-ice', name: '라미 · 빙수', main: '#5bb4d9', stripe: '#eef9ff', hi: '#9ce2fa', dark: '#306f8f', apron: '#4595bd' },
  { id: 'watame-cotton-candy', name: '와타메 · 솜사탕', main: '#ebb673', stripe: '#fff2d6', hi: '#ffdb9e', dark: '#a6743c', apron: '#cfa05d' },
  { id: 'okayu-onigiri', name: '오카유 · 구운 주먹밥', main: '#825eb8', stripe: '#e6d9fa', hi: '#b592eb', dark: '#4d3278', apron: '#6b499e' },
  { id: 'polka-ring-toss', name: '폴카 · 고리 던지기', main: '#cc3b47', stripe: '#33599c', hi: '#f06b74', dark: '#821d26', apron: '#ad2e38' },
  { id: 'miko-omikuji', name: '미코 · 오미쿠지', main: '#c4453d', stripe: '#f2e6d8', hi: '#eb756c', dark: '#7a221d', apron: '#a3332c' },
];

function drawStallMascotEmblem(p, id, cx, cy, faded) {
  // Crisp recognizable member mascot / festival icon centered on the 3-tile canopy (16x12 area around cx, cy)
  const w = faded ? '#c4baa8' : '#fff8eb';
  const y = faded ? '#c2a661' : '#ffe273';
  const r = faded ? '#a64d52' : '#e84855';
  const b = faded ? '#5c8aa8' : '#4cc8ec';
  const o = faded ? '#b57b45' : '#ff9442';
  const dk = '#1c1410';

  if (id === 'matsuri-takoyaki') {
    // Crisp golden Ebifrion fried shrimp / festival ribbon crest
    p(dk, cx - 6, cy - 1, 13, 9);
    p(o, cx - 5, cy, 10, 7);
    p(y, cx - 4, cy, 7, 3);
    p(r, cx + 3, cy + 2, 3, 4); // shrimp tail
    p(dk, cx - 3, cy + 2, 1, 1);
  } else if (id === 'subaru-yakisoba') {
    // Unmistakable Shuba Duck with green baseball cap & orange bill!
    p(dk, cx - 6, cy - 2, 13, 11);
    p('#3f824b', cx - 4, cy - 1, 8, 3); // green cap
    p('#5ea86a', cx - 3, cy - 1, 5, 1);
    p(w, cx - 5, cy + 2, 10, 6);
    p(o, cx + 2, cy + 4, 4, 3); // duck bill
    p(dk, cx, cy + 3, 2, 2);
  } else if (id === 'aki-ringoame') {
    // Glossy rose-apple mascot with green leaf!
    p(dk, cx - 5, cy - 2, 11, 11);
    p('#4c8f4b', cx, cy - 2, 4, 2);
    p(r, cx - 4, cy, 9, 8);
    p('#ff94ab', cx - 3, cy + 1, 3, 3);
    p(w, cx - 2, cy + 1, 1, 2);
  } else if (id === 'gura-goldfish') {
    // Iconic baby shark silhouette with dorsal fin & tail!
    p(dk, cx - 7, cy - 1, 15, 9);
    p(w, cx - 6, cy + 1, 11, 6);
    p(b, cx - 5, cy + 1, 9, 3);
    p(b, cx - 2, cy - 1, 3, 2); // dorsal fin
    p(b, cx + 4, cy, 3, 6); // tail fin
    p(dk, cx - 4, cy + 3, 1, 1);
  } else if (id === 'tsuzuri-shooting') {
    // Cute goat mascot holding a little letter!
    p(dk, cx - 5, cy - 2, 11, 11);
    p(w, cx - 4, cy - 1, 2, 3); // left horn/ear
    p(w, cx + 2, cy - 1, 2, 3); // right horn/ear
    p(w, cx - 4, cy + 1, 8, 7);
    p(dk, cx - 2, cy + 3, 1, 1);
    p(dk, cx + 1, cy + 3, 1, 1);
    p('#f2d599', cx + 1, cy + 5, 4, 3); // little letter
  } else if (id === 'lamy-shaved-ice') {
    // Snow-mountain shaved ice bowl with blue syrup cap!
    p(dk, cx - 5, cy - 2, 11, 11);
    p(w, cx - 4, cy + 1, 9, 4);
    p(w, cx - 2, cy - 1, 5, 3);
    p(b, cx - 2, cy - 1, 5, 2);
    p('#e67a99', cx - 3, cy + 5, 7, 3); // bowl
  } else if (id === 'watame-cotton-candy') {
    // Fluffy sheep / cotton candy puff on stick!
    p(dk, cx - 5, cy - 2, 11, 11);
    p(w, cx - 4, cy - 1, 9, 7);
    p('#ffd6e6', cx - 3, cy, 7, 5);
    p(y, cx - 5, cy + 1, 2, 3); // sheep horn curl
    p(y, cx + 3, cy + 1, 2, 3);
    p('#8f6236', cx, cy + 6, 1, 3);
  } else if (id === 'okayu-onigiri') {
    // Crisp triangular Onigiri with dark nori wrap!
    p(dk, cx - 5, cy - 2, 11, 10);
    p(w, cx - 2, cy - 1, 5, 3);
    p(w, cx - 4, cy + 2, 9, 5);
    p('#1c242b', cx - 2, cy + 4, 5, 3); // nori wrap
  } else if (id === 'polka-ring-toss') {
    // Bright circus golden star-diamond & hoop!
    p(dk, cx - 5, cy - 2, 11, 11);
    p(y, cx - 4, cy - 1, 9, 9);
    p(r, cx - 2, cy + 1, 5, 5);
    p(w, cx - 1, cy + 2, 3, 3);
  } else {
    // Miko Shrine Vermilion Torii Gate crest!
    p(dk, cx - 6, cy - 2, 13, 11);
    p(r, cx - 5, cy - 1, 11, 2);
    p(r, cx - 4, cy + 2, 9, 1);
    p(r, cx - 3, cy + 1, 2, 7);
    p(r, cx + 2, cy + 1, 2, 7);
    p(y, cx - 1, cy, 3, 2);
  }
}

const FESTIVAL_STALL_FORGE_KEYS = {
  'matsuri-takoyaki': 'stall_matsuri',
  'subaru-yakisoba': 'stall_subaru',
  'aki-ringoame': 'stall_aki',
  'gura-goldfish': 'stall_gura',
  'tsuzuri-shooting': 'stall_tsuzuri',
  'lamy-shaved-ice': 'stall_lamy',
  'watame-cotton-candy': 'stall_watame',
  'okayu-onigiri': 'stall_okayu',
  'polka-ring-toss': 'stall_polka',
  'miko-omikuji': 'stall_miko',
};

function drawSoftFestivalGlow(ctx, cx, cy, r, rgbaInner) {
  if (typeof HoloPixelLight !== 'undefined') {
    HoloPixelLight.drawGlow(ctx, cx, cy, r, r, [rgbaInner]);
    return;
  }
  const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, r);
  g.addColorStop(0, rgbaInner);
  g.addColorStop(1, 'rgba(255, 190, 95, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(Math.floor(cx - r), Math.floor(cy - r), Math.ceil(r * 2), Math.ceil(r * 2));
}

function drawFestivalStall(paint, spec, left, top, level, broken) {
  // 3x1 base footprint (width 96px), overhanging upward to top - 28 (tall 58px Yatai booth!)
  const p = (c, x, y, w, h) => paint(c, left + x, top + y, w, h);
  const lit = level === 8 && !broken;
  const dim = level === 9 && !broken;

  // Soft cast ground shadow
  p('#100b0888', 2, 24, 92, 6);

  // FULL SPRITE-FORGE MODE: draw 1x Astra+sprite-forge Hololive Member Yatai Stall (intact or 10F broken)!
  const baseKey = FESTIVAL_STALL_FORGE_KEYS[spec.id];
  const forgeKey = baseKey ? (broken ? `${baseKey}_broken` : baseKey) : null;
  if (forgeKey && paint && paint.ctx && typeof isCityFestivalForgeReady === 'function' && isCityFestivalForgeReady(forgeKey)) {
    const sp = CF_FORGE_SPRITES[forgeKey];
    const dx = Math.round((96 - sp.naturalWidth) / 2);
    const dy = top + 29 - sp.naturalHeight;
    const ctx = paint.ctx;
    if (lit) {
      drawSoftFestivalGlow(ctx, left + 16, dy + Math.round(sp.naturalHeight * 0.45), 18, 'rgba(255, 200, 110, 0.24)');
      drawSoftFestivalGlow(ctx, left + 80, dy + Math.round(sp.naturalHeight * 0.45), 18, 'rgba(255, 200, 110, 0.24)');
    } else if (dim) {
      drawSoftFestivalGlow(ctx, left + 16, dy + Math.round(sp.naturalHeight * 0.45), 14, 'rgba(255, 180, 95, 0.14)');
      drawSoftFestivalGlow(ctx, left + 80, dy + Math.round(sp.naturalHeight * 0.45), 14, 'rgba(255, 180, 95, 0.14)');
    }
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (broken && (((left >> 5) + (top >> 5)) & 1) === 1) {
      ctx.translate(left + dx + sp.naturalWidth, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(sp, 0, 0);
    } else {
      ctx.drawImage(sp, left + dx, dy);
    }
    ctx.restore();
    return;
  }

  if (broken) {
    // DRAMATIC 10F SMASHED / COLLAPSED HOLOLIVE MEMBER YATAI WRECKAGE!
    // Alternate collapse lean direction (left-to-right vs right-to-left) so neighboring 10F ruins never look identical!
    const flip = (((left >> 5) + (top >> 5)) & 1) === 1;
    const bp = (c, x, y, w, h) => p(c, flip ? (96 - x - w) : x, y, w, h);

    // Broken splintered rear dark counter & tilted base timber planks
    bp('#140d0a', 4, 8, 88, 20);
    bp('#4d321f', 5, 9, 86, 18);
    bp('#6e482b', 6, 10, 40, 12);
    bp('#382314', 46, 12, 44, 14);

    // Jagged snapped vertical wooden corner posts (one stub taller, opposite shattered short!)
    bp('#140d0a', 6, -12, 6, 38);
    bp('#6b462a', 7, -11, 4, 36);
    bp('#966842', 7, -11, 1, 34);
    bp('#140d0a', 82, -2, 6, 28);
    bp('#54351f', 83, -1, 4, 26);
    // Diagonal collapsed timber roof beam angling down from surviving post into opposite counter!
    for (let i = 0; i < 74; i += 2) {
      const by = -9 + Math.floor(i * 0.28);
      bp('#140d0a', 10 + i, by, 5, 5);
      bp('#7a5132', 11 + i, by + 1, 3, 3);
    }

    // Collapsed torn member-colored striped canopy draped crookedly over the smashed stall!
    for (let s = 0; s < 10; s++) {
      const sx = 8 + s * 8;
      const tilt = Math.floor(s * 1.4);
      const isMain = s % 2 === 0;
      const tearH = (s === 3 || s === 7) ? 10 : 15;
      bp('#140d0a', sx - 1, -4 + tilt, 9, tearH + 2);
      bp(isMain ? spec.dark : '#7a7265', sx, -3 + tilt, 8, tearH);
      bp(isMain ? spec.main : '#a69d8e', sx + 1, -3 + tilt, 6, Math.max(4, tearH - 4));
    }
    // Faded but unmistakable Hololive member mascot crest peeking from the collapsed canopy!
    drawStallMascotEmblem(p, spec.id, flip ? 50 : 46, 4, true);

    // Cracked tilted wooden counter planks & fallen broken props at front base
    bp('#140d0a', 6, 18, 84, 10);
    bp('#664227', 7, 19, 82, 8);
    bp('#8c613e', 8, 19, 36, 2);
    bp('#3b2516', 44, 20, 44, 2);
    bp(spec.dark, 10, 22, 34, 4);
    bp(spec.dark, 54, 23, 30, 3);
    // Splintered wood scraps & dead lantern resting in front
    bp('#140d0a', 18, 26, 12, 4);
    bp('#855b38', 19, 27, 10, 2);
    bp('#140d0a', 66, 25, 8, 5);
    bp('#6e3a3a', 67, 26, 6, 3);
    return;
  }

  // INTACT 8-9F HOLOLIVE MEMBER YATAI STALL (3x1 footprint, 58px tall overhang!)
  // Warm under-canopy festival lantern glow pool onto the counter
  if (lit) {
    p('rgba(255, 205, 115, 0.14)', 4, -8, 88, 36);
  }

  // Main wooden rear booth enclosure & shadowed stall interior
  p('#140d0a', 4, -10, 88, 38);
  p(lit ? '#3d2a1d' : '#261b14', 8, -4, 80, 22);
  p(lit ? '#573c29' : '#36261c', 10, -2, 76, 14);

  // Sturdy cedar wooden side support posts (left x=5..9, right x=86..90)
  for (const px of [5, 86]) {
    p('#140d0a', px, -10, 6, 38);
    p('#6e482b', px + 1, -9, 4, 36);
    p('#a3744a', px + 1, -9, 1, 35);
    p('#422a19', px + 4, -9, 1, 35);
  }

  // Hanging warm glow mini lanterns tucked under left & right eaves!
  for (const lx of [12, 78]) {
    if (lit) p('rgba(255, 190, 95, 0.25)', lx - 2, -5, 10, 11);
    p('#140d0a', lx, -4, 6, 8);
    p(lit ? '#e85848' : dim ? '#9e443d' : '#5e322e', lx + 1, -3, 4, 6);
    p(lit ? '#ffe28a' : '#c7a473', lx + 2, -2, 2, 4);
  }

  // Stall-specific detailed counter goods inside the booth (y = 0..14)!
  if (spec.id === 'matsuri-takoyaki') {
    // Dark cast-iron takoyaki griddle with 2x5 crispy golden takoyaki balls + sauce bottle
    p('#140d0a', 18, 4, 42, 11);
    p('#2c3038', 19, 5, 40, 9);
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 5; c++) {
        p('#c77a38', 22 + c * 7, 6 + r * 4, 4, 3);
        p('#f5c87a', 23 + c * 7, 6 + r * 4, 2, 1);
      }
    }
    p('#140d0a', 66, 3, 10, 11);
    p('#b8393e', 67, 4, 8, 9);
    p('#fff2cc', 69, 6, 4, 4);
  } else if (spec.id === 'subaru-yakisoba') {
    // Sizzling hot yakisoba teppan iron grill + green nori & red ginger + wooden spatula
    p('#140d0a', 18, 4, 46, 11);
    p('#24272e', 19, 5, 44, 9);
    p('#9c6b36', 23, 7, 34, 6);
    p('#cf9851', 26, 6, 26, 4);
    p('#56a354', 32, 7, 6, 2);
    p('#e64c4c', 44, 8, 6, 2);
    p('#d9c298', 68, 5, 8, 9);
  } else if (spec.id === 'aki-ringoame') {
    // Wooden display rack holding 5 glossy ruby-red heart/rose candied apples on sticks!
    p('#6e482b', 18, 11, 60, 4);
    for (let i = 0; i < 5; i++) {
      const ax = 22 + i * 11;
      p('#d9c298', ax + 3, 7, 1, 6);
      p('#140d0a', ax, 1, 7, 7);
      p('#d93855', ax + 1, 2, 5, 5);
      p('#ff8ca3', ax + 2, 2, 2, 2);
      p('#ffffff', ax + 2, 2, 1, 1);
    }
  } else if (spec.id === 'gura-goldfish') {
    // Bright illuminated aqua goldfish-scooping tank with swimming orange/red goldfish + white poi scoopers!
    p('#140d0a', 16, 4, 56, 11);
    p('#28749e', 17, 5, 54, 9);
    p('#54c2e8', 18, 6, 52, 7);
    p('#a8f0ff', 20, 6, 18, 2);
    for (const [fx, fy, fc] of [[24, 9, '#ff6b3d'], [36, 8, '#ff4545'], [48, 10, '#ffe066'], [58, 8, '#ff6b3d']]) {
      p(fc, fx, fy, 4, 2);
    }
    p('#eef6fa', 75, 4, 5, 5); // poi scooper
    p('#8f6236', 77, 9, 1, 5);
  } else if (spec.id === 'tsuzuri-shooting') {
    // Tiered shooting gallery prize shelf with colorful boxed prizes & plush targets
    p('#7a5132', 16, 5, 64, 2);
    p('#7a5132', 16, 11, 64, 2);
    const prizes = ['#f282a8', '#5ce6f5', '#ffe07d', '#a884f5', '#66de96'];
    for (let i = 0; i < 5; i++) {
      p('#140d0a', 20 + i * 11, -1, 7, 6);
      p(prizes[i], 21 + i * 11, 0, 5, 4);
      p('#140d0a', 23 + i * 11, 6, 6, 5);
      p(prizes[(i + 2) % 5], 24 + i * 11, 7, 4, 3);
    }
  } else if (spec.id === 'lamy-shaved-ice') {
    // Vintage crank ice-shaver machine on left + 4 bright rainbow syrup bottles on right!
    p('#140d0a', 18, 0, 18, 14);
    p('#59829c', 19, 1, 16, 12);
    p('#a8d8f0', 21, 3, 12, 5);
    p('#ffffff', 23, 9, 8, 4); // shaved ice bowl
    const syrups = ['#ff5978', '#ffe052', '#52d984', '#4cc8ec'];
    for (let i = 0; i < 4; i++) {
      p('#140d0a', 44 + i * 8, 3, 6, 11);
      p(syrups[i], 45 + i * 8, 5, 4, 8);
      p('#ffffffcc', 46 + i * 8, 5, 1, 5);
    }
  } else if (spec.id === 'watame-cotton-candy') {
    // Fluffy pink/white/yellow cotton candy puffs on sticks + steel spinner tub!
    const puffs = ['#ffb8d2', '#fff8eb', '#ffe88a'];
    for (let i = 0; i < 3; i++) {
      const cx = 22 + i * 12;
      p('#d9c298', cx + 3, 7, 1, 7);
      p('#140d0a', cx, 0, 8, 8);
      p(puffs[i], cx + 1, 1, 6, 6);
      p('#ffffff', cx + 2, 2, 3, 2);
    }
    p('#140d0a', 58, 5, 20, 9);
    p('#8fa3b0', 59, 6, 18, 7);
    p('#dce8f0', 60, 6, 16, 2);
  } else if (spec.id === 'okayu-onigiri') {
    // Charcoal grill holding 3 golden-toasted yaki-onigiri triangles with nori + tare soy jar!
    p('#140d0a', 18, 5, 44, 9);
    p('#2b2624', 19, 6, 42, 7);
    p('#cc4b2888', 21, 10, 38, 2); // charcoal ember glow
    for (let i = 0; i < 3; i++) {
      const ox = 23 + i * 12;
      p('#140d0a', ox, 2, 9, 8);
      p('#e8c990', ox + 1, 3, 7, 6);
      p('#c78a42', ox + 2, 4, 5, 3);
      p('#1b2229', ox + 3, 6, 3, 3);
    }
    p('#140d0a', 68, 4, 9, 10);
    p('#6e482b', 69, 5, 7, 8);
  } else if (spec.id === 'polka-ring-toss') {
    // Bright colorful prize pegs ringed with tossed hoops!
    const pegs = ['#ff5978', '#ffe066', '#4cc8ec', '#a884f5', '#66de96'];
    for (let i = 0; i < 5; i++) {
      const px = 21 + i * 11;
      p('#140d0a', px, 2 + (i % 2) * 2, 5, 12 - (i % 2) * 2);
      p(pegs[i], px + 1, 3 + (i % 2) * 2, 3, 10 - (i % 2) * 2);
      if (i % 2 === 0) {
        p('#ffe066', px - 2, 9, 9, 2); // tossed ring!
      }
    }
  } else {
    // Miko Omikuji: fortune drawer chest on left + wooden tying rack draped with white paper slips on right!
    p('#140d0a', 18, 3, 20, 11);
    p('#8c5630', 19, 4, 18, 9);
    p('#ffe6b8', 24, 6, 8, 5);
    p('#c43939', 26, 7, 4, 3);
    // Paper slip tying rack
    p('#8c5630', 46, 3, 30, 2);
    p('#8c5630', 46, 3, 2, 11);
    p('#8c5630', 74, 3, 2, 11);
    for (let i = 0; i < 5; i++) {
      p('#f2eadc', 50 + i * 5, 5, 3, 6 + (i % 2) * 2);
    }
  }

  // Sturdy wooden stall front counter ledge & member-colored lower apron (y = 14..28)
  p('#140d0a', 4, 14, 88, 15);
  p('#9e6e42', 5, 15, 86, 4);
  p('#d4a36e', 6, 15, 84, 2);
  p('#4d301d', 5, 19, 86, 1);
  // Lower counter apron panel in member theme color with wooden slats
  p(spec.apron, 8, 20, 80, 7);
  p(spec.dark, 8, 25, 80, 2);
  for (const sx of [24, 48, 72]) p('#3b2516', sx, 20, 2, 7);

  // Overhanging striped festival canvas canopy roof (top - 28 .. top - 8, full 96px dramatic awning!)
  p('#140d0a', 1, -28, 94, 20);
  for (let s = 0; s < 11; s++) {
    const sx = 2 + s * 8;
    const sw = s === 10 ? 12 : 8;
    const isMain = s % 2 === 0;
    const col = isMain ? spec.main : spec.stripe;
    const hi = isMain ? spec.hi : '#ffffff';
    const dk = isMain ? spec.dark : '#b8ad9c';
    p(col, sx, -27, sw, 14);
    p(hi, sx, -27, sw, 3);
    p(dk, sx, -13, sw, 4);
    // Scalloped decorative canvas valance hanging off the bottom edge!
    p('#140d0a', sx, -9, sw, 3);
    p(col, sx + 1, -10, sw - 2, 3);
  }
  // Wooden ridge beam along top edge
  p('#4d301d', 2, -28, 92, 2);
  p('#8c613e', 3, -28, 90, 1);

  // Unmistakable Hololive member mascot crest centered boldly on the canopy!
  drawStallMascotEmblem(p, spec.id, 47, -23, false);
}

// Helper: Unmistakably ROUND 3/4 Festival Taiko Drum (never a square box!)
function drawRoundTaikoDrum(p, cx, cy, radius, torn, onStand) {
  // Draws a round 3/4 perspective taiko drum centered at (cx, cy) with crimson wooden barrel extending up-back
  // and circular cream stretched-hide drumhead ringed by golden brass tacks + diagonal crossed bachi drumsticks!
  if (onStand) {
    // Traditional wooden X-cradle drum stand feet
    p('#140d0a', cx - radius - 2, cy + radius - 4, 6, 9);
    p('#140d0a', cx + radius - 4, cy + radius - 4, 6, 9);
    p('#6e482b', cx - radius - 1, cy + radius - 3, 4, 7);
    p('#6e482b', cx + radius - 3, cy + radius - 3, 4, 7);
    p('#140d0a', cx - radius + 1, cy + radius - 1, radius * 2 - 2, 4);
    p('#8c5f3b', cx - radius + 2, cy + radius, radius * 2 - 4, 2);
  }

  // 1. Rounded crimson-lacquered wooden barrel extending slightly behind & above the circular drumhead (3/4 depth!)
  const rOut = radius + 2;
  for (let dy = -rOut - 3; dy <= rOut; dy++) {
    for (let dx = -rOut; dx <= rOut; dx++) {
      // Shifted cylinder body: union of back ellipse (cy - 3) and front circle (cy)
      const dFront = Math.hypot(dx, dy);
      const dBack = Math.hypot(dx, dy + 3);
      if (dFront <= rOut + 0.3 || dBack <= rOut + 0.3) {
        const isEdge = dFront > rOut - 0.8 && dBack > rOut - 0.8;
        if (isEdge) {
          p('#140d0a', cx + dx, cy + dy, 1, 1);
        } else if (dy < -radius + 1) {
          // Top curved lacquered crimson barrel wood (bright top specular highlight!)
          const col = dx < -2 ? '#e65555' : dx < 3 ? '#bd3338' : '#8a2228';
          p(col, cx + dx, cy + dy, 1, 1);
        } else {
          // Side barrel rim
          p(dx < 0 ? '#bd3338' : '#7a1c22', cx + dx, cy + dy, 1, 1);
        }
      }
    }
  }

  // 2. Round taut cream leather drumhead (true circle!)
  const rHead = radius - 1;
  for (let dy = -rHead - 1; dy <= rHead + 1; dy++) {
    for (let dx = -rHead - 1; dx <= rHead + 1; dx++) {
      const dist = Math.hypot(dx, dy);
      if (dist <= rHead + 0.8 && dist > rHead - 0.3) {
        p('#2b1814', cx + dx, cy + dy, 1, 1); // dark leather binding ring
      } else if (dist <= rHead - 0.3) {
        let col = '#f2e4c4';
        if (dy < -1 && dx < 2) col = '#fffaf0';
        else if (dy > radius * 0.45) col = '#cbb58d';
        else if (dist > rHead - 1.6) col = '#dfd0ae';
        p(col, cx + dx, cy + dy, 1, 1);
      }
    }
  }

  // 3. Gleaming brass tack studs spaced around the circular drum rim (instantly reads as Taiko!)
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    const tx = Math.round(cx + Math.cos(ang) * (rHead + 0.6));
    const ty = Math.round(cy + Math.sin(ang) * (rHead + 0.6));
    p('#ffe07d', tx, ty, 1, 1);
  }

  if (torn) {
    // Jagged dark rip across the drumhead on 10F collapsed Yagura!
    p('#1c1310', cx - 3, cy - 2, 2, 3);
    p('#1c1310', cx - 1, cy - 1, 3, 4);
    p('#1c1310', cx + 1, cy + 1, 3, 3);
    p('#8f7b5d', cx - 2, cy + 1, 2, 2);
  } else {
    // Classic Japanese swirling Mitsudomoe / crimson crest dot + diagonal crossed wooden Bachi drumsticks!
    p('#b8383d55', cx - 2, cy - 2, 5, 5);
    p('#b8383d88', cx - 1, cy - 1, 3, 3);
    // Crossed diagonal bachi sticks resting across drum face!
    for (let k = -4; k <= 4; k++) {
      p('#3b2414', cx + k, cy + k + 1, 2, 1);
      p('#f2cf7e', cx + k, cy + k, 2, 1);
      p('#3b2414', cx - k, cy + k + 1, 2, 1);
      p('#e3b864', cx - k, cy + k, 2, 1);
    }
  }
}

// ---------- 2. MONUMENTAL CENTRAL YAGURA FESTIVAL DRUM TOWER (3x2 base, 96x104 overhang!) ----------

function drawFestivalYagura(paint, left, top, level, collapsed) {
  // Base occupies 3x2 tiles (left..left+95, top..top+63), overhanging upward to top - 40 for unmistakable landmark presence!
  const p = (c, x, y, w, h) => paint(c, left + x, top + y, w, h);
  const lit = level === 8 && !collapsed;
  const dim = level === 9 && !collapsed;

  p('#100b0899', 1, 53, 94, 10);

  // FULL SPRITE-FORGE MODE: draw 1x Astra+sprite-forge Central Yagura Tower (intact or 10F collapsed)!
  const yKey = collapsed ? 'yagura_collapsed' : 'yagura_intact';
  if (paint && paint.ctx && typeof isCityFestivalForgeReady === 'function' && isCityFestivalForgeReady(yKey)) {
    const sp = CF_FORGE_SPRITES[yKey];
    const dx = Math.round((96 - sp.naturalWidth) / 2);
    const dy = top + 61 - sp.naturalHeight;
    if (lit) {
      drawSoftFestivalGlow(paint.ctx, left + 48, dy + 28, 52, 'rgba(255, 195, 95, 0.24)');
    } else if (dim) {
      drawSoftFestivalGlow(paint.ctx, left + 40, dy + 28, 38, 'rgba(255, 175, 85, 0.14)');
    }
    paint.ctx.imageSmoothingEnabled = false;
    paint.ctx.drawImage(sp, left + dx, dy);
    return;
  }

  if (collapsed) {
    // 10F DRAMATIC ASYMMETRIC COLLAPSED YAGURA RUIN (organic splintered cave-in, NOT a ruler-straight ramp!)
    // Shattered base stone/wood platform & torn red-white Kohaku skirt remnants
    p('#140d0a', 6, 30, 84, 29);
    p('#382314', 7, 31, 82, 27);
    // Left half of lower frame still partly upright with frayed kohaku stripes
    for (let s = 0; s < 5; s++) {
      const sx = 8 + s * 7;
      const isRed = s % 2 === 0;
      p(isRed ? '#802d32' : '#aba191', sx, 34, 6, 22 - (s === 4 ? 5 : 0));
      p(isRed ? '#541b1f' : '#787063', sx + 4, 35, 2, 20 - (s === 4 ? 5 : 0));
    }
    // Right half caved into dark splintered rubble & torn crimson fabric heap
    p('#24160e', 44, 36, 44, 21);
    p('#75282d', 52, 42, 26, 12);
    p('#a89d8b', 58, 46, 14, 7);
    p('#593822', 66, 39, 18, 6);

    // Left standing surviving cracked corner pillar + leaning snapped eaves beam + dark unlit lantern
    p('#140d0a', 7, -18, 7, 76);
    p('#6b4528', 8, -17, 5, 74);
    p('#9e6f45', 8, -17, 2, 72);
    // Hanging snapped roof corner eaves with dark unlit chochin lantern
    p('#140d0a', 3, -16, 28, 7);
    p('#423833', 4, -15, 26, 5);
    p('#6e6259', 5, -15, 22, 2);
    p('#140d0a', 19, -9, 9, 12);
    p('#4d322e', 20, -8, 7, 10);
    p('#2e1f1c', 22, -6, 4, 6);

    // Partially intact left half of wooden upper stage deck (x=10..48, y=12..32), jagged broken planks on right edge!
    p('#140d0a', 10, 12, 38, 22);
    for (let py = 13; py <= 31; py += 4) {
      const plankW = py % 8 === 13 ? 36 : 31;
      p('#7a5132', 11, py, plankW, 3);
      p('#a8794f', 12, py, plankW - 4, 1);
      p('#472c1a', 11, py + 3, plankW, 1);
    }
    // Broken left wooden rail stub
    p('#140d0a', 12, 1, 24, 4);
    p('#8c5f3b', 13, 2, 22, 2);
    p('#140d0a', 22, 4, 4, 10);
    p('#6e482b', 23, 5, 2, 8);

    // Collapsed broken wooden deck slab & fallen roof beam crashing down diagonally on the RIGHT half (x=44..88)!
    for (let i = 0; i < 40; i += 2) {
      const cy = 18 + Math.floor(i * 0.55);
      p('#140d0a', 44 + i, cy, 8, 9);
      p('#6e482b', 45 + i, cy + 1, 6, 7);
      p('#966842', 45 + i, cy + 1, 5, 2);
    }
    // Fallen shattered dark shingle roof segment lodged into the right wreckage!
    p('#140d0a', 58, 26, 28, 12);
    p('#3b332f', 59, 27, 26, 10);
    p('#594f49', 60, 27, 24, 3);
    p('#26201d', 60, 32, 24, 2);

    // Cracked half-buried front wooden steps (x=31..55, y=35..58)
    for (let st = 0; st < 4; st++) {
      const sy = 36 + st * 5;
      const sx = 32 + (st % 2);
      p('#140d0a', sx, sy, 22 - st * 2, 5);
      p('#8c5f3b', sx + 1, sy + 1, 20 - st * 2, 2);
      p('#4a2f1c', sx + 1, sy + 3, 20 - st * 2, 1);
    }

    // UNMISTAKABLY ROUND TOPPLED & RIPPED TAIKO DRUM lying in the center wreckage!
    drawRoundTaikoDrum(p, 44, 18, 9, true, false);
    // Snapped loose wooden bachi drumstick & splintered planks scattered around the front base
    p('#140d0a', 14, 55, 16, 4);
    p('#9c6e46', 15, 56, 14, 2);
    p('#140d0a', 64, 54, 14, 4);
    p('#e3c178', 65, 55, 12, 2);
    return;
  }

  // INTACT 8-9F MONUMENTAL FESTIVAL YAGURA TOWER — UNMISTAKABLE HERO LANDMARK!
  // Warm expansive golden-vermilion lantern glow halo framing the top of the tower!
  if (lit) {
    p('rgba(255, 195, 95, 0.22)', 0, -40, 96, 36);
    p('rgba(255, 155, 75, 0.14)', -6, -34, 108, 42);
  } else if (dim) {
    p('rgba(255, 175, 85, 0.14)', 0, -38, 52, 32);
  }

  // 1. Tall corner cedar main tower columns (x=8..13, x=82..87) rising from ground to pagoda roof!
  for (const px of [8, 82]) {
    p('#140d0a', px, -34, 6, 92);
    p('#6e482b', px + 1, -33, 4, 90);
    p('#ad7e52', px + 1, -33, 1, 88);
    p('#422a19', px + 4, -33, 1, 88);
  }

  // 2. Raised wooden stage deck (y = 12..34) & ornate vermilion-trimmed balustrade railing!
  p('#140d0a', 6, 12, 84, 24);
  for (let py = 13; py <= 33; py += 4) {
    p(py % 8 === 13 ? '#946640' : '#825836', 7, py, 82, 3);
    p('#bd8c5e', 8, py, 80, 1);
    p('#4a2f1c', 7, py + 3, 82, 1);
  }
  // Ornate rear wooden railing with vermilion lacquer top rail!
  p('#140d0a', 8, 1, 80, 5);
  p('#b8383d', 9, 2, 78, 3);
  p('#eb6c6c', 10, 2, 76, 1);
  for (let rx = 18; rx <= 78; rx += 10) {
    p('#140d0a', rx, 5, 4, 9);
    p('#7a5132', rx + 1, 6, 2, 7);
  }

  // 3. GRAND ROUND 3D TAIKO DRUM centered boldly on the Yagura stage! (Impossible to miss!)
  drawRoundTaikoDrum(p, 48, 8, 10, false, true);

  // 4. Lower tower body wrapped in vibrant red-and-white Kohaku-maku pleated festival curtain (y = 35..58)!
  p('#140d0a', 6, 35, 84, 24);
  for (let s = 0; s < 10; s++) {
    const sx = 8 + s * 8;
    const isRed = s % 2 === 0;
    p(isRed ? '#c73a3f' : '#f2e8d5', sx, 36, 8, 22);
    p(isRed ? '#ed6464' : '#ffffff', sx + 1, 36, 2, 20);
    p(isRed ? '#7d1f23' : '#bfb39b', sx + 6, 36, 2, 22);
  }
  // Gold braided festival rope sash across upper curtain hem
  p('#3b2516', 7, 35, 82, 2);
  p('#f5d06e', 10, 35, 76, 1);

  // 5. Front wooden ceremonial steps climbing up onto the stage (x = 34..62, y = 34..60)
  p('#140d0a', 33, 33, 30, 28);
  for (let st = 0; st < 5; st++) {
    const sy = 35 + st * 5;
    p('#ad7e52', 36, sy, 24, 3);
    p('#deb27e', 37, sy, 22, 1);
    p('#5c3b24', 36, sy + 3, 24, 2);
  }
  p('#6e482b', 34, 34, 2, 26);
  p('#6e482b', 60, 34, 2, 26);

  // 6. ICONIC OVERHANGING JAPANESE MATSURI PAGODA ROOF CANOPY + 4 GLOWING CHOCHIN LANTERNS (y = -40..-16)!
  // Makes the Yagura instantly pop as a grand shrine-festival tower from across the entire 80x70 map!
  // Flared tiled roof eaves
  p('#140d0a', 1, -30, 94, 10);
  p('#140d0a', 7, -36, 82, 8);
  p('#140d0a', 16, -40, 64, 6);
  // Roof slate-charcoal ceramic tiles with warm highlight ribs & gold ridge finial!
  p('#3a3330', 2, -29, 92, 8);
  p('#524844', 8, -35, 80, 7);
  p('#6b5e58', 17, -39, 62, 5);
  for (let tx = 6; tx <= 88; tx += 6) {
    p('#241f1d', tx, -29, 2, 7);
    if (tx >= 12 && tx <= 82) p('#241f1d', tx, -35, 2, 6);
  }
  // Golden-vermilion roof ridge beam & flared end ornaments
  p('#d9a848', 16, -40, 64, 2);
  p('#fff0a8', 22, -40, 52, 1);
  p('#bd383d', 2, -22, 92, 2); // crimson eave fascia trim!

  // 4 Vibrant Glowing Paper Chochin Lanterns hanging right beneath the pagoda eaves!
  const lanterns = [
    { x: 6, red: true, on: lit || dim },
    { x: 24, red: false, on: lit || dim },
    { x: 64, red: false, on: lit },
    { x: 82, red: true, on: lit },
  ];
  for (const ln of lanterns) {
    p('#140d0a', ln.x, -20, 8, 12);
    p('#3b2516', ln.x + 1, -19, 6, 2);
    p('#3b2516', ln.x + 1, -10, 6, 2);
    if (ln.on) {
      p(ln.red ? '#e84d48' : '#f5de9e', ln.x + 1, -17, 6, 7);
      p(ln.red ? '#ff9473' : '#fffbe0', ln.x + 2, -16, 4, 5);
      p('#ffffff', ln.x + 3, -15, 2, 2);
    } else {
      p(ln.red ? '#7a3734' : '#96876d', ln.x + 1, -17, 6, 7);
      p(ln.red ? '#9e4c47' : '#b5a486', ln.x + 2, -16, 4, 4);
    }
  }
}

// ---------- 3. 9 CRISP SCALE-HIERARCHY FESTIVAL PROPS ----------

function drawFestivalProp(paint, kind, left, top, width, level, variantOverride) {
  const p = (c, x, y, w, h) => paint(c, left + x, top + y, w, h);
  const tx = Math.floor(left / 32);
  const ty = Math.floor(top / 32);
  let h = Math.imul((tx + 67) ^ Math.imul(ty + 97, 0x9e3779b1), 0x85ebca6b);
  h = (h ^ (h >>> 13)) >>> 0;
  const v = typeof variantOverride === 'number' ? variantOverride : h % 3;
  const lit = level === 8;
  const dim = level === 9;
  const ruined = level >= 10;

  p('#100b0888', 2, 25, width - 4, 5);

  // FULL SPRITE-FORGE MODE: draw 1x Astra+sprite-forge Festival Floor Props!
  if (paint && paint.ctx && typeof isCityFestivalForgeReady === 'function') {
    let key = null;
    let glowKind = null;
    if (kind === 'festival-lantern-pole') {
      if (ruined || (dim && v === 2)) {
        key = 'lantern_pole_broken';
      } else {
        key = (v % 2 === 0) ? 'lantern_pole_red' : 'lantern_pole_cream';
        glowKind = lit ? 'pole-lit' : 'pole-dim';
      }
    } else if (kind === 'nobori-banner') {
      key = ruined ? 'nobori_tattered' : ['nobori_red', 'nobori_blue', 'nobori_gold'][v % 3];
    } else if (kind === 'mask-rack') {
      key = ruined ? 'mask_rack_broken' : 'mask_rack_intact';
    } else if (kind === 'toro-stone-lantern') {
      key = ruined ? 'toro_lantern_unlit' : 'toro_lantern_lit';
      if (!ruined) glowKind = lit ? 'toro-lit' : 'toro-dim';
    } else if (kind === 'festival-cart') {
      key = ruined ? 'cart_broken' : 'cart_intact';
    } else if (kind === 'taiko-drum') {
      key = ruined ? 'taiko_drum_torn' : 'taiko_drum_intact';
    } else if (kind === 'sakadaru-barrel') {
      key = 'sakadaru_barrel';
    } else if (kind === 'festival-bench') {
      key = ruined ? 'festival_bench_torn' : 'festival_bench_intact';
    } else {
      key = 'lantern_debris';
    }

    if (key && isCityFestivalForgeReady(key)) {
      const sp = CF_FORGE_SPRITES[key];
      const dx = Math.round((width - sp.naturalWidth) / 2);
      const dy = top + 29 - sp.naturalHeight;
      if (glowKind === 'pole-lit') {
        drawSoftFestivalGlow(paint.ctx, left + dx + Math.round(sp.naturalWidth * 0.72), dy + 22, 18, 'rgba(255, 195, 105, 0.30)');
      } else if (glowKind === 'pole-dim') {
        drawSoftFestivalGlow(paint.ctx, left + dx + Math.round(sp.naturalWidth * 0.72), dy + 22, 14, 'rgba(255, 180, 95, 0.18)');
      } else if (glowKind === 'toro-lit') {
        drawSoftFestivalGlow(paint.ctx, left + Math.round(width / 2), dy + 17, 15, 'rgba(255, 190, 95, 0.28)');
      } else if (glowKind === 'toro-dim') {
        drawSoftFestivalGlow(paint.ctx, left + Math.round(width / 2), dy + 17, 12, 'rgba(255, 175, 85, 0.16)');
      }
      paint.ctx.imageSmoothingEnabled = false;
      paint.ctx.drawImage(sp, left + dx, dy);
      return;
    }
  }

  if (kind === 'festival-lantern-pole') {
    // TALL 60px (1x2 vertical overhang) Cedar Festival Lantern Pillar with Glowing Chochin & Wooden Tag!
    if (lit) {
      p('rgba(255, 195, 105, 0.24)', 1, -30, 30, 22);
      p('rgba(255, 165, 85, 0.14)', -2, -26, 36, 22);
    } else if (dim && v !== 2) {
      p('rgba(255, 180, 95, 0.14)', 3, -28, 26, 18);
    }
    p('#140d0a', 9, 22, 14, 7);
    p('#5c4f44', 10, 23, 12, 5);
    p('#8c7d6e', 11, 23, 10, 2);
    // Tall dark cedar wood pole rising to y = -28 (snapped shorter on 10F!)
    const poleTop = ruined ? -14 : -28;
    p('#140d0a', 13, poleTop, 6, 24 - poleTop);
    p('#6e482b', 14, poleTop + 1, 4, 22 - poleTop);
    p('#a8794f', 14, poleTop + 1, 1, 21 - poleTop);
    if (!ruined) {
      // Top cross-arm + overhanging wooden eaves hood
      p('#140d0a', 7, -28, 18, 4);
      p('#8c5f3b', 8, -27, 16, 2);
      // Warm hanging crimson-or-cream paper chochin lantern!
      const isLit = lit || (dim && v !== 2);
      const isRed = v % 2 === 0;
      p('#140d0a', 18, -24, 10, 14);
      p('#3b2516', 19, -23, 8, 2);
      p('#3b2516', 19, -12, 8, 2);
      p(isLit ? (isRed ? '#de4949' : '#f2d999') : '#754642', 19, -21, 8, 9);
      p(isLit ? (isRed ? '#ff9473' : '#fff8d6') : '#9c7d6a', 20, -20, 5, 7);
      if (isLit) p('#ffffff', 21, -19, 2, 3);
      // Little wooden matsuri name plaque on post
      p('#140d0a', 9, -8, 5, 12);
      p('#e3d4b8', 10, -7, 3, 10);
      p('#2b1e16', 11, -5, 1, 6);
    } else {
      // Snapped wooden arm + dead unlit dark lantern dangling low on 10F
      p('#140d0a', 17, -11, 9, 3);
      p('#5e3d24', 18, -10, 7, 1);
      p('#140d0a', 20, -8, 8, 11);
      p('#543c38', 21, -7, 6, 9);
      p('#2e201e', 23, -5, 3, 5);
    }
  } else if (kind === 'nobori-banner') {
    // TALL 54px (1x2 vertical overhang) Traditional Matsuri Nobori Pole & Fluttering Vertical Flag!
    p('#140d0a', 8, 23, 14, 6);
    p('#5c5347', 9, 24, 12, 4);
    p('#8f8373', 10, 24, 10, 1);
    p('#140d0a', 12, -22, 4, 46);
    p('#8c6d46', 13, -21, 2, 44);
    p('#c7a473', 13, -21, 1, 42);
    // Horizontal top bamboo arm
    p('#140d0a', 15, -22, 13, 3);
    p('#b59262', 16, -21, 11, 1);
    // Tall fluttering weathered vertical banner flag (3 festival colors: crimson, indigo, gold!)
    const palettes = [
      ['#7a2228', '#bd383d', '#f27979', '#fff2cc'],
      ['#22466e', '#3b73a8', '#82c0f0', '#fff2cc'],
      ['#8a631f', '#cfa142', '#fae08a', '#ffffff'],
    ];
    const [dk, mid, hi, crest] = palettes[v % 3];
    const flagH = ruined ? 24 : 32;
    p('#140d0a', 15, -19, 13, flagH);
    p(ruined ? dk : mid, 16, -18, 11, flagH - 2);
    p(ruined ? mid : hi, 16, -18, 2, flagH - 4);
    // Sakura / star festival emblem & vertical calligraphy brush marks
    p(crest, 20, -14, 3, 3);
    p('#ffffffcc', 21, -15, 1, 5);
    p('#ffffffcc', 19, -13, 5, 1);
    p(crest, 20, -6, 3, 2);
    p(crest, 20, -1, 3, 4);
    if (ruined) {
      // Tattered jagged bottom notch on 10F
      p('#140d0a', 18, 3, 4, 2);
    }
  } else if (kind === 'mask-rack') {
    // TALL (2-tile wide x 38px tall overhang) Wooden Matsuri Mask Rack with 3 Crisp Painted Masks!
    p('#140d0a88', 4, 25, 56, 5);
    // Side wooden uprights + base feet
    for (const fx of [7, 52]) {
      p('#140d0a', fx - 2, 23, 9, 5);
      p('#6e482b', fx - 1, 24, 7, 3);
      p('#140d0a', fx, -8, 5, 32);
      p('#7a5132', fx + 1, -7, 3, 30);
      p('#b08052', fx + 1, -7, 1, 28);
    }
    // Top eaves roof crossbar
    p('#140d0a', 4, -8, 56, 5);
    p('#8c5f3b', 5, -7, 54, 3);
    p('#c79662', 6, -7, 52, 1);
    // Lower wooden tie rail
    p('#140d0a', 11, 17, 42, 4);
    p('#6e482b', 12, 18, 40, 2);
    // 3 Vibrant Traditional & Holo Festival Masks hanging from cords!
    const masks = [
      { x: 15, base: '#f2eadc', acc: '#d93d48', kind: 'fox' },   // White Kitsune Fox Mask!
      { x: 28, base: '#c73a3f', acc: '#ffe07d', kind: 'oni' },   // Crimson Oni Mask!
      { x: 41, base: '#d9f0ff', acc: '#ff7aa8', kind: 'rabbit' }, // Holo-Bunny Festival Mask!
    ];
    for (let i = 0; i < masks.length; i++) {
      if (ruined && i === 1) continue; // Center mask knocked off on 10F!
      const m = masks[i];
      p('#d9c298', m.x + 4, -3, 1, 5); // hanging cord
      // Ears / horns
      p('#140d0a', m.x + 1, -1, 3, 4);
      p('#140d0a', m.x + 6, -1, 3, 4);
      p(m.kind === 'oni' ? '#ffe07d' : m.base, m.x + 2, 0, 1, 3);
      p(m.kind === 'oni' ? '#ffe07d' : m.base, m.x + 7, 0, 1, 3);
      // Painted mask face
      p('#140d0a', m.x, 2, 10, 12);
      p(m.base, m.x + 1, 3, 8, 10);
      p('#140d0a', m.x + 2, 6, 2, 2); // eyes
      p('#140d0a', m.x + 6, 6, 2, 2);
      p(m.acc, m.x + 2, 4, 6, 1); // brow markings
      p(m.acc, m.x + 3, 10, 4, 2); // mouth / cheek detail
    }
    if (ruined) {
      // Knocked-down red oni mask lying cracked on floor below!
      p('#140d0a', 29, 21, 9, 7);
      p('#962e33', 30, 22, 7, 5);
      p('#ffe07d', 32, 23, 2, 2);
    }
  } else if (kind === 'toro-stone-lantern') {
    // TALL 36px (1x1 base, overhang top - 6..top + 29!) Traditional Mossy Stone Shrine Lantern!
    p('#140d0a88', 5, 25, 22, 4);
    // Stone base pedestal
    p('#140d0a', 6, 21, 20, 8);
    p('#6e685f', 7, 22, 18, 6);
    p('#a39b8f', 8, 22, 16, 2);
    // Carved stone pillar shaft
    p('#140d0a', 11, 10, 10, 13);
    p('#7a746a', 12, 11, 8, 11);
    p('#ada69a', 12, 11, 2, 10);
    // Firebox chamber (glows softly on 8-9F, dark & cold on 10F!)
    if (!ruined) p('rgba(255, 200, 110, 0.2)', 6, 0, 20, 14);
    p('#140d0a', 8, 1, 16, 11);
    p('#857e73', 9, 2, 14, 9);
    p(ruined ? '#1f1b17' : '#e8a248', 12, 4, 8, 5);
    if (!ruined) p('#fff2b8', 14, 5, 4, 3);
    // Flared curved pagoda stone roof cap with moss specks!
    p('#140d0a', 4, -5, 24, 8);
    p('#6e685f', 5, -4, 22, 6);
    p('#aba396', 7, -4, 18, 2);
    p('#140d0a', 13, -8, 6, 4);
    p('#9c9487', 14, -7, 4, 2);
    // Authentic green moss accent along roof eaves!
    p('#4e754b', 6, -2, 6, 2);
    p('#759e66', 7, -2, 3, 1);
    if (level >= 9) p('#4e754b', 20, -1, 5, 2);
  } else if (kind === 'festival-cart') {
    // 2-tile wide x 36px Wooden Festival Handcart loaded with Taiko & Cloth (overturned wreck on 10F!)
    p('#140d0a88', 4, 25, 56, 5);
    if (ruined) {
      // Overturned broken wooden handcart on 10F!
      p('#140d0a', 8, 10, 44, 17);
      p('#5e3d24', 9, 11, 42, 15);
      p('#8c613e', 10, 11, 38, 3);
      // Broken wooden pull shafts sticking up at an angle
      p('#140d0a', 48, 2, 12, 5);
      p('#8c613e', 49, 3, 10, 3);
      // Snapped wooden spoked wheel lying flat
      p('#140d0a', 14, 15, 13, 13);
      p('#7a5132', 15, 16, 11, 11);
      p('#261a12', 17, 18, 7, 7);
      p('#a8794f', 19, 20, 3, 3);
      // Spilled red festival cloth
      p('#8c2f34', 36, 19, 14, 7);
      return;
    }
    // Intact 8-9F wooden spoked-wheel handcart!
    // Pull handles extending right
    p('#140d0a', 50, 13, 11, 4);
    p('#8c5f3b', 51, 14, 9, 2);
    // Loaded cargo inside cart bed: folded crimson-white cloth + small taiko + lantern!
    p('#140d0a', 14, -2, 16, 15);
    p('#b8383d', 15, -1, 14, 13);
    p('#f0e1c2', 18, 1, 8, 9);
    p('#140d0a', 31, 2, 16, 11);
    p('#d94a4f', 32, 3, 14, 9);
    p('#f2eadc', 36, 3, 4, 9);
    // Wooden slat cart body
    p('#140d0a', 8, 10, 44, 13);
    p('#7a5132', 9, 11, 42, 11);
    p('#b58457', 10, 11, 40, 2);
    p('#4a2f1c', 9, 16, 42, 1);
    // Twin big spoked wooden wheels
    for (const wx of [12, 38]) {
      p('#140d0a', wx, 15, 13, 14);
      p('#6e482b', wx + 1, 16, 11, 12);
      p('#261a12', wx + 3, 18, 7, 8);
      p('#a8794f', wx + 6, 17, 1, 10);
      p('#a8794f', wx + 2, 21, 9, 1);
      p('#e3c178', wx + 5, 20, 3, 3);
    }
  } else if (kind === 'taiko-drum') {
    // 32x32 Unmistakably ROUND Crimson & Cream Festival Taiko Drum on Wooden X-Stand with Crossed Bachi Sticks!
    p('#140d0a88', 5, 25, 22, 4);
    drawRoundTaikoDrum(p, 16, 13, 8, ruined, true);
  } else if (kind === 'sakadaru-barrel') {
    // 32x32 Traditional Straw-Wrapped Japanese Festival Sake Barrel (Sakadaru) + Rope!
    p('#140d0a88', 5, 25, 22, 4);
    p('#140d0a', 6, 5, 20, 23);
    // Straw-mat woven barrel body
    p('#c7ab7a', 7, 6, 18, 21);
    p('#ebd4a7', 8, 6, 15, 4);
    p('#967c52', 21, 7, 4, 19);
    // Bold vermilion & white festival sake emblem band across middle
    p('#bd383d', 7, 12, 18, 9);
    p('#f2eadc', 11, 13, 10, 7);
    p('#140d0a', 14, 14, 4, 5);
    p('#bd383d', 15, 15, 2, 3);
    // Crisp dark braided hemp rope bindings top & bottom
    p('#59432b', 7, 10, 18, 2);
    p('#8c6d46', 8, 10, 14, 1);
    p('#59432b', 7, 22, 18, 2);
    p('#8c6d46', 8, 22, 14, 1);
  } else if (kind === 'festival-bench') {
    // COMPACT WAIST-BELOW (2-tile wide x 22px tall) Traditional Japanese Red-Cloth Festival Bench (Shogi)!
    p('#140d0a88', 4, 24, 56, 5);
    // Wooden trestle legs
    for (const lx of [10, 30, 50]) {
      p('#140d0a', lx, 18, 5, 9);
      p('#5e3d24', lx + 1, 19, 3, 7);
    }
    // Wooden plank deck draped with classic red festival Mosen felt cloth!
    p('#140d0a', 4, 10, 56, 11);
    p('#7a5132', 5, 11, 54, 9);
    p(ruined ? '#802f34' : '#bd383d', 7, 11, 50, 8);
    p(ruined ? '#9e4347' : '#e65c5c', 8, 11, 48, 3);
    p(ruined ? '#541d21' : '#7d1f23', 7, 17, 50, 2);
    if (ruined) {
      // Torn wood corner peeking through worn red cloth on 10F
      p('#7a5132', 36, 12, 9, 5);
      p('#a8794f', 37, 12, 7, 2);
    }
  } else {
    // COMPACT 18px (1x1) 'lantern-debris': Torn crimson festival cloth, snapped bamboo, crushed paper lantern!
    p('#140d0a88', 4, 24, 24, 4);
    // Torn crimson cloth heap
    p('#140d0a', 4, 16, 15, 10);
    p('#802f34', 5, 17, 13, 8);
    p('#b54b4f', 6, 17, 9, 3);
    // Snapped bamboo pole sticking diagonally
    p('#140d0a', 15, 12, 11, 5);
    p('#9c7b4d', 16, 13, 9, 3);
    // Crushed unlit paper chochin lantern beside it
    p('#140d0a', 17, 18, 10, 9);
    p('#a89b84', 18, 19, 8, 7);
    p('#6e6250', 21, 21, 4, 4);
    p('#3b2516', 18, 19, 8, 1);
  }
}

// ---------- 4. FULL FESTIVAL MAP RENDERER ----------

function drawCityFestival(context, map, zones, wallDecorations, extras, stairsUp, stairsDown, options) {
  const size = 32;
  const { w, h, cells, level } = map;
  const { plazaTiles, looseProps, stalls, yaguras, doors } = extras;
  const doorsOpen = Boolean(options && options.doorsOpen);

  // Approved D-1 structural wall masking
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

  // Pure baseCanvas pass (16-variant non-repeating stone floor + 22px plaster/brick walls + 360-deg wear)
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
  bpaint('#181512', 0, 0, w * size, h * size);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const left = x * size;
      const top = y * size;
      const k = y * w + x;
      if (isRawFloor(x, y)) {
        drawFestivalFloorTile(bctx, left, top, x, y, level, plazaTiles.has(k), map.seed || 'festival');
      } else {
        const openS = !isSolidFor(x, y, x, y + 1);
        const openN = !isSolidFor(x, y, x, y - 1);
        const openW = !isSolidFor(x, y, x - 1, y);
        const openE = !isSolidFor(x, y, x + 1, y);
        if (openS) {
          drawFestivalWallTile(bpaint, left, top, level, (x * 37 + y * 19) & 255, { openN, openW, openE });
        } else {
          const diagNW = !isSolidFor(x, y, x - 1, y - 1);
          const diagNE = !isSolidFor(x, y, x + 1, y - 1);
          drawFestivalWallRoof(bpaint, left, top, openN, openW, openE, diagNW, diagNE, aboveVertDoor.has(k));
        }
      }
    }
  }

  // Non-repeating 360-deg random-walker plaster wall cracks + floor cracks + FloorOvergrowth (9-10F)
  drawFestivalWallWear(bctx, map, level, isSolidFor);
  drawFestivalFloorWear(bctx, map, level, doors);

  context.imageSmoothingEnabled = false;
  context.drawImage(baseCanvas, 0, 0);
  const paint = (color, x, y, width, height) => {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  };
  paint.ctx = context;

  // Festival wall fixtures (lantern garlands, kohaku-maku bunting, posters, shoji windows, eaves lanterns)
  for (const dec of wallDecorations) {
    if (dec.sprite) context.drawImage(dec.sprite, dec.x * size, dec.y * size);
  }

  // Approved D-1 horizontal & vertical aged timber doors
  for (const d of doors) {
    drawFittedFestivalDoor(context, baseCanvas, d, doorsOpen);
  }

  // Combine stalls, yaguras, and props into ONE top-to-bottom Y-sorted depth list!
  const drawables = [];
  for (const yg of (yaguras || [])) {
    drawables.push({ sortY: yg.y + 1, x: yg.x, draw: () => drawFestivalYagura(paint, yg.x * size, yg.y * size, level, yg.collapsed) });
  }
  for (const st of (stalls || [])) {
    drawables.push({ sortY: st.y, x: st.x, draw: () => drawFestivalStall(paint, st.spec, st.x * size, st.y * size, level, st.broken) });
  }
  for (const prop of (looseProps || [])) {
    drawables.push({ sortY: prop.y, x: prop.x, draw: () => drawFestivalProp(paint, prop.kind, prop.x * size, prop.y * size, prop.span * size, level) });
  }
  drawables.sort((a, b) => a.sortY - b.sortY || a.x - b.x);
  for (const item of drawables) item.draw();

  // Upstairs & Downstairs
  const { upstairs, exit } = map;
  paint('#362e26', upstairs.x * 32 - 2, upstairs.y * 32 - 2, 36, 36);
  paint('#5ce6f5', upstairs.x * 32 - 2, upstairs.y * 32 - 2, 36, 2);
  if (stairsUp && stairsUp.complete && stairsUp.naturalWidth > 0) {
    context.drawImage(stairsUp, upstairs.x * 32, upstairs.y * 32, 32, 32);
  }
  paint('#362e26', exit.x * 32 - 2, exit.y * 32 - 2, 36, 36);
  paint('#e8b84a', exit.x * 32 - 2, exit.y * 32 - 2, 36, 2);
  if (stairsDown && stairsDown.complete && stairsDown.naturalWidth > 0) {
    context.drawImage(stairsDown, exit.x * 32, exit.y * 32, 32, 32);
  }
}
