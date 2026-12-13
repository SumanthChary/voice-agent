const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file:///home/user/pandu-voice/index.html');
  await p.waitForTimeout(500);
  await p.screenshot({ path: 'idle.png' });
  await p.click('#talk');
  await p.waitForTimeout(1200);
  await p.screenshot({ path: 'connecting.png' });
  await p.waitForTimeout(3300);  // ~4.5s: you speaking
  await p.screenshot({ path: 'you.png' });
  await p.waitForTimeout(2700);  // ~7.2s dogo speaking
  await p.screenshot({ path: 'dogo.png' });
  await p.waitForTimeout(8000);  // ~15.2s booked
  await p.screenshot({ path: 'booked.png' });
  await p.click('#themeBtn');
  await p.waitForTimeout(700);
  await p.screenshot({ path: 'booked-light.png' });
  const d = await ctx.newPage();
  await d.setViewportSize({ width: 1100, height: 900 });
  await d.goto('file:///home/user/pandu-voice/index.html');
  await d.waitForTimeout(400);
  await d.screenshot({ path: 'desktop.png' });
  await b.close();
})();
