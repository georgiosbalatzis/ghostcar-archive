import { memo, useMemo } from "react";
import { fractionAtTime } from "../../domain/timing.js";
import { normalizeTrackPath } from "../../domain/trackPath.js";
import { rankByY } from "../../scene/stacking.js";

const VIEW_WIDTH = 1000;

function lerpPoint(points, t) {
  if (!points.length) return { x: 0, y: 0 };
  const idx = Math.max(0, Math.min(1, t)) * (points.length - 1);
  const i0 = Math.floor(idx);
  const i1 = Math.min(i0 + 1, points.length - 1);
  const f = idx - i0;
  return { x: points[i0].x + (points[i1].x - points[i0].x) * f, y: points[i0].y + (points[i1].y - points[i0].y) * f };
}

function toPath(points, close) {
  if (!points.length) return "";
  return `M${points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join("L")}${close ? "Z" : ""}`;
}

// 2D replay at the shared clock `time` (seconds). The SVG carries only geometry (strokes stay 1:1 via non-scaling-stroke);
// cars and labels are HTML positioned in percentages, so they stay crisp at any size.
function TrackMap({ trackPath, drivers, time, flip, dominance = [], showCars = true }) {
  const geometry = useMemo(() => {
    if (!trackPath?.length) return null;
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (const p of trackPath) {
      minX = Math.min(minX, p.x);
      maxX = Math.max(maxX, p.x);
      minZ = Math.min(minZ, p.z);
      maxZ = Math.max(maxZ, p.z);
    }
    const scale = VIEW_WIDTH / (maxX - minX || 1);
    const height = (maxZ - minZ || 1) * scale;
    const pad = VIEW_WIDTH * 0.04;
    const project = (p) => ({ x: (p.x - minX) * scale, y: (p.z - minZ) * scale });
    const track = trackPath.map(project);
    const [a, b] = track;
    const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const nx = (-(b.y - a.y) / length) * 18;
    const ny = ((b.x - a.x) / length) * 18;
    return {
      viewBox: `${-pad} ${-pad} ${VIEW_WIDTH + pad * 2} ${height + pad * 2}`,
      box: { pad, width: VIEW_WIDTH + pad * 2, height: height + pad * 2 },
      track,
      trackD: toPath(track, true),
      startD: `M${a.x - nx},${a.y - ny}L${a.x + nx},${a.y + ny}`,
      paths: drivers.map((driver) =>
        (driver.path?.length >= 2 ? normalizeTrackPath(driver.path, flip) : trackPath).map(project)
      ),
    };
  }, [trackPath, drivers, flip]);

  // Who is faster where: each segment is a slice of the track polyline in its driver's colour.
  const segments = useMemo(() => {
    if (!geometry || !dominance.length) return [];
    const last = geometry.track.length - 1;
    return dominance.map((segment) => ({
      key: `${segment.slot}-${segment.from}`,
      color: drivers.find((driver) => driver.slot === segment.slot)?.color,
      d: toPath(geometry.track.slice(Math.floor(segment.from * last), Math.ceil(segment.to * last) + 1), false),
    }));
  }, [dominance, drivers, geometry]);

  if (!geometry) return null;
  const { box } = geometry;
  const cars = (showCars ? drivers : []).map((driver, index) => {
    // Each car by its own timestamps at the shared clock: the faster lap pulls ahead and finishes first.
    const point = lerpPoint(geometry.paths[index], fractionAtTime(driver.pathTimes, time));
    return { driver, x: (point.x + box.pad) / box.width, y: (point.y + box.pad) / box.height };
  });
  // Labels stack in on-screen order, top car's label highest, so bunched cars never cover each other's names.
  const rank = rankByY(cars);

  return (
    <div className="track-map-frame" style={{ "--ratio": box.width / box.height }}>
      <svg
        className="track-map"
        viewBox={geometry.viewBox}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Πίστα και θέσεις οδηγών"
      >
        <path className="track-map__edge" d={geometry.trackD} vectorEffect="non-scaling-stroke" />
        <path className="track-map__road" d={geometry.trackD} vectorEffect="non-scaling-stroke" />
        {segments.map((segment) => (
          <path
            key={segment.key}
            className="track-map__dominance"
            style={{ "--c": segment.color }}
            d={segment.d}
            vectorEffect="non-scaling-stroke"
          />
        ))}
        <path className="track-map__start" d={geometry.startD} vectorEffect="non-scaling-stroke" />
      </svg>
      {cars.map(({ driver, x, y }, index) => (
        <div
          key={driver.slot}
          // Near the right edge the label goes on the left, so it stays inside the stage.
          className={x > 0.7 ? "car car--flip" : "car"}
          data-label={driver.label}
          style={{
            "--c": driver.color,
            "--stack": rank[index] - (cars.length - 1) / 2,
            left: `${x * 100}%`,
            top: `${y * 100}%`,
            zIndex: cars.length - index,
          }}
        >
          <span className="car__dot" />
          <span className="car__label">{driver.label}</span>
        </div>
      ))}
    </div>
  );
}

export default memo(TrackMap);
