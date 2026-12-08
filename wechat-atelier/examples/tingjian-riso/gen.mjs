import fs from 'node:fs'; import * as R from '../../kits/riso.mjs'; import * as M from '../../kits/motion.mjs';
const {sheet,halftone,t,para,vert,rings,SERIF,LAT}=R, W=750, P='#F3EDDF', r='#FF4B36', b='#1B3CB4', y='#FFC21F', N='#12225f';
const inks={y,r,b}; const mk=(h,seed)=>sheet(W,h,{paper:P,inks,seed});
const out=(n,h,s,ov)=>{fs.writeFileSync(`art/${n}.html`,s.html());fs.writeFileSync(`art/${n}.h`,String(h));if(ov)fs.writeFileSync(`svg/${n}.svg`,M.svg(h,ov));};
const pan=(n,cover,hint)=>{if(hint)fs.writeFileSync(`svg/${n}-hint.svg`,hint);fs.writeFileSync(`panels/${n}.json`,JSON.stringify({...(cover?{cover,dur:1.5}:{}),...(hint?{hint:`svg/${n}-hint.svg`}:{}),bg:P,blocks:[{img:`images/${n}.jpg`,overlay:`svg/${n}.svg`}]}));};
const rect=(x,Y,w,h,f='')=>`<rect x="${x}" y="${Y}" width="${w}" height="${h}" ${f?`fill="${f}"`:''}/>`;
const BIG=(x,Y,s,c,o={})=>t(x,Y,s,c,{f:SERIF,w:900,bold:s*.022,...o});
// ---- 首屏：两个巨字叠印在声源上
{const h=1500,s=mk(h,5),cx=430,cy=690;
 s.ink('r',halftone(0,0,W,1264,(x,Y)=>{const d=Math.hypot(x-cx,Y-cy);if(Y<118||(x>682&&Y>520&&Y<940))return 0;return d<330?1.2:d<345?0:Math.max(0,(.62+.5*Math.sin(d/21))*(1-d/880))},{g:11,ang:18}));
 s.ink('r',`<circle cx="${cx}" cy="${cy}" r="318"/>`);
 s.ink('y',`<circle cx="165" cy="1010" r="214"/>`);
 s.ink('b',BIG(6,690,500,'听')+BIG(262,1180,500,'见'));
 s.ink('b',t(44,82,26,'HOW A SOUND GETS IN',{f:LAT,w:500,ls:3})+t(706,82,26,'№ 01',{f:LAT,w:500,a:'end'})+rect(44,106,662,5));
 s.ink('b',vert(704,560,30,'一个声音怎么走进你',{lh:1.3}));
 s.ink('b',rect(44,1268,662,5)+para(44,1344,36,['从一根弦到一根毛，','全程不过几厘米的耳朵里，','它换了四种走法。'],{w:600,lh:1.5}));
 s.ink('r',`<path d="M640 1372v70M606 1410l34 36 34-36" fill="none" stroke="INK" stroke-width="9"/>`);
 out('hero',h,s,M.rings(cx,cy,60,318,4,4.8,P,5)+`<circle cx="${cx}" cy="${cy}" r="30" fill="${P}">${M.anim('r',[30,42,30],1.2)}</circle>`);pan('hero');}
// ---- 折叠封条：满版色块 + 裁切巨字
const C=330;
function cover(s,k,ch,num,line,en,x){const tx=x<375?410:44;
 return {bg:rect(0,0,W,C),ch:BIG(x,372,460,ch,{fill:P,a:'middle'}),tx:t(tx,82,26,num+' / 4',{f:LAT,w:500,fill:P,ls:2})+line.map((l,i)=>t(tx,190+i*60,42,l,{fill:P,w:600})).join('')+t(tx,120,22,en,{f:LAT,w:500,fill:P,ls:3})};}
