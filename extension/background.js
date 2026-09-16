// AI Ninja Background Script

// Configure the side panel to open when the extension action is clicked
// This is the primary way to access the sidebar UI
chrome.sidePanel
    .setPanelBehavior({
        openPanelOnActionClick: true
    })
    .catch((error) => console.error('AI Ninja Side Panel Error:', error));


// --- Declarative Net Request Rules ---
// These rules are necessary to allow certain websites (especially AI services)
// to be embedded within an iframe, by removing restrictive headers like
// X-Frame-Options and Content-Security-Policy, and modifying request headers.
// Note: This might not work for all websites or could have unintended side effects.
// It's a common technique for embedding sites that otherwise prevent it.

const NINJA_EMBED_RULE_ID = 101;

const applyNinjaEmbeddingRules = () => {
    const rules = [{
        id: NINJA_EMBED_RULE_ID,
        priority: 1,
        action: {
            type: 'modifyHeaders',
            responseHeaders: [
                { header: 'Content-Security-Policy', operation: 'remove' },
                { header: 'content-security-policy', operation: 'remove' },
                { header: 'X-Frame-Options', operation: 'remove' },
                { header: 'x-frame-options', operation: 'remove' },
                { header: 'Frame-Options', operation: 'remove' },
                { header: 'Content-Security-Policy-Report-Only', operation: 'remove' },
                { header: 'Cross-Origin-Embedder-Policy', operation: 'remove' },
                { header: 'cross-origin-embedder-policy', operation: 'remove' },
                { header: 'Cross-Origin-Opener-Policy', operation: 'remove' },
                { header: 'cross-origin-opener-policy', operation: 'remove' },
                { header: 'Cross-Origin-Resource-Policy', operation: 'remove' },
                { header: 'cross-origin-resource-policy', operation: 'remove' }
            ],
            requestHeaders: [
                { header: 'Sec-Fetch-Dest', operation: 'set', value: 'document' },
                { header: 'Sec-Fetch-Mode', operation: 'set', value: 'navigate' },
                { header: 'Sec-Fetch-Site', operation: 'set', value: 'none' }
            ]
        },
        condition: {
            resourceTypes: ['sub_frame']
        }
    }];

    // Update dynamic rules (persistent across worker restarts)
    chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: [NINJA_EMBED_RULE_ID],
        addRules: rules
    }, () => {
        if (chrome.runtime.lastError) {
            console.error('Error updating dynamic rules:', chrome.runtime.lastError);
        } else {
            console.log('AI Ninja dynamic embedding rules updated successfully.');
        }
    });
};


// --- Extension Lifecycle Listeners ---

// Apply rules and open the help page when the extension is first installed
chrome.runtime.onInstalled.addListener((details) => {
    console.log('AI Ninja Sidebar installed.', details.reason);
    // Apply session rules immediately
    applyNinjaEmbeddingRules();

    // Open the help/disclaimer page on initial install
    if (details.reason === 'install') {
        console.log('Opening Help Scroll on install.');
        chrome.tabs.create({
            url: chrome.runtime.getURL('help.html') // Opens help.html from extension package
        });
    }
    // You could also handle 'update' reason if you need to notify users of changes
    // if (details.reason === 'update') { ... }
});

// Set custom Cyber-Ninja goodbye page hosted on GitHub Pages upon uninstall
chrome.runtime.setUninstallURL('https://seif4d.github.io/ai-sidebar/goodbye.html');

// Apply rules when the browser starts
// This ensures rules are active even after browser restart
chrome.runtime.onStartup.addListener(() => {
    console.log('AI Ninja Sidebar starting up. Applying rules...');
    applyNinjaEmbeddingRules();
});

// Apply rules immediately on script evaluation
applyNinjaEmbeddingRules();

console.log('AI Ninja Background script active.');