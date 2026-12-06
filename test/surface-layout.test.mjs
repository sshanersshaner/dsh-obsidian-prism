import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const source = await readFile(new URL('../src/surface-layout.js', import.meta.url), 'utf8');
const { projectPrismCardBounds: project, observePrismComposer: observe } = vm.runInNewContext(
  source + '\n;({ projectPrismCardBounds, observePrismComposer })');
const plain = value => value === null ? null : { ...value };
const rect = (left = 0, top = 0, width = 800, height = 600) => ({ left, top, width, height });

test('pet roof layering and pointer rules retain static structure (not a browser hit-test)', async () => {
  const skin = (await readFile(new URL('../src/skin.css', import.meta.url), 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '');
  const mascot = (await readFile(new URL('../src/mascot.css', import.meta.url), 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '');
  const roof = skin.match(/^\s*\.ps-pet-roof\s*\{([^}]*)\}/m);
  assert.ok(roof, 'roof rule must exist');
  assert.match(roof[1], /(?:^|;)\s*position:\s*absolute\s*;/);
  assert.match(roof[1], /(?:^|;)\s*pointer-events:\s*none\s*;/);
  const roofLayer = Number(roof[1].match(/(?:^|;)\s*z-index:\s*(\d+)\s*;/)?.[1]);
  assert.ok(roofLayer > 9 && roofLayer < 100, 'roof layer must be above 9 and below 100');
  assert.match(mascot, /^\s*\.ps-mascot-stage\s*\{[^}]*\bpointer-events:\s*none\s*;/m);
  assert.match(mascot, /^\s*\.ps-mascot-stage\s+\.ag-v2-mascot-actor\s*\{[^}]*\bpointer-events:\s*auto\s*;/m);
  assert.match(mascot, /^\s*\.ps-mascot-stage\s+\.ag-v2-mini-crab-canvas\s*\{[^}]*\bpointer-events:\s*auto\s*;/m);
  const wrappers = skin.match(/^\s*\.ps-conversation-surface\s*,\s*\.ps-surface-content\s*\{([^}]*)\}/m);
  assert.ok(wrappers, 'exact scene/content wrapper joint rule must exist');
  assert.doesNotMatch(wrappers[1], /(?:^|;)\s*(?:z-index|isolation|transform)\s*:/);
});

test('composer bounds convert scaled viewport coordinates to local CSS units', () => {
  assert.deepEqual(plain(project(rect(100, 200, 1000, 1000), rect(300, 400, 500, 100), 800, 500, 28)),
    { left: 160, top: 100, width: 400, height: 50, radius: 25 });
  assert.deepEqual(plain(project(rect(20, 40, 400, 300), rect(40, 200, 300, 80), 800, 600, 16)),
    { left: 40, top: 320, width: 600, height: 160, radius: 16 });
});

test('composer bounds preserve off-surface positions and follow independent movement and size', () => {
  const first = plain(project(rect(100, 200), rect(80, 150, 200, 100), 800, 600, 28));
  assert.deepEqual(first, { left: -20, top: -50, width: 200, height: 100, radius: 28 });
  assert.deepEqual(plain(project(rect(150, 250), rect(130, 200, 200, 100), 800, 600, 28)), first);
  assert.deepEqual(plain(project(rect(100, 200), rect(110, 170, 300, 120), 800, 600, 28)),
    { left: 10, top: -30, width: 300, height: 120, radius: 28 });
});

test('empty or invalid measurement cannot produce stale or infinite composer bounds', () => {
  for (const size of [0, -1, NaN, Infinity]) {
    assert.equal(project(rect(0, 0, size), rect(), 800, 600), null);
    assert.equal(project(rect(), rect(0, 0, 200, size), 800, 600), null);
    assert.equal(project(rect(), rect(), size, 600), null);
  }
  assert.equal(project(null, rect(), 800, 600), null);
  assert.deepEqual(plain(project(rect(), rect(0, 0, 100, 80), 800, 600, Infinity)),
    { left: 0, top: 0, width: 100, height: 80, radius: 0 });
});

