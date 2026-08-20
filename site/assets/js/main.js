/* Nick Bergman | Kracht & Conditie — interactie */
(function () {
  'use strict';

  /* ---------- Thema (donker standaard, respecteert systeemvoorkeur) ---------- */
  var root = document.documentElement;
  var toggle = document.querySelector('[data-theme-toggle]');
  // Donker is de merkmodus en daarom de standaard; bezoekers kunnen zelf naar licht wisselen.
  var theme = 'dark';

  var ICON = {
    // In donkere modus tonen we de zon (actie: naar licht)
    dark: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>',
    light: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'
  };

  function applyTheme(next) {
    theme = next;
    root.setAttribute('data-theme', theme);
    if (!toggle) return;
    toggle.innerHTML = ICON[theme];
    toggle.setAttribute('aria-label', theme === 'dark' ? 'Wissel naar lichte modus' : 'Wissel naar donkere modus');
  }
  applyTheme(theme);
  if (toggle) {
    toggle.addEventListener('click', function () {
      applyTheme(theme === 'dark' ? 'light' : 'dark');
    });
  }

  /* ---------- Mobiel menu ---------- */
  var navToggle = document.querySelector('.nav-toggle');
  var mobileNav = document.getElementById('mobileNav');
  if (navToggle && mobileNav) {
    var setOpen = function (open) {
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Menu sluiten' : 'Menu openen');
      mobileNav.hidden = !open;
    };
    setOpen(false);
    navToggle.addEventListener('click', function () {
      setOpen(navToggle.getAttribute('aria-expanded') !== 'true');
    });
    mobileNav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        navToggle.focus();
      }
    });
  }

  /* ---------- Scroll reveals ---------- */
  var reveals = document.querySelectorAll('.reveal');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!('IntersectionObserver' in window) || reduce) {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    reveals.forEach(function (el, i) {
      el.style.transitionDelay = Math.min(i % 4, 3) * 70 + 'ms';
      io.observe(el);
    });
  }

  /* ---------- Jaartal in footer ---------- */
  var jaar = document.getElementById('jaar');
  if (jaar) jaar.textContent = String(new Date().getFullYear());

  /* ---------- Contactformulier: opent de eigen e-mailclient (mailto) ---------- */
  var form = document.getElementById('contactForm');
  var status = document.getElementById('formStatus');
  if (form && status) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var naam = form.naam.value.trim();
      var email = form.email.value.trim();
      var soort = form.soort.value;
      var bericht = form.bericht.value.trim();

      var missing = [];
      [['naam', naam], ['email', email], ['bericht', bericht]].forEach(function (pair) {
        var field = form[pair[0]];
        var ok = pair[1] !== '';
        if (pair[0] === 'email') ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(pair[1]);
        field.setAttribute('aria-invalid', ok ? 'false' : 'true');
        if (!ok) missing.push(pair[0]);
      });

      if (missing.length) {
        status.dataset.state = 'error';
        status.textContent = 'Vul je naam, een geldig e-mailadres en een bericht in.';
        form[missing[0]].focus();
        return;
      }

      var subject = 'Aanvraag via website — ' + soort;
      var body = [
        'Naam: ' + naam,
        'E-mail: ' + email,
        'Onderwerp: ' + soort,
        '',
        bericht
      ].join('\n');

      var href = 'mailto:info@nickbergman.nl?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);

      status.dataset.state = 'info';
      status.textContent = 'Je e-mailprogramma wordt geopend met dit bericht. Het is nog niet verzonden — je verstuurt het zelf. Opent er niets? Mail dan naar info@nickbergman.nl.';

      var win = window.open(href, '_self');
      if (win === null) {
        status.dataset.state = 'error';
        status.textContent = 'Er is geen e-mailprogramma gekoppeld in deze browser. Mail het bericht zelf naar info@nickbergman.nl.';
      }
    });
  }
})();
