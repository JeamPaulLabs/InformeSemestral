// ============================================================
//  INFORME CANAL TRADICIONAL 2026 – app_tradicional.js
//  Renderizado dinámico de la presentación e integración de mapa Leaflet.js
// ============================================================

/* ── STATE ──────────────────────────────────────────────────── */
let current = 0;
let animating = false;
const animated = new Set();
let slides = [];
let map = null;

const NAV_LABELS = [
  'Formación', 'Cobertura CP', 'Cobertura RS', 'Ventas CP', 'Ventas RS'
];

/* ── INIT ───────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  slides = Array.from(document.querySelectorAll('.slide'));
  buildNav();
  scaleSlider();
  window.addEventListener('resize', scaleSlider);
  goTo(initialSlideFromURL(), true);
  document.addEventListener('keydown', onKey);
  document.getElementById('prev-btn').addEventListener('click', prev);
  document.getElementById('next-btn').addEventListener('click', next);

  // Render dynamic slides
  renderSlides();
});

/* ── MOTOR DE NAVEGACIÓN ────────────────────────────────────────
   scaleSlider, goTo, next, prev, onKey, buildNav, updateNav,
   updateProgress, triggerAnimations, deckTab, fmt, fmtPct, badge
   viven en ../core/deck-engine.js (compartido con Retail).
──────────────────────────────────────────────────────────────── */

/* ── MAP INITIALIZATION ─────────────────────────────────────── */
function initMap() {
  const container = document.getElementById('map-container');
  if (!container) return;

  // Draw flat SVG scatter map using coordinates from data
  // Bounding box for Vanti's region (Bogota, Cundinamarca, Boyaca, Santander)
  const minLat = 4.4, maxLat = 7.3, minLon = -74.5, maxLon = -72.8;

  const w = container.clientWidth || 450;
  const h = container.clientHeight || 390;
  const padding = 20;
  const mapW = w - padding * 2;
  const mapH = h - padding * 2;

  const lonDiff = maxLon - minLon;
  const latDiff = maxLat - minLat;
  const scale = Math.min(mapW / lonDiff, mapH / latDiff);

  const getX = (lon) => padding + (lon - minLon) * scale + (mapW - lonDiff * scale) / 2;
  const getY = (lat) => padding + (maxLat - lat) * scale + (mapH - latDiff * scale) / 2;

  // Render visited municipalities as visual nodes
  let svgPaths = '';
  let svgMarkers = '';

  TRADICIONAL_DATA.mapa.forEach(pt => {
    const x = getX(pt.lon);
    const y = getY(pt.lat);
    const radius = Math.max(5, Math.min(15, 5 + (pt.visits / 20)));

    // Interactive node
    svgMarkers += `
      <g style="cursor: pointer;"
         onmouseover="window.showMapTooltip(event, '${pt.name}', ${pt.visits})"
         onmouseout="window.hideMapTooltip()">
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${radius.toFixed(1)}" fill="var(--teal)" fill-opacity="0.8">
          <animate attributeName="r" values="${radius.toFixed(1)};${(radius + 2).toFixed(1)};${radius.toFixed(1)}" dur="2s" repeatCount="indefinite" />
        </circle>
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(radius + 3).toFixed(1)}" fill="none" stroke="var(--green)" stroke-width="1" stroke-opacity="0.5">
          <animate attributeName="r" values="${(radius + 1).toFixed(1)};${(radius + 6).toFixed(1)}" dur="2.5s" repeatCount="indefinite" />
          <animate attributeName="stroke-opacity" values="0.5;0" dur="2.5s" repeatCount="indefinite" />
        </circle>
        <text x="${x.toFixed(1)}" y="${(y - radius - 4).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-size="8px" font-weight="700" style="text-shadow: 0 1px 2px rgba(0,0,0,0.8)">${pt.name}</text>
      </g>
    `;
  });

  // Background map skeleton of regions
  svgPaths = `
    <!-- Line connects Santander (Bucaramanga) to Boyaca (Tunja, Sogamoso) -->
    <line x1="${getX(-73.1227).toFixed(1)}" y1="${getY(7.1193).toFixed(1)}" x2="${getX(-73.3678).toFixed(1)}" y2="${getY(5.5353).toFixed(1)}" stroke="rgba(255,255,255,0.15)" stroke-width="2" stroke-dasharray="4" />
    <line x1="${getX(-73.3678).toFixed(1)}" y1="${getY(5.5353).toFixed(1)}" x2="${getX(-72.9339).toFixed(1)}" y2="${getY(5.7148).toFixed(1)}" stroke="rgba(255,255,255,0.15)" stroke-width="2" stroke-dasharray="4" />
    <!-- Line connects Boyaca (Tunja) to Cundinamarca (Zipaquira, Chia, Bogota) -->
    <line x1="${getX(-73.3678).toFixed(1)}" y1="${getY(5.5353).toFixed(1)}" x2="${getX(-74.0039).toFixed(1)}" y2="${getY(5.0267).toFixed(1)}" stroke="rgba(255,255,255,0.15)" stroke-width="2" stroke-dasharray="4" />
    <line x1="${getX(-74.0039).toFixed(1)}" y1="${getY(5.0267).toFixed(1)}" x2="${getX(-74.0514).toFixed(1)}" y2="${getY(4.8632).toFixed(1)}" stroke="rgba(255,255,255,0.15)" stroke-width="2" stroke-dasharray="4" />
    <line x1="${getX(-74.0514).toFixed(1)}" y1="${getY(4.8632).toFixed(1)}" x2="${getX(-74.075).toFixed(1)}" y2="${getY(4.628).toFixed(1)}" stroke="rgba(255,255,255,0.15)" stroke-width="2" stroke-dasharray="4" />
    <!-- Line connects Bogota to Soacha -->
    <line x1="${getX(-74.075).toFixed(1)}" y1="${getY(4.628).toFixed(1)}" x2="${getX(-74.2158).toFixed(1)}" y2="${getY(4.5781).toFixed(1)}" stroke="rgba(255,255,255,0.15)" stroke-width="2" stroke-dasharray="4" />
  `;

  container.innerHTML = `
    <div style="position: relative; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;">
      <svg width="${w}" height="${h}" style="background: rgba(18,1,128,0.25); border-radius: 12px; display: block; user-select: none;">
        <!-- Region connectors -->
        <g>${svgPaths}</g>
        <!-- Nodes -->
        <g>${svgMarkers}</g>
      </svg>
      <div id="map-tooltip" style="position: absolute; display: none; background: rgba(18,1,128,0.95); border: 1px solid var(--green); color: #ffffff; padding: 6px 10px; border-radius: 8px; font-size: 0.65rem; pointer-events: none; z-index: 2000; box-shadow: 0 4px 12px rgba(0,0,0,0.3); font-family: 'Raleway', sans-serif;"></div>
    </div>
  `;

  window.showMapTooltip = function (e, name, visits) {
    const tt = document.getElementById('map-tooltip');
    if (!tt) return;
    tt.style.display = 'block';
    tt.innerHTML = `<strong style="color:var(--green);font-size:0.75rem">${name}</strong><br>Visitas de formación: <strong>${visits}</strong>`;
    const rect = container.getBoundingClientRect();
    const x = e.clientX - rect.left + 15;
    const y = e.clientY - rect.top + 15;
    tt.style.left = x + 'px';
    tt.style.top = y + 'px';
  };

  window.hideMapTooltip = function () {
    const tt = document.getElementById('map-tooltip');
    if (tt) tt.style.display = 'none';
  };
}

