# ChatGPT Theme for TT Tavern

ChatGPT 官网（chatgpt.com）浅色版外观的 TT 酒馆 / TauriTavern 界面主题扩展（原生扩展，无构建步骤）。

> **v3.1.0 源码打底重做（当前版）。** v3.0.0 的样式目标不变，只改正确性：每个选择器都来自 TT 源码（TauriTavern 2.5.1）与用户真机探针，不再靠猜。新增 1:1 复刻对照表（`design/gpt-1to1-table.md`），iPhone 390×763 @3x 为主视口。v1.x（Claude 风）与 v2.0.0（Meta Muse 应用风）全部作废，不再维护、不再复用。v2 的底部悬浮药丸标签栏已删除——ChatGPT 官网没有它。

## v3.1.0 改了什么（相对 v3.0.0）

- **第一层：浅色 `--SmartTheme*` 变量写到 `documentElement`**（`style.css` 用 `!important`，`index.js` 再写一份 JS 备份）。v3 只写元素规则，从未碰变量——抽屉/按钮/输入框/顶栏全读这些变量，这就是 v3 顶栏与输入框在真机上不变白的结构性原因。连带修掉一个 v3 死因：Dark Lite 开 `fast_ui_mode` 时宿主有 `body.no-blur #top-bar, #send_form { background-color: var(--SmartThemeBlurTintColor) !important }`，以前的普通规则永远打不过它；现在该规则读到的变量本身就是白色。
- **9 个抽屉顶部的深色标题栏变白**：运行时注入的 `header.rbt-titlebar`（源码里不存在，真机探针实测 9 个面板全有，带内联深色背景），新规则覆盖标题、副注与关闭 X。
- **实验室红条终于处理**：`#labModeWarning` 专用 `!important` 规则变浅灰提示条（宿主本身就是 `!important`，不用它打不过；全局 `.redWarningBG` 不动，删除按钮保持红色）。中和器的红色阈值也修了（宿主 r 恰好等于 100，v3 要求 r>100，差 1 错过）。
- **顶栏瘦身**：`#top-bar` 是空 div，v3 把它当 flex 标题栏的规则全删，只剩汉堡注入；图标条 `#top-settings-holder` 仍由变量层 + 元素规则双保险变白。
- **背景层**：`#bg1` 的图是 JS 内联样式，用 `background-image: none !important` 才压得住；v3 的 `#bg_custom` 规则是死规则（该元素不存在），已删除。
- **停止钮**：不再用主题自己的 `gpt-generating` class，改跟宿主的 `body[data-generating="true"]` 走；宿主内联样式本来就在驱动它。
- **选中消息**：新增浅色 `.mes.selected` 规则（宿主硬编码 `rgb(102,0,0)` 深红）。
- **用户气泡最大宽度 70%**（v3 是 78%，按 chatgpt.com 实测 `max-w 70%` 改）；发送钮保持 36px（宿主只设 `order: 2`，从未锁 32px——v3 README 里的 32px 担忧是错的，已删）。
- **iOS 优先**：全部 `:hover` 关进 `@media (hover:hover) and (pointer:fine)`，触摸改走 `:active`；`-webkit-tap-highlight-color`、16px 输入下限、`touch-action: manipulation`、按钮 `user-select: none`、安全区 insets、`overscroll-behavior`、`meta theme-color` 改白色；`chat_display` 保持 0（不用宿主气泡模式，气泡由主题自己的 `.mes_block` 规则画）。
- **`!important` 全仓共 4 处**（变量层、红条、`#bg1`、抽屉标题栏），每处都有源码/探针强制理由，见 `design/tt-source-dom-map.md` §9.5。其余地方 0 `!important`。

## 效果

- **白底黑字**：页面底 `#FFFFFF`，正文 `#0D0D0D`，像打开了 chatgpt.com，而不是“像某个聊天 App”
- **左侧边栏**：浅灰 `#F9F9F9`，260px；桌面与 iPad（≥701px）常驻，手机（≤700px）汉堡打开浮层抽屉。顶部“新对话”黑底白字按钮，中间是导航列表（对话列表 / 预设 / API / 格式 / 世界书 / 背景 / 扩展 / 角色 / 用户角色 / 设置，点按即代理打开酒馆原生抽屉），底部用户行。**全部功能入口一个不少、一个不藏**
- **气泡**：用户消息浅灰 `#F4F4F4` 靠右，24px 圆角；助手消息**无气泡**，白底黑字直接排在页面上
- **输入胶囊 + 发送钮**：白色圆角胶囊；发送钮是原生 `#send_but` 改写的 36px 黑圆钮 + 白色上箭头，**输入文字时才出现**，空输入时隐藏；生成中由独立的 `#mes_stop` 接替（36px 浅灰圆钮 + 黑色方块）。不新建发送按钮，原生发送逻辑不变
- **抽屉与顶栏全浅色**：9 个抽屉（预设 / API / 格式 / 世界书 / 背景 / 扩展 / 用户 / 角色 / 设置）一律白底黑字白卡片；顶栏抽屉条白底，激活项黑下划线；顶栏图标横向均布，标题不被遮。**不用导入任何主题 JSON**，装上启用即生效
- **动画**：只动 transform / opacity；新消息入场 280ms 且只播一次（滚动重挂载不重播）；减弱动效与动画开关都生效

