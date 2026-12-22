import assert from "node:assert/strict";
import { test } from "vitest";

import { HashBuckets } from "./HashBuckets";
import { IHashNode } from "./IHashNode";

/** An element that the buckets hold by its key. */
interface IItem {
  key: number;
}
const create = (
  hasher: (key: number) => number,
): HashBuckets<number, IItem> =>
  new HashBuckets(
    (elem) => elem.key,
    hasher,
    (x, y) => x === y,
  );
const item = (key: number): IItem => ({ key });

/** Read a bucket from its first node, checking each backward link. */
function chain(buckets: HashBuckets<number, IItem>, index: number): IItem[] {
  const output: IItem[] = [];
  const head: IHashNode<IItem> | null = buckets.heads()[index];
  let last: IHashNode<IItem> | null = null;
  for (let it: IHashNode<IItem> | null = head; it !== null; it = it.next) {
    if (last !== null) assert.equal(it.prev, last);
    output.push(it.elem);
    last = it;
  }
  if (head !== null) assert.equal(head.prev, last);
  assert.equal(buckets.bucket_size(index), output.length);
  return output;
}

void test("files negative and fractional hashes into valid buckets", () => {
  const buckets: HashBuckets<number, IItem> = create((key) => -key - 0.5);
  const items: IItem[] = Array.from({ length: 25 }, (_, i) => item(i));
  for (const elem of items) buckets.insert(elem);

  assert.ok(buckets.length() > 10);
  for (const elem of items) {
    const index: number = buckets.index(elem.key);
    assert.ok(Number.isInteger(index) && index >= 0);
    assert.ok(chain(buckets, index).includes(elem));
    assert.equal(buckets.find(elem.key), elem);
  }
});

void test("erases nothing for an element it does not hold", () => {
  const buckets: HashBuckets<number, IItem> = create((key) => key);
  const three: IItem = item(3);
  buckets.insert(three);
  buckets.erase(item(13));
  assert.deepEqual(chain(buckets, 3), [three]);
  buckets.erase(three);
  buckets.erase(three);
  assert.deepEqual(chain(buckets, 3), []);
  assert.equal(buckets.load_factor(), 0);

  // AN ELEMENT WITH A HASH ALONE IS NOT HELD
  buckets.prepare(three, 3);
  buckets.erase(three);
  assert.equal(buckets.load_factor(), 0);

  // CLEARED ELEMENTS ARE NOT HELD EITHER
  buckets.insert(three);
  buckets.clear();
  buckets.erase(three);
  assert.equal(buckets.load_factor(), 0);
});

void test("erases any position of a bucket, keeping the order of the rest", () => {
  const items: IItem[] = Array.from({ length: 4 }, (_, i) => item(i));
  // EVERY ORDER IN WHICH TO ERASE THE FOUR ELEMENTS OF ONE BUCKET
  const visit = (order: IItem[], rest: IItem[]): void => {
    if (rest.length === 0) {
      const buckets: HashBuckets<number, IItem> = create(() => 7);
      for (const elem of items) buckets.insert(elem);
      let expected: IItem[] = items;
      for (const elem of order) {
        buckets.erase(elem);
        expected = expected.filter((other) => other !== elem);
        assert.deepEqual(chain(buckets, 7), expected);
        assert.equal(buckets.load_factor(), expected.length / 10);
      }
      return;
    }
    for (const elem of rest)
      visit(
        [...order, elem],
        rest.filter((other) => other !== elem),
      );
  };
  visit([], items);
});

void test("keeps the order of a bucket through a rehash without hashing", () => {
  let hashes: number = 0;
  const buckets: HashBuckets<number, IItem> = create((key) => {
    ++hashes;
    return key % 2;
  });
  const items: IItem[] = Array.from({ length: 10 }, (_, i) => item(i));
  for (const elem of items) buckets.insert(elem);
  assert.equal(hashes, 10);

  buckets.rehash(37);
  assert.equal(buckets.length(), 37);
  assert.equal(hashes, 10);
  assert.deepEqual(
    chain(buckets, 0),
    items.filter((elem) => elem.key % 2 === 0),
  );
  assert.deepEqual(
    chain(buckets, 1),
    items.filter((elem) => elem.key % 2 === 1),
  );
});

void test("compares only the keys of an equal hash", () => {
  let comparisons: number = 0;
  const buckets: HashBuckets<number, IItem> = new HashBuckets(
    (elem) => elem.key,
    (key) => key,
    (x, y) => {
      ++comparisons;
      return x === y;
    },
  );
  // ONE BUCKET HOLDS EVERY ELEMENT
  for (let i: number = 0; i < 9; ++i) buckets.insert(item(i * 10));
  assert.equal(buckets.bucket_size(0), 9);
  assert.equal(buckets.find(80)!.key, 80);
  assert.equal(buckets.count(80), 1);
  assert.equal(comparisons, 2);
  assert.equal(buckets.find(90), undefined);
  assert.equal(comparisons, 2);
});

void test("reserves room for the requested count without growing again", () => {
  const buckets: HashBuckets<number, IItem> = create((key) => key);
  buckets.max_load_factor(0.75);
  buckets.reserve(10);

  const length: number = buckets.length();
  for (let i: number = 0; i < 10; ++i) buckets.insert(item(i));
  assert.equal(buckets.length(), length);
});

void test("keeps the load factor within any maximum after an insertion", () => {
  for (const maximum of [0.1, 0.3, 0.7, 1, 1.1, 2.5, 49 / 50, 1 / 49]) {
    const buckets: HashBuckets<number, IItem> = create((key) => key);
    for (let i: number = 0; i < 20; ++i) buckets.insert(item(i));
    // THE ELEMENTS ALREADY EXCEED A LOWERED MAXIMUM
    buckets.max_load_factor(maximum);
    for (let i: number = 20; i < 200; ++i) {
      buckets.insert(item(i));
      assert.ok(buckets.load_factor() <= maximum, `${maximum} at ${i}`);
    }
  }
});

void test("reserves one more bucket where the required count rounds down", () => {
  for (let size: number = 1023; size < 1100; ++size) {
    // JUST BELOW THE LOAD OF size + 2 BUCKETS, SO ONE MORE IS NECESSARY
    const maximum: number = size / (size + 2) - 2 ** -53;
    const buckets: HashBuckets<number, IItem> = create((key) => key);
    buckets.max_load_factor(maximum);
    buckets.reserve(size);
    assert.equal(buckets.length(), size + 3);
  }
});
