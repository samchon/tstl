import assert from "node:assert/strict";
import { test } from "vitest";

import { greater } from "../functional/greater";
import { SeededRandom } from "../internal/test/SeededRandom";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/make_heap";
import { make_heap } from "./make_heap";

void test("arranges any input into a max-heap", () => {
  const random: SeededRandom = new SeededRandom(1);
  for (let length: number = 0; length <= 40; ++length) {
    const values: number[] = random.integers(length, 0, 9);
    const sorted: number[] = values.slice().sort((x, y) => x - y);
    make_heap(begin(values), end(values));
    for (let i: number = 1; i < values.length; ++i)
      assert.ok(values[(i - 1) >> 1] >= values[i], String(values));
    assert.deepEqual(values.slice().sort((x, y) => x - y), sorted);
  }
  const min_heap: number[] = [3, 1, 2];
  ranges.make_heap(min_heap, greater);
  assert.equal(min_heap[0], 1);
});
