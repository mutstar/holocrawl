// Each strip covers four cells. The wall atlas supplies the silhouette, coping and light.
const endingWallMaterials = {
  'family-bakery': ['#988574',p=>{
    p('#716256',0,22,128,10); p('#aa947b',0,21,128,2);
    for(const x of [5,39,69,102]) {p('#574d47',x,24,2,8);p('#8a7765',x+2,24,14,1);}
    p('#6c5750',0,28,128,1);
  }],
  'fubuki-er': ['#9baba0',p=>{
    p('#657e78',0,19,128,13); p('#b6b9a4',0,18,128,2);
    p('#475d59',0,23,128,4); p('#8c9a88',0,23,128,1);
    for(const x of [22,67,103]) p('#83958c',x,9,1,9);
    p('#605f54',74,23,8,2); p('#586e68',15,28,24,1);
  }],
  'okayu-garage': ['#737175',p=>{
    p('#514956',0,20,128,12); p('#93849a',0,20,128,2);
    for(const x of [4,36,68,100]) {p('#464249',x,7,2,24);p('#888686',x+2,7,1,12);}
    p('#635b59',51,24,9,2); p('#9d8973',56,23,3,1);
  }],
  'oozora-police': ['#7f898a',p=>{
    p('#384d5a',0,19,128,13); p('#a99c79',0,19,128,2);
    for(const x of [11,74]) {p('#616e72',x,8,1,11);p('#53616a',x+22,24,2,8);}
    p('#273b45',0,29,128,3); p('#8d9490',43,11,14,1);
  }],
  flood: ['#536f72', (p) => {
    if (typeof STAGE_FORGE_ENABLED !== 'undefined' && !STAGE_FORGE_ENABLED) {
      for (const x of [10,49,91]) {
        p('#3a5559',x,9,2,20); p('#728283',x+2,10,1,18);
        p('#788789',x-3,13,2,2); p('#738181',x-3,23,2,2);
      }
      p('#384f55',0,24,128,8); p('#65817c',0,24,128,2);
      p('#778f85',24,23,29,1); p('#536f6f',79,26,20,2);
      return;
    }
    // 16-bit bolted waterproof marine steel bulkheads with subtle waterline mineral stain
    const tones = ['#516d70','#577376','#4d686c','#557173'];
    for (let i = 0; i < 4; i++) {
      const bx = i * 32;
      p(tones[i], bx, 8, 32, 16);
      p('#6e898a', bx + 1, 9, 30, 1);
      p('#3c555a', bx, 16, 32, 1);
      p('#627e80', bx + 1, 17, 30, 1);
      // Vertical steel buttress rib + rivets
      const rx = bx + (i % 2 === 0 ? 10 : 18);
      p('#354d52', rx, 8, 3, 16);
      p('#758f8f', rx + 3, 9, 1, 14);
      for (const ry of [10, 14, 18, 21]) {
        p('#819a97', rx - 3, ry, 1, 1);
        p('#2f4449', rx - 2, ry + 1, 1, 1);
        p('#819a97', rx + 6, ry, 1, 1);
      }
      // Subtle weathering / damp drip
      p('#456165', bx + ((i * 11 + 4) % 24), 11 + (i % 3), 5, 2);
      p('#6a8584', bx + ((i * 7 + 15) % 22), 19, 6, 1);
    }
    // Heavy steel dado coping & damp mineral-stained lower plinth
    p('#2c4147', 0, 23, 128, 9);
    p('#6f8b86', 0, 23, 128, 1);
    p('#425d62', 0, 25, 128, 5);
    for (let x = 0; x < 128; x += 16) {
      p('#2c4147', x, 25, 1, 7);
      p('#5d7978', x + 1, 25, 14, 1);
      p('#334b51', x + 4, 28, 7, 2);
    }
    p('#7a948a', 20, 22, 18, 1);
    p('#7a948a', 82, 22, 22, 1);
  }],
  street: ['#926e57', (p) => {
    if (typeof STAGE_FORGE_ENABLED !== 'undefined' && !STAGE_FORGE_ENABLED) {
      for (const [y,offset] of [[9,3],[16,20],[24,7]]) {
        p('#5c5046',0,y,128,2);
        for (let x=offset; x<128; x+=32) {
          p('#635246',x,y+2,2,6); p('#aa8366',x+3,y+2,16,1);
        }
      }
      p('#776757',63,17,27,6); p('#807264',71,23,14,3);
      return;
    }
    // 16-bit staggered weathered studio brickwork with per-brick tonal depth & chipped plaster
    const brickTones = ['#946f58','#8c6752','#9c775d','#87634f','#97735b'];
    const rows = [[8, 0, 6], [14, 8, 6], [20, 4, 6], [26, 12, 6]];
    for (let r = 0; r < rows.length; r++) {
      const [y, off, h] = rows[r];
      p('#4e3f37', 0, y, 128, 1);
      for (let bx = -16 + off; bx < 128; bx += 16) {
        const idx = Math.abs(bx * 3 + r * 7) % brickTones.length;
        const x0 = Math.max(0, bx);
        const w = Math.min(128, bx + 16) - x0;
        if (w <= 0) continue;
        p(brickTones[idx], x0, y + 1, w, h - 1);
        if (bx >= 0) p('#54443b', bx, y + 1, 1, h - 1);
        if (w > 4) p('#b1896b', x0 + 2, y + 1, Math.min(9, w - 3), 1);
        if ((idx + r) % 3 === 0 && w > 5) p('#765745', x0 + 3, y + h - 2, w - 5, 1);
      }
    }
    // Subtle weathered mortar patch & plinth shadow
    p('#7b6c5c', 58, 15, 22, 6);
    p('#998874', 59, 15, 18, 1);
    p('#6b5e51', 64, 21, 14, 3);
    p('#4b3d35', 0, 30, 128, 2);
  }],
  live: ['#675461', (p) => {
    if (typeof STAGE_FORGE_ENABLED !== 'undefined' && !STAGE_FORGE_ENABLED) {
      for (let x=0; x<128; x+=16) {
        p('#4b414e',x,8,3,20); p('#796473',x+4,9,2,18);
        for(let y=13; y<23; y+=4) p('#584a57',x+9,y,3,1);
      }
      p('#3c3940',0,26,128,6); p('#957e66',0,26,128,2);
      return;
    }
    // 16-bit fluted plum-burgundy acoustic concert-hall paneling + brushed-brass crown & dado rails
    for (let x = 0; x < 128; x += 16) {
      const alt = (x / 16) % 2 === 0;
      p(alt ? '#685463' : '#63505e', x, 12, 16, 13);
      p('#443948', x, 12, 2, 13);
      p('#7f6878', x + 2, 12, 2, 13);
      p('#544454', x + 6, 12, 2, 13);
      p('#755f6f', x + 8, 12, 2, 13);
      p('#4f404f', x + 12, 12, 2, 13);
      // Subtle acoustic micro-perforations
      for (let y = 14; y <= 22; y += 4) p('#4b3d4c', x + 10, y, 2, 1);
    }
    // Crisp brushed-brass upper crown molding (y=10..11, inside front face so wall clearly separates from floor!)
    p('#bfa583', 0, 10, 128, 1);
    p('#382e3b', 0, 11, 128, 1);
    for (let x = 4; x < 128; x += 16) p('#d7be98', x, 10, 6, 1);
    // Brushed-brass dado rail & dark slate wainscot plinth
    p('#38343d', 0, 25, 128, 7);
    p('#b59a78', 0, 25, 128, 1);
    p('#856f59', 0, 26, 128, 1);
    for (let x = 0; x < 128; x += 32) {
      p('#2c2932', x, 27, 2, 5);
      p('#4b4652', x + 3, 28, 26, 2);
    }
  }],
  office: ['#959786', (p) => {
    p('#68756c',0,21,128,2); p('#606a63',0,23,128,9);
    for (const x of [18,78]) {
      p('#777e73',x,9,1,12); p('#adb09c',x+1,9,1,12);
    }
    p('#535b56',0,29,128,3); p('#7c7769',48,23,9,2);
  }],
  tower: ['#516173', (p) => {
    if (typeof STAGE_FORGE_ENABLED !== 'undefined' && !STAGE_FORGE_ENABLED) {
      p('#34424d',0,10,128,3); p('#879295',0,10,128,1);
      for(let x=0; x<128; x+=32) {
        for(let n=0; n<8; n++) {
          p('#35434f',x+2*n,13+n*2,4,3);
          p('#899297',x+2*n,12+n*2,3,2);
          p('#778790',x+28-2*n,12+n*2,3,2);
        }
      }
      p('#384651',0,28,128,4); p('#91999a',0,28,128,1);
      return;
    }
    // 16-bit riveted gunmetal RF tower steel truss bay with deep recessed backing & bolted plates
    p('#3f4e5e', 0, 11, 128, 17);
    for (let x = 0; x < 128; x += 32) {
      // Recessed backing steel panel & vertical gusset columns
      p('#475768', x + 3, 12, 26, 15);
      p('#2c3844', x, 11, 3, 17);
      p('#7f8d94', x + 2, 12, 1, 15);
      // Crossed diagonal steel girders with bright top edge & cast shadow
      for (let n = 0; n < 8; n++) {
        p('#2a3642', x + 3 + 2 * n, 14 + n * 2, 4, 2);
        p('#8b979c', x + 2 + 2 * n, 12 + n * 2, 3, 2);
        p('#5f707e', x + 3 + 2 * n, 13 + n * 2, 2, 1);
        p('#2a3642', x + 25 - 2 * n, 14 + n * 2, 4, 2);
        p('#7b8a93', x + 26 - 2 * n, 12 + n * 2, 3, 2);
      }
      // Center riveted gusset plate
      p('#2e3a46', x + 13, 17, 6, 5);
      p('#869398', x + 14, 18, 4, 3);
      p('#c0c6be', x + 15, 19, 2, 1);
    }
    // Heavy bolted top steel flange & bottom base beam
    p('#2e3b46', 0, 9, 128, 4);
    p('#959fa0', 0, 9, 128, 1);
    p('#6b7b86', 0, 10, 128, 2);
    p('#2e3b46', 0, 27, 128, 5);
    p('#949e9d', 0, 27, 128, 1);
    p('#5c6c79', 0, 28, 128, 3);
    for (let x = 4; x < 128; x += 16) {
      p('#b4bbb5', x, 10, 1, 1);
      p('#b4bbb5', x, 29, 1, 1);
    }
  }],
  garden: ['#547568', (p) => {
    for(let x=0; x<128; x+=32) {
      p('#76948b',x+2,10,28,2); p('#66867e',x+4,12,24,9);
      for(let n=0;n<5;n++) p('#8da99c',x+16-2*n,12+n,5,1);
      p('#3f554b',x,8,3,22); p('#919a80',x+1,8,1,20);
    }
    p('#3f5146',0,24,128,8); p('#8b9479',0,24,128,2);
  }],
  archive: ['#75716a', (p) => {
    for(const x of [6,70]) {
      p('#494a48',x,9,2,22); p('#989385',x+2,9,1,21);
      p('#484b49',x+9,13,23,9);
      for(const y of [14,17,20]) p('#8a897b',x+11,y,19,1);
      p('#b2a688',x+40,15,10,4); p('#786e5e',x+41,17,6,1);
    }
    p('#555551',0,27,128,5);
  }],
  mirror: ['#786776', (p) => {
    for(let x=0;x<128;x+=32) {
      p('#493e4c',x,10,2,20); p('#a08b93',x+2,11,1,17);
      p('#615260',x+5,14,23,12); p('#897482',x+6,15,21,10);
    }
    p('#50434e',0,27,128,5); p('#aa9179',0,27,128,1);
  }],
  rail: ['#726348', (p) => {
    p('#5c7649',0,8,128,8);
    for (let x=0;x<128;x+=8) {
      const drop=[2,5,0,3,6,1,4,2][(x/8)%8];
      p('#698253',x,13,8,drop+2); p('#846d4e',x+2,22+drop%3,4,3);
      p('#5c5140',x+4,27-drop,3,3);
    }
    for (let x=0;x<128;x+=32) p('#5d5640',x,16,1,15);
  }],
  'fan-mail': ['#94775e', (p) => {
    p('#6a5144',0,19,128,13);
    for (let x=0; x<128; x+=12) {
      p('#4e3f39',x,22,1,9); p('#80634e',x+1,22,1,8);
    }
    p('#674940',0,16,128,5); p('#a26354',0,16,128,3);
    for (const x of [11,83]) {
      p('#69584c',x,9,15,5); p('#c1ae8d',x+1,9,13,4);
      p('#897863',x+3,11,7,1);
    }
  }],
};

