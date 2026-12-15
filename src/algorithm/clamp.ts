//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { less } from "../functional/less";
import { Comparator } from "../internal/functional/Comparator";

/**
 * Clamp `v` to the interval `[lo, hi]` under `comp`.
 *
 * @param v Value to clamp.
 * @param lo Lower bound.
 * @param hi Upper bound, which must not precede `lo`.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 * @returns `lo` when `v` precedes `lo`, `hi` when `hi` precedes `v`, otherwise
 * `v`.
 */
export function clamp<T>(v: T, lo: T, hi: T, comp: Comparator<T> = less): T {
  return comp(v, lo) ? lo : comp(hi, v) ? hi : v;
}
