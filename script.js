// ---------------------------------------------------------------------------
// Settings. This is the only part you need to touch before launch.
// ---------------------------------------------------------------------------
const CONFIG = {
  appStoreUrl: '',            // the App Store link, once the app is live
  zipUrl: '',                 // e.g. 'downloads/MetaScrub.zip'
  donation: {
    enabled: false,           // true shows the donation step before the .zip (needs the tag below)
    revolutTag: '',           // without the @
    suggested: '$5',
  },
};

{
const $ = s => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const icon = id => `<svg class="ico" aria-hidden="true"><use href="#i-${id}"/></svg>`;

// --- Content ---------------------------------------------------------------
// id, title, witty line, sample data, removed by default, the app's own description
const CATEGORIES = [
  ['location', 'Location', 'Nobody needs directions to your house.', '48.8584° N, 2.2945° E, Paris', 1, 'GPS coordinates, altitude and direction, plus city, region and country fields.'],
  ['camera', 'Camera and lens', 'Serial numbers are for warranties.', 'Body no. 4021187, 35 mm, f/1.8', 1, "Make, model, serial numbers, lens, exposure settings and the camera maker's private notes."],
  ['dates', 'Dates and times', '“Just got here!” Posted Thursday. Shot Monday.', 'Monday, 03:12, GMT+2', 0, 'When the photo or video was shot, created and last modified, including time zones.'],
  ['history', 'Software and edit history', '#nofilter. Sure.', 'Photoshop, saved 43 times', 1, 'Which apps touched the file, Photoshop and Lightroom edit history, document IDs and develop settings.'],
  ['generator', 'AI prompts and settings', 'What you typed stays between you and the machine.', 'PNG prompt: “me, but taller”', 1, 'Prompts, seeds and node workflows that image generators write into PNG files.'],
  ['credentials', 'Content Credentials (C2PA)', 'The signed paper trail. Off by default, for good reason.', 'Signed provenance record', 0, 'Signed provenance records from Adobe, OpenAI, Google, cameras and other tools, plus AI source labels.'],
  ['author', 'Author and copyright', 'Take the credit, or take it out.', '© You, plus your phone number', 0, 'Photographer, creator, copyright notice, credit line and contact details.'],
  ['descriptions', 'Titles, captions and keywords', 'final_FINAL_v7 was never meant for the public.', 'Keywords: client, difficult', 0, 'Titles, descriptions, captions, comments, keywords and star ratings.'],
  ['thumbnails', 'Thumbnails and previews', 'You cropped your ex out. The thumbnail may disagree.', 'Preview image, uncropped', 1, 'Small embedded preview images and video cover art.'],
  ['color', 'Color profile', 'Harmless, and good for your colors. Remove it only if you mean it.', 'ICC profile: Adobe RGB', 0, 'The ICC profile, for example sRGB or Adobe RGB.'],
  ['everything', 'Everything else', 'The junk drawer. Every file has one.', 'Unlabeled blocks from cameras and apps', 1, 'Any metadata not covered above.'],
];
const FORMATS = [
  ['JPEG', 'The one everybody sends. Also the one that tells everybody.'],
  ['PNG', 'Looks innocent. Often carries the whole AI prompt.'],
  ['TIFF', 'Big file, long memory. Data inside Photoshop layers stays put.'],
  ['PSD', 'We clean the file, not the layers. The report tells you so.'],
  ['PSB', 'A PSD that kept eating. Same rules: file yes, layers no.'],
  ['HEIC', 'Your iPhone’s favorite. It remembers where you were.'],
  ['WebP', 'Small file, big mouth.'],
  ['MP4', 'New label, same film. Never re-encoded.'],
  ['MOV', 'Picture and sound stay exactly as they were.'],
  ['M4V', 'An MP4 in an Apple turtleneck. Cleaned all the same.'],
  ['3GP', 'Greetings from 2006. We still pick up.'],
];

// --- Sparkles ----------------------------------------------------------------
const dust = $('#dust'), dctx = dust.getContext('2d');
const hero = $('.hero'), sec = $('#secrets'), sctx = sec.getContext('2d');
const bits = [];
let words = [], heroOn = true, frame = 0, last = 0;
const pointer = { x: -999, y: -999 };

function fit(canvas, ctx) {
  const r = Math.min(devicePixelRatio || 1, 2);
  canvas.width = canvas.clientWidth * r;
  canvas.height = canvas.clientHeight * r;
  ctx.setTransform(r, 0, 0, r, 0, 0);
}
function sparkle(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.quadraticCurveTo(x, y, x + s, y);
  ctx.quadraticCurveTo(x, y, x, y + s);
  ctx.quadraticCurveTo(x, y, x - s, y);
  ctx.quadraticCurveTo(x, y, x, y - s);
  ctx.fill();
}
function burst(x, y, n, spread = 40) {
  if (still) return;
  for (let i = 0; i < n && bits.length < 220; i++) {
    bits.push({ x: x + (Math.random() - .5) * spread, y: y + (Math.random() - .5) * 14,
      vx: (Math.random() - .5) * 70, vy: (Math.random() - .6) * 70,
      s: 3 + Math.random() * 7, t: 0, life: .5 + Math.random() * .7,
      c: ['#fff', '#fff', '#FF9AD3', '#54E0FF'][Math.random() * 4 | 0] });
  }
  wake();
}

// --- Floating secrets: hidden data drifting around the hero. The cursor scrubs it off.
const SECRETS = ['48.8584° N', 'f/1.8', 'ISO 3200', 'Serial 4021187', 'Edited 43 times', 'seed 881204', '2.2945° E', 'GMT+2', '03:12 AM',
  'Altitude 35 m', '35 mm', '1/250 s', 'Keywords: ex', 'Rating: 2 stars', 'Artist: you', 'steps: 30', 'Flash: fired', 'Adobe RGB', 'Phone: 555 0142', 'Take 17'];

function placeWords() {
  fit(sec, sctx);
  const box = hero.getBoundingClientRect();
  const blocks = [...document.querySelectorAll('.copy > *, .mac')].map(el => {
    const r = el.getBoundingClientRect();
    return [r.left - 24, r.top - box.top - 18, r.right + 24, r.bottom - box.top + 18];
  });
  words = [];
  SECRETS.forEach((text, i) => {
    const size = 14 + (i % 3) * 3;
    sctx.font = `600 ${size}px ui-rounded, -apple-system, system-ui, sans-serif`;
    const w = sctx.measureText(text).width;
    for (let k = 0; k < 60; k++) {
      const x = 14 + Math.random() * (box.width - w - 28), y = 20 + Math.random() * (box.height - 60);
      const me = [x - 14, y - size - 12, x + w + 14, y + 16];
      if (blocks.some(b => me[0] < b[2] && me[2] > b[0] && me[1] < b[3] && me[3] > b[1])) continue;
      words.push({ text, size, w, x, y, p: Math.random() * 6.3, a: 1, gone: 0 });
      blocks.push(me);
      break;
    }
  });
  if (still) drawWords(0, 0);
}
function drawWords(now, dt) {
  const box = hero.getBoundingClientRect();
  sctx.clearRect(0, 0, box.width, box.height);
  const mx = pointer.x - box.left, my = pointer.y - box.top;
  for (const o of words) {
    const x = o.x + Math.sin(now / 2600 + o.p) * 8, y = o.y + Math.cos(now / 3100 + o.p) * 8;
    if (o.gone > 0) {
      o.gone -= dt;
      if (o.gone <= 0) o.a = 0;
      continue;
    }
    o.a = Math.min(1, o.a + dt * .8);
    if (o.a > .6 && mx > x - 26 && mx < x + o.w + 26 && my > y - o.size - 22 && my < y + 24) {
      o.gone = 5 + Math.random() * 4;
      burst(x + o.w / 2 + box.left, y - o.size / 2 + box.top, 16, o.w);
      continue;
    }
    sctx.globalAlpha = o.a * .46;
    sctx.fillStyle = '#fff';
    sctx.font = `600 ${o.size}px ui-rounded, -apple-system, system-ui, sans-serif`;
    sctx.fillText(o.text, x, y);
  }
  sctx.globalAlpha = 1;
}
// Without a mouse, a secret pops on its own now and then.
if (!still && !matchMedia('(hover: hover)').matches) setInterval(() => {
  const o = words.filter(w => w.gone <= 0)[Math.random() * words.length | 0];
  if (!o || !heroOn) return;
  const box = hero.getBoundingClientRect();
  o.gone = 5;
  burst(o.x + o.w / 2 + box.left, o.y + box.top, 14, o.w);
}, 1600);

function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000);
  last = now;
  if (heroOn) drawWords(now, dt);
  dctx.clearRect(0, 0, innerWidth, innerHeight);
  for (let i = bits.length - 1; i >= 0; i--) {
    const b = bits[i];
    b.t += dt;
    if (b.t >= b.life) { bits.splice(i, 1); continue; }
    b.x += b.vx * dt; b.y += b.vy * dt;
    dctx.globalAlpha = 1 - b.t / b.life;
    dctx.fillStyle = b.c;
    sparkle(dctx, b.x, b.y, b.s * Math.sin(Math.PI * (.25 + .75 * b.t / b.life)));
  }
  dctx.globalAlpha = 1;
  frame = heroOn || bits.length ? requestAnimationFrame(loop) : 0;
}
function wake() {
  if (still || frame) return;
  last = performance.now();
  frame = requestAnimationFrame(loop);
}
let trail = 0;
addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  trail += Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y);
  pointer.x = e.clientX; pointer.y = e.clientY;
  if (trail > 60) { trail = 0; burst(e.clientX + 16, e.clientY + 22, 1, 14); }
}, { passive: true });
new IntersectionObserver(([e]) => { heroOn = e.isIntersecting; if (heroOn) wake(); }).observe(hero);
let heroW = 0, heroH = 0;
new ResizeObserver(() => {
  fit(dust, dctx);
  if (Math.abs(hero.clientWidth - heroW) < 2 && Math.abs(hero.clientHeight - heroH) < 40) return;
  heroW = hero.clientWidth; heroH = hero.clientHeight;
  placeWords();
}).observe(hero);
addEventListener('resize', () => fit(dust, dctx));