function createEndingWallArt(sprite, planes) {
  const strips = new Map(), tiles = new WeakMap();
  return function endingWallTile(id, base, mask, x) {
    const phase = x % 4;
    const key = id + phase;
    if (!tiles.has(base)) tiles.set(base, new Map());
    const variants = tiles.get(base);
    if (variants.has(key)) return variants.get(key);
    if (!strips.has(id)) {
      const [face, draw] = endingWallMaterials[id];
      const strip = sprite(128,32,ctx => {
        const p = (color,x,y,w,h) => { ctx.fillStyle=color; ctx.fillRect(x,y,w,h); };
        p(face,0,0,128,32);
        draw(p);
      });
      strips.set(id,strip.getContext('2d').getImageData(0,0,128,32).data);
    }
    const pattern = strips.get(id), front = planes[String(mask)];
    const tile = sprite(32,32,ctx => {
      ctx.drawImage(base,0,0);
      const image = ctx.getImageData(0,0,32,32), pixels=image.data;
      for(let i=0;i<1024;i++) {
        const at=i*4, row=i>>5;
        if (!pixels[at+3]) continue;
        if (front[i]==='1') {
          const sample=(row*128 + phase*32 + i%32)*4;
          const relief=(pixels[at+1]-(row>20?69:row===20?98:85))*.65;
          for(let c=0;c<3;c++) pixels[at+c]=pattern[sample+c]+relief;
        } else if (id==='fubuki-er') {
          // The atlas puts side walls and corner returns on the cap plane. Carry
          // the ward's enamel through that plane while retaining its moulded rim.
          const relief = pixels[at+1] - 26;
          pixels[at]   = 64 + relief * 1.48;
          pixels[at+1] = 84 + relief * 1.35;
          pixels[at+2] = 80 + relief * 1.28;
        } else if (id === 'live' && (typeof STAGE_FORGE_ENABLED === 'undefined' || STAGE_FORGE_ENABLED)) {
          // Give the concert hall's parapet rim crisp light warm-stone contrast against the plum carpet.
          if (pixels[at + 1] > 45) {
            const lift = pixels[at + 1] > 72 ? 22 : 12;
            pixels[at] = Math.min(255, pixels[at] + lift + 10);
            pixels[at + 1] = Math.min(255, pixels[at + 1] + lift + 3);
            pixels[at + 2] = Math.min(255, pixels[at + 2] + lift - 4);
          } else {
            pixels[at] = Math.max(0, pixels[at] - 6);
            pixels[at + 1] = Math.max(0, pixels[at + 1] - 7);
            pixels[at + 2] = Math.max(0, pixels[at + 2] - 5);
          }
        } else {
          // Tint exposed cap edges (including vertical returns), keeping the atlas shading.
          const tint=pixels[at+1]>45 ? .29 : .065;
          for(let c=0;c<3;c++) pixels[at+c]+=tint*(pattern[c]-80);
        }
      }
      ctx.putImageData(image,0,0);
    });
    variants.set(key,tile);
    return tile;
  };
}

