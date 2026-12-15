import assert from "node:assert/strict";
import { test } from "vitest";

import { HashMap } from "../../../container/HashMap";
import { HashMultiMap } from "../../../container/HashMultiMap";
import { HashMultiSet } from "../../../container/HashMultiSet";
import { HashSet } from "../../../container/HashSet";
import { equal_to } from "../../../functional/equal_to";
import { hash } from "../../../functional/hash";
import { Pair } from "../../../utility/Pair";
import { NativeArrayIterator } from "../../iterator/disposable/NativeArrayIterator";

/**
 * The four hash containers, each with a way to wrap a key as its element and
 * read the key of an iterator.
 */
const KINDS: Kind[] = [
  { Class: HashMap, map: true, unique: true },
  { Class: HashMultiMap, map: true, unique: false },
  { Class: HashSet, map: false, unique: true },
  { Class: HashMultiSet, map: false, unique: false },
];

// KEYS EQUAL REGARDLESS OF CASE
const hasher = (key: string): number => key.toLowerCase().charCodeAt(0);
const pred = (x: string, y: string): boolean =>
  x.toLowerCase() === y.toLowerCase();

const element = (kind: Kind, key: string | number): any =>
  kind.map ? new Pair(key, 0) : key;
const keys = (kind: Kind, container: any): string[] => {
  const output: string[] = [];
  for (let it = container.begin(); !it.equals(container.end()); it = it.next())
    output.push(kind.map ? it.first : it.value);
  return output.sort((x, y) => (x < y ? -1 : x > y ? 1 : 0));
};

void test("hashes with hash and equal_to unless given functions", () => {
  for (const kind of KINDS) {
    const plain: any = new kind.Class();
    assert.equal(plain.hash_function(), hash);
    assert.equal(plain.key_eq(), equal_to);

    const custom: any = new kind.Class(hasher, pred);
    assert.equal(custom.hash_function(), hasher);
    assert.equal(custom.key_eq(), pred);
    custom.push(element(kind, "a"), element(kind, "A"));
    assert.equal(custom.size(), kind.unique ? 1 : 2);
    assert.equal(custom.count("a"), kind.unique ? 1 : 2);
  }
});

void test("constructs from an array, a range or another container", () => {
  for (const kind of KINDS) {
    const items: any[] = ["b", "a", "B"].map((key) => element(kind, key));
    const expected: string[] = kind.unique ? ["a", "b"] : ["B", "a", "b"];

    const from_array: any = new kind.Class(items, hasher, pred);
    assert.deepEqual(keys(kind, from_array), expected);
    assert.equal(from_array.key_eq(), pred);

    const from_range: any = new kind.Class(
      new NativeArrayIterator(items, 0),
      new NativeArrayIterator(items, items.length),
      hasher,
      pred,
    );
    assert.deepEqual(keys(kind, from_range), expected);
    assert.equal(from_range.hash_function(), hasher);

    const copy: any = new kind.Class(from_array);
    assert.deepEqual(keys(kind, copy), expected);
    assert.deepEqual([copy.hash_function(), copy.key_eq()], [hasher, pred]);
    copy.clear();
    assert.equal(from_array.size(), expected.length);
  }
});

void test("grows its buckets by the maximum load factor, and rehashes on demand", () => {
  for (const kind of KINDS) {
    const container: any = new kind.Class((key: number) => key);
    container.max_load_factor(0.5);
    assert.equal(container.max_load_factor(), 0.5);
    for (let key: number = 0; key < 12; ++key)
      container.push(element(kind, key));
    assert.ok(container.bucket_count() >= 24);
    assert.ok(container.load_factor() <= 0.5);

    container.reserve(100);
    assert.equal(container.bucket_count(), 200);
    container.reserve(5);
    assert.equal(container.bucket_count(), 200);

    // NEVER BELOW THE ELEMENTS AT THE MAXIMUM LOAD, NOR THE TEN MINIMUM
    container.rehash(3);
    assert.equal(container.bucket_count(), 24);
    container.clear();
    container.rehash(3);
    assert.equal(container.bucket_count(), 10);
    for (let key: number = 0; key < 12; ++key)
      container.push(element(kind, key));
    container.rehash(37);
    assert.equal(container.bucket_count(), 37);
    assert.equal(container.bucket(40), 3);
    for (let key: number = 0; key < 12; ++key)
      assert.equal(container.count(key), 1);
  }
});

void test("drops the new element when the growth it triggers throws", () => {
  for (const kind of KINDS) {
    let armed: boolean = false;
    const container: any = new kind.Class((key: string) => {
      if (armed && key === "a") throw new Error("hash");
      return key.charCodeAt(0);
    });
    const stored: string[] = [..."abcdefghij"];
    for (const key of stored)
      if (kind.map) container.emplace(key, 0);
      else container.insert(key);

    // THE ELEVENTH ELEMENT REHASHES THE TEN BUCKETS, MEETING "a"
    armed = true;
    assert.throws(
      () => (kind.map ? container.emplace("k", 0) : container.insert("k")),
      { message: "hash" },
    );
    armed = false;
    assert.deepEqual(keys(kind, container), stored);
    assert.equal(container.size(), 10);
    assert.equal(container.bucket_count(), 10);
    for (const key of stored) assert.equal(container.count(key), 1);
    assert.equal(container.count("k"), 0);
  }
});

interface Kind {
  Class: new (...args: any[]) => any;
  map: boolean;
  unique: boolean;
}
