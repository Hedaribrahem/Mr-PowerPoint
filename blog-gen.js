/* مولّد صفحات المدونة. تستخدمه لوحة التحكم عند الحفظ لتوليد:
   - blog/اسم-المقال.html لكل مقال منشور (صفحة ثابتة يفهرسها Google)
   - blog.html (قائمة المقالات)
   - تحديث sitemap.xml
   صيغة كتابة المقال (بسيطة): فقرات تفصلها سطر فارغ، ## عنوان، ### عنوان فرعي، - للقوائم، 1. للقوائم المرقمة،
   > لمربع نصيحة، **غامق**، [نص الرابط](https://...) أو [نص](templates.html)،
   ![وصف الصورة](image/blog/name.webp) في سطر وحدها لصورة مع وصفها. أول صورة تُستخدم عند مشاركة المقال
   (الصورة 1200×675، أو ينتهي اسمها بمقاسها مثل name-1200x394.webp)
   @updated 2027-01-01 في أول سطر: تاريخ تحديث المقال، ولا يظهر كنص */
(function (root) {
  var SITE = 'https://mr-powerpoint.com/';
  var WA = '963935919037';
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ───── تحويل الصيغة المبسطة إلى HTML (يُهرَّب النص أولاً فلا يمكن حقن HTML) ───── */
  function inline(t) {
    t = esc(t);
    t = t.replace(/\d[\d.]*(?:px)? × \d[\d.]*(?:px)?/g, '<bdi dir="ltr">$&</bdi>'); // المقاسات: العرض أولاً
    t = t.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    t = t.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|[A-Za-z0-9_\/.-]+(?:#[\w-]+)?)\)/g, function (m, a, u) {
      var ext = /^https?:/.test(u);
      return '<a href="' + u + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + a + '</a>';
    });
    return t;
  }
  var IMG = /^!\[([^\]]*)\]\((https:\/\/[^)\s]+|image\/[A-Za-z0-9_\/.-]+)\)$/;
  function firstImg(a) { var m = String(a.body || '').match(/^!\[[^\]]*\]\((https:\/\/[^)\s]+|image\/[A-Za-z0-9_\/.-]+)\)\s*$/m); return m ? (/^https:/.test(m[1]) ? m[1] : SITE + m[1]) : ''; }
  var UPD = /^@updated (\d{4}-\d\d-\d\d)[ \t]*\r?\n?/;
  function upd(a) { var m = String(a.body || '').match(UPD); return m ? m[1] : ''; }
  function md(src) {
    var lines = String(src || '').replace(UPD, '').replace(/\r/g, '').split('\n'), out = [], i = 0;
    function flushPara(buf) { if (buf.length) out.push('<p>' + inline(buf.join(' ')) + '</p>'); }
    var para = [];
    while (i < lines.length) {
      var l = lines[i].trim(), m;
      if (!l) { flushPara(para); para = []; i++; continue; }
      if ((m = l.match(/^(#{2,3})\s+(.+)$/))) { flushPara(para); para = []; out.push('<h' + m[1].length + '>' + inline(m[2]) + '</h' + m[1].length + '>'); i++; continue; }
      if ((m = l.match(IMG))) {
        flushPara(para); para = [];
        var z = m[2].match(/-(\d+)x(\d+)\.\w+$/);
        out.push('<figure class="bl-fig"><img src="' + esc(m[2]) + '" alt="' + esc(m[1]) + '" width="' + (z ? z[1] : 1200) + '" height="' + (z ? z[2] : 675) + '" loading="lazy" decoding="async" /><figcaption>' + esc(m[1]) + '</figcaption></figure>'); i++; continue;
      }
      if (/^[-*]\s+/.test(l)) {
        flushPara(para); para = []; var items = [];
        while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) { items.push('<li>' + inline(lines[i].trim().replace(/^[-*]\s+/, '')) + '</li>'); i++; }
        out.push('<ul>' + items.join('') + '</ul>'); continue;
      }
      if (/^\d+[.)]\s+/.test(l)) {
        flushPara(para); para = []; var its = [], n0 = parseInt(l, 10);
        while (i < lines.length && /^\d+[.)]\s+/.test(lines[i].trim())) { its.push('<li>' + inline(lines[i].trim().replace(/^\d+[.)]\s+/, '')) + '</li>'); i++; }
        out.push('<ol' + (n0 > 1 ? ' start="' + n0 + '"' : '') + '>' + its.join('') + '</ol>'); continue;
      }
      if (/^>\s?/.test(l)) {
        flushPara(para); para = []; var q = [];
        while (i < lines.length && /^>\s?/.test(lines[i].trim())) { q.push(lines[i].trim().replace(/^>\s?/, '')); i++; }
        out.push('<blockquote>' + inline(q.join(' ')) + '</blockquote>'); continue;
      }
      para.push(l); i++;
    }
    flushPara(para);
    return out.join('\n');
  }

  function words(s) { return String(s || '').replace(UPD, '').replace(/!\[[^\]]*\]\([^)]*\)/g, '').trim().split(/\s+/).filter(Boolean).length; }
  function readMin(a) { return Math.max(1, Math.ceil(words(a.body) / 180)); }
  function fmtDate(d) { var m = String(d || '').match(/^(\d{4})-(\d\d)-(\d\d)/); return m ? (+m[3]) + ' ' + MONTHS[+m[2] - 1] + ' ' + m[1] : ''; }
  function hue(s) { var h = 0; String(s || '').split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) % 360; }); return h; }
  function pub(list) { return (list || []).filter(function (a) { return !a.draft; }).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }); }
  function url(a) { return SITE + 'blog/' + a.slug + '.html'; }

  function card(a) {
    return '<a class="bl-card" href="blog/' + esc(a.slug) + '.html" data-cat="' + esc(a.cat) + '">' +
      '<span class="bl-cov" style="--h:' + hue(a.cat) + '"><span>' + esc(a.cat) + '</span></span>' +
      '<span class="bl-cb"><b class="bl-ct">' + esc(a.title) + '</b><span class="bl-cd">' + esc(a.desc) + '</span>' +
      '<span class="bl-cm">' + esc(fmtDate(a.date)) + ' · ' + readMin(a) + ' د قراءة</span></span></a>';
  }

  function head(o) {
    var ld = JSON.stringify(o.ld).replace(/</g, '\\u003c');
    return '<!doctype html>\n<html lang="ar" dir="rtl">\n  <head>\n    <meta charset="UTF-8" />\n' + (o.base ? '    <base href="../" />\n' : '') +
      '    <link rel="icon" href="favicon.ico" sizes="48x48" />\n    <link rel="icon" type="image/png" sizes="48x48" href="image/icon-48.png" />\n    <link rel="icon" type="image/png" sizes="192x192" href="image/icon-192.png" />\n    <link rel="apple-touch-icon" href="image/icon-180.png" />\n' +
      '    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n' +
      '    <title>' + esc(o.title) + '</title>\n    <meta name="description" content="' + esc(o.desc) + '" />\n' +
      '    <meta name="robots" content="' + (o.noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large') + '" />\n    <link rel="canonical" href="' + esc(o.url) + '" />\n    <meta name="theme-color" content="#E61312" />\n' +
      '    <meta property="og:type" content="' + o.type + '" />\n    <meta property="og:locale" content="ar_AR" />\n    <meta property="og:site_name" content="Mr PowerPoint" />\n' +
      '    <meta property="og:title" content="' + esc(o.title) + '" />\n    <meta property="og:description" content="' + esc(o.desc) + '" />\n    <meta property="og:url" content="' + esc(o.url) + '" />\n' +
      '    <meta property="og:image" content="' + (o.image || SITE + 'image/og-cover.jpg') + '" />\n' + (o.image ? '' : '    <meta property="og:image:width" content="1200" />\n    <meta property="og:image:height" content="630" />\n') +
      (o.published ? '    <meta property="article:published_time" content="' + esc(o.published) + '" />\n' : '') +
      '    <meta name="twitter:card" content="summary_large_image" />\n    <meta name="twitter:title" content="' + esc(o.title) + '" />\n    <meta name="twitter:description" content="' + esc(o.desc) + '" />\n    <meta name="twitter:image" content="' + (o.image || SITE + 'image/og-cover.jpg') + '" />\n' +
      '    <script type="application/ld+json">' + ld + '</script>\n' +
      '    <link rel="preconnect" href="https://fonts.googleapis.com" />\n    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />\n' +
      '    <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700;900&family=Tajawal:wght@300;400;500;700;900&display=swap" rel="stylesheet" />\n' +
      '    <link rel="stylesheet" href="style.css" />\n    <link rel="stylesheet" href="simple.css" />\n  </head>\n';
  }
  var NAV = '  <body class="simple inner">\n    <script>\n      (function () {\n        try {\n          var t = localStorage.getItem(\'theme\'), l = localStorage.getItem(\'lang\');\n          if (t !== \'dark\') document.body.classList.add(\'light-mode\');\n          if (l === \'en\') { document.documentElement.lang = \'en\'; document.documentElement.dir = \'ltr\'; document.body.dir = \'ltr\'; }\n        } catch (e) {}\n      })();\n    </script>\n' +
    '    <nav id="navbar">\n      <a href="index.html" class="nav-logo"><img src="image/logoo.png" alt="Mr PowerPoint" class="logo-img" /></a>\n      <div style="display: flex; align-items: center; gap: 10px">\n' +
    '        <button class="lang-toggle" onclick="toggleLang()"><span class="lang-text lang-ar">عربي</span><span class="lang-sep">|</span><span class="lang-text lang-en">EN</span></button>\n' +
    '        <button class="theme-toggle" onclick="toggleTheme()" aria-label="Toggle theme"><span class="theme-icon"></span></button>\n' +
    '        <a href="https://wa.me/' + WA + '" target="_blank" class="nav-cta" data-translate="nav_cta">تواصل معنا</a>\n      </div>\n    </nav>\n';
  /* تذييل الصفحات الداخلية. نفسه مكتوب في about/contact/privacy/terms/templates.html، فغيّره فيها أيضاً */
  function fl(u, k, t) { return '<a href="' + u + '" data-translate="' + k + '">' + t + '</a>'; }
  var FOOTER = '    <footer class="in-foot">\n      <div class="in-fl" role="navigation" aria-label="روابط الموقع">' +
    fl('templates.html', 'footer_free', 'القوالب المجانية') + fl('store.html', 'nav_store', 'المتجر') + fl('blog.html', 'footer_link_2', 'المدونة') +
    fl('about.html', 'footer_about', 'من نحن') + fl('contact.html', 'footer_contact', 'اتصل بنا') +
    fl('privacy.html', 'footer_link_3', 'سياسة الخصوصية') + fl('terms.html', 'footer_terms', 'شروط الاستخدام') +
    '</div>\n      <p>© Mr PowerPoint. <span data-translate="copyright">جميع الحقوق محفوظة</span></p>\n    </footer>\n';
  var FOOT = FOOTER + '    <script src="main.js"></script>\n    <script src="scrollbar.js"></script>\n  </body>\n</html>\n';

  /* 3 مقالات ذات صلة: من التصنيف نفسه أولاً، بدءاً مما يلي المقال في القائمة (لتتوزع الروابط على كل المقالات) */
  function related(a, list) {
    var P = pub(list), i = P.map(function (x) { return x.slug; }).indexOf(a.slug);
    var R = P.slice(i + 1).concat(P.slice(0, Math.max(0, i)));
    return R.filter(function (x) { return x.cat === a.cat; }).concat(R.filter(function (x) { return x.cat !== a.cat; })).slice(0, 3);
  }

  /* ───── صفحة مقال ───── */
  function articleHtml(a, list) {
    var u = url(a), others = related(a, list), img = firstImg(a);
    var ld = { '@context': 'https://schema.org', '@graph': [
      { '@type': 'BlogPosting', '@id': u + '#article', mainEntityOfPage: u, headline: a.title, description: a.desc, inLanguage: 'ar',
        datePublished: a.date, dateModified: upd(a) || a.date, image: img || SITE + 'image/og-cover.jpg',
        author: { '@type': 'Organization', name: 'Mr PowerPoint', url: SITE }, publisher: { '@id': SITE + '#org' } },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: SITE },
        { '@type': 'ListItem', position: 2, name: 'المدونة', item: SITE + 'blog.html' },
        { '@type': 'ListItem', position: 3, name: a.title, item: u } ] }
    ] };
    var share = 'https://wa.me/?text=' + encodeURIComponent(a.title + '\n' + u);
    return head({ title: a.title + ' | Mr PowerPoint', desc: a.desc, url: u, type: 'article', published: a.date, ld: ld, base: true, image: img }) + NAV +
      '    <main class="bl-main">\n      <article class="bl-art">\n' +
      '        <div class="bl-crumb" role="navigation" aria-label="مسار التنقل"><a href="index.html">الرئيسية</a><span>/</span><a href="blog.html">المدونة</a></div>\n' +
      '        <header class="bl-head"><span class="bl-tag">' + esc(a.cat) + '</span><h1>' + esc(a.title) + '</h1><p class="bl-meta">' + (upd(a) ? 'حُدّث في ' + esc(fmtDate(upd(a))) : esc(fmtDate(a.date))) + ' · ' + readMin(a) + ' دقائق قراءة</p></header>\n' +
      '        <div class="bl-body">\n' + md(a.body) + '\n        </div>\n' +
      '        <aside class="bl-cta"><h2>تحتاج مساعدة في عرضك التقديمي؟</h2><p>أخبرنا عن مشروعك وسنرد عليك بعرض سعر بدون التزام.</p>' +
      '<div class="bl-cta-b"><a class="btn-primary" href="index.html#request">اطلب عبر النموذج</a><a class="btn-outline" href="https://wa.me/' + WA + '" target="_blank" rel="noopener">واتساب</a></div></aside>\n' +
      '        <p class="bl-share">شارك المقال: <a href="' + esc(share) + '" target="_blank" rel="noopener">واتساب</a></p>\n      </article>\n' +
      (others.length ? '      <section class="bl-more"><h2>مقالات أخرى</h2><div class="bl-grid">' + others.map(card).join('') + '</div></section>\n' : '') +
      '      <p class="bl-back"><a class="btn-outline" href="blog.html">كل المقالات</a></p>\n    </main>\n    <script src="rating-config.js"></script>\n' + FOOT;
  }

  /* بحث وتصنيف وعرض 12 مقالاً في كل مرة. كل الروابط موجودة في الصفحة أصلاً (لمحركات البحث ولمن عطّل JavaScript) */
  var LISTJS = [
    '      (function () {',
    '        var box = document.getElementById("blChips"), q = document.getElementById("blQ"), more = document.getElementById("blMore"), none = document.getElementById("blNone");',
    '        var cards = [].slice.call(document.querySelectorAll("#blGrid .bl-card")), cat = "", max = 12;',
    '        function norm(s) { return s.toLowerCase().replace(/[\\u064B-\\u0652\\u0640]/g, "").replace(/[\\u0623\\u0625\\u0622]/g, "\\u0627").replace(/\\u0629/g, "\\u0647").replace(/\\u0649/g, "\\u064A"); }',
    '        var txt = cards.map(function (c) { return norm(c.textContent); });',
    '        function draw() {',
    '          var w = norm(q.value).split(/\\s+/).filter(Boolean), n = 0;',
    '          cards.forEach(function (c, i) { var ok = (!cat || c.dataset.cat === cat) && w.every(function (x) { return txt[i].indexOf(x) >= 0; }); if (ok) n++; c.hidden = !ok || n > max; });',
    '          more.hidden = n <= max; none.hidden = n > 0;',
    '        }',
    '        if (box) box.addEventListener("click", function (e) {',
    '          var b = e.target.closest(".bl-chip"); if (!b) return;',
    '          [].forEach.call(box.children, function (x) { x.classList.toggle("on", x === b); }); cat = b.dataset.c; max = 12; draw();',
    '        });',
    '        q.addEventListener("input", function () { max = 12; draw(); });',
    '        more.addEventListener("click", function () { max += 12; draw(); });',
    '        q.parentNode.hidden = false; draw();',
    '      })();', ''].join('\n');

  /* ───── صفحة قائمة المدونة ───── */
  function indexHtml(list) {
    var P = pub(list), cats = [];
    P.forEach(function (a) { if (cats.indexOf(a.cat) < 0) cats.push(a.cat); });
    var u = SITE + 'blog.html', desc = 'مقالات عملية عن تصميم العروض التقديمية في PowerPoint: ألوان وخطوط ورسوم بيانية وعروض المستثمرين ونصائح تختصر وقتك.';
    var ld = { '@context': 'https://schema.org', '@graph': [
      { '@type': 'CollectionPage', '@id': u + '#page', url: u, name: 'مدونة Mr PowerPoint', description: desc, inLanguage: 'ar', isPartOf: { '@id': SITE + '#website' }, publisher: { '@id': SITE + '#org' } },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: SITE }, { '@type': 'ListItem', position: 2, name: 'المدونة', item: u } ] }
    ] };
    return head({ title: 'مدونة تصميم العروض التقديمية | Mr PowerPoint', desc: desc, url: u, type: 'website', ld: ld, base: false }) + NAV +
      '    <main class="bl-main">\n      <div class="section-header" style="margin-bottom: 24px; text-align: start;"><div><div class="section-label">المدونة</div>' +
      '<h1 class="section-title" style="margin-top: 12px;">مقالات عن تصميم العروض التقديمية</h1><p class="section-subtitle" style="margin-top: 8px;">نصائح عملية تساعدك على تقديم عرض أوضح وأقوى</p></div></div>\n' +
      '      <label class="bl-find" hidden><input type="search" id="blQ" class="tpl-q" placeholder="ابحث في المقالات… مثال: تحويل PDF" aria-label="ابحث في المقالات" /></label>\n' +
      (cats.length > 1 ? '      <div class="bl-chips" id="blChips"><button type="button" class="bl-chip on" data-c="">الكل</button>' + cats.map(function (c) { return '<button type="button" class="bl-chip" data-c="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') + '</div>\n' : '') +
      '      <div class="bl-grid" id="blGrid">' + (P.map(card).join('') || '<p class="bl-empty">لا توجد مقالات بعد.</p>') + '</div>\n      <p class="bl-empty" id="blNone" hidden>لا توجد نتائج. جرّب كلمة أخرى.</p>\n      <p class="bl-back"><button type="button" class="btn-outline" id="blMore" hidden>عرض المزيد</button></p>\n' +
      '      <p class="bl-back"><a class="btn-outline" href="index.html">العودة إلى الرئيسية</a></p>\n    </main>\n' +
      '    <script>\n' + LISTJS + '    </script>\n    <script src="rating-config.js"></script>\n' + FOOT;
  }

  /* ───── تحديث sitemap.xml: نحذف روابط المدونة القديمة ونضيف الحالية ───── */
  function sitemap(xml, list) {
    xml = String(xml || '').replace(/\s*<url>\s*<loc>[^<]*\/blog[^<]*<\/loc>[\s\S]*?<\/url>/g, '');
    var P = pub(list), add = '';
    function u(loc, d, f, p) { return '\n  <url>\n    <loc>' + loc + '</loc>\n    <lastmod>' + d + '</lastmod>\n    <changefreq>' + f + '</changefreq>\n    <priority>' + p + '</priority>\n  </url>'; }
    if (P.length) {
      add += u(SITE + 'blog.html', P[0].date, 'weekly', '0.8');
      P.forEach(function (a) { add += u(url(a), upd(a) || a.date, 'monthly', '0.7'); });
    }
    return xml.replace('</urlset>', add + '\n</urlset>');
  }

  /* ───── تحقق ───── */
  function slugOk(s) { return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s || ''); }
  function slugify(s) { return String(s || '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, ''); }

  var api = { SITE: SITE, WA: WA, head: head, NAV: NAV, FOOT: FOOT, FOOTER: FOOTER, md: md, esc: esc, articleHtml: articleHtml, indexHtml: indexHtml, sitemap: sitemap, card: card, pub: pub, readMin: readMin, fmtDate: fmtDate, slugOk: slugOk, slugify: slugify };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BlogGen = api;
})(typeof window !== 'undefined' ? window : this);
