(() => {
  "use strict";
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const staticCanvas = document.createElement("canvas");
  staticCanvas.width = 960;
  staticCanvas.height = 600;
  const staticCtx = staticCanvas.getContext("2d");
  const Core = window.GlyphPeriscopeCore;
  const $ = (id) => document.getElementById(id);
  const W = 960, H = 600, TILE = 48;
  const State = { TITLE: "title", PLAYING: "playing", PAUSED: "paused", STAGE_CLEAR: "stage-clear", WON: "won", LOST: "lost" };
  const keys = {};
  let levelIndex = 0, score = 0, lives = 3, glyphs = 0;
  let player, sentries, glyphItems, gates, winds, exit, walls, gameState = State.TITLE;
  let lastTime = 0, accumulator = 0, simulationTime = 0, invulnerable = 0, particles = [], messageTimer = 0;
  const FIXED_STEP = 1 / 60;
  function resizeCanvas() {
    const size = Core.canvasBackingSize(W, H, window.devicePixelRatio || 1);
    [canvas, staticCanvas].forEach(layer=>{
      if(layer.width!==size.width||layer.height!==size.height){
        layer.width=size.width;
        layer.height=size.height;
      }
    });
    ctx.setTransform(size.ratio, 0, 0, size.ratio, 0, 0);
    staticCtx.setTransform(size.ratio, 0, 0, size.ratio, 0, 0);
    if(walls)renderStaticLayer();
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
  const levelData = [
    {name:"First Etching", subtitle:"Learn the prism paths", player:[72,528], exit:[888,72], glyphs:[[240,528],[480,288],[816,144]], walls:[[3,2],[3,3],[3,4],[7,1],[7,2],[7,3],[11,8],[11,9]], gates:[{x:384,y:240,vertical:true,open:false},{x:624,y:432,vertical:false,open:true}], sentries:[[432,144,1,0,90,432],[720,336,0,1,300,480]], winds:[]},
    {name:"Patrol Watch",subtitle:"Read the sentry routes",player:[72,528],exit:[888,72],glyphs:[[192,144],[480,528],[816,384]],walls:[[4,1],[4,2],[4,3],[4,4],[8,7],[8,8],[8,9],[10,2],[10,3]],gates:[{x:288,y:336,vertical:false,open:false},{x:672,y:192,vertical:true,open:false}],sentries:[[288,144,1,0,160,432],[576,384,0,1,144,480],[768,240,1,0,96,240]],winds:[]},
    {name:"Twin Obelisks",subtitle:"Rotate both prism gates",player:[72,528],exit:[888,72],glyphs:[[144,288],[480,144],[816,480]],walls:[[2,2],[2,3],[2,4],[6,2],[6,3],[6,4],[10,7],[10,8],[10,9],[14,2],[14,3]],gates:[{x:336,y:288,vertical:true,open:false},{x:624,y:336,vertical:false,open:false}],sentries:[[240,432,1,0,144,432],[528,192,0,1,144,432],[768,288,1,0,96,240]],winds:[]},
    {name:"Eroding Winds",subtitle:"Fight the moving desert gusts",player:[72,528],exit:[888,72],glyphs:[[192,432],[480,144],[816,384]],walls:[[3,1],[3,2],[3,3],[3,4],[9,7],[9,8],[9,9],[13,2],[13,3],[13,4]],gates:[{x:384,y:336,vertical:false,open:false},{x:672,y:240,vertical:true,open:false}],sentries:[[240,192,1,0,144,480],[576,432,0,1,144,480],[816,192,1,0,96,240]],winds:[{x:240,y:240,w:190,h:95,dir:1},{x:570,y:390,w:210,h:100,dir:-1}]},
    {name:"The Final Periscope",subtitle:"Master the monolith court",player:[72,528],exit:[888,72],glyphs:[[144,144],[480,528],[816,144]],walls:[[2,2],[2,3],[2,4],[5,7],[5,8],[5,9],[9,1],[9,2],[9,3],[13,7],[13,8],[13,9],[16,3],[16,4]],gates:[{x:288,y:240,vertical:true,open:false},{x:480,y:336,vertical:false,open:false},{x:720,y:240,vertical:true,open:false}],sentries:[[240,384,1,0,144,480],[432,144,0,1,144,432],[672,432,1,0,96,240],[816,288,0,1,96,432]],winds:[{x:180,y:210,w:170,h:90,dir:1},{x:510,y:410,w:180,h:85,dir:-1},{x:700,y:110,w:130,h:80,dir:1}]}
  ];

  function loadLevel(index) {
    const d = levelData[index];
    levelIndex=index; glyphs=0;
    player={x:d.player[0],y:d.player[1],r:14,speed:205};
    exit={x:d.exit[0],y:d.exit[1],r:20};
    walls=d.walls.map(([x,y])=>({x:x*TILE,y:y*TILE,w:TILE,h:TILE}));
    gates=d.gates.map(g=>({...g,w:g.vertical?18:68,h:g.vertical?68:18,angle:g.open?Math.PI/2:0}));
    renderStaticLayer();
    sentries=d.sentries.map(([x,y,dx,dy,min,max])=>({x,y,dx,dy,min,max,speed:75+index*8,phase:Math.random()*6}));
    glyphItems=d.glyphs.map(([x,y])=>({x,y,taken:false,phase:Math.random()*6}));
    winds=d.winds.map(w=>({...w,phase:Math.random()*5}));
    particles=[]; simulationTime=0; invulnerable=1.2; gameState=State.PLAYING;
    $("levelLabel").textContent=String(index+1).padStart(2,"0")+" / 05";
    $("glyphLabel").textContent="0 / "+glyphItems.length;
    $("levelName").textContent="Level "+(index+1)+" — "+d.name;
    $("objectiveText").textContent=index===0
      ?"Tutorial: move with WASD / arrows, then collect every glyph."
      :"Objective: collect all glyphs and reach the exit.";
    $("pauseBtn").textContent="Pause";
    $("overlay").classList.add("hidden");
    canvas.focus();
    updateHUD();
  }
  function updateHUD(){
    $("scoreLabel").textContent=String(score).padStart(4,"0");
    $("livesLabel").textContent="♥ ".repeat(lives).trim()+(lives<3?" ♡ ".repeat(3-lives):"");
    $("livesLabel").setAttribute("aria-label",lives+" lives remaining");
  }
  function rectsOverlap(a,b){return a.x < b.x+b.w && a.x+a.w>b.x && a.y<b.y+b.h && a.y+a.h>b.y;}
  function solidRects(){return walls.concat(gates.filter(g=>!g.open));}
  function blocked(x,y,r){if(x-r<0||x+r>W||y-r<0||y+r>H)return true;return solidRects().some(o=>Core.circleRect(x,y,r,o));}
  function movePlayer(dt){
    let dx=0,dy=0;
    if(keys.ArrowLeft||keys.a)dx--;if(keys.ArrowRight||keys.d)dx++;
    if(keys.ArrowUp||keys.w)dy--;if(keys.ArrowDown||keys.s)dy++;
    const direction=Core.normalizeVector(dx,dy);dx=direction.x*player.speed*dt;dy=direction.y*player.speed*dt;
    if(!blocked(player.x+dx,player.y,player.r))player.x+=dx;
    if(!blocked(player.x,player.y+dy,player.r))player.y+=dy;
    const windForce=Core.windForceAt(winds,player.x,player.y);
    const windX=player.x+windForce.x*dt;
    if(!blocked(windX,player.y,player.r))player.x=windX;
  }
  function toggleGate(gate) {
    if(gate.open&&!Core.canCloseGate(player,gate)){
      $("objectiveText").textContent="Move clear of the prism before closing it.";
      messageTimer=1.5;
      return;
    }
    gate.open=!gate.open;
    burst(gate.x+gate.w/2,gate.y+gate.h/2,"#e6b65c",12);
    score+=10;
    updateHUD();
    $("objectiveText").textContent=gate.open?"Prism gate opened. Find the safe corridor!":"Prism gate closed.";
  }
  function rotateGate(){
    const nearest=Core.nearestByCenter(gates,player.x,player.y,65);
    if(nearest)toggleGate(nearest);
    else {$("objectiveText").textContent="Move closer to a prism gate to rotate it.";messageTimer=1.5;}
  }
  function burst(x,y,color,n){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,s=35+Math.random()*130;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.45+Math.random()*.45,color});}}
  function hurt(){
    if(invulnerable>0)return;
    lives--;invulnerable=1.6;burst(player.x,player.y,"#ff6969",20);updateHUD();
    if(lives<=0){endGame(false);return;}
    player.x=levelData[levelIndex].player[0];player.y=levelData[levelIndex].player[1];
    $("objectiveText").textContent="Hit by a sentry! Be careful — "+lives+" lives left.";
  }
  function update(dt){
    if(gameState!==State.PLAYING)return;
    simulationTime+=dt;
    invulnerable=Math.max(0,invulnerable-dt);messageTimer=Math.max(0,messageTimer-dt);
    movePlayer(dt);
    sentries.forEach(s=>{
      if(s.dx){const step=Core.patrolStep(s.x,s.dx,s.speed,s.min,s.max,dt);s.x=step.position;s.dx=step.direction;}
      if(s.dy){const step=Core.patrolStep(s.y,s.dy,s.speed,s.min,s.max,dt);s.y=step.position;s.dy=step.direction;}
      if(Core.circlesOverlap(player.x,player.y,player.r,s.x,s.y,13))hurt();
    });
    if(gameState!==State.PLAYING)return;
    glyphItems.forEach(g=>{g.phase+=dt*3;if(!g.taken&&Math.hypot(player.x-g.x,player.y-g.y)<player.r+13){g.taken=true;glyphs++;score+=100;burst(g.x,g.y,"#63d7c5",18);$("glyphLabel").textContent=glyphs+" / "+glyphItems.length;updateHUD();$("objectiveText").textContent="Glyph secured! "+(glyphItems.length-glyphs)+" remaining."; }});
    if(glyphs<glyphItems.length&&Math.hypot(player.x-exit.x,player.y-exit.y)<player.r+exit.r+10){
      const hint="Exit sealed — collect "+(glyphItems.length-glyphs)+" more glyph"+(glyphItems.length-glyphs===1?"":"s")+".";
      if($("objectiveText").textContent!==hint)$("objectiveText").textContent=hint;
    }
    winds.forEach(w=>w.phase+=dt*2);
    gates.forEach(g=>g.angle=Core.gateRotationStep(g.angle,g.open,dt));
    particles=particles.filter(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.97;p.vy*=.97;p.life-=dt;return p.life>0;});
    if(glyphs===glyphItems.length&&Math.hypot(player.x-exit.x,player.y-exit.y)<player.r+exit.r){
      score+=250;updateHUD();
      if(levelIndex===4)endGame(true);else{
        gameState=State.STAGE_CLEAR;
        showOverlay("STAGE CLEARED","Level "+(levelIndex+1)+" Complete!","Excellent work. Your glyphs unlocked the next sandstone court.", "Next Level",()=>loadLevel(levelIndex+1));
      }
    }
  }
  function renderStaticLayer() {
    staticCtx.clearRect(0,0,W,H);
    const grad=staticCtx.createLinearGradient(0,0,W,H);grad.addColorStop(0,"#293943");grad.addColorStop(1,"#17242c");staticCtx.fillStyle=grad;staticCtx.fillRect(0,0,W,H);
    staticCtx.strokeStyle="#ffffff0b";staticCtx.lineWidth=1;
    for(let x=0;x<W;x+=TILE){staticCtx.beginPath();staticCtx.moveTo(x,0);staticCtx.lineTo(x,H);staticCtx.stroke();}
    for(let y=0;y<H;y+=TILE){staticCtx.beginPath();staticCtx.moveTo(0,y);staticCtx.lineTo(W,y);staticCtx.stroke();}
    staticCtx.strokeStyle="#b78b52";staticCtx.lineWidth=8;staticCtx.strokeRect(4,4,W-8,H-8);
    walls.forEach(w=>{staticCtx.fillStyle="#8b7257";staticCtx.fillRect(w.x,w.y,w.w,w.h);staticCtx.fillStyle="#b4936d";staticCtx.fillRect(w.x+4,w.y+4,w.w-8,8);staticCtx.strokeStyle="#493f35";staticCtx.strokeRect(w.x+.5,w.y+.5,w.w-1,w.h-1);});
  }
  function draw() {
    ctx.clearRect(0,0,W,H);
    ctx.drawImage(staticCanvas,0,0,W,H);
    winds.forEach(w=>{
      ctx.save();
      ctx.globalAlpha=Core.windWarningAlpha(w.phase);
      ctx.fillStyle="#c5a66a18";
      ctx.fillRect(w.x,w.y,w.w,w.h);
      ctx.strokeStyle="#d9bd7a";
      ctx.setLineDash([7,7]);
      ctx.strokeRect(w.x,w.y,w.w,w.h);
      ctx.setLineDash([]);
      for(let i=0;i<3;i++){
        const yy=w.y+20+i*25+Math.sin(w.phase+i)*6;
        ctx.strokeStyle="#e7c98a";
        ctx.beginPath();
        ctx.moveTo(w.x+12,yy);
        ctx.quadraticCurveTo(w.x+w.w/2,yy-10,w.x+w.w-12,yy);
        ctx.stroke();
      }
      ctx.fillStyle="#f1d89a";
      ctx.font="bold 9px monospace";
      ctx.textAlign="center";
      ctx.fillText(w.dir>0?"GUST  →":"←  GUST",w.x+w.w/2,w.y+w.h-8);
      ctx.restore();
    });
    // exit
    ctx.save();ctx.translate(exit.x,exit.y);ctx.strokeStyle=glyphs===glyphItems.length?"#63d7c5":"#6a7a7f";ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,22+Math.sin(simulationTime*1000/220)*2,0,Math.PI*2);ctx.stroke();ctx.fillStyle=glyphs===glyphItems.length?"#63d7c533":"#65747a22";ctx.beginPath();ctx.arc(0,0,16,0,Math.PI*2);ctx.fill();ctx.fillStyle="#eaf4f0";ctx.font="bold 10px monospace";ctx.textAlign="center";ctx.fillText("EXIT",0,4);ctx.restore();
    gates.forEach(g=>{
      const progress=g.angle/(Math.PI/2);
      const scale=Math.max(0.06,1-progress);
      const centerX=g.x+g.w/2,centerY=g.y+g.h/2;
      ctx.save();
      ctx.translate(centerX,centerY);
      ctx.scale(g.vertical?1:scale,g.vertical?scale:1);
      ctx.globalAlpha=1-progress;
      ctx.fillStyle=g.open?"#3b897e":"#b5793c";
      ctx.fillRect(-g.w/2,-g.h/2,g.w,g.h);
      ctx.strokeStyle=g.open?"#81e0ce":"#f0c06a";
      ctx.lineWidth=3;
      ctx.strokeRect(-g.w/2+2,-g.h/2+2,g.w-4,g.h-4);
      if(progress<0.7){
        ctx.fillStyle="#14242b";
        ctx.font="bold 10px monospace";
        ctx.textAlign="center";
        ctx.fillText(g.open?"OPEN":"PRISM",0,4);
      }
      ctx.restore();
      ctx.save();
      ctx.translate(centerX,centerY);
      ctx.rotate(g.angle);
      ctx.fillStyle="#f0c06a";
      ctx.beginPath();
      ctx.moveTo(0,-7);ctx.lineTo(7,0);ctx.lineTo(0,7);ctx.lineTo(-7,0);ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
    glyphItems.forEach(g=>{if(g.taken)return;const r=10+Math.sin(g.phase)*2;ctx.save();ctx.translate(g.x,g.y);ctx.rotate(Math.PI/4);ctx.shadowBlur=20;ctx.shadowColor="#63d7c5";ctx.fillStyle="#63d7c5";ctx.fillRect(-r/2,-r/2,r,r);ctx.restore();});
    sentries.forEach(s=>{ctx.save();ctx.translate(s.x,s.y);ctx.shadowBlur=18;ctx.shadowColor="#ff6666";ctx.fillStyle="#e95d5d";ctx.beginPath();ctx.arc(0,0,13,0,Math.PI*2);ctx.fill();ctx.fillStyle="#351d22";ctx.beginPath();ctx.arc(-4,-2,2,0,Math.PI*2);ctx.arc(4,-2,2,0,Math.PI*2);ctx.fill();ctx.restore();});
    // Player
    ctx.save();ctx.translate(player.x,player.y);if(invulnerable>0&&Math.floor(simulationTime/.09)%2===0)ctx.globalAlpha=.35;ctx.shadowBlur=22;ctx.shadowColor="#e6b65c";ctx.fillStyle="#f1c66f";ctx.beginPath();ctx.moveTo(0,-16);ctx.lineTo(13,12);ctx.lineTo(0,7);ctx.lineTo(-13,12);ctx.closePath();ctx.fill();ctx.strokeStyle="#fff0c3";ctx.lineWidth=2;ctx.stroke();ctx.restore();
    particles.forEach(p=>{ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,4,4);ctx.globalAlpha=1;});
    // level marker
    ctx.fillStyle="#e6c88a";ctx.font="12px monospace";ctx.textAlign="left";ctx.fillText("COURT 0"+(levelIndex+1),22,28);
    if(messageTimer>0){ctx.fillStyle="#fff";ctx.font="13px Manrope";ctx.textAlign="center";ctx.fillText("Find a glowing prism gate nearby",W/2,35);}
  }
  function loop(t) {
    const dt = Core.frameDeltaSeconds(t, lastTime, 0.1);
    lastTime = t;
    if (gameState !== State.PLAYING) {
      accumulator = 0;
    } else {
      accumulator += dt;
      while (accumulator >= FIXED_STEP) {
        update(FIXED_STEP);
        accumulator -= FIXED_STEP;
      }
    }
    draw();
    requestAnimationFrame(loop);
  }
  function showOverlay(eyebrow,title,text,button,action){$("overlayEyebrow").textContent=eyebrow;$("overlayTitle").textContent=title;$("overlayText").textContent=text;$("overlayBtn").textContent=button;$("overlayBtn").onclick=action;$("overlay").classList.remove("hidden");$("overlayBtn").focus();}
  function endGame(won){
    gameState=won?State.WON:State.LOST;
    showOverlay(won?"MISSION COMPLETE":"MISSION FAILED",won?"The Monolith Is Restored!":"Explorer Down",won?"You cleared all five courts and mastered the Glyph Periscope. Final score: "+score:"You ran out of integrity. Final score: "+score,won?"Play Again":"Try Again",restartRun);
  }
  function restartRun(){
    score=0;
    lives=3;
    loadLevel(0);
  }
  $("overlayBtn").onclick=()=>loadLevel(0);
  $("pauseBtn").addEventListener("click",()=>{
    if(gameState===State.PLAYING){
      gameState=State.PAUSED;
      $("pauseBtn").textContent="Resume";
      showOverlay("PAUSED","Take a breath","The sandstone court is waiting. Resume when you are ready.","Resume",()=>{
        $("overlay").classList.add("hidden");
        gameState=State.PLAYING;
        $("pauseBtn").textContent="Pause";
        canvas.focus();
      });
    }else if(gameState===State.PAUSED){
      $("overlay").classList.add("hidden");
      gameState=State.PLAYING;
      $("pauseBtn").textContent="Pause";
      canvas.focus();
    }
  });
  function clearKeys() {
    Object.keys(keys).forEach(key=>{keys[key]=false;});
  }
  window.addEventListener("keydown",e=>{
    const target=e.target;
    if(target&&/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))return;
    const k=e.key.toLowerCase();
    keys[e.key]=true;keys[k]=true;
    const movementKey=["arrowup","arrowdown","arrowleft","arrowright","w","a","s","d"].includes(k);
    if(movementKey&&gameState===State.PLAYING)e.preventDefault();
    if(k==="e"&&!e.repeat&&gameState===State.PLAYING)rotateGate();
    if(k==="r"&&!e.repeat&&gameState===State.PLAYING){
      gameState=State.PAUSED;
      $("pauseBtn").textContent="Resume";
      showOverlay("RESTART RUN","Restart the expedition?","Your score, lives, and level progress will reset.","Restart Run",restartRun);
    }
    if((k==="p"||k==="escape")&&!e.repeat&&(gameState===State.PLAYING||gameState===State.PAUSED)){
      e.preventDefault();
      $("pauseBtn").click();
    }
  });
  window.addEventListener("keyup",e=>{keys[e.key]=false;keys[e.key.toLowerCase()]=false;});
  window.addEventListener("blur",clearKeys);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)clearKeys();});
  // Click a nearby gate to rotate it too (useful for mouse users).
  canvas.addEventListener("click",e=>{
    if(gameState!==State.PLAYING)return;
    const r=canvas.getBoundingClientRect();
    const point=Core.pointerToCanvas(e.clientX,e.clientY,r,W,H);
    if(!point)return;
    const nearest=Core.nearestByCenter(gates,point.x,point.y,Infinity,g=>point.x>=g.x-20&&point.x<=g.x+g.w+20&&point.y>=g.y-20&&point.y<=g.y+g.h+20);
    if(nearest)toggleGate(nearest);
  });
  loadLevel(0);gameState=State.TITLE;
  showOverlay("MISSION BRIEFING","Enter the Monolith","Collect all three glowing glyphs, rotate prism gates to open safe corridors, avoid red patrol sentries and reach the exit. You have three lives.","Start Game",()=>loadLevel(0));
  requestAnimationFrame(loop);
})();