// 《AI 开始造世界：这一个月的 10 条新闻》完整篇。一份内容（content.mjs），两套皮肤：
//   node gen.mjs        → 方向 3「月历」，输出在本目录
//   node gen.mjs v2     → 方向 2「孔版号外」，输出在 孔版号外/
// 两遍生成：先量每块高度 → 全篇纵坐标 Y0 → 再按全篇坐标画贯穿元素（月历：左侧日刻度；号外：右侧网点带）
import fs from 'node:fs'; import path from 'node:path';
import { page, photo } from '../../kits/photo.mjs'; import * as F from '../../kits/motifs.mjs';
import * as M from '../../kits/motion.mjs';
import { C } from './content.mjs';
const V2 = process.argv[2] === 'v2', ROOT = process.cwd(), OUT = V2 ? path.join(ROOT, '孔版号外') : ROOT;
const W = 750, T = F.T, SONG = F.F.song, KAI = F.F.kai, HEI = "'PingFang SC',sans-serif", FUT = 'Futura,sans-serif';
// ---------- 皮肤 ----------
const TH = V2 ? { PA: '#EFE8DA', K: '#1E1B2E', AC: '#E8436A', SUB: '#6A6478', LINE: '#C9C0AE', BL: '#2340B8', NUM: FUT, TIT: SONG, BODY: HEI, paper: 'fine' }
  : { PA: '#F5F2EA', K: '#1C1C1A', AC: '#D2452B', SUB: '#7E7A70', LINE: '#CFC9BC', BL: '#1C1C1A', NUM: F.F.didot, TIT: SONG, BODY: SONG, paper: 'fine' };
const { PA, K, AC, SUB, LINE, BL } = TH;
const X0 = V2 ? 60 : 110, CW = V2 ? 610 : 580;
const blk = (x, y, w, h, c, e = '') => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${c};${e}"></div>`;
const sv = (x, y, w, h, s) => `<svg style="position:absolute;left:${x}px;top:${y}px;overflow:visible" width="${w}" height="${h}">${s}</svg>`;
// 图片尺寸（读文件头）
function dims(f) { const b = fs.readFileSync(path.resolve(ROOT, f)); if (b[0] === 0x89) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  for (let o = 2; o < b.length - 9;) { if (b[o] !== 0xff) { o++; continue; } const k = b[o + 1]; if (k >= 0xc0 && k <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(k)) return [b.readUInt16BE(o + 7), b.readUInt16BE(o + 5)]; if (k === 0xff || k === 0xd8 || (k >= 0xd0 && k <= 0xd7)) { o += k === 0xff ? 1 : 2; continue; } o += 2 + b.readUInt16BE(o + 2); } return [4, 3]; }
// 估高
const clen = html => [...html.replace(/<br>/g, '\n').replace(/<[^>]+>/g, '')].reduce((a, ch) => a + (/[\x20-\x7e]/.test(ch) ? .55 : 1), 0);
const est = (html, w, s, lh) => html.split('<br>').reduce((a, seg) => a + Math.max(1, Math.ceil(clen(seg) / Math.floor(w / s))), 0) * s * lh;
const hl = s => s.replace(/<b>/g, V2 ? `<b style="background:linear-gradient(transparent 55%,${AC}55 55%)">` : `<b style="color:${K};border-bottom:2px solid ${AC}">`);
const body = (x, y, w, html, s = 29) => T(x, y, w, s, hl(html), { f: TH.BODY, c: K, lh: 1.8 });
const pic = (f, x, y, w, h, fo) => V2 ? blk(x + 10, y + 10, w, h, AC, 'opacity:.85') + photo(path.resolve(ROOT, f), x, y, w, h, { tone: 'duotone', dark: '#1B2A7A', light: '#F4EEDF', focus: fo })
  : blk(x - 1, y - 1, w + 2, h + 2, LINE) + photo(path.resolve(ROOT, f), x, y, w, h, { focus: fo });

