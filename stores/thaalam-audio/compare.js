{
let picked = ['t2', 'go'];
const el = s => document.querySelector(s);
el('#rig').innerHTML = `<svg viewBox="0 0 700 470"><circle cx="350" cy="230" r="225" fill="#f0573f"/><circle cx="350" cy="230" r="160" fill="#f7755f"/><g transform="translate(-60 40) scale(1.25)">${ART.shelf(FIN.Walnut)}</g><g transform="translate(400 40) scale(1.25)">${ART.shelf(FIN.Walnut)}</g><g transform="translate(188 118) scale(1.08)">${ART.deck(FIN.Bone)}</g><rect y="375" width="2400" height="95" fill="#17181a"/><rect y="375" width="2400" height="6" fill="#4a4d51"/></svg>`;
const sync = () => document.querySelectorAll('[data-cmp]').forEach(c => { c.checked = picked.includes(c.dataset.cmp); c.disabled = !c.checked && picked.length === 3; });
const table = () => {
  const ps = picked.map(Shop.byId);
  el('#table').innerHTML = ps.length ? `<table><thead><tr><th scope="col">Product</th>${ps.map(p => `<th scope="col">${p.art([0])}${p.name}</th>`).join('')}</tr></thead><tbody><tr><th scope="row">Price</th>${ps.map(p => `<td><b>${Shop.inr(p.price)}</b></td>`).join('')}</tr>${Object.keys(ps[0].spec).map(k => `<tr><th scope="row">${k}</th>${ps.map(p => `<td>${p.spec[k]}</td>`).join('')}</tr>`).join('')}<tr><th scope="row">Buy</th>${ps.map(p => `<td><button class="btn" data-open="${p.id}">Choose</button></td>`).join('')}</tr></tbody></table>` : '<p>Nothing picked yet.</p>';
};
document.addEventListener('change', e => { const id = e.target.dataset.cmp; if (id) { picked = e.target.checked ? [...picked, id].slice(0, 3) : picked.filter(x => x !== id); sync(); table(); } });
new MutationObserver(sync).observe(el('#grid'), { childList: true });
sync(); table();
}
