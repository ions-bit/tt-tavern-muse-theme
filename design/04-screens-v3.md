# ChatGPT 主题 v3.0.0 — 逐组件设计 + 逐屏对照（design/04-screens-v3.md）

> **状态：设计冻结版（任务 2.9，2026-12-05）。** 本文件是任务 2.3–2.7 的输出：每组件一节（可执行数值，不写“大概”）、逐屏 Before→After、布局三档、动效表、深色模式书面决定、门 1.5 评审记录、冻结声明。
>
> **依据：** token 见 `design/03-tokens-v3.md`；结构依据是 5 张真机截图（`v2-reference/real-device-v200-*.jpg`）；选择器状态见 `design/probe-report-static.md`；未核实值标“待确认”，不编造。

---

## 1. 逐组件设计决策（任务 2.3）

> 格式：ChatGPT 元素 → TT 元素 → 数值（尺寸 / 颜色 / 圆角 / 阴影 / 各状态）。状态统一写四档：默认 / hover / 激活 / 禁用；没有某档的写“无此态”。

### 1.1 C1 侧栏

- **ChatGPT 元素：** 左侧 260px 浅灰列；顶部“新对话”；对话列表居中；底部用户行。
- **TT 元素：** JS 新建 `aside#gpt-sidebar`（`html.gpt-theme` 下的 body 级节点）；导航全部代理原生抽屉入口。
- **数值：**
  - 宽 `--gpt-sidebar-w` 260px；底 `--gpt-sidebar`；与聊天区之间无边框（色调分隔），手机浮层时右侧 scrim `rgba(0,0,0,0.4)`。
  - 内边距：16px 左右，12px 上下；行高 40px，行圆角 10px，行字 14px/500 `--gpt-text`。
  - 新对话按钮：黑底 `--gpt-send`、白字、圆角 999px、高 40px、置顶、宽 100%；hover 黑底不变、opacity 0.85；激活态无此态；禁用态无此态。
  - 导航行：默认透明底；hover `--gpt-sidebar-hover`；激活（当前打开的抽屉对应项）`--gpt-sidebar-hover` + 左侧 2px 黑条？——不，ChatGPT 激活只靠底色：激活 = `--gpt-sidebar-hover`，无额外标记（Jobs：少一样）。
  - 底部用户行：hairline 上边框 1px；头像 28px 圆；名字 14px/500；右侧设置齿轮 32px 命中区。
  - **注意：** 侧栏只放三样（新对话、导航列表、用户行）。对话列表不是独立抽屉（probe #56），侧栏“对话列表”行代理打开 `#rightNavHolder`（角色/对话面板），不自造聊天历史列表（Graham：不做没核实的功能）。
  - 新对话：无已核实独立新对话节点（v2 同款结论），点按打开角色/对话面板（`#rightNavHolder`），用户在 TT 原生入口建新对话；按钮文案仍为“新对话”，不撒谎写“已新建”。

### 1.2 C2 聊天列

- **ChatGPT 元素：** 白底居中列，max-width 768px。
- **TT 元素：** `#chat`（滚动容器本身）+ `#chat > .mes`（行）。
- **数值：** `#chat` 底 `--gpt-page`；`.mes` 最大宽 `--gpt-maxw-chat` 768px、左右 auto 居中、左右内边距 16px；行间距 24px（消息之间）；列顶留白 24px。
- **状态：** 无。

### 1.3 C3 用户气泡

- **ChatGPT 元素：** 浅灰气泡靠右，圆角 24px。
- **TT 元素：** `.mes[is_user="true"] .mes_block`（只上色 `.mes_block`，不动 `.mes` 布局）。
- **数值：** 底 `--gpt-bubble-user`；圆角 `--gpt-radius-bubble`（可设 16/20/24，默认 24）；字 `--gpt-text` 16px/1.6；内边距 12px 16px；最大宽 78%；右对齐（`margin-left: auto; width: fit-content`）；无边框、无阴影。
- **状态：** hover 无变化；激活无此态；禁用无此态。气泡内链接黑字加下划线（不引入蓝色）。

