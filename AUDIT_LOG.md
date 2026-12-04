# TT Tavern Muse 主题 v2.0.0 — 审计日志（AUDIT_LOG.md）

> **用户立规矩（2026-12-05 06:24）：“做完了要自查10遍以上并纠错”。**
> 本文件是自查的可验证记录：每遍有编号、视角、发现、修复。只写做过的遍数，不虚报。
> 审计方法：code-review 双轴（Standards + Spec）+ defect-discovery（把交付物当缺陷总体，列出未覆盖区域）。

## Stage 2 设计审计（2026-12-05，设计交付物：`design/02-tokens-components.md`、`design/03-layout-motion.md`、`design/DESIGN_V2.md`）

| 遍 | 视角 | 发现 | 修复 |
|---|---|---|---|
| 1 | Token vs 截图 | 8 张截图的数值与 token 表一致；发现 `--muse-destructive` `#FF3B30` 对比度从未复算 | 复算：白底仅 3.55:1（第 6 遍确认），新增 `--muse-destructive-text` `#D70015`（5.38:1） |
| 2 | 组件决策 vs TT 结构 | 13 个组件的 TT 绑定状态完整；18 处“TT node 待核实”均已标注，无一冒充已核实 | 无修复；待核实清单已交 P0 探查（`design/probe-report-static.md` 进行中） |
| 3 | 布局规格 | 底部公式算术正确（152 = 12+60+12+52+16；84 = 12+60+12，实测验证）；iPad 档明确常驻侧栏，R8 已修 | 无修复 |
| 4 | 动效规格 | 全部用户触发动画 ≤300ms；M7 已由 350ms 修正为 280ms（D2）；属性只限 transform / opacity；禁止清单完整 | 无修复（D2 已由布局文件修正） |
| 5 | 跨文件一致性 | **10 处冲突**：R-01 新消息时长 350 vs 280ms；R-02 标签栏高 64 vs 60px；R-03 麦克风保留 vs 不做；R-04 激活圆角 16 vs 26px；R-05 设置项三项内容不同；R-06 输入胶囊高 56 vs 52px；R-07 侧栏内边距 20 vs 16px；R-08 气泡最大宽 75% vs 80%；R-09 进度条 width 过渡 vs scaleX；R-10 删除红未复算 | 全部修复并写入两设计文件（31 处替换 + 2 处补修，脚本 `/tmp/fix02.py` 验证每处恰好匹配一次）；决议登记于 `DESIGN_V2.md` §4 |
| 6 | 对比度独立复算 | Python WCAG 公式重算 18 组组合，全部与设计文件一致；新发现：`#FF3B30` 白底 3.55:1、`#A8C8E8` 黑字 12.09:1、`#D70015` 白底 5.38:1 | `--muse-destructive-text` 取 `#D70015`；`#FF3B30` 降级为只作图标/图形 |
| 7 | 门 / 编号一致性 | 任务编号 2.1–2.8 与 § 引用一致；计划 §4 草案与设计文件存在已知差异 | 计划 §4 顶部加“设计文件为准”覆盖声明，列出被覆盖项；差异登记见 `DESIGN_V2.md` §4 |
| 8 | 覆盖完整性 | 计划 §2 全部元素均有落点：追踪药丸（C13.4）、复选框（C13.4）、Feed 操作行（C13 + C2 覆盖，不单独立组件，理由已写）、资料页双屏（C13.2/C13.3） | 无修复 |
| 9 | 硬规则 grep | Claude token（`#d97757`/`#f8f8f6`/`#121212`）只出现在“禁用”说明中；深色值只出现在“已删除”说明中；设计文件无 CSS 规则 / JS 代码泄漏；麦克风残留引用均为“不做”决定或截图描述 | 无修复 |
| 10 | 对照表完整性 | `DESIGN_V2.md` 覆盖 8 张截图全部元素，每行有设计值 + 落点组件；3 项用户确认（发送钮/浅色/24px）逐项有来源 | 无修复 |
| 11 | 计划 vs 设计 | 计划 §4.2 发送钮行、§4.3 深色列、§4.6 设置四项仍为草案旧文 | 计划 §4 加覆盖声明（第 7 遍已做）；§4 正文旧文保留作草案对照，不删除（以设计文件为准已有明文） |
| 12 | 终读（修复后全文重读） | 两设计文件修复后重读：无残留 350ms（除历史说明）、无残留 `--muse-item-radius` / `--muse-duration-*` 旧 token 名、无残留麦克风功能引用、无残留 `#8E8E93` 小号文字用法 | 无修复；设计冻结，进入阶段 3 |

