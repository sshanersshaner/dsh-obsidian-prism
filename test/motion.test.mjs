import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFile(path.join(root, file), 'utf8');
const maybeRead = async (file) => {
  try { return await read(file); }
  catch (error) { if (error.code === 'ENOENT') return null; throw error; }
};
const evaluateFactory = (source, expression) => vm.runInNewContext(`${source}\n;${expression}`, {});
const evaluateCommonJs = (source) => vm.runInNewContext(`${source}\n;module.exports`, { module: { exports: {} } });
const digest = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex');

const [motionSource, rippleSource, upstreamMotion, upstreamRipple] = await Promise.all([
  read('vendor/motion.js'), read('vendor/ripple.js'),
  maybeRead('../upstream/obsidian-prism/motion-engine.js'), maybeRead('../upstream/obsidian-prism/ripple-core.js'),
]);

test('spring factory matches checked-in upstream golden fixtures', () => {
  const motion = evaluateFactory(motionSource, 'createPrismMotion')();
  const options = [
    {}, 'snappy', 'gentle',
    { stiffness: 260, damping: 39, mass: 1.2, velocity: -2.4, sampleCount: 56 },
    { stiffness: 72, damping: 3.5, mass: 0.5, velocity: 4.8, restDelta: 0.004, restSpeed: 0.002, sampleCount: 24 },
  ];
  const fixtures = options.map((option) => {
    const { easing, durationMs, samples } = motion.springLinear(option);
    return digest({ easing, durationMs, samples: [...samples] });
  });
  assert.deepEqual(fixtures, [
    'c405773dd99ca861ee50670f0dd8e15aa31eeaa7b0a868d8d2a54347df9bfd52',
    '437cef2ef815a5822692f4d1c2a8f1b924526f89c0e15983fd949ed54f178a6c',
    'a04f1a3e0e601cc45bfef8a94fcb453776e702d2d3505e68af7875ede1f44e19',
    '9d5364d6802f33fb35cad667ca197d9ba0befbe61fdc2aec15df72b3251c0b86',
    '9d672a59fb4148e0d714dd78cdae298a368268645f27e96c3d107f386a0a1d27',
  ]);
  assert.doesNotMatch(motionSource, /module\.exports|__agMotionEngine/);
});

test('spring adapter stays in parity with upstream when source is present', { skip: !upstreamMotion }, () => {
  const adapted = evaluateFactory(motionSource, 'createPrismMotion')();
  const upstream = evaluateCommonJs(upstreamMotion);
  for (const options of [
    {}, 'snappy', 'bouncy', 'gentle', 'micro', 'indicator',
    { stiffness: 260, damping: 39, mass: 1.2, velocity: -2.4, sampleCount: 56 },
    { stiffness: 72, damping: 3.5, mass: 0.5, velocity: 4.8, restDelta: 0.004, restSpeed: 0.002, sampleCount: 24 },
  ]) {
    const actual = adapted.springLinear(options), expected = upstream.springLinear(options);
    assert.equal(actual.easing, expected.easing);
    assert.equal(actual.durationMs, expected.durationMs);
    assert.deepEqual([...actual.samples], [...expected.samples]);
  }
});

test('roof wave timing preserves elapsed time at 14 FPS and bounds catch-up', async () => {
  const source = await read('src/effects.js');
  const advance = evaluateFactory(source, 'advancePrismWaves');
  for (const elapsed of [1 / 14, 1 / 24, 1 / 30, .13, 2]) {
    const calls = [];
    advance({ advance: (seconds, steps) => { calls.push(seconds); assert.equal(steps, 30); } }, elapsed);
    assert.ok(calls.every(seconds => seconds <= .05 + Number.EPSILON && seconds >= 0));
    assert.ok(Math.abs(calls.reduce((sum, seconds) => sum + seconds, 0) - Math.min(elapsed, .15)) < 1e-12);
    assert.ok(calls.length <= 3);
  }
});

