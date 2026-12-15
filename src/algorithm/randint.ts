//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================

/**
 * Draw a random integer between integer bounds `x` and `y`, inclusive.
 *
 * @param x Minimum value.
 * @param y Maximum value.
 *
 * @returns An integer in the inclusive interval.
 */
export function randint(x: number, y: number): number {
  const rand: number = Math.random() * (y - x + 1);
  return Math.floor(rand) + x;
}
