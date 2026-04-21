// ═══════════════════════════════════════════════════════════════
//  🚀  DEEP SPACE — VS Code Custom JS  v3
//
//  What's here:
//    1. Title class on workbench (for app-specific CSS targeting)
//    2. Space Grotesk font injection (link tag, survives VS Code CSP)
//    3. Starfield canvas — layered parallax stars with twinkling
//    4. Shooting stars — random timed streaks across the top
//    5. Command palette blur overlay
//
//  Removed vs v1/v2:
//    - Click ripple effect (caused lag)
//    - Cursor glow (caused lag)
// ═══════════════════════════════════════════════════════════════


// ─────────────────────────────────────────────────────────────
// 1. TITLE CLASS
// ─────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function setTitleAttr() {
  if (document.title)
    document.querySelector('.monaco-workbench')?.classList.add(document.title);
  else
    setTimeout(setTitleAttr, 100);
});


// ─────────────────────────────────────────────────────────────
// 2. FONT INJECTION — injects Space Grotesk via <link> tag.
//    Works even when CSS @import is blocked by VS Code's CSP.
// ─────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {
  if (document.querySelector('#space-grotesk-font')) return;
  const link  = document.createElement('link');
  link.id     = 'space-grotesk-font';
  link.rel    = 'stylesheet';
  link.href   = 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600&display=swap';
  document.head.appendChild(link);
});


// ─────────────────────────────────────────────────────────────
// 3. STARFIELD CANVAS
//    Renders onto a <canvas> prepended to .monaco-workbench.
//    Four parallax star layers with sine-wave twinkling,
//    radial glow halos on larger stars, and slow drift.
//    Faint nebula blob overlays at fixed positions.
// ─────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {

  const LAYERS = [
    { count: 210, minSz: 0.3, maxSz: 0.9,  minOp: 0.18, maxOp: 0.55, col: '#ffffff', drift: 0.03 },
    { count:  95, minSz: 0.6, maxSz: 1.4,  minOp: 0.28, maxOp: 0.70, col: '#ddc8ff', drift: 0.06 },
    { count:  45, minSz: 1.0, maxSz: 2.0,  minOp: 0.38, maxOp: 0.88, col: '#c77dff', drift: 0.11 },
    { count:  18, minSz: 1.5, maxSz: 2.8,  minOp: 0.50, maxOp: 1.00, col: '#a8c8ff', drift: 0.17 },
  ];

  // Fixed nebula blobs — painted every frame, no animation
  const BLOBS = [
    { cx: 0.12, cy: 0.20, rx: 0.22, ry: 0.17, c: 'rgba(85,10,175,0.07)'  },
    { cx: 0.80, cy: 0.70, rx: 0.28, ry: 0.22, c: 'rgba(110,35,195,0.06)' },
    { cx: 0.55, cy: 0.10, rx: 0.18, ry: 0.13, c: 'rgba(200,40,245,0.04)' },
    { cx: 0.25, cy: 0.88, rx: 0.20, ry: 0.15, c: 'rgba(65,12,145,0.07)'  },
  ];

  let stars = [], W = 0, H = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);

  function mkStar(l) {
    return {
      x: rnd(0, W), y: rnd(0, H),
      sz:   rnd(l.minSz, l.maxSz),
      op:   rnd(l.minOp, l.maxOp),
      ph:   rnd(0, Math.PI * 2),
      spd:  rnd(0.3, 1.5),
      dx:   rnd(-l.drift, l.drift),
      dy:   rnd(-l.drift * 0.28, l.drift * 0.28),
      col:  l.col,
    };
  }

  function build() {
    stars = [];
    LAYERS.forEach(l => { for (let i = 0; i < l.count; i++) stars.push(mkStar(l)); });
  }

  function resize() {
    canvas.width  = W = window.innerWidth;
    canvas.height = H = window.innerHeight;
    build();
  }

  // Wait until workbench is in the DOM
  const waitWB = setInterval(() => {
    const wb = document.querySelector('.monaco-workbench');
    if (!wb) return;
    clearInterval(waitWB);

    const canvas = document.createElement('canvas');
    canvas.id    = 'space-starfield';
    wb.prepend(canvas);
    const ctx = canvas.getContext('2d');

    window.addEventListener('resize', resize.bind(null, canvas));
    resize();

    let t = 0;

    (function frame() {
      ctx.clearRect(0, 0, W, H);
      t += 0.006;

      // Nebula blobs
      BLOBS.forEach(b => {
        const gx = b.cx * W, gy = b.cy * H, rw = b.rx * W;
        const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, rw);
        g.addColorStop(0, b.c);
        g.addColorStop(1, 'transparent');
        ctx.save();
        ctx.scale(1, (b.ry * H) / rw);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(gx, gy * (rw / (b.ry * H)), rw, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Stars
      stars.forEach(s => {
        const tw = 0.5 + 0.5 * Math.sin(t * s.spd + s.ph);
        const op = s.op * (0.25 + 0.75 * tw);

        // Glow halo for larger stars
        if (s.sz > 1.1) {
          const gr = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.sz * 3.8);
          gr.addColorStop(0, `rgba(${hexToRgb(s.col)},${(op * 0.55).toFixed(2)})`);
          gr.addColorStop(1, 'transparent');
          ctx.save();
          ctx.fillStyle = gr;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.sz * 3.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Core dot
        ctx.save();
        ctx.globalAlpha = op;
        ctx.fillStyle = s.col;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.sz, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Drift
        s.x += s.dx;  s.y += s.dy;
        if (s.x >  W + 5) s.x = -5;
        if (s.x < -5)     s.x =  W + 5;
        if (s.y >  H + 5) s.y = -5;
        if (s.y < -5)     s.y =  H + 5;
      });

      requestAnimationFrame(frame);
    })();
  }, 200);

  // Hex → "r,g,b" string for rgba()
  function hexToRgb(hex) {
    const r = parseInt(hex.slice(1,3),16);
    const g = parseInt(hex.slice(3,5),16);
    const b = parseInt(hex.slice(5,7),16);
    return `${r},${g},${b}`;
  }
});