**Stage 2 结论：12 遍通过，设计冻结。** 唯一遗留：18 处 TT 节点待核实——不阻塞开工，执行阶段一律走“JS 新建 / 代理原生入口”兜底（见 `DESIGN_V2.md` §5）。

| 13 | P0 静态探查复核 | 探查报告 58 行：49 已核实 / 2 仅文档 / 7 未核实；**关键错误：设计与计划写的 `#send_button` 在全部静态来源中零命中，TT 真实发送钮是 `#send_but`**；停止钮是独立节点 `#mes_stop`；seen-set key 应为 `mesid`（`id`/`data-mesid` 零命中）；无独立对话抽屉（在 `#rightNavHolder` 内）；`#top-bar` 实高 56px 未核实（全部偏移量的基准假设）；IPA 路径旧文有误 | 已修正并同步三处文件：设计 02（C5 绑定、停止态、seen-set key、标签栏映射）、计划（§2.4 发送钮段、§4.2 映射行、§4.6 设置项、§1.7/3.9 备注、§9 IPA 路径）、`DESIGN_V2.md`（§5/§6）；布局文件两处 `#send_button` 残留已改；`#top-bar` 实高改由实现时 JS 实测（fallback 56px），不再写死 |

---

## Stage 3 实施审计（实施完成后，2026-12-05 06:40–06:55）

实施代理 de252330 交付后，父代理独立重读全部 5 个文件（index.js 1383 行、style.css 1064 行、manifest.json、themes/Muse.json、README.md 全文）并复核全部静态校验（非仅采信实施方自述）。随后按用户指令引入女娲 skill 三个视角作评审透镜（Jobs = 设计、Karpathy = 实现、Graham = 范围/取舍），透镜只提发现、不改既定决策（浅蓝圆钮+黑箭头、只做浅色、24px 圆角、Muse 应用为准、无 Claude token、10+ 遍自查、完工前不汇报）。

