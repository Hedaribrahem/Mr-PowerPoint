/* مولّد المتجر من store-data.js: صفحة store.html وصفحات store/<slug>.html. التشغيل: node store-gen.js
   ويكتب أيضاً store-cards.js (بطاقات الرئيسية وعدد القوالب والمشتريات) وروابط المتجر في sitemap.xml.
   كل قالب يحتاج في store/<slug>/ أيضاً card.webp (640 بكسل) و wall.webp (320 بكسل) للرئيسية.
   القالب الذي buy فيه فارغ: زر الشراء يفتح رسالة «انتظرونا قريباً جداً»، ولا يُعلن لجوجل كمنتج معروض للبيع. */
const fs = require('fs'), path = require('path');
const B = require('./blog-gen.js'), esc = B.esc;
const w = {};
new Function('window', fs.readFileSync(path.join(__dirname, 'store-data.js'), 'utf8'))(w);
const S = w.STORE, SHOWN = 12;
const TAGS = { teach: 'للمعلمين', uni: 'لطلاب الجامعات', work: 'للأعمال', health: 'للصحة', event: 'للمناسبات' };

const pad = (n) => String(n).padStart(2, '0');
const sar = (p) => Math.round(p * 3.75);
const list = (a, cls) => `<ul class="${cls}">${a.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
/* قوالب المتجر عربية، فصفحاته عربية دائماً: نحذف زر اللغة */
const NAV = B.NAV.replace(/\s*<button class="lang-toggle"[\s\S]*?<\/button>/, '').replace(/ if \(l === 'en'\) \{[^}]*\}/, '');
if (/lang-toggle|'en'/.test(NAV)) throw new Error('NAV: تغيّر شكل زر اللغة في blog-gen.js');
const head = B.head;
const crumb = (items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x[0], item: x[1] })) });

const SOON = `<dialog class="st-soon" id="stSoon" aria-labelledby="stSoonT"><h2 id="stSoonT">نقوم بتجهيز المتجر</h2><p>انتظرونا قريباً جداً.</p><form method="dialog"><button class="btn-primary">حسناً</button></form><a href="templates.html">حمّل قالباً مجانياً الآن</a></dialog>`;

function card(t, eager) {
  return `<a class="st-card" href="store/${t.slug}.html" data-tags="${t.tags.join(' ')}" data-q="${esc([t.name, t.title, t.cat, t.short].concat(t.uses).join(' '))}">` +
    `<span class="st-ci"><img ${eager ? '' : 'loading="lazy" '}decoding="async" width="${t.size[0]}" height="${t.size[1]}" src="store/${t.slug}/0-01.webp" alt="${esc(t.title)}" /></span>` +
    `<span class="st-ct"><b>${esc(t.name)}</b><span>${esc(t.title)}</span></span><span class="st-cp" dir="ltr">$${t.price}</span></a>`;
}
function related(t) {
  const score = (x) => x.tags.filter((g) => t.tags.includes(g)).length;
  const i = S.indexOf(t), dist = (x) => (S.indexOf(x) - i + S.length) % S.length;
  return S.filter((x) => x !== t).sort((a, b) => score(b) - score(a) || dist(a) - dist(b)).slice(0, 3);
}

function page(t) {
  const dir = `store/${t.slug}/`, url = `${B.SITE}store/${t.slug}.html`, full = `${t.name}: ${t.title}`, img = `${B.SITE}${dir}0-01.webp`;
  const ld = { '@context': 'https://schema.org', '@graph': [
    t.buy ? { '@type': 'Product', name: full, description: t.lead, image: img, url, sku: t.id, brand: { '@type': 'Brand', name: 'Mr PowerPoint' },
      offers: { '@type': 'Offer', price: t.price, priceCurrency: 'USD', availability: 'https://schema.org/InStock', url: t.buy } }
      : { '@type': 'CreativeWork', name: full, description: t.lead, image: img, url, inLanguage: 'ar', creator: { '@type': 'Organization', name: 'Mr PowerPoint', url: B.SITE } },
    crumb([['الرئيسية', B.SITE], ['المتجر', B.SITE + 'store.html'], [t.name, url]])] };
  const tall = t.size[1] > t.size[0];
  const thumbs = Array.from({ length: SHOWN }, (_, i) =>
    `<button type="button" class="pw-th${i ? '"' : ' on" aria-current="true"'} aria-label="الشريحة ${i + 1}"><span>${i + 1}</span><img ${i > 5 ? 'loading="lazy" ' : ''}decoding="async" width="${t.size[0]}" height="${t.size[1]}" src="${dir}0-${pad(i + 1)}.webp" alt="" /></button>`).join('');
  const colors = t.colors.map((c, i) =>
    `<button type="button" class="st-c" aria-pressed="${!i}"><span class="st-sw" aria-hidden="true">${c[1].map((h) => `<i style="background:#${h}"></i>`).join('')}</span><span>${esc(c[0])}</span></button>`).join('');
  const buy = (id) => `<a class="btn-primary st-buy"${id} href="${esc(t.buy || '#buy')}"${t.buy ? ' target="_blank" rel="noopener"' : ''}>اشترِ القالب بـ ${t.price} دولارات</a>`;
  const video = (f, poster, s, d) => `<figure class="st-v"><video controls preload="none" playsinline poster="${dir}${poster}" src="${dir}${f}" aria-label="${s}"></video><figcaption><b>${s}</b><span>${d}</span></figcaption></figure>`;

  return head({ title: `${full} | Mr PowerPoint`, desc: t.lead, url, type: 'website', ld, base: true, image: img }) + NAV + `
    <main class="bl-main tp-main st${tall ? ' st-tall' : ''}" data-dir="${dir}" lang="ar" dir="rtl">
      <div class="bl-crumb" role="navigation" aria-label="مسار التنقل"><a href="index.html">الرئيسية</a><span>/</span><a href="store.html">المتجر</a><span>/</span><span>${esc(t.name)}</span></div>
      <div class="tp-grid">
        <div class="st-view">
          <div class="tp-media pw"><div class="pw-bar"><i></i><i></i><i></i><span class="pw-file">${esc(t.name)}</span></div>
            <div class="pw-body"><div class="pw-rail" id="stRail">${thumbs}</div>
              <figure class="pw-stage"><img id="stMain" src="${dir}0-01.webp" alt="${esc(full)}" width="${t.size[0]}" height="${t.size[1]}" fetchpriority="high" decoding="async" /></figure></div>
            <div class="pw-foot"><span id="stNo" aria-live="polite">الصورة 1</span><span>${SHOWN} من أصل ${t.slides} شريحة</span></div></div>
          <div class="st-colors"><b>جرّب الألوان</b><div class="st-cl" id="stColors">${colors}</div></div>
        </div>
        <div class="tp-side st-side">
          <h1><span class="st-name">${esc(t.name)}</span><span class="st-title">${esc(t.title)}</span></h1>
          <p class="tp-desc">${esc(t.lead)}</p>
          <div class="tp-line"><div class="tp-rt" id="stRt"></div></div>
          ${list(t.gets, 'st-gets')}
          <p class="st-price"><b dir="ltr">$${t.price}</b><span>نحو ${sar(t.price)} ريالاً سعودياً${t.buy ? '، وتُضاف رسوم الدفع 2.75%' : ''}</span></p>
          ${buy(' id="stBuy"')}
          ${t.buy ? '<p class="st-req">الدفع والتحميل عبر بيكاليكا، بالبطاقة أو PayPal.</p>' : ''}
        </div>
      </div>
      <section class="st-sec"><h2>شاهده يتحرك</h2><div class="st-vs">
        ${video('motion.mp4', `0-${pad(tall ? 3 : 7)}.webp`, 'العرض كاملاً بحركته', 'مع موسيقى هادئة')}
        ${video('colors.mp4', 'colors.webp', 'تغيير ألوان العرض كله', 'من داخل بوربوينت، في أقل من دقيقة')}
      </div></section>
      <section class="st-sec st-two"><div><h2>ماذا يفيدك؟</h2>${list(t.helps, 'st-list')}</div><div><h2>متى تستخدمه؟</h2>${list(t.uses, 'st-list')}</div></section>
      <section class="st-sec st-faq"><h2>قبل أن تشتري</h2>
        <details><summary>هل يعمل على إصدار بوربوينت عندي؟</summary><p>يحتاج ${esc(t.needs)}</p></details>
        <details><summary>كيف أضع ألوان جهتي؟</summary><p>من تبويب «تصميم»، ثم «متغيرات»، ثم «ألوان». اختر مجموعة جاهزة أو أدخل ألوانك، فيتغيّر العرض كله.</p></details>
        ${t.buy ? '<details><summary>كيف أستلم القالب؟</summary><p>تشتريه من بيكاليكا، متجر المنتجات الرقمية التابع لشركة حسوب، ثم تحمّل الملف من حسابك هناك. في بعض الحالات يراجع الموقع الطلب قبل فتح التحميل.</p></details>' : ''}
        ${t.note ? `<details><summary>هل المحتوى جاهز للعرض؟</summary><p>${esc(t.note)}</p></details>` : ''}
      </section>
      <section class="st-sec tp-cm" id="stCm" aria-label="تعليقات"></section>
      <section class="st-sec"><h2>قوالب قريبة منه</h2><div class="st-grid">${related(t).map((x) => card(x)).join('')}</div></section>
      <div class="st-bar" id="stBar"><span><b dir="ltr">$${t.price}</b><span>${esc(t.name)}</span></span>${buy('')}</div>
      ${t.buy ? '' : SOON}
    </main>
    <script src="rating-config.js"></script>
    <script src="rating.js"></script>
    <script src="store-page.js"></script>
` + B.FOOT;
}

