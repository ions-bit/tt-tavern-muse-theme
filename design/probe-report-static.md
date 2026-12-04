# P0 静态探查报告（STATIC PROBE）— TT Tavern Muse 主题 v2.0.0

> **探查性质：纯静态。** 未使用真机、未使用 live browser。所有结论来自三处静态来源的 grep / 阅读：
> - `~/workspace/claude-web-ref/`（Claude Web 2.0，`loader-2.0.178.js` + 模块 JS + `styles/day-mobile.css` / `day-pc.css`；注：`loader-*.js` 历史版本文件已排除在证据之外，只用当前版模块文件）
> - `~/workspace/tt-tavern-ipa/Payload/TauriTavern.app/assets/`（IPA 解包实测路径；计划正文写的 `~/workspace/tt-tavern-ipa/assets/...` 路径不存在，实际在 `Payload/TauriTavern.app/assets/` 下）
> - 技能：`sillytavern-api-reference`、`sillytavern-extension-builder`、`sillytavern-runtime-debug`、`sillytavern-embedded-ui`、`ios-safari-quirks`
>
> 日期：2026-12-05。计划依据：`PROJECT_PLAN_V2.md` §3、§6；`design/02-tokens-components.md`；`design/03-layout-motion.md` §6（Q1–Q12）。
>
> **计数：验证表共 58 行 — VERIFIED-IN-REF 49 / MENTIONED-IN-DOCS 2 / UNVERIFIED 7。**
> 最大发现：**`#send_button` 在全部静态来源中零命中；TT 的发送钮实际是 `#send_but`**（见 §2）。

---

## 1. 逐选择器验证表

状态定义：**VERIFIED-IN-REF** = claude-web-ref 源码中有该选择器的实际使用（querySelector / CSS 规则 / 事件委托），并给出文件:行；**MENTIONED-IN-DOCS** = 只在 tt-docs/技能文档中提及，无源码级使用证据；**UNVERIFIED** = 静态来源中无证据，需真机探查。

### 1.1 计划 §3.4 核心选择器

| # | 选择器 / 结构 | 状态 | 证据（原文引用 + 文件:行） |
|---|---|---|---|
| 1 | `#chat`（消息容器） | VERIFIED-IN-REF | `doc.querySelectorAll('#chat > .mes')` — `claude-web-ref/index.js:1607`；另 `chat-tools.js:140` `boundChat?.querySelectorAll(':scope > .mes[mesid]')`；tt-docs 亦确认：`#chat > .mes` 是可丢弃投影 — `tt-docs/references/API/ChatSurface.md:3` |
| 2 | `.mes`（消息行） | VERIFIED-IN-REF | 同上；`index.js:2654` 正则 `/#chat\s*>\|\.mes(?:_\|\b)\|\.last_mes\b/`；`index.js:5042` `message.getAttribute("mesid")` |
| 3 | `.mes_block`（气泡体） | VERIFIED-IN-REF | `.mes[is_user="false"] .mes_block {` — `claude-web-ref/styles/day-mobile.css:466`；另 `:1695`、`:1792`、`:2094`（`#chat > .mes .mes_block`）；`day-pc.css:393` 同款 |
| 4 | `.mes_text`（正文） | VERIFIED-IN-REF | `.mes_text` — `claude-web-ref/chat-tools.js:206`（`start.closest('.mes_text')`）；`index.js:1187`；`styles/day-mobile.css:2094`（`#chat > .mes .mes_text`） |
| 5 | `#send_form`（发送区） | VERIFIED-IN-REF | `#send_form>.cw-b34-nav` — `claude-web-ref/chat-tools-style.js:20`；`index.js:539`（监控列表含 `'#send_form'`）；`index.js:1678` `querySelector('#send_form')`；tt-docs：`#form_sheld` 隐藏规则见 `MobileStyleAdaptation.md:89` |
| 6 | `#send_textarea`（输入框） | VERIFIED-IN-REF | `hostDocument.querySelector('#send_textarea')` — `claude-web-ref/index.js:4544`、`:4597`、`:10281`；`#send_textarea {` — `styles/day-mobile.css:220`；`ios-composer-focus.js:9` `closest?.('#send_textarea')` |
| 7 | `#send_button`（计划 §4.2 写法） | **UNVERIFIED — 该选择器不存在** | 在 `claude-web-ref/`（全部 JS/CSS，含 loader 历史文件）与全部 tt-docs 中 grep `send_button` / `#send_button`：**零命中**。TT 实际发送钮是 `#send_but`（见 §2） |
| 8 | `#send_but`（TT 真实发送钮） | VERIFIED-IN-REF | `#send_but { … width:32px; height:32px; border-radius:var(--cw-radius-circle) }` — `claude-web-ref/styles/day-mobile.css:280`；`html body #send_but { flex:0 0 32px !important; … }` — `day-mobile.css:2173`；`'#send_but, [id*="send_but"], #send_form [type="submit"]'` — `index.js:6734`；tt-docs 定论见下行 |
| 9 | `#mes_stop`（停止生成钮） | VERIFIED-IN-REF | `const stop = hostDocument.getElementById('mes_stop');` — `claude-web-ref/index.js:4943`；`#mes_stop {` 紧跟 `#send_but` 规则 — `styles/day-mobile.css:298` 起 |
| 10 | `#top-settings-holder`（顶栏抽屉容器） | VERIFIED-IN-REF | `[...doc.querySelectorAll('#top-settings-holder>.drawer:not(#persona-management-button)')]` — `claude-web-ref/official-layout.js:1269`；`index.js:611` `body:has(#top-settings-holder > .drawer > .drawer-content.openDrawer)`；tt-docs：`#top-settings-holder > .drawer` — `tt-docs/references/API/Layout.md:48` |
| 11 | `.drawer` | VERIFIED-IN-REF | `panel.closest('.drawer')?.querySelector(':scope > .drawer-toggle')` — `claude-web-ref/official-layout.js:74`；`official-layout.js:1574` `n.matches('.drawer')` |
| 12 | `.drawer-content` | VERIFIED-IN-REF | `#top-settings-holder > .drawer > .drawer-content.openDrawer` — `claude-web-ref/index.js:611`；`official-layout.js:1423` `doc.querySelectorAll('#top-settings-holder > .drawer > .drawer-content')` |
| 13 | `.openDrawer` | VERIFIED-IN-REF | `panel.classList.contains('openDrawer')` — `claude-web-ref/index.js:625`；`#completion_prompt_manager_popup.openDrawer` — `index.js:610`；`official-layout.js:1423` 同款 |
| 14 | `.drawer-toggle`（抽屉开关） | VERIFIED-IN-REF | `const nativeToggle = panel => panel.closest('.drawer')?.querySelector(':scope > .drawer-toggle');` — `claude-web-ref/official-layout.js:74`；另 `official-layout.js:1732` `e.target.closest?.('.drawer-toggle')`；ST 规则：“ST resolves toggle.parent().find('.drawer-content')” — `official-layout.js:15`（注释） |
| 15 | `.drawer-icon`（抽屉图标） | VERIFIED-IN-REF | `"#advanced-formatting-button .drawer-icon"` — `claude-web-ref/halloween-style.js:63`（另 `:68`、`:73`、`:78` 同款四条）；`official-layout.js:1430` `toggle?.querySelector('.drawer-icon')` |
| 16 | `#top-bar`（顶栏） | VERIFIED-IN-REF | `html[data-claude-bg-transparent="on"] #top-bar#top-bar,` — `claude-web-ref/index.js:2883`；顶级节点清单 `'#sheld,#top-settings-holder,#top-bar,#movingDivs,#bg1,…'` — `index.js:10955`；注释实测：“#top-bar 不一样：查过 DOM，它跟 #top-settings-holder 是平级” — `index.js:2965` |
| 17 | `#sheld`（主区） | VERIFIED-IN-REF | `for (const sel of ['#sheld', '#form_sheld'])` — `claude-web-ref/index.js:572`；`const container = hostDocument.querySelector('#sheld')` — `index.js:5816`；注释实测：“#sheld 的实际渲染盒子（position:absolute，铺满整个 #sheld 区域）” — `index.js:2918–2919` |
| 18 | `#form_sheld`（输入区容器，`#sheld` 子元素） | VERIFIED-IN-REF | `html body #form_sheld :is(#send_form, form)` — `claude-web-ref/index.js:2772`；`index.js:539` 监控列表含 `'#form_sheld'`；tt-docs：“#chat 里的文本框持有焦点时（如编辑消息），#form_sheld 隐藏” — `tt-docs/references/CurrentState/MobileStyleAdaptation.md:89` |

