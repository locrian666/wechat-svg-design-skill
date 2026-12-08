// 孔版印刷：有限专色、叠印、错版、网点、颗粒。位图专用，可放开用滤镜与混合模式。
export const SANS = "'PingFang SC',sans-serif", SERIF = "'Songti SC',serif", LAT = "'Futura','Avenir Next Condensed',sans-serif";
export const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
export function sheet(w, h, { paper = '#F3EDDF', inks = {}, seed = 3 } = {}) {
  const L = Object.fromEntries(Object.keys(inks).map(k => [k, ''])), top = [], off = [[0, 0], [3, -2], [-2, 3], [2, 2]];
  return {
    ink(k, s) { if (!(k in L)) throw Error('没有墨色 ' + k); L[k] += s; return this; },
    over(s) { top.push(s); return this; },   // 不叠印的最上层（反白字等）
    html() {
      const g = Object.entries(L).map(([k, s], i) => `<g fill="${inks[k]}" stroke="none" style="mix-blend-mode:multiply;isolation:isolate" transform="translate(${off[i % 4]})"><g filter="url(#g${i})">${s.replaceAll('INK', inks[k])}</g></g>`).join('');
      const f = Object.keys(L).map((_, i) => `<filter id="g${i}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency=".72" numOctaves="2" seed="${seed + i * 7}" result="a"/><feColorMatrix in="a" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -7 0 0 0 5.6" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".006" numOctaves="2" seed="${seed + i}" result="c"/><feColorMatrix in="c" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -.5 0 0 0 1.22" result="d"/><feComposite in="SourceGraphic" in2="b" operator="in" result="e"/><feComposite in="e" in2="d" operator="in"/></filter>`).join('');
      return `<!doctype html><meta charset=utf-8><style>*{margin:0}body{width:${w}px;height:${h}px;overflow:hidden;background:${paper}}svg{display:block}</style><svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="background:${paper}"><defs>${f}</defs>${g}${top.join('')}</svg>`;
    }
  };
}
// 网点：density(x,y)→0..1；ang 角度；g 网距
export function halftone(x0, y0, w, h, density, { g = 12, ang = 22, max = .72 } = {}) {
  const a = ang * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), R = Math.hypot(w, h) / 2, cx = x0 + w / 2, cy = y0 + h / 2; let d = '';
  for (let u = -R; u < R; u += g) for (let v = -R; v < R; v += g) {
    const x = cx + u * c - v * s, y = cy + u * s + v * c; if (x < x0 || y < y0 || x > x0 + w || y > y0 + h) continue;
    const r = Math.sqrt(Math.max(0, Math.min(1, density(x, y)))) * g * max; if (r < .7) continue;
    d += `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0`;
  }
  return `<path d="${d}"/>`;
}
// 文字。bold 为描粗量，用来造超黑字重
export const t = (x, y, s, str, { f = SANS, w = 600, a = 'start', ls = 0, bold = 0, fill = '', r = 0, c = 'INK' } = {}) => `<text x="${x}" y="${y}" font-family="${f}" font-size="${s}" font-weight="${w}" text-anchor="${a}" letter-spacing="${ls}" ${fill ? `fill="${fill}"` : ''} ${bold ? `stroke="${fill || c}" stroke-width="${bold}" stroke-linejoin="round"` : ''} ${r ? `transform="rotate(${r} ${x} ${y})"` : ''}>${str}</text>`;
export const para = (x, y, s, lines, o = {}) => lines.map((l, i) => t(x, y + i * s * (o.lh || 1.62), s, l, { w: 500, ...o })).join('');
// 竖排
export const vert = (x, y, s, str, o = {}) => [...str].map((c, i) => t(x, y + i * s * (o.lh || 1.12), s, c, { a: 'middle', ...o })).join('');
export const rings = (x, y, rs, sw) => rs.map(r => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="INK" stroke-width="${sw}"/>`).join('');
