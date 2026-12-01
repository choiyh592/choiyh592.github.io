(function () {
  'use strict';

  /* ---------------- Nav ---------------- */
  var root = document.documentElement;
  var themeBtn = document.getElementById('theme-toggle');
  var darkMq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var themeListeners = [];
  function currentTheme() {
    var t = root.getAttribute('data-theme');
    if (t === 'light' || t === 'dark') return t;
    return darkMq && darkMq.matches ? 'dark' : 'light';
  }
  function syncThemeBtn() {
    var dark = currentTheme() === 'dark';
    themeBtn.innerHTML = dark ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
    themeBtn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    themeBtn.title = dark ? 'Light mode' : 'Dark mode';
  }
  function onThemeChange() { syncThemeBtn(); themeListeners.forEach(function (f) { f(); }); }
  themeBtn.addEventListener('click', function () {
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('katok-theme', next); } catch (e) {}
    onThemeChange();
  });
  if (darkMq && darkMq.addEventListener) darkMq.addEventListener('change', onThemeChange);
  syncThemeBtn();

  var nav = document.getElementById('topnav');
  var toggle = nav.querySelector('.nav-toggle');
  var links = nav.querySelector('.nav-links');
  toggle.addEventListener('click', function () {
    var open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });
  links.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { links.classList.remove('open'); toggle.setAttribute('aria-expanded', false); }
  });
  window.addEventListener('scroll', function () {
    nav.classList.toggle('scrolled', window.scrollY > 8);
  }, { passive: true });

  // active section highlight
  var navAnchors = Array.prototype.slice.call(links.querySelectorAll('a'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          navAnchors.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id); });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navAnchors.forEach(function (a) {
      var s = document.querySelector(a.getAttribute('href'));
      if (s) io.observe(s);
    });
  }

  // disabled placeholder links
  document.querySelectorAll('a[aria-disabled="true"]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); });
    a.title = 'Coming soon';
  });

  /* ---------------- Tables ---------------- */
  // Cell syntax: "0.033|.002" -> value ± ci;  prefix "*" = best (bold), "_" = second (underline)
  function cell(v) {
    if (v == null) return '<td>–</td>';
    var mark = '';
    if (v[0] === '*' || v[0] === '_') { mark = v[0]; v = v.slice(1); }
    var parts = v.split('|');
    var val = parts[0];
    if (mark === '*') val = '<b>' + val + '</b>';
    if (mark === '_') val = '<u>' + val + '</u>';
    var pm = parts[1] ? '<span class="pm">±' + parts[1] + '</span>' : '';
    var extra = parts[2] ? parts[2] : '';
    return '<td>' + val + pm + extra + '</td>';
  }
  function rows(data) {
    return data.map(function (r) {
      var cls = r.cls ? ' class="' + r.cls + '"' : '';
      return '<tr' + cls + '><td>' + r.name + '</td>' + r.v.map(cell).join('') + '</tr>';
    }).join('');
  }

  var GEN_HEAD =
    '<thead><tr><th rowspan="2">Method</th><th rowspan="2">#Tokens</th><th colspan="3" class="group">R-Precision ↑</th>' +
    '<th rowspan="2">FID ↓</th><th rowspan="2">MM-Dist ↓</th><th rowspan="2">MModality ↑</th><th rowspan="2">CLIP-Score ↑</th></tr>' +
    '<tr><th>Top-1</th><th>Top-2</th><th>Top-3</th></tr></thead>';

  var GEN = {
    hml: [
      { name: 'Real motions', cls: 'real', v: [null, '0.501|.002', '0.696|.003', '0.792|.002', '0.000|.000', '3.251|.010', null, '0.639|.001'] },
      { name: 'MotionDiffuse', v: [null, '0.450|.006', '0.641|.005', '0.753|.005', '0.778|.005', '3.490|.023', '*3.179|.046', '0.606|.004'] },
      { name: 'T2M-GPT', v: ['49', '0.470|.003', '0.659|.002', '0.758|.002', '0.335|.003', '3.505|.017', '2.018|.053', '0.607|.005'] },
      { name: 'MMM', v: ['49', '0.487|.003', '0.683|.003', '0.782|.001', '0.132|.004', '3.359|.009', '1.241|.073', '0.635|.003'] },
      { name: 'MoMask', v: ['294', '0.490|.004', '0.687|.003', '0.786|.003', '0.116|.006', '3.353|.010', '1.263|.079', '0.637|.003'] },
      { name: 'StableMoFusion', v: [null, '0.510|.002', '0.710|.003', '0.810|.003', '0.177|.006', '3.182|.009', '1.969|.053', '0.654|.001'] },
      { name: 'DisCoRD', v: [null, '0.492|.003', '0.690|.003', '0.790|.003', '0.117|.004', '3.306|.008', '1.369|.061', '0.640|.001'] },
      { name: 'MARDM', v: [null, '0.500|.004', '0.695|.003', '0.795|.003', '0.114|.007', '3.270|.009', '_2.231|.071', '0.642|.002'] },
      { name: 'MoSa', v: ['236', '0.518|.002', '0.712|.002', '0.809|.002', '0.064|.004', '3.150|.008', '1.789|.056', '0.657|.001'] },
      { name: 'ScaleMoGen†', v: ['864', '_0.546|.007', '*0.746|.005', '*0.838|.005', '0.647|.035', '_2.989|.018', '1.564|.155', '0.650|.002'] },
      { name: 'LG-Tok', v: ['236', '0.542|.003', '0.736|.002', '0.830|.002', '_0.057|.003', '2.997|.010', '1.540|.059', '_0.669|.001'] },
      { name: 'KATok (Ours)', cls: 'ours', v: ['48', '*0.552|.003', '_0.745|.003', '_0.836|.003', '*0.033|.002', '*2.935|.007', '1.417|.037', '*0.673|.001'] }
    ],
    mx: [
      { name: 'Real motions', cls: 'real', v: [null, '0.595|.002', '0.787|.001', '0.868|.001', '0.000|.000', '3.717|.007', null, '0.672|.000'] },
      { name: 'MotionDiffuse', v: [null, '0.559|.003', '0.752|.002', '0.839|.001', '0.954|.014', '4.167|.023', '2.476|.098', '0.660|.001'] },
      { name: 'T2M-GPT', v: ['49', '0.470|.003', '0.644|.002', '0.735|.003', '1.085|.032', '5.488|.023', '*12.807|.405', '0.622|.001'] },
      { name: 'MMM', v: ['49', '0.424|.002', '0.600|.002', '0.695|.002', '2.918|.036', '6.098|.019', '2.342|.193', '0.607|.001'] },
      { name: 'MoMask', v: ['294', '0.502|.003', '0.694|.002', '0.790|.002', '0.247|.008', '4.832|.009', '2.715|.091', '0.644|.001'] },
      { name: 'StableMoFusion', v: [null, '0.474|.003', '0.682|.002', '0.787|.002', '0.213|.008', '4.888|.014', '2.985|.111', '0.607|.001'] },
      { name: 'DisCoRD', v: [null, '0.518|.002', '0.714|.002', '0.808|.002', '0.164|.008', '4.614|.014', '2.417|.112', '0.649|.000'] },
      { name: 'MARDM', v: [null, '0.528|.003', '0.727|.001', '0.820|.002', '0.147|.009', '4.433|.018', '3.077|.066', '0.643|.001'] },
      { name: 'MoSa', v: ['236', '0.513|.002', '0.703|.002', '0.796|.002', '0.210|.009', '4.783|.013', '_3.167|.122', '0.654|.001'] },
      { name: 'ScaleMoGen†', v: ['864', '0.493|.006', '0.696|.006', '0.797|.005', '1.072|.029', '4.778|.028', '3.025|.300', '0.589|.001'] },
      { name: 'LG-Tok', v: ['236', '_0.582|.002', '_0.775|.001', '_0.858|.001', '_0.088|.006', '_3.844|.009', '2.294|.088', '_0.682|.000'] },
      { name: 'KATok (Ours)', cls: 'ours', v: ['48', '*0.619|.003', '*0.803|.002', '*0.878|.001', '*0.070|.005', '*3.521|.011', '1.663|.089', '*0.706|.000'] }
    ]
  };

  var WARP_HEAD =
    '<thead><tr><th rowspan="2">Method</th><th colspan="5" class="group">Linear warp (speed factor)</th><th colspan="3" class="group">Sinusoidal warp (amplitude)</th></tr>' +
    '<tr><th>0.5×</th><th>0.75×</th><th>1.25×</th><th>1.5×</th><th>2.0×</th><th>0.25</th><th>0.50</th><th>0.75</th></tr></thead>';
  var WARP = {
    ret: [
      { name: 'MoMask', v: ['15.30|1.09', '21.07|1.36', '18.43|1.19', '12.53|0.98', '7.21|0.72', '20.21|1.35', '13.30|1.08', '10.23|0.97'] },
      { name: 'MoSa', v: ['15.62|1.08', '22.62|1.25', '21.48|1.13', '14.94|0.89', '8.83|0.63', '23.31|1.09', '14.92|0.86', '10.94|0.75'] },
      { name: 'LG-Tok', v: ['5.49|0.33', '12.61|0.69', '14.63|0.75', '10.26|0.59', '7.88|0.50', '37.76|1.37', '25.06|1.22', '18.49|1.05'] },
      { name: 'KATok (Ours)', cls: 'ours', v: ['*74.72|2.12', '*73.48|2.06', '*69.09|2.23', '*63.00|2.27', '*48.94|2.44', '*71.46|2.00', '*67.04|2.04', '*61.11|2.12'] }
    ],
    cos: [
      { name: 'MoMask', v: ['0.892|.009', '0.945|.007', '0.938|.009', '0.901|.011', '0.824|.015', '0.825|.014', '0.661|.022', '0.552|.025'] },
      { name: 'MoSa', v: ['0.738|.019', '0.838|.014', '0.826|.015', '0.728|.019', '0.570|.022', '0.734|.020', '0.577|.025', '0.479|.026'] },
      { name: 'LG-Tok', v: ['0.277|.023', '0.411|.027', '0.432|.028', '0.334|.026', '0.258|.023', '0.800|.013', '0.629|.020', '0.524|.023'] },
      { name: 'KATok (Ours)', cls: 'ours', v: ['*0.998|.001', '*0.998|.001', '*0.998|.001', '*0.997|.002', '*0.993|.002', '*0.998|.001', '*0.997|.002', '*0.995|.002'] }
    ]
  };

  var RECON_HEAD = '<thead><tr><th>Method</th><th>FID ↓</th><th>Top-1 ↑</th><th>MPJPE ↓</th></tr></thead>';
  var RECON = [
    { name: '<i>HumanML3D</i>', cls: 'real', v: [] },
    { name: 'T2M-GPT', cls: 'sub', v: ['0.081|.001', '0.483|.003', '72.6'] },
    { name: 'MoMask', cls: 'sub', v: ['0.029|.001', '0.497|.002', '31.5'] },
    { name: 'MoSa', cls: 'sub', v: ['0.023|.000', '0.496|.003', '43.0'] },
    { name: 'ScaleMoGen†', cls: 'sub', v: ['_0.018|.000', '_0.500|.007', '*18.4'] },
    { name: 'LG-Tok', cls: 'sub', v: ['0.022|.000', '*0.502|.002', '39.0'] },
    { name: 'KATok (Ours)', cls: 'sub ours', v: ['*0.008|.000', '0.497|.002', '_28.1'] },
    { name: '<i>Motion-X</i>', cls: 'real sep', v: [] },
    { name: 'T2M-GPT', cls: 'sub', v: ['0.826|.011', '0.497|.002', '59.6'] },
    { name: 'MoMask', cls: 'sub', v: ['0.394|.005', '0.554|.002', '24.9'] },
    { name: 'MoSa', cls: 'sub', v: ['0.072|.001', '0.558|.002', '39.0'] },
    { name: 'ScaleMoGen†', cls: 'sub', v: ['0.171|.006', '0.572|.006', '_20.7'] },
    { name: 'LG-Tok', cls: 'sub', v: ['_0.041|.001', '_0.577|.002', '31.0'] },
    { name: 'KATok (Ours)', cls: 'sub ours', v: ['*0.027|.001', '*0.580|.002', '*18.7'] }
  ];

  var SWAP_HEAD = '<thead><tr><th>Method</th><th>rFID ↓</th><th>MPJPE ↓</th><th>gFID ↓</th><th>Top-1 ↑</th><th>MM-Dist ↓</th></tr></thead>';
  var SWAP = [
    { name: 'ScaMo', v: ['0.174|.002', '56.3', '10.735|.105', '0.121|.002', '6.908|.014'] },
    { name: '└ w/ KATok', cls: 'ours', v: ['*0.008|.000', '*26.0', '*2.915|.034', '*0.218|.002', '*5.252|.012'] },
    { name: 'MoMask', cls: 'sep', v: ['0.029|.001', '*31.5', '0.116|.006', '0.490|.004', '3.353|.010'] },
    { name: '└ w/ KATok', cls: 'ours', v: ['*0.020|.000', '34.3', '*0.088|.004', '*0.520|.003', '*3.172|.009'] }
  ];

  var MIX_HEAD = '<thead><tr><th>Decoding pacing</th><th>Content tokens</th><th>DTW-MPJPE ↓</th><th>Top-1 ↑</th></tr></thead>';
  var MIX_BODY =
    '<tr><td rowspan="2">Slow → Fast</td><td>Unmixed</td><td>14.76<span class="pm">±0.98</span></td><td>0.505<span class="pm">±0.044</span></td></tr>' +
    '<tr class="ours"><td>Mixed</td><td>14.78<span class="pm">±0.97</span><span class="delta">▲.02</span></td><td>0.503<span class="pm">±0.043</span><span class="delta">▼.002</span></td></tr>' +
    '<tr class="sep"><td rowspan="2">Fast → Slow</td><td>Unmixed</td><td>15.88<span class="pm">±1.13</span></td><td>0.498<span class="pm">±0.044</span></td></tr>' +
    '<tr class="ours"><td>Mixed</td><td>15.90<span class="pm">±1.13</span><span class="delta">▲.02</span></td><td>0.498<span class="pm">±0.045</span> <span class="muted">–</span></td></tr>';

  function render(id, head, body) {
    var t = document.getElementById(id);
    if (t) t.innerHTML = head + '<tbody>' + body + '</tbody>';
  }
  render('gen-table', GEN_HEAD, rows(GEN.hml));
  render('warp-table', WARP_HEAD, rows(WARP.ret));
  render('recon-table', RECON_HEAD, rows(RECON).replace(/<tr class="real( sep)?"><td>(.*?)<\/td><\/tr>/g, '<tr class="real$1"><td colspan="4">$2</td></tr>'));
  render('swap-table', SWAP_HEAD, rows(SWAP));
  render('mix-table', MIX_HEAD, MIX_BODY);
  // mixed-row first cell is the 2nd column (rowspan), so left-align fix
  document.querySelectorAll('#mix-table tr.ours td:first-child').forEach(function (td) { td.style.textAlign = 'center'; td.style.paddingLeft = '12px'; });

  var TABLE_DATA = { 'gen-table': [GEN_HEAD, GEN], 'warp-table': [WARP_HEAD, WARP] };
  document.querySelectorAll('.tabs').forEach(function (group) {
    var target = group.getAttribute('data-target');
    group.addEventListener('click', function (e) {
      var btn = e.target.closest('.tab');
      if (!btn) return;
      group.querySelectorAll('.tab').forEach(function (b) {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-selected', b === btn);
      });
      var d = TABLE_DATA[target];
      render(target, d[0], rows(d[1][btn.getAttribute('data-key')]));
    });
  });

  /* ---------------- Lightbox ---------------- */
  var lb = document.getElementById('lightbox');
  var lbImg = lb.querySelector('img');
  document.querySelectorAll('.zoomable img').forEach(function (img) {
    img.addEventListener('click', function () {
      lbImg.src = img.src; lbImg.alt = img.alt; lb.hidden = false;
      document.body.style.overflow = 'hidden';
    });
  });
  function closeLb() { lb.hidden = true; document.body.style.overflow = ''; }
  lb.addEventListener('click', closeLb);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lb.hidden) closeLb(); });

  /* ---------------- Gallery carousel ---------------- */
  var gal = document.querySelector('.gallery');
  if (gal) {
    var gVid = gal.querySelector('.gal-viewport video');
    var gThumbs = Array.prototype.slice.call(gal.querySelectorAll('.gal-thumb'));
    var gPrompt = gal.querySelector('.gal-prompt span'), gTag = gal.querySelector('.gal-tag'), gCount = gal.querySelector('.gal-count');
    var gIdx = 0, gVisible = false;
    function galShow(i) {
      gIdx = (i + gThumbs.length) % gThumbs.length;
      var t = gThumbs[gIdx];
      gThumbs.forEach(function (b, j) { b.classList.toggle('active', j === gIdx); b.setAttribute('aria-current', j === gIdx); });
      gVid.classList.add('fading');
      setTimeout(function () {
        gVid.poster = t.querySelector('img').src;
        gVid.src = t.getAttribute('data-src');
        if (gVisible) gVid.play().catch(function () {});
        gVid.classList.remove('fading');
      }, 160);
      gPrompt.innerHTML = t.querySelector('.gal-thumb-prompt').innerHTML;
      gTag.textContent = t.getAttribute('data-tag');
      gCount.textContent = (gIdx + 1) + ' / ' + gThumbs.length;
    }
    gal.querySelector('.gal-prev').addEventListener('click', function () { galShow(gIdx - 1); });
    gal.querySelector('.gal-next').addEventListener('click', function () { galShow(gIdx + 1); });
    gThumbs.forEach(function (b, j) { b.addEventListener('click', function () { galShow(j); }); });
    // keyboard: arrows while the gallery is on screen (and the user isn't typing somewhere)
    document.addEventListener('keydown', function (e) {
      if (!gVisible || !lb.hidden || /input|textarea|select/i.test(document.activeElement.tagName)) return;
      if (e.key === 'ArrowLeft') galShow(gIdx - 1);
      else if (e.key === 'ArrowRight') galShow(gIdx + 1);
    });
    // swipe on touch screens
    var tx = null;
    gal.querySelector('.gal-viewport').addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
    gal.querySelector('.gal-viewport').addEventListener('touchend', function (e) {
      if (tx === null) return;
      var dx = e.changedTouches[0].clientX - tx; tx = null;
      if (Math.abs(dx) > 40) galShow(gIdx + (dx < 0 ? 1 : -1));
    });
    // only play while the gallery is visible
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        gVisible = es[0].isIntersecting;
        if (gVisible) gVid.play().catch(function () {}); else gVid.pause();
      }, { threshold: 0.25 }).observe(gVid);
    } else { gVisible = true; gVid.play().catch(function () {}); }
  }

  /* ---------------- Video overlays (retiming bars, inpainting timelines) ---------------- */
  var paceVids = Array.prototype.slice.call(document.querySelectorAll('.pace-video')).map(function (box) {
    var durs = box.getAttribute('data-durs').split(',').map(Number);
    return { v: box.querySelector('video'), durs: durs, max: Math.max.apply(null, durs),
             fills: Array.prototype.slice.call(box.querySelectorAll('.pb-track i')) };
  });
  var inpItems = Array.prototype.slice.call(document.querySelectorAll('.inp-item')).map(function (it) {
    var r = it.getAttribute('data-range').split(',').map(Number), dur = Number(it.getAttribute('data-dur'));
    var gen = it.querySelector('.it-gen');
    gen.style.left = (100 * r[0] / dur) + '%';
    gen.style.width = (100 * (r[1] - r[0]) / dur) + '%';
    return { el: it, v: it.querySelector('video'), r: r, dur: dur, head: it.querySelector('.it-head') };
  });
  function tickVideos() {
    paceVids.forEach(function (p) {
      var t = p.v.currentTime || 0;
      p.fills.forEach(function (f, i) { f.style.width = (100 * Math.min(t, p.durs[i]) / p.max) + '%'; });
    });
    inpItems.forEach(function (o) {
      var d = o.v.duration || o.dur, t = o.v.currentTime || 0;
      o.head.style.left = (100 * Math.min(t / d, 1)) + '%';
      if (t > 0) o.el.classList.add('live');
      o.el.classList.toggle('in-gen', t >= o.r[0] && t < o.r[1]);
    });
    requestAnimationFrame(tickVideos);
  }
  if (paceVids.length || inpItems.length) requestAnimationFrame(tickVideos);

  /* ---------------- What & When demo ---------------- */
  var NS = 'http://www.w3.org/2000/svg';
  var K = 8;          // slots / chunks shown
  var N = 48;         // frames
  var PATH_D = 'M 34 170 C 84 40, 168 30, 214 104 S 318 214, 372 128 S 458 42, 492 84';
  var svgT = document.getElementById('svg-time');
  var svgA = document.getElementById('svg-arc');
  if (!svgT || !svgA) return;

  var WARPS = {
    uniform: function (t) { return t; },
    slowfast: function (t) { return 0.25 * t + 0.75 * t * t; },
    fastslow: function (t) { return 1 - (0.25 * (1 - t) + 0.75 * (1 - t) * (1 - t)); },
    sine: function (t) { return t + 0.8 * Math.sin(4 * Math.PI * t) / (4 * Math.PI); },
    pause: function (t) { return t + 0.92 * Math.sin(2 * Math.PI * t) / (2 * Math.PI); }
  };
  var warpName = 'uniform';
  var qWarp = (location.search.match(/[?&]warp=(\w+)/) || [])[1];
  if (qWarp && WARPS[qWarp]) {
    warpName = qWarp;
    document.querySelectorAll('#demo .chip[data-warp]').forEach(function (x) { x.classList.toggle('active', x.getAttribute('data-warp') === qWarp); });
  }

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  // arc-length lookup table
  var probe = el('path', { d: PATH_D, fill: 'none' }, svgT);
  var L = probe.getTotalLength();
  var LUT = [];
  for (var i = 0; i <= 300; i++) { var p = probe.getPointAtLength(L * i / 300); LUT.push([p.x, p.y]); }
  svgT.removeChild(probe);
  function pt(u) {
    u = Math.max(0, Math.min(1, u));
    var f = u * 300, i0 = Math.floor(f), i1 = Math.min(300, i0 + 1), a = f - i0;
    return [LUT[i0][0] * (1 - a) + LUT[i1][0] * a, LUT[i0][1] * (1 - a) + LUT[i1][1] * a];
  }
  function seg(u0, u1) {
    var n = Math.max(2, Math.ceil((u1 - u0) * 120)), s = '';
    for (var j = 0; j <= n; j++) { var q = pt(u0 + (u1 - u0) * j / n); s += (j ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }
    return s;
  }

  // diverging speed color: ratio r = local speed / mean speed
  function hexToRgb(h) { h = h.trim().replace('#', ''); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
  function cssVar(n) { return getComputedStyle(document.documentElement).getPropertyValue(n); }
  function speedColor(r) {
    var x = Math.max(-1, Math.min(1, Math.log(Math.max(r, 1e-3)) / Math.log(3)));
    var mid = [222, 222, 228], end = hexToRgb(x < 0 ? cssVar('--slow') : cssVar('--fast'));
    var a = Math.abs(x), c = mid.map(function (m, k) { return Math.round(m + (end[k] - m) * a); });
    return 'rgb(' + c.join(',') + ')';
  }

  var SEG_COLORS = ['var(--what)', 'var(--when)'];

  function buildPanel(svg, mode) {
    svg.innerHTML = '';
    var gGhost = el('g', {}, svg);
    el('path', { d: PATH_D, fill: 'none', stroke: 'var(--border)', 'stroke-width': 14, 'stroke-linecap': 'round' }, svg);
    var gSeg = el('g', {}, svg);
    var gTick = el('g', {}, svg);
    var gDots = el('g', {}, svg);
    var marker = el('circle', { r: 8, fill: 'var(--surface)', stroke: 'var(--text)', 'stroke-width': 2.5 }, svg);
    var gBar = el('g', { transform: 'translate(34,232)' }, svg);
    var label = el('text', { x: 34, y: 226 }, svg);
    label.textContent = mode === 'time' ? 'Tokens = equal chunks of time (6 frames each)' : 'Pacing tokens = frames spent in each slot';
    el('text', { x: 20, y: 192, 'text-anchor': 'middle' }, svg).textContent = 'start';
    el('text', { x: 500, y: 66, 'text-anchor': 'middle' }, svg).textContent = 'end';
    return { svg: svg, mode: mode, gGhost: gGhost, gSeg: gSeg, gTick: gTick, gDots: gDots, gBar: gBar, marker: marker, cells: [] };
  }
  var PT = buildPanel(svgT, 'time');
  var PA = buildPanel(svgA, 'arc');
  var BAR_W = 452, BAR_H = 30, CW = BAR_W / K;

  function draw() {
    var g = WARPS[warpName];
    var bounds = [], k, u0, u1;
    // frame positions
    var us = []; for (var i = 0; i < N; i++) us.push(g(i / (N - 1)));

    [PT, PA].forEach(function (P) {
      P.gSeg.innerHTML = ''; P.gTick.innerHTML = ''; P.gDots.innerHTML = ''; P.gBar.innerHTML = ''; P.gGhost.innerHTML = '';
      P.cells = [];
      for (k = 0; k < K; k++) {
        if (P.mode === 'time') { u0 = g(k / K); u1 = g((k + 1) / K); }
        else { u0 = k / K; u1 = (k + 1) / K; }
        el('path', { d: seg(u0, u1), fill: 'none', stroke: SEG_COLORS[k % 2], 'stroke-width': 7, 'stroke-linecap': 'butt', opacity: 0.85 }, P.gSeg);
        if (k > 0) {
          var q = pt(u0);
          el('circle', { cx: q[0], cy: q[1], r: 4.5, fill: 'var(--surface)', stroke: 'var(--text-2)', 'stroke-width': 1.5 }, P.gTick);
          if (P.mode === 'time' && warpName !== 'uniform') {
            var gq = pt(k / K);
            el('circle', { cx: gq[0], cy: gq[1], r: 4, fill: 'none', stroke: 'var(--muted)', 'stroke-width': 1.2, 'stroke-dasharray': '2 2' }, P.gGhost);
          }
        }
      }
      // frame dots colored by local speed
      for (i = 0; i < N; i++) {
        var a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1);
        var r = (us[b] - us[a]) / ((b - a) / (N - 1));
        var p = pt(us[i]);
        el('circle', { cx: p[0], cy: p[1] - 14, r: 2.6, fill: speedColor(r) }, P.gDots);
      }
      // bottom bar
      for (k = 0; k < K; k++) {
        var fill, txt;
        if (P.mode === 'time') {
          fill = SEG_COLORS[k % 2]; txt = 'c' + (k + 1);
        } else {
          var lo = k / K, hi = (k + 1) / K, d = 0;
          for (i = 0; i < N; i++) if (us[i] >= lo && (us[i] < hi || (k === K - 1 && us[i] <= hi))) d++;
          fill = speedColor((N / K) / Math.max(d, 0.5)); txt = String(d);
        }
        var rect = el('rect', { x: k * CW + 1, y: 0, width: CW - 2, height: BAR_H, rx: 5, fill: fill, opacity: P.mode === 'time' ? 0.85 : 1 }, P.gBar);
        var t = el('text', { x: k * CW + CW / 2, y: BAR_H / 2 + 4.5, 'text-anchor': 'middle', style: 'fill:' + (P.mode === 'time' ? (k % 2 ? cssVar('--on-when') : '#fff') : '#1f2330') + ';font-size:12.5px;font-weight:500' }, P.gBar);
        t.textContent = txt;
        P.cells.push(rect);
      }
      var cap = el('text', { x: 0, y: BAR_H + 18 }, P.gBar);
      cap.textContent = P.mode === 'time' ? 'time →' : 'content slots: fixed  ·  pacing: varies';
    });

    // readouts
    var moved = 0;
    for (k = 1; k < K; k++) if (Math.abs(g(k / K) - k / K) > 0.02) moved++;
    document.getElementById('readout-time').innerHTML =
      'token boundaries moved: <b class="' + (moved ? 'no' : 'ok') + '">' + moved + ' / ' + (K - 1) + '</b>';
    document.getElementById('readout-arc').innerHTML =
      'content slots moved: <b class="ok">0 / ' + (K - 1) + '</b>';
  }

  // animation
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var playing = !reduce, t0 = null, DUR = 3600, HOLD = 700;
  var playBtn = document.getElementById('demo-play');
  function setPlayIcon() {
    playBtn.innerHTML = playing ? '<i class="fa-solid fa-pause"></i>' : '<i class="fa-solid fa-play"></i>';
    playBtn.setAttribute('aria-label', playing ? 'Pause animation' : 'Play animation');
  }
  setPlayIcon();
  function place(tn) {
    var u = WARPS[warpName](tn), p = pt(u);
    [PT, PA].forEach(function (P) {
      P.marker.setAttribute('cx', p[0]); P.marker.setAttribute('cy', p[1]);
      var idx = P.mode === 'time' ? Math.min(K - 1, Math.floor(tn * K)) : Math.min(K - 1, Math.floor(u * K));
      P.cells.forEach(function (c, j) {
        c.setAttribute('stroke', j === idx ? 'var(--text)' : 'none');
        c.setAttribute('stroke-width', 2);
      });
    });
  }
  function frame(ts) {
    if (!playing) return;
    if (t0 === null) t0 = ts;
    var e = (ts - t0) % (DUR + HOLD);
    place(Math.min(1, e / DUR));
    requestAnimationFrame(frame);
  }
  playBtn.addEventListener('click', function () {
    playing = !playing; setPlayIcon();
    if (playing) { t0 = null; requestAnimationFrame(frame); }
  });
  document.querySelectorAll('#demo .chip[data-warp]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('#demo .chip[data-warp]').forEach(function (x) { x.classList.toggle('active', x === b); });
      warpName = b.getAttribute('data-warp');
      draw(); t0 = null;
      if (!playing) place(0.5);
    });
  });

  draw();
  place(reduce ? 0.5 : 0);
  if (playing) requestAnimationFrame(frame);
  themeListeners.push(draw);
})();
