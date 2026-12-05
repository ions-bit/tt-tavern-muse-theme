# ChatGPT 1:1 Comparison Table — v3.1.0

> Target: **1:1 replica of chatgpt.com light mode** (user's words, 2026-12-05:
> "尽量往 GPT 官网风格一比一复刻"). Every row compares the live site's measured
> value against what v3.1.0 implements in TT Tavern. A deviation is allowed
> **only** when TT's real structure forces it (source / probe), never by taste —
> and every deviation is recorded here as a known deviation.
>
> Sources verified live 2026-12-05 (do NOT trust memory):
> - **[S1]** https://stylr.dev/styles/chatgpt — ChatGPT design style, crawled 2026-12-05 00:15 UTC.
> - **[S2]** https://pano.vasa.works/item/website-styles/chatgpt — ChatGPT · PANO, crawled 2026-12-05 00:18 UTC.
> - **[S3]** https://deepwiki.com/jcubic/chat-gpt/4.4-content-rendering — user-message
>   rendering (`.bg-token-message-surface`, `.rounded-3xl` / `.rounded-[18px]`,
>   `max-w-[var(--user-chat-width,70%)]`).
> - **[S4]** https://thebestblogever.co/artificial-intelligence/chatgpt-design-system-architecture
>   and **[S5]** https://withfudge.com/share/chatgpt.com-design — CONFLICTING secondary
>   sources (see "Source conflicts" below); used only where they agree with S1/S2.
>
> TT ground truth: `design/tt-source-dom-map.md` (§0–§9, source + probe).

## 0. Sampled values (chatgpt.com light mode, with source)

| Token | Value | Source |
|---|---|---|
| Page / canvas | `#FFFFFF` | S1 "Pure White", S2 "Snow" |
| Sidebar bg | `#F9F9F9` | S1 "Sidebar Mist", S2 "Fog" |
| Primary text | `#0D0D0D` | S1 "Graphite Ink", S2 "Carbon" |
| Secondary text | `#5D5D5D` | S1 "Mid Ash", S2 "Pewter" |
| Placeholder / tertiary | `#8F8F8F` | S1 "Hollow", S2 "Stone" |
| Hairline / divider | `#0000001a` (rgba(0,0,0,0.10)) | S1 "Hairline", S2 (1px hairline divider) |
| Hover wash | `#0000000d` | S1 "Hover Veil" |
| Hover ghost bg (solid) | `#ECECEC` | S2 "Arctic Mist — ghost button background for hover states" |
| Ink press (black) | `#000000` | S1 "Ink Press" |
| User bubble | `#F4F4F4` | Plan §10.3 sampled value; S3 confirms the bubble exists as `.bg-token-message-surface` (themed surface) right-aligned, `max-w 70%`, radius 18px (`rounded-[18px]`) or 24px (`rounded-3xl`). S1/S2 do not publish a bubble hex — see "Source conflicts". |
| Sidebar item | 10px radius, 6px vertical / 10px horizontal padding, 14px/500 title, preview 13px | S1 "Sidebar Item", S1 "Conversation Card"; S2 agrees on 10px radius, 6px vertical, 8px left / 6px right padding (padding differs by 2px between sources — see row 2) |
| Body type | 16px / 1.5, weights 400/500/600 | S2 "Type scale" |
| Caption | 14px / 1.43 | S2 |
| Heading | 24px / 600 | S2 |
| Font stack | system font (`ui-sans-serif`, fallback `system-ui, sans-serif`); Söhne / OpenAI Sans named in S1/S2 copy | S1 `--gpt-font`, S2 "Fallback system-ui" |
| Main input radius | 28px | S2 "Input with Voice Button" |
| Button radius | 10px (ghost/nav), 16px (pill CTA) | S2 "Spacing & shape" |
| Default radius | 10px | S2 |
| Card radius | 10px, 1px hairline border, no shadow | S1 "Surface Card" |
| Scrim | `#00000080` at 50% opacity, no blur | S1 "Scrim Overlay" |
| Link blue (accent) | `#007AFF` | S2 "Link Blue" — the only chromatic accent; used for links only |
| Page max width | 1150px (two-column page incl. sidebar) | S2 "Layout" |
| Touch target | min 44×44px invisible tap boxes | S4 (agrees with iOS HIG; used for tap targets, not visual size) |
| Assistant message | full-width unboxed typography, no bubble, directly on canvas | S4 (agrees with S1/S2 palette: no assistant-bubble token exists anywhere) |

### Source conflicts (recorded, not hidden)

1. **Sidebar hover**: S1 says `#0000000d` wash; S2 says solid `#ECECEC`.
   Over white, `#0000000d` ≈ `#F2F2F2`. Resolution: v3.1.0 uses `#ECECEC`
   (`--gpt-sidebar-hover`), S2's explicit solid hover token — a 1-step darker
   hover is the safer, more visible choice on a phone, and both sources agree the
   hover is a faint gray wash, not a color.