// ---------- 统一的“可点”标记：实心点 + 外扩脉冲圈 + 药丸提示（叠层 SVG） ----------
const pillW = t => Math.round(clen(t) * 26 + 44);
function mark(x, y, label = '', side = 'r') { const pw = pillW(label), px = side === 'r' ? x + 30 : x - 30 - pw;
  return `<g pointer-events="none"><circle cx="${x}" cy="${y}" r="18" fill="none" stroke="${AC}" stroke-width="5"><animate attributeName="r" values="18;60" dur="1.5s" begin="0s" repeatCount="indefinite"/><animate attributeName="opacity" values=".95;0" dur="1.5s" begin="0s" repeatCount="indefinite"/></circle><circle cx="${x}" cy="${y}" r="16" fill="${AC}" stroke="#fff" stroke-width="4"/>`
    + (label ? `<rect x="${px}" y="${y - 26}" width="${pw}" height="52" rx="26" fill="${K}" stroke="none"/><text stroke="none" x="${px + pw / 2}" y="${y + 9}" font-size="26" font-weight="bold" fill="#fff" text-anchor="middle" letter-spacing="1">${label}</text>` : '') + `</g>`; }
// 位图里画一个静态的同款标记（首屏图例用）
const markStatic = (x, y) => `<div style="position:absolute;left:${x - 30}px;top:${y - 30}px;width:60px;height:60px;border-radius:50%;border:4px solid ${AC}66"></div><div style="position:absolute;left:${x - 16}px;top:${y - 16}px;width:32px;height:32px;border-radius:50%;background:${AC};box-shadow:0 0 0 4px #fff"></div>`;

// ---------- 贯穿元素 ----------
let Y0 = {}, HS = {}, TOTAL = 1; const STEP = 26;
function through(n, { top = 0, end = false } = {}) { const y0 = Y0[n] || 0, h = HS[n] || 0, stop = end ? h - 150 : h; let s = '';
  if (V2) { // 右侧网点带：越往下点越大（画面 → 世界，像素密成一片）
    for (let gy = Math.ceil((y0 + top) / 18) * 18; gy < y0 + stop; gy += 18) { const k = gy / Math.max(1, TOTAL), r = 1.6 + k * 6; s += `<circle cx="730" cy="${gy - y0}" r="${r.toFixed(1)}" fill="${BL}"/>`; }
  } else { s = `<path d="M60 ${top}V${stop}" stroke="${K}" stroke-width="1.5"/>`;
    for (let gy = Math.ceil((y0 + top) / STEP) * STEP; gy < y0 + stop; gy += STEP) { const i = gy / STEP; s += `<path d="M${i % 7 ? 52 : 44} ${gy - y0}H60" stroke="${K}" stroke-width="1.5"/>`; }
    if (end) s += `<circle cx="60" cy="${stop}" r="7" fill="${K}"/>`; }
  return `<div data-lint="skip">${sv(0, 0, W, h, s)}</div>`; }
const pin = y => V2 ? '' : blk(40, y, 34, 3, AC) + `<div style="position:absolute;left:53px;top:${y - 6}px;width:15px;height:15px;border-radius:50%;background:${AC}"></div>`;

