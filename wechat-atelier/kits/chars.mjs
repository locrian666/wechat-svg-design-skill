// 角色：小鱼（fish）和戴眼镜的短发女关员（officer）。纯矢量、无 id，位图层和叠层都能用；以 (0,0) 为中心约 100×100
export const INK = '#2C3550';
// 小鱼：圆滚滚的蓝鱼，朝左看。mood: happy | normal | wow
export function fish(mood = 'normal', { body = '#7FA6E6', belly = '#BFD5F6', fin = '#4F78C4', ink = INK } = {}) {
  const eyes = mood === 'happy'
    ? `<path d="M-30 -6q6 -8 12 0M-12 -6q6 -8 12 0" fill="none" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>`
    : `<circle cx="-24" cy="-6" r="9" fill="#fff" stroke="${ink}" stroke-width="3"/><circle cx="-6" cy="-6" r="9" fill="#fff" stroke="${ink}" stroke-width="3"/><circle cx="-26" cy="-5" r="${mood === 'wow' ? 3 : 4.5}" fill="${ink}"/><circle cx="-8" cy="-5" r="${mood === 'wow' ? 3 : 4.5}" fill="${ink}"/>`;
  const mouth = mood === 'wow' ? `<ellipse cx="-16" cy="14" rx="4" ry="5" fill="${ink}"/>` : `<path d="M-22 11q6 6 12 0" fill="none" stroke="${ink}" stroke-width="3.5" stroke-linecap="round"/>`;
  return `<path d="M30 -2l26 -24q6 -2 6 6l-6 20l6 20q0 8 -6 6z" fill="${fin}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>`
    + `<path d="M-8 -34q10 -20 34 -14q-6 10 -10 16z" fill="${fin}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>`
    + `<ellipse cx="0" cy="0" rx="44" ry="36" fill="${body}" stroke="${ink}" stroke-width="4"/>`
    + `<path d="M-30 18q30 20 62 -4q-4 18 -30 22q-24 0 -32 -18z" fill="${belly}"/>`
    + `<path d="M10 -18q8 18 0 36M20 -16q8 16 0 32" fill="none" stroke="${fin}" stroke-width="3" stroke-linecap="round" opacity=".8"/>`
    + eyes + `<ellipse cx="-34" cy="8" rx="6" ry="4" fill="#F5A3A3" opacity=".9"/><ellipse cx="2" cy="8" rx="6" ry="4" fill="#F5A3A3" opacity=".9"/>` + mouth;
}
// 女关员：短发、眼镜、白衬衫肩章。讲规定的权威角色可用它
export function officer(mood = 'happy', { ink = INK } = {}) {
  const eyes = mood === 'happy' ? `<path d="M-20 -1q5 -6 10 0M10 -1q5 -6 10 0" fill="none" stroke="${ink}" stroke-width="3.5" stroke-linecap="round"/>`
    : `<circle cx="-15" cy="-2" r="3.5" fill="${ink}"/><circle cx="15" cy="-2" r="3.5" fill="${ink}"/>`;
  return `<path d="M-46 60q2 -32 46 -34q44 2 46 34z" fill="#FBFBF7" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>`
    + `<path d="M-40 34l18 -4l2 8l-18 5zM40 34l-18 -4l-2 8l18 5z" fill="#22346B" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/><path d="M-36 36l12 -3M36 36l-12 -3" stroke="#E8C766" stroke-width="2"/>`
    + `<path d="M-8 26l8 10l8 -10" fill="none" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`
    + `<path d="M-34 -6q-4 -40 34 -42q38 2 34 42l2 22q-6 4 -12 0l-2 -26q-22 -4 -40 -18q-6 14 -10 18l-2 26q-6 4 -12 0z" fill="#2B2A33" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`
    + `<ellipse cx="0" cy="2" rx="28" ry="30" fill="#FCE3D2" stroke="${ink}" stroke-width="3.5"/>`
    + `<path d="M-28 -12q8 -22 28 -24q-8 14 -28 24zM28 -12q-4 -14 -22 -22q6 12 22 22z" fill="#2B2A33"/>`
    + `<rect x="-24" y="-9" width="17" height="13" rx="5" fill="#ffffff66" stroke="${ink}" stroke-width="2.8"/><rect x="7" y="-9" width="17" height="13" rx="5" fill="#ffffff66" stroke="${ink}" stroke-width="2.8"/><path d="M-7 -4h14" stroke="${ink}" stroke-width="2.5"/>`
    + eyes
    + `<ellipse cx="-19" cy="12" rx="5" ry="3" fill="#F5A3A3" opacity=".8"/><ellipse cx="19" cy="12" rx="5" ry="3" fill="#F5A3A3" opacity=".8"/>`
    + `<path d="M-8 15q8 7 16 0" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`;
}
// 圆头像（位图层）。who: fish | officer
export const face = (x, y, s, who, mood, { bg = '#EAF2FF', ring = INK, ...o } = {}) => `<svg style="position:absolute;left:${x}px;top:${y}px" width="${s}" height="${s}" viewBox="-60 -60 120 120"><circle r="56" fill="${bg}" stroke="${ring}" stroke-width="4"/><svg x="-56" y="-56" width="112" height="112" viewBox="-56 -56 112 112" overflow="hidden"><circle r="54" fill="none"/>${who === 'fish' ? `<g transform="translate(4 4) scale(.9)">${fish(mood, o)}</g>` : `<g transform="translate(0 6)">${officer(mood, o)}</g>`}</svg></svg>`;
// 自由的整只小鱼（位图层）
export const fishAt = (x, y, s, mood, o = {}) => `<svg style="position:absolute;left:${x - s / 2}px;top:${y - s / 2}px;overflow:visible" width="${s}" height="${s}" viewBox="-60 -60 120 120"><g transform="${o.flip ? 'scale(-1 1)' : ''} rotate(${o.r || 0})">${fish(mood, o)}</g></svg>`;
// 气泡：头像 + 名字 + 圆角气泡
export const say = (x, y, w, who, mood, name, html, { side = 'l', bubble = '#fff', ink = INK, s = 28, av = 100, bg, line = 3, nameC } = {}) => {
  const L = side === 'l', bx = L ? x + av + 18 : x, bw = w - av - 18;
  return face(L ? x : x + w - av, y, av, who, mood, { bg, ring: ink }) + `<div style="position:absolute;left:${bx}px;top:${y}px;width:${bw}px;font:600 20px/1 'Yuanti SC','PingFang SC';color:${nameC || ink + 'AA'};text-align:${L ? 'left' : 'right'};padding:0 10px;letter-spacing:2px">${name}</div><div style="position:absolute;left:${bx}px;top:${y + 32}px;width:${bw}px;box-sizing:border-box;padding:20px 26px;background:${bubble};border:${line}px solid ${ink};border-radius:${L ? '6px 30px 30px 30px' : '30px 6px 30px 30px'};font:500 ${s}px/1.62 'Yuanti SC','PingFang SC';color:${ink};text-wrap:pretty">${html}</div>`;
};