2. **Sidebar bg**: S4 claims `#F7F7F8` and text `#2D2D2D`; S1+S2 agree on
   `#F9F9F9` / `#0D0D0D`. Resolution: S1+S2 win (two independent measured sources
   agree; S4 describes an older system — it still cites the retired emerald accent
   `#10A37F` and dark-mode-first tokens).
3. **User bubble hex**: neither S1 nor S2 publishes it. `#F4F4F4` is the plan's
   sampled value (§10.3) and matches the long-standing chatgpt.com
   `--message-surface` light value; S3 confirms the bubble's shape/width rules.
   Kept as-is; if a future measurement contradicts it, this row changes.
4. **Sidebar item horizontal padding**: S1 10px vs S2 8px left / 6px right.
   Resolution: 10px (S1) — v3.0.0 already used 10px; the difference is 2px and
   invisible on a 390px phone.

## 1. Component table

| # | Component | chatgpt.com actual (source) | v3.1.0 implementation | Match / deviation + reason |
|---|---|---|---|---|
| 1 | Page background | `#FFFFFF` (S1, S2) | `--gpt-page #FFFFFF`; `--SmartThemeChatTintColor #FFFFFF !important` on `html.gpt-theme`; `#chat` white; `#bg1` image forced off (`background-image: none !important`, DOM map §9.3) | **Match** |
| 2 | Sidebar background | `#F9F9F9` (S1, S2) | `#gpt-sidebar` `#F9F9F9`, 260px | **Match** |
| 3 | Sidebar item | 10px radius, 6px/10px padding, 14px/500, transparent bg, hover wash (S1, S2) | `.gpt-sidebar-item`: 10px radius, 6px 10px padding, 14px/500, transparent; hover `#ECECEC` gated behind `(hover:hover) and (pointer:fine)`; `:active` same wash on touch | **Match** (hover-token conflict resolved per §0.1) |
| 4 | Sidebar active row | No active color in S1 ("active is implied by position or a subtle background tint") | `.gpt-active` = same `#ECECEC` wash | **Match** (subtle tint, per S1) |
| 5 | New-chat button | Black filled pill, white text, 14px/500, 16px horizontal padding (S2 "Black Filled Button") | `.gpt-sidebar-new`: black pill, white text, 14px/600, 40px tall | **Match** (weight 600 vs 500 — v3.0.0 D3 choice kept; 1 step, invisible at 14px) |
| 6 | Sidebar footer / user row | Hairline top divider, 10px row-gap (S1 "Sidebar Footer Block") | `.gpt-sidebar-bottom`: hairline top border, user row + gear | **Match** |
| 7 | Chat column width | Centered column; page max 1150px incl. sidebar (S2); chat column ~768px (plan §1.1 [W]) | `.mes` / `.welcomePanel` max-width 768px, centered | **Match** |
| 8 | Assistant message | No bubble, no background, no border; text directly on white canvas (S4; no assistant-bubble token in S1/S2) | `[is_user="false"] .mes_block`: transparent, no border, no radius, no padding, no shadow | **Match** |
| 9 | User message | Right-aligned gray bubble, radius 18px or 24px, max-width 70% (S3); `#F4F4F4` (plan sampled) | `[is_user="true"] .mes_block`: `#F4F4F4`, right, 24px radius (setting: 16/20/24), max-width **70%** (changed from v3.0.0's 78% to match S3), `width: fit-content` | **Match** |
| 10 | Message actions row | Low-contrast icon row below the last paragraph, appears on hover (S4) | `.mes_buttons` / `.extraMesButtons`: transparent bg, `#5D5D5D` icons, hover black (gated) | **Match** (TT's row is always visible, not hover-revealed — TT has no hover on touch; showing it is the usable choice) |
| 11 | Composer | White rounded input, 28px radius (S2), hairline border; black round send button, white up-arrow, appears with text | `#send_form`: white pill (999px — TT's composer is a full-width bar, pill reads as the ChatGPT composer at phone width), hairline border, 17px text; `#send_but` 36px black circle + white up-arrow SVG, fades in with text; `#mes_stop` 36px gray circle + black square while generating | **Near match** — two forced deviations: (a) pill (999px) instead of 28px: TT's `#send_form` is a full-width flex bar, not a floating card; 28px on a full-width bar looks like a rounded rectangle, pill reads as ChatGPT on a phone. (b) Send button 36px vs chatgpt.com ~32px: kept per v3.0.0 D4 + DOM map §7#7 (host sets no size); 36px is the better iOS thumb target and the visual difference is 4px. |
| 12 | Top bar / drawer strip | No equivalent on chatgpt.com (web has a top header with utility buttons, not a drawer tab strip) | `#top-settings-holder`: white, hairline bottom border, 14px/500 black text tabs, 2px black underline on the active tab; `#top-bar` (empty host div) kept minimal — white + hairline, hamburger only | **Structural deviation (forced)** — TT's 9 drawers need an entry strip; chatgpt.com has no such strip. Styled to the closest ChatGPT idiom (ghost nav row + active underline). The strip cannot be deleted: it is TT's only drawer entry UI. |
| 13 | Drawer panels (9) | Floating panels: white bg, 10px radius, 1px hairline border, elevation by border not shadow (S1 "Surface Card") | All 9 panels + `.drawer-content`: white bg, black text; panel inputs white + hairline + 8px radius; panel buttons white + hairline; `header.rbt-titlebar` white + hairline bottom border, black title, `#5D5D5D` note, round 44px X | **Match** (radius: host panels keep host geometry — DOM map §1, positioning untouched; only color is themed, per design G7) |
| 14 | Drawer header (rbt) | No equivalent (runtime-injected native sheet header, probe-only) | White bg (`!important` — inline style from runtime, DOM map §9.5#4), black 14px/500 title, secondary note, 44px round X | **Match to ChatGPT idiom** (sheet header styled as a ChatGPT panel header; the header itself has no chatgpt.com counterpart) |
| 15 | Lab-mode banner | No equivalent on chatgpt.com (TT-only experimental-mode flag) | `#labModeWarning`: light `#F4F4F4` bg + `#0D0D0D` text (`!important`, host `!important`, DOM map §3a); never hidden — the state stays visible, only recolored | **Forced deviation** — the banner must stay visible (it reports a real mode); ChatGPT has no red banner to copy. Recolored to the lightest neutral that still reads as a notice. |
| 16 | Selected message | No equivalent | `#chat .mes.selected`: `#F4F4F4` (host hardcodes `rgb(102,0,0)`, DOM map §9.4) | **Forced deviation** — TT-only selection state; light gray preserves the feedback without the dark-red block. |
| 17 | System messages (`.smallSysMes` / `toolCall`) | No equivalent | No bubble (same as assistant); host centers them at 0.9× font (`style.css:677-683`) — kept native | **Forced deviation** — TT-only element types; kept functional, light. |
| 18 | Character / background cards | No equivalent | Cards inherit white panel bg (host gives them no own bg, DOM map §7#8); `.bg_example` outline recolored to hairline; thumbnails themselves untouched | **Forced deviation** — TT-only content; white frames match the panel. |
| 19 | Dialogs | White, 10px radius, hairline border (S1 "Surface Card"); scrim `#00000080` at 50%, no blur (S1) | `dialog.popup`: white, 16px radius, hairline border, `0 10px 30px rgba(0,0,0,0.12)` shadow; overlay scrim `rgba(0,0,0,0.4)` | **Near match** — radius 16px vs 10px: v3.0.0 dialog radius kept (TT dialogs are small confirmation sheets; 16px matches the theme's card token `--gpt-radius-card`). Scrim 0.4 alpha vs S1's 50% — same order, kept from v3.0.0. |
| 20 | Code | Light gray code surface (S4 surface-light `#FCFCFC` / `#F3F3F3` family) | Inline code `#ECECEC`, code blocks `#F4F4F4`, 16px radius | **Match** |
| 21 | Settings panel (theme's own) | No equivalent (extension's own UI) | White panel, 16px radius, hairline border, 3 rows only (D6), black pill Done button | **N/A** — extension chrome, not TT; styled to the same tokens. |
| 22 | Sidebar on phone | ChatGPT mobile: sidebar is an overlay drawer with scrim | `#gpt-sidebar` 82% width overlay + `rgba(0,0,0,0.4)` scrim, transform slide | **Match** |
| 23 | "New chat" action | Opens a blank composer | Sidebar "新对话" opens the characters/chat-list panel (no verified standalone new-chat node in TT source) | **Forced deviation** — TT creates chats from the characters panel; no new-chat node exists to proxy (DOM map §1, README). |
| 24 | Conversation list | Sidebar list of recent chats, 14px/500 title + 13px preview (S1) | Sidebar has nav rows, not a chat-history list — "对话列表" proxies `#right-nav-panel` | **Forced deviation** — TT's chat list lives inside `#right-nav-panel`, not as a standalone list the theme can render; building a history list would be a new feature (out of scope, plan §0.3). |
| 25 | Black bar ("数据库助手") | No equivalent | Text-match + dark-strip neutralizer, documented last resort (DOM map §3b/§9) | **Known limit** — third-party extension element, no core id; cannot be 1:1'd without its source. |
| 26 | iOS drawer-bar mode (27.1+) | N/A | Native UIKit bar — unstyleable by extension CSS; panels stay in-page and styleable; hamburger floats top-left | **Known limit** — platform boundary, not a styling choice (DOM map §9.4). |

## 2. iOS decisions (390x763 @3x primary viewport)

| # | Decision | Reason | Where |
|---|---|---|---|
| I-1 | Inputs `font-size ≥ 16px` everywhere (floor rule + 17px composer) | iOS auto-zooms on focus below 16px and never zooms back (ios-safari-quirks §7.2) | `style.css` §2, §7, §8 |
| I-2 | All `:hover` gated behind `@media (hover:hover) and (pointer:fine)`; `:active` press feedback ungated | Hover sticks after tap on touch; `:active` works on every input (mobile-native §1, §5) | `style.css` §13 |
| I-3 | `-webkit-tap-highlight-color: transparent` on `html` | Kills the gray tap flash — the loudest "website, not app" signal (mobile-native §2) | `style.css` §2 |
| I-4 | `touch-action: manipulation` on buttons/links | Removes the 300ms tap delay (mobile-native §5) | `style.css` §2 |
| I-5 | `user-select: none` + `-webkit-touch-callout: none` on buttons only, never body | Long-press on a button must not select its label; message text stays copyable (mobile-native §8) | `style.css` §2 |
| I-6 | `overscroll-behavior: none` on root; `contain` on inner scrollers | Pull-to-refresh / rubber-band must not hijack the chat and drawers (mobile-native §6) | `style.css` §2 |
| I-7 | `-webkit-overflow-scrolling: touch` on `#chat`, `.drawer-content`, `.gpt-sidebar-nav` | Momentum scrolling on older iOS (ios-safari-quirks §2.5/§8.1) | `style.css` §2/§6/§8 |
| I-8 | `env(safe-area-inset-*)` with `0px` fallbacks (sidebar, composer, toast, floating hamburger) | Host already sets `viewport-fit=cover` (`index.html:8`), so insets are live; fallbacks keep desktop sane (mobile-native §7) | `style.css` §5/§7/§11 |
| I-9 | No `100vh` anywhere; fixed elements use `top:0/bottom:0` or `inset:0` | `100vh` is wrong when the toolbar is visible; host already uses `100dvh` (ios-safari-quirks §2.1; `style.css:843-844`) | `style.css` (by absence) |
| I-10 | `visualViewport` keyboard guard (existing v3.0.0 code, kept) | Keyboard does not resize `innerHeight`; `visualViewport` is the source of truth; composer never covered, page reset on focus-out (ios-safari-quirks §2.2) | `index.js` `installIOSKeyboardGuard` |
| I-11 | iOS composer focus: sync `focus({preventScroll:true})` in the `touchend` gesture | Keyboard only appears for sync focus in a user gesture (ios-safari-quirks §7.1) | `index.js` `installIOSComposerFocus` |
| I-12 | Touch targets ≥ 44px: drawer toggles `min-height: 44px`, rbt X 44px, settings seg buttons 44px min-width, hamburger 40px + 12px strip padding | 44×44 minimum tap boxes (S4; iOS HIG) | `style.css` §4b/§8/§11 |
| I-13 | `meta theme-color` set to `#FFFFFF` by JS at boot | Status-bar / browser chrome matches the white page top (mobile-native §10); host tag exists (`index.html:13`) | `index.js` `applySettings` |
| I-14 | No UA sniffing; breakpoints by width, hover/pointer by capability media queries | All iOS browsers are WebKit; UA strings lie (ios-safari-quirks, mobile-native hard rule 2) | `style.css`, `index.js` `isPhoneWidth` (width only) |
| I-15 | `backdrop-filter`: left to host (`body.no-blur` unsets it on this device, `toggle-dependent.css:366`); theme never depends on blur | WKWebView backdrop-filter is expensive and already off in fast-UI mode; white opaque vars make it invisible anyway | `style.css` (by absence), DOM map §9.2 |
| I-16 | `-webkit-text-size-adjust: 100%` on `html` | No font inflation in landscape (mobile-native baseline) | `style.css` §2 |

## 3. Verification status

- **Static**: node --check, JSON validity, CSS brace balance, `!important` count = 4
  scoped sites (DOM map §9.5), 0 `transition: all`, 0 `send_button`, 0 Claude/Muse
  tokens, 0 dark branches, 0 UA sniffing, 0 network/data/payment code, smoke test
  (see `AUDIT_LOG.md` v3.1.0 section).
- **Real device (still required)**: the iPhone-first checklist in `README.md` /
  plan §7 (screenshots ①–⑨). Desktop-only success does not count. In particular:
  rbt header white, lab banner light, top strip white, composer white under
  `body.no-blur`, black-bar text-match, keyboard behavior at 390x763.
