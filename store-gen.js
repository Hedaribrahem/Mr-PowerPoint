/* مولّد المتجر من store-data.js: صفحة store.html وصفحات store/<slug>.html.
   يعمل وحده على GitHub عند كل رفع (من scripts/build-pages.js)، وللتجربة محلياً: node store-gen.js
   إضافة قالب = مدخل في store-data.js + مجلد store/<slug>/، من تطبيق لوحة التحكم أو بالأداة «جهز.py».
   ويكتب أيضاً store-cards.js (بطاقات الرئيسية وعدد القوالب والمشتريات) وروابط المتجر في sitemap.xml.
   كل قالب يحتاج في store/<slug>/ أيضاً card.webp (640 بكسل) و wall.webp (320 بكسل) للرئيسية.
   القالب الذي buy فيه فارغ: زر الشراء يفتح رسالة «انتظرونا قريباً جداً»، ولا يُعلن لجوجل كمنتج معروض للبيع. */
const fs = require('fs'), path = require('path');
const B = require('./blog-gen.js'), esc = B.esc;
const w = {};
new Function('window', fs.readFileSync(path.join(__dirname, 'store-data.js'), 'utf8'))(w);
const S = w.STORE, SHOWN = 12;
const pad = (n) => String(n).padStart(2, '0');
/* اختياريان في بيانات القالب: sets عدد الألوان التي لها صور (الافتراضي كلها)، و vids الفيديوهات الموجودة (الافتراضي الاثنان) */
const sets = (t) => t.sets || t.colors.length;
const vids = (t) => t.vids || ['motion', 'colors'];

/* أقسام صفحة المتجر من store-sections.js، وكل قالب يذكر قسمه في shelf. القسم الفارغ لا يظهر */
new Function('window', fs.readFileSync(path.join(__dirname, 'store-sections.js'), 'utf8'))(w);
/* STORE_LIVE: إن لم تكن فارغة فلا يظهر في المتجر والرئيسية إلا ما فيها، وبقية الصفحات مفتوحة وعليها «متوقف مؤقتاً» */
const ON = (w.STORE_LIVE || []).length ? S.filter((t) => w.STORE_LIVE.includes(t.slug)) : S;
if (!ON.length) throw new Error('المتجر: STORE_LIVE لا تطابق أي قالب');
const KIT = ON.length < S.length ? ON.find((t) => t.kit) : null;
const seen = {};
S.forEach((t) => {
  const bad = (m) => { throw new Error(`المتجر: القالب «${t.name || t.slug}» ${m}`); };
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(t.slug || '') || seen[t.slug]) bad('رابطه غير صالح أو مكرر: ' + t.slug);
  seen[t.slug] = 1;
  if (!w.STORE_SECTIONS.some((g) => g.s.some((s) => s.id === t.shelf))) bad('قسمه غير معروف: ' + t.shelf);
  const need = ['card', 'cover', 'wall'].map((f) => f + '.webp');
  for (let p = 0; p < sets(t); p++) for (let i = 1; i <= SHOWN; i++) need.push(`${p}-${pad(i)}.webp`);
  vids(t).forEach((v) => { need.push(v + '.mp4'); if (v === 'colors') need.push('colors.webp'); });
  const miss = need.filter((f) => !fs.existsSync(path.join(__dirname, 'store', t.slug, f)));
  if (miss.length) bad('تنقصه ملفات: ' + miss.join(' '));
});
const GROUPS = w.STORE_SECTIONS.map((g) => ({ t: g.t, n: g.n, s: g.s.map((s) => ({ ...s, items: ON.filter((t) => t.shelf === s.id) })).filter((s) => s.items.length) })).filter((g) => g.s.length);
const SHELVES = GROUPS.reduce((a, g) => a.concat(g.s), []);

