// 《AI 工作坊》第三版：一条“从 0 到 1”的轨道贯穿全篇；形只用现场真有的圆坐垫与方坐墩
import fs from 'node:fs'; import { photo, page } from '../../kits/photo.mjs'; import * as F from '../../kits/motifs.mjs'; import * as M from '../../kits/motion.mjs';
const S='<图片文件夹>/', I=n=>S+`微信图片_202611291309${n}.jpg`;
const P1=I('31_175_64'),P2=I('35_176_64'),P3=I('36_177_64'),P4=I('37_178_64'),P5=I('38_179_64');
const W=750,C=300,PA='#EFEAE0',K='#151515',R='#E2402C',Y='#F4B71F',B='#1F5BA6',T='#3B9796';
const RX=60,RW=10,X0=112,CW=W-X0-40;               // 轨道中心 x、宽；正文从 X0 起，宽 CW
const HEI="'PingFang SC',sans-serif",FUT="'Futura',sans-serif",TX=F.T;
const h1=(x,y,s,t,c=K,w=W-x-30)=>TX(x,y,w,s,t,{f:HEI,c,wt:600,lh:1.12,e:`-webkit-text-stroke:${s*.03}px ${c};letter-spacing:${s*.02}px`});
const num=(x,y,s,t,c,w=W)=>TX(x,y,w,s,t,{f:FUT,c,wt:700,lh:.86,e:'letter-spacing:-3px'});
const body=(x,y,w,t,c=K,s=30)=>TX(x,y,w,s,t,{f:HEI,c,lh:1.72});
const cue=(x,y,t,c)=>TX(x,y,CW,26,t,{f:HEI,c,wt:600});
const blk=(x,y,w,h,c,e='')=>`<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${c};${e}"></div>`;
const pad=(x,y,d,c)=>blk(x,y,d,d,c,'border-radius:50%');            // 圆坐垫
const seat=(x,y,w,h,c)=>blk(x,y,w,h,c,`border-radius:${Math.min(w,h)*.16}px`); // 方坐墩
// 轨道：一段竖线；站点：圆 + 编号
const rail=(y0,y1,c=K)=>blk(RX-RW/2,y0,RW,y1-y0,c);
const stop=(y,label,fill,ink,ring=PA)=>`<div style="position:absolute;left:${RX-36}px;top:${y-36}px;width:72px;height:72px;border-radius:50%;background:${fill};box-shadow:0 0 0 6px ${ring};display:flex;align-items:center;justify-content:center;font:700 36px/1 ${FUT};color:${ink}">${label}</div>`;
const out=(n,h,bg,b,ov)=>{fs.writeFileSync(`art/${n}.html`,page(W,h,bg,F.DEFS+b,{paper:'fine'}));fs.writeFileSync(`art/${n}.h`,''+h);fs.writeFileSync(`svg/${n}.svg`,M.svg(h,ov||''));};
const pan=(n,cover,hint)=>{if(cover)fs.writeFileSync(`svg/${n}-hint.svg`,hint);fs.writeFileSync(`panels/${n}.json`,JSON.stringify({...(cover?{cover:C,dur:1.5,hint:`svg/${n}-hint.svg`}:{}),bg:PA,blocks:[{img:`images/${n}.jpg`,overlay:`svg/${n}.svg`}]}));};
const hint=(c)=>M.hintTap(690,250,c);
// ---------- 首屏：蓝底大字；轨道从“0”站出发
{const h=1600;let b='';
 b+=blk(0,0,W,720,B)+pad(468,-200,460,Y)+seat(0,580,300,140,R)+TX(40,604,240,26,'沉浸式',{f:HEI,c:PA,wt:600,ls:6})+num(40,644,60,'3 小时',PA).replace("'Futura',sans-serif","'Futura','PingFang SC',sans-serif");
 b+=TX(40,40,560,26,'中国传媒大学 AIGC 创意社<br>× 快手可灵 AI × ICAN',{f:HEI,c:'#fff',wt:600,lh:1.45});
 b+=num(28,140,330,'AI',PA)+h1(40,430,120,'工作坊',PA);
 b+=TX(330,600,300,26,'WORKSHOP',{f:FUT,c:'#fff',wt:700,ls:6})+TX(330,640,300,24,'快手动画次世代',{f:HEI,c:'#fff',wt:600,ls:4});
 b+=rail(800,h)+stop(800,'0',R,PA);
 b+=photo(P2,X0,850,CW,450,{frame:'border',c:'#fff',t:12,focus:[.55,.45],r:-1});
 b+=num(X0,1360,170,'0',R)+num(X0+120,1378,130,'→',K)+num(X0+260,1360,170,'1',B);
 b+=body(X0,1520,CW,'从零到一，落地一件专属 AIGC 成品。',K,30);
 out('hero',h,PA,b,'');pan('hero');}
