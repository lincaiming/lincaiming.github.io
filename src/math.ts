export const ids = ["fov", "lens", "pixels", "compute", "fisheye"];
export function radii(f: number, degrees: number) {
  const t = (degrees * Math.PI) / 180;
  return [
    f * t,
    2 * f * Math.sin(t / 2),
    2 * f * Math.tan(t / 2),
    f * Math.sin(t),
  ];
}
export function solve(id: string, x: number[]) {
  const [a, b, c, d] = x;
  if (
    x.length !== [3, 4, 4, 4, 2][ids.indexOf(id)] ||
    !x.every((v) => v > 0 && Number.isFinite(v))
  )
    throw RangeError();
  let y: number[];
  switch (id) {
    case "fov":
      y = [a, b, Math.hypot(a, b)].map(
        (s) => (360 / Math.PI) * Math.atan(s / (2 * c)),
      );
      break;
    case "lens":
      if (a <= b || c <= d) throw RangeError();
      y = [
        (a * b) / (a - b),
        (c * d) / (c - d),
        (a * c) / (a + c),
        b / (a - b),
      ];
      break;
    case "pixels":
      y = [a / b, (c * a) / b, (d * b) / a];
      break;
    case "compute":
      if (c > 100) throw RangeError();
      y = [(1000 * b * (c / 100)) / a, (a * d) / 1000, (a * d) / (10 * b)];
      break;
    case "fisheye":
      if (b > 90) throw RangeError();
      y = radii(a, b);
      break;
    default:
      throw RangeError();
  }
  if (!y.every((v) => Number.isFinite(v) && v > 0)) throw RangeError();
  return y;
}
