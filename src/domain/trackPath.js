function interpolatePath(pts, t) {
  if (!pts?.length) return { x: 0, y: 0, z: 0 };
  const len = pts.length;
  if (len === 1) return { x: pts[0].x, y: pts[0].y, z: pts[0].z };
  const ct = Math.max(0, Math.min(1, t));
  const idx = ct * (len - 1);
  const i1 = Math.floor(idx);
  const i2 = Math.min(i1 + 1, len - 1);
  const f = idx - i1;

  // Catmull-Rom spline with 4 control points
  const i0 = Math.max(i1 - 1, 0);
  const i3 = Math.min(i2 + 1, len - 1);
  const p0 = pts[i0],
    p1 = pts[i1],
    p2 = pts[i2],
    p3 = pts[i3];

  const f2 = f * f;
  const f3 = f2 * f;

  return {
    x:
      0.5 *
      (2 * p1.x +
        (-p0.x + p2.x) * f +
        (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * f2 +
        (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * f3),
    y:
      0.5 *
      (2 * p1.y +
        (-p0.y + p2.y) * f +
        (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * f2 +
        (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * f3),
    z:
      0.5 *
      (2 * p1.z +
        (-p0.z + p2.z) * f +
        (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * f2 +
        (-p0.z + 3 * p1.z - 3 * p2.z + p3.z) * f3),
  };
}

export function normalizeTrackPath(points, flip = false) {
  if (!points?.length) return [];
  let mnX = Infinity,
    mxX = -Infinity,
    mnY = Infinity,
    mxY = -Infinity,
    mnZ = Infinity,
    mxZ = -Infinity;
  for (const p of points) {
    if (p.x < mnX) mnX = p.x;
    if (p.x > mxX) mxX = p.x;
    if (p.y < mnY) mnY = p.y;
    if (p.y > mxY) mxY = p.y;
    if (p.z < mnZ) mnZ = p.z;
    if (p.z > mxZ) mxZ = p.z;
  }
  const sc = Math.max(mxX - mnX, mxY - mnY) || 1;
  const cx = (mnX + mxX) / 2,
    cy = (mnY + mxY) / 2,
    cz = (mnZ + mxZ) / 2;
  const fx = flip ? -1 : 1;
  return points.map((p) => ({
    x: fx * ((p.x - cx) / sc) * 40,
    y: ((p.z - cz) / sc) * 4,
    z: ((p.y - cy) / sc) * 40,
  }));
}

// Resample a path to n evenly-spaced points using Catmull-Rom.
export function getSmoothPathPointCount(isMobile = typeof window !== "undefined" ? window.innerWidth < 768 : false) {
  return isMobile ? 1200 : 2400;
}

export function smoothPath(pts, n = getSmoothPathPointCount()) {
  if (!pts?.length || pts.length < 2) return pts || [];
  const out = new Array(n + 1);
  for (let i = 0; i <= n; i++) out[i] = interpolatePath(pts, i / n);
  return out;
}