### 1.4 C4 助手消息

- **ChatGPT 元素：** 无气泡，白底黑字，左侧小圆头像。
- **TT 元素：** `.mes[is_user="false"] .mes_block`。
- **数值：** 背景 transparent、边框 0、阴影 none、圆角 0、内边距 0；字 `--gpt-text` 16px/1.6；头像 `.mesAvatarWrapper .avatar img` 28px 圆，保留在左侧（不隐藏、不改图）。
- **状态：** 无。消息内“提示：”等彩色内联文字是消息内容本身，不改（不动消息渲染逻辑）。

### 1.5 C5 输入框

- **ChatGPT 元素：** 白底圆角胶囊输入框，hairline 边框。
- **TT 元素：** `#send_form`（胶囊容器）+ `#send_textarea`（输入框）。
- **数值：** `#send_form` 底 `--gpt-composer`、边框 1px `--gpt-hairline`、圆角 `--gpt-radius-pill`、内边距 8px 8px 8px 16px；`#send_textarea` 底 transparent、边框 0、阴影 none、字 17px/1.5 `--gpt-text`（≥16px 防 iOS 聚焦缩放；实测字号待确认，probe #57）、占位 `--gpt-text-3`；胶囊最小高 52px、最大高 160px（多行时内部滚动）。
- **状态：** focus 时边框色不变（不加黑圈、不加阴影，ChatGPT 就是一条细线）；禁用态无此态（输入框常可用）。
- **附件：** `#leftSendForm` / `#rightSendForm` 保持原生位置；原生 helper 按钮保留可用，不隐藏、不重绘。

### 1.6 C6 发送钮

- **ChatGPT 元素：** 黑圆钮 + 白上箭头，有字才出现。
- **TT 元素：** `#send_but`（已核实，probe #8；原生 32px Font Awesome 字形）。
- **数值：** 目标 36px × 36px（宽/高/min-宽/min-高/flex-basis 全 36px）；底 `--gpt-send`；圆角 50%；白上箭头（SVG data-URI 背景，见 §1.6 备注）；图标字形隐藏（`font-size: 0` + 子 `i` 隐藏，不新建按钮、不改发送逻辑）。
- **状态：** 空输入隐藏（JS 在 `input` 事件上切 body class，`opacity: 0` + `pointer-events: none`，不用 `display: none` 避免布局抖动）；有字出现（150ms opacity）；hover opacity 0.85；按压 opacity 0.7；生成中由 `#mes_stop` 接替（C7）；禁用态（空输入）即隐藏态，不另画灰钮——**注意：** token 表砍掉的 `--gpt-send-disabled` 在此落地为“隐藏而非变灰”，与 ChatGPT 行为一致。
- **接受项：** 若宿主样式锁死 32px，接受 32px 并记入已知限制，不得用 `!important` 轰炸（D4、R5）。
- **备注：** 箭头图形替换方式待真机确认字形节点结构（probe Q4）；本版用 `font-size: 0` + `::after` SVG 背景，不依赖字形节点结构。

### 1.7 C7 停止钮

- **ChatGPT 元素：** 浅灰圆钮 + 黑方块，生成中接替发送钮。
- **TT 元素：** `#mes_stop`（独立节点，probe #9；不是 `#send_but` 变身）。
- **数值：** 36px × 36px 圆；底 `--gpt-stop`；黑方块图标（SVG data-URI，12px 方块）；与发送钮同位置（`#rightSendForm` 内）。
- **状态：** 闲置时隐藏（`body:not(.gpt-generating) #mes_stop { display: none }`——v2 审计 F 教训：只隐藏发送钮不隐藏停止钮会导致两钮并排）；生成中显示（JS 三信号：`body[data-generating="true"]` 或 `#mes_stop` 行内 `display: flex` 或生成事件，见实现）；hover opacity 0.85。

