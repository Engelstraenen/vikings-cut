(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var M = window.VK || { img: {}, vid: {}, v: '1' };
  var mobile = matchMedia('(max-width:699px)').matches;
  var vm = matchMedia('(max-width:767px) and (min-height:501px)').matches ? '-m' : '-d';
  var srcs = function (k) { var b = 'assets/vid/' + k + vm, q = '.mp4?v=' + M.v; return M.vid[k] === 'loop' ? [[b + '.av1' + q, 'video/mp4; codecs=av01.0.08M.08'], [b + '.hevc' + q, 'video/mp4; codecs=hvc1'], [b + q, 'video/mp4']] : [[b + q, 'video/mp4']]; };
  var setSrc = function (v, k) { v.innerHTML = ''; srcs(k).forEach(function (x) { var e = document.createElement('source'); e.src = x[0]; e.type = x[1]; v.appendChild(e); }); v.load(); };

  // Bilder nur einsetzen, wenn vorhanden – sonst Element ausblenden (keine Platzhalter)
  $$('img[data-src]').forEach(function (im) {
    var k = im.getAttribute('data-src').replace(/^.*\/|\.jpg$/g, '');
    var fig = im.closest('figure') || im.closest('.seat-img') || im.closest('.team-img');
    if (!M.img[k]) { im.style.display = 'none'; if (fig) fig.classList.add('missing'); if (fig && fig.classList.contains('seat-img')) fig.style.background = '#2a2522'; return; }
    im.loading = 'lazy';
    im.src = 'assets/img/' + k + (mobile && M.img[k] > 1 ? '-m' : '') + '.jpg?v=' + M.v;
  });

  // Film-Kapitel ohne Bild und ohne Film ausblenden (keine leeren Bühnen)
  $$('.film').forEach(function (sec) { var k = sec.getAttribute('data-film'), pi = $('.poster img', sec); var hasImg = pi && (!pi.getAttribute('data-src') || M.img[k]); if (!hasImg && !M.vid[k]) sec.style.display = 'none'; });

  // Look-Finder: Barber schneidet den Look (Film läuft im Player)
  var LOOKS = {
    mullet: { t: 'Mullet', still: 'mullet', vid: 'mullet', link: 'mullet.html', l: 'Alles zum Mullet',
      x: 'Oben und hinten Länge, an den Seiten kurz. Der Achtziger-Klassiker ist zurück, heute mit Fade an den Seiten und Textur oben.',
      f: [['Dauer', 'ca. 40–50 Minuten'], ['Nachschneiden', 'alle 5–6 Wochen'], ['Styling', 'Salzspray oder matte Paste']] },
    bart: { t: 'Bart & Rasur', still: 'bart', vid: 'bart', link: 'bart.html', l: 'Alles zu Bart & Rasur',
      x: 'Die Länge bleibt, die Form kommt: abstehende Spitzen nachschneiden, heißes Tuch, mit den Händen in Form bringen. Auf Wunsch Kontur mit Klinge an Wange und Hals.',
      f: [['Dauer', 'ca. 30 Minuten'], ['Kontur nachziehen', 'alle 1–2 Wochen'], ['Pflege', 'Bartöl täglich, Balsam bei Länge']] },
    design: { t: 'Design', still: 'design', vid: 'design', link: 'design.html', l: 'Alles zu Designs',
      x: 'Linien, Muster, Initialen: freihand mit dem Detail-Trimmer in den frischen Fade rasiert. Je kürzer der Fade, desto schärfer das Design.',
      f: [['Dauer', '+15–20 Minuten zum Schnitt'], ['Sichtbar', 'ca. 1–2 Wochen'], ['Voraussetzung', 'kurzer Fade an der Stelle']] }
  };
  var fd = $('#finder');
  if (fd) {
    var scr = $('.screen', fd), pv = $('.pvid', scr), ps = $('.pstill', scr);
    var avail = Object.keys(LOOKS).filter(function (k) { return M.img[LOOKS[k].still] || (LOOKS[k].vid && M.vid[LOOKS[k].vid]); });
    $$('.tabs button', fd).forEach(function (b) { if (avail.indexOf(b.getAttribute('data-look')) < 0) b.remove(); });
    if (!avail.length) fd.style.display = 'none';
    var show = function (k) {
      var L = LOOKS[k];
      $$('.tabs button', fd).forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-look') === k); });
      $('.ptitle', fd).textContent = L.t; $('.ptext', fd).textContent = L.x;
      $('.pfacts', fd).innerHTML = L.f.map(function (r) { return '<li><b>' + r[0] + ':</b>' + r[1] + '</li>'; }).join('');
      var a = $('.plink', fd); a.href = L.link; a.textContent = L.l;
      scr.classList.remove('playing'); pv.pause();
      ps.src = M.img[L.still] ? 'assets/img/' + L.still + '.jpg?v=' + M.v : ''; ps.alt = L.t;
      if (L.vid && M.vid[L.vid]) { pv.oncanplay = function () { scr.classList.add('playing'); pv.play().catch(function () {}); }; setSrc(pv, L.vid); }
    };
    $$('.tabs button', fd).forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-look')); }); });
    if (avail.length) show(avail[0]);
  }

  // Filme: Scroll spult das Video (All-Intra), sonst Standbild mit Zoom
  var films = $$('.film').map(function (sec) {
    var key = sec.getAttribute('data-film'), v = $('.vid', sec), dur = 0;
    var f = { sec: sec, v: v, key: key, loaded: false, dur: function () { return dur; }, steps: $$('.spots li,.steps li', sec) };
    if (M.vid[key]) v.addEventListener('loadedmetadata', function () { dur = v.duration; sec.classList.add('has-vid'); requestAnimationFrame(frame); });
    return f;
  });

  // erster Film sofort, die anderen erst kurz vor Sichtbarkeit (nie alle gleichzeitig laden)
  var loadFilm = function (f) { if (f.loaded || !M.vid[f.key]) return; f.loaded = true; setSrc(f.v, f.key); };
  if (films[0]) loadFilm(films[0]);
  var lio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; films.forEach(function (f) { if (f.sec === e.target) loadFilm(f); }); lio.unobserve(e.target); }); }, { rootMargin: '120% 0px' });
  films.slice(1).forEach(function (f) { lio.observe(f.sec); });

  var nav = $('.nav');
  function frame() {
    var vh = innerHeight;
    films.forEach(function (f) {
      var r = f.sec.getBoundingClientRect(), span = f.sec.offsetHeight - vh;
      var p = Math.min(1, Math.max(0, -r.top / span));
      f.sec.style.setProperty('--p', p.toFixed(4));
      var dg = $('.degn', f.sec); if (dg) dg.textContent = Math.round(p * 360);
      if (f.dur() && r.top < vh && r.bottom > 0) {
        var t = p * (f.dur() - 0.05);
        if (Math.abs(f.v.currentTime - t) > 0.03) f.v.currentTime = t;
      }
      f.steps.forEach(function (li, i) {
        var at = parseFloat(li.getAttribute('data-at')), nx = f.steps[i + 1] ? parseFloat(f.steps[i + 1].getAttribute('data-at')) : 1.01;
        var on = li.parentNode.classList.contains('spots') ? (p >= at && p < nx) : (p >= at);
        li.classList.toggle('on', on);
      });
    });
    var overFilm = films.some(function (f) { var r = f.sec.getBoundingClientRect(); return r.top <= 1 && r.bottom > 70; });
    nav.classList.toggle('solid', !overFilm);
  }
  addEventListener('scroll', function () { requestAnimationFrame(frame); }, { passive: true });
  addEventListener('resize', frame);
  frame();

  // Film läuft beim Laden kurz an (Aktion ab der ersten Sekunde)
  setTimeout(function () {
    var f = films[0];
    if (f.dur() && scrollY < 10) { f.v.play().catch(function () {}); setTimeout(function () { f.v.pause(); }, 1400); }
  }, 600);

  // Öffnungszeiten live (Europe/Berlin): Mo–Sa 9–18
  function berlin() {
    var s = new Date().toLocaleString('en-US', { timeZone: 'Europe/Berlin', hour12: false, weekday: 'short', hour: '2-digit', minute: '2-digit' });
    var d = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(s.slice(0, 3));
    var hm = s.match(/(\d+):(\d+)/); return { d: d, m: (+hm[1] % 24) * 60 + (+hm[2]) };
  }
  function status() {
    var b = berlin(), open = b.d >= 1 && b.d <= 6 && b.m >= 540 && b.m < 1080, txt;
    if (open) txt = 'Jetzt geöffnet · bis 18:00 Uhr';
    else if (b.d >= 1 && b.d <= 6 && b.m < 540) txt = 'Geschlossen · heute ab 9:00 Uhr';
    else if (b.d === 6 || b.d === 0) txt = 'Geschlossen · Montag ab 9:00 Uhr';
    else txt = 'Geschlossen · morgen ab 9:00 Uhr';
    document.body.classList.toggle('closed', !open);
    $$('.open-long').forEach(function (e) { e.textContent = txt; });
    $$('.open-short').forEach(function (e) { e.textContent = open ? 'Jetzt offen' : 'Geschlossen'; });
    $$('.hours tr').forEach(function (tr) { tr.classList.toggle('today', +tr.getAttribute('data-d') === b.d); });
  }
  status(); setInterval(status, 60000);

  // Reinlaufen: Zähler, Sterne, Vorteile
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target; io.unobserve(el);
      if (el.matches('.perks')) { el.classList.add('in'); return; }
      if (el.matches('.bars')) { var b0 = performance.now(); (function gb(t) { var k = Math.min(1, (t - b0) / 1200); $$('i', el).forEach(function (i) { i.style.setProperty('--g', 1 - Math.pow(1 - k, 3)); }); if (k < 1) requestAnimationFrame(gb); })(b0); return; }
      if (el.matches('.stars')) { var t0 = performance.now(); (function st(t) { var k = Math.min(1, (t - t0) / 1600); el.querySelector('i').style.setProperty('--fill', k); if (k < 1) requestAnimationFrame(st); })(t0); return; }
      var to = parseFloat(el.getAttribute('data-count')), dec = +(el.getAttribute('data-dec') || 0), s0 = performance.now();
      (function step(t) { var k = Math.min(1, (t - s0) / 1400), v = to * (1 - Math.pow(1 - k, 3)); el.textContent = v.toFixed(dec).replace('.', ','); if (k < 1) requestAnimationFrame(step); })(s0);
    });
  }, { threshold: .4 });
  $$('[data-count],.perks,.stars,.bars').forEach(function (e) { io.observe(e); });

  // Beispiel-Bewertungen nacheinander
  var qs = $$('.quotes blockquote'), qi = 0;
  setInterval(function () { qs[qi].classList.remove('on'); qi = (qi + 1) % qs.length; qs[qi].classList.add('on'); }, 5200);

  // Menü
  var burger = $('.burger'), menu = $('.menu');
  burger.addEventListener('click', function () { var o = menu.hidden; menu.hidden = !o; burger.setAttribute('aria-expanded', o); document.body.style.overflow = o ? 'hidden' : ''; });
  $$('.menu a').forEach(function (a) { a.addEventListener('click', function () { menu.hidden = true; burger.setAttribute('aria-expanded', false); document.body.style.overflow = ''; }); });

  // Demo-Bewerbung
  var f = $('.apply'); if (f) f.addEventListener('submit', function () { $('.sent', f).hidden = false; });
})();