// --- Cursor: the logo's star, turned so the star points up and left and the tail trails behind. -------
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const star = new Path2D($('#star path').getAttribute('d'));
  const draw = (scale, edge) => {
    const c = document.createElement('canvas');
    c.width = c.height = 96;
    const x = c.getContext('2d');
    x.scale(2, 2);
    x.translate(5, 4);
    x.rotate(-53 * Math.PI / 180);
    x.scale(scale, scale);
    x.translate(-336, -75);
    x.lineJoin = 'round';
    x.lineWidth = 3 / scale;
    x.strokeStyle = edge;
    x.stroke(star);
    x.lineWidth = 1 / scale;
    x.strokeStyle = x.fillStyle = '#fff';
    x.stroke(star);
    x.fill(star);
    return c.toDataURL();
  };
  const set = (name, url, fallback) => {
    const value = ['image-set', '-webkit-image-set'].map(f => `${f}(url("${url}") 2x) 5 4, ${fallback}`).find(v => CSS.supports('cursor', v));
    if (value) document.documentElement.style.setProperty(name, value);
  };
  set('--cur', draw(.118, '#4A1480'), 'auto');
  set('--cur-hot', draw(.134, '#FF45AD'), 'pointer');
}

// --- Category tiles --------------------------------------------------------------
const chosen = new Set(CATEGORIES.filter(c => c[4]).map(c => c[0]));
$('#tiles').innerHTML = CATEGORIES.map(([id, title, wit, data, on, about]) =>
  `<button class="tile" type="button" data-id="${id}" aria-pressed="${!!on}" title="${about}">
    <span class="t"><i>${icon(id)}</i>${title}</span><span class="w">${wit}</span><span class="d"><span>${data}</span></span></button>`).join('');
