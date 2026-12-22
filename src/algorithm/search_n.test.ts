import assert from "node:assert/strict";
import { test } from "vitest";

import { ForwardProbe } from "../internal/test/ForwardProbe";
import { SeededRandom } from "../internal/test/SeededRandom";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/search_n";
import { search_n } from "./search_n";

void test("returns the start of the first run of n matching elements", () => {
  const values: number[] = [7, 1, 7, 7, 1, 7, 7, 7];
  assert.equal(search_n(begin(values), end(values), 3, 7).index(), 5);
  assert.equal(search_n(begin(values), end(values), 0, 7).index(), 0);
  assert.ok(search_n(begin(values), end(values), 9, 7).equals(end(values)));
  assert.ok(search_n(begin(values), end(values), 4, 7).equals(end(values)));
  assert.equal(
    ranges.search_n(values, 2, 6, (x: number, y: number) => x > y).index(),
    2,
  );
});

void test("matches a check of every start within N comparisons", () => {
  const random: SeededRandom = new SeededRandom(1);
  for (let round: number = 0; round < 1_000; ++round) {
    const values: number[] = random.integers(random.integer(0, 12), 0, 1);
    const count: number = random.integer(-1, 5);

    let expected: number = values.length;
    for (let start: number = values.length - count; start >= 0; --start)
      if (values.slice(start, start + count).every((value) => value === 1))
        expected = start;

    let comparisons: number = 0;
    assert.equal(
      search_n(
        new ForwardProbe(values, 0),
        new ForwardProbe(values, values.length),
        count,
        1,
        (x, y) => (++comparisons, x === y),
      ).position,
      count > 0 ? expected : 0,
      `${String(values)}: ${count}`,
    );
    assert.ok(comparisons <= values.length);
  }
});
