import assert from "node:assert/strict";
import { test } from "vitest";

import { back_inserter } from "../iterator/back_inserter";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/numeric/inclusive_scan";
import { inclusive_scan } from "./inclusive_scan";
import { plus } from "./plus";

void test("writes each running total including the current value", () => {
  const values: number[] = [1, 2, 3];
  inclusive_scan(begin(values), end(values), begin(values));
  assert.deepEqual(values, [1, 3, 6]);

  const seeded: number[] = [];
  ranges.inclusive_scan([1, 2, 3], back_inserter(seeded), plus, 10);
  assert.deepEqual(seeded, [11, 13, 16]);

  const text: string[] = [];
  ranges.inclusive_scan(["a", "b"], back_inserter(text), plus, "_");
  assert.deepEqual(text, ["_a", "_ab"]);
});
