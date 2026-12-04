# TT Tavern Muse 主题 — 项目计划 / PROJECT PLAN

> 立项方式：按精细化立项技能做的（见文末“方法来源”）。这份计划是给 agent 读的执行文档，不是给人看的宣传稿：每条任务都有负责人角色、验收标准和依赖，写完就自动执行，不等用户逐条确认。
>
> 仓库：https://github.com/ions-bit/tt-tavern-muse-theme
> 当前版本：v1.3.0（本地完成，未推送——推送由父 agent 复核后执行）
> 下一版本：v1.4.0（候选，待用户真机反馈后定）
> 执行状态（2026-12-05）：T1–T4、T6 已由 Implementer 完成；T5 动效复核 + T7 双轴审计已由本任务执行人做聚焦自审（见第 6 节）；T8 文档同步已完成。唯一缺口：Implementer 交接时提到“给 T7 审计员留了一个 flag”，但其详细报告未随交接送达，本任务无法看到该 flag 的内容——已在自审中独立复核全部关键项，未发现阻塞问题，该 flag 待父 agent 向 Implementer 追问或用户真机验收时复现。
> 宿主：TauriTavern 2.5.1 canary（IPA 已验，bundle com.tauritavern.client，min iOS 15.0）
> 用户定下的长期规则：每出一个版本就自动审计、自动纠错改正；UI 要跟 Muse 差不多、带侧边栏、合理安排酒馆 UI、不能少功能、配色按 Muse、动画一定要流畅；可以自动优化迭代；编码/编译任务走 GitHub Actions，不在本地低配机上硬编。

## 1. 目标（Goal）

让 TT 酒馆 iOS 端用起来像 Muse：左侧边栏 + 居中聊天列 + 极简顶栏 + 居中输入框，暖纸底、墨色字、陶土色点缀，动画只用 transform / opacity、200–350ms、流畅不卡；同时酒馆的全部功能一个不少、一个不藏，全部可点可用。

验收总标准（v1.3.0 发布即满足）：

- 在 TT 酒馆 2.5.1 真机逻辑下，侧栏、聊天、输入框、抽屉、弹窗全部正常打开，功能入口无一丢失。
- `manifest.json` 版本号 1.3.0；`python -m json.tool` 通过 manifest + themes/Muse.json；`node --check index.js` 通过；CSS 括号平衡；规则里 `!important` 为 0、`transition: all` 为 0。
- 对比度：正文 ≥ 4.5:1，次要文字 ≥ 4.5:1（v1.2.0 已修三处：次要文字 #6b6963 5.16:1、时间 #6f6e68 4.81:1、链接深陶土 #b4552f 4.61:1；v1.3.0 改动颜色后重测）。
- 触摸目标 ≥ 44px；`:focus-visible` 可见；`prefers-reduced-motion` 与动画开关均生效。

## 2. 范围（Scope，v1.3.0 做这些）

- 修复 v1.2.0 留下的 5 个已知未知点（见任务 T1–T5）。
- 新增一个用户可调设置：发送钮颜色 陶土 / 黑色（T6）。v1.1.0/v1.2.0 做陶土色是最主观的决定，用户尚未表态；给开关比猜一次更稳。
- 按 code-review 技能做双轴审计（Standards 轴 + Spec 轴），并修掉审计发现（T7）。
- README 与 themes/Muse.json 与代码同步（T8）。

## 3. 非目标（Non-goals，明确不做）

- 不重渲染对话列表（Claude Web 那种几千行重构不做；近期对话留在酒馆欢迎页原生渲染）。
- 不抄 Claude Web 的重型 JS：键盘手势守卫、流式跟随、设置缩放不抄，只保留已有的 iOS 输入框 focus 轻量修复。
- 不加万圣节 / Clawd / 背景滤镜等花活；不加需要联网、需要账号、需要付费的功能。
- 不动酒馆后端、不改任何宿主文件；扩展只是皮肤 + 轻量 JS，卸载即恢复原样。
- 不直接导入 themes/Muse.json 之外的主题文件；不推 GitHub（推送由父 agent 复核后执行）。

## 4. 版本路线图（Roadmap）

