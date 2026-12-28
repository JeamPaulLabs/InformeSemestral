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
  // Extensión Jul–Nov para Ventas vs. Meta (Jul–Sep liquidación oficial; Oct-Nov operativo parcial a espera de liquidación)
  mesesEneOct:     ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov'],
  // Nov = null (s/d): se probaron 3 metodologías para reproducir "asesores de planta" desde
  // ASESORES (conteo con venta CP+VOL, con/sin noPlanta, con/sin RS/BP) y ninguna reproduce el
  // 23 ya publicado de octubre — la definición original no es reconstruible desde este archivo
  // (mismo problema ya documentado en ROSTER.rosterPorMes). No se inventa el dato de noviembre.
  asesoresEneOct:  [15, 17, 18, 20, 20, 21, 23, 24, 25, 23, null], // Oct = 23 asesores comerciales de planta con ventas en BASE ACUMULADA
  // ventasCPEneOct/ventasVOLEneOct CORREGIDOS (2026-11-24, Nov añadido 2026-12-23): tabla
  // completa del usuario (`BASE ACUMULADA VENTA SEGUROS 2026.xlsx`, pivot INDUCIDO/VOLUNTARIOS
  // por mes, canal Televentas) — CP+VOL cuadra exacto con ventasLiqEneOct en los 11 meses.
  ventasCPEneOct:  [1695, 1837, 1926, 1845, 1568, 1748, 2171, 1700, 1577, 1003, 979], // INDUCIDO
  ventasVOLEneOct: [557,  557,  534,  553,  618,  572,  662,  410,  461,  398,  518], // VOLUNTARIOS
  // ventasOtrosEneOct (Rueda Seguro SBS + Billetera Protegida): valores del acumulado
  // `BASE ACUMULADA VENTA SEGUROS 2026.xlsx` (TAB - DINAMICA, canal TELEVENTAS) — NO del
  // DASHBOARD TMK VANTI 2026 SBS.pbix (ese PBI da el embudo/rechazo, pero las VENTAS deben
  // salir del acumulado, igual que CP/VOL). Ago: RS 39 (Billetera 0 ese mes en el acumulado).
  // Sep: RS 86 + Billetera 20 = 106. Oct: RS 133 + Billetera 42 = 175. Nov: RS 123 + Billetera
  // 40 = 163 (corte BASE ACUMULADA 21-dic; el PBI del SBS dashboard que da su propio embudo/
  // contactabilidad NO se ha actualizado a noviembre — ver DETALLE_RUEDASBS/BILLETERA, que
  // siguen en Ago-Oct). Se reporta aparte de "gen" (CP+VOL) — no se suma al total comparado con meta.
  ventasOtrosEneOct:[0,   0,    0,    0,    0,    0,    0,    39,   106,  175,  163],
  // Jul-Nov (2026-11-23, Nov añadido 2026-12-23): reemplazados por el conteo de pólizas
  // canal=TELEVENTAS, estado=ALTA TRANSACCIONAL de `fuentes/ventas/televentas/BASE ACUMULADA
  // VENTA SEGUROS 2026.xlsx` (corte 21-dic-2026) — ver nota completa en DATA_OP_JUL_AGO/SEP/OCT/NOV.
  ventasLiqEneOct: [2252, 2394, 2460, 2398, 2186, 2320, 2833, 2110, 2038, 1401, 1497],
  // Jul-Nov (2026-11-23, Nov añadido 2026-12-23) META VANTI: `c:\01_Repositorios\
  // 06_Solicitud_Analisis\13 Presupuesto\input\presupuesto 2026.xlsx` (hoja PRESUPUESTO,
  // sección "NEGOCIO", fila "TMK" = canal Televentas) — el archivo YA trae los 12 meses del
  // año (no se actualizó, solo no se había leído hasta noviembre): INDUCIDOS(CP) nov = 1282,50
  // (igual que oct), VOLUNTARIOS nov = 718,20 — NO estaba en METAS ENERO A JUNIO.xlsx (que sí
  // solo llega a junio), sino en este otro archivo del mismo repo de análisis de presupuesto.
  // META XUMA jul-nov: NO se encontró en este archivo ni en ningún otro del proyecto — los
  // valores de Xuma ene-jun (1703/1670/1670/2500/2100/2000 CP) no aparecen en el presupuesto
  // de las gaseras ni cuadran con ninguna proporción fija sobre la meta Vanti, así que no hay
  // con qué extender jul-nov sin inventar. Se dejan en null (s/d) hasta que se indique la fuente.
  metaVantiCPEneOct:  [1197, 1197, 1197, 1197, 1231.2, 1231.2, 1231.2, 1231.2, 1282.5, 1282.5, 1282.5],
  metaVantiVOLEneOct: [498,  194.25, 370.65, 620.55, 220.5, 288.75, 391.65, 333.9, 537.6, 592.2, 718.2],
  metaVantiEneOct:    [1695, 1391.25, 1567.65, 1817.55, 1451.7, 1519.95, 1622.85, 1565.1, 1820.1, 1874.7, 2000.7],
  metaXumaCPEneOct:   [1703, 1670, 1670, 2500, 2100, 2000, null, null, null, null, null],
  metaXumaVOLEneOct:  [429,  500,  500,  500,  500,  500,  null, null, null, null, null],
  metaXumaEneOct:     [2132, 2170, 2170, 3000, 2600, 2500, null, null, null, null, null],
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

