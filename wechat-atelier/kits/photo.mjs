// 照片处理：调色 × 外框，两者自由组合。全部用于位图层（渲染成 jpg），可放开用滤镜、混合、clip-path、canvas。
// 用法：photo(src, x, y, w, h, { tone, frame, focus:[0..1,0..1], r, ...参数 })  src 为本地路径（自动转 file:// URL）或 data URL
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const url = s => /^(data:|https?:|file:)/.test(s) ? s : pathToFileURL(path.resolve(s)).href;
let uid = 0;
// ---------- 调色 tone：返回 {css, svg, over}；svg 是需要的滤镜定义，over 是盖在照片上的层
const lin = (a, b) => [0, 1, 2].map(i => [a[i] / 255, b[i] / 255]);
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const TONES = {
  natural: () => ({ css: 'contrast(1.04) saturate(.96)' }),
  // 双色调：暗部 a → 亮部 b
  duotone: ({ dark = '#1d2b53', light = '#f3e3c3' } = {}) => { const id = 'dt' + uid++, m = lin(rgb(dark), rgb(light)); return { svg: `<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer>${['R', 'G', 'B'].map((c, i) => `<feFunc${c} type="table" tableValues="${m[i][0]} ${m[i][1]}"/>`).join('')}</feComponentTransfer></filter>`, css: `url(#${id}) contrast(1.08)` }; },
  mono: ({ k = 1.15 } = {}) => ({ css: `grayscale(1) contrast(${k})` }),
  cyanotype: () => TONES.duotone({ dark: '#0b2a63', light: '#e8eef2' }),
  sepia: () => ({ css: 'sepia(.55) contrast(.95) brightness(1.02) saturate(.8)', over: 'background:radial-gradient(ellipse at 50% 45%,transparent 55%,#3b2a1688);mix-blend-mode:multiply' }),
  film: ({ warm = .12 } = {}) => ({ css: `contrast(1.06) saturate(.86) sepia(${warm}) brightness(1.02)`, over: 'background:radial-gradient(ellipse at 50% 50%,transparent 50%,#0007 100%),linear-gradient(#ffb36612,#3a6bff10)', grain: .22 }),
  faded: () => ({ css: 'contrast(.82) brightness(1.1) saturate(.7)', over: 'background:#f3e7cf;mix-blend-mode:multiply;opacity:.35' }),
  // 水墨：去色高反差，正片叠底到纸上
  ink: ({ k = 1.5 } = {}) => ({ css: `grayscale(1) contrast(${k}) brightness(1.05)`, blend: 'multiply' }),
  // 孔版网点：canvas 把照片转成单色网点，可叠多色
  halftone: ({ ink = '#1d3fbb', cell = 7, ang = 22 } = {}) => ({ canvas: { ink, cell, ang }, blend: 'multiply' }),
  noir: () => ({ css: 'grayscale(1) contrast(1.45) brightness(.92)', over: 'background:radial-gradient(ellipse at 50% 40%,transparent 35%,#000c 100%)', grain: .28 }),
  pop: () => ({ css: 'contrast(1.12) saturate(1.25)' }),
};
// ---------- 外框 frame：给定盒子，返回 {outer样式, inner样式, deco前, deco后}
const deckle = (w, h, s = 1, a = 6) => { let p = [], r = (k => () => (k = k * 16807 % 2147483647) / 2147483647)(s * 977 + 7); for (let x = 0; x <= w; x += 10) p.push([x, r() * a]); for (let y = 0; y <= h; y += 10) p.push([w - r() * a, y]); for (let x = w; x >= 0; x -= 10) p.push([x, h - r() * a]); for (let y = h; y >= 0; y -= 10) p.push([r() * a, y]); return `polygon(${p.map(q => q.map(v => v.toFixed(1) + 'px').join(' ')).join(',')})`; };
export const FRAMES = {
  bleed: () => ({}),
  round: (w, h) => ({ clip: `circle(${Math.min(w, h) / 2}px at 50% 50%)` }),
  moon: (w, h, { ring = '#8a6a3c' } = {}) => ({ clip: `circle(${Math.min(w, h) / 2 - 10}px at 50% 50%)`, after: `<div style="position:absolute;inset:0;border-radius:50%;box-shadow:0 0 0 10px ${ring},inset 0 0 0 2px #0003,0 12px 30px #0004"></div>` }),
  arch: (w, h) => ({ radius: `${w / 2}px ${w / 2}px 6px 6px` }),
  // 扇面：圆心在下方，左右各张 a 度。不变形，盒高约取宽的 0.47
  fan: (w, h, { a = 52, ri = .42 } = {}) => { const A = a * Math.PI / 180, R = w / 2 / Math.sin(A), cy = R, cx = w / 2, r = R * ri, pts = [];
    for (let i = 0; i <= 30; i++) { const t = -A + 2 * A * i / 30; pts.push([cx + R * Math.sin(t), cy - R * Math.cos(t)]); }
    for (let i = 30; i >= 0; i--) { const t = -A + 2 * A * i / 30; pts.push([cx + r * Math.sin(t), cy - r * Math.cos(t)]); }
    const k = 1, oy = (h - Math.max(...pts.map(p => p[1]))) / 2; return { clip: `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${(y * k + oy).toFixed(1)}px`).join(',')})`, shadow: 1 }; },
  deckle: (w, h, { seed = 1 } = {}) => ({ clip: deckle(w, h, seed), shadow: 1 }),
  polaroid: (w, h, { note = '', font = "'Bradley Hand','Kaiti SC',cursive" } = {}) => ({ pad: [16, 16, note ? 70 : 54, 16], bg: '#fbfaf5', shadow: 1, after: note ? `<div style="position:absolute;left:0;right:0;bottom:16px;text-align:center;font:30px ${font};color:#3a3631">${note}</div>` : '' }),
  border: (w, h, { c = '#fff', t = 14 } = {}) => ({ pad: [t, t, t, t], bg: c, shadow: 1 }),
  // 胶片条：上下齿孔
  film: (w, h, { label = '' } = {}) => { const hole = `repeating-linear-gradient(90deg,transparent 0 10px,#f2eee4 10px 26px,transparent 26px 40px)`; return { pad: [38, 0, 38, 0], bg: '#151311', after: `<div style="position:absolute;left:0;right:0;top:10px;height:16px;background:${hole};-webkit-mask:linear-gradient(#000,#000);border-radius:3px;opacity:.9"></div><div style="position:absolute;left:0;right:0;bottom:10px;height:16px;background:${hole};opacity:.9"></div><div style="position:absolute;left:14px;bottom:28px;font:600 13px 'Courier New';color:#e6a640;letter-spacing:2px">${label}</div>` }; },
  letterbox: (w, h, { sub = '' } = {}) => ({ pad: [Math.round(h * .12), 0, Math.round(h * .12), 0], bg: '#0b0b0b', after: sub ? `<div style="position:absolute;left:0;right:0;bottom:${Math.round(h * .12) + 20}px;text-align:center;font:500 30px 'PingFang SC';color:#f5f0dc;text-shadow:0 2px 3px #000">${sub}</div>` : '' }),
  // 邮票 / 票据齿孔边
  stamp: (w, h, { c = '#f6f1e3', t = 16, g = 18 } = {}) => { const W = w + 2 * t, H = h + 2 * t, k = g / 2 - 2, e = (x0, y0, dx, dy, L) => { let s = ''; const n = Math.floor(L / g); for (let i = 0; i < n; i++) { const cx = x0 + dx * (i + .5) * L / n, cy = y0 + dy * (i + .5) * L / n; s += `M${(cx - dx * k).toFixed(1)} ${(cy - dy * k).toFixed(1)}A${k} ${k} 0 0 ${dx + dy > 0 ? 0 : 1} ${(cx + dx * k).toFixed(1)} ${(cy + dy * k).toFixed(1)}`; } return s; };
    // 用 evenodd 的齿孔路径挖出半圆缺口
    const holes = [[0, 0, 1, 0, W], [W, 0, 0, 1, H], [W, H, -1, 0, W], [0, H, 0, -1, H]].map(([x, y, dx, dy, L]) => { let s = ''; const n = Math.floor(L / g); for (let i = 0; i < n; i++) { const cx = x + dx * (i + .5) * L / n, cy = y + dy * (i + .5) * L / n; s += `M${(cx + k).toFixed(1)} ${cy.toFixed(1)}A${k} ${k} 0 1 0 ${(cx - k).toFixed(1)} ${cy.toFixed(1)}A${k} ${k} 0 1 0 ${(cx + k).toFixed(1)} ${cy.toFixed(1)}Z`; } return s; }).join('');
    return { pad: [t, t, t, t], bg: c, clipOuter: `path(evenodd,'M0 0H${W}V${H}H0Z${holes}')`, shadow: 1 }; },
  corners: (w, h, { c = '#2a2623' } = {}) => ({ shadow: 1, after: [[0, 0, 0], [1, 0, 90], [1, 1, 180], [0, 1, 270]].map(([X, Y, a]) => `<div style="position:absolute;left:${X ? w - 44 : -8}px;top:${Y ? h - 44 : -8}px;width:52px;height:52px;background:${c};clip-path:polygon(0 0,100% 0,0 100%);transform:rotate(${a}deg)"></div>`).join('') }),
  tape: (w, h, { c = '#e9d9a8' } = {}) => ({ shadow: 1, after: `<div style="position:absolute;left:${w / 2 - 60}px;top:-16px;width:120px;height:34px;background:${c};opacity:.8;transform:rotate(-3deg)"></div>` }),
};
// ---------- 合成
export function photo(src, x, y, w, h, o = {}) {
  const t = (TONES[o.tone || 'natural'] || TONES.natural)(o), f = (FRAMES[o.frame || 'bleed'] || FRAMES.bleed)(w, h, o);
  const [pt, pr, pb, pl] = f.pad || [0, 0, 0, 0], W = w + pl + pr, H = h + pt + pb, fp = o.focus || [.5, .5];
  const id = 'ph' + uid++, img = t.canvas
    ? `<canvas data-pending data-src="${url(src)}" data-ht='${JSON.stringify({ ...t.canvas, fx: fp[0], fy: fp[1] })}' width="${w * 2}" height="${h * 2}" style="width:${w}px;height:${h}px;display:block${t.blend ? ';mix-blend-mode:' + t.blend : ''}"></canvas>`
    : `<img src="${url(src)}" style="width:${w}px;height:${h}px;object-fit:cover;object-position:${fp[0] * 100}% ${fp[1] * 100}%;display:block;filter:${t.css || 'none'}${t.blend ? ';mix-blend-mode:' + t.blend : ''}">`;
  const over = (t.over ? `<div style="position:absolute;inset:0;${t.over}"></div>` : '') + (t.grain ? `<div style="position:absolute;inset:0;opacity:${t.grain};mix-blend-mode:overlay;background:url(&quot;data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E&quot;)"></div>` : '');
  const inner = `<div style="position:absolute;left:${pl}px;top:${pt}px;width:${w}px;height:${h}px;overflow:hidden;${f.clip ? `clip-path:${f.clip};` : ''}${f.radius ? `border-radius:${f.radius};` : ''}${t.blend ? 'isolation:auto;' : ''}">${img}${over}</div>`;
  const card = `<div style="position:absolute;inset:0;${f.bg ? `background:${f.bg};` : ''}${f.clipOuter ? `clip-path:${f.clipOuter};` : ''}">${inner}</div>${f.after || ''}`;
  return `${t.svg ? `<svg width="0" height="0" style="position:absolute">${t.svg}</svg>` : ''}<div style="position:absolute;left:${x}px;top:${y}px;width:${W}px;height:${H}px;${o.r ? `transform:rotate(${o.r}deg);` : ''}${f.shadow ? 'filter:drop-shadow(0 3px 3px #0003) drop-shadow(0 14px 22px #0003);' : ''}">${card}</div>`;
}
// 页面：通用底座。纸纹 paper = 'none' | 'fine' | 'rice'(宣纸) | 'kraft'(牛皮纸) | 'newsprint'
export function page(w, h, bg, body, { paper = 'fine', fonts = '' } = {}) {
  const tex = { none: '', fine: [.9, 3, .06], rice: [.012, 5, .07, 1], kraft: [.6, 4, .14], newsprint: [1.4, 2, .1] }[paper];
  const pap = tex ? `<svg width="${w}" height="${h}" style="position:absolute;left:0;top:0;pointer-events:none;mix-blend-mode:multiply;z-index:50"><filter id="pp" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${tex[0]}" numOctaves="${tex[1]}" seed="7"/>${tex[3] ? '<feColorMatrix values="0 0 0 0 .55 0 0 0 0 .5 0 0 0 0 .42 -1.6 0 0 0 1.25"/>' : '<feColorMatrix values="0 0 0 0 .3 0 0 0 0 .26 0 0 0 0 .2 0 0 0 -1.4 .9"/>'}</filter><rect width="100%" height="100%" filter="url(#pp)" opacity="${tex[2] * 4}"/></svg>` : '';
  // 网点 canvas：按亮度画点，焦点决定裁切
  const js = `<script>(async()=>{for(const c of document.querySelectorAll('canvas[data-ht]')){const o=JSON.parse(c.dataset.ht),im=new Image();im.src=c.dataset.src;await im.decode();const W=c.width,H=c.height,t=document.createElement('canvas');t.width=W;t.height=H;const x=t.getContext('2d'),s=Math.max(W/im.naturalWidth,H/im.naturalHeight),dw=im.naturalWidth*s,dh=im.naturalHeight*s;x.drawImage(im,(W-dw)*o.fx,(H-dh)*o.fy,dw,dh);const d=x.getImageData(0,0,W,H).data;let lo=1,hi=0;{const L=[];for(let i=0;i<d.length;i+=64)L.push((d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255);L.sort((a,b)=>a-b);lo=L[L.length*.03|0];hi=L[L.length*.97|0];}const g=c.getContext('2d'),a=o.ang*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),S=o.cell*2,R=Math.hypot(W,H);g.fillStyle=o.ink;for(let u=-R;u<R;u+=S)for(let v=-R;v<R;v+=S){const X=W/2+u*ca-v*sa,Y=H/2+u*sa+v*ca;if(X<0||Y<0||X>=W||Y>=H)continue;const i=((Y|0)*W+(X|0))*4,l=Math.min(1,Math.max(0,((d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255-lo)/(hi-lo+1e-3))),r=Math.pow(1-l,.75)*S*.66;if(r<.4)continue;g.beginPath();g.arc(X,Y,r,0,7);g.fill();}c.removeAttribute('data-pending');}})()</script>`;
  return `<!doctype html><meta charset=utf-8><style>*{margin:0;box-sizing:border-box}body{width:${w}px;height:${h}px;overflow:hidden;position:relative;background:${bg};font-family:'PingFang SC',sans-serif;text-wrap:pretty;line-break:strict}${fonts}</style>${body}${pap}${js}`;
}