$('#picks').innerHTML = CATEGORIES.map(([id, title, , , on, about]) =>
  `<div class="pk${on ? ' on' : ''}"><div><i>${icon(id)}</i>${title}</div><small>${about}</small></div>`).join('');

function showChosen() {
  document.querySelectorAll('.tile').forEach(t => t.setAttribute('aria-pressed', chosen.has(t.dataset.id)));
  const n = chosen.size;
  $('#count').textContent = n === 11 ? 'All 11 going. Ruthless.' : n === 0 ? 'None going. Bold.' : `${n} of 11 going`;
}
$('#tiles').addEventListener('click', e => {
  const tile = e.target.closest('.tile');
  if (!tile) return;
  const id = tile.dataset.id;
  if (!chosen.delete(id)) {
    chosen.add(id);
    const r = tile.querySelector('.d').getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + 8, 18, r.width);
  }
  showChosen();
});
$('.tools').addEventListener('click', e => {
  const how = e.target.dataset.set;
  if (!how) return;
  chosen.clear();
  CATEGORIES.forEach(c => { if (how === 'all' || (how === 'defaults' && c[4])) chosen.add(c[0]); });
  showChosen();
});

// --- File types ------------------------------------------------------------------
$('#exts').innerHTML = FORMATS.map(([name], i) => `<button class="ext" type="button" data-i="${i}" aria-pressed="false">${name}</button>`).join('');
$('#exts').addEventListener('click', e => {
  const b = e.target.closest('.ext');
  if (!b) return;
  document.querySelectorAll('.ext').forEach(x => x.setAttribute('aria-pressed', x === b));
  $('#fmt-note').textContent = FORMATS[b.dataset.i][1];
  const r = b.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, 14, r.width);
});

