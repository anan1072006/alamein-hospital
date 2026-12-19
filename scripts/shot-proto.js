const puppeteer = require('puppeteer-core');
const fs = require('fs');
const OUT = '/downloads/shots/proto2';
const PAGES = ['index', 'login', 'patient-dashboard', 'patient-book', 'reception-desk', 'manager-dashboard', 'manager-actions', 'patient-feedback'];
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu']
  });
  const errors = [];
  for (const name of PAGES) {
    const page = await browser.newPage();
    await page.setViewport({ width: 1366, height: 900 });
    page.on('pageerror', (e) => errors.push(name + ': ' + e.message));
    await page.goto('file:///home/sandbox/pccqi/prototype/' + name + '.html', { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 250));
    await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
    await page.close();
  }
  await browser.close();
  console.log(errors.length ? errors.join('\n') : 'proto: no page errors');
})();
