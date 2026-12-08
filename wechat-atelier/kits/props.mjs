// 道具小剧场：一件道具 = 一个画框 + 框里的一段小动画。读者点的就是道具本身（快门、按钮、封面、炉子），
// 不是“点击查看”。三套皮肤可共用这一份。原理见 references/motions.md“道具”。
// 每个函数返回 { b: 位图层 HTML, ov: 叠层 SVG 片段, h: 占用高度 }，坐标是面板坐标（750 宽）。
// th 是皮肤（见 SKIN 默认值）：只换颜色、字体、照片调色，同一件道具就能进不同的世界。
// 文案全部走参数，默认值只是示例；没有的内容传空，不要留默认字。
import { photo } from './photo.mjs'; import { T } from './motifs.mjs'; import { n as n2, hintTap } from './motion.mjs';
const blk = (x, y, w, h, c, e = '') => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${c};${e}"></div>`;
const sv = (x, y, w, h, s) => `<svg style="position:absolute;left:${x}px;top:${y}px;overflow:visible" width="${w}" height="${h}">${s}</svg>`;
export const SKIN = {
  ink: '#1E2A4A', acc: '#F27C6B', ok: '#2E9C78', gold: '#FFD66B', sea: '#2E6BAE', sub: '#6F7FA0', cap: '#6F7FA0',
  font: "'Yuanti SC','PingFang SC',sans-serif", hand: "'Hannotate SC','Kaiti SC',cursive", handSvg: 'Hannotate SC, Kaiti SC, cursive',
  paper: '#FFFFFF', r: 24, device: '#1A2440', bar: '#1D4680', camBody: '#F4EEDF', wood: '#8E6B3E',
  metal: '#E59A5A', metalD: '#B86A35', metalL: '#FFD39A', flame: '#F27C6B', flame2: '#FFD66B',
  cover: '#1D4680', coverInk: '#FFD66B', av: '#D6E8FF', sky: '#FFE7C7', sky2: '#FFF1DC', sun: '#F6A472', water: '#2E6BAE', water2: '#1D4680',
  plate: '#15305C', ring: '#8CC3E6', rivet: '#2E6BAE', btn: '#F27C6B', land: '#FFE3B0', tone: {},
  mascot: '', // 角色 SVG（以 0,0 为中心约 100×100，如 chars.fish('happy')）；船上、证书里页、明信片上会用到
};
const sk = th => ({ ...SKIN, ...th });
// ---- 点击动画小工具（全部 restart="never"、freeze）----
export const hot = (x, y, w, h) => `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" opacity="0"/>`;
const SPL = { io: '.45 0 .55 1', out: '.16 1 .3 1', in: '.6 0 .9 .4', soft: '.3 0 .2 1' };
const spl = (k, e) => ` calcMode="spline" keyTimes="${k.join(';')}" keySplines="${k.slice(1).map((_, i) => Array.isArray(e) ? SPL[e[i]] || e[i] : SPL[e] || e).join(';')}"`;
const ev = (vals, keys) => keys || vals.map((_, i) => n2(i / (vals.length - 1)));
export const an = (attr, vals, dur, delay = 0, { keys, e = 'io' } = {}) => `<animate attributeName="${attr}" values="${vals.join(';')}" dur="${dur}s" begin="click${delay ? ' + ' + delay + 's' : ''}" fill="freeze" restart="never"${spl(ev(vals, keys), e)}/>`;
export const at = (type, vals, dur, delay = 0, { keys, e = 'io' } = {}) => `<animateTransform attributeName="transform" type="${type}" values="${vals.join(';')}" dur="${dur}s" begin="click${delay ? ' + ' + delay + 's' : ''}" fill="freeze" restart="never"${spl(ev(vals, keys), e)}/>`;
const neg = v => v.split(' ').map(q => n2(-q)).join(' ');
// 位移抵消（点 A 让 B 动）：外层平移、内层同步反向平移 → 内层原地不动，但它是外层的后代，点它就带动外层。
// outer 画在下面、跟着动；inner 画在上面、不动，热区放 inner 里。两段的 dur/delay/keys 必须一致（这里共用参数）
export const pair = (vals, dur, delay, o, outer, inner) => `<g>${outer}${at('translate', vals, dur, delay, o)}<g>${inner}${at('translate', vals.map(neg), dur, delay, o)}</g></g>`;
export const loop = (type, vals, dur, b = 0) => `<animateTransform attributeName="transform" type="${type}" values="${vals.join(';')}" dur="${dur}s" begin="${b}s" repeatCount="indefinite" calcMode="spline" keyTimes="${ev(vals).join(';')}" keySplines="${vals.slice(1).map(() => SPL.io).join(';')}"/>`;
const ppe = 'style="pointer-events:auto"';
const pic = (th, src, x, y, w, h, o = {}) => photo(src, x, y, w, h, { ...(th.tone || {}), ...o });
const cap = (th, x, y, w, html, o = {}) => html ? T(x, y, w, o.s || 24, html, { f: th.hand, c: o.c || th.cap, a: 'center', lh: 1.4, ...o }) : '';

