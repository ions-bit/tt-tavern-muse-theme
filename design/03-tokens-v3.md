# ChatGPT 主题 v3.0.0 — Token 表定稿（design/03-tokens-v3.md）

> **状态：设计冻结版（任务 2.9，2026-12-05）。** 本文件是 `PROJECT_PLAN_V3.md` §1.1 的执行定稿；与计划 §1.1 有出入处以本文件为准，出入逐条记在 §4，执行中再改 token 须记入 `AUDIT_LOG.md` 并说明理由。
>
> **来源标注：** `[W]` = 公开资料证实（2026-12-05 搜索复核，见 §4）；`[B]` = 用户已确认的简报；`[E]` = 保留估计值（无公开来源，执行中以真机复核为准）。
>
> **透镜（Jobs）：** token 超过 20 个就砍。本表核心 token 恰好 **20 个**；其余 6 项是 `var()` 别名（不是新决策），见 §1.2。砍掉的 4 项（§4.3）各有理由。

---

## 1. Token 表（浅色唯一）

### 1.1 核心 token（20 个）

| # | Token | 值 | 用途 | 来源 |
|---|---|---|---|---|
| 1 | `--gpt-page` | `#FFFFFF` | 页面底、聊天区底、抽屉底 | [W] 浅色白底 |
| 2 | `--gpt-sidebar` | `#F9F9F9` | 侧栏底 | [W] 极浅灰侧栏 |
| 3 | `--gpt-sidebar-hover` | `#EFEFEF` | 侧栏行 hover / 激活 | [W] 见 §4.1（计划 §1.1 的 `#ECECEC` 已修正） |
| 4 | `--gpt-bubble-user` | `#F4F4F4` | 用户消息气泡、停止钮底、代码块底（别名） | [W] 浅灰气泡 |
| 5 | `--gpt-text` | `#0D0D0D` | 正文、标题 | [W] 深字 |
| 6 | `--gpt-text-2` | `#5D5D5D` | 次要文字、时间、说明 | [W] 见 §4.1（计划 [E] 已证实） |
| 7 | `--gpt-text-3` | `#8F8F8F` | 占位、禁用态（禁作小号正文，见 §2） | [W] 见 §4.1（计划 `#8E8E93` 已修正） |
| 8 | `--gpt-hairline` | `rgba(0,0,0,0.10)` | 分隔线、卡片边框、输入框边框 | [W] `#0000001a`，细线分隔而非重边框 |
| 9 | `--gpt-send` | `#000000` | 发送钮圆底、主按钮、激活态（中性黑强调） | [B] 黑圆钮；[W] 黑/白中性强调色 |
| 10 | `--gpt-code` | `#ECECEC` | 行内代码底 | [W] 见 §4.1（计划 `#F4F4F4` 已修正为行内值） |
| 11 | `--gpt-radius-bubble` | `24px` | 用户气泡圆角 | [B] 沿用已确认值，用户未改 |
| 12 | `--gpt-radius-card` | `16px` | 抽屉内卡片、弹窗圆角 | [W] 见 §4.1（计划 [E] 已证实） |
| 13 | `--gpt-radius-pill` | `999px` | 输入框胶囊、药丸按钮 | [B] 圆角输入框 |
| 14 | `--gpt-radius-btn` | `8px` | 小按钮、输入框圆角 | [W] 见 §4.1（计划 [E] 已证实） |
| 15 | `--gpt-font` | `-apple-system, "Söhne", "Segoe UI", system-ui, sans-serif` | 全站字体 | [W] Söhne / 系统字体 |
| 16 | `--gpt-font-body` | `16px / 1.6` | 正文（≥16px，iOS 不缩放） | 16px [W]；1.6 [E] 保留 |
| 17 | `--gpt-font-small` | `14px / 1.5` | 次要文字 | 14px [W]；1.5 [E] 保留 |
| 18 | `--gpt-font-title` | `20px / 700` | 抽屉标题 | [E] 保留，无公开来源，待真机复核 |
| 19 | `--gpt-maxw-chat` | `768px` | 聊天列最大宽度（居中） | [W] 居中对话列有最大宽度（两处来源一致） |
| 20 | `--gpt-sidebar-w` | `260px` | 桌面/iPad 侧栏宽 | [W] 见 §4.1（计划 [E] 已证实） |

