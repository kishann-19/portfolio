// Catalogue, bag and checkout. Reads window.STORE from products.js.
{
const S = window.STORE, $ = s => document.querySelector(s);
const esc = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
const byId = id => S.products.find(p => p.id === id);
const KEY = 'cart:' + S.key;

let cart = [], coupon = false, view = { cat: 'All', sort: 'featured', q: '' }, step = 'cart', order = null;
try {
  const saved = JSON.parse(localStorage.getItem(KEY)) || {};
  cart = (saved.cart || []).filter(l => byId(l.id) && l.qty > 0 && (!byId(l.id).valid || byId(l.id).valid(l)));
  coupon = !!saved.coupon;
} catch { cart = []; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ cart, coupon })); } catch {} };

const val = v => Array.isArray(v) ? { n: v[0], add: v[1] || 0 } : { n: v, add: 0 };
const first = p => (p.options || []).map(() => 0);
const unit = l => { const p = byId(l.id); return p.priceOf ? p.priceOf(l) : p.price + (p.options || []).reduce((t, o, i) => t + val(o.values[l.sel[i]] ?? o.values[0]).add, 0); };
const note = l => { const p = byId(l.id); return p.noteOf ? p.noteOf(l) : (p.options || []).map((o, i) => val(o.values[l.sel[i]] ?? o.values[0]).n).join(', '); };
const same = (a, b) => a.id === b.id && JSON.stringify([a.sel, a.data]) === JSON.stringify([b.sel, b.data]);
const totals = () => {
  const sub = cart.reduce((t, l) => t + unit(l) * l.qty, 0);
  const off = coupon ? Math.round(sub * S.coupon.pct / 100) : 0;
  const ship = !cart.length || sub - off >= S.freeOver ? 0 : S.ship;
  return { sub, off, ship, total: sub - off + ship, count: cart.reduce((t, l) => t + l.qty, 0) };
};

document.body.insertAdjacentHTML('beforeend', `
<dialog id="pd" aria-label="Product details"></dialog>
<dialog id="cart" aria-label="Your bag"></dialog>
<div id="toast" role="status" aria-live="polite"></div>`);
const pd = $('#pd'), cd = $('#cart');
for (const d of [pd, cd]) d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });

let timer;
const toast = m => { const t = $('#toast'); t.textContent = m; t.className = 'on'; clearTimeout(timer); timer = setTimeout(() => t.className = '', 2200); };

function add(line) {
  const hit = cart.find(l => same(l, line));
  if (hit) hit.qty += line.qty; else cart.push(line);
  save(); badge(); toast(byId(line.id).name + ' added to your bag');
}
function badge() { const n = totals().count; $('#cartBtn').innerHTML = `Bag <b>${n}</b>`; $('#cartBtn').setAttribute('aria-label', `Open bag, ${n} items`); }

/* Catalogue */
function grid() {
  let list = S.products.filter(p => !p.hidden && (view.cat === 'All' || p.cat === view.cat) && (p.name + ' ' + p.cat + ' ' + p.blurb).toLowerCase().includes(view.q.toLowerCase().trim()));
  if (view.sort === 'low') list = [...list].sort((a, b) => a.price - b.price);
  if (view.sort === 'high') list = [...list].sort((a, b) => b.price - a.price);
  $('#grid').innerHTML = list.map(p => `
    <article class="card" data-id="${p.id}">
      <button class="art" data-open="${p.id}" aria-label="View ${esc(p.name)}">${p.art(first(p))}${p.tag ? `<span class="tag">${esc(p.tag)}</span>` : ''}</button>
      <div class="info"><h3>${esc(p.name)}</h3><p>${esc(p.blurb)}</p>
      <div class="row"><strong>${inr(p.price)}</strong><button class="btn" data-open="${p.id}">Choose</button></div>
      </div>
    </article>`).join('') || '<p class="empty">Nothing matches that. Try another word or show all products.</p>';
  $('#count').textContent = list.length + (list.length === 1 ? ' product' : ' products');
  document.querySelectorAll('#filters button').forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === view.cat));
}
$('#filters').innerHTML = ['All', ...new Set(S.products.filter(p => !p.hidden).map(p => p.cat))].map(c => `<button data-cat="${esc(c)}">${esc(c)}</button>`).join('');
$('#filters').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { view.cat = b.dataset.cat; grid(); } });
document.addEventListener('click', e => { const a = e.target.closest('[data-goto]'); if (a) { view.cat = a.dataset.goto; view.q = ''; $('#search').value = ''; grid(); } });
$('#sort').addEventListener('change', e => { view.sort = e.target.value; grid(); });
$('#search').addEventListener('input', e => { view.q = e.target.value; grid(); });

