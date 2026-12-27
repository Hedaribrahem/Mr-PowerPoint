/* متجر الـ10 دولار في الصفحة الرئيسية: صفّان من البطاقات يتحركان باتجاهين، بنفس بطاقة النماذج المجانية (تقييم وتعليقات).
   القوالب من store-cards.js (يولّده store-gen.js). المعاينة نفسها من templates.js. */
(function () {
  var S = window.STORE_CARDS || [], host = document.getElementById('storeRows');
  if (!host || !S.length) return;
  var EN = function () { return document.documentElement.lang === 'en'; };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
  var by = {}; S.forEach(function (t) { by[t.s] = t; });
  var key = function (s) { return 't_store_' + s; };
  var ZOOM = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M9.5 2H14v4.5M6.5 14H2V9.5M14 2 9.5 6.5M2 14l4.5-4.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function card(t) {
    return '<article class="tl-card" data-s="' + t.s + '" tabindex="0" role="button">' +
      '<img loading="lazy" decoding="async" width="640" height="360" src="store/' + t.s + '/card.webp" alt="' + esc(t.t) + '" draggable="false" />' +
      '<span class="tl-zoom" aria-hidden="true">' + ZOOM + '</span>' +
      '<div class="tl-glass"><div class="tl-info"><span class="tl-name">' + esc(t.n) + '</span><span class="tl-desc">' + esc(t.t) + '</span><span class="tl-meta"><span class="rt-ro"></span></span></div>' +
      '<button type="button" class="tl-dl"></button></div><div class="tl-cms"></div></article>';
  }

  /* ── الشراء: رابط بيكاليكا إن وُجد، وإلا رسالة «انتظرونا» ── */
  var soon;
  function buy(s, where) {
    var t = by[s]; if (!t) return;
    if (window.mrTrack) window.mrTrack('store_buy_click', { template_name: t.n, link_location: where });
    if (t.b) { window.open(t.b, '_blank', 'noopener'); return; }
    if (!soon) {
      soon = document.createElement('dialog'); soon.className = 'st-soon'; soon.setAttribute('aria-labelledby', 'stSoonT');
      soon.innerHTML = '<h2 id="stSoonT"></h2><p></p><form method="dialog"><button class="btn-primary"></button></form>';
      soon.addEventListener('click', function (e) { if (e.target === soon) soon.close(); });
      document.body.appendChild(soon);
    }
    soon.querySelector('h2').textContent = EN() ? 'We are preparing the store' : 'نقوم بتجهيز المتجر';
    soon.querySelector('p').textContent = EN() ? 'Coming very soon.' : 'انتظرونا قريباً جداً.';
    soon.querySelector('button').textContent = EN() ? 'OK' : 'حسناً';
    if (soon.showModal) soon.showModal(); else soon.setAttribute('open', '');
  }
  function open(s) {
    var t = by[s], L = [];
    for (var i = 1; i <= 12; i++) L.push({ name: t.n, d: t.t, e: t.t, bonus: false, store: s, k: key(s), page: 'store/' + s + '.html', url: t.b || '#store', buy: (EN() ? 'Buy for $' : 'اشترِ بـ $') + t.p, img: 'store/' + s + '/0-' + (i < 10 ? '0' : '') + i + '.webp' });
    window.openImagePreview(L, 0);
  }
  window.MrStore = { open: open, buy: buy };

  /* ── التعليقات: طلبان فقط لكل القوالب (30 مفتاحاً كحد أقصى في الطلب)، ويُحفظ الناتج ساعة ── */
  var CM = {}, CK = 'mr_store_cm';
  function draw() {
    [].forEach.call(host.querySelectorAll('.tl-card'), function (c) {
      var t = by[c.getAttribute('data-s')], l = CM[key(t.s)] || [], box = c.querySelector('.tl-cms'), en = EN();
      c.setAttribute('aria-label', (en ? 'Preview ' : 'معاينة ') + t.n);
      c.querySelector('.tl-dl').textContent = (en ? 'Buy $' : 'اشترِ $') + t.p;
      box.innerHTML = '<div class="tl-cmh"><b></b><button class="tl-cma" type="button"></button></div>';
      box.querySelector('b').textContent = en ? 'Comments' : 'التعليقات';
      box.querySelector('.tl-cma').textContent = l.length ? (en ? 'All (' : 'كلها (') + l.length + ')' : (en ? 'Add yours' : 'أضف تعليقك');
      var p = document.createElement('p');
      if (l.length) { p.className = 'tl-cmt'; var b = document.createElement('b'), x = document.createElement('span'); b.textContent = l[0][0]; x.textContent = l[0][1]; x.dir = 'auto'; p.appendChild(b); p.appendChild(x); }
      else { p.className = 'tl-cm0'; p.textContent = en ? 'No comments yet.' : 'لا توجد تعليقات بعد.'; }
      box.appendChild(p);
      if (c.getAttribute('aria-hidden')) [].forEach.call(c.querySelectorAll('button'), function (q) { q.tabIndex = -1; });
    });
  }
  function load() {
    if (!window.MrFS || !MrFS.ok || !MrFS.fetchMany) return;
    var c; try { c = JSON.parse(localStorage.getItem(CK)); } catch (e) {}
    if (c && Date.now() - c.t < 36e5) { CM = c.d; draw(); return; }
    MrFS.fetchMany(S.map(function (t) { return key(t.s); })).then(function (d) {
      CM = {};
      d.forEach(function (x) { (CM[x.k] = CM[x.k] || []).push([x.n, x.t.slice(0, 160)]); });
      try { localStorage.setItem(CK, JSON.stringify({ t: Date.now(), d: CM })); } catch (e) {}
      draw();
    }).catch(function () {});
  }

  /* ── صف متحرك: dir = 1 لليمين، -1 لليسار. يتوقف عند المرور أو التركيز، ويُسحب باليد دون أن يمنع النقر ── */
  function row(list, dir) {
    var w = document.createElement('div'), tr = document.createElement('div');
    w.className = 'st-row'; tr.className = 'st-track'; w.dir = 'ltr';
    var one = list.map(card).join(''); tr.innerHTML = one + one; w.appendChild(tr); host.appendChild(w);
    [].forEach.call(tr.children, function (c, i) { if (i >= list.length) { c.setAttribute('aria-hidden', 'true'); c.tabIndex = -1; } });
    var x = 0, W = 0, hold = false, seen = false, sx = null, x0 = 0, moved = false, last = 0;
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function measure() { var f = tr.children[0]; W = (f.offsetWidth + parseFloat(getComputedStyle(tr).columnGap || 0)) * list.length; put(); }
    function put() { if (!W) return; x = x % W; if (x > 0) x -= W; tr.style.transform = 'translate3d(' + x + 'px,0,0)'; }
    function tick(ts) {
      var dt = Math.min(50, ts - last); last = ts;
      if (seen && !hold && sx === null && !still) { x += dir * dt * 0.035; put(); }
      if (seen) requestAnimationFrame(tick);
    }
    new IntersectionObserver(function (es) { var v = es[es.length - 1].isIntersecting; if (v && !seen) { seen = true; last = performance.now(); requestAnimationFrame(tick); } else seen = v; }, { rootMargin: '100px' }).observe(w);
    w.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hold = true; });
    w.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hold = false; });
    w.addEventListener('focusin', function (e) {
      if (!e.target.matches(':focus-visible')) return;
      hold = true; w.scrollLeft = 0;
      var c = e.target.closest('.tl-card'), r = c.getBoundingClientRect(), v = w.getBoundingClientRect();
      if (r.left < v.left + 10 || r.right > v.right - 10) { x += v.left + (v.width - r.width) / 2 - r.left; put(); }
    });
    w.addEventListener('focusout', function () { hold = false; });
    w.addEventListener('pointerdown', function (e) { if (e.button) return; sx = e.clientX; x0 = x; moved = false; });
    window.addEventListener('pointermove', function (e) {
      if (sx === null) return;
      var d = e.clientX - sx;
      if (!moved && Math.abs(d) > 6) moved = true;
      if (moved) { x = x0 + d; put(); }
    });
    ['pointerup', 'pointercancel'].forEach(function (ev) { window.addEventListener(ev, function () { sx = null; }); });
    w.addEventListener('click', function (e) { if (moved) { moved = false; e.stopPropagation(); e.preventDefault(); } }, true);
    window.addEventListener('resize', measure); measure();
  }
  var half = Math.ceil(S.length / 2);
  row(S.slice(0, half), 1); row(S.slice(half), -1);
  draw();
  if (window.MrRating) [].forEach.call(host.querySelectorAll('.tl-card'), function (c) { MrRating.mount(c.querySelector('.rt-ro'), key(c.getAttribute('data-s')), true); });
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { o.disconnect(); load(); } }, { rootMargin: '500px' });
  o.observe(host);
})();
