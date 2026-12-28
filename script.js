'use strict';
/* =========================================================
   Happy Birthday, Naiyin — 16 February 2027
   ========================================================= */

const BIRTHDAY = new Date(2027, 1, 16); // 16 Feb 2027, local time

/* EDIT THESE: the five capsule gifts */
const PRIZES = [
  { t: 'A whole day, your plan', d: 'Breakfast to bedtime, you choose everything. I just say yes.', c: '#ff9ccf' },
  { t: 'Dinner date, my treat', d: 'Your favourite place. Dress up or dress down — you look perfect anyway.', c: '#7eecc0' },
  { t: 'Unlimited hugs', d: 'Valid all day, every day. No expiry date. Ever.', c: '#8fd3ff' },
  { t: 'Movie night', d: 'Snacks, a blanket, and your pick of film. Zero complaints from me.', c: '#ffe066' },
  { t: 'A photo walk', d: 'You, me and a camera. I’ll take a hundred photos of you.', c: '#ff7a3d' },
];

/* Photo booth strips (files in images/web/) */
const STRIPS = [
  { imgs: ['photo-12', 'photo-7', 'photo-0', 'photo-11'], h: 'Exhibit A', p: 'The prettiest girl in every frame.', c: '#ff9ccf' },
  { imgs: ['photo-13', 'photo-14', 'photo-15', 'photo-16'], h: 'Exhibit B', p: 'Us, being completely us.', c: '#ffe066' },
  { imgs: ['photo-17', 'photo-18', 'photo-6', 'photo-1'], h: 'Exhibit C', p: 'Silly, sweet, and all mine.', c: '#8fd3ff' },
  { imgs: ['photo-5', 'photo-3', 'photo-10', 'photo-8'], h: 'Exhibit D', p: 'Every angle is my favourite.', c: '#c9b8ff' },
];

/* EDIT THESE: wishes on the finale balloons */
const WISHES = ['Joy', 'Love', 'Laughter', 'Travel', 'Health', 'Dreams', 'Peace', 'Us'];

const COLORS = ['#ff9ccf', '#ffe066', '#7eecc0', '#8fd3ff', '#ff7a3d', '#c9b8ff'];
const $ = (s) => document.querySelector(s);

/* ---------------- confetti ---------------- */
const Confetti = (() => {
  const cv = $('#confetti');
  const cx = cv.getContext('2d');
  let parts = [], raf = 0, W = 0, H = 0;
  function size() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size();
  addEventListener('resize', size);
  function piece(x, y, vx, vy, i) {
    return { x, y, vx, vy, r: Math.random() * 6, vr: (Math.random() - .5) * .3,
      w: 6 + Math.random() * 7, h: 4 + Math.random() * 5, c: COLORS[i % COLORS.length],
      life: 0, round: Math.random() < .3 };
  }
  function run() { if (!raf) raf = requestAnimationFrame(step); }
  function burst(x = W / 2, y = H / 2, n = 140) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 9;
      parts.push(piece(x, y, Math.cos(a) * v, Math.sin(a) * v - 4, i));
    }
    run();
  }
  function rain(n = 180) {
    for (let i = 0; i < n; i++) parts.push(piece(Math.random() * W, -20 - Math.random() * H * .6, (Math.random() - .5) * 2, 1 + Math.random() * 2, i));
    run();
  }
  function step() {
    cx.clearRect(0, 0, W, H);
    parts = parts.filter((p) => p.y < H + 40 && p.life < 420);
    cx.strokeStyle = '#1b1340'; cx.lineWidth = 1.5;
    for (const p of parts) {
      p.life++; p.vy += .2; p.vx *= .985; p.vy *= .985;
      p.x += p.vx; p.y += p.vy; p.r += p.vr;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c;
      if (p.round) { cx.beginPath(); cx.arc(0, 0, p.w / 2, 0, 7); cx.fill(); cx.stroke(); }
      else { cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); cx.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h); }
      cx.restore();
    }
    raf = parts.length ? requestAnimationFrame(step) : 0;
  }
  return { burst, rain };
})();

/* ---------------- music: "Happy Birthday to You" (public domain) ---------------- */
const Music = (() => {
  let ctx = null, master = null, playing = false, timer = 0;
  const N = { G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };
  const SONG = [
    ['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2],
    ['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2],
    ['G4', .75], ['G4', .25], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 2],
    ['F5', .75], ['F5', .25], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 3],
  ];
  const BEAT = .42;
  function note(f, t, d) {
    const g = ctx.createGain();
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f;
    const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 2;
    const g2 = ctx.createGain(); g2.gain.value = .25;
    o.connect(g); o2.connect(g2).connect(g); g.connect(master);
    const end = t + Math.max(.5, d * 1.6);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.5, t + .02);
    g.gain.exponentialRampToValueAtTime(.001, end);
    o.start(t); o2.start(t); o.stop(end + .05); o2.stop(end + .05);
  }
  function loop() {
    if (!playing) return;
    let t = ctx.currentTime + .08;
    for (const [n, b] of SONG) { note(N[n], t, b * BEAT); t += b * BEAT; }
    const total = SONG.reduce((s, x) => s + x[1], 0) * BEAT;
    timer = setTimeout(loop, (total + 1.4) * 1000);
  }
  function start() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    if (!ctx) ctx = new AC();
    ctx.resume();
    if (playing) return true;
    master = ctx.createGain(); master.gain.value = .22; master.connect(ctx.destination);
    playing = true; loop();
    return true;
  }
  function stop() {
    playing = false; clearTimeout(timer);
    if (master) { master.disconnect(); master = null; }
  }
  return { start, stop, get playing() { return playing; } };
})();

