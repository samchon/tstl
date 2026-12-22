import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { test } from "vitest";

import { ForwardList } from "../container/ForwardList";
import { List } from "../container/List";
import { Vector } from "../container/Vector";
import { InvalidArgument } from "../exception/InvalidArgument";
import { advance } from "./advance";

void test("jumps a random access iterator either way", () => {
  const vector: Vector<number> = new Vector([1, 2, 3, 4]);
  assert.equal(advance(vector.begin(), 3).value, 4);
  assert.equal(advance(vector.end(), -4).value, 1);
  assert.equal(advance(vector.rbegin(), 3).value, 1);
  assert.equal(advance(vector.rend(), -4).value, 4);
});

void test("steps a bidirectional iterator either way", () => {
  const list: List<number> = new List([1, 2, 3, 4]);
  const third: List.Iterator<number> = advance(list.begin(), 2);
  assert.equal(third.value, 3);
  assert.equal(advance(third, -2), list.begin());
  assert.equal(advance(third, 0), third);
});

void test("refuses to move a forward iterator backward", () => {
  const list: ForwardList<number> = new ForwardList([1, 2]);
  assert.equal(advance(list.begin(), 2), list.end());
  assert.throws(() => advance(list.end(), -1), InvalidArgument);
});

void test("calls the methods of an iterator of another realm", () => {
  // WITHOUT next(), ONLY advance() REACHES THE POSITION
  const random: Vector.Iterator<number> = runInNewContext(
    "({ value: 1, advance: (n) => ({ value: 1 + n }) })",
  );
  assert.equal(advance(random, 2).value, 3);

  const bidirectional: List.Iterator<number> = runInNewContext(
    "const at = (i) => ({ value: i, prev: () => at(i - 1) }); at(5)",
  );
  assert.equal(advance(bidirectional, -2).value, 3);
});
