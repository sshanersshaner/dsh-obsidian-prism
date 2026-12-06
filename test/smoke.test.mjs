import { readFile, stat, glob } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import assert from 'node:assert/strict';
import { PRISM_DEFAULTS, normalizePrism, prismTokens, createPrismStore } from '../src/preferences.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => readFile(path.join(root, file), 'utf8');

test('preferences reject malformed or unknown values and map all four source palettes', () => {
  for (const raw of [null, [], 'bad', 4, { enabled: 'false', motion: 'turbo', accent: '__proto__', mascot: 'bad' }]) {
    assert.deepEqual(normalizePrism(raw), PRISM_DEFAULTS);
  }
  const tokens = prismTokens(PRISM_DEFAULTS);
  assert.deepEqual(tokens['--dsw-alias-bg-base'], { light: '#F4F7FB', dark: '#0B0B0E' });
  const warm = prismTokens({ darkPalette: 'warm', lightPalette: 'alabaster', corners: 'sharp' });
  assert.deepEqual(warm['--dsw-alias-bg-base'], { light: '#F6F4EE', dark: '#141413' });
  assert.deepEqual(warm['--dsw-alias-brand-primary'], { light: '#C25934', dark: '#D97757' });
  assert.deepEqual(warm['--dsw-radius-panel'], { light: '16px', dark: '16px' });
  for (const accent of ['follow', 'cobalt', 'iris', 'amber', 'mono']) {
    const output = prismTokens({ accent });
    assert.equal(Object.keys(output).length, 21);
    for (const modes of Object.values(output)) {
      assert.equal(typeof modes.light, 'string'); assert.equal(typeof modes.dark, 'string');
    }
  }
});

test('primary button text retains 4.5:1 contrast for every shipped palette/accent', () => {
  const luminance = hex => {
    const rgb = hex.slice(1).match(/../g).map(part => parseInt(part, 16) / 255)
      .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
    return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722;
  };
  for (const darkPalette of ['obsidian', 'warm']) for (const lightPalette of ['crystal', 'alabaster']) {
    for (const accent of ['follow', 'cobalt', 'iris', 'amber', 'mono']) {
      const tokens = prismTokens({ darkPalette, lightPalette, accent });
      for (const mode of ['light', 'dark']) {
        const fg = luminance(tokens['--dsw-alias-label-primary-foreground'][mode]);
        const bg = luminance(tokens['--dsw-alias-brand-primary'][mode]);
        assert.ok((Math.max(fg, bg) + .05) / (Math.min(fg, bg) + .05) >= 4.5, `${darkPalette}/${lightPalette}/${accent}/${mode}`);
      }
    }
  }
});

// A storage-only boundary double: no DOM, React rendering, canvas or visual claims.
function storageWindow(initial = null) {
  let value = initial;
  const handlers = new Map();
  return {
    localStorage: { getItem: () => value, setItem: (_key, next) => { value = next; } },
    addEventListener: (name, fn) => handlers.set(name, fn),
    removeEventListener: (name, fn) => { if (handlers.get(name) === fn) handlers.delete(name); },
    external(next) { value = next; handlers.get('storage')?.({ key: 'dsh-prism:appearance:v1' }); },
    handlers,
  };
}
test('full and eco mode migrate old settings without changing motion or companion choices', () => {
  const old = { enabled: false, darkPalette: 'warm', lightPalette: 'alabaster', motion: 'off', mascot: 'quad-minis' };
  const migrated = normalizePrism(old);
  assert.equal(migrated.performanceMode, 'full');
  for (const key of Object.keys(old)) assert.equal(migrated[key], old[key]);
  assert.equal(old.performanceMode, undefined);
  assert.equal(normalizePrism({ performanceMode: 'eco', motion: 'ultra' }).performanceMode, 'eco');
  assert.equal(normalizePrism({ performanceMode: 'bad' }).performanceMode, 'full');
  const win = storageWindow(JSON.stringify(old));
  const store = createPrismStore(win);
  store.update({ performanceMode: 'eco' });
  assert.equal(store.getSnapshot().prefs.motion, 'off');
  assert.equal(store.getSnapshot().prefs.mascot, 'quad-minis');
  win.external(JSON.stringify({ ...old, performanceMode: 'full' }));
  assert.equal(store.getSnapshot().prefs.performanceMode, 'full');
  assert.equal(store.getSnapshot().prefs.darkPalette, 'warm');
  store.dispose();
});