| 遍 | 视角 | 发现 | 修复 |
|---|---|---|---|
| 14 | 静态校验复核 | 独立复跑：node --check OK；manifest + 主题 JSON 合法；CSS 括号 153/153；0 !important；0 transition:all；0 send_button；0 #d97757/#f8f8f6/#121212；will-change 恰 4 处；manifest v2.0.0 字段完整 | 无修复；实施方自述全部属实 |
| 15 | Token vs 设计 | style.css §1 全部 token 与设计 02 §1 一致；发送钮 hover #AECFEF / 按压 #A8C8E8 与设计值一致；18 组对比度与设计复算表一致；`--muse-secondary-large` 等 9 个 token 仅定义未使用（token 表即设计契约，保留） | 无修复 |
| 16 | 组件对照 C1–C13 | C1 侧栏几何 28/64pt ✓；C3 气泡 ✓；C4 胶囊 ✓；C5 `#send_but` 36px + 黑箭头 + input 事件 ✓；C6 5 槽图标与设计 §3.6 一致（chat/news/bulb/checkSquare/grid）✓；C7 恰 3 项设置 ✓；C8 弹窗壳 ✓；C9 顶栏 ✓；C10 头像 ✓；C11 仅扩展自有开关 ✓；**C12 进度条只有 CSS 无元素、无数据源**；**C13 列表行未实现**（探查未核实节点，未猜选择器——正确） | C12 死 CSS 删除（见第 24 遍）；C13 记为真机待核实，不阻塞 |
| 17 | 布局三档 | 桌面/iPad 280px 常驻侧栏 ✓；手机浮层 ✓；面板 360px 第二列 ✓；**偏差：标签栏按视口居中，设计要求聊天列内居中**（桌面下偏左 140px；iPad 竖屏宽 560px 超出 540px 列宽） | Graham 透镜：加 ≥701px 规则，left calc(50%+140px)、宽 min(560px, 列宽-32px)；收起态恢复视口居中 |
| 18 | 动效 M1–M19 | M7 280ms ✓；seen-set mesid/上限 1000/批量>3/屏外跳过/初次跳过 ✓；will-change 4 处 ✓；**偏差 5 处：M1/M2 开合不对称缺失（同为 300ms ease-out）、M3/M4 scrim 不对称缺失、M5 面板滑入缺失（瞬间出现）、M15 toast 不对称缺失、M16 设置面板/弹窗入场动画缺失（display 切换，瞬间出现）** | Jobs 透镜：开合改目的态过渡（开 300ms ease-out / 关 250ms ease-in；scrim 开 250ms / 关 200ms；toast 开 250ms / 关 200ms）；设置面板改 visibility+opacity+内层位移；弹窗加 muse-popup-in 关键帧；面板加 muse-panel-in 关键帧（translateX(-100%)→0，300ms ease-out，与设计“从侧栏下抽出”一致） |
| 19 | 红线 grep | 0 !important；0 transition:all；无宽/高/边距/定位过渡（仅进度条 scaleX 线性例外——已随 C12 删除）；无 UA 嗅探；输入框 17px ≥16px；无 backdrop-filter；无深色分支；无 Claude token；无 v1 代码复用 | 无修复 |
| 20 | JS 正确性 / 宿主 API 核实 | **严重：`/muse-theme` 注册必定失败。** 实施方调用 `register('muse-theme', fn, '帮助…')`，第三参应为别名数组。已向 SillyTavern release 源码核实：`SlashCommandParser.addCommand(command, callback, aliases, helpString='')`，其内 `(command.aliases ?? []).find` 对字符串抛 TypeError，被我方 try/catch 吞掉，命令静默未注册。**严重：`#mes_stop` 无条件可见。** 基础规则 `display:inline-flex` 会盖过宿主隐藏规则；CW 源码证实宿主以行内 `style.display='flex'` 作生成中标记，且 CW 自身用 body class 规则隐藏停止钮——我方只有隐藏发送钮的规则，没有隐藏停止钮的规则，闲置态发送钮与停止钮会并排出现。另：focusout 切输入框时过早取消键盘隐藏；手机旋转到桌面后 scrim 可能滞留 | Karpathy 透镜：注册改 4 参 `register('muse-theme', fn, [], '帮助…')`；加 `body:not(.muse-generating) #mes_stop { display:none }`；focusout 加 relatedTarget 守卫；resize 时非手机宽自动关闭手机侧栏 |
| 21 | TT 功能保全 | 除状态驱动的发送/停止钮显隐外，无任何 display:none 藏 TT 功能；侧栏 11 项全部代理原生抽屉入口；卸载即恢复（仅扩展 CSS/JS，无宿主文件改动）；无网络请求、无数据收集、无账号/支付代码 | 无修复 |
| 22 | 无障碍 | 小号文字只用 #000/#6C6C70/#0060D0（5.23:1 起）；#8E8E93 未作小号文字；focus-visible 全覆盖；命中区 ≥44px；标签栏/侧栏 aria-label + aria-current；减弱动效 kill-switch 完整 | 无修复 |
| 23 | Jobs 透镜（设计评审） | 一句话说清：“Muse 应用外观的 TT 酒馆” ✓；蛋糕（气泡/侧栏/标签栏/发送钮）齐全；糖霜 3 处挑战：① 设置页版本卡 ② 底部“搜索”药丸与顶部搜索框重复 ③ “旁聊”静态说明文字无真实内容。另：导航项悬停圆角应为 16px（实现用了 26px）、行间隙缺 4px；M10 移动指示药丸未做（瞬时切换）、M6 面板关闭动画未做（宿主瞬间移除 .openDrawer，无钩子可延迟） | ①②③ 均属设计 02 §3.1/§3.7 明文规定、照 Muse 截图——透镜异议登记，**不改**（透镜不改计划）；导航圆角改 16px/激活 26px + 行间隙 4px；M10/M6 记为延期（见第 25 遍） |
| 24 | Karpathy 透镜（实现评审） | “Don't be a hero”：① 斜杠命令 1 行修好（第 20 遍）② 停止钮 1 条规则修好（第 20 遍）③ seedSeenSet 双重查询去重 ④ toast 内 pointer-events 重复声明 ⑤ C12 死 CSS 删除——设计 §3.12 的“已使用 25%”无数据源，编数字比没有更糟，Jobs/Graham 同意删 ⑥ ICONS 表 3 个死定义（search/arrowUp/chevronRight；发送箭头走 createElementNS，不走 ICONS）⑦ focusout/resize 守卫。另：boot 10×1s 重试环可接受（找到节点即停，正常 1–2 次）；loadSettings 1500ms 超时竞态有 done 守卫；停止钮三信号检测保留（宿主行为未完全核实，宁可多一路） | ③④⑤⑥⑦ 已修；①② 见第 20 遍 |
| 25 | Graham 透镜（范围/取舍） | 核心优先做对：首屏像 Muse（气泡/侧栏/标签栏/发送钮）✓、全部功能可用 ✓；范围克制：C12 删、C13 不猜选择器、第 4 项设置已删 ✓；取舍顺序：先修“感觉错了”的（标签栏居中、toast 被设置面板盖住看不见——反馈回路断了，不是抛光），再修动效抛光；延期：M10 移动指示药丸（需另建可平移元素+实测定位）、M6 面板关闭动画（宿主控制类移除）——瞬时切换可接受，不值得为它 hack 宿主机制 | 延期两项记入已知限制，不阻塞推送 |
| 26 | 文档 + 清单核实 | manifest 与主题 JSON：**计划称 Dark Lite 有 35 字段，实测 34 字段，Muse.json 34 字段全对、缺 0/多 0**——计划数字有误，实现无误；README 1 处文档错误：“4 个抽屉外层 id”实为 3 个（角色卡外层 #rightNavHolder 已核实）；README 已知限制如实 | README 改为 3 个；计划 35 字段旧文记于此，不改计划原文 |