// ======================= 手机：在线办事 =======================
// 点屏幕下半 → 进度条走完、三项依次打钩、按钮变“已提交”、顶部滑下通知。330×670
export function phone(th0, x, y, { app = '一网通办', title = '在线申请', label = '申请材料', fields = ['基本信息', '材料一', '材料二'], progress = '审核进度', button = '提交申请', done = '已提交 ✓', toast = ['办理完成', '全流程网上办理'] } = {}) {
  const th = sk(th0), K = th.ink; let b = '', ov = '';
  const px = x, py = y, pw = 330, ph = 670, sx = px + 14, sy = py + 14, sw = 302, sh = 642;
  b += blk(px, py, pw, ph, th.device, `border-radius:54px;box-shadow:0 24px 40px #0E224433,0 4px 0 #0008`) + blk(px - 4, py + 150, 6, 70, th.device, 'border-radius:3px') + blk(px + pw - 2, py + 190, 6, 100, th.device, 'border-radius:3px');
  b += blk(sx, sy, sw, sh, '#F4F6F8', 'border-radius:42px;overflow:hidden') + blk(sx + sw / 2 - 52, sy + 12, 104, 30, '#0E1320', 'border-radius:15px');
  b += T(sx + 30, sy + 14, 60, 19, '9:41', { f: th.font, c: K, wt: 700 });
  b += blk(sx, sy + 54, sw, 86, th.bar) + T(sx + 22, sy + 66, sw - 44, 18, app, { f: th.font, c: '#C9D6E6', ls: 2 }) + T(sx + 22, sy + 94, sw - 44, 23, title, { f: th.font, c: '#fff', wt: 700 });
  b += T(sx + 22, sy + 156, 200, 18, label, { f: th.font, c: th.sub });
  fields.slice(0, 3).forEach((t, i) => { const fy = sy + 186 + i * 78; b += blk(sx + 16, fy, sw - 32, 62, '#fff', 'border-radius:14px;box-shadow:0 2px 0 #E0E5EA') + T(sx + 34, fy + 17, 190, 22, t, { f: th.font, c: K, wt: 600 }); });
  b += T(sx + 22, sy + 432, 200, 18, progress, { f: th.font, c: th.sub }) + blk(sx + 22, sy + 464, 258, 14, '#DDE3E9', 'border-radius:7px');
  b += blk(sx + 22, sy + 530, 258, 66, th.acc, 'border-radius:33px;box-shadow:0 4px 0 #0003') + T(sx + 22, sy + 547, 258, 26, button, { f: th.font, c: '#fff', wt: 700, a: 'center', ls: 4 });
  b += blk(sx + sw / 2 - 60, sy + sh - 20, 120, 6, th.device, 'border-radius:3px');
  // 打钩：每一级 g 自带 fill（勾的底圆继承它变绿）和虚线偏移（勾继承它描出来），逐级嵌套错开时间
  const chk = i => { const cx = 248, cy = 217 + i * 78; return `<circle cx="${cx}" cy="${cy}" r="17" stroke="#C5CDD6" stroke-width="2.5" stroke-dasharray="none"/><path d="M${cx - 8} ${cy}l6 7l12 -14" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`; };
  const lvl = (i, inner) => `<g fill="#FFFFFF" stroke-dasharray="30 60" stroke-dashoffset="30">${chk(i)}${inner}${an('fill', ['#FFFFFF', th.ok], .25, n2(.5 + i * .4))}${an('stroke-dashoffset', [30, 0], .3, n2(.6 + i * .4))}</g>`;
  const press = `<g stroke-dasharray="none"><g opacity="0"><rect x="22" y="530" width="258" height="66" rx="33" fill="${th.ok}"/><text x="151" y="572" font-size="26" font-weight="bold" fill="#fff" text-anchor="middle" letter-spacing="4">${done}</text>${hot(0, 150, sw, sh - 150)}${an('opacity', [0, 1], .2)}</g></g>`;
  const n = Math.min(3, fields.length); let chain = press; for (let i = n - 1; i >= 0; i--) chain = lvl(i, chain);
  const prog = `<g stroke-dasharray="258 400" stroke-dashoffset="258"><path d="M29 471H273" stroke="${th.ok}" stroke-width="14" stroke-linecap="round" fill="none"/>${chain}${an('stroke-dashoffset', [258, 0], 1.6, .3, { e: 'soft' })}</g>`;
  // 通知在屏幕上方待命（被嵌套 svg 裁掉）；data-lint=skip 是因为 lint 不认裁切
  const ts = `<g data-lint="skip" transform="translate(0 -110)"><rect x="12" y="0" width="278" height="90" rx="20" fill="${th.bar}"/><circle cx="50" cy="45" r="20" fill="${th.ok}"/><path d="M41 45l6 7l12 -14" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><text x="84" y="40" font-size="24" font-weight="bold" fill="#fff">${toast[0]}</text><text x="84" y="70" font-size="18" fill="#C9D6E6">${toast[1] || ''}</text></g>`;
  ov += `<svg x="${sx}" y="${sy}" width="${sw}" height="${sh}" viewBox="0 0 ${sw} ${sh}" overflow="hidden"><g ${ppe}>${pair(['0 0', '0 124'], .7, 2, { e: 'out' }, ts, prog)}</g></svg>`;
  ov += hintTap(sx + 252, sy + 563, '#fff');
  return { b, ov, h: ph, w: pw };
}