### 1.2 抽屉内容面板 id（`.drawer-content` 的 id，决定面板级样式挂载点）

| # | 选择器 / 结构 | 状态 | 证据 |
|---|---|---|---|
| 19 | `#left-nav-panel`（预设） | VERIFIED-IN-REF | `['left-nav-panel', '预设', 'Presets']` — `claude-web-ref/official-layout.js:22`；`official-drawers.js:1228` `if(panel.id==='left-nav-panel'){promptRows(panel);…}` |
| 20 | `#rm_api_block`（API 连接） | VERIFIED-IN-REF | `['rm_api_block', 'API 连接', 'API connection']` — `claude-web-ref/official-layout.js:22`；`official-drawers.js:1225` 映射表含 `rm_api_block:api` |
| 21 | `#AdvancedFormatting`（格式化） | VERIFIED-IN-REF | `['AdvancedFormatting', '格式化', 'Formatting']` — `claude-web-ref/official-layout.js:23`；`official-drawers.js:1225` 含 `AdvancedFormatting:formatting` |
| 22 | `#WorldInfo`（世界书） | VERIFIED-IN-REF | `['WorldInfo', '世界书', 'World info']` — `claude-web-ref/official-layout.js:23`；`official-drawers.js:1225` 含 `WorldInfo:world` |
| 23 | `#Backgrounds`（背景） | VERIFIED-IN-REF | `['Backgrounds', '背景', 'Backgrounds']` — `claude-web-ref/official-layout.js:24`；`official-drawers.js:1225` 含 `Backgrounds:backgrounds` |
| 24 | `#rm_extensions_block`（扩展） | VERIFIED-IN-REF | `['rm_extensions_block', '扩展', 'Extensions']` — `claude-web-ref/official-layout.js:24`；`official-layout.js:1294` `doc.querySelectorAll('#rm_extensions_block .cw-v4-extension-item…')` |
| 25 | `#right-nav-panel`（角色卡） | VERIFIED-IN-REF | `['right-nav-panel', '角色卡', 'Characters']` — `claude-web-ref/official-layout.js:25`；`official-drawers.js:1229` `if(panel.id==='right-nav-panel'){characterRows(panel);…}`；另 `index.js:3478` `#right-nav-panelheader,#CharListButtonAndHotSwaps` |
| 26 | `#PersonaManagement`（用户角色） | VERIFIED-IN-REF | `['PersonaManagement', '用户角色', 'Personas']` — `claude-web-ref/official-layout.js:25`；`official-drawers.js:1225` 含 `PersonaManagement:personas` |
| 27 | `#user-settings-block`（偏好设置） | VERIFIED-IN-REF | `['user-settings-block', '偏好设置', 'Preferences']` — `claude-web-ref/official-layout.js:26`；`index.js:3488` `html body.${MOBILE_LAYOUT_CLASS} #user-settings-block`；`index.js:3508` `#user-settings-block #UI-language-block` |

### 1.3 抽屉外层 `.drawer` 的 id（顶栏入口按钮所在节点，决定“点哪个开抽屉”）

| # | 选择器 / 结构 | 状态 | 证据 |
|---|---|---|---|
| 28 | `#advanced-formatting-button` | VERIFIED-IN-REF | `railMoreDefaults=new Set(['advanced-formatting-button','user-settings-button','backgrounds-button','extensions-settings-button'])` — `claude-web-ref/official-layout.js:1264` |
| 29 | `#user-settings-button` | VERIFIED-IN-REF | 同上 `official-layout.js:1264`；另 `openDrawerById('user-settings-button')` — `official-layout.js:2268` |
| 30 | `#backgrounds-button` | VERIFIED-IN-REF | 同上 `official-layout.js:1264`；`"#backgrounds-button .drawer-icon"` — `halloween-style.js:73` |
| 31 | `#extensions-settings-button` | VERIFIED-IN-REF | 同上 `official-layout.js:1264`；`openDrawerById` 白名单含 `'extensions-settings-button'` — `index.js:11332` |
| 32 | `#persona-management-button` | VERIFIED-IN-REF | `doc.querySelectorAll('#top-settings-holder>.drawer:not(#persona-management-button)')` — `claude-web-ref/official-layout.js:1269`；`#persona-management-button > .drawer-toggle` — `official-layout.js:2248` |
| 33 | `#rightNavHolder`（角色抽屉外层） | VERIFIED-IN-REF | `const chars = doc.getElementById('rightNavHolder');` — `claude-web-ref/official-web.js:343`；`> #rightNavHolder > .drawer-content.openDrawer` — `index.js:3466`；`openDrawerById` 白名单含 `'rightNavHolder'` — `index.js:11332` |
| 34 | `#sys-settings-button`（系统设置入口） | VERIFIED-IN-REF | `if (!['sys-settings-button', 'rightNavHolder', 'extensions-settings-button'].includes(id)) return;` — `claude-web-ref/index.js:11332`；`[data-target="sys-settings-button"]` — `index.js:2861` |
| 35 | 预设 / API / 世界书 / 角色卡四个抽屉的**外层 `.drawer` id** | **UNVERIFIED** | 内容面板 id（#19–#22、#25）已核实，但其父级 `.drawer` 的 id 在 claude-web-ref 中**未出现**。CW 只枚举 `#top-settings-holder>.drawer` 时取 `n.id`（`official-layout.js:1269`），未列出这四个的 id；`openDrawerById`（`official-layout.js:2244`）只对已知 id 有效。**可用替代（已核实机制）**：用已核实内容 id 反查外层——`document.querySelector('#left-nav-panel').closest('.drawer')?.querySelector(':scope > .drawer-toggle')`，机制依据 `official-layout.js:74` 的 `nativeToggle` 写法 |

### 1.4 顶栏 / 菜单 / 头像 / 弹窗挂载点

| # | 选择器 / 结构 | 状态 | 证据 |
|---|---|---|---|
| 36 | `#options_button`（选项菜单钮） | VERIFIED-IN-REF | `'#options_button,#extensionsMenuButton,#send_but,…'` — `claude-web-ref/halloween-scene.js:76`；`e.target.closest?.('#extensionsMenuButton, #options_button')` — `official-layout.js:2345` |
| 37 | `#extensionsMenuButton` + `#extensionsMenu` | VERIFIED-IN-REF | `win.jQuery?.('#extensionsMenu').hide()` — `claude-web-ref/official-layout.js:2169`；`e.target.closest?.('#extensionsMenu .list-group-item')` — `official-layout.js:2190`；顶级节点清单含 `#extensionsMenu` — `index.js:10955` |
| 38 | `.mesAvatarWrapper .avatar img`（消息内角色头像） | VERIFIED-IN-REF | `message.querySelector(':scope > .mesAvatarWrapper .avatar img')` — `claude-web-ref/index.js:5285`；`#chat > .mes.… .mesAvatarWrapper .avatar img` — `index.js:3207–3214` |
| 39 | `dialog.popup` + `.popup-content` + `.popup-button-ok` / `.popup-button-cancel`（弹窗挂载） | VERIFIED-IN-REF | `dialog[open]` 查找 + `popup.querySelector('.popup-input')` + `.popup-button-ok` — `claude-web-ref/official-interface-refinements.js:99`；`SHEET_POPUP = 'dialog.popup:is(.wide_dialogue_popup,.wider_dialogue_popup,.large_dialogue_popup)…'` — `official-layout.js:2394`；`d.querySelector('.popup-content')` — `official-layout.js:2401`；`session.popup` + `.popup-body` — `official-extension-settings.js:69` |
| 40 | `#character_popup`（角色编辑弹窗） | VERIFIED-IN-REF | 顶级节点清单含 `#character_popup` — `claude-web-ref/index.js:10955`；`'#character_popup_ok,#character_cross,…'` — `official-drawers.js:825` |
| 41 | `#dialogue_del_mes` / `#dialogue_del_mes_ok` / `#dialogue_del_mes_cancel`（删除确认） | VERIFIED-IN-REF | `doc.getElementById('dialogue_del_mes_ok')?.click()` — `claude-web-ref/official-layout.js:1993`；`doc.getElementById('dialogue_del_mes')` — `official-layout.js:2004`；`'#dialogue_del_mes_cancel'` — `halloween-scene.js:663` |
| 42 | `#completion_prompt_manager_popup`（提示词管理器弹窗） | VERIFIED-IN-REF | `html:has(#completion_prompt_manager_popup.openDrawer)` — `claude-web-ref/index.js:610`；`#completion_prompt_manager_popup.openDrawer` — `official-layout.js:1819` |

