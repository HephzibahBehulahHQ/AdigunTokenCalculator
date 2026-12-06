import {field} from "./calculator-fields.js";
import {reynoldsNumber, darcyWeisbachHeadLoss, hydrostaticPressure, circularPipeFlow} from "./hydraulics.js";
const positive = (key, label) => field(key,label,Number.MIN_VALUE,1e12,false);
const nonNegative = (key, label) => field(key,label,0,1e12,false);
export const hydraulicsExpansion = {
  "hydraulics-reynolds": {
    category: "Garden & Water",
    title: "Reynolds number|Reynolds-Zahl|Nọ́mbà Reynolds|Reynolds number",
    description: "Re = ρvD/μ. Enter SI density, speed, diameter and dynamic viscosity. Dimensionless result; no automatic flow-regime boundary.|Re = ρvD/μ. SI-Werte für Dichte, Geschwindigkeit, Durchmesser und dynamische Viskosität. Dimensionslos; keine automatische Strömungsgrenze.|Re = ρvD/μ. Lo ìwọ̀n SI fún ìwúwo-fún-iwọ̀n, ìyára, díámítà àti viscosity. Èsì kò ní ìwọ̀n; a kò yan ààlà irú ìṣàn fún ọ.|Re = ρvD/μ. Enter density, speed, diameter and dynamic viscosity for SI units. Result no get unit; e no choose flow-regime boundary.",
    fields: [
      positive("fluidDensityKgM3","Fluid density (kg/m³)|Fluiddichte (kg/m³)|Ìwúwo-fún-iwọ̀n omi (kg/m³)|Fluid density (kg/m³)"),
      nonNegative("fluidSpeedMS","Speed magnitude (m/s)|Geschwindigkeitsbetrag (m/s)|Ìwọ̀n ìyára (m/s)|Speed magnitude (m/s)"),
      positive("characteristicDiameterM","Characteristic diameter (m)|Charakteristischer Durchmesser (m)|Díámítà àpẹẹrẹ (m)|Characteristic diameter (m)"),
      positive("dynamicViscosityPaS","Dynamic viscosity (Pa·s)|Dynamische Viskosität (Pa·s)|Dynamic viscosity (Pa·s)|Dynamic viscosity (Pa·s)"),
    ],
    outputs: ["Reynolds number (dimensionless)|Reynolds-Zahl (dimensionslos)|Nọ́mbà Reynolds (kò ní ìwọ̀n)|Reynolds number (no unit)"],
    calculate: (densityKgM3,speedMS,diameterM,dynamicViscosityPaS) => [reynoldsNumber({densityKgM3,speedMS,diameterM,dynamicViscosityPaS})],
  },
  "hydraulics-darcy-head-loss": {
    category: "Garden & Water",
    title: "Darcy–Weisbach head loss|Darcy-Weisbach-Verlusthöhe|Ìpadánù gíga Darcy–Weisbach|Darcy–Weisbach head loss",
    description: "hf = f(L/D)v²/(2g), g = 9.80665 m/s². Steady incompressible pipe flow. Enter Darcy friction factor, not Fanning. No factor estimation or fittings/minor losses.|hf = f(L/D)v²/(2g), g = 9,80665 m/s². Stationäre inkompressible Rohrströmung. Darcy-Reibungsbeiwert, nicht Fanning. Keine Beiwertschätzung oder Einzelverluste.|hf = f(L/D)v²/(2g), g = 9.80665 m/s². Ìṣàn tó dúró ṣinṣin nínú paipu. Lo Darcy friction factor, kì í ṣe Fanning. Kò ṣírò factor tàbí ìpadánù fittings.|hf = f(L/D)v²/(2g), g = 9.80665 m/s². Steady incompressible pipe flow. Use Darcy factor, no be Fanning. E no estimate factor or fittings/minor loss.",
    fields: [
      nonNegative("darcyFrictionFactor","Darcy friction factor (dimensionless)|Darcy-Reibungsbeiwert (dimensionslos)|Darcy friction factor (kò ní ìwọ̀n)|Darcy friction factor (no unit)"),
      nonNegative("pipeLengthM","Pipe length (m)|Rohrlänge (m)|Gígùn paipu (m)|Pipe length (m)"),
      positive("pipeDiameterM","Pipe diameter (m)|Rohrdurchmesser (m)|Díámítà paipu (m)|Pipe diameter (m)"),
      nonNegative("fluidSpeedMS","Speed magnitude (m/s)|Geschwindigkeitsbetrag (m/s)|Ìwọ̀n ìyára (m/s)|Speed magnitude (m/s)"),
    ],
    outputs: ["Friction head loss (m)|Reibungsverlusthöhe (m)|Ìpadánù gíga ìjà (m)|Friction head loss (m)"],
    calculate: (frictionFactorDarcy,lengthM,diameterM,speedMS) => [darcyWeisbachHeadLoss({frictionFactorDarcy,lengthM,diameterM,speedMS})],
  },
  "hydraulics-static-pressure": {
    category: "Garden & Water",
    title: "Hydrostatic gauge pressure|Hydrostatischer Überdruck|Títẹ̀ omi tó dúró|Hydrostatic gauge pressure",
    description: "p = ρgh, g = 9.80665 m/s². Uniform-density fluid at rest; pressure above the surface pressure, not absolute pressure. Example: 1000 kg/m³ at 10 m gives 98066.5 Pa.|p = ρgh, g = 9,80665 m/s². Ruhendes Fluid mit konstanter Dichte; Druck über dem Oberflächendruck, kein Absolutdruck. Beispiel: 1000 kg/m³ bei 10 m ergeben 98066,5 Pa.|p = ρgh, g = 9.80665 m/s². Omi dúró, density kò yí padà; títẹ̀ ju ti ojú omi lọ, kì í ṣe absolute pressure. Àpẹẹrẹ: 1000 kg/m³ ní 10 m fún 98066.5 Pa.|p = ρgh, g = 9.80665 m/s². Fluid dey rest with constant density; pressure above surface pressure, no be absolute pressure. Example: 1000 kg/m³ at 10 m gives 98066.5 Pa.",
    fields: [positive("staticDensityKgM3","Fluid density (kg/m³)|Fluiddichte (kg/m³)|Density omi (kg/m³)|Fluid density (kg/m³)"),nonNegative("staticDepthM","Depth below surface (m)|Tiefe unter der Oberfläche (m)|Ìjìnlẹ̀ lábẹ́ ojú omi (m)|Depth below surface (m)")],
    outputs: ["Gauge pressure (Pa)|Überdruck (Pa)|Títẹ̀ ju ti ojú omi lọ (Pa)|Gauge pressure (Pa)"],
    calculate: (densityKgM3,depthM) => [hydrostaticPressure({densityKgM3,depthM})],
  },
  "hydraulics-pipe-flow": {
    category: "Garden & Water",
    title: "Circular pipe mean velocity|Mittlere Geschwindigkeit im Rundrohr|Ìyára àárín ìṣàn paipu yíká|Circular pipe mean velocity",
    description: "A = πD²/4; v = Q/A. Full circular pipe, internal diameter in metres, flow in m³/s. Mean velocity only; no pressure-loss or pipe-sizing approval. Example: Q = 0.01 and D = 0.1 gives 1.27324 m/s.|A = πD²/4; v = Q/A. Voll gefülltes Rundrohr, Innendurchmesser in m, Durchfluss in m³/s. Nur mittlere Geschwindigkeit; keine Druckverlustberechnung oder Auslegungsfreigabe. Beispiel: Q = 0,01 und D = 0,1 ergeben 1,27324 m/s.|A = πD²/4; v = Q/A. Paipu yíká tí ó kún, díámítà inú ní m, ìṣàn ní m³/s. Ìyára àárín nìkan; kò ṣírò ìpadánù títẹ̀ tàbí fọwọ́ sí paipu. Àpẹẹrẹ: Q = 0.01 àti D = 0.1 fún 1.27324 m/s.|A = πD²/4; v = Q/A. Full round pipe, inside diameter in m, flow in m³/s. Mean speed only; e no calculate pressure loss or approve pipe size. Example: Q = 0.01 and D = 0.1 gives 1.27324 m/s.",
    fields: [nonNegative("pipeFlowM3S","Volumetric flow (m³/s)|Volumenstrom (m³/s)|Ìṣàn ìwọ̀n (m³/s)|Volumetric flow (m³/s)"),positive("flowPipeDiameterM","Internal diameter (m)|Innendurchmesser (m)|Díámítà inú (m)|Internal diameter (m)")],
    outputs: ["Cross-sectional area (m²)|Querschnittsfläche (m²)|Agbègbè àgbélébùú (m²)|Cross-sectional area (m²)","Mean velocity (m/s)|Mittlere Geschwindigkeit (m/s)|Ìyára àárín (m/s)|Mean velocity (m/s)"],
    calculate: (flowM3S,diameterM) => {const r=circularPipeFlow({flowM3S,diameterM});return [r.areaM2,r.speedMS]},
  },

};
