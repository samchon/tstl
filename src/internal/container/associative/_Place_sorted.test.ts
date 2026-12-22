import assert from "node:assert/strict";
import { test } from "vitest";

import { SeededRandom } from "../../test/SeededRandom";
import { _Place_sorted } from "./_Place_sorted";

const ascending = (x: number, y: number): number => x - y;

void test("finds the places that a linear scan finds", () => {
  const random: SeededRandom = new SeededRandom(1);
  for (let round: number = 0; round < 300; ++round)
    for (const unique of [true, false]) {
      const create = (count: number): number[] =>
        random.integers(count, 0, 40).sort(ascending);
      const data: number[] = create(random.integer(0, 60));
      const items: number[] = create(random.integer(0, 30));

      let comparisons: number = 0;
      const positions: number[] = _Place_sorted(
        data,
        items,
        unique,
        (x, y) => (++comparisons, x < y),
      );
      assert.deepEqual(
        positions,
        items.map((item, i) =>
          unique && (data.includes(item) || items.indexOf(item) !== i)
            ? -1
            : data.filter((elem) => elem <= item).length,
        ),
      );
      assert.ok(
        comparisons <= items.length * (2 * Math.log2(data.length + 1) + 4),
        `${data.length}, ${items.length}: ${comparisons}`,
      );
    }
});

void test("places evenly spread elements in time linear in their count", () => {
  const length: number = 1_000;
  const data: number[] = Array.from({ length }, (_, i) => 2 * i);
  const items: number[] = data.map((x) => x + 1);
  for (const unique of [true, false]) {
    let comparisons: number = 0;
    assert.deepEqual(
      _Place_sorted(data, items, unique, (x, y) => (++comparisons, x < y)),
      data.map((_, i) => i + 1),
    );
    assert.ok(comparisons <= 4 * length, String(comparisons));
  }
});
