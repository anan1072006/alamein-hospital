// Full visual pass: every page, every role, in English. Writes to /downloads/shots/all/.
const puppeteer = require('puppeteer-core');
const fs = require('fs');

const BASE = 'http://localhost:3000';
const OUT = '/downloads/shots/all';
const ACCOUNTS = {
  patient: 'sara.patient@clinic.test',
  reception: 'reception@clinic.test',
  doctor: 'doctor.card@clinic.test',
  manager: 'manager.card@clinic.test',
  admin: 'admin@clinic.test'
};

// [name, path, role, discoverFrom, linkPattern]
const PAGES = [
  ['login', '/', null],
  ['register', '/register', null],
  ['forgot', '/forgot', null],
  ['reset', '/reset?token=demotoken', null],
  ['verify', '/verify?email=sara.patient@clinic.test', null],
  ['patient-dashboard', '/patient', 'patient'],
  ['patient-book', '/patient/book', 'patient'],
  ['patient-consultations', '/patient/consultations', 'patient'],
  ['patient-consultation', null, 'patient', '/patient/consultations', 'a[href*="/patient/consultations/"]'],
  ['patient-documents', '/patient/documents', 'patient'],
  ['patient-feedback', '/patient/feedback', 'patient'],
  ['patient-complaints', '/patient/complaints', 'patient'],
  ['patient-complaint', null, 'patient', '/patient/complaints', 'a[href*="/patient/complaints/"]'],
  ['patient-ticket', null, 'patient', '/patient', 'a[href*="/patient/tickets/"]'],
  ['patient-pay', null, 'patient', '/patient', 'a[href*="/patient/pay/"]'],
  ['patient-notifications', '/patient/notifications', 'patient'],
  ['reception-desk', '/reception', 'reception'],
  ['reception-walkin', '/reception/walkin', 'reception'],
  ['reception-queue', '/reception/queue', 'reception'],
  ['reception-terminals', '/reception/terminals', 'reception'],
  ['reception-report', '/reception/report', 'reception'],
  ['reception-payments', '/reception/payments', 'reception'],
  ['doctor-queue', '/doctor', 'doctor'],
  ['doctor-ticket', null, 'doctor', '/doctor', 'a[href*="/doctor/tickets/"]'],
  ['manager-dashboard', '/manager', 'manager'],
  ['manager-feedback', '/manager/feedback', 'manager'],
  ['manager-complaints', '/manager/complaints', 'manager'],
  ['manager-actions', '/manager/actions', 'manager'],
  ['manager-roster', '/manager/roster', 'manager'],
  ['manager-competency', '/manager/competency', 'manager'],
  ['manager-safety', '/manager/safety', 'manager'],
  ['manager-report', '/manager/report', 'manager'],
  ['admin-overview', '/admin', 'admin'],
  ['admin-users', '/admin/users', 'admin'],
  ['admin-tickets', '/admin/tickets', 'admin'],
  ['admin-complaints', '/admin/complaints', 'admin']
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu']
  });
  const errors = [];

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

  const only = process.argv.slice(2);
  const list = only.length ? PAGES.filter((p) => only.includes(p[0])) : PAGES;
  for (const [name, path, role, from, sel] of list) {
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    await page.setViewport({ width: 1366, height: 900, deviceScaleFactor: 1 });
    page.on('pageerror', (e) => errors.push(name + ' pageerror: ' + e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(name + ' console: ' + m.text().slice(0, 160));
    });
    try {
      if (role) await login(page, ACCOUNTS[role]);
      let target = path;
      if (!target) {
        await page.goto(BASE + from, { waitUntil: 'networkidle2' });
        const href = await page.evaluate((s) => document.querySelector(s)?.getAttribute('href') ?? null, sel);
        if (!href) {
          console.log(name.padEnd(24), 'SKIP (no link)');
          await ctx.close();
          continue;
        }
        target = href;
      }
      const res = await page.goto(BASE + target, { waitUntil: 'networkidle2' });
      await new Promise((r) => setTimeout(r, 350));
      await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
      const h1 = await page.evaluate(() => document.querySelector('h1')?.textContent ?? '(no h1)');
      console.log(name.padEnd(24), String(res.status()).padEnd(4), target.padEnd(34), h1.slice(0, 44));
    } catch (e) {
      console.log(name.padEnd(24), 'FAILED', e.message.slice(0, 80));
    }
    await ctx.close();
  }

  await browser.close();
  console.log(errors.length ? 'PAGE ERRORS:\n' + errors.slice(0, 20).join('\n') : 'No page errors.');
})();
