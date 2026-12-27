/* بطاقات القوالب (المتجر و«قوالب قريبة»): التقييم إن وُجد، وتقليب الشرائح عند وضع الماوس */
(function () {
  var cards = [].slice.call(document.querySelectorAll('.st-card'));
  if (window.MrRating) cards.forEach(function (c) { var r = c.querySelector('.st-rt'); MrRating.mount(r, r.getAttribute('data-k'), true); });
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var SHOW = ['card', '0-03', '0-05', '0-07', '0-09'];
  cards.forEach(function (c) {
    var im = c.querySelector('.st-ci img'), dots = c.querySelectorAll('.st-dots i'), base = 'store/' + c.getAttribute('data-s') + '/', k = 0, tm = 0, on = false;
    function show(i) { k = i; im.src = base + SHOW[i] + '.webp'; [].forEach.call(dots, function (d, n) { d.classList.toggle('on', n === i); }); }
    function next() {
      var i = (k + 1) % SHOW.length, p = new Image();
      p.onload = function () { if (on) tm = setTimeout(function () { show(i); next(); }, 850); };
      p.src = base + SHOW[i] + '.webp';
    }
    c.addEventListener('mouseenter', function () { on = true; show(0); next(); });
    c.addEventListener('mouseleave', function () { on = false; clearTimeout(tm); if (k) show(0); });
  });
})();

