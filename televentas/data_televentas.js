// ============================================================
//  INFORME CANAL TELEVENTAS 2026 – data_televentas.js
//  Datos consolidados de: Manager_Performance_2026.md
//                         Liquidacion_Metas_2026.md
//                         Análisis_Data_Disponible.md
//  Última actualización: 2026-07-17 (base operativa 1S actualizada e
//  integrada en Power BI — tableros del 2026-07-16; liquidación de
//  junio ratificada como cifra oficial)
// ============================================================

const DATA = {
  meses: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
  registros:       [202777, 96493, 136044, 154848, 156200, 175118],
  rechazados:      [99241,  48185, 60998,  114123, 116691, 109130],
  aptos:           [103536, 48308, 75046,  40725,  39509,  65988],
  pctRechazo:      [48.94,  49.94, 44.84,  73.70,  74.71,  62.32],
  gestionados:     [103531, 47997, 71926,  40682,  39504,  61450],  // aptos efectivamente gestionados (Manager_Performance §2)
  contactados:     [22402,  21171, 32546,  24520,  25647,  28552],
  contactabilidad: [21.64,  44.11, 45.25,  60.27,  64.92,  46.46],
  efectividad:     [8.71,   10.85, 6.36,   5.68,   9.08,   7.83],
  ventasOp:        [1951,   2298,  2071,   1392,   2328,   2236],  // tablero operativo
  // ventasLiq CORREGIDO (2026-11-24): antes era la liquidación de Martha (13.917 total,
  // 2.245/2.374/2.431/2.367/2.186/2.314). El usuario pidió usar en todo el año el mismo
  // acumulado ya usado para jul-oct (`BASE ACUMULADA VENTA SEGUROS 2026.xlsx`, pivot
  // INDUCIDO+VOLUNTARIOS por mes, canal Televentas): 14.010 total, 93 pólizas más. Se
  // reemplaza para que ene-oct salga de una sola fuente consistente.
  ventasLiq:       [2252,   2394,  2460,   2398,   2186,   2320],
  metaE1:          [2025,   2010,  2225,   2586,   2576,   2707],
  metaE2:          [2430,   2412,  2670,   3104,   3097,   1884],
  metaVanti:       [1695,   1391,  1568,   1818,   1452,   1520],  // metas por origen (= CP + VOL)
  metaXuma:        [2132,   2170,  2170,   3000,   2600,   2500],
  metaVantiCP:     [1197,   1197,  1197,   1197,   1231,   1231],  // meta Vanti por producto
  metaVantiVOL:    [498,    194,   371,    621,    221,    289],
  metaXumaCP:      [1703,   1670,  1670,   2500,   2100,   2000],  // meta Xuma por producto
  metaXumaVOL:     [429,    500,   500,    500,    500,    500],
  // Ventas reales por producto CORREGIDO (2026-11-24): valores del acumulado
  // `BASE ACUMULADA VENTA SEGUROS 2026.xlsx` (INDUCIDO=CP, VOLUNTARIOS=VOL), consistente
  // con ventasLiq de arriba (CP+VOL = ventasLiq exacto cada mes).
  ventasCP:        [1695,   1837,  1926,   1845,   1568,   1748],  // Cuota Protegida (INDUCIDO)
  ventasVOL:       [557,    557,   534,    553,    618,    572],   // Plan Combo Vida (VOLUNTARIOS)
  cumplE1:         [111.2,  119.1, 110.6,  92.7,   84.9,   85.7],  // recalculado con ventasLiq corregido
  asesores:        [15,     17,    18,     20,      20,     21],
  promPolizas:     [150.1,  140.8, 136.7,  119.9,  109.3,  110.5],  // recalculado con ventasLiq corregido
  // Extensión Jul–Oct para Ventas vs. Meta (Jul–Sep liquidación oficial; Oct operativo parcial a espera de liquidación)
  mesesEneOct:     ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct'],
  asesoresEneOct:  [15, 17, 18, 20, 20, 21, 23, 24, 25, 23], // Oct = 23 asesores comerciales de planta con ventas en BASE ACUMULADA
  // ventasCPEneOct/ventasVOLEneOct CORREGIDOS (2026-11-24): tabla completa del usuario
  // (`BASE ACUMULADA VENTA SEGUROS 2026.xlsx`, pivot INDUCIDO/VOLUNTARIOS por mes, canal
  // Televentas) — CP+VOL cuadra exacto con ventasLiqEneOct en los 10 meses.
  ventasCPEneOct:  [1695, 1837, 1926, 1845, 1568, 1748, 2171, 1700, 1577, 1003], // INDUCIDO
  ventasVOLEneOct: [557,  557,  534,  553,  618,  572,  662,  410,  461,  398], // VOLUNTARIOS
  // ventasOtrosEneOct (Rueda Seguro SBS + Billetera Protegida): valores del acumulado
  // `BASE ACUMULADA VENTA SEGUROS 2026.xlsx` (TAB - DINAMICA, canal TELEVENTAS) — NO del
  // DASHBOARD TMK VANTI 2026 SBS.pbix (ese PBI da el embudo/rechazo, pero las VENTAS deben
  // salir del acumulado, igual que CP/VOL). Ago: RS 39 (Billetera 0 ese mes en el acumulado).
  // Sep: RS 86 + Billetera 20 = 106. Oct: RS 133 + Billetera 42 = 175. Se reporta aparte de
  // "gen" (CP+VOL) — no se suma al total comparado con meta.
  ventasOtrosEneOct:[0,   0,    0,    0,    0,    0,    0,    39,   106,  175],
  // Jul-Oct (2026-11-23): reemplazados por el conteo de pólizas canal=TELEVENTAS,
  // estado=ALTA TRANSACCIONAL de `context/01_Manual_Marca/BASE ACUMULADA VENTA SEGUROS 2026.xlsx`
  // (hoja TAB - DINAMICA, corte 20-nov-2026) — ver nota completa en DATA_OP_JUL_AGO/SEP/OCT.
  ventasLiqEneOct: [2252, 2394, 2460, 2398, 2186, 2320, 2833, 2110, 2038, 1401],
  // Jul-Oct (2026-11-23) META VANTI: encontrada en `c:\01_Repositorios\06_Solicitud_Analisis\
  // 13 Presupuesto\input\presupuesto 2026.xlsx` (hoja PRESUPUESTO, sección "NEGOCIO" =
  // consolidado de las 4 gaseras Vanti, fila "TMK" = canal Televentas) — NO estaba en
  // METAS ENERO A JUNIO.xlsx (que sí solo llega a junio), sino en este otro archivo del
  // mismo repo de análisis de presupuesto. Valores reales por mes (no repetidos):
  // INDUCIDOS(CP) jul-oct = 1231,20 / 1231,20 / 1282,50 / 1282,50; VOLUNTARIOS jul-oct =
  // 391,65 / 333,90 / 537,60 / 592,20 — redondeados abajo igual que ene-jun ya estaba.
  // META XUMA jul-oct: NO se encontró en este archivo ni en ningún otro del proyecto — los
  // valores de Xuma ene-jun (1703/1670/1670/2500/2100/2000 CP) no aparecen en el presupuesto
  // de las gaseras ni cuadran con ninguna proporción fija sobre la meta Vanti, así que no hay
  // con qué extender jul-oct sin inventar. Se dejan en null (s/d) hasta que se indique la fuente.
  metaVantiCPEneOct:  [1197, 1197, 1197, 1197, 1231.2, 1231.2, 1231.2, 1231.2, 1282.5, 1282.5],
  metaVantiVOLEneOct: [498,  194.25, 370.65, 620.55, 220.5, 288.75, 391.65, 333.9, 537.6, 592.2],
  metaVantiEneOct:    [1695, 1391.25, 1567.65, 1817.55, 1451.7, 1519.95, 1622.85, 1565.1, 1820.1, 1874.7],
  metaXumaCPEneOct:   [1703, 1670, 1670, 2500, 2100, 2000, null, null, null, null],
  metaXumaVOLEneOct:  [429,  500,  500,  500,  500,  500,  null, null, null, null],
  metaXumaEneOct:     [2132, 2170, 2170, 3000, 2600, 2500, null, null, null, null],
};

