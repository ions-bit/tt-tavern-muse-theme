/**
 * Muse Theme for TT Tavern — SillyTavern / TauriTavern UI extension
 * v1.2.0 — author: ions-bit — Muse sidebar (brand + search + new chat +
 * grouped nav, panels open as a second column), no TT function removed;
 * settings via window.__TAURITAVERN__.api.extension.store
 * (namespace 'muse-theme') with localStorage fallback; animations only
 * on newly-added messages (.muse-animated) so chat virtualization
 * remounts don't re-animate.
 *
 * Design goal: make TT Tavern look and feel like Muse — clean,
 * warm off-white, rounded bubbles, soft shadows, fast smooth
 * animations (200–350ms, cubic-bezier(.22,1,.36,1)).
 *
 * Defensive by design: TauriTavern's extension API surface can
 * differ from upstream SillyTavern (import paths, getContext,
 * extension_settings, slash commands). NOTHING here is a hard
 * dependency. All SillyTavern imports are dynamic + try/catch.
 * If every API is missing, the extension still works in DOM-only
 * mode: style.css is loaded by the host from manifest.json, and
 * settings are persisted to localStorage and applied as
 * data-attributes / CSS variables on <html>.
 *
 * No network calls. No credentials. No data leaves the device.
 */

const EXTENSION_NAME = 'muse-theme-tt-tavern';
const STORAGE_KEY = 'muse-theme-settings-v1';

const DEFAULT_SETTINGS = {
    theme: 'auto',        // 'auto' | 'light' | 'dark'
    animations: true,     // true | false
    bubbleRadius: 18,     // px, 8–28
    sidebarCollapsed: false, // 桌面侧栏是否收起（只影响侧栏，不动功能）
};

let settings = { ...DEFAULT_SETTINGS };
let stContext = null;      // getContext() result, if available
let stExtensionSettings = null; // extension_settings object, if available

/* ---------- settings persistence ---------- */

function loadSettings() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            settings = { ...DEFAULT_SETTINGS, ...parsed };
        }
    } catch (e) {
        console.warn('[Muse Theme] failed to read settings, using defaults', e);
        settings = { ...DEFAULT_SETTINGS };
    }
    // If SillyTavern's extension_settings object is available, let it win.
    try {
        if (stExtensionSettings && stExtensionSettings[EXTENSION_NAME]) {
            settings = { ...settings, ...stExtensionSettings[EXTENSION_NAME] };
        }
    } catch (e) { /* ignore */ }
    return settings;
}

function saveSettings() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (e) {
        console.warn('[Muse Theme] failed to save settings', e);
    }
    // TauriTavern native store (verified in TauriTavern 2.5.1 IPA:
    // window.__TAURITAVERN__.api.extension.store, namespace muse-theme).
    try {
        const store = window.__TAURITAVERN__ && window.__TAURITAVERN__.api && window.__TAURITAVERN__.api.extension && window.__TAURITAVERN__.api.extension.store;
        if (store && typeof store.setJson === 'function') {
            store.setJson({ namespace: 'muse-theme', key: 'settings', value: { ...settings } }).catch(() => {});
        }
    } catch (e) { /* ignore */ }
    try {
        if (stExtensionSettings) {
            stExtensionSettings[EXTENSION_NAME] = { ...settings };
        }
    } catch (e) { /* ignore */ }
    // Persist via SillyTavern's saveSettings if the host exposes it.
    try {
        if (stContext && typeof stContext.saveSettings === 'function') {
            stContext.saveSettings();
        }
    } catch (e) { /* ignore */ }
}

/* ---------- theme application ---------- */

function resolveTheme() {
    if (settings.theme === 'light' || settings.theme === 'dark') {
        return settings.theme;
    }
    // 'auto': follow the OS / host preference.
    try {
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }
    } catch (e) { /* ignore */ }
    return 'light';
}

