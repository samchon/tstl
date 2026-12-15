import assert from "node:assert/strict";

/**
 * Assert that `actual` is within a relative or an absolute tolerance of
 * `expected`.
 *
 * Passes when `|actual - expected| <= relative * |expected|` or
 * `<= absolute`. Equal infinities and two `NaN`s pass as well.
 *
 * @param actual Computed value.
 * @param expected Reference value.
 * @param tolerance Relative tolerance, and optionally an absolute one.
 * @param label What was computed, for the failure message.
 */
export function assert_close(
  actual: number,
  expected: number,
  tolerance: { relative: number; absolute?: number },
  label: string,
): void {
  if (Object.is(actual, expected)) return;
  else if (Number.isNaN(actual) && Number.isNaN(expected)) return;

  const error: number = Math.abs(actual - expected);
  assert.ok(
    error <= tolerance.relative * Math.abs(expected) ||
      error <= (tolerance.absolute ?? 0),
    `${label}: expected ${expected}, got ${actual}`,
  );
}
