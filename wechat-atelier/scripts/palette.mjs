// 由素材档案推导配色候选，并把每个候选渲染成带照片的小海报，方便直接比较。
// 用法: node palette.mjs <图片文件夹> [主图文件名] [输出目录]   需先跑 analyze.mjs（读 <图片文件夹>/_analysis/analysis.json）
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { spawnSync } from 'node:child_process';
import * as K from '../kits/color.mjs';
const S = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dir = process.argv[2]; if (!dir) { console.error('用法: node palette.mjs <图片文件夹> [主图文件名] [输出目录]'); process.exit(2); }
const A = JSON.parse(fs.readFileSync(path.join(dir, '_analysis/analysis.json'), 'utf8')).filter(r => !r.error);
const lib = JSON.parse(fs.readFileSync(path.join(S, 'assets/palettes.json'), 'utf8')).palettes;
const hero = A.find(r => r.file === process.argv[3]) || [...A].sort((a, b) => b.size[0] * b.size[1] - a.size[0] * a.size[1])[0];
const out = process.argv[4] || path.join(dir, '_analysis'); fs.mkdirSync(out, { recursive: true });
// 整组照片的性格
const hues = A.map(r => K.toOklch(r.accent)), dom = A.map(r => K.toOklch(r.palette[0].hex));
const avgL = A.reduce((s, r) => s + r.lum, 0) / A.length, warm = A.filter(r => r.temp === '暖').length - A.filter(r => r.temp === '冷').length;
const acc = K.toOklch(hero.accent), [hL, hC, hH] = acc;
const hd = (a, b) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));
// 1 取自照片：底取画面里最大的浅色（或深色），字保证对比
const light = [...hero.palette].sort((a, b) => b.lum - a.lum)[0], darkest = [...hero.palette].sort((a, b) => a.lum - b.lum)[0];
const fromPhoto = avgL < .42
  ? { name: '取自照片 · 深', bg: K.adjust(darkest.hex, { L: .18 }), ink: K.adjust(light.hex, { L: .95, C: .02 }), accent: K.adjust(hero.accent, { L: Math.max(.62, hL), dC: .04 }), soft: K.adjust(darkest.hex, { L: .26 }) }
  : { name: '取自照片 · 浅', bg: K.adjust(light.hex, { L: .94, C: Math.min(.03, K.toOklch(light.hex)[1]) }), ink: K.adjust(darkest.hex, { L: .2 }), accent: K.adjust(hero.accent, { L: Math.min(.58, hL), dC: .03 }), soft: K.adjust(light.hex, { L: .86 }) };
