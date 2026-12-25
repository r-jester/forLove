/* =========================================================
   A WINTER NIGHT FOR NAIYIN — Christmas 2026
   Interactive winter storybook by Virak for Naiyin
   ========================================================= */
document.documentElement.classList.add('js');

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const COUPON_STORAGE_KEY = 'naiyin-xmas-coupons-2026';

function pad(n) { return String(n).padStart(2, '0'); }

/* =========================================================
   SPARKLE BURSTS
   ========================================================= */
const SPARKS = ['✦', '❄', '♥', '✨', '✧'];

function spawnBurst(x, y, count = 10, opts = {}) {
  if (REDUCED) return;
  const spread = opts.spread || 180;
  const up = opts.up || 130;
  const base = opts.size || 16;
  for (let i = 0; i < count; i++) {
    const s = document.createElement('span');
    s.className = 'burst';
    s.textContent = SPARKS[(Math.random() * SPARKS.length) | 0];
    s.style.left = x + 'px';
    s.style.top = y + 'px';
    s.style.color = ['#f8d37c', '#ffffff', '#f6a4bd', '#9fd8ff', '#89f0d0'][(Math.random() * 5) | 0];
    s.style.setProperty('--tx', ((Math.random() - 0.5) * spread).toFixed(0) + 'px');
    s.style.setProperty('--ty', (-36 - Math.random() * up).toFixed(0) + 'px');
    s.style.setProperty('--rot', ((Math.random() - 0.5) * 110).toFixed(0) + 'deg');
    s.style.setProperty('--s', (0.7 + Math.random() * 0.7).toFixed(2));
    s.style.fontSize = (base + Math.random() * 12).toFixed(0) + 'px';
    s.style.animationDelay = (Math.random() * 0.14).toFixed(2) + 's';
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 1500);
  }
}

function burstFromEl(el, count, opts) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  spawnBurst(r.left + r.width / 2, r.top + r.height / 2, count, opts);
}

/* =========================================================
   MUSIC BOX — gentle synthesized "Jingle Bells" + chimes
   ========================================================= */
const Music = (() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  const btn = document.getElementById('musicBtn');
  const N = {
    G3: 196, C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392,
    A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99,
  };
  const SONG = [
    ['E4',1],['E4',1],['E4',2], ['E4',1],['E4',1],['E4',2],
    ['E4',1],['G4',1],['C4',1.5],['D4',0.5], ['E4',4],
    ['F4',1],['F4',1],['F4',1.5],['F4',0.5], ['F4',1],['E4',1],['E4',1],['E4',0.5],['E4',0.5],
    ['E4',1],['D4',1],['D4',1],['E4',1], ['D4',2],['G4',2],
    ['E4',1],['E4',1],['E4',2], ['E4',1],['E4',1],['E4',2],
    ['E4',1],['G4',1],['C4',1.5],['D4',0.5], ['E4',4],
    ['F4',1],['F4',1],['F4',1.5],['F4',0.5], ['F4',1],['E4',1],['E4',1],['E4',0.5],['E4',0.5],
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
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(out || master);
    [[1, 1], [2, 0.28], [3.01, 0.1]].forEach(([mult, amp]) => {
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
    while (nextTime < ctx.currentTime + 0.26) {
      const [note, beats] = SONG[idx];
      bell(N[note] * 2, nextTime, Math.max(0.6, beats * BEAT * 1.6), 0.2);
      if (Math.abs(beatPos % 4) < 0.001) {
        const bar = Math.floor(beatPos / 4) % BASS.length;
        bell(N[BASS[bar]] / 2, nextTime, 1.5, 0.11);
      }
      nextTime += beats * BEAT;
      beatPos += beats;
      idx++;
      if (idx >= SONG.length) { idx = 0; beatPos = 0; nextTime += BEAT * 2; }
    }
  }

  function syncBtn() {
    if (!btn) return;
    btn.classList.toggle('is-playing', playing);
    btn.setAttribute('aria-pressed', String(playing));
    btn.setAttribute('aria-label', playing ? 'Pause Christmas music' : 'Play Christmas music');
    const txt = btn.querySelector('.music-text');
    if (txt) txt.textContent = playing ? 'Pause' : 'Music';
  }

  function start() {
    if (playing || !ensure()) return;
    playing = true;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.45, ctx.currentTime + 1.1);
    nextTime = ctx.currentTime + 0.15;
    schedule();
    timer = setInterval(schedule, 90);
    syncBtn();
  }

  function stop() {
    if (!playing) return;
    playing = false;
    clearInterval(timer);
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
    syncBtn();
  }

  function fx(notes, gap) {
    if (!ensure()) return;
    const out = ctx.createGain();
    out.gain.value = 0.45;
    out.connect(ctx.destination);
    notes.forEach((n, i) => bell(N[n] * 2, ctx.currentTime + 0.02 + i * gap, 1.1, 0.16, out));
  }
  const SCALE = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5'];
  function chime(i) { fx([SCALE[i % SCALE.length]], 0); }
  function sparkle() { fx(['C4', 'E4', 'G4', 'C5', 'E5', 'G5'], 0.065); }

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
   FIREWORKS
   ========================================================= */
const Fireworks = (() => {
  const canvas = document.getElementById('fireworks');
  const ctx = canvas && canvas.getContext('2d');
  const COLORS = ['#f8d37c', '#f6a4bd', '#9fd8ff', '#89f0d0', '#ffffff', '#ffd07d'];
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
    const n = 50;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.18;
      const sp = 1.5 + Math.random() * 3.4;
      parts.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 1,
        decay: 0.011 + Math.random() * 0.012,
        color: Math.random() > 0.78 ? '#ffffff' : color,
        r: 1.4 + Math.random() * 1.8,
      });
    }
  }
  function frame() {
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    parts = parts.filter((p) => p.life > 0);
    for (const p of parts) {
      p.vx *= 0.985;
      p.vy = p.vy * 0.985 + 0.036;
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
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
        burst(w * (0.14 + Math.random() * 0.72), h * (0.14 + Math.random() * 0.38));
        if (!raf) raf = requestAnimationFrame(frame);
      }, i * 360);
    }
  }
  window.addEventListener('resize', () => { if (raf) size(); }, { passive: true });
  return { show };
})();

