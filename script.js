/* =========================================================
   OUN NAIYIN · A CHRISTMAS SKY
   Storybook interactions — Virak & Naiyin
========================================================= */
document.documentElement.classList.add('js');

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE_POINTER = window.matchMedia('(pointer: fine)').matches;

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
    Music.start();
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
  const mode = isChristmas ? 'christmas' : 'normal';
  if (caption.dataset.mode === mode) return;
  caption.dataset.mode = mode;
  caption.textContent = isChristmas
    ? "It's Christmas Day 🎄 Merry Christmas, Naiyin 💙"
    : 'until Christmas morning ❄';
  caption.classList.toggle('is-christmas', isChristmas);
  const clock = document.getElementById('counter');
  if (clock) clock.hidden = isChristmas;
}

function initCounter() {
  tickCounter();
  setInterval(tickCounter, 1000);
}

/* =========================================================
   CHAPTER ONE — TWELVE ADVENT WINDOWS
========================================================= */
const WISHES = [
  { icon: '❄️', title: 'First snow, together', text: 'You, me, and the first snow.' },
  { icon: '☕', title: 'A slow December morning', text: 'Warm cups, one blanket, no rush.' },
  { icon: '💋', title: 'One more kiss', text: 'Under the mistletoe, please.' },
  { icon: '🕯️', title: 'Candlelight and your laugh', text: 'Your laugh is my favorite song.' },
  { icon: '🧣', title: 'Your hand inside mine', text: "I'd walk anywhere with you." },
  { icon: '🎁', title: "A gift that's just a reason", text: "You're the best gift already." },
  { icon: '🍫', title: 'Midnight hot chocolate', text: 'Extra marshmallows, one spoon.' },
  { icon: '✨', title: 'Every light on the street', text: 'The whole city glowing with you.' },
  { icon: '🛷', title: 'A silly little adventure', text: 'Snowballs, scarves, and laughing.' },
  { icon: '🎶', title: 'Our own Christmas song', text: 'One song that feels like us.' },
  { icon: '🌟', title: 'A kiss at midnight', text: 'The new year starts with you.' },
  { icon: '💙', title: 'You, every Christmas', text: 'Every December, I choose you.' },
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

    if (kickerEl) kickerEl.textContent = 'Window ' + pad(i + 1);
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
   CHAPTER TWO — DECORATE OUR TREE
========================================================= */
const BAUBLES = [
  { x: 43, y: 31, color: '#38bdf8', word: 'you make me laugh' },
  { x: 58, y: 37, color: '#f472b6', word: "you're so kind" },
  { x: 32, y: 56, color: '#fbbf24', word: 'your smile' },
  { x: 54, y: 60, color: '#a78bfa', word: 'you believe in me' },
  { x: 71, y: 57, color: '#f87171', word: 'you feel like home' },
  { x: 24, y: 83, color: '#34d399', word: "you're beautiful" },
  { x: 50, y: 86, color: '#60a5fa', word: 'you never give up' },
  { x: 76, y: 82, color: '#fb923c', word: "you're you" },
];

function initTree() {
  const spotsEl = document.getElementById('treeSpots');
  const star = document.getElementById('treeStar');
  const wrap = document.getElementById('treeWrap');
  const countEl = document.getElementById('baubleCount');
  const reasonEl = document.getElementById('treeReason');
  const doneEl = document.getElementById('treeDone');
  if (!spotsEl || !star || !wrap) return;

  let hung = 0;
  BAUBLES.forEach((b, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tree-spot';
    btn.style.setProperty('--x', b.x + '%');
    btn.style.setProperty('--y', b.y + '%');
    btn.style.setProperty('--c', b.color);
    btn.setAttribute('aria-label', 'Hang bauble ' + (i + 1));
    btn.innerHTML = '<span class="bauble" aria-hidden="true"></span>';
    btn.addEventListener('click', () => {
      if (btn.classList.contains('is-hung')) {
        if (reasonEl) reasonEl.innerHTML = 'I love you because <strong></strong>';
        if (reasonEl) reasonEl.querySelector('strong').textContent = b.word;
        return;
      }
      btn.classList.add('is-hung');
      btn.setAttribute('aria-label', 'Bauble ' + (i + 1) + ': ' + b.word);
      hung++;
      if (countEl) countEl.textContent = String(hung);
      if (reasonEl) {
        reasonEl.innerHTML = 'I love you because <strong></strong>';
        reasonEl.querySelector('strong').textContent = b.word;
        reasonEl.classList.remove('pop'); void reasonEl.offsetWidth; reasonEl.classList.add('pop');
      }
      Music.chime(i);
      burstFromEl(btn, 7, { spread: 140, up: 100, size: 14 });
      if (hung === BAUBLES.length) {
        star.disabled = false;
        star.classList.add('is-ready');
        star.setAttribute('aria-label', 'Tap the star to light the tree');
        if (doneEl) { doneEl.hidden = false; doneEl.textContent = 'Now tap the star ★'; }
      }
    });
    spotsEl.appendChild(btn);
  });

  star.addEventListener('click', () => {
    if (star.disabled) return;
    const first = !wrap.classList.contains('is-lit');
    wrap.classList.add('is-lit');
    star.classList.remove('is-ready');
    star.classList.add('is-lit');
    star.setAttribute('aria-label', 'The tree is lit');
    if (doneEl) doneEl.textContent = 'You light up my whole year. 💙';
    if (first) Music.sparkle();
    burstFromEl(star, 22, { spread: 340, up: 220, size: 20 });
  });
}

/* =========================================================
   FINALE — UNWRAP THE LAST GIFT + FIREWORKS
========================================================= */
const Fireworks = (() => {
  const canvas = document.getElementById('fireworks');
  const ctx = canvas && canvas.getContext('2d');
  const COLORS = ['#7dd3fc', '#6ee7b7', '#ffffff', '#f9a8d4', '#fde68a', '#a5b4fc'];
  let parts = [], raf = null, w = 0, h = 0;
  const DPR = Math.min(window.devicePixelRatio || 1, 2);

  function size() {
    if (!canvas) return;
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = Math.round(w * DPR); canvas.height = Math.round(h * DPR);
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  function burst(x, y) {
    const color = COLORS[(Math.random() * COLORS.length) | 0];
    const n = 46;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.2;
      const sp = 1.6 + Math.random() * 3.2;
      parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, decay: 0.011 + Math.random() * 0.012, color: Math.random() > 0.8 ? '#ffffff' : color, r: 1.4 + Math.random() * 1.6 });
    }
  }
  function frame() {
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    parts = parts.filter((p) => p.life > 0);
    for (const p of parts) {
      p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.035;
      p.x += p.vx; p.y += p.vy; p.life -= p.decay;
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    if (parts.length) raf = requestAnimationFrame(frame);
    else { raf = null; ctx.clearRect(0, 0, w, h); }
  }
  function show(rounds = 7) {
    if (REDUCED || !ctx) return;
    size();
    for (let i = 0; i < rounds; i++) {
      setTimeout(() => {
        burst(w * (0.15 + Math.random() * 0.7), h * (0.12 + Math.random() * 0.4));
        if (!raf) raf = requestAnimationFrame(frame);
      }, i * 380);
    }
  }
  window.addEventListener('resize', () => { if (raf) size(); }, { passive: true });
  return { show };
})();

