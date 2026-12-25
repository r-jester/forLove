/* =========================================================
   HAPPY NEW YEAR 2027 — Virak & Naiyin
========================================================= */
document.documentElement.classList.add('js');

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const NEW_YEAR = new Date(2027, 0, 1, 0, 0, 0); // midnight, local time

function pad(n) { return String(n).padStart(2, '0'); }

// ---- EDIT THESE: five wishes for the new year ----
const WISHES = [
  { icon: '✈️', text: 'A trip somewhere new, together' },
  { icon: '🌊', text: 'More beach days and sea breeze' },
  { icon: '🍳', text: 'Cooking dinner together' },
  { icon: '📸', text: 'A whole new film roll of us' },
  { icon: '♥', text: 'Loving you even more than in 2026' },
];

/* =========================================================
   STARRY SKY (static twinkle)
========================================================= */
function initSky() {
  const c = document.getElementById('sky');
  const ctx = c && c.getContext('2d');
  if (!ctx) return;
  let stars = [], w = 0, h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  function size() {
    w = window.innerWidth; h = window.innerHeight;
    c.width = w * dpr; c.height = h * dpr;
    c.style.width = w + 'px'; c.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(160, (w * h) / 9000));
    stars = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.3 + 0.3,
      p: Math.random() * Math.PI * 2, s: 0.5 + Math.random() * 1.5,
      gold: Math.random() > 0.85,
    }));
  }
  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      ctx.globalAlpha = REDUCED ? 0.7 : 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.001 * s.s + s.p));
      ctx.fillStyle = s.gold ? '#f3d9a4' : '#ffffff';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    if (!REDUCED) requestAnimationFrame(draw);
  }
  size();
  window.addEventListener('resize', size, { passive: true });
  requestAnimationFrame(draw);
}

/* =========================================================
   FIREWORKS
========================================================= */
const Fireworks = (() => {
  const canvas = document.getElementById('fireworks');
  const ctx = canvas && canvas.getContext('2d');
  const COLORS = ['#f3d9a4', '#ffd36b', '#ff9cb8', '#ffffff', '#c9a7ff', '#9fe3ff'];
  let parts = [], rockets = [], raf = null, w = 0, h = 0;
  function size() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function explode(x, y) {
    const color = COLORS[(Math.random() * COLORS.length) | 0];
    const n = 70;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const sp = 1.5 + Math.random() * 3.6;
      parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, d: 0.009 + Math.random() * 0.01, c: Math.random() > 0.85 ? '#fff' : color, r: 1.3 + Math.random() * 1.4 });
    }
  }
  function frame() {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    rockets = rockets.filter((r) => {
      r.y += r.vy; r.vy += 0.09; r.x += r.vx;
      ctx.globalAlpha = 1; ctx.fillStyle = '#ffe9b8';
      ctx.beginPath(); ctx.arc(r.x, r.y, 2, 0, Math.PI * 2); ctx.fill();
      if (r.vy >= -1) { explode(r.x, r.y); return false; }
      return true;
    });
    parts = parts.filter((p) => p.life > 0);
    for (const p of parts) {
      p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.04; p.x += p.vx; p.y += p.vy; p.life -= p.d;
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    if (parts.length || rockets.length) raf = requestAnimationFrame(frame);
    else { raf = null; ctx.clearRect(0, 0, w, h); }
  }
  function show(count = 6, gap = 420) {
    if (REDUCED || !ctx) return;
    if (!raf) size();
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        rockets.push({ x: w * (0.15 + Math.random() * 0.7), y: h, vx: (Math.random() - 0.5) * 1.5, vy: -(9 + Math.random() * 4) * Math.min(1.1, h / 800) });
        if (!raf) raf = requestAnimationFrame(frame);
      }, i * gap);
    }
  }
  window.addEventListener('resize', () => { if (raf) size(); }, { passive: true });
  return { show };
})();

