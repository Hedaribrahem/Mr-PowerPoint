/* يولّد كل صفحات المدونة وblog.html وsitemap.xml من blog-data.js (كما يفعل التطبيق عند الحفظ). التشغيل: node scripts/build-blog.js */
var fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
var G = require('../blog-gen.js'), w = {};
new Function('window', fs.readFileSync(path.join(root, 'blog-data.js'), 'utf8'))(w);
w.BLOG.filter(function (a) { return !a.draft; }).forEach(function (a) { fs.writeFileSync(path.join(root, 'blog', a.slug + '.html'), G.articleHtml(a, w.BLOG)); });
/* مقالات دُمجت في غيرها: يبقى العنوان القديم صفحة تحويل حتى لا تنكسر الروابط */
var MOVED = { 'use-ready-templates-professionally': 'write-on-ready-powerpoint-template',
  'add-audio-powerpoint-phone-ipad': 'add-music-audio-to-powerpoint',
  'record-voice-narration-powerpoint': 'add-music-audio-to-powerpoint',
  'poster-design-powerpoint': 'powerpoint-slide-size',
  'print-powerpoint-slides': 'powerpoint-slide-size',
  'free-ai-presentation-tools': 'ai-powerpoint-presentation',
  'ai-prompts-for-presentations': 'ai-powerpoint-presentation',
  'gamma-ai-presentation': 'ai-powerpoint-presentation',
  'copilot-in-powerpoint': 'ai-powerpoint-presentation',
  'convert-powerpoint-to-images': 'convert-powerpoint-to-pdf',
  'convert-powerpoint-to-word': 'convert-powerpoint-to-pdf',
  'convert-word-to-powerpoint': 'convert-powerpoint-to-pdf',
  'convert-pdf-to-powerpoint': 'convert-powerpoint-to-pdf',
  'remove-image-background-powerpoint': 'insert-edit-pictures-powerpoint',
  'text-over-image-powerpoint': 'insert-edit-pictures-powerpoint',
  'powerpoint-file-not-opening': 'recover-unsaved-powerpoint',
  'presenter-view-powerpoint': 'speaker-notes-powerpoint',
  'org-chart-powerpoint': 'create-timeline-powerpoint',
  'smartart-powerpoint-guide': 'create-timeline-powerpoint',
  'body-language-presentation': 'present-without-anxiety',
  'handle-questions-presentation': 'present-without-anxiety',
  'presentation-conclusion-ideas': 'presentation-opening-ideas',
  'choose-right-chart': 'turn-data-into-clear-charts',
  'excel-chart-in-powerpoint': 'turn-data-into-clear-charts',
  'insert-table-powerpoint': 'turn-data-into-clear-charts',
  'powerpoint-on-ipad': 'powerpoint-on-phone',
  'powerpoint-online-free': 'powerpoint-on-phone',
  'merge-powerpoint-files': 'manage-slides-sections-powerpoint',
  'powerpoint-shortcuts-save-time': 'manage-slides-sections-powerpoint',
  'zoom-feature-powerpoint': 'hyperlinks-buttons-powerpoint',
  'powerpoint-to-google-slides': 'powerpoint-to-link-qr-code',
  'slide-transitions-powerpoint': 'powerpoint-animations-guide',
  'auto-play-loop-powerpoint': 'powerpoint-animations-guide',
  'common-powerpoint-design-mistakes': 'make-powerpoint-look-good',
  'align-objects-powerpoint': 'make-powerpoint-look-good',
  'record-screen-powerpoint': 'convert-powerpoint-to-video',
  'active-learning-strategies-powerpoint': 'interactive-lesson-powerpoint' };
Object.keys(MOVED).forEach(function (o) {
  var u = G.SITE + 'blog/' + MOVED[o] + '.html';
  fs.writeFileSync(path.join(root, 'blog', o + '.html'), '<!doctype html>\n<html lang="ar" dir="rtl">\n<head>\n<meta charset="UTF-8" />\n<title>انتقل هذا المقال | Mr PowerPoint</title>\n<link rel="canonical" href="' + u + '" />\n<meta http-equiv="refresh" content="0; url=' + MOVED[o] + '.html" />\n<meta name="viewport" content="width=device-width, initial-scale=1.0" />\n</head>\n<body><p>انتقل هذا المقال إلى <a href="' + MOVED[o] + '.html">صفحته الجديدة</a>.</p></body>\n</html>\n');
});
fs.writeFileSync(path.join(root, 'blog.html'), G.indexHtml(w.BLOG));
var sm = path.join(root, 'sitemap.xml');
fs.writeFileSync(sm, G.sitemap(fs.readFileSync(sm, 'utf8'), w.BLOG));
console.log(w.BLOG.length + ' articles');
