//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================

/**
 * Draw a uniformly distributed integer from `[x, y]`.
 *
 * TSTL extension with no C++ counterpart. Draws from `Math.random`.
 *
 * @param x Lower bound, an integer not greater than `y`.
 * @param y Upper bound, an integer.
 */
export function randint(x: number, y: number): number {
  const rand: number = Math.random() * (y - x + 1);
  return Math.floor(rand) + x;
}
