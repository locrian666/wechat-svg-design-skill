// 《AI 工作坊》霓虹版：一块正在渲染的屏幕。右侧进度条贯穿全篇，0% → 100%
import fs from 'node:fs'; import { photo, page } from '../../kits/photo.mjs'; import * as F from '../../kits/motifs.mjs'; import * as M from '../../kits/motion.mjs';
const S='<图片文件夹>/', I=n=>S+`微信图片_202611291309${n}.jpg`;
const P1=I('31_175_64'),P2=I('35_176_64'),P3=I('36_177_64'),P4=I('37_178_64'),P5=I('38_179_64');
const W=750,C=300,BG='#120F2A',INK='#EDE8FF',PK='#FF4FA3',CY='#38D6FF',DIM='#2A2550',MID='#1B1640';
const TX=F.T,HEI="'PingFang SC',sans-serif",MONO="'Menlo','Courier New',monospace",COND="'Avenir Next Condensed',sans-serif";
const X0=40,CW=630,BX=706;                     // 正文 40–670；进度条在 x=706
const glow=c=>`text-shadow:0 0 18px ${c}aa,0 0 42px ${c}55`;
const blk=(x,y,w,h,c,e='')=>`<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${c};${e}"></div>`;
const h1=(x,y,s,t,c=INK,gc=PK,w=CW)=>TX(x,y,w,s,t,{f:HEI,c,wt:600,lh:1.12,e:glow(gc)+`;-webkit-text-stroke:${s*.025}px ${c}`});
const num=(x,y,s,t,c,gc=c)=>TX(x,y,W,s,t,{f:COND,c,wt:700,lh:.86,e:glow(gc)});
const body=(x,y,w,t,c=INK+'dd',s=30)=>TX(x,y,w,s,t,{f:HEI,c,lh:1.72});
const meta=(x,y,t,c=CY,s=20,w=CW)=>TX(x,y,w,s,t,{f:MONO,c,wt:700,ls:2});
const cue=(x,y,t)=>meta(x,y,'▸ '+t,PK,22);
const scan=(x,y,w,h)=>`<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:repeating-linear-gradient(#0000 0 3px,#00000048 3px 4px)"></div>`;
const screen=(src,x,y,w,h,light,focus)=>`<div style="position:absolute;left:${x-8}px;top:${y-8}px;width:${w+16}px;height:${h+16}px;border:2px solid ${CY}88;box-shadow:0 0 30px ${PK}44"></div>`+photo(src,x,y,w,h,{tone:'duotone',dark:BG,light,focus})+scan(x,y,w,h);
// 贯穿：右侧进度条。整条点亮（粉→青），每章封条上一个刻度
const bar=(y0,y1,g0,g1)=>blk(BX,y0,8,y1-y0,`linear-gradient(${g0},${g1})`,`box-shadow:0 0 10px ${PK}88`);
const tick=(y,p)=>blk(BX-10,y-14,28,28,BG,`border:3px solid ${CY};border-radius:50%;box-shadow:0 0 14px ${CY}`)+meta(BX-150,y-12,p+'%',CY,20,130).replace('text-align:left','text-align:right');
const mix=t=>{const a=[0xFF,0x4F,0xA3],b=[0x38,0xD6,0xFF];return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const seg=(y0,y1,p0,p1)=>bar(y0,y1,mix(p0/100),mix(p1/100));
const out=(n,h,b,ov)=>{fs.writeFileSync(`art/${n}.html`,page(W,h,BG,b,{paper:'none'}));fs.writeFileSync(`art/${n}.h`,''+h);fs.writeFileSync(`svg/${n}.svg`,M.svg(h,ov||''));};
const pan=(n,cover,hint)=>{if(cover)fs.writeFileSync(`svg/${n}-hint.svg`,hint);fs.writeFileSync(`panels/${n}.json`,JSON.stringify({...(cover?{cover:C,dur:1.5,hint:`svg/${n}-hint.svg`}:{}),bg:BG,blocks:[{img:`images/${n}.jpg`,overlay:`svg/${n}.svg`}]}));};
const rec=`<circle cx="50" cy="52" r="8" fill="${PK}"><animate attributeName="opacity" values="1;.2;1" dur="1.2s" begin="0s" repeatCount="indefinite"/></circle>`;
// 封条：编号 + 章名 + 本章进度刻度
const P={1:20,2:40,3:60,4:80};
function cover(i,name,en,sub,y0){let b=blk(0,0,W,C,BG)+blk(0,0,W,3,`linear-gradient(90deg,${CY},${PK})`);
 b+=num(X0,52,200,'0'+i,i%2?PK:CY)+h1(250,70,72,name,INK,i%2?CY:PK,380)+meta(254,172,en+' · '+sub,CY,20,400);
 b+=seg(0,C,P[i]-10,P[i])+tick(C/2,P[i]);return b;}
const hint=M.hintTap(640,250,PK);
// ---------- 首屏
{const h=1420;let b=blk(0,0,W,h,`radial-gradient(ellipse at 30% 18%,#2B1F5C,${BG} 70%)`);
 b+=meta(70,40,'REC　00:00:00　/　03:00:00',PK,20)+TX(X0,78,600,20,'中国传媒大学 AIGC 创意社 × 快手可灵 AI × ICAN',{f:HEI,c:INK+'bb'});
 b+=num(X0-4,150,190,'AI',INK,PK)+h1(X0,330,120,'工作坊',INK,CY);
 b+=TX(X0+4,496,CW,28,'沉浸式 3 小时 · 从零到一<br>落地专属 AIGC 成品',{f:HEI,c:CY,wt:600,lh:1.5});
 b+=screen(P2,X0+8,618,CW-16,460,'#FFB3DA',[.55,.45])+meta(X0+8,1096,'PREVIEW · FRAME 0001 · 快手动画次世代',INK+'88',18);
 b+=h1(X0,1170,76,'生成中…',INK,PK)+body(X0,1278,CW,'这个下午，屏幕上的东西一点点被做出来。');
 b+=seg(110,h,0,10)+tick(110,0);
 out('hero',h,b,rec);pan('hero');}
// ---------- 01 到场：点方块生成画面
{const h=1300;let b=cover(1,'到 场','LOADING PEOPLE','加载中');
 b+=seg(C,h,20,30);
 const px=X0,py=C+40,pw=CW,ph=470;b+=screen(P1,px,py,pw,ph,'#9FE9FF',[.5,.45]);
 b+=cue(X0,py+ph+36,'点方块，把画面生成出来');
 b+=h1(X0,C+640,80,'人到齐了',INK,CY)+body(X0,C+750,CW,'红的、黄的、蓝的坐墩，<br>随便挑一个坐下，地上也行。');
 // 方块：网格 4×3，每块各点
 const ov=M.scratch(px,py,pw,ph,4,3,MID).replace(/<rect x="(-?[\d.]+)" y="(-?[\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="#1B1640"\/>/g,(m,x,y,w,hh)=>`${m}<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="none" stroke="${CY}" stroke-opacity=".35" stroke-width="2"/><text x="0" y="10" font-size="28" fill="${CY}" fill-opacity=".5" text-anchor="middle" font-family="monospace">+</text>`);
 out('01',h,b,ov);pan('01',1,hint);}
// ---------- 02 看大屏：对焦
{const h=1260;let b=cover(2,'对 焦','FOCUS','看大屏');
 b+=seg(C,h,40,50);
 const px=X0,py=C+40,pw=CW,ph=470;b+=screen(P3,px,py,pw,ph,'#FFB3DA',[.5,.45]);
 b+=cue(X0,py+ph+36,'点一下，对上焦');
 b+=h1(X0,C+640,80,'抬头，看大屏',INK,PK)+body(X0,C+750,CW,'屏幕上写着今天的主题：<br>快手动画次世代 · AI 工作坊。');
 const cx=pw*.62,cy=ph*.36,R=Math.ceil(Math.hypot(Math.max(cx,pw-cx),Math.max(cy,ph-cy)))+10;
 out('02',h,b,`<svg x="${px}" y="${py}" width="${pw}" height="${ph}" viewBox="0 0 ${pw} ${ph}" overflow="hidden">${M.iris(M.n(cx),M.n(cy),R,MID,1.3)}</svg>`);pan('02',1,hint);}
// ---------- 03 3 小时：读条
{const h=1380;let b=cover(3,'读 条','PROGRESS','3 小时');
 b+=seg(C,h,60,70);
 b+=screen(P4,X0+8,C+48,CW-16,440,'#9FE9FF',[.5,.6]);
 b+=h1(X0,C+540,88,'3 小时',INK,CY)+body(X0,C+652,CW,'从一个想法，到一件成品。');
 b+=cue(X0,C+740,'在“我”上连点三下，读完这 3 小时');
 const st=['开场','上手','创作','成品'],TY=C+930,xs=st.map((_,i)=>80+i*183);
 b+=blk(xs[0],TY-5,xs[3]-xs[0],10,DIM)+blk(xs[0],TY-5,xs[3]-xs[0],10,`linear-gradient(90deg,${PK},${CY})`,'opacity:.35');
 b+=st.map((s,i)=>blk(xs[i]-14,TY-14,28,28,BG,`border:3px solid ${i==3?CY:PK};border-radius:50%`)+TX(xs[i]-90,TY+40,180,28,s,{f:HEI,c:INK,wt:600,a:'center'})).join('');
 b+=meta(xs[0]-40,TY+86,'0h',INK+'88',18,80).replace('text-align:left','text-align:center')+meta(xs[3]-40,TY+86,'3h',INK+'88',18,80).replace('text-align:left','text-align:center');
 const tok=`<g transform="translate(${xs[0]} ${TY-70})"><rect x="-48" y="-36" width="96" height="66" rx="10" fill="${BG}" stroke="${PK}" stroke-width="3"/><text y="10" font-size="32" font-weight="bold" fill="${INK}" text-anchor="middle">我</text><path d="M-10 30h20l-10 12z" fill="${PK}"/></g>`;
 out('03',h,b,M.stepper(tok,3,[183,0],[0,TY-160,750,260]));pan('03',1,hint);}
// ---------- 04 现场一角：扫描拉开
{const h=1240;let b=cover(4,'扫 描','SCAN','现场一角');
 b+=seg(C,h,80,85);
 const px=X0,py=C+40,pw=CW,ph=470;b+=screen(P5,px,py,pw,ph,'#B6FFD9',[.6,.55]);
 b+=cue(X0,py+ph+36,'点一下，扫描这张桌子');
 b+=h1(X0,C+640,80,'现场的一角',INK,PK)+body(X0,C+750,CW,'苔藓、白色钢琴、天使像，<br>还有一排小甜点。');
 out('04',h,b,M.blinds(px,py,pw,ph,10,MID,.9));pan('04',1,hint);}
// ---------- 答题
{const h=1460;let b=blk(0,0,W,h,BG)+blk(0,0,W,3,`linear-gradient(90deg,${CY},${PK})`)+seg(0,h,85,95)+tick(120,90);
 b+=meta(X0,60,'QUIZ · 校验',PK,22)+h1(X0,96,100,'考考你',INK,CY)+body(X0,232,CW,'每题点一个答案，点了就揭晓。');
 const Q=[['可灵 AI 是哪家公司推出的？',[['A　快手',1,'对，可灵是快手推出的 AI 视频工具'],['B　百度',0,'不对，再想想'],['C　腾讯',0,'不对，再想想']]],
          ['AIGC 里的“G”是什么意思？',[['A　Graphic 图形',0,'不对'],['B　Generated 生成',1,'对，AI 生成的内容'],['C　Game 游戏',0,'不对']]]];
 let ov='';Q.forEach(([q,os],k)=>{const y0=340+k*530;b+=num(X0,y0,80,'0'+(k+1),k?CY:PK)+h1(X0+110,y0+16,34,q,INK,CY,CW-110);
  os.forEach(([lab,ok,note],i)=>{const y=y0+110+i*118;b+=blk(X0,y,CW,92,MID,`border:2px solid ${CY}aa;border-radius:46px;box-shadow:0 0 14px ${CY}33`)+TX(X0+40,y+26,CW-60,34,lab,{f:HEI,c:INK,wt:600});
   ov+=M.appear(X0,y,`<rect width="${CW}" height="92" rx="46" fill="${ok?CY:PK}"/><text x="36" y="58" font-size="30" font-weight="bold" fill="${ok?BG:'#fff'}">${ok?'✓':'✗'}　${note}</text>`,[0,0,CW,92],{from:1.05,d:.3});});});
 out('quiz',h,b,ov);pan('quiz');}
// ---------- 结尾：渲染完成 100%
{const h=1400;let b=blk(0,0,W,h,`radial-gradient(ellipse at 50% 35%,#2B1F5C,${BG} 70%)`)+seg(0,230,95,100)+tick(230,100);
 b+=meta(X0,60,'RENDER COMPLETE　03:00:00',CY,20)+h1(X0,100,76,'从 0 到 1',INK,PK)+body(X0,200,CW,'点一下，翻过来。',PK);
 b+=meta(X0,900,'CREDITS · 主办 · 合作',INK+'88',18)+TX(X0,940,CW,30,'中国传媒大学 AIGC 创意社<br>快手可灵 AI　·　ICAN',{f:HEI,c:INK,wt:600,lh:1.7});
 b+=blk(X0,1090,220,220,'transparent',`border:3px dashed ${CY}88;border-radius:12px`)+TX(X0,1170,220,24,'二维码<br>待提供',{f:HEI,c:INK+'88',a:'center',lh:1.5})+body(X0+250,1150,CW-250,'下一期见。',INK,34);
 const card=(c,t)=>`<rect width="420" height="520" rx="28" fill="${BG}" stroke="${c}" stroke-width="6"/><text x="210" y="380" font-size="380" font-weight="bold" fill="${c}" text-anchor="middle" font-family="Futura, sans-serif">${t}</text>`;
 out('end',h,b,M.flip(165,300,420,520,card(PK,'0'),card(CY,'1')));pan('end');}
// ---------- 封面
fs.writeFileSync('art/cover.html',page(900,383,BG,blk(0,0,900,383,`radial-gradient(ellipse at 25% 30%,#2B1F5C,${BG} 70%)`)+meta(34,30,'REC 00:00:00 / 03:00:00',PK,16)+num(30,70,190,'AI',INK,PK)+h1(240,110,90,'工作坊',INK,CY,400)+TX(242,230,400,24,'3 小时 · 从零到一',{f:HEI,c:CY,wt:600,ls:3})+screen(P2,600,90,260,200,'#FFB3DA',[.55,.45]),{paper:'none'}));
fs.writeFileSync('art/square.html',page(500,500,BG,blk(0,0,500,500,`radial-gradient(ellipse at 30% 30%,#2B1F5C,${BG} 70%)`)+num(30,60,220,'AI',INK,PK)+h1(34,290,96,'工作坊',INK,CY,440)+meta(36,430,'3 小时 · 从零到一',CY,20),{paper:'none'}));
