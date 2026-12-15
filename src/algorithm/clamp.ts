//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { less } from "../functional/less";
import { Comparator } from "../internal/functional/Comparator";

/**
 * Bound `v` to the inclusive interval from `lo` to `hi` under `comp`. The
 * upper bound must not precede the lower bound.
 *
 * @param v The value to clamp.
 * @param lo Lower value than *hi*.
 * @param hi Higher value than *lo*.
 * @param comp Strict ordering predicate. Return `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 *
 * @returns `lo` when `v` precedes it, `hi` when `v` follows it, or `v`
 * otherwise.
 */
export function clamp<T>(v: T, lo: T, hi: T, comp: Comparator<T> = less): T {
  return comp(v, lo) ? lo : comp(hi, v) ? hi : v;
}