function setMusicUI(on) {
  const b = $('#musicBtn');
  b.setAttribute('aria-pressed', String(on));
  b.querySelector('span').textContent = on ? 'Pause the song' : 'Play birthday song';
}
function initMusic() {
  $('#musicBtn').addEventListener('click', () => {
    if (Music.playing) { Music.stop(); setMusicUI(false); }
    else if (Music.start()) setMusicUI(true);
  });
}

/* ---------------- opening: pump the balloon ---------------- */
function initOpening() {
  const b = $('#balloon'), fill = $('#pumpFill'), hint = $('#opHint'), op = $('#opening');
  const NEED = 6;
  const msgs = ['Keep going…', 'Bigger!', 'Almost there…', 'One more…', 'POP it!'];
  let n = 0;
  b.addEventListener('click', () => {
    if (n >= NEED) return;
    n++;
    b.style.setProperty('--s', (0.55 + n * 0.09).toFixed(2));
    fill.style.width = (n / NEED * 100) + '%';
    b.classList.remove('wobble'); void b.offsetWidth; b.classList.add('wobble');
    if (n < NEED) { hint.textContent = msgs[n - 1]; return; }
    setTimeout(() => {
      const r = b.querySelector('.balloon-body').getBoundingClientRect();
      b.classList.add('popped');
      Confetti.burst(r.left + r.width / 2, r.top + r.height / 2, 240);
      hint.textContent = 'Happy Birthday! 🎉';
      if (Music.start()) setMusicUI(true);
      setTimeout(() => {
        op.classList.add('gone');
        document.body.classList.remove('locked');
      }, 1000);
    }, 260);
  });
}

/* ---------------- hero: wavy letters ---------------- */
function initWave() {
  let i = 0;
  document.querySelectorAll('.wave').forEach((el) => {
    const txt = el.textContent.trim();
    el.textContent = '';
    for (const ch of txt) {
      const s = document.createElement('span');
      s.className = 'ch';
      s.style.setProperty('--i', i++);
      s.textContent = ch;
      el.appendChild(s);
    }
  });
}

/* ---------------- countdown ---------------- */
function initCountdown() {
  const d = $('#bD'), h = $('#bH'), m = $('#bM'), s = $('#bS'), cap = $('#countCaption'), box = $('#count');
  const pad = (v) => String(v).padStart(2, '0');
  let wasBefore = new Date() < BIRTHDAY;
  function tick() {
    const now = new Date();
    const dayAfter = new Date(BIRTHDAY.getFullYear(), BIRTHDAY.getMonth(), BIRTHDAY.getDate() + 1);
    if (now < BIRTHDAY) {
      let ms = BIRTHDAY - now;
      const dd = Math.floor(ms / 864e5); ms -= dd * 864e5;
      const hh = Math.floor(ms / 36e5); ms -= hh * 36e5;
      const mm = Math.floor(ms / 6e4); ms -= mm * 6e4;
      d.textContent = dd; h.textContent = pad(hh); m.textContent = pad(mm); s.textContent = pad(Math.floor(ms / 1000));
      cap.textContent = dd === 0 ? 'almost your day… ✺' : 'until your birthday ✺';
      return;
    }
    box.hidden = true;
    if (now < dayAfter) {
      cap.textContent = 'It’s your birthday TODAY! 🎉';
      if (wasBefore) { wasBefore = false; Confetti.rain(260); }
    } else {
      cap.textContent = 'Hope it was your best birthday yet ✺';
    }
  }
  tick();
  setInterval(tick, 1000);
}

