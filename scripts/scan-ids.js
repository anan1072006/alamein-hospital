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
  for (const locale of ['en','ar']) {
    const ctxs = {}; let hits = 0;
    for (const [who, path] of PAGES) {
      if (!ctxs[who]) {
        const ctx = await b.createBrowserContext(); const p = await ctx.newPage();
        await p.setViewport({ width: 1280, height: 900 });
        await p.goto('http://localhost:3000/', { waitUntil:'networkidle2' });
        await p.evaluate((m)=>{document.querySelector('#email').value=m;document.querySelector('#password').value='Passw0rd!';}, ACC[who]);
        await Promise.all([p.waitForNavigation({waitUntil:'networkidle2'}), p.click('form[action="/api/auth/login"] button[type=submit]')]);
        await p.setCookie({name:'locale',value:locale,url:'http://localhost:3000'});
        ctxs[who]=p;
      }
      const p = ctxs[who];
      await p.goto('http://localhost:3000'+path, { waitUntil:'networkidle2' });
      const found = await p.evaluate(() => {
        const t = document.body.innerText;
        const m = t.match(/\b(?:N?FR\d+(?:\.\d+)?|US-\d+)\b/g);
        return m ? [...new Set(m)] : [];
      });
      if (found.length) { hits++; console.log(locale, path, found.join(',')); }
    }
    console.log(locale, 'pages with ids:', hits, '/', PAGES.length);
  }
  await b.close();
})();
