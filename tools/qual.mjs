import { chromium } from '/opt/orange/tools/node_modules/playwright/index.mjs';
import { pathToFileURL } from 'node:url';
const PAGE = pathToFileURL(new URL('../index.html', import.meta.url).pathname).href;
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal','--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: +process.argv[2]||1280, height: +process.argv[3]||720 }, deviceScaleFactor: 1 });
const logs = [];
page.on('console', m => { if (m.type()==='error') logs.push(m.text()); });
page.on('pageerror', e => logs.push('ERR ' + e));
await page.goto(PAGE);
await page.waitForFunction(() => window.__water && window.__water.ready, null, {timeout: 15000});
await page.waitForTimeout(3000);
console.log('fps text:', await page.textContent('#fps'));
console.log('qual btn:', await page.textContent('#btnQual'));
console.log('errors:', logs.length ? logs.slice(0,3).join(' | ') : 'none');
for (let i = 0; i < 4; i++) { await page.click('#btnQual'); await page.waitForTimeout(150); console.log(' after click:', await page.textContent('#btnQual')); }
await page.click('#btnDemo'); await page.waitForTimeout(1200);
await page.screenshot({ path: '/var/cache/orange-tmp/task516/qual.png' });
await browser.close();
