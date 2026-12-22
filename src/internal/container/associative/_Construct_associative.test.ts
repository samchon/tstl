import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { test } from "vitest";

import { HashSet } from "../../../container/HashSet";
import { TreeSet } from "../../../container/TreeSet";
import { IForwardIterator } from "../../../iterator/IForwardIterator";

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

void test("builds from an array and iterators of another realm", () => {
  const array: number[] = runInNewContext("[3, 1, 2]");
  assert.equal(array instanceof Array, false);
  assert.deepEqual([...new TreeSet(array)], [1, 2, 3]);
  assert.deepEqual([...new HashSet(array)].sort(compare), [1, 2, 3]);

  const [first, last]: [
    first: IForwardIterator<number>,
    last: IForwardIterator<number>,
  ] = runInNewContext(FOREIGN_RANGE);
  assert.equal(first instanceof Object, false);
  assert.deepEqual([...new TreeSet(first, last)], [1, 2, 3]);
  assert.deepEqual([...new HashSet(first, last)].sort(compare), [1, 2, 3]);
});

/**
 * Order numbers ascending.
 */
const compare = (x: number, y: number): number => x - y;

/**
 * Script of the iterators over `[3, 1, 2]`.
 */
const FOREIGN_RANGE: string = `
  const at = (index) => ({
    position: index,
    value: [3, 1, 2][index],
    next: () => at(index + 1),
    equals: (obj) => obj.position === index,
  });
  [at(0), at(3)];
`;