/* ── EXTENSIÓN JUL-SEP 2026 (embudo = PBI REPORTE DISTRIBUIDORA; ventas = liquidación OFICIAL) ──
   DATA de arriba es y sigue siendo la cifra OFICIAL de liquidación (Martha),
   Ene-Jun — no se toca.
   CORRECCIÓN DE FONDO (2026-11-24): el PBI `REPORTE DISTRIBUIDORA.pbix` mezcla datos de 2025
   y 2026 bajo el mismo nombre de "Mes" (ej. "julio" trae 163.789 filas de 2025 colgadas +
   solo 23.313 reales de 2026) — confirmado con el propio PBI filtrado por Año=2026 y con el
   campo `periodo` (fecha completa, sin ambigüedad). Además, el campo "TIPO BASE (CAMPAÑA)2"
   NO es una campaña aparte para "Autogestión": es el canal de atención (ORIGINACION =
   "Autogestión" vs "Venta con asesor") DENTRO de la misma base de Bienvenida CP — verificado
   por nombre de archivo (100% de las filas "Autogestión" en jul-oct tienen
   `Nombre base = "BASE ENTREGA - CUOTA BIENVENIDAS..."`). Sumarlo aparte duplicaba esos
   registros. Los números de abajo ya están filtrados a `periodo` 2026 real y con Bienvenida
   CP = Venta con asesor + Autogestión fusionados (sin duplicar). CP Stock y Masiva
   Voluntarios NO existieron en julio 2026 (todo lo que aparecía era basura de 2025) — null
   array index para julio en su porCampana.
   ventasLiq (sin cambios): BASE ACUMULADA VENTA SEGUROS 2026.xlsx (canal=TELEVENTAS, ALTA
   TRANSACCIONAL), corte 20-nov-2026 — ya era correcto, no depende del PBI operativo. */
const DATA_OP_JUL_AGO = {
  meses: ['Jul', 'Ago'],
  registros:       [23313, 108606],
  rechazados:      [12582,  67867],
  aptos:           [10731,  40739],
  pctRechazo:      [53.97,  62.49],
  gestionados:     [10731,  40739],   // ≈ aptos (99,98 % de los aptos se gestionan, sin desglose propio por campaña)
  contactados:     [8422,   16428],
  contactabilidad: [78.50,  40.33],
  efectividad:     [20.26,  9.18],
  ventasOp:        [1706,   1508],      // referencia: "venta" marcada en el embudo PBI (Año=2026 limpio)
  ventasLiq:       [2833,   2110],      // BASE ACUMULADA VENTA SEGUROS 2026.xlsx (canal=TELEVENTAS, ALTA TRANSACCIONAL), corte 20-nov-2026
  asesores:        [23,     24],        // OFICIAL: asesores con pólizas liquidadas ese mes (de ASESORES)
  // Desglose por campaña: Bienvenidas CP ya trae fusionados Venta con asesor + Autogestión
  // (sin duplicar). CP Stock/Masiva Voluntarios: null en julio porque no existieron ese mes.
  porCampana: {
    'Bienvenidas CP':     { aptos: [9327, 8277],  ventas: [1455, 1016], contactados: [7390, 5823], recibidos: [21909, 29935], rechazados: [12582, 21658] },
    'CP Stock':           { aptos: [0, 15362],    ventas: [0,    310], contactados: [0, 5450],     recibidos: [0, 33578],     rechazados: [0, 18216] },
    'Masiva Voluntarios': { aptos: [0, 16011],    ventas: [0,    98],  contactados: [0, 4256],      recibidos: [0, 44004],     rechazados: [0, 27993] },
    'CP Clientes Satisf.*':  { aptos: [0, 0], ventas: [0, 0] },  // campaña de una sola vez (ene), sin más cortes
    'Volunt. Cancelaciones*':{ aptos: [0, 0], ventas: [0, 0] },  // ídem
    'Microseguro':         { aptos: [1404, 1089], ventas: [251,  84], contactados: [1032, 899],    recibidos: [1404, 1089],   rechazados: [0, 0] },
  }
};

/* ── EXTENSIÓN SEPTIEMBRE 2026 (embudo = PBI REPORTE DISTRIBUIDORA; ventas = OFICIAL) ──
   CORRECCIÓN DE FONDO (2026-11-24): igual que jul-ago, el PBI mezclaba 2025+2026 bajo "Mes" y
   "Autogestión" no es base aparte (es el canal self-service dentro de la misma base de
   Bienvenida CP). Filtrado a `periodo`=2026-09-01 real y Bienvenida CP ya fusionada (Venta
   con asesor + Autogestión, sin duplicar): recibidos 51.194, rechazados 40.277, aptos 10.917
   (antes 43.329/26.845/16.484, con contaminación 2025 + Autogestión contado doble).
   ventasLiq (sin cambios): BASE ACUMULADA VENTA SEGUROS 2026.xlsx, sigue siendo 2.038. */
const DATA_OP_SEP = {
  mes: 'Sep',
  parcial: false,
  registros: 104687, rechazados: 64730, aptos: 39957, pctRechazo: 61.83,
  gestionados: 39957, contactados: 27096, contactabilidad: 67.82, efectividad: 5.99,
  ventasOp: 1622,   // referencia: "venta" marcada en el embudo PBI (Año=2026 limpio)
  ventasLiq: 2038,  // BASE ACUMULADA VENTA SEGUROS 2026.xlsx (canal=TELEVENTAS, ALTA TRANSACCIONAL), corte 20-nov-2026
  asesores: 25,     // OFICIAL: asesores con pólizas liquidadas en septiembre
  // Bienvenidas CP ya trae fusionados Venta con asesor (34.824/26.845/7.979) + Autogestión
  // (16.370/13.432/2.938), sin duplicar: recibidos 51.194, rechazados 40.277, aptos 10.917.
  porCampana: {
    'Bienvenidas CP':     { aptos: 10917, ventas: 948, contactados: 8336,  recibidos: 51194, rechazados: 40277 },
    'CP Stock':           { aptos: 18068, ventas: 357, contactados: 11089, recibidos: 33308, rechazados: 15240 },
    'Masiva Voluntarios': { aptos: 9366,  ventas: 107, contactados: 6309,  recibidos: 18579, rechazados: 9213 },
    'Microseguro':        { aptos: 1606,  ventas: 210, contactados: 1362,  recibidos: 1606,  rechazados: 0 },
  }
};

