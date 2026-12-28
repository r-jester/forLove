/* =========================================================
   SIX MONTHS OF US — Virak & Naiyin
========================================================= */
document.documentElement.classList.add('js');

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- EDIT THIS: the day you became "us" (month is 0-based: 6 = July) ----
const START_DATE = new Date(2026, 6, 2);
const SIX_MONTHS = new Date(2027, 0, 2); // 2 January 2027

function pad(n) { return String(n).padStart(2, '0'); }

/* ---------- photos (newest first) ---------- */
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
const IMG = (f) => 'images/web/' + f;

/* ---------- love jar notes ---------- */
const NOTES = [
  { t: 'Your smile', s: 'It lights up my whole day — even from a photo.', c: '#f6c9c0', r: -3 },
  { t: 'Your hugs', s: 'My favorite place in the whole world.', c: '#fbe3b9', r: 2 },
  { t: 'Your laugh', s: 'The sound I want to hear every day.', c: '#d8e6d2', r: -1.5 },
  { t: 'Your eyes', s: "Soft, serious, and the prettiest I've seen.", c: '#f3d3e2', r: 3 },
  { t: 'Your patience', s: 'Loving you feels as easy as breathing.', c: '#fbe3b9', r: -2.5 },
  { t: 'Just you', s: 'No reason needed. You are enough.', c: '#f6c9c0', r: 1.5 },
];

/* =========================================================
   CONFETTI (canvas)
========================================================= */
const Confetti = (() => {
  const canvas = document.getElementById('confetti');
  const ctx = canvas && canvas.getContext('2d');
  const COLORS = ['#c4513f', '#f2c9bb', '#c99a4b', '#8fa58a', '#fffaf4', '#e8879a'];
  let parts = [], raf = null, w = 0, h = 0;
  function size() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function frame() {
    ctx.clearRect(0, 0, w, h);
    parts = parts.filter((p) => p.y < h + 30 && p.life > 0);
    for (const p of parts) {
      p.vy += 0.12; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= 0.004;
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.globalAlpha = Math.min(1, p.life * 2);
      ctx.fillStyle = p.color;
      if (p.heart) { ctx.font = p.s * 2.4 + 'px serif'; ctx.fillText('♥', 0, 0); }
      else ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      ctx.restore();
    }
    if (parts.length) raf = requestAnimationFrame(frame);
    else { raf = null; ctx.clearRect(0, 0, w, h); }
  }
  function burst(x, y, n = 80, power = 9) {
    if (REDUCED || !ctx) return;
    size();
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1;
      const v = power * (0.4 + Math.random() * 0.8);
      parts.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
        s: 6 + Math.random() * 7, life: 1,
        color: COLORS[(Math.random() * COLORS.length) | 0], heart: Math.random() > 0.8,
      });
    }
    if (!raf) raf = requestAnimationFrame(frame);
  }
  function fromEl(el, n, power) {
    const r = el.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, n, power);
  }
  return { burst, fromEl };
})();

/* =========================================================
   OPENING — blow out the candle
========================================================= */
function initOpening() {
  const opening = document.getElementById('opening');
  const cake = document.getElementById('cake');
  const btn = document.getElementById('blowBtn');
  if (!opening || !btn) { document.body.classList.remove('locked'); return; }
  let done = false;
  function blow() {
    if (done) return;
    done = true;
    cake.classList.add('is-out');
    btn.textContent = 'Wish made ♥';
    setTimeout(() => Confetti.fromEl(cake, 120, 12), 350);
    setTimeout(() => opening.classList.add('leaving'), REDUCED ? 50 : 1500);
    setTimeout(() => {
      opening.remove();
      document.body.classList.remove('locked');
      window.scrollTo(0, 0);
    }, REDUCED ? 100 : 2300);
  }
  btn.addEventListener('click', blow);
  cake.addEventListener('click', blow);
  try { btn.focus({ preventScroll: true }); } catch (e) {}
}

/* =========================================================
   REVEALS
========================================================= */
function initReveals() {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
  els.forEach((e) => io.observe(e));
}