/* ── RENDER DYNAMIC SLIDES ──────────────────────────────────── */
function renderSlides() {
  renderFormacion();
  renderCoberturaCP();
  renderCoberturaRS();
  renderVentasCP();
  renderVentasRS();
}

function renderFormacion() {
  const el = document.getElementById('formacion-body');
  if (!el) return;

  const lastIdx = TRADICIONAL_DATA.visitas.length - 1;
  const lastMes = TRADICIONAL_DATA.visitas[lastIdx].mes;
  const totalVisitas = TRADICIONAL_DATA.visitas.reduce((s, v) => s + v.visitas, 0);
  const bestMonth = TRADICIONAL_DATA.visitas.reduce((best, curr) => curr.visitas > best.visitas ? curr : best, TRADICIONAL_DATA.visitas[0]);
  const NOMBRE_MES = { Ene:'enero', Feb:'febrero', Mar:'marzo', Abr:'abril', May:'mayo', Jun:'junio', Jul:'julio', Ago:'agosto', Sep:'septiembre', Oct:'octubre', Nov:'noviembre', Dic:'diciembre' };
  // "Segundo semestre" = jul-oct del alcance Ene-Oct de este deck (ver CLAUDE.md); si el
  // alcance se amplía, ajustar este rango junto con el resto del deck.
  const segundoSem = TRADICIONAL_DATA.visitas.filter(v => ['Jul','Ago','Sep','Oct'].includes(v.mes));
  const segundoSemMin = Math.min(...segundoSem.map(v => v.visitas));
  const segundoSemMax = Math.max(...segundoSem.map(v => v.visitas));
  const penultimoMes = TRADICIONAL_DATA.visitas.find(v => v.mes === 'Sep');
  const ultimoMes = TRADICIONAL_DATA.visitas.find(v => v.mes === 'Oct');

  const cobMeses = TRADICIONAL_DATA.cobertura.meses;
  const totFin = cobMeses.reduce((s, m) => s + m.financiaron, 0);
  const totAses = TRADICIONAL_DATA.visitas.reduce((s, v) => s + v.asesores, 0);
  const pctFormTotal = totFin > 0 ? (totalVisitas / totFin * 100) : 0;

  el.innerHTML = `
    <div style="height:100%; display:flex; flex-direction:column; min-height:0">
    <div class="kpi-grid" style="gap:10px; margin-bottom:8px; flex-shrink:0">
      <div class="kpi-card" style="padding:8px 16px">
        <div class="kpi-label" style="font-size:.63rem">Visitas Realizadas Ene-${lastMes}</div>
        <div class="kpi-val" style="font-size:1.35rem">${fmt(totalVisitas)}</div>
        <div class="kpi-sub" style="font-size:.56rem">Promedio ${(totalVisitas / TRADICIONAL_DATA.visitas.length).toFixed(0)} visitas/mes · pico ${bestMonth.mes} (${bestMonth.visitas})</div>
      </div>
      <div class="kpi-card green" style="padding:8px 16px">
        <div class="kpi-label" style="font-size:.63rem">% Formación (Visitas / Base Activa)</div>
        <div class="kpi-val" style="font-size:1.35rem">${pctFormTotal.toFixed(0)} %</div>
        <div class="kpi-sub" style="font-size:.56rem">${fmt(totalVisitas)} visitas (${fmt(totAses)} asesor-mes cap.) sobre ${fmt(totFin)} financiadores</div>
      </div>
    </div>

    <div class="two-col" style="gap:12px; margin-bottom:8px; flex:1; min-height:0; grid-template-rows:minmax(0,1fr)">
      <div class="panel" style="padding:10px 14px; display:flex; flex-direction:column; min-height:0">
        <h3 style="margin-bottom:4px; padding-bottom:3px; font-size:.76rem; border-bottom:1px dashed rgba(18,1,128,0.1); flex-shrink:0">${icon('calendar')} Visitas, asesores y PDV por mes</h3>
        <div class="tbl-wrap" style="margin-top:2px; flex:1; min-height:0; display:flex; flex-direction:column; overflow:hidden">
          <table class="tbl-compact" style="font-size:.70rem; width:100%; height:100%; table-layout:fixed">
            <colgroup>
              <col style="width:16%"><col style="width:18%"><col style="width:24%"><col style="width:20%"><col style="width:22%">
            </colgroup>
            <thead>
              <tr>
                <th style="padding:3px 6px">Mes</th>
                <th class="r" style="padding:3px 6px">Visitas</th>
                <th class="r" style="padding:3px 6px">Asesores Cap.</th>
                <th class="r" style="padding:3px 6px">PDV Visitados</th>
                <th class="r" style="padding:3px 6px">% Formación</th>
              </tr>
            </thead>
            <tbody>
              ${TRADICIONAL_DATA.visitas.map((v, i) => {
                const fin = cobMeses[i] ? cobMeses[i].financiaron : 0;
                const pctF = fin > 0 ? (v.visitas / fin * 100) : 0;
                const bType = pctF >= 100 ? 'g' : pctF >= 70 ? 'y' : 'r';
                return `
                  <tr>
                    <td style="padding:2px 6px"><strong>${v.mes}</strong></td>
                    <td class="r" style="padding:2px 6px"><strong>${v.visitas}</strong></td>
                    <td class="r" style="padding:2px 6px">${v.asesores}</td>
                    <td class="r" style="padding:2px 6px">${v.pdvs}</td>
                    <td class="r" style="padding:2px 6px">${fin > 0 ? badge(pctF.toFixed(0) + ' %', bType) : badge('S/D', 'y')}</td>
                  </tr>
                `;
              }).join('')}
              ${(() => {
                const totPdv = TRADICIONAL_DATA.visitas.reduce((s, v) => s + v.pdvs, 0);
                return `
                  <tr class="total">
                    <td style="padding:3px 6px">Total Ene-${lastMes}</td>
                    <td class="r" style="padding:3px 6px">${fmt(totalVisitas)}</td>
                    <td class="r" style="padding:3px 6px">${fmt(totAses)}</td>
                    <td class="r" style="padding:3px 6px">${fmt(totPdv)}</td>
                    <td class="r" style="padding:3px 6px">${badge(pctFormTotal.toFixed(0) + ' %', 'g')}</td>
                  </tr>
                `;
              })()}
            </tbody>
          </table>
        </div>
        <div style="font-size:.56rem; color:var(--gray3); margin-top:6px; line-height:1.35; flex-shrink:0">
          * % Formación = visitas de formación / asesores activos que financiaron ese mes (&gt;100 % refleja refuerzos y formación preventiva en puntos nuevos).
        </div>
      </div>

      <div class="panel" style="padding:10px 14px; display:flex; flex-direction:column; min-height:0">
        <h3 style="margin-bottom:4px; padding-bottom:3px; font-size:.76rem; border-bottom:1px dashed rgba(18,1,128,0.1); flex-shrink:0">${icon('bar-chart-3')} Evolución de visitas por mes</h3>
        <div class="chart-wrap" style="margin-top:6px; flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between; gap:4px">
          ${TRADICIONAL_DATA.visitas.map(v => {
            const pct = (v.visitas / bestMonth.visitas * 100).toFixed(0) + '%';
            const isPeak = v.mes === bestMonth.mes;
            const gradient = isPeak ? 'linear-gradient(90deg, #120180, #00CD93)' : 'linear-gradient(90deg, #00CD93, #5AE280)';
            return `
              <div class="bar-row" style="margin:0; flex:1; display:flex; align-items:center">
                <span class="bar-label" style="font-size:.68rem; font-weight:700; width:36px">${v.mes}</span>
                <div class="bar-track" style="height:16px; background:rgba(18,1,128,0.06); border-radius:7px">
                  <div class="bar-fill" data-w="${pct}" style="width:0; background:${gradient}; height:100%; border-radius:7px; transition: width 0.8s ease-out;"></div>
                </div>
                <span class="bar-val" style="font-size:.68rem; font-weight:800; width:34px; text-align:right">${v.visitas}</span>
              </div>
            `;
          }).join('')}
        </div>
        <div style="font-size:.56rem; color:var(--gray3); margin-top:6px; line-height:1.35; flex-shrink:0">
          Tras el pico de ${NOMBRE_MES[bestMonth.mes]} (${bestMonth.visitas} visitas), el segundo semestre retomó ritmo alto con ${segundoSemMin}–${segundoSemMax} visitas/mes (jul–oct).
        </div>
      </div>
    </div>
    <div class="alert alert-info" style="margin-top:0; margin-bottom:0; padding:10px 16px; border-left: 4px solid var(--teal); background: rgba(0,205,147,0.06); flex-shrink:0">
      <span class="ico">${icon('shield-check')}</span>
      <span style="font-size:.68rem; line-height:1.4; color:var(--dark)"><strong>Logro del periodo:</strong> El canal Tradicional acumula <strong>${fmt(totalVisitas)} visitas de formación</strong> (${pctFormTotal.toFixed(0)} % sobre la base activa de financiadores, superando el 100 % en los 10 meses) y un repunte sostenido en el 2S (<strong>${penultimoMes.visitas} visitas en ${NOMBRE_MES[penultimoMes.mes]} y ${ultimoMes.visitas} en ${NOMBRE_MES[ultimoMes.mes]}</strong>).</span>
    </div>
    </div>
  `;
}

