import assert from "node:assert/strict";
import { test } from "vitest";

import { HashMap } from "../../container/HashMap";
import { HashMultiMap } from "../../container/HashMultiMap";
import { HashMultiSet } from "../../container/HashMultiSet";
import { HashSet } from "../../container/HashSet";
import { InvalidArgument } from "../../exception/InvalidArgument";
import { OutOfRange } from "../../exception/OutOfRange";
import { IPair } from "../../utility/IPair";

const KEYS: number[] = [3, 17, 13, 5, 23, 15, 7];

/**
 * Run a case on each of the four hash containers, hashing each key to itself
 * so that key `k` lands in bucket `k % 10` of the initial ten.
 */
function for_each_kind(
  body: <Element, Container extends Bucketed<Element>>(
    kind: Kind<Element, Container>,
  ) => void,
): void {
  body<IPair<number, number>, HashMap<number, number>>({
    name: "HashMap",
    create: () => new HashMap<number, number>((k: number) => k),
    insert: (c: HashMap<number, number>, k: number) => c.emplace(k, -k),
    hint: (
      c: HashMap<number, number>,
      h: HashMap.Iterator<number, number>,
      k: number,
    ) => c.emplace_hint(h, k, -k),
    key: (value: IPair<number, number>) => value.first,
    extract: (
      c: HashMap<number, number>,
      it: HashMap.Iterator<number, number>,
    ) => c.extract(it),
  });
  body<IPair<number, number>, HashMultiMap<number, number>>({
    name: "HashMultiMap",
    create: () => new HashMultiMap<number, number>((k: number) => k),
    insert: (c: HashMultiMap<number, number>, k: number) => c.emplace(k, -k),
    hint: (
      c: HashMultiMap<number, number>,
      h: HashMultiMap.Iterator<number, number>,
      k: number,
    ) => c.emplace_hint(h, k, -k),
    key: (value: IPair<number, number>) => value.first,
  });
  body<number, HashSet<number>>({
    name: "HashSet",
    create: () => new HashSet<number>((k: number) => k),
    insert: (c: HashSet<number>, k: number) => c.insert(k),
    hint: (c: HashSet<number>, h: HashSet.Iterator<number>, k: number) =>
      c.insert(h, k),
    key: (value: number) => value,
    extract: (c: HashSet<number>, it: HashSet.Iterator<number>) =>
      c.extract(it),
  });
  body<number, HashMultiSet<number>>({
    name: "HashMultiSet",
    create: () => new HashMultiSet<number>((k: number) => k),
    insert: (c: HashMultiSet<number>, k: number) => c.insert(k),
    hint: (
      c: HashMultiSet<number>,
      h: HashMultiSet.Iterator<number>,
      k: number,
    ) => c.insert(h, k),
    key: (value: number) => value,
  });
}

function fill<Element, Container extends Bucketed<Element>>(
  kind: Kind<Element, Container>,
): Container {
  const container: Container = kind.create();
  for (const key of KEYS) kind.insert(container, key);
  return container;
}

function walk<Element, Container extends Bucketed<Element>>(
  kind: Kind<Element, Container>,
  first: Walker<Element>,
  last: Walker<Element>,
): number[] {
  const keys: number[] = [];
  for (let it: Walker<Element> = first; !it.equals(last); it = it.next())
    keys.push(kind.key(it.value));
  return keys;
}

void test("walks each bucket forward and backward through its own elements only", () => {
  for_each_kind(
    <Element, Container extends Bucketed<Element>>(
      kind: Kind<Element, Container>,
    ): void => {
      const c: Container = fill(kind);
      for (let n: number = 0; n < c.bucket_count(); ++n) {
        const expected: number[] = KEYS.filter((key) => key % 10 === n);
        assert.deepEqual(walk(kind, c.begin(n), c.end(n)), expected, kind.name);
        assert.deepEqual(
          walk(kind, c.rbegin(n), c.rend(n)),
          [...expected].reverse(),
          kind.name,
        );
        assert.equal(c.bucket_size(n), expected.length, kind.name);
        assert.ok(c.end(n).next().equals(c.begin(n)), kind.name);
        assert.ok(c.begin(n).prev().equals(c.end(n)), kind.name);
      }
      assert.throws(() => c.end(3).value, OutOfRange);
      assert.equal(kind.key(c.begin(7).value), 17);
    },
  );
});

void test("names a bucket index out of range", () => {
  for_each_kind(
    <Element, Container extends Bucketed<Element>>(
      kind: Kind<Element, Container>,
    ): void => {
      const c: Container = fill(kind);
      assert.throws(() => c.begin(-1), {
        name: "OutOfRange",
        message: `Error on std.${kind.name}.begin(): parametric index is negative -> (index = -1).`,
      });
      assert.throws(() => c.end(10), {
        name: "OutOfRange",
        message: `Error on std.${kind.name}.end(): parametric index is equal or greater than size -> (index = 10, size: 10).`,
      });
      assert.throws(() => c.bucket_size(10), {
        message: `Error on std.${kind.name}.bucket_size(): parametric index is equal or greater than size -> (index = 10, size: 10).`,
      });
      assert.throws(() => c.rbegin(10), OutOfRange);
      assert.throws(() => c.rend(-1), OutOfRange);
    },
  );
});

