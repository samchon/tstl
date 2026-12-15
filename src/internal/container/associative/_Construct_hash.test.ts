import assert from "node:assert/strict";
import { test } from "vitest";

import { HashMap } from "../../../container/HashMap";
import { HashMultiMap } from "../../../container/HashMultiMap";
import { HashMultiSet } from "../../../container/HashMultiSet";
import { HashSet } from "../../../container/HashSet";
import { equal_to } from "../../../functional/equal_to";
import { hash } from "../../../functional/hash";
import { IPair } from "../../../utility/IPair";
import { Pair } from "../../../utility/Pair";
import { BinaryPredicator } from "../../functional/BinaryPredicator";
import { Hasher } from "../../functional/Hasher";
import { NativeArrayIterator } from "../../iterator/disposable/NativeArrayIterator";

// KEYS EQUAL REGARDLESS OF CASE
const hasher = (key: string): number => key.toLowerCase().charCodeAt(0);
const pred = (x: string, y: string): boolean =>
  x.toLowerCase() === y.toLowerCase();

void test("hashes with hash and equal_to unless given functions", () => {
  for_each_kind(
    <Element, Container extends Hashed<Element>>(
      kind: Kind<Element, Container>,
    ): void => {
      const plain: Container = kind.create();
      assert.equal(plain.hash_function(), hash);
      assert.equal(plain.key_eq(), equal_to);

      const custom: Container = kind.hashed(hasher, pred);
      assert.equal(custom.hash_function(), hasher);
      assert.equal(custom.key_eq(), pred);
      custom.push(kind.element("a"), kind.element("A"));
      assert.equal(custom.size(), kind.unique ? 1 : 2);
      assert.equal(custom.count("a"), kind.unique ? 1 : 2);
    },
  );
});

void test("takes an undefined function as omitted", () => {
  for_each_kind(
    <Element, Container extends Hashed<Element>>(
      kind: Kind<Element, Container>,
    ): void => {
      const no_hasher: Container = kind.hashed(undefined, pred);
      assert.deepEqual(
        [no_hasher.hash_function(), no_hasher.key_eq()],
        [hash, pred],
      );
      no_hasher.push(kind.element("a"), kind.element("a"));
      assert.equal(no_hasher.size(), kind.unique ? 1 : 2);

      const items: Element[] = ["a", "A"].map(kind.element);
      const no_pred: Container = kind.from_array(items, hasher, undefined);
      assert.deepEqual(
        [no_pred.hash_function(), no_pred.key_eq()],
        [hasher, equal_to],
      );
      assert.deepEqual(keys(kind, no_pred), ["A", "a"]);
    },
  );
});

void test("constructs from an array, a range or another container", () => {
  for_each_kind(
    <Element, Container extends Hashed<Element>>(
      kind: Kind<Element, Container>,
    ): void => {
      const items: Element[] = ["b", "a", "B"].map(kind.element);
      const expected: string[] = kind.unique ? ["a", "b"] : ["B", "a", "b"];

      const from_array: Container = kind.from_array(items, hasher, pred);
      assert.deepEqual(keys(kind, from_array), expected);
      assert.equal(from_array.key_eq(), pred);

      const from_range: Container = kind.from_range(
        new NativeArrayIterator(items, 0),
        new NativeArrayIterator(items, items.length),
        hasher,
        pred,
      );
      assert.deepEqual(keys(kind, from_range), expected);
      assert.equal(from_range.hash_function(), hasher);

      const copy: Container = kind.copy(from_array);
      assert.deepEqual(keys(kind, copy), expected);
      assert.deepEqual([copy.hash_function(), copy.key_eq()], [hasher, pred]);
      copy.clear();
      assert.equal(from_array.size(), expected.length);
    },
  );
});

/**
 * Run a case on each of the four hash containers. Each constructor form
 * passes its arguments by position, so an explicit `undefined` reaches the
 * constructor as given.
 */
