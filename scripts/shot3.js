// Screenshot the three rebuilt screens (login, patient dashboard, reception desk) in both languages.
const puppeteer = require('puppeteer-core');
const fs = require('fs');

const BASE = 'http://localhost:3000';
const OUT = '/downloads/shots';
const ACCOUNTS = { patient: 'sara.patient@clinic.test', reception: 'reception@clinic.test' };

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu']
  });
  const errors = [];

  async function page0() {
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    await page.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 1 });
    page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 200));
    });
    return { ctx, page };
  }

  async function login(page, email) {
    await page.goto(BASE + '/', { waitUntil: 'networkidle2' });
    await page.evaluate((mail) => {
      document.querySelector('#email').value = mail;
      document.querySelector('#password').value = 'Passw0rd!';
    }, email);
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'networkidle2' }),
      page.click('form[action="/api/auth/login"] button[type=submit]')
    ]);
  }

  // login, English
  {
    const { ctx, page } = await page0();
    await page.goto(BASE + '/', { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 400));
    await page.screenshot({ path: `${OUT}/new-login.png` });
    await ctx.close();
  }

  for (const [who, path, name] of [
    ['patient', '/patient', 'new-patient'],
    ['reception', '/reception', 'new-reception']
  ]) {
    const { ctx, page } = await page0();
    await login(page, ACCOUNTS[who]);
    await page.goto(BASE + path, { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 500));
    await page.screenshot({ path: `${OUT}/${name}.png` });
    await page.screenshot({ path: `${OUT}/${name}-full.png`, fullPage: true });
    const h1 = await page.evaluate(() => document.querySelector('h1')?.textContent ?? '(no h1)');
    console.log(name, '->', h1);
    await ctx.close();
  }

  await browser.close();
  console.log(errors.length ? 'PAGE ERRORS:\n' + errors.join('\n') : 'No page errors.');
})();
