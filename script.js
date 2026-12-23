/* =========================================================
   OUN NAIYIN · A CHRISTMAS SKY
   Storybook interactions — Virak & Oun Naiyin
========================================================= */
document.documentElement.classList.add('js');

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE_POINTER = window.matchMedia('(pointer: fine)').matches;

// The day we became "us"
const START_DATE = new Date(2026, 6, 2); // July 2, 2026

function pad(n) { return String(n).padStart(2, '0'); }

/* =========================================================
   FESTIVE PARTICLES
========================================================= */
const HEART_EMOJI = ['❄️', '✨', '💙', '💚', '⭐', '💎'];
const TRAIL_EMOJI = ['❄️', '✨', '💙', '💚', '★'];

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
    setTimeout(() => s.remove(), 1700);
  }
}

function burstFromEl(el, count, opts) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  spawnHearts(r.left + r.width / 2, r.top + r.height / 2, count, opts);
}

// tiny burst on any click
let lastClickBurst = 0;
document.addEventListener('click', (e) => {
  const now = Date.now();
  if (now - lastClickBurst < 280) return;
  lastClickBurst = now;
  spawnHearts(e.clientX, e.clientY, 4, { spread: 110, up: 90, size: 14 });
}, { passive: true });

// cursor sparkle trail (desktop, started after intro)
function initTrail() {
  if (REDUCED || !FINE_POINTER) return;
  let last = 0;
  document.addEventListener('pointermove', (e) => {
    const now = Date.now();
    if (now - last < 95) return;
    last = now;
    const t = document.createElement('span');
    t.className = 'trail';
    t.textContent = TRAIL_EMOJI[(Math.random() * TRAIL_EMOJI.length) | 0];
    t.style.left = e.clientX + 'px';
    t.style.top = e.clientY + 'px';
    t.style.fontSize = 11 + Math.random() * 8 + 'px';
    t.style.setProperty('--tx', ((Math.random() - 0.5) * 50).toFixed(0) + 'px');
    t.style.setProperty('--rot', ((Math.random() - 0.5) * 60).toFixed(0) + 'deg');
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 1000);
  }, { passive: true });
}

/* =========================================================
   INTRO — shake the snow globe
========================================================= */
function initIntro() {
  const intro = document.getElementById('intro');
  const globe = document.getElementById('introGlobe');
  const btn = document.getElementById('introBtn');
  if (!intro || !btn) {
    document.body.classList.remove('locked');
    initTrail();
    return;
  }

  let opened = false;
  function openSurprise() {
    if (opened) return;
    opened = true;
    if (globe) globe.classList.add('is-shaking');
    burstFromEl(globe, 24, { spread: 320, up: 230, size: 23 });
    setTimeout(() => {
      intro.classList.add('leaving');
    }, REDUCED ? 20 : 540);
    setTimeout(() => {
      intro.remove();
      document.body.classList.remove('locked');
      window.scrollTo(0, 0);
      initTrail();
    }, REDUCED ? 80 : 1240);
  }

  btn.addEventListener('click', openSurprise);
  if (globe) globe.addEventListener('click', openSurprise);
  try { btn.focus({ preventScroll: true }); } catch (err) {}
}

/* =========================================================
   SCROLL REVEALS
========================================================= */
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
  }, { threshold: 0.1, rootMargin: '0px 0px -36px 0px' });
  els.forEach((el) => io.observe(el));
}

/* =========================================================
   CHRISTMAS COUNTDOWN
========================================================= */
function christmasTarget(now) {
  const year = now.getFullYear();
  const afterChristmas = new Date(year, 11, 26, 0, 0, 0, 0);
  if (now >= afterChristmas) return new Date(year + 1, 11, 25, 0, 0, 0, 0);
  return new Date(year, 11, 25, 0, 0, 0, 0);
}

function tickCounter() {
  const now = new Date();
  const target = christmasTarget(now);
  const isChristmas = now.getFullYear() === target.getFullYear()
    && now.getMonth() === 11 && now.getDate() === 25;
  const msLeft = isChristmas ? 0 : Math.max(0, target - now);

  const d = document.getElementById('cDays');
  const h = document.getElementById('cHours');
  const m = document.getElementById('cMins');
  const s = document.getElementById('cSecs');
  if (!d || !h || !m || !s) return;

  d.textContent = Math.floor(msLeft / 86400000);
  h.textContent = pad(Math.floor(msLeft / 3600000) % 24);
  m.textContent = pad(Math.floor(msLeft / 60000) % 60);
  s.textContent = pad(Math.floor(msLeft / 1000) % 60);

  const caption = document.getElementById('counterCaption');
  if (!caption) return;
  const sinceText = START_DATE.toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  });
  const mode = isChristmas ? 'christmas' : 'normal';
  if (caption.dataset.mode === mode) return;
  caption.dataset.mode = mode;
  if (isChristmas) {
    caption.innerHTML = "it's Christmas Day 🎄 · our first Christmas together since <strong>" + sinceText + '</strong>';
  } else {
    caption.innerHTML = 'until Christmas morning ❄ our first Christmas together since <strong>' + sinceText + '</strong>';
  }
}

