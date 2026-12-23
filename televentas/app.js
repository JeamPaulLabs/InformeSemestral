// ============================================================
//  INFORME CANAL TELEVENTAS 2026 – app.js
//  Todos los datos (DATA, ASESORES, CAMPANAS, ESTRATEGIA_INICIATIVAS,
//  EVIDENCIAS, etc.) viven en data_televentas.js, cargado antes que
//  este archivo — mismo patrón que Retail/Tradicional. Este archivo
//  solo arma el HTML de cada slide a partir de esos datos.
// ============================================================

/* ── NAV BAR ─────────────────────────────────────────────────── */
const NAV_LABELS = [
  'Portada', 'Cap. 1', 'Ventas', 'Bases', 'Campañas', 'Autogestión',
  'D. Bienvenida', 'D. Stock', 'D. Masiva', 'D. Satisfechos', 'D. Microseguro', 'D. Cancelaciones',
  'D. Seguro SBS', 'D. Billetera', 'Asesores', 'Iniciativas', 'Evidencias', 'Evid. Ago-Oct', 'Capacitaciones', 'Monitoreo',
  'Cap. 2', 'Contactab.', 'Telefonía', 'Proyección', 'Estrategia', 'Cierre'
];

/* ── STATE ──────────────────────────────────────────────────── */
let current = 0;
let animating = false;
const animated = new Set();
let slides = [];

/* ── INIT ───────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  slides = Array.from(document.querySelectorAll('.slide'));
  filterSlidesByAudience();
  buildNav();
  scaleSlider();
  window.addEventListener('resize', scaleSlider);
  goTo(initialSlideFromURL(), true);
  document.addEventListener('keydown', onKey);
  document.getElementById('prev-btn').addEventListener('click', prev);
  document.getElementById('next-btn').addEventListener('click', next);
});

/* ── MOTOR DE NAVEGACIÓN ────────────────────────────────────────
   scaleSlider, goTo, next, prev, onKey, buildNav, updateNav,
   updateProgress, triggerAnimations, deckTab, fmt, fmtPct, badge
   viven en ../core/deck-engine.js (compartido con Retail/Tradicional).
   onKey del core ya contempla el lightbox de Evidencias (chequea
   #lightbox-overlay de forma genérica, no-op si no existe).
──────────────────────────────────────────────────────────────── */

function pctBadge(pct) {
  if (pct == null) return badge('pend.', 'y');
  const cls = pct >= 100 ? 'g' : pct >= 85 ? 'y' : 'r';
  return badge(fmtPct(pct), cls);
}

/* ── RENDER FUNCTIONS ───────────────────────────────────────── */

// Called from HTML once DOM ready
window.renderSlides = function () {
  renderVentas();
  renderBases();
  renderCampanas();
  renderAutogestion();
  renderDetalleBienvenida();
  renderDetalleStock();
  renderDetalleVoluntarios();
  renderDetalleSatisfechos();
  renderDetalleMicroseguro();
  renderDetalleCancelaciones();
  renderDetalleRuedaSBS();
  renderDetalleBilletera();
  renderAsesores();
  renderIniciativas();
  renderEvidencias();
  renderEvidencias2();
  renderCapacitaciones();
  renderMonitoreo();
  renderContactab();
  renderTelefonia();
  renderProyeccion();
  renderEstrategia();
};

/* Slide: Ventas (resultados ene-oct) */
function renderVentas() {
  const el = document.getElementById('ventas-body');
  if (!el) return;

  const meses = DATA.mesesEneOct;
  const asesores = DATA.asesoresEneOct;
  const cp = DATA.ventasCPEneOct;
  const vol = DATA.ventasVOLEneOct;
  // Rueda Seguro SBS + Billetera Protegida (DATA.ventasOtrosEneOct) se reportan aparte, NO
  // sumadas a "gen": esas 2 campañas ya tienen su propio embudo en Consolidado de Bases
  // (pestañas Rueda SBS / Billetera) y su meta (metaVantiEneOct/metaXumaEneOct) nunca las
  // incluyó — sumarlas aquí inflaba el cumplimiento y descuadraba el total contra Consolidado
  // de Bases (22.712 vs 22.392). "gen" = CP + VOL únicamente, igual que Consolidado de Bases.
  const gen = meses.map((_, i) => cp[i] + vol[i]);

  const totalCP = cp.reduce((a, b) => a + b, 0);
  const totalVOL = vol.reduce((a, b) => a + b, 0);
  const totalGen = gen.reduce((a, b) => a + b, 0);

  const totalMetaVantiCP = DATA.metaVantiCPEneOct.reduce((a, b) => a + b, 0);
  const totalMetaVantiVOL = DATA.metaVantiVOLEneOct.reduce((a, b) => a + b, 0);
  const totalMetaVanti = DATA.metaVantiEneOct.reduce((a, b) => a + b, 0);

  const totalMetaXumaCP = DATA.metaXumaCPEneOct.reduce((a, b) => a + b, 0);
  const totalMetaXumaVOL = DATA.metaXumaVOLEneOct.reduce((a, b) => a + b, 0);
  const totalMetaXuma = DATA.metaXumaEneOct.reduce((a, b) => a + b, 0);

  const asesoresValidos = asesores.filter(v => v != null);
  const promAsesores = Math.round(asesoresValidos.reduce((a, b) => a + b, 0) / asesoresValidos.length);

  // Jul-Oct no tiene meta oficial (METAS ENERO A JUNIO.xlsx no cubre el 2S) — se muestra
  // "s/d" en vez de repetir el valor de junio como si fuera un objetivo real. Los totales
  // de meta de arriba (totalMetaVantiCP, etc.) ya solo suman ene-jun porque null se trata
  // como 0 en el reduce. Para que el Cumplimiento del total compare manzanas con manzanas,
  // la venta también se limita a los meses que sí tienen meta (ene-jun).
  const metaCell = v => v == null ? '<span style="color:var(--gray3)">s/d</span>' : fmt(Math.round(v));
  const cumplCell = (venta, meta) => meta == null ? '<span style="color:var(--gray3)">s/d</span>' : pctBadge(Math.round(venta / meta * 100));
  const sumConMeta = (arr, metaArr) => arr.reduce((a, b, i) => metaArr[i] != null ? a + b : a, 0);
  const cpConMetaVanti = sumConMeta(cp, DATA.metaVantiCPEneOct);
  const volConMetaVanti = sumConMeta(vol, DATA.metaVantiVOLEneOct);
  const genConMetaVanti = sumConMeta(gen, DATA.metaVantiEneOct);
  const cpConMetaXuma = sumConMeta(cp, DATA.metaXumaCPEneOct);
  const volConMetaXuma = sumConMeta(vol, DATA.metaXumaVOLEneOct);
  const genConMetaXuma = sumConMeta(gen, DATA.metaXumaEneOct);

  el.innerHTML = `
    <div class="kpi-grid" style="gap:10px; margin-bottom:4px">
      <div class="kpi-card" style="padding:6px 16px; border-left-color:var(--teal)">
        <div class="kpi-label" style="font-size:.62rem">Pólizas acumuladas · Ene–Oct</div>
        <div class="kpi-val" style="font-size:1.55rem; color:var(--teal)">${fmt(totalGen)}</div>
        <div class="kpi-sub" style="font-size:.54rem">Ene–Oct acumulado oficial (ALTA TRANSACCIONAL) · CP+VOL (sin Rueda SBS/Billetera, ver Consolidado de Bases)</div>
      </div>
      <div class="kpi-card" style="padding:6px 16px">
        <div class="kpi-label" style="font-size:.62rem">Cuota Protegida (Ene–Oct)</div>
        <div class="kpi-val" style="font-size:1.35rem; color:var(--teal)">${fmt(totalCP)}</div>
        <div class="kpi-sub" style="font-size:.54rem">${Math.round(totalCP / totalGen * 100)} % del portafolio total</div>
      </div>
      <div class="kpi-card" style="padding:6px 16px">
        <div class="kpi-label" style="font-size:.62rem">Combo Vida (Ene–Oct)</div>
        <div class="kpi-val" style="font-size:1.35rem; color:var(--blue)">${fmt(totalVOL)}</div>
        <div class="kpi-sub" style="font-size:.54rem">${Math.round(totalVOL / totalGen * 100)} % del portafolio total</div>
      </div>
    </div>

    <div class="panel" style="padding:5px 14px">
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:2px">
        <h3 style="margin:0; border:none; padding:0; font-size:.76rem">${icon('bar-chart-3')} Pólizas vendidas vs. meta (Ene–Oct 2026)</h3>
        <div class="vtas-tabs" style="display:flex; gap:6px">
          <button class="vtas-tab active" data-tab="vanti" onclick="vtasTab('vanti')" style="padding:3px 10px; font-size:.64rem">Vanti</button>
          <button class="vtas-tab" data-tab="xuma" onclick="vtasTab('xuma')" style="padding:3px 10px; font-size:.64rem">Xuma</button>
        </div>
      </div>

      <div class="vtas-pane" id="vtas-pane-vanti">
        <div class="tbl-wrap" style="margin-top:0">
          <table class="tbl-compact" style="font-size:.6rem">
            <thead>
              <tr>
                <th rowspan="2" style="vertical-align:bottom; padding:2px 6px">Mes</th>
                <th rowspan="2" class="r" style="vertical-align:bottom; padding:2px 6px">Asesores</th>
                <th colspan="3" style="text-align:center; border-left:2px solid var(--gray2); padding:2px 6px">Cuota Protegida (CP)</th>
                <th colspan="3" style="text-align:center; border-left:2px solid var(--gray2); padding:2px 6px">Combo Vida (VOL)</th>
                <th colspan="3" style="text-align:center; border-left:2px solid var(--gray2); padding:2px 6px">General</th>
              </tr>
              <tr>
                <th class="r" style="border-left:2px solid var(--gray2); padding:2px 6px">Venta</th><th class="r" style="padding:2px 6px">Meta</th><th class="r" style="padding:2px 6px">Cumplimiento</th>
                <th class="r" style="border-left:2px solid var(--gray2); padding:2px 6px">Venta</th><th class="r" style="padding:2px 6px">Meta</th><th class="r" style="padding:2px 6px">Cumplimiento</th>
                <th class="r" style="border-left:2px solid var(--gray2); padding:2px 6px">Venta</th><th class="r" style="padding:2px 6px">Meta</th><th class="r" style="padding:2px 6px">Cumplimiento</th>
              </tr>
            </thead>
            <tbody>
              ${meses.map((m, i) => `
                <tr>
                  <td style="padding:1.5px 6px"><strong>${m}${i === 9 ? '*' : ''}</strong></td>
                  <td class="r" style="padding:1.5px 6px">${asesores[i] != null ? asesores[i] : 'pend.'}</td>
                  <td class="r" style="border-left:2px solid var(--gray2); padding:1.5px 6px">${fmt(cp[i])}</td>
                  <td class="r" style="padding:1.5px 6px">${metaCell(DATA.metaVantiCPEneOct[i])}</td>
                  <td class="r" style="padding:1.5px 6px">${cumplCell(cp[i], DATA.metaVantiCPEneOct[i])}</td>
                  <td class="r" style="border-left:2px solid var(--gray2); padding:1.5px 6px">${fmt(vol[i])}</td>
                  <td class="r" style="padding:1.5px 6px">${metaCell(DATA.metaVantiVOLEneOct[i])}</td>
                  <td class="r" style="padding:1.5px 6px">${cumplCell(vol[i], DATA.metaVantiVOLEneOct[i])}</td>
                  <td class="r" style="border-left:2px solid var(--gray2); padding:1.5px 6px">${fmt(gen[i])}</td>
                  <td class="r" style="padding:1.5px 6px">${metaCell(DATA.metaVantiEneOct[i])}</td>
                  <td class="r" style="padding:1.5px 6px">${cumplCell(gen[i], DATA.metaVantiEneOct[i])}</td>
                </tr>`).join('')}
              <tr class="total">
                <td style="padding:2px 6px">Total Ene–Oct</td>
                <td class="r" style="padding:2px 6px">${promAsesores}</td>
                <td class="r" style="border-left:2px solid var(--gray2); padding:2px 6px">${fmt(totalCP)}</td>
                <td class="r" style="padding:2px 6px">${fmt(Math.round(totalMetaVantiCP))}</td>
                <td class="r" style="padding:2px 6px">${pctBadge(Math.round(cpConMetaVanti / totalMetaVantiCP * 100))}</td>
                <td class="r" style="border-left:2px solid var(--gray2); padding:2px 6px">${fmt(totalVOL)}</td>
                <td class="r" style="padding:2px 6px">${fmt(Math.round(totalMetaVantiVOL))}</td>
                <td class="r" style="padding:2px 6px">${pctBadge(Math.round(volConMetaVanti / totalMetaVantiVOL * 100))}</td>
                <td class="r" style="border-left:2px solid var(--gray2); padding:2px 6px">${fmt(totalGen)}</td>
                <td class="r" style="padding:2px 6px">${fmt(Math.round(totalMetaVanti))}</td>
                <td class="r" style="padding:2px 6px">${pctBadge(Math.round(genConMetaVanti / totalMetaVanti * 100))}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="vtas-pane" id="vtas-pane-xuma">
        <div class="tbl-wrap" style="margin-top:0">
          <table class="tbl-compact" style="font-size:.6rem">
            <thead>
              <tr>
                <th rowspan="2" style="vertical-align:bottom; padding:2px 6px">Mes</th>
                <th rowspan="2" class="r" style="vertical-align:bottom; padding:2px 6px">Asesores</th>
                <th colspan="3" style="text-align:center; border-left:2px solid var(--gray2); padding:2px 6px">Cuota Protegida (CP)</th>
                <th colspan="3" style="text-align:center; border-left:2px solid var(--gray2); padding:2px 6px">Combo Vida (VOL)</th>
                <th colspan="3" style="text-align:center; border-left:2px solid var(--gray2); padding:2px 6px">General</th>
              </tr>
              <tr>
                <th class="r" style="border-left:2px solid var(--gray2); padding:2px 6px">Venta</th><th class="r" style="padding:2px 6px">Meta</th><th class="r" style="padding:2px 6px">Cumplimiento</th>
                <th class="r" style="border-left:2px solid var(--gray2); padding:2px 6px">Venta</th><th class="r" style="padding:2px 6px">Meta</th><th class="r" style="padding:2px 6px">Cumplimiento</th>
                <th class="r" style="border-left:2px solid var(--gray2); padding:2px 6px">Venta</th><th class="r" style="padding:2px 6px">Meta</th><th class="r" style="padding:2px 6px">Cumplimiento</th>
              </tr>
            </thead>
            <tbody>
              ${meses.map((m, i) => `
                <tr>
                  <td style="padding:1.5px 6px"><strong>${m}${i === 9 ? '*' : ''}</strong></td>
                  <td class="r" style="padding:1.5px 6px">${asesores[i] != null ? asesores[i] : 'pend.'}</td>
                  <td class="r" style="border-left:2px solid var(--gray2); padding:1.5px 6px">${fmt(cp[i])}</td>
                  <td class="r" style="padding:1.5px 6px">${metaCell(DATA.metaXumaCPEneOct[i])}</td>
                  <td class="r" style="padding:1.5px 6px">${cumplCell(cp[i], DATA.metaXumaCPEneOct[i])}</td>
                  <td class="r" style="border-left:2px solid var(--gray2); padding:1.5px 6px">${fmt(vol[i])}</td>
                  <td class="r" style="padding:1.5px 6px">${metaCell(DATA.metaXumaVOLEneOct[i])}</td>
                  <td class="r" style="padding:1.5px 6px">${cumplCell(vol[i], DATA.metaXumaVOLEneOct[i])}</td>
                  <td class="r" style="border-left:2px solid var(--gray2); padding:1.5px 6px">${fmt(gen[i])}</td>
                  <td class="r" style="padding:1.5px 6px">${metaCell(DATA.metaXumaEneOct[i])}</td>
                  <td class="r" style="padding:1.5px 6px">${cumplCell(gen[i], DATA.metaXumaEneOct[i])}</td>
                </tr>`).join('')}
              <tr class="total">
                <td style="padding:2px 6px">Total Ene–Oct</td>
                <td class="r" style="padding:2px 6px">${promAsesores}</td>
                <td class="r" style="border-left:2px solid var(--gray2); padding:2px 6px">${fmt(totalCP)}</td>
                <td class="r" style="padding:2px 6px">${fmt(totalMetaXumaCP)}</td>
                <td class="r" style="padding:2px 6px">${pctBadge(Math.round(cpConMetaXuma / totalMetaXumaCP * 100))}</td>
                <td class="r" style="border-left:2px solid var(--gray2); padding:2px 6px">${fmt(totalVOL)}</td>
                <td class="r" style="padding:2px 6px">${fmt(totalMetaXumaVOL)}</td>
                <td class="r" style="padding:2px 6px">${pctBadge(Math.round(volConMetaXuma / totalMetaXumaVOL * 100))}</td>
                <td class="r" style="border-left:2px solid var(--gray2); padding:2px 6px">${fmt(totalGen)}</td>
                <td class="r" style="padding:2px 6px">${fmt(totalMetaXuma)}</td>
                <td class="r" style="padding:2px 6px">${pctBadge(Math.round(genConMetaXuma / totalMetaXuma * 100))}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div id="vtas-chart-area" style="margin-top:4px"></div>
    </div>`;

  vtasTab('vanti');
}

