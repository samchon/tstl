import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/is_permutation";
import { is_permutation } from "./is_permutation";

void test("matches equal multisets regardless of order", () => {
  const x: number[] = [1, 2, 2, 3];
  const y: number[] = [2, 3, 1, 2];
  assert.equal(is_permutation(begin(x), end(x), begin(y)), true);
  const z: number[] = [2, 3, 1, 1];
  assert.equal(is_permutation(begin(x), end(x), begin(z)), false);
  const w: number[] = [1, 2, 3, 4];
  assert.equal(is_permutation(begin(x), end(x), begin(w)), false);
  const extended: number[] = [1, 2, 2, 3, 9];
  assert.equal(is_permutation(begin(x), end(x), begin(extended)), true);
  assert.equal(ranges.is_permutation(x, [3, 2, 2, 1]), true);
  assert.equal(ranges.is_permutation(x, [1, 2, 3]), false);
  assert.equal(
    ranges.is_permutation(
      [1, 5],
      [2, 4],
      (a: number, b: number) => a % 3 === b % 3,
    ),
    true,
  );
  assert.equal(
    ranges.is_permutation(
      [1, 5],
      [1, 4],
      (a: number, b: number) => a % 3 === b % 3,
    ),
    false,
  );
});
