import { spawn } from 'node:child_process';
import { cp, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { setTimeout } from 'node:timers/promises';

const output = 'angular/dist/browser';
const backend = process.argv.includes('--backend-running') ? undefined : spawn(process.execPath, ['dist/index.js'], {
  cwd: 'backend',
  stdio: 'inherit',
  env: { ...process.env, DATABASE_URL: 'file:./dev.db' },
});

async function fetchCatalog() {
  for (let attempt = 0; attempt < 20; attempt++) {
    try {
      const response = await fetch('http://localhost:1452/api/products', { signal: AbortSignal.timeout(2000) });
      const products = await response.json();
      if (response.ok && Array.isArray(products) && products.length > 0) return products;
    } catch {
      // Allow the backend a moment to start.
    }
    if (backend?.exitCode !== null && backend?.exitCode !== undefined) break;
    await setTimeout(500);
  }
  throw new Error('The backend did not return a product catalog.');
}

try {
  const products = await fetchCatalog();
  const indexPath = `${output}/index.html`;
  const html = await readFile(indexPath, 'utf8');
  const base = html.match(/<base href="([^"]+)">/)?.[1];
  if (!base?.startsWith('/') || !base.endsWith('/')) throw new Error('Missing absolute Pages base path.');

  const pagesHtml = html
    .replace(/<meta name="api-origin" content="[^"]+">/,
      '<meta name="api-origin" content="./"><meta name="catalog-path" content="api/products.json">')
    .replaceAll('/assets/', `${base}assets/`);
  if (!pagesHtml.includes('name="catalog-path"')) throw new Error('Missing API configuration in index.html.');

  await mkdir(`${output}/api`, { recursive: true });
  await Promise.all([
    writeFile(indexPath, pagesHtml),
    writeFile(`${output}/.nojekyll`, ''),
    writeFile(`${output}/api/products.json`, JSON.stringify(products)),
    cp('backend/public/image', `${output}/image`, { recursive: true }),
    ...((await readdir(output)).filter(file => file.endsWith('.css')).map(async file => {
      const path = `${output}/${file}`;
      const css = await readFile(path, 'utf8');
      await writeFile(path, css.replaceAll('/assets/', `${base}assets/`));
    })),
  ]);
  console.log(`Prepared GitHub Pages catalog with ${products.length} products.`);
} finally {
  backend?.kill();
}
