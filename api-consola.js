/* Consola de la API de TucuMaps: manda pedidos reales a la API publicada.
   Si el navegador no deja (la API solo acepta pedidos desde su propio sitio) o la API está dormida
   (Render gratis tarda en despertar), muestra la respuesta real que se guardó el 9/12/2026. */
(() => {
  'use strict';
  const root = document.getElementById('api');
  if (!root) return;
  const API = 'https://tucumaps-api.onrender.com';
  // Pasar a true cuando la API de TucuMaps acepte pedidos desde el dominio del portfolio (CORS).
  // Mientras sea false no se intenta el pedido, para no llenar la consola de errores.
  const EN_VIVO = false;
  const EN = document.documentElement.lang === 'en';
  const T = EN
    ? { live: 'live', saved: 'saved response · 9 Dec 2026', sending: 'Sending…', why: 'The API only accepts requests from its own site (CORS), so this panel shows real responses saved on 9 Dec 2026. Use “Open ↗” to see each one live.', sleeping: 'The API was asleep (Render free tier takes a while to wake up), so this is a real response saved earlier.', trimmed: '(trimmed for this panel)' }
    : { live: 'en vivo', saved: 'respuesta guardada · 9/12/2026', sending: 'Enviando…', why: 'La API solo acepta pedidos desde su propio sitio (CORS), así que acá ves respuestas reales guardadas el 9/12/2026. Con «Abrir ↗» ves cada una en vivo.', sleeping: 'La API estaba dormida (Render gratis tarda en despertar), así que acá ves una respuesta real que guardé antes.', trimmed: '(recortado para este panel)' };

  const LA_MERCED = { id: 6, nombre: 'Basílica de Nuestra Señora de la Merced', categoria: 'religioso', descripcion: 'Belgrano nombró a la Virgen de la Merced Generala del Ejército después de la Batalla de Tucumán de 1812.', direccion: '24 de Septiembre y Las Heras', localidad: 'San Miguel de Tucumán', barrio: 'Centro', horarios: 'Lunes a viernes y domingos: 6:30 a 12:00 hs. y de 17:00 a 21:00 hs.\n\nSábados: 7:00 a 12:00 hs. y de 17:00 a 21:00 hs.', precio_entrada: 'Gratuita', imagen_url: 'https://commons.wikimedia.org/wiki/Special:FilePath/San_Miguel_de_Tucum%C3%A1n_-_Iglesia_La_Merced.JPG?width=1024', lat: -26.831337, lng: -65.201116 };
  const GUARDADAS = {
    '/api/salud': { status: 200, ms: 213, body: { ok: true } },
    '/api/lugares?categoria=religioso': { status: 200, ms: 240, body: [
      LA_MERCED,
      { id: 4, nombre: 'Catedral de San Miguel de Tucumán', categoria: 'religioso', descripcion: 'Catedral del siglo XIX ubicada frente a la Plaza Independencia.', direccion: '24 de Septiembre y Congreso', localidad: 'San Miguel de Tucumán', barrio: 'Centro', precio_entrada: 'Gratuita', lat: -26.831202, lng: -65.203357 },
      { id: 14, nombre: 'Cristo Bendicente', categoria: 'religioso', descripcion: 'Monumento en la cima del cerro San Javier, con vista panorámica a la ciudad.', direccion: 'Cerro San Javier', localidad: 'San Javier (Yerba Buena)', barrio: null, horarios: 'Abierto las 24hs.', precio_entrada: 'Gratuita', lat: -26.796875, lng: -65.360289 },
      { id: 5, nombre: 'Iglesia y Convento de San Francisco', categoria: 'religioso', descripcion: 'Uno de los templos más antiguos de la ciudad, frente a la Plaza Independencia.', direccion: '25 de Mayo 110', localidad: 'San Miguel de Tucumán', barrio: 'Centro', horarios: 'Lunes a domingo de 8:00 a 21:00', precio_entrada: 'Gratuita', lat: -26.82949, lng: -65.204456 },
    ], trimmed: true },
    '/api/lugares/1': { status: 200, ms: 248, body: { id: 1, nombre: 'Casa Histórica de la Independencia', categoria: 'historico', descripcion: 'Casa donde el Congreso de Tucumán declaró la Independencia el 9 de julio de 1816. Hoy es museo y Monumento Histórico Nacional.', direccion: 'Congreso 151', localidad: 'San Miguel de Tucumán', barrio: 'Centro', horarios: 'Martes a viernes: 9:00 a 13:00 hs y de 16:00 a 20:00 hs.\n\nSábados, domingos y feriados: 9:00 a 20:00 hs.\n\nLunes: Cerrado por mantenimiento.', precio_entrada: 'Gratuita', lat: -26.833132, lng: -65.203841, contenido_historico: 'La Casa de Tucumán, oficialmente denominada Casa Histórica de la Independencia, es una vivienda colonial ubicada en el centro de San Miguel de Tucumán. Su inmensa relevancia radica en que fue el escenario donde el Congreso de Tucumán proclamó la independencia de Argentina el 9 de julio de 1816… ', fuente: 'Texto propio basado en Wikipedia (https://es.wikipedia.org/wiki/Casa_de_Tucumán). Foto: Fulviusbsas, Wikimedia Commons, CC BY-SA 3.0.' }, trimmed: true },
    '/api/lugares?categoria=playa': { status: 400, ms: 205, body: { error: { codigo: 'DATOS_INVALIDOS', mensaje: 'Revisá los datos ingresados.', detalles: [{ campo: 'categoria', mensaje: 'La categoría no es válida' }] } } },
    '/api/lugares/9999': { status: 404, ms: 200, body: { error: { codigo: 'NO_ENCONTRADO', mensaje: 'No encontramos lo que buscás.' } } },
  };
  const TEXTO_ESTADO = { 200: 'OK', 400: 'Bad Request', 404: 'Not Found', 429: 'Too Many Requests', 500: 'Internal Server Error' };

  const urlEl = root.querySelector('#api-url');
  const link = root.querySelector('#api-open');
  const statusEl = root.querySelector('#api-status');
  const bodyEl = root.querySelector('#api-body-code');
  const noteEl = root.querySelector('#api-note');
  const sendBtn = root.querySelector('#api-send');
  const tabs = [...root.querySelectorAll('[data-path]')];
  let ruta = tabs[0].dataset.path;
  let pedido = 0;

  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  // Resaltado simple de JSON: claves, textos, números y literales
  function resaltar(obj) {
    const json = esc(JSON.stringify(obj, null, 2));
    return json.replace(/("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?)/g, (m, str, colon, lit, num) => {
      if (str) return colon ? `<span class="j-key">${str}</span>${colon}` : `<span class="j-str">${str}</span>`;
      if (lit) return `<span class="j-lit">${lit}</span>`;
      return `<span class="j-num">${num}</span>`;
    });
  }
  function mostrar({ status, ms, body, trimmed }, enVivo, motivo) {
    const clase = status >= 500 ? 'err' : status >= 400 ? 'warn' : 'ok';
    statusEl.innerHTML = `<span class="api-code api-code--${clase}">${status} ${TEXTO_ESTADO[status] || ''}</span><span>${ms} ms</span><span class="api-src${enVivo ? ' api-src--live' : ''}">${enVivo ? T.live : T.saved}</span>${trimmed && !enVivo ? `<span>${T.trimmed}</span>` : ''}`;
    bodyEl.innerHTML = resaltar(body);
    noteEl.textContent = enVivo ? '' : motivo;
    noteEl.hidden = enVivo;
  }
  function elegir(tab) {
    ruta = tab.dataset.path;
    tabs.forEach((t) => t.setAttribute('aria-pressed', String(t === tab)));
    urlEl.textContent = API + ruta;
    link.href = API + ruta;
    enviar();
  }
  async function enviar() {
    if (!EN_VIVO) { mostrar(GUARDADAS[ruta], false, T.why); return; }
    const mio = ++pedido;
    sendBtn.disabled = true;
    statusEl.innerHTML = `<span class="api-src">${T.sending}</span>`;
    const ctrl = new AbortController();
    const corte = setTimeout(() => ctrl.abort(), 6000);
    const t0 = performance.now();
    try {
      const r = await fetch(API + ruta, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
      const ms = Math.round(performance.now() - t0);
      const tipo = r.headers.get('content-type') || '';
      if (!tipo.includes('json')) throw new Error('dormida');
      const body = await r.json();
      if (mio === pedido) mostrar({ status: r.status, ms, body }, true);
    } catch (e) {
      if (mio === pedido) mostrar(GUARDADAS[ruta], false, e.name === 'AbortError' || e.message === 'dormida' ? T.sleeping : T.why);
    } finally {
      clearTimeout(corte);
      if (mio === pedido) sendBtn.disabled = false;
    }
  }
  tabs.forEach((t) => t.addEventListener('click', () => elegir(t)));
  sendBtn.addEventListener('click', enviar);

  // Muestra la primera respuesta guardada enseguida y prueba en vivo cuando el panel aparece
  mostrar(GUARDADAS[ruta], false, T.why);
  if (!EN_VIVO) { sendBtn.hidden = true; return; }
  const io = new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting)) { io.disconnect(); enviar(); }
  }, { rootMargin: '200px' });
  io.observe(root);
})();
