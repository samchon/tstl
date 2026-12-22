import assert from "node:assert/strict";
import { test } from "vitest";

import { KeyTree } from "./KeyTree";

/** An element with a key, where the end has none. */
interface IItem {
  key: number | null;
}

/** A tree of the keys, and the comparisons made since the last reset. */
function create(keys: number[]): {
  tree: KeyTree<number, IItem>;
  items: IItem[];
  end: IItem;
  counter: { calls: number };
} {
  const counter: { calls: number } = { calls: 0 };
  const tree: KeyTree<number, IItem> = new KeyTree(
    (x: number, y: number) => (++counter.calls, x < y),
    (item) => {
      if (item.key === null) throw new RangeError("the end has no key");
      return item.key;
    },
  );
  const end: IItem = { key: null };
  const items: IItem[] = keys.map((key) => ({ key }));
  items.forEach((item, i) => tree.insert(item, items[i - 1] ?? end, end));
  return { tree, items, end, counter };
}

void test("finds both bounds with one comparison per level", () => {
  const { tree, items, counter } = create(
    Array.from({ length: 1_000 }, (_, i) => 2 * Math.floor(i / 3)),
  );
  // A RED-BLACK TREE OF N NODES IS AT MOST 2 LOG2(N + 1) HIGH
  const height: number = 2 * Math.log2(items.length + 1);
  for (let key: number = -1; key <= 668; ++key) {
    counter.calls = 0;
    const lower: IItem | null = tree.lower_bound(key);
    assert.equal(lower, items.find((item) => item.key! >= key) ?? null);
    assert.ok(counter.calls <= height, `lower_bound(${key})`);

    counter.calls = 0;
    const upper: IItem | null = tree.upper_bound(key);
    assert.equal(upper, items.find((item) => item.key! > key) ?? null);
    assert.ok(counter.calls <= height, `upper_bound(${key})`);
  }
});

void test("inserts and erases without a comparison, but not the end", () => {
  const { tree, items, end, counter } = create([1, 2, 3, 4, 5]);
  tree.erase(items[2], items[1]);
  assert.throws(() => tree.erase(end, items[4]), RangeError);
  assert.equal(counter.calls, 0);

  assert.equal(tree.lower_bound(3), items[3]);
});
