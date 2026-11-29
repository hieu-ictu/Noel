/* ============================================================
   ✏️  CHỈNH SỬA Ở ĐÂY
   ============================================================ */
const CONFIG = {
  PASSWORD: "3009",                 // mật khẩu 4 số
  GREETING: "Merry Christmas",      // dòng chữ gõ ra trên cây thông
  TITLE:  "Embeddd 🎀",         // tiêu đề thiệp
  LETTER:                           // nội dung thiệp (hiện sau khi chạm cây)
"Noel này chẳng ước gì cao sang, chỉ mong những mùa đông sau này người nắm chặt tay anh vẫn luôn là em.\n\nChúc em một đêm Giáng sinh thật ấm áp và hạnh phúc. Yêu em! ❤",
  CAPTION:  "Yêu Em ❤",             // dòng chữ dưới album
  // Ảnh của bạn: bỏ vào thư mục images/ rồi khai báo, ví dụ "images/anh1.jpg". Để trống = ảnh mẫu.
  IMAGES: [
     "image/1.jpg",
     "image/2.jpg",
     "image/3.jpg",
    //"image/4.mp4",
     "image/5.jpg",
     "image/6.jpg",
     "image/7.jpg",
     "image/8.jpg",
  ],
  MUSIC_URL: "music/audio1.mp3"            // ví dụ "music/noel.mp3" (để trống = giai điệu Jingle Bells tự tạo)
};

const $ = id => document.getElementById(id);
const rnd = (a,b)=>a+Math.random()*(b-a);

/* ============================================================
   Nền: sao, tuyết, bướm
   ============================================================ */
const cv = $('bg'), ctx = cv.getContext('2d');
let W, H, DPR;
let stars = [], flakes = [], butterflies = [];
let stage = 'lock';            // lock → intro → tree → gallery
let introT = 0;

function resize(full=true){
  DPR = Math.min(devicePixelRatio||1, 2); lastW = innerWidth;
  W = innerWidth; H = innerHeight;
  for(const c of [cv, $('heartCv')]){ c.width = W*DPR; c.height = H*DPR; }
  ctx.setTransform(DPR,0,0,DPR,0,0);
  hx.setTransform(DPR,0,0,DPR,0,0);
  if(full || !stars.length) initScene();
  layoutAlbum();
}
let lastW = 0;
addEventListener('resize', ()=>{ clearTimeout(resize.t); resize.t = setTimeout(()=>resize(innerWidth!==lastW), 120); });

function initScene(){
  stars = Array.from({length: Math.round(W*H/2800)}, ()=>({
    x:rnd(0,W), y:rnd(0,H), r:rnd(.3,1.6), p:rnd(0,6.28), s:rnd(.5,2.2),
    c: Math.random()<.12 ? `hsl(${rnd(0,360)},80%,75%)` : '#fff'
  }));
  flakes = Array.from({length: 90}, ()=>({x:rnd(0,W), y:rnd(0,H), r:rnd(.8,2.4), v:rnd(.3,1), d:rnd(0,6.28)}));
  butterflies = Array.from({length:6}, (_,i)=>({
    ox: W*(.12+.76*Math.random()), oy: H*(.18+.5*Math.random()),
    ax: rnd(40,110), ay: rnd(30,80), fx: rnd(.25,.55), fy: rnd(.2,.5), ph: rnd(0,6.28),
    s: rnd(9,15), hue: [200,260,320,30,170,290][i]
  }));
}

