// Curtain Call uses the same floor generator and tile size as the main dungeon.
const canvas = document.querySelector('canvas');
const layer = document.createElement('canvas');
const ctx = layer.getContext('2d');
const tile = 32;
let map;
function rect(color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}
function isFloor(x,y) {
  return x>=0 && y>=0 && x<map.w && y<map.h && map.cells[y*map.w+x]!==StreetGen.WALL;
}
function floor(x,y) {
  rect((x+y)%2 ? '#4c2b38' : '#4e2d39',0,0,32,32);
  if (!isFloor(x-1,y)) rect('#91674f',2,0,1,32);
  if (!isFloor(x,y-1)) rect('#91674f',0,2,32,1);
  // Offset the weave so neighboring carpet tiles do not share a repeating scratch.
  for(let i=0;i<7;i++) {
    const u=(13*x+7*y+11*i)%29, v=(5*x+9*y+13*i)%30;
    rect(i%3 ? '#583441' : '#472734',u,v,i%3+1,1);
  }
}
function wornCarpet(x,y) {
  // Overlapping patches expose the backing in short, uneven strips.
  const phase=(x*7+y*13)%23;
  if (phase>6) return;
  for(let i=0;i<8;i++){
    const dx=3+(phase*3+i*7)%16, dy=7+(y+i*3)%14;
    rect(i%3===0?'#8b6a60':'#73504e',dx,dy,4+(i+phase)%7,1);
  }
}
function wall(x,y) {
  rect('#211f25',0,0,32,32);
  if(isFloor(x-1,y)) { rect('#686069',0,0,2,32); rect('#423c45',2,0,3,32); }
  if(isFloor(x+1,y)) { rect('#5b525b',29,0,2,32); rect('#302b34',31,0,1,32); }
  if(isFloor(x,y-1)) { rect('#736772',0,0,32,2); rect('#403944',0,2,32,2); }
  if(!isFloor(x,y+1)) return;
  // Hanging velvet sits between a continuous rail and the dark skirting.
  rect('#695956',0,5,32,2); rect('#30252e',0,7,32,23);
  const lengths=[19,21,20,19];
  for(let i=0;i<4;i++){
    const torn=map.level===2 && (x+y+i)%3!==0;
    const h=lengths[(x+i)%4]-(torn?(x+3*y+i*5)%9+2:0);
    rect('#572e3c',i*8,7,7,h);
    rect('#703b49',i*8+1,7,3,h-1);
    rect('#804453',i*8+2,8,1,h-4);
    rect('#442935',i*8+5,7,2,h+1);
    if(torn){rect('#8c5560',i*8+1,7+h,1,3);rect('#633842',i*8+4,7+h,1,5);}
  }
  rect('#55494a',0,29,32,2); rect('#30292f',0,31,32,1);
}
function bench(x,y,count){
  rect('#302e35',x+3,y+19,count*17+1,5);
  rect('#7e746c',x+2,y+15,count*17-1,3);
  for(const dx of [3,count*17-4]){
    rect('#333138',x+dx,y+16,3,6); rect('#877b70',x+dx,y+18,1,3);
  }
  for(let i=0;i<count;i++){
    const bx=x+i*17;
    rect('#312c32',bx,y+1,15,15); rect('#78515c',bx+1,y,13,3);
    rect('#65434f',bx+1,y+3,13,7); rect('#8b6268',bx,y+11,15,2);
    rect('#583b47',bx,y+13,15,3);
  }
}
function waitingDoor(number) {
  const door=document.createElement('canvas');
  door.width=DoorFit159.frame.w; door.height=tile;
  const painter=door.getContext('2d');
  const rect=(color,x,y,w,h)=>{painter.fillStyle=color;painter.fillRect(x,y,w,h);};
  const {archTop,frame}=DoorFit159;
  for(let i=0;i<frame.w;i++){
    const top=archTop(i), edge=Math.min(i,frame.w-1-i);
    rect('#30252c',i,top,1,32-top);
    if(edge===0) continue;
    const rim=edge===1?31-top:Math.max(1,archTop(edge-1)-top);
    rect(i<14?'#c6a47c':'#9f7960',i,top+1,1,rim);
    if(edge<3) continue;
    rect('#80604f',i,top+rim+1,1,1);
    const leafTop=top+rim+3;
    rect(i===13||i===14?'#30232b':i<14?'#65434d':'#593c47',i,leafTop,1,31-leafTop);
  }
  rect('#ab8462',11,1,6,2); rect('#dfbe90',12,1,4,1);
  rect('#977257',12,3,4,1); rect('#795a4e',13,4,2,1);
  for(const x of [4,16]){
    // Recessed glass and lower field share the lacquered frame of each leaf.
    rect('#966e68',x,8,8,9); rect('#382e38',x,8,8,8);
    rect('#283039',x+1,9,6,6); rect('#46505a',x+2,10,5,5);
    for(let i=0;i<3;i++) rect('#929293',x+2+i,13-i,2,1);
    rect('#676b75',x+5,12,1,2);
    rect('#88636a',x,21,8,7); rect('#392b34',x,21,8,6);
    rect('#68454f',x+1,22,6,4); rect('#77535a',x+2,23,1,3);
    rect('#77565b',x+4,6,1,2); rect('#503740',x+6,17,1,3);
    rect('#543e38',x,28,8,3); rect('#aa8563',x,28,8,1);
    rect('#80604d',x+1,29,6,1); rect('#d2ad7c',x+1,28,1,1);
  }
  for(const x of [2,24]) for(const y of [12,23]){
    rect('#413438',x,y,2,4); rect('#b29473',x,y,1,3);
    rect('#6d5249',x,y+1,2,1);
  }
  for(const x of [10,15]){
    rect('#32262d',x,21,3,5);
    rect('#937157',x,21,2,4); rect('#e1bd89',x,21,2,1);
    rect('#b99470',x,22,1,2);
  }
  rect('#57454a',2,31,24,1);
  return door;
}
// Three-pixel lettering stays legible when the canvas is enlarged.
const alphabet={
  '0':'75557','1':'26227','2':'71747','3':'71717','4':'55711',
  '5':'74717','6':'74757','7':'71111','8':'75757','9':'75717',
  S:'74617',T:'72222',A:'25755',N:'57775',D:'65556',B:'65656',Y:'55222'
};
function glyphs(word,x,y,ink,painter=ctx){
  painter.fillStyle=ink;
  for(const letter of word){
    [...alphabet[letter]].forEach((bits,row)=>{
      for(let col=0;col<3;col++) if(Number(bits)&(4>>col)) painter.fillRect(x+col,y+row,1,1);
    });
    x+=4;
  }
}
function cueLamp(x,y,damaged){
  rect('#231c25',x,y+1,31,12);
  rect('#896b55',x,y+1,31,10); rect('#ceae83',x+1,y,29,1);
  rect('#46363a',x+1,y+2,29,8); rect('#654c43',x+1,y+10,29,1);
  rect(damaged?'#292831':'#805235',x+2,y+2,27,7);
  rect(damaged?'#35323a':'#996342',x+2,y+4,27,4);
  rect(damaged?'#67616a':'#d1a77a',x+3,y+2,12,1);
  rect(damaged?'#4f4a54':'#ad805e',x+17,y+2,9,1);
  glyphs('STANDBY',x+2,y+3,damaged?'#82757b':'#ffe4ae');
  for(const dx of [0,30]){
    rect('#e0b98a',x+dx,y+2,1,1); rect('#493a37',x+dx,y+8,1,1);
  }
  if(damaged){
    for(const [dx,dy] of [[21,2],[20,3],[20,4],[19,5],[18,6],[19,7],[19,8],[17,5],[16,4]]){
      rect('#24232a',x+dx,y+dy,1,1);
    }
    rect('#9b9092',x+21,y+3,1,2); rect('#796f78',x+18,y+7,1,1);
  }
}
function sideCurtain(x,y,worn){
  rect('#30222b',x+3,y+28,15,3);
  rect('#785e48',x+5,y+2,3,27);
  rect('#c5a477',x+3,y+1,24,2);
  // Gather the valance toward the post, then let the lower folds flare out.
  for(let row=0;row<24;row++){
    const width=row<14?22-Math.floor(row*1.1):6+Math.floor((row-14)*.8);
    for(let col=0;col<width;col++){
      const fold=Math.floor(col*12/width)%4;
      if(worn && row>18+(col*7)%6) continue;
      rect(['#312434','#55384c','#674559','#402d40'][fold],x+6+col,y+4+row,1,1);
    }
  }
  rect('#ad855b',x+5,y+17,9,2);
  rect('#896745',x+13,y+18,1,5);
  rect('#aa8563',x+12,y+22,3,2);
}
function tourTrunk(x,y){
  for(const dx of [5,23]) rect('#251f27',x+dx,y+24,4,4);
  rect('#28272e',x+2,y+9,28,16);
  rect('#625a60',x+2,y+7,28,5);
  rect('#797076',x+3,y+12,26,1);
  for(const dx of [4,25])rect('#a18d79',x+dx,y+8,2,16);
  rect('#b29b78',x+12,y+13,7,3);
  rect('#302b34',x+13,y+14,5,1);
  rect('#d3bba2',x+8,y+18,6,3);
}
function arrange(seed,level) {
  const next=StreetGen.generate(seed + ':curtain-'+level,80,70,'floor',{
    courts:1, avenues:1, extraLinks:.95, wideChance:level===1?.32:.18, minRoomWidth:5, minRoomHeight:4,
  });
  next.level=level;
  for(const prop of next.props) next.cells[prop.y*next.w+prop.x]=StreetGen.FLOOR;
  next.props=[];
  next.doors=[];
  next.benches=[];
  const random=StreetGen.random(next.seed + ':waiting-room');
  const doors=[], benches=[];
  const clear=(x,y)=>next.cells[y*next.w+x]===StreetGen.FLOOR;
  const near=(a,b,n)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y))<=n;
  const protectedSites=[next.start,next.upstairs,next.exit];
  // Leave a continuous one-tile circuit around the central waiting-room walls.
  for(const room of next.rooms.filter(r=>r.w>=6 && r.h>=5).slice(0,4)){
    const block=[];
    for(let y=room.y+1;y<room.y+room.h-1;y++) for(let x=room.x+1;x<room.x+room.w-1;x++) block.push({x,y});
    if(block.some(p=>protectedSites.some(site=>near(site,p,2)))) continue;
    for(const p of block) next.cells[p.y*next.w+p.x]=StreetGen.WALL;
    if(!StreetGen.validate(next).ok) for(const p of block) next.cells[p.y*next.w+p.x]=StreetGen.FLOOR;
  }
  for(let y=2;y<next.h-2;y++) for(let x=2;x<next.w-2;x++){
    const p={x,y,rank:random()};
    if(!clear(x,y)||protectedSites.some(s=>near(s,p,2))) continue;
    const l=clear(x-1,y),r=clear(x+1,y),u=clear(x,y-1),d=clear(x,y+1);
    if((l&&r&&!u&&!d)||(u&&d&&!l&&!r)) doors.push(p);
    else if(!u&&l&&r&&d&&clear(x-1,y+1)&&clear(x+1,y+1)) benches.push(p);
  }
  for(const p of doors.sort((a,b)=>a.rank-b.rank)){
    if(next.doors.every(d=>!near(p,d,4))){
      const lamp=clear(p.x,p.y-1)?{x:p.x-1,y:p.y}:{x:p.x,y:p.y-1};
      next.doors.push({...p,lamp});
    }
    if(next.doors.length>=14) break;
  }
  for(const p of benches.sort((a,b)=>a.rank-b.rank)){
    if(next.doors.some(d=>near(p,d,2))||next.benches.some(b=>near(p,b,6))) continue;
    const i=p.y*next.w+p.x;
    next.cells[i]=StreetGen.BARRIER;
    if(StreetGen.validate(next).ok) next.benches.push(p);
    else next.cells[i]=StreetGen.FLOOR;
    if(next.benches.length>=12) break;
  }
  // Each furnishing occupies a single checked cell. Prefer room mouths near doors.
  next.furnishings=[];
  const occupied=[...protectedSites,...next.doors,...next.benches];
  const candidates=benches.slice().sort((a,b)=>{
    const distance=p=>Math.min(...next.doors.map(d=>Math.abs(d.x-p.x)+Math.abs(d.y-p.y)));
    return distance(a)-distance(b)||a.rank-b.rank;
  });
  for(const p of candidates){
    if(occupied.some(site=>near(site,p,1))||next.furnishings.some(site=>near(site,p,3))) continue;
    const index=p.y*next.w+p.x;
    next.cells[index]=StreetGen.BARRIER;
    if(!StreetGen.validate(next).ok){next.cells[index]=StreetGen.FLOOR;continue;}
    next.furnishings.push({...p,kind:next.furnishings.length%2?'trunk':'curtain'});
    if(next.furnishings.length===24) break;
  }
  next.validation=StreetGen.validate(next);
  if(!next.validation.ok) throw new Error('백스테이지 통로 연결 실패');
  return next;
}
function drawWaitingRoom() {
  for(let y=0;y<map.h;y++) for(let x=0;x<map.w;x++){
    ctx.save(); ctx.translate(x*tile,y*tile);
    if(isFloor(x,y)){floor(x,y); if(map.level===2) wornCarpet(x,y);} else wall(x,y);
    ctx.restore();
  }
  const base=document.createElement('canvas');
  base.width=layer.width; base.height=layer.height;
  base.getContext('2d').drawImage(layer,0,0);
  for(const [i,p] of map.doors.entries()){
    DoorFit159.drawFitted(ctx,map,p,waitingDoor(i+1),base,0);
    cueLamp(p.lamp.x*tile,p.lamp.y*tile+11,map.level===2 && i%3!==1);
  }
  for(const [i,p] of map.benches.entries()){
    bench(p.x*tile,p.y*tile+2,1);
    cueLamp(p.x*tile,(p.y-1)*tile+12,map.level===2 && i%2===0);
  }
  for(const p of map.furnishings){
    if(p.kind==='curtain') sideCurtain(p.x*tile,p.y*tile,map.level===2);
    else tourTrunk(p.x*tile,p.y*tile);
  }
}
function drawMap(stairs){
  layer.width=map.w*tile; layer.height=map.h*tile;
  if(map.level<3) drawWaitingRoom();
  else BackstageStage.draw(ctx,map);
  const landings=map.exitDoor?[map.upstairs]:[map.upstairs,map.exit];
  for(const [i,p] of landings.entries()){
    ctx.drawImage(stairs[i],p.x*tile,p.y*tile,tile,tile);
  }
}
const seedInput=document.querySelector('#seed');
const overview=document.querySelector('#overview');
const view=canvas.getContext('2d');
function show(point) {
  const w=point?24*tile:layer.width, h=point?16*tile:layer.height;
  const x=point?Math.min(layer.width-w,Math.max(0,(point.x-12)*tile)):0;
  const y=point?Math.min(layer.height-h,Math.max(0,(point.y-8)*tile)):0;
  canvas.width=w; canvas.height=h;
  view.drawImage(layer,x,y,w,h,0,0,w,h);
  canvas.dataset.zoom=point?'detail':'all';
}
async function init() {
  const stairs=await Promise.all(['up','down'].map(direction=>{
    const image=new Image();
    image.src='../city-random15/assets/crawl-stairs-'+direction+'-mirrored32.png';
    return image.decode().then(()=>image);
  }));
  let level=1;
  const floorButtons=document.querySelectorAll('[data-floor]');
  const gateButton=document.querySelector('#encore');
  const descriptions=['출연 대기','일부 호출등 소등 · 암막과 카펫 손상','플라이 타워와 센터 마크','겹쳐진 조명과 세트 파편','끝나지 않는 앙코르'];
  function generate(){
    const seed=seedInput.value.trim()||'curtain-01'; seedInput.value=seed;
    map=level<3?arrange(seed,level):BackstageStage.generate(seed,level);
    drawMap(stairs); show(null);
    for(const button of floorButtons) button.setAttribute('aria-pressed', String(Number(button.dataset.floor)===level));
    gateButton.hidden=!map.exitDoor;
    const part=level<3?'파트 A · 백스테이지':'파트 B · 막 뒤 무대';
    canvas.setAttribute('aria-label', part+' '+level+'층 지도');
    document.querySelector('#status').textContent=level+'층 · '+part+' · '+descriptions[level-1]+' · 지도를 누르면 확대합니다.';

  }
  document.querySelector('form').onsubmit=e=>{e.preventDefault();generate();};
  document.querySelector('#random').onclick=()=>{
    seedInput.value='curtain-'+Math.floor(Math.random()*1e9); generate();
  };
  for(const button of floorButtons) button.onclick=()=>{
    level=Number(button.dataset.floor); generate();
  };
  gateButton.onclick=()=>show(map.exit);
  overview.onclick=()=>show(null);
  document.querySelector('#arrive').onclick=()=>show(map.upstairs);
  canvas.onclick=e=>{
    if(canvas.dataset.zoom==='detail'){show(null);return;}
    const box=canvas.getBoundingClientRect();
    show({x:Math.floor((e.clientX-box.left)*map.w/box.width),y:Math.floor((e.clientY-box.top)*map.h/box.height)});
  };
  generate();
}
init().catch(e=>{document.querySelector('#status').textContent='맵 생성 실패 · '+e.message;console.error(e);});
