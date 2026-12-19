const puppeteer = require('puppeteer-core');
const ACC = { patient:'sara.patient@clinic.test', reception:'reception@clinic.test', doctor:'doctor.card@clinic.test', manager:'manager.card@clinic.test', admin:'admin@clinic.test' };
const PAGES = [
 ['patient','/patient'],['patient','/patient/book'],['patient','/patient/feedback'],['patient','/patient/complaints'],['patient','/patient/documents'],['patient','/patient/notifications'],['patient','/patient/consultations'],
 ['reception','/reception'],['reception','/reception/walkin'],['reception','/reception/queue'],['reception','/reception/terminals'],['reception','/reception/report'],['reception','/reception/payments'],
 ['doctor','/doctor'],['manager','/manager'],['manager','/manager/feedback'],['manager','/manager/complaints'],['manager','/manager/actions'],['manager','/manager/roster'],['manager','/manager/competency'],['manager','/manager/safety'],['manager','/manager/report'],
 ['admin','/admin'],['admin','/admin/users'],['admin','/admin/tickets'],['admin','/admin/complaints']
];
(async () => {
  const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'] });
  const ctxs = {};
  for (const [who, path] of PAGES) {
    if (!ctxs[who]) {
      const ctx = await b.createBrowserContext(); const p = await ctx.newPage();
      await p.setViewport({ width: 1280, height: 800 });
      await p.goto('http://localhost:3000/', { waitUntil:'networkidle2' });
      await p.evaluate((m)=>{document.querySelector('#email').value=m;document.querySelector('#password').value='Passw0rd!';}, ACC[who]);
      await Promise.all([p.waitForNavigation({waitUntil:'networkidle2'}), p.click('form[action="/api/auth/login"] button[type=submit]')]);
      await p.setCookie({name:'locale',value:'ar',url:'http://localhost:3000'});
      ctxs[who] = p;
    }
    const p = ctxs[who];
    await p.goto('http://localhost:3000'+path, { waitUntil:'networkidle2' });
    const lines = await p.evaluate(() => document.querySelector('main') ? document.querySelector('main').innerText.split('\n') : []);
    const en = [...new Set(lines.map(s=>s.trim()).filter(s=>/[A-Za-z]{3,}/.test(s) && !/^[A-Z]{2,}-[0-9]/.test(s) && s.length<120))];
    if (en.length) console.log(path + ' :: ' + en.slice(0,14).join(' | '));
  }
  await b.close();
})();
