# Muse Theme for TT Tavern

仿 Muse 的 TT 酒馆 / TauriTavern 界面美化扩展（原生扩展，不是通用 CSS 文件）。

- **Muse 式左侧边栏**：品牌 + 搜索 + 新对话 + 分组导航（对话 / 内容 / 设置），底部是用户角色和偏好设置；点导航项，面板以第二列形式在侧栏右侧打开
- 暖纸底、干净无底色的 AI 消息、浅灰圆角用户气泡
- 圆形头像、陶土色发送钮、柔和阴影
- Muse 式轻快动画：新消息淡入上浮、头像弹出、抽屉滑入、按钮缩放、打字三点跳动
- 浅色 / 深色 / 跟随系统，可在扩展设置里切换；动画可关；气泡圆角可调

> 注意：之前在 `workspace/your_files/` 里的 `tt-tavern-muse-theme.json` / `tt-tavern-muse-theme.css` 是通用主题文件，在 iOS TT 酒馆上不生效，已被本扩展取代。请用下面这个扩展方式安装。

## 安装（TT 酒馆 iOS）

1. 打开 TT 酒馆 → **扩展程序**（Extensions）→ **安装扩展**（Install extension）
2. 粘贴仓库地址：
   ```
   https://github.com/ions-bit/tt-tavern-muse-theme
   ```
   点安装，等它拉取完成。
3. 在扩展列表里找到 **Muse Theme for TT Tavern**，打开开关启用。
4. 刷新 / 重进聊天，界面即变为 Muse 风格。

也可以直接导入原生主题（只有颜色、没有动画和设置面板）：
在 TT 酒馆的 **用户设置 → UI 主题 → 导入** 里选择本仓库的 `themes/Muse.json`。

## 布局：Muse 的样子，酒馆的功能一个不少

桌面（宽屏）上，左侧是 Muse 式侧栏，主区是居中的聊天列（最宽 768px），顶栏极简，输入框和聊天列同宽居中。手机 / iPad 的抽屉栏模式下，左上角出现汉堡钮，点开是独立的浮层侧栏（和桌面侧栏同样的导航），面板仍以宿主原生的抽屉形式打开。

| Muse 的元素 | 在酒馆里的位置 | 说明 |
|---|---|---|
| 侧栏顶部品牌 | 侧栏顶部的 “Muse” | 装饰，点击不跳转 |
| 搜索框 | 侧栏顶部搜索框 | 输入过滤侧栏导航；回车打开角色抽屉并聚焦它里面的搜索框 |
| 新对话 | 侧栏 “+ 新对话” 按钮 | 代点酒馆原生的新对话入口，找不到时代走 `/newchat` |
| 对话列表入口 | 侧栏 “对话” 分组 → **角色** | 点开后角色/对话面板以第二列形式在侧栏右侧打开 |
| 预设 / API / 格式化 / 世界书 / 背景 / 扩展 | 侧栏 “内容” 分组 | 全部是酒馆原生抽屉，只是排了顺序，点开同样以第二列打开 |
| 用户角色、偏好设置 | 侧栏底部 | 沉底，和 Muse 的左下角一致 |
| 收起侧栏 | 品牌行右边的 ‹ 按钮 | 侧栏平移出去、留 56px 图标条，左上角出现 › 展开钮；收起状态会记住 |

**没有删掉任何功能**：侧栏里的每一项都是酒馆原生的抽屉开关，面板内容一字未动；近期对话原生在欢迎页里（酒馆自己渲染），本扩展不搬、不重渲染它——Claude Web 是自己重渲染了一份列表，那是几千行 JS 的重构，皮肤不做这个 trade-off。第三方扩展新加的抽屉会排在已知分组之后，照样能点开。

## 设置

扩展启用后，在 **设置 → 扩展设置**（Extensions settings）里找到 **Muse Theme**：

- **主题**：跟随系统 / 浅色 / 深色
- **UI 动画**：开 / 关
- **气泡圆角**：8–28px 滑动调节
- **发送钮颜色**（v1.3.0）：陶土色 / 黑色，默认陶土；黑色用 Muse 墨色 #1e1e1c

也可以在聊天里用斜杠命令（如果当前版本支持）：

```
/muse-theme light
/muse-theme dark
/muse-theme auto
/muse-theme on
/muse-theme off
/muse-theme send black
/muse-theme send terracotta
```

## v1.3.0 改了什么

