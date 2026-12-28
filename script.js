'use strict';
/* =========================================================
   SIX MONTHS OF US — Virak & Naiyin
   ========================================================= */

// ---- EDIT THIS: the day you became "us" (month is 0-based: 6 = July) ----
const START_DATE = new Date(2026, 6, 2);   // 2 July 2026
const SIX_MONTHS = new Date(2027, 0, 2);   // 2 January 2027
const LOCK_CODE = [0, 2, 0, 7];            // DD / MM of START_DATE

const $ = (s) => document.querySelector(s);
const IMG = (f) => 'images/web/' + f;

/* ---------- photos ---------- */
const PHOTOS = [
  { src: 'photo-12.jpg', title: 'Cozy & adorable', text: 'Hoodie, messy hair — still the prettiest girl I know.' },
  { src: 'photo-7.jpg', title: 'Sunshine & sea breeze', text: 'A windy beach day and a little smile.' },
  { src: 'photo-0.jpg', title: 'My girl', text: 'This smile is my favorite part of any day.' },
  { src: 'photo-14.jpg', title: 'Stolen kiss', text: 'The best surprise of my whole day.' },
  { src: 'photo-13.jpg', title: 'Peace, love & you', text: 'Your silly faces are my favorite thing.' },
  { src: 'photo-15.jpg', title: 'Just us, being silly', text: 'Same chair, same goofy smiles.' },
  { src: 'photo-16.jpg', title: 'Side by side', text: 'Right next to you is my favorite place.' },
  { src: 'photo-11.jpg', title: 'Quiet and sweet', text: 'The soft way you concentrate.' },
  { src: 'photo-10.jpg', title: 'Hard at work', text: 'So serious — and somehow still adorable.' },
  { src: 'photo-9.jpg', title: 'Caught me staring', text: "I can't help but look twice." },
  { src: 'photo-8.jpg', title: 'That long, pretty hair', text: 'Every angle of you is my favorite.' },
  { src: 'photo-6.jpg', title: 'My happy place', text: 'This one feels like coming home.' },
  { src: 'photo-5.jpg', title: 'Pretty without trying', text: "That's just you. I'm the lucky one." },
  { src: 'photo-4.jpg', title: 'Soft eyes, soft heart', text: 'I could look into your eyes forever.' },
  { src: 'photo-3.jpg', title: 'Just you being you', text: 'No pose, no trying — still my favorite.' },
  { src: 'photo-2.jpg', title: 'That little look', text: 'It still makes my heart do a flip.' },
  { src: 'photo-1.jpg', title: 'My favorite face', text: 'Any angle, any light — always you.' },
  { src: 'photo-17.jpg', title: 'Cheeky', text: 'Who said you could be this cute?' },
  { src: 'photo-18.jpg', title: 'Hi, it’s me', text: 'One simple selfie and my heart is gone.' },
];

/* ---------- EDIT THESE: one card per month ---------- */
const MONTHS = [
  { m: 'July', photo: 'photo-0.jpg', t: 'The beginning', s: '2 July. The day you became my favourite person.', bg: '#ffd27a' },
  { m: 'August', photo: 'photo-7.jpg', t: 'Getting closer', s: 'Every conversation made me want one more.', bg: '#ffb38a' },
  { m: 'September', photo: 'photo-6.jpg', t: 'Your laugh', s: 'It quietly became my favourite sound.', bg: '#ff9fb8' },
  { m: 'October', photo: 'photo-13.jpg', t: 'Silly us', s: 'Funny faces, little jokes, and you.', bg: '#cdb2ff' },
  { m: 'November', photo: 'photo-16.jpg', t: 'Side by side', s: 'Being next to you started to feel like home.', bg: '#a6ead0' },
  { m: 'December', photo: 'photo-14.jpg', t: 'Our first Christmas', s: 'A winter night — and you, the best gift of all.', bg: '#ffd27a' },
];

