//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { _Assign_arguments } from "./_Assign_arguments";

/**
 * Arguments of the constructor overloads of a sequence container.
 *
 * @template SourceT Container type that the copy constructor accepts.
 */
export type _Linear_arguments<T, SourceT> =
  | []
  | [items: T[]]
  | [container: SourceT]
  | _Assign_arguments<T>;
