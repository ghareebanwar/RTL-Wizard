// RTL Wizard v3.2 — Background Service Worker
// Developed by: Ghareeb Aleleiwi

chrome.runtime.onInstalled.addListener(() => {
    // onInstalled also fires on extension updates, when the old menu items
    // (same ids) may still be registered — clear them first or create()
    // fails with "duplicate id" and the menu silently breaks.
    chrome.contextMenus.removeAll(() => {
        chrome.contextMenus.create({ id:'rtlwiz',        title:'🧙 RTL Wizard',              contexts:['all'] });
        chrome.contextMenus.create({ id:'rtl-rtl',  parentId:'rtlwiz', title:'▶ RTL (Right to Left)', contexts:['all'] });
        chrome.contextMenus.create({ id:'rtl-ltr',  parentId:'rtlwiz', title:'▶ LTR (Left to Right)', contexts:['all'] });
        chrome.contextMenus.create({ id:'rtl-auto', parentId:'rtlwiz', title:'▶ AUTO',                contexts:['all'] });
        chrome.contextMenus.create({ id:'rtl-off',  parentId:'rtlwiz', title:'▶ OFF',                 contexts:['all'] });
        chrome.contextMenus.create({ id:'rtlwiz-sep',   parentId:'rtlwiz', type:'separator',   contexts:['all'] });
        chrome.contextMenus.create({ id:'rtl-settings', parentId:'rtlwiz', title:'⚙ Settings', contexts:['all'] });
    });
});

// Internal browser pages and extension stores refuse injection; nothing to do there.
const ignoreBlockedPage = () => {};

const modeMap = { 'rtl-rtl':'RTL', 'rtl-ltr':'LTR', 'rtl-auto':'AUTO', 'rtl-off':'OFF' };

chrome.action.onClicked.addListener((tab) => {
    chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
            if (typeof window.rtlwizCycle === 'function') {
                window.rtlwizCycle();
            }
        }
    }).catch(ignoreBlockedPage);
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === 'rtl-settings') {
        chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: () => {
                if (typeof window.rtlwizOpenPanel === 'function') {
                    window.rtlwizOpenPanel();
                }
            }
        }).catch(ignoreBlockedPage);
        return;
    }

    const mode = modeMap[info.menuItemId];
    if (!mode) return;
    chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: (m) => {
            // rtlwizSetMode is exposed globally by content.js as soon as it
            // initializes — call it directly instead of hunting for panel
            // buttons that only exist after the settings panel has been
            // opened at least once.
            if (typeof window.rtlwizSetMode === 'function') {
                window.rtlwizSetMode(m);
            }
        },
        args: [mode]
    }).catch(ignoreBlockedPage);
});
