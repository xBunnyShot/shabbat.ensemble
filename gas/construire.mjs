import { build } from 'esbuild';
const F = ['doGet', 'doPost', 'tache', 'preparer', 'nouveauCode'];
await build({ entryPoints: [new URL('source.js', import.meta.url).pathname], outfile: new URL('Code.gs', import.meta.url).pathname, bundle: true, format: 'iife', globalName: 'SE', target: 'es2020', charset: 'utf8', legalComments: 'inline',
  banner: { js: '// Fichier assemblé : modifier gas/source.js ou public/core.js, puis npm run build.' },
  footer: { js: F.map(f => `function ${f}(e) { return SE.${f}(e); }`).join('\n') } });
