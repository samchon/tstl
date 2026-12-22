import assert from "node:assert/strict";
import { test } from "vitest";

import { ForwardProbe } from "../internal/test/ForwardProbe";
import { begin } from "../iterator/begin";
import { end } from "../iterator/end";
import * as ranges from "../ranges/algorithm/sample";
import { sample } from "./sample";

void test("selects a stable subset of the requested size", () => {
  const source: number[] = [1, 2, 3, 4, 5, 6];
  for (const n of [0, 1, 3, 6, 9]) {
    const output: number[] = new Array<number>(6).fill(0);
    const ret = sample(begin(source), end(source), begin(output), n);
    const picked: number[] = output.slice(0, ret.index());
    assert.equal(picked.length, Math.min(n, 6));
    assert.ok(
      picked.every(
        (x: number, i: number) =>
          source.includes(x) && (i === 0 || picked[i - 1] < x),
      ),
      String(picked),
    );
  }
  // EACH ELEMENT IS MISSED BY 200 SINGLE DRAWS WITH PROBABILITY (5/6)^200
  const drawn: Set<number> = new Set();
  for (let i: number = 0; i < 200; ++i) {
    const output: number[] = [0];
    ranges.sample(source, begin(output), 1);
    drawn.add(output[0]);
  }
  assert.deepEqual(
    [...drawn].sort((x, y) => x - y),
    source,
  );
  const output: number[] = [0];
  assert.equal(ranges.sample([7], begin(output), 1).index(), 1);
  assert.equal(output[0], 7);
});

void test("draws every subset with equal probability", () => {
  // 100,000 draws of three elements out of six: each of the twenty subsets is
  // expected 5,000 times, and the bound is ten standard deviations.
  const source: number[] = [0, 1, 2, 3, 4, 5];
  const counts: Map<string, number> = new Map();
  for (let i: number = 0; i < 100_000; ++i) {
    const output: number[] = [9, 9, 9];
    sample(
      new ForwardProbe(source, 0),
      new ForwardProbe(source, source.length),
      new ForwardProbe(output, 0),
      3,
    );
    const key: string = output.join("");
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  assert.equal(counts.size, 20);
  for (const [key, count] of counts)
    assert.ok(Math.abs(count - 5_000) < 690, key + ": " + count);
});