**修复后复核（2026-12-05 06:55）：** node --check OK；manifest + 主题 JSON 合法；CSS 括号 164/164；0 !important；0 transition:all；0 send_button；0 #d97757/#f8f8f6；will-change 4 处；`.muse-progress` 0 处；死图标 0 个；注册 4 参 ✓；`not(.muse-generating) #mes_stop` ✓；toast z-index 80 ✓；标签栏列内居中 ✓。

**Stage 3 结论：12 遍（14–25）+ 修复后复核通过。** 待独立审计代理（5ed0cc01，双轴 + defect-discovery）的 findings 回来后，折叠为第 27 遍起，再进 Stage 4 终审与推送。

## Stage 4 终审审计（2026-12-05 06:55–07:10）

独立审计代理（5ed0cc01，双轴 + defect-discovery）对修复前代码出 NO-GO：Critical 1（F1）+ Major 4（F2–F5）+ Minor 24（F6–F29）。以下逐条处置并复核。**审计审的是修复前代码（1383/1064 行），其多项发现与第 14–26 遍已修项重合——重合项以“已修（第 N 遍）”标注，不重复修。**

| 遍 | 视角 | 发现 | 修复 |
|---|---|---|---|
| 27 | 独立审计 intake | 通读 `design/audit-stage4.md` 全文；逐项核对证据：F1 级联推理正确（body 指定值胜过 html 继承值）；F5 的 D8 引文核实于设计 03 §7:490；F3 的 CW 证据与第 20 遍一致；审计 NOT COVERED #13（斜杠命令签名）已由本轮向 SillyTavern release 源码核实覆盖（`addCommand(command, callback, aliases, helpString='')`，4 参修法正确） | 无修复；审计方法与证据采信 |
| 28 | F1（Critical）复核 | 三处 JS 写变量全部改走 `cssVarRoot()`（→ `document.body`）；复核 grep：`documentElement.style.setProperty` 残留 0 处；`--muse-bubble-radius` / `--muse-topbar-h` / `--muse-composer-h` 仍在 `html body` 作默认值（同元素行内样式胜出，正确）；审计要求的“复核 grep：无 JS 写变量只声明在 html body”通过。附带：设计内 56px（布局 §2.1）vs 64px（组件 §3.9）顶栏高冲突因此不再致命——运行时实测为准，fallback 56px | 已修 |
| 29 | F2 复核 | 追踪循环：类移除触发 observer → prune（面板仍开着，留集合）→ markPanelAnimating 跳过（已在集合）→ 不再重加；关闭时 prune 删除 → 重开再播。WeakSet 不可用时退化为旧逻辑（iOS 15+ 均有 WeakSet，仅作防御） | 已修（WeakSet + prune） |
| 30 | F3/F4/F5 复核 | F3：`:not(.muse-generating) #mes_stop { display:none }` 已在第 20 遍修——宿主无论行内还是样式表隐藏均安全；F4：迟到 store 值比对后应用 + 超时打日志；F5：顶部搜索框删除（D8 为截图定论），底部药丸改指角色/对话列表面板（TT 列表搜索所在处） | 已修；F3 为第 20 遍、F4/F5 本轮 |
| 31 | Minors F6–F29 处置 | F6 M5 已修（第 18 遍关键帧），M6 关闭动画不可做（宿主瞬间移除类）→ 延期记入已知限制；F7 M14 已修（改 visibility+scale/opacity 出现动画，槽位固定 36px）；F8 + 号钮：**有意省略**（#input_helper_toolbar 是宿主 helper 容器，非 Muse 式 + 号钮；新造无功能钮违反禁造假钮规则，同麦克风；宿主 helper 钮保留可用）→ README 已记；F9 已修（第 24 遍删）；F10 打字点死 CSS 删除（M17 延期：无可核实的流式钩子）；F11 M10 延期（第 25 遍）；F12 M8 已修（挂载关键帧）+ M16 已修（第 18 遍）；F13 已修（第 18 遍，标签栏再加 M9 收起 ease-in + 隐藏后 visibility:hidden）；F14 已修（`:focus-within` 边框 #0060D0 瞬时，D5 压过组件 §3.4 的 200ms；输入框本身去外环，边框变色即指示）；F15 已修（等宽栈）；F16 已修（同人 8px / 换人 16px，首条归零）；F17 已修（三处 ::before 透明扩到 44px）；F18 已修（第 23 遍）；F19 已修（JS 清 collapsed + CSS `:not(.muse-open)`）；F20 已修（导航按官方表重排，注释纠正，主题设置换 sun 图标）；F21 已修（Tab 陷阱）；F22 已修（侧栏 aria-current + 汉堡 label 跟随状态）；F23 已修（focusin 限 #send_textarea，focusout 看 visualViewport，删 watchComposer 重复监听）；F24 已修（teardown + `window.__museThemeTeardown` + 具名 resize + retryTimer）；F25 已修（逐个重查 + lastOpened）；F26 已修（无 mesid 不播）；F27 加 `--muse-space-0: 0`，其余死 token 保留（token 表即设计契约，消费者随 C13 探查延期）；F28 `shadow_width` 2→12（设计 §1.7“宽度对应 12px 模糊”），`avatar_style: 0` 与四项 flag 沿用 Dark Lite 默认值并书面说明理由（README 已记，Q10 待真机）；F29 (a) 已修（第 24 遍）(b) 已修（改 `var(--muse-tabbar-h, 60px)`）(c) 已修（删全局 input 规则，#send_textarea 与侧栏搜索各有自有规则——侧栏搜索已随 F5 删除）(d) 已修（超时打日志）(e) 已修（第 24 遍）(f) 已修（删死类 + 注释）(g) **接受**：标签栏隐藏时 84px/152px 留白不变（设计未规定，留白当作有栏时的预留），README 已记 | 见各条 |
| 32 | 动效终核 | M1/M2、M3/M4、M9、M15 开合不对称全部落地（目的态过渡）；M5 关键帧落地；M6 关闭、M10 移动药丸延期（有理由）；M7 280ms ✓；M8 挂载动画落地（仅启用时）；M14 visibility 出现动画落地；M16 设置/弹窗落地；M17 死 CSS 已删；M18 随 C12 删除而失效；M19 宿主滚动 | 无新增修复 |
| 33 | 红线终扫 | 修复后复扫：0 !important；0 transition:all；过渡仅 transform/opacity（+visibility 离散项，M9/M14 标准模式）；will-change 恰 4 处；0 send_button；0 #d97757/#f8f8f6/#121212；无 UA 嗅探；无 backdrop-filter；无深色分支；无网络/数据/支付代码 | 无修复 |
| 34 | 对比度终核 | Token 未变；新增规则只用已核准色：`:focus-within` 边框 #0060D0（边框非文字）；等宽代码块底 #F2F2F7 黑字；间距无颜色；命中区扩展示透明 | 无修复 |
| 35 | 修复后全文重读 | index.js 1551 行、style.css 1149 行通读：F5 删除无残留引用（`searchInput` 0 处；`muse-sidebar-search` 仅剩底部药丸类名）；导航重排不影响 updateActiveStates（按 data-nav-key）；teardown 只暴露不自启；重试环、observer、store 回退逻辑与修复前一致，无回归 | 无修复 |
| 36 | 文档终核 | manifest v2.0.0 合法；Muse.json 34 字段 = Dark Lite 34 字段，`shadow_width` 12；README 已知限制新增 3 条（+ 号钮省略、JSON 字段说明、标签栏隐藏留白）；设计内顶栏 56/64px 冲突已记为“运行时实测为准” | 无修复 |
| 37 | 延期/接受清单 | M6 面板关闭动画、M10 移动药丸、M17 打字点、C12 进度条（已删）、C13 列表行、C11 原生开关、avatar_style 枚举值、F29g 留白、F8 + 号钮、F5 底部药丸映射——全部有书面理由，不阻塞推送，真机验收时复核 | — |
| 38 | 推送前核查 | 全部静态校验绿灯：node --check OK；JSON 合法；CSS 括号 170/170；0 !important；0 transition:all；0 send_button；0 Claude token；will-change 4 处；死代码（typing-dot / muse-progress / composer-fixed / searchInput）0 处。推送文件：manifest.json、index.js、style.css、themes/Muse.json、README.md、PROJECT_PLAN_V2.md、AUDIT_LOG.md、PROJECT_PLAN.md（v1 指针页） | 推送 |

**Stage 4 结论：独立审计 F1–F29 全部处置（修 24 项、接受 2 项 F29g/F8、延期 4 项 M6/M10/M17/C13+C11），修复后 12 遍（27–38）通过。v2.0.0 可推送。**

**仍待真机验收（不阻塞推送，见计划 §5.5 清单 ①–⑨）：** #top-bar 实高（JS 实测，fallback 56px）、viewport-fit、抽屉栏模式、#send_but 字形结构、#mes_stop 隐藏机制、#send_form 定位、iPad 行为、长聊天性能、avatar_style: 0 是否圆形、.mes 默认布局与用户头像隐藏效果、面板挂载点、原生开关/列表行。
