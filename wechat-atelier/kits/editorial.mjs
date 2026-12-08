// 版面：巨字、栅格、裁切、单一强调色。没有插图时用它，字本身就是图。
export const SANS = "'PingFang SC',sans-serif", SERIF = "'Songti SC',serif", LAT = "'Helvetica Neue',sans-serif";
export const COL = (i, w = 750, m = 40, n = 6, g = 14) => m + i * ((w - 2 * m - (n - 1) * g) / n + g);
export function sheet(w, h, bg, ink) {
  let s = ''; const api = {
    rule: (y, x0 = 40, x1 = w - 40, t = 2) => (s += `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="${t}" fill="${ink}"/>`, api),
    text: (x, y, size, str, { f = SANS, wt = 500, a = 'start', c = ink, ls = 0, b = 0, r = 0 } = {}) => (s += `<text x="${x}" y="${y}" font-family="${f}" font-size="${size}" font-weight="${wt}" text-anchor="${a}" fill="${c}" letter-spacing="${ls}" ${b ? `stroke="${c}" stroke-width="${b}" stroke-linejoin="round"` : ''} ${r ? `transform="rotate(${r} ${x} ${y})"` : ''}>${str}</text>`, api),
    // 切片错位：同一个字横切 n 条，各自平移，字有了动作
    slice(x, y, size, ch, n, shift, o = {}) { const top = y - size * .92, hh = size * 1.1 / n; for (let i = 0; i < n; i++) { s += `<svg x="0" y="${top + i * hh}" width="${w}" height="${hh - (o.gap || 0)}" viewBox="0 ${top + i * hh} ${w} ${hh - (o.gap || 0)}" overflow="hidden">`; api.text(x + shift(i / (n - 1), i), y, size, ch, o); s += '</svg>'; } return api; },
    raw: q => (s += q, api),
    html: () => `<!doctype html><meta charset=utf-8><style>*{margin:0}body{width:${w}px;height:${h}px;overflow:hidden;background:${bg}}svg{display:block}</style><svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="background:${bg}"><defs><filter id="gr" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .1 0"/></filter></defs>${s}<rect width="${w}" height="${h}" filter="url(#gr)"/></svg>`
  }; return api;
}
