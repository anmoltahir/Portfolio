/* =========================================================
   EDIT THESE
   ========================================================= */
const ROLES = ['builder of things.', 'problem solver.', 'future game dev.', 'curious human.'];

// One line = one artifact. "folder" = folder inside /projects/ with an index.html in it.
// color: "blue" | "stone" | "ember"
const PROJECTS = [
  { title: 'Project One',   desc: 'EDIT ME: one line about this project.', folder: 'project-1', color: 'blue'  },
  { title: 'Project Two',   desc: 'EDIT ME: one line about this project.', folder: 'project-2', color: 'stone' },
  { title: 'Project Three', desc: 'EDIT ME: one line about this project.', folder: 'project-3', color: 'ember' },
  { title: 'Project Four',  desc: 'EDIT ME: one line about this project.', folder: 'project-4', color: 'blue'  },
];
/* ========================================================= */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

/* ---------- name letters ---------- */
const nameEl = $('#name');
[...nameEl.dataset.name].forEach((c, i) => {
  const s = document.createElement('span');
  if (c === ' ') s.className = 'sp';
  else { s.className = 'ch'; s.textContent = c; s.style.setProperty('--k', i); }
  nameEl.appendChild(s);
});
$('#yr').textContent = new Date().getFullYear();

/* ---------- typing line ---------- */
(function typing(){
  const el = $('#typed'); let r = 0, i = 0, del = false;
  function step(){
    const word = ROLES[r];
    el.textContent = word.slice(0, i);
    if (!del && i === word.length) { del = true; return setTimeout(step, 1600); }
    if (del && i === 0) { del = false; r = (r + 1) % ROLES.length; }
    i += del ? -1 : 1;
    setTimeout(step, del ? 35 : 70);
  }
  setTimeout(step, 2000);
})();

/* ---------- stars ---------- */
const sc = $('#stars'), sctx = sc.getContext('2d');
let SW, SH, stars = [];
function sizeStars(){
  SW = sc.width = innerWidth; SH = sc.height = innerHeight;
  stars = Array.from({length: Math.round(SW*SH/9000)}, () => ({
    x: Math.random()*SW, y: Math.random()*SH, z: Math.random()*.9 + .1, t: Math.random()*6.28, c: Math.random() < .12 ? '#ff8a70' : '#cfdbe7'
  }));
}
sizeStars(); addEventListener('resize', sizeStars);

/* ---------- glitter cursor ---------- */
const gc = $('#glitter'), gctx = gc.getContext('2d');
const COLORS = ['#ffffff', '#cfdbe7', '#7F9BB5', '#2a56e8', '#FF2400'];
let GW, GH; const dpr = Math.min(devicePixelRatio || 1, 2);
function sizeG(){ GW = innerWidth; GH = innerHeight; gc.width = GW*dpr; gc.height = GH*dpr; gc.style.width = GW+'px'; gc.style.height = GH+'px'; gctx.setTransform(dpr,0,0,dpr,0,0); }
sizeG(); addEventListener('resize', sizeG);
const bits = []; let last = null; const ring = $('.cursor-ring');
function sparkle(x, y, n = 2){
  for (let i = 0; i < n; i++) bits.push({
    x: x + (Math.random()-.5)*14, y: y + (Math.random()-.5)*14, vx: (Math.random()-.5)*1.6, vy: Math.random()*1.2 - .4,
    r: Math.random()*5 + 2.5, life: 1, decay: .012 + Math.random()*.02, c: COLORS[(Math.random()*COLORS.length)|0],
    rot: Math.random()*3, spin: (Math.random()-.5)*.15 });
}
let tpx = 0, tpy = 0;
addEventListener('pointermove', e => {
  const x = e.clientX, y = e.clientY;
  root.style.setProperty('--mx', x+'px'); root.style.setProperty('--my', y+'px');
  if (last) { const d = Math.hypot(x-last.x, y-last.y), n = Math.min(6, Math.ceil(d/18));
    for (let i = 0; i < n; i++) sparkle(last.x + (x-last.x)*i/n, last.y + (y-last.y)*i/n, 1); }
  last = {x, y}; ring.style.transform = `translate(${x}px,${y}px)`;
  tpx = x/innerWidth - .5; tpy = y/innerHeight - .5;
});
addEventListener('pointerdown', e => sparkle(e.clientX, e.clientY, 24));
document.addEventListener('pointerover', e => { if (e.target.closest('a,button')) ring.classList.add('big'); });
document.addEventListener('pointerout',  e => { if (e.target.closest('a,button')) ring.classList.remove('big'); });
function star4(x, y, r, rot){
  gctx.save(); gctx.translate(x,y); gctx.rotate(rot); gctx.beginPath();
  for (let i = 0; i < 4; i++) { const a = i*Math.PI/2;
    gctx.lineTo(Math.cos(a)*r, Math.sin(a)*r); gctx.lineTo(Math.cos(a+Math.PI/4)*r*.28, Math.sin(a+Math.PI/4)*r*.28); }
  gctx.closePath(); gctx.fill(); gctx.restore();
}

