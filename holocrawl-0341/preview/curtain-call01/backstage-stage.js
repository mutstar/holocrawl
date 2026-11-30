const BackstageStage = (() => {
  const tile = 32;
  const distance = (a,b) => Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));

  function generate(seed,level) {
    const stage = StreetGen.generate(seed+':stage:'+level,80,70,level===5?'wall':'floor',{
      courts:8, avenues:3, extraLinks:1, wideChance:.76, minRoomWidth:7, minRoomHeight:5, wallExitWidth:3
    });
    stage.level=level;
    for(const p of stage.props) stage.cells[p.y*stage.w+p.x]=StreetGen.FLOOR;
    stage.props=[];
    const open=(x,y)=>stage.cells[y*stage.w+x]===StreetGen.FLOOR;
    const random=StreetGen.random(stage.seed+':lighting');
    const reserved=[stage.upstairs,stage.start,stage.exit];
    if(stage.exitDoor){
      const g=stage.exitDoor;
      for(let x=g.x;x<g.x+g.w;x++) reserved.push({x,y:g.y+2});
    }
    const centers=[];
    for(let y=3;y<stage.h-3;y++) for(let x=3;x<stage.w-3;x++){
      if(!open(x,y)||reserved.some(p=>distance(p,{x,y})<4)) continue;
      let clear=true;
      for(let dy=-2;dy<=2 && clear;dy++) for(let dx=-2;dx<=2;dx++){
        if(!open(x+dx,y+dy)){clear=false;break;}
      }
      if(clear) centers.push({x,y,rank:random()});
    }
    centers.sort((a,b)=>a.rank-b.rank);
    stage.spots=[];
    const count=level===4?10:level===3?5:7;
    for(const p of centers){
      if(stage.spots.every(s=>distance(s,p)>=6)) stage.spots.push(p);
      if(stage.spots.length===count) break;
    }

    // Dress the edges of the lit areas. Reserve exits and keep the entire floor reachable.
    stage.fixtures=[];
    for(const [i,p] of stage.spots.entries()){
      const debris=level===4 && i<3;
      const dressing=debris?['concrete','lantern']:['rig','sacks','case'];
      for(const [j,kind] of dressing.entries()){
        const offsets=[[2,-2],[2,-1],[-2,1],[1,2],[-2,-2]];
        for(let k=0;k<offsets.length;k++){
          const [dx,dy]=offsets[(k+j)%offsets.length];
          const x=p.x+dx,y=p.y+dy,cell=y*stage.w+x;
          if(!open(x,y)||reserved.some(q=>distance(q,{x,y})<=1)) continue;
          stage.cells[cell]=StreetGen.BARRIER;
          if(StreetGen.validate(stage).ok){stage.fixtures.push({x,y,kind});break;}
          stage.cells[cell]=StreetGen.FLOOR;
        }
      }
    }
    stage.path=StreetGen.route(stage,stage.start,stage.exit);
    stage.validation=StreetGen.validate(stage);
    if(!stage.validation.ok) throw Error('Stage exit is unreachable');
    return stage;
  }

  function draw(ctx,stage){
    function box(color,x,y,w,h){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
    function poly(color,points){
      // Fill integer scanlines so silhouettes retain their pixel edges at every zoom.
      const ys=points.map(p=>p[1]);
      for(let y=Math.min(...ys);y<Math.max(...ys);y++){
        const hits=[];
        for(let i=0;i<points.length;i++){
          const [ax,ay]=points[i], [bx,by]=points[(i+1)%points.length];
          if((ay<=y && by>y)||(by<=y && ay>y)) hits.push(ax+(y+.5-ay)*(bx-ax)/(by-ay));
        }
        hits.sort((a,b)=>a-b);
        for(let i=0;i+1<hits.length;i+=2) box(color,Math.ceil(hits[i]),y,Math.ceil(hits[i+1])-Math.ceil(hits[i]),1);
      }
    }
    function disk(color,cx,cy,r){
      for(let y=-r;y<=r;y++){
        const half=Math.floor(Math.sqrt(r*r-y*y));
        box(color,cx-half,cy+y,half*2+1,1);
      }
    }
    const wings=['#887aaf','#79a2a7','#ad7499','#93a68c'];
    function wall(x,y){
      box('#19151e',0,0,32,32);
      if(stage.cells[(y+1)*stage.w+x]===StreetGen.WALL || y===stage.h-1) return;
      box('#5e4849',0,1,32,2);
      for(let i=0;i<4;i++){
        const h=21+(x+i)%3;
        box('#371f30',i*8,3,8,h);
        box('#592c40',i*8+1,3,5,h+1);
        box('#70374b',i*8+2,3,2,h);
        box('#321f2c',i*8+6,3,2,h+2);
      }
      for(let i=0;i<3;i++){
        const u=(x*11+y*13+i*9)%29;
        box('#383044',u-1,28,5,2);
        box(wings[(x+y+i)%4],u,27+(i%2),2,2);
      }
    }
    function floor(x,y){
      const side=!stage.roomCells[y*stage.w+x];
      box(side?'#241e2a':(x+y)%3?'#2b2330':'#2e2633',0,0,32,32);
      box(side?'#211b25':'#29222d',0,31,32,1);
      const seam=(x*3+y)%6;
      if(seam===0) box('#39303d',5,9,12,1);
      if(seam===3) box('#352e3a',17,24,7,1);
    }
    function fixture(kind){
      box('#201b25',3,26,27,3);
      if(kind==='rig'){
        box('#574955',2,3,28,4);box('#a19088',2,3,28,1);
        for(const x of [6,21]){
          box('#ceb58a',x-3,8,1,18);box('#866e60',x+3,8,1,20);
          disk('#302c37',x,8,5);disk('#a1846d',x,8,4);disk('#4b4149',x,8,2);
          box('#e0c69b',x,7,1,2);box('#79615a',x-4,25,4,2);
        }
      }else if(kind==='sacks'){
        for(const [x,y] of [[3,3],[15,6]]){
          box('#aa9479',x+6,0,1,y+7);box('#ddbd8b',x+3,y+6,7,2);
          poly('#675242',[[x+5,y+8],[x+9,y+8],[x+13,y+17],[x+12,y+20],[x+1,y+20],[x,y+17]]);
          box('#a78a64',x+3,y+13,3,6);box('#826b53',x+7,y+14,2,5);
        }
      }else if(kind==='case'){
        box('#756a75',2,9,28,16);box('#433e4b',4,11,24,12);
        box('#aca29b',2,13,28,1);box('#22212b',11,15,10,4);box('#99908c',13,16,6,1);
        for(const x of [3,25]){box('#ab9380',x,9,3,3);box('#ab9380',x,22,3,3);box('#211e28',x,25,3,3);}
      }else if(kind==='concrete'){
        poly('#55505b',[[2,23],[7,14],[19,11],[27,17],[24,25],[9,26]]);
        poly('#948c8d',[[2,23],[7,14],[19,11],[23,14],[14,18],[11,23]]);
        box('#64555c',16,14,2,3);box('#d1a389',23,13,6,1);box('#9d908b',26,26,4,2);
      }else{
        poly('#895d48',[[1,25],[26,4],[29,6],[4,28]]);
        box('#d3a876',18,9,6,2);box('#4e3636',6,13,11,2);
        poly('#bd5751',[[6,15],[16,15],[19,18],[18,23],[15,25],[7,25],[4,21],[4,18]]);
        box('#ec9a6a',7,16,3,7);box('#873e41',5,18,13,1);box('#873e41',5,22,13,1);
        box('#5a4142',7,25,9,2);box('#d3ac75',10,27,2,3);
      }
    }
    function gate(){
      const width=stage.exitDoor.w*tile, mid=width/2;
      box('#18141d',0,0,width,64);
      // Recessed space behind the parted curtain: dark inner depth warming toward the stage floor.
      box('#231b29',6,10,width-12,51);
      box('#302433',mid-16,16,32,45);
      box('#4c363e',mid-14,28,28,33);
      box('#7d5a4f',mid-13,40,26,21);
      box('#b98c66',mid-12,49,24,12);
      box('#e8c387',mid-11,55,22,6);
      box('#fff2c8',mid-9,58,18,3);
      // Two curtain halves with clean folds, gently pulled back toward the rear at center.
      for(let x=4;x<width-4;x++){
        const dist=Math.abs(x-mid);
        const fold=(x-4)%7;
        const hem=57-Math.round(5*Math.sin(Math.PI*x/width));
        // Parting curve opens wider toward the bottom and recedes inward.
        let topOpen=hem;
        if(dist<15){
          const t=dist/15;
          topOpen=Math.round(24+t*t*(hem-24));
        }
        const drawBottom=Math.min(hem,topOpen);
        if(drawBottom>9){
          const c=fold===0?'#3b1d30':fold<3?'#773047':fold<5?'#914358':'#54253b';
          box(c,x,9,1,drawBottom-9);
          // Inner turned-back edge shadow where the curtain folds toward the back.
          if(dist>=11 && dist<16 && drawBottom<hem){
            box('#2e1625',x,Math.max(10,drawBottom-4),1,4);
            box('#c79b6f',x,drawBottom,1,1);
          }
        }
      }
      // Subtle floor light continuing through the parted threshold.
      for(const [y,w,c] of [[60,width-12,'#c79a72'],[61,44,'#f0ca92'],[62,width-8,'#8c6b64'],[63,width-4,'#5d4756']]){
        box(c,(width-w)/2,y,w,1);
      }
      // Clean v1-style brass frame and three rune cue lamps.
      for(const x of [1,width-7]){box('#725446',x,4,6,58);box('#c6a178',x+2,5,2,57);}
      box('#aa8667',0,3,width,3);box('#5b4650',3,6,width-6,3);
      box('#2a212d',mid-33,2,66,20);box('#94745d',mid-33,2,66,2);
      for(const [i,ink] of ['#b4dbeb','#e2b1d3','#f3ce83'].entries()){
        const cx=mid+(i-1)*20;
        disk('#5a4249',cx,12,9);disk('#bc9a73',cx,12,7);disk(ink,cx,12,5);
        if(i===0) box('#594851',cx-1,9,2,6);
        if(i===1){box('#594851',cx-2,10,1,5);box('#594851',cx+1,10,1,5);}
        if(i===2){box('#694f40',cx-3,10,7,5);box('#f3ce83',cx-2,12,5,1);}
      }
    }
    function at(x,y,paint){
      ctx.save();ctx.translate(x*tile,y*tile);paint();ctx.restore();
    }
    for(let y=0;y<stage.h;y++) for(let x=0;x<stage.w;x++){
      at(x,y,()=>stage.cells[y*stage.w+x]===StreetGen.WALL?wall(x,y):floor(x,y));
    }
    for(const [i,p] of stage.spots.entries()) at(p.x,p.y,()=>{
      const r=51+(i%3)*6;
      for(const [inset,c] of [[0,'#342b39'],[3,'#3a313e'],[7,'#413946'],[13,'#483f4b'],[21,'#4d4550']]) disk(c,16,16,r-inset);
      box('#bfa478',4,15,23,3);box('#e0d6bc',14,5,3,24);
      box('#c1b6a7',-9,31,8,2);box('#c1b6a7',-9,25,2,6);
    });
    for(const p of stage.fixtures) at(p.x,p.y,()=>fixture(p.kind));
    if(stage.exitDoor) at(stage.exitDoor.x,stage.exitDoor.y,gate);
  }
  return {generate,draw};
})();
