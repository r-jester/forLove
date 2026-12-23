/* =====================================================
   Christmas Edition — Virak & Oun Naiyin
   ===================================================== */
document.documentElement.classList.add('js');

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE_POINTER = window.matchMedia('(pointer: fine)').matches;

// ---- EDIT THIS: the day you became "us" ----
const START_DATE = new Date(2026, 6, 2); // July 2, 2026 (month is 0-based: 6 = July) — 5-month anniversary on Dec 2, 2026

/* =====================================================
   FESTIVE PARTICLES (bursts + cursor trail)
===================================================== */
const HEART_EMOJI = ['❄️', '✨', '💙', '💚', '💎', '⭐', '❄️'];
const TRAIL_EMOJI = ['❄️', '✨', '💙', '💚', '💎'];

function spawnHearts(x, y, count = 8, opts = {}) {
  if (REDUCED) return;
  const spread = opts.spread || 200;
  const up = opts.up || 150;
  for (let i = 0; i < count; i++) {
    const s = document.createElement('span');
    s.className = 'burst';
    s.textContent = HEART_EMOJI[(Math.random() * HEART_EMOJI.length) | 0];
    const tx = (Math.random() - 0.5) * spread;
    const ty = -40 - Math.random() * up;
    const rot = (Math.random() - 0.5) * 100;
    const size = (opts.size || 20) + Math.random() * 16;
    s.style.left = x + 'px';
    s.style.top = y + 'px';
    s.style.setProperty('--tx', tx.toFixed(0) + 'px');
    s.style.setProperty('--ty', ty.toFixed(0) + 'px');
    s.style.setProperty('--rot', rot.toFixed(0) + 'deg');
    s.style.setProperty('--s', (0.7 + Math.random() * 0.7).toFixed(2));
    s.style.fontSize = size + 'px';
    s.style.animationDelay = (Math.random() * 0.18).toFixed(2) + 's';
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 1600);
  }
}

function burstFromEl(el, count, opts) {
  const r = el.getBoundingClientRect();
  spawnHearts(r.left + r.width / 2, r.top + r.height / 2, count, opts);
}

/* ---- small burst on any click ---- */
let lastDocBurst = 0;
document.addEventListener('click', (e) => {
  const now = Date.now();
  if (now - lastDocBurst < 280) return;
  lastDocBurst = now;
  spawnHearts(e.clientX, e.clientY, 4, { spread: 110, up: 90, size: 14 });
}, { passive: true });

/* ---- cursor heart trail (desktop) ---- */
function initTrail() {
  if (REDUCED || !FINE_POINTER) return;
  let last = 0;
  document.addEventListener('pointermove', (e) => {
    const now = Date.now();
    if (now - last < 90) return;
    last = now;
    const t = document.createElement('span');
    t.className = 'trail';
    t.textContent = TRAIL_EMOJI[(Math.random() * TRAIL_EMOJI.length) | 0];
    t.style.left = e.clientX + 'px';
    t.style.top = e.clientY + 'px';
    t.style.fontSize = 12 + Math.random() * 8 + 'px';
    t.style.setProperty('--tx', ((Math.random() - 0.5) * 50).toFixed(0) + 'px');
    t.style.setProperty('--rot', ((Math.random() - 0.5) * 60).toFixed(0) + 'deg');
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 1000);
  }, { passive: true });
}

/* =====================================================
   INTRO — gift unboxing
===================================================== */
function initIntro() {
  const intro = document.getElementById('intro');
  const gift = document.getElementById('introGift');
  const btn = document.getElementById('introBtn');
  if (!intro || !btn) return;

  let opened = false;

  function openSurprise() {
    if (opened) return;
    opened = true;
    burstFromEl(gift, 30, { spread: 340, up: 260, size: 24 });
    gift.classList.add('pop');
    setTimeout(() => intro.classList.add('leaving'), 480);
    setTimeout(() => {
      intro.remove();
      document.body.classList.remove('locked');
      initTrail();
    }, 1200);
  }

  btn.addEventListener('click', openSurprise);
  gift.addEventListener('click', openSurprise);
}

