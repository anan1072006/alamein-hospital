// Visual QA: log in as each role in headless Chrome and screenshot the real pages.
const puppeteer = require('puppeteer-core');
const fs = require('fs');

const BASE = 'http://localhost:3000';
const OUT = '/downloads/shots';

const ACCOUNTS = {
  patient: 'sara.patient@clinic.test',
  reception: 'reception@clinic.test',
  doctor: 'doctor.card@clinic.test',
  manager: 'manager.card@clinic.test',
  admin: 'admin@clinic.test'
};

const PAGES = [
  ['login', '/', null],
  ['patient-dashboard', '/patient', 'patient'],
  ['patient-book', '/patient/book', 'patient'],
  ['patient-feedback', '/patient/feedback', 'patient'],
  ['patient-complaints', '/patient/complaints', 'patient'],
  ['reception-desk', '/reception', 'reception'],
  ['reception-walkin', '/reception/walkin?q=Sara', 'reception'],
  ['reception-queue', '/reception/queue', 'reception'],
  ['doctor-queue', '/doctor', 'doctor'],
  ['manager-dashboard', '/manager?scope=all', 'manager'],
  ['manager-feedback', '/manager/feedback', 'manager'],
  ['manager-complaints', '/manager/complaints', 'manager'],
  ['manager-actions', '/manager/actions', 'manager'],
  ['admin-overview', '/admin', 'admin'],
  ['admin-users', '/admin/users', 'admin'],
  ['reception-terminals', '/reception/terminals', 'reception'],
  ['manager-roster', '/manager/roster', 'manager'],
  ['manager-safety', '/manager/safety', 'manager'],
  ['patient-documents', '/patient/documents', 'patient']
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu']
  });

  const errors = [];

  async function freshPage() {
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    await page.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 1 });
    page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 160));
    });
    return { ctx, page };
  }

  async function login(page, email) {
    await page.goto(BASE + '/', { waitUntil: 'networkidle2' });
    await page.evaluate((mail) => {
      document.querySelector('#email').value = mail;
      document.querySelector('#password').value = 'Passw0rd!';
    }, email);
    await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle2' }), page.click('form[action="/api/auth/login"] button[type=submit]')]);
  }

  for (const [name, path, who] of PAGES) {
    const { ctx, page } = await freshPage();
    if (who) await login(page, ACCOUNTS[who]);
    await page.goto(BASE + path, { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 300));
    await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: false });
    const h1 = await page.evaluate(() => document.querySelector('h1')?.textContent ?? '(no h1)');
    console.log(`${name.padEnd(22)} ${path.padEnd(30)} h1="${h1.slice(0, 50)}"`);
    await ctx.close();
  }

  await browser.close();
  console.log(errors.length ? 'PAGE ERRORS:\n' + errors.join('\n') : 'No page errors.');
})();