fromPhoto.why = `底和字都取自主图，强调色是主图里最跳的 ${hero.accent}（${K.describe(hero.accent)}），整篇和照片一个色调`;
// 2 照片撞色：用强调色的对面做大面积底，照片像被放在对比色的墙上
const clashBg = { name: '照片撞色', bg: K.fromOklch(hL > .6 ? .32 : .62, Math.max(.12, hC), hH + 180), ink: '#F6F1E7', accent: K.adjust(hero.accent, { L: .74, C: Math.max(.14, hC) }), clash: K.adjust(hero.accent, { L: .74, C: Math.max(.14, hC) }), soft: K.fromOklch(hL > .6 ? .26 : .54, Math.max(.12, hC), hH + 180) };
if (K.contrast(clashBg.ink, clashBg.bg) < 4.5) clashBg.ink = '#151515';
clashBg.why = `底色取强调色 ${K.describe(hero.accent)} 的对面，照片放上去会被推到前面，最有冲击力`;
// 2b 多色撞色：收集整组照片里饱和、有面积的颜色（如现场的彩色坐墩、服装、道具），色相去重，组成一盒“积木色”
const pool = A.flatMap(r => (r.vivid || []).map(v => ({ ...v, sat: 1, lum: .5 })).concat(r.palette.filter(p => p.share > .02 && p.sat > .38 && p.lum > .2 && p.lum < .85))).map(p => ({ ...p, o: K.toOklch(p.hex) })).sort((a, b) => b.o[1] * Math.sqrt(b.share) - a.o[1] * Math.sqrt(a.share));
const picks = []; for (const p of pool) if (picks.every(q => hd(q.o[2], p.o[2]) > 35)) picks.push(p);
let multi = null;
if (picks.length >= 3) { const cs = picks.slice(0, 4).map(p => { const H = p.o[2], yel = H > 70 && H < 115; return K.fromOklch(yel ? .84 : Math.min(.66, Math.max(.52, p.o[0] + .12)), Math.max(yel ? .16 : .15, p.o[1] * 1.35), H); }); multi = { name: '多色撞色 · 取自照片', bg: '#EFEAE0', ink: '#151515', accent: cs[0], clash: cs[1], soft: cs[2], extra: cs.slice(2), why: `照片里散落着 ${picks.length} 种饱和色（${cs.map(K.describe).join('、')}），提亮成一盒积木色，每段一块满版，纸色底把它们隔开` }; }
// 3 配色库：与照片同调的，和刻意反差的
const score = p => { const pa = K.toOklch(p.accent), pb = K.toOklch(p.bg); let s = 0; s += Math.min(...hues.map(h => hd(h[2], pa[2]))) / 180; s += Math.abs(pb[0] - avgL) * .6; const pw = (pb[2] < 100 || pb[2] > 330) && pb[1] > .04 ? 1 : pb[1] < .04 ? 0 : -1; s += warm && pw && Math.sign(warm) !== pw ? .3 : 0; return s; };
const ranked = lib.map(p => ({ ...p, s: score(p) })).sort((a, b) => a.s - b.s);
const near = ranked.slice(0, 4).map(p => ({ ...p, name: p.name + ' · 同调' })), far = ranked.filter(p => /撞色/.test(p.type)).slice(-2).map(p => ({ ...p, name: p.name + ' · 反差' }));
const C = [fromPhoto, clashBg, ...(multi ? [multi] : []), ...near.slice(0, multi ? 3 : 4), ...far];
const img = pathToFileURL(path.resolve(dir, hero.file)).href, fx = hero.focus;
const card = (p, i) => { const tall = hero.ratio < 1, pw = 300, ph = tall ? 260 : 190; return `<div class=c style="background:${p.bg}"><div style="position:absolute;left:26px;top:22px;font:600 13px Futura,sans-serif;letter-spacing:3px;color:${p.ink};opacity:.7">0${i + 1}</div>
<div style="position:absolute;left:${(360 - pw) / 2}px;top:58px;width:${pw}px;height:${ph}px;background:url('${img}') ${fx[0] * 100}% ${fx[1] * 100}%/cover;box-shadow:0 10px 24px #0004"></div>
${p.clash && p.clash !== p.accent ? `<div style="position:absolute;right:0;top:${58 + ph - 40}px;width:120px;height:120px;background:${p.clash}"></div>` : p.clash ? `<div style="position:absolute;left:0;bottom:0;width:360px;height:70px;background:${p.clash}"></div>` : ''}
<div style="position:absolute;left:26px;top:${80 + ph}px;width:310px;font:900 54px/1.05 'Songti SC';color:${p.ink}">标题在这里</div>
<div style="position:absolute;left:26px;top:${150 + ph}px;width:70px;height:8px;background:${p.accent}"></div>
<div style="position:absolute;left:26px;top:${170 + ph}px;width:310px;font:14px/1.6 'PingFang SC';color:${p.ink};opacity:.85">正文示意，正文示意正文示意。</div></div>
<div class=t><b>${p.name}</b><br><span class=sw>${['bg', 'ink', 'accent', 'clash', 'soft'].filter(r => p[r]).concat((p.extra || []).slice(1).map((_, i) => 'x' + i)).map(r => r[0] === 'x' ? `<i style="background:${p.extra[+r.slice(1) + 1]}"></i>${p.extra[+r.slice(1) + 1]}` : `<i style="background:${p[r]}" title="${r}"></i>${p[r]}`).join(' ')}</span><br>${p.why}<br><em>${K.audit(p).join('　')}</em></div>`; };
const html = `<!doctype html><meta charset=utf-8><style>body{margin:0;padding:16px;background:#1d1d1d;width:1528px;display:grid;grid-template-columns:repeat(4,360px);gap:22px 24px;font:13px/1.5 'PingFang SC';color:#ddd}.c{position:relative;width:360px;height:470px;overflow:hidden}.t{margin-top:10px}i{display:inline-block;width:12px;height:12px;vertical-align:-1px;margin:0 3px 0 6px;outline:1px solid #fff4}em{color:#9a9a9a;font-style:normal;font-size:12px}b{font-size:15px;color:#fff}</style>${C.map((p, i) => `<div>${card(p, i)}</div>`).join('')}`;
fs.writeFileSync(path.join(out, 'palettes.html'), html);
fs.writeFileSync(path.join(out, 'palettes.json'), JSON.stringify(C.map(({ s, ...p }) => p), null, 1));
const r = spawnSync(process.execPath, [path.join(S, 'scripts/browser.mjs'), 'shot', path.join(out, 'palettes.html'), path.join(out, 'palettes.jpg'), '1560', '1300', '--full', '--scale', '1', '--quality', '84'], { encoding: 'utf8' });
console.log(`主图 ${hero.file}；整组 ${A.length} 张，平均亮度 ${avgL.toFixed(2)}，冷暖倾向 ${warm > 0 ? '暖' : warm < 0 ? '冷' : '中性'}`);
C.forEach((p, i) => console.log(`0${i + 1} ${p.name}  bg ${p.bg} ink ${p.ink} accent ${p.accent}${p.clash ? ' clash ' + p.clash : ''}`));
console.log(r.stdout.trim(), r.stderr.trim(), `\n→ ${path.join(out, 'palettes.jpg')}（候选配色放在主图上的效果）`);
