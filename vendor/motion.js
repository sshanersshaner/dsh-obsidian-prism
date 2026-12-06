/* SPDX-License-Identifier: GPL-3.0-only
 * Adapted from RMvdesi/obsidian-prism motion-engine.js
 * Source commit: f9294d6bb617ed45a1830b441ac5e1ca2795d6b7
 * Modified 2026-12-05: DSH adaptation; spring math/WAAPI only.
 * No imports, exports, globals, host selectors, or host mutation.
 */
function createPrismMotion(window) {
  'use strict';
  const presets = Object.freeze({
    snappy: { stiffness: 420, damping: 30, mass: 0.9 },
    bouncy: { stiffness: 380, damping: 20, mass: 1 },
    default: { stiffness: 380, damping: 26, mass: 1 },
    gentle: { stiffness: 260, damping: 26, mass: 1.05 },
    micro: { stiffness: 440, damping: 24, mass: 0.85 },
    indicator: { stiffness: 430, damping: 32, mass: 0.9 },
  });
  const tiers = new Set(['off', 'subtle', 'standard', 'ultra']);
  const cache = new Map();
  const animations = new WeakMap();
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  const bezierFallback = 'cubic-bezier(0.22, 1.25, 0.36, 1)';

  function springLinear(options = {}) {
    const preset = typeof options === 'string' ? presets[options] : options && options.preset ? presets[options.preset] : null;
    const stiffness = clamp(+((options && options.stiffness) ?? (preset && preset.stiffness) ?? 380), 20, 3000);
    const damping = clamp(+((options && options.damping) ?? (preset && preset.damping) ?? 26), 1, 400);
    const mass = clamp(+((options && options.mass) ?? (preset && preset.mass) ?? 1), 0.05, 20);
    const velocity = clamp(+((options && options.velocity) ?? 0), -50, 50);
    const restDelta = clamp(+((options && options.restDelta) ?? 0.001), 0.0001, 0.05);
    const restSpeed = clamp(+((options && options.restSpeed) ?? 0.001), 0.0001, 0.05);
    const sampleCount = Math.round(clamp(+((options && options.sampleCount) ?? 40), 12, 96));
    const key = `${stiffness}|${damping}|${mass}|${velocity}|${restDelta}|${restSpeed}|${sampleCount}`;
    if (cache.has(key)) return cache.get(key);

    const w0 = Math.sqrt(stiffness / mass);
    const z = damping / (2 * Math.sqrt(stiffness * mass));
    let position;
    if (z < 1 - 1e-5) {
      const wd = w0 * Math.sqrt(1 - z * z);
      const b = (velocity - z * w0) / wd;
      position = (time) => time <= 0 ? 0 : 1 + Math.exp(-z * w0 * time) * (-Math.cos(wd * time) + b * Math.sin(wd * time));
    } else if (z > 1 + 1e-5) {
      const g = w0 * Math.sqrt(z * z - 1);
      const r1 = -z * w0 + g;
      const r2 = -z * w0 - g;
      const c1 = (velocity + r2) / (2 * g);
      const c2 = -1 - c1;
      position = (time) => time <= 0 ? 0 : 1 + c1 * Math.exp(r1 * time) + c2 * Math.exp(r2 * time);
    } else {
      const b = velocity - w0;
      position = (time) => time <= 0 ? 0 : 1 + Math.exp(-w0 * time) * (-1 + b * time);
    }
    const velocityAt = (time) => {
      if (time <= 0) return velocity;
      if (z < 1 - 1e-5) {
        const wd = w0 * Math.sqrt(1 - z * z);
        const b = (velocity - z * w0) / wd;
        const cosine = Math.cos(wd * time), sine = Math.sin(wd * time);
        return Math.exp(-z * w0 * time) * (-z * w0 * (-cosine + b * sine) + wd * sine + b * wd * cosine);
      }
      if (z > 1 + 1e-5) {
        const g = w0 * Math.sqrt(z * z - 1), r1 = -z * w0 + g, r2 = -z * w0 - g;
        const c1 = (velocity + r2) / (2 * g), c2 = -1 - c1;
        return c1 * r1 * Math.exp(r1 * time) + c2 * r2 * Math.exp(r2 * time);
      }
      const b = velocity - w0;
      return Math.exp(-w0 * time) * (-w0 * (-1 + b * time) + b);
    };
    const dt = 1 / 240;
    let endTime = 0.08;
    for (let time = dt; time <= 3.6; time += dt) {
      if (Math.abs(1 - position(time)) > restDelta || Math.abs(velocityAt(time)) > restSpeed) endTime = time;
    }
    const seconds = clamp(endTime + dt, 0.08, 3.6);
    const samples = new Array(sampleCount);
    samples[0] = 0;
    for (let i = 1; i < sampleCount - 1; i++) samples[i] = +position((i / (sampleCount - 1)) * seconds).toFixed(4);
    samples[sampleCount - 1] = 1;
    const result = Object.freeze({ easing: `linear(${samples.join(', ')})`, durationMs: Math.round(seconds * 1000), samples: Object.freeze(samples), solveAt: position });
    if (cache.size >= 64) cache.delete(cache.keys().next().value);
    cache.set(key, result);
    return result;
  }

  const noop = (durationMs = 0, easing = 'linear') => ({ animation: null, durationMs, easing, finished: Promise.resolve(), cancel() {} });
  const commitFinal = (element, frames) => {
    if (!element?.style || !frames) return;
    let last = Array.isArray(frames) ? frames[frames.length - 1] : null;
    if (!last && typeof frames === 'object') {
      last = {};
      for (const [property, value] of Object.entries(frames)) last[property] = Array.isArray(value) ? value[value.length - 1] : value;
    }
    if (last) for (const [property, value] of Object.entries(last)) {
      if (!['offset', 'easing', 'composite'].includes(property) && value != null) {
        try { element.style[property] = String(value); } catch {}
      }
    }
  };

  function spring(element, keyframes, options = {}) {
    if (!element || !keyframes) return noop();
    const tier = tiers.has(options.motionTier) ? options.motionTier : 'standard';
    const slot = String(options.slot || 'default');
    let slots = animations.get(element);
    if (!slots) animations.set(element, (slots = new Map()));
    const previous = slots.get(slot);
    if (previous) {
      try { if (options.interrupt === 'commit') previous.commitStyles?.(); previous.cancel(); } catch {}
      slots.delete(slot);
    }
    const fill = options.fill || 'none';
    if (tier === 'off') {
      if (options.commitFinal !== false && (fill === 'forwards' || fill === 'both' || options.applyReducedFinal)) commitFinal(element, keyframes);
      return noop(0, 'step-end');
    }
    const subtle = tier === 'subtle';
    const solved = subtle ? null : springLinear(options);
    const durationMs = subtle ? 120 : Number.isFinite(options.durationMs) ? Math.max(16, Math.round(options.durationMs)) : solved.durationMs;
    const easing = subtle ? 'ease-out' : window?.CSS?.supports?.('animation-timing-function', 'linear(0, 1)') === false ? bezierFallback : solved.easing;
    const frames = subtle && Array.isArray(keyframes) && keyframes.length > 2 ? [keyframes[0], keyframes[keyframes.length - 1]] : keyframes;
    const delay = Math.max(0, +options.delay || 0);
    if (typeof element.animate !== 'function') {
      if (fill === 'forwards' || fill === 'both') commitFinal(element, frames);
      return noop(durationMs, easing);
    }
    let animation;
    try { animation = element.animate(frames, { duration: durationMs, delay, easing, fill }); }
    catch {
      try { animation = element.animate(frames, { duration: Math.min(durationMs, 360), delay, easing: subtle ? 'ease-out' : bezierFallback, fill }); }
      catch { if (fill === 'forwards' || fill === 'both') commitFinal(element, frames); return noop(durationMs, easing); }
    }
    slots.set(slot, animation);
    const clear = () => { if (slots.get(slot) === animation) slots.delete(slot); };
    const finished = animation?.finished?.then
      ? animation.finished.then(() => { clear(); if (options.commitOnFinish && animation.commitStyles) { try { animation.commitStyles(); animation.cancel(); } catch {} } }, clear)
      : Promise.resolve();
    return { animation, durationMs, easing, finished, cancel() { try { animation?.cancel?.(); } catch {} clear(); } };
  }

  return Object.freeze({ springLinear, spring });
}
