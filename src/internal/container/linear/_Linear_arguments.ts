//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { _Assign_arguments } from "./_Assign_arguments";

/**
 * Arguments of a linear container's constructor overloads.
 *
 * @template T Element type
 * @template SourceT Container type the copy constructor accepts
 */
export type _Linear_arguments<T, SourceT> =
  | []
  | [items: T[]]
  | [container: SourceT]
  | _Assign_arguments<T>;
