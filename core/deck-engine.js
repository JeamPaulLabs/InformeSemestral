// ============================================================
//  Motor de navegación compartido — Retail / Tradicional
//  Se carga ANTES de app_retail.js / app_tradicional.js.
//  Ese archivo declara el estado (current, animating, animated,
//  slides, map, NAV_LABELS) y llama a estas funciones desde
//  DOMContentLoaded, por lo que el orden de carga es seguro:
//  las funciones no se ejecutan hasta que el estado ya existe.
// ============================================================

/* ── SCALE (always fill screen) ─────────────────────────────── */
function scaleSlider() {
  const el = document.getElementById('scaler');
  const W = 1280, H = 720;
  const scaleX = window.innerWidth  / W;
  const scaleY = window.innerHeight / H;
  const s = Math.min(scaleX, scaleY);
  el.style.transform = `translate(-50%, -50%) scale(${s})`;
  el.classList.add('ready');

  // #nav está fixed al viewport real, no al lienzo escalado: en pantallas anchas
  // (scaleY es el factor limitante) el lienzo toca el borde inferior real y #nav
  // queda encima del contenido. Se mide su altura real y se convierte a px de
  // diseño (dividiendo por s) para que, tras escalar, la reserva vuelva a coincidir
  // exactamente con el alto real de #nav — válido en cualquier resolución.
  const nav = document.getElementById('nav');
  if (nav) {
    const navClearanceReal = (window.innerHeight - nav.getBoundingClientRect().top) + 24;
    document.documentElement.style.setProperty('--chrome-clearance', (navClearanceReal / s) + 'px');
  }

  // Mismo problema, ahora horizontal: #home-btn está fixed al viewport (no al
  // lienzo). En pantallas angostas (scaleX es el factor limitante) el borde
  // izquierdo del lienzo coincide con el borde real de la pantalla, y el botón
  // tapa el inicio del título del header. Se mide cuánto sobra entre el borde
  // real del botón y el borde real del lienzo, convertido a px de diseño.
  // #period-selector (si existe, ej. Televentas) es igual de fijo al viewport
  // real y vive en la misma esquina; se toma el borde derecho más ancho entre
  // los dos para que ninguno tape el título.
  const homeBtn = document.getElementById('home-btn');
  const periodSel = document.getElementById('period-selector');
  const scalerEl = document.getElementById('scaler');
  if (scalerEl && (homeBtn || periodSel)) {
    const scalerLeft = scalerEl.getBoundingClientRect().left;
    const homeRight = homeBtn ? homeBtn.getBoundingClientRect().right + 16 : 0;
    const periodRight = periodSel ? periodSel.getBoundingClientRect().right + 16 : 0;
    const homeClearanceReal = Math.max(0, homeRight - scalerLeft, periodRight - scalerLeft);
    document.documentElement.style.setProperty('--home-clearance', (homeClearanceReal / s) + 'px');
  }
}

/* ── DEEP LINK (?slide=N en la URL, para enlazar directo a un slide
   desde fuera del portal, ej. botones en un PowerPoint) ─────────── */
