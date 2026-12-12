(() => {
  const canvas = document.querySelector('.journey canvas');
  const travel = document.querySelector('#travel');
  const width = 192;
  const height = 128;
  const worldWidth = 350;
  canvas.width = width;
  canvas.height = height;

  // Paint the landscape once at native pixel resolution, then pan across it.
  const scene = document.createElement('canvas');
  scene.width = worldWidth;
  scene.height = height;
  const screen = canvas.getContext('2d');
  let ctx = scene.getContext('2d');
  const ink = '#27383d';
  const cream = '#fff4bd';
  const darkWood = '#744337';
  const greens = ['#184942', '#22634a', '#398550', '#68ab49', '#a0ce53', '#d7e970'];
  const petalColors = [
    ['#bb3644', '#ff6255', '#ffb481'],
    ['#cd4973', '#ff91aa', '#ffe3d9'],
    ['#d58225', '#ffc744', '#fff795'],
    ['#a4ad99', '#fffae5', '#fffef8'],
    ['#6a519a', '#ab88dd', '#ead1ff']
  ];

  let seed = 282;
  function random(limit) {
    seed = (seed * 16807) % 2147483647;
    return Math.floor(seed / 2147483647 * limit);
  }
  function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function oval(x, y, rx, ry, color) {
    for (let row = -ry; row <= ry; row++) {
      const half = Math.floor(rx * Math.sqrt(1 - (row / (ry + 0.3)) ** 2));
      rect(x - half, y + row, 2 * half + 1, 1, color);
    }
  }
  function sprite(x, y, rows, colors) {
    rows.forEach((line, dy) => {
      for (let dx = 0; dx < line.length; dx++) {
        if (colors[line[dx]]) rect(x + dx, y + dy, 1, 1, colors[line[dx]]);
      }
    });
  }
  function foliage(x, y, radius, colors = greens) {
    const h = Math.max(3, Math.round(radius * .8));
    oval(x, y, radius + 1, h + 1, colors[0]);
    oval(x, y, radius, h, colors[1]);
    oval(x - 1, y - 1, radius - 1, h - 1, colors[2]);
    oval(x - 1, y - 2, radius - 2, h - 2, colors[3]);
    for (let i = 0; i < radius * 2; i++) {
      const dx = random(2 * radius - 2) - radius + 1;
      const dy = random(h + 1) - h + 1;
      if ((dx / radius) ** 2 + (dy / h) ** 2 > 1) continue;
      const tone = dy < -h / 2 ? 4 : 3;
      rect(x + dx, y + dy, 2, 2, colors[tone]);
      rect(x + dx + 1, y + dy - 1, 2, 1, colors[tone]);
      if (random(3) === 0) rect(x + dx, y + dy, 2, 1, colors[tone + 1]);
    }
  }
  function tree(x, y, colors = greens) {
    oval(x, y, 12, 3, '#548747');
    rect(x - 3, y - 15, 7, 15, ink);
    rect(x - 2, y - 11, 4, 11, darkWood);
    rect(x - 2, y - 8, 1, 7, '#b57b48');
    rect(x - 5, y - 1, 3, 2, darkWood);
    rect(x + 2, y - 1, 4, 2, darkWood);
    foliage(x, y - 18, 13, colors);
    foliage(x - 8, y - 15, 8, colors);
    foliage(x + 8, y - 17, 8, colors);
    foliage(x, y - 24, 11, colors);
    foliage(x, y - 13, 6, colors);
  }
  function flower(x, y, color, big = false) {
    const [shadow, petal, highlight] = petalColors[color];
    rect(x, y - 3, 1, 5, '#287045');
    rect(x - 2, y, 2, 1, '#31683b');
    rect(x + 1, y - 1, 2, 1, '#468c37');
    if (big) {
      sprite(x - 3, y - 8, ['  hh   ', ' hpp hh', 'pppphpp', ' pyypps', 'hpyyps ', ' ppps  ', '  ss   '],
        {h: highlight, p: petal, s: shadow, y: color === 2 ? darkWood : '#ffbb2e'});
    } else {
      rect(x - 1, y - 4, 3, 2, shadow);
      rect(x - 1, y - 5, 3, 2, petal);
      rect(x, y - 5, 1, 1, highlight);
    }
  }
  function garden(x, y, rx, ry, tint) {
    oval(x, y, rx, ry, '#639c46');
    for (let i = 0; i < rx * 2; i++) {
      const dx = random(2 * rx) - rx;
      const dy = random(2 * ry) - ry;
      if ((dx / rx) ** 2 + (dy / ry) ** 2 > 1) continue;
      rect(x + dx, y + dy, 3, 2, greens[1 + random(4)]);
    }
    for (let row = -ry + 2; row < ry; row += 5) {
      const half = Math.round(rx * Math.sqrt(1 - (row / ry) ** 2));
      for (let dx = -half; dx < half; dx += 5 + random(3)) {
        const color = random(3) ? tint : random(5);
        flower(x + dx + random(3), y + row + random(3), color, random(4) !== 0);
      }
    }
  }
  function fence(left, right, y) {
    rect(left, y - 7, right - left, 3, darkWood);
    rect(left, y - 7, right - left, 1, '#ffdd86');
    rect(left, y - 3, right - left, 2, '#ab6d3f');
    for (let x = left; x <= right; x += 8) {
      rect(x, y - 9, 4, 10, darkWood);
      rect(x, y - 9, 3, 8, '#d68c45');
      rect(x, y - 9, 1, 8, '#fbca72');
      rect(x, y - 10, 3, 2, '#ffe69d');
    }
  }
  function windowBox(x, y) {
    rect(x - 1, y - 1, 13, 14, darkWood);
    rect(x, y, 11, 11, ink);
    for (const col of [1, 6]) {
      rect(x + col, y + 1, 4, 4, '#58a8ac');
      rect(x + col, y + 6, 4, 4, '#99d8cc');
      rect(x + col, y + 1, 2, 2, '#cfefda');
      rect(x + col, y + 8, 2, 2, '#67b8c7');
    }
    rect(x - 2, y + 11, 15, 2, '#ae653d');
    rect(x - 2, y + 11, 15, 1, '#ffcd79');
  }
  function cottage(x, y, roof) {
    const [edge, dark, tile, shine] = roof;
    oval(x + 1, y, 37, 5, '#699440');
    rect(x - 32, y - 32, 64, 33, darkWood);
    rect(x - 30, y - 27, 60, 25, '#ffdfa3');
    rect(x + 23, y - 25, 7, 23, '#e8a978');
    for (let i = 0; i < 18; i++) {
      rect(x + random(54) - 27, y - 3 - random(17), 3, 1, '#efbd84');
    }
    for (const dx of [-30, -11, 9, 28]) rect(x + dx, y - 25, 2, 23, '#aa6140');
    rect(x - 31, y - 3, 62, 3, '#b27552');
    for (let i = -30; i < 30; i += 6) rect(x + i, y - 3, 5, 2, '#d99966');
    windowBox(x - 24, y - 18);
    windowBox(x + 13, y - 18);
    rect(x - 9, y - 23, 18, 24, darkWood);
    rect(x - 7, y - 21, 14, 21, ink);
    rect(x - 11, y, 22, 3, '#ab7854');
    rect(x - 11, y, 22, 1, '#ffedc1');
    rect(x - 13, y + 3, 26, 2, '#eac28a');
    rect(x - 33, y - 26, 66, 5, '#ac6148');
    rect(x + 17, y - 55, 8, 18, darkWood);
    rect(x + 18, y - 54, 5, 13, '#da7950');
    rect(x + 16, y - 56, 10, 4, darkWood);
    rect(x + 16, y - 56, 10, 2, '#f7bc7a');
    for (let row = 0; row < 23; row++) {
      const w = 24 + Math.floor(row * .55);
      const top = y - 48 + row;
      rect(x - w - 1, top, 2*w + 2, 1, edge);
      rect(x - w + 1, top, 2*w - 2, 1, row % 5 === 4 ? dark : tile);
      for (let dx = -w + 3 + (Math.floor(row / 5) % 2) * 3; dx < w - 2; dx += 7) {
        if (row % 5 < 3) rect(x + dx, top, 1, 1, dark);
        if (row % 5 === 0) rect(x + dx + 1, top, 4, 1, shine);
      }
    }
    rect(x - 25, y - 50, 50, 3, edge);
    rect(x - 24, y - 49, 48, 1, shine);
    rect(x - 38, y - 25, 76, 3, edge);
    rect(x - 37, y - 25, 74, 1, shine);
    for (let n = 0; n <= 15; n++) {
      rect(x - n, y - 40 + n, 2*n+1, 2, '#f6cd8a');
      rect(x - n - 2, y - 42 + n, 4, 4, edge);
      rect(x + n - 1, y - 42 + n, 4, 4, edge);
      rect(x - n - 1, y - 42 + n, 2, 2, shine);
      rect(x + n, y - 42 + n, 2, 2, shine);
    }
    oval(x, y - 30, 4, 4, darkWood);
    oval(x, y - 30, 3, 3, '#71c3ba');
    rect(x - 3, y - 30, 7, 1, darkWood);
    rect(x, y - 33, 1, 7, darkWood);
    for (const dx of [-20, 19]) {
      rect(x + dx - 7, y - 6, 15, 4, '#975436');
      for (let i = -5; i <= 5; i += 3) flower(x + dx + i, y - 6, random(3));
    }
  }
  const road = x => Math.round(87 + 4 * Math.sin((x - 50) / 28));
  const creek = y => Math.round(167 + 4 * Math.sin(y / 12));
  function landscape() {
    rect(0, 0, worldWidth, height, '#98d8dc');
    for (let x = 0; x < worldWidth; x += 21) {
      oval(x, 13 + random(6), 13, 9, '#eff5d3');
      oval(x, 26, 20, 9 + random(8), '#6ab197');
      oval(x, 32, 12, 11 + random(6), '#43916e');
    }
    rect(0, 29, worldWidth, 99, '#a9d65a');
    for (let i = 0; i < 1100; i++) {
      const x = random(worldWidth), y = random(99) + 29;
      rect(x, y, 1 + random(3), 1, random(2) ? '#8ec64e' : '#c3e571');
      if (i % 6 === 0) {
        rect(x, y - 1, 1, 2, '#67aa49');
        rect(x + 2, y - 2, 1, 2, '#67aa49');
      }
    }
    for (let x = 0; x < worldWidth; x++) {
      const mid = road(x);
      rect(x, mid - 7, 1, 19, '#dad074');
      rect(x, mid - 6, 1, 16, '#ffe9a0');
      rect(x, mid - 5 + random(14), 2, 1, random(2) ? '#f2d185' : '#fff1ae');
    }
    rect(42, 65, 17, 24, '#ffe9a0');
    for (let y = 25; y < height; y++) {
      const x = creek(y);
      rect(x - 4, y, 37, 1, '#619253');
      rect(x - 2, y, 33, 1, '#347f7b');
      rect(x, y, 29, 1, '#46b3bc');
      rect(x + 3, y, 22, 1, '#52cdd0');
      if (y % 5 === 1) rect(x + 3 + random(14), y, 4 + random(4), 1, '#8be4d9');
    }
    for (let x = -2; x < worldWidth + 12; x += 20) tree(x, 37 + random(9));
    for (let x = 158; x < 201; x += 9) {
      oval(x, 40 + random(4), 9, 6, '#47776b');
      oval(x, 38, 7, 3, '#7ea18a');
    }
    for (const [x,y] of [[10,65],[94,61],[104,52],[151,52],[213,53],[249,41],[339,69]]) tree(x,y);
    for (const [x,y] of [[7,74],[23,70],[86,70],[147,60],[205,65],[225,54],[316,68],[351,77]]) foliage(x,y,9);
    fence(0, 33, 76); fence(69, 109, 76);
    fence(225, 265, 55); fence(302, 342, 73);
    cottage(50, 68, ['#7d3734','#b74b38','#e66941','#ffae5c']);
    cottage(302, 63, ['#70373d','#a84542','#d86447','#ffa65a']);
    garden(19, 79, 17, 4, 1); garden(91, 80, 14, 4, 2);
    garden(124, 67, 20, 9, 0); garden(225, 66, 24, 10, 2);
    garden(264, 70, 21, 8, 1); garden(323, 81, 21, 6, 4);
    garden(243, 108, 28, 8, 0); garden(311, 107, 22, 8, 3);
    garden(49, 112, 30, 9, 3); garden(111, 109, 25, 6, 1);
    for (let i = 0; i < 22; i++) {
      const x = random(worldWidth);
      if (Math.abs(x - 180) > 25) flower(x, road(x) + 15 + random(9), random(5));
    }
    for (const x of [155,201]) {
      foliage(x, 72, 5);foliage(x, 102, 7);
    }
    rect(156, 73, 47, 26, darkWood);
    for (let x = 157; x <= 201; x += 5) {
      rect(x, 75, 4, 20, '#cc8c54');
      rect(x, 75, 3, 19, '#f4c071');
      rect(x, 75, 1, 19, '#ffdf91');
    }
    for (const y of [73, 95]) {
      rect(155, y, 49, 3, darkWood);
      rect(155, y, 49, 1, '#efb056');
      for (const x of [155,177,200]) {
        rect(x, y - 4, 5, 9, darkWood);
        rect(x + 1, y - 3, 3, 7, '#bd7443');
        rect(x, y - 4, 5, 2, '#ffe0a1');
      }
    }
    for (const x of [0,19,83,136,350,208,276,340]) tree(x, 134 + random(7));
    for (let x = 0; x < worldWidth; x += 10) {
      if (Math.abs(x - 180) > 13) foliage(x, 128 + random(4), 7 + random(4));
    }
  }
  landscape();
  ctx = screen;
  const front = [
    '     iiiii     ',
    '   iiyyyyyii   ',
    '  iyylyyyyyyi  ',
    ' iyyylllyyyydi ',
    ' iydrrrrrrrddi ',
    'iyyyyyyyyyyyyri',
    ' iihhhhhhhiihi ',
    ' ihhssssssshhi ',
    ' ihsisssssishi ',
    '  isisssssisi  ',
    '  iisssssssii  ',
    '   irrrrrrri   ',
    '  iirwwwwwrii  ',
    '  isibwwwbisi  ',
    '  iiibbbbbiii  ',
    '    ibbbbbi    ',
    '    iiiiiii    '
  ];
  const side = [
    '     iiiii     ',
    '   iiyyyyyii   ',
    '  iyylyyyyyyi  ',
    ' iyyylllyyyydi ',
    ' iydrrrrrrrrdi ',
    'iyyyyyyyyyyyyyi',
    ' ihhhhhhhssssi ',
    ' ihhhhhssssssi ',
    ' ihhhhssssisii ',
    '  ihhhssisssi  ',
    '   ihhssssssi  ',
    '  iiirrrrrri   ',
    ' ikkkibwwiwi   ',
    ' ikykibwwisi   ',
    ' ikkkibbbii    ',
    '  iiiibbbbi    ',
    '    iiiiiii    '
  ];
  const clothes = {i:ink, y:'#fcc849',l:cream,d:'#d28439',h:'#633d36',r:'#dc4935',b:'#396782',w:'#fff9d8',s:'#ffd19d',k:'#a86443'};
  function traveler(x, y, t, walking, facing) {
    const phase = walking ? Math.floor(t * 8) % 4 : 0;
    oval(x, y, 7, 2, '#b2a365');
    const lift = phase % 2;
    rect(x - 3 - lift, y - 3, 3, phase === 1 ? 2 : 4, ink);
    rect(x + 1 + lift, y - 3, 3, phase === 3 ? 2 : 4, ink);
    sprite(x - 7, y - 18 - lift, facing ? front : side, clothes);
  }
  function companion(x,y,t){
    oval(x, y, 5, 1, '#b3a667');
    sprite(x - 5, y - 9 - (Math.sin(t * 8) > .4 ? 1 : 0), [
      '   i    i  ', '    i  i   ', '  iiiiiii  ', ' irllriwwi ',
      'irrdrrisiwi', 'idrrdrissi ', ' idddiwwi  ', '  iiiiii   ', '  i  i i   '
    ], {i:ink,r:'#ee6342',d:'#a83739',s:'#a7d676',l:'#ffcb70',w:'#f7f6c7'});
  }
  function butterfly(x, y, t, color) {
    const spread = Math.sin(11*t + x) > -.4;
    const wings = spread
      ? [' ii     ii ', 'ihpi   iphi', 'ipppi ipppi', ' ipppipppi ', '  iipipii  ', '  ihpiphi  ', '   ii ii   ']
      : ['    ii     ','   ihpi    ','   ipppi   ','    ippi   ','    ipi    ','    ii     '];
    sprite(x, y, wings, {i:'#543c4c',p:color,h:'#fff7c8'});
  }
  function render(t) {
    const progress = Math.min(1, Math.max(0, (t - 2.4) / 10));
    const x = 50 + Math.round(198 * progress);
    const y = Math.round(66 + (road(x) - 66) * Math.min(1, Math.max(0, (t - .55) / 1.5)));
    const camera = Math.max(0, x - 90);
    ctx.drawImage(scene, -camera, 0);
    ctx.save();
    ctx.translate(-camera, 0);
    for (const [home, ground] of [[50,68],[302,63]]) {
      if (home < camera - 35 || home > camera + width + 20) continue;
      const open = home === 50 ? Math.max(0, Math.min(1, (t - .18) * 3, (2.4-t) * 3)) : 0;
      const w = Math.round(12 * (1 - open));
      if (w) {
        rect(home-6,ground-20,w,19,'#a05a38');
        rect(home-6,ground-20,w,2,'#e7964e');
        for(let i=1; i<w; i+=3)rect(home-6+i,ground-18,1,17,'#bb7441');
        rect(home-8+w,ground-10,2,2,cream);
      }
      for(let i=0;i<3;i++){
        const drift=(t*6+i*6)%18;
        ctx.globalAlpha=.75-drift*.035;
        oval(home+20+Math.round(drift*.4),ground-58-Math.floor(drift),2+Math.floor(drift/6),2,'#fff4da');
      }
      ctx.globalAlpha=1;
    }
    for(let i=0;i<14;i++){
      const waterY=48+(i*11+Math.floor(t*4))%80;
      if(waterY<70 || waterY>99)rect(creek(waterY)+(i*13)%24,waterY,3,1,'#d2fff2');
    }
    const waiting=t<2.25;
    companion(waiting ? 34 : x-16,waiting ? 88 : road(x-16)+2,t);
    if(t >= .55)traveler(x,y,t,(t<2.05||progress>0)&&progress<1,t<2.4||progress===1);
    const colors=['#fa9056','#b192f6','#fff7da','#69d3ff'];
    for (const [i,spot] of [22,103,133,216,240,267,297,325].entries()){
      const bx=spot+Math.round(5*Math.sin(t*1.35+i));
      const by=(i%2?50:94)+Math.round(5*Math.cos(t*2+i));
      butterfly(bx,by,t,colors[i%4]);
    }
    if(progress===1) sprite(x+5,y-27,[' rr rr ','rllrrrr','rrrrrrr',' rrrrr ','  rrr  ','   r   '],{r:'#d44349',l:'#ffaaa0'});
    ctx.restore();
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finish = 13;
  let time = 0;
  let previous = 0;
  let frame = 0;
  let running = false;
  function label(){
    const title = time >= finish ? 'Replay walk' : running ? 'Pause walk' : 'Play walk';
    travel.setAttribute('aria-label',title);
    travel.title=title;
  }
  function tick(now) {
    if (now-previous>=40) {
      const before=time;
      time+=Math.min(.1, (now-previous)/1000);
      previous=now;
      render(time);
      if(before<finish && time>=finish){
        label();
        if(reduced.matches){running=false;return;}
      }
    }
    frame=requestAnimationFrame(tick);
  }
  function pause(){
    cancelAnimationFrame(frame);
    running=false;
    label();
  }
  function play(){
    pause();
    if(time>=finish)time=0;
    previous=performance.now();
    running=true;
    frame=requestAnimationFrame(tick);
    label();
  }
  travel.addEventListener('click',()=>{
    if(running && time<finish) pause();
    else play();
  });
  document.querySelectorAll('.journey [data-action]').forEach(key=>{
    key.addEventListener('click',()=>{
      const action=key.dataset.action;
      if(action==='play')return play();
      if(action==='restart'){time=0;return play();}
      pause();
      if(action==='back')time=Math.max(0,Math.min(finish,time)-1);
      if(action==='forward')time=Math.min(finish,time+1);
      render(time);
      label();
    });
  });
  reduced.addEventListener('change',()=>{if(reduced.matches)pause();});
  render(0);
  if(!reduced.matches)play();
  else label();
})();
