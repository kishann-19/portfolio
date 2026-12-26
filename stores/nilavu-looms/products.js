const DYE = { magenta:['#c4155c','#5d0f3a'], peacock:['#0f7c80','#c4155c'], leaf:['#3f7d3a','#8b1c2c'], indigo:['#2c3f8f','#d98a1c'], brick:['#b5402a','#1e4d3b'], ivory:['#efe3c4','#b5402a'], plum:['#6a2a68','#1b7a70'], sky:['#86b9cf','#2c3f8f'] };
const ZARI = '#e0b24a'; let uid = 0;
// A folded saree: stacked folds, patterned body, contrast border and the pallu laid across.
function saree(dye, weave) {
  const [a, b] = DYE[dye], id = 'w' + (++uid);
  const pat = {
    checks: `<path d="M0 0H24V24" fill="none" stroke="${ZARI}" stroke-width="1.6" opacity=".75"/>`,
    butta: `<path d="M12 5q5 6 0 13q-5-7 0-13z" fill="${ZARI}"/><circle cx="12" cy="21" r="1.4" fill="${ZARI}"/>`,
    stripe: `<path d="M4 0V24M16 0V24" stroke="${b}" stroke-width="3" opacity=".55"/>`,
    plain: `<path d="M0 6H24M0 18H24" stroke="#fff" stroke-width=".8" opacity=".22"/>`
  }[weave];
  const teeth = Array.from({ length: 11 }, (_, i) => `<path d="M${44 + i * 19.4} 250l9.7-20 9.7 20z"/>`).join('');
  return `<svg viewBox="0 0 300 340" role="img" aria-label="Folded ${dye} saree"><defs><pattern id="${id}" width="24" height="24" patternUnits="userSpaceOnUse">${pat}</pattern></defs>
  <path d="M52 306H284L262 60z" fill="#0b3437" opacity=".18"/>
  <rect x="38" y="282" width="226" height="20" rx="9" fill="${b}"/><rect x="41" y="268" width="221" height="20" rx="9" fill="${a}"/><path d="M50 285H255" stroke="#000" opacity=".25" stroke-width="2"/>
  <rect x="42" y="40" width="216" height="236" rx="8" fill="${a}"/><rect x="42" y="40" width="216" height="236" rx="8" fill="url(#${id})"/>
  <g fill="${b}">${teeth}<path d="M42 249H258V268a8 8 0 0 1-8 8H50a8 8 0 0 1-8-8z"/></g><path d="M42 255H258M42 268H258" stroke="${ZARI}" stroke-width="3"/>
  <path d="M176 40H258V276H176z" fill="#000" opacity=".16"/><path d="M184 34H250a8 8 0 0 1 8 8V290H184z" fill="${b}"/>
  <g stroke="${ZARI}"><path d="M192 34V290M250 36V290" stroke-width="3"/><path d="M196 70H246M196 78H246M196 150H246M196 158H246M196 230H246M196 238H246" stroke-width="2.5"/></g>
  <g fill="${ZARI}"><path d="M221 92l13 22-13 22-13-22zM221 172l13 22-13 22-13-22z"/></g><g fill="${a}"><path d="M221 103l6 11-6 11-6-11zM221 183l6 11-6 11-6-11z"/></g>
  <path d="M190 290v14M200 290v14M210 290v14M220 290v14M230 290v14M240 290v14M250 290v14" stroke="${b}" stroke-width="3"/>
  <path d="M42 48a8 8 0 0 1 8-8H184" stroke="#fff" stroke-width="2" fill="none" opacity=".45"/></svg>`;
}
const make = (id, name, cat, price, weave, dyes, blurb, details, facts, tag) => ({ id, name, cat, price, blurb, details, facts, tag,
  options: [{ name: 'Colour', values: dyes.map(d => d[0].toUpperCase() + d.slice(1)), swatch: dyes.map(d => DYE[d][0]) }, { name: 'Blouse piece', values: ['Unstitched', ['Stitched to size', 850]] }],
  art: sel => saree(dyes[sel[0] || 0], weave) });
window.STORE = { key: 'nilavu', prefix: 'NL', freeOver: 5000, ship: 150, coupon: { code: 'LOOM10', pct: 10 }, products: [
  make('kasavu','Temple border silk','Silk',14800,'butta',['magenta','peacock','plum'],'Heavy silk with a woven temple edge.','A wedding-weight silk with small motifs across the body and a contrast border joined at the loom.',['5.5 m with 0.8 m blouse piece','Pure silk with zari border','Dry clean only'],'Wedding pick'),
  make('checks','Zari check silk','Silk',11200,'checks',['leaf','magenta','indigo'],'Fine gold checks from end to end.','Lighter than a bridal silk, with an even check that catches the light as you move.',['5.5 m with 0.8 m blouse piece','Pure silk','Dry clean only']),
  make('daily','Everyday cotton stripe','Cotton',1850,'stripe',['sky','brick','ivory'],'Soft, airy and easy to wash.','A working-week cotton that gets softer with every wash and holds its pleats through the day.',['5.5 m with 0.8 m blouse piece','Handloom cotton','Hand wash cold'],'Under ₹2,000'),
  make('butta','Garden motif cotton','Cotton',2650,'butta',['indigo','leaf','brick'],'Small woven motifs on crisp cotton.','Crisp when new, relaxed after two washes, with motifs woven in and not printed.',['5.5 m with 0.8 m blouse piece','Handloom cotton','Hand wash cold']),
  make('linen','Plain weave linen','Linen',3900,'plain',['ivory','plum','sky'],'Quiet texture with a strong border.','Pure linen with visible slub and a contrast pallu that does all the talking.',['5.5 m with 0.8 m blouse piece','Pure linen','Iron slightly damp']),
  make('linencheck','Window check linen','Linen',4400,'checks',['brick','peacock','indigo'],'Open checks on breathable linen.','Made for long, warm evenings: breathable, light and just formal enough.',['5.5 m with 0.8 m blouse piece','Pure linen','Iron slightly damp'],'New')
] };
