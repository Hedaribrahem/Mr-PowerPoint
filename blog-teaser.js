/* الصفحة الرئيسية: يضيف رابط "المدونة" إلى القائمة، ويبني صفاً بآخر 9 مقالات قبل قسم الاشتراك، يسحبه الزائر يميناً ويساراً.
   يقرأ من blog-data.js (تُديره لوحة التحكم). */
(function () {
  var list = (window.BLOG || []).filter(function (a) { return !a.draft; }).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
  if (!list.length) return;
  var EN = function () { return document.documentElement.lang === 'en'; };
  var L = { ar: { nav: 'المدونة', label: 'المدونة', title: 'أحدث المقالات', sub: 'نصائح عملية لتصميم عروض تقديمية أوضح وأقوى.', all: 'كل المقالات', min: 'د قراءة' },
            en: { nav: 'Blog', label: 'Blog', title: 'Latest articles', sub: 'Practical tips for clearer, stronger presentations (articles are in Arabic).', all: 'All articles', min: 'min read' } };
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function hue(s) { var h = 0; String(s || '').split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) % 360; }); return h; }
  function mins(a) { return Math.max(1, Math.ceil(String(a.body || '').trim().split(/\s+/).length / 180)); }
  function date(d) { var m = String(d).match(/^(\d{4})-(\d\d)-(\d\d)/); return m ? (+m[3]) + ' ' + MONTHS[+m[2] - 1] + ' ' + m[1] : ''; }

  var sec = document.getElementById('blog');
  if (!sec) {
    sec = document.createElement('section'); sec.id = 'blog';
    var at = document.getElementById('subscribe') || document.getElementById('cta');
    if (!at || !at.parentNode) return;
    at.parentNode.insertBefore(sec, at);
  }
  var links = [];
  [].forEach.call(document.querySelectorAll('.nav-links, #mobileMenu ul'), function (ul) {
    var li = document.createElement('li'), a = document.createElement('a'); a.href = 'blog.html';
    if (ul.closest('#mobileMenu')) a.setAttribute('onclick', 'closeMobileMenu()');
    li.appendChild(a); ul.appendChild(li); links.push(a);
  });
  function build() {
    var s = L[EN() ? 'en' : 'ar'];
    links.forEach(function (a) { a.textContent = s.nav; });
    sec.innerHTML = '<div class="section-header"><div><div class="section-label">' + s.label + '</div><h2 class="section-title">' + s.title + '</h2><p class="section-subtitle">' + s.sub + '</p></div><a class="btn-outline bl-all" href="blog.html">' + s.all + '</a></div>' +
      '<div class="bl-grid bl-row">' + list.slice(0, 9).map(function (a) {
        return '<a class="bl-card" draggable="false" href="blog/' + esc(a.slug) + '.html"><span class="bl-cov" style="--h:' + hue(a.cat) + '"><span>' + esc(a.cat) + '</span></span><span class="bl-cb"><b class="bl-ct">' + esc(a.title) + '</b><span class="bl-cd">' + esc(a.desc) + '</span><span class="bl-cm">' + esc(date(a.date)) + ' · ' + mins(a) + ' ' + s.min + '</span></span></a>';
      }).join('') + '</div>';
    drag(sec.querySelector('.bl-row'));
  }
  /* السحب بالماوس مع انزلاق خفيف بعد الإفلات. اللمس ولوحة اللمس يستخدمان التمرير الأصلي للمتصفح */
  function drag(row) {
    var down = false, moved = false, x0 = 0, s0 = 0, lx = 0, lt = 0, v = 0, raf = 0;
    row.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button) return;
      cancelAnimationFrame(raf); down = true; moved = false; v = 0;
      x0 = lx = e.clientX; lt = e.timeStamp; s0 = row.scrollLeft;
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      if (!row.isConnected || !(e.buttons & 1)) { end(); return; }
      if (!moved && Math.abs(e.clientX - x0) < 6) return;
      moved = true; row.classList.add('drag');
      row.scrollLeft = s0 - (e.clientX - x0);
      var dt = e.timeStamp - lt;
      if (dt > 0) { v = (e.clientX - lx) / dt * 16; lx = e.clientX; lt = e.timeStamp; }
    });
    function end(e) {
      if (!down) return;
      down = false;
      if (e && e.timeStamp - lt > 80) v = 0; // توقف قبل الإفلات
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) v = 0;
      v = Math.max(-20, Math.min(20, v)); // أقصى انزلاق نحو بطاقة واحدة
      (function glide() {
        if (Math.abs(v) < 0.5) { row.classList.remove('drag'); return; }
        var p = row.scrollLeft; row.scrollLeft -= v; v = row.scrollLeft === p ? 0 : v * 0.94; raf = requestAnimationFrame(glide);
      })();
    }
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    row.addEventListener('dragstart', function (e) { e.preventDefault(); });
    row.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true); // السحب لا يفتح المقال
  }
  build();
  new MutationObserver(build).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
