/* =========================================================
   Vaijapur Town Marathon 2027 planning showcase: script
   No photographs and no image loading: all artwork is inline SVG.
   All visitor-facing text comes from window.VTM_I18N (js/i18n-en.js, js/i18n-mr.js).
   Static nodes carry data-i18n / data-i18n-tn / data-i18n-text / data-i18n-attr keys;
   dynamic components call t(key) and are re-rendered on every language change.
   ========================================================= */
(function () {
'use strict';
const I18N = window.VTM_I18N || {};
const LANGS = ['en'];
const STORE = 'vtm27.pub';
let lang = 'en';
try { const s = localStorage.getItem(STORE); if (LANGS.includes(s)) lang = s; } catch (e) {}
const urlLang = new URLSearchParams(location.search).get('lang');
if (LANGS.includes(urlLang)) lang = urlLang;

/** translate: current language, then English, then the key itself (makes gaps visible in QA) */
const t = (k, vars) => {
  let v = (I18N[lang] && I18N[lang][k]) ?? (I18N.en && I18N.en[k]) ?? k;
  if (vars) for (const n in vars) v = v.split('{' + n + '}').join(vars[n]);
  return v;
};
window.vtmT = t;

document.documentElement.classList.add('js');
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const secs = $$('.sec');
const pad = n => String(n).padStart(2, '0');
$('#totN').textContent = pad(secs.length);

/* ---------- static translation pass ---------- */
function textNodeOf(el) {
  if (el._tn && el._tn.parentNode === el) return el._tn;
  el._tn = [...el.childNodes].find(n => n.nodeType === 3 && /\p{L}/u.test(n.textContent)) || null;
  return el._tn;
}
function applyStatic() {
  $$('[data-i18n]').forEach(el => { el.innerHTML = t(el.dataset.i18n); });
  $$('[data-i18n-text]').forEach(el => { el.textContent = t(el.dataset.i18nText); });
  $$('[data-i18n-tn]').forEach(el => { const n = textNodeOf(el); if (n) { const lead = n.textContent.match(/^\s*/)[0], tr = n.textContent.match(/\s*$/)[0]; n.textContent = lead + t(el.dataset.i18nTn) + tr; } });
  $$('[data-i18n-attr]').forEach(el => el.dataset.i18nAttr.split(';').forEach(p => { const [a, k] = p.split(':'); el.setAttribute(a, t(k)); }));
  document.title = t('doc.title');
}

/* ---------- stacked tables on phones: copy each column header into its cells ---------- */
function labelTables() { $$('table.cmp.stack').forEach(tb => { const hs = $$('thead th', tb).map(th => th.textContent.trim());
  $$('tbody tr', tb).forEach(tr => { let col = 0; [...tr.children].forEach(td => { const span = +(td.getAttribute('colspan') || 1); td.dataset.label = span > 1 ? '' : (hs[col] || ''); col += span; }); }); }); }

/* ---------- menu ---------- */
const mgrid = $('#mgrid');
function renderMenu() { mgrid.innerHTML = secs.map((s, i) => `<a href="#${s.id}" class="${i === cur ? 'on' : ''}" lang="${lang}"><span>${pad(i + 1)}</span>${s.dataset.title}</a>`).join(''); }
const menu = $('#menu'), menuBtn = $('#menuBtn');
function openMenu(o) { menu.classList.toggle('open', o); menuBtn.setAttribute('aria-expanded', o); document.body.style.overflow = o ? 'hidden' : ''; if (o) { const on = $('.mgrid a.on'); (on || $('#menuClose')).focus(); } else menuBtn.focus(); }
menuBtn.onclick = () => openMenu(true);
$('#menuClose').onclick = () => openMenu(false);
mgrid.addEventListener('click', e => { if (e.target.closest('a')) { menu.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false); document.body.style.overflow = ''; } });
/* focus trap inside the open menu */
menu.addEventListener('keydown', e => { if (e.key !== 'Tab') return; const f = $$('a,button', menu).filter(x => x.offsetParent); const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } });

