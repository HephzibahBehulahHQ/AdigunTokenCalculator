// Independent SI implementations of standard hydraulic relationships.
// This module has no browser, network, account or Admin-runtime dependency.
const standardGravityMS2 = 9.80665;
function number(value, name, {positive = false} = {}) {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new TypeError(name + ' must be a finite number');
  if (positive ? value <= 0 : value < 0) throw new RangeError(name + (positive ? ' must be positive' : ' must be non-negative'));
  return value;
}
function result(value) {
  if (!Number.isFinite(value)) throw new RangeError('Result exceeds the supported numeric range');
  return value;
}
export function reynoldsNumber({densityKgM3, speedMS, diameterM, dynamicViscosityPaS}) {
  const rho = number(densityKgM3, 'Density', {positive: true});
  const speed = number(speedMS, 'Speed');
  const diameter = number(diameterM, 'Diameter', {positive: true});
  const viscosity = number(dynamicViscosityPaS, 'Dynamic viscosity', {positive: true});
  return speed === 0 ? 0 : result(rho * speed * diameter / viscosity);
}
export function darcyWeisbachHeadLoss({frictionFactorDarcy, lengthM, diameterM, speedMS}) {
  const friction = number(frictionFactorDarcy, 'Darcy friction factor');
  const length = number(lengthM, 'Length');
  const diameter = number(diameterM, 'Diameter', {positive: true});
  const speed = number(speedMS, 'Speed');
  return friction === 0 || length === 0 || speed === 0 ? 0 : result(friction * (length / diameter) * (speed ** 2 / (2 * standardGravityMS2)));
}
export const hydraulicModels = Object.freeze([
  Object.freeze({id: 'hydraulics-reynolds', name: 'Reynolds number', equation: 'Re = rho × speed × diameter / dynamic viscosity', outputUnit: 'dimensionless',
    assumptions: 'Use SI values and a non-negative speed magnitude. Characteristic diameter is in metres; dynamic viscosity is in Pa·s. This calculation does not determine a universal flow-regime boundary.'}),
  Object.freeze({id: 'hydraulics-darcy-head-loss', name: 'Darcy–Weisbach head loss', equation: 'head loss = Darcy friction factor × (length / diameter) × speed² / (2g)', outputUnit: 'm',
    assumptions: 'Steady incompressible pipe-flow model with standard gravity 9.80665 m/s². Input is the Darcy friction factor, not the Fanning factor. Friction-factor selection, fittings/minor losses and pump/system design are outside this calculation.'})
]);

export function hydrostaticPressure({densityKgM3, depthM}) {
  const rho = number(densityKgM3, 'Density', {positive: true});
  const depth = number(depthM, 'Depth');
  return depth === 0 ? 0 : result(rho * standardGravityMS2 * depth);
}
export function circularPipeFlow({flowM3S, diameterM}) {
  const flow = number(flowM3S, 'Volumetric flow');
  const diameter = number(diameterM, 'Internal diameter', {positive: true});
  const areaM2 = result(Math.PI * (diameter / 2) ** 2);
  if (areaM2 === 0) throw new RangeError('Cross-sectional area is below the supported numeric range');
  return {areaM2, speedMS: flow === 0 ? 0 : result(flow / areaM2)};
}