function renderVentasCP() {
  const el = document.getElementById('ventas-cp-body');
  if (!el) return;

  const cp = TRADICIONAL_DATA.ventas.cp;
  const cpCantadas = cp.reduce((s, v) => s + v.cantadas, 0);
  const cpPositivas = cp.reduce((s, v) => s + v.positivas, 0);
  const cpFinanciaciones = cp.reduce((s, v) => s + v.financiaciones, 0);
  const cpEfect = cpCantadas > 0 ? (cpPositivas / cpCantadas * 100) : 0;

  const lastIdxV = cp.length - 1;
  const lastMesV = cp[lastIdxV].mes;
  const avgAliados = Math.round(cp.reduce((s, v) => s + v.aliados, 0) / cp.length);
  const avgGestores = Math.round(cp.reduce((s, v) => s + v.gestores, 0) / cp.length);
  const picoFin = cp.reduce((best, v) => v.financiaciones > best.financiaciones ? v : best, cp[0]);
  const picoPos = cp.reduce((best, v) => v.positivas > best.positivas ? v : best, cp[0]);
  const maxPos = Math.max(...cp.map(x => x.positivas));

  el.innerHTML = `
    <div style="height:100%; display:flex; flex-direction:column; min-height:0">
    <div class="kpi-grid" style="gap:10px; margin-bottom:8px; flex-shrink:0">
      <div class="kpi-card green" style="padding:8px 16px">
        <div class="kpi-label" style="font-size:.6rem">Ventas CP Positivas Ene-${lastMesV}</div>
        <div class="kpi-val" style="font-size:1.3rem">${fmt(cpPositivas)}</div>
        <div class="kpi-sub" style="font-size:.54rem">De ${fmt(cpCantadas)} cantadas (${cpEfect.toFixed(1).replace('.', ',')} % efect.)</div>
      </div>
      <div class="kpi-card" style="padding:8px 16px">
        <div class="kpi-label" style="font-size:.6rem">Financiaciones CP Ene-${lastMesV}</div>
        <div class="kpi-val" style="font-size:1.3rem">${fmt(cpFinanciaciones)}</div>
        <div class="kpi-sub" style="font-size:.54rem">${cp[lastIdxV].aliados} aliados activos a cierre</div>
      </div>
      <div class="kpi-card" style="padding:8px 16px">
        <div class="kpi-label" style="font-size:.6rem">Pico Mensual CP</div>
        <div class="kpi-val" style="font-size:1.3rem">${fmt(picoPos.positivas)}</div>
        <div class="kpi-sub" style="font-size:.54rem">${picoPos.mes} · ${fmt(picoPos.financiaciones)} financiaciones</div>
      </div>
      <div class="kpi-card warn" style="padding:8px 16px">
        <div class="kpi-label" style="font-size:.6rem">Cierre ${lastMesV} 2026</div>
        <div class="kpi-val" style="font-size:1.3rem">${fmt(cp[lastIdxV].positivas)}</div>
        <div class="kpi-sub" style="font-size:.54rem">${fmt(cp[lastIdxV].cantadas)} cantadas · ${fmt(cp[lastIdxV].financiaciones)} financ.</div>
      </div>
    </div>

    <div class="two-col" style="gap:12px; flex:1; min-height:0; grid-template-rows:minmax(0,1fr)">
      <div class="panel" style="padding:10px 14px; display:flex; flex-direction:column; min-height:0">
        <h3 style="margin-bottom:4px; padding-bottom:3px; font-size:.74rem; flex-shrink:0">${icon('shield')} Cuota Protegida Tradicional (Como vamos)</h3>
        <div class="tbl-wrap" style="margin-top:2px; flex:1; min-height:0; display:flex; flex-direction:column; overflow:hidden">
          <table class="tbl-compact" style="font-size:.68rem; width:100%; height:100%; table-layout:fixed">
            <colgroup>
              <col style="width:12%">
              <col style="width:13%">
              <col style="width:14%">
              <col style="width:16%">
              <col style="width:15%">
              <col style="width:15%">
              <col style="width:15%">
            </colgroup>
            <thead>
              <tr>
                <th style="padding:3px 4px">Mes</th><th class="r" style="padding:3px 4px">Aliados</th><th class="r" style="padding:3px 4px">Gestores</th><th class="r" style="padding:3px 4px">Financ.</th>
                <th class="r" style="padding:3px 4px">Cantadas</th><th class="r" style="padding:3px 4px">Positivas</th><th class="r" style="padding:3px 4px">% Efect.</th>
              </tr>
            </thead>
            <tbody>
              ${cp.map(v => {
    const pct = v.cantadas > 0 ? (v.positivas / v.cantadas * 100) : 0;
    const bType = pct >= 75 ? 'g' : pct >= 65 ? 'y' : 'r';
    return `
                  <tr>
                    <td style="padding:2px 4px"><strong>${v.mes}</strong></td>
                    <td class="r" style="padding:2px 4px">${v.aliados}</td>
                    <td class="r" style="padding:2px 4px">${v.gestores > 0 ? v.gestores : 'S/D'}</td>
                    <td class="r" style="padding:2px 4px">${fmt(v.financiaciones)}</td>
                    <td class="r" style="padding:2px 4px">${fmt(v.cantadas)}</td>
                    <td class="r" style="padding:2px 4px"><strong>${fmt(v.positivas)}</strong></td>
                    <td class="r" style="padding:2px 4px">${badge(pct.toFixed(1).replace('.', ',') + ' %', bType)}</td>
                  </tr>
                `;
  }).join('')}
              <tr class="total">
                <td style="padding:3px 4px">Total</td>
                <td class="r" style="padding:3px 4px">${avgAliados}*</td>
                <td class="r" style="padding:3px 4px">${avgGestores}*</td>
                <td class="r" style="padding:3px 4px">${fmt(cpFinanciaciones)}</td>
                <td class="r" style="padding:3px 4px">${fmt(cpCantadas)}</td>
                <td class="r" style="padding:3px 4px">${fmt(cpPositivas)}</td>
                <td class="r" style="padding:3px 4px">${badge(cpEfect.toFixed(1).replace('.', ',') + ' %', 'g')}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="panel" style="padding:10px 14px; display:flex; flex-direction:column; min-height:0">
        <h3 style="margin-bottom:4px; padding-bottom:3px; font-size:.74rem; border-bottom:1px dashed rgba(18,1,128,0.1); flex-shrink:0">${icon('bar-chart-3')} Evolución mensual de ventas positivas CP</h3>
        <div class="chart-wrap" style="margin-top:6px; flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between; gap:4px">
          ${cp.map(v => {
    const pct = maxPos > 0 ? (v.positivas / maxPos * 100).toFixed(0) + '%' : '0%';
    const isPeak = v.mes === picoPos.mes;
    const gradient = isPeak ? 'linear-gradient(90deg, #120180, #00CD93)' : 'linear-gradient(90deg, #00CD93, #5AE280)';
    return `
              <div class="bar-row" style="margin:0; flex:1; display:flex; align-items:center">
                <span class="bar-label" style="font-size:.68rem; font-weight:700; width:36px">${v.mes}</span>
                <div class="bar-track" style="height:16px; background:rgba(18,1,128,0.06); border-radius:7px">
                  <div class="bar-fill" data-w="${pct}" style="width:0; background:${gradient}; height:100%; border-radius:7px; transition: width 0.8s ease-out;"></div>
                </div>
                <span class="bar-val" style="font-size:.68rem; font-weight:800; width:46px; text-align:right">${fmt(v.positivas)}</span>
              </div>
            `;
  }).join('')}
        </div>
        <div style="font-size:.56rem; color:var(--gray3); margin-top:6px; line-height:1.35; flex-shrink:0">
          * Aliados y Gestores en la fila de total corresponden al promedio mensual de la estructura activa del canal.
        </div>
      </div>
    </div>

    <div class="alert alert-info" style="margin-top:8px; margin-bottom:0; padding:10px 16px; border-left: 4px solid var(--green); background: rgba(90,226,128,0.08); flex-shrink:0">
      <span class="ico">${icon('trending-up')}</span>
      <span style="font-size:.68rem; line-height:1.4; color:var(--dark)"><strong>Logro Cuota Protegida:</strong> el canal Tradicional acumula a cierre de octubre <strong>${fmt(cpPositivas)} ventas positivas</strong> de Cuota Protegida sobre <strong>${fmt(cpFinanciaciones)} financiaciones</strong>; ${picoFin.mes} registró el mayor volumen de financiaciones (<strong>${fmt(picoFin.financiaciones)}</strong>) y ${picoPos.mes} el pico de ventas positivas (<strong>${fmt(picoPos.positivas)}</strong>).</span>
    </div>
    </div>
  `;
}