/* =========================================================
   FALLING SNOW CANVAS
   ========================================================= */
function initSnow() {
  const canvas = document.getElementById('snow');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0, h = 0, flakes = [], raf = null, last = 0;

  function makeFlake(init) {
    const gold = Math.random() > 0.84;
    return {
      x: Math.random() * w,
      y: init ? Math.random() * h : -12,
      r: gold ? 1.0 + Math.random() * 1.5 : 0.9 + Math.random() * 2.1,
      vy: 0.28 + Math.random() * 0.65,
      drift: (Math.random() - 0.5) * 0.24,
      phase: Math.random() * Math.PI * 2,
      sway: 0.35 + Math.random() * 0.55,
      alpha: gold ? 0.45 + Math.random() * 0.4 : 0.35 + Math.random() * 0.48,
      gold,
    };
  }
  function resize() {
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = Math.round(w * DPR); canvas.height = Math.round(h * DPR);
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const count = Math.round(Math.min(88, Math.max(32, (w * h) / 19000)));
    flakes = Array.from({ length: count }, () => makeFlake(true));
    if (REDUCED) draw(0);
  }
  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      const x = f.x + Math.sin(t * 0.0011 * f.sway + f.phase) * 14;
      ctx.globalAlpha = f.alpha;
      ctx.fillStyle = f.gold ? '#f8d37c' : '#eef5ff';
      ctx.beginPath();
      ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function frame(t) {
    const dt = Math.min(50, t - last || 16);
    last = t;
    for (const f of flakes) {
      f.y += f.vy * dt * 0.058;
      f.x += f.drift * dt * 0.058;
      if (f.y > h + 14) { f.y = -12; f.x = Math.random() * w; }
      if (f.x < -16) f.x = w + 10;
      if (f.x > w + 16) f.x = -10;
    }
    draw(t);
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
   HERO TWINKLING STARS
   ========================================================= */
function initHeroStars() {
  const wrap = document.querySelector('.hero-stars');
  if (!wrap) return;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 42; i++) {
    const s = document.createElement('i');
    const sz = (1.2 + Math.random() * 2.2).toFixed(1);
    s.style.width = sz + 'px';
    s.style.height = sz + 'px';
    s.style.left = (Math.random() * 100).toFixed(2) + '%';
    s.style.top = (Math.random() * 72).toFixed(2) + '%';
    s.style.setProperty('--d', (2.2 + Math.random() * 3.4).toFixed(2) + 's');
    s.style.setProperty('--dl', (Math.random() * 3).toFixed(2) + 's');
    frag.appendChild(s);
  }
  wrap.appendChild(frag);
}

/* =========================================================
   OPENING — SEALED VELVET ENVELOPE (+ replay)
   ========================================================= */
function initOpening() {
  const opening = document.getElementById('opening');
  const env = document.getElementById('envelope');
  const seal = document.getElementById('sealBtn');
  const replay = document.getElementById('replayEnvelopeBtn');
  if (!opening || !env || !seal) {
    document.body.classList.remove('locked');
    return;
  }

  let busy = false;
  function openEnvelope() {
    if (busy) return;
    busy = true;
    env.classList.add('is-open');
    Music.sparkle();
    setTimeout(() => Music.start(), 260);
    burstFromEl(seal, 22, { spread: 300, up: 220, size: 18 });
    setTimeout(() => opening.classList.add('leaving'), REDUCED ? 20 : 880);
    setTimeout(() => {
      document.body.classList.remove('locked');
      busy = false;
    }, REDUCED ? 50 : 1580);
  }

  function reopen() {
    window.scrollTo({ top: 0, behavior: 'auto' });
    env.classList.remove('is-open');
    opening.classList.remove('leaving');
    document.body.classList.add('locked');
    busy = false;
  }

  seal.addEventListener('click', openEnvelope);
  env.addEventListener('click', (e) => {
    if (!e.target.closest('#sealBtn')) openEnvelope();
  });
  if (replay) replay.addEventListener('click', reopen);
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
  }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
  els.forEach((el) => io.observe(el));
}

