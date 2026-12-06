/* SPDX-License-Identifier: GPL-3.0-only
 * DSH lifecycle adapter for the original composer Prism rim, 2026-12-06.
 * Canvas nodes belong to React; no host node mutation or replacement.
 */
function prismRimTone({ isDark = true, accentTone = 'follow', darkPalette = 'obsidian', lightPalette = 'crystal' } = {}) {
  if (['mono', 'cobalt', 'iris', 'amber'].includes(accentTone)) return accentTone;
  if (['warm', 'claude', 'alabaster'].includes(accentTone)) return 'warm';
  return (isDark ? darkPalette === 'warm' : lightPalette === 'alabaster') ? 'warm' : 'default';
}

function prismRimProfile(mode, tier) {
  return { fps: mode === 'eco' || tier === 'off' ? 0 : tier === 'subtle' ? 40 : 60, intensity: tier === 'subtle' ? .6 : 1 };
}

function mountPrismRim(canvas, { mode = 'full', tier = 'standard', getState = () => ({}) } = {}) {
  const document = canvas?.ownerDocument, window = document?.defaultView;
  const profile = prismRimProfile(mode, tier);
  if (!canvas || !window || !profile.fps) return { dispose() {} };
  const rimCore = createPrismRim(window);
  const reduced = (() => { try { return window.matchMedia('(prefers-reduced-motion: reduce)'); } catch { return null; } })();
  let disposed = false, visible = true, blurred = document.hasFocus?.() === false;
  let rim = null, attempted = false, raf = 0, last = 0, point = null;
  const cap = { capture: true, passive: true };
  const inactive = () => disposed || !visible || blurred || document.hidden === true || reduced?.matches || canvas.isConnected === false;
  const stop = () => {
    if (raf) window.cancelAnimationFrame(raf);
    raf = last = 0; point = null;
    rim?.dispose();
    rim = null; attempted = false;
    canvas.width = canvas.height = 0;
  };
  const schedule = () => { if (!raf && !inactive()) raf = window.requestAnimationFrame(draw); };
  const ensure = () => {
    if (attempted) return;
    attempted = true;
    rim = rimCore.createRenderer(canvas);
  };
  function draw(now) {
    raf = 0;
    if (inactive()) return stop();
    const gap = 1000 / profile.fps;
    if (last && now - last < gap - .5) return schedule();
    last = now;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 12 || rect.height < 10) return stop();
    try {
      ensure();
      const options = getState() || {};
      const local = point ? { x: point.x - rect.left, y: point.y - rect.top } : null;
      const near = local && local.x >= -105 && local.x <= rect.width + 105 && local.y >= -105 && local.y <= rect.height + 105;
      rim?.draw(near ? local : null, rect, { isDark: options.isDark !== false, toneKey: prismRimTone(options), ambientIntensity: profile.intensity, cornerRadius: options.cornerRadius });
    } catch (error) {
      console.warn('Prism composer rim unavailable', error);
      stop();
      return;
    }
    schedule();
  }
  const reconcile = () => { if (inactive()) stop(); else schedule(); };
  const pointer = event => {
    if (inactive() || !Number.isFinite(event.clientX) || !Number.isFinite(event.clientY)) return;
    // Drawing checks the composer rectangle. This passive capture never consumes input.
    point = { x: event.clientX, y: event.clientY };
  };
  const leave = () => { point = null; };
  const blur = () => { blurred = true; reconcile(); };
  const focus = () => { blurred = false; reconcile(); };
  const resizeObserver = typeof window.ResizeObserver === 'function' ? new window.ResizeObserver(reconcile) : null;
  resizeObserver?.observe(canvas);
  const intersection = typeof window.IntersectionObserver === 'function' ? new window.IntersectionObserver(entries => {
    visible = entries.some(entry => entry.isIntersecting);
    reconcile();
  }) : null;
  intersection?.observe(canvas);
  document.addEventListener('visibilitychange', reconcile);
  document.documentElement?.addEventListener('pointerleave', leave, { passive: true });
  window.addEventListener('pointermove', pointer, cap);
  window.addEventListener('pointerdown', pointer, cap);
  window.addEventListener('blur', blur);
  window.addEventListener('focus', focus);
  window.addEventListener('resize', reconcile, { passive: true });
  reduced?.addEventListener?.('change', reconcile);
  if (!reduced?.addEventListener) reduced?.addListener?.(reconcile);
  reconcile();
  return {
    dispose() {
      if (disposed) return;
      disposed = true;
      stop();
      resizeObserver?.disconnect(); intersection?.disconnect();
      document.removeEventListener('visibilitychange', reconcile);
      document.documentElement?.removeEventListener('pointerleave', leave);
      window.removeEventListener('pointermove', pointer, cap);
      window.removeEventListener('pointerdown', pointer, cap);
      window.removeEventListener('blur', blur); window.removeEventListener('focus', focus);
      window.removeEventListener('resize', reconcile);
      reduced?.removeEventListener?.('change', reconcile);
      if (!reduced?.removeEventListener) reduced?.removeListener?.(reconcile);
    },
  };
}