### 1.5 开关 / 列表行 / 消息操作行 / 输入区子结构 / 其他

| # | 选择器 / 结构 | 状态 | 证据 |
|---|---|---|---|
| 43 | 开关（toggle / switch）——TT 原生设置行内开关的具体选择器 | **MENTIONED-IN-DOCS** | 只有通用模式证据，无 TT 原生开关选择器：CW 自身面板用 `<input type="checkbox">`（如 `index.js:12222` `#claude-web-enabled`、`index.js:12337` `#claude-web-motion`，均为 CW 自有节点）；扩展设置行里“单个 checkbox 即 toggle”的归类规则见 `official-extension-settings.js:171`（`lab.querySelectorAll('input[type=checkbox]').length===1` → `kind:'toggle'`）。**TT 原生设置抽屉里的开关节点 id/class 未在任何静态来源出现**，见 §6 Q11 探查项 |
| 44 | `#extensionsMenu .list-group-item`（菜单列表行） | VERIFIED-IN-REF | `e.target.closest?.('#extensionsMenu .list-group-item')` — `claude-web-ref/official-layout.js:2190` |
| 45 | `.inline-drawer` / `.inline-drawer-content` / `.inline-drawer-header`（抽屉内分组行） | VERIFIED-IN-REF | `entry.querySelector('.inline-drawer-content')` — `claude-web-ref/official-layout.js:966`；`official-drawers.js:303` `biasBlock.querySelector('.inline-drawer-content')`；`official-drawers.js:1137` `source.querySelector(':scope>.inline-drawer')` |
| 46 | `.mes_buttons` / `.extraMesButtons` / `.mes_edit_buttons`（消息操作行） | VERIFIED-IN-REF | `const controls='.mes_buttons,.extraMesButtons,.mes_edit_buttons,.swipe_left,.swipe_right,.swipes-counter';` — `claude-web-ref/halloween-scene.js:281`；`html body … #chat > .mes .mes_buttons` — `index.js:3242` |
| 47 | `.mes_copy` / `.mes_edit` / `.mes_edit_delete` / `.mes_narrate`（消息操作按钮） | VERIFIED-IN-REF | `b.closest('.mes')?.getAttribute('mesid')` 前的 `e.target.closest?.('.mes_copy')` — `claude-web-ref/chat-tools.js:54`；`'#options_button,#extensionsMenuButton,#send_but,.mes_copy,.mes_edit,.mes_narrate,.mes_edit_delete,…'` — `halloween-scene.js:76` |
| 48 | `.swipe_left` / `.swipe_right` / `.swipes-counter`（滑动切换） | VERIFIED-IN-REF | 同上 `halloween-scene.js:281`；`#chat > .mes[is_user="false"] > .swipe_left` — `index.js:2711` |
| 49 | `#leftSendForm` / `#rightSendForm`（`#send_form` 内左右子区） | VERIFIED-IN-REF | `#send_form:has(#send_textarea:focus, #send_but:hover) #leftSendForm:has(#input_helper_toolbar)` — `claude-web-ref/styles/day-mobile.css:62`；`#rightSendForm > #quick-reply-rocket-button` — `day-mobile.css:78`；`#leftSendForm .fa-solid, #rightSendForm .fa-solid:not(#send_but)` — `day-mobile.css:260` |
| 50 | `#input_helper_toolbar` / `#quick-reply-rocket-button`（输入区附件） | VERIFIED-IN-REF | 同上 `day-mobile.css:62`、`:78` |
| 51 | `.welcomePanel`（`#chat` 内欢迎面板） | VERIFIED-IN-REF | `body:not(.clawd-welcome) #chat > .welcomePanel` — `claude-web-ref/index.js:2854` |
| 52 | `#chat` 本身就是滚动容器（`scrollTop` / `scrollHeight` 直接读写 `#chat`） | VERIFIED-IN-REF | `chat.scrollTop = chat.scrollHeight` — `claude-web-ref/index.js:5126`；`chat.scrollHeight - chat.clientHeight - chat.scrollTop <= BOTTOM_PX` — `index.js:5048`；tt-docs：“`#chat` 的原生滚动只由 ChatSurface 写入” — `tt-docs/references/FrontendHostContract.md:220` |
| 53 | `chat_virtualization_enabled`（虚拟化开关，默认 false） | MENTIONED-IN-DOCS | “`chat_virtualization_enabled=false` 是默认值并保持上游 Show More 语义；TauriTavern Settings 的‘聊天 DOM 虚拟化’开关直接绑定这个布尔值并在保存后 reload。用户显式开启后，experimental bounded 使用 TanStack 几何提交 `V ∪ T`，true tail 常驻且 `.mes` 上界为 `32 + 1`。” — `tt-docs/references/FrontendGuide.md:194`。另见 §4 |
| 54 | `#top-bar` 实高 = 56px | **UNVERIFIED** | 56px 只在 CW 代码里作为 fallback 出现（`header?.bottom||56` — `claude-web-ref/halloween-scene.js:140`），不是实测值；无任何 `#top-bar` 高度的 computed-style 记录。设计文件 03 §2.1/§2.2 的全部偏移量都建立在此假设上，需真机量取（Q3） |
| 55 | 宿主 viewport 含 `viewport-fit=cover`（`env(safe-area-inset-*)` 生效前提） | **UNVERIFIED** | 全部 tt-docs 与 claude-web-ref 中无 `viewport-fit` 字样。tt-docs 只说 `--tt-inset-*` 是 `env(safe-area-inset-*, 0px)` 的别名（`Layout.md` 旧契约节），且 `safeInsets` 全为 0（见 §5）。设计 03 §1.1 的安全区公式前提未证实 |
| 56 | 独立“对话 / 聊天列表”抽屉 id | **UNVERIFIED** | CW 的抽屉内容 id 表（`official-layout.js:22–26`，#19–#27）中**没有对话列表抽屉**；聊天列表出现在 `#right-nav-panel` 内部（`#right-nav-panelheader,#CharListButtonAndHotSwaps,.scrollableInner` — `index.js:3478`）。“对话”入口是角色面板内的一个区域，不是独立抽屉——标签栏映射（设计 02 §3.6 槽 1/槽 2）需据此重定，见 §3 |
| 57 | `#send_textarea` 计算字号 ≥ 16px | **UNVERIFIED** | 无任何 `#send_textarea` 字号的实测记录。iOS 规则本身已证实（`ios-safari-quirks` SKILL.md:167–169：“Font size < 16px triggers auto-zoom on input focus”），但 TT 该输入框的实际字号未知，需真机读 computed style（Q12） |
| 58 | TT 原生设置行内开关的具体选择器（与 #43 的另一面：C11 绑定目标） | **UNVERIFIED** | 与 #43 同一缺口：通用 checkbox 模式有文档，TT 设置抽屉（`#user-settings-block`）内每一行的开关节点选择器无证据。C11 若要动 TT 原生开关，必须等探查（见 §7） |

**表后纠正（影响计划 §3.4 与设计 02 §3.5）：**
- 计划 §3.4 写“`#send_button`”为发送钮——**错**。TT 发送钮是 `#send_but`（见 §2）。计划 §3.4 与设计 02 §3.5、C5 的绑定必须改为 `#send_but`，否则样式挂到不存在的节点上。
- 计划 §3.4 写“顶栏抽屉按钮、设置面板、世界书、角色卡等具体抽屉的 id/class 未核实”——现已部分核实：9 个内容面板 id（#19–#27）与 7 个外层 `.drawer` id（#28–#34）已核实；仍未核实的是 4 个外层 id（#35）与对话列表抽屉（#56）。
- 计划正文引用的 IPA 路径 `~/workspace/tt-tavern-ipa/assets/...` 与实际不符，实际为 `~/workspace/tt-tavern-ipa/Payload/TauriTavern.app/assets/...`（计划 §9 来源路径需订正）。

---