const clipTop=q=>`<svg x="0" y="0" width="${W}" height="${C}" viewBox="0 0 ${W} ${C}" overflow="hidden">${q}</svg>`;
const hintDot=(x,Y,c)=>M.rings(x,Y,10,46,2,2,c,4)+`<circle cx="${x}" cy="${Y}" r="10" fill="${c}"/>`;
// ---- 1 动
{const h=1760,s=mk(h,11),c=cover(s,'r','动','1',['先有东西','在动'],'VIBRATE',190);
 s.ink('r',c.bg);s.over(clipTop(c.ch+c.tx));
 s.ink('b',para(44,430,38,['拨一根弦，它会来回摆。','摆得越快，音越高。'],{w:600}));
 s.ink('y',rect(0,560,W,760));
 s.ink('r',halftone(0,560,W,760,(x,Y)=>Math.max(0,.95-Math.hypot(x-375,(Y-940))/430),{g:13,ang:30}));
 s.ink('b',rect(0,560,46,760)+rect(704,560,46,760)+`<circle cx="375" cy="940" r="148"/>`);
 s.ink('b',rect(215,586,320,72));s.over(t(375,633,30,'拨这五根弦',{a:'middle',w:600,fill:P}));
 s.ink('b',BIG(40,1512,170,'440',{f:LAT,w:700,bold:4})+t(392,1440,32,'次 / 秒',{w:600})+t(392,1500,32,'标准音 A 的振动速度',{w:600}));
 s.ink('b',para(44,1620,34,['但弦离你还有几米远。','它的动，得找个东西带过来。'])); s.ink('r',rect(44,1548,662,8));
 out('01',h,s,[720,830,940,1050,1160].map((Y,i)=>M.string(46,Y,658,[52,46,40,36,30][i],[30,26,22,20,18][i],i==2?r:P)).join(''));pan('01',C,hintDot(650,284,P));}
// ---- 2 挤
{const h=1780,s=mk(h,21),c=cover(s,'b','挤','2',['空气','一个挤一个'],'COMPRESS',560);
 s.ink('b',c.bg);s.over(clipTop(c.ch+c.tx));
 s.ink('b',rect(0,C+16,W,h-C-16));s.ink('r',halftone(0,1260,W,h-1260,(x,Y)=>(Y-1260)/520*.5,{g:13,ang:25}));
 s.ink('r',`<circle cx="0" cy="850" r="240"/>`);
 s.over(t(44,478,34,'空气并没有从弦那里飞过来。',{fill:P})+t(44,532,34,'每个粒子只在原地前后晃。',{fill:P}));
 s.over(`<rect x="44" y="1196" width="662" height="64" rx="32" fill="${y}"/>`+t(375,1239,30,'点一下点阵，盯住黄色那一个',{a:'middle',fill:N}));
 s.over(t(-16,1592,390,'343',{f:LAT,w:700,fill:P,ls:-10})+t(44,1650,32,'米 / 秒，20℃ 空气里的声速',{fill:P})+para(44,1712,34,['跑过来的不是空气，是“挤一下”这个动作。'],{fill:y,w:600}));
 const gx=34,cols=20,d=2.6,k=11;
 const others=M.wave(60,640,cols,12,gx,44,9,20,d);
 const one=`<g transform="translate(${60+k*gx} ${640+6*44})" pointer-events="none"><circle r="17" fill="${y}"><animateTransform attributeName="transform" type="translate" values="-20 0;20 0;-20 0" dur="${d}s" begin="${M.n(-(cols-k)*d/9)}s" calcMode="spline" keyTimes="0;.5;1" keySplines=".37 0 .63 1;.37 0 .63 1" repeatCount="indefinite"/></circle></g>`;
 out('02',h,s,`<g stroke="${P}" style="pointer-events:auto">${others}<rect x="0" y="590" width="750" height="590" opacity="0" stroke="none"/><animate attributeName="stroke" values="${P};#34509f" dur=".8s" begin="click" fill="freeze"/></g>${one}`);pan('02',C,hintDot(306,88,P));}
