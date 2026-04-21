// ═══════════════════════════════════════════════════════════════
//  🚀  DEEP SPACE — VS Code Custom JS Override  v2
//  Changes from v1:
//    - Removed cursor glow (caused lag)
//    - Removed excessive animations
//    - Google Font injection for UI labels
//    - Starfield + shooting stars kept (user liked these)
//    - Click ripple kept (subtle)
//    - Command palette blur kept
// ═══════════════════════════════════════════════════════════════


// ─────────────────────────────────────────────────────────────
// 1. TITLE CLASS — sets window title as a CSS class on workbench
// ─────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function setTitleAttr() {
  if (document.title)
    document.querySelector('.monaco-workbench')?.classList.add(document.title);
  else
    setTimeout(setTitleAttr, 100);
});


// ─────────────────────────────────────────────────────────────
// 2. GOOGLE FONT INJECTION — Space Grotesk for UI labels
//    Falls back gracefully if CSP blocks external fonts
// ─────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {
  try {
    const link = document.createElement('link');
    link.rel  = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600&display=swap';
    document.head.appendChild(link);
  } catch (e) {
    console.log('[Space Theme] Google Font could not load — using system fallback');
  }
});


// ─────────────────────────────────────────────────────────────
// 3. STARFIELD CANVAS
//    - 4 parallax layers of stars
//    - Twinkling via sine-wave opacity
//    - Glow halos on larger stars
//    - Faint nebula blob overlays
//    - Stars drift slowly across the screen
// ─────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {

  // Poll until the workbench is available
  const waitForWB = setInterval(() => {
    const wb = document.querySelector('.monaco-workbench');
    if (!wb) return;
    clearInterval(waitForWB);
    initStarfield(wb);
  }, 200);

  function initStarfield(workbench) {
    const canvas = document.createElement('canvas');
    canvas.id = 'space-starfield';
    workbench.prepend(canvas);

    const ctx = canvas.getContext('2d');

    // Star layer config
    const LAYERS = [
      { count: 200, minSize: 0.3, maxSize: 0.9,  minOp: 0.2, maxOp: 0.6,  color: '#ffffff', drift: 0.04  },
      { count:  90, minSize: 0.7, maxSize: 1.5,  minOp: 0.3, maxOp: 0.75, color: '#ddc8ff', drift: 0.07  },
      { count:  40, minSize: 1.1, maxSize: 2.0,  minOp: 0.4, maxOp: 0.9,  color: '#c77dff', drift: 0.12  },
      { count:  15, minSize: 1.6, maxSize: 2.8,  minOp: 0.5, maxOp: 1.0,  color: '#a8c8ff', drift: 0.18  },
    ];

    // Static nebula blobs (drawn each frame but don't animate independently)
    const BLOBS = [
      { cx: 0.14, cy: 0.22, rx: 0.20, ry: 0.16, color: 'rgba(80,12,160,0.055)'  },
      { cx: 0.78, cy: 0.68, rx: 0.26, ry: 0.20, color: 'rgba(100,40,180,0.045)' },
      { cx: 0.52, cy: 0.15, rx: 0.16, ry: 0.12, color: 'rgba(190,30,220,0.035)' },
      { cx: 0.28, cy: 0.82, rx: 0.18, ry: 0.14, color: 'rgba(60,10,130,0.060)'  },
    ];

    let stars = [];
    let W = 0, H = 0;

    function rand(a, b) { return a + Math.random() * (b - a); }

    function makeStar(layer) {
      return {
        x:      rand(0, W),
        y:      rand(0, H),
        size:   rand(layer.minSize, layer.maxSize),
        baseOp: rand(layer.minOp, layer.maxOp),
        phase:  rand(0, Math.PI * 2),
        speed:  rand(0.3, 1.4),   // twinkle speed
        dx:     rand(-layer.drift, layer.drift),
        dy:     rand(-layer.drift * 0.3, layer.drift * 0.3),
        color:  layer.color,
      };
    }

    function buildStars() {
      stars = [];
      LAYERS.forEach(layer => {
        for (let i = 0; i < layer.count; i++) stars.push(makeStar(layer));
      });
    }

    function resize() {
      W = canvas.width  = window.innerWidth;
      H = canvas.height = window.innerHeight;
      buildStars();
    }

    window.addEventListener('resize', resize);
    resize();

    let t = 0;

    function drawFrame() {
      ctx.clearRect(0, 0, W, H);
      t += 0.006;

      // Nebula blobs
      BLOBS.forEach(b => {
        const gx = b.cx * W;
        const gy = b.cy * H;
        const rw = b.rx * W;
        const rh = b.ry * H;
        const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, rw);
        g.addColorStop(0, b.color);
        g.addColorStop(1, 'transparent');
        ctx.save();
        ctx.scale(1, rh / rw);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(gx, gy * (rw / rh), rw, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Stars
      stars.forEach(s => {
        const twinkle = 0.5 + 0.5 * Math.sin(t * s.speed + s.phase);
        const op = s.baseOp * (0.25 + 0.75 * twinkle);

        // Outer glow for larger stars
        if (s.size > 1.2) {
          const glow = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.size * 3.5);
          glow.addColorStop(0, s.color.replace(')', `, ${op * 0.6})`).replace('rgb', 'rgba'));
          glow.addColorStop(1, 'transparent');
          ctx.save();
          ctx.globalAlpha = 1;
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * 3.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Star core
        ctx.save();
        ctx.globalAlpha = op;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Drift
        s.x += s.dx;
        s.y += s.dy;
        if (s.x > W + 5) s.x = -5;
        if (s.x < -5)    s.x = W + 5;
        if (s.y > H + 5) s.y = -5;
        if (s.y < -5)    s.y = H + 5;
      });

      requestAnimationFrame(drawFrame);
    }

    drawFrame();
  }
});