### 1.8 C8 顶栏

- **ChatGPT 元素：** 极简白顶栏，标题黑字加粗，图标黑色线性。
- **TT 元素：** `#top-bar`（与 `#top-settings-holder` 平级，probe #16）。
- **数值：** 底 `--gpt-page`；高 = 运行时实测 `--gpt-topbar-h`（fallback 56px，probe #54 未核实）；横向 flex、align-items center、gap 4px；标题黑字加粗不被遮（`flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap`）；图标黑 `--gpt-text`、命中区 ≥40px。
- **状态：** 图标 hover `--gpt-sidebar-hover` 圆角 8px。
- **iOS 27.1+ 原生抽屉栏模式：** 页面无顶栏时（`data-tt-drawer-bar` 存在），汉堡改为左上角浮动按钮（D7）；该模式仅 iPhone Duo 有系统 bar 区域，普通 iPhone 不受影响（Q2 待确认）。

### 1.9 C9 抽屉入口条

- **ChatGPT 元素：** 白底文字导航条，激活项黑下划线。
- **TT 元素：** `#top-settings-holder > .drawer`、`.drawer-toggle`（probe #10/#14）。
- **数值：** 条底 `--gpt-page`、hairline 下边框 1px；toggle 文字 14px/500 `--gpt-text`、内边距 10px 12px、命中区高 ≥44px；激活项（对应 `.drawer-content.openDrawer` 的 toggle）下边框 2px `--gpt-send`；hover 底 `--gpt-sidebar-hover`。
- **状态：** 横向滚动（9 项超宽时可滑，不挤压、不重叠）。

### 1.10–1.18 九抽屉（C10–C18，共通规则 + 各自要点）

**共通规则（D2 面板层）：** 每个内容面板 id 逐个写背景/文字/卡片规则；外层 `.drawer`、`.drawer-content`、`.openDrawer` 通写浅色；面板底 `--gpt-page`、文字 `--gpt-text`、次要文字 `--gpt-text-2`；面板内卡片白底、圆角 `--gpt-radius-card`、边框 1px `--gpt-hairline`、无阴影；面板内 `input/select/textarea` 白底、黑字、hairline 边框、圆角 `--gpt-radius-btn`、字号 ≥16px；面板内通用按钮白底黑字 hairline 边框；面板内主要操作按钮（`.menu_button` 为主按钮时）黑底白字——**收紧：** 无法区分主次时一律白底黑字，不猜（Graham：宁可平淡，不猜错）。

| 组件 | 面板 id | 要点 |
|---|---|---|
| C10 预设 | `#left-nav-panel` | 白底；顶部红条（实验室模式）改浅灰提示条、黑字，**不得隐藏**实验模式状态（启发式兜底，见 §1.21）；预设行白底 hairline 分隔；数值输入框白底黑字 |
| C11 API | `#rm_api_block` | 白底；输入框白底 hairline；连接按钮黑底白字 |
| C12 格式 | `#AdvancedFormatting` | 白底；`.inline-drawer` 分组行白底 hairline 分隔 |
| C13 世界书 | `#WorldInfo` | 白底；条目白卡片 16px 圆角 hairline 边框 |
| C14 背景 | `#Backgrounds` | 白底；缩略图卡片白底 16px 圆角（**图片本身不动**，只改卡片框与文字）；搜索框白底 |
| C15 扩展 | `#rm_extensions_block` | 白底；扩展行白底 hairline 分隔；行内开关只做扩展自有开关，TT 原生开关不动（probe #43/#58） |
| C16 用户 | `#PersonaManagement` | 白底；人设行白底 hairline 分隔 |
| C17 角色 | `#right-nav-panel` | 白底；角色卡白底 16px 圆角 hairline 边框黑字（**头像图片不动**）；搜索框白底；分页控件白底黑字 |
| C18 设置 | `#user-settings-block` | 白底；设置行白底 hairline 分隔；只做容器级样式，行内开关节点未核实不动（probe #43/#58，C11 之 NO-GO 落点） |

