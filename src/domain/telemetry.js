export function telemetryAtFraction(tel, t) {
  if (!tel?.length) return { speed: 0, throttle: 0, brake: 0, rpm: 0, gear: 0, drs: 0, n_gear: 0 };
  const len = tel.length;
  const idx = Math.max(0, Math.min(1, t)) * (len - 1);
  const i0 = Math.floor(idx);
  const i1 = Math.min(i0 + 1, len - 1);
  const f = idx - i0;
  const a = tel[i0],
    b = tel[i1];
  // Smooth interpolation for telemetry values too
  return {
    speed: a.speed + (b.speed - a.speed) * f,
    throttle: a.throttle + (b.throttle - a.throttle) * f,
    brake: f > 0.5 ? b.brake : a.brake, // brake is binary, use nearest
    rpm: a.rpm + ((b.rpm || 0) - (a.rpm || 0)) * f,
    gear: f > 0.5 ? b.gear || b.n_gear || 0 : a.gear || a.n_gear || 0,
    drs: f > 0.5 ? b.drs || 0 : a.drs || 0,
    n_gear: f > 0.5 ? b.n_gear || b.gear || 0 : a.n_gear || a.gear || 0,
  };
}
