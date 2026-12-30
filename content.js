// RTL Wizard Extension v3.2
// Developed by: Ghareeb Aleleiwi
// May 2026
//
// Supported RTL Scripts & Languages:
// ┌──────────────────┬────────────────────────────────────────────────────┐
// │ Script           │ Languages                                          │
// ├──────────────────┼────────────────────────────────────────────────────┤
// │ Arabic           │ Arabic, Urdu, Persian/Farsi, Pashto,               │
// │                  │ Kurdish (Sorani), Sindhi, Uyghur,                  │
// │                  │ Punjabi (Shahmukhi), Balochi, Kashmiri,            │
// │                  │ Mazanderani, Gilaki, Azerbaijani (Arabic)          │
// │ Hebrew           │ Hebrew, Yiddish, Ladino                            │
// │ Syriac           │ Syriac, Assyrian, Aramaic, Turoyo                  │
// │ Thaana           │ Dhivehi (Maldives)                                 │
// │ NKo              │ Manding, Bambara, Dyula (West Africa)              │
// │ Samaritan        │ Samaritan Hebrew, Samaritan Aramaic                │
// │ Mandaic          │ Mandaic, Neo-Mandaic                               │
// │ Adlam            │ Fula / Fulani (West & Central Africa)              │
// │ Hanifi Rohingya  │ Rohingya (Myanmar / Bangladesh)                    │
// │ Mende Kikakui    │ Mende (Sierra Leone)                               │
// │ Yezidi           │ Yazidi Kurdish                                     │
// └──────────────────┴────────────────────────────────────────────────────┘