- **T1 顶栏不再被侧栏盖住**：核查确认 `#top-bar` 与 `#sheld` 是 body 下的平级元素（`#top-bar` 在 `#sheld` 之外），桌面侧栏模式下顶栏同样让位（left/right），收起态跟随 56px 图标条。
- **T2 用户消息头像放右**：`.mes` 是否 flex 本地无法核实，索性自己写死 `display:flex + row-reverse`（Claude Web official-layout 同款）；气泡底色只留 `.mes_block`，头像不再陷进气泡里；`row-reverse` 万一失效，头像只是留在左边，不重叠、不裁剪。
- **T3 收起态开面板不出屏**：侧栏的 transform 会让 holder 成为 fixed 面板的包含块，收起态开面板时 left 按 holder 坐标补偿，不再出屏。
- **T4 手机侧栏浮层核查通过，无改动**：只在抽屉栏模式出现，iPad 是否抽屉栏模式仍需真机确认。
- **T6 发送钮颜色设置**：扩展设置里可切陶土 / 黑色，`--muse-send` token + `data-muse-send` 开关，切换即时生效、刷新后保持（TT 原生 store + localStorage），斜杠命令 `/muse-theme send black|terracotta` 也可用。
- **审计（T5+T7）**：规则里 `!important` 0、`transition: all` 0、过渡只含 transform/opacity/background/border-color；5 处 `display:none` 逐条有据（宿主抽屉栏模式藏 holder、搜索过滤、手机展开钮防重叠、移动端浮层默认态），没有一条藏功能面板；JSON / JS 校验通过，CSS 括号 233/233 平衡。

## v1.2.1 审计补丁（自动审计自动改）

按 code-review（97 万安装）、frontend-design（120 万安装）、mobile-native（iOS 原生感）三套规则审计 v1.2.0，修掉的问题：

- **C1 桌面第二列面板被裁**：侧栏 holder 的 `will-change: transform` 会让它变成 fixed 面板的包含块，面板被定位到侧栏内部并被 `overflow-x: hidden` 裁掉、看不见。已去掉 holder 的 will-change；收起侧栏前先关掉所有打开的面板（收起态的 transform 同样会形成包含块）。
- **C2 消息滚动时反复淡入**：虚拟化反复挂载 `.mes` 节点，重挂载会重播动画。改成 WeakSet 记见过的节点 + 动画跑完（animationend）摘掉 `.muse-animated`，观察器改成 `subtree: true`（有界虚拟化下 `#chat` 的直接子元素是楼层/spacer，不是 `.mes`）。
- **C3 iOS 点输入框页面缩放**：粗指针设备上输入框字号提到 16px（发送框、侧栏搜索、所有 `.text_pole`），绝不禁缩放。
- **C4 悬停在触屏上粘住**：全部 13 组 `:hover` 规则包进 `@media (hover: hover) and (pointer: fine)`；`:focus-within` 显示操作钮不 gate，键盘用户也需要。
- **C5 JS 里的 SmartTheme 还是 v1.0 旧值**：同步成 CSS token（浅色墨 `#121212`、纸 `#f8f8f6`，深色 `#f8f8f6`、夜 `#1f1f1e`，用户/机器人气泡色也补上）；另加 `theme-color` meta 跟随主题走。
- **C6 去掉 UA 嗅探**：iOS 判断改成 `(pointer: coarse)` 能力查询，iPad 伪装 Mac 也不怕。
- **C7 搜索回车会关抽屉**：先看角色抽屉是不是开着，只在没开时才点开关。
- **C8 iPad 抽屉栏模式没侧栏**：浮层侧栏不再限 ≤700px，抽屉栏模式在任何宽度都能出现（该模式只在 iOS 上出现，`html[data-tt-drawer-bar]` 本身就是开关）。
- **C9 图标钮 32px 不够 44px**：发送钮、切换钮、选项钮、收起/关闭钮、输入框两侧图标用透明内边距补到 44px 点击区，视觉保持 32/36px，布局不动；发送钮去了阴影（阴影按 44px 框画会 halo）。
- **C10 控件文字不可选**：`user-select: none` + `-webkit-touch-callout: none` 只给按钮/开关/导航，正文不加（用户要复制内容）。
- **C11 根部禁橡皮筋/下拉刷新**：`html, body { overscroll-behavior: none }`，内层容器仍 `contain`、各自回弹。
- **C12/C13/C14**：手机侧栏克隆图标时去掉重复 id；抽屉标签观察器改成 `subtree: true`；`watchSystemTheme` 格式修正。
- **C15 正文 15px 不改**：低于 16px 基线是有意的 Muse 选择，确认是偏差而非错误。
- **mobile-native 额外**：按钮按压反馈从 180ms 改到 150ms（规范是 100–160ms）；`theme-color` meta 跟随主题走（状态栏颜色与页面顶部一致）；`viewport-fit=cover` 那类 meta 是宿主的，扩展不动。