function for_each_kind(
  body: <Element, Container extends Hashed<Element>>(
    kind: Kind<Element, Container>,
  ) => void,
): void {
  body<IPair<string, number>, HashMap<string, number>>({
    unique: true,
    element: (key: string) => new Pair(key, 0),
    key: (value: IPair<string, number>) => value.first,
    create: () => new HashMap<string, number>(),
    hashed: (h?: Hasher<string>, p?: BinaryPredicator<string>) =>
      new HashMap<string, number>(h, p),
    from_array: (
      items: IPair<string, number>[],
      h?: Hasher<string>,
      p?: BinaryPredicator<string>,
    ) => new HashMap<string, number>(items, h, p),
    from_range: (
      first: NativeArrayIterator<IPair<string, number>>,
      last: NativeArrayIterator<IPair<string, number>>,
      h?: Hasher<string>,
      p?: BinaryPredicator<string>,
    ) => new HashMap<string, number>(first, last, h, p),
    copy: (source: HashMap<string, number>) =>
      new HashMap<string, number>(source),
  });
  body<IPair<string, number>, HashMultiMap<string, number>>({
    unique: false,
    element: (key: string) => new Pair(key, 0),
    key: (value: IPair<string, number>) => value.first,
    create: () => new HashMultiMap<string, number>(),
    hashed: (h?: Hasher<string>, p?: BinaryPredicator<string>) =>
      new HashMultiMap<string, number>(h, p),
    from_array: (
      items: IPair<string, number>[],
      h?: Hasher<string>,
      p?: BinaryPredicator<string>,
    ) => new HashMultiMap<string, number>(items, h, p),
    from_range: (
      first: NativeArrayIterator<IPair<string, number>>,
      last: NativeArrayIterator<IPair<string, number>>,
      h?: Hasher<string>,
      p?: BinaryPredicator<string>,
    ) => new HashMultiMap<string, number>(first, last, h, p),
    copy: (source: HashMultiMap<string, number>) =>
      new HashMultiMap<string, number>(source),
  });
  body<string, HashSet<string>>({
    unique: true,
    element: (key: string) => key,
    key: (value: string) => value,
    create: () => new HashSet<string>(),
    hashed: (h?: Hasher<string>, p?: BinaryPredicator<string>) =>
      new HashSet<string>(h, p),
    from_array: (
      items: string[],
      h?: Hasher<string>,
      p?: BinaryPredicator<string>,
    ) => new HashSet<string>(items, h, p),
    from_range: (
      first: NativeArrayIterator<string>,
      last: NativeArrayIterator<string>,
      h?: Hasher<string>,
      p?: BinaryPredicator<string>,
    ) => new HashSet<string>(first, last, h, p),
    copy: (source: HashSet<string>) => new HashSet<string>(source),
  });
  body<string, HashMultiSet<string>>({
    unique: false,
    element: (key: string) => key,
    key: (value: string) => value,
    create: () => new HashMultiSet<string>(),
    hashed: (h?: Hasher<string>, p?: BinaryPredicator<string>) =>
      new HashMultiSet<string>(h, p),
    from_array: (
      items: string[],
      h?: Hasher<string>,
      p?: BinaryPredicator<string>,
    ) => new HashMultiSet<string>(items, h, p),
    from_range: (
      first: NativeArrayIterator<string>,
      last: NativeArrayIterator<string>,
      h?: Hasher<string>,
      p?: BinaryPredicator<string>,
    ) => new HashMultiSet<string>(first, last, h, p),
    copy: (source: HashMultiSet<string>) => new HashMultiSet<string>(source),
  });
}

function keys<Element, Container extends Hashed<Element>>(
  kind: Kind<Element, Container>,
  container: Container,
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
interface Hashed<Element> {
  hash_function(): Hasher<string>;
  key_eq(): BinaryPredicator<string>;
  push(...items: Element[]): number;
  size(): number;
  count(key: string): number;
  clear(): void;
  begin(): Cursor<Element>;
  end(): Cursor<Element>;
}

/** How the cases construct and read one kind of hash container. */
interface Kind<Element, Container extends Hashed<Element>> {
  unique: boolean;
  element(key: string): Element;
  key(value: Element): string;
  create(): Container;
  hashed(hasher?: Hasher<string>, pred?: BinaryPredicator<string>): Container;
  from_array(
    items: Element[],
    hasher?: Hasher<string>,
    pred?: BinaryPredicator<string>,
  ): Container;
  from_range(
    first: NativeArrayIterator<Element>,
    last: NativeArrayIterator<Element>,
    hasher?: Hasher<string>,
    pred?: BinaryPredicator<string>,
  ): Container;
  copy(source: Container): Container;
}