// ======================= 胶片条：一组照片（横或竖） =======================
export function filmStrip(th0, x, y, srcs, { vertical = false, w = 224, fw = 170, fh = 128, rot = 0, labels = [], caption = '' } = {}) {
  const th = sk(th0); let b = '';
  if (vertical) {
    const fph = 150, H = srcs.length * fph + (srcs.length + 1) * 16;
    b += `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${H}px;background:#17140F;transform:rotate(${rot}deg);box-shadow:0 12px 24px #0E224433">${[8, w - 22].map(q => `<div style="position:absolute;left:${q}px;top:6px;bottom:6px;width:14px;background:repeating-linear-gradient(#17140F 0 9px,#EFE8D6 9px 21px,#17140F 21px 30px)"></div>`).join('')}</div>`;
    srcs.forEach((s, i) => b += `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${H}px;transform:rotate(${rot}deg)">${pic(th, s, 30, 16 + i * (fph + 16), w - 60, fph, { focus: [.5, .45] })}</div>`);
    b += cap(th, x - 6, y + H + 26, w + 12, caption);
    return { b, ov: '', h: H + (caption ? 110 : 0) };
  }
  const shh = fh + 76, gap = (w - 36 - srcs.length * fw) / Math.max(1, srcs.length - 1);
  b += blk(x, y, w, shh, '#17140F', 'box-shadow:0 12px 24px #0E224433') + [10, shh - 26].map(t => `<div style="position:absolute;left:${x + 6}px;top:${y + t}px;width:${w - 12}px;height:16px;background:repeating-linear-gradient(90deg,#17140F 0 9px,#EFE8D6 9px 25px,#17140F 25px 34px)"></div>`).join('');
  srcs.forEach((s, i) => { const px = x + 18 + i * (fw + gap); b += pic(th, s, px, y + 38, fw, fh, { focus: [.5, .4] }) + (labels[i] ? T(px, y + shh + 16, fw, 25, labels[i], { f: th.font, c: th.cap, wt: 700, a: 'center' }) : ''); });
  return { b, ov: '', h: shh + (labels.length ? 60 : 0) };
}

// ======================= 拍立得：按快门，照片显影 =======================
// photos: [[src, 手写注, focus], [src, 手写注, focus]]；相机在左上，两张拍立得一右上一左下。约 600×626
export function camera(th0, x, y, photos, { caption = '按快门，看清每个细节' } = {}) {
  const th = sk(th0), K = th.ink; let b = '', ov = '';
  const top = y, cx = x, cyy = top + 40;
  const pol = photos.slice(0, 2).map(([src, note, fo], i) => [src, i ? x + 50 : x + 290, i ? top + 330 : top, i ? 270 : 266, i ? 210 : 206, i ? -4 : 4, note, fo || [.5, .5]]);
  pol.forEach(([src, px, py, w, h, r, note, fo]) => b += pic(th, src, px, py, w, h, { frame: 'polaroid', note, r, focus: fo, font: th.hand }));
  b += sv(cx, cyy, 270, 230, `<rect x="8" y="40" width="254" height="180" rx="30" fill="${th.camBody}" stroke="${K}" stroke-width="4"/><rect x="8" y="40" width="254" height="60" rx="30" fill="${K}"/><rect x="8" y="70" width="254" height="30" fill="${K}"/><rect x="24" y="56" width="58" height="30" rx="8" fill="#FBF6EA" stroke="#0E1A2C" stroke-width="3"/><rect x="186" y="56" width="44" height="30" rx="8" fill="#3B4B64"/><rect x="186" y="18" width="52" height="26" rx="10" fill="${th.acc}" stroke="${K}" stroke-width="4"/><path d="M8 126H262" stroke="${th.acc}" stroke-width="10"/><circle cx="135" cy="150" r="62" fill="${K}"/><circle cx="135" cy="150" r="46" fill="#2E4A6C" stroke="#8FA8C4" stroke-width="3"/><circle cx="135" cy="150" r="24" fill="#0E1A2C"/><circle cx="122" cy="136" r="8" fill="#fff" opacity=".8"/><rect x="60" y="206" width="150" height="8" rx="4" fill="#0E1A2C"/>`);
  b += cap(th, cx, cyy + 252, 270, caption);
  // 显影层：一排细横线盖住照片，线宽继承父组；父组 stroke-width 7→0、stroke 由暗变浅，看起来像慢慢显影
  const cover = ([, px, py, w, h, r]) => { const W2 = w + 32, H2 = h + 86; let d = ''; for (let q = 3.4; q < h; q += 6.8) d += `M${px + 16} ${n2(py + 16 + q)}h${w}`; return `<g transform="rotate(${r} ${px + W2 / 2} ${py + H2 / 2})"><path d="${d}"/></g>`; };
  const flash = `<g stroke="none" opacity="0"><circle cx="${cx + 53}" cy="${cyy + 71}" r="90" fill="#FFF7D6"/><path d="M${cx + 53} ${cyy - 40}l14 80l80 14l-80 14l-14 80l-14 -80l-80 -14l80 -14z" fill="#fff"/>${an('opacity', [0, 1, 0], .5, 0, { keys: [0, .2, 1], e: ['out', 'io'] })}</g>`;
  ov += `<g ${ppe} fill="none" stroke="#38414C" stroke-width="7">${pol.map(cover).join('')}${flash}<g stroke="none">${hot(cx, cyy, 270, 230)}</g>${an('stroke-width', [7, 7, 0], 2.6, .3, { keys: [0, .15, 1], e: ['io', '.5 0 .5 1'] })}${an('stroke', ['#38414C', '#5D6B7C', '#B9C2C4'], 2.6, .3)}</g>`;
  ov += hintTap(cx + 212, cyy + 30, th.acc);
  return { b, ov, h: 626 };
}