/* Product page */
function openProduct(id) {
  const p = byId(id), sel = first(p); let qty = 1;
  const draw = () => {
    pd.innerHTML = `<button class="x" data-close aria-label="Close">×</button><div class="pdart">${p.art(sel)}</div>
    <div class="pdinfo"><h2>${esc(p.name)}</h2><p class="price">${inr(unit({ id, sel }))}</p><p>${esc(p.details)}</p>
    ${(p.options || []).map((o, i) => `<fieldset><legend>${esc(o.name)}</legend><div class="opts">${o.values.map((v, j) => { v = val(v); return `<label><input type="radio" name="o${i}" id="o${i}-${j}" value="${j}" ${sel[i] === j ? 'checked' : ''}><span>${o.swatch ? `<i style="background:${o.swatch[j]}"></i>` : ''}${esc(v.n)}${v.add ? ` +${inr(v.add)}` : ''}</span></label>`; }).join('')}</div></fieldset>`).join('')}
    <div class="buy"><span class="qty"><button data-q="-1" aria-label="One fewer">−</button><output>${qty}</output><button data-q="1" aria-label="One more">+</button></span><button class="btn big" id="addBtn">Add to bag</button></div>
    <ul class="facts">${p.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul></div>`;
  };
  pd.onchange = e => { const m = /^o(\d+)$/.exec(e.target.name); if (m) { const fid = e.target.id; sel[m[1]] = +e.target.value; draw(); document.getElementById(fid).focus(); } };
  pd.onclick = e => {
    const q = e.target.closest('[data-q]');
    if (q) { qty = Math.min(20, Math.max(1, qty + +q.dataset.q)); const s = q.dataset.q; draw(); pd.querySelector(`[data-q="${s}"]`).focus(); }
    if (e.target.id === 'addBtn') { add({ id, sel: [...sel], qty }); pd.close(); }
  };
  draw(); pd.showModal();
}
document.addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) openProduct(b.dataset.open); });