// ---------- 封条：色块 + 轨道站点 + 动词 + 一件坐墩
function cover(i,c,ink,verb,title,shape){let b=blk(0,0,W,C,c)+rail(0,C,ink===PA?PA:K)+stop(C/2,i,ink===PA?PA:K,c,c)+shape;
 b+=h1(X0+10,56,170,verb,ink)+TX(X0+210,120,330,28,title,{f:HEI,c:ink,wt:600,ls:2,lh:1.5});return b;}
// ---------- 01 坐
{const h=1500;let b=cover(1,R,PA,'坐','先挑一个<br>颜色坐下',pad(560,70,160,Y));
 b+=rail(C,h);
 b+=photo(P1,X0,C+40,CW,450,{focus:[.5,.45]});
 const span=(t,c)=>`<span style="color:${c};-webkit-text-stroke-color:${c}">${t}</span>`;
 b+=h1(X0,C+530,70,`${span('红的',R)}、${span('黄的',Y)}、${span('蓝的',B)}`,K)+body(X0,C+630,CW,'坐墩随便挑，地上也行。',K);
 b+=cue(X0,C+720,'点一下坐墩，让它们归位 ↓',R);
 const sx=i=>X0+i*152;b+=blk(RX,1390,X0+CW-RX,14,K)+[0,1,2,3].map(i=>blk(sx(i),1270,130,110,'transparent',`border:4px dashed ${K}55;border-radius:16px`)).join('');
 const ov=[R,Y,B,T].map((c,i)=>M.flyTo(sx(i),1110-(i%2)*40,`<rect width="130" height="110" rx="18" fill="${c}"/><rect y="80" width="130" height="30" rx="12" fill="#000" opacity=".14"/>`,[-10,-10,150,130],[0,160+(i%2)*40],{arc:60})).join('');
 out('01',h,PA,b,ov);pan('01',1,hint(PA));}
// ---------- 02 听
{const h=1380;let b=cover(2,B,PA,'听','大屏上的<br>那件事',seat(560,80,150,150,Y));
 b+=blk(0,C,W,h-C,B)+rail(C,h,PA);
 const px=X0,py=C+50,pw=CW,ph=440;b+=photo(P3,px,py,pw,ph,{frame:'border',c:PA,t:12,focus:[.5,.45],r:1});
 b+=h1(X0,C+560,84,'抬头，看大屏',PA)+body(X0,C+680,CW-40,'屏幕上写着今天的主题：<br>快手动画次世代 · AI 工作坊。',PA);
 b+=cue(X0,C+830,'点照片，看看大家在看什么',Y);
 const sp=M.spotlight(M.n(pw*.62),M.n(ph*.36),74,[pw+24,ph+24],'快手动画次世代 · AI 工作坊',{fs:26,o:.8});
 out('02',h,B,b,`<svg x="${px}" y="${py}" width="${pw+24}" height="${ph+24}" viewBox="0 0 ${pw+24} ${ph+24}" overflow="hidden">${sp}</svg>`);pan('02',1,hint(PA));}
// ---------- 03 做：轨道在这里拐出一条横线，就是这 3 小时
{const h=1560;let b=cover(3,Y,K,'做','三个小时，<br>一步一步',seat(560,70,160,160,R));
 b+=rail(C,1330)+rail(1342,h);
 b+=photo(P4,X0,C+40,CW,470,{frame:'arch',focus:[.5,.6]});
 b+=h1(X0,C+560,92,'3 小时',K)+body(X0,C+680,CW,'从一个想法，到一件成品。',K);
 b+=cue(X0,C+760,'在“我”上连点三下，陪它走完 3 小时 ↓',B);
 const st=['开场','上手','创作','成品'],TY=1336,xs=st.map((_,i)=>160+i*175);
 b+=blk(RX,TY-6,xs[3]-RX,12,K)+st.map((s,i)=>blk(xs[i]-32,TY-32,64,64,[R,Y,B,T][i],'border-radius:'+(i%2?'50%':'12px'))+TX(xs[i]-90,TY+52,180,32,s,{f:HEI,c:K,wt:600,a:'center'})).join('');
 b+=TX(xs[0]-90,TY+100,180,22,'0 h',{f:FUT,c:K,a:'center',wt:600})+TX(xs[3]-90,TY+100,180,22,'3 h',{f:FUT,c:K,a:'center',wt:600});
 const tok=`<g transform="translate(${xs[0]} ${TY-84})"><rect x="-50" y="-40" width="100" height="76" rx="14" fill="${K}"/><text y="12" font-size="36" font-weight="bold" fill="#fff" text-anchor="middle">我</text><path d="M-12 36h24l-12 14z" fill="${K}"/></g>`;
 out('03',h,PA,b,M.stepper(tok,3,[175,0],[0,1180,750,260]));pan('03',1,hint(K));}
