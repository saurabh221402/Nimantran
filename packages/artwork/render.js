// Paints the pictures and writes them straight into the website.
//   npm run paint -- kamal noor     one or more scenes from src/themes.js, with their share pictures
//   npm run paint -- functions      the pictures for haldi, sangeet and the other functions
//   npm run paint -- all
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const out = here('../../apps/web/public/art/');
const wobble = (id, frequency, seed, scale) =>
  `<filter id="${id}" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="${frequency}" numOctaves="3" seed="${seed}"/><feDisplacementMap in="SourceGraphic" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/></filter>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
page.on('pageerror', (error) => {
  throw error;
});
const load = async () => {
  // A new page each time, because the brushes declare globals and remember the last scene.
  await page.goto('about:blank');
  await page.setContent(
    `<svg width="0" height="0">${wobble('wob', 0.018, 4, 9)}${wobble('fin', 0.03, 8, 3.5)}</svg>`,
  );
  for (const file of ['paint', 'themes', 'events']) await page.addScriptTag({ path: here(`src/${file}.js`) });
};
await load();
await mkdir(out, { recursive: true });

const scenes = await page.evaluate('Object.keys(TH)');
const asked = process.argv.slice(2);
const jobs = asked.includes('all') ? [...scenes, 'functions'] : asked;
const unknown = jobs.filter((job) => job !== 'functions' && !scenes.includes(job));
if (!jobs.length || unknown.length) {
  console.error(`Choose from: ${scenes.join(', ')}, functions, all.`);
  process.exit(1);
}

for (const job of jobs) {
  await load();
  const pictures = await page.evaluate((name) => {
    const made = name === 'functions' ? renderEvents() : render(name);
    return Object.entries(made).map(([part, [canvas, quality]]) => [
      part,
      canvas.toDataURL('image/webp', quality),
    ]);
  }, job);
  for (const [part, url] of pictures) {
    const file = `${job === 'functions' ? 'ev' : job}-${part}.webp`;
    await writeFile(out + file, Buffer.from(url.split(',')[1], 'base64'));
    console.log(file);
  }
  if (job !== 'functions') await share(job);
}
await browser.close();

/** The wide picture that WhatsApp shows with a link. */
async function share(scene) {
  const src = async (part) =>
    'data:image/webp;base64,' + (await readFile(`${out}${scene}-${part}.webp`)).toString('base64');
  const [scenery, corner] = [await src('bg'), await src('corner')];
  const flowers = [
    'left:-10px;top:-10px',
    'right:-10px;top:-10px;transform:scaleX(-1)',
    'right:-10px;bottom:-10px;transform:scale(-1)',
    'left:-10px;bottom:-10px;transform:scaleY(-1)',
  ];
  await page.setContent(
    `<body style="margin:0;overflow:hidden"><img src="${scenery}" style="position:absolute;width:1200px;top:-1080px">${flowers.map((at) => `<img src="${corner}" style="position:absolute;width:320px;${at}">`).join('')}`,
  );
  await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode())));
  await page.screenshot({ path: `${out}${scene}-share.jpg`, type: 'jpeg', quality: 80 });
  console.log(`${scene}-share.jpg`);
}
