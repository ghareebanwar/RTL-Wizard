# Changelog

All notable changes to RTL Wizard are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

---

## [3.1.0] - 2026-08-20

### Fixed
- The page's right-click context menu (RTL Wizard → RTL/LTR/AUTO/OFF) no longer
  fails silently on first use — it now calls into the page directly instead of
  depending on settings-panel buttons that only existed once the panel had
  been opened at least once.
- All settings (excluded sites, appearance, stats, history) now live in
  `chrome.storage.local` instead of per-site `localStorage`. Previously every
  site had its own isolated copy, so an excluded site added while browsing
  one domain never actually applied to that domain, and stats/history were
  fragmented per site instead of unified. Existing data is migrated
  automatically, once, the first time the updated extension runs.
- `Ctrl+Shift+<key>` no longer blocks unrelated shortcuts (DevTools, reopen
  closed tab, site/browser shortcuts) on every page — `preventDefault()` now
  only fires for the extension's own bound keys (R, 1–4).
- `chrome.contextMenus.create` is now preceded by `removeAll()` on install/
  update, preventing a "duplicate id" failure that could silently break the
  context menu after an extension update.
- RTL mode no longer forces every `<a href>` to LTR/left-aligned text —
  Arabic-text navigation links now render correctly; code/editor/artifact
  links are still protected from flipping.

### Added
- Toolbar icon now cycles the direction mode (previously did nothing when
  clicked — no `action` was registered at all).
- "Show floating icon" setting to hide the on-page pill widget. Hidden by
  default. Core RTL/LTR functionality and the settings panel remain fully
  reachable via the toolbar icon and a new "⚙ Settings" entry in the page's
  right-click menu, even with the pill hidden.
- Arabic UI language option for the settings panel (EN / عربي toggle in the
  panel header) — translates tabs, section titles, labels, and buttons, and
  switches the panel to `dir="rtl"`. Direction-mode codes (OFF/RTL/LTR/AUTO)
  and the "RTL Wizard" name stay as-is in both languages.

### Removed
- All references to the developer's employer name from source comments and
  the settings panel footer.

---

## [3.0.0] - 2026-05-10

### Added
- Context menu on right-click anywhere on the page
- Excluded sites blacklist (disable extension per domain)
- Quick Themes: Arabic 🌙, English 🌐, Mixed 🔀
- Import / Export settings as JSON
- Focus Mode (dims non-content elements)
- Developer Mode with detailed console logging
- Switch History log (last 50 entries)
- Toast notifications on every mode switch
- Keyboard shortcuts: `Ctrl+Shift+1` → OFF, `2` → RTL, `3` → LTR, `4` → AUTO
- Auto page language detection via `lang` and `dir` HTML attributes
- Firefox / Edge compatible browser API

### Improved
- Tabbed settings panel with dark theme
- AUTO mode now uses `MutationObserver` for dynamic content
- Broader RTL script coverage (11 scripts, 200+ languages)

---

## [1.0.0] - 2026-05-09

### Added
- Initial release
- 4 direction modes: OFF, RTL, LTR, AUTO
- Floating pill button with left-click cycling
- Per-site mode memory using `localStorage`
- Customizable button: position, size, color
- Sound feedback on mode switch
- Night mode (auto-activates after 18:00)
- Usage statistics (switches per mode)
- `Ctrl+Shift+R` keyboard shortcut
- Smart LTR exceptions: code blocks, links, inputs, dates
