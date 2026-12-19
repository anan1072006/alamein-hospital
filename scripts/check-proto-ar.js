const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'] });
  const p = await b.newPage(); await p.setViewport({ width: 1440, height: 1000 });
  await p.goto('file:///home/sandbox/pccqi/prototype/patient-dashboard.html', { waitUntil: 'load' });
  await p.click('#langToggle');
  await new Promise(r => setTimeout(r, 400));
  const info = await p.evaluate(() => ({ dir: document.documentElement.dir, lang: document.documentElement.lang, h1: document.querySelector('h1')?.innerText }));
  await p.screenshot({ path: '/downloads/shots/proto-ar.png' });
  console.log(JSON.stringify(info));
  await b.close();
})();
