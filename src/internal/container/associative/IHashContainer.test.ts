import assert from "node:assert/strict";
import { test } from "vitest";

import { HashMap } from "../../../container/HashMap";
import { HashMultiMap } from "../../../container/HashMultiMap";
import { HashMultiSet } from "../../../container/HashMultiSet";
import { HashSet } from "../../../container/HashSet";
import { IPair } from "../../../utility/IPair";
import { Pair } from "../../../utility/Pair";
import { Hasher } from "../../functional/Hasher";

void test("grows its buckets by the maximum load factor, and rehashes on demand, a multi container only upward", () => {
  for_each_kind<number>(<Element>(kind: Kind<number, Element>): void => {
    const container: Hashed<number, Element> = kind.create(
      (key: number) => key,
    );
    container.max_load_factor(0.5);
    for (let key: number = 0; key < 12; ++key)
      container.push(kind.element(key));
    assert.ok(container.bucket_count() >= 24);
    assert.ok(container.load_factor() <= 0.5);

    container.reserve(100);
    assert.equal(container.bucket_count(), 200);
    container.reserve(5);
    assert.equal(container.bucket_count(), 200);

    // NEVER BELOW THE ELEMENTS AT THE MAXIMUM LOAD, NOR THE TEN MINIMUM, AND A
    // MULTI CONTAINER IGNORES A COUNT THAT DOES NOT EXCEED ITS OWN
    container.rehash(3);
    assert.equal(container.bucket_count(), kind.multi ? 200 : 24);
    container.clear();
    assert.equal(container.bucket_count(), 10);
    container.rehash(3);
    assert.equal(container.bucket_count(), 10);
    for (let key: number = 0; key < 12; ++key)
      container.push(kind.element(key));
    assert.equal(container.bucket_count(), 40);
    container.rehash(37);
    assert.equal(container.bucket_count(), kind.multi ? 40 : 37);
    assert.equal(container.bucket(40), kind.multi ? 0 : 3);
    container.rehash(300);
    assert.equal(container.bucket_count(), 300);
    for (let key: number = 0; key < 12; ++key)
      assert.equal(container.count(key), 1);

    // A COUNT ABOVE ITS OWN STILL RISES TO THE ELEMENTS AT THE MAXIMUM LOAD
    const loaded: Hashed<number, Element> = kind.create((key: number) => key);
    for (let key: number = 0; key < 30; ++key) loaded.push(kind.element(key));
    loaded.max_load_factor(0.5);
    const count: number = loaded.bucket_count();
    assert.ok(count < 60);
    loaded.rehash(count + 1);
    assert.equal(loaded.bucket_count(), 60);
  });
});

void test("grows without hashing a stored key again", () => {
  for_each_kind<number>(<Element>(kind: Kind<number, Element>): void => {
    let hashes: number = 0;
    const container: Hashed<number, Element> = kind.create((key: number) => {
      ++hashes;
      return key;
    });
    // ONE CALL AN INSERTION, THROUGH THE GROWTH TO 160 BUCKETS
    for (let key: number = 0; key < 100; ++key) kind.insert(container, key);
    assert.equal(container.bucket_count(), 160);
    assert.equal(hashes, 100);

    container.push(...[100, 101, 102].map(kind.element));
    assert.equal(hashes, 103);
    container.reserve(1000);
    container.rehash(3000);
    assert.equal(hashes, 103);
    for (let key: number = 0; key < 103; ++key)
      assert.equal(container.count(key), 1);
  });
});

void test("drops the new elements from the first whose hash throws", () => {
  for_each_kind<string>(<Element>(kind: Kind<string, Element>): void => {
    let armed: boolean = true;
    const container: Hashed<string, Element> = kind.create((key: string) => {
      if (armed && key === "x") throw new Error("hash");
      return key.charCodeAt(0);
    });
    const stored: string[] = [..."abcdefghij"];
    for (const key of stored) kind.insert(container, key);

    assert.throws(() => kind.insert(container, "x"), { message: "hash" });
    assert.deepEqual(keys(kind, container), stored);

    // THE RANGE STORES THE ELEMENTS BEFORE THE FAILURE
    const added: Element[] = ["k", "l", "x", "y"].map(kind.element);
    assert.throws(() => container.push(...added), { message: "hash" });
    assert.deepEqual(keys(kind, container), [...stored, "k", "l"]);
    assert.equal(container.size(), 12);

    armed = false;
    for (const key of [...stored, "k", "l"])
      assert.equal(container.count(key), 1);
    for (const key of ["x", "y"]) assert.equal(container.count(key), 0);
    container.push(...added.slice(2));
    assert.deepEqual(keys(kind, container), [...stored, "k", "l", "x", "y"]);
  });
});

void test("keeps the load factor within a lowered maximum after an insertion", () => {
  for_each_kind<number>(<Element>(kind: Kind<number, Element>): void => {
    const container: Hashed<number, Element> = kind.create(
      (key: number) => key,
    );
    for (let key: number = 0; key < 10; ++key) kind.insert(container, key);
    container.max_load_factor(0.1);
    kind.insert(container, 10);
    assert.equal(container.bucket_count(), 110);
    assert.ok(container.load_factor() <= 0.1);
  });
});

