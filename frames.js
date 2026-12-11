(() => {
  // First resize all segments uniformly to the same physical height.
  // Only then stretch the middle horizontally: CSS's independent, anisotropic
  // downsampling otherwise gives the centre different highlights at each zoom.
  const names = ['left', 'middle', 'right'];
  Promise.all(names.map(name => new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = `assets/frameadd_${name}.webp`;
  }))).then(images => {
    const targets = [...document.querySelectorAll('.button-frame')].map(frame => {
      const canvas = document.createElement('canvas');
      frame.append(canvas);
      return { frame, canvas };
    });
    function render() {
      const dpr = window.devicePixelRatio || 1;
      for (const { frame, canvas } of targets) {
        const rect = frame.getBoundingClientRect();
        const w = Math.round(rect.width * dpr), h = Math.round(rect.height * dpr);
        if (!w || !h) continue;
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        const cap = Math.min(h, Math.floor(w / 2));
        const xs = [0, cap, w - cap, w];
        images.forEach((img, i) => {
          const scaled = document.createElement('canvas');
          scaled.width = Math.round(img.width * h / img.height);
          scaled.height = h;
          const sample = scaled.getContext('2d');
          sample.imageSmoothingEnabled = true;
          sample.imageSmoothingQuality = 'high';
          sample.drawImage(img, 0, 0, scaled.width, h);
          ctx.drawImage(scaled, xs[i], 0, xs[i + 1] - xs[i], h);
        });
        frame.classList.add('ready');
      }
    }
    const observer = new ResizeObserver(render);
    targets.forEach(({ frame }) => observer.observe(frame));
    window.addEventListener('resize', render);
    function watchDpr() {
      matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`).addEventListener('change', () => {
        render(); watchDpr();
      }, { once: true });
    }
    watchDpr(); render();
  }).catch(() => { /* Keep the CSS frame if an image cannot be loaded. */ });
})();
