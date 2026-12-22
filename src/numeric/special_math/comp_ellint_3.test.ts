import assert from "node:assert/strict";
import { test } from "vitest";

import { InvalidArgument } from "../../exception/InvalidArgument";
import { agm_ellint } from "../../internal/test/agm_ellint";
import { assert_close } from "../../internal/test/assert_close";
import { comp_ellint_1 } from "./comp_ellint_1";
import { comp_ellint_3 } from "./comp_ellint_3";

void test("reduces to the first kind and to the circular form", () => {
  assert_close(
    comp_ellint_3(0.7, 0),
    comp_ellint_1(0.7),
    { relative: 1e-14 },
    "Π(0, 0.7)",
  );
  // Π(v, 0) = π / (2 √(1 - v)) FOR v < 1
  assert_close(
    comp_ellint_3(0, 0.75),
    Math.PI,
    { relative: 1e-14 },
    "Π(0.75, 0)",
  );
  assert_close(
    comp_ellint_3(0, -3),
    Math.PI / 4,
    { relative: 1e-14 },
    "Π(-3, 0)",
  );
});

void test("vanishes as the characteristic tends to minus infinity", () => {
  assert.equal(comp_ellint_3(0.5, -Infinity), 0);
});

void test("diverges at a unit characteristic and rejects one beyond", () => {
  assert.equal(comp_ellint_3(0.5, 1), Infinity);
  assert.throws(() => comp_ellint_3(0.5, 1.5), InvalidArgument);
});

void test("diverges at a unit modulus for every characteristic", () => {
  for (const n of [-3, -1, -0.5, 0, 0.5, 1])
    assert.equal(comp_ellint_3(1, n), Infinity, `Π(${n}, 1)`);
});

void test("equals the first kind at v = 0 up to a unit modulus", () => {
  for (let n: number = 4; n <= 53; ++n) {
    const k: number = 1 - 2 ** -n * 1.25;
    assert_close(
      comp_ellint_3(k, 0),
      agm_ellint(k)[0],
      { relative: 1e-14 },
      `Π(0, ${k})`,
    );
  }
});
