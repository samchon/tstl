import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { test } from "vitest";

import { InvalidArgument } from "../exception/InvalidArgument";
import { OutOfRange } from "../exception/OutOfRange";
import { NativeArrayIterator } from "../internal/iterator/disposable/NativeArrayIterator";
import { SeededRandom } from "../internal/test/SeededRandom";
import { ForwardList } from "./ForwardList";

interface IEntry {
  key: number;
  id: string;
}

const before = (
  list: ForwardList<number>,
  index: number,
): ForwardList.Iterator<number> => {
  let it: ForwardList.Iterator<number> = list.before_begin();
  for (let i: number = 0; i < index; ++i) it = it.next();
  return it;
};

void test("matches an array model through random edits", () => {
  const random: SeededRandom = new SeededRandom(1);
  const list: ForwardList<number> = new ForwardList();
  const model: number[] = [];
  for (let step: number = 0; step < 600; ++step) {
    const growing: boolean = step < 300;
    const roll: number = random.integer(0, 9);
    const index: number = random.integer(0, model.length);
    if (roll < 2 && model.length !== 0) {
      list.pop_front();
      model.shift();
    } else if (roll < (growing ? 3 : 6) && index < model.length) {
      const last: number = random.integer(index + 1, model.length + 1);
      const it: ForwardList.Iterator<number> = list.erase_after(
        before(list, index),
        before(list, last),
      );
      model.splice(index, last - index - 1);
      assert.equal(it, before(list, index + 1));
    } else if (roll < 7) {
      const value: number = random.integer(0, 99);
      const it: ForwardList.Iterator<number> = list.insert_after(
        before(list, index),
        value,
      );
      model.splice(index, 0, value);
      assert.equal(it, before(list, index + 1));
    } else if (roll < 9) {
      const items: number[] = random.integers(random.integer(0, 4), 0, 99);
      const pos: ForwardList.Iterator<number> = before(list, index);
      const it: ForwardList.Iterator<number> = list.insert_after(
        pos,
        new NativeArrayIterator(items, 0),
        new NativeArrayIterator(items, items.length),
      );
      model.splice(index, 0, ...items);
      assert.equal(it, before(list, index + items.length));
    } else {
      const count: number = random.integer(0, 3);
      list.insert_after(before(list, index), count, 7);
      model.splice(index, 0, ...new Array<number>(count).fill(7));
    }
    assert.equal(list.size(), model.length, `step ${step}`);
    assert.equal(list.empty(), model.length === 0);
    assert.deepEqual(list.toJSON(), model, `step ${step}`);
  }
});

void test("refuses to read the ends and erases runs or matches", () => {
  const empty: ForwardList<number> = new ForwardList();
  assert.throws(() => empty.before_begin().value, /before_begin/);
  assert.throws(() => empty.end().value, OutOfRange);
  empty.unique();
  empty.remove_if(() => true);
  assert.equal(empty.size(), 0);

  const values: ForwardList<number> = new ForwardList([1, 1, 1, 2, 2, 4, 6, 3]);
  values.unique();
  assert.deepEqual(values.toJSON(), [1, 2, 4, 6, 3]);
  values.remove_if((value: number) => value % 2 === 0);
  values.remove(3);
  assert.deepEqual(values.toJSON(), [1]);
  values.front(5);
  assert.equal(values.front(), 5);
  assert.equal(values.size(), 1);
});

void test("splices whole lists, single nodes and ranges", () => {
  const target: ForwardList<number> = new ForwardList([1, 5]);
  const source: ForwardList<number> = new ForwardList([2, 3, 4]);
  const moved: ForwardList.Iterator<number> = source.begin();
  target.splice_after(target.begin(), source);
  assert.deepEqual(target.toJSON(), [1, 2, 3, 4, 5]);
  assert.equal(source.size(), 0);
  assert.equal(moved.source(), target);

  const tail: ForwardList<number> = new ForwardList([6, 7]);
  target.splice_after(target.before_begin(), tail, tail.before_begin());
  assert.deepEqual([target.toJSON(), tail.toJSON()], [[6, 1, 2, 3, 4, 5], [7]]);
  assert.deepEqual([target.size(), tail.size()], [6, 1]);

  const list: ForwardList<number> = new ForwardList([1, 2, 3, 4]);
  const one: ForwardList.Iterator<number> = list.begin();
  const four: ForwardList.Iterator<number> = one.next().next().next();
  list.splice_after(one, list, list.before_begin());
  assert.deepEqual(list.toJSON(), [1, 2, 3, 4]);
  list.splice_after(four, list, list.before_begin(), one.next().next());
  assert.deepEqual(list.toJSON(), [3, 4, 1, 2]);
  assert.equal(four.next(), one);
  assert.equal(list.size(), 4);
  assert.throws(() => list.splice_after(list.end(), target), OutOfRange);
});

