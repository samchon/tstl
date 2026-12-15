import assert from "node:assert/strict";
import { test } from "vitest";

import { TreeMap } from "../../../container/TreeMap";
import { TreeMultiMap } from "../../../container/TreeMultiMap";
import { TreeMultiSet } from "../../../container/TreeMultiSet";
import { TreeSet } from "../../../container/TreeSet";
import { FlatMap } from "../../../experimental/container/FlatMap";
import { FlatMultiMap } from "../../../experimental/container/FlatMultiMap";
import { FlatMultiSet } from "../../../experimental/container/FlatMultiSet";
import { FlatSet } from "../../../experimental/container/FlatSet";
import { greater } from "../../../functional/greater";
import { less } from "../../../functional/less";
import { Pair } from "../../../utility/Pair";
import { NativeArrayIterator } from "../../iterator/disposable/NativeArrayIterator";

/**
 * The tree and flat containers, which share the comparator constructors.
 */
const KINDS: Kind[] = [
  { Class: TreeMap, map: true, unique: true },
  { Class: TreeMultiMap, map: true, unique: false },
  { Class: TreeSet, map: false, unique: true },
  { Class: TreeMultiSet, map: false, unique: false },
  { Class: FlatMap, map: true, unique: true },
  { Class: FlatMultiMap, map: true, unique: false },
  { Class: FlatSet, map: false, unique: true },
  { Class: FlatMultiSet, map: false, unique: false },
];

const element = (kind: Kind, key: number): any =>
  kind.map ? new Pair(key, -key) : key;
const keys = (kind: Kind, container: any): number[] => {
  const output: number[] = [];
  for (let it = container.begin(); !it.equals(container.end()); it = it.next())
    output.push(kind.map ? it.first : it.value);
  return output;
};

void test("orders by less unless given a comparator", () => {
  for (const kind of KINDS) {
    const plain: any = new kind.Class();
    assert.equal(plain.key_comp(), less);
    plain.push(...[2, 3, 1].map((key) => element(kind, key)));
    assert.deepEqual(keys(kind, plain), [1, 2, 3], kind.Class.name);

    const reversed: any = new kind.Class(greater);
    assert.equal(reversed.key_comp(), greater);
    reversed.push(...[2, 3, 1].map((key) => element(kind, key)));
    assert.deepEqual(keys(kind, reversed), [3, 2, 1], kind.Class.name);
    assert.equal(
      reversed.value_comp()(element(kind, 3), element(kind, 2)),
      true,
    );
    assert.equal(
      reversed.value_comp()(element(kind, 2), element(kind, 3)),
      false,
    );
  }
});

void test("takes an undefined comparator as omitted", () => {
  for (const kind of KINDS) {
    const items: any[] = [2, 3, 1].map((key) => element(kind, key));

    const empty: any = new kind.Class(undefined);
    assert.equal(empty.key_comp(), less);
    empty.push(...items);
    assert.deepEqual(keys(kind, empty), [1, 2, 3], kind.Class.name);

    const from_array: any = new kind.Class(items, undefined);
    assert.equal(from_array.key_comp(), less);
    assert.deepEqual(keys(kind, from_array), [1, 2, 3], kind.Class.name);
  }
});

void test("constructs from an array, a range or another container", () => {
  for (const kind of KINDS) {
    const items: any[] = [2, 1, 2].map((key) => element(kind, key));
    const expected: number[] = kind.unique ? [2, 1] : [2, 2, 1];

    const from_array: any = new kind.Class(items, greater);
    assert.deepEqual(keys(kind, from_array), expected, kind.Class.name);

    const from_range: any = new kind.Class(
      new NativeArrayIterator(items, 0),
      new NativeArrayIterator(items, items.length),
      greater,
    );
    assert.deepEqual(keys(kind, from_range), expected, kind.Class.name);
    assert.equal(from_range.key_comp(), greater);

    const copy: any = new kind.Class(from_array);
    assert.deepEqual(keys(kind, copy), expected, kind.Class.name);
    assert.equal(copy.key_comp(), greater);
    copy.clear();
    assert.equal(from_array.size(), expected.length);
  }
});

interface Kind {
  Class: new (...args: any[]) => any;
  map: boolean;
  unique: boolean;
}