### 1.2 派生别名（6 个，不是新决策；一律写成 `var()`）

| 别名 | 定义 | 用途 |
|---|---|---|
| `--gpt-composer` | `var(--gpt-page)` | 输入框底（白底 + hairline 边框） |
| `--gpt-send-arrow` | `var(--gpt-page)` | 发送钮上箭头（白） |
| `--gpt-accent` | `var(--gpt-send)` | 主按钮、链接、激活态（中性黑） |
| `--gpt-stop` | `var(--gpt-bubble-user)` | 停止钮圆底（黑方块图标） |
| `--gpt-code-block` | `var(--gpt-bubble-user)` | 代码块底 |
| `--gpt-sidebar-active` | `var(--gpt-sidebar-hover)` | 侧栏激活行（Jobs 砍：hover 与激活共用一档灰，见 §4.3） |

### 1.3 禁用色（只出现在“不许用”清单里）

- `#10A37F` 旧版 ChatGPT 绿：新版中性黑为准，禁用（iOS 设计稿亦称“One green you almost never see”；本版一次也不用）。
- 全部 Claude token（`#D97757` / `#F8F8F6` / `#FAF9F5` 等）与全部 Muse token（`#B8D8F8` / `#F2F2F7` 等）：终扫 0 命中。
- 全部深色分支：无 `prefers-color-scheme: dark`、无深色变量（见 `04-screens-v3.md` §5）。

---

## 2. 对比度复算（Python WCAG 公式，2026-12-05）

| 组合 | 对比度 | 结论 |
|---|---|---|
| `#0D0D0D` on `#FFFFFF` | **19.44:1** | 通过（AAA） |
| `#5D5D5D` on `#FFFFFF` | **6.58:1** | 通过（AA；计划称 ≈7:1，实测 6.58，仍通过） |
| `#8F8F8F` on `#FFFFFF` | **3.23:1** | 不通过——小号文字禁用 `--gpt-text-3`，只用于占位/禁用态 |
| `#0D0D0D` on `#F4F4F4` | **17.67:1** | 通过（用户气泡内正文） |
| `#5D5D5D` on `#F4F4F4` | **5.99:1** | 通过（气泡内次要文字） |
| `#0D0D0D` on `#F9F9F9` | **18.46:1** | 通过（侧栏正文） |
| `#5D5D5D` on `#F9F9F9` | **6.25:1** | 通过（侧栏次要文字） |
| `#0D0D0D` on `#ECECEC` | **16.45:1** | 通过（行内代码内文字） |
| `#FFFFFF` on `#000000` | **21.00:1** | 通过（发送钮箭头/主按钮白字） |
| `#B4B4B4` on `#FFFFFF` | 2.07:1 | 仅作占位参考，不作正文 |

**规则：** 任何 14px 及以下正文只用 `--gpt-text` 或 `--gpt-text-2`；`--gpt-text-3` 只出现在 `::placeholder`、禁用态、`aria-disabled` 元素上。

---

## 3. 组件清单（任务 2.2：覆盖计划 §1.3 全部元素，无遗漏）