// ─────────────────────────────────────────────────────────────
// 4. SHOOTING STARS
//    Spawns a .space-shooting-star div at a random position
//    in the upper portion of the screen every 6–18 seconds.
// ─────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {

  function spawn() {
    const wb = document.querySelector('.monaco-workbench');
    if (!wb) return schedule();

    const el        = document.createElement('div');
    el.className    = 'space-shooting-star';
    const angle     = 18 + Math.random() * 24;     // shallow diagonal
    el.style.left   = (Math.random() * window.innerWidth  * 0.72) + 'px';
    el.style.top    = (Math.random() * window.innerHeight * 0.42) + 'px';
    el.style.transform = `rotate(${angle}deg)`;

    wb.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
    schedule();
  }

  function schedule() {
    setTimeout(spawn, 6000 + Math.random() * 12000);
  }

  // Wait for workbench, then start
  const wait = setInterval(() => {
    if (document.querySelector('.monaco-workbench')) {
      clearInterval(wait);
      setTimeout(spawn, 3500);
    }
  }, 300);
});


// ─────────────────────────────────────────────────────────────
// 5. COMMAND PALETTE BLUR OVERLAY
//    Adds a dark semi-transparent overlay behind the palette.
// ─────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {

  const SEL_PALETTE = '.quick-input-widget';
  const BLUR_ID     = 'space-cmd-blur';
  const SEL_WB      = '.monaco-workbench';
  const FADE        = 160;

  let palette  = null;
  let observer = null;

  function show() {
    const wb = document.querySelector(SEL_WB);
    if (!wb) return;
    document.getElementById(BLUR_ID)?.remove();

    const overlay = document.createElement('div');
    overlay.id    = BLUR_ID;
    Object.assign(overlay.style, {
      position:       'fixed',
      inset:          '0',
      zIndex:         '98',
      background:     'rgba(2, 0, 8, 0.42)',
      transition:     `opacity ${FADE}ms ease-out`,
      opacity:        '0',
      pointerEvents:  'auto',
    });
    overlay.addEventListener('click', hide);
    wb.appendChild(overlay);
    requestAnimationFrame(() => requestAnimationFrame(() => { overlay.style.opacity = '1'; }));
  }

  function hide() {
    const el = document.getElementById(BLUR_ID);
    if (!el) return;
    el.style.opacity = '0';
    setTimeout(() => el.remove(), FADE);
  }

  function watch() {
    if (!palette || observer) return;
    observer = new MutationObserver(muts => {
      for (const m of muts) {
        if (m.attributeName !== 'style') continue;
        window.getComputedStyle(palette).display !== 'none' ? show() : hide();
      }
    });
    observer.observe(palette, { attributes: true, attributeFilter: ['style'] });
  }

  const findPalette = setInterval(() => {
    palette = document.querySelector(SEL_PALETTE);
    if (!palette) return;
    clearInterval(findPalette);
    if (window.getComputedStyle(palette).display !== 'none') show();
    watch();
  }, 500);

  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'p')
      setTimeout(show, 0);
    else if (e.key === 'Escape' || e.key === 'Esc')
      hide();
  }, true);
});