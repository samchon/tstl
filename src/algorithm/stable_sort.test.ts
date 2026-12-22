import assert from "node:assert/strict";
import { test } from "vitest";

import { Deque } from "../container/Deque";
import { SeededRandom } from "../internal/test/SeededRandom";
import * as ranges from "../ranges/algorithm/stable_sort";
import { stable_sort } from "./stable_sort";

void test("sorts any length stably within N log2(N) comparisons", () => {
  type Item = [key: number, id: number];
  const random: SeededRandom = new SeededRandom(1);
  for (let length: number = 0; length <= 130; ++length)
    for (const keys of [3, 1_000]) {
      const items: Item[] = random
        .integers(length, 0, keys)
        .map((key, id) => [key, id]);
      const expected: Item[] = items
        .slice()
        .sort((x, y) => x[0] - y[0] || x[1] - y[1]);
      let comparisons: number = 0;
      const comp = (x: Item, y: Item): boolean => (++comparisons, x[0] < y[0]);

      ranges.stable_sort(items, comp);
      assert.deepEqual(items, expected);
      assert.ok(
        comparisons <= length * Math.log2(Math.max(1, length)),
        `${comparisons} comparisons of ${length} elements`,
      );

      comparisons = 0;
      ranges.stable_sort(items, comp);
      assert.equal(comparisons, Math.max(0, length - 1));
    }
});

void test("leaves the range unchanged when the comparator throws", () => {
  const values: number[] = [5, 4, 3, 2, 1];
  let comparisons: number = 0;
  assert.throws(
    () =>
      ranges.stable_sort(values, (x: number, y: number) => {
        if (++comparisons === 6) throw new Error("comp");
        return x < y;
      }),
    { message: "comp" },
  );
  assert.deepEqual(values, [5, 4, 3, 2, 1]);
});

void test("keeps equivalent elements in their original order", () => {
  type Item = [number, string];
  const items: Item[] = [
    [2, "a"],
    [1, "b"],
    [2, "c"],
    [1, "d"],
    [0, "e"],
    [1, "f"],
  ];
  const by_key = (x: Item, y: Item): boolean => x[0] < y[0];
  const deque: Deque<Item> = new Deque<Item>([[9, "<"], ...items, [-1, ">"]]);
  stable_sort(deque.begin().next(), deque.end().prev(), by_key);
  assert.equal(
    deque
      .toJSON()
      .map((item: Item) => item[1])
      .join(""),
    "<ebdfac>",
  );
  ranges.stable_sort(items, (x: Item, y: Item) => by_key(y, x));
  assert.equal(items.map((item: Item) => item[1]).join(""), "acbdfe");
  const numbers: number[] = [3, 1, 2];
  ranges.stable_sort(numbers);
  assert.deepEqual(numbers, [1, 2, 3]);
});
