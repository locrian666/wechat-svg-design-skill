// 微信 SVG 自检页：每块只用一种写法。粘进公众号编辑器 → 预览到手机 → 逐块点，记下哪块不动。
// 用法：node selftest.mjs <输出目录>   → <输出目录>/selftest.html
// 拿不准某种写法在手机微信里能不能用时，照这里的格式加一块，再粘一篇草稿到手机上点。
import fs from 'node:fs'; import path from 'node:path';
const out = process.argv[2] || '.';
const W = 750, H = 250;
const cover = (label, anim) => `<g><rect x="40" y="70" width="670" height="150" rx="24" fill="#1C1C1A"/><text x="375" y="160" font-size="34" font-weight="bold" fill="#fff" text-anchor="middle">${label}</text>${anim}</g>`;
const under = `<text x="375" y="160" font-size="40" font-weight="bold" fill="#07A35A" text-anchor="middle">✓ 这一块生效了</text>`;
const blocks = [
  ['A  对照组：animate 透明度（真机可用）', under + cover('点我', '<animate attributeName="opacity" from="1" to="0" dur="0.4s" begin="click" fill="freeze"/>')],
  ['B  set 隐藏（visibility）', under + cover('点我', '<set attributeName="visibility" to="hidden" begin="click" fill="freeze"/>')],
  ['C  set 延迟隐藏（click + 0.6s）', under + cover('点我，0.6 秒后', '<set attributeName="visibility" to="hidden" begin="click + 0.6s" fill="freeze"/>')],
  ['D  animate 长延迟（click + 1.9s）', under + cover('点我，约 2 秒后', '<animate attributeName="opacity" from="1" to="0" dur="0.4s" begin="click + 1.9s" fill="freeze"/>')],
  ['E  animateMotion 沿路线走（点圆点）', `<path d="M90 150C250 140 330 90 660 150" fill="none" stroke="#bbb" stroke-width="4" stroke-dasharray="10 10"/><text x="660" y="210" font-size="26" fill="#888" text-anchor="middle">终点</text><g transform="translate(90 150)"><g><rect x="-50" y="-50" width="100" height="100" fill="#000" opacity="0"/><circle r="30" fill="#D2452B"/><text y="10" font-size="26" fill="#fff" text-anchor="middle">点</text><animateMotion path="M0 0C160 -10 240 -60 570 0" dur="1.6s" begin="click" fill="freeze"/></g></g>`],
  ['F  animateMotion + keyPoints + spline（本篇写法）', `<path d="M90 150C250 140 330 90 660 150" fill="none" stroke="#bbb" stroke-width="4" stroke-dasharray="10 10"/><text x="660" y="210" font-size="26" fill="#888" text-anchor="middle">终点</text><g transform="translate(90 150)"><g><rect x="-50" y="-50" width="100" height="100" fill="#000" opacity="0"/><circle r="30" fill="#2B5FD2"/><text y="10" font-size="26" fill="#fff" text-anchor="middle">点</text><animateMotion path="M0 0C160 -10 240 -60 570 0" dur="1.6s" begin="click" fill="freeze" restart="never" calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines=".5 0 .3 1"/></g></g>`],
  ['G  描线 stroke-dashoffset（自动循环）', `<path d="M80 150H670" fill="none" stroke="#D2452B" stroke-width="10" stroke-linecap="round" stroke-dasharray="590 600" stroke-dashoffset="590"><animate attributeName="stroke-dashoffset" values="590;0;0" keyTimes="0;.6;1" dur="2s" begin="0s" repeatCount="indefinite"/></path><text x="375" y="215" font-size="26" fill="#888" text-anchor="middle">红线应反复从左画到右</text>`],
  ['H  animateTransform 位移（真机可用）', `<g transform="translate(375 150)"><g><rect x="-60" y="-50" width="120" height="100" fill="#000" opacity="0"/><circle r="30" fill="#07A35A"/><text y="10" font-size="26" fill="#fff" text-anchor="middle">点</text><animateTransform attributeName="transform" type="translate" from="0 0" to="0 -40" dur="0.4s" begin="click" fill="freeze"/></g></g>`],
];

