import assert from "node:assert/strict";
import { test } from "vitest";

import { Pair } from "./Pair";
import { make_pair } from "./make_pair";

void test("builds a pair from its members", () => {
  const pair: Pair<number, string> = make_pair(1, "a");
  assert.deepEqual([pair.first, pair.second], [1, "a"]);
});