## 2. 发送钮：`#send_button` 不存在，TT 用 `#send_but`

**结论：`#send_button`（或任何含 `send_button` 的选择器）在 claude-web-ref 全部文件与全部 tt-docs 中零命中。TT 的发送钮是 `#send_but`。**

证据链：

1. **tt-docs 定论**（最权威）：“The send button `#send_but` calls `sendTextareaMessage`, which leads to `Generate`.” — `tt-tavern-ipa/Payload/TauriTavern.app/assets/default/skills/tt-frontend-map/references/features.md:8`。
2. **CW 的全部发送钮引用都用 `#send_but`**，无一用 `#send_button`：
   - `#send_but { color:#fff !important; background:var(--cw-mark) !important; … width:32px !important; height:32px !important; font-size:14px !important; … border-radius:var(--cw-radius-circle) !important; … }` — `claude-web-ref/styles/day-mobile.css:280–296`（注意：`font-size:14px` 说明它是 Font Awesome 图标字体字形，不是 SVG 箭头；`width/height 32px`，圆形）。
   - `html body #send_but { flex:0 0 32px !important; width:32px !important; min-width:32px !important; height:32px !important; min-height:32px !important; … }` — `day-mobile.css:2173–2179`。
   - 兜底选择器：`'#send_but, [id*="send_but"], #send_form [type="submit"]'` — `claude-web-ref/index.js:6734`；另 `halloween-scene.js:251` `t.closest?.('#send_but,#send_form [type="submit"]')`。即：发送钮也可用 `#send_form [type="submit"]` 命中（CW 在两处都把二者并列）。
3. **结构位置**：在 `#send_form` 内，`#rightSendForm` 子区一侧（`day-mobile.css:260` `#leftSendForm .fa-solid, #rightSendForm .fa-solid:not(#send_but)` 把 `#send_but` 与其他 `.fa-solid` 图标并列，说明它是 `#rightSendForm` 内的 Font Awesome 图标按钮）。
4. **停止态是另一个独立节点 `#mes_stop`**（不是 `#send_but` 变身）：`const stop = hostDocument.getElementById('mes_stop'); const active = hostDocument.body?.dataset.generating === 'true' || stop?.style.display === 'flex';` — `claude-web-ref/index.js:4943–4944`。设计 02 §3.5 的“停止态（同位置、同 36px 圆）”须改为：**生成中隐藏 `#send_but`、显示 `#mes_stop`**，两者是不同的 DOM 节点，需分别确认位置与尺寸。

**对设计的直接影响：**
- C5 绑定改为 `#send_but`；设计值（36px 浅蓝圆 + 黑色上箭头，输入非空时出现）可直接套在 `#send_but` 上，但须注意：原生 `#send_but` 是 32px + Font Awesome 字形图标——改成 36px + 黑色 SVG 上箭头时，要处理图标字体的隐藏/替换（CW 的做法是整钮重刷背景色；v2 若要换箭头图形，需真机确认字形节点的结构，见 §6 Q4）。
- 发送钮“输入文字时才出现”的可见性逻辑：静态证据未证实 TT 原生是否有此行为（CW 的 `day-mobile.css:62` 用的是 `te-input-onlySend` 主题 class 下的 `#send_form:has(#send_textarea:focus, #send_but:hover)` 规则，说明“仅发送态”是主题行为而非原生行为）。需真机确认原生 `#send_but` 在空输入时是否可见（Q4）。

---

## 3. 抽屉入口清单（决定标签栏 5 图标映射）

### 3.1 已核实：内容面板 id → 含义（`official-layout.js:22–26` 的 `ids` 表 + `official-drawers.js:1225` 的分发表）

| 功能 | 内容面板 id（`.drawer-content` 的 id） | 外层 `.drawer` id（入口按钮所在节点） | 打开方式（已核实机制） |
|---|---|---|---|
| 预设 | `#left-nav-panel` | **未核实（#35）** | 点外层 `.drawer-toggle`（机制见下） |
| API 连接 | `#rm_api_block` | **未核实（#35）** | 同上 |
| 格式化 | `#AdvancedFormatting` | `#advanced-formatting-button` | 同上 |
| 世界书 | `#WorldInfo` | **未核实（#35）** | 同上 |
| 背景 | `#Backgrounds` | `#backgrounds-button` | 同上 |
| 扩展 | `#rm_extensions_block` | `#extensions-settings-button` | 同上 |
| 角色卡 | `#right-nav-panel` | `#rightNavHolder` | 同上 |
| 用户角色 | `#PersonaManagement` | `#persona-management-button` | 同上 |
| 偏好设置 | `#user-settings-block` | `#user-settings-button`（另有 `#sys-settings-button`，见下） | 同上 |
| 对话 / 聊天列表 | **无独立抽屉**（#56） | — | 在 `#right-nav-panel` 内部（`#right-nav-panelheader,#CharListButtonAndHotSwaps,.scrollableInner` — `index.js:3478`） |

### 3.2 已核实的打开机制（可直接复用，无需猜）

- **点 toggle**：`const openDrawerById = id => { const t = doc.querySelector('#' + id + ' > .drawer-toggle'); if (!t) return; … t.click(); }` — `claude-web-ref/official-layout.js:2244`。即：任一抽屉 = `#{外层id} > .drawer-toggle` 的一次 click。
- **ST 原生解析规则**：`ST resolves toggle.parent().find('.drawer-content')` — `official-layout.js:15`（注释）。即 toggle 与 `.drawer-content` 是同一 `.drawer` 下的兄弟节点。
- **反查外层（已核实机制，补 #35 缺口）**：`panel.closest('.drawer')?.querySelector(':scope > .drawer-toggle')` — `official-layout.js:74`（`nativeToggle`）。因此四个未核实外层 id 的抽屉可用 `document.querySelector('#left-nav-panel').closest('.drawer')` 等方式定位，无需等探查也能写出可工作的代理点击——但外层 id 本身仍需真机确认后才能写进“写死 id”的代码。
- **抽屉内跳转（`data-target`）**：`.drawer-opener, .custom-drawer-opener` 上的 `[data-target="sys-settings-button"]` / `[data-target="rightNavHolder"]` / `[data-target="extensions-settings-button"]` — `index.js:2861`；另 `index.js:11332` 的白名单 `['sys-settings-button', 'rightNavHolder', 'extensions-settings-button']`。说明 `#sys-settings-button` 是“系统设置”抽屉的另一个入口 id（与 `#user-settings-button` 的关系需真机确认，见 §6 Q11）。
- **扩展面板入口**：扩展设置行挂在 `#rm_extensions_block` 内（`official-layout.js:1294`），CW 自身的设置节点 id 为 `claude-web-settings`（`official-layout.js:1300` 附近，`parent.id==='claude-web-settings'`）。v2 扩展的设置行将以同样方式出现，id 由扩展 manifest 名决定。

### 3.3 对标签栏 5 图标映射的影响（设计 02 §3.6 提案的修正）

设计 02 §3.6 的提案映射（槽 2 = 角色列表、槽 5 = 背景 + 扩展）基本成立，但有两处须改：

1. **没有“对话列表”独立抽屉**：槽 1“主聊天（关闭全部抽屉回到聊天）”仍成立（关闭抽屉 = 再点一次 toggle 或点 scrim/空白，机制见 `official-layout.js:1732` 附近的 toggle 处理）；但槽 2 若想指“对话列表”，它不在顶栏抽屉里，而在 `#right-nav-panel` 内部——点开角色抽屉后再切到对话列表是两步操作，标签栏一点直达需真机确认列表切换控件（Q11）。
2. **槽 5“背景 + 扩展”二合一有依据也有风险**：背景与扩展是两个独立抽屉（`#backgrounds-button` / `#extensions-settings-button`），点按打开背景抽屉、抽屉内切扩展的提案在静态上无依据（无证据表明背景抽屉内有切到扩展的控件）。更稳的 fallback：槽 5 点按打开背景抽屉，长按（或二次点按）打开扩展抽屉；或槽 5 只映射背景，扩展入口留在侧栏。最终以 Q11 探查为准。

---

## 4. 虚拟化：`#chat` 是否移除 / 重挂载 `.mes`

**结论分三层，缺一不可：**

### 4.1 默认关闭虚拟化（tt-docs 明文）

