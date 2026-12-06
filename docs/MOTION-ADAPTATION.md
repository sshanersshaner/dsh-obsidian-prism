# Motion adapter handoff

**Source:** RMvdesi/obsidian-prism, GPL-3.0-only, commit `f9294d6bb617ed45a1830b441ac5e1ca2795d6b7`. DSH adaptation updated 2026-12-06 for 1.1.0.

## Integration API

```js
const effects = createPrismEffects(window, document, { tier, mode });
const ambient = mountPrismAmbient(canvas, {
  tier, mode, rippleFrequency, glowCanvas, accent, darkPalette, lightPalette,
  getExcludedRects: () => currentInputCardRects,
});
const rim = mountPrismRim(rimCanvas, { mode, tier, getState });
const layout = observePrismComposer(sceneElement, onCardBounds);
// teardown: effects.dispose(); ambient.dispose(); rim.dispose(); layout.dispose();
```

`mode` is `full | eco`; `tier` is `off | subtle | standard | ultra`. Preferences expose `performanceMode` independently from motion intensity. These ordinary factories remain inside the Client factory, with no global publication. Build includes vendor spring/ripple/rim before the adapters. `getExcludedRects` returns current viewport rectangles; the runtime reads the real input cards when a pointer event is processed.

`createPrismEffects` animates verified DSH sidebar/context/composer/header controls and plugin settings. Original spring sampling is unchanged; Full uses richer button and menu motion plus a bounded stagger, Eco uses smaller changes and opacity-only menu entry. Subtle uses two distinct frames so upstream's subtle-tier reduction cannot erase the entire pulse. Passive listeners do not prevent or stop business events; mascot/no-press subtrees are excluded. Disposal cancels only owned animations and disconnects the mutation observer. Off/system reduced motion/document hidden state suppress animation.

## Scene layout and ownership

The current local linked 1.1.0 correction replaces the earlier 120px roof that incorrectly combined glyph background, rim and crystal bar. `PrismScene` registers as a `conversation.hero.frame` HOC; the official frame contains the scroll body and input card in every conversation phase. React renders its owned background canvases first, then the original `children` in the foreground, followed by the card rim and companion stage. The wrapper adds no isolation or transform stacking context. The opaque input card covers the background; glyph/glow belong to the main conversation background rather than a strip above the input.

The local `surface-layout.js` adapter only reads `[data-composer-card]` geometry relative to the scene. ResizeObserver, child-list MutationObserver, captured scroll, window resize and card radius-transition events refresh the bounds; disposal disconnects observers, removes listeners and cancels a pending measurement. It does not replace host DOM or control editor state.

## Ambient budgets and ownership

| Detail | Full | Eco |
| --- | --- | --- |
| Subtle / Standard / Ultra target draw rate | 40 / 60 / 60 FPS | 15 / 20 / 24 FPS |
| Glyph DPR cap | 2 | 1 |
| Horizon glow | Original renderer, DPR cap 1.75 | Omitted |
| Glyph renderer | Original WebGL2 preference with original fallback | Original Canvas2D |
| Palette | Original accent/warm spectra and full light layers | Same palette family, reduced intensity |
| Pointer waves | Press, aura and velocity skimmer | Same interaction types with lower sampling/render cost |

These rates are scheduling limits, not measured device frame rates or battery savings. The original wave solver advances by actual elapsed seconds split into at most 50ms steps, with 150ms bounded catch-up. This preserves the 1.0.1 slow-tier timing fix.

`rippleFrequency` is `low | medium | high | unlimited`, defaulting to `medium` for existing or invalid preferences without changing the localStorage key. Low/Medium/High impose a shared minimum interval of 1500/1000/500 ms between press disturbances and movement skimmers. The first eligible disturbance is immediate; suppressed events are dropped, never queued. Unlimited retains immediate presses and the original Full/Eco movement sampling floor of 16/48 ms. Aura tracking, rendering FPS and wave propagation are unchanged. Settings display localized tier names only, without numeric intervals.

React owns stable glyph and glow canvas nodes; switching mode changes the Ambient key to unmount and recreate the nodes because browsers cannot switch a canvas between WebGL and 2D contexts. Each renderer release on resize, pause or effect restart uses `dispose(true)` to retain the context while releasing renderer resources. A shared WeakMap remembers only confirmed WebGL2 contexts across same-node effect restarts; final detached-node cleanup explicitly loses those contexts after removing listeners, without allocating any new context during cleanup. Backing dimensions are zeroed during sleep; no Canvas2D context is requested just to clear a WebGL canvas.

