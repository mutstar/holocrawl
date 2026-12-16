const Encore = (() => {
  const {FLOOR,WALL,BARRIER,route,validate,random}=StreetGen;
  const width=80, height=70, split=35;
  const core={x:39,y:16};
  const index=(p)=>p.y*width+p.x;
  const mouths=[{x:18,y:34},{x:60,y:34}];

  function buildHall(south){
    const cells=new Uint8Array(width*height);
    cells.set(south.cells,split*width);
    const map={w:width,h:height,cells,prefab:{x:2,y:1,w:75,h:34},
      upstairs:{x:south.upstairs.x,y:split+south.upstairs.y},
      exit:{...core},mouths,runway:new Set()};
    map.start={x:south.start.x,y:split+south.start.y};
    const spine=[[18,34],[17,31],[10,27],[7,21],[8,14],[12,8],[17,5],[21,7],[24,14],[25,19],[30,19],[33,17]];
    for(const [side,mouth] of mouths.entries()){
      for(let i=1;i<spine.length;i++){
        const [ax,ay]=spine[i-1],[bx,by]=spine[i];
        const steps=Math.max(Math.abs(bx-ax),Math.abs(by-ay));
        for(let j=0;j<=steps;j++){
          const cx=Math.round(ax+(bx-ax)*j/steps), cy=Math.round(ay+(by-ay)*j/steps);
          for(let y=cy-3;y<=cy+3;y++) for(let x=cx-3;x<=cx+3;x++){
            const r=Math.hypot(x-cx,y-cy);
            if(y>=split || r>(cy>29?1.6:2.85)) continue;
            const k=y*width+(side?78-x:x);
            cells[k]=FLOOR;
            if(r<=1.1) map.runway.add(k);
          }
        }
      }
      // Join each mouth to the nearest tile of the connected southern map.
      let nearest, best=Infinity;
      for(let k=0;k<south.cells.length;k++) if(south.cells[k]===FLOOR){
        const x=k%width,y=split+Math.floor(k/width),dist=Math.abs(x-mouth.x)+y-mouth.y;
        if(dist<best){best=dist;nearest={x,y};}
      }
      for(let y=split;y<=nearest.y;y++) cells[y*width+mouth.x]=FLOOR;
      for(let x=Math.min(mouth.x,nearest.x);x<=Math.max(mouth.x,nearest.x);x++) cells[nearest.y*width+x]=FLOOR;
    }
    for(let dy=-9;dy<=9;dy++) for(let dx=-9;dx<=9;dx++){
      const r=Math.hypot(dx,dy),k=(core.y+dy)*width+core.x+dx;
      if(r<=9.5){cells[k]=FLOOR;if(r>8 || r<2)map.runway.add(k);}
    }
    return map;
  }
  function deckFootprint(map){
    const footprint=new Set(map.runway);
    if(map.level===3)return footprint;
    // Widen straight runs on the same side throughout. Turns keep their original footprint.
    for(const k of map.runway){
      const x=k%map.w,y=Math.floor(k/map.w);
      for(const [along,across] of [[1,map.w],[map.w,1]]){
        if(!map.runway.has(k-along)||!map.runway.has(k+along))continue;
        if(x>0 && x<map.w-1 && y>0 && y<map.h-1 && map.cells[k+across]===StreetGen.FLOOR)footprint.add(k+across);
      }
    }
    return footprint;
  }

  function furnishArena(map,rooms,reserved){
    const roll=random(map.seed+':audience:'+map.level);
    const fixed=random('encore:north:seating');
    const candidates=[];
    const separation=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));
    const placed=[];
    for(let y=2;y<height-2;y++)for(let x=2;x<width-2;x++){
      const k=y*width+x,north=map.level===3 && y<split;
      if(map.cells[k]!==FLOOR || map.deck.has(k) || reserved.some(p=>separation(p,{x,y})<3))continue;
      if(north && (Math.hypot(x-core.x,y-core.y)<11 || y>=split-4))continue;
      let clearance=0,nearDeck=9;
      for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
        const n=k+dy*width+dx;
        if(map.cells[n]===FLOOR)clearance++;
        if(map.deck.has(n))nearDeck=Math.min(nearDeck,Math.abs(dx)+Math.abs(dy));
      }
      if(clearance<15)continue;
      const rng=north?fixed:roll;
      candidates.push({x,y,north,clearance,nearDeck,rank:rng(),variant:Math.floor(rng()*24)});
    }
    candidates.sort((a,b)=>a.rank-b.rank);
    const sites=new Map(candidates.map(p=>[index(p),p]));
    function place(p,kind,seatCount=0){
      if(!p || map.cells[index(p)]!==FLOOR)return false;
      const footprint=[];
      const spanTiles=seatCount>=4?3:seatCount>=2?2:1;
      for(let dx=0;dx<spanTiles;dx++){
        const k=index(p)+dx,site=sites.get(k);
        if(!site || site.north!==p.north || map.cells[k]!==FLOOR || (seatCount && site.nearDeck>4))return false;
        const corner=[[-1,-1],[-1,1],[1,-1],[1,1]].some(([ax,ay])=>
          map.cells[k+ax]===FLOOR && map.cells[k+ay*width]===FLOOR && map.cells[k+ay*width+ax]===FLOOR);
        if(!corner)return false;
        footprint.push(k);
      }
      for(const k of footprint)map.cells[k]=BARRIER;
      if(!validate(map).ok){
        for(const k of footprint)map.cells[k]=FLOOR;
        return false;
      }
      const fixture={x:p.x,y:p.y,kind,variant:p.variant};
      if(seatCount)fixture.count=seatCount;
      map.fixtures.push(fixture);placed.push(fixture);
      return true;
    }
    function neighbors(anchor,pool,kind,range,predicate){
      const options=pool.filter(p=>separation(p,anchor)<=range && predicate(p));
      options.sort((a,b)=>separation(a,anchor)-separation(b,anchor));
      return options.some(p=>place(p,kind));
    }
    function audience(pool,limit){
      let count=0;
      for(const p of pool){
        if(p.nearDeck>3 || placed.some(f=>f.kind==='seats' && separation(f,p)<5))continue;
        const seatCount=1+(count*3+limit)%4;
        if(!place(p,'seats',seatCount))continue;
        neighbors(p,pool,'rail',2,q=>q.nearDeck<=p.nearDeck && q.y!==p.y && placed.every(f=>f.y!==q.y || Math.abs(f.x-q.x)>=3));
        if(++count===limit)break;
      }
    }
    if(map.level===3){
      for(const left of [true,false])audience(candidates.filter(p=>p.north && (p.x<core.x)===left),4);
    }
    const south=candidates.filter(p=>!p.north);
    const broad=rooms.slice().sort((a,b)=>b.w*b.h-a.w*a.h);
    let consoles=0;
    for(const room of broad){
      const center={x:room.cx,y:room.cy+(map.level===3?split:0)};
      if(placed.some(f=>f.kind==='console' && separation(f,center)<7))continue;
      if(neighbors(center,south,'console',3,p=>p.clearance>=21))consoles++;
      if(consoles===2)break;
    }
    audience(south,map.level===3?11:22);
    // Dress unused room edges with touring equipment & dome stage towers, leaving aisles between islands.
    const edgeKinds = ['cable-case', 'light-tower', 'truss', 'confetti', 'speaker'];
    for (const [i, room] of rooms.entries()) {
      const center = { x: room.cx, y: room.cy + (map.level === 3 ? split : 0) };
      neighbors(center, south, edgeKinds[i % edgeKinds.length], 4,
        p => placed.every(f => separation(f, p) >= 2));
    }
  }
  function wallDecorations(map){
    const decor=new Map(),roll=random(map.seed+':walls:'+map.level);
    const surfaces=[];
    for(let y=0;y<height-1;y++)for(let x=0;x<width;x++){
      const k=y*width+x;
      if(map.cells[k]===WALL && map.cells[k+width]!==WALL)surfaces.push({x,y,k,rank:roll()});
    }
    const kinds=['monitor','banner','array','sign'];
    const offset=Math.floor(roll()*kinds.length);
    for(const p of surfaces.sort((a,b)=>a.rank-b.rank)){
      if(p.rank>.35)break;
      if([-2,-1,1,2].some(dx=>p.x+dx>=0 && p.x+dx<width && decor.has(p.k+dx)))continue;
      decor.set(p.k,kinds[(decor.size+offset)%kinds.length]);
    }
    return decor;
  }
  function generate(seed,level){
    const key=seed+':encore:'+level,roll=random(key);
    const base=StreetGen.generate(key,width,level===3?split:height,'floor',{courts:5,wideChance:.7,avenues:2});
    for(const p of base.props)base.cells[index(p)]=FLOOR;
    const map=level===3?buildHall(base):base;
    map.level=level;map.seed=seed;map.fixtures=[];map.runway??=new Set();
    const targets=level===3?mouths:[map.exit,...base.rooms.filter((_,i)=>i%7===0).map(r=>({x:r.cx,y:r.cy}))];
    for(const target of targets){
      for(const p of route(map,map.start,target)){
        if(level===3 && p.y<split)continue;
        map.runway.add(index(p));
      }
    }
    const reserved=[map.upstairs,map.start,map.exit,...(map.mouths||[])];
    map.deck=deckFootprint(map);
    const rooms=base.rooms.map(r=>({x:r.cx,y:r.cy+(level===3?split:0),rank:roll()})).sort((a,b)=>a.rank-b.rank);
    for(const p of rooms.slice(0,level===2?21:14)){
      for(const [dx,kind] of [[0,'speaker'],[2,'truss']]){
        const x=p.x+dx,y=p.y,k=y*width+x;
        if(x>=width-2 || map.cells[k]!==FLOOR || map.deck.has(k) || reserved.some(q=>Math.abs(q.x-x)+Math.abs(q.y-y)<3))continue;
        map.cells[k]=BARRIER;
        if(validate(map).ok)map.fixtures.push({x,y,kind});
        else map.cells[k]=FLOOR;
      }
    }
    if (level === 3) {
      for (const p of [
        { x: 34, y: 17, kind: 'truss' },
        { x: 44, y: 18, kind: 'truss' },
        { x: 34, y: 21, kind: 'confetti' },
        { x: 44, y: 21, kind: 'confetti' },
      ]) {
        map.cells[index(p)] = BARRIER;
        map.fixtures.push(p);
      }
    }
    furnishArena(map,base.rooms,reserved);
    map.wallDecor=wallDecorations(map);
    map.validation=validate(map);
    if(!map.validation.ok || !route(map,map.start,map.exit).length)throw Error('아레나 통행 연결 실패');
    return map;
  }
  return {generate,core,split};
})();
