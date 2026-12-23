import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
const PAGE = pathToFileURL(new URL('../index.html', import.meta.url).pathname).href;
import fs from 'node:fs';
const a = {};
for (let i = 2; i < process.argv.length; i += 2) a[process.argv[i].replace(/^--/, '')] = process.argv[i+1];
const out = a.out || '/var/cache/orange-tmp/task516/sheet';
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal','--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 852, height: 480 }, deviceScaleFactor: 1 });
page.on('pageerror', e => console.log('[pageerror]', e));
await page.goto(`${PAGE}?capture=1&w=852&h=480&clean=1${a.q?'&'+a.q:''}`);
await page.waitForFunction(() => window.__water && window.__water.ready);
await page.evaluate((demo) => { if (demo) window.__water.demo(); else window.__water.reset(); }, a.demo !== '0');
const times = (a.t || '1,3,5,7,9,11,13,15,17,19,21,23').split(',').map(Number);
let cur = 0, i = 0;
for (const t of times) {
  const n = Math.round((t - cur) * 60);
  if (n > 0) await page.evaluate(n => window.__water.advance(n), n);
  cur = t;
  await page.screenshot({ path: `${out}/s_${String(i++).padStart(2,'0')}.png` });
}
console.log('done', JSON.stringify(await page.evaluate(() => window.__water.state())));
await browser.close();