> “`chat_virtualization_enabled=false` 是默认值并保持上游 Show More 语义；TauriTavern Settings 的‘聊天 DOM 虚拟化’开关直接绑定这个布尔值并在保存后 reload。用户显式开启后，experimental bounded 使用 TanStack 几何提交 `V ∪ T`，true tail 常驻且 `.mes` 上界为 `32 + 1`。” — `tt-docs/references/FrontendGuide.md:194`

即：**默认状态下滚动不会移除 `.mes` 节点**（上游 Show More 语义：向上滚动到顶时通过 `showMoreMessages(n)` 追加更早的消息，而不是移除视口外的节点）。证据：CW 的 `jumpToId` 在目标消息不在 DOM 时调用 `await showMoreMessages(first-id+1)` 加载更早消息 — `claude-web-ref/chat-tools.js:172`；同款 `:202`。

### 4.2 即使默认关闭，`.mes` 节点仍会被重建（不是滚动触发，是删除 / 切换触发）

- **删除消息会重建其后全部消息**：CW 注释（TT 实测记录）：“TT 的 ChatSurface 删除第 k 条时会把 k 之后的消息全部换成新元素，TT 的 style.css 又给 `.mes` 设了 `content-visibility:auto` + 200px 占位；新元素第一次排版按占位算，聊天高度临时变小，浏览器把 scrollTop 压到新的最大值” — `claude-web-ref/index.js:5016–5020`（`installDeleteAnchor` 前的注释，明确标注“只在 TauriTavern 里装”）。
- **ChatSurface 契约**：“完整 `chat[]` 是数据事实，`#chat > .mes` 是可丢弃的有界投影” — `tt-docs/references/API/ChatSurface.md:3`；“有界模式下 `#chat` 的直接子元素只有楼层、spacer 与 style pins。其他直接子元素在下一次投影提交时 fault 当前有界 epoch” — 同文件“错误与事件边界”节；“mount/remount/content/runtime lifecycle 不发送 `MESSAGE_UPDATED`、`MORE_MESSAGES_LOADED`、`USER_MESSAGE_RENDERED` 或 `CHARACTER_MESSAGE_RENDERED`”——即重挂载是静默的，扩展无法靠 ST 事件察觉，只能靠 `MutationObserver`。
- **`.mes` 有 `content-visibility:auto` + 200px 占位**（TT 自带 `style.css`，CW 注释转述，`index.js:5016`）。这意味着即使节点不被移除，视口外消息的排版高度也是占位值——设计 03 §4.3 的 seen-set 方案仍需要，但理由不只是“虚拟化”，还包括删除重建与 `content-visibility` 占位。

### 4.3 `.mes` 的稳定 id：属性 `mesid`（不是 `id`，不是 `data-mesid`）

- 全部静态来源中，`.mes` 的稳定标识都是**普通属性 `mesid`**（小写，无 `data-` 前缀），取值为消息在 `chat[]` 中的数字下标：
  - `[...(boundChat?.querySelectorAll(':scope > .mes[mesid]')||[])].filter(n=>Number.isInteger(Number(n.getAttribute('mesid'))))` — `claude-web-ref/chat-tools.js:140`（`currentRows()`）。
  - `const id = Number(message.getAttribute("mesid"));` — `claude-web-ref/index.js:5042`。
  - `doc.querySelector('#chat > .mes[mesid="'+id+'"]')` — `chat-tools.js:202`。
- **`data-mesid`：零命中。`.mes` 上的 `id` 属性：零命中。** 设计 03 §4.3 写“P0 探查 Q5 核实 id 属性名，如 `id` / `data-mesid`”——静态证据已可收窄为 **`mesid`**，Q5 真机只需确认该属性在 TT 2.5.1 上仍存在且与 `chat[]` 下标一致，无需再排查 `id` / `data-mesid`。
- 另：`.mes` 有 `is_user` 属性（`"true"` / `"false"`）与 `type` 属性（如 `type="assistant_message"`，`styles/day-mobile.css:1645`），气泡样式应继续用 `[is_user="true"/"false"]` 区分用户/助手（CW 的全部气泡规则都这么写，如 `day-mobile.css:466`、`:1189`）。

### 4.4 对设计 03 §4.3（seen-set）的影响

seen-set 的 key 已可定为 `mesid` 属性值；但以下两点静态无法证实，仍需真机（Q5/Q10）：
- 用户**显式开启虚拟化开关后**，`.mes` 上界是否真是 33 条、滚动时是否静默重挂载（文档称 experimental bounded，`FrontendGuide.md:194`）；
- 长对话（≥200 条）下 `MutationObserver(subtree:true)` + seen-set 的实际帧率（Q10）。

---

## 5. 扩展契约核查（tt-docs）

### 5.1 Manifest 要求

- **根 `manifest.json` 必须是 JSON 对象**，否则候选不合法；discovery 跳过没有 `manifest.json` 的第三方目录：“discovery 只返回扩展名称与类型，跳过没有 `manifest.json` 的第三方目录；前端读取原始 `manifest.json`，只将成功加载的 JSON object 发布到可用扩展列表” — `tt-docs/references/CurrentState/ThirdPartyExtensions.md` §2.1。
- **candidate preflight** 要求“根 `manifest.json` 存在、是普通文件且为 JSON object；`display_name` / `version` / `author` 仅作为安装结果展示元数据提取，缺失或非字符串值不影响候选合法性”——同文件 §2.1。**即 `display_name` / `version` / `author` 不是必填项**（计划 §3.2 未写明此点，特此纠正）。
- **字段**：CW 自身 manifest（`claude-web-ref/manifest.json`）为：`display_name`、`loading_order`、`requires`、`optional`、`js`、`author`、`version`、`homePage`、`auto_update`。技能模板（`sillytavern-extension-builder/assets/templates/extension/manifest.json`）为：`display_name`、`loading_order`、`requires`、`optional`、`js`、`css`、`author`、`version`、`homePage`。**`css` 字段存在**（计划 §1 只提了 JS 以 module 加载、CSS 以 link 加载，与此一致）。
- **`js` / `css` 字段显式接受 `string` 或单元素 `string[]`；不为多元素数组建立新的加载顺序语义** — `ThirdPartyExtensions.md` §2.3。
- **安装**：只接受匿名可访问的 `http(s)` Git 远端；不接受 provider Web tree URL、query/fragment、URL userinfo、SSH 或 credential helper；未指定 ref 时用远端 `HEAD` — 同文件 §2.2。**计划 §3.2“安装只接受匿名可访问的 http(s) Git 远端”已核实，补充：GitHub 链接安装符合契约**。

### 5.2 激活时序（APP_READY）

- 启动链路：“`startOfflineExtensionsDiscovery()` 在 Host Ready 后请求 `/api/extensions/discover`……启动期先执行 `activateStartupSystemExtensions()`，只激活系统扩展；若存在启用中的 local/global third-party 扩展，则在 `APP_READY` 后执行 `activateDeferredThirdPartyExtensions()`” — `ThirdPartyExtensions.md` §2.1。**计划 §3.2“第三方扩展在 `APP_READY` 之后才激活（延迟激活）”已核实。**
- “third-party 扩展 discovery 可以提前，但 local/global third-party 模块求值不再阻塞 `APP_READY`”；“`APP_READY` 发出后，晚加载的 third-party 扩展仍可依赖 `eventSource` 对 `APP_READY` 的 auto-fire 语义完成 ready 钩子”；“`EXTENSION_SETTINGS_LOADED` 在存在待激活 third-party 扩展时会延后到 deferred activation 完成后再发出”——同文件 §2.1。**实现含义：扩展 JS 不得假设在 `APP_READY` 前执行；应监听 `eventSource` 的 `APP_READY`（auto-fire 保证晚加载也能收到），设置面板初始化应等 `EXTENSION_SETTINGS_LOADED`。**
- 资源路径：“对 third-party 扩展，最终 URL 为 `/scripts/extensions/third-party/<folder>/<path>`”；“JS 入口由 `asset-loader.js` 直接作为 `<script type="module" src="...">` 注入；CSS 默认直接 `<link rel="stylesheet" href="...">` 加载”——同文件 §2.3。**计划 §1/§3.2 的加载契约已核实。**

### 5.3 扩展存储 API（`window.__TAURITAVERN__.api.extension.store`）