void test("sorts, merges and reverses by relinking the same nodes", () => {
  const first: IEntry = { key: 1, id: "first" };
  const second: IEntry = { key: 1, id: "second" };
  const lower: IEntry = { key: 0, id: "lower" };
  const by_key = (x: IEntry, y: IEntry): boolean => x.key < y.key;
  const list: ForwardList<IEntry> = new ForwardList([first, second, lower]);
  const head: ForwardList.Iterator<IEntry> = list.begin();
  list.sort(by_key);
  assert.deepEqual(list.toJSON(), [lower, first, second]);
  assert.equal(list.begin().next(), head);

  const third: IEntry = { key: 1, id: "third" };
  const source: ForwardList<IEntry> = new ForwardList([lower, third]);
  const moved: ForwardList.Iterator<IEntry> = source.begin().next();
  list.merge(source, by_key);
  assert.deepEqual(list.toJSON(), [lower, lower, first, second, third]);
  assert.equal(source.size(), 0);
  assert.equal(moved.source(), list);

  list.reverse();
  assert.equal(list.begin(), moved);
  assert.deepEqual(list.toJSON(), [third, second, first, lower, lower]);
});

void test("swaps contents and keeps every node mapped to its owner", () => {
  const x: ForwardList<number> = new ForwardList([1, 2, 3]);
  const y: ForwardList<number> = new ForwardList([4, 5]);
  x.swap(y);
  assert.deepEqual(
    [x.toJSON(), y.toJSON()],
    [
      [4, 5],
      [1, 2, 3],
    ],
  );
  for (const list of [x, y])
    for (let it = list.before_begin(); !it.equals(list.end()); it = it.next())
      assert.equal(it.source(), list);
  assert.deepEqual(new ForwardList(x).toJSON(), [4, 5]);
  assert.deepEqual(new ForwardList(2, 0).toJSON(), [0, 0]);
});

void test("pushes to the front and reads an element that holds undefined", () => {
  const list: ForwardList<number | undefined> = new ForwardList([2]);
  list.push_front(undefined);
  assert.deepEqual([list.toJSON(), list.size()], [[undefined, 2], 2]);
  assert.equal(list.begin().value, undefined);
});

void test("validates splice positions and keeps both lists on refusal", () => {
  const list: ForwardList<number> = new ForwardList([1, 2, 3]);
  const other: ForwardList<number> = new ForwardList([4, 5]);

  assert.throws(() => list.splice_after(other.begin(), list), {
    name: "InvalidArgument",
    message:
      "Error on std.ForwardList.splice_after(): parametric iterator is not this container's own.",
  });
  assert.throws(
    () => list.splice_after(list.begin(), other, list.begin()),
    InvalidArgument,
  );
  assert.throws(
    () =>
      list.splice_after(list.begin(), other, other.before_begin(), list.end()),
    InvalidArgument,
  );
  assert.throws(
    () =>
      list.splice_after(
        list.before_begin(),
        list,
        list.begin().next(),
        list.begin(),
      ),
    {
      name: "OutOfRange",
      message:
        "Error on std.ForwardList.Iterator.value: cannot access to the std.ForwardList.end().value.",
    },
  );
  list.splice_after(list.begin(), other, other.begin().next());
  list.splice_after(list.begin().next(), list, list.before_begin(), list.end());
  list.merge(list);

  assert.deepEqual([list.toJSON(), list.size()], [[1, 2, 3], 3]);
  assert.deepEqual([other.toJSON(), other.size()], [[4, 5], 2]);
});

void test("sorts an empty and a one-element list into usable lists", () => {
  const empty: ForwardList<number> = new ForwardList();
  empty.sort();
  assert.ok(empty.begin().equals(empty.end()));
  empty.push_front(1);
  empty.insert_after(empty.begin(), 2);
  assert.deepEqual([empty.toJSON(), empty.size()], [[1, 2], 2]);

  const single: ForwardList<number> = new ForwardList([5]);
  const node: ForwardList.Iterator<number> = single.begin();
  single.sort();
  assert.equal(single.before_begin().next(), node);
  assert.ok(node.next().equals(single.end()));
  single.insert_after(node, 6);
  single.push_front(4);
  assert.deepEqual([single.toJSON(), single.size()], [[4, 5, 6], 3]);
});

void test("takes an array of another realm", () => {
  const foreign: number[] = runInNewContext("[1, 2, 3]");
  assert.equal(foreign instanceof Array, false);
  assert.deepEqual(new ForwardList(foreign).toJSON(), [1, 2, 3]);
});

void test("dispatches insert_after() by the type of its second argument", () => {
  const list: ForwardList<number> = new ForwardList([9]);
  list.insert_after(list.before_begin(), 2, 7);
  assert.deepEqual(list.toJSON(), [7, 7, 9]);
});

void test("merges with fewer comparisons than elements", () => {
  for (const [x, y] of MERGES) {
    let comparisons: number = 0;
    const list: ForwardList<number> = new ForwardList(x);
    list.merge(new ForwardList(y), (a, b) => {
      ++comparisons;
      return a < b;
    });
    assert.deepEqual(
      list.toJSON(),
      [...x, ...y].sort((a, b) => a - b),
    );
    assert.ok(comparisons < x.length + y.length, String(comparisons));
  }
});

/** Pairs of sorted lists: interleaved, disjoint, equal and nested. */
const MERGES: [number[], number[]][] = [
  [
    [1, 3, 5, 7],
    [2, 4, 6, 8],
  ],
  [
    [1, 2, 3],
    [4, 5, 6],
  ],
  [
    [4, 5, 6],
    [1, 2, 3],
  ],
  [
    [1, 1, 1],
    [1, 1],
  ],
  [[9], [1, 2, 3, 4, 5]],
  [
    [0, 0, 0, 9],
    [1, 2, 3],
  ],
];
