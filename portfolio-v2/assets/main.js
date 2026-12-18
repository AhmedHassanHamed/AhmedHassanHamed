/* حركة الصفحة: CSS + JS خفيف، من غير أي مكتبات */
(function () {
  'use strict';

  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(pointer:fine)').matches;
  var small = window.matchMedia('(max-width: 900px)').matches;

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /* ---------- تقسيم النص لكلمات ---------- */
  var wordBlocks = [];
  document.querySelectorAll('[data-words]').forEach(function (block) {
    var words = block.textContent.trim().split(/\s+/);
    block.textContent = '';
    var spans = [];
    words.forEach(function (word, i) {
      var s = document.createElement('span');
      s.className = 'w';
      s.textContent = word;
      block.appendChild(s);
      if (i < words.length - 1) block.appendChild(document.createTextNode(' '));
      spans.push(s);
    });
    wordBlocks.push({ el: block, spans: spans, last: -1 });
  });
  if (reduce) {
    document.querySelectorAll('.w').forEach(function (w) { w.classList.add('on'); w.style.opacity = 1; });
  }

  /* ---------- عناصر الصفحة ---------- */
  var bar = document.querySelector('.progress i');
  var topBar = document.querySelector('.top');
  var heroStage = document.querySelector('.hero-stage');
  var heroEl = document.querySelector('.hero');
  var statementBg = document.querySelector('.statement-bg');
  var workEl = document.querySelector('.work');
  var scenes = Array.prototype.slice.call(document.querySelectorAll('[data-scene]'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('[data-tilt]'));

  var sceneData = [];
  var heroH = 0;

  function measure() {
    heroH = heroEl ? heroEl.offsetHeight : 800;
    var base = scenes.length ? scenes[0].getBoundingClientRect().top + window.pageYOffset : 0;
    sceneData = scenes.map(function (el, i) {
      return { el: el, top: base + i * el.offsetHeight, last: -1 };
    });
  }

  /* ---------- الماوس: عمق في الهيرو ---------- */
  if (fine && !reduce && heroStage) {
    var mx = 0, my = 0, ticking = false;
    window.addEventListener('pointermove', function (e) {
      mx = (e.clientX / window.innerWidth) * 2 - 1;
      my = (e.clientY / window.innerHeight) * 2 - 1;
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(function () {
          heroStage.style.setProperty('--mx', mx.toFixed(3));
          heroStage.style.setProperty('--my', my.toFixed(3));
          ticking = false;
        });
      }
    }, { passive: true });
  }

  /* ---------- ميل كروت الخدمات ---------- */
  if (fine && !reduce) {
    cards.forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        var ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
        card.style.setProperty('--tx', (tx * 5).toFixed(2));
        card.style.setProperty('--ty', (-ty * 5).toFixed(2));
      }, { passive: true });
      card.addEventListener('pointerleave', function () {
        card.style.setProperty('--tx', 0);
        card.style.setProperty('--ty', 0);
      });
    });
  }

  /* ---------- ظهور كروت الخدمات ---------- */
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.style.setProperty('--in', 1); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.15 });
    cards.forEach(function (c) { io.observe(c); });
  } else {
    cards.forEach(function (c) { c.style.setProperty('--in', 1); });
  }

  /* ---------- الحلقة الرئيسية ---------- */
  function frame() {
    var y = window.pageYOffset || doc.scrollTop;
    var vh = window.innerHeight;
    var docH = Math.max(1, doc.scrollHeight - vh);

    if (bar) bar.style.transform = 'scaleX(' + clamp(y / docH, 0, 1) + ')';

    if (topBar) {
      topBar.classList.toggle('scrolled', y > 40);
      if (workEl) {
        var wr = workEl.getBoundingClientRect();
        topBar.classList.toggle('on-dark', wr.top <= 58 && wr.bottom > 58);
      }
    }

    /* الهيرو: العناصر بتطلع ناحية الكاميرا */
    if (heroStage) {
      var hp = clamp(y / (heroH * 0.8), 0, 1);
      heroStage.style.setProperty('--p', hp.toFixed(3));
    }
    if (statementBg) {
      var sr = statementBg.getBoundingClientRect();
      var sp = clamp((vh - sr.top) / (vh + sr.height), 0, 1);
      statementBg.style.setProperty('--py', ((sp - 0.5) * 90).toFixed(1) + 'px');
    }

    /* مشاهد الأعمال */
    for (var i = 0; i < sceneData.length; i++) {
      var d = sceneData[i];
      var p = clamp((y - (d.top - vh * 0.1)) / (vh * 0.85), 0, 1);
      if (Math.abs(p - d.last) > 0.002) {
        d.el.style.setProperty('--p', p.toFixed(3));
        d.last = p;
      }
    }

    /* تلوين الكلمات */
    for (var j = 0; j < wordBlocks.length; j++) {
      var b = wordBlocks[j];
      var r = b.el.getBoundingClientRect();
      var bp = clamp((vh * 0.88 - r.top) / (r.height + vh * 0.4), 0, 1);
      if (Math.abs(bp - b.last) < 0.004) continue;
      b.last = bp;
      var n = b.spans.length;
      for (var k = 0; k < n; k++) {
        var v = clamp((bp * (n + 2) - k) / 2, 0, 1);
        var sp2 = b.spans[k];
        if (v > 0.5) { if (!sp2.classList.contains('on')) sp2.classList.add('on'); }
        else if (sp2.classList.contains('on')) sp2.classList.remove('on');
        sp2.style.opacity = v > 0 ? (0.14 + 0.86 * v).toFixed(2) : '';
      }
    }

    raf = window.requestAnimationFrame(frame);
  }

  var raf = null;

  /* ---------- حماية الأداء ---------- */
  function perfCheck() {
    var frames = 0, start = 0, slow = 0;
    function tick(t) {
      if (!start) start = t;
      frames++;
      var dt = t - start;
      if (frames > 4 && dt / frames > 26) slow++;
      if (frames < 70) window.requestAnimationFrame(tick);
      else if (slow > 25) doc.classList.add('lite');
    }
    window.requestAnimationFrame(tick);
  }

  function start() {
    measure();
    if (!reduce) { raf = window.requestAnimationFrame(frame); perfCheck(); }
    else if (bar) { bar.style.transform = 'scaleX(0)'; }
  }

  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () {
      small = window.matchMedia('(max-width: 900px)').matches;
      measure();
    }, 150);
  });
  window.addEventListener('load', function () { measure(); window.setTimeout(measure, 900); });

  start();
})();