### 1.19 C19 弹窗

- **ChatGPT 元素：** 白底圆角弹窗，按钮黑底白字 / 白底黑字。
- **TT 元素：** `dialog.popup`、`.popup-content`（probe #39；样式挂在壳上，不挂模板片段）。
- **数值：** 壳底 `--gpt-page`、圆角 `--gpt-radius-card`、边框 1px `--gpt-hairline`、阴影 `0 10px 30px rgba(0,0,0,0.12)`（浮层共用阴影：弹窗、手机侧栏、设置面板、浮动汉堡同款，浮层需要与页面分离，搜索证实；不在 token 表里）；确认钮 `.popup-button-ok` 黑底白字；取消钮 `.popup-button-cancel` 白底黑字 hairline 边框；标题 20px/700。
- **状态：** 按钮 hover opacity 0.85。

### 1.20 C20 欢迎面板

- **ChatGPT 元素：** 白底空态，标题黑字加粗。
- **TT 元素：** `#chat > .welcomePanel`（probe #51）。
- **数值：** 底 `--gpt-page`、边框 1px `--gpt-hairline`、圆角 `--gpt-radius-card`；标题 `--gpt-text` 20px/700；药丸钮白底、hairline 边框、黑字、圆角 999px；图标黑。
- **状态：** 药丸 hover `--gpt-sidebar-hover`。

### 1.21 C21 数据库助手黑条 + 实验室红条（启发式兜底，不猜选择器）

- **事实：** 两处元素的节点 id 在全部静态来源中**零命中**（见 `03-tokens-v3.md` §4.4）。本版不写猜测选择器。
- **兜底机制（计算样式启发式，JS 实现，命中即处理）：**
  - 黑条：扫描 `#chat` 的直接子元素（排除 `.mes`、`.welcomePanel`、spacer/style pins），凡计算背景亮度 < 0.15（近黑）者加 class `gpt-darkstrip` → 白底、hairline 上边框、黑字。命中时 `console.info` 记录。
  - 红条：扫描 `#left-nav-panel` 内元素，凡计算背景为饱和红（R>100 且 R 明显大于 G、B）者加 class `gpt-labbar` → 浅灰底 `--gpt-bubble-user`、黑字。命中时 `console.info` 记录。
  - 未命中：保持原生，记入 README 已知限制 + 真机探查项 Q13。
- **红线：** 启发式只加 class、不改内容、不隐藏元素；状态信息（数据库计数、实验室模式开启）只改色、不隐藏。

### 1.22 C22 消息操作行

- **TT 元素：** `.mes_buttons` / `.extraMesButtons` / `.mes_edit_buttons`（probe #46）。
- **数值：** 图标 `--gpt-text-2`、命中区 32px；hover `--gpt-text`；背景 transparent。滑动切换 `.swipes-counter` 字 `--gpt-text-2` 14px。

### 1.23 C23 头像

- **TT 元素：** `.mesAvatarWrapper .avatar img`（probe #38）。
- **数值：** 圆形（`border-radius: 50%`）、28px；只改形状，不动图片本身。顶栏头像与角色列表头像用 `.avatar img { border-radius: 50% }` 通用规则覆盖（probe §7 C10）。

### 1.24 C24 设置面板（扩展自有，D6 只留 3 项）

- **TT 元素：** JS 新建 `#gpt-settings-panel`（弹窗式，白底卡片）。
- **数值：** 白底、圆角 `--gpt-radius-card`、hairline 边框；行高 48px；开关黑白（iOS 51×31px 规格，扩展自有 `<input type="checkbox">`，真机可用）。
- **3 项：** ① 动画 开/关（默认开）；② 气泡圆角 16/20/24（默认 24）；③ 侧栏 显示/隐藏（默认显示）。
- **入口：** 侧栏「主题设置」+ 斜杠命令 `/gpt-theme`（支持 `/gpt-theme animations off`、`/gpt-theme radius 24`、`/gpt-theme sidebar hide`）。
- **存储：** TT 扩展 store 主份，localStorage 备份（v2 已验证模式）。