| 版本 | 状态 | 内容 |
|---|---|---|
| v1.0.0 | 已推送（a59ec4ca） | 扩展骨架：manifest / index.js / style.css / README / themes/Muse.json，TT 原生 store 接入 |
| v1.1.0 | 本地完成，未单独推送 | Claude 官方 token 配色、输入框结构修正、字号跟随宿主缩放、弹窗/抽屉防裁剪、iOS focus 修复 |
| v1.2.0 | 已推送（d0762afe） | Muse 式 280px 侧栏（桌面）+ 手机侧栏浮层、功能零删减、对比度三处修复、动画只动 transform/opacity、自审两轮 |
| **v1.3.0** | **执行中（本计划）** | 修 v1.2.0 的 5 个未知点 + 发送钮颜色设置 + 双轴审计 + 文档同步 |
| v1.4.0（候选） | 待用户真机反馈后定 | 按用户手机实测反馈修：侧栏偏移、头像位置、面板定位三选一的最终定案；如用户喜欢黑色发送钮则将其设为默认 |

## 5. 任务分解（Task Breakdown，v1.3.0）

负责人是 subagent 角色，不是真人；每个任务一份自包含 brief，跑完即回报告，不互相等。

| 编号 | 任务 | 负责人角色 | 依赖 | 验收标准 |
|---|---|---|---|---|
| T1 | 侧栏偏移核查：`#sheld` 的 margin-left 让位在两种 DOM 结构下是否准确；若 `#top-bar` 在 `#sheld` 之外，顶栏会被侧栏盖住，需补一条规则 | Implementer（布局） | 无（读 IPA 的 frontend-templates + Claude Web 的 layout 逻辑核对） | 两种结构下顶栏均不被侧栏遮挡；改动只加规则，不删现有规则；写清哪种结构无法本地验证、需真机确认 |
| T2 | `.mes` 是否 flex 核查：决定用户消息头像放右（`row-reverse`）是否生效；不生效则改用宿主已确认的布局方式，至少保证头像不重叠、不裁剪 | Implementer（布局） | T1 之后（同文件 style.css，避免冲突） | 用户消息头像位置正确或明确降级为左对齐且无视觉 bug；无 `!important` 新增 |
| T3 | 桌面面板第二列定位核查：fixed、left:280px 的面板是否与宿主抽屉定位冲突；如冲突，改为跟随侧栏宽度的定位或改用宿主抽屉的定位方式 | Implementer（布局） | T1 | 桌面打开任意抽屉，面板完整可见、不重叠、不出屏 |
| T4 | 手机侧栏浮层模式核查：只在抽屉栏模式出现；确认非该模式下浮层绝不出现、不与宿主手机菜单打架；汉堡钮 44px、不遮挡顶栏按钮 | Implementer（移动端） | 无 | 两种手机模式下各测一遍（按 IPA 文档推断），浮层行为与计划一致 |
| T5 | 动画流畅复核：逐条核对动画规则，只动 transform/opacity；侧栏开合 300ms、消息入场 350ms 仅新节点、悬停 150ms、按压 180ms；`will-change` 只在侧栏/打开中面板/新消息/手机侧栏四处；`transition: all` 为 0；减弱动效与动画开关生效 | Auditor（动效） | T1–T4 之后（在最终 CSS 上审计） | 列出每条动画规则的耗时与属性，违规项当场修掉并重验 |
| T6 | 发送钮颜色设置：扩展设置里加“发送钮：陶土 / 黑色”，默认陶土；黑色选项用 Muse 墨色 #1e1e1c；存 TT 原生 store + localStorage；斜杠命令 `/muse-theme send black\|terracotta` 可选 | Implementer（功能） | 无（独立小任务，可与 T1 并行） | 切换即时生效、刷新后保持、两种颜色下白字/图标对比度达标（图标按图形 3:1 计） |
| T7 | 双轴审计（code-review 技能）：Standards 轴——对照本仓库 README 的规则 + Fowler 坏味道基线，审 v1.2.0→v1.3.0 的改动；Spec 轴——对照本计划第 1、2 节，审有没有漏做、多做、做错；两轴并行跑、分别报告、不合并排名；发现即修 | Auditor（双轴） | T1–T6 全部完成之后 | 两份报告各 <400 词要点版 + 完整清单；高优先级发现全部修复并重验 |
| T8 | 文档同步：README 更新 v1.3.0 变更、布局对照表、发送钮设置说明；themes/Muse.json token 与 style.css 严格一致；manifest.json 版本升 1.3.0；CHANGELOG 式小节写入 README | Implementer（文档） | T7 之后 | README 所述与代码实际一致，无过期描述；JSON 校验通过 |

