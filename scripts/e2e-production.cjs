const { chromium } = require('playwright');

const base = (process.env.SITE_URL || 'https://elmitechsite.pages.dev').replace(/\/$/, '');
const apiBase = (process.env.API_URL || base).replace(/\/$/, '');
const routes = ['/', '/laptops.html', '/product.html?slug=hp-elitebook-840-g6', '/tech-videos.html', '/guides.html', '/about.html', '/contact.html', '/policies.html', '/privacy'];
const failures = [];
const pass = (message) => console.log('PASS ' + message);
const fail = (message) => { failures.push(message); console.error('FAIL ' + message); };

(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const api = await browser.newPage();
    for (const [path, key] of [['/content/products.json', 'products'], ['/content/articles.json', 'articles'], ['/content/videos.json', 'videos']]) {
      const response = await api.request.get(apiBase + path);
      if (!response.ok()) fail(path + ' returned HTTP ' + response.status());
      else {
        const payload = await response.json();
        if (!Array.isArray(payload[key])) fail(path + ' does not contain a ' + key + ' array');
        else if (key === 'articles' && payload[key].length < 3) fail(path + ' should contain the three published ElmiTech guides');
        else pass(path + ' serves valid JSON (' + payload[key].length + ' records)');
      }
    }
    const assistantOrigin = new URL(apiBase).origin;
    const missingOriginResponse = await api.request.post(apiBase + '/api/assistant', {
      data: { language: 'en', messages: [{ role: 'user', content: 'Hello' }] }
    });
    if (missingOriginResponse.status() !== 403) fail('/api/assistant accepted a request without an Origin header');
    else pass('/api/assistant rejects requests without a same-origin browser Origin header');
    const foreignOriginResponse = await api.request.post(apiBase + '/api/assistant', {
      headers: { origin: 'https://attacker.example' },
      data: { language: 'en', messages: [{ role: 'user', content: 'Hello' }] }
    });
    if (foreignOriginResponse.status() !== 403) fail('/api/assistant accepted a cross-origin request');
    else pass('/api/assistant rejects cross-origin requests');
    const assistantResponse = await api.request.post(apiBase + '/api/assistant', {
      headers: { origin: assistantOrigin },
      data: { language: 'en', messages: [{ role: 'user', content: 'What is the current price of HP EliteBook 840 G6?' }] }
    });
    if (!assistantResponse.ok()) fail('/api/assistant returned HTTP ' + assistantResponse.status());
    else {
      const assistantPayload = await assistantResponse.json();
      if (typeof assistantPayload.answer !== 'string' || !assistantPayload.answer.trim()) fail('/api/assistant did not return a useful answer');
      else if (!assistantPayload.fallback) fail('/api/assistant price/stock handoff did not use the safe WhatsApp fallback');
      else pass('/api/assistant returned its safe product-price handoff without invoking AI inference');
    for (const key of ['strict-transport-security','x-content-type-options','x-frame-options','referrer-policy']) if (!assistantResponse.headers()[key]) fail('/api/assistant missing security header ' + key);
    if (['strict-transport-security','x-content-type-options','x-frame-options','referrer-policy'].every(key => assistantResponse.headers()[key])) pass('/api/assistant returns security headers');
    }
    const youtubeResponse = await api.request.get(apiBase + '/api/youtube-latest');
    if (!youtubeResponse.ok()) fail('/api/youtube-latest returned HTTP ' + youtubeResponse.status());
    else {
      const xml = await youtubeResponse.text();
      if (!xml.includes('<feed') || !xml.includes('youtube.com')) fail('/api/youtube-latest did not return a YouTube Atom feed');
      else pass('/api/youtube-latest returned a YouTube feed');
    }
    if (apiBase === 'https://www.elmitech.net') {
      const apexResponse = await api.request.get('https://elmitech.net/', { maxRedirects: 0 });
      if (apexResponse.status() !== 301 || !String(apexResponse.headers().location || '').startsWith('https://www.elmitech.net/')) fail('Apex domain does not permanently redirect to the canonical www domain');
      else pass('Apex domain permanently redirects to the canonical www domain');
      for (const [legacyPath, targetPath] of [['/home','/'], ['/products','/laptops'], ['/services','/contact'], ['/%E2%84%B9-about-us','/about']]) {
        const legacyResponse = await api.request.get('https://www.elmitech.net' + legacyPath, { maxRedirects: 0 });
        if (legacyResponse.status() !== 301 || new URL(legacyResponse.headers().location || 'https://invalid.example').pathname !== targetPath) fail('Legacy URL ' + legacyPath + ' does not redirect to ' + targetPath);
        else pass('Legacy URL ' + legacyPath + ' permanently redirects to ' + targetPath);
      }
    }
    const homeResponse = await api.request.get(apiBase + '/');
    if (!homeResponse.ok()) fail('Homepage returned HTTP ' + homeResponse.status());
    else {
      const homeHtml = await homeResponse.text();
      if (homeHtml.includes('/product.html?slug=')) fail('Homepage still links to legacy query-based product URLs');
      else pass('Homepage uses clean static product URLs');
    }
    const robotsResponse = await api.request.get(apiBase + '/robots.txt');
    if (!robotsResponse.ok() || !(await robotsResponse.text()).includes('/sitemap.xml')) fail('/robots.txt is missing or does not reference the sitemap');
    else pass('/robots.txt is available and references the sitemap');
    const sitemapResponse = await api.request.get(apiBase + '/sitemap.xml');
    if (!sitemapResponse.ok()) fail('/sitemap.xml returned HTTP ' + sitemapResponse.status());
    else {
      const sitemap = await sitemapResponse.text();
      if (!sitemap.includes('https://www.elmitech.net/privacy') || !sitemap.includes('https://www.elmitech.net/products/dji-osmo-pocket-4-combo/')) fail('/sitemap.xml is missing key privacy or clean product URLs');
      else if ((sitemap.match(/https:\/\/www\.elmitech\.net\/products\/dji-osmo-pocket-4-combo\//g) || []).length !== 1) fail('/sitemap.xml contains duplicate product URLs');
      else pass('/sitemap.xml includes key shop, privacy and clean product URLs exactly once');
    }
    for (const slug of ['hp-elitebook-840-g3','hp-elitebook-840-g6','lenovo-ideapad-slim-3','dji-osmo-pocket-4-combo']) {
      const productResponse = await api.request.get(apiBase + '/products/' + slug + '/');
      if (!productResponse.ok()) fail('/products/' + slug + '/ returned HTTP ' + productResponse.status());
      else {
        const html = await productResponse.text();
        if (!html.includes('rel="canonical"') || !html.includes('application/ld+json') || !html.includes('"@type": "Product"') || !html.includes('<h1>')) fail('/products/' + slug + '/ is missing static SEO content');
        else if (!html.includes('href="/styles.css"') || !html.includes('src="/script.js"')) fail('/products/' + slug + '/ has broken nested-page asset paths');
        else {
          const imagePaths = [...html.matchAll(/<img[^>]+src="([^"]+)"/g)].map(match => match[1]).filter(src => !src.startsWith('http') && !src.startsWith('data:'));
          const brokenImages = [];
          for (const src of imagePaths) {
            const imageResponse = await api.request.get(apiBase + (src.startsWith('/') ? src : '/' + src));
            if (!imageResponse.ok()) brokenImages.push(src + ' (HTTP ' + imageResponse.status() + ')');
          }
          if (brokenImages.length) fail('/products/' + slug + '/ has missing product images: ' + brokenImages.join(', '));
          else pass('/products/' + slug + '/ serves static SEO content, canonical URL, Product schema, root assets and ' + imagePaths.length + ' working image(s)');
        }
      }
    }
    await api.close();
    for (const viewport of [{ name: 'desktop-wide', width: 1600, height: 1000 }, { name: 'desktop-standard', width: 1280, height: 900 }, { name: 'tablet-landscape', width: 1024, height: 900 }, { name: 'tablet-portrait', width: 768, height: 1024 }, { name: 'mobile', width: 390, height: 844 }, { name: 'mobile-small', width: 360, height: 800 }]) {
      const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
      const routesForViewport = (viewport.width === 1600 || viewport.width === 390) ? routes : ['/'];
      for (const route of routesForViewport) {
        const page = await context.newPage();
        const runtimeErrors = [];
        page.on('pageerror', error => runtimeErrors.push(error.message));
        let response;
        try {
          response = await page.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 45000 });
          if (!response || !response.ok()) {
            const errorBody = response ? (await response.text().catch(() => '')).slice(0,180) : '';
            fail(viewport.name + ' ' + route + ' returned HTTP ' + (response ? response.status() : 'no response') + (errorBody ? ' — ' + errorBody.replace(/\s+/g,' ') : ''));
            await page.close();
            continue;
          }
          await page.waitForTimeout(1800);
          if (route === '/') {
            const headers = await page.evaluate(() => ({
              nosniff: document.querySelector('meta[http-equiv="X-Content-Type-Options"]')?.content || '',
              referrer: document.querySelector('meta[name="referrer"]')?.content || ''
            }));
            const securityHeaders = await page.evaluate(async () => {
              const response = await fetch(location.href, {method:'HEAD'});
              return ['x-content-type-options','referrer-policy','x-frame-options','strict-transport-security'].map(key => [key,response.headers.get(key)]);
            });
            for (const [key,value] of securityHeaders) if (!value) fail(viewport.name + ' homepage missing security header ' + key);
            if (securityHeaders.every(([,value]) => value)) pass(viewport.name + ' homepage returns baseline security headers including HSTS');
          }
          const title = await page.title();
          if (!title.trim()) fail(viewport.name + ' ' + route + ' has no document title');
          else pass(viewport.name + ' ' + route + ' HTTP ' + response.status() + ' — ' + title);

          const overflow = await page.evaluate(() => ({
            viewport: document.documentElement.clientWidth,
            document: document.documentElement.scrollWidth,
            body: document.body.scrollWidth
          }));
          if (overflow.document > overflow.viewport + 2 || overflow.body > overflow.viewport + 2) {
            const offenders = await page.evaluate(() => [...document.querySelectorAll('body *')].map(el => {
              const rect = el.getBoundingClientRect();
              return { tag: el.tagName, className: typeof el.className === 'string' ? el.className : '', id: el.id, text: (el.textContent || '').trim().slice(0,80), href: el.getAttribute('href'), parent: el.parentElement ? { tag: el.parentElement.tagName, className: el.parentElement.className, right: Math.round(el.parentElement.getBoundingClientRect().right) } : null, left: Math.round(rect.left), right: Math.round(rect.right), width: Math.round(rect.width), overflowX: getComputedStyle(el).overflowX };
            }).filter(item => item.right > innerWidth + 1 || item.left < -1).sort((a,b) => b.right - a.right).slice(0,12));
            fail(viewport.name + ' ' + route + ' horizontal overflow: ' + JSON.stringify({ ...overflow, offenders }));
          } else pass(viewport.name + ' ' + route + ' has no horizontal page overflow');

          if (viewport.width <= 1100) {
            const toggle = page.locator('.menu-toggle');
            if (await toggle.count()) {
              await toggle.click();
              const opened = await page.locator('.main-nav').evaluate(el => el.classList.contains('open'));
              if (!opened) fail(route + ' mobile navigation did not open');
              else pass(route + ' mobile navigation opens');
            }
          }

          if (route === '/') {
            const railLinks = await page.locator('.et-rail-links a').count();
            if (railLinks !== 4) fail(viewport.name + ' homepage quick links should contain 4 working destinations (found ' + railLinks + ')');
            else pass(viewport.name + ' homepage shows 4 quick-link destinations');
            const supportLink = page.locator('.et-rail-support');
            if (!(await supportLink.isVisible())) fail(viewport.name + ' homepage WhatsApp support card is not visible');
            else if (!(await supportLink.getAttribute('href')).startsWith('https://wa.me/')) fail(viewport.name + ' homepage WhatsApp support link is invalid');
            else pass(viewport.name + ' homepage WhatsApp support card is visible and linked');
            const promoLinks = await page.locator('.et-promo .et-promo-hit').count();
            if (promoLinks !== 3) fail(viewport.name + ' homepage promotional banners are not all clickable');
            else pass(viewport.name + ' all 3 promotional banners are clickable');
            const learningArt = page.locator('.et-promo-learn .et-promo-art');
            const artBounds = await learningArt.evaluate(el => {
              const r = el.getBoundingClientRect(), p = el.closest('.et-promo').getBoundingClientRect();
              return { left:r.left-p.left, right:p.right-r.right, top:r.top-p.top, bottom:p.bottom-r.bottom, width:r.width, height:r.height };
            });
            if (artBounds.left < 0 || artBounds.right < 0 || artBounds.top < 0 || artBounds.bottom < 0) fail(viewport.name + ' learning banner brand logo frame is clipped: ' + JSON.stringify(artBounds));
            else pass(viewport.name + ' learning banner brand logo frame stays inside its card');
            const banners = page.locator('.et-promo');
            const bannerCount = await banners.count();
            if (bannerCount !== 3) fail(viewport.name + ' homepage should show all 3 ElmiTech promotional banners (found ' + bannerCount + ')');
            else pass(viewport.name + ' homepage shows all 3 ElmiTech promotional banners');
            const storeBanner = page.locator('.et-promo-store');
            if (!(await storeBanner.isVisible())) fail(viewport.name + ' homepage Store banner is not visible');
            else pass(viewport.name + ' homepage Store banner is visible');
            const featureSlides = page.locator('.et-feature-slide');
            if (await featureSlides.count() !== 3) fail(viewport.name + ' homepage should contain 3 featured carousel slides');
            else pass(viewport.name + ' homepage contains 3 featured carousel slides');
            const firstSlide = page.locator('.et-feature-slide').nth(0);
            const secondSlide = page.locator('.et-feature-slide').nth(1);
            const nextSlide = page.locator('[data-feature-next]');
            if (!(await firstSlide.isVisible())) fail(viewport.name + ' homepage slider first slide is not visible on load');
            else pass(viewport.name + ' homepage slider starts on its first slide');
            await nextSlide.click();
            if (!(await secondSlide.isVisible())) fail(viewport.name + ' homepage next-slide control did not show slide 2');
            else pass(viewport.name + ' homepage next-slide control works');
            await page.locator('[data-feature-dot="0"]').click();
            if (!(await firstSlide.isVisible())) fail(viewport.name + ' homepage slide navigation dots do not select slide 1');
            else pass(viewport.name + ' homepage navigation dots work');
            await page.waitForTimeout(7300);
            if (!(await secondSlide.isVisible())) fail(viewport.name + ' homepage slider did not auto-advance after its interval');
            else pass(viewport.name + ' homepage slider auto-advances');
            const promoImages = await page.locator('.et-promo-art img').count();
            if (promoImages !== 3) fail(viewport.name + ' homepage promotional imagery is incomplete (found ' + promoImages + ')');
            else pass(viewport.name + ' homepage promotional images are present');
            const homeProducts = await page.locator('.home-product-grid .cms-product-card').count();
            if (!homeProducts) fail(viewport.name + ' homepage did not render products from the admin content feed');
            else pass(viewport.name + ' homepage rendered ' + homeProducts + ' admin-published product cards');
            const productTitleLinks = await page.locator('.home-product-grid .cms-product-title-link').evaluateAll(links => links.map(link => link.getAttribute('href')));
            if (productTitleLinks.some(href => !href || !href.startsWith('/products/'))) fail(viewport.name + ' homepage product titles do not use clean product URLs');
            else pass(viewport.name + ' homepage product titles use clean product URLs');
            const youtubeFeed = page.locator('#elmitech-youtube-feed .youtube-feed-card');
            if (!base.includes('127.0.0.1') && !base.includes('localhost')) {
              if (!(await youtubeFeed.count())) fail(viewport.name + ' homepage did not render actual ElmiTech YouTube uploads');
              else pass(viewport.name + ' homepage rendered the official YouTube uploads');
            } else pass(viewport.name + ' homepage YouTube API is covered by the separate live backend endpoint test');
            const tagline = page.locator('.site-header .brand small');
            if (!(await tagline.isVisible())) fail(viewport.name + ' homepage brand tagline is hidden');
            else {
              const style = await tagline.evaluate(el => ({ weight: Number(getComputedStyle(el).fontWeight), size: parseFloat(getComputedStyle(el).fontSize) }));
              if (style.weight < 700 || style.size < 10) fail(viewport.name + ' homepage tagline is not bold/readable: ' + JSON.stringify(style));
              else pass(viewport.name + ' homepage tagline is visible, bold and readable: ' + JSON.stringify(style));
            }
          }
          if (route === '/laptops.html') {
            const cards = await page.locator('.catalog-grid .cms-product-card').count();
            if (!cards) fail(viewport.name + ' laptop catalogue did not load CMS product cards');
            else pass(viewport.name + ' laptop catalogue loaded ' + cards + ' CMS product cards');
          }
          if (route === '/tech-videos.html') {
            const cards = await page.locator('.video-page-grid .cms-video-card').count();
            if (!cards) fail(viewport.name + ' Tech Videos page did not load published video cards');
            else pass(viewport.name + ' Tech Videos page loaded ' + cards + ' published video cards');
          }
          if (route.startsWith('/product.html?')) {
            const productName = await page.locator('.cms-product-detail h1').textContent().catch(() => '');
            if (!productName || !productName.includes('HP EliteBook 840 G6')) fail(viewport.name + ' CMS product detail did not render the selected laptop');
            else pass(viewport.name + ' CMS product detail rendered ' + productName.trim());
            const productImage = page.locator('.cms-product-detail .cms-product-main-image');
            if (await productImage.count()) {
              const loaded = await productImage.evaluate(img => img.complete && img.naturalWidth > 0);
              if (!loaded) fail(viewport.name + ' CMS product detail image did not load');
              else pass(viewport.name + ' CMS product detail image loaded');
            } else fail(viewport.name + ' CMS product detail image element is missing');
          }
          if (runtimeErrors.length) fail(viewport.name + ' ' + route + ' JavaScript errors: ' + runtimeErrors.join(' | '));
        } catch (error) {
          fail(viewport.name + ' ' + route + ' test exception: ' + error.message);
        } finally {
          await page.close();
        }
      }
      await context.close();
    }
  } finally {
    await browser.close();
  }
  if (failures.length) {
    console.error('\n' + failures.length + ' browser test(s) failed.');
    process.exit(1);
  }
  console.log('\nAll ElmiTech production browser checks passed.');
})();