### 1.25 C25 底部药丸标签栏：删除（D1）

- v2 产物，整段删除；`index.js` 不得残留药丸栏代码（终扫死代码检查含此项）；`style.css` 不得残留药丸栏规则。
- 导航由侧栏 + 汉堡承担；键盘弹出时无标签栏可遮输入框（R8 的一半随删除而消失）。

---

## 2. 逐屏对照表（任务 2.4：用户拿着截图逐项核对，无需读代码）

| 截图 | 元素 | Before（真机实测） | After（设计值） | 组件 |
|---|---|---|---|---|
| chat-topbar | 顶栏图标行 | 图标挤作一团、遮标题“TauriTavern 2.5.1 dev” | 白底，图标横向均布黑字，标题黑字加粗不被遮 | C8 |
| chat-topbar | 助手消息 | 浅灰气泡 | 无气泡，白底黑字，左侧小圆头像 | C4 |
| chat-topbar | 欢迎面板 | 灰底大圆角卡片 + 3 个浅色药丸钮 | 白底 hairline 边框，药丸钮白底黑字 | C20 |
| chat-topbar | 数据库助手黑条 | 黑底通栏“数据库助手 (0)” | 白底 hairline 上边框黑字（启发式兜底，未命中则保持原生记入已知限制） | C21 |
| chat-topbar | 底部药丸栏 | 白药丸 5 图标（v2 产物） | 删除 | C25 |
| chat2 | 顶栏抽屉条 | 深棕/黑底，9 个入口 | 白底黑字 hairline 下边框，激活项黑下划线 2px | C9 |
| chat2 | 快捷栏 | 灰底 | 白底（欢迎面板一部分，见 C20） | C20 |
| background-drawer | 背景抽屉面板 | 深色面板、黑卡片、深色搜索框 | 白底；卡片白底 16px 圆角；搜索框白底 | C14 |
| background-drawer | 顶栏条 | 深色 | 白底（C9） | C9 |
| characters-drawer | 角色卡 | 黑卡片白字 | 白卡片 16px 圆角 hairline 边框黑字 | C17 |
| characters-drawer | 搜索框/按钮 | 深色搜索框、黑按钮 | 白底搜索框；按钮白底黑字 | C17 |
| characters-drawer | 页底 | 白页底 | 白底（不变） | C2 |
| preset-drawer | 预设抽屉大部 | 大部已浅色 | 白底（不变） | C10 |
| preset-drawer | 红条 | “疯狂实验室模式开启”红条未处理 | 浅灰提示条黑字，不隐藏状态（启发式兜底） | C10/C21 |
| preset-drawer | 数值输入框 | 黑底白字（65535 / 1 / 1.00 / 0.00） | 白底黑字 hairline 边框 | C10 |
| preset-drawer | 黑按钮 | “+ 添加参数”等黑底按钮 | 白底黑字 hairline 边框（无法区分主次时一律白底） | C10 |
| （未出镜） | API/格式/世界书/扩展/用户/设置抽屉 | 未出镜 | 白底；输入框白底；行白底 hairline 分隔 | C11/C12/C13/C15/C16/C18 |
| （未出镜） | 用户消息 | 未出镜 | 浅灰气泡 `#F4F4F4` 靠右 24px 圆角 | C3 |
| （未出镜） | 输入框/发送钮 | 未出镜（被药丸栏遮挡） | 白底胶囊；黑圆钮 36px + 白箭头，有字才出现 | C5/C6 |
| （未出镜） | 弹窗 | 未出镜 | 白底 16px 圆角，按钮黑底白字 / 白底黑字 | C19 |

---

## 3. 布局规范（三档，任务 2.5）

