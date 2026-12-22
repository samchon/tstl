//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================

/**
 * Get the `valueOf()` of a value, or the value itself without that method.
 *
 * @param value Value to convert, other than `null` and `undefined`, which make
 * the call throw a native `TypeError`.
 */
export function _Value_of<T>(value: T): T {
  // THE USUAL KEYS ARE THEIR OWN valueOf()
  if (typeof value === "number" || typeof value === "string") return value;

  const source: { valueOf?: () => T } = value as { valueOf?: () => T };
  return typeof source.valueOf === "function" ? source.valueOf() : value;
}