// ======================= 路线小地图：点物件，它沿路线走到终点，终点亮灯 =======================
// 物件 token 是 SVG（以 0,0 为中心约 70×90），默认是样品袋。宽 w，高 450
export function routeMap(th0, x, y, w, { from = '出发地', to = '目的地', label = '', hint = '点一下', token } = {}) {
  const th = sk(th0), K = th.ink; let b = '', ov = '';
  const mx = x, my = y, mw = w, mh = 450;
  b += blk(mx, my, mw, mh, th.paper, `border:3px solid ${K};border-radius:${th.r || 0}px;box-shadow:inset 0 0 0 6px ${th.paper},inset 0 0 0 7px ${K}`);
  b += sv(mx, my, mw, mh, `${[1, 2, 3, 4].map(i => `<path d="M${i * 118} 10V${mh - 10}" stroke="${K}" opacity=".06" stroke-width="1.5"/>`).join('')}${[1, 2, 3].map(i => `<path d="M10 ${i * 108}H${mw - 10}" stroke="${K}" opacity=".06" stroke-width="1.5"/>`).join('')}`);
  const rt = `M0 0C110 -10 70 -180 165 -192`, R0 = [215, 342], lx = mw - 150, ly = 40;
  b += sv(mx, my, mw, mh, `<path d="${rt}" transform="translate(${R0[0]} ${R0[1]})" fill="none" stroke="${th.acc}" stroke-width="5" stroke-dasharray="14 10" stroke-linecap="round"/>`);
  b += sv(mx, my, mw, mh, `<g transform="translate(30 300)"><rect x="0" y="70" width="240" height="20" fill="${th.wood}"/><rect x="18" y="16" width="56" height="54" fill="${th.sea}" stroke="${K}" stroke-width="3"/><rect x="78" y="28" width="56" height="42" fill="${th.acc}" stroke="${K}" stroke-width="3"/></g>`);
  b += T(mx + 30, my + 400, 220, 22, from, { f: th.font, c: K, wt: 700 });
  b += sv(mx, my, mw, mh, `<g transform="translate(${lx} ${ly})"><path d="M0 60L50 20L100 60Z" fill="${K}"/><rect x="0" y="60" width="100" height="100" fill="#fff" stroke="${K}" stroke-width="4"/><rect x="38" y="112" width="24" height="48" fill="${K}"/><circle cx="50" cy="40" r="12" fill="#fff"/></g>`);
  b += T(mx + lx - 40, my + ly + 172, 180, 22, to, { f: th.font, c: K, wt: 700, a: 'center' });
  if (label) b += T(mx + lx - 110, my + 296, 160, 26, label, { f: th.hand, c: th.acc, r: -14 });
  if (hint) b += T(mx + 36, my + 270, 120, 22, hint, { f: th.hand, c: th.sub });
  const win = [[12, 74], [64, 74]].map(([q, r]) => `<rect x="${mx + lx + q}" y="${my + ly + r}" width="24" height="24" rx="3"/>`).join('');
  const tk = token || `<rect x="-34" y="-46" width="68" height="84" rx="8" fill="#E8F1F3" stroke="${K}" stroke-width="3.5"/><rect x="-34" y="-46" width="68" height="16" rx="6" fill="${th.acc}" stroke="${K}" stroke-width="3.5"/><rect x="-22" y="-14" width="44" height="36" rx="4" fill="#fff" stroke="${K}" stroke-width="2.5"/><text y="12" font-size="22" font-weight="bold" fill="${K}" text-anchor="middle">样</text>`;
  // 物件在一个 fill 会动的父组里：窗户不写 fill、继承父组，物件到站后父组 fill 变亮 → 窗户亮灯
  const walker = `<g transform="translate(${mx + R0[0]} ${my + R0[1] - 10})" ${ppe}><g>${tk}${hot(-54, -66, 108, 124)}<animateMotion path="${rt}" dur="2s" begin="click" fill="freeze" restart="never" calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines=".5 0 .3 1"/></g></g>`;
  ov += `<g fill="#D8D2C2" ${ppe}>${win}${walker}${an('fill', ['#D8D2C2', th.gold], .4, 1.9)}</g>`;
  ov += hintTap(mx + R0[0] + 44, my + R0[1] - 60, th.acc);
  return { b, ov, h: mh };
}

