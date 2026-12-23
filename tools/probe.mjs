import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
const PAGE = pathToFileURL(new URL('../index.html', import.meta.url).pathname).href;
// usage: node tools/probe.mjs --t 0.5,2.5 --out /tmp/x --q "cg=1.0&far=1" --w 1280 --h 720 --demo 1
const a = {};
for (let i = 2; i < process.argv.length; i += 2) a[process.argv[i].replace(/^--/, '')] = process.argv[i+1];
const tSel = (a.t || '0.5,2.5').split(',').map(Number);
const out = a.out || '/var/cache/orange-tmp/task516/probe';
const w = +(a.w || 1280), h = +(a.h || 720);
const extra = a.q ? '&' + a.q : '';
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal','--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
const logs = [];
page.on('console', m => logs.push('[console] ' + m.type() + ' ' + m.text()));
page.on('pageerror', e => logs.push('[pageerror] ' + e));
await page.goto(`${PAGE}?capture=1&clean=1&w=${w}&h=${h}${extra}`);
await page.waitForFunction(() => window.__water && window.__water.ready, null, {timeout: 15000}).catch(e => logs.push('wait fail ' + e));
if (logs.length) console.log(logs.slice(0,5).join('\n'));
if (a.demo !== '0') await page.evaluate(() => window.__water.demo());
else await page.evaluate(() => window.__water.reset());
if (a.bench !== '0') console.log('bench', JSON.stringify(await page.evaluate(() => window.__water.bench(60))));
let cur = 0;
for (const t of tSel) {
  const n = Math.round((t - cur) * 60);
  if (n > 0) await page.evaluate(n => window.__water.advance(n), n);
  cur = t;
  await page.screenshot({ path: `${out}_${String(t).replace('.','_')}.png`, clip: {x:0,y:0,width:w,height:h} });
}
console.log('state', JSON.stringify(await page.evaluate(() => window.__water.state())));
if (logs.length) console.log(logs.slice(0,8).join('\n'));
await browser.close();
