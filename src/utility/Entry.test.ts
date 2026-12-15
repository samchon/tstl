import assert from "node:assert/strict";
import { test } from "vitest";

import { Atomic } from "../internal/test/Atomic";
import { Entry } from "./Entry";

void test("compares, orders and hashes by the key alone", () => {
  const x: Entry<Atomic, string> = new Entry(new Atomic(1), "a");
  const same: Entry<Atomic, string> = new Entry(new Atomic(1), "b");
  const next: Entry<Atomic, string> = new Entry(new Atomic(2), "a");
  assert.equal(x.equals(same), true);
  assert.equal(x.equals(next), false);
  assert.equal(x.less(next), true);
  assert.equal(next.less(x), false);
  assert.equal(x.less(same), false);
  assert.equal(x.hashCode(), same.hashCode());
});
