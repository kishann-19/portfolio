// The laptop and phone in the first section. The flat pictures stay if WebGL or three.js is not available.
{
const box = document.getElementById('scene'), hero = document.getElementById('hero'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const start = async () => {
  const T = await import('./vendor/three.module.min.js'), gl = new T.WebGLRenderer({ antialias: true, alpha: true, failIfMajorPerformanceCaveat: true });
  const g = gl.getContext(), info = g.getExtension('WEBGL_debug_renderer_info'), chip = String(g.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : g.RENDERER));
  if (/swiftshader|llvmpipe|software|basic render/i.test(chip)) { gl.dispose(); gl.forceContextLoss(); throw Error('no graphics acceleration'); }
  gl.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  const image = async u => { const t = await new T.TextureLoader().loadAsync(u); t.colorSpace = T.SRGBColorSpace; t.anisotropy = gl.capabilities.getMaxAnisotropy(); return t; };
  const [wide, tall] = await Promise.all([image('assets/work/store.jpg'), image('assets/work/store-phone.jpg')]);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 60);

  // Soft studio panels, only seen as reflections on the metal.
  const studio = new T.Scene(); studio.background = new T.Color(0x3a4470);
  for (const [x, y, z, w, h, c] of [[0, 6, 0, 7, 7, 5], [-6, 2, 3, 3, 6, 3], [6, 3, 1, 2, 6, 2.4]]) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c, c, c), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m); }
  const pm = new T.PMREMGenerator(gl); scene.environment = pm.fromScene(studio, .03).texture;
  const sun = new T.DirectionalLight(0xffffff, 1.6); sun.position.set(-3, 6, 5); scene.add(sun);

  const outline = (w, h, r) => { const s = new T.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s; };
  const slab = (w, h, d, r, mat) => { const b = .016, g = new T.ExtrudeGeometry(outline(w - 2 * b, h - 2 * b, r), { depth: d - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 14 }); g.translate(0, 0, b - d / 2); return new T.Mesh(g, mat); };
  const face = (w, h, r, map) => { const g = new T.ShapeGeometry(outline(w, h, r), 14), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return new T.Mesh(g, new T.MeshBasicMaterial({ map, toneMapped: false })); };
  const metal = new T.MeshStandardMaterial({ color: 0xc9ccd4, metalness: .85, roughness: .34 }), black = new T.MeshStandardMaterial({ color: 0x0c0e14, metalness: .3, roughness: .35 }), key = new T.MeshStandardMaterial({ color: 0x1b1e27, metalness: .1, roughness: .6 });

  const laptop = new T.Group(), base = slab(3.3, 2.24, .13, .14, metal); base.rotation.x = -Math.PI / 2; laptop.add(base);
  const well = slab(2.86, 1.02, .034, .05, black); well.rotation.x = -Math.PI / 2; well.position.set(0, .052, -.36); laptop.add(well);
  const rows = 5, cols = 13, keys = new T.InstancedMesh(new T.BoxGeometry(.185, .03, .165), key, rows * cols), m4 = new T.Matrix4();
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) keys.setMatrixAt(r * cols + c, m4.makeTranslation((c - 6) * .213, .078, -.76 + r * .2));
  laptop.add(keys);
  const pad = slab(1.15, .68, .034, .05, new T.MeshStandardMaterial({ color: 0xb4b8c2, metalness: .7, roughness: .45 })); pad.rotation.x = -Math.PI / 2; pad.position.set(0, .0515, .66); laptop.add(pad);
  const lid = new T.Group(); lid.position.set(0, .06, -1.1); laptop.add(lid);
  const shell = slab(3.3, 2.16, .07, .14, metal), bezel = slab(3.22, 2.08, .034, .11, black), glass = face(3.06, 1.9125, .04, wide);
  shell.position.y = bezel.position.y = 1.1; glass.position.y = 1.1; bezel.position.z = .024; glass.position.z = .0425; lid.add(shell, bezel, glass);

  const phone = new T.Group(), body = slab(.86, 1.8, .1, .15, new T.MeshStandardMaterial({ color: 0x2a2f3d, metalness: .85, roughness: .3 })), front = face(.79, 1.71, .11, tall); front.position.z = .0515; phone.add(body, front);
  const isle = slab(.2, .05, .01, .024, black); isle.position.set(0, .78, .056); phone.add(isle);

  // One soft contact shadow under each object.
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c2 = cv.getContext('2d'), gr = c2.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(4,8,50,.62)'); gr.addColorStop(1, 'rgba(4,8,50,0)'); c2.fillStyle = gr; c2.fillRect(0, 0, 128, 128);
  const shade = (w, h) => { const s = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), transparent: true, depthWrite: false })); s.rotation.x = -Math.PI / 2; return s; };
  const under = shade(5, 3.7); under.position.y = -.09; laptop.add(under);
  const small = shade(1.5, .8); small.position.set(1.98, -.085, 1.2);
  const world = new T.Group(); world.add(laptop, phone, small); scene.add(world);

  const want = { x: 0, y: 0 }, now = { x: 0, y: 0, s: 0, lid: calm.matches ? 1 : 0 }; let slow = 0, spin = 0, vel = 0, held = null, visible = true, frame = 0, prev = 0;
  const size = () => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; gl.setSize(w, h, false); cam.aspect = w / h; const d = Math.max(8.6, 9.3 / cam.aspect); cam.position.set(0, d * .27, d); cam.lookAt(.2, .84, 0); cam.updateProjectionMatrix(); wake(); };
  const progress = () => Math.min(1, Math.max(0, scrollY / hero.offsetHeight));
  function tick(t) {
    // Drop back to the flat picture if this device cannot keep up.
    frame = 0; slow = t - prev > 90 && t - prev < 1000 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 12) { visible = false; box.classList.remove('live'); el.remove(); gl.dispose(); return; }
    const dt = Math.min(.12, (t - prev) / 1000 || .016), k = 1 - Math.exp(-dt * 6); prev = t;
    const s = calm.matches ? 0 : progress(); now.x += (want.x - now.x) * k; now.y += (want.y - now.y) * k; now.s += (s - now.s) * k; now.lid += (1 - now.lid) * (1 - Math.exp(-dt * 2.6));
    if (!held) { spin += vel * dt; vel *= Math.exp(-dt * 3); spin *= Math.exp(-dt * .9); }
    world.rotation.y = -.36 + now.x * .28 + spin + now.s * .8; world.rotation.x = now.y * .1 + now.s * .22; world.position.y = now.s * .5;
    lid.rotation.x = 1.5 - 1.78 * now.lid - now.s * .12;
    phone.position.set(1.98 + now.s * .2, .86 + now.s * .7, 1.2 + now.s * .5); phone.rotation.set(-.1, -.06 - now.s * 1.1 + now.x * .12, 0); small.material.opacity = 1 - now.s * .8;
    gl.render(scene, cam);
    const busy = Math.abs(want.x - now.x) + Math.abs(want.y - now.y) + Math.abs(s - now.s) + (1 - now.lid) + Math.abs(vel) + Math.abs(spin) > .004;
    if (visible && (busy || held)) wake();
  }
  function wake() { if (!frame && visible) frame = requestAnimationFrame(tick); }
  const el = gl.domElement; el.setAttribute('aria-hidden', 'true'); box.append(el);
  hero.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || calm.matches || held) return; const r = hero.getBoundingClientRect(); want.x = (e.clientX - r.left) / r.width * 2 - 1; want.y = (e.clientY - r.top) / r.height * 2 - 1; wake(); });
  hero.addEventListener('pointerleave', () => { want.x = want.y = 0; wake(); });
  el.addEventListener('pointerdown', e => { held = { x: e.clientX, t: e.timeStamp }; vel = 0; el.setPointerCapture(e.pointerId); wake(); });
  el.addEventListener('pointermove', e => { if (!held) return; const d = (e.clientX - held.x) * .008; spin += d; vel = d / Math.max(.008, (e.timeStamp - held.t) / 1000) * .5; held = { x: e.clientX, t: e.timeStamp }; wake(); });
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => { held = null; if (calm.matches) vel = 0; wake(); });
  el.addEventListener('webglcontextlost', () => { box.classList.remove('live'); el.remove(); visible = false; });
  addEventListener('scroll', wake, { passive: true });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; prev = performance.now(); wake(); }).observe(hero);
  new ResizeObserver(size).observe(box); size(); gl.render(scene, cam); box.classList.add('live');
};
const begin = () => (window.requestIdleCallback || setTimeout)(() => start().catch(e => console.warn('3D scene is off:', e.message)));
if (location.protocol !== 'file:') document.readyState === 'complete' ? begin() : addEventListener('load', begin); // the page itself comes first
}
