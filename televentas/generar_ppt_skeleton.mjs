#!/usr/bin/env node
/**
 * ════════════════════════════════════════════════════════════════════
 *  GENERADOR PPT SKELETON UNIFICADO — Televentas · Tradicional · Retail
 * ════════════════════════════════════════════════════════════════════
 *
 *  Técnica: para cada slide se toma un screenshot del "esqueleto" visual
 *  (todo el texto oculto, íconos y fondos visibles) que se usa como imagen
 *  de fondo, y encima se reinsertan todos los textos como cajas de texto
 *  nativas de PowerPoint, 100 % editables.
 *
 *  Mejoras sobre generar_ppt_v6_skeleton.mjs:
 *   - Capturas en alta definición (deviceScaleFactor 3 → 3840×2160 px).
 *   - Extracción por "runs" de formato: cada tramo de texto conserva su
 *     color, negrita y tamaño reales aunque conviva con otros estilos en
 *     la misma celda o párrafo (badges, <strong>, spans coloreados…).
 *   - Un solo módulo para los tres decks.
 *
 *  Uso:   node generar_ppt_skeleton.mjs                  → los 3 decks
 *         node generar_ppt_skeleton.mjs televentas       → solo uno
 *         node generar_ppt_skeleton.mjs tradicional retail
 *
 *  Vive en televentas/ para reutilizar sus node_modules (playwright,
 *  pptxgenjs). Salidas: <deck>/ppt_slides/sk_*.png + <deck>/*.pptx
 */
import { chromium } from 'playwright';
import PptxGenJS from 'pptxgenjs';
import http from 'http'; import fs from 'fs'; import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DASH_DIR = path.resolve(__dirname, '..');
const PPT_W = 13.333, PPT_H = 7.5, SX = PPT_W / 1280, SY = PPT_H / 720;
const HIDPI = 3;               // deviceScaleFactor de las capturas
const FONT = 'Raleway';

/* ── Configuración de decks ─────────────────────────────────────────
   slides: [num, etiqueta, tabs|null]; cada tab = [sufijo, jsParaActivarla] */
const DECKS = {
  televentas: {
    dir: 'televentas',
    out: 'INFORME_TELEVENTAS.pptx',
    slides: [
      [0,'Portada',null],[1,'Cap. 1',null],
      [2,'Ventas',[['Vanti',"vtasTab('vanti')"],['Xuma',"vtasTab('xuma')"]]],
      [3,'Bases',[['CP+VOL',"basesTab('cpvol')"],['Rueda SBS',"basesTab('rsbs')"],['Billetera',"basesTab('billetera')"]]],[4,'Campanas',null],[5,'Autogestion',null],
      [6,'D. Bienvenida',null],[7,'D. Stock',null],[8,'D. Masiva',null],
      [9,'D. Satisfechos',null],[10,'D. Microseguro',null],[11,'D. Cancelaciones',null],
      [12,'D. Seguro SBS',null],[13,'D. Billetera',null],
      [14,'Asesores',null],
      [15,'Iniciativas',null],[16,'Evidencias',null],[17,'Evidencias Ago-Oct',null],[18,'Capacitaciones',null],
      [19,'Monitoreo',null],
      [20,'Estrategia',[['Iniciativas',"estrategiaTab('ini')"],['Cronograma',"estrategiaTab('cron')"],['KPIs',"estrategiaTab('kpi')"]]],
    ],
  },
  tradicional: {
    dir: 'tradicional',
    out: 'INFORME_TRADICIONAL.pptx',
    slides: [[0,'Formacion',null],[1,'Cobertura_CP',null],[2,'Cobertura_RS',null],[3,'Ventas_CP',null],[4,'Ventas_RS',null]],
  },
  retail: {
    dir: 'retail',
    out: 'INFORME_RETAIL.pptx',
    slides: [[0,'Formacion',null],[1,'Cobertura',null],[2,'Ventas_CP',null],[3,'Ventas_RS',null]],
  },
  innovacion: {
    dir: 'innovacion',
    out: 'INFORME_INNOVACION.pptx',
    slides: [
      [0,'Portada',null],[1,'Resumen 1S',null],[2,'Estado Portafolio',null],
      [3,'Como Vamos',null],[4,'Linea de Tiempo',null],[5,'Detalle Proyectos',null],
      [6,'Trabajo Conjunto',null],[7,'Plan 2S',null],[8,'Cierre',null],
    ],
  },
};

