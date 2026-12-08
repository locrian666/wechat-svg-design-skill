// 用法: node build.mjs <post目录> --profile <json>
import fs from 'node:fs'; import path from 'node:path';
const dir = process.argv[2], pi = process.argv.indexOf('--profile');
if (!dir || pi < 0 || !process.argv[pi + 1]) { console.error('用法: node build.mjs <post目录> --profile <profile.json>'); process.exit(2); }
const P = JSON.parse(fs.readFileSync(process.argv[pi + 1], 'utf8'));
const T = { accent: '#E5397F', text: '#2b2f36', muted: '#8a909c', soft: '#f5f6f8', fontSize: 16, lineHeight: 1.85, heading: 'bar', ...P.theme };
const errs = [], warns = [], E = m => errs.push(m), W = m => warns.push(m);
const raw = fs.readFileSync(path.join(dir, 'post.md'), 'utf8').replace(/\r\n/g, '\n');
const fm = raw.match(/^---\n([\s\S]*?)\n---\n?/), meta = {};
if (fm) for (const l of fm[1].split('\n')) { const i = l.indexOf(':'); if (i > 0) meta[l.slice(0, i).trim()] = l.slice(i + 1).trim(); }
else E('post.md 缺少开头的 --- 元信息');
const body = fm ? raw.slice(fm[0].length) : raw;
const len = s => [...(s || '')].length;
if (!meta.title) E('缺标题'); else if (len(meta.title) > 32) E(`标题 ${len(meta.title)} 字，超过 32`);
if (!meta.digest) W('缺摘要'); else if (len(meta.digest) > 120) E(`摘要 ${len(meta.digest)} 字，超过 120`);
if (len(meta.author || P.author) > 16) E('作者超过 16 字');
for (const m of raw.matchAll(/【待补[^】]*】/g)) W('未解决 ' + m[0]);

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function inline(s) {
  const keep = [];
  s = s.replace(/`([^`]+)`/g, (_, c) => { keep.push(`<span style="font-family:Menlo,monospace;font-size:90%;background-color:${T.soft};color:${T.accent};padding:2px 5px;border-radius:3px;">${esc(c)}</span>`); return `\u0001${keep.length - 1}\u0001`; });
  return esc(s)
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1（$2）')
    .replace(/\*\*(.+?)\*\*/g, `<strong style="font-weight:bold;color:${T.text};">$1</strong>`)
    .replace(/\*(.+?)\*/g, `<span style="color:${T.accent};">$1</span>`)
    .replace(/\u0001(\d+)\u0001/g, (_, i) => keep[i]);
}
const TAGS = new Set('svg g path rect circle ellipse line polyline polygon text tspan animate set animateTransform animateMotion foreignObject image'.split(' '));
const ATTR = new Set('x y width height opacity visibility fill stroke stroke-width stroke-dashoffset stroke-dasharray d points cx cy r rx ry x1 y1 x2 y2 transform'.split(' '));
function lintSvg(n, s) {
  const e = m => E(`svg/${n}: ${m}`), w = m => W(`svg/${n}: ${m}`);
  let first = true; const stack = [];
  for (const m of s.matchAll(/<(\/?)([A-Za-z][\w:-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g)) {
    const [, close, tag] = m; let at = m[3]; const self = /\/\s*$/.test(at);
    if (close) { if (stack.pop() !== tag) e(`标签没有配对: </${tag}>`); continue; }
    const inFO = stack.includes('foreignObject');
    if (!self) stack.push(tag);
    if (/^(script|style|iframe)$/i.test(tag) || (!inFO && !TAGS.has(tag))) e(`不支持 <${tag}>`);
    if (tag === 'foreignObject') w('用了 foreignObject，需重点真机测试');
    const a = {}; for (const q of at.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) a[q[1]] = q[2] ?? q[3];
    for (const k in a) {
      if (k === 'id' || k === 'class' || /^on/i.test(k)) e(`<${tag}> 不能有 ${k} 属性`);
      if (/url\(\s*["']?#/.test(a[k])) e(`<${tag}> ${k} 引用了 #id`);
      if (/href$/.test(k) && !/^https?:\/\/mmbiz\.q(pic|logo)\.cn\//.test(a[k])) e(`<${tag}> href 只能是 mmbiz 图床`);
      if (k === 'filter' || k === 'mask' || k === 'clip-path') e(`<${tag}> 不用 ${k}`);
    }
    if (first) { first = false; if (tag !== 'svg') e('根元素不是 svg'); if (!a.viewBox) e('缺 viewBox'); if (a.width !== '100%' && !/width:\s*100%/.test(a.style || '')) e('根 svg 需要 width="100%"'); }
    if (/^(animate|set|animateTransform|animateMotion)$/.test(tag)) {
      if (tag !== 'animateMotion' && !ATTR.has(a.attributeName)) e(`动画属性 ${a.attributeName} 不在保守名单`);
      for (const b of (a.begin || '').split(';').map(x => x.trim()).filter(Boolean))
        if (!/^((click|touchstart|touchend)(\s*\+\s*[\d.]+m?s)?|[+-]?[\d.]+m?s)$/.test(b)) e(`begin="${b}" 不支持（不能引用 id）`);
      if (/click|touch/.test(a.begin || '') && a.fill !== 'freeze' && tag !== 'set' && a.repeatCount !== 'indefinite') w(`点击 ${tag} 没有 fill="freeze"，会复原`);
      if (a.calcMode === 'spline') {
        const N = v => (v || '').split(';').map(x => x.trim()).filter(Boolean).length;
        if (a.values && a.keyTimes && N(a.values) !== N(a.keyTimes)) e('keyTimes 与 values 数量不符');
        if (a.values && N(a.keySplines) !== N(a.values) - 1) e('keySplines 应比 values 少 1');
      }
    }
  }
  if (stack.length) e('有未闭合标签: ' + stack.join(','));
  if (s.length > 8000) w(`体积 ${s.length} 字符，偏大`);
}
const svgs = [], used = new Set();
function svg(n) {
  const f = path.join(dir, 'svg', n + '.svg');
  if (!fs.existsSync(f)) { E(`找不到 svg/${n}.svg`); return ''; }
  let s = fs.readFileSync(f, 'utf8').replace(/<\?xml[\s\S]*?\?>|<!--[\s\S]*?-->/g, '').replace(/\s*\n\s*/g, ' ').replace(/> </g, '><').trim();
  lintSvg(n, s); svgs.push(s);
  return `<section style="line-height:0;margin:24px 0;text-align:center;">${s}</section>`;
}
function img(alt, src) {
  if (/^https?:/.test(src)) { E(`${src.slice(0, 40)}: 图片要先存到本地`); return ''; }
  const f = path.join(dir, src), x = path.extname(src).slice(1).toLowerCase();
  if (!fs.existsSync(f)) { E(`找不到图片 ${src}`); return ''; }
  if (!/^(png|jpe?g|gif)$/.test(x)) E(`${src}: 只用 png/jpg/gif`);
  const b = fs.readFileSync(f); used.add(src);
  if (b.length > 1 << 20) W(`${src} ${(b.length / 1048576).toFixed(1)}MB，建议压到 1MB 内`);
  return `<section style="margin:24px 0;text-align:center;"><img src="data:image/${x === 'jpg' ? 'jpeg' : x};base64,${b.toString('base64')}" style="width:100%;display:block;border-radius:6px;" alt="${esc(alt)}"/>${alt ? `<p style="margin:8px 0 0;font-size:13px;color:${T.muted};text-align:center;">${esc(alt)}</p>` : ''}</section>`;
}
// ---- 长图面板：panels/<名>.json  { cover?, dur?, hint?, blocks:[{img,overlay?}|{swipe:[...],show?}] }
// cover = 折叠时露出的高度（750 宽坐标）。有 cover 即为折叠面板，露出的就是第一张长图的顶部，无需单独封面图。
function pngSize(f) {
  const b = fs.readFileSync(f);
  if (b[0] === 0x89) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b.toString('latin1', 0, 3) === 'GIF') return [b.readUInt16LE(6), b.readUInt16LE(8)];
  for (let o = 2; o < b.length - 9;) { if (b[o] !== 0xff) { o++; continue; } const k = b[o + 1]; if (k >= 0xc0 && k <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(k)) return [b.readUInt16BE(o + 7), b.readUInt16BE(o + 5)]; if (k === 0xff || k === 0xd8 || (k >= 0xd0 && k <= 0xd7)) { o += k === 0xff ? 1 : 2; continue; } o += 2 + b.readUInt16BE(o + 2); }
  throw Error('读不出尺寸 ' + f);
}
function rawImg(src, w, extra = '') {
  const f = path.join(dir, src);
  if (!fs.existsSync(f)) { E(`找不到图片 ${src}`); return ['', 1]; }
  const b = fs.readFileSync(f), [W0, H0] = pngSize(f);
  if (b.length > 1 << 20) W(`${src} ${(b.length / 1048576).toFixed(1)}MB，建议 1MB 内（用 .jpg 输出）`);
  const t = b[0] === 0x89 ? 'png' : b[0] === 0x47 ? 'gif' : 'jpeg';
  return [`<img src="data:image/${t};base64,${b.toString('base64')}" style="width:${w};max-width:none;height:auto;vertical-align:top;${extra}"/>`, H0 / W0];
}
const TOP = 'display:block;max-width:none !important;pointer-events:none;transform:rotateZ(0deg);';
function panel(n) {
  const f = path.join(dir, 'panels', n + '.json');
  if (!fs.existsSync(f)) { E(`找不到 panels/${n}.json`); return ''; }
  const c = JSON.parse(fs.readFileSync(f, 'utf8')); let ratio = 0, h = '';
  for (const b of c.blocks) {
    if (b.swipe) {
      const show = b.show || 0.86, parts = b.swipe.map(x => rawImg(x, (100 / b.swipe.length).toFixed(4) + '%', 'display:inline-block;'));
      if (parts.some(x => Math.abs(x[1] - parts[0][1]) > 0.002)) E(`panels/${n}: 横滑图片比例要一致`);
      h += `<section style="overflow-x:scroll;overflow-y:hidden;-webkit-overflow-scrolling:touch;width:100%;line-height:0;background-color:${c.bg || '#ffffff'};"><section style="width:${(show * 100 * parts.length).toFixed(2)}%;font-size:0;white-space:nowrap;line-height:0;">${parts.map(x => x[0]).join('')}</section></section>`;
      ratio += parts[0][1] * show;
    } else {
      const [im, r] = rawImg(b.img, '100%', 'display:block;'); ratio += r;
      if (b.overlay) {
        let s = fs.readFileSync(path.join(dir, b.overlay), 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/\s*\n\s*/g, ' ').replace(/> </g, '><').trim();
        lintSvg(b.overlay, s); svgs.push(s);
        const vb = s.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
        if (Math.abs(vb[3] / vb[2] - r) > 0.003) E(`${b.overlay} 的 viewBox 比例与 ${b.img} 不一致`);
        s = s.replace('<svg ', `<svg style="${TOP}" `);
        // 图在零高度层里，SVG 决定高度并盖在上面
        h += `<section style="line-height:0;"><section style="height:0;overflow:visible;line-height:0;">${im}</section><section style="line-height:0;pointer-events:none;">${s}</section></section>`;
      } else h += `<section style="line-height:0;">${im}</section>`;
    }
  }
  if (!c.cover) return `<section style="line-height:0;overflow:hidden;">${h}</section>`;
  const N = (ratio * 750 / c.cover * 100).toFixed(4), hint = c.hint ? fs.readFileSync(path.join(dir, c.hint), 'utf8').replace(/\s*\n\s*/g, ' ').trim() : '';
  const fold = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 750 ${c.cover}" width="100%" style="${TOP}"><g pointer-events="none">${hint}</g><rect width="100%" height="100%" opacity="0" style="pointer-events:auto;"><animate attributeName="width" begin="click + 0.1s" from="0" to="0" dur="0.01s" fill="freeze"/></rect><animate attributeName="opacity" begin="click" from="1" to="0" dur="0.01s" fill="freeze" restart="never"/><animate attributeName="width" begin="click + 0.01s" dur="${c.dur || 1.6}s" from="100%" to="${N}%" fill="freeze" restart="never"/></svg>`;
  lintSvg(n + '(折叠)', fold); svgs.push(fold);
  return `<section style="overflow:hidden;line-height:0;width:100%;"><section style="height:0;overflow:visible;line-height:0;">${h}</section><section style="line-height:0;pointer-events:none;">${fold}</section></section>`;
}
const pS = `margin:0 0 18px;font-size:${T.fontSize}px;line-height:${T.lineHeight};color:${T.text};text-align:justify;`;
function head(t, l) {
  if (l === 3) return `<p style="margin:28px 0 12px;font-size:${T.fontSize + 1}px;line-height:1.5;font-weight:bold;color:${T.accent};">${inline(t)}</p>`;
  const s = { bar: `border-left:4px solid ${T.accent};padding-left:12px;`, under: `border-bottom:2px solid ${T.accent};padding-bottom:8px;`, center: 'text-align:center;', plain: '' }[T.heading] ?? '';
  return `<p style="margin:44px 0 20px;font-size:${T.fontSize + 4}px;line-height:1.45;font-weight:bold;color:${T.text};${s}">${inline(t)}</p>`;
}
const L = body.split('\n'), out = []; let i = 0, m;
const special = l => /^(#{1,6}\s|>|```|\{\{(?:svg|panel):|!\[|[-*]\s|\d+\.\s|---\s*$)/.test(l);
while (i < L.length) {
  const l = L[i];
  if (!l.trim()) { i++; continue; }
  if (/^```/.test(l)) {
    const c = []; i++; while (i < L.length && !/^```/.test(L[i])) c.push(L[i++]);
    if (i >= L.length) E('代码块没有闭合'); i++;
    out.push(`<section style="margin:0 0 20px;padding:16px;background-color:${T.soft};border-radius:6px;font-family:Menlo,monospace;font-size:13px;line-height:1.7;color:${T.text};text-align:left;word-break:break-all;">${c.map(x => esc(x).replace(/\t/g, '    ').replace(/ {2}/g, '&nbsp;&nbsp;').replace(/^ /, '&nbsp;') || '&nbsp;').join('<br/>')}</section>`);
  } else if (m = l.match(/^\{\{svg:([\w-]+)\}\}\s*$/)) { out.push(svg(m[1])); i++; }
  else if (m = l.match(/^\{\{panel:([\w-]+)\}\}\s*$/)) { out.push(panel(m[1])); i++; }
  else if (m = l.match(/^!\[([^\]]*)\]\(([^)]+)\)\s*$/)) { out.push(img(m[1], m[2])); i++; }
  else if (m = l.match(/^(#{1,6})\s+(.*)/)) { out.push(head(m[2], m[1].length > 2 ? 3 : 2)); i++; }
  else if (/^---\s*$/.test(l)) { out.push(`<p style="margin:32px 0;text-align:center;color:${T.muted};letter-spacing:12px;">···</p>`); i++; }
  else if (/^>/.test(l)) { const c = []; while (i < L.length && /^>/.test(L[i])) c.push(inline(L[i++].replace(/^>\s?/, ''))); out.push(`<section style="margin:0 0 20px;padding:14px 16px;background-color:${T.soft};border-left:3px solid ${T.accent};"><p style="${pS}margin:0;">${c.join('<br/>')}</p></section>`); }
  else if (/^([-*]|\d+\.)\s/.test(l)) { while (i < L.length && (m = L[i].match(/^([-*]|\d+\.)\s+(.*)/))) { out.push(`<p style="${pS}margin:0 0 10px;padding-left:1.6em;text-indent:-1.6em;"><span style="color:${T.accent};font-weight:bold;">${/\d/.test(m[1]) ? m[1] : '•'}</span>&nbsp;&nbsp;${inline(m[2])}</p>`); i++; } }
  else {
    const c = [l]; i++; while (i < L.length && L[i].trim() && !special(L[i])) c.push(L[i++]);
    if (/\{\{svg:|!\[.*\]\(/.test(c.join(''))) W('svg/图片引用应单独一行: ' + c[0].slice(0, 30));
    const t = c.join(''); if (len(t) > 160) W(`段落 ${len(t)} 字，手机上偏长: ${t.slice(0, 16)}…`);
    out.push(`<p style="${pS}">${inline(t)}</p>`);
  }
}
if (P.signoff && meta.layout !== 'long') out.push(`<p style="margin:40px 0 0;font-size:14px;color:${T.muted};text-align:center;">${inline(P.signoff)}</p>`);
const LONG = meta.layout === 'long';
const html = `<section style="padding:0 ${LONG ? 0 : 4}px;letter-spacing:0.5px;font-family:-apple-system,BlinkMacSystemFont,'PingFang SC',sans-serif;">${out.join('')}</section>`;
const chars = html.replace(/data:image[^"]+/g, '').length;
if (LONG && !body.includes('{{panel:')) W('layout: long 但没有 {{panel:}}');
if (chars > 40000) W(`正文 HTML ${chars} 字符（不含图片），超过 40000，编辑器保存可能受限；把不动的装饰放进位图层`);
else if (chars > 20000) console.log(`提示：正文 HTML ${chars} 字符，超过官方草稿接口的 20000，只能复制粘贴（这是正常做法）`);
if (!LONG && svgs.length > 1) W(`有 ${svgs.length} 个 SVG，确认没有喧宾夺主`);
for (const c of ['cover.png', 'cover-square.png']) if (!fs.existsSync(path.join(dir, 'images', c))) W(`缺封面 images/${c}`);
const J = x => JSON.stringify(x).replace(/</g, '\\u003c');
const page = `<!doctype html><html lang="zh"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(meta.title)}</title>
<style>body{margin:0;background:#e9ebee;font-family:-apple-system,"PingFang SC",sans-serif}nav{position:sticky;top:0;z-index:9;background:#fff;border-bottom:1px solid #ddd;padding:10px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap}button{font:inherit;font-size:14px;padding:8px 14px;border:1px solid #ccc;border-radius:6px;background:#fff;cursor:pointer}button:first-child{background:#07c160;border-color:#07c160;color:#fff}main{max-width:390px;margin:16px auto;background:#fff;padding:24px 16px 60px;box-sizing:border-box}h1{font-size:22px;line-height:1.4;margin:0 0 12px}.b{color:#888;font-size:14px;margin:0 0 28px}</style>
<nav><button data-k="all">复制全文</button><button data-k="title">复制标题</button><button data-k="digest">复制摘要</button>${svgs.length ? '<button data-k="svg">只复制 SVG 源码</button>' : ''}</nav>
<main${LONG ? ' style="padding-left:0;padding-right:0"' : ''}><h1${LONG ? ' style="padding:0 16px"' : ''}>${esc(meta.title)}</h1><p class="b">${esc(meta.author || P.author)}　${esc(P.name)}</p>${html}</main>
<script>const D={all:${J(html)},title:${J(meta.title || '')},digest:${J(meta.digest || '')},svg:${J(svgs.join('\n'))}};
document.querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=b.dataset.k,f=e=>{e.preventDefault();e.stopPropagation();e.clipboardData.setData('text/plain',k==='all'?document.querySelector('main').innerText:D[k]);if(k==='all')e.clipboardData.setData('text/html',D.all)};
document.addEventListener('copy',f,{capture:true,once:true});const ok=document.execCommand('copy');document.removeEventListener('copy',f,true);const t=b.textContent;b.textContent=ok?'已复制 ✓':'复制失败';setTimeout(()=>b.textContent=t,1500)})</script></html>`;
fs.mkdirSync(path.join(dir, 'dist'), { recursive: true });
fs.writeFileSync(path.join(dir, 'dist/preview.html'), page); fs.writeFileSync(path.join(dir, 'dist/content.html'), html);
{ const im = [...html.matchAll(/data:image\/\w+;base64,([A-Za-z0-9+\/=]+)/g)].map(m => m[1].length * .75), mb = im.reduce((a, b) => a + b, 0) / 1048576, big = Math.max(0, ...im) / 1048576;
  if (mb > 2.5) errs.push(`正文内嵌图片合计 ${mb.toFixed(1)}MB（${im.length} 张）：超过 2.5MB 时公众号编辑器转存会卡住、自动保存失败（真机实测 6.7MB 卡死）。重渲染用 --scale 1.2 --quality 55，或减少/合并面板`);
  if (big > .6) warns.push(`最大一张内嵌图 ${big.toFixed(2)}MB，单张请压到 0.4MB 以内`); }
{ // 真机实测：微信给 SVG 强加最大宽度，不带 !important 时折叠撑不开
  const bad = [...html.matchAll(/<svg\b[^>]*>/g)].map(m => m[0]).filter(t => !/max-width:\s*none\s*!important/.test(t));
  const grows = /attributeName="width"[^>]*(to|values)="[^"]*\d%/.test(html);
  if (grows && bad.some(t => /style="/.test(t))) errs.push(`有 SVG 的 style 没写 max-width:none !important，折叠/变宽动画在手机微信里会撑不开（${bad.length} 处）`);
  if (/<svg\b[^>]*style="[^"]*max-width:\s*none;/.test(html) && !grows) warns.push('SVG 的 max-width:none 建议写成 max-width:none !important');
}
for (const x of errs) console.log('ERROR ' + x); for (const x of warns) console.log('WARN  ' + x);
console.log(`${errs.length} 个错误，${warns.length} 个警告；正文 ${len(body.replace(/\s/g, ''))} 字，HTML ${chars} 字符 → ${path.join(dir, 'dist/preview.html')}`);
process.exit(errs.length ? 1 : 0);
