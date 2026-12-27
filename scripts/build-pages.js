/* يعمل على GitHub تلقائياً عند كل رفع: يقرأ templates-data.js ويولّد template/*.html ويحدّث sitemap.xml
   للتشغيل اليدوي من مجلد الموقع: node scripts/build-pages.js */
const fs = require('fs'), path = require('path'), cp = require('child_process');
const root = path.join(__dirname, '..');
const G = require(path.join(root, 'template-gen.js'));
const w = {};
new Function('window', fs.readFileSync(path.join(root, 'templates-data.js'), 'utf8'))(w);
const T = w.TEMPLATES || [], M = G.mains(T);
if (!M.length) { console.error('templates-data.js: لا توجد قوالب'); process.exit(1); }

/* نتحقق من الأسماء قبل حذف أي صفحة قديمة */
const seen = {};
M.forEach((t) => {
  const s = G.slug(t);
  if (!s || seen[s]) { console.error('اسم قالب فارغ أو مكرر: ' + t.name); process.exit(1); }
  seen[s] = 1;
});

const dir = path.join(root, 'template');
fs.mkdirSync(dir, { recursive: true });
fs.readdirSync(dir).forEach((f) => { if (f.endsWith('.html') && !seen[f.slice(0, -5)]) fs.unlinkSync(path.join(dir, f)); });
M.forEach((t) => fs.writeFileSync(path.join(dir, G.slug(t) + '.html'), G.pageHtml(t, T)));

/* تاريخ آخر تعديل على صورة القالب في git، ليبقى lastmod ثابتاً بين مرات النشر */
const today = new Date().toISOString().slice(0, 10);
const dates = {};
M.forEach((t) => {
  try {
    const d = cp.execFileSync('git', ['log', '-1', '--format=%cs', '--', t.img], { cwd: root }).toString().trim();
    if (/^\d{4}-\d\d-\d\d$/.test(d)) dates[G.url(t)] = d;
  } catch (e) { /* git غير متاح: يُستخدم تاريخ اليوم */ }
});
const smp = path.join(root, 'sitemap.xml');
const sm = G.sitemap(fs.readFileSync(smp, 'utf8'), T, today, dates);
fs.writeFileSync(smp, sm);
console.log('template pages:', M.length, '| sitemap urls:', (sm.match(/<loc>/g) || []).length);

/* المتجر: store.html وصفحات القوالب وبطاقات الرئيسية من store-data.js */
require(path.join(root, 'store-gen.js'));
