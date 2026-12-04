/**
 * Muse Theme for TT Tavern — index.js · v2.0.0
 * Meta Muse iOS app visual style for TauriTavern 2.5.1. Pure JS, no build.
 *
 * What it does: builds the Muse sidebar + floating pill tab bar, proxies
 * native drawer toggles (never removes or hides a TT function entry),
 * restyles the native send/stop buttons, animates only brand-new messages
 * once (seen-set keyed by .mes[mesid]), measures the real top-bar and
 * composer heights instead of hard-coding them, hides the tab bar while
 * the keyboard is open, and provides the 3 settings + /muse-theme command.
 *
 * Defensive by design: every unverified node is feature-detected. A missing
 * node logs a warning and uses its fallback; nothing here throws on a
 * missing host element. No UA sniffing, no dark theme, no microphone icon.
 */
(function () {
  'use strict';

  var LOG = '[Muse Theme]';
  var EXT_NAME = 'muse-theme';
  var STORE_TABLE = 'main';
  var STORE_KEY = 'muse-theme-settings';
  var LS_KEY = 'muse-theme-settings-v2';
  var SEEN_CAP = 1000;
  var BATCH_SKIP = 3;
  var MESSAGE_ANIM_MS = 280;

  var DEFAULTS = {
    animations: true,
    bubbleRadius: 20,
    tabBar: true,
  };

  var settings = {
    animations: DEFAULTS.animations,
    bubbleRadius: DEFAULTS.bubbleRadius,
    tabBar: DEFAULTS.tabBar,
  };

  var booted = false;
  var retryTimer = null;
  var composerListenersBound = false;
  var seenMesIds = new Set();
  var seenOrder = [];
  var chatObserver = null;
  var drawerObserver = null;
  var panelAnimated = null;
  var lastOpenedPanelId = null;
  var prevOpenPanelIds = [];
  var stopObserver = null;
  var composerObserver = null;
  var topbarObserver = null;
  var toastTimer = null;
  var sidebarOpenPhone = false;
  var lastFocusBeforeSettings = null;

  /* ------------------------------------------------------------------ */
  /* Small utilities                                                     */
  /* ------------------------------------------------------------------ */

  function $(sel, root) {
    try {
      return (root || document).querySelector(sel);
    } catch (e) {
      return null;
    }
  }

  function $$(sel, root) {
    try {
      return Array.prototype.slice.call((root || document).querySelectorAll(sel));
    } catch (e) {
      return [];
    }
  }

  function logWarn(msg) {
    if (typeof console !== 'undefined' && console.warn) {
      console.warn(LOG + ' ' + msg);
    }
  }

  function logInfo(msg) {
    if (typeof console !== 'undefined' && console.info) {
      console.info(LOG + ' ' + msg);
    }
  }

  /* F1: JS-written variables live on <body>, not <html>. The token
     defaults are declared on `html body`, and a specified value on body
     beats a value inherited from <html> — writing to documentElement
     silently did nothing. */
  function cssVarRoot() {
    return document.body || document.documentElement;
  }

  function clampInt(value, min, max, fallback) {
    var n = parseInt(value, 10);
    if (isNaN(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function isPhoneWidth() {
    return window.matchMedia('(max-width: 700px)').matches;
  }

  function svgIcon(paths, size) {
    var s = size || 24;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ' +
      'aria-hidden="true" focusable="false">' + paths + '</svg>';
  }

  var ICONS = {
    chat: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
    news: '<path d="M4 22h16M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z"/><path d="M8 7h8M8 11h8M8 15h5"/>',
    bulb: '<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.4 1 2.3h6c0-.9.4-1.8 1-2.3A7 7 0 0 0 12 2z"/>',
    checkSquare: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 12l2 2 4-4"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3"/><path d="M1 14h6M9 8h6M17 16h6"/>',
    plug: '<path d="M9 2v6M15 2v6M7 8h10v4a5 5 0 0 1-10 0V8zM12 17v5"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    text: '<path d="M4 7V5h16v2M9 20h6M12 5v15"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>',
    puzzle: '<path d="M14 7h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z"/><path d="M10 7H7a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h3M7 7V5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v2"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    close: '<path d="M18 6L6 18M6 6l12 12"/>',
  };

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
      tabBar: DEFAULTS.tabBar,
    };
    if (!raw || typeof raw !== 'object') return out;
    if (typeof raw.animations === 'boolean') out.animations = raw.animations;
    if (raw.bubbleRadius === 16 || raw.bubbleRadius === 20 || raw.bubbleRadius === 24) {
      out.bubbleRadius = raw.bubbleRadius;
    } else if (typeof raw.bubbleRadius === 'string') {
      var n = clampInt(raw.bubbleRadius, 16, 24, DEFAULTS.bubbleRadius);
      if (n === 16 || n === 20 || n === 24) out.bubbleRadius = n;
    }
    if (typeof raw.tabBar === 'boolean') out.tabBar = raw.tabBar;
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

  function applySettings() {
    var root = cssVarRoot();
    if (!root) return;
    root.style.setProperty('--muse-bubble-radius', settings.bubbleRadius + 'px');
    if (settings.animations) {
      document.body.classList.remove('muse-no-motion');
    } else {
      document.body.classList.add('muse-no-motion');
    }
    if (settings.tabBar) {
      document.body.classList.remove('muse-hide-tabbar');
    } else {
      document.body.classList.add('muse-hide-tabbar');
    }
  }

  /* ------------------------------------------------------------------ */
  /* Toast (M15)                                                         */
  /* ------------------------------------------------------------------ */

  function showToast(text) {
    var toast = $('#muse-toast');
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add('muse-show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('muse-show');
    }, 2500);
  }

  /* ------------------------------------------------------------------ */
  /* Drawer proxying — verified mechanism: click                          */
  /* #{wrapper-id} > .drawer-toggle (official-layout.js:2244). For       */
  /* presets / API / world info the wrapper id is UNVERIFIED, so use    */
  /* the reverse lookup from the verified content-panel id.              */
  /* NEVER remove, hide, or break any TT function entry.                 */
  /* ------------------------------------------------------------------ */

  function clickNativeToggle(toggle) {
    if (!toggle) return false;
    try {
      toggle.click();
      return true;
    } catch (e) {
      return false;
    }
  }

  function openDrawerByWrapperId(wrapperId) {
    var toggle = $('#' + wrapperId + ' > .drawer-toggle');
    if (!toggle) {
      logWarn('drawer toggle not found for wrapper #' + wrapperId);
      return false;
    }
    return clickNativeToggle(toggle);
  }

  function openDrawerByPanelId(panelId) {
    var panel = document.getElementById(panelId);
    if (!panel) {
      logWarn('drawer content panel not found: #' + panelId);
      return false;
    }
    var drawer = null;
    try {
      drawer = panel.closest('.drawer');
    } catch (e) {
      drawer = null;
    }
    if (!drawer) {
      logWarn('no .drawer ancestor for panel #' + panelId);
      return false;
    }
    var toggle = null;
    try {
      toggle = drawer.querySelector(':scope > .drawer-toggle');
    } catch (e) {
      toggle = null;
    }
    if (!toggle) {
      logWarn('no .drawer-toggle for panel #' + panelId);
      return false;
    }
    return clickNativeToggle(toggle);
  }

  function openDrawer(panelId, wrapperId) {
    /* If the drawer is already open, a toggle click would CLOSE it — so
       check first and do nothing when it is already open. */
    if (isPanelOpen(panelId)) return true;
    if (wrapperId) {
      if (openDrawerByWrapperId(wrapperId)) return true;
      /* Wrapper id failed (unverified or renamed): fall back to reverse
         lookup from the content panel id. */
      return openDrawerByPanelId(panelId);
    }
    return openDrawerByPanelId(panelId);
  }

  function isPanelOpen(panelId) {
    var panel = document.getElementById(panelId);
    return !!panel && panel.classList.contains('openDrawer');
  }

  function openDrawerPanels() {
    return $$('#top-settings-holder > .drawer > .drawer-content.openDrawer');
  }

  function closeAllDrawers() {
    var closed = false;
    var clicked = {};
    for (var guard = 0; guard < 10; guard++) {
      var open = openDrawerPanels();
      if (!open.length) break;
      var panel = open[0];
      if (clicked[panel.id]) break;
      /* Re-check right before the click: closing one panel may have
         auto-closed another (single-drawer host), and clicking its
         toggle then would re-open it. */
      if (!panel.classList.contains('openDrawer')) break;
      var drawer = null;
      try {
        drawer = panel.closest('.drawer');
      } catch (e) {
        drawer = null;
      }
      if (!drawer) break;
      var toggle = null;
      try {
        toggle = drawer.querySelector(':scope > .drawer-toggle');
      } catch (e) {
        toggle = null;
      }
      if (!toggle) break;
      clicked[panel.id] = true;
      clickNativeToggle(toggle);
      closed = true;
    }
    return closed;
  }

  /* Drawer targets. wrapperId is listed only where statically verified;
     panelId is verified for all nine content panels (probe §1.2). */
  var DRAWERS = {
    presets: { panelId: 'left-nav-panel', wrapperId: null, label: '预设' },
    api: { panelId: 'rm_api_block', wrapperId: null, label: 'API 连接' },
    formatting: { panelId: 'AdvancedFormatting', wrapperId: 'advanced-formatting-button', label: '格式化' },
    world: { panelId: 'WorldInfo', wrapperId: null, label: '世界书' },
    backgrounds: { panelId: 'Backgrounds', wrapperId: 'backgrounds-button', label: '背景' },
    extensions: { panelId: 'rm_extensions_block', wrapperId: 'extensions-settings-button', label: '扩展' },
    characters: { panelId: 'right-nav-panel', wrapperId: 'rightNavHolder', label: '角色' },
    personas: { panelId: 'PersonaManagement', wrapperId: 'persona-management-button', label: '用户角色' },
    settings: { panelId: 'user-settings-block', wrapperId: 'user-settings-button', label: '设置' },
  };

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

  /* ------------------------------------------------------------------ */
  /* Sidebar (C1) — JS-built, body-level fixed layer. Content is the    */
  /* native drawer entries proxied: chat first (close drawers -> chat),  */
  /* then the official id-table order (official-layout.js:22-26), plus  */
  /* brand / new chat / bottom row per design 02 §3.1.                  */
  /* ------------------------------------------------------------------ */

  var NAV_ITEMS = [
    { key: 'chat', label: '主聊天', icon: 'chat', action: goChat },
    { key: 'presets', label: '预设', icon: 'sliders', action: function () { goDrawer('presets'); } },
    { key: 'api', label: 'API 连接', icon: 'plug', action: function () { goDrawer('api'); } },
    { key: 'formatting', label: '格式化', icon: 'text', action: function () { goDrawer('formatting'); } },
    { key: 'world', label: '世界书', icon: 'book', action: function () { goDrawer('world'); } },
    { key: 'backgrounds', label: '背景', icon: 'image', action: function () { goDrawer('backgrounds'); } },
    { key: 'extensions', label: '扩展', icon: 'puzzle', action: function () { goDrawer('extensions'); } },
    { key: 'characters', label: '角色', icon: 'users', action: function () { goDrawer('characters'); } },
    { key: 'personas', label: '用户角色', icon: 'user', action: function () { goDrawer('personas'); } },
    { key: 'settings', label: '设置', icon: 'gear', action: function () { goDrawer('settings'); } },
    { key: 'theme-settings', label: 'Muse 主题设置', icon: 'sun', action: openSettingsPanel },
  ];

  function buildSidebar() {
    if ($('#muse-sidebar')) return $('#muse-sidebar');
    var aside = document.createElement('aside');
    aside.id = 'muse-sidebar';
    aside.setAttribute('aria-label', 'Muse 侧栏');

    var brand = document.createElement('div');
    brand.className = 'muse-sidebar-brand';
    brand.textContent = 'Muse';
    aside.appendChild(brand);

    var nav = document.createElement('nav');
    nav.className = 'muse-sidebar-nav';

    var groupLabel = document.createElement('div');
    groupLabel.className = 'muse-sidebar-group-label';
    groupLabel.textContent = '选项卡';
    nav.appendChild(groupLabel);

    NAV_ITEMS.forEach(function (item) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'muse-sidebar-item';
      btn.setAttribute('data-nav-key', item.key);
      btn.setAttribute('data-label', item.label);
      btn.innerHTML = svgIcon(ICONS[item.icon] || ICONS.chat, 24) + '<span></span>';
      btn.querySelector('span').textContent = item.label;
      btn.addEventListener('click', function () {
        item.action();
        if (isPhoneWidth()) closeSidebarPhone();
      });
      nav.appendChild(btn);
    });

    var sep = document.createElement('hr');
    sep.className = 'muse-sidebar-separator';
    nav.appendChild(sep);

    var sideLabel = document.createElement('div');
    sideLabel.className = 'muse-sidebar-group-label';
    sideLabel.textContent = '旁聊';
    nav.appendChild(sideLabel);
    var sideNote = document.createElement('div');
    sideNote.className = 'muse-sidebar-group-note';
    sideNote.textContent = '你发起的旁聊会显示在这里';
    nav.appendChild(sideNote);

    aside.appendChild(nav);

    var bottom = document.createElement('div');
    bottom.className = 'muse-sidebar-bottom';

    var gearBtn = document.createElement('button');
    gearBtn.type = 'button';
    gearBtn.className = 'muse-sidebar-round-btn';
    gearBtn.setAttribute('aria-label', '设置');
    gearBtn.innerHTML = svgIcon(ICONS.gear, 24);
    gearBtn.addEventListener('click', function () { goDrawer('settings'); });
    bottom.appendChild(gearBtn);

    var searchPill = document.createElement('button');
    searchPill.type = 'button';
    searchPill.className = 'muse-sidebar-search-pill';
    searchPill.textContent = '搜索';
    searchPill.addEventListener('click', function () {
      /* D8: search lives only in this bottom row. The pill opens the
         characters / chat-list panel, where TT's own list search lives. */
      goDrawer('characters');
    });
    bottom.appendChild(searchPill);

    var newBtn = document.createElement('button');
    newBtn.type = 'button';
    newBtn.className = 'muse-sidebar-round-btn';
    newBtn.setAttribute('aria-label', '新建对话');
    newBtn.title = '新建对话';
    newBtn.innerHTML = svgIcon(ICONS.plus, 24);
    newBtn.addEventListener('click', function () {
      /* No verified standalone new-chat node exists in the static probe,
         so the new-chat entry opens the characters / chat-list panel,
         where TT creates new chats. Never a guessed selector. */
      goDrawer('characters');
    });
    bottom.appendChild(newBtn);

    aside.appendChild(bottom);

    var scrim = document.createElement('div');
    scrim.id = 'muse-scrim';
    scrim.setAttribute('aria-hidden', 'true');
    scrim.addEventListener('click', closeSidebarPhone);
    document.body.appendChild(scrim);
    document.body.appendChild(aside);
    return aside;
  }

  function animateSidebarWillChange() {
    var sidebar = $('#muse-sidebar');
    var scrim = $('#muse-scrim');
    if (!sidebar) return;
    sidebar.classList.add('muse-animating');
    if (scrim) scrim.classList.add('muse-animating');
    setTimeout(function () {
      sidebar.classList.remove('muse-animating');
      if (scrim) scrim.classList.remove('muse-animating');
    }, 400);
  }

  function isSidebarOpen() {
    if (isPhoneWidth()) return sidebarOpenPhone;
    return !document.body.classList.contains('muse-sidebar-collapsed');
  }

  function updateHamburgerLabel() {
    var btn = $('#muse-hamburger');
    if (!btn) return;
    btn.setAttribute('aria-label', isSidebarOpen() ? '关闭侧栏' : '打开侧栏');
  }

  function toggleSidebar() {
    var sidebar = $('#muse-sidebar');
    if (!sidebar) return;
    if (isPhoneWidth()) {
      if (sidebarOpenPhone) {
        closeSidebarPhone();
      } else {
        /* A desktop collapse must not keep the phone sidebar off-screen
           (F19: equal-specificity collision between .muse-open and the
           collapsed rule). */
        document.body.classList.remove('muse-sidebar-collapsed');
        sidebarOpenPhone = true;
        animateSidebarWillChange();
        sidebar.classList.add('muse-open');
        var scrim = $('#muse-scrim');
        if (scrim) scrim.classList.add('muse-open');
      }
      updateHamburgerLabel();
      return;
    }
    animateSidebarWillChange();
    document.body.classList.toggle('muse-sidebar-collapsed');
    updateHamburgerLabel();
  }

  function closeSidebarPhone() {
    var sidebar = $('#muse-sidebar');
    var scrim = $('#muse-scrim');
    if (!sidebar || !sidebarOpenPhone) return;
    sidebarOpenPhone = false;
    animateSidebarWillChange();
    sidebar.classList.remove('muse-open');
    if (scrim) scrim.classList.remove('muse-open');
    updateHamburgerLabel();
  }

  function buildHamburger() {
    if ($('#muse-hamburger')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'muse-hamburger';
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
      btn.classList.add('muse-hamburger-floating');
      document.body.appendChild(btn);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Floating pill tab bar (C6) — JS-built, 5 slots. Active state is    */
  /* tracked by MutationObserver on .openDrawer (see below).             */
  /* ------------------------------------------------------------------ */

  var TAB_SLOTS = [
    { key: 'chat', label: '主聊天', icon: 'chat', action: goChat },
    { key: 'characters', label: '角色', icon: 'news', action: function () { goDrawer('characters'); } },
    { key: 'presets', label: '预设', icon: 'bulb', action: function () { goDrawer('presets'); } },
    { key: 'world', label: '世界书', icon: 'checkSquare', action: function () { goDrawer('world'); } },
    { key: 'backgrounds', label: '背景', icon: 'grid', action: function () { goDrawer('backgrounds'); } },
  ];

  function buildTabBar() {
    if ($('#muse-tabbar')) return $('#muse-tabbar');
    var bar = document.createElement('nav');
    bar.id = 'muse-tabbar';
    bar.setAttribute('aria-label', '底部标签栏');
    TAB_SLOTS.forEach(function (slot) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'muse-tabbar-slot';
      btn.setAttribute('data-tab-key', slot.key);
      btn.setAttribute('aria-label', slot.label);
      btn.innerHTML = '<span class="muse-tabbar-pill">' + svgIcon(ICONS[slot.icon], 28) + '</span>';
      btn.addEventListener('click', slot.action);
      bar.appendChild(btn);
    });
    document.body.appendChild(bar);
    return bar;
  }

  function slotKeyForOpenPanels() {
    var open = openDrawerPanels();
    if (!open.length) return 'chat';
    var panelId = open[0].id;
    if (lastOpenedPanelId) {
      for (var i = 0; i < open.length; i++) {
        if (open[i].id === lastOpenedPanelId) {
          panelId = lastOpenedPanelId;
          break;
        }
      }
    }
    if (panelId === 'right-nav-panel') return 'characters';
    if (panelId === 'left-nav-panel') return 'presets';
    if (panelId === 'WorldInfo') return 'world';
    if (panelId === 'Backgrounds') return 'backgrounds';
    return 'chat';
  }

  function navKeyForOpenPanels() {
    var open = openDrawerPanels();
    if (!open.length) return 'chat';
    var panelId = open[0].id;
    var map = {
      'right-nav-panel': 'characters',
      'left-nav-panel': 'presets',
      'rm_api_block': 'api',
      'AdvancedFormatting': 'formatting',
      'WorldInfo': 'world',
      'Backgrounds': 'backgrounds',
      'rm_extensions_block': 'extensions',
      'PersonaManagement': 'personas',
      'user-settings-block': 'settings',
    };
    return map[panelId] || 'chat';
  }

  function updateActiveStates() {
    var tabKey = slotKeyForOpenPanels();
    $$('.muse-tabbar-slot').forEach(function (slot) {
      var active = slot.getAttribute('data-tab-key') === tabKey;
      slot.classList.toggle('muse-active', active);
      if (active) {
        slot.setAttribute('aria-current', 'page');
      } else {
        slot.removeAttribute('aria-current');
      }
    });
    var navKey = navKeyForOpenPanels();
    $$('.muse-sidebar-item').forEach(function (item) {
      var active = item.getAttribute('data-nav-key') === navKey;
      item.classList.toggle('muse-active', active);
      if (active) {
        item.setAttribute('aria-current', 'page');
      } else {
        item.removeAttribute('aria-current');
      }
    });
  }

  function watchDrawers() {
    if (drawerObserver) return;
    if (typeof MutationObserver === 'undefined') {
      logWarn('MutationObserver unavailable; tab-bar active state will not track');
      return;
    }
    var scheduled = false;
    drawerObserver = new MutationObserver(function (mutations) {
      var relevant = false;
      for (var i = 0; i < mutations.length; i++) {
        var m = mutations[i];
        if (m.type === 'attributes' && m.attributeName === 'class') {
          relevant = true;
          break;
        }
        if (m.type === 'childList') {
          relevant = true;
          break;
        }
      }
      if (!relevant || scheduled) return;
      scheduled = true;
      requestAnimationFrame(function () {
        scheduled = false;
        /* Track the most recently opened panel for the tab-bar active slot. */
        var currentIds = openDrawerPanels().map(function (p) { return p.id; });
        currentIds.forEach(function (id) {
          if (prevOpenPanelIds.indexOf(id) === -1) lastOpenedPanelId = id;
        });
        prevOpenPanelIds = currentIds;
        pruneAnimatedPanels();
        updateActiveStates();
        markPanelAnimating();
      });
    });
    var holder = $('#top-settings-holder');
    if (holder) {
      drawerObserver.observe(holder, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true });
    } else {
      logWarn('#top-settings-holder missing; watching document.body for drawer changes');
      drawerObserver.observe(document.body, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true });
    }
    updateActiveStates();
  }

  /* Promotion-hint place 2 of 4 lives on the open panel only while it
     animates: add .muse-panel-animating on open, drop it 400ms later.
     F2: the class removal itself fires the drawer observer, which used to
     re-add the class forever. A WeakSet remembers panels that already
     animated this open-cycle; it is pruned when a panel closes. */
  function panelAnimatedSet() {
    if (!panelAnimated) {
      try {
        panelAnimated = new WeakSet();
      } catch (e) {
        panelAnimated = null;
      }
    }
    return panelAnimated;
  }

  function pruneAnimatedPanels() {
    var set = panelAnimatedSet();
    if (!set) return;
    $$('#top-settings-holder .drawer-content').forEach(function (panel) {
      if (!panel.classList.contains('openDrawer')) set.delete(panel);
    });
  }

  function markPanelAnimating() {
    var set = panelAnimatedSet();
    $$('#top-settings-holder > .drawer > .drawer-content.openDrawer').forEach(function (panel) {
      if (set && set.has(panel)) return;
      if (panel.classList.contains('muse-panel-animating')) return;
      if (set) set.add(panel);
      panel.classList.add('muse-panel-animating');
      setTimeout(function () {
        panel.classList.remove('muse-panel-animating');
      }, 400);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Settings panel (C7) — JS-built overlay, Muse settings-page style.  */
  /* Exactly 3 settings: animations, bubble radius, tab bar.            */
  /* ------------------------------------------------------------------ */

  function buildSettingsPanel() {
    if ($('#muse-settings-overlay')) return $('#muse-settings-overlay');
    var overlay = document.createElement('div');
    overlay.id = 'muse-settings-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-label', 'Muse 主题设置');
    overlay.setAttribute('aria-modal', 'true');

    var inner = document.createElement('div');
    inner.className = 'muse-settings-inner';

    var head = document.createElement('div');
    head.className = 'muse-settings-head';
    var title = document.createElement('h1');
    title.className = 'muse-settings-title';
    title.textContent = '设置';
    head.appendChild(title);
    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'muse-settings-close';
    closeBtn.setAttribute('aria-label', '关闭设置');
    closeBtn.innerHTML = svgIcon(ICONS.close, 20);
    closeBtn.addEventListener('click', closeSettingsPanel);
    head.appendChild(closeBtn);
    inner.appendChild(head);

    var versionCard = document.createElement('div');
    versionCard.className = 'muse-settings-card';
    var vTitle = document.createElement('h2');
    vTitle.textContent = 'Muse 主题';
    versionCard.appendChild(vTitle);
    var vText = document.createElement('p');
    vText.textContent = 'v2.0.0 · Meta Muse 应用外观（浅色）· 酒馆全部功能保持可用';
    versionCard.appendChild(vText);
    var vRow = document.createElement('div');
    vRow.className = 'muse-settings-row';
    var vLabel = document.createElement('span');
    vLabel.className = 'muse-settings-row-label';
    vLabel.textContent = '主题版本';
    vRow.appendChild(vLabel);
    var vValue = document.createElement('span');
    vValue.className = 'muse-settings-row-label';
    vValue.textContent = '2.0.0';
    vRow.appendChild(vValue);
    versionCard.appendChild(vRow);
    inner.appendChild(versionCard);

    var card = document.createElement('div');
    card.className = 'muse-settings-card';
    var cTitle = document.createElement('h2');
    cTitle.textContent = '外观与动效';
    card.appendChild(cTitle);
    var cText = document.createElement('p');
    cText.textContent = '只做浅色版；酒馆原生开关不受本主题影响。';
    card.appendChild(cText);

    var animRow = document.createElement('div');
    animRow.className = 'muse-settings-row';
    var animLabel = document.createElement('span');
    animLabel.className = 'muse-settings-row-label';
    animLabel.textContent = '动画';
    var animSub = document.createElement('small');
    animSub.textContent = '新消息入场、侧栏与面板滑动';
    animLabel.appendChild(animSub);
    animRow.appendChild(animLabel);
    var animSwitch = document.createElement('button');
    animSwitch.type = 'button';
    animSwitch.className = 'muse-switch';
    animSwitch.setAttribute('role', 'switch');
    animSwitch.setAttribute('aria-checked', settings.animations ? 'true' : 'false');
    animSwitch.setAttribute('aria-label', '动画开关');
    animSwitch.addEventListener('click', function () {
      settings.animations = !settings.animations;
      animSwitch.setAttribute('aria-checked', settings.animations ? 'true' : 'false');
      saveSettings();
      showToast(settings.animations ? '动画已开启' : '动画已关闭');
    });
    animRow.appendChild(animSwitch);
    card.appendChild(animRow);

    var radiusRow = document.createElement('div');
    radiusRow.className = 'muse-settings-row';
    var radiusLabel = document.createElement('span');
    radiusLabel.className = 'muse-settings-row-label';
    radiusLabel.textContent = '气泡圆角';
    radiusRow.appendChild(radiusLabel);
    var seg = document.createElement('div');
    seg.className = 'muse-segmented';
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', '气泡圆角');
    [16, 20, 24].forEach(function (r) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = r + 'px';
      b.setAttribute('aria-pressed', settings.bubbleRadius === r ? 'true' : 'false');
      b.addEventListener('click', function () {
        settings.bubbleRadius = r;
        $$('button', seg).forEach(function (x) {
          x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        });
        saveSettings();
        showToast('气泡圆角已设为 ' + r + 'px');
      });
      seg.appendChild(b);
    });
    radiusRow.appendChild(seg);
    card.appendChild(radiusRow);

    var tabRow = document.createElement('div');
    tabRow.className = 'muse-settings-row';
    var tabLabel = document.createElement('span');
    tabLabel.className = 'muse-settings-row-label';
    tabLabel.textContent = '悬浮标签栏';
    var tabSub = document.createElement('small');
    tabSub.textContent = '底部药丸标签栏显示或隐藏';
    tabLabel.appendChild(tabSub);
    tabRow.appendChild(tabLabel);
    var tabSwitch = document.createElement('button');
    tabSwitch.type = 'button';
    tabSwitch.className = 'muse-switch';
    tabSwitch.setAttribute('role', 'switch');
    tabSwitch.setAttribute('aria-checked', settings.tabBar ? 'true' : 'false');
    tabSwitch.setAttribute('aria-label', '悬浮标签栏开关');
    tabSwitch.addEventListener('click', function () {
      settings.tabBar = !settings.tabBar;
      tabSwitch.setAttribute('aria-checked', settings.tabBar ? 'true' : 'false');
      saveSettings();
      showToast(settings.tabBar ? '标签栏已显示' : '标签栏已隐藏');
    });
    tabRow.appendChild(tabSwitch);
    card.appendChild(tabRow);

    var resetRow = document.createElement('div');
    resetRow.className = 'muse-settings-row';
    var resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'muse-settings-link';
    resetBtn.textContent = '恢复默认设置';
    resetBtn.addEventListener('click', function () {
      settings = {
        animations: DEFAULTS.animations,
        bubbleRadius: DEFAULTS.bubbleRadius,
        tabBar: DEFAULTS.tabBar,
      };
      saveSettings();
      closeSettingsPanel();
      openSettingsPanel();
      showToast('已恢复默认设置');
    });
    resetRow.appendChild(resetBtn);
    card.appendChild(resetRow);

    inner.appendChild(card);
    overlay.appendChild(inner);
    document.body.appendChild(overlay);

    overlay.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeSettingsPanel();
        return;
      }
      if (e.key !== 'Tab') return;
      var focusable = $$('button, input, select, textarea, [tabindex]', overlay).filter(function (el) {
        return !el.disabled && el.offsetParent !== null;
      });
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
    return overlay;
  }

  function openSettingsPanel() {
    var overlay = buildSettingsPanel();
    syncSettingsPanel(overlay);
    lastFocusBeforeSettings = document.activeElement;
    overlay.classList.add('muse-open');
    var closeBtn = $('.muse-settings-close', overlay);
    if (closeBtn) closeBtn.focus();
  }

  /* Re-sync every control from `settings` on each open, so a reset (or an
     external /muse-theme change) is never shown stale. */
  function syncSettingsPanel(overlay) {
    $$('.muse-switch', overlay).forEach(function (sw) {
      var label = sw.getAttribute('aria-label') || '';
      if (label.indexOf('动画') !== -1) {
        sw.setAttribute('aria-checked', settings.animations ? 'true' : 'false');
      } else if (label.indexOf('标签栏') !== -1) {
        sw.setAttribute('aria-checked', settings.tabBar ? 'true' : 'false');
      }
    });
    $$('.muse-segmented button', overlay).forEach(function (b) {
      b.setAttribute('aria-pressed', parseInt(b.textContent, 10) === settings.bubbleRadius ? 'true' : 'false');
    });
  }

  function closeSettingsPanel() {
    var overlay = $('#muse-settings-overlay');
    if (!overlay) return;
    overlay.classList.remove('muse-open');
    if (lastFocusBeforeSettings && typeof lastFocusBeforeSettings.focus === 'function') {
      try {
        lastFocusBeforeSettings.focus();
      } catch (e) {
        /* focus target may be gone after a re-render */
      }
      lastFocusBeforeSettings = null;
    }
  }

  /* ------------------------------------------------------------------ */
  /* Send button (C5) + stop button. Native nodes only, restyled.       */
  /* Visibility is driven by the `input` event — never keydown: Chinese  */
  /* IME sends Unidentified keydown events.                              */
  /* ------------------------------------------------------------------ */

  function injectSendArrow() {
    var sendBtn = $('#send_but') || $('#send_form [type="submit"]');
    if (!sendBtn) {
      logWarn('#send_but not found (fallback #send_form [type="submit"] also missing)');
      return;
    }
    if (sendBtn.querySelector('svg.muse-send-arrow')) return;
    var NS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'muse-send-arrow');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '18');
    svg.setAttribute('height', '18');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', '#000000');
    svg.setAttribute('stroke-width', '2.5');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    var path = document.createElementNS(NS, 'path');
    path.setAttribute('d', 'M12 19V5M5 12l7-7 7 7');
    svg.appendChild(path);
    sendBtn.appendChild(svg);
  }

  function updateSendVisibility() {
    var textarea = $('#send_textarea');
    var form = $('#send_form');
    if (!textarea || !form) return;
    var empty = textarea.value.trim().length === 0;
    form.classList.toggle('muse-empty', empty);
  }

  function watchComposer() {
    var textarea = $('#send_textarea');
    var form = $('#send_form');
    if (!textarea) {
      logWarn('#send_textarea not found; send-button visibility cannot track input');
      return;
    }
    injectSendArrow();
    updateSendVisibility();
    if (!composerListenersBound) {
      composerListenersBound = true;
      /* Keyboard show/hide lives in watchKeyboard only (one mechanism). */
      textarea.addEventListener('input', updateSendVisibility);
    }
    if (form && typeof ResizeObserver !== 'undefined') {
      if (composerObserver) composerObserver.disconnect();
      composerObserver = new ResizeObserver(function () {
        measureComposerHeight();
      });
      composerObserver.observe(form);
    }
    measureComposerHeight();
  }

  function watchStopButton() {
    var stop = $('#mes_stop');
    if (!stop) {
      logWarn('#mes_stop not found; generating state will not hide #send_but');
      return;
    }
    var sync = function () {
      var generating = false;
      try {
        generating = document.body.dataset.generating === 'true' ||
          stop.style.display === 'flex' ||
          (stop.offsetParent !== null && getComputedStyle(stop).display !== 'none');
      } catch (e) {
        generating = false;
      }
      document.body.classList.toggle('muse-generating', generating);
    };
    sync();
    if (typeof MutationObserver !== 'undefined') {
      if (stopObserver) stopObserver.disconnect();
      stopObserver = new MutationObserver(sync);
      stopObserver.observe(stop, { attributes: true, attributeFilter: ['style', 'class'] });
      stopObserver.observe(document.body, { attributes: true, attributeFilter: ['data-generating'] });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Runtime measurement — never hard-code unverified values.            */
  /* Top-bar height -> --muse-topbar-h (fallback 56px). Composer height */
  /* -> --muse-composer-h for the bottom-clearance formula. Which        */
  /* element is actually fixed decides where the 84px bottom offset     */
  /* lands (#send_form vs #form_sheld).                                  */
  /* ------------------------------------------------------------------ */

  function measureTopBar() {
    var topBar = $('#top-bar');
    var h = 56;
    if (topBar) {
      try {
        var rect = topBar.getBoundingClientRect();
        if (rect && rect.height > 0) h = Math.round(rect.height);
      } catch (e) {
        /* keep fallback */
      }
    } else {
      logWarn('#top-bar missing; using 56px fallback for --muse-topbar-h');
    }
    cssVarRoot().style.setProperty('--muse-topbar-h', h + 'px');
    return h;
  }

  function measureComposerHeight() {
    var form = $('#send_form');
    if (!form) return;
    var h = 52;
    try {
      var rect = form.getBoundingClientRect();
      if (rect && rect.height > 0) h = Math.round(rect.height);
    } catch (e) {
      /* keep fallback */
    }
    cssVarRoot().style.setProperty('--muse-composer-h', h + 'px');
  }

  function decideComposerOffset() {
    var form = $('#send_form');
    var sheld = $('#form_sheld');
    if (!form) {
      logWarn('#send_form not found; composer bottom offset not applied');
      return;
    }
    var formPos = '';
    var sheldPos = '';
    try {
      formPos = getComputedStyle(form).position;
      if (sheld) sheldPos = getComputedStyle(sheld).position;
    } catch (e) {
      /* computed style unavailable; leave CSS fallback in place */
      return;
    }
    if (formPos === 'fixed' || formPos === 'absolute') {
      /* Base #send_form rule already carries the 84px offset; no class needed. */
      document.body.classList.remove('muse-sheld-fixed');
    } else if (sheld && (sheldPos === 'fixed' || sheldPos === 'absolute')) {
      document.body.classList.add('muse-sheld-fixed');
    } else {
      logWarn('#send_form is in normal flow (position: ' + formPos + '); tab-bar clearance relies on #chat padding-bottom only');
    }
  }

  /* F24: teardown — remove everything the extension created, disconnect
     all observers, drop body classes and inline vars. TT reloads the page
     when an extension is disabled, so in practice this runs via
     window.__museThemeTeardown or a reload; either way uninstall must
     leave no orphan chrome behind. */
  function teardown() {
    if (retryTimer) {
      clearInterval(retryTimer);
      retryTimer = null;
    }
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    [chatObserver, drawerObserver, stopObserver, composerObserver, topbarObserver].forEach(function (o) {
      if (o) {
        try { o.disconnect(); } catch (e) { /* already gone */ }
      }
    });
    chatObserver = drawerObserver = stopObserver = composerObserver = topbarObserver = null;
    try { window.removeEventListener('resize', onWindowResize); } catch (e) { /* n/a */ }
    ['muse-toast', 'muse-sidebar', 'muse-scrim', 'muse-tabbar', 'muse-hamburger', 'muse-settings-overlay'].forEach(function (id) {
      var n = document.getElementById(id);
      if (n && n.parentNode) n.parentNode.removeChild(n);
    });
    var arrow = document.querySelector('#send_but svg.muse-send-arrow');
    if (arrow && arrow.parentNode) arrow.parentNode.removeChild(arrow);
    $$('.muse-panel-animating').forEach(function (n) { n.classList.remove('muse-panel-animating'); });
    $$('.mes.muse-new').forEach(function (n) { n.classList.remove('muse-new'); });
    var form = $('#send_form');
    if (form) form.classList.remove('muse-empty');
    document.body.classList.remove('muse-no-motion', 'muse-hide-tabbar', 'muse-sidebar-collapsed', 'muse-generating', 'muse-sheld-fixed');
    try {
      document.body.style.removeProperty('--muse-bubble-radius');
      document.body.style.removeProperty('--muse-topbar-h');
      document.body.style.removeProperty('--muse-composer-h');
    } catch (e) { /* n/a */ }
    booted = false;
    composerListenersBound = false;
    sidebarOpenPhone = false;
  }

  function onWindowResize() {
    measureTopBar();
    measureComposerHeight();
    /* Rotating out of phone width with the floating sidebar open would
       leave its scrim covering the desktop; close it. */
    if (!isPhoneWidth()) closeSidebarPhone();
    updateHamburgerLabel();
  }

  function watchTopBar() {
    measureTopBar();
    var topBar = $('#top-bar');
    if (topBar && typeof ResizeObserver !== 'undefined') {
      if (topbarObserver) topbarObserver.disconnect();
      topbarObserver = new ResizeObserver(function () { measureTopBar(); });
      topbarObserver.observe(topBar);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Keyboard: hide the tab bar while typing. visualViewport + focus     */
  /* events only — layout.ime is documented as always 0, never relied    */
  /* on alone.                                                            */
  /* ------------------------------------------------------------------ */

  var keyboardHidden = false;

  function setTabBarKeyboardHidden(hidden) {
    var bar = $('#muse-tabbar');
    if (!bar) return;
    if (hidden === keyboardHidden) return;
    keyboardHidden = hidden;
    bar.classList.toggle('muse-keyboard-hidden', hidden);
  }

  function watchKeyboard() {
    var vv = window.visualViewport;
    if (vv && typeof vv.addEventListener === 'function') {
      vv.addEventListener('resize', function () {
        var open = vv.height < window.innerHeight - 100;
        setTabBarKeyboardHidden(open);
      });
    }
    document.addEventListener('focusin', function (e) {
      var t = e.target;
      if (t && t.id === 'send_textarea') {
        setTabBarKeyboardHidden(true);
      }
    });
    document.addEventListener('focusout', function (e) {
      var t = e.target;
      if (t && t.id === 'send_textarea') {
        /* Focus moving straight to another input keeps the keyboard open;
           only unhide when focus really leaves text input. */
        var nt = e.relatedTarget;
        if (nt && (nt.tagName === 'TEXTAREA' || nt.tagName === 'INPUT')) return;
        /* Tapping send blurs the textarea while the keyboard is still
           animating down: only unhide once visualViewport says it closed
           (its resize handler unhides then); no viewport API -> unhide now. */
        var vv = window.visualViewport;
        if (vv && vv.height < window.innerHeight - 100) return;
        setTabBarKeyboardHidden(false);
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* New-message animation (M7, design 03 §4.3). Seen-set keyed by      */
  /* .mes attribute mesid — NOT id, NOT data-mesid. Virtualization is   */
  /* OFF by default, but .mes nodes ARE rebuilt on message delete, so    */
  /* the seen-set still applies. Batch > 3 skips, off-screen skips,     */
  /* initial-load skips; animationend + timeout cleanup.                 */
  /* ------------------------------------------------------------------ */

  function mesIdOf(node) {
    try {
      return node.getAttribute('mesid');
    } catch (e) {
      return null;
    }
  }

  function rememberMesId(id) {
    if (id === null || id === undefined || id === '') return;
    if (!seenMesIds.has(id)) {
      seenMesIds.add(id);
      seenOrder.push(id);
      while (seenOrder.length > SEEN_CAP) {
        var oldest = seenOrder.shift();
        seenMesIds.delete(oldest);
      }
    }
  }

  function seedSeenSet(chat) {
    $$('.mes[mesid]', chat).forEach(function (mes) {
      rememberMesId(mesIdOf(mes));
    });
  }

  function isOffScreen(node, chat) {
    try {
      var r = node.getBoundingClientRect();
      var c = chat.getBoundingClientRect();
      return r.bottom < c.top || r.top > c.bottom;
    } catch (e) {
      return false;
    }
  }

  function animateNewMessage(mes) {
    if (!settings.animations) return;
    mes.classList.add('muse-new');
    var cleaned = false;
    var cleanup = function () {
      if (cleaned) return;
      cleaned = true;
      mes.classList.remove('muse-new');
    };
    mes.addEventListener('animationend', cleanup, { once: true });
    setTimeout(cleanup, MESSAGE_ANIM_MS + 100);
  }

  function handleAddedMessages(nodes, chat) {
    var fresh = [];
    nodes.forEach(function (node) {
      if (!node || node.nodeType !== 1) return;
      var candidates = [];
      if (node.classList && node.classList.contains('mes')) candidates.push(node);
      if (typeof node.querySelectorAll === 'function') {
        candidates = candidates.concat($$('.mes', node));
      }
      candidates.forEach(function (mes) {
        var id = mesIdOf(mes);
        if (id === null || id === '') return;
        if (seenMesIds.has(id)) return;
        rememberMesId(id);
        fresh.push(mes);
      });
    });
    if (!fresh.length) return;
    if (fresh.length > BATCH_SKIP) return;
    fresh.forEach(function (mes) {
      if (isOffScreen(mes, chat)) return;
      animateNewMessage(mes);
    });
  }

  function watchChat() {
    var chat = $('#chat');
    if (!chat) {
      logWarn('#chat not found; new-message animation disabled');
      return;
    }
    /* Initial load: everything already here is history, never animate. */
    seedSeenSet(chat);
    if (typeof MutationObserver === 'undefined') {
      logWarn('MutationObserver unavailable; new-message animation disabled');
      return;
    }
    if (chatObserver) chatObserver.disconnect();
    chatObserver = new MutationObserver(function (mutations) {
      var added = [];
      mutations.forEach(function (m) {
        if (m.type !== 'childList' || !m.addedNodes) return;
        for (var i = 0; i < m.addedNodes.length; i++) {
          added.push(m.addedNodes[i]);
        }
      });
      if (added.length) handleAddedMessages(added, chat);
    });
    chatObserver.observe(chat, { childList: true, subtree: true });
  }

  /* ------------------------------------------------------------------ */
  /* Slash command /muse-theme                                          */
  /* ------------------------------------------------------------------ */

  function registerSlashCommand() {
    var register = null;
    try {
      if (typeof registerSlashCommand === 'function') register = registerSlashCommand;
      else if (typeof window.registerSlashCommand === 'function') register = window.registerSlashCommand;
    } catch (e) {
      register = null;
    }
    if (!register) {
      logWarn('registerSlashCommand unavailable; /muse-theme command not registered (settings still open from the sidebar)');
      return;
    }
    try {
      register('muse-theme', function (args) {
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
        } else if (parts[0] === 'tabbar' && (parts[1] === 'show' || parts[1] === 'hide')) {
          settings.tabBar = parts[1] === 'show';
          saveSettings();
          showToast(settings.tabBar ? '标签栏已显示' : '标签栏已隐藏');
        } else {
          openSettingsPanel();
        }
      }, [], 'Muse 主题设置：/muse-theme 打开设置；animations on|off；radius 16|20|24；tabbar show|hide');
      logInfo('/muse-theme command registered');
    } catch (e) {
      logWarn('registerSlashCommand threw; /muse-theme command not registered');
    }
  }

  /* ------------------------------------------------------------------ */
  /* Boot. APP_READY via eventSource (auto-fire covers late loaders);   */
  /* settings init after EXTENSION_SETTINGS_LOADED when available.       */
  /* Host nodes may appear late, so boot retries the node-dependent      */
  /* wiring a few times instead of assuming first-paint presence.        */
  /* ------------------------------------------------------------------ */

  function buildStaticChrome() {
    var toast = document.createElement('div');
    toast.id = 'muse-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
    buildSidebar();
    buildTabBar();
    buildHamburger();
    buildSettingsPanel();
  }

  function wireHostNodes() {
    watchTopBar();
    decideComposerOffset();
    watchComposer();
    watchStopButton();
    watchChat();
    watchDrawers();
    updateSendVisibility();
    updateActiveStates();
  }

  function boot() {
    if (booted) return;
    booted = true;
    if (!document.body) {
      booted = false;
      setTimeout(boot, 100);
      return;
    }
    loadSettings(function () {
      buildStaticChrome();
      wireHostNodes();
      watchKeyboard();
      registerSlashCommand();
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
      logInfo('Muse Theme v2.0.0 active (light mode only)');
    });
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

  try {
    window.__museThemeTeardown = teardown;
  } catch (e) {
    /* host window not writable; reload still restores original */
  }

  bootWhenReady();
})();
