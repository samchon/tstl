//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IForwardIterator } from "../../../iterator/IForwardIterator";

/**
 * Arguments of a linear container's `assign()` overloads: a repeated value or
 * an input range.
 *
 * @template T Element type
 */
export type _Assign_arguments<T> =
  | [n: number, val: T]
  | [
      first: Readonly<IForwardIterator<T>>,
      last: Readonly<IForwardIterator<T>>,
    ];
