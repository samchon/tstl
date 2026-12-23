import assert from "node:assert/strict";
import { test } from "vitest";

import { HashMap } from "../../container/HashMap";
import { TreeMap } from "../../container/TreeMap";
import { FlatMap } from "../../experimental/container/FlatMap";
import { SeededRandom } from "../../internal/test/SeededRandom";
import { Entry } from "../../utility/Entry";
import { UniqueMap } from "./UniqueMap";

/** A unique map of any kind, whose self-referential parameters close over it. */
interface Map_ extends UniqueMap<number, string, Map_, Iterator, Reverse> {}
interface Iterator extends UniqueMap.Iterator<
  number,
  string,
  Map_,
  Iterator,
  Reverse
> {}
interface Reverse extends UniqueMap.ReverseIterator<
  number,
  string,
  Map_,
  Iterator,
  Reverse
> {}
const MAPS: Array<new () => Map_> = [HashMap, TreeMap, FlatMap];
const NAMES = new Map<unknown, string>([
  [HashMap, "std.HashMap"],
  [TreeMap, "std.TreeMap"],
  [FlatMap, "std.experimental.FlatMap"],
]);

function create(Container: new () => Map_): Map_ {
  const map: Map_ = new Container();
  map.emplace(1, "a");
  map.emplace(2, "b");
  return map;
}

void test("reads a mapped value, or names the missing key", () => {
  for (const Container of MAPS) {
    const map = create(Container);
    assert.equal(map.get(2), "b");
    assert.throws(() => map.get(3), {
      name: "OutOfRange",
      message: `Error on ${NAMES.get(
        Container,
      )}.get(): unable to find the matched key -> 3`,
    });
  }
});

void test("names a missing key that has no string conversion", () => {
  const map: HashMap<unknown, string> = new HashMap();
  for (const [key, name] of [
    [Symbol("x"), "Symbol(x)"],
    [Object.create(null), "[object Object]"],
  ])
    for (const method of ["get", "extract"] as const)
      assert.throws(() => map[method](key), {
        name: "OutOfRange",
        message: `Error on std.HashMap.${method}(): unable to find the matched key -> ${name}`,
      });
});

void test("inserts a range as it inserts single entries", () => {
  // DUPLICATE KEYS IN THE RANGE AND BETWEEN THE RANGE AND THE MAP
  const random: SeededRandom = new SeededRandom(1);
  for (const Container of MAPS)
    for (let round: number = 0; round < 20; ++round) {
      const ranged: Map_ = new Container();
      const single: Map_ = new Container();
      for (let batch: number = 0; batch < 3; ++batch) {
        const entries: Entry<number, string>[] = random
          .integers(40, 0, 60)
          .map((key, i) => new Entry(key, `${batch}-${i}`));
        ranged.push(...entries);
        for (const entry of entries) single.insert(entry);
      }
      assert.deepEqual([...ranged], [...single]);
    }
});

void test("takes an existing value, or inserts the generated one", () => {
  for (const Container of MAPS) {
    const map = create(Container);
    let calls: number = 0;
    const generate = (): string => `g${++calls}`;
    assert.equal(map.take(1, generate), "a");
    assert.equal(calls, 0);
    assert.equal(map.take(3, generate), "g1");
    assert.equal(map.get(3), "g1");
    assert.equal(map.size(), 3);
  }
});

void test("sets and inserts or assigns, with or without a hint", () => {
  for (const Container of MAPS) {
    const map = create(Container);
    map.set(1, "x");
    map.set(3, "c");
    assert.deepEqual([map.get(1), map.get(3), map.size()], ["x", "c", 3]);

    const inserted = map.insert_or_assign(4, "d");
    assert.deepEqual([inserted.first.first, inserted.second], [4, true]);
    const assigned = map.insert_or_assign(4, "D");
    assert.equal(assigned.second, false);
    assert.ok(assigned.first.equals(inserted.first));
    assert.equal(map.get(4), "D");

    const hinted = map.insert_or_assign(map.end(), 5, "e");
    assert.equal(hinted.first, 5);
    assert.ok(map.insert_or_assign(map.begin(), 5, "E").equals(hinted));
    assert.deepEqual([map.get(5), map.size()], ["E", 5]);
  }
});

void test("assigns a zero of the other sign, with or without a hint", () => {
  const map: TreeMap<number, number> = new TreeMap();
  map.emplace(1, 0);
  map.insert_or_assign(map.begin(), 1, -0);
  assert.ok(Object.is(map.get(1), -0));
  map.insert_or_assign(1, 0);
  assert.ok(Object.is(map.get(1), 0));
});

void test("extracts an entry by key, or the element of an iterator", () => {
  for (const Container of MAPS) {
    const map = create(Container);
    assert.deepEqual(map.extract(1), new Entry(1, "a"));
    assert.throws(() => map.extract(1), {
      name: "OutOfRange",
      message: `Error on ${NAMES.get(
        Container,
      )}.extract(): unable to find the matched key -> 1`,
    });

    assert.ok(map.extract(map.end()).equals(map.end()));
    const it = map.find(2);
    assert.ok(map.extract(it) === it);
    assert.equal(map.size(), 0);
  }
});

void test("merges by the inherited merge()", () => {
  // THE MAPS OF TSTL OVERRIDE IT, BUT A MAP DERIVED ELSEWHERE INHERITS IT
  for (const Container of MAPS) {
    const target: Map_ = create(Container);
    const source: Map_ = new Container();
    source.emplace(2, "x");
    source.emplace(3, "c");
    UniqueMap.prototype.merge.call(target, source);
    assert.deepEqual(
      [1, 2, 3].map((key) => target.get(key)),
      ["a", "b", "c"],
    );
    assert.deepEqual([source.size(), source.get(2)], [1, "x"]);

    UniqueMap.prototype.merge.call(target, target);
    assert.equal(target.size(), 3);
  }
});

void test("takes over the nodes of a merged tree or hash map", () => {
  for (const Container of [HashMap, TreeMap] as typeof MAPS) {
    const target: Map_ = create(Container);
    const source: Map_ = new Container();
    source.emplace(2, "x");
    source.emplace(3, "c");
    const moved = source.find(3);
    target.merge(source);

    assert.equal(moved.source(), target);
    assert.equal(target.find(3), moved);
    moved.second = "z";
    assert.deepEqual(
      [1, 2, 3].map((key) => target.get(key)),
      ["a", "b", "z"],
    );
    assert.deepEqual([source.size(), source.get(2)], [1, "x"]);
  }
});
