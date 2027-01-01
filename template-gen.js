/* مولّد صفحات القوالب. تستخدمه لوحة التحكم عند حفظ القوالب لتوليد:
   - template/اسم_القالب.html لكل قالب (صفحة ثابتة يفهرسها Google: عنوان ووصف وصورة ومعاينات وتقييم وتعليقات وقوالب مشابهة)
   - تحديث sitemap.xml
   القوالب الهدية (bonus:true) لا تُنشأ لها صفحة، وتظهر داخل صفحة القالب الأصلي (الذي يبدأ اسمها باسمه). */
(function (root) {
  var B = root.BlogGen || (typeof require !== 'undefined' ? require('./blog-gen.js') : null);
  var SITE = B.SITE, esc = B.esc;
  var YT = 'https://www.youtube.com/@Mr.PowerPoint.O';
  /* يضبطهما scripts/build-pages.js قبل التوليد: شرح القوالب (template-info.js)، وعناوين المقالات، وفيديوهات الدروس */
  var X = { info: {}, posts: {}, videos: {}, hide: [], groups: [] };
  function inf(t) { return X.info[num(t)] || null; }

  function hidden(t) { return X.hide.indexOf(num(t)) > -1; }

  function slug(t) { return String(t.name).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }
  function url(t) { return SITE + 'template/' + slug(t) + '.html'; }
  function num(t) { return (String(t.name).match(/\d+/) || [''])[0]; }
  function ip(p) { return encodeURI(String(p)).replace(/'/g, '%27'); }
  function mains(list) { return (list || []).filter(function (t) { return !t.bonus; }); }
  function gifts(list, t) { return (list || []).filter(function (g) { return g.bonus && String(g.name).indexOf(t.name + ' ') === 0; }); }

  var KIND = {
    'إنفوغرافيك': ['قالب إنفوغرافيك PowerPoint جاهز يحوّل أرقامك ومعلوماتك إلى مخطط بصري واضح وجذاب. تعدّل النصوص والألوان والأرقام مباشرة داخل PowerPoint دون الحاجة إلى برامج تصميم إضافية.',
      'Ready PowerPoint infographic template that turns your numbers and information into a clear, attractive visual. Edit text, colors and figures directly in PowerPoint.'],
    'برزنتيشن كتاب': ['قالب عرض تقديمي بتصميم كتاب يناسب تلخيص الكتب والمحاضرات والتقارير الدراسية. تصميمه منظّم وسهل التعديل، وتستبدل محتواه بمحتواك خلال دقائق.',
      'A book-style presentation template suited to book summaries, lectures and study reports. Well organised and easy to edit; replace the content with yours in minutes.'],
    'برزنتيشن استعراض صور': ['قالب عرض تقديمي مخصص لاستعراض الصور والمعارض والألبومات بتصميم أنيق يُبرز الصورة. يناسب عروض المشاريع والرحلات والمنتجات.',
      'A presentation template built to showcase photos, galleries and albums with an elegant look that lets the picture lead. Great for projects, trips and products.'],
    'عرض جمالي': ['قالب عرض جمالي بتصميم عصري وألوان متناسقة يمنح عرضك مظهراً راقياً، ويصلح لعروض التعريف بالأفكار والمشاريع والأنشطة.',
      'A modern aesthetic template with harmonious colors that gives your presentation a polished look. Suitable for introducing ideas, projects and activities.'],
    'عرض متسلسل': ['قالب عرض متسلسل ينقل المشاهد من نقطة إلى أخرى بسلاسة، مناسب لشرح الخطوات والمراحل وتسلسل الأفكار.',
      'A sequential template that guides viewers smoothly from one point to the next, ideal for explaining steps, stages and a flow of ideas.'],
    'تايم لاين': ['قالب تايم لاين جاهز لعرض الأحداث والمراحل والخطط الزمنية بشكل مرتب وواضح، ويناسب عروض المشاريع والسيرة الذاتية والتاريخ.',
      'A ready timeline template for presenting events, stages and schedules clearly. Works for project plans, résumés and history.'],
    'عرض 3D': ['قالب عرض ثلاثي الأبعاد يضيف عمقاً وحركة لعرضك التقديمي ويجعله أكثر لفتاً للانتباه، ويعمل داخل PowerPoint مباشرة.',
      'A 3D-style template that adds depth and motion to your presentation and makes it stand out. Works directly inside PowerPoint.']
  };
  function short(s) { return s && s.length < 40 ? s : ''; }
  function kind(t) { return KIND[t.d] || ['قالب عرض تقديمي احترافي بتصميم عصري وقابل للتعديل بالكامل داخل PowerPoint.', 'A modern, fully editable professional PowerPoint presentation template.']; }

  function titleOf(t) { var o = inf(t); if (o) return o.t + ' (مجاني) | Mr PowerPoint'; return 'قالب PowerPoint جاهز: ' + (t.d || 'عرض تقديمي') + ' (' + t.name + ') | Mr PowerPoint'; }
  function h1Of(t) { var o = inf(t); return o ? o.t : 'قالب PowerPoint جاهز: ' + (t.d || t.name) + ' (' + t.name + ')'; }
  function list(a, tag) { return '<' + (tag || 'ul') + '>' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</' + (tag || 'ul') + '>'; }
  /* الشرح الخاص بالقالب. عربي فقط، ويختفي في العرض الإنجليزي */
  function infoHtml(t) {
    var o = inf(t); if (!o) return '';
    var v = X.videos[num(t)], posts = (o.a || []).filter(function (s) { return X.posts[s]; });
    return '        <section class="tp-info" lang="ar" dir="rtl">\n' +
      '          <dl class="ti-facts"><div><dt>الشرائح</dt><dd>' + esc(o.f[0]) + '</dd></div><div><dt>الخط</dt><dd>' + esc(o.f[1]) + '</dd></div><div><dt>الحركة</dt><dd>' + esc(o.f[2]) + '</dd></div><div><dt>المقاس</dt><dd>عريض 16:9</dd></div></dl>\n' +
      '          <div class="ti-g">\n' +
      '            <div><h2>ماذا في الملف؟</h2>' + o.in.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>\n' +
      '            <div><h2>متى يناسبك؟</h2>' + list(o.use) + '</div>\n' +
      '            <div class="ti-ex"><h2>مثال: ' + esc(o.ex[0]) + '</h2>' + list(o.ex[1]) + '</div>\n' +
      '            <div><h2>كيف تعدّله؟</h2>' + list(o.how, 'ol') + (v ? '<p><a href="https://www.youtube.com/watch?v=' + esc(v) + '" target="_blank" rel="noopener">شاهد كيف صُمم هذا القالب</a></p>' : '') + '</div>\n' +
      '            <div><h2>انتبه قبل العرض</h2>' + list(o.w) + '</div>\n' +
      '            <div class="ti-q"><h2>أسئلة عن هذا القالب</h2>' + o.q.map(function (q) { return '<h3>' + esc(q[0]) + '</h3><p>' + esc(q[1]) + '</p>'; }).join('') + '</div>\n' +
      '          </div>\n' +
      (posts.length ? '          <div class="ti-a"><h2>مقالات تساعدك في هذا العرض</h2><ul>' + posts.map(function (s) { return '<li><a href="blog/' + s + '.html">' + esc(X.posts[s]) + '</a></li>'; }).join('') + '</ul></div>\n' : '') +
      '          <p class="ti-l">القالب مجاني لدراستك وعملك. اقرأ <a href="terms.html">شروط استخدام القوالب</a>.</p>\n        </section>\n';
  }
  function descOf(t) { var o = inf(t); if (o) return o.d + ' حمّله مجاناً.'; return 'حمّل قالب PowerPoint جاهزاً مجاناً: ' + (t.d || 'عرض تقديمي') + ' رقم ' + num(t) + '. معاينة الشرائح، تقييمات وتعليقات الزوار، وقابل للتعديل بالكامل.'; }

  function relCard(t) {
    return '<a class="tp-rc" href="template/' + slug(t) + '.html"><span class="tp-rci"><img loading="lazy" decoding="async" src="' + esc(ip(t.img)) + '" alt="' + esc(h1Of(t)) + '" /></span>' +
      '<b' + (inf(t) ? ' data-en="' + esc(inf(t).te) + '"' : '') + '>' + esc(inf(t) ? inf(t).t : t.name) + '</b><span>' + esc(inf(t) ? t.name : t.d || '') + '</span></a>';
  }

  function pageHtml(t, list) {
    var all = mains(list), u = url(t), ds = kind(t), g = gifts(list, t);
    var same = all.filter(function (x) { return x !== t && x.d === t.d; });
    var rel = same.slice(0, 4);
    if (rel.length < 4) all.forEach(function (x) { if (rel.length < 4 && x !== t && rel.indexOf(x) < 0) rel.push(x); });
    var thumbs = [t.img].concat(t.imgs || []).filter(function (p, i, a) { return a.indexOf(p) === i; });
    var alt = h1Of(t), o = inf(t), lead = o ? o.d : t.p || ds[0], leadEn = o ? o.de : t.pe || ds[1];
    var image = SITE + ip(t.img);
    var ld = { '@context': 'https://schema.org', '@graph': [
      { '@type': 'CreativeWork', '@id': u + '#template', url: u, name: h1Of(t), description: descOf(t), inLanguage: 'ar',
        image: image, genre: t.d || 'PowerPoint template', isAccessibleForFree: true, isPartOf: { '@id': SITE + 'templates.html#page' }, publisher: { '@id': SITE + '#org' } },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: SITE },
        { '@type': 'ListItem', position: 2, name: 'القوالب', item: SITE + 'templates.html' },
        { '@type': 'ListItem', position: 3, name: t.name, item: u } ] }
    ] };
    var shareTx = 'حمّل هذا القالب من Mr PowerPoint: ' + t.name + '\n' + u;
    return B.head({ title: titleOf(t), desc: descOf(t), url: u, type: 'website', ld: ld, base: true, image: image, noindex: hidden(t) }) + B.NAV +
      '    <main class="bl-main tp-main" data-name="' + esc(t.name) + '">\n' +
      '      <div class="bl-crumb" role="navigation" aria-label="مسار التنقل"><a href="index.html" data-en="Home">الرئيسية</a><span>/</span><a href="templates.html" data-en="Templates">القوالب</a><span>/</span><span>' + esc(t.name) + '</span></div>\n' +
      '      <article class="tp">\n' +
      '        <header class="bl-head"><span class="bl-tag" data-en="' + esc(short(t.e) || 'Presentation') + '">' + esc(short(t.d) || 'عرض تقديمي') + '</span><h1 data-en="' + esc(o ? o.te : 'Ready PowerPoint template: ' + (t.e || t.name) + ' (' + t.name + ')') + '">' + esc(h1Of(t)) + '</h1></header>\n' +
      '        <div class="tp-grid">\n' +
      '          <div class="tp-media pw"><div class="pw-bar"><i></i><i></i><i></i><span class="pw-file">' + esc(t.name) + '</span></div><div class="pw-body">' +
      (thumbs.length > 1 ? '<div class="pw-rail" id="tpThumbs">' + thumbs.map(function (p, i) {
        return '<button type="button" class="pw-th' + (i ? '"' : ' on" aria-current="true"') + ' data-src="' + esc(ip(p)) + '" aria-label="الشريحة ' + (i + 1) + '"><span>' + (i + 1) + '</span><img loading="lazy" decoding="async" width="1280" height="720" src="' + esc(ip(p)) + '" alt="" /></button>';
      }).join('') + '</div>' : '') +
      '<figure class="pw-stage"><img id="tpMain" src="' + esc(ip(t.img)) + '" alt="' + esc(alt) + '" width="1280" height="720" fetchpriority="high" decoding="async" /></figure></div>' +
      '<div class="pw-foot"><span id="tpNo">الشريحة 1 من ' + thumbs.length + '</span><span dir="ltr">Mr PowerPoint</span></div></div>\n' +
      '          <div class="tp-side">\n' +
      '            <p class="tp-desc" data-en="' + esc(leadEn) + '">' + esc(lead) + '</p>\n' +
      '            <div class="tp-line"><div class="tp-rt" id="tpRt"></div><span class="tp-ct" id="tpCt"></span></div>\n' +
      '            <a class="btn-primary tp-dl" id="tpDl" href="' + esc(t.url) + '" target="_blank" rel="noopener" data-en="Download template">تحميل القالب مجاناً</a>\n' +
      '            <p class="tp-yt"><span data-en="This template is free. Support us by subscribing to the channel.">القالب مجاني، ادعمنا بالاشتراك في القناة</span>' +
      '<a href="' + YT + '?sub_confirmation=1" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15V9l5.8 3z"/></svg><span data-en="Subscribe">اشترك</span></a></p>\n' +
      '            <div class="tp-share"><a class="tp-sh" href="https://wa.me/?text=' + encodeURIComponent(shareTx) + '" target="_blank" rel="noopener" data-en="Share on WhatsApp">مشاركة عبر واتساب</a>' +
      '<button class="tp-sh" type="button" id="tpCopy" data-en="Copy link">نسخ الرابط</button></div>\n' +
      (g.length ? '            <div class="tp-gifts"><b data-en="Free gifts with this template">هدايا مع هذا القالب</b>' + g.map(function (x, i) {
        return '<a href="' + esc(x.url) + '" target="_blank" rel="noopener" class="tp-gift" data-name="' + esc(x.name) + '">' + esc(x.d || 'هدية') + ' ' + (i + 1) + '</a>';
      }).join('') + '</div>\n' : '') +
      '          </div>\n        </div>\n' +
      (o ? infoHtml(t) :
      '        <section class="tp-text"><h2 data-en="About this template">عن هذا القالب</h2><p data-en="' + esc(t.pe || ds[1]) + '">' + esc(t.p || ds[0]) + '</p>' +
      '<h2 data-en="How to use it">كيف تستخدمه؟</h2><ol><li data-en="Press Download, save the ZIP from Google Drive, then extract it.">اضغط «تحميل القالب»، ونزّل الملف المضغوط من Google Drive، ثم استخرجه.</li>' +
      '<li data-en="Open it in PowerPoint and replace the text, colors and images with yours.">افتحه في PowerPoint، واستبدل النصوص والألوان والصور بمحتواك.</li>' +
      '<li data-en="Need a custom design? Message us on WhatsApp.">تحتاج تصميماً خاصاً بهويتك؟ راسلنا على واتساب.</li></ol></section>\n') +
      '        <section class="tp-cm" id="tpCm" aria-label="تعليقات"></section>\n' +
      '      </article>\n' +
      '      <section class="bl-more tp-more"><h2 data-en="Similar templates">قوالب مشابهة</h2><div class="tp-rg">' + rel.map(relCard).join('') + '</div></section>\n' +
      '      <aside class="bl-cta"><h2 data-en="Want a design made for you?">تريد تصميماً خاصاً بك؟</h2><p data-en="Tell us about your project and we will reply with a no-obligation quote.">أخبرنا عن مشروعك وسنرد عليك بعرض سعر بدون التزام.</p>' +
      '<div class="bl-cta-b"><a class="btn-primary" href="index.html#request" data-en="Request via form">اطلب عبر النموذج</a><a class="btn-outline" href="https://wa.me/' + B.WA + '" target="_blank" rel="noopener">WhatsApp</a></div></aside>\n' +
      '      <p class="bl-back"><a class="btn-outline" href="templates.html" data-en="All templates">كل القوالب</a></p>\n    </main>\n' +
      '    <script src="rating-config.js"></script>\n    <script src="rating.js"></script>\n    <script src="rate-prompt.js"></script>\n    <script src="tpl-page.js"></script>\n' + B.FOOT;
  }

  /* ───── sitemap: نحذف روابط /template/ القديمة ونضيف الحالية (ونحافظ على lastmod الموجود لما لم يتغيّر) ───── */
  function sitemap(xml, list, today, dates) {
    xml = String(xml || '');
    var old = {};
    xml.replace(/<url>\s*<loc>([^<]*\/template\/[^<]*)<\/loc>\s*<lastmod>([^<]*)<\/lastmod>/g, function (m, l, d) { old[l] = d; return m; });
    xml = xml.replace(/\s*<url>\s*<loc>[^<]*\/template\/[^<]*<\/loc>[\s\S]*?<\/url>/g, '');
    var add = '';
    mains(list).forEach(function (t) {
      if (hidden(t)) return;
      var u = url(t);
      add += '\n  <url>\n    <loc>' + u + '</loc>\n    <lastmod>' + (old[u] || (dates && dates[u]) || today) + '</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.6</priority>\n  </url>';
    });
    return xml.replace('</urlset>', add + '\n</urlset>');
  }

  /* دليل القوالب في templates.html، ثابت في الصفحة ليقرأه Google، ومنه يأخذ templates.js عنوان كل بطاقة */
  function indexHtml(all) {
    var left = mains(all).slice(), out = '';
    function row(t) {
      var o = inf(t);
      return '<li><a href="template/' + slug(t) + '.html" data-en="' + esc(o ? o.te : t.e || t.name) + '">' + esc(o ? o.t : t.d || t.name) + '</a></li>';
    }
    X.groups.concat([['قوالب أخرى', 'More templates', null]]).forEach(function (g) {
      var L = g[2] ? g[2].map(function (n) { return left.filter(function (t) { return num(t) === n; })[0]; }).filter(Boolean) : left.slice();
      left = left.filter(function (t) { return L.indexOf(t) < 0; });
      if (L.length) out += '<div><h3 data-en="' + esc(g[1]) + '">' + esc(g[0]) + '</h3><ul>' + L.map(row).join('') + '</ul></div>';
    });
    return '<h2 data-en="Pick a template by what you will present">اختر القالب حسب ما ستعرضه</h2><div class="tpl-pick">' + out + '</div>';
  }

  var api = { X: X, indexHtml: indexHtml, slug: slug, url: url, pageHtml: pageHtml, sitemap: sitemap, mains: mains, kind: kind };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TemplateGen = api;
})(typeof window !== 'undefined' ? window : this);