function drawButterfly(b,t){
  const x = b.ox + b.ax*Math.sin(t*b.fx+b.ph), y = b.oy + b.ay*Math.cos(t*b.fy+b.ph);
  const dx = b.ax*b.fx*Math.cos(t*b.fx+b.ph), dy = -b.ay*b.fy*Math.sin(t*b.fy+b.ph);
  const flap = .25+.75*Math.abs(Math.cos(t*7+b.ph)), s = b.s;
  ctx.save(); ctx.translate(x,y); ctx.rotate(Math.atan2(dy,dx)+Math.PI/2);
  ctx.strokeStyle = `hsl(${b.hue},90%,75%)`; ctx.fillStyle = `hsla(${b.hue},90%,70%,.18)`;
  ctx.shadowColor = `hsl(${b.hue},100%,70%)`; ctx.shadowBlur = 10; ctx.lineWidth = 1.2;
  for(const m of [1,-1]){
    ctx.save(); ctx.scale(m*flap,1);
    ctx.beginPath(); ctx.moveTo(0,0);
    ctx.bezierCurveTo(s*.3,-s*1.3, s*1.5,-s*1.4, s*1.1,-s*.2);
    ctx.bezierCurveTo(s*1.3,s*.3, s*.8,s*1.1, s*.35,s*.95);
    ctx.bezierCurveTo(s*.1,s*.8, 0,s*.3, 0,0);
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(s*.6,-s*.5, s*.95,-s*.25); ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath(); ctx.moveTo(0,-s*.5); ctx.lineTo(0,s*.5); ctx.lineWidth=1.8; ctx.stroke();
  ctx.restore();
}

let last = performance.now();
function frame(now){
  const raw = (now-last)/1000, dt = Math.min(.05,raw); last = now; const t = now/1000;
  if(stage==='intro') introT += raw;

  const bgG = ctx.createLinearGradient(0,0,0,H);
  bgG.addColorStop(0,'#030617'); bgG.addColorStop(1,'#10183a');
  ctx.globalCompositeOperation='source-over'; ctx.fillStyle=bgG; ctx.fillRect(0,0,W,H);

  // tinh vân xanh lúc mở màn
  if(stage==='intro'){
    const k = Math.min(1,introT/2)*Math.max(.25,1-(introT-2)/3);
    const R = Math.max(W,H)*.35*(1+.03*Math.sin(t));
    const g = ctx.createRadialGradient(W/2,H*.5,0,W/2,H*.5,R+1);
    g.addColorStop(0,`rgba(40,160,110,${.22*k})`); g.addColorStop(1,'rgba(40,160,110,0)');
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  }

  // sao (bay ra từ giữa lúc mở khóa)
  const warp = stage==='intro' ? 1+Math.max(0,1-introT/2)*5 : 1;
  for(const s of stars){
    const tw = .5+.5*Math.sin(t*s.s+s.p);
    ctx.globalAlpha = .25+.75*tw; ctx.fillStyle = s.c;
    if(warp>1.2){ const dx=s.x-W/2, dy=s.y-H/2, d=Math.hypot(dx,dy)||1;
      ctx.fillRect(s.x, s.y, dx/d*s.r*warp*1.6+s.r, dy/d*s.r*warp*1.6+s.r);
      s.x += dx/d*warp*.9; s.y += dy/d*warp*.9;
      if(s.x<0||s.x>W||s.y<0||s.y>H){ s.x=W/2+rnd(-30,30); s.y=H/2+rnd(-30,30); }
    } else { ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,6.28); ctx.fill(); }
  }
  ctx.globalAlpha = 1;

  // bướm
  if(stage!=='lock'){
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha = stage==='intro' ? Math.max(0,Math.min(1,(introT-2)/2)) : 1;
    butterflies.forEach(b=>drawButterfly(b,t));
    ctx.globalAlpha = 1;
  }

  // tuyết
  ctx.globalCompositeOperation='source-over'; ctx.fillStyle='#fff';
  for(const f of flakes){
    f.y += f.v*45*dt; f.x += Math.sin(t+f.d)*.25;
    if(f.y>H){ f.y=-5; f.x=rnd(0,W); }
    ctx.globalAlpha=.75; ctx.beginPath(); ctx.arc(f.x,f.y,f.r,0,6.28); ctx.fill();
  }
  ctx.globalAlpha=1;
  requestAnimationFrame(frame);
}

/* ============================================================
   1. Màn khóa
   ============================================================ */