test('ripple frequency defaults to medium and persists all four tiers without changing existing preferences', () => {
  const old = { motion: 'ultra', performanceMode: 'eco', mascot: 'minis', ambient: false };
  const win = storageWindow(JSON.stringify(old));
  const store = createPrismStore(win);
  assert.equal(store.getSnapshot().prefs.rippleFrequency, 'medium');
  for (const key of Object.keys(old)) assert.equal(store.getSnapshot().prefs[key], old[key]);
  for (const rippleFrequency of ['low', 'medium', 'high', 'unlimited']) {
    store.update({ rippleFrequency });
    const reloaded = createPrismStore(storageWindow(win.localStorage.getItem()));
    assert.equal(reloaded.getSnapshot().prefs.rippleFrequency, rippleFrequency);
    reloaded.dispose();
    win.external(JSON.stringify({ ...old, rippleFrequency }));
    assert.equal(store.getSnapshot().prefs.rippleFrequency, rippleFrequency);
  }
  for (const rippleFrequency of [null, 500, '', 'invalid', '__proto__']) {
    assert.equal(normalizePrism({ rippleFrequency }).rippleFrequency, 'medium');
  }
  store.reset();
  assert.equal(store.getSnapshot().prefs.rippleFrequency, 'medium');
  store.dispose();
});

test('ripple frequency settings use localized tier names without numeric intervals', async () => {
  const messages = JSON.parse(await read('src/messages.json'));
  const tiers = ['low', 'medium', 'high', 'unlimited'];
  assert.deepEqual(tiers.map(key => messages.zh[key]), ['低', '中', '高', '不限制']);
  for (const lang of ['en', 'zh']) {
    for (const key of ['rippleFrequency', ...tiers]) assert.doesNotMatch(messages[lang][key], /\d/);
  }
  const runtime = await read('src/client-runtime.js');
  assert.ok(runtime.includes("select('rippleFrequency', ['low', 'medium', 'high', 'unlimited'])"));
  assert.ok(runtime.includes('rippleFrequency: prefs.rippleFrequency'));
  assert.ok(runtime.includes('mountPrismAmbient(canvasRef.current, { tier, mode, rippleFrequency,'));
  assert.ok(runtime.includes('[tier, mode, rippleFrequency,'), 'frequency changes restart the ambient effect immediately');
});

test('storage faults preserve usable in-page settings, sync tabs and remove listeners', () => {
  const win = storageWindow('{invalid');
  const store = createPrismStore(win);
  assert.equal(store.getSnapshot().storageIssue, true);
  const initial = store.getSnapshot();
  assert.equal(store.getSnapshot(), initial);
  let changes = 0;
  const unsubscribe = store.subscribe(() => changes++);
  store.update({ motion: 'off', unknown: 'ignored' });
  assert.equal(store.getSnapshot().prefs.motion, 'off');
  assert.equal(store.getSnapshot().storageIssue, false);
  win.external(JSON.stringify({ mascot: 'minis', darkPalette: 'warm' }));
  assert.equal(store.getSnapshot().prefs.mascot, 'minis');
  assert.equal(changes, 2);
  win.localStorage.setItem = () => { throw new Error('quota'); };
  store.update({ enabled: false });
  assert.equal(store.getSnapshot().prefs.enabled, false);
  assert.equal(store.getSnapshot().storageIssue, true);
  store.reset();
  assert.deepEqual(store.getSnapshot().prefs, PRISM_DEFAULTS);
  unsubscribe(); store.dispose();
  assert.equal(win.handlers.size, 0);
  const denied = storageWindow();
  Object.defineProperty(denied, 'localStorage', { get() { throw new Error('denied'); } });
  const unavailable = createPrismStore(denied);
  unavailable.update({ accent: 'iris' });
  assert.equal(unavailable.getSnapshot().prefs.accent, 'iris');
  assert.equal(unavailable.getSnapshot().storageIssue, true);
  unavailable.dispose();
});