function initGift() {
  const box = document.getElementById('giftBox');
  const note = document.getElementById('giftNote');
  const kissWrap = document.getElementById('kissWrap');
  if (!box) return;
  box.addEventListener('click', () => {
    if (box.classList.contains('is-open')) { Fireworks.show(3); return; }
    box.classList.add('is-open');
    box.setAttribute('aria-label', 'Gift unwrapped');
    Music.sparkle();
    burstFromEl(box, 30, { spread: 420, up: 300, size: 24 });
    setTimeout(() => {
      if (note) note.hidden = false;
      if (kissWrap) kissWrap.classList.add('is-visible');
      Fireworks.show(8);
    }, REDUCED ? 0 : 650);
  });
}

/* =========================================================
   MUSIC — a soft music-box "Jingle Bells" (public domain),
   synthesised live with Web Audio. No audio files needed.
========================================================= */
const Music = (() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  const btn = document.getElementById('musicBtn');
  const N = { G3: 196, C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99 };
  // [note, beats]
  const SONG = [
    ['E4',1],['E4',1],['E4',2], ['E4',1],['E4',1],['E4',2],
    ['E4',1],['G4',1],['C4',1.5],['D4',.5], ['E4',4],
    ['F4',1],['F4',1],['F4',1.5],['F4',.5], ['F4',1],['E4',1],['E4',1],['E4',.5],['E4',.5],
    ['E4',1],['D4',1],['D4',1],['E4',1], ['D4',2],['G4',2],
    ['E4',1],['E4',1],['E4',2], ['E4',1],['E4',1],['E4',2],
    ['E4',1],['G4',1],['C4',1.5],['D4',.5], ['E4',4],
    ['F4',1],['F4',1],['F4',1.5],['F4',.5], ['F4',1],['E4',1],['E4',1],['E4',.5],['E4',.5],
    ['G4',1],['G4',1],['F4',1],['D4',1], ['C4',4],
  ];
  const BASS = ['C4','C4','C4','C4','F4','C4','G3','G3','C4','C4','C4','C4','F4','C4','G3','C4'];
  const BEAT = 0.36;
  let ctx = null, master = null, playing = false, timer = null, idx = 0, nextTime = 0, beatPos = 0;

  function ensure() {
    if (!AC) return false;
    if (!ctx) {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.0001;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }

  function bell(freq, t, dur, vol, out) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(out || master);
    [[1, 1], [2, 0.32], [3.01, 0.12]].forEach(([mult, amp]) => {
      const o = ctx.createOscillator();
      const og = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = freq * mult;
      og.gain.value = amp;
      o.connect(og); og.connect(g);
      o.start(t); o.stop(t + dur + 0.05);
    });
  }

  function schedule() {
    while (nextTime < ctx.currentTime + 0.25) {
      const [note, beats] = SONG[idx];
      bell(N[note] * 2, nextTime, Math.max(0.6, beats * BEAT * 1.6), 0.22);
      // soft bass on each bar (4 beats)
      if (Math.abs(beatPos % 4) < 0.001) {
        const bar = Math.floor(beatPos / 4) % BASS.length;
        bell(N[BASS[bar]] / 2, nextTime, 1.6, 0.12);
      }
      nextTime += beats * BEAT;
      beatPos += beats;
      idx++;
      if (idx >= SONG.length) { idx = 0; beatPos = 0; nextTime += BEAT * 2; }
    }
  }

  function setBtn() {
    if (!btn) return;
    btn.classList.toggle('is-playing', playing);
    btn.setAttribute('aria-pressed', String(playing));
    btn.setAttribute('aria-label', playing ? 'Pause Christmas music' : 'Play Christmas music');
    btn.querySelector('.music-text').textContent = playing ? 'Pause' : 'Music';
  }

  function start() {
    if (playing || !ensure()) return;
    playing = true;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.5, ctx.currentTime + 1.2);
    nextTime = ctx.currentTime + 0.15;
    schedule();
    timer = setInterval(schedule, 90);
    setBtn();
  }

  function stop() {
    if (!playing) return;
    playing = false;
    clearInterval(timer);
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
    setBtn();
  }

  // little effect sounds, play even when the song is paused
  function fx(notes, gap) {
    if (!ensure()) return;
    const out = ctx.createGain();
    out.gain.value = 0.5;
    out.connect(ctx.destination);
    notes.forEach((n, i) => bell(N[n] * 2, ctx.currentTime + 0.02 + i * gap, 1.2, 0.16, out));
  }
  const CHIMES = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5'];
  function chime(i) { fx([CHIMES[i % CHIMES.length]], 0); }
  function sparkle() { fx(['C4', 'E4', 'G4', 'C5', 'E5', 'G5'], 0.07); }

  if (btn) {
    if (!AC) btn.hidden = true;
    btn.addEventListener('click', () => (playing ? stop() : start()));
  }
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend();
    else if (playing) ctx.resume();
  });
  return { start, stop, chime, sparkle };
})();

/* =========================================================
   CHAPTER THREE — SHOOTING STAR PROMISES
========================================================= */
const PROMISES = [
  { icon: '💋', title: 'A thousand kisses', text: 'Under the mistletoe — and every day.' },
  { icon: '🤗', title: 'The longest hug', text: 'Whenever you need one.' },
  { icon: '☕', title: 'A whole day, just us', text: 'Hot chocolate, fairy lights, you.' },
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
    if (kickerEl) kickerEl.textContent = 'Star ' + pad(index + 1);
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
    ['windows-section', 'Windows'],
    ['tree-section', 'Tree'],
    ['promises-section', 'Stars'],
    ['finale', 'Gift'],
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
initWindows();
initTree();
initPromises();
initGift();
initButtons();
initProgress();
initDotNav();