/* =====================================================
   SCROLL REVEALS
===================================================== */
function initReveals() {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add('in');
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  els.forEach((el) => io.observe(el));
}

/* =====================================================
   CHRISTMAS COUNTDOWN
===================================================== */
function pad(n) { return String(n).padStart(2, '0'); }

function christmasTarget(now) {
  const year = now.getFullYear();
  const endOfDay = new Date(year, 11, 26, 0, 0, 0, 0);
  if (now >= endOfDay) return new Date(year + 1, 11, 25, 0, 0, 0, 0);
  return new Date(year, 11, 25, 0, 0, 0, 0);
}

function tickCounter() {
  const now = new Date();
  const target = christmasTarget(now);
  const isChristmas = now.getFullYear() === target.getFullYear()
    && now.getMonth() === 11 && now.getDate() === 25;
  const msLeft = isChristmas ? 0 : Math.max(0, target - now);

  document.getElementById('cDays').textContent = Math.floor(msLeft / 86400000);
  document.getElementById('cHours').textContent = pad(Math.floor(msLeft / 3600000) % 24);
  document.getElementById('cMins').textContent = pad(Math.floor(msLeft / 60000) % 60);
  document.getElementById('cSecs').textContent = pad(Math.floor(msLeft / 1000) % 60);

  const caption = document.getElementById('counterCaption');
  if (caption) {
    const since = document.getElementById('sinceDate');
    if (isChristmas && !caption.dataset.christmas) {
      caption.dataset.christmas = '1';
      caption.innerHTML = 'It\'s Christmas Day 🎄 · our first Christmas together since <strong id="sinceDate">'
        + START_DATE.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
        + '</strong>';
    } else if (!isChristmas && caption.dataset.christmas) {
      delete caption.dataset.christmas;
      caption.innerHTML = 'until Christmas morning 🎄 · our first Christmas together since <strong id="sinceDate">'
        + START_DATE.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
        + '</strong>';
    }
  }
}

function initCounter() {
  const el = document.getElementById('sinceDate');
  if (el) {
    el.textContent = START_DATE.toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric',
    });
  }
  tickCounter();
  setInterval(tickCounter, 1000);
}

/* =====================================================
   HERO PARALLAX
===================================================== */
function initParallax() {
  if (REDUCED || !FINE_POINTER) return;
  const hero = document.querySelector('.hero');
  if (!hero) return;
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      if (y < 800) {
        hero.style.translate = '0 ' + (y * 0.14).toFixed(1) + 'px';
        hero.style.opacity = String(Math.max(0, 1 - y / 680));
      }
      ticking = false;
    });
  }, { passive: true });
}

/* =====================================================
   CHRISTMAS TREE — twelve wishes unwrapping
===================================================== */
const WISHES = [
  { icon: '🎁', title: 'My favorite gift is you', text: 'I could unwrap a hundred presents and still pick you every single time.', x: 50, y: 26.4, color: 'sky' },
  { icon: '🌟', title: 'Your smile on Christmas morning', text: "I can't wait to see it — it'll outshine every light on the tree.", x: 42.9, y: 36, color: 'emerald' },
  { icon: '☕', title: 'A slow morning together', text: 'No rush, no plans. Just coffee, you, and the glow of the tree.', x: 55.2, y: 34.8, color: 'aqua' },
  { icon: '🤗', title: 'Your hug in the cold', text: 'Winter never felt warm until you. Keep me close all season.', x: 38.6, y: 50, color: 'white' },
  { icon: '💋', title: 'One kiss under the mistletoe', text: 'Just one? Okay, maybe two. No promises.', x: 50.5, y: 47.6, color: 'sky' },
  { icon: '💗', title: 'Five months of us', text: 'Our first Christmas, and somehow it already feels like a tradition.', x: 61.4, y: 49.6, color: 'emerald' },
  { icon: '🕯️', title: 'Your laugh by the fire', text: "The best sound of the whole holiday — I'd wrap it up and keep it forever.", x: 31.4, y: 63.6, color: 'aqua' },
  { icon: '🍫', title: 'Hot chocolate with you', text: 'Extra marshmallows, one blanket, and your cold hands in mine.', x: 41, y: 60, color: 'white' },
  { icon: '✨', title: 'Walking under the lights', text: 'Every street looks prettier with your hand in mine.', x: 56.7, y: 61.6, color: 'sky' },
  { icon: '🥂', title: "Midnight on New Year's Eve", text: 'Countdown to the new year — and my kiss goes to you.', x: 69, y: 63, color: 'emerald' },
  { icon: '🎄', title: 'Us, next Christmas', text: "I'm already looking forward to doing all of this again with you.", x: 33.3, y: 76.4, color: 'aqua' },
  { icon: '💙', title: 'You. Just you.', text: "No ribbon, no wrapping. You're everything I wished for.", x: 63.1, y: 77.2, color: 'white' },
];

