(() => {
  'use strict';
  const motion = document.documentElement.classList.contains('motion');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hero = document.querySelector('.hero');
  const terrain = hero && hero.querySelector('.terrain svg');
  const cross = hero && hero.querySelector('.crosshair');
  const label = cross && cross.querySelector('.ch-label');
  const progress = document.querySelector('.progress');
  const frags = [...document.querySelectorAll('.frag')];
  const contactTerrain = document.querySelector('.terrain-static');

  // Projection used to draw the province on the hero (see the SVG viewBox)
  const P = { lon0: -65.33, lat0: -27.036, k: 419, c: Math.cos(27.04 * Math.PI / 180), cx: 1150, cy: 500 };
  const toLatLng = (x, y) => [P.lat0 - (y - P.cy) / P.k, P.lon0 + (x - P.cx) / (P.k * P.c)];

  // Keep the province in view on narrow screens: slide the viewBox toward it
  function frameTerrain() {
    if (!terrain) return;
    const r = hero.getBoundingClientRect();
    const visW = Math.min(1600, 1000 * (r.width / r.height));
    const center = Math.max(visW / 2, Math.min(P.cx, 1600 - visW / 2));
    terrain.setAttribute('viewBox', `${(center - 800).toFixed(0)} 0 1600 1000`);
  }
  frameTerrain();
  addEventListener('resize', frameTerrain);
  const dms = (v, pos, neg) => {
    const a = Math.abs(v);
    const d = Math.floor(a);
    const m = Math.floor((a - d) * 60);
    const s = Math.round(((a - d) * 60 - m) * 60);
    return `${d}°${String(m).padStart(2, '0')}′${String(s).padStart(2, '0')}″ ${v < 0 ? neg : pos}`;
  };

  let mx = 0.5, my = 0.5, tx = 0.5, ty = 0.5, raf = 0;

  function frame() {
    raf = 0;
    // ease the parallax toward the pointer
    mx += (tx - mx) * 0.08;
    my += (ty - my) * 0.08;
    const y = window.scrollY;
    if (terrain && motion) {
      terrain.style.transform = `translate3d(${(0.5 - mx) * 24}px, ${(0.5 - my) * 18 + y * 0.18}px, 0) scale(1.06)`;
    }
    if (motion) {
      frags.forEach((f) => {
        const r = f.parentElement.getBoundingClientRect();
        f.style.transform = `translate3d(0, ${(r.top + r.height / 2 - innerHeight / 2) * -0.12}px, 0)`;
      });
      if (contactTerrain) {
        const r = contactTerrain.parentElement.getBoundingClientRect();
        contactTerrain.style.transform = `translate3d(0, ${(r.top) * -0.15}px, 0) scale(1.1)`;
      }
    }
    if (progress) {
      const max = document.documentElement.scrollHeight - innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    }
    if (motion && (Math.abs(tx - mx) > 0.001 || Math.abs(ty - my) > 0.001)) request();
  }
  const request = () => { if (!raf) raf = requestAnimationFrame(frame); };

  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);
  request();

  if (hero && finePointer) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      tx = px; ty = py;
      if (cross) {
        cross.style.setProperty('--x', `${e.clientX - r.left}px`);
        cross.style.setProperty('--y', `${e.clientY - r.top}px`);
        cross.classList.add('is-on');
        cross.classList.toggle('flip-x', px > 0.75);
        const pt = terrain.createSVGPoint();
        pt.x = e.clientX; pt.y = e.clientY;
        const sp = pt.matrixTransform(terrain.getScreenCTM().inverse());
        const [lat, lng] = toLatLng(sp.x, sp.y);
        label.textContent = `${dms(lat, 'N', 'S')} · ${dms(lng, 'E', 'O')}`;
      }
      request();
    });
    hero.addEventListener('pointerleave', () => {
      tx = 0.5; ty = 0.5;
      if (cross) cross.classList.remove('is-on');
      request();
    });
  }
})();

/* "Escribime": mailto alone does nothing when no mail app is set up,
   so every mailto link opens a small menu with options that always work. */
(() => {
  'use strict';
  const EN = document.documentElement.lang === 'en';
  const L = EN ? { gmail: 'Write from Gmail', outlook: 'Write from Outlook', app: 'Open my mail app', copy: 'Copy address', copied: 'Copied ✓' } : { gmail: 'Escribir desde Gmail', outlook: 'Escribir desde Outlook', app: 'Abrir mi app de correo', copy: 'Copiar dirección', copied: 'Copiada ✓' };
  const links = [...document.querySelectorAll('a[href^="mailto:"]')].filter((a) => !a.classList.contains('cvalue'));
  if (!links.length) return;
  const email = links[0].getAttribute('href').slice(7);
  const enc = encodeURIComponent(email);

  const menu = document.createElement('div');
  menu.className = 'mail-menu';
  menu.id = 'mail-menu';
  menu.setAttribute('role', 'menu');
  menu.hidden = true;
  menu.innerHTML = `
    <p class="mail-menu__addr">${email}</p>
    <a role="menuitem" href="https://mail.google.com/mail/?view=cm&fs=1&to=${enc}" target="_blank" rel="noopener">${L.gmail}</a>
    <a role="menuitem" href="https://outlook.live.com/mail/0/deeplink/compose?to=${enc}" target="_blank" rel="noopener">${L.outlook}</a>
    <a role="menuitem" href="mailto:${email}">${L.app}</a>
    <button role="menuitem" type="button" data-copy>${L.copy}</button>`;
  document.body.appendChild(menu);
  const items = () => [...menu.querySelectorAll('[role="menuitem"]')];
  const copyBtn = menu.querySelector('[data-copy]');
  let opener = null;

  function place() {
    const r = opener.getBoundingClientRect();
    const w = menu.offsetWidth;
    const h = menu.offsetHeight;
    let left = Math.min(Math.max(12, r.left), innerWidth - w - 12);
    let top = r.bottom + 8;
    if (top + h > innerHeight - 12) top = Math.max(12, r.top - h - 8);
    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
  }
  function open(a) {
    opener = a;
    menu.hidden = false;
    place();
    requestAnimationFrame(() => menu.classList.add('is-open'));
    links.forEach((l) => l.setAttribute('aria-expanded', String(l === a)));
    items()[0].focus({ preventScroll: true });
  }
  function close(refocus) {
    if (menu.hidden) return;
    menu.classList.remove('is-open');
    menu.hidden = true;
    links.forEach((l) => l.setAttribute('aria-expanded', 'false'));
    copyBtn.textContent = L.copy;
    if (refocus && opener) opener.focus({ preventScroll: true });
  }

  links.forEach((a) => {
    a.setAttribute('aria-haspopup', 'menu');
    a.setAttribute('aria-controls', 'mail-menu');
    a.setAttribute('aria-expanded', 'false');
    a.addEventListener('click', (e) => {
      e.preventDefault();
      if (!menu.hidden && opener === a) close(false); else open(a);
    });
  });

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(email);
      copyBtn.textContent = L.copied;
    } catch {
      copyBtn.textContent = email;
    }
    setTimeout(() => close(true), 1100);
  });
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) close(false); });
  menu.addEventListener('keydown', (e) => {
    const list = items();
    const i = list.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); list[(i + 1) % list.length].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); list[(i - 1 + list.length) % list.length].focus(); }
    if (e.key === 'Tab') close(false);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(true); });
  document.addEventListener('pointerdown', (e) => {
    if (!menu.hidden && !menu.contains(e.target) && !links.some((l) => l.contains(e.target))) close(false);
  });
  addEventListener('scroll', () => close(false), { passive: true });
  addEventListener('resize', () => close(false));
})();
