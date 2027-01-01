// Run with Node.js and Playwright installed; set CHROMIUM_PATH if needed.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, headless: true, args: ['--no-sandbox'] });
  try {
    for (const [width,height] of [[320,720],[390,844],[768,1024],[820,1180],[1024,768],[1440,900]]) {
      const page = await browser.newPage({ viewport: {width,height} });
      const errors=[]; page.on('pageerror',err=>errors.push(String(err)));
      await page.goto(pathToFileURL(path.resolve(__dirname,'../index-2.html')).href);
      const links = page.locator('header nav a');
      assert.equal(await links.count(),3);
      assert.ok(await page.locator('header .logo-z svg').isVisible());
      for (const link of await links.all()) {
        assert.ok(await link.isVisible());
        const box=await link.boundingBox();
        assert.ok(box.x>=0 && box.x+box.width<=width+1);
        if(width<=820) assert.ok(box.height>=44);
      }
      await links.first().click();
      await page.waitForFunction(()=>Math.abs(document.querySelector('#crear').getBoundingClientRect().top - parseInt(getComputedStyle(document.querySelector('#crear')).scrollMarginTop))<3);
      const open = await page.evaluate(() => document.querySelector('#crear').getBoundingClientRect().top >= document.querySelector('header').getBoundingClientRect().bottom);
      assert.ok(open, 'anchor hidden by header');
      await page.locator('#destino').fill('Italia');
      await page.locator('#fechaInicio').fill('2027-03-10');
      await page.locator('#fechaFin').fill('2027-03-16');
      await page.evaluate(()=>crearViaje());
      await page.waitForFunction(()=>document.getElementById('viajerosResultado').textContent.trim() !== '' && document.querySelector('#presupuestoResultado').children.length > 0);
      assert.equal(errors.length,0,errors.join('\n'));
      console.log('PASS '+width+'x'+height+' navigation, logo, anchor, itinerary generation');
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(err=>{ console.error(err);process.exit(1); });
