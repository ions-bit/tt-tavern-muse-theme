# TT Source DOM Map — TauriTavern 2.5.1 (source-grounded, probe-cross-checked)

> Purpose: the definitive selector reference for the TT Tavern theme rebuild (v3.1.0).
> v1/v2 failed because selectors were guessed from docs and reference repos. Every
> selector below comes from the actual source (`~/workspace/tt-tavern-src/`, clone of
> https://github.com/Darkatse/TauriTavern, version 2.5.1, commit `9e19cdf`) and/or the
> real-device probe dump (`../v2-reference/real-device-probe-20261205.json`, scanned
> 2026-12-05 00:07 UTC on the user's iPhone, viewport 390x763 @3x, `tauri://localhost/`,
> bodyBg `rgb(23,22,20)`, 6000 nodes capped).
>
> Conventions: **SRC** = verified in source. **PROBE** = verified in the live dump
> (computed style on the user's phone). **UNVERIFIED** = not found in either; do not use.
> File:line references are against the cloned source at the commit above.

## §0. Where the UI lives

| Piece | Location |
|---|---|
| Web UI entry | `src/index.html` (8,667 lines) — the whole SillyTavern-derived frontend is one HTML file plus `src/script.js` and `src/scripts/*` |
| Main stylesheet | `src/style.css` (6,841 lines) + `src/css/*.css` (backgrounds, extensions-panel, world-info, tauritavern-drawer-bar, …) |
| Build | rspack (`rspack.config.js`, `web:build`); no `public/` dir |
| Theme variables | CSS custom properties on `:root` (`src/style.css:71-82` defaults) + inline `setProperty` on `document.documentElement` by `src/scripts/power-user.js:1068-1089` |
| Theme JSON fields → variables | `power-user.js:185-194` reads the vars back out; `power-user.js:1068+` writes `main_text_color → --SmartThemeBodyColor`, `blur_tint_color → --SmartThemeBlurTintColor`, `chat_tint_color → --SmartThemeChatTintColor`, `user_mes_blur_tint_color → --SmartThemeUserMesBlurTintColor`, `bot_mes_blur_tint_color → --SmartThemeBotMesBlurTintColor`, etc. |
| Theme generator | `src/scripts/util/ThemeGenerator.js:287-290` (derives tint colors with alpha: blur 0.95, chat 0.6, user/bot mes 0.7) |

### Default (Dark Lite-ish) theme values — the colors that leak through when unstyled

SRC `src/style.css:71-82`:

| Variable | Default | Used for |
|---|---|---|
| `--SmartThemeBodyColor` | `rgb(220,220,210)` | body text |
| `--SmartThemeBlurTintColor` | `rgba(23,23,23,1)` | **drawer panels, top bar, menu buttons** |
| `--SmartThemeChatTintColor` | `rgba(23,23,23,1)` | **#chat background** |
| `--SmartThemeUserMesBlurTintColor` | `rgba(0,0,0,0.3)` | user bubble (over chat tint) |
| `--SmartThemeBotMesBlurTintColor` | `rgba(60,60,60,0.3)` | assistant bubble |
| `--SmartThemeBorderColor` | `rgba(0,0,0,0.5)` | borders/outlines |
| `--SmartThemeShadowColor` | `rgba(0,0,0,0.5)` | shadows |

Key mechanism: **almost every surface color in the app is one of these variables.**
An extension wins by (a) overriding the variables on `documentElement`/`body` (strongest
single move — one declaration recolors the whole app), or (b) beating the host rule's
specificity per element. v3 did (b) only, and never touched the variables — that is why
anything it forgot stayed dark. v3.1.0 should do (a) FIRST (write light values into the
`--SmartTheme*` variables on `documentElement`, same layer power-user.js uses), then (b)
for the elements whose colors do NOT come from variables (see §6).

### Host background rules that matter (SRC `src/style.css`)

| Selector | Rule | Line |
|---|---|---|
| `.drawer-content` | `background-color: var(--SmartThemeBlurTintColor); color: var(--SmartThemeBodyColor); border: 1px solid var(--SmartThemeBorderColor); border-radius:10px; display:none; position:absolute; top:var(--topBarBlockSize); min-width:450px; width:var(--sheldWidth); backdrop-filter: blur(var(--SmartThemeBlurStrength))` | 5956-5981 |
| `.drawer-content.openDrawer` | `display:block; overflow-y:auto; clip-path:inset(0); translate:none` | 5992-6000 |
| `.closedDrawer` | `clip-path: var(--tt-drawer-hidden-clip); translate: var(--tt-drawer-hidden-translate)` (transition on clip-path/translate, 5982-5986) | 5987-5990 |
| `#top-bar` | `background-color: var(--SmartThemeBlurTintColor); backdrop-filter: blur(...); z-index:3005; position:absolute; width:var(--sheldWidth); height:var(--bottomFormBlockSize)` | 822-836 |
| `#top-settings-holder` | `display:flex; height:var(--topBarBlockSize); width:var(--sheldWidth); position:relative; z-index:3005` | 5788-5795 |
| `#chat` (container) | `background-color: var(--SmartThemeChatTintColor); backdrop-filter: blur(var(--SmartThemeBlurStrength)); flex-direction:column` | ~938 |
| `.text_pole` (inputs) | `background-color: var(--black30a); color: var(--SmartThemeBodyColor); border: 1px solid var(--SmartThemeBorderColor)` | 2985-2992 |
| `.menu_button` | `background-color: var(--SmartThemeBlurTintColor); border: 1px solid var(--SmartThemeBorderColor)` | 4150-4162 |
| `.redWarningBG` | **`background-color: var(--crimson70a) !important;`** (`--crimson70a: rgba(100,0,0,0.7)`, line 51; hover `var(--fullred) !important`, 3981) | 3976-3983 |
| `.character_select` | flex row, padding, radius — **NO background-color of its own** (inherits panel bg) | 3590 |
| `.bg_example` | transparent bg (image fills it); `outline: 2px solid var(--SmartThemeBorderColor); box-shadow: 0 0 7px var(--black50a)` | `css/backgrounds.css:127` |
| `#send_but` | host rule sets ONLY `order: 2` — **no host size** (the "32px" came from claude-web's own CSS, not the host) | 1032 |
| `.mes_block` | base rule at 1622 (bubble bg comes from the user/bot blur-tint vars, see §4) | 1622 |
| `#bg-header-fixed` | `background-color: var(--SmartThemeBlurTintColor); border-bottom: 1px solid var(--SmartThemeBorderColor)` | `css/backgrounds.css:65` |
| `.extensions_toolbar` | `background-color: var(--SmartThemeBlurTintColor)` | `css/extensions-panel.css:164` |

## §1. Top bar — 9 drawers, no more, no fewer

SRC `src/index.html:76-77`: `#top-bar` is an **empty div** (its only runtime role: it is
shown/hidden together with `#top-settings-holder` by the immersive-fullscreen toggle,
`src/script.js:13518-13540`, which also sets `#chat` border-radius 10px). All icons live
in the sibling `#top-settings-holder` (`index.html:78`, closes 6778).

Toggle mechanism (SRC): one global binding `$('.drawer-toggle').on('click',
doNavbarIconClick)` (`src/script.js:13972`); `doNavbarIconClick()` (`src/script.js:12933`)
closes all other non-pinned `.drawer-content.openDrawer`, then toggles the clicked one.
State API `src/scripts/drawers.js:51-104`: open = `openDrawer` class (+ icon `openIcon`),
closed = `closedDrawer` (+ icon `closedIcon`, opacity 0.3, `style.css:5825-5832`).
Pinning adds `pinnedOpen`/`drawerPinnedOpen` (`RossAscends-mods.js:734-783`) but **no CSS
rule exists for them** — pinning is JS-only.

| # | Tab (screenshot) | Outer `.drawer` (SRC) | Icon (SRC) | Panel `.drawer-content` (SRC) |
|---|---|---|---|---|
| 1 | 预设 | `#ai-config-button` :80 | `#leftNavDrawerIcon` fa-sliders :82 | `#left-nav-panel` `fillLeft` :84 |
| 2 | API | `#sys-settings-button` :2390 | `#API-status-top` fa-plug-circle-exclamation :2392 | `#rm_api_block` :2394 |
| 3 | 格式 | `#advanced-formatting-button` :4422 | (no id) fa-font :4424 | `#AdvancedFormatting` :4426 |
| 4 | 世界书 | `#WI-SP-button` :5002 | `#WIDrawerIcon` fa-book-atlas :5004 | `#WorldInfo` :5006 |
| 5 | 美化 / 设置 | `#user-settings-button` :5209 | (no id) fa-user-cog :5211 | `#user-settings-block` :5213 |
| 6 | 背景 | `#backgrounds-button` :6011 | (no id) fa-panorama :6013; toggle wrapper `#backgrounds-drawer-toggle` :6012 | `#Backgrounds` `bg-drawer-layout` :6015 |
| 7 | 扩展 | `#extensions-settings-button` :6108 | (no id) fa-cubes :6110 | `#rm_extensions_block` :6112 |
| 8 | 用户 | `#persona-management-button` :6195 | (no id) fa-face-smile :6197 | `#PersonaManagement` :6199 |
| 9 | 角色 | `#rightNavHolder` :6363 | `#rightNavDrawerIcon` fa-address-card :6365; toggle wrapper `#unimportantYes` :6364 | `#right-nav-panel` (`<nav>`, `fillRight`) :6368 |

PROBE confirms all 9 (same ids, same order). PROBE extra fact: **drawer toggles contain
TEXT labels on this build** (toggle textContent: 预设 / API / 格式化 / 世界书 / 设置 /
背景 / 扩展·正则 / 人设 / 角色) — the strip is text tabs, not icon-only. The `.drawer`
wrappers themselves are transparent; the strip's dark bg comes from `#top-settings-holder`
itself.

**There is NO separate `beautify` drawer and NO separate `settings` drawer** (case-insensitive
search for `beautif` in `index.html`, `style.css`, `css/`, `scripts/` = 0 hits). 美化 and
设置 both map to `#user-settings-block`. **There are NO `__black` / `__white` background
items** — only `__transparent.png` as the default (`src/scripts/backgrounds.js:168-169`).

### Drawer panels — inner structure (SRC)

- **预设 `#left-nav-panel`**: drag grip `#left-nav-panelheader` :85; pin
  `#lm_button_panel_pin` :86-90; `.scrollableInner` :100 → `#ai_response_configuration`
  :101 → 4 preset groups (`#settings_preset` :122, `#settings_preset_novel` :164,
  `#settings_preset_openai` :210, `#settings_preset_textgenerationwebui` :247);
  `#common-gen-settings-block` :267 with sliders `#amount_gen` :271, `#max_context` :305;
  sampler `.range-block` = label + `input[type=range].neo-range-slider` +
  `input[type=number].neo-range-input[data-for]`.
- **API `#rm_api_block`**: `<h3 id="title_api">` :2395; `#main_api` select :2398-2404;
  per-backend blocks (`#kobold_api_block` :2476, `#openai_api` :3015, …); Connect
  `#api_button` :2484 / `#api_button_openai` :4400.
- **格式 `#AdvancedFormatting`**: header + `#af_master_import` / `#af_master_export`
  :4427-4447; notice `#advanced-formatting-cc-notice` :4449; 3 columns `#ContextSettings`
  :4456, `#InstructSettingsColumn` :4585, `#SystemPromptColumn` :4778.
- **世界书 `#WorldInfo`**: grip `#WorldInfoheader` :5007; pin `#WI_panel_pin` :5009-5015;
  `#wi-holder` :5023 → multi-select `#world_info` :5034, activation inline-drawer
  `#wiActivationSettings` :5051 (sliders `#world_info_depth`, `#world_info_budget`, …);
  editor `#world_popup` :5158, search `#world_info_search` :5182, entries list
  `#world_popup_entries_list` :5203; entry template `.world_entry` at :7516-7517
  (card bg `css/world-info.css:292-294`).
- **美化 `#user-settings-block`**: header `#ui_language_select`, `#version_display`
  :5215-5235; `#tauritavern_settings_button` :5238; settings search `#settingsSearch`
  :5245; `#user-settings-block-content` :5248 → `#UI-Theme-Block` :5249: theme preset
  `#themes` select :5267 + import/export/delete/update/save buttons :5254-5274;
  **Theme Colors** inline-drawer :5328-5329 → `#color-picker-block` :5333 with
  `<toolcool-color-picker>`s (`#main-text-color-picker`, `#chat-tint-color-picker`,
  `#blur-tint-color-picker`, `#user-mes-blur-tint-color-picker`,
  `#bot-mes-blur-tint-color-picker`, … :5335-5371). **This panel writes the theme
  variables every other drawer consumes.**
- **背景 `#Backgrounds`**: fixed header `#bg-header-fixed` :6016 (title +
  `#background_fitting` select :6022, `#bg_add_folder_button`, `#add_background_button_top`;
  row 2 search `#bg-filter` :6043 + sort `#bg-sort`); tabs `#bg_tabs` →
  `#bg_global_tab` (breadcrumb `#bg_folder_breadcrumb`, cards grid `#bg_folder_grid` :6090
  + `#bg_menu_content` :6091) and `#bg_chat_tab` (`#bg_custom_content` :6094).
  Cards are **JS-generated**: template `#background_template .bg_example` :7066-7067
  (`.bg_example_img`, `.jg-menu`, `.BGSampleTitle`), cloned by `createThumbnailElement()`
  (`src/scripts/backgrounds.js:235-239`). Grid: `#bg_menu_content, #bg_custom_content
  { display:grid; grid-template-columns: repeat(var(--bg-thumb-columns, 5), 1fr) }`
  (`css/backgrounds.css:99`).
- **扩展 `#rm_extensions_block`**: `.extensions_block` :6113: header (`#extensions_details`,
  `#third_party_extension_button` Install) :6114-6129; two columns of **empty placeholder
  containers filled by JS at runtime**: `#extensions_settings` :6131
  (`#assets_container`, `#typing_indicator_container`, …) and `#extensions_settings2`
  :6149 (`#websearch_container`, `#regex_container`, `#vectors_container`, …).
- **用户 `#PersonaManagement`**: header + Backup `#personas_backup` / Restore
  `#personas_restore` :6200-6224; `#persona-management-block` :6226: search
  `#persona_search_bar` :6233, sort `#persona_sort_order`, grid toggle
  `#persona_grid_toggle`, list/grid `#user_avatar_block[role=list]` :6242; right column
  current persona `#your_name`, `#persona_description` textarea.
- **角色 `#right-nav-panel`**: grip `#right-nav-panelheader` :6369;
  `#CharListButtonAndHotSwaps` :6371 (pin `#rm_button_panel_pin` :6374);
  list panel `#rm_characters_block.right_menu` :6730: fixed top `#charListFixedTop` →
  `#rm_button_bar` (Create `#rm_button_create`, import `#character_import_button`, group,
  sort `#character_sort_order`, search toggle `#rm_button_search`), search form
  `#form_character_search_form` → **search bar `#character_search_bar.text_pole`** :6757,
  tag filters `.rm_tag_filter`, pagination `#rm_print_characters_pagination`,
  **cards container `#rm_print_characters_block[role=list]`** :6773 (empty in HTML, JS-filled).
  Card template `#character_template .character_select.entity_block` :7598-7599
  (`.avatar`, `.ch_name`, `.ch_fav_icon`, `.ch_description`, `.tags_inline`).

### Drawer positioning (SRC `src/style.css:5956-6054`)

- Generic centred panels: `position:absolute; top:var(--topBarBlockSize); min-width:450px;
  width:var(--sheldWidth)` (5956-5981). `#WorldInfo` and `#floatingPrompt` are
  `position:fixed` (6016-6023).
- `#left-nav-panel.fillLeft` / `#right-nav-panel.fillRight`: `position:fixed; top:0;
  height:100%; width:calc((100dvw - var(--sheldWidth) - 2px)/2); min-width:100px`
  (6016-6054); `.fillLeft { left:0 }`; `.fillRight { right:0; …; z-index:3000 }`;
  open fill panels use `display:flex`.
- Extra static `.drawer-content` panels OUTSIDE `#top-settings-holder` (no `.drawer`
  wrapper, opened programmatically): `#completion_prompt_manager_popup` :7669,
  `#floatingPrompt` :8177, `#cfgConfig` :8321, `#logprobsViewer` :8487.
- **No script creates a top-level `.drawer`** — the mechanism exists
  (`drawers.js` MutationObserver auto-initialises later-added drawers; `drawer-bar.js:6,29`
  notes "Extensions add drawers") but no core code adds one.

## §2. Chat & composer (SRC + PROBE)

SRC `src/index.html:8519-8562`:

| Element | SRC | PROBE |
|---|---|---|
| `#sheld` (main area) | :8519, transparent | 390x721, transparent |
| `#chat` | :8521, bg `var(--SmartThemeChatTintColor)` + backdrop blur (`style.css:~938`) | bg `rgba(23,22,20,0.72)` (translucent dark — the 0.6-alpha chat tint over body `rgb(23,22,20)`) |
| `.mes` (message row) | template :7838: `<div class="mes" mesid="" ch_name="" is_user="" is_system="" bookmark_link="">` — **`is_user` attribute CONFIRMED** | samples: `div.mes.fade`; children `.for_checkbox`, `input.del_checkbox`, `.mesAvatarWrapper` (`.avatar > img`, `.mesIDDisplay` `#tt-<uuid>` "#0", `.mes_timer`, `.tokenCounterDisplay`), `.swipe_left`, `.mes_block`, `.mes_buttons` |
| `.mes_block` (bubble) | base rule `style.css:1622`; bg from user/bot blur-tint vars | **assistant bubble bg `rgba(36,33,29,0.92)`**, fg `rgb(232,225,214)` |
| `.mes_buttons` / `.extraMesButtons` | `style.css:3672` | `.extraMesButtons` bg `rgb(41,38,34)` (dark — needs explicit transparent rule, v3 has it) |
| `.mesAvatarWrapper .avatar img` | avatar shape via `avatar_style` theme field | PROBE bodyClasses include `square-avatars` — **avatars are SQUARE on this device**, `avatar_style: 0` did NOT make them round; v3's `.avatar img { border-radius:50% }` is the (only) way to round them |
| `#form_sheld` | composer container (JS: `#form_sheld.isExecutingCommandsFromChatInput` hides `#send_but`/`#mes_continue`, `style.css:1057`) | tree truncated before it (6000-node cap consumed by drawers) — SRC only |
| `#send_form` | :8528, class `no-connection` when offline | SRC only |
| `#send_textarea` | :8546 | SRC only |
| `#options_button` | :8544 (fa-bars) | SRC only |
| `#mes_impersonate` / `#mes_continue` | :8560-8561, `displayNone` until relevant | SRC only |
| `#mes_stop` | :8557, class `mes_stop interactable`; host `#send_form .mes_stop { display:none; … }` (`style.css:~1044`) | SRC only |
| `#send_but` | :8562, `fa-solid fa-paper-plane interactable displayNone`; host rule sets ONLY `order: 2` (`style.css:1032`) — **no host size; the "32px" was claude-web's own CSS, not the host**; generating-state rules at `style.css:4904-4916` (`body[data-generating="true"] … #send_but`) | SRC only |
| `#bg1` | :65, class `tt-window-background` (PROBE) | 390x844, transparent |
| `.welcomePanel` | welcome panel inside `#chat` | PROBE: `div.welcomePanel.recentHidden` 364x119, header title + version "TauriTavern 2.5.1 'dev' (a59416f39b39)", recent-chats shortcuts |

## §3. The two mystery elements — SOLVED (one found, one proven absent)

### 3a. Lab red banner — FOUND, exact id

- **SRC `src/index.html:96`**: `<div id="labModeWarning" class="redWarningBG textAlignCenter displayNone" data-i18n="MAD LAB MODE ON">MAD LAB MODE ON</div>` — direct child of `#left-nav-panel` (preset drawer, first element).
- **SRC `src/scripts/power-user.js:595`**: `$('#labModeWarning').toggleClass('displayNone', !power_user.enableLabMode)` — visible exactly when lab mode is on.
- **SRC `src/style.css:3976-3983`**: `.redWarningBG { background-color: var(--crimson70a) !important; }` and `:hover { background-color: var(--fullred) !important; }`, with `--crimson70a: rgba(100,0,0,0.7)` (line 51).
- **PROBE**: `#left-nav-panel > div#labModeWarning.redWarningBG`, bg `rgba(100,0,0,0.7)`, text "疯狂实验室模式开启". PROBE's own redElements list was 0 because its detector required r>100 and r=100 exactly.
- **Why v3 missed it twice**: (1) v3's computed-style neutralizer requires `c.r > 100` — the banner's r is exactly 100, so it misses by 1; (2) even a matching class would lose, because the host rule is **`!important`** — a normal `.gpt-lighten` declaration can never beat it regardless of specificity.
- **v3.1.0 fix (mandatory)**: explicit rule `#labModeWarning { background-color: <light> !important; color: <dark> !important; }` — a documented, scoped exception to the no-`!important` red line, forced by the host's own `!important`. Do NOT restyle `.redWarningBG` globally: the same class is also on delete buttons (`#world_popup_delete`, `src/index.html:5174`; quick-reply delete, `QuickReply.js:376`) which must stay red.

### 3b. "数据库助手 (0)" black bar — PROVEN ABSENT from core; third-party extension

- **0 hits** for `数据库助手` / `数据库助理` in the entire source (`src/`, `default/`, `docs/`).
- **0 hits** for `数据库助手` in the probe dump (the bar was not in the DOM when the probe ran at 00:07 UTC; the screenshots showing it were taken 07:11-07:12 CST in a different chat state).
- The user's phone HAS a third-party extension installed whose ids appear all over the probe
  tree: `xiaobaix_*` (57 occurrences — "小白助手" button visible in the tree, `xiaobaix_*_open_settings`, `xiaobaix_tavern_open_settings`, …). The black bar is a feature of an installed third-party extension (most plausibly that one), rendered only in some state — it has **no stable core id and no source to ground a selector on**.
- **v3.1.0 handling (documented last resort, not primary)**: keep a narrow, targeted observer
  that lightens an element whose `textContent` contains `数据库助手` (screenshot-grounded
  text, not a guessed selector) plus the computed-style dark-strip neutralizer for direct
  children of `#chat` that are not `.mes`/`.welcomePanel`. Record it as a known limit:
  if the bar's host extension re-renders it with its own `!important`, the theme cannot
  force it without breaking the extension.

## §4. The runtime-injected drawer header — v3's biggest blind spot

**PROBE**: every drawer panel's first child is
`<header class="rbt-titlebar rbt-sheet-head" style="background: rgb(23,22,20)">`
containing `<h2 class="rbt-titlebar-title"><i class="fa-solid …"> <span class="rbt-titlebar-text">预设</span></h2>`, `<span class="rbt-sheet-note">`, and `<button class="rbt-titlebar-x"><i class="fa-xmark"></i></button>`.
It appears in ALL 9 panels (paths verified in the dump).

**SRC**: the string `rbt-titlebar` / `rbt-sheet` / `rbt-` has **ZERO hits** in `src/` and
`src-tauri/` — the header is injected by the native iOS shell / embedded runtime at
runtime, not by the web frontend. It is NOT in `index.html` and NOT in any CSS file.
Its dark bg (`rgb(23,22,20)`) does not come from any theme variable, so v3's
`.drawer-content` rule cannot cover it (the header sets its own background).

**v3.1.0 fix (mandatory)**: explicit PROBE-grounded rules for
`.drawer-content > header.rbt-titlebar.rbt-sheet-head` (white bg, black text, hairline
bottom border), `.rbt-titlebar-title`, `.rbt-titlebar-text`, `.rbt-titlebar-x` (light
hover), `.rbt-sheet-note` (secondary text). No guessing — these classes are verbatim from
the live dump.

## §5. Extension loading & specificity — how extension CSS can lose

*(Resolved 2026-12-05: the two dedicated source reports landed (theme-system agent
e9877d61, chat/composer agent 884825fb) and are folded in as §9 below. Nothing in
this section is pending any more; §9 is the operative reference.)*

- Theme JSON values land as **inline custom properties on `document.documentElement`**
  (`power-user.js:1068-1089`), so they beat any stylesheet rule that merely *reads* the
  variable — but an extension that only writes its own rules and never touches the
  variables leaves every `var(--SmartTheme*)` consumer dark. This is the structural
  reason drawers stayed dark in v2: v2 styled `#chat` and a few classes but never the
  variables, and `.drawer-content`, `.menu_button`, `.text_pole`, `#top-bar`,
  `#bg-header-fixed`, `.extensions_toolbar` all read `var(--SmartThemeBlurTintColor)`.
- Host `.redWarningBG` uses `!important` (§3a) — the only host `!important` on a
  background found so far; everything else is specificity-vs-specificity, where
  `html.gpt-theme body …` (v3's pattern, specificity ≥ (1,1,2)) beats host `#id` (1,0,0)
  and `.class` (0,1,0) rules.
- iOS 27.1+ native drawer-bar mode: `src/css/tauritavern-drawer-bar.css:20-22` hides
  `#top-bar` and `#top-settings-holder > .drawer > .drawer-toggle` when
  `data-tt-drawer-bar` is set, and `src/scripts/drawer-bar.js:61-64` republishes every
  `#top-settings-holder > .drawer` as a native button whose activation just calls
  `control.click()` (`drawer-bar.js:37-48`). In that mode the strip is native UI and
  extension CSS cannot style it — the theme must then rely on the (JS-proxied) toggles
  still working, which they do by design. PROBE bodyClasses do NOT include a
  drawer-bar marker and the strip was present in the DOM, so the user's build was in
  web-strip mode at scan time.
- Extension CSS injection order (link vs appended `<link>`, before/after host CSS) and
  the full specificity table are now established — see §9.4: extension CSS loads AFTER
  all host CSS (appended `<link>` on APP_READY), so equal specificity wins by source
  order; never wrap rules in `@layer`.

## §6. PROBE computed-value table (ground truth for v3.1.0)

| Element (PROBE path) | Computed bg | Computed fg | Size |
|---|---|---|---|
| `body` | `rgb(23,22,20)` | `rgb(232,225,214)` | 390x844 |
| `div#top-settings-holder` | `rgba(33,31,28,0.96)` | `rgb(232,225,214)` | 390x42 |
| `div#top-bar` | `rgba(0,0,0,0)` (transparent, empty) | — | 390x42 |
| `div#sheld` | `rgba(0,0,0,0)` | — | 390x721 |
| `div#chat` | `rgba(23,22,20,0.72)` | `rgb(232,225,214)` | 390x676 |
| `#left-nav-panel` (and all `.drawer-content`) | `rgb(33,31,28)` | `rgb(232,225,214)` | panel |
| `header.rbt-titlebar` (every panel) | `rgb(23,22,20)` | `rgb(232,225,214)` | panel-width |
| `div#labModeWarning.redWarningBG` | `rgba(100,0,0,0.7)` | `rgb(220,220,210)` | panel-width |
| `.mes_block` (assistant) | `rgba(36,33,29,0.92)` | `rgb(232,225,214)` | — |
| `.extraMesButtons` | `rgb(41,38,34)` | `rgb(232,225,214)` | — |
| `.drawer-toggle` icons | transparent | `rgb(170,160,150)` (closed) | 22x30 |
| `a.menu_button` (welcome shortcuts) | `rgb(33,31,28)` | `rgb(232,225,214)` | 27x24 |
| `#bg1.tt-window-background` | transparent | — | 390x844 |

PROBE bodyClasses (relevant): `enableLabMode` (banner visible), `square-avatars`
(avatars square — `avatar_style: 0` ≠ round), `noShadows`, `no-timestamps`,
`no-modelIcons`, `rbt-shell-ready`, `rbt-compact`, `rbt-home`, `drop_target`,
`no_animation`, `safari`.

## §7. v3.0.0 selector audit — TOP 10 CORRECTIONS for v3.1.0 (ranked by impact)

| # | Correction | Evidence | Impact |
|---|---|---|---|
| 1 | **Write light values into the `--SmartTheme*` variables on `documentElement`** (body, blur tint, chat tint, user/bot mes tint, border, shadow) as the FIRST layer; keep per-element rules as the second layer. v3 never touched the variables. | §0, `power-user.js:1068-1089`; every drawer/button/input reads the vars | **Highest** — one move recolors all panels, buttons, inputs, top bar |
| 2 | **Add explicit `header.rbt-titlebar.rbt-sheet-head` rules** (bg white, text black, hairline border; title, note, X button). v3 has zero rules for it; it is the dark header bar on every open drawer. | §4, PROBE (all 9 panels) | Highest — visible on every drawer |
| 3 | **Add `#labModeWarning { background-color: <light> !important; color: <dark> !important; }`** — scoped `!important`, the only way to beat host `!important`. Also fix the neutralizer threshold: host r=100 exactly, v3 required r>100 (missed by 1). Never restyle `.redWarningBG` globally (delete buttons use it). | §3a, `style.css:3976-3983`, PROBE | Highest — the red banner survived two versions |
| 4 | **Fix the top strip properly**: v3 styles `#top-settings-holder` (correct element) but never verified why it lost on device — check injection order + whether host sets its bg via a later rule or inline style; keep the rule AND back it with the variable override from #1 (`--SmartThemeBlurTintColor` → white). PROBE bg `rgba(33,31,28,0.96)` must become white. | PROBE; `style.css:5788-5795` | Highest — the strip was dark in every screenshot |
| 5 | **Stop treating `#top-bar` as a flex bar with buttons/title**: it is an EMPTY div (SRC :76-77); v3's `#top-bar > button / :not(button)` rules only affect its own injected hamburger. The "title covered" overlap in v2's screenshots was the strip/panel headers, not `#top-bar` children. Keep the hamburger injection, drop the title-flex assumptions. | SRC `index.html:76-77`, `script.js:13518-13540` | High — removes a wrong mental model |
| 6 | **Avatars**: PROBE proves `avatar_style: 0` does NOT round avatars (`square-avatars` class on body). Keep v3's `.avatar img { border-radius:50% }` (it is the only rounding mechanism) and delete any claim that the theme JSON controls it. | PROBE bodyClasses | Medium |
| 7 | **`#send_but` 36px is safe**: host sets only `order: 2`, no size, no `!important` (`style.css:1032`). v3's 36px black circle stands; the "32px host lock" fear in v3's README is wrong — it was claude-web's own CSS. Keep 36px, remove the fallback note. | SRC `style.css:1032` | Medium — kills a false constraint |
| 8 | **Character/background cards need no card-bg rules**: `.character_select` has no own background (inherits panel bg, `style.css:3590`); `.bg_example` bg is transparent with a border-color outline (`backgrounds.css:127`). v3's "neutralizer catches dark cards" comment is misleading — the panel-bg rule + variable override is what fixes them. Add explicit `.bg_example { outline-color: hairline }` if needed, nothing else. | SRC | Medium |
| 9 | **v3's 9-panel `:is()` list is CORRECT** (all 9 panel ids verified in SRC + PROBE). No separate beautify/settings panel exists; `__black`/`__white` background items do not exist. Remove any code/comments assuming them. | §1 | Low (confirmation, not a fix) |
| 10 | **Black bar: no core selector exists — stop hunting in core.** Handle via text-match observer (`数据库助手`) + chat-strip neutralizer as a documented last resort; record as a known limit tied to the user's installed third-party extension (xiaobaix ids throughout the probe tree). | §3b | Medium — sets the right expectation |

### v3 rules verified CORRECT (keep as-is)
`#chat`, `#chat > .mes`, `.mes_block` + `[is_user]` (attribute confirmed, template
`index.html:7838`), `.mes_text`, `#send_form`, `#send_textarea`, `#mes_stop`,
`#send_but`, `#form_sheld`, `.drawer`, `.drawer-content`, `.drawer-content.openDrawer`,
`.drawer-toggle`, `.drawer-icon`, `#top-settings-holder > .drawer`, the 9 panel ids,
`.text_pole`-scoped inputs, `.menu_button`, `dialog.popup`, `.mes_buttons` /
`.extraMesButtons` / `.mes_edit_buttons`, `.swipes-counter`, `.mesAvatarWrapper`,
`.welcomePanel`, `#bg1` / `#bg_custom`, `#sheld`, `#rightNavHolder`.

### v3 assumptions the source CONTRADICTS
- "Send button may be locked to 32px by the host" — false; host sets no size.
- "avatar_style: 0 = round" — false on this device (square-avatars).
- "The neutralizer catches the lab banner" — false twice over (r=100 threshold miss +
  host `!important`).
- "Top-bar title overlap is a `#top-bar` flex problem" — false; `#top-bar` is empty.
- "Dark cards need neutralizing" — false; cards inherit panel bg.

## §8. What the source closes vs what stays open

CLOSED by source+probe: all 9 drawer/panel ids, top strip element + its dark bg, chat
and bubble backgrounds, `is_user` attribute, `#send_but` sizing, lab banner id/class/
mechanism, rbt titlebar classes, variable system, no beautify/settings panel,
no `__black`/`__white` items, character/background card backgrounds.
STILL OPEN (needs the live device):
the black bar's host (third-party extension — needs its id from a fresh
probe run with the bar visible, or the extension's own source).
CLOSED by §9 since this section was written: extension CSS injection order
(appended `<link>` after all host CSS, §9.4), `#top-settings-holder` bg
(no host background rule — the dark came from the blur-tint var + backdrop
over the dark body; the var layer fixes it), full `.mes_block` base rule
(1622: padding/width only, no background — bubbles live under
`body.bubblechat`, §9.4).

## §9. Addendum — corrections from the theme-system + chat/composer reports (2026-12-05)

Two dedicated source reports landed after §§0–8 were written. They confirm the map and
add four corrections the rebuild worker MUST apply. (Full reports: theme-system agent
e9877d61, chat/composer agent 884825fb — delivered to the coordinator, not stored as files.)

### §9.1 Variable override: inline `<html>` style beats stylesheet variables

- Theme values are written as **inline styles on `documentElement`** (`power-user.js:1068-1106`).
  A stylesheet rule `:root { --SmartThemeBlurTintColor: #fff }` LOSES to that inline style.
  Only two things beat it: (a) JS `documentElement.style.setProperty(...)` (same layer,
  last write wins — but `applyThemeForCurrentContext` re-applies the theme on context
  switch, `power-user.js:1483-1508`, so the extension must re-assert, e.g. on a
  MutationObserver on `documentElement` attributes or on theme-change events), or
  (b) a stylesheet variable declaration with **`!important`** (codebase precedent:
  `src/css/tauritavern-oled-background.css:11-14` sets the four tint vars with
  `!important` on `html.tt-oled-background body`).
- **Correction to §7 #1**: the variable layer must use (a) with re-assertion or (b),
  not a plain `:root` rule. Recommend (b) for the four tint vars (simplest, no timing
  race) + (a) as belt-and-braces only if (b) proves insufficient. Document the choice.

### §9.2 `body.no-blur` host `!important` rules — Dark Lite has them ON

- Dark Lite sets `fast_ui_mode: true` → `body.no-blur` is present on the user's device.
  Host rules (`src/css/toggle-dependent.css:366-382`):
  `body.no-blur * { backdrop-filter: unset !important }` and
  **`body.no-blur #top-bar, body.no-blur #send_form { background-color: var(--SmartThemeBlurTintColor) !important }`**.
  v3's plain `#send_form` / `#top-bar` background rules LOSE to these — this is very
  likely why v3's composer/top-bar styling did not take effect in the v2 lineage.
  The variable layer (§9.1) fixes them elegantly: the `!important` rule still applies,
  but it now reads a WHITE variable. Also note `body.noShadows * { text-shadow: none !important }`
  (`toggle-dependent.css:466-468`) — harmless for a light theme.
- v3's own `themes/ChatGPT.json` also sets `fast_ui_mode: true`, so the `no-blur`
  rules are active even after importing it. Same fix applies.

### §9.3 `#bg1` needs `!important` — its image is an inline style

- `#bg1`'s image is set **inline via JS** (`background.style.backgroundImage = image`,
  `src/scripts/window-backdrop.js:10-11`, called from `backgrounds.js:1614-1621`).
  v3's `#bg1 { background-image: none }` (no `!important`) LOSES to that inline style.
  Precedent (`src/css/tauritavern-oled-background.css:3-21`): force it with
  `#bg1 { background-image: none !important; }` and/or `visibility: hidden !important`.
  **Third scoped `!important` exception** (with the lab banner and, if chosen, the
  variable layer).
- **`#bg_custom` does not exist.** `#bg_custom_content` (`index.html:6094`) is the
  per-chat background thumbnail list inside the Backgrounds drawer, not a layer.
  v3's `#bg_custom` rule is dead — remove it.

### §9.4 Chat/composer mechanics the map understated

- **Bubbles only exist in bubble mode**: `.mes` has NO background in default mode
  (`style.css:1294-1302`); bubble backgrounds live under `body.bubblechat`
  (`toggle-dependent.css:307-318`), toggled by `chat_display` (`power-user.js:971-986`).
  Dark Lite AND v3's `themes/ChatGPT.json` both set `chat_display: 0`, so the
  user/bot tint variables are invisible unless the theme sets `chat_display: 1`.
  v3 styles `.mes_block` directly, so its bubbles work regardless — but the variable
  layer's user/bot tints only matter if `chat_display` is 1. Worker: either set
  `chat_display: 1` in the JSON (changes bubble model — decide deliberately) or keep
  0 and rely on `.mes_block` rules; record the decision.
- **`.mes` has no user/assistant class** — only the `is_user="true"/"false"` attribute
  (`script.js:3652`, template `index.html:7838`). v3's `[is_user]` selectors are the
  only correct discriminator. System/tool variants are extra classes `smallSysMes` /
  `toolCall` (`script.js:3690-3691`).
- **Avatar shape is body-class driven** (`applyAvatarStyle`, `power-user.js:955-960`:
  `big-avatars` / `square-avatars` / `rounded-avatars`; `avatar_style` enum
  ROUND:0, RECTANGULAR:1, SQUARE:2, ROUNDED:3, `power-user.js:111-114`). PROBE shows
  `square-avatars` on the body despite Dark Lite's `avatar_style: 0` — the live setting
  on the device is square. v3's `.avatar img { border-radius: 50% }` remains the only
  rounding mechanism; do not claim the JSON controls it.
- **`#send_but` visibility is three independent mechanisms**: connection state
  (`RA_checkOnlineStatus`, `RossAscends-mods.js:344-371`, adds/removes `displayNone`);
  generation state (pure CSS `body[data-generating="true"]`, `style.css:4904-4916`,
  with an `!important` re-show exception for agent-guidance); `#mes_stop` is
  **inline-style driven** (`showStopButton()` sets `display:flex`, `script.js:4408-4410`;
  `hideStopButton()` sets `display:none`, `:4412-4417`). v3 keys stop-button visibility
  off its own `body.gpt-generating` class — it must stay in sync with the host's
  `data-generating` attribute; prefer keying off `body[data-generating="true"]` directly.
  `.displayNone { display: none !important; }` (`style.css:3454-3456`) beats v3's
  `display:inline-flex` on `#send_but` when offline — correct behavior, do not fight it.
- **Composer sizing is variable-driven, no hardcoded 32px**: `--bottomFormBlockSize`
  (`style.css:107-109`); `#rightSendForm>div` sized by that var (`:1012-1024`);
  `#send_form` has `border-radius: 0 0 10px 10px` and `background-color:
  var(--SmartThemeBlurTintColor)` (`:968-977`); `#send_textarea` is transparent,
  `field-sizing: content`, `max-height: 50vh` (`:1692-1712`).
- **`#chat .mes.selected { background-color: rgb(102,0,0) }`** (`style.css:1301-1304`) —
  hardcoded dark red, NOT a variable. v3 has no rule for it. Add a light `.mes.selected`
  rule in v3.1.0.
- **Extension CSS loads AFTER all host CSS**: `addExtensionStyle` appends a `<link>` to
  `<head>` at runtime (`extensions/runtime/asset-loader.js:74-126`), triggered on
  `APP_READY` (`extensions.js:2574-2580`), extensions sorted by `loading_order` then
  name. At equal specificity, extension rules win by source order. **Do NOT wrap rules
  in `@layer`** — the Rust host flattens `@layer` wrappers for legacy WebViews
  (`css_compat.rs:4-13,190-193`), and layered rules lose to ALL unlayered host rules.
  Host load order (`index.html:30-57`): fonts → fontawesome/jquery-ui/etc →
  `style.css` (which `@import`s 16 sheets first) → st-tailwind/rm-groups/group-avatars/
  toggle-dependent/world-info/extensions-panel/select2-overrides/mobile-styles/macros →
  tauritavern-oled-background.css → tauritavern-drawer-bar.css (last).
- **iOS native drawer-bar mode** (iOS 27.1+ only): the bar is native UIKit
  (`UIVisualEffectView` + `UIStackView` + `UIButton` per drawer,
  `ios_drawer_bar.rs:213-260`); the page only publishes `{id,title,open,mark}` and
  receives taps as `tt-drawer-bar-activate` events that click the hidden page toggle
  (`drawer-bar.js:35-87`). `data-tt-drawer-bar` on `<html>` hides `#top-bar` and the
  toggles (`tauritavern-drawer-bar.css:20-22`) but the holder and panels stay in the
  page and remain styleable. PROBE shows no drawer-bar marker — the user's build was
  in web-strip mode at scan time. Extension CSS can never style the native bar itself.
- **Theme discovery**: bundled themes in `default/content/themes/` (5 files incl.
  `Dark Lite.json`); `Dark Lite.json` sets `user/bot_mes_blur_tint_color:
  rgba(30,30,30,0.9)`, `fast_ui_mode: true`, `noShadows: true`, `chat_display: 0`,
  `chat_width: 50`, `custom_css: ""`. A light theme must override every `--SmartTheme*`
  var AND the mode flags; `custom_css` in the JSON is appended as `<style id="custom-style">`
  (`power-user.js:1110-1121`) — a JSON-side override channel if ever needed.

### §9.5 Revised `!important` exception list for v3.1.0 (exactly four, all scoped)

1. `#labModeWarning` background + color (host `!important`, §3a).
2. `#bg1` `background-image: none` / `visibility: hidden` (host inline style, §9.3).
3. The `--SmartTheme*` variables IF the worker chooses the CSS route (§9.1b), scoped as
   `html.gpt-theme` (or `html.tt-oled-background`-style scoping per precedent).
   If the worker chooses JS `setProperty` + re-assertion instead, this exception is
   not needed — record the choice either way. No other `!important` anywhere.
4. **(added in v3.1.0 implementation) `header.rbt-titlebar.rbt-sheet-head`
   `background-color`** — the runtime injects the header with an INLINE
   `style="background: rgb(23,22,20)"` (PROBE, §4), and only a stylesheet
   `!important` (or JS style mutation) can beat an inline style. Scoped to
   `.drawer-content > header.rbt-titlebar.rbt-sheet-head` only; title/note/X use
   plain rules (no inline styles on them in the probe). No other `!important`
   anywhere — the final audit must count exactly these four sites.

### §9.6 v3.1.0 implementation decisions (recorded 2026-12-05, all source-grounded)

| # | Decision | Choice | Reason / source |
|---|---|---|---|
| D-1 | Variable layer mechanism (§9.1) | **(b) CSS `!important` vars on `html.gpt-theme`** as the authoritative layer; **JS `documentElement.style.setProperty` at boot as belt-and-braces** (plain priority, no re-assertion observer) | Stylesheet `!important` beats the host's inline `setProperty` on the SAME element (`documentElement`) with no timing race; precedent `tauritavern-oled-background.css:11-14`. JS layer covers only a CSS-load failure; no observer is needed because the `!important` CSS wins over any later host re-apply (`power-user.js:1483-1508` re-applies with plain `setProperty`). v3's body-written `--gpt-*` vars are unchanged (they are the theme's own tokens, not host vars). |
| D-2 | `chat_display` (§9.4) | **Keep 0 (DEFAULT), do NOT set 1**; rely on v3's direct `.mes_block` rules for bubbles | Bubble mode would add host bubble chrome on `.mes` itself (`body.bubblechat .mes { padding, radius, border, bg }`, `toggle-dependent.css:307-318`) which fights the theme's `.mes_block` design (double bubble, wrong padding). The user/bot tint vars are still set to light values (harmless; they take effect if the user switches to bubble mode manually). |
| D-3 | `#mes_stop` visibility (§9.4) | **Key CSS off the host's `body[data-generating="true"]`**; delete v3's JS `gpt-generating` machinery (`updateGeneratingState` / `watchStopButton` / event subscription) | Host already drives visibility: `showStopButton()` sets inline `display:flex`, `hideStopButton()` inline `display:none` (`script.js:4408-4417`), and host CSS hides `#send_but` while generating (`style.css:4904-4916`). The theme's own class was a redundant second source of truth that could desync. `body[data-generating="true"] #mes_stop { display:inline-flex }` agrees with the inline style; the host's agent-guidance `!important` hide (`style.css:4914-4916`) is left native. |
| D-4 | `#bg_custom` (§9.3) | **Delete v3's `#bg_custom` rule** — the element does not exist | `grep id="bg_custom" src/index.html` = 0 hits; only `#bg_custom_content` (`index.html:6094`, thumbnail list inside the Backgrounds drawer) exists. Host CSS mentions `#bg_custom` in `toggle-dependent.css:376` but no such element is ever created. |
| D-5 | rbt header inline style (§4, §9.5#4) | **Scoped `!important` on the header background** (see §9.5#4) | Only `!important` or JS mutation beats an inline style; CSS is one declaration with no timing/observer cost. |
| D-6 | `.mes.selected` (§9.4) | **Add light rule** `#chat .mes.selected { background-color: var(--gpt-bubble-user) }` | Host hardcodes `rgb(102,0,0)` (`style.css:1301-1304`), not a variable; v3 had no rule. Specificity `html.gpt-theme body #chat .mes.selected` (1,3,2) beats host (1,1,1). |
| D-7 | Hover on iOS | **All `:hover` rules gated behind `@media (hover:hover) and (pointer:fine)`**; `:active` press feedback outside the gate | Touch has no hover — ungated hover sticks after tap (mobile-native §1). Desktop keeps hover; touch gets `:active`. |
| D-8 | iOS baseline | `-webkit-tap-highlight-color: transparent`; `touch-action: manipulation` on buttons/links; `user-select: none` on buttons only (never body); inputs `font-size ≥ 16px` floor; `overscroll-behavior: none` on root; `-webkit-overflow-scrolling: touch` on scroll containers; `-webkit-text-size-adjust: 100%` | mobile-native baseline + ios-safari-quirks §§2/7/8. Host `index.html:8` already sets `viewport-fit=cover` + `interactive-widget=resizes-content`, so `env(safe-area-inset-*)` is live; host also sets `maximum-scale=1, user-scalable=no` itself — that is the host's choice, the theme does not add or remove it. Host already uses `100dvh` (`style.css:843-844`); the theme uses no `100vh`. |
| D-9 | `meta theme-color` | **JS sets `meta[name=theme-color]` to `#FFFFFF` at boot** (host tag exists, `index.html:13`, currently `#333`; `power-user.js:1090` writes it from the theme's blur tint) | Status-bar / browser-chrome color should match the white page top (mobile-native §10). Original value stored and restored on teardown. |
| D-10 | Black bar text-match (§3b) | **Deepest-element match + walk up to the dark container** | Lightening the deepest text node alone would miss the bar's background; the walk finds the ancestor whose computed bg is dark (`luminance < 0.15`) and lightens that. Falls back to the deepest element itself if no dark ancestor is found. |