/* ── Utilidades ─────────────────────────────────────────────────── */
function parseColor(s, fb = '120180') {
  if (!s) return fb;
  const m = s.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/);
  if (m) {
    if (m[4] !== undefined && parseFloat(m[4]) === 0) return fb; // transparente
    return `${(+m[1]).toString(16).padStart(2,'0')}${(+m[2]).toString(16).padStart(2,'0')}${(+m[3]).toString(16).padStart(2,'0')}`;
  }
  const m2 = s.match(/#([0-9a-fA-F]{6})/);
  if (m2) return m2[1];
  return fb;
}

function startServer(dir, port = 0) {
  return new Promise(r => {
    const s = http.createServer((req, res) => {
      const pn = decodeURIComponent(req.url.split('?')[0]);
      let fp = path.join(dir, pn);
      if (!path.extname(fp)) fp = path.join(fp, 'index.html');
      const types = {'.html':'text/html;charset=utf-8','.css':'text/css','.js':'application/javascript','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json'};
      fs.readFile(fp, (e, d) => {
        if (e) { res.writeHead(404); return res.end('Not found'); }
        res.writeHead(200, {'Content-Type': types[path.extname(fp)] || 'application/octet-stream'});
        res.end(d);
      });
    });
    s.listen(port, () => r(s));
  });
}