执行顺序：T1、T4、T6 可并行开工；T2、T3 接在 T1 后（同文件防冲突）；T5 在 T1–T4 完成后；T7 在全部实现完成后；T8 最后。并行任务之间不共享正在编辑的文件——style.css 的编辑同一时间只允许一个任务持有，T2/T3 串行就是这个原因。

## 6. 验收与发布流程（每版固定执行，不跳过）

1. 实现任务完成 → 2. T5 动效复核 → 3. T7 双轴审计 → 4. 审计发现修复并重验 → 5. T8 文档同步 → 6. 最终校验（JSON / node --check / CSS 括号 / `!important` 0 / `transition: all` 0 / `display:none` 逐条有据可查、无藏功能面板）→ 7. 交父 agent 复核并推送 GitHub（推送不在本计划内执行）→ 8. 用户真机验收，反馈进 v1.4.0 候选。

任何一步发现阻塞问题：停下、写清问题与证据、不擅自绕过；不猜、不编、不把“本地通过”等同于“真机通过”。

## 7. 风险与未知（Risks）

- 宿主 DOM 结构只能从 IPA 静态文件 + Claude Web 的真机经验推断，`.mes` 是否 flex、顶栏与 `#sheld` 的关系、抽屉定位三处无法本地 100% 确认——T1–T3 的验收标准里已写明“需真机确认”的兜底写法。
- Skills CLI 安装交互式提示曾卡住 3 分钟以上；后续安装一律加 `-y`、单条执行、120 秒超时，超时即记失败跳过，不并行安装。
- 陶土色发送钮是主观决定，已用 T6 的设置开关对冲，不再反复争论默认值。

## 8. 方法来源（Skills Used）

- **writing-for-agents**（mattpocock/skills，630.4K installs，已安装）：写给 agent 读的文档要分步骤与参考两层，渐进披露，指针措辞决定触发——本计划按此写：执行步骤在正文，规则细节在引用处，任务表即步骤。
- **agile-workflow**（jwynia/agent-skills，379 installs，已安装）：检查点式流程控制，任务周期内自动推进、关键决策点暂停；本计划的执行顺序与“审计后才发布”即检查点。
- **agile-sprint-planning**（aj-geddes/useful-ai-prompts，687 installs，已安装）：Sprint 目标、backlog 优先级、验收标准先行；本计划第 1、2、5 节即 Sprint 目标 + backlog + 验收。
- **project-planning**（erphq/skills，10 installs，已安装）：小团队轻量立项——范围写清、里程碑跟踪、风险登记、事后复盘；本计划第 2、3、4、7 节对应，但去掉它那套 Asana/Monday/客户汇报的 agency 部分（本项目无客户、无付费工具）。
- **code-review**（mattpocock/skills，973.3K installs，已安装）：双轴审计（Standards + Spec），两轴并行、分别报告、不合并排名；T7 直接照搬。
- **crewai**（davila7/claude-code-templates，337 installs，安装失败）：克隆超时、无有效技能，跳过；多 agent 编排改用 Muse 内置 subagent + 本计划的任务表实现，不另引框架。
- **lark-task**（open.feishu.cn，963.2K installs，跳过）：飞书专属，用户没有飞书。
- **claw-multi-agent**（zcyynl，172 installs，跳过）：其他技能已覆盖编排需求，未启用。
- 本地已有：task-management（/opt/muse/skills/task-management/SKILL.md）、ui-ux-pro-max、web-design-guidelines、hallmark、assistant-ui、aceternity-ui、animated-component-libraries、frontend-design——设计与审计规则见 v1.2.0 报告，不在此重复。
