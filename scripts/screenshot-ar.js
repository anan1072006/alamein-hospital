const puppeteer = require('puppeteer-core');
const fs = require('fs');
const BASE = 'http://localhost:3000';
const OUT = '/downloads/shots';
const ACC = { patient: 'sara.patient@clinic.test', reception: 'reception@clinic.test', manager: 'manager.card@clinic.test', admin: 'admin@clinic.test', doctor: 'doctor.card@clinic.test' };
const JOBS = [
  ['ar-patient', 'patient', '/patient'],
  ['ar-book', 'patient', '/patient/book'],
  ['ar-reception', 'reception', '/reception/queue'],
  ['ar-manager', 'manager', '/manager?scope=all'],
  ['ar-admin', 'admin', '/admin'],
  ['ar-doctor', 'doctor', '/doctor']
];
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
  for (const [name, who, path] of JOBS) {
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    await page.setViewport({ width: 1440, height: 1000 });
    await page.goto(BASE + '/', { waitUntil: 'networkidle2' });
    await page.evaluate((mail) => {
      document.querySelector('#email').value = mail;
      document.querySelector('#password').value = 'Passw0rd!';
    }, ACC[who]);
    await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle2' }), page.click('form[action="/api/auth/login"] button[type=submit]')]);
    await page.setCookie({ name: 'locale', value: 'ar', url: BASE });
    await page.goto(BASE + path, { waitUntil: 'networkidle2' });
    const info = await page.evaluate(() => ({ dir: document.documentElement.dir, lang: document.documentElement.lang, theme: document.documentElement.dataset.theme }));
    await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: false });
    console.log(name, JSON.stringify(info));
    await ctx.close();
  }
  await browser.close();
})();