/* =========================================================
   OPENING — flip 2026 → 2027
========================================================= */
function initOpening() {
  const opening = document.getElementById('opening');
  const flip = document.getElementById('flipYear');
  const hint = document.getElementById('openingHint');
  if (!opening || !flip) { document.body.classList.remove('locked'); return; }
  let done = false;
  flip.addEventListener('click', () => {
    if (done) return;
    done = true;
    flip.classList.add('flipped');
    flip.setAttribute('aria-label', '2027');
    if (hint) hint.textContent = 'Hello, 2027 ✦';
    setTimeout(() => Fireworks.show(5, 260), 500);
    setTimeout(() => opening.classList.add('leaving'), REDUCED ? 50 : 1900);
    setTimeout(() => {
      opening.remove();
      document.body.classList.remove('locked');
      window.scrollTo(0, 0);
    }, REDUCED ? 100 : 2800);
  });
}

/* =========================================================
   REVEALS
========================================================= */
function initReveals() {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
  els.forEach((e) => io.observe(e));
}

/* =========================================================
   COUNTDOWN to midnight → celebration
========================================================= */
let celebrated = false;
function tick() {
  const now = new Date();
  const ms = NEW_YEAR - now;
  const box = document.getElementById('count');
  const cap = document.getElementById('countCaption');
  if (ms > 0) {
    document.getElementById('cD').textContent = Math.floor(ms / 86400000);
    document.getElementById('cH').textContent = pad(Math.floor(ms / 3600000) % 24);
    document.getElementById('cM').textContent = pad(Math.floor(ms / 60000) % 60);
    document.getElementById('cS').textContent = pad(Math.floor(ms / 1000) % 60);
    cap.textContent = ms < 86400000 ? 'until midnight — almost there ✦' : 'until midnight on New Year’s Eve ✦';
    return;
  }
  // it's 2027 (or later)
  if (!box.hidden) {
    box.hidden = true;
    cap.classList.add('is-now');
    cap.textContent = now.getFullYear() === 2027 && now.getMonth() === 0 && now.getDate() === 1
      ? 'It’s 2027 — Happy New Year! ✦'
      : 'Hello, 2027 ✦';
  }
  // the exact moment it turns midnight while the page is open → fireworks
  if (!celebrated && ms > -5000) { celebrated = true; Fireworks.show(14, 300); }
}
function initCountdown() { tick(); setInterval(tick, 1000); }

/* =========================================================
   WISH LANTERNS
========================================================= */
function initLanterns() {
  const field = document.getElementById('lanternField');
  const list = document.getElementById('wishList');
  const done = document.getElementById('lanternDone');
  if (!field) return;
  let flown = 0;
  WISHES.forEach((wish, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'lantern';
    b.style.setProperty('--delay', (i * 0.4).toFixed(1) + 's');
    b.setAttribute('aria-label', 'Release wish lantern ' + (i + 1));
    b.innerHTML = '<span aria-hidden="true">' + (i + 1) + '</span>';
    b.addEventListener('click', () => {
      if (b.classList.contains('flying')) return;
      b.style.setProperty('--dx', ((Math.random() - 0.5) * 160).toFixed(0) + 'px');
      b.classList.add('flying');
      b.setAttribute('aria-label', 'Wish ' + (i + 1) + ' released: ' + wish.text);
      const li = document.createElement('li');
      li.textContent = wish.icon + '  ' + wish.text;
      list.appendChild(li);
      flown++;
      if (flown === WISHES.length) {
        done.hidden = false;
        Fireworks.show(4, 400);
      }
    });
    field.appendChild(b);
  });
}

/* =========================================================
   CHEERS
========================================================= */
function initCheers() {
  const g = document.getElementById('glasses');
  const toast = document.getElementById('toast');
  const more = document.getElementById('moreFw');
  if (!g) return;
  g.addEventListener('click', () => {
    g.classList.remove('clinking'); void g.offsetWidth; g.classList.add('clinking');
    setTimeout(() => g.classList.remove('clinking'), 900);
    if (toast.hidden) { toast.hidden = false; Fireworks.show(10, 320); }
    else Fireworks.show(4, 300);
  });
  if (more) more.addEventListener('click', () => Fireworks.show(8, 300));
}

initSky();
initOpening();
initReveals();
initCountdown();
initLanterns();
initCheers();
