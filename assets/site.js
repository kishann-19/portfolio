{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const still = matchMedia('(prefers-reduced-motion: reduce)');
const links = w => [w.url && `<a class="go" href="${w.url}">Open ${w.name}</a>`, w.repo && `<a href="${REPO}${w.repo}">See the code</a>`].filter(Boolean).join('');
const shot = (w, alt, lazy) => `<img src="assets/work/${w.img}.jpg" alt="${alt}" width="1440" height="900" draggable="false" ${lazy ? 'loading="lazy"' : ''}>`;

$('#appList').innerHTML = WORK.apps.map(w => `<article class="app"><div class="rise"><div class="tilt">${shot(w, w.name + ' screen', true)}</div></div><div><h3>${w.name}</h3><p>${w.text}</p><p class="tech">${w.tech}</p><p class="acts">${links(w) || 'Private code. Ask me for a walkthrough.'}</p></div></article>`).join('');
$('#moreList').innerHTML = WORK.more.map(([n, r, t]) => `<li><a href="${REPO}${r}">${n}</a> ${t}</li>`).join('');

/* Scroll: the store tour turns over like cards, and app screens tip upright as they arrive. */
const cards = $$('.deck img'), steps = $$('.steps article'), tilts = $$('.tilt');
function onScroll() {
  const vh = innerHeight, mids = steps.map(s => { const r = s.getBoundingClientRect(); return r.top + Math.min(r.height, vh) / 2; });
  const line = innerWidth > 860 ? vh / 2 : vh * .72; let pos = 0;
  for (let i = 0; i < mids.length - 1; i++) if (mids[i] < line) pos = i + clamp((line - mids[i]) / (mids[i + 1] - mids[i]), 0, 1);
  const base = Math.floor(pos), f = pos - base, e = f * f * (3 - 2 * f); // rest on each card, turn quickly between them
  const at = still.matches ? Math.round(pos) : base + e;
  cards.forEach((c, i) => {
    const d = i - at;
    c.style.transform = d >= 0 ? `translate3d(0,${d * 88}%,0) rotateX(${-d * 48}deg)` : `translate3d(0,${d * 11}%,${d * 130}px)`;
    c.style.opacity = d >= 0 ? clamp((1 - d) * 5, 0, 1) : clamp(1 + d * .55, 0, 1);
    c.style.zIndex = i;
  });
  if (!still.matches) tilts.forEach(t => { const r = t.parentNode.getBoundingClientRect(); t.style.setProperty('--e', clamp((r.top - vh * .42) / (vh * .58), 0, 1) * 26 + 'deg'); });
}
let q; const ask = () => { cancelAnimationFrame(q); q = requestAnimationFrame(onScroll); };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); still.addEventListener('change', ask); onScroll();

/* Tilt under a mouse or finger */
for (const t of tilts) {
  const move = e => { if (still.matches) return; const r = t.parentNode.getBoundingClientRect(), x = clamp((e.clientX - r.left) / r.width, 0, 1), y = clamp((e.clientY - r.top) / r.height, 0, 1); t.classList.add('on'); t.classList.remove('off'); for (const [k, v] of [['--y', (x - .5) * 16 + 'deg'], ['--x', (.5 - y) * 12 + 'deg'], ['--s', 1.02], ['--gx', x * 100 + '%'], ['--gy', y * 100 + '%']]) t.style.setProperty(k, v); };
  const rest = () => { t.classList.remove('on'); t.classList.add('off'); for (const k of ['--x', '--y', '--s']) t.style.removeProperty(k); setTimeout(() => t.classList.remove('off'), 500); };
  t.addEventListener('pointerdown', move); t.addEventListener('pointermove', move); for (const n of ['pointerleave', 'pointercancel']) t.addEventListener(n, rest); t.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') rest(); });
}

