import assert from "node:assert/strict";
import { test } from "vitest";

import { SeededRandom } from "../../test/SeededRandom";
import { count_writes } from "../../test/count_writes";
import { _Merge_sorted } from "./_Merge_sorted";

type Item = [key: number, id: number];
const by_key = (x: Item, y: Item): boolean => x[0] < y[0];

void test("moves the first of each absent key and keeps the rest", () => {
  const random: SeededRandom = new SeededRandom(1);
  for (let round: number = 0; round < 200; ++round) {
    let id: number = 0;
    const target: Item[] = [...new Set(random.integers(15, 0, 30))]
      .sort((x, y) => x - y)
      .map((key) => [key, id++]);
    // IN AN ORDER OF ITS OWN, WITH EQUIVALENT KEYS
    const source: Item[] = random
      .integers(random.integer(0, 25), 0, 30)
      .map((key) => [key, id++]);

    const old_target: Item[] = target.slice();
    const old_source: Item[] = source.slice();
    const moves = (item: Item): boolean =>
      !old_target.some(([key]) => key === item[0]) &&
      old_source.find(([key]) => key === item[0]) === item;

    const { inserted, erased } = _Merge_sorted(target, source, by_key);
    assert.deepEqual(
      target,
      [...old_target, ...old_source.filter(moves)].sort((x, y) => x[0] - y[0]),
    );
    assert.deepEqual(
      source,
      old_source.filter((item) => !moves(item)),
    );
    assert.deepEqual(
      indexes_of(inserted),
      target.flatMap((item, i) => (old_target.includes(item) ? [] : [i])),
    );
    assert.deepEqual(
      indexes_of(erased),
      old_source.flatMap((item, i) => (moves(item) ? [i] : [])),
    );
  }
});

void test("writes each slot at most twice", () => {
  const length: number = 100;
  const target = count_writes(Array.from({ length }, (_, i) => 2 * i));
  const source = count_writes(Array.from({ length }, (_, i) => 3 * i));
  _Merge_sorted(target.proxy, source.proxy, (x, y) => x < y);
  assert.equal(source.proxy.length, 34);
  assert.ok(target.writes.length <= 2 * target.proxy.length);
  assert.ok(source.writes.length <= length + 1);
});

void test("changes neither array when a comparison throws", () => {
  for (let budget: number = 0; ; ++budget) {
    const target: number[] = [2, 5, 6];
    const source: number[] = [1, 2, 3, 9];
    let left: number = budget;
    try {
      _Merge_sorted(target, source, (x, y) => {
        if (--left < 0) throw new Error("comp");
        return x < y;
      });
    } catch {
      assert.deepEqual(target, [2, 5, 6]);
      assert.deepEqual(source, [1, 2, 3, 9]);
      continue;
    }
    assert.ok(budget > 3);
    assert.deepEqual(target, [1, 2, 3, 5, 6, 9]);
    assert.deepEqual(source, [2]);
    break;
  }
});

/** List the indices of ranges, which must be ascending and apart. */
function indexes_of(ranges: Array<[first: number, last: number]>): number[] {
  const indexes: number[] = [];
  let previous: number = -1;
  for (const [first, last] of ranges) {
    assert.ok(first > previous && last > first);
    for (let i: number = first; i < last; ++i) indexes.push(i);
    previous = last;
  }
  return indexes;
}
