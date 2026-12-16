// ============================================================
//  INFORME CANAL RETAIL 2026 – app_retail.js
//  Renderizado dinámico de la presentación e integración de mapa Leaflet.js
// ============================================================

/* ── STATE ──────────────────────────────────────────────────── */
let current = 0;
let animating = false;
const animated = new Set();
let slides = [];
let map = null;

const NAV_LABELS = [
  'Formación', 'Cobertura', 'Ventas CP', 'Ventas RS'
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
   viven en ../core/deck-engine.js (compartido con Tradicional).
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

  RETAIL_DATA.mapa.forEach(pt => {
    const x = getX(pt.lon);
    const y = getY(pt.lat);
    const radius = Math.max(5, Math.min(15, 5 + (pt.visits / 12)));

    // Interactive node
    svgMarkers += `
      <g style="cursor: pointer;"
         onmouseover="window.showMapTooltip(event, '${pt.name}', ${pt.visits})"
         onmouseout="window.hideMapTooltip()">
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${radius.toFixed(1)}" fill="var(--teal)" fill-opacity="0.8">
          <animate attributeName="r" values="${radius.toFixed(1)};${(radius+2).toFixed(1)};${radius.toFixed(1)}" dur="2s" repeatCount="indefinite" />
        </circle>
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(radius+3).toFixed(1)}" fill="none" stroke="var(--green)" stroke-width="1" stroke-opacity="0.5">
          <animate attributeName="r" values="${(radius+1).toFixed(1)};${(radius+6).toFixed(1)}" dur="2.5s" repeatCount="indefinite" />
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

  window.showMapTooltip = function(e, name, visits) {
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

  window.hideMapTooltip = function() {
    const tt = document.getElementById('map-tooltip');
    if (tt) tt.style.display = 'none';
  };
}

/* ── RENDER DYNAMIC SLIDES ──────────────────────────────────── */
function renderSlides() {
  renderFormacion();
  renderVentasCP();
  renderVentasRS();
  renderCobertura();
}

function renderFormacion() {
  const el = document.getElementById('formacion-body');
  if (!el) return;

  const lastIdx = RETAIL_DATA.visitas.length - 1;
  const lastMes = RETAIL_DATA.visitas[lastIdx].mes;
  // ventas.cp/rs siguen a corte del último "Como vamos" cerrado (puede ir más atrás que
  // visitas, que ya incorpora el formulario de formación de meses más recientes).
  const lastIdxV = RETAIL_DATA.ventas.cp.length - 1;
  const lastMesV = RETAIL_DATA.ventas.cp[lastIdxV].mes;
  const totalVisitas = RETAIL_DATA.visitas.reduce((s, v) => s + v.visitas, 0);
  const eneVisits = RETAIL_DATA.visitas[0].visitas;
  const junVisits = RETAIL_DATA.visitas[lastIdx].visitas;
  const dropPct = ((eneVisits - junVisits) / eneVisits * 100).toFixed(0);

  const pdvIni = RETAIL_DATA.ventas.cp[0].pdv;
  const pdvFin = RETAIL_DATA.ventas.cp[lastIdxV].pdv;
  const pdvDropPct = ((pdvIni - pdvFin) / pdvIni * 100).toFixed(0);

  const efPorPdvIni = RETAIL_DATA.ventas.cp[0].efectivas / pdvIni;
  const efPorPdvFin = RETAIL_DATA.ventas.cp[lastIdxV].efectivas / pdvFin;
  const efPorPdvUp = ((efPorPdvFin - efPorPdvIni) / efPorPdvIni * 100).toFixed(0);

  el.innerHTML = `
    <div style="height:100%; display:flex; flex-direction:column; min-height:0">
    <div class="kpi-grid" style="gap:10px; margin-bottom:8px; flex-shrink:0">
      <div class="kpi-card" style="padding:8px 16px">
        <div class="kpi-label" style="font-size:.63rem">Visitas Realizadas Ene-${lastMes}</div>
        <div class="kpi-val" style="font-size:1.35rem">${fmt(totalVisitas)}</div>
        <div class="kpi-sub" style="font-size:.56rem">Total de formación acumulada (Ene - ${lastMes} 2026)</div>
      </div>
      <div class="kpi-card green" style="padding:8px 16px">
        <div class="kpi-label" style="font-size:.63rem">Eficiencia por PDV Activo</div>
        <div class="kpi-val" style="font-size:1.35rem">+${efPorPdvUp} %</div>
        <div class="kpi-sub" style="font-size:.56rem">De ${efPorPdvIni.toFixed(1).replace('.', ',')} a ${efPorPdvFin.toFixed(1).replace('.', ',')} pólizas por PDV activo</div>
      </div>
    </div>

    <div class="two-col" style="gap:12px; margin-bottom:8px; flex:1; min-height:0; grid-template-rows:minmax(0,1fr)">
      <div class="panel" style="padding:10px 14px; display:flex; flex-direction:column; min-height:0">
        <h3 style="margin-bottom:4px; padding-bottom:3px; font-size:.76rem; border-bottom:1px dashed rgba(18,1,128,0.1); flex-shrink:0">${icon('calendar')} Planta activa vs. formaciones por mes</h3>
        <div class="tbl-wrap" style="margin-top:2px; flex:1; min-height:0; display:flex; flex-direction:column; overflow:hidden">
          <table class="tbl-compact" style="font-size:.70rem; width:100%; height:100%; table-layout:fixed">
            <colgroup>
              <col style="width:18%"><col style="width:21%"><col style="width:19%"><col style="width:20%"><col style="width:22%">
            </colgroup>
            <thead>
              <tr>
                <th style="padding:3px 6px">Mes</th>
                <th class="r" style="padding:3px 6px">Planta Gestores</th>
                <th class="r" style="padding:3px 6px">Visitas</th>
                <th class="r" style="padding:3px 6px">PDV Visitados</th>
                <th class="r" style="padding:3px 6px">% Formación</th>
              </tr>
            </thead>
            <tbody>
              ${RETAIL_DATA.visitas.map((v, i) => {
                const planta = RETAIL_DATA.ventas.cp[i] ? RETAIL_DATA.ventas.cp[i].gestores : 0;
                const ratio = planta > 0 ? v.visitas / planta * 100 : 0;
                const pctActive = planta > 0 ? ratio.toFixed(0) + ' %' : 'S/D';
                const bType = planta > 0 ? (ratio >= 50 ? 'g' : ratio >= 35 ? 'y' : 'r') : 'y';
                return `
                  <tr>
                    <td style="padding:2px 6px"><strong>${v.mes}</strong></td>
                    <td class="r" style="padding:2px 6px">${planta > 0 ? planta : 'S/D'}</td>
                    <td class="r" style="padding:2px 6px">${v.visitas}</td>
                    <td class="r" style="padding:2px 6px">${v.pdvs}</td>
                    <td class="r" style="padding:2px 6px">${planta > 0 ? badge(pctActive, bType) : badge('S/D', 'y')}</td>
                  </tr>
                `;
              }).join('')}
              ${(() => {
                const n = RETAIL_DATA.visitas.length;
                const avgPlanta = Math.round(RETAIL_DATA.visitas.reduce((s, v, i) => s + (RETAIL_DATA.ventas.cp[i] ? RETAIL_DATA.ventas.cp[i].gestores : 0), 0) / n);
                const avgPct = RETAIL_DATA.visitas.reduce((s, v, i) => {
                  const planta = RETAIL_DATA.ventas.cp[i] ? RETAIL_DATA.ventas.cp[i].gestores : 0;
                  return s + (planta > 0 ? v.visitas / planta * 100 : 0);
                }, 0) / n;
                return `
                  <tr class="total">
                    <td style="padding:3px 6px">Total Ene-${lastMes}</td>
                    <td class="r" style="padding:3px 6px">${avgPlanta}*</td>
                    <td class="r" style="padding:3px 6px">${fmt(totalVisitas)}</td>
                    <td class="r" style="padding:3px 6px">${RETAIL_DATA.visitas.reduce((s, v) => s + v.pdvs, 0)}</td>
                    <td class="r" style="padding:3px 6px">${badge(avgPct.toFixed(0) + ' %', avgPct >= 50 ? 'g' : 'y')}</td>
                  </tr>
                `;
              })()}
            </tbody>
          </table>
        </div>
        <div style="font-size:.56rem; color:var(--gray3); margin-top:6px; line-height:1.35; flex-shrink:0">
          * Planta = gestores activos del "Como vamos" (promedio mensual en Total). % Formación = visitas de formación / planta activa (${fmt(totalVisitas)} visitas sobre ${fmt(RETAIL_DATA.visitas.reduce((s, v) => s + v.asesores, 0))} asesor-mes capacitados; incluye sesiones de refuerzo).
        </div>
      </div>

      <div class="panel" style="padding:10px 14px; display:flex; flex-direction:column; min-height:0">
        <h3 style="margin-bottom:6px; padding-bottom:3px; font-size:.76rem; border-bottom:1px dashed rgba(18,1,128,0.1); flex-shrink:0">${icon('trending-down')} Evolución de visitas por mes</h3>
        <div class="chart-wrap" style="margin-top:6px; flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between; gap:4px">
          ${RETAIL_DATA.visitas.map((v, i) => {
            const maxV = Math.max(...RETAIL_DATA.visitas.map(x=>x.visitas));
            const pct = (v.visitas / maxV * 100).toFixed(0) + '%';
            const colorClass = i >= RETAIL_DATA.visitas.length - 2 ? 'warn' : 'teal';
            const gradient = colorClass === 'warn' ? 'linear-gradient(90deg, #ff6b35, #ff8c5a)' : 'linear-gradient(90deg, #00CD93, #5AE280)';
            return `
              <div class="bar-row" style="margin:0; flex:1; display:flex; align-items:center">
                <span class="bar-label" style="font-size:.68rem; font-weight:700; width:36px">${v.mes}</span>
                <div class="bar-track" style="height:16px; background:rgba(18,1,128,0.06); border-radius:7px">
                  <div class="bar-fill" data-w="${pct}" style="width:0; background:${gradient}; height:100%; border-radius:7px; transition: width 0.8s ease-out;"></div>
                </div>
                <span class="bar-val" style="font-size:.68rem; font-weight:800; width:32px; text-align:right">${v.visitas}</span>
              </div>
            `;
          }).join('')}
        </div>
        <div style="font-size:.56rem; color:var(--gray3); margin-top:6px; line-height:1.35; flex-shrink:0">
          La concentración de visitas potencia la efectividad del canal.
        </div>
      </div>
    </div>
    <div class="alert alert-info" style="margin-top:0; margin-bottom:0; padding:10px 16px; border-left: 4px solid var(--teal); background: rgba(0,205,147,0.06); flex-shrink:0">
      <span class="ico">${icon('shield-check')}</span>
      <span style="font-size:.68rem; line-height:1.4; color:var(--dark)"><strong>Logro del periodo:</strong> La reestructuración estratégica de zonas y canales de Retail (empalme con Tradicional) concentró la operación en puntos de mayor valor. Como resultado, las ventas efectivas por PDV subieron <strong>+${efPorPdvUp}%</strong> (de ${efPorPdvIni.toFixed(1).replace('.', ',')} a ${efPorPdvFin.toFixed(1).replace('.', ',')} pólizas/PDV entre ene y ${lastMesV.toLowerCase()}), demostrando una alta eficiencia comercial y un canal más enfocado y productivo.</span>
    </div>
    </div>
  `;
}

function renderVentasCP() {
  const el = document.getElementById('ventas-cp-body');
  if (!el) return;

  const cp = RETAIL_DATA.ventas.cp;
  const totalCantadasCP = cp.reduce((s, v) => s + v.cantadas, 0);
  const totalEfectivasCP = cp.reduce((s, v) => s + v.efectivas, 0);
  const promEfectCP = totalCantadasCP > 0 ? (totalEfectivasCP / totalCantadasCP * 100) : 0;

  const lastIdxV = cp.length - 1;
  const lastMesV = cp[lastIdxV].mes;
  const picoCP = cp.reduce((best, v) => v.efectivas > best.efectivas ? v : best, cp[0]);
  const avgGestores = Math.round(cp.reduce((s, v) => s + v.gestores, 0) / cp.length);
  const avgPdv = Math.round(cp.reduce((s, v) => s + v.pdv, 0) / cp.length);
  const maxCP = Math.max(...cp.map(x => x.efectivas));

  el.innerHTML = `
    <div style="height:100%; display:flex; flex-direction:column; min-height:0">
    <div class="kpi-grid" style="gap:10px; margin-bottom:8px; flex-shrink:0">
      <div class="kpi-card green" style="padding:8px 16px">
        <div class="kpi-label" style="font-size:.6rem">Ventas CP Efectivas Ene-${lastMesV}</div>
        <div class="kpi-val" style="font-size:1.3rem">${fmt(totalEfectivasCP)}</div>
        <div class="kpi-sub" style="font-size:.54rem">De ${fmt(totalCantadasCP)} cantadas (${promEfectCP.toFixed(1).replace('.', ',')} % efect.)</div>
      </div>
      <div class="kpi-card" style="padding:8px 16px">
        <div class="kpi-label" style="font-size:.6rem">Pico Mensual CP</div>
        <div class="kpi-val" style="font-size:1.3rem">${fmt(picoCP.efectivas)}</div>
        <div class="kpi-sub" style="font-size:.54rem">${picoCP.mes} · ${picoCP.gestores} gestores activos</div>
      </div>
      <div class="kpi-card" style="padding:8px 16px">
        <div class="kpi-label" style="font-size:.6rem">Promedio Gestores Activos</div>
        <div class="kpi-val" style="font-size:1.3rem">${avgGestores}</div>
        <div class="kpi-sub" style="font-size:.54rem">En ${avgPdv} PDV activos promedio/mes</div>
      </div>
      <div class="kpi-card warn" style="padding:8px 16px">
        <div class="kpi-label" style="font-size:.6rem">Cierre ${lastMesV} 2026</div>
        <div class="kpi-val" style="font-size:1.3rem">${fmt(cp[lastIdxV].efectivas)}</div>
        <div class="kpi-sub" style="font-size:.54rem">${fmt(cp[lastIdxV].cantadas)} cantadas · ${cp[lastIdxV].pdv} PDV activos</div>
      </div>
    </div>

    <div class="two-col" style="gap:12px; flex:1; min-height:0; grid-template-rows:minmax(0,1fr)">
      <div class="panel" style="padding:10px 14px; display:flex; flex-direction:column; min-height:0">
        <h3 style="margin-bottom:4px; padding-bottom:3px; font-size:.74rem; flex-shrink:0">${icon('shield')} Cuota Protegida Retail (Como vamos)</h3>
        <div class="tbl-wrap" style="margin-top:2px; flex:1; min-height:0; display:flex; flex-direction:column; overflow:hidden">
          <table class="tbl-compact" style="width:100%; height:100%; table-layout:fixed; font-size:.70rem">
            <colgroup>
              <col style="width:16%">
              <col style="width:15%">
              <col style="width:13%">
              <col style="width:19%">
              <col style="width:19%">
              <col style="width:18%">
            </colgroup>
            <thead>
              <tr>
                <th style="padding:3px 5px">Mes</th>
                <th class="r" style="padding:3px 5px">Gestores</th>
                <th class="r" style="padding:3px 5px">PDV</th>
                <th class="r" style="padding:3px 5px">Cantadas</th>
                <th class="r" style="padding:3px 5px">Efectivas</th>
                <th class="r" style="padding:3px 5px">% Efect.</th>
              </tr>
            </thead>
            <tbody>
              ${cp.map(v => {
                const pct = v.cantadas > 0 ? (v.efectivas / v.cantadas * 100) : 0;
                const bType = pct >= 80 ? 'g' : pct >= 70 ? 'y' : 'r';
                const showPct = v.cantadas > 0 ? `${pct.toFixed(1).replace('.', ',')} %` : 'S/D';
                return `
                  <tr>
                    <td style="padding:2px 5px"><strong>${v.mes}</strong></td>
                    <td class="r" style="padding:2px 5px">${v.gestores > 0 ? v.gestores : 'S/D'}</td>
                    <td class="r" style="padding:2px 5px">${v.pdv > 0 ? v.pdv : 'S/D'}</td>
                    <td class="r" style="padding:2px 5px">${fmt(v.cantadas)}</td>
                    <td class="r" style="padding:2px 5px"><strong>${fmt(v.efectivas)}</strong></td>
                    <td class="r" style="padding:2px 5px">${showPct !== 'S/D' ? badge(showPct, bType) : badge('S/D', 'y')}</td>
                  </tr>
                `;
              }).join('')}
              <tr class="total">
                <td style="padding:3px 5px">Total Ene-${lastMesV}</td>
                <td class="r" style="padding:3px 5px">${avgGestores}*</td>
                <td class="r" style="padding:3px 5px">${avgPdv}*</td>
                <td class="r" style="padding:3px 5px">${fmt(totalCantadasCP)}</td>
                <td class="r" style="padding:3px 5px">${fmt(totalEfectivasCP)}</td>
                <td class="r" style="padding:3px 5px">${badge(promEfectCP.toFixed(1).replace('.', ',') + ' %', 'g')}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="panel" style="padding:10px 14px; display:flex; flex-direction:column; min-height:0">
        <h3 style="margin-bottom:4px; padding-bottom:3px; font-size:.74rem; border-bottom:1px dashed rgba(18,1,128,0.1); flex-shrink:0">${icon('bar-chart-3')} Evolución mensual de ventas efectivas CP</h3>
        <div class="chart-wrap" style="margin-top:6px; flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between; gap:4px">
          ${cp.map(v => {
            const pct = maxCP > 0 ? (v.efectivas / maxCP * 100).toFixed(0) + '%' : '0%';
            const isPeak = v.mes === picoCP.mes;
            const gradient = isPeak ? 'linear-gradient(90deg, #120180, #00CD93)' : 'linear-gradient(90deg, #00CD93, #5AE280)';
            return `
              <div class="bar-row" style="margin:0; flex:1; display:flex; align-items:center">
                <span class="bar-label" style="font-size:.68rem; font-weight:700; width:36px">${v.mes}</span>
                <div class="bar-track" style="height:16px; background:rgba(18,1,128,0.06); border-radius:7px">
                  <div class="bar-fill" data-w="${pct}" style="width:0; background:${gradient}; height:100%; border-radius:7px; transition: width 0.8s ease-out;"></div>
                </div>
                <span class="bar-val" style="font-size:.68rem; font-weight:800; width:48px; text-align:right">${fmt(v.efectivas)}</span>
              </div>
            `;
          }).join('')}
        </div>
        <div style="font-size:.56rem; color:var(--gray3); margin-top:6px; line-height:1.35; flex-shrink:0">
          * Gestores y PDV en la fila de total corresponden al promedio mensual de la estructura activa del canal.
        </div>
      </div>
    </div>

    <div class="alert alert-info" style="margin-top:8px; margin-bottom:0; padding:10px 16px; border-left: 4px solid var(--green); background: rgba(90,226,128,0.08); flex-shrink:0">
      <span class="ico">${icon('trending-up')}</span>
      <span style="font-size:.68rem; line-height:1.4; color:var(--dark)"><strong>Logro Cuota Protegida:</strong> el canal Retail acumula a cierre de octubre <strong>${fmt(totalEfectivasCP)} pólizas efectivas</strong> de Cuota Protegida sobre ${fmt(totalCantadasCP)} cantadas, manteniendo una efectividad promedio del <strong>${promEfectCP.toFixed(0)} %</strong> y alcanzando su pico en ${picoCP.mes} con <strong>${fmt(picoCP.efectivas)} pólizas</strong>.</span>
    </div>
    </div>
  `;
}

function renderVentasRS() {
  const el = document.getElementById('ventas-rs-body');
  if (!el) return;

  const rs = RETAIL_DATA.ventas.rs;
  const totalCantadasRS = rs.reduce((s, v) => s + v.cantadas, 0);
  const totalEfectivasRS = rs.reduce((s, v) => s + v.efectivas, 0);
  const promEfectRS = totalCantadasRS > 0 ? (totalEfectivasRS / totalCantadasRS * 100) : 0;

  const lastIdxV = rs.length - 1;
  const lastMesV = rs[lastIdxV].mes;
  const picoRS = rs.reduce((best, v) => v.efectivas > best.efectivas ? v : best, rs[0]);
  const avgGestores = Math.round(rs.reduce((s, v) => s + v.gestores, 0) / rs.length);
  const maxRS = Math.max(...rs.map(x => x.efectivas));

  el.innerHTML = `
    <div style="height:100%; display:flex; flex-direction:column; min-height:0">
    <div class="kpi-grid" style="gap:10px; margin-bottom:8px; flex-shrink:0">
      <div class="kpi-card green" style="padding:8px 16px">
        <div class="kpi-label" style="font-size:.6rem">Ventas RS Efectivas Ene-${lastMesV}</div>
        <div class="kpi-val" style="font-size:1.3rem">${fmt(totalEfectivasRS)}</div>
        <div class="kpi-sub" style="font-size:.54rem">De ${fmt(totalCantadasRS)} cantadas (${promEfectRS.toFixed(1).replace('.', ',')} % efect.)</div>
      </div>
      <div class="kpi-card" style="padding:8px 16px">
        <div class="kpi-label" style="font-size:.6rem">Pico Mensual RS</div>
        <div class="kpi-val" style="font-size:1.3rem">${fmt(picoRS.efectivas)}</div>
        <div class="kpi-sub" style="font-size:.54rem">${picoRS.mes} · ${picoRS.gestores} gestores activos</div>
      </div>
      <div class="kpi-card" style="padding:8px 16px">
        <div class="kpi-label" style="font-size:.6rem">Promedio Gestores Activos</div>
        <div class="kpi-val" style="font-size:1.3rem">${avgGestores}</div>
        <div class="kpi-sub" style="font-size:.54rem">Atendiendo Rueda Seguro en sala</div>
      </div>
      <div class="kpi-card warn" style="padding:8px 16px">
        <div class="kpi-label" style="font-size:.6rem">Cierre ${lastMesV} 2026</div>
        <div class="kpi-val" style="font-size:1.3rem">${fmt(rs[lastIdxV].efectivas)}</div>
        <div class="kpi-sub" style="font-size:.54rem">${fmt(rs[lastIdxV].cantadas)} cantadas · ${rs[lastIdxV].gestores} gestores</div>
      </div>
    </div>

    <div class="two-col" style="gap:12px; flex:1; min-height:0; grid-template-rows:minmax(0,1fr)">
      <div class="panel" style="padding:10px 14px; display:flex; flex-direction:column; min-height:0">
        <h3 style="margin-bottom:4px; padding-bottom:3px; font-size:.74rem; flex-shrink:0">${icon('bike')} Rueda Seguro Retail (Como vamos)</h3>
        <div class="tbl-wrap" style="margin-top:2px; flex:1; min-height:0; display:flex; flex-direction:column; overflow:hidden">
          <table class="tbl-compact" style="width:100%; height:100%; table-layout:fixed; font-size:.70rem">
            <colgroup>
              <col style="width:18%">
              <col style="width:20%">
              <col style="width:20%">
              <col style="width:20%">
              <col style="width:22%">
            </colgroup>
            <thead>
              <tr>
                <th style="padding:3px 6px">Mes</th>
                <th class="r" style="padding:3px 6px">Gestores</th>
                <th class="r" style="padding:3px 6px">Cantadas</th>
                <th class="r" style="padding:3px 6px">Efectivas</th>
                <th class="r" style="padding:3px 6px">% Efect.</th>
              </tr>
            </thead>
            <tbody>
              ${rs.map(v => {
                const pct = v.cantadas > 0 ? (v.efectivas / v.cantadas * 100) : 0;
                const bType = pct >= 65 ? 'g' : pct >= 50 ? 'y' : 'r';
                return `
                  <tr>
                    <td style="padding:2px 6px"><strong>${v.mes}</strong></td>
                    <td class="r" style="padding:2px 6px">${v.gestores}</td>
                    <td class="r" style="padding:2px 6px">${fmt(v.cantadas)}</td>
                    <td class="r" style="padding:2px 6px"><strong>${fmt(v.efectivas)}</strong></td>
                    <td class="r" style="padding:2px 6px">${badge(pct.toFixed(1).replace('.', ',') + ' %', bType)}</td>
                  </tr>
                `;
              }).join('')}
              <tr class="total">
                <td style="padding:3px 6px">Total Ene-${lastMesV}</td>
                <td class="r" style="padding:3px 6px">${avgGestores}*</td>
                <td class="r" style="padding:3px 6px">${fmt(totalCantadasRS)}</td>
                <td class="r" style="padding:3px 6px">${fmt(totalEfectivasRS)}</td>
                <td class="r" style="padding:3px 6px">${badge(promEfectRS.toFixed(1).replace('.', ',') + ' %', 'g')}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="panel" style="padding:10px 14px; display:flex; flex-direction:column; min-height:0">
        <h3 style="margin-bottom:4px; padding-bottom:3px; font-size:.74rem; border-bottom:1px dashed rgba(18,1,128,0.1); flex-shrink:0">${icon('bar-chart-3')} Evolución mensual de ventas efectivas RS</h3>
        <div class="chart-wrap" style="margin-top:6px; flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between; gap:4px">
          ${rs.map(v => {
            const pct = maxRS > 0 ? (v.efectivas / maxRS * 100).toFixed(0) + '%' : '0%';
            const isPeak = v.mes === picoRS.mes;
            const gradient = isPeak ? 'linear-gradient(90deg, #120180, #00CD93)' : 'linear-gradient(90deg, #00CD93, #5AE280)';
            return `
              <div class="bar-row" style="margin:0; flex:1; display:flex; align-items:center">
                <span class="bar-label" style="font-size:.68rem; font-weight:700; width:36px">${v.mes}</span>
                <div class="bar-track" style="height:16px; background:rgba(18,1,128,0.06); border-radius:7px">
                  <div class="bar-fill" data-w="${pct}" style="width:0; background:${gradient}; height:100%; border-radius:7px; transition: width 0.8s ease-out;"></div>
                </div>
                <span class="bar-val" style="font-size:.68rem; font-weight:800; width:46px; text-align:right">${fmt(v.efectivas)}</span>
              </div>
            `;
          }).join('')}
        </div>
        <div style="font-size:.56rem; color:var(--gray3); margin-top:6px; line-height:1.35; flex-shrink:0">
          * Gestores en la fila de total corresponde al promedio mensual de la estructura activa del canal.
        </div>
      </div>
    </div>

    <div class="alert alert-info" style="margin-top:8px; margin-bottom:0; padding:10px 16px; border-left: 4px solid var(--teal); background: rgba(0,205,147,0.06); flex-shrink:0">
      <span class="ico">${icon('trending-up')}</span>
      <span style="font-size:.68rem; line-height:1.4; color:var(--dark)"><strong>Logro Rueda Seguro:</strong> el canal Retail suma a cierre de octubre <strong>${fmt(totalEfectivasRS)} pólizas efectivas</strong> en Rueda Seguro con una tasa de efectividad del <strong>${promEfectRS.toFixed(0)} %</strong>, destacando ${picoRS.mes} como el mejor mes del año (<strong>${fmt(picoRS.efectivas)} ventas efectivas</strong>).</span>
    </div>
    </div>
  `;
}

/* Respaldo interno del cálculo de visitas "Serdán" (150 visitas Ene-Oct, oculto en slide por diseño):
   - Total: 150 (62 puras Retail+Tradicional, 55 sedes/roles internos no PDV, 27 cédulas activas en ambos canales, 6 sin clasificar)
   - Atribución: 38 a Retail, 78 a Tradicional
   - Desglose por tipo de punto: PDV físico 57 (38 %), Sede Serdán 40, Itinerante 34, Supervisión 13, Ofic. SAC 6. */
const SERDAN_DETALLE_RESPALDO = {
  total: 150, retail: 38, tradicional: 78,
  tipos: [
    { label: 'PDV físico', val: 57 }, { label: 'Sede Serdán', val: 40 },
    { label: 'Itinerante', val: 34 }, { label: 'Supervisión', val: 13 }, { label: 'Ofic. SAC', val: 6 }
  ]
};

function renderCobertura() {
  const el = document.getElementById('cobertura-body');
  if (!el) return;

  // Cobertura móvil trimestral real (90 días, por cédula única en 02_Visitas_Formacion_11112026.xlsx)
  // sobre la planta de gestores activos del mes (acotada a 0–100 %).
  const UNICOS_90D_RETAIL = [74, 102, 129, 127, 123, 87, 68, 81, 89, 94];
  const cobVisitas = COBERTURA_PDV.map((d, i) => {
    const vis = RETAIL_DATA.visitas[i] ? RETAIL_DATA.visitas[i].visitas : d.visitas;
    const u90 = UNICOS_90D_RETAIL[i] || vis;
    const pct = d.gestores > 0 ? Math.min(100, u90 / d.gestores * 100) : 0;
    return { ...d, visitasReal: vis, unicos90d: u90, pctVis: pct };
  });
  const nCob = cobVisitas.length;
  const lastCobPDV = cobVisitas[nCob - 1];
  const avgPctCob = cobVisitas.reduce((s, d) => s + d.pctVis, 0) / nCob;
  const totalVisitasFormacion = RETAIL_DATA.visitas.reduce((s, v) => s + v.visitas, 0);
  // Mapa y tabla de aliados cubren todo lo que trae RETAIL_DATA.visitas (puede ir más
  // adelante que COBERTURA_PDV, que depende del último "Como vamos" cerrado).
  const lastMesVis = RETAIL_DATA.visitas[RETAIL_DATA.visitas.length - 1].mes;

  // Municipios en 3 columnas equilibradas
  const mapaList = RETAIL_DATA.mapa;
  const colSize = Math.ceil(mapaList.length / 3);
  const mapaCols = [
    mapaList.slice(0, colSize),
    mapaList.slice(colSize, colSize * 2),
    mapaList.slice(colSize * 2),
  ];

  el.innerHTML = `
    <div style="height:100%; display:flex; flex-direction:column; min-height:0; padding-bottom:14px; box-sizing:border-box">
    <div class="kpi-grid" style="gap:10px; margin-bottom:10px; flex-shrink:0">
      <div class="kpi-card green" style="padding:7px 14px">
        <div class="kpi-label" style="font-size:.58rem">Cobertura promedio Ene-${lastCobPDV.mes}</div>
        <div class="kpi-val" style="font-size:1.25rem">${avgPctCob.toFixed(1).replace('.', ',')} %</div>
        <div class="kpi-sub" style="font-size:.52rem">Cobertura trimestral móvil (90d) por cédula única</div>
      </div>
      <div class="kpi-card green" style="padding:7px 14px">
        <div class="kpi-label" style="font-size:.58rem">Cobertura ${lastCobPDV.mes}</div>
        <div class="kpi-val" style="font-size:1.25rem">${lastCobPDV.pctVis.toFixed(1).replace('.', ',')} %</div>
        <div class="kpi-sub" style="font-size:.52rem">${lastCobPDV.unicos90d} asesores únicos (90d) de ${lastCobPDV.gestores} activos</div>
      </div>
      <div class="kpi-card" style="padding:7px 14px">
        <div class="kpi-label" style="font-size:.58rem">Gestores visitados Ene-${lastCobPDV.mes}</div>
        <div class="kpi-val" style="font-size:1.25rem">${fmt(totalVisitasFormacion)}</div>
        <div class="kpi-sub" style="font-size:.52rem">Sesiones de formación en campo (216 únicos)</div>
      </div>
      <div class="kpi-card" style="padding:7px 14px">
        <div class="kpi-label" style="font-size:.58rem">Zonas / municipios</div>
        <div class="kpi-val" style="font-size:1.25rem">${mapaList.length}</div>
        <div class="kpi-sub" style="font-size:.52rem">Con al menos una visita registrada</div>
      </div>
    </div>

    <div class="two-col" style="gap:12px; flex:1; min-height:0; grid-template-columns:0.95fr 1.15fr; grid-template-rows:minmax(0,1fr)">
      <div class="panel" style="padding:10px 14px; display:flex; flex-direction:column; min-height:0">
        <h3 style="margin-bottom:4px; padding-bottom:4px; font-size:.74rem; flex-shrink:0">${icon('map')} Cobertura de formación en Puntos de Venta (PDV)</h3>
        <p style="font-size:.58rem; color:var(--gray3); margin:0 0 6px; flex-shrink:0">
          Visitas del mes y cobertura trimestral móvil (90 días, por cédula única) sobre la planta de gestores activos (0–100 %).
        </p>
        <div class="tbl-wrap" style="margin-top:0; flex:1; min-height:0; display:flex; flex-direction:column; overflow:hidden">
          <table class="tbl-compact" style="width:100%; height:100%; table-layout:fixed; font-size:.68rem">
            <colgroup>
              <col style="width:20%">
              <col style="width:22%">
              <col style="width:32%">
              <col style="width:26%">
            </colgroup>
            <thead>
              <tr>
                <th style="padding:4px 8px">Mes</th>
                <th class="r" style="padding:4px 8px">Gestores</th>
                <th class="r" style="padding:4px 8px">Gestores visitados</th>
                <th class="r" style="padding:4px 8px">Cobertura %</th>
              </tr>
            </thead>
            <tbody>
              ${cobVisitas.map(d => {
                const bType = d.pctVis >= 80 ? 'g' : d.pctVis >= 60 ? 'y' : 'r';
                return `
                  <tr>
                    <td style="padding:2px 8px"><strong>${d.mes}</strong></td>
                    <td class="r" style="padding:2px 8px">${d.gestores}</td>
                    <td class="r" style="padding:2px 8px"><strong>${d.visitasReal}</strong></td>
                    <td class="r" style="padding:2px 8px">${badge(d.pctVis.toFixed(1).replace('.', ',') + ' %', bType)}</td>
                  </tr>
                `;
              }).join('')}
              ${(() => {
                const avg = k => Math.round(cobVisitas.reduce((s, d) => s + d[k], 0) / nCob);
                return `
                  <tr class="total">
                    <td style="padding:4px 8px">Prom. Ene-${lastCobPDV.mes}</td>
                    <td class="r" style="padding:4px 8px">${avg('gestores')}</td>
                    <td class="r" style="padding:4px 8px">${avg('visitasReal')}</td>
                    <td class="r" style="padding:4px 8px">${badge(avgPctCob.toFixed(1).replace('.', ',') + ' %', avgPctCob >= 75 ? 'g' : 'y')}</td>
                  </tr>
                `;
              })()}
            </tbody>
          </table>
        </div>
      </div>

      <div style="display:flex; flex-direction:column; gap:10px; min-height:0">
        <div class="panel" style="padding:10px 14px; display:flex; flex-direction:column; gap:8px; flex:1.25; min-height:0">
          <div style="display:flex; flex-direction:column; flex:1; min-height:0">
            <h3 style="margin-bottom:4px; padding-bottom:4px; font-size:.74rem; flex-shrink:0">${icon('store')} Visitas y cobertura real por aliado (Ene-${lastMesVis})</h3>
            <div class="tbl-wrap" style="margin-top:2px; flex:1; min-height:0; display:flex; flex-direction:column; overflow:hidden">
              <table class="tbl-compact" style="width:100%; height:100%; table-layout:fixed; font-size:.68rem">
                <colgroup>
                  <col style="width:58%">
                  <col style="width:20%">
                  <col style="width:22%">
                </colgroup>
                <thead>
                  <tr>
                    <th style="padding:4px 8px">Aliado</th>
                    <th class="r" style="padding:4px 8px">Visitas</th>
                    <th class="r" style="padding:4px 8px">Cobertura</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style="padding:4px 8px"><strong>Colombiana de Comercio</strong> (Alkosto/Ktronix)</td>
                    <td class="r" style="padding:4px 8px"><strong>405</strong></td>
                    <td class="r" style="padding:4px 8px">${badge('59,6 %','g')}</td>
                  </tr>
                  <tr>
                    <td style="padding:4px 8px"><strong>Cencosud</strong> (Jumbo/Metro/Easy)</td>
                    <td class="r" style="padding:4px 8px"><strong>167</strong></td>
                    <td class="r" style="padding:4px 8px">${badge('24,6 %','g')}</td>
                  </tr>
                  <tr>
                    <td style="padding:4px 8px"><strong>Almacenes Éxito</strong> <span class="pend" style="font-size:.52rem">retirado</span></td>
                    <td class="r" style="padding:4px 8px">99</td>
                    <td class="r" style="padding:4px 8px">${badge('14,6 %','y')}</td>
                  </tr>
                  <tr>
                    <td style="padding:4px 8px"><strong>Olímpica</strong> <span class="pend" style="font-size:.52rem">solo ene · retirado</span></td>
                    <td class="r" style="padding:4px 8px">8</td>
                    <td class="r" style="padding:4px 8px">${badge('1,2 %','r')}</td>
                  </tr>
                  <tr class="total">
                    <td style="padding:4px 8px">Total canal</td>
                    <td class="r" style="padding:4px 8px"><strong>679</strong></td>
                    <td class="r" style="padding:4px 8px">${badge('100,0 %','g')}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; flex-shrink:0">
            <div style="background:rgba(0,205,147,.08); border-left:3px solid var(--teal); border-radius:6px; padding:5px 10px">
              <div style="font-size:.52rem; font-weight:800; color:#008060; text-transform:uppercase">Aliados vigentes (2)</div>
              <div style="font-size:.66rem; font-weight:800; color:var(--dark); margin-top:1px">572 visitas <span style="font-weight:600; color:var(--gray3)">(84 % del canal)</span></div>
              <div style="font-size:.52rem; color:var(--gray3)">Colombiana de Comercio (60 %) + Cencosud (25 %)</div>
            </div>
            <div style="background:rgba(255,107,53,.07); border-left:3px solid var(--warn); border-radius:6px; padding:5px 10px">
              <div style="font-size:.52rem; font-weight:800; color:#c44a1a; text-transform:uppercase">Aliados retirados (2)</div>
              <div style="font-size:.66rem; font-weight:800; color:var(--dark); margin-top:1px">107 visitas <span style="font-weight:600; color:var(--gray3)">(16 % del canal)</span></div>
              <div style="font-size:.52rem; color:var(--gray3)">Éxito (99 visitas) + Olímpica (8, solo ene)</div>
            </div>
          </div>
        </div>

        <div class="panel" style="padding:10px 14px; display:flex; flex-direction:column; flex:0.85; min-height:0">
          <h3 style="margin-bottom:4px; padding-bottom:4px; font-size:.74rem; flex-shrink:0">${icon('map-pin')} Municipios Visitados (Ene-${lastMesVis})</h3>
          <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:12px; flex:1; min-height:0; align-items:stretch">
            ${mapaCols.map(col => `
              <div style="display:flex; flex-direction:column; justify-content:space-between">
                <table class="tbl-compact" style="font-size:.62rem; table-layout:fixed; width:100%; height:100%">
                  <colgroup><col style="width:74%"><col style="width:26%"></colgroup>
                  <tbody>
                    ${col.map(pt => `
                      <tr>
                        <td style="padding:2px 4px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis"><strong>${pt.name}</strong></td>
                        <td class="r" style="padding:2px 4px; font-weight:700; color:var(--teal)">${pt.visits}</td>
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
  // No-op: el mapa fue removido por diseño; la slide ya no usa pestañas.
}
