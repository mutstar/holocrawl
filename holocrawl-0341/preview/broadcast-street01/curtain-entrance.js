function createCurtainEntrance(art, forgeMap) {
  const {frame, archTop} = DoorFit159;
  const tile = frame.canvasW;
  const inset = (tile - frame.w) / 2;
  const width = 2 * (tile - inset);
  const center = tile * 2;
  const threshold = tile + frame.h - 1;

  if (forgeMap && forgeMap.curtain_entrance) {
    const img = forgeMap.curtain_entrance;
    return art.sprite(tile * 4, tile * 2, ctx => {
      const dx = Math.round((tile * 4 - img.naturalWidth) / 2);
      const dy = tile * 2 - img.naturalHeight;
      ctx.drawImage(img, dx, dy);
      // Subtle dim backstage wall-sconce warmth on the left/right outer pilasters
      const sconceInset = 4.5;
      const gy = dy + Math.round(img.naturalHeight * 0.49) + 0.5;
      for (const gx of [dx + sconceInset, dx + img.naturalWidth - sconceInset - 0.5]) {
        if (typeof HoloPixelLight !== 'undefined') {
          HoloPixelLight.drawGlow(ctx, gx, gy, 9, 9, ['rgba(235, 182, 108, 0.24)', 'rgba(210, 152, 84, 0.08)']);
        } else {
          const g = ctx.createRadialGradient(gx, gy, 1, gx, gy, 9);
          g.addColorStop(0, 'rgba(235, 182, 108, 0.24)');
          g.addColorStop(0.5, 'rgba(210, 152, 84, 0.08)');
          g.addColorStop(1, 'rgba(210, 152, 84, 0)');
          ctx.fillStyle = g;
          ctx.fillRect(Math.max(0, Math.floor(gx - 9)), Math.max(0, Math.floor(gy - 9)), 18, 18);
        }
      }
    });
  }

  return art.sprite(tile * 4, tile * 2, ctx => {
    const p = (color, x, y, w, h) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    };

    // Grand DCSS theatre proscenium arch leading from 14F Broadcast Street into Curtain Call (Depths)
    for (let column = 0; column < width; column++) {
      const x = tile + inset + column;
      const top = tile + archTop(Math.round(column * (frame.w - 1) / (width - 1)));
      const opening = top + 4;
      const edge = Math.min(column, width - 1 - column);
      // 1px dark ink arch outline
      p('#0d0a12', x, top - 1, 1, 2);
      if (column === 0 || column === width - 1) {
        p('#0d0a12', x, top, 1, threshold - top + 1);
        continue;
      }
      // Rich gilded brass proscenium molding
      p('#f2d085', x, top + 1, 1, 1);
      p('#b88946', x, top + 2, 1, 1);
      p('#6e4c28', x, top + 3, 1, 1);
      if (edge < 4) {
        const col = edge === 1 ? '#e3bd74' : edge === 2 ? '#9c713c' : '#4a3320';
        p(col, x, opening, 1, threshold - opening);
      } else {
        // Warm recessed backstage depth glowing behind parted curtains
        p('#18111e', x, opening, 1, threshold - opening);
        p('#2d1c2e', x, opening + 8, 1, Math.max(0, threshold - opening - 8));
        // Lush 4-tone pleated crimson-burgundy velvet curtains parting from center
        const fold = ['#3b1526', '#6e233a', '#99364f', '#bd4e66', '#541b30'][edge % 5];
        const end = Math.min(threshold - 2, tile + 37 - edge);
        if (edge < 21) {
          p(fold, x, opening, 1, Math.max(0, end - opening));
          // Gold hem piping along inner curve
          if (end > opening && edge >= 13) p('#e6bd6c', x, end - 1, 1, 1);
        }
        // Golden velvet tieback tassel cords
        if (edge >= 16 && edge <= 20) {
          p('#0d0a12', x, tile + 15 + (edge % 2), 1, 4);
          p('#f2cb72', x, tile + 16 + (edge % 2), 1, 2);
        }
      }
    }

    // Glowing amber backstage threshold steps inviting descent into Curtain Call
    p('#0d0a12', tile + inset, threshold, width, 1);
    const steps = [
      [47, 8, '#6e4c30', '#38251a'],
      [51, 11, '#9c6e40', '#4f3522'],
      [55, 14, '#cc9554', '#694629'],
      [59, 17, '#f5cb7d', '#8c6036'],
    ];
    for (const [y, halfWidth, hiCol, shCol] of steps) {
      p('#0d0a12', center - halfWidth - 1, y - 1, halfWidth * 2 + 2, 4);
      p(shCol, center - halfWidth, y + 1, halfWidth * 2, 2);
      p(hiCol, center - halfWidth, y, halfWidth * 2, 1);
    }

    // Twin ornate brass wall sconces with warm amber lantern glow halos
    for (const x of [22, 105]) {
      p('#ffbe6622', x - 8, 37, 17, 19);
      p('#0d0a12', x - 4, 40, 9, 16);
      p('#7d5832', x - 3, 41, 7, 14);
      p('#e3bd74', x - 2, 42, 5, 1);
      p('#d9843b', x - 2, 43, 5, 8);
      p('#ffd980', x - 1, 44, 3, 6);
      p('#fff8d6', x, 45, 1, 3);
      p('#e3bd74', x - 2, 52, 5, 2);
      p('#9c713c', x - 1, 54, 3, 1);
    }

    // Ornate gilded marquee crest header above the arch with glowing ruby-gold star emblem
    p('#0d0a12', center - 16, 20, 32, 12);
    p('#c79648', center - 15, 21, 30, 10);
    p('#fae092', center - 14, 21, 28, 1);
    p('#6e4c28', center - 14, 30, 28, 1);
    p('#2b1829', center - 13, 23, 26, 6);
    // Flanking decorative gold bars + luminous star crest in center
    p('#d9a854', center - 11, 25, 6, 2);
    p('#d9a854', center + 5, 25, 6, 2);
    p('#f06896', center - 3, 25, 6, 2);
    p('#fff2b8', center - 2, 24, 4, 4);
    p('#ffffff', center - 1, 25, 2, 2);
  });
}