// ---------- 图片组 ----------
const capT = (x, y, w, t) => t ? T(x, y, w, 22, t, { f: KAI, c: SUB, lh: 1.45 }) : '';
const capH = (t, w) => t ? est(t, w, 22, 1.45) + 10 : 0;
function pics(g, y) { let b = '', ov = ''; const G = 18;
  const ratio = f => { const [w, h] = dims(f); return h / w; };
  if (g.kind === 'wide') { const [f, cap, fo] = g.imgs[0], h = Math.min(420, Math.round(CW * ratio(f))); b += pic(f, X0, y, CW, h, fo); y += h + 14; b += capT(X0, y, CW, cap); y += capH(cap, CW); }
  else if (g.kind === 'stack') for (const [f, cap, fo] of g.imgs) { const h = Math.round(CW * ratio(f)); b += pic(f, X0, y, CW, h, fo); y += h + 14; b += capT(X0, y, CW, cap); y += capH(cap, CW) + 22; }
  else if (g.kind === 'pair' || g.kind === 'grid') { const w = (CW - G) / 2, rows = Math.ceil(g.imgs.length / 2), h = Math.round(w * Math.min(.75, ratio(g.imgs[0][0])));
    for (let r = 0; r < rows; r++) { let ch = 0; for (let c = 0; c < 2; c++) { const it = g.imgs[r * 2 + c]; if (!it) continue; const x = X0 + c * (w + G); b += pic(it[0], x, y, w, h, it[2]); b += capT(x, y + h + 12, w, it[1]); ch = Math.max(ch, capH(it[1], w)); } y += h + 12 + ch + 16; } }
  else if (g.kind === 'trio') { const bw = Math.round(CW * .58), sw = CW - bw - G, bh = Math.round(bw * 1.3), sh = (bh - G) / 2, [f0, , fo0] = g.imgs[0];
    b += pic(f0, X0, y, bw, bh, fo0); if (g.develop) ov += develop(X0, y, bw, bh);
    g.imgs.slice(1).forEach(([f, , fo], i) => b += pic(f, X0 + bw + G, y + i * (sh + G), sw, sh, fo));
    y += bh + 12; const caps = g.imgs.map(([, c], i) => `${['左', '右上', '右下'][i]}　${c}`).join('<br>'); b += capT(X0, y, CW, caps); y += capH(caps, CW); }
  else if (g.kind === 'strip') { // 视频截帧：底片式小样，四帧 2×2
    const pad = 36, w = (CW - pad * 2 - 14) / 2, h = Math.round(w * 9 / 16), H = 22 * 2 + h * 2 + 14 + 40;
    b += blk(X0, y, CW, H, '#17140F') + [8, CW - 22].map(q => `<div style="position:absolute;left:${X0 + q}px;top:${y + 8}px;width:14px;height:${H - 16}px;background:repeating-linear-gradient(#17140F 0 8px,#EFE8D6 8px 18px)"></div>`).join('');
    g.imgs.forEach(([f, , fo], i) => { const x = X0 + pad + (i % 2) * (w + 14), yy = y + 22 + Math.floor(i / 2) * (h + 14); b += photo(path.resolve(ROOT, f), x, yy, w, h, { focus: fo }) + T(x + 8, yy + h - 30, 60, 18, String(i + 1).padStart(2, '0'), { f: "'Menlo',monospace", c: '#F2C14E', wt: 700 }); });
    b += T(X0 + pad, y + H - 44, CW - 2 * pad, 20, '▶　视频截帧 · 完整视频见出处', { f: HEI, c: '#EFE8D6', ls: 2 });
    y += H + 12; b += capT(X0, y, CW, g.cap); y += capH(g.cap, CW); }
  if (g.credit) { b += T(X0, y, CW, 20, '图源　' + g.credit, { f: HEI, c: SUB }); y += 40; }
  if (g.more) { y += 26; const r = pics(g.more, y); b += r.b; ov += r.ov; y = r.y; }
  return { b, ov, y }; }
// 显影：照片上盖一排纸色细横线（留缝，像扫描中），点照片 → 线宽 5.4→0，照片一行行“生成”出来；提示随点击隐藏
function develop(x, y, w, h) { let d = ''; for (let q = 3.5; q < h; q += 7) d += `M${x} ${M.n(y + q)}h${w}`;
  return `<g style="pointer-events:auto" fill="none" stroke="${PA}" stroke-width="5.4"><path d="${d}"/><g>${mark(x + 46, y + h - 56, '点照片，生成一次')}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#000" opacity="0" stroke="none"/><set attributeName="visibility" to="hidden" begin="click" fill="freeze"/></g><animate attributeName="stroke-width" values="5.4;5.4;0" keyTimes="0;.12;1" dur="2.6s" begin="click" fill="freeze" restart="never" calcMode="spline" keySplines=".4 0 .6 1;.5 0 .3 1"/></g>`; }