// ======================= 炼丹炉：炉盖跳开，结果卡从炉口弹出 =======================
// (fx, fy) 是炉口中心；上方留 230（烟和弹出的卡），下方占 360；右侧 200–380 放“炉中”标签
export function furnace(th0, fx, fy, { card = ['检测报告', '合格'], tagTitle = '', tags = [], caption = '点炉子，开炉', mark = '' } = {}) {
  const th = sk(th0), K = th.ink, M1 = th.metal, MD = th.metalD, ML = th.metalL; let b = '', ov = '';
  b += sv(0, 0, 750, 10, `<ellipse cx="${fx}" cy="${fy + 330}" rx="230" ry="18" fill="#000" opacity=".1"/>`);
  if (tagTitle) b += T(fx + 200, fy - 150, 190, 22, tagTitle, { f: th.font, c: th.cap, ls: 2 });
  tags.forEach((t, i) => b += blk(fx + 200, fy - 108 + i * 68, 180, 52, '#fff', `border:3px solid ${K};border-radius:26px`) + T(fx + 200, fy - 96 + i * 68, 180, 22, t, { f: th.font, c: K, wt: 700, a: 'center' }));
  const cd = `<g transform="translate(0 30)"><rect x="-86" y="-10" width="172" height="220" rx="10" fill="#FFF8E6" stroke="${th.gold}" stroke-width="5"/><rect x="-74" y="2" width="148" height="196" rx="6" fill="none" stroke="${th.gold}" stroke-width="1.5"/><text y="40" font-size="26" font-weight="bold" fill="${K}" text-anchor="middle">${card[0]}</text><circle cy="96" r="38" fill="none" stroke="${th.ok}" stroke-width="5"/><text y="110" font-size="34" font-weight="bold" fill="${th.ok}" text-anchor="middle">${card[1]}</text></g>`;
  const fire = [[-60, 1.1], [0, 1.4], [60, 1]].map(([q, k], i) => `<g transform="translate(${q} 300)"><g><path d="M0 0C-30 0 -30 -40 -6 -66C-8 -40 10 -40 6 -60C30 -36 30 0 0 0Z" fill="${i === 1 ? th.flame2 : th.flame}" stroke="${K}" stroke-width="3" transform="scale(${k})"/>${loop('scale', ['1 1', '1.08 .86', '1 1'], n2(.7 + i * .17), n2(-i * .3))}</g></g>`).join('');
  const legs = [[-100, 190, -125, 300], [100, 190, 125, 300], [0, 238, 0, 312]].map(([a, b1, c, d]) => `<path d="M${a} ${b1}L${c} ${d}" stroke="${K}" stroke-width="32" stroke-linecap="round"/><path d="M${a} ${b1}L${c} ${d}" stroke="${M1}" stroke-width="24" stroke-linecap="round"/>`).join('');
  const zig = Array.from({ length: 13 }, (_, i) => `${i ? 'L' : 'M'}${-150 + i * 25} ${i % 2 ? 62 : 44}`).join('');
  const body = `${fire}${legs}<path d="M-160 4H160C160 150 100 244 0 248C-100 244 -160 150 -160 4Z" fill="${M1}" stroke="${K}" stroke-width="4"/><path d="M-158 30H158L150 78H-150Z" fill="${MD}"/><path d="${zig}" fill="none" stroke="${ML}" stroke-width="3"/><path d="M-110 120Q0 170 110 120" fill="none" stroke="${MD}" stroke-width="4" opacity=".6"/>${mark ? `<text y="200" font-size="34" font-weight="bold" fill="${MD}" text-anchor="middle">${mark}</text>` : ''}<path d="M-150 -16V-70H-112V-16M150 -16V-70H112V-16" fill="none" stroke="${K}" stroke-width="22" stroke-linejoin="round"/><path d="M-150 -16V-70H-112V-16M150 -16V-70H112V-16" fill="none" stroke="${M1}" stroke-width="13" stroke-linejoin="round"/><rect x="-176" y="-18" width="352" height="26" rx="10" fill="${MD}" stroke="${K}" stroke-width="4"/>`;
  const lid = `<path d="M-140 -18C-122 -108 122 -108 140 -18Z" fill="${M1}" stroke="${K}" stroke-width="4"/><path d="M-96 -52Q0 -84 96 -52" fill="none" stroke="${ML}" stroke-width="3"/><circle cy="-98" r="18" fill="${ML}" stroke="${K}" stroke-width="4"/>`;
  const smoke = [[-60, 0], [50, 1.2], [5, 2.2]].map(([q, d]) => `<circle cx="${q}" cy="-90" r="16" fill="#fff" stroke="${K}" stroke-width="2" opacity="0"><animate attributeName="cy" values="-90;-200" dur="3.3s" begin="${-d}s" repeatCount="indefinite"/><animate attributeName="r" values="12;30" dur="3.3s" begin="${-d}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.85;0" dur="3.3s" begin="${-d}s" repeatCount="indefinite"/></circle>`).join('');
  // 两层位移抵消：卡（最外，画在最下）上升；炉盖（中间）跳到右下；炉身 + 热区（最内）原地不动
  ov += `<g transform="translate(${fx} ${fy})" ${ppe}>${smoke}${pair(['0 0', '0 -215'], 1, .45, { e: 'out' }, cd, pair(['0 0', '70 -170', '250 348'], 1, 0, { keys: [0, .4, 1], e: ['out', 'in'] }, lid, body + hot(-180, -120, 360, 440)))}</g>`;
  ov += hintTap(fx + 26, fy - 98, '#fff');
  b += cap(th, fx - 200, fy + 360, 400, caption);
  return { b, ov, h: 420 };
}

