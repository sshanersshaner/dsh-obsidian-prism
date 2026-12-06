import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const source = await readFile(new URL('../vendor/mascot-rig.js', import.meta.url), 'utf8');
const section = (text, start, end) => {
  const from = text.indexOf(start), to = text.indexOf(end, from + start.length);
  assert.ok(from >= 0 && to > from, `Missing source section ${start}`);
  return text.slice(from, to).trim();
};
const evaluate = (declaration, name, state) => vm.runInNewContext(`${declaration}; ${name}`, state);
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const numeric = { max: Math.max, min: Math.min, abs: Math.abs, round: Math.round, clamp };
const timeDeclaration = section(source, 'const pointerTime =', 'const isDocHidden =');

test('gesture timestamps tolerate queued events, epoch stamps and absent timestamps', () => {
  const time = evaluate(timeDeclaration, 'pointerTime', {
    nowMs: () => 5000, abs: Math.abs, win: { performance: { timeOrigin: 1700000000000 } },
  });
  assert.equal(time({ timeStamp: 4500 }), 4500);
  assert.equal(time({ timeStamp: 1700000004500 }), 4500);
  for (const event of [{}, { timeStamp: NaN }, { timeStamp: -1 }, { timeStamp: 999999 }]) assert.equal(time(event), 5000);
});

function move({ mode, scale = 1, elapsed = 16, velocity = 0 }) {
  const ent = { x: 100, y: -50, vx: velocity, vy: 0, rot: 0, dragging: true };
  const state = {
    ...numeric, ent, mode, mini: false, moved: true, lastMoveT: 100, lastEv: null,
    bad: () => false, onEnd: () => assert.fail('move unexpectedly ended'),
    downX: 50, downY: 100, startX: 100, startY: -50, scaleX: scale, scaleY: scale,
    cachedA: 0, cachedB: 1000, dragThreshold: 7, pointerTime: event => event.timeStamp,
    petTimer: 0, reducedMotion: true, clearTimeout() {},
    applyActorTransform() {}, scheduleDragRender() {},
  };
  const onMove = evaluate(section(source, 'const onMove =', 'const onEnd ='), 'onMove', state);
  onMove({ clientX: 82, clientY: 84, timeStamp: 100 + elapsed, buttons: 1, stopPropagation() {} });
  return { x: ent.x, y: ent.y, vx: ent.vx, vy: ent.vy, sampleAt: state.lastMoveT };
}

test('drag sampling preserves original filter and speed in full and eco, including scaled hosts', () => {
  const expected = { x: 132, y: -66, vx: 19.2, vy: -9.6, sampleAt: 116 };
  assert.deepEqual(move({ mode: 'full' }), expected);
  assert.deepEqual(move({ mode: 'eco' }), expected);
  assert.deepEqual(move({ mode: 'eco', scale: .5 }), { x: 116, y: -58, vx: 9.6, vy: -4.8, sampleAt: 116 });
  assert.equal(move({ mode: 'full', elapsed: 32, velocity: 2 }).vx, 10.4);
});

function release({ mode = 'full', type = 'pointerup', stamp = 120, mini = false, snap = false } = {}) {
  const ent = { id: 'a', dragging: true, vx: 8, vy: -6, rot: 1, throws: 0, lastThrowAt: 0 };
  const launched = [];
  const state = {
    ent, mode, mini, moved: true, lastMoveT: 100, disposed: false, domNode: null,
    bad: () => false, pointerTime: event => event.timeStamp, endP() {},
    syncMascotDragRootAttr() {}, syncDirectMotionDomAttr() {},
    startEntityBallistic: (actor, vx, vy, options) => launched.push({ vx, vy, noSnap: !!options?.noSnap }),
    trySnapOntoTower: () => snap,
  };
  const onEnd = evaluate(section(source, 'const onEnd =', 'const winEvs ='), 'onEnd', state);
  onEnd({ type, timeStamp: stamp });
  return { ent, launched };
}

test('release retains inertia in both modes, preserves original stop threshold and tower snap', () => {
  for (const mode of ['full', 'eco']) {
    assert.deepEqual(release({ mode }).launched, [{ vx: 6.8, vy: -5.1, noSnap: false }]);
    assert.deepEqual(release({ mode, mini: true }).launched, [{ vx: 6.24, vy: -4.68, noSnap: false }]);
    assert.deepEqual(release({ mode, stamp: 136 }).launched, [{ vx: 0, vy: 0, noSnap: false }]);
    assert.deepEqual(release({ mode, stamp: 136, snap: true }).launched, []);
  }
});

test('pointer cancellation and lost capture settle with gravity instead of stale throw velocity', () => {
  for (const type of ['pointercancel', 'lostpointercapture', 'blur']) {
    const result = release({ type });
    assert.deepEqual(result.launched, [{ vx: 0, vy: 0, noSnap: true }]);
    assert.equal(result.ent.vx, 0);
    assert.equal(result.ent.vy, 0);
    assert.equal(result.ent.dragging, false);
  }
});

