(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var M = window.VK || { img: {}, vid: {}, v: '1' };
  var mobile = matchMedia('(max-width:699px)').matches;

  // Bilder nur einsetzen, wenn vorhanden – sonst Element ausblenden (keine Platzhalter)
  $$('img[data-src]').forEach(function (im) {
    var k = im.getAttribute('data-src').replace(/^.*\/|\.jpg$/g, '');
    var fig = im.closest('figure') || im.closest('.seat-img');
    if (!M.img[k]) { if (fig) fig.classList.add('missing'); if (fig && fig.classList.contains('seat-img')) fig.style.background = '#2a2522'; return; }
    im.loading = 'lazy';
    im.src = 'assets/img/' + k + (mobile && M.img[k] > 1 ? '-m' : '') + '.jpg?v=' + M.v;
  });

  var lk=$('#looks'); if(lk && !$$('figure:not(.missing)',lk).length) lk.classList.add('empty');

  // Filme: Scroll spult das Video (All-Intra), sonst Standbild mit Zoom
  var films = $$('.film').map(function (sec) {
    var key = sec.getAttribute('data-film'), v = $('.vid', sec), dur = 0;
    if (M.vid[key]) {
      v.src = 'assets/vid/' + key + (mobile ? '-m' : '') + '.mp4?v=' + M.v;
      v.addEventListener('loadedmetadata', function () { dur = v.duration; sec.classList.add('has-vid'); });
      v.load();
    }
    return { sec: sec, v: v, dur: function () { return dur; }, steps: $$('.spots li,.steps li', sec) };
  });

  var nav = $('.nav');
  function frame() {
    var vh = innerHeight;
    films.forEach(function (f) {
      var r = f.sec.getBoundingClientRect(), span = f.sec.offsetHeight - vh;
      var p = Math.min(1, Math.max(0, -r.top / span));
      f.sec.style.setProperty('--p', p.toFixed(4));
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
      if (el.matches('.stars')) { var t0 = performance.now(); (function st(t) { var k = Math.min(1, (t - t0) / 1600); el.querySelector('i').style.setProperty('--fill', k); if (k < 1) requestAnimationFrame(st); })(t0); return; }
      var to = parseFloat(el.getAttribute('data-count')), dec = +(el.getAttribute('data-dec') || 0), s0 = performance.now();
      (function step(t) { var k = Math.min(1, (t - s0) / 1400), v = to * (1 - Math.pow(1 - k, 3)); el.textContent = v.toFixed(dec).replace('.', ','); if (k < 1) requestAnimationFrame(step); })(s0);
    });
  }, { threshold: .4 });
  $$('[data-count],.perks,.stars').forEach(function (e) { io.observe(e); });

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