/* ── EXTENSIÓN NOVIEMBRE 2026 (embudo = PBI nuevo "Prueba db postgres 2.pbix", mismo esquema
   que REPORTE DISTRIBUIDORA 1.pbix; ventas = BASE ACUMULADA VENTA SEGUROS 2026.xlsx) ──
   Añadido 2026-12-23. Fuente nueva confirmada por el usuario como el reemplazo que usa Isaac
   ("lo mismo que tiene isaac de gestión de bases que él actualiza"), extraída con pbixray a
   `fuentes/embudo_pbi/televentas/cache_dic/Resumen_x2.parquet` (Resumen_Depuracion también
   cacheado pero no usado aquí). Misma metodología que Oct: filtrada a Periodo real 2026-11,
   Bienvenida CP ya fusiona Venta con asesor (78.878 filas) + Autogestión (67.651 filas) sin
   duplicar (confirmado: 100 % de "Nombre base" en noviembre es "BASE ENTREGA - CUOTA
   BIENVENIDAS...", igual que meses anteriores). recibidos=longitud de filas, rechazados=
   DESCARTADOS no nulo, aptos=APTOS PARA GESTION==1, contactados=TIPO CONTACTO=='CONTACTO
   EFECTIVO', ventas=VENTA==1 — fórmula verificada reproduciendo Oct con el MISMO cache nuevo:
   recibidos y aptos cuadran exactos (95.366 / 7.163), pero contactados y ventas NO (5.316/645
   contra 4.836/604 ya publicados) — es un problema de "snapshot": el cache de diciembre
   captura más contactos/ventas que maduraron después del corte de octubre, no un error de
   fórmula. Por eso noviembre queda `parcial: true` igual que octubre: registros/rechazados/
   aptos son sólidos (recibidos y aptos se validan por fórmula), contactados/ventasOp son
   aproximados a corte dic-21 y seguirán creciendo con la próxima liquidación. ventasLiq
   (oficial) sale de BASE ACUMULADA, no de este PBI. No incluye Rueda Seguro SBS ni Billetera
   Protegida: su propio PBI (DASHBOARD TMK VANTI 2026 SBS.pbix) no se ha actualizado a
   noviembre — ver DETALLE_RUEDASBS/BILLETERA, que siguen en Ago-Oct. */
