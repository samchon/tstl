//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { _Write_bits } from "./_Write_bits";

/**
 * Set every bit of a range to one value.
 *
 * Writes one word at a time, so it takes `O(n / 32 + 1)` time.
 *
 * @param target Words to write to, the least significant bit of each first.
 * @param index Index of the first bit.
 * @param n Number of bits.
 * @param value Value of each bit.
 */
export function _Fill_bits(
  target: Uint32Array,
  index: number,
  n: number,
  value: boolean,
): void {
  const last: number = index + n;
  while (index < last) {
    const step: number = Math.min(32 - (index & 31), last - index);
    _Write_bits(target, index, step, value ? -1 : 0);
    index += step;
  }
}