/* Bag, checkout and confirmation */
function sums() {
  const t = totals();
  return `<dl class="sums"><div><dt>Subtotal</dt><dd>${inr(t.sub)}</dd></div>${t.off ? `<div><dt>${S.coupon.code}</dt><dd>−${inr(t.off)}</dd></div>` : ''}<div><dt>Delivery</dt><dd>${t.ship ? inr(t.ship) : 'Free'}</dd></div><div class="tot"><dt>Total</dt><dd>${inr(t.total)}</dd></div></dl>`;
}
function drawCart() {
  const t = totals(), head = h => `<header><h2>${h}</h2><button class="x" data-close aria-label="Close">×</button></header>`;
  if (step === 'done') {
    cd.innerHTML = head('Order placed') + `<div class="body done"><p class="big">Thank you, ${esc(order.name)}.</p><p>Order <b>${order.no}</b> for <b>${inr(order.total)}</b> would now be packed, and a confirmation sent to you.</p><p class="demo">This is a sample store. No payment was taken and nothing was sent.</p><button class="btn big" data-close>Keep browsing</button></div>`;
    return;
  }
  if (!cart.length) { cd.innerHTML = head('Your bag') + '<div class="body"><p class="empty">Your bag is empty. Add something you like and it will wait here for you.</p><button class="btn big" data-close>Browse products</button></div>'; return; }
  if (step === 'pay') {
    cd.innerHTML = head('Checkout') + `<form class="body" id="payForm"><p class="demo">Sample checkout: use made-up details. Nothing leaves this page.</p>
      <label for="f-name">Full name<input id="f-name" name="name" required maxlength="60" autocomplete="off"></label>
      <label for="f-phone">Mobile number<input id="f-phone" name="phone" required inputmode="numeric" pattern="[0-9]{10}" title="10 digits" autocomplete="off"></label>
      <label for="f-addr">Delivery address<textarea id="f-addr" name="addr" required rows="2" autocomplete="off"></textarea></label>
      <label for="f-pin">PIN code<input id="f-pin" name="pin" required inputmode="numeric" pattern="[1-9][0-9]{5}" title="6 digits" autocomplete="off"></label>
      <fieldset><legend>Pay with</legend><div class="opts">${['UPI', 'Card', 'Cash on delivery'].map((m, i) => `<label><input type="radio" name="pay" id="pay-${i}" value="${m}" ${i ? '' : 'checked'}><span>${m}</span></label>`).join('')}</div></fieldset>
      ${sums()}<button class="btn big">Place order, ${inr(t.total)}</button><button type="button" class="link" data-step="cart">Back to bag</button></form>`;
    return;
  }
  const left = S.freeOver - (t.sub - t.off);
  cd.innerHTML = head('Your bag') + `<div class="body"><p class="ship">${left > 0 ? `${inr(left)} more for free delivery` : 'You have free delivery'}<span><i style="width:${Math.min(100, (1 - left / S.freeOver) * 100)}%"></i></span></p>
    <ul class="lines">${cart.map((l, i) => `<li><div class="thumb">${byId(l.id).art(l.sel || [], l.data)}</div><div><b>${esc(byId(l.id).name)}</b><small>${esc(note(l))}</small><span class="qty"><button data-l="${i}" data-d="-1" aria-label="One fewer">−</button><output>${l.qty}</output><button data-l="${i}" data-d="1" aria-label="One more">+</button></span></div><strong>${inr(unit(l) * l.qty)}</strong></li>`).join('')}</ul>
    <form id="cpn"><label for="code">Offer code<input id="code" placeholder="Try ${S.coupon.code}" value="${coupon ? S.coupon.code : ''}" autocomplete="off"></label><button class="btn">Apply</button></form><p id="cpnMsg" role="status">${coupon ? S.coupon.pct + '% off applied' : ''}</p>
    ${sums()}<button class="btn big" data-step="pay">Checkout</button></div>`;
}
cd.addEventListener('click', e => {
  const q = e.target.closest('[data-l]'), s = e.target.closest('[data-step]');
  if (q) { const { l, d } = q.dataset; cart[l].qty += +d; if (cart[l].qty < 1) cart.splice(l, 1); save(); badge(); drawCart(); (cd.querySelector(`[data-l="${l}"][data-d="${d}"]`) || cd.querySelector('button')).focus(); }
  if (s) { step = s.dataset.step; drawCart(); }
});
cd.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'cpn') { coupon = $('#code').value.trim().toUpperCase() === S.coupon.code; save(); drawCart(); if (!coupon) $('#cpnMsg').textContent = 'That code is not valid.'; }
  if (e.target.id === 'payForm') {
    order = { name: new FormData(e.target).get('name').trim(), total: totals().total, no: S.prefix + '-' + String(Date.now()).slice(-6) };
    cart = []; coupon = false; step = 'done'; save(); badge(); drawCart();
  }
});
$('#cartBtn').addEventListener('click', () => { step = 'cart'; drawCart(); cd.showModal(); });

window.Shop = { add, inr, esc, byId };
grid(); badge();
}