/* =========================================================
   COUNTDOWN (switches cleanly to "It's Christmas Day")
   ========================================================= */
function initCountdown() {
  const box = document.getElementById('countdown');
  const pill = document.getElementById('todayPill');
  const d = document.getElementById('cDays');
  const h = document.getElementById('cHours');
  const m = document.getElementById('cMins');
  const s = document.getElementById('cSecs');
  if (!box || !d) return;

  function tick() {
    const now = new Date();
    const year = now.getFullYear();
    const isXmas = now.getMonth() === 11 && now.getDate() === 25;
    if (isXmas) {
      box.hidden = true;
      if (pill) pill.hidden = false;
      return;
    }
    const target = now >= new Date(year, 11, 26)
      ? new Date(year + 1, 11, 25)
      : new Date(year, 11, 25);
    const ms = Math.max(0, target - now);
    box.hidden = false;
    if (pill) pill.hidden = true;
    d.textContent = String(Math.floor(ms / 86400000));
    h.textContent = pad(Math.floor(ms / 3600000) % 24);
    m.textContent = pad(Math.floor(ms / 60000) % 60);
    s.textContent = pad(Math.floor(ms / 1000) % 60);
  }
  tick();
  setInterval(tick, 1000);
}

/* =========================================================
   CHAPTER I — WIPE THE FROSTY WINDOW
   ========================================================= */