test('rendering modes preserve full fidelity while bounding eco work', async () => {
  const source = await read('src/effects.js');
  const profile = evaluateFactory(source, 'prismAmbientProfile');
  for (const tier of ['subtle', 'standard', 'ultra']) {
    const full = profile('full', tier, 3), eco = profile('eco', tier, 3);
    assert.ok(full.fps > eco.fps && full.fps <= 60);
    assert.equal(full.dpr, 2); assert.equal(full.glowDpr, 1.75);
    assert.equal(eco.dpr, 1); assert.equal(eco.full, false);
    assert.ok(full.intensity > eco.intensity);
  }
  assert.equal(profile('full', 'standard', 1).intensity, 1);
  assert.equal(profile('full', 'off', 2).fps, 0);
  assert.equal(profile('eco', 'off', 2).fps, 0);
  assert.equal(profile('full', 'standard', .75).dpr, .75);
});

test('roof spectra follow both palettes and every explicit accent', async () => {
  const spectrum = evaluateFactory(await read('src/effects.js'), 'prismAmbientSpectrum');
  assert.equal(spectrum({}, true), 'default');
  assert.equal(spectrum({ darkPalette: 'warm' }, true), 'warm');
  assert.equal(spectrum({ lightPalette: 'alabaster' }, false), 'warm');
  assert.equal(spectrum({ darkPalette: 'warm', lightPalette: 'crystal' }, false), 'default');
  for (const accent of ['cobalt', 'iris', 'amber', 'mono']) {
    assert.equal(spectrum({ accent, darkPalette: 'warm' }, true), accent);
    assert.equal(spectrum({ accent, lightPalette: 'alabaster' }, false), accent);
  }
});

test('captured background points exclude current composer bounds and other panes', async () => {
  const point = evaluateFactory(await read('src/effects.js'), 'prismRoofPoint');
  const rect = { left: 120, top: 40, width: 640, height: 600 };
  const card = { left: 180, top: 500, width: 520, height: 100 };
  assert.deepEqual(JSON.parse(JSON.stringify(point(rect, 135, 65, [card]))), { x: 15, y: 25 });
  for (const [x, y] of [[119, 40], [761, 60], [150, 39], [150, 641], [NaN, 60], [150, Infinity]]) {
    assert.equal(point(rect, x, y, [card]), null);
  }
  for (const [x, y] of [[200, 550], [180, 500], [700, 500], [180, 600], [700, 600]]) {
    assert.equal(point(rect, x, y, [card]), null, 'composer interior and edges cannot disturb the background');
  }
  assert.equal(point({ ...rect, height: 0 }, 140, 40), null);
  assert.equal(point({ ...rect, width: 0 }, 120, 60), null);
  assert.ok(point(rect, 200, 480, [card]), 'background above the composer includes pets');
  const expandedCard = { ...card, top: 450, height: 150 };
  assert.equal(point(rect, 200, 480, [expandedCard]), null, 'resizing the composer updates the excluded region');
  const movedCard = { ...card, left: 260, width: 440 };
  assert.ok(point(rect, 200, 550, [movedCard]), 'moving the composer releases its old bounds');
  assert.equal(point(rect, 300, 550, [movedCard]), null);
  assert.equal(point(rect, 200, 480, [card, expandedCard]), null, 'all current composer regions are excluded');
  assert.ok(point(rect, 200, 550), 'omitting exclusions preserves the original API');
  assert.ok(point(rect, 200, 550, [null, { ...card, height: 0 }, { ...card, left: NaN }]), 'invalid or empty exclusions do not block background points');
});

