import assert from "node:assert/strict";
import { test } from "vitest";

import { SeededRandom } from "../../test/SeededRandom";
import { _Insert_sorted } from "./_Insert_sorted";

type Item = [key: number, id: number];
const by_key = (x: Item, y: Item): boolean => x[0] < y[0];

void test("writes each slot at most twice, however many elements go in", () => {
  const data: number[] = Array.from({ length: 100 }, (_, i) => 2 * i);
  let writes: number = 0;
  const watched: number[] = new Proxy(data, {
    set: (target: number[], key: string | symbol, value: unknown): boolean => {
      if (key !== "length") ++writes;
      return Reflect.set(target, key, value);
    },
  });
  const items: number[] = Array.from({ length: 50 }, (_, i) => 101 - 2 * i);
  _Insert_sorted(watched, items, true, (x, y) => x < y);
  assert.equal(data.length, 150);
  assert.ok(writes <= 2 * data.length, String(writes));
});

void test("reports the index ranges that hold the inserted elements", () => {
  const random: SeededRandom = new SeededRandom(1);
  for (let round: number = 0; round < 100; ++round)
    for (const unique of [true, false]) {
      let id: number = 0;
      const create = (count: number): Item[] =>
        random.integers(count, 0, 30).map((key) => [key, id++]);

      const data: Item[] = [];
      _Insert_sorted(data, create(20), unique, by_key);
      const stored: Set<Item> = new Set(data);
      const ranges: Array<[number, number]> = _Insert_sorted(
        data,
        create(random.integer(0, 20)),
        unique,
        by_key,
      );

      const indexes: number[] = [];
      let previous: number = -1;
      for (const [first, last] of ranges) {
        // EACH RANGE IS MAXIMAL AND FOLLOWS A STORED ELEMENT
        assert.ok(first > previous && last > first);
        for (let i: number = first; i < last; ++i) indexes.push(i);
        previous = last;
      }
      assert.deepEqual(
        indexes,
        data.flatMap((item, i) => (stored.has(item) ? [] : [i])),
      );
    }
});