/* ---------- next-section links ---------- */
$$('.next-link').forEach(a => { if (!a.innerHTML.trim()) a.dataset.auto = '1'; });
function renderNextLinks() { $$('.next-link[data-auto]').forEach(a => { const tg = document.querySelector(a.getAttribute('href')); if (tg) a.innerHTML = `${t('nav.next')} <b>${tg.dataset.title}</b><svg width="18" height="18" aria-hidden="true"><use href="#i-right"/></svg>`; }); }

/* ---------- current section tracking ---------- */
let cur = 0; const initHash = location.hash; let hashReady = !initHash;
function setCur(i) { cur = i; const s = secs[i]; $('#curTitle').textContent = s.dataset.title; $('#curN').textContent = pad(i + 1); $$('.mgrid a').forEach((a, j) => a.classList.toggle('on', j === i)); $('#upBtn').classList.toggle('show', i > 0); $('#nextBtn').style.visibility = i === secs.length - 1 ? 'hidden' : 'visible'; /* don't write #s01 on first load: Chrome would start keyboard focus at #s01 and skip the skip-link and top bar (bug inherited from v0.2) */
  if (hashReady && !(i === 0 && !location.hash)) { try { history.replaceState(null, '', location.pathname + location.search + '#' + s.id); } catch (e) {} } }
const io = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) setCur(secs.indexOf(e.target)); }); }, { rootMargin: '-45% 0px -54% 0px' });
secs.forEach(s => io.observe(s));
const go = i => { i = Math.max(0, Math.min(secs.length - 1, i)); secs[i].scrollIntoView({ behavior: RM() ? 'auto' : 'smooth' }); };
$('#nextBtn').onclick = () => go(cur + 1);
$('#upBtn').onclick = () => go(0);

/* ---------- progress ---------- */
const prog = $('#prog');
addEventListener('scroll', () => { const h = document.documentElement.scrollHeight - innerHeight; prog.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%'; }, { passive: true });

/* ---------- fullscreen ---------- */
const fsBtns = [$('#fsBtn'), $('#fsBtn2')].filter(Boolean);
if (!(document.fullscreenEnabled || document.webkitFullscreenEnabled)) fsBtns.forEach(b => b.style.display = 'none');
const toggleFs = async () => { try { if (!document.fullscreenElement && !document.webkitFullscreenElement) { const el = document.documentElement; await (el.requestFullscreen ? el.requestFullscreen() : el.webkitRequestFullscreen()); } else { await (document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen()); } } catch (e) {} };
fsBtns.forEach(b => b.onclick = toggleFs);

/* ---------- keyboard ---------- */
addEventListener('keydown', e => {
  if (document.body.classList.contains('intro-open')) return;   /* preview: the opening screen handles its own keys */
  if (e.target.closest('input,textarea,select') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (menu.classList.contains('open')) { if (e.key === 'Escape') openMenu(false); return; }
  if (['PageDown', 'j'].includes(e.key) || (e.key === ' ' && !e.shiftKey && e.target === document.body)) { e.preventDefault(); go(cur + 1); }
  else if (['PageUp', 'k'].includes(e.key)) { e.preventDefault(); go(cur - 1); }
  else if (e.key === 'Home' && e.target === document.body) { e.preventDefault(); go(0); }
  else if (e.key === 'End' && e.target === document.body) { e.preventDefault(); go(secs.length - 1); }
  else if (e.key === 'm' || e.key === 'M') openMenu(true);
  else if (e.key === 'f' || e.key === 'F') toggleFs();
  else if (e.key === 'l' || e.key === 'L') {};
});

/* ---------- reveal ---------- */
const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.rv').forEach(el => rio.observe(el));

/* ---------- counters ---------- */
const cio = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const el = e.target, n = +el.dataset.count; cio.unobserve(el); if (RM()) return; const t0 = performance.now(); const d = 1100; const step = tm => { const p = Math.min(1, (tm - t0) / d); el.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))).toLocaleString('en-IN'); if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }), { threshold: .6 });
$$('[data-count]').forEach(el => cio.observe(el));