function index() {
  const url = B.SITE + 'store.html', desc = `${S.length} قالب بوربوينت عربي بحركة مورف وألوان تتغيّر بنقرة: للمعلمين وطلاب الجامعات والأعمال والصحة. شاهد الشرائح والفيديو وجرّب الألوان قبل الشراء.`;
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'CollectionPage', name: 'متجر قوالب بوربوينت', description: desc, url, inLanguage: 'ar' },
    { '@type': 'ItemList', itemListElement: S.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: `${t.name}: ${t.title}`, url: `${B.SITE}store/${t.slug}.html` })) },
    crumb([['الرئيسية', B.SITE], ['المتجر', url]])] };
  const n = (g) => S.filter((t) => t.tags.includes(g)).length;
  return head({ title: 'متجر الـ10 دولار: قوالب بوربوينت عربية احترافية | Mr PowerPoint', desc, url, type: 'website', ld, base: false }) + NAV + `
    <main class="bl-main tp-main st-shop" lang="ar" dir="rtl">
      <div class="bl-crumb" role="navigation" aria-label="مسار التنقل"><a href="index.html">الرئيسية</a><span>/</span><span>المتجر</span></div>
      <header class="st-hd"><h1>متجر الـ10 دولار للعروض الاحترافية</h1><p>${S.length} عرضاً عملياً، في كل واحد أكثر من 20 شريحة. شاهد الشرائح وجرّب الألوان قبل أن تشتري.</p></header>
      <div class="st-tools"><input class="tpl-q" id="stQ" type="search" placeholder="ابحث: تخرج، تقرير، درس..." aria-label="ابحث في المتجر" />
        <div class="tpl-chips" id="stChips"><button type="button" class="tpl-chip" data-t="" aria-pressed="true">الكل <small>${S.length}</small></button>${Object.keys(TAGS).map((g) => `<button type="button" class="tpl-chip" data-t="${g}" aria-pressed="false">${TAGS[g]} <small>${n(g)}</small></button>`).join('')}</div></div>
      <div class="st-grid" id="stGrid">${S.map((t, i) => card(t, i < 6)).join('')}</div>
      <p class="st-none" id="stNone" role="status" hidden>لا يوجد قالب بهذه الكلمة. جرّب كلمة أقصر، أو <a href="index.html#request">اطلب تصميماً خاصاً</a>.</p>
    </main>
    <script src="rating-config.js"></script>
    <script src="store-page.js"></script>
` + B.FOOT;
}

