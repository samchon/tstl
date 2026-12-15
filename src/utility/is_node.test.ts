import assert from "node:assert/strict";
import { test } from "vitest";

import { is_node } from "./is_node";

void test("detects the Node.js runtime", () => {
  assert.equal(is_node(), true);
  assert.equal(is_node(), true);
});
