import assert from "node:assert/strict";
import { test } from "vitest";

import { TreeSet } from "../../../container/TreeSet";

void test("builds from an array longer than the call-argument limit", () => {
  // 200,000 ITEMS OUTNUMBER THE CALL ARGUMENTS V8 ACCEPTS; EACH KEY TWICE
  const items: number[] = Array.from(
    { length: 200_000 },
    (_, i: number) => 99_999 - (i % 100_000),
  );
  const set: TreeSet<number> = new TreeSet(items);
  assert.equal(set.size(), 100_000);
  assert.deepEqual(
    [set.begin().value, set.end().prev().value],
    [0, 99_999],
  );
});