/* ---------- EDIT THESE: six reasons ---------- */
const NOTES = [
  { t: 'Your smile', s: 'It lights up my whole day — even from a photo.', bg: '#ffd27a' },
  { t: 'Your hugs', s: 'My favourite place in the whole world.', bg: '#ffb38a' },
  { t: 'Your laugh', s: 'The sound I want to hear every single day.', bg: '#ff9fb8' },
  { t: 'Your eyes', s: 'Soft, serious, and the prettiest I have ever seen.', bg: '#cdb2ff' },
  { t: 'Your patience', s: 'You make loving you feel as easy as breathing.', bg: '#a6ead0' },
  { t: 'Just you', s: 'No reason needed. You are more than enough.', bg: '#ffd27a' },
];

/* =========================================================
   FX: hearts + confetti on one canvas
   ========================================================= */
const FX = (() => {
  const cv = $('#fx');
  const cx = cv.getContext('2d');
  const COLORS = ['#ff6f61', '#ffd27a', '#ff8fab', '#ffb38a', '#cdb2ff', '#ffffff'];
  let parts = [], raf = 0, W = 0, H = 0;
  function size() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size();
  addEventListener('resize', size);
  function heart(s) {
    cx.beginPath();
    cx.moveTo(0, s * .3);
    cx.bezierCurveTo(-s, -s * .4, -s * .5, -s, 0, -s * .45);
    cx.bezierCurveTo(s * .5, -s, s, -s * .4, 0, s * .3);
    cx.fill();
  }
  function add(x, y, vx, vy, i, isHeart) {
    parts.push({ x, y, vx, vy, r: Math.random() * 6, vr: (Math.random() - .5) * .2, s: isHeart ? 10 + Math.random() * 12 : 5 + Math.random() * 6, c: COLORS[i % COLORS.length], heart: isHeart, life: 0 });
  }
  function run() { if (!raf) raf = requestAnimationFrame(step); }
  function burst(x, y, n = 90) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = 3 + Math.random() * 9;
      add(x, y, Math.cos(a) * v, Math.sin(a) * v - 3, i, i % 3 === 0);
    }
    run();
  }
  function rain(n = 120) {
    for (let i = 0; i < n; i++) add(Math.random() * W, -30 - Math.random() * H * .7, (Math.random() - .5) * 1.5, 1 + Math.random() * 2, i, i % 2 === 0);
    run();
  }
  function step() {
    cx.clearRect(0, 0, W, H);
    parts = parts.filter((p) => p.y < H + 50 && p.life < 480);
    for (const p of parts) {
      p.life++; p.vy += p.heart ? .08 : .16; p.vx *= .985; p.vy *= .985;
      p.x += p.vx; p.y += p.vy; p.r += p.vr;
      cx.save(); cx.translate(p.x, p.y); cx.fillStyle = p.c;
      if (p.heart) { cx.rotate(Math.sin(p.r) * .3); heart(p.s); }
      else { cx.rotate(p.r); cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); }
      cx.restore();
    }
    raf = parts.length ? requestAnimationFrame(step) : 0;
  }
  return { burst, rain };
})();

/* =========================================================
   OPENING: love lock
   ========================================================= */
function initGate() {
  const gate = $('#gate'), lock = $('#lock'), msg = $('#gateMsg');
  const digits = [0, 0, 0, 0];
  let tries = 0, hints = 0, done = false;
  const nums = [...document.querySelectorAll('.dial-num')];
  function show(i) {
    nums[i].textContent = digits[i];
    nums[i].classList.remove('bump'); void nums[i].offsetWidth; nums[i].classList.add('bump');
  }
  document.querySelectorAll('.dial').forEach((d) => {
    const i = Number(d.dataset.i);
    d.querySelector('.dial-up').addEventListener('click', () => { digits[i] = (digits[i] + 1) % 10; show(i); msg.textContent = ''; });
    d.querySelector('.dial-down').addEventListener('click', () => { digits[i] = (digits[i] + 9) % 10; show(i); msg.textContent = ''; });
  });
  function hint(level) {
    msg.textContent = level === 1
      ? 'Think of a sunny day in July ☀️ (month 07)'
      : 'It was the 2nd of July: 02 / 07 ♥';
  }
  $('#hintBtn').addEventListener('click', () => { hints = Math.min(2, hints + 1); hint(hints); });
  $('#unlockBtn').addEventListener('click', () => {
    if (done) return;
    if (digits.every((v, i) => v === LOCK_CODE[i])) {
      done = true;
      lock.classList.add('unlocked');
      msg.textContent = 'Welcome in, my love ♥';
      const r = lock.getBoundingClientRect();
      FX.burst(r.left + r.width / 2, r.top + r.height / 2, 140);
      setTimeout(() => {
        gate.classList.add('open');
        document.body.classList.remove('locked');
        window.scrollTo(0, 0);
      }, 1100);
      setTimeout(() => { gate.hidden = true; }, 2200);
      return;
    }
    tries++;
    lock.classList.remove('shake'); void lock.offsetWidth; lock.classList.add('shake');
    if (tries >= 3) { hints = 2; hint(2); }
    else msg.textContent = tries === 1 ? 'Not quite… try again 😉' : 'So close! Want a hint?';
  });
}