/* ---------- main loop ---------- */
let px = 0, py = 0, scrollY_ = 0;
function loop(t){
  // stars (parallax with scroll)
  sctx.clearRect(0,0,SW,SH);
  for (const s of stars) {
    const y = ((s.y - scrollY_*s.z*.25) % SH + SH) % SH;
    sctx.globalAlpha = (.35 + .65*Math.abs(Math.sin(t/1400 + s.t))) * s.z;
    sctx.fillStyle = s.c; sctx.fillRect(s.x, y, s.z*2, s.z*2);
  }
  // glitter
  gctx.clearRect(0,0,GW,GH);
  for (let i = bits.length-1; i >= 0; i--) {
    const b = bits[i]; b.x += b.vx; b.y += b.vy; b.vy += .035; b.rot += b.spin; b.life -= b.decay;
    if (b.life <= 0) { bits.splice(i,1); continue; }
    gctx.globalAlpha = Math.max(0,b.life) * (.55 + .45*Math.sin(b.life*30));
    gctx.fillStyle = b.c; gctx.shadowColor = b.c; gctx.shadowBlur = 10; star4(b.x, b.y, b.r*b.life + 1, b.rot);
  }
  gctx.globalAlpha = 1; gctx.shadowBlur = 0;
  // hero mouse parallax
  px += (tpx - px)*.06; py += (tpy - py)*.06;
  const hero = $('#start'); hero.style.setProperty('--px', px.toFixed(3)); hero.style.setProperty('--py', py.toFixed(3));
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* ---------- scroll: progress, rail, level ---------- */
const sections = $$('.lvl');
const rail = $('#rail');
sections.forEach((sec, i) => {
  const n = document.createElement('div'); n.className = 'node'; n.innerHTML = `<span>${String(i+1).padStart(2,'0')} ${sec.dataset.label}</span>`;
  n.addEventListener('click', () => sec.scrollIntoView({behavior: reduce ? 'auto' : 'smooth'}));
  rail.appendChild(n); sec._node = n;
});
function placeNodes(){
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  sections.forEach(sec => { sec._node.style.top = Math.min(100, sec.offsetTop / max * 100) + '%'; });
}
function onScroll(){
  scrollY_ = scrollY;
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  const p = Math.min(1, Math.max(0, scrollY / max));
  root.style.setProperty('--p', p.toFixed(4));
  let idx = 0; const mid = scrollY + innerHeight*.5;
  sections.forEach((s, i) => { if (mid >= s.offsetTop) idx = i; });
  sections.forEach((s, i) => { s._node.classList.toggle('on', i === idx); s._node.classList.toggle('done', i < idx); });
  $('#lvlNum').textContent = 'LEVEL ' + String(idx+1).padStart(2,'0');
  $('#lvlName').textContent = sections[idx].dataset.label;
}
addEventListener('scroll', onScroll, {passive:true});
addEventListener('resize', () => { placeNodes(); onScroll(); });
placeNodes(); onScroll(); addEventListener('load', () => { placeNodes(); onScroll(); });

$$('[data-jump]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault(); $(a.getAttribute('href')).scrollIntoView({behavior: reduce ? 'auto' : 'smooth'});
}));

/* ---------- reveal on scroll ---------- */
function countUp(el){
  const to = +el.dataset.count, suf = el.dataset.suffix || ''; let v = 0;
  const tick = () => { v += Math.max(1, to/50); if (v >= to) { el.textContent = to + suf; return; } el.textContent = Math.floor(v) + suf; requestAnimationFrame(tick); };
  tick();
}
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in'); $$('[data-count]', e.target).forEach(countUp); io.unobserve(e.target);
}), {threshold: .18});
$$('.rv').forEach(el => io.observe(el));

/* ---------- the vault ---------- */
const grid = $('#vault-grid'), viewer = $('#viewer'), vframe = $('#vframe');
let openRelic = null, openArt = null;
PROJECTS.forEach((p, n) => {
  const art = document.createElement('div');
  art.className = 'artifact rv ' + (p.color === 'stone' ? 'stone' : p.color === 'ember' ? 'ember' : '');
  art.style.setProperty('--n', n); art.style.setProperty('--d', (n*.12)+'s');
  art.innerHTML = `
    <button class="relic" aria-label="Break the seal: ${p.title}">
      <span class="beam"></span>
      <span class="float"><span class="cube">
        <i class="f s front"></i><i class="f s back"></i><i class="f s right"></i><i class="f s left"></i>
        <i class="f bottom"></i><i class="f core"></i><i class="f lid"></i>
      </span></span>
      <span class="base"></span>
    </button>
    <div class="meta">
      <span class="idx mono">ARTIFACT ${String(n+1).padStart(2,'0')}</span>
      <h3>${p.title}</h3><p>${p.desc}</p>
      <span class="state"><span class="st">SEALED</span></span>
    </div>`;
  grid.appendChild(art); io.observe(art);

  const btn = $('.relic', art);
  btn.addEventListener('click', () => {
    if (btn.classList.contains('open')) return;
    btn.classList.add('open'); art.classList.add('unsealed'); $('.st', art).textContent = 'UNSEALED';
    openRelic = btn; openArt = art;
    const r = btn.getBoundingClientRect(), cx = r.left + r.width/2, cy = r.top + r.height*.4;
    sparkle(cx, cy, 120); setTimeout(() => sparkle(cx, cy, 70), 350);
    setTimeout(() => {
      const url = `projects/${p.folder}/index.html`;
      $('#vtitle').textContent = p.title; vframe.src = url; $('#vfull').href = url; viewer.classList.add('show');
    }, 1300);
  });
});
function closeViewer(){
  viewer.classList.remove('show'); vframe.src = 'about:blank';
  if (openRelic) { openRelic.classList.remove('open'); openArt.classList.remove('unsealed'); $('.st', openArt).textContent = 'SEALED'; openRelic = openArt = null; }
}
$('#vclose').addEventListener('click', closeViewer);
viewer.addEventListener('click', e => { if (e.target === viewer) closeViewer(); });
addEventListener('keydown', e => { if (e.key === 'Escape') closeViewer(); });