function initFrost() {
  const glass = document.getElementById('frostGlass');
  const canvas = document.getElementById('frostCanvas');
  const pctEl = document.getElementById('frostPct');
  const meltBtn = document.getElementById('frostMelt');
  if (!glass || !canvas) return;

  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;

  let w = 0, h = 0, wiping = false, melted = false, lastCheck = 0;

  function paintFrost() {
    const r = glass.getBoundingClientRect();
    w = Math.max(240, Math.round(r.width));
    h = Math.max(180, Math.round(r.height));
    canvas.width = w;
    canvas.height = h;
    ctx.globalCompositeOperation = 'source-over';

    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#c8e4f7');
    g.addColorStop(0.5, '#deeffa');
    g.addColorStop(1, '#b8d7ef');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Subtle crystalline grain
    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.48)' : 'rgba(130,175,215,0.22)';
      const sz = 1 + Math.random() * 2.4;
      ctx.fillRect(Math.random() * w, Math.random() * h, sz, sz);
    }

    // Soft etched snowflake hints
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 1.4;
    [[0.22, 0.28, 22], [0.76, 0.26, 18], [0.28, 0.74, 16], [0.78, 0.72, 24]].forEach(([px, py, rad]) => {
      const cx = w * px, cy = h * py;
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
        ctx.stroke();
      }
    });

    // Soft prompt word inside frost
    ctx.fillStyle = 'rgba(54, 88, 128, 0.48)';
    ctx.font = '600 13px "Outfit", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WIPE ME ❄', w * 0.25, h * 0.75 + 5); // lower-left pane, clear of the window bars
  }

  function melt() {
    if (melted) return;
    melted = true;
    canvas.classList.add('is-melted');
    if (pctEl) pctEl.textContent = '100';
    Music.sparkle();
    burstFromEl(glass, 16, { spread: 240, up: 160, size: 16 });
  }

  function checkProgress() {
    if (melted) return;
    const now = Date.now();
    if (now - lastCheck < 180) return;
    lastCheck = now;
    try {
      const data = ctx.getImageData(0, 0, w, h).data;
      let clear = 0, total = 0;
      for (let i = 3; i < data.length; i += 64) {
        total++;
        if (data[i] < 40) clear++;
      }
      const pct = Math.min(100, Math.round((clear / Math.max(1, total)) * 100));
      if (pctEl) pctEl.textContent = String(pct);
      if (pct >= 62) melt();
    } catch (err) {}
  }

  function eraseAt(clientX, clientY) {
    if (melted) return;
    const r = canvas.getBoundingClientRect();
    const x = ((clientX - r.left) / r.width) * w;
    const y = ((clientY - r.top) / r.height) * h;
    ctx.globalCompositeOperation = 'destination-out';
    const rg = ctx.createRadialGradient(x, y, 8, x, y, 36);
    rg.addColorStop(0, 'rgba(0,0,0,1)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(x, y, 36, 0, Math.PI * 2);
    ctx.fill();
    checkProgress();
  }

  canvas.addEventListener('pointerdown', (e) => {
    wiping = true;
    eraseAt(e.clientX, e.clientY);
  });
  window.addEventListener('pointermove', (e) => {
    if (wiping) eraseAt(e.clientX, e.clientY);
  });
  window.addEventListener('pointerup', () => { wiping = false; });
  window.addEventListener('pointercancel', () => { wiping = false; });

  if (meltBtn) meltBtn.addEventListener('click', melt);
  paintFrost();
}

/* =========================================================
   CHAPTER II — CATCH 8 SNOWFLAKES
   ========================================================= */
const CATCH_REASONS = [
  'Your warm smile',
  'Your kind heart',
  'Your sweet laugh',
  'Your cozy hugs',
  'How you care',
  'Your gentle voice',
  'Every tiny moment',
  'Simply being you',
];

function initCatch() {
  const field = document.getElementById('catchField');
  const startBtn = document.getElementById('catchStart');
  const countEl = document.getElementById('catchCount');
  const fillEl = document.getElementById('catchFill');
  const listEl = document.getElementById('reasonList');
  const doneEl = document.getElementById('catchDone');
  if (!field || !startBtn) return;

  let caught = 0, active = false, spawned = 0, timers = [];

  function spawnFlake() {
    if (!active || caught >= CATCH_REASONS.length) return;
    const reasonIdx = spawned % CATCH_REASONS.length;
    spawned++;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'flake-btn';
    btn.textContent = '❄';
    btn.setAttribute('aria-label', 'Catch snowflake');
    const left = 12 + Math.random() * 76;
    const startY = -12;
    btn.style.left = left.toFixed(1) + '%';
    btn.style.top = startY + '%';
    field.appendChild(btn);

    let y = startY;
    let driftPhase = Math.random() * Math.PI * 2;
    let done = false;
    const speed = 0.24 + Math.random() * 0.14;

    function tick() {
      if (done || !active) return;
      y += speed;
      driftPhase += 0.035;
      btn.style.top = y.toFixed(1) + '%';
      btn.style.left = (left + Math.sin(driftPhase) * 4).toFixed(1) + '%';
      if (y > 112) {
        btn.remove();
        done = true;
        if (caught < CATCH_REASONS.length) spawnFlake();
      } else {
        requestAnimationFrame(tick);
      }
    }
    requestAnimationFrame(tick);

    btn.addEventListener('click', () => {
      if (done) return;
      done = true;
      btn.classList.add('is-caught');
      setTimeout(() => btn.remove(), 260);

      const reason = CATCH_REASONS[caught];
      caught++;
      if (countEl) countEl.textContent = String(caught);
      if (fillEl) fillEl.style.width = ((caught / CATCH_REASONS.length) * 100).toFixed(1) + '%';
      if (listEl && reason) {
        const li = document.createElement('li');
        li.textContent = reason;
        listEl.appendChild(li);
      }
      Music.chime(caught - 1);
      burstFromEl(btn, 7, { spread: 130, up: 100, size: 14 });

      if (caught >= CATCH_REASONS.length) {
        active = false;
        timers.forEach(clearInterval);
        field.querySelectorAll('.flake-btn').forEach((f) => f.remove());
        if (doneEl) doneEl.hidden = false;
        Music.sparkle();
        burstFromEl(field, 18, { spread: 300, up: 180, size: 18 });
      } else {
        spawnFlake();
      }
    });
  }

  startBtn.addEventListener('click', () => {
    if (active) return;
    active = true;
    startBtn.hidden = true;
    spawnFlake();
    setTimeout(spawnFlake, 650);
    setTimeout(spawnFlake, 1300);
  });
}

