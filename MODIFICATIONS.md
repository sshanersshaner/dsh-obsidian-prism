# Modifications

This bundle is an independent DeepSeek Harness adaptation of RMvdesi/obsidian-prism at commit `f9294d6bb617ed45a1830b441ac5e1ca2795d6b7` (package version 1.0.9-beta.4).

Modified 2026-12-05–2026-12-06 for the DSH 0.2.2-rc.5 web client.

- Ported the pixel companion rig into a scoped Client module. The current local 1.1.0 correction positions companions at the real input card's top edge through the `conversation.hero.frame` scene; `conversation.input.dock` reserves only 75px of transparent clearance.
- Reused the source visual language for DSH theme token overlays, while preserving DSH light/dark preference. Primary button foreground uses the higher-contrast black/white value while preserving the original accent; all shipped combinations are checked at 4.5:1 or better.
- Derived source files: `vendor/mascot-rig.js` from upstream `dual-mascot-rig.js`; `vendor/motion.js` from `motion-engine.js`; `vendor/ripple.js` from `ripple-core.js`; `vendor/prism-rim.js` from `prism-rim-canvas.js`; `vendor/crystal-prism.js` from `crystal-prism-core.js`; `src/mascot.css` geometry and `src/preferences.mjs` palette values from upstream `style.css`.
- Removed upstream global publication and Antigravity application integration; retained original pet art/algorithms and ripple glyph rendering. DSH listeners, preferences, scene geometry and disposal live in the local Client adapter, with no upstream controller installed.
- Added independent darkPalette and lightPalette controls, accent, corner-radius, motion, companion roster, and ambient-ripple preferences.
- Persisted display preferences in browser localStorage only.
- Added DSH bundle configuration UI, English and Chinese metadata, and an original SVG icon.
- Scoped styles to DSH semantic attributes and the plugin-owned companion stage. Companion focus and reduced-motion rules use DSH label tokens and explicit transition overrides for contrast and predictable shutdown.
- Fixed the 1.0.1 ambient adapter to subdivide actual frame elapsed time before advancing the original wave solver; 14 FPS subtle mode no longer loses time at the solver's 50ms per-call limit, and catch-up stays bounded at 150ms.
- Version 1.1.0 adds Full / Energy saving rendering modes. Full restores the original horizon glow and glyph pointer aura/skimmer/press waves with source spectrum mapping, richer scoped materials, button/menu springs and menu stagger. Eco reduces ambient frame rate and canvas DPR; it retains interactions and the same ballistic simulation.
- Companion Full uses canvas DPR up to 2; Eco caps DPR at 1 and reaches quiet sleep sooner after dozing. Drag velocity uses event timestamps and converts scaled viewport movement into local host units; the original velocity filter, stop threshold, gravity, drag, rebounds, collisions and stacking remain unchanged.
- Mode changes rebuild React-owned ambient canvases to avoid mixing WebGL and Canvas2D contexts on one node. Hidden, offscreen, blurred and reduced-motion states pause drawing; retained WebGL contexts can recover from context loss even while paused. The original ripple factory now also exposes its existing horizon renderer.
- Corrected the initial 1.1.0 layout that combined glyph, rim and crystal optics in a 120px roof. The scene now draws glyph/glow behind the original conversation children, measures the real input card through local ResizeObserver/MutationObserver and scroll/window-resize events, and places a one-pixel masked outline around that card. Full adds the original Canvas2D near-field rim painter. The 84px companion stage starts 75px above the card, overlapping its top edge by 9px; pointer waves exclude the card's current rectangle.
- The original model/effort crystal bar is not a composer effect. No `crystalCanvas` or `mountCrystalPrismBar` is mounted by the current scene or rim adapter; the crystal vendor remains for source/parity preservation. This correction does not imply screenshot or live-pointer validation.
- Raised the companion roof's outer stacking layer from z-index 8 to 20, retaining pointer-transparent containers and interactive actors. Added a static layer/pointer contract check. The host hit target and popover ancestry remain unverified; no original artwork, drag physics or IntersectionObserver/inert logic was changed by this patch.
- Version 1.1.1 adds Low / Medium / High / Unlimited ripple-frequency tiers to the existing browser preferences and bilingual settings. Medium is the default for missing/invalid values. The local ambient adapter shares a 1500 / 1000 / 500 ms cooldown across press waves and movement skimmers; Unlimited retains the original sampling rules. UI labels contain tier names only; wave propagation and pointer aura remain continuous.
- No DSH business messages or send behavior is changed.

The upstream `LICENSE`, `NOTICE`, and `THIRD_PARTY_NOTICES.md` files are included as byte-for-byte copies.
