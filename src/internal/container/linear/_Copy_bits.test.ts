import assert from "node:assert/strict";
import { test } from "vitest";

import { SeededRandom } from "../../test/SeededRandom";
import { _Copy_bits } from "./_Copy_bits";

const BITS: number = 160;

/** The bits of `words`, one array element each. */
function unpack(words: Uint32Array): number[] {
  return Array.from({ length: BITS }, (_, i: number) =>
    Math.floor(words[Math.floor(i / 32)] / 2 ** (i % 32)) % 2,
  );
}

void test("copies between any two offsets, and leaves the other bits", () => {
  const random: SeededRandom = new SeededRandom(1);
  const words = (): Uint32Array =>
    Uint32Array.from(random.integers(BITS / 32, 0, 2 ** 32 - 1));
  for (const from of [0, 1, 31, 32, 45])
    for (const to of [0, 1, 31, 32, 45])
      for (const n of [0, 1, 31, 32, 33, 64, 115]) {
        const source: Uint32Array = words();
        const target: Uint32Array = words();
        const expected: number[] = unpack(target);
        expected.splice(to, n, ...unpack(source).slice(from, from + n));

        _Copy_bits(source, from, target, to, n);
        assert.deepEqual(unpack(target), expected, `${from} ${to} ${n}`);

        // WITHIN ONE ARRAY, EVERY BIT IS READ BEFORE IT IS REPLACED
        const moved: number[] = unpack(source);
        moved.splice(to, n, ...unpack(source).slice(from, from + n));
        _Copy_bits(source, from, source, to, n);
        assert.deepEqual(unpack(source), moved, `within ${from} ${to} ${n}`);
      }
});