test('composer observer coalesces events, rebinds card measurements and tears down idempotently', () => {
  // Measurement/observer boundaries only: no DOM tree, React, rendering or visual claims.
  const eventTarget = () => ({
    listeners: new Map(),
    addEventListener(name, callback, options) { this.listeners.set(name, { callback, options }); },
    removeEventListener(name, callback) { if (this.listeners.get(name)?.callback === callback) this.listeners.delete(name); },
  });
  const window = eventTarget(), frames = new Map(), resizes = [], mutations = [], output = [];
  let nextId = 0, styleReads = 0;
  Object.assign(window, {
    requestAnimationFrame(callback) { const id = ++nextId; frames.set(id, callback); return id; },
    cancelAnimationFrame(id) { frames.delete(id); },
    getComputedStyle(node) { styleReads++; return node.style; },
    ResizeObserver: class {
      constructor(callback) { this.callback = callback; this.observed = new Set(); resizes.push(this); }
      observe(node) { this.observed.add(node); }
      unobserve(node) { this.observed.delete(node); }
      disconnect() { this.observed.clear(); this.disconnected = true; }
    },
    MutationObserver: class {
      constructor(callback) { this.callback = callback; mutations.push(this); }
      observe(node, options) { this.node = node; this.options = options; }
      disconnect() { this.disconnected = true; }
    },
  });
  const node = bounds => ({
    isConnected: true, bounds, style: { display: 'block', visibility: 'visible', borderRadius: '24px' },
    getBoundingClientRect() { return this.bounds; },
  });
  const firstCard = node(rect(50, 250, 700, 100));
  let currentCard = firstCard;
  const surface = Object.assign(eventTarget(), node(rect()), {
    ownerDocument: { defaultView: window }, clientWidth: 800, clientHeight: 600,
    querySelector(selector) { assert.equal(selector, '[data-composer-card]'); return currentCard; },
  });
  const controller = observe(surface, bounds => output.push(plain(bounds)));
  assert.deepEqual(output, [{ left: 50, top: 250, width: 700, height: 100, radius: 24 }]);
  assert.equal(surface.listeners.get('scroll').options.capture, true);
  assert.equal(surface.listeners.get('scroll').options.passive, true);
  assert.equal(mutations[0].options.childList, true);
  assert.equal(mutations[0].options.subtree, true);
  const flush = () => {
    assert.equal(frames.size, 1);
    const [id, callback] = frames.entries().next().value;
    frames.delete(id); callback();
    assert.equal(frames.size, 0, 'measurement must not perpetually schedule another frame');
  };
  resizes[0].callback(); mutations[0].callback();
  surface.listeners.get('scroll').callback(); window.listeners.get('resize').callback(); controller.refresh();
  assert.equal(frames.size, 1);
  const reads = styleReads;
  flush(); assert.equal(styleReads, reads + 2); assert.equal(output.length, 1);
  firstCard.bounds = rect(70, 230, 700, 100);
  controller.refresh(); flush(); assert.equal(output.at(-1).left, 70);
  currentCard = node(rect(80, 240, 650, 120));
  mutations[0].callback(); flush();
  assert.equal(resizes[0].observed.has(firstCard), false);
  assert.equal(resizes[0].observed.has(currentCard), true);
  const transition = (name, target = currentCard, propertyName = 'border-radius') =>
    surface.listeners.get(name).callback({ target, propertyName });
  assert.equal(surface.listeners.get('transitionend').options.capture, true);
  assert.equal(surface.listeners.get('transitioncancel').options.passive, true);
  transition('transitionend', firstCard);
  transition('transitionend', currentCard, 'opacity');
  assert.equal(frames.size, 0, 'ignore transitions on old cards or unrelated properties');
  currentCard.style.borderRadius = '12px';
  transition('transitionend'); flush(); assert.equal(output.at(-1).radius, 12);
  currentCard.style.borderRadius = '16px';
  transition('transitioncancel', currentCard, 'border-top-left-radius');
  transition('transitionend', currentCard, 'border-bottom-right-radius');
  assert.equal(frames.size, 1);
  flush(); assert.equal(output.at(-1).radius, 16);
  currentCard.style.visibility = 'hidden';
  controller.refresh(); flush(); assert.equal(output.at(-1), null);
  const count = output.length;
  controller.refresh(); flush(); assert.equal(output.length, count);
  currentCard.style.visibility = 'visible'; currentCard.isConnected = false;
  controller.refresh(); flush(); assert.equal(output.length, count);
  currentCard = null;
  mutations[0].callback(); flush(); assert.equal(resizes[0].observed.size, 1);
  controller.refresh(); assert.equal(frames.size, 1);
  controller.dispose(); controller.dispose();
  assert.equal(frames.size, 0);
  assert.equal(resizes[0].disconnected, true); assert.equal(mutations[0].disconnected, true);
  assert.equal(surface.listeners.size, 0); assert.equal(window.listeners.size, 0);
  controller.refresh(); resizes[0].callback(); mutations[0].callback();
  assert.equal(frames.size, 0);
});