let typed = '';
const dotsEl = $('dots'), padEl = $('pad');
const L = CONFIG.PASSWORD.length;
dotsEl.innerHTML = '<i></i>'.repeat(L);
['1','2','3','4','5','6','7','8','9','','0','⌫'].forEach(k=>{
  const b = document.createElement('button');
  if(k===''){ b.style.visibility='hidden'; }
  else { b.textContent = k; if(k==='⌫') b.className='del'; b.onclick = ()=>press(k); }
  padEl.appendChild(b);
});
function press(k){
  if(stage!=='lock') return;
  if(k==='⌫') typed = typed.slice(0,-1);
  else if(typed.length<L) typed += k;
  [...dotsEl.children].forEach((d,i)=>d.classList.toggle('on', i<typed.length));
  $('err').classList.remove('on');
  if(typed.length===L){
    if(typed===CONFIG.PASSWORD){ setTimeout(unlock, 250); }
    else setTimeout(()=>{
      const box=$('lockBox'); box.classList.add('shake'); $('err').classList.add('on');
      setTimeout(()=>box.classList.remove('shake'),450);
      typed=''; [...dotsEl.children].forEach(d=>d.classList.remove('on'));
    },200);
  }
}
addEventListener('keydown', e=>{
  if(stage==='lock'){ if(/^\d$/.test(e.key)) press(e.key); else if(e.key==='Backspace') press('⌫'); }
  if(e.key==='Escape') closeZoom();
});
function unlock(){
  $('lockLayer').classList.add('hide');
  stage='intro'; introT=0;
  startMusic();
  $('xmas').textContent = CONFIG.GREETING;
  // sau khi sao bay ra → bắt đầu vẽ cây
  setTimeout(()=>{
    $('treeWrap').classList.add('on');
    $('xmas').classList.add('type');
    if(treeTl) treeTl.play(); else setTimeout(treeReady, 2500);   // dự phòng nếu GSAP không tải được
  }, 1500);
}

/* ============================================================
   2. Cây thông SVG (GSAP) – giữ nguyên hiệu ứng gốc của bạn
   ============================================================ */
let treeTl = null, showParticle = true;

function treeReady(){
  if(stage!=='intro') return;
  stage='tree';
  $('hint').classList.add('on');
  $('music').classList.add('on');
}

function setupTree(){
  gsap.registerPlugin(MorphSVGPlugin, DrawSVGPlugin, MotionPathPlugin, Physics2DPlugin);
  MorphSVGPlugin.convertToPath('polygon');
  const select = s => document.querySelector(s),
        mainSVG = select('.mainSVG'),
        sparkle = select('.sparkle'),
        particleColorArray = ['#E8F6F8','#ACE8F8','#F6FBFE','#A2CBDC','#B74551','#5DBA72','#910B28','#910B28','#446D39'],
        particleTypeArray = ['#star','#circ','#cross','#heart'],
        particlePool = [], numParticles = 201;
  let particleCount = 0, starTl;

  gsap.set('svg', {visibility:'visible'});
  gsap.set(sparkle, {transformOrigin:'50% 50%', y:-100});

  const getSVGPoints = path => {
    const arr = [], rawPath = MotionPathPlugin.getRawPath(path)[0];
    rawPath.forEach((el, value) => {
      const obj = {x: rawPath[value*2], y: rawPath[value*2+1]};
      if(value % 2) arr.push(obj);
    });
    return arr;
  };
  const treeBottomPath = getSVGPoints('.treeBottomPath');
  const mainTl = gsap.timeline({delay:0, repeat:0, paused:true, onComplete: treeReady});

  function flicker(p){
    gsap.killTweensOf(p, {opacity:true});
    gsap.fromTo(p, {opacity:1}, {duration:.07, opacity:Math.random(), repeat:-1});
  }
  function createParticles(){
    let i = numParticles, p;
    while(--i > -1){
      p = select(particleTypeArray[i % particleTypeArray.length]).cloneNode(true);
      mainSVG.appendChild(p);
      p.setAttribute('fill', particleColorArray[i % particleColorArray.length]);
      p.setAttribute('class', 'particle');
      particlePool.push(p);
      gsap.set(p, {x:-100, y:-100, transformOrigin:'50% 50%'});
    }
  }
  const getScale = gsap.utils.random(.5, 3, .001, true);
  function playParticle(){
    if(!showParticle) return;
    const p = particlePool[particleCount];
    gsap.set(p, {x:gsap.getProperty('.pContainer','x'), y:gsap.getProperty('.pContainer','y'), scale:getScale()});
    gsap.timeline().to(p, {
      duration: gsap.utils.random(.61, 6),
      physics2D: {velocity:gsap.utils.random(-23,23), angle:gsap.utils.random(-180,180), gravity:gsap.utils.random(-6,50)},
      scale: 0, rotation: gsap.utils.random(-123,360), ease:'power1',
      onStart: flicker, onStartParams:[p],
      onRepeat: q => gsap.set(q, {scale:getScale()}), onRepeatParams:[p]
    });
    particleCount = (particleCount+1 >= numParticles) ? 0 : particleCount+1;
  }
  function drawStar(){
    starTl = gsap.timeline({onUpdate: playParticle});
    starTl.to('.pContainer, .sparkle', {duration:6, motionPath:{path:'.treePath', autoRotate:false}, ease:'linear'})
      .to('.pContainer, .sparkle', {duration:1, onStart:()=>{showParticle=false}, x:treeBottomPath[0].x, y:treeBottomPath[0].y})
      .to('.pContainer, .sparkle', {duration:2, onStart:()=>{showParticle=true}, motionPath:{path:'.treeBottomPath', autoRotate:false}, ease:'linear'}, '-=0')
      .from('.treeBottomMask', {duration:2, drawSVG:'0% 0%', stroke:'#FFF', ease:'linear'}, '-=2');
  }
  createParticles();
  drawStar();
  mainTl.from(['.treePathMask','.treePotMask'], {
      stagger:{each:6}, drawSVG:'0% 0%', stroke:'#FFF',
      duration: gsap.utils.wrap([6,1,2]), ease:'linear'
    })
    .from('.treeStar', {duration:3, scaleY:0, scaleX:.15, transformOrigin:'50% 50%', ease:'elastic(1,0.5)'}, '-=4')
    .to('.sparkle', {duration:3, opacity:0,
      ease:'rough({strength: 2, points: 100, template: linear, taper: both, randomize: true, clamp: false})'}, '-=0')
    .to('.treeStarOutline', {duration:1, opacity:1,
      ease:'rough({strength: 2, points: 16, template: linear, taper: none, randomize: true, clamp: false})'}, '+=1');
  mainTl.add(starTl, 0);
  gsap.globalTimeline.timeScale(1.5);
  treeTl = mainTl;
}
try{ setupTree(); }catch(e){ console.warn('Không tải được GSAP, hiện cây tĩnh.', e); treeTl = null; }