/* ── EXTENSIÓN OCTUBRE 2026 (avance operativo de capturas anuales Ene-Oct por campaña) ──
   Fuentes:
   - `bienvenida CP/detalle_cp.png`: oct entregados 7.163, gestionados 7.157, contactados 4.836, ventas 604
   - `cuota protegida stock/deatalle_cp_stock.png`: oct entregados 2.447, gestionados 2.447, contactados 1.738, ventas 108
   - `masiva voluntario/detalle_voluntario.png`: oct entregados 4.558, gestionados 4.556, contactados 2.925, ventas 139
   - `rueda_seguro_sbs_ago_oct.png`: oct entregados 1.537, gestionados 1.466, contactados 676, ventas 46
   - `billetera_protegida_ago_oct.png`: oct entregados 11.123, gestionados 4.209, contactados 1.932, ventas 35
   - `BASE BIENVENIDAS CUOTA PROTEGIDA` (de Distribution_Performance.png diferencia ene-oct vs ene-sep):
     oct recibidos 54.051, aptos 54.051, gestionados 51.999, contactados 32.164, ventas 761.
   RECHAZO REAL (actualizado): tabla "Resumen Depuracion" del PBI REPORTE DISTRIBUIDORA.pbix
   (Access de isalvarez, context_Televentas/Data_Operativa/), filtrada a octubre 2026 por
   TIPO BASE(CAMPAÑA) — cubre Bienvenida CP (88.203 rechazados), CP Stock (2.315) y Masiva
   Voluntarios (1.480). Los aptos de cada campaña (7.163/2.447/4.558) cuadran exacto con las
   capturas ya existentes — validación cruzada.
   CORRECCIÓN DE FONDO (2026-11-24): la "Autogestión" de octubre (36.018 registros, 32.955
   rechazados, 3.063 aptos, 1.996 contactados, 268 ventas) NO es una base aparte — verificado
   por nombre de archivo: el 100 % de esas filas vienen de "BASE ENTREGA - CUOTA BIENVENIDAS
   01102026_CONSOLIDADO" / "...13102026_CONSOLIDADO" (el mismo cargue de Bienvenida CP, filtro
   ORIGINACION=Autogestión = canal self-service). "Bienvenidas CP" de abajo YA las trae
   fusionadas (95.366 recibidos = 59.348 vía asesor + 36.018 vía autogestión; 88.203
   rechazados = 55.248 + 32.955) — coincide exacto con "Resumen Depuracion" (tabla sin split
   de canal), que es la validación cruzada. Sumar "Autogestión" aparte en el total del canal
   duplicaba esos mismos registros. registros/rechazados/aptos de abajo = Bienvenida CP + CP
   Stock + Masiva Voluntarios, SIN sumar Autogestión aparte (298.166 recibidos quedaría si se
   duplicara; el valor real sin duplicar es 106.166). Microseguro sigue en 0 (sin tráfico ese
   mes en ninguna tabla del PBI). No incluye Rueda Seguro SBS ni Billetera Protegida (otro
   producto, otro PBI, tracking propio en CAMPANAS_NUEVAS_AGO_OCT).
   ventasLiq (sin cambios): BASE ACUMULADA VENTA SEGUROS 2026.xlsx, sigue siendo 1.401;
   `parcial` se deja en true porque el resto del embudo sigue siendo captura operativa. */
const DATA_OP_OCT = {
  mes: 'Oct',
  parcial: true,
  registros: 106166, rechazados: 91998, aptos: 14168, pctRechazo: 86.65,
  gestionados: 14168, contactados: 9499, contactabilidad: 67.04, efectividad: 8.96,
  ventasOp: 851,   // referencia: "venta" marcada en el embudo PBI (Bienvenida+Stock+Voluntarios, sin duplicar Autogestión)
  ventasLiq: 1401,  // OFICIAL: BASE ACUMULADA VENTA SEGUROS 2026.xlsx (canal=TELEVENTAS, ALTA TRANSACCIONAL), corte 20-nov-2026
  asesores: 24,
  porCampana: {
    'Bienvenidas CP':     { aptos: 7163,  ventas: 604, contactados: 4836, recibidos: 95366, rechazados: 88203 },
    'CP Stock':           { aptos: 2447,  ventas: 108, contactados: 1738, recibidos: 4762,  rechazados: 2315 },
    'Masiva Voluntarios': { aptos: 4558,  ventas: 139, contactados: 2925, recibidos: 6038,  rechazados: 1480 },
    'Microseguro':        { aptos: 0,     ventas: 0,   contactados: 0 },
  }
};

/* ── MOTIVOS DE DESCARTE · Bienvenida CP + Autogestión combinadas (ene-sep) ──
   Fuente: panel "Detalle descartados" de las mismas capturas "auto <mes>"
   (vista del dashboard filtrada por Mes, que trae Autogestión + Base
   Bienvenidas Cuota Protegida juntas — mismo origen que DATA_OP_SEP).
   NO es el canal completo (eso sigue en DESCARTE_MOTIVOS, 1S, 548.368
   registros) — este bloque es solo esas 2 campañas. Cubre ene, abr-sep
   (7 de 9 meses): feb y mar se perdieron antes de poder guardarlos, no se
   inventan. Los totales por mes (8.606/11.929/14.497/16.650/12.582/21.658/
   4.257) cuadran exacto con rechazados de Bienvenida+Autogestión de
   DATA_OP_JUL_AGO/DATA_OP_SEP — confirma que es la misma fuente. */
const RECHAZO_BIENVENIDA_AUTOGESTION = {
  meses: 'Ene, Abr-Sep (faltan feb-mar)',
  total: 90179,
  motivos: [
    { motivo: 'Cuota Protegida Activa',              cant: 44771, pct: 49.6 },
    { motivo: 'Contrato Repetido',                    cant: 16923, pct: 18.8 },
    { motivo: 'Registro Enviado/Recibido Anteriorm.',cant: 13268, pct: 14.7 },
    { motivo: 'Microseguro Activo',                   cant: 5189,  pct: 5.8 },
    { motivo: 'Venta PDV en Mismo Archivo',           cant: 4790,  pct: 5.3 },
    { motivo: 'Otros (cédula/localidad/edad/etc.)',   cant: 5183,  pct: 5.7 },
  ]
};

/* ── CAMPAÑAS NUEVAS AGO-OCT 2026 (sin precedente en el 1S) ──
   Rueda Seguro SBS y Billetera Protegida. Mismo origen (capturas "TMK Vanti
   Annual Management Summary"), pero su propio rango de meses (ago-oct, no
   ene-ago) — ver detalle completo en los renderDetalleRuedaSBS/Billetera de
   app.js. Aquí solo el resumen usado en la tabla "Rendimiento por campaña". */
// Rueda Seguro SBS / Billetera Protegida CORREGIDO (2026-11-24): reg (aptos) y
// contactab vienen del `DASHBOARD TMK VANTI 2026 SBS.pbix` (embudo real, ver
// renderDetalleRuedaSBS/Billetera). Las VENTAS salen del acumulado `BASE ACUMULADA VENTA
// SEGUROS 2026.xlsx` (igual que CP/VOL, no del PBI operativo): RS 39+86+133=258, Billetera
// 0+20+42=62. convSC de Billetera es aproximado: el acumulado trae 20 ventas de septiembre
// que no tienen contactados propios en el PBI (esa campaña no registró tráfico en sep).
//
// Rueda Seguro SBS SEPARADO EN 2 FILAS (2026-11-24): el PBI confirma que "Rueda Seguro SBS"
// en realidad son 2 sub-bases distintas en `Resumen x2` (columna "Nombre base"): un lote
// único "RUEDA SEGURO STOCK" de 23.547 registros entregado el 06-ago (aptos 10.751,
// contactados 3.356, todo dentro de agosto) y la cuota diaria que llega todos los días bajo
// el nombre "BASE ENTREGA - RUEDA SEGURO <fecha>" (aptos 1.694+2.378+2.212=6.284, contactados
// 1.101+1.708+1.427=4.236, ago-oct). Para separar la VENTA se cruzó el acumulado (258
// contratos vendidos, canal TELEVENTAS/ALTA TRANSACCIONAL, producto RUEDA SEGURO SBS) contra
// el CONTRATO del PBI (deduplicado): Stock = 17 ago + 14 sep + 4 oct = 35 (vende después de
// entregarse, normal en un lote que tarda en trabajarse); cuota diaria = 22 ago + 71 sep +
// 127 oct = 220. 3 ventas no cruzaron por contrato con ninguna sub-base — no se inventa a
// cuál pertenecen, se dejan en la fila de cuota diaria (223 = 220+3) con nota al pie, por ser
// la sub-base de mayor volumen y continuidad. 35+223=258, cuadra con el total ya validado.
const CAMPANAS_NUEVAS_AGO_OCT = [
  { c: 'RS Stock',             reg: 10751, recibidos: 23547, ventas: 35,  contactab: '31 %', convSC: '1,0 %', perfil: 'y', rango: 'ago (lote único)' },
  { c: 'RS Diaria',            reg: 6284,  recibidos: 19509, ventas: 223, contactab: '67 %', convSC: '5,3 %', perfil: 'y', rango: 'ago-oct' },
  { c: 'Billetera Protegida',  reg: 15743, recibidos: 21042, ventas: 62,  contactab: '48 %', convSC: '1,0 %', perfil: 'r', rango: 'ago-oct' },
];

