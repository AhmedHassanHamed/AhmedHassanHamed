/* حركة الصفحة: CSS + JS خفيف، من غير أي مكتبات */
(function () {
  'use strict';

  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var smallScreen = window.matchMedia('(max-width: 880px)').matches;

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

  /* ---------- ظهور العناصر ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- عناصر الحركة ---------- */
  var topBar = document.querySelector('.top');
  var bar = document.querySelector('.progress i');
  var hero = document.querySelector('.hero');
  var heroGlow = document.querySelector('.hero-glow');
  var heroTitle = document.querySelector('.hero-title');
  var heroSub = document.querySelector('.hero-sub');
  var heroFoot = document.querySelector('.hero-foot');
  var drifts = Array.prototype.slice.call(document.querySelectorAll('[data-drift]'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('[data-card]'));
  var cardsWrap = document.querySelector('.cards');

  var cardData = [];
  var docH = 1;

  function measure() {
    docH = Math.max(1, doc.scrollHeight - window.innerHeight);
    var wrapTop = cardsWrap ? cardsWrap.getBoundingClientRect().top + window.pageYOffset : 0;
    cardData = cards.map(function (card) {
      return {
        el: card,
        media: card.querySelector('.card-media'),
        ghost: card.querySelector('.card-ghost'),
        top: wrapTop + card.offsetTop,
        lastP: -1,
        lastS: -1
      };
    });
  }

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  function frame() {
    var y = window.pageYOffset || doc.scrollTop;
    var vh = window.innerHeight;

    if (bar) bar.style.transform = 'scaleX(' + clamp(y / docH, 0, 1) + ')';
    if (topBar) topBar.classList.toggle('scrolled', y > 40);

    /* هيرو: يتزحزح ويخف مع النزول */
    if (hero && !smallScreen) {
      var hp = clamp(y / (vh * 0.9), 0, 1);
      if (heroTitle) heroTitle.style.transform = 'translate3d(0,' + (hp * 90) + 'px,0)';
      if (heroSub) { heroSub.style.transform = 'translate3d(0,' + (hp * 60) + 'px,0)'; heroSub.style.opacity = String(1 - hp * 0.9); }
      if (heroFoot) { heroFoot.style.transform = 'translate3d(0,' + (hp * 40) + 'px,0)'; heroFoot.style.opacity = String(1 - hp); }
      if (heroGlow) heroGlow.style.setProperty('--gy', (hp * -120) + 'px');
    }

    /* انزلاق العناصر الكبيرة أفقياً */
    drifts.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var p = clamp((vh - r.top) / (vh + r.height), 0, 1);
      var range = parseFloat(el.getAttribute('data-drift')) || 12;
      el.style.setProperty('--gx', ((p - 0.5) * range * 2).toFixed(2) + '%');
    });

    /* كروت الشغل */
    for (var i = 0; i < cardData.length; i++) {
      var d = cardData[i];
      var enter = clamp((y + vh - d.top) / (vh * 0.85), 0, 1);
      var p = enter;

      if (d.media && p !== d.lastP) {
        d.media.style.setProperty('--p', p.toFixed(3));
        d.media.style.setProperty('--ms', (1.1 - 0.1 * p).toFixed(3));
        d.lastP = p;
      }

      /* تكديس: الكارت اللي بعده يغطّي ويفضل اللي قبله يصغر شوية */
      var s = 1;
      if (!smallScreen && i < cardData.length - 1) {
        var next = cardData[i + 1];
        var over = clamp((y + vh - next.top) / vh, 0, 1);
        s = 1 - 0.055 * over;
      }
      if (!smallScreen && Math.abs(s - d.lastS) > 0.002) {
        d.el.querySelector('.card-shell').style.setProperty('--s', s.toFixed(3));
        d.lastS = s;
      }
    }

    /* تلوين الكلمات مع السكرول */
    for (var j = 0; j < wordBlocks.length; j++) {
      var b = wordBlocks[j];
      var r2 = b.el.getBoundingClientRect();
      var bp = clamp((vh * 0.86 - r2.top) / (r2.height + vh * 0.42), 0, 1);
      if (Math.abs(bp - b.last) < 0.004) continue;
      b.last = bp;
      var n = b.spans.length;
      for (var k = 0; k < n; k++) {
        var v = clamp((bp * (n + 2) - k) / 2, 0, 1);
        var sp = b.spans[k];
        if (v > 0.5) { if (!sp.classList.contains('on')) sp.classList.add('on'); }
        else if (sp.classList.contains('on')) sp.classList.remove('on');
        sp.style.opacity = v > 0 ? (0.12 + 0.88 * v).toFixed(2) : '';
      }
    }

    raf = window.requestAnimationFrame(frame);
  }

  var raf = null;

  /* ---------- حماية الأداء: لو الجهاز تعبان، الحركة تهدى ---------- */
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
    if (!reduce) {
      raf = window.requestAnimationFrame(frame);
      perfCheck();
    } else if (bar) {
      bar.style.transform = 'scaleX(0)';
    }
  }

  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () { smallScreen = window.matchMedia('(max-width: 880px)').matches; measure(); }, 160);
  });

  window.addEventListener('load', function () {
    measure();
    window.setTimeout(measure, 900); /* بعد تحميل الخطوط والصور */
  });

  start();
})();