// ─────────────────────────────────────────────────────────────
// 4. SHOOTING STARS — random interval streaks
// ─────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {

  function spawnStar() {
    const wb = document.querySelector('.monaco-workbench');
    if (!wb) return scheduleNext();

    const el    = document.createElement('div');
    el.className = 'space-shooting-star';

    const angle = 20 + Math.random() * 22;           // degrees (downward diagonal)
    const startX = Math.random() * window.innerWidth  * 0.75;
    const startY = Math.random() * window.innerHeight * 0.45;

    el.style.left      = startX + 'px';
    el.style.top       = startY + 'px';
    el.style.setProperty('--angle', angle + 'deg');
    el.style.transform = `rotate(${angle}deg)`;

    wb.appendChild(el);
    el.addEventListener('animationend', () => el.remove());

    scheduleNext();
  }

  function scheduleNext() {
    setTimeout(spawnStar, 5000 + Math.random() * 13000);
  }

  // Wait for workbench, then start
  const wait = setInterval(() => {
    if (document.querySelector('.monaco-workbench')) {
      clearInterval(wait);
      setTimeout(spawnStar, 3000);
    }
  }, 300);
});


// ─────────────────────────────────────────────────────────────
// 5. CLICK RIPPLE — subtle cosmic burst on click
// ─────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {
  document.addEventListener('click', function (e) {
    const wb = document.querySelector('.monaco-workbench');
    if (!wb) return;

    const ripple       = document.createElement('div');
    ripple.className   = 'space-ripple';
    ripple.style.left  = e.clientX + 'px';
    ripple.style.top   = e.clientY + 'px';
    wb.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  }, true);
});


// ─────────────────────────────────────────────────────────────
// 6. COMMAND PALETTE BLUR OVERLAY
// ─────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {

  const PALETTE_SEL  = '.quick-input-widget';
  const BLUR_ID      = 'command-blur';
  const WB_SEL       = '.monaco-workbench';
  const FADE_MS      = 160;

  let paletteEl = null;
  let observer  = null;

  function addBlur() {
    const wb = document.querySelector(WB_SEL);
    if (!wb) return;

    document.getElementById(BLUR_ID)?.remove();

    const overlay = document.createElement('div');
    overlay.id = BLUR_ID;

    Object.assign(overlay.style, {
      position:        'fixed',
      inset:           '0',
      zIndex:          '98',
      background:      'rgba(2, 0, 8, 0.38)',
      transition:      `opacity ${FADE_MS}ms ease-out`,
      opacity:         '0',
      pointerEvents:   'auto',
    });

    overlay.addEventListener('click', removeBlur);
    wb.appendChild(overlay);

    // Double rAF for reliable fade-in across browsers
    requestAnimationFrame(() => requestAnimationFrame(() => {
      overlay.style.opacity = '1';
    }));
  }

  function removeBlur() {
    const el = document.getElementById(BLUR_ID);
    if (!el) return;
    el.style.opacity = '0';
    setTimeout(() => el.remove(), FADE_MS);
  }

  function setupObserver() {
    if (!paletteEl || observer) return;

    observer = new MutationObserver(mutations => {
      for (const m of mutations) {
        if (m.type !== 'attributes' || m.attributeName !== 'style') continue;
        const visible = window.getComputedStyle(paletteEl).display !== 'none';
        if (visible) addBlur(); else removeBlur();
      }
    });

    observer.observe(paletteEl, { attributes: true, attributeFilter: ['style'] });
  }

  // Poll until palette element exists
  const findPalette = setInterval(() => {
    paletteEl = document.querySelector(PALETTE_SEL);
    if (!paletteEl) return;
    clearInterval(findPalette);

    if (window.getComputedStyle(paletteEl).display !== 'none') addBlur();
    setupObserver();
  }, 500);

  // Keyboard shortcuts
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'p')
      setTimeout(addBlur, 0);
    else if (e.key === 'Escape' || e.key === 'Esc')
      removeBlur();
  }, true);
});
