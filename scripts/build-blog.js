/* يولّد كل صفحات المدونة وblog.html وsitemap.xml من blog-data.js (كما يفعل التطبيق عند الحفظ). التشغيل: node scripts/build-blog.js */
var fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
var G = require('../blog-gen.js'), w = {};
new Function('window', fs.readFileSync(path.join(root, 'blog-data.js'), 'utf8'))(w);
w.BLOG.filter(function (a) { return !a.draft; }).forEach(function (a) { fs.writeFileSync(path.join(root, 'blog', a.slug + '.html'), G.articleHtml(a, w.BLOG)); });
fs.writeFileSync(path.join(root, 'blog.html'), G.indexHtml(w.BLOG));
var sm = path.join(root, 'sitemap.xml');
fs.writeFileSync(sm, G.sitemap(fs.readFileSync(sm, 'utf8'), w.BLOG));
console.log(w.BLOG.length + ' articles');