/* =========================================================
   HERO counter
   ========================================================= */
function initCounter() {
  const d = $('#cD'), h = $('#cH'), m = $('#cM'), s = $('#cS'), cap = $('#counterCap');
  function tick() {
    const now = new Date();
    let ms = Math.max(0, now - START_DATE);
    const dd = Math.floor(ms / 864e5); ms -= dd * 864e5;
    const hh = Math.floor(ms / 36e5); ms -= hh * 36e5;
    const mm = Math.floor(ms / 6e4); ms -= mm * 6e4;
    d.textContent = dd; h.textContent = hh; m.textContent = mm; s.textContent = Math.floor(ms / 1000);
    const dayAfter = new Date(SIX_MONTHS.getFullYear(), SIX_MONTHS.getMonth(), SIX_MONTHS.getDate() + 1);
    if (now < SIX_MONTHS) {
      const left = Math.ceil((SIX_MONTHS - now) / 864e5);
      cap.textContent = left === 1 ? '1 day to our 6 months ♥' : `${left} days to our 6 months ♥`;
    } else if (now < dayAfter) {
      cap.textContent = 'Today is our 6 months! 🎉';
    } else {
      cap.textContent = 'six months and counting ♥';
    }
  }
  tick();
  setInterval(tick, 1000);
}

/* =========================================================
   1: month cards
   ========================================================= */
function initMonths() {
  const wrap = $('#months'), dotsWrap = $('#monthDots');
  const cards = MONTHS.map((mo, i) => {
    const el = document.createElement('div');
    el.className = 'month';
    el.style.setProperty('--bg', mo.bg);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'month-inner';
    btn.setAttribute('aria-label', `${mo.m}: tap to flip`);
    const front = document.createElement('span');
    front.className = 'm-front';
    const img = document.createElement('img');
    img.src = IMG(mo.photo); img.alt = ''; img.loading = 'lazy'; img.draggable = false;
    const label = document.createElement('span');
    label.className = 'm-label';
    label.innerHTML = '<small></small><strong></strong><em>tap to flip ↻</em>';
    label.querySelector('small').textContent = `Month ${i + 1}`;
    label.querySelector('strong').textContent = mo.m;
    front.append(img, label);
    const back = document.createElement('span');
    back.className = 'm-back';
    back.innerHTML = '<i></i><strong></strong><span></span>';
    back.querySelector('i').textContent = String(i + 1).padStart(2, '0');
    back.querySelector('strong').textContent = mo.t;
    back.querySelector('span').textContent = mo.s;
    btn.append(front, back);
    btn.addEventListener('click', () => el.classList.toggle('flipped'));
    el.appendChild(btn);
    wrap.appendChild(el);
    const dot = document.createElement('span');
    dotsWrap.appendChild(dot);
    return el;
  });
  const dots = [...dotsWrap.children];
  function update() {
    const mid = wrap.getBoundingClientRect().left + wrap.clientWidth / 2;
    let best = 0, bestD = Infinity;
    cards.forEach((c, i) => {
      const r = c.getBoundingClientRect();
      const dist = Math.abs(r.left + r.width / 2 - mid);
      if (dist < bestD) { bestD = dist; best = i; }
    });
    dots.forEach((d, i) => d.classList.toggle('on', i === best));
  }
  wrap.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  update();
}