// --- The app demo on the MacBook ----------------------------------------------------
const app = $('#app'), arc = $('#arc');
const ready = `<span class="go GO">▶ Start</span><span>Save to: Desktop</span><span>Clear</span>`;
const PHASES = {
  idle: [2600, 100, `${icon('tray')}<b>Drop a folder</b><small>or photos and videos</small>`, 'Metadata check:', 'Waiting for files', 'cyan',
    'Drop a folder of photos or videos. Nothing changes until you press Start.', '<span class="go">Choose Folder…</span>'],
  ready: [2400, 100, `${icon('thumbnails')}<b>Holiday</b><small>248 files · 3.1 GB</small>`, 'Ready to scrub:', '6 categories selected', 'pink',
    'Pick what to remove on the right, then press Start.', ready.replace('GO', 'press')],
  running: [5200, 0, '<div class="num"><span id="pct">0</span><i>%</i></div><small>of 3.1 GB scrubbed</small>', 'Scrubbing:', '0 of 248 files', 'cyan',
    'Your originals stay untouched.', '<span class="rd pa"><i></i></span><span class="rd"><i></i></span>'],
  finished: [4200, 100, '<div class="num">248 <i>clean</i></div><small>of 248 files</small>', 'Scrub complete:', 'Everything clean', 'green',
    'Copies are in “Holiday clean”. Open the report to see every file.', '<span class="go">View Report</span><span>Show in Finder</span><span>New Scrub</span>'],
};
function show(name) {
  const [, fill, mid, t1, t2, tone, t3, ctl] = PHASES[name];
  app.dataset.phase = name;
  app.style.setProperty('--tone', `var(--${tone})`);
  arc.style.strokeDashoffset = 100 - fill;
  arc.style.opacity = fill ? 1 : 0;
  $('#mid').innerHTML = mid;
  $('#t1').textContent = t1; $('#t2').textContent = t2; $('#t3').textContent = t3;
  $('#ctl').innerHTML = ctl;
}
let macOn = true, step = 0, since = 0;
const order = Object.keys(PHASES);
function play(now) {
  if (!macOn) return;
  const name = order[step], t = (now - since) / PHASES[name][0];
  if (name === 'running') {
    const p = Math.min(1, t * 1.04), eased = p < .5 ? 2 * p * p : 1 - 2 * (1 - p) ** 2;
    arc.style.opacity = eased > .004 ? 1 : 0;
    arc.style.strokeDashoffset = 100 - eased * 100;
    $('#pct').textContent = Math.round(eased * 100);
    $('#t2').textContent = `${Math.round(eased * 248)} of 248 files`;
  }
  if (t >= 1) { step = (step + 1) % order.length; since = now; show(order[step]); }
  requestAnimationFrame(play);
}
if (still) show('finished');
else {
  show('idle');
  macOn = false;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting === macOn) return;
    macOn = e.isIntersecting;
    if (macOn) { since = performance.now(); show(order[step]); requestAnimationFrame(play); }
  }).observe(app);
}

// --- Download buttons ------------------------------------------------------------------
const note = $('#note'), donate = $('#donate');
const { enabled, revolutTag, suggested } = CONFIG.donation;
// Lets you look at the donation step on your own machine: add ?preview=donation to the address.
const preview = ['', 'localhost', '127.0.0.1'].includes(location.hostname) && location.search.includes('preview=donation');

function download() {
  if (!CONFIG.zipUrl) { note.textContent = 'The .zip is still being zipped. Back soon.'; return; }
  const a = document.createElement('a');
  a.href = CONFIG.zipUrl;
  a.download = '';
  a.click();
}
$('#get-app').addEventListener('click', e => {
  if (CONFIG.appStoreUrl) { location.href = CONFIG.appStoreUrl; return; }
  note.textContent = 'Almost there. The App Store version is still getting dressed.';
  burst(e.clientX, e.clientY, 20, 120);
});
$('#get-zip').addEventListener('click', () => {
  if ((enabled && revolutTag) || preview) donate.showModal(); else download();
});
$('#donate-sum').textContent = suggested;
if (revolutTag) $('#donate-go').href = `https://revolut.me/${encodeURIComponent(revolutTag)}`;
$('#donate-go').addEventListener('click', () => { donate.close(); download(); });
$('#donate-skip').addEventListener('click', () => { donate.close(); download(); });
$('#donate-x').addEventListener('click', () => donate.close());
}
