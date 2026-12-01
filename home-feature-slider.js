
(() => {
  const root = document.querySelector('.et-feature-slider');
  if (!root) return;
  const slides = [...root.querySelectorAll('.et-feature-slide')];
  const dots = [...root.querySelectorAll('[data-feature-dot]')];
  const count = root.querySelector('.et-feature-count');
  let active = 0, timer = null;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const price = p => p.price ? 'KSh ' + Number(p.price).toLocaleString('en-KE') : (p.priceLabel || 'Ask for today’s price');
  const productUrl = p => '/product.html?slug=' + encodeURIComponent(p.slug || p.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''));
  const videoId = url => { try { const u = new URL(url); return u.searchParams.get('v') || (u.hostname.includes('youtu.be') ? u.pathname.slice(1) : ''); } catch (_) { return ''; } };
  const render = (videos, products) => {
    const pair = root.querySelector('#et-feature-pair');
    const featuredVideo = videos[0];
    const featuredProduct = products.find(p => p.featured && p.published) || products[0];
    if (featuredVideo) {
      const id = videoId(featuredVideo.url);
      const thumb = featuredVideo.thumbnail || (id ? 'https://i.ytimg.com/vi/' + encodeURIComponent(id) + '/hqdefault.jpg' : '');
      pair.innerHTML += '<article class="et-feature-panel"><div class="et-feature-panel-label">Featured ElmiTech tutorial</div><a class="et-feature-media" href="'+esc(featuredVideo.url)+'" target="_blank" rel="noreferrer"><img src="'+esc(thumb)+'" alt="'+esc(featuredVideo.title)+'" loading="lazy"><span class="et-feature-play" aria-hidden="true">▶</span></a><div class="et-feature-panel-copy"><h3>'+esc(featuredVideo.titleSo || featuredVideo.title)+'</h3><p>'+esc(featuredVideo.summarySo || featuredVideo.summary || '')+'</p><a class="et-feature-panel-link" href="'+esc(featuredVideo.url)+'" target="_blank" rel="noreferrer">Watch on YouTube →</a></div></article>';
    }
    if (featuredProduct) {
      const img = Array.isArray(featuredProduct.images) && featuredProduct.images.length ? featuredProduct.images[0] : '';
      pair.innerHTML += '<article class="et-feature-panel"><div class="et-feature-panel-label">Featured from ElmiTech Store</div><a class="et-feature-media" href="'+esc(productUrl(featuredProduct))+'">'+(img?'<img src="'+esc(img)+'" alt="'+esc(featuredProduct.name)+'" loading="lazy">':'<span class="et-feature-product-placeholder">'+esc(featuredProduct.name)+'</span>')+'</a><div class="et-feature-panel-copy"><h3>'+esc(featuredProduct.name)+'</h3><p>'+esc(featuredProduct.description || 'Ask ElmiTech for current unit details and availability.')+'</p><div class="et-feature-meta">'+esc(price(featuredProduct))+'</div><a class="et-feature-panel-link" href="'+esc(productUrl(featuredProduct))+'">View laptop details →</a></div></article>';
    }
    const videoGrid = root.querySelector('#et-feature-video-grid');
    videoGrid.innerHTML = videos.slice(0,5).map(v => {
      const id = videoId(v.url), thumb = v.thumbnail || (id?'https://i.ytimg.com/vi/'+encodeURIComponent(id)+'/hqdefault.jpg':'');
      return '<a class="et-feature-video-card" href="'+esc(v.url)+'" target="_blank" rel="noreferrer"><img src="'+esc(thumb)+'" alt="" loading="lazy"><span><strong>'+esc(v.titleSo || v.title)+'</strong><small>▶ Watch on YouTube</small></span></a>';
    }).join('') || '<div class="et-feature-loading">No published ElmiTech videos are available yet.</div>';
    const productGrid = root.querySelector('#et-feature-product-grid');
    productGrid.innerHTML = products.slice(0,3).map(p => {
      const img = Array.isArray(p.images) && p.images.length ? p.images[0] : '';
      return '<a class="et-feature-product-card" href="'+esc(productUrl(p))+'">'+(img?'<img src="'+esc(img)+'" alt="'+esc(p.name)+'" loading="lazy">':'<span class="et-feature-product-placeholder">'+esc(p.name)+'</span>')+'<span><strong>'+esc(p.name)+'</strong><small>'+esc(price(p))+'</small></span></a>';
    }).join('') || '<div class="et-feature-loading">No published ElmiTech products are available yet.</div>';
  };
  function show(index) {
    active = (index + slides.length) % slides.length;
    slides.forEach((slide,i) => { slide.hidden = i !== active; slide.classList.toggle('is-active',i===active); });
    dots.forEach((dot,i) => { dot.classList.toggle('is-active',i===active); if(i===active) dot.setAttribute('aria-current','true'); else dot.removeAttribute('aria-current'); });
    if(count) count.textContent = String(active+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');
  }
  const stop = () => { if(timer) clearInterval(timer); timer=null; };
  const start = () => { stop(); if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches) timer=setInterval(()=>show(active+1),8000); };
  root.querySelector('[data-feature-prev]').addEventListener('click',()=>{show(active-1);start();});
  root.querySelector('[data-feature-next]').addEventListener('click',()=>{show(active+1);start();});
  dots.forEach(dot=>dot.addEventListener('click',()=>{show(Number(dot.dataset.featureDot));start();}));
  root.addEventListener('mouseenter',stop); root.addEventListener('mouseleave',start);
  root.addEventListener('focusin',stop); root.addEventListener('focusout',start);
  show(0);
  Promise.all([
    fetch('/content/videos.json').then(r=>{if(!r.ok)throw new Error('videos unavailable');return r.json();}),
    fetch('/content/products.json').then(r=>{if(!r.ok)throw new Error('products unavailable');return r.json();})
  ]).then(([v,p])=>{
    const videos=(v.videos||[]).filter(x=>x.published && x.url);
    const products=(p.products||[]).filter(x=>x.published);
    root.querySelector('#et-feature-pair').innerHTML='';
    render(videos,products);
  }).catch(()=>{
    root.querySelector('#et-feature-pair').innerHTML='<div class="et-feature-loading">Featured content could not load. Please use the Shop and YouTube links below.</div>';
    root.querySelector('#et-feature-video-grid').innerHTML='<div class="et-feature-loading">Videos are temporarily unavailable.</div>';
    root.querySelector('#et-feature-product-grid').innerHTML='<div class="et-feature-loading">Products are temporarily unavailable.</div>';
  });
  start();
})();
