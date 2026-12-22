import assert from "node:assert/strict";
import { test } from "vitest";

import { SeededRandom } from "../test/SeededRandom";
import { XTree } from "./XTree";

/** A value that the tree orders by its key. */
interface IItem {
  key: number;
}
const item = (key: number): IItem => ({ key });

/** A tree of items whose ordering counts its calls in `counter`. */
class CountingTree extends XTree<IItem> {
  public constructor(counter: { calls: number }) {
    super((x: IItem, y: IItem): boolean => {
      ++counter.calls;
      return x.key < y.key;
    });
  }
}

void test("erases nothing for a value no node is equivalent to", () => {
  const counter: { calls: number } = { calls: 0 };
  const tree: CountingTree = new CountingTree(counter);
  tree.erase(item(1));
  assert.equal(counter.calls, 0);

  const items: IItem[] = [2, 1, 3].map(item);
  for (const value of items) tree.insert(value);
  counter.calls = 0;
  tree.erase(item(4));
  assert.equal(counter.calls, 6);
  for (const value of items) assert.equal(tree.nearest(value)!.value, value);
});

void test("inserts next to a neighbor without a comparison", () => {
  const counter: { calls: number } = { calls: 0 };
  const tree: CountingTree = new CountingTree(counter);
  const random: SeededRandom = new SeededRandom(1);
  const items: IItem[] = [];
  for (let i: number = 0; i < 500; ++i) {
    // ERASURES MOVE VALUES BETWEEN NODES, WHICH MUST STAY THE NEIGHBORS
    if (random.integer(0, 3) === 0 && items.length !== 0)
      tree.erase(items.splice(random.integer(0, items.length - 1), 1)[0]);

    const value: IItem = item(random.next());
    const found: number = items.findIndex((x) => x.key > value.key);
    const index: number = found === -1 ? items.length : found;
    counter.calls = 0;
    tree.insert(value, items[index - 1], items[index]);
    assert.equal(counter.calls, 0);
    items.splice(index, 0, value);
  }

  for (const value of items) {
    counter.calls = 0;
    assert.equal(tree.nearest(value)!.value, value);
    // A RED-BLACK TREE OF N NODES IS AT MOST 2 LOG2(N + 1) HIGH
    assert.ok(counter.calls <= 4 * Math.log2(items.length + 1));
  }
});

void test("searches for the position when the neighbors are not adjacent", () => {
  const tree: CountingTree = new CountingTree({ calls: 0 });
  const [two, one, three, between]: IItem[] = [2, 1, 3, 2.5].map(item);
  for (const value of [two, one, three]) tree.insert(value);
  tree.insert(between, two, item(4));
  for (const value of [one, two, between, three])
    assert.equal(tree.nearest(value)!.value, value);
});

void test("checks the equivalence of the node found before erasing it", () => {
  const counter: { calls: number } = { calls: 0 };
  const tree: CountingTree = new CountingTree(counter);
  const [two, one, three]: IItem[] = [2, 1, 3].map(item);
  for (const value of [two, one, three]) tree.insert(value);
  counter.calls = 0;
  tree.erase(two);
  assert.equal(counter.calls, 4);
  assert.notEqual(tree.nearest(two)!.value, two);
});
