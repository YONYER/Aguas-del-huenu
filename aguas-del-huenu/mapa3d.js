/* ==========================================================================
   Aguas del Hueñu — Mapa 3D del loteo
   Relieve: AWS Terrain Tiles (Mapzen/Terrarium) · Imagen: Esri World Imagery
   Lotes: KMZ SPS ROL 1453-47 + minuta de deslindes (Toposur, 2025)
   ========================================================================== */
(function () {
  'use strict';

  var el = document.getElementById('mapa3d');
  if (!el) return;

  if (typeof maplibregl === 'undefined' || !window.AH_LOTES) {
    el.innerHTML = '<div class="map-fallback">No se pudo cargar el mapa. Revisa tu conexión a internet.</div>';
    return;
  }

  var CENTER = [-72.4935, -41.2505];
  var SMALL = window.innerWidth < 700;
  var VIEW_3D = SMALL
    ? { center: [-72.4950, -41.2525], zoom: 14.1, pitch: 55, bearing: -48 }
    : { center: [-72.4950, -41.2520], zoom: 14.95, pitch: 62, bearing: 12 };
  var VIEW_TOP = { center: CENTER, zoom: SMALL ? 14.0 : 14.9, pitch: 0, bearing: -32 };

  var fmtHa = function (n) {
    return n.toLocaleString('es-CL', { minimumFractionDigits: n >= 10 ? 1 : 2, maximumFractionDigits: n >= 10 ? 1 : 2 });
  };

  var map = window.AH_MAP = new maplibregl.Map({
    container: el,
    attributionControl: false,
    maxPitch: 80,
    cooperativeGestures: window.matchMedia('(pointer: coarse)').matches,
    center: [-72.53, -41.205],
    zoom: 11.2,
    pitch: 58,
    bearing: 20,
    style: {
      version: 8,
      sources: {
        sat: {
          type: 'raster',
          tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
          tileSize: 256,
          maxzoom: 18,
          attribution: 'Imagen © Esri, Maxar, Earthstar Geographics'
        },
        dem: {
          type: 'raster-dem',
          tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
          tileSize: 256,
          maxzoom: 14,
          encoding: 'terrarium',
          attribution: 'Relieve © Mapzen / AWS Terrain Tiles'
        },
        dem3d: {
          type: 'raster-dem',
          tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
          tileSize: 256,
          maxzoom: 14,
          encoding: 'terrarium'
        },
        lotes: { type: 'geojson', data: window.AH_LOTES, promoteId: 'lote' }
      },
      layers: [
        { id: 'sat', type: 'raster', source: 'sat', paint: { 'raster-saturation': -0.15, 'raster-contrast': 0.05 } },
        {
          id: 'hill', type: 'hillshade', source: 'dem',
          paint: { 'hillshade-exaggeration': 0.25, 'hillshade-shadow-color': '#0d1a14' }
        },
        {
          id: 'servidumbre', type: 'fill', source: 'lotes',
          filter: ['==', ['get', 'tipo'], 'servidumbre'],
          paint: { 'fill-color': '#e8d9b5', 'fill-opacity': 0.75 }
        },
        {
          id: 'lotes-fill', type: 'fill', source: 'lotes',
          filter: ['in', ['get', 'tipo'], ['literal', ['parcela', 'macrolote']]],
          paint: {
            'fill-color': ['case',
              ['==', ['get', 'tipo'], 'macrolote'], '#7d8f6a',
              '#c08a4a'],
            'fill-opacity': ['case',
              ['boolean', ['feature-state', 'sel'], false], 0.62,
              ['boolean', ['feature-state', 'hover'], false], 0.48,
              ['==', ['get', 'tipo'], 'macrolote'], 0.22,
              0.38]
          }
        },
        {
          id: 'lotes-line', type: 'line', source: 'lotes',
          filter: ['in', ['get', 'tipo'], ['literal', ['parcela', 'macrolote']]],
          paint: {
            'line-color': ['case', ['boolean', ['feature-state', 'sel'], false], '#ffffff', '#fbf6ea'],
            'line-width': ['case', ['boolean', ['feature-state', 'sel'], false], 3, 1.2],
            'line-opacity': 0.9
          }
        },
        {
          id: 'predio', type: 'line', source: 'lotes',
          filter: ['==', ['get', 'tipo'], 'predio'],
          paint: { 'line-color': '#e9b86a', 'line-width': 3.2 }
        }
      ],
      terrain: { source: "dem3d", exaggeration: 1.35 }
    }
  });

  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
  map.addControl(new maplibregl.FullscreenControl(), 'top-right');
  map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');
  map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');

  // ---- Lot number labels (HTML markers: no font server needed) ----------
  var labelPts = {};
  window.AH_LOTES.features.forEach(function (f) {
    if (f.properties.lote) labelPts[f.properties.lote] = f;
  });
  var LABELS = window.AH_LABELS || {};
  Object.keys(LABELS).forEach(function (k) {
    var n = +k;
    var div = document.createElement('div');
    div.className = 'lot-tag' + (n >= 32 ? ' lot-tag--macro' : '');
    div.textContent = n;
    div.addEventListener('click', function (e) { e.stopPropagation(); selectLot(n, true); });
    new maplibregl.Marker({ element: div }).setLngLat(LABELS[k]).addTo(map);
  });

  // ---- Points of interest -------------------------------------------------
  var POIS = [
    { name: 'Volcán Osorno', c: [-72.4933, -41.1035], cls: 'poi--peak' },
    { name: 'Volcán Calbuco', c: [-72.6141, -41.3307], cls: 'poi--peak' },
    { name: 'Ensenada', c: [-72.5394, -41.2085], cls: 'poi--town' },
    { name: 'Lago Llanquihue', c: [-72.6050, -41.1650], cls: 'poi--water' }
  ];
  POIS.forEach(function (p) {
    var d = document.createElement('div');
    d.className = 'poi ' + p.cls;
    d.innerHTML = '<span>' + p.name + '</span>';
    new maplibregl.Marker({ element: d, anchor: 'bottom', opacityWhenCovered: '1' }).setLngLat(p.c).addTo(map);
  });

  function toggleTags() {
    el.classList.toggle('map-far', map.getZoom() < 13.4);
  }
  map.on('zoom', toggleTags);

  // ---- Interaction --------------------------------------------------------
  var hovered = null, selected = null;
  var popup = new maplibregl.Popup({ closeButton: true, closeOnClick: false, offset: 12, className: 'lot-popup', maxWidth: '260px' });

  function featureFor(n) {
    var feats = window.AH_LOTES.features;
    for (var i = 0; i < feats.length; i++) if (feats[i].properties.lote === n) return feats[i];
    return null;
  }

  function centroidOf(f) {
    var n = f.properties.lote;
    if (LABELS[n]) return LABELS[n];
    return CENTER;
  }

  function popupHtml(p) {
    var macro = p.tipo === 'macrolote';
    var info = (window.AH_LOTE_INFO && window.AH_LOTE_INFO[p.lote]) || {};
    return '<div class="lp">' +
      '<div class="lp-k">' + (macro ? 'Macrolote' : 'Parcela') + '</div>' +
      '<div class="lp-n">Lote ' + p.lote + '</div>' +
      '<div class="lp-a">' + fmtHa(p.ha) + ' ha <small>· ' + Math.round(p.ha * 10000).toLocaleString('es-CL') + ' m²</small></div>' +
      (info.estado ? '<div class="lp-s lp-s--' + info.estado.toLowerCase() + '">' + info.estado + '</div>' : '') +
      (macro ? '<p class="lp-t">Reservado para una etapa futura del proyecto.</p>' :
        '<a class="lp-cta" href="#contacto" data-lote="' + p.lote + '">Consultar por este lote →</a>') +
      '</div>';
  }

  function selectLot(n, fly) {
    var f = featureFor(n);
    if (!f) return;
    if (selected !== null) map.setFeatureState({ source: 'lotes', id: selected }, { sel: false });
    selected = n;
    map.setFeatureState({ source: 'lotes', id: n }, { sel: true });
    var c = centroidOf(f);
    popup.setLngLat(c).setHTML(popupHtml(f.properties)).addTo(map);
    if (fly) map.easeTo({ center: c, zoom: Math.max(map.getZoom(), n >= 32 ? 14.6 : 15.6), duration: 900 });
    document.dispatchEvent(new CustomEvent('ah:lote', { detail: n }));
  }
  window.AH_selectLot = function (n) {
    var sec = document.getElementById('masterplan');
    if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(function () { selectLot(n, true); }, 450);
  };

  map.on('load', function () {
    toggleTags();
    try {
      map.setSky({
        'sky-color': '#9fc3dc', 'horizon-color': '#e8eef0', 'fog-color': '#dfe7e6',
        'sky-horizon-blend': 0.5, 'horizon-fog-blend': 0.5, 'fog-ground-blend': 0.85, 'atmosphere-blend': 0.4
      });
    } catch (e) { /* older engines */ }

    map.on('mousemove', 'lotes-fill', function (e) {
      if (!e.features.length) return;
      map.getCanvas().style.cursor = 'pointer';
      var id = e.features[0].properties.lote;
      if (hovered !== null && hovered !== id) map.setFeatureState({ source: 'lotes', id: hovered }, { hover: false });
      hovered = id;
      map.setFeatureState({ source: 'lotes', id: id }, { hover: true });
    });
    map.on('mouseleave', 'lotes-fill', function () {
      map.getCanvas().style.cursor = '';
      if (hovered !== null) map.setFeatureState({ source: 'lotes', id: hovered }, { hover: false });
      hovered = null;
    });
    map.on('click', 'lotes-fill', function (e) {
      if (e.features.length) selectLot(e.features[0].properties.lote, false);
    });

    // Cinematic intro when the map first scrolls into view
    var played = false;
    var intro = function () {
      if (played) return; played = true;
      map.flyTo(Object.assign({ duration: 5200, essential: true, curve: 1.3 }, VIEW_3D));
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en, obs) {
        if (en[0].isIntersecting) { intro(); obs.disconnect(); }
      }, { threshold: 0.35 }).observe(el);
    } else { intro(); }
  });

  // ---- External controls --------------------------------------------------
  var orbiting = false, orbitRaf = null;
  function orbit() {
    if (!orbiting) return;
    map.setBearing(map.getBearing() + 0.12);
    orbitRaf = requestAnimationFrame(orbit);
  }
  function stopOrbit() {
    orbiting = false; cancelAnimationFrame(orbitRaf);
    var b = document.querySelector('[data-map="orbit"]'); if (b) b.classList.remove('is-active');
  }
  map.on('mousedown', stopOrbit); map.on('touchstart', stopOrbit); map.on('wheel', stopOrbit);

  document.querySelectorAll('[data-map]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var a = btn.getAttribute('data-map');
      if (a === '3d') { stopOrbit(); map.easeTo(Object.assign({ duration: 1600 }, VIEW_3D)); }
      if (a === 'top') { stopOrbit(); map.easeTo(Object.assign({ duration: 1600 }, VIEW_TOP)); }
      if (a === 'region') { stopOrbit(); map.flyTo({ center: [-72.53, -41.205], zoom: 11.2, pitch: 58, bearing: 20, duration: 2600 }); }
      if (a === 'orbit') {
        if (orbiting) { stopOrbit(); return; }
        orbiting = true; btn.classList.add('is-active'); orbit();
      }
    });
  });
})();
