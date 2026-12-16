import assert from "node:assert/strict";
import { test } from "vitest";

import { HashMultiSet } from "../../container/HashMultiSet";
import { HashSet } from "../../container/HashSet";
import { TreeMultiSet } from "../../container/TreeMultiSet";
import { TreeSet } from "../../container/TreeSet";
import { OutOfRange } from "../../exception/OutOfRange";
import { FlatMultiSet } from "../../experimental/container/FlatMultiSet";
import { FlatSet } from "../../experimental/container/FlatSet";
import { SetContainer } from "./SetContainer";

/** A set of any kind, whose self-referential parameters close over it. */
interface Set_<
  Key = number,
> extends SetContainer<Key, boolean, Set_<Key>, Iterator<Key>, Reverse<Key>> {}
interface Iterator<Key>
  extends SetContainer.Iterator<
    Key,
    boolean,
    Set_<Key>,
    Iterator<Key>,
    Reverse<Key>
  > {}
interface Reverse<Key>
  extends SetContainer.ReverseIterator<
    Key,
    boolean,
    Set_<Key>,
    Iterator<Key>,
    Reverse<Key>
  > {}
const SETS: Array<new <Key>(items: Key[]) => Set_<Key>> = [
  HashSet,
  TreeSet,
  FlatSet,
  HashMultiSet,
  TreeMultiSet,
  FlatMultiSet,
];

void test("erases nothing at end(), but a nonempty tree set throws", () => {
  for (const Container of SETS) {
    const tree: boolean = Container === TreeSet || Container === TreeMultiSet;
    const empty: Set_ = new Container([]);
    assert.ok(empty.erase(empty.end()).equals(empty.end()));

    const set: Set_ = new Container([1, 2, 3]);
    if (tree) assert.throws(() => set.erase(set.end()), OutOfRange);
    else assert.ok(set.erase(set.end()).equals(set.end()));
    assert.deepEqual(
      [...set].sort((x, y) => x - y),
      [1, 2, 3],
    );
    for (const key of [1, 2, 3]) assert.equal(set.count(key), 1);
  }
});

void test("calls an overriding _Handle_erase() when erasing end()", () => {
  const calls: boolean[][] = [];
  class Logged extends HashSet<number> {
    protected override _Handle_erase(
      first: HashSet.Iterator<number>,
      last: HashSet.Iterator<number>,
    ): void {
      calls.push([first.equals(this.end()), last.equals(this.end())]);
      super._Handle_erase(first, last);
    }
  }
  const set: Logged = new Logged([1, 2, 3]);

  assert.ok(set.erase(set.end()).equals(set.end()));
  assert.deepEqual(calls, [[true, false]]);
  assert.equal(set.size(), 3);

  calls.length = 0;
  class LoggedFlat extends FlatSet<number> {
    protected override _Handle_erase(
      first: FlatSet.Iterator<number>,
      last: FlatSet.Iterator<number>,
    ): void {
      calls.push([first.equals(this.end()), last.equals(this.end())]);
      super._Handle_erase(first, last);
    }
  }
  const flat: LoggedFlat = new LoggedFlat([1, 2, 3]);

  assert.ok(flat.erase(flat.end()).equals(flat.end()));
  assert.deepEqual(calls, [[true, false]]);
  assert.equal(flat.size(), 3);
});

void test("inserts a null or undefined key at a hint", () => {
  for (const Container of SETS)
    for (const key of [null, undefined]) {
      const set: Set_<null | undefined> = new Container([]);

      assert.ok(set.insert(set.end(), key).equals(set.begin()));
      assert.equal(set.size(), 1, Container.name);
      assert.equal(set.begin().value, key);
    }
});