> **断点修正（设计冻结）：** 计划 §2.5 文字“桌面 ≥701px”与 iPad 档重叠；冻结为手机 ≤700px / iPad 701–1024px / 桌面 ≥1025px。701–1024px 与桌面共用侧栏常驻布局，区别只在聊天列宽与面板列宽。

| 规格 | 手机 ≤700px | iPad 701–1024px | 桌面 ≥1025px |
|---|---|---|---|
| 侧栏 | 浮层抽屉，宽 82%（iOS 稿证实），左滑入；scrim `rgba(0,0,0,0.4)`；汉堡按钮开 | 260px 常驻列 | 260px 常驻列 |
| 聊天列 | 全宽，左右内边距 16px | max-width 768px 居中 | max-width 768px 居中 |
| 抽屉面板 | 宿主定位，不动；仅改色 | 宿主定位，不动；仅改色 | 宿主定位，不动；仅改色 |
| 顶栏 | 实测高（fallback 56px） | 实测高（fallback 56px） | 实测高（fallback 56px） |
| 输入框 | 左右边距 12px，底边距 12px + 安全区 | 居中列内，宽 = 列宽 - 32px | 居中列内，宽 = 列宽 - 32px |
| 底部安全区 | `env(safe-area-inset-bottom, 0px)` + 12px；宿主 layout API `safeInsets` 恒为 0（已核实），不另做键盘占位 | 同左 | 同左 |
| 断点切换 | 跨 700/701px 边界时布局瞬时切换（无过渡动画，避免闪烁） | 同左 | 同左 |

**手机档为验收基准档**（用户真机）。iPad/桌面档数值齐全，但不承诺与手机端完全一致（计划 §0.3）。

> **执行修正（2026-12-05，见 AUDIT_LOG 第 58 遍）：** 冻结版原写抽屉面板“宽 min(480px, 90vw) / 480px，右对齐”，实现审计发现面板挂载点与实测盒模型未核实（probe Q7 未答），移动宿主面板有裁切/遮关闭钮的风险。改为：面板保持宿主定位不动，只改色；待 Q7 真机量取后再定是否加定位规则。

---

## 4. 动效规范（任务 2.6）

| 元素 | 时长 | 缓动 | 触发 | 属性 |
|---|---|---|---|---|
| 新消息入场 | 280ms | ease-out | 新 `.mes` 挂载 | opacity + translateY(4px→0) |
| 侧栏开 | 300ms | ease-out | 汉堡点按 | transform translateX |
| 侧栏关 | 250ms | ease-in | scrim/汉堡点按 | transform translateX |
| 抽屉面板入场 | 宿主控制（瞬时出现） | — | 抽屉打开 | — |
| scrim 开/关 | 250ms / 200ms | ease-out / ease-in | 侧栏开/关 | opacity |
| 发送钮出现 | 150ms | ease-out | 输入框非空 | opacity |
| toast | 250ms | ease-out | 设置保存反馈 | opacity + translateY |
| 设置面板入场 | 200ms | ease-out | 打开设置 | opacity |

> **执行修正（2026-12-05，见 AUDIT_LOG 第 55 遍）：** 冻结版原写“抽屉面板入场 300ms ease-out transform + opacity”，实现审计发现宿主控制 `.openDrawer` 的挂载/卸载生命周期，在宿主面板上加 transform 会改变其 fixed 子孙的包含块，有破坏定位的风险；且 `will-change` 的死规则已随之删除。改为：抽屉面板入场不做动画（宿主瞬时出现），`will-change` 上限由四处改为三处（侧栏、新消息、手机浮层 scrim）。toast 开合统一 250ms（原表 250/200ms 的不对称无 observable 差异，砍掉）。