function applyTheme() {
    const root = document.documentElement;
    const theme = resolveTheme();
    root.setAttribute('data-muse-theme', theme);
    root.setAttribute('data-muse-animations', settings.animations ? 'on' : 'off');
    root.style.setProperty('--muse-bubble-radius', `${clampRadius(settings.bubbleRadius)}px`);
    // Also set the classic SillyTavern SmartTheme variables where the
    // host reads them, so panels that don't use our CSS still match.
    try {
        const isDark = theme === 'dark';
        root.style.setProperty('--SmartThemeBodyColor', isDark ? '#f2f2ee' : '#1e1e1c');
        root.style.setProperty('--SmartThemeBlurTintColor', isDark ? 'rgba(28,28,26,0.88)' : 'rgba(250,250,248,0.88)');
        root.style.setProperty('--SmartThemeChatTintColor', isDark ? '#1c1c1a' : '#fafaf8');
    } catch (e) { /* ignore */ }
}

function clampRadius(v) {
    const n = Number(v);
    if (!Number.isFinite(n)) return DEFAULT_SETTINGS.bubbleRadius;
    return Math.min(28, Math.max(8, Math.round(n)));
}

/* ---------- settings UI ---------- */

function buildSettingsHtml() {
    const theme = settings.theme;
    const radius = clampRadius(settings.bubbleRadius);
    return `
<div class="muse-theme-settings">
  <div class="inline-drawer">
    <div class="inline-drawer-toggle inline-drawer-header">
      <b>Muse Theme</b>
      <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
    </div>
    <div class="inline-drawer-content">
      <p class="muse-theme-note">仿 Muse 的界面：暖白底、圆角气泡、柔和阴影、轻快动画。</p>
      <label class="muse-theme-row">
        <span>主题</span>
        <select id="muse-theme-select" class="text_pole">
          <option value="auto" ${theme === 'auto' ? 'selected' : ''}>跟随系统</option>
          <option value="light" ${theme === 'light' ? 'selected' : ''}>浅色</option>
          <option value="dark" ${theme === 'dark' ? 'selected' : ''}>深色</option>
        </select>
      </label>
      <label class="muse-theme-row">
        <span>UI 动画</span>
        <input id="muse-theme-animations" type="checkbox" ${settings.animations ? 'checked' : ''} />
      </label>
      <label class="muse-theme-row">
        <span>气泡圆角：<span id="muse-theme-radius-value">${radius}px</span></span>
        <input id="muse-theme-radius" type="range" min="8" max="28" step="1" value="${radius}" />
      </label>
    </div>
  </div>
</div>`;
}

function bindSettingsUi(container) {
    const select = container.querySelector('#muse-theme-select');
    if (select) {
        select.addEventListener('change', () => {
            settings.theme = select.value;
            saveSettings();
            applyTheme();
        });
    }
    const anim = container.querySelector('#muse-theme-animations');
    if (anim) {
        anim.addEventListener('change', () => {
            settings.animations = !!anim.checked;
            saveSettings();
            applyTheme();
        });
    }
    const radius = container.querySelector('#muse-theme-radius');
    const radiusValue = container.querySelector('#muse-theme-radius-value');
    if (radius) {
        radius.addEventListener('input', () => {
            settings.bubbleRadius = clampRadius(radius.value);
            if (radiusValue) radiusValue.textContent = `${settings.bubbleRadius}px`;
            applyTheme();
        });
        radius.addEventListener('change', () => saveSettings());
    }
}

function injectSettingsPanel() {
    // SillyTavern hosts extension settings under #extensions_settings.
    // TauriTavern keeps the same container in most builds; if it is
    // absent we retry a few times, then give up silently — the theme
    // itself (style.css) still applies, and settings stay in localStorage.
    const host = document.querySelector('#extensions_settings');
    if (!host) return false;
    if (host.querySelector('.muse-theme-settings')) return true;
    const wrapper = document.createElement('div');
    wrapper.innerHTML = buildSettingsHtml();
    host.appendChild(wrapper);
    bindSettingsUi(wrapper);
    return true;
}

function injectSettingsPanelWithRetry() {
    if (injectSettingsPanel()) return;
    let attempts = 0;
    const timer = setInterval(() => {
        attempts += 1;
        if (injectSettingsPanel() || attempts >= 20) clearInterval(timer);
    }, 500);
}

