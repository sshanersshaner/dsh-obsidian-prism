/* SPDX-License-Identifier: GPL-3.0-only
 * DSH-owned interaction/ambient adapters for Prism.
 * Modified 2026-12-06; original spring, glyph, wave and horizon renderers retained.
 */
const PRISM_TIERS = new Set(['off', 'subtle', 'standard', 'ultra']);
const PRISM_BUTTON_SELECTOR = '[data-sidebar-toggle], [data-sidebar-opener], [data-context-menu-trigger], [data-composer-card] button, header[data-window-drag] button, [data-menu-material] button, [data-trigger-menu] button, .ps-settings button, .ps-settings summary';
const PRISM_MENU_SELECTOR = '[data-menu-material], [data-trigger-menu], [role="menu"], [role="listbox"], .ps-settings';

function createPrismEffects(window, document, { tier = 'standard', mode = 'full' } = {}) {
  const motion = createPrismMotion(window);
  const chosenTier = PRISM_TIERS.has(tier) ? tier : 'standard';
  const full = mode !== 'eco';
  const animations = new Set();
  const menuVisibility = new WeakMap();
  const reduced = (() => { try { return window.matchMedia('(prefers-reduced-motion: reduce)'); } catch { return null; } })();
  let disposed = false;

  const inactive = () => disposed || chosenTier === 'off' || Boolean(reduced?.matches) || document.hidden === true;
  const cancelOwned = () => { for (const handle of animations) handle.cancel(); animations.clear(); };
  const animate = (element, keyframes, slot, delay = 0) => {
    if (inactive()) return;
    const handle = motion.spring(element, keyframes, {
      motionTier: chosenTier, preset: chosenTier === 'ultra' ? 'bouncy' : 'default', slot, fill: 'none', delay,
    });
    if (!handle.animation) return;
    animations.add(handle);
    handle.finished.then(() => animations.delete(handle), () => animations.delete(handle));
  };
  const isHidden = element => Boolean(element.closest?.('[hidden], [inert], [aria-hidden="true"]'));
  const isDisabled = element => Boolean(element.disabled || element.getAttribute('aria-disabled') === 'true' || element.matches?.(':disabled'));
  const asElement = target => target?.nodeType === 1 ? target : target?.parentElement || null;
  const findButton = target => {
    const element = asElement(target)?.closest?.(PRISM_BUTTON_SELECTOR);
    if (!element || element.closest('[data-no-press-spring], [data-dsh-prism-owned="mascot"]')) return null;
    return document.documentElement?.contains(element) && !isDisabled(element) && !isHidden(element) ? element : null;
  };
  const hoverFrames = chosenTier === 'subtle'
    ? [{ scale: full ? '1.018' : '1.012' }, { scale: '1' }]
    : [{ scale: '1' }, { scale: full ? '1.045' : '1.02' }, { scale: '1' }];
  const pressFrames = chosenTier === 'subtle'
    ? [{ scale: full ? '0.98' : '0.985' }, { scale: '1' }]
    : [{ scale: '1' }, { scale: full ? '0.94' : '0.975' }, { scale: '1' }];
  const menuFrames = full
    ? [{ opacity: 0.45, scale: '0.96', translate: '0 7px' }, { opacity: 1, scale: '1', translate: '0 0' }]
    : [{ opacity: 0.8 }, { opacity: 1 }];
  const onPointerOver = event => {
    if (event.pointerType === 'touch' || inactive()) return;
    const button = findButton(event.target);
    if (button && !(event.relatedTarget && button.contains(event.relatedTarget))) animate(button, hoverFrames, 'button-hover');
  };
  const onFocusIn = event => {
    const button = findButton(event.target);
    if (!button) return;
    try { if (button.matches(':focus-visible')) animate(button, hoverFrames, 'button-focus'); }
    catch { animate(button, hoverFrames, 'button-focus'); }
  };
  const onPointerDown = event => {
    if (event.button !== 0 || event.isPrimary === false) return;
    const button = findButton(event.target);
    if (button) animate(button, pressFrames, 'button-press');
  };
  const onKeyDown = event => {
    if (event.repeat || (event.key !== 'Enter' && event.key !== ' ')) return;
    const button = findButton(event.target);
    if (button) animate(button, pressFrames, 'button-key-press');
  };
  const considerMenu = element => {
    if (!element?.matches?.(PRISM_MENU_SELECTOR)) return;
    const visible = !inactive() && !isHidden(element) && element.getClientRects?.().length > 0;
    const wasVisible = menuVisibility.get(element) === true;
    menuVisibility.set(element, visible);
    if (!visible || wasVisible) return;
    animate(element, menuFrames, 'menu-enter');
    if (full && chosenTier !== 'subtle') {
      const items = element.querySelectorAll('[role="menuitem"], [role="option"], .ps-setting');
      Array.from(items).slice(0, 16).forEach((item, index) => animate(item,
        [{ opacity: 0.55, translate: '0 4px' }, { opacity: 1, translate: '0 0' }], 'menu-stagger', Math.min(index * 28, 224)));
    }
  };
  const scanMenus = root => {
    if (root?.nodeType === 1) considerMenu(root);
    for (const element of root?.querySelectorAll?.(PRISM_MENU_SELECTOR) || []) considerMenu(element);
  };
  const observer = typeof window.MutationObserver === 'function' && document.body
    ? new window.MutationObserver(records => {
      for (const record of records) {
        if (record.type === 'attributes') considerMenu(record.target);
        for (const node of record.addedNodes || []) scanMenus(node);
        for (const node of record.removedNodes || []) scanMenus(node);
      }
    }) : null;
  if (chosenTier !== 'off') {
    document.addEventListener('pointerover', onPointerOver, { passive: true });
    document.addEventListener('focusin', onFocusIn, { passive: true });
    document.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('keydown', onKeyDown, { passive: true });
    observer?.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['role', 'hidden', 'aria-hidden', 'data-menu-material'] });
    if (!inactive()) scanMenus(document.body);
  }
  const onStateChange = () => { if (inactive()) cancelOwned(); else scanMenus(document.body); };
  reduced?.addEventListener?.('change', onStateChange);
  if (reduced?.addListener && !reduced.addEventListener) reduced.addListener(onStateChange);
  document.addEventListener('visibilitychange', onStateChange);
  return {
    dispose() {
      if (disposed) return;
      disposed = true;
      document.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('visibilitychange', onStateChange);
      reduced?.removeEventListener?.('change', onStateChange);
      if (reduced?.removeListener && !reduced.removeEventListener) reduced.removeListener(onStateChange);
      observer?.disconnect();
      cancelOwned();
    },
  };
}