/* =========================================================
   Lightbox
   ========================================================= */
const Lightbox = (() => {
  const dlg = $('#lightbox'), img = $('#lbImg'), title = $('#lbTitle'), text = $('#lbText'), count = $('#lbCount');
  let idx = 0;
  function render() {
    const p = PHOTOS[idx];
    img.src = IMG(p.src);
    img.alt = 'Naiyin — ' + p.title;
    title.textContent = p.title;
    text.textContent = p.text;
    count.textContent = `${idx + 1} / ${PHOTOS.length}`;
  }
  function open(i) {
    idx = (i + PHOTOS.length) % PHOTOS.length;
    render();
    if (!dlg.open) dlg.showModal();
  }
  function go(step) { idx = (idx + step + PHOTOS.length) % PHOTOS.length; render(); }
  $('#lbClose').addEventListener('click', () => dlg.close());
  $('#lbPrev').addEventListener('click', () => go(-1));
  $('#lbNext').addEventListener('click', () => go(1));
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'ArrowLeft') go(-1);
  });
  let sx = null;
  img.addEventListener('pointerdown', (e) => { sx = e.clientX; });
  img.addEventListener('pointerup', (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  });
  return { open };
})();

/* =========================================================
   2: heart of photos
   ========================================================= */
function initHeart() {
  const grid = $('#heartGrid');
  const MASK = [
    '.XX...XX.',
    'XXXX.XXXX',
    'XXXXXXXXX',
    'XXXXXXXXX',
    '.XXXXXXX.',
    '..XXXXX..',
    '...XXX...',
    '....X....',
  ];
  let k = 0;
  MASK.forEach((row, r) => {
    [...row].forEach((ch, c) => {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.style.setProperty('--d', (r * 70 + Math.abs(c - 4) * 40) + 'ms');
      if (ch !== 'X') { cell.classList.add('empty'); grid.appendChild(cell); return; }
      const pi = (k * 7) % PHOTOS.length; k++;
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Open photo: ' + PHOTOS[pi].title);
      const img = document.createElement('img');
      img.src = IMG(PHOTOS[pi].src); img.alt = ''; img.loading = 'lazy'; img.draggable = false;
      b.appendChild(img);
      b.addEventListener('click', () => Lightbox.open(pi));
      cell.classList.add('beat');
      cell.appendChild(b);
      grid.appendChild(cell);
    });
  });
  $('#photoTotal').textContent = PHOTOS.length;
  $('#slideshowBtn').addEventListener('click', () => Lightbox.open(0));
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => {
      if (e.isIntersecting) {
        grid.classList.add('in');
        const r = grid.getBoundingClientRect();
        setTimeout(() => FX.burst(r.left + r.width / 2, Math.max(80, r.top + r.height / 2), 50), 900);
        io.disconnect();
      }
    });
  }, { threshold: .3 });
  io.observe(grid);
}

/* =========================================================
   3: reasons deck
   ========================================================= */
