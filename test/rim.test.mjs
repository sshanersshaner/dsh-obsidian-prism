import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import test from 'node:test';
import vm from 'node:vm';
const read = file => readFile(new URL('../' + file, import.meta.url), 'utf8');
const [crystalSource, rimSource, adapter] = await Promise.all([read('vendor/crystal-prism.js'), read('vendor/prism-rim.js'), read('src/rim-effects.js')]);
const evaluate = (source, expression) => vm.runInNewContext(source + '\n;' + expression);
const crystal = evaluate(crystalSource, 'createPrismCrystal')({});
const values = () => ({
  accent: ['', 'default', 'warm', 'alabaster', 'cobalt', 'iris', 'amber', 'mono', 'monochrome'].map(crystal.resolveCrystalAccentCode),
  proximity: [-2001, -105, -52.5, 0, 20, 40, 82, 130, 210, 310, NaN].flatMap(x => [-140, -52.5, 0, 14, 80, 150].map(y => crystal.computeProximityFactor(x, y, 210, 28))),
  glints: [0, .25, .7, 1, 2.5, 10, 30].flatMap(t => [false, true].map(reduced => crystal.evaluateDeterministicGlints(t, reduced))),
});
const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');

test('original crystal optics retain deterministic proximity, spectrum and glints', async () => {
  let upstream;
  try { upstream = await read('../upstream/obsidian-prism/crystal-prism-core.js'); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  const actual = values();
  assert.equal(hash(actual), '159d8c8c47bca5f6926a535335fe22532a64e3807e68e8aa2737d60323493214');
  if (upstream) {
    const original = vm.runInNewContext(upstream + '\n;module.exports', { module: { exports: {} } });
    for (const x of [-2010, -106, -50, 0, 20, 100, 210, 260, 400]) for (const y of [-150, -52, 0, 14, 80, 150]) {
      assert.equal(crystal.computeProximityFactor(x, y, 210, 28), original.computeProximityFactor(x, y, 210, 28));
    }
    for (const t of [0, .25, .7, 1, 10, 100]) assert.equal(JSON.stringify(crystal.evaluateDeterministicGlints(t)), JSON.stringify(original.evaluateDeterministicGlints(t)));
    for (const name of ['VS_SRC', 'FS_SRC']) {
      const shader = source => source.match(new RegExp('const ' + name + ' = `([\\s\\S]*?)`;'))?.[1];
      assert.equal(shader(crystalSource), shader(upstream));
    }
    const fallback = source => source.slice(source.indexOf('  function drawFallback2D('), source.indexOf('\n  /**', source.indexOf('  function drawFallback2D(')));
    assert.equal(fallback(crystalSource), fallback(upstream));
    const originalRim = await read('../upstream/obsidian-prism/prism-rim-canvas.js');
    const painter = source => source.slice(source.indexOf('    const strokeRR ='), source.indexOf('\n    const isSk =') > 0 ? source.indexOf('\n    const isSk =') : source.indexOf('\n  function createRenderer(')).replace('      if (dragOff()) return true;\n', '').trim();
    assert.equal(painter(rimSource), painter(originalRim));
  }
});

test('composer rim follows card coordinates and radius, pauses and cleans up without crystal allocation', () => {
  // Scheduler/event and renderer boundary doubles; no DOM, canvas painting or visual claims.
  const target = () => {
    const listeners = new Map();
    return {
      listeners,
      addEventListener(name, callback, options) { listeners.set(name, { callback, options }); },
      removeEventListener(name, callback) { if (listeners.get(name)?.callback === callback) listeners.delete(name); },
      emit(name, event = {}) { listeners.get(name)?.callback({ type: name, ...event }); },
    };
  };
  const window = target(), document = target(), reduced = Object.assign(target(), { matches: false });
  const frames = new Map(), draws = [];
  let nextId = 0, disposed = 0;
  Object.assign(window, {
    matchMedia: () => reduced,
    requestAnimationFrame(callback) { const id = ++nextId; frames.set(id, callback); return id; },
    cancelAnimationFrame(id) { frames.delete(id); },
  });
  Object.assign(document, { defaultView: window, hidden: false, hasFocus: () => true, documentElement: target() });
  let rect = { left: 40, top: 200, width: 800, height: 130, right: 840, bottom: 330 };
  const canvas = { ownerDocument: document, isConnected: true, width: 800, height: 130, getBoundingClientRect: () => rect };
  const mount = vm.runInNewContext(adapter + '\n;mountPrismRim', {
    createPrismRim: () => ({ createRenderer(node) {
      assert.equal(node, canvas);
      return { draw: (...args) => draws.push(args), dispose() { disposed++; } };
    } }),
    createPrismCrystal() { assert.fail('composer rim must not allocate the model slider crystal'); },
  });
  const step = now => {
    assert.equal(frames.size, 1);
    const [id, callback] = frames.entries().next().value;
    frames.delete(id); callback(now);
  };
  const controls = mount(canvas, { getState: () => ({ isDark: false, lightPalette: 'alabaster', cornerRadius: 28 }) });
  assert.equal(window.listeners.get('pointermove').options.passive, true);
  assert.equal(window.listeners.get('pointermove').options.capture, true);
  window.emit('pointermove', { clientX: 75, clientY: 215 });
  step(100);
  assert.equal(JSON.stringify(draws[0][0]), JSON.stringify({ x: 35, y: 15 }));
  assert.equal(draws[0][1], rect);
  assert.equal(JSON.stringify(draws[0][2]), JSON.stringify({ isDark: false, toneKey: 'warm', ambientIntensity: 1, cornerRadius: 28 }));
  rect = { ...rect, left: 50, top: 220 };
  step(120);
  assert.equal(JSON.stringify(draws[1][0]), JSON.stringify({ x: 25, y: -5 }));
  window.emit('pointermove', { clientX: -1000, clientY: -1000 });
  step(140);
  assert.equal(draws[2][0], null);
  window.emit('blur');
  assert.equal(frames.size, 0);
  assert.equal(disposed, 1);
  assert.equal(canvas.width, 0);
  window.emit('focus');
  step(160);
  controls.dispose(); controls.dispose();
  assert.equal(disposed, 2);
  assert.equal(frames.size, 0);
  for (const node of [window, document, document.documentElement, reduced]) assert.equal(node.listeners.size, 0);
});

test('full optics are disabled in eco/off and retain theme spectrum mapping', () => {
  const profile = evaluate(adapter, 'prismRimProfile'), tone = evaluate(adapter, 'prismRimTone');
  for (const tier of ['off', 'subtle', 'standard', 'ultra']) assert.equal(profile('eco', tier).fps, 0);
  assert.equal(profile('full', 'off').fps, 0);
  assert.equal(profile('full', 'subtle').fps, 40);
  assert.equal(profile('full', 'ultra').fps, 60);
  assert.equal(tone({ isDark: true, darkPalette: 'warm' }), 'warm');
  assert.equal(tone({ isDark: false, lightPalette: 'alabaster' }), 'warm');
  assert.equal(tone({ isDark: false, accentTone: 'iris' }), 'iris');
  assert.equal(tone({ isDark: true, darkPalette: 'obsidian' }), 'default');
  const mount = evaluate(adapter, 'mountPrismRim');
  assert.equal(typeof mount(null, { mode: 'eco' }).dispose, 'function');
  assert.doesNotMatch(rimSource + crystalSource, /module\.exports|__agPrism|__agCrystal/);
  assert.doesNotMatch(adapter, /createElement|replaceChild|appendChild|innerHTML|preventDefault\(\).*pointer/);
  assert.match(crystalSource, /dispose\(\{ keepContext = false \}/);
});
