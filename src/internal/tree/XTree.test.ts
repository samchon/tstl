import assert from "node:assert/strict";
import { test } from "vitest";

import { XTree } from "./XTree";

/** A tree of numbers whose ordering counts its calls in `counter`. */
class CountingTree extends XTree<number> {
  public constructor(counter: { calls: number }) {
    super((x: number, y: number): boolean => {
      ++counter.calls;
      return x < y;
    });
  }
}

void test("erases nothing for a value no node is equivalent to", () => {
  const counter: { calls: number } = { calls: 0 };
  const tree: CountingTree = new CountingTree(counter);
  tree.erase(1);
  assert.equal(counter.calls, 0);

  for (const value of [2, 1, 3]) tree.insert(value);
  counter.calls = 0;
  tree.erase(4);
  assert.equal(counter.calls, 6);
  for (const value of [1, 2, 3])
    assert.equal(tree.nearest(value)!.value, value);
});

void test("checks the equivalence of the node found before erasing it", () => {
  const counter: { calls: number } = { calls: 0 };
  const tree: CountingTree = new CountingTree(counter);
  for (const value of [2, 1, 3]) tree.insert(value);
  counter.calls = 0;
  tree.erase(2);
  assert.equal(counter.calls, 4);
  assert.notEqual(tree.nearest(2)!.value, 2);
});
