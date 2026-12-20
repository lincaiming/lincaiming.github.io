import { test } from "node:test";
import assert from "node:assert/strict";
import { solve, radii } from "../src/math.ts";
for (const [id, x, y] of [
  ["fov", [8, 6, 4], [90, 73.73979529, 102.68038349]],
  ["lens", [120, 20], [24, 0.2]],
  ["pixels", [500, 2000, 80, 10], [0.25, 20, 40]],
  ["compute", [20, 4, 25, 30], [50, 0.6, 15]],
  ["fisheye", [2, 90], [Math.PI, 2 * Math.SQRT2, 4, 2]],
  ["fisheye", [1, 60], [Math.PI / 3, 1, 2 / Math.sqrt(3), Math.sqrt(3) / 2]],
])
  test(id + " " + x, () => {
    const out = solve(id, x);
    assert.equal(out.length, y.length);
    out.forEach((v, i) => assert.ok(Math.abs(v - y[i]) < 1e-7));
  });
test("axis", () => assert.deepEqual(radii(1, 0), [0, 0, 0, 0]));
for (const [id, x] of [
  ["lens", [10, 10]],
  ["lens", [5, 7]],
  ["compute", [1, 2, 101, 1]],
  ["fov", [0, 1, 2]],
  ["fisheye", [1, 91]],
  ["pixels", [1, NaN, 1, 2]],
  ["compute", [2, Infinity, 1, 2]],
])
  test("reject " + id + x, () => assert.throws(() => solve(id, x), RangeError));
test("FOV in degrees and invariant to sensor scaling", () => {
  const [h, v, d] = solve("fov", [6.4, 4.8, 8]);
  assert.ok(
    Math.abs(h - 43.60281897) < 1e-7 &&
      Math.abs(v - 33.39848847) < 1e-7 &&
      Math.abs(d - 53.13010235) < 1e-7,
  );
  assert.deepEqual(solve("fov", [12.8, 9.6, 16]), [h, v, d]);
});
test("thin lens inverse modes", () => {
  assert.deepEqual(solve("lens", [24, 20], "u"), [120, 0.2]);
  assert.deepEqual(solve("lens", [120, 24], "f"), [20, 0.2]);
  assert.throws(() => solve("lens", [18, 20], "u"), RangeError);
});
test("thin lens reciprocal law and round trip", () => {
  for (const f of [2.8, 8, 35, 50])
    for (const u of [51, 105, 400, 2700]) {
      const [v, m] = solve("lens", [u, f]);
      assert.ok(Math.abs(1 / f - 1 / u - 1 / v) < 1e-12);
      assert.ok(Math.abs(solve("lens", [v, f], "u")[0] - u) < 1e-8);
      assert.ok(Math.abs(solve("lens", [u, v], "f")[0] - f) < 1e-9);
      assert.equal(m, v / u);
    }
});
test("zero and fractional planar lengths", () => {
  assert.deepEqual(solve("pixels", [20, 80, 0, 0]), [0.25, 0, 0]);
  assert.deepEqual(solve("pixels", [3, 8, 2.5, 0.9375]), [0.375, 0.9375, 2.5]);
});
test("effective versus peak capacity", () => {
  assert.deepEqual(solve("compute", [50, 2, 100, 40]), [40, 2, 100]);
  assert.deepEqual(solve("compute", [50, 2, 50, 60]), [20, 3, 150]);
  assert.deepEqual(solve("compute", [50, 2, 12.5, 20]), [5, 1, 50]);
});
test("fisheye optical axis and ordering", () => {
  assert.deepEqual(solve("fisheye", [2, 0]), [0, 0, 0, 0]);
  for (let a = 1; a <= 90; a++) {
    const [ed, es, st, or] = solve("fisheye", [3, a]);
    assert.ok(st > ed && ed > es && es > or);
  }
});
for (const [id, x] of [
  ["lens", [20, 0]],
  ["compute", [50, 2, 0, 60]],
  ["pixels", [1, 0, 2, 3]],
  ["fisheye", [0, 0]],
  ["fisheye", [2, -1]],
  ["fov", [1, 2]],
  ["lens", [1, 2, 3, 4]],
])
  test("invalid " + id + x, () =>
    assert.throws(() => solve(id, x), RangeError),
  );