function initTree() {
  const wrap = document.getElementById('treeOrnaments');
  const card = document.getElementById('wishCard');
  if (!wrap || !card) return;

  const countEl = document.getElementById('wishCount');
  const iconEl = document.getElementById('wishIcon');
  const titleEl = document.getElementById('wishTitle');
  const textEl = document.getElementById('wishText');
  let current = 0;

  const buttons = WISHES.map((w, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tree-orn o-' + w.color;
    b.style.left = w.x + '%';
    b.style.top = w.y + '%';
    b.textContent = String(i + 1).padStart(2, '0');
    b.setAttribute('aria-label', 'Unwrap wish ' + (i + 1) + ': ' + w.title);
    b.addEventListener('click', () => select(i, b));
    wrap.appendChild(b);
    return b;
  });

  function show(i) {
    const w = WISHES[i];
    countEl.textContent = 'Wish ' + String(i + 1).padStart(2, '0');
    iconEl.textContent = w.icon;
    titleEl.textContent = w.title;
    textEl.textContent = w.text;
  }

  function select(i, srcEl) {
    current = (i + WISHES.length) % WISHES.length;
    buttons.forEach((b, j) => {
      b.classList.toggle('active', j === current);
      b.setAttribute('aria-pressed', String(j === current));
    });
    show(current);
    card.classList.remove('swap');
    void card.offsetWidth;
    card.classList.add('swap');
    const el = srcEl || buttons[current];
    if (el) burstFromEl(el, 7, { spread: 150, up: 110, size: 15 });
  }

  const prev = document.getElementById('wishPrev');
  const next = document.getElementById('wishNext');
  if (prev) prev.addEventListener('click', () => select(current - 1));
  if (next) next.addEventListener('click', () => select(current + 1));

  buttons.forEach((b, j) => {
    const active = j === 0;
    b.classList.toggle('active', active);
    b.setAttribute('aria-pressed', String(active));
  });
}

/* =====================================================
   REASONS — flip cards
===================================================== */
function initReasons() {
  document.querySelectorAll('.reason').forEach((card) => {
    card.addEventListener('click', () => {
      const flipped = card.classList.toggle('flipped');
      card.setAttribute('aria-pressed', String(flipped));
      if (flipped) burstFromEl(card, 6, { spread: 140, up: 100, size: 14 });
    });
  });
}

/* =====================================================
   CHRISTMAS VOUCHERS — flip to unwrap
===================================================== */
function initVouchers() {
  document.querySelectorAll('.voucher').forEach((card) => {
    card.addEventListener('click', () => {
      const flipped = card.classList.toggle('flipped');
      card.setAttribute('aria-pressed', String(flipped));
      if (flipped) burstFromEl(card, 10, { spread: 200, up: 150, size: 18 });
    });
  });
}

