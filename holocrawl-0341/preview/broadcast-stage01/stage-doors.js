function createStageDoorArt(sprite) {
  const {frame, archTop, openingTop} = DoorFit159;
  const inset = (frame.canvasW - frame.w) / 2;

  function door(palette, paintLeaves, open = false) {
    return sprite(frame.canvasW, frame.h, ctx => {
      const paint = (color, x, y, width, height) => {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, width, height);
      };
      for (let column = 0; column < frame.w; column++) {
        const x = inset + column;
        const top = archTop(column);
        const opening = openingTop(column);
        const isOuter = column === 0 || column === frame.w - 1;
        if (!palette.continuousRim && isOuter) {
          paint('#111417', x, top, 1, frame.h - top);
          continue;
        }
        paint(palette.jamb, x, top, 1, frame.h - top);
        paint(palette.trim, x, top + 1, 1, Math.max(0, opening - top - 1));
        let rimHeight = 1;
        if (palette.continuousRim) {
          const outer = column < frame.w/2 ? column-1 : column+1;
          rimHeight = outer<0 || outer>=frame.w ? frame.h-top : Math.max(1,archTop(outer)-top+1);
        }
        paint(palette.edge, x, top, 1, rimHeight);
        if (!palette.continuousRim && column < frame.w / 2 && top + 1 < opening) {
          paint(palette.hi || palette.edge, x, top + 1, 1, 1);
        }
      }
      for (const x of [inset + 1, inset + frame.w - 2]) {
        paint(palette.trim, x, 12, 1, 19);
        if (!palette.continuousRim) {
          for (const y of [15, 25]) paint(palette.edge, x + (x < frame.canvasW / 2 ? 1 : -1), y, 1, 1);
        }
      }

      ctx.save();
      ctx.beginPath();
      for (let column = 4; column < frame.w - 4; column++) {
        const y = openingTop(column);
        ctx.rect(inset + column, y, 1, frame.h - y);
      }
      ctx.clip();
      if (open) ctx.clearRect(0, 0, frame.canvasW, frame.h);
      else paint(palette.plate, 6, 0, 20, frame.h);
      paintLeaves(paint);
      if (!open) {
        paint(palette.seam, 15, 2, 2, 29);
        paint(palette.trim, 6, frame.h - 1, 20, 1);
      }
      ctx.restore();
    });
  }

  // 3-4F Industrial Steel Equipment Door — 16-bit riveted double panels, louvered vents & warm brass pull bars
  const equipment = door(
    {edge: '#a89f8e', hi: '#c5bca8', trim: '#726b5e', jamb: '#45423b', plate: '#534f47', seam: '#1e1c19'},
    p => {
      for (const x of [7, 18]) {
        p('#252320', x, 7, 7, 21);
        p('#7c7566', x, 7, 7, 1);
        p('#5c574d', x + 1, 9, 5, 18);
        p('#6b655a', x + 1, 9, 1, 16);
        for (const y of [10, 13, 16]) {
          p('#282622', x + 1, y, 5, 1);
          p('#8d8676', x + 1, y + 1, 5, 1);
        }
        p('#9e9582', x + 1, 25, 1, 1);
        p('#9e9582', x + 5, 25, 1, 1);
      }
      p('#23211e', 11, 19, 4, 5);
      p('#b89a64', 12, 20, 3, 2);
      p('#e2c891', 12, 20, 2, 1);
      p('#23211e', 17, 19, 4, 5);
      p('#b89a64', 17, 20, 3, 2);
      p('#e2c891', 18, 20, 2, 1);
    }
  );

  // 5F Heavy Underground Freight Blast Door — 16-bit riveted armor ribs + crisp yellow-black hazard stripe band
  const dock = door(
    {edge: '#bab6a4', hi: '#d6d2be', trim: '#7c7b6e', jamb: '#43443d', plate: '#54554d', seam: '#1a1d1c'},
    p => {
      for (const y of [7, 12, 24, 28]) {
        p('#2c2f2b', 6, y, 20, 1);
        p('#77786a', 6, y + 1, 20, 1);
      }
      p('#232624', 6, 15, 20, 8);
      for (const x of [6, 17]) {
        p('#c4a454', x, 16, 9, 6);
        p('#e6c978', x, 16, 9, 1);
        for (const offset of [2, 7]) for (let row = 0; row < 6; row++) {
          const left = x + offset - row;
          p('#2e2d24', Math.max(x, left), 16 + row, left < x ? 1 : 2, 1);
        }
        p('#c7c3b2', x + 2, 26, 1, 1);
        p('#c7c3b2', x + 6, 26, 1, 1);
      }
      p('#262825', 12, 22, 3, 4);
      p('#a8a694', 13, 22, 1, 3);
      p('#262825', 17, 22, 3, 4);
      p('#a8a694', 18, 22, 1, 3);
    }
  );

  // 16-bit clinical enamel hospital inpatient ward swinging doors (closed & open)
  const enamel = {edge:'#bfd0c3', trim:'#8ca496', jamb:'#435b57', plate:'#9cb3a7', seam:'#344b48', continuousRim:true};
  const ward = door(enamel, p => {
    for(const x of [7,18]) {
      p('#364d4b', x, 8, 7, 10);
      p('#8ec3cf', x + 1, 9, 5, 8);
      p('#c7ebf2', x + 1, 9, 3, 2);
      p('#d9f5fa', x + 1, 11, 2, 3);
      p('#6c9eab', x + 4, 14, 2, 3);
      p('#47625e', x, 22, 7, 6);
      p('#ced4c2', x, 22, 7, 1);
      p('#7b968e', x + 1, 23, 5, 4);
    }
    p('#394c48', 11, 18, 3, 4); p('#e2d9b8', 12, 19, 2, 2);
    p('#394c48', 18, 18, 3, 4); p('#e2d9b8', 18, 19, 2, 2);
  });
  const wardOpen = door(enamel, p => {
    for(const x of [6,23]) {
      p('#364d4b', x, 7, 3, 25);
      p(enamel.plate, x + 1, 7, 2, 25);
      p('#8ec3cf', x + 1, 9, 1, 9);
      p('#ced4c2', x, 22, 3, 2);
    }
  }, true);
  return {equipment, dock, ward, wardOpen};
}