/* ---------- countdown to 21 Feb 2027 00:00 IST ---------- */
const cdTarget = Date.UTC(2027, 1, 20, 18, 30);
function renderCountdown() { return; const el = $('#countdown'); let ms = cdTarget - Date.now(); if (ms < 0) { el.innerHTML = `<div><b>${t('cd.race')}</b><small>${t('cd.raceday')}</small></div>`; return; } const d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4); el.innerHTML = `<div><b>${d}</b><small>${t('cd.days')}</small></div><div><b>${pad(h)}</b><small>${t('cd.hrs')}</small></div><div><b>${pad(m)}</b><small>${t('cd.min')}</small></div>`; }
setInterval(renderCountdown, 30000);

/* ---------- years since 8 Aug 1998 ---------- */
function renderYears() { const el = $('#yrs'); if (!el) return; const now = new Date(); let y = now.getFullYear() - 1998; if (now < new Date(now.getFullYear(), 7, 8)) y--; el.textContent = y; }

/* ---------- S04 races ---------- */
const RACES = { 5: { c: 'var(--k5)', d: '5', sup: 2, med: 1 }, 10: { c: 'var(--k10)', d: '10', sup: 3, med: 2 }, 21: { c: 'var(--k21)', d: '21', km: '.1', sup: 5, med: 5 } };
let raceK = 10;
const meter = (n, c) => `<div class="meter" aria-hidden="true">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'f' : ''}" style="--c:${c}"></i>`).join('')}</div>`;
function renderRace(k, animate) { raceK = +k; const r = RACES[k]; const p = $('#racePanel'); p.style.setProperty('--c', r.c);
  p.innerHTML = `<div class="race-hero" style="--c:${r.c}"><div class="dist">${r.d}<span class="km">${r.km || ''} ${t('race.km')}</span></div><div class="who">${t(`race.${k}.who`)}</div><p>${t(`race.${k}.txt`)}</p>
  <div class="distbar" aria-hidden="true">${[['5K', 5 / 21.1], ['10K', 10 / 21.1], ['21K', 1]].map(([l, w]) => `<div class="row ${l === k + 'K' ? 'on' : ''}"><span>${l}</span><i style="width:${w * 100}%"></i></div>`).join('')}</div></div>
  <dl class="specs"><div class="spec"><dt>${t('race.idealFor')}</dt><dd>${t(`race.${k}.ideal`)}</dd></div><div class="spec"><dt>${t('race.prepH')}</dt><dd>${t(`race.${k}.prep`)}</dd></div>
  <div class="spec"><dt>${t('race.support')}</dt><dd>${t('race.supportV')}${meter(r.sup, r.c)}</dd></div><div class="spec"><dt>${t('race.medical')}</dt><dd>${k == 21 ? t('race.med21') : t('race.medStd')}${meter(r.med, r.c)}</dd></div>
  <div class="spec"><dt>${t('race.timing')}</dt><dd>${t(`race.${k}.tim`)} <span class="tag t-pend" style="margin-left:4px">${t('race.pending')}</span></dd></div></dl>`;
  if (animate && !RM()) { p.classList.remove('swap'); void p.offsetWidth; p.classList.add('swap'); }
  $$('.race-tabs button').forEach(b => { b.setAttribute('aria-selected', b.dataset.race == k); b.tabIndex = b.dataset.race == k ? 0 : -1; }); }
$$('.race-tabs button').forEach(b => b.onclick = () => renderRace(b.dataset.race, true));
/* arrow-key navigation for tab lists (WAI-ARIA pattern) */
function arrowTabs(list, sel) { list.addEventListener('keydown', e => { if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return; const bs = $$(sel, list); let i = bs.indexOf(document.activeElement); if (i < 0) return; e.preventDefault(); i = e.key === 'Home' ? 0 : e.key === 'End' ? bs.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length; bs[i].focus(); bs[i].click(); }); }
arrowTabs($('.race-tabs'), 'button');

/* ---------- S05 journey ---------- */
const J = [['before', 'var(--aqua)'], ['before', 'var(--aqua)'], ['before', 'var(--aqua)'], ['before', 'var(--aqua)'], ['before', 'var(--aqua)'], ['before', 'var(--aqua)'], ['kit', 'var(--volt)'], ['race', 'var(--blaze)'], ['race', 'var(--blaze)'], ['race', 'var(--blaze)'], ['race', 'var(--blaze)'], ['race', 'var(--blaze)'], ['after', '#C9A6FF']];
let journeyBuilt = false;
function renderJourney() { const ol = $('#journey'); const shown = journeyBuilt ? $$('li', ol).map(li => li.classList.contains('in')) : [];
  ol.innerHTML = J.map((j, i) => `<li class="rv${shown[i] ? ' in' : ''}" style="--pc:${j[1]};--d:${(i % 4) * 60}ms"><div class="dot">${i + 1}</div><div class="jc"><div class="ph">${t('j.' + j[0])}</div><h3>${t(`j.${i + 1}.h`)}</h3><p>${t(`j.${i + 1}.p`)}</p></div></li>`).join('');
  $$('li', ol).forEach(el => { if (!el.classList.contains('in')) rio.observe(el); }); journeyBuilt = true; }

/* ---------- S06 registration phone ---------- */
const qrSvg = (() => { let s = '<svg viewBox="0 0 25 25" shape-rendering="crispEdges" aria-hidden="true"><rect width="25" height="25" fill="#fff"/>'; const f = (x, y) => { s += `<rect x="${x}" y="${y}" width="7" height="7" fill="#0B0F15"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" fill="#0B0F15"/>`; }; f(0, 0); f(18, 0); f(0, 18); let seed = 7; const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; for (let y = 0; y < 25; y++) for (let x = 0; x < 25; x++) { if ((x < 8 && y < 8) || (x > 16 && y < 8) || (x < 8 && y > 16)) continue; if (rnd() > .55) s += `<rect x="${x}" y="${y}" width="1" height="1" fill="#0B0F15"/>`; } return s + '</svg>'; })();
const fld = (l, v) => `<div class="fld"><label>${t(l)}</label><div class="in">${v.startsWith('reg.') ? t(v) : v}</div></div>`;
const chk = (k, y) => `<div class="chk"><i class="${y ? 'y' : ''}"></i>${t(k)}</div>`;
const REG = [
  () => [t('reg.0.tab'), t('reg.0.lbl'), `<h4>${t('reg.0.h')}</h4><div class="qrbox" style="filter:blur(1.4px);opacity:.55">${qrSvg}</div><p style="text-align:center;font-weight:800;color:#b45309;margin-top:-6px">${t('reg.sampleQR')}</p><p class="sc-note">${t('reg.0.note')}</p>`, t('reg.0.btn')],
  () => [t('reg.1.tab'), t('reg.1.lbl'), `<h4>${t('reg.1.h')}</h4>${fld('reg.f.name', 'reg.v.name')}${fld('reg.f.dob', 'reg.v.dob')}${fld('reg.f.gender', 'reg.v.select')}${fld('reg.f.mobile', '+91 ••••• •••••')}${fld('reg.f.city', 'reg.v.city')}`, t('reg.btn.cont')],
  () => [t('reg.2.tab'), t('reg.2.lbl'), `<h4>${t('reg.2.h')}</h4><div class="chips" style="margin-bottom:14px"><span>5K</span><span class="sel">10K</span><span>21K</span></div><div class="fld"><label>${t('reg.f.size')}</label><div class="chips"><span>XS</span><span>S</span><span class="sel">M</span><span>L</span><span>XL</span><span>XXL</span></div></div>${fld('reg.f.exp', 'reg.v.exp')}${fld('reg.f.club', '—')}`, t('reg.btn.cont')],
  () => [t('reg.3.tab'), t('reg.3.lbl'), `<h4>${t('reg.3.h')}</h4>${fld('reg.f.cname', 'reg.v.cname')}${fld('reg.f.cmobile', '+91 ••••• •••••')}${fld('reg.f.rel', 'reg.v.select')}<p class="sc-note" style="text-align:left">${t('reg.3.note')}</p>`, t('reg.btn.cont')],
  () => [t('reg.4.tab'), t('reg.4.lbl'), `<h4>${t('reg.4.h')}</h4>${chk('reg.4.c1', 1)}${chk('reg.4.c2', 0)}${chk('reg.4.c3', 1)}`, t('reg.btn.cont')],
  () => [t('reg.5.tab'), t('reg.5.lbl'), `<h4>${t('reg.5.h')}</h4>${chk('reg.5.c1', 1)}${chk('reg.5.c2', 1)}${chk('reg.5.c3', 0)}${chk('reg.5.c4', 0)}`, t('reg.5.btn')],
  () => [t('reg.6.tab'), t('reg.6.lbl'), `<h4>${t('reg.6.h')}</h4><div class="ticket"><div class="r"><span>${t('reg.t.race')}</span><b>10K</b></div><div class="r"><span>${t('reg.t.tee')}</span><b>M</b></div><div class="r"><span>${t('reg.t.fee')}</span><b>${t('reg.t.feeV')}</b></div></div><div class="chips" style="margin-top:14px;opacity:.5"><span>${t('reg.pay.upi')}</span><span>${t('reg.pay.card')}</span><span>${t('reg.pay.nb')}</span></div><p class="sc-note" style="color:#b45309;font-weight:700">${t('reg.6.note')}</p>`, t('reg.6.btn')],
  () => [t('reg.7.tab'), t('reg.7.lbl'), `<p class="demo-flag" style="margin:0 0 10px;border-radius:6px">${t('reg.7.flag')}</p><h4 style="text-align:center">${t('reg.7.h')}</h4><div class="ticket"><div class="r"><span>${t('reg.t.id')}</span><b>VTM27-10K-XXXX</b></div><div class="r"><span>${t('reg.t.kit')}</span><b>${t('reg.t.kitV')}</b></div><div class="r"><span>${t('reg.t.sent')}</span><b>${t('reg.t.sentV')}</b></div></div><p class="sc-note">${t('reg.7.note')}</p>`, t('reg.7.btn')]
];
let regI = 0;
function renderRegTabs() { $('#regSteps').innerHTML = REG.map((r, i) => `<button role="tab" data-i="${i}" aria-selected="${i === regI}" tabindex="${i === regI ? 0 : -1}">${i + 1}. ${r()[0]}</button>`).join(''); }
function renderReg(i) { regI = i; const r = REG[i](); $('#regBody').innerHTML = r[2]; $('#regLbl').innerHTML = r[1]; $('#regBtn').innerHTML = r[3]; $('#regBtn').classList.toggle('off', i >= REG.length - 2);
  $('#regStp').innerHTML = REG.map((_, j) => `<i class="${j <= i ? 'f' : ''}"></i>`).join('');
  $$('#regSteps button').forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; }); }
