/**
 * ChatGPT Theme for TT Tavern — index.js · v3.1.0
 * ChatGPT official website light mode for TauriTavern 2.5.1. Pure JS, no build.
 *
 * What it does: writes light --SmartTheme* values onto documentElement (the
 * host's own variable layer, power-user.js:1068-1106 — the FIRST layer; the
 * stylesheet's !important vars are the authoritative copy), builds the
 * ChatGPT sidebar (260px, desktop/iPad persistent, phone overlay), proxies
 * native drawer toggles (never removes or hides a TT function entry),
 * restyles the native send/stop buttons, animates only brand-new messages
 * once (seen-set keyed by .mes[mesid]), measures the real composer height
 * instead of hard-coding it, guards the iOS keyboard with visualViewport,
 * neutralizes dark/red surfaces by computed style (incl. the lab banner's
 * r=100 edge and a text-match last resort for the third-party black bar),
 * and provides the 3 settings + /gpt-theme command. The bottom pill tab bar
 * from v2 is DELETED (D1) — no code for it remains in this file.
 *
 * v3.1.0 vs v3.0.0 (DOM map §§7/9): variable layer added (v3 never touched
 * the vars — that is why drawers stayed dark); #top-bar rules slimmed (it is
 * an empty div); stop-button visibility keyed off the host's
 * body[data-generating="true"] (v3's own gpt-generating class deleted);
 * #bg1/#bg_custom dead rules fixed; neutralizer red threshold r>=100.
 *
 * Engineering sources (structure only, never look): claude-web-ref
 * official-layout.js (nativeToggle reverse lookup, openDrawerById),
 * official-drawers.js (panel id table), ios-composer-focus.js,
 * ios-keyboard-scroll.js, index.js (APP_READY boot, generation signals).
 * Visual sources: chatgpt.com light mode + design/gpt-1to1-table.md.
 *
 * Red lines: no host-file changes, no network, no data collection, no
 * payment code, no UA sniffing, no guessed selectors (UNVERIFIED nodes are
 * reached only by the verified reverse lookup, or left native).
 */
