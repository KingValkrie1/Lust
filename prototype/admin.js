(function () {
  'use strict';
  var KEY = 'lust_admin_v1';
  var GENRES = ['Visual novel', 'Fantasy RPG', 'Simulation', 'Adventure', 'Action RPG', 'Strategy', 'Comedy', 'Drama', 'Romance'];
  var TYPES = { game: 'Game', video: 'Video', manga: 'Manga' };
  var STAT = { draft: 'Draft', published: 'Tayang', scheduled: 'Terjadwal', trash: 'Sampah' };
  var REASONS = { dead: 'Link mati', broken: 'File rusak', wrong: 'Salah judul' };
  var DAY = 86400000;
  var S;

  /* ---------- helpers ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function append(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { append(el, x); }); return; }
    el.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
  }
  function h(tag, attrs) {
    var el = document.createElement(tag), a = attrs || {};
    Object.keys(a).forEach(function (k) {
      var v = a[k];
      if (v == null || v === false || k === 'value' || k === 'checked') return;
      if (k === 'class') el.className = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) append(el, arguments[i]);
    if (a.value != null) el.value = a.value;
    if (a.checked) el.checked = true;
    return el;
  }
  function uid() { return 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function slugify(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'item'; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function fd(t) { return t ? new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'; }
  function fdt(t) { return new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); }
  function toInput(t) { var d = new Date(t - new Date(t).getTimezoneOffset() * 60000); return d.toISOString().slice(0, 16); }
  function hueOf(s) { var n = 0; for (var i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) % 360; return n; }
  function norm(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, ''); }
  var tt;
  function toast(msg, kind, act) {
    var t = $('#toast'); t.textContent = msg; t.className = 'toast ' + (kind || ''); t.hidden = false;
    if (act) t.appendChild(h('button', { class: 'btn sm', type: 'button', style: 'margin-left:10px', onclick: function () { t.hidden = true; act.fn(); } }, act.text));
    clearTimeout(tt); tt = setTimeout(function () { t.hidden = true; }, act ? 9000 : 3800);
  }
  /* Urungkan: simpan salinan data sebelum aksi berisiko (hanya di memori) */
  function undoable(msg, kind, before) {
    toast(msg, kind, { text: 'Urungkan', fn: function () {
      try { S = JSON.parse(before); } catch (e) { return toast('Tidak bisa mengurungkan.', 'bad'); }
      SEL = {}; logit('Urungkan: ' + msg); save(); render(); toast('Dikembalikan.', 'ok');
    } });
  }
  function snap() { return JSON.stringify(S); }

  /* ---------- data ---------- */
  function mk(id, type, title, genre, status, tags, ago) {
    var game = type === 'game';
    return {
      id: id, type: type, title: title, slug: slugify(title), desc: 'Deskripsi contoh untuk ' + title + '.', genre: genre, tags: tags,
      platform: game ? 'PC' : '', version: game ? '0.9' : '', size: game ? '1.2 GB' : '', lang: 'English', dev: 'Sample Studio', year: 2026,
      chapters: type === 'manga' ? 24 : '', mstatus: 'Ongoing', duration: type === 'video' ? '18:40' : '',
      status: status, publishAt: status === 'scheduled' ? Date.now() + 2 * DAY : null, thumb: null, shots: [],
      links: [{ label: 'Download', url: 'https://safelinku.com/' + id, checked: ago > 40 ? Date.now() - ago * DAY : Date.now() - 2 * DAY }],
      checksum: '', adult: true, deleted: false, hue: hueOf(id), created: Date.now() - (ago + 5) * DAY, updated: Date.now() - ago * DAY
    };
  }
  function seed() {
    var items = [
      mk('g01', 'game', 'Adult game 01', 'Visual novel', 'published', ['Romance'], 1),
      mk('g02', 'game', 'Adult game 02', 'Fantasy RPG', 'published', ['Fantasy'], 3),
      mk('g03', 'game', 'Adult game 03', 'Simulation', 'published', ['Comedy'], 9),
      mk('g04', 'game', 'Adult game 04', 'Adventure', 'draft', ['Drama'], 2),
      mk('g05', 'game', 'Adult game 05', 'Visual novel', 'scheduled', ['Romance'], 0),
      mk('g06', 'game', 'Adult game 06', 'Strategy', 'published', ['Sci-fi'], 52),
      mk('v01', 'video', 'Adult video 01', 'Romance', 'published', ['Slice of life'], 4),
      mk('v02', 'video', 'Adult video 02', 'Comedy', 'published', ['Comedy'], 6),
      mk('v03', 'video', 'Adult video 03', 'Drama', 'draft', ['Drama'], 1),
      mk('m01', 'manga', 'Adult manga 01', 'Romance', 'published', ['Romance'], 5),
      mk('m02', 'manga', 'Adult manga 02', 'Fantasy RPG', 'published', ['Fantasy'], 12),
      mk('m03', 'manga', 'Adult manga 03', 'Comedy', 'draft', ['Comedy'], 0)
    ];
    var n = Date.now();
    return {
      items: items,
      tags: ['Comedy', 'Drama', 'Fantasy', 'Mystery', 'Romance', 'Sci-fi', 'Slice of life', 'Strategy'], tagMeta: { Romance: { featured: true }, Comedy: { featured: true } },
      requests: [
        { id: 'r1', title: 'Sample Quest', type: 'game', ref: 'https://example.com/sample-quest', note: 'Versi bahasa Inggris kalau ada.', status: 'new', date: n - 1 * DAY },
        { id: 'r2', title: 'Moonlit Story', type: 'manga', ref: 'javascript:alert(1)', note: 'Contoh link berbahaya: harus tampil sebagai teks, tidak bisa diklik.', status: 'new', date: n - 2 * DAY },
        { id: 'r3', title: 'Night Shift Anime', type: 'video', ref: '', note: '', status: 'new', date: n - 3 * DAY },
        { id: 'r4', title: 'Old Request', type: 'game', ref: '', note: 'Sudah ditambahkan.', status: 'done', date: n - 20 * DAY }
      ],
      reports: [
        { id: 'p1', itemId: 'g02', reason: 'dead', count: 3, status: 'open', date: n - 1 * DAY },
        { id: 'p2', itemId: 'v01', reason: 'broken', count: 1, status: 'open', date: n - 2 * DAY },
        { id: 'p3', itemId: 'm01', reason: 'wrong', count: 1, status: 'fixed', date: n - 9 * DAY }
      ],
      log: [{ t: n - 2 * DAY, a: 'Data contoh dibuat' }],
      settings: {
        site: 'Lust', announce: '', announceOn: false, maintenance: false,
        allowed: ['safelinku.com'], idle: 15, pin: null, pinFail: { n: 0, until: 0 }, lastExport: null,
        block: ['loli', 'lolicon', 'shota', 'shotacon', 'underage', 'under age', 'bawah umur', 'anak kecil', 'bocah', 'child', 'children', 'pedo', 'toddler', 'infant']
      }
    };
  }
  function load() {
    try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
    if (!S || !S.items || !S.settings) S = seed();
    if (!S.tagMeta) S.tagMeta = {};
    var d0 = seed().settings; Object.keys(d0).forEach(function (k) { if (S.settings[k] === undefined) S.settings[k] = d0[k]; });
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); return true; }
    catch (e) { toast('Penyimpanan browser penuh. Hapus beberapa gambar atau ekspor data dulu.', 'bad'); return false; }
  }
  function logit(a) { S.log.unshift({ t: Date.now(), a: a }); S.log = S.log.slice(0, 150); }
  function eff(it) {
    if (it.deleted) return 'trash';
    if (it.status === 'scheduled' && it.publishAt && it.publishAt <= Date.now()) return 'published';
    return it.status;
  }
  var HK = { stale: 'Link perlu dicek', nothumb: 'Tanpa thumbnail', flag: 'Terdeteksi kata terlarang', dup: 'Link ganda' };
  function isStale(i) { return i.links.some(function (l) { return !l.checked || Date.now() - l.checked > 30 * DAY; }); }
  function health(i) {
    var f = [];
    if (i.deleted) return f;
    if (isStale(i)) f.push('stale');
    if (eff(i) === 'published' && !i.thumb) f.push('nothumb');
    if (blockHit([i.title, i.desc, i.tags.join(' ')].join(' '))) f.push('flag');
    if (i.links.some(function (l) { return S.items.some(function (o) { return o !== i && !o.deleted && o.links.some(function (m) { return m.url === l.url; }); }); })) f.push('dup');
    return f;
  }
  function item(id) { return S.items.filter(function (i) { return i.id === id; })[0]; }
  function blockHit(text) {
    var words = (S.settings.block || []).filter(Boolean);
    if (!words.length) return '';
    var m = new RegExp('\\b(' + words.map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')\\b', 'i').exec(text);
    return m ? m[1] : '';
  }
  function checkUrl(u) {
    u = (u || '').trim(); var x;
    if (!u) return 'Link belum diisi.';
    try { x = new URL(u); } catch (e) { return 'Alamat link tidak valid. Contoh: https://safelinku.com/abc'; }
    if (x.protocol !== 'https:') return 'Link harus diawali https://';
    var al = S.settings.allowed || [];
    if (al.length && !al.some(function (d) { return x.hostname === d || x.hostname.slice(-(d.length + 1)) === '.' + d; }))
      return 'Domain ' + x.hostname + ' belum ada di daftar yang diizinkan. Tambahkan di Pengaturan kalau memang benar.';
    return '';
  }
  function safeHref(u) { try { var x = new URL(u); return x.protocol === 'https:' ? x.href : ''; } catch (e) { return ''; } }

  /* ---------- ui bits ---------- */
  function thumb(it) {
    var cls = 'th' + (it.type === 'video' ? ' v' : '');
    if (it.thumb) return h('img', { class: cls, src: it.thumb, alt: '', width: it.type === 'video' ? 80 : 48, height: it.type === 'video' ? 45 : 64 });
    var el = h('div', { class: cls + ' ph' }, 'Tanpa gambar'); el.style.setProperty('--h', it.hue || 340); return el;
  }
  function badge(st, extra) { return h('span', { class: 'badge ' + st }, STAT[st] || st, extra || ''); }
  function ask(title, msg, o) {
    o = o || {};
    return new Promise(function (res) {
      var done = false, dlg = h('dialog', { class: 'dlg' });
      var inp = o.input ? h('input', { type: 'text', value: o.input.value || '', 'aria-label': title, maxlength: 60 }) : null;
      function end(v) { if (done) return; done = true; if (dlg.open) dlg.close(); dlg.remove(); res(v); }
      dlg.appendChild(h('h2', null, title));
      if (msg) dlg.appendChild(h('p', { class: 'hint' }, msg));
      if (inp) dlg.appendChild(h('div', { style: 'margin-top:10px' }, inp));
      dlg.appendChild(h('div', { class: 'a' },
        h('button', { class: 'btn', type: 'button', onclick: function () { end(inp ? null : false); } }, 'Batal'),
        h('button', { class: 'btn ' + (o.danger ? 'bad' : 'pri'), type: 'button', onclick: function () { end(inp ? inp.value : true); } }, o.ok || 'OK')));
      dlg.addEventListener('cancel', function (e) { e.preventDefault(); end(inp ? null : false); });
      document.body.appendChild(dlg); dlg.showModal(); if (inp) inp.focus();
    });
  }
  function processImage(file, maxW) {
    return new Promise(function (res, rej) {
      if (['image/jpeg', 'image/png', 'image/webp'].indexOf(file.type) < 0) return rej(new Error('Format harus JPG, PNG, atau WebP.'));
      if (file.size > 5 * 1024 * 1024) return rej(new Error('Ukuran file maksimal 5 MB.'));
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(url);
        if (img.width < 200 || img.height < 200) return rej(new Error('Gambar terlalu kecil. Minimal 200 x 200 piksel.'));
        var sc = Math.min(1, maxW / img.width), c = document.createElement('canvas');
        c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        var out = c.toDataURL('image/webp', 0.8);
        if (out.indexOf('data:image/webp') !== 0) out = c.toDataURL('image/jpeg', 0.8);
        res(out);
      };
      img.onerror = function () { URL.revokeObjectURL(url); rej(new Error('File gambar tidak bisa dibaca.')); };
      img.src = url;
    });
  }
  function download(name, text, mime) {
    var a = h('a', { href: URL.createObjectURL(new Blob([text], { type: mime })), download: name });
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  /* ---------- router ---------- */
  var F = { q: '', type: '', status: '', tag: '' }, SEL = {};
  var root = $('#app');
  function route() {
    var raw = location.hash.replace(/^#\/?/, ''), p = raw.split('?');
    var parts = p[0].split('/');
    return { name: parts[0] || 'dashboard', arg: parts[1], q: new URLSearchParams(p[1] || '') };
  }
  function counts() {
    var nr = S.requests.filter(function (r) { return r.status === 'new'; }).length;
    var np = S.reports.filter(function (r) { return r.status === 'open'; }).length;
    $('#c-req').textContent = nr || ''; $('#c-rep').textContent = np || '';
  }
  function render() {
    var r = route(), views = { dashboard: vDash, content: vContent, edit: vEdit, requests: vReq, reports: vRep, tags: vTags, data: vData, log: vLog, settings: vSet, security: vSec };
    $$('#tabs a').forEach(function (a) { a.classList.toggle('on', a.dataset.r === r.name); if (a.dataset.r === r.name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    counts();
    root.replaceChildren((views[r.name] || vDash)(r));
    window.scrollTo(0, 0);
  }
  function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }

  /* ---------- dashboard ---------- */
  function vDash() {
    var live = S.items.filter(function (i) { return !i.deleted; });
    var c = function (f) { return live.filter(f).length; };
    var stats = [
      ['Tayang', c(function (i) { return eff(i) === 'published'; }), '#/content', 'published'],
      ['Draft', c(function (i) { return eff(i) === 'draft'; }), '#/content', 'draft'],
      ['Terjadwal', c(function (i) { return eff(i) === 'scheduled'; }), '#/content', 'scheduled'],
      ['Total konten', live.length, '#/content', '']
    ];
    var statEls = stats.map(function (s) { return h('a', { class: 'stat', href: s[2], onclick: function () { F.status = s[3]; F.q = ''; F.type = ''; } }, h('b', null, s[1]), h('span', null, s[0])); });
    var nr = S.requests.filter(function (r) { return r.status === 'new'; }).length, np = S.reports.filter(function (r) { return r.status === 'open'; }).length;
    var todo = [
      [nr, 'request baru menunggu', '#/requests'], [np, 'laporan link belum ditangani', '#/reports']
    ].filter(function (t) { return t[0] > 0; });
    var types = ['game', 'video', 'manga'].map(function (k) { return [TYPES[k], live.filter(function (i) { return i.type === k; }).length]; });
    var mx = Math.max(1, Math.max.apply(null, types.map(function (t) { return t[1]; })));
    var le = S.settings.lastExport, bAge = le ? Math.floor((Date.now() - le) / DAY) : null;
    var bakBad = le == null || bAge > 7;
    var used = 0; try { used = new Blob([localStorage.getItem(KEY) || '']).size; } catch (e) {}
    var pct = Math.min(100, Math.round(used / (5 * 1024 * 1024) * 100));
    var hc = { stale: 0, nothumb: 0, flag: 0, dup: 0 };
    live.forEach(function (i) { health(i).forEach(function (k) { hc[k]++; }); });
    var hrows = Object.keys(hc).filter(function (k) { return hc[k] > 0; }).map(function (k) {
      return h('div', { class: 'logrow' }, h('a', { href: '#/content', onclick: function () { F.status = k; F.q = ''; F.type = ''; } }, h('b', null, hc[k]), ' judul: ' + HK[k]));
    });
    var secBad = !S.settings.pin;
    return h('div', null,
      h('h1', null, 'Ringkasan'),
      secBad ? h('div', { class: 'warnb' }, 'Admin belum dikunci PIN. ', h('a', { href: '#/security' }, 'Pasang PIN sekarang')) : null,
      bakBad ? h('div', { class: 'warnb' }, le == null ? 'Belum pernah ada cadangan data. ' : 'Cadangan terakhir ' + bAge + ' hari lalu. ', h('a', { href: '#/data' }, 'Buat cadangan')) : null,
      h('div', { class: 'grid stats' }, statEls),
      h('div', { class: 'bar', style: 'margin-top:12px' }, h('a', { class: 'btn pri', href: '#/edit/new' }, '+ Tambah konten')),
      h('div', { class: 'card' }, h('h2', null, 'Perlu perhatian'),
        todo.length ? todo.map(function (t) { return h('div', { class: 'logrow' }, h('a', { href: t[2] }, h('b', null, t[0]), ' ', t[1])); }) : h('p', { class: 'hint' }, 'Semua beres.')),
      h('div', { class: 'card' }, h('h2', null, 'Pemeriksaan konten'), hrows.length ? hrows : h('p', { class: 'hint' }, 'Tidak ada masalah ditemukan.')),
      h('div', { class: 'card' }, h('h2', null, 'Komposisi'), types.map(function (t) {
        return h('div', { class: 'barrow' }, h('span', null, t[0]), h('i', { style: 'width:' + Math.round(t[1] / mx * 100) + '%' }), h('b', null, t[1]));
      })),
      h('div', { class: 'card' }, h('h2', null, 'Penyimpanan browser (demo)'),
        h('div', { class: 'meter' + (pct > 70 ? ' hot' : '') }, h('i', { style: 'width:' + pct + '%' })),
        h('p', { class: 'hint' }, (used / 1024).toFixed(0) + ' KB dari sekitar 5 MB.' + (pct > 70 ? ' Hampir penuh, ekspor cadangan dan kurangi gambar.' : ''))),
      h('div', { class: 'card' }, h('h2', null, 'Aktivitas terakhir'),
        S.log.slice(0, 5).map(function (l) { return h('div', { class: 'logrow' }, l.a, h('small', null, fdt(l.t))); })));
  }

  /* ---------- content list ---------- */
  function vContent() {
    var listBox = h('div'), bulkBox = h('div');
    function visible() {
      return S.items.filter(function (i) {
        var st = eff(i);
        if (F.status === 'trash' ? !i.deleted : i.deleted) return false;
        if (HK[F.status]) { if (health(i).indexOf(F.status) < 0) return false; }
        else if (F.status && F.status !== 'trash' && st !== F.status) return false;
        if (F.type && i.type !== F.type) return false;
        if (F.tag && i.tags.indexOf(F.tag) < 0) return false;
        if (F.q && (i.title + ' ' + i.tags.join(' ')).toLowerCase().indexOf(F.q.toLowerCase()) < 0) return false;
        return true;
      }).sort(function (a, b) { return b.updated - a.updated; });
    }
    function bulk() {
      var ids = Object.keys(SEL).filter(function (k) { return SEL[k]; });
      bulkBox.replaceChildren();
      if (!ids.length) return;
      var trash = F.status === 'trash';
      bulkBox.appendChild(h('div', { class: 'bulk' }, h('b', null, ids.length + ' dipilih'),
        trash ? [btn('Pulihkan', function () { setMany(ids, function (i) { i.deleted = false; }, 'Dipulihkan'); }), btn('Hapus permanen', function () { purge(ids); }, 'bad')] :
          [btn('Tayangkan', function () { setMany(ids, function (i) { i.status = 'published'; i.publishAt = null; }, 'Ditayangkan', true); }),
           btn('Jadikan draft', function () { setMany(ids, function (i) { i.status = 'draft'; i.publishAt = null; }, 'Dijadikan draft'); }),
           btn('Tandai link sudah dicek', function () { setMany(ids, function (i) { i.links.forEach(function (l) { l.checked = Date.now(); }); }, 'Link ditandai sudah dicek'); }),
           btn('Tambah tag', function () { ask('Tambah tag ke ' + ids.length + ' judul', 'Ketik nama tag (maks 30 karakter).', { input: { value: '' }, ok: 'Tambah' }).then(function (v) { if (v == null) return; v = String(v).replace(/\s+/g, ' ').trim().slice(0, 30); if (!v) return toast('Nama tag kosong.', 'bad'); if (blockHit(v)) return toast('Nama tag memuat kata yang dilarang.', 'bad'); var ex = S.tags.filter(function (x) { return x.toLowerCase() === v.toLowerCase(); })[0]; if (ex) v = ex; else { S.tags.push(v); S.tags.sort(); } setMany(ids.filter(function (id) { var it = item(id); return it && it.tags.length < 12; }), function (i) { if (i.tags.indexOf(v) < 0) i.tags.push(v); }, 'Tag "' + v + '" ditambahkan'); }); }),
           btn('Lepas tag', function () { ask('Lepas tag dari ' + ids.length + ' judul', 'Ketik nama tag yang mau dilepas.', { input: { value: F.tag || '' }, ok: 'Lepas' }).then(function (v) { if (v == null) return; v = v.trim().toLowerCase(); if (!v) return; setMany(ids, function (i) { i.tags = i.tags.filter(function (x) { return x.toLowerCase() !== v; }); }, 'Tag "' + v + '" dilepas'); }); }),
           btn('Ke sampah', function () { setMany(ids, function (i) { i.deleted = true; }, 'Dipindah ke sampah'); }, 'bad')],
        btn('Batal pilih', function () { SEL = {}; draw(); })));
    }
    function btn(t, f, k) { return h('button', { class: 'btn sm ' + (k || ''), type: 'button', onclick: f }, t); }
    function setMany(ids, fn, msg, needLinks) {
      var skipped = 0, before = snap();
      ids.forEach(function (id) {
        var it = item(id); if (!it) return;
        if (needLinks && (!it.links.length || !it.adult)) { skipped++; return; }
        fn(it); it.updated = Date.now();
      });
      logit(msg + ': ' + (ids.length - skipped) + ' judul'); SEL = {}; save(); draw();
      undoable(msg + ' (' + (ids.length - skipped) + ' judul)' + (skipped ? '. ' + skipped + ' dilewati karena belum punya link.' : '.'), skipped ? 'bad' : 'ok', before);
    }
    function purge(ids) {
      ask('Hapus permanen?', ids.length + ' judul akan hilang selamanya dan tidak bisa dipulihkan.', { ok: 'Hapus permanen', danger: true }).then(function (ok) {
        if (!ok) return;
        S.items = S.items.filter(function (i) { return ids.indexOf(i.id) < 0; });
        S.reports = S.reports.filter(function (r) { return ids.indexOf(r.itemId) < 0; });
        logit('Hapus permanen ' + ids.length + ' judul'); SEL = {}; save(); draw(); counts(); toast('Dihapus permanen.', 'ok');
      });
    }
    function row(it) {
      var st = eff(it), trash = it.deleted;
      var meta = [TYPES[it.type], it.genre, it.links.length + ' link'];
      if (st === 'scheduled') meta.push('tayang ' + fdt(it.publishAt));
      var acts = trash ? [btn('Pulihkan', function () { it.deleted = false; it.updated = Date.now(); logit('Dipulihkan: ' + it.title); save(); draw(); toast('Dipulihkan.', 'ok'); }),
        btn('Hapus permanen', function () { purge([it.id]); }, 'bad')] :
        [h('a', { class: 'btn sm', href: '#/edit/' + it.id }, 'Edit'),
         btn('Duplikat', function () {
           var c = clone(it); c.id = uid(); c.title = it.title + ' (salinan)'; c.slug = slugify(c.title) + '-' + Math.random().toString(36).slice(2, 5); c.status = 'draft'; c.publishAt = null; c.created = c.updated = Date.now();
           S.items.push(c); logit('Duplikat: ' + it.title); save(); draw(); toast('Salinan dibuat sebagai draft.', 'ok');
         }),
         btn('Hapus', function () { var b = snap(); it.deleted = true; it.updated = Date.now(); logit('Ke sampah: ' + it.title); save(); draw(); undoable('Dipindah ke sampah.', 'ok', b); }, 'bad')];
      if (!trash && (st === 'published' || st === 'scheduled')) acts.unshift(btn('Tarik', function () { var b = snap(); it.status = 'draft'; it.publishAt = null; it.updated = Date.now(); logit('Ditarik dari situs (takedown): ' + it.title); save(); draw(); undoable('Ditarik ke draft, tidak tampil di situs lagi.', 'ok', b); }, 'warn'));
      return h('div', { class: 'it' },
        h('input', { class: 'ck', type: 'checkbox', 'aria-label': 'Pilih ' + it.title, checked: !!SEL[it.id], onchange: function (e) { SEL[it.id] = e.target.checked; bulk(); } }),
        thumb(it),
        h('div', { class: 'mid' }, trash ? h('span', { class: 't' }, it.title) : h('a', { class: 't', href: '#/edit/' + it.id }, it.title), h('div', { class: 'm' }, meta.join(' · ')), h('div', null, badge(st))),
        h('div', { class: 'acts' }, acts));
    }
    function draw() {
      var rows = visible();
      listBox.replaceChildren(rows.length ? h('div', { class: 'list' }, rows.map(row)) : h('p', { class: 'empty' }, F.status === 'trash' ? 'Sampah kosong.' : 'Tidak ada konten yang cocok.'));
      bulk();
    }
    var sel = function (key, opts) {
      return h('select', { 'aria-label': key, value: F[key], onchange: function (e) { F[key] = e.target.value; SEL = {}; draw(); } },
        opts.map(function (o) { return h('option', { value: o[0] }, o[1]); }));
    };
    return h('div', null, h('h1', null, 'Konten'),
      h('div', { class: 'bar' },
        h('input', { type: 'search', placeholder: 'Cari judul atau tag', 'aria-label': 'Cari', value: F.q, oninput: function (e) { F.q = e.target.value; draw(); } }),
        sel('type', [['', 'Semua jenis'], ['game', 'Game'], ['video', 'Video'], ['manga', 'Manga']]),
        sel('status', [['', 'Semua status'], ['published', 'Tayang'], ['draft', 'Draft'], ['scheduled', 'Terjadwal'], ['trash', 'Sampah'], ['stale', HK.stale], ['nothumb', HK.nothumb], ['flag', HK.flag], ['dup', HK.dup]]),
        h('a', { class: 'btn pri', href: '#/edit/new' }, '+ Tambah')),
      F.tag ? h('div', { class: 'chips', style: 'margin-bottom:8px' }, h('span', { class: 'chip' }, 'Tag: ' + F.tag, h('button', { type: 'button', 'aria-label': 'Hapus filter tag', onclick: function () { F.tag = ''; render(); } }, '\u00d7'))) : null,
      bulkBox, listBox, (function () { draw(); return document.createComment(''); })());
  }

  /* ---------- add / edit ---------- */
  function blank(type) {
    return { id: uid(), type: type, title: '', slug: '', desc: '', genre: '', tags: [], platform: 'PC', version: '', size: '', lang: 'English', dev: '', year: new Date().getFullYear(), chapters: '', mstatus: 'Ongoing', duration: '', status: 'draft', publishAt: null, thumb: null, shots: [], links: [{ label: 'Download', url: '', checked: null }], checksum: '', adult: false, deleted: false, hue: Math.floor(Math.random() * 360), created: Date.now(), updated: Date.now() };
  }
  function validate(d) {
    var e = {}, t = d.title.trim();
    if (!t) e.title = 'Judul wajib diisi.'; else if (t.length > 120) e.title = 'Judul maksimal 120 karakter.';
    if (!d.genre) e.genre = 'Pilih genre.';
    if (d.desc.length > 4000) e.desc = 'Deskripsi maksimal 4000 karakter.';
    if (d.year !== '' && (d.year < 1980 || d.year > 2100)) e.year = 'Tahun tidak masuk akal.';
    var filled = 0;
    d.links.forEach(function (l, i) {
      if (!l.url.trim()) return; filled++;
      var m = checkUrl(l.url); if (m) e['link-' + i] = m;
      else if (l.label.length > 40) e['link-' + i] = 'Nama link maksimal 40 karakter.';
    });
    if (d.status !== 'draft' && !filled) e.links = 'Judul yang tayang atau terjadwal harus punya minimal 1 link.';
    if (d.checksum && !/^[a-f0-9]{64}$/i.test(d.checksum.trim())) e.checksum = 'Checksum SHA-256 harus 64 karakter hex (0-9, a-f).';
    if (d.status === 'scheduled') {
      if (!d.publishAt) e.publishAt = 'Isi tanggal dan jam tayang.';
      else if (d.publishAt <= Date.now()) e.publishAt = 'Waktu tayang harus di masa depan.';
    }
    var bw = blockHit([d.title, d.desc, d.tags.join(' ')].join(' '));
    if (bw) e.adult = 'Terdeteksi kata "' + bw + '" yang mengindikasikan karakter di bawah umur. Konten seperti itu tidak boleh ditambahkan.';
    else if (!d.adult) e.adult = 'Centang konfirmasi 18+ dulu.';
    return e;
  }
  function findDup(d) {
    var n = norm(d.title), urls = d.links.map(function (l) { return l.url.trim(); }).filter(Boolean), hit = null;
    S.items.forEach(function (i) {
      if (hit || i.id === d.id || i.deleted) return;
      if (n && norm(i.title) === n) hit = { it: i, why: 'judulnya sama' };
      else if (i.links.some(function (l) { return urls.indexOf(l.url) > -1; })) hit = { it: i, why: 'linknya sama' };
    });
    return hit;
  }
  function vEdit(r) {
    var isNew = r.arg === 'new' || !r.arg, src = isNew ? null : item(r.arg);
    if (!isNew && !src) return h('p', { class: 'empty' }, 'Konten tidak ditemukan.');
    var d = isNew ? blank(r.q.get('type') in TYPES ? r.q.get('type') : 'game') : clone(src);
    if (isNew && r.q.get('title')) d.title = r.q.get('title').slice(0, 120);
    if (isNew && r.q.get('req')) d.fromReq = r.q.get('req');
    var errsBox = h('div', { class: 'errs', role: 'alert', hidden: true }), warnBox = h('div', { class: 'warnb', hidden: true });
    function err(k) { return h('div', { class: 'err', id: 'e-' + k, hidden: true }); }
    function field(label, input, key, hint) { return h('label', { class: 'f' }, h('span', { class: 'l' }, label), input, hint ? h('div', { class: 'hint' }, hint) : null, err(key)); }
    function tin(key, max, ph, type) {
      return h('input', { type: type || 'text', value: d[key] == null ? '' : d[key], maxlength: max, placeholder: ph || '', oninput: function (e) { d[key] = type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value; } });
    }
    function setErr(k, m) { var el = $('#e-' + k, root); if (el) { el.textContent = m || ''; el.hidden = !m; } }

    /* basic */
    var typeSel = h('select', { value: d.type, onchange: function (e) { d.type = e.target.value; drawInfo(); drawThumb(); } }, Object.keys(TYPES).map(function (k) { return h('option', { value: k }, TYPES[k]); }));
    var genreSel = h('select', { value: d.genre, onchange: function (e) { d.genre = e.target.value; } }, h('option', { value: '' }, 'Pilih genre'), GENRES.map(function (g) { return h('option', { value: g }, g); }));
    var descTa = h('textarea', { maxlength: 4100, oninput: function (e) { d.desc = e.target.value; }, value: d.desc });

    /* tags */
    var tagBox = h('div'), tagIn = h('input', { type: 'text', list: 'taglist', maxlength: 30, placeholder: 'Ketik tag lalu tekan Enter' });
    function addTag(v) {
      v = v.replace(/,/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 30); if (!v) return;
      var known = S.tags.filter(function (t) { return t.toLowerCase() === v.toLowerCase(); })[0]; if (known) v = known;
      if (d.tags.some(function (t) { return t.toLowerCase() === v.toLowerCase(); })) return;
      if (d.tags.length >= 12) { setErr('tags', 'Maksimal 12 tag.'); return; }
      setErr('tags', ''); d.tags.push(v); drawTags();
    }
    function drawTags() {
      tagBox.replaceChildren(h('div', { class: 'chips' }, d.tags.map(function (t, i) { return h('span', { class: 'chip' }, t, h('button', { type: 'button', 'aria-label': 'Hapus tag ' + t, onclick: function () { d.tags.splice(i, 1); drawTags(); } }, '\u00d7')); })));
    }
    tagIn.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(tagIn.value); tagIn.value = ''; } });
    tagIn.addEventListener('blur', function () { addTag(tagIn.value); tagIn.value = ''; });

    /* extra info by type */
    var infoBox = h('div', { class: 'card' });
    function drawInfo() {
      var lbl = d.type === 'manga' ? 'Penulis' : d.type === 'video' ? 'Studio' : 'Developer';
      var parts = [h('h2', null, 'Info tambahan'), h('div', { class: 'row2' }, field(lbl, tin('dev', 80), 'dev'), field('Tahun rilis', tin('year', 4, '', 'number'), 'year'))];
      if (d.type === 'game') parts.push(h('div', { class: 'row2' }, field('Platform', tin('platform', 40, 'PC, Android'), 'platform'), field('Versi', tin('version', 20, '0.9'), 'version')), h('div', { class: 'row2' }, field('Ukuran file', tin('size', 20, '1.2 GB'), 'size'), field('Bahasa', tin('lang', 30), 'lang')));
      if (d.type === 'video') parts.push(h('div', { class: 'row2' }, field('Durasi', tin('duration', 10, '18:40'), 'duration'), field('Bahasa', tin('lang', 30), 'lang')));
      if (d.type === 'manga') parts.push(h('div', { class: 'row2' }, field('Jumlah chapter', tin('chapters', 4, '', 'number'), 'chapters', 'Hanya info. Manga tidak dibaca di situs.'),
        field('Status', h('select', { value: d.mstatus, onchange: function (e) { d.mstatus = e.target.value; } }, h('option', null, 'Ongoing'), h('option', null, 'Completed')), 'mstatus')));
      infoBox.replaceChildren.apply(infoBox, parts);
    }

    /* thumbnail */
    var thumbBox = h('div', { class: 'card' }), shotBox = h('div', { class: 'card' });
    function pick(file, cb) {
      if (!file) return;
      processImage(file, cb.w).then(function (u) { setErr(cb.key, ''); cb.ok(u); }).catch(function (x) { setErr(cb.key, x.message); });
    }
    function dropZone(multi, onFiles, label) {
      var inp = h('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', multiple: multi, 'aria-label': label, onchange: function (e) { onFiles([].slice.call(e.target.files)); e.target.value = ''; } });
      var z = h('label', { class: 'drop' }, inp, h('b', null, label), h('span', { class: 'hint' }, 'JPG, PNG, atau WebP, maks 5 MB'));
      ['dragenter', 'dragover'].forEach(function (n) { z.addEventListener(n, function (e) { e.preventDefault(); z.classList.add('over'); }); });
      ['dragleave', 'drop'].forEach(function (n) { z.addEventListener(n, function (e) { e.preventDefault(); z.classList.remove('over'); }); });
      z.addEventListener('drop', function (e) { onFiles([].slice.call(e.dataTransfer.files)); });
      return z;
    }
    function drawThumb() {
      var ratio = d.type === 'video' ? '16:9 (lebar)' : '3:4 (tegak)';
      thumbBox.replaceChildren(h('h2', null, 'Thumbnail'),
        d.thumb ? h('div', { class: 'prev' }, h('img', { src: d.thumb, alt: 'Pratinjau thumbnail' }), h('div', null,
          h('p', { class: 'hint' }, 'Sudah terpasang.'), h('div', { class: 'bar', style: 'margin-top:8px' }, h('button', { class: 'btn sm bad', type: 'button', onclick: function () { d.thumb = null; drawThumb(); } }, 'Hapus gambar')))) : null,
        dropZone(false, function (fs) { pick(fs[0], { w: 480, key: 'thumb', ok: function (u) { d.thumb = u; drawThumb(); } }); }, d.thumb ? 'Ganti thumbnail' : 'Pilih atau tarik gambar ke sini'),
        h('div', { class: 'hint' }, 'Saran rasio ' + ratio + '. Gambar dikecilkan otomatis dan data tersembunyi (EXIF) dibuang.'), err('thumb'));
    }
    function drawShots() {
      shotBox.replaceChildren(h('h2', null, 'Screenshot (opsional)'),
        d.shots.length ? h('div', { class: 'shots' }, d.shots.map(function (s, i) { return h('div', { class: 'shot' }, h('img', { src: s, alt: 'Screenshot ' + (i + 1) }), h('button', { type: 'button', 'aria-label': 'Hapus screenshot ' + (i + 1), onclick: function () { d.shots.splice(i, 1); drawShots(); } }, '\u00d7')); })) : null,
        d.shots.length < 6 ? dropZone(true, function (fs) {
          fs.slice(0, 6 - d.shots.length).forEach(function (f) { pick(f, { w: 800, key: 'shots', ok: function (u) { if (d.shots.length < 6) { d.shots.push(u); drawShots(); } } }); });
        }, 'Tambah screenshot') : h('p', { class: 'hint' }, 'Maksimal 6 screenshot.'), err('shots'));
    }

    /* links */
    var linkBox = h('div');
    function drawLinks() {
      linkBox.replaceChildren.apply(linkBox, d.links.map(function (l, i) {
        return h('div', { class: 'lk' }, h('div', { class: 'r' },
          h('input', { type: 'text', value: l.label, maxlength: 40, 'aria-label': 'Nama link ' + (i + 1), placeholder: 'Nama (mis. Mirror 1)', oninput: function (e) { l.label = e.target.value; } }),
          h('input', { type: 'url', value: l.url, 'aria-label': 'Alamat link ' + (i + 1), placeholder: 'https://safelinku.com/...', oninput: function (e) { l.url = e.target.value; } })),
          h('div', { class: 'err', id: 'e-link-' + i, hidden: true }),
          h('div', { class: 'a' },
            h('button', { class: 'btn sm', type: 'button', disabled: i === 0, onclick: function () { d.links.splice(i - 1, 0, d.links.splice(i, 1)[0]); drawLinks(); } }, 'Naik'),
            h('button', { class: 'btn sm', type: 'button', disabled: i === d.links.length - 1, onclick: function () { d.links.splice(i + 1, 0, d.links.splice(i, 1)[0]); drawLinks(); } }, 'Turun'),
            h('button', { class: 'btn sm', type: 'button', onclick: function () { l.checked = Date.now(); drawLinks(); } }, 'Tandai sudah dicek'),
            h('span', { class: 'hint' }, l.checked ? 'Dicek ' + fd(l.checked) : 'Belum pernah dicek'),
            h('button', { class: 'btn sm bad', type: 'button', onclick: function () { d.links.splice(i, 1); if (!d.links.length) d.links.push({ label: 'Download', url: '', checked: null }); drawLinks(); } }, 'Hapus')));
      }));
    }

    /* status */
    var whenBox = h('div', { hidden: d.status !== 'scheduled' });
    var whenIn = h('input', { type: 'datetime-local', value: d.publishAt ? toInput(d.publishAt) : '', 'aria-label': 'Waktu tayang', onchange: function (e) { d.publishAt = e.target.value ? new Date(e.target.value).getTime() : null; } });
    whenBox.appendChild(field('Tayang pada', whenIn, 'publishAt'));
    var statSel = h('select', { value: d.status, onchange: function (e) { d.status = e.target.value; whenBox.hidden = d.status !== 'scheduled'; } },
      h('option', { value: 'draft' }, 'Draft (belum tayang)'), h('option', { value: 'published' }, 'Tayang sekarang'), h('option', { value: 'scheduled' }, 'Terjadwal'));
    var adultCk = h('input', { type: 'checkbox', checked: d.adult, id: 'adult', onchange: function (e) { d.adult = e.target.checked; } });

    function showErrors(e) {
      $$('.err', root).forEach(function (x) { x.hidden = true; x.textContent = ''; });
      var keys = Object.keys(e);
      Object.keys(e).forEach(function (k) { setErr(k, e[k]); });
      errsBox.hidden = !keys.length;
      errsBox.textContent = keys.length ? 'Ada ' + keys.length + ' isian yang perlu diperbaiki. Lihat pesan merah di bawah isian.' : '';
      if (keys.length) { var f = $('#e-' + keys[0], root); if (f) f.scrollIntoView({ block: 'center' }); }
    }
    function commit() {
      var out = clone(d); delete out.fromReq;
      out.title = out.title.trim(); out.links = out.links.filter(function (l) { return l.url.trim(); }).map(function (l) { return { label: l.label.trim() || 'Download', url: l.url.trim(), checked: l.checked }; });
      out.checksum = out.checksum.trim().toLowerCase(); out.updated = Date.now();
      if (out.status !== 'scheduled') out.publishAt = null;
      var base = slugify(out.title), slug = base, n = 2;
      while (S.items.some(function (i) { return i.id !== out.id && i.slug === slug; })) slug = base + '-' + n++;
      out.slug = slug;
      var backup = JSON.stringify(S), idx = S.items.map(function (i) { return i.id; }).indexOf(out.id);
      if (idx > -1) S.items[idx] = out; else S.items.push(out);
      out.tags.forEach(function (t) { if (S.tags.indexOf(t) < 0) S.tags.push(t); });
      S.tags.sort();
      if (d.fromReq) S.requests.forEach(function (r) { if (r.id === d.fromReq) r.status = 'done'; });
      logit((idx > -1 ? 'Ubah: ' : 'Tambah: ') + out.title + ' (' + STAT[out.status] + ')');
      if (!save()) { S = JSON.parse(backup); return; }
      toast('Tersimpan.', 'ok'); go('#/content');
    }
    function submit(force) {
      warnBox.hidden = true;
      var e = validate(d); showErrors(e);
      if (Object.keys(e).length) return;
      var dup = findDup(d);
      if (dup && !force) {
        warnBox.replaceChildren('Mirip dengan "' + dup.it.title + '" (' + dup.why + '). Pastikan ini bukan duplikat. ',
          h('button', { class: 'btn sm', type: 'button', onclick: function () { submit(true); } }, 'Simpan tetap'));
        warnBox.hidden = false; warnBox.scrollIntoView({ block: 'center' }); return;
      }
      commit();
    }

    drawInfo(); drawThumb(); drawShots(); drawLinks(); drawTags();
    var main = h('div', null,
      h('div', { class: 'card' }, h('h2', null, 'Info dasar'),
        field('Jenis', typeSel, 'type'), field('Judul', tin('title', 130, 'Judul konten'), 'title'), field('Genre', genreSel, 'genre'),
        field('Deskripsi', descTa, 'desc'),
        h('label', { class: 'f' }, h('span', { class: 'l' }, 'Tag'), tagBox, tagIn, h('datalist', { id: 'taglist' }, S.tags.map(function (t) { return h('option', { value: t }); })), err('tags'))),
      infoBox,
      h('div', { class: 'card' }, h('h2', null, 'Link download'),
        h('p', { class: 'hint', style: 'margin-bottom:8px' }, 'Hanya link https. Urutan dari atas ke bawah yang tampil di situs. Isi lebih dari satu kalau ada mirror.'),
        linkBox, err('links'),
        h('button', { class: 'btn sm', type: 'button', onclick: function () { d.links.push({ label: 'Mirror ' + d.links.length, url: '', checked: null }); drawLinks(); } }, '+ Tambah link'),
        h('div', { style: 'margin-top:12px' }, field('Checksum SHA-256 (opsional)', tin('checksum', 64, '64 karakter hex'), 'checksum', 'Membantu pengunduh memastikan file tidak rusak atau diganti.'))));
    var side = h('div', null, thumbBox, shotBox,
      h('div', { class: 'card' }, h('h2', null, 'Status'), field('Tampilkan sebagai', statSel, 'status'), whenBox),
      h('div', { class: 'card' }, h('h2', null, 'Konfirmasi'),
        h('label', { class: 'chk', for: 'adult' }, adultCk, h('span', null, 'Saya memastikan semua karakter dan orang di konten ini berusia 18 tahun ke atas, dan saya berhak membagikan link ini.')), err('adult')));
    return h('div', null, h('h1', null, isNew ? 'Tambah konten' : 'Edit konten'),
      d.fromReq ? h('p', { class: 'hint', style: 'margin-bottom:10px' }, 'Dari request. Request akan ditandai selesai setelah disimpan.') : null,
      errsBox, warnBox,
      h('div', { class: 'formgrid' }, main, side),
      h('div', { class: 'sticky' }, h('a', { class: 'btn', href: '#/content' }, 'Batal'), h('button', { class: 'btn pri', type: 'button', onclick: function () { submit(false); } }, 'Simpan')));
  }

  /* ---------- requests ---------- */
  function vReq() {
    var box = h('div'), flt = 'new';
    function draw() {
      var rows = S.requests.filter(function (r) { return r.status === flt; }).sort(function (a, b) { return b.date - a.date; });
      box.replaceChildren(rows.length ? h('div', { class: 'list' }, rows.map(function (r) {
        var href = r.ref ? safeHref(r.ref) : '';
        return h('div', { class: 'it', style: 'align-items:flex-start' }, h('div', { class: 'mid' },
          h('span', { class: 't', style: 'white-space:normal' }, r.title), h('div', { class: 'm' }, TYPES[r.type] + ' · ' + fd(r.date)),
          r.ref ? h('div', { class: 'm' }, 'Referensi: ', href ? h('a', { href: href, target: '_blank', rel: 'noopener noreferrer' }, r.ref) : h('span', null, r.ref + ' (tidak aman, tidak dijadikan link)')) : null,
          r.note ? h('div', { class: 'm' }, r.note) : null,
          h('div', { class: 'acts', style: 'justify-content:flex-start;margin-top:8px' },
            r.status === 'new' ? [h('a', { class: 'btn sm pri', href: '#/edit/new?title=' + encodeURIComponent(r.title) + '&type=' + r.type + '&req=' + r.id }, 'Buat konten'),
              h('button', { class: 'btn sm', type: 'button', onclick: function () { set(r, 'done'); } }, 'Tandai selesai'),
              h('button', { class: 'btn sm', type: 'button', onclick: function () { set(r, 'rejected'); } }, 'Tolak')] :
              h('button', { class: 'btn sm', type: 'button', onclick: function () { set(r, 'new'); } }, 'Buka lagi'),
            h('button', { class: 'btn sm bad', type: 'button', onclick: function () { ask('Hapus request?', r.title, { ok: 'Hapus', danger: true }).then(function (ok) { if (!ok) return; S.requests = S.requests.filter(function (x) { return x !== r; }); logit('Hapus request: ' + r.title); save(); counts(); draw(); }); } }, 'Hapus'))));
      })) : h('p', { class: 'empty' }, 'Tidak ada request di sini.'));
    }
    function set(r, st) { r.status = st; logit('Request "' + r.title + '": ' + st); save(); counts(); draw(); }
    var s = h('select', { 'aria-label': 'Filter request', onchange: function (e) { flt = e.target.value; draw(); } }, h('option', { value: 'new' }, 'Baru'), h('option', { value: 'done' }, 'Selesai'), h('option', { value: 'rejected' }, 'Ditolak'));
    draw();
    return h('div', null, h('h1', null, 'Request dari pengunjung'), h('div', { class: 'bar' }, s), box);
  }

  /* ---------- link reports ---------- */
  function vRep() {
    var box = h('div'), flt = 'open';
    function draw() {
      var rows = S.reports.filter(function (r) { return r.status === flt; }).sort(function (a, b) { return b.date - a.date; });
      box.replaceChildren(rows.length ? h('div', { class: 'list' }, rows.map(function (r) {
        var it = item(r.itemId);
        return h('div', { class: 'it', style: 'align-items:flex-start' }, h('div', { class: 'mid' },
          it ? h('a', { class: 't', style: 'white-space:normal', href: '#/edit/' + it.id }, it.title) : h('span', { class: 't' }, 'Judul sudah dihapus'),
          h('div', { class: 'm' }, REASONS[r.reason] + ' · ' + r.count + ' laporan · terakhir ' + fd(r.date)),
          h('div', { class: 'acts', style: 'justify-content:flex-start;margin-top:8px' },
            it ? h('a', { class: 'btn sm pri', href: '#/edit/' + it.id }, 'Perbaiki link') : null,
            r.status === 'open' ? [h('button', { class: 'btn sm', type: 'button', onclick: function () { set(r, 'fixed'); } }, 'Tandai selesai'), h('button', { class: 'btn sm', type: 'button', onclick: function () { set(r, 'ignored'); } }, 'Abaikan')] :
              h('button', { class: 'btn sm', type: 'button', onclick: function () { set(r, 'open'); } }, 'Buka lagi'))));
      })) : h('p', { class: 'empty' }, 'Tidak ada laporan di sini.'));
    }
    function set(r, st) { r.status = st; logit('Laporan link: ' + st); save(); counts(); draw(); }
    var s = h('select', { 'aria-label': 'Filter laporan', onchange: function (e) { flt = e.target.value; draw(); } }, h('option', { value: 'open' }, 'Belum ditangani'), h('option', { value: 'fixed' }, 'Selesai'), h('option', { value: 'ignored' }, 'Diabaikan'));
    draw();
    return h('div', null, h('h1', null, 'Laporan link rusak'), h('p', { class: 'hint', style: 'margin-bottom:10px' }, 'Laporan ganda untuk link yang sama digabung jadi satu baris.'), h('div', { class: 'bar' }, s), box);
  }

  /* ---------- tags ---------- */
  var TF = { q: '', sort: 'az', show: '' }, TSEL = {};
  function tmeta(t) { return (S.tagMeta && S.tagMeta[t]) || {}; }
  function tcount(t) { return S.items.filter(function (i) { return !i.deleted && i.tags.indexOf(t) > -1; }).length; }
  function cleanTag(v) { return String(v).replace(/\s+/g, ' ').trim().slice(0, 30); }
  function mergeTags(names, target) {
    var tl = target.toLowerCase();
    var meta = { featured: false, hidden: false };
    names.forEach(function (n) { var m = tmeta(n); meta.featured = meta.featured || !!m.featured; meta.hidden = meta.hidden || !!m.hidden; });
    S.items.forEach(function (i) {
      var had = i.tags.some(function (x) { return names.indexOf(x) > -1; });
      if (!had) return;
      i.tags = i.tags.filter(function (x) { return names.indexOf(x) < 0; }); if (i.tags.indexOf(target) < 0) i.tags.push(target);
      i.updated = Date.now();
    });
    S.tags = S.tags.filter(function (x) { return names.indexOf(x) < 0; }); if (S.tags.indexOf(target) < 0) S.tags.push(target); S.tags.sort();
    names.forEach(function (n) { if (n !== target) delete S.tagMeta[n]; }); S.tagMeta[target] = meta;
  }
  function vTags() {
    if (!S.tagMeta) S.tagMeta = {};
    var box = h('div'), bulkBox = h('div'), info = h('p', { class: 'hint' });
    var inp = h('input', { type: 'text', maxlength: 30, placeholder: 'Tag baru', 'aria-label': 'Tag baru' });
    function setMeta(t, k, v) { S.tagMeta[t] = Object.assign({}, S.tagMeta[t], (function (o) { o[k] = v; return o; })({})); }
    function rows() {
      var list = S.tags.filter(function (t) {
        if (TF.q && t.toLowerCase().indexOf(TF.q.toLowerCase()) < 0) return false;
        if (TF.show === 'featured' && !tmeta(t).featured) return false;
        if (TF.show === 'hidden' && !tmeta(t).hidden) return false;
        if (TF.show === 'unused' && tcount(t) > 0) return false;
        return true;
      });
      if (TF.sort === 'most') list.sort(function (a, b) { return tcount(b) - tcount(a) || a.localeCompare(b); }); else list.sort(function (a, b) { return a.localeCompare(b); });
      return list;
    }
    function bulk() {
      var ids = Object.keys(TSEL).filter(function (k) { return TSEL[k] && S.tags.indexOf(k) > -1; });
      var unused = S.tags.filter(function (t) { return tcount(t) === 0; });
      var els = [];
      if (ids.length) {
        els.push(h('div', { class: 'bulk' }, h('b', null, ids.length + ' dipilih'),
          ids.length > 1 ? h('button', { class: 'btn sm', type: 'button', onclick: function () {
            ask('Gabungkan ' + ids.length + ' tag', 'Semua judul yang memakai tag ini akan memakai satu nama saja. Ketik nama tujuan.', { input: { value: ids[0] }, ok: 'Gabungkan' }).then(function (v) {
              if (v == null) return; v = cleanTag(v); if (!v) return toast('Nama tag tidak boleh kosong.', 'bad');
              var ex = S.tags.filter(function (x) { return x.toLowerCase() === v.toLowerCase(); })[0]; if (ex) v = ex;
              var b = snap(); mergeTags(ids, v); TSEL = {}; logit('Gabung tag: ' + ids.join(', ') + ' jadi ' + v); save(); draw(); undoable('Tag digabung jadi "' + v + '".', 'ok', b);
            });
          } }, 'Gabungkan') : null,
          h('button', { class: 'btn sm', type: 'button', onclick: function () { bulkMeta(ids, 'featured', true); } }, 'Unggulkan'),
          h('button', { class: 'btn sm', type: 'button', onclick: function () { bulkMeta(ids, 'hidden', true); } }, 'Sembunyikan'),
          h('button', { class: 'btn sm bad', type: 'button', onclick: function () { delTags(ids); } }, 'Hapus'),
          h('button', { class: 'btn sm', type: 'button', onclick: function () { TSEL = {}; draw(); } }, 'Batal pilih')));
      }
      if (unused.length) els.push(h('div', { class: 'bar' }, h('button', { class: 'btn sm', type: 'button', onclick: function () { delTags(unused.slice(), true); } }, 'Bersihkan ' + unused.length + ' tag yang tidak terpakai')));
      bulkBox.replaceChildren.apply(bulkBox, els);
    }
    function bulkMeta(ids, k, v) { var b = snap(); ids.forEach(function (t) { setMeta(t, k, v); }); TSEL = {}; logit('Tag ' + k + ': ' + ids.join(', ')); save(); draw(); undoable(ids.length + ' tag diubah.', 'ok', b); }
    function delTags(ids, quiet) {
      var used = ids.reduce(function (n, t) { return n + tcount(t); }, 0);
      ask('Hapus ' + ids.length + ' tag?', used ? 'Tag dilepas dari ' + used + ' pemakaian judul.' : 'Tidak ada judul yang memakai tag ini.', { ok: 'Hapus', danger: true }).then(function (ok) {
        if (!ok) return; var b = snap();
        S.items.forEach(function (i) { i.tags = i.tags.filter(function (x) { return ids.indexOf(x) < 0; }); });
        S.tags = S.tags.filter(function (x) { return ids.indexOf(x) < 0; }); ids.forEach(function (t) { delete S.tagMeta[t]; }); TSEL = {};
        logit('Hapus tag: ' + ids.join(', ')); save(); draw(); undoable(ids.length + ' tag dihapus.', 'ok', b);
      });
    }
    function rename(t, v) {
      v = cleanTag(v); if (!v) return toast('Nama tag tidak boleh kosong.', 'bad'); if (v === t) return;
      var ex = S.tags.filter(function (x) { return x.toLowerCase() === v.toLowerCase() && x !== t; })[0]; if (ex) v = ex;
      var b = snap(); mergeTags([t], v); logit('Ubah tag: ' + t + ' jadi ' + v); save(); draw(); undoable('Nama tag diubah.', 'ok', b);
    }
    function row(t) {
      var m = tmeta(t), n = tcount(t);
      return h('div', { class: 'it' },
        h('input', { class: 'ck', type: 'checkbox', 'aria-label': 'Pilih tag ' + t, checked: !!TSEL[t], onchange: function (e) { TSEL[t] = e.target.checked; bulk(); } }),
        h('div', { class: 'mid' }, h('span', { class: 't' }, t),
          h('div', { class: 'm' }, n ? h('a', { href: '#/content', onclick: function () { F.tag = t; F.status = ''; F.q = ''; F.type = ''; } }, n + ' judul') : 'Tidak terpakai'),
          h('div', null, m.featured ? h('span', { class: 'badge published' }, 'Unggulan') : null, ' ', m.hidden ? h('span', { class: 'badge draft' }, 'Disembunyikan') : null)),
        h('div', { class: 'acts' },
          h('button', { class: 'btn sm', type: 'button', onclick: function () { setMeta(t, 'featured', !m.featured); save(); draw(); } }, m.featured ? 'Lepas unggulan' : 'Unggulkan'),
          h('button', { class: 'btn sm', type: 'button', onclick: function () { setMeta(t, 'hidden', !m.hidden); save(); draw(); } }, m.hidden ? 'Tampilkan' : 'Sembunyikan'),
          h('button', { class: 'btn sm', type: 'button', onclick: function () { ask('Ubah nama tag', 'Kalau namanya sudah ada, kedua tag digabung.', { input: { value: t }, ok: 'Simpan' }).then(function (v) { if (v != null) rename(t, v); }); } }, 'Ubah nama'),
          h('button', { class: 'btn sm bad', type: 'button', onclick: function () { delTags([t]); } }, 'Hapus')));
    }
    function draw() {
      var list = rows();
      info.textContent = S.tags.length + ' tag, ' + S.tags.filter(function (t) { return tmeta(t).featured; }).length + ' unggulan, ' + S.tags.filter(function (t) { return tmeta(t).hidden; }).length + ' disembunyikan.';
      box.replaceChildren(list.length ? h('div', { class: 'list' }, list.map(row)) : h('p', { class: 'empty' }, S.tags.length ? 'Tidak ada tag yang cocok.' : 'Belum ada tag.'));
      bulk();
    }
    function add() {
      var v = cleanTag(inp.value); if (!v) return toast('Isi nama tag dulu.', 'bad');
      if (S.tags.some(function (x) { return x.toLowerCase() === v.toLowerCase(); })) return toast('Tag itu sudah ada.', 'bad');
      if (blockHit(v)) return toast('Nama tag memuat kata yang dilarang.', 'bad');
      S.tags.push(v); S.tags.sort(); logit('Tambah tag: ' + v); save(); inp.value = ''; draw(); toast('Tag ditambah.', 'ok');
    }
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); add(); } });
    function sel(key, opts, label) { return h('select', { 'aria-label': label, value: TF[key], onchange: function (e) { TF[key] = e.target.value; draw(); } }, opts.map(function (o) { return h('option', { value: o[0] }, o[1]); })); }
    draw();
    return h('div', null, h('h1', null, 'Tag'),
      h('div', { class: 'bar' }, inp, h('button', { class: 'btn pri', type: 'button', onclick: add }, 'Tambah')),
      h('div', { class: 'bar' },
        h('input', { type: 'search', placeholder: 'Cari tag', 'aria-label': 'Cari tag', value: TF.q, oninput: function (e) { TF.q = e.target.value; draw(); } }),
        sel('sort', [['az', 'Urut A-Z'], ['most', 'Paling banyak dipakai']], 'Urutan'),
        sel('show', [['', 'Semua tag'], ['featured', 'Unggulan'], ['hidden', 'Disembunyikan'], ['unused', 'Tidak terpakai']], 'Tampilkan')),
      info, h('p', { class: 'hint', style: 'margin-bottom:8px' }, 'Unggulan = tampil di bagian atas halaman Tag/filter. Disembunyikan = tetap ada di judul tapi tidak tampil di daftar tag publik.'),
      bulkBox, box);
  }

  /* ---------- data: export / import ---------- */
  function csvCell(v) { v = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }
  function cleanItem(o) {
    if (!o || typeof o !== 'object' || !TYPES[o.type] || typeof o.title !== 'string' || !o.title.trim() || o.title.length > 120) return null;
    var b = blank(o.type);
    ['title', 'desc', 'genre', 'platform', 'version', 'size', 'lang', 'dev', 'duration', 'mstatus', 'checksum'].forEach(function (k) { if (typeof o[k] === 'string') b[k] = o[k].slice(0, k === 'desc' ? 4000 : 120); });
    b.title = b.title.trim(); b.year = Number(o.year) || ''; b.chapters = Number(o.chapters) || '';
    b.tags = Array.isArray(o.tags) ? o.tags.filter(function (t) { return typeof t === 'string'; }).map(function (t) { return t.slice(0, 30); }).slice(0, 12) : [];
    b.links = (Array.isArray(o.links) ? o.links : []).filter(function (l) { return l && typeof l.url === 'string' && !checkUrl(l.url); }).map(function (l) { return { label: String(l.label || 'Download').slice(0, 40), url: l.url.trim(), checked: Number(l.checked) || null }; });
    var okImg = function (s) { return typeof s === 'string' && /^data:image\/(webp|jpeg|png);base64,[a-z0-9+\/=]+$/i.test(s); };
    b.thumb = okImg(o.thumb) ? o.thumb : null; b.shots = (Array.isArray(o.shots) ? o.shots : []).filter(okImg).slice(0, 6);
    b.status = ['draft', 'published', 'scheduled'].indexOf(o.status) > -1 ? o.status : 'draft';
    b.publishAt = b.status === 'scheduled' ? Number(o.publishAt) || null : null; if (b.status === 'scheduled' && !b.publishAt) b.status = 'draft';
    if (b.status !== 'draft' && !b.links.length) b.status = 'draft';
    b.adult = o.adult === true; if (!b.adult) b.status = 'draft';
    if (blockHit(b.title + ' ' + b.desc + ' ' + b.tags.join(' '))) return null;
    b.slug = slugify(b.title); return b;
  }
  function vData() {
    var out = h('div');
    function pickFile(e) {
      var f = e.target.files[0]; e.target.value = ''; if (!f) return;
      if (f.size > 20 * 1024 * 1024) return toast('File terlalu besar (maks 20 MB).', 'bad');
      var rd = new FileReader();
      rd.onload = function () {
        var data; try { data = JSON.parse(rd.result); } catch (x) { return toast('File bukan JSON yang valid.', 'bad'); }
        var arr = Array.isArray(data) ? data : (data && data.items);
        if (!Array.isArray(arr)) return toast('Format tidak dikenali. Pakai file hasil Ekspor JSON.', 'bad');
        var add = [], skip = 0;
        arr.forEach(function (o) {
          var c = cleanItem(o);
          if (!c || S.items.some(function (i) { return norm(i.title) === norm(c.title) && i.type === c.type; }) || add.some(function (i) { return norm(i.title) === norm(c.title) && i.type === c.type; })) { skip++; return; }
          add.push(c);
        });
        out.replaceChildren(h('div', { class: 'card' }, h('h2', null, 'Pratinjau impor'),
          h('p', null, add.length + ' judul baru akan ditambahkan, ' + skip + ' dilewati (duplikat, format salah, atau terdeteksi melanggar aturan).'),
          h('div', { class: 'bar', style: 'margin-top:10px' },
            h('button', { class: 'btn pri', type: 'button', disabled: !add.length, onclick: function () { var bk = JSON.stringify(S); S.items = S.items.concat(add); add.forEach(function (i) { i.tags.forEach(function (t) { if (S.tags.indexOf(t) < 0) S.tags.push(t); }); }); logit('Impor ' + add.length + ' judul'); if (!save()) { S = JSON.parse(bk); return; } toast('Impor selesai.', 'ok'); go('#/content'); } }, 'Impor sekarang'),
            h('button', { class: 'btn', type: 'button', onclick: function () { out.replaceChildren(); } }, 'Batal'))));
      };
      rd.readAsText(f);
    }
    return h('div', null, h('h1', null, 'Data'),
      h('div', { class: 'card' }, h('h2', null, 'Cadangan'), h('p', { class: 'hint', style: 'margin-bottom:10px' }, 'Simpan cadangan sebelum menghapus banyak data. File JSON memuat semua konten, termasuk gambar.'),
        h('div', { class: 'bar' },
          h('button', { class: 'btn', type: 'button', onclick: function () { S.settings.lastExport = Date.now(); save(); download('lust-konten-' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify({ version: 1, items: S.items.filter(function (i) { return !i.deleted; }) }, null, 1), 'application/json'); } }, 'Ekspor JSON'),
          h('button', { class: 'btn', type: 'button', onclick: function () {
            var head = ['id', 'jenis', 'judul', 'genre', 'status', 'tag', 'link', 'diubah'];
            var rows = S.items.filter(function (i) { return !i.deleted; }).map(function (i) { return [i.id, i.type, i.title, i.genre, eff(i), i.tags.join(';'), i.links.map(function (l) { return l.url; }).join(' '), new Date(i.updated).toISOString()].map(csvCell).join(','); });
            download('lust-konten-' + new Date().toISOString().slice(0, 10) + '.csv', [head.join(',')].concat(rows).join('\n'), 'text/csv');
          } }, 'Ekspor CSV'))),
      h('div', { class: 'card' }, h('h2', null, 'Impor'), h('p', { class: 'hint', style: 'margin-bottom:10px' }, 'Pilih file JSON hasil ekspor. Isinya diperiksa dulu dan kamu bisa lihat pratinjau sebelum disimpan.'),
        h('input', { type: 'file', accept: 'application/json,.json', 'aria-label': 'File impor JSON', onchange: pickFile }), out),
      h('div', { class: 'card' }, h('h2', null, 'Atur ulang demo'), h('p', { class: 'hint', style: 'margin-bottom:10px' }, 'Mengembalikan semua data demo ke awal. Data yang kamu buat hilang.'),
        h('button', { class: 'btn bad', type: 'button', onclick: function () { ask('Atur ulang semua data demo?', 'Ekspor JSON dulu kalau masih perlu.', { ok: 'Atur ulang', danger: true }).then(function (ok) { if (!ok) return; try { localStorage.removeItem(KEY); } catch (e) {} S = seed(); SEL = {}; toast('Data demo dikembalikan.', 'ok'); go('#/dashboard'); }); } }, 'Atur ulang')));
  }

  /* ---------- log & settings ---------- */
  function vLog() {
    return h('div', null, h('h1', null, 'Riwayat aktivitas'), h('div', { class: 'card' }, S.log.length ? S.log.map(function (l) { return h('div', { class: 'logrow' }, l.a, h('small', null, fdt(l.t))); }) : h('p', { class: 'hint' }, 'Belum ada aktivitas.')));
  }
  function vSet() {
    var st = S.settings, site = h('input', { type: 'text', maxlength: 40, value: st.site }), ann = h('input', { type: 'text', maxlength: 160, value: st.announce, placeholder: 'Contoh: Maintenance Minggu malam' });
    var annOn = h('input', { type: 'checkbox', checked: st.announceOn, id: 's-ann' }), mnt = h('input', { type: 'checkbox', checked: st.maintenance, id: 's-mnt' });
    var dom = h('textarea', { 'aria-label': 'Domain link yang diizinkan', value: st.allowed.join('\n') }), blk = h('textarea', { 'aria-label': 'Kata yang diblokir', value: st.block.join('\n') });
    var e1 = h('div', { class: 'err', hidden: true });
    return h('div', null, h('h1', null, 'Pengaturan'),
      h('div', { class: 'card' }, h('label', { class: 'f' }, h('span', { class: 'l' }, 'Nama situs'), site),
        h('label', { class: 'f' }, h('span', { class: 'l' }, 'Pengumuman di atas situs'), ann),
        h('label', { class: 'chk', for: 's-ann' }, annOn, h('span', null, 'Tampilkan pengumuman')),
        h('label', { class: 'chk', for: 's-mnt' }, mnt, h('span', null, 'Mode perawatan (pengunjung melihat halaman "segera kembali")'))),
      h('div', { class: 'card' }, h('h2', null, 'Domain link yang diizinkan'), h('p', { class: 'hint', style: 'margin-bottom:8px' }, 'Satu domain per baris. Link di luar daftar ini ditolak saat menyimpan. Kosongkan untuk mengizinkan semua domain https.'), dom, e1),
      h('div', { class: 'card' }, h('h2', null, 'Kata yang memblokir penambahan konten'), h('p', { class: 'hint', style: 'margin-bottom:8px' }, 'Satu kata per baris. Judul, deskripsi, atau tag yang memuat kata ini ditolak. Ini hanya alat bantu, bukan pengganti pemeriksaan manual.'), blk),
      h('button', { class: 'btn pri', type: 'button', onclick: function () {
        var ds = dom.value.split('\n').map(function (x) { return x.trim().toLowerCase(); }).filter(Boolean), bad = ds.filter(function (x) { return !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(x); });
        if (bad.length) { e1.textContent = 'Domain tidak valid: ' + bad[0]; e1.hidden = false; return; }
        e1.hidden = true; st.site = site.value.trim() || 'Lust'; st.announce = ann.value.trim(); st.announceOn = annOn.checked; st.maintenance = mnt.checked;
        st.allowed = ds; st.block = blk.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
        logit('Pengaturan disimpan'); if (save()) toast('Pengaturan tersimpan.', 'ok');
      } }, 'Simpan pengaturan'));
  }

  /* ---------- keamanan: PIN, kunci otomatis, generator password ---------- */
  var locked = false, idleT = null, unlockedKey = 'lust_admin_unlocked';
  function b64(buf) { var a = new Uint8Array(buf), o = ''; for (var i = 0; i < a.length; i++) o += String.fromCharCode(a[i]); return btoa(o); }
  function unb64(t) { var o = atob(t), a = new Uint8Array(o.length); for (var i = 0; i < o.length; i++) a[i] = o.charCodeAt(i); return a; }
  function derive(pin, salt, iter) {
    if (!(window.crypto && crypto.subtle)) return Promise.reject(new Error('Browser ini tidak mendukung kunci PIN (butuh https atau localhost).'));
    return crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits'])
      .then(function (k) { return crypto.subtle.deriveBits({ name: 'PBKDF2', salt: salt, iterations: iter, hash: 'SHA-256' }, k, 256); })
      .then(b64);
  }
  function setPin(pin) {
    var salt = crypto.getRandomValues(new Uint8Array(16)), iter = 150000;
    return derive(pin, salt, iter).then(function (hh) { S.settings.pin = { salt: b64(salt), hash: hh, iter: iter }; S.settings.pinFail = { n: 0, until: 0 }; });
  }
  function sameStr(a, b) { if (a.length !== b.length) return false; var r = 0; for (var i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }
  function checkPin(pin) { var p = S.settings.pin; return derive(pin, unb64(p.salt), p.iter).then(function (hh) { return sameStr(hh, p.hash); }); }
  function setLocked(v) {
    locked = v; document.body.classList.toggle('locked', v);
    var old = $('#lock'); if (old) old.remove();
    try { if (v) sessionStorage.removeItem(unlockedKey); else sessionStorage.setItem(unlockedKey, '1'); } catch (e) {}
    if (!v) { armIdle(); return; }
    var inp = h('input', { type: 'password', inputmode: 'numeric', autocomplete: 'off', 'aria-label': 'PIN', maxlength: 32, placeholder: 'PIN' });
    var msg = h('div', { class: 'err', role: 'alert', hidden: true }), btn = h('button', { class: 'btn pri', type: 'submit' }, 'Buka');
    var box = h('form', { class: 'lockbox', id: 'lock', onsubmit: function (e) {
      e.preventDefault();
      var f = S.settings.pinFail, now = Date.now();
      if (f.until > now) { msg.textContent = 'Terlalu banyak percobaan. Coba lagi dalam ' + Math.ceil((f.until - now) / 1000) + ' detik.'; msg.hidden = false; return; }
      btn.disabled = true;
      checkPin(inp.value).then(function (ok) {
        btn.disabled = false;
        if (ok) { f.n = 0; f.until = 0; save(); setLocked(false); render(); return; }
        f.n++; if (f.n >= 3) f.until = Date.now() + Math.min(300, Math.pow(2, f.n - 2) * 5) * 1000;
        save(); inp.value = ''; msg.textContent = 'PIN salah.' + (f.until > Date.now() ? ' Ditunda ' + Math.ceil((f.until - Date.now()) / 1000) + ' detik.' : ''); msg.hidden = false; inp.focus();
      }).catch(function (x) { btn.disabled = false; msg.textContent = x.message; msg.hidden = false; });
    } }, h('h1', null, 'Admin terkunci'), h('p', { class: 'hint' }, 'Masukkan PIN untuk lanjut.'), inp, msg, btn,
      h('button', { class: 'btn sm', type: 'button', style: 'margin-top:14px', onclick: function () {
        ask('Lupa PIN?', 'Di mode demo, satu-satunya jalan adalah menghapus semua data admin di browser ini. Di versi asli, pemulihan lewat login dan email.', { ok: 'Hapus data demo', danger: true }).then(function (ok) {
          if (!ok) return; try { localStorage.removeItem(KEY); sessionStorage.clear(); } catch (e) {} S = seed(); setLocked(false); go('#/dashboard');
        });
      } }, 'Lupa PIN'));
    document.body.appendChild(box); inp.focus();
  }
  function armIdle() {
    clearTimeout(idleT);
    var m = Number(S.settings.idle) || 0;
    if (!m || !S.settings.pin || locked) return;
    idleT = setTimeout(function () { setLocked(true); }, m * 60000);
  }
  ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(function (n) { window.addEventListener(n, function () { if (!locked) armIdle(); }, { passive: true }); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && S.settings.pin && Number(S.settings.idle) && !locked) { /* kunci saat tab disembunyikan lebih dari batas idle ditangani timer */ } });

  function gen(len, sym) {
    var set = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789' + (sym ? '!@#$%^&*-_=+?' : ''), out = '', buf = new Uint32Array(len), lim = Math.floor(4294967296 / set.length) * set.length;
    for (var i = 0; i < len; i++) { var v; do { v = crypto.getRandomValues(new Uint32Array(1))[0]; } while (v >= lim); out += set[v % set.length]; }
    return out;
  }
  function strength(p) {
    if (!p) return { s: 0, t: '' };
    var pool = (/[a-z]/.test(p) ? 26 : 0) + (/[A-Z]/.test(p) ? 26 : 0) + (/[0-9]/.test(p) ? 10 : 0) + (/[^a-zA-Z0-9]/.test(p) ? 32 : 0);
    var bits = p.length * Math.log(pool || 1) / Math.LN2;
    if (/^(.)\1+$/.test(p) || /(password|qwerty|admin|123456|lust|letmein)/i.test(p)) bits = Math.min(bits, 20);
    if (p.length < 12) bits = Math.min(bits, 35);
    var lv = bits < 35 ? 1 : bits < 55 ? 2 : bits < 75 ? 3 : 4;
    return { s: lv, t: ['', 'Lemah', 'Cukup', 'Kuat', 'Sangat kuat'][lv] + (p.length < 12 ? ' (minimal 12 karakter)' : '') };
  }
  function vSec() {
    var st = S.settings, has = !!st.pin;
    var msg = h('div', { class: 'err', hidden: true }), pin1 = h('input', { type: 'password', inputmode: 'numeric', autocomplete: 'new-password', maxlength: 32, 'aria-label': 'PIN baru' }), pin2 = h('input', { type: 'password', inputmode: 'numeric', autocomplete: 'new-password', maxlength: 32, 'aria-label': 'Ulangi PIN' });
    function saveIdle(v) { st.idle = Number(v); logit('Kunci otomatis: ' + (st.idle ? st.idle + ' menit' : 'mati')); save(); armIdle(); toast('Tersimpan.', 'ok'); }
    var pwOut = h('input', { type: 'text', readonly: true, 'aria-label': 'Password acak', value: gen(20, true) }), meter = h('div', { class: 'meter' }, h('i')), mt = h('p', { class: 'hint' }), lenIn = h('input', { type: 'range', min: 12, max: 40, value: 20, 'aria-label': 'Panjang password' }), symCk = h('input', { type: 'checkbox', checked: true, id: 'sym' });
    function paint(p) { var r = strength(p); meter.firstChild.style.width = r.s * 25 + '%'; meter.className = 'meter lv' + r.s; mt.textContent = p ? r.t : ''; }
    function regen() { pwOut.value = gen(Number(lenIn.value), symCk.checked); paint(pwOut.value); }
    lenIn.addEventListener('input', regen); symCk.addEventListener('change', regen);
    var own = h('input', { type: 'password', autocomplete: 'off', 'aria-label': 'Cek kekuatan password', placeholder: 'Ketik password untuk dicek (tidak disimpan)', oninput: function (e) { var r = strength(e.target.value); mt2.textContent = e.target.value ? r.t : ''; m2.firstChild.style.width = r.s * 25 + '%'; m2.className = 'meter lv' + r.s; } }), m2 = h('div', { class: 'meter' }, h('i')), mt2 = h('p', { class: 'hint' });
    paint(pwOut.value);
    var sel = h('select', { 'aria-label': 'Kunci otomatis', value: String(st.idle), onchange: function (e) { saveIdle(e.target.value); } },
      [['0', 'Mati'], ['5', '5 menit'], ['15', '15 menit'], ['30', '30 menit']].map(function (o) { return h('option', { value: o[0] }, o[1]); }));
    var checks = [
      ['PIN kunci admin', has], ['Kunci otomatis aktif', has && st.idle > 0], ['Cadangan data dalam 7 hari terakhir', !!st.lastExport && Date.now() - st.lastExport < 7 * DAY],
      ['Daftar domain link dibatasi', st.allowed.length > 0], ['Kata pemblokir terisi', st.block.length > 0]
    ];
    return h('div', null, h('h1', null, 'Keamanan'),
      h('div', { class: 'card' }, h('h2', null, 'Status'), checks.map(function (c) { return h('div', { class: 'logrow' }, h('span', { class: c[1] ? 'okk' : 'bdd' }, c[1] ? 'Aman  ' : 'Perlu  '), c[0]); })),
      h('div', { class: 'card' }, h('h2', null, has ? 'Ganti atau hapus PIN' : 'Pasang PIN'),
        h('p', { class: 'hint', style: 'margin-bottom:8px' }, 'PIN 6 sampai 32 karakter. Disimpan sebagai hash (PBKDF2, 150.000 putaran, garam acak), bukan teks asli. Setelah 3 kali salah, dikunci sementara dan makin lama. Ini pengaman tambahan di perangkat ini. Versi asli memakai login + 2FA di server.'),
        h('label', { class: 'f' }, h('span', { class: 'l' }, 'PIN baru'), pin1), h('label', { class: 'f' }, h('span', { class: 'l' }, 'Ulangi PIN'), pin2), msg,
        h('div', { class: 'bar' },
          h('button', { class: 'btn pri', type: 'button', onclick: function () {
            msg.hidden = false;
            if (pin1.value.length < 6) return void (msg.textContent = 'PIN minimal 6 karakter.');
            if (/^(.)\1+$/.test(pin1.value) || /^(0123|1234|123456|654321)/.test(pin1.value)) return void (msg.textContent = 'PIN terlalu mudah ditebak.');
            if (pin1.value !== pin2.value) return void (msg.textContent = 'Kedua PIN tidak sama.');
            setPin(pin1.value).then(function () { logit(has ? 'PIN diganti' : 'PIN dipasang'); if (save()) { toast('PIN tersimpan.', 'ok'); try { sessionStorage.setItem(unlockedKey, '1'); } catch (e) {} armIdle(); render(); } }).catch(function (x) { msg.textContent = x.message; });
          } }, has ? 'Ganti PIN' : 'Pasang PIN'),
          has ? h('button', { class: 'btn bad', type: 'button', onclick: function () { ask('Hapus PIN?', 'Admin tidak lagi terkunci.', { ok: 'Hapus PIN', danger: true }).then(function (ok) { if (!ok) return; st.pin = null; logit('PIN dihapus'); save(); clearTimeout(idleT); render(); }); } }, 'Hapus PIN') : null,
          has ? h('button', { class: 'btn', type: 'button', onclick: function () { setLocked(true); } }, 'Kunci sekarang') : null)),
      h('div', { class: 'card' }, h('h2', null, 'Kunci otomatis saat tidak aktif'), sel, has ? null : h('p', { class: 'hint' }, 'Pasang PIN dulu supaya kunci otomatis berfungsi.')),
      h('div', { class: 'card' }, h('h2', null, 'Pembuat password kuat'),
        h('p', { class: 'hint', style: 'margin-bottom:8px' }, 'Dibuat acak di browser ini dengan crypto.getRandomValues. Salin ke pengelola password, jangan dikirim lewat chat.'),
        pwOut, meter, mt, h('label', { class: 'f' }, h('span', { class: 'l' }, 'Panjang'), lenIn), h('label', { class: 'chk', for: 'sym' }, symCk, h('span', null, 'Pakai simbol')),
        h('div', { class: 'bar' }, h('button', { class: 'btn', type: 'button', onclick: regen }, 'Buat lagi'),
          h('button', { class: 'btn', type: 'button', onclick: function () { if (navigator.clipboard) navigator.clipboard.writeText(pwOut.value).then(function () { toast('Disalin.', 'ok'); }, function () { toast('Gagal menyalin. Salin manual.', 'bad'); }); } }, 'Salin')),
        h('div', { style: 'margin-top:14px' }, own, m2, mt2)),
      h('div', { class: 'card' }, h('h2', null, 'Darurat: tarik semua konten'),
        h('p', { class: 'hint', style: 'margin-bottom:8px' }, 'Untuk permintaan takedown mendesak atau kebocoran. Semua konten tayang dan terjadwal dijadikan draft sekarang juga. Tidak ada yang dihapus.'),
        h('button', { class: 'btn bad', type: 'button', onclick: function () {
          ask('Tarik SEMUA konten dari situs?', 'Ketik TARIK untuk melanjutkan.', { input: { value: '' }, ok: 'Tarik semua', danger: true }).then(function (v) {
            if (v == null) return; if (v.trim() !== 'TARIK') return toast('Dibatalkan. Kata yang diketik harus TARIK.', 'bad');
            var b = snap(), n = 0; S.items.forEach(function (i) { if (!i.deleted && (i.status === 'published' || i.status === 'scheduled')) { i.status = 'draft'; i.publishAt = null; i.updated = Date.now(); n++; } });
            logit('DARURAT: ' + n + ' konten ditarik ke draft'); save(); render(); undoable(n + ' konten ditarik ke draft.', 'ok', b);
          });
        } }, 'Tarik semua konten')),
      h('div', { class: 'card' }, h('h2', null, 'Wajib di versi asli (server)'),
        h('p', { class: 'hint' }, 'Login dengan password kuat, 2FA admin, cek admin di server tiap request, rate limit, RLS di semua tabel, validasi upload di server, audit log tak bisa diubah, header CSP/HSTS. Rinciannya di docs/ADMIN.md dan docs/SECURITY.md. PIN di prototype ini hanya demo dan tidak menggantikan itu.')));
  }

  load();
  window.addEventListener('hashchange', render);
  var lb = $('#lockbtn'); lb.addEventListener('click', function () { if (S.settings.pin) setLocked(true); else { toast('Pasang PIN dulu di tab Keamanan.', 'bad'); go('#/security'); } }); lb.hidden = false;
  var needLock = false; try { needLock = !!(S.settings.pin && !sessionStorage.getItem(unlockedKey)); } catch (e) { needLock = !!S.settings.pin; }
  render();
  if (needLock) setLocked(true); else armIdle();
})();
