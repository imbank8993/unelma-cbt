const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
require('ts-node').register({ project: path.resolve(__dirname, '../tsconfig.json'), transpileOnly: true });
const { isChunkLoadError, reloadForChunkError } = require('../../web/lib/chunk-reload.ts');

const web = file => fs.readFileSync(path.resolve(__dirname, '../../web', file), 'utf8');

function fakeBrowser({ onLine = true, stored = null } = {}) {
    const store = new Map(stored == null ? [] : [['cbt:chunk-reload-at', String(stored)]]);
    const browser = { reloads: 0 };
    Object.defineProperty(globalThis, 'navigator', { value: { onLine }, configurable: true, writable: true });
    global.window = {
        sessionStorage: { getItem: key => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) },
        location: { reload: () => { browser.reloads += 1; } },
    };
    return browser;
}

test('stale-deploy chunk failures are recognised; ordinary errors are not', () => {
    const named = new Error('x'); named.name = 'ChunkLoadError';
    for (const error of [named, new Error('Loading chunk 4512 failed.\n(error: https://x/_next/static/chunks/4512.js)'),
        new Error('Loading CSS chunk app/dashboard/admin/questions/page failed'), new TypeError('Failed to fetch dynamically imported module: https://x/a.js'),
        new TypeError('Importing a module script failed.')]) {
        assert.equal(isChunkLoadError(error), true, error.message);
    }
    for (const error of [new Error('Cannot read properties of undefined'), new TypeError('Failed to fetch'), null, undefined, 'Loading chunk 1 failed']) {
        assert.equal(isChunkLoadError(error), false, String(error));
    }
});

test('auto reload happens once per cooldown and never while offline', (t) => {
    t.after(() => { delete global.window; delete globalThis.navigator; });
    let browser = fakeBrowser();
    assert.equal(reloadForChunkError(), true);
    assert.equal(reloadForChunkError(), false, 'a second failure right after reload must not loop');
    assert.equal(browser.reloads, 1);

    browser = fakeBrowser({ stored: Date.now() - 60_000 });
    assert.equal(reloadForChunkError(), true, 'an old reload stamp does not block a new deploy');
    assert.equal(browser.reloads, 1);

    browser = fakeBrowser({ onLine: false });
    assert.equal(reloadForChunkError(), false);
    assert.equal(browser.reloads, 0);
});

test('error boundaries are wired: root resets on navigation, dashboard and global fallbacks exist', () => {
    const layout = web('app/layout.tsx');
    assert.match(layout, /<RouteErrorBoundary>/);
    assert.doesNotMatch(layout, /<ErrorBoundary>/);
    const boundary = web('app/components/ui/ErrorBoundary.tsx');
    assert.match(boundary, /resetKey=\{pathname\}/);
    assert.match(boundary, /prevProps\.resetKey !== this\.props\.resetKey/);
    assert.match(boundary, /unhandledrejection/);
    assert.match(web('app/dashboard/error.tsx'), /reloadForChunkError\(\)/);
    const global = web('app/global-error.tsx');
    assert.match(global, /<html/);
    assert.match(global, /reloadForChunkError\(\)/);
});