const count = (n) => n === 1 ? 'قالب واحد' : n === 2 ? 'قالبان' : n < 11 ? n + ' قوالب' : n + ' قالباً';
const sar = (p) => Math.round(p * 3.75);
const list = (a, cls) => `<ul class="${cls}">${a.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
/* قوالب المتجر عربية، فصفحاته عربية دائماً: نحذف زر اللغة */
const NAV = B.NAV.replace(/\s*<button class="lang-toggle"[\s\S]*?<\/button>/, '').replace(/ if \(l === 'en'\) \{[^}]*\}/, '');
if (/lang-toggle|'en'/.test(NAV)) throw new Error('NAV: تغيّر شكل زر اللغة في blog-gen.js');
/* صفحات القوالب المدفوعة بلا واتساب: رابطها يوضع معاينةً في بيكاليكا، وهي تمنع وسائل التواصل الخارجية */
const PNAV = NAV.replace(/\s*<a [^>]*wa\.me[^>]*>[\s\S]*?<\/a>/g, '');
/* وبلا رابط «اتصل بنا» في التذييل للسبب نفسه */
const PFOOT = B.FOOT.replace(/<a href="contact\.html"[^>]*>[^<]*<\/a>/, '');
const head = B.head;
const crumb = (items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x[0], item: x[1] })) });

const SOON = `<dialog class="st-soon" id="stSoon" aria-labelledby="stSoonT"><h2 id="stSoonT">نقوم بتجهيز المتجر</h2><p>انتظرونا قريباً جداً.</p><form method="dialog"><button class="btn-primary">حسناً</button></form><a href="templates.html">حمّل قالباً مجانياً الآن</a></dialog>`;

function card(t, eager) {
  return `<a class="st-card" href="store/${t.slug}.html" data-s="${t.slug}" data-shelf="${t.shelf}" data-tags="${t.tags.join(' ')}" data-q="${esc([t.name, t.title, t.cat, t.short].concat(t.uses).join(' '))}">` +
    `<span class="st-ci"><img ${eager ? '' : 'loading="lazy" '}decoding="async" width="640" height="360" src="store/${t.slug}/card.webp" alt="${esc(t.title)}" /><span class="st-dots" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span></span>` +
    `<span class="st-ct"><b>${esc(t.cat)}</b><span>${esc(t.name)} · ${t.slides} شريحة</span><span class="st-rt" data-k="t_store_${t.slug}"></span></span>` +
    `<span class="st-cs"><span class="st-cp" dir="ltr">$${t.price}</span><span class="st-pal" title="${t.colors.length} ألوان جاهزة">${t.colors.map((c) => `<i style="background:#${c[1][0]}"></i>`).join('')}</span></span></a>`;
}
function related(t) {
  const score = (x) => (x.shelf === t.shelf ? 10 : 0) + x.tags.filter((g) => t.tags.includes(g)).length;
  const i = S.indexOf(t), dist = (x) => (S.indexOf(x) - i + S.length) % S.length;
  return ON.filter((x) => x !== t).sort((a, b) => score(b) - score(a) || dist(a) - dist(b)).slice(0, 8);
}

function page(t) {
  const dir = `store/${t.slug}/`, url = `${B.SITE}store/${t.slug}.html`, full = `${t.name}: ${t.title}`, img = `${B.SITE}${dir}0-01.webp`;
  const ld = { '@context': 'https://schema.org', '@graph': [
    t.buy && !off ? { '@type': 'Product', name: full, description: t.lead, image: img, url, sku: t.id, brand: { '@type': 'Brand', name: 'Mr PowerPoint' },
      offers: { '@type': 'Offer', price: t.price, priceCurrency: 'USD', availability: 'https://schema.org/InStock', url: t.buy } }
      : { '@type': 'CreativeWork', name: full, description: t.lead, image: img, url, inLanguage: 'ar', creator: { '@type': 'Organization', name: 'Mr PowerPoint', url: B.SITE } },
    crumb([['الرئيسية', B.SITE], ['المتجر', B.SITE + 'store.html'], [t.name, url]])] };
  const tall = t.size[1] > t.size[0];
  const thumbs = Array.from({ length: SHOWN }, (_, i) =>
    `<button type="button" class="cx-th${i ? '"' : ' on" aria-current="true"'} aria-label="الشريحة ${i + 1}"><img ${i > 5 ? 'loading="lazy" ' : ''}decoding="async" width="${t.size[0]}" height="${t.size[1]}" src="${dir}0-${pad(i + 1)}.webp" alt="" /></button>`).join('');
  const bars = (c) => c[1].map((h) => `<i style="background:#${h}"></i>`).join('');
  const colors = t.colors.map((c, i) => i < sets(t)
    ? `<button type="button" class="cx-c" aria-pressed="${!i}" aria-label="${esc(c[0])}" title="${esc(c[0])}">${bars(c)}</button>`
    : `<span class="cx-c" title="${esc(c[0])}">${bars(c)}</span>`).join('');
  const V = vids(t);
  const shelf = [].concat(...w.STORE_SECTIONS.map((g) => g.s)).find((s) => s.id === t.shelf), off = !ON.includes(t), near = related(t), kit = t.kit ? require('./store-kit.js')(t, esc) : null;
  const buy = (id) => off ? `<a class="btn-primary st-buy"${id} href="${KIT ? `store/${KIT.slug}.html` : 'store.html'}">${KIT ? 'شاهد ' + esc(KIT.name) : 'ادخل المتجر'}</a>` : `<a class="btn-primary st-buy"${id} href="${esc(t.buy || '#buy')}"${t.buy ? ' target="_blank" rel="noopener"' : ''}>اشترِ ${t.kit ? 'الحقيبة' : 'القالب'} بـ ${t.price} دولارات</a>`;
  const video = (f, poster, s, d) => `<figure class="st-v"><video controls preload="none" playsinline poster="${dir}${poster}" src="${dir}${f}" aria-label="${s}"></video><figcaption><b>${s}</b><span>${d}</span></figcaption></figure>`;

  return head({ title: `${full} | Mr PowerPoint`, desc: t.lead, url, type: 'website', ld, base: true, image: img, noindex: off }) + PNAV + `
    <main class="bl-main tp-main st${tall ? ' st-tall' : ''}" data-dir="${dir}" lang="ar" dir="rtl">
      <div class="cx" id="cx">
        <div class="cx-in">
          <figure class="cx-stage"><img id="stMain" src="${dir}0-01.webp" alt="${esc(full)}" width="${t.size[0]}" height="${t.size[1]}" fetchpriority="high" decoding="async" /><button type="button" class="cx-open" id="cxOpen" aria-label="كبّر الشريحة"></button></figure>
          <div class="cx-side">
            <div class="bl-crumb" role="navigation" aria-label="مسار التنقل"><a href="index.html">الرئيسية</a><span>/</span><a href="store.html">المتجر</a><span>/</span><a href="store.html#${shelf.id}">${shelf.n}</a></div>
            <h1><span class="st-name">${esc(t.name)}</span><span class="st-title">${esc(t.title)}</span></h1>
            <ul class="cx-meta"><li>${t.slides} شريحة</li>${t.kit ? `<li>${t.layouts} تخطيطاً</li><li>12 أداة</li>` : ''}<li>${t.colors.length} ألوان</li>${t.kit ? '' : '<li>حركة مورف</li>'}</ul>
            <p class="cx-lead">${esc(t.lead)}</p>
            <div class="cx-cols"><div id="stColors" role="group" aria-label="جرّب الألوان">${colors}</div><span id="cxCn" aria-live="polite">${esc(t.colors[0][0])}</span></div>
            <div class="cx-buy">${buy(' id="stBuy"')}${V.length ? `<button type="button" class="cx-play" id="cxPlay" aria-label="شاهد القالب يتحرك" title="شاهد القالب يتحرك"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg></button>` : ''}</div>
            ${off ? `<p class="kt-off">هذا القالب متوقف مؤقتاً${KIT ? '، ونقدّم الآن ' + esc(KIT.name) : ''}.</p>` : `<p class="cx-note">نحو ${sar(t.price)} ريالاً سعودياً${t.buy ? '، وتُضاف رسوم الدفع 2.75%. الدفع والتحميل عبر بيكاليكا' : ''}</p>`}
            <div class="tp-rt" id="stRt"></div>
          </div>
        </div>
        <div class="cx-strip" id="stRail" role="group" aria-label="شرائح القالب">${thumbs}</div>
      </div>
      <dialog class="cx-zoom" id="cxZoom" aria-label="معاينة الشريحة"><img id="cxZi" alt="" /><div><button type="button" data-d="-1">السابقة</button><span id="stNo">1 من ${SHOWN}</span><button type="button" data-d="1">التالية</button><button type="button" data-d="0">إغلاق</button></div></dialog>
      ${kit ? kit.nav : ''}
      ${V.length ? `<section class="st-sec"><h2>${kit ? 'شاهدها تتحرك' : 'شاهده يتحرك'}</h2><div class="st-vs">
        ${[V.includes('motion') && video('motion.mp4', `0-${pad(kit ? 9 : tall ? 3 : 7)}.webp`, ...(kit ? ['الخطوات تظهر بالترتيب', 'أمثلة مكتوبة بالحقيبة، ثم الشروح المتحركة الجاهزة'] : ['العرض كاملاً بحركته', 'بكل انتقالاته، من أول شريحة إلى آخرها'])),
      V.includes('colors') && video('colors.mp4', 'colors.webp', 'تغيير ألوان العرض كله', 'من داخل بوربوينت، في أقل من دقيقة')].filter(Boolean).join('\n        ')}
      </div></section>` : ''}
      ${kit ? kit.body : ''}
      <section class="st-sec st-two st-three" id="gets"><div><h2>ماذا يصلك؟</h2>${list(t.gets, 'st-list')}</div><div><h2>ماذا يفيدك؟</h2>${list(t.helps, 'st-list')}</div><div><h2>متى تستخدمه؟</h2>${list(t.uses, 'st-list')}</div></section>
      <section class="st-sec st-faq"><h2>قبل أن تشتري</h2>
        <details><summary>هل يعمل على إصدار بوربوينت عندي؟</summary><p>يحتاج ${esc(t.needs)}</p></details>
        <details><summary>كيف أضع ألوان جهتي؟</summary><p>من تبويب «تصميم»${t.kit ? '' : '، ثم «متغيرات»'}، ثم «ألوان». اختر مجموعة جاهزة أو أدخل ألوانك، فيتغيّر العرض كله.</p></details>
        ${t.buy ? '<details><summary>كيف أستلم القالب؟</summary><p>تشتريه من بيكاليكا، متجر المنتجات الرقمية التابع لشركة حسوب، ثم تحمّل الملف من حسابك هناك. في بعض الحالات يراجع الموقع الطلب قبل فتح التحميل.</p></details>' : ''}
        ${t.note ? `<details><summary>هل المحتوى جاهز للعرض؟</summary><p>${esc(t.note)}</p></details>` : ''}
      </section>
      <section class="st-sec tp-cm" id="stCm" aria-label="تعليقات"></section>
      ${near.length ? `<section class="st-sec"><div class="st-sh"><h2>${off ? 'المتاح الآن' : 'قوالب قريبة منه'}</h2><a class="st-all" href="store.html#${shelf.id}">شاهد الكل</a></div><div class="st-reel">${near.map((x) => card(x)).join('')}</div></section>` : ''}
      <div class="st-bar" id="stBar"><span>${off ? '<span>متوقف مؤقتاً</span>' : `<b dir="ltr">$${t.price}</b><span>${esc(t.name)}</span>`}</span>${buy('')}</div>
      ${t.buy || off ? '' : SOON}
    </main>
    <script src="rating-config.js"></script>
    <script src="rating.js"></script>
    <script src="store-page.js"></script>
` + PFOOT;
}