function initCounter() {
  tickCounter();
  setInterval(tickCounter, 1000);
}

/* =========================================================
   CHAPTER ONE — FIVE MONTHS PAPER CHAIN
========================================================= */
const MONTHS = [
  {
    month: 'July', icon: '✦', title: 'Where it started',
    text: "July 2 — the day our story quietly began. I didn't know yet how much light you would bring into my life.",
  },
  {
    month: 'August', icon: '☁️', title: 'Getting to know you',
    text: 'A whole month of little discoveries — your voice, your laugh, and the way you make ordinary days feel special.',
  },
  {
    month: 'September', icon: '🌙', title: 'Falling deeper',
    text: 'Somewhere between the long talks and the small jokes, my heart stopped keeping count. It just chose you.',
  },
  {
    month: 'October', icon: '💫', title: 'My favorite person',
    text: 'By autumn it was obvious: every plan felt better with you in it, and every quiet moment felt like home.',
  },
  {
    month: 'November', icon: '❄️', title: 'Five months of us',
    text: "Five months down and I'd still pick you all over again. Here's to December — our very first Christmas together.",
  },
];

function initPaperChain() {
  const links = Array.from(document.querySelectorAll('.chain-link'));
  const note = document.getElementById('monthNote');
  const iconEl = document.getElementById('monthIcon');
  const metaEl = document.getElementById('monthMeta');
  const titleEl = document.getElementById('monthTitle');
  const textEl = document.getElementById('monthText');
  if (!links.length || !note) return;

  let current = 0;

  function select(index) {
    if (index === current || !MONTHS[index]) return;
    current = index;
    links.forEach((b, i) => {
      const on = i === current;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    const m = MONTHS[index];
    if (iconEl) iconEl.textContent = m.icon;
    if (metaEl) metaEl.textContent = 'Month ' + pad(index + 1) + ' · ' + m.month;
    if (titleEl) titleEl.textContent = m.title;
    if (textEl) textEl.textContent = m.text;
    note.classList.remove('swap');
    void note.offsetWidth;
    note.classList.add('swap');
    burstFromEl(links[index], 10, { spread: 190, up: 130, size: 16 });
  }

  links.forEach((btn, i) => btn.addEventListener('click', () => select(i)));
}

/* =========================================================
   CHAPTER TWO — TWELVE ADVENT WINDOWS
========================================================= */
const WISHES = [
  { icon: '❄️', title: 'First snow, together', text: 'I want to be the one standing next to you when the first flakes fall and your nose turns pink.' },
  { icon: '☕', title: 'A slow December morning', text: 'No alarms, two warm cups, one blanket, and nowhere else we need to be.' },
  { icon: '💋', title: 'One more kiss', text: "Under the mistletoe, by the tree, in the kitchen — I'm not picky. Just kiss me." },
  { icon: '🕯️', title: 'Candlelight and your laugh', text: 'Your laugh is the best Christmas song I have ever heard. I could play it on repeat.' },
  { icon: '🧣', title: 'Your hand inside mine', text: "Cold fingers, warm heart. I'd walk anywhere as long as you're beside me." },
  { icon: '🎁', title: "A gift that's just a reason", text: "I already have the one thing I asked for. It's you — and it's not even wrapped." },
  { icon: '🍫', title: 'Midnight hot chocolate', text: 'Extra marshmallows, one spoon, and your head resting on my shoulder.' },
  { icon: '✨', title: 'Every light on the street', text: 'I want to see the whole city glow reflected in your eyes.' },
  { icon: '🛷', title: 'A silly little adventure', text: 'A snowball fight, matching scarves, and laughing until our cheeks hurt.' },
  { icon: '🎶', title: 'Our own Christmas song', text: "Something we'll hear years from now and instantly think of our first Christmas." },
  { icon: '🌟', title: 'A kiss at midnight', text: 'When the new year begins, I want my first second to be spent on you.' },
  { icon: '💙', title: 'You, every Christmas', text: 'Not just this one. Every December after this, I choose you.' },
];

function initWindows() {
  const grid = document.getElementById('adventGrid');
  if (!grid) return;
  const dialog = document.getElementById('wishDialog');
  const closeBtn = document.getElementById('wishClose');
  const nextBtn = document.getElementById('wishNextWindow');
  const kickerEl = document.getElementById('wishKicker');
  const iconEl = document.getElementById('wishIcon');
  const titleEl = document.getElementById('wishTitle');
  const textEl = document.getElementById('wishText');
  const countEl = document.getElementById('windowCount');
  const fillEl = document.getElementById('windowFill');
  const completeEl = document.getElementById('adventComplete');
  if (!dialog) return;

  const opened = new Set();
  const buttons = [];

  WISHES.forEach((wish, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'advent-window';
    btn.dataset.index = String(i);
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'Open window ' + pad(i + 1) + ': ' + wish.title);
    btn.innerHTML =
      '<span class="win-inside" aria-hidden="true">' + wish.icon + '</span>' +
      '<span class="win-door" aria-hidden="true"><span class="win-num">' + pad(i + 1) +
      '</span><span class="win-word">open</span></span>';
    btn.addEventListener('click', () => openWindow(i));
    grid.appendChild(btn);
    buttons.push(btn);
  });

  function updateProgress() {
    if (countEl) countEl.textContent = String(opened.size);
    if (fillEl) fillEl.style.width = ((opened.size / WISHES.length) * 100).toFixed(2) + '%';
    if (completeEl) completeEl.hidden = opened.size < WISHES.length;
  }

  function nextUnopened(after) {
    for (let step = 1; step <= WISHES.length; step++) {
      const idx = (after + step) % WISHES.length;
      if (!opened.has(idx)) return idx;
    }
    return -1;
  }

  function openWindow(i) {
    const wish = WISHES[i];
    const btn = buttons[i];
    if (!wish || !btn) return;
    const wasOpen = opened.has(i);

    if (!wasOpen) {
      opened.add(i);
      btn.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
      btn.setAttribute('aria-label', 'Window ' + pad(i + 1) + ' opened: ' + wish.title);
      updateProgress();
      burstFromEl(btn, 10, { spread: 200, up: 140, size: 16 });
      if (opened.size === WISHES.length && completeEl) {
        setTimeout(() => burstFromEl(completeEl, 16, { spread: 320, up: 180, size: 20 }), 260);
      }
    }

    if (kickerEl) kickerEl.textContent = 'Window ' + pad(i + 1) + ' · ' + (wasOpen ? 'read again' : 'opened');
    if (iconEl) iconEl.textContent = wish.icon;
    if (titleEl) titleEl.textContent = wish.title;
    if (textEl) textEl.textContent = wish.text;

    const nextIdx = nextUnopened(i);
    if (nextBtn) {
      nextBtn.dataset.next = String(nextIdx);
      nextBtn.textContent = nextIdx === -1 ? 'Close' : 'Open another window →';
    }
    if (!dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    }
  }

  if (closeBtn) closeBtn.addEventListener('click', () => dialog.close());
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const next = Number(nextBtn.dataset.next);
      if (next >= 0) openWindow(next);
      else dialog.close();
    });
  }
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (dialog.hasAttribute('open') && typeof dialog.close !== 'function') dialog.removeAttribute('open');
  });

  updateProgress();
}

