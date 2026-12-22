//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
/**
 * Overwrite up to 32 bits within one word.
 *
 * @param target Words to write to, the least significant bit of each first.
 * @param index Index of the first bit.
 * @param n Number of bits, at least 1, which must not cross into the next word.
 * @param bits Bits to write, the least significant first. The bits past `n` are
 * ignored.
 */
export function _Write_bits(
  target: Uint32Array,
  index: number,
  n: number,
  bits: number,
): void {
  const word: number = Math.floor(index / 32);
  const offset: number = index & 31;
  // A SHIFT COUNTS MODULO 32, SO 1 << 32 IS 1
  const mask: number = (n === 32 ? -1 : (1 << n) - 1) << offset;
  target[word] = (target[word] & ~mask) | ((bits << offset) & mask);
}
