const h = React.createElement;
const PRISM_SOURCE = 'dsh-prism-skin';
const SKIN_STYLE = __PRISM_STYLE__;
const PRISM_MESSAGES = __PRISM_MESSAGES__;

return {
  inject: ['slots', 'theme', 'locale'],
  apply(ctx) {
    ctx.effect(() => {
      const store = createPrismStore(window);
      const ns = `${PRISM_SOURCE}.appearance`;
      const removeLocales = Object.entries(PRISM_MESSAGES).map(([lang, dict]) => ctx.locale.register(ns, lang, dict));
      const t = ctx.locale.bind(ns);
      const subscribeLocale = fn => ctx.locale.subscribe(fn);
      const getLocale = () => ctx.locale.getSnapshot();
      const subscribeTheme = fn => ctx.on('theme/change', fn);
      const getTheme = () => ctx.theme.getTheme();
      function useText() { React.useSyncExternalStore(subscribeLocale, getLocale); return t; }
      function usePrefs() { return React.useSyncExternalStore(store.subscribe, store.getSnapshot); }

      function Appearance({ view }) {
        const text = useText();
        const { prefs, storageIssue } = usePrefs();
        if (view === 'summary') return text('title');
        const select = (key, values) => h('label', { className: 'ps-setting', key },
          h('span', null, text(key)),
          h('select', { value: prefs[key], onChange: e => store.update({ [key]: e.target.value }) },
            values.map(value => h('option', { key: value, value }, text(value)))));
        const toggle = key => h('label', { className: 'ps-setting', key },
          h('span', null, text(key)), h('input', { type: 'checkbox', checked: prefs[key], onChange: e => store.update({ [key]: e.target.checked }) }));
        return h('section', { className: 'ps-settings', 'aria-label': text('title') },
          h('h3', null, text('title')), h('p', { className: 'ps-muted' }, text('scope')),
          toggle('enabled'),
          h('fieldset', { disabled: !prefs.enabled, className: 'ps-fields' },
            select('performanceMode', ['full', 'eco']),
            select('darkPalette', ['obsidian', 'warm']), select('lightPalette', ['crystal', 'alabaster']),
            select('accent', ['follow', 'cobalt', 'iris', 'amber', 'mono']), select('corners', ['sharp', 'balanced', 'soft']),
            select('motion', ['off', 'subtle', 'standard', 'ultra']), select('mascot', ['off', 'crab', 'minis', 'quad', 'quad-minis']),
            toggle('ambient'), select('rippleFrequency', ['low', 'medium', 'high', 'unlimited'])),
          h('p', { className: 'ps-muted' }, text('performanceHelp')),
          h('p', { className: 'ps-muted' }, text('motionHelp')),
          h('button', { type: 'button', onClick: () => store.reset() }, text('reset')),
          h('p', { role: 'status', className: storageIssue ? 'ps-storage-error' : 'ps-muted' }, text(storageIssue ? 'storageIssue' : 'saved')),
          h('details', null, h('summary', null, text('helpTitle')), h('p', null, text('help'))),
          h('p', { className: 'ps-muted' }, text('credits')));
      }

      function MascotHost({ prefs }) {
        const hostRef = React.useRef(null);
        const stageRef = React.useRef(null);
        const [failed, setFailed] = React.useState(false);
        const text = useText();
        const theme = React.useSyncExternalStore(subscribeTheme, getTheme);
        React.useLayoutEffect(() => {
          const host = hostRef.current;
          const rig = createMascotRig(window);
          try {
            stageRef.current = rig.mountDualMascotStage(host, { rootElement: host, mascot: prefs.mascot, camp: 'deepseek', mode: prefs.performanceMode });
            if (!stageRef.current) setFailed(true);
          } catch (error) { console.error('Prism companions failed to mount', error); setFailed(true); }
          const visibility = typeof window.IntersectionObserver === 'function' ? new window.IntersectionObserver(entries => {
            const visible = entries.some(entry => entry.isIntersecting);
            host.inert = !visible;
            stageRef.current?.park(!visible);
          }) : null;
          visibility?.observe(host);
          return () => { visibility?.disconnect(); stageRef.current?.dispose(); stageRef.current = null; rig.dispose(host); };
        }, []);
        React.useLayoutEffect(() => {
          const host = hostRef.current;
          host.setAttribute('data-ag-cs-theme', theme.active.colorScheme);
          host.setAttribute('data-ag-cs-palette', prefs.darkPalette);
          host.setAttribute('data-ag-cs-light-preset', prefs.lightPalette);
          host.setAttribute('data-ag-cs-accent', prefs.accent);
          host.setAttribute('data-ag-cs-motion', prefs.motion);
          stageRef.current?.setState({ mascot: prefs.mascot, mode: prefs.performanceMode });
          // The rig owns these nodes; localized hints stay inside our exclusive host.
          for (const el of host.querySelectorAll('[data-mascot-id], [data-mini-crab]')) {
            const mini = el.hasAttribute('data-mini-crab');
            const id = el.getAttribute(mini ? 'data-mini-crab' : 'data-mascot-id');
            const hint = text(mini ? 'miniHint' : 'petHint');
            el.setAttribute('aria-label', `${text(id)}. ${hint}`);
            el.setAttribute('title', hint);
          }
        }, [prefs, theme, text, ctx.locale.getSnapshot().revision]);
        return h(React.Fragment, null,
          h('div', { ref: hostRef, className: 'ps-mascot-stage', 'data-dsh-prism-owned': 'mascot' }),
          failed && h('p', { role: 'status', className: 'ps-roof-error' }, text('stageError')));
      }
      function Ambient({ tier, mode, rippleFrequency, accent, darkPalette, lightPalette, surfaceRef }) {
        const canvasRef = React.useRef(null);
        const glowRef = React.useRef(null);
        const theme = React.useSyncExternalStore(subscribeTheme, getTheme);
        const scheme = theme.active.colorScheme;
        React.useEffect(() => {
          const layer = mountPrismAmbient(canvasRef.current, { tier, mode, rippleFrequency, glowCanvas: glowRef.current, accent, darkPalette, lightPalette,
            getExcludedRects: () => Array.from(surfaceRef.current?.querySelectorAll('[data-composer-card]') || [], card => card.getBoundingClientRect()) });
          return () => layer.dispose();
        }, [tier, mode, rippleFrequency, accent, darkPalette, lightPalette, scheme, surfaceRef]);
        return h('div', { className: 'ps-ambient-layer', 'data-prism-mode': mode, 'aria-hidden': 'true' },
          h('canvas', { ref: glowRef, className: 'ps-glow' }),
          h('canvas', { ref: canvasRef, className: 'ps-ambient' }));
      }
      function ComposerRim({ prefs, bounds }) {
        const canvasRef = React.useRef(null);
        const theme = React.useSyncExternalStore(subscribeTheme, getTheme);
        const scheme = theme.active.colorScheme;
        React.useEffect(() => {
          if (!canvasRef.current) return;
          const rim = mountPrismRim(canvasRef.current, { mode: prefs.performanceMode, tier: prefs.motion,
            getState: () => ({ isDark: scheme === 'dark', accentTone: prefs.accent, darkPalette: prefs.darkPalette,
              lightPalette: prefs.lightPalette, cornerRadius: Number.parseFloat(bounds.radius) || 0 }) });
          return () => rim.dispose();
        }, [prefs.performanceMode, prefs.motion, prefs.accent, prefs.darkPalette, prefs.lightPalette, scheme, bounds.radius]);
        return h('div', { className: 'ps-composer-rim', 'data-prism-accent': prefs.accent, 'aria-hidden': 'true',
          style: { left: bounds.left, top: bounds.top, width: bounds.width, height: bounds.height, borderRadius: bounds.radius } },
          prefs.performanceMode === 'full' && prefs.motion !== 'off' && h('canvas', { ref: canvasRef, className: 'ps-rim' }));
      }
      function PrismScene({ children }) {
        const { prefs } = usePrefs();
        const text = useText();
        const surfaceRef = React.useRef(null);
        const [bounds, setBounds] = React.useState(null);
        React.useLayoutEffect(() => {
          if (!prefs.enabled) { setBounds(null); return; }
          const observer = observePrismComposer(surfaceRef.current, setBounds);
          return () => observer.dispose();
        }, [prefs.enabled, prefs.corners]);
        // The official frame owns both the scroll body and composer in every phase.
        // Keep children in the same foreground wrapper even when Prism is disabled.
        return h('div', { ref: surfaceRef, className: 'ps-conversation-surface' },
          prefs.enabled && prefs.ambient && prefs.motion !== 'off' && h(Ambient, { key: prefs.performanceMode,
            tier: prefs.motion, mode: prefs.performanceMode, rippleFrequency: prefs.rippleFrequency, accent: prefs.accent, darkPalette: prefs.darkPalette,
            lightPalette: prefs.lightPalette, surfaceRef }),
          h('div', { className: 'ps-surface-content' }, children),
          prefs.enabled && bounds && h(ComposerRim, { prefs, bounds }),
          prefs.enabled && bounds && prefs.mascot !== 'off' && h('section', { className: 'ps-pet-roof', 'aria-label': text('roof'),
            style: { left: bounds.left, top: bounds.top - 75, width: bounds.width } }, h(MascotHost, { prefs })));
      }
      function PrismPetClearance() {
        const { prefs } = usePrefs();
        return prefs.enabled && prefs.mascot !== 'off' ? h('div', { className: 'ps-pet-clearance', 'aria-hidden': 'true' }) : null;
      }

      const body = document.body;
      const flags = ['data-dsh-prism-skin', 'data-dsh-prism-motion', 'data-dsh-prism-mode'];
      const previous = flags.map(name => body.getAttribute(name));
      const style = document.createElement('style');
      style.setAttribute('data-dsh-prism-owned', 'skin');
      style.textContent = SKIN_STYLE;
      document.head.appendChild(style);
      let restoreTokens = () => {};
      let effects = { dispose() {} };
      let signature;
      function applyAppearance() {
        const prefs = store.getSnapshot().prefs;
        const next = JSON.stringify([prefs.enabled, prefs.darkPalette, prefs.lightPalette, prefs.accent, prefs.corners, prefs.motion, prefs.performanceMode]);
        if (signature === next) return;
        signature = next;
        effects.dispose();
        restoreTokens();
        restoreTokens = () => {};
        if (prefs.enabled) {
          body.setAttribute(flags[0], 'enabled');
          body.setAttribute(flags[1], prefs.motion);
          body.setAttribute(flags[2], prefs.performanceMode);
          restoreTokens = ctx.theme.overrideTokens(PRISM_SOURCE, prismTokens(prefs));
          effects = createPrismEffects(window, document, { tier: prefs.motion, mode: prefs.performanceMode });
        } else { flags.forEach(name => body.removeAttribute(name)); }
      }
      applyAppearance();
      const unsubscribe = store.subscribe(applyAppearance);
      const removeScene = ctx.slots.inject('conversation.hero.frame', () => ctx.slots.register({
        name: 'conversation.hero.frame', id: 'dsh-prism-scene',
      }, PrismScene));
      const removeRoof = ctx.slots.inject('conversation.input.dock', () => ctx.slots.register({
        name: 'conversation.input.dock', id: 'dsh-prism-companions', order: 30,
      }, PrismPetClearance));
      const removeSettings = ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
        name: 'plugins.bundle.config', key: PRISM_SOURCE,
      }, Appearance));
      return () => {
        removeSettings(); removeRoof(); removeScene(); unsubscribe(); store.dispose();
        effects.dispose(); restoreTokens(); style.remove();
        removeLocales.forEach(dispose => dispose());
        flags.forEach((name, index) => {
          if (previous[index] === null) body.removeAttribute(name);
          else body.setAttribute(name, previous[index]);
        });
      };
    });
  },
};
