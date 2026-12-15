import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/generate_n";
import { generate_n } from "./generate_n";

void test("assigns n generator results and returns their end", () => {
  const values: number[] = [0, 0, 0];
  let next: number = 0;
  assert.equal(generate_n(begin(values), 2, () => ++next).index(), 2);
  assert.deepEqual(values, [1, 2, 0]);
  assert.equal(ranges.generate_n(values, 0, () => 9).index(), 0);
});