/* ── ESQUEMA DE INCENTIVOS (extraído de liquidaciones) ──────── */
const ESQUEMA_MESES = [
  { mes: 'Ene', e1meta: 135, e1pago: 675000,  e2meta: 162, e2pago: 972000,  e3meta: 189, e3pago: 1323000, telemed: 6, condicional: 25, volante: null,   novedades: 'Meta inicial del equipo' },
  { mes: 'Feb', e1meta: 135, e1pago: 675000,  e2meta: 162, e2pago: 972000,  e3meta: 189, e3pago: 1323000, telemed: 6, condicional: 25, volante: null,   novedades: 'Sin cambios' },
  { mes: 'Mar', e1meta: 135, e1pago: 675000,  e2meta: 162, e2pago: 972000,  e3meta: 189, e3pago: 1323000, telemed: 6, condicional: 25, volante: null,   novedades: 'Sin cambios' },
  { mes: 'Abr', e1meta: 140, e1pago: 700000,  e2meta: 168, e2pago: 1008000, e3meta: 196, e3pago: 1372000, telemed: 6, condicional: 25, volante: null,   novedades: 'Meta sube 3,7 % — equipo llega a 20 asesores' },
  { mes: 'May', e1meta: 140, e1pago: 700000,  e2meta: 168, e2pago: 1008000, e3meta: 196, e3pago: 1372000, telemed: 6, condicional: 25, volante: 120,    novedades: 'Meta Volante: +Bono por 120 pólizas extra' },
  { mes: 'Jun', e1meta: 140, e1pago: 700000,  e2meta: 168, e2pago: 1008000, e3meta: 196, e3pago: 1372000, telemed: 6, condicional: 25, volante: null,   novedades: 'Metas diferenciadas: top performers a 150 pólizas' },
];

/* ── INCENTIVOS EXTRAS PAGADOS (hoja INCENTIVOS SEGUROS) ───── */
const INCENTIVOS_EXTRAS = [
  { mes: 'Ene', total: 0,  eventos: 8,  nota: 'Incentivo destacado en torneo + varios incentivos menores' },
  { mes: 'Feb', total: 0,  eventos: 7,  nota: 'Incentivos de rendimiento destacado + varios menores' },
  { mes: 'Mar', total: 0,  eventos: 5,  nota: 'Incentivos de rendimiento medio' },
  { mes: 'Abr', total: 0,  eventos: 5,  nota: 'Patrón similar a marzo' },
  { mes: 'May', total: 0,  eventos: 7,  nota: 'Incentivo destacado + Meta Volante' },
  { mes: 'Jun', total: 0,  eventos: 9,  nota: 'Incentivos de rendimiento por cumplimiento de metas' },
];

/* ── EQUIPO: ROTACIÓN Y METAS INDIVIDUALES ───────────────────── */
const ROSTER = {
  estables:  14, // en todos los meses ene-may
  movimientos: [
    { periodo: 'Ene → Feb', entran: ['Cesar Barrera', 'Josue Zabaleta', 'Rhoymar Hdz.'], salen: ['Silvana Otero'] },
    { periodo: 'Feb → Mar', entran: ['Nayerlis Polo'], salen: [] },
    { periodo: 'Mar → Abr', entran: ['Ruddy Olmos', 'Yannecce Mejía'], salen: [] },
    { periodo: 'Abr → May', entran: ['Michelle Robles', 'Jean Guzmán'],  salen: ['Josue Zabaleta', 'Nayerlis Polo'] },
    { periodo: 'May → Jun', entran: [], salen: ['Ruddy Olmos', 'Michelle Robles'] },
  ],
  rosterPorMes: [15, 17, 18, 20, 20, 21, 23, 24, 25, 23],  // ene-oct liquidados en BASE ACUMULADA (asesores comerciales de planta)
};

/* ── METAS INDIVIDUALES EN JUNIO (fuente: METAS ENERO A JUNIO.xlsx) */
const METAS_JUN = [
  { nombre: 'Jesús D. Cortés',       e1: 150, tendencia: 'top',    nota: 'Meta premium — mejor vendedor del canal' },
  { nombre: 'Melissa P. Orozco',     e1: 150, tendencia: 'top',    nota: 'Meta premium — consistente todo el semestre' },
  { nombre: 'Luisa L. Percy',        e1: 150, tendencia: 'top',    nota: 'Meta premium' },
  { nombre: 'Alan Hernández',        e1: 140, tendencia: 'estable', nota: 'Estable' },
  { nombre: 'Anderson Monterrosa',   e1: 140, tendencia: 'estable', nota: 'Estable' },
  { nombre: 'Rhoymar Hdz.',          e1: 140, tendencia: 'sube',    nota: 'Subió desde meta reducida (40) en feb' },
  { nombre: 'Santiago Chávez',       e1: 140, tendencia: 'estable', nota: 'Estable todo el semestre' },
  { nombre: 'Yulieth Pacheco',       e1: 140, tendencia: 'estable', nota: 'Estable' },
  { nombre: 'Dayana Guerrero',       e1: 132, tendencia: 'baja',    nota: 'Bajó 8 vs. mayo — leve ajuste' },
  { nombre: 'Jean J. Guzmán',        e1: 130, tendencia: 'sube',    nota: 'Nuevo asesor — escala rápido' },
  { nombre: 'Cesar Barrera',         e1: 130, tendencia: 'sube',    nota: 'Partió en 40, llegó a 130 en jun' },
  { nombre: 'Isabella Rueda',        e1: 130, tendencia: 'baja',    nota: 'Irregular — 135→80→140→130' },
  { nombre: 'Laura L. Herrera',      e1: 120, tendencia: 'riesgo',  nota: '⚠ Bajó de 140 a 120 — posible ausentismo' },
  { nombre: 'Yannecce Mejía',        e1: 120, tendencia: 'sube',    nota: 'Partió en 40, subió a 120' },
  { nombre: 'Julithza Padilla',      e1: 140, tendencia: 'estable', nota: 'Estable' },
  { nombre: 'Valentina Orozco',      e1: 140, tendencia: 'estable', nota: 'Recuperó tras baja en marzo' },
  { nombre: 'Nohelia H. Salas',      e1: 75,  tendencia: 'riesgo',  nota: '⚠ Bajó de 140 a 75 — posible incapacidad/reducción jornada' },
  { nombre: 'Joelis J. Barros',      e1: 140, tendencia: 'recupera',nota: 'Recuperó tras caída a 80 en mayo' },
];

/* ── CAMPAÑAS ─────────────────────────────────────────────── */
/* Consolidado ene–jun (semestre completo). Suma de registros/contactados/gestionados/
   ventas de las 6 campañas mensuales de Manager_Performance_2026.md §2 — el total
   de registros (921.480) y ventas (12.276) cuadra exacto con DATA. Los conteos crudos
   por campaña no se guardan aquí (solo % ya calculados de la fuente); por eso
   validateData() no puede recalcular este total automáticamente — si DATA cambia,
   estos porcentajes deben revisarse a mano contra Manager_Performance_2026.md.
   conv = efectividad / contactados (Distribution Performance v2). */
const CAMPANAS = [
  { nombre: 'Bienvenidas Cuota Protegida', contactab: '79 %', conv: '19,6 %', perfil: 'Excelente' },
  { nombre: 'Autogestión',                 contactab: '73 %', conv: '26,3 %', perfil: 'Excelente' },
  { nombre: 'Cuota Protegida Stock',       contactab: '52 %', conv: '3,6 %',  perfil: 'Moderado' },
  { nombre: 'Masiva Voluntarios',          contactab: '19 %', conv: '1,5 %',  perfil: 'Bajo' },
];

/* ── AUTOGESTIÓN · histórico mensual (Manager_Performance_2026.md §2) ──
   Base: clientes que solicitan financiación por la plataforma de Vanti,
   la mayoría sin intervención de un asesor. Meta ideal Vanti: 20 % de
   conversión sobre contacto mes a mes. efect = ventas/contactados.
   Estrategia de cargue en la OCM: hasta el 25 mar todos los asesores
   gestionaban esta base; desde el 26 mar se focalizó en 3 asesores
   dedicados, y a mediados de jun se sumó un 4°. */
