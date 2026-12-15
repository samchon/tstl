import assert from "node:assert/strict";
import { test } from "vitest";

import { Deque } from "../container/Deque";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/stable_sort";
import { stable_sort } from "./stable_sort";

void test("keeps equivalent elements in their original order", () => {
  type Item = [number, string];
  const items: Item[] = [[2, "a"], [1, "b"], [2, "c"], [1, "d"], [0, "e"], [1, "f"]];
  const by_key = (x: Item, y: Item): boolean => x[0] < y[0];
  const deque: Deque<Item> = new Deque<Item>([[9, "<"], ...items, [-1, ">"]]);
  stable_sort(deque.begin().next(), deque.end().prev(), by_key);
  assert.equal(deque.toJSON().map((item: Item) => item[1]).join(""), "<ebdfac>");
  ranges.stable_sort(items, (x: Item, y: Item) => by_key(y, x));
  assert.equal(items.map((item: Item) => item[1]).join(""), "acbdfe");
  const numbers: number[] = [3, 1, 2];
  ranges.stable_sort(numbers);
  assert.deepEqual(numbers, [1, 2, 3]);
});
