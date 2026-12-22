const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({
    headless: true,
    args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist']
  });
  const page = await browser.newPage({ viewport: { width: 1366, height: 850 } });
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.route('https://cdn.jsdelivr.net/**', route => route.abort());
  await page.goto('file://' + path.resolve('NACH-Market-PC.html'), { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#bStart', { state: 'visible', timeout: 15000 });
  if (await page.locator('#bStart').isDisabled()) throw new Error('Start button is disabled');
  await page.locator('#bStart').click();
  await page.waitForFunction(() => document.querySelector('#boot')?.hidden === true, null, { timeout: 15000 });
  await page.waitForSelector('#sheet.on', { timeout: 5000 });
  await page.locator('#sheet [data-x]').click();
  await page.locator('#menuBtn').click();
  await page.locator('#sheet [data-m="set"]').click();
  await page.waitForSelector('#sheet [data-orient="auto"]', { timeout: 5000 });
  await page.locator('#sheet [data-x]').click();
  await page.locator('#menuBtn').click();
  await page.locator('#sheet [data-m="tips"]').click();
  await page.waitForSelector('#sheet #tipsOk', { timeout: 5000 });
  await page.locator('#tipsOk').click();
  if (pageErrors.length) throw new Error('Browser page errors: ' + pageErrors.join(' | '));
  console.log('PASS: new game, pause menu, settings, tips, and browser runtime checks.');
  await browser.close();
})().catch(error => {
  console.error(error);
  process.exit(1);
});
