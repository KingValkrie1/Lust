(function () {
  var d = document, b = d.body;
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || d).querySelectorAll(s)); }
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var AGE = 'lust_age_ok';

  /* age gate */
  function ageOk() { try { return localStorage.getItem(AGE) === '1'; } catch (e) { return false; } }
  var gate = $('#agegate');
  if (gate && !ageOk()) { gate.hidden = false; b.classList.add('lock'); var y = $('#age-yes'); if (y) y.focus(); }
  var yes = $('#age-yes'), no = $('#age-no');
  if (yes) yes.onclick = function () { try { localStorage.setItem(AGE, '1'); } catch (e) {} gate.hidden = true; b.classList.remove('lock'); var bg = $('#burger'); if (bg) bg.focus(); };
  if (no) no.onclick = function () { location.href = 'https://www.google.com'; };
  if (gate) gate.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Tab') return;
    var f = $$('button', gate), first = f[0], last = f[f.length - 1];
    if (ev.shiftKey && d.activeElement === first) { ev.preventDefault(); last.focus(); }
    else if (!ev.shiftKey && d.activeElement === last) { ev.preventDefault(); first.focus(); }
  });

  /* drawer */
  var burger = $('#burger'), drawer = $('#drawer'), overlay = $('#overlay'), closing = false;
  function setOpen(o) { burger.setAttribute('aria-expanded', o ? 'true' : 'false'); burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); }
  function openDrawer() {
    if (closing) return;
    drawer.classList.remove('closing'); overlay.classList.remove('closing');
    drawer.hidden = false; overlay.hidden = false; b.classList.add('lock'); setOpen(true);
    var a = $('a', drawer); if (a) a.focus({ preventScroll: true });
  }
  function finishClose() { drawer.hidden = true; overlay.hidden = true; drawer.classList.remove('closing'); overlay.classList.remove('closing'); b.classList.remove('lock'); closing = false; }
  function closeDrawer() {
    if (drawer.hidden || closing) return;
    setOpen(false); burger.focus();
    if (reduce) { finishClose(); return; }
    closing = true; drawer.classList.add('closing'); overlay.classList.add('closing');
    setTimeout(finishClose, 210);
  }
  if (burger) burger.onclick = function () { if (drawer.hidden) openDrawer(); else closeDrawer(); };
  if (overlay) overlay.onclick = closeDrawer;
  d.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && drawer && !drawer.hidden) closeDrawer();
    if (ev.key === 'Tab' && drawer && !drawer.hidden) {
      var f = [burger].concat($$('a', drawer)), first = f[0], last = f[f.length - 1];
      if (ev.shiftKey && d.activeElement === first) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && d.activeElement === last) { ev.preventDefault(); first.focus(); }
    }
  });
  $$('#drawer a').forEach(function (a) { a.addEventListener('click', function () { if (!drawer.hidden) { drawer.hidden = true; overlay.hidden = true; b.classList.remove('lock'); } }); });

  /* hero carousel */
  var hs = $('#hero'), dots = $('#dots');
  if (hs && dots) {
    var slides = $$('.slide', hs), cur = 0, touched = false, timer;
    slides.forEach(function () { dots.appendChild(d.createElement('i')); });
    var di = $$('i', dots);
    function mark() { di.forEach(function (x, i) { x.className = i === cur ? 'on' : ''; }); }
    mark();
    hs.addEventListener('scroll', function () { cur = Math.round(hs.scrollLeft / hs.clientWidth); mark(); }, { passive: true });
    ['touchstart', 'pointerdown', 'focusin'].forEach(function (t) { hs.addEventListener(t, function () { touched = true; clearInterval(timer); }, { passive: true }); });
    if (!reduce) timer = setInterval(function () { if (touched) return; cur = (cur + 1) % slides.length; hs.scrollTo({ left: cur * hs.clientWidth, behavior: 'smooth' }); }, 6000);
  }

  /* scroll reveal: additive only */
  if ('IntersectionObserver' in window && !reduce) {
    var n = 0, io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { var el = en.target; el.style.animationDelay = (Math.min(n++ % 8, 7) * 40) + 'ms'; el.classList.add('rv'); io.unobserve(el); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.card,.rk').forEach(function (c) { io.observe(c); });
  }

  /* save toggles */
  $$('.sv').forEach(function (s) { s.addEventListener('click', function () { s.setAttribute('aria-pressed', s.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); }); });

  /* games: filter, sort, paginate from URL */
  var gg = $('#gg');
  if (gg) {
    var P = new URLSearchParams(location.search), cat = P.get('category') || '', sort = P.get('sort') || 'popular', q = (P.get('q') || '').toLowerCase(), page = Math.max(1, parseInt(P.get('page') || '1', 10)), per = 36;
    var fc = $('#f-cat'), fs = $('#f-sort'); if (fc) fc.value = cat; if (fs) fs.value = sort;
    var qi = $('input[name=q]'); if (qi) qi.value = P.get('q') || '';
    var cards = $$('.card', gg);
    cards.sort(function (a, c) { return sort === 'latest' ? (c.dataset.i - a.dataset.i) : (c.dataset.dl - a.dataset.dl || a.dataset.i - c.dataset.i); });
    cards.forEach(function (c) { gg.appendChild(c); });
    var list = cards.filter(function (c) { return (!cat || c.dataset.cat === cat) && (!q || c.dataset.t.indexOf(q) > -1); });
    var pages = Math.max(1, Math.ceil(list.length / per)); if (page > pages) page = pages;
    cards.forEach(function (c) { c.hidden = true; });
    list.slice((page - 1) * per, page * per).forEach(function (c, i) { c.hidden = false; var pp = $('.pop', c); if (pp) pp.remove(); if (sort !== 'latest' && page === 1 && i < 3) { var s = d.createElement('span'); s.className = 'pop'; s.textContent = 'POPULAR'; c.appendChild(s); } });
    var res = $('#res'); if (res) res.textContent = list.length + ' results · 82 games total';
    var em = $('#empty'); if (em) em.hidden = list.length > 0;
    var pg = $('#pg');
    if (pg) {
      function href(p) { var u = new URLSearchParams(location.search); u.set('page', p); return 'games.html?' + u.toString(); }
      pg.textContent = '';
      var mk = function (t, p, cur) { var a = d.createElement('a'); a.href = href(p); a.textContent = t; if (cur) a.setAttribute('aria-current', 'page'); pg.appendChild(a); };
      mk('Previous', Math.max(1, page - 1));
      for (var i = 1; i <= pages; i++) mk(String(i), i, i === page);
      mk('Next', Math.min(pages, page + 1));
      var pp2 = d.createElement('span'); pp2.className = 'pp'; pp2.textContent = per + ' per page'; pg.appendChild(pp2);
      pg.hidden = list.length === 0;
    }
  }

  /* game detail: read ?game=N */
  if (b.dataset.page === 'game') {
    var gn = parseInt(new URLSearchParams(location.search).get('game') || '1', 10);
    if (gn > 0) {
      var G = ['Visual novel', 'Fantasy RPG', 'Simulation', 'Adventure'], t = 'Adult game ' + (gn < 10 ? '0' : '') + gn;
      var dt = $('#d-t'), dg = $('#d-g'); if (dt) dt.textContent = t; if (dg) dg.textContent = G[(gn - 1) % 4]; d.title = t + ' | Lust';
    }
    var sh = $('#share'); if (sh) sh.onclick = function () { try { navigator.clipboard.writeText(location.href); sh.lastChild.textContent = ' Copied'; } catch (e) {} };
    $$('.tabs a').forEach(function (a) { a.addEventListener('click', function () { $$('.tabs a').forEach(function (x) { x.classList.remove('on'); }); a.classList.add('on'); }); });
  }

  /* tags filter */
  var ts = $('#tsearch');
  if (ts) ts.addEventListener('input', function () {
    var v = ts.value.toLowerCase();
    $$('#tags .tg').forEach(function (g) { var any = false; $$('.tag', g).forEach(function (t) { var m = t.textContent.toLowerCase().indexOf(v) > -1; t.hidden = !m; if (m) any = true; }); g.hidden = !any; });
  });

  /* request form (front-end only) */
  var rf = $('#rf');
  if (rf) rf.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var ti = $('#r-title'), er = $('#e-title'), ok = $('#r-ok');
    if (!ti.value.trim()) { er.hidden = false; ok.hidden = true; ti.focus(); return; }
    er.hidden = true; ok.hidden = false; rf.reset();
  });
  var rt = $('#r-title'); if (rt) rt.addEventListener('input', function () { $('#e-title').hidden = true; });
})();
