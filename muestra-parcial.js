/* Muestra interactiva del sistema de gestión comercial (parcial de Programación IV).
   Reproduce en el navegador parte del flujo real: tablero, nueva venta, productos y roles.
   No guarda nada: todo vive en memoria mientras la página está abierta. */
(() => {
  'use strict';
  const root = document.getElementById('pv');
  if (!root) return;
  const view = document.getElementById('pv-view');
  const toastEl = document.getElementById('pv-toast');
  const lowBadge = document.getElementById('pv-low');
  const userEl = document.getElementById('pv-user');

  const USUARIOS = {
    admin: { nombre: 'Laura Méndez', rol: 'admin', email: 'laura@ferreteria.test' },
    vendedor: { nombre: 'Pablo Ruiz', rol: 'vendedor', email: 'pablo@ferreteria.test' },
  };

  // Parte del catálogo real del proyecto: [código, descripción, precio, stock mínimo, existencia]
  const productos = [
    ['HE-001', 'Martillo carpintero 500 g', 12500, 5, 34],
    ['HE-002', 'Destornillador plano 6 mm', 3800, 10, 58],
    ['HE-004', 'Pinza universal 8"', 9800, 5, 21],
    ['HE-006', 'Cinta métrica 5 m', 6500, 8, 40],
    ['EL-001', 'Cinta aisladora 20 m', 1900, 20, 12],
    ['EL-002', 'Lámpara LED 12 W', 3200, 15, 64],
    ['EL-006', 'Zapatilla 5 tomas', 11200, 5, 17],
    ['PL-001', 'Cinta de teflón', 900, 30, 85],
    ['PL-003', 'Codo PVC 1/2"', 650, 40, 25],
    ['PI-001', 'Látex interior 4 L', 28900, 4, 3],
    ['PI-003', 'Rodillo 22 cm', 6200, 6, 19],
    ['TO-001', 'Tornillo autoperforante x100', 3500, 10, 46],
  ].map(([codigo, descripcion, precio, minimo, stock]) => ({ codigo, descripcion, precio, minimo, stock }));

  const est = {
    rol: 'admin',
    vista: 'inicio',
    hoy: { cantidad: 7, importe: 186400 },
    mes: { cantidad: 142, importe: 4215300 },
    deuda: { importe: 412800, clientes: 4 },
    diario: [118, 142, 96, 165, 131, 88, 0, 152, 177, 124, 139, 161, 109, 186.4], // miles de pesos, el último es hoy
    nroFactura: 1288,
    venta: { lineas: [], forma: 'Efectivo' },
  };

  const moneda = (n) => '$ ' + n.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const nroFactura = (n) => `0001-${String(n).padStart(8, '0')}`;
  const bajoMinimo = () => productos.filter((p) => p.stock < p.minimo);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fecha = new Intl.DateTimeFormat('es-AR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Argentina/Tucuman' }).format(new Date());

  let toastT;
  function toast(msg, tipo = 'ok') {
    toastEl.textContent = msg;
    toastEl.dataset.tipo = tipo;
    toastEl.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('is-on'), 2800);
  }

  /* ---------- Vistas ---------- */
  function vistaInicio() {
    const u = USUARIOS[est.rol];
    const low = bajoMinimo();
    const max = Math.max(...est.diario);
    const bars = est.diario.map((v, i) => {
      const h = Math.max(2, (v / max) * 100);
      const hoy = i === est.diario.length - 1;
      return `<span class="pv-bar${hoy ? ' pv-bar--hoy' : ''}" style="--h:${h.toFixed(1)}%" title="${hoy ? 'Hoy' : `Hace ${est.diario.length - 1 - i} días`}: ${moneda(v * 1000)}"></span>`;
    }).join('');
    return `
      <div class="pv-head"><div><h3>Hola, ${esc(u.nombre.split(' ')[0])}</h3><p>${fecha}</p></div>
        <button type="button" class="pv-btn pv-btn--pri" data-view="venta">+ Nueva venta</button></div>
      <div class="pv-kpis">
        <div class="pv-kpi"><span>Ventas de hoy</span><strong>${moneda(est.hoy.importe)}</strong><small>${est.hoy.cantidad} facturas</small></div>
        <div class="pv-kpi"><span>Ventas del mes</span><strong>${moneda(est.mes.importe)}</strong><small>${est.mes.cantidad} facturas · ticket promedio ${moneda(Math.round(est.mes.importe / est.mes.cantidad))}</small></div>
        <div class="pv-kpi"><span>Deuda en cuentas corrientes</span><strong>${moneda(est.deuda.importe)}</strong><small>${est.deuda.clientes} clientes con saldo</small></div>
        <button type="button" class="pv-kpi pv-kpi--link${low.length ? ' pv-kpi--alerta' : ''}" data-view="productos" data-filtro="bajo"><span>Productos bajo el mínimo</span><strong>${low.length}</strong><small>para reponer</small></button>
      </div>
      <div class="pv-grid">
        <div class="pv-card"><h4>Ventas de los últimos 14 días</h4><div class="pv-chart" role="img" aria-label="Gráfico de barras de ventas diarias; hoy ${moneda(est.hoy.importe)}">${bars}</div></div>
        <div class="pv-card"><h4>Para reponer</h4>${low.length ? `<ul class="pv-list">${low.map((p) => `<li><span>${esc(p.descripcion)}</span><b>${p.stock} / ${p.minimo}</b></li>`).join('')}</ul>` : '<p class="pv-empty">Nada para reponer.</p>'}</div>
      </div>`;
  }

  function vistaVenta() {
    const v = est.venta;
    const total = v.lineas.reduce((s, l) => s + l.p.precio * l.cant, 0);
    return `
      <div class="pv-head"><div><h3>Nueva venta</h3><p>Factura ${nroFactura(est.nroFactura + 1)}</p></div></div>
      <div class="pv-search">
        <label class="pv-sr" for="pv-q">Buscar producto</label>
        <input id="pv-q" type="text" autocomplete="off" placeholder="Buscar producto por código o descripción" role="combobox" aria-expanded="false" aria-controls="pv-sug" aria-autocomplete="list">
        <label class="pv-sr" for="pv-cant">Cantidad</label>
        <input id="pv-cant" type="number" min="1" value="1" inputmode="numeric">
        <ul id="pv-sug" class="pv-sug" role="listbox" hidden></ul>
      </div>
      <div class="pv-table-wrap"><table class="pv-table">
        <thead><tr><th>Código</th><th>Producto</th><th class="r">Cant.</th><th class="r">Subtotal</th><th><span class="pv-sr">Quitar</span></th></tr></thead>
        <tbody>${v.lineas.length ? v.lineas.map((l, i) => `<tr><td class="mono">${l.p.codigo}</td><td>${esc(l.p.descripcion)}</td><td class="r">${l.cant}</td><td class="r">${moneda(l.p.precio * l.cant)}</td><td class="r"><button type="button" class="pv-x" data-quitar="${i}" aria-label="Quitar ${esc(l.p.descripcion)}">×</button></td></tr>`).join('') : '<tr><td colspan="5" class="pv-empty">Buscá un producto y apretá Enter para agregarlo.</td></tr>'}</tbody>
      </table></div>
      <div class="pv-pay">
        <label>Forma de pago
          <select id="pv-forma">${['Efectivo', 'Débito', 'Crédito', 'Cuenta corriente'].map((f) => `<option${f === v.forma ? ' selected' : ''}>${f}</option>`).join('')}</select>
        </label>
        <p class="pv-total">Total <strong>${moneda(total)}</strong></p>
        <button type="button" class="pv-btn pv-btn--pri" id="pv-confirmar"${v.lineas.length ? '' : ' disabled'}>Confirmar venta</button>
      </div>`;
  }

  function vistaProductos(filtro) {
    const admin = est.rol === 'admin';
    const lista = filtro === 'bajo' ? bajoMinimo() : productos;
    return `
      <div class="pv-head"><div><h3>Productos</h3><p>${filtro === 'bajo' ? 'Bajo el stock mínimo' : `${productos.length} productos en la muestra`}</p></div>
        ${filtro === 'bajo' ? '<button type="button" class="pv-btn" data-view="productos">Ver todos</button>' : ''}</div>
      <div class="pv-table-wrap"><table class="pv-table">
        <thead><tr><th>Código</th><th>Descripción</th><th class="r">Precio</th><th class="r">Existencia</th>${admin ? '<th><span class="pv-sr">Acciones</span></th>' : ''}</tr></thead>
        <tbody>${lista.map((p) => `<tr><td class="mono">${p.codigo}</td><td>${esc(p.descripcion)}</td><td class="r">${moneda(p.precio)}</td><td class="r">${p.stock}${p.stock < p.minimo ? ' <span class="pv-tag">Bajo mínimo</span>' : ''}</td>${admin ? `<td class="r"><button type="button" class="pv-btn pv-btn--sm" data-ingreso="${p.codigo}">Ingreso +10</button></td>` : ''}</tr>`).join('')}</tbody>
      </table></div>
      ${admin ? '' : '<p class="pv-note">Como vendedor podés consultar, pero solo el administrador carga stock o edita productos.</p>'}`;
  }

  function vistaUsuarios() {
    return `
      <div class="pv-head"><div><h3>Usuarios</h3><p>Solo el administrador ve esta pantalla</p></div></div>
      <div class="pv-table-wrap"><table class="pv-table">
        <thead><tr><th>Nombre</th><th>Email</th><th>Rol</th><th>Estado</th></tr></thead>
        <tbody>${Object.values(USUARIOS).map((u) => `<tr><td>${u.nombre}</td><td class="mono">${u.email}</td><td>${u.rol === 'admin' ? 'Administrador' : 'Vendedor'}</td><td><span class="pv-tag pv-tag--ok">Activo</span></td></tr>`).join('')}</tbody>
      </table></div>`;
  }

  /* ---------- Render ---------- */
  function render(vista = est.vista, filtro) {
    if (vista === 'usuarios' && est.rol !== 'admin') vista = 'inicio';
    est.vista = vista;
    view.innerHTML = vista === 'venta' ? vistaVenta() : vista === 'productos' ? vistaProductos(filtro) : vista === 'usuarios' ? vistaUsuarios() : vistaInicio();
    root.querySelectorAll('.pv-nav [data-view], .pv-new').forEach((b) => {
      b.toggleAttribute('aria-current', b.dataset.view === vista);
      if (b.dataset.view === vista) b.setAttribute('aria-current', 'page');
    });
    root.querySelectorAll('[data-admin]').forEach((b) => { b.hidden = est.rol !== 'admin'; });
    const low = bajoMinimo().length;
    lowBadge.textContent = low || '';
    lowBadge.hidden = !low;
    const u = USUARIOS[est.rol];
    userEl.textContent = `${u.nombre} · ${u.rol === 'admin' ? 'Administrador' : 'Vendedor'}`;
    if (vista === 'venta') wireVenta();
  }

  function agregar(p, cant) {
    const linea = est.venta.lineas.find((l) => l.p === p);
    const total = (linea ? linea.cant : 0) + cant;
    if (total > p.stock) { toast(`No alcanza la existencia de ${p.descripcion} (quedan ${p.stock}).`, 'error'); return false; }
    if (linea) linea.cant = total; else est.venta.lineas.push({ p, cant });
    return true;
  }

  function wireVenta() {
    const q = document.getElementById('pv-q');
    const cant = document.getElementById('pv-cant');
    const sug = document.getElementById('pv-sug');
    let opciones = [];
    let activa = 0;
    const pintar = () => {
      sug.innerHTML = opciones.map((p, i) => `<li role="option" id="pv-op-${i}" data-i="${i}" aria-selected="${i === activa}"><span class="mono">${p.codigo}</span> ${esc(p.descripcion)}<b>${moneda(p.precio)}</b></li>`).join('');
      sug.hidden = !opciones.length;
      q.setAttribute('aria-expanded', String(!!opciones.length));
      if (opciones.length) q.setAttribute('aria-activedescendant', `pv-op-${activa}`); else q.removeAttribute('aria-activedescendant');
    };
    const elegir = (p) => {
      if (!p) return;
      if (agregar(p, Math.max(1, parseInt(cant.value, 10) || 1))) {
        render('venta');
        document.getElementById('pv-q').focus({ preventScroll: true });
      }
    };
    q.addEventListener('input', () => {
      const t = q.value.trim().toLowerCase();
      opciones = t ? productos.filter((p) => p.codigo.toLowerCase().includes(t) || p.descripcion.toLowerCase().includes(t)).slice(0, 5) : [];
      activa = 0;
      pintar();
    });
    q.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' && opciones.length) { e.preventDefault(); activa = (activa + 1) % opciones.length; pintar(); }
      if (e.key === 'ArrowUp' && opciones.length) { e.preventDefault(); activa = (activa - 1 + opciones.length) % opciones.length; pintar(); }
      if (e.key === 'Enter') { e.preventDefault(); elegir(opciones[activa]); }
      if (e.key === 'Escape') { opciones = []; pintar(); }
    });
    sug.addEventListener('pointerdown', (e) => {
      const li = e.target.closest('li');
      if (li) { e.preventDefault(); elegir(opciones[+li.dataset.i]); }
    });
    document.getElementById('pv-forma').addEventListener('change', (e) => { est.venta.forma = e.target.value; });
    document.getElementById('pv-confirmar').addEventListener('click', confirmar);
  }

  function confirmar() {
    const v = est.venta;
    if (!v.lineas.length) return;
    const total = v.lineas.reduce((s, l) => s + l.p.precio * l.cant, 0);
    v.lineas.forEach((l) => { l.p.stock -= l.cant; });
    est.nroFactura += 1;
    est.hoy.cantidad += 1; est.hoy.importe += total;
    est.mes.cantidad += 1; est.mes.importe += total;
    if (v.forma === 'Cuenta corriente') est.deuda.importe += total;
    est.diario[est.diario.length - 1] = est.hoy.importe / 1000;
    toast(`Factura ${nroFactura(est.nroFactura)} por ${moneda(total)} (${v.forma}). Se descontó el stock.`);
    est.venta = { lineas: [], forma: 'Efectivo' };
    render('inicio');
  }

  root.addEventListener('click', (e) => {
    const nav = e.target.closest('[data-view]');
    if (nav) { render(nav.dataset.view, nav.dataset.filtro); return; }
    const rol = e.target.closest('[data-rol]');
    if (rol) {
      est.rol = rol.dataset.rol;
      root.querySelectorAll('[data-rol]').forEach((b) => b.setAttribute('aria-pressed', String(b === rol)));
      toast(`Entraste como ${est.rol === 'admin' ? 'Administrador' : 'Vendedor'} (demo).`);
      render();
      return;
    }
    const ing = e.target.closest('[data-ingreso]');
    if (ing && est.rol === 'admin') {
      const p = productos.find((x) => x.codigo === ing.dataset.ingreso);
      p.stock += 10;
      toast(`Ingreso de 10 unidades de ${p.descripcion}.`);
      render('productos');
      return;
    }
    const quitar = e.target.closest('[data-quitar]');
    if (quitar) { est.venta.lineas.splice(+quitar.dataset.quitar, 1); render('venta'); }
  });

  render('inicio');
})();