const DATA_OP_NOV = {
  mes: 'Nov',
  parcial: true,
  registros: 195959, rechazados: 160769, aptos: 35190, pctRechazo: 82.04,
  gestionados: 35190, contactados: 19611, contactabilidad: 55.73, efectividad: 5.11,
  ventasOp: 1002,   // referencia: "venta" marcada en el embudo PBI (Bienvenida+Stock+Voluntarios, sin duplicar Autogestión) — aproximado, corte dic-21
  ventasLiq: 1497,  // OFICIAL: BASE ACUMULADA VENTA SEGUROS 2026.xlsx (canal=TELEVENTAS, ALTA TRANSACCIONAL), corte 21-dic-2026
  asesores: null,   // s/d: no se reprodujo la metodología original de "asesores de planta" (ver nota en DATA.asesoresEneOct)
  porCampana: {
    'Bienvenidas CP':     { aptos: 7247,  ventas: 655, contactados: 5553, recibidos: 146529, rechazados: 139282 },
    'CP Stock':           { aptos: 20845, ventas: 230, contactados: 8730, recibidos: 33129,  rechazados: 12284 },
    'Masiva Voluntarios': { aptos: 7098,  ventas: 117, contactados: 5328, recibidos: 16301,  rechazados: 9203 },
    'Microseguro':        { aptos: 2669,  ventas: 298, contactados: 2272, recibidos: 2669,   rechazados: 0 },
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
  // ene-oct liquidados en BASE ACUMULADA (asesores comerciales de planta); noviembre en null
  // (2026-12-23): no se reprodujo la metodología exacta de este conteo, se deja "sin dato" en
  // vez de adivinar — las ventas por asesor de noviembre sí están completas y verificadas.
  rosterPorMes: [15, 17, 18, 20, 20, 21, 23, 24, 25, 23, null],
};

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
  // Nov: PBI nuevo (Resumen x2, cache corte 21-dic), filtro ORIGINACION=Autogestión dentro de
  // BIENVENIDAS CUOTA PROTEGIDA, periodo = nov-26. recibidos/aptos/rechazo exactos (igual
  // metodología que meses anteriores); contactados/ventas son aproximados (snapshot con menos
  // maduración que un corte a fin de mes — mismo caveat que DATA_OP_NOV).
  { mes: 'Nov', registros: 67651, aptos: 3128,  contactados: 2298, contactab: 73.47, efect: 11.49, ventas: 264, rechazo: 64523, pctRechazo: 95.38 },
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
  { nombre: 'Jesús David Cortés Ortega', meses: [205,234,208,197,210,222,219,181,168,105,44], metas: [135,135,135,140,140,150,150,150,150,null], metaJun: 150, cp: 1709, pcv: 284, bp: 2, bpMeses: [0,0,0,0,0,0,0,0,0,1,1] },
  { nombre: 'Melissa Paola Orozco Jinete', meses: [144,195,189,157,161,175,190,151,148,90,95], metas: [135,135,135,140,140,150,150,150,150,null], metaJun: 150, cp: 1380, pcv: 315, bp: 3, bpMeses: [0,0,0,0,0,0,0,0,0,1,2] },
  { nombre: 'Anderson Monterrosa Castilla', meses: [167,149,169,146,149,145,162,121,122,87,98], metas: [135,135,135,140,140,140,150,150,150,null], metaJun: 140, cp: 960, pcv: 555, bp: 1, bpMeses: [0,0,0,0,0,0,0,0,0,0,1] },
  { nombre: 'Luisa L. Percy Jaraba', meses: [155,175,178,147,144,153,160,127,115,68,53], metas: [135,135,135,140,140,150,150,150,150,null], metaJun: 150, cp: 1207, pcv: 268, bp: 2, bpMeses: [0,0,0,0,0,0,0,0,0,1,1] },
  { nombre: 'Dayana D. Guerrero Hernández', meses: [151,188,169,148,144,135,66,145,127,99,91], metas: [135,135,135,140,140,132,60,140,150,null], metaJun: 132, cp: 1144, pcv: 319, bp: 3, bpMeses: [0,0,0,0,0,0,0,0,0,0,3] },
  { nombre: 'Joelis J. Barros B.', meses: [154,180,168,136,81,167,181,143,116,60,37], metas: [135,135,135,126,80,140,150,150,150,null], metaJun: 140, cp: 1088, pcv: 335 },
  { nombre: 'Alan José Hernández Loaiza', meses: [163,137,152,141,140,132,153,111,114,23,85], metas: [135,135,135,140,140,140,140,140,140,null], metaJun: 140, cp: 1062, pcv: 289, bp: 4, bpMeses: [0,0,0,0,0,0,0,0,0,1,3] },
  { nombre: 'Santiago Elí Chávez Carmona', meses: [136,136,156,138,140,123,143,85,89,82,79], metas: [135,135,135,140,140,140,140,100,107,null], metaJun: 140, cp: 1004, pcv: 303, bp: 4, bpMeses: [0,0,0,0,0,0,0,0,0,2,2] },
  { nombre: 'Nohelia H. Salas Monterrosa', meses: [131,142,142,141,100,76,140,123,95,94,84], metas: [135,135,135,140,126,75,140,150,140,null], metaJun: 75, cp: 929, pcv: 339, bp: 5, bpMeses: [0,0,0,0,0,0,0,0,0,1,4] },
  { nombre: 'Yulieth Pacheco', meses: [163,176,149,145,123,129,156,118,69,4,null], metas: [135,135,135,140,140,140,140,140,140,null], metaJun: 140, cp: 855, pcv: 377 },
  { nombre: 'Rhoymar Hernández Albarrán', meses: [null,39,157,140,129,137,145,111,106,81,50], metas: [null,40,135,140,140,140,140,140,140,null], metaJun: 140, cp: 831, pcv: 264, bp: 2, bpMeses: [0,0,0,0,0,0,0,0,0,1,1] },
  { nombre: 'Laura L. Herrera Palomino', meses: [140,149,147,85,78,34,56,110,100,78,89], metas: [135,135,135,140,140,120,60,140,140,null], metaJun: 120, cp: 766, pcv: 300, bp: 4, bpMeses: [0,0,0,0,0,0,0,0,0,3,1] },
  { nombre: 'Isabella Sofía Rueda Caserta', meses: [135,129,27,135,99,122,124,78,84,37,79], metas: [135,135,80,140,140,130,140,140,110,null], metaJun: 130, cp: 721, pcv: 328, bp: 8, bpMeses: [0,0,0,0,0,0,0,0,0,3,5] },
  { nombre: 'Valentina Orozco', meses: [127,142,20,139,99,95,139,76,88,70,41], metas: [135,135,80,140,140,140,140,140,140,null], metaJun: 140, cp: 719, pcv: 317, bp: 1, bpMeses: [0,0,0,0,0,0,0,0,0,0,1] },
  { nombre: 'César Barrera Pájaro', meses: [null,33,134,75,104,105,123,84,96,66,88], metas: [null,40,135,140,140,130,120,140,140,null], metaJun: 130, cp: 705, pcv: 203, bp: 4, bpMeses: [0,0,0,0,0,0,0,0,0,3,1] },
  { nombre: 'Julithza Milagros Padilla Mejía', meses: [138,140,148,143,119,81,110,null,null,null,null], metas: [135,135,135,140,140,140,140,null,null,null], metaJun: 140, cp: 682, pcv: 197 },
  { nombre: 'Jean J. Guzmán', meses: [null,null,null,null,101,119,139,78,106,72,72], metas: [null,null,null,null,120,130,140,140,140,null], metaJun: 130, cp: 543, pcv: 144, bp: 8, bpMeses: [0,0,0,0,0,0,0,0,0,4,4] },
  { nombre: 'Karina Yisell Márquez Hernández', meses: [null,null,null,null,null,54,145,98,59,66,47], metas: [null,null,null,null,null,60,140,120,110,null], metaJun: 60, cp: 346, pcv: 123, bp: 3, bpMeses: [0,0,0,0,0,0,0,0,0,1,2] },
  { nombre: 'Marisella Vizcaíno Gutiérrez', meses: [null,null,null,null,null,null,12,87,109,88,88], metas: [null,null,null,null,null,null,12,120,100,null], metaJun: null, cp: 313, pcv: 71, bp: 2, bpMeses: [0,0,0,0,0,0,0,0,0,0,2] },
  { nombre: 'Yannecce Mejía Gómez', meses: [null,null,null,19,45,75,116,47,null,null,null], metas: [null,null,null,40,120,120,120,null,null,null], metaJun: 120, cp: 232, pcv: 70 },
  { nombre: 'Konny Jorlano Argumedo Pacheco', meses: [null,null,null,null,null,null,50,null,null,null,2], metas: [null,null,null,null,null,null,50,75,75,null], metaJun: null, cp: 0, pcv: 52, rs: 215, rsMeses: [0,0,0,0,0,0,0,20,49,75,71], bp: 5, bpMeses: [0,0,0,0,0,0,0,0,0,3,2] },
  { nombre: 'Josué Zabaleta Bethel', meses: [null,30,109,59,null,null,null,null,null,null,null], metas: [null,40,135,140,null,null,null,null,null,null], metaJun: null, cp: 141, pcv: 57 },
  { nombre: 'Breiner Steven Cataño Salazar', meses: [null,null,null,null,null,null,10,4,null,null,3], metas: [null,null,null,null,null,null,10,75,75,null], metaJun: null, cp: 3, pcv: 14, rs: 163, rsMeses: [0,0,0,0,0,0,0,19,37,55,52], bp: 3, bpMeses: [0,0,0,0,0,0,0,0,0,1,2] },
  { nombre: 'Camila Andrea Cuello Morán', meses: [null,null,null,null,null,null,null,null,null,52,94], metas: [null,null,null,null,null,null,null,null,null,null], metaJun: null, cp: 91, pcv: 55, rs: 1, rsMeses: [0,0,0,0,0,0,0,0,0,1,0], bp: 31, bpMeses: [0,0,0,0,0,0,0,0,15,15,1] },
  { nombre: 'Silvana Otero', meses: [136,null,null,null,null,null,null,null,null,null,null], metas: [135,null,null,null,null,null,null,null,null,null], metaJun: null, cp: 100, pcv: 36 },
  { nombre: 'Gustavo Andrés Herrera Estrada', meses: [null,null,null,null,null,null,null,8,49,23,43], metas: [null,null,null,null,null,null,null,8,100,null], metaJun: null, cp: 98, pcv: 25, rs: 2, rsMeses: [0,0,0,0,0,0,0,0,0,2,0], bp: 2, bpMeses: [0,0,0,0,0,0,0,0,0,1,1] },
  { nombre: 'Cindy Johana Palmera Torres', meses: [5,19,16,11,null,2,14,13,8,8,10], metas: [null,null,null,null,null,null,null,null,null,null], metaJun: null, cp: 91, pcv: 15, noPlanta: true },
  { nombre: 'Rosalinda Rivera Senior', meses: [null,null,null,null,null,21,72,null,null,null,null], metas: [null,null,null,null,null,120,120,null,null,null], metaJun: 120, cp: 65, pcv: 28 },
  { nombre: 'Guillermo de Jesús González', meses: [null,null,null,null,null,null,null,4,49,30,2], metas: [null,null,null,null,null,null,null,4,100,null], metaJun: null, cp: 66, pcv: 19 },
  { nombre: 'Nayerlis Polo Marrugo', meses: [null,null,9,73,null,null,null,null,null,null,null], metas: [null,null,40,140,null,null,null,null,null,null], metaJun: null, cp: 58, pcv: 24 },
  { nombre: 'Dayanna Sofía Forero F.', meses: [null,null,12,16,null,4,4,2,3,8,7], metas: [null,null,null,null,null,null,null,null,null,null], metaJun: null, cp: 54, pcv: 2, noPlanta: true },
  { nombre: 'Jesús Adrián Campo Álvarez', meses: [null,null,null,null,null,null,null,null,null,8,43], metas: [null,null,null,null,null,null,null,null,null,null], metaJun: null, cp: 29, pcv: 22, noPlanta: true },
  { nombre: 'Julysa Paola Silvera Truyol', meses: [null,null,null,null,null,null,null,null,null,null,36], metas: [null,null,null,null,null,null,null,null,null,null,null], metaJun: null, cp: 9, pcv: 27 },
  { nombre: 'Ruddy Olmos Simanca', meses: [null,null,null,3,18,13,null,null,null,null,null], metas: [null,null,null,40,120,120,null,null,null,null], metaJun: 120, cp: 3, pcv: 31 },
  { nombre: 'Camila Martinez De Alba', meses: [null,null,null,null,null,null,null,null,null,null,26], metas: [null,null,null,null,null,null,null,null,null,null,null], metaJun: null, cp: 14, pcv: 12 },
  { nombre: 'Breiner Barrera Rudas', meses: [null,null,null,null,null,null,null,null,16,null,null], metas: [null,null,null,null,null,null,null,null,null,null], metaJun: null, cp: 10, pcv: 6 },
  { nombre: 'Cesar De Los Reyes Mendoza', meses: [null,null,null,null,null,null,null,null,null,null,11], metas: [null,null,null,null,null,null,null,null,null,null,null], metaJun: null, cp: 1, pcv: 10 },
  { nombre: 'Israel David Olmos', meses: [null,null,null,null,null,null,null,2,null,null,null], metas: [null,null,null,null,null,null,null,2,null,null], metaJun: null, cp: 0, pcv: 2, bp: 5, bpMeses: [0,0,0,0,0,0,0,0,5,0,0] },
  { nombre: 'Katherin Thomas Parra', meses: [null,null,null,null,null,null,3,2,null,1,null], metas: [null,null,null,null,null,null,null,null,null,null], metaJun: null, cp: 6, pcv: 0, noPlanta: true },
  { nombre: 'Hansel Alfonso Diago Hernandez', meses: [null,null,null,null,null,null,1,1,2,1,null], metas: [null,null,null,null,null,null,null,null,null,null], metaJun: null, cp: 5, pcv: 0, noPlanta: true },
  { nombre: 'Juan Carlos Cabarcas Pérez', meses: [null,null,null,4,null,null,null,null,null,null,null], metas: [null,null,null,null,null,null,null,null,null,null], metaJun: null, cp: 4, pcv: 0, noPlanta: true },
  { nombre: 'Luisa Fernanda Espinoza E', meses: [1,1,1,null,null,null,null,null,null,null,null], metas: [null,null,null,null,null,null,null,null,null,null], metaJun: null, cp: 3, pcv: 0, noPlanta: true },
  { nombre: 'Michelle Paola Robles Becerra', meses: [null,null,null,null,2,null,null,null,null,null,null], metas: [null,null,null,null,50,null,null,null,null,null], metaJun: null, cp: 0, pcv: 2, noPlanta: true },
  { nombre: 'Norelvis Candelaria Sierra Zabaleta', meses: [1,null,null,null,null,null,null,null,null,null,null], metas: [null,null,null,null,null,null,null,null,null,null], metaJun: null, cp: 1, pcv: 0, noPlanta: true },
  { nombre: 'Sharith Melissa Guevara Tovar', meses: [null,null,null,null,null,1,null,null,null,null,null], metas: [null,null,null,null,null,null,null,null,null,null], metaJun: null, cp: 1, pcv: 0, noPlanta: true },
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
  { nombre: 'Acelera la Ventas', origen: 'Vanti', mes: 'Noviembre', ventas: 1480, meta: 3500,
    nota: 'Meta 3.500 → 1.480 ventas (42 %). Fuente: INFORME FIN DE AÑO CT.xlsx, hoja ACTIVIDADES.' },
  { nombre: 'Tarde de Pizza', origen: 'Xuma', mes: 'Noviembre', ventas: 129, meta: 120,
    nota: 'Meta 120 → 129 ventas (108 %).' },
  { nombre: 'Feria Vanti', origen: 'Xuma', mes: 'Noviembre', ventas: 720, meta: 600,
    nota: 'Meta 600 → 720 ventas (120 %).' },
  { nombre: 'Feria Vanti', origen: 'Xuma', mes: 'Diciembre', ventas: 85, meta: 80,
    nota: 'Meta 80 → 85 ventas (106 %). Fuente: actividades e incentivos de diciembre (2026-12-28).' },
  { nombre: 'Anchetas Navideñas', origen: 'Xuma', mes: 'Diciembre', ventas: 223, meta: 200,
    nota: 'Meta 200 → 223 ventas (112 %).' },
  { nombre: 'Para Compartir', origen: 'Xuma', mes: 'Diciembre', ventas: 144, meta: 140,
    nota: 'Meta 140 → 144 ventas (103 %).' },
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
// Fuente: INFORME FIN DE AÑO CT.xlsx, hoja ESTRATEGIA 2027 (2026-12-28). Se deja
// School Master Comercial (ya existía) y se agregan las 4 ideas nuevas de esa hoja;
// se quitan Modelado de Top Performers y Desarrollo Emocional (no estaban en la hoja).
const ESTRATEGIA_INICIATIVAS = [
  { color: 'teal', ico: icon('graduation-cap', { size: 20 }), titulo: 'School Master Comercial', resumen: 'Acompañamiento 1-a-1 para baja conversión en CP.',
    detalle: 'Diagnóstico individual de dificultades, talleres guiados en la Universidad ILAO y seguimiento cercano por asesor.' },
  { color: 'blue', ico: icon('trending-up', { size: 20 }), titulo: 'Potencializar venta Plan 2', resumen: 'Aumentar facturación y comisión de los asesores.',
    detalle: 'Aumentar facturación y la motivación de los asesores por percibir mayor comisión.' },
  { color: 'warn', ico: icon('book', { size: 20 }), titulo: 'Escuela de Formación', resumen: 'Capacitaciones mensuales para potencializar al equipo.',
    detalle: 'Capacitaciones de forma mensual que ayuden a potencializar al equipo en conversión de ventas, comunicación asertiva, debate de objeciones, inteligencia emocional, entre otros.' },
  { color: 'teal', ico: icon('package', { size: 20 }), titulo: 'Comercialización de Nuevos Productos', resumen: 'Ampliación de portafolio.',
    detalle: 'Ampliación de portafolio, nuevas oportunidades de ventas.' },
  { color: 'blue', ico: icon('target', { size: 20 }), titulo: 'Aumento de Conversión en Bases', resumen: 'Segmentar y medir la base para mejorar conversión.',
    detalle: 'PASO 1: Segmentar la base entre registros nuevos y reciclados. PASO 2: Aplicar un discurso comercial diferenciado. PASO 3: Medir contacto efectivo, ofertas y ventas. PASO 4: Identificar asesores y horarios con mejor conversión. PASO 5: Comparar resultados y definir qué estrategia escalar.' },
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
    fotos: ['conos_helado.png', 'pareja_detalle.png', 'feria_1.jpeg', 'feria_2.jpeg'],
  },
  {
    grupo: 'Heladería Vanti', mes: 'Octubre', stat: '523 ventas logradas · 105 % meta', tag: '#HeladeriaVanti',
    carpeta: '../assets/evidencias/octubre/',
    fotos: ['crepes_waffles.jpg'],
  },
  {
    grupo: 'Tarde de Pizza', mes: 'Noviembre', stat: '129 ventas logradas · 108 % meta', tag: '#TardeDePizza',
    carpeta: '../assets/evidencias/noviembre/',
    fotos: ['tarde_pizza_equipo.jpg', 'tarde_pizza_premio.jpg'],
  },
];

