/* صفحة الكورس: ترسم الدروس من course-data.js. الزر يظهر وحده عند موعد الدرس، ومعه المشغّل إن وُضع yt. */
(function () {
  var L = window.COURSE || [], ol = document.getElementById('coList'), $ = function (i) { return document.getElementById(i); };
  if (!ol) return;
  var T = {
    ar: { title: 'خط الانطلاق في بوربوينت', lead: $('coLead').textContent, tip: $('coTip').textContent, cr: $('coCr').textContent, n: 'الدرس ', soon: 'قريباً', get: 'حمّل ملفات التدريب', files: 'في الملف: ', play: 'شغّل الدرس ', loc: 'ar-u-nu-latn-ca-gregory' },
    en: { title: 'PowerPoint Starting Line', lead: 'A free course on YouTube, in Arabic, for people starting now who know nothing about the program: 12 lessons and one project that grows with you, from the first slide to a full presentation you design yourself.', tip: 'Files are zipped: right-click the file and choose “Extract All” before opening it.', cr: 'AlUla photos from Wikimedia Commons, cropped and slightly edited:', n: 'Lesson ', soon: 'Coming soon', get: 'Download practice files', files: 'Inside: ', play: 'Play lesson ', loc: 'en-GB' }
  };
  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function when(at, t) { try { return new Intl.DateTimeFormat(t.loc, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Riyadh' }).format(at); } catch (e) { return t.soon; } }
  function paint() {
    var en = document.documentElement.lang === 'en', t = T[en ? 'en' : 'ar'], now = Date.now();
    $('coTitle').textContent = t.title; $('coLead').textContent = t.lead; $('coTip').textContent = t.tip; $('coCr').textContent = t.cr;
    ol.innerHTML = '';
    L.forEach(function (x, i) {
      var n = i + 1, at = x.at ? new Date(x.at) : null, open = at ? now >= at : !!x.yt, yt = open && x.yt, name = en ? x.en : x.ar;
      var li = h('li', 'co-l'), v = h(yt ? 'button' : 'div', 'co-v'), im = h('img'), b = h('div'), hd = h('div', 'co-h'), tt = h('h2'), sk = h('ul', 'co-s');
      li.id = 'lesson-' + n;
      im.src = 'image/course/lesson-' + pad(n) + '.webp'; im.alt = ''; im.width = 640; im.height = 360; im.decoding = 'async'; if (i > 2) im.loading = 'lazy';
      v.appendChild(im);
      if (yt) {
        v.type = 'button'; v.setAttribute('aria-label', t.play + n);
        v.onclick = function () {
          var d = h('div', 'co-v'), f = h('iframe');
          f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(yt) + '?autoplay=1&rel=0'; f.title = name; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
          d.appendChild(f); v.replaceWith(d);
        };
      }
      tt.appendChild(h('span', '', t.n + n)); tt.appendChild(document.createTextNode(': ' + name)); hd.appendChild(tt);
      if (!open) hd.appendChild(h('span', 'co-when', at ? when(at, t) : t.soon));
      (en ? x.skillsEn : x.skills).forEach(function (s) { sk.appendChild(h('li', '', s)); });
      b.appendChild(hd); b.appendChild(sk);
      if (open && x.zip) {
        var fl = en ? x.filesEn : x.files;
        if (fl) { var p = h('p', 'co-f'); p.appendChild(h('b', '', t.files)); p.appendChild(document.createTextNode(fl)); b.appendChild(p); }
        var a = h('a', 'btn-primary', t.get); a.href = x.zip; a.setAttribute('download', ''); a.setAttribute('aria-label', t.get + ' - ' + t.n + n); b.appendChild(a);
      }
      li.appendChild(v); li.appendChild(b); ol.appendChild(li);
    });
  }
  paint();
  /* الدروس تُرسم بعد تحميل الصفحة، فننتقل إلى المرساة يدوياً */
  if (/^#lesson-\d+$/.test(location.hash)) { var g = location.hash; setTimeout(function () { location.replace(g); }, 0); }
  new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
