// 多版本对照板：把 <工作目录>/v1 … v6 的 board.jpg 与 direction.md 拼成一张图，供用户挑选
// 用法: node compare.mjs <工作目录> [输出名，默认 compare]
// 每个版本文件夹需要：board.jpg（竖图：首屏+封条+一段）和 direction.md（首行“名称：…”，再写一句话、世界、背景色说法）
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { spawnSync } from 'node:child_process';
const S = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dir = process.argv[2]; if (!dir) { console.error('用法: node compare.mjs <工作目录> [输出名]'); process.exit(2); }
const name = process.argv[3] || 'compare';
const vs = fs.readdirSync(dir).filter(d => /^v\d+$/.test(d) && fs.existsSync(path.join(dir, d, 'board.jpg'))).sort((a, b) => +a.slice(1) - +b.slice(1)).slice(0, 6);
if (!vs.length) { console.error('没找到 v1/board.jpg 这样的版本文件夹'); process.exit(2); }
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const md = v => { const f = path.join(dir, v, 'direction.md'); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : ''; };
const note = v => md(v).split('\n').filter(l => /^(一句话|世界|背景色说法|配色|贯穿|动作|互动)/.test(l)).slice(0, 4).map(l => `<li>${esc(l)}</li>`).join('');
const cols = vs.length <= 3 ? vs.length : 3, cw = vs.length <= 3 ? 440 : 400, ih = Math.round(cw * 2.6);
const html = `<!doctype html><meta charset=utf-8><style>body{margin:0;padding:28px;background:#1a1a1a;color:#ddd;font:15px/1.55 'PingFang SC';width:${cols * (cw + 28) - 28}px}h1{font:600 24px 'PingFang SC';color:#fff;margin:0 0 20px}.g{display:grid;align-items:start;grid-template-columns:repeat(${cols},${cw}px);gap:34px 28px}.v{background:#262626}.i{width:100%;display:block}.t{padding:14px 16px 16px}.n{font:700 34px Futura,sans-serif;color:#fff;float:left;margin:-4px 12px 0 0}ul{margin:4px 0 0;padding-left:18px;color:#bbb;font-size:13.5px}b{color:#fff;font-size:17px}</style><h1>设计方向对照 · 共 ${vs.length} 版 · 选一个做完整版（也可以混搭：某版的配色 + 某版的版式）</h1><div class=g>${vs.map((v, i) => `<div class=v><img class=i src="${pathToFileURL(path.resolve(dir, v, 'board.jpg')).href}"><div class=t><span class=n>${i + 1}</span><b>${esc(md(v).match(/^名称[:：]\s*(.+)$/m)?.[1] || v)}</b><ul>${note(v)}</ul></div></div>`).join('')}</div>`;
const out = path.join(dir, name + '.html'); fs.writeFileSync(out, html);
const r = spawnSync(process.execPath, [path.join(S, 'scripts/browser.mjs'), 'shot', out, path.join(dir, name + '.jpg'), String(cols * (cw + 28) + 28), '1200', '--full', '--scale', '1', '--quality', '86'], { encoding: 'utf8' });
console.log(r.stdout.trim() || r.stderr.trim(), `\n${vs.length} 个版本 → ${path.join(dir, name + '.jpg')}`);
