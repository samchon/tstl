//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IForwardIterator } from "../../../iterator/IForwardIterator";

/**
 * Arguments of the `assign` overloads of a sequence container.
 *
 * They are a count and a value to repeat, or the bounds of an input range.
 */
export type _Assign_arguments<T> =
  | [n: number, val: T]
  | [first: Readonly<IForwardIterator<T>>, last: Readonly<IForwardIterator<T>>];