/* =========================================================
   STATS — time together
========================================================= */
function tickStats() {
  const now = new Date();
  const ms = Math.max(0, now - START_DATE);
  document.getElementById('sDays').textContent = Math.floor(ms / 86400000).toLocaleString('en-US');
  document.getElementById('sHours').textContent = pad(Math.floor(ms / 3600000) % 24);
  document.getElementById('sMins').textContent = pad(Math.floor(ms / 60000) % 60);
  document.getElementById('sSecs').textContent = pad(Math.floor(ms / 1000) % 60);

  const cap = document.getElementById('statsCaption');
  const left = Math.ceil((SIX_MONTHS - now) / 86400000);
  let html;
  if (left > 1) html = 'together since 2 July 2026 · <strong>' + left + ' days</strong> to our 6 months';
  else if (left === 1) html = 'together since 2 July 2026 · <strong>tomorrow</strong> is our 6 months';
  else if (now.getFullYear() === 2027 && now.getMonth() === 0 && now.getDate() === 2) html = '<strong>today is our 6 months ♥</strong>';
  else html = 'together since 2 July 2026 — and counting ♥';
  if (cap.dataset.html !== html) { cap.innerHTML = html; cap.dataset.html = html; }
}
function initStats() { tickStats(); setInterval(tickStats, 1000); }

/* =========================================================
   FILM ROLL — swipeable polaroid stack
========================================================= */
function initStack() {
  const stack = document.getElementById('stack');
  const strip = document.getElementById('filmstrip');
  const numEl = document.getElementById('photoNum');
  const totalEl = document.getElementById('photoTotal');
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbCap = document.getElementById('lbCaption');
  if (!stack) return;
  if (totalEl) totalEl.textContent = PHOTOS.length;

  const cards = PHOTOS.map((p, i) => {
    const f = document.createElement('figure');
    f.className = 'shot';
    f.innerHTML = '<img alt="" draggable="false" loading="' + (i < 3 ? 'eager' : 'lazy') + '" />' +
      '<figcaption><h3></h3><p></p></figcaption>';
    f.querySelector('img').src = IMG(p.src);
    f.querySelector('img').alt = 'Naiyin — ' + p.title;
    f.querySelector('h3').textContent = p.title;
    f.querySelector('p').textContent = p.text;
    stack.appendChild(f);
    return f;
  });
  const thumbs = PHOTOS.map((p, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Photo ' + (i + 1) + ': ' + p.title);
    b.innerHTML = '<img alt="" loading="lazy" />';
    b.querySelector('img').src = IMG(p.src);
    b.addEventListener('click', () => go(i));
    strip.appendChild(b);
    return b;
  });

  let cur = 0;
  function layout() {
    const n = PHOTOS.length;
    cards.forEach((c, i) => {
      const pos = (i - cur + n) % n;
      c.dataset.pos = pos <= 2 ? String(pos) : 'hidden';
      c.style.transform = '';
      c.setAttribute('aria-hidden', pos === 0 ? 'false' : 'true');
    });
    thumbs.forEach((t, i) => t.classList.toggle('active', i === cur));
    if (numEl) numEl.textContent = cur + 1;
    const t = thumbs[cur];
    if (t && strip.scrollWidth > strip.clientWidth) {
      strip.scrollTo({ left: t.offsetLeft - strip.clientWidth / 2 + t.offsetWidth / 2, behavior: REDUCED ? 'auto' : 'smooth' });
    }
  }
  function go(i, dir) {
    const n = PHOTOS.length;
    const next = (i + n) % n;
    if (next === cur) return;
    const top = cards[cur];
    const d = dir || (next > cur ? 1 : -1);
    top.classList.add(d > 0 ? 'fly-left' : 'fly-right');
    const leaving = top;
    setTimeout(() => leaving.classList.remove('fly-left', 'fly-right'), 450);
    cur = next;
    layout();
  }
  document.getElementById('nextPhoto').addEventListener('click', () => go(cur + 1, 1));
  document.getElementById('prevPhoto').addEventListener('click', () => go(cur - 1, -1));
  document.addEventListener('keydown', (e) => {
    if (lb && lb.open) return;
    const r = stack.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    if (e.key === 'ArrowRight') go(cur + 1, 1);
    if (e.key === 'ArrowLeft') go(cur - 1, -1);
  });

  // drag / swipe the top card
  let startX = 0, startY = 0, dx = 0, dragging = false, moved = false;
  stack.addEventListener('pointerdown', (e) => {
    const top = cards[cur];
    if (!top.contains(e.target)) return;
    dragging = true; moved = false; dx = 0;
    startX = e.clientX; startY = e.clientY;
    top.classList.add('dragging');
    top.setPointerCapture && top.setPointerCapture(e.pointerId);
  });
  stack.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    dx = e.clientX - startX;
    if (Math.abs(dx) > 6) moved = true;
    if (Math.abs(e.clientY - startY) > Math.abs(dx) && !moved) return;
    cards[cur].style.transform = 'translateX(' + dx + 'px) rotate(' + dx / 18 + 'deg)';
  });
  function endDrag() {
    if (!dragging) return;
    dragging = false;
    const top = cards[cur];
    top.classList.remove('dragging');
    if (dx < -70) go(cur + 1, 1);
    else if (dx > 70) go(cur - 1, -1);
    else top.style.transform = '';
  }
  stack.addEventListener('pointerup', endDrag);
  stack.addEventListener('pointercancel', endDrag);

  // tap → lightbox
  stack.addEventListener('click', (e) => {
    if (moved) { moved = false; return; }
    if (!cards[cur].contains(e.target) || !lb) return;
    const p = PHOTOS[cur];
    lbImg.src = IMG(p.src);
    lbImg.alt = 'Naiyin — ' + p.title;
    lbCap.textContent = p.title;
    if (typeof lb.showModal === 'function') lb.showModal(); else lb.setAttribute('open', '');
  });
  if (lb) {
    document.getElementById('lbClose').addEventListener('click', () => lb.close());
    lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
  }
  layout();
}

