import assert from "node:assert/strict";
import { test } from "vitest";

import { HashMap } from "../../container/HashMap";
import { HashMultiMap } from "../../container/HashMultiMap";
import { HashMultiSet } from "../../container/HashMultiSet";
import { HashSet } from "../../container/HashSet";
import { InvalidArgument } from "../../exception/InvalidArgument";
import { OutOfRange } from "../../exception/OutOfRange";

/**
 * The four hash containers, hashing each key to itself so that key `k`
 * lands in bucket `k % 10` of the initial ten.
 */
const KINDS: Kind[] = [
  {
    name: "HashMap",
    create: () => new HashMap<number, number>((k) => k),
    insert: (c, k) => c.emplace(k, -k),
    hint: (c, h, k) => c.emplace_hint(h, k, -k),
    key: (it) => it.first,
    unique: true,
  },
  {
    name: "HashMultiMap",
    create: () => new HashMultiMap<number, number>((k) => k),
    insert: (c, k) => c.emplace(k, -k),
    hint: (c, h, k) => c.emplace_hint(h, k, -k),
    key: (it) => it.first,
    unique: false,
  },
  {
    name: "HashSet",
    create: () => new HashSet<number>((k) => k),
    insert: (c, k) => c.insert(k),
    hint: (c, h, k) => c.insert(h, k),
    key: (it) => it.value,
    unique: true,
  },
  {
    name: "HashMultiSet",
    create: () => new HashMultiSet<number>((k) => k),
    insert: (c, k) => c.insert(k),
    hint: (c, h, k) => c.insert(h, k),
    key: (it) => it.value,
    unique: false,
  },
];

const KEYS: number[] = [3, 17, 13, 5, 23, 15, 7];

function fill(kind: Kind): any {
  const container: any = kind.create();
  for (const key of KEYS) kind.insert(container, key);
  return container;
}

function walk(kind: Kind, first: any, last: any): number[] {
  const keys: number[] = [];
  for (let it = first; !it.equals(last); it = it.next()) keys.push(kind.key(it));
  return keys;
}

void test("walks each bucket forward and backward through its own elements only", () => {
  for (const kind of KINDS) {
    const c: any = fill(kind);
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
    assert.equal(kind.key(c.begin(7)), 17);
  }
});

void test("names a bucket index out of range", () => {
  for (const kind of KINDS) {
    const c: any = fill(kind);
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
  }
});

void test("erases the element of a bucket iterator, or a range bounded by them", () => {
  for (const kind of KINDS) {
    const c: any = fill(kind);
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
  }
});

void test("inserts at a bucket iterator hint", () => {
  for (const kind of KINDS) {
    const c: any = fill(kind);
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
  }
});

void test("extracts the element of a bucket iterator", () => {
  for (const kind of KINDS.filter((kind) => kind.unique)) {
    const c: any = fill(kind);
    c.extract(c.begin(5));
    assert.deepEqual(walk(kind, c.begin(5), c.end(5)), [15], kind.name);
    assert.equal(c.size(), KEYS.length - 1, kind.name);
  }
});

void test("rejects moving a bucket iterator whose element left its bucket", () => {
  for (const kind of KINDS) {
    const c: any = fill(kind);
    const moved: any = c.begin(3).next();
    const erased: any = c.begin(7).next();
    c.erase(c.find(7));
    assert.throws(() => erased.prev(), {
      name: InvalidArgument.name,
      message: `Error on std.${kind.name}.Iterator.prev(): the element has left bucket 7, by an erase or a rehash.`,
    });

    c.rehash(20);
    assert.equal(kind.key(moved), 13);
    assert.throws(() => moved.next(), InvalidArgument);
  }
});

interface Kind {
  name: string;
  create: () => any;
  insert: (container: any, key: number) => void;
  hint: (container: any, hint: any, key: number) => void;
  key: (it: any) => number;
  unique: boolean;
}