$('#regSteps').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { renderReg(+b.dataset.i); b.scrollIntoView({ block: 'nearest', inline: 'center' }); } });
arrowTabs($('#regSteps'), 'button');
$('#regBtn').onclick = () => renderReg((regI + 1) % REG.length);
$('#regBtn').setAttribute('role', 'button'); $('#regBtn').tabIndex = 0;
$('#regBtn').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); renderReg((regI + 1) % REG.length); } });

/* ---------- S07 kit ---------- */
const KIT = [[1, 'ess'], [2, 'ess'], [3, 'ess'], [4, 'ess'], [5, 'ess'], [6, 'ess'], [7, 'ess'], [8, 'opt'], [9, 'opt']];
const fl = $('#flatlay');
function renderKit() { const act = fl.dataset.k || ''; $('#kitList').innerHTML = KIT.map(k => `<li><button data-k="${k[0]}" aria-pressed="${act == k[0]}" class="${act == k[0] ? 'act' : ''}"><span class="n">${k[0]}</span><span class="kl">${t('kit.' + k[0])}</span><span class="tag ${k[1] === 'ess' ? 't-prop' : 't-vis'}">${t('kit.' + k[1])}</span></button></li>`).join(''); }
function kitFocus(k) { const same = fl.dataset.k == k; fl.dataset.k = same ? '' : k; fl.classList.toggle('focus', !same);
  $$('#flatlay .it').forEach(g => g.classList.toggle('act', !same && g.dataset.k == k));
  if (!same) { const g = $(`#flatlay .it[data-k="${k}"]`); let p = g && g.parentElement.closest('.it'); while (p) { p.classList.add('act'); p = p.parentElement.closest('.it'); } }
  $$('#kitList button').forEach(b => { const on = !same && b.dataset.k == k; b.classList.toggle('act', on); b.setAttribute('aria-pressed', on); }); }