const ENDING_WALL_PILASTERS = {
  tower:          { out:'#151a20', rim:'#495258', capTop:'#778288', capHi:'#a4aeb0', capMid:'#596670', capLo:'#333d45', lit:'#8c9aa2', mid:'#5a6974', body:'#465460', shd:'#2d3740', rivet:'#c4ccc8', plinth:'#7c8890' },
  live:           { out:'#1c151b', rim:'#6b5e58', capTop:'#9d8b79', capHi:'#d0b58d', capMid:'#7e6750', capLo:'#4b3b34', lit:'#9c7d89', mid:'#6f5565', body:'#594352', shd:'#362835', rivet:'#e0c492', plinth:'#b09574' },
  flood:          { out:'#121b1e', rim:'#465656', capTop:'#708480', capHi:'#9eb2aa', capMid:'#506866', capLo:'#2e4040', lit:'#7e9994', mid:'#4d6968', body:'#3c5556', shd:'#24383b', rivet:'#b8c8bc', plinth:'#6f8884' },
  street:         { out:'#1e1815', rim:'#5e5248', capTop:'#8c7b6a', capHi:'#beaa90', capMid:'#7a6756', capLo:'#4a3e34', lit:'#a6866a', mid:'#7a5e4a', body:'#634c3d', shd:'#3e3028', rivet:'#d0be9f', plinth:'#8f7964' },
  office:         { out:'#1b1e1b', rim:'#62665c', capTop:'#949888', capHi:'#b8bba8', capMid:'#687268', capLo:'#404842', lit:'#9ea290', mid:'#757d70', body:'#5c655c', shd:'#3b433e', rivet:'#cfd2c0', plinth:'#7d8578' },
  garden:         { out:'#181c19', rim:'#5c645a', capTop:'#8a9486', capHi:'#b2bca8', capMid:'#647062', capLo:'#3c463d', lit:'#8fa08c', mid:'#667765', body:'#4e5e4f', shd:'#323e34', rivet:'#c4ceb8', plinth:'#7a8878' },
  archive:        { out:'#1c1a16', rim:'#625a4c', capTop:'#90846e', capHi:'#b8aa8f', capMid:'#6d6454', capLo:'#443e34', lit:'#9a8e76', mid:'#736958', body:'#5a5244', shd:'#39342c', rivet:'#cfc3a8', plinth:'#857a66' },
  mirror:         { out:'#1b171b', rim:'#685c62', capTop:'#998890', capHi:'#c8b4ba', capMid:'#74626c', capLo:'#483c44', lit:'#a49098', mid:'#786670', body:'#60505a', shd:'#3d323a', rivet:'#d8c6ca', plinth:'#8d7a84' },
  rail:           { out:'#181b18', rim:'#5a6054', capTop:'#878e7c', capHi:'#b0b69f', capMid:'#626a5a', capLo:'#3c4238', lit:'#8e9682', mid:'#666f5d', body:'#4f5749', shd:'#32382f', rivet:'#c5cab4', plinth:'#78806e' },
  'fan-mail':     { out:'#1d1714', rim:'#655348', capTop:'#987d6b', capHi:'#c4a68e', capMid:'#745c4e', capLo:'#483830', lit:'#a68670', mid:'#7c6150', body:'#624c3e', shd:'#3d2f27', rivet:'#d6bca4', plinth:'#8e725e' },
  'family-bakery':{ out:'#1e1813', rim:'#6c5b49', capTop:'#a48c72', capHi:'#d0b896', capMid:'#7e6852', capLo:'#4e4032', lit:'#b29778', mid:'#866e56', body:'#6a5644', shd:'#42352a', rivet:'#e0caa6', plinth:'#988066' },
  'fubuki-er':    { out:'#141c1d', rim:'#4c6060', capTop:'#789492', capHi:'#a8c2be', capMid:'#56706e', capLo:'#334646', lit:'#84a29e', mid:'#5a7875', body:'#46605e', shd:'#2b3e3e', rivet:'#c2d6d0', plinth:'#708c88' },
  'okayu-garage': { out:'#19181c', rim:'#5c5860', capTop:'#8a8490', capHi:'#b4aeb8', capMid:'#64606b', capLo:'#3d3a42', lit:'#928c98', mid:'#6a6572', body:'#534f5a', shd:'#35323a', rivet:'#c8c2cc', plinth:'#7c7684' },
  'oozora-police':{ out:'#141a1f', rim:'#4c5860', capTop:'#788892', capHi:'#a4b4bc', capMid:'#556570', capLo:'#323d45', lit:'#8294a0', mid:'#586a76', body:'#44535e', shd:'#2a353e', rivet:'#becad0', plinth:'#70828c' },
};

