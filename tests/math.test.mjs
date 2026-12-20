import { test } from "node:test";
import assert from "node:assert/strict";
import { solve, radii } from "../src/math.ts";
for (const [id, x, y] of [
  ["fov", [8, 6, 4], [90, 73.73979529, 102.68038349]],
  ["lens", [120, 20, 24, 20], [24, 120, 20, 0.2]],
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
  ["lens", [10, 10, 24, 20]],
  ["lens", [120, 20, 5, 7]],
  ["compute", [1, 2, 101, 1]],
  ["fov", [0, 1, 2]],
  ["fisheye", [1, 91]],
  ["pixels", [1, NaN, 1, 2]],
  ["compute", [2, Infinity, 1, 2]],
])
  test("reject " + id + x, () => assert.throws(() => solve(id, x), RangeError));
