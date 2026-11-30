// Generátor ikon aplikace: node assets/icon-source/make-icons.js <výstupní složka>
// (vyžaduje Playwright). Výsledné PNG se kopírují do assets/images/.
const { chromium } = require('playwright');
const out = process.argv[2];

// Postava při shybu (pohled zepředu) v souřadnicích 1024 × 1024.
const figure = (color, frame = true) => `
  <g fill="none" stroke="${color}" stroke-linecap="round" stroke-linejoin="round">
    ${frame ? `
    <line x1="210" y1="300" x2="210" y2="872" stroke-width="34"/>
    <line x1="814" y1="300" x2="814" y2="872" stroke-width="34"/>
    <line x1="150" y1="872" x2="874" y2="872" stroke-width="30"/>` : ''}
    <line x1="210" y1="300" x2="814" y2="300" stroke-width="44"/>
    <polyline points="390,300 326,440 444,392" stroke-width="56"/>
    <polyline points="634,300 698,440 580,392" stroke-width="56"/>
    <polyline points="486,612 474,700 452,770" stroke-width="62"/>
    <polyline points="538,612 550,700 572,770" stroke-width="62"/>
  </g>
  <path d="M432 376 L592 376 Q600 376 598 388 L566 610 Q564 628 546 628 L478 628 Q460 628 458 610 L426 388 Q424 376 432 376 Z" fill="${color}" stroke="${color}" stroke-width="18" stroke-linejoin="round"/>
  <circle cx="512" cy="206" r="64" fill="${color}"/>`;

const bg = `
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#FF8A3D"/><stop offset="1" stop-color="#D9480F"/>
  </linearGradient></defs>
  <rect width="1024" height="1024" fill="url(#g)"/>`;

// figura posunutá a zmenšená kolem středu (pro bezpečnou zónu Androidu / splash)
const scaled = (s, inner) => `<g transform="translate(512 512) scale(${s}) translate(-512 -512)">${inner}</g>`;
// optický střed figury je ~ (512, 517) – mírně ji vycentrujeme
const centered = (inner) => `<g transform="translate(0 -24)">${inner}</g>`;

const files = [
  ['icon.png', 1024, bg + centered(scaled(0.84, figure('#FFFFFF'))), false],
  ['android-icon-background.png', 1024, bg, false],
  ['android-icon-foreground.png', 1024, centered(scaled(0.6, figure('#FFFFFF'))), true],
  ['android-icon-monochrome.png', 1024, centered(scaled(0.6, figure('#FFFFFF'))), true],
  ['splash-icon.png', 512, centered(figure('#FFFFFF')), true],
  ['favicon.png', 48, bg + centered(scaled(0.9, figure('#FFFFFF'))), false],
  ['preview.png', 1024, bg + centered(scaled(0.84, figure('#FFFFFF'))), false],
];

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  for (const [name, size, inner, transparent] of files) {
    await p.setViewportSize({ width: size, height: size });
    await p.setContent(`<html><body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1024 1024">${inner}</svg></body></html>`);
    await p.screenshot({ path: `${out}/${name}`, omitBackground: transparent });
  }
  await b.close();
})();