/* صفحة المتجر أثناء الإيقاف المؤقت: الحقيبة وحدها */
function indexKit(t) {
  const url = B.SITE + 'store.html', d = `store/${t.slug}/`, link = `store/${t.slug}.html`;
  const ld = { '@context': 'https://schema.org', '@graph': [{ '@type': 'CollectionPage', name: 'متجر قوالب بوربوينت', description: t.lead, url, inLanguage: 'ar' }, crumb([['الرئيسية', B.SITE], ['المتجر', url]])] };
  return head({ title: `${t.name}: ${t.title} | Mr PowerPoint`, desc: t.lead, url, type: 'website', ld, base: false }) + NAV + `
    <main class="bl-main tp-main st-shop" lang="ar" dir="rtl">
      <div class="bl-crumb" role="navigation" aria-label="مسار التنقل"><a href="index.html">الرئيسية</a><span>/</span><span>المتجر</span></div>
      <div class="kt-one">
        <a href="${link}"><img src="${d}0-01.webp" width="1280" height="720" alt="${esc(t.name)}" fetchpriority="high" decoding="async" /></a>
        <div><h1 class="kt-h">${esc(t.name)}</h1><p>${esc(t.lead)}</p>${list(t.helps, 'st-list')}<div class="kt-go"><a class="btn-primary" href="${link}">شاهد الحقيبة بالتفصيل</a><b dir="ltr">$${t.price}</b></div></div>
        <div class="kt-strip">${['02', '04', '06', '08', '09', '10'].map((n) => `<img loading="lazy" decoding="async" width="1280" height="720" src="${d}0-${n}.webp" alt="" />`).join('')}</div>
      </div>
      <aside class="st-end"><div><h2>بقية القوالب متوقفة مؤقتاً</h2><p>نركّز الآن على الحقيبة. وتجد عندنا قوالب مجانية، أو نصمم لك عرضاً خاصاً بموضوعك.</p></div><div><a class="btn-primary" href="templates.html">النماذج المجانية</a><a class="btn-outline" href="index.html#request">اطلب تصميماً خاصاً</a></div></aside>
    </main>
    <script src="rating-config.js"></script>
` + B.FOOT;
}

