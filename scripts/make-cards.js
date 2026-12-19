const puppeteer = require('puppeteer-core');
const fs = require('fs');
const html = (eyebrow, title, sub) => `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<style>
body{margin:0;height:800px;width:1280px;background:linear-gradient(160deg,#0b2545 0%,#12365c 60%,#0b2545 100%);color:#eaf1f8;
font-family:'Noto Sans Arabic',sans-serif;display:flex;flex-direction:column;justify-content:center;padding:0 96px;box-sizing:border-box}
.eyebrow{display:flex;align-items:center;gap:12px;color:#5fb3a8;font-size:17px;letter-spacing:.08em}
.eyebrow i{width:44px;height:2px;background:#5fb3a8;display:block}
h1{font-size:62px;margin:18px 0 10px;line-height:1.15}
p{font-size:22px;color:#a9c0d6;margin:0;line-height:1.6}
.tag{margin-top:34px;font-size:18px;color:#8fb3cf}
</style></head><body>
<div class="eyebrow"><i></i>${eyebrow}</div>
<h1>${title}</h1>
<p>${sub}</p>
<div class="tag">CSE251 · هندسة البرمجيات · جامعة العلمين الدولية</div>
</body></html>`;
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
  const p = await b.newPage();
  await p.setViewport({ width: 1280, height: 800 });
  const cards = [
    ['title', html('مشروع مادة هندسة البرمجيات', 'مستشفى العلمين', 'منصة تحسين جودة الرعاية المتمحورة حول المريض')],
    ['close', html('شكرًا لمتابعتكم', 'مستشفى العلمين', 'من الحجز إلى التقييم، ومن الشكوى إلى إجراء التحسين')]
  ];
  for (const [name, doc] of cards) {
    await p.setContent(doc, { waitUntil: 'load' });
    await new Promise(r => setTimeout(r, 300));
    await p.screenshot({ path: `/downloads/demo/ar-${name}.png` });
    console.log('card', name);
  }
  await b.close();
})();
