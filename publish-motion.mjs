import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { Script } from 'node:vm';

// Publish the reviewed Motion snapshot; npm run build retains the previous site.
const source = await readFile(new URL('./motion.html', import.meta.url), 'utf8');
const marker = 'const [files,modules,pages,styles]=';
const start = source.indexOf(marker) + marker.length;
const end = source.indexOf(';\nconst mem=', start);
if (start < marker.length || end < start) throw new Error('Invalid Motion snapshot');
const [files, modules, pages, styles] = JSON.parse(source.slice(start, end));
if (!pages['/'] || (pages['/'][0].match(/class="r74-card"/g) || []).length !== 7) {
  throw new Error('The published homepage must contain all seven reviews');
}
for (const [route, [html, names]] of Object.entries(pages)) {
  for (const name of names) {
    if (!modules[name]) throw new Error(`Missing module ${name} on ${route}`);
  }
  for (const [, sheet] of html.matchAll(/data-sheet="([^"]+)"/g)) {
    if (!styles[sheet]) throw new Error(`Missing stylesheet ${sheet}`);
  }
  new Script('const mods={};\n' + names.map(name => modules[name]).join('\n'), { filename: route });
}
for (const [asset, value] of Object.entries(files)) {
  if (!value.startsWith('data:') || !value.includes(';base64,')) throw new Error(`Invalid asset ${asset}`);
}
await mkdir('dist', { recursive: true });
await cp(new URL('./motion.html', import.meta.url), 'dist/index.html');
await writeFile('dist/.nojekyll', '');
console.log(`Prepared Motion: ${Object.keys(pages).length} pages, 7 reviews, ${Object.keys(files).length} embedded assets`);
