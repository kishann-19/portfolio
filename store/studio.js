{
const $ = s => document.querySelector(s);
const radios = (el, name, list, swatch) => { $(el).innerHTML = list.map((v, i) => `<label><input type="radio" name="${name}" id="${name}-${i}" value="${i}" ${i ? '' : 'checked'}><span>${swatch ? `<i style="background:${swatch[i]};box-shadow:0 0 0 1px #14203a55"></i>` : ''}${v}</span></label>`).join(''); };
const pick = n => +document.querySelector(`input[name=${n}]:checked`).value;

/* Hero wall */
const tape = (x, y, r) => `<path d="M-26-9H26V9H-26z" fill="#ffd84a" opacity=".92" transform="translate(${x} ${y}) rotate(${r})"/>`;
const hang = (k, x, y, w, r) => `<g transform="rotate(${r} ${x + w / 2} ${y})"><path d="M${x + 7} ${y + 9}h${w}v${w * 1.415}h-${w}z" fill="${INK}" opacity=".22"/>${sheet(k, x, y, w)}${tape(x + w / 2, y, -4)}</g>`;
$('#wall').innerHTML = `<svg viewBox="0 0 760 560">${hang('marina', 30, 34, 208, -3)}${hang('kaapi', 270, 20, 226, 1.5)}${hang('tape', 540, 44, 190, 4)}
<path d="M-20 372Q300 420 780 352" fill="none" stroke="#8a5a32" stroke-width="3"/>${pol('beach', 14, 352, 78, -4, 'Goa!')}${pol('cat', 616, 352, 78, 5, 'boss')}
<g transform="translate(120 318) scale(.66)">${vaseBody('#2f6fd6')}</g><g transform="translate(262 300) scale(.72)">${lampBody('#ffe08a')}</g><g transform="translate(446 330) scale(.62)">${standBody('#e23423')}</g>
<rect x="-900" y="508" width="2600" height="20" fill="#d9a46a"/><rect x="-900" y="522" width="2600" height="38" fill="#a86d33"/></svg>`;

/* Polaroid maker */
const samples = [['beach', 'Goa!'], ['cat', 'boss'], ['city', 'late shift'], ['hill', 'Ooty'], ['cake', '21'], ['bike', 'first ride']];
let photos = [];
radios('#setOpts', 'set', SETS.map(([n, p]) => `${n} prints, ${Shop.inr(p)}`));
radios('#frameOpts', 'frame', FRAMES.map(f => f[0]), FRAMES.map(f => f[1]));
function drawPolas() {
  const n = SETS[pick('set')][0], f = FRAMES[pick('frame')], g = $('#polaGrid');
  g.className = n > 6 ? 'many' : ''; g.style.setProperty('--f', f[1]); g.style.setProperty('--t', f[2]);
  g.innerHTML = Array.from({ length: n }, (_, i) => { const p = photos[i], s = samples[i % 6];
    return p ? `<div class="pola"><img src="${p.src}" alt="Your photo ${i + 1}"><input id="cap-${i}" data-cap="${i}" maxlength="18" placeholder="Write here" aria-label="Caption for photo ${i + 1}"><button data-rm="${i}" aria-label="Remove photo ${i + 1}">×</button></div>`
      : `<div class="pola"><svg viewBox="0 0 100 100" role="img" aria-label="Sample picture">${SCENE[s[0]]}</svg><input value="${photos.length ? 'empty' : s[1]}" disabled aria-label="Sample caption"></div>`; }).join('');
  g.querySelectorAll('[data-cap]').forEach(c => c.value = photos[c.dataset.cap].cap);
  const left = n - photos.length;
  $('#polaPrice').textContent = Shop.inr(SETS[pick('set')][1]);
  $('#polaAdd').disabled = left > 0; $('#polaAdd').textContent = left > 0 ? `Add ${left} more ${left === 1 ? 'photo' : 'photos'}` : 'Add set to bag';
}
$('#polaroids').addEventListener('change', e => { if (e.target.type === 'radio') { photos = photos.slice(0, SETS[pick('set')][0]); drawPolas(); } });
$('#polaGrid').addEventListener('input', e => { if (e.target.dataset.cap) photos[e.target.dataset.cap].cap = e.target.value; });
$('#polaGrid').addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (b) { photos.splice(+b.dataset.rm, 1); drawPolas(); } });
$('#photos').addEventListener('change', async e => {
  const files = [...e.target.files], room = SETS[pick('set')][0] - photos.length, bad = []; e.target.value = '';
  $('#photoMsg').textContent = 'Reading your photos';
  for (const f of files.slice(0, room)) {
    try {
      const im = await createImageBitmap(f), s = Math.min(im.width, im.height), c = Object.assign(document.createElement('canvas'), { width: 320, height: 320 });
      c.getContext('2d').drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 320, 320); im.close();
      photos.push({ src: c.toDataURL('image/jpeg', .72), cap: '' });
    } catch { bad.push(f.name); }
  }
  $('#photoMsg').textContent = [bad.length && `Could not read ${bad.join(', ')}. Try a JPG or PNG.`, files.length > room && `This set holds ${SETS[pick('set')][0]}, so the extra photos were left out.`].filter(Boolean).join(' ');
  drawPolas();
});
$('#polaAdd').addEventListener('click', () => { Shop.add({ id: 'polaroids', sel: [], qty: 1, data: { set: pick('set'), frame: pick('frame'), photos: photos.map(p => ({ ...p })) } }); photos = []; drawPolas(); });
drawPolas();