$('#kitList').addEventListener('click', e => { const b = e.target.closest('button'); if (b) kitFocus(b.dataset.k); });
$$('#flatlay .it').forEach(g => g.addEventListener('click', e => { e.stopPropagation(); kitFocus(g.dataset.k); }));

/* ---------- S09 event-day timeline ---------- */
const TL = [
  { g: 'tl.g.eve' }, { t: null, lab: 'eve', n: 1 }, { g: 'tl.g.morning' },
  { t: -150, n: 2 }, { t: -120, n: 3 }, { t: -90, n: 4 }, { t: -60, n: 5, c: 'var(--aqua)' }, { t: -20, n: 6, c: 'var(--rose)', key: 1 }, { t: -10, n: 7 },
  { t: 0, n: 8, c: 'var(--k21)', key: 1 }, { t: 10, n: 9, c: 'var(--rose)' }, { t: 30, n: 10, c: 'var(--k10)', key: 1 }, { t: 40, n: 11, c: 'var(--rose)' }, { t: 60, n: 12, c: 'var(--k5)', key: 1 },
  { t: 75, n: 13, c: 'var(--blaze)' }, { t: 80, n: 14, c: '#C9A6FF' }, { t: null, lab: 'cut', n: 15, c: 'var(--amber)' }, { t: null, lab: 'ver', n: 16, c: 'var(--amber)', key: 1 }, { t: null, lab: 'close', n: 17 }, { t: null, lab: 'after', n: 18 }
];
const fmt = x => x === null ? null : (x === 0 ? 'F' : (x > 0 ? `F+${x}` : `F−${-x}`));
function renderTL() { $('#tline').innerHTML = TL.map(e => { if (e.g) return `<li class="grp">${t(e.g)}</li>`; const p = I18N.en['tl.' + e.n + '.p'] ? t('tl.' + e.n + '.p') : '';
  return `<li class="${e.key ? 'key' : ''}" style="--dc:${e.c || 'var(--mu)'}"><div class="tm">${fmt(e.t) ?? t('tl.lab.' + e.lab)}</div><div class="rail"><i></i></div><div class="ev"><h3>${t('tl.' + e.n + '.h')}</h3>${p ? `<p>${p}</p>` : ''}</div></li>`; }).join(''); }

