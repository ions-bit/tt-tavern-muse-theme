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

---

# TT Tavern ChatGPT 主题 v3.0.0 — 审计日志（续）

> **v3 作废声明：** v1.x（Claude 风）与 v2.0.0（Meta Muse 风）全部作废。以上第 1–38 遍是 v2 的审计记录，留作教训参考；v3 从零立项，计划见 `PROJECT_PLAN_V3.md`，设计见 `design/03-tokens-v3.md`、`design/04-screens-v3.md`。
>
> **用户立规矩（沿用）：“做完了要自查10遍以上并纠错”。** 本文件是自查的可验证记录：每遍有编号、视角、发现、修复。只写做过的遍数，不虚报。
>
> **透镜标注：** 每项重大决定后标注 `Jobs:` / `Karpathy:` / `Graham:`，见计划 §3。

## Stage 2 设计审计（2026-12-05，设计交付物：`design/03-tokens-v3.md`、`design/04-screens-v3.md`）

| 遍 | 视角 | 发现 | 修复 |
|---|---|---|---|
| 39 | Token vs 公开设计稿（任务 2.1） | 4 处 [E] 值与多份独立公开设计稿不一致：`--gpt-sidebar-hover` 应为 `#EFEFEF`（计划 `#ECECEC` 是激活值）；`--gpt-text-3` 应为 `#8F8F8F`（计划 `#8E8E93`）；`--gpt-code` 行内值应为 `#ECECEC`（计划 `#F4F4F4` 是代码块值）；`--gpt-text-2` / `--gpt-radius-card` / `--gpt-radius-btn` / `--gpt-sidebar-w` / `--gpt-maxw-chat` / `--gpt-composer` 证实 | 修正 3 处，6 处 [E]→[W]，记录于 `03-tokens-v3.md` §4.1；对比度 Python WCAG 重算：`#5D5D5D` 白底实测 6.58:1（计划 ≈7:1 为约数，仍通过） |
| 40 | Token 数量（Jobs 透镜） | 计划 token 表 25 个，超 Jobs 上限 20 个 | 砍 4 项（独立边框色、禁用态色、卡片阴影、侧栏激活色）+ 6 项降格为 `var()` 别名；核心 token 恰好 20 个，见 `03-tokens-v3.md` §1 |
| 41 | 组件清单完整性（任务 2.2） | 计划 §1.3 共 21 行 Before→After；初稿漏 C21 数据库助手黑条的“不得隐藏”要求 | 补齐 C1–C25（含删除项 C25），逐行对过计划 §1.3，无遗漏 |
| 42 | 逐组件决策可执行性（任务 2.3） | 3 处“大概”：抽屉主按钮黑白区分、红条处理方式、气泡内链接色 | 主按钮无法区分主次时一律白底黑字（不猜）；红条/黑条改计算样式启发式兜底（不猜选择器）；气泡内链接黑字加下划线 |
| 43 | 布局三档（任务 2.5） | 计划 §2.5 文字“桌面 ≥701px”与 iPad 档重叠 | 冻结为手机 ≤700px / iPad 701–1024px / 桌面 ≥1025px，记入设计文件 §3 与 token 文件 §4.5 |
| 44 | 动效规格（任务 2.6） | 初稿 `will-change` 挂在容器上（v1 C1 根因） | 改为只在动画期间加 class、400ms 后摘；四处上限不变（侧栏/打开的面板/新消息/手机浮层） |
| 45 | 跨文件一致性 | 5 处冲突：① token 文件写 `--gpt-send-disabled` 已砍但对照表仍提禁用灰钮；② 04 文件写抽屉面板宽 480px 但布局表写 min(480px, 90vw)；③ C6 写“禁用态即隐藏态”与 C7 的停止钮接替关系未写清；④ 03 文件称气泡最大宽 78% 移入布局规格但 04 布局表未列；⑤ 03 文件断点修正只在 §4.5 提了一次 | ① 对照表改“隐藏而非变灰”；② 统一为 iPad min(480px, 90vw）/ 桌面 480px；③ C6 补“生成中由 #mes_stop 接替”；④ 布局表补气泡最大宽 78%（手机档）与 C3 呼应；⑤ 04 文件 §3 顶部加断点修正声明 |
| 46 | 门 1.5 自评（任务 2.8，Jobs/Karpathy/Graham 三透镜） | Jobs 检查单 5 项全过；Karpathy：新发明只有两处启发式，各有 fallback；Graham：延期项 4 项有书面落点 | 无修复；门 1.5 通过，进入 Stage 3 |
| 47 | 设计冻结复核（任务 2.9） | 冻结后无口头改动；未决项 5 项（顶栏实高、输入框字号、4 个外层 id、黑条/红条节点、原生开关）均有 fallback | 冻结；未决项清单写入 `04-screens-v3.md` §7 |

**Stage 2 结论：9 遍（39–47）通过，设计冻结。**

## Stage 3 探查（任务 3.1–3.3，门 2）

### 3.1 选择器复核表（P0 静态，任务 3.1）

复核依据：`design/probe-report-static.md`（58 行：VERIFIED-IN-REF 49 / MENTIONED-IN-DOCS 2 / UNVERIFIED 7）+ 本轮补查（claude-web-ref 全量 grep、tt-docs、IPA 模板）。**v3 样式与 JS 只挂 VERIFIED-IN-REF 的节点；UNVERIFIED 的不得进入样式（有且仅有两处计算样式启发式例外，见 3.3）。**

| v3 用到的选择器 | 状态 | 证据 |
|---|---|---|
| `#chat`、`#chat > .mes`、`.mes_block`、`.mes_text` | VERIFIED-IN-REF | probe #1–#4 |
| `#send_form`、`#send_textarea`、`#form_sheld`、`#leftSendForm`、`#rightSendForm` | VERIFIED-IN-REF | probe #5/#6/#18/#49 |
| `#send_but` | VERIFIED-IN-REF | probe #8；`#send_button` 零命中，v3 全文禁用 |
| `#mes_stop` | VERIFIED-IN-REF | probe #9 |
| `#top-settings-holder`、`.drawer`、`.drawer-content`、`.openDrawer`、`.drawer-toggle`、`.drawer-icon` | VERIFIED-IN-REF | probe #10–#15 |
| `#top-bar`、`#sheld` | VERIFIED-IN-REF | probe #16/#17 |
| 9 内容面板 id（`#left-nav-panel`、`#rm_api_block`、`#AdvancedFormatting`、`#WorldInfo`、`#Backgrounds`、`#rm_extensions_block`、`#right-nav-panel`、`#PersonaManagement`、`#user-settings-block`） | VERIFIED-IN-REF | probe #19–#27 |
| 7 外层 id（`#advanced-formatting-button`、`#user-settings-button`、`#backgrounds-button`、`#extensions-settings-button`、`#persona-management-button`、`#rightNavHolder`、`#sys-settings-button`） | VERIFIED-IN-REF | probe #28–#34 |
| `dialog.popup`、`.popup-content`、`.popup-button-ok`、`.popup-button-cancel` | VERIFIED-IN-REF | probe #39 |
| `.inline-drawer` / `.inline-drawer-content` | VERIFIED-IN-REF | probe #45 |
| `.mes_buttons`、`.extraMesButtons`、`.mes_edit_buttons`、`.swipe_left`、`.swipe_right`、`.swipes-counter` | VERIFIED-IN-REF | probe #46/#48 |
| `.mesAvatarWrapper .avatar img` | VERIFIED-IN-REF | probe #38 |
| `.welcomePanel` | VERIFIED-IN-REF | probe #51 |
| `#extensionsMenu .list-group-item` | VERIFIED-IN-REF | probe #44 |
| `#options_button`、`#extensionsMenuButton` | VERIFIED-IN-REF | probe #36/#37 |
| `#bg1`、`#bg_custom` | VERIFIED-IN-REF（使用证据） | `ios-keyboard-scroll.js` 样式字串引用 `#bg1,#bg_custom`；仅用于底色白化 |
| 4 个外层 `.drawer` id（预设/API/世界书/角色卡） | UNVERIFIED | probe #35；**替代方案：** 内容 id 反查 `closest('.drawer')` + 点 `.drawer-toggle`（`official-layout.js:74` 的 `nativeToggle` 写法），DRAWERS 表中 `wrapperId: null` |
| 对话列表独立抽屉 | UNVERIFIED（不存在） | probe #56；**替代方案：** 侧栏“对话列表”行代理打开 `#rightNavHolder`，不自造历史列表 |
| TT 原生设置行内开关 | UNVERIFIED | probe #43/#58；**替代方案：** 只做扩展自有开关，原生开关不动 |
| 数据库助手黑条节点 id | UNVERIFIED（本轮补查：claude-web-ref、tt-docs、IPA 模板中零命中） | **替代方案：** 计算样式启发式（`#chat` 内非 `.mes` 近黑底直接子元素）+ 未命中保持原生记入已知限制 |
| 实验室模式红条节点 id | UNVERIFIED（本轮补查零命中） | **替代方案：** 计算样式启发式（`#left-nav-panel` 内饱和红背景元素；面板扫描兜底亦覆盖）+ 未命中保持原生记入已知限制 |

### 3.2 真机量取清单（任务 3.2）

| 量取项 | fallback | 实测方法（JS 运行时） | 未实测时的处理 |
|---|---|---|---|
| `#top-bar` 实高 | 56px | `getBoundingClientRect().height` → `--gpt-topbar-h`（ResizeObserver 跟踪） | fallback 56px（probe #54） |
| `#form_sheld` / `#send_form` 定位与高度 | 76px（输入区总高） | 读 computed `position`；fixed/absolute 则 `#chat` 留白用实测高，否则用 `#chat` padding 兜底 | v2 同款 `decideComposerOffset` 逻辑 |
| `#send_textarea` 字号 | 17px（设计值） | 读 computed `font-size`；<16px 则 CSS 已抬到 17px | CSS 直接写 17px，不依赖实测 |
| viewport-fit / 安全区 | `env(safe-area-inset-*, 0px)` | 读 `meta[name=viewport]` 是否含 `viewport-fit=cover`；layout API `safeInsets` 恒为 0（已核实） | 两种写法结果相同（都是 0），无阻塞 |
| 4 个外层 `.drawer` id | 反查机制 | 真机探查 Q11（用户侧） | 反查机制已可工作，不阻塞 |
| `#send_but` 字形节点结构 | `font-size: 0` + `::after` SVG | 真机探查 Q4 | 不依赖字形节点结构，不阻塞 |

### 3.3 门 2 记录（任务 3.3）：通过（有条件）

未核实项 6 项（4 个外层 id、对话列表抽屉、原生开关、黑条、红条、顶栏实高）**全部有替代方案**（反查机制 / 保持原生 / 计算样式启发式 / fallback 值），无一阻塞开工。样式不先于结构：v3 样式只挂 VERIFIED-IN-REF 节点；两处启发式（黑条、红条）不写选择器、只按计算样式命中，未命中即保持原生。**门 2 通过，进入 3B。**

## Stage 4 校验审计（任务 4.1–4.2，门 3）

### 4.1 静态终扫（首轮，修复前）

- `node --check index.js` OK；`manifest.json`、`themes/ChatGPT.json` 合法。
- CSS 括号 133/133；`!important` 命中 1 处（style.css:6 头注释文字，规则中 0 处）；`transition: all` 命中 1 处（同一头注释，规则中 0 处）。
- `will-change` 声明 4 处（侧栏、scrim、新消息、打开的面板）；`send_button` 0 处；Claude token 0 处；Muse token 0 处；深色分支 0 处；UA 嗅探 0 处；网络/数据/支付代码 0 处；药丸栏代码 0 处（仅头注释提及删除）。
- `manifest.json` version 3.0.0，`display_name` "ChatGPT Theme for TT Tavern"；`themes/ChatGPT.json` 34 字段，与 Dark Lite 一一对应（缺 0 / 多 0）。
- `index.js` 1314 行、`style.css` 899 行（修复前）。

### 4.2 十遍以上自查（48–60 遍，每遍不同透镜）

| 遍 | 视角 | 发现 | 修复 |
|---|---|---|---|
| 48 | 静态终扫复核（4.1） | 见上；两处“命中”均为注释文字，非规则 | 无修复；终扫结论：规则层全绿 |
| 49 | Jobs 透镜（设计评审） | 第一眼四要素齐全（白底/浅灰侧栏/无气泡助手/黑圆发送钮）；蛋糕与糖霜分清；侧栏 12 行导航接受（ST 是导航重型应用，行数不是糖霜）；**发现：** 抽屉面板入场动画在宿主面板上无法安全实现（见 55） | 55 遍处理；其余无修复 |
| 50 | Karpathy 透镜（工程简单） | 机制抄已验证写法 7 处（反查、点 toggle、APP_READY、store 双份、ios 键盘守卫、seen-set、4 参斜杠）；新发明只有两处计算样式启发式，各有 fallback；**严重：斜杠命令安装函数与宿主全局同名 `registerSlashCommand`，函数内 `typeof registerSlashCommand` 取到自身，`register(...)` 变成自我递归直至栈溢出——v2 同款代码的命令在运行时从未注册成功**（v2 审计只核对了调用形状，未执行验证）；另：`watchStopButton` 的 eventSource 订阅无守卫（retry 循环会叠加订阅）；`applySettings` 有未用变量 `root`；`decideComposerOffset` 先算 form 高又被 sheld 高覆盖，逻辑冗余 | G1：安装函数改名 `installSlashCommand`，宿主 API 走 `window.registerSlashCommand`；G2：`generationSubscribed` 守卫；G3：删未用变量；G4：改写为优先 sheld 高、回落 form 高 |
| 51 | Graham 透镜（范围/取舍） | 无新增功能、无新按钮/新面板、无搜索框；未造聊天历史列表（正确）；**发现：** 侧栏“对话列表”与“角色”两行都打开 `#rightNavHolder`（同一面板），激活高亮只映射到“角色” | G5：保留两行（D3 要求侧栏有对话列表入口），激活映射到“角色”记为已知小问题，不改代码（改任何一边都违背 D3 或造成双高亮） |
| 52 | 对比度 / 无障碍 | 对比度 10 组与 token 文件一致（`#5D5D5D` 6.58:1 通过，`#8F8F8F` 3.23:1 只作占位）；输入框 17px、抽屉输入 16px（≥16px）；focus-visible 全覆盖；命中区：顶栏按钮 40px、侧栏行 40px、消息操作钮 32px（宿主尺寸，次要操作，可接受）；减弱动效与动画开关双 kill-switch 齐全 | 无修复 |
| 53 | 抽屉 / 顶栏（D2 三层） | 9 面板全在 CSS `:is()` 清单；外层 `.drawer` / `.drawer-content` 通写浅色；变量层写 body；反查层覆盖 4 个未核实外层 id；**发现：** `updateActiveStates` 的 `.gpt-active` 清除只覆盖 `#top-settings-holder`，`#rightNavHolder` 的抽屉关闭后高亮残留；**发现：** 设计 §3 写的抽屉面板宽/右对齐在实现中不存在（面板挂载点与实测盒模型未核实，Q7 未答） | G6：清除改为全文档 `.drawer.gpt-active`；G7：设计 §3 改为“面板保持宿主定位不动，只改色”，待 Q7 真机量取后再定 |
| 54 | 输入框 / 发送 / 停止 | `#send_but` 36px 黑圆 + `::after` SVG 白箭头；空输入 opacity 隐藏（无布局抖动）；生成中 `#send_but` 藏、`#mes_stop` 显；`#mes_stop` 无基础 display 规则（宿主控制，不抢）；**发现：** 设计 §1.5 的胶囊最小高 52px、最大高 160px 在 CSS 中未落实 | G8：`#send_form` 加 `min-height: 52px`，`#send_textarea` 加 `max-height: 160px; overflow-y: auto` |
| 55 | 键盘 / 布局（三档） | 断点 700/701 与 CSS 一致；安全区 `env()` + 12px；旋转切档关闭手机侧栏；**严重：`body.gpt-sidebar-hidden #gpt-sidebar { display: none }` 未包在 ≥701px 媒体查询里，全宽生效——侧栏设置关掉后手机汉堡也打不开浮层；且手机分支还顺手移除了设置 class，造成设置与界面脱节**；**发现：** 侧栏/scrim 开合动画不对称未落实（设计要求开 300ms ease-out / 关 250ms ease-in，scrim 250/200ms）；**发现：** `.drawer-content.gpt-animating` 的 `will-change` 是死规则（JS 从不加该 class），且抽屉面板入场动画本就不能做（transform 会改变宿主面板 fixed 子孙的包含块） | G9：`display: none` 移入 ≥701px 媒体查询，手机分支不再碰设置 class；G10：开合不对称过渡落实（侧栏 300/250ms，scrim 250/200ms）；G11：删死规则，设计 §4 修正（面板入场改宿主瞬时出现，`will-change` 上限四处→三处，toast 统一 250ms） |
| 56 | 设置 / store / 斜杠 | 恰 3 项设置；store 1500ms 超时竞态有 done 守卫 + 迟到值比对应用；斜杠 4 参；**发现：** 同 50 遍的自我递归（G1）——冒烟测试复现：修复前单次调用展开成上万次 "registered" 日志，命令实际未注册 | G1 已修；冒烟测试验证：`/gpt-theme` 注册成功，`radius 20/24` 生效，无参打开设置面板 |
| 57 | 聊天 / 动画（D5） | seen-set key `mesid`，批量 >3 跳过，初次挂载已 seed，>1000 条剪枝；动画关时仍先记 id（后开启动画不误播）；中和器排除 img/input/button/自有节点，WeakSet 防重复扫描；chatObserver 子树开销以 WeakSet 为界 | 无修复 |
| 58 | 跨文件一致性 | token 表 20 核心 + 6 别名与 CSS/JS 一致；manifest 与 README 的版本/名称/设置默认值一致；主题 JSON 34/34；**发现：** 3 处（面板几何、弹窗阴影措辞、输入框高）见 53/54 遍 | G7、G8 已修；G12：设计 §1.19 阴影措辞“弹窗唯一”改为“浮层共用”（手机侧栏/设置面板/浮动汉堡同款阴影） |
| 59 | 卸载 / 恢复 | teardown 删 5 个自有节点、清 class、清行内变量、断开 4 个 observer、解绑 resize；**发现：** teardown 未清 `data-gpt-watched` 标记与 Escape 监听，无页面重载的重启动会跳过接线 | G13：teardown 清除两处标记、解绑 Escape 监听、复位 `generationSubscribed` |
| 60 | 修复后复核（终扫 + 冒烟重跑） | 终扫重跑全绿（见 4.1 复核）；冒烟测试 27 项断言全过（boot、变量、侧栏 12 行、汉堡开合、设置 3 行、斜杠注册与改值、teardown）；node --check OK；CSS 括号 132/132 | 无修复；**门 3 通过** |

**修复表（G1–G13，F 式编号续 v2 的 F1–F29）：**

| # | 修复 | 来源遍 | 状态 |
|---|---|---|---|
| G1 | 斜杠安装函数改名 `installSlashCommand`，消除与宿主全局的同名遮蔽自我递归（v2  latent bug：命令运行时从未注册） | 50、56 | 已修，冒烟验证 |
| G2 | eventSource 生成事件订阅加 `generationSubscribed` 守卫 | 50 | 已修 |
| G3 | 删 `applySettings` 未用变量 `root` | 50 | 已修 |
| G4 | `decideComposerOffset` 改写：优先 sheld 高，回落 form 高 +20 | 50 | 已修 |
| G5 | 对话列表/角色双行同面板：保留两行，激活映射到“角色”记为已知小问题 | 51 | 接受（不改代码） |
| G6 | `.gpt-active` 清除改为全文档范围 | 53 | 已修 |
| G7 | 设计 §3：抽屉面板保持宿主定位不动，只改色 | 53、58 | 已修（设计文件修正） |
| G8 | 输入胶囊 `min-height: 52px`，输入框 `max-height: 160px` | 54、58 | 已修 |
| G9 | 侧栏隐藏 `display: none` 只在 ≥701px 生效；手机汉堡不再碰设置 class | 55 | 已修 |
| G10 | 侧栏/scrim 开合不对称过渡落实 | 55 | 已修 |
| G11 | 删死 `will-change` 规则；设计 §4：面板入场改宿主瞬时出现，`will-change` 四处→三处，toast 统一 250ms | 55 | 已修（设计文件修正） |
| G12 | 设计 §1.19 阴影措辞改为“浮层共用” | 58 | 已修（设计文件修正） |
| G13 | teardown 清除 `data-gpt-watched` 与 Escape 监听，复位订阅守卫 | 59 | 已修 |

**修复后复核（2026-12-05）：** node --check OK；manifest + 主题 JSON 合法；CSS 括号 132/132；规则层 0 `!important`、0 `transition: all`、0 `send_button`、0 Claude/Muse token、0 深色分支、0 UA 嗅探、0 网络/数据/支付代码；`will-change` 声明 3 处（侧栏、新消息、scrim）；药丸栏代码 0 处；冒烟测试 `design/gpt-smoke-test.js` 27 项断言全过。

**Stage 4 结论：13 遍（48–60）通过，门 3 通过，v3.0.0 可推送。**

**仍待真机验收（不阻塞推送，见计划 §7 清单 ①–⑨ + Q13）：** #top-bar 实高（JS 实测，fallback 56px）、#send_textarea 字号、viewport-fit、4 个外层 id（反查机制兜底）、数据库助手黑条与实验室红条（启发式兜底，未命中即原生）、TT 原生开关、#send_but 32px 锁死接受项、iPad 行为、长聊天性能、avatar_style: 0 是否圆形、抽屉面板挂载点与盒模型（Q7）、对话列表/角色双行激活映射（G5）。

## 复盘（任务 4.8，v3.0.0 推送后）

### v3 相对 v2 的改进（有证据）

| 维度 | v2 | v3 | 证据 |
|---|---|---|---|
| 外观目标 | Muse 应用风（陶土/暖纸/浅蓝气泡） | ChatGPT 官网浅色（白底/浅灰侧栏/无气泡助手/黑圆发送钮） | token 表 20 核心 + 6 别名，[E] 值经 2026-12-05 联网多源复核；对比度 6.58:1/19.44:1 |
| 抽屉/顶栏 | CSS 未覆盖，Dark Lite 深色漏出（用户实机判定“完全没用”） | 三层覆盖（body 变量 + 9 面板 :is() + 内容 id 反查） | design/04 §1.8、§2.7；静态终扫 0 深色分支；中和器对未命中节点兜底 |
| 底部导航 | 悬浮药丸栏（v2 唯一在真机上出现的东西） | 删除（D1），侧栏接管导航 | 静态终扫药丸代码 0 处 |
| 斜杠命令 | 4 参调用形状正确，但安装函数与宿主全局同名，运行时自我递归栈溢出，命令从未注册 | 改名 `installSlashCommand`，走 `window.registerSlashCommand` | 冒烟测试 27 断言：注册成功、`radius 20/24` 生效、无参开设置 |
| 侧栏隐藏 | （v2 未审计出的问题域） | 修复 `display: none` 全宽生效杀死手机浮层 + 设置脱节 | 冒烟：手机汉堡开合 + 不碰设置 class |
| 校验手段 | 静态审计为主 | 静态终扫 + 可执行冒烟测试（27 断言，Node 最小 DOM） | design/gpt-smoke-test.js，随仓推送 |
| 审计遍数 | 38 遍 | 60 遍（Stage 2: 39–47；Stage 4: 48–60） | 本文件 |

### 残留问题（按优先级）

1. **真机未验收（最大项）：** 全部 §7 清单 ①–⑨ + Q13 仍待用户在 iPhone 上核对；v3 的一切结论都是静态/模拟的，v2 的教训就是“没上真机等于没做”。
2. **启发式兜底两处：** 数据库助手黑条与实验室红条靠计算样式猜节点；未命中即保持原生深色/红色，需真机截图确认。
3. **G5 小问题：** 侧栏“对话列表”与“角色”双行同面板，激活高亮只映射到“角色”。
4. **抽屉面板不定位：** 保持宿主定位（Q7 未答），iPad/桌面档的面板宽/右对齐未落实。
5. **远程残留：** `themes/Muse.json` 仍在仓库 main 分支（snapshot push 无删除能力），仅作历史；安装说明已指向 ChatGPT 主题。`PROJECT_PLAN_V3_CHATGPT.md`（立项前草稿）与 v2 设计文件未推送。
6. **冒烟测试是模拟：** 最小手写 DOM stub，未覆盖真实 WebView 的 MutationObserver/ResizeObserver/visualViewport 行为；键盘守卫与抽屉观察器在真机上仍需观察。

### 下一版本方向

- 第一优先级永远是真机反馈闭环：用户按 §7 清单逐项截图，修一轮再推，禁止再出现“只在本地自查就发版”的 v2 模式。
- 若 Q7（面板挂载点与盒模型）有真机数据，补抽屉面板定位规则；iPad 档可随之定稿。
- 若启发式两处未命中，改走真机 DOM 探针（在扩展内打日志或截图比对），不再猜选择器。
- 若用户要聊天历史列表，单独做一版（需真机确认聊天列表节点的挂载方式），不塞进 v3 的修补轮。

---

## v3.1.0 审计（2026-12-05，源码 + 探针打底重做）

**范围：** style.css / index.js 按 `design/tt-source-dom-map.md` §§7/9 重写；
`themes/ChatGPT.json` 不动（34 字段，`chat_display: 0`、`fast_ui_mode: true`、
`avatar_style: 0` 均保持 v3.0.0）；manifest 3.1.0；新增
`design/gpt-1to1-table.md`；DOM 图补 §9.5（4 处 `!important`）与 §9.6
（D-1–D-10 实施决定）；计划 §10.5 补 10–18 项；README 同步。
**透镜分工（本节）：Jobs** 审 1:1 像不像、砍什么；**Karpathy** 审机制是否
最简单；**Graham** 审范围（先能用、不塞新功能）。每遍末尾标注决定透镜。

| 遍 | 透镜 / 主题 | 结论与发现 | 处理 |
|---|---|---|---|
| 61 | Jobs：1:1 设计 | 逐行核对 `gpt-1to1-table.md`：26 行组件，20 行 Match/Near match，6 行强制偏差（顶栏条、红条、选中态、系统消息、卡片、新对话/对话列表）均有源码/探针强制理由；无自创组件、无 Muse/Claude 残余。**发现：** 用户气泡最大宽 v3 是 78%，S3 实测 70%；侧栏悬停 v3 是 `#EFEFEF` [E]，S2 实测 `#ECECEC` | 气泡改 70%；悬停改 `#ECECEC`（Jobs：像素级就按实测值，不留估计值） |
| 62 | Karpathy：工程简单 | 变量层选 CSS `!important` 而非 JS + 重断言 observer（无竞态、零 observer）；`#mes_stop` 跟宿主走、删 `gpt-generating` 第二真相来源；顶栏量高机制整段删除；黑条文本匹配复用既有 chat observer，不新增 observer。**发现：** 删 `measureTopBar`/`watchTopBar`/`topbarObserver`/`updateGeneratingState`/`watchStopButton`/`generationSubscribed`/`stopObserver`，净删约 120 行 JS | 已删；冒烟 32 断言全过（Karpathy：删代码就是修 bug） |
| 63 | Graham：范围 | 无新功能：`chat_display` 保持 0（不改气泡模型）；不自造对话历史列表；黑条只做最后手段；主题颜色选择器被 `!important` 压住是已知限制而非待修项 | 不改代码；记入 README（Graham：先让核心像，再谈别的） |
| 64 | 静态终扫 | node --check OK；manifest + 主题 JSON 合法；CSS 括号 154/154；`!important` 声明 15 条 / 恰 4 处（变量层 10 条、`#bg1` 1 条、标题栏 1 条、红条 3 条）；`transition: all` 0；`@layer` 0；`100vh` 0；`send_button` 0；Claude/Muse token 0；深色分支 0；UA 嗅探 0；网络/数据/支付代码 0；`will-change` 声明 3 处（侧栏、新消息、scrim）；动画宽/高/margin/padding/top/left/box-shadow 0 | 全绿 |
| 65 | 选择器核实（源码 + 探针） | 20 个 id 选择器全部 SRC-OK（9 面板 + 顶栏/聊天/输入框/红条/`#bg1`）；9 面板全部 PROBE-OK；rbt 类名逐字取自探针；`#bg_custom` 源码 0 命中（死规则）；`#extensionsMenu` + `.list-group-item` 有源码佐证（`extensions.js:268,933`、`index.html:6784`） | 删 `#bg_custom` 规则；其余保留 |
| 66 | 特异性与加载顺序 | 扩展 CSS 由 `addExtensionStyle` 以 `<link>` 追加到 `<head>`（`asset-loader.js:137`），在全部宿主 CSS 之后，等特异性时后来者赢；`html.gpt-theme body …`（≥(1,1,2)）胜过宿主 `#id`（1,0,0）；`.mes.selected` (1,3,2) 胜过宿主 (1,1,1)；无 `@layer` | 无修复 |
| 67 | iOS（390x763 @3x 主视口） | 19 条 `:hover` 全在 `@media (hover:hover) and (pointer:fine)` 块内（程序核实，无一漏网）；`:active` 覆盖侧栏/抽屉条/汉堡/发送/停止/标题栏 X；输入 16px 下限（3 处 16px + 输入框 17px）；触摸目标 ≥44px（抽屉条、标题栏 X、设置分段钮）；安全区 `env()` 全带 `0px` fallback；`100vh` 0；`visualViewport` 键盘守卫保留；`meta theme-color` 改白。**发现：** `#labModeWarning:hover` 起初写在 §8 未入媒体块 | 移入 §13 媒体块（Jobs：规则写了就要守，否则等于没写） |
| 68 | 键盘 / 输入框 | `decideComposerOffset` 保留（`#form_sheld` 实测，fallback 76px）；`#send_textarea` 17px、`field-sizing: content`、`max-height: 50dvh` 均为宿主值，主题不改；iOS 聚焦同步 `focus({preventScroll:true})` 保留；宿主 `index.html:8` 已设 `viewport-fit=cover` + `interactive-widget=resizes-content`，故 `env()` 有效 | 无修复 |
| 69 | 抽屉 / 顶栏 | 9 面板 `:is()` 列表与源码/探针一致；rbt 标题栏 5 条规则（背景 `!important` + 标题/副注/X）；红条 `#labModeWarning` 3 条 `!important`（背景/文字/悬停）；顶栏条变量层 + 元素规则双保险；`#top-bar` 只剩背景/边框/flex 居中，无标题规则 | 无修复 |
| 70 | 聊天 / 气泡 / 动画 | `[is_user]` 是唯一用户/助手判据（`script.js:3652`，`.mes` 无用户类）；用户气泡 `#F4F4F4`、24px、70%；助手无气泡；`.mes.selected` 浅色；`smallSysMes` 保持宿主居中 0.9×（不另画）；入场 280ms 只播一次（`mesid` 去重 + 剪枝）；减弱动效与动画开关生效 | 气泡 70%（见 61 遍） |
| 71 | 设置 / 斜杠 / 卸载 | 恰 3 项设置；`installSlashCommand` 命名修复保留（G1）；teardown 删 5 个自有节点、清 class、清 body 变量、清 `documentElement` 变量、恢复 `meta theme-color`、断开 2 个 observer、解绑 resize/Escape；**发现：** teardown 曾清 `mes_stop` 的 `data-gpt-watched`（该标记已随 `watchStopButton` 删除而无意义） | teardown 改为只清 `send_textarea` 标记；补 `SMART_VARS` 清除与 meta 恢复 |
| 72 | 冒烟测试 + 跨文件一致 | `design/gpt-smoke-test.js` 32 项断言全过（含新增 5 项：`documentElement` 四变量写入 + teardown 清除）；manifest 3.1.0 与 index.js `VERSION` 一致；README/计划/DOM 图版本号与变化清单一致；`themes/ChatGPT.json` 未动（34 字段复核）；`design/gpt-1to1-table.md` 来源链接逐条可打开（S1/S2/S3 当日抓取） | 无修复；门 3 通过 |
| 73 | 对比度 / 无障碍 | 文字 token 未变（`#0D0D0D`/`#5D5D5D`/`#8F8F8F` on `#FFFFFF`，v3.0.0 复核 19.44:1 / 7:1 / 占位仅用）；焦点 `:focus-visible` 2px 描边保留；按钮均有 `aria-label`；`user-select: none` 只在按钮上，正文可复制 | 无修复 |
| 74 | 修复后复核（终扫重跑） | 64 遍终扫重跑全绿（`!important` 15 条 / 4 处；`:hover` 19 条全在媒体块内；括号 154/154）；冒烟 32 断言全过；`git` 无本地仓库——推送走 github push-files CLI + NUL 清单（v2/v3 同款方法），推后核对远端 commit | 无修复 |

**修复表（v3.1.0，H1–H9）：**

| # | 修复 | 来源遍 | 状态 |
|---|---|---|---|
| H1 | 用户气泡最大宽 78% → 70%（S3 实测） | 61、70 | 已修 |
| H2 | 侧栏悬停 `#EFEFEF` → `#ECECEC`（S2 实测） | 61 | 已修 |
| H3 | 删顶栏量高机制（`measureTopBar`/`watchTopBar`/`--gpt-topbar-h`）与 `gpt-generating` JS 机制 | 62 | 已修，冒烟验证 |
| H4 | 删 `#bg_custom` 死规则 | 65 | 已修 |
| H5 | `#labModeWarning:hover` 移入 hover 媒体块 | 67 | 已修，程序核实 19/19 在块内 |
| H6 | teardown 补 `documentElement` 变量清除 + `meta theme-color` 恢复；删无意义的 `mes_stop` 标记清除 | 71 | 已修，冒烟验证 |
| H7 | 变量层机制定为 CSS `!important`（主）+ JS `setProperty`（备），不做重断言 observer | 62 | 已定，记入 DOM 图 §9.6 D-1 |
| H8 | `!important` 由 3 处增至 4 处（抽屉标题栏内联背景） | 67 | 已定，记入 DOM 图 §9.5 |
| H9 | `chat_display` 保持 0，不改气泡模型 | 63 | 接受（不改代码），记入 DOM 图 §9.6 D-2 |

**Stage 4 结论：14 遍（61–74）通过，门 3 通过，v3.1.0 可推送。**

**仍待真机验收（不阻塞推送，见计划 §7 清单 ①–⑨ + README 已知限制）：**
iPhone 390x763 上逐项核对——抽屉标题栏变白（9 个）、红条变浅灰、顶栏条与
输入框变白（`body.no-blur` 下）、黑条文本匹配、键盘弹出不遮输入框、
`.mes.selected` 浅色、头像圆形、长聊天滚动不重播。其余结论均为静态/模拟，
v2 的教训就是“没上真机等于没做”。