/* ── DETALLES DE CAMPAÑA (deep-dive por campaña, Ene-Oct) ──────────
   Movidos aquí desde app.js (2026-12-23, reordenamiento de fuentes):
   app.js solo debe dibujar, no cargar cifras. Cada constante alimenta
   su diapositiva vía renderCampanaDeepDive(). ──────────────────── */
const DETALLE_BIENVENIDA = {
  highlights: [
    { label: 'CONTACTABILIDAD PROMEDIO', val: '78,4 %', sub: 'Líder en contactabilidad del canal · vía asesor+Autogestión fusionado (Ene-Nov)' },
    { label: 'VENTAS TOTALES', val: '11.632', sub: 'Acumulado oficial (Ene-Nov; incluye Autogestión fusionada, ver nota)' },
    { label: 'CONVERSIÓN PROMEDIO', val: '19,2 %', sub: 'Alta efectividad comercial sobre contacto (Ene-Nov)' }
  ],
  // Noviembre (2026-12-23): fila añadida con PBI nuevo (ver DATA_OP_NOV) — recibidos/aptos ya
  // fusionan Venta con asesor + Autogestión (igual que jul-oct), por eso "vía asesor" del
  // label de arriba ya no aplica solo a noviembre; se deja la nota aclarando el cambio. Sin
  // desglose de motivos para noviembre (tipificado:false): no se hizo el cruce manual por
  // motivo todavía, no es que falte el dato agregado.
  notaTabla2: 'Ene-oct: Bienvenidas CP vía asesor (sin Autogestión, que tiene su propia slide), 100 % del PBI de Isaac (247.471 rec / 177.461 rech / 70.010 aptos) y ventas alineadas al acumulado oficial (10.977). Noviembre: PBI nuevo, ya fusiona asesor+Autogestión (146.529 rec / 139.282 rech / 7.247 aptos), sin desglose de motivos todavía.',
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
    { mes: 'Octubre', recibidos: 59348, rechazados: 55248, pctRechazo: '93,1', aptos: 4100, contactab: '69,3', ventas: 528, conversion: '18,6', pctVentaRec: '0,9', tipificado: true },
    { mes: 'Noviembre', recibidos: 146529, rechazados: 139282, pctRechazo: '95,1', aptos: 7247, contactab: '76,6', ventas: 655, conversion: '11,8', pctVentaRec: '0,4', tipificado: false }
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
    "**Líder en contactabilidad del canal (78,4 % Ene-Nov)**, con una conversión sostenida del **19,2 %** — noviembre ya llega con el nuevo PBI que fusiona asesor+Autogestión en la misma base.",
    "**Motor de ventas del canal:** **11.632 pólizas** acumuladas Ene-Nov (655 ventas en noviembre, sin desglose de motivos de rechazo todavía para ese mes)."
  ]
};

