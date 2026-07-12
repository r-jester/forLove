// ---- Field references ----
const fields = {
  senderName:    document.getElementById('senderName'),
  herName:       document.getElementById('herName'),
  petName:       document.getElementById('petName'),
  letterDate:    document.getElementById('letterDate'),
  subject:       document.getElementById('subject'),
  requestBody:   document.getElementById('requestBody'),
  justification: document.getElementById('justification'),
  promise:       document.getElementById('promise'),
  occasion:      document.getElementById('occasion'),
};

// ---- Helpers ----
const val = (el) => el.value.trim();

function formatDate(isoString) {
  if (!isoString) return '';
  // Parse as local date to avoid timezone shifting the day.
  const [y, m, d] = isoString.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  });
}

// Fill an element, showing greyed placeholder text when the value is empty.
function fill(id, value, placeholder) {
  const el = document.getElementById(id);
  if (value) {
    el.textContent = value;
    el.classList.remove('muted-placeholder');
  } else {
    el.textContent = placeholder;
    el.classList.add('muted-placeholder');
  }
}

// ---- Build the letter preview ----
function render() {
  const senderName    = val(fields.senderName)  || 'Your Name';
  const herName       = val(fields.herName)     || 'Her Name';
  const petName       = val(fields.petName);
  const dateText      = formatDate(fields.letterDate.value);
  const subject       = val(fields.subject);
  const requestBody   = val(fields.requestBody);
  const justification = val(fields.justification);
  const promise       = val(fields.promise);
  const occasion      = val(fields.occasion);

  // Sender block (top of letter)
  fill('l-sender', val(fields.senderName), 'Your Name');

  // Date
  fill('l-date', dateText, 'Date');

  // Recipient ("For Sophie")
  fill('l-recipient', val(fields.herName) ? 'For ' + herName : '', 'For Her');

  // Subject / title line
  fill('l-subject', subject, 'A little something I want to ask you');

  // Salutation — use the nickname if given, otherwise her name
  const dearName = petName || val(fields.herName) || 'my love';
  fill('l-salutation', 'Dear ' + dearName + ',', 'Dear my love,');

  // Intro
  fill('l-intro',
    "There's something I've been wanting to ask you, so I decided to put it into words for you.",
    "There's something I've been wanting to ask you, so I decided to put it into words for you.");

  // The request
  fill('l-request',
    requestBody,
    'Say exactly what you would love from her.');

  // Why it matters
  fill('l-justification',
    justification,
    'Share what is in your heart and why this means so much to you.');

  // Optional details (promise + when)
  const details = [];
  if (promise)  details.push(promise);
  if (occasion) details.push('If you say yes, I was hoping for ' + occasion + '.');
  const detailsEl = document.getElementById('l-details');
  if (details.length) {
    detailsEl.textContent = details.join(' ');
    detailsEl.classList.remove('muted-placeholder');
    detailsEl.style.display = '';
  } else {
    detailsEl.style.display = 'none';
  }

  // Closing
  fill('l-closing',
    "No pressure at all — I just wanted you to know how I feel. Whatever you say, I'm the luckiest person just to have you. I can't wait to hear what you think.",
    "No pressure at all — I just wanted you to know how I feel.");

  // Signature
  fill('l-signature', senderName, 'Your Name');
}

// ---- Plain-text version (for copy / download) ----
function buildPlainText() {
  const parts = [
    'l-sender', 'l-date', 'l-recipient', 'l-subject',
    'l-salutation', 'l-intro', 'l-request', 'l-justification',
    'l-details', 'l-closing',
  ].map((id) => {
    const el = document.getElementById(id);
    if (el.style.display === 'none') return '';
    return el.textContent;
  }).filter(Boolean);

  parts.push('\nWith all my love,');
  parts.push(document.getElementById('l-signature').textContent);
  return parts.join('\n\n');
}

// ---- Status message ----
let statusTimer;
function flash(message) {
  const status = document.getElementById('status');
  status.textContent = message;
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => { status.textContent = ''; }, 2500);
}

// ---- Actions ----
document.getElementById('copyBtn').addEventListener('click', async () => {
  const text = buildPlainText();
  try {
    await navigator.clipboard.writeText(text);
    flash('Letter copied to clipboard.');
  } catch {
    // Fallback for browsers without clipboard permission.
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    flash('Letter copied to clipboard.');
  }
});

document.getElementById('downloadBtn').addEventListener('click', () => {
  const blob = new Blob([buildPlainText()], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'a-letter-for-you.txt';
  a.click();
  URL.revokeObjectURL(url);
  flash('Downloaded a-letter-for-you.txt');
});

document.getElementById('printBtn').addEventListener('click', () => window.print());

document.getElementById('resetBtn').addEventListener('click', () => {
  Object.values(fields).forEach((el) => { el.value = ''; });
  setToday();
  render();
  flash('Cleared.');
});

// ---- Sample data ----
document.getElementById('sampleBtn').addEventListener('click', () => {
  fields.senderName.value    = 'Alex';
  fields.herName.value       = 'Sophie';
  fields.petName.value       = 'my love';
  fields.subject.value       = 'A weekend getaway, just the two of us';
  fields.requestBody.value   = "I'd love for us to run away together this weekend — no phones, no plans, just you and me somewhere by the sea.";
  fields.justification.value = "Lately life has been so busy that I miss having you all to myself. I want time where it's just us, laughing about nothing and watching the sunset together.";
  fields.promise.value       = "I'll take care of everything — the drive, the food, the playlist. All you have to do is show up and be you.";
  fields.occasion.value      = 'this Saturday';
  setToday();
  render();
  flash('Sample letter loaded.');
});

// ---- Init ----
function setToday() {
  const now = new Date();
  const iso = now.getFullYear() + '-' +
    String(now.getMonth() + 1).padStart(2, '0') + '-' +
    String(now.getDate()).padStart(2, '0');
  fields.letterDate.value = iso;
}

Object.values(fields).forEach((el) => {
  el.addEventListener('input', render);
});

setToday();
render();