/* ---------- Muse 侧栏（v1.2.0） ----------
 * 原则：只“加”不“动”。宿主的 #top-settings-holder 本来就是左侧栏
 * 容器（.drawer 直系子元素就是全部面板），我们只做四件加法：
 *  1. 给每个抽屉开关补一个中文标签（读 title/aria-label，读不到
 *     就按抽屉 id 查下面的表，再读不到就用 id 本身）；
 *  2. 在栏顶加品牌行 + 搜索框 + “新对话”按钮；
 *  3. 加一个收起钮 + 收起后的展开钮（mini-rail，Claude Web 同款
 *     做法：代理按钮，只代点，不动宿主）；
 *  4. 分组小标题（对话 / 内容 / 设置），纯装饰。
 * 所有按钮都是代点酒馆原生的控件：新对话代点
 * #option_start_new_chat / #new_chat / #newChat，找不到时代走
 * /newchat；搜索回车打开角色抽屉并聚焦它里面的搜索框。
 * 不搬、不隐藏、不重渲染任何宿主节点；注入失败就静默放弃，
 * 样式（style.css）本身仍按图标栏显示，酒馆不受影响。 */

const SIDEBAR_LABELS = {
    rightNavHolder: '角色',
    'right-nav-panel': '角色',
    'left-nav-panel': '预设',
    rm_api_block: 'API 连接',
    AdvancedFormatting: '格式化',
    WorldInfo: '世界书',
    Backgrounds: '背景',
    rm_extensions_block: '扩展',
    'persona-management-button': '用户角色',
    PersonaManagement: '用户角色',
    'user-settings-button': '偏好设置',
    'user-settings-block': '偏好设置',
    'sys-settings-button': '系统设置',
    'extensions-settings-button': '扩展设置',
};

const SIDEBAR_NEW_CHAT_SELECTORS = '#option_start_new_chat, #new_chat, #newChat, [data-i18n="New Chat"], [data-i18n="Start new chat"]';
const SIDEBAR_CHAR_SEARCH_SELECTORS = '#character_search, #rm_characters_block input[type="search"], #rm_characters_block input[type="text"], .character_search input';

function sidebarHolder() {
    return document.querySelector('#top-settings-holder');
}

function drawerLabelText(drawer) {
    try {
        const span = drawer.querySelector('.muse-nav-label');
        if (span && span.textContent.trim()) return span.textContent.trim();
        const toggle = drawer.querySelector(':scope > .drawer-toggle');
        if (toggle) {
            // 开关自带的可见文字（去掉图标节点，只取文本节点）
            const native = [...toggle.childNodes]
                .filter((n) => n.nodeType === 3 && n.textContent.trim())
                .map((n) => n.textContent.trim()).join(' ');
            if (native) return native;
            const attr = (toggle.getAttribute('title') || toggle.getAttribute('aria-label') || '').trim();
            if (attr) return attr;
        }
        return SIDEBAR_LABELS[drawer.id] || drawer.id || '面板';
    } catch (e) {
        return drawer.id || '面板';
    }
}

function labelDrawers(holder) {
    try {
        const drawers = holder.querySelectorAll(':scope > .drawer');
        drawers.forEach((drawer) => {
            const toggle = drawer.querySelector(':scope > .drawer-toggle');
            if (!toggle) return;
            // 开关本身已有可见文字时不再贴标签，避免重复显示
            const hasNativeText = [...toggle.childNodes]
                .some((n) => n.nodeType === 3 && n.textContent.trim());
            if (!hasNativeText && !toggle.querySelector('.muse-nav-label')) {
                const label = drawerLabelText(drawer);
                const span = document.createElement('span');
                span.className = 'muse-nav-label';
                span.textContent = label;
                toggle.appendChild(span);
            }
            if (!toggle.getAttribute('aria-label')) {
                toggle.setAttribute('aria-label', drawerLabelText(drawer));
            }
        });
    } catch (e) { /* never break load */ }
}

function startNewChat() {
    try {
        const native = document.querySelector(SIDEBAR_NEW_CHAT_SELECTORS);
        if (native) { native.click(); return; }
    } catch (e) { /* fall through */ }
    try {
        if (stContext && typeof stContext.executeSlashCommands === 'function') {
            stContext.executeSlashCommands('/newchat');
            return;
        }
    } catch (e) { /* fall through */ }
    console.warn('[Muse Theme] 找不到原生“新对话”入口');
}

function openCharactersAndFocusSearch() {
    try {
        const toggle = document.querySelector('#rightNavHolder > .drawer-toggle, #right-nav-panel > .drawer-toggle');
        if (toggle) toggle.click();
        window.setTimeout(() => {
            try {
                const input = document.querySelector(SIDEBAR_CHAR_SEARCH_SELECTORS);
                if (input) input.focus({ preventScroll: true });
            } catch (e) { /* ignore */ }
        }, 350);
    } catch (e) { /* ignore */ }
}

