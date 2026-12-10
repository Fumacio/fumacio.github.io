(() => {
  'use strict';
  const EN = document.documentElement.lang === 'en';

  const plates = [...document.querySelectorAll('.plate')];
  const navLinks = [...document.querySelectorAll('.sheet-index ol a')];

  /* ── Plates plot in as they enter, nav marks the current sheet ── */
  if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in-view');
          reveal.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    plates.forEach((p) => reveal.observe(p));

    const current = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const id = e.target.id;
        navLinks.forEach((a) => {
          if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    plates.forEach((p) => current.observe(p));
  } else {
    plates.forEach((p) => p.classList.add('in-view'));
  }

  /* ── Copy email ── */
  const copyBtn = document.getElementById('copy');
  const status = document.getElementById('copy-status');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.dataset.email;
      try {
        await navigator.clipboard.writeText(email);
        copyBtn.textContent = EN ? 'Copied' : 'Copiado';
        status.textContent = EN ? 'Email copied to the clipboard.' : 'Email copiado al portapapeles.';
      } catch {
        status.textContent = (EN ? 'Could not copy. The email is ' : 'No se pudo copiar. El email es ') + email + '.';
      }
      clearTimeout(copyBtn._t);
      copyBtn._t = setTimeout(() => { copyBtn.textContent = EN ? 'Copy' : 'Copiar'; status.textContent = ''; }, 2600);
    });
  }

  /* ── TucuMaps sample ── */
  const LUGARES = [
    ['Casa Histórica de la Independencia', 'historico', -26.8331, -65.2038, 'Allí se declaró la Independencia el 9 de julio de 1816. Monumento Histórico Nacional y museo.'],
    ['Plaza Independencia', 'historico', -26.8304, -65.2038, 'Plaza fundacional de la ciudad; tiene la estatua de la Libertad de Lola Mora.'],
    ['Casa de Gobierno', 'historico', -26.8300, -65.2051, 'Edificio de comienzos del siglo XX frente a la plaza, símbolo del Centenario.'],
    ['Catedral de San Miguel de Tucumán', 'religioso', -26.8312, -65.2034, 'Catedral del siglo XIX frente a la plaza.'],
    ['Iglesia y Convento de San Francisco', 'religioso', -26.8295, -65.2045, 'Uno de los templos más antiguos de la ciudad, frente a la plaza.'],
    ['Basílica de Nuestra Señora de la Merced', 'religioso', -26.8313, -65.2011, 'Belgrano nombró a la Virgen de la Merced Generala del Ejército tras la Batalla de Tucumán (1812).'],
    ['Museo Casa Padilla', 'cultural_museo', -26.8304, -65.2047, 'Casona del siglo XIX junto a la Casa de Gobierno, con mobiliario y arte de época.'],
    ['Museo Histórico Provincial Presidente Nicolás Avellaneda', 'cultural_museo', -26.8322, -65.2033, 'Casa de la familia del presidente tucumano Nicolás Avellaneda; historia provincial.'],
    ['Museo Folklórico Provincial General Manuel Belgrano', 'cultural_museo', -26.8307, -65.2057, 'Casona colonial con instrumentos, textiles y tradiciones del NOA.'],
    ['Teatro San Martín', 'cultural_museo', -26.8179, -65.2034, 'Teatro principal de la provincia, de comienzos del siglo XX.'],
    ['Plaza Belgrano (Campo de las Carreras)', 'historico', -26.8373, -65.2171, 'Escenario de la Batalla de Tucumán del 24 de septiembre de 1812.'],
    ['Parque 9 de Julio', 'recreativo', -26.8270, -65.1861, 'Gran parque urbano de principios del siglo XX, con lago y paseos.'],
    ['Museo Casa del Obispo Colombres', 'cultural_museo', -26.8266, -65.1904, 'Dentro del Parque 9 de Julio; recuerda al pionero de la industria azucarera tucumana.'],
    ['Cristo Bendicente', 'religioso', -26.7969, -65.3603, 'Monumento en la cima del cerro San Javier con vista a la ciudad.'],
    ['Villa Nougués', 'natural_paisaje', -26.8499, -65.3804, 'Villa veraniega de comienzos del siglo XX en lo alto del cerro San Javier.'],
    ['Reserva Ecológica Horco Molle', 'natural_paisaje', -26.7930, -65.3164, 'Selva de yungas al pie del cerro San Javier, con senderos.'],
    ['Talleres Ferroviarios de Tafí Viejo', 'historico', -26.7369, -65.2539, 'Talleres de comienzos del siglo XX que impulsaron el crecimiento de Tafí Viejo.'],
    ['Museo Provincial de Bellas Artes Timoteo Navarro', 'cultural_museo', -26.8314, -65.2048, 'Museo de arte del centro, con obras de artistas tucumanos y argentinos.'],
    ['Museo Iramain', 'cultural_museo', -26.8323, -65.2004, 'Casa museo del escultor tucumano Juan Carlos Iramain.'],
    ['Plaza Urquiza', 'recreativo', -26.8193, -65.2027, 'Una de las plazas más grandes y arboladas de la ciudad.'],
  ];
  const LOCALIDAD = { 'Cristo Bendicente': 'San Javier', 'Villa Nougués': 'Villa Nougués', 'Reserva Ecológica Horco Molle': 'Yerba Buena', 'Talleres Ferroviarios de Tafí Viejo': 'Tafí Viejo' };
  const CATEGORIA = { historico: 'Histórico', religioso: 'Religioso', cultural_museo: 'Museo', recreativo: 'Recreativo', natural_paisaje: 'Naturaleza' };
  // Example alerts: fictitious, only to show how the Seguridad layer behaves.
  const ALERTAS = [
    ['Urgencia', 'urgencia', -26.8262, -65.2112, 'Ejemplo de alerta: corte de calle por un choque. Un administrador la aprobó antes de publicarse.'],
    ['Estafa', 'crimen', -26.8352, -65.2075, 'Ejemplo de alerta: aviso de un intento de estafa telefónica en la zona.'],
    ['Carterista', 'crimen', -26.8287, -65.1975, 'Ejemplo de alerta: robo de celular en una parada de colectivo.'],
  ];

  const mapEl = document.getElementById('tm-map');
  const sheet = document.getElementById('tm-sheet');
  const loadingEl = document.getElementById('tm-loading');
  const btnAll = document.getElementById('tm-all');
  const btnSec = document.getElementById('tm-sec');
  if (!mapEl) return;

  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const closeIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

  function showSheet(html) {
    sheet.innerHTML = html;
    sheet.classList.remove('is-new');
    void sheet.offsetWidth;
    sheet.classList.add('is-new');
    const x = sheet.querySelector('.tm-x');
    if (x) x.addEventListener('click', resetSheet);
  }
  let activePin = null;
  function resetSheet() {
    if (activePin) activePin.classList.remove('is-on');
    activePin = null;
    showSheet('<p class="tm-hint">Tocá un punto del mapa para ver el lugar.</p>');
  }

  function loadLeaflet() {
    return new Promise((resolve, reject) => {
      if (window.L) return resolve(window.L);
      const css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      css.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
      css.crossOrigin = '';
      document.head.appendChild(css);
      const s = document.createElement('script');
      s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      s.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
      s.crossOrigin = '';
      s.onload = () => resolve(window.L);
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function initMap(L) {
    loadingEl.remove();
    const center = [-26.8312, -65.2036];
    const map = L.map(mapEl, {
      center, zoom: 16, minZoom: 10, maxZoom: 18,
      scrollWheelZoom: false,
      maxBounds: [[-28.1, -66.3], [-26.0, -64.4]],
    });
    
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    const bounds = L.latLngBounds([]);
    LUGARES.forEach(([nombre, cat, lat, lng, desc]) => {
      bounds.extend([lat, lng]);
      const icon = L.divIcon({ className: '', html: '<div class="pin"></div>', iconSize: [22, 22], iconAnchor: [11, 11] });
      const m = L.marker([lat, lng], { icon, title: nombre, keyboard: true, alt: nombre }).addTo(map);
      m.on('click', () => {
        if (activePin) activePin.classList.remove('is-on');
        activePin = m.getElement().querySelector('.pin');
        activePin.classList.add('is-on');
        const loc = LOCALIDAD[nombre] || 'San Miguel de Tucumán';
        showSheet(
          `<button type="button" class="tm-x" aria-label="Cerrar ficha">${closeIcon}</button>` +
          `<h4>${esc(nombre)}</h4>` +
          `<div class="tm-meta"><span class="tm-chip">${CATEGORIA[cat]}</span><span>${esc(loc)}</span></div>` +
          `<p class="tm-desc">${esc(desc)}</p>`
        );
        map.panTo([lat, lng], { animate: true });
      });
    });

    const alertLayer = L.layerGroup();
    const alertIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4 2.5 20h19z M12 10v4.5 M12 17.2v.3"/></svg>';
    ALERTAS.forEach(([tipo, clase, lat, lng, desc]) => {
      const icon = L.divIcon({ className: '', html: `<div class="pin-alert pin-alert--${clase}">${alertIcon}</div>`, iconSize: [24, 24], iconAnchor: [12, 12] });
      L.marker([lat, lng], { icon, title: tipo, alt: 'Alerta de ejemplo: ' + tipo })
        .on('click', () => {
          if (activePin) activePin.classList.remove('is-on');
          activePin = null;
          showSheet(
            `<button type="button" class="tm-x" aria-label="Cerrar ficha">${closeIcon}</button>` +
            `<h4>${esc(tipo)}</h4>` +
            `<div class="tm-meta"><span class="tm-chip tm-chip--alert">Seguridad</span><span>Dato de ejemplo</span></div>` +
            `<p class="tm-desc">${esc(desc)}</p>`
          );
        })
        .addTo(alertLayer);
    });

    let wide = false;
    btnAll.addEventListener('click', () => {
      wide = !wide;
      if (wide) map.flyToBounds(bounds, { padding: [30, 30], duration: 1.1 });
      else map.flyTo(center, 16, { duration: 1.1 });
      btnAll.textContent = wide ? 'Ver el centro' : 'Ver alrededores';
    });

    btnSec.addEventListener('click', () => {
      const on = btnSec.getAttribute('aria-pressed') !== 'true';
      btnSec.setAttribute('aria-pressed', String(on));
      if (on) {
        alertLayer.addTo(map);
        if (!wide) map.flyTo([-26.8305, -65.2045], 15, { duration: .9 });
        showSheet(
          `<button type="button" class="tm-x" aria-label="Cerrar ficha">${closeIcon}</button>` +
          `<h4>Capa de Seguridad</h4>` +
          `<p class="tm-desc">En TucuMaps los vecinos envían reportes y un administrador los revisa antes de mostrarlos. Estas tres alertas son de ejemplo.</p>`
        );
      } else {
        map.removeLayer(alertLayer);
        resetSheet();
      }
    });
  }

  function failMap() {
    loadingEl.textContent = EN ? 'The map could not load. You can see it at tucu-maps2.vercel.app.' : 'No se pudo cargar el mapa. Podés verlo en tucu-maps2.vercel.app.';
  }

  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    loadLeaflet().then(initMap).catch(failMap);
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); start(); }
    }, { rootMargin: '600px 0px' });
    io.observe(mapEl);
  } else {
    start();
  }
})();