Hidden/blurred/offscreen/disconnected/reduced-motion/off states stop RAF and release the backing stores; observers and focus/visibility events wake the layer. Adapter context-loss listeners independently call `preventDefault()` so recovery remains possible even after internal renderer listeners were removed during a pause.

Document passive capture observes pointer movement/down before pets stop bubbling, but processes only points inside the conversation background canvas and outside the current card rectangles supplied by `getExcludedRects`, skipping dialog/menu/listbox targets. The callback reads live card bounds so input moves or resizes do not leave stale interaction exclusions. Background canvases remain pointer-transparent and behind the original conversation content; this does not cancel DSH input or alter pet dragging.

## Input-card rim

`mountPrismRim(rimCanvas, { mode, tier, getState })` drives the original Canvas2D near-field rim painter with one adapter RAF (40 FPS subtle, otherwise up to 60). `getState` returns `{ isDark, accentTone, darkPalette, lightPalette, cornerRadius }`; Follow maps to the appropriate source default/warm spectrum. React places its own rim wrapper at the measured card bounds and masks it to a one-pixel outline, so the colored frame surrounds the real input card without filling the editor surface. Full adds the animated rim canvas; Eco/Off retain the CSS outline without creating the animated renderer.

The prior 28px crystal capsule was a misplaced port of the original model/effort control, not the composer outline. The current API takes no `crystalCanvas`, and neither this adapter nor the scene calls `mountCrystalPrismBar`. The crystal vendor is retained for source/parity preservation, not mounted as a composer effect.

Hidden, offscreen, blurred and system reduced-motion states stop the rim RAF, dispose its Canvas2D renderer and zero backing stores; resume recreates the renderer. React owns and removes every canvas node. Ambient WebGL context recovery and final release remain handled by the ambient adapter described above. No source editor/route/model-state bridge, SVG icon replacement, token telemetry or 3D tavern is installed.

## Companion interactions

The original 84px stage is positioned at `cardTop - 75px`, overlapping the card top by 9px so companions stand on the card's upper edge. `conversation.input.dock` now contributes only a transparent 75px clearance item when companions are enabled; it no longer owns the background or a separate visible roof bar.

Full/Eco use the same original drag velocity filter, 35ms stop-before-release rule, launch multipliers, ballistic time integration, gravity, resistance, collisions, rebound and tower logic. Gesture timestamps use the event clock, normalizing epoch timestamps when needed, instead of main-thread delivery time; viewport deltas are converted to unscaled host coordinates. Eco caps companion canvas DPR at 1 and quiets dozing pets sooner, without lowering active physics time. Off and system reduced motion intentionally suppress ballistic animation in both modes.

## Verification limits

The ambient renderer's original 2D fallback covers unavailable WebGL. If a WebGL context was acquired but shader compilation/linking then fails, the same canvas cannot acquire a 2D context; the glyph or glow layer may remain unavailable. This upstream boundary is retained and not described as universal fallback. Energy saving uses a newly keyed 2D glyph canvas and omits the glow and animated rim.

The existing checks cover source spring/wave golden fixtures and direct parity with the pinned upstream checkout, rendering budgets/spectra and pointer bounds, paused context recovery, subtle pulse frames, and real drag/release/launch functions through pure-state harnesses. The latest local integration run passed 38 checks with no failures or skips, including shared ripple cooldown boundaries in Full/Eco, Unlimited behavior, frequency persistence and tier-only labels, generated Client freshness, card geometry and radius transitions, pointer exclusions, composer-rim cleanup and a static companion layer/pointer contract. Client syntax and original companion artwork/algorithm parity also passed. Without the optional upstream checkout, three parity checks are skipped and the remaining checks still run.

The latest companion correction raises `.ps-pet-roof` from z-index 8 to 20; the container remains pointer-transparent and actors retain pointer-events:auto. The wrappers still add no stacking context. No browser hit stack, host inert state or popover portal ancestry was inspected, so actual interaction recovery and popover ordering are unverified. These checks do not claim live canvas, pointer, touch, screen-reader or performance validation. Restart DSH to load the corrected Client and inspect companions, input/send controls and overlapping popovers in both modes.
