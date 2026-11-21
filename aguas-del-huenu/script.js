/* ==========================================================================
   Aguas del Hueñu — interacciones del sitio
   ========================================================================== */
(function () {
  'use strict';

  var WA = '56992301758';
  var MAIL = 'rodandgun@gmail.com';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  // ---- Header: solid on scroll -------------------------------------------
  var header = $('#header');
  var solidAlways = document.body.classList.contains('page-solid');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-solid', solidAlways || window.scrollY > 40);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---- Mobile menu --------------------------------------------------------
  var burger = $('#burger');
  if (burger) {
    burger.addEventListener('click', function () { document.body.classList.toggle('nav-open'); });
    $$('#nav a').forEach(function (a) {
      a.addEventListener('click', function () { document.body.classList.remove('nav-open'); });
    });
  }

  // ---- Active nav link ----------------------------------------------------
  var navLinks = $$('#nav a[href^="#"]:not(.btn)');
  if (navLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    navLinks.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && map[e.target.id]) {
          navLinks.forEach(function (l) { l.classList.remove('is-active'); });
          map[e.target.id].classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }

  // ---- Reveal on scroll ---------------------------------------------------
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); rio.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { rio.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  // ---- Lot grid + filters -------------------------------------------------
  var grid = $('#lotGrid');
  var lotSelect = $('#f-lot');
  var fmt = function (n) { return n.toLocaleString('es-CL', { minimumFractionDigits: n >= 10 ? 1 : 2, maximumFractionDigits: n >= 10 ? 1 : 2 }); };

  if (window.AH_LOTES) {
    var lots = window.AH_LOTES.features
      .filter(function (f) { return f.properties.lote; })
      .map(function (f) { return f.properties; })
      .sort(function (a, b) { return a.lote - b.lote; });
    var info = window.AH_LOTE_INFO || {};

    lots.forEach(function (p) {
      var macro = p.tipo === 'macrolote';
      var st = info[p.lote] && info[p.lote].estado;
      if (grid) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'lot-card' + (macro ? ' lot-card--macro' : '');
        b.dataset.lote = p.lote;
        b.dataset.size = macro ? 'x' : (p.ha < 1.5 ? 's' : (p.ha < 2.5 ? 'm' : 'l'));
        b.innerHTML = '<b>' + (macro ? 'Macrolote ' : 'Lote ') + p.lote + '</b><span>' + fmt(p.ha) + ' ha' + (st ? ' · ' + st : '') + (macro ? ' · etapa futura' : '') + '</span>';
        b.addEventListener('click', function () {
          if (window.AH_selectLot) window.AH_selectLot(p.lote);
        });
        grid.appendChild(b);
      }
      if (lotSelect && !macro && st !== 'Vendido') {
        var o = document.createElement('option');
        o.value = p.lote;
        o.textContent = 'Lote ' + p.lote + ' — ' + fmt(p.ha) + ' ha';
        lotSelect.appendChild(o);
      }
    });

    $$('#lotFilters .chip').forEach(function (c) {
      c.addEventListener('click', function () {
        $$('#lotFilters .chip').forEach(function (x) { x.classList.remove('is-active'); });
        c.classList.add('is-active');
        var f = c.dataset.f;
        $$('.lot-card').forEach(function (card) {
          var s = card.dataset.size;
          card.classList.toggle('is-hidden', !(f === 'all' || s === f));
        });
      });
    });

    document.addEventListener('ah:lote', function (e) {
      $$('.lot-card').forEach(function (card) { card.classList.toggle('is-active', +card.dataset.lote === e.detail); });
    });
  }

  // Popup CTA → preselect lot in the form
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.lp-cta');
    if (a && lotSelect) { lotSelect.value = a.getAttribute('data-lote'); }
  });

  // ---- FAQ accordion ------------------------------------------------------
  $$('.qa button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var qa = btn.parentElement;
      var open = qa.classList.contains('is-open');
      $$('.qa').forEach(function (q) { q.classList.remove('is-open'); });
      if (!open) qa.classList.add('is-open');
    });
  });

  // ---- Contact form → WhatsApp / email -----------------------------------
  var form = $('#contactForm');
  function compose() {
    var d = new FormData(form);
    var lines = ['Hola, me interesa Aguas del Hueñu.'];
    if (d.get('lote')) lines.push('Lote de interés: ' + d.get('lote'));
    if (d.get('mensaje')) lines.push(String(d.get('mensaje')));
    lines.push('');
    if (d.get('nombre')) lines.push('Nombre: ' + d.get('nombre'));
    if (d.get('telefono')) lines.push('Teléfono: ' + d.get('telefono'));
    if (d.get('email')) lines.push('Correo: ' + d.get('email'));
    return lines.join('\n');
  }
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('#f-name');
      if (!name.value.trim()) { name.focus(); name.style.borderColor = '#b4513f'; return; }
      window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(compose()), '_blank', 'noopener');
    });
    var mailAlt = $('#mailAlt');
    if (mailAlt) mailAlt.addEventListener('click', function (e) {
      e.preventDefault();
      window.location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Consulta Aguas del Hueñu') + '&body=' + encodeURIComponent(compose());
    });
  }

  // ---- Gallery: filters + lightbox ---------------------------------------
  var items = $$('.m-item');
  if (items.length) {
    $$('.filters .chip').forEach(function (c) {
      c.addEventListener('click', function () {
        $$('.filters .chip').forEach(function (x) { x.classList.remove('is-active'); });
        c.classList.add('is-active');
        var f = c.dataset.f;
        items.forEach(function (it) { it.classList.toggle('is-hidden', !(f === 'all' || it.dataset.cat === f)); });
      });
    });
    var lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap'), idx = 0;
    var visible = function () { return items.filter(function (i) { return !i.classList.contains('is-hidden'); }); };
    var show = function (i) {
      var v = visible(); idx = (i + v.length) % v.length;
      var it = v[idx], img = it.querySelector('img');
      lbImg.src = img.src; lbImg.alt = img.alt; lbCap.textContent = it.querySelector('figcaption').textContent;
    };
    items.forEach(function (it) {
      it.addEventListener('click', function () { show(visible().indexOf(it)); lb.classList.add('is-open'); });
    });
    $('.lb-close').addEventListener('click', function () { lb.classList.remove('is-open'); });
    $('.lb-prev').addEventListener('click', function () { show(idx - 1); });
    $('.lb-next').addEventListener('click', function () { show(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.classList.remove('is-open'); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') lb.classList.remove('is-open');
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
  }

  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();
})();