/* ---------- S12 route strips ---------- */
const RT = {
  5: { len: 5, c: '#38D3F2', water: [2.5], med: [2.5], amb: [2.5], pol: [1, 3.5], vol: [0.8, 1.8, 3.2, 4.2] },
  10: { len: 10, c: '#C8F53A', water: [2.5, 5, 7.5], med: [3, 6.5], amb: [5], pol: [1, 3, 6, 8.5], vol: [1.5, 4, 6, 9] },
  21: { len: 21.1, c: '#FF5B24', water: [2.5, 5, 7.5, 10, 12.5, 15, 17.5, 19.5], med: [5, 10, 15, 19], amb: [7, 14], pol: [1, 4, 8, 11, 16, 20], vol: [3, 6, 9, 12, 15, 18] }
};
let rtK = 21;
const FB = "Inter,'Noto Sans Devanagari','VTM Deva',sans-serif";
function renderRoute(k) { rtK = +k; const r = RT[k], W = 1000, H = 250, x0 = 50, x1 = W - 50, X = km => x0 + (x1 - x0) * km / r.len, y = 140;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${t('rt.aria', { k })}"><rect width="${W}" height="${H}" rx="12" fill="#0d121a"/>`;
  s += `<text x="${W - 20}" y="30" text-anchor="end" font-family="${FB}" font-size="12" font-weight="800" fill="#38D3F2" ${lang === 'en' ? 'letter-spacing="1.5"' : ''}>${t('rt.ill')}</text>`;
  s += `<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="#26324a" stroke-width="18" stroke-linecap="round"/><line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="${r.c}" stroke-width="4" stroke-dasharray="12 8"/>`;
  for (let km = 1; km < r.len; km += 1) { const x = X(km); const show = r.len < 12 || km % 3 === 0 || km === 1; s += `<line x1="${x}" y1="${y - 14}" x2="${x}" y2="${y + 14}" stroke="#F3F6F9" stroke-opacity=".35"/>`; if (show) s += `<rect x="${x - 11}" y="${y + 22}" width="22" height="18" rx="3" fill="#F3F6F9"/><text x="${x}" y="${y + 35}" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="11" fill="#07090D">${km}</text>`; }
  r.water.forEach(km => s += `<circle cx="${X(km)}" cy="${y - 38}" r="9" fill="#38D3F2"/><line x1="${X(km)}" y1="${y - 29}" x2="${X(km)}" y2="${y - 10}" stroke="#38D3F2" stroke-opacity=".5"/>`);
  r.med.forEach(km => s += `<rect x="${X(km) - 9}" y="${y - 74}" width="18" height="18" rx="4" fill="#FF4D6D"/><path d="M${X(km)} ${y - 70}v10M${X(km) - 5} ${y - 65}h10" stroke="#fff" stroke-width="2.5"/>`);
  r.amb.forEach(km => s += `<g transform="translate(${X(km) - 12} ${y - 108})" color="#FF4D6D"><svg width="24" height="24" viewBox="0 0 24 24"><use href="#i-amb"/></svg></g>`);
  r.pol.forEach(km => s += `<rect x="${X(km) - 9}" y="${y + 50}" width="18" height="11" rx="2" fill="#FFB020"/>`);
  r.vol.forEach(km => s += `<circle cx="${X(km)}" cy="${y + 78}" r="7" fill="none" stroke="#C9A6FF" stroke-width="2.5"/>`);
  [r.len * 0.33, r.len * 0.66].forEach(km => s += `<path d="M${X(km) - 4} ${y + 100} v-16 l12 5 -12 5" fill="#C8F53A"/>`);
  [0.25, 0.5, 0.75].forEach(f => s += `<g transform="translate(${X(r.len * f) - 9} ${y + 92})" color="#A3B0C0"><svg width="18" height="18" viewBox="0 0 24 24"><use href="#i-radio"/></svg></g>`);
  s += `<g font-family="${FB}" font-weight="800" font-size="13"><circle cx="${x0}" cy="${y}" r="13" fill="#F3F6F9"/><text x="${x0}" y="${y - 24}" text-anchor="middle" fill="#F3F6F9" font-size="11">${t('rt.start')}</text><circle cx="${x1}" cy="${y}" r="13" fill="${r.c}"/><text x="${x1}" y="${y - 24}" text-anchor="middle" fill="${r.c}" font-size="11">${t('rt.finish')}</text></g>`;
  s += `<text x="${x0}" y="${H - 14}" font-family="${FB}" font-size="11" fill="#6B7A8F">${t('rt.sweep')}</text></svg>`;
  $('#rtSvg').innerHTML = s;
  $('#rtCount').innerHTML = `<div><b style="color:#38D3F2">${r.water.length}+1</b><span>${t('rt.water')}</span></div><div><b style="color:#FF4D6D">${r.med.length}+1</b><span>${t('rt.med')}</span></div><div><b style="color:${r.c}">${Math.floor(r.len)}</b><span>${t('rt.km')}</span></div>`;
  $$('.rt-tabs button').forEach(b => { b.setAttribute('aria-selected', b.dataset.rt == k); b.tabIndex = b.dataset.rt == k ? 0 : -1; }); }
