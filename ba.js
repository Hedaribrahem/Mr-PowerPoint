/* قسم «قبل وبعد»: يقرأ ba-data.js. لا يظهر القسم إن لم توجد عناصر أو كان show=false.
   كل عنصر: b صورة قبل، a صورة بعد، ar/en الاسم. اختياري: t صورة مصغّرة، h/he سطر المشكلة، p/pe نقاط «ماذا تغيّر؟»، d/e وصف قديم. */
(function () {
  var D = window.BEFOREAFTER, sec = document.getElementById('beforeafter');
  if (!sec) return;
  var items = D && D.show !== false && (D.items || []).filter(function (x) { return x && x.b && x.a; });
  if (!items || !items.length) { sec.hidden = true; return; }
  var T = {
    ar: { label: 'قبل وبعد', title: 'المحتوى نفسه، بتصميم مختلف', sub: 'اختر شريحة واسحب المؤشر لترى الفرق', b: 'قبل', a: 'بعد', slider: 'مؤشر المقارنة بين قبل وبعد', prev: 'المثال السابق', next: 'المثال التالي', what: 'ماذا تغيّر؟', cta: 'صمّم لي مثلها', note: 'أمثلة بمحتوى متخيّل، فملفات عملائنا لا تُنشر.', list: 'أمثلة قبل وبعد' },
    en: { label: 'Before & After', title: 'Same content, different design', sub: 'Pick a slide and drag the handle to compare', b: 'Before', a: 'After', slider: 'Before and after comparison slider', prev: 'Previous example', next: 'Next example', what: 'What changed?', cta: 'Design mine like this', note: 'Sample content only. We never publish client files.', list: 'Before and after examples' }
  };
  var cur = 0, pos = 50, raf = 0, still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EN = function () { return document.documentElement.lang === 'en'; };
  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function img() { var i = h('img', 'ba-img'); i.decoding = 'async'; i.loading = 'lazy'; i.draggable = false; i.width = 1280; i.height = 720; return i; }
  var title, sub, label, stage, imgA, imgB, clip, handle, range, chB, chA, side, ctitle, cdesc, what, list, cta, note, count, prev, next, strip, ths = [];

  function setPos(p) { pos = Math.max(0, Math.min(100, p)); clip.style.clipPath = 'inset(0 ' + (100 - pos) + '% 0 0)'; handle.style.left = pos + '%'; range.value = Math.round(pos); }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
  /* حركة قصيرة تكشف الفرق: من «قبل» كاملة إلى المنتصف */
  function sweep() {
    stop(); if (still) { setPos(50); return; }
    var t0 = 0; setPos(92);
    (function f(t) { if (t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 1100), e = 1 - Math.pow(1 - k, 3); setPos(92 - 50 * e); if (k === 1) { raf = 0; return; } } raf = requestAnimationFrame(f); })(0);
  }

  function build() {
    sec.hidden = false; sec.innerHTML = '';
    var head = h('div', 'section-header'), w = h('div');
    label = h('div', 'section-label'); title = h('h2', 'section-title'); sub = h('p', 'section-subtitle');
    w.appendChild(label); w.appendChild(title); w.appendChild(sub); head.appendChild(w); sec.appendChild(head);

    var wrap = h('div', 'ba-wrap'), main = h('div', 'ba-main');
    stage = h('div', 'ba-stage'); imgA = img(); clip = h('div', 'ba-clip'); imgB = img(); clip.appendChild(imgB);
    handle = h('div', 'ba-handle'); handle.appendChild(h('span', 'ba-knob', '‹ ›'));
    chB = h('span', 'ba-chip ba-chip-b'); chA = h('span', 'ba-chip ba-chip-a');
    range = h('input', 'ba-range'); range.type = 'range'; range.min = 0; range.max = 100; range.step = 1; range.value = 50;
    [imgA, clip, range, handle].forEach(function (e) { stage.appendChild(e); });
    var fig = h('div', 'ba-fig'), bar = h('div', 'ba-bar'); bar.appendChild(chB); bar.appendChild(chA); fig.appendChild(bar); fig.appendChild(stage); main.appendChild(fig);

    side = h('div', 'ba-side'); ctitle = h('h3', 'ba-name'); cdesc = h('p', 'ba-desc'); what = h('p', 'ba-what'); list = h('ul', 'ba-list');
    cta = h('a', 'btn-primary ba-cta'); cta.href = '#request';
    var nav = h('div', 'ba-nav'); prev = h('button', 'ba-arr', '‹'); next = h('button', 'ba-arr', '›'); count = h('span', 'ba-count'); prev.type = next.type = 'button';
    prev.onclick = function () { go((cur - 1 + items.length) % items.length); }; next.onclick = function () { go((cur + 1) % items.length); };
    nav.appendChild(prev); nav.appendChild(count); nav.appendChild(next);
    [nav, ctitle, cdesc, what, list, cta].forEach(function (e) { side.appendChild(e); });
    main.appendChild(side); wrap.appendChild(main);

    strip = h('div', 'ba-strip'); strip.setAttribute('role', 'group');
    items.forEach(function (x, i) {
      var b = h('button', 'ba-th'), im = h('img'), s = h('span'); b.type = 'button'; im.src = x.t || x.a; im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.width = 320; im.height = 180;
      b.appendChild(im); b.appendChild(s); b.onclick = function () { go(i); }; ths.push(b); strip.appendChild(b);
    });
    if (items.length < 2) { nav.hidden = strip.hidden = true; }
    wrap.appendChild(strip); note = h('p', 'ba-note'); wrap.appendChild(note); sec.appendChild(wrap);

    var drag = false;
    function fromEvt(e) { var r = stage.getBoundingClientRect(); setPos(((e.clientX - r.left) / r.width) * 100); }
    stage.addEventListener('pointerdown', function (e) { stop(); drag = true; stage.classList.add('drag'); try { stage.setPointerCapture(e.pointerId); } catch (x) {} fromEvt(e); });
    stage.addEventListener('pointermove', function (e) { if (drag) fromEvt(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { stage.addEventListener(n, function () { drag = false; stage.classList.remove('drag'); }); });
    range.addEventListener('input', function () { stop(); setPos(+range.value); });
    paint(); setPos(50);
    if (!still && 'IntersectionObserver' in window) { var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); if (pos === 50) sweep(); } }, { threshold: .6 }); io.observe(stage); }
  }
  function go(i) {
    if (i === cur) return; cur = i; stop(); setPos(50); paint();
    var n = 2, me = i, ok = function () { if (!--n && me === cur) sweep(); };
    [imgA, imgB].forEach(function (m) { if (m.decode) m.decode().then(ok, ok); else ok(); });
    var b = ths[i], r = b.getBoundingClientRect(), q = strip.getBoundingClientRect();
    if (strip.scrollWidth > strip.clientWidth) strip.scrollBy({ left: r.left + r.width / 2 - q.left - q.width / 2, behavior: still ? 'auto' : 'smooth' });
  }
  function paint() {
    var en = EN(), t = T[en ? 'en' : 'ar'], x = items[cur], pts = (en ? x.pe : x.p) || [], name = (en && x.en) || x.ar || '';
    label.textContent = t.label; title.textContent = t.title; sub.textContent = t.sub;
    if (imgA.getAttribute('src') !== x.a) { imgA.src = x.a; imgB.src = x.b; }
    imgA.alt = name + ' - ' + t.a; imgB.alt = name + ' - ' + t.b;
    chB.textContent = t.b; chA.textContent = t.a; range.setAttribute('aria-label', t.slider);
    ctitle.textContent = name; cdesc.textContent = (en ? x.he || x.e : x.h) || x.d || ''; cdesc.hidden = !cdesc.textContent;
    what.textContent = t.what; what.hidden = list.hidden = !pts.length; list.innerHTML = '';
    pts.forEach(function (p) { list.appendChild(h('li', '', p)); });
    cta.textContent = t.cta; note.textContent = t.note; note.hidden = !x.p; count.textContent = (cur + 1) + ' / ' + items.length;
    prev.setAttribute('aria-label', t.prev); next.setAttribute('aria-label', t.next); strip.setAttribute('aria-label', t.list);
    ths.forEach(function (b, i) { b.classList.toggle('on', i === cur); b.setAttribute('aria-pressed', i === cur); b.lastChild.textContent = (en && items[i].en) || items[i].ar || (i + 1); });
  }
  build();
  new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