function renderVentasRS() {
  const el = document.getElementById('ventas-rs-body');
  if (!el) return;

  const rs = TRADICIONAL_DATA.ventas.rs;
  const rsCantadas = rs.reduce((s, v) => s + v.cantadas, 0);
  const rsPositivas = rs.reduce((s, v) => s + v.positivas, 0);
  const rsFinanciaciones = rs.reduce((s, v) => s + v.financiaciones, 0);
  const rsComp = rs.filter(v => !v.cantadasNoComparable);
  const rsEfectComp = rsComp.reduce((s, v) => s + v.cantadas, 0) > 0
    ? (rsComp.reduce((s, v) => s + v.positivas, 0) / rsComp.reduce((s, v) => s + v.cantadas, 0) * 100) : 0;

  const lastIdxV = rs.length - 1;
  const lastMesV = rs[lastIdxV].mes;
  const avgAliados = Math.round(rs.reduce((s, v) => s + v.aliados, 0) / rs.length);
  const avgGestores = Math.round(rs.reduce((s, v) => s + v.gestores, 0) / rs.length);
  const picoFin = rs.reduce((best, v) => v.financiaciones > best.financiaciones ? v : best, rs[0]);
  const picoPos = rs.reduce((best, v) => v.positivas > best.positivas ? v : best, rs[0]);
  const maxPos = Math.max(...rs.map(x => x.positivas));

  el.innerHTML = `
    <div style="height:100%; display:flex; flex-direction:column; min-height:0">
    <div class="kpi-grid" style="gap:10px; margin-bottom:8px; flex-shrink:0">
      <div class="kpi-card green" style="padding:8px 16px">
        <div class="kpi-label" style="font-size:.6rem">Ventas RS Positivas Ene-${lastMesV}</div>
        <div class="kpi-val" style="font-size:1.3rem">${fmt(rsPositivas)}</div>
        <div class="kpi-sub" style="font-size:.54rem">${rsEfectComp.toFixed(1).replace('.', ',')} % efect. sobre meses comparables</div>
      </div>
      <div class="kpi-card" style="padding:8px 16px">
        <div class="kpi-label" style="font-size:.6rem">Financiaciones RS Ene-${lastMesV}</div>
        <div class="kpi-val" style="font-size:1.3rem">${fmt(rsFinanciaciones)}</div>
        <div class="kpi-sub" style="font-size:.54rem">${rs[lastIdxV].aliados} aliados activos a cierre</div>
      </div>
      <div class="kpi-card" style="padding:8px 16px">
        <div class="kpi-label" style="font-size:.6rem">Pico Mensual RS</div>
        <div class="kpi-val" style="font-size:1.3rem">${fmt(picoPos.positivas)}</div>
        <div class="kpi-sub" style="font-size:.54rem">${picoPos.mes} · ${fmt(picoPos.financiaciones)} financiaciones</div>
      </div>
      <div class="kpi-card warn" style="padding:8px 16px">
        <div class="kpi-label" style="font-size:.6rem">Cierre ${lastMesV} 2026</div>
        <div class="kpi-val" style="font-size:1.3rem">${fmt(rs[lastIdxV].positivas)}</div>
        <div class="kpi-sub" style="font-size:.54rem">${fmt(rs[lastIdxV].cantadas)} cantadas · ${fmt(rs[lastIdxV].financiaciones)} financ.</div>
      </div>
    </div>

    <div class="two-col" style="gap:12px; flex:1; min-height:0; grid-template-rows:minmax(0,1fr)">
      <div class="panel" style="padding:10px 14px; display:flex; flex-direction:column; min-height:0">
        <h3 style="margin-bottom:4px; padding-bottom:3px; font-size:.74rem; flex-shrink:0">${icon('bike')} Rueda Seguro Tradicional (Como vamos)</h3>
        <div class="tbl-wrap" style="margin-top:2px; flex:1; min-height:0; display:flex; flex-direction:column; overflow:hidden">
          <table class="tbl-compact" style="font-size:.68rem; width:100%; height:100%; table-layout:fixed">
            <colgroup>
              <col style="width:12%">
              <col style="width:13%">
              <col style="width:14%">
              <col style="width:16%">
              <col style="width:15%">
              <col style="width:15%">
              <col style="width:15%">
            </colgroup>
            <thead>
              <tr>
                <th style="padding:3px 4px">Mes</th><th class="r" style="padding:3px 4px">Aliados</th><th class="r" style="padding:3px 4px">Gestores</th><th class="r" style="padding:3px 4px">Financ.</th>
                <th class="r" style="padding:3px 4px">Cantadas</th><th class="r" style="padding:3px 4px">Positivas</th><th class="r" style="padding:3px 4px">% Efect.</th>
              </tr>
            </thead>
            <tbody>
              ${rs.map(v => {
    const pct = v.cantadas > 0 ? Math.min(100, v.positivas / v.cantadas * 100) : 0;
    const bType = v.cantadasNoComparable ? 'g' : (pct >= 70 ? 'g' : pct >= 55 ? 'y' : 'r');
    const showEfect = v.cantadasNoComparable ? '100 %*' : `${pct.toFixed(1).replace('.', ',')} %`;
    return `
                  <tr>
                    <td style="padding:2px 4px"><strong>${v.mes}</strong></td>
                    <td class="r" style="padding:2px 4px">${v.aliados}</td>
                    <td class="r" style="padding:2px 4px">${v.gestores > 0 ? v.gestores : 'S/D'}</td>
                    <td class="r" style="padding:2px 4px">${fmt(v.financiaciones)}</td>
                    <td class="r" style="padding:2px 4px;${v.cantadasNoComparable ? 'color:var(--gray3)' : ''}">${fmt(v.cantadas)}${v.cantadasNoComparable ? '*' : ''}</td>
                    <td class="r" style="padding:2px 4px"><strong>${fmt(v.positivas)}</strong></td>
                    <td class="r" style="padding:2px 4px">${badge(showEfect, bType)}</td>
                  </tr>
                `;
  }).join('')}
              <tr class="total">
                <td style="padding:3px 4px">Total</td>
                <td class="r" style="padding:3px 4px">${avgAliados}*</td>
                <td class="r" style="padding:3px 4px">${avgGestores}*</td>
                <td class="r" style="padding:3px 4px">${fmt(rsFinanciaciones)}</td>
                <td class="r" style="padding:3px 4px">${fmt(rsCantadas)}</td>
                <td class="r" style="padding:3px 4px">${fmt(rsPositivas)}</td>
                <td class="r" style="padding:3px 4px">${badge(rsEfectComp.toFixed(1).replace('.', ',') + ' %*', 'g')}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="panel" style="padding:10px 14px; display:flex; flex-direction:column; min-height:0">
        <h3 style="margin-bottom:4px; padding-bottom:3px; font-size:.74rem; border-bottom:1px dashed rgba(18,1,128,0.1); flex-shrink:0">${icon('bar-chart-3')} Evolución mensual de ventas positivas RS</h3>
        <div class="chart-wrap" style="margin-top:6px; flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between; gap:4px">
          ${rs.map(v => {
    const pct = maxPos > 0 ? (v.positivas / maxPos * 100).toFixed(0) + '%' : '0%';
    const isPeak = v.mes === picoPos.mes;
    const gradient = isPeak ? 'linear-gradient(90deg, #120180, #00CD93)' : 'linear-gradient(90deg, #00CD93, #5AE280)';
    return `
              <div class="bar-row" style="margin:0; flex:1; display:flex; align-items:center">
                <span class="bar-label" style="font-size:.68rem; font-weight:700; width:36px">${v.mes}</span>
                <div class="bar-track" style="height:16px; background:rgba(18,1,128,0.06); border-radius:7px">
                  <div class="bar-fill" data-w="${pct}" style="width:0; background:${gradient}; height:100%; border-radius:7px; transition: width 0.8s ease-out;"></div>
                </div>
                <span class="bar-val" style="font-size:.68rem; font-weight:800; width:46px; text-align:right">${fmt(v.positivas)}</span>
              </div>
            `;
  }).join('')}
        </div>
        <div style="font-size:.56rem; color:var(--gray3); margin-top:6px; line-height:1.35; flex-shrink:0">
          * Aliados y Gestores en la fila de total corresponden al promedio mensual de la estructura activa del canal. Cantadas con * (may-jun-jul-oct): Como Vamos dejó de trackear bien esta base esos meses (gestores cae de 45 a 9 en agosto) — las ventas positivas, reales, siguen del acumulado, por eso superan a "cantadas" ahí.
        </div>
      </div>
    </div>

    <div class="alert alert-info" style="margin-top:8px; margin-bottom:0; padding:10px 16px; border-left: 4px solid var(--teal); background: rgba(0,205,147,0.06); flex-shrink:0">
      <span class="ico">${icon('trending-up')}</span>
      <span style="font-size:.68rem; line-height:1.4; color:var(--dark)"><strong>Logro Rueda Seguro:</strong> el canal Tradicional alcanza a cierre de octubre <strong>${fmt(rsPositivas)} ventas positivas</strong> en Rueda Seguro sobre <strong>${fmt(rsFinanciaciones)} financiaciones</strong> de motocicletas; ${picoFin.mes} registró el pico de financiaciones (<strong>${fmt(picoFin.financiaciones)}</strong>) y ${picoPos.mes} el máximo de ventas positivas (<strong>${fmt(picoPos.positivas)}</strong>).</span>
    </div>
    </div>
  `;
}

