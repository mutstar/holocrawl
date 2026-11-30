const view=document.querySelector('canvas'),layer=document.createElement('canvas');
const paint=layer.getContext('2d'),screen=view.getContext('2d');
const tile=32,colors=['#eeb2d4','#88d5df','#c2b2f3','#e5c38f','#9cbbe4'];
const stairs=['up','down'].map(dir=>{const im=new Image();im.src='../city-random15/assets/crawl-stairs-'+dir+'-mirrored32.png';return im;});
let map,level=1,crop,glints=[],blink=0;
function box(ink,x,y,w,h){paint.fillStyle=ink;paint.fillRect(x,y,w,h);}
function line(ink,x,y,ex,ey,size=1){
  const steps=Math.max(Math.abs(ex-x),Math.abs(ey-y),1);
  for(let i=0;i<=steps;i++)box(ink,Math.round(x+(ex-x)*i/steps),Math.round(y+(ey-y)*i/steps),size,size);
}
function disc(ink,x,y,r){
  for(let dy=-r;dy<=r;dy++){const dx=Math.floor(Math.sqrt(r*r-dy*dy));box(ink,x-dx,y+dy,dx*2+1,1);}
}
function dust(x,y,v){
  for(let i=0;i<6;i++){
    const dx=(v+7*i)%24,dy=(v*3+11*i)%18;
    box(['#8e777f','#77798b','#9e8976'][i%3],x+dx,y+dy,2+i%3,1);
    if(i%2===0)box('#514758',x+dx+1,y+dy+1,2,1);
  }
}
let deck;
function isRunway(x,y){
  return x>=0 && y>=0 && x<map.w && y<map.h && deck.has(y*map.w+x);
}
const rims=[[122,211,220],[219,152,193],[225,185,128]];
function stripColor(x,y){
  const pos=(x+y*.68)/15,band=Math.floor(pos);
  const a=rims[band%3],b=rims[(band+1)%3],t=Math.max(0,(pos-band-.7)/.3);
  return 'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')+')';
}
function runwayArt(x,y,v){
  const px=x*tile,py=y*tile;
  const sides=[!isRunway(x,y-1),!isRunway(x+1,y),!isRunway(x,y+1),!isRunway(x-1,y)];
  const exposed=[0,1,2,3].filter(i=>sides[i]);
  const wear=v%100<(level===2?20:15);
  const pattern=wear?Math.floor(v/100)%3:-1;
  const broken=pattern===0 && exposed.length?exposed[Math.floor(v/300)%exposed.length]:-1;
  box('#252d3a',px,py,32,32);
  // Reflected bands run in world coordinates, uninterrupted across tile joins.
  for(let j=0;j<32;j++){
    const offset=(px+2*(py+j))%221;
    for(const [start,w,ink] of [[14,12,'#293240'],[26,6,'#2c3542'],[32,17,'#28303e']]){
      const left=(start-offset+221)%221;
      if(left<32)box(ink,px+left,py+j,Math.min(w,32-left),1);
      const overlap=left+w-221;
      if(overlap>0)box(ink,px,py+j,Math.min(32,overlap),1);
    }
  }
  if((x+3*Math.floor(y/2))%7===0)box('#232b37',px+16,py,1,32);
  const u=5+Math.floor(v/47)%7,w=10+v%6;
  if(pattern===1 || (pattern===0 && broken===-1)){
    const top=7+Math.floor(v/23)%7;
    box('#515361',px+u-1,py+top-1,w+2,10);box('#141925',px+u,py+top,w,8);
    line('#4a4856',px+u+1,py+top+6,px+u+w-3,py+top+1);
    line('#9f7866',px+u+2,py+top+2,px+u+6,py+top+5);
    line('#665d72',px+u+6,py+top+5,px+u+w-2,py+top+3);
  }else if(pattern===2){
    const top=6+v%7,dir=v%2?1:-1,ax=px+(dir>0?6:25);
    line('#141a27',ax,py+top,ax+dir*u,py+top+4);
    line('#151b28',ax+dir*u,py+top+4,ax+dir*(u+4),py+top+11);
    box('#58606b',ax+dir*u,py+top+5,2,1);dust(px+2,py+8,v);
  }
  const tint=stripColor(x,y);
  for(const side of exposed){
    // Local x follows the rim, local y runs inward from the exposed side.
    paint.save();paint.translate(px+[0,32,32,0][side],py+[0,0,32,32][side]);paint.rotate(side*Math.PI/2);
    const lip=side===2?5:3;
    box('#141824',0,0,32,lip+1);box('#444553',0,1,32,lip-1);
    box('#535d6a',0,lip,32,1);box(tint,0,lip-1,32,1);
    if(side===broken){
      const start=6+v%9;
      box('#2a2c35',start,lip-1,w,1);box('#736968',start+1,lip,2,1);
      box('#242632',start+4,lip-2,3,3);
    }
    if((x+y+side)%3===0){
      box('#5b5d68',2,lip+1,5,2);box('#e3d9bf',3,lip+1,3,1);
    }
    paint.restore();
  }
}
function floorArt(x,y,v){
  const px=x*tile,py=y*tile;
  if(isRunway(x,y)){runwayArt(x,y,v);return;}
  box(v%2?'#2a273a':'#2d293d',px,py,32,32);
  box('#302e41',px+2,py+30,28,1);
  if(v%9===0)dust(px+3,py+9,v);
  else if(v%(level===2?12:26)===1){
    line('#171926',px+2,py+25,px+13,py+19,2);line('#493e50',px+13,py+19,px+22,py+22);
    box('#a88b79',px+23,py+21,2,1);
  }
  if(isRunway(x,y-1)){box('#191a26',px,py,32,3);box('#23212f',px,py+3,32,2);}
  if(isRunway(x-1,y)){box('#1e1e2b',px,py,2,32);}
}
function wallArt(x,y,v){
  const px=x*tile,py=y*tile;
  box('#141322',px,py,32,32);
  if(y===map.h-1||map.cells[(y+1)*map.w+x]===StreetGen.WALL)return;
  const decor=map.wallDecor.get(y*map.w+x);
  for(const row of [4,12]){
    box('#2b283c',px,py+row+3,32,2);
    for(let i=0;i<4;i++){
      const dx=i*8+1;
      box('#333046',px+dx,py+row,5,3);box('#242333',px+dx+1,py+row+2,4,2);
      const ink=colors[(i+v+row)%5],gx=px+dx+2,gy=py+row-2-(i+v)%2;
      box('#403851',gx-1,gy,4,3);box(ink,gx,gy,1,3);
      if(!decor && (i+v)%7===0)glints.push({x:gx,y:gy,ink,phase:v%5});
    }
  }
  box('#656072',px,py+23,32,2);box('#343446',px+1,py+25,2,7);box('#494455',px+21,py+25,2,7);
  if(decor==='monitor'){
    box('#676071',px+1,py+4,30,15);box('#222134',px+2,py+6,28,12);
    box('#48405d',px+4,py+8,23,2);box('#655569',px+5,py+12,10,1);
    line('#9a849c',px+18,py+5,px+14,py+10);line('#151523',px+14,py+10,px+20,py+16,2);
  }else if(decor==='banner'){
    const tint=colors[v%3===2?3:v%3];
    line('#92838a',px+2,py+3,px+28,py+6);
    for(let i=0;i<25;i++){
      const top=4+Math.floor(i/9),hem=12+(i*7+v)%4-(i>16?(i%5)*2:0);
      box(['#474458','#59485d','#494658'][Math.floor(i/4)%3],px+3+i,py+top,1,hem);
      box(tint,px+3+i,py+top+3+Math.abs(i%12-6),1,2);
    }
  }else if(decor==='array'){
    box('#8a7c82',px+6,py+1,20,2);
    for(let i=0;i<3;i++){
      const bx=px+7+i,by=py+3+i*5;
      box('#1b1c29',bx,by,17,6);box('#666574',bx+1,by,15,1);
      for(let j=0;j<5;j++)box('#444654',bx+2+3*j,by+2,2,2);
      box(i===v%4?'#302a37':'#9f94aa',bx+14,by+3,2,1);
    }
  }else if(decor==='sign'){
    box('#252732',px+3,py+6,26,12);box('#767780',px+4,py+6,24,1);
    box('#375550',px+5,py+8,22,8);box('#91ba9d',px+7,py+9,5,6);
    box('#3a5854',px+8,py+10,2,5);
    line('#adc5a8',px+15,py+12,px+23,py+12);
    line('#adc5a8',px+20,py+9,px+23,py+12);line('#adc5a8',px+23,py+12,px+20,py+15);
  }
}
function seats(x,y,v,count){
  const margin=count%2?8:0;
  for(let i=0;i<count;i++){
    const bx=x+margin+16*i,by=y+5,lean=i===0 && v%4===0?3:0;
    for(const dx of [3,11]){
      box('#33323e',bx+dx,by+15,2,8);box('#a398a0',bx+dx,by+18,1,4);
    }
    for(let r=0;r<10;r++){
      const shift=Math.round(lean*(1-r/9));
      box(r===0?'#9f909e':r===9?'#352e3d':v%2?'#72556b':'#50657a',bx+2+shift,by+r,11,1);
    }
    box('#8b788a',bx+3+lean,by+2,8,1);
    box('#403544',bx+2,by+11,12,6);box('#907586',bx+2,by+12,12,3);
    box('#5f4e61',bx+2,by+15,12,2);
    for(const dx of [0,13]){
      box('#645e6a',bx+dx+1,by+10,1,6);box('#ada2a8',bx+dx,by+10,2,1);
    }
    if(i===count-1 && v%3!==1){
      line('#504855',bx+4,by+15,bx+10,by+10,2);
      line(v%3===0?'#c3d6da':'#817684',bx+6,by+13,bx+10,by+9);
    }
  }
}
function barrier(x,y,v){
  const bent=v%3===0?4:0;
  for(const dx of [3,26]){
    box('#252532',x+dx-2,y+25,7,2);box('#847b82',x+dx-1,y+24,5,1);
    box('#666775',x+dx,y+10,2,15);
  }
  for(let dx=5;dx<27;dx+=3){
    const dip=dx>14?bent:0;
    line('#595969',x+dx,y+11+dip,x+dx-2,y+20);
    box('#87828a',x+dx,y+12+dip,1,3);
  }
  for(const [dy,ink] of [[9,'#b0a5a8'],[10,'#686775'],[21,'#766e79']]){
    line(ink,x+2,y+dy,x+14,y+dy);line(ink,x+14,y+dy,x+28,y+dy+(dy===21?0:bent));
  }
  box('#b49877',x+5,y+9,4,2);
}
function mixer(x,y){
  box('#585564',x+3,y+18,2,9);box('#555261',x+26,y+18,2,9);
  box('#222330',x+1,y+8,30,15);box('#716b79',x+2,y+8,28,1);
  box('#444252',x+3,y+10,26,11);box('#222633',x+4,y+10,10,5);
  for(let i=0;i<4;i++)box(i===3?'#be9773':'#7faaa3',x+5+2*i,y+12-i%2,1,2+i%2);
  for(let i=0;i<6;i++){
    const bx=x+5+i*4;
    box('#252736',bx,y+15,1,5);box(i%3?'#c4b6b6':'#a7c1c9',bx-1,y+15+i%4,3,1);
    if(i>=3)box(i%2?'#96a9b2':'#bc889d',bx,y+11,2,2);
  }
  box('#8b808a',x+2,y+21,28,1);
}
function cableCase(x,y){
  box('#363847',x+2,y+9,19,15);box('#646170',x+2,y+8,19,3);
  box('#969099',x+2,y+11,19,1);box('#292a37',x+7,y+14,8,4);box('#aaa1a2',x+8,y+14,6,1);
  for(const dx of [3,18]){box('#ac9889',x+dx,y+9,2,3);box('#8e827e',x+dx,y+21,2,3);box('#262634',x+dx,y+24,2,2);}
  for(let i=0;i<3;i++){
    const bx=x+19+i,by=y+19+i*2;
    line('#171b26',bx-2,by+2,bx+1,by-2,2);box('#66606b',bx+1,by-2,6,1);
    line('#35323e',bx+7,by-1,bx+9,by+2,2);box('#211e2a',bx,by+3,9,2);
  }
  box('#b09276',x+28,y+26,3,1);
}
const arenaFurniture={seats,rail:barrier,console:mixer,'cable-case':cableCase};
function fixture(p){
  const x=p.x*tile,y=p.y*tile;
  box('#222030',x+1,y+26,30,4);
  const draw=arenaFurniture[p.kind];
  if(draw){draw(x,y,p.variant,p.count);return;}
  if(p.kind==='speaker'){
    for(let j=0;j<2;j++){
      const dx=x+6+j*2,dy=y+15-j*13;
      box('#161b29',dx,dy,18,14);box('#636077',dx+1,dy,15,2);
      box('#37384b',dx+2,dy+2,14,10);disc('#202533',dx+9,dy+7,5);
      disc('#49485a',dx+9,dy+7,3);disc('#232534',dx+9,dy+7,2);
      box('#998289',dx+2,dy+11,2,1);
    }
    line('#af8574',x+21,y+4,x+16,y+12);line('#745c66',x+7,y+27,x+2,y+30);
  }else{
    for(const shift of [0,5]){
      line('#777486',x+1,y+21+shift,x+15,y+11+shift,2);
      line('#555265',x+19,y+13+shift,x+29,y+19+shift,2);
    }
    for(let i=0;i<3;i++)line('#b4a3a0',x+2+i*4,y+24-i*3,x+6+i*4,y+16-i*3);
    line('#bea183',x+15,y+11,x+18,y+8);box('#b59a8d',x+23,y+20,3,2);
  }
}
function mainStage(){
  const cx=Encore.core.x*tile+16,cy=Encore.core.y*tile+16;
  // Concentric bands and radial floor lights emphasize the circular platform at map scale.
  for(const [r,c] of [[277,'#51445e'],[271,'#29263b'],[256,'#42374f'],[250,'#343043'],[175,'#514159'],[171,'#383245']])disc(c,cx,cy,r);
  for(let i=0;i<84;i++){
    const a=i*Math.PI/42,dx=Math.cos(a),dy=Math.sin(a);
    box(i%9<2?'#5c536a':colors[i%5],cx+Math.round(dx*265),cy+Math.round(dy*265),4,2);
    if(i%7===0)line('#52465b',cx+Math.round(dx*242),cy+Math.round(dy*242),cx+Math.round(dx*172),cy+Math.round(dy*172),2);
  }
  // Crossing followspots fade into the platform; individual LED segments have gone dark.
  paint.save();
  for(const [side,rgb] of [[-1,'135,196,218'],[1,'211,145,203']]){
    const lampX=cx+side*126,lampY=cy-106;
    const wash=paint.createLinearGradient(lampX,lampY,cx,cy+65);
    wash.addColorStop(0,'rgba('+rgb+',.26)');wash.addColorStop(1,'rgba('+rgb+',0)');
    paint.fillStyle=wash;paint.beginPath();paint.moveTo(lampX-3,lampY);paint.lineTo(lampX+3,lampY);
    paint.lineTo(cx+64,cy+67);paint.lineTo(cx-64,cy+67);paint.fill();
    box('#242434',lampX-6,lampY-5,13,8);box(side<0?colors[1]:colors[0],lampX-4,lampY+2,9,2);
    for(let i=0;i<27;i++){
      const a=(i+2)*Math.PI/31,dx=Math.round(Math.cos(a)*78),dy=Math.round(Math.sin(a)*29);
      box(i%8<2?'#554c64':colors[(i>>2)%5],cx+dx,cy+37+side*dy,3,1);
    }
  }
  paint.restore();
  // Broken LED arch immediately behind the core, including exposed dark modules.
  for(let i=0;i<=68;i++){
    const a=Math.PI+i*Math.PI/68,dx=Math.round(Math.cos(a)*108),dy=Math.round(Math.sin(a)*60);
    if(i>=42&&i<=46)continue;
    box('#242431',cx+dx-3,cy+dy-16,8,13);box('#746781',cx+dx-2,cy+dy-17,7,2);
    box(i%11===0?'#4f455b':colors[Math.floor(i/5)%5],cx+dx-1,cy+dy-13,4,5);
  }
  line('#a08480',cx+27,cy-73,cx+43,cy-54);line('#796771',cx+43,cy-54,cx+48,cy-66);
  for(const [r,c] of [[42,'#514356'],[34,'#64526b'],[26,'#796784'],[20,'#a589a1'],[15,'#d0acbc']])disc(c,cx,cy,r);
  disc('#665b85',cx,cy,12);disc('#9c9acc',cx,cy-1,10);disc('#c4d5e4',cx-2,cy-3,7);
  disc('#fff0d4',cx-3,cy-5,3);box('#fff4e3',cx-18,cy-4,35,1);box('#f5e6e6',cx-3,cy-18,1,27);
}
function domeStands(){
  const {x,y}=Encore.core,cx=(x+.5)*tile,cy=(y+.5)*tile;
  const inner=10*tile,depth=39,outer=inner+4*depth,turn=2*Math.PI;
  const walls=new Path2D();
  function backing(tx,ty){
    const k=ty*map.w+tx;
    return map.cells[k]===StreetGen.WALL && map.cells[k+map.w]===StreetGen.WALL;
  }
  // Keep the existing front-facing rail tiles as the fascia below the stands.
  for(let ty=y-15;ty<=y+15;ty++)for(let tx=x-15;tx<=x+15;tx++){
    if(backing(tx,ty))walls.rect(tx*tile,ty*tile,tile,tile);
  }
  paint.save();paint.clip(walls);paint.translate(cx,cy);
  const treads=['#363043','#302b3d','#292638','#211f30'];
  const lips=['#615269','#51475d','#423a51','#332e41'];
  const backs=['#766279','#66586f','#51475f','#393347'];
  const cushions=['#534556','#493e51','#393246','#2b2739'];
  const rng=StreetGen.random(map.seed+':dome-seats');
  function arc(r,ink,w,start=0,end=turn){
    paint.beginPath();paint.arc(0,0,r,start,end);paint.strokeStyle=ink;paint.lineWidth=w;paint.stroke();
  }
  for(let tier=0;tier<4;tier++){
    const base=inner+tier*depth;
    arc(base+depth/2,treads[tier],depth);
    arc(base+2,'#1a1726',4);arc(base+5,lips[tier],2);
    for(let row=0;row<2;row++){
      const r=base+14+row*15, count=Math.round(turn*r/16);
      for(let i=0;i<count;i++){
        const a=turn*(i+.5*row)/count,aisle=Math.abs(Math.sin((a+.22)*3))*r/3;
        if(aisle<13)continue;
        const ruined=(tier===1 && a>3.93 && a<4.14)||(tier>=2 && a>.92 && a<1.21);
        if(ruined && i%3!==0)continue;
        const sx=Math.round(Math.cos(a)*r),sy=Math.round(Math.sin(a)*r);
        paint.save();paint.translate(sx,sy);paint.rotate(a+Math.PI/2+(ruined?.18:0));
        // Local +y faces the orb; upholstery, back and seat pan read in silhouette.
        box('#1c1928',-6,-5,13,10);
        box(ruined?'#37313f':backs[tier],-6,-5,12,3);
        box(cushions[tier],-5,-2,10,4);box(ruined?'#2c2835':backs[tier],-5,2,10,1);
        box('#282434',-7,-1,2,5);box('#282434',5,-1,2,5);paint.restore();
        if(!ruined && rng()<.055){
          const gx=cx+sx,gy=cy+sy-1;
          if(!backing(Math.floor(gx/tile),Math.floor(gy/tile)) ||
             !backing(Math.floor(gx/tile),Math.floor((gy+2)/tile)))continue;
          const ink=['#b19ab7','#89abb3','#baa38a','#93859e'][i%4];
          box(ink,sx,sy-1,1,3);
          glints.push({x:gx,y:gy,ink,phase:i%5});
        }
      }
    }
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3-.22;
      for(let step=0;step<4;step++){
        const r=base+step*9+5;
        arc(r,lips[tier],1,a-9/r,a+9/r);
      }
    }
  }
  const fade=paint.createRadialGradient(0,0,outer-34,0,0,outer+1);
  fade.addColorStop(0,'rgba(20,19,34,0)');fade.addColorStop(1,'#141322');
  arc(outer-16,fade,34);
  paint.restore();
}
function render(){
  layer.width=map.w*tile;layer.height=map.h*tile;glints=[];deck=map.deck;
  const random=StreetGen.random(map.seed+':wear:'+level);
  for(let y=0;y<map.h;y++)for(let x=0;x<map.w;x++){
    const k=y*map.w+x,v=Math.floor(random()*100000);
    if(map.cells[k]===StreetGen.WALL)wallArt(x,y,v);else floorArt(x,y,v);
  }
  if(level===3)mainStage();
  map.fixtures.forEach(fixture);
  paint.drawImage(stairs[0],map.upstairs.x*tile,map.upstairs.y*tile);
  if(level<3)paint.drawImage(stairs[1],map.exit.x*tile,map.exit.y*tile);
  else domeStands();
}
function show(point){
  const w=point?20*tile:layer.width,h=point?14*tile:layer.height;
  crop={x:point?Math.max(0,Math.min(layer.width-w,(point.x+.5)*tile-w/2)):0,y:point?Math.max(0,Math.min(layer.height-h,(point.y+.5)*tile-h/2)):0};
  view.width=w;view.height=h;screen.drawImage(layer,crop.x,crop.y,w,h,0,0,w,h);
  view.dataset.zoom=point?'detail':'all';
}
const seed=document.querySelector('#seed'),stageButton=document.querySelector('#stage');
function generate(){
  seed.value=seed.value.trim()||'encore-01';map=Encore.generate(seed.value,level);render();show(null);
  for(const btn of document.querySelectorAll('[data-floor]'))btn.setAttribute('aria-pressed',String(Number(btn.dataset.floor)===level));
  stageButton.hidden=level!==3;
  document.querySelector('#status').textContent=['부서진 앙코르 아레나 · LED 런웨이','부서진 앙코르 아레나 · 노출된 배선과 신호 왜곡','양날개 런웨이 · 피날레 오브'][level-1]+'　/　지도 클릭으로 확대';
}
async function init(){
  await Promise.all(stairs.map(im=>im.decode()));generate();
  document.querySelector('form').onsubmit=e=>{e.preventDefault();generate();};
  document.querySelector('#random').onclick=()=>{seed.value='encore-'+Math.floor(Math.random()*1e9);generate();};
  for(const btn of document.querySelectorAll('[data-floor]'))btn.onclick=()=>{level=Number(btn.dataset.floor);generate();};
  document.querySelector('#overview').onclick=()=>show(null);stageButton.onclick=()=>show(Encore.core);
  view.onclick=e=>{if(view.dataset.zoom==='detail'){show(null);return;}
    const b=view.getBoundingClientRect();show({x:Math.floor((e.clientX-b.left)*map.w/b.width),y:Math.floor((e.clientY-b.top)*map.h/b.height)});
  };
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(()=>{
    if(document.hidden)return;
    blink=(blink+1)%5;
    for(const g of glints){
      const x=g.x-crop.x,y=g.y-crop.y;
      if(x<0||y<0||x>=view.width||y>=view.height)continue;
      screen.fillStyle=g.phase===blink?'#605970':g.ink;screen.fillRect(x,y,1,3);
    }
  },850);
}
init().catch(e=>{document.querySelector('#status').textContent='지도 생성 실패 · '+e.message;console.error(e);});