## v1.2.0 改了什么

- **Muse 式侧栏**：宿主的 `#top-settings-holder` 本来就是左侧栏容器（Claude Web 也是拿它当侧栏的），从图标条加宽成 280px；品牌 + 搜索 + 新对话 + 分组导航 + 底部用户/设置；面板以第二列（360px）在侧栏右侧打开；收起留 56px 图标条，状态会记住。
- **顶栏极简**：56px 高、暖纸底、发丝线下边框，图标变淡；输入框和聊天列同宽居中（768px）。
- **对比度修到 4.5:1 以上**：浅色次要文字 `#6b6963`（5.16:1）、时间 `#6f6e68`（4.81:1）；链接改用深陶土 `#b4552f`（4.61:1，原陶土作文字只有 2.94:1）；发送钮白字在陶土上 3.12:1——那是图标，按图形 3:1 计，通过。
- **动画全部只动 transform / opacity**：侧栏开合 300ms 平移、面板滑入 300ms、消息入场 350ms 一次淡入上浮、悬停 150ms 淡变、按钮按压 150ms（mobile-native：按压反馈 100–160ms）；`transition: all` 和 width/height/margin/padding/top/left 过渡全部清掉，box-shadow 不做动画；不做大面积交错；`will-change` 只给打开中的面板、新消息两个地方（v1.2.1：侧栏 holder 不能加，会裁掉 fixed 面板）。
- **无障碍**：触摸目标 ≥44px、`:focus-visible` 处处可见、图标按钮都有 aria-label、不用 emoji 当图标、横向不溢出、flex 子元素 `min-width: 0`、长文本截断/断词。

## v1.1.0 打磨了什么

- **配色换成 Claude 官方 token**：暖纸底 `#f8f8f6`、墨 `#121212`、陶土 `#d97757`、夜 `#1f1f1e`，来自在真机上验证过的 Claude Web 2.0，不是凭感觉配的。
- **输入框结构修正**：`#send_form` 才是输入框卡片本体（圆角卡片 + 阴影），`#send_textarea` 是里面透明无框的输入区；v1.0.0 错把 textarea 本身当卡片。
- **扁平化**：面板和抽屉只留发丝线、不加阴影，阴影只给输入框和弹窗，更像 Muse。
- **字号跟随酒馆“字体缩放”滑杆**：消息正文用 `1em` 而不是写死 15px。
- **头像钉死 36px 正方形、发丝线描边、无投影**；用户消息头像放右；名字/时间/Token 做成紧凑信息行。
- **思考过程可折叠**：展开后内部滚动，不带走整页。
- **弹窗加固**：圆角 16px、弹窗阴影、内容区自己滚动、按钮区不压缩（修的是头像裁剪弹窗按钮被压出屏幕那类问题）。
- **手机抽屉**：≤700px 时全宽、从左侧滑入、顶部避开 56px 手机顶栏。
- **iOS 点输入框不跳页**：800ms / 15px 内的一次轻点才接管聚焦，长按选字、多指、已聚焦时一律走原生。
- **动画只加给新消息**：虚拟化反复挂载节点时，已有消息不会滚动时反复淡入。
- **规则里零 `!important`**：配色走 `--SmartTheme*` 变量，宿主自己的规则直接采用。

## 设计思路：为什么这样选

这版不是照搬参考仓，也不是照搬 IPA 默认值，有几处是自己判断的：

- **发送钮用陶土色而非黑色**：陶土圆钮是 Claude 最具辨识度的签名，黑色只是“通用聊天 App”。
- **消息正文不用衬线体**：claude.ai 英文衬线很优雅，但中文衬线回落到宋体很难看；保留系统无衬线，只取它的行高 1.72、标题字距这些排版数值。
- **用户气泡保留**：参考仓手机版去掉了全部气泡、改成通栏行，那是它整套重构布局的一部分；我们是“皮肤”不是“重构”，浅灰圆角气泡才是用户一眼认出的聊天感。
- **不抄重型 JS**：键盘手势守卫、流式跟随、设置缩放都是几百行、带真机风险的逻辑；只取最小最安全的一块（点输入框聚焦），其余键盘/滚动交给宿主。
- **不抄万圣节 / Clawd / 背景滤镜那些花活**：我们的定位就是干净的 Muse 主题，多余的东西会毁掉“精细、流畅、美观”。

