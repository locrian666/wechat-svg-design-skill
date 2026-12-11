// 图形字（花体）与招牌构件。全部画在**位图层**的 <svg> 里，浏览器渲染成图片，所以可以用渐变、滤镜、textPath、id（公众号只删叠层里的 id）。
// 每个函数返回 SVG 片段（含自己的 <defs>），id 自动编号不冲突。坐标是所在 svg 的局部坐标。来自《可能性商店》v3。
let N = 0; const uid = p => `${p}${++N}`;
export const SCRIPT = "'Snell Roundhand','Savoye LET',cursive", FUTURA = "'Futura','Avenir Next',sans-serif";
const stops = cs => cs.map((c, i) => `<stop offset="${(i / (cs.length - 1)).toFixed(2)}" stop-color="${c}"/>`).join('');

// 立体招牌字：外发光 + 斜下挤出的厚度 + 渐变字面 + 深色描边 + 左上高光细线
export function block(text, { x, y, size, font, ls = 0, wt = 900, face = ['#FFF7D6', '#FFD66B', '#EE9B2F'], side = '#7A4A14', depth = 8, glow = '#FFD66B', stroke = '#3A2410', anchor = 'middle', hi = true } = {}) {
  const g = uid('lg'), f = uid('gf'); let s = `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">${stops(face)}</linearGradient><filter id="${f}" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="${(size * .14).toFixed(1)}"/></filter></defs>`;
  const t = (e, dx = 0, dy = 0) => `<text x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" font-size="${size}" font-family="${font}" font-weight="${wt}" letter-spacing="${ls}" text-anchor="${anchor}" ${e}>${text}</text>`;
  if (glow) s += t(`fill="${glow}" opacity=".5" filter="url(#${f})"`);
  for (let i = depth; i > 0; i--) s += t(`fill="${side}" stroke="${side}" stroke-width="${(size * .03).toFixed(1)}" stroke-linejoin="round"`, i * .6, i);
  s += t(`fill="url(#${g})" stroke="${stroke}" stroke-width="${(size * .035).toFixed(1)}" stroke-linejoin="round" paint-order="stroke"`);
  if (hi) s += t(`fill="none" stroke="#fff" stroke-width="${Math.max(1, size * .012).toFixed(1)}" opacity=".7"`, -size * .012, -size * .016);
  return s; }

// 霓虹花体：外层光晕 + 灯管 + 白色灯芯
export function neon(text, { x, y, size, font = SCRIPT, c = '#FFD66B', anchor = 'start', w = 3, wt = 400 } = {}) {
  const f = uid('nf');
  return `<defs><filter id="${f}" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="${(size * .07).toFixed(1)}"/></filter></defs>`
    + [`stroke="${c}" stroke-width="${w * 3}" opacity=".55" filter="url(#${f})"`, `stroke="${c}" stroke-width="${w}"`, `stroke="#FFFBEA" stroke-width="${(w * .35).toFixed(2)}"`]
      .map(e => `<text x="${x}" y="${y}" font-size="${size}" font-family="${font}" font-weight="${wt}" text-anchor="${anchor}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${e}>${text}</text>`).join(''); }

// 弧形字：沿圆弧排（角度 0 = 正右，-90 = 正上）。弧长要够，否则后半截字直接消失：字数 × 字号 × (0.7 + ls/字号) ≤ r × (a1 − a0) × π/180
export function arc(text, { cx, cy, r, size, font = FUTURA, c, ls = 4, a0 = -160, a1 = -20, wt = 500 } = {}) {
  const p = uid('ap'), rad = a => a * Math.PI / 180, P = a => `${(cx + r * Math.cos(rad(a))).toFixed(1)} ${(cy + r * Math.sin(rad(a))).toFixed(1)}`;
  return `<defs><path id="${p}" d="M${P(a0)}A${r} ${r} 0 0 1 ${P(a1)}"/></defs><text font-size="${size}" font-family="${font}" font-weight="${wt}" fill="${c}" letter-spacing="${ls}"><textPath href="#${p}" startOffset="50%" text-anchor="middle">${text}</textPath></text>`; }

// 飘带：中间一段 + 两端折回的尾巴（尾巴颜色更深）
export function ribbon(cx, cy, w, h, { fill = '#FF6B3D', dark = '#B8431F', text = '', size = 26, font = "'PingFang SC',sans-serif", c = '#fff', ls = 6, wt = 600 } = {}) {
  const x0 = cx - w / 2, x1 = cx + w / 2, t = h * .7;
  return `<path d="M${x0 - t} ${cy - h / 2 + 10}h${t + 12}v${h}h${-t - 12}l${t * .45} ${-h / 2}Z" fill="${dark}"/><path d="M${x1 + t} ${cy - h / 2 + 10}h${-t - 12}v${h}h${t + 12}l${-t * .45} ${-h / 2}Z" fill="${dark}"/>`
    + `<path d="M${x0 + 12} ${cy + h / 2 + 10}L${x0} ${cy + h / 2}V${cy - h / 2}H${x1}V${cy + h / 2}L${x1 - 12} ${cy + h / 2 + 10}Z" fill="${dark}" opacity=".9"/>`
    + `<path d="M${x0} ${cy - h / 2}Q${cx} ${cy - h / 2 - 8} ${x1} ${cy - h / 2}V${cy + h / 2}Q${cx} ${cy + h / 2 - 8} ${x0} ${cy + h / 2}Z" fill="${fill}"/>`
    + `<path d="M${x0 + 8} ${cy - h / 2 + 6}Q${cx} ${cy - h / 2 - 2} ${x1 - 8} ${cy - h / 2 + 6}" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="4 5" opacity=".55"/>`
    + (text ? `<text x="${cx}" y="${cy + size * .36 - 3}" font-size="${size}" font-family="${font}" font-weight="${wt}" fill="${c}" text-anchor="middle" letter-spacing="${ls}">${text}</text>` : ''); }

