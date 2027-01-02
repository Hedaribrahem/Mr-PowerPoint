(function () {
  var hero = document.getElementById('home');
  if (!hero) return;
  var slides = [].slice.call(hero.querySelectorAll('.hx-slide'));
  var bars = [].slice.call(hero.querySelectorAll('.hx-bar'));
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var desktop = window.matchMedia('(min-width: 769px)').matches;
  // صور الشرائح من site-data.js (تُدار من لوحة التحكم).
  // الشريحة الأولى تُحمَّل فوراً، وكل شريحة بعدها قبل دورها بشريحة، لتسريع أول ظهور.
  var cfg = window.SITE && window.SITE.hero;
  var pending = {}, loaded = false;
  function ensure(k) { var p = pending[k]; if (p) { if (p.wall) wall(p.wall); else p.im.src = p.src; delete pending[k]; } }
  // خلفيات الشرائح: جدران من الصور المصغّرة، ولكل شريحة محتواها وحركتها (التصميم في simple.css: .hx-wall)
  // covers = نماذج من تصاميمنا (image/wall)، مائلة | store = شرائحها، صفوف متعاكسة | free = القوالب المجانية، أعمدة | lessons = الدروس، سطح يبتعد
  function wall(el) {
    var kind = el.getAttribute('data-wall'), S = window.STORE_CARDS || [], src, i;
    if (kind === 'free') src = (window.TEMPLATES || []).filter(function (t) { return !t.bonus; }).reverse().map(function (t) { return ['templates/wall/' + encodeURIComponent(t.name) + '.webp', t.img]; });
    else if (kind === 'course') for (src = [], i = 1; i <= 12; i++) src.push(['image/course/lesson-' + (i < 10 ? '0' : '') + i + '.webp']);
    else if (kind === 'lessons') src = (window.LESSONS || []).slice().reverse().map(function (l) { return ['https://i.ytimg.com/vi/' + l.id + '/mqdefault.jpg']; });
    else if (window.STORE_KIT) for (src = [], i = 2; i <= 54; i++) src.push(['store/' + window.STORE_KIT.s + '/s-' + (i < 10 ? '0' : '') + i + '.webp']);
    else if (kind === 'covers') for (src = [], i = 1; i <= 14; i++) src.push(['image/wall/' + (i < 10 ? '0' : '') + i + '.webp']);
    else src = S.map(function (t) { return ['store/' + t.s + '/wall.webp']; });
    if (!src.length) return;
    var L = kind === 'store' ? 5 : 6, per = kind === 'store' ? Math.ceil(src.length / L) : 6, step = kind === 'covers' || kind === 'course' ? 5 : per;
    for (var r = 0; r < L; r++) {
      var d = document.createElement('div'); d.className = 'hx-wr' + (r % 2 ? ' l' : '');
      for (i = 0; i < per * 2; i++) {
        var s = src[(r * step + i % per) % src.length], im = document.createElement('img');
        im.alt = ''; im.width = 320; im.height = 180; im.decoding = 'async'; im.draggable = false;
        // قالب جديد بلا صورة مصغّرة: نستخدم صورته الأصلية
        (function (im, alt) { im.onerror = function () { im.onerror = null; if (alt) im.src = encodeURI(alt); else im.style.visibility = 'hidden'; }; })(im, s[1]);
        im.src = s[0]; d.appendChild(im);
      }
      el.appendChild(d);
    }
  }
  var n = -1; // ترتيب الصورة في site-data.js، لأي شريحة بلا جدار (شريحة المتجر لا صورة لها هناك)
  slides.forEach(function (s, k) {
    var bg = s.querySelector('.hx-bg'), wl = s.querySelector('.hx-wall');
    if (wl) { if (wl.getAttribute('data-wall') !== 'store') n++; pending[k] = { wall: wl }; return; }
    var c = cfg && cfg[++n];
    if (!bg) return;
    var im = bg.querySelector('img');
    var src = c && c.img ? encodeURI(c.img) : (im && im.getAttribute('data-src')) || '';
    if (!src) return;
    if (!im) { im = document.createElement('img'); im.alt = ''; im.decoding = 'async'; im.onerror = function () { im.remove(); }; bg.appendChild(im); }
    if (k === 0) { if (im.getAttribute('src') !== (c && c.img) && im.getAttribute('src') !== src) im.src = src; }
    else { im.removeAttribute('src'); pending[k] = { im: im, src: src }; }
  });
  window.addEventListener('load', function () { setTimeout(function () { loaded = true; ensure((cur + 1) % slides.length); /* والباقي قبل دوره بشريحة */ }, 1500); });
  var cur = 0, zin = true, started = false; // الشريحة الأولى تبدأ بتقريب
  var isRTL = function () { return document.documentElement.dir === 'rtl'; };

  function labels() {
    var en = document.documentElement.lang === 'en';
    hero.querySelector('.hx-prev').setAttribute('aria-label', en ? 'Previous' : 'السابق');
    hero.querySelector('.hx-next').setAttribute('aria-label', en ? 'Next' : 'التالي');
    hero.querySelector('.hx-scroll').setAttribute('aria-label', en ? 'Scroll down' : 'مرّر للأسفل');
  }
  labels();
  new MutationObserver(labels).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  function go(i) {
    var prev = cur;
    cur = (i + slides.length) % slides.length;
    ensure(cur); if (loaded) ensure((cur + 1) % slides.length);
    if (prev !== cur) {
      var old = slides[prev];
      old.classList.add('leave');               // تبقى حركتها مستمرة أثناء التلاشي
      setTimeout(function () { old.classList.remove('leave'); }, 1300);
      zin = !zin;                               // تقريب ثم تبعيد بالتناوب: بداية كل شريحة = نهاية السابقة
      slides[cur].setAttribute('data-z', zin ? 'in' : 'out');
    }
    slides.forEach(function (s, k) { s.classList.toggle('active', k === cur); s.setAttribute('aria-hidden', k === cur ? 'false' : 'true'); });
    bars.forEach(function (b, k) {
      b.classList.remove('on', 'done');
      b.removeAttribute('aria-current');
      if (k < cur) b.classList.add('done');
      if (k === cur) { if (started) void b.offsetWidth; b.classList.add(reduce ? 'done' : 'on'); b.setAttribute('aria-current', 'true'); }
    });
  }

  bars.forEach(function (b, k) {
    b.addEventListener('click', function () { go(k); });
    b.querySelector('i').addEventListener('animationend', function () { if (k === cur) go(cur + 1); });
  });
  hero.querySelector('.hx-prev').addEventListener('click', function () { go(cur - 1); });
  hero.querySelector('.hx-next').addEventListener('click', function () { go(cur + 1); });

  var holds = { hover: false, view: false, tab: false };
  function sync() { hero.classList.toggle('off', holds.view || holds.tab); hero.classList.toggle('paused', holds.hover || holds.view || holds.tab); }
  if (desktop) {
    // الواجهة تملأ الشاشة، فلا نوقف التقليب إلا والماوس على زر الشريحة أو أدوات التنقل
    [].forEach.call(hero.querySelectorAll('.hx-actions a, .hx-ctrl'), function (e) {
      e.addEventListener('mouseenter', function () { holds.hover = true; sync(); });
      e.addEventListener('mouseleave', function () { holds.hover = false; sync(); });
    });
  }
  new IntersectionObserver(function (es) { holds.view = !es[0].isIntersecting; sync(); }, { threshold: 0.3 }).observe(hero);
  document.addEventListener('visibilitychange', function () { holds.tab = document.hidden; sync(); });

  var tx = null;
  hero.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener('touchend', function (e) {
    if (tx === null) return;
    var dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 50) go(cur + ((dx > 0) === isRTL() ? 1 : -1));
  }, { passive: true });

  go(0); started = true;
})();
