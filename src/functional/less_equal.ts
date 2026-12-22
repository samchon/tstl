//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { _Is_object } from "../internal/functional/_Is_object";
import { _Value_of } from "../internal/functional/_Value_of";
import { less } from "./less";

/**
 * Test whether `x` precedes or is equivalent to `y`.
 *
 * Neither operand may be `null` or `undefined`. Each one with a `valueOf`
 * method is first replaced by its `valueOf()`. Then objects are compared by
 * `!less(y, x)`, and primitives by the `<=` operator, so `NaN` neither
 * precedes nor equals a number.
 *
 * @param x Left operand.
 * @param y Right operand.
 */
export function less_equal<T>(x: T, y: T): boolean {
  x = _Value_of(x);
  y = _Value_of(y);
  return _Is_object(x) ? !less(y, x) : x <= y;
}