test('ripple frequency throttles real press and skimmer handlers with one shared cooldown', async () => {
  const source = await read('src/effects.js');
  const interval = source.slice(source.indexOf('  const rippleInterval ='), source.indexOf('  const aura ='));
  const handler = source.slice(source.indexOf('  const disturbAt ='), source.indexOf('  const onMove ='));
  const point = evaluateFactory(source, 'prismRoofPoint');
  // Pure event-handler boundary: no DOM/React/canvas rendering is simulated.
  function harness(rippleFrequency, full) {
    let now = 0, inactive = false;
    const calls = [];
    const state = {
      rippleFrequency, disabled: () => inactive,
      canvas: { getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 600 }) },
      prismRoofPoint: point, getExcludedRects: () => [{ left: 0, top: 500, width: 800, height: 100 }],
      window: { performance: { now: () => now } },
      ripple: { RIPPLE: { cellWidth: 10, cellHeight: 10 } },
      waves: { disturb: () => calls.push(['press', now]), skimmer: () => calls.push(['move', now]) },
      profile: () => ({ full }), aura: {}, auraAt: -Infinity, wake() {}, resize() {},
    };
    const disturb = vm.runInNewContext(`${interval}\n${handler}\n;disturbAt`, state);
    return {
      calls,
      send(time, press, x = 50, y = 50) { now = time; disturb({ clientX: x, clientY: y }, press); },
      disable(value) { inactive = value; },
    };
  }
  for (const full of [true, false]) {
    for (const [frequency, gap] of [['low', 1500], ['medium', 1000], ['high', 500], ['invalid', 1000]]) {
      const h = harness(frequency, full);
      h.send(0, true); // First event is immediate, even at performance.now() === 0.
      h.send(gap - 1, true);
      h.send(gap, false, 200); // A move consumes the same budget as a press.
      h.send(gap + 1, true);
      h.send(2 * gap - 1, true);
      h.send(2 * gap, true);
      h.send(3 * gap, true, 50, 550); // Excluded input must not spend the budget.
      h.send(3 * gap, true);
      h.disable(true); h.send(4 * gap, true);
      h.disable(false); h.send(4 * gap, true);
      assert.deepEqual(h.calls, [['press', 0], ['move', gap], ['press', 2 * gap], ['press', 3 * gap], ['press', 4 * gap]], `${frequency}/${full}`);
    }
    const h = harness('unlimited', full);
    const originalMoveGap = full ? 16 : 48;
    h.send(0, true); h.send(0, true); h.send(1, true);
    h.send(originalMoveGap, false, 200);
    h.send(originalMoveGap + 1, false, 350);
    h.send(originalMoveGap + 1, true);
    assert.deepEqual(h.calls, [['press', 0], ['press', 0], ['press', 1], ['move', originalMoveGap + 1], ['press', originalMoveGap + 1]], 'unlimited retains immediate presses and the original mode-specific move sampling');
  }
});

test('original horizon renderer is exported alongside the glyph renderer', () => {
  const ripple = evaluateFactory(rippleSource, 'createPrismRipple')();
  assert.equal(typeof ripple.mountBrandHorizonGlow, 'function');
  const empty = ripple.mountBrandHorizonGlow(null);
  assert.equal(empty.mode, 'none');
  assert.equal(empty.isSleeping(), true);
  assert.equal(empty.drawStaticSnapshot(), false);
  empty.dispose();
});

test('paused context loss remains recoverable without vendor listeners', async () => {
  const source = await read('src/effects.js');
  const start = source.indexOf('  const onLost =');
  const end = source.indexOf('  const onRestored =', start);
  const cancelled = [];
  const state = { contextLost: false, raf: 7, window: { cancelAnimationFrame: id => cancelled.push(id) } };
  const onLost = vm.runInNewContext(`${source.slice(start, end)}; onLost`, state);
  let prevented = 0;
  onLost({ preventDefault() { prevented++; } });
  assert.equal(prevented, 1);
  assert.equal(state.contextLost, true);
  assert.equal(state.raf, 0);
  assert.deepEqual(cancelled, [7]);
  onLost({ preventDefault() { prevented++; } });
  assert.equal(prevented, 2, 'allow restoration even while already paused');
  assert.deepEqual(cancelled, [7]);
});

