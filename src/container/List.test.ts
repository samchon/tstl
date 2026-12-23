import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { test } from "vitest";

import { InvalidArgument } from "../exception/InvalidArgument";
import { OutOfRange } from "../exception/OutOfRange";
import { NativeArrayIterator } from "../internal/iterator/disposable/NativeArrayIterator";
import { SeededRandom } from "../internal/test/SeededRandom";
import { exercise_linear_container } from "../internal/test/exercise_linear_container";
import { List } from "./List";

interface IEntry {
  key: number;
  id: string;
}

const by_key = (x: IEntry, y: IEntry): boolean => x.key < y.key;

void test("builds from an array longer than the call-argument limit", () => {
  // 200,000 ITEMS OUTNUMBER THE CALL ARGUMENTS V8 ACCEPTS
  const list: List<number> = new List(
    Array.from({ length: 200_000 }, (_, i: number) => i),
  );
  assert.equal(list.size(), 200_000);
  assert.deepEqual(
    [list.front(), list.begin().next().value, list.back()],
    [0, 1, 199_999],
  );
});

void test("matches an array model through random edits", () => {
  exercise_linear_container({
    create: () => new List<number | undefined>(),
    stable: true,
    sample: (random: SeededRandom) => random.integer(0, 99),
    fill: undefined,
    seed: 1,
    steps: 600,
  });
});

void test("returns the position when inserting nothing at the front", () => {
  const list: List<number> = new List([1, 2]);
  const begin: List.Iterator<number> = list.begin();
  assert.equal(list.insert(begin, 0, 9), begin);
  const items: number[] = [];
  assert.equal(
    list.insert(
      begin,
      new NativeArrayIterator(items, 0),
      new NativeArrayIterator(items, 0),
    ),
    begin,
  );
  assert.equal(list.begin(), begin);
  assert.deepEqual(list.toJSON(), [1, 2]);
});

void test("leaves the list unchanged when the input range throws", () => {
  const list: List<number> = new List([1, 4]);
  const items: number[] = [2, 3];
  const first: NativeArrayIterator<number> = new NativeArrayIterator(items, 0);
  Object.defineProperty(items, 1, {
    get: (): number => {
      throw new Error("input failed");
    },
  });
  assert.throws(
    () =>
      list.insert(list.end().prev(), first, new NativeArrayIterator(items, 2)),
    /input failed/,
  );
  assert.deepEqual(list.toJSON(), [1, 4]);
  assert.equal(list.size(), 2);
  assert.equal(list.end().prev().prev(), list.begin());
});

void test("refuses foreign and erased iterators", () => {
  const list: List<number> = new List([1, 2, 3]);
  const other: List<number> = new List([1]);
  const erased: List.Iterator<number> = list.begin();
  list.erase(erased);
  assert.throws(() => list.insert(other.begin(), 0), InvalidArgument);
  assert.throws(() => list.insert(erased, 0), InvalidArgument);
  assert.throws(() => list.erase(erased), /\.erase\(\)/);
  assert.throws(
    () => list.splice(list.begin(), other, list.begin()),
    InvalidArgument,
  );
});

void test("refuses the iterators that clear and assign invalidate", () => {
  for (const empty of [
    (list: List<number>): void => list.clear(),
    (list: List<number>): void => list.assign(2, 7),
  ]) {
    const list: List<number> = new List([1, 2, 3]);
    const other: List<number> = new List([4]);
    const stale: List.Iterator<number>[] = [
      list.begin(),
      list.begin().next(),
      list.end().prev(),
    ];
    empty(list);

    const rest: number[] = list.toJSON();
    for (const it of stale) {
      assert.throws(() => list.insert(it, 0), InvalidArgument);
      assert.throws(() => list.erase(it), InvalidArgument);
      assert.throws(() => list.splice(it, other), InvalidArgument);
      assert.throws(() => other.splice(other.end(), list, it), InvalidArgument);
    }
    assert.deepEqual([list.toJSON(), list.size()], [rest, rest.length]);
    assert.deepEqual([other.toJSON(), other.size()], [[4], 1]);

    // end() STAYS VALID
    list.insert(list.end(), 9);
    assert.deepEqual(list.toJSON(), [...rest, 9]);
  }
});

void test("assigns the range of its own elements", () => {
  const list: List<number> = new List([1, 2, 3]);
  list.assign(list.begin().next(), list.end());
  assert.deepEqual([list.toJSON(), list.size()], [[2, 3], 2]);
});