function index() {
  const url = B.SITE + 'store.html', desc = `${S.length} قالب بوربوينت عربي بحركة مورف وألوان تتغيّر بنقرة: للمعلمين وطلاب الجامعات والأعمال والصحة. شاهد الشرائح والفيديو وجرّب الألوان قبل الشراء.`;
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'CollectionPage', name: 'متجر قوالب بوربوينت', description: desc, url, inLanguage: 'ar' },
    { '@type': 'ItemList', itemListElement: S.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: `${t.name}: ${t.title}`, url: `${B.SITE}store/${t.slug}.html` })) },
    crumb([['الرئيسية', B.SITE], ['المتجر', url]])] };
  const n = (g) => S.filter((t) => t.tags.includes(g)).length;
  const item = (id, name, num, cls) => `<button type="button" class="${cls}" data-t="${id}" aria-pressed="${!id}"><span>${name}</span><small>${num}</small></button>`;
  const wall = [0, 1, 2].map((k) => { const im = S.filter((t, i) => i % 3 === k).slice(0, 6).map((t) => `<img decoding="async" width="360" height="203" src="store/${t.slug}/cover.webp" alt="" />`).join(''); return `<div>${im}${im}</div>`; }).join('');
  const shelf = (s, k) => `
        <section class="st-shelf" id="sec-${s.id}" data-id="${s.id}" data-n="${esc(s.n)}">
          <div class="st-sh"><div><h2>${s.n}</h2><p>${s.d}</p></div>${s.items.length > 3 ? `<button type="button" class="st-all" data-t="${s.id}">عرض الكل <small>${s.items.length}</small></button>` : ''}</div>
          <div class="st-grid">${s.items.map((t) => card(t, k < 1)).join('')}</div>
        </section>`;
  return head({ title: 'متجر الـ10 دولار: قوالب بوربوينت عربية احترافية | Mr PowerPoint', desc, url, type: 'website', ld, base: false }) + NAV + `
    <main class="bl-main tp-main st-shop" lang="ar" dir="rtl">
      <header class="st-hero">
        <div class="st-ht">
          <div class="bl-crumb" role="navigation" aria-label="مسار التنقل"><a href="index.html">الرئيسية</a><span>/</span><span>المتجر</span></div>
          <h1>متجر الـ10 دولار للعروض الاحترافية</h1>
          <p>${S.length} عرضاً عملياً، في كل واحد أكثر من 20 شريحة. شاهد الشرائح وجرّب الألوان قبل أن تشتري.</p>
          <form class="st-find" id="stFind" role="search"><input id="stQ" type="search" placeholder="ماذا تريد أن تقدّم؟" aria-label="ابحث في المتجر" autocomplete="off" /><button class="btn-primary">ابحث</button></form>
          <div class="st-pop" id="stPop"><span>جرّب:</span>${['مشروع تخرج', 'خطة بحث', 'تقرير', 'ملف إنجاز', 'دراسة جدوى'].map((x) => `<button type="button">${x}</button>`).join('')}</div>
        </div>
        <div class="st-wall" aria-hidden="true">${wall}</div>
      </header>
      <ul class="st-facts"><li><b>أكثر من 20 شريحة</b><span>في كل قالب</span></li><li><b>5 ألوان جاهزة</b><span>يتغيّر العرض كله بنقرة</span></li><li><b>حركة كاملة</b><span>شاهدها بالفيديو</span></li><li><b>سعر واحد</b><span>10 دولار لأي قالب</span></li></ul>
      <div class="st-lay" id="stLay">
        <div class="st-nav" id="stNav" role="navigation" aria-label="أقسام المتجر">${item('', 'كل الأقسام', S.length, 'st-ni all')}${GROUPS.map((g) => `<div class="st-ng">${g.t ? item(g.t, g.n, n(g.t), 'st-ni top') : `<b>${g.n}</b>`}${g.s.map((s) => item(s.id, s.n, s.items.length, 'st-ni')).join('')}</div>`).join('')}</div>
        <div class="st-main">
          <div class="st-res" id="stRes" hidden><div><h2 id="stResT"></h2><p id="stResN" role="status"></p></div><button type="button" id="stBack">كل الأقسام</button></div>
          <div class="st-shelves" id="stGrid">${SHELVES.map(shelf).join('')}
          </div>
          <p class="st-none" id="stNone" hidden>لم نجد قالباً بهذه الكلمة. جرّب كلمة أقصر، أو اطلب تصميماً خاصاً من آخر الصفحة.</p>
        </div>
      </div>
      <aside class="st-end"><div><h2>لم تجد ما تريده؟</h2><p>نصمم لك عرضاً خاصاً بموضوعك وهويتك، أو ابدأ بقالب مجاني.</p></div><div><a class="btn-primary" href="index.html#request">اطلب تصميماً خاصاً</a><a class="btn-outline" href="templates.html">النماذج المجانية</a></div></aside>
    </main>
    <script src="rating-config.js"></script>
    <script src="rating.js"></script>
    <script src="store-page.js"></script>
` + B.FOOT;
}

