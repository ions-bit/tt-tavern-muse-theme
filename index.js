/**
 * Muse Theme for TT Tavern — SillyTavern / TauriTavern UI extension
 * v1.0.0 — author: ions-bit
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

function watchSystemTheme() {
    try {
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
        watchChatForAnimations();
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
