// Assemble la démonstration : node demo/construire.mjs <dossier>
import { cpSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
const ici = p => new URL(p, import.meta.url), but = process.argv[2] || 'demo/dist';
cpSync(ici('../public'), but, { recursive: true }); cpSync(ici('api.js'), but + '/api.js'); for (const f of ['app.webmanifest', 'sw.js', 'config.js', 'CNAME', '.nojekyll', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable.png']) rmSync(but + '/' + f);
writeFileSync(but + '/index.html', readFileSync(but + '/index.html', 'utf8').replace(/<(link rel="(manifest|apple-touch-icon)"|meta http-equiv|script src="config).*\n/g, '').replace('</title>', ` : démonstration</title>
<meta name="claude:search" content="Démonstration d'une application de mise en relation pour Shabbat, avec des personnes fictives. On s'inscrit comme hôte ou invité, on indique ses dates, l'organisation rapproche les profils et chacun accepte avant l'échange des coordonnées. Bordeaux et terre cuite, table de Shabbat illustrée.">`));
