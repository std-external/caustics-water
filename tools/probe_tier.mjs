import { chromium } from '/opt/orange/tools/node_modules/playwright/index.mjs';
import { pathToFileURL } from 'node:url';
const PAGE = pathToFileURL(new URL('../index.html', import.meta.url).pathname).href;
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal','--ignore-gpu-blocklist'] });
for (const probe of ['7', '2', '1', '0.3']) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  await page.goto(`${PAGE}?probe=${probe}`);
  await page.waitForFunction(() => window.__water && window.__water.ready, null, {timeout: 15000});
  await page.waitForTimeout(800);
  console.log('probe=' + probe, '->', await page.textContent('#btnQual'));
  await page.close();
}
await browser.close();
