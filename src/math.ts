export const ids = ["fov", "lens", "pixels", "compute", "fisheye"];
export type LensTarget = "v" | "u" | "f";

export function radii(f: number, degrees: number) {
  if (!(f > 0 && Number.isFinite(f) && degrees >= 0 && degrees <= 90))
    throw RangeError();
  const t = degrees * (Math.PI / 180);
  return [
    f * t,
    f * (2 * Math.sin(t / 2)),
    f * (2 * Math.tan(t / 2)),
    f * Math.sin(t),
  ];
}

// Real conjugates. For a distance solve, pass the other distance first and f second.
function thinLens([a, b]: number[], target: LensTarget) {
  if (target === "f")
    return [Math.min(a, b) / (1 + Math.min(a, b) / Math.max(a, b)), b / a];
  if (!["u", "v"].includes(target) || a <= b) throw RangeError();
  const distance = b * (a / (a - b));
  return [distance, target === "v" ? distance / a : a / distance];
}

export function solve(id: string, x: number[], target: LensTarget = "v") {
  const lengths: Record<string, number> = {
    fov: 3,
    lens: 2,
    pixels: 4,
    compute: 4,
    fisheye: 2,
  };
  if (
    x.length !== lengths[id] ||
    !Array.from(x).every(
      (v, i) =>
        Number.isFinite(v) &&
        (v > 0 ||
          (v === 0 &&
            ((id === "fisheye" && i === 1) || (id === "pixels" && i >= 2)))),
    )
  )
    throw RangeError();
  let values: number[];
  switch (id) {
    case "fov": {
      const [width, height, f] = x;
      values = [width, height, Math.hypot(width, height)].map(
        (s) => (360 / Math.PI) * Math.atan2(s / 2, f),
      );
      break;
    }
    case "lens":
      values = thinLens(x, target);
      break;
    case "pixels": {
      const [length, count, pixels, mm] = x;
      const scale = length / count;
      values = [scale, pixels * scale, mm / scale];
      break;
    }
    case "compute": {
      const [gop, peak, percent, fps] = x;
      if (percent > 100) throw RangeError();
      const required = (gop * fps) / 1000;
      values = [
        (peak * (percent / 100) * 1000) / gop,
        required,
        100 * (required / peak),
      ];
      break;
    }
    case "fisheye":
      values = radii(x[0], x[1]);
      break;
    default:
      throw RangeError();
  }
  if (
    !values.every(
      (v, i) =>
        Number.isFinite(v) &&
        (v > 0 ||
          (v === 0 &&
            ((id === "pixels" && x[i + 1] === 0 && i > 0) ||
              (id === "fisheye" && x[1] === 0)))),
    )
  )
    throw RangeError();
  return values;
}
