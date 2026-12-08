// 动作库：返回符合公众号限制的 SMIL 片段（无 id、无引用）。坐标 750 宽。
export const n = v => +(+v).toFixed(2);
const sp = (k, e) => ` calcMode="spline" keyTimes="${k.join(';')}" keySplines="${k.slice(1).map(() => e).join(';')}"`;
const even = v => v.map((_, i) => n(i / (v.length - 1)));
export const EASE = { io: '.45 0 .55 1', out: '.16 1 .3 1', in: '.7 0 .84 0', lin: '0 0 1 1' };
// 通用：v 为关键值数组。click=true 点击触发并停在末态；否则循环
export function anim(attr, v, d, { click, delay = 0, ease = 'io', once, keys } = {}) {
  return `<animate attributeName="${attr}" values="${v.join(';')}" dur="${d}s"${sp(keys || even(v), EASE[ease])}${when(click, delay, once)}/>`;
}
export function tf(type, v, d, { click, delay = 0, ease = 'io', once, keys } = {}) {
  return `<animateTransform attributeName="transform" type="${type}" values="${v.join(';')}" dur="${d}s"${sp(keys || even(v), EASE[ease])}${when(click, delay, once)}/>`;
}
const when = (c, d, once) => c ? ` begin="click${d ? ' + ' + d + 's' : ''}" fill="freeze"${once ? ' restart="never"' : ''}` : ` begin="${d}s" repeatCount="indefinite"`;
// 可点的组。定位在外层，动画在内层，热区随内层走
export const tap = (x, y, inner, [hx, hy, hw, hh], anims) => `<g transform="translate(${n(x)} ${n(y)})" style="pointer-events:auto"><g>${inner}<rect x="${n(hx)}" y="${n(hy)}" width="${n(hw)}" height="${n(hh)}" opacity="0"/>${anims}</g></g>`;
// 阻尼摆动：幅度 a 衰减到 end
export const damped = (a, k = 6, end = 0) => Array.from({ length: k * 2 + 1 }, (_, i) => i === k * 2 ? end : n(end + a * (i % 2 ? -1 : 1) * Math.exp(-i / k * 1.5) * (i ? 1 : 0)));
// 琴弦：可见的弦是 path 的填充（细带），透明宽描边当热区，所以手指不必点得很准
export function string(x, y, w, amp, sw, c, hot = 80) {
  const s = sw / 2, d = a => `M0 ${-s}Q${w / 2} ${n(a - s)} ${w} ${-s}V${s}Q${w / 2} ${n(a + s)} 0 ${s}Z`;
  return `<g transform="translate(${x} ${y})" style="pointer-events:auto"><path d="${d(0)}" fill="${c}" stroke="#000" stroke-opacity="0" stroke-width="${hot - sw}" pointer-events="all">${anim('d', damped(amp * 2, 8).map(d), 1.6, { click: 1 })}</path></g>`;
}
// 纵波点阵：每列一条 path，依次左右摆动
export function wave(x, y, cols, rows, gx, gy, r, amp, d, c) {
  let s = ''; for (let i = 0; i < cols; i++) { let p = ''; for (let j = 0; j < rows; j++) p += `M0 ${j * gy}h.1`;
    s += `<g transform="translate(${n(x + i * gx)} ${y})"><path d="${p}">${`<animateTransform attributeName="transform" type="translate" values="${-amp} 0;${amp} 0;${-amp} 0" dur="${d}s" begin="${n(-(cols - i) * d / 9)}s" calcMode="spline" keyTimes="0;.5;1" keySplines=".37 0 .63 1;.37 0 .63 1" repeatCount="indefinite"/>`}</path></g>`; }
  return `<g fill="none"${c ? ` stroke="${c}"` : ''} stroke-width="${r * 2}" stroke-linecap="round">${s}</g>`;
}
// 同心扩散环
export const rings = (x, y, r0, r1, k, d, c, sw) => Array.from({ length: k }, (_, i) => `<circle cx="${x}" cy="${y}" r="${r0}" fill="none" stroke="${c}" stroke-width="${sw}" opacity="0"><animate attributeName="r" values="${r0};${r1}" dur="${d}s" begin="${n(i * d / k)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;0" dur="${d}s" begin="${n(i * d / k)}s" repeatCount="indefinite"/></circle>`).join('');
// 点击后沿路径自绘（动画挂 g，path 继承 dash）
export const draw = (d, len, c, sw, d1, hot) => `<g style="pointer-events:auto" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${n(len)} ${n(len + 50)}" stroke-dashoffset="${n(len + sw)}"><path d="${d}"/><rect x="${hot[0]}" y="${hot[1]}" width="${hot[2]}" height="${hot[3]}" fill="#000" opacity="0" stroke="none"/><animate attributeName="stroke-dashoffset" values="${n(len + sw)};0" dur="${d1}s" begin="click" fill="freeze"/></g>`;
// 竖条幕布：k 条各自独立，读者一条条拉开
export const strips = (x, y, w, h, k, fill) => Array.from({ length: k }, (_, i) => tap(x + i * w / k, y, `<rect width="${n(w / k + 1)}" height="${h}" fill="${fill(i)}"/>`, [0, 0, w / k, h], tf('translate', ['0 0', `0 ${i % 2 ? h + 40 : -h - 40}`], .8, { click: 1, ease: 'out', once: 1 }))).join('');
export const svg = (h, s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 750 ${h}" width="100%" font-family="sans-serif">${s}</svg>`;

// ======================= 扩展动作库 =======================
// 命名约定：参数里的 c 是颜色，d 是时长（秒）。所有点击动作只依赖“被点的元素或其祖先”，不用 id。
const pe = 'style="pointer-events:auto"';
const g0 = (x, y, s) => `<g transform="translate(${n(x)} ${n(y)})">${s}</g>`;
const hot = (w, h, x = 0, y = 0) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="#000" opacity="0"/>`;
// ---- 揭示 ----
// 双开幕布：左右两扇各自可点，向外滑出
export const curtain = (x, y, w, h, c = '#8e2b2b', c2 = '#000') => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" overflow="hidden">${[0, 1].map(i => tap(x + i * w / 2, y, `<rect width="${n(w / 2 + 1)}" height="${h}" fill="${c}"/>${Array.from({ length: 4 }, (_, k) => `<rect x="${n(k * w / 8 + w / 32)}" width="${n(w / 40)}" height="${h}" fill="${c2}" opacity=".12"/>`).join('')}`, [0, 0, w / 2, h], tf('translate', ['0 0', `${i ? '' : '-'}${n(w / 2 + 20)} 0`], 1, { click: 1, once: 1, ease: 'io' }))).join('')}</svg>`;
// 百叶：k 条，一次点击依次翻开（嵌套延迟）；每条以自身中线缩成 0
export function blinds(x, y, w, h, k, c = '#1c1c1c', d = .7) { const hh = h / k; let p = ''; for (let i = 0; i < k; i++) p += `M0 ${n(i * hh + hh / 2)}H${w}`; return `<g transform="translate(${x} ${y})" ${pe} stroke="${c}" stroke-width="${n(hh + 1)}" fill="none"><path d="${p}"/>${hot(w, h)}<animate attributeName="stroke-width" values="${n(hh + 1)};0" dur="${d}s" begin="click" fill="freeze" restart="never" calcMode="spline" keyTimes="0;1" keySplines=".5 0 .3 1"/></g>`; }
// 快门/光圈：粗描边圆挖孔，点击后孔张开（stroke-width → 0）
export const iris = (cx, cy, r, c = '#111', d = 1.2) => `<g ${pe} stroke="${c}" stroke-width="${r}"><circle cx="${cx}" cy="${cy}" r="${n(r / 2)}" fill="none"/>${hot(2 * r, 2 * r, cx - r, cy - r).replace('/>', ' stroke="none"/>')}<animate attributeName="stroke-width" values="${r};0" dur="${d}s" begin="click" fill="freeze" restart="never" calcMode="spline" keyTimes="0;1" keySplines=".5 0 .2 1"/></g>`;
// 刮开：网格小块，每块单独点掉
export const scratch = (x, y, w, h, cols, rows, c = '#bdb6a8') => { let s = ''; const cw = w / cols, ch = h / rows; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) s += tap(x + i * cw + cw / 2, y + j * ch + ch / 2, `<rect x="${n(-cw / 2)}" y="${n(-ch / 2)}" width="${n(cw + 1)}" height="${n(ch + 1)}" fill="${c}"/>`, [-cw / 2, -ch / 2, cw, ch], tf('scale', ['1', '0'], .35, { click: 1, once: 1, ease: 'in' })); return s; };
// 一叠卡片：最上面先点，飞出后露出下一张（倒序写入）
export const stack = (x, y, w, h, cards, { r = 3 } = {}) => cards.map((inner, i) => tap(x, y, `<g transform="rotate(${(i % 2 ? r : -r) * (i ? 1 : 0)} ${w / 2} ${h / 2})">${inner}</g>`, [0, 0, w, h], tf('translate', ['0 0', `${i % 2 ? 900 : -900} ${-80}`], .7, { click: 1, once: 1, ease: 'in' }))).reverse().join('');
// ---- 出现 ----
// 点哪儿出现什么：被点的就是那块透明的组，出现时从放大砸下（盖章、点赞、答案）
export const appear = (x, y, inner, [hx, hy, hw, hh], { from = 1.8, d = .35 } = {}) => `<g transform="translate(${n(x)} ${n(y)})" ${pe}><g opacity="0">${inner}${hot(hw, hh, hx, hy)}${anim('opacity', [0, 1], .12, { click: 1, once: 1 })}${tf('scale', [from, .92, 1], d, { click: 1, once: 1, keys: [0, .7, 1] })}</g></g>`;
// 翻牌：背面是正面的父元素。点正面：整体收窄、正面消失、再展开露出背面
export const flip = (x, y, w, h, front, back) => `<g transform="translate(${n(x + w / 2)} 0)" ${pe}><g>${g0(-w / 2, y, back)}<g>${g0(-w / 2, y, front + hot(w, h))}<set attributeName="visibility" to="hidden" begin="click + 0.3s" fill="freeze"/></g>${tf('scale', ['1 1', '0 1', '1 1'], .6, { click: 1, once: 1 })}</g></g>`;
// 问答：每个选项点开显示自己的判语（对/错），选项之间互不影响
export const quiz = (x, y, w, h, opts, { gap = 20, ok = '#2f7a4f', no = '#a33a2c' } = {}) => opts.map(([label, right, note], i) => `<g transform="translate(${x} ${y + i * (h + gap)})"><rect width="${w}" height="${h}" rx="${h / 2}" fill="#fff" stroke="#222" stroke-width="3"/><text x="${h * .6}" y="${n(h * .64)}" font-size="${n(h * .4)}" font-weight="bold" fill="#222">${label}</text></g>${appear(x, y + i * (h + gap), `<rect width="${w}" height="${h}" rx="${h / 2}" fill="${right ? ok : no}"/><text x="${h * .6}" y="${n(h * .64)}" font-size="${n(h * .36)}" font-weight="bold" fill="#fff">${right ? '✓ ' : '✗ '}${note}</text>`, [0, 0, w, h], { from: 1.06, d: .3 })}`).join('');
// 逐字出现（自动）。每个字单独 text，只动 opacity（fill-opacity 动画会被删）
export const typewriter = (x, y, s, str, { c = '#222', at = 0, step = .08, f = 'sans-serif', wt = 'bold' } = {}) => [...str].map((ch, i) => `<text x="${n(x + i * s)}" y="${y}" font-size="${s}" font-weight="${wt}" fill="${c}" font-family="${f}" opacity="0">${ch}<animate attributeName="opacity" values="0;1" dur=".12s" begin="${n(at + i * step)}s" fill="freeze"/></text>`).join('');
// 荧光笔：盖在位图文字上的半透明条，自动或点击展开
export const marker = (x, y, w, h, { c = '#ffd400', o = .45, at = .5, d = .6, click = 0 } = {}) => `<g ${click ? pe : ''} stroke="${c}" stroke-width="${h}" opacity="${o}" fill="none" stroke-dasharray="${w} ${w + 10}" stroke-dashoffset="${w}"><path d="M${x} ${n(y + h / 2)}h${w}"/>${click ? hot(w, h * 3, x, y - h) : ''}<animate attributeName="stroke-dashoffset" values="${w};0" dur="${d}s" begin="${click ? 'click' : at + 's'}" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".3 0 .2 1"/></g>`;
// ---- 聚焦 ----
// 聚光：点一下，整张图暗下去，只留一个圆孔照着细节，并出现说明
export const spotlight = (cx, cy, r, [W, H], note = '', { c = '#000', o = .72, fs = 30 } = {}) => { const R = Math.hypot(W, H); return `<g ${pe} opacity="0"><circle cx="${cx}" cy="${cy}" r="${n(r + R / 2)}" fill="none" stroke="${c}" stroke-width="${n(R)}" opacity="${o}"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="10 8"/>${note ? `<text x="${cx}" y="${n(cy + r + fs * 1.6)}" font-size="${fs}" font-weight="bold" fill="#fff" text-anchor="middle">${note}</text>` : ''}${hot(W, H)}${anim('opacity', [0, 1], .5, { click: 1, once: 1 })}</g>`; };
// ---- 顺序 ----
// 嵌套步进：同一处连点 k 次，每次只走一步（每层热区点后让位）
export function stepper(inner, k, [dx, dy], [hx, hy, hw, hh], { d = .7 } = {}) { let g = inner; for (let i = 0; i < k; i++) g = `<g>${g}<rect x="${hx}" y="${hy}" width="${hw}" height="${hh}" opacity="0"><animate attributeName="width" values="0;0" dur=".01s" begin="click + 0.1s" fill="freeze"/></rect>${tf('translate', ['0 0', `${n(dx)} ${n(dy)}`], d, { click: 1, once: 1 })}</g>`; return `<g ${pe}>${g}</g>`; }
// 沿路径走（inline path，不用 mpath）
// 沿路径走：path 用相对坐标、从 0 0 起（如 "M0 0c140 -300 340 100 600 -260"），[sx,sy] 是起点。点之前停在起点
export const walk = (inner, [sx, sy], d, dur, { click = 1, rotate = 'auto' } = {}) => `<g transform="translate(${sx} ${sy})" ${click ? pe : ''}><g>${inner}<animateMotion path="${d}" dur="${dur}s" rotate="${rotate}" fill="freeze" ${click ? 'begin="click" restart="never"' : 'begin="0s" repeatCount="indefinite"'} calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines=".45 0 .55 1"/></g></g>`;
// 抛物线飞到位
export const flyTo = (x, y, inner, hb, [dx, dy], { arc = 80, d = .9 } = {}) => tap(x, y, inner, hb, tf('translate', ['0 0', `${n(dx / 2)} ${n(dy / 2 - arc)}`, `${n(dx)} ${n(dy)}`], d, { click: 1, once: 1, keys: [0, .5, 1] }));
// 掉落弹跳（自动入场）
export const drop = (x, y, inner, { from = -300, at = 0, d = 1 } = {}) => `<g transform="translate(${n(x)} ${n(y)})"><g transform="translate(0 ${from})">${inner}${tf('translate', [`0 ${from}`, '0 0', '0 -26', '0 0', '0 -7', '0 0'], d, { delay: at, keys: [0, .45, .62, .78, .9, 1] }).replace('repeatCount="indefinite"', 'fill="freeze"')}</g></g>`;
// ---- 数量 ----
// 数字滚动：每位一列 0–9，向上滚到目标值（自动或点击）
export function counter(x, y, value, { s = 96, c = '#222', at = .3, d = 1.6, f = 'sans-serif' } = {}) { const ds = String(value).split(''), w = s * .62; let o = ''; ds.forEach((ch, i) => { if (!/\d/.test(ch)) { o += `<text x="${n(i * w)}" y="${s}" font-size="${s}" font-weight="bold" fill="${c}" font-family="${f}">${ch}</text>`; return; } const k = +ch + 10, col = Array.from({ length: k + 1 }, (_, j) => `<text x="${n(i * w)}" y="${n(s + j * s * 1.2)}" font-size="${s}" font-weight="bold" fill="${c}" font-family="${f}">${j % 10}</text>`).join(''); o += `<g>${col}<animateTransform attributeName="transform" type="translate" values="0 0;0 ${n(-k * s * 1.2)}" dur="${n(d + i * .25)}s" begin="${at}s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".2 .7 .2 1"/></g>`; }); return `<svg x="${x}" y="${y}" width="${n(ds.length * w + 10)}" height="${n(s * 1.25)}" viewBox="0 0 ${n(ds.length * w + 10)} ${n(s * 1.25)}" overflow="hidden">${o}</svg>`; }
// 柱状生长：从基线长出（自动或点击）
export const bars = (x, base, vals, { w = 60, gap = 30, max = 300, c = '#222', at = .2 } = {}) => `<g transform="translate(${x} ${base})">${vals.map((v, i) => `<g transform="scale(1 0)"><rect x="${n(i * (w + gap))}" y="${n(-v * max)}" width="${w}" height="${n(v * max)}" fill="${Array.isArray(c) ? c[i % c.length] : c}"/>${tf('scale', ['1 0', '1 1'], .9, { delay: n(at + i * .15), ease: 'out' }).replace('repeatCount="indefinite"', 'fill="freeze"')}</g>`).join('')}</g>`;
// 进度环
export const ring = (cx, cy, r, p, { c = '#222', bg = '#ddd', sw = 18, at = .3, d = 1.4 } = {}) => { const L = n(2 * Math.PI * r); return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${bg}" stroke-width="${sw}"/><g transform="translate(${cx} ${cy}) rotate(-90)"><circle r="${r}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${L} ${L}" stroke-dashoffset="${L}"><animate attributeName="stroke-dashoffset" values="${L};${n(L * (1 - p))}" dur="${d}s" begin="${at}s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".3 0 .2 1"/></circle></g>`; };
// ---- 氛围（循环，克制使用，旧手机会卡）----
export const float = (inner, { amp = 10, d = 3.2, at = 0 } = {}) => `<g>${inner}${tf('translate', ['0 0', `0 ${-amp}`, '0 0'], d, { delay: -at })}</g>`;
export const breathe = (x, y, inner, { k = 1.06, d = 2.4 } = {}) => `<g transform="translate(${x} ${y})"><g>${inner}${tf('scale', ['1', k, '1'], d)}</g></g>`;
export const sway = (x, y, inner, { a = 4, d = 3 } = {}) => `<g transform="translate(${x} ${y})"><g>${inner}${tf('rotate', [-a, a, -a], d)}</g></g>`;
export const flicker = (inner, { d = 1.7 } = {}) => `<g>${inner}<animate attributeName="opacity" values="1;.82;.95;.7;1;.9;1" dur="${d}s" begin="0s" repeatCount="indefinite"/></g>`;
// 雨 / 雪 / 落叶：k 个粒子，负 begin 错相，首帧就在下落中
export function fall(x, y, w, h, k, { kind = 'rain', c = '#9fb6d8', d = 1.2, seed = 3 } = {}) { const r = (q => () => (q = q * 16807 % 2147483647) / 2147483647)(seed * 31 + 7); let s = ''; for (let i = 0; i < k; i++) { const px = n(x + r() * w), dd = n(d * (.7 + r() * .6)), b = n(-r() * dd), shape = kind === 'rain' ? `<path d="M0 0l-6 26" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/>` : kind === 'snow' ? `<circle r="${n(3 + r() * 4)}" fill="${c}"/>` : `<path d="M0 0q10 -8 18 4q-10 8 -18 -4z" fill="${c}"/>`; s += `<g transform="translate(${px} ${y})"><g>${shape}<animateTransform attributeName="transform" type="translate" values="0 -30;${kind === 'rain' ? -20 : n((r() - .5) * 80)} ${h}" dur="${dd}s" begin="${b}s" repeatCount="indefinite"/></g></g>`; } return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" overflow="hidden" pointer-events="none">${s}</svg>`; }
export const twinkle = (pts, { c = '#fff', d = 2 } = {}) => pts.map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"><animate attributeName="opacity" values=".15;1;.15" dur="${n(d + i % 3 * .7)}s" begin="${n(-i * .37)}s" repeatCount="indefinite"/></circle>`).join('');
// ---- 提示（放在折叠封条或可点物附近）----
export const hintTap = (x, y, c = '#fff') => `<g transform="translate(${x} ${y})" pointer-events="none"><circle r="10" fill="${c}"/><circle r="10" fill="none" stroke="${c}" stroke-width="4"><animate attributeName="r" values="10;40" dur="1.4s" begin="0s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="1.4s" begin="0s" repeatCount="indefinite"/></circle></g>`;
export const hintArrow = (x, y, c = '#fff', dir = 1) => `<g transform="translate(${x} ${y})" pointer-events="none"><g fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"><path d="M-16 ${-8 * dir}L0 ${8 * dir}L16 ${-8 * dir}"/>${tf('translate', ['0 0', `0 ${10 * dir}`, '0 0'], 1.2)}</g></g>`;

