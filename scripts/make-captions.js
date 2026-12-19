const puppeteer = require('puppeteer-core');
const fs = require('fs');
const caps = JSON.parse(fs.readFileSync('/tmp/caps.json', 'utf8'));
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'] });
  const p = await b.newPage();
  await p.setViewport({ width: 1280, height: 150 });
  fs.mkdirSync('/downloads/demo/caps', { recursive: true });
  for (let i = 0; i < caps.length; i++) {
    const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>
      html,body{margin:0;background:transparent;width:1280px;height:150px}
      .bar{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:0 40px}
      .t{background:rgba(11,37,69,.88);color:#f2f7fb;font-family:'Noto Sans Arabic',sans-serif;font-size:25px;line-height:1.55;
         padding:14px 30px;border-radius:14px;text-align:center;max-width:1180px}
    </style></head><body><div class="bar"><div class="t">${caps[i].caption.replace(/[<>&]/g, c => ({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]))}</div></div></body></html>`;
    await p.setContent(html, { waitUntil: 'load' });
    await new Promise(r => setTimeout(r, 60));
    await p.screenshot({ path: `/downloads/demo/caps/cap-${String(i).padStart(2,'0')}.png`, omitBackground: true });
  }
  console.log('captions rendered', caps.length);
  await b.close();
})();
