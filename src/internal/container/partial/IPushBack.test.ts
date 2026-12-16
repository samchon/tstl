import assert from "node:assert/strict";
import { test } from "vitest";

import { Vector } from "../../../container/Vector";
import { IPushBack } from "./IPushBack";

void test("names the element type of push_back() as a value type", () => {
  // IteratorType NAMED THE ELEMENT TYPE AS AN ITERATOR; ValueType NAMES IT
  const value: IPushBack.ValueType<Vector<number>> = 1;
  const legacy: IPushBack.IteratorType<Vector<number>> = value;
  const vector: Vector<number> = new Vector();
  vector.push_back(legacy);
  assert.deepEqual(vector.toJSON(), [1]);
});
