/* WANDERLUST: interactions and animations */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----- Hero slideshow (cross-fade + slow zoom) ----- */
  var slides = $$('.slide'), dots = $$('.dot'), cur = 0, timer;
  function show(i) {
    cur = (i + slides.length) % slides.length;
    slides.forEach(function (s, k) {
      s.classList.remove('active');
      if (k === cur) { void s.offsetWidth; s.classList.add('active'); }
    });
    dots.forEach(function (d, k) { d.classList.toggle('active', k === cur); });
  }
  function auto() { clearInterval(timer); if (!reduce) timer = setInterval(function () { show(cur + 1); }, 6000); }
  dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); auto(); }); });
  slides.forEach(function (s) { var u = s.style.backgroundImage; if (u) { var m = u.match(/url\(["']?(.*?)["']?\)/); if (m) new Image().src = m[1]; } });
  auto();

  /* ----- Mobile menu ----- */
  var burger = $('#burger'), links = $('#navlinks');
  function closeMenu() { burger.classList.remove('open'); links.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
  burger.addEventListener('click', function () {
    var o = links.classList.toggle('open');
    burger.classList.toggle('open', o);
    burger.setAttribute('aria-expanded', o);
  });
  $$('#navlinks a').forEach(function (a) { a.addEventListener('click', closeMenu); });

  /* ----- Scroll: progress bar, sticky shadow, back to top, active link ----- */
  var nav = $('#navbar'), bar = $('#progress'), top = $('#totop');
  var navA = $$('#navlinks a'), secs = navA.map(function (a) { return $(a.getAttribute('href')); });
  function onScroll() {
    var y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (h > 0 ? y / h * 100 : 0) + '%';
    nav.classList.toggle('scrolled', y > 40);
    top.classList.toggle('show', y > 700);
    var c = -1; secs.forEach(function (s, i) { if (s && s.offsetTop - 140 <= y) c = i; });
    navA.forEach(function (a, i) { a.classList.toggle('on', i === c); });
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  top.addEventListener('click', function () { scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

  /* ----- Reveal on scroll (cards come in one after another) ----- */
  $$('.destination_cards,.feature-cards,.package_container,.experience-container,.reviews-container,.contact-details').forEach(function (g) {
    $$('.reveal', g).forEach(function (el, i) { el.style.setProperty('--d', (i % 3) * 120 + 'ms'); });
  });
  function count(el) {
    var end = +el.dataset.count, suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = end + suf; return; }
    var t0 = performance.now(), dur = 1600;
    (function tick(t) {
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * e) + suf;
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var t = e.target; t.classList.add('in'); io.unobserve(t);
      setTimeout(function () { t.style.setProperty('--d', '0ms'); }, 1500);
      $$('[data-count]', e.target).forEach(count);
    });
  }, { threshold: .15 });
  $$('.reveal').forEach(function (el) { io.observe(el); });

  /* ----- Search: filters the destination cards ----- */
  var cards = $$('.destination_card'), none = $('#noMatch');
  function filter(q) {
    q = q.trim().toLowerCase(); var n = 0;
    cards.forEach(function (c) {
      var ok = !q || c.dataset.name.toLowerCase().indexOf(q) > -1;
      c.classList.toggle('hide', !ok); if (ok) n++;
    });
    none.hidden = n > 0;
  }
  $('#s_dest').addEventListener('input', function (e) { if (!e.target.value) filter(''); });
  $('#searchForm').addEventListener('submit', function (e) {
    e.preventDefault(); filter($('#s_dest').value);
    $('#destinations').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  });

  /* ----- Forms: friendly confirmation message ----- */
  $$('form[data-thanks]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var m = $('.form_msg', f.parentNode); m.textContent = f.dataset.thanks; m.classList.add('show');
      f.reset(); setTimeout(function () { m.classList.remove('show'); }, 6000);
    });
  });
})();
