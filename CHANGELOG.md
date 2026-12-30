# Changelog

All notable changes to RTL Wizard are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

---

## [3.2.1] - 2026-12-31

### Added
- Privacy policy for Microsoft Edge ([PRIVACY-EDGE.md](PRIVACY-EDGE.md)). The settings
  panel links to the policy that matches the browser it is running in.

### Changed
- One package is now used for both the Chrome Web Store and Microsoft Edge Add-ons.
- The manifest no longer sets `homepage_url`.

### Removed
- `Ctrl+Shift+R` shortcut. It blocked the browser's own full reload. Use the toolbar
  icon to go through the modes, or `Ctrl+Shift+1`–`4` to choose one.

---

## [3.2.0] - 2026-12-30

### Added
- Privacy policy ([PRIVACY.md](PRIVACY.md)) describing what is stored on the device,
  linked from the settings panel.
- Typing direction detection in rich text editors, such as chat message boxes
  (tested with ProseMirror, Lexical, and Quill). In AUTO mode it works there even
  when "Auto-detect language while typing" is off. Code editors are ignored.

### Fixed
- AUTO mode no longer edits paragraphs inside rich text editors. ProseMirror
  editors undid each edit, causing an endless re-render several times a second.
- An invisible marker character (U+FEFF) no longer counts as Arabic text.
- AUTO mode only touches elements whose direction is actually wrong. Centered
  headings stay centered, right-aligned number columns stay in place, and
  menus without bullets no longer get extra padding that pushed items out.
- RTL mode no longer forces text fields to left-to-right, so Arabic placeholders
  show correctly. Email, password, URL, phone, and number fields stay LTR.
- The settings panel moves aside when the floating icon appears, moves, or is
  resized, instead of being partly covered by it.
- Dim text in the settings panel now has readable contrast.
- `Ctrl+Shift+1`–`4` shortcuts now work on layouts such as US and German. They are
  matched by key code, since Shift turns the digit keys into symbols in `e.key`.
- The floating icon's color setting now takes effect. The icon uses the chosen
  color instead of the mode color (the mode is still shown in its label).
- Changing the icon's position, size, or color, applying a theme, or importing
  settings now updates the icon immediately instead of after a page reload.
- OFF mode no longer strips the page's own `dir` attributes (for example,
  `dir="rtl"` on `<html>`). AUTO mode now restores the page's original values
  when it is left.
- Reading legacy `localStorage` no longer aborts startup on pages where storage
  access throws.
- Documentation: README.md no longer says that links stay LTR or that the toolbar
  icon opens the settings, and CONTRIBUTING.md has correct reload and RTL script
  instructions. The "200+ languages" claim is replaced by the 11 supported scripts.
- Typing auto-detection counted RTL characters incorrectly (a non-global regex
  returned at most one match), so mixed Arabic/English text could switch to LTR.
- LTR mode no longer overrides the settings panel's own direction, so the Arabic
  panel stays right-to-left.
- The polling timer stops once the extension is reloaded or updated, instead of
  throwing an error every 700 ms on the old page.
- Night mode now actually darkens the icon between 18:00 and 06:00, without
  overwriting the chosen color.
- The settings panel's document click listener is removed when the panel is
  rebuilt for a language change, so listeners no longer accumulate.
- Stats and history are read from the shared store before each write, so
  changes made in another tab are no longer overwritten.
- Stats updates no longer produce `NaN` when stored stats lack a key such as `off`.
- Excluded sites are matched by hostname without scheme, path, or leading `www.`,
  so entries like `https://www.github.com` now work.
- Excluding a site, or removing it from the list, takes effect immediately in
  all open tabs. The settings panel stays reachable on excluded sites, so an
  exclusion can be undone from the site itself.
- The settings panel's tabs, mode buttons, themes, and site "Remove" buttons
  did nothing when clicked, because inline handlers run in the page's context.
- The panel no longer closes itself when switching its language or removing an
  excluded site, and its header is no longer cut off on short windows.
- Importing settings now restores all exported options (sound, auto-detection,
  night, focus, and developer mode, icon visibility), not just appearance.
- AUTO mode no longer removes the left padding of left-to-right lists, which
  pushed their bullets out of view.
- Adlam, Hanifi Rohingya, Mende Kikakui, and Yezidi text is now detected.
- The per-site mode saved by v3.0 is now migrated on every site, not only on the
  first one visited after the update.
- The toolbar icon and context menu no longer log errors on browser pages.
- Focus mode no longer dims the main content when it is nested inside other
  elements, and leaves pages without a main content area unchanged.

### Changed
- AUTO mode no longer turns a whole paragraph right-to-left because of a single
  Arabic letter. A paragraph is RTL if it starts with an RTL letter or if at least
  30% of its letters are RTL, so English text quoting Arabic words stays readable.
- Auto-detection while typing now sets the direction of the field being typed in,
  instead of switching the whole page's mode. Email, password, URL, phone,
  and number fields are ignored.

### Removed
- Site names from the switch history, including entries already stored. The history
  now keeps only the time and the modes.
- "Auto-detect page language" no longer saves a mode for every right-to-left site
  visited. The page is detected again on each visit.
- Settings that v3.0 left in the storage of visited sites, on the next visit.
- The `activeTab` permission. It was redundant next to the existing host permission.
- The Firefox compatibility claim in the documentation. The manifest relies on
  `background.service_worker`, and the extension was never tested in Firefox.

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
- Edge compatible browser API

### Improved
- Tabbed settings panel with dark theme
- AUTO mode now uses `MutationObserver` for dynamic content
- Broader RTL script coverage (11 scripts)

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
