import { chromium } from '/opt/orange/tools/node_modules/playwright/index.mjs';
import { pathToFileURL } from 'node:url';
const PAGE = pathToFileURL(new URL('../index.html', import.meta.url).pathname).href;
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal','--ignore-gpu-blocklist'] });
const cases = process.argv.slice(2);
for (const q of cases) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  await page.goto(`${PAGE}?capture=1&w=1280&h=720&tier=3&${q}`);
  await page.waitForFunction(() => window.__water && window.__water.ready);
  await page.evaluate(() => window.__water.reset());
  const r = await page.evaluate(() => window.__water.benchTotal(30, 1));
  console.log(q.padEnd(28), JSON.stringify(r));
  await page.close();
}
await browser.close();
