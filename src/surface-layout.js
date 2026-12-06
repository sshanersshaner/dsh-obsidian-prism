/* SPDX-License-Identifier: GPL-3.0-only
 * Read-only composer geometry for a slot-owned Prism surface, 2026-12-06.
 */
function projectPrismCardBounds(surfaceRect, cardRect, surfaceWidth, surfaceHeight, radius = 0) {
  const values = [surfaceRect?.left, surfaceRect?.top, surfaceRect?.width, surfaceRect?.height,
    cardRect?.left, cardRect?.top, cardRect?.width, cardRect?.height, surfaceWidth, surfaceHeight];
  if (!values.every(Number.isFinite) || surfaceRect.width <= 0 || surfaceRect.height <= 0
      || cardRect.width <= 0 || cardRect.height <= 0 || surfaceWidth <= 0 || surfaceHeight <= 0) return null;
  const scaleX = surfaceWidth / surfaceRect.width;
  const scaleY = surfaceHeight / surfaceRect.height;
  const width = cardRect.width * scaleX, height = cardRect.height * scaleY;
  return {
    left: (cardRect.left - surfaceRect.left) * scaleX,
    top: (cardRect.top - surfaceRect.top) * scaleY,
    width, height,
    radius: Math.min(Number.isFinite(radius) ? Math.max(0, radius) : 0, width / 2, height / 2),
  };
}

function observePrismComposer(surface, onChange) {
  const window = surface?.ownerDocument?.defaultView;
  if (!surface || !window) {
    onChange(null);
    return { refresh() {}, dispose() {} };
  }
  let disposed = false, frame = null, card = null, previous;
  const same = (a, b) => a === b || (a && b && ['left', 'top', 'width', 'height', 'radius'].every(key => a[key] === b[key]));
  function publish(bounds) {
    if (same(previous, bounds)) return;
    previous = bounds;
    onChange(bounds);
  }
  function refresh() {
    if (disposed || frame !== null) return;
    frame = window.requestAnimationFrame(() => {
      frame = null;
      if (!disposed) measure();
    });
  }
  function onRadiusTransition(event) {
    if (event.target === card && /^border-(?:(?:top|bottom)-(?:left|right)-)?radius$/.test(event.propertyName)) refresh();
  }
  const resize = typeof window.ResizeObserver === 'function' ? new window.ResizeObserver(refresh) : null;
  function measure() {
    const nextCard = surface.querySelector('[data-composer-card]');
    if (nextCard !== card) {
      if (card) resize?.unobserve(card);
      card = nextCard;
      if (card) resize?.observe(card);
    }
    if (!surface.isConnected || !card?.isConnected) { publish(null); return; }
    const surfaceStyle = window.getComputedStyle(surface), cardStyle = window.getComputedStyle(card);
    if ([surfaceStyle, cardStyle].some(style => style.display === 'none' || ['hidden', 'collapse'].includes(style.visibility))) {
      publish(null); return;
    }
    publish(projectPrismCardBounds(surface.getBoundingClientRect(), card.getBoundingClientRect(),
      surface.clientWidth, surface.clientHeight, parseFloat(cardStyle.borderRadius)));
  }
  const mutation = typeof window.MutationObserver === 'function' ? new window.MutationObserver(refresh) : null;
  resize?.observe(surface);
  mutation?.observe(surface, { childList: true, subtree: true });
  surface.addEventListener('scroll', refresh, { passive: true, capture: true });
  surface.addEventListener('transitionend', onRadiusTransition, { passive: true, capture: true });
  surface.addEventListener('transitioncancel', onRadiusTransition, { passive: true, capture: true });
  window.addEventListener('resize', refresh, { passive: true });
  measure();
  return {
    refresh,
    dispose() {
      if (disposed) return;
      disposed = true;
      if (frame !== null) window.cancelAnimationFrame(frame);
      frame = null;
      resize?.disconnect(); mutation?.disconnect();
      surface.removeEventListener('scroll', refresh, true);
      surface.removeEventListener('transitionend', onRadiusTransition, true);
      surface.removeEventListener('transitioncancel', onRadiusTransition, true);
      window.removeEventListener('resize', refresh);
      card = null;
    },
  };
}