参考来源：配色 token、输入框结构、抽屉/弹窗/iOS 处理的思路，参考了 [Claude Web 2.0](https://github.com/claudenoshujin/claude-web)（真机验证过的 SillyTavern/TT 扩展）和 TT 酒馆 2.5.1 IPA 自带的 tt-docs；**没有复制它的代码**，实现全部是本仓库自己的。

## 文件结构

| 文件 | 作用 |
|---|---|
| `manifest.json` | 扩展元数据：名称、版本、入口 `index.js`、样式 `style.css` |
| `index.js` | 扩展入口：读/存设置、应用主题、注入设置面板、注册 `/muse-theme` 命令、iOS 输入框点按修复 |
| `style.css` | 全部视觉样式与动画（浅色/深色变量、气泡、头像、输入框、按钮、打字指示器） |
| `themes/Muse.json` | 原生 TT 酒馆主题文件（只有颜色，可直接在 UI 主题里导入） |
| `README.md` | 本文件 |

## 兼容性

- 目标：TauriTavern / TT 酒馆 2.5.1（基于 SillyTavern 1.18+ 前端），iOS 优先。
- 也兼容上游 SillyTavern 的扩展加载方式。
- `index.js` 对 SillyTavern API 做了防御处理：`getContext`、`extension_settings`、`registerSlashCommand` 全部是动态导入 + try/catch，API 不存在时扩展仍以 DOM 模式工作（样式由 `manifest.json` 的 `css` 字段加载，设置存 `localStorage` + TT 原生 `__TAURITAVERN__.api.extension.store`），不会导致酒馆加载失败。
- 选择器来源见 `style.css` 文件头注释：IPA 内 tt-docs 核实的、Claude Web 实测过的、上游 SillyTavern 后备的，分三档标明。
- 无网络请求，不收集、不上传任何数据。

## 常见问题

**装了没效果？**
- 确认扩展开关已打开，并刷新 / 重启 TT 酒馆再看。
- 确认是从本仓库地址安装的，不是之前那个通用 `.json` 主题文件。

**想改颜色？**
- 改 `style.css` 顶部的 `:root` / `:root[data-muse-theme="dark"]` 变量即可，改完在扩展里点更新；`themes/Muse.json` 里的颜色要同步改。

**深色模式怎么开？**
- 扩展设置里选“深色”，或选“跟随系统”后把手机切到深色模式。

## 版本规则

每出一个版本都自动审计、自动纠错改正，不用等用户催：按 ui-ux-pro-max、web-design-guidelines、hallmark、code-review、frontend-design、mobile-native 的检查表自审（token、对比度、44px、焦点可见、只动 transform/opacity、减弱动态、横向不溢出、功能面板不 `display:none`、悬停只给能悬停的设备、输入框 16px、不 UA 嗅探），列出违规、同一版里改掉、重新校验（JSON、JS、CSS 括号、过渡属性白名单）后才算完成。

## 版本

- v1.3.0：顶栏让位修复、用户头像放右、收起态面板定位修复、手机侧栏核查通过、发送钮陶土/黑色设置、双轴审计通过。
- v1.2.1：审计补丁 —— 第二列面板不被裁、悬停只给能悬停的设备、iOS 输入框 16px、iPad 抽屉栏有浮层侧栏、44px 触摸目标、去 UA 嗅探、SmartTheme 同步、消息不再滚动重播。
- v1.2.0：Muse 式侧栏（280px，品牌/搜索/新对话/分组导航/底部用户设置，面板第二列打开，收起留 56px 图标条）+ 顶栏极简 + 对比度修到 4.5:1 + 动画只动 transform/opacity + 无障碍检查表。
- v1.1.0：TT 原生打磨 —— Claude 官方配色、输入框结构修正、扁平化、字体缩放跟随、头像/思考块/弹窗/抽屉/iOS 输入框修复、动画只给新消息。
- v1.0.0：首版，Muse 浅色/深色主题 + 动画 + 设置面板。

## License

MIT — 见仓库 `LICENSE`。