const ballisticDeclaration = section(source, 'const launchEntity =', 'const startEntityBallistic =');
function trajectory(mode, mini = false) {
  const ent = { id: 'a', kind: mini ? 'mini' : 'cat', x: 200, px: 200, y: -48, flying: 0, vx: 0, vy: 0, lastRender: { poseKey: 'dangle' } };
  const frames = [], queue = [];
  let clock = 100;
  const reset = (actor, options = {}) => {
    actor.rot = 0;
    if (!options.keepVel) actor.vx = actor.vy = 0;
    if (!options.keepBallistic) actor.ballisticActive = false;
  };
  const context = {
    ...numeric, mode, ent, disposed: false, isFin: Number.isFinite,
    isMiniEnt: () => mini, rstEnt: reset, nowMs: () => clock, rAF: fn => queue.push(fn),
    syncDirectMotionDomAttr() {}, isDocHidden: () => false, isHostSleeping: () => false, parked: false,
    entBounds: () => ({ lo: 0, hi: 900 }), stageBoundsX: () => ({ minX: 0, maxX: 1000 }),
    entHalfW: () => 13, entCx: actor => actor.px + 32, setCx: (actor, cx) => { actor.px = cx - 32; },
    trySnapOntoTower: () => false, activeMainActors: () => [ent],
    scatterCrabsNear() {}, playSeq() {}, landingSteps: () => [], seqTotalMs: () => 0,
    enforceGroundSeparation() {}, applyActorTransform() {}, syncTower() {}, renderAllFrames() {},
    syncStack() {}, resolvePoseFor: () => 'dangle',
  };
  evaluate(ballisticDeclaration, 'launchEntity', context)(ent, 5, -6);
  for (let i = 0; queue.length && i < 600; i++) {
    clock += 16.6667;
    queue.shift()(clock);
    frames.push([mini ? ent.px : ent.x, ent.y, ent.vx, ent.vy]);
  }
  assert.equal(queue.length, 0, 'flight must land');
  assert.ok(frames.length > 20);
  assert.equal(frames.at(-1)[1], 0);
  return frames;
}

test('full and eco preserve identical ballistic gravity, drag and landing trajectories', () => {
  for (const mini of [false, true]) {
    const full = trajectory('full', mini);
    assert.deepEqual(trajectory('eco', mini), full);
    assert.ok(full[0][0] > 204 && full[0][1] < -53);
  }
});

test('ballistic integrator remains byte-for-byte upstream, when upstream source is available', async t => {
  let upstream;
  try { upstream = await readFile(new URL('../../upstream/obsidian-prism/dual-mascot-rig.js', import.meta.url), 'utf8'); }
  catch (error) { if (error.code === 'ENOENT') { t.skip('optional upstream checkout absent'); return; } throw error; }
  assert.equal(ballisticDeclaration, section(upstream, 'const launchEntity =', 'const startEntityBallistic ='));
});

test('mode DPR changes resize storage and invalidate cached poses without changing physics', () => {
  const actors = [{ canvas: { width: 192, height: 168 }, lastRender: { poseKey: 'idle' } }];
  const minis = [{ canvas: { width: 80, height: 64 }, lastFrameKey: 'idle' }];
  const resize = section(source, 'const resizeStageCvs =', '// ── A1 VRAM');
  const sync = section(source, 'const syncStageDpr =', 'const cleanups =');
  const context = { dpr: 2, round: Math.round, CANVAS_W: 96, CANVAS_H: 84,
    activeMainActors: () => actors, miniCrabs: minis, readDpr: () => 1 };
  const update = evaluate(`${resize}; ${sync}`, 'syncStageDpr', context);
  assert.equal(update(), true);
  assert.equal(actors[0].canvas.width, 96);
  assert.equal(actors[0].canvas.height, 84);
  assert.equal(actors[0].lastRender.poseKey, null);
  assert.equal(minis[0].canvas.width, 40);
  assert.equal(minis[0].lastFrameKey, null);
  actors[0].lastRender.poseKey = 'redrawn';
  assert.equal(update(), false);
  assert.equal(actors[0].lastRender.poseKey, 'redrawn');
  // drawPixelFrame reestablishes all context state lost when the backing size changes.
  assert.match(source, /ctx\.setTransform\(dpr, 0, 0, dpr, 0, 0\);\s+ctx\.clearRect\(0, 0, cssW, cssH\);\s+ctx\.imageSmoothingEnabled = false/);
});

test('off or system reduced motion settles immediately without scheduling ballistic animation', () => {
  const ent = { kind: 'cat', x: 100, y: -40, vx: 8, vy: -4, overridePose: 'dangle' };
  let renders = 0;
  const context = { isMiniEnt: () => false, reducedMotion: true, nowMs: () => 100,
    dismountRidersSideHop() {}, rstEnt: actor => { actor.vx = actor.vy = 0; },
    trySnapOntoTower: () => false, enforceGroundSeparation() {}, applyActorTransform() {},
    renderAllFrames() { renders++; }, launchEntity() { assert.fail('reduced motion must not launch'); } };
  evaluate(section(source, 'const startEntityBallistic =', 'const dragReleaseHooks ='), 'startEntityBallistic', context)(ent, 8, -4);
  assert.equal(ent.y, 0);
  assert.equal(ent.vx, 0);
  assert.equal(renders, 1);
});

test('mode changes affect DPR and quiet sleep, not the active heartbeat or reduced-motion contract', () => {
  assert.match(source, /mode = options\.mode === 'eco' \? 'eco' : 'full'/);
  assert.match(source, /mode === 'eco' \? min\(qMs, 2000\) : qMs/);
  assert.match(source, /let targetMs = TICK;/);
  assert.match(source, /next\.mode === 'full' \|\| next\.mode === 'eco'/);
  assert.match(source, /const readDpr = \(\) => min\(\(win\?\.devicePixelRatio\) \|\| 1, isPerf\(\) \? 1 : 2\)/);
  const start = section(source, 'const startEntityBallistic =', 'const dragReleaseHooks =');
  assert.match(start, /if \(reducedMotion\)/);
  assert.doesNotMatch(start + ballisticDeclaration, /mode ===|isPerf\(/);
});