// 路线：机器人从“互联网视频”走进“真机”，终点窗户亮灯（照 props.routeMap 的写法自画：要换起终点图形、把提示放进点后隐藏的组）
function route(y) { const mx = X0, mw = CW, mh = 440, bg = V2 ? '#F7F2E6' : '#FBF9F4'; let b = '', ov = '';
  b += blk(mx, y, mw, mh, bg, `border:3px solid ${K};box-shadow:inset 0 0 0 6px ${bg},inset 0 0 0 7px ${K}`);
  const rt = 'M0 0C100 -10 120 -120 220 -132', R0 = [236, 330], lx = mw - 170, ly = 40;
  b += sv(mx, y, mw, mh, `<path d="${rt}" transform="translate(${R0[0]} ${R0[1]})" fill="none" stroke="${AC}" stroke-width="5" stroke-dasharray="14 10" stroke-linecap="round"/>`
    + `<g transform="translate(30 250)"><rect width="150" height="100" rx="10" fill="${K}"/><rect x="10" y="10" width="130" height="80" rx="4" fill="#3A3F52"/><path d="M62 32L94 50L62 68Z" fill="#fff"/><rect x="55" y="100" width="40" height="14" fill="${K}"/></g>`
    + `<g transform="translate(${lx} ${ly})"><path d="M0 50L60 12L120 50Z" fill="${K}"/><rect x="6" y="50" width="108" height="110" fill="#fff" stroke="${K}" stroke-width="4"/><rect x="48" y="112" width="24" height="48" fill="${K}"/></g>`);
  b += T(mx + 30, y + 380, 200, 24, '互联网视频', { f: HEI, c: K, wt: 700 }) + T(mx + lx + 132, y + ly + 120, 60, 24, '真机', { f: HEI, c: K, wt: 700 });
  b += T(mx + 40, y + 70, 300, 28, '在世界模型里试错 →', { f: KAI, c: AC });
  const win = [[18, 70], [74, 70]].map(([q, r]) => `<rect x="${mx + lx + q}" y="${y + ly + r}" width="28" height="28" rx="3"/>`).join('');
  const robot = `<path d="M0 -50V-62" stroke="${K}" stroke-width="3.5"/><circle cy="-66" r="6" fill="${AC}" stroke="${K}" stroke-width="3"/><rect x="-32" y="-50" width="64" height="50" rx="12" fill="#FBF9F4" stroke="${K}" stroke-width="3.5"/><rect x="-22" y="-38" width="44" height="22" rx="8" fill="${K}"/><circle cx="-10" cy="-27" r="4.5" fill="#FBF9F4"/><circle cx="10" cy="-27" r="4.5" fill="#FBF9F4"/><rect x="-24" y="4" width="48" height="34" rx="8" fill="#FBF9F4" stroke="${K}" stroke-width="3.5"/><path d="M-24 14h-12M24 14h12" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`;
  const walker = `<g transform="translate(${mx + R0[0]} ${y + R0[1] - 10})"><g>${robot}<g>${mark(-40, -96, '点机器人', 'l')}<rect x="-60" y="-80" width="120" height="130" fill="#000" opacity="0"/><set attributeName="visibility" to="hidden" begin="click" fill="freeze"/></g><animateMotion path="${rt}" dur="2s" begin="click" fill="freeze" restart="never" calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines=".5 0 .3 1"/></g></g>`;
  ov += `<g fill="#D8D2C2" style="pointer-events:auto">${win}${walker}<animate attributeName="fill" values="#D8D2C2;#F0B84A" dur=".4s" begin="click + 1.9s" fill="freeze" restart="never"/></g>`;
  return { b, ov, h: mh }; }