function filterSidebarNav(holder, query) {
    try {
        const q = String(query || '').trim().toLowerCase();
        holder.querySelectorAll(':scope > .drawer').forEach((drawer) => {
            const label = drawerLabelText(drawer).toLowerCase();
            drawer.classList.toggle('muse-filtered-out', !!q && !label.includes(q));
        });
    } catch (e) { /* ignore */ }
}

let sidebarShiftTimer = 0;

function setSidebarCollapsed(collapsed, animate) {
    try {
        const root = document.documentElement;
        const shouldAnimate = animate !== false && settings.animations &&
            !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        window.clearTimeout(sidebarShiftTimer);
        const applyShift = () => {
            if (collapsed) root.setAttribute('data-muse-sidebar-shift', 'collapsed');
            else root.removeAttribute('data-muse-sidebar-shift');
        };
        if (collapsed) {
            // 收起：侧栏先以 transform 平移出去，主区 margin 在动画结束后再切
            root.setAttribute('data-muse-sidebar', 'collapsed');
            if (shouldAnimate) sidebarShiftTimer = window.setTimeout(applyShift, 300);
            else applyShift();
        } else {
            // 展开：主区 margin 先让位，侧栏再以 transform 平移进来
            applyShift();
            if (shouldAnimate) {
                window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
                    root.removeAttribute('data-muse-sidebar');
                }));
            } else {
                root.removeAttribute('data-muse-sidebar');
            }
        }
        settings.sidebarCollapsed = !!collapsed;
        saveSettings();
    } catch (e) { /* ignore */ }
}

function injectSidebar() {
    const holder = sidebarHolder();
    if (!holder) return false;
    try {
        // 品牌行
        if (!holder.querySelector('.muse-sidebar-brand')) {
            const brand = document.createElement('div');
            brand.className = 'muse-sidebar-brand';
            const word = document.createElement('span');
            word.className = 'muse-sidebar-wordmark';
            word.textContent = 'Muse';
            const collapse = document.createElement('button');
            collapse.type = 'button';
            collapse.className = 'muse-sidebar-collapse';
            collapse.setAttribute('aria-label', '收起侧栏');
            collapse.textContent = '‹';
            collapse.addEventListener('click', () => setSidebarCollapsed(true));
            brand.append(word, collapse);
            holder.prepend(brand);
        }
        // 搜索框
        if (!holder.querySelector('.muse-sidebar-search')) {
            const wrap = document.createElement('div');
            wrap.className = 'muse-sidebar-search';
            const input = document.createElement('input');
            input.type = 'search';
            input.placeholder = '搜索';
            input.setAttribute('aria-label', '搜索侧栏');
            input.addEventListener('input', () => filterSidebarNav(holder, input.value));
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') openCharactersAndFocusSearch();
            });
            wrap.appendChild(input);
            holder.querySelector('.muse-sidebar-brand')?.after(wrap);
        }
        // 新对话
        if (!holder.querySelector('.muse-sidebar-new')) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'muse-sidebar-new';
            btn.setAttribute('aria-label', '新对话');
            const plus = document.createElement('span');
            plus.className = 'muse-plus';
            plus.textContent = '+';
            btn.append(plus, document.createTextNode('新对话'));
            btn.addEventListener('click', startNewChat);
            holder.querySelector('.muse-sidebar-search')?.after(btn);
        }
        // 分组小标题（纯装饰，插不进去也不影响导航）
        const sections = [
            ['chat', '对话', '#rightNavHolder, #right-nav-panel'],
            ['content', '内容', '#rm_api_block'],
            ['settings', '设置', '#persona-management-button, #PersonaManagement'],
        ];
        sections.forEach(([group, text, anchorSel]) => {
            if (holder.querySelector(`.muse-sidebar-section[data-group="${group}"]`)) return;
            const anchor = holder.querySelector(anchorSel);
            if (!anchor) return;
            const h = document.createElement('div');
            h.className = 'muse-sidebar-section';
            h.dataset.group = group;
            h.textContent = text;
            anchor.before(h);
        });
        // 展开钮（收起后左上角出现）
        if (!document.querySelector('.muse-rail-mini')) {
            const mini = document.createElement('button');
            mini.type = 'button';
            mini.className = 'muse-rail-mini';
            mini.setAttribute('aria-label', '展开侧栏');
            mini.textContent = '›';
            mini.addEventListener('click', () => setSidebarCollapsed(false));
            document.body.appendChild(mini);
        }
        labelDrawers(holder);
        // 恢复上次的收起状态（不做动画，直接落位）
        if (settings.sidebarCollapsed) {
            document.documentElement.setAttribute('data-muse-sidebar', 'collapsed');
            document.documentElement.setAttribute('data-muse-sidebar-shift', 'collapsed');
        }
        // 宿主晚加抽屉（第三方扩展）时补标签
        if (!holder._museObserved && window.MutationObserver) {
            try {
                const mo = new MutationObserver(() => labelDrawers(holder));
                mo.observe(holder, { childList: true });
                holder._museObserved = true;
            } catch (e) { /* ignore */ }
        }
        return true;
    } catch (e) {
        console.warn('[Muse Theme] 侧栏注入失败，样式仍按图标栏显示', e);
        return true; // 不再重试：样式本身不受影响
    }
}