/* صفحة المتجر: الأقسام والبحث. بلا اختيار = رفوف، كل رف يعرض أول 3. مع اختيار أو بحث = شبكة واحدة بالنتائج */
(function () {
  var grid = document.getElementById('stGrid'); if (!grid) return;
  var $ = function (i) { return document.getElementById(i); };
  var q = $('stQ'), nav = $('stNav'), btns = [].slice.call(nav.querySelectorAll('.st-ni')), res = $('stRes'), lay = $('stLay');
  var cards = [].slice.call(grid.querySelectorAll('.st-card')), cur = '';
  function norm(s) { return s.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي'); }
  function count(n) { return n === 1 ? 'قالب واحد' : n === 2 ? 'قالبان' : n < 11 ? n + ' قوالب' : n + ' قالباً'; }
  cards.forEach(function (c) { c._q = norm(c.getAttribute('data-q')); c._t = c.getAttribute('data-tags').split(' ').concat(c.getAttribute('data-shelf')); });
  function run() {
    var text = q.value.trim(), ws = norm(text).split(/\s+/).filter(Boolean), flat = !!(cur || ws.length), n = 0, name = '';
    cards.forEach(function (c) {
      var ok = (!cur || c._t.indexOf(cur) > -1) && ws.every(function (w) { return c._q.indexOf(w) > -1; });
      c.hidden = !ok; if (ok) n++;
    });
    btns.forEach(function (b) {
      var on = b.getAttribute('data-t') === cur; b.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (on) { name = b.firstChild.textContent; if (nav.scrollWidth > nav.clientWidth) { var r = b.getBoundingClientRect(), v = nav.getBoundingClientRect(); nav.scrollBy((r.left + r.width / 2) - (v.left + v.width / 2), 0); } }
    });
    grid.classList.toggle('flat', flat);
    res.hidden = !flat;
    $('stResT').textContent = ws.length ? 'نتائج «' + text + '»' : name;
    $('stResN').textContent = n ? count(n) + (ws.length && cur ? ' في ' + name : '') : '';
    $('stNone').hidden = n > 0;
  }
  /* نصعد إلى أول النتائج إن كانت خارج الشاشة */
  function top() {
    var y = lay.getBoundingClientRect().top;
    if (y < 70 || y > innerHeight * 0.45) window.scrollTo({ top: y + pageYOffset - 84, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  function pick(t) {
    cur = t; q.value = '';
    try { history.replaceState(null, '', t ? '#' + t : location.pathname + location.search); } catch (e) {}
    run(); top();
  }
  q.addEventListener('input', function () { cur = ''; run(); });
  $('stFind').addEventListener('submit', function (e) { e.preventDefault(); run(); top(); q.blur(); });
  $('stPop').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { cur = ''; q.value = b.textContent; run(); top(); } });
  btns.concat([].slice.call(grid.querySelectorAll('.st-all'))).forEach(function (b) { b.addEventListener('click', function () { pick(b.getAttribute('data-t')); }); });
  $('stBack').addEventListener('click', function () { pick(''); });
  function navH() { var n = document.querySelector('nav'); if (n) lay.style.setProperty('--navh', n.offsetHeight + 'px'); }
  navH(); window.addEventListener('resize', navH);
  var h = location.hash.slice(1), old = { health: 'medical', event: 'occasions' }; h = old[h] || h;
  if (h && btns.some(function (b) { return b.getAttribute('data-t') === h; })) cur = h;
  run();
})();

/* صفحة القالب: معرض الشرائح، تجربة الألوان، زر الشراء */
(function () {
  var main = document.querySelector('.st'); if (!main) return;
  var $ = function (i) { return document.getElementById(i); };
  var dir = main.getAttribute('data-dir'), rail = $('stRail'), big = $('stMain'), no = $('stNo'), hero = $('cx'), zoom = $('cxZoom');
  var ths = [].slice.call(rail.children), cols = [].slice.call($('stColors').querySelectorAll('button')), cur = 0, col = 0, req = 0;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function src(c, i) { return dir + c + '-' + (i < 9 ? '0' : '') + (i + 1) + '.webp'; }

  /* الشريحة الجديدة تُحمّل أولاً ثم تتلاشى فوق السابقة، فلا يظهر فراغ */
  function paint() {
    var s = src(col, cur), n = ++req, p = new Image();
    p.onload = function () {
      if (n !== req) return;
      if (!calm) {
        var o = big.cloneNode(); o.removeAttribute('id'); o.alt = ''; o.className = 'cx-old';
        [].forEach.call(big.parentNode.querySelectorAll('.cx-old'), function (x) { x.remove(); });
        big.after(o); requestAnimationFrame(function () { requestAnimationFrame(function () { o.style.opacity = 0; }); });
        setTimeout(function () { o.remove(); }, 700);
      }
      big.src = s;
    };
    p.src = s;
    $('cxZi').src = s; no.textContent = (cur + 1) + ' من ' + ths.length;
  }
  function pick(i) {
    cur = (i + ths.length) % ths.length;
    ths.forEach(function (b, k) {
      b.classList.toggle('on', k === cur);
      if (k === cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
    paint();
    if (rail.scrollWidth > rail.clientWidth) { var a = rail.getBoundingClientRect(), b = ths[cur].getBoundingClientRect(); rail.scrollBy({ left: (b.left + b.width / 2) - (a.left + a.width / 2), behavior: calm ? 'auto' : 'smooth' }); }
  }
  function color(c) {
    col = c;
    cols.forEach(function (b, k) { b.setAttribute('aria-pressed', k === c ? 'true' : 'false'); });
    ths.forEach(function (b, k) { b.firstChild.src = src(c, k); });
    $('cxCn').textContent = cols[c].getAttribute('aria-label');
    paint();
  }

  /* تقليب تلقائي هادئ: يتوقف عند وضع الماوس أو الخروج من الشاشة، وينتهي عند أول اختيار من الزائر */
  var auto = !calm, hold = false, seen = true;
  function stop() { auto = false; hero.classList.remove('auto'); }
  hero.classList.toggle('auto', auto);
  setInterval(function () { if (auto && !hold && seen && !document.hidden && !zoom.open) pick(cur + 1); }, 4500);
  hero.addEventListener('mouseenter', function () { hold = true; });
  hero.addEventListener('mouseleave', function () { hold = false; });
  hero.addEventListener('focusin', function () { hold = true; });
  hero.addEventListener('focusout', function () { hold = false; });
  if (window.IntersectionObserver) new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; }, { threshold: .3 }).observe(big.parentNode);

  rail.addEventListener('click', function (e) { var b = e.target.closest('.cx-th'); if (b) { stop(); pick(ths.indexOf(b)); } });
  rail.addEventListener('keydown', function (e) {
    var d = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0; if (!d) return;
    e.preventDefault(); stop(); pick(cur + d); ths[cur].focus({ preventScroll: true });
  });
  cols.forEach(function (b, k) {
    b.addEventListener('click', function () { stop(); color(k); });
    b.addEventListener('pointerenter', function () { new Image().src = src(k, cur); });
  });
  function swipe(el) {
    var sx = null;
    el.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    el.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50) { stop(); pick(cur + (dx > 0 ? 1 : -1)); }
    }, { passive: true });
  }
  swipe(big.parentNode); swipe(zoom);

  /* تكبير الشريحة كاملة */
  $('cxOpen').addEventListener('click', function () { stop(); $('cxZi').src = src(col, cur); if (zoom.showModal) zoom.showModal(); });
  zoom.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (e.target === zoom || (b && b.getAttribute('data-d') === '0')) zoom.close(); else if (b) pick(cur + +b.getAttribute('data-d'));
  });
  zoom.addEventListener('keydown', function (e) { var d = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0; if (d) { e.preventDefault(); pick(cur + d); } });

  /* زر التشغيل ينزل إلى فيديو الحركة ويشغّله */
  if ($('cxPlay')) $('cxPlay').addEventListener('click', function () {
    var v = main.querySelector('.st-v video'); stop();
    v.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); var p = v.play(); if (p && p.catch) p.catch(function () {});
  });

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