/* =========================================================
   CHAPTER III — TURN ON THE FAIRY LIGHTS
   ========================================================= */
const BULB_DATA = [
  { drop: -18, c: '#ffd97d', c2: '#f59e0b', glow: 'rgba(255,217,125,0.45)', msg: 'First spark — just like meeting you.' },
  { drop: 18,  c: '#f6a4bd', c2: '#e14b76', glow: 'rgba(246,164,189,0.45)', msg: 'Soft and bright, like your laugh.' },
  { drop: 30,  c: '#9fd8ff', c2: '#38bdf8', glow: 'rgba(159,216,255,0.45)', msg: 'Calm and safe, like your hug.' },
  { drop: 6,   c: '#89f0d0', c2: '#10b981', glow: 'rgba(137,240,208,0.45)', msg: 'Fresh hope for every new year.' },
  { drop: -14, c: '#ffe8a8', c2: '#eab308', glow: 'rgba(255,232,168,0.45)', msg: 'Warm nights with my favorite person.' },
  { drop: 12,  c: '#f9b4c9', c2: '#db2777', glow: 'rgba(249,180,201,0.45)', msg: 'Every kiss stays with me.' },
  { drop: -4,  c: '#fff7d6', c2: '#f59e0b', glow: 'rgba(255,247,214,0.52)', msg: 'All lit — you glow brighter than them all. ✨' },
];

function initFairyLights() {
  const wrap = document.getElementById('bulbs');
  const card = wrap && wrap.closest('.lights-card');
  const msgEl = document.getElementById('lightsMsg');
  if (!wrap) return;

  let lit = 0;
  BULB_DATA.forEach((b, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bulb';
    btn.style.setProperty('--drop', b.drop + 'px');
    btn.style.setProperty('--bc', b.c);
    btn.style.setProperty('--bc2', b.c2);
    btn.style.setProperty('--bglow', b.glow);
    btn.setAttribute('aria-pressed', 'false');
    btn.setAttribute('aria-label', 'Turn on light ' + (i + 1));
    btn.innerHTML = '<span class="bulb-cap" aria-hidden="true"></span><span class="bulb-glass" aria-hidden="true"></span>';

    btn.addEventListener('click', () => {
      if (!btn.classList.contains('is-lit')) {
        btn.classList.add('is-lit');
        btn.setAttribute('aria-pressed', 'true');
        lit++;
        Music.chime(i);
        burstFromEl(btn, 6, { spread: 120, up: 90, size: 13 });
      } else {
        Music.chime(i);
      }
      if (msgEl) msgEl.textContent = lit === BULB_DATA.length ? BULB_DATA[6].msg : b.msg;
      if (lit === BULB_DATA.length && card && !card.classList.contains('all-lit')) {
        card.classList.add('all-lit');
        Music.sparkle();
        burstFromEl(card, 16, { spread: 300, up: 180, size: 16 });
      }
    });
    wrap.appendChild(btn);
  });
}

/* =========================================================
   CHAPTER IV — CHRISTMAS COUPONS (saved in localStorage)
   ========================================================= */
function initCoupons() {
  const cards = Array.from(document.querySelectorAll('#couponList .coupon'));
  const doneEl = document.getElementById('couponsDone');
  if (!cards.length) return;

  let saved = [];
  try {
    const raw = localStorage.getItem(COUPON_STORAGE_KEY);
    if (raw) saved = JSON.parse(raw);
    if (!Array.isArray(saved)) saved = [];
  } catch (err) { saved = []; }

  function syncDone() {
    if (!doneEl) return;
    const all = cards.every((c) => c.classList.contains('is-claimed'));
    doneEl.hidden = !all;
  }

  cards.forEach((card) => {
    const id = card.dataset.id;
    const btn = card.querySelector('.coupon-claim');
    if (id && saved.includes(id)) card.classList.add('is-claimed');
    if (btn) {
      btn.addEventListener('click', () => {
        if (card.classList.contains('is-claimed')) return;
        card.classList.add('is-claimed');
        if (id && !saved.includes(id)) {
          saved.push(id);
          try { localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(saved)); } catch (err) {}
        }
        Music.chime(5);
        burstFromEl(card, 12, { spread: 200, up: 140, size: 16 });
        syncDone();
      });
    }
  });
  syncDone();
}

