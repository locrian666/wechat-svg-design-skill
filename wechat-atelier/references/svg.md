# 公众号内联 SVG

## 目录
1 依据 · 2 硬限制 · 3 点击的原理 · 4 可组合的招式 · 5 设计 · 6 自检

## 1 依据
微信没有我们能读到的公开完整 SVG 白名单。下面的规则取自社区实践并故意偏保守，微信也可能改。官方文档只明确了：正文 JS 会被去除，外链图片会被过滤。用户真机反馈与本文冲突时，以真机为准。

**已在线上文章观察到的写法**（2026-11，一篇已发布推文的 DOM；说明能存活，不等于各端都好用）：
- 整篇 svg 内 0 个 id；标签只有 svg、rect、animate、foreignObject。
- `begin="click + 0.01s"` 的延迟，width 与 opacity 动画，`restart="never"`。
- `pointer-events:none` 在外层、`pointer-events:auto` 在透明热区 rect，可让装饰层不挡点击。
- foreignObject 内 svg 用 `background-image:url(mmbiz 地址)` 放位图。
- 展开：封面 svg 点击后 opacity→0，同时 width 从 100% 拉到 N%，靠 viewBox 比例把高度撑开，后文随之下移。N = 100 × 内容高 ÷ 封面高（同一显示宽度下）。

**用户真机确认过的写法**（2026-11-29，用户反馈“能点，正常”；未说明机型）：
- 内联 svg 经预览页“复制全文”粘贴进编辑器，手机上点击可用。
- 6 层 g 叠放，每层直接挂 `animateTransform translate`，`begin="click"` + spline + freeze + `restart="never"`，逐张滑走。
- `repeatCount="indefinite"` 的旋转，顶层装饰 `pointer-events="none"`。
- 单个 svg 约 11,000 字符可用；8000 只是提醒线。

**真机确认过的整篇长图**（2026-12，iPhone 微信预览）：
- 预览页“复制全文”→公众号编辑器粘贴→手机预览，7 张内联 base64 长图（每张 <400KB，合计约 2.1MB）被编辑器转存，正文 HTML 约 30k 字符可保存。
- 折叠（width 拉伸法，SVG 必须 `max-width:none !important`）、点击位移 `restart="never"`、5 层嵌套步进（每层热区 width→0 让位）、`stroke-width` 动画做光圈、`begin="click + 0.1s"` 热区让位，均可用。
- 嵌套 svg `overflow="hidden"` 裁切点击层可用。

**电脑浏览器实测的点击机制**（2026-12-02，动作样张 37 个热区）：动画只在“它所在的元素或其后代”被点时触发；兄弟元素上的不会。可行绕法：嵌套、对父组做可继承属性动画（stroke-width、stroke-dashoffset、stroke、fill）、透明组本身当热区。详见 motions.md。

## 2 硬限制（build 会查）
- **真机确认过（2026-12）**：animate、set、animateTransform、animateMotion（含 keyPoints/spline）、stroke-dashoffset 描线、`click + 1.9s` 这类延迟都能用。折叠撑开的 SVG 必须 `max-width:none !important`，不带 !important 点了不展开；带上后放大 14 倍（12000 高）也能展开。
- 不用 `id` `class` `<style>` `<script>` `on*`：会被删或改写。
- 因此凡靠 id 引用的都没有：渐变、滤镜、mask、clipPath、`<use>`、`<defs>`、`begin="x.click"`。
- 只用：svg g path rect circle ellipse line polyline polygon text tspan animate set animateTransform animateMotion；foreignObject 慎用。
- 位图 `<image>` 只能用微信图床（mmbiz.qpic.cn）地址。用户没提供就全用矢量，内联 base64 不会被编辑器转存。
- `<svg>` 写 viewBox 和 `width="100%"`，文字用 `font-family="sans-serif"`，宽 750 的画布里正文字 ≥30。
- 动画只动：x y width height opacity visibility fill stroke stroke-width stroke-dashoffset stroke-dasharray d points cx cy r rx ry x1 y1 x2 y2，以及 transform。

失去的质感这样补：多层半透明同心圆代替渐变光晕；密集细线/点阵代替纹理；嵌套 `<svg x y width height overflow="hidden">` 代替 clipPath；同色系多边形分面代替 3D 明暗。

## 3 点击的原理
`<animate begin="click">` 监听的是**它的父元素**。点击会冒泡，所以点中 g 内任意子元素，直接挂在这个 g（及其祖先 g）上的 click 动画都会启动；兄弟元素和后代上的不会启动。没有 id，就不能“点 A 让 B 动”。一切招式都是绕这一条：

> 想让谁动，谁就必须是被点中那一块的父或祖先。

其他要点：
- `fill="freeze"` 保持末态；`restart="never"` 防二次触发。
- `opacity=0` 的元素**仍会接住点击**，要同时移出画布或 `visibility="hidden"`，下层才点得到。
- 热区用 `<rect fill="#000" opacity="0">`，`fill="none"` 点不到。热区 ≥88×88（750 画布）。
- `begin="click+0.4s"` 做错峰。`calcMode="spline"` 配 `keyTimes` `keySplines`，段数要对上。
- transform 缩放/旋转以 (0,0) 为心：外层 `<g transform="translate(cx,cy)">`，内层动画。
- 循环动画用 `begin="0s" repeatCount="indefinite"`，数量克制，旧手机会卡。

## 4 可组合的招式

**揭幕**：下层放结果（自身循环动画），上层点击后滑走。
```svg
<g><!-- 结果 --></g>
<g>
  <rect width="750" height="600" fill="#111"/><text x="375" y="300">点一下</text>
  <animateTransform attributeName="transform" type="translate" begin="click" dur="0.8s"
    values="0 0;0 -700" calcMode="spline" keyTimes="0;1" keySplines=".7 0 .2 1" fill="freeze" restart="never"/>
</g>
```
**步进**：N 层揭幕倒序叠放（第 1 步写在最后）。每点一次露出下一步。

**嵌套联动**：一次点击要多个东西各动各的。把它们写成祖孙链：`<g A><g B><rect 热区/></g></g>`，A、B 各挂自己的动画。子会继承父的位移，需反向抵消；用 opacity、visibility 则注意父会盖住子。

**延迟落幕**：上层点击后先原地演（缩放、变色，0–1s），`begin="click+1s"` 再移走。

**碎裂**：画面切成若干块，每块自己是可点的 g，读者逐块点开（擦雾、拼图、刮卡）。

**生长**：`stroke-dasharray` 等于路径长度，`stroke-dashoffset` 由长到 0，适合描线、写字、波形。

**展开**：用上面观察到的 width 拉伸法，不要动 height。

**换碟**：装饰（唱臂、边框）放最上层并加 `pointer-events="none"`，可点的卡片在它下面一张张滑走。

## 5 设计
- 首帧就是海报：不点也完整、有信息、看得出能点。“点一下”旁放脉冲圆环。
- 2–4 次点击为宜，每次都带来新信息或明确变化，每次反馈 0.3–1.2s。
- 必读信息不要只藏在交互里，正文里也要有，交互失灵时文章仍成立。
- 末态要值得截图。

## 6 自检
build 无 ERROR；probe 每步截图都不同；`prefers` 深色模式下仍可读（自带实底色，不依赖页面白底）；单个 SVG 尽量 <8000 字符。
