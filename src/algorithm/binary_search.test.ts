import assert from "node:assert/strict";
import { test } from "vitest";

import { ForwardProbe } from "../internal/test/ForwardProbe";
import { SeededRandom } from "../internal/test/SeededRandom";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/binary_search";
import { binary_search } from "./binary_search";

void test("reports whether an equivalent element exists", () => {
  const values: number[] = [1, 3, 5];
  assert.equal(binary_search(begin(values), end(values), 3), true);
  assert.equal(binary_search(begin(values), end(values), 4), false);
  assert.equal(binary_search(begin(values), end(values), 9), false);
  assert.equal(
    ranges.binary_search([5, 3, 1], 1, (x: number, y: number) => x > y),
    true,
  );
});

void test("matches a linear scan of every length and key", () => {
  const random: SeededRandom = new SeededRandom(1);
  for (let length: number = 0; length <= 40; ++length) {
    const values: number[] = random
      .integers(length, 0, 9)
      .sort((x, y) => x - y);
    for (let key: number = -1; key <= 10; ++key) {
      let comparisons: number = 0;
      assert.equal(
        binary_search(
          new ForwardProbe(values, 0),
          new ForwardProbe(values, length),
          key,
          (x, y) => (++comparisons, x < y),
        ),
        values.includes(key),
      );
      assert.ok(comparisons <= Math.ceil(Math.log2(length + 1)) + 1);
    }
  }
});
