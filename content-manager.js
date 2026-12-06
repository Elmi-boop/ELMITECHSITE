(() => {
  const WA = '254729111898';
  const language = () => localStorage.getItem('elmitech-language') || document.documentElement.lang || 'en';
  const textFor = (item, field) => item[`${field}${language() === 'sw' ? 'Sw' : language() === 'so' ? 'So' : ''}`] || item[field] || '';
  const node = (tag, cls, text) => { const el = document.createElement(tag); if (cls) el.className = cls; if (text != null) el.textContent = text; return el; };
  const imageValue = value => typeof value === 'string' ? value : value && (value.image || value.photo || value.url || value.src || value.path) || '';
  const imagePath = value => { const path = imageValue(value); if (!path) return ''; if (path.startsWith('/') || /^https?:|^data:image\//i.test(path)) return path; const clean = path.replace(/^\.\//, ''); if (clean.startsWith('assets/uploads/products/')) return `/content/products/${clean}`; return `/${clean}`; };
  const productImages = item => (Array.isArray(item.images) ? item.images : []).map(imageValue).filter(Boolean);
  const categoryNames = { Laptop: 'Laptops', Camera: 'Cameras', Printer: 'Printers', 'Phone & Tablet': 'Phones & tablets', Accessories: 'Accessories', Networking: 'Networking', 'Storage & Components': 'Storage & components', 'Audio & Video': 'Audio & video', 'Software & Services': 'Software & services', 'Other Tech': 'Other tech' };
  const categoryLabel = value => categoryNames[value] || (value === 'Laptop' ? 'Laptops' : value || 'Other tech');
  const whatsapp = (name) => `https://wa.me/${WA}?text=${encodeURIComponent(`Hi Elmitech, I’m interested in the ${name}. Please confirm today’s price, availability, condition, photos and delivery cost.`)}`;
  const formatPrice = value => { const amount = Number(String(value).replace(/,/g, '').trim()); return Number.isFinite(amount) ? `KSh ${amount.toLocaleString('en-KE')}` : ''; };
  const slugify = value => String(value || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const productSlug = item => typeof item.slug === 'string' && item.slug.trim() && !item.slug.includes('{{') ? item.slug.trim() : slugify(item.name);

  function productCard(item, compact = false) {
    const card = node('article', compact ? 'product-card cms-product-card' : 'catalog-card cms-product-card');
    const slug = productSlug(item);
    card.id = slug;
    const photo = node('div', compact ? 'product-image' : 'catalog-photo');
    const images = productImages(item);
    if (images.length) {
      if (compact) { const badge = node('span', 'product-tag', 'FEATURED PICK'); photo.append(badge); }
      const img = node('img'); img.src = imagePath(images[0]); img.alt = `${item.name} product photo`; img.loading = 'lazy'; img.decoding = 'async';
      img.addEventListener('error', () => { const fallback = node('div', 'equipment-empty', 'Product photo unavailable. Contact ElmiTech for current photos.'); photo.replaceChildren(fallback); }, { once: true });
      photo.append(img);
    } else {
      photo.classList.add('catalog-photo-placeholder');
      const placeholder = node('div'); placeholder.append(node('span', '', 'ELMITECH FEATURED'), node('strong', '', item.name));
      placeholder.append(node('p', '', 'Ask us for current product photos'));
      photo.append(placeholder);
    }
    const imageLink = node('a', 'cms-product-image-link');
    imageLink.href = `/products/${encodeURIComponent(slug)}/`;
    while (photo.firstChild) imageLink.append(photo.firstChild);
    photo.append(imageLink);

    const copy = node('div', compact ? 'product-info' : 'catalog-copy');
    // The listing preview is intentionally minimal: image, product name, short summary and price.
    const titleLink = node('a', 'cms-product-title-link');
    titleLink.href = `/products/${encodeURIComponent(slug)}/`;
    const title = node(compact ? 'h3' : 'h2', '', textFor(item, 'name')); titleLink.append(title); copy.append(titleLink);
    copy.append(node('p', compact ? 'product-summary' : '', textFor(item, 'description')));
    // Listing cards stay deliberately short. Photos, full details and specifications live on the detail page.
    const bottom = node('div', compact ? 'product-bottom' : 'cms-product-actions');
    const price = item.price ? (formatPrice(item.price) || item.priceLabel || 'Ask us for today’s price') : (item.priceLabel || 'Ask us for today’s price');
    bottom.append(node('span', compact ? 'ask-price' : 'catalog-price', price));
    const orderLink = node('a', 'button button-dark cms-whatsapp-order', 'WhatsApp order');
    orderLink.href = whatsapp(item.name); orderLink.target = '_blank'; orderLink.rel = 'noreferrer';
    bottom.append(orderLink);
    copy.append(bottom);
    card.append(photo, copy); return card;
  }


  function applyProductSEO(item) {
    const title = item.seoTitle || `${item.name} Price in Kenya | ElmiTech`;
    const description = item.seoDescription || `${item.name} at ElmiTech. Explore specifications and contact us on WhatsApp to confirm availability and delivery in Kenya.`;
    const keywords = item.seoKeywords || '';
    document.title = title;
    const setMeta = (key, value, property = false) => {
      if (!value) return;
      const selector = property ? `meta[property="${key}"]` : `meta[name="${key}"]`;
      let tag = document.head.querySelector(selector);
      if (!tag) { tag = document.createElement('meta'); tag.setAttribute(property ? 'property' : 'name', key); document.head.append(tag); }
      tag.content = value;
    };
    setMeta('description', description);
    setMeta('keywords', keywords);
    setMeta('robots', 'index,follow');
    setMeta('og:type', 'product', true);
    setMeta('og:title', title, true);
    setMeta('og:description', description, true);
    setMeta('og:url', location.href, true);
    const productImage = (Array.isArray(item.images) ? item.images : []).map(imageValue).filter(Boolean).map(value => { try { return new URL(imagePath(value), location.origin).href; } catch (_) { return ''; } }).find(Boolean) || '';
    setMeta('og:image', productImage, true);
    setMeta('twitter:card', 'summary_large_image');
    setMeta('twitter:image', productImage);
    setMeta('twitter:title', title);
    setMeta('twitter:description', description);
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.append(canonical); }
    canonical.href = `https://www.elmitech.net/products/${encodeURIComponent(productSlug(item))}/`;
    const previous = document.getElementById('elmitech-product-jsonld');
    if (previous) previous.remove();
    const schema = document.createElement('script');
    schema.id = 'elmitech-product-jsonld';
    schema.type = 'application/ld+json';
    schema.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: item.name,
      description,
      brand: { '@type': 'Brand', name: item.brand || 'ElmiTech' },
      category: item.category || 'Technology',
      image: productImage ? [productImage] : undefined,
      offers: item.price ? {
        '@type': 'Offer',
        priceCurrency: 'KES',
        price: String(item.price).replace(/,/g, ''),
        url: canonical.href,
        seller: { '@type': 'Organization', name: 'ElmiTech', url: 'https://www.elmitech.net/' }
      } : undefined
    });
    document.head.append(schema);
  }

  function renderProductDetail(item) {
    const root = document.querySelector('.cms-product-detail');
    if (!root || !item) return;
    root.replaceChildren();
    const images = productImages(item);
    const gallery = node('div', 'cms-product-gallery');
    const mainImage = node('img', 'cms-product-main-image');
    if (images.length) {
      mainImage.src = imagePath(images[0]); mainImage.alt = `${item.name} photo`;
      gallery.append(mainImage);
      if (images.length > 1) {
        const thumbs = node('div', 'cms-detail-thumbs');
        images.forEach((path, index) => {
          const button = node('button', `cms-detail-thumb${index === 0 ? ' is-active' : ''}`); button.type = 'button';
          const img = node('img'); img.src = imagePath(path); img.alt = `${item.name} photo ${index + 1}`;
          button.append(img); button.addEventListener('click', () => { mainImage.src = imagePath(path); mainImage.alt = img.alt; thumbs.querySelectorAll('.cms-detail-thumb').forEach(thumb => thumb.classList.toggle('is-active', thumb === button)); });
          thumbs.append(button);
        });
        gallery.append(thumbs);
      }
    } else {
      gallery.append(node('div', 'cms-detail-empty', 'Product photos will be added soon.'));
    }
    const copy = node('div', 'cms-product-detail-copy');
    copy.append(node('div', 'eyebrow', `${item.brand || 'ELMITECH'} · ${item.category || 'TECH'}${item.condition ? ` · ${item.condition}` : ''}`));
    copy.append(node('h1', '', textFor(item, 'name')));
    if (item.topic) copy.append(node('div', 'cms-topic-label', `Best for: ${item.topic}`));
    copy.append(node('p', 'cms-product-lede', textFor(item, 'description')));
    const longDescription = textFor(item, 'details');
    if (longDescription) copy.append(node('p', 'cms-product-long-description', longDescription));
    const specs = item.specifications || {};
    const labels = { processor: 'Processor', memory: 'Memory', storage: 'Storage', display: 'Display', graphics: 'Graphics', weight: 'Weight', battery: 'Battery', ports: 'Ports', sensor: 'Sensor', video: 'Video', stabilization: 'Stabilization', lens: 'Lens', zoom: 'Zoom', tracking: 'Subject tracking', audio: 'Audio' };
    const grid = node('dl', 'cms-detail-specs');
    Object.entries(labels).forEach(([key, label]) => {
      if (!specs[key]) return;
      const row = node('div'); row.append(node('dt', '', label), node('dd', '', specs[key])); grid.append(row);
    });
    if (grid.childElementCount) copy.append(grid);
    if (item.warranty) copy.append(node('p', 'cms-detail-warranty', `Warranty: ${item.warranty}`));
    const price = item.price ? `KSh ${Number(item.price).toLocaleString('en-KE')}` : (item.priceLabel || 'Ask us for today’s price');
    copy.append(node('p', 'cms-detail-price', price));
    const ask = node('a', 'button button-dark cms-whatsapp-order', 'WhatsApp order');
    ask.href = whatsapp(item.name); ask.target = '_blank'; ask.rel = 'noreferrer'; copy.append(ask);
    root.append(gallery, copy);

    const videoTarget = document.querySelector('.cms-related-video');
    if (videoTarget && item.videoUrl) {
      const id = getVideoId(item.videoUrl);
      if (id) {
        videoTarget.hidden = false;
        videoTarget.replaceChildren(node('h2', '', 'Video about this laptop'));
        const play = node('button', 'cms-detail-video-start'); play.type = 'button';
        const thumb = node('img'); thumb.src = `https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`; thumb.alt = `Play video about ${item.name}`;
        play.append(thumb, node('span', 'cms-play-icon', '▶'));
        play.addEventListener('click', () => {
          const frame = document.createElement('iframe'); frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
        frame.referrerPolicy = 'strict-origin-when-cross-origin';
          frame.title = `Video about ${item.name}`; frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'; frame.allowFullscreen = true; frame.loading = 'lazy'; play.replaceWith(frame);
        }, { once: true });
        videoTarget.append(play);
      }
    }
  }

  function articleCard(item) {
    const card = node('article', 'info-card cms-article');
    if (item.coverImage) { const image = node('img', 'cms-article-cover'); image.src = imagePath(item.coverImage); image.alt = ''; card.append(image); }
    card.append(node('div', 'eyebrow', `${item.category || 'TECH GUIDE'}${item.date ? ` · ${item.date}` : ''}`));
    card.append(node('h2', '', textFor(item, 'title')));
    card.append(node('p', '', textFor(item, 'summary')));
    if (textFor(item, 'body')) {
      const body = node('details', 'cms-article-expand'); body.append(node('summary', '', language() === 'so' ? 'Akhri maqaalka' : language() === 'sw' ? 'Soma makala' : 'Read article'));
      body.append(node('p', 'cms-article-body', textFor(item, 'body'))); card.append(body);
    }
    return card;
  }

  function getVideoId(url) {
    try {
      const u = new URL(url);
      if (u.hostname.includes('youtu.be')) return u.pathname.slice(1).split('/')[0];
      if (u.hostname.includes('youtube.com')) return u.searchParams.get('v') || u.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/)?.[1] || '';
    } catch (_) {}
    return '';
  }
  function videoCard(item) {
    const card = node('article', 'video-card cms-video-card');
    card.append(node('div', 'eyebrow', `${item.platform || 'VIDEO'}${item.topic ? ` · ${item.topic}` : ''}`));
    card.append(node('h2', '', textFor(item, 'title')));
    if (item.summary) card.append(node('p', '', textFor(item, 'summary')));
    const id = getVideoId(item.url || '');
    if (id) {
      const start = node('button', 'cms-video-start'); start.type = 'button';
      if (item.thumbnail) { const img = node('img'); img.src = imagePath(item.thumbnail); img.alt = ''; start.append(img); }
      start.append(node('span', 'cms-play-icon', '▶'));
      start.setAttribute('aria-label', `Play ${textFor(item, 'title')}`);
      start.addEventListener('click', () => {
        const frame = document.createElement('iframe'); frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
        frame.referrerPolicy = 'strict-origin-when-cross-origin';
        frame.title = textFor(item, 'title'); frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'; frame.allowFullscreen = true; frame.loading = 'lazy';
        start.replaceWith(frame);
      }, { once: true });
      card.append(start);
    }
    const link = node('a', 'text-link', 'Watch on YouTube ↗'); link.href = item.url || 'https://www.youtube.com/@elmitech'; link.target = '_blank'; link.rel = 'noreferrer'; card.append(link);
    return card;
  }

  function addStyles() {
    const style = document.createElement('style');
    style.textContent = `.cms-product-actions{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-top:22px}.cms-product-actions .button{white-space:nowrap}.cms-warranty,.cms-more,.cms-article-expand{font-size:12px;color:#66697b}.cms-more-link{display:inline-block;margin-top:14px;font-weight:700}.cms-topic-label{display:inline-block;margin:4px 0 12px;padding:6px 10px;border-radius:99px;background:#f4f1e7;color:#62511d;font-size:12px;font-weight:700}.cms-gallery-thumbs{display:flex;gap:7px;position:absolute;left:10px;right:10px;bottom:10px;overflow:auto}.cms-gallery-thumb{width:48px;height:42px;flex:0 0 auto;padding:2px;border:1px solid #ddd;background:white;cursor:pointer}.cms-gallery-thumb img{width:100%;height:100%;object-fit:cover}.cms-product-card .catalog-photo,.cms-product-card .product-image{position:relative}.cms-product-image-link{display:block;width:100%;height:100%;color:inherit;text-decoration:none}.cms-product-image-link>img{display:block}.cms-product-image-link>div{height:100%}.cms-video-start,.cms-detail-video-start{position:relative;display:block;width:100%;aspect-ratio:16/9;border:0;background:#171747;cursor:pointer;overflow:hidden;margin:18px 0}.cms-video-start img,.cms-detail-video-start img{width:100%;height:100%;object-fit:cover}.cms-play-icon{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:grid;place-items:center;border-radius:50%;width:58px;height:58px;color:#fff;background:#293fe0;font-size:21px}.cms-video-card iframe,.cms-related-video iframe{display:block;width:100%;aspect-ratio:16/9;border:0;margin:18px 0}.cms-article-cover{width:100%;max-height:220px;object-fit:cover;margin-bottom:18px}.cms-article-body{white-space:pre-line}.cms-video-card .text-link{display:inline-block;margin-top:14px}.cms-product-gallery{min-width:0}.cms-product-main-image{display:block;width:100%;max-height:620px;object-fit:contain;background:#f0efeb}.cms-detail-thumbs{display:flex;gap:8px;overflow:auto;padding-top:10px}.cms-detail-thumb{width:70px;height:58px;flex:none;padding:3px;border:1px solid #ddd;background:#fff;cursor:pointer}.cms-detail-thumb img{width:100%;height:100%;object-fit:cover}.cms-detail-empty{display:grid;place-items:center;min-height:350px;background:#f0efeb;color:#66697b}.cms-product-detail-copy h1{font:800 clamp(35px,4vw,52px)/1.05 var(--display);letter-spacing:-.055em;margin:12px 0}.cms-product-lede,.cms-product-long-description{font-size:16px;line-height:1.75;color:#555970;white-space:pre-line}.cms-detail-specs{display:grid;grid-template-columns:1fr 1fr;margin:24px 0;border-top:1px solid #e6e5df}.cms-detail-specs div{padding:14px 10px;border-bottom:1px solid #e6e5df}.cms-detail-specs dt{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:#73758b}.cms-detail-specs dd{margin:4px 0 0;font-size:14px;line-height:1.5}.cms-detail-warranty{font-size:13px;color:#555970}.cms-detail-price{font:800 20px var(--display);margin:20px 0}.cms-related-video{max-width:800px;margin:55px auto 0}.cms-related-video[hidden]{display:none}.cms-related-video h2{font:750 28px var(--display)}.cms-related-video .cms-play-icon{pointer-events:none}`;
    style.textContent += `
      .equipment-layout{display:grid;grid-template-columns:218px minmax(0,1fr);gap:30px;align-items:start}
      .equipment-sidebar{position:sticky;top:22px;padding:22px 16px;background:#f3f1ea;border:1px solid #e9e5d8}
      .equipment-sidebar-heading{display:flex;align-items:center;gap:9px;margin:0 0 16px;font:700 9px var(--sans);letter-spacing:.14em;color:#77798a}
      .equipment-categories{display:grid;gap:5px}
      .equipment-category-btn{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:11px 10px;border:1px solid transparent;background:transparent;color:#55576a;text-align:left;font:600 11px var(--sans);cursor:pointer;transition:background .18s,border-color .18s,color .18s}
      .equipment-category-btn:hover{background:#fff;border-color:#e8e5db;color:#171747}
      .equipment-category-btn.is-active{background:#171747;color:#fff;border-color:#171747}
      .equipment-count{font-size:9px;opacity:.7}
      .equipment-sidebar-note{margin-top:18px;padding-top:15px;border-top:1px solid #e2dfd4;font-size:9px;line-height:1.7;color:#858596}
      .equipment-results{min-width:0}
      .equipment-results-heading{display:flex;align-items:end;justify-content:space-between;gap:15px;margin:0 0 22px}
      .equipment-results-heading h2{font:750 27px/1.1 var(--display);letter-spacing:-.05em;margin:9px 0 0;color:#171747}
      .equipment-results-count{font-size:10px;color:#858596}
      .cms-category-label{display:inline-flex;align-self:flex-start;margin-bottom:8px;padding:5px 8px;background:#f4f1e7;color:#66551f;font:700 8px var(--sans);letter-spacing:.08em;text-transform:uppercase}
      .equipment-empty{grid-column:1/-1;padding:36px 24px;border:1px dashed #d8d6ce;background:#fff;color:#77798a;font-size:12px;line-height:1.7}
      @media(max-width:760px){.equipment-layout{grid-template-columns:1fr;gap:19px}.equipment-sidebar{position:static;padding:16px 13px}.equipment-categories{display:flex;gap:7px;overflow-x:auto;padding-bottom:4px}.equipment-category-btn{width:auto;flex:0 0 auto;white-space:nowrap;padding:10px 12px;border-color:#e5e2d8;background:#fff}.equipment-sidebar-note{display:none}.equipment-results-heading h2{font-size:23px}.equipment-results-count{font-size:9px;text-align:right}}
    `;
    document.head.append(style);
  }

  function setupEquipmentCategories(products) {
    const nav = document.querySelector('.equipment-categories');
    const grid = document.querySelector('.catalog-grid');
    if (!nav || !grid) return;
    const buttons = [...nav.querySelectorAll('[data-category-filter]')];
    nav.querySelectorAll('[data-category-count]').forEach(el => {
      const key = el.dataset.categoryCount;
      el.textContent = String(products.filter(item => key === 'all' || (item.category || 'Laptop') === key).length);
    });
    const title = document.getElementById('equipment-category-title');
    const total = document.getElementById('equipment-results-count');
    const render = category => {
      const selected = products.filter(item => category === 'all' || (item.category || 'Laptop') === category);
      grid.replaceChildren(...(selected.length ? selected.map(item => productCard(item)) : [node('div', 'equipment-empty', 'No products in this category yet. New items will appear here when published.')]));
      buttons.forEach(button => {
        const active = button.dataset.categoryFilter === category;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      if (title) title.textContent = category === 'all' ? 'All equipment' : categoryLabel(category);
      if (total) total.textContent = `${selected.length} ${selected.length === 1 ? 'product' : 'products'}`;
    };
    buttons.forEach(button => button.addEventListener('click', () => render(button.dataset.categoryFilter)));
    render('all');
  }

  async function loadContent() {
    try {
      // Load the product catalogue independently: an unavailable optional
      // articles/videos feed must never prevent product cards and category counts.
      const productsRes = await fetch('/content/products.json', { cache: 'no-cache' }).catch(() => null);
      if (!productsRes?.ok) return;
      const productsData = await productsRes.json();
      const [articlesRes, videosRes] = await Promise.all([
        fetch('/content/articles.json', { cache: 'no-cache' }).catch(() => null),
        fetch('/content/videos.json', { cache: 'no-cache' }).catch(() => null)
      ]);
      const [articlesData, videosData] = await Promise.all([
        articlesRes?.ok ? articlesRes.json().catch(() => ({ articles: [] })) : { articles: [] },
        videosRes?.ok ? videosRes.json().catch(() => ({ videos: [] })) : { videos: [] }
      ]);
      const products = (productsData.products || []).filter(x => x.published && x.status !== 'sold');
      const articles = (articlesData.articles || []).filter(x => x.published);
      const videos = (videosData.videos || []).filter(x => x.published);
      addStyles();
      if (document.querySelector('.cms-product-detail')) {
        const pathMatch = location.pathname.match(/^\/products\/([^/]+)\/?$/);
        const slug = pathMatch ? decodeURIComponent(pathMatch[1]) : new URLSearchParams(location.search).get('slug');
        const product = productsData.products?.find(x => productSlug(x) === slug && x.published);
        if (product) {
          renderProductDetail(product);
          applyProductSEO(product);
        } else {
          const root = document.querySelector('.cms-product-detail');
          if (root) root.textContent = 'This product listing is not available.';
        }
      }
      const catalog = document.querySelector('.catalog-grid');
      if (catalog && products.length) { catalog.replaceChildren(...products.map(x => productCard(x))); }
      setupEquipmentCategories(products);
      const homeGrids = [...document.querySelectorAll('.home-product-grid')];
      const latestGrid = homeGrids.find(grid => grid.dataset.homeMode === 'latest');
      const latestIds = new Set();
      homeGrids.forEach(homeGrid => {
        const requestedCategory = homeGrid.dataset.homeCategory || 'all';
        const homePool = requestedCategory === 'all' ? products : products.filter(item => item.category === requestedCategory);
        const homeSorted = homePool
          .map((item, index) => ({ item, index, date: Date.parse(item.publishedAt || item.createdAt || item.updatedAt || '') || 0 }))
          .sort((a, b) => b.date - a.date || a.index - b.index);
        const latestLimit = Number(latestGrid?.dataset.homeLimit) || 4;
        const selected = homeGrid.dataset.homeMode === 'latest'
          ? homeSorted.slice(0, Number(homeGrid.dataset.homeLimit) || 4).map(entry => entry.item)
          : homeSorted.filter(entry => !latestGrid || !latestIds.has(entry.item)).slice(0, Number(homeGrid.dataset.homeLimit) || 4).map(entry => entry.item);
        if (homeGrid === latestGrid) selected.forEach(item => latestIds.add(item));
        const homeItems = selected;
        const emptyMessage = requestedCategory === 'Accessories'
          ? 'Accessories are coming soon. Contact ElmiTech for current availability.'
          : requestedCategory === 'Camera'
            ? 'More cameras and creator gear are coming soon.'
            : requestedCategory === 'Laptop'
              ? 'New laptops are being added. Contact ElmiTech for current availability.'
              : 'New products are being added. Check back soon.';
        homeGrid.replaceChildren(...(homeItems.length ? homeItems.map(item => productCard(item)) : [node('div', 'equipment-empty', emptyMessage)]));
      });
      const homeProduct = document.querySelector('.product-layout .product-card');
      const featured = products.find(x => x.featured) || products[0];
      if (homeProduct && featured) homeProduct.replaceWith(productCard(featured, true));
      const guideGrid = /\/guides(?:\.html)?\/?$/.test(location.pathname) ? document.querySelector('.info-grid') : null;
      if (guideGrid && articles.length) guideGrid.replaceChildren(...articles.map(articleCard));
      const videoGrid = document.querySelector('.video-page-grid');
      if (videoGrid && videos.length) videoGrid.replaceChildren(...videos.map(videoCard));
    } catch (_) { /* Keep the hand-written site view if content cannot be fetched. */ }
  }
  loadContent();
  document.getElementById('language')?.addEventListener('change', () => setTimeout(loadContent, 0));
})();

