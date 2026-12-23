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
const HEART_EMOJI = ['❤️', '✨', '💛', '❄️', '⭐', '💖'];
const TRAIL_EMOJI = ['❄️', '✨', '⭐', '💫', '❤️'];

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
   PHOTO BOOK (page-turn)
===================================================== */
/* newest photos first (desc order) */
const PAGES = [
  {
    src: 'images/photo-12.jpg',
    title: 'Cozy & adorable',
    text: 'Hoodie, messy hair, no trying at all — still the prettiest girl I know.',
  },
  {
    src: 'images/photo-11.jpg',
    title: 'Quiet and sweet',
    text: 'The soft way you concentrate makes my heart so full.',
  },
  {
    src: 'images/photo-10.jpg',
    title: 'Hard at work',
    text: 'You focus so seriously — and somehow still look adorable.',
  },
  {
    src: 'images/photo-9.jpg',
    title: 'Caught me staring',
    text: "Every time I walk past your desk, I can't help but look twice.",
  },
  {
    src: 'images/photo-8.jpg',
    title: 'That long, pretty hair',
    text: 'From behind or up close, every angle of you is my favorite.',
  },
  {
    src: 'images/photo-7.jpg',
    title: 'Sunshine & sea breeze',
    text: 'A windy beach day and a little smile — still the most beautiful thing in the frame.',
  },
  {
    src: 'images/photo-0.jpg',
    title: 'My girl, my everything',
    text: 'Wherever the day takes you, this smile is my favorite part of it.',
  },
  {
    src: 'images/photo-6.jpg',
    title: 'My happy place',
    text: 'If a photo could hold a feeling, this one would feel like coming home.',
  },
  {
    src: 'images/photo-5.jpg',
    title: 'Pretty without trying',
    text: "You don't even have to do anything. That's just you, and I'm the lucky one.",
  },
  {
    src: 'images/photo-4.jpg',
    title: 'Soft eyes, soft heart',
    text: "I could look into your eyes forever and never get bored.",
  },
  {
    src: 'images/photo-3.jpg',
    title: 'Just you being you',
    text: 'No pose, no trying — and still my favorite picture of the whole day.',
  },
  {
    src: 'images/photo-2.jpg',
    title: 'That little look',
    text: 'The way you look at the camera still makes my heart do a flip.',
  },
  {
    src: 'images/photo-1.jpg',
    title: 'My favorite face',
    text: "No matter the angle, no matter the light — you're always the prettiest thing in the frame.",
  },
];

function rectoHTML(i) {
  const p = PAGES[i];
  return '<div class="recto"><img src="' + p.src + '" alt="Oun Naiyin — page ' + (i + 1) +
    '" draggable="false" /><span class="folio">' + (i + 1) + ' / ' + PAGES.length + '</span></div>';
}

function versoHTML(i) {
  const p = PAGES[i];
  return '<div class="verso">' +
    '<p class="verso-ornament">❄</p>' +
    '<h4>' + p.title + '</h4>' +
    '<p>' + p.text + '</p>' +
    '<p class="verso-sign">— Virak ❤️</p>' +
    '<span class="folio">' + (i + 1) + ' / ' + PAGES.length + '</span>' +
    '</div>';
}

/* mobile: one paper page with photo + caption together */
function mpageHTML(i) {
  const p = PAGES[i];
  return '<div class="mpage">' +
    '<div class="mpage-photo"><img src="' + p.src + '" alt="Oun Naiyin — page ' + (i + 1) +
    '" draggable="false" /><span class="folio">' + (i + 1) + ' / ' + PAGES.length + '</span></div>' +
    '<div class="mpage-caption"><h4>' + p.title + '</h4><p>' + p.text + '</p></div>' +
    '</div>';
}

function isMobileLayout() {
  return window.matchMedia('(max-width: 760px)').matches;
}

function content(i, kind) {
  if (isMobileLayout()) return mpageHTML(i);
  return kind === 'verso' ? versoHTML(i) : rectoHTML(i);
}

/* preload every photo so page turns never flash a blank image */
PAGES.forEach((p) => { const im = new Image(); im.src = p.src; });