function injectSidebarWithRetry() {
    if (injectSidebar()) return;
    let attempts = 0;
    const timer = setInterval(() => {
        attempts += 1;
        if (injectSidebar() || attempts >= 20) clearInterval(timer);
    }, 500);
}

/* ---------- 手机侧栏浮层（v1.2.0 自查补的） ----------
 * 只在 ≤700px 且抽屉栏模式（holder 被宿主隐藏）时出现：左上角一个
 * 44px 汉堡钮，点开浮层侧栏；里面的每一项都是代理按钮，点一下就
 * 关掉浮层、再去点酒馆原生的抽屉开关 —— 面板仍以宿主原生的
 * 100dvh 抽屉打开。每次打开都按 holder 里现有的抽屉重建列表，
 * 第三方扩展晚加的抽屉也不会漏。CSS 控制它只在抽屉栏模式显示，
 * 不是该模式时宿主自己的手机菜单可用，浮层绝不出现。 */
function setMobileSidebar(open) {
    try {
        const root = document.documentElement;
        if (open) {
            buildMobileSidebarNav();
            root.setAttribute('data-muse-mobile-sidebar', 'open');
        } else {
            root.removeAttribute('data-muse-mobile-sidebar');
        }
    } catch (e) { /* ignore */ }
}

function buildMobileSidebarNav() {
    try {
        const panel = document.querySelector('.muse-mobile-sidebar .muse-mobile-nav-list');
        const holder = sidebarHolder();
        if (!panel || !holder) return;
        panel.textContent = '';
        holder.querySelectorAll(':scope > .drawer').forEach((drawer) => {
            const toggle = drawer.querySelector(':scope > .drawer-toggle');
            if (!toggle) return;
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'muse-mobile-nav';
            btn.setAttribute('aria-label', drawerLabelText(drawer));
            const icon = toggle.querySelector('.drawer-icon');
            if (icon) btn.appendChild(icon.cloneNode(true));
            const label = document.createElement('span');
            label.className = 'muse-nav-label';
            label.textContent = drawerLabelText(drawer);
            btn.appendChild(label);
            btn.addEventListener('click', () => {
                setMobileSidebar(false);
                try { toggle.click(); } catch (e) { /* ignore */ }
            });
            panel.appendChild(btn);
        });
    } catch (e) { /* ignore */ }
}

