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

void test("drops the new element when the growth it triggers throws", () => {
  for_each_kind<string>(<Element>(kind: Kind<string, Element>): void => {
    let armed: boolean = false;
    const container: Hashed<string, Element> = kind.create((key: string) => {
      if (armed && key === "a") throw new Error("hash");
      return key.charCodeAt(0);
    });
    const stored: string[] = [..."abcdefghij"];
    for (const key of stored) kind.insert(container, key);

    // THE ELEVENTH ELEMENT REHASHES THE TEN BUCKETS, MEETING "a"
    armed = true;
    assert.throws(() => kind.insert(container, "k"), { message: "hash" });
    armed = false;
    assert.deepEqual(keys(kind, container), stored);
    assert.equal(container.size(), 10);
    assert.equal(container.bucket_count(), 10);
    for (const key of stored) assert.equal(container.count(key), 1);
    assert.equal(container.count("k"), 0);
  });
});

void test("drops every new element when the growth of a range insertion throws", () => {
  for_each_kind<string>(<Element>(kind: Kind<string, Element>): void => {
    let armed: boolean = false;
    const container: Hashed<string, Element> = kind.create((key: string) => {
      if (armed && key === "a") throw new Error("hash");
      return key.charCodeAt(0);
    });
    const stored: string[] = [..."abcdefghij"];
    for (const key of stored) kind.insert(container, key);

    // TWO MORE ELEMENTS REHASH THE TEN BUCKETS, MEETING "a"
    const added: Element[] = [kind.element("k"), kind.element("l")];
    armed = true;
    assert.throws(() => container.push(...added), { message: "hash" });
    armed = false;
    assert.deepEqual(keys(kind, container), stored);
    assert.equal(container.size(), 10);
    assert.equal(container.bucket_count(), 10);

    // A RETRY STORES EACH ONCE
    container.push(...added);
    assert.deepEqual(keys(kind, container), [...stored, "k", "l"]);
    for (const key of [...stored, "k", "l"])
      assert.equal(container.count(key), 1);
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
    insert: (container: HashMap<Key, number>, key: Key) =>
      container.emplace(key, 0),
  });
  body<IPair<Key, number>>({
    element: (key: Key) => new Pair(key, 0),
    key: (value: IPair<Key, number>) => value.first,
    multi: true,
    create: (hasher: Hasher<Key>) => new HashMultiMap<Key, number>(hasher),
    insert: (container: HashMultiMap<Key, number>, key: Key) =>
      container.emplace(key, 0),
  });
  body<Key>({
    element: (key: Key) => key,
    key: (value: Key) => value,
    multi: false,
    create: (hasher: Hasher<Key>) => new HashSet<Key>(hasher),
    insert: (container: HashSet<Key>, key: Key) => container.insert(key),
  });
  body<Key>({
    element: (key: Key) => key,
    key: (value: Key) => value,
    multi: true,
    create: (hasher: Hasher<Key>) => new HashMultiSet<Key>(hasher),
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
  equals(obj: Cursor<Element>): boolean;
}

/** The members of a hash container the cases call. */
interface Hashed<Key, Element> {
  max_load_factor(): number;
  max_load_factor(z: number): void;
  load_factor(): number;
  bucket_count(): number;
  bucket(key: Key): number;
  reserve(n: number): void;
  rehash(n: number): void;
  push(...items: Element[]): number;
  count(key: Key): number;
  size(): number;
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
  insert(container: Hashed<Key, Element>, key: Key): void;
}