const DETALLE_STOCK = {
  highlights: [
    { label: 'VOLUMEN DE REGISTROS', val: '525.418', sub: 'Base de mayor dimensionamiento (Ene-Nov)' },
    { label: 'VENTAS CONSOLIDADAS', val: '5.573', sub: 'Acumulado oficial atribuido por contrato (Ene-Nov)' },
    { label: 'CONVERSIÓN PROMEDIO', val: '5,1 %', sub: 'Sobre contacto (2,6 % en noviembre)' }
  ],
  notaTabla2: 'Motivos 100 % reales por mes (PBI Resumen Depuración) hasta octubre. En julio no ingresó base nueva (las 556 ventas provienen del arrastre de la base cargada a cierre de junio). Noviembre: PBI nuevo (ver DATA_OP_NOV), sin desglose de motivos todavía.',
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
    { mes: 'Octubre', recibidos: 4762, rechazados: 2315, pctRechazo: '48,6', aptos: 2447, contactab: '71,0', ventas: 277, conversion: '15,9', pctVentaRec: '5,8', tipificado: true },
    { mes: 'Noviembre', recibidos: 33129, rechazados: 12284, pctRechazo: '37,1', aptos: 20845, contactab: '41,9', ventas: 230, conversion: '2,6', pctVentaRec: '0,7', tipificado: false }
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
    "**Base de mayor volumen del canal** (525.418 registros Ene-Nov), con **5.573 ventas** acumuladas oficiales — en julio no ingresó base nueva pero se cerraron 556 ventas de arrastre del lote de junio.",
    "**Octubre alcanzó el récord de contactabilidad (71,0 %)** y **15,9 % de conversión** sobre contacto (277 ventas); noviembre trajo la base más grande del año (33.129 registros) con 230 ventas."
  ]
};

