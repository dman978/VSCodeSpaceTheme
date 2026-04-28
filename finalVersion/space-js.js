document.addEventListener('DOMContentLoaded', function () {
  const waitForWorkbench = setInterval(() => {
    const wb = document.querySelector('.monaco-workbench');
    if (!wb) return;
    clearInterval(waitForWorkbench);
    initStarfield(wb);
  }, 200);

  function initStarfield(workbench) {
    const canvas = document.createElement('canvas');
    canvas.id = 'space-starfield';
    workbench.prepend(canvas);
    const ctx = canvas.getContext('2d');

    // --- fewer stars, smaller sizes, no per‑star gradients ---
    const LAYERS = [
      { count: 40, size: [0.4, 1.0], speed: 0.005, opacity: [0.3, 0.65], color: '#ffffff' },
      { count: 20, size: [0.8, 1.6], speed: 0.012, opacity: [0.4, 0.85], color: '#e0aaff' },
      { count: 10, size: [1.2, 2.2], speed: 0.02,  opacity: [0.5, 1.0],  color: '#c77dff' },
      { count: 4,  size: [1.8, 3.0], speed: 0.03,  opacity: [0.6, 1.0],  color: '#a0c4ff' },
    ];  // total 74 stars

    let stars = [];
    let W = 0, H = 0;

    // --- Offscreen canvas for static nebula ---
    let nebulaImage = null; // will store an ImageBitmap or Canvas

    function rand(min, max) { return min + Math.random() * (max - min); }

    function createStar(layer) {
      return {
        layer,
        x:      rand(0, W),
        y:      rand(0, H),
        size:   rand(layer.size[0], layer.size[1]),
        baseOp: rand(layer.opacity[0], layer.opacity[1]),
        phase:  rand(0, Math.PI * 2),
        twinkleSpeed: rand(0.6, 1.5),
        color:  layer.color,
        drift:  rand(-0.06, 0.06),
      };
    }

    // --- Draw nebula blobs to an offscreen canvas and store as image ---
    function renderNebulaOffscreen(width, height) {
      const offCanvas = document.createElement('canvas');
      offCanvas.width = width;
      offCanvas.height = height;
      const offCtx = offCanvas.getContext('2d');
      offCtx.clearRect(0, 0, width, height);

      const blobs = [
        { x: 0.15, y: 0.25, rx: 0.22, ry: 0.18, color: 'rgba(123,47,190,0.06)' },
        { x: 0.75, y: 0.65, rx: 0.28, ry: 0.22, color: 'rgba(108,99,255,0.05)' },
        { x: 0.55, y: 0.20, rx: 0.18, ry: 0.14, color: 'rgba(224,64,251,0.04)' },
        { x: 0.30, y: 0.80, rx: 0.20, ry: 0.16, color: 'rgba(74,14,143,0.07)' },
      ];
      blobs.forEach(b => {
        const gx = b.x * width, gy = b.y * height;
        const grad = offCtx.createRadialGradient(gx, gy, 0, gx, gy, b.rx * width);
        grad.addColorStop(0, b.color);
        grad.addColorStop(1, 'transparent');
        offCtx.save();
        offCtx.scale(1, b.ry / b.rx);
        offCtx.fillStyle = grad;
        offCtx.beginPath();
        offCtx.arc(gx, gy * (b.rx / b.ry), b.rx * width, 0, Math.PI * 2);
        offCtx.fill();
        offCtx.restore();
      });
      return offCanvas;
    }

    function resize() {
      W = canvas.width  = window.innerWidth;
      H = canvas.height = window.innerHeight;
      stars = [];
      LAYERS.forEach(layer => {
        for (let i = 0; i < layer.count; i++) stars.push(createStar(layer));
      });
      // Redraw static nebula at new size
      const nebulaCanvas = renderNebulaOffscreen(W, H);
      nebulaImage = nebulaCanvas; // store directly (could also use createImageBitmap)
    }

    window.addEventListener('resize', () => { resize(); });
    resize();

    let t = 0;
    let raf;

    function drawFrame() {
      // Clear the canvas (transparent)
      ctx.clearRect(0, 0, W, H);

      // Draw the static nebula (once per frame, but it's just a copy operation)
      if (nebulaImage) {
        ctx.drawImage(nebulaImage, 0, 0);
      }

      t += 0.008;

      stars.forEach(s => {
        const twinkle = 0.5 + 0.5 * Math.sin(t * s.twinkleSpeed + s.phase);
        let op = s.baseOp * (0.3 + 0.7 * twinkle);
        if (op > 0.95) op = 0.95;

        // Glow for larger stars (solid circles, no gradient)
        if (s.size > 1.5) {
          ctx.globalAlpha = op * 0.15;
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * 2.5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.globalAlpha = op;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();

        // Horizontal drift
        s.x += s.drift;
        if (s.x > W + 10) s.x = -10;
        if (s.x < -10)    s.x = W + 10;
      });

      ctx.globalAlpha = 1.0;
      raf = requestAnimationFrame(drawFrame);
    }

    drawFrame();
  }
});