function injectMobileSidebar() {
    try {
        if (document.querySelector('.muse-mobile-menu')) return true;
        // 汉堡钮
        const menu = document.createElement('button');
        menu.type = 'button';
        menu.className = 'muse-mobile-menu';
        menu.setAttribute('aria-label', '打开侧栏');
        menu.textContent = '≡';
        menu.addEventListener('click', () => setMobileSidebar(true));
        document.body.appendChild(menu);
        // 遮罩（点一下关）
        const scrim = document.createElement('div');
        scrim.className = 'muse-mobile-scrim';
        scrim.setAttribute('aria-hidden', 'true');
        scrim.addEventListener('click', () => setMobileSidebar(false));
        document.body.appendChild(scrim);
        // 浮层
        const panel = document.createElement('div');
        panel.className = 'muse-mobile-sidebar';
        panel.setAttribute('role', 'dialog');
        panel.setAttribute('aria-label', '侧栏');
        const head = document.createElement('div');
        head.className = 'muse-sidebar-brand';
        const word = document.createElement('span');
        word.className = 'muse-sidebar-wordmark';
        word.textContent = 'Muse';
        const close = document.createElement('button');
        close.type = 'button';
        close.className = 'muse-mobile-close';
        close.setAttribute('aria-label', '关闭侧栏');
        close.textContent = '×';
        close.addEventListener('click', () => setMobileSidebar(false));
        head.append(word, close);
        const newBtn = document.createElement('button');
        newBtn.type = 'button';
        newBtn.className = 'muse-sidebar-new';
        newBtn.setAttribute('aria-label', '新对话');
        const plus = document.createElement('span');
        plus.className = 'muse-plus';
        plus.textContent = '+';
        newBtn.append(plus, document.createTextNode('新对话'));
        newBtn.addEventListener('click', () => {
            setMobileSidebar(false);
            startNewChat();
        });
        const list = document.createElement('div');
        list.className = 'muse-mobile-nav-list';
        panel.append(head, newBtn, list);
        document.body.appendChild(panel);
        return true;
    } catch (e) {
        console.warn('[Muse Theme] 手机侧栏注入失败', e);
        return true;
    }
}

/* ---------- SillyTavern API (all optional, all guarded) ---------- */

async function tryLoadSillyTavernApi() {
    // Candidate import paths, in order. Upstream SillyTavern uses
    // ../../extensions.js from public/scripts/extensions/<name>/;
    // TauriTavern may differ, so try several and accept the first
    // that resolves. Dynamic import inside try/catch: a failed
    // import must never break extension loading.
    const candidates = [
        '../../extensions.js',
        '../../../extensions.js',
        '../../../../../extensions.js',
    ];
    for (const path of candidates) {
        try {
            const mod = await import(/* webpackIgnore: true */ path);
            if (mod && typeof mod.getContext === 'function') {
                try { stContext = mod.getContext(); } catch (e) { /* ignore */ }
                try {
                    if (mod.extension_settings) {
                        stExtensionSettings = mod.extension_settings;
                        if (!stExtensionSettings[EXTENSION_NAME]) {
                            stExtensionSettings[EXTENSION_NAME] = { ...settings };
                        }
                    }
                } catch (e) { /* ignore */ }
                return mod;
            }
        } catch (e) { /* try next candidate */ }
    }
    return null;
}

async function tryRegisterSlashCommand() {
    // /muse-theme [light|dark|auto|on|off] — only if the host
    // exposes registerSlashCommand; otherwise silently skip.
    const candidates = [
        '../../slash-commands.js',
        '../../../slash-commands.js',
    ];
    for (const path of candidates) {
        try {
            const mod = await import(/* webpackIgnore: true */ path);
            if (mod && typeof mod.registerSlashCommand === 'function') {
                mod.registerSlashCommand(
                    'muse-theme',
                    (args) => {
                        const arg = String(args || '').trim().toLowerCase();
                        if (['light', 'dark', 'auto'].includes(arg)) {
                            settings.theme = arg;
                        } else if (arg === 'on' || arg === 'off') {
                            settings.animations = arg === 'on';
                        } else {
                            return `Muse Theme: 当前主题 ${settings.theme}，动画 ${settings.animations ? '开' : '关'}。用法：/muse-theme light|dark|auto|on|off`;
                        }
                        saveSettings();
                        applyTheme();
                        return `Muse Theme: 已切换为 ${settings.theme}，动画 ${settings.animations ? '开' : '关'}`;
                    },
                    [],
                    '切换 Muse 主题：/muse-theme light|dark|auto|on|off',
                    true,
                    true,
                );
                return;
            }
        } catch (e) { /* try next candidate */ }
    }
}

function watchChatForAnimations() {
    // CSS animations on .mes already fire on insertion. This observer
    // is only a safety net for hosts that re-render messages without
    // re-inserting nodes: re-trigger the fade-up by toggling a class.
    const chat = document.querySelector('#chat');
    if (!chat || !window.MutationObserver) return;
    try {
        const observer = new MutationObserver((mutations) => {
            if (!settings.animations) return;
            for (const m of mutations) {
                for (const node of m.addedNodes || []) {
                    if (node && node.nodeType === 1 && node.classList && node.classList.contains('mes')) {
                        node.classList.add('muse-animated');
                    }
                }
            }
        });
        observer.observe(chat, { childList: true, subtree: false });
    } catch (e) { /* ignore */ }
}