/* 3D print estimate */
const BED = [220, 220, 250], cv = $('#view'), ctx = cv.getContext('2d');
let model, yaw = .6, pitch = .42;
// Reads binary or text STL into a flat list of triangle corners.
function parseSTL(buf) {
  const dv = new DataView(buf), n = buf.byteLength >= 84 ? dv.getUint32(80, true) : 0;
  if (n && 84 + n * 50 === buf.byteLength) {
    if (n > 400000) throw Error('This model is too detailed to preview. Keep it under 400,000 triangles.');
    const t = new Float32Array(n * 9);
    for (let i = 0; i < n; i++) for (let k = 0; k < 9; k++) t[i * 9 + k] = dv.getFloat32(84 + i * 50 + 12 + k * 4, true);
    return t;
  }
  const v = [...new TextDecoder().decode(buf).matchAll(/vertex\s+(\S+)\s+(\S+)\s+(\S+)/g)].flatMap(m => [+m[1], +m[2], +m[3]]);
  if (!v.length || v.length % 9) throw Error('That does not look like an STL file.');
  return Float32Array.from(v);
}
function measure(t, file) {
  const lo = [1 / 0, 1 / 0, 1 / 0], hi = [-1 / 0, -1 / 0, -1 / 0];
  for (let i = 0; i < t.length; i++) { if (!Number.isFinite(t[i])) throw Error('This STL has damaged points in it.'); lo[i % 3] = Math.min(lo[i % 3], t[i]); hi[i % 3] = Math.max(hi[i % 3], t[i]); }
  const c = lo.map((v, k) => (v + hi[k]) / 2);
  for (let i = 0; i < t.length; i++) t[i] -= c[i % 3];
  return { t, file, size: hi.map((v, k) => v - lo[k]) };
}
function volume(t) { // Signed tetrahedra, mm cubed to cm cubed.
  let v = 0;
  for (let i = 0; i < t.length; i += 9) v += t[i] * (t[i + 4] * t[i + 8] - t[i + 5] * t[i + 7]) - t[i + 1] * (t[i + 3] * t[i + 8] - t[i + 5] * t[i + 6]) + t[i + 2] * (t[i + 3] * t[i + 7] - t[i + 4] * t[i + 6]);
  return Math.abs(v) / 6000;
}
function sampleVase() { // A lobed outline that turns and tapers as it rises.
  const N = 72, H = 44, ring = h => { const z = h / H * 96, r = 21 + 7 * Math.cos(h / H * 4.6); return Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, q = r * (1 + .13 * Math.cos(6 * a)), b = a + h / H * 1.5; return [q * Math.cos(b), q * Math.sin(b), z]; }); };
  const out = [], R = Array.from({ length: H + 1 }, (_, h) => ring(h));
  for (let h = 0; h < H; h++) for (let i = 0; i < N; i++) { const j = (i + 1) % N, [a, b, c, d] = [R[h][i], R[h][j], R[h + 1][j], R[h + 1][i]]; out.push(...a, ...b, ...c, ...a, ...c, ...d); }
  for (let i = 0; i < N; i++) { const j = (i + 1) % N; out.push(0, 0, 0, ...R[0][j], ...R[0][i], 0, 0, 96, ...R[H][i], ...R[H][j]); }
  return Float32Array.from(out);
}
function render() {
  const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
  if (!w) return;
  if (cv.width !== Math.round(w * dpr)) { cv.width = w * dpr; cv.height = h * dpr; }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
  const t = model.t, k = Math.min(w, h) * .8 / Math.hypot(...model.size), cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const col = FIL[names(FIL)[pick('col')]], rgb = [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16)), P = [], step = 9 * Math.ceil(t.length / 9 / 40000);
  const turn = i => { const x = t[i] * cy - t[i + 1] * sy, y = t[i] * sy + t[i + 1] * cy, z = t[i + 2]; return [x, y * sp + z * cp, y * cp - z * sp]; };
  ctx.fillStyle = 'rgba(8,14,32,.45)'; ctx.beginPath(); ctx.ellipse(w / 2, h / 2 + model.size[2] / 2 * k * cp, Math.max(model.size[0], model.size[1]) * .62 * k, Math.max(model.size[0], model.size[1]) * .62 * k * Math.abs(sp) + 2, 0, 0, 7); ctx.fill();
  for (let i = 0; i < t.length; i += step) {
    const a = turn(i), b = turn(i + 3), c = turn(i + 6), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const m = Math.hypot(...n) || 1; n = n.map(q => q / m); if (n[2] > 0) n = n.map(q => -q);
    P.push([a[2] + b[2] + c[2], a, b, c, .42 + .62 * Math.max(0, -.45 * n[0] + .6 * n[1] - .66 * n[2])]);
  }
  P.sort((a, b) => b[0] - a[0]);
  for (const [, a, b, c, l] of P) { ctx.fillStyle = ctx.strokeStyle = `rgb(${rgb.map(q => Math.min(255, q * l) | 0)})`; ctx.beginPath(); for (const p of [a, b, c]) ctx.lineTo(w / 2 + p[0] * k, h / 2 - p[1] * k); ctx.closePath(); ctx.fill(); ctx.stroke(); }
}
let queued; const paint = () => { cancelAnimationFrame(queued); queued = requestAnimationFrame(render); };
const line = () => ({ id: 'custom3d', sel: [], qty: 1, data: { file: model.file, vol: +model.vol.toFixed(3), mat: pick('mat'), col: names(FIL)[pick('col')], scale: $('#scale').value / 100, infill: +$('#infill').value } });
function price() {
  const l = line(), s = model.size.map(v => v * l.data.scale), fits = s.every((v, i) => v <= BED[i]);
  $('#scaleOut').textContent = $('#scale').value + '%'; $('#infillOut').textContent = $('#infill').value + '%';
  $('#dims').textContent = `${model.file}: ${s.map(v => Math.round(v * 10) / 10).join(' × ')} mm, about ${Math.max(1, Math.round(grams(l.data)))} g`;
  $('#q3price').textContent = Shop.inr(Shop.byId('custom3d').priceOf(l)); $('#q3add').disabled = !fits;
  $('#q3note').textContent = fits ? 'An estimate from the model volume, including a ₹99 setup charge.' : `Too big to print in one piece. The limit is ${BED.join(' × ')} mm, so try a smaller size.`;
}
function load(t, file) { const m = measure(t, file); m.vol = volume(m.t); if (!(m.vol > 0)) throw Error('This model has no solid volume to print.'); model = m; price(); paint(); }
radios('#matOpts', 'mat', MATS.map(m => m[0])); radios('#colOpts', 'col', names(FIL), Object.values(FIL)); $('#col-1').checked = true;
$('#print3d').addEventListener('input', e => { if (e.target.type !== 'file') { price(); paint(); } });
$('#stl').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { if (f.size > 25e6) throw Error('Please choose a file under 25 MB.'); load(parseSTL(await f.arrayBuffer()), f.name.slice(0, 40)); $('#stlMsg').textContent = 'Model loaded.'; } catch (x) { $('#stlMsg').textContent = x.message; }
});
$('#q3add').addEventListener('click', () => Shop.add(line()));
let grab; cv.addEventListener('pointerdown', e => { grab = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => { if (!grab) return; yaw += (e.clientX - grab[0]) * .01; pitch = Math.max(-1.5, Math.min(1.5, pitch + (e.clientY - grab[1]) * .01)); grab = [e.clientX, e.clientY]; paint(); });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => grab = null);
cv.addEventListener('keydown', e => { const d = { ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, .15], ArrowDown: [0, -.15] }[e.key]; if (d) { e.preventDefault(); yaw += d[0]; pitch += d[1]; paint(); } });
load(sampleVase(), 'Sample vase'); new ResizeObserver(paint).observe(cv);
}