$$('.rt-tabs button').forEach(b => b.onclick = () => renderRoute(b.dataset.rt));
arrowTabs($('.rt-tabs'), 'button');

/* ---------- S18 sponsorship matrix ---------- */
const ASSETS = [['tee', 'i-shirt'], ['bib', 'i-hash'], ['reg', 'i-phone'], ['route', 'i-road'], ['water', 'i-drop'], ['arch', 'i-arch'], ['stage', 'i-stage'], ['social', 'i-chat'], ['kit', 'i-bag']];
const TIERS = [
  ['title', 'excl', ['tee', 'bib', 'reg', 'route', 'water', 'arch', 'stage', 'social', 'kit']],
  ['presenting', 'excl', ['tee', 'bib', 'reg', 'arch', 'stage', 'social', 'kit']],
  ['associate', 'lim', ['tee', 'reg', 'route', 'stage', 'social', 'kit']],
  ['hydration', 'cat', ['water', 'route', 'social', 'kit']],
  ['medical', 'cat', ['route', 'reg', 'social', 'kit']],
  ['fitness', 'fitness', ['stage', 'social', 'reg']],
  ['apparel', 'cat', ['tee', 'social', 'kit']],
  ['digital', 'cat', ['reg', 'social']],
  ['supporting', 'local', ['route', 'social', 'kit']]
];
let tierI = 0;
function renderSponsor() { $('#assets').innerHTML = ASSETS.map(a => `<div class="asset" data-a="${a[0]}"><svg aria-hidden="true"><use href="#${a[1]}"/></svg>${t('sp.' + a[0])}</div>`).join('');
  $('#tiers').innerHTML = TIERS.map((x, i) => `<button aria-pressed="${i === tierI}" data-i="${i}">${t('tier.' + x[0])}<small>${t('tier.k.' + x[1])}</small></button>`).join(''); renderTier(tierI); }
