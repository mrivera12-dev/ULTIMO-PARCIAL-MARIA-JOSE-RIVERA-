
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Menú móvil */
  var burger = $('#burger'), nav = $('#nav');
  function closeMenu() { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Abrir menú'); }
  burger.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', closeMenu); });

  /* Sección activa y contador 01-05 */
  var sections = $$('main section'), links = $$('a', nav), count = $('#count'), current = '';
  function setActive(id, n) {
    if (id === current) return;
    current = id;
    links.forEach(function (a) { a.setAttribute('aria-current', a.getAttribute('href') === '#' + id ? 'true' : 'false'); });
    count.textContent = n;
    count.classList.remove('tick'); void count.offsetWidth; if (!reduce) count.classList.add('tick');
  }
  function pick() {
    var mid = window.innerHeight * 0.4, best = sections[0];
    sections.forEach(function (s) { if (s.getBoundingClientRect().top <= mid) best = s; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) best = sections[sections.length - 1];
    setActive(best.id, best.getAttribute('data-n'));
  }
  window.addEventListener('scroll', pick, { passive: true });
  window.addEventListener('resize', pick);
  pick();

  /* Parallax suave del retrato en el inicio */
  var hero = $('#inicio'), photo = $('#heroPhoto img');
  if (!reduce && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      photo.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      photo.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    });
    hero.addEventListener('pointerleave', function () { photo.style.setProperty('--mx', 0); photo.style.setProperty('--my', 0); });
  }

  /* Visor del portafolio */
  var shots = $$('.polaroid').map(function (b) {
    var im = $('img', b);
    return { src: im.getAttribute('src'), alt: im.getAttribute('alt'), cap: $('.cap', b).textContent, btn: b };
  });
  var lb = $('#lb'), lbImg = $('#lbImg'), lbCap = $('#lbCap'), idx = 0, opener = null;
  function show(i) {
    idx = (i + shots.length) % shots.length;
    lbImg.src = shots[idx].src; lbImg.alt = shots[idx].alt; lbCap.textContent = shots[idx].cap;
  }
  function openLb(i, btn) { opener = btn; show(i); lb.hidden = false; document.body.style.overflow = 'hidden'; $('#lbClose').focus(); }
  function closeLb() { lb.hidden = true; document.body.style.overflow = ''; if (opener) opener.focus(); }
  shots.forEach(function (s, i) { s.btn.addEventListener('click', function () { openLb(i, s.btn); }); });
  $('#lbClose').addEventListener('click', closeLb);
  $('#lbPrev').addEventListener('click', function () { show(idx - 1); });
  $('#lbNext').addEventListener('click', function () { show(idx + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    else if (e.key === 'ArrowLeft') show(idx - 1);
    else if (e.key === 'ArrowRight') show(idx + 1);
    else if (e.key === 'Tab') {
      var f = $$('button', lb), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* Contacto */
  var EMAIL = 'mriveratamayo43@gmail.com';
  var panel = $('#panel'), talk = $('#talk'), status = $('#status'), chips = $$('.chip');
  function setStatus(t) { status.textContent = t; }
  function togglePanel(open) {
    panel.hidden = !open; talk.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  talk.addEventListener('click', function () {
    var open = panel.hidden; togglePanel(open);
    if (open) setTimeout(function () { panel.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); }, 60);
  });
  chips.forEach(function (c) {
    c.addEventListener('click', function () { c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); refreshMail(); });
  });
  /* Cada tarjeta de habilidades abre el formulario con ese servicio marcado */
  $$('.card').forEach(function (card) {
    card.addEventListener('click', function () {
      var svc = card.getAttribute('data-service');
      chips.forEach(function (c) { if (c.getAttribute('data-service') === svc) c.setAttribute('aria-pressed', 'true'); });
      togglePanel(true); refreshMail();
      $('#contacto').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      setTimeout(function () { $('#idea').focus({ preventScroll: true }); }, reduce ? 0 : 700);
    });
  });
  function buildMessage() {
    var sel = chips.filter(function (c) { return c.getAttribute('aria-pressed') === 'true'; }).map(function (c) { return c.getAttribute('data-service'); });
    var name = $('#name').value.trim(), idea = $('#idea').value.trim();
    var m = 'Hola María José, ' + (name ? 'soy ' + name + '. ' : '') + 'vi tu portafolio de MJ films';
    m += sel.length ? ' y me interesa: ' + sel.join(', ') + '.' : '.';
    if (idea) m += '\n\nMi idea: ' + idea;
    return m;
  }
  function refreshMail() {
    $('#mailLink').href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Proyecto con MJ films') + '&body=' + encodeURIComponent(buildMessage());
  }
  $('#name').addEventListener('input', refreshMail); $('#idea').addEventListener('input', refreshMail);
  function copyText(text, ok, fail) {
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.appendChild(ta); ta.select();
      var done = false; try { done = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta); done ? ok() : fail();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fallback); else fallback();
  }
  $('#copyMsg').addEventListener('click', function () {
    copyText(buildMessage(), function () { setStatus('Mensaje copiado. Pégalo en Instagram (@mariajo__t15) o envíalo a ' + EMAIL + '.'); },
      function () { setStatus('No pude copiarlo solo. Selecciona el texto de los campos y cópialo a mano.'); });
  });
  var ce = $('#copyEmail');
  ce.addEventListener('click', function () {
    copyText(EMAIL, function () { ce.textContent = '¡Copiado!'; setTimeout(function () { ce.textContent = 'Copiar'; }, 1800); },
      function () { var r = document.createRange(); r.selectNodeContents($('#email')); var s = getSelection(); s.removeAllRanges(); s.addRange(r); ce.textContent = 'Selecciónalo'; });
  });
  refreshMail();
})();