已核实全部方法名（`tt-docs/references/API/Extension.md` §1–§2）：KV JSON — `getJson`、`tryGetJson`、`setJson`、`updateJson`（别名 `updateJSON`）、`renameKey`（别名 `updateKey`）、`deleteJson`、`listKeys`、`listTables`、`deleteTable`；Blob — `getBlob`、`getBlobStream`、`setBlob`、`deleteBlob`、`listBlobKeys`。命名规则：namespace / table / key 仅允许字符 `[A-Za-z0-9_.-]`、不能为空、不能以 `.` 开头、`.` / `..` 不允许（§3）。默认表为 `main`。**计划 §3.2 的 store 描述已核实；补充：localStorage 与本 API 的区别已明文——localStorage 约 5MB 且不随数据目录备份/迁移，设置应优先写本 API（计划 §4.6 的“store + localStorage 双份”与此不冲突，但主份应为 store）。**

### 5.4 布局 API（`window.__TAURITAVERN__.api.layout`）

- 快照字段（`tt-docs/references/API/Layout.md`）：“宿主 `abiVersion: 2`；布局快照 `version: 2`”，字段：`timestampMs`、`viewport`、`safeFrame`、`safeInsets: { top: 0, right: 0, bottom: 0, left: 0 }`、`ime: { bottom: 0, viewportBottomInset: 0, keyboardOffset: 0 }`。“`safeInsets` 与 `ime` 表示视口内仍需页面自行避让的量，宿主已全部消费，因此为零。”**计划 §3.2“`safeInsets` 与 `ime` 均为 0——宿主已处理系统栏/刘海/键盘，扩展按普通浏览器页面布局，不做键盘占位”已逐字核实。**
- 方法：`layout.snapshot()`、`layout.subscribe(cb)`（订阅立即交付一次快照；最后一个订阅取消时移除监听）、`layout.capture()`（返回当前内容视口 PNG Blob，第一方 Project Contract）。
- CSS 别名：`--doc-height`（`100dvh`，不支持时 `100vh`）；`--tt-inset-*` 是 `env(safe-area-inset-*, 0px)` 的别名；`--tt-viewport-bottom-inset` 是 `--tt-inset-bottom` 的别名；已移除：`--tt-ime-bottom`、`--tt-base-viewport-height`、`ime.activeSurface`、`ime.kind`。**设计 03 §1.1 若用 `env(safe-area-inset-bottom)`，须先确认宿主 viewport 含 `viewport-fit=cover`（未证实，#55）；否则应改读 layout API 的 `safeInsets`——但该值恒为 0，所以两种写法在当前宿主上结果相同（都是 0），安全区公式的真正风险是 iOS 系统级 Home Indicator 区域是否已被宿主消费，需真机确认（Q3）。**

### 5.5 iOS 27.1+ 原生抽屉栏模式

- “iOS 27.1+ 上，系统在内容视口之外给出 bar 区域时（目前为 iPhone Duo），宿主把页面顶层抽屉（`#top-settings-holder > .drawer`）的入口画成原生按钮，页面没有顶栏：扩展加入的顶层抽屉同样出现，使用通用图标，名称取抽屉图标的 `title`。主题对顶栏与抽屉开关的样式不生效。” — `tt-docs/references/API/Layout.md`“原生抽屉栏”节。**计划 §3.2 该条已逐字核实。**
- 检测信号：`data-tt-drawer-bar` 属性写在根元素上（值 `left` / `right` / `top`），“宿主在系统 bar 区域绘制抽屉按钮时写在根元素上（`left`/`right`/`top`），页面没有顶栏” — `tt-docs/references/FrontendHostContract.md:369`。
- 实现位置：`src/scripts/drawer-bar.js`：宿主在系统 bar 区域绘制抽屉按钮时，发布顶层抽屉并转发原生点按；另 `FrontendGuide.md:363`：“快照宣告 `drawerBar` 时，`drawer-bar.js` 把顶层抽屉发布给原生抽屉栏，页面隐藏自己的顶栏。”
- **对设计的影响**：设计 03 §3.9 末尾“iOS 27.1+ 原生抽屉栏模式”段正确，但需补两点——(a) 该模式目前仅 iPhone Duo 有系统 bar 区域，普通 iPhone（无 bar 区域）不受影响，Q2 探查须在目标机型上确认是否有 bar 区域；(b) 扩展若加入自己的顶层抽屉（v2 不计划加入），其图标与名称取自抽屉图标的 `title`——v2 的侧栏不是顶层抽屉（是 JS 新建浮层），不受此条影响，但**汉堡触发器若依赖 `#top-bar` 内的按钮，在 drawer-bar 模式下无顶栏可点**，侧栏入口须有不依赖顶栏的 fallback（见 §6 Q2）。

### 5.6 弹窗模板结构（IPA 前端模板）

- 模板在 `Payload/TauriTavern.app/assets/frontend-templates/`（约 50 个 HTML 片段）。已读 `installExtension.html` 与 `thirdPartyExtensionWarning.html`：**两者都是裸片段**（`<h3>` / `<p>`，无外层 `dialog` / `.popup` 包装、无 id、无 class 钩子），挂载与弹窗壳由宿主 JS 负责。**计划 §3.4“弹窗模板结构以这些模板为准”已核实，但须明确：模板只定弹窗“内容”，不定弹窗“壳”——壳是运行时 `dialog.popup` + `.popup-content`（已核实，#39），C8 样式应挂在壳上，而非模板片段上。**
- 另：模板 `welcome.html` / `welcomePanel.html` 与 `#chat > .welcomePanel`（#51）相关；`wandMenu.html` / `wandButton.html` 与 `#options_button` 菜单相关——未逐一细读，C8 实现时按需再查。

### 5.7 主题 JSON schema（Dark Lite.json 已读）

`Payload/TauriTavern.app/assets/default/content/themes/Dark Lite.json` 全部 35 个字段与计划 §3.3 所列一致（`name`、`blur_strength`、`main_text_color`、`italics_text_color`、`underline_text_color`、`quote_text_color`、`blur_tint_color`、`chat_tint_color`、`user_mes_blur_tint_color`、`bot_mes_blur_tint_color`、`shadow_color`、`shadow_width`、`border_color`、`font_scale`、`fast_ui_mode`、`waifuMode`、`avatar_style`、`chat_display`、`noShadows`、`chat_width`、`timer_enabled`、`timestamps_enabled`、`timestamp_model_icon`、`mesIDDisplay_enabled`、`hideChatAvatars_enabled`、`message_token_count_enabled`、`expand_message_actions`、`enableZenSliders`、`enableLabMode`、`hotswap_enabled`、`custom_css`、`bogus_folders`、`reduced_motion`、`compact_input_area`）。实测值举例：`avatar_style: 0`、`chat_width: 50`、`font_scale: 1`、`compact_input_area: true`。**计划 §3.3 schema 已核实；补充：`avatar_style` 为数字枚举（0/1/2/3，CW 代码 `index.js:1671–1674`：1 = big-avatars、2 = square-avatars、3 = rounded-avatars），设计 02 §1.7 写“圆形（`50%`）”须翻译为对应枚举值，真机确认哪个值等于圆形（Q10 探查项之外，见 §6 Q10 备注）。**

---

## 6. NEEDS REAL-DEVICE PROBE 清单（设计 03 §6 Q1–Q12，逐项转写为真机检查）

静态证据**未能**解决以下全部 12 项（Q5 的 id 属性名已由静态收窄为 `mesid`，其余部分仍需真机确认）。每项写明：在手机上做什么、观察什么、通过标准是什么。