/* =====================================================
   SEALED LETTER — break the seal
===================================================== */
function initEnvelope() {
  const wrap = document.querySelector('.letter-reveal');
  const env = document.getElementById('envelope');
  const seal = document.getElementById('openLetterBtn');
  if (!wrap || !env || !seal) return;

  let opened = false;
  function openLetter() {
    if (opened) return;
    opened = true;
    burstFromEl(seal, 24, { spread: 340, up: 240, size: 21 });
    wrap.classList.add('opening');
    seal.disabled = true;
    setTimeout(() => {
      wrap.classList.add('opened');
      const letter = document.getElementById('letter');
      if (letter) {
        try { letter.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' }); } catch (err) {}
        burstFromEl(letter, 14, { spread: 380, up: 200, size: 18 });
      }
    }, 760);
  }

  seal.addEventListener('click', openLetter);
  env.addEventListener('click', (e) => {
    if (e.target === env || !e.target.closest('#openLetterBtn')) openLetter();
  });
}

/* =====================================================
   BUTTONS — tap heart, hold-to-stream, kiss
===================================================== */
function initButtons() {
  const heartBtn = document.getElementById('heartBtn');
  if (heartBtn) {
    // tap = burst; press and hold = stream of hearts, release = mega burst
    let holdTimer = null;
    let streamTimer = null;
    let held = false;
    let suppressed = false;

    const stopHold = () => {
      clearTimeout(holdTimer);
      clearInterval(streamTimer);
      holdTimer = null;
      streamTimer = null;
      if (held) {
        const r = heartBtn.getBoundingClientRect();
        spawnHearts(r.left + r.width / 2, r.top + r.height / 2, 26, { spread: 360, up: 300, size: 24 });
        suppressed = true;
        held = false;
      }
    };

    heartBtn.addEventListener('pointerdown', () => {
      suppressed = false;
      holdTimer = setTimeout(() => {
        held = true;
        streamTimer = setInterval(() => {
          const r = heartBtn.getBoundingClientRect();
          spawnHearts(r.left + r.width / 2, r.top + r.height / 2, 3, { spread: 170, up: 190, size: 16 });
        }, 120);
      }, 350);
    });
    heartBtn.addEventListener('pointerup', stopHold);
    heartBtn.addEventListener('pointercancel', stopHold);
    heartBtn.addEventListener('pointerleave', stopHold);

    heartBtn.addEventListener('click', () => {
      if (suppressed) { suppressed = false; return; }
      burstFromEl(heartBtn, 16, { spread: 300, up: 240, size: 24 });
    });
  }

  const kissBtn = document.getElementById('kissBtn');
  if (kissBtn) {
    kissBtn.addEventListener('click', () => {
      burstFromEl(kissBtn, 26, { spread: 480, up: 320, size: 26 });
      setTimeout(() => burstFromEl(kissBtn, 18, { spread: 380, up: 280, size: 22 }), 300);
    });
  }
}

/* =====================================================
   UX — scroll progress, dot nav, tilt, magnetic
===================================================== */
function initProgress() {
  const fill = document.getElementById('scrollFill');
  if (!fill) return;
  let ticking = false;
  const update = () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    fill.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0).toFixed(2) + '%';
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  update();
}

function initDotNav() {
  const nav = document.getElementById('dotNav');
  if (!nav) return;
  const sections = [
    ['hero', 'Home'],
    ['tree-section', 'Wishes'],
    ['reasons-section', 'Tags'],
    ['vouchers-section', 'Vouchers'],
    ['letter-section', 'Letter'],
    ['finale', 'Kiss'],
  ];
  const dots = sections.map(([id, label]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Go to ' + label);
    b.innerHTML = '<span class="dot-label">' + label + '</span>';
    b.addEventListener('click', () => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
    });
    nav.appendChild(b);
    return { id, b };
  });

  let ticking = false;
  const update = () => {
    const y = window.scrollY + window.innerHeight * 0.35;
    let active = 0;
    dots.forEach(({ id }, i) => {
      const el = document.getElementById(id);
      if (el && el.offsetTop <= y) active = i;
    });
    dots.forEach(({ b }, i) => b.classList.toggle('active', i === active));
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
}