fs.writeFileSync(path.join(__dirname, 'store.html'), KIT ? indexKit(KIT) : index());
fs.readdirSync(path.join(__dirname, 'store')).forEach((f) => { if (f.endsWith('.html') && !seen[f.slice(0, -5)]) fs.unlinkSync(path.join(__dirname, 'store', f)); });
S.forEach((t) => {
  const h = page(t);
  if (/wa\.me|whatsapp/i.test(h)) throw new Error('رابط واتساب في صفحة قالب مدفوع: ' + t.slug);
  fs.writeFileSync(path.join(__dirname, 'store', t.slug + '.html'), h);
});

/* ملف خفيف للصفحة الرئيسية وصفحة النماذج: البطاقات، وعدد المشتريات (مجموع sold) */
fs.writeFileSync(path.join(__dirname, 'store-cards.js'), '/* يولّده store-gen.js من store-data.js، لا تعدّله يدوياً */\nwindow.STORE_CARDS = ' + JSON.stringify(ON.map((t) => ({ s: t.slug, n: t.name, t: t.title, p: t.price, b: t.buy, h: t.shelf, c: t.cat, l: t.slides, k: t.colors.map((c) => c[1][0]) }))) + ';\nwindow.STORE_KIT = ' + JSON.stringify(KIT ? { s: KIT.slug, n: KIT.name, p: KIT.price } : null) + ';\nwindow.STORE_SOLD = ' + S.reduce((a, t) => a + (+t.sold || 0), 0) + ';\n');
const put = (f, fn) => { const p = path.join(__dirname, f), a = fs.readFileSync(p, 'utf8'), b = fn(a); if (b !== a) fs.writeFileSync(p, b); };
/* sitemap: نحافظ على تاريخ كل رابط موجود، ونضيف الجديد بتاريخ اليوم. المتوقف مؤقتاً خارجها وصفحته noindex */
put('sitemap.xml', (x) => {
  const old = {}, today = new Date().toISOString().slice(0, 10), re = /\s*<url>\s*<loc>([^<]*\/store[^<]*)<\/loc>[\s\S]*?<\/url>/g;
  x = x.replace(/\r\n/g, '\n').replace(re, (m, u) => { old[u] = (m.match(/<lastmod>([^<]*)/) || [])[1]; return ''; });
  const add = [['store.html', '0.9', 'weekly']].concat(ON.map((t) => [`store/${t.slug}.html`, '0.8', 'monthly', t.date])).map(([u, p, c, d]) =>
    `  <url>\n    <loc>${B.SITE}${u}</loc>\n    <lastmod>${old[B.SITE + u] || d || today}</lastmod>\n    <changefreq>${c}</changefreq>\n    <priority>${p}</priority>\n  </url>\n`).join('');
  return x.replace(/\s*<\/urlset>/, '\n' + add + '</urlset>');
});
console.log('store pages:', S.length);