/* ============================================================
   3. Bấm vào cây → trái tim + album ảnh
   ============================================================ */
function overTree(e){
  const r = document.querySelector('#treeWrap svg').getBoundingClientRect();
  return e.clientX > r.left + r.width*.2 && e.clientX < r.right - r.width*.2 && e.clientY > r.top && e.clientY < r.bottom;
}
function overHeart(e){
  return Math.abs(e.clientX-HCX) < 220*HK && Math.abs(e.clientY-(HCY+12*HK)) < 210*HK;
}
function onTap(e){
  if(e.target.closest && e.target.closest('button')) return;
  if(stage==='tree' && overTree(e)) openLetter();
  else if(stage==='heart' && performance.now()>heartReadyAt && overHeart(e)) openAlbum();
}
document.addEventListener('pointerdown', onTap);
document.addEventListener('pointermove', e=>{
  const on = (stage==='tree' && overTree(e)) || (stage==='heart' && overHeart(e));
  document.body.style.cursor = on ? 'pointer' : '';
});

/* ---- bấm cây → cây mờ → thiệp hiện → chạm để đóng → trái tim + album ---- */
let typeId = null, typeDone = false;
function openLetter(){
  stage='letter'; showParticle=false;
  document.body.style.cursor='';
  $('hint').classList.remove('on');
  $('treeWrap').classList.add('gone'); $('xmas').classList.add('gone');
  setTimeout(()=>{
    $('lTitle').textContent = CONFIG.TITLE;
    $('letterLayer').classList.remove('hide');
    typeLetter();
  }, 900);
}
function typeLetter(){
  const p=$('lText'), txt=CONFIG.LETTER; let i=0; typeDone=false;
  p.textContent=''; p.classList.remove('done'); $('lClose').classList.remove('on');
  const finish = ()=>{ clearInterval(typeId); p.textContent=txt; p.classList.add('done'); $('lClose').classList.add('on'); typeDone=true; };
  typeLetter.finish = finish;
  typeId = setInterval(()=>{ p.textContent = txt.slice(0,++i); if(i>=txt.length) finish(); }, 40);
}
// chạm lần 1: hiện hết chữ; chạm lần 2: đóng thiệp
$('letterLayer').addEventListener('click', ()=>{
  if(stage!=='letter') return;
  if(!typeDone){ typeLetter.finish(); return; }
  closeLetter();
});
let heartReadyAt = Infinity;
function closeLetter(){
  stage='heart';
  $('letterLayer').classList.add('hide');
  setTimeout(()=>{
    layoutAlbum();
    hparts = []; heartOn = true;
    $('heartCv').classList.remove('gone');
    $('hint').textContent = 'Chạm vào trái tim nhé ❤';
    $('hint').classList.add('on');
    heartReadyAt = performance.now() + 600;
  }, 700);
}
// chạm trái tim → trái tim mờ dần → hiện album
function openAlbum(){
  stage='album';
  document.body.style.cursor='';
  $('hint').classList.remove('on');
  $('heartCv').classList.add('gone');
  setTimeout(()=>{
    buildRing(); albumOn = true;
    $('caption').textContent = CONFIG.CAPTION;
    $('album').classList.add('on');
  }, 800);
  setTimeout(()=>{ heartOn = false; hparts = []; }, 1400);
}

