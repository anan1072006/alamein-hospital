const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'] });
  const p = await b.newPage();
  await p.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  for (const [f, out, h] of [['signin','design2-signin',900],['dashboard','design2-dashboard',1100]]) {
    await p.setViewport({ width: 1440, height: h, deviceScaleFactor: 1 });
    await p.goto('file:///downloads/design2/' + f + '.html', { waitUntil:'load' });
    await new Promise(r => setTimeout(r, 500));
    await p.screenshot({ path: '/downloads/shots/' + out + '.png' });
    console.log('shot', out);
  }
  await b.close();
})();