void test("sorts and merges stably by relinking the same nodes", () => {
  const first: IEntry = { key: 1, id: "first" };
  const second: IEntry = { key: 1, id: "second" };
  const lower: IEntry = { key: 0, id: "lower" };
  const list: List<IEntry> = new List([first, second, lower]);
  const nodes: List.Iterator<IEntry>[] = [
    list.begin(),
    list.begin().next(),
    list.begin().next().next(),
  ];
  list.sort(by_key);
  assert.deepEqual(list.toJSON(), [lower, first, second]);
  assert.equal(list.begin(), nodes[2]);
  assert.equal(list.end().prev(), nodes[1]);

  const third: IEntry = { key: 1, id: "third" };
  const source: List<IEntry> = new List([lower, third]);
  const moved: List.Iterator<IEntry> = source.end().prev();
  list.merge(source, by_key);
  assert.deepEqual(list.toJSON(), [lower, lower, first, second, third]);
  assert.equal(source.size(), 0);
  assert.equal(moved.source(), list);
  assert.equal(list.end().prev(), moved);
  list.merge(list);
  assert.equal(list.size(), 5);
});

void test("splices single nodes, ranges and whole lists", () => {
  const list: List<number> = new List([1, 2, 3, 4]);
  const two: List.Iterator<number> = list.begin().next();
  list.splice(two.next(), list, two);
  assert.deepEqual(list.toJSON(), [1, 2, 3, 4]);
  list.splice(list.end(), list, list.begin(), two.next());
  assert.deepEqual(list.toJSON(), [3, 4, 1, 2]);
  assert.equal(list.end().prev(), two);
  assert.equal(list.size(), 4);

  const other: List<number> = new List([8, 9]);
  const eight: List.Iterator<number> = other.begin();
  list.splice(list.begin(), other);
  assert.deepEqual(list.toJSON(), [8, 9, 3, 4, 1, 2]);
  assert.deepEqual([other.size(), list.size()], [0, 6]);
  assert.equal(eight.source(), list);
});

void test("removes runs and matches, then reverses in place", () => {
  const list: List<number> = new List([1, 1, 2, 2, 2, 3, 1, 4]);
  list.unique();
  assert.deepEqual(list.toJSON(), [1, 2, 3, 1, 4]);
  list.unique((x: number, y: number) => x + 1 === y || y + 1 === x);
  assert.deepEqual(list.toJSON(), [1, 3, 1, 4]);
  list.remove(1);
  assert.deepEqual(list.toJSON(), [3, 4]);
  list.push(5, 6);
  list.remove_if((x: number) => x % 2 === 0);
  assert.deepEqual(list.toJSON(), [3, 5]);

  const back: List.Iterator<number> = list.end().prev();
  list.reverse();
  assert.deepEqual(list.toJSON(), [5, 3]);
  assert.equal(list.begin(), back);
});

void test("swaps contents and keeps every iterator mapped to its owner", () => {
  const x: List<number> = new List([1, 2]);
  const y: List<number> = new List([3]);
  const one: List.Iterator<number> = x.begin();
  x.swap(y);
  assert.deepEqual([x.toJSON(), y.toJSON()], [[3], [1, 2]]);
  assert.equal(one.source(), y);
  assert.equal(y.end().source(), y);
  y.push_back(3);
  assert.equal(y.end().prev().source(), y);
  assert.deepEqual(new List(y).toJSON(), [1, 2, 3]);
  assert.deepEqual(new List(2, 0).toJSON(), [0, 0]);
});

void test("validates splice iterators and keeps both lists on refusal", () => {
  const list: List<number> = new List([1, 2, 3]);
  const other: List<number> = new List([7, 8, 9]);
  const erased: List.Iterator<number> = other.begin();
  other.erase(erased);
  const removed: List.Iterator<number> = list.end().prev();
  list.erase(removed);

  assert.throws(() => list.splice(other.begin(), other), {
    name: "InvalidArgument",
    message:
      "Error on std.List.splice(): parametric iterator is not this container's own.",
  });
  assert.throws(() => list.splice(removed, other), {
    name: "InvalidArgument",
    message:
      "Error on std.List.splice(): parametric iterator, it already has been erased.",
  });
  assert.throws(
    () => list.splice(list.begin(), other, other.begin(), list.end()),
    /not this container's own/,
  );
  assert.throws(
    () => list.splice(list.begin(), other, erased),
    /already has been erased/,
  );
  assert.throws(
    () => list.splice(list.begin(), other, other.begin(), erased),
    /already has been erased/,
  );
  assert.throws(
    () => list.splice(list.begin(), other, other.end().prev(), other.begin()),
    {
      name: "OutOfRange",
      message:
        "Error on std.List.Iterator.value: cannot access to the std.List.end().value.",
    },
  );
  list.splice(list.begin().next(), list, list.begin(), list.end());

  assert.deepEqual([list.toJSON(), list.size()], [[1, 2], 2]);
  assert.deepEqual([other.toJSON(), other.size()], [[8, 9], 2]);
});