// 卷草花饰：一条波线，末端卷一个圈（flip=-1 朝左）
export function swash(x, y, w, { c = '#FFD66B', sw = 2.5, flip = 1 } = {}) {
  const k = flip;
  return `<path d="M${x} ${y}C${x + k * w * .3} ${y - 12} ${x + k * w * .55} ${y + 12} ${x + k * w * .8} ${y}c${k * 10} -6 ${k * 22} -2 ${k * 18} 8c${-k * 3} 8 ${-k * 15} 7 ${-k * 14} -1c${k * 1} -5 ${k * 7} -6 ${k * 9} -2" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"/>`
    + `<circle cx="${x - k * 8}" cy="${y}" r="${sw * 1.3}" fill="${c}"/>`; }

// 四角星
export const sparkle = (x, y, r, c = '#FFD66B', o = 1) => `<path d="M${x} ${y - r}C${x + r * .12} ${y - r * .12} ${x + r * .12} ${y - r * .12} ${x + r} ${y}C${x + r * .12} ${y + r * .12} ${x + r * .12} ${y + r * .12} ${x} ${y + r}C${x - r * .12} ${y + r * .12} ${x - r * .12} ${y + r * .12} ${x - r} ${y}C${x - r * .12} ${y - r * .12} ${x - r * .12} ${y - r * .12} ${x} ${y - r}Z" fill="${c}" opacity="${o}"/>`;

// 扇贝边徽章：外圈扇贝 + 两道圆环 + 中间留给字
export function badge(cx, cy, r, { fill = '#26262E', edge = '#FFD66B', ring2 = '#FFD66B', bumps = 24 } = {}) {
  let d = ''; for (let i = 0; i <= bumps; i++) { const a = i / bumps * Math.PI * 2, b = (i + .5) / bumps * Math.PI * 2, P = (rr, t) => `${(cx + rr * Math.cos(t)).toFixed(1)} ${(cy + rr * Math.sin(t)).toFixed(1)}`;
    d += i ? `Q${P(r * 1.07, a - Math.PI / bumps)} ${P(r, a)}` : `M${P(r, a)}`; void b; }
  return `<path d="${d}Z" fill="${edge}"/><circle cx="${cx}" cy="${cy}" r="${r * .9}" fill="${fill}"/><circle cx="${cx}" cy="${cy}" r="${r * .82}" fill="none" stroke="${ring2}" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="${r * .78}" fill="none" stroke="${ring2}" stroke-width="1" stroke-dasharray="2 4"/>`; }

// ======================= 店面 / 招牌构件 =======================
// 遮阳篷：条纹 + 扇贝下摆，返回 SVG 片段（左上角为原点，宽 w、高 h+10），自己包进位图层的 <svg>
export function awning(w, h, { n = 15, a = '#FF6B3D', b = '#FAF7EF', top = '#141833' } = {}) {
  const sw = w / n; let s = `<rect x="0" y="0" width="${w}" height="10" fill="${top}"/>`;
  for (let i = 0; i < n; i++) s += `<path d="M${(i * sw).toFixed(1)} 10H${((i + 1) * sw).toFixed(1)}V${h - 14}Q${((i + .5) * sw).toFixed(1)} ${h + 8} ${(i * sw).toFixed(1)} ${h - 14}Z" fill="${i % 2 ? b : a}"/>`;
  return s + `<path d="M0 ${h - 14}${Array.from({ length: n }, (_, i) => `Q${((i + .5) * sw).toFixed(1)} ${h + 8} ${((i + 1) * sw).toFixed(1)} ${h - 14}`).join('')}" fill="none" stroke="#0004" stroke-width="2"/><rect x="0" y="10" width="${w}" height="8" fill="#0002"/>`; }
// 跑马灯：沿一个矩形边框取灯泡位置；位图层画暗灯座（bulbsBase），叠层画两组交替亮的灯（bulbsChase，纯 SMIL，无 id）
export const bulbPts = (x, y, w, h, step = 34) => { const p = []; for (let t = x + 24; t <= x + w - 24; t += step) p.push([t, y], [t, y + h]); for (let t = y + 24; t <= y + h - 24; t += step) p.push([x, t], [x + w, t]); return p; };
export const bulbsBase = pts => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.5" fill="#5E4A22" stroke="#2A2010" stroke-width="2"/>`).join('');
export const bulbsChase = (pts, d = 1.1, c = '#FFD66B') => [0, 1].map(k => `<g>${pts.filter((_, i) => i % 2 === k).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="${c}" opacity=".28"/><circle cx="${x}" cy="${y}" r="5.5" fill="#FFF4CC"/>`).join('')}<animate attributeName="opacity" values="1;.12;1" dur="${d}s" begin="${k ? -d / 2 : 0}s" repeatCount="indefinite"/></g>`).join('');
