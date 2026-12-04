(() => {
  const SITE = 'https://www.elmitech.net';
  const BRAND = 'ElmiTech';
  const description = document.querySelector('meta[name="description"]')?.content ||
    'ElmiTech shares practical Somali technology tutorials and helps customers explore laptops and digital equipment in Kenya.';
  const path = location.pathname === '/' ? '/' : location.pathname;
  const params = new URLSearchParams(location.search);
  const canonicalPath = path === '/product.html' && params.has('slug')
    ? path + '?slug=' + encodeURIComponent(params.get('slug'))
    : path;
  const canonicalUrl = SITE + canonicalPath;
  const setMeta = (name, content, property = false) => {
    if (!content) return;
    const selector = property ? `meta[property="${name}"]` : `meta[name="${name}"]`;
    let tag = document.head.querySelector(selector);
    if (!tag) { tag = document.createElement('meta'); tag.setAttribute(property ? 'property' : 'name', name); document.head.append(tag); }
    tag.content = content;
  };
  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.append(canonical); }
  canonical.href = canonicalUrl;
  setMeta('robots', 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1');
  setMeta('og:site_name', BRAND, true);
  setMeta('og:type', 'website', true);
  setMeta('og:title', document.title, true);
  setMeta('og:description', description, true);
  setMeta('og:url', canonicalUrl, true);
  setMeta('og:locale', 'en_KE', true);
  setMeta('og:image', SITE + '/assets/elmitech-primary-logo.jpg', true);
  setMeta('og:image:alt', 'ElmiTech logo', true);
  setMeta('twitter:card', 'summary');
  setMeta('twitter:image', SITE + '/assets/elmitech-primary-logo.jpg');
  setMeta('twitter:title', document.title);
  setMeta('twitter:description', description);
  if (!document.getElementById('elmitech-site-identity')) {
    const schema = document.createElement('script');
    schema.id = 'elmitech-site-identity';
    schema.type = 'application/ld+json';
    schema.textContent = JSON.stringify([
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: BRAND,
        url: SITE + '/',
        logo: SITE + '/assets/elmitech-primary-logo.jpg',
        description: 'Empowering Your Digital Tech in One Click. Practical technology tutorials and laptops and digital equipment in Kenya.',
        sameAs: ['https://www.youtube.com/@elmitech']
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: BRAND,
        url: SITE + '/',
        inLanguage: ['en', 'so']
      }
    ]);
    document.head.append(schema);
  }
})();