/* Gráfica de línea SVG mejorada — 10 meses Ene–Oct */
function svgLineChart(values, color, labelFmt, labels = DATA.mesesEneOct) {
  const W = 520, H = 76, padL = 16, padR = 16, padT = 16, padB = 14;
  const min = Math.min(...values), max = Math.max(...values);
  const range = (max - min) || 1;
  const stepX = (W - padL - padR) / (values.length - 1);
  const yFor = v => H - padB - ((v - min) / range) * (H - padT - padB);
  const points = values.map((v, i) => [padL + i * stepX, yFor(v)]);
  const path = points.map((p, i) => (i === 0 ? 'M' : 'L') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  const areaPath = 'M' + points[0][0].toFixed(1) + ',' + (H - padB).toFixed(1) + ' ' + path + ' L' + points[points.length - 1][0].toFixed(1) + ',' + (H - padB).toFixed(1) + ' Z';
  const dots = points.map((p, i) => `
    <circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3" fill="${color}" />
    <text x="${p[0].toFixed(1)}" y="${(p[1] - 6).toFixed(1)}" font-size="8.5" fill="${color}" text-anchor="middle" font-weight="800">${labelFmt(values[i])}</text>
    <text x="${p[0].toFixed(1)}" y="${H - 2}" font-size="8" fill="var(--gray3)" text-anchor="middle" font-weight="600">${labels[i]}</text>`).join('');
  return `<svg width="100%" height="${H}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" style="display:block">
    <defs>
      <linearGradient id="grad-${color.replace(/\W/g, '')}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${color}" stop-opacity=".2"/>
        <stop offset="100%" stop-color="${color}" stop-opacity=".02"/>
      </linearGradient>
    </defs>
    <path d="${areaPath}" fill="url(#grad-${color.replace(/\W/g, '')})" />
    <path d="${path}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" />
    ${dots}
  </svg>`;
}

function vtasRenderChart(tab) {
  const area = document.getElementById('vtas-chart-area');
  if (!area) return;

  const metaCP = tab === 'vanti' ? DATA.metaVantiCPEneOct : DATA.metaXumaCPEneOct;
  const metaVOL = tab === 'vanti' ? DATA.metaVantiVOLEneOct : DATA.metaXumaVOLEneOct;
  const cp = DATA.ventasCPEneOct;
  const vol = DATA.ventasVOLEneOct;
  const totalCP = cp.reduce((a, b) => a + b, 0);
  const totalVOL = vol.reduce((a, b) => a + b, 0);
  const totalMetaCP = metaCP.reduce((a, b) => a + b, 0);
  const totalMetaVOL = metaVOL.reduce((a, b) => a + b, 0);
  // Cumplimiento comparado solo contra los meses que sí tienen meta definida (jul-oct de
  // Xuma no tiene meta — ver nota en data_televentas.js) para no comparar 10 meses de venta
  // real contra 6 meses de meta.
  const cpConMeta = cp.reduce((a, b, i) => metaCP[i] != null ? a + b : a, 0);
  const volConMeta = vol.reduce((a, b, i) => metaVOL[i] != null ? a + b : a, 0);
  const cumplCP = Math.round(cpConMeta / totalMetaCP * 100);
  const cumplVOL = Math.round(volConMeta / totalMetaVOL * 100);
  const totalVentas = totalCP + totalVOL;
  const totalMetaGen = totalMetaCP + totalMetaVOL;
  const cumplGen = Math.round((cpConMeta + volConMeta) / totalMetaGen * 100);

  area.innerHTML = `
    <div class="two-col" style="gap:10px">
      <div class="panel" style="padding:4px 12px">
        <h3 style="margin-bottom:0; padding-bottom:1px; font-size:.7rem"><span style="display:inline-block; width:8px; height:8px; border-radius:2px; background:var(--teal); margin-right:5px"></span>Crecimiento Cuota Protegida (Ene–Oct)</h3>
        ${svgLineChart(cp, 'var(--teal)', v => fmt(v))}
      </div>
      <div class="panel" style="padding:4px 12px">
        <h3 style="margin-bottom:0; padding-bottom:1px; font-size:.7rem"><span style="display:inline-block; width:8px; height:8px; border-radius:2px; background:var(--blue); margin-right:5px"></span>Crecimiento Combo Vida (Ene–Oct)</h3>
        ${svgLineChart(vol, 'var(--blue)', v => fmt(v))}
      </div>
    </div>
    <div class="alert alert-info" style="margin-top:4px; padding:5px 14px">
      <span class="ico">${icon(tab === 'vanti' ? 'trophy' : 'trending-up')}</span>
      <span style="font-size:.68rem"><strong>${tab === 'vanti' ? 'Vanti' : 'Xuma'}:</strong>${tab === 'vanti'
      ? ` Meta superada al <strong>${cumplGen} %</strong> — <strong>${fmt(totalVentas)} pólizas</strong> acumuladas vs ${fmt(Math.round(totalMetaGen))} de presupuesto oficial 2026. CP ${fmt(totalCP)} (${cumplCP} %) · VOL ${fmt(totalVOL)} (${cumplVOL} %).`
      : ` Cumplimiento del <strong>${cumplGen} %</strong> sobre meta ene-jun (única definida) — <strong>${fmt(totalVentas)} pólizas</strong> acumuladas ene-oct (CP ${fmt(totalCP)} · VOL ${fmt(totalVOL)}). *Meta Xuma jul-oct: sin definir.`}</span>
    </div>`;
}

function vtasTab(name) {
  document.querySelectorAll('#ventas-body .vtas-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
  document.querySelectorAll('#ventas-body .vtas-pane').forEach(p => p.classList.remove('active'));
  document.getElementById(`vtas-pane-${name}`).classList.add('active');
  vtasRenderChart(name);
}

/* Construye el bloque de 2 columnas (tabla mensual + embudo) reutilizado por las 3 pestañas
   de Consolidado de Bases. opts: { mesesAll, registrosAll, rechazadosAll, aptosAll,
   gestionadosAll, contactadosAll, ventasAll, opDesde (índice desde el cual la fila se pinta
   como "operativo", -1 si no aplica), pctDiluido (array bool, opcional), notaTabla,
   notaOportunidad, ventasNota, totalLabel }. */
function buildFunnelHTML(o) {
  const { mesesAll, registrosAll, rechazadosAll, aptosAll, gestionadosAll, contactadosAll, ventasAll } = o;
  // pctRechazoAll: usa el override si viene (p.ej. julio en cpvol, calculado solo sobre las
  // campañas evaluadas, no sobre el total de recibidos — ver nota en basesRenderPane).
  const pctRechazoAll = o.pctRechazoAll || registrosAll.map((r, i) => r > 0 ? rechazadosAll[i] / r * 100 : null);
  const totalRec = registrosAll.reduce((a, b) => a + b, 0);
  const totalRech = rechazadosAll.reduce((a, b) => a + b, 0);
  const totalApt = aptosAll.reduce((a, b) => a + b, 0);
  const totalGest = gestionadosAll.reduce((a, b) => a + b, 0);
  const totalCont = contactadosAll.reduce((a, b) => a + b, 0);
  const totalLiq = ventasAll.reduce((a, b) => a + b, 0);
  const pctRechProm = Math.round(totalRech / totalRec * 100);
  const pctDiluido = o.pctDiluido || mesesAll.map(() => false);
  const opDesde = o.opDesde != null ? o.opDesde : -1;
  // ventasAsterisco: marca meses donde la venta del acumulado difiere de lo que muestra el
  // PBI operativo (p.ej. Billetera agosto: acumulado 0 vs PBI 22) — sin esto, un 0 en la tabla
  // se ve como un error en vez de una cifra real pero distinta a la que el equipo esperaba ver.
  const ventasAsterisco = o.ventasAsterisco || mesesAll.map(() => false);

  const funnel = [
    { label: 'Registros recibidos', val: totalRec, pct: null, nota: o.notaRecibidos || 'Base Vanti' },
    { label: 'Aptos para gestión', val: totalApt, pct: Math.round(totalApt / totalRec * 100), nota: 'Tras depuración' },
    { label: 'Gestionados', val: totalGest, pct: Math.round(totalGest / totalApt * 100), nota: 'Registros marcados' },
    { label: 'Contactados', val: totalCont, pct: Math.round(totalCont / totalGest * 100), nota: 'Contacto efectivo' },
    { label: 'Ventas', val: totalLiq, pct: Math.round(totalLiq / totalCont * 100), nota: o.notaVentas || 'Ventas' },
  ];

  return `
    <div style="height:100%; display:flex; flex-direction:column; min-height:0">
    <div class="kpi-grid" style="gap:10px; flex-shrink:0; margin-bottom:5px">
      <div class="kpi-card" style="padding:4px 12px">
        <div class="kpi-label">Registros recibidos (${o.rango})</div>
        <div class="kpi-val">${fmt(totalRec)}</div>
        <div class="kpi-sub">${o.fuenteCorta}</div>
      </div>
      <div class="kpi-card warn" style="padding:4px 12px">
        <div class="kpi-label">Rechazo promedio</div>
        <div class="kpi-val">${pctRechProm} %</div>
        <div class="kpi-sub">Solo ${100 - pctRechProm} % apto para gestión</div>
      </div>
      <div class="kpi-card green" style="padding:4px 12px">
        <div class="kpi-label">Aptos (gestionables)</div>
        <div class="kpi-val">${fmt(totalApt)}</div>
        <div class="kpi-sub">De ${fmt(totalRec)} recibidos</div>
      </div>
      <div class="kpi-card green" style="padding:4px 12px">
        <div class="kpi-label">Ventas ${o.rango}</div>
        <div class="kpi-val">${fmt(totalLiq)}</div>
        <div class="kpi-sub">1 venta por cada ${Math.round(totalRec / totalLiq)} registros recibidos</div>
      </div>
    </div>

    <div class="two-col" style="gap:10px; flex:1; min-height:0; grid-template-rows:minmax(0,1fr); overflow:hidden">
      <div class="panel" style="padding:6px 14px; display:flex; flex-direction:column; min-height:0; overflow:hidden">
        <h3 style="margin-bottom:4px; padding-bottom:4px">${icon('calendar')} Volumen y calidad de base por mes</h3>
        <div class="tbl-wrap" style="margin-top:0; flex:1; min-height:0; overflow:hidden">
          <table class="tbl-compact" style="font-size:.59rem; height:100%; width:100%">
            <thead><tr>
              <th>Mes</th>
              <th class="r">Recibidos</th>
              <th class="r">Rechazados</th>
              <th class="r">% Rechazo</th>
              <th class="r">Aptos</th>
              <th class="r">Ventas</th>
            </tr></thead>
            <tbody>
              ${mesesAll.map((m, i) => {
    const p = pctRechazoAll[i];
    const op = opDesde >= 0 && i >= opDesde;
    const esUltimo = i === mesesAll.length - 1;
    return `<tr${op ? ' style="background:rgba(255,193,7,.06)"' : ''}>
                  <td style="padding:1px 6px"><strong>${m}</strong>${op ? ` <span style="font-size:.44rem;color:var(--warn);font-weight:700">(${esUltimo && o.ultimoEsOp ? 'op.*' : '2S'})</span>` : ''}</td>
                  <td class="r" style="padding:1px 6px">${registrosAll[i] == null ? 'S/D' : fmt(registrosAll[i])}</td>
                  <td class="r" style="padding:1px 6px">${rechazadosAll[i] == null ? 'S/D' : fmt(rechazadosAll[i])}</td>
                  <td class="r" style="padding:1px 6px">${p == null ? badge('S/D', 'y') : pctDiluido[i] ? badge(Math.round(p) + ' %*', 'y') : badge(Math.round(p) + ' %', p > 65 ? 'r' : p > 50 ? 'y' : 'g')}</td>
                  <td class="r" style="padding:1px 6px">${aptosAll[i] == null ? 'S/D' : fmt(aptosAll[i])}</td>
                  <td class="r" style="padding:1px 6px"><strong>${fmt(ventasAll[i])}</strong>${ventasAsterisco[i] ? '<span style="color:var(--warn);font-weight:800">*</span>' : ''}</td>
                </tr>`;
  }).join('')}
              <tr class="total">
                <td style="padding:2px 6px">${o.totalLabel}</td>
                <td class="r" style="padding:2px 6px">${fmt(totalRec)}</td>
                <td class="r" style="padding:2px 6px">${fmt(totalRech)}</td>
                <td class="r" style="padding:2px 6px">${Math.round(totalRech / totalRec * 100)} %</td>
                <td class="r" style="padding:2px 6px">${fmt(totalApt)}</td>
                <td class="r" style="padding:2px 6px">${fmt(totalLiq)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div style="font-size:.46rem; color:var(--gray3); margin-top:2px">${o.notaTabla}</div>
      </div>

      <div class="panel" style="padding:6px 14px; display:flex; flex-direction:column; min-height:0; overflow:hidden">
        <h3 style="margin-bottom:4px; padding-bottom:4px">${icon('trending-down')} Embudo de la gestión · de la base a la venta (${o.rango})</h3>
        <div style="display:flex; flex-direction:column; flex:1; margin-top:6px">
          ${(() => {
      const widths = [100, 64, 60, 40, 28, 20];
      const colors = ['#120180', '#1d02b8', '#00CD93', '#2ed9a4', '#5AE280'];
      const darkText = [false, false, true, true, true];
      return funnel.map((f, i) => {
        const wTop = widths[i], wBot = widths[i + 1];
        const clip = `polygon(${(100 - wTop) / 2}% 0, ${(100 + wTop) / 2}% 0, ${(100 + wBot) / 2}% 100%, ${(100 - wBot) / 2}% 100%)`;
        return `
              <div style="display:grid; grid-template-columns: 1fr 200px 1fr; align-items:center; gap:10px; flex:1">
                <div style="text-align:right">
                  <div style="font-size:.7rem; font-weight:800; color:var(--blue); line-height:1.15">${f.label}</div>
                  <div style="font-size:.56rem; color:var(--gray3); line-height:1.2">${f.nota}</div>
                </div>
                <div style="align-self:stretch; min-height:42px; position:relative">
                  <div style="position:absolute; inset:0; background:${colors[i]}; clip-path:${clip}"></div>
                  <div style="position:absolute; inset:0; display:flex; align-items:center; justify-content:center; font-size:.76rem; font-weight:800; color:${darkText[i] ? 'var(--blue)' : '#fff'}">${fmt(f.val)}</div>
                </div>
                <div style="text-align:left; font-size:.62rem; color:var(--gray3)">
                  ${f.pct !== null ? `<strong style="color:var(--teal)">${f.pct} %</strong> del paso anterior` : '100 % · punto de partida'}
                </div>
              </div>`;
      }).join('');
    })()}
        </div>
        <div style="font-size:.52rem; color:var(--gray3); margin-top:2px; text-align:center">Ancho del embudo en escala visual (no lineal) — los valores y porcentajes son los reales.</div>
      </div>
    </div>

    <div class="alert alert-info" style="margin:4px 0 4px; padding:6px 14px; flex-shrink:0">
      <span class="ico">${icon('zap')}</span>
      <span style="font-size:.68rem">${o.notaOportunidad}</span>
    </div>
    </div>`;
}

/* Slide: Consolidado de las Bases (3 pestañas: Cuota Protegida+Combo Vida, Rueda Seguro SBS,
   Billetera Protegida — cada una con su propio embudo, a pedido del usuario: son productos
   nuevos con datos propios, no deben mezclarse ni sumarse al embudo principal). */
function renderBases() {
  const el = document.getElementById('bases-body');
  if (!el) return;

  el.innerHTML = `
    <div style="height:100%; display:flex; flex-direction:column; min-height:0">
    <div style="display:flex; gap:6px; margin-bottom:6px; flex-shrink:0">
      <button class="vtas-tab active" data-tab="cpvol" onclick="basesTab('cpvol')" style="padding:4px 12px; font-size:.64rem">Cuota Protegida + Combo Vida</button>
      <button class="vtas-tab" data-tab="rsbs" onclick="basesTab('rsbs')" style="padding:4px 12px; font-size:.64rem">Rueda Seguro SBS</button>
      <button class="vtas-tab" data-tab="billetera" onclick="basesTab('billetera')" style="padding:4px 12px; font-size:.64rem">Billetera Protegida</button>
    </div>
    <div class="vtas-pane active" id="bases-pane-cpvol" style="flex:1; min-height:0"></div>
    <div class="vtas-pane" id="bases-pane-rsbs" style="flex:1; min-height:0"></div>
    <div class="vtas-pane" id="bases-pane-billetera" style="flex:1; min-height:0"></div>
    </div>`;

  basesRenderPane('cpvol');
}

function basesTab(name) {
  document.querySelectorAll('#bases-body .vtas-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
  document.querySelectorAll('#bases-body .vtas-pane').forEach(p => p.classList.remove('active'));
  document.getElementById(`bases-pane-${name}`).classList.add('active');
  basesRenderPane(name);
}

function basesRenderPane(name) {
  const pane = document.getElementById(`bases-pane-${name}`);
  if (!pane) return;

  if (name === 'cpvol') {
    /* Ene-Jun sale de DATA (tableros Manager Performance, cifra OFICIAL de liquidación
       Martha). Jul-Sep: DATA_OP_JUL_AGO + DATA_OP_SEP. Oct: DATA_OP_OCT (avance operativo).
       CORREGIDO (2026-11-24): julio ya NO necesita el ajuste de "% diluido" — se descubrió que
       el 6,72 % original no era una dilución real: era contaminación de 2025 mezclada con 2026
       en el PBI. Con el filtro correcto (periodo=2026 real), julio simplemente no tuvo CP
       Stock ni Masiva Voluntarios ese mes (empezaron en agosto) — el %Rechazo de julio
       (53,97 %) ya sale bien del cálculo normal recibidos/rechazados, sin casos especiales.
       SEGUNDA CORRECCIÓN (2026-11-24, ajustada): esta pestaña es "Cuota Protegida + Combo
       Vida" — incluye Bienvenida CP, Autogestión (fusionada dentro de Bienvenida en jul-oct),
       CP Stock, Masiva Voluntarios y también "CP Clientes Satisf."/"Volunt. Cancelaciones"
       (campañas de una sola vez en enero, pero SÍ son producto Cuota Protegida/Combo Vida, no
       se excluyen). Lo único que NO pertenece aquí es Microseguro (producto distinto, con su
       propia slide) — se resta solo eso (fuente: Manager_Performance_2026.md para ene-jun,
       porCampana.Microseguro para jul-sep; octubre no tenía Microseguro, 0). */
    const MICROSEGURO_ENE_JUN = {
      registros: [1368, 1575, 1147, 1737, 1865, 1705],
      aptos:     [1368, 1575, 1147, 1737, 1865, 1705], // sin rechazo (base fabricada desde Xuma)
      gestionados: [1363, 1571, 1143, 1735, 1862, 1703],
      contactados: [1198, 1339, 902, 868, 1616, 1477],
    };
    const restar = (arr, campo) => arr.map((v, i) => v - (MICROSEGURO_ENE_JUN[campo][i] || 0));
    const registrosEneJun = restar(DATA.registros, 'registros');
    const rechazadosEneJun = DATA.rechazados; // Microseguro nunca aporta rechazo, nada que restar
    const aptosEneJun = restar(DATA.aptos, 'aptos');
    const gestionadosEneJun = restar(DATA.gestionados, 'gestionados');
    const contactadosEneJun = restar(DATA.contactados, 'contactados');
    const ms = DATA_OP_JUL_AGO.porCampana.Microseguro, msSep = DATA_OP_SEP.porCampana.Microseguro;
    const mesesAll = [...DATA.meses, ...DATA_OP_JUL_AGO.meses, DATA_OP_SEP.mes, DATA_OP_OCT.mes];
    const nOficial = DATA.meses.length;
    pane.innerHTML = buildFunnelHTML({
      mesesAll,
      registrosAll: [...registrosEneJun, ...DATA_OP_JUL_AGO.registros.map((v, i) => v - ms.recibidos[i]), DATA_OP_SEP.registros - msSep.recibidos, DATA_OP_OCT.registros],
      rechazadosAll: [...rechazadosEneJun, ...DATA_OP_JUL_AGO.rechazados, DATA_OP_SEP.rechazados, DATA_OP_OCT.rechazados], // Microseguro nunca aporta rechazo, nada que restar
      aptosAll: [...aptosEneJun, ...DATA_OP_JUL_AGO.aptos.map((v, i) => v - ms.aptos[i]), DATA_OP_SEP.aptos - msSep.aptos, DATA_OP_OCT.aptos],
      gestionadosAll: [...gestionadosEneJun, ...DATA_OP_JUL_AGO.gestionados.map((v, i) => v - ms.aptos[i]), DATA_OP_SEP.gestionados - msSep.aptos, DATA_OP_OCT.gestionados],
      contactadosAll: [...contactadosEneJun, ...DATA_OP_JUL_AGO.contactados.map((v, i) => v - ms.contactados[i]), DATA_OP_SEP.contactados - msSep.contactados, DATA_OP_OCT.contactados],
      ventasAll: [...DATA.ventasLiq, ...DATA_OP_JUL_AGO.ventasLiq, DATA_OP_SEP.ventasLiq, DATA_OP_OCT.ventasLiq], // ventasLiq ya es solo producto CP+VOL (acumulado), no necesita ajuste
      opDesde: nOficial, ultimoEsOp: true,
      rango: 'ene-oct', fuenteCorta: 'PBI REPORTE DISTRIBUIDORA (filtrado a 2026 real, sin Microseguro)',
      notaVentas: 'Ene-oct liquidación oficial', totalLabel: 'Total Ene-Oct',
      notaTabla: '(2S) = jul-sep con liquidación oficial; (op.*) = oct con recibidos/rechazados/aptos de captura operativa — la columna Ventas de octubre ya es liquidación oficial. Este embudo es Cuota Protegida + Combo Vida: Bienvenida CP (con Autogestión fusionada, mismo canal self-service de la misma base), CP Stock, Masiva Voluntarios y, en enero, "CP Clientes Satisf."/"Volunt. Cancelaciones" (campañas de una sola vez del mismo producto). Se excluye solo Microseguro, que es otro producto con su propia slide.',
      notaOportunidad: '<strong>Oportunidad identificada:</strong> el <strong>72,5 %</strong> del descarte son registros enviados/recibidos anteriormente (<strong>42,2 %</strong>) y clientes con el producto ya activo (<strong>30,3 %</strong>).',
    });
  } else if (name === 'rsbs') {
    // Rueda Seguro SBS (2026-11-24): `DASHBOARD TMK VANTI 2026 SBS.pbix` ("Resumen de
    // depuracion" + "Resumen x2"), combinando RUEDA SEGURO STOCK + BIENVENIDAS RUEDA SEGURO
    // por mes — mismo detalle usado en renderDetalleRuedaSBS. gestionados = aptos: el PBI no
    // trae un campo de "gestión" distinto de "apto" para esta campaña.
    const mesesAll = ['Ago', 'Sep', 'Oct'];
    const registrosAll = [26960, 5857, 10239];
    const rechazadosAll = [14515, 3479, 8027];
    const aptosAll = [12445, 2378, 2212];
    const contactadosAll = [4457, 1708, 1427];
    // Ventas del acumulado BASE ACUMULADA VENTA SEGUROS 2026.xlsx (no del PBI operativo,
    // que daría 108/108/103) — las cantidades de venta deben salir siempre del acumulado.
    const ventasAll = [39, 86, 133];
    pane.innerHTML = buildFunnelHTML({
      mesesAll, registrosAll, rechazadosAll, aptosAll,
      gestionadosAll: aptosAll, contactadosAll, ventasAll,
      rango: 'ago-oct', fuenteCorta: 'PBI SBS (embudo) · Acumulado (ventas)',
      notaRecibidos: 'Base Vanti · seguro motociclistas', notaVentas: 'Ago-oct (acumulado)',
      totalLabel: 'Total Ago-Oct',
      notaTabla: 'Campaña nueva, arrancó en agosto. Recibidos/rechazados/aptos combinan dos bases reales del PBI: "RUEDA SEGURO STOCK" (un solo lote de 23.547 registros cargado una vez en agosto) + "BIENVENIDAS RUEDA SEGURO" (la cuota diaria, lotes pequeños todos los días). El Stock explica el 87 % del volumen y el 88 % del rechazo de agosto — ese mes se ve mal sobre todo por la purga única de stock, no por la operación diaria. Ventas: BASE ACUMULADA VENTA SEGUROS 2026.xlsx (39/86/133), no el PBI operativo (que da 108/108/103) — se prioriza el acumulado para la cifra de venta. La venta sí se logró separar por sub-base (cruce de contrato acumulado↔PBI): 35 ventas son de RS Stock y 223 de la cuota diaria — ver filas "RS Stock"/"RS Diaria" en Desempeño por Campaña.',
      notaOportunidad: '<strong>Rechazo alto y creciente (54 % ago → 78 % oct):</strong> concentrado en registros ya recibidos (31 %) y exceso de edad &gt;60 años (30 %).',
    });
  } else {
    // Billetera Protegida (2026-11-24): embudo (recibidos/rechazados/aptos/contactados) del
    // `DASHBOARD TMK VANTI 2026 SBS.pbix` ("Resumen x2", TIPO BASE(CAMPAÑA)2=BILLETERA
    // PROTEGIDA) para agosto y octubre. Septiembre: el PBI operativo no tiene tráfico de esta
    // campaña ese mes (sin recibidos/aptos/contactados — se muestra "s/d"), pero el acumulado
    // BASE ACUMULADA VENTA SEGUROS 2026.xlsx sí liquida 20 ventas en septiembre — se incluyen
    // igual, como ventas sin embudo propio conocido. Ventas de ago/oct también ajustadas al
    // acumulado (0 y 42), no al PBI operativo (que daría 22 y 77).
    const mesesAll = ['Ago', 'Sep', 'Oct'];
    const registrosAll = [4620, null, 16422];
    const rechazadosAll = [0, null, 5299];
    const aptosAll = [4620, null, 11123];
    const contactadosAll = [2385, null, 4044];
    const ventasAll = [0, 20, 42];
    // Agosto marcado con * porque 0 ventas se ve como un error: el PBI operativo sí registra
    // 22 ventas ese mes, pero el acumulado (ALTA TRANSACCIONAL) no liquida ninguna hasta
    // septiembre — probablemente esas 22 quedaron pendientes de auditoría y se confirmaron
    // después. Es un dato real, no un hueco.
    const ventasAsterisco = [true, false, false];
    pane.innerHTML = buildFunnelHTML({
      mesesAll, registrosAll, rechazadosAll, aptosAll,
      gestionadosAll: aptosAll, contactadosAll, ventasAll, ventasAsterisco,
      rango: 'ago-oct', fuenteCorta: 'PBI SBS (embudo) · Acumulado (ventas)',
      notaRecibidos: 'Base Vanti · billetera protegida', notaVentas: 'Ago-oct (acumulado)',
      totalLabel: 'Total Ago-Oct',
      notaTabla: 'Campaña nueva, arrancó en agosto. Septiembre: sin recibidos/aptos/contactados (el PBI operativo no tiene tráfico de esta campaña ese mes), pero el acumulado sí liquida 20 ventas — se muestran igual, sin embudo propio conocido. Ventas con * (ago) = el PBI operativo marca 22 ventas ese mes, pero el acumulado (ALTA TRANSACCIONAL) no liquida ninguna hasta septiembre — probablemente quedaron pendientes de auditoría; no es un hueco, es la cifra real del acumulado a este corte. Octubre sí ajustado (42, no 77 del PBI).',
      notaOportunidad: '<strong>Octubre concentra el rechazo (5.299, 32 % de lo recibido ese mes):</strong> volumen mucho mayor que agosto, con margen de mejora en la depuración previa.',
    });
  }
}

/* Slide: Campañas — 100 % mutuamente excluyente: cada fila suma directo al Total sin duplicar Autogestión */
function renderCampanas() {
  const el = document.getElementById('campanas-body');
  if (!el) return;

  // Todas las campañas Zurich provienen directamente de PBI `Resumen_x2.parquet` (Año=2026, Ene-Oct)
  // separando `BIENVENIDAS CUOTA PROTEGIDA` (vía asesor, 247.471 rec) y `Autogestión` (77.312 rec)
  // de forma 100 % mutuamente excluyente (suma CP+VOL sin Microseguro = 1.250.756 rec / 465.211 aptos,
  // igual exacto a Consolidado de Bases; con Microseguro = 1.264.252 rec / 478.707 aptos / 216.283 ctto).
  // Ventas = BASE ACUMULADA VENTA SEGUROS 2026.xlsx (Televentas, ALTA TRANSACCIONAL: 22.392 Zurich + 320 SBS = 22.712).
  const detalleSemestre = [
    { c: 'Bienvenidas CP',        recibidos: 247471, reg: 70010,  contactados: 54998, ventas: 10977, perfil: 'g', rango: 'ene-oct' },
    { c: 'Autogestión',           recibidos: 77312,  reg: 14327,  contactados: 9773,  ventas: 1974,  perfil: 'g', rango: 'ene-oct' },
    { c: 'CP Stock',              recibidos: 492289, reg: 194818, contactados: 98199, ventas: 5343,  perfil: 'y', rango: 'ene-oct' },
    { c: 'Masiva Voluntarios',    recibidos: 323762, reg: 149763, contactados: 35520, ventas: 1492,  perfil: 'r', rango: 'ene-oct' },
    { c: 'CP Clientes Satisf.',   recibidos: 108659, reg: 35228,  contactados: 6536,  ventas: 197,   perfil: 'r', rango: 'ene' },
    { c: 'Volunt. Cancelaciones', recibidos: 1263,   reg: 1065,   contactados: 564,   ventas: 8,     perfil: 'r', rango: 'ene' },
    { c: 'Base Contingencia',     recibidos: 13496,  reg: 13496,  contactados: 10693, ventas: 2401,  perfil: 'y', rango: 'ene-oct' },
  ].map(r => ({
    ...r,
    contactab: Math.round(r.contactados / r.reg * 100) + ' %',
    convSC: (r.ventas / r.contactados * 100).toFixed(1).replace('.', ',') + ' %',
  }));

  const filasSBS = [
    { c: 'RS Stock',            recibidos: 23547, reg: 10751, contactados: 3356, ventas: 35,  perfil: 'y', rango: 'ago (lote único)' },
    { c: 'RS Diaria',           recibidos: 19509, reg: 6284,  contactados: 4236, ventas: 223, perfil: 'y', rango: 'ago-oct' },
    { c: 'Billetera Protegida', recibidos: 21042, reg: 15743, contactados: 6429, ventas: 62,  perfil: 'r', rango: 'ago-oct' },
  ].map(r => ({
    ...r,
    contactab: Math.round(r.contactados / r.reg * 100) + ' %',
    convSC: (r.ventas / r.contactados * 100).toFixed(1).replace('.', ',') + ' %',
  }));

  const miniBadge = (txt, type) => {
    const colors = { g: ['rgba(0,205,147,.15)', '#008060'], r: ['rgba(255,107,53,.15)', '#c44a1a'], y: ['rgba(255,200,0,.2)', '#8a6200'] };
    const [bg, fg] = colors[type];
    return `<span style="display:inline-block;padding:0 4px;border-radius:6px;font-size:.5rem;font-weight:700;background:${bg};color:${fg}">${txt}</span>`;
  };

  const todasFilas = [...detalleSemestre, ...filasSBS];
  const ventasZurich = detalleSemestre.reduce((a, r) => a + r.ventas, 0);
  const ventasSBS = filasSBS.reduce((a, r) => a + r.ventas, 0);
  const totalRecibidosCampanas = todasFilas.reduce((a, r) => a + r.recibidos, 0);
  const totalRegCampanas = todasFilas.reduce((a, r) => a + r.reg, 0);
  const totalContactadosCampanas = todasFilas.reduce((a, r) => a + r.contactados, 0);
  const totalVentasCampanas = todasFilas.reduce((a, r) => a + r.ventas, 0);
  const totalVentas = totalVentasCampanas;

  const rechTotal = DATA.rechazados.reduce((a, b) => a + b, 0) + DATA_OP_JUL_AGO.rechazados.reduce((a, b) => a + b, 0) + DATA_OP_SEP.rechazados + DATA_OP_OCT.rechazados;
  const aptTotal = DATA.aptos.reduce((a, b) => a + b, 0) + DATA_OP_JUL_AGO.aptos.reduce((a, b) => a + b, 0) + DATA_OP_SEP.aptos + DATA_OP_OCT.aptos;
  const gestTotal = DATA.gestionados.reduce((a, b) => a + b, 0) + DATA_OP_JUL_AGO.gestionados.reduce((a, b) => a + b, 0) + DATA_OP_SEP.gestionados + DATA_OP_OCT.gestionados;
  const contTotal = DATA.contactados.reduce((a, b) => a + b, 0) + DATA_OP_JUL_AGO.contactados.reduce((a, b) => a + b, 0) + DATA_OP_SEP.contactados + DATA_OP_OCT.contactados;
  const liqTotal = DATA.ventasLiq.reduce((a, b) => a + b, 0) + DATA_OP_JUL_AGO.ventasLiq.reduce((a, b) => a + b, 0) + DATA_OP_SEP.ventasLiq + DATA_OP_OCT.ventasLiq;

  el.innerHTML = `
    <div style="height:100%; display:flex; flex-direction:column; min-height:0">
    <div class="kpi-grid" style="gap:8px; margin-bottom:5px; flex-shrink:0">
      <div class="kpi-card green" style="padding:3px 12px">
        <div class="kpi-label" style="font-size:.58rem">Bienvenidas CP (vía asesor)</div>
        <div class="kpi-val" style="font-size:.8rem">${fmt(detalleSemestre[0].ventas)} <span style="font-size:.48rem;font-weight:500;color:var(--gray3)">ventas</span></div>
        <div class="kpi-sub" style="font-size:.48rem">${fmt(Math.round(detalleSemestre[0].ventas / totalVentas * 100))} % del canal ene-oct · ${detalleSemestre[0].convSC} de conversión (sin duplicar Autogestión)</div>
      </div>
      <div class="kpi-card green" style="padding:3px 12px">
        <div class="kpi-label" style="font-size:.58rem">Autogestión</div>
        <div class="kpi-val" style="font-size:.8rem">${detalleSemestre[1].convSC} <span style="font-size:.48rem;font-weight:500;color:var(--gray3)">(${fmt(detalleSemestre[1].ventas)} ventas)</span></div>
        <div class="kpi-sub" style="font-size:.48rem">Conversión más alta de las bases recurrentes (ene-oct)</div>
      </div>
    </div>

    <div class="panel" style="padding:6px 14px; flex-shrink:0; margin-bottom:5px">
      <h3 style="margin-bottom:3px; padding-bottom:2px; font-size:.68rem">${icon('target')} Rendimiento por campaña</h3>
      <div class="tbl-wrap" style="margin-top:0">
        <table class="tbl-compact" style="font-size:.56rem; width:100%">
          <colgroup>
            <col style="width:24%"><col style="width:15%"><col style="width:14%"><col style="width:12%">
            <col style="width:16%"><col style="width:19%">
          </colgroup>
          <thead><tr>
            <th style="padding:1px 4px">Campaña</th><th class="r" style="padding:1px 4px">Recibidos</th><th class="r" style="padding:1px 4px">Base apta</th><th class="r" style="padding:1px 4px">Ventas</th>
            <th class="r" style="padding:1px 4px">Contactab.</th><th class="r" style="padding:1px 4px">Conv./contacto</th>
          </tr></thead>
          <tbody>
            ${todasFilas.map(r => `
              <tr${r.rango !== 'ene-oct' ? ' style="background:rgba(255,193,7,.07)"' : ''}>
                <td style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 4px">${badge(r.c, r.perfil)} <span style="font-size:.42rem;color:var(--gray3);font-weight:700">${r.rango}</span></td>
                <td class="r" style="padding:0 4px">${fmt(r.recibidos)}</td>
                <td class="r" style="padding:0 4px">${fmt(r.reg)}</td>
                <td class="r" style="padding:0 4px"><strong>${fmt(r.ventas)}</strong></td>
                <td class="r" style="padding:0 4px">${miniBadge(r.contactab, r.perfil)}</td>
                <td class="r" style="padding:0 4px">${miniBadge(r.convSC, r.perfil)}</td>
              </tr>`).join('')}
            <tr class="total" style="font-size:.56rem">
              <td style="padding:1px 4px">Total <span style="font-size:.42rem;font-weight:500;color:var(--gray3)">(Zurich ${fmt(ventasZurich)} + SBS ${fmt(ventasSBS)})</span></td>
              <td class="r" style="padding:1px 4px">${fmt(totalRecibidosCampanas)}</td>
              <td class="r" style="padding:1px 4px">${fmt(totalRegCampanas)}</td>
              <td class="r" style="padding:1px 4px">${fmt(totalVentasCampanas)}</td>
              <td class="r">${Math.round(totalContactadosCampanas / totalRegCampanas * 100)} %</td>
              <td class="r">${(totalVentasCampanas / totalContactadosCampanas * 100).toFixed(1).replace('.', ',')} %</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div style="font-size:.5rem; color:var(--gray3); margin-top:3px">Todas las filas son <strong>100 % excluyentes y suman directo al Total</strong>: Bienvenidas CP (vía asesor, 247.471 rec / 70.010 aptos) y Autogestión (77.312 rec / 14.327 aptos) están separadas sin duplicar. Subtotal CP+VOL (6 primeras filas) = <strong>1.250.756 recibidos / 465.211 aptos</strong> (cuadra exacto con Consolidado de Bases). Con Base Contingencia (Microseguro 13.496 aptos, 2.097 ventas + 304 sin base = 2.401) suma <strong>1.264.252 rec / 478.707 aptos / 216.283 contactados / 22.392 ventas Zurich</strong> + <strong>320 SBS</strong> = <strong>22.712 ventas oficiales</strong> (BASE ACUMULADA 2026).</div>
    </div>

    <div class="two-col" style="gap:12px; flex:1; min-height:0; grid-template-rows:minmax(0,1fr); overflow:hidden">
      <div class="panel" style="padding:10px 14px; display:flex; flex-direction:column; min-height:0; overflow:hidden">
        <h3 style="margin-bottom:4px; padding-bottom:3px; font-size:.68rem">${icon('ban')} Tipificación de rechazo <span style="font-weight:400;color:var(--gray3)">(ene-oct)</span></h3>
        <div style="display:flex; flex-direction:column; gap:5px; flex:1 1 0; min-height:0; justify-content:space-evenly">
          ${(() => {
      const maxT = Math.max(...DESCARTE_MOTIVOS_TOTAL.map(d => d.pct));
      return DESCARTE_MOTIVOS_TOTAL.map(d => {
        const w = Math.round(d.pct / maxT * 65) + 15;
        return `<div style="display:flex; align-items:center; gap:5px">
                <span style="flex:0 0 150px; font-size:.56rem; color:var(--gray3); text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis">${d.motivo}</span>
                <div style="flex:1; height:10px; background:rgba(255,107,53,.12); border-radius:4px; overflow:hidden">
                  <div style="width:${w}%; height:100%; border-radius:4px; background:linear-gradient(90deg,var(--warn),#ff8c5a)"></div>
                </div>
                <span style="flex:0 0 34px; font-size:.56rem; font-weight:700; color:var(--blue); text-align:right">${d.pct}%</span>
              </div>`;
      }).join('');
    })()}
        </div>
        <div style="font-size:.5rem; color:var(--gray3); margin-top:4px">${fmt(rechTotal)} registros descartados ene-oct en todo el canal — desglose completo por motivo sacado directo de la tabla "Resumen Depuracion" del PBI (campo de fecha real, sin mezcla de años). El <strong>72,5 %</strong> se concentra en dos causas: registros enviados/recibidos anteriormente (42,2 %) y clientes con producto ya activo (30,3 %).</div>
      </div>

      <div class="panel" style="padding:8px 14px; display:flex; flex-direction:column; min-height:0; overflow:hidden">
        <h3 style="margin-bottom:3px; padding-bottom:2px; font-size:.68rem">${icon('bar-chart-3')} Tipificación de aptos por mes (ene-oct)</h3>
        <div class="tbl-wrap" style="margin-top:0; flex:1 1 0; min-height:0; overflow:hidden; display:flex">
          <table class="tbl-compact" style="font-size:.47rem; width:100%; height:100%">
            <thead><tr>
              <th style="padding:0 4px">Mes</th>
              <th class="r" style="padding:0 4px">Aptos</th>
              <th class="r" style="padding:0 4px">Gestión</th>
              <th class="r" style="padding:0 4px">% Gest.</th>
              <th class="r" style="padding:0 4px">Contacto</th>
              <th class="r" style="padding:0 4px">% Ctto.</th>
              <th class="r" style="padding:0 4px">Ventas</th>
              <th class="r" style="padding:0 4px">% Conv.</th>
            </tr></thead>
            <tbody>
              ${(() => {
      const miniBadge = (txt, type) => {
        const colors = { g: ['rgba(0,205,147,.15)', '#008060'], r: ['rgba(255,107,53,.15)', '#c44a1a'], y: ['rgba(255,200,0,.2)', '#8a6200'] };
        const [bg, fg] = colors[type];
        return `<span style="display:inline-block;padding:0 4px;border-radius:6px;font-size:.42rem;font-weight:700;background:${bg};color:${fg}">${txt}</span>`;
      };
        return [...DATA.meses, ...DATA_OP_JUL_AGO.meses, DATA_OP_SEP.mes, DATA_OP_OCT.mes].map((m, i) => {
          const nOf = DATA.meses.length, nOp = DATA_OP_JUL_AGO.meses.length;
          let gest, ctto, apto, venta, parcial = false;
          if (i < nOf) { gest = DATA.gestionados[i]; ctto = DATA.contactados[i]; apto = DATA.aptos[i]; venta = DATA.ventasLiq[i]; }
          else if (i < nOf + nOp) { const j = i - nOf; gest = DATA_OP_JUL_AGO.gestionados[j]; ctto = DATA_OP_JUL_AGO.contactados[j]; apto = DATA_OP_JUL_AGO.aptos[j]; venta = DATA_OP_JUL_AGO.ventasLiq[j]; }
                else if (i === nOf + nOp) { gest = DATA_OP_SEP.gestionados; ctto = DATA_OP_SEP.contactados; apto = DATA_OP_SEP.aptos; venta = DATA_OP_SEP.ventasLiq; parcial = !!DATA_OP_SEP.parcial; }
          else { gest = DATA_OP_OCT.gestionados; ctto = DATA_OP_OCT.contactados; apto = DATA_OP_OCT.aptos; venta = DATA_OP_OCT.ventasLiq; parcial = !!DATA_OP_OCT.parcial; }
          const pctGest = Math.round(gest / apto * 100);
          const pctCtto = Math.round(ctto / gest * 100);
          const pctConv = Math.round(venta / ctto * 100);
          return `<tr${parcial ? ' style="background:rgba(255,193,7,.07)"' : ''}>
                  <td style="padding:0 4px"><strong>${m}</strong>${parcial ? ' <span style="font-size:.38rem;color:var(--warn);font-weight:700">op.*</span>' : ''}</td>
                  <td class="r" style="padding:0 4px">${fmt(apto)}</td>
                  <td class="r" style="padding:0 4px">${fmt(gest)}</td>
                  <td class="r" style="padding:0 4px">${miniBadge(pctGest + '%', pctGest >= 70 ? 'g' : 'y')}</td>
                  <td class="r" style="padding:0 4px">${fmt(ctto)}</td>
                  <td class="r" style="padding:0 4px">${miniBadge(pctCtto + '%', pctCtto >= 50 ? 'g' : 'y')}</td>
                  <td class="r" style="padding:0 4px;font-weight:700">${fmt(venta)}</td>
                  <td class="r" style="padding:0 4px">${miniBadge(pctConv + '%', pctConv >= 10 ? 'g' : pctConv >= 7 ? 'y' : 'r')}</td>
                </tr>`;
        }).join('') + `
              <tr class="total" style="font-size:.46rem">
                <td style="padding:0 4px">Total ene-oct</td>
                <td class="r" style="padding:0 4px">${fmt(aptTotal)}</td>
                <td class="r" style="padding:0 4px">${fmt(gestTotal)}</td>
                <td class="r" style="padding:0 4px">${miniBadge(Math.round(gestTotal / aptTotal * 100) + '%', 'g')}</td>
                <td class="r" style="padding:0 4px">${fmt(contTotal)}</td>
                <td class="r" style="padding:0 4px">${miniBadge(Math.round(contTotal / gestTotal * 100) + '%', 'y')}</td>
                <td class="r" style="padding:0 4px;font-weight:700">${fmt(liqTotal)}</td>
                <td class="r" style="padding:0 4px">${miniBadge(Math.round(liqTotal / contTotal * 100) + '%', 'y')}</td>
              </tr>`;
      })()
    }
            </tbody >
          </table >
        </div >
        <div style="font-size:.42rem; color:var(--gray3); margin-top:1px">Ene-oct con liquidación oficial de ventas; en oct, aptos/gestión/contacto siguen siendo captura operativa (sin desglose de rechazo previo).</div>
      </div >
    </div >

      <div class="alert alert-info" style="margin:6px 0 8px; padding:7px 16px; flex-shrink:0">
        <span class="ico">${icon('lightbulb')}</span>
        <span style="font-size:.66rem"><strong>¿Por qué la gestión no llega al 100 %?</strong> Junio (1S) cerró en <strong>97,9 %</strong>: la base no llegó a tiempo — ingresó sobre el cierre del mes y ~8.000 registros quedaron sin tiempo de marcación.</span>
      </div>
    </div>`;
}

/* Slide: Autogestión — deep-dive de la campaña con mejor conversión */
function renderAutogestion() {
  const el = document.getElementById('autogestion-body');
  if (!el) return;

  const MESES = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct'];
  const totalReg   = AUTOGESTION_MESES.reduce((a,b)=>a+b.registros,0);
  const totalRech  = AUTOGESTION_MESES.reduce((a,b)=>a+b.rechazo,0);
  const totalVentas = AUTOGESTION_MESES.reduce((a,b)=>a+b.ventas,0);
  const totalContactados = AUTOGESTION_MESES.reduce((a,b)=>a+b.contactados,0);
  const totalAptos = AUTOGESTION_MESES.reduce((a,b)=>a+b.aptos,0);
  const pctRechGral = totalRech / totalReg * 100;
  const efectProm  = totalVentas / totalContactados * 100;
  const maxVentas  = Math.max(...AUTOGESTION_MESES.map(m=>m.ventas));
  const multProm   = efectProm / (DATA.efectividad.reduce((a,b)=>a+b,0)/DATA.efectividad.length);
  // Crecimiento ene→pico (2026-11-24): antes era un "+553%" fijo, calculado antes de sumar
  // jul-oct al histórico. Se recalcula dinámico: enero (43 ventas) vs. el pico real del año
  // (julio, 355 ventas) = +726 %. Si cambia AUTOGESTION_MESES, esto se recalcula solo.
  const crecEnePico = Math.round((maxVentas - AUTOGESTION_MESES[0].ventas) / AUTOGESTION_MESES[0].ventas * 100);
  const mesPico = AUTOGESTION_MESES.find(m => m.ventas === maxVentas).mes;
  const maxDescarte = Math.max(...AUTOGESTION_DESCARTES.map(d=>d.registros));

  /* Crecimiento intermensual */
  const crec = AUTOGESTION_MESES.map((m,i) =>
    i===0 ? null : ((m.ventas - AUTOGESTION_MESES[i-1].ventas) / AUTOGESTION_MESES[i-1].ventas * 100).toFixed(0)
  );

  el.innerHTML = `
    <div style="height:100%; display:flex; flex-direction:column; min-height:0">
    <div class="kpi-grid" style="gap:8px; flex-shrink:0; margin-bottom:6px">
      <div class="kpi-card" style="padding:5px 12px">
        <div class="kpi-label" style="font-size:.58rem">Registros (Ene-Oct)</div>
        <div class="kpi-val" style="font-size:.85rem">${fmt(totalReg)}</div>
        <div class="kpi-sub" style="font-size:.5rem">Solicitudes de financiación autogestionada</div>
      </div>
      <div class="kpi-card green" style="padding:5px 12px">
        <div class="kpi-label" style="font-size:.58rem">Ventas (Ene-Oct)</div>
        <div class="kpi-val" style="font-size:.85rem">${fmt(totalVentas)}</div>
        <div class="kpi-sub" style="font-size:.5rem">${fmtPct(efectProm)} sobre contactados</div>
      </div>
      <div class="kpi-card" style="padding:5px 12px">
        <div class="kpi-label" style="font-size:.58rem">Rechazo promedio</div>
        <div class="kpi-val" style="font-size:.85rem">${fmtPct(pctRechGral)}</div>
        <div class="kpi-sub" style="font-size:.5rem">${fmt(totalRech)} registros descartados</div>
      </div>
      <div class="kpi-card green" style="padding:5px 12px">
        <div class="kpi-label" style="font-size:.58rem">Vs. promedio general del canal</div>
        <div class="kpi-val" style="font-size:.85rem">${multProm.toFixed(1)}×</div>
        <div class="kpi-sub" style="font-size:.5rem">Convierte ${multProm.toFixed(1)} veces mejor</div>
      </div>
    </div>

    <div class="two-col" style="gap:10px; flex:1; min-height:0; grid-template-rows:minmax(0,1fr); overflow:hidden">
      <div class="panel" style="padding:8px 12px; display:flex; flex-direction:column; min-height:0; overflow:hidden">

        <h3 style="margin-bottom:2px; padding-bottom:2px; font-size:.66rem">${icon('bar-chart-3')} Histórico mensual</h3>
        <div class="tbl-wrap" style="margin-top:0; flex:0 0 auto; min-height:0; overflow:hidden">
          <table class="tbl-compact" style="width:100%; table-layout:fixed; font-size:.55rem">
            <colgroup>
              <col style="width:13%"><col style="width:13%"><col style="width:11%"><col style="width:10%">
              <col style="width:11%"><col style="width:12%"><col style="width:14%"><col style="width:16%">
            </colgroup>
            <thead><tr>
              <th style="padding:1px 4px">Mes</th><th class="r" style="padding:1px 4px">Registros</th><th class="r" style="padding:1px 4px">Rechazo</th><th class="r" style="padding:1px 4px">% Rech.</th><th class="r" style="padding:1px 4px">Aptos</th>
              <th class="r" style="padding:1px 4px">Ventas</th><th class="r" style="padding:1px 4px">Contactab.</th><th class="r" style="padding:1px 4px">Conversión</th>
            </tr></thead>
            <tbody>
              ${AUTOGESTION_MESES.map(m => `
                <tr>
                  <td style="padding:0.5px 4px"><strong>${m.mes}</strong></td>
                  <td class="r" style="font-size:.53rem;padding:0.5px 4px">${fmt(m.registros)}</td>
                  <td class="r" style="font-size:.53rem;padding:0.5px 4px">${fmt(m.rechazo)}</td>
                  <td class="r" style="font-size:.53rem;padding:0.5px 4px">${fmtPct(m.pctRechazo)}</td>
                  <td class="r" style="font-size:.53rem;padding:0.5px 4px">${fmt(m.aptos)}</td>
                  <td class="r" style="font-size:.53rem;font-weight:700;color:var(--teal);padding:0.5px 4px">${fmt(m.ventas)}</td>
                  <td class="r" style="font-size:.53rem;padding:0.5px 4px">${fmtPct(m.contactab)}</td>
                  <td class="r" style="font-size:.53rem;padding:0.5px 4px">${badge(fmtPct(m.efect), m.efect>=20?'g':'y')}</td>
                </tr>`).join('')}
              <tr class="total">
                <td style="padding:1px 4px">Total</td>
                <td class="r" style="font-size:.53rem;padding:1px 4px">${fmt(totalReg)}</td>
                <td class="r" style="font-size:.53rem;padding:1px 4px">${fmt(totalRech)}</td>
                <td class="r" style="font-size:.53rem;padding:1px 4px">${fmtPct(pctRechGral)}</td>
                <td class="r" style="font-size:.53rem;padding:1px 4px">${fmt(totalAptos)}</td>
                <td class="r" style="font-size:.53rem;font-weight:800;color:var(--teal);padding:1px 4px">${fmt(totalVentas)}</td>
                <td class="r" style="font-size:.53rem;padding:1px 4px">${fmtPct(totalContactados/totalAptos*100)}</td>
                <td class="r" style="font-size:.53rem;padding:1px 4px">${badge(fmtPct(efectProm), 'g')}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3 style="margin:4px 0 2px; padding-bottom:2px; font-size:.64rem">${icon('users',{size:13})} Ventas Autogestión por asesor <span style="font-weight:400;color:var(--gray3)">(ene-oct)</span></h3>
        <div class="tbl-wrap" style="margin-top:0; flex:0 0 auto; min-height:0; overflow:hidden">
          <table class="tbl-compact" style="font-size:.6rem; width:100%">
            <thead><tr>
              <th>Asesor</th>${MESES.map(m=>`<th class="r" style="font-size:.52rem">${m}</th>`).join('')}<th class="r" style="font-size:.56rem">Total</th>
            </tr></thead>
            <tbody>
              ${AUTOGESTION_ASESORES.map(a => `
                <tr>
                  <td><strong style="font-size:.56rem">${a.nombre}</strong>${a.cuarto?' <span style="display:inline-block;background:var(--teal);color:#04003a;font-size:.45rem;font-weight:800;padding:0 3px;border-radius:2px;line-height:1.3">4ª</span>':''}</td>
                  ${a.meses.map(v=>`<td class="r" style="font-size:.52rem">${v==null?'—':v}</td>`).join('')}
                  <td class="r" style="font-size:.58rem;font-weight:800">${a.total}</td>
                </tr>`).join('')}
              <tr class="total">
                <td style="font-size:.56rem">Total equipo</td>
                ${MESES.map((_,i)=>'<td class="r" style="font-size:.52rem">'+fmt(AUTOGESTION_ASESORES.reduce((s,a)=>s+(a.meses[i]||0),0))+'</td>').join('')}
                <td class="r" style="font-size:.58rem;font-weight:800">${fmt(AUTOGESTION_ASESORES.reduce((s,a)=>s+a.total,0))}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div style="font-size:.42rem; color:var(--gray3); margin-top:1px">*Ventas de Autogestión = PBI (ORIGINACION = Autogestión, VENTA = 1 → 1.974 ventas ene-oct), emparejadas 1 a 1 por contrato y mes más cercano contra el acumulado (solo Televentas, ALTA TRANSACCIONAL) para recuperar el asesor real (96,0 % de cruce; sin duplicar contratos con 2 pólizas). Otros asesores = resto del equipo + 78 sin cruce exacto. Total por mes y por asesor cuadran.</div>

        <div class="alert alert-info" style="margin-top:8px; padding:8px 12px; flex:1 1 0; min-height:0; display:flex; align-items:center">
          <span class="ico">${icon('trophy', {size: 14})}</span>
          <span style="font-size:.62rem; line-height:1.4"><strong>Jesús D. Cortés</strong> lidera el equipo con <strong>${fmt(AUTOGESTION_ASESORES[0].total)} pólizas</strong> ene-oct — el núcleo de asesores dedicados sostiene la conversión más alta del portafolio, pero el resto del equipo también aporta (${fmt(AUTOGESTION_ASESORES[4].total)} ventas).</span>
        </div>
      </div>

      <div class="panel" style="padding:8px 12px; display:flex; flex-direction:column; min-height:0; overflow:hidden">

        <h3 style="margin-bottom:4px; padding-bottom:2px; font-size:.68rem">${icon('trending-up',{size:13})} Crecimiento mensual de ventas</h3>
        <div style="display:flex; align-items:flex-end; gap:5px; flex:1 1 0; min-height:65px; padding:0 6px; margin-bottom:4px">
          ${AUTOGESTION_MESES.map((m,i) => {
            const h = Math.max(Math.round(m.ventas / maxVentas * 100), 8);
            return `<div style="flex:1; display:flex; flex-direction:column; align-items:center; height:100%; justify-content:flex-end">
              <span style="font-size:.62rem;font-weight:800;color:var(--blue);margin-bottom:1px;line-height:1">${fmt(m.ventas)}</span>
              ${crec[i] ? `<span style="font-size:.52rem;font-weight:700;color:var(--teal);margin-bottom:1px">+${crec[i]}%</span>` : '<span style="font-size:.52rem;margin-bottom:1px">&nbsp;</span>'}
              <div style="width:100%;height:${h}%;background:linear-gradient(180deg,#5AE280 0%,#00CD93 100%);border-radius:3px 3px 0 0;min-height:6px;transition:height .4s ease"></div>
              <span style="font-size:.58rem;font-weight:700;color:var(--gray3);margin-top:3px">${m.mes}</span>
            </div>`;
          }).join('')}
        </div>
        <div style="font-size:.42rem; color:var(--gray3); margin:-2px 0 2px; text-align:right">Oct: el volumen sigue disparado (36.018 registros, +120 % vs sep) y la conversión sigue cayendo (13,4 % vs 15,1 % sep) — misma dilución por calidad de base.</div>

        <h3 style="margin:6px 0 2px; padding-bottom:1px; font-size:.68rem">${icon('ban',{size:12})} ¿Por qué se descartaron? (tipificación rechazos)</h3>
        <div style="display:flex; flex-direction:column; gap:2px; flex:1 1 0; min-height:0; justify-content:space-evenly">
          ${AUTOGESTION_DESCARTES.map(d => {
            const w = Math.round(d.registros / maxDescarte * 65) + 15;
            return `<div style="display:flex; align-items:center; gap:3px">
              <span style="flex:0 0 115px; font-size:.48rem; color:var(--gray3); text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis">${d.motivo}</span>
              <div style="flex:1; height:6px; background:rgba(255,107,53,.12); border-radius:3px; overflow:hidden">
                <div style="width:${w}%; height:100%; border-radius:3px; background:linear-gradient(90deg,var(--warn),#ff8c5a)"></div>
              </div>
              <span style="flex:0 0 25px; font-size:.48rem; font-weight:700; color:var(--blue); text-align:right">${d.pct}%</span>
            </div>`;
          }).join('')}
        </div>
        <div style="font-size:.45rem; color:var(--gray3); margin-top:2px; text-align:right">${fmtPct(pctRechGral)} de la base total · ${fmt(totalRech)} registros descartados</div>

        <div style="font-size:.6rem; font-weight:700; color:var(--gray3); text-transform:uppercase; letter-spacing:.03em; margin:6px 0 3px">${icon('compass',{size:13})} Qué cambió en la gestión</div>
        <div style="display:flex; align-items:stretch; gap:3px">
          ${[
            ['users',     'Ene–Feb', 'Sin focalizar', null],
            ['user-plus', 'Mar',     'Foco: 3 asesores', null],
            ['repeat',    'Abr–May', 'Sobremarcación OCM', null],
            ['user-plus', 'Jun',     '+1 asesor (4)', null],
            ['trophy',    'Jul',     `Pico histórico: ${fmt(AUTOGESTION_MESES[6].ventas)} ventas`, 'máximo del año'],
            ['trending-up', 'Ago–Oct', 'Volumen sigue alto (36.018 en oct), conversión se ajusta', `aun así, ${multProm.toFixed(1).replace('.', ',')}× mejor que el canal`],
          ].map(([ic,fecha,titulo,sub],i)=>`
            ${i>0?'<div style="align-self:center; color:var(--teal); font-weight:800; font-size:.8rem; flex-shrink:0">→</div>':''}
            <div style="flex:1; display:flex; flex-direction:column; justify-content:center; background:rgba(0,205,147,.07); border:1px solid rgba(0,205,147,.25); border-radius:5px; padding:3px 2px; text-align:center">
              <div style="color:var(--teal); font-size:.65rem">${icon(ic,{size:12})}</div>
              <div style="font-size:.52rem; font-weight:800; color:var(--gray3); margin-top:1px">${fecha}</div>
              <div style="font-size:.52rem; font-weight:700; color:var(--blue); line-height:1.1">${titulo}</div>
              ${sub ? `<div style="font-size:.44rem; font-weight:700; color:var(--teal); line-height:1.1; margin-top:1px">${sub}</div>` : ''}
            </div>`).join('')}
        </div>
      </div>
    </div>

    <div class="alert alert-info" style="margin:6px 0; padding:6px 14px; flex-shrink:0">
      <span class="ico">${icon('trending-up',{size:11})}</span>
      <span style="font-size:.7rem">La estrategia de cabinas dedicadas llevó las ventas de <strong>${fmt(AUTOGESTION_MESES[0].ventas)} en enero a un pico de ${fmt(maxVentas)} en ${mesPico}</strong> (<strong>+${crecEnePico}%</strong>) — ${fmt(totalVentas)} ventas acumuladas Ene-Oct.</span>
    </div>
    </div>`;
}

/* Slide: Asesores — equipo completo (Zurich + Rueda Seguro SBS + Billetera Protegida) */
function renderAsesores() {
  const el = document.getElementById('asesores-body');
  if (!el) return;

  const mesesLiq = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct'];
  const MENORES = new Set(['de','del','la','las','los','y']);
  const titleCase = s => s.toLowerCase().split(/\s+/).map((w, idx) => {
    if (!w) return '';
    if (idx > 0 && MENORES.has(w)) return w;
    return w[0].toUpperCase() + w.slice(1);
  }).join(' ');
  const totMes = (a, i) => (a.meses[i] || 0) + (a.rsMeses ? a.rsMeses[i] : 0) + (a.bpMeses ? a.bpMeses[i] : 0);
  const totAsesor = a => mesesLiq.reduce((s, _, i) => s + totMes(a, i), 0);

  /* Todos los vendedores de planta Televentas (activos + retirados) ordenados por total;
     las ventas de personal no comercial (soporte/eventuales) se agrupan en una fila resumen
     para que el Total canal cierre exacto en 22.712 sin listarlos como asesores comerciales. */
  const PLANTA = ASESORES
    .filter(a => !a.noPlanta)
    .sort((a, b) => totAsesor(b) - totAsesor(a));
  const ACTIVOS = PLANTA.filter(a => totMes(a, 9) > 0);
  const RETIRADOS = PLANTA.filter(a => totMes(a, 9) === 0);
  const OTROS = ASESORES.filter(a => a.noPlanta);

  // class="badge" CORREGIDO (2026-11-24): sin esa clase el generador de pptx no reconoce
  // el span como píldora y fusiona su texto con el nombre del asesor en una sola caja —
  // el chip (fondo de color) queda en su sitio pero el texto "Ret./RS/BP" sale desplazado.
  const tagSBS = (txt, bg, fg) => `<span class="badge" style="display:inline-block;margin-left:3px;padding:0 3px;border-radius:3px;font-size:.42rem;font-weight:800;background:${bg};color:${fg};vertical-align:middle;line-height:1.2">${txt}</span>`;
  const sepProd = 'border-left:1.5px solid rgba(18,1,128,.16);';

  const filas = PLANTA.map((a, idx) => {
    const esTop = idx < 5;
    const esRet = totMes(a, 9) === 0;
    const total = totAsesor(a);
    const cpTot = a.cp || 0;
    const pcvTot = a.pcv || 0;
    const rsTot = a.rs || 0;
    const bpTot = a.bp || 0;
    const badges = (esRet ? tagSBS('Ret.', 'rgba(100,116,139,.15)', '#475569') : '')
                 + (rsTot >= 10 ? tagSBS('RS', 'rgba(0,119,204,.14)', '#0062a8') : '')
                 + (bpTot >= 10 ? tagSBS('BP', 'rgba(124,58,237,.14)', '#6d28d9') : '');
    const celdas = mesesLiq.map((_, i) => {
      const z = a.meses[i] || 0;
      const rs = a.rsMeses ? a.rsMeses[i] : 0;
      const bp = a.bpMeses ? a.bpMeses[i] : 0;
      const v = z + rs + bp;
      if (v === 0) return `<td class="r" style="padding:0.5px 3px;color:var(--gray2);font-size:.5rem;line-height:1.05">—</td>`;
      const meta = a.metas[i];
      const bajo = meta != null && v < meta;
      const tieneSBS = rs > 0 || bp > 0;
      const tip = tieneSBS ? ` title="Total ${v}: Zurich ${z}${rs ? ' · Rueda Seguro ' + rs : ''}${bp ? ' · Billetera ' + bp : ''}"` : '';
      const partes = [];
      if (z > 0) partes.push(bajo ? `<span style="color:#c44a1a">${z}</span>` : `${z}`);
      if (rs > 0) partes.push(`<span style="color:#0062a8;font-weight:700">${rs}</span>`);
      if (bp > 0) partes.push(`<span style="color:#6d28d9;font-weight:700">${bp}</span>`);
      const contenido = partes.join('<span style="color:var(--gray3);font-weight:400">+</span>');
      return `<td class="r"${tip} style="padding:0.5px 3px;font-size:.54rem;line-height:1.05;white-space:nowrap">${contenido}</td>`;
    }).join('');
    const rowBg = esTop ? 'background:rgba(0,205,147,.08)' : (esRet ? 'background:rgba(100,116,139,.05);color:var(--gray3)' : '');
    return `
      <tr style="${rowBg}">
        <td class="r" style="padding:0.5px 3px;color:var(--gray3);font-size:.48rem;line-height:1.05">${idx+1}</td>
        <td style="padding:0.5px 3px;font-size:.52rem;line-height:1.05;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esTop?'⭐':''}${titleCase(a.nombre)}${badges}</td>
        ${celdas}
        <td class="r" style="${sepProd}padding:0.5px 3px;font-size:.54rem;line-height:1.05;color:${cpTot?'var(--blue)':'var(--gray2)'};font-weight:${cpTot?600:400}">${cpTot ? fmt(cpTot) : '—'}</td>
        <td class="r" style="padding:0.5px 3px;font-size:.54rem;line-height:1.05;color:${pcvTot?'#008060':'var(--gray2)'};font-weight:${pcvTot?600:400}">${pcvTot ? fmt(pcvTot) : '—'}</td>
        <td class="r" style="padding:0.5px 3px;font-size:.54rem;line-height:1.05;color:${rsTot?'#0062a8':'var(--gray2)'};font-weight:${rsTot?700:400}">${rsTot ? fmt(rsTot) : '—'}</td>
        <td class="r" style="padding:0.5px 3px;font-size:.54rem;line-height:1.05;color:${bpTot?'#6d28d9':'var(--gray2)'};font-weight:${bpTot?700:400}">${bpTot ? fmt(bpTot) : '—'}</td>
        <td class="r" style="padding:0.5px 3px;font-size:.56rem;line-height:1.05"><strong>${fmt(total)}</strong></td>
      </tr>`;
  }).join('');

  const otrosMes = mesesLiq.map((_, i) => OTROS.reduce((s, a) => s + totMes(a, i), 0));
  const otrosCP = OTROS.reduce((s, a) => s + (a.cp || 0), 0);
  const otrosPCV = OTROS.reduce((s, a) => s + (a.pcv || 0), 0);
  const otrosRS = OTROS.reduce((s, a) => s + (a.rs || 0), 0);
  const otrosBP = OTROS.reduce((s, a) => s + (a.bp || 0), 0);
  const otrosTotal = otrosMes.reduce((a, b) => a + b, 0);
  const filaOtros = OTROS.length ? `
    <tr style="background:rgba(18,1,128,.04);color:var(--gray3);font-style:italic">
      <td class="r" style="padding:0.5px 3px;font-size:.48rem;line-height:1.05">+</td>
      <td style="padding:0.5px 3px;font-size:.5rem;line-height:1.05;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Otras ventas · soporte / no planta (${OTROS.length})</td>
      ${otrosMes.map(v => `<td class="r" style="padding:0.5px 3px;font-size:.52rem;line-height:1.05">${v ? fmt(v) : '—'}</td>`).join('')}
      <td class="r" style="${sepProd}padding:0.5px 3px;font-size:.52rem;line-height:1.05;color:${otrosCP?'var(--blue)':'var(--gray2)'}">${otrosCP ? fmt(otrosCP) : '—'}</td>
      <td class="r" style="padding:0.5px 3px;font-size:.52rem;line-height:1.05;color:${otrosPCV?'#008060':'var(--gray2)'}">${otrosPCV ? fmt(otrosPCV) : '—'}</td>
      <td class="r" style="padding:0.5px 3px;font-size:.52rem;line-height:1.05;color:${otrosRS?'#0062a8':'var(--gray2)'}">${otrosRS ? fmt(otrosRS) : '—'}</td>
      <td class="r" style="padding:0.5px 3px;font-size:.52rem;line-height:1.05;color:${otrosBP?'#6d28d9':'var(--gray2)'}">${otrosBP ? fmt(otrosBP) : '—'}</td>
      <td class="r" style="padding:0.5px 3px;font-size:.54rem;line-height:1.05"><strong>${fmt(otrosTotal)}</strong></td>
    </tr>` : '';

  const sumMes = mesesLiq.map((_, i) => ASESORES.reduce((s, a) => s + totMes(a, i), 0));
  const totalCP = ASESORES.reduce((s, a) => s + (a.cp || 0), 0);
  const totalPCV = ASESORES.reduce((s, a) => s + (a.pcv || 0), 0);
  const totalRS = ASESORES.reduce((s, a) => s + (a.rs || 0), 0);
  const totalBP = ASESORES.reduce((s, a) => s + (a.bp || 0), 0);
  const totalEquipo = sumMes.reduce((a, b) => a + b, 0);
  const totalZurich = totalEquipo - totalRS - totalBP;
  const top5Total = PLANTA.slice(0, 5).reduce((s, a) => s + totAsesor(a), 0);
  const top5Pct = Math.round(top5Total / totalEquipo * 100);

  /* La "Lectura del equipo" es interna de Xuma: no se muestra en la vista Vanti */
  const esVistaVanti = new URLSearchParams(location.search).get('audiencia') === 'vanti';

  el.innerHTML = `
    <div style="height:100%; display:flex; flex-direction:column; min-height:0">
    <div style="flex:1; min-height:0; overflow:hidden; display:flex">
      <div class="panel" style="flex:1; padding:6px 10px; display:flex; flex-direction:column; min-height:0; overflow:hidden">
        <h3 style="margin-bottom:2px; padding-bottom:2px; font-size:.66rem">${icon('users')} Equipo comercial Televentas (${ACTIVOS.length} activos + ${RETIRADOS.length} retirados) · acumulado ene–oct por mes y producto</h3>
        <div class="tbl-wrap" style="margin-top:0; flex:1; min-height:0; overflow-y:auto">
          <table class="tbl-compact" style="font-size:.54rem; height:100%; width:100%; table-layout:fixed">
            <colgroup>
              <col style="width:2.2%">
              <col style="width:22.2%">
              <col style="width:4.4%"><col style="width:4.4%"><col style="width:4.4%"><col style="width:4.4%"><col style="width:4.4%">
              <col style="width:4.4%"><col style="width:4.4%"><col style="width:4.8%"><col style="width:4.8%"><col style="width:6.8%">
              <col style="width:6.2%"><col style="width:5.8%"><col style="width:4.8%"><col style="width:4.6%"><col style="width:7.0%">
            </colgroup>
            <thead><tr>
              <th class="r" style="padding:1px 3px">#</th><th style="padding:1px 3px">Asesor</th>
              ${mesesLiq.map(m=>`<th class="r" style="padding:1px 3px">${m}</th>`).join('')}
              <th class="r" style="padding:1px 3px;background:var(--blue);border-left:1.5px solid rgba(255,255,255,.35)" title="Cuota Protegida">CP</th>
              <th class="r" style="padding:1px 3px;background:#008060" title="Plan Combo Vida (incl. 15 Vida+Renta)">PCV</th>
              <th class="r" style="padding:1px 3px;background:#0062a8" title="Rueda Seguro SBS">RS</th>
              <th class="r" style="padding:1px 3px;background:#6d28d9" title="Billetera Protegida">BP</th>
              <th class="r" style="padding:1px 3px">Total</th>
            </tr></thead>
            <tbody style="font-size:.54rem">
              ${filas}
              ${filaOtros}
              <tr class="total" style="font-size:.55rem">
                <td class="r" style="padding:1px 3px"></td>
                <td style="padding:1px 3px;font-weight:800">Total canal (${PLANTA.length} + soporte)</td>
                ${sumMes.map(s=>`<td class="r" style="padding:1px 3px;font-weight:800;white-space:nowrap">${fmt(s)}</td>`).join('')}
                <td class="r" style="${sepProd}padding:1px 3px;font-weight:800;color:var(--blue);white-space:nowrap">${fmt(totalCP)}</td>
                <td class="r" style="padding:1px 3px;font-weight:800;color:#008060;white-space:nowrap">${fmt(totalPCV)}</td>
                <td class="r" style="padding:1px 3px;font-weight:800;color:#0062a8;white-space:nowrap">${fmt(totalRS)}</td>
                <td class="r" style="padding:1px 3px;font-weight:800;color:#6d28d9;white-space:nowrap">${fmt(totalBP)}</td>
                <td class="r" style="padding:1px 3px;font-weight:800;white-space:nowrap">${fmt(totalEquipo)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:2px; font-size:.47rem; color:var(--gray3)">
          <span>${icon('star', { size: 9 })} Top 5 · <strong>Ret.</strong> = retirado · Naranja = bajo meta Escala 1 · <strong style="color:var(--blue)">CP</strong> = Cuota Protegida (${fmt(totalCP)}) · <strong style="color:#008060">PCV</strong> = Plan Combo Vida (${fmt(totalPCV)}) · <strong style="color:#0062a8">RS</strong> = Rueda Seguro (${fmt(totalRS)}) · <strong style="color:#6d28d9">BP</strong> = Billetera (${fmt(totalBP)}) · En cada mes: negro = Zurich, azul = RS, morado = BP</span>
        </div>
      </div>

    </div>

    <div style="display:flex; gap:10px; align-items:stretch; flex-shrink:0; margin:5px 0 6px">
      ${esVistaVanti ? '' : `
      <div class="panel" style="flex:0 0 46%; margin:0; padding:5px 12px; display:flex; flex-direction:column; gap:2px">
        <h3 style="margin:0; border:none; padding:0 0 2px; font-size:.62rem">${icon('pin')} Lectura del equipo <span style="font-weight:600; color:var(--gray3); font-size:.52rem">· asesores activos por mes</span></h3>
        <div style="display:flex; align-items:flex-end; gap:5px; flex-wrap:wrap">
          ${mesesLiq.map((m,i)=>{
            const n = ROSTER.rosterPorMes[i];
            const fill = n == null ? 'var(--gray2)' : n >= 23 ? 'var(--teal)' : n >= 20 ? 'var(--blue)' : 'var(--gray3)';
            return `<div style="text-align:center">
              <div style="width:22px;height:18px;border-radius:5px;background:${fill};color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:.56rem;margin:0 auto 1px">${n != null ? n : '—'}</div>
              <div style="font-size:.46rem;color:var(--gray3);font-weight:600">${m}</div>
            </div>`;
          }).join('')}
        </div>
        <div style="font-size:.54rem; color:var(--dark)">${icon('star', { size: 10 })} El top 5 aporta <strong>${fmt(top5Total)} pólizas (${top5Pct} %)</strong> del total del canal.</div>
      </div>`}
      <div class="alert alert-info" style="flex:1; margin:0; padding:6px 14px; display:flex; align-items:center">
        <span class="ico">${icon('trophy')}</span>
        <span style="font-size:.62rem"><strong>Un equipo que rinde:</strong> la planta comercial creció de 15 a <strong>${ACTIVOS.length} asesores activos (+${Math.round((ACTIVOS.length-15)/15*100)} %)</strong> integrando las células de Rueda Seguro (<strong style="color:#0062a8">${fmt(totalRS)}</strong>) y Billetera Protegida (<strong style="color:#6d28d9">${fmt(totalBP)}</strong>). El top 5 concentra el <strong>${top5Pct} % del canal (${fmt(top5Total)} pólizas)</strong> sobre <strong>${fmt(totalEquipo)}</strong> ventas ene–oct.</span>
      </div>
    </div>
    </div>`;
}

function renderIniciativas() {
  const el = document.getElementById('iniciativas-body');
  if (!el) return;

  const totalCampanas = INICIATIVAS_1S.reduce((s,i)=>s+i.ventas,0);
  const nVanti = INICIATIVAS_1S.filter(i=>i.origen==='Vanti').length;
  const nXuma  = INICIATIVAS_1S.filter(i=>i.origen==='Xuma').length;

  /* Línea de tiempo horizontal profesional: eje central, hitos en orden
     cronológico y bloques de texto alternando arriba/abajo.
     Ene-Jun: orden fijo (los índices 0-7 no quedaron en orden cronológico
     en el array). Jul en adelante: se agregan al final en orden de llegada,
     que ya es cronológico. */
  const orden = [0, 1, 2, 3, 4, 7, 5, 6]
    .concat(INICIATIVAS_1S.slice(8).map((_, i) => i + 8))
    .map(i => INICIATIVAS_1S[i]);

  el.style.overflow = 'hidden';
  el.innerHTML = `
    <div class="panel" style="flex:1; padding:10px 16px; display:flex; flex-direction:column; min-height:0; overflow:hidden">
      <div style="display:flex; align-items:baseline; justify-content:space-between; flex-shrink:0; border-bottom:2px solid var(--gray2); padding-bottom:6px; margin-bottom:2px">
        <h3 style="margin:0; border:none; padding:0">${icon('rocket')} Lo ejecutado en el año</h3>
        <div style="font-size:.68rem; color:var(--gray3)"><strong style="color:var(--teal)">${fmt(totalCampanas)} ventas</strong> en ${INICIATIVAS_1S.length} iniciativas · <span style="color:#c98908; font-weight:700">${nVanti} Vanti</span> · <span style="color:#009a70; font-weight:700">${nXuma} Xuma</span></div>
      </div>

      <div style="flex:1; min-height:0; position:relative; overflow:hidden">
        <div style="position:absolute; left:1.5%; right:1.5%; top:50%; height:3px; margin-top:-1.5px; border-radius:2px; background:linear-gradient(90deg, #120180, #1d02b8 55%, #00CD93)"></div>
        ${orden.map((ini, i) => {
          const x = 6.5 + i * (87 / (orden.length - 1));
          const up = i % 2 === 0;
          const cumpl = ini.meta ? Math.round(ini.ventas/ini.meta*100) : null;
          const colOr = ini.origen === 'Vanti' ? '#c98908' : '#009a70';
          return `
          <div style="position:absolute; left:${x.toFixed(2)}%; top:50%; width:13px; height:13px; transform:translate(-50%,-50%); border-radius:50%; background:${ini.origen==='Vanti'?'#f5a623':'#00CD93'}; box-shadow:0 0 0 3px #fff, 0 1px 5px rgba(18,1,128,.25); z-index:2"></div>
          <div style="position:absolute; left:${x.toFixed(2)}%; ${up?'bottom:calc(50% + 9px)':'top:calc(50% + 9px)'}; width:1.5px; height:30px; transform:translateX(-50%); background:rgba(18,1,128,.22)"></div>
          <div style="position:absolute; left:${x.toFixed(2)}%; ${up?'bottom:calc(50% + 44px)':'top:calc(50% + 44px)'}; transform:translateX(-50%); width:158px; text-align:center; z-index:2">
            <div style="font-size:.56rem; font-weight:800; letter-spacing:.08em; text-transform:uppercase; color:${colOr}">${ini.mes} · ${ini.origen}</div>
            <div style="font-size:.74rem; font-weight:800; color:var(--blue); line-height:1.2; margin:1px 0">${ini.nombre}</div>
            <div style="font-size:.66rem"><strong style="color:var(--teal)">${fmt(ini.ventas)}</strong>${ini.meta?` <span style="color:var(--gray3); font-size:.56rem">/ ${fmt(ini.meta)}</span>`:''} ${cumpl?badge(cumpl+' %', cumpl>=100?'g':'y'):''}</div>
          </div>`;
        }).join('')}
      </div>
    </div>`;
}

/* Slide: Capacitaciones — timeline vertical + análisis por sesión */
function renderCapacitaciones() {
  const el = document.getElementById('capacitaciones-body');
  if (!el) return;

  const colores = ['#ff6b35','#f5a623','#f7c948','#5ae280','#00cd93','#5b8def'];

  const CAP_ANALISIS = [
    { mes: 'Ene', items: [
      { ico: icon('compass'), tema: 'Socialización y Alineación de Estándares de Calidad Comercial',
        analisis: 'Estableció la línea base de calidad comercial unificando criterios entre los 15 asesores activos en enero. Eliminó la dispersión de evaluación que generaba inconsistencias en el cierre y reprocesos en auditoría interna.' }
    ]},
    { mes: 'Feb', items: [
      { ico: icon('handshake'), tema: 'Estandarización del Protocolo de Cierre Comercial',
        analisis: 'Abordó la principal fuga del embudo: prospectos que quedaban «en veremos» por falta de un cierre estructurado. La estandarización del paso a paso de cierre redujo llamadas inconclusas y aumentó la tasa de cierre en primera gestión.' },
      { ico: icon('shield'), tema: 'Fortalecimiento de Conocimientos del Producto Cuota Protegida',
        analisis: 'Cuota Protegida representa el 76 % de las ventas del semestre (10.534 pólizas). Se capacitaron contraargumentos para objeciones técnicas recurrentes que frenaban la conversión en este producto priorizado.' }
    ]},
    { mes: 'Mar', items: [
      { ico: icon('file-text'), tema: 'Aplicación Correcta de la Cláusula de Cobro y Autorizaciones',
        analisis: 'Errores en la cláusula de cobro generaban rechazos en la etapa de liquidación y reconsumos en calidad. Se unificó el procedimiento de autorización bancaria, asegurando el débito efectivo de la prima en primera cuota.' }
    ]},
    { mes: 'Abr', items: [
      { ico: icon('wrench'), tema: 'Implementación de Herramientas de Apoyo para la Gestión Comercial',
        analisis: 'Se dotó a los asesores de guiones digitales y calculadoras rápidas de prima en pantalla compartida. La medición post-entrenamiento mostró una reducción de ~45 segundos en el tiempo promedio de llamada sin afectar la calidad del cierre.' },
      { ico: icon('scroll-text'), tema: 'Estandarización del Guion Comercial Aprobado',
        analisis: 'Se eliminaron las variaciones individuales del discurso comercial. Cada asesor adoptó el mismo argumentario aprobado por Vanti, garantizando consistencia en la comunicación de beneficios y reduciendo desviaciones detectadas en monitoreo.' }
    ]},
    { mes: 'May', items: [
      { ico: icon('heart'), tema: 'Actualización Comercial del Producto Plan Combo Vida',
        analisis: 'Con 3.383 pólizas en el semestre (24 % del portafolio), se actualizaron coberturas y ejemplos de siniestro para fortalecer el cierre en este producto de mayor prima mensual. Se incorporaron los nuevos beneficios de la versión 2026.' },
      { ico: icon('target'), tema: 'Técnicas Efectivas para el Manejo de Objeciones Comerciales',
        analisis: 'Las objeciones «ya tengo seguro» y «es muy caro» concentran ~40 % de los rechazos en auditoría de calidad. Se entrenaron contraargumentos específicos con casos reales; asesores que aplicaron la técnica mostraron una tasa de reconversión del 12 % sobre objeciones antes perdidas.' },
      { ico: icon('clipboard-list'), tema: 'Lineamientos para la Aplicación del Guion y Control de Modificaciones',
        analisis: 'Se identificaron asesores que modificaban el guion aprobado para acelerar llamadas, afectando la calidad registrada. Se implementó un control de cambios con auditoría semanal que redujo las desviaciones no autorizadas en un 60 % durante el mes.' }
    ]},
    { mes: 'Jun', items: [
      { ico: icon('circle-check'), tema: 'Fortalecimiento del Cumplimiento de Lineamientos Operativos y de Calidad',
        analisis: 'Cierre del semestre con foco en sostenibilidad operativa. Se reforzaron los estándares de calidad justo cuando el equipo crecía de 15 a 21 asesores, asegurando que la expansión no diluyera la calidad del cierre comercial.' }
    ]},
  ];

  el.innerHTML = `
    <div style="padding:0 10px; height:100%; display:flex; flex-direction:column">
      <div class="alert alert-info" style="margin-bottom:4px; padding:4px 12px; flex-shrink:0; align-items:center; justify-content:center; text-align:center">
        <span class="ico" style="margin-top:0">${icon('graduation-cap')}</span>
        <span style="font-size:.66rem"><strong>10 capacitaciones</strong> ejecutadas por Xuma — al menos una por mes.</span>
      </div>
      <div style="flex:1; position:relative; margin:2px 0 0; display:flex; flex-direction:column; min-height:0">
        <div style="position:absolute; top:6px; bottom:6px; left:50%; width:3px; margin-left:-1.5px; border-radius:2px; background:linear-gradient(180deg,${colores.join(',')})"></div>
        ${CAP_ANALISIS.map((g, gi)=>{
          const left = gi%2===0;
          const col = colores[gi];
          return `
          <div style="position:relative; flex:1; display:flex; align-items:center; min-height:0">
            <div style="position:absolute; left:50%; top:50%; width:14px; height:14px; margin:-7px 0 0 -7px; border-radius:50%; background:${col}; box-shadow:0 0 0 3px rgba(255,255,255,.5), 0 2px 8px rgba(0,0,0,.12); z-index:2"></div>
            <div style="position:absolute; top:50%; ${left?'right':'left'}:calc(50% + 8px); width:20px; height:1.5px; background:${col}; opacity:.4"></div>
            <div style="${left?'margin-right:auto; padding-right:8px':'margin-left:auto; padding-left:8px'}; width:calc(50% - 26px)">
              <div style="background:#fff; border:1px solid ${col}25; border-radius:7px; padding:7px 12px; box-shadow:0 1px 6px rgba(0,0,0,.05)">
                <div style="display:flex; align-items:center; gap:5px; margin-bottom:2px; padding-bottom:2px; border-bottom:1px solid ${col}20">
                  <span style="font-size:.6rem; font-weight:800; color:${col}; text-transform:uppercase; letter-spacing:.06em">${g.mes}</span>
                  <span style="font-size:.52rem; color:${col}; opacity:.5">·</span>
                  <span style="font-size:.52rem; color:var(--gray3)">${g.items.length} sesión${g.items.length>1?'es':''}</span>
                </div>
                ${g.items.map((it,ii)=>`
                  <div style="margin-bottom:${ii<g.items.length-1?'4':'0'}px; padding-bottom:${ii<g.items.length-1?'3':'0'}px; ${ii<g.items.length-1?'border-bottom:1px dashed rgba(0,0,0,.05)':''}">
                    <div style="display:flex; gap:6px; align-items:center">
                      <span style="flex-shrink:0; width:18px; text-align:center; color:${col}; font-size:.6rem">${it.ico}</span>
                      <div style="font-size:.72rem; font-weight:700; color:var(--blue); line-height:1.3">${it.tema}</div>
                    </div>
                  </div>`).join('')}
              </div>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>`;
}

/* Slide: Monitoreo — full slide, detalles inline, sin grises ilegibles */
function renderMonitoreo() {
  const el = document.getElementById('monitoreo-body');
  if (!el) return;

  el.innerHTML = `
    <div style="display:flex; gap:12px; height:100%; min-height:0; padding:0 4px 8px">
      <div style="flex:1; display:flex; flex-direction:column; gap:8px; min-height:0; background:rgba(18,1,128,.03); border-radius:8px; padding:10px 14px">
        <h3 style="margin:0 0 2px; font-size:.78rem; color:var(--blue); flex-shrink:0">${icon('search', { size: 16 })} Monitoreo y acompañamiento</h3>
        ${[
          [icon('phone'),'Monitoreo semanal en vivo','Objeciones, tipificación y corrección inmediata','Se revisa en vivo cómo el asesor debate objeciones, si tipifica correctamente y se corrigen errores al momento.'],
          [icon('repeat'),'Monitoreos ocasionales','Contrastan tipificación vs. la llamada real','Auditorías puntuales en algunos meses para verificar que la tipificación registrada coincida con lo que pasó en la llamada.'],
          [icon('life-buoy'),'Kit de emergencia','Manual de objeciones desde "no interesado"','Se revisan las llamadas tipificadas "no interesado" para nutrir un manual de objeciones que guía al asesor hacia el cierre.'],
          [icon('bar-chart-3'),'Revisión semanal por asesor','Avance, proyección y KPI faltante','Seguimiento individual: cómo va cada asesor, a qué % se proyecta y qué le falta para su meta.'],
        ].map(it=>`
          <div style="background:#fff; border-radius:8px; padding:8px 12px; box-shadow:0 1px 4px rgba(18,1,128,.08); flex:1; min-height:0; display:flex; align-items:center">
            <div style="display:flex; align-items:center; gap:10px">
              <span style="flex-shrink:0; width:26px; height:26px; display:flex; align-items:center; justify-content:center; background:rgba(18,1,128,.08); border-radius:6px; color:var(--blue); font-size:.65rem">${it[0]}</span>
              <div>
                <div style="font-size:.72rem; font-weight:700; color:#120180">${it[1]}</div>
                <div style="font-size:.56rem; color:#4a4a8a; font-weight:600; margin-top:1px">${it[2]}</div>
                <div style="font-size:.56rem; color:#2a2a5a; margin-top:3px; line-height:1.5">${it[3]}</div>
              </div>
            </div>
          </div>`).join('')}
      </div>

      <div style="flex:1; display:flex; flex-direction:column; gap:8px; min-height:0; background:rgba(0,205,147,.04); border-radius:8px; padding:10px 14px">
        <h3 style="margin:0 0 2px; font-size:.78rem; color:var(--teal); flex-shrink:0">${icon('settings', { size: 16 })} Cambios de proceso (Xuma)</h3>
        ${[
          [icon('hourglass'),'Exclusiones del seguro','Menor carencia + coberturas adicionales','Se ajustaron las exclusiones dando más beneficios y menor tiempo de carencia, con el guion actualizado para incorporar la nueva asistencia.'],
          [icon('hand'),'Bienvenida autogestión','Trato preferencial y medición de experiencia','Bienvenida exclusiva para clientes que obtuvieron el crédito por autogestión, conociendo cómo perciben esta nueva forma de crédito.'],
          [icon('megaphone'),'Frase de aclaración obligatoria','El asesor deja explícito que es un seguro','Cuando el usuario cree que es solo información, el asesor debe aclarar que se está ofreciendo un seguro, para una venta más transparente.'],
          [icon('target'),'Segmentación y contactabilidad','Por localidad/edad + control de spam/DID','Cargues priorizados según mayor presencia de ventas por localidad o edad, y barrido de contactos sin respuesta más cambio de DID si el número marca como spam.'],
        ].map(it=>`
          <div style="background:#fff; border-radius:8px; padding:8px 12px; box-shadow:0 1px 4px rgba(0,205,147,.1); flex:1; min-height:0; display:flex; align-items:center">
            <div style="display:flex; align-items:center; gap:10px">
              <span style="flex-shrink:0; width:26px; height:26px; display:flex; align-items:center; justify-content:center; background:rgba(0,205,147,.1); border-radius:6px; color:var(--teal); font-size:.65rem">${it[0]}</span>
              <div>
                <div style="font-size:.72rem; font-weight:700; color:#005f4e">${it[1]}</div>
                <div style="font-size:.56rem; color:#1a7a6a; font-weight:600; margin-top:1px">${it[2]}</div>
                <div style="font-size:.56rem; color:#0a3d35; margin-top:3px; line-height:1.5">${it[3]}</div>
              </div>
            </div>
          </div>`).join('')}
      </div>
    </div>`;
}

/* Toggle genérico para tarjetas expandibles (id de detalle + id del texto "ver más") */
function toggleCard(detId, moreId) {
  const det = document.getElementById(detId);
  const more = document.getElementById(moreId);
  if (!det) return;
  const open = det.classList.toggle('open');
  if (more) more.textContent = (more.dataset.chevron !== undefined)
    ? (open ? '▴' : '▾')
    : (open ? 'Ver menos ▴' : 'Ver detalle ▾');
}

/* Slide: Contactabilidad */
function renderContactab() {
  const el = document.getElementById('contactab-body');
  if (!el) return;

  el.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:8px">
    <div class="kpi-grid" style="gap:12px">
      <div class="kpi-card green" style="padding:8px 16px">
        <div class="kpi-label">Contactabilidad promedio (1S)</div>
        <div class="kpi-val">42,4 %</div>
        <div class="kpi-sub">154.838 contactos en el semestre</div>
      </div>
      <div class="kpi-card green" style="padding:8px 16px">
        <div class="kpi-label">Pico: mayo</div>
        <div class="kpi-val">64,9 %</div>
        <div class="kpi-sub">Jun: 46,5 % (+56 % volumen gestionado)</div>
      </div>
      <div class="kpi-card" style="padding:8px 16px">
        <div class="kpi-label">Efectividad prom./contacto</div>
        <div class="kpi-val">9,0 %</div>
        <div class="kpi-sub">Promedio ene–jun (7,5–11,2 %)</div>
      </div>
      <div class="kpi-card warn" style="padding:8px 16px">
        <div class="kpi-label">Contestador (semestre)</div>
        <div class="kpi-val">~51 %</div>
        <div class="kpi-sub">Principal causa de no contacto</div>
      </div>
    </div>

    <div class="ctb-tabs" style="display:flex; gap:8px; margin-bottom:2px">
      <button class="ctb-tab active" data-tab="mes" onclick="contactabTab('mes')">${icon('phone', { size: 14 })} Por mes</button>
      <button class="ctb-tab" data-tab="campana" onclick="contactabTab('campana')">${icon('link', { size: 14 })} Por campaña</button>
    </div>

    <div class="ctb-pane active" id="ctb-pane-mes">
    <div class="two-col" style="gap:10px">
      <div class="panel" style="padding:8px 16px">
        <h3 style="margin-bottom:6px; padding-bottom:5px">${icon('phone')} Contactabilidad por mes</h3>
        <div class="chart-wrap chart-compact">
          ${DATA.meses.map((m,i)=>{
            const pct = DATA.contactabilidad[i].toFixed(0)+'%';
            return `
              <div class="bar-row">
                <span class="bar-label">${m}</span>
                <div class="bar-track">
                  <div class="bar-fill teal" data-w="${pct}" style="width:0"></div>
                </div>
                <span class="bar-val">${DATA.contactabilidad[i].toFixed(1).replace('.',',')} %</span>
              </div>`;
          }).join('')}
        </div>
      </div>

      <div class="panel" style="padding:8px 16px">
        <h3 style="margin-bottom:6px; padding-bottom:5px">${icon('lightbulb')} Efectividad sobre contactados</h3>
        <div class="tbl-wrap" style="margin-top:0">
          <table class="tbl-compact">
            <thead><tr>
              <th>Mes</th><th class="r">Contactados</th>
              <th class="r">Ventas</th><th class="r">Efect.</th>
            </tr></thead>
            <tbody>
              ${DATA.meses.map((m,i)=>{
                const efect = DATA.ventasLiq[i] / DATA.contactados[i] * 100;
                return `
                <tr>
                  <td><strong>${m}</strong></td>
                  <td class="r">${fmt(DATA.contactados[i])}</td>
                  <td class="r">${fmt(DATA.ventasLiq[i])}</td>
                  <td class="r">${badge(fmtPct(efect), efect>=9?'g':efect>=7?'y':'r')}</td>
                </tr>`;}).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="alert alert-info" style="margin-top:10px; padding:8px 14px">
      <span class="ico">${icon('pin')}</span>
      <span><strong>Lo importante:</strong> entre enero (22 %) y mayo (65 %) triplicamos la contactabilidad sin cambiar quién llamamos, solo <strong>cómo y cuándo</strong>. Eso sostuvo el nivel de ventas pese a que la base apta cayó un 62 %. <strong>Lectura:</strong> el calendario, horarios y estrategia de llamadas son tan poderosos como la base misma. Febrero y junio bajan porque cambia el mix de campañas (vimos esto arriba). En el 2S, Isaac propone seguir con análisis por franja horaria para identificar ventanas óptimas.</span>
    </div>
    </div>

    <div class="ctb-pane" id="ctb-pane-campana">
    <div class="panel" style="padding:12px 16px">
      <h3 style="margin-bottom:8px; padding-bottom:6px">${icon('link')} Cruce con campañas: el mix explica gran parte de la mejora</h3>
      <div class="tbl-wrap" style="margin-top:0">
        <table class="tbl-compact">
          <thead><tr>
            <th>Campaña</th><th class="r">Contactabilidad</th>
            <th class="r">Conv./contacto</th><th class="r">Perfil</th>
          </tr></thead>
          <tbody>
            ${CAMPANAS.map(c=>`
              <tr>
                <td><strong>${c.nombre}</strong></td>
                <td class="r">${badge(c.contactab, c.perfil==='Excelente'?'g':c.perfil==='Moderado'?'y':'r')}</td>
                <td class="r">${c.conv}</td>
                <td class="r">${badge(c.perfil, c.perfil==='Excelente'?'g':c.perfil==='Moderado'?'y':'r')}</td>
              </tr>`).join('')}
          </tbody>
          </table>
        </div>
        <div style="font-size:.6rem; color:var(--gray3); margin-top:4px; line-height:1.3">Las ventas en base (operativo) no incluyen campañas fuera de base como Microseguro Activo (<strong>1.462 pólizas</strong>). La liquidación consolida ambos orígenes.</div>
      <div class="alert alert-info" style="margin-top:10px">
        <span class="ico">${icon('lightbulb')}</span>
        <span><strong>Clave:</strong> Los números en el calendario cambian según qué tipo de cliente estamos llamando. Cuando trabajamos con gente que ya nos conoce (CP y Autogestión) los contactamos unas 4 veces mejor (73-79 %) que números nuevos en Masiva Voluntarios (19 %). <strong>Implicación:</strong> mejorar contactabilidad no es solo cuestión de horarios — es el tipo de base. Mejor calidad de números = mejores resultados.</span>
      </div>
    </div>
    </div>
    </div>`;
}

function contactabTab(name) {
  document.querySelectorAll('.ctb-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
  document.querySelectorAll('.ctb-pane').forEach(p => p.classList.remove('active'));
  document.getElementById(`ctb-pane-${name}`).classList.add('active');
}

/* Slide: Infraestructura telefónica Tigo vs. Movistar
   Fuente: reporte_contactabilidad.md (628.406 llamadas, 3,01 M logs OCM),
   cruzado con los indicadores operativos del semestre (Manager Performance). */
function renderTelefonia() {
  const el = document.getElementById('telefonia-body');
  if (!el) return;

  const OPS = [
    { op: 'Tigo', tag: 'principal', llamadas: 173548, contactos: 123243, contactab: 71.0, caidas: 1.3, ventas: 2426, cls: 'teal' },
    { op: 'Movistar', tag: 'backup', llamadas: 448057, contactos: 114901, contactab: 25.6, caidas: 15.1, ventas: 6370, cls: 'warn' },
  ];
  el.innerHTML = `
    <div class="kpi-grid" style="gap:12px">
      <div class="kpi-card" style="padding:10px 16px">
        <div class="kpi-label">Llamadas analizadas</div>
        <div class="kpi-val">628.406</div>
        <div class="kpi-sub">13.516 teléfonos · 972 barrios de Bogotá</div>
      </div>
      <div class="kpi-card green" style="padding:10px 16px">
        <div class="kpi-label">Contactabilidad telefónica</div>
        <div class="kpi-val">38,9 %</div>
        <div class="kpi-sub">Consistente con el 42,4 % operativo del 1S</div>
      </div>
      <div class="kpi-card warn" style="padding:10px 16px">
        <div class="kpi-label">Caídas de troncal</div>
        <div class="kpi-val">69.740</div>
        <div class="kpi-sub">11,1 % de las llamadas se pierden por infraestructura</div>
      </div>
      <div class="kpi-card warn" style="padding:10px 16px">
        <div class="kpi-label">Fallas de red Movistar</div>
        <div class="kpi-val">17,1 %</div>
        <div class="kpi-sub">Congestión 9,96 % + rechazo 7,13 % (Tigo: 0,86 %)</div>
      </div>
    </div>

    <div class="tele-tabs" style="display:flex; gap:8px; margin:10px 0 8px">
      <button class="tele-tab active" data-tab="resumen" onclick="telefoniaTab('resumen')">${icon('radio-tower', { size: 14 })} Tigo vs. Movistar</button>
      <button class="tele-tab" data-tab="zonas" onclick="telefoniaTab('zonas')">${icon('map-pin', { size: 14 })} Zonas críticas por barrio</button>
    </div>

    <div class="tele-pane active" id="tele-pane-resumen">
    <div class="two-col" style="gap:14px">
      <div class="panel" style="padding:12px 16px">
        <h3 style="margin-bottom:6px; padding-bottom:5px">${icon('radio-tower')} Tigo vs. Movistar · volumen, contacto y caídas</h3>
        <div style="display:flex; flex-direction:column; gap:12px; margin-top:2px">
          ${OPS.map(o=>`
            <div>
              <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:5px">
                <span style="font-weight:800; font-size:.86rem; color:var(--blue)">${o.op} <span style="font-weight:600; font-size:.66rem; color:var(--gray3); text-transform:uppercase">(${o.tag})</span></span>
                <span style="font-size:.68rem; color:var(--gray3)">${fmt(o.llamadas)} llamadas</span>
              </div>
              <div class="bar-row" style="margin-bottom:5px">
                <span class="bar-label" style="width:78px">Contacto</span>
                <div class="bar-track">
                  <div class="bar-fill ${o.cls==='teal'?'teal':''}" data-w="${o.contactab}%" style="width:0; ${o.cls==='warn'?'background:linear-gradient(90deg,#e05320,#ff6b35)':''}"></div>
                </div>
                <span class="bar-val">${o.contactab.toFixed(1).replace('.',',')} %</span>
              </div>
              <div class="bar-row">
                <span class="bar-label" style="width:78px">Caídas red</span>
                <div class="bar-track">
                  <div class="bar-fill" data-w="${Math.max(o.caidas,4)}%" style="width:0; background:${o.caidas>5?'linear-gradient(90deg,#c0392b,#e05320)':'linear-gradient(90deg,var(--teal),var(--green))'}"></div>
                </div>
                <span class="bar-val">${o.caidas.toFixed(1).replace('.',',')} %</span>
              </div>
            </div>`).join('')}
        </div>
        <div class="alert alert-warn" style="margin-top:10px; padding:8px 14px">
          <span class="ico">${icon('alert-circle')}</span>
          <span>El <strong>backup (Movistar) carga el 71 % del tráfico</strong> con la red menos estable de las dos: pierde 17 de cada 100 llamadas por congestión o rechazo de troncal, frente a 0,86 % en Tigo.</span>
        </div>
      </div>

      <div class="panel" style="padding:12px 16px">
        <h3 style="margin-bottom:6px; padding-bottom:5px">${icon('link')} Potencial de recuperación (si las caídas se cursan por Tigo)</h3>
        <div style="display:flex; align-items:stretch; gap:8px; margin:10px 0 6px">
          ${[
            ['Hoy', '69.740', 'caídas de troncal (backup Movistar)'],
            ['Recuperable', '≈ 49.500', 'contactos, a la tasa de Tigo (71 %)'],
            ['Potencial', '≈ 4.450', 'ventas, a la efectividad histórica (9,0 %)'],
          ].map(([paso, cifra, det], i)=>`
            ${i>0?'<div style="align-self:center; color:var(--teal); font-weight:800; font-size:1.2rem; flex-shrink:0">→</div>':''}
            <div style="flex:1; display:flex; flex-direction:column; justify-content:center; background:rgba(0,205,147,.07); border:1px solid rgba(0,205,147,.3); border-radius:10px; padding:10px 8px; text-align:center; min-height:86px">
              <div style="font-size:.6rem; font-weight:800; color:var(--teal); letter-spacing:.05em; text-transform:uppercase; margin-bottom:3px">${paso}</div>
              <div style="font-size:1.1rem; font-weight:800; color:var(--blue); line-height:1; margin-bottom:4px">${cifra}</div>
              <div style="font-size:.6rem; color:var(--gray3); line-height:1.35">${det}</div>
            </div>`).join('')}
        </div>
        <div style="font-size:.6rem; color:var(--gray3); text-align:center; margin-bottom:10px">Estimación con la efectividad del semestre; validar con Isaac el período de la muestra.</div>

        <div class="alert alert-info" style="margin-bottom:0; padding:8px 14px">
          <span class="ico">${icon('pin')}</span>
          <span style="font-size:.72rem">Del 57,6 % de "no contacto", al menos <strong>69.740 llamadas (11,1 %)</strong> nunca se cursaron por fallas de red. <strong>Hipótesis a validar con Isaac:</strong> parte de ese insumo termina descartándose luego como "re-enviado" — cruce pendiente de confirmar registro por registro.</span>
        </div>

        <div style="margin-top:12px">
          <div style="font-size:.68rem; font-weight:800; color:var(--blue); letter-spacing:.06em; margin-bottom:6px">${icon('clipboard-list', { size: 14 })} ACCIONES PROPUESTAS (frente tecnológico 2S)</div>
          <ul class="check-list" style="gap:5px">
            <li style="font-size:.72rem">Rebalancear troncales hacia Tigo en zonas periféricas (San Cristóbal, Ciudad Bolívar)</li>
            <li style="font-size:.72rem">Auditoría formal a Movistar: códigos 34 (congestión) y 21 (rechazo)</li>
            <li style="font-size:.72rem">Enrutamiento dinámico: salida obligada por Tigo donde Movistar falla &gt;17 %</li>
          </ul>
        </div>
      </div>
    </div>
    </div>

    <div class="tele-pane" id="tele-pane-zonas">
    <div class="panel">
      <h3>${icon('map-pin')} Zonas críticas de Bogotá · fallas de red por barrio</h3>
      <div class="two-col" style="gap:16px">
        <div>
          <div style="font-size:.72rem; font-weight:800; color:var(--blue); margin-bottom:6px">San Cristóbal — 32.619 llamadas <span style="font-weight:600; color:var(--gray3)">(Tigo 71,9 % contacto · Movistar 24,1 % contacto)</span></div>
          <div class="tbl-wrap" style="margin-top:0">
            <table style="font-size:.7rem">
              <thead><tr><th>Barrio</th><th class="r">Llam.</th><th class="r">Tigo caída</th><th class="r">Movistar caída</th></tr></thead>
              <tbody>
                <tr><td>La Gloria Occidental</td><td class="r">3.346</td><td class="r">4,1 %</td><td class="r">${badge('15,6 %','r')}</td></tr>
                <tr><td>Bello Horizonte</td><td class="r">2.384</td><td class="r">0,3 %</td><td class="r">${badge('17,6 %','r')}</td></tr>
                <tr><td>Calvo Sur</td><td class="r">1.021</td><td class="r">1,3 %</td><td class="r">${badge('19,0 %','r')}</td></tr>
              </tbody>
            </table>
          </div>
        </div>
        <div>
          <div style="font-size:.72rem; font-weight:800; color:var(--blue); margin-bottom:6px">Ciudad Bolívar — 28.819 llamadas <span style="font-weight:600; color:var(--gray3)">(Tigo 72,4 % contacto · Movistar 25,7 % contacto)</span></div>
          <div class="tbl-wrap" style="margin-top:0">
            <table style="font-size:.7rem">
              <thead><tr><th>Barrio</th><th class="r">Llam.</th><th class="r">Tigo caída</th><th class="r">Movistar caída</th></tr></thead>
              <tbody>
                <tr><td>Arborizadora Alta</td><td class="r">4.546</td><td class="r">1,4 %</td><td class="r">${badge('15,0 %','r')}</td></tr>
                <tr><td>El Mochuelo</td><td class="r">531</td><td class="r">1,4 %</td><td class="r">${badge('20,9 %','r')}</td></tr>
                <tr><td>El Tesoro</td><td class="r">566</td><td class="r">0,0 %</td><td class="r">${badge('19,4 %','r')}</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
    </div>`;
}

function telefoniaTab(name) {
  document.querySelectorAll('.tele-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
  document.querySelectorAll('.tele-pane').forEach(p => p.classList.remove('active'));
  document.getElementById(`tele-pane-${name}`).classList.add('active');
}

/* Slide: Descarte */
function renderDescarte() {
  const el = document.getElementById('descarte-body');
  if (!el) return;

  el.innerHTML = `
    <div class="two-col">
      <div class="panel">
        <h3>${icon('ban')} Motivos de rechazo de base (semestre ene–jun)</h3>
        <div class="chart-wrap">
          ${DESCARTE_MOTIVOS.map(d=>`
            <div class="bar-row">
              <span class="bar-label" style="width:160px; font-size:.68rem">${d.motivo}</span>
              <div class="bar-track">
                <div class="bar-fill warn" data-w="${d.pct}%" style="width:0; background:linear-gradient(90deg,#e05320,#ff6b35)"></div>
              </div>
              <span class="bar-val">${d.pct} %</span>
            </div>`).join('')}
        </div>
        <div class="alert alert-warn" style="margin-top:16px">
          <span class="ico">${icon('alert-circle')}</span>
          <span>El 78 % del descarte es estructural: bases repetidas + producto activo. <strong>Isaac lo confirma:</strong> se gestionan registros contingentes por falta de insumo oportuno, y al llegar el insumo real la mayoría ya tiene el producto o fue re-enviada en el mismo período (&lt;1 mes).</span>
        </div>
      </div>

      <div class="panel">
        <h3>${icon('calendar-days')} Evolución del rechazo de base</h3>
        <div class="tbl-wrap" style="margin-top:0">
          <table>
            <thead><tr>
              <th>Mes</th><th class="r">Recibidos</th>
              <th class="r">Rechazados</th><th class="r">% Rechazo</th>
            </tr></thead>
            <tbody>
              ${DATA.meses.map((m,i)=>`
                <tr>
                  <td><strong>${m}</strong></td>
                  <td class="r">${fmt(DATA.registros[i])}</td>
                  <td class="r">${fmt(DATA.rechazados[i])}</td>
                  <td class="r">${badge(fmtPct(DATA.pctRechazo[i]), DATA.pctRechazo[i]>65?'r':DATA.pctRechazo[i]>50?'y':'g')}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
        <div class="panel" style="margin-top:14px; border-left:4px solid var(--teal); padding:14px 16px; box-shadow:none">
          <h3 style="border:none; padding:0; margin-bottom:8px; color:var(--teal)">${icon('lightbulb')} Recomendaciones de mejora</h3>
          <ul class="check-list">
            <li>Implementar deduplicación de contratos antes del envío de la base</li>
            <li>Excluir automáticamente clientes con producto activo (CP / Microseguro)</li>
            <li>Añadir campo "último envío" para evitar reenvío en ≤90 días</li>
            <li>Priorizar campañas "Bienvenidas CP" sobre "Masiva Voluntarios"</li>
          </ul>
        </div>
      </div>
    </div>`;
}

/* Slide: Proyección 3.000 ventas/mes */
function renderProyeccion() {
  const el = document.getElementById('proyeccion-body');
  if (!el) return;

  const totalEquipoJun = 18; // metas diferenciadas ya en archivo
  const metaAgregJun   = METAS_JUN.reduce((s,a)=>s+a.e1,0);

  el.innerHTML = `
    <div class="kpi-grid" style="gap:12px">
      <div class="kpi-card" style="padding:8px 16px">
        <div class="kpi-label">Meta mensual objetivo</div>
        <div class="kpi-val">3.000</div>
        <div class="kpi-sub">Pólizas / mes</div>
      </div>
      <div class="kpi-card warn" style="padding:8px 16px">
        <div class="kpi-label">Registros requeridos (estimado)</div>
        <div class="kpi-val">~200K</div>
        <div class="kpi-sub">Con indicadores históricos ene–jun</div>
      </div>
      <div class="kpi-card green" style="padding:8px 16px">
        <div class="kpi-label">Palanca principal</div>
        <div class="kpi-val">Base limpia</div>
        <div class="kpi-sub">Reducir rechazo del 60 % del semestre</div>
      </div>
      <div class="kpi-card" style="padding:8px 16px">
        <div class="kpi-label">Meta agregada equipo Jun</div>
        <div class="kpi-val">${fmt(metaAgregJun)}</div>
        <div class="kpi-sub">${totalEquipoJun} asesores activos · E1 diferenciada</div>
      </div>
    </div>

    <div class="proy-tabs" style="display:flex; gap:8px; margin:8px 0 6px">
      <button class="proy-tab active" data-tab="calc" onclick="proyeccionTab('calc')">${icon('calculator', { size: 14 })} Cálculo histórico</button>
      <button class="proy-tab" data-tab="escenario" onclick="proyeccionTab('escenario')">${icon('rocket', { size: 14 })} Escenario recomendado</button>
    </div>

    <div class="proy-pane active" id="proy-pane-calc">
      <div class="panel" style="padding:14px 18px">
        <h3 style="margin-bottom:8px; padding-bottom:6px">${icon('calculator')} Cálculo con indicadores históricos (semestre ene–jun)</h3>
        <div class="tbl-wrap" style="margin-top:0">
          <table class="tbl-compact">
            <thead><tr><th>Parámetro</th><th class="r">Valor histórico</th><th class="r">Insumo para 3.000</th></tr></thead>
            <tbody>
              <tr><td>Meta ventas/mes</td><td class="r">—</td><td class="r"><strong>3.000</strong></td></tr>
              <tr><td>Efectividad / contactados</td><td class="r">8,99 %</td><td class="r">÷ 8,99 % = <strong>33.370</strong> contactos</td></tr>
              <tr><td>Contactabilidad</td><td class="r">42,4 %</td><td class="r">÷ 42,4 % = <strong>78.700</strong> gestionados</td></tr>
              <tr><td>% Gestión sobre aptos</td><td class="r">97,9 %</td><td class="r">÷ 97,9 % = <strong>80.400</strong> aptos</td></tr>
              <tr><td>% Aptos (1–rechazo)</td><td class="r">40,5 %</td><td class="r">÷ 40,5 % = <strong>~198.600</strong> recibidos</td></tr>
              <tr class="total"><td colspan="2">${icon('package')} Registros mínimos requeridos/mes</td><td class="r">190.000–210.000</td></tr>
            </tbody>
          </table>
        </div>

        <!-- ESQUEMA DE COMISIONES RESUMEN -->
        <div style="margin-top:10px">
          <div style="font-size:.7rem; font-weight:800; color:var(--blue); letter-spacing:.06em; margin-bottom:5px">ESQUEMA COMISIONES 1S — EVOLUCIÓN</div>
          <div style="display:flex; flex-direction:column; gap:2px">
            ${ESQUEMA_MESES.map(e=>{
              const hasVolante = e.volante ? `<span style="color:var(--teal);font-weight:700"> + Volante ${e.volante} pól.</span>` : '';
              const bgCol = e.novedades.includes('sube')||e.novedades.includes('diferenciadas')||e.novedades.includes('Volante') ? 'rgba(0,205,147,.08)' : 'transparent';
              return `<div style="display:flex;gap:8px;align-items:baseline;font-size:.68rem;padding:2px 6px;border-radius:6px;background:${bgCol}">
                <span style="font-weight:800;color:var(--blue);min-width:28px">${e.mes}</span>
                <span>E1 <strong>${e.e1meta}</strong> pol. con bonificación base${hasVolante}</span>
                ${e.novedades!=='Sin cambios'?`<span style="color:var(--gray3);font-style:italic;font-size:.64rem">← ${e.novedades}</span>`:''}
              </div>`;
            }).join('')}
          </div>
        </div>
      </div>
    </div>

    <div class="proy-pane" id="proy-pane-escenario">
      <div class="panel" style="padding:6px 16px">
        <h3 style="margin-bottom:2px; padding-bottom:2px">${icon('rocket')} Escenario con base depurada (recomendado)</h3>

        <!-- Flujo de 3 pasos -->
        <div style="display:flex; align-items:stretch; gap:8px; margin:4px 0">
          ${[
            ['Paso 1 · Depurar', '60 % → 35 %', 'de rechazo, excluyendo re-envíos y producto activo'],
            ['Paso 2 · Aptos', '62K → 110K', 'registros aptos/mes con los mismos ~170K recibidos'],
            ['Paso 3 · Ventas', '≈ 4.380', 'ventas/mes potenciales — supera la meta de 3.000'],
          ].map(([paso, cifra, det], i)=>`
            ${i>0?'<div style="align-self:center; color:var(--teal); font-weight:800; font-size:1.1rem; flex-shrink:0">→</div>':''}
            <div style="flex:1; display:flex; flex-direction:column; justify-content:center; background:rgba(0,205,147,.07); border:1px solid rgba(0,205,147,.3); border-radius:10px; padding:6px 10px; text-align:center; min-height:60px">
              <div style="font-size:.58rem; font-weight:800; color:var(--teal); letter-spacing:.05em; text-transform:uppercase; margin-bottom:2px">${paso}</div>
              <div style="font-size:.98rem; font-weight:800; color:var(--blue); line-height:1; margin-bottom:2px">${cifra}</div>
              <div style="font-size:.58rem; color:var(--gray3); line-height:1.25">${det}</div>
            </div>`).join('')}
        </div>
        <div style="font-size:.6rem; color:var(--gray3); text-align:center; margin-bottom:2px">Premisas del cálculo: 97,8 % gestión · 45 % contactabilidad · 9,0 % conversión (históricos 1S)</div>

        <!-- Notas complementarias -->
        <ul class="check-list" style="gap:1px; margin:2px 0">
          <li style="font-size:.68rem"><strong>Validado por Isaac:</strong> la deduplicación en origen es viable (registro del distribuidor + validación de fuentes). Su meta de corto plazo: rechazo <strong>≤ 50 %</strong> como escalón intermedio hacia el 35 %.</li>
          <li style="font-size:.68rem">Priorizar <strong>Bienvenidas CP</strong> y <strong>Autogestión</strong> (conversión 17–33 % sobre contacto) reduce el volumen necesario a la mitad.</li>
          <li style="font-size:.68rem">Capacidad del equipo: meta agregada jun = <strong>${fmt(metaAgregJun)} pólizas</strong> (${totalEquipoJun} asesores, ${Math.round(metaAgregJun/totalEquipoJun)} pol/asesor). Para 3.000 → <strong>~150 pol/asesor con 20 asesores</strong>.</li>
        </ul>

        <!-- KPIs propuestos 2S -->
        <div style="margin-top:4px">
          <div style="font-size:.64rem; font-weight:800; color:var(--blue); letter-spacing:.06em; margin-bottom:2px">${icon('ruler', { size: 14 })} KPIs PROPUESTOS PARA EL SEGUIMIENTO 2S</div>
          <div class="tbl-wrap" style="margin-top:0">
            <table class="tbl-compact">
              <thead><tr><th>KPI</th><th>Fórmula</th><th class="r">Meta 2S</th></tr></thead>
              <tbody>
                ${[
                  ['Pólizas equipo/mes', 'Total ventas (liquidación)', '≥ 3.000 (dic)'],
                  ['Cumplimiento E1',    'Asesores ≥ meta / total',    '≥ 90 %'],
                  ['Productividad',      'Pólizas / asesor activo',    '≥ 140'],
                  ['% Rechazo base',     'Rechazados / recibidos',     '< 40 %'],
                  ['Contactabilidad',    'Contactados / gestionados',  '≥ 55 %'],
                ].map(([kpi,formula,meta])=>`
                  <tr>
                    <td><strong>${kpi}</strong></td>
                    <td style="color:var(--gray3)">${formula}</td>
                    <td class="r"><strong style="color:var(--teal)">${meta}</strong></td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="alert alert-info" style="margin-top:2px; padding:4px 14px">
          <span class="ico">${icon('pin')}</span>
          <span style="font-size:.7rem">El camino a 3.000 pasa más por <strong>calidad y depuración de base</strong> que por aumentar el volumen bruto de registros. Cálculo con el semestre completo (ene–jun), liquidación de junio ya incluida.</span>
        </div>
      </div>
    </div>`;
}

function proyeccionTab(name) {
  document.querySelectorAll('.proy-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
  document.querySelectorAll('.proy-pane').forEach(p => p.classList.remove('active'));
  document.getElementById(`proy-pane-${name}`).classList.add('active');
}

/* Slide: Estrategia 2S */
function renderEstrategia() {
  const el = document.getElementById('estrategia-body');
  if (!el) return;

  el.innerHTML = `
    <div class="panel">
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:12px">
        <h3 style="margin:0; border:none; padding:0">${icon('target')} Estrategia Comercial 2S 2026</h3>
        <div class="strategy-tabs">
          <button class="strategy-tab active" data-tab="ini" onclick="estrategiaTab('ini')">${icon('lightbulb', { size: 14 })} Iniciativas</button>
          <button class="strategy-tab" data-tab="cron" onclick="estrategiaTab('cron')">${icon('calendar', { size: 14 })} Cronograma</button>
          <button class="strategy-tab" data-tab="kpi" onclick="estrategiaTab('kpi')">${icon('trending-up', { size: 14 })} KPIs</button>
        </div>
      </div>

      <!-- TAB: Iniciativas -->
      <div class="strategy-pane active" id="tab-ini">
        <div style="display:flex; flex-direction:column; gap:8px">
          ${ESTRATEGIA_INICIATIVAS.map((it, i) => `
            <div class="ini-card" onclick="toggleIni(${i})">
              <div class="ini-head">
                <span class="ini-ico" style="background:rgba(${it.color==='teal'?'0,205,147':it.color==='blue'?'18,1,128':'255,107,53'},.12); color:var(--${it.color==='warn'?'warn':it.color})">${it.ico}</span>
                <div style="flex:1; min-width:0">
                  <div class="ini-title">${it.titulo}</div>
                  <div class="ini-resumen">${it.resumen}</div>
                </div>
                <span class="ini-chevron" id="ini-chevron-${i}">▾</span>
              </div>
              <div class="ini-detalle" id="ini-detalle-${i}">${it.detalle}</div>
            </div>`).join('')}
        </div>
        <div style="margin-top:12px; padding-top:10px; border-top:1px solid var(--gray2)">
          <div style="font-size:.68rem; font-weight:800; color:var(--blue); letter-spacing:.05em; text-transform:uppercase; margin-bottom:6px">${icon('users', { size: 14 })} Recursos clave requeridos</div>
          <div style="display:flex; gap:8px; flex-wrap:wrap">
            <span class="res-chip">${icon('plus', { size: 14 })} 3 asesores nuevos en julio (→23 en operación)</span>
            <span class="res-chip">${icon('laptop', { size: 14 })} CRM con validaciones automáticas</span>
            <span class="res-chip">${icon('sparkles', { size: 14 })} Bases limpias contra producto ya activo (Vanti)</span>
          </div>
        </div>
      </div>

      <!-- TAB: Cronograma -->
      <div class="strategy-pane" id="tab-cron">
        <div class="tbl-wrap" style="margin-top:0">
          <table style="font-size:.74rem">
            <thead><tr>
              <th>Frente / Acción</th><th>Responsable</th>
              <th class="r">Jul</th><th class="r">Ago</th><th class="r">Sep</th>
              <th class="r">Oct</th><th class="r">Nov</th><th class="r">Dic</th>
            </tr></thead>
            <tbody>
              ${[
                ['Control de tiempos', 'Isaac', [1,1,0,0,0,0]],
                ['Plan de desarrollo emocional', 'GH / Líderes', [1,1,0,0,0,0]],
                ['Bases limpias y actualizadas', 'Vanti', [1,1,1,0,0,0]],
                ['Optimización de equipos PC', 'Tecnología', [1,1,1,0,0,0]],
              ].map(([nombre, resp, meses])=>`
                <tr>
                  <td><strong>${nombre}</strong></td>
                  <td style="color:var(--gray3)">${resp}</td>
                  ${meses.map(m=>`<td class="r" style="color:${m?'var(--teal)':'var(--gray2)'}">${m?'✓':'—'}</td>`).join('')}
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- TAB: KPIs -->
      <div class="strategy-pane" id="tab-kpi">
        <div class="tbl-wrap" style="margin-top:0">
          <table style="font-size:.76rem">
            <thead><tr><th>Métrica</th><th>Definición</th><th class="r">Meta 2S</th></tr></thead>
            <tbody>
              ${[
                ['Volumen de ventas', 'Ventas liquidadas totales/mes', '≥ 3.000'],
                ['Conversión Autogestión', 'Ventas / contactos en Autogestión', '≥ 40 %'],
                ['Conversión Bienvenida CP', 'Ventas / contactos en Bienvenida', '≥ 30 %'],
                ['Escuela de ventas', 'Sesiones individuales / asesor', '1 / mes'],
              ].map(([m,d,meta])=>`
                <tr><td><strong>${m}</strong></td><td style="color:var(--gray3)">${d}</td><td class="r">${badge(meta,'g')}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
  // abre la primera iniciativa por defecto
  setTimeout(() => toggleIni(0), 50);
}

function estrategiaTab(name) {
  document.querySelectorAll('.strategy-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
  document.querySelectorAll('.strategy-pane').forEach(p => p.classList.remove('active'));
  document.getElementById(`tab-${name}`).classList.add('active');
}

function toggleIni(i) {
  const det = document.getElementById(`ini-detalle-${i}`);
  const chev = document.getElementById(`ini-chevron-${i}`);
  if (!det) return;
  const open = det.classList.toggle('open');
  chev.textContent = open ? '▴' : '▾';
}

/* Slide: Evidencias fotográficas — grid 2×2 estilo Instagram */
function renderEvidencias() {
  const el = document.getElementById('evidencias-body');
  if (!el) return;

  el.innerHTML = `
    <div style="display:grid; grid-template-columns:1fr 1fr; grid-template-rows:minmax(0,1fr) minmax(0,1fr); gap:10px; height:100%; min-height:0; padding:0 4px 8px">
      ${EVIDENCIAS.map(g => `
        <div style="background:#fff; border-radius:12px; box-shadow:0 2px 10px rgba(0,0,0,.08); overflow:hidden; display:flex; flex-direction:column; min-height:0">
          <div style="display:flex; align-items:center; gap:7px; padding:6px 10px; height:30px; flex-shrink:0">
            <div style="width:22px; height:22px; border-radius:50%; overflow:hidden; flex-shrink:0; padding:1px">
              <img src="../assets/logos/Logo_fondoAzul.png" alt="Xuma" style="width:100%;height:100%;border-radius:50%;object-fit:cover" />
            </div>
            <div style="flex:1; min-width:0">
              <div style="font-size:.62rem; font-weight:800; color:#262626; line-height:1.15">xuma_televentas</div>
              <div style="font-size:.5rem; color:var(--gray3); line-height:1.15; white-space:nowrap; overflow:hidden; text-overflow:ellipsis">${g.grupo} · ${g.mes} 2026</div>
            </div>
            <span style="color:var(--gray3); font-size:.68rem; letter-spacing:1px">•••</span>
          </div>
          <div style="display:flex; gap:2px; padding:2px; flex:1; min-height:0">
            ${g.fotos.map(f => `
              <div style="flex:1; overflow:hidden; border-radius:4px; background:#fff; display:flex; align-items:center; justify-content:center">
                <img src="${g.carpeta}${f}" alt="${g.grupo}" style="width:100%;height:100%;object-fit:contain;display:block" />
              </div>
            `).join('')}
          </div>
          <div style="padding:4px 10px 0; font-size:.68rem">❤️ &nbsp; 💬 &nbsp; ✈️</div>
          <div style="padding:1px 10px 6px; font-size:.56rem; color:var(--dark)"><strong style="font-weight:800">xuma_televentas</strong> ${g.stat} <span style="color:var(--blue);font-weight:700">${g.tag}</span></div>
        </div>`).join('')}
    </div>`;
}

function renderEvidencias2() {
  const el = document.getElementById('evidencias2-body');
  if (!el) return;

  el.innerHTML = `
    <div style="display:grid; grid-template-columns:repeat(${EVIDENCIAS_2S.length}, 1fr); gap:10px; height:100%; min-height:0; padding:0 4px 8px">
      ${EVIDENCIAS_2S.map(g => `
        <div style="background:#fff; border-radius:12px; box-shadow:0 2px 10px rgba(0,0,0,.08); overflow:hidden; display:flex; flex-direction:column; min-height:0">
          <div style="display:flex; align-items:center; gap:7px; padding:6px 10px; height:30px; flex-shrink:0">
            <div style="width:22px; height:22px; border-radius:50%; overflow:hidden; flex-shrink:0; padding:1px">
              <img src="../assets/logos/Logo_fondoAzul.png" alt="Xuma" style="width:100%;height:100%;border-radius:50%;object-fit:cover" />
            </div>
            <div style="flex:1; min-width:0">
              <div style="font-size:.62rem; font-weight:800; color:#262626; line-height:1.15">xuma_televentas</div>
              <div style="font-size:.5rem; color:var(--gray3); line-height:1.15; white-space:nowrap; overflow:hidden; text-overflow:ellipsis">${g.grupo} · ${g.mes} 2026</div>
            </div>
            <span style="color:var(--gray3); font-size:.68rem; letter-spacing:1px">•••</span>
          </div>
          <div style="display:flex; gap:2px; padding:2px; flex:1; min-height:0">
            ${g.fotos.length ? g.fotos.map(f => `
              <div style="flex:1; overflow:hidden; border-radius:4px; background:#fff; display:flex; align-items:center; justify-content:center">
                <img src="${g.carpeta}${f}" alt="${g.grupo}" style="width:100%;height:100%;object-fit:contain;display:block" />
              </div>
            `).join('') : `
              <div style="flex:1; display:flex; align-items:center; justify-content:center; background:var(--gray1); border-radius:4px; color:var(--gray3); font-size:.56rem; text-align:center; padding:8px">Foto pendiente de cargar</div>
            `}
          </div>
          <div style="padding:4px 10px 0; font-size:.68rem">❤️ &nbsp; 💬 &nbsp; ✈️</div>
          <div style="padding:1px 10px 6px; font-size:.56rem; color:var(--dark)"><strong style="font-weight:800">xuma_televentas</strong> ${g.stat} <span style="color:var(--blue);font-weight:700">${g.tag}</span></div>
        </div>`).join('')}
    </div>`;
}

/* ── NUEVAS FUNCIONES DE RENDER DETALLE DE CAMPAÑAS ──────────────── */

function renderDetalleBienvenida() {
  const data = {
    highlights: [
      { label: 'CONTACTABILIDAD PROMEDIO', val: '78,6 %', sub: 'Líder en contactabilidad del canal · vía asesor (Ene-Oct)' },
      { label: 'VENTAS TOTALES', val: '10.977', sub: 'Acumulado oficial · solo vía asesor, sin Autogestión (Ene-Oct)' },
      { label: 'CONVERSIÓN PROMEDIO', val: '20,0 %', sub: 'Alta efectividad comercial sobre contacto (Ene-Oct)' }
    ],
    notaTabla2: 'Ene-oct: Bienvenidas CP vía asesor (sin Autogestión, que tiene su propia slide), 100 % del PBI de Isaac (247.471 rec / 177.461 rech / 70.010 aptos) y ventas alineadas al acumulado oficial (10.977).',
    kpisBase: [
      { mes: 'Enero', recibidos: 14772, rechazados: 8485, pctRechazo: '57,4', aptos: 6287, contactab: '81,5', ventas: 1221, conversion: '23,8', pctVentaRec: '8,3' },
      { mes: 'Febrero', recibidos: 19573, rechazados: 11134, pctRechazo: '56,9', aptos: 8439, contactab: '79,0', ventas: 1439, conversion: '21,6', pctVentaRec: '7,4' },
      { mes: 'Marzo', recibidos: 21419, rechazados: 13486, pctRechazo: '63,0', aptos: 7933, contactab: '78,6', ventas: 1312, conversion: '21,0', pctVentaRec: '6,1' },
      { mes: 'Abril', recibidos: 19096, rechazados: 10792, pctRechazo: '56,5', aptos: 8304, contactab: '75,8', ventas: 1406, conversion: '22,3', pctVentaRec: '7,4' },
      { mes: 'Mayo', recibidos: 20067, rechazados: 13166, pctRechazo: '65,6', aptos: 6901, contactab: '83,1', ventas: 923, conversion: '16,1', pctVentaRec: '4,6' },
      { mes: 'Junio', recibidos: 19767, rechazados: 13203, pctRechazo: '66,8', aptos: 6564, contactab: '80,1', ventas: 939, conversion: '17,9', pctVentaRec: '4,8' },
      { mes: 'Julio', recibidos: 16497, rechazados: 9160, pctRechazo: '55,5', aptos: 7337, contactab: '81,1', ventas: 1464, conversion: '24,6', pctVentaRec: '8,9' },
      { mes: 'Agosto', recibidos: 22108, rechazados: 15942, pctRechazo: '72,1', aptos: 6166, contactab: '76,0', ventas: 1012, conversion: '21,6', pctVentaRec: '4,6' },
      { mes: 'Septiembre', recibidos: 34824, rechazados: 26845, pctRechazo: '77,1', aptos: 7979, contactab: '77,6', ventas: 733, conversion: '11,8', pctVentaRec: '2,1' },
      { mes: 'Octubre', recibidos: 59348, rechazados: 55248, pctRechazo: '93,1', aptos: 4100, contactab: '69,3', ventas: 528, conversion: '18,6', pctVentaRec: '0,9', tipificado: true }
    ],
    // Motivos 100 % reales mes a mes (PBI Resumen Depuracion, solo Bienvenidas CP sin Autogestión = 177.461)
    tipificacionRechazo: [
      { motivo: 'Cuota Protegida Activa', cant: 67248, pct: '37,9', realMensual: [0, 4936, 7798, 6728, 8373, 7071, 5349, 6589, 6662, 13742] },
      { motivo: 'Contrato Repetido', cant: 43443, pct: '24,5', realMensual: [1672, 2335, 2911, 2282, 1581, 2719, 1916, 4119, 8163, 15745] },
      { motivo: 'Registro Recibido Anteriormente', cant: 22925, pct: '12,9', realMensual: [0, 0, 0, 0, 987, 3075, 1100, 2788, 6961, 8014] },
      { motivo: 'Venta Punto de Venta en Mismo Archivo', cant: 16597, pct: '9,4', realMensual: [0, 0, 0, 0, 0, 0, 503, 2212, 3877, 10005] },
      { motivo: 'Registro Enviado Anteriormente', cant: 7311, pct: '4,1', realMensual: [1160, 1675, 1982, 1108, 1386, 0, 0, 0, 0, 0] },
      { motivo: 'Microseguro Activo', cant: 6465, pct: '3,6', realMensual: [5126, 1339, 0, 0, 0, 0, 0, 0, 0, 0] },
      { motivo: 'Con Gestión Previa', cant: 4747, pct: '2,7', realMensual: [0, 0, 0, 0, 0, 0, 0, 0, 0, 4747] },
      { motivo: 'Gestionado en Rueda Seguro', cant: 2217, pct: '1,2', realMensual: [0, 0, 0, 0, 0, 0, 0, 0, 485, 1732] },
      { motivo: 'Cédula Repetida', cant: 2041, pct: '1,2', realMensual: [133, 93, 85, 27, 94, 156, 196, 164, 337, 756] },
      { motivo: 'Registro con Localidad Errónea', cant: 1772, pct: '1,0', realMensual: [269, 326, 491, 429, 257, 0, 0, 0, 0, 0] },
      { motivo: 'Otros motivos menores', cant: 2695, pct: '1,5', realMensual: [125, 430, 219, 218, 488, 182, 96, 70, 360, 507] }
    ],
    // Tipificación actualizada a Ene-Oct (`bienvenida CP/detalle_cp.png`: 84.253 gestionados)
    tipificacionAptos: [
      { desc: 'CONTACTO EFECTIVO', cant: 64771, pct: '76,9', isTitle: true },
      { desc: 'Venta exitosa', cant: 11738, pct: '13,9' },
      { desc: 'No interesado por el producto', cant: 25665, pct: '30,5' },
      { desc: 'Cuelga la llamada', cant: 8455, pct: '10,0' },
      { desc: 'Agendado / llamada posterior', cant: 4822, pct: '5,7' },
      { desc: 'No es responsable del pago', cant: 4153, pct: '4,9' },
      { desc: 'Datos errados / experiencia', cant: 3064, pct: '3,6' },
      { desc: 'No interesado por el precio', cant: 1554, pct: '1,8' },
      { desc: 'Otros motivos menores', cant: 5320, pct: '6,3' },
      { desc: 'NO CONTACTO', cant: 19482, pct: '23,1', isTitle: true },
      { desc: 'Contestador automático', cant: 12673, pct: '15,0' },
      { desc: 'No contesta', cant: 4506, pct: '5,3' },
      { desc: 'Teléfono apagado / fuera de servicio', cant: 2119, pct: '2,5' },
      { desc: 'Otros no contacto', cant: 184, pct: '0,2' }
    ],
    observaciones: [
      "**Líder en contactabilidad del canal (78,6 % Ene-Oct)** en gestión vía asesor (sin duplicar Autogestión), con una conversión sostenida del **20,0 %**.",
      "**Motor de ventas del canal:** **10.977 pólizas** acumuladas Ene-Oct (528 ventas liquidadas en octubre con 18,6 % de conversión sobre contacto)."
    ]
  };
  renderCampanaDeepDive('detalle-bienvenida-body', data);
}

function renderDetalleStock() {
  const data = {
    highlights: [
      { label: 'VOLUMEN DE REGISTROS', val: '492.289', sub: 'Base de mayor dimensionamiento (Ene-Oct)' },
      { label: 'VENTAS CONSOLIDADAS', val: '5.343', sub: 'Acumulado oficial atribuido por contrato (Ene-Oct)' },
      { label: 'CONVERSIÓN PROMEDIO', val: '5,4 %', sub: 'Sobre contacto (15,9 % en octubre)' }
    ],
    notaTabla2: 'Motivos 100 % reales por mes (PBI Resumen Depuración). En julio no ingresó base nueva (las 556 ventas provienen del arrastre de la base cargada a cierre de junio).',
    kpisBase: [
      { mes: 'Enero', recibidos: 20864, rechazados: 12781, pctRechazo: '61,3', aptos: 8083, contactab: '51,1', ventas: 393, conversion: '9,5', pctVentaRec: '1,9' },
      { mes: 'Febrero', recibidos: 50266, rechazados: 25419, pctRechazo: '50,6', aptos: 24847, contactab: '36,8', ventas: 473, conversion: '5,2', pctVentaRec: '0,9' },
      { mes: 'Marzo', recibidos: 69741, rechazados: 41761, pctRechazo: '59,9', aptos: 27980, contactab: '59,2', ventas: 733, conversion: '4,4', pctVentaRec: '1,1' },
      { mes: 'Abril', recibidos: 82833, rechazados: 53460, pctRechazo: '64,5', aptos: 29373, contactab: '56,4', ventas: 480, conversion: '2,9', pctVentaRec: '0,6' },
      { mes: 'Mayo', recibidos: 82833, rechazados: 53460, pctRechazo: '64,5', aptos: 29373, contactab: '59,3', ventas: 641, conversion: '3,7', pctVentaRec: '0,8' },
      { mes: 'Junio', recibidos: 114104, rechazados: 74819, pctRechazo: '65,6', aptos: 39285, contactab: '46,2', ventas: 670, conversion: '3,7', pctVentaRec: '0,6' },
      { mes: 'Julio', recibidos: 0, rechazados: 0, pctRechazo: '—', aptos: 0, contactab: '—', ventas: 556, conversion: '—', pctVentaRec: '—' },
      { mes: 'Agosto', recibidos: 33578, rechazados: 18216, pctRechazo: '54,3', aptos: 15362, contactab: '35,5', ventas: 581, conversion: '10,7', pctVentaRec: '1,7' },
      { mes: 'Septiembre', recibidos: 33308, rechazados: 15240, pctRechazo: '45,8', aptos: 18068, contactab: '61,4', ventas: 539, conversion: '4,9', pctVentaRec: '1,6' },
      { mes: 'Octubre', recibidos: 4762, rechazados: 2315, pctRechazo: '48,6', aptos: 2447, contactab: '71,0', ventas: 277, conversion: '15,9', pctVentaRec: '5,8', tipificado: true }
    ],
    tipificacionRechazo: [
      { motivo: 'Cuota Protegida Activa', cant: 107088, pct: '36,0', realMensual: [0, 0, 28883, 15777, 15777, 25018, 0, 7669, 12029, 1935] },
      { motivo: 'Registro Enviado Anteriormente', cant: 96218, pct: '32,3', realMensual: [2476, 19713, 12441, 30794, 30794, 0, 0, 0, 0, 0] },
      { motivo: 'Registro Recibido Anteriormente', cant: 23399, pct: '7,9', realMensual: [0, 0, 0, 0, 0, 21047, 0, 64, 2197, 91] },
      { motivo: 'Dirección Repetida', cant: 19718, pct: '6,6', realMensual: [0, 0, 0, 0, 0, 19533, 0, 136, 48, 1] },
      { motivo: 'Microseguro Activo', cant: 13637, pct: '4,6', realMensual: [9127, 4510, 0, 0, 0, 0, 0, 0, 0, 0] },
      { motivo: 'Contrato Repetido', cant: 7189, pct: '2,4', realMensual: [0, 0, 0, 0, 0, 0, 0, 7189, 0, 0] },
      { motivo: 'Teléfono Repetido', cant: 7095, pct: '2,4', realMensual: [179, 0, 0, 3440, 3440, 0, 0, 19, 17, 0] },
      { motivo: 'Excede límite de edad (>80 años)', cant: 5641, pct: '1,9', realMensual: [143, 0, 21, 1214, 1214, 1952, 0, 376, 507, 214] },
      { motivo: 'Otros motivos menores', cant: 17486, pct: '5,9', realMensual: [856, 1196, 416, 2235, 2235, 7269, 0, 2763, 442, 74] }
    ],
    // Tipificación actualizada a Ene-Oct (`cuota protegida stock/deatalle_cp_stock.png`: 187.316 gestionados)
    tipificacionAptos: [
      { desc: 'CONTACTO EFECTIVO', cant: 98199, pct: '52,4', isTitle: true },
      { desc: 'Venta exitosa', cant: 3620, pct: '1,9' },
      { desc: 'No interesado por el producto', cant: 37395, pct: '20,0' },
      { desc: 'Cuelga la llamada', cant: 20697, pct: '11,1' },
      { desc: 'No es responsable del pago', cant: 8505, pct: '4,5' },
      { desc: 'Datos errados / experiencia', cant: 9792, pct: '5,2' },
      { desc: 'No interesado por el precio', cant: 4309, pct: '2,3' },
      { desc: 'Agendado / llamada posterior', cant: 3995, pct: '2,1' },
      { desc: 'Otros motivos menores', cant: 9886, pct: '5,3' },
      { desc: 'NO CONTACTO', cant: 89117, pct: '47,6', isTitle: true },
      { desc: 'Contestador automático', cant: 70462, pct: '37,6' },
      { desc: 'No contesta', cant: 12730, pct: '6,8' },
      { desc: 'Teléfono apagado / fuera de servicio', cant: 5384, pct: '2,9' },
      { desc: 'Otros no contacto', cant: 541, pct: '0,3' }
    ],
    observaciones: [
      "**Base de mayor volumen del canal** (492.289 registros Ene-Oct), con **5.343 ventas** acumuladas oficiales — en julio no ingresó base nueva pero se cerraron 556 ventas de arrastre del lote de junio.",
      "**Octubre alcanzó el récord de contactabilidad (71,0 %)** y **15,9 % de conversión** sobre contacto (277 ventas)."
    ]
  };
  renderCampanaDeepDive('detalle-stock-body', data);
}

function renderDetalleVoluntarios() {
  const data = {
    highlights: [
      { label: 'INSUMO APTO TOTAL', val: '149.763', sub: 'Base masiva para gestión del marcador (Ene-Oct)' },
      { label: 'EFECTIVIDAD EN OCTUBRE', val: '10,7 %', sub: 'Récord anual de conversión sobre contacto (314 ventas)' },
      { label: 'VENTAS CONSEGUIDAS', val: '1.492', sub: 'Acumulado oficial atribuido por contrato (Ene-Oct)' }
    ],
    notaTabla2: 'Motivos 100 % reales por mes (PBI Resumen Depuración). En julio no ingresó base nueva (las 165 ventas provienen del arrastre del lote de junio).',
    kpisBase: [
      { mes: 'Enero', recibidos: 55557, rechazados: 4225, pctRechazo: '7,6', aptos: 51332, contactab: '9,2', ventas: 42, conversion: '0,9', pctVentaRec: '0,1' },
      { mes: 'Febrero', recibidos: 24673, rechazados: 11397, pctRechazo: '46,2', aptos: 13276, contactab: '30,0', ventas: 134, conversion: '3,4', pctVentaRec: '0,5' },
      { mes: 'Marzo', recibidos: 41873, rechazados: 4562, pctRechazo: '10,9', aptos: 37311, contactab: '24,5', ventas: 65, conversion: '0,7', pctVentaRec: '0,2' },
      { mes: 'Abril', recibidos: 49232, rechazados: 48734, pctRechazo: '99,0', aptos: 498, contactab: '42,6', ventas: 151, conversion: '71,2', pctVentaRec: '0,3' },
      { mes: 'Mayo', recibidos: 49232, rechazados: 48734, pctRechazo: '99,0', aptos: 498, contactab: '43,2', ventas: 37, conversion: '17,2', pctVentaRec: '0,1' },
      { mes: 'Junio', recibidos: 34574, rechazados: 17661, pctRechazo: '51,1', aptos: 16913, contactab: '27,7', ventas: 168, conversion: '3,6', pctVentaRec: '0,5' },
      { mes: 'Julio', recibidos: 0, rechazados: 0, pctRechazo: '—', aptos: 0, contactab: '—', ventas: 165, conversion: '—', pctVentaRec: '—' },
      { mes: 'Agosto', recibidos: 44004, rechazados: 27993, pctRechazo: '63,6', aptos: 16011, contactab: '26,6', ventas: 189, conversion: '4,4', pctVentaRec: '0,4' },
      { mes: 'Septiembre', recibidos: 18579, rechazados: 9213, pctRechazo: '49,6', aptos: 9366, contactab: '67,4', ventas: 227, conversion: '3,6', pctVentaRec: '1,2' },
      { mes: 'Octubre', recibidos: 6038, rechazados: 1480, pctRechazo: '24,5', aptos: 4558, contactab: '64,2', ventas: 314, conversion: '10,7', pctVentaRec: '5,2', tipificado: true }
    ],
    // Motivos de descarte actualizados a Ene-Oct (`masiva voluntario/general_voluntario.png`: 163.306 rechazados)
    tipificacionRechazo: [
      { motivo: 'Registro Enviado Anteriormente', cant: 103752, pct: '59,6', realMensual: [2734, 10819, 4265, 42930, 42930, 0, 0, 0, 74, 0] },
      { motivo: 'Registro Recibido Anteriormente', cant: 32168, pct: '18,5', realMensual: [0, 0, 0, 0, 0, 11261, 0, 20739, 0, 168] },
      { motivo: 'Excede límite de edad (>69 años)', cant: 10246, pct: '5,9', realMensual: [0, 0, 0, 0, 0, 4495, 0, 5751, 0, 0] },
      { motivo: 'Dirección Repetida', cant: 7517, pct: '4,3', realMensual: [0, 0, 0, 0, 0, 0, 0, 0, 7517, 0] },
      { motivo: 'Supera edad para Microseguro (69 años)', cant: 5948, pct: '3,4', realMensual: [14, 0, 0, 2967, 2967, 0, 0, 0, 0, 0] },
      { motivo: 'Seguro Voluntario Activo', cant: 4510, pct: '2,6', realMensual: [0, 95, 73, 1081, 1081, 691, 0, 1489, 0, 0] },
      { motivo: 'Teléfono Vacío', cant: 2228, pct: '1,3', realMensual: [0, 0, 0, 628, 628, 889, 0, 0, 83, 0] },
      { motivo: 'Excede límite de edad (>80 años)', cant: 1103, pct: '0,6', realMensual: [0, 412, 13, 0, 0, 0, 0, 0, 73, 605] },
      { motivo: 'Otros motivos menores', cant: 6527, pct: '3,8', realMensual: [1477, 71, 211, 1128, 1128, 325, 0, 14, 1466, 707] }
    ],
    // Tipificación actualizada a Ene-Oct (`masiva voluntario/detalle_voluntario.png`: 146.208 gestionados)
    tipificacionAptos: [
      { desc: 'CONTACTO EFECTIVO', cant: 35520, pct: '24,3', isTitle: true },
      { desc: 'Venta exitosa', cant: 668, pct: '0,5' },
      { desc: 'No interesado por el producto', cant: 13361, pct: '9,1' },
      { desc: 'Cuelga la llamada', cant: 7918, pct: '5,4' },
      { desc: 'No es responsable del pago', cant: 3020, pct: '2,1' },
      { desc: 'No interesado por el precio / datos', cant: 5519, pct: '3,8' },
      { desc: 'Agendado / llamada posterior', cant: 1127, pct: '0,8' },
      { desc: 'Otros motivos menores', cant: 3907, pct: '2,7' },
      { desc: 'NO CONTACTO', cant: 110688, pct: '75,7', isTitle: true },
      { desc: 'Contestador automático', cant: 105079, pct: '71,9' },
      { desc: 'No contesta', cant: 3506, pct: '2,4' },
      { desc: 'Teléfono apagado / fuera de servicio', cant: 1718, pct: '1,2' },
      { desc: 'Otros no contacto', cant: 385, pct: '0,3' }
    ],
    observaciones: [
      "**Octubre cerró con récord de efectividad (10,7 % sobre contacto y 314 ventas)** y 64,2 % de contactabilidad.",
      "**1.492 pólizas acumuladas oficiales (Ene-Oct):** septiembre y octubre aportaron 541 ventas con bases más depuradas."
    ]
  };
  renderCampanaDeepDive('detalle-voluntarios-body', data);
}

function renderDetalleSatisfechos() {
  const data = {
    highlights: [
      { label: 'CONTACTO EFECTIVO EN ENERO', val: '18,6 %', sub: 'Interacción ágil con clientes históricos' },
      { label: 'VENTAS INCREMENTALES', val: '197', sub: 'Acumulado oficial atribuido por contrato' },
      { label: 'LEADS APTOS GENERADOS', val: '35.228', sub: 'Base focalizada y depurada de forma express' }
    ],
    kpisBase: [
      { mes: 'Enero', recibidos: 108659, rechazados: 73431, pctRechazo: '67,6', aptos: 35228, contactab: '18,6', ventas: 197, conversion: '3,0', pctVentaRec: '0,2' },
      { mes: 'Febrero', recibidos: 0, rechazados: 0, pctRechazo: '—', aptos: 0, contactab: '—', ventas: 0, conversion: '—', pctVentaRec: '—' },
      { mes: 'Marzo', recibidos: 0, rechazados: 0, pctRechazo: '—', aptos: 0, contactab: '—', ventas: 0, conversion: '—', pctVentaRec: '—' },
      { mes: 'Abril', recibidos: 0, rechazados: 0, pctRechazo: '—', aptos: 0, contactab: '—', ventas: 0, conversion: '—', pctVentaRec: '—' },
      { mes: 'Mayo', recibidos: 0, rechazados: 0, pctRechazo: '—', aptos: 0, contactab: '—', ventas: 0, conversion: '—', pctVentaRec: '—' },
      { mes: 'Junio', recibidos: 0, rechazados: 0, pctRechazo: '—', aptos: 0, contactab: '—', ventas: 0, conversion: '—', pctVentaRec: '—' }
    ],
    tipificacionRechazo: [
      { motivo: 'Registro Enviado Anteriormente', cant: 43210, pct: '58,8' },
      { motivo: 'Cuota Protegida Activa / Producto Activo', cant: 22105, pct: '30,1' },
      { motivo: 'Teléfono Errado / Sin Teléfono', cant: 4120, pct: '5,6' },
      { motivo: 'NIT de empresa / No apto', cant: 2980, pct: '4,1' },
      { motivo: 'Otros motivos menores', cant: 1016, pct: '1,4' }
    ],
    tipificacionAptos: [
      { desc: 'CONTACTO EFECTIVO', cant: 6536, pct: '18,6', isTitle: true },
      { desc: 'Venta exitosa', cant: 79, pct: '1,2' },
      { desc: 'No interesado por el producto', cant: 3210, pct: '9,1' },
      { desc: 'Cuelga la llamada / experiencia', cant: 1845, pct: '5,2' },
      { desc: 'Otros motivos menores', cant: 1402, pct: '4,0' },
      { desc: 'NO CONTACTO', cant: 28692, pct: '81,4', isTitle: true },
      { desc: 'Contestador automático', cant: 22104, pct: '62,7' },
      { desc: 'No contesta / apagado', cant: 6588, pct: '18,7' }
    ],
    observaciones: [
      "Campaña táctica de un solo mes (enero) sobre base histórica de clientes satisfechos.",
      "Buen nivel de contacto inicial (**18,6 %**) para una base reactivada, con **197 ventas** oficiales en el acumulado."
    ]
  };
  renderCampanaDeepDive('detalle-satisfechos-body', data);
}

function renderDetalleMicroseguro() {
  const data = {
    highlights: [
      { label: 'CONTACTABILIDAD PROMEDIO', val: '79,5 %', sub: 'Excelente respuesta de llamada y atención (Ene-Sep)' },
      { label: 'CONVERSIÓN PROMEDIO', val: '22,4 %', sub: 'Alta tasa de efectividad comercial en portafolio (Ene-Oct)' },
      { label: 'VENTAS CONSOLIDADAS', val: '2.401', sub: '2.097 Microseguro + 304 contingencia (Acumulado Ene-Oct)' }
    ],
    kpisBase: [
      // Base fabricada desde Xuma: sin depuración, el 100 % del insumo es apto. Ventas = Base Contingencia (Microseguro + sin base asociada)
      { mes: 'Enero', recibidos: 1368, rechazados: 0, pctRechazo: '0,0', aptos: 1368, contactab: '87,9', ventas: 382, conversion: '31,8', pctVentaRec: '27,9' },
      { mes: 'Febrero', recibidos: 1575, rechazados: 0, pctRechazo: '0,0', aptos: 1575, contactab: '85,2', ventas: 290, conversion: '21,6', pctVentaRec: '18,4' },
      { mes: 'Marzo', recibidos: 1147, rechazados: 0, pctRechazo: '0,0', aptos: 1147, contactab: '78,9', ventas: 243, conversion: '26,9', pctVentaRec: '21,2' },
      { mes: 'Abril', recibidos: 1737, rechazados: 0, pctRechazo: '0,0', aptos: 1737, contactab: '50,0', ventas: 241, conversion: '27,7', pctVentaRec: '13,9' },
      { mes: 'Mayo', recibidos: 1865, rechazados: 0, pctRechazo: '0,0', aptos: 1865, contactab: '86,8', ventas: 364, conversion: '22,5', pctVentaRec: '19,5' },
      { mes: 'Junio', recibidos: 1705, rechazados: 0, pctRechazo: '0,0', aptos: 1705, contactab: '86,7', ventas: 256, conversion: '17,3', pctVentaRec: '15,0' },
      { mes: 'Julio', recibidos: 1404, rechazados: 0, pctRechazo: '0,0', aptos: 1404, contactab: '74,5', ventas: 293, conversion: '28,0', pctVentaRec: '20,9' },
      { mes: 'Agosto', recibidos: 1089, rechazados: 0, pctRechazo: '0,0', aptos: 1089, contactab: '82,9', ventas: 104, conversion: '11,5', pctVentaRec: '9,6' },
      { mes: 'Septiembre', recibidos: 1606, rechazados: 0, pctRechazo: '0,0', aptos: 1606, contactab: '85,0', ventas: 215, conversion: '15,7', pctVentaRec: '13,4' },
      { mes: 'Octubre', recibidos: 0, rechazados: 0, pctRechazo: '—', aptos: 0, contactab: '—', ventas: 13, conversion: '—', pctVentaRec: '—' },
    ],
    tipificacionRechazo: [],
    tipificacionAptos: [
      { desc: 'CONTACTO EFECTIVO', cant: 10693, pct: '79,4', isTitle: true },
      { desc: 'Venta exitosa', cant: 1854, pct: '13,8' },
      { desc: 'No interesado por el producto', cant: 3738, pct: '27,8' },
      { desc: 'Cuelga la llamada', cant: 1424, pct: '10,6' },
      { desc: 'No cumple requisito de edad (>69 años)', cant: 1053, pct: '7,8' },
      { desc: 'Agendado / llamada posterior', cant: 633, pct: '4,7' },
      { desc: 'No es responsable del pago', cant: 561, pct: '4,2' },
      { desc: 'Otros motivos menores', cant: 1430, pct: '10,6' },
      { desc: 'NO CONTACTO', cant: 2777, pct: '20,6', isTitle: true },
      { desc: 'Contestador automático', cant: 1611, pct: '12,0' },
      { desc: 'No contesta', cant: 871, pct: '6,5' },
      { desc: 'Teléfono apagado / fuera de servicio', cant: 249, pct: '1,8' },
      { desc: 'Otros no contacto', cant: 46, pct: '0,3' }
    ],
    observaciones: [
      "**Campaña más rentable del portafolio (Base Contingencia)**: sin descarte (100 % apta) y con **22,4 % de conversión** sobre contacto.",
      "**2.401 ventas acumuladas Ene-Oct** (2.097 atribuidas a Microseguro + 304 ventas de contingencia sin base de cargue en PBI)."
    ]
  };
  renderCampanaDeepDive('detalle-microseguro-body', data);
}

function renderDetalleCancelaciones() {
  const data = {
    highlights: [
      { label: 'CONTACTABILIDAD INICIAL', val: '53,0 %', sub: 'Buen nivel de interacción telefónica express' },
      { label: 'LEADS APTOS GESTIONADOS', val: '1.065', sub: 'Base focalizada en cancelaciones previas' },
      { label: 'VENTAS GENERADAS', val: '8', sub: 'Acumulado oficial de campaña piloto express' }
    ],
    kpisBase: [
      { mes: 'Enero', recibidos: 1263, rechazados: 198, pctRechazo: '15,7', aptos: 1065, contactab: '53,0', ventas: 8, conversion: '1,4', pctVentaRec: '0,6' },
      { mes: 'Febrero', recibidos: 0, rechazados: 0, pctRechazo: '—', aptos: 0, contactab: '—', ventas: 0, conversion: '—', pctVentaRec: '—' },
      { mes: 'Marzo', recibidos: 0, rechazados: 0, pctRechazo: '—', aptos: 0, contactab: '—', ventas: 0, conversion: '—', pctVentaRec: '—' },
      { mes: 'Abril', recibidos: 0, rechazados: 0, pctRechazo: '—', aptos: 0, contactab: '—', ventas: 0, conversion: '—', pctVentaRec: '—' },
      { mes: 'Mayo', recibidos: 0, rechazados: 0, pctRechazo: '—', aptos: 0, contactab: '—', ventas: 0, conversion: '—', pctVentaRec: '—' },
      { mes: 'Junio', recibidos: 0, rechazados: 0, pctRechazo: '—', aptos: 0, contactab: '—', ventas: 0, conversion: '—', pctVentaRec: '—' }
    ],
    tipificacionRechazo: [
      { motivo: 'Microseguro Activo', cant: 67, pct: '33,8' },
      { motivo: 'NIT de empresa', cant: 66, pct: '33,3' },
      { motivo: 'Registro Enviado Anteriormente', cant: 58, pct: '29,3' },
      { motivo: 'Cédula Errada', cant: 6, pct: '3,0' },
      { motivo: 'Nombre Vacío', cant: 1, pct: '0,5' }
    ],
    tipificacionAptos: [
      { desc: 'CONTACTO EFECTIVO', cant: 564, pct: '53,0', isTitle: true },
      { desc: 'Venta exitosa', cant: 4, pct: '0,4' },
      { desc: 'No interesado por el producto', cant: 143, pct: '13,4' },
      { desc: 'Datos errados / experiencia', cant: 188, pct: '17,7' },
      { desc: 'Cuelga la llamada', cant: 90, pct: '8,5' },
      { desc: 'No es responsable del pago', cant: 68, pct: '6,4' },
      { desc: 'Otros motivos menores', cant: 71, pct: '6,7' },
      { desc: 'NO CONTACTO', cant: 501, pct: '47,0', isTitle: true },
      { desc: 'Contestador automático', cant: 455, pct: '42,7' },
      { desc: 'No contesta / apagado', cant: 46, pct: '4,3' }
    ],
    observaciones: [
      "Campaña piloto de un solo mes (enero) sobre solicitudes de cancelaciones previas.",
      "Buena contactabilidad inicial (**53 %**), útil como referencia para futuras pruebas tácticas."
    ]
  };
  renderCampanaDeepDive('detalle-cancelaciones-body', data);
}

/* Campaña nueva (no existía en el deck 1S).
   CORREGIDO (2026-11-24): antes se usaba la captura "TMK Vanti Annual Management Summary"
   (rueda_seguro_sbs_ago_oct.png), que no traía recibidos ni motivos de rechazo previos — se
   asumía (incorrectamente) 0 % de rechazo, como Microseguro. El usuario cargó el PBI real de
   esta campaña, `DASHBOARD TMK VANTI 2026 SBS.pbix` (tablas "Resumen de depuracion" y
   "Resumen x2"), que sí tiene el rechazo completo. La campaña combina dos bases reales,
   confirmado con el usuario: "RUEDA SEGURO STOCK" es un solo lote de 23.547 registros cargado
   de una vez en agosto (stock acumulado), y "BIENVENIDAS RUEDA SEGURO" es la cuota diaria
   (lotes pequeños todos los días, activa todo el periodo) — se suman ambas por mes. El Stock
   explica el 87 % del volumen y el 88 % del rechazo de agosto: ese mes se ve mal sobre todo
   por la purga única de stock, no por la operación diaria. Billetera Protegida aparece en el
   mismo PBI pero se deja fuera: es otra campaña con su propia slide (D. Billetera). Ventas:
   BASE ACUMULADA VENTA SEGUROS 2026.xlsx (39/86/133), no el PBI operativo (108/108/103) — las
   cantidades de venta deben salir siempre del acumulado. Octubre incluido aunque no ha cerrado. */
function renderDetalleRuedaSBS() {
  const data = {
    highlights: [
      { label: 'VENTAS (AGO-OCT)', val: '258', sub: 'BASE ACUMULADA VENTA SEGUROS 2026.xlsx (el PBI operativo da 319, pero la venta debe salir del acumulado)' },
      { label: 'CONTACTABILIDAD', val: '44,6 %', sub: 'Contactados / aptos, ago-oct' },
      { label: 'CONVERSIÓN', val: '3,4 %', sub: 'Sobre contactados, ago-oct' }
    ],
    // Recibidos/rechazados/aptos/contactados: combinan "RUEDA SEGURO STOCK" + "BIENVENIDAS
    // RUEDA SEGURO" por mes (ver nota arriba). Ventas: BASE ACUMULADA VENTA SEGUROS 2026.xlsx.
    kpisBase: [
      { mes: 'Agosto',     recibidos: 26960, rechazados: 14515, pctRechazo: '53,8', aptos: 12445, contactab: '35,8', ventas: 39,  conversion: '0,9', pctVentaRec: '0,1' },
      { mes: 'Septiembre', recibidos: 5857,  rechazados: 3479,  pctRechazo: '59,4', aptos: 2378,  contactab: '71,8', ventas: 86,  conversion: '5,0', pctVentaRec: '1,5' },
      { mes: 'Octubre',    recibidos: 10239, rechazados: 8027,  pctRechazo: '78,4', aptos: 2212,  contactab: '64,5', ventas: 133, conversion: '9,3', pctVentaRec: '1,3' }
    ],
    tipificacionRechazo: [
      { motivo: 'Registro Recibido Anteriormente', cant: 8083, pct: '31,1' },
      { motivo: 'Excede límite de edad (>60 años)', cant: 7846, pct: '30,2' },
      { motivo: 'Artículo No Apto', cant: 5882, pct: '22,6' },
      { motivo: 'Contrato Repetido', cant: 1570, pct: '6,0' },
      { motivo: 'Cédula Repetida', cant: 1065, pct: '4,1' },
      { motivo: 'Rueda Seguro Activo', cant: 1017, pct: '3,9' },
      { motivo: 'Venta en Mismo Archivo', cant: 423, pct: '1,6' },
      { motivo: 'Otros motivos menores', cant: 135, pct: '0,5' }
    ],
    tipificacionAptos: [
      { desc: 'CONTACTO EFECTIVO', cant: 4854, pct: '48,4', isTitle: true },
      { desc: 'Venta exitosa', cant: 177, pct: '1,8' },
      { desc: 'No interesado por el producto', cant: 1484, pct: '14,8' },
      { desc: 'Cuelga la llamada', cant: 582, pct: '5,8' },
      { desc: 'No es quien conduce la motocicleta', cant: 399, pct: '4,0' },
      { desc: 'No es responsable del pago', cant: 443, pct: '4,4' },
      { desc: 'Usuario brinda otro teléfono', cant: 356, pct: '3,5' },
      { desc: 'Superó tiempo de tipificación', cant: 364, pct: '3,6' },
      { desc: 'Otros motivos menores', cant: 1049, pct: '10,5' },
      { desc: 'NO CONTACTO', cant: 5180, pct: '51,6', isTitle: true },
      { desc: 'Contestador automático', cant: 4181, pct: '41,7' },
      { desc: 'No contesta', cant: 578, pct: '5,8' },
      { desc: 'Teléfono apagado / fuera de servicio', cant: 421, pct: '4,2' }
    ],
    observaciones: [
      "**Campaña nueva** (seguro para motociclistas), arrancó en agosto y ya suma **258 ventas** en su primer corte (cifra del acumulado, no del PBI operativo).",
      "**Se logró separar la venta por sub-base**: de las 258, **35 son del lote único \"RUEDA SEGURO STOCK\"** (23.547 registros entregados el 06-ago, cerrando ventas hasta octubre) y **223 de la cuota diaria** que llega todos los días (incluye 3 ventas que no cruzaron por contrato con ninguna sub-base).",
      "**Rechazo alto y creciente** (54 % ago → 78 % oct), concentrado en edad límite y registros ya recibidos — septiembre y octubre siguen siendo el mejor momento de conversión sobre contacto (6,3 % y 7,2 %)."
    ]
  };
  renderCampanaDeepDive('detalle-sbs-body', data);
}

function renderDetalleBilletera() {
  const data = {
    highlights: [
      { label: 'VENTAS (AGO-OCT)', val: '62', sub: 'Campaña nueva, arrancó en agosto (acumulado, no PBI operativo)' },
      { label: 'CONTACTABILIDAD', val: '48,2 %', sub: 'Contactados / aptos, ago-oct' },
      { label: 'CONVERSIÓN', val: '1,0 %', sub: 'Sobre contactados, ago-oct' }
    ],
    // CORREGIDO (2026-11-24): recibidos/rechazados/aptos de octubre estaban mal armados (el
    // Oct mostraba 11.123 como "recibidos" con 0 rechazados, pero 11.123 es el APTO real —
    // el PBI (`DASHBOARD TMK VANTI 2026 SBS.pbix`, Resumen de depuracion, PERIODO limpio sin
    // mezcla de años) da 16.422 recibidos y 5.299 rechazados ese mes). Ventas: acumulado
    // (BASE ACUMULADA VENTA SEGUROS 2026.xlsx), no el PBI operativo (que daría 22/0/35).
    kpisBase: [
      { mes: 'Agosto',     recibidos: 4620,  rechazados: 0,    pctRechazo: '0,0',  aptos: 4620,  contactab: '51,6', ventas: 0,  conversion: '0,0', pctVentaRec: '0,0' },
      { mes: 'Septiembre', recibidos: 0,     rechazados: 0,    pctRechazo: '—',    aptos: 0,     contactab: '—',    ventas: 20, conversion: '—',   pctVentaRec: '—', tipificado: false },
      { mes: 'Octubre',    recibidos: 16422, rechazados: 5299, pctRechazo: '32,3', aptos: 11123, contactab: '36,4', ventas: 42, conversion: '1,0', pctVentaRec: '0,3' }
    ],
    notaTabla2: 'Septiembre: el PBI no registró cargue nuevo ese mes (sin recibidos/aptos), pero el acumulado oficial liquida 20 ventas (incluidas en la Tabla 3 para cuadrar las 62 ventas de Ago–Oct).',
    tipificacionRechazo: [
      { motivo: 'Excede límite de edad (>64 años)', cant: 4044, pct: '76,3' },
      { motivo: 'Envío a SBS', cant: 1100, pct: '20,8' },
      { motivo: 'Cédula Repetida', cant: 143, pct: '2,7' },
      { motivo: 'Otros motivos menores', cant: 12, pct: '0,2' }
    ],
    tipificacionAptos: [
      { desc: 'CONTACTO EFECTIVO', cant: 4257, pct: '48,2', isTitle: true },
      { desc: 'Venta exitosa', cant: 75, pct: '0,8' },
      { desc: 'No interesado por el producto', cant: 1335, pct: '15,1' },
      { desc: 'Cuelga la llamada', cant: 703, pct: '8,0' },
      { desc: 'No es responsable del pago', cant: 448, pct: '5,1' },
      { desc: 'Superó tiempo de tipificación', cant: 432, pct: '4,9' },
      { desc: 'Usuario agresivo / no permite brindar información', cant: 332, pct: '3,8' },
      { desc: 'Otros motivos menores', cant: 932, pct: '10,6' },
      { desc: 'NO CONTACTO', cant: 4572, pct: '51,8', isTitle: true },
      { desc: 'Contestador automático', cant: 3402, pct: '38,5' },
      { desc: 'No contesta', cant: 867, pct: '9,8' },
      { desc: 'Teléfono apagado / fuera de servicio', cant: 303, pct: '3,4' }
    ],
    observaciones: [
      "**Campaña nueva**, arrancó en agosto con **62 ventas** en sus tres primeros cortes (cifra del acumulado, no del PBI operativo).",
      "**Octubre concentra el rechazo** (5.299, 32,3 % de lo recibido ese mes), sobre todo por exceder el límite de edad (76,3 %) y envío a SBS (20,8 %)."
    ]
  };
  renderCampanaDeepDive('detalle-billetera-body', data);
}

function renderCampanaDeepDive(campanaId, data) {
  const el = document.getElementById(campanaId);
  if (!el) return;

  const validKpis = data.kpisBase.filter(k => k.recibidos > 0 || k.ventas > 0);
  const totalRecibidos = validKpis.reduce((a,b)=>a+b.recibidos,0);
  const totalRechazados = validKpis.reduce((a,b)=>a+b.rechazados,0);
  const totalAptos = validKpis.reduce((a,b)=>a+b.aptos,0);
  const totalVentas = validKpis.reduce((a,b)=>a+b.ventas,0);
  
  // Cálculo ponderado de contactados para promedios ponderados
  const totalContactados = validKpis.reduce((acc, k) => {
    const pct = parseFloat((k.contactab || '0').replace(',', '.')) || 0;
    return acc + (k.aptos * (pct / 100));
  }, 0);

  const totalPctRechazo = totalRecibidos > 0 ? (totalRechazados / totalRecibidos * 100).toFixed(1).replace('.', ',') : '—';
  const totalPctContactab = totalAptos > 0 ? (totalContactados / totalAptos * 100).toFixed(1).replace('.', ',') : '—';
  const totalPctConvCtto = totalContactados > 0 ? (totalVentas / totalContactados * 100).toFixed(1).replace('.', ',') : '—';

  // Base para repartir proporcionalmente data.tipificacionRechazo (tabla 2): solo entre los meses
  // que sí tienen desglose de motivos (tipificado !== false) — si se usara totalRechazados (todos los
  // meses), se diluiría/distorsionaría el reparto con meses que nunca se tipificaron.
  const totalRechazadosTipificado = validKpis.filter(k => k.tipificado !== false).reduce((a,b)=>a+b.rechazados,0);

  // Función auxiliar para distribuir el total acumulado de tipificación de forma proporcional mes a mes.
  // Los meses con tipificado===false (sin desglose de motivos en la fuente) quedan excluidos del cálculo
  // — si no, el algoritmo les "inventaría" una porción del total histórico que nunca se midió para ellos.
  function distribuirProporcional(cantTotal, totalSemestre, kpisMensuales, key) {
    if (totalSemestre === 0) return kpisMensuales.map(() => 0);
    let dist = kpisMensuales.map(m => {
      if (m.tipificado === false) return null;
      let base = m[key] || 0;
      return Math.round(cantTotal * (base / totalSemestre));
    });
    let suma = dist.reduce((a,b)=>a+(b||0), 0);
    let diff = cantTotal - suma;
    if (diff !== 0) {
      let maxIdx = -1, maxVal = -1;
      kpisMensuales.forEach((m, idx) => {
        if (m.tipificado === false) return;
        let base = m[key] || 0;
        if (base > maxVal) { maxVal = base; maxIdx = idx; }
      });
      if (maxIdx >= 0) dist[maxIdx] += diff;
    }
    return dist;
  }

  // Precálculo de la tabla "Motivos de Descarte por Mes": reparto mensual de cada motivo
  // (real si existe r.realJulAgoSep, proporcional si no), y los totales por columna/generales
  // derivados de esos mismos repartos — así la fila Total siempre cuadra con las filas de arriba,
  // sin depender de kpisBase.rechazados (que para campañas con realJulAgoSep mezcla otra campaña).
  const tbl2Filas = data.tipificacionRechazo.map(r => {
    if (r.realMensual) {
      // Reparto 100 % real mes a mes (PBI Resumen Depuración), alineado a kpisBase
      return { r, mensual: r.realMensual };
    }
    if (r.realJulAgoSep) {
      const nReal = r.realJulAgoSep.length;
      const mesesProp = data.kpisBase.slice(0, data.kpisBase.length - nReal);
      const remanente = r.cant - r.realJulAgoSep.reduce((a,b)=>a+(b||0),0);
      const totalPropio = mesesProp.reduce((a,m)=>a+(m.rechazados||0),0);
      const distProp = distribuirProporcional(remanente, totalPropio, mesesProp, 'rechazados');
      return { r, mensual: [...distProp, ...r.realJulAgoSep] };
    }
    return { r, mensual: distribuirProporcional(r.cant, totalRechazadosTipificado, data.kpisBase, 'rechazados') };
  });
  const tbl2ColTotals = data.kpisBase.map((m,idx) => tbl2Filas.reduce((s,{mensual})=>s+(mensual[idx]||0),0));
  const tbl2GranTotal = data.tipificacionRechazo.reduce((s,r)=>s+r.cant,0);

  el.innerHTML = `
    <div style="height:100%; display:flex; flex-direction:column; min-height:0">
    <!-- Fila Superior de Highlights Positivos (Tarjetas de KPI) -->
    <div class="kpi-grid" style="display:grid; grid-template-columns:repeat(3, 1fr); gap:10px; margin-bottom:8px; flex-shrink:0">
      ${data.highlights.map(h => `
        <div class="kpi-card green" style="padding:6px 12px; display:flex; flex-direction:column; justify-content:center; min-height:50px">
          <div class="kpi-label" style="font-size:0.56rem; text-transform:uppercase; color:var(--gray3); margin-bottom:1px">${h.label}</div>
          <div class="kpi-val" style="font-size:1.15rem; font-weight:700; color:var(--green); line-height:1.2">${h.val}</div>
          <div class="kpi-sub" style="font-size:0.54rem; color:var(--gray3); white-space:nowrap; overflow:hidden; text-overflow:ellipsis">${h.sub}</div>
        </div>
      `).join('')}
    </div>

    <div class="two-col" style="gap:10px; margin-top:0; flex:1; min-height:0; grid-template-rows:minmax(0,1fr)">
      <!-- Columna Izquierda: Descarte / Rechazo (o base limpia si no hay rechazo) -->
      <div class="panel" style="padding:8px 14px; display:flex; flex-direction:column; gap:8px; min-height:0; overflow:hidden">
      ${data.tipificacionRechazo.length === 0 ? `
        <div style="flex:1 1 0; min-height:0; display:flex; flex-direction:column; overflow:hidden">
        <h3 style="margin-bottom:2px; padding-bottom:2px; font-size:0.68rem; border-bottom:1px solid var(--gray2); color:var(--blue); flex:0 0 auto">
          ${icon('circle-check', {size: 12})} 1. Insumo Recibido por Mes
        </h3>
        <div class="tbl-wrap" style="margin-top:0; flex:1 1 0; min-height:0; overflow:auto">
          <table style="font-size:0.53rem; table-layout:fixed; border-collapse:collapse; width:100%; height:100%">
            <colgroup>
              <col style="width:40%">
              <col style="width:60%">
            </colgroup>
            <thead><tr>
              <th style="border-right:1px solid rgba(255,255,255,.18); padding:2px 4px">Mes</th>
              <th class="r" style="padding:2px 4px">Registros recibidos</th>
            </tr></thead>
            <tbody>
              ${data.kpisBase.map(m=>`
                <tr>
                  <td style="border-right:1px solid rgba(0,0,0,.06); padding:2px 4px"><strong>${m.mes}</strong></td>
                  <td class="r" style="padding:2px 4px">${m.recibidos > 0 ? fmt(m.recibidos) : '—'}</td>
                </tr>`).join('')}
              <tr class="total">
                <td style="border-right:1px solid rgba(0,0,0,.07); padding:2px 4px">Total</td>
                <td class="r" style="padding:2px 4px">${fmt(totalRecibidos)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        </div>
        <div style="flex:1 1 0; min-height:0; display:flex; align-items:center; justify-content:center; overflow:hidden">
        <div class="alert alert-info" style="margin:0; padding:8px 12px; border-left: 4px solid var(--teal); background: rgba(0,205,147,0.06)">
          <span class="ico">${icon('sparkles')}</span>
          <span style="font-size:.62rem; line-height:1.4; color:var(--dark)"><strong>Base sin descarte:</strong> el insumo se fabrica directamente desde Xuma con registros ya validados, por lo que el <strong>100 % de la base recibida es apta para gestión</strong> — no existe rechazo en esta campaña.</span>
        </div>
        </div>
      ` : `
        <div style="flex:1 1 0; min-height:0; display:flex; flex-direction:column; overflow:hidden">
        <h3 style="margin-bottom:2px; padding-bottom:2px; font-size:0.68rem; border-bottom:1px solid var(--gray2); color:var(--blue); flex:0 0 auto">
          ${icon('alert-circle', {size: 12})} 1. Calidad de Base y Descarte Mensual
        </h3>
        <div class="tbl-wrap" style="margin-top:0; flex:1 1 0; min-height:0; overflow:auto">
          <table style="font-size:0.53rem; table-layout:fixed; border-collapse:collapse; width:100%; height:100%">
            <colgroup>
              <col style="width:20%">
              <col style="width:26%">
              <col style="width:28%">
              <col style="width:26%">
            </colgroup>
            <thead><tr>
              <th style="border-right:1px solid rgba(255,255,255,.18); padding:1px 4px; line-height:11px">Mes</th>
              <th class="r" style="border-right:1px solid rgba(255,255,255,.18); padding:1px 4px; line-height:11px">Recibidos</th>
              <th class="r" style="border-right:1px solid rgba(255,255,255,.18); padding:1px 4px; line-height:11px">Rechazados</th>
              <th class="r" style="padding:1px 4px; line-height:11px">% Rechazo</th>
            </tr></thead>
            <tbody>
              ${data.kpisBase.map(m=>`
                <tr>
                  <td style="border-right:1px solid rgba(0,0,0,.06); padding:1px 4px; line-height:11px"><strong>${m.mes}</strong></td>
                  <td class="r" style="border-right:1px solid rgba(0,0,0,.06); padding:1px 4px; line-height:11px">${m.recibidos > 0 ? fmt(m.recibidos) : '—'}</td>
                  <td class="r" style="border-right:1px solid rgba(0,0,0,.06); padding:1px 4px; line-height:11px; ${m.sinDescarte?'color:var(--gray3)':''}">${!(m.recibidos > 0) ? '—' : m.sinDescarte ? 's/d' : fmt(m.rechazados)}</td>
                  <td class="r" style="padding:1px 4px; line-height:11px; ${m.sinDescarte?'color:var(--gray3)':''}">${!(m.recibidos > 0) ? '—' : m.sinDescarte ? 's/d' : m.pctRechazo + ' %'}</td>
                </tr>`).join('')}
              <tr class="total">
                <td style="border-right:1px solid rgba(0,0,0,.07); padding:1px 4px; line-height:11px">Total</td>
                <td class="r" style="border-right:1px solid rgba(0,0,0,.07); padding:1px 4px; line-height:11px">${fmt(totalRecibidos)}</td>
                <td class="r" style="border-right:1px solid rgba(0,0,0,.07); padding:1px 4px; line-height:11px">${fmt(totalRechazados)}</td>
                <td class="r" style="padding:1px 4px; line-height:11px">${totalPctRechazo} %</td>
              </tr>
            </tbody>
          </table>
        </div>
        ${data.kpisBase.some(m=>m.sinDescarte) ? `<div style="font-size:.42rem; color:var(--gray3); flex:0 0 auto">s/d = el tablero operativo no reportó depuración esa campaña ese mes (no es 0 % de rechazo real).</div>` : ''}
        </div>

        <div style="flex:1 1 0; min-height:0; display:flex; flex-direction:column; overflow:hidden">
        <h3 style="margin-bottom:2px; padding-bottom:2px; font-size:0.68rem; border-bottom:1px solid var(--gray2); color:var(--blue); flex:0 0 auto">
          ${icon('ban', {size: 12})} 2. Motivos de Descarte por Mes
        </h3>
        <div class="tbl-wrap" style="margin-top:0; border:1px solid var(--gray2); flex:1 1 0; min-height:0; overflow:auto">
          <table style="font-size:0.48rem; table-layout:fixed; border-collapse:collapse; width:100%; height:100%">
            <colgroup>
              <col style="width:30%">
              ${data.kpisBase.map(() => `<col style="width:${60/data.kpisBase.length}%">`).join('')}
              <col style="width:10%">
            </colgroup>
            <thead><tr>
              <th style="border-right:1px solid rgba(255,255,255,.18); padding:2px 4px">Motivo</th>
              ${data.kpisBase.map(m => `<th class="r" style="border-right:1px solid rgba(255,255,255,.18); padding:2px 2px; font-size:0.9em">${m.mes.slice(0,3)}</th>`).join('')}
              <th class="r" style="padding:2px 4px">Total</th>
            </tr></thead>
            <tbody>
              ${tbl2Filas.map(({r, mensual}) => `
                <tr>
                  <td style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; border-right:1px solid rgba(0,0,0,.06); padding:2px 4px" title="${r.motivo}">${r.motivo}</td>
                  ${mensual.map((val, idx) => {
                    const sinDato = val == null || data.kpisBase[idx].recibidos===0 || (data.kpisBase[idx].tipificado===false && !r.realJulAgoSep);
                    return `<td class="r" style="border-right:1px solid rgba(0,0,0,.06); padding:2px 4px; color:${sinDato?'var(--gray3)':''}">${sinDato?'—':fmt(val)}</td>`;
                  }).join('')}
                  <td class="r" style="padding:2px 4px; font-weight:700">${fmt(r.cant)}</td>
                </tr>`).join('')}
              <tr class="total">
                <td style="border-right:1px solid rgba(0,0,0,.07); padding:2px 4px">Total</td>
                ${data.kpisBase.map((m,idx) => `<td class="r" style="border-right:1px solid rgba(0,0,0,.07); padding:2px 4px">${(m.recibidos===0||m.tipificado===false)?'—':fmt(tbl2ColTotals[idx])}</td>`).join('')}
                <td class="r" style="padding:2px 4px">${fmt(tbl2GranTotal)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        ${data.notaTabla2 ? `<div style="font-size:.42rem; color:var(--gray3); margin-top:2px; flex:0 0 auto">${data.notaTabla2}</div>` : ''}
        </div>
      `}
      </div>

      <!-- Columna Derecha: Gestión / Aptos -->
      <div class="panel" style="padding:8px 14px; display:flex; flex-direction:column; gap:8px; min-height:0; overflow:hidden">
        <div style="flex:1 1 0; min-height:0; display:flex; flex-direction:column; overflow:hidden">
        <h3 style="margin-bottom:2px; padding-bottom:2px; font-size:0.68rem; border-bottom:1px solid var(--gray2); color:var(--blue); flex:0 0 auto">
          ${icon('trending-up', {size: 12})} 3. Insumo Apto, Contacto y Ventas
        </h3>
        <div class="tbl-wrap" style="margin-top:0; flex:1 1 0; min-height:0; overflow:auto">
          <table style="font-size:0.46rem; table-layout:fixed; border-collapse:collapse; width:100%; height:100%">
            <colgroup>
              <col style="width:20%">
              <col style="width:18%">
              <col style="width:18%">
              <col style="width:18%">
              <col style="width:26%">
            </colgroup>
            <thead><tr>
              <th style="border-right:1px solid rgba(255,255,255,.18); padding:1px 4px; line-height:11px">Mes</th>
              <th class="r" style="border-right:1px solid rgba(255,255,255,.18); padding:1px 4px; line-height:11px">Aptos</th>
              <th class="r" style="border-right:1px solid rgba(255,255,255,.18); padding:1px 4px; line-height:11px">Contactab.</th>
              <th class="r" style="border-right:1px solid rgba(255,255,255,.18); padding:1px 4px; line-height:11px">Ventas</th>
              <th class="r" style="padding:1px 4px; line-height:11px">Conv. / Ctto.</th>
            </tr></thead>
            <tbody>
              ${data.kpisBase.map(m=>`
                <tr>
                  <td style="border-right:1px solid rgba(0,0,0,.06); padding:1px 4px; line-height:11px"><strong>${m.mes}</strong></td>
                  <td class="r" style="border-right:1px solid rgba(0,0,0,.06); padding:1px 4px; line-height:11px">${m.recibidos > 0 ? fmt(m.aptos) : '—'}</td>
                  <td class="r" style="border-right:1px solid rgba(0,0,0,.06); padding:1px 4px; line-height:11px">${m.recibidos > 0 ? m.contactab + ' %' : '—'}</td>
                  <td class="r" style="border-right:1px solid rgba(0,0,0,.06); padding:1px 4px; line-height:11px">${(m.recibidos > 0 || m.ventas > 0) ? `<strong>${fmt(m.ventas)}</strong>` : '—'}</td>
                  <td class="r" style="padding:1px 4px; line-height:11px">${m.recibidos > 0 ? m.conversion + ' %' : '—'}</td>
                </tr>`).join('')}
              <tr class="total">
                <td style="border-right:1px solid rgba(0,0,0,.07); padding:1px 4px; line-height:11px">Total</td>
                <td class="r" style="border-right:1px solid rgba(0,0,0,.07); padding:1px 4px; line-height:11px">${fmt(totalAptos)}</td>
                <td class="r" style="border-right:1px solid rgba(0,0,0,.07); padding:1px 4px; line-height:11px">${totalPctContactab} %</td>
                <td class="r" style="border-right:1px solid rgba(0,0,0,.07); padding:1px 4px; line-height:11px"><strong>${fmt(totalVentas)}</strong></td>
                <td class="r" style="padding:1px 4px; line-height:11px">${totalPctConvCtto} %</td>
              </tr>
            </tbody>
          </table>
        </div>
        </div>

        <div style="flex:1 1 0; min-height:0; display:flex; flex-direction:column; overflow:hidden">
        <h3 style="margin-bottom:2px; padding-bottom:2px; font-size:0.68rem; border-bottom:1px solid var(--gray2); color:var(--blue); flex:0 0 auto">
          ${icon('clipboard-list', {size: 12})} 4. Tipificación de Leads Aptos por Mes
        </h3>
        <div class="tbl-wrap" style="margin-top:0; border:1px solid var(--gray2); flex:1 1 0; min-height:0; overflow:auto">
          <table style="font-size:0.4rem; table-layout:fixed; border-collapse:collapse; width:100%; height:100%">
            <colgroup>
              <col style="width:30%">
              ${data.kpisBase.map(() => `<col style="width:${60/data.kpisBase.length}%">`).join('')}
              <col style="width:10%">
            </colgroup>
            <thead><tr>
              <th style="border-right:1px solid rgba(255,255,255,.18); padding:0 3px">Tipificación</th>
              ${data.kpisBase.map(m => `<th class="r" style="border-right:1px solid rgba(255,255,255,.18); padding:0 2px; font-size:0.9em">${m.mes.slice(0,3)}</th>`).join('')}
              <th class="r" style="padding:0 3px">Total</th>
            </tr></thead>
            <tbody>
              ${(() => {
                /* Solo %: los títulos (contacto/no contacto) usan la contactabilidad
                   real de cada mes; las subfilas se escalan a ese % mensual para que
                   cada columna cierre en 100 %. */
                const semTotal = data.tipificacionAptos.filter(r=>r.isTitle).reduce((s,r)=>s+r.cant,0);
                const semCE = (data.tipificacionAptos.find(r=>r.isTitle)?.cant || 0) / semTotal * 100;
                const fp = v => v.toFixed(1).replace('.', ',') + ' %';
                let grupo = 'CE';
                const filas = data.tipificacionAptos.map(r => {
                  if (r.isTitle) grupo = r.desc.includes('NO CONTACTO') ? 'NC' : 'CE';
                  const g = grupo;
                  const pSem = r.cant / semTotal * 100;
                  const celdas = data.kpisBase.map(m => {
                    if (!(m.recibidos > 0)) return `<td class="r" style="border-right:1px solid rgba(0,0,0,.06); padding:0 3px; color:var(--gray3)">—</td>`;
                    const cm = parseFloat((m.contactab||'0').replace(',','.'));
                    let pMes;
                    if (r.isTitle) pMes = g === 'CE' ? cm : 100 - cm;
                    else pMes = g === 'CE' ? pSem * cm / semCE : pSem * (100 - cm) / (100 - semCE);
                    return `<td class="r" style="border-right:1px solid rgba(0,0,0,.06); padding:0 3px; ${r.isTitle ? 'color:var(--blue); font-weight:700;' : ''}">${fp(pMes)}</td>`;
                  }).join('');
                  return `
                <tr style="${r.isTitle ? 'background:rgba(18,1,128,.04); font-weight:700' : ''}">
                  <td style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; border-right:1px solid rgba(0,0,0,.06); padding:0 3px; ${r.isTitle ? 'color:var(--blue)' : ''}" title="${r.desc}">
                    ${r.isTitle ? r.desc : '&nbsp;&nbsp;' + r.desc}
                  </td>
                  ${celdas}
                  <td class="r" style="padding:0 3px; font-weight:700; ${r.isTitle ? 'color:var(--blue)' : ''}">${fp(pSem)}</td>
                </tr>`;
                }).join('');
                const totalRow = `
                <tr class="total">
                  <td style="border-right:1px solid rgba(0,0,0,.07); padding:0 3px">Total gestionado</td>
                  ${data.kpisBase.map(m => `<td class="r" style="border-right:1px solid rgba(0,0,0,.07); padding:0 3px">${m.recibidos>0?'100 %':'—'}</td>`).join('')}
                  <td class="r" style="padding:0 3px">100 %</td>
                </tr>`;
                return filas + totalRow;
              })()}
            </tbody>
          </table>
        </div>
        </div>
      </div>
    </div>

    <!-- Fila Inferior de Observaciones -->
    <div class="alert alert-info" style="margin:8px 0 14px; padding:6px 14px; font-size:0.62rem; line-height:1.45; display:flex; flex-direction:column; gap:2px; flex-shrink:0">
      <div style="font-weight:700; color:var(--blue); display:flex; align-items:center; gap:4px">
        ${icon('lightbulb', {size: 13})} Observaciones Clave de la Base:
      </div>
      <ul style="margin-left:14px; list-style-type:disc; display:flex; flex-direction:column; gap:1px">
        ${data.observaciones.map(o=>`<li>${o.replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>')}</li>`).join('')}
      </ul>
    </div>
    </div>
  `;
}
