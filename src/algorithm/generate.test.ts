import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/generate";
import { generate } from "./generate";

void test("assigns successive generator results in order", () => {
  const values: number[] = [0, 0, 0];
  let next: number = 0;
  generate(begin(values), end(values), () => ++next);
  assert.deepEqual(values, [1, 2, 3]);
  ranges.generate(values, () => 7);
  assert.deepEqual(values, [7, 7, 7]);
});