/* =========================================================
   FINALE — PRESS & HOLD HEART
   ========================================================= */
function initHoldHeart() {
  const btn = document.getElementById('holdHeart');
  const ring = document.getElementById('holdRing');
  const hint = document.getElementById('holdHint');
  const letter = document.getElementById('loveLetter');
  const replay = document.getElementById('replayBtn');
  if (!btn || !ring) return;

  const CIRC = 2 * Math.PI * 54;
  let holding = false, done = false, progress = 0, raf = null, last = 0;

  function setRing(p) {
    ring.style.strokeDashoffset = (CIRC * (1 - p)).toFixed(2);
  }

  function complete() {
    done = true;
    holding = false;
    progress = 1;
    setRing(1);
    btn.classList.remove('is-holding');
    if (hint) hint.textContent = 'sent with all my love ♥';
    if (letter) letter.hidden = false;
    Music.sparkle();
    burstFromEl(btn, 28, { spread: 420, up: 280, size: 22 });
    Fireworks.show(9);
  }

  function step(t) {
    if (done) return;
    if (last === null) last = t;
    // real elapsed time (capped at 250ms so a tab switch can't jump it) — keeps the
    // hold at ~1.15s even on slow phones where frames take longer than 60ms
    const dt = Math.max(0, Math.min(250, t - last));
    last = t;
    if (holding) {
      progress = Math.min(1, progress + dt / 1150);
      if (hint) hint.textContent = progress > 0.6 ? 'almost there…' : 'keep holding…';
      if (progress >= 1) { complete(); return; }
    } else {
      progress = Math.max(0, progress - dt / 500);
      if (progress === 0 && hint) hint.textContent = 'hold…';
    }
    setRing(progress);
    if (holding || progress > 0) raf = requestAnimationFrame(step);
    else raf = null;
  }

  function startHold(e) {
    if (done) { Fireworks.show(4); return; }
    if (e && e.cancelable) e.preventDefault();
    holding = true;
    btn.classList.add('is-holding');
    last = null;
    if (!raf) raf = requestAnimationFrame(step);
  }
  function endHold() {
    if (done) return;
    holding = false;
    btn.classList.remove('is-holding');
  }

  btn.addEventListener('pointerdown', startHold);
  window.addEventListener('pointerup', endHold);
  window.addEventListener('pointercancel', endHold);
  btn.addEventListener('keydown', (e) => {
    if ((e.key === ' ' || e.key === 'Enter') && !holding) startHold(e);
  });
  btn.addEventListener('keyup', (e) => {
    if (e.key === ' ' || e.key === 'Enter') endHold();
  });

  if (replay) {
    replay.addEventListener('click', () => {
      Music.sparkle();
      Fireworks.show(7);
    });
  }
}

/* =========================================================
   CHAPTER RAIL
   ========================================================= */
function initRail() {
  const rail = document.getElementById('chapterRail');
  if (!rail) return;
  const items = [
    ['hero', 'Start'],
    ['frost', 'Frost'],
    ['catch', 'Catch'],
    ['lights', 'Lights'],
    ['coupons', 'Coupons'],
    ['finale', 'Heart'],
  ];
  const buttons = items.map(([id, label]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Go to ' + label);
    b.innerHTML = '<span class="rail-lbl">' + label + '</span>';
    b.addEventListener('click', () => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
    });
    rail.appendChild(b);
    return { id, b };
  });

  let ticking = false;
  function update() {
    const y = window.scrollY + window.innerHeight * 0.36;
    let active = 0;
    buttons.forEach(({ id }, i) => {
      const el = document.getElementById(id);
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      if (top <= y) active = i;
    });
    buttons.forEach(({ b }, i) => b.classList.toggle('active', i === active));
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
}

/* =========================================================
   INIT
   ========================================================= */
initHeroStars();
initSnow();
initOpening();
initReveals();
initCountdown();
initFrost();
initCatch();
initFairyLights();
initCoupons();
initHoldHeart();
initRail();
