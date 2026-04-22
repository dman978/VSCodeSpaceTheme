// ═══════════════════════════════════════════════════════════════
//  🚀  DEEP SPACE — VS Code Custom JS Override
// ═══════════════════════════════════════════════════════════════

// ── Set title class on workbench ──────────────────────────────
document.addEventListener('DOMContentLoaded', function setTitleAttr() {
  if (document.title)
    document.querySelector('.monaco-workbench').classList.add(document.title);
  else
    setTimeout(setTitleAttr, 100);
});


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
      { count: 180, size: [0.4, 1.0], speed: 0.005, opacity: [0.3, 0.65],  color: '#ffffff' },
      { count: 80,  size: [0.8, 1.6], speed: 0.012, opacity: [0.4, 0.85],  color: '#e0aaff' },
      { count: 35,  size: [1.2, 2.2], speed: 0.02,  opacity: [0.5, 1.0],   color: '#c77dff' },
      { count: 12,  size: [1.8, 3.0], speed: 0.03,  opacity: [0.6, 1.0],   color: '#a0c4ff' },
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


// ─────────────────────────────────────────────────────────────
// SHOOTING STARS — random timed events
// ─────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {
  function spawnShootingStar() {
    const star = document.createElement('div');
    star.className = 'space-shooting-star';

    const startX = Math.random() * window.innerWidth * 0.7;
    const startY = Math.random() * window.innerHeight * 0.4;
    const length = 80 + Math.random() * 160;
    const angle  = 20 + Math.random() * 25;  // degrees

    star.style.left     = startX + 'px';
    star.style.top      = startY + 'px';
    star.style.width    = '2px';
    star.style.transform = `rotate(${angle}deg)`;

    document.querySelector('.monaco-workbench')?.appendChild(star);

    star.addEventListener('animationend', () => star.remove());

    // Schedule next
    const next = 4000 + Math.random() * 12000;
    setTimeout(spawnShootingStar, next);
  }

  // Initial delay so UI loads first
  const wb = () => document.querySelector('.monaco-workbench');
  const wait = setInterval(() => {
    if (wb()) {
      clearInterval(wait);
      setTimeout(spawnShootingStar, 2500);
    }
  }, 300);
});


// ─────────────────────────────────────────────────────────────
// CLICK RIPPLE — cosmic burst on every click
// ─────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {
  document.addEventListener('click', function (e) {
    const ripple = document.createElement('div');
    ripple.className = 'space-ripple';
    ripple.style.left = e.clientX + 'px';
    ripple.style.top  = e.clientY + 'px';

    document.querySelector('.monaco-workbench')?.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  }, true);
});


// ─────────────────────────────────────────────────────────────
// COMMAND PALETTE BLUR OVERLAY
// ─────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {

  const COMMAND_WIDGET_SELECTOR  = '.quick-input-widget';
  const BLUR_ELEMENT_ID          = 'command-blur';
  const TARGET_CONTAINER_SELECTOR= '.monaco-workbench';
  const POLLING_INTERVAL_MS      = 500;
  const SHOW_DELAY_MS            = 0;
  const FADE_DURATION_MS         = 180;

  let commandDialog = null;
  let observer      = null;

  function addBlur() {
    const targetDiv = document.querySelector(TARGET_CONTAINER_SELECTOR);
    if (!targetDiv) return;

    const existing = document.getElementById(BLUR_ELEMENT_ID);
    if (existing) existing.remove();

    const el = document.createElement('div');
    el.id = BLUR_ELEMENT_ID;

    // Space-tinted blur overlay
    Object.assign(el.style, {
      position:        'fixed',
      inset:           '0',
      zIndex:          '99',
      backgroundColor: 'rgba(4, 1, 15, 0.35)',
      backdropFilter:  'blur(8px)',
      webkitBackdropFilter: 'blur(8px)',
      transition:      `opacity ${FADE_DURATION_MS}ms ease-out`,
      opacity:         '0',
      // Subtle animated gradient shimmer on the overlay
      background: 'radial-gradient(ellipse at 50% 40%, rgba(74,14,143,0.18) 0%, rgba(4,1,15,0.4) 70%)',
    });

    el.addEventListener('click', handleEscape);
    targetDiv.appendChild(el);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => { el.style.opacity = '1'; });
    });
  }

  function handleEscape() {
    const el = document.getElementById(BLUR_ELEMENT_ID);
    if (el) {
      el.style.opacity = '0';
      setTimeout(() => el.remove(), FADE_DURATION_MS);
    }
  }

  function setupObserver() {
    if (!commandDialog || observer) return;

    observer = new MutationObserver(mutations => {
      mutations.forEach(m => {
        if (m.type === 'attributes' && m.attributeName === 'style') {
          const visible = window.getComputedStyle(commandDialog).display !== 'none';
          if (!visible) handleEscape();
          else addBlur();
        }
      });
    });

    observer.observe(commandDialog, { attributes: true, attributeFilter: ['style'] });
  }

  const checkEl = setInterval(() => {
    commandDialog = document.querySelector(COMMAND_WIDGET_SELECTOR);
    if (!commandDialog) return;

    clearInterval(checkEl);
    if (window.getComputedStyle(commandDialog).display !== 'none') addBlur();
    setupObserver();
  }, POLLING_INTERVAL_MS);

  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'p')
      setTimeout(addBlur, SHOW_DELAY_MS);
    else if (e.key === 'Escape' || e.key === 'Esc')
      handleEscape();
  }, true);
});


// ─────────────────────────────────────────────────────────────
// CURSOR GLOW — custom neon crosshair trail
// ─────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {
  // Only runs once workbench is ready
  const waitWB = setInterval(() => {
    const wb = document.querySelector('.monaco-workbench');
    if (!wb) return;
    clearInterval(waitWB);

    const glow = document.createElement('div');
    glow.id = 'space-cursor-glow';
    Object.assign(glow.style, {
      position:        'fixed',
      width:           '28px',
      height:          '28px',
      borderRadius:    '50%',
      pointerEvents:   'none',
      zIndex:          '9998',
      transform:       'translate(-50%, -50%)',
      background:      'radial-gradient(circle, rgba(157,78,221,0.35) 0%, transparent 70%)',
      filter:          'blur(4px)',
      transition:      'left 0.06s ease, top 0.06s ease',
      willChange:      'left, top',
    });
    wb.appendChild(glow);

    document.addEventListener('mousemove', e => {
      glow.style.left = e.clientX + 'px';
      glow.style.top  = e.clientY + 'px';
    });

    // Expand on mousedown
    document.addEventListener('mousedown', () => {
      glow.style.width  = '48px';
      glow.style.height = '48px';
      glow.style.background = 'radial-gradient(circle, rgba(224,64,251,0.45) 0%, transparent 70%)';
    });
    document.addEventListener('mouseup', () => {
      glow.style.width  = '28px';
      glow.style.height = '28px';
      glow.style.background = 'radial-gradient(circle, rgba(157,78,221,0.35) 0%, transparent 70%)';
    });
  }, 300);
});
