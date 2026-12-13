/* Miracle Eventz homepage. Progressive enhancement only: with JS off, every
   section shows and the quote form posts to Formspree as a normal form. */
(function () {
  'use strict';
  var d = document, w = window;
  var reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Old single-page links (#portfolio, #case-x, #story-x ...) go to the real pages */
  var h = (location.hash || '').slice(1);
  var routes = {
    portfolio: '/work/', stories: '/stories/', thinking: '/thinking.html',
    services: '/event-management-company-chhatrapati-sambhajinagar.html', testimonials: '/testimonials.html',
    contact: '/contact.html'
  };
  if (h === 'quote') { history.replaceState(null, '', '#enquiry'); }
  else if (routes[h]) { location.replace(routes[h]); return; }
  else if (/^case-[a-z0-9-]+$/.test(h)) { location.replace('/work/' + h.slice(5) + '.html'); return; }
  else if (/^story-[a-z0-9-]+$/.test(h)) { location.replace('/stories/' + h.slice(6) + '.html'); return; }

  /* 2. Reveals: one quiet entrance per block */
  var rev = d.querySelectorAll('[data-reveal]');
  if (!reduce && 'IntersectionObserver' in w && rev.length) {
    d.documentElement.classList.add('reveal-armed');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    rev.forEach(function (el) {
      if (el.getBoundingClientRect().top < w.innerHeight) el.classList.add('is-in'); else io.observe(el);
    });
  }

  /* 3. Founder photo parallax: desktop only, off with reduced motion */
  var px = d.querySelectorAll('[data-parallax]');
  if (!reduce && px.length && w.matchMedia('(min-width: 761px)').matches) {
    var ticking = false;
    var run = function () {
      ticking = false;
      px.forEach(function (el) {
        var r = el.parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > w.innerHeight) return;
        var p = (r.top + r.height / 2 - w.innerHeight / 2) / w.innerHeight;
        el.style.transform = 'translateY(' + (p * -24).toFixed(1) + 'px) scale(1.08)';
      });
    };
    w.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
    run();
  }

  /* 4. Seven-step quote form */
  var f = d.querySelector('[data-quote]');
  if (!f || !w.fetch || !w.FormData) return;
  var steps = f.querySelectorAll('.q-step'), n = steps.length, cur = 0;
  var err = f.querySelector('.q-error'), bar = f.querySelector('.q-bar i'), cnt = f.querySelector('.q-count b');
  var next = f.querySelector('[data-q="next"]'), back = f.querySelector('[data-q="back"]'), sub = f.querySelector('[data-q="submit"]');
  var done = d.querySelector('.q-done');
  f.classList.add('js-quote');

  var range = f.querySelector('#q-guests'), out = f.querySelector('#q-guests-out');
  if (range && out) range.addEventListener('input', function () { out.textContent = range.value + ' guests'; });

  function val(name) { var el = f.querySelector('[name="' + name + '"]:checked') || f.querySelector('[name="' + name + '"]:not([type=radio]):not([type=checkbox])'); return el ? el.value.trim() : ''; }
  var msg = {
    1: 'Choose the type of event to continue.', 2: 'Choose a date to continue.',
    4: 'Choose a budget range to continue.', 5: 'Choose a venue status to continue.'
  };
  function check(i) {
    var s = i + 1;
    if (msg[s]) return val(['eventType', 'date', '', 'budget', 'venue'][i]) ? '' : msg[s];
    if (s === 7) {
      if (!val('name')) return 'Please enter your name.';
      if (!/\S+@\S+\.\S+/.test(val('email'))) return 'Please enter a valid email.';
      if (val('phone').length < 7) return 'Please enter a phone number.';
    }
    return '';
  }
  function show(i, focus) {
    cur = i;
    steps.forEach(function (s, k) { s.classList.toggle('is-on', k === i); });
    f.classList.toggle('is-first', i === 0);
    f.classList.toggle('is-last', i === n - 1);
    if (bar) bar.style.width = Math.round((i + 1) / n * 100) + '%';
    if (cnt) cnt.textContent = i + 1;
    err.hidden = true;
    if (focus) { steps[i].setAttribute('tabindex', '-1'); steps[i].focus({ preventScroll: true }); }
  }
  function fail(m) { err.textContent = m; err.hidden = false; }
  next.addEventListener('click', function () { var m = check(cur); if (m) return fail(m); show(cur + 1, true); });
  back.addEventListener('click', function () { if (cur > 0) show(cur - 1, true); });
  f.addEventListener('change', function (e) {
    // a single-choice step moves on by itself once picked
    if (e.target.type === 'radio' && cur < n - 1) setTimeout(function () { show(cur + 1, true); }, 220);
  });
  f.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT' && cur < n - 1) { e.preventDefault(); next.click(); }
  });
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    for (var i = 0; i < n; i++) { var m = check(i); if (m) { show(i, true); return fail(m); } }
    var data = new FormData(f);
    data.set('addons', data.getAll('addons').join(', '));   // same single field as before
    sub.disabled = true; sub.textContent = 'Submitting…';
    fetch(f.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } }).then(function (r) {
      if (!r.ok) throw new Error('Formspree ' + r.status);
      var labels = { wedding: 'wedding', corporate: 'corporate event', milestone: 'milestone celebration', graduation: 'graduation', festival: 'festival', engagement: 'engagement' };
      var first = (val('name').split(' ')[0]) || 'there';
      done.querySelector('p').textContent = 'Thanks, ' + first + ' — we\'ve got your ' + (labels[val('eventType')] || 'event') + ' details. A planner will email you at ' + val('email') + ' within one business day.';
      f.hidden = true; done.hidden = false; done.focus();
      if (typeof w.gtag === 'function') {
        w.gtag('event', 'conversion', { send_to: 'G-ZNKNB3BL2D', event_category: 'form', event_label: 'quote_flow' });
        w.gtag('event', 'generate_lead', { form_name: 'quote_flow', event_type: val('eventType'), page_path: location.pathname });
      }
      if (!reduce) confetti();
    }).catch(function () {
      fail('Something went wrong sending your request — please try again, or reach us directly on the Contact page.');
      sub.disabled = false; sub.textContent = 'Submit request';
    });
  });
  show(0, false);
  // arriving on /#enquiry: settle the jump once fonts and images have laid out
  if (location.hash === '#enquiry') w.addEventListener('load', function () { d.getElementById('enquiry').scrollIntoView(); });

  function confetti() {
    var c = d.createElement('canvas'); c.className = 'confetti'; d.body.appendChild(c);
    var x = c.getContext('2d'), W = c.width = innerWidth, H = c.height = innerHeight;
    var col = ['#7B2FF7', '#D81B6A', '#FFD23F', '#A6E22E', '#F23F8E'], ps = [], t0 = performance.now();
    for (var i = 0; i < 140; i++) ps.push({ x: W / 2, y: H * 0.45, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 13 - 4, r: Math.random() * 6 + 4, c: col[i % 5], a: Math.random() * 6 });
    (function tick(t) {
      x.clearRect(0, 0, W, H);
      ps.forEach(function (p) { p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.a += 0.2; x.fillStyle = p.c; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); });
      if (t - t0 < 2600) requestAnimationFrame(tick); else c.remove();
    })(t0);
  }
})();
