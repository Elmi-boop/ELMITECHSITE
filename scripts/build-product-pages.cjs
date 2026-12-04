const fs = require('node:fs');
const path = require('node:path');
const root = process.cwd();
const feed = JSON.parse(fs.readFileSync(path.join(root, 'content/products.json'), 'utf8'));
const template = fs.readFileSync(path.join(root, 'product.html'), 'utf8');
const sitemapPath = path.join(root, 'sitemap.xml');
const baseUrl = 'https://www.elmitech.net';
const products = (Array.isArray(feed.products) ? feed.products : []).filter((item) => item && item.published && item.status !== 'sold');

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function slugify(value) {
  return String(value || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
function slug(item) {
  const value = typeof item.slug === 'string' ? item.slug.trim() : '';
  return value && !value.includes('{{') ? value : slugify(item.name);
}
function imagePath(value) {
  if (typeof value !== 'string' || !value.trim()) return '';
  if (value.startsWith('/') || /^https?:|^data:image\//i.test(value)) return value;
  const clean = value.replace(/^\.\//, '');
  if (clean.startsWith('assets/uploads/products/')) return '/content/products/' + clean;
  return '/' + clean;
}
function price(item) {
  const value = Number(String(item.price || '').replace(/,/g, '').trim());
  return Number.isFinite(value) && value > 0 ? value : null;
}
function money(item) {
  const value = price(item);
  return value ? 'KSh ' + value.toLocaleString('en-KE') : (item.priceLabel || 'Ask us for today’s price');
}
function schema(item, url) {
  const images = (Array.isArray(item.images) ? item.images : []).map(imagePath).filter(Boolean).map((src) => new URL(src, baseUrl).href);
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: item.name,
    description: item.seoDescription || item.description || item.details || item.name,
    brand: { '@type': 'Brand', name: item.brand || 'ElmiTech' },
    category: item.category || 'Technology',
    image: images.length ? images : undefined
  };
  const amount = price(item);
  if (amount) data.offers = {'@type':'Offer',priceCurrency:'KES',price:String(amount),url:url,seller:{'@type':'Organization',name:'ElmiTech',url:baseUrl + '/'}};
  return JSON.stringify(data, null, 2).replace(/</g, '\\u003c');
}
function pageContent(item) {
  const images = (Array.isArray(item.images) ? item.images : []).map(imagePath).filter(Boolean);
  let gallery;
  if (images.length) {
    gallery = '<div class="cms-product-gallery"><img class="cms-product-main-image" src="' + esc(images[0]) + '" alt="' + esc(item.name) + ' product photo" loading="eager" fetchpriority="high">';
    if (images.length > 1) gallery += '<div class="cms-detail-thumbs">' + images.map((src, i) => '<a class="cms-detail-thumb" href="' + esc(src) + '"><img src="' + esc(src) + '" alt="' + esc(item.name) + ' photo ' + (i + 1) + '" loading="lazy"></a>').join('') + '</div>';
    gallery += '</div>';
  } else {
    gallery = '<div class="cms-product-gallery"><div class="cms-detail-empty">Product photos will be added soon.</div></div>';
  }
  const labels = {processor:'Processor',memory:'Memory',storage:'Storage',display:'Display',graphics:'Graphics',weight:'Weight',battery:'Battery',ports:'Ports',sensor:'Sensor',video:'Video',stabilization:'Stabilization',lens:'Lens',zoom:'Zoom',tracking:'Subject tracking',audio:'Audio'};
  const specs = Object.entries(item.specifications || {}).filter((entry) => String(entry[1] || '').trim());
  const specHtml = specs.length ? '<dl class="cms-detail-specs">' + specs.map((entry) => '<div><dt>' + esc(labels[entry[0]] || entry[0]) + '</dt><dd>' + esc(entry[1]) + '</dd></div>').join('') + '</dl>' : '';
  const category = [item.brand || 'ELMITECH', item.category || 'TECH', item.condition].filter(Boolean).join(' · ');
  const details = item.details ? '<p class="cms-product-long-description">' + esc(item.details).replace(/\n/g, '<br>') + '</p>' : '';
  const warranty = item.warranty ? '<p class="cms-detail-warranty">Warranty: ' + esc(item.warranty) + '</p>' : '';
  const message = 'Hi Elmitech, I’m interested in the ' + item.name + '. Please confirm today’s price, availability, condition, photos and delivery cost.';
  const wa = 'https://wa.me/' + esc(item.whatsappNumber || '254729111898') + '?text=' + encodeURIComponent(message);
  return gallery + '<div class="cms-product-detail-copy"><div class="eyebrow">' + esc(category) + '</div><h1>' + esc(item.name) + '</h1>' + (item.topic ? '<div class="cms-topic-label">Best for: ' + esc(item.topic) + '</div>' : '') + '<p class="cms-product-lede">' + esc(item.description || '') + '</p>' + details + specHtml + warranty + '<p class="cms-detail-price">' + esc(money(item)) + '</p><a class="button button-dark cms-whatsapp-order" href="' + wa + '" target="_blank" rel="noopener noreferrer">Ask on WhatsApp for details</a><p>Confirm the exact unit, current price, availability and delivery before ordering.</p></div>';
}

for (const item of products) {
  const productSlug = slug(item);
  if (!productSlug) throw new Error('Product has no usable slug: ' + item.name);
  const url = baseUrl + '/products/' + productSlug + '/';
  const title = item.seoTitle || item.name + ' Price in Kenya | ElmiTech';
  const description = item.seoDescription || item.name + ' at ElmiTech in Kenya. View product details and contact us on WhatsApp to confirm price and availability.';
  let html = template;
  html = html.replace(/(href|src)="(?!https?:|mailto:|tel:|#|\/)([^"]+)"/g, '$1="/$2"');
  html = html.replace(/<title>[\s\S]*?<\/title>/i, '<title>' + esc(title) + '</title>');
  html = html.replace(/<meta name="description" content="[^"]*">/i, '<meta name="description" content="' + esc(description) + '">');
  html = html.replace(/<link rel="canonical" href="[^"]*">/i, '');
  const image = (item.images || []).map(imagePath).filter(Boolean)[0];
  const social = '<link rel="canonical" href="' + url + '"><meta property="og:type" content="product"><meta property="og:title" content="' + esc(title) + '"><meta property="og:description" content="' + esc(description) + '"><meta property="og:url" content="' + url + '">' + (image ? '<meta property="og:image" content="' + new URL(image, baseUrl).href + '">' : '') + '<script type="application/ld+json">' + schema(item, url) + '</script>';
  html = html.replace('</head>', social + '</head>');
  html = html.replace(/<div class="product-detail-breadcrumb">[\s\S]*?<\/div>/, '<div class="product-detail-breadcrumb"><a href="/laptops">Laptops &amp; equipment</a> / ' + esc(item.name) + '</div>');
  html = html.replace(/<section class="cms-product-detail" aria-live="polite">[\s\S]*?<\/section>/, '<section class="cms-product-detail" aria-live="polite">' + pageContent(item) + '</section>');
  const output = path.join(root, 'products', productSlug, 'index.html');
  fs.mkdirSync(path.dirname(output), {recursive:true});
  fs.writeFileSync(output, html);
  console.log(output.replace(root + path.sep, '') + ' generated');
}

let sitemap = fs.readFileSync(sitemapPath, 'utf8');
sitemap = sitemap.replace(/\s*<url><loc>https:\/\/www\.elmitech\.net\/(?:product\.html\?slug=[^<]+|products\/[^<]+)<\/loc>[\s\S]*?<\/url>/g, '');
const lastmod = new Date().toISOString().slice(0, 10);
const productUrls = products.map((item) => '  <url><loc>' + baseUrl + '/products/' + slug(item) + '/</loc><lastmod>' + lastmod + '</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>').join('\n');
sitemap = sitemap.replace('</urlset>', productUrls + '\n</urlset>');
fs.writeFileSync(sitemapPath, sitemap);
console.log('sitemap.xml updated with ' + products.length + ' product URLs');