/* =========================================================
   CHAPTER THREE — SHOOTING STAR PROMISES
========================================================= */
const PROMISES = [
  {
    icon: '💋', title: 'A thousand kisses',
    text: 'Count them slowly under the mistletoe. No expiry date, no fine print — just me, every Christmas and every ordinary Tuesday too.',
  },
  {
    icon: '🤗', title: 'The longest hug',
    text: "For the cold days and the heavy ones. I'll hold you until the world feels quiet again — and I won't let go first.",
  },
  {
    icon: '☕', title: 'A whole day, just us',
    text: 'No phones, no rush. Hot chocolate, fairy lights, your hand in mine, and a whole day that belongs only to you.',
  },
];

function initPromises() {
  const stars = Array.from(document.querySelectorAll('.star-wish'));
  const panel = document.getElementById('promisePanel');
  const kickerEl = document.getElementById('promiseKicker');
  const iconEl = document.getElementById('promiseIcon');
  const titleEl = document.getElementById('promiseTitle');
  const textEl = document.getElementById('promiseText');
  const stage = document.getElementById('skyStage');
  if (!stars.length || !panel) return;

  let current = 0;

  function select(index) {
    if (index === current || !PROMISES[index]) return;
    current = index;
    stars.forEach((b, i) => {
      const on = i === current;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    if (stage) stage.dataset.tone = String(index);
    const p = PROMISES[index];
    if (kickerEl) kickerEl.textContent = 'Star ' + pad(index + 1) + ' · a promise from Virak';
    if (iconEl) iconEl.textContent = p.icon;
    if (titleEl) titleEl.textContent = p.title;
    if (textEl) textEl.textContent = p.text;
    panel.classList.remove('swap');
    void panel.offsetWidth;
    panel.classList.add('swap');
    burstFromEl(stars[index], 12, { spread: 220, up: 160, size: 17 });
  }

  stars.forEach((btn, i) => btn.addEventListener('click', () => select(i)));
}

/* =========================================================
   CHAPTER FOUR — FOLDED CARD
========================================================= */
function initCard() {
  const card = document.getElementById('foldCard');
  const cover = document.getElementById('foldCover');
  const openBtn = document.getElementById('openCardBtn');
  const letter = document.getElementById('cardLetter');
  const foldBtn = document.getElementById('foldCardBtn');
  if (!card || !cover || !openBtn || !letter) return;

  let opened = false;
  let opening = false;

  function openCard() {
    if (opened || opening) return;
    opening = true;
    card.classList.add('opening');
    burstFromEl(openBtn, 16, { spread: 260, up: 180, size: 20 });
    setTimeout(() => {
      card.classList.remove('opening');
      card.classList.add('opened');
      opened = true;
      opening = false;
      openBtn.setAttribute('aria-expanded', 'true');
      letter.setAttribute('aria-hidden', 'false');
      burstFromEl(letter, 12, { spread: 340, up: 200, size: 17 });
    }, REDUCED ? 20 : 500);
  }

  function closeCard() {
    if (!opened) return;
    card.classList.remove('opened');
    opened = false;
    openBtn.setAttribute('aria-expanded', 'false');
    letter.setAttribute('aria-hidden', 'true');
    try { cover.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' }); } catch (err) {}
  }

  openBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openCard();
  });
  cover.addEventListener('click', openCard);
  if (foldBtn) foldBtn.addEventListener('click', closeCard);
}

function initLetterDate() {
  const el = document.getElementById('cardDate');
  if (!el) return;
  el.textContent = new Date().toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  });
}

