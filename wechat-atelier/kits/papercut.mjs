// 纸雕：一层层卡纸往深处退。每层 = 一张挖了洞的纸，靠投影和纸纹出深度。位图专用。
export const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
// 有机闭合曲线：绕中心的不规则洞
export function blob(cx, cy, rx, ry, seed = 1, amp = .08, k = 9) {
  const r = rng(seed * 7919 + 11), ph = [r() * 6, r() * 6, r() * 6], p = [];
  for (let i = 0; i < 120; i++) { const a = i / 120 * Math.PI * 2, m = 1 + amp * (Math.sin(a * 2 + ph[0]) * .5 + Math.sin(a * 3 + ph[1]) * .5 + Math.sin(a * k + ph[2]) * .18); p.push(`${(cx + Math.cos(a) * rx * m).toFixed(1)} ${(cy + Math.sin(a) * ry * m).toFixed(1)}`); }
  return 'M' + p.join('L') + 'Z';
}
export const wave = (w, h, y, amp, len, ph = 0) => { let d = `M-60 ${h + 60}L-60 ${y}`; for (let x = -60; x <= w + 60; x += 6) d += `L${x} ${(y + Math.sin(x / len + ph) * amp + Math.sin(x / len * 2.3 + ph * 2) * amp * .3).toFixed(1)}`; return d + `L${w + 60} ${h + 60}Z`; };
export function stage(w, h, { bg = '#111', depth = 1 } = {}) {
  let s = '';
  return {
    sheet(d, fill, k = 1) { s += `<g filter="url(#sh${k})"><path d="${d}" fill="${fill}" fill-rule="evenodd"/></g>`; return this; },
    hole(d, fill, k = 2) { return this.sheet(`M-60 -60H${w + 60}V${h + 60}H-60Z${d}`, fill, k); },
    raw(q) { s += q; return this; },
    html() {
      const f = [1, 2, 3].map(k => `<filter id="sh${k}" x="-60" y="-60" width="${w + 120}" height="${h + 120}" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency=".035 .05" numOctaves="4" seed="${k}" result="n"/><feDiffuseLighting in="n" surfaceScale="1.1" lighting-color="#fff" result="l"><feDistantLight azimuth="235" elevation="62"/></feDiffuseLighting><feComposite in="l" in2="SourceAlpha" operator="in" result="lt"/><feBlend in="SourceGraphic" in2="lt" mode="multiply" result="p"/><feDropShadow in="SourceAlpha" dx="${3 * k * depth}" dy="${5 * k * depth}" stdDeviation="${4 * k * depth}" flood-color="#000" flood-opacity=".42" result="s"/><feMerge><feMergeNode in="s"/><feMergeNode in="p"/></feMerge></filter>`).join('');
      return `<!doctype html><meta charset=utf-8><style>*{margin:0}body{width:${w}px;height:${h}px;overflow:hidden;background:${bg}}svg{display:block}</style><svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="background:${bg}"><defs>${f}</defs>${s}</svg>`;
    }
  };
}