// ======================= 互动玩法（读者参与） =======================
// 寻宝 / 找不同：画面上藏着若干透明热区，点中的地方圈出来并标注；可配一句“找到了 k/n”
export const hunt = (spots, { c = '#E2402C', r = 46, fs = 24 } = {}) => spots.map(([x, y, label = '']) => appear(x, y, `<circle r="${r}" fill="none" stroke="${c}" stroke-width="7"/><circle r="${r + 10}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 8"/>${label ? `<g transform="translate(0 ${r + fs + 12})"><rect x="${-label.length * fs * .55 - 12}" y="${-fs - 6}" width="${label.length * fs * 1.1 + 24}" height="${fs + 18}" rx="${(fs + 18) / 2}" fill="${c}"/><text y="0" font-size="${fs}" font-weight="bold" fill="#fff" text-anchor="middle">${label}</text></g>` : ''}`, [-r - 10, -r - 10, 2 * r + 20, 2 * r + 20], { from: 1.6, d: .35 })).join('');
// 记忆翻牌：网格卡片，每张各自翻面（背面是答案）。cards: [[正面html, 背面html], ...]
export const memory = (x, y, cols, cw, ch, gap, cards) => cards.map(([f, b], i) => flip(x + (i % cols) * (cw + gap), y + Math.floor(i / cols) * (ch + gap), cw, ch, f, b)).join('');
// 测一测：选项没有对错，点哪个就在选项下方展开对应的结果卡（结果卡就是那块可点区域本身，向下展开）
export const pick = (x, y, w, h, opts, { gap = 24, c = '#151515', fill = '#fff', res = 140 } = {}) => opts.map(([label, result, col], i) => { const yy = y + i * (h + gap); return `<g transform="translate(${x} ${yy})"><rect width="${w}" height="${h}" rx="${h / 2}" fill="${fill}" stroke="${c}" stroke-width="4"/><text x="${h * .5}" y="${n(h * .64)}" font-size="${n(h * .38)}" font-weight="bold" fill="${c}">${label}</text></g>` + appear(x, yy, `<rect width="${w}" height="${h}" rx="${h / 2}" fill="${col || c}"/><text x="${h * .5}" y="${n(h * .64)}" font-size="${n(h * .34)}" font-weight="bold" fill="#fff">${result}</text>`, [0, 0, w, h], { from: 1.04, d: .3 }); }).join('');
// 分支剧情：一个问题两条路，各自揭开一段后续（左右两块）
export const branch = (x, y, w, h, [a, b], { gap = 20 } = {}) => [a, b].map(([cover, after, col], i) => { const ww = (w - gap) / 2, xx = x + i * (ww + gap); return `<g transform="translate(${xx} ${y})"><rect width="${ww}" height="${h}" rx="20" fill="${col}"/>${cover}</g>` + appear(xx, y, `<rect width="${ww}" height="${h}" rx="20" fill="#151515"/>${after}`, [0, 0, ww, h], { from: 1.03, d: .3 }); }).join('');

// ======================= 位移抵消（点 A 让 B 动）=======================
// 外层 outer 平移 vals，内层 inner 同步反向平移 → inner 原地不动，但仍是外层后代：点 inner 里的热区就能带动 outer。
// 可多层嵌套（炉盖跳开 + 报告弹出）。两段动画共用参数，dur/delay/keys 天然一致。整套道具见 props.mjs
export const pair = (vals, d, outer, inner, { delay = 0, ease = 'io', keys } = {}) => { const inv = vals.map(v => String(v).split(' ').map(q => n(-q)).join(' ')); return `<g>${outer}${tf('translate', vals, d, { click: 1, once: 1, delay, ease, keys })}<g>${inner}${tf('translate', inv, d, { click: 1, once: 1, delay, ease, keys })}</g></g>`; };