const AUTOGESTION_MESES = [
  { mes: 'Ene', registros: 294,   aptos: 173,   contactados: 140, contactab: 80.92, efect: 30.71, ventas: 43,  rechazo: 121, pctRechazo: 41.16 },
  { mes: 'Feb', registros: 406,   aptos: 171,   contactados: 139, contactab: 81.29, efect: 32.37, ventas: 45,  rechazo: 235, pctRechazo: 57.88 },
  { mes: 'Mar', registros: 1864,  aptos: 675,   contactados: 515, contactab: 76.30, efect: 18.45, ventas: 95,  rechazo: 1189, pctRechazo: 63.79 },
  { mes: 'Abr', registros: 1950,  aptos: 813,   contactados: 564, contactab: 71.03, efect: 20.39, ventas: 115, rechazo: 1137, pctRechazo: 58.31 },
  { mes: 'May', registros: 2203,  aptos: 872,   contactados: 661, contactab: 75.80, efect: 32.98, ventas: 218, rechazo: 1331, pctRechazo: 60.42 },
  { mes: 'Jun', registros: 4968,  aptos: 1521,  contactados: 1040, contactab: 68.38, efect: 27.60, ventas: 287, rechazo: 3447, pctRechazo: 69.38 },
  // Jul-Sep: `context_Televentas/Data_Operativa/Manager Performaces/07_julio_2026.png`, `08_agosto_2026.png` y `09_septiembre_2026.png` (fila Autogestión).
  { mes: 'Jul', registros: 5412,  aptos: 1990,  contactados: 1440, contactab: 72.36, efect: 24.65, ventas: 355, rechazo: 3422, pctRechazo: 63.23 },
  { mes: 'Ago', registros: 7827,  aptos: 2111,  contactados: 1134, contactab: 54.39, efect: 19.75, ventas: 224, rechazo: 5716, pctRechazo: 73.03 },
  { mes: 'Sep', registros: 16370, aptos: 2938,  contactados: 2144, contactab: 73.07, efect: 15.11, ventas: 324, rechazo: 13432, pctRechazo: 82.05 },
  // Oct: PBI REPORTE DISTRIBUIDORA.pbix, tabla "Resumen x2" (leída directo con pbixray),
  // filtro ORIGINACION/"TIPO BASE (CAMPAÑA)2" = Autogestión, periodo = oct-26.
  { mes: 'Oct', registros: 36018, aptos: 3063,  contactados: 1996, contactab: 65.16, efect: 13.43, ventas: 268, rechazo: 32955, pctRechazo: 91.50 },
];

/* ── AUTOGESTIÓN · ventas por asesor (ene-oct) ── */
/* Fuente unificada (2026-11-24, scripts/19_autogestion_acumulado.py): las 1.974 ventas de
   Autogestión del PBI (Resumen x2, Año=2026, ORIGINACION=Autogestión, VENTA=1) emparejadas 1 a 1
   por contrato y mes más cercano contra `BASE ACUMULADA VENTA SEGUROS 2026.xlsx` (solo canal
   TELEVENTAS, ALTA TRANSACCIONAL) para recuperar el asesor real sin duplicar contratos con 2
   pólizas (96,0 % de cruce exacto; 78 sin pareja quedan en "Otros asesores*"). Total por mes y
   total general (1.974) cuadran 100 % con AUTOGESTION_MESES.
   Desde el 26 mar se asignaron 3 asesores dedicados (Jesús, Melissa, Luisa); a mediados de jun
   se sumó Joelis como 4ª. cuarto = true marca quién ingresó después. */
const AUTOGESTION_ASESORES = [
  { nombre: 'Jesús D. Cortés',     meses: [5,3,18,35,95,95,84,43,62,41], total: 481, cuarto: false },
  { nombre: 'Melissa P. Orozco',   meses: [4,3,8,17,55,67,46,51,47,28],  total: 326, cuarto: false },
  { nombre: 'Luisa L. Percy',      meses: [1,3,9,18,44,65,61,33,41,13],  total: 288, cuarto: false },
  { nombre: 'Joelis J. Barros',    meses: [3,6,5,3,1,34,56,25,40,7],     total: 180, cuarto: true  },
  { nombre: 'Otros asesores*',     meses: [30,30,55,42,23,26,108,72,134,179], total: 699, cuarto: false },
];

/* ── AUTOGESTIÓN · tipificación de contactos (reporte de ventas.xlsx) ── */
/* Top 8 motivos de no-venta + ventas por mes. Ordenado por total descendente. */
const AUTOGESTION_TIPOS = [
  { nombre: 'Venta exitosa',          meses: [43,45,95,115,218,287], total: 803 },  // alineado al tablero operativo actualizado (2026-07-16)
  { nombre: 'No interesado producto', meses: [40,33,165,202,213,382], total: 1035 },
  { nombre: 'Contestador',            meses: [21,29,127,74,69,442],  total: 762 },
  { nombre: 'Cuelga llamada',         meses: [16,22,69,83,69,106],   total: 365 },
  { nombre: 'No contesta',            meses: [10,3,33,119,60,89],    total: 314 },
  { nombre: 'No resp. pago servicio', meses: [13,7,38,34,57,73],     total: 222 },
  { nombre: 'Teléfono apagado',       meses: [1,0,10,37,82,26],      total: 156 },
  { nombre: 'No interesado precio',   meses: [3,4,47,29,21,2],       total: 106 },
];

/* ── AUTOGESTIÓN · motivos de descarte (`autogestion/detalle_autogestion.png`) ── */
/* 30.030 registros rechazados antes de gestión (consolidado 2026). */
const AUTOGESTION_DESCARTES = [
  { motivo: 'Cuota Protegida Activa',          pct: 46.1, registros: 13839 },
  { motivo: 'Registro Recibido Anteriormente', pct: 18.6, registros: 5587  },
  { motivo: 'Contrato Repetido',               pct: 17.1, registros: 5126  },
  { motivo: 'Venta PDV en Mismo Archivo',      pct: 11.3, registros: 3395  },
  { motivo: 'Registro Enviado Anteriormente',  pct: 1.5,  registros: 461   },
  { motivo: 'Cédula Repetida',                 pct: 1.3,  registros: 393   },
  { motivo: 'Otros (<1,2% c/u)',               pct: 4.1,  registros: 1229  },
];

/* ── TOP ASESORES (pólizas por mes, LIQUIDACIÓN OFICIAL) ─────── */
/* Ene-jun: liquidación ene-jun. Jul-sep: LIQUIDACIÓN INCENTIVOS
   JULIO/AGOSTO/SEPTIEMBRE 2026.xlsx (hoja "LIQUIDACION SEGUROS", columna
   "POLIZAS" — ojo: el archivo de julio trae una columna extra "POLIZAS
   JUNIO" antes, así que "POLIZAS" quedó en la posición C ese mes en vez
   de la B habitual; se ubicó por nombre de columna, no por índice fijo).
   meses = pólizas liquidadas · metas = meta Escala 1 del mes (NO extendida
   a jul-sep: requeriría cruzar por nombre contra "ESQUEMA SEGUROS" de cada
   archivo, no se hizo todavía — por eso metas solo tiene 6 valores, el
   semáforo de "bajo meta" simplemente no aplica en jul-sep).
   Orden: total desc. validateData() verifica que la suma mensual cuadre
   contra DATA.ventasLiq/asesores — por eso DATA.ventasLiq/asesores de
   jul-sep ahora también son oficiales (ver bloque DATA arriba). */
