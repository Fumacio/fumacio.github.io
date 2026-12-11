# Portfolio · Pablo Ignacio Flores

Sitio estático publicado en https://fumacio.github.io/ (español) y https://fumacio.github.io/en/ (inglés).

- HTML, CSS y JavaScript sin dependencias de compilación. Leaflet se carga desde unpkg solo cuando aparece el mapa.
- `en/index.html` se genera desde `index.html` con `python build-en.py`. Después de cambiar un texto en español, correrlo de nuevo.
- El CV en español es `assets/cv-pablo-flores.pdf`: para actualizarlo, reemplazar ese archivo. El CV en inglés sale de `cv/cv-en.html` impreso a PDF (A4, sin encabezados) y se copia a `assets/`.
- Para probarlo local: `python -m http.server 5173` y abrir http://localhost:5173/.