| # | 组件 | ChatGPT 元素 | TT 对应节点 / 实现方式 | 绑定状态 |
|---|---|---|---|---|
| C1 | 侧栏 | 260px 浅灰列：新对话在上、列表居中、底部用户行 | JS 新建 `aside#gpt-sidebar` + 代理打开原生抽屉 | JS 新建，无绑定缺口 |
| C2 | 聊天列 | 白底居中列，max-width 768px | `#chat > .mes` 居中限宽；`#chat` 本体白底 | VERIFIED-IN-REF（probe #1/#52） |
| C3 | 用户气泡 | `#F4F4F4` 靠右，24px 圆角，max-width 78% | `.mes[is_user="true"] .mes_block` | VERIFIED-IN-REF（probe #3、§4.3） |
| C4 | 助手消息 | 无气泡，白底黑字 | `.mes[is_user="false"] .mes_block` 去背景/去边框 | VERIFIED-IN-REF（probe #3） |
| C5 | 输入框 | 白底圆角胶囊，hairline 边框，17px 字 | `#send_textarea` + `#send_form` | VERIFIED-IN-REF（probe #5/#6） |
| C6 | 发送钮 | 黑圆钮 36px + 白上箭头，有字才出现 | `#send_but`（32px 原生，36px 目标） | VERIFIED-IN-REF（probe #8）；锁死 32px 则接受 |
| C7 | 停止钮 | 浅灰圆钮 36px + 黑方块，生成中接替 | `#mes_stop`（独立节点） | VERIFIED-IN-REF（probe #9） |
| C8 | 顶栏 | 白底、黑字、图标横向均布、标题不被遮 | `#top-bar` + `#top-settings-holder` | VERIFIED-IN-REF（probe #10/#16）；实高运行时实测 |
| C9 | 抽屉入口条 | 白底黑字，hairline 下边框，激活项黑下划线 2px | `#top-settings-holder > .drawer`、`.drawer-toggle` | VERIFIED-IN-REF（probe #10/#14） |
| C10 | 预设抽屉 | 白底；红条改浅灰提示条（不隐藏状态） | `#left-nav-panel` | VERIFIED-IN-REF（probe #19）；红条节点未核实，见 §4.4 |
| C11 | API 抽屉 | 白底；输入框白底 hairline；按钮黑底白字 | `#rm_api_block` | VERIFIED-IN-REF（probe #20） |
| C12 | 格式抽屉 | 白底；分组行白底 hairline 分隔 | `#AdvancedFormatting` | VERIFIED-IN-REF（probe #21） |
| C13 | 世界书抽屉 | 白底；条目白卡片 16px 圆角 | `#WorldInfo` | VERIFIED-IN-REF（probe #22） |
| C14 | 背景抽屉 | 白底；缩略图卡片白底 16px 圆角；搜索框白底 | `#Backgrounds` | VERIFIED-IN-REF（probe #23） |
| C15 | 扩展抽屉 | 白底；扩展行白底 hairline 分隔 | `#rm_extensions_block` | VERIFIED-IN-REF（probe #24） |
| C16 | 用户抽屉 | 白底；人设行白底 | `#PersonaManagement` | VERIFIED-IN-REF（probe #26） |
| C17 | 角色抽屉 | 白底；角色卡白底 16px 圆角 hairline 边框 | `#right-nav-panel`（外层 `#rightNavHolder`） | VERIFIED-IN-REF（probe #25/#33） |
| C18 | 设置抽屉 | 白底；设置行白底 hairline 分隔；开关黑白 | `#user-settings-block` | VERIFIED-IN-REF（probe #27）；行内开关节点未核实，只做容器级样式 |
| C19 | 弹窗 | 白底 16px 圆角，按钮黑底白字 / 白底黑字 | `dialog.popup`、`.popup-content` | VERIFIED-IN-REF（probe #39） |
| C20 | 欢迎面板 | 白底，标题黑字加粗，药丸钮白底 hairline 边框黑字 | `.welcomePanel` | VERIFIED-IN-REF（probe #51） |
| C21 | 数据库助手黑条 | 白底 hairline 上边框，黑字（不得隐藏） | 节点 id 未核实 | UNVERIFIED——计算样式启发式兜底 + 记入已知限制（见 §4.4） |
| C22 | 消息操作行 | 浅灰图标行，不抢视觉 | `.mes_buttons` / `.extraMesButtons` | VERIFIED-IN-REF（probe #46） |
| C23 | 头像 | 圆形小尺寸 | `.mesAvatarWrapper .avatar img` | VERIFIED-IN-REF（probe #38） |
| C24 | 设置面板（扩展自有） | 白底卡片，3 项设置 | JS 新建 `#gpt-settings-panel` | JS 新建；设置只 3 项（D6） |
| C25 | 底部药丸标签栏 | **删除（D1）** | — | v2 产物，不写、不留残留 |