(function () {
  'use strict';

  var LOG = '[ChatGPT Theme]';
  var VERSION = '3.1.0';
  var STORE_TABLE = 'main';
  var STORE_KEY = 'gpt-theme-settings';
  var LS_KEY = 'gpt-theme-settings-v3';

  var DEFAULTS = { animations: true, bubbleRadius: 24, sidebar: true };
  var settings = { animations: true, bubbleRadius: 24, sidebar: true };

  /* Core tokens (design/03-tokens-v3.md §1.1, design/gpt-1to1-table.md).
     Written inline on <body> at boot (D2 layer 1 for the theme's OWN tokens).
     These are NOT host variables — the host never reads --gpt-*. */
  var TOKENS = {
    '--gpt-page': '#FFFFFF',
    '--gpt-sidebar': '#F9F9F9',
    '--gpt-sidebar-hover': '#EFEFEF',
    '--gpt-bubble-user': '#F4F4F4',
    '--gpt-text': '#0D0D0D',
    '--gpt-text-2': '#5D5D5D',
    '--gpt-text-3': '#8F8F8F',
    '--gpt-hairline': 'rgba(0, 0, 0, 0.10)',
    '--gpt-send': '#000000',
    '--gpt-code': '#ECECEC',
    '--gpt-radius-bubble': '24px',
    '--gpt-radius-card': '16px',
    '--gpt-radius-pill': '999px',
    '--gpt-radius-btn': '8px',
    '--gpt-maxw-chat': '768px',
    '--gpt-sidebar-w': '260px'
  };

  /* Host theme variables (DOM map §0, §9.1 D-1). The host writes these as
     INLINE styles on documentElement (power-user.js:1068-1106), so a plain
     stylesheet rule would lose. The AUTHORITATIVE copy is the !important
     block on html.gpt-theme in style.css §1. This JS copy is belt-and-braces
     for a CSS-load failure only (plain priority — the stylesheet wins when
     both are present), written to documentElement, the same layer the host
     uses. No re-assertion observer: the !important CSS beats any later host
     re-apply (applyThemeForCurrentContext, power-user.js:1483-1508, uses
     plain setProperty). chat_display stays 0 — the tint vars are set light
     regardless (DOM map §9.6 D-2). */
  var SMART_VARS = {
    '--SmartThemeBodyColor': '#0D0D0D',
    '--SmartThemeEmColor': '#5D5D5D',
    '--SmartThemeUnderlineColor': '#0D0D0D',
    '--SmartThemeQuoteColor': '#5D5D5D',
    '--SmartThemeBlurTintColor': '#FFFFFF',
    '--SmartThemeChatTintColor': '#FFFFFF',
    '--SmartThemeUserMesBlurTintColor': '#F4F4F4',
    '--SmartThemeBotMesBlurTintColor': '#FFFFFF',
    '--SmartThemeBorderColor': 'rgba(0, 0, 0, 0.10)',
    '--SmartThemeShadowColor': 'rgba(0, 0, 0, 0.06)'
  };

  /* Drawer targets. wrapperId is listed only where statically verified
     (probe §1.3); panelId is verified for all nine content panels (§1.2).
     wrapperId null means: reverse-lookup via panel.closest('.drawer')
     (official-layout.js:74 nativeToggle). Never a guessed id. */
  var DRAWERS = {
    presets: { panelId: 'left-nav-panel', wrapperId: null, label: '预设' },
    api: { panelId: 'rm_api_block', wrapperId: null, label: 'API 连接' },
    formatting: { panelId: 'AdvancedFormatting', wrapperId: 'advanced-formatting-button', label: '格式化' },
    world: { panelId: 'WorldInfo', wrapperId: null, label: '世界书' },
    backgrounds: { panelId: 'Backgrounds', wrapperId: 'backgrounds-button', label: '背景' },
    extensions: { panelId: 'rm_extensions_block', wrapperId: 'extensions-settings-button', label: '扩展' },
    characters: { panelId: 'right-nav-panel', wrapperId: 'rightNavHolder', label: '角色' },
    personas: { panelId: 'PersonaManagement', wrapperId: 'persona-management-button', label: '用户角色' },
    settings: { panelId: 'user-settings-block', wrapperId: 'user-settings-button', label: '设置' }
  };

  /* Minimal stroke icons, drawn here (24px viewBox, stroke currentColor).
     The theme reuses TT's native icons everywhere else and only draws its
     own chrome (sidebar / hamburger / settings). */
  var ICONS = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    chat: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    plug: '<path d="M9 7V3M15 7V3M7 7h10v4a5 5 0 0 1-10 0V7zM12 16v5"/>',
    text: '<path d="M4 7V5h16v2M12 5v14M9 19h6"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 19.5A2.5 2.5 0 0 0 6.5 22H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15z"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>',
    puzzle: '<path d="M19 11V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h5M14 3v5a2 2 0 0 0 2 2h5M19 21v-4M15 17h4"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    sun: '<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>'
  };

  /* ------------------------------------------------------------------ */
  /* Small utilities                                                    */
  /* ------------------------------------------------------------------ */

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }

  function logInfo(msg) {
    try { console.log(LOG + ' ' + msg); } catch (e) { /* logging is best-effort */ }
  }

  function logWarn(msg) {
    try { console.warn(LOG + ' ' + msg); } catch (e) { /* logging is best-effort */ }
  }

  function clampInt(value, min, max, fallback) {
    var n = parseInt(value, 10);
    if (!isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  }

  function svgIcon(path, size) {
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
  }

  /* Breakpoint matches the CSS media queries (<=700px phone, >=701px sidebar).
     Width only — no UA sniffing. */
  function isPhoneWidth() {
    return window.innerWidth <= 700;
  }

  function getContext() {
    try {
      return window.SillyTavern && typeof window.SillyTavern.getContext === 'function'
        ? window.SillyTavern.getContext()
        : null;
    } catch (e) {
      return null;
    }
  }

  /* ------------------------------------------------------------------ */
  /* Settings: TT extension store (main copy) + localStorage (backup)   */
  /* ------------------------------------------------------------------ */

  function ttStore() {
    try {
      var api = window.__TAURITAVERN__ && window.__TAURITAVERN__.api;
      return api && api.extension && api.extension.store ? api.extension.store : null;
    } catch (e) {
      return null;
    }
  }

  function readLocalBackup() {
    try {
      var raw = window.localStorage && window.localStorage.getItem(LS_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function writeLocalBackup(value) {
    try {
      if (window.localStorage) {
        window.localStorage.setItem(LS_KEY, JSON.stringify(value));
      }
    } catch (e) {
      /* Private browsing / ITP may reject storage writes; store API is main. */
    }
  }

  function normalizeSettings(raw) {
    var out = {
      animations: DEFAULTS.animations,
      bubbleRadius: DEFAULTS.bubbleRadius,
      sidebar: DEFAULTS.sidebar
    };
    if (!raw || typeof raw !== 'object') return out;
    if (typeof raw.animations === 'boolean') out.animations = raw.animations;
    if (raw.bubbleRadius === 16 || raw.bubbleRadius === 20 || raw.bubbleRadius === 24) {
      out.bubbleRadius = raw.bubbleRadius;
    } else if (typeof raw.bubbleRadius === 'string') {
      var n = clampInt(raw.bubbleRadius, 16, 24, DEFAULTS.bubbleRadius);
      if (n === 16 || n === 20 || n === 24) out.bubbleRadius = n;
    }
    if (typeof raw.sidebar === 'boolean') out.sidebar = raw.sidebar;
    return out;
  }

  function loadSettings(callback) {
    var done = false;
    var finish = function (raw) {
      if (done) return;
      done = true;
      settings = normalizeSettings(raw);
      applySettings();
      if (callback) callback(settings);
    };
    var store = ttStore();
    if (store && typeof store.getJson === 'function') {
      var settled = false;
      try {
        var p = store.getJson(STORE_TABLE, STORE_KEY);
        if (p && typeof p.then === 'function') {
          p.then(function (v) {
            settled = true;
            if (done) {
              /* Late arrival (after the 1500ms fallback fired): apply the
                 store value if it differs from what the fallback applied. */
              if (v !== null && v !== undefined) {
                var late = normalizeSettings(v);
                if (JSON.stringify(late) !== JSON.stringify(settings)) {
                  settings = late;
                  applySettings();
                  writeLocalBackup(settings);
                  logInfo('extension store settings applied late (after localStorage fallback)');
                }
              }
              return;
            }
            if (v === null || v === undefined) {
              finish(readLocalBackup());
            } else {
              finish(v);
            }
          }).catch(function () {
            if (!settled) finish(readLocalBackup());
          });
          setTimeout(function () {
            if (!settled && !done) {
              logWarn('extension store read timed out after 1500ms; using localStorage backup');
              finish(readLocalBackup());
            }
          }, 1500);
          return;
        }
        if (p !== null && p !== undefined) {
          finish(p);
          return;
        }
      } catch (e) {
        /* fall through to localStorage backup */
      }
      if (!settled) finish(readLocalBackup());
      return;
    }
    finish(readLocalBackup());
  }

  function saveSettings() {
    applySettings();
    writeLocalBackup(settings);
    var store = ttStore();
    if (store && typeof store.setJson === 'function') {
      try {
        var p = store.setJson(STORE_TABLE, STORE_KEY, settings);
        if (p && typeof p.catch === 'function') {
          p.catch(function () {
            logWarn('extension store save failed; localStorage backup kept');
          });
        }
      } catch (e) {
        logWarn('extension store save threw; localStorage backup kept');
      }
    }
  }

  /* meta theme-color: the host tag exists (index.html:13, currently #333)
     and power-user.js writes it from the theme's blur tint on theme apply
     (power-user.js:1090). The extension forces it white at boot so the
     status bar / browser chrome matches the white page top (mobile-native
     §10, DOM map §9.6 D-9). Original value is stored for teardown. */
  var metaThemeColorOriginal = null;
  var metaThemeColorRead = false;

  function setMetaThemeColor(value) {
    try {
      var meta = document.querySelector('meta[name="theme-color"]');
      if (!meta) return;
      if (!metaThemeColorRead) {
        metaThemeColorRead = true;
        metaThemeColorOriginal = meta.getAttribute('content');
      }
      meta.setAttribute('content', value);
    } catch (e) {
      /* best effort */
    }
  }

  function applySettings() {
    var body = document.body;
    if (!body) return;
    /* Host theme variables on documentElement (same layer the host uses);
       the stylesheet's !important copy is authoritative (DOM map §9.6 D-1). */
    var root = document.documentElement;
    if (root && root.style) {
      var skey;
      for (skey in SMART_VARS) {
        if (Object.prototype.hasOwnProperty.call(SMART_VARS, skey)) {
          try { root.style.setProperty(skey, SMART_VARS[skey]); } catch (e) { /* best effort */ }
        }
      }
    }
    /* Theme's own tokens on <body>. */
    var key;
    for (key in TOKENS) {
      if (Object.prototype.hasOwnProperty.call(TOKENS, key)) {
        body.style.setProperty(key, TOKENS[key]);
      }
    }
    body.style.setProperty('--gpt-bubble-radius', settings.bubbleRadius + 'px');
    setMetaThemeColor('#FFFFFF');
    if (settings.animations) {
      body.classList.remove('gpt-no-motion');
    } else {
      body.classList.add('gpt-no-motion');
    }
    if (settings.sidebar) {
      body.classList.remove('gpt-sidebar-hidden');
    } else {
      body.classList.add('gpt-sidebar-hidden');
      closeSidebarPhone();
    }
  }

  /* ------------------------------------------------------------------ */
  /* Sidebar + hamburger + scrim (C1)                                   */
  /* ------------------------------------------------------------------ */

  var sidebarOpenPhone = false;
  var NAV_ITEMS = [
    { key: 'chat', label: '主聊天', icon: 'chat', action: goChat },
    { key: 'chats', label: '对话列表', icon: 'search', action: function () { goDrawer('characters'); } },
    { key: 'presets', label: '预设', icon: 'sliders', action: function () { goDrawer('presets'); } },
    { key: 'api', label: 'API 连接', icon: 'plug', action: function () { goDrawer('api'); } },
    { key: 'formatting', label: '格式化', icon: 'text', action: function () { goDrawer('formatting'); } },
    { key: 'world', label: '世界书', icon: 'book', action: function () { goDrawer('world'); } },
    { key: 'backgrounds', label: '背景', icon: 'image', action: function () { goDrawer('backgrounds'); } },
    { key: 'extensions', label: '扩展', icon: 'puzzle', action: function () { goDrawer('extensions'); } },
    { key: 'characters', label: '角色', icon: 'users', action: function () { goDrawer('characters'); } },
    { key: 'personas', label: '用户角色', icon: 'user', action: function () { goDrawer('personas'); } },
    { key: 'settings', label: '设置', icon: 'gear', action: function () { goDrawer('settings'); } },
    { key: 'theme-settings', label: '主题设置', icon: 'sun', action: openSettingsPanel }
  ];

  function buildSidebar() {
    if ($('#gpt-sidebar')) return $('#gpt-sidebar');
    var aside = document.createElement('aside');
    aside.id = 'gpt-sidebar';
    aside.setAttribute('aria-label', 'ChatGPT 侧栏');

    var newBtn = document.createElement('button');
    newBtn.type = 'button';
    newBtn.className = 'gpt-sidebar-new';
    newBtn.setAttribute('aria-label', '新对话');
    newBtn.innerHTML = svgIcon(ICONS.plus, 18) + '<span></span>';
    newBtn.querySelector('span').textContent = '新对话';
    newBtn.addEventListener('click', function () {
      /* No verified standalone new-chat node exists in the static probe,
         so the new-chat entry opens the characters / chat-list panel,
         where TT creates new chats. Never a guessed selector. */
      goDrawer('characters');
    });
    aside.appendChild(newBtn);

    var nav = document.createElement('nav');
    nav.className = 'gpt-sidebar-nav';
    NAV_ITEMS.forEach(function (item) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gpt-sidebar-item';
      btn.setAttribute('data-nav-key', item.key);
      btn.innerHTML = svgIcon(ICONS[item.icon] || ICONS.chat, 18) + '<span></span>';
      btn.querySelector('span').textContent = item.label;
      btn.addEventListener('click', function () {
        item.action();
        if (isPhoneWidth()) closeSidebarPhone();
      });
      nav.appendChild(btn);
    });
    aside.appendChild(nav);

    var bottom = document.createElement('div');
    bottom.className = 'gpt-sidebar-bottom';

    var userBtn = document.createElement('button');
    userBtn.type = 'button';
    userBtn.className = 'gpt-sidebar-user';
    userBtn.setAttribute('aria-label', '用户');
    var avatar = document.createElement('span');
    avatar.className = 'gpt-sidebar-avatar';
    userBtn.appendChild(avatar);
    var name = document.createElement('span');
    name.className = 'gpt-sidebar-name';
    userBtn.appendChild(name);
    userBtn.addEventListener('click', function () { goDrawer('personas'); });
    bottom.appendChild(userBtn);

    var gearBtn = document.createElement('button');
    gearBtn.type = 'button';
    gearBtn.className = 'gpt-sidebar-gear';
    gearBtn.setAttribute('aria-label', '设置');
    gearBtn.innerHTML = svgIcon(ICONS.gear, 18);
    gearBtn.addEventListener('click', function () { goDrawer('settings'); });
    bottom.appendChild(gearBtn);

    aside.appendChild(bottom);

    var scrim = document.createElement('div');
    scrim.id = 'gpt-scrim';
    scrim.setAttribute('aria-hidden', 'true');
    scrim.addEventListener('click', closeSidebarPhone);
    document.body.appendChild(scrim);
    document.body.appendChild(aside);
    syncSidebarUser();
    return aside;
  }

  /* Bottom user row: name from the ST context (name1), avatar from the
     native avatar block when present. Nothing invented. */
  function syncSidebarUser() {
    var nameEl = $('#gpt-sidebar .gpt-sidebar-name');
    var avatarEl = $('#gpt-sidebar .gpt-sidebar-avatar');
    if (!nameEl || !avatarEl) return;
    var ctx = getContext();
    var displayName = (ctx && ctx.name1) || '';
    nameEl.textContent = displayName || '用户';
    if (avatarEl.querySelector('img')) return;
    var nativeImg = null;
    try {
      nativeImg = document.querySelector('#user_avatar_block .avatar-container.selected .avatar');
    } catch (e) {
      nativeImg = null;
    }
    var src = nativeImg && nativeImg.getAttribute('src');
    if (src) {
      var img = document.createElement('img');
      img.alt = '';
      img.src = src;
      avatarEl.textContent = '';
      avatarEl.appendChild(img);
    } else if (displayName) {
      avatarEl.textContent = displayName.charAt(0);
    } else {
      avatarEl.textContent = '';
    }
  }

  function animateSidebarWillChange() {
    var sidebar = $('#gpt-sidebar');
    var scrim = $('#gpt-scrim');
    if (!sidebar) return;
    sidebar.classList.add('gpt-animating');
    if (scrim) scrim.classList.add('gpt-animating');
    setTimeout(function () {
      sidebar.classList.remove('gpt-animating');
      if (scrim) scrim.classList.remove('gpt-animating');
    }, 400);
  }

  function isSidebarOpen() {
    if (isPhoneWidth()) return sidebarOpenPhone;
    return !document.body.classList.contains('gpt-sidebar-hidden');
  }

  function updateHamburgerLabel() {
    var btn = $('#gpt-hamburger');
    if (!btn) return;
    btn.setAttribute('aria-label', isSidebarOpen() ? '关闭侧栏' : '打开侧栏');
  }

  function toggleSidebar() {
    var sidebar = $('#gpt-sidebar');
    if (!sidebar) return;
    if (isPhoneWidth()) {
      if (sidebarOpenPhone) {
        closeSidebarPhone();
      } else {
        /* Phone overlay is independent of the sidebar setting (the setting
           only hides the persistent desktop column); do not touch the
           setting class here. */
        sidebarOpenPhone = true;
        animateSidebarWillChange();
        document.body.classList.add('gpt-sidebar-open');
      }
      updateHamburgerLabel();
      return;
    }
    animateSidebarWillChange();
    document.body.classList.toggle('gpt-sidebar-hidden');
    settings.sidebar = !document.body.classList.contains('gpt-sidebar-hidden');
    saveSettings();
    updateHamburgerLabel();
  }

  function closeSidebarPhone() {
    var sidebar = $('#gpt-sidebar');
    if (!sidebar || !sidebarOpenPhone) return;
    sidebarOpenPhone = false;
    animateSidebarWillChange();
    document.body.classList.remove('gpt-sidebar-open');
    updateHamburgerLabel();
  }

  function buildHamburger() {
    if ($('#gpt-hamburger')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'gpt-hamburger';
    btn.setAttribute('aria-label', '打开侧栏');
    btn.innerHTML = svgIcon(ICONS.menu, 22);
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      toggleSidebar();
    });
    var topBar = $('#top-bar');
    if (topBar) {
      topBar.insertBefore(btn, topBar.firstChild);
    } else {
      /* Drawer-bar mode (iOS 27.1+): no #top-bar exists. The hamburger
         floats top-left instead of depending on the missing top bar. */
      logWarn('#top-bar missing (drawer-bar mode?); hamburger floats top-left');
      btn.classList.add('gpt-hamburger-floating');
      document.body.appendChild(btn);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Drawer proxy (D2 layer 3): click the native toggle, never rebuild  */
  /* a drawer. openDrawerById / nativeToggle, claude-web official-layout */
  /* ------------------------------------------------------------------ */

  function nativeToggleFor(panelId) {
    var panel = document.getElementById(panelId);
    if (!panel) return null;
    var drawer = panel.closest ? panel.closest('.drawer') : null;
    if (!drawer) return null;
    return drawer.querySelector(':scope > .drawer-toggle');
  }

  function openDrawerById(wrapperId) {
    var t = document.querySelector('#' + wrapperId + ' > .drawer-toggle');
    if (!t) return false;
    t.click();
    return true;
  }

  function openDrawer(panelId, wrapperId) {
    if (wrapperId && openDrawerById(wrapperId)) return;
    var toggle = nativeToggleFor(panelId);
    if (toggle) {
      toggle.click();
      return;
    }
    logWarn('drawer toggle not found for panel #' + panelId + '; leaving native');
  }

  function closeAllDrawers() {
    var closed = false;
    var holders = [document.getElementById('top-settings-holder'), document.getElementById('rightNavHolder')];
    holders.forEach(function (holder) {
      if (!holder) return;
      var open = holder.querySelectorAll('.drawer-content.openDrawer');
      open.forEach(function (content) {
        var toggle = content.closest('.drawer') ? content.closest('.drawer').querySelector(':scope > .drawer-toggle') : null;
        if (toggle) {
          toggle.click();
          closed = true;
        }
      });
    });
    return closed;
  }

  function goChat() {
    closeAllDrawers();
    closeSidebarPhone();
  }

  function goDrawer(key) {
    var d = DRAWERS[key];
    if (!d) return;
    closeSidebarPhone();
    openDrawer(d.panelId, d.wrapperId);
  }

  /* Track which drawer is open so the strip underline and the sidebar
     active row follow the native state (no guessing from clicks alone). */
  function updateActiveStates() {
    var activePanel = null;
    document.querySelectorAll('.drawer-content.openDrawer').forEach(function (content) {
      if (content.id) activePanel = content.id;
      var drawer = content.closest ? content.closest('.drawer') : null;
      if (drawer) drawer.classList.add('gpt-active');
    });
    document.querySelectorAll('.drawer.gpt-active').forEach(function (drawer) {
      if (!drawer.querySelector('.drawer-content.openDrawer')) {
        drawer.classList.remove('gpt-active');
      }
    });
    var key = null;
    if (activePanel) {
      Object.keys(DRAWERS).forEach(function (k) {
        if (DRAWERS[k].panelId === activePanel) key = k;
      });
    }
    document.querySelectorAll('#gpt-sidebar .gpt-sidebar-item').forEach(function (item) {
      item.classList.toggle('gpt-active', !!key && item.getAttribute('data-nav-key') === key);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Composer measurement (D7): real height, fallback 76.               */
  /* No top-bar measurement: #top-bar is an empty host div whose height  */
  /* stays the host's var(--bottomFormBlockSize) (probe: 42px); the      */
  /* theme only recolors it (DOM map §7#5). v3's measured --gpt-topbar-h */
  /* is deleted with the title-flex rules it served.                    */
  /* ------------------------------------------------------------------ */

  function decideComposerOffset() {
    var form = $('#send_form');
    var sheld = $('#form_sheld');
    if (!form) {
      logWarn('#send_form not found; composer bottom offset not applied');
      return;
    }
    /* #chat bottom clearance must clear the whole fixed composer block:
       prefer #form_sheld (the block), fall back to #send_form + margin. */
    var h = 76;
    try {
      var srect = sheld ? sheld.getBoundingClientRect() : null;
      if (srect && srect.height > 0) {
        h = Math.round(srect.height);
      } else {
        var rect = form.getBoundingClientRect();
        if (rect && rect.height > 0) h = Math.round(rect.height) + 20;
      }
    } catch (e) {
      /* keep fallback */
    }
    document.body.style.setProperty('--gpt-composer-h', h + 'px');
  }

  /* ------------------------------------------------------------------ */
  /* Composer (C5/C6): send-button visibility on `input` (IME-safe —    */
  /* keydown reports Unidentified for CJK input, so input is the source) */
  /* ------------------------------------------------------------------ */

  function updateSendVisibility() {
    var ta = $('#send_textarea');
    if (!ta) return;
    document.body.classList.toggle('gpt-has-text', ta.value.trim().length > 0);
  }

  function watchComposer() {
    var ta = $('#send_textarea');
    if (!ta) return;
    if (ta.dataset.gptWatched) return;
    ta.dataset.gptWatched = '1';
    ta.addEventListener('input', updateSendVisibility);
    ta.addEventListener('change', updateSendVisibility);
    updateSendVisibility();
  }

  /* iOS composer focus (adapted from claude-web ios-composer-focus.js):
     focus from the original tap without Safari's reveal scroll. Focused
     taps, selection holds, drags and multiple touches keep native handling. */
  function installIOSComposerFocus() {
    var doc = document;
    var tap = null;
    var clear = function () { tap = null; };
    var start = function (event) {
      tap = null;
      var input = event.target && event.target.closest ? event.target.closest('#send_textarea') : null;
      if (!input || !event.isTrusted || doc.activeElement === input || event.touches.length !== 1) return;
      if (input.disabled || input.readOnly) return;
      var t = event.touches[0];
      tap = { input: input, id: t.identifier, x: t.clientX, y: t.clientY, at: window.performance.now() };
    };
    var move = function (event) {
      if (!tap) return;
      var t = null;
      for (var i = 0; i < event.touches.length; i++) {
        if (event.touches[i].identifier === tap.id) t = event.touches[i];
      }
      if (event.touches.length !== 1 || !t || Math.hypot(t.clientX - tap.x, t.clientY - tap.y) > 15) tap = null;
    };
    var end = function (event) {
      var current = tap;
      tap = null;
      if (!current || !event.isTrusted || !event.cancelable || event.defaultPrevented || event.touches.length || window.performance.now() - current.at > 800) return;
      var found = false;
      for (var i = 0; i < event.changedTouches.length; i++) {
        if (event.changedTouches[i].identifier === current.id) found = true;
      }
      if (!found) return;
      var input = current.input;
      if (!input.isConnected || input.disabled || input.readOnly || doc.activeElement === input || event.target !== input) return;
      event.preventDefault();
      /* Keep focus synchronous with touchend: iOS needs the user gesture. */
      input.focus({ preventScroll: true });
    };
    doc.addEventListener('touchstart', start, { capture: true, passive: true });
    doc.addEventListener('touchmove', move, { capture: true, passive: true });
    doc.addEventListener('touchend', end, { capture: true, passive: false });
    doc.addEventListener('touchcancel', clear, { capture: true, passive: true });
  }

  /* iOS keyboard guard (adapted from claude-web ios-keyboard-scroll.js):
     visualViewport is the source of truth — layout.ime is documented as
     always 0 and is never relied on. If the page is displaced while the
     keyboard is open, scroll it back once the gesture ends. */
  function installIOSKeyboardGuard() {
    var vv = window.visualViewport;
    if (!vv || typeof vv.addEventListener !== 'function') return;
    var timer = 0;
    var displaced = function () {
      return Math.abs(window.scrollX) > 1 || Math.abs(window.scrollY) > 1 ||
        Math.abs(vv.offsetTop || 0) > 1;
    };
    var reset = function () {
      try { window.scrollTo(0, 0); } catch (e) { /* best effort */ }
    };
    var onResize = function () {
      var open = (window.innerHeight - vv.height) > 80;
      if (!open) return;
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(function () {
        timer = 0;
        if (displaced()) reset();
      }, 150);
    };
    vv.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('focusout', function () {
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(function () {
        timer = 0;
        if (displaced()) reset();
      }, 150);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Stop button (C7): the HOST drives visibility, the theme only      */
  /* styles the button. showStopButton() sets inline display:flex and  */
  /* hideStopButton() inline display:none (script.js:4408-4417); host  */
  /* CSS hides #send_but while generating (body[data-generating="true"], */
  /* style.css:4904-4916). The stylesheet keys #mes_stop off that same  */
  /* host attribute — there is no theme-owned generating class any more */
  /* (v3's updateGeneratingState/watchStopButton/event subscription were */
  /* a redundant second source of truth that could desync; DOM map §9.6 */
  /* D-3). The host's agent-guidance !important hide is left native.   */
  /* ------------------------------------------------------------------ */

  /* ------------------------------------------------------------------ */
  /* Dark-surface neutralizer (D2 safety net, no guessed selectors):    */
  /* elements whose COMPUTED background is near-black or saturated red  */
  /* get .gpt-lighten (white bg, black text). Images, inputs, buttons   */
  /* and our own nodes are excluded — those are handled by CSS rules.   */
  /* A miss leaves the element native and is logged as a known limit.   */
  /* ------------------------------------------------------------------ */

  var scannedElements = new WeakSet();

  function parsedBgColor(el) {
    try {
      var cs = window.getComputedStyle(el);
      if (!cs) return null;
      if (cs.backgroundImage && cs.backgroundImage !== 'none') return null;
      var bg = cs.backgroundColor || '';
      var m = bg.match(/rgba?\(([^)]+)\)/);
      if (!m) return null;
      var parts = m[1].split(',').map(function (s) { return parseFloat(s); });
      if (parts.length < 3 || isNaN(parts[0])) return null;
      if (parts.length >= 4 && parts[3] === 0) return null;
      return { r: parts[0], g: parts[1], b: parts[2] };
    } catch (e) {
      return null;
    }
  }

  function luminance(c) {
    var f = function (v) {
      v = v / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  }

  function shouldNeutralize(el) {
    if (!el || el.nodeType !== 1) return false;
    if (scannedElements.has(el)) return false;
    scannedElements.add(el);
    if (el.closest && el.closest('#gpt-sidebar, #gpt-settings-overlay, #gpt-toast, #gpt-hamburger')) return false;
    var tag = el.tagName;
    if (tag === 'IMG' || tag === 'VIDEO' || tag === 'SVG' || tag === 'INPUT' ||
        tag === 'SELECT' || tag === 'TEXTAREA' || tag === 'BUTTON') return false;
    var c = parsedBgColor(el);
    if (!c) return false;
    /* Near-black surface (the database-assistant bar, dark cards). */
    if (luminance(c) < 0.15) return true;
    /* Saturated red surface (the lab-mode banner). r is EXACTLY 100
       (--crimson70a rgba(100,0,0,0.7), style.css:51) — v3 required r>100
       and missed it by 1 (DOM map §3a). The banner itself is now handled by
       the explicit #labModeWarning !important rule; this stays as the net
       for any other red surface. */
    if (c.r >= 100 && c.r - c.g > 40 && c.r - c.b > 40) return true;
    return false;
  }

  function neutralizeIn(root, cls) {
    if (!root || typeof root.querySelectorAll !== 'function') return 0;
    var hits = 0;
    var els = root.querySelectorAll('*');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (shouldNeutralize(el)) {
        el.classList.add(cls);
        hits++;
      }
    }
    return hits;
  }

  /* Database-assistant bar: direct children of #chat that are not messages.
     Two mechanisms, both last resorts (the bar is a third-party extension's
     element — 0 hits for 数据库助手 in core source and probe, DOM map §3b):
     (a) the computed-style dark-strip check below; (b) a text match on the
     screenshot-grounded string 数据库助手, which walks UP from the deepest
     text match to the ancestor whose computed background is dark and
     lightens THAT (lightening the text node alone would miss the bar's bg).
     If no dark ancestor is found, the deepest element itself is lightened
     as a best effort. If the host extension re-renders the bar with its own
     !important, the theme cannot force it — recorded known limit. */
  var BLACK_BAR_TEXT = '数据库助手';

  function lightenTextBar(el) {
    var node = el;
    while (node && node.id !== 'chat') {
      var c = parsedBgColor(node);
      if (c && luminance(c) < 0.15) {
        if (node.classList) node.classList.add('gpt-darkstrip');
        return true;
      }
      node = node.parentNode;
    }
    if (el.classList) el.classList.add('gpt-darkstrip');
    return false;
  }

  function neutralizeByText(root) {
    if (!root || typeof root.querySelectorAll !== 'function') return 0;
    var els = root.querySelectorAll('*');
    var matches = [];
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.closest && el.closest('#gpt-sidebar, #gpt-settings-overlay, #gpt-toast, #gpt-hamburger')) continue;
      var t = el.textContent || '';
      if (t.indexOf(BLACK_BAR_TEXT) !== -1) matches.push(el);
    }
    /* Keep only the deepest matches (no matched descendant). */
    var deepest = matches.filter(function (el) {
      for (var j = 0; j < matches.length; j++) {
        if (matches[j] !== el && typeof el.contains === 'function' && el.contains(matches[j])) return false;
      }
      return true;
    });
    var hits = 0;
    deepest.forEach(function (el) {
      if (lightenTextBar(el)) hits++;
    });
    if (hits > 0) {
      logInfo('neutralized ' + hits + ' element(s) by text match (数据库助手)');
    }
    return hits;
  }

  function neutralizeChatStrips() {
    var chat = document.getElementById('chat');
    if (!chat) return;
    var kids = chat.children;
    for (var i = 0; i < kids.length; i++) {
      var el = kids[i];
      if (el.classList && (el.classList.contains('mes') || el.classList.contains('welcomePanel'))) continue;
      if (shouldNeutralize(el)) {
        el.classList.add('gpt-darkstrip');
        logInfo('neutralized a dark strip inside #chat (database-assistant bar?)');
      }
    }
    neutralizeByText(chat);
  }

  function neutralizePanel(panel) {
    if (!panel) return;
    var hits = neutralizeIn(panel, 'gpt-lighten');
    if (hits > 0) {
      logInfo('neutralized ' + hits + ' dark/red surface(s) in #' + panel.id);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Chat watcher (C3/C4/D5): entry animation once per mesid, strips.   */
  /* ------------------------------------------------------------------ */

  var chatObserver = null;
  var seenMesIds = new Set();
  var seenPrunedAt = 0;

  function seedSeenSet(chat) {
    var rows = chat.querySelectorAll(':scope > .mes[mesid]');
    for (var i = 0; i < rows.length; i++) {
      seenMesIds.add(rows[i].getAttribute('mesid'));
    }
  }

  function handleAddedMessages(nodes) {
    var fresh = [];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (!n || n.nodeType !== 1) continue;
      if (n.classList && n.classList.contains('mes')) {
        fresh.push(n);
      } else if (n.querySelectorAll) {
        var inner = n.querySelectorAll('.mes');
        for (var j = 0; j < inner.length; j++) fresh.push(inner[j]);
      }
    }
    if (fresh.length === 0) return;
    /* Record ids first, even when animations are off — otherwise a later
       remount would treat old messages as brand-new and animate them. */
    var unseen = [];
    fresh.forEach(function (m) {
      var id = m.getAttribute('mesid');
      if (id === null || seenMesIds.has(id)) return;
      seenMesIds.add(id);
      unseen.push(m);
    });
    if (!settings.animations) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (unseen.length === 0 || unseen.length > 3) return;
    unseen.forEach(function (m) {
      m.classList.add('gpt-enter');
      m.addEventListener('animationend', function () {
        m.classList.remove('gpt-enter');
      }, { once: true });
      setTimeout(function () { m.classList.remove('gpt-enter'); }, 500);
    });
    if (seenMesIds.size > 1000 && Date.now() - seenPrunedAt > 60000) {
      seenPrunedAt = Date.now();
      var keep = Array.from(seenMesIds).slice(-500);
      seenMesIds = new Set(keep);
    }
  }

  function watchChat() {
    var chat = document.getElementById('chat');
    if (!chat) return;
    seedSeenSet(chat);
    neutralizeChatStrips();
    if (typeof MutationObserver === 'undefined') {
      logWarn('MutationObserver unavailable; new-message animation disabled');
      return;
    }
    if (chatObserver) chatObserver.disconnect();
    chatObserver = new MutationObserver(function (mutations) {
      var added = [];
      mutations.forEach(function (m) {
        if (m.type !== 'childList' || !m.addedNodes) return;
        for (var i = 0; i < m.addedNodes.length; i++) added.push(m.addedNodes[i]);
      });
      if (added.length) {
        handleAddedMessages(added);
        neutralizeChatStrips();
      }
    });
    chatObserver.observe(chat, { childList: true, subtree: true });
  }

  /* ------------------------------------------------------------------ */
  /* Drawer watcher: neutralize dark surfaces when a panel opens, and   */
  /* keep the strip underline / sidebar active row in sync.             */
  /* ------------------------------------------------------------------ */

  var drawerObserver = null;
  var panelScanTimer = 0;

  function scanOpenPanels() {
    document.querySelectorAll('.drawer-content.openDrawer').forEach(function (panel) {
      neutralizePanel(panel);
    });
    updateActiveStates();
  }

  function watchDrawers() {
    scanOpenPanels();
    if (typeof MutationObserver === 'undefined') return;
    if (drawerObserver) drawerObserver.disconnect();
    drawerObserver = new MutationObserver(function (mutations) {
      var relevant = false;
      mutations.forEach(function (m) {
        if (m.type === 'attributes' && m.attributeName === 'class') relevant = true;
        if (m.type === 'childList') relevant = true;
      });
      if (!relevant) return;
      if (panelScanTimer) window.clearTimeout(panelScanTimer);
      panelScanTimer = window.setTimeout(function () {
        panelScanTimer = 0;
        scanOpenPanels();
      }, 250);
    });
    var holder = document.getElementById('top-settings-holder');
    if (holder) {
      drawerObserver.observe(holder, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true });
    }
    var rightNav = document.getElementById('rightNavHolder');
    if (rightNav) {
      drawerObserver.observe(rightNav, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Settings panel (C24, D6): exactly 3 settings.                      */
  /* ------------------------------------------------------------------ */

  var toastTimer = 0;

  function showToast(msg) {
    var toast = $('#gpt-toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('gpt-show');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('gpt-show');
    }, 2500);
  }

  function buildStaticChrome() {
    var toast = document.createElement('div');
    toast.id = 'gpt-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
    buildSidebar();
    buildHamburger();
  }

  function openSettingsPanel() {
    if ($('#gpt-settings-overlay')) return;
    var overlay = document.createElement('div');
    overlay.id = 'gpt-settings-overlay';
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeSettingsPanel();
    });

    var panel = document.createElement('div');
    panel.id = 'gpt-settings-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'ChatGPT 主题设置');

    var title = document.createElement('h2');
    title.textContent = 'ChatGPT 主题设置';
    panel.appendChild(title);
    var sub = document.createElement('p');
    sub.className = 'gpt-settings-sub';
    sub.textContent = 'ChatGPT Theme for TT Tavern · v' + VERSION + ' · 浅色版';
    panel.appendChild(sub);

    /* 1 — Animations. */
    var row1 = document.createElement('div');
    row1.className = 'gpt-settings-row';
    var lab1 = document.createElement('label');
    lab1.textContent = '动画';
    lab1.setAttribute('for', 'gpt-set-animations');
    row1.appendChild(lab1);
    var anim = document.createElement('input');
    anim.type = 'checkbox';
    anim.id = 'gpt-set-animations';
    anim.checked = settings.animations;
    anim.addEventListener('change', function () {
      settings.animations = anim.checked;
      saveSettings();
      showToast(settings.animations ? '动画已开启' : '动画已关闭');
    });
    row1.appendChild(anim);
    panel.appendChild(row1);

    /* 2 — Bubble radius 16/20/24 (default 24). */
    var row2 = document.createElement('div');
    row2.className = 'gpt-settings-row';
    var lab2 = document.createElement('label');
    lab2.textContent = '气泡圆角';
    row2.appendChild(lab2);
    var seg = document.createElement('div');
    seg.className = 'gpt-settings-seg';
    [16, 20, 24].forEach(function (r) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = r + 'px';
      b.classList.toggle('gpt-active', settings.bubbleRadius === r);
      b.addEventListener('click', function () {
        settings.bubbleRadius = r;
        saveSettings();
        seg.querySelectorAll('button').forEach(function (x) {
          x.classList.toggle('gpt-active', x === b);
        });
        showToast('气泡圆角已设为 ' + r + 'px');
      });
      seg.appendChild(b);
    });
    row2.appendChild(seg);
    panel.appendChild(row2);

    /* 3 — Sidebar show/hide (default show). */
    var row3 = document.createElement('div');
    row3.className = 'gpt-settings-row';
    var lab3 = document.createElement('label');
    lab3.textContent = '侧栏';
    lab3.setAttribute('for', 'gpt-set-sidebar');
    row3.appendChild(lab3);
    var side = document.createElement('input');
    side.type = 'checkbox';
    side.id = 'gpt-set-sidebar';
    side.checked = settings.sidebar;
    side.addEventListener('change', function () {
      settings.sidebar = side.checked;
      saveSettings();
      showToast(settings.sidebar ? '侧栏已显示' : '侧栏已隐藏');
    });
    row3.appendChild(side);
    panel.appendChild(row3);

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'gpt-settings-close';
    closeBtn.textContent = '完成';
    closeBtn.addEventListener('click', closeSettingsPanel);
    panel.appendChild(closeBtn);

    overlay.appendChild(panel);
    document.body.appendChild(overlay);
    document.addEventListener('keydown', escCloseSettings, true);
  }

  function escCloseSettings(e) {
    if (e.key === 'Escape') closeSettingsPanel();
  }

  function closeSettingsPanel() {
    var overlay = $('#gpt-settings-overlay');
    if (!overlay) return;
    document.removeEventListener('keydown', escCloseSettings, true);
    overlay.classList.add('gpt-closing');
    setTimeout(function () {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
    }, 220);
  }

  /* ------------------------------------------------------------------ */
  /* Slash command /gpt-theme (4-arg register form — v2 audit lesson:   */
  /* the 3rd parameter must be an aliases array, not a help string).    */
  /* NOTE: this installer must NOT be named `registerSlashCommand`: a   */
  /* same-named inner function would shadow the host global and the     */
  /* lookup below would return itself, recursing until stack overflow   */
  /* (v2 carried exactly this latent bug — its command never registered  */
  /* at runtime; the v3 smoke test caught it).                          */
  /* ------------------------------------------------------------------ */

  function installSlashCommand() {
    var register = null;
    try {
      if (typeof window !== 'undefined' && typeof window.registerSlashCommand === 'function') register = window.registerSlashCommand;
      else if (typeof registerSlashCommand === 'function') register = registerSlashCommand;
    } catch (e) {
      register = null;
    }
    if (!register) {
      logWarn('registerSlashCommand unavailable; /gpt-theme command not registered (settings still open from the sidebar)');
      return;
    }
    try {
      register('gpt-theme', function (args) {
        var arg = (args || '').trim().toLowerCase();
        if (!arg) {
          openSettingsPanel();
          return;
        }
        var parts = arg.split(/\s+/);
        if (parts[0] === 'animations' && (parts[1] === 'on' || parts[1] === 'off')) {
          settings.animations = parts[1] === 'on';
          saveSettings();
          showToast(settings.animations ? '动画已开启' : '动画已关闭');
        } else if (parts[0] === 'radius' && (parts[1] === '16' || parts[1] === '20' || parts[1] === '24')) {
          settings.bubbleRadius = parseInt(parts[1], 10);
          saveSettings();
          showToast('气泡圆角已设为 ' + parts[1] + 'px');
        } else if (parts[0] === 'sidebar' && (parts[1] === 'show' || parts[1] === 'hide')) {
          settings.sidebar = parts[1] === 'show';
          saveSettings();
          showToast(settings.sidebar ? '侧栏已显示' : '侧栏已隐藏');
        } else {
          openSettingsPanel();
        }
      }, [], 'ChatGPT 主题设置：/gpt-theme 打开设置；animations on|off；radius 16|20|24；sidebar show|hide');
      logInfo('/gpt-theme command registered');
    } catch (e) {
      logWarn('registerSlashCommand threw; /gpt-theme command not registered');
    }
  }

  /* ------------------------------------------------------------------ */
  /* Boot. APP_READY via eventSource (auto-fire covers late loaders);   */
  /* settings init after EXTENSION_SETTINGS_LOADED when available.       */
  /* Host nodes may appear late, so boot retries the node-dependent      */
  /* wiring a few times instead of assuming first-paint presence.        */
  /* ------------------------------------------------------------------ */

  var booted = false;
  var retryTimer = null;

  function wireHostNodes() {
    decideComposerOffset();
    watchComposer();
    watchChat();
    watchDrawers();
    updateSendVisibility();
    updateActiveStates();
    syncSidebarUser();
  }

  function boot() {
    if (booted) return;
    booted = true;
    if (!document.body) {
      booted = false;
      setTimeout(boot, 100);
      return;
    }
    document.documentElement.classList.add('gpt-theme');
    loadSettings(function () {
      buildStaticChrome();
      wireHostNodes();
      installIOSComposerFocus();
      installIOSKeyboardGuard();
      installSlashCommand();
      /* Late nodes: drawers, #chat, #send_form can mount after APP_READY.
         Re-run the node-dependent wiring a few times; each watcher is
         idempotent (guards + disconnect before re-observe). */
      var attempts = 0;
      retryTimer = setInterval(function () {
        attempts++;
        var chat = $('#chat');
        var form = $('#send_form');
        if (chat && form) {
          wireHostNodes();
          clearInterval(retryTimer);
          retryTimer = null;
          return;
        }
        wireHostNodes();
        if (attempts >= 10) {
          clearInterval(retryTimer);
          retryTimer = null;
        }
      }, 1000);
      window.addEventListener('resize', onWindowResize);
      logInfo('ChatGPT Theme v' + VERSION + ' active (light mode only)');
    });
  }

  function onWindowResize() {
    decideComposerOffset();
    if (!isPhoneWidth() && sidebarOpenPhone) {
      closeSidebarPhone();
    }
  }

  function bootWhenReady() {
    var es = null;
    try {
      es = window.eventSource || (window.SillyTavern && window.SillyTavern.eventSource);
    } catch (e) {
      es = null;
    }
    if (es && typeof es.on === 'function') {
      try {
        es.on('APP_READY', boot);
        if (typeof es.once === 'function') {
          es.once('EXTENSION_SETTINGS_LOADED', function () {
            loadSettings();
          });
        }
        /* eventSource auto-fires APP_READY for late loaders; if the host
           already fired it before we subscribed, the document is already
           interactive — boot directly as well (boot() is guarded). */
        if (document.readyState === 'complete' || document.readyState === 'interactive') {
          setTimeout(boot, 0);
        }
        return;
      } catch (e) {
        /* fall through to DOM-based boot */
      }
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', boot);
    } else {
      boot();
    }
  }

  /* Teardown: remove everything the extension created, disconnect all
     observers, drop body classes and inline vars. TT reloads the page
     when an extension is disabled, so in practice this runs via
     window.__gptThemeTeardown or a reload; either way uninstall must
     leave no orphan chrome behind. */
  function teardown() {
    if (retryTimer) { clearInterval(retryTimer); retryTimer = null; }
    if (chatObserver) { chatObserver.disconnect(); chatObserver = null; }
    if (drawerObserver) { drawerObserver.disconnect(); drawerObserver = null; }
    ['gpt-toast', 'gpt-sidebar', 'gpt-scrim', 'gpt-hamburger', 'gpt-settings-overlay'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.parentNode) el.parentNode.removeChild(el);
    });
    document.querySelectorAll('.gpt-lighten, .gpt-darkstrip').forEach(function (el) {
      el.classList.remove('gpt-lighten', 'gpt-darkstrip');
    });
    document.querySelectorAll('.drawer.gpt-active').forEach(function (el) {
      el.classList.remove('gpt-active');
    });
    /* Drop re-wire guards so a later re-boot (without page reload) rewires. */
    ['send_textarea'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.dataset) delete el.dataset.gptWatched;
    });
    document.removeEventListener('keydown', escCloseSettings, true);
    document.documentElement.classList.remove('gpt-theme');
    document.body.classList.remove('gpt-has-text', 'gpt-sidebar-open', 'gpt-sidebar-hidden', 'gpt-no-motion');
    var key;
    for (key in TOKENS) {
      if (Object.prototype.hasOwnProperty.call(TOKENS, key)) {
        document.body.style.removeProperty(key);
      }
    }
    for (key in SMART_VARS) {
      if (Object.prototype.hasOwnProperty.call(SMART_VARS, key)) {
        document.documentElement.style.removeProperty(key);
      }
    }
    document.body.style.removeProperty('--gpt-bubble-radius');
    document.body.style.removeProperty('--gpt-composer-h');
    /* Restore the original meta theme-color (stored at boot). */
    try {
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta && metaThemeColorRead && metaThemeColorOriginal !== null) {
        meta.setAttribute('content', metaThemeColorOriginal);
      }
    } catch (e) {
      /* best effort */
    }
    window.removeEventListener('resize', onWindowResize);
    booted = false;
  }

  try {
    window.__gptThemeTeardown = teardown;
  } catch (e) {
    /* host window not writable; reload still restores original */
  }

  bootWhenReady();
})();
