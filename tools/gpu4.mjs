import { chromium } from '/opt/orange/tools/node_modules/playwright/index.mjs';
import { pathToFileURL } from 'node:url';
const PAGE = pathToFileURL(new URL('../index.html', import.meta.url).pathname).href;
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal','--ignore-gpu-blocklist'] });
for (const [w, h, tier] of [[1280,720,3],[1920,1080,3],[2560,1440,3],[1280,720,2],[1280,720,1],[1280,720,0]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.log('[pageerror]', e));
  await page.goto(`${PAGE}?capture=1&w=${w}&h=${h}&tier=${tier}`);
  await page.waitForFunction(() => window.__water && window.__water.ready);
  await page.evaluate(() => window.__water.reset());
  const r = await page.evaluate(() => window.__water.benchTotal(30, 1));
  console.log(`${w}x${h} tier${tier}`, JSON.stringify(r));
  await page.close();
}
await browser.close();