// ---------- 各块 ----------
const B = {}, HINT = {};
B.hero = () => { let b = '', ov = '', y;
  if (V2) { // 号外首屏：粉块切入 + 蓝色巨号 10 叠印 + 网点地球
    b += `<div style="position:absolute;left:300px;top:-80px;width:620px;height:820px;background:${AC};transform:rotate(8deg)"></div>`;
    b += `<div data-lint="skip"><div style="position:absolute;left:250px;top:120px;font:700 600px/1 ${FUT};color:${BL};mix-blend-mode:multiply;letter-spacing:-40px">10</div></div>`;
    b += photo(path.resolve(ROOT, '素材/worldlabs.png'), 40, 660, 400, 400, { tone: 'halftone', ink: BL, cell: 5, ang: 20, focus: [.55, .55], frame: 'round' });
    b += T(X0, 90, 420, 22, '号外　' + C.range, { f: F.F.cond, c: K, ls: 3, wt: 700 });
    b += T(X0, 150, 300, 84, 'AI<br>开始造<br>世界', { f: SONG, c: K, wt: 900, lh: 1.15 });
    b += T(470, 830, 240, 34, '这一个月的<br>10 条新闻', { f: SONG, c: K, wt: 900, lh: 1.4 }) + T(470, 950, 240, 26, C.lead, { f: HEI, c: K, lh: 1.7 });
    y = 1250;
  } else {
    b += T(X0, 84, 580, 22, '世界模型月报　·　' + C.range, { f: SONG, c: SUB, ls: 4 }) + F.rule(X0, 128, 580, K, 2);
    b += T(X0, 164, 600, 84, C.title, { f: SONG, c: K, wt: 900, lh: 1.2 }) + T(X0, 280, 580, 32, C.sub, { f: SONG, c: K, ls: 6 });
    const hit = new Set(C.items.map(x => x.d)), x0 = X0 - 6, y0 = 400, cw = 84, ch = 94; let k = 0;
    ['一', '二', '三', '四', '五', '六', '日'].forEach((w, i) => b += T(x0 + i * cw, y0, cw, 22, w, { f: SONG, c: SUB, a: 'center' }));
    b += F.rule(x0 + 12, y0 + 40, 7 * cw - 24, LINE, 1);
    for (let i = 0; i < 33; i++) { const dt = new Date(2026, 10, 4 + i), col = (dt.getDay() + 6) % 7, row = Math.floor((i + 2) / 7);
      const key = `${dt.getMonth() + 1}.${String(dt.getDate()).padStart(2, '0')}`, on = hit.has(key), cx = x0 + col * cw + cw / 2, cy = y0 + 92 + row * ch;
      if (on) { b += `<div style="position:absolute;left:${cx - 33}px;top:${cy - 33}px;width:66px;height:66px;border-radius:50%;border:2px solid ${AC}33"></div>`;
        const L = 2 * Math.PI * 33; ov += `<g transform="translate(${cx} ${cy}) rotate(${-80 + k * 23})" fill="none" stroke="${AC}" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="${M.n(L * 1.04)} ${M.n(L * 2)}" stroke-dashoffset="${M.n(L * 1.04)}"><circle r="33"/><animate attributeName="stroke-dashoffset" values="${M.n(L * 1.04)};0" dur=".45s" begin="${M.n(.6 + k * .22)}s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".4 0 .2 1"/></g>`; k++; }
      b += T(cx - 42, cy - 24, 84, 36, (dt.getDate() === 1 ? '<span style="font-size:20px">12/</span>' : '') + dt.getDate(), { f: TH.NUM, c: on ? AC : K, a: 'center', wt: on ? 700 : 400 }); }
    y = y0 + 92 + 4 * ch + 70;
    b += body(X0, y, CW, C.lead, 31); y += est(C.lead, CW, 31, 1.8) + 40;
  }
  // 图例：教读者认“可点”的记号
  b += markStatic(X0 + 30, y + 30) + T(X0 + 80, y + 10, CW - 80, 30, `看到这个<span style="color:${AC}">红点</span>的地方，点一下`, { f: TH.BODY, c: K, wt: 700 }); y += 64;
  b += T(X0 + 80, y, CW - 80, 24, '上半场写画面，下半场写世界，各点开一半读。', { f: TH.BODY, c: SUB, lh: 1.6 }); y += 100;
  return { b, ov, h: y }; };

