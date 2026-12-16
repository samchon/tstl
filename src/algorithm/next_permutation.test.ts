import assert from "node:assert/strict";
import { test } from "vitest";

import { truthy } from "../internal/test/truthy";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/next_permutation";
import { next_permutation } from "./next_permutation";

void test("steps through permutations in lexicographic order", () => {
  const values: number[] = [1, 2, 3];
  const seen: string[] = [values.join("")];
  while (next_permutation(begin(values), end(values)))
    seen.push(values.join(""));
  assert.deepEqual(seen, ["123", "132", "213", "231", "312", "321"]);
  assert.deepEqual(values, [1, 2, 3]);

  const repeated: number[] = [1, 1, 2];
  let count: number = 1;
  while (ranges.next_permutation(repeated)) ++count;
  assert.equal(count, 3);
  assert.equal(ranges.next_permutation([]), false);
  assert.equal(ranges.next_permutation([7]), false);
  const descending: number[] = [1, 2];
  assert.equal(
    ranges.next_permutation(descending, (x: number, y: number) => x > y),
    false,
  );
  assert.deepEqual(descending, [2, 1]);
});

void test("reads only a comparator result of true as preceding", () => {
  const values: number[] = [1, 2, 3];
  assert.equal(
    next_permutation(
      begin(values),
      end(values),
      truthy((x: number, y: number) => (x < y ? 1 : 0)),
    ),
    false,
  );
  assert.deepEqual(values, [3, 2, 1]);

  // THE SWAP TARGET IS THE LAST ELEMENT WHOSE RESULT IS NOT false
  const mixed: number[] = [2, 3, 1];
  assert.equal(
    next_permutation(
      begin(mixed),
      end(mixed),
      truthy((x: number, y: number) => (x < y ? true : 0)),
    ),
    true,
  );
  assert.deepEqual(mixed, [1, 2, 3]);
});