/* ── Extracción de texto con runs de formato (corre en el navegador) ── */
async function extractText(page) {
  return page.evaluate(() => {
    const scaler = document.getElementById('scaler'); if (!scaler) return [];
    const active = document.querySelector('#scaler .slide.active') || scaler;
    const results = [], seen = new Set();
    const skipTags = new Set(['SVG','PATH','RECT','CIRCLE','LINE','POLYLINE','POLYGON','USE','DEFS','CLIPPATH','MASK','STYLE','SCRIPT']);

    const vp = el => { const r = el.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height}; };
    const mapAlign = (a, st) => {
      if (st.display === 'flex' && st.justifyContent === 'center') return 'center';
      return a === 'right' ? 'right' : a === 'center' ? 'center' : 'left';
    };
    const isBold = st => st.fontWeight === 'bold' || parseInt(st.fontWeight) >= 600;
    const isIcon = el => el.closest('.lucide-ico') || el.classList.contains('lucide-ico') || el.classList.contains('ico') || el.closest('svg');
    const isPill = el => el.classList && (el.classList.contains('badge') || el.classList.contains('pend'));
    const hidden = st => st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity) === 0;

    /* Construye los runs de formato de un elemento: recorre sus nodos de
       texto conservando el estilo computado del ancestro inline más cercano.
       directOnly=true: solo los nodos de texto directos (para contenedores
       con hijos de bloque, cuyos hijos se procesan por separado). */
    /* Además de los runs, acumula la unión de los rects reales de los nodos
       de texto (via Range) — esa es la posición EXACTA del texto, excluyendo
       íconos y decoraciones que comparten el mismo contenedor. */
    function buildRuns(el, baseStyle, directOnly) {
      const runs = [];
      let tx1 = Infinity, ty1 = Infinity, tx2 = -Infinity, ty2 = -Infinity;
      function pushRun(node, st) {
        const text = node.textContent;
        if (!text) return;
        const norm = text.replace(/\s+/g, ' ');
        if (!norm.trim()) {
          // conservar separadores entre palabras de runs contiguos
          if (runs.length && !runs[runs.length-1].text.endsWith(' ')) runs[runs.length-1].text += ' ';
          return;
        }
        try {
          const range = document.createRange();
          range.selectNodeContents(node);
          const r = range.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) {
            tx1 = Math.min(tx1, r.left); ty1 = Math.min(ty1, r.top);
            tx2 = Math.max(tx2, r.right); ty2 = Math.max(ty2, r.bottom);
          }
        } catch (e) { /* nodos raros: se ignora el rect, no el texto */ }
        const last = runs[runs.length - 1];
        const sig = st.color + '|' + isBold(st) + '|' + st.fontSize;
        if (last && last.sig === sig) { last.text += norm; return; }
        runs.push({ text: norm, sig, color: st.color, bold: isBold(st), fontSize: parseFloat(st.fontSize) || 10 });
      }
      function walk(node, st) {
        if (node.nodeType === 3) { pushRun(node, st); return; }
        if (node.nodeType !== 1) return;
        if (skipTags.has(node.tagName.toUpperCase()) || isIcon(node)) return;
        // Los badges/píldoras tienen fondo propio en el skeleton; se extraen aparte
        if (node !== el && isPill(node)) return;
        const cst = window.getComputedStyle(node);
        if (hidden(cst)) return;
        for (const c of node.childNodes) walk(c, cst);
      }
      for (const c of el.childNodes) {
        if (directOnly && c.nodeType === 1) continue;
        walk(c, baseStyle);
      }
      // recorte de espacios en los extremos
      if (runs.length) {
        runs[0].text = runs[0].text.replace(/^\s+/, '');
        runs[runs.length-1].text = runs[runs.length-1].text.replace(/\s+$/, '');
      }
      const textRect = tx2 > tx1 ? { x: tx1, y: ty1, w: tx2 - tx1, h: ty2 - ty1 } : null;
      return { runs: runs.filter(r => r.text.length > 0), textRect };
    }

    function pushResult(el, style, built, isCell) {
      // Texto en escritura vertical (etiquetas decorativas de eje): no se
      // extrae como caja — se conserva tal cual en la imagen de fondo.
      if ((style.writingMode || '').startsWith('vertical')) return;
      const { runs, textRect } = built;
      const joined = runs.map(r => r.text).join('');
      const trimmed = (joined || '').trim();
      if (!trimmed) return;
      // Textos de 1 carácter son válidos si son alfanuméricos o símbolo con
      // significado (números de ranking, valores de un dígito, %, *) — solo
      // se descarta puntuación decorativa suelta.
      if (trimmed.length === 1 && /[·•—–\-|:;,.]/.test(trimmed)) return;
      const ep = vp(el); if (ep.w < 3 || ep.h < 3) return;
      /* Usamos la unión exacta de los rects de texto (textRect) tanto para
         celdas como para el resto de elementos: así el texto cae exactamente
         en las coordenadas donde el navegador lo pintó, sin que el padding
         de celdas angostas o los contenedores flex desplacen los valores. */
      const p = textRect || ep;
      const key = `${p.x.toFixed(0)},${p.y.toFixed(0)},${joined}`;
      if (seen.has(key)) return; seen.add(key);
      const pill = isPill(el);
      results.push({
        runs: runs.map(({text, color, bold, fontSize}) => ({text, color, bold, fontSize})),
        text: joined,
        x: p.x, y: p.y, w: p.w, h: p.h,
        ex: ep.x, ey: ep.y, ew: ep.w, eh: ep.h,
        exactBox: !!textRect,
        exactV: (isCell && !!textRect),
        fontSize: parseFloat(style.fontSize) || 10,
        color: style.color,
        bold: isBold(style),
        textAlign: pill ? 'center' : mapAlign(style.textAlign || 'left', style),
        lineHeight: parseFloat(style.lineHeight) || null,
        padL: parseFloat(style.paddingLeft) || 0,
        padR: parseFloat(style.paddingRight) || 0,
        padT: parseFloat(style.paddingTop) || 0,
        padB: parseFloat(style.paddingBottom) || 0,
        isCell,
      });
    }

    // 1) Celdas de tabla: un bloque por celda, con runs internos (excepto badges que van aparte)
    active.querySelectorAll('td,th').forEach(cell => {
      const style = window.getComputedStyle(cell);
      if (hidden(style)) return;
      pushResult(cell, style, buildRuns(cell, style, false), true);
    });

    // 2) Resto de elementos (incluyendo badges/píldoras dentro de celdas)
    active.querySelectorAll('*').forEach(el => {
      if (skipTags.has(el.tagName.toUpperCase()) || isIcon(el)) return;
      if (el.closest('td,th') && !isPill(el)) return;
      const style = window.getComputedStyle(el);
      if (hidden(style)) return;
      const isFlexOrGrid = (style.display.includes('flex') || style.display.includes('grid')) &&
        Array.from(el.children).some(c => !skipTags.has(c.tagName.toUpperCase()) && !isIcon(c));
      const hasBlockChildren = isFlexOrGrid ||
        el.querySelector('div, p, table, tr, td, th, ul, ol, li, h1, h2, h3, h4, h5, h6, section, article, nav, header, footer, button') !== null;
      pushResult(el, style, buildRuns(el, style, hasBlockChildren), false);
    });

    return results;
  });
}