const BTN = 96;
const seal = half => () => { const H = C.halves[half], its = C.items.filter(x => x.h === half); let b = '', y;
  if (V2) { b += blk(0, 30, 712, 400, half ? AC : BL) + `<div data-lint="skip"><div style="position:absolute;left:250px;top:40px;font:900 330px/1 ${SONG};color:${half ? BL : AC};mix-blend-mode:${half ? 'multiply' : 'screen'};white-space:nowrap">${H.key}</div></div>`;
    b += T(X0, 80, 300, 24, (half ? '下半场　06—10' : '上半场　01—05'), { f: F.F.cond, c: PA, ls: 3, wt: 700 }) + T(X0, 140, 230, 30, ['图像与视频生成<br>更清晰、更长<br>更能写字', '世界模型<br>让机器先在<br>想象里学会物理'][half], { f: HEI, c: PA, lh: 1.6 }); y = 470;
  } else { b += F.rule(X0, 40, CW, K, 2) + T(X0, 70, 520, 24, (half ? '下半场' : '上半场') + '　' + H.range, { f: SONG, c: SUB, ls: 4 });
    b += `<div data-lint="skip">${T(X0 - 8, 104, 640, 250, H.key, { f: SONG, c: K, wt: 900, lh: 1, ls: -6 })}</div>` + T(X0, 382, CW, 27, H.note, { f: SONG, c: K, lh: 1.6 }); y = 452; }
  its.forEach((it, i) => { b += T(X0, y, 100, 24, V2 ? String(half * 5 + i + 1).padStart(2, '0') : it.d, { f: TH.NUM, c: AC, wt: 700 }) + T(X0 + 100, y - 2, CW - 100, 26, it.head.replace(/：.*/, '').replace(/<br>/g, ''), { f: TH.BODY, c: K, lh: 1.4 }); y += 46; });
  y += 30; const by = y; y += BTN + 50; // 按钮画在折叠层的提示 SVG 里，展开后随折叠层一起消失；位图这里只留位置
  const label = `展开${half ? '下' : '上'}半场 · 5 条详读`;
  HINT[half] = `<g pointer-events="none"><rect x="${X0}" y="${by}" width="${CW}" height="${BTN}" rx="${BTN / 2}" fill="${V2 ? K : AC}"/><text x="${X0 + CW / 2 + 4}" y="${by + 60}" font-size="34" font-weight="bold" fill="#fff" text-anchor="middle" letter-spacing="3">${label}</text>`
    + `<circle cx="${X0 + 52}" cy="${by + BTN / 2}" r="14" fill="#fff"/><circle cx="${X0 + 52}" cy="${by + BTN / 2}" r="14" fill="none" stroke="#fff" stroke-width="4"><animate attributeName="r" values="14;40" dur="1.5s" begin="0s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="1.5s" begin="0s" repeatCount="indefinite"/></circle></g>`
    + M.hintArrow(X0 + CW - 56, by + BTN / 2 - 4, '#fff');
  return { b, ov: '', h: y }; };
B.sealA = seal(0); B.sealB = seal(1);

function item(i) { return () => { const it = C.items[i]; let b = '', ov = '', y = 60;
  b += pin(y + 40);
  if (V2) { b += `<div data-lint="skip"><div style="position:absolute;left:-26px;top:${y - 60}px;font:700 300px/1 ${FUT};color:${AC};letter-spacing:-16px;opacity:.92">${String(i + 1).padStart(2, '0')}</div></div>`;
    b += T(390, y + 30, 320, 24, it.d + '　' + it.who, { f: F.F.cond, c: BL, wt: 700, ls: 1 }); y += 290;
  } else { b += T(X0, y, 300, 84, it.d.replace('.', `<span style="color:${SUB}">/</span>`), { f: TH.NUM, c: AC, lh: 1 }) + T(X0 + 300, y + 30, CW - 300, 24, it.who, { f: SONG, c: SUB, ls: 3 }); y += 130; }
  if (it.big) { const [num, unit = ''] = it.big; b += T(X0 - 6, y, 660, 150, num + (unit ? `<span style="font:900 44px ${SONG};margin-left:14px">${unit}</span>` : ''), { f: TH.NUM, c: V2 ? BL : K, lh: 1 }); y += 180; }
  b += T(X0, y, CW, 40, it.head, { f: TH.TIT, c: K, wt: 900, lh: 1.4 }); y += est(it.head, CW, 40, 1.4) + 36;
  const LW = 112, TW = CW - LW;
  const pt = ([lab, txt]) => { const s = T(X0, y + 6, LW - 10, 22, lab, { f: TH.BODY, c: AC, wt: 700, ls: 1 }) + body(X0 + LW, y, TW, txt); y += est(txt, TW, 29, 1.8) + 26; return s; };
  it.pts.slice(0, 2).forEach(p => b += pt(p));
  if (it.pics) { y += 16; const r = pics(it.pics, y); b += r.b; ov += r.ov; y = r.y + 30; }
  it.pts.slice(2).forEach(p => b += pt(p));
  if (it.route) { y += 20; const r = route(y); b += r.b; ov += r.ov; y += r.h + 40; }
  b += T(X0, y, CW, 20, '出处　' + it.src, { f: HEI, c: SUB }); y += 100;
  return { b, ov, h: y }; }; }
