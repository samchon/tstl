import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/replace";
import { replace } from "./replace";

void test("replaces every element equal to the old value", () => {
  const values: number[] = [1, 2, 1];
  replace(begin(values), end(values), 1, 0);
  assert.deepEqual(values, [0, 2, 0]);
  ranges.replace(values, 2, 5);
  assert.deepEqual(values, [0, 5, 0]);
});

void test("replaces only where equals() returns true", () => {
  interface Item {
    id: number;
    equals(obj: Item): unknown;
  }
  const item = (id: number): Item => ({
    id,
    // AN UNTYPED CALLER CAN RETURN A NON-BOOLEAN
    equals: (obj: Item): unknown => (id === obj.id ? 1 : 0),
  });
  const values: Item[] = [item(1), item(2)];
  ranges.replace(values, item(1), item(9));
  assert.deepEqual(
    values.map((x) => x.id),
    [1, 2],
  );
});