// ---- 3 敲
{const h=1800,s=mk(h,31),cv=cover(s,'y','敲','3',['三块骨头','接力'],'KNOCK',190);
 s.ink('y',rect(0,0,W,C));s.ink('b',clipTop(BIG(190,372,460,'敲',{a:'middle'})+t(478,82,26,'3 / 4',{f:LAT,w:500,ls:2})+t(478,120,22,'KNOCK',{f:LAT,w:500,ls:3})+t(478,190,42,'三块骨头')+t(478,250,42,'接力')));
 s.over(para(44,430,40,['鼓膜后面，三块小骨头','首尾相接，把振动往里敲。'],{w:600,fill:P}));
 s.ink('r',rect(0,C,W,h-C)); s.ink('y',halftone(0,C,W,h-C,(x,Y)=>Math.max(0,(Y-C)/(h-C)-.15)*1.1,{g:15,ang:45}));
 s.ink('b',`<path d="M0 620Q150 900 0 1250Z"/>`+`<path d="M750 800Q590 1010 750 1240Z"/>`);
 s.over(t(22,950,30,'鼓',{fill:P})+t(22,990,30,'膜',{fill:P})+t(728,1030,30,'耳',{a:'end',fill:P})+t(728,1070,30,'蜗',{a:'end',fill:P}));
 s.over(t(375,626,30,'点骨头，敲一下',{a:'middle',fill:P}));
 s.ink('b',BIG(26,1600,330,'3',{f:LAT,w:700,bold:4})+t(268,1486,32,'毫米左右',{w:600})+t(268,1546,32,'镫骨，人体最小的骨头',{w:600})+para(44,1680,34,['大鼓膜接小窗口，力被集中，','才推得动耳蜗里的液体。']));
 // 连杆：锤骨 > 砧骨 > 镫骨，嵌套，一次点击依次传递
 const st=`stroke="${N}" stroke-width="7" stroke-linejoin="round"`;
 const stapes=`<g transform="translate(150 170)"><g><path fill-rule="evenodd" fill="${P}" ${st} d="M0 -18L24 -32Q110 -70 150 -78L170 -78V88L150 88Q100 70 24 34L0 20ZM44 -14Q90 -34 136 -40V48Q90 36 44 18Z"/><rect x="-480" y="-400" width="680" height="560" opacity="0"/>${M.tf('translate',['0 0','26 -4','-9 2','5 0','0 0'],.8,{click:1,delay:.24})}</g></g>`;
 const incus=`<g transform="translate(205 20)"><g><path fill="${y}" ${st} d="M-50 -60Q10 -110 70 -70Q128 -86 160 -64Q164 -36 110 -26Q96 20 130 90Q150 130 168 152Q172 188 136 186Q84 150 50 40Q0 60 -40 30Q-66 -10 -50 -60Z"/>${stapes}${M.tf('rotate',['0','-9','5','-2','0'],.8,{click:1,delay:.12})}</g></g>`;
 const mall=`<g transform="translate(118 840) scale(1.1)" style="pointer-events:auto"><g><path fill="${P}" ${st} d="M70 -80Q130 -160 196 -110Q228 -50 180 10Q130 40 110 30Q100 90 60 170Q10 280 -52 300Q-78 296 -70 268Q-10 190 20 110Q34 60 40 30L0 10Q-10 -10 10 -20L54 -24Q44 -50 70 -80Z"/>${incus}${M.tf('rotate',['0','11','-6','3','0'],.8,{click:1})}</g></g>`;
 const lab=(x,Y,s)=>`<text x="${x}" y="${Y}" font-size="34" font-weight="bold" fill="${N}" text-anchor="middle">${s}</text>`;
 out('03',h,s,mall+`<g pointer-events="none">${lab(258,789,'锤骨')}${lab(396,838,'砧骨')}${lab(552,1190,'镫骨')}</g>`);pan('03',C,hintDot(650,284,N));}
// ---- 4 卷
{const h=1840,s=mk(h,41),c=cover(s,'b','卷','4',['每个音高','有自己的座位'],'UNROLL',590);
 s.ink('r',rect(0,0,W,C));s.ink('b',halftone(0,0,W,C,(x,Y)=>(1-x/W)*.8,{g:12,ang:15}));
 s.over(clipTop(c.ch+c.tx));
 s.ink('b',para(44,430,38,['耳蜗卷了两圈半多。','入口管高音，越往里，音越低。'],{w:600}));
 const cx=375,cy=930,pts=[],turn=2.6;for(let i=0;i<=150;i++){const q=i/150,a=Math.PI+q*turn*2*Math.PI,R0=300*(1-q)**.82+26*q;pts.push([cx+Math.cos(a)*R0,cy+Math.sin(a)*R0]);}
 const L=pts.slice(1).reduce((z,p,i)=>z+Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1]),0),d='M'+pts.map(p=>p.map(v=>Math.round(v)).join(' ')).join('L');
 s.ink('y',`<circle cx="${cx}" cy="${cy}" r="372"/>`);
 s.ink('b',halftone(0,550,W,760,(x,Y)=>{const q=Math.hypot(x-cx,Y-cy);return q<372?.5*(1-q/372)+.08:0},{g:11,ang:40}));
 s.ink('b',`<path d="${d}" fill="none" stroke="INK" stroke-width="78" stroke-linecap="round"/>`);
 s.over(`<path d="${d}" fill="none" stroke="${P}" stroke-width="4" stroke-dasharray="4 14"/>`);
 s.ink('r',rect(44,548,340,64));s.over(t(64,591,30,'点一下，让声音走一遍',{fill:P})); s.ink('b',t(24,1318,40,'20000 Hz',{f:LAT,w:600})+t(24,1362,28,'入口 · 最高音')+t(726,1318,40,'20 Hz',{f:LAT,w:600,a:'end'})+t(726,1362,28,'中心 · 最低音',{a:'end'}));
 s.ink('r',rect(44,1420,662,8)); s.ink('b',para(44,1512,36,['声音进来，在不同位置','激起最大的起伏。','低音走到最里面，高音早早停下。'],{w:600}));
 s.ink('b',para(44,1718,32,['大脑看哪里在动，','就知道你听到的是什么音。']));
 out('04',h,s,M.draw(d,L,r,44,3.4,[20,560,710,720]));pan('04',C,hintDot(306,88,P));}
