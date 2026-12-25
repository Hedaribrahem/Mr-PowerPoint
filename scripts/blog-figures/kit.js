/* أدوات رسم الصور التوضيحية للمقالات (HTML ثم لقطة WebP بعرض 1200). التشغيل: python scripts/blog-figures/render.py
   كل دالة تعيد HTML لرسم واحد. النصوص "English|عربي" تظهر بالاسمين. */
const AR = { File: 'ملف', Home: 'الصفحة الرئيسية', Insert: 'إدراج', Draw: 'رسم', Design: 'تصميم', Transitions: 'انتقالات', Animations: 'حركات', 'Slide Show': 'عرض الشرائح', Record: 'تسجيل', Review: 'مراجعة', View: 'عرض' };
const TABS = ['File', 'Home', 'Insert', 'Design', 'Transitions', 'Animations', 'Slide Show', 'Review', 'View'];
const two = (s) => { const [e, a] = String(s).split('|'); return `<b dir="ltr">${e}</b>${a ? `<small>${a}</small>` : ''}`; };
const wrap = (title, body, cls = '') => `<div class="fig ${cls}"><h1>${title}</h1><div class="body">${body}</div><div class="sig" dir="ltr">Mr PowerPoint</div></div>`;
/* خطوات مرقمة */
const steps = (title, list) => wrap(title, `<div class="steps n${list.length}">${list.map((s, i) => `<div class="st"><i>${i + 1}</i><b>${s[0]}</b>${s[1] ? `<p>${s[1]}</p>` : ''}</div>`).join('')}</div>`);
/* مسار داخل واجهة PowerPoint: التبويب ثم الأزرار ثم القائمة */
const ui = (title, tab, buttons, on, menu, pick) => {
  const tabs = TABS.includes(tab) ? TABS : TABS.filter((t) => !['Animations', 'Review'].includes(t)).concat(tab.split('|')[0]);
  const name = tab.split('|')[0], ar = tab.split('|')[1] || AR[name] || '';
  return wrap(title, `<div class="win" dir="ltr"><div class="bar"><i></i><i></i><i></i></div><div class="tabs">${tabs.map((t) => `<span class="${t === name ? 'on' : ''}">${t}</span>`).join('')}</div>
  <div class="rib">${buttons.map((b) => `<div class="rb ${b.split('|')[0] === on ? 'on' : ''}"><em></em>${two(b)}</div>`).join('')}</div>
  ${menu ? `<div class="menu">${menu.map((m) => `<div class="${m.split('|')[0] === pick ? 'on' : ''}">${two(m)}</div>`).join('')}</div>` : ''}</div>
  <div class="path"><span><i>1</i>${two(name + '|' + ar)}</span><u>←</u><span><i>2</i>${two(buttons.find((b) => b.split('|')[0] === on))}</span>${pick ? `<u>←</u><span><i>3</i>${two(menu.find((m) => m.split('|')[0] === pick))}</span>` : ''}</div>`, 'ui' + (menu ? '' : ' nomenu'));
};
/* مقارنة: خطأ وصواب */
const vs = (title, bad, good, a = 'قبل', b = 'بعد') => wrap(title, `<div class="vs"><div class="v bad"><div class="sl">${bad}</div><p><i>✕</i>${a}</p></div><div class="v good"><div class="sl">${good}</div><p><i>✓</i>${b}</p></div></div>`);
/* جدول */
const table = (title, head, rows) => wrap(title, `<table><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`);
/* بطاقات: [رمز أو HTML، عنوان، شرح] */
const cards = (title, list, cols = 3) => wrap(title, `<div class="cards" style="--c:${cols}">${list.map((c) => `<div class="cd"><div class="ic">${c[0]}</div><b>${c[1]}</b>${c[2] ? `<p>${c[2]}</p>` : ''}</div>`).join('')}</div>`);
const custom = (title, html) => wrap(title, html);
/* أشكال صغيرة تُستعمل داخل الرسوم */
const bars = (v, hi = -1, color = '#c9c9d2') => `<span class="bars">${v.map((h, i) => `<s style="height:${h}%;background:${i === hi ? '#d91110' : color}"></s>`).join('')}</span>`;
const lines = (n, w = 100) => `<span class="lns" style="width:${w}%">${Array.from({ length: n }, (_, i) => `<s style="width:${i === n - 1 ? 60 : 100 - (i % 3) * 7}%"></s>`).join('')}</span>`;
const pie = (p) => `<span class="pie" style="background:conic-gradient(#d91110 ${p}%,#d5d5dd 0)"></span>`;
module.exports = { steps, ui, vs, table, cards, custom, bars, lines, pie, wrap };