// ======================= 书 / 证件本：封面绕书脊翻开 =======================
// sp 是书脊 x，封面在右半边（宽 290 高 530），翻开后落到左边，露出里页 inside（SVG，0..290 坐标正常画）。
// 右页放一张照片 src；left 是合上时左半边的位图内容（翻开后被里页盖住），比如角色和“点封面”
export function book(th0, sp, by, { src, cover = ['', '标题', 'SUBTITLE'], emblem, inside = '', left = '' } = {}) {
  const th = sk(th0), K = th.ink, G = th.coverInk, pw = 290, ph = 530; let b = '', ov = '';
  b += blk(sp, by, pw, ph, '#FBF8F0', `border-radius:0 10px 10px 0;box-shadow:3px 3px 0 #E4DCC8,6px 6px 0 #D8CFB8,9px 9px 0 #CCC2A8,0 18px 30px #0E224433`);
  if (src) b += photo(src, sp + 24, by + 28, 246, 450, { focus: [.5, .5] });
  b += blk(sp - 3, by, 6, ph, '#00000022') + left;
  const em = emblem ?? `<circle r="62" fill="none" stroke="${G}" stroke-width="3"/><circle r="52" fill="none" stroke="${G}" stroke-width="1.5"/>`;
  const front = `<rect width="${pw}" height="${ph}" rx="10" fill="${th.cover}" stroke="#0F1E33" stroke-width="3"/><rect x="16" y="16" width="${pw - 32}" height="${ph - 32}" rx="6" fill="none" stroke="${G}" stroke-width="2.5"/>${cover[0] ? `<text x="${pw / 2}" y="100" font-size="20" fill="${G}" text-anchor="middle" letter-spacing="2">${cover[0]}</text>` : ''}<g transform="translate(${pw / 2} 220)">${em}</g><text x="${pw / 2}" y="360" font-size="44" font-weight="bold" fill="${G}" text-anchor="middle" letter-spacing="6">${cover[1]}</text>${cover[2] ? `<text x="${pw / 2}" y="400" font-size="18" fill="${G}" text-anchor="middle" letter-spacing="3">${cover[2]}</text>` : ''}${hot(0, 0, pw, ph)}${hintTap(pw / 2, 470, G)}`;
  const ins = `<g transform="translate(${-pw} 0)"><rect width="${pw}" height="${ph}" rx="10" fill="#F6F0E2" stroke="#D8CFB8" stroke-width="3"/><rect x="18" y="18" width="${pw - 36}" height="${ph - 36}" rx="6" fill="none" stroke="#CDBF9C" stroke-width="2" stroke-dasharray="6 6"/>${inside}</g>`;
  // 里页先镜像一次画在封面背后，整组 scale x 1→0→-1 时再镜像回来；过半时封面 visibility=hidden（提示圈在封面里，一起消失）
  ov += `<g transform="translate(${sp} ${by})" ${ppe}><g><g transform="scale(-1 1)">${ins}</g><g>${front}<set attributeName="visibility" to="hidden" begin="click + 0.6s" fill="freeze"/></g>${at('scale', ['1 1', '0 1', '-1 1'], 1.2, 0, { keys: [0, .5, 1], e: ['.55 0 1 1', '0 0 .45 1'] })}</g></g>`;
  return { b, ov, h: ph };
}

