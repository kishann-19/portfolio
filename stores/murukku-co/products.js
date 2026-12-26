let uid = 0;
// A glass jar: contents pattern, lid, paper label and one highlight.
function jar(o) {
  const id = 'j' + (++uid), c = o.c, d = o.d;
  const pat = {
    ring: `<rect width="44" height="44" fill="${d}"/><g fill="none" stroke="${c}" stroke-width="7"><circle cx="22" cy="22" r="17"/><circle cx="22" cy="22" r="6"/><circle cx="0" cy="0" r="9"/><circle cx="44" cy="0" r="9"/><circle cx="0" cy="44" r="9"/><circle cx="44" cy="44" r="9"/></g>`,
    chip: `<rect width="44" height="44" fill="${d}"/><g fill="${c}" stroke="${d}" stroke-width="2"><ellipse cx="13" cy="12" rx="15" ry="9" transform="rotate(-20 13 12)"/><ellipse cx="33" cy="26" rx="15" ry="9" transform="rotate(25 33 26)"/><ellipse cx="11" cy="37" rx="14" ry="8"/></g>`,
    mix: `<rect width="44" height="44" fill="${d}"/><g stroke="${c}" stroke-width="4" stroke-linecap="round"><path d="M4 8l14 8M26 5l12 12M6 30l16-6M28 34l12-8M14 42l10-5"/></g><circle cx="22" cy="15" r="5" fill="#8a3b1c"/><circle cx="8" cy="20" r="4" fill="#5e8c3a"/><circle cx="35" cy="40" r="5" fill="#8a3b1c"/>`,
    ball: `<rect width="44" height="44" fill="${d}"/><g fill="${c}"><circle cx="22" cy="22" r="17"/><circle cx="0" cy="0" r="13"/><circle cx="44" cy="0" r="13"/><circle cx="0" cy="44" r="13"/><circle cx="44" cy="44" r="13"/></g><circle cx="16" cy="16" r="4" fill="#fff" opacity=".45"/>`,
    stick: `<rect width="44" height="44" fill="${d}"/><g stroke="${c}" stroke-width="8" stroke-linecap="round"><path d="M4 4l30 12M12 30l28-10M2 40l24 2"/></g>`
  }[o.kind];
  return `<svg viewBox="0 0 300 340" role="img" aria-label="Jar of ${o.label}"><defs><pattern id="${id}" width="44" height="44" patternUnits="userSpaceOnUse" patternTransform="translate(8 6)">${pat}</pattern></defs>
  <ellipse cx="156" cy="308" rx="104" ry="12" fill="#3a1320" opacity=".22"/>
  <path d="M72 84H228Q250 100 250 126V276a30 30 0 0 1-30 30H80a30 30 0 0 1-30-30V126Q50 100 72 84z" fill="#fff" opacity=".75"/>
  <path d="M60 128Q62 112 78 104H222Q238 112 240 128V274a22 22 0 0 1-22 22H82a22 22 0 0 1-22-22z" fill="url(#${id})"/>
  <path d="M206 100H228Q250 104 250 126V276a30 30 0 0 1-30 30H206z" fill="#3a1320" opacity=".14"/>
  <rect x="62" y="40" width="176" height="46" rx="10" fill="${o.lid}"/><path d="M62 74H238V76a10 10 0 0 1-10 10H72a10 10 0 0 1-10-10z" fill="#000" opacity=".22"/><rect x="72" y="47" width="120" height="6" rx="3" fill="#fff" opacity=".5"/>
  <rect x="50" y="164" width="200" height="82" fill="#fff"/><path d="M50 172H250M50 238H250" stroke="${o.lid}" stroke-width="5"/>
  <text x="150" y="216" text-anchor="middle" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="${o.label.length > 9 ? 28 : 36}" fill="#3a1320">${o.label}</text>
  <path d="M66 126V280" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/></svg>`;
}
const snack = (id, name, cat, price, jarOpts, blurb, details, tag) => ({ id, name, cat, price, blurb, details, tag,
  options: [{ name: 'Jar size', values: ['250 g', ['500 g', Math.round(price * .8)], ['1 kg', Math.round(price * 2.3)]] }],
  facts: ['Allergens are listed on every label', 'Best within 30 days of opening', 'Glass jar, reusable lid'], art: () => jar(jarOpts) });
const snacks = [
  snack('murukku','Butter murukku','Savoury',240,{label:'Murukku',kind:'ring',c:'#e9b04c',d:'#b87722',lid:'#d3222f'},'The one everyone reaches for first.','Rice flour spirals with butter and cumin, fried in small batches until they snap cleanly.','Best seller'),
  snack('mixture','Madras mixture','Savoury',220,{label:'Mixture',kind:'mix',c:'#f0b93a',d:'#d98d23',lid:'#1b7a70'},'Peanuts, sev, curry leaf, a proper kick.','A loud mix of sev, boondi, roasted peanuts and crisp curry leaves with chilli and asafoetida.'),
  snack('banana','Banana chips','Chips',190,{label:'Banana',kind:'chip',c:'#f7cf4e',d:'#d39a1f',lid:'#2c5aa8'},'Thin, golden, fried in coconut oil.','Raw banana sliced thin and fried in coconut oil with nothing but salt and turmeric.'),
  snack('tapioca','Chilli tapioca chips','Chips',180,{label:'Tapioca',kind:'chip',c:'#f2e2bd',d:'#c8452a',lid:'#d3222f'},'Pale, crisp and properly hot.','Tapioca wafers tossed in red chilli and salt while they are still warm.','Hot'),
  snack('laddu','Ghee besan laddu','Sweets',320,{label:'Laddu',kind:'ball',c:'#eea62e',d:'#a8641a',lid:'#c4155c'},'Slow-roasted gram flour and ghee.','Gram flour roasted low and slow in ghee, then rolled by hand with cardamom.'),
  snack('ribbon','Ribbon pakoda','Savoury',210,{label:'Ribbon',kind:'stick',c:'#e88b3a',d:'#a94d1c',lid:'#ef8a17'},'Crinkled ribbons made for evening tea.','Flat, ridged ribbons of rice and gram flour with chilli and sesame.')
];
const boxPrice = ids => Math.round(ids.reduce((t, i) => t + snacks.find(s => s.id === i).price, 0) * .85);
window.STORE = { key: 'murukku', prefix: 'MC', freeOver: 799, ship: 60, coupon: { code: 'CRUNCH', pct: 10 }, products: [...snacks,
  { id: 'box', hidden: true, name: 'Box of four', cat: 'Box', blurb: '', art: () => jar({ label: 'Box of 4', kind: 'ball', c: '#e9b04c', d: '#b87722', lid: '#d3222f' }),
    priceOf: l => boxPrice(l.box), noteOf: l => l.box.map(i => snacks.find(s => s.id === i).name).join(', ') }] };
