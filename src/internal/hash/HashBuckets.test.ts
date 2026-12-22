import assert from "node:assert/strict";
import { test } from "vitest";

import { HashBuckets } from "./HashBuckets";

/** An element that the buckets hold by its key. */
interface IItem {
  key: number;
}
const create = (
  hasher: (key: number) => number,
): HashBuckets<number, IItem> => new HashBuckets((elem) => elem.key, hasher);
const item = (key: number): IItem => ({ key });

void test("files negative and fractional hashes into valid buckets", () => {
  const buckets: HashBuckets<number, IItem> = create((key) => -key - 0.5);
  const items: IItem[] = Array.from({ length: 25 }, (_, i) => item(i));
  for (const elem of items) buckets.insert(elem);

  assert.ok(buckets.length() > 10);
  for (const elem of items) {
    const index: number = buckets.index(elem.key);
    assert.ok(Number.isInteger(index) && index >= 0);
    assert.ok(buckets.at(index).includes(elem));
  }
});

void test("erases nothing for an element it does not hold", () => {
  const buckets: HashBuckets<number, IItem> = create((key) => key);
  const three: IItem = item(3);
  buckets.insert(three);
  buckets.erase([item(13)]);
  assert.deepEqual(buckets.at(3), [three]);
  buckets.erase([three]);
  buckets.erase([three]);
  assert.deepEqual(buckets.at(3), []);
  assert.equal(buckets.load_factor(), 0);

  // CLEARED ELEMENTS ARE NOT HELD EITHER
  buckets.insert(three);
  buckets.clear();
  buckets.erase([three]);
  assert.equal(buckets.load_factor(), 0);
});

void test("erases elements of several buckets, keeping the order of the rest", () => {
  const buckets: HashBuckets<number, IItem> = create((key) => key % 2);
  const items: IItem[] = Array.from({ length: 10 }, (_, i) => item(i));
  for (const elem of items) buckets.insert(elem);

  buckets.erase([items[4], items[1], items[0], items[7]]);
  assert.deepEqual(buckets.at(0), [items[2], items[6], items[8]]);
  assert.deepEqual(buckets.at(1), [items[3], items[5], items[9]]);
  assert.equal(buckets.load_factor(), 0.6);
});

void test("reserves room for the requested count without growing again", () => {
  const buckets: HashBuckets<number, IItem> = create((key) => key);
  buckets.max_load_factor(0.75);
  buckets.reserve(10);

  const length: number = buckets.length();
  for (let i: number = 0; i < 10; ++i) buckets.insert(item(i));
  assert.equal(buckets.length(), length);
});
