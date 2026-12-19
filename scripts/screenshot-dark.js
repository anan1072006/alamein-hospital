// Dark mode visual check: log in, set the theme cookie, reload the same page.
const puppeteer = require('puppeteer-core');
const fs = require('fs');

const BASE = 'http://localhost:3000';
const OUT = '/downloads/shots';
const ACCOUNTS = {
  patient: 'sara.patient@clinic.test',
  reception: 'reception@clinic.test',
  manager: 'manager.card@clinic.test'
};

const JOBS = [
  ['dark-patient', 'patient', '/patient'],
  ['dark-manager', 'manager', '/manager?scope=all'],
  ['dark-terminals', 'reception', '/reception/terminals']
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu']
  });

  for (const [name, who, path] of JOBS) {
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    await page.setViewport({ width: 1440, height: 1000 });

    await page.goto(BASE + '/', { waitUntil: 'networkidle2' });
    await page.evaluate((mail) => {
      document.querySelector('#email').value = mail;
      document.querySelector('#password').value = 'Passw0rd!';
    }, ACCOUNTS[who]);
    await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle2' }), page.click('form[action="/api/auth/login"] button[type=submit]')]);

    await page.goto(BASE + path, { waitUntil: 'networkidle2' });
    await page.evaluate(() => {
      document.cookie = 'theme=dark; path=/; max-age=31536000';
    });
    await page.reload({ waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 300));

    const theme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    const h1 = await page.evaluate(() => document.querySelector('h1')?.textContent ?? '');
    await page.screenshot({ path: `${OUT}/${name}.png` });
    console.log(`${name.padEnd(16)} data-theme=${theme} h1="${h1.slice(0, 40)}"`);
    await ctx.close();
  }

  await browser.close();
})();