const DETALLE_VOLUNTARIOS = {
  highlights: [
    { label: 'INSUMO APTO TOTAL', val: '156.861', sub: 'Base masiva para gestión del marcador (Ene-Nov)' },
    { label: 'EFECTIVIDAD EN OCTUBRE', val: '10,7 %', sub: 'Récord anual de conversión sobre contacto (314 ventas)' },
    { label: 'VENTAS CONSEGUIDAS', val: '1.609', sub: 'Acumulado oficial atribuido por contrato (Ene-Nov)' }
  ],
  notaTabla2: 'Motivos 100 % reales por mes (PBI Resumen Depuración) hasta octubre. En julio no ingresó base nueva (las 165 ventas provienen del arrastre del lote de junio). Noviembre: PBI nuevo (ver DATA_OP_NOV), sin desglose de motivos todavía.',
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
    { mes: 'Octubre', recibidos: 6038, rechazados: 1480, pctRechazo: '24,5', aptos: 4558, contactab: '64,2', ventas: 314, conversion: '10,7', pctVentaRec: '5,2', tipificado: true },
    { mes: 'Noviembre', recibidos: 16301, rechazados: 9203, pctRechazo: '56,5', aptos: 7098, contactab: '75,1', ventas: 117, conversion: '2,2', pctVentaRec: '0,7', tipificado: false }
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
    "**1.609 pólizas acumuladas oficiales (Ene-Nov):** septiembre y octubre aportaron 541 ventas con bases más depuradas; noviembre sumó 117 más sobre una base de 16.301 registros."
  ]
};

