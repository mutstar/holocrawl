function createStageEntrance(art, forgeMap) {
  if (forgeMap && forgeMap.stage_entrance) {
    const img = forgeMap.stage_entrance;
    return art.sprite(32, 32, ctx => {
      const dx = Math.floor((32 - img.naturalWidth) / 2);
      const dy = Math.floor((32 - img.naturalHeight) / 2);
      // Soft recessed curb shadow + subtle mint-aqua understage beacon halo
      ctx.fillStyle = 'rgba(10, 14, 19, 0.48)';
      ctx.fillRect(Math.max(0, dx - 1), Math.max(0, dy + 1), Math.min(32, img.naturalWidth + 2), Math.min(32 - dy, img.naturalHeight + 1));
      if (typeof HoloPixelLight !== 'undefined') {
        HoloPixelLight.drawGlow(ctx, 16, dy + 4, 10, 10, ['rgba(110, 240, 215, 0.24)'], { clipRect: [4, 0, 24, 14] });
      } else {
        const g = ctx.createRadialGradient(16, dy + 4, 1, 16, dy + 4, 10);
        g.addColorStop(0, 'rgba(110, 240, 215, 0.24)');
        g.addColorStop(1, 'rgba(110, 240, 215, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(4, 0, 24, 14);
      }
      ctx.drawImage(img, dx, dy);
    });
  }
  // 32x32 DCSS-grade sunken industrial stairwell into Broadcast Understage (Lair hub)
  return art.sprite(32, 32, ctx => {
    const p = (color, x, y, w, h) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    };

    // Bold 1px dark DCSS outer silhouette frame
    p('#0c1015', 1, 1, 30, 30);
    // Brushed steel concrete curb collar (top-left lit)
    p('#5c707d', 2, 2, 28, 28);
    p('#a8bcc9', 2, 2, 28, 2);
    p('#dce8f0', 3, 2, 16, 1);
    p('#32404a', 2, 28, 28, 2);
    p('#3a4a54', 28, 2, 2, 28);

    // Deep sunken underground stairwell shaft
    p('#0b1014', 6, 6, 20, 22);
    p('#11181f', 7, 7, 18, 10);

    // High-contrast stepped metal treads descending into understage glow
    const treads = [
      ['#24323b', '#10171d'],
      ['#364954', '#172129'],
      ['#4a6270', '#1e2b34'],
      ['#64808f', '#273742'],
      ['#85a1b0', '#334652'],
    ];
    for (let step = 0; step < 5; step++) {
      const x = 10 - step;
      const y = 12 + step * 3;
      const w = 32 - 2 * x;
      p(treads[step][0], x, y, w, 2);
      if (step >= 2) p('#b5cad6', x + 1, y, w - 2, 1);
      p(treads[step][1], x, y + 2, w, 1);
    }

    // Flanking industrial steel handrails with crisp yellow-black safety caution stripes!
    for (const x of [3, 26]) {
      p('#0c1015', x - 1, 6, 5, 22);
      p('#475a66', x, 7, 3, 20);
      p('#9fb4c2', x + 1, 7, 1, 14);
      // Alternating hazard stripes near stair entry
      p('#e8b84a', x, 21, 3, 2);
      p('#151a20', x, 23, 3, 2);
      p('#e8b84a', x, 25, 3, 2);
    }

    // Glowing aqua-mint STAGE B1 header strip light at top rim
    p('#0c1015', 10, 3, 12, 4);
    p('#2c7d78', 11, 4, 10, 2);
    p('#7cf2d8', 12, 4, 8, 2);
    p('#e6fff8', 14, 4, 4, 1);
    // Bottom metallic threshold lip
    p('#9db2bf', 6, 27, 20, 1);
  });
}
