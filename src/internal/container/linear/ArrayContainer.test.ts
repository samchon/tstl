import assert from "node:assert/strict";
import { test } from "vitest";

import { Deque } from "../../../container/Deque";
import { Vector } from "../../../container/Vector";
import { VectorBoolean } from "../../../container/VectorBoolean";
import { InvalidArgument } from "../../../exception/InvalidArgument";
import { OutOfRange } from "../../../exception/OutOfRange";
import { RangeError } from "../../../exception/RangeError";

void test("rejects writes outside [0, size)", () => {
  for (const container of [
    new Vector([1, 2]),
    new Deque([1, 2]),
    new VectorBoolean([true, false]),
  ]) {
    assert.throws(() => container.set(-1, true as never), OutOfRange);
    assert.throws(() => container.set(2, true as never), /\.set\(\)/);
    assert.throws(() => (container.nth(2).value = true as never), /\.set\(\)/);
  }
});

void test("reads at() unchecked outside [0, size)", () => {
  const vector: Vector<number> = new Vector([1, 2]);
  assert.equal(vector.at(-1), undefined);
  assert.equal(vector.at(2), undefined);

  // A DEQUE READS THE ELEMENT AT THE INDEX MINUS size()
  const deque: Deque<number> = new Deque([1, 2]);
  assert.equal(deque.at(-1), undefined);
  assert.equal(deque.at(2), 1);
  assert.equal(deque.at(3), 2);
  assert.equal(deque.at(4), undefined);

  // A VECTOR OF BOOLEANS READS ITS LAST ELEMENT PAST THE END
  const booleans: VectorBoolean = new VectorBoolean([true, false]);
  assert.equal(booleans.at(5), false);
  assert.throws(() => booleans.at(-1), OutOfRange);
});

void test("reads front(), back() and iterators unchecked", () => {
  for (const container of [new Vector<number>(), new Deque<number>()]) {
    assert.equal(container.front(), undefined);
    assert.equal(container.back(), undefined);
    assert.equal(container.begin().value, undefined);
    assert.equal(container.rbegin().value, undefined);
  }
  assert.equal(new Vector([1]).end().value, undefined);
  assert.equal(new Deque([1]).end().value, 1);
  assert.equal(new Deque([1, 2, 3]).nth(4).value, 2);
  const deque: Deque<number> = new Deque([1, 2, 3]);
  deque.pop_front();
  assert.deepEqual([deque.front(), deque.back()], [2, 3]);
  assert.throws(() => new VectorBoolean().front(), OutOfRange);
});

void test("validates iterators before inserting or erasing", () => {
  const vector: Vector<number> = new Vector([1, 2, 3]);
  const other: Vector<number> = new Vector([1, 2, 3]);
  assert.throws(() => vector.insert(other.begin(), 0), InvalidArgument);
  assert.throws(() => vector.insert(vector.nth(-1), 0), OutOfRange);
  assert.throws(() => vector.erase(other.begin()), InvalidArgument);
  assert.throws(() => vector.erase(vector.nth(-1)), OutOfRange);
  assert.throws(() => vector.erase(vector.nth(2), vector.nth(1)), RangeError);

  assert.ok(vector.insert(vector.nth(9), 4).equals(vector.nth(3)));
  assert.ok(vector.erase(vector.nth(9), vector.nth(9)).equals(vector.end()));
  assert.deepEqual(vector.toJSON(), [1, 2, 3, 4]);
});

void test("refuses to pop an empty container", () => {
  assert.throws(() => new Vector<number>().pop_back(), OutOfRange);
  assert.throws(() => new Deque<number>().pop_back(), OutOfRange);
  assert.throws(() => new Deque<number>().pop_front(), /std\.Deque\.pop_front/);
});
