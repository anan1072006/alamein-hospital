const puppeteer = require('puppeteer-core');
const fs = require('fs');
const files = fs.readdirSync('prototype').filter(f => f.endsWith('.html')).sort();
(async () => {
  const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'] });
  const p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 });
  const errs = [];
  p.on('pageerror', e => errs.push(p.url().split('/').pop() + ': ' + e.message));
  let ok = 0;
  for (const f of files) {
    const r = await p.goto('file:///home/sandbox/pccqi/prototype/' + f, { waitUntil: 'load' });
    const h = await p.evaluate(() => document.body.innerText.length);
    if (r.status() === 200 && h > 200) ok++; else console.log('THIN', f, r.status(), h);
  }
  // links resolve
  const broken = await p.evaluate(() => {
    const bad = [];
    document.querySelectorAll('a[href$=".html"]').forEach(a => { if (!a.getAttribute('href')) bad.push(a.textContent); });
    return bad;
  });
  console.log('pages ok:', ok, '/', files.length, '| js errors:', errs.length, '| empty hrefs:', broken.length);
  if (errs.length) console.log(errs.slice(0,5).join('\n'));
  await b.close();
})();
