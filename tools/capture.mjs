import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
const PAGE = pathToFileURL(new URL('../index.html', import.meta.url).pathname).href;
import fs from 'node:fs';
const W = 1280, H = 720, FPS = 30, DUR = 27.0, STEP = 2;  // 每输出帧步进 2 个 1/60s 物理帧 → 视频 30fps = 实时
const dir = '/var/cache/orange-tmp/task516/vid_frames';
fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal','--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
page.on('pageerror', e => console.log('[pageerror]', e));
await page.goto(`${PAGE}?capture=1&clean=1&w=${W}&h=${H}`);
await page.waitForFunction(() => window.__water && window.__water.ready);
await page.evaluate(() => window.__water.demo());
const N = Math.round(FPS * DUR);
const t0 = Date.now();
for (let i = 0; i < N; i++) {
  await page.evaluate((n) => window.__water.advance(n), STEP);
  await page.screenshot({ path: `${dir}/f_${String(i).padStart(5, '0')}.png`, clip: {x:0,y:0,width:W,height:H} });
  if (i % 120 === 0) console.log('frame', i, ((Date.now()-t0)/1000).toFixed(0) + 's');
}
console.log('done', N, 'frames', ((Date.now()-t0)/1000).toFixed(0) + 's');
await browser.close();
