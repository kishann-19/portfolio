{
const $ = s => document.querySelector(s), img = (w, alt) => `<img src="assets/work/${w.img}.jpg" alt="${alt}" width="1440" height="900" loading="lazy">`;
const links = w => [w.url && `<a class="go" href="${w.url}">Open ${w.name}</a>`, w.repo && `<a href="${REPO}${w.repo}">See the code</a>`].filter(Boolean).join('');
$('#storeList').innerHTML = WORK.stores.map(w => `<article class="store" style="background:${w.bg};color:${w.fg}"><a class="win" href="${w.url}">${img(w, w.name + ' home page')}</a><div><p>${w.kind}. Sample store.</p><h3>${w.name}</h3><p>${w.text}</p><ul>${w.points.map(p => `<li>${p}</li>`).join('')}</ul><a class="btn" style="background:${w.fg};color:${w.fg === '#fff' ? '#17131f' : '#fff'}" href="${w.url}">Open the store</a></div></article>`).join('');
$('#siteList').innerHTML = WORK.sites.map(w => `<article>${w.url ? `<a class="win" href="${w.url}">${img(w, w.name + ' home page')}</a>` : `<div class="win">${img(w, w.name + ' home page')}</div>`}<h3>${w.name}</h3><p>${w.kind}</p><p class="acts">${links(w)}</p></article>`).join('');
$('#appList').innerHTML = WORK.apps.map(w => `<article class="app"><div class="win">${img(w, w.name + ' screen')}</div><div><h3>${w.name}</h3><p>${w.text}</p><p class="tech">${w.tech}</p><p class="acts">${links(w) || 'Private code. Ask me for a walkthrough.'}</p></div></article>`).join('');
$('#moreList').innerHTML = WORK.more.map(([n, r, t]) => `<li><a href="${REPO}${r}">${n}</a> ${t}</li>`).join('');
$('#brief').addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target);
  location.href = 'mailto:kishan0071957@gmail.com?subject=' + encodeURIComponent(f.get('type') + ' for ' + f.get('name')) + '&body=' + encodeURIComponent(f.get('msg') + '\n\n' + f.get('name'));
});
}
