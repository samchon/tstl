//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
/**
 * Get the time of the system clock, which `Date` reads.
 *
 * Measures points in time, as C++ `std::chrono::system_clock` does.
 */
export function _System_clock(): number {
  return Date.now();
}