/* ---------------- round 1: capsule machine ---------------- */
function initCapsules() {
  const globe = $('#globe'), crank = $('#crank'), drop = $('#dropCapsule'), left = $('#capLeft');
  const prize = $('#prize'), tag = $('#prizeTag'), title = $('#prizeTitle'), text = $('#prizeText'), list = $('#prizeList');
  for (let i = 0; i < 12; i++) {
    const c = document.createElement('span');
    c.className = 'cap';
    c.style.cssText = `--c:${COLORS[i % COLORS.length]};--r:${Math.round(Math.random() * 360)}deg;left:${8 + Math.random() * 62}%;top:${36 + Math.random() * 40}%`;
    globe.appendChild(c);
  }
  let idx = 0, turns = 0, busy = false;
  crank.addEventListener('click', () => {
    if (busy || idx >= PRIZES.length) return;
    busy = true; turns++;
    const p = PRIZES[idx];
    crank.style.transform = `rotate(${turns * 360}deg)`;
    globe.classList.remove('shake'); void globe.offsetWidth; globe.classList.add('shake');
    globe.querySelectorAll('.cap').forEach((c) => c.style.setProperty('--r', Math.round(Math.random() * 360) + 'deg'));
    const gone = globe.querySelector('.cap:last-child');
    drop.classList.remove('drop'); drop.style.setProperty('--c', p.c); void drop.offsetWidth;
    setTimeout(() => { if (gone) gone.remove(); drop.classList.add('drop'); }, 450);
    setTimeout(() => {
      idx++;
      tag.textContent = `Capsule ${idx} of ${PRIZES.length}`;
      title.textContent = p.t;
      text.textContent = p.d;
      prize.style.background = p.c;
      prize.classList.remove('pop'); void prize.offsetWidth; prize.classList.add('pop');
      const li = document.createElement('li');
      li.textContent = p.t; li.style.setProperty('--c', p.c);
      list.appendChild(li);
      left.textContent = PRIZES.length - idx;
      const r = prize.getBoundingClientRect();
      Confetti.burst(r.left + r.width / 2, r.top + 30, 70);
      busy = false;
      if (idx >= PRIZES.length) {
        crank.disabled = true;
        crank.setAttribute('aria-label', 'All capsules opened');
        setTimeout(() => { tag.textContent = 'All five are yours ✺ keep them safe'; }, 1600);
      }
    }, 1250);
  });
}

/* ---------------- round 2: photo booth ---------------- */
function initBooth() {
  const wrap = $('#strips');
  STRIPS.forEach((s, i) => {
    const el = document.createElement('div');
    el.className = 'strip';
    el.style.setProperty('--rot', (i % 2 ? 2 : -2) + 'deg');
    el.style.setProperty('--c', s.c);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'strip-inner';
    btn.setAttribute('aria-label', `Flip photo strip ${i + 1}`);
    const front = document.createElement('span');
    front.className = 'strip-front';
    s.imgs.forEach((f) => {
      const img = document.createElement('img');
      img.src = 'images/web/' + f + '.jpg';
      img.alt = 'Naiyin';
      img.loading = 'lazy';
      img.draggable = false;
      front.appendChild(img);
    });
    const stamp = document.createElement('span');
    stamp.className = 'stamp'; stamp.textContent = 'V ♥ N · 16.02.27';
    front.appendChild(stamp);
    const back = document.createElement('span');
    back.className = 'strip-back';
    const b = document.createElement('b'); b.textContent = s.h;
    const it = document.createElement('i'); it.textContent = s.p;
    const sm = document.createElement('small'); sm.textContent = 'tap to flip back';
    back.append(b, it, sm);
    btn.append(front, back);
    btn.addEventListener('click', () => el.classList.toggle('flipped'));
    el.appendChild(btn);
    wrap.appendChild(el);
  });
}

/* ---------------- round 3: card ---------------- */
function initCard() {
  const card = $('#card');
  $('#cardFront').addEventListener('click', () => {
    if (card.classList.contains('open')) return;
    card.classList.add('open');
    const r = card.getBoundingClientRect();
    Confetti.burst(r.left + r.width / 2, Math.max(60, r.top + 40), 100);
  });
}

/* ---------------- finale: release the balloons ---------------- */
function initFinale() {
  const sky = $('#sky'), btn = $('#releaseBtn'), msg = $('#finalMsg');
  const n = WISHES.length;
  let gone = 0;
  WISHES.forEach((w, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'bl';
    b.style.cssText = `--x:${((i + .5) / n * 100).toFixed(2)}%;--c:${COLORS[i % COLORS.length]};--d:${(-i * .4).toFixed(1)}s;--h:${i % 2 ? 150 : 60}px`;
    b.setAttribute('aria-label', `Release the ${w} balloon`);
    const body = document.createElement('span'); body.className = 'bl-body'; body.textContent = w;
    const str = document.createElement('span'); str.className = 'bl-str';
    b.append(body, str);
    b.addEventListener('click', () => release(b));
    sky.appendChild(b);
  });
  function release(b) {
    if (b.classList.contains('gone')) return;
    b.classList.add('gone');
    gone++;
    if (gone === n) done();
  }
  function done() {
    btn.hidden = true;
    setTimeout(() => {
      msg.hidden = false;
      Confetti.rain(240);
      if (!Music.playing && Music.start()) setMusicUI(true);
    }, 900);
  }
  btn.addEventListener('click', () => {
    [...sky.children].forEach((b, i) => setTimeout(() => release(b), i * 140));
  });
}

/* ---------------- scroll reveals ---------------- */
function initReveals() {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .12 });
  els.forEach((e) => io.observe(e));
}

initWave();
initBooth();
initOpening();
initMusic();
initCountdown();
initCapsules();
initCard();
initFinale();
initReveals();
