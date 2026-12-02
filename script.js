/* =====================================================
   KHUNG KHỞI ĐẦU — JS vanilla, chia thành các khối độc lập.
   Khối nào không cần thì xoá cả khối, các khối khác vẫn chạy.
   ===================================================== */
(function () {
  'use strict';

  var doc = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(pointer: fine)').matches;
  var hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

  // Báo cho CSS biết JS đã chạy (để bật trạng thái ẩn của .reveal)
  doc.classList.add('js');

  /* ============ 1. PRELOADER ============ */
  var pre = document.getElementById('preloader');
  var preCount = document.getElementById('preCount');
  var preFill = document.getElementById('preFill');
  var val = 0;
  var preTimer = setInterval(function () {
    val = Math.min(100, val + Math.random() * 9 + 3);
    preCount.textContent = Math.floor(val);
    preFill.style.width = val + '%';
    if (val >= 100) {
      clearInterval(preTimer);
      setTimeout(function () { pre.classList.add('done'); heroIn(); }, 250);
    }
  }, 40);

  /* ============ 2. HEADER + THANH TIẾN TRÌNH ============ */
  var topbar = document.getElementById('topbar');
  var bar = document.getElementById('progressBar');
  function onScroll() {
    var y = window.scrollY;
    var max = doc.scrollHeight - innerHeight;
    topbar.classList.toggle('stuck', y > 40);
    bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ============ 3. MENU MOBILE ============ */
  var burger = document.getElementById('burger');
  var menu = document.getElementById('menu');
  burger.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  menu.addEventListener('click', function (e) {
    if (e.target.closest('a')) { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
  });

  /* ============ 4. HIỆN DẦN KHI CUỘN (IntersectionObserver, không cần GSAP) ============ */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.reveal').forEach(function (el, i) {
    // Trễ nhẹ theo thứ tự trong cùng nhóm để tạo hiệu ứng "xếp tầng"
    var sibs = el.parentElement.querySelectorAll(':scope > .reveal');
    el.style.transitionDelay = Math.min(Array.prototype.indexOf.call(sibs, el), 4) * 0.08 + 's';
    io.observe(el);
  });

  /* ============ 5. SỐ ĐẾM TĂNG DẦN ============ */
  var counters = document.querySelectorAll('[data-count]');
  var cio = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      cio.unobserve(en.target);
      var el = en.target, end = +el.dataset.count, suf = el.dataset.suffix || '';
      if (reduce) { el.textContent = end + suf; return; }
      var t0 = performance.now(), dur = 1600;
      (function tick(t) {
        var p = Math.min(1, (t - t0) / dur);
        var eased = 1 - Math.pow(1 - p, 3);          // easeOutCubic
        el.textContent = Math.round(end * eased) + (p === 1 ? suf : '');
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    });
  }, { threshold: 0.6 });
  counters.forEach(function (el) { cio.observe(el); });

  /* ============ 6. CON TRỎ TÙY CHỈNH ============ */
  if (fine && !reduce) {
    var dot = document.getElementById('curDot');
    var ring = document.getElementById('curRing');
    var mx = -100, my = -100, rx = -100, ry = -100;
    document.body.classList.add('has-cursor');
    addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.left = mx + 'px'; dot.style.top = my + 'px';
    });
    (function loop() {                                // vòng ngoài đuổi theo chấm với độ trễ
      rx += (mx - rx) * 0.12; ry += (my - ry) * 0.12;
      ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
      requestAnimationFrame(loop);
    })();
    document.addEventListener('mouseover', function (e) {
      ring.classList.toggle('hover', !!e.target.closest('a, button, .card, .panel'));
    });
  }

  /* ============ 7. VẦNG SÁNG THEO CHUỘT TRÊN CARD ============ */
  document.querySelectorAll('.glow').forEach(function (el) {
    el.addEventListener('mousemove', function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ============ 8. NÚT "TỪ TÍNH" ============ */
  if (fine && !reduce) {
    document.querySelectorAll('.magnetic').forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) * 0.25;
        var dy = (e.clientY - (r.top + r.height / 2)) * 0.35;
        btn.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      });
      btn.addEventListener('mouseleave', function () { btn.style.transform = ''; });
    });
  }

  /* ============ 9. HẠT SÁNG Ở HERO (Canvas 2D) ============ */
  var cv = document.getElementById('particles');
  if (cv && !reduce) {
    var ctx = cv.getContext('2d');
    var W, H, dpr = Math.min(devicePixelRatio || 1, 2), parts = [];
    function size() {
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function spawn(initial) {
      return {
        x: Math.random() * W, y: initial ? Math.random() * H : H + 10,
        r: Math.random() * 1.8 + 0.4, vy: Math.random() * 0.4 + 0.15,
        vx: (Math.random() - 0.5) * 0.2, a: Math.random() * 0.5 + 0.2,
        c: Math.random() < 0.7 ? '227,53,60' : '255,181,71'
      };
    }
    size();
    var N = innerWidth < 700 ? 30 : 70;
    for (var i = 0; i < N; i++) parts.push(spawn(true));
    addEventListener('resize', size);
    (function draw() {
      ctx.clearRect(0, 0, W, H);
      parts.forEach(function (p, i) {
        p.y -= p.vy; p.x += p.vx;
        if (p.y < -10) parts[i] = spawn(false);
        ctx.beginPath();
        ctx.fillStyle = 'rgba(' + p.c + ',' + p.a + ')';
        ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        ctx.fill();
      });
      requestAnimationFrame(draw);
    })();
  }

  /* ============ 10. CUỘN MƯỢT (Lenis) + GSAP ============ */
  var lenis = null;
  if (typeof window.Lenis !== 'undefined' && !reduce) {
    lenis = new Lenis({ duration: 1.15 });
    if (hasGsap) {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll', ScrollTrigger.update);          // đồng bộ Lenis với ScrollTrigger
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    }
  }
  // Bấm link #anchor: dùng Lenis nếu có, không thì cuộn thường
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      var target = id === '#top' ? 0 : document.querySelector(id);
      if (target === null) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: -60 });
      else if (target === 0) scrollTo({ top: 0, behavior: 'smooth' });
      else target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  /* ---- Hero vào cảnh (GSAP; không có GSAP thì hiện luôn) ---- */
  function heroIn() {
    if (!hasGsap || reduce) return;
    gsap.from('.hero-inner > *', { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.12 });
  }

  /* ---- Cuộn ngang có ghim (chỉ màn rộng + có GSAP) ---- */
  var wrap = document.getElementById('he-sinh-thai');
  var track = document.getElementById('hTrack');
  if (hasGsap && !reduce && wrap && track) {
    ScrollTrigger.matchMedia({
      '(min-width: 900px)': function () {
        wrap.classList.add('is-pinned');
        var dist = function () { return Math.max(0, track.scrollWidth - innerWidth + 80); };
        gsap.to(track, {
          x: function () { return -dist(); },
          ease: 'none',
          scrollTrigger: {
            trigger: wrap, start: 'top top',
            end: function () { return '+=' + dist(); },
            pin: true, scrub: 1, invalidateOnRefresh: true
          }
        });
        // Trả lại trạng thái cũ khi thu nhỏ cửa sổ dưới 900px
        return function () { wrap.classList.remove('is-pinned'); gsap.set(track, { clearProps: 'transform' }); };
      }
    });
  }

  // Hết ảnh/font mới tính lại vị trí ghim cho chuẩn
  addEventListener('load', function () { if (hasGsap) ScrollTrigger.refresh(); });
})();
