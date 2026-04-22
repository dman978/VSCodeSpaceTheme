// ─────────────────────────────────────────────────────────────
// STARFIELD CANVAS
// Creates a layered parallax starfield with twinkling
// ─────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {

  // ── wait for workbench ──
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

    // ── config ──
    const LAYERS = [
      { count: 50, size: [0.4, 1.0], speed: 0.005, opacity: [0.3, 0.65],  color: '#ffffff' }, // original 180
      { count: 26,  size: [0.8, 1.6], speed: 0.012, opacity: [0.4, 0.85],  color: '#e0aaff' }, //original 80
      { count: 14,  size: [1.2, 2.2], speed: 0.02,  opacity: [0.5, 1.0],   color: '#c77dff' }, // original 35
      { count: 5,  size: [1.8, 3.0], speed: 0.03,  opacity: [0.6, 1.0],   color: '#a0c4ff' }, // original 12
    ];

    // ── star state ──
    let stars = [];
    let W = 0, H = 0;

    function rand(min, max) { return min + Math.random() * (max - min); }

    function createStar(layer, i) {
      return {
        layer,
        x:      rand(0, W),
        y:      rand(0, H),
        size:   rand(layer.size[0], layer.size[1]),
        baseOp: rand(layer.opacity[0], layer.opacity[1]),
        phase:  rand(0, Math.PI * 2),
        twinkleSpeed: rand(0.4, 1.8),
        color:  layer.color,
        drift:  rand(-0.08, 0.08),
      };
    }

    function resize() {
      W = canvas.width  = window.innerWidth;
      H = canvas.height = window.innerHeight;
      stars = [];
      LAYERS.forEach(layer => {
        for (let i = 0; i < layer.count; i++) stars.push(createStar(layer, i));
      });
    }

    window.addEventListener('resize', resize);
    resize();

    // ── nebula blobs (static) ──
    const blobs = [
      { x: 0.15, y: 0.25, rx: 0.22, ry: 0.18, color: 'rgba(123,47,190,0.06)' },
      { x: 0.75, y: 0.65, rx: 0.28, ry: 0.22, color: 'rgba(108,99,255,0.05)' },
      { x: 0.55, y: 0.20, rx: 0.18, ry: 0.14, color: 'rgba(224,64,251,0.04)' },
      { x: 0.30, y: 0.80, rx: 0.20, ry: 0.16, color: 'rgba(74,14,143,0.07)' },
    ];

    let t = 0;
    let raf;

    function drawFrame() {
      ctx.clearRect(0, 0, W, H);
      t += 0.008;

      // nebula blobs
      blobs.forEach(b => {
        const gx = b.x * W, gy = b.y * H;
        const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, b.rx * W);
        g.addColorStop(0, b.color);
        g.addColorStop(1, 'transparent');
        ctx.save();
        ctx.scale(1, b.ry / b.rx);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(gx, gy * (b.rx / b.ry), b.rx * W, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // stars
      stars.forEach(s => {
        const twinkle = 0.5 + 0.5 * Math.sin(t * s.twinkleSpeed + s.phase);
        const op = s.baseOp * (0.3 + 0.7 * twinkle);
        ctx.save();
        ctx.globalAlpha = op;

        // glow for bigger stars
        if (s.size > 1.5) {
          const glow = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.size * 4);
          glow.addColorStop(0, s.color);
          glow.addColorStop(1, 'transparent');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * 4, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // drift
        s.x += s.drift;
        if (s.x > W + 4) s.x = -4;
        if (s.x < -4)    s.x = W + 4;
      });

      raf = requestAnimationFrame(drawFrame);
    }

    drawFrame();
  }
});