const ASESORES = [
  { nombre: 'Jesús David Cortés Ortega', meses: [205,234,208,197,210,222,219,181,168,105], metas: [135,135,135,140,140,150,150,150,150,null], metaJun: 150, cp: 1674, pcv: 275, bp: 1, bpMeses: [0,0,0,0,0,0,0,0,0,1] },
  { nombre: 'Melissa Paola Orozco Jinete', meses: [144,195,189,157,161,175,190,151,148,90], metas: [135,135,135,140,140,150,150,150,150,null], metaJun: 150, cp: 1307, pcv: 293, bp: 1, bpMeses: [0,0,0,0,0,0,0,0,0,1] },
  { nombre: 'Luisa L. Percy Jaraba', meses: [155,175,178,147,144,153,160,127,115,68], metas: [135,135,135,140,140,150,150,150,150,null], metaJun: 150, cp: 1169, pcv: 253, bp: 1, bpMeses: [0,0,0,0,0,0,0,0,0,1] },
  { nombre: 'Anderson Monterrosa Castilla', meses: [167,149,169,146,149,145,162,121,122,87], metas: [135,135,135,140,140,140,150,150,150,null], metaJun: 140, cp: 913, pcv: 504 },
  { nombre: 'Joelis J. Barros B.', meses: [154,180,168,136,81,167,181,143,116,60], metas: [135,135,135,126,80,140,150,150,150,null], metaJun: 140, cp: 1075, pcv: 311 },
  { nombre: 'Dayana D. Guerrero Hernández', meses: [151,188,169,148,144,135,66,145,127,99], metas: [135,135,135,140,140,132,60,140,150,null], metaJun: 132, cp: 1081, pcv: 291 },
  { nombre: 'Alan José Hernández Loaiza', meses: [163,137,152,141,140,132,153,111,114,23], metas: [135,135,135,140,140,140,140,140,140,null], metaJun: 140, cp: 1001, pcv: 265, bp: 1, bpMeses: [0,0,0,0,0,0,0,0,0,1] },
  { nombre: 'Yulieth Pacheco', meses: [163,176,149,145,123,129,156,118,69,4], metas: [135,135,135,140,140,140,140,140,140,null], metaJun: 140, cp: 855, pcv: 377 },
  { nombre: 'Santiago Elí Chávez Carmona', meses: [136,136,156,138,140,123,143,85,89,82], metas: [135,135,135,140,140,140,140,100,107,null], metaJun: 140, cp: 946, pcv: 282, bp: 2, bpMeses: [0,0,0,0,0,0,0,0,0,2] },
  { nombre: 'Nohelia H. Salas Monterrosa', meses: [131,142,142,141,100,76,140,123,95,94], metas: [135,135,135,140,126,75,140,150,140,null], metaJun: 75, cp: 882, pcv: 302, bp: 1, bpMeses: [0,0,0,0,0,0,0,0,0,1] },
  { nombre: 'Rhoymar Hernández Albarrán', meses: [null,39,157,140,129,137,145,111,106,81], metas: [null,40,135,140,140,140,140,140,140,null], metaJun: 140, cp: 791, pcv: 254, bp: 1, bpMeses: [0,0,0,0,0,0,0,0,0,1] },
  { nombre: 'Valentina Orozco', meses: [127,142,20,139,99,95,139,76,88,70], metas: [135,135,80,140,140,140,140,140,140,null], metaJun: 140, cp: 693, pcv: 302 },
  { nombre: 'Laura L. Herrera Palomino', meses: [140,149,147,85,78,34,56,110,100,78], metas: [135,135,135,140,140,120,60,140,140,null], metaJun: 120, cp: 708, pcv: 269, bp: 3, bpMeses: [0,0,0,0,0,0,0,0,0,3] },
  { nombre: 'Isabella Sofía Rueda Caserta', meses: [135,129,27,135,99,122,124,78,84,37], metas: [135,135,80,140,140,130,140,140,110,null], metaJun: 130, cp: 684, pcv: 286, bp: 3, bpMeses: [0,0,0,0,0,0,0,0,0,3] },
  { nombre: 'Julithza Milagros Padilla Mejía', meses: [138,140,148,143,119,81,110,null,null,null], metas: [135,135,135,140,140,140,140,null,null,null], metaJun: 140, cp: 682, pcv: 197 },
  { nombre: 'César Barrera Pájaro', meses: [null,33,134,75,104,105,123,84,96,66], metas: [null,40,135,140,140,130,120,140,140,null], metaJun: 130, cp: 642, pcv: 178, bp: 3, bpMeses: [0,0,0,0,0,0,0,0,0,3] },
  { nombre: 'Jean J. Guzmán', meses: [null,null,null,null,101,119,139,78,106,72], metas: [null,null,null,null,120,130,140,140,140,null], metaJun: 130, cp: 490, pcv: 125, bp: 4, bpMeses: [0,0,0,0,0,0,0,0,0,4] },
  { nombre: 'Karina Yisell Márquez Hernández', meses: [null,null,null,null,null,54,145,98,59,66], metas: [null,null,null,null,null,60,140,120,110,null], metaJun: 60, cp: 311, pcv: 111, bp: 1, bpMeses: [0,0,0,0,0,0,0,0,0,1] },
  { nombre: 'Yannecce Mejía Gómez', meses: [null,null,null,19,45,75,116,47,null,null], metas: [null,null,null,40,120,120,120,null,null,null], metaJun: 120, cp: 232, pcv: 70 },
  { nombre: 'Marisella Vizcaíno Gutiérrez', meses: [null,null,null,null,null,null,12,87,109,88], metas: [null,null,null,null,null,null,12,120,100,null], metaJun: null, cp: 239, pcv: 57 },
  { nombre: 'Josué Zabaleta Bethel', meses: [null,30,109,59,null,null,null,null,null,null], metas: [null,40,135,140,null,null,null,null,null,null], metaJun: null, cp: 141, pcv: 57 },
  { nombre: 'Konny Jorlano Argumedo Pacheco', meses: [null,null,null,null,null,null,50,null,null,null], metas: [null,null,null,null,null,null,50,75,75,null], metaJun: null, cp: 0, pcv: 50, rs: 144, rsMeses: [0,0,0,0,0,0,0,20,49,75], bp: 3, bpMeses: [0,0,0,0,0,0,0,0,0,3] },
  { nombre: 'Silvana Otero', meses: [136,null,null,null,null,null,null,null,null,null], metas: [135,null,null,null,null,null,null,null,null,null], metaJun: null, cp: 100, pcv: 36 },
  { nombre: 'Breiner Steven Cataño Salazar', meses: [null,null,null,null,null,null,10,4,null,null], metas: [null,null,null,null,null,null,10,75,75,null], metaJun: null, cp: 3, pcv: 11, rs: 111, rsMeses: [0,0,0,0,0,0,0,19,37,55], bp: 1, bpMeses: [0,0,0,0,0,0,0,0,0,1] },
  { nombre: 'Cindy Johana Palmera Torres', meses: [5,19,16,11,null,2,14,13,8,8], metas: [null,null,null,null,null,null,null,null,null,null], metaJun: null, cp: 83, pcv: 13, noPlanta: true },
  { nombre: 'Rosalinda Rivera Senior', meses: [null,null,null,null,null,21,72,null,null,null], metas: [null,null,null,null,null,120,120,null,null,null], metaJun: 120, cp: 65, pcv: 28 },
  { nombre: 'Camila Andrea Cuello Morán', meses: [null,null,null,null,null,null,null,null,null,52], metas: [null,null,null,null,null,null,null,null,null,null], metaJun: null, cp: 36, pcv: 16, rs: 1, rsMeses: [0,0,0,0,0,0,0,0,0,1], bp: 30, bpMeses: [0,0,0,0,0,0,0,0,15,15] },
  { nombre: 'Guillermo de Jesús González', meses: [null,null,null,null,null,null,null,4,49,30], metas: [null,null,null,null,null,null,null,4,100,null], metaJun: null, cp: 65, pcv: 18 },
  { nombre: 'Gustavo Andrés Herrera Estrada', meses: [null,null,null,null,null,null,null,8,49,23], metas: [null,null,null,null,null,null,null,8,100,null], metaJun: null, cp: 64, pcv: 16, rs: 2, rsMeses: [0,0,0,0,0,0,0,0,0,2], bp: 1, bpMeses: [0,0,0,0,0,0,0,0,0,1] },
  { nombre: 'Nayerlis Polo Marrugo', meses: [null,null,9,73,null,null,null,null,null,null], metas: [null,null,40,140,null,null,null,null,null,null], metaJun: null, cp: 58, pcv: 24 },
  { nombre: 'Dayanna Sofía Forero F.', meses: [null,null,12,16,null,4,4,2,3,8], metas: [null,null,null,null,null,null,null,null,null,null], metaJun: null, cp: 47, pcv: 2, noPlanta: true },
  { nombre: 'Ruddy Olmos Simanca', meses: [null,null,null,3,18,13,null,null,null,null], metas: [null,null,null,40,120,120,null,null,null,null], metaJun: 120, cp: 3, pcv: 31 },
  { nombre: 'Breiner Barrera Rudas', meses: [null,null,null,null,null,null,null,null,16,null], metas: [null,null,null,null,null,null,null,null,null,null], metaJun: null, cp: 10, pcv: 6 },
  { nombre: 'Jesús Adrián Campo Álvarez', meses: [null,null,null,null,null,null,null,null,null,8], metas: [null,null,null,null,null,null,null,null,null,null], metaJun: null, cp: 0, pcv: 8, noPlanta: true },
  { nombre: 'Israel David Olmos', meses: [null,null,null,null,null,null,null,2,null,null], metas: [null,null,null,null,null,null,null,2,null,null], metaJun: null, cp: 0, pcv: 2, bp: 5, bpMeses: [0,0,0,0,0,0,0,0,5,0] },
  { nombre: 'Katherin Thomas Parra', meses: [null,null,null,null,null,null,3,2,null,1], metas: [null,null,null,null,null,null,null,null,null,null], metaJun: null, cp: 6, pcv: 0, noPlanta: true },
  { nombre: 'Hansel Alfonso Diago Hernandez', meses: [null,null,null,null,null,null,1,1,2,1], metas: [null,null,null,null,null,null,null,null,null,null], metaJun: null, cp: 5, pcv: 0, noPlanta: true },
  { nombre: 'Juan Carlos Cabarcas Pérez', meses: [null,null,null,4,null,null,null,null,null,null], metas: [null,null,null,null,null,null,null,null,null,null], metaJun: null, cp: 4, pcv: 0, noPlanta: true },
  { nombre: 'Luisa Fernanda Espinoza E', meses: [1,1,1,null,null,null,null,null,null,null], metas: [null,null,null,null,null,null,null,null,null,null], metaJun: null, cp: 3, pcv: 0, noPlanta: true },
  { nombre: 'Michelle Paola Robles Becerra', meses: [null,null,null,null,2,null,null,null,null,null], metas: [null,null,null,null,50,null,null,null,null,null], metaJun: null, cp: 0, pcv: 2, noPlanta: true },
  { nombre: 'Norelvis Candelaria Sierra Zabaleta', meses: [1,null,null,null,null,null,null,null,null,null], metas: [null,null,null,null,null,null,null,null,null,null], metaJun: null, cp: 1, pcv: 0, noPlanta: true },
  { nombre: 'Sharith Melissa Guevara Tovar', meses: [null,null,null,null,null,1,null,null,null,null], metas: [null,null,null,null,null,null,null,null,null,null], metaJun: null, cp: 1, pcv: 0, noPlanta: true },
];

