import assert from "node:assert/strict";
import { test } from "vitest";

import { HashMap } from "../../container/HashMap";
import { HashMultiMap } from "../../container/HashMultiMap";
import { TreeMap } from "../../container/TreeMap";
import { TreeMultiMap } from "../../container/TreeMultiMap";
import { OutOfRange } from "../../exception/OutOfRange";
import { FlatMap } from "../../experimental/container/FlatMap";
import { FlatMultiMap } from "../../experimental/container/FlatMultiMap";
import { Pair } from "../../utility/Pair";
import { MapContainer } from "./MapContainer";

/** A map of any kind, whose self-referential parameters close over it. */
interface Map_ extends MapContainer<
  number,
  string,
  boolean,
  Map_,
  Iterator,
  Reverse
> {}
interface Iterator
  extends MapContainer.Iterator<
    number,
    string,
    boolean,
    Map_,
    Iterator,
    Reverse
  > {}
interface Reverse
  extends MapContainer.ReverseIterator<
    number,
    string,
    boolean,
    Map_,
    Iterator,
    Reverse
  > {}
const MAPS: Array<[new () => Map_, boolean]> = [
  [HashMap, true],
  [TreeMap, true],
  [FlatMap, true],
  [HashMultiMap, false],
  [TreeMultiMap, false],
  [FlatMultiMap, false],
];

function entries(map: Map_): Array<[number, string]> {
  return [...map]
    .map((pair): [number, string] => [pair.first, pair.second])
    .sort((x, y) => x[0] - y[0] || x[1].localeCompare(y[1]));
}

void test("erases nothing at end(), but a nonempty tree map throws", () => {
  for (const [Container] of MAPS) {
    const tree: boolean = Container === TreeMap || Container === TreeMultiMap;
    const empty: Map_ = new Container();
    assert.ok(empty.erase(empty.end()).equals(empty.end()));

    const map: Map_ = new Container();
    map.push(new Pair(1, "a"), new Pair(2, "b"), new Pair(3, "c"));
    if (tree) assert.throws(() => map.erase(map.end()), OutOfRange);
    else assert.ok(map.erase(map.end()).equals(map.end()));
    assert.deepEqual(entries(map), [
      [1, "a"],
      [2, "b"],
      [3, "c"],
    ]);
    for (const key of [1, 2, 3]) assert.equal(map.count(key), 1);
  }
});

void test("refuses to erase by an iterator that clear or assign invalidated", () => {
  for (const [Container] of MAPS) {
    if (Container === FlatMap || Container === FlatMultiMap) continue;
    const map: Map_ = new Container();
    map.push(new Pair(1, "a"), new Pair(2, "b"));
    const source: Map_ = new Container();
    source.push(new Pair(2, "x"), new Pair(5, "y"));
    for (const empty of [
      (): void => map.clear(),
      (): void => map.assign(source.begin(), source.end()),
    ]) {
      const it: Iterator = map.find(2);
      empty();
      const size: number = map.size();
      assert.throws(() => map.erase(it), { name: "InvalidArgument" });
      assert.deepEqual([[...map].length, map.size()], [size, size]);
      map.push(new Pair(2, "z"));
    }
  }
});

void test("calls an overriding _Handle_erase() when erasing end()", () => {
  const calls: boolean[][] = [];
  class Logged extends HashMultiMap<number, string> {
    protected override _Handle_erase(
      first: HashMultiMap.Iterator<number, string>,
      last: HashMultiMap.Iterator<number, string>,
    ): void {
      calls.push([first.equals(this.end()), last.equals(this.end())]);
      super._Handle_erase(first, last);
    }
  }
  const map: Logged = new Logged();
  map.push(new Pair(1, "a"), new Pair(2, "b"));

  assert.ok(map.erase(map.end()).equals(map.end()));
  assert.deepEqual(calls, [[true, false]]);
  assert.equal(map.size(), 2);

  calls.length = 0;
  class LoggedFlat extends FlatMultiMap<number, string> {
    protected override _Handle_erase(
      first: FlatMultiMap.Iterator<number, string>,
      last: FlatMultiMap.Iterator<number, string>,
    ): void {
      calls.push([first.equals(this.end()), last.equals(this.end())]);
      super._Handle_erase(first, last);
    }
  }
  const flat: LoggedFlat = new LoggedFlat();
  flat.push(new Pair(1, "a"), new Pair(2, "b"));

  assert.ok(flat.erase(flat.end()).equals(flat.end()));
  assert.deepEqual(calls, [[true, false]]);
  assert.equal(flat.size(), 2);
});

void test("inserts a pair at a hint, keeping an existing unique key", () => {
  for (const [Container, unique] of MAPS) {
    const map: Map_ = new Container();
    const first = map.insert(map.end(), new Pair(2, "x"));
    assert.deepEqual([first.first, first.second], [2, "x"]);

    const second = map.insert(map.begin(), new Pair(2, "y"));
    // A NEW ENTRY SHIFTS THE INDEX THAT first HOLDS IN A FLAT MAP
    assert.equal(second.second, unique ? "x" : "y");
    assert.equal(map.size(), unique ? 1 : 2);
    assert.deepEqual(
      entries(map),
      unique
        ? [[2, "x"]]
        : [
            [2, "x"],
            [2, "y"],
          ],
    );
  }
});

void test("writes a mapped value through a reverse iterator", () => {
  for (const [Container] of MAPS) {
    const map: Map_ = new Container();
    map.push(new Pair(1, "a"), new Pair(2, "b"));
    const it = map.rbegin().next();
    const key: number = it.first;
    it.second = "z";
    assert.equal(it.second, "z");
    assert.equal(map.find(key).second, "z");
    assert.equal(map.find(3 - key).second, key === 1 ? "b" : "a");
  }
});

void test("inserts an equivalent key as close before its hint as possible", () => {
  for (const Container of [TreeMultiMap, FlatMultiMap] as Array<
    new () => Map_
  >)
    ["xabc", "xabc", "axbc", "abxc", "abcx", "abcx"].forEach(
      (expected: string, index: number) => {
        const map: Map_ = new Container();
        map.push(
          new Pair(1, "-"),
          new Pair(2, "a"),
          new Pair(2, "b"),
          new Pair(2, "c"),
          new Pair(3, "-"),
        );
        let hint: Iterator = map.begin();
        for (let i: number = 0; i < index; ++i) hint = hint.next();

        assert.equal(map.insert(hint, new Pair(2, "x")).second, "x");
        assert.equal(
          [...map].map((pair) => pair.second).join(""),
          `-${expected}-`,
          `${Container.name}: ${index}`,
        );
      },
    );
});
