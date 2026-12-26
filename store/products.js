const FIL = { Red: '#e23423', Yellow: '#f5bd1f', Blue: '#2f6fd6', White: '#eef1f4', Black: '#2c3140' };
const MIX = { Sunset: ['#e23423', '#ffd84a', '#ff8fab'], Ocean: ['#2458b8', '#fff3d6', '#7cc8f5'], Mono: ['#2c3140', '#ffffff', '#94a1ae'] };
const names = Object.keys;
const wallArt = (id, k, name, blurb, tag) => ({ id, name, cat: 'Posters', price: 249, blurb, tag, details: blurb + ' Printed on heavy matte paper so it does not glare under room lights.',
  facts: ['220 gsm matte paper', 'Pigment inks', 'Framed posters come ready to hang'], options: [{ name: 'Size', values: ['A4', ['A3', 150], ['A2', 400]] }, { name: 'Finish', values: ['Print only', ['Black frame', 450], ['Wood frame', 550]] }], art: s => poster(k, s[1]) });
const print = (id, name, price, body, blurb, details, facts, tag) => ({ id, name, cat: '3D prints', price, blurb, details, facts, tag, options: [{ name: 'Colour', values: names(FIL), swatch: Object.values(FIL) }], art: s => svg(name, floor() + body(FIL[names(FIL)[s[0] || 0]])) });

// Custom work: prices are worked out from the order line, so the bag and the tools always agree.
const SETS = [[6, 180], [12, 320]], FRAMES = [['White', '#ffffff', '#14203a'], ['Black', '#1c2233', '#ffffff'], ['Yellow', '#ffd84a', '#14203a']];
const MATS = [['PLA', 1.24, 8], ['PETG', 1.27, 10], ['Resin', 1.15, 18]];
const grams = d => d.vol * d.scale ** 3 * MATS[d.mat][1] * (.25 + .75 * d.infill / 100);
const JPG = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;

window.STORE = { key: 'print-kadai', prefix: 'PK', freeOver: 799, ship: 60, coupon: { code: 'WALL10', pct: 10 }, products: [
  wallArt('marina', 'marina', 'Marina poster', 'A beach sunrise in five flat colours.', 'Best seller'),
  { id: 'pegs', name: 'String and peg kit', cat: 'Polaroid extras', price: 149, blurb: 'Hang a row of polaroids without nails.', details: 'Three metres of jute string, twenty small wooden pegs and four removable wall hooks.', facts: ['3 m string', '20 pegs', '4 removable hooks'], art: pegs },
  print('vase', 'Twist vase', 549, vaseBody, 'A spiral vase for dried stems.', 'Printed in one continuous spiral. For dried or paper flowers, or use a glass insert for water.', ['16 cm tall', 'PLA, a plant-based plastic', 'Keep out of hot cars'], 'New'),
  { id: 'charm', name: 'Beaded phone charm', cat: 'Accessories', price: 199, blurb: 'Chunky beads on a strong loop.', details: 'Threaded by hand on nylon cord, with a loop that fits any case with a strap hole.', facts: ['15 cm long', 'Nylon cord', 'Acrylic beads'], options: [{ name: 'Colours', values: names(MIX), swatch: Object.values(MIX).map(m => m[0]) }], art: s => charm(MIX[names(MIX)[s[0] || 0]]) },
  wallArt('kaapi', 'kaapi', 'Kaapi poster', 'Filter coffee, served tall and steaming.'),
  { ...print('lamp', 'Moon lamp', 899, lampBody, 'A glowing moon for a desk or shelf.', 'A thin printed shell that shows its craters when lit. USB powered, with a wooden stand.', ['USB cable included', 'Warm or cool light', 'Wooden stand']), options: [{ name: 'Light', values: ['Warm', 'Cool'], swatch: ['#ffe08a', '#cfe6ff'] }, { name: 'Size', values: ['10 cm', ['15 cm', 400]] }], art: s => svg('Moon lamp', floor() + lampBody(s[0] ? '#cfe6ff' : '#ffe08a')) },
  { id: 'stickers', name: 'Sticker sheet', cat: 'Accessories', price: 99, blurb: 'Six die-cut stickers for laptops and bottles.', details: 'Waterproof vinyl that peels off cleanly when you change your mind.', facts: ['Six stickers', 'Waterproof vinyl', 'A6 sheet'], tag: 'Under ₹100', art: stickers },
  wallArt('hills', 'hills', 'Hill train poster', 'The blue train crossing an old brick viaduct.'),
  print('stand', 'Phone stand', 299, standBody, 'Holds your phone at a good angle for calls.', 'A wide base that does not tip when you tap the screen, with room for a charging cable.', ['Fits phones up to 12 mm thick', 'PLA, a plant-based plastic', 'Rubber feet included']),
  { id: 'album', name: 'Polaroid album', cat: 'Polaroid extras', price: 449, blurb: 'Room for 64 prints, two to a page.', details: 'A sewn album with clear pockets, so prints slide in without glue.', facts: ['Holds 64 prints', 'Clear pockets', 'Elastic closure'], options: [{ name: 'Cover', values: ['Red', 'Blue', 'Yellow'], swatch: [FIL.Red, FIL.Blue, FIL.Yellow] }], art: s => album([FIL.Red, FIL.Blue, FIL.Yellow][s[0] || 0]) },
  wallArt('tape', 'tape', 'Side A poster', 'For the person who still owns the cassette.'),
  { id: 'pins', name: 'Enamel pin trio', cat: 'Accessories', price: 349, blurb: 'Star, moon and coffee tumbler.', details: 'Hard enamel in gold-tone metal with rubber backs that stay put on a bag strap.', facts: ['Three pins', 'About 25 mm each', 'Rubber backs'], art: pins },
  { id: 'polaroids', hidden: true, name: 'Polaroid set', cat: '', price: 0, blurb: '', valid: l => SETS[l.data?.set] && FRAMES[l.data.frame] && l.data.photos.every(p => JPG.test(p.src)),
    priceOf: l => SETS[l.data.set][1], noteOf: l => `${SETS[l.data.set][0]} prints, ${FRAMES[l.data.frame][0].toLowerCase()} frame`, art: (s, d) => `<img src="${d.photos[0].src}" alt="First photo in the set">` },
  { id: 'custom3d', hidden: true, name: 'Custom 3D print', cat: '', price: 0, blurb: '', valid: l => MATS[l.data?.mat] && FIL[l.data.col] && l.data.vol > 0,
    priceOf: l => 99 + Math.ceil(grams(l.data) * MATS[l.data.mat][2]), noteOf: l => `${l.data.file}, ${MATS[l.data.mat][0]}, ${l.data.col.toLowerCase()}, ${Math.round(l.data.scale * 100)}% size, ${l.data.infill}% infill`,
    art: (s, d) => svg('Custom 3D print', `<path d="M150 70L240 120V222L150 272 60 222V120z" fill="${FIL[d.col]}"/><path d="M150 170L240 120V222L150 272z" fill="#000" opacity=".28"/><path d="M150 70L240 120 150 170 60 120z" fill="#fff" opacity=".3"/>`) }
] };
