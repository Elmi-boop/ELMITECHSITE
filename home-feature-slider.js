(() => {
  const root = document.querySelector('.et-feature-slider');
  if (!root) return;
  const slides = [...root.querySelectorAll('.et-feature-slide')];
  const dots = [...root.querySelectorAll('[data-feature-dot]')];
  const count = root.querySelector('.et-feature-count');
  if (!slides.length || dots.length !== slides.length) return;
  let active = 0, timer = null;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function show(index) {
    active = (index + slides.length) % slides.length;
    slides.forEach((slide,i) => { slide.hidden = i !== active; slide.classList.toggle('is-active',i === active); });
    dots.forEach((dot,i) => { dot.classList.toggle('is-active',i === active); if(i === active) dot.setAttribute('aria-current','true'); else dot.removeAttribute('aria-current'); });
    if(count) count.textContent = String(active+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');
  }
  function stop(){ if(timer) window.clearInterval(timer); timer=null; }
  function start(){ stop(); if(!reducedMotion.matches) timer=window.setInterval(()=>show(active+1),7000); }
  root.querySelector('[data-feature-prev]')?.addEventListener('click',()=>{show(active-1);start();});
  root.querySelector('[data-feature-next]')?.addEventListener('click',()=>{show(active+1);start();});
  dots.forEach(dot=>dot.addEventListener('click',()=>{show(Number(dot.dataset.featureDot));start();}));
  root.addEventListener('mouseenter',stop); root.addEventListener('mouseleave',start);
  root.addEventListener('focusin',stop); root.addEventListener('focusout',start);
  reducedMotion.addEventListener?.('change',start);
  show(0); start();
})();