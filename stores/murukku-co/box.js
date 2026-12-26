{
const el = s => document.querySelector(s); let box = [];
el('#shelf').innerHTML = `<svg viewBox="0 0 1500 330" preserveAspectRatio="xMidYMax slice">${[4,2,0,1,3,5,0].map((n, i) => `<svg x="${i * 212 - 5}" y="-22" width="300" height="340">${snacks[n].art()}</svg>`).join('')}<rect y="284" width="1500" height="46" fill="#c98a4b"/><rect y="284" width="1500" height="7" fill="#e2ad72"/><rect y="318" width="1500" height="12" fill="#a86d33"/></svg>`;
el('#picks').innerHTML = snacks.map(s => `<button data-pick="${s.id}">${s.art()}${s.name}<br>${Shop.inr(s.price)}</button>`).join('');
const draw = () => {
  el('#slots').innerHTML = [0, 1, 2, 3].map(i => box[i] ? `<button data-drop="${i}" aria-label="Remove ${Shop.byId(box[i]).name}">${Shop.byId(box[i]).art()}</button>` : `<span>Empty</span>`).join('');
  const full = box.reduce((t, i) => t + Shop.byId(i).price, 0);
  el('#boxSum').textContent = box.length === 4 ? `${Shop.inr(boxPrice(box))}, down from ${Shop.inr(full)}` : `${4 - box.length} more to go`;
  el('#boxAdd').disabled = box.length < 4;
};
el('#picks').addEventListener('click', e => { const b = e.target.closest('[data-pick]'); if (b && box.length < 4) { box.push(b.dataset.pick); draw(); } });
el('#slots').addEventListener('click', e => { const b = e.target.closest('[data-drop]'); if (b) { box.splice(+b.dataset.drop, 1); draw(); } });
el('#boxAdd').addEventListener('click', () => { Shop.add({ id: 'box', sel: [], box: [...box].sort(), qty: 1 }); box = []; draw(); });
box = ['murukku', 'laddu']; draw();
}
