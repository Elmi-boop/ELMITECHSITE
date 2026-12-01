(() => {
  const track=document.getElementById('et-slider-track');
  const dots=document.getElementById('et-slider-dots');
  const count=document.getElementById('et-slider-count');
  if(!track||!dots||!count)return;
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money=value=>{const n=Number(value);return Number.isFinite(n)&&n>0?'KSh '+n.toLocaleString('en-KE'):'Ask us for today’s price';};
  const specList=p=>{const s=p?.specifications||{};return [s.processor,s.memory,s.storage,s.display].filter(Boolean).slice(0,4);};
  const slides=[];
  let active=0;
  const videoCard=(v,label)=>'<div class="et-slide-feature"><a href="'+esc(v.url)+'" target="_blank" rel="noopener noreferrer" aria-label="Watch '+esc(v.title)+' on YouTube"><img src="'+esc(v.thumbnail||'')+'" alt="'+esc(v.title)+' thumbnail" loading="lazy"><div class="et-feature-meta"><span><strong>'+esc(v.title)+'</strong><small>'+esc(v.summary||label||'Watch this ElmiTech tutorial on YouTube')+'</small></span><span class="et-feature-play" aria-hidden="true">▶</span></div></a></div>';
  const productPanel=p=>{
    const specs=specList(p);
    const image=(p.images||[]).find(x=>x)||'';
    const photo=image?'<div class="et-slide-product-visual"><img src="'+esc(image)+'" alt="'+esc(p.name)+' product photo" loading="lazy"></div>':'<div class="et-slide-product-visual"><div class="et-product-panel"><h2>'+esc(p.name)+'</h2><p>Ask ElmiTech for actual-unit photos and confirmed specifications.</p></div></div>';
    const price=money(p.price);
    const ask='https://wa.me/'+esc(p.whatsappNumber||'254729111898')+'?text='+encodeURIComponent('Hello ElmiTech, I am interested in '+p.name+'. Please confirm current price, stock and actual-unit photos.');
    return '<div class="et-product-feature-row"><div class="et-product-panel"><span class="et-slide-eyebrow">FEATURED LAPTOP · '+esc(p.condition||'')+'</span><h2>'+esc(p.name)+'</h2><p>'+esc(p.description||'Selected technology from ElmiTech.')+'</p><div class="et-product-specs">'+(specs.length?specs.map(x=>'<span>'+esc(x)+'</span>').join(''):'<span>Ask for confirmed specifications</span>')+'</div><div class="et-product-price">'+esc(price)+'</div><div class="et-product-note">'+esc(p.priceLabel||'Confirm today’s price and availability on WhatsApp.')+'</div><div class="et-slide-actions"><a class="et-slide-cta et-slide-cta-gold" href="laptops.html">View laptop ↗</a><a class="et-slide-cta et-slide-cta-outline" href="'+ask+'" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a></div></div>'+photo+'</div>;
  };
  const render=()=>{
    track.innerHTML=slides.map((s,i)=>'<article class="et-slide" data-slide="'+i+'" '+(i===active?'':'hidden')+'>'+s+'</article>').join('');
    dots.innerHTML=slides.map((_,i)=>'<button type="button" class="et-slider-dot" data-dot="'+i+'" aria-label="Show slide '+(i+1)+'" aria-current="'+(i===active?'true':'false')+'"></button>').join('');
    count.textContent=String(active+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');
  };
  const go=i=>{active=(i+slides.length)%slides.length;render();};
  document.getElementById('et-slide-prev')?.addEventListener('click',()=>go(active-1));
  document.getElementById('et-slide-next')?.addEventListener('click',()=>go(active+1));
  dots.addEventListener('click',e=>{const b=e.target.closest('[data-dot]');if(b)go(Number(b.dataset.dot));});
  fetch('content/products.json').then(r=>{if(!r.ok)throw Error('products unavailable');return r.json();}).then(productsData=>
    fetch('content/videos.json').then(r=>{if(!r.ok)throw Error('videos unavailable');return r.json();}).then(videoData=>{
      const products=(productsData.products||[]).filter(p=>p.published!==false&&p.category?.toLowerCase().includes('laptop'));
      const videos=(videoData.videos||[]).filter(v=>v.published!==false&&v.url&&v.thumbnail);
      const product=products.find(p=>p.featured&&p.images?.length)||products.find(p=>p.images?.length)||products[0];
      const video=videos[0];
      const otherVideo=videos.find(v=>v.url!==video?.url)||video;
      if(video&&product){
        slides.push('<div class="et-slide-copy"><span class="et-slide-eyebrow">ELMITECH · LEARN & SHOP</span><h1>Learn something useful.<br><em>Find your next laptop.</em></h1><p>Practical tutorials from our YouTube channel and selected laptops from the ElmiTech store.</p><div class="et-slide-actions"><a class="et-slide-cta et-slide-cta-gold" href="tech-videos.html">Explore tutorials ↗</a><a class="et-slide-cta et-slide-cta-outline" href="laptops.html">Shop laptops ↗</a></div><div class="et-slide-proof"><span>Real ElmiTech videos</span><span>Published store products</span><span>Local WhatsApp support</span></div></div>'+videoCard(video,'Featured ElmiTech tutorial')+productPanel(product));
      }
      if(video){
        slides.push('<div class="et-slide-copy"><span class="et-slide-eyebrow">ELMITECH · WATCH & LEARN</span><h2>Tech made simple.<br><em>Learn with ElmiTech.</em></h2><p>Watch practical laptop, iPhone and computer tutorials from the ElmiTech YouTube channel.</p><div class="et-slide-actions"><a class="et-slide-cta et-slide-cta-gold" href="tech-videos.html">All ElmiTech videos ↗</a><a class="et-slide-cta et-slide-cta-outline" href="https://www.youtube.com/@elmitech" target="_blank" rel="noopener noreferrer">YouTube channel ↗</a></div><div class="et-slide-proof"><span>Somali tech tutorials</span><span>Practical step-by-step tips</span></div></div>'+videoCard(otherVideo,'Another tutorial from ElmiTech'));
      }
      if(product){
        slides.push('<div class="et-slide-copy"><span class="et-slide-eyebrow">ELMITECH · SHOP TECHNOLOGY</span><h2>Choose your next<br><em>work companion.</em></h2><p>Browse selected laptops listed by ElmiTech. Confirm the current price, stock and exact-unit details before ordering.</p><div class="et-slide-actions"><a class="et-slide-cta et-slide-cta-gold" href="laptops.html">Browse all laptops ↗</a></div><div class="et-slide-proof"><span>Product details from our store</span><span>WhatsApp enquiries</span></div></div>'+productPanel(product));
      }
      if(!slides.length)throw Error('No published slider content');
      render();
    })
  ).catch(()=>{
    track.innerHTML='<article class="et-slide et-slide-empty"><div class="et-slide-copy"><span class="et-slide-eyebrow">ELMITECH · LEARN & SHOP</span><h1>Practical tech.<br><em>Trusted laptops.</em></h1><p>Explore ElmiTech videos and browse the laptops listed in our store.</p><div class="et-slide-actions"><a class="et-slide-cta et-slide-cta-gold" href="tech-videos.html">Watch tutorials ↗</a><a class="et-slide-cta et-slide-cta-outline" href="laptops.html">Shop laptops ↗</a></div></div></article>';
    dots.innerHTML='';count.textContent='ELMITECH';
  });
  let startX=0;
  track.addEventListener('touchstart',e=>{startX=e.changedTouches[0].clientX;},{passive:true});
  track.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>55)go(active+(dx<0?1:-1));},{passive:true});
})();