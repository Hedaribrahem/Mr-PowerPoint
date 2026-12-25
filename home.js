/* الرئيسية الجديدة: نافذة PowerPoint في الواجهة، أحدث القوالب، الأعمال، أسعار الخدمات، وربط الخدمة بنموذج الطلب.
   يُحمَّل بعد main.js (يضيف نصوصه إلى translations). */
(function () {
  var T = window.TEMPLATES || [], META = window.TPL_META || {};
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EN = function () { return document.documentElement.lang === 'en'; };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var slug = function (n) { return String(n).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); };
  var page = function (t) { return 'template/' + slug(t.name) + '.html'; };
  function title(t) {
    var m = META[t.name], num = (t.name.match(/\d+/) || [''])[0];
    if (m) return EN() ? m.e : m.n;
    return ((EN() ? t.e : t.d) || (EN() ? 'Template' : 'قالب')) + ' ' + num;
  }

  Object.assign(translations.ar, {
    v_tpl: 'القوالب', v_srv: 'الخدمات', v_wrk: 'أعمالنا', v_acd: 'الدروس', v_blg: 'المدونة', v_cta: 'اطلب تصميماً',
    v_search: 'ابحث عن قالب', v_h1a: 'عروض PowerPoint', v_h1b: 'تليق بفكرتك',
    v_sub: 'حمّل قالباً جاهزاً مجاناً وعدّله بنفسك، أو اطلب عرضاً نصممه لك من الصفر.',
    v_b1: 'تصفّح القوالب', v_open: 'افتح القالب',
    v_t1: 'أحدث القوالب', v_t2: 'مجانية وقابلة للتعديل بالكامل داخل PowerPoint.', v_all: 'كل القوالب ({templates})',
    v_s1: 'نصمم لك العرض كاملاً', v_s2: 'اختر الخدمة الأقرب لما تحتاجه، وأخبرنا بالتفاصيل.', v_ask: 'اطلب هذه الخدمة',
    v_w1: 'من أعمالنا', v_w2: 'اضغط على أي نموذج لتكبيره.',
    v_r1: 'ماذا قال العملاء', v_r2: 'تقييمات من عملائنا على منصة خمسات.',
    v_a1: 'تعلّم PowerPoint مجاناً', v_a2: '{lessons} درساً عملياً، من الأساسيات إلى الحركات المتقدمة.',
    v_kh: 'تفضّل الطلب والدفع عبر منصة؟', v_khb: 'اطلب من خمسات',
    v_ft: 'قوالب ودروس وتصميم عروض تقديمية.', v_fsite: 'الموقع', v_fhelp: 'المساعدة', v_ffaq: 'الأسئلة الشائعة',
    v_fprv: 'سياسة الخصوصية', v_ftrm: 'شروط الاستخدام', v_fwa: 'راسلنا على واتساب', v_rights: 'جميع الحقوق محفوظة'
  });
  Object.assign(translations.en, {
    v_tpl: 'Templates', v_srv: 'Services', v_wrk: 'Work', v_acd: 'Lessons', v_blg: 'Blog', v_cta: 'Request a design',
    v_search: 'Search templates', v_h1a: 'PowerPoint decks', v_h1b: 'worthy of your idea',
    v_sub: 'Download a free template and edit it yourself, or have us design your presentation from scratch.',
    v_b1: 'Browse templates', v_open: 'Open template',
    v_t1: 'Latest templates', v_t2: 'Free, and fully editable in PowerPoint.', v_all: 'All templates ({templates})',
    v_s1: 'We design the whole deck for you', v_s2: 'Pick the closest service and tell us the details.', v_ask: 'Request this service',
    v_w1: 'Selected work', v_w2: 'Click any sample to enlarge it.',
    v_r1: 'What clients said', v_r2: 'Reviews from our clients on Khamsat.',
    v_a1: 'Learn PowerPoint for free', v_a2: '{lessons} practical lessons, from the basics to advanced motion.',
    v_kh: 'Prefer to order and pay through a platform?', v_khb: 'Order on Khamsat',
    v_ft: 'Templates, lessons and presentation design.', v_fsite: 'Site', v_fhelp: 'Help', v_ffaq: 'FAQ',
    v_fprv: 'Privacy Policy', v_ftrm: 'Terms of Use', v_fwa: 'Message us on WhatsApp', v_rights: 'All rights reserved'
  });

  /* ── نافذة PowerPoint في الواجهة ── */
  var win = $('#ppt'), cur = 0, timer = null, hold = false, seen = true;
  var picks = (window.HERO_TPL || []).map(function (n) { return T.filter(function (t) { return t.name === n; })[0]; }).filter(Boolean);
  if (picks.length < 3) picks = T.filter(function (t) { return !t.bonus; }).slice(-5).reverse();
  var stage = win && $('.ppt-stage', win), rail = win && $('.ppt-rail', win), imgs = [];
  function buildWin() {
    rail.innerHTML = picks.map(function (t, i) {
      return '<button type="button" class="ppt-th" data-i="' + i + '"><span>' + (i + 1) + '</span><img src="' + esc(encodeURI(t.img)) + '" alt="" width="1280" height="720" decoding="async" /></button>';
    }).join('');
    picks.forEach(function (t, i) {
      var im = i ? document.createElement('img') : $('img', stage);
      if (i) { im.alt = ''; im.width = 1280; im.height = 720; im.decoding = 'async'; im.src = encodeURI(t.img); stage.appendChild(im); }
      else if (im.getAttribute('src') !== t.img) im.src = encodeURI(t.img);
      imgs.push(im);
    });
    rail.addEventListener('click', function (e) { var b = e.target.closest('.ppt-th'); if (b) { show(+b.getAttribute('data-i')); start(); } });
    win.addEventListener('mouseenter', function () { hold = true; });
    win.addEventListener('mouseleave', function () { hold = false; });
    win.addEventListener('focusin', function () { hold = true; });
    win.addEventListener('focusout', function () { hold = false; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; }, { threshold: 0.2 }).observe(win);
    show(0); start();
  }
  function show(i) {
    cur = (i + picks.length) % picks.length;
    imgs.forEach(function (im, k) { im.classList.toggle('on', k === cur); });
    [].forEach.call(rail.children, function (b, k) {
      b.classList.toggle('on', k === cur);
      if (k === cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
    words();
  }
  function words() {
    if (!win) return;
    var t = picks[cur];
    stage.href = page(t);
    stage.setAttribute('aria-label', (EN() ? 'Open template: ' : 'افتح القالب: ') + title(t));
    $('.ppt-file', win).textContent = title(t);
    $('.ppt-no', win).textContent = EN() ? 'Slide ' + (cur + 1) + ' of ' + picks.length : 'الشريحة ' + (cur + 1) + ' من ' + picks.length;
    [].forEach.call(rail.children, function (b, k) { b.setAttribute('aria-label', title(picks[k])); });
  }
  function start() {
    clearInterval(timer);
    if (!reduce) timer = setInterval(function () { if (!hold && seen && !document.hidden) show(cur + 1); }, 4200);
  }
  if (win && picks.length) buildWin();

  /* ── أحدث القوالب ── */
  var grid = $('#tplHome'), DL = '<svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2v8M4.5 7 8 10.5 11.5 7M3 13.5h10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function drawTpl() {
    if (!grid) return;
    grid.innerHTML = T.filter(function (t) { return !t.bonus; }).slice(-6).reverse().map(function (t, i) {
      var n = title(t);
      return '<article class="tc"><a class="tc-img" href="' + page(t) + '" tabindex="-1" aria-hidden="true"><img loading="lazy" decoding="async" width="1280" height="720" src="' + esc(encodeURI(t.img)) + '" alt="" /></a>' +
        '<div class="tc-b"><h3><a href="' + page(t) + '">' + esc(n) + '</a></h3>' +
        '<p><span class="tag">' + esc((EN() ? t.e : t.d) || '') + '</span>' + (i === 0 ? '<span class="tag new">' + (EN() ? 'New' : 'جديد') + '</span>' : '') + '<span class="ct-d" data-cd="t_' + esc(t.name) + '"></span></p></div>' +
        '<button type="button" class="tc-dl" data-n="' + esc(t.name) + '" aria-label="' + esc((EN() ? 'Download ' : 'تحميل ') + n) + '">' + DL + '</button></article>';
    }).join('');
    if (window.MrCount) [].forEach.call(grid.querySelectorAll('.ct-d'), function (e) { MrCount.mount(e, e.getAttribute('data-cd'), 'd'); });
  }
  if (grid) grid.addEventListener('click', function (e) {
    var b = e.target.closest('.tc-dl'); if (!b) return;
    var t = T.filter(function (x) { return x.name === b.getAttribute('data-n'); })[0];
    if (t && window.MrDl) MrDl.open(t.name, t.url, 'home_latest'); else if (t) window.open(t.url, '_blank', 'noopener');
  });

  /* ── الأعمال ── */
  var W = window.WORKS || [], wg = $('#wrkHome');
  function drawWork() {
    if (!wg) return;
    wg.innerHTML = W.map(function (w, i) {
      return '<button type="button" class="wc" data-i="' + i + '"><img loading="lazy" decoding="async" width="1200" height="669" src="' + esc(encodeURI(w.img)) + '" alt="" /><b>' + esc(EN() ? w.en : w.ar) + '</b><span>' + esc((EN() ? w.e : w.d) || '') + '</span></button>';
    }).join('');
  }
  if (wg) wg.addEventListener('click', function (e) {
    var b = e.target.closest('.wc'); if (!b || !window.openImagePreview) return;
    openImagePreview(W.map(function (w) { return { name: EN() ? w.en : w.ar, img: w.img, desc: (EN() ? w.e : w.d) || '' }; }), +b.getAttribute('data-i'));
  });

  /* ── أسعار الخدمات من pricing-data.js ── */
  function drawPrice() {
    var P = window.PRICING || {}, map = {};
    if (P.show) (P.items || []).forEach(function (x) { map[x.id] = x; });
    [].forEach.call(document.querySelectorAll('[data-price]'), function (el) {
      var x = map[el.getAttribute('data-price')], v = x && ((EN() && x.pe) || x.p);
      el.textContent = v ? String(v).replace(/(\d)([؀-ۿ])/g, '$1 $2') : '';
    });
    var n = $('#svcNote'); if (n) n.textContent = P.show ? ((EN() && P.noteE) || P.note || '') : '';
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-svc]'); if (!a) return;
    document.dispatchEvent(new CustomEvent('mr-pick-service', { detail: a.getAttribute('data-svc') }));
  });

  /* زر واتساب يختفي أثناء ظهور نموذج الطلب كي لا يغطي زر الإرسال */
  var fab = $('.wafab'), rq = $('#request');
  if (fab && rq && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { fab.classList.toggle('off', es[0].isIntersecting); }).observe(rq);

  function all() { words(); drawTpl(); drawWork(); drawPrice(); }
  all();
  new MutationObserver(all).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
