// SPDX-License-Identifier: GPL-3.0-only
// Palette values adapted from RMvdesi/obsidian-prism style.css:30-95,147-161.
// Source f9294d6bb617ed45a1830b441ac5e1ca2795d6b7; DSH mapping modified 2026-12-05.
export const PRISM_DEFAULTS = Object.freeze({
  enabled: true, darkPalette: 'obsidian', lightPalette: 'crystal', accent: 'follow',
  corners: 'balanced', motion: 'standard', performanceMode: 'full', mascot: 'quad', ambient: true, rippleFrequency: 'medium',
});
const PRISM_CHOICES = {
  darkPalette: ['obsidian', 'warm'], lightPalette: ['crystal', 'alabaster'],
  accent: ['follow', 'cobalt', 'iris', 'amber', 'mono'], corners: ['sharp', 'balanced', 'soft'],
  rippleFrequency: ['low', 'medium', 'high', 'unlimited'],
  motion: ['off', 'subtle', 'standard', 'ultra'], performanceMode: ['full', 'eco'], mascot: ['off', 'crab', 'minis', 'quad', 'quad-minis'],
};
export function normalizePrism(input) {
  const raw = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  return Object.fromEntries(Object.entries(PRISM_DEFAULTS).map(([key, fallback]) => [key,
    typeof fallback === 'boolean' ? (typeof raw[key] === 'boolean' ? raw[key] : fallback)
      : PRISM_CHOICES[key].includes(raw[key]) ? raw[key] : fallback,
  ]));
}
export function prismTokens(input) {
  const prefs = normalizePrism(input);
  const warm = prefs.darkPalette === 'warm';
  const alabaster = prefs.lightPalette === 'alabaster';
  const pair = (light, dark) => ({ light, dark });
  const tokens = {
    '--dsw-alias-bg-base': pair(alabaster ? '#F6F4EE' : '#F4F7FB', warm ? '#141413' : '#0B0B0E'),
    '--dsw-alias-bg-layer-1': pair('#FFFFFF', warm ? '#1B1A18' : '#141418'),
    '--dsw-alias-bg-layer-2': pair(alabaster ? '#F1EEE6' : '#ECF1F9', warm ? '#22201D' : '#1C1C22'),
    '--dsw-alias-bg-overlay': pair(alabaster ? '#FDFBF7' : '#FCFDFE', warm ? '#181614' : '#17181E'),
    '--dsw-alias-border-l1': pair(alabaster ? '#2A20141D' : '#0F172A1C', warm ? '#F5F0E60E' : '#DAE4FF0D'),
    '--dsw-alias-border-l2': pair(alabaster ? '#2A201428' : '#0F172A26', warm ? '#F5F0E614' : '#DAE4FF11'),
    '--dsw-alias-brand-primary': pair(alabaster ? '#C25934' : '#2563EB', warm ? '#D97757' : '#669DF6'),
    '--dsw-alias-label-primary': pair(alabaster ? '#1C1814' : '#0F172A', warm ? '#F2EFE9' : '#F2F2F5'),
    '--dsw-alias-label-secondary': pair(alabaster ? '#574F45' : '#4B5B73', warm ? '#A39E93' : '#8A8A98'),
    '--dsw-alias-state-error-primary': pair('#DC2626', '#E5534B'),
    '--dsw-alias-state-idle-primary': pair(alabaster ? '#645B50' : '#596880', warm ? '#6E6A61' : '#626270'),
    '--dsw-alias-state-success-primary': pair(alabaster ? '#15803D' : '#059669', warm ? '#56A87E' : '#50A37B'),
    '--dsw-alias-state-warn-primary': pair('#D97706', warm ? '#E5A93B' : '#F2B84B'),
    '--dsw-specific-sidebar-fill': pair(alabaster ? '#EBE6DC' : '#E8EEF6', warm ? '#10100F' : '#09090B'),
  };
  const accents = { cobalt: ['#2563EB', '#669DF6'], iris: ['#7C3AED', '#A58AF8'], amber: ['#D97706', '#F2B84B'], mono: ['#334155', '#D4D7E0'] };
  if (accents[prefs.accent]) tokens['--dsw-alias-brand-primary'] = pair(...accents[prefs.accent]);
  const foreground = color => {
    const rgb = color.slice(1).match(/../g).map(part => parseInt(part, 16) / 255)
      .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
    const luminance = rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722;
    return luminance > .1791288 ? '#000000' : '#FFFFFF';
  };
  const brand = tokens['--dsw-alias-brand-primary'];
  tokens['--dsw-alias-label-primary-foreground'] = pair(foreground(brand.light), foreground(brand.dark));
  const radii = { sharp: [2, 4, 6, 10, 14, 16], balanced: [4, 6, 10, 13, 16, 18], soft: [6, 10, 14, 16, 20, 22] };
  ['xs', 'sm', 'md', 'lg', 'xl', 'panel'].forEach((name, i) => {
    const px = `${radii[prefs.corners][i]}px`;
    tokens[`--dsw-radius-${name}`] = pair(px, px);
  });
  return tokens;
}

// Display preferences only. No profile, account, session or message data is stored.
export function createPrismStore(win) {
  const key = 'dsh-prism:appearance:v1';
  const listeners = new Set();
  function load() {
    try {
      const raw = win.localStorage.getItem(key);
      return { prefs: normalizePrism(raw === null ? null : JSON.parse(raw)), storageIssue: false };
    } catch { return { prefs: normalizePrism(null), storageIssue: true }; }
  }
  let snapshot = load();
  const notify = () => listeners.forEach(fn => fn());
  const storageChanged = event => {
    if (event.key === key || event.key === null) { snapshot = load(); notify(); }
  };
  win.addEventListener('storage', storageChanged);
  return {
    getSnapshot: () => snapshot,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    update(patch) {
      const prefs = normalizePrism({ ...snapshot.prefs, ...patch });
      let storageIssue = false;
      try { win.localStorage.setItem(key, JSON.stringify(prefs)); } catch { storageIssue = true; }
      snapshot = { prefs, storageIssue };
      notify();
    },
    reset() { this.update(PRISM_DEFAULTS); },
    dispose() { win.removeEventListener('storage', storageChanged); listeners.clear(); },
  };
}