function advancePrismWaves(waves, elapsedSeconds) {
  const elapsed = Math.min(.15, Math.max(0, Number(elapsedSeconds) || 0));
  const steps = Math.max(1, Math.ceil(elapsed / .05));
  for (let step = 0; step < steps; step++) waves.advance(elapsed / steps, 30);
}

function prismAmbientProfile(mode, tier, devicePixelRatio = 1) {
  const full = mode !== 'eco';
  const dpr = Math.max(.5, Number(devicePixelRatio) || 1);
  return {
    full,
    fps: (full ? { subtle: 40, standard: 60, ultra: 60 } : { subtle: 15, standard: 20, ultra: 24 })[tier] || 0,
    dpr: Math.min(full ? 2 : 1, dpr),
    glowDpr: Math.min(1.75, dpr),
    intensity: full ? (tier === 'subtle' ? .6 : 1) : (tier === 'subtle' ? .42 : .65),
  };
}

function prismAmbientSpectrum({ accent = 'follow', darkPalette = 'obsidian', lightPalette = 'crystal' }, dark) {
  if (['mono', 'cobalt', 'iris', 'amber'].includes(accent)) return accent;
  return (dark ? darkPalette === 'warm' : lightPalette === 'alabaster') ? 'warm' : 'default';
}

function prismRoofPoint(rect, clientX, clientY, excludedRects = []) {
  const x = clientX - rect.left, y = clientY - rect.top;
  if (!(Number.isFinite(x) && Number.isFinite(y) && rect.width > 0 && rect.height > 0 && x >= 0 && y >= 0 && x <= rect.width && y <= rect.height)) return null;
  return excludedRects.some(excluded => excluded && prismRoofPoint(excluded, clientX, clientY)) ? null : { x, y };
}

