import { chromium } from '/opt/orange/tools/node_modules/playwright/index.mjs';
import { pathToFileURL } from 'node:url';
const PAGE = pathToFileURL(new URL('../index.html', import.meta.url).pathname).href;
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal','--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1000, height: 600 }, deviceScaleFactor: 1 });
const errs = [];
page.on('pageerror', e => errs.push('ERR ' + String(e).slice(0, 200)));
page.on('console', m => { if (m.type()==='error') errs.push(m.text().slice(0,200)); });
await page.goto(PAGE);
await page.waitForFunction(() => window.__water && window.__water.ready);
await page.waitForTimeout(800);
// 快速切换档位 + 拖动 + 砸球，找运行时错误
for (let k = 0; k < 6; k++) {
  await page.click('#btnQual'); await page.waitForTimeout(120);
  await page.mouse.move(300 + k*40, 300); await page.mouse.down(); await page.mouse.move(500, 360, {steps: 3}); await page.mouse.up();
  await page.keyboard.press('Space');
  await page.click('#btnDemo'); await page.waitForTimeout(200);
}
await page.waitForTimeout(600);
console.log('qual:', await page.textContent('#btnQual'), '| fps:', await page.textContent('#fps'));
console.log('errors:', errs.length ? errs.slice(0,6).join(' || ') : 'none');
await browser.close();
