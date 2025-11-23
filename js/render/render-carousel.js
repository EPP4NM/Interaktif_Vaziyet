(function(ns){
  /**
   * Open detail image modal
   */
  ns.openDetailImageModal = function(src) {
    const { detailImageOverlay, detailImageLarge } = ns.dom || {};
    if (!detailImageOverlay || !detailImageLarge) return;
    detailImageLarge.src = src;
    detailImageOverlay.style.display = 'flex';
  };

  /**
   * Render a carousel component with multiple images
   */
  ns.renderCarousel = function(container, images) {
    if (!images || images.length === 0) return;
    
    const carousel = document.createElement('div');
    carousel.className = 'carousel';
    
    const inner = document.createElement('div');
    inner.className = 'carousel-inner';
    
    // Create carousel items
    images.forEach((img, idx) => {
      const item = document.createElement('div');
      item.className = 'carousel-item' + (idx === 0 ? ' active' : '');
      
      const imgEl = document.createElement('img');
      imgEl.src = img.url;
      imgEl.addEventListener('click', () => ns.openDetailImageModal(img.url));
      item.appendChild(imgEl);
      
      if (img.caption && img.caption.trim() !== '') {
        const caption = document.createElement('div');
        caption.className = 'carousel-caption';
        caption.textContent = img.caption;
        item.appendChild(caption);
      }
      
      inner.appendChild(item);
    });
    
    carousel.appendChild(inner);
    
    // Controls for multiple images
    if (images.length > 1) {
      const controls = document.createElement('div');
      controls.className = 'carousel-controls';
      
      // Indicators
      const indicators = document.createElement('div');
      indicators.className = 'carousel-indicators';
      
      images.forEach((_, idx) => {
        const indicator = document.createElement('div');
        indicator.className = 'carousel-indicator' + (idx === 0 ? ' active' : '');
        indicator.addEventListener('click', () => {
          const items = inner.querySelectorAll('.carousel-item');
          const inds = indicators.querySelectorAll('.carousel-indicator');
          items.forEach((it, i) => {
            it.classList.toggle('active', i === idx);
            inds[i].classList.toggle('active', i === idx);
          });
        });
        indicators.appendChild(indicator);
      });
      
      // Previous button
      const prevBtn = document.createElement('button');
      prevBtn.textContent = '◀';
      prevBtn.addEventListener('click', () => {
        const items = Array.from(inner.querySelectorAll('.carousel-item'));
        const activeIdx = items.findIndex(it => it.classList.contains('active'));
        const newIdx = activeIdx === 0 ? items.length - 1 : activeIdx - 1;
        items.forEach((it, i) => it.classList.toggle('active', i === newIdx));
        const inds = indicators.querySelectorAll('.carousel-indicator');
        inds.forEach((ind, i) => ind.classList.toggle('active', i === newIdx));
      });
      
      // Next button
      const nextBtn = document.createElement('button');
      nextBtn.textContent = '▶';
      nextBtn.addEventListener('click', () => {
        const items = Array.from(inner.querySelectorAll('.carousel-item'));
        const activeIdx = items.findIndex(it => it.classList.contains('active'));
        const newIdx = (activeIdx + 1) % items.length;
        items.forEach((it, i) => it.classList.toggle('active', i === newIdx));
        const inds = indicators.querySelectorAll('.carousel-indicator');
        inds.forEach((ind, i) => ind.classList.toggle('active', i === newIdx));
      });
      
      controls.appendChild(prevBtn);
      controls.appendChild(indicators);
      controls.appendChild(nextBtn);
      carousel.appendChild(controls);
    }
    
    container.appendChild(carousel);
  };
})(window.EPP = window.EPP || {});
