/* =========================================================
   Opening experience controller
   Runs after app.js (which translates the intro and wires the EN | मराठी buttons).
   - Skipped automatically for deep links (#s01–#s23) and for a reload in the same session.
   - ?intro=1 forces it.  Esc / "Skip intro" / the CTA all enter the presentation.
   ========================================================= */
(function () {
  'use strict';
  var root = document.documentElement, body = document.body;
  var intro = document.getElementById('intro');
  if (!intro) return;
  var main = document.getElementById('main'), bar = document.querySelector('header.bar'), fab = document.querySelector('.fab');
  var params = new URLSearchParams(location.search);
  var force = params.get('intro') === '1';
  var seen = false; try { seen = sessionStorage.getItem('vtm27.intro') === 'seen'; } catch (e) {}
  var deep = /^#s\d\d$/.test(location.hash);

  function setInert(on) {
    [main, bar, fab, document.querySelector('.skip')].forEach(function (el) { if (!el) return; if (on) { el.setAttribute('inert', ''); el.setAttribute('aria-hidden', 'true'); } else { el.removeAttribute('inert'); el.removeAttribute('aria-hidden'); } });
  }
  function finish(focusMain) {
    body.classList.remove('intro-open'); body.classList.add('intro-done'); setInert(false);
    try { sessionStorage.setItem('vtm27.intro', 'seen'); } catch (e) {}
    if (focusMain && main) { main.setAttribute('tabindex', '-1'); main.focus({ preventScroll: true }); }
  }
  function enter() {
    if (body.classList.contains('intro-done') || intro.classList.contains('leaving')) return;
    var rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo(0, 0);
    if (rm) { finish(true); return; }
    intro.classList.add('leaving');
    setTimeout(function () { finish(true); }, 560);
  }

  if (!force && (deep || seen)) { finish(false); return; }

  body.classList.add('intro-open'); setInert(true);

  /* lay the route out: measure paths, set dash lengths, place km markers along the 21K lane */
  var svg = intro.querySelector('.intro-art');
  svg.querySelectorAll('.draw').forEach(function (p) { try { p.style.setProperty('--len', Math.ceil(p.getTotalLength()) + 2); } catch (e) {} });
  var lane = svg.querySelector('.l21'), kmG = svg.querySelector('.kms');
  if (lane && kmG) {
    var L = lane.getTotalLength(), n = 7;
    for (var i = 1; i <= n; i++) {
      var pt = lane.getPointAtLength(L * i / (n + 1));
      var c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('cx', pt.x.toFixed(1)); c.setAttribute('cy', pt.y.toFixed(1)); c.setAttribute('r', '3.2'); c.setAttribute('class', 'km');
      c.style.setProperty('--t', (1.2 + i * 0.16).toFixed(2) + 's'); kmG.appendChild(c);
    }
    var end = lane.getPointAtLength(L * 0.995), fin = svg.querySelector('.fin');
    if (fin) { fin.setAttribute('cx', end.x.toFixed(1)); fin.setAttribute('cy', end.y.toFixed(1)); }
  }

  intro.querySelector('.intro-go').addEventListener('click', enter);
  intro.querySelector('.intro-skip').addEventListener('click', enter);
  intro.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { e.preventDefault(); enter(); return; }
    if (e.key !== 'Tab') return;               // keep focus inside the opening screen
    var f = Array.prototype.filter.call(intro.querySelectorAll('button'), function (b) { return b.offsetParent; });
    var a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });

  /* start the reveal on the next frame (text is already in the visitor's language) */
  requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('intro-run'); }); });
  intro.focus({ preventScroll: true });   /* screen readers start at the dialog; Tab reaches language, skip and the main button */
})();