/* ---- hiệu ứng trái tim hạt đỏ (từ file heart.html của bạn) ---- */
const hcv = $('heartCv'), hx = hcv.getContext('2d');
let HK = 1, HCX = 0, HCY = 0, hparts = [], heartOn = false, hAcc = 0, hLast = 0;
const HS = {length:500, duration:2, velocity:100, effect:-.75, size:30};

function pointOnHeart(t){
  return {
    x: 160*Math.pow(Math.sin(t),3),
    y: 130*Math.cos(t) - 50*Math.cos(2*t) - 20*Math.cos(3*t) - 10*Math.cos(4*t) + 25
  };
}
const hImg = (()=>{
  const c = document.createElement('canvas'); c.width = c.height = HS.size*2;
  const g = c.getContext('2d'), S = HS.size*2;
  g.beginPath();
  for(let t=-Math.PI; t<=Math.PI; t+=.01){
    const p = pointOnHeart(t), x = S/2 + p.x*S/350, y = S/2 - p.y*S/350;
    t===-Math.PI ? g.moveTo(x,y) : g.lineTo(x,y);
  }
  g.closePath(); g.fillStyle = '#e80c29'; g.fill();
  return c;
})();
const ease = t => (--t)*t*t + 1;

function heartFrame(now){
  requestAnimationFrame(heartFrame); requestAnimationFrame(ringFrame);
  const dt = Math.min(.05, (now-hLast)/1000); hLast = now;
  hx.clearRect(0,0,W,H);
  if(!heartOn) return;

  hAcc += HS.length/HS.duration*dt;
  while(hAcc >= 1){
    hAcc--;
    const pos = pointOnHeart(Math.PI - 2*Math.PI*Math.random()), len = Math.hypot(pos.x,pos.y) || 1;
    const vx = pos.x/len*HS.velocity*HK, vy = -pos.y/len*HS.velocity*HK;
    hparts.push({x:HCX+pos.x*HK, y:HCY-pos.y*HK, vx, vy, age:0});
  }
  for(let i=hparts.length-1; i>=0; i--){
    const p = hparts[i];
    p.x += p.vx*dt; p.y += p.vy*dt;
    p.vx += p.vx*HS.effect*dt; p.vy += p.vy*HS.effect*dt;
    p.age += dt;
    if(p.age >= HS.duration){ hparts.splice(i,1); continue; }
    const s = HS.size*HK*ease(p.age/HS.duration);
    hx.globalAlpha = 1 - p.age/HS.duration;
    hx.drawImage(hImg, p.x-s/2, p.y-s/2, s, s);
  }
  hx.globalAlpha = 1;
}