/* Website carousel */
const flow = $('#flow'), sites = WORK.sites, last = sites.length - 1; let at = 1, goal = 1, spin, shown = -1;
flow.innerHTML = sites.map((w, i) => w.url ? `<a href="${w.url}" data-i="${i}" draggable="false">${shot(w, w.name + ' home page', true)}<i></i></a>` : `<div data-i="${i}">${shot(w, w.name + ' home page', true)}<i></i></div>`).join('');
const faces = [...flow.children];
function place() {
  faces.forEach((c, i) => { const d = i - at, a = Math.abs(d), t = clamp(d, -1, 1); c.style.transform = `translateX(${t * 52 + (d - t) * 26}%) translateZ(${-Math.min(a, 3) * 190}px) rotateY(${-t * 42}deg)`; c.style.zIndex = 100 - Math.round(a * 10); c.lastChild.style.opacity = clamp(a * .42, 0, .72); });
  const now = clamp(Math.round(at), 0, last);
  if (now !== shown) { shown = now; const w = sites[now]; $('#cap').innerHTML = `<h3>${w.name}</h3><p>${w.kind}</p><p class="acts">${links(w)}</p>`; $('#prev').disabled = now === 0; $('#next').disabled = now === last; faces.forEach((c, i) => { c.tabIndex = -1; c.setAttribute('aria-hidden', i !== now); }); }
}
const run = () => { const d = goal - at; if (still.matches || Math.abs(d) < .002) { at = goal; place(); return; } at += d * .14; place(); spin = requestAnimationFrame(run); };
const go = i => { goal = clamp(i, 0, last); cancelAnimationFrame(spin); run(); };
let grab = null, moved = false;
flow.addEventListener('pointerdown', e => { if (e.button) return; cancelAnimationFrame(spin); grab = { x: e.clientX, at, px: e.clientX, t: e.timeStamp, v: 0 }; moved = false; });
addEventListener('pointermove', e => { if (!grab) return; const dx = e.clientX - grab.x; if (Math.abs(dx) > 6) { moved = true; flow.classList.add('drag'); } const dt = Math.max(1, e.timeStamp - grab.t); grab.v = .6 * grab.v + .4 * (e.clientX - grab.px) / dt; grab.px = e.clientX; grab.t = e.timeStamp; at = clamp(grab.at - dx / (flow.clientHeight * .95), -.35, last + .35); place(); });
const drop = e => { if (!grab) return; const v = e.timeStamp - grab.t > 80 ? 0 : grab.v, from = Math.round(grab.at); grab = null; flow.classList.remove('drag'); let to = Math.round(at - clamp(v * .4, -.8, .8)); if (moved && to === from && Math.abs(at - from) > .18) to = from + Math.sign(at - from); go(to); };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
flow.addEventListener('click', e => { const c = e.target.closest('[data-i]'); if (moved) { e.preventDefault(); moved = false; return; } if (c && +c.dataset.i !== shown) { e.preventDefault(); go(+c.dataset.i); } });
flow.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); go(Math.round(goal) + k); } });
$('#prev').addEventListener('click', () => go(Math.round(goal) - 1)); $('#next').addEventListener('click', () => go(Math.round(goal) + 1));
place();

/* Contact form: sent through Web3Forms when FORM_KEY is set, otherwise by the visitor's email app */
const brief = $('#brief'), send = $('#b-send'), say = $('#briefMsg');
const mail = f => 'mailto:kishan0071957@gmail.com?subject=' + encodeURIComponent(f.get('type') + ' for ' + f.get('name')) + '&body=' + encodeURIComponent(f.get('msg') + '\n\n' + f.get('name') + '\n' + f.get('email'));
if (FORM_KEY) { $('#briefHow').textContent = 'Fill this in and it comes straight to my inbox. I will reply to the email address you give. Messages are delivered by Web3Forms.'; send.textContent = 'Send message'; }
brief.addEventListener('submit', async e => {
  e.preventDefault();
  const f = new FormData(brief);
  if (!FORM_KEY) { location.href = mail(f); return; }
  if (send.disabled) return;
  send.disabled = true; send.textContent = 'Sending'; say.textContent = '';
  try {
    const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, signal: AbortSignal.timeout(15000),
      body: JSON.stringify({ access_key: FORM_KEY, subject: 'Portfolio: ' + f.get('type') + ' for ' + f.get('name'), from_name: 'Portfolio contact form', name: f.get('name'), email: f.get('email'), need: f.get('type'), message: f.get('msg'), botcheck: f.has('botcheck') }) });
    if (!r.ok || !(await r.json()).success) throw Error(r.status);
    brief.reset(); say.textContent = 'Thank you, your message has been sent.';
  } catch {
    say.textContent = 'That did not go through. Your message is still here, so try again or '; // nothing typed is lost
    const a = document.createElement('a'); a.href = mail(f); a.textContent = 'send it from your email app'; say.append(a, '.');
  }
  send.disabled = false; send.textContent = 'Send message';
});
}
