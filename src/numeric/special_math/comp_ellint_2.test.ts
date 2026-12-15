import { test } from "vitest";

import { agm_ellint } from "../../internal/test/agm_ellint";
import { assert_close } from "../../internal/test/assert_close";
import { comp_ellint_1 } from "./comp_ellint_1";
import { comp_ellint_2 } from "./comp_ellint_2";

void test("matches the arithmetic-geometric mean", () => {
  for (const k of [0, 0.3, -0.5, 0.9, 0.999])
    assert_close(
      comp_ellint_2(k),
      agm_ellint(k)[1],
      { relative: 1e-14 },
      `E(${k})`,
    );
  assert_close(comp_ellint_2(1), 1, { relative: 1e-15 }, "E(1)");
});

void test("satisfies Legendre's relation", () => {
  // E(k) K(k') + E(k') K(k) - K(k) K(k') = π/2, WITH k' = √(1 - k²)
  const [k, prime] = [0.6, 0.8];
  assert_close(
    comp_ellint_2(k) * comp_ellint_1(prime) +
      comp_ellint_2(prime) * comp_ellint_1(k) -
      comp_ellint_1(k) * comp_ellint_1(prime),
    Math.PI / 2,
    { relative: 1e-14 },
    "Legendre's relation",
  );
});
