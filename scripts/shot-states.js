// Arabic (RTL) and dark-mode passes over the rebuilt screens.
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const BASE = 'http://localhost:3000';
const OUT = '/downloads/shots/states';
const A = { patient: 'sara.patient@clinic.test', reception: 'reception@clinic.test', manager: 'manager.card@clinic.test' };

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu']
  });
  const errors = [];
  async function shot(name, role, path, cookies) {
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    await page.setViewport({ width: 1366, height: 900 });
    page.on('pageerror', (e) => errors.push(name + ': ' + e.message));
    if (cookies) await page.setCookie(...cookies.map(([n, v]) => ({ name: n, value: v, domain: 'localhost' })));
    if (role) {
      await page.goto(BASE + '/', { waitUntil: 'networkidle2' });
      await page.evaluate((mail) => {
        document.querySelector('#email').value = mail;
        document.querySelector('#password').value = 'Passw0rd!';
      }, A[role]);
      await Promise.all([
        page.waitForNavigation({ waitUntil: 'networkidle2' }),
        page.click('form[action="/api/auth/login"] button[type=submit]')
      ]);
    }
    await page.goto(BASE + path, { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 400));
    await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
    const dir = await page.evaluate(() => document.documentElement.dir);
    console.log(name.padEnd(22), path.padEnd(16), 'dir=' + dir);
    await ctx.close();
  }
  await shot('ar-login', null, '/', [['locale', 'ar']]);
  await shot('ar-patient', 'patient', '/patient', [['locale', 'ar']]);
  await shot('ar-reception', 'reception', '/reception', [['locale', 'ar']]);
  await shot('ar-manager', 'manager', '/manager', [['locale', 'ar']]);
  await shot('dark-patient', 'patient', '/patient', [['theme', 'dark']]);
  await shot('dark-manager', 'manager', '/manager', [['theme', 'dark']]);
  await shot('dark-login', null, '/', [['theme', 'dark']]);
  await browser.close();
  console.log(errors.length ? errors.join('\n') : 'states: no page errors');
})();