const IDS = ['a0', 'a1', 'a2', 'a3', 'a4', 'b5', 'b6', 'b7', 'b8', 'b9']; IDS.forEach((n, i) => B[n] = item(i));
B.end = () => { let b = '', y = 70;
  b += F.rule(X0, y, CW, K, 2); y += 50;
  b += T(X0, y, CW, 40, C.end, { f: TH.TIT, c: K, wt: 900, lh: 1.5 }); y += est(C.end, CW, 40, 1.5) + 60;
  b += T(X0, y, CW, 22, '本期出处', { f: TH.BODY, c: SUB, ls: 4 }); y += 46;
  C.items.forEach((it, i) => { const t = `<span style="color:${AC};font-family:${TH.NUM}">${V2 ? String(i + 1).padStart(2, '0') : it.d}</span>　${it.who}：${it.src}`; b += T(X0, y, CW, 22, t, { f: TH.BODY, c: K, lh: 1.6 }); y += est(t, CW, 22, 1.6) + 8; });
  y += 30; b += T(X0, y, CW, 22, C.srcNote, { f: TH.BODY, c: SUB, lh: 1.7 }); y += est(C.srcNote, CW, 22, 1.7) + 160;
  return { b, ov: '', h: y }; };

// ---------- 两遍 ----------
const ORDER = ['hero', 'sealA', 'a0', 'a1', 'a2', 'a3', 'a4', 'sealB', 'b5', 'b6', 'b7', 'b8', 'b9', 'end'];
for (const n of ORDER) HS[n] = Math.round(B[n]().h / 2) * 2;
{ let a = 0; for (const n of ORDER) { Y0[n] = a; a += HS[n]; } TOTAL = a; }
for (const d of ['art', 'svg', 'panels', 'images']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const hasOv = {};
for (const n of ORDER) { const r = B[n](), h = HS[n];
  fs.writeFileSync(`${OUT}/art/${n}.html`, page(W, h, PA, through(n, { top: n === 'hero' && !V2 ? 84 : 0, end: n === 'end' }) + r.b, { paper: TH.paper }));
  fs.writeFileSync(`${OUT}/art/${n}.h`, '' + h); hasOv[n] = !!r.ov; if (r.ov) fs.writeFileSync(`${OUT}/svg/${n}.svg`, M.svg(h, r.ov)); }
const blkOf = n => hasOv[n] ? { img: `images/${n}.jpg`, overlay: `svg/${n}.svg` } : { img: `images/${n}.jpg` };
const panel = (name, ns, half) => { const j = { bg: PA, blocks: ns.map(blkOf) }; if (half != null) { const s = ns[0]; j.cover = HS[s]; j.dur = 1.6; j.hint = `svg/${s}-hint.svg`; fs.writeFileSync(`${OUT}/${j.hint}`, HINT[half]); } fs.writeFileSync(`${OUT}/panels/${name}.json`, JSON.stringify(j)); };
panel('hero', ['hero']); panel('A', ['sealA', 'a0', 'a1', 'a2', 'a3', 'a4'], 0); panel('B', ['sealB', 'b5', 'b6', 'b7', 'b8', 'b9'], 1); panel('end', ['end']);
fs.writeFileSync(`${OUT}/post.md`, `---\ntitle: AI 开始造世界：这一个月的 10 条新闻\nalt_titles: 从画面到世界：11 月 AIGC 与世界模型十件事 | 33 天，10 个日子：生成式 AI 这个月做了什么\ndigest: 11 月 4 日到 12 月 6 日，生成式 AI 的 10 条新闻：上半场是更清晰、更长、能写字的图像和视频，下半场是让机器人先在想象里学物理的世界模型。\nlayout: long\n---\n{{panel:hero}}\n\n{{panel:A}}\n\n{{panel:B}}\n\n{{panel:end}}\n`);
fs.writeFileSync(`${OUT}/profile.json`, JSON.stringify({ name: '', author: '', theme: { accent: AC, text: K } }));
// 封面
const calMini = (x0, y0, step, r, fs1) => { let s = ''; const hit = new Set(C.items.map(x => x.d)); for (let i = 0; i < 33; i++) { const dt = new Date(2026, 10, 4 + i), col = (dt.getDay() + 6) % 7, row = Math.floor((i + 2) / 7), on = hit.has(`${dt.getMonth() + 1}.${String(dt.getDate()).padStart(2, '0')}`), cx = x0 + col * step, cy = y0 + row * step; if (on) s += `<div style="position:absolute;left:${cx - r}px;top:${cy - r}px;width:${2 * r}px;height:${2 * r}px;border-radius:50%;border:2.5px solid ${AC}"></div>`; s += T(cx - 22, cy - fs1 * .65, 44, fs1, '' + dt.getDate(), { f: TH.NUM, c: on ? AC : '#B5AFA3', a: 'center', wt: on ? 700 : 400 }); } return s; };
if (V2) {
  fs.writeFileSync(`${OUT}/art/cover.html`, page(900, 383, PA, `<div style="position:absolute;left:470px;top:-60px;width:520px;height:520px;background:${AC};transform:rotate(8deg)"></div><div style="position:absolute;left:470px;top:20px;font:700 400px/1 ${FUT};color:${BL};mix-blend-mode:multiply;letter-spacing:-30px">10</div>` + T(60, 60, 420, 20, '号外　' + C.range, { f: F.F.cond, c: K, ls: 3, wt: 700 }) + T(60, 120, 420, 76, 'AI 开始<br>造世界', { f: SONG, c: K, wt: 900, lh: 1.15 }), { paper: 'fine' }));
  fs.writeFileSync(`${OUT}/art/square.html`, page(500, 500, PA, `<div style="position:absolute;left:180px;top:-40px;width:420px;height:600px;background:${AC};transform:rotate(8deg)"></div><div style="position:absolute;left:150px;top:150px;font:700 340px/1 ${FUT};color:${BL};mix-blend-mode:multiply;letter-spacing:-24px">10</div>` + T(40, 50, 240, 56, 'AI 开始<br>造世界', { f: SONG, c: K, wt: 900, lh: 1.15 }), { paper: 'fine' }));
} else {
  fs.writeFileSync(`${OUT}/art/cover.html`, page(900, 383, PA, T(60, 56, 500, 20, '世界模型月报　·　' + C.range, { f: SONG, c: SUB, ls: 4 }) + F.rule(60, 96, 780, K, 2) + T(60, 128, 520, 76, 'AI 开始<br>造世界', { f: SONG, c: K, wt: 900, lh: 1.15 }) + calMini(560, 140, 46, 20, 20), { paper: 'fine' }));
  fs.writeFileSync(`${OUT}/art/square.html`, page(500, 500, PA, T(0, 70, 500, 20, '世界模型月报', { f: SONG, c: SUB, ls: 6, a: 'center' }) + T(0, 130, 500, 74, 'AI 开始<br>造世界', { f: SONG, c: K, wt: 900, lh: 1.2, a: 'center' }) + `<div style="position:absolute;left:190px;top:340px;width:120px;height:120px;border-radius:50%;border:4px solid ${AC}"></div>` + T(190, 368, 120, 56, '10', { f: TH.NUM, c: AC, a: 'center', wt: 700 }), { paper: 'fine' }));
}
fs.writeFileSync(`${OUT}/order.txt`, ORDER.join(' '));
console.log(V2 ? 'v2' : 'v3', 'TOTAL', TOTAL, ORDER.map(n => n + ':' + HS[n]).join(' '));
