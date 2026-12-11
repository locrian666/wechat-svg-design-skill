# 风格库

先读素材档案（`scripts/analyze.mjs` 的输出与总览图），再到这里挑。每种风格写明它**需要什么样的图**：图不合适时，风格就不合适，哪怕内容题材对得上。样张在仓库外的 `风格样张/`，看一眼比读描述快。

风格不是模板，而是几个维度的组合：**配色 · 字 · 质感 · 照片处理 · 骨架 · 动效脾气**。可以从这里起步，只换其中一两维，造出这一篇自己的变体；也可以全新组合。

## 怎么挑
1. 说出默认选择（“讲古建就用水墨”），再问：素材里有什么只属于这篇的东西？
2. 照片决定上限：看总览图的明暗、冷暖、细节密度、安静区。暗调冷色的图硬套暖色风格，会脏。
3. 三个候选各写一句“为什么只属于这篇”，说不出就划掉。
4. 照片少（0–2 张）时，选靠字和图形撑住的风格；照片多且好时，选让照片全幅出血的风格。

## 目录

| 风格 | 适合内容 | 需要的图 | 配色 | 字 | 质感与照片处理 | 动效脾气 |
|---|---|---|---|---|---|---|
| 纸雕 | 故事、成长、自然、节气 | 不需要照片；有照片放进挖洞窗口 | 一组同色系渐深 5–6 色 | 宋体超黑 + 苹方 | 层层投影；`moon/round/arch` 窗口 | 沉、滑 |
| 孔版 | 知识、科普、音乐、活动 | 不需要；有照片用 `halftone` 网点化 | 纸色 + 2–3 专色叠印 | 宋体巨字 + 几何西文 | 网点、错版、颗粒 | 弹、脆 |
| 版面巨字 | 观点、数据、宣言、没有图的稿 | 不需要 | 黑白 + 一个强调色 | 巨字切片 + 栅格 | 无质感或细颗粒 | 利落 |
| 拼贴 | 人物纪实、活动回顾、多照片 | 多张真实照片（越生活越好） | 纸色 + 品牌色 | 做旧宋体 + 手写 | 撕纸、拍立得、胶带 `deckle/polaroid/tape` | 晃、贴 |
| 杂志大片 | 人物专访、城市、品牌、摄影 | 1 张极好的主图（细节丰富、有安静区可压字） | 取自主图 + 白 | Didot/宋体大标题、首字下沉、页眉页码 | 照片全幅出血 `bleed`，克制 | 慢、稳 |
| 古风·文人 | 传统文化、书法、茶、文人故事 | 素雅的图；彩图转 `ink` 水墨 | 宣纸色 + 墨 + 一点朱 | 行楷/楷体竖排 | 宣纸纹 `paper:'rice'`、远山、印章、飞白、月窗 `moon`、扇面 `fan` | 晕、缓 |
| 古风·宫廷 | 文物、节庆、非遗、华丽题材 | 主体清晰的器物/人物 | 朱红 + 金 + 青绿 | 隶书/魏碑大字 | 回纹边、圆光、阴阳文印 | 庄、定 |
| 胶片电影 | 回忆、旅行、幕后、短片 | 有人物和光的场景，暗调冷色也行 | 近黑 + 胶片暖橙 | 宋体字距拉开、等宽场记 | `film/noir` 调色、`letterbox` 字幕、齿孔条 `film`、时间码 | 剪、切 |
| 档案票据 | 历史、工作日志、清单、地方志 | 老照片或可做旧的照片 | 牛皮纸 + 墨 + 印泥红/蓝 | 打字机字 + 宋体 | `faded/sepia` + `corners`、票据、吊牌、橡皮章、涂黑 | 盖、翻 |
| 摩登 | 都市、品牌史、夜生活、1930 上海 | 主体居中、明暗对比强的图 | 墨绿/黑 + 金 | Didot + 宋体超宽字距 | 拱窗 `arch` + `duotone` 黑金、放射线、阶梯框 | 开、亮 |
| 西海岸 | 旅行、户外、夏天、轻松生活 | 明亮、饱和、天空多的图 | 70 年代日落五色 | Futura 波浪字 + 圆体 | `pop` 调色、白边照片、彩虹拱、棕榈 | 摇、飘 |
| 萌系对话 | 拟人故事、科普问答、规定解读、亲子 | 不需要照片；角色用矢量头像 | 奶油底 + 一组柔和糖果色 | 圆体 + 苹方 | `avatar`/`chat` 头像气泡、圆角按钮、贴纸章、爪印路线 | 弹、软 |
| 蓝晒 | 自然观察、科学、植物、标本 | 轮廓清晰、背景干净的图 | 普鲁士蓝 + 白 | 宋体细 + 等宽注释 | `cyanotype` + `deckle`、图版编号、示意线 | 显影、渐现 |