(function () {
    'use strict';

    // ══════════════════════════════════════════════════════════════════
    // RTL UNICODE RANGES — All modern RTL scripts
    // ══════════════════════════════════════════════════════════════════
    const RTL_REGEX = /[\u0590-\u05FF\u0600-\u06FF\u0700-\u074F\u0750-\u077F\u0780-\u07BF\u07C0-\u07FF\u0800-\u083F\u0840-\u085F\u0860-\u086F\u0870-\u089F\u08A0-\u08FF\uFB1D-\uFB4F\uFB50-\uFDFF\uFE70-\uFEFC\u{10D00}-\u{10D3F}\u{10E80}-\u{10EBF}\u{1E800}-\u{1E8DF}\u{1E900}-\u{1E95F}]/u;

    // Global copy for counting: String.match without /g returns at most one hit.
    const RTL_REGEX_G = new RegExp(RTL_REGEX.source, 'gu');

    const SCRIPT_NAMES = {
        arabic:    'Arabic / عربي',
        hebrew:    'Hebrew / עברית',
        syriac:    'Syriac / ܣܘܪܝܬ',
        thaana:    'Thaana / ދިވެހި',
        nko:       "N'Ko / ߒߞߏ",
        samaritan: 'Samaritan',
        mandaic:   'Mandaic',
        adlam:     'Adlam / 𞤀𞤣𞤤𞤢𞤥',
        rohingya:  'Rohingya',
        mende:     'Mende Kikakui',
        yezidi:    'Yezidi',
    };

    // Direction of a paragraph: RTL if it starts with an RTL letter, or if at
    // least 30% of its letters are RTL. So Arabic text full of English terms
    // stays RTL, and English text quoting an Arabic word stays LTR. Returns
    // null for numbers and symbols alone, which have no direction of their own.
    function detectTextDir(text) {
        const letters = text.slice(0, 5000).match(/\p{L}/gu);
        if (!letters) return null;
        const rtlCount = letters.filter(c => RTL_REGEX.test(c)).length;
        return RTL_REGEX.test(letters[0]) || rtlCount / letters.length >= 0.3 ? 'rtl' : 'ltr';
    }

    function detectScript(text) {
        if (/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFC]/.test(text)) return 'arabic';
        if (/[\u0590-\u05FF\uFB1D-\uFB4F]/.test(text)) return 'hebrew';
        if (/[\u0700-\u074F\u0860-\u086F]/.test(text)) return 'syriac';
        if (/[\u0780-\u07BF]/.test(text)) return 'thaana';
        if (/[\u07C0-\u07FF]/.test(text)) return 'nko';
        if (/[\u0800-\u083F]/.test(text)) return 'samaritan';
        if (/[\u0840-\u085F]/.test(text)) return 'mandaic';
        if (/[\u{1E900}-\u{1E95F}]/u.test(text)) return 'adlam';
        if (/[\u{10D00}-\u{10D3F}]/u.test(text)) return 'rohingya';
        if (/[\u{1E800}-\u{1E8DF}]/u.test(text)) return 'mende';
        if (/[\u{10E80}-\u{10EBF}]/u.test(text)) return 'yezidi';
        return null;
    }

    // ══════════════════════════════════════════════════════════════════
    // CONSTANTS
    // ══════════════════════════════════════════════════════════════════
    const MODES       = ['OFF', 'RTL', 'LTR', 'AUTO'];
    const MODE_COLORS = { OFF: '#555566', RTL: '#16a085', LTR: '#2980b9', AUTO: '#8e44ad' };
    const POSITIONS   = {
        top_left:     { top: '20px',   left: '20px',  right: 'auto', bottom: 'auto' },
        top_right:    { top: '20px',   right: '20px', left: 'auto',  bottom: 'auto' },
        bottom_left:  { bottom: '90px',left: '20px',  right: 'auto', top: 'auto'    },
        bottom_right: { bottom: '90px',right: '20px', left: 'auto',  top: 'auto'    },
    };
    const THEMES = {
        arabic:  { mode: 'RTL',  color: '#16a085', position: 'bottom_right' },
        english: { mode: 'LTR',  color: '#2980b9', position: 'bottom_left'  },
        mixed:   { mode: 'AUTO', color: '#8e44ad', position: 'top_right'    },
    };
    const RTL_LANG_CODES = ['ar','fa','he','ur','ps','ku','sd','yi','ug','dv','ff','rhg'];
    // Each add-on store requires a policy written for its own browser, so the
    // panel links to the one that matches the browser it is running in.
    const PRIVACY_URL    = 'https://github.com/ghareebanwar/RTL-Wizard/blob/main/' +
        (/\bEdg(A|iOS)?\//.test(navigator.userAgent) ? 'PRIVACY-EDGE.md' : 'PRIVACY.md');
    const EXCLUDED_KEY   = 'rtlwiz_excluded';
    const hostname       = window.location.hostname;

    // ══════════════════════════════════════════════════════════════════
    // SETTINGS PANEL UI TRANSLATIONS (English / Arabic)
    // Mode codes (OFF/RTL/LTR/AUTO) and the "RTL Wizard" brand name stay
    // untranslated — they're used as technical labels throughout the pill
    // and panel alike.
    // ══════════════════════════════════════════════════════════════════
    const UI_STRINGS = {
        en: {
            subtitle: 'v3.2  ·  Ghareeb Aleleiwi',
            siteIsExcluded: 'This site is excluded',
            tabMain: 'Main', tabStyle: 'Style', tabSites: 'Sites', tabStats: 'Stats', tabHistory: 'History',
            directionMode: 'Direction Mode',
            quickThemes: 'Quick Themes',
            themeArabic: 'Arabic', themeEnglish: 'English', themeMixed: 'Mixed',
            options: 'Options',
            showIcon: 'Show floating icon',
            enableSound: 'Enable Sound',
            autoDetectTyping: 'Auto-detect language while typing',
            autoDetectPage: 'Auto-detect page language',
            nightMode: 'Night mode (18:00–06:00)',
            focusMode: 'Focus mode',
            devMode: 'Developer mode',
            importExport: 'Import / Export',
            export: '⬇ Export', import: '⬆ Import',
            position: 'Position',
            topLeft: 'Top Left', topRight: 'Top Right', bottomLeft: 'Bottom Left', bottomRight: 'Bottom Right',
            size: 'Size',
            color: 'Color',
            excludedSites: 'Excluded Sites',
            sitePlaceholder: 'e.g. github.com',
            add: 'Add',
            usageStats: 'Usage Statistics',
            total: 'Total',
            resetStats: 'Reset Stats',
            last50: 'Last 50 Switches',
            clearHistory: 'Clear History',
            close: 'Close',
            noHistory: 'No history yet.',
            noSites: 'No excluded sites.',
            remove: 'Remove',
            privacyNote: 'Your data stays on this device.', privacyLink: 'Privacy policy',
            pillTooltip: 'RTL Wizard  |  Left-click: toggle  |  Right-click: settings  |  Toolbar icon: cycle  |  Ctrl+Shift+1–4',
        },
        ar: {
            siteIsExcluded: 'هذا الموقع مستثنى',
            subtitle: 'الإصدار 3.2  ·  غريب العليوي',
            tabMain: 'الرئيسية', tabStyle: 'المظهر', tabSites: 'المواقع', tabStats: 'الإحصائيات', tabHistory: 'السجل',
            directionMode: 'وضع الاتجاه',
            quickThemes: 'ثيمات سريعة',
            themeArabic: 'عربي', themeEnglish: 'إنجليزي', themeMixed: 'مختلط',
            options: 'خيارات',
            showIcon: 'إظهار الأيقونة العائمة',
            enableSound: 'تفعيل الصوت',
            autoDetectTyping: 'كشف اللغة تلقائيًا أثناء الكتابة',
            autoDetectPage: 'كشف لغة الصفحة تلقائيًا',
            nightMode: 'الوضع الليلي (18:00–06:00)',
            focusMode: 'وضع التركيز',
            devMode: 'وضع المطوّر',
            importExport: 'استيراد / تصدير',
            export: '⬇ تصدير', import: '⬆ استيراد',
            position: 'الموضع',
            topLeft: 'أعلى اليسار', topRight: 'أعلى اليمين', bottomLeft: 'أسفل اليسار', bottomRight: 'أسفل اليمين',
            size: 'الحجم',
            color: 'اللون',
            excludedSites: 'المواقع المستثناة',
            sitePlaceholder: 'مثال: github.com',
            add: 'إضافة',
            usageStats: 'إحصائيات الاستخدام',
            total: 'الإجمالي',
            resetStats: 'إعادة تعيين الإحصائيات',
            last50: 'آخر 50 عملية تبديل',
            clearHistory: 'مسح السجل',
            close: 'إغلاق',
            noHistory: 'لا يوجد سجل بعد.',
            noSites: 'لا توجد مواقع مستثناة.',
            remove: 'إزالة',
            privacyNote: 'بياناتك تبقى على هذا الجهاز.', privacyLink: 'سياسة الخصوصية',
            pillTooltip: 'RTL Wizard  |  نقرة يسار: تبديل  |  نقرة يمين: الإعدادات  |  أيقونة الشريط: تبديل  |  Ctrl+Shift+1–4',
        },
    };

    // ══════════════════════════════════════════════════════════════════
    // STORAGE (chrome.storage.local — shared across every site, unlike
    // localStorage which is isolated per-origin. Per-site mode is still
    // stored under its own 'rtlwiz_mode_<hostname>' key, but that key now
    // lives in the same shared store instead of a site-local jar, so
    // things like the excluded-sites list, stats, and history are finally
    // consistent everywhere.)
    // ══════════════════════════════════════════════════════════════════
    const MODE_KEY   = 'rtlwiz_mode_' + hostname;
    const MIGRATE_FLAG = 'rtlwiz_migrated_v3_1';
    const BOOL_KEYS = ['rtlwiz_sound','rtlwiz_auto','rtlwiz_dark','rtlwiz_focus','rtlwiz_dev','rtlwiz_autolang','rtlwiz_widget_visible'];
    const JSON_KEYS = [EXCLUDED_KEY, 'rtlwiz_stats', 'rtlwiz_history'];
    const STR_KEYS  = ['rtlwiz_position', 'rtlwiz_color', 'rtlwiz_size', 'rtlwiz_ui_lang'];

    // Reading localStorage can throw (blocked storage, sandboxed frames);
    // treat that as "no legacy value" instead of aborting init().
    function readLegacy(key) {
        try { return localStorage.getItem(key); } catch (e) { return null; }
    }

    // One-time best-effort migration of legacy per-origin localStorage data
    // into the shared chrome.storage.local store. Only fills in keys that
    // aren't already present (so the first site visited after the update
    // "wins" for global settings; later sites don't clobber it).
    async function migrateLegacyStorage() {
        const already = await chrome.storage.local.get([MIGRATE_FLAG]);
        if (already[MIGRATE_FLAG]) return;

        const allKeys = BOOL_KEYS.concat(JSON_KEYS, STR_KEYS, [MODE_KEY]);
        const current = await chrome.storage.local.get(allKeys);
        const toWrite = {};

        allKeys.forEach(k => {
            if (current[k] !== undefined) return;
            const raw = readLegacy(k);
            if (raw === null) return;
            if (JSON_KEYS.includes(k)) {
                try { toWrite[k] = JSON.parse(raw); } catch (e) { /* skip corrupt legacy data */ }
            } else if (k === 'rtlwiz_size') {
                toWrite[k] = parseInt(raw) || 52;
            } else if (BOOL_KEYS.includes(k)) {
                toWrite[k] = raw === 'true';
            } else {
                toWrite[k] = raw;
            }
        });

        toWrite[MIGRATE_FLAG] = true;
        await chrome.storage.local.set(toWrite);
    }

    init();

    async function init() {
        await migrateLegacyStorage();

        const data = await chrome.storage.local.get([
            MODE_KEY, 'rtlwiz_position', 'rtlwiz_color', 'rtlwiz_size', 'rtlwiz_sound',
            'rtlwiz_auto', 'rtlwiz_dark', 'rtlwiz_focus', 'rtlwiz_dev', 'rtlwiz_autolang',
            'rtlwiz_widget_visible', 'rtlwiz_ui_lang', EXCLUDED_KEY, 'rtlwiz_stats', 'rtlwiz_history'
        ]);

        // The global migration runs on one site only, but the old per-site mode
        // lives in each site's own localStorage, so pick it up on first visit.
        if (data[MODE_KEY] === undefined) {
            const legacyMode = readLegacy(MODE_KEY);
            if (MODES.includes(legacyMode)) {
                data[MODE_KEY] = legacyMode;
                await chrome.storage.local.set({ [MODE_KEY]: legacyMode });
            }
        }
        // Everything useful has been copied, so leave nothing behind in the
        // site's own storage, where v3.0 kept it.
        BOOL_KEYS.concat(JSON_KEYS, STR_KEYS, [MODE_KEY]).forEach(k => {
            try { localStorage.removeItem(k); } catch (e) { /* storage blocked */ }
        });

        // Versions before 3.2 also logged the site of every switch. That is not
        // needed for the history, so drop it from entries already stored.
        if (Array.isArray(data.rtlwiz_history) && data.rtlwiz_history.some(h => h && 'site' in h)) {
            data.rtlwiz_history = data.rtlwiz_history.filter(Boolean).map(({ time, from, to }) => ({ time, from, to }));
            await chrome.storage.local.set({ rtlwiz_history: data.rtlwiz_history });
        }

        // ══════════════════════════════════════════════════════════════
        // LOAD SETTINGS
        // ══════════════════════════════════════════════════════════════
        let currentMode    = data[MODE_KEY] || 'AUTO';
        let buttonPosition = data.rtlwiz_position || 'bottom_left';
        let buttonColor    = data.rtlwiz_color || MODE_COLORS.RTL;
        let buttonSize     = parseInt(data.rtlwiz_size) || 52;
        let soundEnabled   = data.rtlwiz_sound !== false;
        let autoDetect     = data.rtlwiz_auto === true;
        let darkMode       = data.rtlwiz_dark === true;
        let focusMode      = data.rtlwiz_focus === true;
        let devMode        = data.rtlwiz_dev === true;
        let autoLangDetect = data.rtlwiz_autolang === true;
        let widgetVisible  = data.rtlwiz_widget_visible === true;
        let uiLang         = data.rtlwiz_ui_lang === 'ar' ? 'ar' : 'en';
        let excludedSites  = data[EXCLUDED_KEY] || [];
        let stats          = data.rtlwiz_stats || {switches:0,rtl:0,ltr:0,auto:0,off:0};
        let switchHistory  = data.rtlwiz_history || [];
        let listObserver = null;
        let audioCtx     = null;
        let modeApplied  = false;
        let announced    = false;

        // Hostnames compare without scheme, path, or leading "www.".
        function normalizeHost(s) {
            try {
                const u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(s) ? s : 'http://' + s);
                return u.hostname.replace(/^www\./, '');
            } catch (e) { return ''; }
        }
        // Pages without a hostname (file://) can never be excluded.
        function isExcludedHere() {
            const here = normalizeHost(hostname);
            return here !== '' && excludedSites.map(normalizeHost).includes(here);
        }
        // Excluded pages are left untouched, but init() still runs so the
        // settings panel stays reachable and the exclusion can be undone.
        let siteExcluded = isExcludedHere();

        // Switches this page off or back on after the excluded list changed.
        function syncExclusion() {
            const now = isExcludedHere();
            if (now === siteExcluded) return;
            siteExcluded = now;
            if (now) {
                listObserver?.disconnect();
                listObserver = null;
                applyMode();
                applyFocusMode(false);
            } else {
                modeApplied = false;
            }
            buildWidget();
            positionPanel();
        }

        // False once the extension was reloaded and this copy is orphaned;
        // every chrome.storage call would throw from then on.
        const extensionAlive = () => Boolean(chrome.runtime?.id);

        function save(key, value) {
            if (extensionAlive()) chrome.storage.local.set({ [key]: value });
        }

        // Runs read-modify-write updates one after another; in parallel, two
        // quick switches would read the same old value and lose one update.
        let writeQueue = Promise.resolve();
        function enqueueWrite(fn) {
            writeQueue = writeQueue.then(() => extensionAlive() ? fn() : undefined).catch(() => {});
        }

        // Night mode only changes what is drawn, never the saved color.
        function iconColor() {
            const hour = new Date().getHours();
            return darkMode && (hour >= 18 || hour < 6) ? '#1a1a2e' : buttonColor;
        }

        // Stats are read from the shared store before each increment, so a
        // write from another tab is not overwritten with this tab's old copy.
        function bumpStats(mode) {
            const key = mode.toLowerCase();
            enqueueWrite(async () => {
                const r = await chrome.storage.local.get('rtlwiz_stats');
                const s = Object.assign({ switches:0, rtl:0, ltr:0, auto:0, off:0 }, r.rtlwiz_stats);
                s.switches++;
                s[key] = (s[key] || 0) + 1;
                stats = s;
                await chrome.storage.local.set({ rtlwiz_stats: s });
            });
        }

        // Keep this tab's copies current when another tab writes them.
        chrome.storage.onChanged.addListener((changes, area) => {
            if (area !== 'local') return;
            if (changes[EXCLUDED_KEY]) { excludedSites = changes[EXCLUDED_KEY].newValue || []; syncExclusion(); }
            if (changes.rtlwiz_stats)   stats = changes.rtlwiz_stats.newValue || stats;
            if (changes.rtlwiz_history) switchHistory = changes.rtlwiz_history.newValue || [];
        });

        // Auto page language detection
        function detectPageLanguage() {
            const lang = document.documentElement.getAttribute('lang') || '';
            const dir  = document.documentElement.getAttribute('dir')  || '';
            const isRTL = RTL_LANG_CODES.some(c => lang.startsWith(c)) || dir === 'rtl';
            if (isRTL && !data[MODE_KEY]) {
                // Not saved: the page is detected again on every visit, and
                // saving would build a list of the sites the user opens.
                currentMode = 'RTL';
            }
        }
        if (autoLangDetect && !siteExcluded) detectPageLanguage();

        // ══════════════════════════════════════════════════════════════
        // HELPERS
        // ══════════════════════════════════════════════════════════════
        function playSound(freq) {
            if (!soundEnabled) return;
            try {
                // Reuse a single AudioContext instead of creating a new one
                // on every mode switch — browsers cap how many can be alive
                // at once, and each one is a real resource leak otherwise.
                if (!audioCtx) audioCtx = new AudioContext();
                if (audioCtx.state === 'suspended') audioCtx.resume();
                const ctx  = audioCtx;
                const osc  = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain); gain.connect(ctx.destination);
                osc.frequency.value = freq || 520;
                gain.gain.setValueAtTime(0.07, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
                osc.start(); osc.stop(ctx.currentTime + 0.15);
            } catch(e) {}
        }

        // Escapes text that gets interpolated into innerHTML templates.
        // Needed anywhere user-typed or imported-from-JSON data (excluded
        // site names, in particular) ends up in markup, since none of it
        // is trusted.
        function escapeHTML(str) {
            return String(str).replace(/[&<>"']/g, c => ({
                '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
            }[c]));
        }

        function showToast(msg, color) {
            const old = document.getElementById('rtlwiz-toast');
            if (old) old.remove();
            const t = document.createElement('div');
            t.id = 'rtlwiz-toast';
            t.innerHTML = msg;
            t.style.cssText = [
                'position:fixed','bottom:28px','left:50%',
                'transform:translateX(-50%) translateY(16px)',
                'background:' + (color||'#1a1a22'),
                'color:#fff','padding:10px 24px',
                'border-radius:30px','font-size:13px','font-weight:600',
                'z-index:2147483647','box-shadow:0 6px 24px rgba(0,0,0,0.4)',
                "font-family:'Segoe UI',sans-serif",'letter-spacing:0.3px',
                'opacity:0','transition:all 0.28s cubic-bezier(.4,0,.2,1)',
                'pointer-events:none','border:1px solid rgba(255,255,255,0.08)'
            ].join(';');
            document.body.appendChild(t);
            requestAnimationFrame(() => {
                t.style.opacity = '1';
                t.style.transform = 'translateX(-50%) translateY(0)';
            });
            setTimeout(() => {
                t.style.opacity = '0';
                t.style.transform = 'translateX(-50%) translateY(10px)';
                setTimeout(() => t.remove(), 300);
            }, 2200);
        }

        function addHistory(from, to) {
            const entry = { time: new Date().toLocaleString(), from, to };
            // Read-modify-write so entries logged by other tabs are kept.
            enqueueWrite(async () => {
                const r = await chrome.storage.local.get('rtlwiz_history');
                const list = Array.isArray(r.rtlwiz_history) ? r.rtlwiz_history : [];
                list.unshift(entry);
                if (list.length > 50) list.length = 50;
                switchHistory = list;
                await chrome.storage.local.set({ rtlwiz_history: list });
            });
        }

        function applyFocusMode(enable) {
            let fs = document.getElementById('rtlwiz-focus-style');
            if (!fs) { fs = document.createElement('style'); fs.id = 'rtlwiz-focus-style'; document.head.appendChild(fs); }
            // Opacity is inherited visually: dimming an ancestor of the main
            // content dims the content too. So walk down from <body> and dim only
            // the siblings along the way. Pages without a main area stay as is.
            const M = ':is(main, article, [role="main"])';
            fs.textContent = enable && !siteExcluded ? `
                :is(body, body *):has(${M}):not(${M}, ${M} *) > :not(${M}, :has(${M}), [id^="rtlwiz"]) {
                    opacity:0.1!important; pointer-events:none!important; transition:opacity 0.4s!important;
                }
            ` : '';
        }

        // ══════════════════════════════════════════════════════════════
        // APPLY MODE
        // ══════════════════════════════════════════════════════════════
        // Undoes the dir attributes AUTO mode wrote, restoring the page's own
        // values. Only elements marked by fixListItems are touched.
        function restoreDirs() {
            document.querySelectorAll('[data-rtlwiz-dir]').forEach(el => {
                const orig = el.getAttribute('data-rtlwiz-dir');
                if (orig) el.setAttribute('dir', orig);
                else el.removeAttribute('dir');
                el.removeAttribute('data-rtlwiz-dir');
                el.removeAttribute('data-rtlwiz-align');
            });
            document.querySelectorAll('[data-rtlwiz-list]').forEach(el => el.removeAttribute('data-rtlwiz-list'));
        }

        function applyMode() {
        if (siteExcluded || currentMode !== 'AUTO') restoreDirs();
        pruneFields();
        let s = document.getElementById('rtlwiz-style');
        if (!s) { s = document.createElement('style'); s.id = 'rtlwiz-style'; document.head.appendChild(s); }

        if (siteExcluded || currentMode === 'OFF') {
            s.textContent = '';

        } else if (currentMode === 'RTL') {
            s.textContent = `
                p, span, li, h1, h2, h3, h4, h5, h6,
                td, th, blockquote, label, a {
                    direction: rtl !important;
                    text-align: right !important;
                    unicode-bidi: embed !important;
                }
                code, pre, code *, pre *,
                [class*="code"], [class*="Code"],
                [class*="syntax"], [class*="highlight"],
                [class*="prism"], [class*="hljs"],
                [class*="language-"], [class*="cm-"],
                [class*="editor"], [class*="Editor"],
                [class*="artifact"], [class*="Artifact"],
                [class*="monaco"], kbd, samp,
                input:is([type="email"], [type="password"], [type="url"], [type="tel"], [type="number"]),
                time, [datetime] {
                    direction: ltr !important;
                    text-align: left !important;
                    unicode-bidi: embed !important;
                }
            `;

        } else if (currentMode === 'LTR') {
            s.textContent = `* { direction: ltr !important; text-align: left !important; }`;

        } else if (currentMode === 'AUTO') {
            // Direction comes from the dir attributes fixListItems sets. These
            // rules only cover what dir alone does not: explicit left/right
            // alignment, and room for bullets that moved to the other side.
            s.textContent = `
                [data-rtlwiz-align="right"] { text-align: right !important; }
                [data-rtlwiz-align="left"]  { text-align: left !important; }
                [data-rtlwiz-list="right"] { padding-right: 1.5em !important; padding-left: 0 !important; }
                [data-rtlwiz-list="left"]  { padding-left: 1.5em !important; padding-right: 0 !important; }
                [data-rtlwiz-list="both"]  { padding-left: 1.5em !important; padding-right: 1.5em !important; }
            `;
            setTimeout(fixListItems, 100);
            setTimeout(fixListItems, 600);
            setTimeout(fixListItems, 1500);
            startListObserver();
        }

        if (devMode) console.info('[RTL Wizard] Mode:', currentMode, '| Site:', hostname);
    }

        function startListObserver() {
            if (listObserver) return;
            listObserver = new MutationObserver(() => {
                if (currentMode === 'AUTO') {
                    clearTimeout(listObserver._timer);
                    listObserver._timer = setTimeout(fixListItems, 100);
                }
            });
            listObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
        }

        function fixListItems() {
            if (siteExcluded || currentMode !== 'AUTO') return;

            // Target all text-containing elements including nested ones
            const selector = 'p, li, h1, h2, h3, h4, h5, h6, td, th, blockquote, div[class*="prose"], div[class*="message"], div[class*="content"], div[class*="text"], span[class*="text"]';

            document.querySelectorAll(selector).forEach(el => {
                // Skip code blocks and extension elements
                if (el.closest('pre, code, [class*="code"], [class*="editor"], [class*="artifact"], [id^="rtlwiz"]')) return;
                // Rich text editors re-render nodes that others modify; their
                // direction is set on the editor's root element instead.
                if (el.isContentEditable) return;
                // Skip if has child block elements (process children instead)
                if (el.querySelector('p, li, h1, h2, h3, h4, h5, h6')) return;

                const text = el.textContent.trim();
                if (!text) return;

                const dir = detectTextDir(text);
                if (!dir) return;
                const cs = getComputedStyle(el);
                if (cs.direction === dir) return;   // already right, leave it alone

                // An explicit left/right alignment has to follow the new
                // direction; centered and justified text stays as designed.
                const from = dir === 'rtl' ? 'left' : 'right';
                if (cs.textAlign === from) el.setAttribute('data-rtlwiz-align', from === 'left' ? 'right' : 'left');
                else el.removeAttribute('data-rtlwiz-align');

                // Remember the page's own dir once, so restoreDirs can put it back.
                if (!el.hasAttribute('data-rtlwiz-dir')) {
                    el.setAttribute('data-rtlwiz-dir', el.getAttribute('dir') || '');
                }
                el.setAttribute('dir', dir);
            });
            fixListPadding();

            document.querySelectorAll('[contenteditable]').forEach(el => {
                const field = findTextField(el);
                if (field === el) updateField(field);
            });
        }

        // An item whose direction differs from its list draws its bullet on the
        // side where the list has no padding. Menus without bullets are skipped.
        function fixListPadding() {
            const lists = new Set(document.querySelectorAll('[data-rtlwiz-list]'));
            document.querySelectorAll('li[data-rtlwiz-dir]').forEach(li => {
                if (li.parentElement?.matches('ul, ol')) lists.add(li.parentElement);
            });
            lists.forEach(list => {
                const listDir = getComputedStyle(list).direction;
                const dirs = new Set();
                for (const li of list.children) {
                    const cs = getComputedStyle(li);
                    if (cs.display === 'list-item' && cs.listStyleType !== 'none' && cs.listStylePosition === 'outside') {
                        dirs.add(cs.direction);
                    }
                }
                const mismatch = [...dirs].some(d => d !== listDir);
                if (!mismatch) list.removeAttribute('data-rtlwiz-list');
                else list.setAttribute('data-rtlwiz-list', dirs.size > 1 ? 'both' : dirs.has('rtl') ? 'right' : 'left');
            });
        }

        function setMode(mode, silent) {
            if (siteExcluded) {
                showToast(UI_STRINGS[uiLang].siteIsExcluded, '#c0392b');
                return;
            }
            const prev = currentMode;
            currentMode = mode;
            save(MODE_KEY, mode);

            // Update pill UI
            const label = document.getElementById('rtlwiz-label');
            const pill  = document.getElementById('rtlwiz-pill');
            if (label) label.textContent = mode;
            if (pill)  pill.style.setProperty('--wiz-clr', MODE_COLORS[mode]);
            document.getElementById('rtlwiz-panel')?.style.setProperty('--wiz-clr', MODE_COLORS[mode]);

            // Update mode buttons in panel
            document.querySelectorAll('.wiz-mdbtn').forEach(b => b.classList.toggle('active', b.dataset.mode === mode));

            if (!silent) {
                bumpStats(mode);
                addHistory(prev, mode);
                const freqs = { OFF: 300, RTL: 620, LTR: 700, AUTO: 500 };
                playSound(freqs[mode]);
                showToast('RTL Wizard &rarr; <b>' + mode + '</b>', MODE_COLORS[mode]);
            }
            applyMode();
            if (currentMode === 'AUTO') setTimeout(fixListItems, 300);
        }

        // Make setMode globally accessible immediately
        window.rtlwizSetMode = function(mode) { setMode(mode); };
        window.rtlwizCycle   = function() { const i = MODES.indexOf(currentMode); setMode(MODES[(i+1)%MODES.length]); };
        window.rtlwizOpenPanel = function() { openPanel(); };

        function applyTheme(name) {
            if (siteExcluded) { setMode(currentMode); return; }
            const t = THEMES[name];
            buttonPosition = t.position;
            buttonColor    = t.color;
            save('rtlwiz_position', buttonPosition);
            save('rtlwiz_color', buttonColor);
            setMode(t.mode);
            refreshWidget();
            showToast('Theme: ' + name, t.color);
        }

        function exportSettings() {
            const data = {
                version: '3.2', exportedAt: new Date().toISOString(),
                mode: currentMode, position: buttonPosition, color: buttonColor,
                size: buttonSize, sound: soundEnabled, autoDetect, darkMode,
                focusMode, devMode, autoLangDetect, widgetVisible, excludedSites, stats,
                history: switchHistory
            };
            const a = document.createElement('a');
            a.href = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
            a.download = 'rtl-wizard-v3-settings.json';
            a.click();
            showToast('⬇ Exported', '#16a085');
        }

        function importSettings(file) {
            const r = new FileReader();
            r.onload = e => {
                try {
                    // Imported files are untrusted input — validate every
                    // field's type/shape before accepting it, since these
                    // values get woven into CSS and HTML templates later.
                    const s = JSON.parse(e.target.result);
                    if (MODES.includes(s.mode)) { currentMode = s.mode; save(MODE_KEY, currentMode); }
                    if (Object.hasOwn(POSITIONS, s.position)) { buttonPosition = s.position; save('rtlwiz_position', buttonPosition); }
                    if (typeof s.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(s.color)) {
                        buttonColor = s.color; save('rtlwiz_color', buttonColor);
                    }
                    if (Number.isFinite(s.size)) {
                        buttonSize = Math.min(100, Math.max(40, Math.round(s.size)));
                        save('rtlwiz_size', buttonSize);
                    }
                    const bool = (v, key, set) => { if (typeof v === 'boolean') { set(v); save(key, v); } };
                    bool(s.sound,          'rtlwiz_sound',          v => soundEnabled   = v);
                    bool(s.autoDetect,     'rtlwiz_auto',           v => autoDetect     = v);
                    bool(s.darkMode,       'rtlwiz_dark',           v => darkMode       = v);
                    bool(s.focusMode,      'rtlwiz_focus',          v => focusMode      = v);
                    bool(s.devMode,        'rtlwiz_dev',            v => devMode        = v);
                    bool(s.autoLangDetect, 'rtlwiz_autolang',       v => autoLangDetect = v);
                    bool(s.widgetVisible,  'rtlwiz_widget_visible', v => widgetVisible  = v);
                    if (Array.isArray(s.excludedSites)) {
                        excludedSites = s.excludedSites
                            .filter(x => typeof x === 'string')
                            .map(x => x.trim())
                            .filter(Boolean)
                            .slice(0, 500);
                        save(EXCLUDED_KEY, excludedSites);
                    }
                    if (s.stats && typeof s.stats === 'object') {
                        const clean = { switches:0, rtl:0, ltr:0, auto:0, off:0 };
                        for (const k of Object.keys(clean)) {
                            if (Number.isFinite(s.stats[k])) clean[k] = s.stats[k];
                        }
                        stats = clean;
                        enqueueWrite(() => chrome.storage.local.set({ rtlwiz_stats: clean }));
                    }
                    syncExclusion();
                    applyMode();
                    applyFocusMode(focusMode);
                    refreshWidget();
                    rebuildPanel();
                    showToast('⬆ Imported', '#16a085');
                } catch { showToast('Import failed', '#e74c3c'); }
            };
            r.readAsText(file);
        }

        // ══════════════════════════════════════════════════════════════
        // MODERN PILL WIDGET
        // ══════════════════════════════════════════════════════════════
        function injectWidgetCSS() {
            if (document.getElementById('rtlwiz-css')) return;
            const pos = POSITIONS[buttonPosition];
            const css = document.createElement('style');
            css.id = 'rtlwiz-css';
            css.textContent = `
            /* Extension UI keeps its own direction and alignment, even under
               the page-wide !important rules of the RTL/LTR modes. */
            #rtlwiz-panel[dir] { text-align: start !important; }
            #rtlwiz-panel[dir="rtl"], #rtlwiz-panel[dir="rtl"] * { direction: rtl !important; }
            #rtlwiz-panel[dir="ltr"], #rtlwiz-panel[dir="ltr"] * { direction: ltr !important; }
            #rtlwiz-panel[dir] * { text-align: inherit !important; }
            #rtlwiz-panel[dir] button,
            #rtlwiz-panel[dir] .wiz-theme,
            #rtlwiz-panel[dir] .wiz-stat-box { text-align: center !important; }

            #rtlwiz-pill {
                position: fixed;
                top: ${pos.top}; bottom: ${pos.bottom};
                left: ${pos.left}; right: ${pos.right};
                z-index: 2147483647;
                display: flex; align-items: center;
                height: ${buttonSize}px;
                border-radius: ${buttonSize}px;
                background: #0d0d12;
                border: 1px solid rgba(255,255,255,0.07);
                box-shadow: 0 4px 20px rgba(0,0,0,0.55);
                cursor: pointer; user-select: none;
                font-family: 'Segoe UI',system-ui,sans-serif;
                overflow: hidden;
                transition: box-shadow 0.22s, transform 0.14s;
                --wiz-clr: ${MODE_COLORS[currentMode]};
            }
            #rtlwiz-pill:hover {
                transform: translateY(-2px);
                box-shadow: 0 8px 28px rgba(0,0,0,0.6), 0 0 0 2.5px var(--wiz-clr);
            }
            #rtlwiz-pill:active { transform: scale(0.95); }

            #rtlwiz-dot {
                width: ${buttonSize}px; min-width: ${buttonSize}px; height: ${buttonSize}px;
                border-radius: 50%;
                background: ${iconColor()};
                display: flex; align-items: center; justify-content: center;
                transition: background 0.3s;
                position: relative; flex-shrink: 0;
            }
            #rtlwiz-dot::after {
                content: ''; position: absolute; inset: 7px;
                border-radius: 50%;
                border: 1.5px solid rgba(255,255,255,0.22);
            }
            #rtlwiz-dot-icon {
                width: ${Math.round(buttonSize*0.42)}px;
                height: ${Math.round(buttonSize*0.42)}px;
                fill: white; opacity: 0.92;
            }
            #rtlwiz-label {
                color: #ddd; font-size: ${Math.round(buttonSize*0.27)}px;
                font-weight: 700; letter-spacing: 0.9px;
                padding: 0 ${Math.round(buttonSize*0.3)}px 0 ${Math.round(buttonSize*0.16)}px;
                white-space: nowrap;
            }

            /* Panel */
            #rtlwiz-panel {
                position: fixed; z-index: 2147483646;
                box-sizing: border-box; width: 506px; max-width: calc(100vw - 40px);
                max-height: 86vh; overflow-y: auto;
                background: #0d0d12;
                border: 1px solid rgba(255,255,255,0.07);
                border-radius: 18px;
                box-shadow: 0 24px 64px rgba(0,0,0,0.75);
                padding: 22px; display: none;
                font-family: 'Segoe UI', Tahoma, system-ui, sans-serif;
                color: #ddd;
            }
            #rtlwiz-panel::-webkit-scrollbar { width:5px; }
            #rtlwiz-panel::-webkit-scrollbar-thumb { background:#222; border-radius:3px; }

            .wiz-head { display:flex; align-items:center; gap:10px; margin-bottom:3px; }
            .wiz-head h2 { margin:0; font-size:17px; font-weight:800; color:#fff; }
            .wiz-logo { width:30px; height:30px; border-radius:9px; display:flex; align-items:center; justify-content:center; font-size:17px; }
            .wiz-sub { font-size:11px; color:#9494a6; margin:0 0 18px; }

            .wiz-lang-toggle { display:flex; gap:3px; margin-inline-start:auto; background:#0a0a10; padding:3px; border-radius:8px; flex-shrink:0; }
            .wiz-lang-btn { padding:4px 9px; border:none; border-radius:6px; background:transparent; color:#a2a2b2; font-size:10px; font-weight:700; cursor:pointer; transition:all 0.2s; }
            .wiz-lang-btn.active { background:var(--wiz-clr,#16a085); color:#fff; }

            .wiz-tabs { display:flex; gap:3px; margin-bottom:16px; background:#0a0a10; padding:4px; border-radius:12px; }
            .wiz-tab { flex:1; padding:7px 4px; border:none; border-radius:9px; background:transparent; color:#a2a2b2; font-size:11px; font-weight:700; cursor:pointer; transition:all 0.2s; letter-spacing:0.3px; }
            .wiz-tab.active { background:var(--wiz-clr,#16a085); color:#fff; }

            .wiz-tc { display:none; } .wiz-tc.active { display:block; }

            .wiz-sec { background:#111118; border-radius:12px; padding:14px; margin-bottom:10px; }
            .wiz-sec-title { font-size:9.5px; text-transform:uppercase; letter-spacing:1.3px; color:#9494a6; margin:0 0 11px; font-weight:700; }

            .wiz-sec label { display:flex; align-items:center; gap:9px; font-size:12.5px; color:#c4c4cf; margin:9px 0; cursor:pointer; }
            .wiz-sec input[type=checkbox] { width:15px; height:15px; accent-color:var(--wiz-clr,#16a085); cursor:pointer; flex-shrink:0; }
            .wiz-sec select, .wiz-sec input[type=text] {
                width:100%; padding:8px 11px; border-radius:9px;
                border:1px solid #1e1e28; background:#08080f; color:#ccc;
                font-size:12.5px; box-sizing:border-box; margin-top:5px;
            }
            .wiz-sec input[type=range] { width:100%; accent-color:var(--wiz-clr,#16a085); margin-top:5px; }
            .wiz-sec input[type=color] { width:100%; height:36px; border:none; border-radius:9px; cursor:pointer; margin-top:5px; }

            .wiz-btn-row { display:flex; gap:7px; flex-wrap:wrap; margin-top:7px; }
            .wiz-btn {
                flex:1; padding:9px; border:none; border-radius:9px;
                cursor:pointer; font-size:12px; font-weight:700; min-width:65px;
                transition:opacity 0.2s, transform 0.1s;
            }
            .wiz-btn:hover  { opacity:0.85; }
            .wiz-btn:active { transform:scale(0.96); }
            .btn-teal { background:#16a085; color:#fff; }
            .btn-blue { background:#2980b9; color:#fff; }
            .btn-red  { background:#c0392b; color:#fff; }
            .btn-gray { background:#1a1a25; color:#b0b0be; }

            /* Mode buttons */
            .wiz-mds { display:flex; gap:6px; }
            .wiz-mdbtn {
                flex:1; padding:10px; border:1.5px solid #1e1e2a; border-radius:10px;
                background:#08080f; color:#a2a2b2; font-size:12px; font-weight:800;
                cursor:pointer; transition:all 0.2s; letter-spacing:0.6px;
            }
            .wiz-mdbtn:hover { color:#bbb; border-color:#333; }
            .wiz-mdbtn.active { border-color:var(--wiz-clr,#16a085); color:#fff; background:rgba(255,255,255,0.03); }

            /* Themes */
            .wiz-themes { display:flex; gap:7px; }
            .wiz-theme {
                flex:1; padding:12px 6px; border-radius:10px;
                border:1.5px solid #1e1e2a; background:#08080f;
                cursor:pointer; text-align:center; font-size:11.5px;
                font-weight:700; color:#a8a8b8; transition:all 0.2s;
            }
            .wiz-theme:hover { color:#fff; }
            .wiz-theme .ti { font-size:18px; display:block; margin-bottom:3px; }

            /* Stats */
            .wiz-stat-grid { display:grid; grid-template-columns:1fr 1fr; gap:7px; }
            .wiz-stat-box { background:#08080f; border-radius:10px; padding:13px; text-align:center; }
            .wiz-stat-num { font-size:24px; font-weight:800; color:var(--wiz-clr,#16a085); display:block; }
            .wiz-stat-lbl { font-size:9.5px; color:#9494a6; margin-top:2px; text-transform:uppercase; letter-spacing:1px; }

            /* History */
            .wiz-hist-item { display:flex; justify-content:space-between; align-items:center; padding:7px 0; border-bottom:1px solid #111118; font-size:11.5px; }
            .wiz-hist-item:last-child { border:none; }
            .wiz-hist-badge { font-size:10.5px; font-weight:700; padding:2px 8px; border-radius:20px; background:#111118; color:#aaa; }

            /* Site list */
            .wiz-site-item { display:flex; justify-content:space-between; align-items:center; padding:7px 0; border-bottom:1px solid #111118; font-size:12.5px; }
            .wiz-site-item:last-child { border:none; }
            .wiz-site-rm { background:#c0392b; border:none; color:#fff; border-radius:6px; padding:3px 9px; cursor:pointer; font-size:11px; font-weight:700; }
            .wiz-privacy { font-size:11px; color:#9494a6; margin:12px 0 0; }
            .wiz-privacy a { color:#c4c4cf; text-decoration:underline; }
            .wiz-empty { color:#9494a6; font-size:11.5px; padding:6px 0; }
            `;
            document.head.appendChild(css);
        }

        // Opens the settings panel, or closes it if it is already open.
        function openPanel() {
            activateMode();
            injectWidgetCSS();
            buildPanel();
            const panel = document.getElementById('rtlwiz-panel');
            if (!panel) return;
            panel.style.display = panel.style.display === 'block' ? 'none' : 'block';
            panel.style.setProperty('--wiz-clr', MODE_COLORS[currentMode]);
            positionPanel();
        }

        // Places the open panel beside the pill, or in the configured corner when
        // the pill is hidden. Also called when the pill appears, disappears, moves,
        // or is resized, so they never overlap.
        function positionPanel() {
            const panel = document.getElementById('rtlwiz-panel');
            if (!panel || panel.style.display !== 'block') return;
            const pos  = POSITIONS[buttonPosition];
            const pill = document.getElementById('rtlwiz-pill');
            if (pill) {
                const pr = pill.getBoundingClientRect();
                if (pos.bottom !== 'auto') {
                    panel.style.bottom = (window.innerHeight - pr.top + 8) + 'px';
                    panel.style.top    = 'auto';
                } else {
                    panel.style.top    = (pr.bottom + 8) + 'px';
                    panel.style.bottom = 'auto';
                }
            } else {
                panel.style.top    = pos.top;
                panel.style.bottom = pos.bottom;
            }
            // Fit the space left beside the pill; otherwise the header (and its
            // language toggle) ends up above the top edge on short windows.
            const offset = parseInt(panel.style.bottom) || parseInt(panel.style.top) || 0;
            panel.style.maxHeight = Math.min(window.innerHeight * 0.86, window.innerHeight - offset - 10) + 'px';
            panel.style.left  = pos.left  !== 'auto' ? pos.left  : 'auto';
            panel.style.right = pos.right !== 'auto' ? pos.right : 'auto';
        }

        // Applies the direction CSS / focus mode exactly once, independently
        // of whether the floating pill itself is shown — hiding the icon
        // (see 'Show floating icon' setting) must not disable the actual
        // RTL/LTR feature.
        function activateMode() {
            if (modeApplied || siteExcluded) return;
            if (!document.body) return;
            modeApplied = true;
            injectWidgetCSS();
            applyMode();
            applyFocusMode(focusMode);
        }

        // Rebuilds the pill so position, size and color changes apply now,
        // not only after the next page load.
        function refreshWidget() {
            document.getElementById('rtlwiz-css')?.remove();
            document.getElementById('rtlwiz-pill')?.remove();
            injectWidgetCSS();
            buildWidget();
            positionPanel();
        }
        window.addEventListener('resize', positionPanel);

        function buildWidget() {
            if (!document.body) return;
            if (siteExcluded) { document.getElementById('rtlwiz-pill')?.remove(); return; }
            activateMode();

            if (!widgetVisible) {
                document.getElementById('rtlwiz-pill')?.remove();
                return;
            }
            if (document.getElementById('rtlwiz-pill')) return;

            const pos = POSITIONS[buttonPosition];

            const pill = document.createElement('div');
            pill.id = 'rtlwiz-pill';
            pill.title = UI_STRINGS[uiLang].pillTooltip;
            pill.style.setProperty('--wiz-clr', MODE_COLORS[currentMode]);

            // Update position dynamically
            pill.style.top    = pos.top;
            pill.style.bottom = pos.bottom;
            pill.style.left   = pos.left;
            pill.style.right  = pos.right;

            pill.innerHTML = `
                <div id="rtlwiz-dot">
                    <svg id="rtlwiz-dot-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path d="M10 4h9v2h-4v13h-2V6h-3zm-1 8H7V6H5v6H3v2h6zm0 5l-3-3v2H4v2h2v2z"/>
                    </svg>
                </div>
                <span id="rtlwiz-label">${currentMode}</span>
            `;

            pill.addEventListener('click', e => {
                e.preventDefault(); e.stopPropagation();
                const idx = MODES.indexOf(currentMode);
                setMode(MODES[(idx + 1) % MODES.length]);
            });

            pill.addEventListener('contextmenu', e => {
                e.preventDefault();
                openPanel();
            });

            document.body.appendChild(pill);

            // The pill is rebuilt on every appearance change; log only once.
            if (announced) return;
            announced = true;
            console.info(
                '%c RTL Wizard v3.2 %c Ghareeb Aleleiwi ',
                'background:#16a085;color:#fff;padding:3px 8px;border-radius:4px 0 0 4px;font-weight:700',
                'background:#1a1a22;color:#aaa;padding:3px 8px;border-radius:0 4px 4px 0'
            );
        }

        // ══════════════════════════════════════════════════════════════
        // SETTINGS PANEL
        // ══════════════════════════════════════════════════════════════
        // Recreates the panel after a language change or an import, so its
        // labels and controls show the current values.
        function rebuildPanel() {
            const old = document.getElementById('rtlwiz-panel');
            if (!old) return;
            const wasOpen = old.style.display === 'block';
            document.removeEventListener('click', old._onDocClick);
            old.remove();
            if (wasOpen) openPanel();
        }

        function buildPanel() {
            if (document.getElementById('rtlwiz-panel')) return;

            const T = UI_STRINGS[uiLang];

            const panel = document.createElement('div');
            panel.id = 'rtlwiz-panel';
            panel.dir = uiLang === 'ar' ? 'rtl' : 'ltr';
            panel.style.setProperty('--wiz-clr', MODE_COLORS[currentMode]);

            panel.innerHTML = `
                <div class="wiz-head">
                    <div class="wiz-logo" style="background:var(--wiz-clr)">🧙</div>
                    <h2>RTL Wizard</h2>
                    <div class="wiz-lang-toggle">
                        <button class="wiz-lang-btn${uiLang==='en'?' active':''}" data-lang="en">EN</button>
                        <button class="wiz-lang-btn${uiLang==='ar'?' active':''}" data-lang="ar">عربي</button>
                    </div>
                </div>
                <p class="wiz-sub">${T.subtitle}</p>

                <div class="wiz-tabs">
                    <button class="wiz-tab active" data-tab="main">${T.tabMain}</button>
                    <button class="wiz-tab" data-tab="style">${T.tabStyle}</button>
                    <button class="wiz-tab" data-tab="sites">${T.tabSites}</button>
                    <button class="wiz-tab" data-tab="stats">${T.tabStats}</button>
                    <button class="wiz-tab" data-tab="history">${T.tabHistory}</button>
                </div>

                <!-- MAIN -->
                <div class="wiz-tc active" id="rtlwiz-tc-main">
                    <div class="wiz-sec">
                        <div class="wiz-sec-title">${T.directionMode}</div>
                        <div class="wiz-mds">
                            ${MODES.map(m=>`<button class="wiz-mdbtn${currentMode===m?' active':''}" data-mode="${m}">${m}</button>`).join('')}
                        </div>
                    </div>
                    <div class="wiz-sec">
                        <div class="wiz-sec-title">${T.quickThemes}</div>
                        <div class="wiz-themes">
                            <div class="wiz-theme" data-theme="arabic" style="border-color:#16a085"><span class="ti">🌙</span>${T.themeArabic}</div>
                            <div class="wiz-theme" data-theme="english" style="border-color:#2980b9"><span class="ti">🌐</span>${T.themeEnglish}</div>
                            <div class="wiz-theme" data-theme="mixed" style="border-color:#8e44ad"><span class="ti">🔀</span>${T.themeMixed}</div>
                        </div>
                    </div>
                    <div class="wiz-sec">
                        <div class="wiz-sec-title">${T.options}</div>
                        <label><input type="checkbox" id="wiz-widget-visible" ${widgetVisible?'checked':''}> ${T.showIcon}</label>
                        <label><input type="checkbox" id="wiz-sound" ${soundEnabled?'checked':''}> ${T.enableSound}</label>
                        <label><input type="checkbox" id="wiz-auto" ${autoDetect?'checked':''}> ${T.autoDetectTyping}</label>
                        <label><input type="checkbox" id="wiz-autolang" ${autoLangDetect?'checked':''}> ${T.autoDetectPage}</label>
                        <label><input type="checkbox" id="wiz-dark" ${darkMode?'checked':''}> ${T.nightMode}</label>
                        <label><input type="checkbox" id="wiz-focus" ${focusMode?'checked':''}> ${T.focusMode}</label>
                        <label><input type="checkbox" id="wiz-dev" ${devMode?'checked':''}> ${T.devMode}</label>
                    </div>
                    <div class="wiz-sec">
                        <div class="wiz-sec-title">${T.importExport}</div>
                        <div class="wiz-btn-row">
                            <button class="wiz-btn btn-teal" id="wiz-export">${T.export}</button>
                            <button class="wiz-btn btn-blue" id="wiz-import">${T.import}</button>
                            <input type="file" id="wiz-import-file" accept=".json" style="display:none">
                        </div>
                    </div>
                </div>

                <!-- STYLE -->
                <div class="wiz-tc" id="rtlwiz-tc-style">
                    <div class="wiz-sec">
                        <div class="wiz-sec-title">${T.position}</div>
                        <select id="wiz-pos">
                            <option value="top_left">${T.topLeft}</option>
                            <option value="top_right">${T.topRight}</option>
                            <option value="bottom_left">${T.bottomLeft}</option>
                            <option value="bottom_right">${T.bottomRight}</option>
                        </select>
                    </div>
                    <div class="wiz-sec">
                        <div class="wiz-sec-title">${T.size} &nbsp;<span id="wiz-size-val">${buttonSize}</span>px</div>
                        <input type="range" id="wiz-size" min="40" max="100" value="${buttonSize}">
                    </div>
                    <div class="wiz-sec">
                        <div class="wiz-sec-title">${T.color}</div>
                        <input type="color" id="wiz-color" value="${buttonColor}">
                    </div>
                </div>

                <!-- SITES -->
                <div class="wiz-tc" id="rtlwiz-tc-sites">
                    <div class="wiz-sec">
                        <div class="wiz-sec-title">${T.excludedSites}</div>
                        <div id="wiz-sites-list"></div>
                        <div class="wiz-btn-row" style="margin-top:10px">
                            <input type="text" id="wiz-new-site" placeholder="${T.sitePlaceholder}" style="flex:2;margin-top:0">
                            <button class="wiz-btn btn-red" id="wiz-add-site" style="flex:1">${T.add}</button>
                        </div>
                    </div>
                </div>

                <!-- STATS -->
                <div class="wiz-tc" id="rtlwiz-tc-stats">
                    <div class="wiz-sec">
                        <div class="wiz-sec-title">${T.usageStats}</div>
                        <div class="wiz-stat-grid">
                            <div class="wiz-stat-box"><span class="wiz-stat-num" id="s-total">0</span><div class="wiz-stat-lbl">${T.total}</div></div>
                            <div class="wiz-stat-box"><span class="wiz-stat-num" id="s-rtl">0</span><div class="wiz-stat-lbl">RTL</div></div>
                            <div class="wiz-stat-box"><span class="wiz-stat-num" id="s-ltr">0</span><div class="wiz-stat-lbl">LTR</div></div>
                            <div class="wiz-stat-box"><span class="wiz-stat-num" id="s-auto">0</span><div class="wiz-stat-lbl">AUTO</div></div>
                        </div>
                        <div class="wiz-btn-row" style="margin-top:11px">
                            <button class="wiz-btn btn-red" id="wiz-reset-stats">${T.resetStats}</button>
                        </div>
                    </div>
                </div>

                <!-- HISTORY -->
                <div class="wiz-tc" id="rtlwiz-tc-history">
                    <div class="wiz-sec">
                        <div class="wiz-sec-title">${T.last50}</div>
                        <div id="wiz-history-list"></div>
                        <div class="wiz-btn-row" style="margin-top:11px">
                            <button class="wiz-btn btn-red" id="wiz-clear-history">${T.clearHistory}</button>
                        </div>
                    </div>
                </div>

                <div class="wiz-btn-row" style="margin-top:6px">
                    <button class="wiz-btn btn-gray" id="wiz-close">${T.close}</button>
                </div>
                <p class="wiz-privacy">${T.privacyNote} <a href="${PRIVACY_URL}" target="_blank" rel="noopener noreferrer">${T.privacyLink}</a></p>
            `;

            document.body.appendChild(panel);

            panel.querySelectorAll('.wiz-lang-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const lang = btn.dataset.lang;
                    if (lang === uiLang) return;
                    uiLang = lang;
                    save('rtlwiz_ui_lang', uiLang);
                    rebuildPanel();
                });
            });

            // Inline onclick attributes would run in the page's own world, where
            // these functions do not exist (and strict CSPs block them), so
            // clicks are delegated from here instead.
            panel.addEventListener('click', e => {
                const el = e.target.closest('[data-tab], [data-mode], [data-theme], [data-site]');
                if (!el) return;
                const d = el.dataset;
                if (d.tab)        showTab(d.tab);
                else if (d.mode)  setMode(d.mode);
                else if (d.theme) applyTheme(d.theme);
                else              removeSite(d.site);
            });

            function showTab(name) {
                panel.querySelectorAll('.wiz-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === name));
                panel.querySelectorAll('.wiz-tc').forEach(c => c.classList.toggle('active', c.id === 'rtlwiz-tc-' + name));
                if (name==='stats')   renderStats();
                if (name==='history') renderHistory();
                if (name==='sites')   renderSites();
            }

            function removeSite(site) {
                excludedSites = excludedSites.filter(s => s !== site);
                save(EXCLUDED_KEY, excludedSites);
                renderSites();
                syncExclusion();
            }

            function renderStats() {
                document.getElementById('s-total').textContent = stats.switches;
                document.getElementById('s-rtl').textContent   = stats.rtl;
                document.getElementById('s-ltr').textContent   = stats.ltr;
                document.getElementById('s-auto').textContent  = stats.auto;
            }

            function renderHistory() {
                const list = document.getElementById('wiz-history-list');
                list.innerHTML = switchHistory.length
                    ? switchHistory.map(h => `
                        <div class="wiz-hist-item">
                            <span style="color:#9494a6">${h.time.split(',')[1]||h.time}</span>
                            <span class="wiz-hist-badge">${h.from}→${h.to}</span>
                        </div>`).join('')
                    : `<div class="wiz-empty">${T.noHistory}</div>`;
            }

            function renderSites() {
                const list = document.getElementById('wiz-sites-list');
                list.innerHTML = excludedSites.length
                    ? excludedSites.map(s => `
                        <div class="wiz-site-item">
                            <span style="color:#aaa">${escapeHTML(s)}</span>
                            <button class="wiz-site-rm" data-site="${escapeHTML(s)}">${T.remove}</button>
                        </div>`).join('')
                    : `<div class="wiz-empty">${T.noSites}</div>`;
            }

            // ── Wiring ────────────────────────────────────────────────────
            const posEl = document.getElementById('wiz-pos');
            posEl.value = buttonPosition;
            posEl.addEventListener('change', function() {
                buttonPosition = this.value;
                save('rtlwiz_position', buttonPosition);
                refreshWidget();
            });

            document.getElementById('wiz-size').addEventListener('input', function() {
                buttonSize = parseInt(this.value);
                document.getElementById('wiz-size-val').textContent = buttonSize;
                save('rtlwiz_size', buttonSize);
                refreshWidget();
            });

            document.getElementById('wiz-color').addEventListener('change', function() {
                buttonColor = this.value;
                save('rtlwiz_color', buttonColor);
                refreshWidget();
            });

            const toggleMap = {
                'wiz-widget-visible': () => {
                    widgetVisible = !widgetVisible;
                    save('rtlwiz_widget_visible', widgetVisible);
                    refreshWidget();
                },
                'wiz-sound':   () => { soundEnabled   = !soundEnabled;   save('rtlwiz_sound',    soundEnabled); },
                'wiz-auto':    () => { autoDetect      = !autoDetect;      save('rtlwiz_auto',     autoDetect); pruneFields(); },
                'wiz-autolang':() => { autoLangDetect  = !autoLangDetect;  save('rtlwiz_autolang', autoLangDetect); },
                'wiz-dark':    () => { darkMode         = !darkMode;        save('rtlwiz_dark',     darkMode); refreshWidget(); },
                'wiz-focus':   () => { focusMode        = !focusMode;       save('rtlwiz_focus',    focusMode); applyFocusMode(focusMode); },
                'wiz-dev':     () => { devMode          = !devMode;         save('rtlwiz_dev',      devMode); },
            };
            Object.entries(toggleMap).forEach(([id, fn]) => document.getElementById(id)?.addEventListener('change', fn));

            document.getElementById('wiz-export').addEventListener('click', exportSettings);
            document.getElementById('wiz-import').addEventListener('click', () => document.getElementById('wiz-import-file').click());
            document.getElementById('wiz-import-file').addEventListener('change', function() { if (this.files[0]) importSettings(this.files[0]); });

            document.getElementById('wiz-add-site').addEventListener('click', () => {
                const site = normalizeHost(document.getElementById('wiz-new-site').value.trim());
                if (site && !excludedSites.map(normalizeHost).includes(site)) {
                    excludedSites.push(site);
                    save(EXCLUDED_KEY, excludedSites);
                    document.getElementById('wiz-new-site').value = '';
                    renderSites();
                    showToast('Excluded: ' + escapeHTML(site), '#c0392b');
                    // Apply to the current page now, not after a reload.
                    syncExclusion();
                }
            });

            document.getElementById('wiz-reset-stats').addEventListener('click', () => {
                stats = { switches:0, rtl:0, ltr:0, auto:0, off:0 };
                enqueueWrite(() => chrome.storage.local.set({ rtlwiz_stats: { switches:0, rtl:0, ltr:0, auto:0, off:0 } }));
                renderStats();
                showToast('Stats reset', '#555');
            });

            document.getElementById('wiz-clear-history').addEventListener('click', () => {
                switchHistory = [];
                enqueueWrite(() => chrome.storage.local.set({ rtlwiz_history: [] }));
                renderHistory();
                showToast('History cleared', '#555');
            });

            document.getElementById('wiz-close').addEventListener('click', () => panel.style.display = 'none');

            const onDocClick = e => {
                // composedPath() still lists the panel when the clicked button
                // was replaced during the click (language switch, site removal).
                const inOurUI = e.composedPath().some(n => n.id === 'rtlwiz-panel' || n.id === 'rtlwiz-pill');
                if (!inOurUI) panel.style.display = 'none';
            };
            document.addEventListener('click', onDocClick);
            panel._onDocClick = onDocClick;
        }

        // ══════════════════════════════════════════════════════════════
        // PERSISTENCE (SPA-safe)
        // ══════════════════════════════════════════════════════════════
        // After an extension reload this page's copy is orphaned and
        // chrome.runtime.id becomes undefined; stop polling instead of
        // throwing on every tick.
        const widgetTimer = setInterval(() => {
            if (!extensionAlive()) { clearInterval(widgetTimer); return; }
            buildWidget();
        }, 700);
        setTimeout(buildWidget, 200);
        setTimeout(buildWidget, 800);
        setTimeout(buildWidget, 1600);

        // ══════════════════════════════════════════════════════════════
        // KEYBOARD SHORTCUTS
        // ══════════════════════════════════════════════════════════════
        // Ctrl+Shift+R is left alone: it is the browser's own full reload.
        const SHORTCUT_CODES = { Digit1: '1', Digit2: '2', Digit3: '3', Digit4: '4' };
        document.addEventListener('keydown', e => {
            if (!e.ctrlKey || !e.shiftKey) return;
            // Match e.code, not e.key: with Shift held, US layouts report
            // '!' for the 1 key, so e.key never equals '1' there.
            const key = SHORTCUT_CODES[e.code];
            if (!key || siteExcluded) return;
            e.preventDefault();
            switch (key) {
                case '1': setMode('OFF');  break;
                case '2': setMode('RTL');  break;
                case '3': setMode('LTR');  break;
                case '4': setMode('AUTO'); break;
            }
        });

        // ══════════════════════════════════════════════════════════════
        // AUTO-DETECT ON TYPING  (all 11 RTL scripts)
        // Only the field being typed in changes; the page keeps its mode.
        // Fields are marked with one attribute and styled from a stylesheet:
        // rich text editors (ProseMirror, Lexical, Quill) ignore attributes on
        // their root element but undo changes made to the nodes inside it.
        // ══════════════════════════════════════════════════════════════
        const FIELD_ATTR   = 'data-rtlwiz-field';
        const CODE_EDITORS = '.cm-editor, .CodeMirror, .monaco-editor, .ace_editor, pre, code';

        // The text field an event belongs to, or null if it is not one we handle.
        function findTextField(el) {
            if (!(el instanceof HTMLElement)) return null;
            if (el.isContentEditable) {
                while (el.parentElement?.isContentEditable) el = el.parentElement;
                // A fully editable page is a document, not a text field.
                if (el === document.body || el === document.documentElement) return null;
            } else if (el.tagName === 'INPUT') {
                // Emails, passwords, URLs and numbers are always left-to-right.
                if (!['text', 'search'].includes(el.type)) return null;
            } else if (el.tagName !== 'TEXTAREA') {
                return null;
            }
            return el.closest(CODE_EDITORS) || el.closest('[id^="rtlwiz"]') ? null : el;
        }

        // AUTO mode covers rich text editors even with the typing option off,
        // because their paragraphs are page content like any other.
        function fieldDetectionOn(el) {
            return !siteExcluded && (autoDetect || (currentMode === 'AUTO' && el.isContentEditable));
        }

        // Text without whitespace and the invisible characters editors insert.
        // The start of a long document is enough to tell its direction.
        function fieldText(el) {
            const raw = el.isContentEditable ? el.textContent : el.value;
            return raw.slice(0, 5000).replace(/[\s\u200B\u2060\uFEFF]/g, '');
        }

        // Unmarks fields that were emptied (message sent) or are switched off.
        function pruneFields() {
            document.querySelectorAll('[' + FIELD_ATTR + ']').forEach(el => {
                if (!fieldDetectionOn(el) || !fieldText(el)) el.removeAttribute(FIELD_ATTR);
            });
        }

        function injectFieldCSS() {
            if (document.getElementById('rtlwiz-field-style')) return;
            const css = document.createElement('style');
            css.id = 'rtlwiz-field-style';
            // The repeated attribute outranks the RTL/LTR mode rules.
            const f = d => `[${FIELD_ATTR}="${d}"][${FIELD_ATTR}][${FIELD_ATTR}]`;
            css.textContent = ['rtl', 'ltr'].map(d => `
                ${f(d)}, ${f(d)} * { direction: ${d} !important; }
                ${f(d)}, ${f(d)} :not([style*="text-align"], [class*="align"]) { text-align: start !important; }
            `).join('') + `
                [${FIELD_ATTR}][${FIELD_ATTR}][${FIELD_ATTR}][${FIELD_ATTR}] :is(pre, code, pre *, code *) {
                    direction: ltr !important;
                }
            `;
            document.head.appendChild(css);
        }

        // Returns the direction if it changed, otherwise null.
        function updateField(el) {
            if (!fieldDetectionOn(el)) return null;
            const text = fieldText(el);
            if (!text) { el.removeAttribute(FIELD_ATTR); return null; }
            if (text.length < 3) return null;

            const rtlCount = (text.match(RTL_REGEX_G) || []).length;
            const ltrCount = (text.match(/[a-zA-Z]/g) || []).length;
            const detected = rtlCount > ltrCount ? 'rtl' : ltrCount > rtlCount ? 'ltr' : null;
            if (!detected || el.getAttribute(FIELD_ATTR) === detected) return null;

            const changed = getComputedStyle(el).direction !== detected;
            // An editor's paragraphs can differ from its root, so mark it anyway.
            if (!changed && !el.isContentEditable) return null;
            injectFieldCSS();
            el.setAttribute(FIELD_ATTR, detected);
            return changed ? detected : null;
        }

        function handleTyping(target) {
            const el = findTextField(target);
            if (!el) return;
            const changed = updateField(el);
            const script  = changed === 'rtl' && autoDetect ? detectScript(fieldText(el)) : null;
            if (script) showToast('🔍 ' + SCRIPT_NAMES[script], MODE_COLORS.RTL);
        }
        document.addEventListener('input', e => handleTyping(e.target));

        // Some editors (Lexical) cancel the native edit, so no input event
        // fires, and chat apps clear the box from code after sending. Look
        // again shortly after each key press, paste, or click.
        ['keyup', 'paste', 'click'].forEach(type => document.addEventListener(type, e => {
            const target = e.target;
            setTimeout(() => { handleTyping(target); pruneFields(); }, 100);
        }, true));
    }

})();