function initialSlideFromURL() {
  const n = parseInt(new URLSearchParams(location.search).get('slide'), 10);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

/* ── AUDIENCIA (?audiencia=xuma|vanti en la URL) ──────────────────
   Filtra qué slides se muestran según a quién va dirigido el informe,
   sin borrar ni duplicar contenido: cada <div class="slide"> puede
   llevar data-audience="ambos|xuma|vanti" (por defecto "ambos" si no
   se especifica). Sin el parámetro en la URL, se ve todo — así los
   3 decks que no usan esto (Retail/Tradicional/Innovación) no cambian
   de comportamiento. Debe llamarse DESPUÉS de construir `slides` y
   ANTES de buildNav(), y filtra NAV_LABELS en paralelo para que los
   índices sigan alineados con `slides`. */
function filterSlidesByAudience() {
  const audiencia = new URLSearchParams(location.search).get('audiencia');
  if (!audiencia) return;

  const kept = [];
  const keptLabels = [];
  slides.forEach((s, i) => {
    const tag = s.dataset.audience || 'ambos';
    if (tag === 'ambos' || tag === audiencia) {
      kept.push(s);
      if (typeof NAV_LABELS !== 'undefined') keptLabels.push(NAV_LABELS[i]);
    }
  });
  slides = kept;
  if (typeof NAV_LABELS !== 'undefined') {
    NAV_LABELS.length = 0;
    NAV_LABELS.push(...keptLabels);
  }
}

/* ── NAVIGATION ─────────────────────────────────────────────── */
function goTo(idx, immediate = false) {
  if (animating && !immediate) return;
  if (idx < 0 || idx >= slides.length) return;

  const oldSlide = slides[current];
  const newSlide = slides[idx];

  if (!immediate && oldSlide !== newSlide) {
    animating = true;
    oldSlide.classList.add('leaving');
    // Sin esto, oldSlide conserva el display:flex inline que le puso goTo() la
    // vez que fue newSlide — al quitarle solo las clases queda invisible
    // (opacity:0) pero sigue en el layout, tapando y capturando clics de la
    // slide que sí se ve. Bug real detectado en revisión de diseño.
    setTimeout(() => { oldSlide.classList.remove('active', 'leaving'); oldSlide.style.display = 'none'; }, 400);
  } else if (immediate) {
    slides.forEach(s => { s.classList.remove('active', 'entering', 'leaving'); s.style.display = 'none'; });
  }

  current = idx;
  newSlide.style.display = 'flex';
  newSlide.classList.add('active');
  if (!immediate) {
    newSlide.classList.add('entering');
    setTimeout(() => { newSlide.classList.remove('entering'); animating = false; }, 550);
  }

  updateNav();
  updateProgress();

  if (!animated.has(idx)) {
    animated.add(idx);
    setTimeout(() => triggerAnimations(idx), immediate ? 100 : 500);
  } else {
    triggerAnimations(idx);
  }

  // Handle Leaflet map resizing when entering the slide that holds #map-container.
  // Detectado por contenido, no por índice fijo, porque ese índice cambia según
  // cómo esté organizado cada deck. Televentas e Innovación no tienen mapa ni
  // definen initMap(), y los decks con mapa no siempre lo tienen visible al
  // entrar (puede estar detrás de una pestaña), por eso se busca en toda la slide.
  if (typeof initMap === 'function' && newSlide.querySelector('#map-container')) {
    initMap();
  }
}

function next() { if (current < slides.length - 1) goTo(current + 1); }
function prev() { if (current > 0) goTo(current - 1); }

function onKey(e) {
  // Si hay un lightbox abierto (galería de Evidencias en Televentas), Escape lo
  // cierra y las flechas no navegan slides. No-op en decks sin #lightbox-overlay.
  const lightboxOpen = document.getElementById('lightbox-overlay')?.style.display === 'flex';
  if (lightboxOpen) {
    if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
    return;
  }
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown'  || e.key === ' ') { e.preventDefault(); next(); }
  if (e.key === 'ArrowLeft'  || e.key === 'ArrowUp')   { e.preventDefault(); prev(); }
}

/* ── NAV BAR ─────────────────────────────────────────────────── */
function buildNav() {
  const nav = document.getElementById('nav');
  nav.innerHTML = '';
  slides.forEach((_, i) => {
    if (i > 0) { const d = document.createElement('div'); d.className = 'dot-sep'; nav.appendChild(d); }
    const b = document.createElement('button');
    b.textContent = NAV_LABELS[i];
    b.dataset.idx = i;
    b.addEventListener('click', () => goTo(i));
    nav.appendChild(b);
  });
}

function updateNav() {
  document.querySelectorAll('#nav button').forEach(b => {
    b.classList.toggle('active', +b.dataset.idx === current);
  });
  document.getElementById('counter').textContent = `${current + 1} / ${slides.length}`;
}

function updateProgress() {
  const pct = ((current) / (slides.length - 1)) * 100;
  document.getElementById('progress').style.width = pct + '%';
}

/* ── ANIMATIONS (bars, trends) ──────────────────────────────── */
function triggerAnimations(idx) {
  const slide = slides[idx];
  slide.querySelectorAll('[data-w]').forEach(el => {
    el.style.width = el.dataset.w;
  });
  slide.querySelectorAll('[data-h]').forEach(el => {
    el.style.height = el.dataset.h;
  });
}

/* ── TABS (paneles tipo "strategy-tabs", ej. Estrategia 2S) ──── */
function deckTab(name) {
  document.querySelectorAll('.strategy-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
  document.querySelectorAll('.strategy-pane').forEach(p => p.classList.remove('active'));
  const pane = document.getElementById('pane-' + name);
  if (pane) pane.classList.add('active');
}

/* ── HELPERS ────────────────────────────────────────────────── */
function fmt(n)  { return n == null ? '—' : n.toLocaleString('es-CO'); }
function fmtPct(n) { return n == null ? '—' : n.toFixed(1).replace('.', ',') + ' %'; }
function badge(txt, type) { return `<span class="badge badge-${type}">${txt}</span>`; }