## 照片处理速查（`kits/photo.mjs`）
调色 `tone`：natural · duotone(dark,light) · mono · cyanotype · sepia · film · faded · ink · halftone(ink,cell,ang) · noir · pop
外框 `frame`：bleed · round · moon · arch · fan · deckle · polaroid(note) · border · film(label) · letterbox(sub) · stamp · corners · tape
`focus:[x,y]` 用素材档案的视觉重心，再看图修正。照片里的人和字不要被框、字幕、标题压住。

## 招牌构件（`kits/motifs.mjs`）
东方 seal · brush · mountains · meander；电影 subtitle · slate · timecode；档案 ticket · rubber · tag · redact；摩登 sunburst · decoFrame · chevrons；西海岸 stripes · wavyText · palm；杂志 dropcap · folio；角色 critter（cat/dog/bunny × happy/worry/normal）· avatar · chat；贴纸与分界 sticker · stickerAt（carrot/tissue/tag/postcard/snail/thermo/can/leaf/shield/magnifier/pen/paw）· wash 色晕 · edge 波浪/撕纸边；通用 T（横排）· V（竖排）· breakLines（平均分行）· rule · DEFS（粗糙边滤镜，用 rubber/seal/redact 前放进页面）。
一篇只挑一两件做记忆点。构件堆满就成了模板。

## 字体
系统字体，Mac 上可用：宋体、楷体、行楷、隶变、圆体、苹方；Didot、Bodoni、Futura、Rockwell、American Typewriter 等。`motifs.F` 里有对应的键。

2026-12 在一台 macOS 15 上实测（渲染样张逐个看过）：
| 角色 | 字体（font-family） | `F` 键 | 适合 |
|---|---|---|---|
| 展示 | 报隶 `Baoli SC` | `baoli` | 手绘招牌、活动名、章名，粗、有笔触 |
| 展示 | 宋体 `Songti SC`（900） | `song` | 正式、杂志、新闻 |
| 展示 | 行楷 `Xingkai SC`、隶变 `Libian SC` | `xing` `li` | 古风 |
| 正文/内容 | 宋体、苹方、兰亭黑 `Lantinghei SC` | `song` `hei` `lanting` | 节目名、正文 |
| 标签 | 圆体 `Yuanti SC`、雅痞 `Yuppy SC` | `round` `yuppy` | 社团名、编号、按钮 |
| 手写批注 | 手札体 `Hannotate SC`、翩翩体 `HanziPen SC` | `hand` `pen` | **慎用**：用户评价“太土”。批注优先用英文花体（`Snell Roundhand`，`lettering.SCRIPT`）或小号圆体 |
| 可爱 | 娃娃体 `Wawati SC` | `wawa` | 萌系对话、儿童题材 |
报隶也被评价为“土”：展示字别指望一款现成的“有个性”的中文字体，改用下面的**图形字**。

### 图形字（花体）：`kits/lettering.mjs`
标题、店名、章名、结尾这些“门面字”，用普通字体（宋体 900、Didot、Futura、Snell Roundhand）当骨架，再用图形做出花样。全部画在**位图层**的 `<svg>` 里（浏览器渲染成图片），所以渐变、滤镜、`textPath`、id 都能用；叠层里不行。
| 函数 | 效果 | 用在 |
|---|---|---|
| `block(text,{x,y,size,font,face,side,depth,glow})` | 立体招牌字：渐变字面 + 斜下挤出厚度 + 深色描边 + 高光细线 + 光晕 | 店名、合计数字、徽章字母 |
| `neon(text,{x,y,size,font=SCRIPT,c})` | 霓虹花体：光晕 + 灯管 + 白芯 | “Re:”、“Good night” 这种一两个词 |
| `arc(text,{cx,cy,r,a0,a1})` | 沿圆弧排字 | 徽章外圈、拱形招牌 |
| `ribbon(cx,cy,w,h,{text})` | 飘带（中段 + 折回的尾巴） | 副标题、“今晚上架” |
| `swash(x,y,w,{flip})` | 卷草花饰线 | 标题两侧、结尾一句话两侧 |
| `sparkle(x,y,r)` | 四角星 | 点缀，一屏 3–5 颗 |
| `badge(cx,cy,r)` | 扇贝边圆徽章 + 双圈 | 章节字母、店章 |
| `awning(w,h)` · `bulbPts/bulbsBase/bulbsChase` | 条纹遮阳篷 · 招牌跑马灯（底座进位图，亮灯进叠层） | 首屏店门口、结尾店面 |
中文门面字用 `block`，英文花体用 `neon` 或 SCRIPT 直接写；一篇里霓虹最多两处，立体字一种配色贯穿。

**没装、会悄悄退成别的字**：魏碑 `Weibei SC`、`STXingkai`（样张里变成等宽字）。用之前先渲染一行样张看一眼，退字时 lint 查不出来。字被渲染进图片，读者手机不需要装字体，但**商用/机构号发布前请确认授权**。手机端浮动的 SVG 文字只能用系统默认字体。
