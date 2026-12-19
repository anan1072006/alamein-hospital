// Capture one still per demo segment, for both videos.
// usage: node scripts/demo-shots.js ar|en
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

const BASE = 'http://localhost:3000';
const OUT = '/downloads/demo';
const LOCALE = process.argv[2] === 'en' ? 'en' : 'ar';
const ACC = {
  patient: 'sara.patient@clinic.test',
  reception: 'reception@clinic.test',
  doctor: 'doctor.card@clinic.test',
  manager: 'manager.card@clinic.test',
  admin: 'admin@clinic.test'
};

async function q(sql, params) {
  const c = new Client({ connectionString: process.env.DATABASE_URL });
  await c.connect();
  const r = await c.query(sql, params);
  await c.end();
  return r.rows;
}

function slide(title, subtitle, body, opts = {}) {
  const dark = opts.dark !== false;
  const dir = LOCALE === 'ar' ? 'rtl' : 'ltr';
  return `<!doctype html><html lang="${LOCALE}" dir="${dir}"><head><meta charset="utf-8">
<style>
  body{margin:0;background:${dark ? '#0b2545' : '#f7f5f0'};color:${dark ? '#eaf1f8' : '#0b2545'};
    font-family:'Noto Sans Arabic','DejaVu Sans',system-ui,sans-serif;height:800px;box-sizing:border-box;padding:48px 56px}
  .eyebrow{display:flex;align-items:center;gap:10px;font-size:15px;letter-spacing:.06em;text-transform:uppercase;color:#5fb3a8}
  .eyebrow i{display:block;width:34px;height:2px;background:#5fb3a8}
  h1{font-size:${opts.headingFont || 30}px;margin:10px 0 4px;line-height:1.35;word-break:break-word}
  p.sub{margin:0 0 22px;color:${dark ? '#9fb3c8' : '#5a6b80'};font-size:16px}
  pre{direction:ltr;text-align:left;background:${dark ? '#071a30' : '#fff'};border:1px solid ${dark ? '#17395c' : '#dfe3e8'};
    border-radius:14px;padding:20px 22px;font-family:'DejaVu Sans Mono',monospace;font-size:${opts.font || 15}px;line-height:1.55;
    white-space:pre-wrap;color:${dark ? '#d7e3ef' : '#132c4a'};box-shadow:0 10px 30px rgba(0,0,0,.18)}
  table{width:100%;border-collapse:collapse;direction:ltr;font-size:15px;background:${dark ? '#071a30' : '#fff'};border-radius:14px;overflow:hidden}
  th,td{padding:10px 14px;text-align:left;border-bottom:1px solid ${dark ? '#17395c' : '#e6eaee'};font-family:'DejaVu Sans Mono',monospace}
  th{color:#5fb3a8;font-weight:600}
  .tag{display:inline-block;margin-top:16px;padding:6px 14px;border-radius:999px;background:#12365c;color:#cfe3f5;font-size:14px}
</style></head><body>
<div class="eyebrow"><i></i>${title}</div>
<h1>${opts.heading || ''}</h1>
<p class="sub">${subtitle}</p>
${body}
${opts.tag ? `<div class="tag">${opts.tag}</div>` : ''}
</body></html>`;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const slides = path.join('/tmp', 'slides');
  fs.mkdirSync(slides, { recursive: true });

  // ---------- data we need for the deep links ----------
  const anyTicket = (await q(`select id from "QueueTicket" order by "createdAt" desc limit 1`))[0];
  const ticket = (await q(`select t.id from "QueueTicket" t join "User" u on u.id=t."patientId"
      where u.email='sara.patient@clinic.test' order by t."createdAt" desc limit 1`))[0] || anyTicket;
  const payTicket = (await q(`select t.id from "QueueTicket" t join "Payment" p on p."ticketId"=t.id
      where t."patientId"=(select id from "User" where email='sara.patient@clinic.test') and p.status='PENDING'
      order by t."createdAt" desc limit 1`))[0] || (await q(`select t.id from "QueueTicket" t join "Payment" p on p."ticketId"=t.id order by t."createdAt" desc limit 1`))[0] || anyTicket;
  const doctorTicket = (await q(`select t.id from "QueueTicket" t join "Consultation" c on c."ticketId"=t.id
      where c."doctorId"=(select id from "User" where email='doctor.card@clinic.test') order by t."createdAt" desc limit 1`))[0] || anyTicket;
  const today = new Date(Date.now() + 2 * 3600 * 1000).toISOString().slice(0, 10);
  const waiting = (await q(`select t."ticketNo", t.status, t."calledAt", c.name as clinic from "QueueTicket" t
      join "Clinic" c on c.id=t."clinicId" where t.status='WAITING' and t."queueDate"=$1 order by t."createdAt" limit 1`, [today]))[0];

  // ---------- code slides ----------
  const schema = fs.readFileSync('prisma/schema.prisma', 'utf8');
  const model = schema.slice(schema.indexOf('model QueueTicket'), schema.indexOf('model QueueTicket') + 1200);
  const models = [...schema.matchAll(/^model (\w+)/gm)].map((m) => m[1]);
  fs.writeFileSync(path.join(slides, 'prisma.html'), slide(
    LOCALE === 'ar' ? 'قاعدة البيانات' : 'Database',
    LOCALE === 'ar'
      ? `${models.length} جدولًا في مخطط Prisma، وهذا أحد أهمها: تذكرة الدور`
      : `${models.length} models in the Prisma schema. This is the queue ticket.`,
    `<pre>${model.replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]))}</pre>`,
    { font: 14, tag: models.join(' · ') }
  ));

  const route = fs.readFileSync('app/api/tickets/status/route.ts', 'utf8');
  fs.writeFileSync(path.join(slides, 'route.html'), slide(
    LOCALE === 'ar' ? 'مسار الخلف' : 'Route handler',
    LOCALE === 'ar'
      ? 'كل زر في الواجهة ينادي مسارًا كهذا. يتحقق من الجلسة والدور، ثم يكتب في قاعدة البيانات.'
      : 'Every button calls a handler like this one: it checks the session and the role, then writes to the database.',
    `<pre>${route.replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]))}</pre>`,
    { font: 13 }
  ));

  // ---------- db before / after slides ----------
  const before = (await q(`select "ticketNo", status, "calledAt" from "QueueTicket"
      where status='WAITING' and "queueDate"=$1 order by "createdAt" limit 3`, [today]));
  fs.writeFileSync(path.join(slides, 'db-before.html'), slide(
    LOCALE === 'ar' ? 'قاعدة البيانات — قبل' : 'Database - before',
    LOCALE === 'ar' ? 'تذاكر في الانتظار، ولم يُسجَّل لها وقت نداء' : 'Waiting tickets, no call time recorded',
    `<table><tr><th>ticketNo</th><th>status</th><th>calledAt</th></tr>${before
      .map((r) => `<tr><td>${r.ticketNo}</td><td>${r.status}</td><td>${r.calledAt ?? 'null'}</td></tr>`)
      .join('')}</table>`,
    { heading: 'SELECT status, "calledAt" FROM "QueueTicket" WHERE status = \'WAITING\'', headingFont: 19 }
  ));

  // ---------- page segments ----------
  const SEGMENTS = [
    ['login', null, '/', null],
    ['patient-dash', 'patient', '/patient', null],
    ['patient-book', 'patient', '/patient/book', null],
    ['patient-ticket', 'patient', `/patient/tickets/${ticket.id}`, null],
    ['patient-pay', 'patient', `/patient/pay/${payTicket.id}`, null],
    ['patient-feedback', 'patient', '/patient/feedback', null],
    ['patient-complaints', 'patient', '/patient/complaints', null],
    ['patient-documents', 'patient', '/patient/documents', null],
    ['patient-notifications', 'patient', '/patient/notifications', null],
    ['patient-consultations', 'patient', '/patient/consultations', null],
    ['reception-desk', 'reception', '/reception', null],
    ['reception-walkin', 'reception', '/reception/walkin', null],
    ['reception-queue', 'reception', '/reception/queue', 'call'],
    ['reception-terminals', 'reception', '/reception/terminals', null],
    ['reception-report', 'reception', '/reception/report', null],
    ['reception-payments', 'reception', '/reception/payments', null],
    ['doctor-queue', 'doctor', '/doctor', null],
    ['doctor-ticket', 'doctor', `/doctor/tickets/${doctorTicket.id}`, null],
    ['manager-dash', 'manager', '/manager', null],
    ['manager-feedback', 'manager', '/manager/feedback', null],
    ['manager-complaints', 'manager', '/manager/complaints', null],
    ['manager-actions', 'manager', '/manager/actions', null],
    ['manager-roster', 'manager', '/manager/roster', null],
    ['manager-competency', 'manager', '/manager/competency', null],
    ['manager-safety', 'manager', '/manager/safety', null],
    ['manager-report', 'manager', '/manager/report', null],
    ['admin-overview', 'admin', '/admin', null],
    ['admin-users', 'admin', '/admin/users', null],
    ['admin-tickets', 'admin', '/admin/tickets', null],
    ['admin-complaints', 'admin', '/admin/complaints', null]
  ];

  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu']
  });

  const ctxOf = {};
  async function session(who) {
    if (!who) return null;
    if (ctxOf[who]) return ctxOf[who];
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    await page.setViewport({ width: 1280, height: 800 });
    await page.goto(BASE + '/', { waitUntil: 'networkidle2' });
    await page.evaluate((mail) => {
      document.querySelector('#email').value = mail;
      document.querySelector('#password').value = 'Passw0rd!';
    }, ACC[who]);
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'networkidle2' }),
      page.click('form[action="/api/auth/login"] button[type=submit]')
    ]);
    await page.setCookie({ name: 'locale', value: LOCALE, url: BASE });
    ctxOf[who] = { ctx, page };
    return ctxOf[who];
  }

  // the login screen must be shot signed out, in its own context
  {
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    await page.setViewport({ width: 1280, height: 800 });
    await page.goto(BASE + '/', { waitUntil: 'networkidle2' });
    await page.setCookie({ name: 'locale', value: LOCALE, url: BASE });
    await page.reload({ waitUntil: 'networkidle2' });
    await page.screenshot({ path: `${OUT}/${LOCALE}-login-a.png` });
    console.log('shot login');
    await ctx.close();
  }

  for (const [name, who, url, action] of SEGMENTS) {
    if (name === 'login') continue;
    const s = await session(who);
    const page = s ? s.page : (await session('patient')).page;
    if (!s) await page.goto(BASE + '/', { waitUntil: 'networkidle2' });
    if (s) await page.goto(BASE + url, { waitUntil: 'networkidle2' });
    await page.screenshot({ path: `${OUT}/${LOCALE}-${name}-a.png` });
    if (action === 'call') {
      const btn = await page.evaluateHandle((no) => {
        const rows = [...document.querySelectorAll('tr')];
        const row = rows.find((r) => r.innerText.includes(no));
        return row ? row.querySelector('form[action="/api/tickets/status"] button[type=submit]') : null;
      }, waiting.ticketNo);
      const handle = btn.asElement();
      if (handle) {
        await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle2' }).catch(() => {}), handle.click()]);
        await page.screenshot({ path: `${OUT}/${LOCALE}-${name}-b.png` });
      }
    }
    console.log('shot', name);
    if (s) await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' }).catch(() => {});
  }

  // ---------- db after slide, taken after the real click ----------
  const after = await q(`select "ticketNo", status, "calledAt" from "QueueTicket"
      where "ticketNo" = $1`, [waiting.ticketNo]);
  fs.writeFileSync(path.join(slides, 'db-after.html'), slide(
    LOCALE === 'ar' ? 'قاعدة البيانات — بعد' : 'Database - after',
    LOCALE === 'ar' ? 'نفس التذكرة بعد ضغط زر النداء' : 'The same ticket after the call button',
    `<table><tr><th>ticketNo</th><th>status</th><th>calledAt</th></tr>${after
      .map((r) => `<tr><td>${r.ticketNo}</td><td>${r.status}</td><td>${r.calledAt}</td></tr>`)
      .join('')}</table>`,
    { heading: 'SELECT status, "calledAt" FROM "QueueTicket" WHERE "ticketNo" = \'' + waiting.ticketNo + '\'', headingFont: 19 }
  ));

  const slidePage = await browser.newPage();
  await slidePage.setViewport({ width: 1280, height: 800 });
  for (const nm of ['prisma', 'route', 'db-before', 'db-after']) {
    await slidePage.goto('file://' + path.join(slides, nm + '.html'), { waitUntil: 'load' });
    await new Promise((r) => setTimeout(r, 400));
    await slidePage.screenshot({ path: `${OUT}/${LOCALE}-${nm}.png` });
    console.log('slide', nm);
  }

  await browser.close();
})();
