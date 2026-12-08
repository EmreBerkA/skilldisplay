// The run, as a small pure module: every number the figure shows comes from here.
// Units in the drawing: 1 world unit = 5 mm.

export const MM = 0.2; // world units per mm

// Lavender steam distillation, 30 L copper alembic, 6 kg fresh flowering tops.
export const CHARGE_KG = 6;
export const YIELD = 0.009; // 0.9 % of fresh weight as essential oil (Lavandula angustifolia, 0.5–1.5 %)
export const OIL_DENSITY = 0.885; // g/ml at 20 °C
export const OIL_TOTAL_ML = (CHARGE_KG * 1000 * YIELD) / OIL_DENSITY; // 61.0 ml if the run went on for ever
export const HEAT_UP_MIN = 18; // cold water to the first drop at the spout
export const OIL_TAU_MIN = 20; // most oil comes over early: exponential with this time constant
export const FLOW_ML_MIN = 45; // distillate flow once running
export const RUN_END_MIN = 80;

// Florentine flask: a 12 cm body under a 3 cm graduated neck where the oil gathers.
export const NECK_R_CM = 1.5;
export const NECK_AREA_CM2 = Math.PI * NECK_R_CM * NECK_R_CM; // 7.07 cm²
export const ARM_CM = 30; // top of the side arm's bend above the flask floor
export const FLASK = { bodyTop: 36, neckFrom: 42, neckTo: 66 }; // world units above the flask floor

// Hydrosol jar: 15 cm across.
export const JAR_R_CM = 7.5;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function boilerC(min) {
  // water from 14 °C to the boil, steam at the still head from 100 °C
  const share = clamp(min / HEAT_UP_MIN, 0, 1);
  const eased = 1 - Math.pow(1 - share, 1.6);
  return 14 + 86 * eased;
}

export function oilMl(min) {
  const t = Math.max(0, min - HEAT_UP_MIN);
  return OIL_TOTAL_ML * (1 - Math.exp(-t / OIL_TAU_MIN));
}

export function distillateMl(min) {
  return Math.max(0, min - HEAT_UP_MIN) * FLOW_ML_MIN;
}

// Hydrostatics of the separator. The side arm is open at the top, so the
// pressure on the flask floor is the same through the arm and through the flask:
//   ρw · arm = ρw · interface + ρo · oil
// The oil column therefore grows downward: the interface drops by 0.885 of its
// thickness while the top only rises by 0.115.
export function separator(min) {
  const ml = oilMl(min);
  const oilCm = ml / NECK_AREA_CM2;
  const interfaceCm = ARM_CM - OIL_DENSITY * oilCm;
  const topCm = interfaceCm + oilCm;
  return { ml, oilCm, interfaceCm, topCm, interface: interfaceCm * 10 * MM, top: topCm * 10 * MM };
}

export function jarLevelCm(min) {
  return distillateMl(min) / (Math.PI * JAR_R_CM * JAR_R_CM);
}

export function coolantC(min) {
  // cooling water leaving the worm tub: 14 °C, warming once steam arrives
  const t = Math.max(0, min - HEAT_UP_MIN + 3);
  return 14 + 22 * (1 - Math.exp(-t / 9));
}

export const MODEL = { MM, OIL_DENSITY, OIL_TOTAL_ML, HEAT_UP_MIN, OIL_TAU_MIN, FLOW_ML_MIN, RUN_END_MIN, NECK_AREA_CM2, ARM_CM, FLASK, JAR_R_CM, CHARGE_KG, YIELD };