const DETALLE_SATISFECHOS = {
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

const DETALLE_MICROSEGURO = {
  highlights: [
    { label: 'CONTACTABILIDAD PROMEDIO', val: '80,4 %', sub: 'Excelente respuesta de llamada y atención (Ene-Nov)' },
    { label: 'CONVERSIÓN PROMEDIO', val: '20,8 %', sub: 'Alta tasa de efectividad comercial en portafolio (Ene-Nov)' },
    { label: 'VENTAS CONSOLIDADAS', val: '2.699', sub: 'Acumulado Ene-Nov (noviembre ya con recibidos/contactab del PBI nuevo, ver DATA_OP_NOV)' }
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
    // Noviembre (2026-12-23): a diferencia de ene-sep (donde "ventas" mezcla Microseguro +
    // contingencia sin base propia) y de oct (0 tráfico en PBI, ventas 13 de contingencia
    // pura), noviembre SÍ tuvo tráfico en el PBI nuevo bajo "MICROSEGURO ACTIVO" — recibidos/
    // aptos/contactab/ventas de esta fila son ese tráfico tal cual (298 ventas), sin el ajuste
    // de contingencia que sí se le hizo a meses anteriores. Pendiente reconciliar contra BASE
    // ACUMULADA cuando se trabaje a fondo el resto de campañas de noviembre.
    { mes: 'Noviembre', recibidos: 2669, rechazados: 0, pctRechazo: '0,0', aptos: 2669, contactab: '85,1', ventas: 298, conversion: '13,1', pctVentaRec: '11,2' },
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
    "**Campaña más rentable del portafolio (Base Contingencia)**: sin descarte (100 % apta) y con **20,8 % de conversión** sobre contacto.",
    "**2.699 ventas acumuladas Ene-Nov** (2.401 Ene-Oct + 298 en noviembre, ya con tráfico propio en el PBI nuevo)."
  ]
};

const DETALLE_CANCELACIONES = {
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
const DETALLE_RUEDASBS = {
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

const DETALLE_BILLETERA = {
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