// ======================= 舷窗 + 大按钮：按下，船开走，远处海平线浮出一艘小船 =======================
export function porthole(th0, px, py, pw, { labels = ['', ''], button = '出发' } = {}) {
  const th = sk(th0), K = th.ink, ph = 430, cx = 230, cy = 215, R = 170, hz = 236; let b = '', ov = '';
  b += sv(px, py, pw, ph, `<rect width="${pw}" height="${ph}" fill="${th.sky}"/><rect y="150" width="${pw}" height="${hz - 150}" fill="${th.sky2}"/><circle cx="300" cy="170" r="34" fill="${th.sun}"/><rect y="${hz}" width="${pw}" height="${ph - hz}" fill="${th.water}"/><rect y="${hz + 70}" width="${pw}" height="${ph - hz - 70}" fill="${th.water2}"/><g fill="${K}"><rect x="60" y="150" width="14" height="90"/><path d="M60 156H160V166H60Z"/><path d="M150 166v36" stroke="${K}" stroke-width="3"/><rect x="40" y="226" width="120" height="14"/></g>`);
  const ship = `<g transform="translate(${px + 96} ${py + 250})"><path d="M-14 26h-46M-8 40h-56M-14 54h-40" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/><path d="M0 20H170L146 64H22Z" fill="${K}"/><rect x="40" y="-16" width="86" height="36" rx="6" fill="${th.acc}"/><rect x="52" y="-6" width="18" height="14" rx="3" fill="#fff"/><rect x="78" y="-6" width="18" height="14" rx="3" fill="#fff"/><rect x="104" y="-6" width="14" height="14" rx="3" fill="#fff"/><rect x="58" y="-46" width="20" height="30" fill="${th.gold}" stroke="${K}" stroke-width="3"/>${th.mascot ? `<g transform="translate(150 2) scale(.42)">${th.mascot}</g>` : ''}</g>`;
  const waves = `<g transform="translate(${px} ${py + 290})"><g><path d="${Array.from({ length: 9 }, (_, i) => `M${30 + i * 50} 0q15 -10 30 0`).join('')}" fill="none" stroke="#fff" stroke-width="3" opacity=".55" stroke-linecap="round"/>${loop('translate', ['0 0', '24 0', '0 0'], 3.2)}</g></g>`;
  // 舷板 = 一个粗描边圆（内沿就是窗口），装在嵌套 svg 里裁成方形；船开到舷板下面就看不见了
  const plate = `<svg x="${px}" y="${py}" width="${pw}" height="${ph}" viewBox="0 0 ${pw} ${ph}" overflow="hidden"><circle cx="${cx}" cy="${cy}" r="${R + 140}" fill="none" stroke="${th.plate}" stroke-width="280"/><circle cx="${cx}" cy="${cy}" r="${R + 11}" fill="none" stroke="${th.ring}" stroke-width="22"/><circle cx="${cx}" cy="${cy}" r="${R + 11}" fill="none" stroke="${K}" stroke-width="2" stroke-dasharray="3 22"/>${Array.from({ length: 10 }, (_, i) => `<circle cx="${n2(cx + (R + 44) * Math.cos(i * Math.PI / 5))}" cy="${n2(cy + (R + 44) * Math.sin(i * Math.PI / 5))}" r="6" fill="${th.rivet}"/>`).join('')}${[[18, 18], [pw - 18, 18], [18, ph - 18], [pw - 18, ph - 18]].map(([q, r]) => `<circle cx="${q}" cy="${r}" r="6" fill="${th.rivet}"/>`).join('')}${labels.map((t, i) => t ? `<text x="${pw - 85}" y="${70 + i * 30}" font-size="20" fill="#DDE6F0" text-anchor="middle">${t}</text>` : '').join('')}</svg>`;
  // 海平线小船：不写 fill，继承父组；父组 fill 从天色变深 → 小船从天色里“显”出来
  const tiny = `<g transform="translate(${px + 318} ${py + hz - 1}) scale(1.5)"><path d="M0 0H30L26 -7H4Z"/><rect x="9" y="-14" width="12" height="7"/><rect x="12" y="-20" width="4" height="6"/></g>`;
  const bx = px + pw - 85;
  const btn = `<g transform="translate(${bx} ${py + 225})"><circle r="74" fill="#16283C"/><circle r="66" fill="${th.gold}"/><circle r="66" fill="none" stroke="${K}" stroke-width="10" stroke-dasharray="10 10"/><g><circle r="50" fill="#8E2A14"/><circle cy="-6" r="48" fill="${th.btn}"/><ellipse cx="-14" cy="-24" rx="16" ry="9" fill="#fff" opacity=".5"/>${hot(-80, -80, 160, 160)}${at('scale', ['1', '.86', '1'], .35, 0)}</g></g><text x="${bx}" y="${py + 350}" font-size="32" font-weight="bold" fill="#fff" text-anchor="middle" letter-spacing="4">${button}</text>`;
  const inner = `<g fill="${th.sky2}">${plate}${tiny}${btn}${an('fill', [th.sky2, K], .6, 1.7)}</g>`;
  ov += `<g ${ppe}>${waves}${pair(['0 0', '-16 0', '300 -4'], 2.2, .1, { keys: [0, .2, 1], e: ['io', '.6 0 .7 1'] }, ship, inner)}</g>`;
  ov += hintTap(bx + 55, py + 160, '#fff');
  return { b, ov, h: ph };
}