// ---- 尾：按倒一根，不再站起来
{const h=1640,s=sheet(W,h,{paper:P,inks:{r,b},seed:51});
 s.ink('b',rect(0,0,W,h));s.ink('r',halftone(0,620,W,560,(x,Y)=>(Y-620)/560*.85,{g:13,ang:20}));
 s.over(BIG(40,250,150,'最后一站，',{fill:P,bold:2}).replace('font-size="150"','font-size="120"')+BIG(40,400,120,'是一排毛。',{fill:P,bold:2}));
 s.over(para(44,490,34,['耳蜗里的毛细胞，把振动变成电信号。','试着按倒一根。'],{fill:P}));
 s.over(`<rect x="0" y="1100" width="750" height="80" fill="${r}"/>`);
 s.over(BIG(44,1300,62,'它不会再站起来。',{fill:y,bold:1})+para(44,1372,32,['人的毛细胞坏了，无法再生。','世卫组织建议：成年人听 80 分贝的声音，','每周别超过 40 小时。'],{fill:P}));
 s.over(t(44,1580,22,'声速、听骨、频率数据为常用近似值 · 安全聆听：WHO',{fill:'#aab6e6',w:400}));
 const hair=(x,i)=>M.tap(x,1104,`<path d="M-22 0Q-30 -${200+i%3*46} 0 -${330+i%3*50}Q30 -${200+i%3*46} 22 0Z" fill="${i%2?y:P}"/>`,[-46,-400,92,400],M.tf('rotate',['0',i<4?'-76':'76',i<4?'-66':'66',i<4?'-72':'72'],1,{click:1,once:1,keys:[0,.55,.75,1]})+M.anim('opacity',[1,.75],1,{click:1,once:1}));
 out('end',h,s,[0,1,2,3,4,5,6].map(i=>`<g><g>${hair(90+i*95,i)}</g>${M.tf('translate',['0 0',`${i%2?3:-3} 0`,'0 0'],2+i*.2)}</g>`).join(''));pan('end');}
// ---- 封面
{const s=sheet(900,383,{paper:P,inks,seed:5});s.ink('r',halftone(0,0,900,383,(x,Y)=>{const d=Math.hypot(x-640,Y-190);return d<150?1.2:Math.max(0,(.6+.5*Math.sin(d/16))*(1-d/620))},{g:9})+'<circle cx="640" cy="190" r="150"/>');s.ink('y','<circle cx="420" cy="300" r="120"/>');s.ink('b',BIG(300,322,330,'听')+BIG(560,322,330,'见')+t(40,70,20,'HOW A SOUND GETS IN',{f:LAT,w:500,ls:2})+para(40,230,44,['一个声音','怎么走进你'],{w:600,lh:1.35}));fs.writeFileSync('art/cover.html',s.html());
 const q=sheet(500,500,{paper:P,inks,seed:5});q.ink('r','<circle cx="300" cy="230" r="200"/>');q.ink('y','<circle cx="120" cy="390" r="110"/>');q.ink('b',BIG(-4,270,290,'听')+BIG(206,476,290,'见'));fs.writeFileSync('art/square.html',q.html());}
