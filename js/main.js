/* ============================================================
   AD Financial Consult — interactions & motion
   Custom cursor, magnetic buttons, lenis-style smooth scroll,
   reveal observer, sticky-scroll story, animated chart & counters.
   ============================================================ */

(function () {
  'use strict';

  /* ---- footer year ---- */
  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---- mobile burger ---- */
  var burger = document.getElementById('burger');
  var links  = document.querySelector('.nav__links');
  var navEl  = document.getElementById('nav');

  function setMenu(open) {
    if (!burger || !links) return;
    burger.classList.toggle('is-open', open);
    links.classList.toggle('is-open', open);
    if (navEl) navEl.classList.toggle('is-menu', open);
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (burger && links) {
    burger.setAttribute('aria-expanded', 'false');
    burger.addEventListener('click', function () {
      setMenu(!links.classList.contains('is-open'));
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
  }

  /* ---- nav scroll state + top scroll-progress bar ---- */
  var nav = document.getElementById('nav');
  var bar = document.getElementById('scrollbar');
  function onScroll() {
    if (window.scrollY > 20) nav.classList.add('is-scrolled');
    else nav.classList.remove('is-scrolled');

    var h = document.documentElement.scrollHeight - window.innerHeight;
    var p = Math.max(0, Math.min(1, window.scrollY / h));
    if (bar) bar.style.setProperty('--p', p);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---- hero title line reveal + dash animate ---- */
  window.addEventListener('load', function () {
    var title = document.querySelector('.hero__title');
    if (title) requestAnimationFrame(function () { title.classList.add('is-on'); });
    var dash = document.querySelector('.dash');
    if (dash) setTimeout(function () { dash.classList.add('is-in'); }, 400);
  });

  /* ---- IntersectionObserver reveals (incl. bento card art triggers) ---- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(function (el, i) {
    el.style.transitionDelay = (i % 5) * 60 + 'ms';
    io.observe(el);
  });
  // bento cards get a separate trigger for inner animations
  document.querySelectorAll('.bento__card').forEach(function (el) { io.observe(el); });

  /* ---- animated counters ---- */
  function animateCount(el) {
    var target = parseFloat(el.dataset.count || '0');
    var duration = 1800;
    var start = performance.now();
    function tick(now) {
      var p = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(eased * target);
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  var statIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        statIO.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('[data-count]').forEach(function (el) { statIO.observe(el); });

  /* ---- dashboard count-up ---- */
  var dashCount = document.getElementById('dashCount');
  if (dashCount) {
    var dashIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var start = performance.now();
          (function tick(now) {
            var p = Math.min(1, (now - start) / 2200);
            var eased = 1 - Math.pow(1 - p, 3);
            dashCount.textContent = (eased * 482).toFixed(1);
            if (p < 1) requestAnimationFrame(tick);
          })(performance.now());
          dashIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    dashIO.observe(dashCount);
  }

  /* ---- mouse parallax on hero mesh + dashboard tilt ---- */
  var blobs = document.querySelectorAll('.mesh__blob');
  var dash  = document.querySelector('.dash');
  var rAFid = null;
  function onMove(e) {
    if (rAFid) return;
    rAFid = requestAnimationFrame(function () {
      var cx = window.innerWidth / 2;
      var cy = window.innerHeight / 2;
      var nx = (e.clientX - cx) / cx;
      var ny = (e.clientY - cy) / cy;
      blobs.forEach(function (b, i) {
        var k = (i + 1) * 18;
        b.style.translate = (nx * k) + 'px ' + (ny * k) + 'px';
      });
      if (dash) {
        dash.style.transform = 'perspective(1200px) rotateY(' + (-6 + nx * 4) + 'deg) rotateX(' + (4 - ny * 4) + 'deg)';
      }
      rAFid = null;
    });
  }
  if (window.matchMedia('(pointer:fine)').matches) {
    window.addEventListener('mousemove', onMove);
  }

  /* ---- custom cursor + magnetic buttons ---- */
  var cursor = document.getElementById('cursor');
  var cx = window.innerWidth / 2, cy = window.innerHeight / 2;
  var tx = cx, ty = cy;

  if (cursor && window.matchMedia('(pointer:fine)').matches) {
    document.addEventListener('mousemove', function (e) {
      tx = e.clientX; ty = e.clientY;
      cursor.classList.add('is-on');
    });
    document.addEventListener('mouseleave', function () { cursor.classList.remove('is-on'); });

    (function loop() {
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      cursor.style.transform = 'translate(' + cx + 'px,' + cy + 'px) translate(-50%, -50%)';
      requestAnimationFrame(loop);
    })();

    document.querySelectorAll('[data-cursor]').forEach(function (el) {
      var mode = el.dataset.cursor; // link | magnet | card | play
      el.addEventListener('mouseenter', function () { cursor.classList.add('is-' + mode); });
      el.addEventListener('mouseleave', function () { cursor.classList.remove('is-' + mode); });
    });

    /* magnetic effect on buttons */
    document.querySelectorAll('[data-cursor="magnet"]').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var mx = e.clientX - (r.left + r.width / 2);
        var my = e.clientY - (r.top + r.height / 2);
        el.style.transform = 'translate(' + (mx * 0.18) + 'px,' + (my * 0.28) + 'px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }

  /* ---- gallery: hover-to-play + click-to-play (when click cursor would be on play btn) ---- */
  document.querySelectorAll('.g-item video[data-autohover]').forEach(function (v) {
    var item = v.closest('.g-item');
    if (!item) return;
    item.addEventListener('mouseenter', function () { v.play().catch(function () {}); });
    item.addEventListener('mouseleave', function () { v.pause(); v.currentTime = 0; });
  });
  document.querySelectorAll('.g-play').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var v = btn.parentElement.querySelector('video');
      if (!v) return;
      v.muted = !v.muted; // toggle audio on
      v.controls = true;
      btn.style.display = 'none';
      v.play().catch(function () {});
    });
  });

  /* ---- smooth scroll for nav anchors w/ header offset ---- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      var top = el.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });

  /* ---- sticky-scroll storytelling for approach ---- */
  var steps     = Array.prototype.slice.call(document.querySelectorAll('.story__step'));
  var labels    = Array.prototype.slice.call(document.querySelectorAll('#storyLabels span'));
  var storyNum  = document.getElementById('storyNum');
  var storyProg = document.getElementById('storyProgress');

  if (steps.length) {
    var storyIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var idx = parseInt(entry.target.dataset.step, 10);
          steps.forEach(function (s) { s.classList.remove('is-active'); });
          entry.target.classList.add('is-active');
          if (storyNum)  storyNum.textContent = String(idx).padStart(2, '0');
          if (storyProg) storyProg.style.width = ((idx / steps.length) * 100) + '%';
          labels.forEach(function (l, i) {
            l.classList.toggle('is-on', i === idx - 1);
          });
        }
      });
    }, { rootMargin: '-40% 0px -45% 0px', threshold: 0 });
    steps.forEach(function (s) { storyIO.observe(s); });
  }

})();
