import { readFile, writeFile, rename, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = name => readFile(path.join(root, name), 'utf8');
const modules = ['vendor/mascot-rig.js', 'vendor/motion.js', 'vendor/ripple.js', 'vendor/prism-rim.js', 'vendor/crystal-prism.js', 'src/effects.js', 'src/rim-effects.js', 'src/surface-layout.js', 'src/preferences.mjs'];
const sources = await Promise.all(modules.map(read));
const [runtime, stageCss, skinCss, codeCss, messages] = await Promise.all([
  read('src/client-runtime.js'), read('src/mascot.css'), read('src/skin.css'), read('src/code.css'), read('src/messages.json'),
]);
const dictionaries = JSON.parse(messages);
const keys = Object.keys(dictionaries.en).sort();
if (JSON.stringify(keys) !== JSON.stringify(Object.keys(dictionaries.zh).sort())) throw new Error('Locale keys differ');
const css = `${stageCss}\n${skinCss}\n${codeCss}`;
for (const marker of ['__PRISM_STYLE__', '__PRISM_MESSAGES__']) {
  if (runtime.split(marker).length !== 2) throw new Error(`Expected one ${marker}`);
}
const body = runtime.replace('__PRISM_STYLE__', () => JSON.stringify(css))
  .replace('__PRISM_MESSAGES__', () => JSON.stringify(dictionaries));
const code = sources.map((source, index) => modules[index].endsWith('.mjs') ? source.replace(/^export /gm, '') : source).join('\n');
const output = `window.__ModuleLoader__.load({\n  id: 'dsh-prism-skin',\n  factory(require) {\n    const React = require('react');\n${code}\n${body}\n  },\n});\n`;
const target = path.join(root, 'client.js');
if (process.argv.includes('--check')) {
  if (await read('client.js') !== output) throw new Error('client.js is stale; run npm run build');
  console.log('Client matches source');
} else {
  const temp = `${target}.tmp`;
  try { await writeFile(temp, output, 'utf8'); await rename(temp, target); }
  catch (error) { await rm(temp, { force: true }); throw error; }
  console.log(`Built ${path.relative(root, target)} (${output.length} chars)`);
}