function drawEndingWallPilaster(layer, id, px, py, thick = 8) {
  const pal = ENDING_WALL_PILASTERS[id] || ENDING_WALL_PILASTERS.tower;
  // Strictly flush y=6..31 structural column (zero protrusion into dark wall void above y=6)
  layer.fillStyle = pal.out;
  layer.fillRect(px, py + 6, thick, 26);
  layer.fillStyle = pal.rim;
  layer.fillRect(px + 1, py + 6, thick - 2, 1);
  layer.fillStyle = pal.capTop;
  layer.fillRect(px + 1, py + 7, thick - 2, 2);
  layer.fillStyle = pal.capLo;
  layer.fillRect(px + 1, py + 9, thick - 2, 1);
  layer.fillStyle = pal.capHi;
  layer.fillRect(px + 1, py + 10, thick - 2, 1);
  layer.fillStyle = pal.body;
  layer.fillRect(px + 1, py + 11, thick - 2, 17);
  layer.fillStyle = pal.lit;
  layer.fillRect(px + 1, py + 11, 1, 17);
  layer.fillStyle = pal.mid;
  layer.fillRect(px + 2, py + 11, Math.max(1, thick - 4), 17);
  layer.fillStyle = pal.shd;
  layer.fillRect(px + thick - 2, py + 11, 1, 17);
  for (const ry of [13, 19, 25]) {
    layer.fillStyle = pal.out;
    layer.fillRect(px + 2, py + ry, Math.min(2, thick - 4), 2);
    layer.fillStyle = pal.rivet;
    layer.fillRect(px + 2, py + ry, 1, 1);
  }
  layer.fillStyle = pal.plinth;
  layer.fillRect(px + 1, py + 28, thick - 2, 1);
  layer.fillStyle = pal.capMid;
  layer.fillRect(px + 1, py + 29, thick - 2, 2);
  layer.fillStyle = pal.out;
  layer.fillRect(px + 1, py + 31, thick - 2, 1);
}
