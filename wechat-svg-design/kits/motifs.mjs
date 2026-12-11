// 各风格的招牌构件。全部返回绝对定位的 HTML 片段，用于位图层（配合 photo.mjs 的 page）。
// 原则：构件是材料，不是模板——一篇只挑一两件做记忆点，其余靠留白和字。
const A = (x, y, w, h, e = '') => `position:absolute;left:${x}px;top:${y}px;${w != null ? `width:${w}px;` : ''}${h != null ? `height:${h}px;` : ''}${e}`;
export const F = { song: "'Songti SC','STSong',serif", hei: "'PingFang SC',sans-serif", kai: "'Kaiti SC','STKaiti',serif", xing: "'Xingkai SC','Kaiti SC',serif", li: "'Libian SC','Kaiti SC',serif", wei: "'Weibei SC','Kaiti SC',serif", round: "'Yuanti SC','PingFang SC',sans-serif", didot: "'Didot','Bodoni 72',serif", bodoni: "'Bodoni 72',serif", futura: "'Futura',sans-serif", type: "'American Typewriter','Courier New',monospace", mono: "'Courier New',monospace", rock: "'Rockwell',serif", cond: "'Avenir Next Condensed',sans-serif", baoli: "'Baoli SC','Songti SC',serif", hand: "'Hannotate SC','Kaiti SC',serif", pen: "'HanziPen SC','Kaiti SC',serif", wawa: "'Wawati SC','Yuanti SC',sans-serif", yuppy: "'Yuppy SC','PingFang SC',sans-serif", lanting: "'Lantinghei SC','PingFang SC',sans-serif", script: "'Snell Roundhand','Savoye LET',cursive" };
// 文字（横排）
export const T = (x, y, w, s, html, { f = F.hei, c = '#222', wt = 400, a = 'left', lh = 1.6, ls = 0, r = 0, e = '' } = {}) => `<div style="${A(x, y, w, null, `font:${wt} ${s}px/${lh} ${f};color:${c};text-align:${a};letter-spacing:${ls}px;${r ? `transform:rotate(${r}deg);transform-origin:0 0;` : ''}${e}`)}">${html}</div>`;
// 竖排（右起）
export const V = (x, y, h, s, html, { f = F.song, c = '#222', wt = 400, ls = 0, lh = 1.5, e = '' } = {}) => `<div style="${A(x, y, null, h, `writing-mode:vertical-rl;font:${wt} ${s}px/${lh} ${f};color:${c};letter-spacing:${ls}px;${e}`)}">${html}</div>`;
export const rule = (x, y, w, c = '#222', t = 2) => `<div style="${A(x, y, w, t, `background:${c}`)}"></div>`;
// ---------- 东方
// 印章：阳文（朱底白字）/ 阴文（白底朱字框）
export const seal = (x, y, s, chars, { c = '#b8322a', yang = true, f = F.li, r = -3 } = {}) => { const n = [...chars], k = n.length > 2 ? 2 : 1, col = n.length > 2 ? Math.ceil(n.length / 2) : n.length; return `<div style="${A(x, y, s, s, `transform:rotate(${r}deg);${yang ? `background:${c};` : `border:${s * .06}px solid ${c};`}border-radius:${s * .08}px;display:grid;grid-template-columns:repeat(${k},1fr);grid-auto-flow:column;grid-template-rows:repeat(${col},1fr);direction:rtl;padding:${s * .1}px;filter:url(#rough);opacity:.92`)}">${n.map(ch => `<span style="font:${s * (k > 1 ? .36 : n.length > 1 ? .4 : .62)}px/1 ${f};color:${yang ? '#fbf3e4' : c};display:flex;align-items:center;justify-content:center">${ch}</span>`).join('')}</div>`; };
// 一笔飞白：用位移噪声把直线变成毛笔
export const brush = (x, y, w, h, { c = '#1b1a18', seed = 3, o = .9 } = {}) => `<svg style="${A(x, y, w, h)}" viewBox="0 0 ${w} ${h}"><filter id="br${seed}"><feTurbulence type="fractalNoise" baseFrequency="0.02 0.4" numOctaves="3" seed="${seed}"/><feDisplacementMap in="SourceGraphic" scale="${h * .5}"/></filter><path d="M${h * .3} ${h * .55}C${w * .3} ${h * .25} ${w * .6} ${h * .8} ${w - h * .3} ${h * .45}" stroke="${c}" stroke-width="${h * .42}" stroke-linecap="round" fill="none" opacity="${o}" filter="url(#br${seed})"/></svg>`;
// 远山：多层淡墨山峦
export function mountains(x, y, w, h, { c = '#2a3a38', layers = 4, seed = 2 } = {}) { const r = (k => () => (k = k * 16807 % 2147483647) / 2147483647)(seed * 131 + 9); let s = ''; for (let i = 0; i < layers; i++) { let d = `M0 ${h}`; const base = h * (.25 + i * .17), amp = h * (.26 - i * .04); for (let q = 0; q <= w; q += 8) d += `L${q} ${(base - amp * Math.pow(Math.abs(Math.sin(q / w * Math.PI * (1.3 + i * .4) + r() * .02 + i)), 1.6) - Math.sin(q / 23 + i) * 4).toFixed(1)}`; s += `<path d="${d}L${w} ${h}Z" fill="${c}" opacity="${(.16 + i * .2).toFixed(2)}"/>`; } return `<svg style="${A(x, y, w, h, 'filter:blur(.6px)')}" viewBox="0 0 ${w} ${h}">${s}</svg>`; }
// 回纹 / 云纹边
export const meander = (x, y, w, c = '#b8322a', s = 18) => `<div style="${A(x, y, w, s, `background:${c};-webkit-mask:url(&quot;data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='36' height='36' viewBox='0 0 36 36'%3E%3Cpath d='M2 34V2h32v26H10V10h16v10h-8' fill='none' stroke='%23000' stroke-width='4'/%3E%3C/svg%3E&quot;) 0 0/${s}px ${s}px`)}"></div>`;
// ---------- 电影
export const subtitle = (x, y, w, html, { s = 30, c = '#f6f0dc' } = {}) => T(x, y, w, s, html, { a: 'center', c, wt: 500, e: 'text-shadow:0 2px 2px #000,0 0 8px #000' });
export const slate = (x, y, items, { c = '#e6a640', s = 18 } = {}) => T(x, y, 700, s, items.join('<span style="opacity:.35">　/　</span>'), { f: F.mono, c, ls: 2, wt: 600 });
export const timecode = (x, y, tc, { c = '#f2efe6', s = 22 } = {}) => T(x, y, 300, s, `<span style="color:#e8442d">●</span> ${tc}`, { f: F.mono, c, ls: 3, wt: 600 });
// ---------- 档案
export const ticket = (x, y, w, h, inner, { c = '#efe4c8', ink = '#2b2623', r = 0, stub = 'Nº 0001' } = {}) => `<div style="${A(x, y, w, h, `transform:rotate(${r}deg);filter:drop-shadow(0 6px 10px #0003)`)}"><div style="position:absolute;inset:0;background:${c};-webkit-mask:radial-gradient(circle at 0 50%,transparent 14px,#000 15px) left/51% 100% no-repeat,radial-gradient(circle at 100% 50%,transparent 14px,#000 15px) right/51% 100% no-repeat"></div><div style="${A(w * .74, 10, 0, h - 20, `border-left:3px dashed ${ink}55`)}"></div><div style="${A(w * .74, 0, w * .26, h, `display:flex;align-items:center;justify-content:center;font:22px/1 ${F.mono};color:${ink};writing-mode:vertical-rl;letter-spacing:2px`)}">${stub}</div><div style="${A(26, 18, w * .7 - 26, h - 36)}">${inner}</div></div>`;
export const rubber = (x, y, text, { c = '#b8322a', s = 34, r = -8, f = F.cond } = {}) => `<div style="${A(x, y, null, null, `transform:rotate(${r}deg);border:4px solid ${c};border-radius:6px;padding:4px 14px;font:700 ${s}px/1.1 ${f};color:${c};letter-spacing:3px;filter:url(#rough);opacity:.85`)}">${text}</div>`;
export const tag = (x, y, w, h, inner, { c = '#d9b98a', r = 6 } = {}) => `<div style="${A(x, y, w, h, `transform:rotate(${r}deg);filter:drop-shadow(0 5px 8px #0003)`)}"><div style="position:absolute;inset:0;background:${c};clip-path:polygon(18% 0,100% 0,100% 100%,18% 100%,0 50%)"></div><div style="${A(w * .1, h / 2 - 9, 18, 18, 'border-radius:50%;background:#f4ead6;box-shadow:inset 0 0 0 3px #8a7350')}"></div><div style="${A(w * .26, 10, w * .7, h - 20)}">${inner}</div></div>`;
export const redact = (x, y, w, h = 26, c = '#161413') => `<div style="${A(x, y, w, h, `background:${c};filter:url(#rough)`)}"></div>`;
// ---------- 摩登（装饰艺术）
export const sunburst = (x, y, r, { c = '#c9a45a', n = 28, a0 = 180, a1 = 360, w = 2 } = {}) => { let s = ''; for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; s += `<path d="M${r} ${r}L${(r + Math.cos(a) * r).toFixed(1)} ${(r + Math.sin(a) * r).toFixed(1)}"/>`; } return `<svg style="${A(x - r, y - r, 2 * r, 2 * r)}" viewBox="0 0 ${2 * r} ${2 * r}" stroke="${c}" stroke-width="${w}">${s}${[.25, .5, .75].map(k => `<circle cx="${r}" cy="${r}" r="${r * k}" fill="none"/>`).join('')}</svg>`; };
export const decoFrame = (x, y, w, h, { c = '#c9a45a', s = 22 } = {}) => { const st = (o) => `M${o + s} ${o}H${w - o - s}V${o + s / 2}H${w - o - s / 2}V${o + s}H${w - o}V${h - o - s}H${w - o - s / 2}V${h - o - s / 2}H${w - o - s}V${h - o}H${o + s}V${h - o - s / 2}H${o + s / 2}V${h - o - s}H${o}V${o + s}H${o + s / 2}V${o + s / 2}H${o + s}Z`; return `<svg style="${A(x, y, w, h)}" viewBox="0 0 ${w} ${h}" fill="none" stroke="${c}"><path d="${st(2)}" stroke-width="3"/><path d="${st(12)}" stroke-width="1.2"/></svg>`; };
export const chevrons = (x, y, w, h, c = '#c9a45a', k = 6) => `<svg style="${A(x, y, w, h)}" viewBox="0 0 ${w} ${h}" fill="none" stroke="${c}" stroke-width="2">${Array.from({ length: k }, (_, i) => `<path d="M0 ${h - i * h / k}L${w / 2} ${h - i * h / k - h / k * .8}L${w} ${h - i * h / k}"/>`).join('')}</svg>`;
// ---------- 西海岸（70 年代加州）
export const stripes = (x, y, w, h, cs, { arch = false } = {}) => arch ? `<svg style="${A(x, y, w, h)}" viewBox="0 0 ${w} ${h}">${cs.map((c, i) => `<path d="M${i * w / cs.length / 2} ${h}A${w / 2 - i * w / cs.length / 2} ${w / 2 - i * w / cs.length / 2} 0 0 1 ${w - i * w / cs.length / 2} ${h}Z" fill="${c}"/>`).join('')}</svg>` : `<div style="${A(x, y, w, h, `background:linear-gradient(${cs.map((c, i) => `${c} ${i / cs.length * 100}% ${(i + 1) / cs.length * 100}%`).join(',')})`)}"></div>`;
// 波浪字：沿正弦路径排字
export const wavyText = (x, y, w, s, text, { c = '#222', f = F.futura, wt = 700, amp = 18, ls = 0, stroke = '' } = {}) => { let d = `M0 ${amp + s}`; for (let q = 0; q <= w; q += 10) d += `L${q} ${(amp + s + Math.sin(q / w * Math.PI * 2) * amp).toFixed(1)}`; return `<svg style="${A(x, y, w, s * 1.5 + amp * 2, 'overflow:visible')}" viewBox="0 0 ${w} ${s * 1.5 + amp * 2}"><path id="wv${x}${y}" d="${d}" fill="none"/><text font-family="${f.replace(/'/g, '')}" font-weight="${wt}" font-size="${s}" fill="${c}" letter-spacing="${ls}" ${stroke ? `stroke="${stroke}" stroke-width="${s * .06}" paint-order="stroke"` : ''}><textPath href="#wv${x}${y}" startOffset="50%" text-anchor="middle">${text}</textPath></text></svg>`; };
export const palm = (x, y, h, c = '#1e2a2a') => { let s = `<path d="M${h * .02} ${h}Q${h * .1} ${h * .5} ${h * .02} ${h * .2}" stroke="${c}" stroke-width="${h * .045}" fill="none"/>`; for (let i = 0; i < 7; i++) { const a = -150 + i * 32; s += `<path transform="translate(${h * .02} ${h * .2}) rotate(${a})" d="M0 0Q${h * .18} -${h * .1} ${h * .34} ${h * .04}Q${h * .18} -${h * .02} 0 0Z" fill="${c}"/>`; } return `<svg style="${A(x - h * .4, y, h * .9, h, 'overflow:visible')}" viewBox="-${h * .4} 0 ${h * .9} ${h}">${s}</svg>`; };
// ---------- 杂志
export const dropcap = (ch, { s = 96, c = '#111', f = F.didot } = {}) => `<span style="float:left;font:400 ${s}px/.8 ${f};color:${c};margin:${s * .08}px ${s * .12}px 0 0">${ch}</span>`;
export const folio = (x, y, w, l, r, { c = '#111', s = 16 } = {}) => T(x, y, w, s, `<span>${l}</span><span style="float:right">${r}</span>`, { f: F.futura, c, ls: 3 });
// 共享滤镜：粗糙边（印章、橡皮章、涂黑）
export const DEFS = `<svg width="0" height="0" style="position:absolute"><filter id="rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="4" result="n"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.6 0 0 0 2.05" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in" result="cut"/><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="1" result="w"/><feDisplacementMap in="cut" in2="w" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`;

// ---------- 小动物头像（角色说话时用）：纯矢量、无 id，位图层和点击叠层都能用
// critter(kind, mood) 返回以 (0,0) 为中心、约 100×100 的 SVG 片段。kind: cat | dog | bunny；mood: happy | worry | normal
export function critter(kind = 'cat', mood = 'normal', o = {}) {
  const ink = o.ink || '#3A2E2A', blush = o.blush || '#F7A6A6';
  const eyes = mood === 'happy' ? `<path d="M-22 2q7 -9 14 0M8 2q7 -9 14 0" fill="none" stroke="${ink}" stroke-width="4.5" stroke-linecap="round"/>`
    : `<circle cx="-15" cy="2" r="${mood === 'worry' ? 5 : 6}" fill="${ink}"/><circle cx="15" cy="2" r="${mood === 'worry' ? 5 : 6}" fill="${ink}"/><circle cx="-13" cy="0" r="2" fill="#fff"/><circle cx="17" cy="0" r="2" fill="#fff"/>`;
  const brows = mood === 'worry' ? `<path d="M-24 -12l12 4M24 -12l-12 4" stroke="${ink}" stroke-width="3.5" stroke-linecap="round"/>` : '';
  const mouth = mood === 'worry' ? `<path d="M-7 20q7 -6 14 0" fill="none" stroke="${ink}" stroke-width="3.5" stroke-linecap="round"/>` : `<path d="M-9 15q4.5 6 9 0q4.5 6 9 0" fill="none" stroke="${ink}" stroke-width="3.5" stroke-linecap="round"/>`;
  const cheeks = `<ellipse cx="-27" cy="14" rx="8" ry="5" fill="${blush}" opacity=".85"/><ellipse cx="27" cy="14" rx="8" ry="5" fill="${blush}" opacity=".85"/>`;
  const sweat = mood === 'worry' ? `<path d="M34 -22q6 9 0 13q-6 -4 0 -13z" fill="#8FC9F2" stroke="${ink}" stroke-width="2"/>` : '';
  const face = (c) => `<ellipse cx="0" cy="6" rx="44" ry="38" fill="${c}" stroke="${ink}" stroke-width="4"/>`;
  if (kind === 'cat') { // 三花：白脸，一耳橘一耳黑，额头一块橘斑
    return `<path d="M-40 -14L-34 -48L-12 -30Z" fill="#F2A65A" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/><path d="M40 -14L34 -48L12 -30Z" fill="#3A2E2A" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/><path d="M-33 -22L-31 -40L-20 -30Z" fill="#F7B6B6"/>${face('#FFFDF8')}<path d="M-20 -30q-16 4 -22 24q14 -2 26 -14q2 -6 -4 -10z" fill="#F2A65A"/>${eyes}${brows}${cheeks}<path d="M-3 9h6l-3 3z" fill="${ink}"/>${mouth}<path d="M-46 10h-14M-46 16l-13 4M46 10h14M46 16l13 4" stroke="${ink}" stroke-width="2.5" stroke-linecap="round"/>${sweat}`;
  }
  if (kind === 'dog') { // 小狗关员：耷拉耳 + 海关帽
    return `<path d="M-38 -14q-18 4 -16 34q12 4 18 -10z" fill="#B9874F" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/><path d="M38 -14q18 4 16 34q-12 4 -18 -10z" fill="#B9874F" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>${face('#F3D9A8')}<ellipse cx="0" cy="18" rx="18" ry="13" fill="#FFF3DC"/>${eyes}${brows}${cheeks}<ellipse cx="0" cy="11" rx="6" ry="4.5" fill="${ink}"/>${mouth.replace('15q', '20q').replace('20q7', '24q7')}<path d="M-38 -22q38 -26 76 0v6h-76z" fill="#22346B" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/><path d="M-44 -16h88" stroke="${ink}" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="-26" r="6" fill="#E8C766" stroke="${ink}" stroke-width="2"/>${sweat}`;
  }
  // bunny
  return `<path d="M-20 -28q-10 -40 2 -50q12 6 8 48z" fill="#FFF" stroke="${ink}" stroke-width="4"/><path d="M20 -28q10 -40 -2 -50q-12 6 -8 48z" fill="#FFF" stroke="${ink}" stroke-width="4"/><path d="M-14 -34q-6 -24 1 -32q5 6 4 30z" fill="#F7B6B6"/>${face('#FFFFFF')}${eyes}${brows}${cheeks}<path d="M-4 9h8l-4 4z" fill="#F08FA0"/>${mouth}${sweat}`;
}
// 位图层里放一个头像：圆底 + 动物
export const avatar = (x, y, s, kind, mood, { bg = '#FFE9D6', ring = '#3A2E2A' } = {}) => `<svg style="position:absolute;left:${x}px;top:${y}px" width="${s}" height="${s}" viewBox="-60 -60 120 120"><circle r="56" fill="${bg}" stroke="${ring}" stroke-width="4"/><g transform="translate(0 6) scale(.92)">${critter(kind, mood)}</g></svg>`;
// 聊天气泡：头像 + 名字 + 圆角气泡。side 'l' | 'r'
export const chat = (x, y, w, kind, mood, name, html, { side = 'l', bubble = '#FFFFFF', ink = '#3A2E2A', s = 28, av = 96, bg } = {}) => {
  const L = side === 'l', bx = L ? x + av + 16 : x, bw = w - av - 16;
  return avatar(L ? x : x + w - av, y, av, kind, mood, { bg }) + `<div style="position:absolute;left:${bx}px;top:${y + 4}px;width:${bw}px;font:600 20px/1 'Yuanti SC','PingFang SC';color:${ink}99;text-align:${L ? 'left' : 'right'};padding:0 8px">${name}</div><div style="position:absolute;left:${bx}px;top:${y + 34}px;width:${bw}px;box-sizing:border-box;padding:18px 24px;background:${bubble};border:3px solid ${ink};border-radius:${L ? '6px 26px 26px 26px' : '26px 6px 26px 26px'};font:500 ${s}px/1.6 'Yuanti SC','PingFang SC';color:${ink};box-shadow:4px 5px 0 ${ink}22">${html}</div>`;
};

// ---------- 贴纸（模切白边 + 投影），用于盖住段落分界、点缀
// sticker(kind) 返回约 160×160、以 (0,0) 为中心的 SVG 片段；stickerAt(x,y,kind,{r,s}) 放进位图层
const ST = '#3A2E2A';
const STK = { // 线稿统一：深棕描边 4，圆角
  carrot: `<g transform="rotate(30)"><path d="M-10 -40q10 -4 20 0l-6 86q-4 6 -8 0z" fill="#F28C3A" stroke="${ST}" stroke-width="4" stroke-linejoin="round"/><path d="M-6 -20h8M-4 0h7M-3 20h5" stroke="${ST}" stroke-width="3" stroke-linecap="round"/><path d="M0 -40q-18 -24 -8 -38q6 10 8 22q4 -18 16 -24q2 16 -8 30" fill="#6CBF6B" stroke="${ST}" stroke-width="4" stroke-linejoin="round"/></g>`,
  tissue: `<rect x="-46" y="-14" width="92" height="58" rx="10" fill="#9FD3F0" stroke="${ST}" stroke-width="4"/><path d="M-20 -14q20 -44 40 0" fill="#fff" stroke="${ST}" stroke-width="4"/><ellipse cx="0" cy="16" rx="22" ry="7" fill="#7BBFE6"/>`,
  tag: `<path d="M-50 -30h70l30 30l-30 30h-70z" fill="#FFD36E" stroke="${ST}" stroke-width="4" stroke-linejoin="round"/><circle cx="26" cy="0" r="7" fill="#fff" stroke="${ST}" stroke-width="3"/><path d="M33 0q30 -30 40 -60" fill="none" stroke="${ST}" stroke-width="3"/><text x="-12" y="7" font-size="17" font-weight="bold" fill="${ST}" text-anchor="middle">TO 国内</text>`,
  postcard: `<rect x="-60" y="-40" width="120" height="80" rx="6" fill="#fff" stroke="${ST}" stroke-width="4"/><rect x="22" y="-30" width="28" height="34" fill="#F7A6A6" stroke="${ST}" stroke-width="3"/><path d="M-48 -18h52M-48 -4h52M-48 10h40M8 -36v72" stroke="${ST}" stroke-width="3" stroke-linecap="round" opacity=".6"/><circle cx="36" cy="-13" r="7" fill="#FFD36E"/>`,
  snail: `<path d="M-58 34q10 -14 40 -10h66q10 0 8 10z" fill="#F3D9A8" stroke="${ST}" stroke-width="4" stroke-linejoin="round"/><path d="M36 24q2 -30 8 -38M46 24q8 -26 16 -34" stroke="${ST}" stroke-width="4" stroke-linecap="round"/><circle cx="44" cy="-14" r="5" fill="${ST}"/><circle cx="62" cy="-10" r="5" fill="${ST}"/><circle cx="-6" cy="0" r="34" fill="#C98A5A" stroke="${ST}" stroke-width="4"/><path d="M-6 0m-22 0a22 22 0 1 0 22 -22a14 14 0 1 0 -10 14" fill="none" stroke="${ST}" stroke-width="4" stroke-linecap="round"/><ellipse cx="48" cy="20" rx="6" ry="4" fill="#F7A6A6"/>`,
  thermo: `<g transform="rotate(-20)"><rect x="-12" y="-56" width="24" height="88" rx="12" fill="#fff" stroke="${ST}" stroke-width="4"/><circle cx="0" cy="40" r="20" fill="#F06B5B" stroke="${ST}" stroke-width="4"/><rect x="-5" y="-10" width="10" height="44" fill="#F06B5B"/><path d="M12 -40h8M12 -24h8M12 -8h8" stroke="${ST}" stroke-width="3" stroke-linecap="round"/></g>`,
  can: `<ellipse cx="0" cy="-32" rx="44" ry="12" fill="#D9D9D9" stroke="${ST}" stroke-width="4"/><path d="M-44 -32v58q44 22 88 0v-58" fill="#E58BA8" stroke="${ST}" stroke-width="4"/><path d="M-44 -6q44 18 88 0" fill="none" stroke="#fff" stroke-width="10" opacity=".8"/><text x="0" y="22" font-size="22" font-weight="bold" fill="#fff" text-anchor="middle">罐罐</text><path d="M-14 -36q14 -12 28 0" fill="none" stroke="${ST}" stroke-width="3"/>`,
  leaf: `<path d="M-50 40q-6 -70 64 -84q20 60 -40 90q-14 4 -24 -6z" fill="#7CC68D" stroke="${ST}" stroke-width="4" stroke-linejoin="round"/><path d="M-44 40q30 -30 56 -78" fill="none" stroke="${ST}" stroke-width="3" stroke-linecap="round"/>`,
  shield: `<path d="M0 -52l44 16v28q0 40 -44 60q-44 -20 -44 -60v-28z" fill="#5B7BC0" stroke="${ST}" stroke-width="4" stroke-linejoin="round"/><path d="M-18 2l12 12l26 -26" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`,
  magnifier: `<circle cx="-10" cy="-10" r="34" fill="#DDEFFF" stroke="${ST}" stroke-width="5"/><path d="M14 14l30 30" stroke="${ST}" stroke-width="12" stroke-linecap="round"/><path d="M-28 -22q8 -14 22 -16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  pen: `<g transform="rotate(-35)"><rect x="-10" y="-60" width="20" height="96" rx="6" fill="#34497F" stroke="${ST}" stroke-width="4"/><path d="M-10 36l10 22l10 -22z" fill="#FFD36E" stroke="${ST}" stroke-width="4" stroke-linejoin="round"/><rect x="-10" y="-60" width="20" height="18" rx="6" fill="#FFD36E" stroke="${ST}" stroke-width="4"/></g>`,
  paw: `<g fill="#F06B5B" stroke="${ST}" stroke-width="3"><ellipse cx="0" cy="12" rx="24" ry="20"/><circle cx="-26" cy="-14" r="10"/><circle cx="-9" cy="-30" r="10"/><circle cx="9" cy="-30" r="10"/><circle cx="26" cy="-14" r="10"/></g>`,
};
export const sticker = kind => STK[kind] || STK.paw;
export const stickerAt = (x, y, kind, { r = 0, s = 1, size = 170 } = {}) => `<svg data-lint="skip" style="position:absolute;left:${x - size / 2}px;top:${y - size / 2}px;overflow:visible;filter:drop-shadow(4px 0 0 #fff) drop-shadow(-4px 0 0 #fff) drop-shadow(0 4px 0 #fff) drop-shadow(0 -4px 0 #fff) drop-shadow(3px 6px 5px #0003)" width="${size}" height="${size}" viewBox="${-size / 2} ${-size / 2} ${size} ${size}"><g transform="rotate(${r}) scale(${s})">${sticker(kind)}</g></svg>`;
// 跨界色晕：一团很淡的径向渐变，同样上下两段各画一次，让交界变成一片过渡
export const wash = (x, y, c, r = 260, a = 'cc') => `<div style="position:absolute;left:${x - r}px;top:${y - r}px;width:${2 * r}px;height:${2 * r}px;border-radius:50%;background:radial-gradient(circle,${c}${a} 0%,${c}00 70%)"></div>`; // c 用 6 位色值
// 跨界：同一件东西在上一段底部、下一段顶部各画一次，拼起来正好横跨分界线
//   上一段：straddle(h, x, html生成器)；下一段：straddle(0, x, 同一生成器)
export const straddle = (yLine, x, make) => make(x, yLine);
// 不规则边缘：在色块边上覆一条波浪 / 撕纸带。dir='down' 表示色块在上、下边缘起伏
export function edge(y, color, { kind = 'wave', amp = 16, len = 90, dir = 'down', seed = 3, w = 750 } = {}) {
  const r = (k => () => (k = k * 16807 % 2147483647) / 2147483647)(seed * 131 + 7); let d = `M0 ${dir === 'down' ? -40 : 40}V0`;
  for (let x = 0; x <= w; x += kind === 'wave' ? 6 : 14) { const v = kind === 'wave' ? Math.sin(x / len * Math.PI * 2) * amp + Math.sin(x / len * 4.7) * amp * .25 : (r() - .5) * amp * 1.6; d += `L${x} ${v.toFixed(1)}`; }
  d += `V${dir === 'down' ? -40 : 40}Z`;
  return `<svg style="position:absolute;left:0;top:${y - 40}px" width="${w}" height="80" viewBox="0 -40 ${w} 80"><path d="${d}" fill="${color}"/></svg>`;
}
// 手动切行（只给叠层里点开才出现的字用；位图层的字交给浏览器排）：按可用宽算行数，再把字数平均分到每行，
// 不会出现末行只剩一两个字；行首标点挪回上一行。w 是最终版面里的实际可用宽。
export const breakLines = (s, size, w) => {
  const ch = [...s], m = Math.max(1, Math.floor(w / size)), n = Math.ceil(ch.length / m), per = Math.ceil(ch.length / n), out = [];
  for (let i = 0; i < ch.length; i += per) out.push(ch.slice(i, i + per).join(''));
  for (let i = 1; i < out.length; i++) while (/^[，。、；：！？）》”’…]/.test(out[i])) { out[i - 1] += out[i][0]; out[i] = out[i].slice(1); }
  return out.filter(Boolean);
};