| # | 真机检查（做什么 → 观察什么） | 通过标准 / 影响的决定 |
|---|---|---|
| Q1 | 在 TT 里打开探查页（或 Safari 远程调试），选中 `#top-settings-holder` 及其子 `.drawer` / `.drawer-content`，逐项读 `tagName`、`classList`、computed `overflow` / `will-change` / `transform`，并记录 `#top-settings-holder` 自身的 computed `overflow` 与 `will-change`。 | 若容器有 `will-change:transform` 或 `overflow` 非 visible，设计 03 §1 原则 1（面板不塞进该容器）与 §4.6（容器禁 `will-change`）成立且必须执行；若容器干净，C1 仍按现有方案做（不放宽）。 |
| Q2 | 在目标 iPhone 上确认有无系统 bar 区域（是否为 iPhone Duo / iOS 27.1+）：读 `document.documentElement` 有无 `data-tt-drawer-bar` 属性（值 `left`/`right`/`top`）；分别在有/无 bar 区域时点原生抽屉按钮，看侧栏能否打开；再确认扩展 JS 注入的汉堡触发器在无顶栏模式下是否还存在、可点。 | 若 `data-tt-drawer-bar` 存在且页面无顶栏，设计 03 §2.2 的手机侧栏触发方式须改道（汉堡不能依赖 `#top-bar`）；若不存在，按现有设计做。普通 iPhone 预期为后者。 |
| Q3 | 量 `#top-bar` 的实高（`getBoundingClientRect().height`，预期设计值 56px）；量 `#sheld` 的 `offsetTop` 与 `position` 计算值；确认 `#top-bar` 与 `#sheld` 确为 body 级兄弟节点；读 `window.__TAURITAVERN__.api.layout.snapshot()` 的 `safeInsets` 与 `viewport`；检查宿主 viewport meta 是否含 `viewport-fit=cover`（读 `document.querySelector('meta[name=viewport]')`）。 | `#top-bar` 实高 = 设计 03 §2.1/§2.2 全部偏移量（面板 `top`、标签栏底边、`#chat` 留空 152px 公式）的基准；若实高 ≠ 56px，全部偏移量按实测重算。`safeInsets` 预期全 0（与文档一致）。 |
| Q4 | 点开输入区：读 `#send_form` 的 computed `position`（fixed 还是流内）与 `bottom` 值；确认 `#send_but` 是否存在、在不在 `#send_form` 内、在 `#rightSendForm` 内还是直接子节点；输入框为空时 `#send_but` 是否可见（`display` / `visibility` / `opacity`）；输入一个字后是否出现、有无原生显隐动画；`#send_but` 内的图标节点结构（Font Awesome 字形 `<i>` 还是 SVG）；生成中 `#mes_stop` 是否出现、位置是否与 `#send_but` 相同；麦克风按钮是否存在（CW 证据中未见原生麦克风节点）。 | 决定：发送钮 36px 槽位能否直接套在 `#send_but` 上；空输入隐藏逻辑是原生已有还是扩展要补；箭头图形替换方式（字形隐藏 + SVG 注入）；停止钮是改 `#mes_stop` 样式还是另建；麦克风占位是否保留。 |
| Q5 | 打开一个 ≥50 条消息的对话，上下滚动：观察 `.mes` 节点数是否随滚动增减（`document.querySelectorAll('#chat > .mes').length` 在顶/中/底三处读数）；读任一 `.mes` 的 `mesid` 属性值并与 `SillyTavern.getContext().chat` 下标对照；再到 TT 设置里打开“聊天 DOM 虚拟化”开关、重载后重复上述读数。 | 默认关闭时节点数应恒定（Show More 语义）；开启后节点数应有上界（文档称 33 条）。`mesid` 须等于 `chat[]` 下标（静态已证实属性名，真机确认值）。结果决定 seen-set 的 key（已定 `mesid`）与批量阈值是否需调整。 |
| Q6 | 真机中文输入：键盘弹出时 `#send_form` 是否被顶到键盘上方（读其 `getBoundingClientRect().bottom` 与 `visualViewport.height` 的关系）；监听 `visualViewport.resize` 记录键盘弹出/收起时的 `window.innerHeight` 与 `visualViewport.height` 变化；中文 IME 输入时 `keydown` 的 `key` 是否为 `Unidentified`（若是，发送钮显隐逻辑必须走 `input` 事件而非 `keydown`）。 | 决定：标签栏键盘收起（M9）能否只靠 `layout.ime`（文档称恒为 0）还是必须监听 `visualViewport`；发送钮出现逻辑的事件源。 |
| Q7 | 逐个打开抽屉（设置 / 角色 / 预设 / API / 世界书 / 背景 / 扩展），每个记录：`.drawer-content` 的挂载点（`#top-settings-holder` 内还是 body 级）、打开时的宽/定位（`getBoundingClientRect()`）、`openDrawer` class 的有无、面板内容是否会被 360px fixed 面板完整覆盖而不裁切（把面板叠上去看右缘与关闭钮是否可达）。 | 决定设计 03 §2.1 面板 `left: 280px; top: 56px` 是否成立；若某抽屉挂载点不在 `#top-settings-holder` 内或定位方式不同，面板覆盖方案须改。 |
| Q8 | 在 iPad（或 iPad 尺寸模拟）701–1024px 区间：TT 是否已有原生侧栏/抽屉行为；`#top-settings-holder` 是否可见；820px 竖屏下 280px 侧栏 + 360px 面板同时打开时，`#sheld` 内容是否可用（面板关闭态聊天列可用宽 ≥ 480px）；分屏拖动跨过 700/701px 边界时布局是否瞬时切换。 | 设计 03 §2.3 的 iPad 常驻侧栏决定是本文件最大胆的决定，Q8 三项（Q8-a/b/c）任一不成立即须改道（浮层或窄栏）。 |
| Q9 | 滚动 `#chat` 与其候选子节点，看哪个节点的 `scrollTop` 变化（确认滚动容器）；再给 `#chat` 加 `padding-bottom: 152px`，看最后一条消息是否被顶到输入胶囊之上且滚动到底仍可达；检查 `content-visibility:auto` 的 200px 占位是否让 `padding-bottom` 的视觉效果失真。 | 决定 §1.1 底部留空公式的落点（`#chat` 还是子节点）；若 `padding-bottom` 在 `#chat` 上无效，改用 spacer 节点（注意 ChatSurface 有界模式下 `#chat` 直接子元素只能是楼层/spacer/style pins，见 §4.2——spacer 是被允许的）。 |
| Q10 | 打开 ≥200 条消息的长对话，真机滚动并记录是否掉帧；同时确认 `avatar_style` 各枚举值（0/1/2/3）哪个等于圆形（对照 Dark Lite.json 的 `avatar_style: 0` 与 CW 的 `big-avatars`/`square-avatars`/`rounded-avatars` 映射，`index.js:1671–1674`）；另确认 `chat_width: 50` 在 TT 里的实际含义（百分比还是 px）。 | 决定 observer 方案与 R11 性能验收；`avatar_style` 取值决定 L1 主题 JSON；`chat_width` 影响聊天列 720px/640px 的换算。 |
| Q11 | 逐个点开并记录全部抽屉入口按钮的 id/class：角色、对话（列表）、预设、API、世界书、背景、扩展、设置——重点补齐四个未核实外层 id（预设 / API / 世界书 / 角色卡，#35）与对话列表的切换控件、`#sys-settings-button` 与 `#user-settings-button` 的关系；再记录 `#user-settings-block` 内每一行开关节点的 tag/class（C11 绑定目标）与角色列表行、设置抽屉行的行节点 class（C13 绑定目标）。 | 决定标签栏 5 图标的最终映射（设计 02 §3.6）与 C11/C13 能否绑定 TT 原生节点。 |
| Q12 | 点输入框聚焦：读 `#send_textarea` 的 computed `font-size` 是否 ≥ 16px；观察页面是否自动缩放（`visualViewport.scale` 是否 ≠ 1）；再检查 `#send_textarea` 的 `line-height` 与 `#send_form` 的实际高度（单行/多行）。 | 若字号 < 16px，C4 须把字号抬到 17px（设计值已定）并真机复测缩放是否消失；同时确认输入胶囊最小 52px / 最大 160px 是否与实测一致。 |

**Q1–Q12 中静态已部分解决的项**：仅 Q5 的 id 属性名（已收窄为 `mesid`，见 §4.3）与 Q6 的一部分（`layout.ime` 恒为 0 已由文档证实，但键盘顶起 `#send_form` 的行为仍需真机）——其余 10 项静态完全未解决。

---

## 7. DESIGN GO / NO-GO per component（C1–C13）