**漏项检查：** 计划 §1.3 的 21 行 Before→After 逐行对过本表，C1–C24 全覆盖；C25 是删除项，有 D1 决定。无遗漏——漏一个抽屉就是 L2 重演。

---

## 4. [E] 值复核记录（任务 2.1）

复核方法：2026-12-05 网页搜索多份独立公开设计稿（ChatGPT 网页版克隆 token 表、ChatGPT iOS 设计稿、ChatGPT 克隆项目调色板、Stylr/Visualmodo ChatGPT 样式页）。直接打开 chatgpt.com 取文本失败（计划 §1 已记录，不重试）。

### 4.1 证实或修正的 [E] 值

| Token | 计划 §1.1 | 复核结果 | 处理 |
|---|---|---|---|
| `--gpt-sidebar-hover` | `#ECECEC` [E] | 多份来源：hover `#EFEFEF` / `#F0F0F0`，激活 `#ECECEC` / `#E8E8E8` | **修正为 `#EFEFEF`**，来源升为 [W]；`#ECECEC` 改作激活值，但激活与 hover 共用 hover token（§4.3 砍） |
| `--gpt-text-2` | `#5D5D5D` [E] | 三份来源一致 `#5D5D5D` | 证实，来源升为 [W]；实测对比度 6.58:1（计划 ≈7:1 为约数） |
| `--gpt-text-3` | `#8E8E93` [E] | 两份来源：`#8F8F8F`（tertiary/placeholder）、`#8E8E8E`（Dim） | **修正为 `#8F8F8F`**，来源升为 [W]；3.23:1，仍禁作小号正文 |
| `--gpt-code` | `#F4F4F4` [E] | 来源区分：行内代码 `#ECECEC`，代码块 `#F4F4F4` | **拆分**：`--gpt-code: #ECECEC` [W]；代码块用别名 `--gpt-code-block: var(--gpt-bubble-user)` |
| `--gpt-radius-card` | `16px` [E] | 来源：弹窗/菜单 radius 16px | 证实，来源升为 [W] |
| `--gpt-radius-btn` | `8px` [E] | 来源：tooltip/小控件 radius 8px | 证实，来源升为 [W] |
| `--gpt-sidebar-w` | `260px` [E] | 来源：Sidebar (260px wide) | 证实，来源升为 [W] |
| `--gpt-maxw-chat` | `768px` [W] | 两份来源一致 768px | 已是 [W]，复核一致 |
| `--gpt-composer` | `#FFFFFF` [E] | 来源：composer `#ffffff` | 证实为 [W]，但值与 `--gpt-page` 相同，降格为别名（§1.2） |
| `--gpt-font-body` | `16px / 1.6` [E] | 来源：type scale 16px base；1.6 无来源 | 16px 升为 [W]，1.6 保留 [E] |
| `--gpt-font-small` | `14px / 1.5` [E] | 来源：14px/16px 两档字号 | 14px 升为 [W]，1.5 保留 [E] |

### 4.2 保留估计值（仍标 [E]，无公开来源）

- `--gpt-font-title` `20px / 700`：抽屉标题，无来源；真机复核时以截图目测为准，偏差超过肉眼可辨即修正。
- `--gpt-stop`（别名，值 `#F4F4F4`）：停止钮底色无来源；取气泡灰是合理估计，记为保留估计。
- `--gpt-font-body` 的 `1.6` 与 `--gpt-font-small` 的 `1.5` 行高：无来源，保留估计。
- `--gpt-shadow-card`：已砍（§4.3），无须复核。

### 4.3 Jobs 透镜：砍掉的 4 项

