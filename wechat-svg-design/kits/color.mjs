// 配色：在 OKLCH（感知均匀）里推导与检查。所有函数纯计算，无依赖。
// 用法：import * as K from './color.mjs'
const c255 = v => Math.round(Math.min(1, Math.max(0, v)) * 255);
export const hex2rgb = h => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255); };
export const rgb2hex = ([r, g, b]) => '#' + [r, g, b].map(v => c255(v).toString(16).padStart(2, '0')).join('').toUpperCase();
const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, gam = v => v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055;
export function toOklch(h) { const [r, g, b] = hex2rgb(h).map(lin), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b); const L = .2104542553 * l + .793617785 * m - .0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s; return [L, Math.hypot(A, B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360]; }
export function fromOklch(L, C, H) { // 超出色域时逐步降彩度
  for (let c = C; c >= 0; c -= .005) { const a = c * Math.cos(H * Math.PI / 180), b = c * Math.sin(H * Math.PI / 180), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; const rgb = [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]; if (rgb.every(v => v >= -.001 && v <= 1.001)) return rgb2hex(rgb.map(gam)); }
  return rgb2hex([L, L, L]); }
export const adjust = (h, { L, C, H, dL = 0, dC = 0, dH = 0 } = {}) => { const [l, c, hh] = toOklch(h); return fromOklch(L ?? l + dL, Math.max(0, C ?? c + dC), ((H ?? hh + dH) + 360) % 360); };
// WCAG 对比度
const relL = h => { const [r, g, b] = hex2rgb(h).map(lin); return .2126 * r + .7152 * g + .0722 * b; };
export const contrast = (a, b) => { const x = relL(a), y = relL(b); return +((Math.max(x, y) + .05) / (Math.min(x, y) + .05)).toFixed(2); };
// 两色的冲击力：色相相反 × 彩度 + 明暗反差。0–1，>0.55 算强撞色
export const clash = (a, b) => { const [la, ca, ha] = toOklch(a), [lb, cb, hb] = toOklch(b), dh = Math.min(Math.abs(ha - hb), 360 - Math.abs(ha - hb)); const hue = (dh / 180) * Math.min(1, Math.max(ca, cb) / .14) * Math.min(1, (Math.min(ca, cb) + .04) / .1); return +Math.min(1, .65 * hue + .55 * Math.min(1, Math.abs(la - lb) / .55)).toFixed(2); };
// 振动：色相差大、彩度高、明度接近，交界会闪，小字放上去读不清
export const vibrates = (a, b) => { const [la, ca, ha] = toOklch(a), [lb, cb, hb] = toOklch(b), dh = Math.min(Math.abs(ha - hb), 360 - Math.abs(ha - hb)); return dh > 100 && Math.min(ca, cb) > .1 && Math.abs(la - lb) < .12; };
export const describe = h => { const [L, C, H] = toOklch(h); const hue = C < .03 ? '无彩' : ['红', '橙', '黄', '黄绿', '绿', '青', '蓝', '靛', '紫', '品红'][Math.floor(((H + 15) % 360) / 36)]; return `${hue}${L > .82 ? '·浅' : L < .32 ? '·深' : ''}${C > .17 ? '·艳' : C < .06 ? '·灰' : ''}`; };
// 由一个主色推导候选方案。每个方案给出角色：bg 底、ink 字、accent 强调、clash 撞色、soft 辅
export function schemes(base) {
  const [L, C, H] = toOklch(base), c = Math.max(C, .08), S = (o, why) => ({ ...o, why });
  return [
    S({ name: '同色深浅', bg: fromOklch(.95, c * .18, H), ink: fromOklch(.24, c * .6, H), accent: fromOklch(.55, c, H), soft: fromOklch(.84, c * .45, H) }, '全篇一种颜色从浅到深，安静、高级，适合人物和情绪稿'),
    S({ name: '主色铺底', bg: fromOklch(Math.min(.62, L), c, H), ink: fromOklch(.97, .02, H), accent: fromOklch(.86, .1, H + 170), soft: fromOklch(Math.min(.62, L) - .1, c, H) }, '大面积纯色当背景，冲击最强，字反白；强调色取对面'),
    S({ name: '互补撞色', bg: fromOklch(.93, .03, H), ink: fromOklch(.2, .03, H), accent: fromOklch(.6, Math.max(c, .16), H), clash: fromOklch(.66, Math.max(c, .15), H + 180) }, '两个对面的色等量对撞，放在色块分区上，不混在同一块里'),
    S({ name: '分裂互补', bg: fromOklch(.2, .04, H + 180), ink: fromOklch(.95, .02, H), accent: fromOklch(.7, Math.max(c, .15), H), clash: fromOklch(.72, .14, H + 150), soft: fromOklch(.68, .12, H + 210) }, '深底上三个亮色，比互补更有层次，适合夜景、活动'),
    S({ name: '近邻 + 一点跳色', bg: fromOklch(.9, c * .35, H + 20), ink: fromOklch(.28, c * .7, H - 20), accent: fromOklch(.6, c, H), clash: fromOklch(.72, .17, H + 180) }, '主体是相邻色的温和过渡，只在 5% 的地方用一个对面色点醒'),
    S({ name: '黑白 + 单一强色', bg: '#F2F0EB', ink: '#121212', accent: fromOklch(.62, Math.max(c, .19), H) }, '最克制也最有力，版面巨字、观点稿首选'),
  ];
}
// 检查一套配色：字与底的对比、撞色强度、提示
export function audit(p) { const out = [], bg = p.bg; if (p.ink) { const k = contrast(p.ink, bg); out.push(`正文字/底 ${k}${k < 4.5 ? '  ✗ 低于 4.5，正文读不清' : ''}`); } for (const r of ['accent', 'clash', 'soft']) if (p[r]) { const k = contrast(p[r], bg); out.push(`${r}/底 ${k}${k < 3 && r !== 'soft' ? '  ⚠ 低于 3，不能放小字，只能做大色块' : ''}`); } if (p.clash) { const other = p.clash === p.accent ? p.bg : p.accent, z = clash(other, p.clash); out.push(`冲击力 ${z}（${p.clash === p.accent ? '撞色块对底' : '强调对撞色'}）${z > .55 ? '  强' : z < .3 ? '  偏弱，算不上撞色' : ''}${vibrates(other, p.clash) ? '  ⚡ 交界会振动，别在交界放小字' : ''}`); } return out; }