void test("copies the maximum load factor", () => {
  for_each_kind<number>(<Element>(kind: Kind<number, Element>): void => {
    const container: Hashed<number, Element> = kind.create(
      (key: number) => key,
    );
    container.max_load_factor(0.25);
    for (let key: number = 0; key < 10; ++key) kind.insert(container, key);

    const copy: Hashed<number, Element> = kind.copy(container);
    assert.equal(copy.max_load_factor(), 0.25);
    assert.ok(copy.load_factor() <= 0.25);
    copy.max_load_factor(4);
    assert.equal(container.max_load_factor(), 0.25);
  });
});

void test("erases every one of many equal keys by its iterator", () => {
  for_each_kind<number>(<Element>(kind: Kind<number, Element>): void => {
    if (!kind.multi) return;
    const container: Hashed<number, Element> = kind.create(() => 3);
    const iterators: Cursor<Element>[] = [];
    for (let i: number = 0; i < 100; ++i) {
      kind.insert(container, i % 2);
      iterators.push(container.end().prev());
    }
    assert.equal(container.bucket_size(3), 100);

    // FROM THE MIDDLE OUTWARD, THEN THE ENDS
    for (let i: number = 0; i < 100; ++i) {
      container.erase(iterators[(i * 37 + 50) % 100]);
      assert.equal(container.bucket_size(3), 99 - i);
      assert.equal(container.count(0) + container.count(1), 99 - i);
    }
    assert.ok(container.begin().equals(container.end()));
  });
});

/**
 * Run a case on each of the four hash containers, keyed by `Key`. A map
 * stores zero as every value.
 */
function for_each_kind<Key>(
  body: <Element>(kind: Kind<Key, Element>) => void,
): void {
  body<IPair<Key, number>>({
    element: (key: Key) => new Pair(key, 0),
    key: (value: IPair<Key, number>) => value.first,
    multi: false,
    create: (hasher: Hasher<Key>) => new HashMap<Key, number>(hasher),
    copy: (source: HashMap<Key, number>) => new HashMap<Key, number>(source),
    insert: (container: HashMap<Key, number>, key: Key) =>
      container.emplace(key, 0),
  });
  body<IPair<Key, number>>({
    element: (key: Key) => new Pair(key, 0),
    key: (value: IPair<Key, number>) => value.first,
    multi: true,
    create: (hasher: Hasher<Key>) => new HashMultiMap<Key, number>(hasher),
    copy: (source: HashMultiMap<Key, number>) =>
      new HashMultiMap<Key, number>(source),
    insert: (container: HashMultiMap<Key, number>, key: Key) =>
      container.emplace(key, 0),
  });
  body<Key>({
    element: (key: Key) => key,
    key: (value: Key) => value,
    multi: false,
    create: (hasher: Hasher<Key>) => new HashSet<Key>(hasher),
    copy: (source: HashSet<Key>) => new HashSet<Key>(source),
    insert: (container: HashSet<Key>, key: Key) => container.insert(key),
  });
  body<Key>({
    element: (key: Key) => key,
    key: (value: Key) => value,
    multi: true,
    create: (hasher: Hasher<Key>) => new HashMultiSet<Key>(hasher),
    copy: (source: HashMultiSet<Key>) => new HashMultiSet<Key>(source),
    insert: (container: HashMultiSet<Key>, key: Key) => container.insert(key),
  });
}

function keys<Element>(
  kind: Kind<string, Element>,
  container: Hashed<string, Element>,
): string[] {
  const output: string[] = [];
  for (
    let it: Cursor<Element> = container.begin();
    !it.equals(container.end());
    it = it.next()
  )
    output.push(kind.key(it.value));
  return output.sort((x, y) => (x < y ? -1 : x > y ? 1 : 0));
}

/** The members of an iterator the cases read. */
interface Cursor<Element> {
  readonly value: Element;
  next(): Cursor<Element>;
  prev(): Cursor<Element>;
  equals(obj: Cursor<Element>): boolean;
}

/** The members of a hash container the cases call. */
interface Hashed<Key, Element> {
  max_load_factor(): number;
  max_load_factor(z: number): void;
  load_factor(): number;
  bucket_count(): number;
  bucket_size(index: number): number;
  bucket(key: Key): number;
  reserve(n: number): void;
  rehash(n: number): void;
  push(...items: Element[]): number;
  count(key: Key): number;
  size(): number;
  erase(it: Cursor<Element>): Cursor<Element>;
  clear(): void;
  begin(): Cursor<Element>;
  end(): Cursor<Element>;
}

/** How the cases construct, fill and read one kind of hash container. */
interface Kind<Key, Element> {
  element(key: Key): Element;
  key(value: Element): Key;
  /** Whether the container permits equal keys. */
  multi: boolean;
  create(hasher: Hasher<Key>): Hashed<Key, Element>;
  // A METHOD SIGNATURE TAKES THE KIND'S OWN CONTAINER FOR THE INTERFACE
  copy(source: Hashed<Key, Element>): Hashed<Key, Element>;
  insert(container: Hashed<Key, Element>, key: Key): void;
}
