/* متجر الـ10 دولار في الصفحة الرئيسية: سطران من أفضل القوالب (BEST)، ثم دليل بالفئات وأقسامها.
   عند اختيار قسم تظهر تحته قوالبه (8 كحد أقصى) مع رابط لبقيتها.
   الأقسام من store-sections.js، والقوالب من store-cards.js (يولّده store-gen.js)، والبطاقة نفسها بطاقة صفحة المتجر.
   تقليب الشرائح عند المرور والتقييم من store-page.js، ولذلك يُحمَّل بعد هذا الملف. */
(function () {
  var S = window.STORE_CARDS || [], G = window.STORE_SECTIONS || [], host = document.getElementById('storeHome'), MAX = 8;
  if (!host || !S.length || !G.length) return;
  /* أثناء الإيقاف المؤقت (STORE_LIVE في store-sections.js) تظهر الحقيبة وحدها */
  var K = window.STORE_KIT;
  if (K) {
    var kd = 'store/' + K.s + '/', kl = 'store/' + K.s + '.html';
    var draw = function () {
      var en = document.documentElement.lang === 'en';
      host.innerHTML = '<div class="kt-one"><a href="' + kl + '"><img loading="lazy" decoding="async" width="1280" height="720" src="' + kd + '0-01.webp" alt="' + K.n + '" /></a><div><h3>' + (en ? 'Write your lesson and present' : 'اكتب درسك واعرض') + '</h3><ul class="st-list">' +
        (en ? ['41 ready layouts inside "New Slide"', '12 math tools that change with the numbers', 'Questions whose answers appear on click', 'Six color sets and a full Arabic guide'] : ['41 تخطيطاً جاهزاً داخل «شريحة جديدة»', '12 أداة رياضية، منها رسوم تتغير حين تغيّر الرقم', 'أسئلة وتمارين يظهر جوابها حين تنقر', 'ستة ألوان متناسقة، ودليل عربي كامل']).map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div><div class="kt-strip">' +
        ['02', '04', '06', '08', '09', '10'].map(function (n) { return '<img loading="lazy" decoding="async" width="1280" height="720" src="' + kd + '0-' + n + '.webp" alt="" />'; }).join('') + '</div></div>';
      var a = document.querySelector('#store .tl-cta a'); if (a) a.href = kl;
    };
    draw();
    new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    return;
  }
  /* أفضل القوالب التي يراها الزائر أولاً: ثمانية (سطران)، اثنان من كل فئة. لتغييرها بدّل الأسماء أو ترتيبها */
  var BEST = ['intilaqa', 'dawwara', 'tharwa', 'asala', 'dukkan', 'madar', 'ofoq', 'wateen'];
  /* الترجمة الإنجليزية للأقسام. القسم الذي لا ترجمة له يظهر باسمه العربي */
  var TR = {
    uni: ['University students'], teach: ['Teachers'], work: ['Business'], more: ['Other fields'],
    grad: ['Graduation and courses', 'For course presentations, graduation projects and thesis defense'],
    research: ['Scientific research', 'From the research plan to results and conferences'],
    games: ['Quizzes and games', 'Team quizzes and review games students run by clicking'],
    lessons: ['Lessons', 'Interactive lessons for science, math and Arabic'],
    training: ['Teacher files and training', 'Portfolios, workshops, courses and individual plans'],
    plans: ['Plans and reports', 'For strategic and operational plans and performance reports'],
    company: ['Companies and investment', 'For company profiles, quotations and investors'],
    staff: ['Staff and policies', 'For onboarding, manuals, safety and cybersecurity'],
    medical: ['Health', 'For clinical cases, awareness and hospital quality'],
    occasions: ['Occasions', 'For Founding Day, Ramadan, Eid and Hajj']
  };
  var EN = function () { return document.documentElement.lang === 'en'; };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
  var of = function (id) { return S.filter(function (t) { return t.h === id; }); };

  /* الفئات بأقسامها غير الفارغة. قوالب الفئة: واحد من كل قسم بالتناوب */
  var groups = G.map(function (g) {
    var s = g.s.map(function (x) { return { id: x.id, n: x.n, d: x.d, all: of(x.id), to: x.id }; }).filter(function (x) { return x.all.length; });
    var mix = [], i, big = Math.max.apply(null, [0].concat(s.map(function (x) { return x.all.length; })));
    for (i = 0; i < big; i++) s.forEach(function (x) { if (x.all[i]) mix.push(x.all[i]); });
    return { id: g.t || 'more', n: g.n, d: '', all: mix, to: g.t, s: s };
  }).filter(function (g) { return g.s.length; });
  var by = {}; groups.forEach(function (g) { by[g.id] = g; g.g = g; g.s.forEach(function (x) { by[x.id] = x; x.g = g; }); });
  var name = function (x) { return EN() && TR[x.id] ? TR[x.id][0] : x.n; };
  var about = function (x) {
    return EN() && TR[x.id] ? TR[x.id][1] || '' : x.d;
  };

  function card(t) {
    return '<a class="st-card" dir="rtl" lang="ar" href="store/' + t.s + '.html" data-s="' + t.s + '">' +
      '<span class="st-ci"><img loading="lazy" decoding="async" width="640" height="360" src="store/' + t.s + '/card.webp" alt="' + esc(t.t) + '" /><span class="st-dots" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span></span>' +
      '<span class="st-ct"><b>' + esc(t.c) + '</b><span>' + esc(t.n) + ' · ' + t.l + ' شريحة</span><span class="st-rt" data-k="t_store_' + t.s + '"></span></span>' +
      '<span class="st-cs"><span class="st-cp" dir="ltr">$' + t.p + '</span><span class="st-pal" title="' + t.k.length + ' ألوان جاهزة">' + t.k.map(function (c) { return '<i style="background:#' + c + '"></i>'; }).join('') + '</span></span></a>';
  }
  var best = BEST.map(function (s) { return S.filter(function (t) { return t.s === s; })[0]; }).filter(Boolean);
  host.innerHTML = '<div class="sh-grid sh-best">' + best.map(card).join('') + '</div>' +
    '<h3 class="sh-ask" id="shAsk"></h3><div class="sh-dir" id="shDir" role="group" aria-labelledby="shAsk">' + groups.map(function (g) {
    return '<div class="sh-g"><button type="button" class="sh-h" data-t="' + g.id + '" aria-controls="shGrid"></button><div class="sh-l">' + g.s.map(function (x) {
      return '<button type="button" class="sh-i" data-t="' + x.id + '" aria-controls="shGrid"><span></span><small>' + x.all.length + '</small></button>';
    }).join('') + '</div></div>';
  }).join('') + '</div>' +
    '<div id="shRes" hidden><div class="sh-top"><div aria-live="polite"><h3 id="shT"></h3><p id="shD"></p></div><a class="st-all" id="shAll"></a></div>' +
    '<div class="sh-grid" id="shGrid">' + S.map(card).join('') + '</div></div>';

  var $ = function (i) { return document.getElementById(i); };
  var dir = $('shDir'), grid = $('shGrid'), btns = [].slice.call(dir.querySelectorAll('button')), el = {}, cur;
  [].forEach.call(grid.children, function (c) { el[c.getAttribute('data-s')] = c; });
  function text() {
    var x = by[cur], en = EN();
    $('shAsk').textContent = en ? 'Find templates for your field' : 'اختر مجالك لترى قوالبه';
    btns.forEach(function (b) { (b.querySelector('span') || b).textContent = name(by[b.getAttribute('data-t')]); });
    if (!x) return;
    $('shT').textContent = name(x); $('shD').textContent = about(x);
    $('shAll').textContent = en ? 'See all in the store' : 'عرض الكل في المتجر';
    $('shAll').href = 'store.html' + (x.to ? '#' + x.to : '');
  }
  function pick(id) {
    cur = id;
    var show = by[id].all.slice(0, MAX), g = by[id].g;
    [].forEach.call(grid.children, function (c) { c.hidden = true; });
    show.slice().reverse().forEach(function (t) { var c = el[t.s]; c.hidden = false; grid.insertBefore(c, grid.firstChild); });
    grid.scrollLeft = 0;
    btns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-t') === id ? 'true' : 'false'); });
    [].forEach.call(dir.children, function (d, i) { d.classList.toggle('on', groups[i] === g); });
    $('shRes').hidden = false;
    text();
  }
  /* إن كانت القوالب المختارة أسفل الشاشة نرفع الدليل إلى أعلاها لتظهر مع الدليل */
  function reveal() {
    if ($('shRes').getBoundingClientRect().top < innerHeight * 0.55) return;
    var n = document.querySelector('nav'), y = $('shAsk').getBoundingClientRect().top + pageYOffset - (n ? n.offsetHeight : 0) - 16;
    window.scrollTo({ top: y, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  dir.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    pick(b.getAttribute('data-t')); reveal();
    if (window.mrTrack) window.mrTrack('store_section_click', { section: cur, link_location: 'home_store' });
  });
  text();
  new MutationObserver(text).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