| 砍掉的 | 原计划 | 砍的理由（Jobs：先砍再改） |
|---|---|---|
| `--gpt-border` `#E5E5E5` | 搜索证实 divider `#E5E5E5` | 与 `--gpt-hairline` 同一职责（分隔线），一档分隔线够了；全站只用 hairline |
| `--gpt-send-disabled` `#D7D7D7` | 搜索证实 disabled send `#D7D7D7` | 禁用态用黑钮 + `opacity` 实现，不新增 token；禁用态不是一个颜色决策 |
| `--gpt-shadow-card` | 计划 [E] `0 1px 2px rgba(0,0,0,0.06)` | ChatGPT 表面靠色调 + hairline 分隔，卡片不需要阴影；阴影是糖霜 |
| `--gpt-sidebar-active` 独立值 | 搜索证实激活 `#ECECEC` | 与 hover `#EFEFEF` 只差一档灰，手机上肉眼难辨；激活与 hover 共用一档（别名） |
| （另）气泡最大宽 `78%` | iOS 稿证实 78% | 不进 token 表，移入布局规格（`04-screens-v3.md` §3）——宽度不是颜色决策 |

### 4.4 未核实、留待真机的两项（不编造）

- **数据库助手黑条（C21）**：节点 id 在 claude-web-ref、tt-docs、IPA 模板中**零命中**。本版不写猜测选择器；实现用计算样式启发式兜底（`#chat` 内非 `.mes` 的近黑底直接子元素才处理，见 `04-screens-v3.md` §1.21），命中即处理、未命中即保持原生并记入已知限制。真机探查项 Q13。
- **实验室模式红条（C10）**：节点 id 同样零命中，但它位于已核实面板 `#left-nav-panel` 顶部。实现用计算样式启发式兜底（面板内饱和红色背景元素才处理），未命中即保持原生并记入已知限制。真机探查项 Q13。
- **其余 [E] 之外**：`#top-bar` 实高（probe #54）、`#send_textarea` 字号（probe #57）、viewport-fit（probe #55）、4 个外层 `.drawer` id（probe #35）——一律按计划走运行时实测 / 反查机制 / fallback，不写死。

### 4.5 与计划 §1.1 不一致的记录（执行中改 token 的留痕起点）

1. `--gpt-sidebar-hover` `#ECECEC` → `#EFEFEF`（搜索证实）。
2. `--gpt-text-3` `#8E8E93` → `#8F8F8F`（搜索证实）。
3. `--gpt-code` `#F4F4F4` → `#ECECEC`（行内值；代码块改走别名）。
4. 新增 `--gpt-send-disabled` 搜索值 `#D7D7D7` 后又砍掉（改为 opacity 实现）。
5. 计划 §1.1 的 `--gpt-shadow-card`、`--gpt-border`（无此 token，搜索建议值未采纳）不在本表。
6. 计划 §2.5 的三档断点文字“桌面 ≥701px”与 iPad 档重叠，设计冻结时修正为：手机 ≤700px / iPad 701–1024px / 桌面 ≥1025px（见 `04-screens-v3.md` §3）。

---

## 5. 透镜记录（本文件）

- **Jobs（设计取舍）：** token 从计划 25 个砍到核心 20 个 + 6 个别名；砍掉独立边框色、禁用态色、卡片阴影、侧栏激活色；第一眼识别只靠白底 + 浅灰侧栏 + 无气泡助手消息三样。
- **Karpathy（工程简单）：** 别名一律 `var()`，不引入新值；对比度用 Python WCAG 公式重算，不凭肉眼；[E] 值逐个复核，证实了才升 [W]，证实不了的继续标 [E] 或砍掉。
- **Graham（范围）：** 不做深色 token、不做新 token 体系、不承诺未核实值的精确度；两项未核实元素（黑条、红条）不编造选择器，启发式兜底 + 已知限制。

---

*任务 2.1、2.2 完成。下一文件：`design/04-screens-v3.md`（任务 2.3–2.7）。*