## 安装（从 GitHub 在 TT Tavern 里安装）

1. 打开 TT Tavern（TauriTavern 2.5.1），进入扩展管理。
2. 选择“从 Git 仓库安装 / Install from Git URL”，粘贴本仓库地址：
   `https://github.com/ions-bit/tt-tavern-muse-theme`
3. 安装完成后在扩展列表里启用 **ChatGPT Theme for TT Tavern**。
4. （可选）再导入主题 JSON：设置 → 主题 → 导入 `themes/ChatGPT.json`，让不装扩展时底色也先像 ChatGPT。扩展本身已包含全部样式，导入主题 JSON 不是必需的。
5. 卸载扩展即恢复酒馆原样；本扩展不改任何宿主文件、不联网、不收集数据。

## 设置（只有 3 项）

打开方式：侧栏里的「主题设置」，或在输入框输入斜杠命令 `/gpt-theme`。

| 设置 | 选项 | 默认 |
|---|---|---|
| 动画 | 开 / 关 | 开 |
| 气泡圆角 | 16px / 20px / 24px | 24px |
| 侧栏 | 显示 / 隐藏 | 显示 |

斜杠命令也支持直接改：`/gpt-theme animations off`、`/gpt-theme radius 24`、`/gpt-theme sidebar hide`。

设置主存 TT 扩展 store（`window.__TAURITAVERN__.api.extension.store`），localStorage 作备份。

## 已知限制（需要真机验证）

- **数据库助手黑条（第三方扩展元素，无核心 id）**：源码与探针均为 0 命中（第二次独立搜索亦然），它是用户手机上装的第三方扩展（探针树里 `xiaobaix_*` 出现 57 次）在特定状态下渲染的。本版用文本匹配（`数据库助手`）+ 聊天条中和器作有记录的最后手段：找到含该文字的最深元素，向上找到背景深色的容器并变白。若宿主扩展用自己的 `!important` 重绘，主题压不住——请在真机上确认，附截图。
- **实验室红条已修（待真机确认）**：`#labModeWarning` 有专用规则，但须在开启实验室模式的真机上确认变浅灰。
- **抽屉标题栏已修（待真机确认）**：`header.rbt-titlebar` 是运行时注入的，探针实测 9 个面板全有；须真机逐个抽屉确认变白。
- **主题颜色选择器在扩展启用时不生效**：扩展用 `!important` 锁定了 `--SmartTheme*` 变量，设置抽屉里的 Theme Colors 取色器改色会被压回；要自定义主题色请先禁用扩展（卸载即恢复）。这是有意为之，不是 bug。
- **TT 原生开关未动**：静态探查未找到酒馆原生设置行内开关的选择器，本版只做扩展自有设置面板内的开关；等真机探查出节点后再挂样式。
- **新对话按钮**：无已核实独立新对话节点，点按打开角色/对话面板，用户在 TT 原生入口建新对话。
- **对话列表**：不是独立抽屉（在 `#right-nav-panel` 内部），侧栏“对话列表”行代理打开该面板；本版不自造聊天历史列表。
- iOS 27.1+ 原生抽屉栏模式（页面无顶栏）下，汉堡钮改为左上角浮动按钮；原生抽屉栏本身是 UIKit，扩展 CSS 永远画不到它；抽屉面板仍在页面内、可正常变浅。探针显示用户当前构建是网页条模式，该分支只是 fallback。
- **背景图**：本主题把背景层（`#bg1`）改为纯白——ChatGPT 外观没有背景图；卸载后恢复。
- **头像形状**：探针显示设备上 `square-avatars` 生效（`avatar_style: 0` 不等于圆形），圆角只靠 `.avatar img { border-radius: 50% }` 规则；主题 JSON 改不了它。

## 反馈问题

请到 GitHub 提 issue：<https://github.com/ions-bit/tt-tavern-muse-theme/issues>，附上：

1. 设备型号 + iOS 版本 + TT Tavern 版本（设置里可查）；
2. 问题截图（侧栏打开态 / 聊天区 / 输入框聚焦态 / 面板打开态 / 设置面板，注明哪项不通过）；
3. 一句话描述预期与实际的差别。

## 版本

- **v3.1.0**：源码 + 探针打底重做（本版）。样式目标不变，只改正确性：`--SmartTheme*` 变量层、抽屉标题栏、实验室红条、顶栏瘦身、`#bg1`、`#mes_stop` 跟宿主走、`.mes.selected`、1:1 对照表（`design/gpt-1to1-table.md`）、iOS 优先（hover 门控等）。选择器依据见 [design/tt-source-dom-map.md](design/tt-source-dom-map.md) §9；审计记录见 [AUDIT_LOG.md](AUDIT_LOG.md) v3.1.0 一节。
- **v3.0.0**：从零重做（v1.0.0–v1.3.0、v2.0.0 已废弃，文件已整版替换）。ChatGPT 官网浅色版 + 260px 侧栏 + 无气泡助手消息 + 浅灰用户气泡 + 黑圆发送钮 + 抽屉/顶栏全浅色。底部药丸标签栏已删除。
- **v2.0.0**：Meta Muse iOS 应用外观（已废弃）。审计记录见 [AUDIT_LOG.md](AUDIT_LOG.md) 第 1–38 遍。
