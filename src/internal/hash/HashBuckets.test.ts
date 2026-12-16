import assert from "node:assert/strict";
import { test } from "vitest";

import { HashBuckets } from "./HashBuckets";

void test("files negative and fractional hashes into valid buckets", () => {
  const buckets: HashBuckets<number, number> = new HashBuckets(
    (elem) => elem,
    (key) => -key - 0.5,
  );
  for (let i: number = 0; i < 25; ++i) buckets.insert(i);

  assert.ok(buckets.length() > 10);
  for (let i: number = 0; i < 25; ++i) {
    const index: number = buckets.index(i);
    assert.ok(Number.isInteger(index) && index >= 0);
    assert.ok(buckets.at(index).includes(i));
  }
});

void test("erases nothing for an element it does not hold", () => {
  const buckets: HashBuckets<number, number> = new HashBuckets(
    (elem) => elem,
    (key) => key,
  );
  buckets.insert(3);
  buckets.erase(13);
  buckets.erase(3);
  buckets.erase(3);
  assert.deepEqual(buckets.at(3), []);
  assert.equal(buckets.load_factor(), 0);
});

void test("reserves room for the requested count without growing again", () => {
  const buckets: HashBuckets<number, number> = new HashBuckets(
    (elem) => elem,
    (key) => key,
  );
  buckets.max_load_factor(0.75);
  buckets.reserve(10);

  const length: number = buckets.length();
  for (let i: number = 0; i < 10; ++i) buckets.insert(i);
  assert.equal(buckets.length(), length);
});