function renderCoberturaCP() {
  const el = document.getElementById('cobertura-cp-body');
  if (!el) return;

  const aliados = TRADICIONAL_DATA.cobertura.aliados;
  // Cobertura sobre el universo total identificado del aliado: Capacitados / (Financiaron + Capacitados - Ambos)
  // Siempre acotada a 0–100 %, sin sobreestimación por denominadores pequeños.
  const calcCobUniv = a => {
    const univ = a.financiaron + a.capacitados - a.ambos;
    return univ > 0 ? (a.capacitados / univ * 100) : 0;
  };
  const colCP = [...(TRADICIONAL_DATA.cobertura.aliadosCP || aliados.filter(a => a.producto === 'CP'))]
    .sort((a, b) => b.capacitados - a.capacitados || a.aliado.localeCompare(b.aliado));
  const mesesCP = TRADICIONAL_DATA.cobertura.mesesCP || TRADICIONAL_DATA.cobertura.meses;
  const mapaCP = TRADICIONAL_DATA.mapaCP || TRADICIONAL_DATA.mapa;

  const totCPFin = colCP.reduce((s, a) => s + a.financiaron, 0);
  const totCPCap = colCP.reduce((s, a) => s + a.capacitados, 0);
  const totCPAmb = colCP.reduce((s, a) => s + a.ambos, 0);
  const totCPUniv = totCPFin + totCPCap - totCPAmb;
  const cobCPPct = totCPUniv > 0 ? (totCPCap / totCPUniv * 100) : 0;
  const totVisitasGeo = mapaCP.reduce((s, pt) => s + pt.visits, 0);

  const lastMesC = TRADICIONAL_DATA.visitas[TRADICIONAL_DATA.visitas.length - 1].mes;
  // mesesCP/colCP siguen al último "Como vamos"/conciliación cerrado (puede ir más
  // atrás que visitas/mapa, que ya incorporan el formulario de formación más reciente).
  const lastMesCob = mesesCP[mesesCP.length - 1].mes;
  const colSizeCP = Math.ceil(mapaCP.length / 3);
  const mapaColsCP = [
    mapaCP.slice(0, colSizeCP),
    mapaCP.slice(colSizeCP, colSizeCP * 2),
    mapaCP.slice(colSizeCP * 2),
  ];
  const miniBadge = (txt, type) => {
    const c = { g: ['rgba(0,205,147,.15)', '#008060'], r: ['rgba(255,107,53,.15)', '#c44a1a'], y: ['rgba(255,200,0,.2)', '#8a6200'] }[type];
    return `<span style="display:inline-block;padding:0 5px;border-radius:8px;font-size:.54rem;font-weight:700;line-height:1.35;background:${c[0]};color:${c[1]};white-space:nowrap">${txt}</span>`;
  };

  el.innerHTML = `
    <div style="height:100%; display:flex; flex-direction:column; min-height:0; padding-bottom:14px; box-sizing:border-box">
    <div class="kpi-grid" style="gap:10px; margin-bottom:10px; flex-shrink:0">
      <div class="kpi-card green" style="padding:7px 14px">
        <div class="kpi-label" style="font-size:.58rem">Cobertura Acumulada CP</div>
        <div class="kpi-val" style="font-size:1.25rem">${cobCPPct.toFixed(1).replace('.', ',')} %</div>
        <div class="kpi-sub" style="font-size:.52rem">${totCPCap} capacitados sobre ${totCPUniv} asesores del universo</div>
      </div>
      <div class="kpi-card" style="padding:7px 14px">
        <div class="kpi-label" style="font-size:.58rem">Aliados CP Evaluados</div>
        <div class="kpi-val" style="font-size:1.25rem">${colCP.length}</div>
        <div class="kpi-sub" style="font-size:.52rem">${totCPFin} asesores financiaron en Ene-${lastMesCob}</div>
      </div>
      <div class="kpi-card" style="padding:7px 14px">
        <div class="kpi-label" style="font-size:.58rem">Asesores Capacitados CP</div>
        <div class="kpi-val" style="font-size:1.25rem">${totCPCap}</div>
        <div class="kpi-sub" style="font-size:.52rem">Únicos por aliado en Ene-${lastMesCob} 2026</div>
      </div>
      <div class="kpi-card" style="padding:7px 14px">
        <div class="kpi-label" style="font-size:.58rem">Zonas Visitadas CP</div>
        <div class="kpi-val" style="font-size:1.25rem">${mapaCP.length}</div>
        <div class="kpi-sub" style="font-size:.52rem">${totVisitasGeo} visitas en aliados de Cuota Protegida</div>
      </div>
    </div>

    <div class="two-col" style="gap:12px; flex:1; min-height:0; grid-template-columns:0.95fr 1.15fr; grid-template-rows:minmax(0,1fr)">
      <!-- Columna Izquierda (estilo Retail): Cobertura por Mes a altura completa -->
      <div class="panel" style="padding:10px 14px; display:flex; flex-direction:column; min-height:0">
        <h3 style="margin-bottom:4px; padding-bottom:4px; font-size:.74rem; flex-shrink:0">${icon('calendar')} Cobertura por Mes · Aliados CP (Ene-${lastMesCob})</h3>
        <p style="font-size:.58rem; color:var(--gray3); margin:0 0 6px; flex-shrink:0">
          Asesores capacitados por mes y porcentaje de cobertura sobre el universo activo de Cuota Protegida (0–100 %).
        </p>
        <div class="tbl-wrap" style="margin-top:0; flex:1; min-height:0; display:flex; flex-direction:column; overflow:hidden">
          <table class="tbl-compact" style="width:100%; height:100%; table-layout:fixed; font-size:.68rem">
            <colgroup>
              <col style="width:20%">
              <col style="width:24%">
              <col style="width:28%">
              <col style="width:28%">
            </colgroup>
            <thead>
              <tr>
                <th style="padding:4px 8px">Mes</th>
                <th class="r" style="padding:4px 8px">Financiaron</th>
                <th class="r" style="padding:4px 8px">Capacitados</th>
                <th class="r" style="padding:4px 8px">Cobertura %</th>
              </tr>
            </thead>
            <tbody>
              ${mesesCP.map(m => {
    const cob = calcCobUniv(m);
    const bType = cob >= 50 ? 'g' : cob >= 30 ? 'y' : 'r';
    return `
                <tr>
                  <td style="padding:2px 8px"><strong>${m.mes}</strong></td>
                  <td class="r" style="padding:2px 8px">${m.financiaron}</td>
                  <td class="r" style="padding:2px 8px"><strong>${m.capacitados}</strong></td>
                  <td class="r" style="padding:2px 8px">${badge(cob.toFixed(1).replace('.', ',') + ' %', bType)}</td>
                </tr>
              `;
  }).join('')}
              ${(() => {
      const avg = k => Math.round(mesesCP.reduce((s, m) => s + m[k], 0) / mesesCP.length);
      const totMFin = mesesCP.reduce((s, m) => s + m.financiaron, 0);
      const totMCap = mesesCP.reduce((s, m) => s + m.capacitados, 0);
      const totMAmb = mesesCP.reduce((s, m) => s + m.ambos, 0);
      const totMUniv = totMFin + totMCap - totMAmb;
      const totCob = totMUniv > 0 ? (totMCap / totMUniv * 100) : 0;
      return `
                <tr class="total">
                  <td style="padding:4px 8px">Prom. Ene-${lastMesCob}</td>
                  <td class="r" style="padding:4px 8px">${avg('financiaron')}</td>
                  <td class="r" style="padding:4px 8px">${avg('capacitados')}</td>
                  <td class="r" style="padding:4px 8px">${badge(totCob.toFixed(1).replace('.', ',') + ' %', totCob >= 40 ? 'g' : 'y')}</td>
                </tr>
              `;
    })()}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Columna Derecha (estilo Retail): Aliados CP arriba + Municipios 3 cols abajo -->
      <div style="display:flex; flex-direction:column; gap:10px; min-height:0">
        <div class="panel" style="padding:10px 14px; display:flex; flex-direction:column; gap:6px; flex:1.35; min-height:0">
          <div style="display:flex; flex-direction:column; flex:1; min-height:0">
            <h3 style="margin-bottom:4px; padding-bottom:4px; font-size:.74rem; flex-shrink:0">${icon('shield')} Capacitados y cobertura real por aliado · CP (Ene-${lastMesCob})</h3>
            <div class="tbl-wrap" style="margin-top:2px; flex:1; min-height:0; display:flex; flex-direction:column; overflow:hidden">
              <table class="tbl-compact" style="width:100%; height:100%; table-layout:fixed; font-size:.64rem">
                <colgroup>
                  <col style="width:58%">
                  <col style="width:20%">
                  <col style="width:22%">
                </colgroup>
                <thead>
                  <tr>
                    <th style="padding:3px 8px">Aliado CP</th>
                    <th class="r" style="padding:3px 8px">Capacitados</th>
                    <th class="r" style="padding:3px 8px">Cobertura</th>
                  </tr>
                </thead>
                <tbody>
                  ${colCP.map(a => {
    const pct = totCPCap > 0 ? (a.capacitados / totCPCap * 100) : 0;
    const showCob = `${pct.toFixed(1).replace('.', ',')} %`;
    const bType = pct >= 10 ? 'g' : pct >= 4 ? 'y' : 'r';
    return `
                    <tr>
                      <td style="padding:1.5px 8px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;" title="${a.aliado}"><strong>${a.aliado}</strong></td>
                      <td class="r" style="padding:1.5px 8px"><strong>${a.capacitados}</strong></td>
                      <td class="r" style="padding:1.5px 8px">${miniBadge(showCob, bType)}</td>
                    </tr>
                  `;
  }).join('')}
                  <tr class="total">
                    <td style="padding:3px 8px">Total CP (${colCP.length} aliados)</td>
                    <td class="r" style="padding:3px 8px"><strong>${totCPCap}</strong></td>
                    <td class="r" style="padding:3px 8px">${miniBadge('100,0 %', 'g')}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          ${(() => {
            const top3 = colCP.slice(0, 3);
            const top3Sum = top3.reduce((s, a) => s + a.capacitados, 0);
            const top3Pct = totCPCap > 0 ? Math.round(top3Sum / totCPCap * 100) : 0;
            const desc = top3.map(a => `<strong>${a.aliado} (${(a.capacitados / totCPCap * 100).toFixed(1).replace('.', ',')} %)</strong>`).join(', ');
            return `<div style="font-size:.54rem; color:var(--gray3); line-height:1.3; flex-shrink:0"><strong>Destacados CP:</strong> el Top 3 concentra el <strong>${top3Pct} %</strong> de los ${totCPCap} asesores capacitados: ${desc}.</div>`;
          })()}
        </div>

        <div class="panel" style="padding:10px 14px; display:flex; flex-direction:column; flex:0.75; min-height:0">
          <h3 style="margin-bottom:4px; padding-bottom:4px; font-size:.74rem; flex-shrink:0">${icon('map-pin')} Municipios Visitados · Aliados CP (Ene-${lastMesC})</h3>
          <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:12px; flex:1; min-height:0; align-items:stretch">
            ${mapaColsCP.map(col => `
              <div style="display:flex; flex-direction:column; justify-content:space-between">
                <table class="tbl-compact" style="font-size:.60rem; table-layout:fixed; width:100%; height:100%">
                  <colgroup><col style="width:76%"><col style="width:24%"></colgroup>
                  <tbody>
                    ${col.map(pt => `
                      <tr>
                        <td style="padding:1.5px 4px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis"><strong>${pt.name}</strong></td>
                        <td class="r" style="padding:1.5px 4px; font-weight:700; color:var(--teal)">${pt.visits}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
    </div>
  `;
}

function renderCoberturaRS() {
  const el = document.getElementById('cobertura-rs-body');
  if (!el) return;

  const aliados = TRADICIONAL_DATA.cobertura.aliados;
  // Cobertura sobre el universo total identificado: Capacitados / (Financiaron + Capacitados - Ambos)
  // Siempre acotada a 0–100 %, sin porcentajes inflados (>100 %) por denominadores pequeños.
  const calcCobRS = a => {
    const univ = a.financiaron + a.capacitados - a.ambos;
    return univ > 0 ? (a.capacitados / univ * 100) : 0;
  };
  const colRS = [...(TRADICIONAL_DATA.cobertura.aliadosRS || aliados.filter(a => a.producto === 'RS'))]
    .sort((a, b) => b.capacitados - a.capacitados || a.aliado.localeCompare(b.aliado));
  const mesesRS = TRADICIONAL_DATA.cobertura.mesesRS || TRADICIONAL_DATA.cobertura.meses;
  const mapaRS = TRADICIONAL_DATA.mapaRS || TRADICIONAL_DATA.mapa;

  const totRSFin = colRS.reduce((s, a) => s + a.financiaron, 0);
  const totRSCap = colRS.reduce((s, a) => s + a.capacitados, 0);
  const totRSAmb = colRS.reduce((s, a) => s + a.ambos, 0);
  const totRSUniv = totRSFin + totRSCap - totRSAmb;
  const cobRSPct = totRSUniv > 0 ? (totRSCap / totRSUniv * 100) : 0;
  const totVisitasGeo = mapaRS.reduce((s, pt) => s + pt.visits, 0);

  const lastMesC = TRADICIONAL_DATA.visitas[TRADICIONAL_DATA.visitas.length - 1].mes;
  // mesesRS/colRS siguen al último "Como vamos"/conciliación cerrado (puede ir más
  // atrás que visitas/mapa, que ya incorporan el formulario de formación más reciente).
  const lastMesCob = mesesRS[mesesRS.length - 1].mes;
  const colSizeRS = Math.ceil(mapaRS.length / 3);
  const mapaColsRS = [
    mapaRS.slice(0, colSizeRS),
    mapaRS.slice(colSizeRS, colSizeRS * 2),
    mapaRS.slice(colSizeRS * 2),
  ];
  const miniBadge = (txt, type) => {
    const c = { g: ['rgba(0,205,147,.15)', '#008060'], r: ['rgba(255,107,53,.15)', '#c44a1a'], y: ['rgba(255,200,0,.2)', '#8a6200'] }[type];
    return `<span style="display:inline-block;padding:0 5px;border-radius:8px;font-size:.52rem;font-weight:700;line-height:1.3;background:${c[0]};color:${c[1]};white-space:nowrap">${txt}</span>`;
  };

  el.innerHTML = `
    <div style="height:100%; display:flex; flex-direction:column; min-height:0; padding-bottom:14px; box-sizing:border-box">
    <div class="kpi-grid" style="gap:10px; margin-bottom:10px; flex-shrink:0">
      <div class="kpi-card green" style="padding:7px 14px">
        <div class="kpi-label" style="font-size:.58rem">Cobertura Acumulada RS</div>
        <div class="kpi-val" style="font-size:1.25rem">${cobRSPct.toFixed(1).replace('.', ',')} %</div>
        <div class="kpi-sub" style="font-size:.52rem">${totRSCap} capacitados sobre ${totRSUniv} asesores del universo</div>
      </div>
      <div class="kpi-card" style="padding:7px 14px">
        <div class="kpi-label" style="font-size:.58rem">Aliados RS Evaluados</div>
        <div class="kpi-val" style="font-size:1.25rem">${colRS.length}</div>
        <div class="kpi-sub" style="font-size:.52rem">${totRSFin} asesores financiaron en Ene-${lastMesCob}</div>
      </div>
      <div class="kpi-card" style="padding:7px 14px">
        <div class="kpi-label" style="font-size:.58rem">Asesores Capacitados RS</div>
        <div class="kpi-val" style="font-size:1.25rem">${totRSCap}</div>
        <div class="kpi-sub" style="font-size:.52rem">Únicos por aliado en Ene-${lastMesCob} 2026</div>
      </div>
      <div class="kpi-card" style="padding:7px 14px">
        <div class="kpi-label" style="font-size:.58rem">Zonas Visitadas RS</div>
        <div class="kpi-val" style="font-size:1.25rem">${mapaRS.length}</div>
        <div class="kpi-sub" style="font-size:.52rem">${totVisitasGeo} visitas en aliados de Rueda Seguro</div>
      </div>
    </div>

    <div class="two-col" style="gap:12px; flex:1; min-height:0; grid-template-columns:0.95fr 1.15fr; grid-template-rows:minmax(0,1fr)">
      <!-- Columna Izquierda (estilo Retail): Cobertura por Mes a altura completa -->
      <div class="panel" style="padding:10px 14px; display:flex; flex-direction:column; min-height:0">
        <h3 style="margin-bottom:4px; padding-bottom:4px; font-size:.74rem; flex-shrink:0">${icon('calendar')} Cobertura por Mes · Aliados RS (Ene-${lastMesCob})</h3>
        <p style="font-size:.58rem; color:var(--gray3); margin:0 0 6px; flex-shrink:0">
          Asesores capacitados por mes y porcentaje de cobertura sobre el universo activo de Rueda Seguro (0–100 %).
        </p>
        <div class="tbl-wrap" style="margin-top:0; flex:1; min-height:0; display:flex; flex-direction:column; overflow:hidden">
          <table class="tbl-compact" style="width:100%; height:100%; table-layout:fixed; font-size:.68rem">
            <colgroup>
              <col style="width:20%">
              <col style="width:24%">
              <col style="width:28%">
              <col style="width:28%">
            </colgroup>
            <thead>
              <tr>
                <th style="padding:4px 8px">Mes</th>
                <th class="r" style="padding:4px 8px">Financiaron</th>
                <th class="r" style="padding:4px 8px">Capacitados</th>
                <th class="r" style="padding:4px 8px">Cobertura %</th>
              </tr>
            </thead>
            <tbody>
              ${mesesRS.map(m => {
    const cob = calcCobRS(m);
    const bType = cob >= 60 ? 'g' : cob >= 35 ? 'y' : 'r';
    return `
                <tr>
                  <td style="padding:2px 8px"><strong>${m.mes}</strong></td>
                  <td class="r" style="padding:2px 8px">${m.financiaron}</td>
                  <td class="r" style="padding:2px 8px"><strong>${m.capacitados}</strong></td>
                  <td class="r" style="padding:2px 8px">${badge(cob.toFixed(1).replace('.', ',') + ' %', bType)}</td>
                </tr>
              `;
  }).join('')}
              ${(() => {
      const avg = k => Math.round(mesesRS.reduce((s, m) => s + m[k], 0) / mesesRS.length);
      const totMFin = mesesRS.reduce((s, m) => s + m.financiaron, 0);
      const totMCap = mesesRS.reduce((s, m) => s + m.capacitados, 0);
      const totMAmb = mesesRS.reduce((s, m) => s + m.ambos, 0);
      const totMUniv = totMFin + totMCap - totMAmb;
      const totCob = totMUniv > 0 ? (totMCap / totMUniv * 100) : 0;
      return `
                <tr class="total">
                  <td style="padding:4px 8px">Prom. Ene-${lastMesCob}</td>
                  <td class="r" style="padding:4px 8px">${avg('financiaron')}</td>
                  <td class="r" style="padding:4px 8px">${avg('capacitados')}</td>
                  <td class="r" style="padding:4px 8px">${badge(totCob.toFixed(1).replace('.', ',') + ' %', 'g')}</td>
                </tr>
              `;
    })()}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Columna Derecha (estilo Retail): Aliados RS arriba + Municipios 3 cols abajo -->
      <div style="display:flex; flex-direction:column; gap:10px; min-height:0">
        <div class="panel" style="padding:10px 14px; display:flex; flex-direction:column; gap:4px; flex:1.55; min-height:0">
          <h3 style="margin-bottom:3px; padding-bottom:3px; font-size:.74rem; flex-shrink:0">${icon('bike')} Capacitados y cobertura real por aliado · RS (Ene-${lastMesCob})</h3>
          <div class="tbl-wrap" style="margin-top:0; flex:1; min-height:0; display:flex; flex-direction:column; overflow:hidden">
            <table class="tbl-compact" style="width:100%; height:100%; table-layout:fixed; font-size:.58rem">
              <colgroup>
                <col style="width:58%">
                <col style="width:20%">
                <col style="width:22%">
              </colgroup>
              <thead>
                <tr>
                  <th style="padding:2px 8px">Aliado RS</th>
                  <th class="r" style="padding:2px 8px">Capacitados</th>
                  <th class="r" style="padding:2px 8px">Cobertura</th>
                </tr>
              </thead>
              <tbody>
                ${colRS.map(a => {
    const pct = totRSCap > 0 ? (a.capacitados / totRSCap * 100) : 0;
    const showCob = `${pct.toFixed(1).replace('.', ',')} %`;
    const bType = pct >= 10 ? 'g' : pct >= 4 ? 'y' : 'r';
    return `
                  <tr>
                    <td style="padding:1px 8px; line-height:1.15; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;" title="${a.aliado}"><strong>${a.aliado}</strong></td>
                    <td class="r" style="padding:1px 8px; line-height:1.15"><strong>${a.capacitados}</strong></td>
                    <td class="r" style="padding:1px 8px; line-height:1.15">${miniBadge(showCob, bType)}</td>
                  </tr>
                `;
  }).join('')}
                <tr class="total">
                  <td style="padding:2px 8px; line-height:1.15">Total RS (${colRS.length} aliados)</td>
                  <td class="r" style="padding:2px 8px; line-height:1.15"><strong>${totRSCap}</strong></td>
                  <td class="r" style="padding:2px 8px; line-height:1.15">${miniBadge('100,0 %', 'g')}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="panel" style="padding:8px 14px; display:flex; flex-direction:column; flex:0.55; min-height:0">
          <h3 style="margin-bottom:4px; padding-bottom:3px; font-size:.74rem; flex-shrink:0">${icon('map-pin')} Municipios Visitados · Aliados RS (Ene-${lastMesC})</h3>
          <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:12px; flex:1; min-height:0; align-items:stretch">
            ${mapaColsRS.map(col => `
              <div style="display:flex; flex-direction:column; justify-content:space-between">
                <table class="tbl-compact" style="font-size:.60rem; table-layout:fixed; width:100%; height:100%">
                  <colgroup><col style="width:76%"><col style="width:24%"></colgroup>
                  <tbody>
                    ${col.map(pt => `
                      <tr>
                        <td style="padding:1.5px 4px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis"><strong>${pt.name}</strong></td>
                        <td class="r" style="padding:1.5px 4px; font-weight:700; color:var(--teal)">${pt.visits}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
    </div>
  `;
}

function coberturaTab(name) {
  // No-op ya que el mapa fue removido por diseño
}
