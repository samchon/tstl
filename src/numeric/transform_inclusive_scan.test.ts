import assert from "node:assert/strict";
import { test } from "vitest";

import { back_inserter } from "../iterator/back_inserter";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/numeric/transform_inclusive_scan";
import { transform_inclusive_scan } from "./transform_inclusive_scan";

const concatenate = (x: string, y: string): string => x + y;
const bracket = (value: number | string): string => `[${value}]`;

void test("scans the transformed values, starting from a transformed init", () => {
  const output: string[] = [];
  ranges.transform_inclusive_scan(
    [1, 2, 3],
    back_inserter(output),
    concatenate,
    bracket,
    0,
  );
  assert.deepEqual(output, ["[0][1]", "[0][1][2]", "[0][1][2][3]"]);

  const plain: string[] = [];
  ranges.transform_inclusive_scan(
    [1, 2],
    back_inserter(plain),
    concatenate,
    bracket,
  );
  assert.deepEqual(plain, ["[1]", "[1][2]"]);
});

void test("can scan in place and writes nothing for an empty range", () => {
  const values: string[] = ["a", "b", "c"];
  const last = transform_inclusive_scan(
    begin(values),
    end(values),
    begin(values),
    concatenate,
    bracket,
  );
  assert.equal(last.index(), 3);
  assert.deepEqual(values, ["[a]", "[a][b]", "[a][b][c]"]);
  assert.equal(
    transform_inclusive_scan(
      end(values),
      end(values),
      begin(values),
      concatenate,
      bracket,
    ).index(),
    0,
  );
});