function initDeck() {
  const deck = $('#deck'), next = $('#deckNext'), count = $('#deckCount');
  const data = NOTES.concat([{ t: '…and a thousand more.', s: 'Every reason leads back to you ♥', bg: '#ffffff', final: true }]);
  const cards = data.map((n, i) => {
    const c = document.createElement('div');
    c.className = 'r-card' + (n.final ? ' final' : '');
    c.style.setProperty('--bg', n.bg);
    c.innerHTML = '<i></i><strong></strong><span></span>';
    c.querySelector('i').textContent = n.final ? '♥' : String(i + 1).padStart(2, '0');
    c.querySelector('strong').textContent = n.t;
    c.querySelector('span').textContent = n.s;
    deck.appendChild(c);
    return c;
  });
  let cur = 0;
  function layout() {
    cards.forEach((c, i) => {
      const k = i - cur;
      c.style.zIndex = String(100 - Math.abs(k));
      if (k < 0) {
        const dir = Number(c.dataset.dir || 1);
        c.classList.add('away');
        c.style.transform = `translate(${dir * 130}%, -30px) rotate(${dir * 22}deg)`;
      } else {
        c.classList.remove('away');
        c.style.transform = '';
        c.style.setProperty('--k', Math.min(k, 3));
        c.style.opacity = k > 3 ? '0' : '';
      }
    });
    const last = cur === cards.length - 1;
    count.textContent = last ? 'Every reason leads to you ♥' : `Reason ${cur + 1} of ${NOTES.length}`;
    next.textContent = last ? 'Start again ↺' : 'Next reason ♥';
  }
  function advance(dir = 1) {
    if (cur >= cards.length - 1) { cards.forEach((c) => { delete c.dataset.dir; }); cur = 0; layout(); return; }
    cards[cur].dataset.dir = String(dir);
    cur++;
    layout();
    if (cur === cards.length - 1) {
      const r = deck.getBoundingClientRect();
      FX.burst(r.left + r.width / 2, r.top + r.height / 2, 80);
    }
  }
  next.addEventListener('click', () => advance(1));
  let sx = 0, dx = 0, drag = null;
  deck.addEventListener('pointerdown', (e) => {
    const top = cards[cur];
    if (cur >= cards.length - 1 || !top.contains(e.target)) return;
    drag = top; sx = e.clientX; dx = 0;
    top.classList.add('dragging');
    top.setPointerCapture(e.pointerId);
  });
  deck.addEventListener('pointermove', (e) => {
    if (!drag) return;
    dx = e.clientX - sx;
    drag.style.transform = `translateX(${dx}px) rotate(${dx / 14}deg)`;
  });
  function end() {
    if (!drag) return;
    drag.classList.remove('dragging');
    const d = drag; drag = null;
    if (Math.abs(dx) > 80) advance(Math.sign(dx));
    else d.style.transform = '';
    dx = 0;
  }
  deck.addEventListener('pointerup', end);
  deck.addEventListener('pointercancel', end);
  layout();
}

/* =========================================================
   FINALE
   ========================================================= */
function initFinale() {
  const row = $('#answerRow'), yes = $('#yesBtn'), no = $('#noBtn'), ans = $('#finaleAnswer');
  const lines = ['No', 'Are you sure?', 'Nope, not allowed', 'Try the other one', 'Just press Yes ♥'];
  let n = 0;
  function dodge(e) {
    if (e) e.preventDefault();
    n++;
    no.textContent = lines[Math.min(n, lines.length - 1)];
    const rr = row.getBoundingClientRect(), nb = no.getBoundingClientRect();
    const curX = parseFloat(no.dataset.x) || 0;
    const room = Math.max(0, rr.right - nb.right + curX - 8);
    const x = Math.min(room, 20 + Math.random() * Math.min(200, room));
    const y = (Math.random() - .5) * 50;
    no.dataset.x = String(x);
    no.style.transform = `translate(${x}px, ${y}px) scale(${Math.max(.7, 1 - n * .06)})`;
    yes.style.transform = `scale(${Math.min(1.35, 1 + n * .07)})`;
  }
  no.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') dodge(e); });
  no.addEventListener('click', dodge);
  yes.addEventListener('click', () => {
    row.hidden = true;
    ans.hidden = false;
    FX.rain(160);
    const r = yes.getBoundingClientRect();
    FX.burst(innerWidth / 2, Math.max(120, r.top), 120);
  });
  $('#kissBtn').addEventListener('click', (e) => {
    $('#kissReply').textContent = 'Received. Happy 6 months, my love ♥';
    const r = e.currentTarget.getBoundingClientRect();
    FX.burst(r.left + r.width / 2, r.top, 60);
  });
}

/* =========================================================
   reveals
   ========================================================= */
function initReveals() {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .15 });
  els.forEach((e) => io.observe(e));
}

initGate();
initCounter();
initMonths();
initHeart();
initDeck();
initFinale();
initReveals();
