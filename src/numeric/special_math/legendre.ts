//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { assoc_legendre } from "./assoc_legendre";

/**
 * Evaluate the Legendre polynomial of degree `n` at `x`.
 *
 * @param n Nonnegative degree. Fractional values are rounded down.
 * @param x Evaluation point in `[-1, 1]`.
 * @throws {@link InvalidArgument} when `n < 0` or `|x| > 1`.
 *
 * @reference http://en.cppreference.com/w/cpp/numeric/special_math/legendre
 */
export function legendre(n: number, x: number): number {
  return assoc_legendre(n, 0, x);
}