test('Client is fresh and factory can load without DOM side effects', async () => {
  execFileSync(process.execPath, ['scripts/build.mjs', '--check'], { cwd: root });
  const client = await read('client.js');
  let definition;
  new vm.Script(client).runInNewContext({ window: { __ModuleLoader__: { load: item => { definition = item; } } } });
  assert.equal(definition.id, 'dsh-prism-skin');
  const plugin = definition.factory(name => { assert.equal(name, 'react'); return {}; });
  assert.deepEqual(Array.from(plugin.inject).sort(), ['locale', 'slots', 'theme']);
  assert.equal(typeof plugin.apply, 'function');
  assert.doesNotMatch(client, /new\s+Function|\beval\s*\(|require\(['"]@deepseek-ai\//);
  assert.match(client, /name: 'conversation\.hero\.frame', id: 'dsh-prism-scene'/);
  assert.match(client, /name: 'conversation\.input\.dock', id: 'dsh-prism-companions', order: 30/);
  assert.match(client, /name: 'plugins\.bundle\.config', key: PRISM_SOURCE/);
  assert.match(client, /rootElement: host/);
  assert.match(client, /stageRef\.current\?\.dispose\(\)/);
  assert.match(client, /effects\.dispose\(\); restoreTokens\(\); style\.remove\(\)/);
});

test('bundle resources, bilingual dictionaries and original notices are complete', async () => {
  const pkg = JSON.parse(await read('package.json'));
  assert.equal(pkg.dsh.client.platform, 'web');
  assert.equal(pkg.license, 'GPL-3.0-only');
  assert.ok(pkg.dsh.client.inject.includes('@deepseek-ai/dsh-client-locale'));
  assert.ok(pkg.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-plugin-manager'));
  for (const resource of pkg.files) {
    const matches = await Array.fromAsync(glob(resource, { cwd: root }));
    assert.ok(matches.length, `Missing packaged resource: ${resource}`);
    await Promise.all(matches.map(file => stat(path.join(root, file))));
  }
  // Hashes of the byte-identical notices at the pinned upstream commit.
  const notices = {
    LICENSE: 'ebdc0e5b7005f8b7597d69cdbf3d11a57d7c8b8fce39236e62e8b90882f4875c',
    NOTICE: '58587f7cc64c7c4c43fa9b7815df5948239f7d190b7f69de5c747315a6f0c807',
    'THIRD_PARTY_NOTICES.md': '21485d4bf02e2361092406946f57bc9a30a6d1ba5c6631efda644b37529d4bb6',
  };
  for (const [name, expected] of Object.entries(notices)) {
    const data = await readFile(path.join(root, name));
    assert.equal(createHash('sha256').update(data).digest('hex'), expected);
  }
  const messages = JSON.parse(await read('src/messages.json'));
  assert.deepEqual(Object.keys(messages.en).sort(), Object.keys(messages.zh).sort());
  for (const lang of ['en', 'zh']) {
    const locale = JSON.parse(await read(`locale/${lang}.json`));
    assert.ok(locale.meta.title && locale.meta.description);
    assert.ok(Object.values(messages[lang]).every(value => typeof value === 'string' && value.trim()));
  }
  const icon = await read('icon.svg');
  assert.match(icon, /<svg\b/); assert.match(icon, /viewBox=/);
  assert.ok(Buffer.byteLength(icon) < 256 * 1024);
  assert.doesNotMatch(icon, /<script|<foreignObject|(?:href|src)=["']https?:/i);
  assert.equal(pkg.exports['./icon'], './icon.svg');
  const css = await read('src/skin.css');
  assert.match(css, /\[data-composer-card\]/);
  assert.match(css, /prefers-reduced-motion: reduce/);
});
