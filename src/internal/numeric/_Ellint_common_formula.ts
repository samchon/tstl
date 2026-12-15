//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================

export function _Ellint_common_formula(k: number, x: number): number {
  return Math.sqrt(1 - Math.pow(k * Math.sin(x), 2));
}
