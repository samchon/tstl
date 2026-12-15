import assert from "node:assert/strict";
import { test } from "vitest";

import { Pair } from "./Pair";
import { make_pair } from "./make_pair";

void test("builds a pair from its members", () => {
  const pair: Pair<number, string> = make_pair(1, "a");
  assert.ok(pair instanceof Pair);
  assert.equal(pair.first, 1);
  assert.equal(pair.second, "a");
});
