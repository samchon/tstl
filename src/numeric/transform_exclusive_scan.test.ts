import assert from "node:assert/strict";
import { test } from "vitest";

import { back_inserter } from "../iterator/back_inserter";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/numeric/transform_exclusive_scan";
import { transform_exclusive_scan } from "./transform_exclusive_scan";

const concatenate = (x: string, y: string): string => x + y;
const bracket = (value: number | string): string => `[${value}]`;

void test("scans the transformed values before each position", () => {
  const output: string[] = [];
  ranges.transform_exclusive_scan(
    [1, 2, 3],
    back_inserter(output),
    0,
    concatenate,
    bracket,
  );
  assert.deepEqual(output, ["[0]", "[0][1]", "[0][1][2]"]);
});

void test("can scan in place and writes nothing for an empty range", () => {
  const values: string[] = ["a", "b", "c"];
  transform_exclusive_scan(
    begin(values),
    end(values),
    begin(values),
    "_",
    concatenate,
    bracket,
  );
  assert.deepEqual(values, ["[_]", "[_][a]", "[_][a][b]"]);
  assert.equal(
    transform_exclusive_scan(
      end(values),
      end(values),
      begin(values),
      "_",
      concatenate,
      bracket,
    ).index(),
    0,
  );
});