/* ---- album ---- */
function placeholder(i){
  const c=document.createElement('canvas'); c.width=c.height=400; const g=c.getContext('2d');
  const h=(i*47+330)%360, gr=g.createLinearGradient(0,0,400,400);
  gr.addColorStop(0,`hsl(${h},85%,82%)`); gr.addColorStop(1,`hsl(${(h+40)%360},80%,65%)`);
  g.fillStyle=gr; g.fillRect(0,0,400,400);
  g.font='170px serif'; g.textAlign='center'; g.textBaseline='middle';
  g.fillText(['💗','🎄','⭐','🎁','🦋','❄️','💖','🌟'][i%8],200,190);
  g.font='700 26px sans-serif'; g.fillStyle='rgba(255,255,255,.9)'; g.fillText('Ảnh '+(i+1),200,350);
  return c.toDataURL('image/jpeg',.85);
}
const imgs = ()=> CONFIG.IMAGES.length ? CONFIG.IMAGES : (imgs.cache ||= Array.from({length:12},(_,i)=>placeholder(i)));
let albumOn = false, rLast = 0;
const AUTO = 10;                                   // tốc độ tự xoay (độ/giây)
const ring = {angle:0, vel:AUTO, dragging:false, zoomed:false, cards:[], N:9, step:40, R:200};

function layoutAlbum(){
  if(!W) return;
  HK = Math.min(1.2, W/540, H*.9/563);
  HCX = W/2; HCY = H*.42;
  if(albumOn && !ring.zoomed) buildRing();
}

// dựng vòng ảnh hình trụ
function buildRing(){
  const list = imgs(), n = list.length;
  const N = Math.min(16, Math.max(9, n));
  const cw = Math.round(Math.min(W*.32, 170, H*.22)), ch = Math.round(cw*1.33);
  const R = Math.round((cw+12)/2/Math.tan(Math.PI/N));
  const el = $('ring'); el.innerHTML = '';
  el.style.setProperty('--cw', cw+'px'); el.style.setProperty('--ch', ch+'px');
  $('stage3d').style.perspective = Math.max(560, R*3.4)+'px';
  ring.N = N; ring.step = 360/N; ring.R = R; ring.cards = [];
  for(let i=0;i<N;i++){
    const d = document.createElement('div'); d.className = 'c';
    d.style.transform = `rotateY(${i*ring.step}deg) translateZ(${R}px)`;
    const im = new Image(); im.src = list[i % n]; im.draggable = false; d.appendChild(im);
    el.appendChild(d); ring.cards.push(d);
  }
}

function ringFrame(now){
  requestAnimationFrame(ringFrame);
  const dt = Math.min(.05, (now-rLast)/1000); rLast = now;
  if(!albumOn || !ring.cards.length) return;
  if(!ring.dragging && !ring.zoomed){
    ring.angle += ring.vel*dt;
    ring.vel += (AUTO - ring.vel)*Math.min(1, dt*1.2);     // vuốt xong, tốc độ giảm dần về tự xoay
  }
  $('ring').style.transform = `rotateX(-9deg) rotateY(${ring.angle}deg)`;
  for(let i=0;i<ring.N;i++){
    const f = Math.cos((i*ring.step + ring.angle)*Math.PI/180);     // 1 = đang quay mặt về phía bạn
    ring.cards[i].style.filter = `brightness(${(.4 + .6*(f+1)/2).toFixed(2)})`;
  }
}

// vuốt để xoay, chạm để phóng to
(()=>{
  const st = $('stage3d'); let lx = 0, sx0 = 0, sy0 = 0, lt = 0;
  st.addEventListener('pointerdown', e=>{
    if(ring.zoomed) return;
    ring.dragging = true; lx = sx0 = e.clientX; sy0 = e.clientY; lt = performance.now(); ring.vel = 0;
    st.classList.add('drag'); try{ st.setPointerCapture(e.pointerId); }catch(_){}
  });
  st.addEventListener('pointermove', e=>{
    if(!ring.dragging) return;
    const now = performance.now(), dx = e.clientX - lx; lx = e.clientX;
    const d = dx*.4; ring.angle += d;
    const v = d / Math.max(.008, (now-lt)/1000); lt = now;
    ring.vel = ring.vel*.5 + v*.5;
  });
  const end = (e, cancelled)=>{
    if(!ring.dragging) return;
    ring.dragging = false; st.classList.remove('drag');
    const moved = Math.hypot(e.clientX-sx0, e.clientY-sy0);
    ring.vel = Math.max(-420, Math.min(420, ring.vel));
    if(!cancelled && moved < 8){
      ring.vel = AUTO;
      const t = document.elementFromPoint(e.clientX, e.clientY), card = t && t.closest && t.closest('#ring .c');
      if(card) openZoom(card);
    }
  };
  st.addEventListener('pointerup', e=>end(e,false));
  st.addEventListener('pointercancel', e=>end(e,true));
})();