/* =========================================================
   MAGIC & KISS BUTTONS
========================================================= */
function initButtons() {
  const heartBtn = document.getElementById('heartBtn');
  if (heartBtn) {
    heartBtn.addEventListener('click', () => {
      burstFromEl(heartBtn, 18, { spread: 320, up: 240, size: 24 });
    });
  }

  const kissBtn = document.getElementById('kissBtn');
  const reply = document.getElementById('kissReply');
  if (kissBtn) {
    let sent = false;
    kissBtn.addEventListener('click', () => {
      burstFromEl(kissBtn, 26, { spread: 460, up: 320, size: 26 });
      setTimeout(() => burstFromEl(kissBtn, 18, { spread: 380, up: 280, size: 22 }), 300);
      if (!sent) {
        sent = true;
        kissBtn.innerHTML = 'Kiss sent <span aria-hidden="true">💋</span>';
        if (reply) reply.classList.add('is-visible');
      }
    });
  }
}

/* =========================================================
   SCROLL PROGRESS & DOT NAV
========================================================= */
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
    ['months-section', 'Months'],
    ['windows-section', 'Windows'],
    ['promises-section', 'Stars'],
    ['card-section', 'Card'],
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
    const y = window.scrollY + window.innerHeight * 0.38;
    let active = 0;
    dots.forEach(({ id }, i) => {
      const el = document.getElementById(id);
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      if (top <= y) active = i;
    });
    dots.forEach(({ b }, i) => b.classList.toggle('active', i === active));
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  update();
}

/* =========================================================
   FALLING SNOW (canvas)
========================================================= */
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
      alpha: glyph ? 0.42 + Math.random() * 0.4 : 0.4 + Math.random() * 0.48,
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
    const count = Math.round(Math.min(92, Math.max(30, (w * h) / 19000)));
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

/* =========================================================
   INIT
========================================================= */
initSnow();
initIntro();
initReveals();
initCounter();
initPaperChain();
initWindows();
initPromises();
initCard();
initButtons();
initLetterDate();
initProgress();
initDotNav();
