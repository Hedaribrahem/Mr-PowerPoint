/* قسم الكورس في الرئيسية: أحدث درس نزل، والموعد القادم، وروابط الدروس الـ12 (من course-data.js) */
(function () {
  var L = window.COURSE || [], st = document.getElementById('chState'), path = document.getElementById('chPath'), cov = document.getElementById('chCover');
  if (!L.length || !path) return;
  function paint() {
    var en = document.documentElement.lang === 'en', now = Date.now(), last = -1, next = -1;
    var open = L.map(function (x) { return x.at ? now >= +new Date(x.at) : !!x.yt; });
    open.forEach(function (o, i) { if (o) last = i; });
    for (var i = 0; i < L.length; i++) if (!open[i]) { next = i; break; }
    path.innerHTML = '';
    L.forEach(function (x, i) {
      var a = document.createElement('a'), n = i + 1;
      a.href = 'course.html#lesson-' + n; a.textContent = n; a.title = en ? x.en : x.ar;
      a.setAttribute('aria-label', (en ? 'Lesson ' + n + ': ' : 'الدرس ' + n + ': ') + a.title);
      a.className = open[i] ? 'on' : i === next ? 'nx' : ''; path.appendChild(a);
    });
    var k = last < 0 ? 0 : last, p = [];
    cov.href = 'course.html#lesson-' + (k + 1);
    var src = 'image/course/lesson-' + (k < 9 ? '0' : '') + (k + 1) + '.webp', im = cov.firstElementChild;
    if (im.getAttribute('src') !== src) im.src = src;
    if (last >= 0) p.push(en ? 'Out now: lesson ' + (last + 1) + '.' : 'نزل الدرس ' + (last + 1) + '.');
    if (next >= 0 && L[next].at) {
      var d = ''; try { d = new Intl.DateTimeFormat(en ? 'en-GB' : 'ar-u-nu-latn-ca-gregory', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Riyadh' }).format(new Date(L[next].at)); } catch (e) {}
      if (d) p.push(en ? 'Lesson ' + (next + 1) + ' on ' + d + '.' : (next ? 'الدرس ' + (next + 1) + ' يوم ' : 'أول درس يوم ') + d + '.');
    }
    st.textContent = p.join(' '); st.hidden = !p.length;
    document.getElementById('chYt').hidden = last < 0; // الفيديوهات خاصة قبل أول موعد
  }
  paint();
  new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
