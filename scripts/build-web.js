/**
 * Sestaví webovou verzi do složky dist/ připravenou pro GitHub Pages.
 * Použití: EXPO_BASE_URL=/kalistenika node scripts/build-web.js
 */
const { execSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const base = (process.env.EXPO_BASE_URL ?? '').replace(/\/$/, '');
const dist = path.resolve('dist');

fs.rmSync(dist, { recursive: true, force: true });
execSync('npx expo export --platform web --output-dir dist', { stdio: 'inherit', env: process.env });

for (const file of ['index.html', 'manifest.webmanifest']) {
  const p = path.join(dist, file);
  fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replaceAll('%BASE_URL%', base));
}
// GitHub Pages: přímé odkazy na podstránky obslouží 404.html (= stejná aplikace).
fs.copyFileSync(path.join(dist, 'index.html'), path.join(dist, '404.html'));
// Vypne zpracování Jekyllem (jinak by se nezveřejnila složka _expo).
fs.writeFileSync(path.join(dist, '.nojekyll'), '');
console.log(`Hotovo: dist/ (base URL: "${base || '/'}")`);