test('detached contexts release once across same-node restarts without allocating in cleanup', async () => {
  const { remember, release } = evaluateFactory(await read('src/effects.js'), '({ remember: rememberPrismCanvasContext, release: releasePrismCanvasContexts })');
  let requested = 0, released = 0;
  const context = { getExtension(name) { assert.equal(name, 'WEBGL_lose_context'); return { loseContext() { released++; } }; } };
  const canvas = { isConnected: true, getContext(name) { assert.equal(name, 'webgl2'); requested++; return context; } };
  const twoDimensional = { isConnected: false, getContext() { assert.fail('2D or uninitialized canvas must not allocate GL'); } };
  remember(canvas, 'webgl2');
  remember(twoDimensional, '2d');
  release([canvas, twoDimensional]);
  assert.equal(requested, 1);
  assert.equal(released, 0, 'same-node effect restart retains the known context');
  canvas.isConnected = false;
  release([canvas, twoDimensional]);
  release([canvas, twoDimensional]);
  assert.equal(requested, 1, 'cleanup never calls getContext');
  assert.equal(released, 1, 'context survives a paused restart and releases only once');
});

test('subtle hover and press keep distinct keyframes through upstream tier reduction', async () => {
  const source = await read('src/effects.js');
  const start = source.indexOf('  const hoverFrames =');
  const end = source.indexOf('  const onPointerOver =', start);
  for (const full of [false, true]) {
    const { hoverFrames, pressFrames } = vm.runInNewContext(`${source.slice(start, end)}; ({ hoverFrames, pressFrames })`, { full, chosenTier: 'subtle' });
    const motion = evaluateFactory(motionSource, 'createPrismMotion')();
    for (const frames of [hoverFrames, pressFrames]) {
      let played;
      motion.spring({ animate(actual) { played = actual; return { finished: Promise.resolve(), cancel() {} }; } }, frames, { motionTier: 'subtle' });
      assert.equal(played.length, 2);
      assert.notEqual(played[0].scale, played[1].scale);
      assert.equal(played[1].scale, '1');
    }
  }
});

function rippleSnapshot(source) {
  const ripple = evaluateFactory(source, 'createPrismRipple')();
  const field = ripple.createWaveField(14, 7, () => 0.314159);
  field.disturb(7, 3, { duration: 0.28, amplitudeScale: 0.42, radiusScale: 0.74, frequency: 5.8, loadWeight: 0.4 });
  for (let i = 0; i < 36; i++) field.advance(1 / 30, 30);
  return { height: [...field.height], active: field.active() };
}

test('ripple factory matches checked-in upstream solver golden fixture', () => {
  const snapshot = rippleSnapshot(rippleSource);
  assert.equal(digest(snapshot), 'e8325f608d596c02c578b1cfc463969481cfe4bf3bbba6f2d55a1d05dff4c07f');
  assert.equal(snapshot.height.length, 98);
  assert.equal(snapshot.active, true);
  assert.doesNotMatch(rippleSource, /module\.exports|__agCsRippleCore|__agRippleForce2D/);
  assert.match(rippleSource, /createGlyphField/);
  assert.match(rippleSource, /function create2DRenderer/);
});

test('wrapped ripple solver stays in parity with upstream when source is present', { skip: !upstreamRipple }, () => {
  const adapted = rippleSnapshot(rippleSource);
  const upstreamFactory = evaluateCommonJs(upstreamRipple);
  const field = upstreamFactory.createWaveField(14, 7, () => 0.314159);
  field.disturb(7, 3, { duration: 0.28, amplitudeScale: 0.42, radiusScale: 0.74, frequency: 5.8, loadWeight: 0.4 });
  for (let i = 0; i < 36; i++) field.advance(1 / 30, 30);
  assert.deepEqual(adapted.height, [...field.height]);
  assert.equal(adapted.active, field.active());
});