function renderTier(i) { tierI = i; const on = TIERS[i][2]; $$('#assets .asset').forEach(a => a.classList.toggle('on', on.includes(a.dataset.a))); $$('#tiers button').forEach((b, j) => b.setAttribute('aria-pressed', j === i)); }
$('#tiers').addEventListener('click', e => { const b = e.target.closest('button'); if (b) renderTier(+b.dataset.i); });

/* ---------- S21 "we are here" ---------- */
function renderHere() { return; $$('#htl .here').forEach(x => x.remove()); const today = new Date(); today.setHours(0, 0, 0, 0); let placed = false;
  $$('#htl .m').forEach(m => { m.classList.remove('now'); const s = new Date(m.dataset.start), e = new Date(m.dataset.end); e.setHours(23, 59); if (!placed && today <= e) { m.classList.add('now'); m.insertAdjacentHTML('beforeend', `<span class="tag t-conf here">${today < s ? t('htl.next') : t('htl.here')}</span>`); placed = true; } }); }

/* ---------- language ---------- */
function renderDynamic() { renderMenu(); renderNextLinks(); setCur(cur); renderCountdown(); renderYears(); renderRace(raceK); renderJourney(); renderRegTabs(); renderReg(regI); renderKit(); renderTL(); renderRoute(rtK); renderSponsor(); renderHere(); labelTables(); }
function applyLang() {
  const root = document.documentElement; root.lang = lang; root.classList.toggle('lang-mr', lang === 'mr');
  applyStatic(); renderDynamic();
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
}
function setLang(l, announce) {
  if (!LANGS.includes(l) || l === lang) return;
  /* keep the visitor on the same section: remember position as a fraction of the current section */
  const s = secs[cur], frac = s ? (scrollY - s.offsetTop) / Math.max(1, s.offsetHeight) : 0;
  const swap = () => { lang = l; try { localStorage.setItem(STORE, l); } catch (e) {} applyLang();
    if (s) { const y = s.offsetTop + frac * s.offsetHeight; window.scrollTo({ top: y, behavior: 'instant' }); }
    if (announce) $('#langLive').textContent = t('lang.switched'); };
  const main = $('#main');
  if (RM()) { swap(); return; }
  main.classList.add('lang-out');
  setTimeout(() => { swap(); requestAnimationFrame(() => main.classList.remove('lang-out')); }, 160);
}
$$('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang, true)));

applyLang();

/* deep-link on load */
(function () { const tg = initHash && document.getElementById(initHash.slice(1));
  if (!tg || !tg.classList.contains('sec')) { hashReady = true; return; }
  const jump = () => tg.scrollIntoView({ behavior: 'instant' });
  jump(); setTimeout(jump, 60);
  addEventListener('load', () => { jump(); setTimeout(() => { jump(); hashReady = true; }, 350); });
})();
})();