void test("erases the element of a bucket iterator, or a range bounded by them", () => {
  for_each_kind(
    <Element, Container extends Bucketed<Element>>(
      kind: Kind<Element, Container>,
    ): void => {
      const c: Container = fill(kind);
      c.erase(c.begin(3));
      assert.deepEqual(walk(kind, c.begin(3), c.end(3)), [13, 23], kind.name);

      // A GLOBAL LAST ENDS A RANGE STARTED IN A BUCKET
      assert.ok(c.erase(c.begin(5), c.find(15)).equals(c.find(15)), kind.name);
      assert.ok(c.erase(c.begin(3), c.end(3)).equals(c.end(3)), kind.name);
      assert.deepEqual(walk(kind, c.begin(), c.end()), [17, 15, 7], kind.name);
      assert.equal(c.size(), 3, kind.name);

      assert.throws(() => c.erase(c.begin(7), c.find(15)), {
        name: InvalidArgument.name,
        message: `Error on std.${kind.name}.erase(): parametric last is not reachable from first.`,
      });
      assert.equal(c.size(), 3, kind.name);
    },
  );
});

void test("inserts at a bucket iterator hint", () => {
  for_each_kind(
    <Element, Container extends Bucketed<Element>>(
      kind: Kind<Element, Container>,
    ): void => {
      const c: Container = fill(kind);
      kind.hint(c, c.end(3), 33);
      kind.hint(c, c.begin(7), 27);
      assert.equal(c.size(), KEYS.length + 2, kind.name);
      assert.deepEqual(
        walk(kind, c.begin(), c.end()).sort((x, y) => x - y),
        [...KEYS, 33, 27].sort((x, y) => x - y),
        kind.name,
      );
      assert.deepEqual(walk(kind, c.begin(3), c.end(3)), [3, 13, 23, 33]);
      assert.deepEqual(walk(kind, c.begin(7), c.end(7)), [17, 7, 27]);
    },
  );
});

void test("extracts the element of a bucket iterator", () => {
  for_each_kind(
    <Element, Container extends Bucketed<Element>>(
      kind: Kind<Element, Container>,
    ): void => {
      if (kind.extract === undefined) return;
      const c: Container = fill(kind);
      kind.extract(c, c.begin(5));
      assert.deepEqual(walk(kind, c.begin(5), c.end(5)), [15], kind.name);
      assert.equal(c.size(), KEYS.length - 1, kind.name);
    },
  );
});

void test("rejects moving a bucket iterator whose element left its bucket", () => {
  for_each_kind(
    <Element, Container extends Bucketed<Element>>(
      kind: Kind<Element, Container>,
    ): void => {
      const c: Container = fill(kind);
      const moved: Walker<Element> = c.begin(3).next();
      const erased: Walker<Element> = c.begin(7).next();
      c.erase(c.find(7));
      assert.throws(() => erased.prev(), {
        name: InvalidArgument.name,
        message: `Error on std.${kind.name}.Iterator.prev(): the element has left bucket 7, by an erase or a rehash.`,
      });

      c.rehash(20);
      assert.equal(kind.key(moved.value), 13);
      assert.throws(() => moved.next(), InvalidArgument);
    },
  );
});

/** The members of a bucket iterator the cases read. */
interface Walker<Element> {
  readonly value: Element;
  next(): Walker<Element>;
  prev(): Walker<Element>;
  equals(obj: Walker<Element>): boolean;
}

/** The members of a hash container the cases call. */
interface Bucketed<Element> {
  begin(index?: number): Walker<Element>;
  end(index?: number): Walker<Element>;
  rbegin(index: number): Walker<Element>;
  rend(index: number): Walker<Element>;
  bucket_count(): number;
  bucket_size(n: number): number;
  size(): number;
  find(key: number): Walker<Element>;
  erase(it: Walker<Element>): Walker<Element>;
  erase(first: Walker<Element>, last: Walker<Element>): Walker<Element>;
  rehash(n: number): void;
}

/** How the cases build, fill and read one kind of hash container. */
interface Kind<Element, Container extends Bucketed<Element>> {
  name: string;
  create(): Container;
  insert(container: Container, key: number): void;
  // A METHOD SIGNATURE TAKES THE KIND'S OWN ITERATOR FOR THE WALKER
  hint(container: Container, hint: Walker<Element>, key: number): void;
  key(value: Element): number;
  /** Only the unique containers extract by iterator. */
  extract?(container: Container, it: Walker<Element>): void;
}
