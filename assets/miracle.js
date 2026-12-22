/* Miracle Eventz shared behaviour. Small, dependency-free, and everything works without it. */
(function () {
  var doc = document, rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var IO = 'IntersectionObserver' in window;

  /* Header: hairline once the page scrolls */
  var hdr = doc.querySelector('.site-header');
  if (hdr) {
    var onScroll = function () { hdr.classList.toggle('is-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  /* Menus built on <details>: close on outside click and on Escape; one open at a time */
  var menus = [].slice.call(doc.querySelectorAll('details[data-menu]'));
  doc.addEventListener('click', function (e) {
    menus.forEach(function (d) { if (d.open && !d.contains(e.target)) d.open = false; });
  });
  doc.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    menus.forEach(function (d) { if (d.open) { d.open = false; var s = d.querySelector('summary'); if (s) s.focus(); } });
  });
  menus.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) menus.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

  /* Falling stars: built here so pages carry no markup for them; paused off-screen.
     Built one frame after the first paint, not during initial script evaluation: this
     band sits right over the hero text, so creating its nodes and writing their inline
     styles synchronously here was adding to the style/layout work the browser must do
     before it can paint that text (the page's LCP element). A single rAF delay is well
     under one frame and not noticeable, since the band plays a looping fall animation
     regardless of exactly when it starts. */
  var starHosts = doc.querySelectorAll('[data-stars]');
  if (starHosts.length) {
    var buildStars = function () {
      [].forEach.call(starHosts, function (host) {
        if (rm) return;
        var n = parseInt(host.getAttribute('data-stars'), 10) || 12; if (window.innerWidth < 760) n = Math.round(n / 2); var box = doc.createElement('div');
        box.className = 'stars'; box.setAttribute('aria-hidden', 'true');
        var glyphs = ['✦', '✧', '★', '·'];
        for (var i = 0; i < n; i++) {
          var s = doc.createElement('i');
          s.textContent = glyphs[i % glyphs.length];
          s.style.left = (Math.random() * 100).toFixed(1) + '%';
          s.style.fontSize = (8 + Math.random() * 14).toFixed(0) + 'px';
          s.style.animationDuration = (9 + Math.random() * 9).toFixed(1) + 's';
          s.style.animationDelay = (-Math.random() * 18).toFixed(1) + 's';
          box.appendChild(s);
        }
        host.insertBefore(box, host.firstChild);
        if (IO) new IntersectionObserver(function (e) { box.classList.toggle('is-paused', !e[0].isIntersecting); }).observe(host);
      });
    };
    if (rm) { /* reduced motion: skip entirely, nothing to build */ }
    else if ('requestIdleCallback' in window) requestIdleCallback(buildStars, { timeout: 200 });
    else requestAnimationFrame(function () { requestAnimationFrame(buildStars); });
  }

  /* Photo reel: pauses off-screen */
  [].forEach.call(doc.querySelectorAll('.reel'), function (r) {
    if (IO) new IntersectionObserver(function (e) { r.classList.toggle('is-paused', !e[0].isIntersecting); }).observe(r);
  });

  /* Mobile consultation bar: after the first call-to-action buttons, hidden at the final call to action */
  var bar = doc.querySelector('.mbar'), first = doc.querySelector('.hero .btns'), last = doc.querySelector('section.cta');
  if (bar && IO) {
    var pastFirst = !first, atLast = false;
    var u = function () { bar.classList.toggle('show', pastFirst && !atLast); };
    if (first) new IntersectionObserver(function (e) { pastFirst = !e[0].isIntersecting && e[0].boundingClientRect.top < 0; u(); }).observe(first);
    if (last) new IntersectionObserver(function (e) { atLast = e[0].isIntersecting; u(); }).observe(last);
    u();
  }

  /* GA4 click events: WhatsApp, phone and email links, with where on the page they were */
  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="https://wa.me/"],a[href^="tel:"],a[href^="mailto:"]');
    if (!a || typeof window.gtag !== 'function') return;
    var h = a.getAttribute('href'), t = a.getAttribute('data-track') || (h.indexOf('tel:') === 0 ? 'call' : h.indexOf('mailto:') === 0 ? 'email' : 'whatsapp');
    window.gtag('event', t + '_click', { link_location: a.getAttribute('data-where') || 'other', page_path: location.pathname });
  });
})();

/* Forms marked data-ajax send without leaving the page; without JS they post normally. */
(function () {
  if (!window.fetch || !window.FormData) return;
  document.querySelectorAll('form[data-ajax]').forEach(function (form) {
    var btn = form.querySelector('[type=submit]'), err = form.querySelector('.form-error'), label = btn ? btn.textContent : '';
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      if (err) err.hidden = true;
      if (btn) { btn.disabled = true; btn.textContent = form.getAttribute('data-sending') || label; }
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } }).then(function (r) {
        if (!r.ok) throw new Error('Formspree ' + r.status);
        var done = document.createElement('p'); done.className = 'form-done'; done.setAttribute('role', 'status'); done.tabIndex = -1;
        done.textContent = form.getAttribute('data-done'); form.replaceWith(done); done.focus();
        if (typeof window.gtag === 'function') {
          var lab = form.getAttribute('data-label') || 'form';
          window.gtag('event', 'conversion', { send_to: 'G-ZNKNB3BL2D', event_category: 'form', event_label: lab });
          window.gtag('event', 'generate_lead', { form_name: lab, page_path: location.pathname });
        }
      }).catch(function () {
        if (err) err.hidden = false;
        if (btn) { btn.disabled = false; btn.textContent = label; }
      });
    });
  });
})();

/* Links with data-scope (service page) choose the matching option in the brief form they lead to. */
(function () {
  var sel = document.querySelector('#brief select[name=scope]');
  if (!sel) return;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-scope]');
    if (a) sel.value = a.getAttribute('data-scope');
  });
})();