/* ── Genera un deck completo ────────────────────────────────────── */
async function buildDeck(page, port, deckKey) {
  const deck = DECKS[deckKey];
  const OUT_DIR = path.join(DASH_DIR, deck.dir, 'ppt_slides');
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const pptx = new PptxGenJS();
  pptx.defineLayout({ name: 'CUSTOM', width: PPT_W, height: PPT_H });
  pptx.layout = 'CUSTOM';
  console.log(`\n══ Deck: ${deckKey} ══`);

  for (const [num, label, tabs] of deck.slides) {
    try {
      const fileUrl = pathToFileURL(path.join(DASH_DIR, deck.dir, 'index.html')).href + `?slide=${num}`;
      await page.goto(fileUrl, { waitUntil: 'load', timeout: 30000 });
      await page.addStyleTag({ content: '*, *::before, *::after { animation: none !important; transition: none !important; }' });
      await page.evaluate(() => {
        const s = document.getElementById('scaler');
        if (s) { s.style.position = 'relative'; s.style.transform = 'scale(1)'; s.style.top = '0'; s.style.left = '0'; s.style.opacity = '1'; }
        document.body.style.margin = '0'; document.body.style.overflow = 'hidden';
        ['prev-btn','next-btn','home-btn','nav','counter','progress'].forEach(id => { const el = document.getElementById(id); if (el) el.style.display = 'none'; });
        // Forzar barras CSS al ancho final sin depender de timers/transiciones
        document.querySelectorAll('.bar-fill[data-w]').forEach(b => { b.style.width = b.dataset.w; });
      });
      await page.waitForTimeout(250);

      const variants = tabs || [null];
      for (const variant of variants) {
        const slideLabel = label + (variant ? ' ' + variant[0] : '');
        if (variant) {
          await page.evaluate(variant[1]);
          await page.evaluate(() => {
            document.querySelectorAll('.bar-fill[data-w]').forEach(b => { b.style.width = b.dataset.w; });
          });
          await page.waitForTimeout(150);
        }

        const textData = await extractText(page);

        // Dedup por contención sobre las cajas reales de texto (los runs
        // inline quedan contenidos en el rect de texto de su contenedor):
        textData.sort((a, b) => b.text.length - a.text.length);
        const filtered = [], regions = [];
        for (const t of textData) {
          let contained = false;
          for (const [ux, uy, uw, uh] of regions) {
            if (t.x >= ux - 1 && t.y >= uy - 1 && t.x + t.w <= ux + uw + 1 && t.y + t.h <= uy + uh + 1) { contained = true; break; }
          }
          if (!contained) { filtered.push(t); regions.push([t.x, t.y, t.w, t.h]); }
        }

        // ── Screenshot SKELETON en alta definición (texto oculto) ──
        await page.evaluate(() => {
          window._c = [];
          document.querySelectorAll('svg,.lucide-ico').forEach(el => window._c.push({ el, color: getComputedStyle(el).color }));
          document.querySelectorAll('*').forEach(el => {
            if (el.closest('svg') || el.classList.contains('lucide-ico')) return;
            // texto vertical decorativo: se queda visible en el fondo (no se extrae como caja)
            if ((getComputedStyle(el).writingMode || '').startsWith('vertical')) return;
            el.style.setProperty('color', 'transparent', 'important');
          });
          window._c.forEach(({ el, color }) => el.style.setProperty('color', color, 'important'));
        });
        await page.waitForTimeout(100);
        const ssPath = path.join(OUT_DIR, `sk_${String(num).padStart(2,'0')}_${variant ? variant[0] : 'main'}.png`);
        await page.screenshot({ path: ssPath });
        await page.evaluate(() => { document.querySelectorAll('*').forEach(el => el.style.removeProperty('color')); });

        // ── Slide PPT: fondo skeleton + cajas de texto con runs ──
        const slide = pptx.addSlide();
        if (fs.existsSync(ssPath)) slide.addImage({ path: ssPath, x: 0, y: 0, w: PPT_W, h: PPT_H });

        for (const t of filtered) {
          if (t.w < 3 || t.h < 3) continue;
          const margin = t.exactBox ? 0
            : [t.padT * 0.75, t.padR * 0.75, t.padB * 0.75, t.padL * 0.75];
          const runs = (t.runs && t.runs.length ? t.runs : [{ text: t.text, color: t.color, bold: t.bold, fontSize: t.fontSize }])
            .map(r => ({
              text: r.text,
              options: {
                bold: r.bold,
                color: parseColor(r.color, parseColor(t.color)),
                fontSize: Math.min((r.fontSize || t.fontSize) * 0.75, 48),
                fontFace: FONT,
              },
            }));
          // Distinguimos bloques de una sola línea vs. párrafos multilínea:
          // los de una línea se anclan por su alineación horizontal y se centran
          // verticalmente respecto al rect original para que nunca bajen ni se
          // salgan de su celda o píldora de fondo.
          const isSingleLine = t.h <= t.fontSize * 1.85;
          const rawW = t.w * SX;
          const padW = isSingleLine ? Math.max(rawW * 0.18 + 0.04, 0.25 - rawW, 0.02) : rawW * 0.06 + 0.02;
          const finalW = Math.max(rawW + padW, 0.25);
          const actualExtraW = finalW - rawW;
          const xAdj = t.textAlign === 'right' ? t.x * SX - actualExtraW
                     : t.textAlign === 'center' ? t.x * SX - actualExtraW / 2
                     : t.x * SX;
          const rawH = t.h * SY;
          const finalH = Math.max(rawH * 1.08, 0.14);
          const yAdj = (t.isCell || isSingleLine) ? t.y * SY - (finalH - rawH) / 2 : t.y * SY;
          slide.addText(runs, {
            x: Math.max(xAdj, 0), y: Math.max(yAdj, 0),
            w: finalW,
            h: finalH,
            align: t.textAlign,
            margin, valign: (t.isCell || isSingleLine) ? 'middle' : 'top',
            wrap: !isSingleLine,
            paraSpaceAfter: 0, paraSpaceBefore: 0,
          });
        }
        console.log(`  ${num} ${slideLabel.padEnd(25)} -> ${filtered.length} bloques`);
      }
    } catch (err) { console.error(`  ${num} ${label}: ERROR ${err.message}`); }
  }

  let outPath = path.join(DASH_DIR, deck.dir, deck.out);
  try {
    await pptx.writeFile({ fileName: outPath });
  } catch (e) {
    if (e.code === 'EBUSY') {
      // el .pptx está abierto en PowerPoint: se guarda con sufijo _nuevo
      outPath = outPath.replace(/\.pptx$/i, '_nuevo.pptx');
      console.warn(`  AVISO: el archivo original está abierto en PowerPoint; guardando como ${path.basename(outPath)}`);
      await pptx.writeFile({ fileName: outPath });
    } else throw e;
  }
  console.log(`  PPT: ${outPath} (${pptx.slides.length} slides)`);
}

/* ── Main ───────────────────────────────────────────────────────── */
async function main() {
  const args = process.argv.slice(2).map(a => a.toLowerCase()).filter(a => DECKS[a]);
  const keys = args.length ? args : Object.keys(DECKS);

  console.log(`Modo file://  ·  HiDPI x${HIDPI}  ·  decks: ${keys.join(', ')}`);
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: HIDPI });
  const page = await ctx.newPage();

  for (const k of keys) await buildDeck(page, 0, k);

  await browser.close();
}
main().catch(e => { console.error(e); process.exit(1); });
