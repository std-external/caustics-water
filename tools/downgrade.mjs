import { chromium } from '/opt/orange/tools/node_modules/playwright/index.mjs';
import { pathToFileURL } from 'node:url';
const PAGE = pathToFileURL(new URL('../index.html', import.meta.url).pathname).href;
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal','--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
page.on('pageerror', e => console.log('[pageerror]', e));
// 强制「预算 = 0.5ms」→ 每档都超预算，应该自动一路降到 低
await page.goto(PAGE + '?budget=0.5');
await page.waitForFunction(() => window.__water && window.__water.ready);
for (let i = 0; i < 16; i++) { await page.waitForTimeout(1000); console.log(i + 's:', await page.textContent('#btnQual'), '|', await page.textContent('#fps')); }
await browser.close();