/* =========================================================
   LOVE JAR
========================================================= */
function initJar() {
  const jar = document.getElementById('jar');
  const notes = document.getElementById('notes');
  const empty = document.getElementById('notesEmpty');
  const countEl = document.getElementById('noteCount');
  if (!jar || !notes) return;
  const papers = jar.querySelectorAll('.jar-glass i');
  let n = 0;
  jar.addEventListener('click', () => {
    jar.classList.remove('shake'); void jar.offsetWidth; jar.classList.add('shake');
    if (n >= NOTES.length) { Confetti.fromEl(jar, 30, 7); return; }
    const d = NOTES[n];
    if (papers[n]) papers[n].classList.add('taken');
    if (empty) empty.remove();
    const el = document.createElement('div');
    el.className = 'note';
    el.style.setProperty('--c', d.c);
    el.style.setProperty('--r', d.r + 'deg');
    el.innerHTML = '<b></b><span></span>';
    el.querySelector('b').textContent = d.t;
    el.querySelector('span').textContent = d.s;
    notes.appendChild(el);
    n++;
    if (countEl) countEl.textContent = n;
    if (n === NOTES.length) {
      jar.setAttribute('aria-label', 'The love jar is empty — all six notes are out');
      setTimeout(() => Confetti.fromEl(notes, 70, 9), 300);
    }
  });
}

/* =========================================================
   FINALE — the runaway "No"
========================================================= */
function initFinale() {
  const yes = document.getElementById('yesBtn');
  const no = document.getElementById('noBtn');
  const row = document.getElementById('answerRow');
  const answer = document.getElementById('finaleAnswer');
  const kiss = document.getElementById('kissBtn');
  const reply = document.getElementById('kissReply');
  if (!yes || !no) return;

  const NO_TEXT = ['No', 'Are you sure?', 'Really?', 'Try again 😌', 'Nope, not allowed', 'Just say yes ♥'];
  let dodges = 0;
  function dodge(e) {
    if (e) e.preventDefault();
    dodges++;
    // only ever move right/down-right of where it started, so it can never cover "Yes"
    const rr = row.getBoundingClientRect();
    const nb = no.getBoundingClientRect();
    const room = Math.max(0, rr.right - nb.right + (parseFloat(no.dataset.x) || 0) - 8);
    const x = Math.min(room, 20 + Math.random() * Math.min(200, room));
    const y = Math.random() * 70 - 20;
    no.dataset.x = x;
    no.style.transform = 'translate(' + x.toFixed(0) + 'px,' + y.toFixed(0) + 'px)';
    no.textContent = NO_TEXT[Math.min(dodges, NO_TEXT.length - 1)];
    yes.style.transform = 'scale(' + Math.min(1 + dodges * 0.12, 1.7).toFixed(2) + ')';
  }
  no.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') dodge(); });
  no.addEventListener('click', dodge);

  yes.addEventListener('click', () => {
    row.hidden = true;
    answer.hidden = false;
    Confetti.burst(window.innerWidth / 2, window.innerHeight * 0.7, 160, 14);
    setTimeout(() => Confetti.burst(window.innerWidth * 0.2, window.innerHeight * 0.8, 70, 11), 400);
    setTimeout(() => Confetti.burst(window.innerWidth * 0.8, window.innerHeight * 0.8, 70, 11), 700);
  });
  if (kiss) {
    kiss.addEventListener('click', () => {
      Confetti.fromEl(kiss, 60, 9);
      kiss.textContent = 'Kiss sent 💋';
      if (reply) reply.textContent = 'Received. Happy 6 months, my love ♥';
    });
  }
}

/* =========================================================
   INIT
========================================================= */
initOpening();
initReveals();
initStats();
initStack();
initJar();
initFinale();
