import { execFileSync } from 'node:child_process';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';

const siteUrl = new URL(process.env.PROEKT74_PAGES_URL || 'https://roman-koryagin.github.io/proekt74-demo/');
const basePath = siteUrl.pathname.replace(/\/$/, '');
const outputDirectory = resolve('dist');

execFileSync(process.execPath, ['scripts/build.mjs'], {
  stdio: 'inherit',
  env: { ...process.env, PROEKT74_ORIGIN: siteUrl.href.replace(/\/$/, '') },
});

async function prepareDirectory(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      await prepareDirectory(path);
      continue;
    }
    const extension = extname(path);
    if (!['.html', '.css', '.js'].includes(extension)) continue;
    let content = await readFile(path, 'utf8');
    if (extension === '.html') {
      content = content.replace(/\b(href|src)="\/(?!\/)/g, `$1="${basePath}/`);
      content = content.replace(/\bsrcset="([^"]*)"/g, (attribute, sources) => {
        return 'srcset="' + sources.replace(/(^|,\s*)\/(?!\/)/g, `$1${basePath}/`) + '"';
      });
    } else if (extension === '.css') {
      content = content.replace(/url\((["']?)\/(?!\/)/g, `url($1${basePath}/`);
    } else {
      content = content.replace(/(['"])\/(brief|calculator)\//g, `$1${basePath}/$2/`);
    }
    await writeFile(path, content);
  }
}

await prepareDirectory(outputDirectory);
await writeFile(join(outputDirectory, '.nojekyll'), '');
console.log(`Prepared GitHub Pages at ${siteUrl.href}`);