// 折叠：与 build.mjs 完全同构。I 放大 6.7 倍，J 放大 13.8 倍（真机两者都能展开）。
const TOP = 'display:block;max-width:none !important;pointer-events:none;transform:rotateZ(0deg);';
const fold = (t, cover, full, color) => {
  let c = `<svg style="${TOP}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 750 ${full}" width="100%" font-family="sans-serif"><rect width="750" height="${full}" fill="${color}"/>`;
  for (let y = 0, k = 1; y < full; y += 600, k++) c += `<rect y="${y}" width="750" height="300" fill="#fff" opacity=".18"/><text x="375" y="${y + 190}" font-size="60" font-weight="bold" fill="#fff" text-anchor="middle">展开后 第 ${k} 段</text>`;
  c += `<text x="375" y="${full - 80}" font-size="44" font-weight="bold" fill="#fff" text-anchor="middle">✓ 到底了</text></svg>`;
  const N = (full / cover * 100).toFixed(4);
  const hint = `<rect width="750" height="${cover}" fill="#1C1C1A"/><text x="375" y="${cover / 2 - 10}" font-size="32" font-weight="bold" fill="#fff" text-anchor="middle">${t}</text><text x="375" y="${cover / 2 + 40}" font-size="28" fill="#ccc" text-anchor="middle">点这里展开（放大 ${(full / cover).toFixed(1)} 倍）</text>`;
  const f = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 750 ${cover}" width="100%" style="${TOP}"><g pointer-events="none">${hint}</g><rect width="100%" height="100%" opacity="0" style="pointer-events:auto;"><animate attributeName="width" begin="click + 0.1s" from="0" to="0" dur="0.01s" fill="freeze"/></rect><animate attributeName="opacity" begin="click" from="1" to="0" dur="0.01s" fill="freeze" restart="never"/><animate attributeName="width" begin="click + 0.01s" dur="1.6s" from="100%" to="${N}%" fill="freeze" restart="never"/></svg>`;
  return `<section style="margin:0 0 12px;"><section style="overflow:hidden;line-height:0;width:100%;"><section style="height:0;overflow:visible;line-height:0;"><section style="line-height:0;">${c}</section></section><section style="line-height:0;pointer-events:none;">${f}</section></section></section>`;
};
const folds = fold('I  折叠：放大 6.7 倍', 300, 2000, '#07A35A') + fold('J  折叠：放大 13.8 倍', 858, 11835, '#2B5FD2');
const svg = ([t, body]) => `<section style="line-height:0;margin:0 0 12px;"><svg style="display:block;max-width:none;" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" font-family="sans-serif"><rect width="${W}" height="${H}" fill="#F3F1EC"/><text x="40" y="48" font-size="28" font-weight="bold" fill="#1C1C1A">${t}</text>${body}</svg></section>`;
const html = `<section style="padding:0;font-family:-apple-system,'PingFang SC',sans-serif;"><p style="font-size:15px;line-height:1.7;margin:0 0 12px;padding:0 12px;">微信 SVG 自检：在手机预览里逐块点。哪一块点了不出现绿色“✓”、圆点不走、红线不画、I/J 点了不展开或卡住，就是那种写法被微信删了。</p>${blocks.map(svg).join('')}${folds}</section>`;
const J = x => JSON.stringify(x).replace(/</g, '\\u003c');
const page = `<!doctype html><html lang="zh"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>微信 SVG 自检</title>
<style>body{margin:0;background:#e9ebee;font-family:-apple-system,"PingFang SC",sans-serif}nav{position:sticky;top:0;background:#fff;border-bottom:1px solid #ddd;padding:10px;text-align:center}button{font-size:14px;padding:8px 14px;border-radius:6px;border:0;background:#07c160;color:#fff}main{max-width:390px;margin:16px auto;background:#fff;padding:16px 0 40px}</style>
<nav><button>复制全文</button></nav><main>${html}</main>
<script>const D=${J(html)};document.querySelector('button').onclick=e=>{const b=e.target,f=ev=>{ev.preventDefault();ev.clipboardData.setData('text/plain',document.querySelector('main').innerText);ev.clipboardData.setData('text/html',D)};document.addEventListener('copy',f,{once:true});const ok=document.execCommand('copy');b.textContent=ok?'已复制 ✓':'复制失败';setTimeout(()=>b.textContent='复制全文',1500)}</script></html>`;
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'selftest.html'), page);
console.log(path.join(out, 'selftest.html'), html.length, 'chars');