fs.writeFileSync(path.join(__dirname, 'store.html'), index());
S.forEach((t) => fs.writeFileSync(path.join(__dirname, 'store', t.slug + '.html'), page(t)));

/* ملف خفيف للصفحة الرئيسية وصفحة النماذج: البطاقات، وعدد المشتريات (مجموع sold) */
fs.writeFileSync(path.join(__dirname, 'store-cards.js'), '/* يولّده store-gen.js من store-data.js، لا تعدّله يدوياً */\nwindow.STORE_CARDS = ' + JSON.stringify(S.map((t) => ({ s: t.slug, n: t.name, t: t.title, p: t.price, b: t.buy }))) + ';\nwindow.STORE_SOLD = ' + S.reduce((a, t) => a + (+t.sold || 0), 0) + ';\n');
const put = (f, fn) => { const p = path.join(__dirname, f), a = fs.readFileSync(p, 'utf8'), b = fn(a); if (b !== a) fs.writeFileSync(p, b); };
/* sitemap: نحافظ على تاريخ كل رابط موجود، ونضيف الجديد بتاريخ اليوم */
put('sitemap.xml', (x) => {
  const old = {}, today = new Date().toISOString().slice(0, 10), re = /\s*<url>\s*<loc>([^<]*\/store[^<]*)<\/loc>[\s\S]*?<\/url>/g;
  x = x.replace(/\r\n/g, '\n').replace(re, (m, u) => { old[u] = (m.match(/<lastmod>([^<]*)/) || [])[1]; return ''; });
  const add = [['store.html', '0.9', 'weekly']].concat(S.map((t) => [`store/${t.slug}.html`, '0.8', 'monthly'])).map(([u, p, c]) =>
    `  <url>\n    <loc>${B.SITE}${u}</loc>\n    <lastmod>${old[B.SITE + u] || today}</lastmod>\n    <changefreq>${c}</changefreq>\n    <priority>${p}</priority>\n  </url>\n`).join('');
  return x.replace(/\s*<\/urlset>/, '\n' + add + '</urlset>');
});
console.log('store pages:', S.length);
