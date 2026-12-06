import {field} from "./calculator-fields.js";
import {reynoldsNumber, darcyWeisbachHeadLoss} from "./hydraulics.js";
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
    description: "hf = f(L/D)v²/(2g), g = 9.80665 m/s². Steady incompressible pipe flow. Enter Darcy friction factor, not Fanning. No factor estimation, fittings/minor losses or design certification.|hf = f(L/D)v²/(2g), g = 9,80665 m/s². Stationäre inkompressible Rohrströmung. Darcy-Reibungsbeiwert, nicht Fanning. Keine Beiwertschätzung, Einzelverluste oder Auslegungsfreigabe.|hf = f(L/D)v²/(2g), g = 9.80665 m/s². Ìṣàn tó dúró ṣinṣin nínú paipu. Lo Darcy friction factor, kì í ṣe Fanning. Kò ṣírò factor, ìpadánù fittings tàbí ìfọwọ́sí iṣẹ́.|hf = f(L/D)v²/(2g), g = 9.80665 m/s². Steady incompressible pipe flow. Use Darcy factor, no be Fanning. E no estimate factor, fittings/minor loss or certify design.",
    fields: [
      nonNegative("darcyFrictionFactor","Darcy friction factor (dimensionless)|Darcy-Reibungsbeiwert (dimensionslos)|Darcy friction factor (kò ní ìwọ̀n)|Darcy friction factor (no unit)"),
      nonNegative("pipeLengthM","Pipe length (m)|Rohrlänge (m)|Gígùn paipu (m)|Pipe length (m)"),
      positive("pipeDiameterM","Pipe diameter (m)|Rohrdurchmesser (m)|Díámítà paipu (m)|Pipe diameter (m)"),
      nonNegative("fluidSpeedMS","Speed magnitude (m/s)|Geschwindigkeitsbetrag (m/s)|Ìwọ̀n ìyára (m/s)|Speed magnitude (m/s)"),
    ],
    outputs: ["Friction head loss (m)|Reibungsverlusthöhe (m)|Ìpadánù gíga ìjà (m)|Friction head loss (m)"],
    calculate: (frictionFactorDarcy,lengthM,diameterM,speedMS) => [darcyWeisbachHeadLoss({frictionFactorDarcy,lengthM,diameterM,speedMS})],
  },
};
