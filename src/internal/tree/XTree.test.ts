import assert from "node:assert/strict";
import { test } from "vitest";

import { SeededRandom } from "../test/SeededRandom";
import { Color } from "./Color";
import { XTree } from "./XTree";
import { XTreeNode } from "./XTreeNode";

/** A value whose order only its neighbors tell. */
interface IItem {
  id: number;
}

/** A tree that checks its own shape. */
class CheckedTree extends XTree<IItem> {
  public constructor() {
    super();
  }

  /** Get the values in order, after checking the red-black properties. */
  public values(): IItem[] {
    const output: IItem[] = [];
    // RETURNS THE NUMBER OF BLACK NODES ON EVERY PATH DOWN FROM A NODE
    const visit = (
      node: XTreeNode<IItem> | null,
      parent: XTreeNode<IItem> | null,
    ): number => {
      if (node === null) return 0;
      assert.equal(node.parent, parent);
      if (node.color === Color.RED)
        assert.equal(parent?.color, Color.BLACK, "a red node has a red parent");

      const left: number = visit(node.left, node);
      output.push(node.value);
      assert.equal(visit(node.right, node), left, "the black heights differ");
      return left + (node.color === Color.BLACK ? 1 : 0);
    };
    visit(this.root_, null);
    return output;
  }
}

void test("mirrors an array through random insertions and erasures", () => {
  const end: IItem = { id: -1 };
  for (const seed of [1, 2, 3]) {
    const random: SeededRandom = new SeededRandom(seed);
    const tree: CheckedTree = new CheckedTree();
    const items: IItem[] = [];
    for (let id: number = 0; id < 600; ++id) {
      // GROW IN THE FIRST HALF AND SHRINK TO NOTHING IN THE SECOND
      const erase: boolean = random.integer(0, 9) < (id < 300 ? 3 : 8);
      if (erase && items.length !== 0) {
        const index: number = random.integer(0, items.length - 1);
        tree.erase(items[index], items[index - 1] ?? end);
        items.splice(index, 1);
      } else {
        const index: number = random.integer(0, items.length);
        const item: IItem = { id };
        tree.insert(item, items[index - 1] ?? end, items[index] ?? end);
        items.splice(index, 0, item);
      }
      assert.deepEqual(tree.values(), items);
    }

    tree.clear();
    assert.deepEqual(tree.values(), []);
  }
});
