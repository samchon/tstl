import assert from "node:assert/strict";
import { test } from "vitest";

import { truthy } from "../internal/test/truthy";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/prev_permutation";
import { prev_permutation } from "./prev_permutation";

void test("steps through permutations in reverse lexicographic order", () => {
  const values: number[] = [3, 2, 1];
  const seen: string[] = [values.join("")];
  while (prev_permutation(begin(values), end(values)))
    seen.push(values.join(""));
  assert.deepEqual(seen, ["321", "312", "231", "213", "132", "123"]);
  assert.deepEqual(values, [3, 2, 1]);
  assert.equal(ranges.prev_permutation([]), false);
  assert.equal(ranges.prev_permutation([7]), false);
  const ascending: number[] = [2, 1];
  assert.equal(
    ranges.prev_permutation(ascending, (x: number, y: number) => x > y),
    false,
  );
  assert.deepEqual(ascending, [1, 2]);
});

void test("reads only a comparator result of true as preceding", () => {
  const values: number[] = [3, 2, 1];
  assert.equal(
    prev_permutation(
      begin(values),
      end(values),
      truthy((x: number, y: number) => (x < y ? 1 : 0)),
    ),
    false,
  );
  assert.deepEqual(values, [1, 2, 3]);

  // THE SWAP TARGET IS THE LAST ELEMENT WHOSE RESULT IS NOT false
  const mixed: number[] = [2, 1, 3];
  assert.equal(
    prev_permutation(
      begin(mixed),
      end(mixed),
      truthy((x: number, y: number) => (x < y ? true : 0)),
    ),
    true,
  );
  assert.deepEqual(mixed, [3, 2, 1]);
});
