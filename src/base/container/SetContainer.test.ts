import assert from "node:assert/strict";
import { test } from "vitest";

import { HashMultiSet } from "../../container/HashMultiSet";
import { HashSet } from "../../container/HashSet";
import { TreeMultiSet } from "../../container/TreeMultiSet";
import { TreeSet } from "../../container/TreeSet";
import { OutOfRange } from "../../exception/OutOfRange";
import { FlatMultiSet } from "../../experimental/container/FlatMultiSet";
import { FlatSet } from "../../experimental/container/FlatSet";
import { SeededRandom } from "../../internal/test/SeededRandom";
import { ThrowingIterator } from "../../internal/test/ThrowingIterator";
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

void test("refuses to erase by an iterator that clear or assign invalidated", () => {
  for (const Container of [HashSet, TreeSet, HashMultiSet, TreeMultiSet]) {
    const set: Set_ = new (Container as (typeof SETS)[number])([1, 2, 3]);
    const source: Set_ = new (Container as (typeof SETS)[number])([2, 5]);
    for (const empty of [
      (): void => set.clear(),
      (): void => set.assign(source.begin(), source.end()),
    ]) {
      const it: Iterator<number> = set.find(2);
      empty();
      const size: number = set.size();
      assert.throws(() => set.erase(it), { name: "InvalidArgument" });
      assert.deepEqual([[...set].length, set.size()], [size, size]);
      set.push(2);
    }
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

/** An ordered set of any kind, created with a comparator. */
const ORDERED_SETS: Array<
  new (items: number[], comp: (x: number, y: number) => boolean) => Set_
> = [TreeSet, FlatSet, TreeMultiSet, FlatMultiSet];

const TREE_SETS: typeof ORDERED_SETS = [TreeSet, TreeMultiSet];

void test("inserts a sorted range within two comparisons per element", () => {
  const length: number = 1_000;
  const items: number[] = Array.from({ length }, (_, i: number) => i);
  let comparisons: number = 0;
  const comp = (x: number, y: number): boolean => (++comparisons, x < y);

  for (const Container of ORDERED_SETS) {
    comparisons = 0;
    const set: Set_ = new Container(items, comp);
    assert.ok(comparisons <= 2 * length, `${Container.name}: ${comparisons}`);
    assert.deepEqual([...set], items);

    // BEHIND THE STORED ELEMENTS, TOO
    comparisons = 0;
    set.push(...items.map((x) => x + length));
    assert.ok(comparisons <= 3 * length, `${Container.name}: ${comparisons}`);
    assert.equal(set.size(), 2 * length);
  }
});

void test("inserts a random range within 2N log2(N) comparisons", () => {
  const length: number = 1_000;
  const items: number[] = new SeededRandom(1).integers(length, 0, 1_000_000);
  for (const Container of ORDERED_SETS) {
    let comparisons: number = 0;
    const set: Set_ = new Container(
      items,
      (x: number, y: number) => (++comparisons, x < y),
    );
    assert.ok(
      comparisons <= 2 * length * Math.log2(length),
      `${Container.name}: ${comparisons}`,
    );
    assert.deepEqual(
      [...set],
      items.slice().sort((x, y) => x - y),
    );
  }
});

void test("inserts just before a correct hint within two comparisons", () => {
  const items: number[] = Array.from({ length: 1_000 }, (_, i) => 2 * i);
  for (const Container of ORDERED_SETS) {
    let comparisons: number = 0;
    const set: Set_ = new Container(
      items,
      (x: number, y: number) => (++comparisons, x < y),
    );
    for (const key of [-1, 501, 1_999]) {
      const hint: Iterator<number> =
        key === -1
          ? set.begin()
          : key === 1_999
            ? set.end()
            : set.find(key + 1);
      comparisons = 0;
      assert.equal(set.insert(hint, key).value, key);
      assert.ok(comparisons <= 2, `${Container.name}: ${comparisons}`);
    }
    assert.deepEqual(
      [...set],
      [...items, -1, 501, 1_999].sort((x, y) => x - y),
    );
  }
});

void test("leaves a flat set unchanged when a range insertion throws", () => {
  const flat_sets: typeof ORDERED_SETS = [FlatSet, FlatMultiSet];
  for (const Container of flat_sets) {
    let budget: number = Infinity;
    const set: Set_ = new Container([5, 1, 3], (x: number, y: number) => {
      if (--budget < 0) throw new Error("comp");
      return x < y;
    });
    assert.throws(
      () => set.insert(new ThrowingIterator(0, 3), new ThrowingIterator(5, 3)),
      { message: "read" },
    );
    assert.deepEqual([...set], [1, 3, 5]);

    budget = 4;
    assert.throws(() => set.push(4, 2, 0), { message: "comp" });
    assert.deepEqual([...set], [1, 3, 5]);
  }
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

void test("inserts a sorted range of repeated keys within two comparisons each", () => {
  const length: number = 1_000;
  const items: number[] = Array.from({ length }, (_, i) => Math.floor(i / 4));
  for (const Container of TREE_SETS) {
    let comparisons: number = 0;
    const set: Set_ = new Container(
      items,
      (x: number, y: number) => (++comparisons, x < y),
    );
    assert.ok(comparisons <= 2 * length, `${Container.name}: ${comparisons}`);
    assert.equal(set.size(), Container === TreeSet ? length / 4 : length);
  }
});

void test("inserts an equivalent key as close before its hint as possible", () => {
  // KEYS COMPARE BY THEIR TENS, SO THAT EQUIVALENT ONES STAY TELLABLE
  const tens = (x: number, y: number): boolean =>
    Math.floor(x / 10) < Math.floor(y / 10);
  const items: number[] = [10, 20, 21, 22, 30];
  const expected: number[][] = [
    [10, 29, 20, 21, 22, 30],
    [10, 29, 20, 21, 22, 30],
    [10, 20, 29, 21, 22, 30],
    [10, 20, 21, 29, 22, 30],
    [10, 20, 21, 22, 29, 30],
    [10, 20, 21, 22, 29, 30],
  ];
  for (const Container of [TreeMultiSet, FlatMultiSet] as typeof ORDERED_SETS)
    expected.forEach((elements: number[], index: number) => {
      const set: Set_ = new Container(items, tens);
      let hint: Iterator<number> = set.begin();
      for (let i: number = 0; i < index; ++i) hint = hint.next();

      assert.equal(set.insert(hint, 29).value, 29);
      assert.deepEqual([...set], elements, `${Container.name}: ${index}`);
    });
});