function initTilt() {
  if (REDUCED || !FINE_POINTER) return;
  document.querySelectorAll('.reason').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      card.style.transform =
        'rotateY(' + ((px - 0.5) * 10).toFixed(2) + 'deg)' +
        ' rotateX(' + ((0.5 - py) * 10).toFixed(2) + 'deg)';
      card.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
      card.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}

function initMagnetic() {
  if (REDUCED || !FINE_POINTER) return;
  document.querySelectorAll('.intro-btn, .cover-btn, .kiss-btn, .heart-btn').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      btn.style.translate = (dx * 0.18).toFixed(1) + 'px ' + (dy * 0.22).toFixed(1) + 'px';
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.translate = '';
    });
  });
}

/* =====================================================
   LETTER DATE
===================================================== */
function initLetterDate() {
  const dateEl = document.getElementById('letterDate');
  if (dateEl) {
    dateEl.textContent = new Date().toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric',
    });
  }
}

/* =====================================================
   FALLING SNOW (canvas)
===================================================== */
function initSnow() {
  const canvas = document.getElementById('snow');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0, h = 0, flakes = [], raf = null, last = 0;

  function makeFlake(initial) {
    const glyph = Math.random() > 0.76;
    return {
      x: Math.random() * w,
      y: initial ? Math.random() * h : -14,
      r: glyph ? 1.2 + Math.random() * 1.6 : 0.9 + Math.random() * 2.2,
      vy: 0.28 + Math.random() * 0.8,
      drift: (Math.random() - 0.5) * 0.25,
      phase: Math.random() * Math.PI * 2,
      sway: 0.35 + Math.random() * 0.6,
      alpha: glyph ? 0.45 + Math.random() * 0.4 : 0.42 + Math.random() * 0.5,
      glyph,
      rot: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.9,
    };
  }

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * DPR);
    canvas.height = Math.round(h * DPR);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const count = Math.round(Math.min(90, Math.max(30, (w * h) / 19000)));
    flakes = Array.from({ length: count }, () => makeFlake(true));
    if (REDUCED) drawAll(0);
  }

  function drawFlake(f, t) {
    const x = f.x + Math.sin(t * 0.0012 * f.sway + f.phase) * 16;
    ctx.save();
    ctx.globalAlpha = f.alpha;
    ctx.fillStyle = '#ffffff';
    if (f.glyph) {
      ctx.translate(x, f.y);
      ctx.rotate(f.rot + t * 0.0004 * f.spin);
      ctx.font = (f.r * 8 + 5).toFixed(1) + 'px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('❄', 0, 0);
    } else {
      ctx.beginPath();
      ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
      ctx.shadowColor = 'rgba(56, 189, 248, 0.8)';
      ctx.shadowBlur = 6;
      ctx.fill();
    }
    ctx.restore();
  }

  function drawAll(t) {
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) drawFlake(f, t);
  }

  function frame(t) {
    const dt = Math.min(50, t - last || 16);
    last = t;
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      f.y += f.vy * dt * 0.06;
      f.x += f.drift * dt * 0.06;
      f.rot += f.spin * dt * 0.0004;
      if (f.y > h + 16) {
        f.y = -14;
        f.x = Math.random() * w;
      }
      if (f.x < -20) f.x = w + 10;
      if (f.x > w + 20) f.x = -10;
      drawFlake(f, t);
    }
    raf = requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener('resize', () => {
    cancelAnimationFrame(raf);
    resize();
    if (!REDUCED) { last = 0; raf = requestAnimationFrame(frame); }
  }, { passive: true });

  if (!REDUCED) raf = requestAnimationFrame(frame);
}

/* =====================================================
   INIT
===================================================== */
initSnow();
initIntro();
initReveals();
initCounter();
initParallax();
initTree();
initReasons();
initVouchers();
initEnvelope();
initButtons();
initLetterDate();
initProgress();
initDotNav();
initTilt();
initMagnetic();