/* ── MOTIVOS DE DESCARTE ────────────────────────────────────── */
const DESCARTE_MOTIVOS = [   // % del descarte total del semestre (548.368 registros)
  { motivo: 'Registro enviado anteriormente', pct: 49 },
  { motivo: 'Producto ya activo (CP / MS)',   pct: 29 },
  { motivo: 'Dirección repetida/errónea',     pct: 4  },
  { motivo: 'Contrato / cédula repetida',     pct: 4  },
  { motivo: 'Supera edad',                    pct: 3  },
  { motivo: 'Teléfono errado',                pct: 3  },
  { motivo: 'Otros',                          pct: 8  },
];

/* ── MOTIVOS DE DESCARTE · TOTAL ENE-OCT, REHECHO DESDE LA FUENTE LIMPIA (2026-11-24) ──
   Versión anterior (818.500) tenía DOBLE error: mezclaba contaminación de 2025 en jul-ago-sep
   Y sumaba aparte los 32.955 rechazados de "Autogestión" de octubre, que ya estaban incluidos
   dentro de Bienvenida CP (ver nota en DATA_OP_OCT). Esta versión se reconstruyó leyendo
   DIRECTO la tabla completa "Resumen Depuracion" del PBI `REPORTE DISTRIBUIDORA 1.pbix`
   (campo PERIODO = fecha real, sin ambigüedad de año, ene-oct 2026: 785.545 filas exactas,
   columna MOTIVO DEPURACION completa) — coincide EXACTO con rechTotal recalculado en app.js
   (548.368 ene-jun + 12.582 jul + 67.867 ago + 64.730 sep + 91.998 oct = 785.545). Categorías
   re-agrupadas a la misma taxonomía ejecutiva de siempre, sumando motivos equivalentes (ej.
   "Registro enviado/recibido anteriormente" también incluye "Con gestión previa" y "Venta
   reciente Vanti listo", que son variantes del mismo concepto). */
const DESCARTE_MOTIVOS_TOTAL = [
  { motivo: 'Registro enviado/recibido anteriormente', pct: 42.2 },
  { motivo: 'Producto ya activo (CP / MS / Vol)',      pct: 30.3 },
  { motivo: 'Contrato / cédula repetida',               pct: 10.8 },
  { motivo: 'Dirección repetida/errónea',               pct: 4.1 },
  { motivo: 'Teléfono errado/vacío',                    pct: 4.0 },
  { motivo: 'Supera edad',                              pct: 3.5 },
  { motivo: 'Venta en mismo archivo (PDV)',             pct: 3.2 },
  { motivo: 'Otros',                                    pct: 1.8 },
];

/* ── Datos reales de Martha (respuestasmatha.md) ─────────────────────
   Iniciativas comerciales del 1S, etiquetadas por quién las impulsó
   (Vanti/Xuma) — Orlando pidió verlo separado. */
const INICIATIVAS_1S = [
  { nombre: 'Semanas Ganadoras', origen: 'Vanti', mes: 'Enero', ventas: 1292, meta: 950,
    nota: 'Meta por trío y gasera (LIQUIDACIÓN ACELERADOR ENERO.xlsx): 5 tríos/semana × meta combinada por gasera (Vanti/Cundi/Oriente/Nacer) ≈ 950 pólizas totales → 1.292 logradas (136 %). 3 semanas: 340 + 409 + 543. Premio: bono $100K/semana por trío según cumplimiento.' },
  { nombre: 'Semana Burger', origen: 'Xuma', mes: 'Febrero', ventas: 659, meta: 600,
    nota: 'Meta semanal de 600 ventas (9–14 feb) → 659 logradas (110 %).' },
  { nombre: 'La Gran Jugada', origen: 'Vanti', mes: 'Mar–Abr', ventas: 4798, meta: 4200,
    nota: 'Meta de 4.200 pólizas positivas en 2 meses → 4.798 (114 %). Premio: $7.000.000 al equipo.' },
  { nombre: 'Semana Burger', origen: 'Xuma', mes: 'Abril', ventas: 607, meta: 600,
    nota: 'Segunda edición: meta 600 → 607 ventas (101 %).' },
  { nombre: 'Feria Vanti', origen: 'Xuma', mes: 'Abril', ventas: 517, meta: 500,
    nota: 'KPI de 12 ventas/día por asesor para participar del premio; meta 500 → 517 ventas en 4 días (103 %).' },
  { nombre: 'Feria Vanti', origen: 'Xuma', mes: 'Mayo', ventas: 556, meta: 500,
    nota: 'Meta semanal 500 (23–28 may) → 556 logradas, con KPI diario por asesor.' },
  { nombre: 'Feria Mundialista', origen: 'Xuma', mes: 'Junio', ventas: 1520, meta: 1200,
    nota: 'KPI de 9 ventas/día para participar del premio (16–30 jun); meta 1.200 → 1.520 ventas en 2 semanas (127 %).' },
  { nombre: 'Acelerador Mayo', origen: 'Vanti', mes: 'Mayo', ventas: 560, meta: 650,
    nota: 'Bono $300.000 por meta de 650 ventas (4–8 may). Logrado: 560 ventas (86 %).' },
  { nombre: 'Feria Vanti', origen: 'Xuma', mes: 'Agosto', ventas: 680, meta: 600,
    nota: 'Meta 600 → 680 ventas (113 %).' },
  { nombre: 'Feria Love and Love', origen: 'Xuma', mes: 'Septiembre', ventas: 1623, meta: 1500,
    nota: 'Meta 1.500 → 1.623 ventas (108 %).' },
  { nombre: 'Heladería Vanti', origen: 'Xuma', mes: 'Octubre', ventas: 523, meta: 500,
    nota: 'Meta 500 → 523 ventas (105 %).' },
];

