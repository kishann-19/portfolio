{ // Sarees hung side by side on a rail, each with fold shading and a contrast border.
const cols = ['magenta','ivory','indigo','leaf','brick','sky','plum','magenta','peacock','ivory'], W = 140;
document.querySelector('#drapes').innerHTML = `<svg viewBox="0 0 1400 420" preserveAspectRatio="xMidYMin slice"><rect width="1400" height="420" fill="#0a3f42"/>${cols.map((c, i) => {
  const [a, b] = DYE[c], x = i * W, h = [372, 340, 392, 352, 380][i % 5];
  return `<g transform="translate(${x} 0)"><path d="M10 14H136V${h + 14}H22z" fill="#052a2c" opacity=".6"/><path d="M4 12H${W - 8}L${W - 6} ${h}q-16 10-32 0t-32 0-32 0-34 0z" fill="${a}"/>
  <path d="M4 ${h - 74}H${W - 7}V${h}q-16 10-32 0t-32 0-32 0-33 0z" fill="${b}"/><path d="M4 ${h - 70}H${W - 7}M4 ${h - 14}H${W - 7}" stroke="${ZARI}" stroke-width="5"/>
  <g fill="${ZARI}">${[0,1,2,3].map(k => `<path d="M${20 + k * 31} ${h - 58}l10 17-10 17-10-17z"/>`).join('')}${[60,120,180,240].map((y, r) => [0,1,2].map(k => `<circle cx="${26 + k * 40 + (r % 2) * 14}" cy="${y}" r="4"/>`).join('')).join('')}</g>
  <path d="M26 12V${h}M62 12V${h}M98 12V${h}" stroke="#000" stroke-width="12" opacity=".14"/><path d="M40 12V${h}M76 12V${h}M112 12V${h}" stroke="#fff" stroke-width="7" opacity=".14"/></g>`; }).join('')}
  <rect width="1400" height="16" fill="#8a5a32"/><rect width="1400" height="5" fill="#bb8450"/></svg>`;
}
