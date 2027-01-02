// Assemble src/ et fonts/ en un seul fichier HTML, sans dépendance.
import { readFileSync as lire, writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const racine = new URL('../', import.meta.url);
const texte = f => lire(new URL(f, racine), 'utf8');

const SCRIPTS = ['contenu.js', 'contenu-evenements.js', 'contenu-suite.js', 'contenu-roles.js', 'contenu-epreuves.js', 'contenu-perso.js', 'contenu-pop.js', 'contenu-amis.js', 'contenu-royale.js', 'avatar.js', 'dessin.js', 'art.js', 'musique.js', 'audio.js', 'qr.js', 'telephones.js', 'roles.js', 'epreuves.js', 'equipes.js', 'communes.js', 'souvenirs.js', 'perso.js', 'amis.js', 'royale.js', 'pilote.js', 'exemples.js', 'film.js', 'game.js'];
const POLICES = [['Anton', 400, 'Anton-Regular'], ['Fira Sans', 500, 'FiraSans-Medium'], ['Fira Sans', 700, 'FiraSans-Bold']];

export const VERSION = JSON.parse(texte('package.json')).version.replace(/\.0$/, '');

export function construire() {
  const polices = POLICES.map(([nom, graisse, f]) =>
    `@font-face{font-family:"${nom}";font-weight:${graisse};src:url(data:font/woff;base64,${lire(new URL(`fonts/${f}.woff`, racine)).toString('base64')})}`).join('\n');
  const scripts = SCRIPTS.map(f => `<script>\n${texte('src/' + f)}</script>`).join('\n');
  // fonctions de remplacement : le contenu peut contenir des « $ »
  const html = texte('src/page.html')
    .replace('/*CSS*/', () => texte('src/style.css'))
    .replace('/*POLICES*/', () => polices)
    .replace('<!--SCRIPTS-->', () => scripts)
    .replace('__VERSION__', () => VERSION);
  mkdirSync(new URL('dist/', racine), { recursive: true });
  writeFileSync(new URL('dist/index.html', racine), html);
  writeFileSync(new URL('dist/telephone.html', racine), texte('src/telephone.html').replace('/*POLICES*/', () => polices).replace('/*AVATAR*/', () => texte('src/avatar.js') + texte('src/dessin.js')));
  return html.length;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) console.log(`dist/index.html : ${Math.round(construire() / 1024)} Ko`);
