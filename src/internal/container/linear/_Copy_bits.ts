//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { _Write_bits } from "./_Write_bits";

/**
 * Copy a range of bits, which may overlap its destination.
 *
 * Moves one word at a time, so it takes `O(n / 32 + 1)` time.
 *
 * @param source Words to read from, the least significant bit of each first.
 * @param from Index of the first bit to read.
 * @param target Words to write to; may be `source`.
 * @param to Index of the first bit to write.
 * @param n Number of bits.
 */
export function _Copy_bits(
  source: Uint32Array,
  from: number,
  target: Uint32Array,
  to: number,
  n: number,
): void {
  // EACH STEP ENDS OR STARTS AT A WORD OF THE TARGET. THE ORDER READS EVERY BIT
  // BEFORE AN OVERLAPPING WRITE REPLACES IT
  if (to <= from)
    for (let i: number = 0; i < n; ) {
      const step: number = Math.min(32 - ((to + i) & 31), n - i);
      _Write_bits(target, to + i, step, _Read_bits(source, from + i));
      i += step;
    }
  else
    for (let i: number = n; i > 0; ) {
      const step: number = Math.min(((to + i - 1) & 31) + 1, i);
      i -= step;
      _Write_bits(target, to + i, step, _Read_bits(source, from + i));
    }
}

/**
 * Read the 32 bits from an index on.
 *
 * @param source Words to read from.
 * @param index Index of the first bit.
 * @returns The bits, the least significant first, with zeros past the end.
 */
function _Read_bits(source: Uint32Array, index: number): number {
  const word: number = Math.floor(index / 32);
  const offset: number = index & 31;
  const low: number = source[word] >>> offset;
  return offset === 0 ? low : low | (source[word + 1] << (32 - offset));
}