function initBook() {
  const book = document.getElementById('book');
  const coverBtn = document.getElementById('openBookBtn');
  const leaf = document.getElementById('leaf');
  const leafFront = document.getElementById('leafFront');
  const leafBack = document.getElementById('leafBack');
  const pageLeft = document.getElementById('pageLeft');
  const pageRight = document.getElementById('pageRight');
  const frame = document.getElementById('bookFrame');
  const indicator = document.getElementById('pageIndicator');
  if (!book || !leaf) return;

  let cur = 0;
  let isOpen = false;
  let animating = false;

  function paint(i) {
    pageRight.innerHTML = content(i, 'recto');
    pageLeft.innerHTML = content(i, 'verso');
    leafFront.innerHTML = content(i, 'recto');
    leafBack.innerHTML = content(i, 'verso');
    indicator.textContent = (i + 1) + ' / ' + PAGES.length;
  }
  paint(0);

  function waitTurn() {
    return new Promise((resolve) => {
      let done = false;
      const fin = (e) => {
        if (e && e.propertyName && e.propertyName !== 'transform') return;
        if (done) return;
        done = true;
        leaf.removeEventListener('transitionend', fin);
        resolve();
      };
      leaf.addEventListener('transitionend', fin);
      setTimeout(() => fin(), 1000);
    });
  }

  function openBook() {
    if (isOpen) return;
    isOpen = true;
    burstFromEl(book, 22, { spread: 420, up: 240, size: 22 });
    book.classList.add('opening');
    setTimeout(() => book.classList.add('open'), 950);
  }

  async function turn(dir) {
    if (!isOpen || animating) return;
    animating = true;
    const from = cur;
    const to = (cur + dir + PAGES.length) % PAGES.length;

    try {
      if (dir > 0) {
        // next: current sheet flips left, destination already waiting underneath.
        // the back of the sheet carries the destination caption so nothing pops on landing.
        leaf.style.transition = 'none';
        pageRight.innerHTML = content(to, 'recto');
        leafBack.innerHTML = content(to, 'verso');
        void leaf.offsetWidth;
        leaf.style.transition = '';
        leaf.classList.add('turning');
        await waitTurn();

        // land: sheet becomes the new right page, left page matches its back
        leaf.style.transition = 'none';
        leafFront.innerHTML = content(to, 'recto');
        pageLeft.innerHTML = content(to, 'verso');
        leaf.classList.remove('turning');
        void leaf.offsetWidth;
        leaf.style.transition = '';
      } else {
        // prev: sheet starts flipped (looks unchanged), swings back to the right
        leaf.style.transition = 'none';
        pageRight.innerHTML = content(from, 'recto');
        pageLeft.innerHTML = content(to, 'verso');
        leafFront.innerHTML = content(to, 'recto');
        leafBack.innerHTML = content(from, 'verso');
        leaf.classList.add('turning'); // jump to -180 with no animation
        void leaf.offsetWidth;
        leaf.style.transition = '';
        leaf.classList.remove('turning'); // animate -180 -> 0
        await waitTurn();
      }

      cur = to;
      indicator.textContent = (cur + 1) + ' / ' + PAGES.length;
      const r = frame.getBoundingClientRect();
      spawnHearts(r.left + r.width / 2, r.top + r.height / 2, 6, { spread: 240, up: 130, size: 16 });
    } finally {
      animating = false;
    }
  }

  coverBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openBook();
  });

  document.getElementById('nextBtn').addEventListener('click', () => turn(1));
  document.getElementById('prevBtn').addEventListener('click', () => turn(-1));

  // tap the photo to go to the next page
  frame.addEventListener('click', () => turn(1));

  // keyboard arrows
  document.addEventListener('keydown', (e) => {
    if (!isOpen) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); turn(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); turn(-1); }
  });

  // swipe on phones
  let touchX = null;
  frame.addEventListener('touchstart', (e) => {
    touchX = e.touches[0].clientX;
  }, { passive: true });
  frame.addEventListener('touchend', (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) > 45) turn(dx < 0 ? 1 : -1);
  }, { passive: true });

  // re-render instantly when crossing the mobile/desktop breakpoint
  let wasMobile = isMobileLayout();
  window.addEventListener('resize', () => {
    const now = isMobileLayout();
    if (now === wasMobile || animating) return;
    wasMobile = now;
    leaf.style.transition = 'none';
    leaf.classList.remove('turning');
    paint(cur);
    void leaf.offsetWidth;
    leaf.style.transition = '';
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
   SURPRISE COUPON
===================================================== */
function initCoupon() {
  const gift = document.getElementById('giftBtn');
  const hint = document.getElementById('giftHint');
  const coupon = document.getElementById('coupon');
  if (!gift || !coupon) return;

  gift.addEventListener('click', () => {
    if (gift.classList.contains('opened')) return;
    burstFromEl(gift, 24, { spread: 320, up: 230, size: 22 });
    gift.classList.add('opened');
    hint.classList.add('gone');
    setTimeout(() => {
      coupon.hidden = false;
      const r = coupon.getBoundingClientRect();
      spawnHearts(r.left + r.width / 2, r.top + r.height / 2, 12, { spread: 360, up: 160, size: 18 });
    }, 320);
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
    ['memories', 'Book'],
    ['reasons-section', 'Reasons'],
    ['surprise-section', 'Surprise'],
    ['letter-section', 'Letter'],
    ['finale', 'Finale'],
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
      alpha: glyph ? 0.35 + Math.random() * 0.4 : 0.3 + Math.random() * 0.55,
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
    ctx.fillStyle = '#f2f8ff';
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
      ctx.shadowColor = 'rgba(200, 228, 255, 0.85)';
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
initBook();
initReasons();
initCoupon();
initButtons();
initLetterDate();
initProgress();
initDotNav();
initTilt();
initMagnetic();