/* ── INCENTIVOS VANTI (para slide Asesores, pestaña Vanti) ──── */
const VANTI_INCENTIVOS = [
  { mes: 'Ene', eventos: 6, nota: 'Semanas Ganadoras: 1.292/950 ventas (136 %) · Bono $100K/semana × trío' },
  { mes: 'Mar<br>Abr', eventos: 1, nota: 'La Gran Jugada: 4.798/4.200 ventas (114 %) · $7.000.000 al equipo' },
  { mes: 'May', eventos: 1, nota: 'Acelerador Mayo: 560/650 ventas (86 %) · Bono $300.000' },
];

/* Sin fotos reales de las capacitaciones (solo existen fotos de las campañas
   comerciales, ya usadas en "Evidencias"). Cada tema lleva un ícono representativo
   de su contenido — no es una foto del evento, es una identidad visual por tema. */
const CAPACITACIONES_1S = [
  { tema: 'Socialización y Alineación de Estándares de Calidad Comercial', mes: 'Ene', ico: icon('compass', { size: 20 }) },
  { tema: 'Estandarización del Protocolo de Cierre Comercial ("Gracias por la información")', mes: 'Feb', ico: icon('handshake', { size: 20 }) },
  { tema: 'Fortalecimiento de Conocimientos del Producto Cuota Protegida', mes: 'Feb', ico: icon('shield', { size: 20 }) },
  { tema: 'Aplicación Correcta de la Cláusula de Cobro y Autorizaciones', mes: 'Mar', ico: icon('file-text', { size: 20 }) },
  { tema: 'Implementación de Herramientas de Apoyo para la Gestión Comercial', mes: 'Abr', ico: icon('wrench', { size: 20 }) },
  { tema: 'Estandarización del Guion Comercial Aprobado', mes: 'Abr', ico: icon('scroll-text', { size: 20 }) },
  { tema: 'Actualización Comercial del Producto Plan Combo Vida', mes: 'May', ico: icon('heart', { size: 20 }) },
  { tema: 'Técnicas Efectivas para el Manejo de Objeciones Comerciales', mes: 'May', ico: icon('target', { size: 20 }) },
  { tema: 'Lineamientos para la Correcta Aplicación del Guion Comercial y Control de Modificaciones', mes: 'May', ico: icon('clipboard-list', { size: 20 }) },
  { tema: 'Fortalecimiento del Cumplimiento de los Lineamientos Operativos y de Calidad', mes: 'Jun', ico: icon('circle-check', { size: 20 }) },
];

/* ── Estrategia 2S: iniciativas propuestas (slide Estrategia) ─── */
const ESTRATEGIA_INICIATIVAS = [
  { color: 'teal', ico: icon('graduation-cap', { size: 20 }), titulo: 'School Master Comercial', resumen: 'Acompañamiento 1-a-1 para baja conversión en CP.',
    detalle: 'Diagnóstico individual de dificultades, talleres guiados en la Universidad ILAO y seguimiento cercano por asesor.' },
  { color: 'blue', ico: icon('trophy', { size: 20 }), titulo: 'Modelado de Top Performers', resumen: 'Replicar las técnicas de Jesús, Melissa y Luisa.',
    detalle: 'Documentar sus argumentos de manejo de objeciones y transferir esas habilidades al resto del equipo vía sesiones cortas.' },
  { color: 'warn', ico: icon('brain', { size: 20 }), titulo: 'Desarrollo Emocional (Gestión Humana)', resumen: 'Resiliencia y manejo del estrés del equipo.',
    detalle: 'Talleres presenciales y dinámicas fuera de la oficina en habilidades blandas, tolerancia a la frustración y manejo de objeciones.' },
];

/* Slide: Evidencias fotográficas — tarjetas estilo Instagram (carrusel de 3 fotos c/u).
   Imágenes reales cargadas en context_Televentas/evidencias/. Solo 3 por campaña,
   elegidas para no sobrecargar la slide (grid 2x2, sin scroll). Rutas relativas a
   televentas/index.html (que es donde se resuelven, no a este archivo). */
const EVIDENCIAS = [
  {
    grupo: 'Semanas Ganadoras', mes: 'Enero', stat: '1.292 ventas logradas', tag: '#SemanasGanadoras',
    carpeta: '../assets/evidencias/enero/',
    fotos: ['Imagen2.jpg', 'Imagen3.jpg', 'Imagen4.jpg'],
  },
  {
    grupo: 'Semana Burger & Feria Vanti', mes: 'Abril', stat: '1.266 ventas logradas', tag: '#SemanaBurger',
    carpeta: '../assets/evidencias/abril/',
    fotos: ['Imagen5.jpg', 'Imagen6.jpg', 'Imagen8.jpg'],
  },
  {
    grupo: 'Feria Vanti', mes: 'Mayo', stat: 'Parte de La Gran Jugada · 114% meta', tag: '#FeriaVanti',
    carpeta: '../assets/evidencias/mayo/',
    fotos: ['Imagen10.jpg', 'Imagen11.jpg', 'Imagen12.jpg'],
  },
  {
    grupo: 'Feria Mundialista', mes: 'Junio', stat: '1.520 ventas en dos semanas', tag: '#FeriaMundialista',
    carpeta: '../assets/evidencias/junio/',
    fotos: ['Imagen13.jpg', 'Imagen15.jpg', 'Imagen17.jpg'],
  },
];

/* Slide: Evidencias Ago-Oct (2S) — mismo patrón que EVIDENCIAS, pero con
   número de fotos variable por mes (no siempre 3). fotos: [] = foto
   pendiente de guardar (aún no llega con ruta de archivo accesible). */
const EVIDENCIAS_2S = [
  {
    grupo: 'Incentivo Rueda Seguro', mes: 'Agosto', stat: 'Premiación mensual por objetivo cumplido', tag: '#RuedaSeguro',
    carpeta: '../assets/evidencias/agosto_rs/',
    fotos: ['konny.png', 'breiner.png'],
  },
  {
    grupo: 'Feria Love and Love', mes: 'Septiembre', stat: '1.623 ventas logradas · 108 % meta', tag: '#FeriaLoveAndLove',
    carpeta: '../assets/evidencias/septiembre/',
    fotos: ['conos_helado.png', 'pareja_detalle.png'],
  },
  {
    grupo: 'Heladería Vanti', mes: 'Octubre', stat: '523 ventas logradas · 105 % meta', tag: '#HeladeriaVanti',
    carpeta: '../assets/evidencias/octubre/',
    fotos: ['crepes_waffles.jpg'],
  },
];

/* ── Validación de congruencia (Fase 0): avisa en consola si alguien
   actualiza DATA o ASESORES sin mantener la otra en sync. ──────── */
function validateData() {
  const sumAsesores = m => ASESORES.reduce((a, x) => a + (x.meses[m] || 0), 0);
  const countAsesores = m => ASESORES.filter(x => !x.noPlanta || (x.metas && x.metas[m] != null)).reduce((a, x) => a + (x.meses[m] != null ? 1 : 0), 0);
  DATA.meses.forEach((mes, i) => {
    const sumaVentas = sumAsesores(i);
    if (sumaVentas !== DATA.ventasLiq[i]) {
      console.warn(`[validateData] ${mes}: suma de ASESORES (${sumaVentas}) ≠ DATA.ventasLiq (${DATA.ventasLiq[i]}). Revisa si se actualizó una tabla sin la otra.`);
    }
    const conteoAsesores = countAsesores(i);
    if (conteoAsesores !== DATA.asesores[i]) {
      console.warn(`[validateData] ${mes}: asesores activos en ASESORES (${conteoAsesores}) ≠ DATA.asesores (${DATA.asesores[i]}). Revisa si se actualizó una tabla sin la otra.`);
    }
  });
}
validateData();
