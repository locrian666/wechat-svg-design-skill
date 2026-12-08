// 用法:
//  node browser.mjs shot in.html out.png 宽 高 [--full] [--scale 2]
//  node browser.mjs tap preview.html 输出目录 [--wait 2600]   自动逐个真实点击所有热区（含折叠展开后的内层）
//  shot 输出 .jpg 时为 JPEG，可加 --quality 86
//  node browser.mjs probe in.svg 输出目录 [--clicks 3] [--wait 1500] [--at "375,300;100,500"]  坐标为 viewBox 坐标，逐次点击
//  node browser.mjs lint 项目目录        逐张面板查字：重叠、出界/贴边、字太小、末行孤字、行首标点；有问题的面板存 shots/lint-*.jpg（红框标出）
//  node browser.mjs read preview.html 输出目录   按手机一屏一屏截下收起状态，像读者一样从头读到尾
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { pathToFileURL } from 'node:url'; import { createHash } from 'node:crypto';
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A[i + 1]; };
const sleep = t => new Promise(r => setTimeout(r, t));
if (!['shot', 'probe', 'tap', 'lint', 'read'].includes(A[0]) || A.length < (A[0] === 'lint' ? 2 : 3)) { console.error(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(0, 5).join('\n')); process.exit(2); }
const bin = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/usr/bin/google-chrome', '/usr/bin/chromium', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p => p && fs.existsSync(p));
if (!bin) { console.error('找不到 Chrome，请设置 CHROME_PATH'); process.exit(2); }
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wxp-'));
const ch = spawn(bin, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + tmp, '--no-first-run', '--hide-scrollbars', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });
let code = 0;
try {
  let port; const pf = path.join(tmp, 'DevToolsActivePort');
  for (let k = 0; k < 150 && !port; k++) { await sleep(100); if (fs.existsSync(pf)) port = fs.readFileSync(pf, 'utf8').split('\n')[0]; }
  if (!port) throw Error('Chrome 启动超时');
  const tg = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page');
  const ws = new WebSocket(tg.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let n = 0; const wait = new Map();
  ws.onmessage = e => { const d = JSON.parse(e.data); if (d.id) { const [r, j] = wait.get(d.id); d.error ? j(Error(d.error.message)) : r(d.result); } };
  const cdp = (method, params = {}) => new Promise((r, j) => { const id = ++n, tm = setTimeout(() => j(Error(method + ' 超时')), 30000); wait.set(id, [v => { clearTimeout(tm); r(v); }, v => { clearTimeout(tm); j(v); }]); ws.send(JSON.stringify({ id, method, params })); });
  const ev = async x => { const r = await cdp('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description); return r.result.value; };
  const size = (w, h, s) => cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: s, mobile: false });
  const open = async u => { await cdp('Page.navigate', { url: u }); for (let k = 0; k < 100; k++) { await sleep(100); if (await ev(`location.href!=='about:blank'&&document.readyState==='complete'`)) break; } await ev('document.fonts.ready.then(()=>1)'); for (let k = 0; k < 100 && await ev(`!!document.querySelector('[data-pending]')`); k++) await sleep(100); await sleep(400); };
  const snap = async f => { const b = Buffer.from((await cdp('Page.captureScreenshot', /\.jpe?g$/.test(f) ? { format: 'jpeg', quality: +opt('quality', 86) } : { format: 'png' })).data, 'base64'); fs.mkdirSync(path.dirname(path.resolve(f)), { recursive: true }); fs.writeFileSync(f, b); return b; };
  const src = path.resolve(A[1]); if (!fs.existsSync(src)) throw Error('找不到 ' + src);
  if (A[0] === 'lint') {
    const D = src, out = path.join(D, 'shots'); fs.mkdirSync(out, { recursive: true }); let errs = 0, warns = 0, seen = 0;
    // 先清掉上一轮的红框图，免得被误看成当前问题
    for (const f of fs.readdirSync(path.join(src, 'shots')).filter(f => /^lint-.*\.jpg$/.test(f))) fs.unlinkSync(path.join(src, 'shots', f));
    const post = fs.existsSync(path.join(D, 'post.md')) ? fs.readFileSync(path.join(D, 'post.md'), 'utf8') : '';
    let order = [...post.matchAll(/\{\{panel:([^}]+)\}\}/g)].map(m => m[1].trim());
    if (!order.length) order = fs.readdirSync(path.join(D, 'panels')).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).sort();
    for (const pn of order) {
      const pj = JSON.parse(fs.readFileSync(path.join(D, 'panels', pn + '.json'), 'utf8'));
      for (const b of pj.blocks || []) {
        if (!b.img) continue;
        const base = path.basename(b.img).replace(/\.\w+$/, ''), art = path.join(D, 'art', base + '.html');
        if (!fs.existsSync(art)) { console.log(`[${base}] 跳过：没有 art/${base}.html`); continue; }
        const hf = path.join(D, 'art', base + '.h'); let H = fs.existsSync(hf) ? +fs.readFileSync(hf, 'utf8').trim() : 0;
        await size(750, H || 1300, 1); await open(pathToFileURL(art).href);
        if (!H) { H = await ev('document.documentElement.scrollHeight'); await size(750, H, 1); }
        const ov = b.overlay && fs.existsSync(path.join(D, b.overlay)) ? fs.readFileSync(path.join(D, b.overlay), 'utf8').replace(/<\?xml[\s\S]*?\?>/, '') : '';
        const r = await ev(`(()=>{const ovS=${JSON.stringify(ov)};
if(ovS){const st=document.createElement('style');st.textContent='#__ov *{pointer-events:auto!important}';document.head.appendChild(st);const d=document.createElement('div');d.id='__ov';d.style.cssText='position:absolute;left:0;top:0;width:750px;z-index:99999';d.innerHTML=ovS;const s=d.querySelector('svg');if(s){s.setAttribute('width','750');s.removeAttribute('height');}document.body.appendChild(d);}
document.querySelectorAll('svg').forEach(s=>{try{s.pauseAnimations();s.setCurrentTime(0)}catch(e){}});
const ov=document.getElementById('__ov'),B=[],I=[],H=${H};
const op=e=>{let o=1;for(;e&&e.nodeType===1;e=e.parentElement)o*=+getComputedStyle(e).opacity;return o};
const skip=e=>e.closest('[data-lint=skip]');
const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
for(let t;t=tw.nextNode();){if(!t.textContent.trim())continue;const p=t.parentElement;if(!p||p.closest('svg,script,style')||skip(p))continue;let own=p;while(own.parentElement&&own.parentElement!==document.body&&getComputedStyle(own).display==='inline')own=own.parentElement;const f=parseFloat(getComputedStyle(p).fontSize),rg=document.createRange();rg.selectNodeContents(t);for(const q of rg.getClientRects())if(q.width>1)B.push({own,x:q.left,y:q.top,w:q.width,h:q.height,f,o:op(p),t:t.textContent.trim().slice(0,14),L:'图',html:1});}
for(const e of document.querySelectorAll('svg text')){if(skip(e)||!e.textContent.trim())continue;let q=e.getBoundingClientRect();for(let s=e.parentElement;s;s=s.parentElement)if(s.tagName==='svg'&&s.getAttribute('overflow')==='hidden'&&s.parentNode.getScreenCTM){const m=s.parentNode.getScreenCTM(),X=s.x.baseVal.value,Y=s.y.baseVal.value,p1=new DOMPoint(X,Y).matrixTransform(m),p2=new DOMPoint(X+s.width.baseVal.value,Y+s.height.baseVal.value).matrixTransform(m),c={left:Math.min(p1.x,p2.x),top:Math.min(p1.y,p2.y),right:Math.max(p1.x,p2.x),bottom:Math.max(p1.y,p2.y)},L=Math.max(q.left,c.left),T=Math.max(q.top,c.top),R=Math.min(q.right,c.right),Bm=Math.min(q.bottom,c.bottom);q={left:L,top:T,width:R-L,height:Bm-T,right:R,bottom:Bm};}if(q.width<1||q.height<1)continue;const L=ov&&ov.contains(e)?'叠':'图';B.push({own:e,par:e.parentElement,x:q.left,y:q.top,w:q.width,h:q.height,f:parseFloat(getComputedStyle(e).fontSize)*(q.height/(e.getBBox().height||q.height)),o:L==='叠'?1:op(e),t:e.textContent.trim().slice(0,14),L,svg:e});}
const vis=a=>a.L==='叠'||a.o>=.35,add=(lv,m,...bs)=>I.push({lv,m,t:bs.map(b=>'「'+b.t+'」'+b.L).join(' 压 '),at:Math.round(bs[0].x)+','+Math.round(bs[0].y),bx:bs.map(b=>[b.x,b.y,b.w,b.h])});
const pairs=new Set();
for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j];if(a.own===b.own||a.own.contains(b.own)||b.own.contains(a.own))continue;if(a.L==='叠'&&b.L==='叠')continue;if(!vis(a)||!vis(b))continue;if(a.par&&a.par===b.par)continue;
const ax=a.x+1,aw=a.w-2,ay=a.y+a.h*.2,ah=a.h*.6,bx=b.x+1,bw=b.w-2,by=b.y+b.h*.2,bh=b.h*.6;if(ax<bx+bw&&bx<ax+aw&&ay<by+bh&&by<ay+ah){
if(a.L!==b.L){const o=a.L==='叠'?a:b,g=o===a?b:a;if(o.t===g.t&&Math.abs(o.x-g.x)<6&&Math.abs(o.y-g.y)<6)continue;
const cx=(Math.max(ax,bx)+Math.min(ax+aw,bx+bw))/2,cy=(Math.max(ay,by)+Math.min(ay+ah,by+bh))/2;
if(document.elementsFromPoint(cx,cy).some(e=>ov.contains(e)&&/^(rect|path|circle|ellipse|polygon)$/.test(e.tagName)&&e.getAttribute('opacity')!=='0'&&e.getAttribute('fill')!=='none'&&getComputedStyle(e).fill!=='none'&&+getComputedStyle(e).fillOpacity>=.8))continue;}
const big=a.f>=160||b.f>=160;if(big){const sh=(q,f)=>f>=160?[q.x+q.w*.08,q.w*.84,q.y+q.h*.3,q.h*.4]:[q.x+1,q.w-2,q.y+q.h*.2,q.h*.6];const[A1,A2,A3,A4]=sh(a,a.f),[B1,B2,B3,B4]=sh(b,b.f);if(!(A1<B1+B2&&B1<A1+A2&&A3<B3+B4&&B3<A3+A4))continue;}const k=B.indexOf(a)+'-'+B.indexOf(b);if(pairs.has(k))continue;pairs.add(k);add('ERROR','文字重叠',a,b);}}
const own=new Map();for(const a of B){if(!vis(a))continue;
if(a.f>=160){}else if(a.x<-1||a.x+a.w>751)add('ERROR','横向出界',a);else if(a.y<-1||a.y+a.h>H+1)add('ERROR','纵向出界，会被拼缝切开',a);else if(a.x<22||a.x+a.w>728)add('WARN','贴边（离左右边不到 22）',a);
if(a.f<18)add('WARN','字太小（'+a.f.toFixed(0)+'，手机上不到 9px）',a);
if(a.html){if(!own.has(a.own))own.set(a.own,[]);own.get(a.own).push(a);}}
for(const [o,ls] of own){const tops=[...new Set(ls.map(l=>Math.round(l.y/4)))];if(tops.length<2)continue;const last=Math.max(...tops),lw=ls.filter(l=>Math.round(l.y/4)===last).reduce((s,l)=>s+l.w,0);const wid=Math.max(...tops.map(t=>ls.filter(l=>Math.round(l.y/4)===t).reduce((s,l)=>s+l.w,0)));if(lw<=ls[0].f*2.3&&wid>=ls[0].f*6)add('WARN','末行太短（≤2 字）',...ls.filter(l=>Math.round(l.y/4)===last));}
const grp=new Map();for(const a of B)if(a.svg&&vis(a)){const k=[...document.querySelectorAll('svg text')].indexOf(a.svg);const g=a.par;if(!grp.has(g))grp.set(g,[]);grp.get(g).push(a);}
for(const [g,ls] of grp){const cols=new Map();for(const l of ls){const k=Math.round(l.svg.getAttribute('x')||0)+'|'+Math.round(l.f);if(!cols.has(k))cols.set(k,[]);cols.get(k).push(l);}for(const c of cols.values()){if(c.length<2)continue;c.sort((p,q)=>p.y-q.y);const last=c[c.length-1],tx=last.svg.textContent.trim();const core=tx.replace(/[，。、；：！？）》”’…,.;:!?)\s]/g,'');if([...core].length<=1&&!/^[0-9A-Za-z]$/.test(core)&&Math.max(...c.map(l=>[...l.svg.textContent.trim()].length))>=4)add('WARN','末行只剩一个字',last);for(const l of c.slice(1))if(/^[，。、；：！？）》”’…]/.test(l.svg.textContent.trim()))add('WARN','行首是标点',l);}}
if(I.length){for(const it of I)for(const [x,y,w,h] of it.bx){const d=document.createElement('div');d.style.cssText='position:absolute;z-index:999999;pointer-events:none;left:'+(x-3)+'px;top:'+(y-3)+'px;width:'+(w+6)+'px;height:'+(h+6)+'px;border:3px solid '+(it.lv==='ERROR'?'#f0f':'#0af');document.body.appendChild(d);}}
return I.map(({lv,m,t,at})=>({lv,m,t,at}))})()`);
        seen++;
        for (const it of r) { console.log(`[${base}] ${it.lv} ${it.m} ${it.t} @${it.at}`); it.lv === 'ERROR' ? errs++ : warns++; }
        if (r.length) await snap(path.join(out, `lint-${base}.jpg`));
      }
    }
    console.log(`查了 ${seen} 张面板：${errs} 个 ERROR，${warns} 个 WARN${errs + warns ? '；红框图在 ' + out + '/lint-*.jpg' : ''}`); if (errs) code = 1;
  } else if (A[0] === 'read') {
    await size(390, 844, 2); await open(pathToFileURL(src).href); await ev(`document.querySelector('nav')?.remove()`);
    const H = await ev('document.documentElement.scrollHeight'); let k = 0;
    for (let y = 0; y < H; y += 760) { await ev(`scrollTo(0,${y})`); await sleep(300); k++; await snap(path.join(A[2], `read-${String(k).padStart(2, '0')}.jpg`)); }
    console.log(`收起状态 ${k} 屏（每屏 390×844，上下重叠 84px，看拼缝）：${A[2]}/read-*.jpg`);
  } else if (A[0] === 'shot') {
    const w = +A[3] || 900, h = +A[4] || 383, s = +opt('scale', 2);
    await size(w, h, s); await open(pathToFileURL(src).href);
    if (A.includes('--full')) { await size(w, await ev('document.documentElement.scrollHeight'), s); await sleep(300); }
    const o = await ev(`[document.documentElement.scrollWidth,document.documentElement.scrollHeight]`);
    if (!A.includes('--full') && (o[0] > w || o[1] > h)) { const t = await ev(`(()=>{let k=0;const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);for(let n;n=tw.nextNode();){if(!n.textContent.trim()||n.parentElement.closest('[data-lint=skip],script,style'))continue;const r=document.createRange();r.selectNodeContents(n);for(const q of r.getClientRects())if(q.width>1&&(q.right>${w}+1||q.bottom>${h}+1||q.left<-1||q.top<-1))k++;}return k})()`); if (t) console.log(`WARN ${t} 处文字超出画布 ${w}×${h}`); }
    const b = await snap(A[2]); console.log(`${A[2]} ${w * s}px 宽 ${(b.length / 1024 | 0)}KB`);
  } else if (A[0] === 'tap') {
    await size(390, 844, 1); await open(pathToFileURL(src).href); const W = +opt('wait', 2600);
    const total = await ev(`(()=>{document.querySelector('nav')?.remove();const s=new Set();document.querySelectorAll('animate,animateTransform,animateMotion,set').forEach(a=>{if(/click/.test(a.getAttribute('begin')||''))s.add(a.parentElement)});window.H=[...s].filter(e=>!(e.tagName==='rect'&&s.has(e.parentElement)));H.forEach(e=>e.addEventListener('click',()=>e.__ok=1));H.sort((a,b)=>(b.tagName==='svg')-(a.tagName==='svg')||(a.contains(b)?-1:b.contains(a)?1:(a.compareDocumentPosition(b)&4?-1:1)));return H.length})()`);
    // 每轮只点“此刻点得到”的热区（中心点命中自身或其后代），直到全部点过或再也点不到。叠放、翻牌、步进都能测准
    await ev(`H.forEach(e=>e.addEventListener('click',()=>e.__ever=1))`);
    let bad = 0, k = 0;
    for (let round = 0; round < total * 2; round++) {
      const r = await ev(`(()=>{for(let j=0;j<H.length;j++){const e=H[j];if(e.__ever)continue;const t=e.querySelector('rect[opacity="0"]')||e;{const q=t.getBoundingClientRect();scrollTo(0,scrollY+q.top+q.height/2-innerHeight/2);}const b0=t.getBoundingClientRect(),v=(t.ownerSVGElement||t).closest('svg')?.getBoundingClientRect()||b0,L=Math.max(b0.left,v.left,0),R=Math.min(b0.right,v.right,innerWidth),T=Math.max(b0.top,v.top,0),B=Math.min(b0.bottom,v.bottom,innerHeight),b={x:L,y:T,width:R-L,height:B-T};if(b.width<=0||b.height<=0)continue;const x=b.x+b.width/2,y=b.y+b.height/2,p=document.elementFromPoint(x,y);if(p&&(e===p||e.contains(p)))return {j,x,y,w:b.width,h:b.height,s:t.getAttribute('pointer-events')==='all'?parseFloat(t.getAttribute('stroke-width')||0)*390/750:0}}return null})()`);
      if (!r) break; k++;
      const before = await ev('document.body.scrollHeight');
      for (const type of ['mousePressed', 'mouseReleased']) await cdp('Input.dispatchMouseEvent', { type, x: r.x, y: r.y, button: 'left', clickCount: 1 });
      await sleep(W); const after = await ev('document.body.scrollHeight'), ok = await ev(`!!H[${r.j}].__ever`);
      await snap(path.join(A[2], `tap-${String(k).padStart(2, '0')}.png`));
      console.log(`${ok ? '命中' : 'ERROR 点了没反应'} 第 ${k} 次 → 热区 ${r.j + 1}/${total} ${Math.round(r.w)}×${Math.round(r.h)}px${after !== before ? ` 页高 ${before}→${after}` : ''}${Math.min(r.w, r.h + r.s) < 40 ? ' WARN 热区偏小' : ''}`);
      if (!ok) bad++;
    }
    const miss = await ev(`H.map((e,j)=>e.__ever?0:j+1).filter(Boolean)`);
    for (const j of miss) { console.log(`ERROR 未命中 热区 ${j}/${total}（被遮住、在画面外，或热区没盖住它）`); bad++; }
    await ev('scrollTo(0,0)'); await size(390, await ev('document.documentElement.scrollHeight'), 1); await sleep(500); await snap(path.join(A[2], 'opened.png'));
    const spots = await ev(`new Set(H.flatMap(e=>e.tagName==='rect'?[e]:[...e.querySelectorAll('rect[opacity="0"]')])).size`);
    console.log(`${spots} 处可点（${total} 个带点击动画的元素，嵌套的祖先各算一个），${bad} 个未命中；全部展开后的整页: ${path.join(A[2], 'opened.png')}`); if (bad) code = 1;
  } else {
    const f = path.join(tmp, 'p.html'), vb = (fs.readFileSync(src, 'utf8').match(/viewBox="([^"]+)"/)?.[1] || '').trim().split(/[\s,]+/).map(Number);
    if (vb.length !== 4) throw Error('svg 缺 viewBox');
    fs.writeFileSync(f, `<!doctype html><meta charset=utf-8><body style="margin:0">${fs.readFileSync(src, 'utf8').replace(/<\?xml[\s\S]*?\?>/, '')}`);
    const k = 390 / vb[2]; await size(390, Math.ceil(vb[3] * k), 2); await open(pathToFileURL(f).href);
    const at = opt('at', `${vb[0] + vb[2] / 2},${vb[1] + vb[3] / 2}`).split(';').map(p => p.split(',').map(Number)), N = +opt('clicks', at.length), W = +opt('wait', 1500);
    await snap(path.join(A[2], 'step-0.png'));
    // 暂停循环动画不可行；改用“点中的元素链上是否有 click 动画”判断命中
    for (let j = 1; j <= N; j++) {
      const p = at[Math.min(j - 1, at.length - 1)], x = (p[0] - vb[0]) * k, y = (p[1] - vb[1]) * k;
      const r = await ev(`(()=>{let e=document.elementFromPoint(${x},${y}),n=0,d=0;for(;e&&e.tagName!=='BODY';e=e.parentElement)for(const c of e.children)if(/^(animate|set)/i.test(c.tagName)&&/click/.test(c.getAttribute('begin')||'')){n++;if(!c.__hit||c.getAttribute('restart')!=='never')d++;c.__hit=1;}return n?(d?'命中 '+n+' 个点击动画':'WARN 只命中已触发过的动画，请检查遮挡'):'WARN 没有命中任何点击动画'})()`);
      for (const type of ['mousePressed', 'mouseReleased']) await cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
      await sleep(W); await snap(path.join(A[2], `step-${j}.png`)); console.log(`第 ${j} 次点击 ${p}: ${r}`);
    }
  }
} catch (e) { console.error('ERROR', e.message); code = 1; }
ch.kill(); await sleep(300); try { fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { }
process.exit(code);
