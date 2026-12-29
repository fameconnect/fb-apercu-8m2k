/* UI FrenchyBrod : toast discret + recherche globale */
(function () {
  // ---------- toast ----------
  function toast(msg, link) {
    var t = document.getElementById('fb-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'fb-toast';
      t.setAttribute('role', 'status');
      document.body.appendChild(t);
      var s = document.createElement('style');
      s.textContent = '#fb-toast{position:fixed;left:50%;bottom:26px;transform:translate(-50%,20px);opacity:0;' +
        'background:#2F2A26;color:#F8F5EF;padding:13px 22px;border-radius:10px;font-size:13.5px;letter-spacing:.02em;' +
        'z-index:9000;transition:opacity .25s,transform .25s;display:flex;gap:16px;align-items:center;max-width:calc(100% - 32px);' +
        'box-shadow:0 10px 30px rgba(0,0,0,.18)}#fb-toast.on{opacity:1;transform:translate(-50%,0)}' +
        '#fb-toast a{color:#F8F5EF;text-decoration:underline;text-underline-offset:3px;font-size:12px;letter-spacing:.1em;text-transform:uppercase;white-space:nowrap}' +
        '@media(max-width:820px){#fb-toast{bottom:84px}}';
      document.head.appendChild(s);
    }
    t.innerHTML = '<span>' + msg + '</span>' + (link ? '<a href="' + link + '">Voir</a>' : '');
    t.classList.add('on');
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.classList.remove('on'); }, 3200);
  }
  window.FBToast = toast;

  // ---------- recherche ----------
  var overlay = null, items = null;

  function build() {
    overlay = document.createElement('div');
    overlay.id = 'fb-search';
    overlay.innerHTML =
      '<div class="fb-s-box">' +
      '<div style="display:flex;gap:12px;align-items:center">' +
      '<input id="fb-s-input" type="search" placeholder="Rechercher une pièce, une collection…" autocomplete="off">' +
      '<button type="button" id="fb-s-close" aria-label="Fermer">×</button></div>' +
      '<div id="fb-s-res"></div></div>';
    document.body.appendChild(overlay);
    var st = document.createElement('style');
    st.textContent =
      '#fb-search{position:fixed;inset:0;background:rgba(30,24,20,.55);z-index:9000;display:none;' +
      'align-items:flex-start;justify-content:center;padding:12vh 16px}' +
      '#fb-search.on{display:flex}' +
      '.fb-s-box{background:#F8F5EF;border-radius:16px;width:100%;max-width:560px;padding:18px 20px 8px;max-height:70vh;overflow:auto}' +
      '#fb-s-input{flex:1;border:1px solid #E7E0D5;border-radius:8px;background:#fff;padding:13px 15px;font-family:inherit;font-size:16px;color:#4B433C}' +
      '#fb-s-close{border:1px solid #E7E0D5;background:transparent;border-radius:50%;width:34px;height:34px;font-size:18px;cursor:pointer;color:#4B433C}' +
      '#fb-s-res a{display:block;padding:13px 2px;border-bottom:1px solid #E7E0D5;color:#4B433C;text-decoration:none}' +
      '#fb-s-res a:last-child{border-bottom:0}' +
      '#fb-s-res small{display:block;color:#71685F;font-size:11.5px;letter-spacing:.1em;text-transform:uppercase;margin-top:2px}' +
      '#fb-s-res .vide{color:#71685F;font-size:14px;padding:14px 2px}';
    document.head.appendChild(st);

    overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
    document.getElementById('fb-s-close').addEventListener('click', close);
    var input = document.getElementById('fb-s-input');
    input.addEventListener('input', function () { render(input.value); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  function open() {
    if (!overlay) build();
    overlay.classList.add('on');
    var input = document.getElementById('fb-s-input');
    input.value = ''; input.focus();
    if (items) { render(''); return; }
    document.getElementById('fb-s-res').innerHTML = '<div class="vide">Chargement…</div>';
    fetch('search.json').then(function (r) { return r.json(); }).then(function (d) {
      items = d.items || [];
      render(document.getElementById('fb-s-input').value);
    }).catch(function () {
      document.getElementById('fb-s-res').innerHTML = '<div class="vide">Recherche indisponible.</div>';
    });
  }

  function close() { if (overlay) overlay.classList.remove('on'); }

  function render(q) {
    var res = document.getElementById('fb-s-res');
    if (!items) return;
    q = (q || '').trim().toLowerCase();
    if (!q) {
      res.innerHTML = items.slice(0, 6).map(link).join('');
      return;
    }
    var found = items.filter(function (i) {
      return (i.t + ' ' + (i.k || '')).toLowerCase().indexOf(q) >= 0;
    }).slice(0, 8);
    res.innerHTML = found.length ? found.map(link).join('')
      : '<div class="vide">Aucune pièce ne correspond. Écrivez-nous, on vous conseille.</div>';
  }

  function link(i) {
    return '<a href="' + i.u + '">' + i.t + (i.s ? '<small>' + i.s + '</small>' : '') + '</a>';
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-search]');
    if (b) { e.preventDefault(); open(); }
  });

  // ---------- recherche dans l'en-tête (liste déroulante) ----------
  (function () {
    var input = document.getElementById('head-q');
    if (!input) return;
    var box = input.parentNode;
    var res = document.createElement('div');
    res.className = 'res';
    box.appendChild(res);
    var all = null, timer = null;

    function load(cb) {
      if (all) { cb(); return; }
      fetch('search.json').then(function (r) { return r.json(); }).then(function (d) {
        all = d.items || []; cb();
      }).catch(function () { all = []; cb(); });
    }

    function paint() {
      var q = input.value.trim().toLowerCase();
      if (!q) { res.classList.remove('on'); res.innerHTML = ''; return; }
      if (!all) return;
      var found = all.filter(function (i) {
        return (i.t + ' ' + (i.k || '')).toLowerCase().indexOf(q) >= 0;
      }).slice(0, 6);
      res.innerHTML = found.length
        ? found.map(function (i) {
            return '<a href="' + i.u + '">' + i.t + (i.s ? '<small>' + i.s + '</small>' : '') + '</a>';
          }).join('')
        : '<div class="vide">Aucune pièce ne correspond. Écrivez-nous, on vous conseille.</div>';
      res.classList.add('on');
    }

    input.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(function () { load(paint); }, 120);
    });
    input.addEventListener('focus', function () { load(paint); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        var first = res.querySelector('a');
        e.preventDefault();
        if (first) window.location.href = first.getAttribute('href');
      }
      if (e.key === 'Escape') { res.classList.remove('on'); input.blur(); }
    });
    document.addEventListener('click', function (e) {
      if (!box.contains(e.target)) res.classList.remove('on');
    });
  })();

})();