| 组件 |  verdict | 理由（绑定证据） | 若 NO-GO / 有条件：fallback |
|---|---|---|---|
| C1 侧栏 | **CONDITIONAL GO** | 容器 `#top-settings-holder` + `.drawer` / `.drawer-content` / `.openDrawer` / `.drawer-toggle` 全部已核实（#10–#15）；7 个外层 id 已核实（#28–#34），4 个未核实（#35）但可用 `:has()` 反查机制绕过（§3.2）。 | Fallback（已验证机制）：用已核实内容 id 反查外层——`document.querySelector('#left-nav-panel').closest('.drawer').querySelector(':scope > .drawer-toggle').click()`；抽屉内容原样搬运的顺序以 `official-layout.js:22–26` 的 id 表为准。Q11 探查后把 4 个外层 id 写死。 |
| C2 卡片 | **GO** | 卡片样式挂在已核实容器上（消息区 `#chat`、弹窗壳 `dialog.popup`、面板 `.drawer-content`）；无独立绑定缺口。 | — |
| C3 气泡 | **GO** | `.mes` / `.mes_block` / `.mes_text` + `[is_user]` 全部已核实（#2–#4、§4.3）；只上 `.mes_block` 色、不碰 `.mes` 布局的要求与 CW 的全部气泡规则写法一致。 | — |
| C4 输入框 | **GO** | `#send_form` / `#send_textarea` / `#form_sheld` / `#leftSendForm` / `#rightSendForm` 全部已核实（#5–#6、#18、#49）。 | 注意：移动宿主上 `#chat` 内文本框聚焦时 `#form_sheld` 会隐藏（`MobileStyleAdaptation.md:89`）；胶囊圆角 26px 与 `#send_form` 的原生圆角关系以 Q4 实测为准。 |
| C5 发送钮 | **NO-GO as specified → GO with corrected selector** | 计划/设计写的 `#send_button` 不存在（#7）；真实节点 `#send_but` 已核实（#8），32px 圆钮 + Font Awesome 字形。设计值（36px 浅蓝圆 + 黑箭头）可套在 `#send_but` 上，但**不得按 `#send_button` 写代码**。 | Fallback：样式直接写 `#send_but`（并用 `#send_form [type="submit"]` 作兜底选择器，CW 两处并列使用）；图标字形隐藏 + SVG 箭头注入的方式待 Q4 真机确认节点结构后定；不新建按钮（原生发送逻辑 `sendTextareaMessage` 必须保留）。 |
| C6 底部悬浮药丸标签栏 | **CONDITIONAL GO** | JS 新建，无 TT 绑定缺口；栏体/定位/安全区全部是扩展自有代码。但 5 图标映射部分待定：对话列表无独立抽屉（#56），4 个外层 id 未核实（#35）。 | Fallback：映射先用已核实 id 实现——槽 1 关抽屉回聊天；槽 2 开 `#rightNavHolder`（角色/对话）；槽 3 开预设（`:has()` 反查 `#left-nav-panel`）；槽 4 开世界书（反查 `#WorldInfo`）；槽 5 开背景（`#backgrounds-button`，扩展入口留侧栏）。Q11 后更新为直连 id。 |
| C7 设置面板 | **CONDITIONAL GO** | 扩展自有设置面板（JS 新建）：GO。TT 原生设置抽屉样式：面板容器 `#user-settings-block` 已核实（#27），但行内开关与行节点未核实（#43/#58）。 | Fallback：原生设置抽屉只做容器级样式（`.drawer-content#user-settings-block` 背景/圆角/分隔线），行级样式等 Q11 探查后再挂；扩展自有面板先行。 |
| C8 弹窗 | **GO with caveat** | 壳已核实：`dialog.popup` + `.popup-content` + `.popup-button-ok/cancel`（#39）；模板片段已核实为裸内容片段（§5.6）。 | Caveat：样式挂在壳（`dialog.popup`）上，不挂模板片段；运行时 dialog 的尺寸 class（`wide_dialogue_popup` / `wider_dialogue_popup` / `large_dialogue_popup`，`official-layout.js:2394–2395`）以 Q7 实测为准。 |
| C9 顶栏 | **CONDITIONAL GO** | `#top-bar` 与 `#sheld` 的兄弟关系已核实（#16–#17），但顶栏内各按钮 id 未核实；`#top-bar` 实高 56px 未核实（#54）；iOS 27.1+ drawer-bar 模式下无顶栏（§5.5）。 | Fallback：顶栏只做容器级样式（高、透明底、无阴影）+ 汉堡触发器挂在 `#top-settings-holder` 的首个 `.drawer-toggle` 上（不依赖顶栏内按钮 id）；drawer-bar 模式下顶栏规格整体不适用，侧栏入口改走原生抽屉按钮（Q2 确认后定）。 |
| C10 头像 | **GO** | `.mesAvatarWrapper .avatar img` 已核实（#38）；只改形状为圆，不动图片本身，无其他绑定。 | 顶栏头像与角色列表头像节点未单独核实——样式用 `.avatar img { border-radius: 50% }` 的通用规则覆盖，Q11 时抽查确认无副作用。 |
| C11 开关 | **NO-GO — wait for real-device probe** | TT 原生开关无任何选择器证据（#43/#58）；只有 CW 自有 checkbox 与通用“checkbox 即 toggle”归类规则。 | Fallback：**只做扩展自有设置面板内的开关**（JS 新建，真实 `<input type="checkbox">` 或 `role="switch"`，iOS 51×31px 规格）；TT 原生开关一律不动，等 Q11 探查出节点后再挂样式。 |
| C12 进度条 | **GO** | JS 新建于扩展自有设置面板内；TT 原生侧无此组件，无绑定。 | — |
| C13 列表行 | **CONDITIONAL GO** | 通用行选择器已核实（`#extensionsMenu .list-group-item` #44、`.inline-drawer-*` #45、`.mes_buttons` 行 #46）；但设置抽屉行与角色列表行的具体行节点 class 未核实。 | Fallback：行样式先挂在已核实容器上（`#user-settings-block`、`.inline-drawer-content`、`#rm_extensions_block` 内行），用后代选择器而非写死行 class；Q11 探查后收紧到具体行节点。 |

###  verdict 汇总

- **GO（可立即实现）**：C2、C3、C4、C8（有 caveat）、C10、C12 —— 6 个。
- **CONDITIONAL GO（可实现，带已验证的 fallback，探查后收紧）**：C1、C6、C7、C9、C13 —— 5 个。
- **NO-GO as specified / 须等探查**：C5（改绑 `#send_but` 后即 GO，不新建按钮）、C11（只做扩展自有开关，TT 原生开关等 Q11）—— 2 个。
- **被真实设备探查阻塞的组件：C11 一个**（TT 原生开关）；其余 12 个均可开工，C5 须先把选择器从 `#send_button` 改为 `#send_but`。

---

## 附录：方法与来源清单

- grep 范围：`~/workspace/claude-web-ref/` 全部 `*.js` / `*.css`（含 `loader-2.0.*.js` 历史文件已排除在证据引用之外；`send_button` 的零命中结论是在含 loader 文件的全量 grep 中得出的）。
- tt-docs 实际路径：`~/workspace/tt-tavern-ipa/Payload/TauriTavern.app/assets/default/skills/tt-docs/references/`（计划正文路径有误，见 §1 表后纠正）。
- 已读 tt-docs：`API/Extension.md`（全文 142 行）、`API/Layout.md`（全文 67 行）、`API/ChatSurface.md`（§1 与错误边界节）、`CurrentState/ThirdPartyExtensions.md`（§1–§2）、`FrontendHostContract.md`（drawer-bar 表格节）、`FrontendGuide.md`（虚拟化 §194–197、drawer-bar §270/§363）、`CurrentState/MobileStyleAdaptation.md`（#form_sheld 节）、`tt-frontend-map/references/features.md`（Generation 节）。
- 已读 IPA 文件：`assets/default/content/themes/Dark Lite.json`（全文，35 字段）、`assets/frontend-templates/installExtension.html`、`thirdPartyExtensionWarning.html`。
- 已读技能（关键节）：`sillytavern-extension-builder`（manifest 模板）、`sillytavern-embedded-ui`（弹窗挂载规则：overlay root 不被祖先 overflow/transform 裁切）、`ios-safari-quirks`（键盘不 resize `innerHeight`、用 `visualViewport`、输入 <16px 自动缩放）、`sillytavern-api-reference`（能力核对表，无 TT 专属选择器内容——该技能是 ST 上游参考，TT 未证实处以 tt-docs 为准）。
- **未覆盖（明确声明）**：IPA 二进制内前端代码（97MB，无源码可读）；TT 设置页“聊天 DOM 虚拟化”开关的运行时行为；`#top-bar` / `#send_form` 的 computed style；全部抽屉在真机上的实测盒模型。以上均在 §6 Q1–Q12 中列为真机探查项，本报告不作猜测。