void test("refuses to pop an empty list and erases only its own nodes", () => {
  const list: List<number> = new List();
  assert.throws(() => list.pop_front(), {
    name: "OutOfRange",
    message: "Error on std.List.pop_front(): it's empty container.",
  });
  assert.throws(() => list.pop_back(), {
    name: "OutOfRange",
    message: "Error on std.List.pop_back(): it's empty container.",
  });
  assert.throws(() => list.erase(new List([1]).begin()), {
    name: "InvalidArgument",
    message:
      "Error on std.List.erase(): parametric iterator is not this container's own.",
  });
});

void test("writes through a reverse iterator to the element it reads", () => {
  const list: List<number> = new List([1, 2, 3]);
  const it: List.ReverseIterator<number> = list.rbegin().next();
  it.value = 9;
  assert.deepEqual([it.value, list.toJSON()], [9, [1, 9, 3]]);
});

void test("sorts an empty and a one-element list into usable lists", () => {
  const empty: List<number> = new List();
  empty.sort();
  assert.ok(empty.begin().equals(empty.end()));
  empty.push_back(2);
  empty.push_front(1);
  assert.deepEqual([empty.toJSON(), empty.size()], [[1, 2], 2]);
  assert.equal(empty.end().prev().prev(), empty.begin());

  const single: List<number> = new List([5]);
  const node: List.Iterator<number> = single.begin();
  single.sort();
  assert.deepEqual([single.begin(), single.end().prev()], [node, node]);
  single.push_back(6);
  single.insert(single.begin(), 4);
  assert.deepEqual(single.toJSON(), [4, 5, 6]);
  assert.equal(single.end().prev().prev().prev(), single.begin());
});

void test("takes an array of another realm", () => {
  const foreign: number[] = runInNewContext("[1, 2, 3]");
  assert.equal(foreign instanceof Array, false);

  const list: List<number> = new List(foreign);
  list.push_back(4);
  assert.deepEqual(list.toJSON(), [1, 2, 3, 4]);
});

void test("inserts a copy of its own range", () => {
  // ITS NODES ARE READ BEFORE ANY IS LINKED, SO THE COPY ENDS
  const list: List<number> = new List([1, 2, 3]);
  list.insert(list.end(), list.begin(), list.end());
  assert.deepEqual(list.toJSON(), [1, 2, 3, 1, 2, 3]);

  const middle: List<number> = new List([1, 2, 3]);
  middle.insert(middle.begin().next(), middle.begin(), middle.end());
  assert.deepEqual(middle.toJSON(), [1, 1, 2, 3, 2, 3]);
});

void test("moves every range of one list to every position outside it", () => {
  const size: number = 5;
  const model: number[] = Array.from({ length: size }, (_, i) => i);
  for (let first: number = 0; first < size; ++first)
    for (let last: number = first + 1; last <= size; ++last)
      for (let pos: number = 0; pos <= size; ++pos) {
        if (pos > first && pos < last) continue;
        const list: List<number> = new List(model);
        const nodes: List.Iterator<number>[] = [];
        for (let it = list.begin(); !it.equals(list.end()); it = it.next())
          nodes.push(it);
        nodes.push(list.end());
        list.splice(nodes[pos], list, nodes[first], nodes[last]);

        const moved: number[] = model.slice(first, last);
        const rest = (begin: number, end: number): number[] =>
          model.slice(begin, end).filter((value) => !moved.includes(value));
        const expected: number[] = [
          ...rest(0, pos),
          ...moved,
          ...rest(pos, size),
        ];
        assert.deepEqual(list.toJSON(), expected);
        // THE BACKWARD LINKS AGREE
        const backward: number[] = [];
        for (let it = list.rbegin(); !it.equals(list.rend()); it = it.next())
          backward.push(it.value);
        assert.deepEqual(backward.reverse(), expected);
        assert.equal(list.size(), size);
      }
});

void test("leaves a list spliced into itself as it was", () => {
  const list: List<number> = new List([1, 2, 3]);
  for (let it = list.begin(); !it.equals(list.end()); it = it.next())
    list.splice(it, list);
  list.splice(list.end(), list);
  assert.deepEqual([list.toJSON(), list.size()], [[1, 2, 3], 3]);
  assert.throws(
    () => list.splice(list.begin().next(), list, list.end()),
    OutOfRange,
  );
});

void test("merges with fewer comparisons than elements", () => {
  for (const [x, y] of MERGES) {
    let comparisons: number = 0;
    const list: List<number> = new List(x);
    list.merge(new List(y), (a, b) => {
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