/* ---- phóng to ảnh / thu về ---- */
let zoomCard = null, zoomBusy = false, zoomAt = 0;
function openZoom(card){
  if(ring.zoomed || zoomBusy) return;
  const r = card.getBoundingClientRect(), z = $('zoom'), zi = $('zoomImg');
  ring.zoomed = true; zoomCard = card; zoomAt = performance.now();
  zi.style.transition = 'none'; zi.src = card.querySelector('img').src;
  Object.assign(zi.style, {left:r.left+'px', top:r.top+'px', width:r.width+'px', height:r.height+'px'});
  z.classList.add('on'); card.style.visibility = 'hidden';
  void zi.offsetWidth; zi.style.transition = '';
  const w = Math.min(W*.92, H*.78*.75), h = w/.75;
  requestAnimationFrame(()=>{
    z.classList.add('show');
    Object.assign(zi.style, {left:(W-w)/2+'px', top:(H-h)/2+'px', width:w+'px', height:h+'px'});
  });
}
function closeZoom(){
  if(!ring.zoomed || zoomBusy || !zoomCard) return;
  zoomBusy = true;
  const r = zoomCard.getBoundingClientRect(), z = $('zoom'), zi = $('zoomImg');
  z.classList.remove('show');
  Object.assign(zi.style, {left:r.left+'px', top:r.top+'px', width:r.width+'px', height:r.height+'px'});
  setTimeout(()=>{
    z.classList.remove('on'); zoomCard.style.visibility = ''; zoomCard = null;
    ring.zoomed = false; zoomBusy = false;
  }, 460);
}
$('zoom').addEventListener('click', ()=>{ if(performance.now()-zoomAt > 450) closeZoom(); });

/* ============================================================
   Nhạc
   ============================================================ */
let audio=null, ac=null, playing=false, seqTimer=null;
const MELODY=[[659,.25],[659,.25],[659,.5],[659,.25],[659,.25],[659,.5],[659,.25],[784,.25],[523,.375],[587,.125],[659,1],
              [698,.25],[698,.25],[698,.375],[698,.125],[698,.25],[659,.25],[659,.25],[659,.125],[659,.125],[659,.25],[587,.25],[587,.25],[659,.25],[587,.5],[784,.5]];
function playSeq(i=0){
  if(!playing) return;
  const [f,d]=MELODY[i%MELODY.length], t=ac.currentTime, dur=d*1.1;
  const o=ac.createOscillator(), g=ac.createGain();
  o.type='triangle'; o.frequency.value=f; o.connect(g); g.connect(ac.destination);
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.12,t+.02); g.gain.exponentialRampToValueAtTime(.001,t+dur);
  o.start(t); o.stop(t+dur+.05);
  seqTimer=setTimeout(()=>playSeq(i+1), dur*1000*.95 + (i%MELODY.length===MELODY.length-1?900:0));
}
function startMusic(){
  if(playing) return; playing=true;
  if(CONFIG.MUSIC_URL){ audio ||= Object.assign(new Audio(CONFIG.MUSIC_URL),{loop:true}); audio.play().catch(()=>{}); }
  else { ac ||= new (window.AudioContext||window.webkitAudioContext)(); ac.resume(); playSeq(); }
  $('music').textContent='♪ Pause Music';
}
function stopMusic(){
  playing=false; clearTimeout(seqTimer); if(audio) audio.pause(); $('music').textContent='♪ Play Music';
}
$('music').onclick=()=>playing?stopMusic():startMusic();

/* ============================================================ */
resize(); requestAnimationFrame(frame); requestAnimationFrame(heartFrame); requestAnimationFrame(ringFrame);