**禁止清单（红线，见计划 §6）：** 只动 transform / opacity；不动画 width / height / margin / padding / top / left / box-shadow；无 `transition: all`；`will-change` 仅限三处（侧栏、新消息、手机浮层 scrim），且只在动画期间加、结束后移除（class 挂 400ms 后摘）；`prefers-reduced-motion` 时全部动画停（kill-switch）；动画开关关掉后界面仍正常。

**只播一次（D5）：** 新消息入场用 `mesid` 去重（WeakSet + 关闭时剪枝，上限 1000 条，批量 >3 条跳过动画，屏外跳过，初次挂载跳过）；滚动重挂载不重播；删除重建不重播（`mesid` 已在集合中）。

---

## 5. 深色模式方案（任务 2.7：不做深色，是决定，不是遗漏）

- **决定：** 本版只做浅色。用户设备深色外观也不跟随。
- **原因：** 目标是 chatgpt.com 浅色版；深色是另一套 token 体系与另一轮真机验收，Graham：先让浅色像，再谈别的。
- **实现方式：** ① 不读 `prefers-color-scheme`，不写任何深色分支；② `--gpt-*` 变量写死浅色值，JS 启动时写到 `<body>`（行内样式，最高优先级变量层）；③ 全部颜色规则写死浅色值，不引用宿主主题变量；④ 主题 JSON `themes/ChatGPT.json` 全部 34 字段取浅色值。
- **边界：** 若用户导入了 Dark Lite 等深色主题 JSON，宿主变量仍可能从个别未覆盖节点漏出——D2 三层兜底（变量层 + 面板层 + 反查层）就是为此而设；仍漏出的节点按“保持原生 + 记入已知限制”处理，不为此加深色分支。

---

## 6. 设计评审（任务 2.8，门 1.5 自评）

**Jobs 检查单（逐项通过）：**

| 检查项 | 结论 |
|---|---|
| 第一眼像 ChatGPT | 通过：白底 + 浅灰侧栏 + 无气泡助手消息 + 黑圆发送钮，四要素齐全；无药丸栏、无彩色、无 Muse/Claude 元素 |
| 一句话说清 | 通过：“TT 酒馆长得像 chatgpt.com 浅色版” |
| 核心动作步数最少 | 通过：打开 → 打字 → 发送，三步；新对话一点即达（代理原生入口） |
| 蛋糕与糖霜分清 | 通过：蛋糕 = 白底/侧栏/气泡/输入框/抽屉全浅色；糖霜 = 入场动画、圆角三档选项；糖霜可全关 |
| 先砍再改 | 通过：砍药丸栏、砍 4 个 token、砍阴影、砍独立激活色、砍自造聊天历史列表、砍深色模式 |

**Karpathy 检查单：** 全部机制抄已验证写法（claude-web `nativeToggle` 反查、`openDrawerById` 点 toggle、ios 键盘守卫、APP_READY 自启、store+localStorage 双份设置）；新发明只有两处计算样式启发式（黑条/红条），且各有“未命中即保持原生”的 fallback，不依赖猜测。

**Graham 检查单：** 范围 = 只改外观；不加搜索框/新按钮/新面板；不改发送与渲染逻辑；延期项（C21 黑条、红条、TT 原生开关、32px 发送钮接受）全部有书面落点，不藏进审计报告。

**评审结论：门 1.5 通过，进入 Stage 3。**

---

## 7. 设计冻结（任务 2.9）

- Token 表（`03-tokens-v3.md` §1）与本文件组件决策冻结。
- 执行中改 token 或改组件决策，须记入 `AUDIT_LOG.md` 并说明理由；口头改动无效。
- 已知冻结时未决项（执行中按 fallback 处理，不改设计）：`#top-bar` 实高（运行时实测，fallback 56px）、`#send_textarea` 字号（运行时读，<16px 则抬到 17px）、4 个外层 `.drawer` id（反查机制）、黑条/红条节点 id（启发式 + 已知限制）、TT 原生开关节点（不动）。

---

*任务 2.3–2.9 完成。门 1.5 通过，设计冻结，进入 Stage 3 执行。*
