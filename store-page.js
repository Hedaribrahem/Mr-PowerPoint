/* صفحة المتجر: البحث والتصفية */
(function () {
  var grid = document.getElementById('stGrid'); if (!grid) return;
  var q = document.getElementById('stQ'), chips = [].slice.call(document.getElementById('stChips').children), none = document.getElementById('stNone');
  var cards = [].slice.call(grid.children), tag = '';
  function norm(s) { return s.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي'); }
  cards.forEach(function (c) { c._q = norm(c.getAttribute('data-q')); c._t = c.getAttribute('data-tags').split(' '); });
  function run() {
    var ws = norm(q.value).split(/\s+/).filter(Boolean), n = 0;
    cards.forEach(function (c) {
      var ok = (!tag || c._t.indexOf(tag) > -1) && ws.every(function (w) { return c._q.indexOf(w) > -1; });
      c.hidden = !ok; if (ok) n++;
    });
    none.hidden = n > 0;
    chips.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-t') === tag ? 'true' : 'false'); });
  }
  function hash() { try { history.replaceState(null, '', tag ? '#' + tag : location.pathname + location.search); } catch (e) {} }
  q.addEventListener('input', run);
  chips.forEach(function (b) { b.addEventListener('click', function () { tag = b.getAttribute('data-t'); hash(); run(); }); });
  var h = location.hash.slice(1); if (chips.some(function (b) { return b.getAttribute('data-t') === h; })) tag = h;
  run();
})();

/* صفحة القالب: معرض الشرائح، تجربة الألوان، زر الشراء */
(function () {
  var main = document.querySelector('.st'); if (!main) return;
  var $ = function (i) { return document.getElementById(i); };
  var dir = main.getAttribute('data-dir'), rail = $('stRail'), big = $('stMain'), no = $('stNo');
  var ths = [].slice.call(rail.children), cols = [].slice.call($('stColors').children), cur = 0, col = 0;
  function src(c, i) { return dir + c + '-' + (i < 9 ? '0' : '') + (i + 1) + '.webp'; }

  function pick(i) {
    cur = (i + ths.length) % ths.length;
    ths.forEach(function (b, k) {
      b.classList.toggle('on', k === cur);
      if (k === cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
    big.src = src(col, cur);
    no.textContent = 'الصورة ' + (cur + 1);
    var a = rail.getBoundingClientRect(), b = ths[cur].getBoundingClientRect();
    rail.scrollBy((b.left + b.width / 2) - (a.left + a.width / 2), (b.top + b.height / 2) - (a.top + a.height / 2));
  }
  function color(c) {
    col = c;
    cols.forEach(function (b, k) { b.setAttribute('aria-pressed', k === c ? 'true' : 'false'); });
    ths.forEach(function (b, k) { b.querySelector('img').src = src(c, k); });
    big.src = src(c, cur);
  }

  rail.addEventListener('click', function (e) { var b = e.target.closest('.pw-th'); if (b) pick(ths.indexOf(b)); });
  rail.addEventListener('keydown', function (e) {
    var d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (!d) return;
    e.preventDefault(); pick(cur + d); ths[cur].focus({ preventScroll: true });
  });
  cols.forEach(function (b, k) {
    b.addEventListener('click', function () { color(k); });
    b.addEventListener('pointerenter', function () { new Image().src = src(k, cur); });
  });
  var sx = null, st = big.parentNode;
  st.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  st.addEventListener('touchend', function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 50) pick(cur + (dx > 0 ? 1 : -1));
  }, { passive: true });

  /* التقييم والتعليقات: المفتاح نفسه المستعمل في بطاقات الرئيسية */
  var key = 't_store_' + main.getAttribute('data-dir').split('/')[1], nm = main.querySelector('.st-name').textContent;
  if (window.MrRating) MrRating.mount($('stRt'), key);
  if (window.MrComments) MrComments.mount($('stCm'), key, { ar: 'تعليقات على ' + nm, en: 'Comments on ' + nm });

  /* تشغيل فيديو يوقف الآخر */
  var vs = [].slice.call(main.querySelectorAll('video'));
  vs.forEach(function (v) { v.addEventListener('play', function () { vs.forEach(function (o) { if (o !== v) o.pause(); }); }); });

  /* قبل ربط بيكاليكا: الزر يفتح رسالة «انتظرونا قريباً جداً» */
  var soon = $('stSoon');
  if (soon) soon.addEventListener('click', function (e) { if (e.target === soon) soon.close(); });
  [].forEach.call(main.querySelectorAll('.st-buy[href="#buy"]'), function (b) {
    b.addEventListener('click', function (e) { e.preventDefault(); if (window.mrTrack) window.mrTrack('store_buy_click', { template_name: nm, link_location: 'store_page' }); if (soon.showModal) soon.showModal(); else soon.setAttribute('open', ''); });
  });

  /* شريط الشراء في الجوال: يظهر عندما يختفي الزر الأساسي */
  if (window.IntersectionObserver) new IntersectionObserver(function (es) { $('stBar').classList.toggle('on', !es[0].isIntersecting); }).observe($('stBuy'));
})();
