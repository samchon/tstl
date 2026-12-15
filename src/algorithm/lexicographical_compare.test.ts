import assert from "node:assert/strict";
import { test } from "vitest";

import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/lexicographical_compare";
import { lexicographical_compare } from "./lexicographical_compare";

void test("orders by the first difference, then by length", () => {
  const x: number[] = [1, 2, 3];
  const y: number[] = [1, 3];
  const prefix: number[] = [1, 2];
  assert.equal(
    lexicographical_compare(begin(x), end(x), begin(y), end(y)),
    true,
  );
  assert.equal(
    lexicographical_compare(begin(y), end(y), begin(x), end(x)),
    false,
  );
  assert.equal(
    lexicographical_compare(begin(prefix), end(prefix), begin(x), end(x)),
    true,
  );
  assert.equal(
    lexicographical_compare(begin(x), end(x), begin(prefix), end(prefix)),
    false,
  );
  assert.equal(ranges.lexicographical_compare(x, [1, 2, 3]), false);
  assert.equal(
    ranges.lexicographical_compare(x, y, (a: number, b: number) => a > b),
    false,
  );
});
