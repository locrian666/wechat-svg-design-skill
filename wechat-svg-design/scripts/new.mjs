// 新建一篇长图项目的骨架：gen.mjs（两遍生成、全篇纵坐标、折叠、叠层动画都已接好）+ render.sh + profile.json + post.md。
// 用法: node new.mjs <项目目录>
// 骨架能直接跑通（sh render.sh 出一篇三块的示意长图），然后把内容和版式换成这一篇自己的世界。
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const dir = process.argv[2]; if (!dir) { console.error('用法: node new.mjs <项目目录>'); process.exit(2); }
const S = fs.realpathSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'));
let D = path.resolve(dir);
if (fs.existsSync(path.join(D, 'gen.mjs'))) { console.error(`${D}/gen.mjs 已存在，不覆盖`); process.exit(1); }
fs.mkdirSync(D, { recursive: true });
D = fs.realpathSync(D);
let K = path.relative(D, path.join(S, 'kits')).split(path.sep).join('/'); if (!K.startsWith('.')) K = './' + K;
const SR = path.relative(D, S).split(path.sep).join('/') || '.';

const gen = `// 一篇长图的生成器。结构：内容数据 → 皮肤 → 每块一个函数（返回 {b 位图层 HTML, ov 叠层 SVG 片段, h 高度}）→ 两遍生成 → 面板配置。
// 静态字一律写进 b（浏览器排字）；只有会动、会被点的东西写进 ov。
import fs from 'node:fs';
import { page } from '${K}/photo.mjs'; import * as F from '${K}/motifs.mjs'; import * as M from '${K}/motion.mjs';
const W = 750, T = F.T;

// ---------- 内容（事实一字不改）----------
const C = {
  title: '标题', kicker: '栏目 · 日期',
  lead: '导语：一两句话说清读者会带走什么。',
  ch: [{ k: '一', t: '第一章', body: '正文。静态字交给浏览器排，不手动断行。' }],
  end: '结尾一句。', sign: '落款',
};

// ---------- 皮肤（方向定好后改这里）----------
const PA = '#F3EFE6', INK = '#1E1E1E', AC = '#D2452B', SUB = '#77736B', X0 = 60, CW = 630;
const est = (html, w, s, lh) => html.replace(/<[^>]+>/g, '').split('\\n').reduce((a, seg) => a + Math.max(1, Math.ceil([...seg].reduce((n, ch) => n + (/[\\x00-\\xff]/.test(ch) ? .55 : 1), 0) / Math.floor(w / s))), 0) * s * lh;

// ---------- 两遍生成用的全篇坐标 ----------
let HS = {}, Y0 = {}, TOTAL = 1;
// 贯穿元素按全篇纵坐标画：这里是左侧一条细刻度线，每 40 一格，跨块不断、不错位
const through = n => { const y0 = Y0[n] || 0, h = HS[n] || 0; let s = F.rule(30, 0, 2, INK, h);
  for (let gy = Math.ceil(y0 / 40) * 40; gy < y0 + h; gy += 40) s += F.rule(30, gy - y0, gy % 200 ? 10 : 20, INK, 2); return s; };

// ---------- 每块一个函数 ----------
const B = {}, HINT = {};
B.hero = () => { let y = 120, b = '', ov = '';
  b += T(X0, y, CW, 22, C.kicker, { c: SUB, ls: 4 }); y += 60;
  b += T(X0, y, CW, 96, C.title, { f: F.F.song, wt: 900, lh: 1.15, c: INK }); y += est(C.title, CW, 96, 1.15) + 50;
  b += T(X0, y, CW, 30, C.lead, { c: INK, lh: 1.7 }); y += est(C.lead, CW, 30, 1.7) + 60;
  // 一处点击：点红点，红点放大一圈（动画挂在被点元素自己或它的祖先上）
  ov += M.tap(375, y + 60, \`<circle r="40" fill="\${AC}"/>\`, [-60, -60, 120, 120], \`<animateTransform attributeName="transform" type="scale" values="1;1.6;1.3" dur=".6s" begin="click" fill="freeze"/>\`);
  y += 200; return { b, ov, h: y }; };
// 折叠章：seal 是收起时露在外面的封条，body 是展开后的内容
C.ch.forEach((c, i) => {
  B['seal' + i] = () => { const h = 300; HINT[i] = \`<g pointer-events="none"><rect x="\${X0}" y="200" width="\${CW}" height="72" rx="36" fill="\${AC}"/><text x="375" y="247" font-size="30" font-weight="bold" fill="#fff" text-anchor="middle">展开 · \${c.t}</text></g>\`;
    return { b: T(X0, 40, CW, 140, c.k, { f: F.F.song, wt: 900, lh: 1, c: INK }), ov: '', h }; };
  B['body' + i] = () => { let y = 40, b = ''; b += T(X0, y, CW, 32, c.body, { c: INK, lh: 1.75 }); y += est(c.body, CW, 32, 1.75) + 80; return { b, ov: '', h: y }; };
});
B.end = () => { let y = 80, b = ''; b += T(X0, y, CW, 44, C.end, { f: F.F.song, wt: 900, c: INK, lh: 1.5 }); y += est(C.end, CW, 44, 1.5) + 40;
  b += T(X0, y, CW, 24, C.sign, { c: SUB }); y += 140; return { b, ov: '', h: y }; };

// ---------- 两遍 ----------
const ORDER = ['hero', ...C.ch.flatMap((_, i) => ['seal' + i, 'body' + i]), 'end'];
for (const n of ORDER) HS[n] = Math.ceil(B[n]().h / 10) * 10;         // 第一遍：量高（取 10 的倍数：按 1.2 倍渲染才是整像素）
{ let a = 0; for (const n of ORDER) { Y0[n] = a; a += HS[n]; } TOTAL = a; }
for (const d of ['art', 'svg', 'panels', 'images']) fs.mkdirSync(d, { recursive: true });
const hasOv = {};
for (const n of ORDER) { const r = B[n](), h = HS[n];                  // 第二遍：按全篇坐标画
  fs.writeFileSync(\`art/\${n}.html\`, page(W, h, PA, through(n) + r.b)); fs.writeFileSync(\`art/\${n}.h\`, '' + h);
  hasOv[n] = !!r.ov; if (r.ov) fs.writeFileSync(\`svg/\${n}.svg\`, M.svg(h, r.ov)); }
const blk = n => hasOv[n] ? { img: \`images/\${n}.jpg\`, overlay: \`svg/\${n}.svg\` } : { img: \`images/\${n}.jpg\` };
const panel = (name, ns, fold) => { const j = { bg: PA, blocks: ns.map(blk) };
  if (fold != null) { j.cover = HS[ns[0]]; j.dur = 1.6; j.hint = \`svg/\${ns[0]}-hint.svg\`; fs.writeFileSync(j.hint, HINT[fold]); }
  fs.writeFileSync(\`panels/\${name}.json\`, JSON.stringify(j)); };
panel('hero', ['hero']); C.ch.forEach((_, i) => panel('c' + i, ['seal' + i, 'body' + i], i)); panel('end', ['end']);
fs.writeFileSync('post.md', \`---\\ntitle: \${C.title}\\ndigest: \${C.lead}\\nlayout: long\\n---\\n\` + ['hero', ...C.ch.map((_, i) => 'c' + i), 'end'].map(p => \`{{panel:\${p}}}\`).join('\\n\\n') + '\\n');
fs.writeFileSync('order.txt', ORDER.join(' '));
// 封面：2.35:1（900×383）和 1:1（500×500）
fs.writeFileSync('art/cover.html', page(900, 383, PA, T(60, 120, 780, 84, C.title, { f: F.F.song, wt: 900, c: INK, lh: 1.2 })));
fs.writeFileSync('art/square.html', page(500, 500, PA, T(40, 160, 420, 72, C.title, { f: F.F.song, wt: 900, c: INK, lh: 1.2, a: 'center' })));
console.log('TOTAL', TOTAL, ORDER.map(n => n + ':' + HS[n]).join(' '));
`;

const render = `#!/bin/sh
# 一键：生成 → 渲染全部块 → 封面 → build。不放删除命令。
cd "$(dirname "$0")"; S="${SR}"
node gen.mjs || exit 1
for n in $(cat order.txt); do node "$S/scripts/browser.mjs" shot art/$n.html images/$n.jpg 750 $(cat art/$n.h) --scale 1.2 --quality 55 || exit 1; done
node "$S/scripts/browser.mjs" shot art/cover.html images/cover.png 900 383 --scale 1.5
node "$S/scripts/browser.mjs" shot art/square.html images/cover-square.png 500 500 --scale 1.5
node "$S/scripts/build.mjs" . --profile profile.json
`;
fs.writeFileSync(path.join(D, 'gen.mjs'), gen);
fs.writeFileSync(path.join(D, 'render.sh'), render);
if (!fs.existsSync(path.join(D, 'profile.json'))) fs.copyFileSync(path.join(S, 'assets/profile.json'), path.join(D, 'profile.json'));
console.log(`已建好 ${D}：gen.mjs、render.sh、profile.json。先跑 sh render.sh 看骨架能出图，再改成这一篇的内容和世界。`);