// ======================= 明信片：点一下翻到背面 =======================
// front / back 都是 SVG（0..520 × 0..330 坐标）；不传就用默认的海景正面和留言背面
export function postcard(th0, cx, cy, { front, back, title = '', hint = '点明信片，翻到背面', lines = [], sign = '', to = '', postmark = '' } = {}) {
  const th = sk(th0), K = th.ink, cw = 520, ch = 330, hf = th.handSvg; let b = '', ov = '';
  const bk = back || `<rect width="${cw}" height="${ch}" rx="8" fill="#FBF8EE" stroke="#D8CFB8" stroke-width="3"/><path d="M300 40V${ch - 40}" stroke="#CDBF9C" stroke-width="2"/>${[0, 1, 2].map(i => `<path d="M320 ${200 + i * 44}H${cw - 24}" stroke="#CDBF9C" stroke-width="2"/>`).join('')}<rect x="${cw - 104}" y="28" width="78" height="92" fill="#fff" stroke="${th.acc}" stroke-width="3" stroke-dasharray="5 4"/>${th.mascot ? `<g transform="translate(${cw - 65} 74) scale(.42)">${th.mascot}</g>` : ''}<g fill="none" stroke="${K}" stroke-width="2.5" opacity=".6"><circle cx="${cw - 150}" cy="86" r="34"/>${[0, 1, 2].map(i => `<path d="M${cw - 196} ${68 + i * 16}q14 -7 28 0t28 0t28 0t28 0"/>`).join('')}</g>${postmark ? `<text x="${cw - 150}" y="93" font-size="18" fill="${K}" text-anchor="middle" opacity=".7">${postmark}</text>` : ''}${lines.map((t, i) => `<text x="34" y="${96 + i * 50}" font-size="27" fill="${K}" font-family="${hf}">${t}</text>`).join('')}${sign ? `<text x="34" y="270" font-size="22" fill="${th.sub}" font-family="${hf}">${sign}</text>` : ''}${to ? `<text x="318" y="190" font-size="18" fill="${th.sub}">${to}</text>` : ''}`;
  const fr = (front || `<rect width="${cw}" height="${ch}" rx="8" fill="#FBF8EE" stroke="#D8CFB8" stroke-width="3"/><rect x="16" y="16" width="${cw - 32}" height="${ch - 32}" fill="${th.sky}"/><rect x="16" y="170" width="${cw - 32}" height="${ch - 186}" fill="${th.water}"/><path d="M16 170q60 -60 120 -20q40 -50 90 0Z" fill="${th.land}" stroke="${K}" stroke-width="2.5"/><circle cx="${cw - 90}" cy="90" r="34" fill="${th.sun}"/><path d="M40 230q20 -10 40 0t40 0M300 270q20 -10 40 0t40 0" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>${th.mascot ? `<g transform="translate(${cw / 2 + 40} 230) scale(1.1)">${th.mascot}</g>` : ''}${title ? `<text x="40" y="78" font-size="36" font-weight="bold" fill="${K}">${title}</text>` : ''}${hint ? `<text x="40" y="112" font-size="20" fill="${th.sub}" letter-spacing="2">${hint}</text>` : ''}`) + hot(0, 0, cw, ch) + hintTap(cw - 40, ch - 40, th.acc);
  ov += `<g transform="translate(${cx + cw / 2} ${cy}) rotate(-2)" ${ppe}><g><g transform="translate(${-cw / 2} 0)">${bk}</g><g transform="translate(${-cw / 2} 0)">${fr}<set attributeName="visibility" to="hidden" begin="click + 0.35s" fill="freeze"/></g>${at('scale', ['1 1', '0 1', '1 1'], .7, 0, { keys: [0, .5, 1], e: ['.55 0 1 1', '0 0 .45 1'] })}</g></g>`;
  b += blk(cx + 10, cy + 14, cw, ch, '#0E224422', 'border-radius:8px;transform:rotate(-2deg);filter:blur(10px)');
  return { b, ov, h: ch };
}
