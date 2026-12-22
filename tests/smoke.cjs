const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({
    headless: true,
    args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist']
  });
  const page = await browser.newPage({ viewport: { width: 1366, height: 850 } });
  const pageErrors = [];
  const consoleErrors = [];
  const dialogs = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  page.on('dialog', async dialog => { dialogs.push(dialog.message()); await dialog.dismiss(); });
  await page.route('https://cdn.jsdelivr.net/**', route => route.abort());
  await page.goto('file://' + path.resolve('NACH-Market-PC.html'), { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#bStart', { state: 'visible', timeout: 15000 });
  if (await page.locator('#bStart').isDisabled()) throw new Error('Start button is disabled');
  await page.locator('#bStart').click();
  await page.waitForTimeout(1200);
  const startState = await page.evaluate(() => {
    let phase = 'unavailable';
    let hasGame = 'unavailable';
    try { phase = ST.phase; } catch (e) { phase = 'ST read failed: ' + e.message; }
    try { hasGame = !!G; } catch (e) { hasGame = 'G read failed: ' + e.message; }
    return {
      bootHidden: document.querySelector('#boot')?.hidden,
      bootText: document.querySelector('#boot')?.innerText?.slice(0, 500),
      startDisabled: document.querySelector('#bStart')?.disabled,
      phase,
      hasGame
    };
  });
  if (!startState.bootHidden) {
    throw new Error('Start button did not start the game. State: ' + JSON.stringify(startState) +
      ' | dialogs: ' + JSON.stringify(dialogs) + ' | page errors: ' + JSON.stringify(pageErrors) +
      ' | console errors: ' + JSON.stringify(consoleErrors));
  }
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
  if (pageErrors.length || consoleErrors.length) throw new Error('Browser errors: ' + JSON.stringify({pageErrors, consoleErrors}));
  console.log('PASS: new game, pause menu, settings, tips, and browser runtime checks.');
  await browser.close();
})().catch(error => {
  console.error(error);
  process.exit(1);
});