/* ---------- iOS 输入框点按：轻点聚焦，不带动整页跳动 ----------
 * 取自 Claude Web 2.0.145 在真机上验证过的做法，只保留最小一块：
 * 800ms / 15px 内的一次轻点才接管，focus({preventScroll:true})。
 * 不抄它的键盘手势守卫 / 滚动锁 —— 那些是几百行的输入拦截，
 * 带真机风险；主题不拥有滚动，键盘交给宿主。
 * 只在 iOS 触屏启用；长按选字、多指、已聚焦时一律走原生。 */
function installIOSComposerFocus() {
    try {
        const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
        const isTouch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
        if (!isIOS || !isTouch) return;
        let tap = null;
        document.addEventListener('touchstart', (e) => {
            tap = null;
            const input = e.target && e.target.closest ? e.target.closest('#send_textarea') : null;
            if (!input || document.activeElement === input || e.touches.length !== 1) return;
            const t = e.touches[0];
            tap = { input, id: t.identifier, x: t.clientX, y: t.clientY, at: performance.now() };
        }, { capture: true, passive: true });
        document.addEventListener('touchmove', (e) => {
            if (!tap) return;
            const t = [...e.touches].find((t) => t.identifier === tap.id);
            if (e.touches.length !== 1 || !t || Math.hypot(t.clientX - tap.x, t.clientY - tap.y) > 15) tap = null;
        }, { capture: true, passive: true });
        document.addEventListener('touchend', (e) => {
            const cur = tap; tap = null;
            if (!cur || !e.cancelable || e.defaultPrevented || e.touches.length || performance.now() - cur.at > 800) return;
            if (![...e.changedTouches].some((t) => t.identifier === cur.id)) return;
            const input = cur.input;
            if (!input.isConnected || input.disabled || input.readOnly || document.activeElement === input || e.target !== input) return;
            e.preventDefault();
            input.focus({ preventScroll: true });
        }, { capture: true, passive: false });
    } catch (err) { /* never break load */ }
}

function watchSystemTheme() {    try {
        if (window.matchMedia) {
            const mq = window.matchMedia('(prefers-color-scheme: dark)');
            const handler = () => { if (settings.theme === 'auto') applyTheme(); };
            if (typeof mq.addEventListener === 'function') mq.addEventListener('change', handler);
            else if (typeof mq.addListener === 'function') mq.addListener(handler);
        }
    } catch (e) { /* ignore */ }
}

/* ---------- init ---------- */

async function init() {
    loadSettings();
    // TauriTavern native store first, if present.
    try {
        const store = window.__TAURITAVERN__ && window.__TAURITAVERN__.api && window.__TAURITAVERN__.api.extension && window.__TAURITAVERN__.api.extension.store;
        if (store && typeof store.tryGetJson === 'function') {
            const got = await store.tryGetJson({ namespace: 'muse-theme', key: 'settings' });
            if (got && got.found && got.value) settings = { ...settings, ...got.value };
        }
    } catch (e) { /* ignore */ }
    applyTheme();
    watchSystemTheme();

    // Load the SillyTavern API in the background; never block the theme.
    try {
        await tryLoadSillyTavernApi();
        loadSettings(); // re-merge from extension_settings if it appeared
        applyTheme();
        await tryRegisterSlashCommand();
    } catch (e) {
        console.warn('[Muse Theme] SillyTavern API unavailable, running in DOM-only mode', e);
    }

    // Settings panel + chat observer once the DOM is ready.
    const start = () => {
        injectSettingsPanelWithRetry();
        injectSidebarWithRetry();
        injectMobileSidebar();
        watchChatForAnimations();
        installIOSComposerFocus();
    };
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start, { once: true });
    } else {
        start();
    }

    console.log('[Muse Theme] loaded — theme:', resolveTheme(), 'animations:', settings.animations);
}

// The host loads index.js as a module; run init but never throw.
init().catch((e) => console.warn('[Muse Theme] init failed, theme CSS still applies', e));
