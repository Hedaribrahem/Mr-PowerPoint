/* صفحة القالب المستقلة (template/اسم.html): معرض المعاينات، التقييم، العدّاد، التعليقات، نافذة التحميل، المشاركة، وتبديل اللغة. */
(function () {
  var main = document.querySelector('.tp-main'); if (!main) return;
  var name = main.getAttribute('data-name');
  var EN = function () { return document.documentElement.lang === 'en'; };

  /* نافذة المعاينة: المصغّرات بجانب الشريحة */
  var mainImg = document.getElementById('tpMain'), th = document.getElementById('tpThumbs'), no = document.getElementById('tpNo'), cur = 0;
  function pick(i) {
    if (th) {
      cur = (i + th.children.length) % th.children.length;
      [].forEach.call(th.children, function (x, k) {
        x.classList.toggle('on', k === cur);
        if (k === cur) { x.setAttribute('aria-current', 'true'); mainImg.src = x.getAttribute('data-src'); } else x.removeAttribute('aria-current');
        x.setAttribute('aria-label', (EN() ? 'Slide ' : 'الشريحة ') + (k + 1));
      });
      var a = th.getBoundingClientRect(), b = th.children[cur].getBoundingClientRect();
      th.scrollBy((b.left + b.width / 2) - (a.left + a.width / 2), (b.top + b.height / 2) - (a.top + a.height / 2));
    }
    var n = th ? th.children.length : 1;
    if (no) no.textContent = EN() ? 'Slide ' + (cur + 1) + ' of ' + n : 'الشريحة ' + (cur + 1) + ' من ' + n;
  }
  if (th && mainImg) {
    th.addEventListener('click', function (e) { var b = e.target.closest('.pw-th'); if (b) pick([].indexOf.call(th.children, b)); });
    th.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (!d) return;
      e.preventDefault(); pick(cur + d); th.children[cur].focus({ preventScroll: true });
    });
    var sx = null, st = mainImg.parentNode;
    st.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    st.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50) pick(cur + ((dx > 0) === (document.documentElement.dir === 'rtl') ? 1 : -1));
    }, { passive: true });
  }
  pick(0);

  /* التقييم والعدّاد والتعليقات */
  if (window.MrRating) MrRating.mount(document.getElementById('tpRt'), 't_' + name);
  if (window.MrCount) MrCount.mount(document.getElementById('tpCt'), 't_' + name, 'd');
  function cm() { if (window.MrComments) MrComments.mount(document.getElementById('tpCm'), 't_' + name, { ar: 'تعليقات على ' + name, en: 'Comments on ' + name }); }
  cm();

  /* نافذة التحميل (مؤقت + تقييم + تعليق) */
  function open(a, nm) {
    if (window.MrDl && a.href) { MrDl.open(nm, a.href, 'template_page'); return true; }
    return false;
  }
  var dl = document.getElementById('tpDl');
  if (dl) dl.addEventListener('click', function (e) { if (open(dl, name)) e.preventDefault(); });
  [].forEach.call(document.querySelectorAll('.tp-gift'), function (g) {
    g.addEventListener('click', function (e) { if (open(g, g.getAttribute('data-name'))) e.preventDefault(); });
  });

  /* نسخ الرابط */
  var cp = document.getElementById('tpCopy');
  if (cp) cp.addEventListener('click', function () {
    var u = location.href.split('#')[0].split('?')[0], t = cp.textContent;
    var done = function () { cp.textContent = EN() ? 'Copied ✓' : 'تم النسخ ✓'; setTimeout(function () { cp.textContent = t; }, 1600); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(done, function () {}); else done();
  });
  if (window.mrTrack) mrTrack('template_page_view', { template_name: name });

  /* اللغة: النص العربي ثابت في الصفحة (للأرشفة)، والإنجليزي في data-en */
  var els = [].slice.call(main.querySelectorAll('[data-en]'));
  els.forEach(function (e) { e._ar = e.textContent; });
  function lang() { els.forEach(function (e) { var v = EN() ? e.getAttribute('data-en') : e._ar; if (v) e.textContent = v; }); }
  lang();
  new MutationObserver(function () { lang(); cm(); pick(cur); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
