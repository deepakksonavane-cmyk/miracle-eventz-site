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
    rev.forEach(function (el) { io.observe(el); });  // the observer also reports blocks already on screen
  }

  /* 3. Scroll story: progress line, hero photo drift, timeline and method road that fill
     as you read, photo chapter that travels sideways, founder parallax. One rAF loop.
     Off with reduced motion; every section is complete without it. */
  if (!reduce) {
    var root = d.documentElement;
    var progressEl = d.querySelector('.story-progress');
    var heroPh = d.querySelector('[data-drift]');
    var tl = d.querySelector('.timeline-cards'), tlCards = tl ? tl.querySelectorAll('.card') : [];
    var road = d.querySelector('.path'), roadSteps = road ? road.querySelectorAll('li') : [];
    var reelBox = d.querySelector('.field-reel'), reelTrack = reelBox && reelBox.querySelector('.reel-track');
    var px = d.querySelectorAll('[data-parallax]');
    var wide = w.matchMedia('(min-width: 761px)');
    var linkedReel = function () { return reelBox && wide.matches && !reelBox.classList.contains('is-manual'); };
    root.classList.add('story-armed');
    if (reelBox) {
      // a keyboard or touchpad user who moves inside the strip takes over from the scroll link
      reelBox.addEventListener('focusin', function () { reelBox.classList.add('is-manual'); reelBox.classList.remove('is-linked'); });
      reelBox.addEventListener('wheel', function (e) { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { reelBox.classList.add('is-manual'); reelBox.classList.remove('is-linked'); } }, { passive: true });
    }
    // how far a block has travelled through the viewport: 0 as it enters at `start`, 1 at `end`
    var through = function (el, start, end) {
      var r = el.getBoundingClientRect(), vh = w.innerHeight;
      var p = (vh * start - r.top) / (r.height + vh * (start - end));
      return p < 0 ? 0 : p > 1 ? 1 : p;
    };
    var ticking = false;
    var frame = function () {
      ticking = false;
      var max = root.scrollHeight - w.innerHeight;
      if (progressEl) progressEl.style.setProperty('--p', max > 0 ? (w.scrollY / max).toFixed(4) : 0);
      if (heroPh && wide.matches) {
        var y = Math.min(w.scrollY, 700);
        heroPh.style.setProperty('--d1', (-y * 0.10).toFixed(1) + 'px');
        heroPh.style.setProperty('--d2', (-y * 0.22).toFixed(1) + 'px');
      }
      if (tl) {
        var f = through(tl, 0.85, 0.45);
        tl.style.setProperty('--fill', f.toFixed(3));
        tlCards.forEach(function (c, k) { c.classList.toggle('is-lit', f >= k / Math.max(1, tlCards.length - 1) - 0.02); });
      }
      if (road) {
        var g = through(road, 0.9, 0.55);
        road.style.setProperty('--fill', g.toFixed(3));
        roadSteps.forEach(function (st, k) { st.classList.toggle('is-lit', g >= k / roadSteps.length); });
      }
      if (reelTrack) {
        var on = linkedReel();
        reelBox.classList.toggle('is-linked', !!on);
        if (on) {
          var travel = reelTrack.scrollWidth - reelBox.clientWidth;
          var t = through(reelBox, 1, 0.1);
          reelTrack.style.setProperty('--x', (-Math.max(0, travel) * t).toFixed(1) + 'px');
        }
      }
      if (wide.matches) px.forEach(function (el) {
        var r = el.parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > w.innerHeight) return;
        var q = (r.top + r.height / 2 - w.innerHeight / 2) / w.innerHeight;
        el.style.transform = 'translateY(' + (q * -24).toFixed(1) + 'px) scale(1.08)';
      });
    };
    var ask = function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
    w.addEventListener('scroll', ask, { passive: true });
    w.addEventListener('resize', ask);
    // No eager first measure: every tracked element starts below the fold, the CSS
    // custom-property fallbacks (--p:0, --fill:1) already match their resting state,
    // and the scroll/resize listeners correct the real value before the reader
    // reaches any of them. Skipping it keeps getBoundingClientRect() off the
    // first-paint critical path (mobile LCP).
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
