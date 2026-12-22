import assert from "node:assert/strict";
import { test } from "vitest";

import { agm_ellint } from "../../internal/test/agm_ellint";
import { assert_close } from "../../internal/test/assert_close";
import { comp_ellint_1 } from "./comp_ellint_1";

void test("matches the arithmetic-geometric mean", () => {
  for (const k of [0, 0.3, -0.5, 0.9, 0.999])
    assert_close(
      comp_ellint_1(k),
      agm_ellint(k)[0],
      { relative: 1e-14 },
      `K(${k})`,
    );
});

void test("keeps its precision up to a unit modulus", () => {
  // k² ROUNDS BY AS MUCH AS 1 - k² THERE
  for (let n: number = 4; n <= 53; ++n) {
    const k: number = 1 - 2 ** -n * 1.25;
    assert_close(
      comp_ellint_1(k),
      agm_ellint(k)[0],
      { relative: 1e-14 },
      `K(${k})`,
    );
  }
});

void test("diverges at a unit modulus", () => {
  assert.equal(comp_ellint_1(1), Infinity);
});
