const fs = require('node:fs');
const path = require('node:path');

const root = process.cwd();
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const fail = (message) => { console.error('FAIL: ' + message); process.exitCode = 1; };
const ok = (message) => console.log('PASS: ' + message);

const feeds = {
  products: readJson('content/products.json').products,
  articles: readJson('content/articles.json').articles,
  videos: readJson('content/videos.json').videos
};

for (const [name, records] of Object.entries(feeds)) {
  if (!Array.isArray(records)) {
    fail('content/' + name + '.json must contain an array');
    continue;
  }
  const folder = path.join(root, 'content', name);
  const sourceFiles = fs.readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.json') && !entry.name.startsWith('_'));
  if (sourceFiles.length !== records.length) {
    fail(name + ' feed has ' + records.length + ' records but ' + sourceFiles.length + ' source files');
  } else {
    ok(name + ' feed count matches its individual CMS records (' + records.length + ')');
  }
  const slugs = records.map((record) => String(record.slug || '').trim()).filter(Boolean);
  if (new Set(slugs).size !== slugs.length) fail(name + ' feed contains duplicate slugs');
}

for (const product of feeds.products) {
  if (!product.name || !product.slug) fail('published product is missing name or slug');
  for (const value of Array.isArray(product.images) ? product.images : []) {
    const image = typeof value === 'string' ? value : value && (value.image || value.photo || value.url || value.src || value.path);
    if (!image || /^https?:\/\//i.test(image)) continue;
    const clean = String(image).replace(/^\//, '').replace(/^\.\//, '');
    const candidates = clean.startsWith('assets/uploads/products/')
      ? [path.join(root, 'content', 'products', clean), path.join(root, clean)]
      : [path.join(root, clean)];
    if (!candidates.some((candidate) => fs.existsSync(candidate))) {
      fail('product image file not found for ' + product.name + ': ' + image);
    }
  }
}
if (process.exitCode !== 1) ok('published product image paths resolve to repository files');

const feedPages = ['index.html', 'laptops.html', 'product.html', 'guides.html', 'tech-videos.html'];
for (const page of feedPages) {
  const html = fs.readFileSync(path.join(root, page), 'utf8');
  const count = (html.match(/<script\s+src=["']content-manager\.js(?:\?[^"']*)?["']/gi) || []).length;
  if (count !== 1) fail(page + ' must load content-manager.js exactly once (found ' + count + ')');
  else ok(page + ' loads the publishing feed exactly once');
}
const videoPage = fs.readFileSync(path.join(root, 'tech-videos.html'), 'utf8');
if (!/class=["'][^"']*video-page-grid/.test(videoPage)) fail('tech-videos.html is missing the dynamic video grid');
