// 素材档案：读取一个文件夹里的图片，量出每张图的设计性格，输出 JSON 和一张带标注的总览图。
// 用法: node analyze.mjs <图片文件夹> [输出目录，默认同目录下 _analysis]
// 依赖本机 Chrome（复用 browser.mjs 的启动方式），无需安装。
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { spawn } from 'node:child_process';
const dir = process.argv[2]; if (!dir) { console.error('用法: node analyze.mjs <图片文件夹> [输出目录]'); process.exit(2); }
const out = process.argv[3] || path.join(dir, '_analysis'); fs.mkdirSync(out, { recursive: true });
const files = fs.readdirSync(dir).filter(f => /\.(jpe?g|png|webp|gif)$/i.test(f)).sort();
if (!files.length) { console.error('文件夹里没有图片'); process.exit(2); }
const mime = f => ({ jpg: 'jpeg', jpeg: 'jpeg', png: 'png', webp: 'webp', gif: 'gif' })[f.split('.').pop().toLowerCase()];
// 在页面里用 canvas 量图；data URL 避免 file:// 画布被污染
const page = `<!doctype html><meta charset=utf-8><body><script>
const F=${JSON.stringify(files)};
const hex=c=>'#'+c.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
const L=(r,g,b)=>.2126*r+.7152*g+.0722*b;
function hsv(r,g,b){const mx=Math.max(r,g,b),mn=Math.min(r,g,b);return [mx?(mx-mn)/mx:0,mx/255];}
async function one(src,name){
  const im=new Image();im.src=src;await im.decode();
  const W=im.naturalWidth,H=im.naturalHeight,S=96,w=W>=H?S:Math.round(S*W/H),h=W>=H?Math.round(S*H/W):S;
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(im,0,0,w,h);
  const d=x.getImageData(0,0,w,h).data,n=w*h,P=[];let sl=0,sl2=0,ss=0,warm=0;
  const lum=new Float32Array(n),sat=new Float32Array(n);
  for(let i=0;i<n;i++){const r=d[i*4],g=d[i*4+1],b=d[i*4+2],l=L(r,g,b)/255,[s]=hsv(r,g,b);lum[i]=l;sat[i]=s;sl+=l;sl2+=l*l;ss+=s;warm+=(r-b)/255;P.push([r,g,b]);}
  const mean=sl/n,std=Math.sqrt(Math.max(0,sl2/n-mean*mean));
  // 梯度 = 细节密度
  const gr=new Float32Array(n);let gs=0;for(let y=1;y<h-1;y++)for(let X=1;X<w-1;X++){const i=y*w+X,g=Math.abs(lum[i+1]-lum[i-1])+Math.abs(lum[i+w]-lum[i-w]);gr[i]=g;gs+=g;}
  const busy=gs/n;
  // 3x3 网格：每格细节与亮度，找能放字的安静区
  const grid=[];for(let gy=0;gy<3;gy++)for(let gx=0;gx<3;gx++){let a=0,l=0,k=0;for(let y=Math.floor(gy*h/3);y<Math.floor((gy+1)*h/3);y++)for(let X=Math.floor(gx*w/3);X<Math.floor((gx+1)*w/3);X++){const i=y*w+X;a+=gr[i];l+=lum[i];k++;}grid.push({cell:['上','中','下'][gy]+['左','中','右'][gx],busy:+(a/k).toFixed(3),lum:+(l/k).toFixed(2)});}
  const qb=[...grid].sort((a,b)=>a.busy-b.busy),quiet=qb.filter((g,i)=>g.busy<Math.max(.035,busy*.6)||i<1&&g.busy<busy*.85).map(g=>g.cell);
  // 视觉重心：细节×饱和度加权（近似主体位置，用于裁切焦点）
  const bl=(r)=>{const o=new Float32Array(n*3);for(let y=0;y<h;y++)for(let X=0;X<w;X++){let a=0,b=0,c2=0,k=0;for(let yy=Math.max(0,y-r);yy<=Math.min(h-1,y+r);yy+=2)for(let xx=Math.max(0,X-r);xx<=Math.min(w-1,X+r);xx+=2){const j=(yy*w+xx)*4;a+=d[j];b+=d[j+1];c2+=d[j+2];k++;}const i=(y*w+X)*3;o[i]=a/k;o[i+1]=b/k;o[i+2]=c2/k;}return o;};
  const mu=[0,0,0];for(let i=0;i<n;i++){mu[0]+=P[i][0]/n;mu[1]+=P[i][1]/n;mu[2]+=P[i][2]/n;}
  const sm=bl(2),sal=new Float32Array(n);for(let i=0;i<n;i++){const dr=sm[i*3]-mu[0],dg=sm[i*3+1]-mu[1],db=sm[i*3+2]-mu[2];sal[i]=Math.sqrt(dr*dr+dg*dg+db*db)*(.6+sat[i])+gr[i]*120;}
  const th=[...sal].sort((a,b)=>b-a)[Math.floor(n*.06)];let fx=0,fy=0,fw=0;for(let y=0;y<h;y++)for(let X=0;X<w;X++){const i=y*w+X;if(sal[i]>=th){fx+=X*sal[i];fy+=y*sal[i];fw+=sal[i];}}
  // k-means 6 色
  let C=[0,.2,.4,.6,.8,.99].map(q=>P[Math.floor(q*(n-1))].slice());const lab=new Int8Array(n);
  for(let it=0;it<12;it++){const S2=C.map(()=>[0,0,0,0]);for(let i=0;i<n;i++){let b=0,bd=1e9;for(let k=0;k<C.length;k++){const dr=P[i][0]-C[k][0],dg=P[i][1]-C[k][1],db=P[i][2]-C[k][2],dd=dr*dr*.3+dg*dg*.59+db*db*.11;if(dd<bd){bd=dd;b=k;}}lab[i]=b;const s=S2[b];s[0]+=P[i][0];s[1]+=P[i][1];s[2]+=P[i][2];s[3]++;}C=C.map((c,k)=>S2[k][3]?[S2[k][0]/S2[k][3],S2[k][1]/S2[k][3],S2[k][2]/S2[k][3]]:c);}
  const cnt=C.map((_,k)=>0);for(let i=0;i<n;i++)cnt[lab[i]]++;
  const pal=C.map((c,k)=>({hex:hex(c),share:+(cnt[k]/n).toFixed(3),lum:+(L(...c)/255).toFixed(2),sat:+hsv(...c)[0].toFixed(2)})).filter(p=>p.share>.01).sort((a,b)=>b.share-a.share);
  const sc=p=>p.sat*(1-Math.abs(p.lum-.55))*Math.sqrt(Math.min(p.share,.15));const accent=[...pal].filter(p=>p.share>.012&&p.lum>.18&&p.lum<.92).sort((a,b)=>sc(b)-sc(a))[0]||pal[0];
  // 扁平图形 vs 照片：颜色量化后的独特色数量
  let fl=0;for(let i=0;i<n;i++)if(gr[i]<.012)fl++;const flat=fl/n;
  // 鲜艳色：高饱和像素按色相分 12 组，面积小也保留（彩色道具、服装、标志）
  const hb=Array.from({length:12},()=>[0,0,0,0]);for(let i=0;i<n;i++){const [r,g,b]=P[i],mx=Math.max(r,g,b),mn=Math.min(r,g,b),s=mx?(mx-mn)/mx:0;if(s<.45||mx<70)continue;let hh=mx===mn?0:mx===r?((g-b)/(mx-mn)+6)%6:mx===g?(b-r)/(mx-mn)+2:(r-g)/(mx-mn)+4;const k=Math.floor(hh*2)%12;hb[k][0]+=r;hb[k][1]+=g;hb[k][2]+=b;hb[k][3]++;}
  const vivid=hb.filter(v=>v[3]/n>.004).map(v=>({hex:hex([v[0]/v[3],v[1]/v[3],v[2]/v[3]]),share:+(v[3]/n).toFixed(3)})).sort((a,b)=>b.share-a.share);
  const R=W/H,orient=R>1.15?'横':R<.87?'竖':'方';
  return {file:name,size:[W,H],ratio:+R.toFixed(2),orient,
    lum:+mean.toFixed(2),contrast:+std.toFixed(2),key:mean<.33?'暗调':mean>.66?'亮调':'中间调',
    sat:+(ss/n).toFixed(2),temp:warm/n>.06?'暖':warm/n<-.04?'冷':'中性',busy:+busy.toFixed(3),
    detail:busy<.04?'简洁':busy>.09?'繁密':'适中',flat:+flat.toFixed(2),kind:flat>.6?'平涂/留白多':flat>.3?'有大块平整区':'满画面细节',
    focus:[+(fx/fw/w).toFixed(2),+(fy/fw/h).toFixed(2)],quiet,grid,palette:pal,accent:accent.hex,vivid};
}
(async()=>{const R=[];for(const f of F){try{R.push(await one(window.SRC[f],f))}catch(e){R.push({file:f,error:String(e)})}}window.RES=R;document.title='done';})();
</script>`;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wxa-'));
const src = Object.fromEntries(files.map(f => [f, `data:image/${mime(f)};base64,` + fs.readFileSync(path.join(dir, f)).toString('base64')]));
fs.writeFileSync(path.join(tmp, 'a.html'), page.replace('<body>', `<body><script>window.SRC=${JSON.stringify(src)}</script>`));
const bin = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p => p && fs.existsSync(p));
if (!bin) { console.error('找不到 Chrome，请设置 CHROME_PATH'); process.exit(2); }
const ch = spawn(bin, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + tmp + '/u', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
const sleep = t => new Promise(r => setTimeout(r, t)); let code = 0;
try {
  let port; for (let k = 0; k < 150 && !port; k++) { await sleep(100); try { port = fs.readFileSync(tmp + '/u/DevToolsActivePort', 'utf8').split('\n')[0]; } catch { } }
  const tg = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'), ws = new WebSocket(tg.webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r); let n = 0; const W = new Map(); ws.onmessage = e => { const d = JSON.parse(e.data); W.get(d.id)?.(d); };
  const cdp = (method, params = {}) => new Promise((r, j) => { const id = ++n, t = setTimeout(() => j(Error(method + ' 超时')), 60000); W.set(id, d => { clearTimeout(t); d.error ? j(Error(d.error.message)) : r(d.result); }); ws.send(JSON.stringify({ id, method, params })); });
  const ev = async x => (await cdp('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true })).result.value;
  await cdp('Page.navigate', { url: 'file://' + tmp + '/a.html' });
  for (let k = 0; k < 600 && await ev('document.title') !== 'done'; k++) await sleep(100);
  const R = await ev('window.RES'); if (!R) throw Error('分析超时');
  fs.writeFileSync(path.join(out, 'analysis.json'), JSON.stringify(R, null, 1));
  // 总览图：缩略图 + 主色条 + 焦点十字 + 安静区
  const card = r => r.error ? `<div class=c>${r.file}<br>${r.error}</div>` : `<div class=c><div class=t style="aspect-ratio:${r.ratio}"><img src="${src[r.file]}">${r.grid.map((g, i) => r.quiet.includes(g.cell) ? `<i style="left:${i % 3 * 33.33}%;top:${(i / 3 | 0) * 33.33}%"></i>` : '').join('')}<b style="left:${r.focus[0] * 100}%;top:${r.focus[1] * 100}%"></b></div><div class=p>${r.palette.map(p => `<span style="flex:${p.share};background:${p.hex}"></span>`).join('')}</div><p><u style="background:${r.accent}"></u>${r.file.slice(0, 22)}<br>${r.orient} ${r.size.join('×')} · ${r.key} · ${r.temp} · ${r.detail} · ${r.kind}<br>安静区：${r.quiet.join(' ') || '无'}</p></div>`;
  fs.writeFileSync(path.join(tmp, 's.html'), `<!doctype html><meta charset=utf-8><style>body{margin:0;padding:12px;background:#222;font:13px/1.5 'PingFang SC';color:#ddd;display:grid;grid-template-columns:repeat(4,1fr);gap:12px;width:1176px}.t{position:relative;overflow:hidden;background:#000}.t img{width:100%;height:100%;object-fit:cover;display:block}.t i{position:absolute;width:33.33%;height:33.33%;outline:2px dashed #6f6;outline-offset:-4px;background:#6f62}.t b{position:absolute;width:26px;height:26px;margin:-13px;border:3px solid #f43;border-radius:50%}.p{display:flex;height:16px}u{display:inline-block;width:12px;height:12px;margin-right:6px;vertical-align:-1px}p{margin:6px 0}</style>${R.map(card).join('')}`);
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1200, height: 800, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.navigate', { url: 'file://' + tmp + '/s.html' }); await sleep(800);
  const hgt = await ev('document.documentElement.scrollHeight'); await cdp('Emulation.setDeviceMetricsOverride', { width: 1200, height: hgt, deviceScaleFactor: 1, mobile: false }); await sleep(300);
  fs.writeFileSync(path.join(out, 'overview.jpg'), Buffer.from((await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 80 })).data, 'base64'));
  // 文本摘要，方便直接读
  for (const r of R) if (!r.error) console.log(`${r.file}: ${r.orient}${r.size.join('×')} ${r.key}/${r.temp}/${r.detail}/${r.kind} 饱和${r.sat} 焦点${r.focus} 安静区[${r.quiet.join(' ')}] 主色 ${r.palette.slice(0, 4).map(p => p.hex + '·' + Math.round(p.share * 100) + '%').join(' ')} 强调 ${r.accent} 鲜艳色 ${(r.vivid||[]).map(v=>v.hex).join(' ')||'无'}`); else console.log(r.file, r.error);
  console.log(`→ ${path.join(out, 'analysis.json')}  ${path.join(out, 'overview.jpg')}（红圈=视觉重心，绿框=可放字的安静区）`);
} catch (e) { console.error('ERROR', e.message); code = 1; }
ch.kill(); await sleep(300); try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { }
process.exit(code);