// ---------- 04 看
{const h=1300;let b=cover(4,T,PA,'看','一张长满<br>苔藓的桌子',pad(560,70,160,PA+'55'));
 b+=blk(0,C,W,h-C,T)+rail(C,h,K);
 b+=photo(P5,X0,C+50,CW,460,{frame:'border',c:'#fff',t:0,focus:[.6,.55]});
 b+=h1(X0,C+560,84,'现场的一角',PA)+body(X0,C+670,CW,'苔藓、白色钢琴、天使像，<br>还有一排小甜点。',PA);
 b+=cue(X0,C+800,'点一下百叶，看清这张桌子',Y);
 out('04',h,T,b,M.blinds(X0,C+50,CW,460,8,K));pan('04',1,hint(PA));}
// ---------- 答题
{const h=1460;let b=blk(0,0,W,h,Y)+rail(0,h,K)+stop(120,'?',K,Y,Y);
 b+=TX(X0,60,400,22,'QUIZ',{f:FUT,c:K,wt:700,ls:6})+h1(X0,92,104,'考考你',K)+body(X0,230,CW,'每题点一个答案，点了就揭晓。',K);
 const Q=[['可灵 AI 是哪家公司推出的？',[['A　快手',1,'对，可灵是快手推出的 AI 视频工具'],['B　百度',0,'不对，再想想'],['C　腾讯',0,'不对，再想想']]],
          ['AIGC 里的“G”是什么意思？',[['A　Graphic 图形',0,'不对'],['B　Generated 生成',1,'对，AI 生成的内容'],['C　Game 游戏',0,'不对']]]];
 let ov='';Q.forEach(([q,os],k)=>{const y0=340+k*530;b+=num(X0,y0,84,'0'+(k+1),K)+h1(X0+118,y0+18,34,q,K);
  os.forEach(([lab,ok,note],i)=>{const y=y0+110+i*118;b+=blk(X0,y,CW,96,'#fff',`border:4px solid ${K};border-radius:48px;box-shadow:6px 6px 0 ${K}`)+TX(X0+40,y+26,CW-60,36,lab,{f:HEI,c:K,wt:600});
   ov+=M.appear(X0,y,`<rect width="${CW}" height="96" rx="48" fill="${ok?T:R}" stroke="${K}" stroke-width="4"/><text x="36" y="60" font-size="30" font-weight="bold" fill="#fff">${ok?'✓':'✗'}　${note}</text>`,[0,0,CW,96],{from:1.05,d:.3});});});
 out('quiz',h,Y,b,ov);pan('quiz');}
// ---------- 结尾：轨道到站“1”；二维码位置等用户提供
{const h=1380;let b=blk(0,0,W,h,K)+rail(0,200,PA)+stop(200,'1',B,PA,K);
 b+=h1(X0,60,72,'从 0 到 1',PA)+body(X0,150,CW,'点一下，翻过来。',Y);
 b+=TX(X0,880,CW,24,'主办 · 合作',{f:HEI,c:'#9a9a9a',wt:600,ls:3})+TX(X0,920,CW,30,'中国传媒大学 AIGC 创意社<br>快手可灵 AI　·　ICAN',{f:HEI,c:PA,wt:600,lh:1.7});
 b+=blk(X0,1070,220,220,'transparent',`border:4px dashed ${PA}88;border-radius:12px`)+TX(X0,1150,220,24,'二维码<br>待提供',{f:HEI,c:'#9a9a9a',a:'center',lh:1.5})+body(X0+250,1130,CW-250,'下一期见。',PA,34);
 const card=(c,t)=>`<rect width="420" height="520" rx="28" fill="${c}"/><text x="210" y="380" font-size="380" font-weight="bold" fill="#fff" text-anchor="middle" font-family="Futura, sans-serif">${t}</text>`;
 out('end',h,K,b,M.flip(X0+80,270,420,520,card(R,'0'),card(B,'1')));pan('end');}
// ---------- 封面
fs.writeFileSync('art/cover.html',page(900,383,B,pad(580,-170,520,Y)+seat(0,300,330,83,R)+num(30,40,230,'AI',PA)+h1(260,90,96,'工作坊',PA)+TX(262,220,560,26,'3 小时 · 从零到一',{f:HEI,c:'#fff',wt:600,ls:3})+photo(P2,600,150,260,190,{frame:'border',c:'#fff',t:8,focus:[.55,.45],r:4}),{paper:'none'}));
fs.writeFileSync('art/square.html',page(500,500,B,pad(250,-120,380,Y)+seat(0,400,240,100,R)+num(30,60,220,'AI',PA)+h1(34,290,96,'工作坊',PA),{paper:'none'}));
