import assert from "node:assert/strict";
import { test } from "vitest";

import { Deque } from "../../container/Deque";
import { HashSet } from "../../container/HashSet";
import { List } from "../../container/List";
import { TreeMap } from "../../container/TreeMap";
import { TreeSet } from "../../container/TreeSet";
import { Vector } from "../../container/Vector";
import { OutOfRange } from "../../exception/OutOfRange";

/** The members of an iterator that name a position. */
interface Position {
  equals(obj: Position): boolean;
}

/** The members of a reverse iterator the walk reads. */
interface Walker {
  readonly value: number;
  next(): Walker;
  prev(): Walker;
  equals(obj: Walker): boolean;
  base(): Position;
  source(): object;
}

/** The ends of a container, in both directions. */
interface Walkable {
  begin(): Position;
  end(): Position;
  rbegin(): Walker;
  rend(): Walker;
}

void test("designates an element inserted before its base", () => {
  const list: List<number> = new List([1, 3]);
  const back: List.ReverseIterator<number> = list.rbegin();
  const middle: List.ReverseIterator<number> = back.next();
  assert.deepEqual([back.value, middle.value], [3, 1]);

  list.push_back(4);
  assert.ok(back.equals(list.rbegin()));
  assert.equal(back.value, 4);

  list.insert(middle.base(), 2);
  assert.equal(middle.value, 2);
  assert.equal(middle.next().value, 1);

  // THE BASE OF rend() IS THE FIRST ELEMENT, WHICH NOW FOLLOWS ANOTHER
  const last: List.ReverseIterator<number> = list.rend();
  list.push_front(0);
  assert.equal(last.value, 0);
  assert.ok(last.next().equals(list.rend()));
});

void test("moves to the element before one erased behind its base", () => {
  const list: List<number> = new List([1, 2, 3]);
  const last: List.ReverseIterator<number> = list.rbegin();
  list.erase(last.base().prev());
  assert.equal(last.value, 2);

  const set: TreeSet<number> = new TreeSet([1, 2, 3]);
  const it: TreeSet.ReverseIterator<number> = set.rbegin().next();
  set.erase(2);
  assert.deepEqual([it.value, it.base().value], [1, 3]);

  const hashed: HashSet<number> = new HashSet([1, 2, 3]);
  const back: HashSet.ReverseIterator<number> = hashed.rbegin();
  hashed.erase(3);
  assert.equal(back.value, 2);

  const map: TreeMap<number, string> = new TreeMap();
  for (const [key, value] of [
    [1, "a"],
    [2, "b"],
  ] as const)
    map.emplace(key, value);
  const entry: TreeMap.ReverseIterator<number, string> = map.rbegin();
  map.erase(2);
  entry.second = "c";
  assert.deepEqual([entry.first, entry.second, map.get(1)], [1, "c", "c"]);
});

void test("walks both ways between its ends, and gives its base back", () => {
  const containers: Walkable[] = [
    new Vector([1, 2, 3]),
    new Deque([1, 2, 3]),
    new List([1, 2, 3]),
  ];
  for (const container of containers) {
    const values: number[] = [];
    let it: Walker = container.rbegin();
    for (; !it.equals(container.rend()); it = it.next()) values.push(it.value);
    assert.deepEqual(values, [3, 2, 1]);
    assert.ok(it.base().equals(container.begin()));

    while (!it.equals(container.rbegin())) {
      it = it.prev();
      values.push(it.value);
    }
    assert.deepEqual(values, [3, 2, 1, 1, 2, 3]);
    assert.ok(it.base().equals(container.end()));
    assert.equal(it.source(), container);
  }
});

void test("reads and writes an array element by its reverse position", () => {
  const vector: Vector<number> = new Vector([1, 2, 3]);
  const it: Vector.ReverseIterator<number> = vector.rbegin().advance(2);
  assert.deepEqual([it.index(), it.value], [0, 1]);
  it.value = 9;
  assert.deepEqual(vector.toJSON(), [9, 2, 3]);
  assert.equal(it.advance(-1).value, 2);

  const last: Vector.ReverseIterator<number> = vector.rend();
  assert.equal(last.index(), -1);
  assert.throws(() => (last.value = 0), OutOfRange);
});