// Preserve known contexts across same-node effect restarts; cleanup must never
// create a new context merely to discover whether a detached canvas had one.
const PRISM_CANVAS_CONTEXTS = new WeakMap();
function rememberPrismCanvasContext(canvas, rendererMode) {
  if (rendererMode !== 'webgl2') return;
  try {
    const context = canvas.getContext('webgl2');
    if (context) PRISM_CANVAS_CONTEXTS.set(canvas, context);
  } catch {}
}
function releasePrismCanvasContexts(canvases) {
  for (const canvas of canvases) {
    if (canvas?.isConnected !== false) continue;
    const context = PRISM_CANVAS_CONTEXTS.get(canvas);
    PRISM_CANVAS_CONTEXTS.delete(canvas);
    try { context?.getExtension('WEBGL_lose_context')?.loseContext(); } catch {}
  }
}

function mountPrismAmbient(canvas, { tier = 'standard', mode = 'full', rippleFrequency = 'medium', glowCanvas = null, accent = 'follow', darkPalette = 'obsidian', lightPalette = 'crystal', getExcludedRects = () => [] } = {}) {
  const document = canvas?.ownerDocument;
  const window = document?.defaultView;
  if (!canvas || !window || !document) return { dispose() {} };
  const chosenTier = PRISM_TIERS.has(tier) ? tier : 'standard';
  const ripple = createPrismRipple(window);
  const reduced = (() => { try { return window.matchMedia('(prefers-reduced-motion: reduce)'); } catch { return null; } })();
  let waves = null, field = null, glow = null, raf = 0, lastFrame = 0, width = 0, height = 0, dpr = 0;
  let disposed = false, intersecting = true, blurred = false, contextLost = false;
  const rippleInterval = ({ low: 1500, medium: 1000, high: 500, unlimited: 0 })[rippleFrequency] ?? 1000;
  let lastX = null, lastY = null, lastMoveAt = 0, lastDisturbAt = -Infinity, carry = 0;
  const aura = { x: 0, y: 0, radius: 230, active: false, strength: 0 };
  let auraAt = -Infinity;
  const options = { accent, darkPalette, lightPalette };
  const profile = () => prismAmbientProfile(mode, chosenTier, window.devicePixelRatio);
  const disabled = () => disposed || !profile().fps || Boolean(reduced?.matches) || document.hidden === true || blurred || !intersecting || contextLost || canvas.isConnected === false;
  const stop = () => {
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;
    field?.dispose?.(true); glow?.dispose?.(true);
    field = glow = waves = null;
    canvas.width = canvas.height = 0;
    if (glowCanvas) glowCanvas.width = glowCanvas.height = 0;
    width = height = dpr = lastFrame = 0;
    lastX = lastY = null; carry = 0; aura.active = false;
  };
  const resize = () => {
    if (disabled()) return stop();
    const rect = canvas.getBoundingClientRect();
    const nextWidth = Math.max(0, rect.width || canvas.clientWidth || 0);
    const nextHeight = Math.max(0, rect.height || canvas.clientHeight || 0);
    const next = profile();
    if (!nextWidth || !nextHeight) return stop();
    if (nextWidth === width && nextHeight === height && next.dpr === dpr && waves) return;
    field?.dispose?.(true); glow?.dispose?.(true); glow = null;
    width = nextWidth; height = nextHeight; dpr = next.dpr;
    const columns = Math.ceil(width / ripple.RIPPLE.cellWidth), rows = Math.ceil(height / ripple.RIPPLE.cellHeight);
    canvas.width = Math.max(1, Math.round(columns * ripple.RIPPLE.cellWidth * dpr));
    canvas.height = Math.max(1, Math.round(rows * ripple.RIPPLE.cellHeight * dpr));
    waves = ripple.createWaveField(columns, rows);
    field = null;
    try {
      field = ripple.createGlyphField(canvas, columns, rows, waves, { prefer2D: !next.full });
      rememberPrismCanvasContext(canvas, field?.mode);
    }
    catch (error) { window.console?.warn('Prism glyph renderer unavailable', error); }
    if (next.full && glowCanvas) {
      try {
        glow = ripple.mountBrandHorizonGlow(glowCanvas, { width, height, dpr: next.glowDpr, reach: .47 });
        rememberPrismCanvasContext(glowCanvas, glow?.mode);
        glow?.resize(width, height, next.glowDpr);
      } catch (error) { window.console?.warn('Prism horizon renderer unavailable', error); }
    } else if (glowCanvas) glowCanvas.width = glowCanvas.height = 0;
    lastX = lastY = null; carry = 0;
  };
  const palette = now => {
    const style = window.getComputedStyle(canvas);
    const color = (name, fallback) => ripple.parseCssColorToRgb(style.getPropertyValue(name)) || fallback;
    const background = color('--dsw-alias-bg-base', [11, 11, 14]);
    const dark = background[0] * .2126 + background[1] * .7152 + background[2] * .0722 < 128;
    const spectrum = prismAmbientSpectrum(options, dark);
    const intensity = profile().intensity;
    const age = Math.max(0, now - auraAt);
    const fade = age <= 750 ? 1 : Math.max(0, (1200 - age) / 450);
    aura.active = fade > 0;
    aura.strength = fade * fade * (3 - 2 * fade);
    return {
      dark, spectrum, aura, auraPhase: now * .0006,
      ink: dark ? (darkPalette === 'warm' ? [180, 174, 162] : [146, 148, 156]) : (lightPalette === 'alabaster' ? [102, 92, 78] : [85, 102, 130]),
      wave: dark && spectrum === 'default' ? [214, 218, 228] : color('--dsw-alias-brand-primary', [102, 157, 246]),
      fontFamily: 'ui-monospace, Consolas, monospace',
      ambientIntensity: intensity, alphaScale: intensity, nebulaLiftScale: profile().full ? 1 : .55,
      auraLiftScale: profile().full ? 1 : .6, prismStrength: intensity * (spectrum === 'mono' ? .45 : 1),
    };
  };
  const draw = now => {
    raf = 0;
    if (disabled()) return stop();
    const frameGap = 1000 / profile().fps;
    if (lastFrame && now - lastFrame < frameGap - .5) { raf = window.requestAnimationFrame(draw); return; }
    const delta = lastFrame ? Math.max(0, (now - lastFrame) / 1000) : 0;
    lastFrame = now;
    if (!waves || !width || !height) resize();
    if (!waves || (!field && !glow)) return;
    advancePrismWaves(waves, delta);
    const pal = palette(now);
    glow?.draw(now, { dark: pal.dark, strength: 1, reach: .47, ambientIntensity: pal.ambientIntensity, spectrum: pal.spectrum, continuous: true });
    field?.draw(now, pal, false);
    raf = window.requestAnimationFrame(draw);
  };
  const wake = () => {
    if (disabled()) return stop();
    if (!raf) { resize(); if (waves) raf = window.requestAnimationFrame(draw); }
  };
  const disturbAt = (event, press) => {
    if (disabled()) return;
    // Capture observes pet events before their own handlers; never cancel a DSH event.
    const target = event.target?.nodeType === 1 ? event.target : event.target?.parentElement;
    if (target?.closest?.('[role="dialog"], [role="menu"], [role="listbox"]')) return;
    const rect = canvas.getBoundingClientRect();
    let point = prismRoofPoint(rect, event.clientX, event.clientY);
    if (point) point = prismRoofPoint(rect, event.clientX, event.clientY, getExcludedRects());
    if (!point) { lastX = lastY = null; carry = 0; return; }
    if (!waves) resize();
    if (!waves) return;
    const now = window.performance.now();
    aura.x = point.x; aura.y = point.y; auraAt = now;
    const column = Math.floor(point.x / ripple.RIPPLE.cellWidth), row = Math.floor(point.y / ripple.RIPPLE.cellHeight);
    if (press) {
      if (now - lastDisturbAt >= rippleInterval) {
        waves.disturb(column, row, profile().full ? undefined : { amplitudeScale: .65, radiusScale: .8, duration: .28 });
        lastDisturbAt = now;
      }
    } else if (lastX !== null && now - lastDisturbAt >= Math.max(rippleInterval, profile().full ? 16 : 48)) {
      const distance = Math.hypot(point.x - lastX, point.y - lastY);
      const speed = distance / Math.max(.004, (now - lastMoveAt) / 1000);
      carry += distance;
      if (speed >= 220 && carry >= 42) {
        waves.skimmer?.(column, row, Math.min(1, Math.max(.05, (speed - 220) / 1800)) * (profile().full ? 1 : .65));
        carry = Math.min(20, carry - 42); lastDisturbAt = now;
      }
    }
    lastX = point.x; lastY = point.y; lastMoveAt = now;
    wake();
  };
  const onMove = event => disturbAt(event, false);
  const onPress = event => { if (event.button === 0 && event.isPrimary !== false) disturbAt(event, true); };
  const onStateChange = () => disabled() ? stop() : wake();
  const onBlur = () => { blurred = true; stop(); };
  const onFocus = () => { blurred = false; wake(); };
  const onLost = event => { event.preventDefault(); contextLost = true; if (raf) window.cancelAnimationFrame(raf); raf = 0; };
  const onRestored = () => { contextLost = false; stop(); wake(); };
  const resizeObserver = typeof window.ResizeObserver === 'function' ? new window.ResizeObserver(() => { resize(); wake(); }) : null;
  const visibilityObserver = typeof window.IntersectionObserver === 'function' ? new window.IntersectionObserver(entries => {
    intersecting = entries.some(entry => entry.isIntersecting);
    onStateChange();
  }) : null;
  if (chosenTier !== 'off') {
    resizeObserver?.observe(canvas);
    visibilityObserver?.observe(canvas);
    document.addEventListener('pointermove', onMove, { passive: true, capture: true });
    document.addEventListener('pointerdown', onPress, { passive: true, capture: true });
    document.addEventListener('visibilitychange', onStateChange);
    window.addEventListener('blur', onBlur); window.addEventListener('focus', onFocus);
    canvas.addEventListener('webglcontextlost', onLost); canvas.addEventListener('webglcontextrestored', onRestored);
    glowCanvas?.addEventListener('webglcontextlost', onLost); glowCanvas?.addEventListener('webglcontextrestored', onRestored);
    reduced?.addEventListener?.('change', onStateChange);
    if (reduced?.addListener && !reduced.addEventListener) reduced.addListener(onStateChange);
  }
  onStateChange();
  return {
    dispose() {
      if (disposed) return;
      disposed = true;
      stop(); resizeObserver?.disconnect(); visibilityObserver?.disconnect();
      document.removeEventListener('pointermove', onMove, true); document.removeEventListener('pointerdown', onPress, true);
      document.removeEventListener('visibilitychange', onStateChange);
      window.removeEventListener('blur', onBlur); window.removeEventListener('focus', onFocus);
      canvas.removeEventListener('webglcontextlost', onLost); canvas.removeEventListener('webglcontextrestored', onRestored);
      glowCanvas?.removeEventListener('webglcontextlost', onLost); glowCanvas?.removeEventListener('webglcontextrestored', onRestored);
      releasePrismCanvasContexts([canvas, glowCanvas]);
      reduced?.removeEventListener?.('change', onStateChange);
      if (reduced?.removeListener && !reduced.removeEventListener) reduced.removeListener(onStateChange);
    },
  };
}
