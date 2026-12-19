const puppeteer = require('puppeteer-core');
const { Client } = require('pg');
(async () => {
  const c = new Client({ connectionString: process.env.DATABASE_URL }); await c.connect();
  const before = (await c.query(`select "ticketNo", status from "QueueTicket" where status='WAITING' order by "createdAt" limit 3`)).rows;
  console.log('before', JSON.stringify(before));
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'] });
  const p = await b.newPage(); await p.setViewport({ width: 1280, height: 800 });
  await p.goto('http://localhost:3000/', { waitUntil: 'networkidle2' });
  await p.evaluate(() => { document.querySelector('#email').value='reception@clinic.test'; document.querySelector('#password').value='Passw0rd!'; });
  await Promise.all([p.waitForNavigation({waitUntil:'networkidle2'}), p.click('form[action="/api/auth/login"] button[type=submit]')]);
  await p.goto('http://localhost:3000/reception/queue', { waitUntil: 'networkidle2' });
  const info = await p.evaluate((no) => {
    const rows = [...document.querySelectorAll('tr')];
    const row = rows.find(r => r.innerText.includes(no));
    if (!row) return {found:false, rows:rows.length};
    const forms = [...row.querySelectorAll('form')].map(f => ({action:f.getAttribute('action'), inputs:[...f.querySelectorAll('input')].map(i=>i.name+'='+i.value), btn:f.querySelector('button')?.innerText}));
    return {found:true, forms};
  }, before[0].ticketNo);
  console.log('row', JSON.stringify(info));
  const clicked = await p.evaluate((no) => {
    const rows=[...document.querySelectorAll('tr')]; const row=rows.find(r=>r.innerText.includes(no));
    if(!row) return 'no row';
    const btn=[...row.querySelectorAll('form[action="/api/tickets/status"] button')][0];
    if(!btn) return 'no btn';
    btn.click(); return 'clicked';
  }, before[0].ticketNo);
  await new Promise(r=>setTimeout(r,2500));
  console.log('click result', clicked, 'url', p.url());
  const after = (await c.query(`select "ticketNo", status, "calledAt" from "QueueTicket" where "ticketNo"=$1`, [before[0].ticketNo])).rows;
  console.log('after', JSON.stringify(after));
  await b.close(); await c.end();
})();
